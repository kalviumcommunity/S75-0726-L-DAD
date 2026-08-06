const { SHIPMENT_STATUSES, ACTIVITY_TYPES } = require('../../../constants/logistics.constants');
const ShipmentRepository = require('../repositories/shipment.repository');
const { logActivity } = require('../../activity-log/services/activity-log.service');
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const DelayReport = require('../../delay-reports/models/DelayReport');
const AuditLog = require('../../activity-log/models/AuditLog');

const SHIPMENT_STATUS_FLOW = Object.freeze({
  [SHIPMENT_STATUSES.DISPATCHED]: [SHIPMENT_STATUSES.IN_TRANSIT, SHIPMENT_STATUSES.AT_WAREHOUSE, SHIPMENT_STATUSES.DELAYED, SHIPMENT_STATUSES.DELIVERED],
  [SHIPMENT_STATUSES.IN_TRANSIT]: [SHIPMENT_STATUSES.AT_WAREHOUSE, SHIPMENT_STATUSES.DELAYED, SHIPMENT_STATUSES.DELIVERED],
  [SHIPMENT_STATUSES.AT_WAREHOUSE]: [SHIPMENT_STATUSES.IN_TRANSIT, SHIPMENT_STATUSES.DELAYED, SHIPMENT_STATUSES.DELIVERED],
  [SHIPMENT_STATUSES.DELAYED]: [SHIPMENT_STATUSES.IN_TRANSIT, SHIPMENT_STATUSES.AT_WAREHOUSE, SHIPMENT_STATUSES.DELIVERED],
  [SHIPMENT_STATUSES.DELIVERED]: [],
});

<<<<<<< HEAD
const SHIPMENT_POPULATE = true;
=======

>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

function createServiceError(statusCode, message, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (details) {
    error.details = details;
  }
  return error;
}

