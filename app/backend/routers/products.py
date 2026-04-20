from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from database import get_db
from models import Product, ProductLine, OrderDetail

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("/")
def list_products(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    product_line: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    q = db.query(Product)
    if search:
        q = q.filter(Product.productName.ilike(f"%{search}%"))
    if product_line:
        q = q.filter(Product.productLine == product_line)
    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "productCode": p.productCode,
                "productName": p.productName,
                "productLine": p.productLine,
                "productScale": p.productScale,
                "productVendor": p.productVendor,
                "quantityInStock": p.quantityInStock,
                "buyPrice": float(p.buyPrice),
                "MSRP": float(p.MSRP),
            }
            for p in items
        ],
    }


@router.get("/lines")
def get_product_lines(db: Session = Depends(get_db)):
    rows = db.query(ProductLine.productLine).all()
    return [r[0] for r in rows]


@router.get("/low-stock")
def low_stock(db: Session = Depends(get_db), threshold: int = Query(100)):
    items = (
        db.query(Product)
        .filter(Product.quantityInStock <= threshold)
        .order_by(Product.quantityInStock)
        .limit(20)
        .all()
    )
    return [
        {
            "productCode": p.productCode,
            "productName": p.productName,
            "productLine": p.productLine,
            "quantityInStock": p.quantityInStock,
        }
        for p in items
    ]
