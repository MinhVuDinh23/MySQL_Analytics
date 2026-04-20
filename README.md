# ClassicModels Analytics Dashboard

Ứng dụng web phân tích dữ liệu kinh doanh cho công ty mô hình xe ClassicModels, được xây dựng với FastAPI, SQLAlchemy ORM và React + TypeScript.

---

## Ảnh chụp màn hình

### Trang Dashboard

<!-- Thêm ảnh tại đây -->
<img width="2559" height="1495" alt="image" src="https://github.com/user-attachments/assets/5c0d66eb-bc62-449e-b977-af3d29c8ac1b" />

---

### Trang Doanh thu (Revenue)

<!-- Thêm ảnh tại đây -->
<img width="2559" height="1505" alt="image" src="https://github.com/user-attachments/assets/047da6f6-fcb8-4df0-9022-0f8657487327" />

---

### Trang Khách hàng (Customers)

<!-- Thêm ảnh tại đây -->
<img width="2557" height="1508" alt="image" src="https://github.com/user-attachments/assets/3b32f739-c017-494b-8792-7c18b2db2627" />

---

### Trang Đơn hàng (Orders)

<!-- Thêm ảnh tại đây -->
<img width="2559" height="1502" alt="image" src="https://github.com/user-attachments/assets/05d88d70-e192-4dc4-a333-7ce9cf0a9dd5" />

---

### Bảng Pivot

<!-- Thêm ảnh tại đây -->
<img width="2558" height="1503" alt="image" src="https://github.com/user-attachments/assets/04f825ca-e867-4684-9be1-f5c909dfc09e" />

---

### Chatbot

<!-- Thêm ảnh tại đây -->
<img width="863" height="1220" alt="image" src="https://github.com/user-attachments/assets/8fddfdea-9428-4d58-b95d-ea1c8f5cea93" />

---

## Tính năng chính

- **Dashboard tổng quan** — KPI doanh thu, biểu đồ xu hướng theo tháng, top khách hàng, phân bổ trạng thái đơn hàng
- **Phân tích doanh thu** — Doanh thu theo năm, theo dòng sản phẩm, theo quốc gia, top sản phẩm bán chạy
- **Quản lý khách hàng** — Tìm kiếm, lọc theo quốc gia, xem chi tiết lịch sử đặt hàng từng khách
- **Quản lý đơn hàng** — Lọc theo trạng thái, xu hướng theo tháng, xem chi tiết từng đơn hàng
- **Bảng Pivot tương tác** — Tùy chọn chiều hàng/cột, giá trị và phép tổng hợp (Sum/Count/Avg)
- **Chatbot hỏi đáp** — Trả lời câu hỏi về dữ liệu trực tiếp từ database, không cần API bên ngoài

---

## Công nghệ sử dụng

### Backend
| Công nghệ | Mô tả |
|---|---|
| Python 3.10 | Ngôn ngữ lập trình backend |
| FastAPI | Framework REST API hiệu năng cao |
| SQLAlchemy 2.0 | ORM kết nối và truy vấn MySQL |
| PyMySQL + cryptography | Driver kết nối MySQL |
| Uvicorn | ASGI server |

### Frontend
| Công nghệ | Mô tả |
|---|---|
| React 18 + TypeScript | Framework giao diện người dùng |
| Vite | Build tool và dev server |
| Tailwind CSS | Styling utility-first |
| Recharts | Thư viện biểu đồ |
| React Router v6 | Điều hướng trang |
| Axios | HTTP client gọi API |
| Lucide React | Bộ icon |

---

## Cấu trúc thư mục

