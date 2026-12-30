from datetime import datetime, timezone
from decimal import Decimal
import math
import re
from bson import Decimal128, ObjectId
from bson.errors import InvalidId
from pymongo import ASCENDING, DESCENDING
from pymongo.collection import Collection
from pymongo.errors import PyMongoError
from pymongo.mongo_client import MongoClient

from app.schemas.inventory import (
    CategoryDistributionItem,
    InventoryItemResponse,
    InventoryListResponse,
    InventorySummaryResponse,
    StockAdjustmentRequest,
    StockInRequest,
    StockMovementListResponse,
    StockMovementResponse,
    StockOutRequest,
    UnitBreakdownItem,
)

INVENTORY_SORT_FIELDS = {
    "name": "name",
    "sku": "sku",
    "current_stock": "current_stock",
    "reorder_level": "reorder_level",
    "cost_price": "cost_price",
}


class InventoryNotFoundError(Exception):
    pass


class InventoryConflictError(Exception):
    pass


def _to_decimal(value) -> Decimal:
    if isinstance(value, Decimal128):
        return value.to_decimal()
    return Decimal(str(value or 0))


def calculate_stock_status(current_stock: int, reorder_level: int) -> str:
    if current_stock == 0:
        return "OUT_OF_STOCK"
    if current_stock <= reorder_level:
        return "LOW_STOCK"
    return "IN_STOCK"


def _serialize_inventory_item(doc: dict) -> InventoryItemResponse:
    stock = int(doc.get("current_stock", 0))
    reorder = int(doc.get("reorder_level", 0))
    cost_dec = _to_decimal(doc.get("cost_price"))
    unit_dec = _to_decimal(doc.get("unit_price"))
    inv_val_dec = cost_dec * Decimal(stock)
    return InventoryItemResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        sku=doc["sku"],
        category=doc["category"],
        unit=doc.get("unit", "Pieces"),
        current_stock=stock,
        reorder_level=reorder,
        cost_price=float(cost_dec),
        unit_price=float(unit_dec),
        inventory_value=float(inv_val_dec),
        stock_status=calculate_stock_status(stock, reorder),
    )


def _serialize_movement(doc: dict) -> StockMovementResponse:
    return StockMovementResponse(
        id=str(doc["_id"]),
        product_id=str(doc["product_id"]),
        product_name=doc["product_name"],
        sku=doc["sku"],
        movement_type=doc["movement_type"],
        quantity=int(doc["quantity"]),
        quantity_before=int(doc["quantity_before"]),
        quantity_after=int(doc["quantity_after"]),
        reason=doc["reason"],
        reference_number=doc.get("reference_number", ""),
        notes=doc.get("notes", ""),
        idempotency_key=doc["idempotency_key"],
        created_at=doc["created_at"],
    )


def calculate_inventory_value(products_col: Collection, user_id: str) -> Decimal:
    total = Decimal("0.00")
    for doc in products_col.find({"user_id": ObjectId(user_id), "is_active": True}):
        stock = int(doc.get("current_stock", 0))
        cost = _to_decimal(doc.get("cost_price"))
        total += cost * Decimal(stock)
    return total


def get_inventory(
    products_col: Collection,
    user_id: str,
    search: str = "",
    category: str = "",
    stock_status: str = "all",
    sort_by: str = "name",
    sort_order: str = "asc",
    page: int = 1,
    page_size: int = 10,
) -> InventoryListResponse:
    user_oid = ObjectId(user_id)
    query: dict = {"user_id": user_oid, "is_active": True}

    if category and category.lower() != "all":
        query["category"] = category.strip()

    if search and search.strip():
        escaped = re.escape(search.strip())
        regex = {"$regex": escaped, "$options": "i"}
        query["$or"] = [{"name": regex}, {"sku": regex}]

    if stock_status == "OUT_OF_STOCK":
        query["current_stock"] = 0
    elif stock_status == "LOW_STOCK":
        query["$expr"] = {
            "$and": [
                {"$gt": ["$current_stock", 0]},
                {"$lte": ["$current_stock", "$reorder_level"]},
            ]
        }
    elif stock_status == "IN_STOCK":
        query["$expr"] = {"$gt": ["$current_stock", "$reorder_level"]}

    sort_field = INVENTORY_SORT_FIELDS.get(sort_by, "name")
    sort_dir = ASCENDING if sort_order == "asc" else DESCENDING

    total = products_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size

    cursor = (
        products_col.find(query)
        .sort(sort_field, sort_dir)
        .skip(skip)
        .limit(page_size)
    )
    items = [_serialize_inventory_item(doc) for doc in cursor]
    categories = sorted(
        [
            c
            for c in products_col.distinct("category", {"user_id": user_oid, "is_active": True})
            if isinstance(c, str) and c.strip()
        ]
    )

    return InventoryListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        categories=categories,
    )


def get_inventory_summary(
    products_col: Collection, user_id: str
) -> InventorySummaryResponse:
    user_oid = ObjectId(user_id)
    docs = list(products_col.find({"user_id": user_oid, "is_active": True}))

    in_stock = 0
    low_stock = 0
    out_of_stock = 0
    total_value = Decimal("0.00")
    unit_totals: dict[str, int] = {}
    cat_map: dict[str, dict] = {}

    for doc in docs:
        stock = int(doc.get("current_stock", 0))
        reorder = int(doc.get("reorder_level", 0))
        cost = _to_decimal(doc.get("cost_price"))
        val = cost * Decimal(stock)
        total_value += val

        status = calculate_stock_status(stock, reorder)
        if status == "IN_STOCK":
            in_stock += 1
        elif status == "LOW_STOCK":
            low_stock += 1
        else:
            out_of_stock += 1

        unit = doc.get("unit", "Pieces")
        unit_totals[unit] = unit_totals.get(unit, 0) + stock

        cat = doc.get("category", "Uncategorized")
        if cat not in cat_map:
            cat_map[cat] = {"count": 0, "value": Decimal("0.00")}
        cat_map[cat]["count"] += 1
        cat_map[cat]["value"] += val

    unit_breakdown = [
        UnitBreakdownItem(unit=u, total_units=qty)
        for u, qty in sorted(unit_totals.items())
    ]
    category_distribution = [
        CategoryDistributionItem(
            name=c,
            product_count=info["count"],
            inventory_value=float(info["value"]),
        )
        for c, info in sorted(cat_map.items())
    ]

    return InventorySummaryResponse(
        total_active_products=len(docs),
        in_stock_count=in_stock,
        low_stock_count=low_stock,
        out_of_stock_count=out_of_stock,
        total_inventory_value=float(total_value),
        unit_breakdown=unit_breakdown,
        category_distribution=category_distribution,
    )


def get_low_stock_products(products_col: Collection, user_id: str) -> list[InventoryItemResponse]:
    res = get_inventory(products_col, user_id, stock_status="LOW_STOCK", page=1, page_size=50)
    return res.items


def get_out_of_stock_products(products_col: Collection, user_id: str) -> list[InventoryItemResponse]:
    res = get_inventory(products_col, user_id, stock_status="OUT_OF_STOCK", page=1, page_size=50)
    return res.items


def _check_idempotency(
    movements_col: Collection,
    user_oid: ObjectId,
    idempotency_key: str,
    expected_type: str,
    expected_product_id: ObjectId,
    expected_qty: int,
) -> StockMovementResponse | None:
    existing = movements_col.find_one(
        {"user_id": user_oid, "idempotency_key": idempotency_key}
    )
    if not existing:
        return None
    if (
        existing["movement_type"] != expected_type
        or existing["product_id"] != expected_product_id
        or int(existing["quantity"]) != expected_qty
    ):
        raise InventoryConflictError(
            "Idempotency key already used with a different request payload."
        )
    return _serialize_movement(existing)


