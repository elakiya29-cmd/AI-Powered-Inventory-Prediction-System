from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.database.mongodb import (
    get_mongo_client,
    get_products_collection,
    get_sales_collection,
    get_stock_movements_collection,
)
from app.schemas.auth import UserResponse
from app.schemas.sale import (
    ProductSalesHistoryResponse,
    SaleCancellationRequest,
    SaleCreate,
    SaleListResponse,
    SaleResponse,
    SalesChartResponse,
    SalesSummaryResponse,
    TopSellingProductItem,
)
from app.services.sales_service import (
    SaleConflictError,
    SaleNotFoundError,
    cancel_sale,
    create_sale,
    get_product_sales_history,
    get_sale_by_id,
    get_sales,
    get_sales_chart,
    get_sales_summary,
    get_top_selling_products,
)
from app.utils.auth_dependency import get_authenticated_user, validate_origin

router = APIRouter(prefix="/api/sales", tags=["Sales"])


def _require_collections():
    client = get_mongo_client()
    products_col = get_products_collection()
    movements_col = get_stock_movements_collection()
    sales_col = get_sales_collection()
    if client is None or products_col is None or movements_col is None or sales_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    return client, products_col, movements_col, sales_col


@router.post("", response_model=SaleResponse, status_code=status.HTTP_201_CREATED)
def create_sale_endpoint(
    payload: SaleCreate,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    client, products_col, movements_col, sales_col = _require_collections()
    try:
        return create_sale(
            client, products_col, movements_col, sales_col, current_user.id, payload
        )
    except SaleNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except SaleConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.get("", response_model=SaleListResponse)
def list_sales_endpoint(
    search: str = Query(default="", max_length=100),
    product_id: str = Query(default="", max_length=24),
    start_date: str = Query(default="", max_length=32),
    end_date: str = Query(default="", max_length=32),
    payment_method: Literal["all", "Cash", "UPI", "Card", "Bank Transfer", "Other"] = Query(default="all"),
    payment_status: Literal["all", "Paid", "Pending"] = Query(default="all"),
    status_filter: Literal["all", "COMPLETED", "CANCELLED"] = Query(default="all", alias="status"),
    sort_by: Literal["created_at", "total_amount", "invoice_number", "customer_name"] = Query(default="created_at"),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, _, sales_col = _require_collections()
    return get_sales(
        sales_col=sales_col,
        user_id=current_user.id,
        search=search,
        product_id=product_id,
        start_date=start_date,
        end_date=end_date,
        payment_method=payment_method,
        payment_status=payment_status,
        status_filter=status_filter,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )


@router.get("/summary", response_model=SalesSummaryResponse)
def sales_summary_endpoint(
    days: int = Query(default=30, ge=1, le=365),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, _, sales_col = _require_collections()
    return get_sales_summary(sales_col, current_user.id, days=days)


@router.get("/chart", response_model=SalesChartResponse)
def sales_chart_endpoint(
    range_key: Literal["7d", "30d", "90d"] = Query(default="30d", alias="range"),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, _, sales_col = _require_collections()
    return get_sales_chart(sales_col, current_user.id, range_key=range_key)


@router.get("/top-products", response_model=list[TopSellingProductItem])
def top_products_endpoint(
    limit: int = Query(default=5, ge=1, le=20),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, _, sales_col = _require_collections()
    return get_top_selling_products(sales_col, current_user.id, limit=limit)


@router.get("/products/{product_id}/history", response_model=ProductSalesHistoryResponse)
def product_sales_history_endpoint(
    product_id: str,
    days: int = Query(default=30, ge=1, le=365),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, products_col, _, sales_col = _require_collections()
    try:
        return get_product_sales_history(
            products_col, sales_col, current_user.id, product_id, days=days
        )
    except SaleNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("/{sale_id}", response_model=SaleResponse)
def get_sale_endpoint(
    sale_id: str,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, _, sales_col = _require_collections()
    sale = get_sale_by_id(sales_col, current_user.id, sale_id)
    if sale is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sale not found.")
    return sale


@router.post("/{sale_id}/cancel", response_model=SaleResponse)
def cancel_sale_endpoint(
    sale_id: str,
    payload: SaleCancellationRequest,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    client, products_col, movements_col, sales_col = _require_collections()
    try:
        return cancel_sale(
            client, products_col, movements_col, sales_col, current_user.id, sale_id, payload.reason
        )
    except SaleNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except SaleConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
