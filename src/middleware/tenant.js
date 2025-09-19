// Middleware for checking specific roles within the *authenticated* tenant
const authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user || !req.user.role || (roles.length && !roles.includes(req.user.role))) {
      return res.status(403).json({ msg: 'Access denied: Insufficient role' });
    }
    next();
  };
};

module.exports = authorize;