/** Shared domain values. Keep persisted enum strings stable once data exists. */
const USER_ROLES = Object.freeze({
  MANAGER: 'Manager',
  ANALYST: 'Analyst',
  COORDINATOR: 'Coordinator',
});

const SHIPMENT_STATUSES = Object.freeze({
  DISPATCHED: 'Dispatched',
  IN_TRANSIT: 'In Transit',
  AT_WAREHOUSE: 'At Warehouse',
  DELAYED: 'Delayed',
  DELIVERED: 'Delivered',
});

const DELAY_CATEGORIES = Object.freeze({
  WEATHER: 'Weather',
  VEHICLE_ISSUE: 'Vehicle Issue',
  WAREHOUSE_DELAY: 'Warehouse Delay',
  CUSTOMS: 'Customs',
  TRAFFIC: 'Traffic',
  OTHER: 'Other',
});

const ACTIVITY_TYPES = Object.freeze({
  LOGIN: 'Login',
  SHIPMENT_CREATED: 'Shipment Created',
  SHIPMENT_UPDATED: 'Shipment Updated',
  SHIPMENT_ARCHIVED: 'Shipment Archived',
  SHIPMENT_DELETED: 'Shipment Deleted',
  SHIPMENT_RESTORED: 'Shipment Restored',
  TRANSFER_ADDED: 'Transfer Added',
  TRANSFER_ARCHIVED: 'Transfer Archived',
  TRANSFER_RESTORED: 'Transfer Restored',
  DELAY_REPORT_ADDED: 'Delay Report Added',
  DELAY_REPORT_ARCHIVED: 'Delay Report Archived',
  DELAY_REPORT_RESTORED: 'Delay Report Restored',
});

module.exports = { USER_ROLES, SHIPMENT_STATUSES, DELAY_CATEGORIES, ACTIVITY_TYPES };
