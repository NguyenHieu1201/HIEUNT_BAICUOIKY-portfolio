/**
 * Enhanced Categories Functionality for Quick Categories
 * Modern UX improvements and accessibility enhancements
 */

document.addEventListener('DOMContentLoaded', function() {
    initEnhancedCategories();
    initCategoryAnimations();
    initAccessibilityFeatures();
});

// Initialize enhanced categories with modern UX
function initEnhancedCategories() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        // Add click animation
        card.addEventListener('click', function(e) {
            // Add ripple effect
            createRippleEffect(this, e);
            
            // Add active state animation
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
        
        // Add hover effects with better performance
        card.addEventListener('mouseenter', function() {
            // Enhance hover effect
            this.style.transform = 'translateY(-10px) scale(1.02)';
            this.style.boxShadow = '0 20px 40px rgba(249, 115, 22, 0.25)';
        });
        
        card.addEventListener('mouseleave', function() {
            // Reset hover effect
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 12px 30px rgba(249, 115, 22, 0.15)';
        });
    });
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
        
        .category-card {
            position: relative;
            overflow: hidden;
        }
        
        /* Enhanced focus styles for keyboard navigation */
        .category-card:focus-visible {
            outline: 3px solid rgba(249, 115, 22, 0.4);
            outline-offset: 3px;
            box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        
        /* Better touch feedback for mobile */
        .category-card:active {
            transform: translateY(-6px) scale(0.99);
            box-shadow: 0 15px 35px rgba(249, 115, 22, 0.2);
        }
    `;
    document.head.appendChild(style);
}

// Initialize category animations with stagger effect
function initCategoryAnimations() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    // Add stagger animation for better visual appeal
    categoryCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        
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
        
        observer.observe(card);
    });
}

// Initialize accessibility features
function initAccessibilityFeatures() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        // Add ARIA attributes
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', card.querySelector('span').textContent);
        
        // Add keyboard navigation support
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
        
        // Add screen reader improvements
        const icon = card.querySelector('i');
        if (icon) {
            icon.setAttribute('aria-hidden', 'true');
        }
    });
    
    // Add skip link for keyboard users
    const quickCategories = document.querySelector('.quick-categories');
    if (quickCategories) {
        const skipLink = document.createElement('a');
        skipLink.href = '#featured-properties';
        skipLink.textContent = 'Bỏ qua danh mục nhanh';
        skipLink.className = 'sr-only focus:not-sr-only';
        skipLink.style.position = 'absolute';
        skipLink.style.left = '-9999px';
        skipLink.style.top = 'auto';
        skipLink.style.width = '1px';
        skipLink.style.height = '1px';
        skipLink.style.overflow = 'hidden';
        skipLink.style.zIndex = '9999';
        
        quickCategories.insertBefore(skipLink, quickCategories.firstChild);
        
        skipLink.addEventListener('focus', function() {
            this.style.left = '10px';
            this.style.width = 'auto';
            this.style.height = 'auto';
        });
    }
}

// Enhanced hover effects with gradient animation
function enhanceHoverEffects() {
    const style = document.createElement('style');
    style.textContent = `
        /* Enhanced gradient animation */
        .category-card::after {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            transition: left 0.5s;
        }
        
        .category-card:hover::after {
            left: 100%;
        }
        
        /* Subtle shadow animation */
        .category-card {
            will-change: transform, box-shadow;
        }
        
        /* Better mobile touch feedback */
        @media (hover: none) and (pointer: coarse) {
            .category-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 8px 25px rgba(249, 115, 22, 0.15);
            }
        }
    `;
    document.head.appendChild(style);
}

// Performance optimization for scroll animations
function optimizeScrollPerformance() {
    let ticking = false;
    
    const categoryCards = document.querySelectorAll('.category-card');
    
    function updateAnimations() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        
        categoryCards.forEach(card => {
            const cardTop = card.getBoundingClientRect().top + scrollTop;
            const cardHeight = card.offsetHeight;
            
            if (scrollTop + windowHeight - 100 > cardTop) {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }
        });
        
        ticking = false;
    }
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateAnimations);
            ticking = true;
        }
    }, { passive: true });
}

// Initialize all enhanced features
function initAllEnhancedFeatures() {
    addRippleAnimation();
    enhanceHoverEffects();
    optimizeScrollPerformance();
}

// Export functions for use in other files
window.BatdongsanCategories = {
    initEnhancedCategories,
    initCategoryAnimations,
    initAccessibilityFeatures,
    createRippleEffect,
    initAllEnhancedFeatures
};

// Initialize all features
initAllEnhancedFeatures();