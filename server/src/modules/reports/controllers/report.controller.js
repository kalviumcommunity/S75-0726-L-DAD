const reportService = require('../services/report.service');

function sendError(res, error) {
  const statusCode = error.statusCode || 500;
  const payload = {
    success: false,
    message: error.message || 'An unexpected error occurred',
  };

  if (error.details) {
    payload.details = error.details;
  }

  return res.status(statusCode).json(payload);
}

function sendValidationError(res, details) {
  return sendError(res, {
    statusCode: 400,
    message: 'Validation failed',
    details,
  });
}

<<<<<<< HEAD
// Preview Endpoints
async function previewShipments(req, res) {
  try {
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }
    const data = await reportService.getShipmentsData(normalizedInput);
    return res.status(200).json({ success: true, data });
=======
function validateQuery(query) {
  const { errors, normalizedInput } = reportService.validateReportQuery(query);
  return { errors, normalizedInput };
}

async function previewShipments(req, res) {
  try {
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.getShipmentPreview(normalizedInput);
    return res.status(200).json({
      success: true,
      message: 'Shipment report preview fetched successfully',
      data: result.rows,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function previewTransfers(req, res) {
  try {
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.getTransferPreview(normalizedInput);
    return res.status(200).json({
      success: true,
      message: 'Warehouse transfer report preview fetched successfully',
      data: result.rows,
      meta: result.meta,
    });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  } catch (error) {
    return sendError(res, error);
  }
}

async function previewDelayReports(req, res) {
  try {
<<<<<<< HEAD
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }
    const data = await reportService.getDelayReportsData(normalizedInput);
    return res.status(200).json({ success: true, data });
=======
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.getDelayReportPreview(normalizedInput);
    return res.status(200).json({
      success: true,
      message: 'Delay report preview fetched successfully',
      data: result.rows,
      meta: result.meta,
    });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  } catch (error) {
    return sendError(res, error);
  }
}

<<<<<<< HEAD
async function previewWarehouseTransfers(req, res) {
  try {
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }
    const data = await reportService.getWarehouseTransfersData(normalizedInput);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return sendError(res, error);
  }
}

// Export Endpoints
async function exportShipments(req, res) {
  try {
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
=======
async function exportShipments(req, res) {
  try {
    const { errors, normalizedInput } = validateQuery(req.query);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportShipmentData(normalizedInput);
<<<<<<< HEAD

=======
    return res.status(200)
      .attachment(result.fileName)
      .type('text/csv')
      .send(result.csv);
  } catch (error) {
    return sendError(res, error);
  }
}

async function exportTransfers(req, res) {
  try {
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportTransferData(normalizedInput);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    return res.status(200)
      .attachment(result.fileName)
      .type('text/csv')
      .send(result.csv);
  } catch (error) {
    return sendError(res, error);
  }
}

async function exportDelayReports(req, res) {
  try {
<<<<<<< HEAD
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
=======
    const { errors, normalizedInput } = validateQuery(req.query);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportDelayReportsData(normalizedInput);
<<<<<<< HEAD

    return res.status(200)
      .attachment(result.fileName)
      .type('text/csv')
      .send(result.csv);
  } catch (error) {
    return sendError(res, error);
  }
}

async function exportWarehouseTransfers(req, res) {
  try {
    const { errors, normalizedInput } = reportService.validateExportQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportWarehouseTransfersData(normalizedInput);

=======
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    return res.status(200)
      .attachment(result.fileName)
      .type('text/csv')
      .send(result.csv);
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  previewShipments,
<<<<<<< HEAD
  previewDelayReports,
  previewWarehouseTransfers,
  exportShipments,
  exportDelayReports,
  exportWarehouseTransfers,
=======
  previewTransfers,
  previewDelayReports,
  exportShipments,
  exportTransfers,
  exportDelayReports,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
};
