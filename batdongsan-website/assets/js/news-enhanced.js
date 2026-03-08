/**
 * Enhanced News Functionality for News Listings
 * Modern UX improvements and mobile optimizations
 */

document.addEventListener('DOMContentLoaded', function() {
    initEnhancedNewsFilters();
    initNewsAnimations();
    initMobileFilterToggle();
    initCategoryHoverEffects();
    initNewsCardInteractions();
    initDateRangeValidation();
    loadInitialData();
});

// Initialize enhanced news filters with modern UX
function initEnhancedNewsFilters() {
    const filterForm = document.getElementById('filter-form');
    const chuyenMucSelect = document.getElementById('chuyen-muc');
    const tacGiaSelect = document.getElementById('tac-gia');
    const fromDateInput = document.getElementById('from-date');
    const toDateInput = document.getElementById('to-date');
    const keywordInput = document.getElementById('keyword');
    
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyNewsFilters();
        });
    }
    
    // Enhanced date range validation
    if (fromDateInput && toDateInput) {
        fromDateInput.addEventListener('change', function() {
            if (this.value && toDateInput.value && this.value > toDateInput.value) {
                toDateInput.value = this.value;
            }
            toDateInput.min = this.value;
        });
        
        toDateInput.addEventListener('change', function() {
            if (this.value && fromDateInput.value && this.value < fromDateInput.value) {
                fromDateInput.value = this.value;
            }
            fromDateInput.max = this.value;
        });
    }
    
    // Real-time filter updates
    const filterInputs = filterForm.querySelectorAll('select, input[type="text"], input[type="date"]');
    filterInputs.forEach(input => {
        input.addEventListener('change', debounce(applyNewsFilters, 300));
        input.addEventListener('input', debounce(applyNewsFilters, 300));
    });
    
    // Enhanced reset filters with animation
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            // Add loading animation
            const filterPanel = document.querySelector('.filter-panel');
            filterPanel.classList.add('loading');
            
            setTimeout(() => {
                filterForm.reset();
                applyNewsFilters();
                
                // Remove loading animation
                filterPanel.classList.remove('loading');
            }, 300);
        });
    }
}

