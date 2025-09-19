const Tenant = require('../models/Tenant');
const { PLANS, NOTE_LIMITS } = require('../config/constants');

const checkNoteLimit = async (req, res, next) => {
  if (req.method !== 'POST') {
    return next(); // Only apply to note creation
  }

  const tenant = req.tenant;

  if (!tenant) {
    return res.status(400).json({ message: 'Tenant information not found.' });
  }

  if (tenant.plan === PLANS.FREE) {
    const currentNoteCount = tenant.noteCount;
    if (currentNoteCount >= NOTE_LIMITS.FREE) {
      return res.status(403).json({ message: 'Free plan limit reached. Upgrade to Pro for unlimited notes.' });
    }
  }
  next();
};

module.exports = checkNoteLimit;