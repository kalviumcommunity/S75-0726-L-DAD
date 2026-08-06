const {
  createShipment: createShipmentService,
  getShipmentByBusinessKey,
  listShipments,
  updateShipment: updateShipmentService,
  deleteShipment: deleteShipmentService,
  bulkUpdateShipmentStatus,
  bulkArchiveShipments,
  bulkDeleteShipments,
  bulkAssignWarehouse,
  archiveShipmentByBusinessKey,
  restoreShipmentByBusinessKey,
  listArchivedShipments,
  getArchivedShipmentByBusinessKey,
  getShipmentTimeline,
} = require('../services/shipment.service');
const {
  validateCreateShipmentInput,
  validateUpdateShipmentInput,
  validateShipmentQueryInput,
  validateShipmentIdParam,
  validateBulkShipmentSelectionInput,
  validateBulkStatusUpdateInput,
  validateBulkWarehouseAssignmentInput,
} = require('../validators/shipment.validators');
const logger = require('../../../utils/logger');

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

async function create(req, res) {
  try {
    const { errors, normalizedInput } = validateCreateShipmentInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await createShipmentService(normalizedInput, req.user?.userId);
    logger.logShipment('CREATED', req.user?.userId, result.shipment.shipmentId);
    return res.status(201).json({
      success: true,
      message: 'Shipment created successfully',
      data: result.shipment,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAll(req, res) {
  try {
    const { errors, normalizedInput } = validateShipmentQueryInput(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await listShipments(normalizedInput);
    return res.status(200).json({
      success: true,
      message: 'Shipments fetched successfully',
      data: result.shipments,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getById(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

<<<<<<< HEAD
    const result = await getShipmentByBusinessKey(shipmentId);
=======
    const expand = req.query.expand ? req.query.expand.split(',') : [];
    const result = await getShipmentByBusinessKey(shipmentId, { expand });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    return res.status(200).json({
      success: true,
      message: 'Shipment fetched successfully',
      data: result.shipment,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function update(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    const { errors, normalizedInput } = validateUpdateShipmentInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await updateShipmentService(shipmentId, normalizedInput, req.user?.userId);
    const statusDetails = normalizedInput.currentStatus ? `status: ${normalizedInput.currentStatus}` : '';
    logger.logShipment('UPDATED', req.user?.userId, result.shipment.shipmentId, statusDetails);
    return res.status(200).json({
      success: true,
      message: 'Shipment updated successfully',
      data: result.shipment,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function remove(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    await deleteShipmentService(shipmentId, req.user?.userId);
    return res.status(200).json({
      success: true,
      message: 'Shipment deleted successfully',
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function bulkUpdateStatus(req, res) {
  try {
    const { errors, normalizedInput } = validateBulkStatusUpdateInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await bulkUpdateShipmentStatus(normalizedInput, req.user?.userId);
    return res.status(200).json({
      success: true,
      message: 'Shipment statuses updated successfully',
      data: result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function bulkArchive(req, res) {
  try {
    const { errors, normalizedInput } = validateBulkShipmentSelectionInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await bulkArchiveShipments(normalizedInput, req.user?.userId);
    return res.status(200).json({
      success: true,
      message: 'Shipments archived successfully',
      data: result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function bulkDelete(req, res) {
  try {
    const { errors, normalizedInput } = validateBulkShipmentSelectionInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await bulkDeleteShipments(normalizedInput, req.user?.userId);
    return res.status(200).json({
      success: true,
      message: 'Shipments deleted successfully',
      data: result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function bulkAssign(req, res) {
  try {
    const { errors, normalizedInput } = validateBulkWarehouseAssignmentInput(req.body);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await bulkAssignWarehouse(normalizedInput, req.user?.userId);
    return res.status(200).json({
      success: true,
      message: 'Warehouses assigned successfully',
      data: result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function archive(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    const result = await archiveShipmentByBusinessKey(shipmentId, req.user?.userId);
    logger.logShipment('ARCHIVED', req.user?.userId, shipmentId);
    return res.status(200).json({
      success: true,
      message: 'Shipment archived successfully',
      data: result,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function restore(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    const result = await restoreShipmentByBusinessKey(shipmentId, req.user?.userId);
    logger.logShipment('RESTORED', req.user?.userId, shipmentId);
    return res.status(200).json({
      success: true,
      message: 'Shipment restored successfully',
      data: result.shipment,
      restoredTransfers: result.restoredTransfers,
      restoredDelays: result.restoredDelays,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getAllArchived(req, res) {
  try {
    const { errors, normalizedInput } = validateShipmentQueryInput(req.query);
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }

    const result = await listArchivedShipments(normalizedInput);
    return res.status(200).json({
      success: true,
      message: 'Archived shipments fetched successfully',
      data: result.shipments,
      meta: result.meta,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getArchivedById(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    const result = await getArchivedShipmentByBusinessKey(shipmentId);
    return res.status(200).json({
      success: true,
      message: 'Archived shipment fetched successfully',
      data: result.shipment,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

async function getTimeline(req, res) {
  try {
    const { isValid, shipmentId } = validateShipmentIdParam(req.params.id);
    if (!isValid) {
      return sendValidationError(res, ['shipmentId must be uppercase and contain only letters, numbers, and hyphens']);
    }

    const result = await getShipmentTimeline(shipmentId);
    return res.status(200).json({
      success: true,
      message: 'Shipment timeline fetched successfully',
      data: result.timeline,
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  bulkUpdateStatus,
  bulkArchive,
  bulkDelete,
  bulkAssign,
  archive,
  restore,
  getAllArchived,
  getArchivedById,
  getTimeline,
<<<<<<< HEAD
};
=======
};
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
