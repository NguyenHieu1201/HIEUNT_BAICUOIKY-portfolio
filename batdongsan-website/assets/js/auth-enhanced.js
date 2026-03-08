/**
 * Enhanced Authentication System for Batdongsan.vn
 * Client-side login/logout with localStorage/sessionStorage
 * Modern UI with modal, remember me, loading states, and responsive design
 */

document.addEventListener('DOMContentLoaded', function() {
    initAuthSystem();
});

// Initialize authentication system
function initAuthSystem() {
    // Check if user is already logged in
    checkAuthStatus();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup dropdown toggle
    setupDropdownToggle();
}

// Check authentication status on page load
function checkAuthStatus() {
    const user = getStoredUser();
    
    if (user && isUserValid(user)) {
        showUserInterface(user);
    } else {
        showLoginInterface();
        clearStoredUser(); // Clear invalid/expired user data
    }
}

// Get stored user from localStorage or sessionStorage
function getStoredUser() {
    try {
        // Try localStorage first (remember me)
        const stored = localStorage.getItem('batdongsan_user');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Try sessionStorage (session only)
        const sessionStored = sessionStorage.getItem('batdongsan_user');
        if (sessionStored) {
            return JSON.parse(sessionStored);
        }
        
        return null;
    } catch (error) {
        console.error('Error reading stored user:', error);
        return null;
    }
}

// Check if user data is valid and not expired
function isUserValid(user) {
    if (!user || !user.username || !user.loginTime) {
        return false;
    }
    
    // Check if login time is not too old (24 hours max)
    const now = Date.now();
    const loginTime = new Date(user.loginTime).getTime();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    return (now - loginTime) < maxAge;
}

// Show user interface (avatar + dropdown)
function showUserInterface(user) {
    const loginBtn = document.getElementById('login-btn');
    const userInfo = document.getElementById('user-info-container');
    const userName = document.getElementById('user-name');
    const userAvatar = document.getElementById('user-avatar');
    
    if (loginBtn) loginBtn.style.display = 'none';
    if (userInfo) userInfo.style.display = 'block';
    if (userName) userName.textContent = user.username;
    if (userAvatar) userAvatar.textContent = getInitials(user.username);
    
    // Add welcome message
    showToast('Xin chào ' + user.username + '! Bạn đã đăng nhập thành công.', 'success');
}

// Show login interface (login button)
function showLoginInterface() {
    const loginBtn = document.getElementById('login-btn');
    const userInfo = document.getElementById('user-info-container');
    
    if (loginBtn) loginBtn.style.display = 'block';
    if (userInfo) userInfo.style.display = 'none';
}

// Setup event listeners for auth elements
function setupEventListeners() {
    // Login button click
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            openAuthModal('login');
        });
    }
    
    // Modal close buttons
    const closeButtons = document.querySelectorAll('.auth-modal-close, .auth-modal-overlay');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Don't close if clicking inside modal content
            if (e.target.classList.contains('auth-modal-overlay')) {
                closeAuthModal();
            } else {
                closeAuthModal();
            }
        });
    });
    
    // Modal ESC key close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAuthModal();
        }
    });
    
    // Form submit
    const authForm = document.getElementById('auth-form');
    if (authForm) {
        authForm.addEventListener('submit', handleAuthSubmit);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Remember me checkbox
    const rememberCheckbox = document.getElementById('remember-me');
    if (rememberCheckbox) {
        rememberCheckbox.addEventListener('change', function() {
            const label = document.querySelector('.auth-form-checkbox-label');
            if (this.checked) {
                label.style.color = '#f97316';
                label.style.fontWeight = '600';
            } else {
                label.style.color = '#6b7280';
                label.style.fontWeight = 'normal';
            }
        });
    }
}

// Setup dropdown toggle for user info
function setupDropdownToggle() {
    const userInfoBtn = document.getElementById('user-info-btn');
    const dropdown = document.getElementById('user-dropdown');
    
    if (userInfoBtn && dropdown) {
        userInfoBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userInfoBtn.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.remove('show');
            }
        });
    }
}

// Open authentication modal
function openAuthModal(type = 'login') {
    const overlay = document.getElementById('auth-modal-overlay');
    const modal = document.querySelector('.auth-modal');
    const title = document.querySelector('.auth-modal-header h2');
    const submitBtn = document.querySelector('.auth-form-submit');
    
    if (overlay && modal && title && submitBtn) {
        overlay.classList.add('open');
        modal.style.display = 'block';
        
        // Set modal content based on type
        if (type === 'login') {
            title.textContent = 'Đăng nhập tài khoản';
            submitBtn.textContent = 'Đăng nhập';
            submitBtn.classList.remove('signup-mode');
        }
        
        // Focus first input
        const firstInput = document.querySelector('.auth-form-input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 300);
        }
    }
}

