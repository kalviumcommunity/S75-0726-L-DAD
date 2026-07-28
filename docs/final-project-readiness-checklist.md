# Final Project Readiness Checklist

## Code and structure

- [x] Backend modules are grouped by domain with routes, controllers, services, models, and repositories separated where appropriate.
- [x] Frontend code is grouped by feature; shared UI, API, routing, and authentication code are centralized.
- [x] Confirmed unused compatibility and placeholder files were removed.
- [x] Package manifests contain only dependencies needed by their respective applications.
- [x] Route registration uses explicit imports so missing or broken modules fail during startup.

## API, data, and security

- [x] Protected routes use JWT authentication and server-side role checks.
- [x] Search now requires authentication, limits result size, escapes regular-expression input, and returns compact result payloads.
- [x] Shipment list endpoints paginate and return metadata.
- [x] Warehouse summaries use an aggregation pipeline rather than per-warehouse query fan-out.
- [x] Models include unique and query-supporting indexes for key shipment and operational fields.
- [ ] Set a strong, unique `JWT_SECRET` in each deployed environment.
- [ ] Restrict CORS to the deployed frontend origin before production release.
- [ ] Ensure MongoDB backups, least-privilege credentials, and monitoring are configured.

## Quality assurance

- [x] `npm --prefix client run build` passes.
- [x] `npm --prefix server test` passes.
- [ ] Test every role against its expected routes in a MongoDB-backed environment.
- [ ] Run the Postman collection against staging and record results.
- [ ] Verify CSV exports with empty, filtered, and large result sets.
- [ ] Perform responsive and accessibility checks in supported browsers.

## Release documentation

- [x] README reflects current mounted API modules, setup commands, architecture, roles, and verification commands.
- [x] API and schema documentation are linked from the README.
- [ ] Replace example configuration values with deployment secrets through the hosting platform.
- [ ] Add current UI screenshots or remove screenshot references before a public release.
