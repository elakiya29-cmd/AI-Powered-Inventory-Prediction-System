from datetime import datetime, timedelta, timezone
from decimal import Decimal
import uuid
from unittest.mock import AsyncMock, patch
from bson import ObjectId
from fastapi.testclient import TestClient
import pytest

from app.database.mongodb import (
    get_predictions_collection,
    get_products_collection,
    get_sales_collection,
    get_stock_movements_collection,
    get_users_collection,
)
from app.main import app
from app.schemas.prediction import DailyForecastItem, GeminiForecastResponse
from app.services.sales_service import REPORTING_TZ


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _unique_email(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:8]}@example.com"


def _register_and_login(client: TestClient, email: str, password: str = "Password123!") -> str:
    reg = client.post(
        "/api/auth/register",
        json={"full_name": "Stage11 Tester", "email": email, "password": password},
    )
    assert reg.status_code == 201
    user_id = reg.json()["user"]["id"]
    login = client.post("/api/auth/login", json={"email": email, "password": password})
    assert login.status_code == 200
    return user_id


def _cleanup_user_data(user_ids: list[str]):
    oids = [ObjectId(uid) for uid in user_ids if uid]
    if not oids:
        return
    get_predictions_collection().delete_many({"user_id": {"$in": oids}})
    get_sales_collection().delete_many({"user_id": {"$in": oids}})
    get_stock_movements_collection().delete_many({"user_id": {"$in": oids}})
    get_products_collection().delete_many({"user_id": {"$in": oids}})
    get_users_collection().delete_many({"_id": {"$in": oids}})


def test_health_and_root(client: TestClient):
    r_root = client.get("/")
    assert r_root.status_code == 200
    r_health = client.get("/health")
    assert r_health.status_code == 200
    assert r_health.json()["database"] == "connected"


def test_auth_security_and_protected_routes(client: TestClient):
    # Unauthenticated access rejected
    for path in ["/api/auth/me", "/api/products", "/api/inventory", "/api/sales", "/api/predictions", "/api/reports/overview"]:
        assert client.get(path).status_code == 401

    email = _unique_email("s11_auth")
    uid = None
    try:
        uid = _register_and_login(client, email)
        me = client.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["email"] == email
        assert "password_hash" not in me.json()

        # Duplicate email rejected
        dup = client.post(
            "/api/auth/register",
            json={"full_name": "Dup", "email": email, "password": "Password123!"},
        )
        assert dup.status_code == 409

        # Disallowed Origin rejected
        bad_origin = client.post(
            "/api/auth/logout",
            headers={"Origin": "https://evil.example.com"},
        )
        assert bad_origin.status_code == 403

        # Logout clears cookie
        out = client.post("/api/auth/logout")
        assert out.status_code == 200
        assert client.get("/api/auth/me").status_code == 401
    finally:
        if uid:
            _cleanup_user_data([uid])


