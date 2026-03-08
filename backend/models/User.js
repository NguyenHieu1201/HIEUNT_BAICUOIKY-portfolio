/**
 * User Model - Schema cho MongoDB
 * Mô tả cấu trúc collection users trong database
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Thông tin đăng nhập
  email: {
    type: String,
    required: [true, 'Email là bắt buộc'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
  },
  phone: {
    type: String,
    required: [true, 'Số điện thoại là bắt buộc'],
    unique: true,
    trim: true,
    match: [/^(0[3|5|7|8|9])[0-9]{8}$/, 'Số điện thoại không hợp lệ']
  },
  password: {
    type: String,
    required: [true, 'Mật khẩu là bắt buộc'],
    minlength: [8, 'Mật khẩu phải có ít nhất 8 ký tự'],
    select: false // Không trả về password khi query
  },
  
  // Thông tin người dùng
  fullName: {
    type: String,
    required: [true, 'Họ tên là bắt buộc'],
    trim: true,
    maxlength: [100, 'Họ tên không được quá 100 ký tự']
  },
  avatar: {
    type: String,
    default: null
  },
  
  // Trạng thái tài khoản
  isActive: {
    type: Boolean,
    default: false // Chưa active, cần xác thực email
  },
  isVerified: {
    type: Boolean,
    default: false // Đã xác thực email
  },
  verificationToken: {
    type: String,
    default: null
  },
  verificationExpires: {
    type: Date,
    default: null
  },
  
  // Bảo mật
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    default: null
  },
  lastLogin: {
    type: Date,
    default: null
  },
  refreshToken: {
    type: String,
    default: null,
    select: false
  },
  passwordChangedAt: {
    type: Date,
    default: null
  },
  passwordResetToken: {
    type: String,
    default: null
  },
  passwordResetExpires: {
    type: Date,
    default: null
  },
  
  // Vai trò
  role: {
    type: String,
    enum: ['user', 'agent', 'admin'],
    default: 'user'
  },
  
  // Thông tin bổ sung
  address: {
    type: String,
    default: null
  },
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  }]
}, {
  timestamps: true, // Tự động thêm createdAt, updatedAt
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.refreshToken;
      delete ret.verificationToken;
      delete ret.passwordResetToken;
      return ret;
    }
  }
});

// Index để tối ưu truy vấn
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ createdAt: -1 });

/**
 * Hash password trước khi lưu
 */
userSchema.pre('save', async function(next) {
  // Chỉ hash password nếu nó được thay đổi
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * So sánh password
 * @param {string} candidatePassword - Password cần so sánh
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Kiểm tra tài khoản có bị khóa không
 */
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

/**
 * Tăng số lần đăng nhập sai
 */
userSchema.methods.incrementLoginAttempts = async function() {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    // Nếu đã hết thời gian khóa, reset
    return await this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Khóa sau 5 lần sai
  if (this.loginAttempts + 1 >= 5) {
    updates.$set = { lockUntil: Date.now() + 15 * 60 * 1000 }; // 15 phút
  }
  
  return await this.updateOne(updates);
};

/**
 * Reset số lần đăng nhập sai
 */
userSchema.methods.resetLoginAttempts = async function() {
  return await this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

// Virtual field cho userID
userSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

const User = mongoose.model('User', userSchema);

module.exports = User;

