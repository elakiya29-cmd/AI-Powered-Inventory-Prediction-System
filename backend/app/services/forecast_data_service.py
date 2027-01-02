from datetime import datetime, timedelta, timezone
from bson import ObjectId
from bson.errors import InvalidId
from pymongo.collection import Collection

from app.schemas.prediction import ForecastDataSummaryResponse, HistoricalDayItem
from app.services.sales_service import REPORTING_TZ

MIN_OBSERVED_DAYS = 7
MIN_SALES_DAYS = 3
FULL_HISTORY_DAYS = 30


class ForecastDataNotFoundError(Exception):
    pass


def prepare_forecast_data(
    products_col: Collection,
    sales_col: Collection,
    movements_col: Collection,
    user_id: str,
    product_id: str,
    historical_window_days: int = 30,
) -> ForecastDataSummaryResponse:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        raise ForecastDataNotFoundError("Product not found.")

    user_oid = ObjectId(user_id)
    product = products_col.find_one({"_id": prod_oid, "user_id": user_oid})
    if not product:
        raise ForecastDataNotFoundError("Product not found.")

    now_local = datetime.now(REPORTING_TZ)
    # Use completed historical days (exclude today's incomplete day)
    end_local = (now_local - timedelta(days=1)).replace(
        hour=23, minute=59, second=59, microsecond=0
    )

    prod_created = product.get("created_at", now_local)
    if prod_created.tzinfo is None:
        prod_created = prod_created.replace(tzinfo=timezone.utc)
    prod_created_local = prod_created.astimezone(REPORTING_TZ).replace(
        hour=0, minute=0, second=0, microsecond=0
    )

    requested_start_local = (now_local - timedelta(days=historical_window_days)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    start_local = max(requested_start_local, prod_created_local)

    if end_local < start_local:
        observed_days = 0
        daily_history: list[HistoricalDayItem] = []
    else:
        observed_days = (end_local.date() - start_local.date()).days + 1
        start_utc = start_local.astimezone(timezone.utc)
        end_utc = end_local.astimezone(timezone.utc)

        sales_docs = sales_col.find(
            {
                "user_id": user_oid,
                "status": "COMPLETED",
                "items.product_id": prod_oid,
                "created_at": {"$gte": start_utc, "$lte": end_utc},
            }
        )
        daily_sales_map: dict[str, int] = {}
        for doc in sales_docs:
            c_at = doc["created_at"]
            if c_at.tzinfo is None:
                c_at = c_at.replace(tzinfo=timezone.utc)
            d_key = c_at.astimezone(REPORTING_TZ).strftime("%Y-%m-%d")
            for it in doc.get("items", []):
                if it["product_id"] == prod_oid:
                    daily_sales_map[d_key] = daily_sales_map.get(d_key, 0) + int(it["quantity"])

        # Reconstruct known stockout days from movements
        mov_docs = movements_col.find(
            {
                "user_id": user_oid,
                "product_id": prod_oid,
                "created_at": {"$gte": start_utc, "$lte": end_utc},
            }
        )
        stockout_days_set: set[str] = set()
        for m in mov_docs:
            if int(m.get("quantity_after", 0)) == 0:
                c_at = m["created_at"]
                if c_at.tzinfo is None:
                    c_at = c_at.replace(tzinfo=timezone.utc)
                stockout_days_set.add(c_at.astimezone(REPORTING_TZ).strftime("%Y-%m-%d"))

        daily_history = []
        for i in range(observed_days):
            d_str = (start_local + timedelta(days=i)).strftime("%Y-%m-%d")
            qty = daily_sales_map.get(d_str, 0)
            if qty > 0:
                status = "RECORDED_SALE"
            elif d_str in stockout_days_set:
                status = "KNOWN_STOCKOUT"
            else:
                status = "ZERO_SALE"
            daily_history.append(HistoricalDayItem(date=d_str, quantity_sold=qty, status=status))

    sales_days = sum(1 for d in daily_history if d.quantity_sold > 0)
    stockout_days = sum(1 for d in daily_history if d.status == "KNOWN_STOCKOUT")
    total_sold = sum(d.quantity_sold for d in daily_history)

    eligible_days = [d for d in daily_history if d.status != "KNOWN_STOCKOUT"]
    avg_daily = round(total_sold / len(eligible_days), 2) if eligible_days else 0.0

    recent_7 = sum(d.quantity_sold for d in daily_history[-7:])
    recent_14 = sum(d.quantity_sold for d in daily_history[-14:])
    recent_30 = sum(d.quantity_sold for d in daily_history[-30:])

    quantities = [d.quantity_sold for d in daily_history]
    max_daily = max(quantities) if quantities else 0
    min_daily = min(quantities) if quantities else 0

    if observed_days < MIN_OBSERVED_DAYS or sales_days < MIN_SALES_DAYS:
        quality = "INSUFFICIENT_DATA"
        reason = (
            f"Requires at least {MIN_OBSERVED_DAYS} completed observation days and "
            f"{MIN_SALES_DAYS} distinct days with recorded sales (currently {observed_days} "
            f"observed days, {sales_days} sales days)."
        )
    elif observed_days < FULL_HISTORY_DAYS or stockout_days > 0:
        quality = "LIMITED_DATA"
        reason = (
            f"Minimum data requirements met ({observed_days} observed days, {sales_days} sales days), "
            f"but fewer than {FULL_HISTORY_DAYS} days or {stockout_days} known stockout day(s) present."
        )
    else:
        quality = "MORE_HISTORY_AVAILABLE"
        reason = f"Adequate history available ({observed_days} observed days, {sales_days} sales days)."

    return ForecastDataSummaryResponse(
        product_id=str(product["_id"]),
        product_name=product["name"],
        sku=product["sku"],
        category=product["category"],
        unit=product.get("unit", "Pieces"),
        current_stock=int(product.get("current_stock", 0)),
        reorder_level=int(product.get("reorder_level", 0)),
        historical_window_days=historical_window_days,
        historical_start_date=start_local.strftime("%Y-%m-%d"),
        historical_end_date=end_local.strftime("%Y-%m-%d"),
        observed_days=observed_days,
        sales_observation_days=sales_days,
        known_stockout_days=stockout_days,
        total_quantity_sold=total_sold,
        average_daily_sales=avg_daily,
        recent_7_day_sales=recent_7,
        recent_14_day_sales=recent_14,
        recent_30_day_sales=recent_30,
        max_daily_sales=max_daily,
        min_daily_sales=min_daily,
        data_quality=quality,
        data_quality_reason=reason,
        daily_history=daily_history,
    )
