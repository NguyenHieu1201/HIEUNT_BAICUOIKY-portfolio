/**
 * Auth Routes - Định nghĩa các endpoint liên quan đến authentication
 * Base URL: /api/auth
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, loginLimiter, registerLimiter, generalLimiter } = require('../middlewares/auth');
const { body, validationResult } = require('express-validator');

// Validation rules cho đăng ký
const registerValidation = [
  body('email')
    .isEmail().withMessage('Email không hợp lệ')
    .normalizeEmail()
    .trim(),
  body('phone')
    .matches(/^(0[3|5|7|8|9])[0-9]{8}$/)
    .withMessage('Số điện thoại không hợp lệ')
    .trim(),
  body('fullName')
    .isLength({ min: 2, max: 100 })
    .withMessage('Họ tên phải từ 2-100 ký tự')
    .trim()
    .escape(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Mật khẩu phải có ít nhất 8 ký tự')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Mật khẩu phải có chữ hoa, chữ thường, số và ký tự đặc biệt'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Mật khẩu xác nhận không khớp');
      }
      return true;
    })
];

// Validation rules cho đăng nhập
const loginValidation = [
  body('email')
    .not().isEmpty()
    .withMessage('Email là bắt buộc')
    .trim(),
  body('password')
    .not().isEmpty()
    .withMessage('Mật khẩu là bắt buộc')
];

// Validation rules cho xác thực email
const verifyValidation = [
  body('token')
    .isLength({ min: 6, max: 6 })
    .withMessage('Mã xác thực phải 6 số')
    .isNumeric()
    .withMessage('Mã xác thực phải là số')
];

/**
 * Middleware validate - Kiểm tra kết quả validation
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

// ======================
// PUBLIC ROUTES
// ======================

/**
 * @route   POST /api/auth/register
 * @desc    Đăng ký tài khoản mới
 * @access  Public
 */
router.post('/register', registerLimiter, registerValidation, validate, authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Đăng nhập
 * @access  Public
 */
router.post('/login', loginLimiter, loginValidation, validate, authController.login);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Xác thực email
 * @access  Public
 */
router.post('/verify-email', verifyValidation, validate, authController.verifyEmail);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Gửi lại mã xác thực
 * @access  Public
 */
router.post('/resend-verification', 
  body('email').isEmail().withMessage('Email không hợp lệ'),
  validate,
  authController.resendVerification
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (cần refresh token trong cookie)
 */
router.post('/refresh', authController.refreshToken);

// ======================
// PROTECTED ROUTES
// ======================

/**
 * @route   POST /api/auth/logout
 * @desc    Đăng xuất
 * @access  Private
 */
router.post('/logout', verifyToken, authController.logout);

/**
 * @route   GET /api/auth/me
 * @desc    Lấy thông tin user hiện tại
 * @access  Private
 */
router.get('/me', verifyToken, authController.getMe);

module.exports = router;

