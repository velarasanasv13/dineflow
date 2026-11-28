# 🍽️ DineFlow — Restaurant Operating & Digital Ordering System

> A modern, production-grade, full-stack restaurant management and QR table-ordering platform. Designed with a mobile-first responsive UI, real-time Kitchen Display System (KDS), waiter food runner dispatch queue, tax billing (5% GST), and end-to-end cloud deployment on **Vercel**.

---

## 🌐 Live Production Demo

- **Live Application URL**: **[https://dineflow-frontend-seven.vercel.app](https://dineflow-frontend-seven.vercel.app)**
- **GitHub Repository**: **[https://github.com/velarasanasv13/dineflow](https://github.com/velarasanasv13/dineflow)**

---

## 🔑 Demo Credentials

| Role | Access Route | Credentials |
| :--- | :--- | :--- |
| **Customer Food Ordering** | Opens directly at `/` (or `/table/T-01`) | **No login required**. Browse dishes, select table, add to cart, and place live orders. |
| **Admin & Staff Portal** | Click the **Admin 🔐** button in the top-right navbar | **Username**: `admin`<br>**Password**: `admin123` |

---

## 📱 Responsive Mobile & Desktop Experience

DineFlow is engineered to work seamlessly on **any device** — smartphones, tablets, kitchen touchscreen POS monitors, and desktop computers:

- **Customer Ordering Page (`/`)**:
  - **Mobile (< 1024px)**: Single-column food browsing, floating bottom cart bar, and an off-canvas slide-over cart drawer with 1-click checkout.
  - **Desktop (≥ 1024px)**: Wide 12-column layout with 3-column dish grid on the left and a persistent live **Table Order Summary & Checkout** panel on the right.
- **Admin Orders Management (`/admin/orders`)**:
  - **Mobile (< 768px)**: Clean **Touch-Friendly Order Cards** displaying Table, Status badge, Payment badge, customer details, collapsible items list, and quick action buttons (`Confirm`, `Preparing`, `Served`, `Mark Paid`, `Complete`).
  - **Desktop (≥ 768px)**: Full data table with multi-column sorting and filtering.
- **Billing & Settlement (`/admin/billing`)**:
  - **Mobile (< 1024px)**: Dual-tab switcher between **Orders List** and **Tax Invoice** view with automatic switching upon order selection.
  - **Desktop (≥ 1024px)**: Dual-pane layout showing orders list and printable tax invoice side-by-side.
- **Admin Navigation (`Navbar` & `Sidebar`)**:
  - **Mobile**: Hamburger menu (`☰`) with an animated slide-out navigation drawer.
  - **Desktop**: Docked left sidebar with quick access to all management modules.

---

## ✨ Complete Feature Breakdown

### 1. 🍕 Customer Digital Table Ordering
- **Customer-First Flow**: Website root `/` opens directly into the customer ordering experience.
- **Table Selector**: Switch between tables `T-01` through `T-08` with instant menu sync.
- **Dietary & Category Filters**: Real-time filtering by category (Starters, Main Course, Desserts, Beverages) and dietary preferences (**VEG** / **NON-VEG**).
- **Dish Details**: High-resolution dish photos, preparation time estimates, spicy level indicators (🌶️ Level 1–3), and stock availability.
- **Special Cooking Notes**: Customers can add custom instructions per item (e.g. *"less spicy"*, *"extra cheese"*).
- **Live Order Tracking (`/order/track/:orderNumber`)**: Visual stepper tracking order progress (`Order Sent` → `Confirmed` → `Cooking` → `Ready to Serve` → `Served`).

### 2. 🍳 Kitchen Display System (KDS) (`/admin/kitchen`)
- **Live Auto-Refresh**: Polls active orders every 5 seconds without manual page reloads.
- **Aging Alerts**: Card borders dynamically change color based on wait time:
  - 🟢 **Green**: Under 10 minutes
  - 🟡 **Amber**: 10–20 minutes
  - 🔴 **Red**: Over 20 minutes (Urgent attention)
- **Dish-Level Status Stepper**: Kitchen chefs can click each dish through its lifecycle: `QUEUED` → `COOKING` → `READY` → `SERVED`.
- **Active Kitchen KPIs**: Real-time counter of total active, pending, confirmed, preparing, and ready dishes.

### 3. 🏃‍♂️ Waiter & Food Runner Dispatch (`/admin/waiter`)
- **Ready Food Queue**: Real-time dispatch list of dishes marked `READY` by kitchen chefs.
- **1-Click Dispatch**: Waiters can click *"Deliver & Mark Served"* to clear items from the kitchen pass.
- **Table Assistance Calls**: Ticker for customer requests (e.g. *Water refill*, *Extra napkins*, *Bill request*) with 1-click resolve.
- **Floor Coverage Grid**: Live status of tables `T-01` to `T-08` showing occupancy and assigned server.

### 4. 💳 Billing, GST & Tax Invoicing (`/admin/billing`)
- **Tax Breakdown**: Compliant 5% restaurant GST calculated automatically:
  - **CGST (2.5%)**
  - **SGST (2.5%)**
- **One-Click Settlement**: Mark bills as `PAID` via Cash or UPI.
- **Printable Thermal Receipts**: Formatted receipt with restaurant header, GSTIN, order items, and tax breakdown ready for `window.print()`.

### 5. 📋 Menu & Category Management (`/admin/menu`)
- Full CRUD for dishes and categories.
- Real-time stock toggle switch: mark items **In Stock** or **Out of Stock** with instant frontend reflection.
- Image URL upload with fallback error handling.

### 6. 📊 Reports & Business Analytics (`/admin/reports`)
- Total revenue and order volume metrics.
- Average Order Value (AOV) tracker.
- Top-performing dishes leaderboard ranked by quantity and revenue generated.

### 7. ⚙️ System Settings (`/admin/settings`)
- **Restaurant Profile**: Configure legal name, tagline, phone, address, and FSSAI license number.
- **Taxes & Billing**: Configure GSTIN, GST rate (5%), service charge, and receipt footer message.
- **Kitchen & Floor Rules**: Toggle auto-accept orders, audio alerts, and table cleanup timeouts.
- **Staff Roster**: Manage accounts and roles for Managers, Head Chefs, Waiters, and Cashiers.

---

## 🏗️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v3, React Router v6, React Icons, Axios, React Hot Toast |
| **Backend** | Java 17, Spring Boot 3.2.5, Spring Security 6, Spring Data JPA, Hibernate |
| **Database** | PostgreSQL 18 (with Hibernate auto-DDL) |
| **Authentication** | Stateless JWT (JJWT 0.12.6) with BCrypt password hashing |
| **QR Code Engine** | ZXing 3.5.3 (Zebra Crossing) |
| **Hosting & Proxy** | **Vercel** (Edge CDN + API Rewrites Proxy) |
| **Containerization**| Multi-stage Dockerfile (Maven builder + Eclipse Temurin 17 JRE runtime) |

---

## 🔌 API Endpoints Reference

### Public / Customer Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/categories` | Get active menu categories |
| `GET` | `/api/dishes` | Get available dishes (supports `?categoryId=`, `?dietaryType=`, `?search=`) |
| `GET` | `/api/tables/{tableNumber}` | Resolve dining table info |
| `POST` | `/api/orders` | Place a customer table order |
| `GET` | `/api/orders/{orderNumber}` | Track real-time order status |
| `GET` | `/api/orders/table/{tableNumber}` | Get all active orders for a table |

### Authentication & Admin Endpoints (Secured via JWT Bearer Token)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate admin (`username`, `password`) |
| `GET` | `/api/admin/orders` | Get all orders with status/table filters |
| `PUT` | `/api/admin/orders/{id}/status`| Update order status & payment status |
| `GET` | `/api/kitchen/orders` | Get live kitchen queue |
| `GET` | `/api/kitchen/stats` | Get kitchen KPI summary |
| `PUT` | `/api/kitchen/items/{id}/status`| Step individual dish status (`QUEUED` → `COOKING` → `READY` → `SERVED`) |
| `GET` | `/api/billing/order/{id}` | Generate tax invoice (with CGST + SGST) |
| `POST` | `/api/billing/order/{id}/pay` | Settle bill & mark order `PAID` |
| `GET` | `/api/reports/summary` | Get business sales & top dishes report |
| `POST` | `/api/dishes` | Create a new dish |
| `PUT` | `/api/dishes/{id}` | Update existing dish |
| `DELETE`| `/api/dishes/{id}` | Delete dish from menu |
| `PATCH`| `/api/dishes/{id}/availability` | Toggle in-stock / out-of-stock |

---

## 📦 GitHub Branches Structure

The repository **[github.com/velarasanasv13/dineflow](https://github.com/velarasanasv13/dineflow)** is organized into dedicated branches:

1. **`main`**: Full monorepo containing both `dineflow-backend` and `dineflow-frontend`.
2. **`frontend`**: Contains only the React + Vite frontend at the root for Vercel 1-click deployments.
3. **`backend`**: Contains only the Spring Boot backend (`pom.xml`, `Dockerfile`, `src/`) at the root for Docker/Render deployments.

---

## 🚀 Running Locally

### Prerequisites
- Java 17+ & Maven 3.9+
- Node.js 18+ & npm
- PostgreSQL 15+

### 1. Database
```bash
# In PostgreSQL:
CREATE DATABASE dineflow;
```

### 2. Backend
```bash
cd dineflow-backend
mvn clean package -DskipTests
java "-Dspring.datasource.password=your_db_password" -jar target/dineflow-backend-0.0.1-SNAPSHOT.jar
```
*Backend runs on `http://localhost:8085` and automatically seeds initial menu items, tables, and admin account on first boot.*

### 3. Frontend
```bash
cd dineflow-frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 📄 License
MIT License &copy; 2026 DineFlow. Designed for modern hospitality operations.
