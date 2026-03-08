/**
 * Enhanced Filter Functionality for Property Listings
 * Modern UX improvements and mobile optimizations
 */

document.addEventListener('DOMContentLoaded', function() {
    initEnhancedFilterForm();
    initSortFunctionality();
    initPagination();
    initMobileFilterToggle();
    initClearButtons();
    loadInitialData();
});

// Initialize enhanced filter form with modern UX
function initEnhancedFilterForm() {
    const filterForm = document.getElementById('filter-form');
    const tinhSelect = document.getElementById('tinh');
    const huyenSelect = document.getElementById('huyen');
    
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyFilters();
        });
    }
    
    // Enhanced district loading with animation
    if (tinhSelect && huyenSelect) {
        tinhSelect.addEventListener('change', function() {
            const selectedTinh = this.value;
            loadDistricts(selectedTinh, huyenSelect);
        });
    }
    
    // Enhanced reset filters with animation
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            // Add loading animation
            const filterPanel = document.querySelector('.filter-panel');
            filterPanel.classList.add('loading');
            
            setTimeout(() => {
                filterForm.reset();
                huyenSelect.innerHTML = '<option value="">Quận/Huyện</option>';
                applyFilters();
                
                // Remove loading animation
                filterPanel.classList.remove('loading');
            }, 300);
        });
    }
    
    // Real-time filter updates
    const filterInputs = filterForm.querySelectorAll('select, input[type="number"], input[type="checkbox"]');
    filterInputs.forEach(input => {
        input.addEventListener('change', debounce(applyFilters, 300));
        input.addEventListener('input', debounce(applyFilters, 300));
    });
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

// Initialize clear buttons for inputs
function initClearButtons() {
    const priceInputs = document.querySelectorAll('input[name="price-min"], input[name="price-max"]');
    const areaInputs = document.querySelectorAll('input[name="area-min"], input[name="area-max"]');
    
    [priceInputs, areaInputs].forEach(inputs => {
        inputs.forEach(input => {
            // Create clear button
            const clearBtn = document.createElement('button');
            clearBtn.className = 'clear-input';
            clearBtn.innerHTML = '<i class="fas fa-times"></i>';
            clearBtn.title = 'Xóa';
            
            // Position clear button
            input.style.paddingRight = '36px';
            input.parentNode.style.position = 'relative';
            input.parentNode.appendChild(clearBtn);
            
            // Clear button functionality
            clearBtn.addEventListener('click', function() {
                input.value = '';
                input.focus();
                applyFilters();
            });
            
            // Show/hide clear button based on input value
            input.addEventListener('input', function() {
                clearBtn.style.display = this.value ? 'block' : 'none';
            });
        });
    });
}