```
MySqL_Lab_20-04/
├── mysqlsampledatabase.sql       # File database gốc
├── README.md
└── app/
    ├── backend/
    │   ├── main.py               # Khởi tạo FastAPI, đăng ký router
    │   ├── database.py           # Kết nối SQLAlchemy
    │   ├── models.py             # ORM models (8 bảng)
    │   ├── .env                  # Cấu hình kết nối database
    │   ├── requirements.txt
    │   └── routers/
    │       ├── customers.py      # API khách hàng
    │       ├── orders.py         # API đơn hàng
    │       ├── revenue.py        # API doanh thu
    │       ├── products.py       # API sản phẩm
    │       └── chat.py           # API chatbot
    └── frontend/
        ├── index.html
        ├── package.json
        ├── vite.config.ts
        └── src/
            ├── App.tsx
            ├── main.tsx
            ├── api/index.ts      # Các hàm gọi API
            ├── components/
            │   ├── StatCard.tsx
            │   ├── PageHeader.tsx
            │   └── Chatbot.tsx
            └── pages/
                ├── Dashboard.tsx
                ├── RevenuePage.tsx
                ├── CustomersPage.tsx
                ├── OrdersPage.tsx
                └── PivotPage.tsx
```

---

## Cài đặt và chạy dự án

### Yêu cầu hệ thống

- Python 3.10+
- Node.js 18+
- MySQL Server đang chạy
- WSL (nếu dùng Windows)

### Bước 1 — Import database

```bash
mysql -h 127.0.0.1 -u <username> -p < mysqlsampledatabase.sql
```

### Bước 2 — Cấu hình môi trường

Chỉnh sửa file `app/backend/.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=classicmodels
```

### Bước 3 — Khởi động Backend

```bash
cd app/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Bước 4 — Khởi động Frontend

```bash
cd app/frontend
npm install
npm run dev
```

### Bước 5 — Mở trình duyệt

| Địa chỉ | Mô tả |
|---|---|
| `http://localhost:5173` | Giao diện web chính |
| `http://localhost:8000/docs` | Swagger API documentation |

---

## Cơ sở dữ liệu

Dự án sử dụng **MySQL Sample Database — ClassicModels** gồm 8 bảng:

| Bảng | Mô tả |
|---|---|
| `customers` | Thông tin khách hàng |
| `orders` | Đơn hàng |
| `orderdetails` | Chi tiết từng dòng đơn hàng |
| `products` | Sản phẩm mô hình xe |
| `productlines` | Dòng sản phẩm (Classic Cars, Motorcycles...) |
| `payments` | Thanh toán của khách hàng |
| `employees` | Nhân viên |
| `offices` | Văn phòng công ty |

---

## API Endpoints

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/revenue/summary` | Tổng quan doanh thu |
| GET | `/api/revenue/by-year` | Doanh thu theo năm |
| GET | `/api/revenue/by-product-line` | Doanh thu theo dòng sản phẩm |
| GET | `/api/revenue/by-country` | Doanh thu theo quốc gia |
| GET | `/api/revenue/top-products` | Top sản phẩm bán chạy |
| GET | `/api/customers/` | Danh sách khách hàng (tìm kiếm, lọc, phân trang) |
| GET | `/api/customers/{id}` | Chi tiết khách hàng |
| GET | `/api/customers/top-by-revenue` | Top khách hàng theo doanh thu |
| GET | `/api/orders/` | Danh sách đơn hàng |
| GET | `/api/orders/{id}` | Chi tiết đơn hàng |
| GET | `/api/orders/monthly-trend` | Xu hướng đơn hàng theo tháng |
| GET | `/api/orders/pivot` | Dữ liệu pivot đơn hàng |
| GET | `/api/products/` | Danh sách sản phẩm |
| POST | `/api/chat/` | Chatbot hỏi đáp database |

---

## Chatbot — Câu hỏi được hỗ trợ

Chatbot có thể trả lời các câu hỏi bằng tiếng Anh về:

- **Doanh thu**: *"Total revenue"*, *"Revenue by year"*, *"Revenue by country"*
- **Khách hàng**: *"Top customers"*, *"How many customers"*, *"Customers by country"*
- **Đơn hàng**: *"Orders by status"*, *"Recent orders"*, *"Average order value"*
- **Sản phẩm**: *"Top products"*, *"Product lines"*, *"Low stock"*
- **Tổng hợp**: *"Summary"* hoặc *"help"*

---

## Tác giả

- **Họ tên**: <!-- Thêm tên tại đây --> Đinh Minh Vũ
- **MSSV**: <!-- Thêm MSSV tại đây --> 23020648
- **Lớp**: <!-- Thêm lớp tại đây --> K68I-CN
- **Trường**: <!-- Thêm tên trường tại đây --> ĐHCN - ĐHQGHN
