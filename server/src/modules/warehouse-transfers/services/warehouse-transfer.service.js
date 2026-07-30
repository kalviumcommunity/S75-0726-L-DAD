const WarehouseTransfer = require('../models/WarehouseTransfer');
const ShipmentRepository = require('../../shipments/repositories/shipment.repository');
const { ACTIVITY_TYPES } = require('../../../constants/logistics.constants');
const { logActivity } = require('../../activity-log/services/activity-log.service');

function serviceError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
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

function normalizeTransfer(document, { expandUsers = false, expandShipment = false } = {}) {
  if (!document) {
    return null;
  }
  const transfer = document.toObject ? document.toObject() : document;
  const result = {
    id: transfer._id?.toString?.() || transfer.id?.toString?.() || null,
    shipment: expandShipment && transfer.shipment && typeof transfer.shipment === 'object'
      ? {
          id: transfer.shipment._id?.toString?.(),
          shipmentId: transfer.shipment.shipmentId,
        }
      : transfer.shipment?._id?.toString?.() || transfer.shipment?.toString?.() || null,
    fromWarehouse: transfer.fromWarehouse,
    toWarehouse: transfer.toWarehouse,
    transferTimestamp: formatDate(transfer.transferTimestamp),
    remarks: transfer.remarks,
    createdBy: formatUserRef(transfer.createdBy, expandUsers),
    createdAt: formatDate(transfer.createdAt),
    updatedAt: formatDate(transfer.updatedAt),
    isArchived: transfer.isArchived || false,
    archivedAt: formatDate(transfer.archivedAt),
    archivedBy: formatUserRef(transfer.archivedBy, expandUsers),
  };
  if (transfer.shipmentId) {
    result.shipmentId = transfer.shipmentId;
  }
  return result;
}

function applyArchiveFilter(filter = {}, includeArchived = false) {
  if (includeArchived) {
    return filter;
  }
  return { ...filter, isArchived: { $ne: true } };
}

function buildQueryOptions(options = {}) {
  const queryOptions = {};
  if (options.expandUsers || options.expandShipment) {
    queryOptions.populate = [];
    if (options.expandUsers) {
      queryOptions.populate.push({ path: 'createdBy', select: 'fullName' });
      queryOptions.populate.push({ path: 'archivedBy', select: 'fullName' });
    }
    if (options.expandShipment) {
      queryOptions.populate.push({ path: 'shipment', select: 'shipmentId' });
    }
  }
  return queryOptions;
}

async function createTransfer(input, actorId) {
  const shipmentId = String(input.shipmentId || '').trim().toUpperCase();
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId);
  if (!shipment) throw serviceError(404, 'Shipment not found');

  const transfer = await WarehouseTransfer.create({
    shipment: shipment._id,
    fromWarehouse: String(input.fromWarehouse || '').trim(),
    toWarehouse: String(input.toWarehouse || '').trim(),
    transferTimestamp: input.transferTimestamp || new Date(),
    remarks: String(input.remarks || '').trim(),
    createdBy: actorId,
  });

  await logActivity(ACTIVITY_TYPES.TRANSFER_ADDED, actorId, {
    entityType: 'WarehouseTransfer',
    entityId: transfer._id,
    shipmentId: shipment.shipmentId,
    fromWarehouse: transfer.fromWarehouse,
    toWarehouse: transfer.toWarehouse,
  });

  return normalizeTransfer(transfer, { expandUsers: false, expandShipment: false });
}

