from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.database.mongodb import (
    get_predictions_collection,
    get_products_collection,
    get_sales_collection,
    get_stock_movements_collection,
)
from app.schemas.auth import UserResponse
from app.schemas.prediction import (
    ForecastDataSummaryResponse,
    PredictionListResponse,
    PredictionRequest,
    PredictionResponse,
    PredictionSummaryResponse,
)
from app.services.forecast_data_service import (
    ForecastDataNotFoundError,
    prepare_forecast_data,
)
from app.services.forecast_service import (
    ForecastConflictError,
    ForecastNotFoundError,
    ForecastRateLimitError,
    generate_prediction,
    get_latest_prediction_for_product,
    get_prediction_by_id,
    get_prediction_summary,
    list_predictions,
)
from app.services.gemini_service import GeminiConfigError, GeminiProviderError
from app.utils.auth_dependency import get_authenticated_user, validate_origin

router = APIRouter(prefix="/api/predictions", tags=["AI Predictions"])


def _require_collections():
    products_col = get_products_collection()
    sales_col = get_sales_collection()
    movements_col = get_stock_movements_collection()
    predictions_col = get_predictions_collection()
    if (
        products_col is None
        or sales_col is None
        or movements_col is None
        or predictions_col is None
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    return products_col, sales_col, movements_col, predictions_col


@router.get("/data-summary/{product_id}", response_model=ForecastDataSummaryResponse)
def forecast_data_summary_endpoint(
    product_id: str,
    historical_window_days: int = Query(default=30),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    if historical_window_days not in (30, 60, 90):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="historical_window_days must be 30, 60, or 90.",
        )
    products_col, sales_col, movements_col, _ = _require_collections()
    try:
        return prepare_forecast_data(
            products_col=products_col,
            sales_col=sales_col,
            movements_col=movements_col,
            user_id=current_user.id,
            product_id=product_id,
            historical_window_days=historical_window_days,
        )
    except ForecastDataNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("/generate", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
async def generate_prediction_endpoint(
    payload: PredictionRequest,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    products_col, sales_col, movements_col, predictions_col = _require_collections()
    try:
        return await generate_prediction(
            products_col=products_col,
            sales_col=sales_col,
            movements_col=movements_col,
            predictions_col=predictions_col,
            user_id=current_user.id,
            payload=payload,
        )
    except ForecastNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ForecastConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    except ForecastRateLimitError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc))
    except GeminiConfigError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    except GeminiProviderError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))


@router.get("", response_model=PredictionListResponse)
def list_predictions_endpoint(
    product_id: str = Query(default="", max_length=24),
    stockout_risk: Literal["all", "CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"] = Query(default="all"),
    forecast_days: int | None = Query(default=None),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    return list_predictions(
        products_col=products_col,
        predictions_col=predictions_col,
        user_id=current_user.id,
        product_id=product_id,
        stockout_risk=stockout_risk,
        forecast_days=forecast_days,
        page=page,
        page_size=page_size,
    )


@router.get("/summary", response_model=PredictionSummaryResponse)
def prediction_summary_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    return get_prediction_summary(products_col, predictions_col, current_user.id)


@router.get("/latest/{product_id}", response_model=PredictionResponse)
def latest_prediction_endpoint(
    product_id: str,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    pred = get_latest_prediction_for_product(
        products_col, predictions_col, current_user.id, product_id
    )
    if pred is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No predictions found for this product.",
        )
    return pred


@router.get("/{prediction_id}", response_model=PredictionResponse)
def get_prediction_endpoint(
    prediction_id: str,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    pred = get_prediction_by_id(
        products_col, predictions_col, current_user.id, prediction_id
    )
    if pred is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found."
        )
    return pred