function formatDate(value) {
  if (value == null || value === '') {
    return value == null ? null : value;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? value : parsedDate.toISOString();
}

function formatUserRef(value, expandUser = false) {
  if (value == null) {
    return null;
  }

  const userData = value.toObject ? value.toObject() : value;
  const userId = userData._id?.toString?.() || userData.id?.toString?.() || String(userData);

  if (!expandUser) {
    return userId;
  }

  return {
    id: userId,
    fullName: userData.fullName || null,
  };
}

function normalizeShipment(document, { expandUsers = false } = {}) {
  if (!document) {
    return null;
  }

  const shipment = document.toObject ? document.toObject() : document;
  return {
    id: shipment._id?.toString?.() || shipment.id?.toString?.() || null,
    shipmentId: shipment.shipmentId,
    origin: shipment.origin,
    destination: shipment.destination,
    currentStatus: shipment.currentStatus,
    dispatchDate: formatDate(shipment.dispatchDate),
    expectedDeliveryDate: formatDate(shipment.expectedDeliveryDate),
    actualDeliveryDate: formatDate(shipment.actualDeliveryDate),
    currentLocation: shipment.currentLocation,
    assignedWarehouse: shipment.assignedWarehouse || null,
    createdBy: formatUserRef(shipment.createdBy, expandUsers),
    updatedBy: formatUserRef(shipment.updatedBy, expandUsers),
    createdAt: formatDate(shipment.createdAt),
    updatedAt: formatDate(shipment.updatedAt),
    isArchived: shipment.isArchived || false,
    archivedAt: formatDate(shipment.archivedAt),
    archivedBy: formatUserRef(shipment.archivedBy, expandUsers),
    isDeleted: shipment.isDeleted || false,
    deletedAt: formatDate(shipment.deletedAt),
    deletedBy: formatUserRef(shipment.deletedBy, expandUsers),
  };
}

function buildMongoValidationDetails(error) {
  return Object.values(error.errors || {}).map((entry) => entry.message).filter(Boolean);
}

function validateStatusTransition(existingStatus, nextStatus) {
  if (!nextStatus || nextStatus === existingStatus) {
    return;
  }

  const allowedStatuses = SHIPMENT_STATUS_FLOW[existingStatus] || [];
  if (!allowedStatuses.includes(nextStatus)) {
    throw createServiceError(
      422,
      `Invalid shipment status transition from ${existingStatus} to ${nextStatus}`,
    );
  }
}

function ensureDeliveredDateRules(shipment) {
  if (shipment.currentStatus === SHIPMENT_STATUSES.DELIVERED && !shipment.actualDeliveryDate) {
    throw createServiceError(422, 'actualDeliveryDate is required when currentStatus is Delivered');
  }
}

function applyShipmentUpdate(shipment, updates) {
  Object.entries(updates).forEach(([key, value]) => {
    shipment[key] = value;
  });
}

function buildShipmentFilter(input) {
  const filter = {};

  if (input.status) {
    filter.currentStatus = input.status;
  }

  const allowedDateFields = ['dispatchDate', 'expectedDeliveryDate', 'actualDeliveryDate'];
  const dateField = allowedDateFields.includes(input.dateField) ? input.dateField : 'dispatchDate';

  if (input.fromDate || input.toDate) {
    filter[dateField] = {};
    if (input.fromDate) {
      filter[dateField].$gte = new Date(input.fromDate);
    }
    if (input.toDate) {
      filter[dateField].$lte = new Date(input.toDate);
    }
  }

  if (input.search) {
    filter.$text = { $search: input.search };
  }

  return filter;
}

function buildSortObject(sortBy, sortOrder) {
  return { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
}

function ensureBulkSelectionFound(shipments, shipmentIds) {
  const shipmentMap = new Map(shipments.map((shipment) => [shipment.shipmentId, shipment]));
  const missingShipmentIds = shipmentIds.filter((shipmentId) => !shipmentMap.has(shipmentId));

  if (missingShipmentIds.length > 0) {
    throw createServiceError(
      404,
      'Some selected shipments could not be found',
      missingShipmentIds.map((shipmentId) => `Shipment ${shipmentId} was not found`),
    );
  }

  return shipmentIds.map((shipmentId) => shipmentMap.get(shipmentId));
}

async function getShipmentsForBulkValidation(shipmentIds) {
  const shipments = await ShipmentRepository.findShipmentsByBusinessKeys(shipmentIds, {
    includeArchived: true,
    includeDeleted: true,
  });

  return ensureBulkSelectionFound(shipments, shipmentIds);
}

function throwIfBulkValidationFails(validationErrors) {
  if (validationErrors.length > 0) {
    throw createServiceError(422, 'Bulk shipment validation failed', validationErrors);
  }
}

async function recordBulkShipmentActivity(action, actorId, shipments, metadataBuilder) {
  await Promise.all(
    shipments.map((shipment) => logActivity(action, actorId, {
      entityType: 'Shipment',
      entityId: shipment._id,
      shipmentId: shipment.shipmentId,
      ...(metadataBuilder ? metadataBuilder(shipment) : {}),
    })),
  );
}

async function createShipment(input, actorId) {
  try {
    const shipment = await ShipmentRepository.createShipment({
      ...input,
      createdBy: actorId,
      updatedBy: actorId,
    });

    // Log shipment created activity
    await logActivity(ACTIVITY_TYPES.SHIPMENT_CREATED, actorId, {
      entityType: 'Shipment',
      entityId: shipment._id,
      shipmentId: shipment.shipmentId,
      currentStatus: shipment.currentStatus,
    });

    return {
      shipment: normalizeShipment(shipment, { expandUsers: false }),
    };
  } catch (error) {
    if (error?.code === 11000) {
      throw createServiceError(409, 'A shipment with this shipmentId already exists');
    }

    if (error?.name === 'ValidationError') {
      throw createServiceError(422, 'Shipment validation failed', buildMongoValidationDetails(error));
    }

    throw error;
  }
}

<<<<<<< HEAD
async function getShipmentByBusinessKey(shipmentId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, { populate: SHIPMENT_POPULATE });
=======
async function getShipmentByBusinessKey(shipmentId, { expand = [] } = {}) {
  const expandUsers = expand.includes('user');
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, { populate: expandUsers });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  return {
<<<<<<< HEAD
    shipment: normalizeShipment(shipment, { expandUsers: true }),
=======
    shipment: normalizeShipment(shipment, { expandUsers }),
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  };
}

async function listShipments(input) {
<<<<<<< HEAD
=======
  const expandUsers = input.expand?.includes('user');
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  const filter = buildShipmentFilter(input);
  const sort = buildSortObject(input.sortBy, input.sortOrder);
  const skip = (input.page - 1) * input.limit;

  const [totalItems, shipments] = await Promise.all([
    ShipmentRepository.countShipments(filter),
    ShipmentRepository.listShipments(filter, {
<<<<<<< HEAD
      populate: SHIPMENT_POPULATE,
=======
      populate: expandUsers,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
      sort,
      skip,
      limit: input.limit,
    }),
  ]);

  return {
<<<<<<< HEAD
    shipments: shipments.map((shipment) => normalizeShipment(shipment, { expandUsers: true })),
=======
    shipments: shipments.map((shipment) => normalizeShipment(shipment, { expandUsers })),
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    meta: {
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / input.limit),
    },
  };
}

