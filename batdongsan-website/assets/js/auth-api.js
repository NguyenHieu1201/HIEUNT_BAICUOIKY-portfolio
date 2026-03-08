/**
 * auth-api.js - Tích hợp Đăng ký/Đăng nhập vào website static
 * Không thay đổi giao diện, chỉ thêm chức năng
 * 
 * Cách sử dụng:
 * 1. Thêm <script src="assets/js/auth-api.js"></script> vào trang
 * 2. Gọi AuthAPI.register(data) hoặc AuthAPI.login(data)
 */

// Cấu hình API
const AuthConfig = {
  apiUrl: 'http://localhost:5000/api/auth',
  storageKey: 'bds_user'
};

const AuthAPI = {
  /**
   * Đăng ký tài khoản mới
   * @param {Object} data - { email, phone, fullName, password, confirmPassword }
   * @returns {Promise}
   */
  async register(data) {
    try {
      const response = await fetch(`${AuthConfig.apiUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Đăng ký thất bại');
      }
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Đăng nhập
   * @param {Object} data - { email, password, rememberMe }
   * @returns {Promise}
   */
  async login(data) {
    try {
      const response = await fetch(`${AuthConfig.apiUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Đăng nhập thất bại');
      }
      
      // Lưu token
      if (result.data?.accessToken) {
        localStorage.setItem('accessToken', result.data.accessToken);
        localStorage.setItem('user', JSON.stringify(result.data.user));
      }
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Xác thực email
   * @param {string} token - Mã 6 số
   * @returns {Promise}
   */
  async verifyEmail(token) {
    try {
      const response = await fetch(`${AuthConfig.apiUrl}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Xác thực thất bại');
      }
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Đăng xuất
   */
  async logout() {
    try {
      const token = localStorage.getItem('accessToken');
      
      if (token) {
        await fetch(`${AuthConfig.apiUrl}/logout`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
    }
  },

  /**
   * Kiểm tra đã đăng nhập chưa
   */
  isLoggedIn() {
    return !!localStorage.getItem('accessToken');
  },

  /**
   * Lấy thông tin user hiện tại
   */
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Validate email
   */
  isValidEmail(email) {
    return /^\S+@\S+\.\S+$/.test(email);
  },

  /**
   * Validate phone Việt Nam
   */
  isValidPhone(phone) {
    return /^(0[3|5|7|8|9])[0-9]{8}$/.test(phone);
  },

  /**
   * Validate password strength
   */
  validatePassword(password) {
    if (password.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự';
    if (!/[A-Z]/.test(password)) return 'Mật khẩu phải có chữ hoa';
    if (!/[a-z]/.test(password)) return 'Mật khẩu phải có chữ thường';
    if (!/\d/.test(password)) return 'Mật khẩu phải có số';
    if (!/[@$!%*?&]/.test(password)) return 'Mật khẩu phải có ký tự đặc biệt';
    return null;
  }
};

// Export to window
window.AuthAPI = AuthAPI;

