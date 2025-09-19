const jwt = require('jsonwebtoken');

const generateToken = (id, tenantId, role) => {
  return jwt.sign({ id, tenantId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

module.exports = generateToken;