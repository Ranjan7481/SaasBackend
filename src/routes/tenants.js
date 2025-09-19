const express = require('express');
const { upgradeTenantPlan, inviteUser } = require('../controllers/tenantController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../config/constants');
const router = express.Router();

router.post('/:slug/upgrade', protect, authorize(ROLES.ADMIN), upgradeTenantPlan);
router.post('/invite-user', protect, authorize(ROLES.ADMIN), inviteUser); // Admin invites user to their tenant

module.exports = router;