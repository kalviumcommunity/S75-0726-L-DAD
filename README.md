# L-DAD — Logistics Delay Analytics Dashboard

L-DAD is a web-based logistics management application that brings **shipment tracking, warehouse transfers, delay reports, and operational analytics** into one centralized platform.

It helps logistics teams monitor shipment status, identify delays, analyze delivery performance, and generate basic reports.

---

## 📌 Problem

Logistics information such as shipment scans, warehouse transfers, and delay reports is often stored separately. This makes it difficult for teams to get a complete view of a shipment and identify operational delays quickly.

L-DAD solves this by providing a **single platform for managing and viewing logistics data**.

---

## 🎯 Objectives

* Centralize shipment and logistics data.
* Track shipment status and history.
* Record and monitor shipment delays.
* Monitor warehouse and route performance.
* Provide basic operational analytics.
* Export shipment data as CSV reports.
* Provide role-based access for different users.

---

## 👥 User Roles

### Operations Manager

* Monitor overall shipment operations.
* View delays and performance.
* Access analytics and reports.

### Logistics Analyst

* Analyze shipment and delay trends.
* View route and warehouse performance.
* Generate reports.

### Delivery Coordinator

* Track shipments.
* Update shipment status.
* Manage warehouse transfers and delay reports.

---

## ✨ Features

### Shipment Tracking

* Create, view, update, and manage shipments.
* Track shipment status.
* View shipment history through a timeline.

### Warehouse Transfers

* Record warehouse-to-warehouse transfers.
* View and manage transfer information.

### Delay Reports

* Record shipment delays.
* Store delay reason and timestamp.
* View delayed shipments from the dashboard.

### Dashboard

* Shipment status summary.
* Delayed shipment information.
* Delay statistics.
* Basic charts and operational metrics.

### Route Performance

* Calculate average delivery time per route.
* Compare delivery performance using basic analytics.

### Warehouse Performance

* View warehouse-related shipment and transfer information.
* Display basic warehouse performance metrics.

### Reports

* Filter shipment data.
* Export shipment information as CSV.

### Authentication & Role-Based Access

* JWT-based authentication.
* Role-based access for Manager, Analyst, and Coordinator.
* Protected frontend routes and backend APIs.

---

## 🏗️ System Architecture

```text
React + Vite
     │
     │ REST API
     ▼
Node.js + Express
     │
     │ Mongoose
     ▼
MongoDB
```

### Frontend

* React
* TypeScript
* Vite
* React Router
* Recharts
* CSS

### Backend

* Node.js
* Express
* Mongoose
* JWT Authentication

### Database

* MongoDB

---

## 📂 Project Structure

```text
L-DAD/
│
├── client/
│   └── src/
│       ├── components/
│       ├── features/
│       ├── pages/
│       ├── services/
│       └── ...
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── ...
│
└── docs/
```

---

## 🚀 Getting Started

### Prerequisites

* Node.js 18+
* npm
* MongoDB

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ldad
JWT_SECRET=your_jwt_secret
```

If required, create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Seed Demo Users

```bash
npm --prefix server run seed
```

### 4. Run the Application

```bash
npm run dev
```

The application will start with:

* Frontend: `http://localhost:5175`
* Backend: `http://localhost:5000`

---

## 🔐 Demo Roles

The application provides demo accounts for testing the different roles:

| Role                 | Purpose                           |
| -------------------- | --------------------------------- |
| Operations Manager   | Operations, analytics and reports |
| Logistics Analyst    | Analytics and reporting           |
| Delivery Coordinator | Shipments, transfers and delays   |

Demo credentials can be populated from the Login page using the available demo-user options.

---

## 🧪 Testing

### Backend Tests

```bash
npm --prefix server test
```

### Frontend Build

```bash
npm --prefix client run build
```

Before deployment or demonstration, verify:

* Login and logout
* Role-based access
* Shipment operations
* Warehouse transfers
* Delay reports
* Dashboard
* Analytics
* Reports
* CSV export
* Theme switching
* Navigation between pages

---

## 👨‍💻 Project

**L-DAD — Logistics Delay Analytics Dashboard**

Built as a team project to provide a centralized solution for logistics shipment monitoring and operational analysis.
