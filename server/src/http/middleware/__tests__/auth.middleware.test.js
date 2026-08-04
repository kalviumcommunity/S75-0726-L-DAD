const test = require('node:test');
const assert = require('node:assert/strict');
const { authorizeRoles } = require('../auth.middleware');
const { USER_ROLES } = require('../../../constants/logistics.constants');

test('authorizeRoles returns a forbidden response for unauthorized roles', () => {
  let statusCode;
  let responseBody;

  const req = { user: { role: USER_ROLES.COORDINATOR } };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
    },
  };

  authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST)(req, res, () => {
    throw new Error('next should not be called for unauthorized access');
  });

  assert.equal(statusCode, 403);
  assert.equal(responseBody.success, false);
  assert.equal(responseBody.code, 'FORBIDDEN');
  assert.deepEqual(responseBody.requiredRoles, [USER_ROLES.MANAGER, USER_ROLES.ANALYST]);
});

test('authorizeRoles calls next for an allowed role', () => {
  let calledNext = false;
  const req = { user: { role: USER_ROLES.ANALYST } };
  const res = {
    status() {
      throw new Error('status should not be called for authorized access');
    },
    json() {
      throw new Error('json should not be called for authorized access');
    },
  };

  authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST)(req, res, () => {
    calledNext = true;
  });

  assert.equal(calledNext, true);
});
