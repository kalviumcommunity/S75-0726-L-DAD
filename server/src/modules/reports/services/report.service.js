const { Parser } = require('json2csv');
const Shipment = require('../../shipments/models/Shipment');
<<<<<<< HEAD
const DelayReport = require('../../delay-reports/models/DelayReport');
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const { SHIPMENT_STATUSES } = require('../../../constants/logistics.constants');

=======
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const DelayReport = require('../../delay-reports/models/DelayReport');
const { SHIPMENT_STATUSES } = require('../../../constants/logistics.constants');

const REPORT_TYPES = Object.freeze({
  SHIPMENTS: 'shipments',
  TRANSFERS: 'transfers',
  DELAYS: 'delays',
});

const DEFAULT_PREVIEW_LIMIT = 10;
const MAX_PREVIEW_LIMIT = 50;

>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
const SHIPMENT_EXPORT_FIELDS = [
  'shipmentId',
  'origin',
  'destination',
  'currentStatus',
<<<<<<< HEAD
  'dispatchDate',
  'expectedDeliveryDate',
  'actualDeliveryDate',
  'currentLocation',
=======
  'assignedWarehouse',
  'currentLocation',
  'dispatchDate',
  'expectedDeliveryDate',
  'actualDeliveryDate',
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  'createdAt',
  'updatedAt',
];

