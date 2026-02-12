from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from .config import get_settings
from .schemas import TokenData


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_token_type = "bearer"


def get_password_hash(password: str) -> str:
  return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
  return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
  settings = get_settings()
  to_encode = data.copy()
  expire = datetime.utcnow() + (
    expires_delta
    if expires_delta
    else timedelta(minutes=settings.access_token_expire_minutes)
  )
  to_encode.update({"exp": expire})
  encoded_jwt = jwt.encode(
    to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
  )
  return encoded_jwt


def decode_access_token(token: str) -> TokenData:
  settings = get_settings()
  try:
    payload = jwt.decode(
      token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
    )
    user_id = payload.get("sub")
    role = payload.get("role")
    if user_id is None or role is None:
      raise JWTError("Invalid token payload")
    return TokenData(user_id=int(user_id), role=str(role))
  except JWTError as exc:
    raise JWTError("Could not validate credentials") from exc


