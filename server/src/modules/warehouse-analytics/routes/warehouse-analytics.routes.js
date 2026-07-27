const express = require('express');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const { USER_ROLES } = require('../../../constants/logistics.constants');
const { getAnalytics, getWarehouseDetails } = require('../controllers/warehouse-analytics.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getAnalytics);
router.get('/:warehouse', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getWarehouseDetails);

module.exports = router;
