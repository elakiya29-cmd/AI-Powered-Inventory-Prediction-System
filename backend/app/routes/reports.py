from datetime import datetime
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.database.mongodb import (
    get_predictions_collection,
    get_products_collection,
    get_sales_collection,
    get_stock_movements_collection,
)
from app.schemas.auth import UserResponse
from app.schemas.report import (
    CategoryReportResponse,
    DATE_PRESETS,
    EXPORT_FORMATS,
    InventoryReportResponse,
    PredictionReportResponse,
    ProductPerformanceResponse,
    ProfitReportResponse,
    REPORT_TYPES,
    ReportOverviewResponse,
    SalesReportResponse,
    SalesTrendsResponse,
    StockAlertsReportResponse,
    StockMovementReportResponse,
)
from app.services.report_export_service import generate_csv_bytes, generate_pdf_bytes
from app.services.report_service import (
    get_category_report,
    get_inventory_report,
    get_overview_report,
    get_prediction_report,
    get_product_performance_report,
    get_profit_report,
    get_sales_report,
    get_sales_trends,
    get_stock_alerts_report,
    get_stock_movement_report,
)
from app.services.sales_service import REPORTING_TZ
from app.utils.auth_dependency import get_authenticated_user

router = APIRouter(prefix="/api/reports", tags=["Reports & Analytics"])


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