<<<<<<< HEAD
const DELAY_REPORT_EXPORT_FIELDS = [
  'shipmentId',
  'shipmentStatus',
  'delayReason',
  'delayCategory',
=======
const TRANSFER_EXPORT_FIELDS = [
  'shipmentId',
  'shipmentStatus',
  'fromWarehouse',
  'toWarehouse',
  'shipmentWarehouse',
  'transferTimestamp',
  'remarks',
  'createdAt',
];

const DELAY_REPORT_EXPORT_FIELDS = [
  'shipmentId',
  'shipmentStatus',
  'shipmentWarehouse',
  'delayCategory',
  'delayReason',
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  'delayTimestamp',
  'reportedBy',
  'remarks',
  'createdAt',
];

<<<<<<< HEAD
const WAREHOUSE_TRANSFER_EXPORT_FIELDS = [
  'shipmentId',
  'fromWarehouse',
  'toWarehouse',
  'transferTimestamp',
  'remarks',
  'createdAt',
];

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

<<<<<<< HEAD
function validateExportQuery(query = {}) {
  const errors = [];
  const normalizedInput = {};

  if (query.status) {
    const status = String(query.status).trim();
    if (!Object.values(SHIPMENT_STATUSES).includes(status)) {
      errors.push(`status must be one of: ${Object.values(SHIPMENT_STATUSES).join(', ')}`);
    } else {
      normalizedInput.status = status;
    }
  }

  if (query.startDate) {
    const startDate = new Date(query.startDate);
    if (Number.isNaN(startDate.getTime())) {
      errors.push('startDate must be a valid ISO date');
    } else {
      normalizedInput.startDate = startDate;
    }
  }

  if (query.endDate) {
    const endDate = new Date(query.endDate);
    if (Number.isNaN(endDate.getTime())) {
      errors.push('endDate must be a valid ISO date');
    } else {
      normalizedInput.endDate = endDate;
    }
  }

  if (normalizedInput.startDate && normalizedInput.endDate && normalizedInput.endDate < normalizedInput.startDate) {
    errors.push('endDate must be on or after startDate');
  }

  if (query.warehouse) {
    normalizedInput.warehouse = String(query.warehouse).trim();
  }

  return { errors, normalizedInput };
}

function buildShipmentExportFilter(input) {
  const filter = {};

  if (input.status) {
    filter.currentStatus = input.status;
  }

  if (input.startDate || input.endDate) {
    filter.dispatchDate = {};
    if (input.startDate) {
      filter.dispatchDate.$gte = input.startDate;
    }
    if (input.endDate) {
      filter.dispatchDate.$lte = input.endDate;
    }
  }

  if (input.warehouse) {
    filter.$or = [
      { origin: { $regex: input.warehouse, $options: 'i' } },
      { destination: { $regex: input.warehouse, $options: 'i' } },
      { currentLocation: { $regex: input.warehouse, $options: 'i' } },
    ];
  }

  return filter;
=======
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildWarehouseRegex(warehouse) {
  return new RegExp(escapeRegex(warehouse), 'i');
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
}

function normalizeDate(value) {
  if (!value) {
    return '';
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function formatUserReference(value) {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value.toObject) {
    return value.toObject()._id?.toString?.() || '';
  }

<<<<<<< HEAD
  return value._id?.toString?.() || '';
}

async function getShipmentsData(input) {
  const filter = { ...buildShipmentExportFilter(input), isArchived: { $ne: true } };
  const shipments = await Shipment.find(filter).lean();

  return shipments.map((shipment) => ({
    shipmentId: shipment.shipmentId || '',
    origin: shipment.origin || '',
    destination: shipment.destination || '',
    currentStatus: shipment.currentStatus || '',
    dispatchDate: normalizeDate(shipment.dispatchDate),
    expectedDeliveryDate: normalizeDate(shipment.expectedDeliveryDate),
    actualDeliveryDate: normalizeDate(shipment.actualDeliveryDate),
    currentLocation: shipment.currentLocation || '',
    createdAt: normalizeDate(shipment.createdAt),
    updatedAt: normalizeDate(shipment.updatedAt),
  }));
}

async function exportShipmentData(input) {
  const rows = await getShipmentsData(input);
  const parser = new Parser({ fields: SHIPMENT_EXPORT_FIELDS, withBOM: true });
  const csv = parser.parse(rows);

  return {
    csv,
    fileName: 'shipments-export.csv',
=======
  return value._id?.toString?.() || value.toString?.() || '';
}

function getShipmentWarehouse(shipment) {
  if (!shipment) {
    return '';
  }

  return shipment.assignedWarehouse || shipment.currentLocation || shipment.origin || shipment.destination || '';
}

function buildDateRange(fieldName, input) {
  if (!input.startDate && !input.endDate) {
    return {};
  }

  const range = {};
  if (input.startDate) {
    range.$gte = input.startDate;
  }
  if (input.endDate) {
    range.$lte = input.endDate;
  }

  return { [fieldName]: range };
}

function buildShipmentWarehouseConditions(warehouse) {
  const regex = buildWarehouseRegex(warehouse);
  return [
    { origin: regex },
    { destination: regex },
    { currentLocation: regex },
    { assignedWarehouse: regex },
  ];
}

function buildShipmentFilter(input, options = {}) {
  const filter = { isArchived: { $ne: true } };
  const {
    includeDate = true,
    dateField = 'dispatchDate',
    includeWarehouse = true,
    includeStatus = true,
  } = options;

  if (includeStatus && input.status) {
    filter.currentStatus = input.status;
  }

  if (includeDate) {
    Object.assign(filter, buildDateRange(dateField, input));
  }

  if (includeWarehouse && input.warehouse) {
    filter.$or = buildShipmentWarehouseConditions(input.warehouse);
  }

  return filter;
}

function normalizePagination(query = {}) {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || DEFAULT_PREVIEW_LIMIT, 1),
    MAX_PREVIEW_LIMIT,
  );

  return { page, limit };
}

function buildMeta(page, limit, totalItems) {
  return {
    page,
    limit,
    totalItems,
    totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / limit),
  };
}

function validateReportQuery(query = {}) {
  const errors = [];
  const normalizedInput = {};

  if (query.status) {
    const status = String(query.status).trim();
    if (!Object.values(SHIPMENT_STATUSES).includes(status)) {
      errors.push(`status must be one of: ${Object.values(SHIPMENT_STATUSES).join(', ')}`);
    } else {
      normalizedInput.status = status;
    }
  }

  if (query.startDate) {
    const startDate = new Date(query.startDate);
    if (Number.isNaN(startDate.getTime())) {
      errors.push('startDate must be a valid ISO date');
    } else {
      normalizedInput.startDate = startDate;
    }
  }

  if (query.endDate) {
    const rawEnd = String(query.endDate).trim();
    const endDate = new Date(rawEnd);
    if (Number.isNaN(endDate.getTime())) {
      errors.push('endDate must be a valid ISO date');
    } else {
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawEnd)) {
        endDate.setUTCHours(23, 59, 59, 999);
      }
      normalizedInput.endDate = endDate;
    }
  }

  if (
    normalizedInput.startDate
    && normalizedInput.endDate
    && normalizedInput.endDate < normalizedInput.startDate
  ) {
    errors.push('endDate must be on or after startDate');
  }

  if (query.warehouse) {
    const warehouse = String(query.warehouse).trim();
    if (warehouse.length < 1) {
      errors.push('warehouse cannot be empty');
    } else {
      normalizedInput.warehouse = warehouse;
    }
  }

  const { page, limit } = normalizePagination(query);
  normalizedInput.page = page;
  normalizedInput.limit = limit;

  return { errors, normalizedInput };
}

