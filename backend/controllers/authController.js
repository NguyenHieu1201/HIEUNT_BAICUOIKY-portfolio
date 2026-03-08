/**
 * Auth Controller - Xử lý các logic liên quan đến authentication
 * Bao gồm: đăng ký, đăng nhập, xác thực email, refresh token
 */

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Cấu hình JWT
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';
const JWT_EXPIRES_IN = '15m'; // Access token hết hạn sau 15 phút
const JWT_REFRESH_EXPIRES_IN = '7d'; // Refresh token hết hạn sau 7 ngày

// Cấu hình nodemailer (sử dụng Gmail hoặc service khác)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

/**
 * Tạo JWT Token
 */
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

/**
 * Đăng ký tài khoản mới
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { email, phone, fullName, password } = req.body;

    // Kiểm tra email đã tồn tại
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email đã được sử dụng'
      });
    }

    // Kiểm tra SĐT đã tồn tại
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại đã được sử dụng'
      });
    }

    // Tạo verification token (6 số)
    const verificationToken = crypto.randomInt(100000, 999999).toString();
    const verificationExpires = Date.now() + 15 * 60 * 1000; // 15 phút

    // Tạo user mới
    const user = new User({
      email: email.toLowerCase(),
      phone,
      fullName,
      password,
      verificationToken,
      verificationExpires,
      isActive: false,
      isVerified: false
    });

    await user.save();

    // Gửi email xác thực
    try {
      await transporter.sendMail({
        from: '"HOME Bất động sản" <noreply@homebds.com>',
        to: email,
        subject: 'Xác thực tài khoản - HOME Bất động sản',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #f97316;">Xác thực tài khoản</h2>
            <p>Xin chào ${fullName},</p>
            <p>Cảm ơn bạn đã đăng ký tài khoản tại HOME Bất động sản.</p>
            <p>Mã xác thực của bạn là:</p>
            <h1 style="background: #f97316; color: white; padding: 15px; text-align: center; border-radius: 8px; letter-spacing: 5px;">${verificationToken}</h1>
            <p>Mã này có hiệu lực trong 15 phút.</p>
            <p>Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Lỗi gửi email:', emailError);
      // Vẫn trả về thành công nhưng thông báo lỗi email
    }

    res.status(201).json({
      success: true,
      message: 'Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.',
      data: {
        userId: user._id,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Lỗi đăng ký:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server. Vui lòng thử lại sau.'
    });
  }
};

/**
 * Xác thực email
 * POST /api/auth/verify-email
 */
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Mã xác thực là bắt buộc'
      });
    }

    // Tìm user với token còn hiệu lực
    const user = await User.findOne({
      verificationToken: token,
      verificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Mã xác thực không hợp lệ hoặc đã hết hạn'
      });
    }

    // Cập nhật trạng thái
    user.isVerified = true;
    user.isActive = true;
    user.verificationToken = null;
    user.verificationExpires = null;
    await user.save();

    res.json({
      success: true,
      message: 'Xác thực email thành công. Bạn có thể đăng nhập ngay bây giờ.'
    });

  } catch (error) {
    console.error('Lỗi xác thực email:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server. Vui lòng thử lại sau.'
    });
  }
};

/**
 * Đăng nhập
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email và mật khẩu là bắt buộc'
      });
    }

    // Tìm user và lấy cả password
    const user = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { phone: email }
      ]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không đúng'
      });
    }

    // Kiểm tra tài khoản có bị khóa không
    if (user.isLocked()) {
      const remainingTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Tài khoản bị tạm khóa. Vui lòng thử lại sau ${remainingTime} phút.`,
        lockUntil: user.lockUntil
      });
    }

    // Kiểm tra tài khoản đã được xác thực chưa
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản chưa được xác thực. Vui lòng kiểm tra email.',
        requiresVerification: true,
        email: user.email
      });
    }

    // So sánh password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incrementLoginAttempts();
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không đúng'
      });
    }

    // Reset số lần đăng nhập sai
    await user.resetLoginAttempts();

    // Tạo tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Lưu refresh token vào database
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    // Set cookie cho refresh token
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: rememberMe 
        ? 30 * 24 * 60 * 60 * 1000 // 30 ngày
        : 24 * 60 * 60 * 1000 // 1 ngày
    };

    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.json({
      success: true,
      message: 'Đăng nhập thành công',
      data: {
        accessToken,
        user: {
          id: user._id,
          email: user.email,
          phone: user.phone,
          fullName: user.fullName,
          role: user.role,
          avatar: user.avatar
        }
      }
    });

  } catch (error) {
    console.error('Lỗi đăng nhập:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server. Vui lòng thử lại sau.'
    });
  }
};

/**
 * Refresh token
 * POST /api/auth/refresh
 */
exports.refreshToken = async (req, res) => {
  try {
    // Lấy refresh token từ cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token không tồn tại'
      });
    }

    // Verify token
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    // Tìm user và kiểm tra refresh token
    const user = await User.findById(decoded.userId).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token không hợp lệ'
      });
    }

    // Tạo tokens mới
    const tokens = generateTokens(user._id);

    // Cập nhật refresh token
    user.refreshToken = tokens.refreshToken;
    await user.save();

    // Set cookie mới
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 ngày
    };

    res.cookie('refreshToken', tokens.refreshToken, cookieOptions);

    res.json({
      success: true,
      data: {
        accessToken: tokens.accessToken
      }
    });

  } catch (error) {
    console.error('Lỗi refresh token:', error);
    res.status(401).json({
      success: false,
      message: 'Refresh token không hợp lệ hoặc đã hết hạn'
    });
  }
};

/**
 * Đăng xuất
 * POST /api/auth/logout
 */
exports.logout = async (req, res) => {
  try {
    // Lấy user từ middleware (sau khi verify token)
    if (req.user) {
      await User.findByIdAndUpdate(req.user.userId, {
        refreshToken: null
      });
    }

    // Xóa cookie
    res.clearCookie('refreshToken');

    res.json({
      success: true,
      message: 'Đăng xuất thành công'
    });

  } catch (error) {
    console.error('Lỗi đăng xuất:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

/**
 * Gửi lại mã xác thực
 * POST /api/auth/resend-verification
 */
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Email không tồn tại'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Tài khoản đã được xác thực'
      });
    }

    // Tạo token mới
    const verificationToken = crypto.randomInt(100000, 999999).toString();
    const verificationExpires = Date.now() + 15 * 60 * 1000;

    user.verificationToken = verificationToken;
    user.verificationExpires = verificationExpires;
    await user.save();

    // Gửi email
    await transporter.sendMail({
      from: '"HOME Bất động sản" <noreply@homebds.com>',
      to: email,
      subject: 'Mã xác thực mới - HOME Bất động sản',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f97316;">Mã xác thực mới</h2>
          <p>Xin chào ${user.fullName},</p>
          <p>Dưới đây là mã xác thực mới của bạn:</p>
          <h1 style="background: #f97316; color: white; padding: 15px; text-align: center; border-radius: 8px; letter-spacing: 5px;">${verificationToken}</h1>
          <p>Mã này có hiệu lực trong 15 phút.</p>
        </div>
      `
    });

    res.json({
      success: true,
      message: 'Mã xác thực đã được gửi lại'
    });

  } catch (error) {
    console.error('Lỗi gửi lại mã xác thực:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

/**
 * Lấy thông tin user hiện tại
 * GET /api/auth/me
 */
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Người dùng không tồn tại'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Lỗi lấy thông tin user:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

