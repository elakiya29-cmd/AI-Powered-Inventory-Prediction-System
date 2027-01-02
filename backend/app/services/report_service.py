from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
import math
from bson import Decimal128, ObjectId
from bson.errors import InvalidId
from pymongo import ASCENDING, DESCENDING
from pymongo.collection import Collection

from app.schemas.report import (
    CategoryPerformanceRow,
    CategoryReportResponse,
    InventoryReportResponse,
    InventoryReportRow,
    PaymentMethodBreakdown,
    PeriodComparisonItem,
    PredictionReportResponse,
    PredictionReportRow,
    ProductPerformanceResponse,
    ProductProfitRow,
    ProfitReportResponse,
    ReportOverviewResponse,
    SalesReportResponse,
    SalesReportRow,
    SalesTrendPoint,
    SalesTrendsResponse,
    SlowMovingProductRow,
    StockAlertReportRow,
    StockAlertsReportResponse,
    StockMovementReportResponse,
    StockMovementReportRow,
)
from app.services.forecast_service import get_prediction_summary
from app.services.inventory_service import calculate_stock_status, get_inventory_summary
from app.services.sales_service import REPORTING_TZ, REPORTING_TZ_NAME

MAX_REPORT_DAYS = 366


def _q2(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _to_dec(val) -> Decimal:
    if isinstance(val, Decimal128):
        return val.to_decimal()
    return Decimal(str(val or 0))


def _pct_change(current: Decimal, previous: Decimal) -> float | None:
    if previous == Decimal("0"):
        return None
    return float(_q2(((current - previous) / previous) * Decimal("100")))


def resolve_date_range(
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
) -> tuple[datetime, datetime, str]:
    """Return (start_utc_inclusive, end_utc_exclusive, label)."""
    now_local = datetime.now(REPORTING_TZ)
    today_start = now_local.replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow_start = today_start + timedelta(days=1)

    if preset == "today":
        return today_start.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "Today"
    if preset == "7d":
        s = today_start - timedelta(days=6)
        return s.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "Last 7 days"
    if preset == "90d":
        s = today_start - timedelta(days=89)
        return s.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "Last 90 days"
    if preset == "this_month":
        s = today_start.replace(day=1)
        return s.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "This Month"
    if preset == "last_month":
        first_this = today_start.replace(day=1)
        last_prev = first_this - timedelta(days=1)
        s = last_prev.replace(day=1)
        return s.astimezone(timezone.utc), first_this.astimezone(timezone.utc), "Last Month"
    if preset == "this_year":
        s = today_start.replace(month=1, day=1)
        return s.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "This Year"
    if preset == "custom" and start_date and end_date:
        try:
            s = datetime.fromisoformat(start_date).replace(tzinfo=REPORTING_TZ)
            e = datetime.fromisoformat(end_date).replace(tzinfo=REPORTING_TZ) + timedelta(days=1)
            if e <= s:
                raise ValueError("End date must be on or after start date.")
            if (e - s).days > MAX_REPORT_DAYS:
                raise ValueError(f"Custom date range cannot exceed {MAX_REPORT_DAYS} days.")
            return s.astimezone(timezone.utc), e.astimezone(timezone.utc), f"{start_date} to {end_date}"
        except ValueError as exc:
            raise ValueError(str(exc))

    s = today_start - timedelta(days=29)
    return s.astimezone(timezone.utc), tomorrow_start.astimezone(timezone.utc), "Last 30 days"


def allocate_sale_discounts(sale_doc: dict) -> list[dict]:
    """Proportionally allocate order-level discount across line items using Decimal arithmetic."""
    items = sale_doc.get("items", [])
    subtotal = _to_dec(sale_doc.get("subtotal"))
    discount = _to_dec(sale_doc.get("discount"))

    if not items:
        return []

    allocated: list[dict] = []
    if discount <= Decimal("0") or subtotal <= Decimal("0"):
        for it in items:
            line_rev = _q2(_to_dec(it.get("line_total")))
            line_cost = _q2(_to_dec(it.get("line_cost")))
            allocated.append(
                {
                    "product_id": str(it["product_id"]),
                    "product_name": it["product_name"],
                    "sku": it["sku"],
                    "category": it.get("category", "Uncategorized"),
                    "unit": it.get("unit", "Pieces"),
                    "quantity": int(it["quantity"]),
                    "net_revenue": line_rev,
                    "cogs": line_cost,
                }
            )
        return allocated

    remaining_discount = _q2(discount)
    for idx, it in enumerate(items):
        line_rev = _q2(_to_dec(it.get("line_total")))
        line_cost = _q2(_to_dec(it.get("line_cost")))
        if idx == len(items) - 1:
            item_disc = remaining_discount
        else:
            item_disc = _q2((line_rev / subtotal) * discount)
            remaining_discount -= item_disc
        allocated.append(
            {
                "product_id": str(it["product_id"]),
                "product_name": it["product_name"],
                "sku": it["sku"],
                "category": it.get("category", "Uncategorized"),
                "unit": it.get("unit", "Pieces"),
                "quantity": int(it["quantity"]),
                "net_revenue": _q2(line_rev - item_disc),
                "cogs": line_cost,
            }
        )
    return allocated


def _summarize_sales_docs(docs: list[dict]) -> dict:
    rev = Decimal("0.00")
    cogs = Decimal("0.00")
    gp = Decimal("0.00")
    paid = Decimal("0.00")
    pending = Decimal("0.00")

    for d in docs:
        t_amt = _to_dec(d.get("total_amount"))
        t_cost = _to_dec(d.get("total_cost"))
        t_gp = _to_dec(d.get("gross_profit"))
        rev += t_amt
        cogs += t_cost
        gp += t_gp
        if d.get("payment_status") == "Paid":
            paid += t_amt
        else:
            pending += t_amt

    return {
        "revenue": _q2(rev),
        "cogs": _q2(cogs),
        "gross_profit": _q2(gp),
        "paid": _q2(paid),
        "pending": _q2(pending),
        "count": len(docs),
    }


def get_overview_report(
    products_col: Collection,
    sales_col: Collection,
    predictions_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
) -> ReportOverviewResponse:
    start_utc, end_utc, label = resolve_date_range(preset, start_date, end_date)
    duration = end_utc - start_utc
    prev_start_utc = start_utc - duration
    prev_end_utc = start_utc

    user_oid = ObjectId(user_id)
    curr_docs = list(
        sales_col.find(
            {
                "user_id": user_oid,
                "status": "COMPLETED",
                "created_at": {"$gte": start_utc, "$lt": end_utc},
            }
        )
    )
    prev_docs = list(
        sales_col.find(
            {
                "user_id": user_oid,
                "status": "COMPLETED",
                "created_at": {"$gte": prev_start_utc, "$lt": prev_end_utc},
            }
        )
    )

    curr = _summarize_sales_docs(curr_docs)
    prev = _summarize_sales_docs(prev_docs)

    margin = (
        float(_q2((curr["gross_profit"] / curr["revenue"]) * Decimal("100")))
        if curr["revenue"] > Decimal("0")
        else None
    )
    aov = (
        float(_q2(curr["revenue"] / Decimal(curr["count"])))
        if curr["count"] > 0
        else None
    )

    inv_sum = get_inventory_summary(products_col, user_id)
    pred_sum = get_prediction_summary(products_col, predictions_col, user_id)

    return ReportOverviewResponse(
        range_label=label,
        start_date=start_utc.astimezone(REPORTING_TZ).strftime("%Y-%m-%d"),
        end_date=(end_utc - timedelta(seconds=1)).astimezone(REPORTING_TZ).strftime("%Y-%m-%d"),
        total_revenue=float(curr["revenue"]),
        total_transactions=curr["count"],
        total_cogs=float(curr["cogs"]),
        gross_profit=float(curr["gross_profit"]),
        gross_profit_margin=margin,
        average_order_value=aov,
        payments_received=float(curr["paid"]),
        pending_payments=float(curr["pending"]),
        revenue_comparison=PeriodComparisonItem(
            current_value=float(curr["revenue"]),
            previous_value=float(prev["revenue"]),
            percentage_change=_pct_change(curr["revenue"], prev["revenue"]),
        ),
        profit_comparison=PeriodComparisonItem(
            current_value=float(curr["gross_profit"]),
            previous_value=float(prev["gross_profit"]),
            percentage_change=_pct_change(curr["gross_profit"], prev["gross_profit"]),
        ),
        total_active_products=inv_sum.total_active_products,
        inventory_value=inv_sum.total_inventory_value,
        low_stock_count=inv_sum.low_stock_count,
        out_of_stock_count=inv_sum.out_of_stock_count,
        products_with_forecasts=pred_sum.products_with_forecasts,
        products_with_shortage=pred_sum.products_with_shortage,
    )


def get_sales_report(
    sales_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
    payment_method: str = "all",
    payment_status: str = "all",
    status_filter: str = "all",
    page: int = 1,
    page_size: int = 20,
) -> SalesReportResponse:
    start_utc, end_utc, label = resolve_date_range(preset, start_date, end_date)
    query: dict = {
        "user_id": ObjectId(user_id),
        "created_at": {"$gte": start_utc, "$lt": end_utc},
    }
    if payment_method != "all":
        query["payment_method"] = payment_method
    if payment_status != "all":
        query["payment_status"] = payment_status
    if status_filter in ("COMPLETED", "CANCELLED"):
        query["status"] = status_filter

    all_matching = list(sales_col.find(query).sort("created_at", DESCENDING))
    completed = [d for d in all_matching if d.get("status") == "COMPLETED"]
    cancelled_count = sum(1 for d in all_matching if d.get("status") == "CANCELLED")

    s = _summarize_sales_docs(completed)
    aov = float(_q2(s["revenue"] / Decimal(s["count"]))) if s["count"] > 0 else None

    pm_map: dict[str, dict] = {}
    for d in completed:
        m = d.get("payment_method", "Other")
        if m not in pm_map:
            pm_map[m] = {"count": 0, "amount": Decimal("0.00")}
        pm_map[m]["count"] += 1
        pm_map[m]["amount"] += _to_dec(d.get("total_amount"))

    payment_breakdown = [
        PaymentMethodBreakdown(method=k, count=v["count"], amount=float(_q2(v["amount"])))
        for k, v in sorted(pm_map.items())
    ]

    total = len(all_matching)
    total_pages = max(1, math.ceil(total / page_size))
    start_idx = (page - 1) * page_size
    page_docs = all_matching[start_idx : start_idx + page_size]

    rows = [
        SalesReportRow(
            id=str(d["_id"]),
            invoice_number=d["invoice_number"],
            created_at=d["created_at"],
            customer_name=d.get("customer_name", "Walk-in Customer"),
            product_count=len(d.get("items", [])),
            subtotal=float(_to_dec(d.get("subtotal"))),
            discount=float(_to_dec(d.get("discount"))),
            total_amount=float(_to_dec(d.get("total_amount"))),
            payment_method=d["payment_method"],
            payment_status=d["payment_status"],
            status=d["status"],
        )
        for d in page_docs
    ]

    return SalesReportResponse(
        range_label=label,
        total_revenue=float(s["revenue"]),
        total_transactions=s["count"],
        average_order_value=aov,
        payments_received=float(s["paid"]),
        pending_payments=float(s["pending"]),
        cancelled_count=cancelled_count,
        payment_breakdown=payment_breakdown,
        items=rows,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_sales_trends(
    sales_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
    grouping: str = "daily",
) -> SalesTrendsResponse:
    start_utc, end_utc, label = resolve_date_range(preset, start_date, end_date)
    docs = list(
        sales_col.find(
            {
                "user_id": ObjectId(user_id),
                "status": "COMPLETED",
                "created_at": {"$gte": start_utc, "$lt": end_utc},
            }
        ).sort("created_at", ASCENDING)
    )

    buckets: dict[str, dict] = {}
    if grouping == "daily":
        cur = start_utc.astimezone(REPORTING_TZ)
        end_loc = end_utc.astimezone(REPORTING_TZ)
        while cur < end_loc:
            key = cur.strftime("%Y-%m-%d")
            buckets[key] = {"rev": Decimal("0.00"), "cost": Decimal("0.00"), "gp": Decimal("0.00"), "tx": 0}
            cur += timedelta(days=1)

    for d in docs:
        c_at = d["created_at"]
        if c_at.tzinfo is None:
            c_at = c_at.replace(tzinfo=timezone.utc)
        loc = c_at.astimezone(REPORTING_TZ)
        if grouping == "monthly":
            key = loc.strftime("%Y-%m")
        elif grouping == "weekly":
            iso = loc.isocalendar()
            key = f"{iso.year}-W{iso.week:02d}"
        else:
            key = loc.strftime("%Y-%m-%d")

        if key not in buckets:
            buckets[key] = {"rev": Decimal("0.00"), "cost": Decimal("0.00"), "gp": Decimal("0.00"), "tx": 0}
        buckets[key]["rev"] += _to_dec(d.get("total_amount"))
        buckets[key]["cost"] += _to_dec(d.get("total_cost"))
        buckets[key]["gp"] += _to_dec(d.get("gross_profit"))
        buckets[key]["tx"] += 1

    points = [
        SalesTrendPoint(
            label=k,
            revenue=float(_q2(v["rev"])),
            cost=float(_q2(v["cost"])),
            gross_profit=float(_q2(v["gp"])),
            transactions=v["tx"],
        )
        for k, v in buckets.items()
    ]
    return SalesTrendsResponse(
        range_label=label,
        grouping=grouping,
        timezone=REPORTING_TZ_NAME,
        points=points,
    )


def get_profit_report(
    sales_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
) -> ProfitReportResponse:
    start_utc, end_utc, label = resolve_date_range(preset, start_date, end_date)
    docs = list(
        sales_col.find(
            {
                "user_id": ObjectId(user_id),
                "status": "COMPLETED",
                "created_at": {"$gte": start_utc, "$lt": end_utc},
            }
        )
    )

    total_rev = Decimal("0.00")
    total_cogs = Decimal("0.00")
    prod_map: dict[str, dict] = {}
    cat_map: dict[str, dict] = {}

    for d in docs:
        for line in allocate_sale_discounts(d):
            pid = line["product_id"]
            cat = line["category"]
            rev = line["net_revenue"]
            cost = line["cogs"]
            total_rev += rev
            total_cogs += cost

            if pid not in prod_map:
                prod_map[pid] = {
                    "product_id": pid,
                    "product_name": line["product_name"],
                    "sku": line["sku"],
                    "category": cat,
                    "unit": line["unit"],
                    "qty": 0,
                    "rev": Decimal("0.00"),
                    "cogs": Decimal("0.00"),
                }
            prod_map[pid]["qty"] += line["quantity"]
            prod_map[pid]["rev"] += rev
            prod_map[pid]["cogs"] += cost

            if cat not in cat_map:
                cat_map[cat] = {"rev": Decimal("0.00"), "cogs": Decimal("0.00")}
            cat_map[cat]["rev"] += rev
            cat_map[cat]["cogs"] += cost

    gross_profit = _q2(total_rev - total_cogs)
    margin = (
        float(_q2((gross_profit / total_rev) * Decimal("100")))
        if total_rev > Decimal("0")
        else None
    )

    product_rows = []
    for p in sorted(prod_map.values(), key=lambda x: x["rev"] - x["cogs"], reverse=True):
        gp = _q2(p["rev"] - p["cogs"])
        pm = float(_q2((gp / p["rev"]) * Decimal("100"))) if p["rev"] > Decimal("0") else None
        product_rows.append(
            ProductProfitRow(
                product_id=p["product_id"],
                product_name=p["product_name"],
                sku=p["sku"],
                category=p["category"],
                unit=p["unit"],
                quantity_sold=p["qty"],
                revenue=float(_q2(p["rev"])),
                cogs=float(_q2(p["cogs"])),
                gross_profit=float(gp),
                gross_profit_margin=pm,
            )
        )

    cat_rows = []
    for cat, vals in sorted(cat_map.items(), key=lambda x: x[1]["rev"] - x[1]["cogs"], reverse=True):
        gp = _q2(vals["rev"] - vals["cogs"])
        cat_rows.append(
            CategoryPerformanceRow(
                category=cat,
                revenue=float(_q2(vals["rev"])),
                cogs=float(_q2(vals["cogs"])),
                gross_profit=float(gp),
            )
        )

    return ProfitReportResponse(
        range_label=label,
        total_revenue=float(_q2(total_rev)),
        total_cogs=float(_q2(total_cogs)),
        gross_profit=float(gross_profit),
        gross_profit_margin=margin,
        product_profitability=product_rows,
        category_profitability=cat_rows,
    )


def get_product_performance_report(
    products_col: Collection,
    sales_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
) -> ProductPerformanceResponse:
    profit_rep = get_profit_report(sales_col, user_id, preset, start_date, end_date)
    top_products = sorted(profit_rep.product_profitability, key=lambda x: x.revenue, reverse=True)

    sold_map = {p.product_id: p.quantity_sold for p in top_products}
    now_utc = datetime.now(timezone.utc)
    slow_moving: list[SlowMovingProductRow] = []

    for doc in products_col.find({"user_id": ObjectId(user_id), "is_active": True}):
        pid = str(doc["_id"])
        qty = sold_map.get(pid, 0)
        created_at = doc.get("created_at", now_utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        age_days = (now_utc - created_at).days
        stock = int(doc.get("current_stock", 0))

        if age_days < 7:
            note = "Newly created (<7 days)"
        elif stock == 0 and qty == 0:
            note = "Out of stock (0 recorded sales)"
        elif qty == 0:
            note = "No recorded sales in period"
        elif qty <= 3:
            note = "Low recorded sales"
        else:
            continue

        slow_moving.append(
            SlowMovingProductRow(
                product_id=pid,
                product_name=doc["name"],
                sku=doc["sku"],
                category=doc["category"],
                unit=doc.get("unit", "Pieces"),
                quantity_sold=qty,
                current_stock=stock,
                status_note=note,
            )
        )

    return ProductPerformanceResponse(
        range_label=profit_rep.range_label,
        top_products=top_products,
        slow_moving=slow_moving,
    )


def get_category_report(
    products_col: Collection,
    sales_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
) -> CategoryReportResponse:
    profit_rep = get_profit_report(sales_col, user_id, preset, start_date, end_date)
    inv_sum = get_inventory_summary(products_col, user_id)

    merged: dict[str, CategoryPerformanceRow] = {}
    for c in profit_rep.category_profitability:
        merged[c.category] = CategoryPerformanceRow(
            category=c.category,
            revenue=c.revenue,
            cogs=c.cogs,
            gross_profit=c.gross_profit,
        )
    for c in inv_sum.category_distribution:
        if c.name not in merged:
            merged[c.name] = CategoryPerformanceRow(
                category=c.name,
                revenue=0.0,
                cogs=0.0,
                gross_profit=0.0,
            )
        merged[c.name].active_products = c.product_count
        merged[c.name].inventory_value = c.inventory_value

    return CategoryReportResponse(
        range_label=profit_rep.range_label,
        categories=sorted(merged.values(), key=lambda x: x.revenue, reverse=True),
    )


def get_inventory_report(
    products_col: Collection,
    user_id: str,
    category: str = "",
    stock_status: str = "all",
    page: int = 1,
    page_size: int = 20,
) -> InventoryReportResponse:
    inv_sum = get_inventory_summary(products_col, user_id)
    query: dict = {"user_id": ObjectId(user_id), "is_active": True}
    if category and category.lower() != "all":
        query["category"] = category

    docs = list(products_col.find(query).sort("name", ASCENDING))
    filtered_rows: list[InventoryReportRow] = []

    for doc in docs:
        stock = int(doc.get("current_stock", 0))
        reorder = int(doc.get("reorder_level", 0))
        status = calculate_stock_status(stock, reorder)
        if stock_status != "all" and status != stock_status:
            continue
        cost = _to_dec(doc.get("cost_price"))
        val = _q2(cost * Decimal(stock))
        filtered_rows.append(
            InventoryReportRow(
                id=str(doc["_id"]),
                name=doc["name"],
                sku=doc["sku"],
                category=doc["category"],
                current_stock=stock,
                unit=doc.get("unit", "Pieces"),
                reorder_level=reorder,
                cost_price=float(cost),
                inventory_value=float(val),
                stock_status=status,
                supplier_name=doc.get("supplier_name", ""),
            )
        )

    total = len(filtered_rows)
    total_pages = max(1, math.ceil(total / page_size))
    start_idx = (page - 1) * page_size

    cat_val = [
        CategoryPerformanceRow(
            category=c.name,
            active_products=c.product_count,
            revenue=0.0,
            cogs=0.0,
            gross_profit=0.0,
            inventory_value=c.inventory_value,
        )
        for c in inv_sum.category_distribution
    ]

    return InventoryReportResponse(
        total_active_products=inv_sum.total_active_products,
        in_stock_count=inv_sum.in_stock_count,
        low_stock_count=inv_sum.low_stock_count,
        out_of_stock_count=inv_sum.out_of_stock_count,
        total_inventory_value=inv_sum.total_inventory_value,
        category_valuation=cat_val,
        items=filtered_rows[start_idx : start_idx + page_size],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_stock_movement_report(
    movements_col: Collection,
    user_id: str,
    preset: str = "30d",
    start_date: str = "",
    end_date: str = "",
    movement_type: str = "all",
    product_id: str = "",
    page: int = 1,
    page_size: int = 20,
) -> StockMovementReportResponse:
    start_utc, end_utc, label = resolve_date_range(preset, start_date, end_date)
    query: dict = {
        "user_id": ObjectId(user_id),
        "created_at": {"$gte": start_utc, "$lt": end_utc},
    }
    if movement_type in ("STOCK_IN", "STOCK_OUT", "ADJUSTMENT"):
        query["movement_type"] = movement_type
    if product_id:
        try:
            query["product_id"] = ObjectId(product_id)
        except InvalidId:
            return StockMovementReportResponse(
                range_label=label, items=[], total=0, page=page, page_size=page_size, total_pages=1
            )

    total = movements_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size
    docs = movements_col.find(query).sort("created_at", DESCENDING).skip(skip).limit(page_size)

    items = [
        StockMovementReportRow(
            id=str(d["_id"]),
            created_at=d["created_at"],
            product_name=d["product_name"],
            sku=d["sku"],
            movement_type=d["movement_type"],
            quantity=int(d["quantity"]),
            quantity_before=int(d["quantity_before"]),
            quantity_after=int(d["quantity_after"]),
            reason=d["reason"],
            reference_number=d.get("reference_number", ""),
            source_type=d.get("source_type", "MANUAL"),
        )
        for d in docs
    ]
    return StockMovementReportResponse(
        range_label=label,
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_stock_alerts_report(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
) -> StockAlertsReportResponse:
    user_oid = ObjectId(user_id)
    latest_preds: dict[ObjectId, dict] = {}
    for p in predictions_col.find({"user_id": user_oid}).sort("created_at", DESCENDING):
        if p["product_id"] not in latest_preds:
            latest_preds[p["product_id"]] = p

    rows: list[StockAlertReportRow] = []
    for doc in products_col.find({"user_id": user_oid, "is_active": True}).sort("current_stock", ASCENDING):
        stock = int(doc.get("current_stock", 0))
        reorder = int(doc.get("reorder_level", 0))
        status = calculate_stock_status(stock, reorder)
        if status == "IN_STOCK":
            continue
        pred = latest_preds.get(doc["_id"])
        is_stale = bool(pred and int(pred.get("current_stock_snapshot", 0)) != stock)
        rows.append(
            StockAlertReportRow(
                product_id=str(doc["_id"]),
                product_name=doc["name"],
                sku=doc["sku"],
                current_stock=stock,
                unit=doc.get("unit", "Pieces"),
                reorder_level=reorder,
                stock_status=status,
                suggested_reorder_quantity=int(pred["suggested_reorder_quantity"]) if pred else None,
                forecast_date=pred["created_at"] if pred else None,
                is_stale=is_stale,
            )
        )
    return StockAlertsReportResponse(items=rows)


def get_prediction_report(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
    stockout_risk: str = "all",
    page: int = 1,
    page_size: int = 20,
) -> PredictionReportResponse:
    user_oid = ObjectId(user_id)
    active_products = {
        p["_id"]: p
        for p in products_col.find({"user_id": user_oid, "is_active": True})
    }

    latest_by_prod: dict[ObjectId, dict] = {}
    for doc in predictions_col.find({"user_id": user_oid}).sort("created_at", DESCENDING):
        pid = doc["product_id"]
        if pid in active_products and pid not in latest_by_prod:
            latest_by_prod[pid] = doc

    risk_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "UNKNOWN": 0}
    for d in latest_by_prod.values():
        r = d.get("stockout_risk", "UNKNOWN")
        risk_counts[r] = risk_counts.get(r, 0) + 1

    query: dict = {"user_id": user_oid}
    if stockout_risk != "all":
        query["stockout_risk"] = stockout_risk

    total = predictions_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size
    docs = list(predictions_col.find(query).sort("created_at", DESCENDING).skip(skip).limit(page_size))

    rows = []
    for d in docs:
        prod = active_products.get(d["product_id"])
        is_stale = bool(prod and int(prod.get("current_stock", 0)) != int(d.get("current_stock_snapshot", 0)))
        rows.append(
            PredictionReportRow(
                id=str(d["_id"]),
                product_id=str(d["product_id"]),
                product_name=d["product_name"],
                sku=d["sku"],
                unit=d["unit"],
                created_at=d["created_at"],
                observed_days=int(d["observed_days"]),
                forecast_days=int(d["forecast_days"]),
                data_quality=d["data_quality"],
                current_stock_snapshot=int(d["current_stock_snapshot"]),
                total_predicted_demand=int(d["total_predicted_demand"]),
                baseline_predicted_demand=float(d["baseline_predicted_demand"]),
                potential_shortage=int(d["potential_shortage"]),
                suggested_reorder_quantity=int(d["suggested_reorder_quantity"]),
                supplier_lead_time_days=int(d["supplier_lead_time_days"]),
                safety_stock=int(d["safety_stock"]),
                stockout_risk=d["stockout_risk"],
                estimated_stockout_date=d.get("estimated_stockout_date"),
                demand_trend=d["demand_trend"],
                model_name=d["model_name"],
                is_stale=is_stale,
            )
        )

    return PredictionReportResponse(
        products_with_forecasts=len(latest_by_prod),
        products_without_forecasts=max(0, len(active_products) - len(latest_by_prod)),
        risk_counts=risk_counts,
        items=rows,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )
