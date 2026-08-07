# L-DAD — Logistics Delay Analytics Dashboard

L-DAD (Logistics Delay Analytics Dashboard) is an enterprise-grade web application designed for authenticated shipment tracking, warehouse operations, delay exception reporting, analytics visualization, and audit compliance logging.

---

## 🏛 Architecture Overview

* **`client/`**: Modern React 18 frontend built using TypeScript, Vite, Vanilla CSS + Tailwind CSS, Axios, React Router, and Recharts.
* **`server/`**: Robust Node.js & Express REST API powered by Mongoose (MongoDB), JWT authentication, role-based access control (RBAC), and CSV export services.
* **`docs/`**: API reference manuals, schemas, Postman collection, QA artifacts, and optimization reports.

The backend is modularized by domain features (`auth`, `shipments`, `dashboard`, `reports`, `delay-reports`, `warehouse-transfers`, etc.). The frontend utilizes a feature-driven workspace layout organized under `client/src/features`.

----

## 🚀 Getting Started

### Prerequisites

* **Node.js**: `v18.x` or later
* **npm**: `v9.x` or later
* **MongoDB**: A running local or remote instance

### Installation

Clone the repository and install all dependencies for both the client and server:

```bash
npm --prefix server install
npm --prefix client install
```

### Environment Configuration

1. Create a `server/.env` file inside the `server/` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/ldad
   JWT_SECRET=your_jwt_secret_here
   ```

2. (Optional) Create a `client/.env` file inside the `client/` directory if custom routing is required:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

### Seeding the Database

Populate your database with the default demo user credentials:

```bash
npm --prefix server run seed
```

### Running Locally

To launch both the server and client concurrently in development mode, run:

```bash
npm run dev
```

* **Client UI**: `http://localhost:5175` (or check console output)
* **Backend API**: `http://localhost:5000/api`
* **API Health check**: `GET http://localhost:5000/health`

---

## 👥 Role-Based Access Control (RBAC)

The system enforces strict permission boundaries on both the frontend navigation and backend routes:

| Role | Access & Operations |
| :--- | :--- |
| **Operations Manager** | Full operational access, user management, audit compliance reviews, and archiving control. |
| **Logistics Analyst** | Dashboard visualizations, warehouse analytics, reports, search, and read-only record access. |
| **Delivery Coordinator** | Real-time shipments tracking, warehouse transfers, delay reporting, and dashboard analytics. |

---

## 🔌 API Route Reference

All endpoints (except `/api/auth/login` and `/api/auth/register`) require a valid Bearer token in the `Authorization` header.

| Feature Area | Base Route | Supported Operations |
| :--- | :--- | :--- |
| **Authentication** | `/api/auth` | Login, Logout, Profile update, Password change |
| **User Directory** | `/api/users` | List, View, Edit active statuses (Manager Only) |
| **Shipments** | `/api/shipments` | CRUD operations, status updates, timelines |
| **Transfers** | `/api/transfers` | Log and track warehouse-to-warehouse stock transfers |
| **Delay Reports** | `/api/delays` | Create, filter, and archive delay exception logs |
| **Dashboard** | `/api/dashboard` | Aggregated trends, route performance, and counts |
| **Warehouse Analytics** | `/api/warehouse-analytics` | Aggregated performance indexes, detail analytics |
| **Reports Engine** | `/api/reports` | Export shipments and delays to CSV format |
| **Audit Compliance** | `/api/audit-logs` | Retrieve chronological logs of all database updates |
| **Global Search** | `/api/search` | Full-text indexing across shipments, transfers, and delays |

---

## 🧪 Testing & Building

Ensure system integrity before pushing code:

```bash
# Run server test suites
npm --prefix server test

# Compile client production bundle
npm --prefix client run build
```

---

## 📂 Documentation Index

Refer to files in the `docs/` folder for in-depth design details:
* [API Specification](docs/api-specification.md)
* [Frontend Architecture](docs/frontend-architecture.md)
* [Production Guidelines](docs/L-DAD-Production-Documentation.md)
* [Performance & Optimization Report](docs/optimization-report.md)