def test_end_to_end_business_workflow_and_isolation(client: TestClient):
    email_a = _unique_email("s11_usera")
    email_b = _unique_email("s11_userb")
    uid_a = uid_b = None

    try:
        uid_a = _register_and_login(client, email_a)

        # 1. Create product (stock=0)
        p_res = client.post(
            "/api/products",
            json={
                "name": "Reconcile Mouse",
                "sku": "RM-599",
                "category": "Electronics",
                "unit_price": 599.00,
                "cost_price": 350.00,
                "unit": "Pieces",
                "reorder_level": 2,
            },
        )
        assert p_res.status_code == 201
        prod_id = p_res.json()["id"]
        assert p_res.json()["current_stock"] == 0

        # 2. Archive & Restore zero-stock product
        arch = client.delete(f"/api/products/{prod_id}")
        assert arch.status_code == 200 and arch.json()["is_active"] is False
        rest = client.post(f"/api/products/{prod_id}/restore")
        assert rest.status_code == 200 and rest.json()["is_active"] is True

        # 3. Stock In 10 units
        si = client.post(
            "/api/inventory/stock-in",
            json={
                "product_id": prod_id,
                "quantity": 10,
                "reason": "Initial Stock",
                "idempotency_key": f"s11-in-{uuid.uuid4().hex}",
            },
        )
        assert si.status_code == 201 and si.json()["quantity_after"] == 10

        # Cannot archive product with nonzero stock
        assert client.delete(f"/api/products/{prod_id}").status_code == 409

        # 4. Record Sale: 5 units @ 599, discount 100 -> Rev 2895, COGS 1750, GP 1145, Margin 39.55%
        sale_res = client.post(
            "/api/sales",
            json={
                "customer_name": "Test Buyer",
                "items": [{"product_id": prod_id, "quantity": 5}],
                "discount": 100.00,
                "payment_method": "UPI",
                "payment_status": "Paid",
                "idempotency_key": f"s11-sale-{uuid.uuid4().hex}",
            },
        )
        assert sale_res.status_code == 201
        sale_data = sale_res.json()
        assert sale_data["subtotal"] == 2995.0
        assert sale_data["total_amount"] == 2895.0
        assert sale_data["total_cost"] == 1750.0
        assert sale_data["gross_profit"] == 1145.0
        assert sale_data["gross_profit_margin"] == 39.55

        # 5. Reports & Exports reconcile
        ov = client.get("/api/reports/overview?preset=30d")
        assert ov.status_code == 200
        assert ov.json()["total_revenue"] == 2895.0
        assert ov.json()["gross_profit"] == 1145.0

        csv_res = client.get("/api/reports/export?report_type=sales&format=csv&preset=30d")
        assert csv_res.status_code == 200
        assert "text/csv" in csv_res.headers["content-type"]

        pdf_res = client.get("/api/reports/export?report_type=sales&format=pdf&preset=30d")
        assert pdf_res.status_code == 200
        assert pdf_res.content.startswith(b"%PDF")

        # 6. Mocked Gemini forecast generation
        now_local = datetime.now(REPORTING_TZ)
        future_dates = [(now_local + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(1, 8)]
        mock_gemini = GeminiForecastResponse(
            daily_forecast=[DailyForecastItem(date=d, predicted_quantity=3) for d in future_dates],
            demand_trend="STABLE",
            analysis_summary="Mocked deterministic forecast.",
            key_factors=["Steady sales"],
            assumptions=["No stockouts"],
            limitations=["Test fixture"],
            recommendations=["Monitor stock"],
        )
        # Backdate product & add 3 distinct sales days for sufficiency
        get_products_collection().update_one(
            {"_id": ObjectId(prod_id)},
            {"$set": {"created_at": datetime.now(timezone.utc) - timedelta(days=15)}},
        )
        s_col = get_sales_collection()
        for off in (2, 3, 4):
            s_col.update_one(
                {"_id": ObjectId(sale_data["id"])},
                {"$set": {"created_at": datetime.now(timezone.utc) - timedelta(days=off)}},
            )
            break

        with patch("app.services.forecast_service.prepare_forecast_data") as mock_prep, patch(
            "app.services.forecast_service.generate_structured_forecast",
            new=AsyncMock(return_value=mock_gemini),
        ):
            from app.schemas.prediction import ForecastDataSummaryResponse

            mock_prep.return_value = ForecastDataSummaryResponse(
                product_id=prod_id,
                product_name="Reconcile Mouse",
                sku="RM-599",
                category="Electronics",
                unit="Pieces",
                current_stock=5,
                reorder_level=2,
                historical_window_days=30,
                historical_start_date=(now_local - timedelta(days=15)).strftime("%Y-%m-%d"),
                historical_end_date=(now_local - timedelta(days=1)).strftime("%Y-%m-%d"),
                observed_days=15,
                sales_observation_days=4,
                known_stockout_days=0,
                total_quantity_sold=12,
                average_daily_sales=0.8,
                recent_7_day_sales=5,
                recent_14_day_sales=12,
                recent_30_day_sales=12,
                max_daily_sales=5,
                min_daily_sales=0,
                data_quality="LIMITED_DATA",
                data_quality_reason="Adequate for test.",
                daily_history=[],
            )
            pred_res = client.post(
                "/api/predictions/generate",
                json={
                    "product_id": prod_id,
                    "forecast_days": 7,
                    "historical_window_days": 30,
                    "safety_stock": 2,
                    "supplier_lead_time_days": 3,
                    "idempotency_key": f"s11-pred-{uuid.uuid4().hex}",
                },
            )
            assert pred_res.status_code == 201
            assert pred_res.json()["total_predicted_demand"] == 21

        # 7. Cancel sale -> stock restored to 10
        cancel_res = client.post(
            f"/api/sales/{sale_data['id']}/cancel",
            json={"reason": "Stage 11 verification"},
        )
        assert cancel_res.status_code == 200
        assert cancel_res.json()["status"] == "CANCELLED"
        assert client.get(f"/api/products/{prod_id}").json()["current_stock"] == 10

        # 8. Cross-user isolation: User B cannot access User A's product or sale
        client.post("/api/auth/logout")
        uid_b = _register_and_login(client, email_b)
        assert client.get(f"/api/products/{prod_id}").status_code == 404
        assert client.get(f"/api/sales/{sale_data['id']}").status_code == 404
        assert client.get("/api/reports/overview?preset=30d").json()["total_revenue"] == 0.0
    finally:
        _cleanup_user_data([uid_a, uid_b])
