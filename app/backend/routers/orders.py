from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from database import get_db
from models import Order, OrderDetail, Customer, Product

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("/")
def list_orders(
    db: Session = Depends(get_db),
    status: Optional[str] = Query(None),
    customer_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    q = (
        db.query(
            Order.orderNumber,
            Order.orderDate,
            Order.requiredDate,
            Order.shippedDate,
            Order.status,
            Customer.customerName,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("total"),
        )
        .join(Customer, Customer.customerNumber == Order.customerNumber)
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by(
            Order.orderNumber, Order.orderDate, Order.requiredDate,
            Order.shippedDate, Order.status, Customer.customerName,
        )
    )
    if status:
        q = q.filter(Order.status == status)
    if customer_id:
        q = q.filter(Order.customerNumber == customer_id)
    total_count = (
        db.query(func.count(Order.orderNumber))
        .filter(Order.status == status if status else True)
        .scalar()
    )
    rows = q.order_by(desc(Order.orderDate)).offset((page - 1) * page_size).limit(page_size).all()
    return {
        "total": total_count,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "orderNumber": r[0],
                "orderDate": str(r[1]),
                "requiredDate": str(r[2]),
                "shippedDate": str(r[3]) if r[3] else None,
                "status": r[4],
                "customerName": r[5],
                "total": float(r[6]),
            }
            for r in rows
        ],
    }


@router.get("/statuses")
def get_statuses(db: Session = Depends(get_db)):
    rows = db.query(Order.status).distinct().all()
    return [r[0] for r in rows]


@router.get("/by-status")
def orders_by_status(db: Session = Depends(get_db)):
    rows = (
        db.query(Order.status, func.count(Order.orderNumber).label("count"))
        .group_by(Order.status)
        .all()
    )
    return [{"status": r[0], "count": r[1]} for r in rows]


@router.get("/monthly-trend")
def monthly_trend(db: Session = Depends(get_db)):
    rows = (
        db.query(
            func.year(Order.orderDate).label("year"),
            func.month(Order.orderDate).label("month"),
            func.count(Order.orderNumber).label("orders"),
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
        )
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by("year", "month")
        .order_by("year", "month")
        .all()
    )
    return [
        {
            "year": r[0],
            "month": r[1],
            "period": f"{r[0]}-{str(r[1]).zfill(2)}",
            "orders": r[2],
            "revenue": float(r[3]),
        }
        for r in rows
    ]


@router.get("/pivot")
def orders_pivot(db: Session = Depends(get_db)):
    rows = (
        db.query(
            func.year(Order.orderDate).label("year"),
            Order.status,
            Customer.country,
            func.count(Order.orderNumber).label("orders"),
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
        )
        .join(Customer, Customer.customerNumber == Order.customerNumber)
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by("year", Order.status, Customer.country)
        .order_by("year", Order.status, Customer.country)
        .all()
    )
    return [
        {
            "year": r[0],
            "status": r[1],
            "country": r[2],
            "orders": r[3],
            "revenue": float(r[4]),
        }
        for r in rows
    ]


@router.get("/{order_id}")
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.orderNumber == order_id).first()
    if not order:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Order not found")
    details = (
        db.query(
            OrderDetail.productCode,
            Product.productName,
            OrderDetail.quantityOrdered,
            OrderDetail.priceEach,
            (OrderDetail.quantityOrdered * OrderDetail.priceEach).label("lineTotal"),
        )
        .join(Product, Product.productCode == OrderDetail.productCode)
        .filter(OrderDetail.orderNumber == order_id)
        .all()
    )
    return {
        "orderNumber": order.orderNumber,
        "orderDate": str(order.orderDate),
        "requiredDate": str(order.requiredDate),
        "shippedDate": str(order.shippedDate) if order.shippedDate else None,
        "status": order.status,
        "comments": order.comments,
        "customerNumber": order.customerNumber,
        "items": [
            {
                "productCode": d[0],
                "productName": d[1],
                "quantityOrdered": d[2],
                "priceEach": float(d[3]),
                "lineTotal": float(d[4]),
            }
            for d in details
        ],
        "orderTotal": sum(float(d[4]) for d in details),
    }
