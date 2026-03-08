/**
 * authService.js - Service gọi API authentication
 * Sử dụng fetch với JWT token handling tự động
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/auth';

class AuthService {
  constructor() {
    this.accessToken = null;
  }

  /**
   * Khởi tạo - đọc token từ localStorage
   */
  init() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
    }
  }

  /**
   * Lưu access token
   */
  setAccessToken(token) {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', token);
    }
  }

  /**
   * Xóa token
   */
  clearTokens() {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
    }
  }

  /**
   * Lấy headers cho request
   */
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }
    
    return headers;
  }

  /**
   * Xử lý response - kiểm tra token hết hạn
   */
  async handleResponse(response) {
    const data = await response.json();
    
    // Nếu token hết hạn, thử refresh
    if (response.status === 401 && data.code === 'TOKEN_EXPIRED') {
      const refreshed = await this.refreshToken();
      if (refreshed) {
        // Retry request với token mới
        // (Cần implement retry logic)
      }
    }
    
    return data;
  }

  /**
   * Đăng ký tài khoản mới
   */
  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  /**
   * Xác thực email
   */
  async verifyEmail(token) {
    const response = await fetch(`${API_BASE_URL}/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    return this.handleResponse(response);
  }

  /**
   * Gửi lại mã xác thực
   */
  async resendVerification(email) {
    const response = await fetch(`${API_BASE_URL}/resend-verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return this.handleResponse(response);
  }

  /**
   * Đăng nhập
   */
  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // Để nhận cookie
      body: JSON.stringify(credentials)
    });
    
    const data = await this.handleResponse(response);
    
    if (data.success && data.data?.accessToken) {
      this.setAccessToken(data.data.accessToken);
    }
    
    return data;
  }

  /**
   * Refresh access token
   */
  async refreshToken() {
    try {
      const response = await fetch(`${API_BASE_URL}/refresh`, {
        method: 'POST',
        credentials: 'include' // Gửi cookie
      });
      
      const data = await response.json();
      
      if (data.success && data.data?.accessToken) {
        this.setAccessToken(data.data.accessToken);
        return true;
      }
      
      // Refresh thất bại, xóa token
      this.clearTokens();
      return false;
      
    } catch (error) {
      console.error('Refresh token error:', error);
      this.clearTokens();
      return false;
    }
  }

  /**
   * Đăng xuất
   */
  async logout() {
    try {
      await fetch(`${API_BASE_URL}/logout`, {
        method: 'POST',
        headers: this.getHeaders(),
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearTokens();
    }
  }

  /**
   * Lấy thông tin user hiện tại
   */
  async getMe() {
    const response = await fetch(`${API_BASE_URL}/me`, {
      headers: this.getHeaders()
    });
    return this.handleResponse(response);
  }

  /**
   * Kiểm tra đã đăng nhập chưa
   */
  isAuthenticated() {
    return !!this.accessToken;
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;

