from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
import math
import re
import uuid
from bson import Decimal128, ObjectId
from bson.errors import InvalidId
from pymongo import ASCENDING, DESCENDING
from pymongo.collection import Collection
from pymongo.mongo_client import MongoClient

from app.schemas.sale import (
    ProductDailySalePoint,
    ProductSalesHistoryResponse,
    SaleCreate,
    SaleItemResponse,
    SaleListResponse,
    SaleResponse,
    SalesChartPoint,
    SalesChartResponse,
    SalesSummaryResponse,
    TopSellingProductItem,
)

REPORTING_TZ = timezone(timedelta(hours=5, minutes=30))
REPORTING_TZ_NAME = "Asia/Kolkata"

SALE_SORT_FIELDS = {
    "created_at": "created_at",
    "total_amount": "total_amount",
    "invoice_number": "invoice_number",
    "customer_name": "customer_name",
}


class SaleNotFoundError(Exception):
    pass


class SaleConflictError(Exception):
    pass


def _q2(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _to_decimal(val) -> Decimal:
    if isinstance(val, Decimal128):
        return val.to_decimal()
    return Decimal(str(val or 0))


def _to_d128(val: Decimal) -> Decimal128:
    return Decimal128(str(_q2(val)))


def _generate_invoice_number(now: datetime) -> str:
    date_part = now.astimezone(REPORTING_TZ).strftime("%Y%m%d")
    rand_part = uuid.uuid4().hex[:8].upper()
    return f"INV-{date_part}-{rand_part}"


def _serialize_sale(doc: dict) -> SaleResponse:
    total_amount = _to_decimal(doc.get("total_amount"))
    gross_profit = _to_decimal(doc.get("gross_profit"))
    margin = (
        float(_q2((gross_profit / total_amount) * Decimal("100")))
        if total_amount > Decimal("0")
        else None
    )
    items = [
        SaleItemResponse(
            product_id=str(it["product_id"]),
            product_name=it["product_name"],
            sku=it["sku"],
            category=it["category"],
            unit=it["unit"],
            quantity=int(it["quantity"]),
            unit_price=float(_to_decimal(it["unit_price"])),
            unit_cost=float(_to_decimal(it["unit_cost"])),
            line_total=float(_to_decimal(it["line_total"])),
            line_cost=float(_to_decimal(it["line_cost"])),
        )
        for it in doc.get("items", [])
    ]
    return SaleResponse(
        id=str(doc["_id"]),
        invoice_number=doc["invoice_number"],
        customer_name=doc.get("customer_name", "Walk-in Customer"),
        items=items,
        subtotal=float(_to_decimal(doc.get("subtotal"))),
        discount=float(_to_decimal(doc.get("discount"))),
        total_amount=float(total_amount),
        total_cost=float(_to_decimal(doc.get("total_cost"))),
        gross_profit=float(gross_profit),
        gross_profit_margin=margin,
        payment_method=doc["payment_method"],
        payment_status=doc["payment_status"],
        status=doc["status"],
        notes=doc.get("notes", ""),
        idempotency_key=doc["idempotency_key"],
        created_at=doc["created_at"],
        cancelled_at=doc.get("cancelled_at"),
        cancellation_reason=doc.get("cancellation_reason"),
    )


def create_sale(
    client: MongoClient,
    products_col: Collection,
    movements_col: Collection,
    sales_col: Collection,
    user_id: str,
    payload: SaleCreate,
) -> SaleResponse:
    user_oid = ObjectId(user_id)

    combined: dict[str, int] = {}
    for item in payload.items:
        try:
            ObjectId(item.product_id)
        except InvalidId:
            raise SaleNotFoundError(f"Invalid product ID: {item.product_id}")
        combined[item.product_id] = combined.get(item.product_id, 0) + item.quantity

    existing = sales_col.find_one(
        {"user_id": user_oid, "idempotency_key": payload.idempotency_key}
    )
    if existing:
        existing_map = {str(it["product_id"]): int(it["quantity"]) for it in existing.get("items", [])}
        if existing_map != combined or _to_decimal(existing.get("discount")) != _q2(payload.discount):
            raise SaleConflictError("Idempotency key already used with a different sale payload.")
        return _serialize_sale(existing)

    now = datetime.now(timezone.utc)
    invoice_number = _generate_invoice_number(now)
    sale_oid = ObjectId()

    with client.start_session() as session:
        with session.start_transaction():
            line_items = []
            subtotal = Decimal("0.00")
            total_cost = Decimal("0.00")

            for prod_id_str, qty in combined.items():
                prod_oid = ObjectId(prod_id_str)
                product = products_col.find_one(
                    {"_id": prod_oid, "user_id": user_oid}, session=session
                )
                if not product:
                    raise SaleNotFoundError("One or more selected products were not found.")
                if not product.get("is_active", True):
                    raise SaleConflictError(f"Product '{product['name']}' is archived and cannot be sold.")

                qty_before = int(product.get("current_stock", 0))
                if qty_before < qty:
                    raise SaleConflictError(
                        f"Insufficient stock for '{product['name']}'. Available: {qty_before}, requested: {qty}."
                    )

                updated = products_col.find_one_and_update(
                    {
                        "_id": prod_oid,
                        "user_id": user_oid,
                        "is_active": True,
                        "current_stock": {"$gte": qty},
                    },
                    {"$inc": {"current_stock": -qty}, "$set": {"updated_at": now}},
                    return_document=True,
                    session=session,
                )
                if not updated:
                    raise SaleConflictError(
                        f"Concurrent stock conflict for '{product['name']}'. Please retry."
                    )

                qty_after = int(updated["current_stock"])
                unit_price = _q2(_to_decimal(product.get("unit_price")))
                unit_cost = _q2(_to_decimal(product.get("cost_price")))
                line_total = _q2(unit_price * Decimal(qty))
                line_cost = _q2(unit_cost * Decimal(qty))

                subtotal += line_total
                total_cost += line_cost

                line_items.append(
                    {
                        "product_id": prod_oid,
                        "product_name": product["name"],
                        "sku": product["sku"],
                        "category": product["category"],
                        "unit": product.get("unit", "Pieces"),
                        "quantity": qty,
                        "unit_price": _to_d128(unit_price),
                        "unit_cost": _to_d128(unit_cost),
                        "line_total": _to_d128(line_total),
                        "line_cost": _to_d128(line_cost),
                    }
                )

                movements_col.insert_one(
                    {
                        "user_id": user_oid,
                        "product_id": prod_oid,
                        "product_name": product["name"],
                        "sku": product["sku"],
                        "movement_type": "STOCK_OUT",
                        "quantity": qty,
                        "quantity_before": qty_before,
                        "quantity_after": qty_after,
                        "reason": "Sale",
                        "reference_number": invoice_number,
                        "notes": f"Sale {invoice_number}",
                        "source_type": "SALE",
                        "source_id": sale_oid,
                        "invoice_number": invoice_number,
                        "idempotency_key": f"sale:{payload.idempotency_key}:{prod_id_str}",
                        "created_at": now,
                    },
                    session=session,
                )

            discount = _q2(payload.discount)
            if discount > subtotal:
                raise SaleConflictError("Discount cannot exceed subtotal.")

            total_amount = _q2(subtotal - discount)
            gross_profit = _q2(total_amount - total_cost)

            sale_doc = {
                "_id": sale_oid,
                "user_id": user_oid,
                "invoice_number": invoice_number,
                "customer_name": (payload.customer_name or "Walk-in Customer").strip() or "Walk-in Customer",
                "items": line_items,
                "subtotal": _to_d128(subtotal),
                "discount": _to_d128(discount),
                "total_amount": _to_d128(total_amount),
                "total_cost": _to_d128(total_cost),
                "gross_profit": _to_d128(gross_profit),
                "payment_method": payload.payment_method,
                "payment_status": payload.payment_status,
                "status": "COMPLETED",
                "notes": payload.notes.strip(),
                "idempotency_key": payload.idempotency_key,
                "created_at": now,
                "cancelled_at": None,
                "cancellation_reason": None,
            }
            sales_col.insert_one(sale_doc, session=session)
            return _serialize_sale(sale_doc)


def get_sales(
    sales_col: Collection,
    user_id: str,
    search: str = "",
    product_id: str = "",
    start_date: str = "",
    end_date: str = "",
    payment_method: str = "all",
    payment_status: str = "all",
    status_filter: str = "all",
    sort_by: str = "created_at",
    sort_order: str = "desc",
    page: int = 1,
    page_size: int = 10,
) -> SaleListResponse:
    query: dict = {"user_id": ObjectId(user_id)}

    if search and search.strip():
        escaped = re.escape(search.strip())
        regex = {"$regex": escaped, "$options": "i"}
        query["$or"] = [{"invoice_number": regex}, {"customer_name": regex}]

    if product_id:
        try:
            query["items.product_id"] = ObjectId(product_id)
        except InvalidId:
            return SaleListResponse(items=[], total=0, page=page, page_size=page_size, total_pages=1)

    if payment_method != "all":
        query["payment_method"] = payment_method
    if payment_status != "all":
        query["payment_status"] = payment_status
    if status_filter in ("COMPLETED", "CANCELLED"):
        query["status"] = status_filter

    date_filter: dict = {}
    if start_date:
        try:
            date_filter["$gte"] = datetime.fromisoformat(start_date).replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    if end_date:
        try:
            date_filter["$lte"] = datetime.fromisoformat(end_date).replace(
                hour=23, minute=59, second=59, tzinfo=timezone.utc
            )
        except ValueError:
            pass
    if date_filter:
        query["created_at"] = date_filter

    sort_field = SALE_SORT_FIELDS.get(sort_by, "created_at")
    sort_dir = ASCENDING if sort_order == "asc" else DESCENDING

    total = sales_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size

    cursor = sales_col.find(query).sort(sort_field, sort_dir).skip(skip).limit(page_size)
    items = [_serialize_sale(doc) for doc in cursor]
    return SaleListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_sale_by_id(sales_col: Collection, user_id: str, sale_id: str) -> SaleResponse | None:
    try:
        sale_oid = ObjectId(sale_id)
    except InvalidId:
        return None
    doc = sales_col.find_one({"_id": sale_oid, "user_id": ObjectId(user_id)})
    return _serialize_sale(doc) if doc else None


def get_sales_summary(
    sales_col: Collection, user_id: str, days: int = 30
) -> SalesSummaryResponse:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    docs = list(
        sales_col.find(
            {
                "user_id": ObjectId(user_id),
                "status": "COMPLETED",
                "created_at": {"$gte": since},
            }
        )
    )
    total_rev = Decimal("0.00")
    gross_profit = Decimal("0.00")
    paid = Decimal("0.00")
    pending = Decimal("0.00")

    for doc in docs:
        amt = _to_decimal(doc.get("total_amount"))
        gp = _to_decimal(doc.get("gross_profit"))
        total_rev += amt
        gross_profit += gp
        if doc.get("payment_status") == "Paid":
            paid += amt
        else:
            pending += amt

    return SalesSummaryResponse(
        total_revenue=float(_q2(total_rev)),
        total_transactions=len(docs),
        gross_profit=float(_q2(gross_profit)),
        payments_received=float(_q2(paid)),
        pending_payments=float(_q2(pending)),
        range_label=f"Last {days} days",
    )


def get_sales_chart(
    sales_col: Collection, user_id: str, range_key: str = "30d"
) -> SalesChartResponse:
    days = 7 if range_key == "7d" else 90 if range_key == "90d" else 30
    now_local = datetime.now(REPORTING_TZ)
    start_local = (now_local - timedelta(days=days - 1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    since_utc = start_local.astimezone(timezone.utc)

    docs = list(
        sales_col.find(
            {
                "user_id": ObjectId(user_id),
                "status": "COMPLETED",
                "created_at": {"$gte": since_utc},
            }
        )
    )

    buckets: dict[str, dict] = {}
    for i in range(days):
        d = (start_local + timedelta(days=i)).strftime("%Y-%m-%d")
        buckets[d] = {"revenue": Decimal("0.00"), "transactions": 0}

    for doc in docs:
        created = doc["created_at"]
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        d_key = created.astimezone(REPORTING_TZ).strftime("%Y-%m-%d")
        if d_key in buckets:
            buckets[d_key]["revenue"] += _to_decimal(doc.get("total_amount"))
            buckets[d_key]["transactions"] += 1

    points = [
        SalesChartPoint(
            date=d,
            revenue=float(_q2(vals["revenue"])),
            transactions=vals["transactions"],
        )
        for d, vals in buckets.items()
    ]
    return SalesChartResponse(range=range_key, timezone=REPORTING_TZ_NAME, points=points)


def get_top_selling_products(
    sales_col: Collection, user_id: str, limit: int = 5
) -> list[TopSellingProductItem]:
    docs = sales_col.find({"user_id": ObjectId(user_id), "status": "COMPLETED"})
    agg: dict[str, dict] = {}
    for doc in docs:
        for it in doc.get("items", []):
            pid = str(it["product_id"])
            if pid not in agg:
                agg[pid] = {
                    "product_id": pid,
                    "product_name": it["product_name"],
                    "sku": it["sku"],
                    "unit": it["unit"],
                    "quantity_sold": 0,
                    "revenue": Decimal("0.00"),
                }
            agg[pid]["quantity_sold"] += int(it["quantity"])
            agg[pid]["revenue"] += _to_decimal(it["line_total"])

    ranked = sorted(agg.values(), key=lambda x: x["revenue"], reverse=True)[:limit]
    return [
        TopSellingProductItem(
            product_id=r["product_id"],
            product_name=r["product_name"],
            sku=r["sku"],
            unit=r["unit"],
            quantity_sold=r["quantity_sold"],
            revenue=float(_q2(r["revenue"])),
        )
        for r in ranked
    ]


def cancel_sale(
    client: MongoClient,
    products_col: Collection,
    movements_col: Collection,
    sales_col: Collection,
    user_id: str,
    sale_id: str,
    reason: str,
) -> SaleResponse:
    try:
        sale_oid = ObjectId(sale_id)
    except InvalidId:
        raise SaleNotFoundError("Sale not found.")

    user_oid = ObjectId(user_id)
    now = datetime.now(timezone.utc)

    with client.start_session() as session:
        with session.start_transaction():
            sale = sales_col.find_one(
                {"_id": sale_oid, "user_id": user_oid}, session=session
            )
            if not sale:
                raise SaleNotFoundError("Sale not found.")
            if sale.get("status") == "CANCELLED":
                raise SaleConflictError("This sale has already been cancelled.")

            for it in sale.get("items", []):
                prod_oid = it["product_id"]
                qty = int(it["quantity"])
                product = products_col.find_one(
                    {"_id": prod_oid, "user_id": user_oid}, session=session
                )
                if not product:
                    raise SaleNotFoundError("Associated product not found.")
                if not product.get("is_active", True):
                    raise SaleConflictError(
                        f"Product '{product['name']}' is archived. Restore that product first before cancelling this sale."
                    )

                qty_before = int(product.get("current_stock", 0))
                updated = products_col.find_one_and_update(
                    {"_id": prod_oid, "user_id": user_oid, "is_active": True},
                    {"$inc": {"current_stock": qty}, "$set": {"updated_at": now}},
                    return_document=True,
                    session=session,
                )
                qty_after = int(updated["current_stock"])

                movements_col.insert_one(
                    {
                        "user_id": user_oid,
                        "product_id": prod_oid,
                        "product_name": product["name"],
                        "sku": product["sku"],
                        "movement_type": "STOCK_IN",
                        "quantity": qty,
                        "quantity_before": qty_before,
                        "quantity_after": qty_after,
                        "reason": f"Sale Cancellation: {reason.strip()}",
                        "reference_number": sale["invoice_number"],
                        "notes": f"Cancelled {sale['invoice_number']}",
                        "source_type": "SALE_CANCELLATION",
                        "source_id": sale_oid,
                        "invoice_number": sale["invoice_number"],
                        "idempotency_key": f"cancel:{sale_id}:{str(prod_oid)}",
                        "created_at": now,
                    },
                    session=session,
                )

            updated_sale = sales_col.find_one_and_update(
                {"_id": sale_oid, "user_id": user_oid, "status": "COMPLETED"},
                {
                    "$set": {
                        "status": "CANCELLED",
                        "cancelled_at": now,
                        "cancellation_reason": reason.strip(),
                    }
                },
                return_document=True,
                session=session,
            )
            if not updated_sale:
                raise SaleConflictError("Sale cancellation conflict. Please refresh.")
            return _serialize_sale(updated_sale)


def get_product_sales_history(
    products_col: Collection,
    sales_col: Collection,
    user_id: str,
    product_id: str,
    days: int = 30,
) -> ProductSalesHistoryResponse:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        raise SaleNotFoundError("Product not found.")

    user_oid = ObjectId(user_id)
    product = products_col.find_one({"_id": prod_oid, "user_id": user_oid})
    if not product:
        raise SaleNotFoundError("Product not found.")

    now_local = datetime.now(REPORTING_TZ)
    start_local = (now_local - timedelta(days=days - 1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    since_utc = start_local.astimezone(timezone.utc)

    docs = sales_col.find(
        {
            "user_id": user_oid,
            "status": "COMPLETED",
            "items.product_id": prod_oid,
            "created_at": {"$gte": since_utc},
        }
    )

    daily_qty: dict[str, int] = {}
    for doc in docs:
        created = doc["created_at"]
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        d_key = created.astimezone(REPORTING_TZ).strftime("%Y-%m-%d")
        for it in doc.get("items", []):
            if it["product_id"] == prod_oid:
                daily_qty[d_key] = daily_qty.get(d_key, 0) + int(it["quantity"])

    daily_sales = [
        ProductDailySalePoint(date=d, quantity_sold=q)
        for d, q in sorted(daily_qty.items())
    ]

    return ProductSalesHistoryResponse(
        product_id=str(product["_id"]),
        product_name=product["name"],
        category=product["category"],
        unit=product.get("unit", "Pieces"),
        current_stock=int(product.get("current_stock", 0)),
        reorder_level=int(product.get("reorder_level", 0)),
        observed_days=days,
        observation_start=start_local.strftime("%Y-%m-%d"),
        observation_end=now_local.strftime("%Y-%m-%d"),
        daily_sales=daily_sales,
        note="Recorded sales only; zero-sale days may reflect stockouts rather than zero demand.",
    )
