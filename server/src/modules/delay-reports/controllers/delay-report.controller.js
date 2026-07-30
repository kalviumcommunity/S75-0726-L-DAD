const { DELAY_CATEGORIES } = require('../../../constants/logistics.constants');
const {
  createDelayReport,
  listDelayReports,
  listArchivedDelayReports,
  getDelayReportById,
  getArchivedDelayReportById,
  archiveDelayReport,
  restoreDelayReport,
} = require('../services/delay-report.service');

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

function validateCreateInput(body) {
  const errors = [];
  if (!String(body.shipmentId || '').trim()) errors.push('shipmentId is required');
  if (String(body.delayReason || '').trim().length < 3) errors.push('delayReason must be at least 3 characters');
  if (!Object.values(DELAY_CATEGORIES).includes(body.delayCategory)) errors.push('delayCategory is invalid');
  return errors;
}

function validateObjectIdParam(id) {
  const isValid = /^[0-9a-fA-F]{24}$/.test(String(id || ''));
  return { isValid, reportId: id };
}

async function create(req, res) {
  const body = req.body || {};
  const errors = validateCreateInput(body);
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', details: errors });

  try {
    const delayReport = await createDelayReport(body, req.user.userId);
    return res.status(201).json({ success: true, message: 'Delay report created successfully', data: delayReport });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAll(req, res) {
  try {
    const result = await listDelayReports(req.query || {});
    return res.status(200).json({
      success: true,
      message: 'Delay reports fetched successfully',
      data: result.delayReports,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getById(req, res) {
  try {
    const { isValid, reportId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid delay report ID format'] });
    }
    const report = await getDelayReportById(reportId);
    return res.status(200).json({
      success: true,
      message: 'Delay report fetched successfully',
      data: report,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function archive(req, res) {
  try {
    const { isValid, reportId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid delay report ID format'] });
    }
    const report = await archiveDelayReport(reportId, req.user.userId);
    return res.status(200).json({
      success: true,
      message: 'Delay report archived successfully',
      data: report,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function restore(req, res) {
  try {
    const { isValid, reportId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid delay report ID format'] });
    }
    const report = await restoreDelayReport(reportId, req.user.userId);
    return res.status(200).json({
      success: true,
      message: 'Delay report restored successfully',
      data: report,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAllArchived(req, res) {
  try {
    const result = await listArchivedDelayReports(req.query || {});
    return res.status(200).json({
      success: true,
      message: 'Archived delay reports fetched successfully',
      data: result.delayReports,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getArchivedById(req, res) {
  try {
    const { isValid, reportId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid delay report ID format'] });
    }
    const report = await getArchivedDelayReportById(reportId);
    return res.status(200).json({
      success: true,
      message: 'Archived delay report fetched successfully',
      data: report,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  create,
  getAll,
  getById,
  archive,
  restore,
  getAllArchived,
  getArchivedById,
};
