const mongoose = require('mongoose');
const { PLANS } = require('../config/constants');

const TenantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true }, // e.g., 'acme', 'globex'
  plan: { type: String, enum: Object.values(PLANS), default: PLANS.FREE },
  noteCount: { type: Number, default: 0 } // Keep track for free plan
}, { timestamps: true });

module.exports = mongoose.model('Tenant', TenantSchema);