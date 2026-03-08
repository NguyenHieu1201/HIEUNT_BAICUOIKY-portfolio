/**
 * server.js - Main entry point cho Backend API
 * HOME Bất động sản - Authentication Server
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');

// Import routes
const authRoutes = require('./routes/auth');

// Import middlewares
const { generalLimiter } = require('./middlewares/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// ======================
// MIDDLEWARE
// ======================

// CORS - Cho phép frontend truy cập
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true // Cho phép gửi cookie
}));

// Rate limiting
app.use(generalLimiter);

// Parse JSON bodies
app.use(express.json());

// Parse cookies
app.use(cookieParser());

// ======================
// ROUTES
// ======================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'HOME BDS API is running',
    timestamp: new Date().toISOString()
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// ======================
// ERROR HANDLING
// ======================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint không tồn tại'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Lỗi server. Vui lòng thử lại sau.'
  });
});

// ======================
// DATABASE & START SERVER
// ======================

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/home-bds';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Kết nối MongoDB thành công');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
      console.log(`📝 API Endpoint: http://localhost:${PORT}/api/auth`);
    });
  })
  .catch((err) => {
    console.error('❌ Lỗi kết nối MongoDB:', err);
    process.exit(1);
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

module.exports = app;

