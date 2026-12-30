from datetime import datetime
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

PAYMENT_METHODS = Literal["Cash", "UPI", "Card", "Bank Transfer", "Other"]
PAYMENT_STATUSES = Literal["Paid", "Pending"]
SALE_STATUSES = Literal["COMPLETED", "CANCELLED"]


class SaleItemCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(..., min_length=24, max_length=24)
    quantity: int = Field(..., ge=1, le=100000)


class SaleCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    customer_name: str = Field(default="Walk-in Customer", max_length=120)
    items: list[SaleItemCreate] = Field(..., min_length=1, max_length=100)
    discount: Decimal = Field(default=Decimal("0.00"), ge=0, max_digits=12, decimal_places=2)
    payment_method: PAYMENT_METHODS = Field(default="Cash")
    payment_status: PAYMENT_STATUSES = Field(default="Paid")
    notes: str = Field(default="", max_length=500)
    idempotency_key: str = Field(..., min_length=8, max_length=128)


class SaleCancellationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    reason: str = Field(..., min_length=2, max_length=250)


class SaleItemResponse(BaseModel):
    product_id: str
    product_name: str
    sku: str
    category: str
    unit: str
    quantity: int
    unit_price: float
    unit_cost: float
    line_total: float
    line_cost: float


class SaleResponse(BaseModel):
    id: str
    invoice_number: str
    customer_name: str
    items: list[SaleItemResponse]
    subtotal: float
    discount: float
    total_amount: float
    total_cost: float
    gross_profit: float
    gross_profit_margin: float | None
    payment_method: PAYMENT_METHODS
    payment_status: PAYMENT_STATUSES
    status: SALE_STATUSES
    notes: str
    idempotency_key: str
    created_at: datetime
    cancelled_at: datetime | None = None
    cancellation_reason: str | None = None


class SaleListResponse(BaseModel):
    items: list[SaleResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class SalesSummaryResponse(BaseModel):
    total_revenue: float
    total_transactions: int
    gross_profit: float
    payments_received: float
    pending_payments: float
    range_label: str


class SalesChartPoint(BaseModel):
    date: str
    revenue: float
    transactions: int


class SalesChartResponse(BaseModel):
    range: str
    timezone: str
    points: list[SalesChartPoint]


class TopSellingProductItem(BaseModel):
    product_id: str
    product_name: str
    sku: str
    unit: str
    quantity_sold: int
    revenue: float


class ProductDailySalePoint(BaseModel):
    date: str
    quantity_sold: int


class ProductSalesHistoryResponse(BaseModel):
    product_id: str
    product_name: str
    category: str
    unit: str
    current_stock: int
    reorder_level: int
    observed_days: int
    observation_start: str
    observation_end: str
    daily_sales: list[ProductDailySalePoint]
    note: str
