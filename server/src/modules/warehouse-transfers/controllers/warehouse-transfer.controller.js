const {
  createTransfer,
  listTransfers,
  listArchivedTransfers,
  getTransferById,
  getArchivedTransferById,
  archiveTransfer,
  restoreTransfer,
} = require('../services/warehouse-transfer.service');
const { USER_ROLES } = require('../../../constants/logistics.constants');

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

function validateInput(body) {
  const errors = [];
  if (!String(body.shipmentId || '').trim()) errors.push('shipmentId is required');
  if (String(body.fromWarehouse || '').trim().length < 2) errors.push('fromWarehouse must be at least 2 characters');
  if (String(body.toWarehouse || '').trim().length < 2) errors.push('toWarehouse must be at least 2 characters');
  if (String(body.fromWarehouse || '').trim().toLowerCase() === String(body.toWarehouse || '').trim().toLowerCase()) errors.push('Destination warehouse must differ from source warehouse');
  return errors;
}

function validateObjectIdParam(id) {
  const isValid = /^[0-9a-fA-F]{24}$/.test(String(id || ''));
  return { isValid, transferId: id };
}

async function create(req, res) {
  try {
    const errors = validateInput(req.body || {});
    if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', details: errors });
    const transfer = await createTransfer(req.body, req.user.userId);
    return res.status(201).json({ success: true, message: 'Warehouse transfer created successfully', data: transfer });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAll(req, res) {
  try {
    const result = await listTransfers(req.query || {});
    return res.status(200).json({
      success: true,
      message: 'Warehouse transfers fetched successfully',
      data: result.transfers,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getById(req, res) {
  try {
    const { isValid, transferId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid transfer ID format'] });
    }
    const transfer = await getTransferById(transferId);
    return res.status(200).json({
      success: true,
      message: 'Warehouse transfer fetched successfully',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function archive(req, res) {
  try {
    const { isValid, transferId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid transfer ID format'] });
    }
    const transfer = await archiveTransfer(transferId, req.user.userId);
    return res.status(200).json({
      success: true,
      message: 'Warehouse transfer archived successfully',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function restore(req, res) {
  try {
    const { isValid, transferId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid transfer ID format'] });
    }
    const transfer = await restoreTransfer(transferId, req.user.userId);
    return res.status(200).json({
      success: true,
      message: 'Warehouse transfer restored successfully',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAllArchived(req, res) {
  try {
    const result = await listArchivedTransfers(req.query || {});
    return res.status(200).json({
      success: true,
      message: 'Archived warehouse transfers fetched successfully',
      data: result.transfers,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getArchivedById(req, res) {
  try {
    const { isValid, transferId } = validateObjectIdParam(req.params.id);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Validation failed', details: ['Invalid transfer ID format'] });
    }
    const transfer = await getArchivedTransferById(transferId);
    return res.status(200).json({
      success: true,
      message: 'Archived warehouse transfer fetched successfully',
      data: transfer,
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
