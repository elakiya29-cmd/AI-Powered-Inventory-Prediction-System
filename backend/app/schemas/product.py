from datetime import datetime
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

ALLOWED_UNITS = Literal[
    "Pieces",
    "Kilograms",
    "Grams",
    "Litres",
    "Boxes",
    "Packs",
    "Units",
]


class ProductCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=150)
    sku: str = Field(..., min_length=1, max_length=64)
    category: str = Field(..., min_length=1, max_length=80)
    description: str = Field(default="", max_length=1000)
    unit_price: Decimal = Field(..., ge=0, max_digits=12, decimal_places=2)
    cost_price: Decimal = Field(..., ge=0, max_digits=12, decimal_places=2)
    unit: ALLOWED_UNITS = Field(default="Pieces")
    reorder_level: int = Field(default=10, ge=0, le=1000000)
    supplier_name: str = Field(default="", max_length=150)


class ProductUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=1, max_length=150)
    sku: str | None = Field(default=None, min_length=1, max_length=64)
    category: str | None = Field(default=None, min_length=1, max_length=80)
    description: str | None = Field(default=None, max_length=1000)
    unit_price: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)
    cost_price: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)
    unit: ALLOWED_UNITS | None = None
    reorder_level: int | None = Field(default=None, ge=0, le=1000000)
    supplier_name: str | None = Field(default=None, max_length=150)


class ProductResponse(BaseModel):
    id: str
    name: str
    sku: str
    category: str
    description: str
    unit_price: float
    cost_price: float
    unit: str
    current_stock: int
    reorder_level: int
    supplier_name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    categories: list[str]


class ProductSummaryResponse(BaseModel):
    total_active_products: int
    active_categories: int
    archived_products: int
    recently_added_products: int
