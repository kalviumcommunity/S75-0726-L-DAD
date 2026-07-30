const express = require('express');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const {
  create,
  getAll,
  getById,
  update,
  remove,
  bulkUpdateStatus,
  bulkArchive,
  bulkDelete,
  bulkAssign,
  archive,
  restore,
  getAllArchived,
  getArchivedById,
  getTimeline,
} = require('../controllers/shipment.controller');
const { USER_ROLES } = require('../../../constants/logistics.constants');

const router = express.Router();

router.use(authenticateToken);

router.get('/', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST), getAll);
router.patch('/bulk/status', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), bulkUpdateStatus);
router.patch('/bulk/warehouse', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), bulkAssign);
router.post('/bulk/archive', authorizeRoles(USER_ROLES.MANAGER), bulkArchive);
router.delete('/bulk', authorizeRoles(USER_ROLES.MANAGER), bulkDelete);
router.get('/archived', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getAllArchived);
router.get('/archived/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getArchivedById);
router.get('/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST), getById);
router.get('/:id/timeline', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST), getTimeline);
router.post('/', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), create);
router.put('/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), update);
router.patch('/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), update);
router.post('/:id/archive', authorizeRoles(USER_ROLES.MANAGER), archive);
router.post('/:id/restore', authorizeRoles(USER_ROLES.MANAGER), restore);
router.delete('/:id', authorizeRoles(USER_ROLES.MANAGER), remove);

module.exports = router;
