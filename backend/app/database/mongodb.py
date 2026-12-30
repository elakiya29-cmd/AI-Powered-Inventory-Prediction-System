import logging
from pymongo import MongoClient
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
        _client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
        _client.admin.command("ping")
        _database = _client[settings.DATABASE_NAME]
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
