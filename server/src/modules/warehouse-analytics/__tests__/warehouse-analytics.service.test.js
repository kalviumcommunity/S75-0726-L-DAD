const test = require('node:test');
const assert = require('node:assert/strict');
const Shipment = require('../../shipments/models/Shipment');
const WarehouseTransfer = require('../../warehouse-transfers/models/WarehouseTransfer');
const { getWarehouseAnalytics, getWarehouseDetails } = require('../services/warehouse-analytics.service');

function mockAggregate(result, capture) {
  const originalAggregate = Shipment.aggregate;
  Shipment.aggregate = (pipeline) => {
    capture?.(pipeline);
    return {
      exec: async () => result,
    };
  };

  return () => {
    Shipment.aggregate = originalAggregate;
  };
}

function mockFind(result, capture) {
  const originalFind = Shipment.find;
  Shipment.find = (query) => {
    capture?.(query);
    const chain = {
      populate: () => chain,
      lean: async () => result,
    };

    return chain;
  };

  return () => {
    Shipment.find = originalFind;
  };
}

function mockTransferFind(result, capture) {
  const originalFind = WarehouseTransfer.find;
  WarehouseTransfer.find = (query) => {
    capture?.(query);
    const chain = {
      populate: () => chain,
      sort: () => chain,
      lean: async () => result,
    };

    return chain;
  };

  return () => {
    WarehouseTransfer.find = originalFind;
  };
}

test('warehouse analytics service functions are defined', () => {
  assert.equal(typeof getWarehouseAnalytics, 'function');
  assert.equal(typeof getWarehouseDetails, 'function');
});

test('warehouse analytics returns stats, totals, and date range', async () => {
  const restore = mockAggregate([
    {
      warehouse: 'Central Hub',
      incomingCount: 3,
      outgoingCount: 2,
      delayedCount: 1,
      atWarehouseCount: 4,
      totalThroughput: 5,
    },
  ]);

  try {
    const data = await getWarehouseAnalytics({ fromDate: '2024-01-01', toDate: '2024-01-31' });

    assert.deepEqual(data.warehouseStats, [
      {
        warehouse: 'Central Hub',
        incomingCount: 3,
        outgoingCount: 2,
        delayedCount: 1,
        atWarehouseCount: 4,
        totalThroughput: 5,
      },
    ]);
    assert.deepEqual(data.totals, {
      totalIncoming: 3,
      totalOutgoing: 2,
      totalDelayed: 1,
      totalAtWarehouse: 4,
      totalThroughput: 5,
    });
    assert.deepEqual(data.dateRange, {
      fromDate: '2024-01-01',
      toDate: '2024-01-31',
    });
  } finally {
    restore();
  }
});

test('warehouse details aggregate linked shipments and transfers', async () => {
  const shipments = [
    { shipmentId: 'LDAD-SHP-1001', origin: 'Central Hub', destination: 'North Hub', currentLocation: 'North Hub', currentStatus: 'In Transit' },
    { shipmentId: 'LDAD-SHP-1002', origin: 'East Hub', destination: 'Central Hub', currentLocation: 'Central Hub', currentStatus: 'At Warehouse' },
  ];
  const transfers = [{ shipment: { shipmentId: 'LDAD-SHP-1001' }, fromWarehouse: 'Central Hub', toWarehouse: 'North Hub' }];

  const restoreFind = mockFind(shipments, (query) => {
    assert.equal(query.isArchived.$ne, true);
    assert.ok(query.$or.some((item) => item.origin === 'Central Hub'));
  });
  const restoreTransfers = mockTransferFind(transfers, (query) => {
    assert.equal(query.isArchived.$ne, true);
    assert.ok(query.$or.some((item) => item.fromWarehouse === 'Central Hub'));
  });

  try {
    const data = await getWarehouseDetails('Central Hub', { fromDate: '2024-01-01', toDate: '2024-01-31' });

    assert.equal(data.warehouse, 'Central Hub');
    assert.deepEqual(data.summary, {
      incomingCount: 1,
      outgoingCount: 1,
      atWarehouseCount: 1,
      delayedCount: 0,
      transferCount: 1,
      totalShipments: 2,
    });
    assert.equal(data.shipments.incoming.length, 1);
    assert.equal(data.transfers.length, 1);
  } finally {
    restoreFind();
    restoreTransfers();
  }
});
