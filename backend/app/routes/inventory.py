from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.database.mongodb import (
    get_mongo_client,
    get_products_collection,
    get_stock_movements_collection,
)
from app.schemas.auth import UserResponse
from app.schemas.inventory import (
    InventoryItemResponse,
    InventoryListResponse,
    InventorySummaryResponse,
    StockAdjustmentRequest,
    StockInRequest,
    StockMovementListResponse,
    StockMovementResponse,
    StockOutRequest,
)
from app.services.inventory_service import (
    InventoryConflictError,
    InventoryNotFoundError,
    adjust_stock,
    get_inventory,
    get_inventory_summary,
    get_low_stock_products,
    get_out_of_stock_products,
    get_product_stock_history,
    get_stock_movements,
    stock_in,
    stock_out,
)
from app.utils.auth_dependency import get_authenticated_user, validate_origin

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])


def _require_collections():
    client = get_mongo_client()
    products_col = get_products_collection()
    movements_col = get_stock_movements_collection()
    if client is None or products_col is None or movements_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    return client, products_col, movements_col


@router.get("", response_model=InventoryListResponse)
def list_inventory_endpoint(
    search: str = Query(default="", max_length=100),
    category: str = Query(default="", max_length=80),
    stock_status: Literal["all", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"] = Query(default="all"),
    sort_by: Literal["name", "sku", "current_stock", "reorder_level", "cost_price"] = Query(default="name"),
    sort_order: Literal["asc", "desc"] = Query(default="asc"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, _ = _require_collections()
    return get_inventory(
        products_col=products_col,
        user_id=current_user.id,
        search=search,
        category=category,
        stock_status=stock_status,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )


@router.get("/summary", response_model=InventorySummaryResponse)
def inventory_summary_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, _ = _require_collections()
    return get_inventory_summary(products_col, current_user.id)


@router.get("/low-stock", response_model=list[InventoryItemResponse])
def low_stock_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, _ = _require_collections()
    return get_low_stock_products(products_col, current_user.id)


@router.get("/out-of-stock", response_model=list[InventoryItemResponse])
def out_of_stock_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, _ = _require_collections()
    return get_out_of_stock_products(products_col, current_user.id)


@router.get("/movements", response_model=StockMovementListResponse)
def stock_movements_endpoint(
    product_id: str = Query(default="", max_length=24),
    movement_type: Literal["all", "STOCK_IN", "STOCK_OUT", "ADJUSTMENT"] = Query(default="all"),
    start_date: str = Query(default="", max_length=32),
    end_date: str = Query(default="", max_length=32),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, movements_col = _require_collections()
    return get_stock_movements(
        movements_col=movements_col,
        user_id=current_user.id,
        product_id=product_id,
        movement_type=movement_type,
        start_date=start_date,
        end_date=end_date,
        page=page,
        page_size=page_size,
    )


@router.get("/products/{product_id}/history", response_model=StockMovementListResponse)
def product_history_endpoint(
    product_id: str,
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=20, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, movements_col = _require_collections()
    try:
        return get_product_stock_history(
            products_col=products_col,
            movements_col=movements_col,
            user_id=current_user.id,
            product_id=product_id,
            page=page,
            page_size=page_size,
        )
    except InventoryNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("/stock-in", response_model=StockMovementResponse, status_code=status.HTTP_201_CREATED)
def stock_in_endpoint(
    payload: StockInRequest,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    client, products_col, movements_col = _require_collections()
    try:
        return stock_in(client, products_col, movements_col, current_user.id, payload)
    except InventoryNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except InventoryConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/stock-out", response_model=StockMovementResponse, status_code=status.HTTP_201_CREATED)
def stock_out_endpoint(
    payload: StockOutRequest,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    client, products_col, movements_col = _require_collections()
    try:
        return stock_out(client, products_col, movements_col, current_user.id, payload)
    except InventoryNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except InventoryConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/adjustment", response_model=StockMovementResponse, status_code=status.HTTP_201_CREATED)
def adjust_stock_endpoint(
    payload: StockAdjustmentRequest,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    client, products_col, movements_col = _require_collections()
    try:
        return adjust_stock(client, products_col, movements_col, current_user.id, payload)
    except InventoryNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except InventoryConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
