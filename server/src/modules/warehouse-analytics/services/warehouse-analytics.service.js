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
  
  const dateFilter = {};
  if (fromDate || toDate) {
    dateFilter.dispatchDate = {};
    if (fromDate) dateFilter.dispatchDate.$gte = new Date(fromDate);
    if (toDate) dateFilter.dispatchDate.$lte = new Date(toDate);
  }

  // Get all unique warehouse locations from shipments
  const allShipments = await Shipment.find(dateFilter).lean();
  
  // Extract warehouses from origin, destination, and currentLocation
  const warehouseSet = new Set();
  allShipments.forEach(shipment => {
    if (shipment.origin) warehouseSet.add(shipment.origin);
    if (shipment.destination) warehouseSet.add(shipment.destination);
    if (shipment.currentLocation) warehouseSet.add(shipment.currentLocation);
  });
  
  const warehouses = Array.from(warehouseSet);
  
  // Calculate analytics for each warehouse
  const warehouseStats = await Promise.all(
    warehouses.map(async (warehouse) => {
      // Incoming shipments: destination is this warehouse
      const incomingCount = await Shipment.countDocuments({
        ...dateFilter,
        destination: warehouse
      });
      
      // Outgoing shipments: origin is this warehouse
      const outgoingCount = await Shipment.countDocuments({
        ...dateFilter,
        origin: warehouse
      });
      
      // Delayed shipments: currentLocation is this warehouse and status is DELAYED
      const delayedCount = await Shipment.countDocuments({
        ...dateFilter,
        currentLocation: warehouse,
        currentStatus: SHIPMENT_STATUSES.DELAYED
      });
      
      // At warehouse shipments: currentLocation is this warehouse and status is AT_WAREHOUSE
      const atWarehouseCount = await Shipment.countDocuments({
        ...dateFilter,
        currentLocation: warehouse,
        currentStatus: SHIPMENT_STATUSES.AT_WAREHOUSE
      });
      
      // Total shipments passing through this warehouse
      const totalThroughput = await Shipment.countDocuments({
        ...dateFilter,
        $or: [
          { origin: warehouse },
          { destination: warehouse },
          { currentLocation: warehouse }
        ]
      });
      
      return {
        warehouse,
        incomingCount,
        outgoingCount,
        delayedCount,
        atWarehouseCount,
        totalThroughput
      };
    })
  );
  
  // Sort by total throughput descending
  warehouseStats.sort((a, b) => b.totalThroughput - a.totalThroughput);
  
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
  
  const dateFilter = {};
  if (fromDate || toDate) {
    dateFilter.dispatchDate = {};
    if (fromDate) dateFilter.dispatchDate.$gte = new Date(fromDate);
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
  
  // Categorize shipments
  const incoming = shipments.filter(s => s.destination === warehouseName);
  const outgoing = shipments.filter(s => s.origin === warehouseName);
  const currentlyAtWarehouse = shipments.filter(s => 
    s.currentLocation === warehouseName && s.currentStatus === SHIPMENT_STATUSES.AT_WAREHOUSE
  );
  const delayed = shipments.filter(s => 
    s.currentLocation === warehouseName && s.currentStatus === SHIPMENT_STATUSES.DELAYED
  );
  
  return {
    warehouse: warehouseName,
    summary: {
      incomingCount: incoming.length,
      outgoingCount: outgoing.length,
      atWarehouseCount: currentlyAtWarehouse.length,
      delayedCount: delayed.length,
      totalShipments: shipments.length
    },
    shipments: {
      incoming,
      outgoing,
      currentlyAtWarehouse,
      delayed
    }
  };
}

module.exports = {
  getWarehouseAnalytics,
  getWarehouseDetails
};
