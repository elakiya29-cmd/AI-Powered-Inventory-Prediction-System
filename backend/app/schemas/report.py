from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field

DATE_PRESETS = Literal[
    "today",
    "7d",
    "30d",
    "90d",
    "this_month",
    "last_month",
    "this_year",
    "custom",
]

REPORT_TYPES = Literal[
    "sales",
    "profit",
    "products",
    "categories",
    "inventory",
    "stock_movements",
    "stock_alerts",
    "predictions",
]

EXPORT_FORMATS = Literal["csv", "pdf"]


class PeriodComparisonItem(BaseModel):
    current_value: float
    previous_value: float
    percentage_change: float | None = None


class ReportOverviewResponse(BaseModel):
    range_label: str
    start_date: str
    end_date: str
    total_revenue: float
    total_transactions: int
    total_cogs: float
    gross_profit: float
    gross_profit_margin: float | None = None
    average_order_value: float | None = None
    payments_received: float
    pending_payments: float
    revenue_comparison: PeriodComparisonItem
    profit_comparison: PeriodComparisonItem
    total_active_products: int
    inventory_value: float
    low_stock_count: int
    out_of_stock_count: int
    products_with_forecasts: int
    products_with_shortage: int


class SalesReportRow(BaseModel):
    id: str
    invoice_number: str
    created_at: datetime
    customer_name: str
    product_count: int
    subtotal: float
    discount: float
    total_amount: float
    payment_method: str
    payment_status: str
    status: str


class PaymentMethodBreakdown(BaseModel):
    method: str
    count: int
    amount: float


class SalesReportResponse(BaseModel):
    range_label: str
    total_revenue: float
    total_transactions: int
    average_order_value: float | None = None
    payments_received: float
    pending_payments: float
    cancelled_count: int
    payment_breakdown: list[PaymentMethodBreakdown]
    items: list[SalesReportRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class SalesTrendPoint(BaseModel):
    label: str
    revenue: float
    cost: float
    gross_profit: float
    transactions: int


class SalesTrendsResponse(BaseModel):
    range_label: str
    grouping: Literal["daily", "weekly", "monthly"]
    timezone: str
    points: list[SalesTrendPoint]


class ProductProfitRow(BaseModel):
    product_id: str
    product_name: str
    sku: str
    category: str
    unit: str
    quantity_sold: int
    revenue: float
    cogs: float
    gross_profit: float
    gross_profit_margin: float | None = None


class CategoryPerformanceRow(BaseModel):
    category: str
    active_products: int = 0
    revenue: float
    cogs: float
    gross_profit: float
    inventory_value: float = 0.0


class ProfitReportResponse(BaseModel):
    range_label: str
    total_revenue: float
    total_cogs: float
    gross_profit: float
    gross_profit_margin: float | None = None
    product_profitability: list[ProductProfitRow]
    category_profitability: list[CategoryPerformanceRow]


class SlowMovingProductRow(BaseModel):
    product_id: str
    product_name: str
    sku: str
    category: str
    unit: str
    quantity_sold: int
    current_stock: int
    status_note: str


class ProductPerformanceResponse(BaseModel):
    range_label: str
    top_products: list[ProductProfitRow]
    slow_moving: list[SlowMovingProductRow]


class CategoryReportResponse(BaseModel):
    range_label: str
    categories: list[CategoryPerformanceRow]


class InventoryReportRow(BaseModel):
    id: str
    name: str
    sku: str
    category: str
    current_stock: int
    unit: str
    reorder_level: int
    cost_price: float
    inventory_value: float
    stock_status: str
    supplier_name: str


class InventoryReportResponse(BaseModel):
    total_active_products: int
    in_stock_count: int
    low_stock_count: int
    out_of_stock_count: int
    total_inventory_value: float
    category_valuation: list[CategoryPerformanceRow]
    items: list[InventoryReportRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class StockMovementReportRow(BaseModel):
    id: str
    created_at: datetime
    product_name: str
    sku: str
    movement_type: str
    quantity: int
    quantity_before: int
    quantity_after: int
    reason: str
    reference_number: str
    source_type: str


class StockMovementReportResponse(BaseModel):
    range_label: str
    items: list[StockMovementReportRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class StockAlertReportRow(BaseModel):
    product_id: str
    product_name: str
    sku: str
    current_stock: int
    unit: str
    reorder_level: int
    stock_status: str
    suggested_reorder_quantity: int | None = None
    forecast_date: datetime | None = None
    is_stale: bool = False


class StockAlertsReportResponse(BaseModel):
    items: list[StockAlertReportRow]


class PredictionReportRow(BaseModel):
    id: str
    product_id: str
    product_name: str
    sku: str
    unit: str
    created_at: datetime
    observed_days: int
    forecast_days: int
    data_quality: str
    current_stock_snapshot: int
    total_predicted_demand: int
    baseline_predicted_demand: float
    potential_shortage: int
    suggested_reorder_quantity: int
    supplier_lead_time_days: int
    safety_stock: int
    stockout_risk: str
    estimated_stockout_date: str | None = None
    demand_trend: str
    model_name: str
    is_stale: bool


class PredictionReportResponse(BaseModel):
    products_with_forecasts: int
    products_without_forecasts: int
    risk_counts: dict[str, int]
    items: list[PredictionReportRow]
    total: int
    page: int
    page_size: int
    total_pages: int
