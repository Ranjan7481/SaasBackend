const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');

const protect = async (req, res, next) => {
  let token;

  if (req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    req.tenant = await Tenant.findById(decoded.tenantId);
    if (!req.user || !req.tenant) {
        return res.status(401).json({ message: 'Not authorized, user or tenant not found' });
    }
    next();
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user || (roles.length > 0 && !roles.includes(req.user.role))) {
      return res.status(403).json({ message: 'Not authorized to access this route' });
    }
    next();
  };
};

// Middleware to ensure resource belongs to the tenant
const tenantMiddleware = (req, res, next) => {
    // For GET /notes, we filter by req.tenant._id in the controller
    // For GET /notes/:id, PUT /notes/:id, DELETE /notes/:id, we need to verify ownership
    if (req.params.id) {
        // Will be handled in controller to check note.tenant.toString() === req.tenant._id.toString()
    }
    next(); // Pass control, specific checks done in controller
};


module.exports = { protect, authorize, tenantMiddleware };