from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from pydantic import BaseModel
from database import get_db
from models import Customer, Order, OrderDetail, Product, ProductLine, Payment, Employee, Office

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    message: str


def fmt_usd(n) -> str:
    return f"${float(n):,.2f}"


def keyword(text: str, *words: str) -> bool:
    t = text.lower()
    return any(w in t for w in words)


def handle(message: str, db: Session) -> str:
    msg = message.lower().strip()

    # ── REVENUE ──────────────────────────────────────────────────
    if keyword(msg, "total revenue", "how much revenue", "overall revenue"):
        total = db.query(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)).scalar() or 0
        return f"Total revenue across all orders is **{fmt_usd(total)}**."

    if keyword(msg, "revenue by year", "yearly revenue", "annual revenue", "revenue per year"):
        rows = (
            db.query(
                func.year(Order.orderDate).label("year"),
                func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("rev"),
            )
            .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
            .group_by("year").order_by("year").all()
        )
        lines = "\n".join(f"- **{r[0]}**: {fmt_usd(r[1])}" for r in rows)
        return f"Revenue by year:\n{lines}"

    if keyword(msg, "revenue by product line", "product line revenue", "revenue per product line"):
        rows = (
            db.query(
                ProductLine.productLine,
                func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("rev"),
            )
            .join(Product, Product.productLine == ProductLine.productLine)
            .join(OrderDetail, OrderDetail.productCode == Product.productCode)
            .group_by(ProductLine.productLine).order_by(desc("rev")).all()
        )
        lines = "\n".join(f"- **{r[0]}**: {fmt_usd(r[1])}" for r in rows)
        return f"Revenue by product line:\n{lines}"

    if keyword(msg, "revenue by country", "country revenue", "revenue per country"):
        rows = (
            db.query(
                Customer.country,
                func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("rev"),
            )
            .join(Order, Order.customerNumber == Customer.customerNumber)
            .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
            .group_by(Customer.country).order_by(desc("rev")).limit(10).all()
        )
        lines = "\n".join(f"- **{r[0]}**: {fmt_usd(r[1])}" for r in rows)
        return f"Top 10 countries by revenue:\n{lines}"

    # ── CUSTOMERS ────────────────────────────────────────────────
    if keyword(msg, "how many customer", "total customer", "number of customer"):
        count = db.query(func.count(Customer.customerNumber)).scalar()
        return f"There are **{count}** customers in the database."

    if keyword(msg, "top customer", "best customer", "highest revenue customer"):
        rows = (
            db.query(
                Customer.customerName,
                Customer.country,
                func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("rev"),
            )
            .join(Order, Order.customerNumber == Customer.customerNumber)
            .join(OrderDetail, OrderDetail.orderNumber == Order.orderNumber)
            .group_by(Customer.customerNumber, Customer.customerName, Customer.country)
            .order_by(desc("rev")).limit(5).all()
        )
        lines = "\n".join(f"{i+1}. **{r[0]}** ({r[1]}): {fmt_usd(r[2])}" for i, r in enumerate(rows))
        return f"Top 5 customers by revenue:\n{lines}"

    if keyword(msg, "customer by country", "customers per country", "country with most customer"):
        rows = (
            db.query(Customer.country, func.count(Customer.customerNumber).label("cnt"))
            .group_by(Customer.country).order_by(desc("cnt")).limit(10).all()
        )
        lines = "\n".join(f"- **{r[0]}**: {r[1]} customers" for r in rows)
        return f"Top 10 countries by customer count:\n{lines}"

    if keyword(msg, "credit limit", "highest credit"):
        rows = (
            db.query(Customer.customerName, Customer.country, Customer.creditLimit)
            .order_by(desc(Customer.creditLimit)).limit(5).all()
        )
        lines = "\n".join(f"- **{r[0]}** ({r[1]}): {fmt_usd(r[2])}" for r in rows)
        return f"Top 5 customers by credit limit:\n{lines}"

    # ── ORDERS ───────────────────────────────────────────────────
    if keyword(msg, "how many order", "total order", "number of order"):
        count = db.query(func.count(Order.orderNumber)).scalar()
        return f"There are **{count}** orders in the database."

    if keyword(msg, "order status", "orders by status", "status breakdown"):
        rows = (
            db.query(Order.status, func.count(Order.orderNumber).label("cnt"))
            .group_by(Order.status).order_by(desc("cnt")).all()
        )
        lines = "\n".join(f"- **{r[0]}**: {r[1]} orders" for r in rows)
        return f"Orders by status:\n{lines}"

    if keyword(msg, "average order", "avg order", "mean order"):
        total_rev = db.query(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)).scalar() or 0
        total_ord = db.query(func.count(Order.orderNumber)).scalar() or 1
        avg = float(total_rev) / total_ord
        return f"The average order value is **{fmt_usd(avg)}**."

    if keyword(msg, "recent order", "latest order", "last order"):
        rows = (
            db.query(Order.orderNumber, Order.orderDate, Order.status, Customer.customerName)
            .join(Customer, Customer.customerNumber == Order.customerNumber)
            .order_by(desc(Order.orderDate)).limit(5).all()
        )
        lines = "\n".join(f"- Order **#{r[0]}** on {r[1]} — {r[2]} ({r[3]})" for r in rows)
        return f"5 most recent orders:\n{lines}"

    # ── PRODUCTS ─────────────────────────────────────────────────
    if keyword(msg, "how many product", "total product", "number of product"):
        count = db.query(func.count(Product.productCode)).scalar()
        return f"There are **{count}** products in the database."

    if keyword(msg, "top product", "best selling product", "most sold product", "best product"):
        rows = (
            db.query(
                Product.productName,
                Product.productLine,
                func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach).label("rev"),
                func.sum(OrderDetail.quantityOrdered).label("units"),
            )
            .join(OrderDetail, OrderDetail.productCode == Product.productCode)
            .group_by(Product.productCode, Product.productName, Product.productLine)
            .order_by(desc("rev")).limit(5).all()
        )
        lines = "\n".join(
            f"{i+1}. **{r[0]}** [{r[1]}]: {fmt_usd(r[2])} ({int(r[3]):,} units)"
            for i, r in enumerate(rows)
        )
        return f"Top 5 products by revenue:\n{lines}"

    if keyword(msg, "product line", "categories", "product categor"):
        rows = db.query(ProductLine.productLine, func.count(Product.productCode).label("cnt")) \
            .join(Product, Product.productLine == ProductLine.productLine) \
            .group_by(ProductLine.productLine).order_by(desc("cnt")).all()
        lines = "\n".join(f"- **{r[0]}**: {r[1]} products" for r in rows)
        return f"Product lines:\n{lines}"

    if keyword(msg, "low stock", "out of stock", "stock"):
        rows = (
            db.query(Product.productName, Product.productLine, Product.quantityInStock)
            .order_by(Product.quantityInStock).limit(5).all()
        )
        lines = "\n".join(f"- **{r[0]}** [{r[1]}]: {r[2]} units" for r in rows)
        return f"5 products with lowest stock:\n{lines}"

    # ── PAYMENTS ─────────────────────────────────────────────────
    if keyword(msg, "payment", "total paid", "how much paid"):
        total = db.query(func.sum(Payment.amount)).scalar() or 0
        count = db.query(func.count()).select_from(Payment).scalar()
        return f"Total payments received: **{fmt_usd(total)}** across **{count}** transactions."

    # ── EMPLOYEES / OFFICES ──────────────────────────────────────
    if keyword(msg, "how many employee", "total employee", "number of employee"):
        count = db.query(func.count(Employee.employeeNumber)).scalar()
        return f"There are **{count}** employees in the database."

    if keyword(msg, "office", "location", "where are"):
        rows = db.query(Office.city, Office.country, Office.territory).all()
        lines = "\n".join(f"- **{r[0]}**, {r[1]} ({r[2]})" for r in rows)
        return f"Company offices:\n{lines}"

    # ── SUMMARY ──────────────────────────────────────────────────
    if keyword(msg, "summary", "overview", "dashboard", "stats", "statistic"):
        total_rev = db.query(func.sum(OrderDetail.quantityOrdered * OrderDetail.priceEach)).scalar() or 0
        total_ord = db.query(func.count(Order.orderNumber)).scalar() or 0
        total_cust = db.query(func.count(Customer.customerNumber)).scalar() or 0
        total_prod = db.query(func.count(Product.productCode)).scalar() or 0
        total_paid = db.query(func.sum(Payment.amount)).scalar() or 0
        avg = float(total_rev) / total_ord if total_ord else 0
        return (
            f"**ClassicModels Business Summary:**\n"
            f"- Total Revenue: {fmt_usd(total_rev)}\n"
            f"- Total Payments: {fmt_usd(total_paid)}\n"
            f"- Total Orders: {total_ord:,}\n"
            f"- Total Customers: {total_cust:,}\n"
            f"- Total Products: {total_prod:,}\n"
            f"- Average Order Value: {fmt_usd(avg)}"
        )

    # ── HELP ─────────────────────────────────────────────────────
    if keyword(msg, "help", "what can you", "what do you know"):
        return (
            "I can answer questions about the ClassicModels database. Try asking:\n"
            "- *Total revenue* / *Revenue by year* / *Revenue by country*\n"
            "- *Top customers* / *How many customers* / *Customers by country*\n"
            "- *Top products* / *Product lines* / *Low stock*\n"
            "- *Orders by status* / *Recent orders* / *Average order value*\n"
            "- *Total payments* / *How many employees* / *Offices*\n"
            "- *Summary* for a full overview"
        )

    return (
        "I'm not sure how to answer that. Try asking about **revenue**, **customers**, "
        "**orders**, **products**, or **payments**. Type **help** to see all available questions."
    )


@router.post("/")
def chat(req: ChatRequest, db: Session = Depends(get_db)):
    reply = handle(req.message, db)
    return {"reply": reply}
