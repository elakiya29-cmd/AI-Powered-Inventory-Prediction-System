import logging
from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import ConnectionFailure, PyMongoError

from app.config.settings import settings

logger = logging.getLogger(__name__)

_client: MongoClient | None = None
_database: Database | None = None


def connect_to_mongo() -> Database | None:
    """Initialize and return the MongoDB database connection."""
    global _client, _database

    if not settings.MONGODB_URI:
        logger.warning("MONGODB_URI is not set. Skipping MongoDB connection.")
        return None

    try:
        _client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=30000)
        _client.admin.command("ping")
        _database = _client[settings.DATABASE_NAME]
        _database["users"].create_index([("email", ASCENDING)], unique=True)
        _database["products"].create_index(
            [("user_id", ASCENDING), ("sku", ASCENDING)], unique=True
        )
        _database["stock_movements"].create_index(
            [("user_id", ASCENDING), ("product_id", ASCENDING)]
        )
        _database["stock_movements"].create_index(
            [("user_id", ASCENDING), ("created_at", DESCENDING)]
        )
        _database["stock_movements"].create_index(
            [("user_id", ASCENDING), ("movement_type", ASCENDING)]
        )
        _database["stock_movements"].create_index(
            [("user_id", ASCENDING), ("idempotency_key", ASCENDING)], unique=True
        )
        _database["sales"].create_index(
            [("user_id", ASCENDING), ("invoice_number", ASCENDING)], unique=True
        )
        _database["sales"].create_index(
            [("user_id", ASCENDING), ("idempotency_key", ASCENDING)], unique=True
        )
        _database["sales"].create_index(
            [("user_id", ASCENDING), ("created_at", DESCENDING)]
        )
        _database["sales"].create_index(
            [("user_id", ASCENDING), ("status", ASCENDING)]
        )
        _database["sales"].create_index(
            [("user_id", ASCENDING), ("items.product_id", ASCENDING)]
        )
        _database["predictions"].create_index(
            [("user_id", ASCENDING), ("product_id", ASCENDING), ("created_at", DESCENDING)]
        )
        _database["predictions"].create_index(
            [("user_id", ASCENDING), ("created_at", DESCENDING)]
        )
        _database["predictions"].create_index(
            [("user_id", ASCENDING), ("stockout_risk", ASCENDING)]
        )
        _database["predictions"].create_index(
            [("user_id", ASCENDING), ("idempotency_key", ASCENDING)], unique=True
        )
        logger.info("Connected to MongoDB database: %s", settings.DATABASE_NAME)
        return _database
    except (ConnectionFailure, PyMongoError) as exc:
        logger.error("Failed to connect to MongoDB: %s", exc)
        _client = None
        _database = None
        return None


def close_mongo_connection() -> None:
    """Close the active MongoDB client connection."""
    global _client, _database
    if _client is not None:
        _client.close()
        _client = None
        _database = None
        logger.info("MongoDB connection closed.")


def get_database() -> Database | None:
    """Return the active MongoDB database instance, or None if not connected."""
    return _database


def get_users_collection() -> Collection | None:
    """Return the users collection if the database is connected."""
    if _database is None:
        return None
    return _database["users"]


def get_mongo_client() -> MongoClient | None:
    """Return the active MongoClient instance for transactions."""
    return _client


def get_products_collection() -> Collection | None:
    """Return the products collection if the database is connected."""
    if _database is None:
        return None
    return _database["products"]


def get_stock_movements_collection() -> Collection | None:
    """Return the stock_movements collection if the database is connected."""
    if _database is None:
        return None
    return _database["stock_movements"]


def get_sales_collection() -> Collection | None:
    """Return the sales collection if the database is connected."""
    if _database is None:
        return None
    return _database["sales"]


def get_predictions_collection() -> Collection | None:
    """Return the predictions collection if the database is connected."""
    if _database is None:
        return None
    return _database["predictions"]
