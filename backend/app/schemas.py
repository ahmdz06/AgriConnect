from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: int
    role: str


class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    area: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None


class FarmerCreate(UserBase):
    password: str = Field(min_length=6)
    whatsapp: Optional[str] = None
    address: Optional[str] = None


class BuyerCreate(UserBase):
    password: str = Field(min_length=6)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    name: str
    email: EmailStr
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    area: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    address: Optional[str] = None
    phone_verified: bool


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    quantity: float
    unit: str = "kg"
    area: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    image_url: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    image_url: Optional[str] = None


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farmer_id: int
    farmer_name: str
    farmer_email: str
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    name: str
    description: Optional[str] = None
    price: float
    quantity: float
    unit: str
    area: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