def stock_in(
    client: MongoClient,
    products_col: Collection,
    movements_col: Collection,
    user_id: str,
    payload: StockInRequest,
) -> StockMovementResponse:
    try:
        prod_oid = ObjectId(payload.product_id)
    except InvalidId:
        raise InventoryNotFoundError("Product not found.")

    user_oid = ObjectId(user_id)
    cached = _check_idempotency(
        movements_col, user_oid, payload.idempotency_key, "STOCK_IN", prod_oid, payload.quantity
    )
    if cached:
        return cached

    now = datetime.now(timezone.utc)
    with client.start_session() as session:
        with session.start_transaction():
            product = products_col.find_one(
                {"_id": prod_oid, "user_id": user_oid}, session=session
            )
            if not product:
                raise InventoryNotFoundError("Product not found.")
            if not product.get("is_active", True):
                raise InventoryConflictError("Cannot record stock movement for an archived product.")

            qty_before = int(product.get("current_stock", 0))
            updated = products_col.find_one_and_update(
                {"_id": prod_oid, "user_id": user_oid, "is_active": True},
                {"$inc": {"current_stock": payload.quantity}, "$set": {"updated_at": now}},
                return_document=True,
                session=session,
            )
            if not updated:
                raise InventoryConflictError("Concurrent update conflict. Please retry.")

            qty_after = int(updated["current_stock"])
            movement_doc = {
                "user_id": user_oid,
                "product_id": prod_oid,
                "product_name": product["name"],
                "sku": product["sku"],
                "movement_type": "STOCK_IN",
                "quantity": payload.quantity,
                "quantity_before": qty_before,
                "quantity_after": qty_after,
                "reason": payload.reason.strip(),
                "reference_number": payload.reference_number.strip(),
                "notes": payload.notes.strip(),
                "idempotency_key": payload.idempotency_key,
                "created_at": now,
            }
            res = movements_col.insert_one(movement_doc, session=session)
            movement_doc["_id"] = res.inserted_id
            return _serialize_movement(movement_doc)


def stock_out(
    client: MongoClient,
    products_col: Collection,
    movements_col: Collection,
    user_id: str,
    payload: StockOutRequest,
) -> StockMovementResponse:
    try:
        prod_oid = ObjectId(payload.product_id)
    except InvalidId:
        raise InventoryNotFoundError("Product not found.")

    user_oid = ObjectId(user_id)
    cached = _check_idempotency(
        movements_col, user_oid, payload.idempotency_key, "STOCK_OUT", prod_oid, payload.quantity
    )
    if cached:
        return cached

    now = datetime.now(timezone.utc)
    with client.start_session() as session:
        with session.start_transaction():
            product = products_col.find_one(
                {"_id": prod_oid, "user_id": user_oid}, session=session
            )
            if not product:
                raise InventoryNotFoundError("Product not found.")
            if not product.get("is_active", True):
                raise InventoryConflictError("Cannot record stock movement for an archived product.")

            qty_before = int(product.get("current_stock", 0))
            if qty_before < payload.quantity:
                raise InventoryConflictError(
                    f"Insufficient stock. Available: {qty_before}, requested: {payload.quantity}."
                )

            updated = products_col.find_one_and_update(
                {
                    "_id": prod_oid,
                    "user_id": user_oid,
                    "is_active": True,
                    "current_stock": {"$gte": payload.quantity},
                },
                {"$inc": {"current_stock": -payload.quantity}, "$set": {"updated_at": now}},
                return_document=True,
                session=session,
            )
            if not updated:
                raise InventoryConflictError("Insufficient stock or concurrent update conflict.")

            qty_after = int(updated["current_stock"])
            movement_doc = {
                "user_id": user_oid,
                "product_id": prod_oid,
                "product_name": product["name"],
                "sku": product["sku"],
                "movement_type": "STOCK_OUT",
                "quantity": payload.quantity,
                "quantity_before": qty_before,
                "quantity_after": qty_after,
                "reason": payload.reason.strip(),
                "reference_number": payload.reference_number.strip(),
                "notes": payload.notes.strip(),
                "idempotency_key": payload.idempotency_key,
                "created_at": now,
            }
            res = movements_col.insert_one(movement_doc, session=session)
            movement_doc["_id"] = res.inserted_id
            return _serialize_movement(movement_doc)


