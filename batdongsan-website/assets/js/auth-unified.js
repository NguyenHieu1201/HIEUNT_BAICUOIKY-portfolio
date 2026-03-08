/**
 * Unified Authentication System for HOME Bất động sản
 * Single source of truth for all pages
 * Credentials: user / 123456
 */

(function() {
    'use strict';

    const AUTH_CONFIG = {
        storageKey: 'bds_user',
        validUsername: 'user',
        validPassword: '123456'
    };

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', function() {
        initAuth();
    });

    function initAuth() {
        checkAuthStatus();
        setupEventListeners();
    }

    // Check if user is logged in
    function checkAuthStatus() {
        try {
            const userData = localStorage.getItem(AUTH_CONFIG.storageKey);
            if (userData) {
                const user = JSON.parse(userData);
                if (user && user.isLoggedIn) {
                    showUserUI(user);
                    return;
                }
            }
        } catch (e) {}
        showLoginUI();
    }

    // Show user logged in state
    function showUserUI(user) {
        const loginContainer = document.getElementById('login-btn-container');
        const userContainer = document.getElementById('user-info-container');
        
        if (loginContainer) loginContainer.classList.add('hidden');
        if (userContainer) {
            userContainer.classList.remove('hidden');
            userContainer.style.display = 'flex';
            const nameEl = document.getElementById('user-name');
            const avatarEl = document.getElementById('user-avatar');
            if (nameEl) nameEl.textContent = user.username || 'User';
            if (avatarEl) avatarEl.textContent = (user.username || 'U').charAt(0).toUpperCase();
        }
    }

    // Show login button state
    function showLoginUI() {
        const loginContainer = document.getElementById('login-btn-container');
        const userContainer = document.getElementById('user-info-container');
        
        if (loginContainer) loginContainer.classList.remove('hidden');
        if (userContainer) {
            userContainer.classList.add('hidden');
            userContainer.style.display = 'none';
        }
    }

    // Setup event listeners
    function setupEventListeners() {
        // Auth form submit
        const authForm = document.getElementById('auth-form');
        if (authForm) {
            authForm.addEventListener('submit', handleLogin);
        }

        // Login button
        const loginBtn = document.querySelector('#login-btn-container button');
        if (loginBtn) {
            loginBtn.addEventListener('click', openAuthModal);
        }

        // Close modal
        const closeBtn = document.querySelector('.auth-modal button[onclick*="closeAuthModal"]');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeAuthModal);
        }

        // Overlay click
        const overlay = document.getElementById('auth-modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', function(e) {
                if (e.target === this) closeAuthModal();
            });
        }

        // ESC key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeAuthModal();
        });

        // User dropdown toggle
        const userBtn = document.querySelector('#user-info-container button');
        if (userBtn) {
            userBtn.addEventListener('click', toggleUserDropdown);
        }

        // Click outside dropdown
        document.addEventListener('click', function(e) {
            const dropdown = document.getElementById('user-dropdown');
            const userBtn = document.querySelector('#user-info-container');
            if (dropdown && userBtn && !userBtn.contains(e.target)) {
                dropdown.classList.remove('show');
            }
        });
    }

    // Open auth modal
    function openAuthModal() {
        const overlay = document.getElementById('auth-modal-overlay');
        if (overlay) overlay.classList.add('open');
    }

    // Close auth modal
    function closeAuthModal() {
        const overlay = document.getElementById('auth-modal-overlay');
        if (overlay) overlay.classList.remove('open');
        
        const form = document.getElementById('auth-form');
        if (form) form.reset();
        
        const msg = document.getElementById('auth-message');
        if (msg) {
            msg.classList.add('hidden');
            msg.className = 'hidden';
        }
    }

    // Toggle user dropdown
    function toggleUserDropdown() {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) dropdown.classList.toggle('show');
    }

    // Handle login form submit
    function handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username')?.value.trim();
        const password = document.getElementById('password')?.value;

        if (!username || !password) {
            showMessage('Vui lòng nhập tên đăng nhập và mật khẩu!', 'error');
            return;
        }

        if (username === AUTH_CONFIG.validUsername && password === AUTH_CONFIG.validPassword) {
            const userData = { 
                isLoggedIn: true, 
                username: username, 
                loginTime: Date.now() 
            };
            localStorage.setItem(AUTH_CONFIG.storageKey, JSON.stringify(userData));
            showMessage('Đăng nhập thành công!', 'success');
            
            setTimeout(() => {
                closeAuthModal();
                showUserUI(userData);
            }, 1000);
        } else {
            showMessage('Tên đăng nhập hoặc mật khẩu không đúng!', 'error');
        }
    }

    // Show message
    function showMessage(text, type) {
        const msg = document.getElementById('auth-message');
        if (msg) {
            msg.textContent = text;
            msg.className = 'mb-4 p-3 rounded-lg text-sm ' + (type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200');
            msg.classList.remove('hidden');
        }
    }

    // Handle logout
    window.handleLogout = function() {
        if (confirm('Đăng xuất?')) {
            localStorage.removeItem(AUTH_CONFIG.storageKey);
            showLoginUI();
        }
    };

    // Handle contact property (require login)
    window.handleContactProperty = function(title) {
        try {
            const userData = localStorage.getItem(AUTH_CONFIG.storageKey);
            if (userData && JSON.parse(userData).isLoggedIn) {
                alert('Đang kết nối với chủ nhà...\n\n' + (title || 'Tin đăng') + '\nSĐT: 09xx xxx xxx');
                return;
            }
        } catch (e) {}
        alert('Vui lòng đăng nhập để liên hệ!');
        openAuthModal();
    };

    // Handle save property (require login)
    window.handleSaveProperty = function(btn) {
        try {
            const userData = localStorage.getItem(AUTH_CONFIG.storageKey);
            if (userData && JSON.parse(userData).isLoggedIn) {
                const icon = btn.querySelector('i');
                if (icon) {
                    icon.classList.toggle('far');
                    icon.classList.toggle('fas');
                    icon.classList.toggle('text-orange-500');
                }
                alert('Đã lưu tin!');
                return;
            }
        } catch (e) {}
        alert('Vui lòng đăng nhập để lưu tin!');
        openAuthModal();
    };

    // Expose functions globally
    window.openAuthModal = openAuthModal;
    window.closeAuthModal = closeAuthModal;
    window.toggleUserDropdown = toggleUserDropdown;
    window.checkAuthStatus = checkAuthStatus;

})();

