from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from database import get_db
from models import Order, OrderDetail, Customer, Product, ProductLine, Payment

router = APIRouter(prefix="/api/revenue", tags=["revenue"])


@router.get("/summary")
def revenue_summary(db: Session = Depends(get_db)):
    total_revenue = (
        db.query(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)).scalar() or 0
    )
    total_orders = db.query(func.count(Order.orderNumber)).scalar() or 0
    total_customers = db.query(func.count(Customer.customerNumber)).scalar() or 0
    total_payments = db.query(func.sum(Payment.amount)).scalar() or 0

    avg_order_value = float(total_revenue) / total_orders if total_orders else 0

    return {
        "totalRevenue": float(total_revenue),
        "totalOrders": total_orders,
        "totalCustomers": total_customers,
        "totalPayments": float(total_payments),
        "avgOrderValue": avg_order_value,
    }


@router.get("/by-product-line")
def revenue_by_product_line(db: Session = Depends(get_db)):
    rows = (
        db.query(
            ProductLine.productLine,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
            func.sum(OrderDetail.quantityOrdered).label("units"),
        )
        .join(Product, Product.productLine == ProductLine.productLine)
        .join(OrderDetail, OrderDetail.productCode == Product.productCode)
        .group_by(ProductLine.productLine)
        .order_by(desc("revenue"))
        .all()
    )
    return [{"productLine": r[0], "revenue": float(r[1]), "units": int(r[2])} for r in rows]


@router.get("/by-country")
def revenue_by_country(db: Session = Depends(get_db)):
    rows = (
        db.query(
            Customer.country,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
            func.count(func.distinct(Order.orderNumber)).label("orders"),
        )
        .join(Order, Order.customerNumber == Customer.customerNumber)
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by(Customer.country)
        .order_by(desc("revenue"))
        .all()
    )
    return [{"country": r[0], "revenue": float(r[1]), "orders": r[2]} for r in rows]


@router.get("/by-year")
def revenue_by_year(db: Session = Depends(get_db)):
    rows = (
        db.query(
            func.year(Order.orderDate).label("year"),
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
            func.count(func.distinct(Order.orderNumber)).label("orders"),
        )
        .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
        .group_by("year")
        .order_by("year")
        .all()
    )
    return [{"year": r[0], "revenue": float(r[1]), "orders": r[2]} for r in rows]


@router.get("/top-products")
def top_products(db: Session = Depends(get_db), limit: int = Query(10)):
    rows = (
        db.query(
            Product.productCode,
            Product.productName,
            Product.productLine,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
            func.sum(OrderDetail.quantityOrdered).label("units"),
        )
        .join(OrderDetail, OrderDetail.productCode == Product.productCode)
        .group_by(Product.productCode, Product.productName, Product.productLine)
        .order_by(desc("revenue"))
        .limit(limit)
        .all()
    )
    return [
        {
            "productCode": r[0],
            "productName": r[1],
            "productLine": r[2],
            "revenue": float(r[3]),
            "units": int(r[4]),
        }
        for r in rows
    ]


@router.get("/pivot")
def revenue_pivot(db: Session = Depends(get_db)):
    rows = (
        db.query(
            func.year(Order.orderDate).label("year"),
            ProductLine.productLine,
            Customer.country,
            func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("revenue"),
            func.sum(OrderDetail.quantityOrdered).label("units"),
        )
        .join(Order, Order.orderNumber == OrderDetail.orderNumber)
        .join(Customer, Customer.customerNumber == Order.customerNumber)
        .join(Product, Product.productCode == OrderDetail.productCode)
        .join(ProductLine, ProductLine.productLine == Product.productLine)
        .group_by("year", ProductLine.productLine, Customer.country)
        .order_by("year", ProductLine.productLine, Customer.country)
        .all()
    )
    return [
        {
            "year": r[0],
            "productLine": r[1],
            "country": r[2],
            "revenue": float(r[3]),
            "units": int(r[4]),
        }
        for r in rows
    ]