async function listTransfers(input = {}) {
  const filter = input.archivedOnly ? { isArchived: true } : applyArchiveFilter({}, input.includeArchived);

  if (input.shipmentId) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      String(input.shipmentId).trim().toUpperCase(),
      { includeArchived: input.includeArchived },
    );
    if (!shipment) {
      return { transfers: [], meta: { page: input.page || 1, limit: input.limit || 20, totalItems: 0, totalPages: 0 } };
    }
    filter.shipment = shipment._id;
  }

  const sortBy = input.sortBy || 'transferTimestamp';
  const sortOrder = input.sortOrder === 'asc' ? 1 : -1;
  const page = Math.max(Number.parseInt(input.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(input.limit, 10) || 20, 1), 200);
  const skip = (page - 1) * limit;

  let query = WarehouseTransfer.find(filter);
  query = query.populate('createdBy', 'fullName').populate('archivedBy', 'fullName').populate('shipment', 'shipmentId');
  query = query.sort({ [sortBy]: sortOrder });
  query = query.skip(skip).limit(limit);

  const [totalItems, transfers] = await Promise.all([
    WarehouseTransfer.countDocuments(filter),
    query.lean().exec(),
  ]);

  return {
    transfers: transfers.map((t) => normalizeTransfer(t, { expandUsers: true, expandShipment: true })),
    meta: {
      page,
      limit,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / limit),
    },
  };
}

async function listArchivedTransfers(input = {}) {
  return listTransfers({ ...input, includeArchived: true, archivedOnly: true });
}

async function getTransferById(transferId, options = {}) {
  const filter = applyArchiveFilter({ _id: transferId }, options.includeArchived);
  let query = WarehouseTransfer.findOne(filter);
  query = query.populate('createdBy', 'fullName').populate('archivedBy', 'fullName').populate('shipment', 'shipmentId');

  const transfer = await query.exec();
  if (!transfer) {
    throw serviceError(404, 'Warehouse transfer not found');
  }
  return normalizeTransfer(transfer, { expandUsers: true, expandShipment: true });
}

async function getArchivedTransferById(transferId) {
  const transfer = await WarehouseTransfer.findOne({ _id: transferId, isArchived: true })
    .populate('createdBy', 'fullName')
    .populate('archivedBy', 'fullName')
    .populate('shipment', 'shipmentId')
    .exec();

  if (!transfer) {
    throw serviceError(404, 'Archived warehouse transfer not found');
  }
  return normalizeTransfer(transfer, { expandUsers: true, expandShipment: true });
}

async function archiveTransfer(transferId, actorId) {
  const transfer = await WarehouseTransfer.findOne({ _id: transferId, isArchived: { $ne: true } });
  if (!transfer) {
    throw serviceError(404, 'Warehouse transfer not found or already archived');
  }

  transfer.isArchived = true;
  transfer.archivedAt = new Date();
  transfer.archivedBy = actorId;
  const archived = await transfer.save();

  let shipmentId = null;
  if (archived.shipment) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      archived.shipment.toString(),
      { includeArchived: true },
    );
    shipmentId = shipment?.shipmentId || null;
  }

  await logActivity(ACTIVITY_TYPES.TRANSFER_ARCHIVED, actorId, {
    entityType: 'WarehouseTransfer',
    entityId: archived._id,
    shipmentId,
  });

  return normalizeTransfer(archived, { expandUsers: true, expandShipment: true });
}

async function restoreTransfer(transferId, actorId) {
  const transfer = await WarehouseTransfer.findOne({ _id: transferId, isArchived: true });
  if (!transfer) {
    throw serviceError(404, 'Archived warehouse transfer not found');
  }

  transfer.isArchived = false;
  transfer.archivedAt = null;
  transfer.archivedBy = null;
  const restored = await transfer.save();

  let shipmentId = null;
  if (restored.shipment) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      restored.shipment.toString(),
      { includeArchived: true },
    );
    shipmentId = shipment?.shipmentId || null;
  }

  await logActivity(ACTIVITY_TYPES.TRANSFER_RESTORED, actorId, {
    entityType: 'WarehouseTransfer',
    entityId: restored._id,
    shipmentId,
  });

  return normalizeTransfer(restored, { expandUsers: true, expandShipment: true });
}

module.exports = {
  createTransfer,
  listTransfers,
  listArchivedTransfers,
  getTransferById,
  getArchivedTransferById,
  archiveTransfer,
  restoreTransfer,
  normalizeTransfer,
};
