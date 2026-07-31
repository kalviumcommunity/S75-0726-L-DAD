const test = require('node:test');
const assert = require('node:assert/strict');

const authRoutes = require('../../../modules/auth/routes');
const userRoutes = require('../../../modules/users/routes');
const shipmentRoutes = require('../../../modules/shipments/routes');
const warehouseTransferRoutes = require('../../../modules/warehouse-transfers/routes');
const delayReportRoutes = require('../../../modules/delay-reports/routes');
const reportRoutes = require('../../../modules/reports/routes/report.routes');
const activityLogRoutes = require('../../../modules/activity-log/routes');
const dashboardRoutes = require('../../../modules/dashboard/routes/dashboard.routes');
const warehouseAnalyticsRoutes = require('../../../modules/warehouse-analytics/routes/warehouse-analytics.routes');
const searchRoutes = require('../../../modules/search/routes');
const adminRoutes = require('../../../modules/admin/routes/admin.routes');
const { USER_ROLES } = require('../../../constants/logistics.constants');

function collectRouteSecurity(router) {
  const activeMiddleware = [];
  const routeSecurity = {};

  for (const layer of router.stack) {
    if (layer.route) {
      const combinedHandles = [
        ...activeMiddleware,
        ...layer.route.stack.map((routeLayer) => routeLayer.handle),
      ];
      const authProtected = combinedHandles.some(
        (handle) => handle?._rbac?.type === 'authenticateToken'
      );
      const roleMiddleware = combinedHandles.find(
        (handle) => handle?._rbac?.type === 'authorizeRoles'
      );
      const allowedRoles = roleMiddleware?._rbac?.allowedRoles ?? null;

      for (const method of Object.keys(layer.route.methods)) {
        routeSecurity[`${method.toUpperCase()} ${layer.route.path}`] = {
          authProtected,
          allowedRoles,
        };
      }

      continue;
    }

    if (layer.handle?._rbac) {
      activeMiddleware.push(layer.handle);
    }
  }

  return routeSecurity;
}

function assertRouteMatrix(router, expectedMatrix) {
  const actualMatrix = collectRouteSecurity(router);

  assert.deepEqual(
    Object.keys(actualMatrix).sort(),
    Object.keys(expectedMatrix).sort(),
    'Route matrix keys should match the expected RBAC coverage'
  );

  for (const [routeSignature, expectedSecurity] of Object.entries(expectedMatrix)) {
    assert.deepEqual(
      actualMatrix[routeSignature],
      expectedSecurity,
      `Unexpected RBAC configuration for ${routeSignature}`
    );
  }
}

test('auth routes protect profile endpoints and leave login/register public', () => {
  assertRouteMatrix(authRoutes, {
    'POST /register': { authProtected: false, allowedRoles: null },
    'POST /login': { authProtected: false, allowedRoles: null },
    'GET /me': { authProtected: true, allowedRoles: null },
    'PATCH /me': { authProtected: true, allowedRoles: null },
    'PATCH /me/password': { authProtected: true, allowedRoles: null },
    'PATCH /me/preferences': { authProtected: true, allowedRoles: null },
    'POST /logout': { authProtected: true, allowedRoles: null },
  });
});

test('user management routes are manager-only', () => {
  assertRouteMatrix(userRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'PATCH /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'PATCH /:id/status': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
  });
});

test('shipment routes enforce read, write, and destructive permissions correctly', () => {
  assertRouteMatrix(shipmentRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'PATCH /bulk/status': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'PATCH /bulk/warehouse': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'POST /bulk/archive': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'DELETE /bulk': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'GET /archived': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /archived/:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /:id/timeline': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'POST /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'PUT /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'PATCH /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'POST /:id/archive': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'POST /:id/restore': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'DELETE /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
  });
});

test('warehouse transfer routes distinguish read-only and write access', () => {
  assertRouteMatrix(warehouseTransferRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /archived': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /archived/:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'POST /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'POST /:id/archive': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'POST /:id/restore': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
  });
});

test('delay report routes distinguish read-only and write access', () => {
  assertRouteMatrix(delayReportRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /archived': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /archived/:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /:id': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'POST /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR] },
    'POST /:id/archive': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'POST /:id/restore': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
  });
});

test('report, warehouse analytics, and search routes enforce the expected read permissions', () => {
  assertRouteMatrix(reportRoutes, {
    'GET /shipments/preview': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /shipments/csv': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /transfers/preview': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /transfers/csv': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /delays/preview': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /delays/csv': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
  });

  assertRouteMatrix(warehouseAnalyticsRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
    'GET /:warehouse': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
  });

  assertRouteMatrix(searchRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST, USER_ROLES.COORDINATOR] },
  });
});

test('dashboard, activity, and admin routes require the correct roles', () => {
  assertRouteMatrix(activityLogRoutes, {
    'GET /': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] },
  });

  assertRouteMatrix(dashboardRoutes, {
    'GET /summary': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /analytics': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /analytics/monthly-trends': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /analytics/route-performance': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /analytics/warehouse-counts': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /analytics/delay-trends': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /overview': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /status-counts': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /delay-breakdown': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /average-delivery-time': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
    'GET /recent': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST] },
  });

  assertRouteMatrix(adminRoutes, {
    'GET /logs/requests': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'GET /logs/errors': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'GET /logs/auth': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'GET /logs/shipments': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
    'GET /logs/system': { authProtected: true, allowedRoles: [USER_ROLES.MANAGER] },
  });
});
