const router = require('express').Router();
const { searchGlobal } = require('../controllers/search.controller');
const { authenticateToken, authorizeRoles } = require('../../../http/middleware');
const { USER_ROLES } = require('../../../constants/logistics.constants');

router.get('/', authenticateToken, authorizeRoles(...Object.values(USER_ROLES)), searchGlobal);

module.exports = router;
