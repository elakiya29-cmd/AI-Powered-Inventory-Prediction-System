from fastapi import APIRouter, HTTPException, Request, Response, status

from app.config.settings import settings
from app.database.mongodb import get_users_collection
from app.schemas.auth import AuthenticationResponse, UserLogin, UserRegister, UserResponse
from app.services.auth_service import authenticate_user, get_user_by_id, register_user
from app.utils.security import create_access_token, decode_access_token

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _validate_origin(request: Request) -> None:
    """Validate Origin header on state-changing requests when present."""
    origin = request.headers.get("origin")
    if origin and origin.rstrip("/") not in settings.CORS_ORIGINS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Origin not allowed.",
        )


@router.post(
    "/register",
    response_model=AuthenticationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: UserRegister, request: Request):
    _validate_origin(request)
    users_col = get_users_collection()
    if users_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )

    try:
        user = register_user(users_col, payload)
        return AuthenticationResponse(message="Registration successful.", user=user)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    except RuntimeError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to complete registration.",
        )


@router.post("/login", response_model=AuthenticationResponse)
def login(payload: UserLogin, request: Request, response: Response):
    _validate_origin(request)
    users_col = get_users_collection()
    if users_col is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable.",
        )

    user = authenticate_user(users_col, payload.email, payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user.id)
    response.set_cookie(
        key=settings.COOKIE_NAME,
        value=token,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
        secure=settings.COOKIE_SECURE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    return AuthenticationResponse(message="Login successful.", user=user)


@router.get("/me", response_model=UserResponse)
def get_current_user(request: Request):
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


@router.post("/logout")
def logout(request: Request, response: Response):
    _validate_origin(request)
    response.delete_cookie(
        key=settings.COOKIE_NAME,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
        secure=settings.COOKIE_SECURE,
        path="/",
    )
    return {"message": "Logged out successfully."}
