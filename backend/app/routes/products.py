from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.database.mongodb import get_products_collection
from app.schemas.auth import UserResponse
from app.schemas.product import (
    ProductCreate,
    ProductListResponse,
    ProductResponse,
    ProductSummaryResponse,
    ProductUpdate,
)
from app.services.product_service import (
    create_product,
    get_product_by_id,
    get_product_summary,
    list_products,
    set_product_active_state,
    update_product,
)
from app.utils.auth_dependency import get_authenticated_user, validate_origin

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product_endpoint(
    payload: ProductCreate,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )

    try:
        return create_product(products_col, current_user.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    except RuntimeError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create product.",
        )


@router.get("", response_model=ProductListResponse)
def list_products_endpoint(
    search: str = Query(default="", max_length=100),
    category: str = Query(default="", max_length=80),
    status_filter: Literal["active", "archived", "all"] = Query(default="active", alias="status"),
    sort_by: Literal["created_at", "name", "unit_price", "current_stock", "sku"] = Query(default="created_at"),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=10, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    return list_products(
        products_col=products_col,
        user_id=current_user.id,
        search=search,
        category=category,
        status_filter=status_filter,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )


@router.get("/summary", response_model=ProductSummaryResponse)
def product_summary_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    return get_product_summary(products_col, current_user.id)


@router.get("/{product_id}", response_model=ProductResponse)
def get_product_endpoint(
    product_id: str,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    product = get_product_by_id(products_col, current_user.id, product_id)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return product


@router.patch("/{product_id}", response_model=ProductResponse)
def update_product_endpoint(
    product_id: str,
    payload: ProductUpdate,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    try:
        product = update_product(products_col, current_user.id, product_id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    except RuntimeError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update product.",
        )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return product


@router.delete("/{product_id}", response_model=ProductResponse)
def archive_product_endpoint(
    product_id: str,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    try:
        product = set_product_active_state(products_col, current_user.id, product_id, False)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return product


@router.post("/{product_id}/restore", response_model=ProductResponse)
def restore_product_endpoint(
    product_id: str,
    request: Request,
    current_user: UserResponse = Depends(get_authenticated_user),
):
    validate_origin(request)
    products_col = get_products_collection()
    if products_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )
    product = set_product_active_state(products_col, current_user.id, product_id, True)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return product