// Initialize news animations with stagger effect
function initNewsAnimations() {
    const newsCards = document.querySelectorAll('.news-card');
    const categoryCards = document.querySelectorAll('.category-card');
    
    // Add stagger animation for better visual appeal
    newsCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    categoryCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.05}s`;
    });
    
    // Add intersection observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    newsCards.forEach(card => observer.observe(card));
    categoryCards.forEach(card => observer.observe(card));
}

// Initialize mobile filter toggle
function initMobileFilterToggle() {
    // Create mobile filter toggle button
    const filterHeader = document.querySelector('.filter-header');
    if (filterHeader && window.innerWidth <= 768) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'btn btn-outline mobile-filter-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-filter"></i> Bộ lọc';
        toggleBtn.style.marginTop = '10px';
        toggleBtn.style.width = '100%';
        
        const filterPanel = document.querySelector('.filter-panel');
        filterPanel.style.display = 'none';
        filterPanel.classList.add('mobile-collapsed');
        
        toggleBtn.addEventListener('click', function() {
            const isVisible = filterPanel.style.display === 'block';
            filterPanel.style.display = isVisible ? 'none' : 'block';
            filterPanel.classList.toggle('mobile-collapsed', isVisible);
            filterPanel.classList.toggle('mobile-expanded', !isVisible);
            
            this.innerHTML = isVisible ? 
                '<i class="fas fa-filter"></i> Bộ lọc' : 
                '<i class="fas fa-times"></i> Ẩn bộ lọc';
        });
        
        filterHeader.appendChild(toggleBtn);
    }
}

// Initialize category hover effects
function initCategoryHoverEffects() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        // Enhanced hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px) scale(1.02)';
            this.style.boxShadow = '0 15px 35px rgba(249, 115, 22, 0.25)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 25px rgba(249, 115, 22, 0.15)';
        });
        
        // Add ripple effect on click
        card.addEventListener('click', function(e) {
            createRippleEffect(this, e);
        });
    });
}

// Initialize news card interactions
function initNewsCardInteractions() {
    const newsCards = document.querySelectorAll('.news-card');
    
    newsCards.forEach(card => {
        // Enhanced hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px)';
            this.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
        });
        
        // Add click animation
        card.addEventListener('click', function(e) {
            // Only trigger if not clicking on button
            if (!e.target.closest('.btn')) {
                const link = this.querySelector('.btn');
                if (link) {
                    createRippleEffect(this, e);
                    setTimeout(() => {
                        window.location.href = link.href;
                    }, 200);
                }
            }
        });
    });
}

// Enhanced apply news filters with better UX
function applyNewsFilters() {
    const formData = new FormData(document.getElementById('filter-form'));
    const filters = {};
    
    // Collect filter values
    for (let [key, value] of formData.entries()) {
        if (value) filters[key] = value;
    }
    
    // Get all news cards
    const newsCards = document.querySelectorAll('.news-card');
    let visibleCount = 0;
    let visibleCards = [];
    
    newsCards.forEach(card => {
        const shouldShow = checkNewsFilters(card, filters);
        
        if (shouldShow) {
            card.style.display = 'block';
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            visibleCount++;
            visibleCards.push(card);
        } else {
            card.style.display = 'none';
        }
    });
    
    // Animate visible cards
    setTimeout(() => {
        visibleCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }, 50);
    
    // Update result count with animation
    updateNewsResultCount(visibleCount);
    
    // Update URL without reloading page
    updateNewsURL(filters);
}

// Enhanced check news filters with better matching
function checkNewsFilters(card, filters) {
    // Check category
    if (filters['chuyen-muc']) {
        const category = card.querySelector('.news-category').textContent.toLowerCase();
        const filterCategory = filters['chuyen-muc'].toLowerCase();
        if (!category.includes(filterCategory)) {
            return false;
        }
    }
    
    // Check author
    if (filters['tac-gia']) {
        const author = card.querySelector('.news-author').textContent.toLowerCase();
        const filterAuthor = filters['tac-gia'].toLowerCase();
        if (!author.includes(filterAuthor)) {
            return false;
        }
    }
    
    // Check date range
    if (filters['from-date'] || filters['to-date']) {
        const dateText = card.querySelector('.news-date').textContent;
        const date = extractNewsDate(dateText);
        
        if (filters['from-date']) {
            const fromDate = new Date(filters['from-date']);
            if (date < fromDate) {
                return false;
            }
        }
        
        if (filters['to-date']) {
            const toDate = new Date(filters['to-date']);
            if (date > toDate) {
                return false;
            }
        }
    }
    
    // Check keyword
    if (filters['keyword']) {
        const keyword = filters['keyword'].toLowerCase();
        const title = card.querySelector('h3').textContent.toLowerCase();
        const summary = card.querySelector('.news-summary').textContent.toLowerCase();
        
        if (!title.includes(keyword) && !summary.includes(keyword)) {
            return false;
        }
    }
    
    return true;
}

// Enhanced date extraction for news
function extractNewsDate(dateText) {
    // Handle format: "01/03/2024"
    const parts = dateText.split('/');
    if (parts.length === 3) {
        return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    return new Date();
}

// Enhanced result count update with animation
function updateNewsResultCount(count) {
    const resultCount = document.querySelector('.result-count');
    if (resultCount) {
        // Animate count change
        resultCount.style.transform = 'scale(1.1)';
        resultCount.style.transition = 'transform 0.2s ease';
        
        setTimeout(() => {
            resultCount.textContent = `${count} bài viết`;
            resultCount.style.transform = 'scale(1)';
        }, 200);
    }
}

// Update news URL without reloading page
function updateNewsURL(filters) {
    const url = new URL(window.location);
    Object.keys(filters).forEach(key => {
        if (filters[key]) {
            url.searchParams.set(key, filters[key]);
        } else {
            url.searchParams.delete(key);
        }
    });
    
    // Update browser history without reloading
    window.history.replaceState({}, '', url.toString());
}

// Enhanced initial data loading
function loadInitialData() {
    // Apply URL parameters if any
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.has('chuyen-muc')) {
        const chuyenMucSelect = document.getElementById('chuyen-muc');
        if (chuyenMucSelect) {
            chuyenMucSelect.value = urlParams.get('chuyen-muc');
        }
    }
    
    if (urlParams.has('tac-gia')) {
        const tacGiaSelect = document.getElementById('tac-gia');
        if (tacGiaSelect) {
            tacGiaSelect.value = urlParams.get('tac-gia');
        }
    }
    
    if (urlParams.has('from-date')) {
        const fromDateInput = document.getElementById('from-date');
        if (fromDateInput) {
            fromDateInput.value = urlParams.get('from-date');
        }
    }
    
    if (urlParams.has('to-date')) {
        const toDateInput = document.getElementById('to-date');
        if (toDateInput) {
            toDateInput.value = urlParams.get('to-date');
        }
    }
    
    if (urlParams.has('keyword')) {
        const keywordInput = document.getElementById('keyword');
        if (keywordInput) {
            keywordInput.value = urlParams.get('keyword');
        }
    }
    
    if (urlParams.has('sort')) {
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.value = urlParams.get('sort');
        }
    }
    
    // Apply filters based on URL parameters
    applyNewsFilters();
}

// Create ripple effect for click interactions
function createRippleEffect(element, event) {
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    const ripple = document.createElement('span');
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(249, 115, 22, 0.6)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.6s linear';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.pointerEvents = 'none';
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add CSS for ripple animation
function addRippleAnimation() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .news-card, .category-card {
            position: relative;
            overflow: hidden;
        }
        
        /* Enhanced focus styles for keyboard navigation */
        .news-card:focus-visible, .category-card:focus-visible {
            outline: 3px solid rgba(249, 115, 22, 0.4);
            outline-offset: 3px;
            box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        
        /* Better touch feedback for mobile */
        .news-card:active, .category-card:active {
            transform: translateY(-6px) scale(0.99);
            box-shadow: 0 15px 35px rgba(249, 115, 22, 0.2);
        }
    `;
    document.head.appendChild(style);
}