async function updateShipment(shipmentId, input, actorId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId);

  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  if (input.currentStatus && input.currentStatus !== shipment.currentStatus) {
    validateStatusTransition(shipment.currentStatus, input.currentStatus);
  }

  if (input.actualDeliveryDate != null && input.actualDeliveryDate !== '' && input.currentStatus !== SHIPMENT_STATUSES.DELIVERED && shipment.currentStatus !== SHIPMENT_STATUSES.DELIVERED) {
    throw createServiceError(422, 'actualDeliveryDate can only be set when the shipment is Delivered');
  }

  applyShipmentUpdate(shipment, input);
  shipment.updatedBy = actorId;

  ensureDeliveredDateRules(shipment);

  try {
    await ShipmentRepository.saveShipment(shipment);
  } catch (error) {
    if (error?.code === 11000) {
      throw createServiceError(409, 'A shipment with this shipmentId already exists');
    }

    if (error?.name === 'ValidationError') {
      throw createServiceError(422, 'Shipment validation failed', buildMongoValidationDetails(error));
    }

    throw error;
  }

  const updatedShipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, { populate: SHIPMENT_POPULATE });

  // Log shipment updated activity
  await logActivity(ACTIVITY_TYPES.SHIPMENT_UPDATED, actorId, {
    entityType: 'Shipment',
    entityId: updatedShipment._id,
    shipmentId: updatedShipment.shipmentId,
    updatedFields: Object.keys(input),
    currentStatus: updatedShipment.currentStatus,
  });

  return {
    shipment: normalizeShipment(updatedShipment, { expandUsers: false }),
  };
}

async function deleteShipment(shipmentId, actorId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, {
    includeArchived: true,
    includeDeleted: true,
  });

  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  if (shipment.isDeleted) {
    throw createServiceError(409, 'Shipment is already deleted');
  }

  const [deletedShipment, dependencyResult] = await Promise.all([
    ShipmentRepository.softDeleteShipment(shipment, actorId),
    ShipmentRepository.archiveShipmentDependencies(shipment._id, actorId),
  ]);

  await logActivity(ACTIVITY_TYPES.SHIPMENT_DELETED, actorId, {
    entityType: 'Shipment',
    entityId: deletedShipment._id,
    shipmentId: deletedShipment.shipmentId,
    archivedTransfers: dependencyResult.archivedTransfers,
    archivedDelays: dependencyResult.archivedDelays,
  });

  return {
    shipmentId,
    deletedTransfers: dependencyResult.archivedTransfers,
    deletedDelays: dependencyResult.archivedDelays,
  };
}

