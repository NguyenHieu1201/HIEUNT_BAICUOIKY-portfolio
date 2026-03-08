// Filter functionality for property listings

document.addEventListener('DOMContentLoaded', function() {
    initFilterForm();
    initSortFunctionality();
    initPagination();
    loadInitialData();
});

// Initialize filter form
function initFilterForm() {
    const filterForm = document.getElementById('filter-form');
    const tinhSelect = document.getElementById('tinh');
    const huyenSelect = document.getElementById('huyen');
    
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyFilters();
        });
    }
    
    if (tinhSelect && huyenSelect) {
        tinhSelect.addEventListener('change', function() {
            const selectedTinh = this.value;
            loadDistricts(selectedTinh, huyenSelect);
        });
    }
    
    // Reset filters
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            filterForm.reset();
            huyenSelect.innerHTML = '<option value="">Quận/Huyện</option>';
            applyFilters();
        });
    }
}

// Initialize sort functionality
function initSortFunctionality() {
    const sortSelect = document.getElementById('sort-select');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            sortProperties(sortBy);
        });
    }
}

// Initialize pagination
function initPagination() {
    const pagination = document.querySelector('.pagination');
    
    if (pagination) {
        pagination.addEventListener('click', function(e) {
            if (e.target.closest('.page-btn')) {
                e.preventDefault();
                const pageBtn = e.target.closest('.page-btn');
                const page = pageBtn.textContent;
                
                // Remove active class from all buttons
                document.querySelectorAll('.page-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // Add active class to clicked button
                pageBtn.classList.add('active');
                
                // Load page content (in real implementation, this would fetch data)
                loadPage(page);
            }
        });
    }
}

// Apply filters to property list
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
    
    propertyCards.forEach(card => {
        const shouldShow = checkFilters(card, filters);
        
        if (shouldShow) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Update result count
    updateResultCount(visibleCount);
}

// Check if property matches filters
function checkFilters(card, filters) {
    // Check property type
    if (filters.loai) {
        const propertyType = card.dataset.type || 'can-ho'; // Default type
        if (propertyType !== filters.loai) {
            return false;
        }
    }
    
    // Check location
    if (filters.tinh) {
        const location = card.querySelector('.property-location span').textContent;
        if (!location.toLowerCase().includes(filters.tinh.toLowerCase())) {
            return false;
        }
    }
    
    // Check price range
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
    
    // Check area range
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
    
    // Check bedrooms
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

// Extract price from text
function extractPrice(priceText) {
    // Remove currency symbols and convert to number
    const cleanText = priceText.replace(/[^\d.]/g, '');
    return parseFloat(cleanText) || 0;
}

// Extract area from text
function extractArea(areaText) {
    const match = areaText.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[1]) : 0;
}

// Extract bedrooms from text
function extractBedrooms(bedroomsText) {
    const match = bedroomsText.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
}

// Sort properties
function sortProperties(sortBy) {
    const propertyGrid = document.getElementById('property-grid');
    const propertyCards = Array.from(propertyGrid.querySelectorAll('.property-card'));
    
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
    
    // Re-append sorted cards
    propertyCards.forEach(card => {
        propertyGrid.appendChild(card);
    });
}

// Compare dates
function compareDates(a, b, order) {
    const dateA = extractDate(a.querySelector('.post-date').textContent);
    const dateB = extractDate(b.querySelector('.post-date').textContent);
    
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
}

// Compare prices
function comparePrices(a, b, order) {
    const priceA = extractPrice(a.querySelector('.price').textContent);
    const priceB = extractPrice(b.querySelector('.price').textContent);
    
    const result = priceA - priceB;
    return order === 'asc' ? result : -result;
}

// Compare areas
function compareAreas(a, b, order) {
    const areaA = extractArea(a.querySelector('.area').textContent);
    const areaB = extractArea(b.querySelector('.area').textContent);
    
    const result = areaA - areaB;
    return order === 'asc' ? result : -result;
}

// Extract date from text
function extractDate(dateText) {
    const now = new Date();
    
    if (dateText.includes('giờ')) {
        const hours = parseInt(dateText.match(/(\d+)/)[1]);
        return now.getTime() - (hours * 60 * 60 * 1000);
    } else if (dateText.includes('ngày')) {
        const days = parseInt(dateText.match(/(\d+)/)[1]);
        return now.getTime() - (days * 24 * 60 * 60 * 1000);
    }
    
    return now.getTime();
}

// Update result count
function updateResultCount(count) {
    const resultCount = document.querySelector('.result-count');
    if (resultCount) {
        resultCount.textContent = `${count} tin đăng`;
    }
}

// Load page content
function loadPage(page) {
    // In a real implementation, this would fetch data from server
    console.log(`Loading page ${page}`);
    
    // Simulate loading delay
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
    }, 100);
}

// Load initial data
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
    
    // Apply filters based on URL parameters
    applyFilters();
}

// Dynamic district loading
function loadDistricts(tinh, huyenSelect) {
    if (!huyenSelect) return;
    
    // Clear existing options
    huyenSelect.innerHTML = '<option value="">Quận/Huyện</option>';
    
    // Sample data - in real implementation, this would come from an API
    const districts = {
        'hanoi': ['Ba Đình', 'Hoàn Kiếm', 'Đống Đa', 'Hai Bà Trưng', 'Cầu Giấy'],
        'hcm': ['Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5'],
        'danang': ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn'],
        'haiduong': ['TP Hải Dương', 'Chí Linh', 'Hải Dương', 'Thanh Hà']
    };
    
    if (districts[tinh]) {
        districts[tinh].forEach(district => {
            const option = document.createElement('option');
            option.value = district.toLowerCase().replace(/\s+/g, '-');
            option.textContent = district;
            huyenSelect.appendChild(option);
        });
    }
}

// Export functions for use in other files
window.BatdongsanFilters = {
    initFilterForm,
    initSortFunctionality,
    initPagination,
    applyFilters,
    sortProperties,
    loadPage,
    loadInitialData
};