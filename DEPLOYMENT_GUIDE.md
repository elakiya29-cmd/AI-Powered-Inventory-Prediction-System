# StockPilot AI — Deployment Guide (Stage 12)

## 1. Architecture
- **Frontend:** React + Vite + Tailwind CSS v4 on **Vercel** (`frontend/`).
- **Backend:** Python FastAPI + Uvicorn on **Render** (`backend/`).
- **Database:** **MongoDB Atlas** (`smart_inventory_db`).
- **AI Engine:** **Google Gemini API** (`gemini-flash-lite-latest`).

## 2. Backend Deployment (Render)
1. Sign in to [Render](https://render.com) and connect your GitHub repository.
2. Create a **Web Service** (or use `render.yaml`):
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`
3. Add environment variables in Render:
   - `MONGODB_URI`, `DATABASE_NAME=smart_inventory_db`
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-flash-lite-latest`, `GEMINI_TIMEOUT_SECONDS=30`, `GEMINI_MAX_RETRIES=2`
   - `JWT_SECRET_KEY` (strong random secret), `JWT_ALGORITHM=HS256`, `ACCESS_TOKEN_EXPIRE_MINUTES=60`
   - `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax`, `APP_ENV=production`
   - `ALLOWED_ORIGINS=https://your-vercel-app.vercel.app`
4. Deploy and verify `GET /health` returns `{"status": "ok", "database": "connected", "gemini_configured": true}`.

## 3. Frontend Deployment (Vercel)
1. Replace `https://YOUR-RENDER-BACKEND-URL.onrender.com` in `frontend/vercel.json` with your actual Render URL.
   - Using `/api/(.*)` reverse proxy keeps `HttpOnly` `SameSite=Lax` cookies same-origin.
2. Sign in to [Vercel](https://vercel.com), import the repository, and set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Set `VITE_API_BASE_URL=` (empty) so Axios sends requests to same-origin `/api/*`.
4. Deploy and update `ALLOWED_ORIGINS` on Render with your live Vercel URL.

## 4. Hosting Limitations (Free Tier)
- Render free tier spins down after inactivity (cold starts ~30–60s).
- MongoDB Atlas M0 free tier: 512 MB storage, shared RAM.
- Gemini API free tier: subject to per-minute and daily rate/quota limits.
