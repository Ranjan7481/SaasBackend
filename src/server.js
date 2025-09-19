const app = require('./app');
const connectDB = require('./config/db');
const { initializeDefaultAccounts } = require('./controllers/authController');

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Initialize default accounts after DB connection
// This will ensure predefined users and tenants exist on server start
// In a real app, you might run this as a separate seed script.
setTimeout(() => { // Give DB a moment to connect
    initializeDefaultAccounts();
}, 2000);


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});