const router = require("express").Router();

const {
  authenticateToken,
  authorizeRoles,
} = require("../../../http/middleware");

const { USER_ROLES } = require("../../../constants/logistics.constants");

const {
  summary,
  analytics,
  monthlyShipmentTrends,
  deliveryPerformanceByRoute,
  warehouseShipmentCounts,
  delayTrends,
  overview,
  statusCounts,
  delayBreakdown,
  averageDeliveryTime,
  recent,

  // New Report Controllers
  shipmentReport,
  warehouseTransferReport,
  delayReport,
  exportShipmentCSV,
  exportWarehouseTransferCSV,
  exportDelayCSV,
} = require("../controllers/dashboard.controller");

// Authentication & Authorization
router.use(authenticateToken);
router.use(
  authorizeRoles(
    USER_ROLES.MANAGER,
    USER_ROLES.COORDINATOR,
    USER_ROLES.ANALYST
  )
);

/* ---------------- Dashboard ---------------- */

router.get("/summary", summary);
router.get("/analytics", analytics);

router.get("/analytics/monthly-trends", monthlyShipmentTrends);
router.get("/analytics/route-performance", deliveryPerformanceByRoute);
router.get("/analytics/warehouse-counts", warehouseShipmentCounts);
router.get("/analytics/delay-trends", delayTrends);

router.get("/overview", overview);
router.get("/status-counts", statusCounts);
router.get("/delay-breakdown", delayBreakdown);
router.get("/average-delivery-time", averageDeliveryTime);
router.get("/recent", recent);

/* ---------------- Reports ---------------- */

// Preview Reports
router.get("/reports/shipments", shipmentReport);
router.get("/reports/transfers", warehouseTransferReport);
router.get("/reports/delays", delayReport);

// CSV Export
router.get("/reports/shipments/export", exportShipmentCSV);
router.get("/reports/transfers/export", exportWarehouseTransferCSV);
router.get("/reports/delays/export", exportDelayCSV);

module.exports = router;