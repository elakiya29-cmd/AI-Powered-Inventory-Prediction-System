from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

FORECAST_PERIODS = Literal[7, 14, 30]
HISTORICAL_WINDOWS = Literal[30, 60, 90]
DEMAND_TRENDS = Literal["INCREASING", "DECREASING", "STABLE", "UNCERTAIN"]
STOCKOUT_RISKS = Literal["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"]
DATA_QUALITIES = Literal[
    "INSUFFICIENT_DATA",
    "LIMITED_DATA",
    "MORE_HISTORY_AVAILABLE",
]


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(..., min_length=24, max_length=24)
    forecast_days: FORECAST_PERIODS = Field(default=7)
    historical_window_days: HISTORICAL_WINDOWS = Field(default=30)
    safety_stock: int | None = Field(default=None, ge=0, le=1000000)
    supplier_lead_time_days: int = Field(default=3, ge=1, le=30)
    idempotency_key: str = Field(..., min_length=8, max_length=128)


class DailyForecastItem(BaseModel):
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    predicted_quantity: int = Field(..., ge=0, le=1000000)


class GeminiForecastResponse(BaseModel):
    daily_forecast: list[DailyForecastItem] = Field(..., min_length=1, max_length=31)
    demand_trend: DEMAND_TRENDS
    analysis_summary: str = Field(..., min_length=5, max_length=1500)
    key_factors: list[str] = Field(default_factory=list, max_length=10)
    assumptions: list[str] = Field(default_factory=list, max_length=10)
    limitations: list[str] = Field(default_factory=list, max_length=10)
    recommendations: list[str] = Field(default_factory=list, max_length=10)


class HistoricalDayItem(BaseModel):
    date: str
    quantity_sold: int
    status: Literal["RECORDED_SALE", "ZERO_SALE", "KNOWN_STOCKOUT"]


class ForecastDataSummaryResponse(BaseModel):
    product_id: str
    product_name: str
    sku: str
    category: str
    unit: str
    current_stock: int
    reorder_level: int
    historical_window_days: int
    historical_start_date: str
    historical_end_date: str
    observed_days: int
    sales_observation_days: int
    known_stockout_days: int
    total_quantity_sold: int
    average_daily_sales: float
    recent_7_day_sales: int
    recent_14_day_sales: int
    recent_30_day_sales: int
    max_daily_sales: int
    min_daily_sales: int
    data_quality: DATA_QUALITIES
    data_quality_reason: str
    daily_history: list[HistoricalDayItem]


class DailyForecastResponse(BaseModel):
    date: str
    predicted_quantity: int


class PredictionResponse(BaseModel):
    id: str
    product_id: str
    product_name: str
    sku: str
    unit: str
    model_name: str
    forecast_method: str
    prompt_version: str
    forecast_days: int
    historical_window_days: int
    historical_start_date: datetime
    historical_end_date: datetime
    observed_days: int
    sales_observation_days: int
    historical_sales_total: int
    historical_average_daily_sales: float
    data_quality: DATA_QUALITIES
    current_stock_snapshot: int
    reorder_level_snapshot: int
    safety_stock: int
    supplier_lead_time_days: int
    daily_forecast: list[DailyForecastResponse]
    total_predicted_demand: int
    baseline_predicted_demand: float
    projected_ending_stock: int
    potential_shortage: int
    suggested_reorder_quantity: int
    reorder_trigger: int
    stockout_risk: STOCKOUT_RISKS
    estimated_stockout_date: str | None = None
    estimated_stock_coverage_days: float | None = None
    demand_trend: DEMAND_TRENDS
    analysis_summary: str
    key_factors: list[str]
    assumptions: list[str]
    limitations: list[str]
    recommendations: list[str]
    unusual_forecast_flag: bool = False
    is_stale: bool = False
    created_at: datetime


class PredictionListResponse(BaseModel):
    items: list[PredictionResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class PredictionSummaryResponse(BaseModel):
    products_with_forecasts: int
    products_with_shortage: int
    products_needing_reorder: int
    latest_prediction_date: datetime | None = None
    latest_prediction: PredictionResponse | None = None