async function archiveShipmentByBusinessKey(shipmentId, actorId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, {
    includeArchived: true,
    includeDeleted: true,
  });

  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  if (shipment.isDeleted) {
    throw createServiceError(409, 'Shipment is deleted and cannot be archived');
  }

  if (shipment.isArchived) {
    throw createServiceError(409, 'Shipment is already archived');
  }

  const [archivedShipment, dependencyResult] = await Promise.all([
    ShipmentRepository.archiveShipment(shipment, actorId),
    ShipmentRepository.archiveShipmentDependencies(shipment._id, actorId),
  ]);

  await logActivity(ACTIVITY_TYPES.SHIPMENT_ARCHIVED, actorId, {
    entityType: 'Shipment',
    entityId: archivedShipment._id,
    shipmentId: archivedShipment.shipmentId,
    archivedTransfers: dependencyResult.archivedTransfers,
    archivedDelays: dependencyResult.archivedDelays,
  });

  return {
    shipmentId,
    archivedTransfers: dependencyResult.archivedTransfers,
    archivedDelays: dependencyResult.archivedDelays,
  };
}

async function restoreShipmentByBusinessKey(shipmentId, actorId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, {
    includeArchived: true,
    includeDeleted: true,
  });

  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  if (!shipment.isArchived) {
    throw createServiceError(409, 'Shipment is not archived');
  }

  if (shipment.isDeleted) {
    throw createServiceError(409, 'Deleted shipments cannot be restored from archive');
  }

  const [restoredShipment, dependencyResult] = await Promise.all([
    ShipmentRepository.restoreShipment(shipment, actorId),
    ShipmentRepository.restoreShipmentDependencies(shipment._id, actorId),
  ]);

  await logActivity(ACTIVITY_TYPES.SHIPMENT_RESTORED, actorId, {
    entityType: 'Shipment',
    entityId: restoredShipment._id,
    shipmentId: restoredShipment.shipmentId,
    restoredTransfers: dependencyResult.restoredTransfers,
    restoredDelays: dependencyResult.restoredDelays,
  });

  return {
    shipment: normalizeShipment(restoredShipment, { expandUsers: false }),
    restoredTransfers: dependencyResult.restoredTransfers,
    restoredDelays: dependencyResult.restoredDelays,
  };
}

async function listArchivedShipments(input) {
  const archivedFilter = { ...buildShipmentFilter(input), isArchived: true };
  const sort = buildSortObject(input.sortBy || 'archivedAt', input.sortOrder || 'desc');
  const skip = (input.page - 1) * input.limit;

  const [totalItems, shipments] = await Promise.all([
    ShipmentRepository.countShipments(archivedFilter, { includeArchived: true }),
    ShipmentRepository.listShipments(archivedFilter, {
      populate: SHIPMENT_POPULATE,
      populateArchivedBy: true,
      sort,
      skip,
      limit: input.limit,
      includeArchived: true,
    }),
  ]);

  return {
    shipments: shipments.map((shipment) => normalizeShipment(shipment, { expandUsers: true })),
    meta: {
      page: input.page,
      limit: input.limit,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / input.limit),
    },
  };
}

async function getArchivedShipmentByBusinessKey(shipmentId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId, {
    populate: SHIPMENT_POPULATE,
    populateArchivedBy: true,
    includeArchived: true,
  });

  if (!shipment || !shipment.isArchived) {
    throw createServiceError(404, 'Archived shipment not found');
  }

  return {
    shipment: normalizeShipment(shipment, { expandUsers: true }),
  };
}

