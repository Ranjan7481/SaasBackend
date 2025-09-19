const express = require('express');
const { loginUser, logoutUser, initializeDefaultAccounts,getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Initialize default accounts on startup (can be called once)
// You might want to remove this from a production route or guard it.
// For testing, calling it here is convenient.
router.post('/init-accounts', initializeDefaultAccounts);

router.post('/login', loginUser);
router.post('/logout', protect, logoutUser); // Protect logout for current session
router.get('/me', protect, getMe);


module.exports = router;