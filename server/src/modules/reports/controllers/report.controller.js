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
  } catch (error) {
    return sendError(res, error);
  }
}

async function previewDelayReports(req, res) {
  try {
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
  } catch (error) {
    return sendError(res, error);
  }
}

async function exportShipments(req, res) {
  try {
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportShipmentData(normalizedInput);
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
    const { errors, normalizedInput } = validateQuery(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await reportService.exportDelayReportsData(normalizedInput);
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
  previewTransfers,
  previewDelayReports,
  exportShipments,
  exportTransfers,
  exportDelayReports,
};
