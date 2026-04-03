require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getPool } = require('./db');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
const allowedOrigins = process.env.CORS_ORIGIN 
  ? (process.env.CORS_ORIGIN === '*' ? '*' : process.env.CORS_ORIGIN.split(','))
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payments', require('./routes/payments'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize database connection and start server
async function start() {
  try {
    const { getPool, isMock } = require('./db');
    await getPool();

    if (isMock && isMock()) {
      console.log('⚠️ Server running with MOCK DATABASE');
    } else {
      console.log('✅ Connected to Database');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Critical error during startup:', error);
    process.exit(1);
  }
}

start();
// trigger restart
