/**
 * Auth Middleware - Xử lý xác thực JWT token
 * Bảo vệ các routes cần đăng nhập
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';

/**
 * Verify Access Token
 * Middleware này kiểm tra token hợp lệ và đính kèm thông tin user vào request
 */
exports.verifyToken = async (req, res, next) => {
  try {
    // Lấy token từ header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Không có quyền truy cập. Vui lòng đăng nhập.'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Gắn thông tin user vào request
    req.user = decoded;
    
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi xác thực'
    });
  }
};

/**
 * Optional Auth - Xác thực nhưng không bắt buộc
 * Dùng cho các trang cần hiển thị thông tin user nếu đã đăng nhập
 */
exports.optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    
    next();

  } catch (error) {
    // Ignore errors - cho phép tiếp tục nếu token không hợp lệ
    next();
  }
};

/**
 * Require Role - Kiểm tra quyền user
 * @param {string[]} roles - Mảng các role được phép truy cập
 */
exports.requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thực hiện thao tác này'
      });
    }

    next();
  };
};

/**
 * Rate Limiter Middleware - Giới hạn số request
 * Dùng express-rate-limit
 */
const rateLimit = require('express-rate-limit');

// Giới hạn đăng nhập: 5 lần/15 phút/IP
exports.loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 5, // 5 requests
  message: {
    success: false,
    message: 'Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau 15 phút.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true // Chỉ đếm request thất bại
});

// Giới hạn đăng ký: 3 lần/24h/IP
exports.registerLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 giờ
  max: 3,
  message: {
    success: false,
    message: 'Quá nhiều lần đăng ký. Vui lòng thử lại sau 24 giờ.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Giới hạn chung: 100 lần/15 phút
exports.generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Quá nhiều request. Vui lòng thử lại sau.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

