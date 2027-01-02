from datetime import datetime, timedelta, timezone
import hashlib
import json
import math
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import DESCENDING
from pymongo.collection import Collection

from app.config.settings import settings
from app.schemas.prediction import (
    DailyForecastResponse,
    GeminiForecastResponse,
    PredictionListResponse,
    PredictionRequest,
    PredictionResponse,
    PredictionSummaryResponse,
)
from app.services.forecast_data_service import prepare_forecast_data
from app.services.gemini_service import generate_structured_forecast
from app.services.sales_service import REPORTING_TZ
from app.utils.forecast_prompt import PROMPT_VERSION, build_forecast_prompt

RATE_LIMIT_MAX_PER_HOUR = 20


class ForecastConflictError(Exception):
    pass


class ForecastNotFoundError(Exception):
    pass


class ForecastRateLimitError(Exception):
    pass


def _compute_fingerprint(
    product_id: str,
    forecast_days: int,
    historical_window_days: int,
    current_stock: int,
    safety_stock: int,
    lead_time: int,
    total_sold: int,
) -> str:
    raw = json.dumps(
        {
            "product_id": product_id,
            "forecast_days": forecast_days,
            "historical_window_days": historical_window_days,
            "current_stock": current_stock,
            "safety_stock": safety_stock,
            "lead_time": lead_time,
            "total_sold": total_sold,
        },
        sort_keys=True,
    )
    return hashlib.sha256(raw.encode()).hexdigest()[:24]


def _serialize_prediction(doc: dict, current_product: dict | None = None) -> PredictionResponse:
    is_stale = False
    if current_product is not None:
        if int(current_product.get("current_stock", 0)) != int(doc.get("current_stock_snapshot", 0)):
            is_stale = True

    return PredictionResponse(
        id=str(doc["_id"]),
        product_id=str(doc["product_id"]),
        product_name=doc["product_name"],
        sku=doc["sku"],
        unit=doc["unit"],
        model_name=doc["model_name"],
        forecast_method=doc["forecast_method"],
        prompt_version=doc["prompt_version"],
        forecast_days=int(doc["forecast_days"]),
        historical_window_days=int(doc["historical_window_days"]),
        historical_start_date=doc["historical_start_date"],
        historical_end_date=doc["historical_end_date"],
        observed_days=int(doc["observed_days"]),
        sales_observation_days=int(doc["sales_observation_days"]),
        historical_sales_total=int(doc["historical_sales_total"]),
        historical_average_daily_sales=float(doc["historical_average_daily_sales"]),
        data_quality=doc["data_quality"],
        current_stock_snapshot=int(doc["current_stock_snapshot"]),
        reorder_level_snapshot=int(doc["reorder_level_snapshot"]),
        safety_stock=int(doc["safety_stock"]),
        supplier_lead_time_days=int(doc["supplier_lead_time_days"]),
        daily_forecast=[
            DailyForecastResponse(date=d["date"], predicted_quantity=int(d["predicted_quantity"]))
            for d in doc.get("daily_forecast", [])
        ],
        total_predicted_demand=int(doc["total_predicted_demand"]),
        baseline_predicted_demand=float(doc["baseline_predicted_demand"]),
        projected_ending_stock=int(doc["projected_ending_stock"]),
        potential_shortage=int(doc["potential_shortage"]),
        suggested_reorder_quantity=int(doc["suggested_reorder_quantity"]),
        reorder_trigger=int(doc["reorder_trigger"]),
        stockout_risk=doc["stockout_risk"],
        estimated_stockout_date=doc.get("estimated_stockout_date"),
        estimated_stock_coverage_days=doc.get("estimated_stock_coverage_days"),
        demand_trend=doc["demand_trend"],
        analysis_summary=doc["analysis_summary"],
        key_factors=doc.get("key_factors", []),
        assumptions=doc.get("assumptions", []),
        limitations=doc.get("limitations", []),
        recommendations=doc.get("recommendations", []),
        unusual_forecast_flag=bool(doc.get("unusual_forecast_flag", False)),
        is_stale=is_stale,
        created_at=doc["created_at"],
    )


