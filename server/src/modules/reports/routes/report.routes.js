const express = require('express');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
<<<<<<< HEAD
const { 
  previewShipments, 
  previewDelayReports, 
  previewWarehouseTransfers,
  exportShipments, 
  exportDelayReports,
  exportWarehouseTransfers
=======
const {
  previewShipments,
  previewTransfers,
  previewDelayReports,
  exportShipments,
  exportTransfers,
  exportDelayReports,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
} = require('../controllers/report.controller');
const { USER_ROLES } = require('../../../constants/logistics.constants');

const router = express.Router();

router.use(authenticateToken);

<<<<<<< HEAD
// Previews
router.get('/shipments/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewShipments);
router.get('/delays/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewDelayReports);
router.get('/warehouse-transfers/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewWarehouseTransfers);

// Exports
router.get('/shipments/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportShipments);
router.get('/delays/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportDelayReports);
router.get('/warehouse-transfers/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportWarehouseTransfers);
=======
router.get('/shipments/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewShipments);
router.get('/shipments/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportShipments);

router.get('/transfers/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewTransfers);
router.get('/transfers/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportTransfers);

router.get('/delays/preview', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), previewDelayReports);
router.get('/delays/csv', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), exportDelayReports);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

module.exports = router;
