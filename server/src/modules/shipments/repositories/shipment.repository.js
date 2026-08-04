const Shipment = require('../models/Shipment');
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const DelayReport = require('../../delay-reports/models/DelayReport');

function applyVisibilityFilter(filter = {}, options = {}) {
  const effectiveFilter = { ...filter };

  if (!options.includeArchived) {
    effectiveFilter.isArchived = { $ne: true };
  }

  if (!options.includeDeleted) {
    effectiveFilter.isDeleted = { $ne: true };
  }

  return effectiveFilter;
}

async function createShipment(data) {
  return Shipment.create(data);
}

async function findShipmentByBusinessKey(shipmentId, options = {}) {
  const filter = applyVisibilityFilter({ shipmentId }, options);
  let query = Shipment.findOne(filter);

  if (options.populate) {
    query = query
      .populate('createdBy', 'fullName')
      .populate('updatedBy', 'fullName');
  }

  if (options.populateArchivedBy) {
    query = query.populate('archivedBy', 'fullName');
  }

  return query.exec();
}

async function findShipmentsByBusinessKeys(shipmentIds, options = {}) {
  const filter = applyVisibilityFilter({ shipmentId: { $in: shipmentIds } }, options);
  let query = Shipment.find(filter);

  if (options.populate) {
    query = query
      .populate('createdBy', 'fullName')
      .populate('updatedBy', 'fullName');
  }

  if (options.populateArchivedBy) {
    query = query.populate('archivedBy', 'fullName');
  }

  if (options.populateDeletedBy) {
    query = query.populate('deletedBy', 'fullName');
  }

  return query.exec();
}

async function listShipments(filter = {}, options = {}) {
  const effectiveFilter = applyVisibilityFilter(filter, options);
  let query = Shipment.find(effectiveFilter);

  if (options.populate) {
    query = query
      .populate('createdBy', 'fullName')
      .populate('updatedBy', 'fullName');
  }

  if (options.populateArchivedBy) {
    query = query.populate('archivedBy', 'fullName');
  }

  if (options.sort) {
    query.sort(options.sort);
  }

  if (Number.isInteger(options.skip) && options.skip > 0) {
    query.skip(options.skip);
  }

  if (Number.isInteger(options.limit) && options.limit > 0) {
    query.limit(options.limit);
  }

  return query.exec();
}

async function countShipments(filter = {}, options = {}) {
  const effectiveFilter = applyVisibilityFilter(filter, options);
  return Shipment.countDocuments(effectiveFilter);
}

async function countShipmentDependencies(shipmentObjectId, options = {}) {
  const transferFilter = { shipment: shipmentObjectId };
  const delayFilter = { shipment: shipmentObjectId };

  if (!options.includeArchived) {
    transferFilter.isArchived = { $ne: true };
    delayFilter.isArchived = { $ne: true };
  }

  const [transferCount, delayCount] = await Promise.all([
    WarehouseTransfer.countDocuments(transferFilter),
    DelayReport.countDocuments(delayFilter),
  ]);

  return {
    transferCount,
    delayCount,
    totalCount: transferCount + delayCount,
  };
}

async function saveShipment(document) {
  return document.save();
}

async function bulkWriteShipments(operations) {
  return Shipment.bulkWrite(operations);
}

async function archiveShipment(document, actorId) {
  document.isArchived = true;
  document.archivedAt = new Date();
  document.archivedBy = actorId;
  return document.save();
}

async function restoreShipment(document, actorId) {
  document.isArchived = false;
  document.archivedAt = null;
  document.archivedBy = null;
  document.updatedBy = actorId;
  return document.save();
}

async function softDeleteShipment(document, actorId) {
  document.isDeleted = true;
  document.deletedAt = new Date();
  document.deletedBy = actorId;
  document.updatedBy = actorId;
  return document.save();
}

async function archiveShipmentDependencies(shipmentObjectId, actorId) {
  const archiveUpdate = {
    isArchived: true,
    archivedAt: new Date(),
    archivedBy: actorId,
  };

  const [transferResult, delayResult] = await Promise.all([
    WarehouseTransfer.updateMany(
      { shipment: shipmentObjectId, isArchived: { $ne: true } },
      archiveUpdate,
    ),
    DelayReport.updateMany(
      { shipment: shipmentObjectId, isArchived: { $ne: true } },
      archiveUpdate,
    ),
  ]);

  return {
    archivedTransfers: transferResult.nModified || transferResult.modifiedCount || 0,
    archivedDelays: delayResult.nModified || delayResult.modifiedCount || 0,
  };
}

async function archiveShipmentDependenciesMany(shipmentObjectIds, actorId) {
  const archiveUpdate = {
    isArchived: true,
    archivedAt: new Date(),
    archivedBy: actorId,
  };

  const shipmentFilter = { $in: shipmentObjectIds };

  const [transferResult, delayResult] = await Promise.all([
    WarehouseTransfer.updateMany(
      { shipment: shipmentFilter, isArchived: { $ne: true } },
      archiveUpdate,
    ),
    DelayReport.updateMany(
      { shipment: shipmentFilter, isArchived: { $ne: true } },
      archiveUpdate,
    ),
  ]);

  return {
    archivedTransfers: transferResult.nModified || transferResult.modifiedCount || 0,
    archivedDelays: delayResult.nModified || delayResult.modifiedCount || 0,
  };
}

async function restoreShipmentDependencies(shipmentObjectId, actorId) {
  const restoreUpdate = {
    isArchived: false,
    archivedAt: null,
    archivedBy: null,
  };

  const [transferResult, delayResult] = await Promise.all([
    WarehouseTransfer.updateMany(
      { shipment: shipmentObjectId, isArchived: true },
      restoreUpdate,
    ),
    DelayReport.updateMany(
      { shipment: shipmentObjectId, isArchived: true },
      restoreUpdate,
    ),
  ]);

  return {
    restoredTransfers: transferResult.nModified || transferResult.modifiedCount || 0,
    restoredDelays: delayResult.nModified || delayResult.modifiedCount || 0,
  };
}

async function deleteShipment(document) {
  return document.deleteOne();
}

module.exports = {
  createShipment,
  findShipmentByBusinessKey,
  findShipmentsByBusinessKeys,
  listShipments,
  countShipments,
  countShipmentDependencies,
  saveShipment,
  bulkWriteShipments,
  archiveShipment,
  restoreShipment,
  softDeleteShipment,
  archiveShipmentDependencies,
  archiveShipmentDependenciesMany,
  restoreShipmentDependencies,
  deleteShipment,
  applyVisibilityFilter,
};
