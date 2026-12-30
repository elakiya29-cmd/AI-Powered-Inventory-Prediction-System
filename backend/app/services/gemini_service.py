import logging
from google import genai

from app.config.settings import settings

logger = logging.getLogger(__name__)

_gemini_client: genai.Client | None = None


def get_gemini_client() -> genai.Client | None:
    """Return a configured Google Gen AI client, or None if API key is missing."""
    global _gemini_client

    if not settings.GEMINI_API_KEY:
        logger.warning("GEMINI_API_KEY is not set. Gemini client not initialized.")
        return None

    if _gemini_client is None:
        _gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)
        logger.info("Google Gen AI client initialized.")

    return _gemini_client
