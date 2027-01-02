# StockPilot AI — Deployment Readiness (Stage 11)

## Production Checklist
1. **Backend Environment (`backend/.env`):** Set `MONGODB_URI`, `DATABASE_NAME=smart_inventory_db`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-flash-lite-latest`, strong `JWT_SECRET_KEY`, and `COOKIE_SECURE=true` (HTTPS).
2. **CORS & Cookies:** Update `CORS_ORIGINS` in `settings.py` to your production frontend origin (never `*` with `withCredentials: true`).
3. **Frontend Environment:** Set `VITE_API_BASE_URL` to your production FastAPI URL before `npm run build`.
4. **Database:** MongoDB Atlas `users`, `products`, `stock_movements`, `sales`, and `predictions` indexes are created automatically on startup.