async function findShipmentIdsByFilter(filter) {
  const shipments = await Shipment.find(filter).select('_id').lean();
  return shipments.map((shipment) => shipment._id);
}

function createEmptyPaginatedResult(input) {
  return {
    rows: [],
    totalItems: 0,
    meta: buildMeta(input.page, input.limit, 0),
  };
}

function createCsvResult(type, rows, fields) {
  const parser = new Parser({ fields, withBOM: true });
  const csv = parser.parse(rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return {
    csv,
    fileName: `${type}-report-${dateStamp}.csv`,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    rowCount: rows.length,
  };
}

<<<<<<< HEAD
async function getDelayReportsData(input) {
  const shipmentFilter = { ...buildShipmentExportFilter(input), isArchived: { $ne: true } };
  const shipments = await Shipment.find(shipmentFilter).select('_id shipmentId currentStatus').lean();
  const shipmentIds = shipments.map((shipment) => shipment._id);

  const delayFilter = { isArchived: { $ne: true } };
  if (shipmentIds.length > 0) {
    delayFilter.shipment = { $in: shipmentIds };
  } else {
    delayFilter.shipment = null;
  }

  if (input.startDate || input.endDate) {
    delayFilter.delayTimestamp = {};
    if (input.startDate) {
      delayFilter.delayTimestamp.$gte = input.startDate;
    }
    if (input.endDate) {
      delayFilter.delayTimestamp.$lte = input.endDate;
    }
  }

  const reports = await DelayReport.find(delayFilter).populate('shipment', 'shipmentId currentStatus').lean();

  return reports.map((report) => ({
    shipmentId: report.shipment?.shipmentId || '',
    shipmentStatus: report.shipment?.currentStatus || '',
    delayReason: report.delayReason || '',
    delayCategory: report.delayCategory || '',
=======
async function fetchShipmentRows(input, options = {}) {
  const filter = buildShipmentFilter(input, {
    includeDate: true,
    dateField: 'dispatchDate',
    includeWarehouse: true,
    includeStatus: true,
  });

  const { paginate = true } = options;
  const skip = paginate ? (input.page - 1) * input.limit : 0;
  let query = Shipment.find(filter)
    .sort({ dispatchDate: -1, createdAt: -1 })
    .lean();

  if (paginate) {
    query = query.skip(skip).limit(input.limit);
  }

  const [totalItems, shipments] = await Promise.all([
    Shipment.countDocuments(filter),
    query.exec(),
  ]);

  const rows = shipments.map((shipment) => ({
    id: shipment._id?.toString?.() || '',
    shipmentId: shipment.shipmentId || '',
    origin: shipment.origin || '',
    destination: shipment.destination || '',
    currentStatus: shipment.currentStatus || '',
    assignedWarehouse: shipment.assignedWarehouse || '',
    currentLocation: shipment.currentLocation || '',
    dispatchDate: normalizeDate(shipment.dispatchDate),
    expectedDeliveryDate: normalizeDate(shipment.expectedDeliveryDate),
    actualDeliveryDate: normalizeDate(shipment.actualDeliveryDate),
    createdAt: normalizeDate(shipment.createdAt),
    updatedAt: normalizeDate(shipment.updatedAt),
  }));

  return {
    rows,
    totalItems,
    meta: buildMeta(input.page, input.limit, totalItems),
  };
}

async function fetchTransferRows(input, options = {}) {
  const { paginate = true } = options;
  const skip = paginate ? (input.page - 1) * input.limit : 0;
  const filter = { isArchived: { $ne: true } };

  Object.assign(filter, buildDateRange('transferTimestamp', input));

  if (input.status) {
    const shipmentIdsByStatus = await findShipmentIdsByFilter(
      buildShipmentFilter(input, { includeDate: false, includeWarehouse: false, includeStatus: true }),
    );

    if (shipmentIdsByStatus.length === 0) {
      return createEmptyPaginatedResult(input);
    }

    filter.shipment = { $in: shipmentIdsByStatus };
  }

  if (input.warehouse) {
    const shipmentIdsByWarehouse = await findShipmentIdsByFilter(
      buildShipmentFilter(input, { includeDate: false, includeWarehouse: true, includeStatus: false }),
    );
    const warehouseRegex = buildWarehouseRegex(input.warehouse);

    filter.$or = [
      { fromWarehouse: warehouseRegex },
      { toWarehouse: warehouseRegex },
    ];

    if (shipmentIdsByWarehouse.length > 0) {
      filter.$or.push({ shipment: { $in: shipmentIdsByWarehouse } });
    }
  }

  let query = WarehouseTransfer.find(filter)
    .populate('shipment', 'shipmentId currentStatus currentLocation assignedWarehouse origin destination')
    .sort({ transferTimestamp: -1, createdAt: -1 })
    .lean();

  if (paginate) {
    query = query.skip(skip).limit(input.limit);
  }

  const [totalItems, transfers] = await Promise.all([
    WarehouseTransfer.countDocuments(filter),
    query.exec(),
  ]);

  const rows = transfers.map((transfer) => ({
    id: transfer._id?.toString?.() || '',
    shipmentId: transfer.shipment?.shipmentId || '',
    shipmentStatus: transfer.shipment?.currentStatus || '',
    fromWarehouse: transfer.fromWarehouse || '',
    toWarehouse: transfer.toWarehouse || '',
    shipmentWarehouse: getShipmentWarehouse(transfer.shipment),
    transferTimestamp: normalizeDate(transfer.transferTimestamp),
    remarks: transfer.remarks || '',
    createdAt: normalizeDate(transfer.createdAt),
  }));

  return {
    rows,
    totalItems,
    meta: buildMeta(input.page, input.limit, totalItems),
  };
}

async function fetchDelayReportRows(input, options = {}) {
  const { paginate = true } = options;
  const skip = paginate ? (input.page - 1) * input.limit : 0;
  const filter = { isArchived: { $ne: true } };

  Object.assign(filter, buildDateRange('delayTimestamp', input));

  if (input.status || input.warehouse) {
    const shipmentIds = await findShipmentIdsByFilter(
      buildShipmentFilter(input, { includeDate: false, includeWarehouse: Boolean(input.warehouse), includeStatus: Boolean(input.status) }),
    );

    if (shipmentIds.length === 0) {
      return createEmptyPaginatedResult(input);
    }

    filter.shipment = { $in: shipmentIds };
  }

  let query = DelayReport.find(filter)
    .populate('shipment', 'shipmentId currentStatus currentLocation assignedWarehouse origin destination')
    .sort({ delayTimestamp: -1, createdAt: -1 })
    .lean();

  if (paginate) {
    query = query.skip(skip).limit(input.limit);
  }

  const [totalItems, reports] = await Promise.all([
    DelayReport.countDocuments(filter),
    query.exec(),
  ]);

  const rows = reports.map((report) => ({
    id: report._id?.toString?.() || '',
    shipmentId: report.shipment?.shipmentId || '',
    shipmentStatus: report.shipment?.currentStatus || '',
    shipmentWarehouse: getShipmentWarehouse(report.shipment),
    delayCategory: report.delayCategory || '',
    delayReason: report.delayReason || '',
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    delayTimestamp: normalizeDate(report.delayTimestamp),
    reportedBy: formatUserReference(report.reportedBy),
    remarks: report.remarks || '',
    createdAt: normalizeDate(report.createdAt),
  }));
<<<<<<< HEAD
}

async function exportDelayReportsData(input) {
  const rows = await getDelayReportsData(input);
  const parser = new Parser({ fields: DELAY_REPORT_EXPORT_FIELDS, withBOM: true });
  const csv = parser.parse(rows);

  return {
    csv,
    fileName: 'delay-reports-export.csv',
    rowCount: rows.length,
  };
}

async function getWarehouseTransfersData(input) {
  const transferFilter = { isArchived: { $ne: true } };

  if (input.startDate || input.endDate) {
    transferFilter.transferTimestamp = {};
    if (input.startDate) {
      transferFilter.transferTimestamp.$gte = input.startDate;
    }
    if (input.endDate) {
      transferFilter.transferTimestamp.$lte = input.endDate;
    }
  }

  if (input.warehouse) {
    transferFilter.$or = [
      { fromWarehouse: { $regex: input.warehouse, $options: 'i' } },
      { toWarehouse: { $regex: input.warehouse, $options: 'i' } },
    ];
  }

  // To filter by status, we need to populate shipment and then filter, but MongoDB populate doesn't filter the root document.
  // Instead, if status is provided, we first find shipments with that status and then filter transfers by those shipments.
  if (input.status) {
    const shipmentFilter = { currentStatus: input.status, isArchived: { $ne: true } };
    const shipments = await Shipment.find(shipmentFilter).select('_id').lean();
    const shipmentIds = shipments.map((s) => s._id);
    transferFilter.shipment = { $in: shipmentIds };
  }

  const transfers = await WarehouseTransfer.find(transferFilter).populate('shipment', 'shipmentId').lean();

  return transfers.map((transfer) => ({
    shipmentId: transfer.shipment?.shipmentId || '',
    fromWarehouse: transfer.fromWarehouse || '',
    toWarehouse: transfer.toWarehouse || '',
    transferTimestamp: normalizeDate(transfer.transferTimestamp),
    remarks: transfer.remarks || '',
    createdAt: normalizeDate(transfer.createdAt),
  }));
}

async function exportWarehouseTransfersData(input) {
  const rows = await getWarehouseTransfersData(input);
  const parser = new Parser({ fields: WAREHOUSE_TRANSFER_EXPORT_FIELDS, withBOM: true });
  const csv = parser.parse(rows);

  return {
    csv,
    fileName: 'warehouse-transfers-export.csv',
    rowCount: rows.length,
  };
}

module.exports = {
  validateExportQuery,
  getShipmentsData,
  exportShipmentData,
  getDelayReportsData,
  exportDelayReportsData,
  getWarehouseTransfersData,
  exportWarehouseTransfersData,
=======

  return {
    rows,
    totalItems,
    meta: buildMeta(input.page, input.limit, totalItems),
  };
}

async function getShipmentPreview(input) {
  return fetchShipmentRows(input, { paginate: true });
}

async function getTransferPreview(input) {
  return fetchTransferRows(input, { paginate: true });
}

async function getDelayReportPreview(input) {
  return fetchDelayReportRows(input, { paginate: true });
}

async function exportShipmentData(input) {
  const result = await fetchShipmentRows(input, { paginate: false });
  return createCsvResult(REPORT_TYPES.SHIPMENTS, result.rows, SHIPMENT_EXPORT_FIELDS);
}

async function exportTransferData(input) {
  const result = await fetchTransferRows(input, { paginate: false });
  return createCsvResult(REPORT_TYPES.TRANSFERS, result.rows, TRANSFER_EXPORT_FIELDS);
}

async function exportDelayReportsData(input) {
  const result = await fetchDelayReportRows(input, { paginate: false });
  return createCsvResult(REPORT_TYPES.DELAYS, result.rows, DELAY_REPORT_EXPORT_FIELDS);
}

module.exports = {
  REPORT_TYPES,
  validateReportQuery,
  validateExportQuery: validateReportQuery,
  getShipmentPreview,
  getTransferPreview,
  getDelayReportPreview,
  exportShipmentData,
  exportTransferData,
  exportDelayReportsData,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  createServiceError,
};