def validate_gemini_dates(
    gemini_res: GeminiForecastResponse, expected_dates: list[str]
) -> None:
    if len(gemini_res.daily_forecast) != len(expected_dates):
        raise ValueError("AI response forecast length does not match requested period.")
    returned_dates = [d.date for d in gemini_res.daily_forecast]
    if len(set(returned_dates)) != len(returned_dates):
        raise ValueError("AI response contains duplicate forecast dates.")
    if returned_dates != expected_dates:
        raise ValueError("AI response dates do not match the requested future dates.")


def compute_inventory_metrics(
    current_stock: int,
    safety_stock: int,
    lead_time_days: int,
    daily_forecast: list[DailyForecastResponse],
) -> dict:
    total_demand = sum(d.predicted_quantity for d in daily_forecast)
    forecast_days = len(daily_forecast)
    avg_daily_demand = total_demand / forecast_days if forecast_days > 0 else 0.0
    projected_ending = current_stock - total_demand
    potential_shortage = max(0, total_demand - current_stock)
    coverage_days = (
        round(current_stock / avg_daily_demand, 1) if avg_daily_demand > 0 else None
    )

    lead_time_demand = sum(d.predicted_quantity for d in daily_forecast[:lead_time_days])
    reorder_trigger = lead_time_demand + safety_stock
    suggested_reorder = max(0, total_demand + safety_stock - current_stock)

    running_stock = current_stock
    stockout_date = None
    stockout_day_index = None
    for idx, d in enumerate(daily_forecast, start=1):
        running_stock -= d.predicted_quantity
        if running_stock <= 0 and stockout_date is None:
            stockout_date = d.date
            stockout_day_index = idx

    if current_stock == 0 and total_demand > 0:
        risk = "CRITICAL"
    elif stockout_day_index is not None and stockout_day_index <= lead_time_days:
        risk = "HIGH"
    elif stockout_day_index is not None or current_stock <= reorder_trigger:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    return {
        "total_predicted_demand": total_demand,
        "projected_ending_stock": projected_ending,
        "potential_shortage": potential_shortage,
        "estimated_stock_coverage_days": coverage_days,
        "reorder_trigger": reorder_trigger,
        "suggested_reorder_quantity": suggested_reorder,
        "estimated_stockout_date": stockout_date,
        "stockout_risk": risk,
    }