def adjust_stock(
    client: MongoClient,
    products_col: Collection,
    movements_col: Collection,
    user_id: str,
    payload: StockAdjustmentRequest,
) -> StockMovementResponse:
    try:
        prod_oid = ObjectId(payload.product_id)
    except InvalidId:
        raise InventoryNotFoundError("Product not found.")

    diff = abs(payload.actual_stock - payload.expected_previous_stock)
    if diff == 0:
        raise InventoryConflictError("Actual stock matches recorded stock; no adjustment needed.")

    user_oid = ObjectId(user_id)
    cached = _check_idempotency(
        movements_col, user_oid, payload.idempotency_key, "ADJUSTMENT", prod_oid, diff
    )
    if cached:
        return cached

    now = datetime.now(timezone.utc)
    with client.start_session() as session:
        with session.start_transaction():
            product = products_col.find_one(
                {"_id": prod_oid, "user_id": user_oid}, session=session
            )
            if not product:
                raise InventoryNotFoundError("Product not found.")
            if not product.get("is_active", True):
                raise InventoryConflictError("Cannot adjust stock for an archived product.")

            qty_before = int(product.get("current_stock", 0))
            if qty_before != payload.expected_previous_stock:
                raise InventoryConflictError(
                    f"Stock changed concurrently (expected {payload.expected_previous_stock}, actual {qty_before}). Please refresh."
                )

            updated = products_col.find_one_and_update(
                {
                    "_id": prod_oid,
                    "user_id": user_oid,
                    "is_active": True,
                    "current_stock": payload.expected_previous_stock,
                },
                {"$set": {"current_stock": payload.actual_stock, "updated_at": now}},
                return_document=True,
                session=session,
            )
            if not updated:
                raise InventoryConflictError("Concurrent stock adjustment conflict. Please refresh.")

            movement_doc = {
                "user_id": user_oid,
                "product_id": prod_oid,
                "product_name": product["name"],
                "sku": product["sku"],
                "movement_type": "ADJUSTMENT",
                "quantity": diff,
                "quantity_before": qty_before,
                "quantity_after": payload.actual_stock,
                "reason": payload.reason.strip(),
                "reference_number": "",
                "notes": payload.notes.strip(),
                "idempotency_key": payload.idempotency_key,
                "created_at": now,
            }
            res = movements_col.insert_one(movement_doc, session=session)
            movement_doc["_id"] = res.inserted_id
            return _serialize_movement(movement_doc)


def get_stock_movements(
    movements_col: Collection,
    user_id: str,
    product_id: str = "",
    movement_type: str = "all",
    start_date: str = "",
    end_date: str = "",
    page: int = 1,
    page_size: int = 10,
) -> StockMovementListResponse:
    query: dict = {"user_id": ObjectId(user_id)}

    if product_id:
        try:
            query["product_id"] = ObjectId(product_id)
        except InvalidId:
            return StockMovementListResponse(
                items=[], total=0, page=page, page_size=page_size, total_pages=1
            )

    if movement_type in ("STOCK_IN", "STOCK_OUT", "ADJUSTMENT"):
        query["movement_type"] = movement_type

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

    total = movements_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size

    cursor = (
        movements_col.find(query)
        .sort("created_at", DESCENDING)
        .skip(skip)
        .limit(page_size)
    )
    items = [_serialize_movement(doc) for doc in cursor]
    return StockMovementListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_product_stock_history(
    products_col: Collection,
    movements_col: Collection,
    user_id: str,
    product_id: str,
    page: int = 1,
    page_size: int = 20,
) -> StockMovementListResponse:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        raise InventoryNotFoundError("Product not found.")

    product = products_col.find_one({"_id": prod_oid, "user_id": ObjectId(user_id)})
    if not product:
        raise InventoryNotFoundError("Product not found.")

    return get_stock_movements(
        movements_col=movements_col,
        user_id=user_id,
        product_id=product_id,
        page=page,
        page_size=page_size,
    )
