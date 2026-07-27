const express = require('express');
const { authenticateToken } = require('../../../http/middleware');
const { getAnalytics, getWarehouseDetails } = require('../controllers/warehouse-analytics.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', getAnalytics);
router.get('/:warehouse', getWarehouseDetails);

module.exports = router;
