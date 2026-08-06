# L-DAD — Logistics Delay Analytics Dashboard

L-DAD is a MERN application for authenticated shipment tracking, warehouse operations, delay reporting, analytics, and CSV exports.

## Architecture

- `client/` — React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router, and Recharts.
- `server/` — Express 4 REST API with Mongoose, JWT authentication, role-based access control, and CSV export.
- `docs/` — API reference, schema notes, Postman collection, QA artefacts, and the final readiness checklist.

Backend code is organized by domain module (`auth`, `shipments`, `dashboard`, `reports`, and so on). Each module owns its routes, controller, service, model, and repository where needed. Frontend pages are feature-oriented under `client/src/features`; reusable UI and API code live in `components`, `services`, and `context`.

## Prerequisites

- Node.js 18 or later
- npm 9 or later
- MongoDB (local or hosted)

## Setup

Install the backend and frontend dependencies:

```bash
npm --prefix server install
npm --prefix client install
```

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ldad
JWT_SECRET=replace-with-a-long-random-secret
```

Optionally create `client/.env` when the API is not running at the default address:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Run and verify

From the repository root:

```bash
npm run dev
```

The client is served on `http://localhost:5173` and the API on `http://localhost:5000`. The health endpoint is `GET /health`.

Useful checks:

```bash
npm --prefix client run build
npm --prefix server test
npm --prefix server run seed
```

## Roles

| Role | Access |
| --- | --- |
| Manager | Full operational access, user management, audit logs, and admin logs |
| Analyst | Dashboard, warehouse analytics, reports, shipment read access, and search |
| Coordinator | Shipment and operational record management, dashboard, and search |

## API overview

All `/api` routes except registration/login require a bearer token. The API consistently returns `{ success, message?, data?, meta? }`; list endpoints include pagination metadata where applicable.

| Area | Endpoint base | Available operations |
| --- | --- | --- |
| Authentication | `/api/auth` | Register, login, logout, current profile, profile/password/preferences updates |
| Users | `/api/users` | Manager-only list, edit, and active-status updates |
| Shipments | `/api/shipments` | List, create, get, update, delete, and timeline |
| Transfers | `/api/transfers` | Create warehouse transfer |
| Delay reports | `/api/delays` | Create delay report |
| Dashboard | `/api/dashboard` | Summary, overview, analytics, trends, status counts, delay breakdown, delivery time, recent shipments |
| Warehouse analytics | `/api/warehouse-analytics` | Warehouse summary and named warehouse details |
| Reports | `/api/reports` | Shipment and delay-report CSV exports |
| Activity logs | `/api/activity`, `/api/audit-logs` | Paginated activity history |
| Search | `/api/search` | Authenticated global search across shipments, transfers, and delay reports |
| Admin | `/api/admin/logs/*` | Manager-only operational log views |

For request and response details, use [the API documentation](docs/api-documentation.md) and the included [Postman collection](docs/L-DAD-API-Collection.postman_collection.json).

## Data model

Core collections are `User`, `Shipment`, `WarehouseTransfer`, `DelayReport`, and `AuditLog`. Shipment IDs are unique, normalized to uppercase, and searchable. Transfer and delay records reference their shipment. See [database schema documentation](docs/database-schema.md) for field-level information.

## Project quality status

- Warehouse transfers and delay reports are mounted at runtime and available through the API.
- Search is authenticated and returns purpose-built result summaries rather than full database documents.
- Warehouse summary analytics use one MongoDB aggregation instead of repeated per-warehouse count queries.
- Client and server validation checks pass as of the latest review. Production deployment still requires a secure environment configuration and a reachable MongoDB instance.

<<<<<<< HEAD
=======
## Project status

- Added cleanup scripts to `package.json` to remove `client/dist` and `server/logs` directories.
- Optimized API responses by adding an `expand` parameter to the `listShipments` and `getShipmentByBusinessKey` functions.
- Standardized project structure by adding `__tests__` directories to all modules.

>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
## Documentation

- [API documentation](docs/api-documentation.md)
- [API specification](docs/api-specification.md)
- [Frontend architecture](docs/frontend-architecture.md)
- [Production documentation](docs/L-DAD-Production-Documentation.md)
- [Final project readiness checklist](docs/final-project-readiness-checklist.md)
<<<<<<< HEAD
- [Optimization report](docs/optimization-report.md)
=======
- [Optimization report](docs/optimization-report.md)
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