async function getShipmentTimeline(shipmentId) {
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId);
  if (!shipment) {
    throw createServiceError(404, 'Shipment not found');
  }

  const [transfers, delays, activities] = await Promise.all([
    WarehouseTransfer.find({ shipment: shipment._id, isArchived: { $ne: true } }).sort({ transferTimestamp: 1 }).lean(),
    DelayReport.find({ shipment: shipment._id, isArchived: { $ne: true } }).sort({ delayTimestamp: 1 }).lean(),
    AuditLog.find({ 'metadata.shipmentId': shipmentId }).sort({ createdAt: 1 }).lean(),
  ]);

  const timeline = [];

  // Add shipment creation event
  timeline.push({
    type: 'Shipment',
    event: 'Created',
    timestamp: shipment.createdAt,
    details: {
      origin: shipment.origin,
      destination: shipment.destination,
    },
  });

  // Add warehouse transfer events
  transfers.forEach((transfer) => {
    timeline.push({
      type: 'Transfer',
      event: 'Warehouse Transfer',
      timestamp: transfer.transferTimestamp,
      details: {
        fromWarehouse: transfer.fromWarehouse,
        toWarehouse: transfer.toWarehouse,
        remarks: transfer.remarks,
      },
    });
  });

  // Add delay report events
  delays.forEach((delay) => {
    timeline.push({
      type: 'Delay',
      event: delay.delayCategory,
      timestamp: delay.delayTimestamp,
      details: {
        reason: delay.delayReason,
        remarks: delay.remarks,
      },
    });
  });

  // Add shipment status update events from activity log
  activities.forEach((activity) => {
    if (activity.action === ACTIVITY_TYPES.SHIPMENT_UPDATED && activity.metadata.currentStatus) {
      timeline.push({
        type: 'Status',
        event: activity.metadata.currentStatus,
        timestamp: activity.createdAt,
        details: {
          updatedFields: activity.metadata.updatedFields,
        },
      });
    }
  });

  // Sort all events by timestamp
  timeline.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  return {
    timeline,
  };
}

async function bulkUpdateShipmentStatus(input, actorId) {
  const shipments = await getShipmentsForBulkValidation(input.shipmentIds);
  const validationErrors = [];

  shipments.forEach((shipment) => {
    if (shipment.isDeleted) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is deleted and cannot be updated`);
      return;
    }

    if (shipment.isArchived) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is archived and cannot be updated`);
      return;
    }

    try {
      validateStatusTransition(shipment.currentStatus, input.currentStatus);
    } catch (error) {
      validationErrors.push(`Shipment ${shipment.shipmentId}: ${error.message}`);
    }
  });

  throwIfBulkValidationFails(validationErrors);

  const update = {
    currentStatus: input.currentStatus,
    updatedBy: actorId,
    updatedAt: new Date(),
  };

  if (input.currentStatus === SHIPMENT_STATUSES.DELIVERED) {
    update.actualDeliveryDate = new Date(input.actualDeliveryDate);
  }

  await ShipmentRepository.bulkWriteShipments(
    shipments.map((shipment) => ({
      updateOne: {
        filter: { _id: shipment._id },
        update: { $set: update },
      },
    })),
  );

  await recordBulkShipmentActivity(ACTIVITY_TYPES.SHIPMENT_UPDATED, actorId, shipments, () => ({
    updatedFields: ['currentStatus', ...(input.currentStatus === SHIPMENT_STATUSES.DELIVERED ? ['actualDeliveryDate'] : [])],
    currentStatus: input.currentStatus,
    bulkAction: 'status-update',
  }));

  return {
    processedCount: shipments.length,
    shipmentIds: shipments.map((shipment) => shipment.shipmentId),
    currentStatus: input.currentStatus,
    actualDeliveryDate: input.currentStatus === SHIPMENT_STATUSES.DELIVERED ? formatDate(input.actualDeliveryDate) : null,
  };
}

async function bulkArchiveShipments(input, actorId) {
  const shipments = await getShipmentsForBulkValidation(input.shipmentIds);
  const validationErrors = [];

  shipments.forEach((shipment) => {
    if (shipment.isDeleted) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is deleted and cannot be archived`);
    } else if (shipment.isArchived) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is already archived`);
    }
  });

  throwIfBulkValidationFails(validationErrors);

  const archivedAt = new Date();

  await ShipmentRepository.bulkWriteShipments(
    shipments.map((shipment) => ({
      updateOne: {
        filter: { _id: shipment._id },
        update: {
          $set: {
            isArchived: true,
            archivedAt,
            archivedBy: actorId,
            updatedBy: actorId,
            updatedAt: archivedAt,
          },
        },
      },
    })),
  );

  const dependencyResult = await ShipmentRepository.archiveShipmentDependenciesMany(
    shipments.map((shipment) => shipment._id),
    actorId,
  );

  await recordBulkShipmentActivity(ACTIVITY_TYPES.SHIPMENT_ARCHIVED, actorId, shipments, () => ({
    bulkAction: 'archive',
  }));

  return {
    processedCount: shipments.length,
    shipmentIds: shipments.map((shipment) => shipment.shipmentId),
    archivedTransfers: dependencyResult.archivedTransfers,
    archivedDelays: dependencyResult.archivedDelays,
  };
}