// Enhanced apply filters with better UX
function applyFilters() {
    const formData = new FormData(document.getElementById('filter-form'));
    const filters = {};
    
    // Collect filter values
    for (let [key, value] of formData.entries()) {
        if (value) filters[key] = value;
    }
    
    // Get all property cards
    const propertyCards = document.querySelectorAll('.property-card');
    let visibleCount = 0;
    let visibleCards = [];
    
    propertyCards.forEach(card => {
        const shouldShow = checkFilters(card, filters);
        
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
    updateResultCount(visibleCount);
    
    // Update URL without reloading page
    updateURL(filters);
}

// Enhanced check filters with better matching
function checkFilters(card, filters) {
    // Check property type
    if (filters.loai) {
        const propertyType = card.dataset.type || 'can-ho'; // Default type
        if (propertyType !== filters.loai) {
            return false;
        }
    }
    
    // Check location with better matching
    if (filters.tinh) {
        const location = card.querySelector('.property-location span').textContent.toLowerCase();
        const tinh = filters.tinh.toLowerCase();
        if (!location.includes(tinh)) {
            return false;
        }
    }
    
    // Check price range with better parsing
    if (filters['price-min'] || filters['price-max']) {
        const priceText = card.querySelector('.price').textContent;
        const price = extractPrice(priceText);
        
        if (filters['price-min'] && price < parseFloat(filters['price-min'])) {
            return false;
        }
        
        if (filters['price-max'] && price > parseFloat(filters['price-max'])) {
            return false;
        }
    }
    
    // Check area range with better parsing
    if (filters['area-min'] || filters['area-max']) {
        const areaText = card.querySelector('.area').textContent;
        const area = extractArea(areaText);
        
        if (filters['area-min'] && area < parseFloat(filters['area-min'])) {
            return false;
        }
        
        if (filters['area-max'] && area > parseFloat(filters['area-max'])) {
            return false;
        }
    }
    
    // Check bedrooms with better matching
    const bedroomsCheckboxes = document.querySelectorAll('input[name="bedrooms"]:checked');
    if (bedroomsCheckboxes.length > 0) {
        const bedroomsText = card.querySelector('.bedrooms').textContent;
        const bedrooms = extractBedrooms(bedroomsText);
        
        let hasMatch = false;
        bedroomsCheckboxes.forEach(checkbox => {
            if (bedrooms >= parseInt(checkbox.value)) {
                hasMatch = true;
            }
        });
        
        if (!hasMatch) {
            return false;
        }
    }
    
    return true;
}

// Enhanced price extraction with better parsing
function extractPrice(priceText) {
    // Handle different price formats: "3.5 tỷ", "1,200,000,000", "800 triệu"
    const text = priceText.toLowerCase();
    
    // Extract number and unit
    const numberMatch = text.match(/(\d+(?:\.\d+)?)/);
    if (!numberMatch) return 0;
    
    const number = parseFloat(numberMatch[1]);
    
    // Handle different units
    if (text.includes('tỷ')) {
        return number * 1000000000;
    } else if (text.includes('triệu')) {
        return number * 1000000;
    } else {
        return number;
    }
}

// Enhanced area extraction
function extractArea(areaText) {
    const match = areaText.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 0;
}

// Enhanced bedrooms extraction
function extractBedrooms(bedroomsText) {
    const match = bedroomsText.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
}

// Enhanced sort properties with better animations
function sortProperties(sortBy) {
    const propertyGrid = document.getElementById('property-grid');
    const propertyCards = Array.from(propertyGrid.querySelectorAll('.property-card'));
    
    // Add sorting animation
    propertyCards.forEach(card => {
        card.style.opacity = '0.5';
        card.style.transform = 'scale(0.95)';
    });
    
    setTimeout(() => {
        propertyCards.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return compareDates(a, b, 'desc');
                case 'oldest':
                    return compareDates(a, b, 'asc');
                case 'price-low':
                    return comparePrices(a, b, 'asc');
                case 'price-high':
                    return comparePrices(a, b, 'desc');
                case 'area-small':
                    return compareAreas(a, b, 'asc');
                case 'area-large':
                    return compareAreas(a, b, 'desc');
                default:
                    return 0;
            }
        });
        
        // Re-append sorted cards with animation
        propertyCards.forEach(card => {
            propertyGrid.appendChild(card);
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
        });
    }, 200);
}

// Enhanced date comparison
function compareDates(a, b, order) {
    const dateA = extractDate(a.querySelector('.post-date').textContent);
    const dateB = extractDate(b.querySelector('.post-date').textContent);
    
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
}

// Enhanced price comparison
function comparePrices(a, b, order) {
    const priceA = extractPrice(a.querySelector('.price').textContent);
    const priceB = extractPrice(b.querySelector('.price').textContent);
    
    const result = priceA - priceB;
    return order === 'asc' ? result : -result;
}

// Enhanced area comparison
function compareAreas(a, b, order) {
    const areaA = extractArea(a.querySelector('.area').textContent);
    const areaB = extractArea(b.querySelector('.area').textContent);
    
    const result = areaA - areaB;
    return order === 'asc' ? result : -result;
}

