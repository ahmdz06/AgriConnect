from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from . import models, schemas
from .database import get_db
from .security import create_access_token, get_password_hash, verify_password
from .dependencies import get_current_user


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register/farmer", response_model=schemas.UserOut)
def register_farmer(payload: schemas.FarmerCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )

    user = models.User(
        role="farmer",
        name=payload.name,
        email=payload.email.lower(),
        password_hash=get_password_hash(payload.password),
        phone=payload.phone,
        whatsapp=payload.whatsapp or payload.phone,
        area=payload.area,
        city=payload.city,
        pincode=payload.pincode,
        address=payload.address,
        phone_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/register/buyer", response_model=schemas.UserOut)
def register_buyer(payload: schemas.BuyerCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )

    user = models.User(
        role="buyer",
        name=payload.name,
        email=payload.email.lower(),
        password_hash=get_password_hash(payload.password),
        phone=payload.phone,
        area=payload.area,
        city=payload.city,
        pincode=payload.pincode,
        phone_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=schemas.Token)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(models.User)
        .filter(models.User.email == payload.email.lower())
        .first()
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password"
        )

    token = create_access_token(
        data={"sub": str(user.id), "role": user.role},
        expires_delta=timedelta(minutes=60),
    )
    return schemas.Token(access_token=token)


@router.get("/me", response_model=schemas.UserOut)
def read_current_user(current_user: models.User = Depends(get_current_user)):
    return current_user


