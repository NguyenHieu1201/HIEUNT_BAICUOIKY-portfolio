# HOME Bất động sản - Hệ thống Authentication

## 📋 Tổng quan

Hệ thống đăng nhập/đăng ký đầy đủ cho website bất động sản.

### Tech Stack
- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Frontend**: React/Next.js + Tailwind CSS
- **Authentication**: JWT (Access Token + Refresh Token)
- **Security**: bcrypt, express-validator, rate limiting

---

## 📁 Cấu trúc Project

```
HOME-BDS/
├── backend/
│   ├── models/
│   │   └── User.js          # Schema User MongoDB
│   ├── controllers/
│   │   └── authController.js # Logic xử lý auth
│   ├── routes/
│   │   └── auth.js          # API endpoints
│   ├── middlewares/
│   │   └── auth.js          # JWT verification, rate limit
│   ├── package.json
│   └── server.js            # Entry point
│
├── frontend/
│   ├── components/
│   │   └── AuthModal.jsx    # Modal UI đăng nhập/đăng ký
│   └── services/
│       └── authService.js    # Gọi API
│
└── batdongsan-website/       # Website hiện tại (static)
```

---

## 🚀 Cách cài đặt và chạy

### 1. Yêu cầu
- Node.js 18+
- MongoDB (local hoặc MongoDB Atlas)
- npm hoặc yarn

### 2. Cài đặt Backend

```bash
cd backend

# Cài đặt dependencies
npm install

# Tạo file .env
cp .env.example .env
```

### 3. Cấu hình .env

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/home-bds

# JWT
JWT_SECRET=your-super-secret-key-change-in-production

# Email (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (cho CORS)
FRONTEND_URL=http://localhost:3000
```

### 4. Chạy Backend

```bash
# Development mode
npm run dev

# Hoặc production
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

---

## 📡 API Endpoints

### Public Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/auth/register` | Đăng ký tài khoản |
| POST | `/api/auth/login` | Đăng nhập |
| POST | `/api/auth/verify-email` | Xác thực email (6 số) |
| POST | `/api/auth/resend-verification` | Gửi lại mã xác thực |
| POST | `/api/auth/refresh` | Refresh access token |

### Protected Endpoints (Cần JWT)

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/auth/logout` | Đăng xuất |
| GET | `/api/auth/me` | Lấy thông tin user |

---

## 🔐 Validation Rules

### Đăng ký (Register)
- **Email**: Hợp lệ, unique
- **SĐT**: 10 số, unique (format: 0xxx xxx xxx)
- **Họ tên**: 2-100 ký tự
- **Mật khẩu**: 
  - Ít nhất 8 ký tự
  - Có chữ hoa (A-Z)
  - Có chữ thường (a-z)
  - Có số (0-9)
  - Có ký tự đặc biệt (@$!%*?&)

### Đăng nhập (Login)
- **Email/SĐT**: Bắt buộc
- **Mật khẩu**: Bắt buộc
- **Khóa**: Sau 5 lần sai password = khóa 15 phút

---

## 🧪 Test API

### Sử dụng Postman hoặc cURL

```bash
# 1. Đăng ký
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phone": "0912345678",
    "fullName": "Nguyễn Văn A",
    "password": "Test@1234",
    "confirmPassword": "Test@1234"
  }'

# 2. Xác thực email (thay 123456 bằng mã nhận được)
curl -X POST http://localhost:5000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token": "123456"}'

# 3. Đăng nhập
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234",
    "rememberMe": true
  }' \
  -c cookies.txt

# 4. Lấy thông tin user (cần access token)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# 5. Refresh token
curl -X POST http://localhost:5000/api/auth/refresh \
  -b cookies.txt

# 6. Đăng xuất
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🎨 Frontend Integration

### Sử dụng AuthModal Component

```jsx
// pages/_app.js (Next.js)
import AuthModal from '../components/AuthModal';

function MyApp({ Component, pageProps }) {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');

  return (
    <>
      <Component {...pageProps} />
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)}
        initialTab={authTab}
      />
    </>
  );
}

// Trong component khác
<button onClick={() => setIsAuthOpen(true)}>
  Đăng nhập
</button>
```

### Sử dụng Auth Service

```javascript
import authService from '../services/authService';

// Khởi tạo
authService.init();

// Đăng nhập
const result = await authService.login({
  email: 'test@example.com',
  password: 'Test@1234',
  rememberMe: true
});

if (result.success) {
  // Đã đăng nhập
  const user = result.data.user;
}

// Kiểm tra đăng nhập
if (authService.isAuthenticated()) {
  // User đã đăng nhập
}

// Đăng xuất
await authService.logout();
```

---

## 🔒 Bảo mật

1. **Password**: bcrypt hash với salt 12
2. **JWT**: 
   - Access token: 15 phút
   - Refresh token: 7 ngày (lưu trong httpOnly cookie)
3. **Rate Limiting**:
   - Login: 5 lần/15 phút/IP
   - Register: 3 lần/24h/IP
   - General: 100 lần/15 phút
4. **Validation**: express-validator với custom rules
5. **Email Verification**: OTP 6 số, hết hạn sau 15 phút

---

## 📝 Các tính năng đã implement

- [x] Đăng ký với validation đầy đủ
- [x] Xác thực email (OTP 6 số)
- [x] Đăng nhập với "Nhớ tôi" (30 ngày)
- [x] Khóa tài khoản sau 5 lần sai password (15 phút)
- [x] JWT Access + Refresh token
- [x] httpOnly cookie cho refresh token
- [x] Rate limiting
- [x] UI Modal đẹp responsive
- [x] Social login buttons (UI only)

---

## 📞 Hỗ trợ

Nếu có câu hỏi, vui lòng liên hệ: info@homebds.com