// Enhanced date extraction
function extractDate(dateText) {
    const now = new Date();
    
    if (dateText.includes('giờ')) {
        const hours = parseInt(dateText.match(/(\d+)/)[1]);
        return now.getTime() - (hours * 60 * 60 * 1000);
    } else if (dateText.includes('ngày')) {
        const days = parseInt(dateText.match(/(\d+)/)[1]);
        return now.getTime() - (days * 24 * 60 * 60 * 1000);
    } else if (dateText.includes('phút')) {
        const minutes = parseInt(dateText.match(/(\d+)/)[1]);
        return now.getTime() - (minutes * 60 * 1000);
    }
    
    return now.getTime();
}

// Enhanced result count update with animation
function updateResultCount(count) {
    const resultCount = document.querySelector('.result-count');
    if (resultCount) {
        // Animate count change
        resultCount.style.transform = 'scale(1.1)';
        resultCount.style.transition = 'transform 0.2s ease';
        
        setTimeout(() => {
            resultCount.textContent = `${count} tin đăng`;
            resultCount.style.transform = 'scale(1)';
        }, 200);
    }
}

// Update URL without reloading page
function updateURL(filters) {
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

// Enhanced pagination with better UX
function loadPage(page) {
    // Add loading state
    const pagination = document.querySelector('.pagination');
    pagination.style.opacity = '0.5';
    
    setTimeout(() => {
        // Update active page button
        document.querySelectorAll('.page-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Find and activate the correct button
        const pageBtn = document.querySelector(`.page-btn:contains('${page}')`);
        if (pageBtn) {
            pageBtn.classList.add('active');
        }
        
        // Simulate loading delay and reset opacity
        pagination.style.opacity = '1';
        
        // Scroll to top of property list
        document.querySelector('.property-list').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }, 300);
}

// Enhanced initial data loading
function loadInitialData() {
    // Apply URL parameters if any
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.has('loai')) {
        const loaiSelect = document.getElementById('loai');
        if (loaiSelect) {
            loaiSelect.value = urlParams.get('loai');
        }
    }
    
    if (urlParams.has('tinh')) {
        const tinhSelect = document.getElementById('tinh');
        if (tinhSelect) {
            tinhSelect.value = urlParams.get('tinh');
            // Trigger change event to load districts
            tinhSelect.dispatchEvent(new Event('change'));
        }
    }
    
    if (urlParams.has('sort')) {
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.value = urlParams.get('sort');
        }
    }
    
    // Apply filters based on URL parameters
    applyFilters();
}

// Dynamic district loading with better UX
function loadDistricts(tinh, huyenSelect) {
    if (!huyenSelect) return;
    
    // Add loading animation
    const originalHTML = huyenSelect.innerHTML;
    huyenSelect.innerHTML = '<option value="">Đang tải...</option>';
    huyenSelect.disabled = true;
    
    setTimeout(() => {
        // Clear existing options
        huyenSelect.innerHTML = '<option value="">Quận/Huyện</option>';
        huyenSelect.disabled = false;
        
        // Sample data - in real implementation, this would come from an API
        const districts = {
            'hanoi': ['Ba Đình', 'Hoàn Kiếm', 'Đống Đa', 'Hai Bà Trưng', 'Cầu Giấy', 'Tây Hồ', 'Long Biên'],
            'hcm': ['Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10', 'Quận 11', 'Quận 12'],
            'danang': ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn', 'Liên Chiểu', 'Cẩm Lệ'],
            'haiduong': ['TP Hải Dương', 'Chí Linh', 'Hải Dương', 'Thanh Hà', 'Kinh Môn', 'Nam Sách']
        };
        
        if (districts[tinh]) {
            districts[tinh].forEach(district => {
                const option = document.createElement('option');
                option.value = district.toLowerCase().replace(/\s+/g, '-');
                option.textContent = district;
                huyenSelect.appendChild(option);
            });
        }
    }, 500);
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
window.BatdongsanFilters = {
    initEnhancedFilterForm,
    initSortFunctionality,
    initPagination,
    initMobileFilterToggle,
    initClearButtons,
    applyFilters,
    sortProperties,
    loadPage,
    loadInitialData,
    updateURL
};