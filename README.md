# 🍽️ DineFlow — Restaurant Operating & Management System

DineFlow is a modern, production-ready restaurant management and table-ordering platform featuring customer digital menu ordering, a live Kitchen Display System (KDS), tax invoicing (GST 5%), table settlement, and sales analytics.

---

## 🏗️ Architecture & Tech Stack

- **Backend**: Java 17, Spring Boot 3.2.5, PostgreSQL 18, Spring Security 6, JJWT 0.12.6, ZXing (QR Code generation), Lombok.
- **Frontend**: React 19, Vite, Tailwind CSS v3, React Icons, Axios.
- **Security**: Stateless JWT authentication, RBAC (SUPER_ADMIN), BCrypt password hashing.

---

## ✨ Features

- **Customer-First Online Ordering**:
  - Live digital menu with dish images, categories, spicy level indicators, and dietary filters (Veg / Non-Veg).
  - Table selection and custom kitchen notes per item.
  - Cart drawer with automatic 5% GST tax calculation.
- **Admin & Staff Portal**:
  - Discrete top-right admin login (`admin` / `admin123`).
  - Menu & Category CRUD with availability toggling.
  - Table management with unique QR code generation.
  - **Kitchen Display System (KDS)**: Real-time ticket management with aging indicators and item status tracking (`QUEUED` → `COOKING` → `READY` → `SERVED`).
  - **Billing & GST**: Tax invoice generation (CGST 2.5% + SGST 2.5%), receipt printing (`window.print()`), and settlement.
  - **Reports & Analytics**: Sales metrics, average order value, top dishes leaderboard, and daily revenue breakdown.

---

## 🚀 Getting Started

### 1. Database Setup
Create a PostgreSQL database:
```sql
CREATE DATABASE dineflow;
```

### 2. Backend Setup
Navigate to `dineflow-backend`:
```bash
cd dineflow-backend
mvn clean package -DskipTests
java -jar target/dineflow-backend-0.0.1-SNAPSHOT.jar
```
*Backend runs on port `8085`.*

### 3. Frontend Setup
Navigate to `dineflow-frontend`:
```bash
cd dineflow-frontend
npm install
npm run dev
```
*Frontend runs on port `5173`.*

---

## 🔐 Default Credentials
- **Username**: `admin`
- **Password**: `admin123`
