const { getWarehouseAnalytics, getWarehouseDetails: getWarehouseDetailsService } = require('../services/warehouse-analytics.service');

function sendError(res, error) {
  const statusCode = error.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: error.message || 'An unexpected error occurred'
  });
}

async function getAnalytics(req, res) {
  try {
    const { fromDate, toDate } = req.query;
    const data = await getWarehouseAnalytics({ fromDate, toDate });
    return res.json({
      success: true,
      message: 'Warehouse analytics fetched successfully',
      data
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getWarehouseDetails(req, res) {
  try {
    const { warehouse } = req.params;
    const { fromDate, toDate } = req.query;
    
    if (!warehouse) {
      return sendError(res, { statusCode: 400, message: 'Warehouse name is required' });
    }
    
    const data = await getWarehouseDetailsService(warehouse, { fromDate, toDate });
    return res.json({
      success: true,
      message: 'Warehouse details fetched successfully',
      data
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  getAnalytics,
  getWarehouseDetails
};
