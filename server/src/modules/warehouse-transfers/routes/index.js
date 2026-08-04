const router = require('express').Router();
const {
  create,
  getAll,
  getById,
  archive,
  restore,
  getAllArchived,
  getArchivedById,
} = require('../controllers/warehouse-transfer.controller');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const { USER_ROLES } = require('../../../constants/logistics.constants');

router.use(authenticateToken);

router.get('/', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST), getAll);
router.get('/archived', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getAllArchived);
router.get('/archived/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.ANALYST), getArchivedById);
router.get('/:id', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR, USER_ROLES.ANALYST), getById);
router.post('/', authorizeRoles(USER_ROLES.MANAGER, USER_ROLES.COORDINATOR), create);
router.post('/:id/archive', authorizeRoles(USER_ROLES.MANAGER), archive);
router.post('/:id/restore', authorizeRoles(USER_ROLES.MANAGER), restore);

module.exports = router;
