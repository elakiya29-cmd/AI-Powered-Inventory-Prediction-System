from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

MOVEMENT_TYPES = Literal["STOCK_IN", "STOCK_OUT", "ADJUSTMENT"]
STOCK_STATUSES = Literal["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"]


class StockInRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(..., min_length=24, max_length=24)
    quantity: int = Field(..., ge=1, le=1000000)
    reason: str = Field(..., min_length=2, max_length=120)
    reference_number: str = Field(default="", max_length=80)
    notes: str = Field(default="", max_length=500)
    idempotency_key: str = Field(..., min_length=8, max_length=128)


class StockOutRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(..., min_length=24, max_length=24)
    quantity: int = Field(..., ge=1, le=1000000)
    reason: str = Field(..., min_length=2, max_length=120)
    reference_number: str = Field(default="", max_length=80)
    notes: str = Field(default="", max_length=500)
    idempotency_key: str = Field(..., min_length=8, max_length=128)


class StockAdjustmentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(..., min_length=24, max_length=24)
    actual_stock: int = Field(..., ge=0, le=1000000)
    expected_previous_stock: int = Field(..., ge=0, le=1000000)
    reason: str = Field(..., min_length=2, max_length=120)
    notes: str = Field(default="", max_length=500)
    idempotency_key: str = Field(..., min_length=8, max_length=128)


class StockMovementResponse(BaseModel):
    id: str
    product_id: str
    product_name: str
    sku: str
    movement_type: MOVEMENT_TYPES
    quantity: int
    quantity_before: int
    quantity_after: int
    reason: str
    reference_number: str
    notes: str
    idempotency_key: str
    created_at: datetime


class StockMovementListResponse(BaseModel):
    items: list[StockMovementResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class InventoryItemResponse(BaseModel):
    id: str
    name: str
    sku: str
    category: str
    unit: str
    current_stock: int
    reorder_level: int
    cost_price: float
    unit_price: float
    inventory_value: float
    stock_status: STOCK_STATUSES


class InventoryListResponse(BaseModel):
    items: list[InventoryItemResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    categories: list[str]


class UnitBreakdownItem(BaseModel):
    unit: str
    total_units: int


class CategoryDistributionItem(BaseModel):
    name: str
    product_count: int
    inventory_value: float


class InventorySummaryResponse(BaseModel):
    total_active_products: int
    in_stock_count: int
    low_stock_count: int
    out_of_stock_count: int
    total_inventory_value: float
    unit_breakdown: list[UnitBreakdownItem]
    category_distribution: list[CategoryDistributionItem]