// Close authentication modal
function closeAuthModal() {
    const overlay = document.getElementById('auth-modal-overlay');
    const modal = document.querySelector('.auth-modal');
    
    if (overlay && modal) {
        overlay.classList.remove('open');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
    
    // Reset form
    const form = document.getElementById('auth-form');
    if (form) {
        form.reset();
        clearFormErrors();
        hideMessage();
    }
}

// Handle form submission
async function handleAuthSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const username = form.username.value.trim();
    const password = form.password.value;
    const rememberMe = form.remember_me.checked;
    
    // Validate form
    if (!validateForm(username, password)) {
        return;
    }
    
    // Show loading state
    setLoadingState(true);
    
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check credentials (hard-coded for demo)
        if (validateCredentials(username, password)) {
            // Login successful
            const user = {
                username: username,
                isLoggedIn: true,
                loginTime: new Date().toISOString(),
                rememberMe: rememberMe
            };
            
            // Store user data
            saveUser(user, rememberMe);
            
            // Show success message and update UI
            showMessage('Đăng nhập thành công!', 'success');
            setTimeout(() => {
                closeAuthModal();
                showUserInterface(user);
                setLoadingState(false);
            }, 1000);
            
        } else {
            // Login failed
            showMessage('Tên đăng nhập hoặc mật khẩu không đúng.', 'error');
            setLoadingState(false);
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Có lỗi xảy ra, vui lòng thử lại sau.', 'error');
        setLoadingState(false);
    }
}

// Validate form fields
function validateForm(username, password) {
    clearFormErrors();
    hideMessage();
    
    if (!username) {
        showFieldError('username', 'Vui lòng nhập tên đăng nhập');
        return false;
    }
    
    if (!password) {
        showFieldError('password', 'Vui lòng nhập mật khẩu');
        return false;
    }
    
    if (password.length < 4) {
        showFieldError('password', 'Mật khẩu phải có ít nhất 4 ký tự');
        return false;
    }
    
    return true;
}

// Validate credentials (hard-coded for demo)
function validateCredentials(username, password) {
    // Hard-coded credentials for demo
    const validCredentials = [
        { username: 'admin', password: '123456' },
        { username: 'user', password: 'password' },
        { username: 'demo', password: 'demo123' }
    ];
    
    return validCredentials.some(cred => 
        cred.username === username && cred.password === password
    );
}

// Save user to storage
function saveUser(user, rememberMe) {
    const userData = {
        username: user.username,
        isLoggedIn: true,
        loginTime: user.loginTime,
        rememberMe: rememberMe
    };
    
    if (rememberMe) {
        localStorage.setItem('batdongsan_user', JSON.stringify(userData));
        // Clear sessionStorage if remember me is checked
        sessionStorage.removeItem('batdongsan_user');
    } else {
        sessionStorage.setItem('batdongsan_user', JSON.stringify(userData));
        // Clear localStorage if remember me is not checked
        localStorage.removeItem('batdongsan_user');
    }
}

// Clear stored user data
function clearStoredUser() {
    localStorage.removeItem('batdongsan_user');
    sessionStorage.removeItem('batdongsan_user');
}

// Handle logout
function handleLogout() {
    // Show confirmation
    if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
        clearStoredUser();
        showLoginInterface();
        closeAuthModal();
        showToast('Đăng xuất thành công!', 'success');
    }
}

// Show error/success message
function showMessage(text, type = 'error') {
    const message = document.getElementById('auth-message');
    if (message) {
        message.textContent = text;
        message.className = `auth-message ${type}`;
        message.style.display = 'block';
    }
}

// Hide message
function hideMessage() {
    const message = document.getElementById('auth-message');
    if (message) {
        message.style.display = 'none';
    }
}

// Show field error
function showFieldError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const label = input.parentElement.querySelector('.auth-form-label');
    
    if (input) {
        input.classList.add('error');
        input.focus();
    }
    
    if (label) {
        label.style.color = '#ef4444';
        label.textContent = message;
        
        // Reset label text after 3 seconds
        setTimeout(() => {
            if (fieldName === 'username') {
                label.textContent = 'Tên đăng nhập';
            } else {
                label.textContent = 'Mật khẩu';
            }
            label.style.color = '#374151';
        }, 3000);
    }
}

// Clear form errors
function clearFormErrors() {
    const inputs = document.querySelectorAll('.auth-form-input');
    const labels = document.querySelectorAll('.auth-form-label');
    
    inputs.forEach(input => input.classList.remove('error'));
    labels.forEach(label => {
        label.style.color = '#374151';
        if (label.textContent.includes('Tên đăng nhập')) {
            label.textContent = 'Tên đăng nhập';
        } else if (label.textContent.includes('Mật khẩu')) {
            label.textContent = 'Mật khẩu';
        }
    });
}

// Set loading state
function setLoadingState(loading) {
    const submitBtn = document.querySelector('.auth-form-submit');
    const spinner = document.querySelector('.auth-form-submit .spinner');
    
    if (submitBtn && spinner) {
        if (loading) {
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
            submitBtn.innerHTML = '<span class="spinner"></span>Đang xử lý...';
        } else {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = '<span class="spinner"></span>Đăng nhập';
        }
    }
}

// Get user initials for avatar
function getInitials(username) {
    if (!username) return 'U';
    const names = username.split(' ');
    if (names.length === 1) {
        return names[0].charAt(0).toUpperCase();
    }
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
}

// Show toast notification
function showToast(message, type = 'success') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Add styles
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.background = type === 'success' ? '#10b981' : '#ef4444';
    toast.style.color = 'white';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = '12px';
    toast.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.2)';
    toast.style.zIndex = '9999';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s ease';
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 10);
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Export functions for use in other files
window.BatdongsanAuth = {
    initAuthSystem,
    checkAuthStatus,
    showUserInterface,
    showLoginInterface,
    openAuthModal,
    closeAuthModal,
    handleLogout,
    showToast
};