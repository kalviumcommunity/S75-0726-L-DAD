const test = require('node:test');
const assert = require('node:assert/strict');
const { getWarehouseAnalytics, getWarehouseDetails } = require('../services/warehouse-analytics.service');

test('warehouse analytics service functions are defined', () => {
  assert.equal(typeof getWarehouseAnalytics, 'function');
  assert.equal(typeof getWarehouseDetails, 'function');
});
