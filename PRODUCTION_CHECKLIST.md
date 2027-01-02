# StockPilot AI — Production Checklist

- [ ] `backend/.env` and `.venv/` excluded from Git.
- [ ] Render Web Service deployed with `MONGODB_URI`, `GEMINI_API_KEY`, `JWT_SECRET_KEY`, `COOKIE_SECURE=true`, `ALLOWED_ORIGINS`.
- [ ] `GET /health` on Render returns `database: connected` and `gemini_configured: true`.
- [ ] `frontend/vercel.json` updated with actual Render backend URL.
- [ ] Vercel deployed with `VITE_API_BASE_URL=` (empty) for same-origin `/api/*` proxy.
- [ ] Live browser verification completed for `/`, `/login`, `/register`, `/dashboard`, `/products`, `/inventory`, `/sales`, `/predictions`, `/reports`.
