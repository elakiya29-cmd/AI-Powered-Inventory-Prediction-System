from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.database.mongodb import close_mongo_connection, connect_to_mongo, get_database
from app.routes.auth import router as auth_router
from app.routes.products import router as products_router
from app.routes.inventory import router as inventory_router
from app.routes.sales import router as sales_router
from app.routes.predictions import router as predictions_router
from app.routes.reports import router as reports_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    connect_to_mongo()
    yield
    close_mongo_connection()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Based Smart Inventory Prediction System",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(products_router)
app.include_router(inventory_router)
app.include_router(sales_router)
app.include_router(predictions_router)
app.include_router(reports_router)


@app.get("/", tags=["Root"])
def read_root():
    return {
        "message": "Welcome to StockPilot AI API",
        "version": settings.VERSION,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    db = get_database()
    return {
        "status": "ok",
        "database": "connected" if db is not None else "disconnected",
        "gemini_configured": bool(settings.GEMINI_API_KEY),
    }
