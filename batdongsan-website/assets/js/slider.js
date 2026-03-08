// Property Slider functionality

document.addEventListener('DOMContentLoaded', function() {
    initPropertySlider();
});

// Initialize property slider
function initPropertySlider() {
    const sliderMain = document.querySelector('.slider-main');
    const sliderImages = document.querySelectorAll('.slider-image');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const indicators = document.querySelectorAll('.indicator');
    const thumbs = document.querySelectorAll('.thumb');
    
    if (!sliderMain || !sliderImages.length) return;
    
    let currentIndex = 0;
    const totalSlides = sliderImages.length;
    
    // Auto slide functionality
    let slideInterval = setInterval(() => {
        nextSlide();
    }, 5000);
    
    // Pause on hover
    sliderMain.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
    });
    
    sliderMain.addEventListener('mouseleave', () => {
        slideInterval = setInterval(() => {
            nextSlide();
        }, 5000);
    });
    
    // Navigation buttons
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoSlide();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoSlide();
        });
    }
    
    // Indicator clicks
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            goToSlide(index);
            resetAutoSlide();
        });
    });
    
    // Thumbnail clicks
    thumbs.forEach((thumb, index) => {
        thumb.addEventListener('click', () => {
            goToSlide(index);
            resetAutoSlide();
        });
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoSlide();
        } else if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoSlide();
        }
    });
    
    // Touch swipe for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    sliderMain.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    sliderMain.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        resetAutoSlide();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide(); // Swipe left
            } else {
                prevSlide(); // Swipe right
            }
        }
    }
    
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateSlider();
    }
    
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        updateSlider();
    }
    
    function goToSlide(index) {
        currentIndex = index;
        updateSlider();
    }
    
    function updateSlider() {
        // Update images
        sliderImages.forEach((img, index) => {
            if (index === currentIndex) {
                img.classList.add('active');
            } else {
                img.classList.remove('active');
            }
        });
        
        // Update indicators
        indicators.forEach((indicator, index) => {
            if (index === currentIndex) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
        
        // Update thumbnails
        thumbs.forEach((thumb, index) => {
            if (index === currentIndex) {
                thumb.classList.add('active');
            } else {
                thumb.classList.remove('active');
            }
        });
    }
    
    function resetAutoSlide() {
        clearInterval(slideInterval);
        slideInterval = setInterval(() => {
            nextSlide();
        }, 5000);
    }
}

// Image zoom functionality
function initImageZoom() {
    const sliderImages = document.querySelectorAll('.slider-image');
    
    sliderImages.forEach(img => {
        img.addEventListener('click', function() {
            if (this.classList.contains('zoomed')) {
                this.classList.remove('zoomed');
                this.style.transform = 'scale(1)';
            } else {
                this.classList.add('zoomed');
                this.style.transform = 'scale(2)';
            }
        });
        
        img.addEventListener('mousemove', function(e) {
            if (this.classList.contains('zoomed')) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const xPercent = (x / rect.width) * 100;
                const yPercent = (y / rect.height) * 100;
                
                this.style.transformOrigin = `${xPercent}% ${yPercent}%`;
            }
        });
        
        img.addEventListener('mouseleave', function() {
            if (this.classList.contains('zoomed')) {
                this.style.transformOrigin = 'center center';
            }
        });
    });
}

// Thumbnail navigation enhancement
function initThumbnailNavigation() {
    const thumbs = document.querySelectorAll('.thumb');
    const sliderMain = document.querySelector('.slider-main');
    
    if (!thumbs.length || !sliderMain) return;
    
    thumbs.forEach((thumb, index) => {
        thumb.addEventListener('mouseenter', function() {
            // Preview effect on hover
            this.style.transform = 'scale(1.1)';
        });
        
        thumb.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
        
        thumb.addEventListener('load', function() {
            // Preload full-size image
            const fullImage = new Image();
            fullImage.src = this.dataset.full || this.src.replace('-thumb', '');
        });
    });
}

// Export functions for use in other files
window.BatdongsanSlider = {
    initPropertySlider,
    initImageZoom,
    initThumbnailNavigation
};