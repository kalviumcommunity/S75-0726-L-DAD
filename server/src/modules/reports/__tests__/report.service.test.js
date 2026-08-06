const test = require('node:test');
const assert = require('node:assert/strict');
<<<<<<< HEAD
const { validateExportQuery } = require('../services/report.service');

test('rejects unsupported shipment status filters', () => {
  const { errors } = validateExportQuery({ status: 'Unknown State' });
=======
const { validateReportQuery } = require('../services/report.service');

test('rejects unsupported shipment status filters', () => {
  const { errors } = validateReportQuery({ status: 'Unknown State' });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

  assert.ok(errors.some((error) => error.includes('status')));
});

test('accepts valid date range filters and normalizes values', () => {
<<<<<<< HEAD
  const { errors, normalizedInput } = validateExportQuery({
    status: 'In Transit',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
=======
  const { errors, normalizedInput } = validateReportQuery({
    status: 'In Transit',
    warehouse: 'North Hub',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    page: '2',
    limit: '20',
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  });

  assert.equal(errors.length, 0);
  assert.equal(normalizedInput.status, 'In Transit');
<<<<<<< HEAD
  assert.ok(normalizedInput.startDate instanceof Date);
  assert.ok(normalizedInput.endDate instanceof Date);
});

test('rejects an end date that precedes the start date', () => {
  const { errors } = validateExportQuery({
=======
  assert.equal(normalizedInput.warehouse, 'North Hub');
  assert.ok(normalizedInput.startDate instanceof Date);
  assert.ok(normalizedInput.endDate instanceof Date);
  assert.equal(normalizedInput.page, 2);
  assert.equal(normalizedInput.limit, 20);
});

test('rejects an end date that precedes the start date', () => {
  const { errors } = validateReportQuery({
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    startDate: '2024-02-01',
    endDate: '2024-01-31',
  });

  assert.ok(errors.some((error) => error.includes('endDate')));
});
<<<<<<< HEAD
=======

test('accepts single character warehouse filters and rejects empty strings', () => {
  const valid = validateReportQuery({ warehouse: 'A' });
  assert.equal(valid.errors.length, 0);
  assert.equal(valid.normalizedInput.warehouse, 'A');

  const invalid = validateReportQuery({ warehouse: '   ' });
  assert.ok(invalid.errors.some((error) => error.includes('warehouse')));
});

test('normalizes preview pagination bounds', () => {
  const { normalizedInput } = validateReportQuery({
    page: '-5',
    limit: '500',
  });

  assert.equal(normalizedInput.page, 1);
  assert.equal(normalizedInput.limit, 50);
});
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
