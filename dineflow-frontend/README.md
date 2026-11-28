# 🍽️ DineFlow Frontend — React 19 + Tailwind CSS

> Client-facing food ordering & administration web application for DineFlow Restaurant Management System.

---

## 🌐 Live Production Demo

- **Live Application URL**: **[https://dineflow-frontend-seven.vercel.app](https://dineflow-frontend-seven.vercel.app)**
- **GitHub Repository**: **[https://github.com/velarasanasv13/dineflow](https://github.com/velarasanasv13/dineflow)**

---

## 🔑 Demo Access & Logins

| Role | Access Route | Credentials |
| :--- | :--- | :--- |
| **Customer Food Ordering** | Opens directly at `/` (or `/table/T-01`) | **No login required**. Browse dishes, select table, add to cart, and place live orders. |
| **Admin & Staff Portal** | Click the **Admin 🔐** button in the top-right navbar | **Username**: `admin`<br>**Password**: `admin123` |

---

## 📱 Features & Device Support

- **Customer Digital Ordering**: Real-time dish browsing with dietary filters (Veg/Non-Veg), spicy indicators, cart drawer, and 5% GST calculation.
- **Responsive Alignment**:
  - **Mobile (< 1024px)**: Slide-over cart drawer, bottom sticky checkout bar, and card-based order tracking.
  - **Desktop (≥ 1024px)**: Wide 2-column layout with 3-column dish grid on the left and persistent live order summary on the right.
- **Admin Management Modules**:
  - **Orders Overview (`/admin/orders`)**: Dedicated mobile card view on phones & full table view on desktops.
  - **Kitchen KDS (`/admin/kitchen`)**: Live 5s auto-refresh, aging indicators (🟢 🟡 🔴), and dish-level prep stepper.
  - **Waiter Dispatch (`/admin/waiter`)**: Ready-to-serve food queue, 1-click deliver, table assistance ticker, and floor occupancy grid.
  - **Billing & GST (`/admin/billing`)**: 5% GST tax calculation (2.5% CGST + 2.5% SGST), mobile tab switcher, and thermal receipt printing.
  - **Settings (`/admin/settings`)**: Restaurant profile, tax rates, operational rules, and staff accounts.
  - **Analytics (`/admin/reports`)**: Live sales volume, top dishes leaderboard, and revenue metrics.

---

## 🚀 Local Development

```bash
npm install
npm run dev
```
Application runs on `http://localhost:5173`.
