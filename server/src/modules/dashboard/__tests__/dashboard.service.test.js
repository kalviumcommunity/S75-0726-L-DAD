const test = require('node:test');
const assert = require('node:assert/strict');

const Shipment = require('../../shipments/models/Shipment');
const DelayReport = require('../../delay-reports/models/DelayReport');
const {
  getDeliveryPerformanceByRoute,
  getMonthlyShipmentTrends,
  getDelayTrends,
  getWarehouseShipmentCounts,
} = require('../services/dashboard.service');

function mockAggregate(model, result, capture) {
  const originalAggregate = model.aggregate;
  model.aggregate = (pipeline) => {
    capture?.(pipeline);
    return {
      exec: async () => result,
    };
  };

  return () => {
    model.aggregate = originalAggregate;
  };
}

test('delivery performance aggregation applies route, status, and limit filters', async () => {
  const restore = mockAggregate(Shipment, [
    {
      origin: 'North Hub',
      destination: 'South Hub',
      route: 'North Hub → South Hub',
      shipmentCount: 5,
      deliveredShipments: 4,
      delayedShipments: 1,
      onTimeDeliveries: 3,
      onTimeRate: 75,
      averageDeliveryHours: 14.25,
    },
  ], (pipeline) => {
    assert.equal(pipeline[0].$match.currentStatus, 'Delivered');
    assert.equal(pipeline[0].$match.origin, 'North Hub');
    assert.equal(pipeline[0].$match.destination, 'South Hub');
    assert.equal(pipeline.at(-1).$limit, 3);
  });

  try {
    const data = await getDeliveryPerformanceByRoute('2024-01-01', '2024-01-31', 3, 'North Hub_South Hub', 'Delivered');

    assert.equal(data.length, 1);
    assert.equal(data[0].route, 'North Hub → South Hub');
    assert.equal(data[0].shipmentCount, 5);
    assert.equal(data[0].onTimeRate, 75);
    assert.equal(data[0].averageDeliveryHours, 14.25);
  } finally {
    restore();
  }
});

test('monthly shipment and delay trends fill missing months with zeros', async () => {
  const restoreShipment = mockAggregate(Shipment, [{ _id: '2024-02', shipmentCount: 2, deliveredCount: 1, delayedCount: 1 }]);
  const restoreDelay = mockAggregate(DelayReport, [{ _id: '2024-02', delayCount: 4 }]);

  try {
    const monthly = await getMonthlyShipmentTrends('2024-01-01', '2024-03-31');
    assert.equal(monthly.length, 3);
    assert.equal(monthly[0].shipmentCount, 0);
    assert.equal(monthly[1].shipmentCount, 2);
    assert.equal(monthly[2].shipmentCount, 0);

    const delays = await getDelayTrends('2024-01-01', '2024-03-31');
    assert.equal(delays.length, 3);
    assert.equal(delays[1].delayCount, 4);
  } finally {
    restoreShipment();
    restoreDelay();
  }
});

test('warehouse shipment counts aggregation limits and sorts records', async () => {
  const restore = mockAggregate(Shipment, [
    { warehouse: 'Central Hub', shipmentCount: 9 },
    { warehouse: 'East Hub', shipmentCount: 4 },
  ], (pipeline) => {
    assert.equal(pipeline[0].$match.isArchived.$ne, true);
    assert.equal(pipeline.at(-1).$limit, 2);
  });

  try {
    const data = await getWarehouseShipmentCounts(undefined, undefined, 2);
    assert.deepEqual(data, [
      { warehouse: 'Central Hub', shipmentCount: 9 },
      { warehouse: 'East Hub', shipmentCount: 4 },
    ]);
  } finally {
    restore();
  }
});