const Shipment = require('../../shipments/models/Shipment');
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const { SHIPMENT_STATUSES } = require('../../../constants/logistics.constants');

function createError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getWarehouseAnalytics(options = {}) {
  const { fromDate, toDate } = options;
  
  const dateFilter = { isArchived: { $ne: true } };
  if (fromDate || toDate) {
    dateFilter.dispatchDate = {};
    if (fromDate) dateFilter.dispatchDate.$gte = new Date(fromDate);
<<<<<<< HEAD
    if (toDate) dateFilter.dispatchDate.$lte = new Date(toDate);
=======
    if (toDate) {
      const endDate = new Date(toDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(toDate).trim())) {
        endDate.setUTCHours(23, 59, 59, 999);
      }
      dateFilter.dispatchDate.$lte = endDate;
    }
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  }

  // One aggregation replaces five database queries per warehouse and transfers only counters.
  const warehouseStats = await Shipment.aggregate([
    { $match: dateFilter },
    {
      $project: {
<<<<<<< HEAD
        locations: { $setUnion: [['$origin', '$destination', '$currentLocation'], []] },
        origin: 1,
        destination: 1,
        currentLocation: 1,
=======
        locations: { $setUnion: [['$origin', '$destination', '$currentLocation', '$assignedWarehouse'], []] },
        origin: 1,
        destination: 1,
        currentLocation: 1,
        assignedWarehouse: 1,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
        currentStatus: 1,
      },
    },
    { $unwind: '$locations' },
    { $match: { locations: { $nin: [null, ''] } } },
    {
      $group: {
        _id: '$locations',
        incomingCount: { $sum: { $cond: [{ $eq: ['$destination', '$locations'] }, 1, 0] } },
        outgoingCount: { $sum: { $cond: [{ $eq: ['$origin', '$locations'] }, 1, 0] } },
        delayedCount: {
          $sum: {
            $cond: [
<<<<<<< HEAD
              { $and: [{ $eq: ['$currentLocation', '$locations'] }, { $eq: ['$currentStatus', SHIPMENT_STATUSES.DELAYED] }] },
=======
              {
                $and: [
                  { $or: [{ $eq: ['$currentLocation', '$locations'] }, { $eq: ['$assignedWarehouse', '$locations'] }] },
                  { $eq: ['$currentStatus', SHIPMENT_STATUSES.DELAYED] }
                ]
              },
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
              1,
              0,
            ],
          },
        },
        atWarehouseCount: {
          $sum: {
            $cond: [
<<<<<<< HEAD
              { $and: [{ $eq: ['$currentLocation', '$locations'] }, { $eq: ['$currentStatus', SHIPMENT_STATUSES.AT_WAREHOUSE] }] },
=======
              {
                $and: [
                  { $or: [{ $eq: ['$currentLocation', '$locations'] }, { $eq: ['$assignedWarehouse', '$locations'] }] },
                  { $eq: ['$currentStatus', SHIPMENT_STATUSES.AT_WAREHOUSE] }
                ]
              },
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
              1,
              0,
            ],
          },
        },
<<<<<<< HEAD
        // A shipment is counted once even when the same warehouse appears in multiple fields.
=======
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
        shipmentIds: { $addToSet: '$_id' },
      },
    },
    {
      $project: {
        _id: 0,
        warehouse: '$_id',
        incomingCount: 1,
        outgoingCount: 1,
        delayedCount: 1,
        atWarehouseCount: 1,
        totalThroughput: { $size: '$shipmentIds' },
      },
    },
    { $sort: { totalThroughput: -1, warehouse: 1 } },
  ]).exec();
  
  // Calculate totals
  const totals = warehouseStats.reduce((acc, stat) => ({
    totalIncoming: acc.totalIncoming + stat.incomingCount,
    totalOutgoing: acc.totalOutgoing + stat.outgoingCount,
    totalDelayed: acc.totalDelayed + stat.delayedCount,
    totalAtWarehouse: acc.totalAtWarehouse + stat.atWarehouseCount,
    totalThroughput: acc.totalThroughput + stat.totalThroughput
  }), { totalIncoming: 0, totalOutgoing: 0, totalDelayed: 0, totalAtWarehouse: 0, totalThroughput: 0 });
  
  return {
    warehouseStats,
    totals,
    dateRange: {
      fromDate: fromDate || null,
      toDate: toDate || null
    }
  };
}

async function getWarehouseDetails(warehouseName, options = {}) {
  const { fromDate, toDate } = options;
  
  const dateFilter = { isArchived: { $ne: true } };
  if (fromDate || toDate) {
    dateFilter.dispatchDate = {};
    if (fromDate) dateFilter.dispatchDate.$gte = new Date(fromDate);
<<<<<<< HEAD
    if (toDate) dateFilter.dispatchDate.$lte = new Date(toDate);
  }
  
  // Get shipments for this warehouse
  const shipments = await Shipment.find({
    ...dateFilter,
    $or: [
      { origin: warehouseName },
      { destination: warehouseName },
      { currentLocation: warehouseName }
    ]
  }).populate('createdBy', 'fullName').populate('updatedBy', 'fullName').lean();
=======
    if (toDate) {
      const endDate = new Date(toDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(toDate).trim())) {
        endDate.setUTCHours(23, 59, 59, 999);
      }
      dateFilter.dispatchDate.$lte = endDate;
    }
  }
  
  // Get shipments for this warehouse
  const [shipments, transfers] = await Promise.all([
    Shipment.find({
      ...dateFilter,
      $or: [
        { origin: warehouseName },
        { destination: warehouseName },
        { currentLocation: warehouseName },
        { assignedWarehouse: warehouseName }
      ]
    }).populate('createdBy', 'fullName').populate('updatedBy', 'fullName').lean(),
    WarehouseTransfer.find({
      isArchived: { $ne: true },
      $or: [
        { fromWarehouse: warehouseName },
        { toWarehouse: warehouseName }
      ]
    }).populate('shipment', 'shipmentId currentStatus').sort({ transferTimestamp: -1 }).lean()
  ]);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  
  // Categorize shipments
  const incoming = shipments.filter(s => s.destination === warehouseName);
  const outgoing = shipments.filter(s => s.origin === warehouseName);
  const currentlyAtWarehouse = shipments.filter(s => 
<<<<<<< HEAD
    s.currentLocation === warehouseName && s.currentStatus === SHIPMENT_STATUSES.AT_WAREHOUSE
  );
  const delayed = shipments.filter(s => 
    s.currentLocation === warehouseName && s.currentStatus === SHIPMENT_STATUSES.DELAYED
=======
    (s.currentLocation === warehouseName || s.assignedWarehouse === warehouseName) && s.currentStatus === SHIPMENT_STATUSES.AT_WAREHOUSE
  );
  const delayed = shipments.filter(s => 
    (s.currentLocation === warehouseName || s.assignedWarehouse === warehouseName) && s.currentStatus === SHIPMENT_STATUSES.DELAYED
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  );
  
  return {
    warehouse: warehouseName,
    summary: {
      incomingCount: incoming.length,
      outgoingCount: outgoing.length,
      atWarehouseCount: currentlyAtWarehouse.length,
      delayedCount: delayed.length,
<<<<<<< HEAD
=======
      transferCount: transfers.length,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
      totalShipments: shipments.length
    },
    shipments: {
      incoming,
      outgoing,
      currentlyAtWarehouse,
      delayed
<<<<<<< HEAD
    }
=======
    },
    transfers
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  };
}

module.exports = {
  getWarehouseAnalytics,
  getWarehouseDetails
};
