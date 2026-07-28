const DelayReport = require('../models/DelayReport');
const ShipmentRepository = require('../../shipments/repositories/shipment.repository');
const { ACTIVITY_TYPES, DELAY_CATEGORIES } = require('../../../constants/logistics.constants');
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

function normalizeDelayReport(document, { expandUsers = false, expandShipment = false } = {}) {
  if (!document) {
    return null;
  }
  const report = document.toObject ? document.toObject() : document;
  const result = {
    id: report._id?.toString?.() || report.id?.toString?.() || null,
    shipment: expandShipment && report.shipment && typeof report.shipment === 'object'
      ? {
          id: report.shipment._id?.toString?.(),
          shipmentId: report.shipment.shipmentId,
        }
      : report.shipment?._id?.toString?.() || report.shipment?.toString?.() || null,
    delayReason: report.delayReason,
    delayCategory: report.delayCategory,
    delayTimestamp: formatDate(report.delayTimestamp),
    reportedBy: formatUserRef(report.reportedBy, expandUsers),
    remarks: report.remarks,
    createdAt: formatDate(report.createdAt),
    updatedAt: formatDate(report.updatedAt),
    isArchived: report.isArchived || false,
    archivedAt: formatDate(report.archivedAt),
    archivedBy: formatUserRef(report.archivedBy, expandUsers),
  };
  if (report.shipmentId) {
    result.shipmentId = report.shipmentId;
  }
  return result;
}

function applyArchiveFilter(filter = {}, includeArchived = false) {
  if (includeArchived) {
    return filter;
  }
  return { ...filter, isArchived: { $ne: true } };
}

async function createDelayReport(input, actorId) {
  const shipmentId = String(input.shipmentId || '').trim().toUpperCase();
  const shipment = await ShipmentRepository.findShipmentByBusinessKey(shipmentId);
  if (!shipment) throw serviceError(404, 'Shipment not found');

  const delayReport = await DelayReport.create({
    shipment: shipment._id,
    delayReason: String(input.delayReason || '').trim(),
    delayCategory: input.delayCategory,
    delayTimestamp: input.delayTimestamp || new Date(),
    reportedBy: actorId,
    remarks: String(input.remarks || '').trim(),
  });

  await logActivity(ACTIVITY_TYPES.DELAY_REPORT_ADDED, actorId, {
    entityType: 'DelayReport',
    entityId: delayReport._id,
    shipmentId: shipment.shipmentId,
    delayCategory: delayReport.delayCategory,
  });

  return normalizeDelayReport(delayReport, { expandUsers: false, expandShipment: false });
}

async function listDelayReports(input = {}) {
  const filter = input.archivedOnly ? { isArchived: true } : applyArchiveFilter({}, input.includeArchived);

  if (input.shipmentId) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      String(input.shipmentId).trim().toUpperCase(),
      { includeArchived: input.includeArchived },
    );
    if (!shipment) {
      return { delayReports: [], meta: { page: input.page || 1, limit: input.limit || 20, totalItems: 0, totalPages: 0 } };
    }
    filter.shipment = shipment._id;
  }

  if (input.delayCategory && Object.values(DELAY_CATEGORIES).includes(input.delayCategory)) {
    filter.delayCategory = input.delayCategory;
  }

  const sortBy = input.sortBy || 'delayTimestamp';
  const sortOrder = input.sortOrder === 'asc' ? 1 : -1;
  const page = Math.max(Number.parseInt(input.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(input.limit, 10) || 20, 1), 200);
  const skip = (page - 1) * limit;

  let query = DelayReport.find(filter);
  query = query.populate('reportedBy', 'fullName').populate('archivedBy', 'fullName').populate('shipment', 'shipmentId');
  query = query.sort({ [sortBy]: sortOrder });
  query = query.skip(skip).limit(limit);

  const [totalItems, reports] = await Promise.all([
    DelayReport.countDocuments(filter),
    query.lean().exec(),
  ]);

  return {
    delayReports: reports.map((r) => normalizeDelayReport(r, { expandUsers: true, expandShipment: true })),
    meta: {
      page,
      limit,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / limit),
    },
  };
}

async function listArchivedDelayReports(input = {}) {
  return listDelayReports({ ...input, archivedOnly: true, includeArchived: true });
}

async function getDelayReportById(reportId, options = {}) {
  const filter = applyArchiveFilter({ _id: reportId }, options.includeArchived);
  let query = DelayReport.findOne(filter);
  query = query.populate('reportedBy', 'fullName').populate('archivedBy', 'fullName').populate('shipment', 'shipmentId');

  const report = await query.exec();
  if (!report) {
    throw serviceError(404, 'Delay report not found');
  }
  return normalizeDelayReport(report, { expandUsers: true, expandShipment: true });
}

async function getArchivedDelayReportById(reportId) {
  const report = await DelayReport.findOne({ _id: reportId, isArchived: true })
    .populate('reportedBy', 'fullName')
    .populate('archivedBy', 'fullName')
    .populate('shipment', 'shipmentId')
    .exec();

  if (!report) {
    throw serviceError(404, 'Archived delay report not found');
  }
  return normalizeDelayReport(report, { expandUsers: true, expandShipment: true });
}

async function archiveDelayReport(reportId, actorId) {
  const report = await DelayReport.findOne({ _id: reportId, isArchived: { $ne: true } });
  if (!report) {
    throw serviceError(404, 'Delay report not found or already archived');
  }

  report.isArchived = true;
  report.archivedAt = new Date();
  report.archivedBy = actorId;
  const archived = await report.save();

  let shipmentId = null;
  if (archived.shipment) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      archived.shipment.toString(),
      { includeArchived: true },
    );
    shipmentId = shipment?.shipmentId || null;
  }

  await logActivity(ACTIVITY_TYPES.DELAY_REPORT_ARCHIVED, actorId, {
    entityType: 'DelayReport',
    entityId: archived._id,
    shipmentId,
    delayCategory: archived.delayCategory,
  });

  return normalizeDelayReport(archived, { expandUsers: true, expandShipment: true });
}

async function restoreDelayReport(reportId, actorId) {
  const report = await DelayReport.findOne({ _id: reportId, isArchived: true });
  if (!report) {
    throw serviceError(404, 'Archived delay report not found');
  }

  report.isArchived = false;
  report.archivedAt = null;
  report.archivedBy = null;
  const restored = await report.save();

  let shipmentId = null;
  if (restored.shipment) {
    const shipment = await ShipmentRepository.findShipmentByBusinessKey(
      restored.shipment.toString(),
      { includeArchived: true },
    );
    shipmentId = shipment?.shipmentId || null;
  }

  await logActivity(ACTIVITY_TYPES.DELAY_REPORT_RESTORED, actorId, {
    entityType: 'DelayReport',
    entityId: restored._id,
    shipmentId,
    delayCategory: restored.delayCategory,
  });

  return normalizeDelayReport(restored, { expandUsers: true, expandShipment: true });
}

module.exports = {
  createDelayReport,
  listDelayReports,
  listArchivedDelayReports,
  getDelayReportById,
  getArchivedDelayReportById,
  archiveDelayReport,
  restoreDelayReport,
  normalizeDelayReport,
};
