const router = require('express').Router();
const authRoutes = require('../../modules/auth/routes');
const userRoutes = require('../../modules/users/routes');
const shipmentRoutes = require('../../modules/shipments/routes');
const warehouseTransferRoutes = require('../../modules/warehouse-transfers/routes');
const delayReportRoutes = require('../../modules/delay-reports/routes');
const reportRoutes = require('../../modules/reports/routes/report.routes');
const activityLogRoutes = require('../../modules/activity-log/routes');
const dashboardRoutes = require('../../modules/dashboard/routes/dashboard.routes');
const warehouseAnalyticsRoutes = require('../../modules/warehouse-analytics/routes/warehouse-analytics.routes');
const searchRoutes = require('../../modules/search/routes');
const adminRoutes = require('../../modules/admin/routes/admin.routes');

function registerHttpRoutes() {
  // Explicit imports fail fast when a required route module is broken.
  router.use('/auth', authRoutes);
  router.use('/users', userRoutes);
  router.use('/shipments', shipmentRoutes);
  router.use('/transfers', warehouseTransferRoutes);
  router.use('/delays', delayReportRoutes);
  router.use('/reports', reportRoutes);
  router.use('/activity', activityLogRoutes);
  router.use('/audit-logs', activityLogRoutes);
  router.use('/dashboard', dashboardRoutes);
  router.use('/warehouse-analytics', warehouseAnalyticsRoutes);
  router.use('/search', searchRoutes);
  router.use('/admin', adminRoutes);

  // Health is handled in app/server.js
  return router;
}

module.exports = { registerHttpRoutes };
