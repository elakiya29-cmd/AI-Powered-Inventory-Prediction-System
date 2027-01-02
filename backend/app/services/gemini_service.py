import asyncio
import logging
import time
from google import genai
from google.genai import types
from google.genai.errors import APIError

from app.config.settings import settings
from app.schemas.prediction import GeminiForecastResponse
from app.utils.forecast_prompt import SYSTEM_INSTRUCTION

logger = logging.getLogger(__name__)

_gemini_client: genai.Client | None = None


class GeminiConfigError(Exception):
    pass


class GeminiProviderError(Exception):
    pass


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


def _call_gemini_sync(prompt: str) -> GeminiForecastResponse:
    client = get_gemini_client()
    if client is None:
        raise GeminiConfigError("Gemini API key is not configured on the server.")

    last_exc: Exception | None = None
    attempts = max(1, settings.GEMINI_MAX_RETRIES + 1)

    for attempt in range(attempts):
        try:
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    response_mime_type="application/json",
                    response_schema=GeminiForecastResponse,
                    temperature=0.2,
                ),
            )
            if not response.text:
                raise GeminiProviderError("Gemini returned an empty response.")
            return GeminiForecastResponse.model_validate_json(response.text)
        except APIError as exc:
            code = getattr(exc, "code", None)
            if code in (400, 401, 403):
                raise GeminiConfigError("Gemini API authentication or configuration failed.")
            last_exc = exc
            if attempt < attempts - 1:
                time.sleep(min(2 ** attempt, 4))
        except Exception as exc:
            last_exc = exc
            if attempt < attempts - 1:
                time.sleep(min(2 ** attempt, 4))

    logger.error("Gemini forecast request failed after %d attempt(s): %s", attempts, type(last_exc).__name__)
    raise GeminiProviderError("AI forecast service is temporarily unavailable. Please try again.")


async def generate_structured_forecast(prompt: str) -> GeminiForecastResponse:
    """Run Gemini forecast generation in a worker thread with timeout protection."""
    try:
        return await asyncio.wait_for(
            asyncio.to_thread(_call_gemini_sync, prompt),
            timeout=settings.GEMINI_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError:
        raise GeminiProviderError("AI forecast request timed out. Please try again.")
