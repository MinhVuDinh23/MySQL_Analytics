from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import customers, orders, revenue, products, chat

app = FastAPI(title="ClassicModels Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(revenue.router)
app.include_router(products.router)
app.include_router(chat.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
