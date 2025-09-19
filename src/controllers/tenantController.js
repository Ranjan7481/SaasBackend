const Tenant = require('../models/Tenant');
const { ROLES, PLANS } = require('../config/constants');
const User = require('../models/User'); // ✅ Missing import


const upgradeTenantPlan = async (req, res) => {
  const { slug } = req.params;

  // Ensure only Admins can upgrade
  if (req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ message: 'Not authorized to upgrade tenant plan.' });
  }

  try {
    const tenant = await Tenant.findOne({ slug });

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found.' });
    }

    // Ensure the admin upgrading belongs to this tenant
    if (tenant._id.toString() !== req.tenant._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to upgrade this tenant.' });
    }

    if (tenant.plan === PLANS.PRO) {
      return res.status(400).json({ message: 'Tenant already on Pro plan.' });
    }

    tenant.plan = PLANS.PRO;
    await tenant.save();

    res.json({ message: `Tenant ${tenant.name} upgraded to Pro plan.`, tenant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during plan upgrade.' });
  }
};

// Admin can invite users to their tenant
const inviteUser = async (req, res) => {
    const { email, role } = req.body; // Role can be 'admin' or 'member'
    const tenantId = req.tenant._id; // Admin inviting to their own tenant

    if (req.user.role !== ROLES.ADMIN) {
        return res.status(403).json({ message: 'Only Admins can invite users.' });
    }

    try {
        const userExists = await User.findOne({ email, tenant: tenantId });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists in this tenant.' });
        }

        // For simplicity, we'll create with a default password "password"
        // In a real app, send an invitation email with a link to set password
        const newUser = await User.create({
            email,
            password: 'password', // Temporarily set for test accounts, real flow needs invitation
            role: role || ROLES.MEMBER,
            tenant: tenantId
        });

        res.status(201).json({ message: 'User invited successfully.', user: { _id: newUser._id, email: newUser.email, role: newUser.role } });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during user invitation.' });
    }
};

module.exports = { upgradeTenantPlan, inviteUser };