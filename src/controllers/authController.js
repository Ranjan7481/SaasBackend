const User = require('../models/User');
const Tenant = require('../models/Tenant');
const generateToken = require('../utils/jwt');
const { ROLES, PLANS } = require('../config/constants');

// Helper to initialize default accounts


const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('tenant').select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      tenantSlug: user.tenant.slug,
      tenantName: user.tenant.name,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const initializeDefaultAccounts = async () => {
    // Check if tenants exist, if not, create them
    let acmeTenant = await Tenant.findOne({ slug: 'acme' });
    if (!acmeTenant) {
        acmeTenant = await Tenant.create({ name: 'Acme Corp', slug: 'acme', plan: PLANS.FREE });
    }
    let globexTenant = await Tenant.findOne({ slug: 'globex' });
    if (!globexTenant) {
        globexTenant = await Tenant.create({ name: 'Globex Corp', slug: 'globex', plan: PLANS.FREE });
    }

    const usersToCreate = [
        { email: 'admin@acme.test', password: 'password', role: ROLES.ADMIN, tenant: acmeTenant._id },
        { email: 'user@acme.test', password: 'password', role: ROLES.MEMBER, tenant: acmeTenant._id },
        { email: 'admin@globex.test', password: 'password', role: ROLES.ADMIN, tenant: globexTenant._id },
        { email: 'user@globex.test', password: 'password', role: ROLES.MEMBER, tenant: globexTenant._id },
    ];

    for (const userData of usersToCreate) {
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
            await User.create(userData);
            console.log(`Created user: ${userData.email}`);
        }
    }
    console.log('Default accounts initialized.');
};


const registerUser = async (req, res) => {
  const { email, password, role, tenantSlug } = req.body; // TenantSlug for inviting users
  try {
    const tenant = await Tenant.findOne({ slug: tenantSlug });
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      email,
      password,
      role: role || ROLES.MEMBER, // Default to member if not specified
      tenant: tenant._id,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        email: user.email,
        role: user.role,
        tenant: user.tenant,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).populate('tenant');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, user.tenant._id, user.role);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
      maxAge: 3600000, // 1 hour
      sameSite: 'Strict'
    });

    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      tenantSlug: user.tenant.slug,
      tenantName: user.tenant.name,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const logoutUser = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict'
  });
  res.json({ message: 'Logged out successfully' });
};

module.exports = { initializeDefaultAccounts, registerUser, loginUser, logoutUser, getMe };