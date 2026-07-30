const express = require('express');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const { 
  previewShipments, 
  previewDelayReports, 
  previewWarehouseTransfers,
  exportShipments, 
  exportDelayReports,
  exportWarehouseTransfers
} = require('../controllers/report.controller');
const { USER_ROLES } = require('../../../constants/logistics.constants');

const router = express.Router();

router.use(authenticateToken);

// Previews
router.get('/shipments/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewShipments);
router.get('/delays/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewDelayReports);
router.get('/warehouse-transfers/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewWarehouseTransfers);

// Exports
router.get('/shipments/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportShipments);
router.get('/delays/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportDelayReports);
router.get('/warehouse-transfers/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportWarehouseTransfers);

module.exports = router;
