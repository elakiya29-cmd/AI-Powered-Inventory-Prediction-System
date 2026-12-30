from datetime import datetime, timedelta, timezone
from decimal import Decimal
import math
import re
from bson import Decimal128, ObjectId
from bson.errors import InvalidId
from pymongo import ASCENDING, DESCENDING
from pymongo.collection import Collection
from pymongo.errors import DuplicateKeyError, PyMongoError

from app.schemas.product import (
    ProductCreate,
    ProductListResponse,
    ProductResponse,
    ProductSummaryResponse,
    ProductUpdate,
)

SORT_FIELDS = {
    "created_at": "created_at",
    "name": "name",
    "unit_price": "unit_price",
    "current_stock": "current_stock",
    "sku": "sku",
}


def normalize_sku(sku: str) -> str:
    return sku.strip().upper()


def _to_decimal128(value: Decimal) -> Decimal128:
    return Decimal128(str(value))


def _from_decimal128(value) -> float:
    if isinstance(value, Decimal128):
        return float(value.to_decimal())
    return float(value or 0)


def _serialize_product(doc: dict) -> ProductResponse:
    return ProductResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        sku=doc["sku"],
        category=doc["category"],
        description=doc.get("description", ""),
        unit_price=_from_decimal128(doc.get("unit_price")),
        cost_price=_from_decimal128(doc.get("cost_price")),
        unit=doc.get("unit", "Pieces"),
        current_stock=int(doc.get("current_stock", 0)),
        reorder_level=int(doc.get("reorder_level", 0)),
        supplier_name=doc.get("supplier_name", ""),
        is_active=bool(doc.get("is_active", True)),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


def create_product(
    products_col: Collection, user_id: str, payload: ProductCreate
) -> ProductResponse:
    now = datetime.now(timezone.utc)
    doc = {
        "user_id": ObjectId(user_id),
        "name": payload.name.strip(),
        "sku": normalize_sku(payload.sku),
        "category": payload.category.strip(),
        "description": payload.description.strip(),
        "unit_price": _to_decimal128(payload.unit_price),
        "cost_price": _to_decimal128(payload.cost_price),
        "unit": payload.unit,
        "current_stock": 0,
        "reorder_level": payload.reorder_level,
        "supplier_name": payload.supplier_name.strip(),
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    try:
        result = products_col.insert_one(doc)
        doc["_id"] = result.inserted_id
        return _serialize_product(doc)
    except DuplicateKeyError:
        raise ValueError("A product with this SKU already exists in your catalogue.")
    except PyMongoError:
        raise RuntimeError("Database error while creating product.")


def list_products(
    products_col: Collection,
    user_id: str,
    search: str = "",
    category: str = "",
    status_filter: str = "active",
    sort_by: str = "created_at",
    sort_order: str = "desc",
    page: int = 1,
    page_size: int = 10,
) -> ProductListResponse:
    user_oid = ObjectId(user_id)
    query: dict = {"user_id": user_oid}

    if status_filter == "active":
        query["is_active"] = True
    elif status_filter == "archived":
        query["is_active"] = False

    if category and category.lower() != "all":
        query["category"] = category.strip()

    if search and search.strip():
        escaped = re.escape(search.strip())
        regex = {"$regex": escaped, "$options": "i"}
        query["$or"] = [{"name": regex}, {"sku": regex}]

    sort_field = SORT_FIELDS.get(sort_by, "created_at")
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
    items = [_serialize_product(doc) for doc in cursor]
    categories = sorted(
        [
            c
            for c in products_col.distinct("category", {"user_id": user_oid})
            if isinstance(c, str) and c.strip()
        ]
    )

    return ProductListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        categories=categories,
    )


def get_product_by_id(
    products_col: Collection, user_id: str, product_id: str
) -> ProductResponse | None:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        return None
    doc = products_col.find_one({"_id": prod_oid, "user_id": ObjectId(user_id)})
    return _serialize_product(doc) if doc else None


def update_product(
    products_col: Collection, user_id: str, product_id: str, payload: ProductUpdate
) -> ProductResponse | None:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        return None

    updates: dict = {}
    if payload.name is not None:
        updates["name"] = payload.name.strip()
    if payload.sku is not None:
        updates["sku"] = normalize_sku(payload.sku)
    if payload.category is not None:
        updates["category"] = payload.category.strip()
    if payload.description is not None:
        updates["description"] = payload.description.strip()
    if payload.unit_price is not None:
        updates["unit_price"] = _to_decimal128(payload.unit_price)
    if payload.cost_price is not None:
        updates["cost_price"] = _to_decimal128(payload.cost_price)
    if payload.unit is not None:
        updates["unit"] = payload.unit
    if payload.reorder_level is not None:
        updates["reorder_level"] = payload.reorder_level
    if payload.supplier_name is not None:
        updates["supplier_name"] = payload.supplier_name.strip()

    updates["updated_at"] = datetime.now(timezone.utc)

    try:
        doc = products_col.find_one_and_update(
            {"_id": prod_oid, "user_id": ObjectId(user_id)},
            {"$set": updates},
            return_document=True,
        )
        return _serialize_product(doc) if doc else None
    except DuplicateKeyError:
        raise ValueError("A product with this SKU already exists in your catalogue.")
    except PyMongoError:
        raise RuntimeError("Database error while updating product.")


def set_product_active_state(
    products_col: Collection, user_id: str, product_id: str, is_active: bool
) -> ProductResponse | None:
    try:
        prod_oid = ObjectId(product_id)
    except InvalidId:
        return None

    if not is_active:
        existing = products_col.find_one({"_id": prod_oid, "user_id": ObjectId(user_id)})
        if not existing:
            return None
        if int(existing.get("current_stock", 0)) > 0:
            raise ValueError(
                "Cannot archive a product with remaining stock. Record a stock-out or adjustment to 0 first."
            )

    doc = products_col.find_one_and_update(
        {"_id": prod_oid, "user_id": ObjectId(user_id)},
        {"$set": {"is_active": is_active, "updated_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    return _serialize_product(doc) if doc else None


def get_product_summary(
    products_col: Collection, user_id: str
) -> ProductSummaryResponse:
    user_oid = ObjectId(user_id)
    seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)

    total_active = products_col.count_documents({"user_id": user_oid, "is_active": True})
    archived = products_col.count_documents({"user_id": user_oid, "is_active": False})
    recently_added = products_col.count_documents(
        {"user_id": user_oid, "is_active": True, "created_at": {"$gte": seven_days_ago}}
    )
    active_categories = len(
        [
            c
            for c in products_col.distinct(
                "category", {"user_id": user_oid, "is_active": True}
            )
            if isinstance(c, str) and c.strip()
        ]
    )

    return ProductSummaryResponse(
        total_active_products=total_active,
        active_categories=active_categories,
        archived_products=archived,
        recently_added_products=recently_added,
    )
