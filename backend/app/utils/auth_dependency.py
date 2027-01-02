from fastapi import HTTPException, Request, status

from app.config.settings import settings
from app.database.mongodb import get_users_collection
from app.schemas.auth import UserResponse
from app.services.auth_service import get_user_by_id
from app.utils.security import decode_access_token


def validate_origin(request: Request) -> None:
    """Validate Origin header on state-changing requests when present."""
    origin = request.headers.get("origin")
    if origin and origin.rstrip("/") not in settings.CORS_ORIGINS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Origin not allowed.",
        )


def get_authenticated_user(request: Request) -> UserResponse:
    """Resolve the current authenticated user from the HttpOnly JWT cookie."""
    token = request.cookies.get(settings.COOKIE_NAME)
    user_id = decode_access_token(token) if token else None
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated.",
        )

    users_col = get_users_collection()
    if users_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )

    user = get_user_by_id(users_col, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated.",
        )
    return user