async def generate_prediction(
    products_col: Collection,
    sales_col: Collection,
    movements_col: Collection,
    predictions_col: Collection,
    user_id: str,
    payload: PredictionRequest,
) -> PredictionResponse:
    user_oid = ObjectId(user_id)

    try:
        prod_oid = ObjectId(payload.product_id)
    except InvalidId:
        raise ForecastNotFoundError("Product not found.")

    product = products_col.find_one({"_id": prod_oid, "user_id": user_oid})
    if not product:
        raise ForecastNotFoundError("Product not found.")
    if not product.get("is_active", True):
        raise ForecastConflictError("Cannot generate forecast for an archived product.")

    if payload.supplier_lead_time_days > payload.forecast_days:
        raise ForecastConflictError(
            "Supplier lead time cannot exceed the selected forecast horizon."
        )

    # Idempotency check
    existing = predictions_col.find_one(
        {"user_id": user_oid, "idempotency_key": payload.idempotency_key}
    )
    if existing:
        if (
            str(existing["product_id"]) != payload.product_id
            or int(existing["forecast_days"]) != payload.forecast_days
            or int(existing["historical_window_days"]) != payload.historical_window_days
        ):
            raise ForecastConflictError(
                "Idempotency key already used with different forecast parameters."
            )
        return _serialize_prediction(existing, product)

    # Per-user hourly rate limit
    one_hour_ago = datetime.now(timezone.utc) - timedelta(hours=1)
    recent_count = predictions_col.count_documents(
        {"user_id": user_oid, "created_at": {"$gte": one_hour_ago}}
    )
    if recent_count >= RATE_LIMIT_MAX_PER_HOUR:
        raise ForecastRateLimitError(
            "Hourly AI forecast limit reached. Please try again later."
        )

    data_summary = prepare_forecast_data(
        products_col=products_col,
        sales_col=sales_col,
        movements_col=movements_col,
        user_id=user_id,
        product_id=payload.product_id,
        historical_window_days=payload.historical_window_days,
    )

    if data_summary.data_quality == "INSUFFICIENT_DATA":
        raise ForecastConflictError(data_summary.data_quality_reason)

    now_local = datetime.now(REPORTING_TZ)
    future_dates = [
        (now_local + timedelta(days=i)).strftime("%Y-%m-%d")
        for i in range(1, payload.forecast_days + 1)
    ]

    prompt = build_forecast_prompt(data_summary, future_dates)
    gemini_res = await generate_structured_forecast(prompt)

    try:
        validate_gemini_dates(gemini_res, future_dates)
    except ValueError as exc:
        raise ForecastConflictError(str(exc))

    daily_forecast = [
        DailyForecastResponse(date=d.date, predicted_quantity=d.predicted_quantity)
        for d in gemini_res.daily_forecast
    ]

    safety_stock = (
        payload.safety_stock
        if payload.safety_stock is not None
        else data_summary.reorder_level
    )

    metrics = compute_inventory_metrics(
        current_stock=data_summary.current_stock,
        safety_stock=safety_stock,
        lead_time_days=payload.supplier_lead_time_days,
        daily_forecast=daily_forecast,
    )

    baseline = round(data_summary.average_daily_sales * payload.forecast_days, 2)
    unusual_flag = (
        baseline > 0 and metrics["total_predicted_demand"] > baseline * 3
    )

    fingerprint = _compute_fingerprint(
        product_id=payload.product_id,
        forecast_days=payload.forecast_days,
        historical_window_days=payload.historical_window_days,
        current_stock=data_summary.current_stock,
        safety_stock=safety_stock,
        lead_time=payload.supplier_lead_time_days,
        total_sold=data_summary.total_quantity_sold,
    )

    now = datetime.now(timezone.utc)
    doc = {
        "user_id": user_oid,
        "product_id": prod_oid,
        "product_name": data_summary.product_name,
        "sku": data_summary.sku,
        "unit": data_summary.unit,
        "model_name": settings.GEMINI_MODEL,
        "forecast_method": "GEMINI",
        "prompt_version": PROMPT_VERSION,
        "forecast_days": payload.forecast_days,
        "historical_window_days": payload.historical_window_days,
        "historical_start_date": datetime.fromisoformat(data_summary.historical_start_date).replace(tzinfo=timezone.utc),
        "historical_end_date": datetime.fromisoformat(data_summary.historical_end_date).replace(tzinfo=timezone.utc),
        "observed_days": data_summary.observed_days,
        "sales_observation_days": data_summary.sales_observation_days,
        "historical_sales_total": data_summary.total_quantity_sold,
        "historical_average_daily_sales": data_summary.average_daily_sales,
        "data_quality": data_summary.data_quality,
        "current_stock_snapshot": data_summary.current_stock,
        "reorder_level_snapshot": data_summary.reorder_level,
        "safety_stock": safety_stock,
        "supplier_lead_time_days": payload.supplier_lead_time_days,
        "daily_forecast": [d.model_dump() for d in daily_forecast],
        "total_predicted_demand": metrics["total_predicted_demand"],
        "baseline_predicted_demand": baseline,
        "projected_ending_stock": metrics["projected_ending_stock"],
        "potential_shortage": metrics["potential_shortage"],
        "suggested_reorder_quantity": metrics["suggested_reorder_quantity"],
        "reorder_trigger": metrics["reorder_trigger"],
        "stockout_risk": metrics["stockout_risk"],
        "estimated_stockout_date": metrics["estimated_stockout_date"],
        "estimated_stock_coverage_days": metrics["estimated_stock_coverage_days"],
        "demand_trend": gemini_res.demand_trend,
        "analysis_summary": gemini_res.analysis_summary,
        "key_factors": gemini_res.key_factors,
        "assumptions": gemini_res.assumptions,
        "limitations": gemini_res.limitations,
        "recommendations": gemini_res.recommendations,
        "unusual_forecast_flag": unusual_flag,
        "input_fingerprint": fingerprint,
        "idempotency_key": payload.idempotency_key,
        "created_at": now,
    }
    res = predictions_col.insert_one(doc)
    doc["_id"] = res.inserted_id
    return _serialize_prediction(doc, product)


