from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from . import models, schemas
from .database import get_db
from .dependencies import require_farmer, get_current_user


router = APIRouter(prefix="/products", tags=["products"])


@router.get("/", response_model=List[schemas.ProductOut])
def list_products(
    area: Optional[str] = Query(default=None),
    city: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Product).join(models.Product.farmer)

    if area:
        query = query.filter(models.Product.area == area)
    if city:
        query = query.filter(models.Product.city == city)

    products = query.order_by(models.Product.created_at.desc()).all()

    result: List[schemas.ProductOut] = []
    for p in products:
        result.append(
            schemas.ProductOut(
                id=p.id,
                farmer_id=p.farmer_id,
                farmer_name=p.farmer.name,
                farmer_email=p.farmer.email,
                phone=p.farmer.phone,
                whatsapp=p.farmer.whatsapp,
                name=p.name,
                description=p.description,
                price=p.price,
                quantity=p.quantity,
                unit=p.unit,
                area=p.area,
                city=p.city,
                pincode=p.pincode,
                image_url=p.image_url,
                created_at=p.created_at,
                updated_at=p.updated_at,
            )
        )
    return result


@router.get("/my", response_model=List[schemas.ProductOut])
def list_my_products(
    farmer: models.User = Depends(require_farmer),
    db: Session = Depends(get_db),
):
    products = (
        db.query(models.Product)
        .filter(models.Product.farmer_id == farmer.id)
        .order_by(models.Product.created_at.desc())
        .all()
    )
    result: List[schemas.ProductOut] = []
    for p in products:
        result.append(
            schemas.ProductOut(
                id=p.id,
                farmer_id=p.farmer_id,
                farmer_name=farmer.name,
                farmer_email=farmer.email,
                phone=farmer.phone,
                whatsapp=farmer.whatsapp,
                name=p.name,
                description=p.description,
                price=p.price,
                quantity=p.quantity,
                unit=p.unit,
                area=p.area,
                city=p.city,
                pincode=p.pincode,
                image_url=p.image_url,
                created_at=p.created_at,
                updated_at=p.updated_at,
            )
        )
    return result


@router.post("/", response_model=schemas.ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: schemas.ProductCreate,
    farmer: models.User = Depends(require_farmer),
    db: Session = Depends(get_db),
):
    product = models.Product(
        farmer_id=farmer.id,
        name=payload.name,
        description=payload.description,
        price=payload.price,
        quantity=payload.quantity,
        unit=payload.unit,
        area=payload.area or farmer.area,
        city=payload.city or farmer.city,
        pincode=payload.pincode or farmer.pincode,
        image_url=payload.image_url,
    )
    db.add(product)
    db.commit()
    db.refresh(product)

    return schemas.ProductOut(
        id=product.id,
        farmer_id=farmer.id,
        farmer_name=farmer.name,
        farmer_email=farmer.email,
        phone=farmer.phone,
        whatsapp=farmer.whatsapp,
        name=product.name,
        description=product.description,
        price=product.price,
        quantity=product.quantity,
        unit=product.unit,
        area=product.area,
        city=product.city,
        pincode=product.pincode,
        image_url=product.image_url,
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(
    product_id: int,
    payload: schemas.ProductUpdate,
    farmer: models.User = Depends(require_farmer),
    db: Session = Depends(get_db),
):
    product = (
        db.query(models.Product)
        .filter(models.Product.id == product_id, models.Product.farmer_id == farmer.id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if payload.name is not None:
        product.name = payload.name
    if payload.description is not None:
        product.description = payload.description
    if payload.price is not None:
        product.price = payload.price
    if payload.quantity is not None:
        product.quantity = payload.quantity
    if payload.unit is not None:
        product.unit = payload.unit
    if payload.image_url is not None:
        product.image_url = payload.image_url

    db.commit()
    db.refresh(product)

    return schemas.ProductOut(
        id=product.id,
        farmer_id=farmer.id,
        farmer_name=farmer.name,
        farmer_email=farmer.email,
        phone=farmer.phone,
        whatsapp=farmer.whatsapp,
        name=product.name,
        description=product.description,
        price=product.price,
        quantity=product.quantity,
        unit=product.unit,
        area=product.area,
        city=product.city,
        pincode=product.pincode,
        image_url=product.image_url,
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    farmer: models.User = Depends(require_farmer),
    db: Session = Depends(get_db),
):
    product = (
        db.query(models.Product)
        .filter(models.Product.id == product_id, models.Product.farmer_id == farmer.id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    db.delete(product)
    db.commit()
    return None