async function bulkDeleteShipments(input, actorId) {
  const shipments = await getShipmentsForBulkValidation(input.shipmentIds);
  const validationErrors = [];

  shipments.forEach((shipment) => {
    if (shipment.isDeleted) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is already deleted`);
    }
  });

  throwIfBulkValidationFails(validationErrors);

  const deletedAt = new Date();

  await ShipmentRepository.bulkWriteShipments(
    shipments.map((shipment) => ({
      updateOne: {
        filter: { _id: shipment._id },
        update: {
          $set: {
            isDeleted: true,
            deletedAt,
            deletedBy: actorId,
            updatedBy: actorId,
            updatedAt: deletedAt,
          },
        },
      },
    })),
  );

  const dependencyResult = await ShipmentRepository.archiveShipmentDependenciesMany(
    shipments.map((shipment) => shipment._id),
    actorId,
  );

  await recordBulkShipmentActivity(ACTIVITY_TYPES.SHIPMENT_DELETED, actorId, shipments, () => ({
    bulkAction: 'soft-delete',
  }));

  return {
    processedCount: shipments.length,
    shipmentIds: shipments.map((shipment) => shipment.shipmentId),
    archivedTransfers: dependencyResult.archivedTransfers,
    archivedDelays: dependencyResult.archivedDelays,
  };
}

async function bulkAssignWarehouse(input, actorId) {
  const shipments = await getShipmentsForBulkValidation(input.shipmentIds);
  const validationErrors = [];
  const requestedWarehouse = input.assignedWarehouse.trim().toLowerCase();

  shipments.forEach((shipment) => {
    if (shipment.isDeleted) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is deleted and cannot be reassigned`);
      return;
    }

    if (shipment.isArchived) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is archived and cannot be reassigned`);
      return;
    }

    if (shipment.currentStatus === SHIPMENT_STATUSES.DELIVERED) {
      validationErrors.push(`Shipment ${shipment.shipmentId} has been delivered and cannot be reassigned`);
      return;
    }

    if (String(shipment.assignedWarehouse || '').trim().toLowerCase() === requestedWarehouse) {
      validationErrors.push(`Shipment ${shipment.shipmentId} is already assigned to ${input.assignedWarehouse}`);
    }
  });

  throwIfBulkValidationFails(validationErrors);

  const updatedAt = new Date();

  await ShipmentRepository.bulkWriteShipments(
    shipments.map((shipment) => ({
      updateOne: {
        filter: { _id: shipment._id },
        update: {
          $set: {
            assignedWarehouse: input.assignedWarehouse,
            updatedBy: actorId,
            updatedAt,
          },
        },
      },
    })),
  );

  await recordBulkShipmentActivity(ACTIVITY_TYPES.SHIPMENT_UPDATED, actorId, shipments, () => ({
    updatedFields: ['assignedWarehouse'],
    assignedWarehouse: input.assignedWarehouse,
    bulkAction: 'warehouse-assignment',
  }));

  return {
    processedCount: shipments.length,
    shipmentIds: shipments.map((shipment) => shipment.shipmentId),
    assignedWarehouse: input.assignedWarehouse,
  };
}

module.exports = {
  createShipment,
  getShipmentByBusinessKey,
  listShipments,
  updateShipment,
  deleteShipment,
  bulkUpdateShipmentStatus,
  bulkArchiveShipments,
  bulkDeleteShipments,
  bulkAssignWarehouse,
  archiveShipmentByBusinessKey,
  restoreShipmentByBusinessKey,
  listArchivedShipments,
  getArchivedShipmentByBusinessKey,
  getShipmentTimeline,
  normalizeShipment,
  validateStatusTransition,
<<<<<<< HEAD
};
=======
};
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
