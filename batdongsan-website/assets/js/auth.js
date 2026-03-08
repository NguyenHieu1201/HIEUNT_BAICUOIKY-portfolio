/**
 * HOME Bất động sản - Authentication System
 * Login: user / 123456
 * Registration supported
 */
document.addEventListener('DOMContentLoaded', function() { Auth.init(); });

var AuthConfig = { 
    storageKey: 'bds_user', 
    usersKey: 'bds_users',
    validUsername: 'user', 
    validPassword: '123456' 
};

// Get all registered users
function getStoredUsers() {
    try {
        var users = localStorage.getItem(AuthConfig.usersKey);
        return users ? JSON.parse(users) : {};
    } catch(e) { return {}; }
}

// Save users to storage
function saveUsers(users) {
    localStorage.setItem(AuthConfig.usersKey, JSON.stringify(users));
}

// Check if username exists
function usernameExists(username) {
    var users = getStoredUsers();
    return users.hasOwnProperty(username.toLowerCase());
}

var Auth = {
    currentMode: 'login', // 'login' or 'register'
    
    init: function() { this.checkAuth(); this.bindEvents(); },
    
    checkAuth: function() {
        try {
            var userData = localStorage.getItem(AuthConfig.storageKey);
            if (userData) {
                var user = JSON.parse(userData);
                if (user && user.isLoggedIn === true) { this.updateHeader(true, user); return; }
            }
        } catch(e) { console.error('Auth error:', e); }
        this.updateHeader(false);
    },
    
    updateHeader: function(isLoggedIn, user) {
        var loginBtn = document.getElementById('login-btn');
        var registerBtn = document.getElementById('register-btn');
        var userContainer = document.getElementById('user-info-container');
        if (isLoggedIn && user) {
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';
            if (userContainer) {
                userContainer.style.display = 'flex';
                var userName = document.getElementById('user-name');
                var userAvatar = document.getElementById('user-avatar');
                if (userName) userName.textContent = user.username || 'User';
                if (userAvatar) userAvatar.textContent = (user.username || 'U').charAt(0).toUpperCase();
            }
        } else {
            if (loginBtn) loginBtn.style.display = 'flex';
            if (registerBtn) registerBtn.style.display = 'flex';
            if (userContainer) userContainer.style.display = 'none';
        }
    },
    
    bindEvents: function() {
        var loginBtn = document.getElementById('login-btn');
        var registerBtn = document.getElementById('register-btn');
        if (loginBtn) loginBtn.addEventListener('click', function() { Auth.openModal('login'); });
        if (registerBtn) registerBtn.addEventListener('click', function() { Auth.openModal('register'); });
        
        var closeBtn = document.querySelector('.auth-modal-close');
        if (closeBtn) closeBtn.addEventListener('click', function() { Auth.closeModal(); });
        
        var overlay = document.getElementById('auth-modal-overlay');
        if (overlay) overlay.addEventListener('click', function(e) { if (e.target === overlay) Auth.closeModal(); });
        
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') Auth.closeModal(); });
        
        var authForm = document.getElementById('auth-form');
        if (authForm) authForm.addEventListener('submit', function(e) { 
            e.preventDefault(); 
            if (Auth.currentMode === 'login') {
                Auth.handleLogin(e);
            } else {
                Auth.handleRegister(e);
            }
        });
        
        // Switch between login and register
        var switchToRegister = document.getElementById('switch-to-register');
        var switchToLogin = document.getElementById('switch-to-login');
        if (switchToRegister) switchToRegister.addEventListener('click', function(e) { 
            e.preventDefault(); 
            Auth.switchMode('register'); 
        });
        if (switchToLogin) switchToLogin.addEventListener('click', function(e) { 
            e.preventDefault(); 
            Auth.switchMode('login'); 
        });
        
        var logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', function() { Auth.logout(); });
        
        var userInfoBtn = document.getElementById('user-info-btn');
        var userDropdown = document.getElementById('user-dropdown');
        if (userInfoBtn && userDropdown) {
            userInfoBtn.addEventListener('click', function(e) { e.stopPropagation(); userDropdown.classList.toggle('show'); });
        }
        document.addEventListener('click', function(e) {
            var dropdown = document.getElementById('user-dropdown');
            var container = document.getElementById('user-info-container');
            if (dropdown && container && !container.contains(e.target)) dropdown.classList.remove('show');
        });
    },
    
    switchMode: function(mode) {
        this.currentMode = mode;
        var title = document.getElementById('auth-modal-title');
        var submitBtn = document.getElementById('auth-submit-btn');
        var switchLink = document.getElementById('auth-switch-link');
        var confirmPasswordGroup = document.getElementById('confirm-password-group');
        var emailGroup = document.getElementById('email-group');
        
        if (mode === 'register') {
            if (title) title.textContent = 'Đăng ký tài khoản';
            if (submitBtn) submitBtn.textContent = 'Đăng ký';
            if (switchLink) {
                switchLink.innerHTML = 'Đã có tài khoản? <a href="#" id="switch-to-login" class="text-orange-600 font-semibold hover:underline">Đăng nhập ngay</a>';
                document.getElementById('switch-to-login').addEventListener('click', function(e) { e.preventDefault(); Auth.switchMode('login'); });
            }
            if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'block';
            if (emailGroup) emailGroup.style.display = 'block';
        } else {
            if (title) title.textContent = 'Đăng nhập tài khoản';
            if (submitBtn) submitBtn.textContent = 'Đăng nhập';
            if (switchLink) {
                switchLink.innerHTML = 'Chưa có tài khoản? <a href="#" id="switch-to-register" class="text-orange-600 font-semibold hover:underline">Đăng ký ngay</a>';
                document.getElementById('switch-to-register').addEventListener('click', function(e) { e.preventDefault(); Auth.switchMode('register'); });
            }
            if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'none';
            if (emailGroup) emailGroup.style.display = 'none';
        }
        
        // Re-bind form submit
        var authForm = document.getElementById('auth-form');
        if (authForm) {
            authForm.removeEventListener('submit', Auth.formSubmitHandler);
            Auth.formSubmitHandler = function(e) {
                e.preventDefault();
                if (Auth.currentMode === 'login') {
                    Auth.handleLogin(e);
                } else {
                    Auth.handleRegister(e);
                }
            };
            authForm.addEventListener('submit', Auth.formSubmitHandler);
        }
        
        this.hideMessage();
    },
    
    formSubmitHandler: function(e) {
        e.preventDefault();
        if (Auth.currentMode === 'login') {
            Auth.handleLogin(e);
        } else {
            Auth.handleRegister(e);
        }
    },
    
    openModal: function(mode) {
        this.currentMode = mode || 'login';
        var overlay = document.getElementById('auth-modal-overlay');
        var modal = document.querySelector('.auth-modal');
        if (overlay) overlay.classList.add('open');
        if (modal) modal.classList.add('open');
        
        this.switchMode(this.currentMode);
        
        setTimeout(function() {
            var input = document.getElementById('username');
            if (input) input.focus();
        }, 300);
    },
    
    closeModal: function() {
        var overlay = document.getElementById('auth-modal-overlay');
        var modal = document.querySelector('.auth-modal');
        if (overlay) overlay.classList.remove('open');
        if (modal) modal.classList.remove('open');
        var form = document.getElementById('auth-form');
        if (form) form.reset();
        this.hideMessage();
    },
    
    handleLogin: function(e) {
        var username = document.getElementById('username');
        var password = document.getElementById('password');
        
        var usernameVal = username ? username.value.trim() : '';
        var passwordVal = password ? password.value : '';
        
        if (!usernameVal || !passwordVal) {
            this.showMessage('Vui lòng nhập đầy đủ thông tin!', 'error');
            return;
        }
        
        this.setLoading(true);
        
        // Check demo account first
        if (usernameVal === AuthConfig.validUsername && passwordVal === AuthConfig.validPassword) {
            var userData = { isLoggedIn: true, username: usernameVal, loginTime: Date.now() };
            localStorage.setItem(AuthConfig.storageKey, JSON.stringify(userData));
            this.showMessage('Đăng nhập thành công!', 'success');
            this.setLoading(false);
            setTimeout(function() {
                Auth.closeModal();
                Auth.updateHeader(true, userData);
            }, 1000);
            return;
        }
        
        // Check registered users
        var users = getStoredUsers();
        if (users[usernameVal.toLowerCase()] && users[usernameVal.toLowerCase()].password === passwordVal) {
            var userData = { isLoggedIn: true, username: usernameVal, loginTime: Date.now() };
            localStorage.setItem(AuthConfig.storageKey, JSON.stringify(userData));
            this.showMessage('Đăng nhập thành công!', 'success');
            this.setLoading(false);
            setTimeout(function() {
                Auth.closeModal();
                Auth.updateHeader(true, userData);
            }, 1000);
        } else {
            this.showMessage('Tên đăng nhập hoặc mật khẩu không đúng!', 'error');
            this.setLoading(false);
        }
    },
    
    handleRegister: function(e) {
        var username = document.getElementById('username');
        var password = document.getElementById('password');
        var confirmPassword = document.getElementById('confirm-password');
        var email = document.getElementById('email');
        
        var usernameVal = username ? username.value.trim() : '';
        var passwordVal = password ? password.value : '';
        var confirmPasswordVal = confirmPassword ? confirmPassword.value : '';
        var emailVal = email ? email.value.trim() : '';
        
        // Validation
        if (!usernameVal || !passwordVal || !confirmPasswordVal || !emailVal) {
            this.showMessage('Vui lòng nhập đầy đủ thông tin!', 'error');
            return;
        }
        
        if (usernameVal.length < 3) {
            this.showMessage('Tên đăng nhập phải có ít nhất 3 ký tự!', 'error');
            return;
        }
        
        if (passwordVal.length < 6) {
            this.showMessage('Mật khẩu phải có ít nhất 6 ký tự!', 'error');
            return;
        }
        
        if (passwordVal !== confirmPasswordVal) {
            this.showMessage('Mật khẩu xác nhận không khớp!', 'error');
            return;
        }
        
        // Check if username already exists
        if (usernameExists(usernameVal)) {
            this.showMessage('Tên đăng nhập đã tồn tại!', 'error');
            return;
        }
        
        // Check email format
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
            this.showMessage('Email không hợp lệ!', 'error');
            return;
        }
        
        this.setLoading(true);
        
        // Simulate network delay
        setTimeout(function() {
            // Save new user
            var users = getStoredUsers();
            users[usernameVal.toLowerCase()] = {
                username: usernameVal,
                email: emailVal,
                password: passwordVal,
                createdAt: Date.now()
            };
            saveUsers(users);
            
            // Auto login after register
            var userData = { isLoggedIn: true, username: usernameVal, loginTime: Date.now() };
            localStorage.setItem(AuthConfig.storageKey, JSON.stringify(userData));
            
            Auth.showMessage('Đăng ký thành công!', 'success');
            Auth.setLoading(false);
            
            setTimeout(function() {
                Auth.closeModal();
                Auth.updateHeader(true, userData);
            }, 1000);
        }, 1500);
    },
    
    logout: function() {
        if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
            localStorage.removeItem(AuthConfig.storageKey);
            Auth.updateHeader(false);
            Auth.showToast('Đăng xuất thành công!', 'success');
            setTimeout(function() { window.location.reload(); }, 500);
        }
    },
    
    showMessage: function(text, type) {
        var msg = document.getElementById('auth-message');
        if (msg) {
            msg.textContent = text;
            msg.className = 'auth-message ' + type;
            msg.style.display = 'block';
            if (type === 'success') {
                setTimeout(function() { msg.style.display = 'none'; }, 3000);
            }
        }
    },
    
    hideMessage: function() {
        var msg = document.getElementById('auth-message');
        if (msg) msg.style.display = 'none';
    },
    
    setLoading: function(loading) {
        var btn = document.getElementById('auth-submit-btn');
        if (btn) {
            if (loading) {
                btn.disabled = true;
                btn.innerHTML = '<span class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>Đang xử lý...';
            } else {
                btn.disabled = false;
                btn.innerHTML = Auth.currentMode === 'register' ? 'Đăng ký' : 'Đăng nhập';
            }
        }
    },
    
    showToast: function(message, type) {
        var existing = document.querySelector('.auth-toast');
        if (existing) existing.remove();
        var toast = document.createElement('div');
        toast.className = 'auth-toast fixed bottom-5 right-5 z-50 px-5 py-3 rounded-lg shadow-lg text-white font-medium';
        toast.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(function() {
            toast.style.opacity = '0';
            setTimeout(function() { toast.remove(); }, 300);
        }, 3000);
    },
    
    // Get stored user for dashboard
    getStoredUser: function() {
        try {
            var userData = localStorage.getItem(AuthConfig.storageKey);
            return userData ? JSON.parse(userData) : null;
        } catch(e) { return null; }
    }
};

window.Auth = Auth;
window.AuthConfig = AuthConfig;

