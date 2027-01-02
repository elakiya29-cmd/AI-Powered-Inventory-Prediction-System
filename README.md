# StockPilot AI – AI-Based Smart Inventory Prediction System

A final-year B.Sc Computer Science project.

**Completed Stages:**
- **Stage 1:** Project planning and setup (React + Vite, FastAPI, MongoDB Atlas, Google Gemini SDK)
- **Stage 2:** UI design system (`frontend/src/components/ui/`, `frontend/src/layouts/`, `DESIGN_SYSTEM.md`)
- **Stage 3:** SaaS landing page (`frontend/src/pages/LandingPage.jsx`, `frontend/src/components/landing/`) at `/`
- **Stage 4:** Authentication (Argon2 + JWT in `HttpOnly` cookies, `/login`, `/register`, protected `/dashboard`)
- **Stage 5:** Main dashboard (`frontend/src/layouts/DashboardLayout.jsx`, `frontend/src/pages/Dashboard.jsx`, `frontend/src/components/dashboard/`, `frontend/src/data/dashboardMockData.js`)
- **Stage 6:** Product management (`products` collection with `(user_id, sku)` unique index, `/api/products/*` CRUD + archive/restore, `/products` page, collapsible sidebar with `localStorage` persistence, visible Edit/Restore actions & status tabs)
- **Stage 7:** Inventory management (`stock_movements` immutable ledger with Atlas multi-document transactions, idempotency keys, `/api/inventory/*` endpoints, `/inventory` page, and live inventory metrics on `/dashboard`)
- **Stage 8:** Sales management (permanent `Restore Product` button + modal fix, `sales` collection with embedded line items & Atlas transactions, automatic stock deduction, printable invoices, gross profit & revenue analytics, `/api/sales/*`, `/sales` page, and live sales data on `/dashboard`)
- **Stage 9:** Gemini AI integration (Google Gen AI SDK `google-genai` structured JSON demand estimation, `predictions` collection, data sufficiency rules, deterministic reorder & stockout risk calculations, `/api/predictions/*`, `/predictions` page, and live AI insights on `/dashboard`)
- **Stage 10:** Reports and analytics (`/api/reports/*` overview, sales, profit with proportional `Decimal` discount allocation, product performance, categories, inventory valuation, stock movements, stock alerts, AI predictions, Excel-safe CSV + ReportLab PDF export, print support, and `/reports` page)
- **Stage 11:** Testing and debugging (`pytest` + `TestClient` API integration suite, `TESTING_PLAN.md`, `TEST_RESULTS.md`, `BUG_REPORT.md`, `DEPLOYMENT_READINESS.md`)
- **Stage 12:** Final deployment (`render.yaml`, `frontend/vercel.json`, `DEPLOYMENT_GUIDE.md`, `PRODUCTION_CHECKLIST.md`, `PROJECT_COMPLETION_REPORT.md`)

## Technology Stack

**Frontend**
- React.js with Vite (JavaScript)
- Tailwind CSS
- Axios
- React Router DOM
- Lucide React
- Recharts

**Backend**
- Python + FastAPI
- Uvicorn
- Pydantic
- PyMongo

**Database**
- MongoDB & MongoDB Compass (`smart_inventory_db`)

**AI**
- Google Gemini API via Official Google Gen AI Python SDK (`google-genai`)

## Folder Structure

```text
StockPilot-AI/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   └── index.html
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── database/
│   │   ├── schemas/
│   │   ├── utils/
│   │   ├── config/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
├── README.md
└── .gitignore
```

## Installation & Running

### 1. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

### 2. Backend Setup

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend runs at `http://127.0.0.1:8000` with Swagger docs at `http://127.0.0.1:8000/docs`.

### 3. MongoDB Configuration

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI` (e.g., `mongodb://localhost:27017`) and `DATABASE_NAME=smart_inventory_db`.
3. Use MongoDB Compass to inspect `smart_inventory_db`.

### 4. Gemini API Configuration

1. Obtain an API key from Google AI Studio.
2. Add `GEMINI_API_KEY=your_key` to `backend/.env`.
3. Never expose `GEMINI_API_KEY` in frontend code.
