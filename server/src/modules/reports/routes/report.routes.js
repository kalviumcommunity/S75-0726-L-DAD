const express = require('express');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const {
  previewShipments,
  previewTransfers,
  previewDelayReports,
  exportShipments,
  exportTransfers,
  exportDelayReports,
} = require('../controllers/report.controller');
const { USER_ROLES } = require('../../../constants/logistics.constants');

const router = express.Router();

router.use(authenticateToken);

// Previews
router.get('/shipments/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewShipments);
router.get('/transfers/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewTransfers);
router.get('/delays/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewDelayReports);

// Exports
router.get('/shipments/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportShipments);
router.get('/transfers/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportTransfers);
router.get('/delays/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportDelayReports);

module.exports = router;