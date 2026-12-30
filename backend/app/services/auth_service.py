from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId
from pymongo.collection import Collection
from pymongo.errors import DuplicateKeyError, PyMongoError

from app.schemas.auth import UserRegister, UserResponse
from app.utils.security import hash_password, verify_password


def _serialize_user(doc: dict) -> UserResponse:
    return UserResponse(
        id=str(doc["_id"]),
        full_name=doc["full_name"],
        email=doc["email"],
        role=doc.get("role", "user"),
        is_active=doc.get("is_active", True),
        created_at=doc["created_at"],
    )


def normalize_email(email: str) -> str:
    return email.strip().lower()


def find_user_by_email(users_col: Collection, email: str) -> dict | None:
    return users_col.find_one({"email": normalize_email(email)})


def register_user(users_col: Collection, payload: UserRegister) -> UserResponse:
    now = datetime.now(timezone.utc)
    normalized_email = normalize_email(payload.email)
    user_doc = {
        "full_name": payload.full_name.strip(),
        "email": normalized_email,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    try:
        result = users_col.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id
        return _serialize_user(user_doc)
    except DuplicateKeyError:
        raise ValueError("An account with this email already exists.")
    except PyMongoError:
        raise RuntimeError("Database error while creating user.")


def authenticate_user(
    users_col: Collection, email: str, password: str
) -> UserResponse | None:
    user_doc = find_user_by_email(users_col, email)
    if not user_doc:
        return None
    if not user_doc.get("is_active", True):
        return None
    if not verify_password(password, user_doc.get("password_hash", "")):
        return None
    return _serialize_user(user_doc)


def get_user_by_id(users_col: Collection, user_id: str) -> UserResponse | None:
    try:
        obj_id = ObjectId(user_id)
    except InvalidId:
        return None
    user_doc = users_col.find_one({"_id": obj_id})
    if not user_doc or not user_doc.get("is_active", True):
        return None
    return _serialize_user(user_doc)