@router.get("/overview", response_model=ReportOverviewResponse)
def overview_report_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, sales_col, _, predictions_col = _require_collections()
    try:
        return get_overview_report(
            products_col, sales_col, predictions_col, current_user.id, preset, start_date, end_date
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/sales", response_model=SalesReportResponse)
def sales_report_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    payment_method: str = Query(default="all"),
    payment_status: str = Query(default="all"),
    status_filter: str = Query(default="all", alias="status"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=20, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, sales_col, _, _ = _require_collections()
    try:
        return get_sales_report(
            sales_col,
            current_user.id,
            preset,
            start_date,
            end_date,
            payment_method,
            payment_status,
            status_filter,
            page,
            page_size,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/sales/trends", response_model=SalesTrendsResponse)
def sales_trends_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    grouping: Literal["daily", "weekly", "monthly"] = Query(default="daily"),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, sales_col, _, _ = _require_collections()
    try:
        return get_sales_trends(
            sales_col, current_user.id, preset, start_date, end_date, grouping
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/profit", response_model=ProfitReportResponse)
def profit_report_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, sales_col, _, _ = _require_collections()
    try:
        return get_profit_report(sales_col, current_user.id, preset, start_date, end_date)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/products", response_model=ProductPerformanceResponse)
def product_performance_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, sales_col, _, _ = _require_collections()
    try:
        return get_product_performance_report(
            products_col, sales_col, current_user.id, preset, start_date, end_date
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/categories", response_model=CategoryReportResponse)
def category_report_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, sales_col, _, _ = _require_collections()
    try:
        return get_category_report(
            products_col, sales_col, current_user.id, preset, start_date, end_date
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/inventory", response_model=InventoryReportResponse)
def inventory_report_endpoint(
    category: str = Query(default="all", max_length=80),
    stock_status: Literal["all", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"] = Query(default="all"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=20, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, _ = _require_collections()
    return get_inventory_report(
        products_col, current_user.id, category, stock_status, page, page_size
    )


@router.get("/stock-movements", response_model=StockMovementReportResponse)
def stock_movement_report_endpoint(
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    movement_type: Literal["all", "STOCK_IN", "STOCK_OUT", "ADJUSTMENT"] = Query(default="all"),
    product_id: str = Query(default="", max_length=24),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=20, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    _, _, movements_col, _ = _require_collections()
    try:
        return get_stock_movement_report(
            movements_col,
            current_user.id,
            preset,
            start_date,
            end_date,
            movement_type,
            product_id,
            page,
            page_size,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.get("/stock-alerts", response_model=StockAlertsReportResponse)
def stock_alerts_report_endpoint(
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    return get_stock_alerts_report(products_col, predictions_col, current_user.id)


@router.get("/predictions", response_model=PredictionReportResponse)
def prediction_report_endpoint(
    stockout_risk: Literal["all", "CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"] = Query(default="all"),
    page: int = Query(default=1, ge=1, le=1000),
    page_size: int = Query(default=20, ge=1, le=50),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, _, _, predictions_col = _require_collections()
    return get_prediction_report(
        products_col, predictions_col, current_user.id, stockout_risk, page, page_size
    )


@router.get("/export")
def export_report_endpoint(
    report_type: REPORT_TYPES = Query(...),
    export_format: EXPORT_FORMATS = Query(default="csv", alias="format"),
    preset: DATE_PRESETS = Query(default="30d"),
    start_date: str = Query(default="", max_length=16),
    end_date: str = Query(default="", max_length=16),
    current_user: UserResponse = Depends(get_authenticated_user),
):
    products_col, sales_col, movements_col, predictions_col = _require_collections()
    disclaimer = ""
    summary_lines: list[str] = []

    if report_type == "sales":
        rep = get_sales_report(sales_col, current_user.id, preset, start_date, end_date, page=1, page_size=5000)
        title, range_label = "Sales Report", rep.range_label
        summary_lines = [
            f"Total Revenue: INR {rep.total_revenue:.2f} | Transactions: {rep.total_transactions} | Received: INR {rep.payments_received:.2f} | Pending: INR {rep.pending_payments:.2f}"
        ]
        headers = ["Invoice #", "Date", "Customer", "Items", "Subtotal (INR)", "Discount (INR)", "Total (INR)", "Method", "Payment", "Status"]
        rows = [
            [
                r.invoice_number,
                r.created_at.strftime("%Y-%m-%d %H:%M"),
                r.customer_name,
                r.product_count,
                r.subtotal,
                r.discount,
                r.total_amount,
                r.payment_method,
                r.payment_status,
                r.status,
            ]
            for r in rep.items
        ]
    elif report_type == "profit":
        rep = get_profit_report(sales_col, current_user.id, preset, start_date, end_date)
        title, range_label = "Profit Report", rep.range_label
        summary_lines = [
            f"Total Revenue: INR {rep.total_revenue:.2f} | COGS: INR {rep.total_cogs:.2f} | Gross Profit: INR {rep.gross_profit:.2f}"
        ]
        headers = ["Product", "SKU", "Category", "Qty Sold", "Revenue (INR)", "COGS (INR)", "Gross Profit (INR)", "Margin (%)"]
        rows = [
            [r.product_name, r.sku, r.category, r.quantity_sold, r.revenue, r.cogs, r.gross_profit, r.gross_profit_margin or "N/A"]
            for r in rep.product_profitability
        ]
    elif report_type == "products":
        rep = get_product_performance_report(products_col, sales_col, current_user.id, preset, start_date, end_date)
        title, range_label = "Product Performance Report", rep.range_label
        headers = ["Product", "SKU", "Category", "Unit", "Qty Sold", "Revenue (INR)", "COGS (INR)", "Gross Profit (INR)"]
        rows = [
            [r.product_name, r.sku, r.category, r.unit, r.quantity_sold, r.revenue, r.cogs, r.gross_profit]
            for r in rep.top_products
        ]
    elif report_type == "categories":
        rep = get_category_report(products_col, sales_col, current_user.id, preset, start_date, end_date)
        title, range_label = "Category Report", rep.range_label
        headers = ["Category", "Active Products", "Revenue (INR)", "COGS (INR)", "Gross Profit (INR)", "Inventory Value (INR)"]
        rows = [
            [r.category, r.active_products, r.revenue, r.cogs, r.gross_profit, r.inventory_value]
            for r in rep.categories
        ]
    elif report_type == "inventory":
        rep = get_inventory_report(products_col, current_user.id, page=1, page_size=5000)
        title, range_label = "Inventory Report", "Current Snapshot"
        summary_lines = [
            f"Active Products: {rep.total_active_products} | Total Cost Valuation: INR {rep.total_inventory_value:.2f}"
        ]
        headers = ["Product", "SKU", "Category", "Stock", "Unit", "Reorder Level", "Cost (INR)", "Value (INR)", "Status"]
        rows = [
            [r.name, r.sku, r.category, r.current_stock, r.unit, r.reorder_level, r.cost_price, r.inventory_value, r.stock_status]
            for r in rep.items
        ]
    elif report_type == "stock_movements":
        rep = get_stock_movement_report(movements_col, current_user.id, preset, start_date, end_date, page=1, page_size=5000)
        title, range_label = "Stock Movement Report", rep.range_label
        headers = ["Date", "Product", "SKU", "Type", "Qty", "Before", "After", "Reason", "Reference"]
        rows = [
            [r.created_at.strftime("%Y-%m-%d %H:%M"), r.product_name, r.sku, r.movement_type, r.quantity, r.quantity_before, r.quantity_after, r.reason, r.reference_number]
            for r in rep.items
        ]
    elif report_type == "stock_alerts":
        rep = get_stock_alerts_report(products_col, predictions_col, current_user.id)
        title, range_label = "Stock Alerts Report", "Current Snapshot"
        headers = ["Product", "SKU", "Current Stock", "Unit", "Reorder Level", "Status", "AI Suggested Reorder"]
        rows = [
            [r.product_name, r.sku, r.current_stock, r.unit, r.reorder_level, r.stock_status, r.suggested_reorder_quantity if r.suggested_reorder_quantity is not None else "N/A"]
            for r in rep.items
        ]
    else:
        rep = get_prediction_report(products_col, predictions_col, current_user.id, page=1, page_size=5000)
        title, range_label = "AI Prediction Report", "Saved Forecasts"
        disclaimer = "AI forecasts are estimates based on available historical sales data and stated assumptions. Actual future demand may differ."
        headers = ["Product", "SKU", "Generated", "Period (d)", "Predicted Demand", "Shortage", "Suggested Reorder", "Risk", "Trend"]
        rows = [
            [r.product_name, r.sku, r.created_at.strftime("%Y-%m-%d"), r.forecast_days, r.total_predicted_demand, r.potential_shortage, r.suggested_reorder_quantity, r.stockout_risk, r.demand_trend]
            for r in rep.items
        ]

    today_str = datetime.now(REPORTING_TZ).strftime("%Y-%m-%d")
    filename = f"stockpilot-{report_type}-report-{today_str}.{export_format}"

    try:
        if export_format == "csv":
            data = generate_csv_bytes(headers, rows)
            media_type = "text/csv; charset=utf-8"
        else:
            data = generate_pdf_bytes(title, range_label, summary_lines, headers, rows, disclaimer)
            media_type = "application/pdf"
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))

    return Response(
        content=data,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