def list_predictions(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
    product_id: str = "",
    stockout_risk: str = "all",
    forecast_days: int | None = None,
    page: int = 1,
    page_size: int = 10,
) -> PredictionListResponse:
    user_oid = ObjectId(user_id)
    query: dict = {"user_id": user_oid}

    if product_id:
        try:
            query["product_id"] = ObjectId(product_id)
        except InvalidId:
            return PredictionListResponse(items=[], total=0, page=page, page_size=page_size, total_pages=1)

    if stockout_risk != "all":
        query["stockout_risk"] = stockout_risk
    if forecast_days is not None:
        query["forecast_days"] = forecast_days

    total = predictions_col.count_documents(query)
    total_pages = max(1, math.ceil(total / page_size))
    skip = (page - 1) * page_size

    docs = list(
        predictions_col.find(query).sort("created_at", DESCENDING).skip(skip).limit(page_size)
    )
    prod_ids = list({d["product_id"] for d in docs})
    prod_map = {
        p["_id"]: p
        for p in products_col.find({"_id": {"$in": prod_ids}, "user_id": user_oid})
    }

    items = [_serialize_prediction(d, prod_map.get(d["product_id"])) for d in docs]
    return PredictionListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_prediction_by_id(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
    prediction_id: str,
) -> PredictionResponse | None:
    try:
        pred_oid = ObjectId(prediction_id)
    except InvalidId:
        return None
    user_oid = ObjectId(user_id)
    doc = predictions_col.find_one({"_id": pred_oid, "user_id": user_oid})
    if not doc:
        return None
    product = products_col.find_one({"_id": doc["product_id"], "user_id": user_oid})
    return _serialize_prediction(doc, product)


def get_latest_prediction_for_product(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
    product_id: str,
) -> PredictionResponse | None:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        return None
    user_oid = ObjectId(user_id)
    doc = predictions_col.find_one(
        {"user_id": user_oid, "product_id": prod_oid},
        sort=[("created_at", DESCENDING)],
    )
    if not doc:
        return None
    product = products_col.find_one({"_id": prod_oid, "user_id": user_oid})
    return _serialize_prediction(doc, product)


def get_prediction_summary(
    products_col: Collection,
    predictions_col: Collection,
    user_id: str,
) -> PredictionSummaryResponse:
    user_oid = ObjectId(user_id)
    active_products = {
        p["_id"]: p
        for p in products_col.find({"user_id": user_oid, "is_active": True})
    }
    if not active_products:
        return PredictionSummaryResponse(
            products_with_forecasts=0,
            products_with_shortage=0,
            products_needing_reorder=0,
        )

    latest_by_product: dict[ObjectId, dict] = {}
    for doc in predictions_col.find({"user_id": user_oid}).sort("created_at", DESCENDING):
        pid = doc["product_id"]
        if pid in active_products and pid not in latest_by_product:
            latest_by_product[pid] = doc

    shortages = sum(
        1 for d in latest_by_product.values() if int(d.get("potential_shortage", 0)) > 0
    )
    reorders = sum(
        1
        for d in latest_by_product.values()
        if int(d.get("suggested_reorder_quantity", 0)) > 0
    )
    latest_doc = max(
        latest_by_product.values(), key=lambda d: d["created_at"], default=None
    )

    return PredictionSummaryResponse(
        products_with_forecasts=len(latest_by_product),
        products_with_shortage=shortages,
        products_needing_reorder=reorders,
        latest_prediction_date=latest_doc["created_at"] if latest_doc else None,
        latest_prediction=(
            _serialize_prediction(latest_doc, active_products.get(latest_doc["product_id"]))
            if latest_doc
            else None
        ),
    )