// Enhanced date range validation
function initDateRangeValidation() {
    const fromDateInput = document.getElementById('from-date');
    const toDateInput = document.getElementById('to-date');
    
    if (fromDateInput && toDateInput) {
        // Set default date range (last 30 days)
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        fromDateInput.max = today.toISOString().split('T')[0];
        toDateInput.max = today.toISOString().split('T')[0];
        
        // Set default values
        if (!fromDateInput.value) {
            fromDateInput.value = thirtyDaysAgo.toISOString().split('T')[0];
        }
        if (!toDateInput.value) {
            toDateInput.value = today.toISOString().split('T')[0];
        }
        
        // Update min/max when values change
        fromDateInput.addEventListener('change', function() {
            toDateInput.min = this.value;
            if (this.value > toDateInput.value) {
                toDateInput.value = this.value;
            }
        });
        
        toDateInput.addEventListener('change', function() {
            fromDateInput.max = this.value;
            if (this.value < fromDateInput.value) {
                fromDateInput.value = this.value;
            }
        });
    }
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for use in other files
window.BatdongsanNews = {
    initEnhancedNewsFilters,
    initNewsAnimations,
    initMobileFilterToggle,
    initCategoryHoverEffects,
    initNewsCardInteractions,
    applyNewsFilters,
    updateNewsURL,
    loadInitialData,
    createRippleEffect
};

// Initialize all features
addRippleAnimation();