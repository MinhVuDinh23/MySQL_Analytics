from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from database import get_db
from models import Customer, Order, OrderDetail, Payment, Employee

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.get("/")
def list_customers(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    country: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    q = db.query(Customer)
    if search:
        q = q.filter(Customer.customerName.ilike(f"%{search}%"))
    if country:
        q = q.filter(Customer.country == country)
    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [
            {
                "customerNumber": c.customerNumber,
                "customerName": c.customerName,
                "contactFirstName": c.contactFirstName,
                "contactLastName": c.contactLastName,
                "phone": c.phone,
                "city": c.city,
                "state": c.state,
                "country": c.country,
                "creditLimit": float(c.creditLimit) if c.creditLimit else 0,
                "salesRepEmployeeNumber": c.salesRepEmployeeNumber,
            }
            for c in items
        ],
    }


@router.get("/countries")
def get_countries(db: Session = Depends(get_db)):
    rows = db.query(Customer.country).distinct().order_by(Customer.country).all()
    return [r[0] for r in rows]


@router.get("/top-by-revenue")
def top_customers_by_revenue(db: Session = Depends(get_db), limit: int = Query(10)):
    rows = (
        db.query(
            Customer.customerNumber,
            Customer.customerName,
            Customer.country,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
        )
        .join(Order, Order.customerNumber == Customer.customerNumber)
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by(Customer.customerNumber, Customer.customerName, Customer.country)
        .order_by(desc("revenue"))
        .limit(limit)
        .all()
    )
    return [
        {
            "customerNumber": r[0],
            "customerName": r[1],
            "country": r[2],
            "revenue": float(r[3]),
        }
        for r in rows
    ]


@router.get("/by-country")
def customers_by_country(db: Session = Depends(get_db)):
    rows = (
        db.query(Customer.country, func.count(Customer.customerNumber).label("count"))
        .group_by(Customer.country)
        .order_by(desc("count"))
        .all()
    )
    return [{"country": r[0], "count": r[1]} for r in rows]


@router.get("/{customer_id}")
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    c = db.query(Customer).filter(Customer.customerNumber == customer_id).first()
    if not c:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Customer not found")

    total_orders = db.query(func.count(Order.orderNumber)).filter(
        Order.customerNumber == customer_id
    ).scalar()

    total_revenue = (
        db.query(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach))
        .join(Order, Order.orderNumber == OrderDetail.orderNumber)
        .filter(Order.customerNumber == customer_id)
        .scalar()
    )

    total_paid = (
        db.query(func.sum(Payment.amount))
        .filter(Payment.customerNumber == customer_id)
        .scalar()
    )

    orders = (
        db.query(
            Order.orderNumber,
            Order.orderDate,
            Order.status,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("orderTotal"),
        )
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .filter(Order.customerNumber == customer_id)
        .group_by(Order.orderNumber, Order.orderDate, Order.status)
        .order_by(desc(Order.orderDate))
        .all()
    )

    return {
        "customerNumber": c.customerNumber,
        "customerName": c.customerName,
        "contactFirstName": c.contactFirstName,
        "contactLastName": c.contactLastName,
        "phone": c.phone,
        "addressLine1": c.addressLine1,
        "addressLine2": c.addressLine2,
        "city": c.city,
        "state": c.state,
        "postalCode": c.postalCode,
        "country": c.country,
        "creditLimit": float(c.creditLimit) if c.creditLimit else 0,
        "salesRepEmployeeNumber": c.salesRepEmployeeNumber,
        "totalOrders": total_orders,
        "totalRevenue": float(total_revenue) if total_revenue else 0,
        "totalPaid": float(total_paid) if total_paid else 0,
        "orders": [
            {
                "orderNumber": o[0],
                "orderDate": str(o[1]),
                "status": o[2],
                "orderTotal": float(o[3]),
            }
            for o in orders
        ],
    }
