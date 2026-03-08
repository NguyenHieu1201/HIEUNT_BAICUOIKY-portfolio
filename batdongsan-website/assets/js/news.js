// News functionality for Batdongsan.vn

document.addEventListener('DOMContentLoaded', function() {
    initNewsFilter();
    initNewsSort();
    initPagination();
    initCategoryFilter();
    loadInitialData();
});

// Initialize news filter
function initNewsFilter() {
    const filterForm = document.getElementById('filter-form');
    
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyNewsFilters();
        });
    }
    
    // Reset filters
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            filterForm.reset();
            applyNewsFilters();
        });
    }
}

// Initialize news sort functionality
function initNewsSort() {
    const sortSelect = document.getElementById('sort-select');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            sortNews(sortBy);
        });
    }
}

// Initialize category filter
function initCategoryFilter() {
    const categoryLinks = document.querySelectorAll('.category-card');
    
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('href').split('=')[1];
            filterByCategory(category);
        });
    });
}

// Apply news filters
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
    
    newsCards.forEach(card => {
        const shouldShow = checkNewsFilters(card, filters);
        
        if (shouldShow) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Update result count
    updateNewsResultCount(visibleCount);
}

// Check if news matches filters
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
        const newsDate = parseNewsDate(dateText);
        
        if (filters['from-date']) {
            const fromDate = new Date(filters['from-date']);
            if (newsDate < fromDate) {
                return false;
            }
        }
        
        if (filters['to-date']) {
            const toDate = new Date(filters['to-date']);
            if (newsDate > toDate) {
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

// Parse news date
function parseNewsDate(dateText) {
    // Format: DD/MM/YYYY
    const parts = dateText.split('/');
    return new Date(parts[2], parts[1] - 1, parts[0]);
}

// Sort news
function sortNews(sortBy) {
    const newsGrid = document.getElementById('news-grid');
    const newsCards = Array.from(newsGrid.querySelectorAll('.news-card'));
    
    newsCards.sort((a, b) => {
        switch (sortBy) {
            case 'newest':
                return compareNewsDates(a, b, 'desc');
            case 'oldest':
                return compareNewsDates(a, b, 'asc');
            case 'views':
                return compareNewsStats(a, b, 'views', 'desc');
            case 'comments':
                return compareNewsStats(a, b, 'comments', 'desc');
            default:
                return 0;
        }
    });
    
    // Re-append sorted cards
    newsCards.forEach(card => {
        newsGrid.appendChild(card);
    });
}

// Compare news dates
function compareNewsDates(a, b, order) {
    const dateA = parseNewsDate(a.querySelector('.news-date').textContent);
    const dateB = parseNewsDate(b.querySelector('.news-date').textContent);
    
    const result = dateA - dateB;
    return order === 'desc' ? -result : result;
}

// Compare news stats
function compareNewsStats(a, b, statType, order) {
    const statsA = extractNewsStats(a);
    const statsB = extractNewsStats(b);
    
    const valueA = statsA[statType] || 0;
    const valueB = statsB[statType] || 0;
    
    const result = valueA - valueB;
    return order === 'desc' ? -result : result;
}

// Extract news stats
function extractNewsStats(card) {
    const statsText = card.querySelector('.news-stats').textContent;
    const viewsMatch = statsText.match(/(\d+)\s*view/i);
    const commentsMatch = statsText.match(/(\d+)\s*comment/i);
    const sharesMatch = statsText.match(/(\d+)\s*share/i);
    
    return {
        views: viewsMatch ? parseInt(viewsMatch[1]) : 0,
        comments: commentsMatch ? parseInt(commentsMatch[1]) : 0,
        shares: sharesMatch ? parseInt(sharesMatch[1]) : 0
    };
}

// Filter by category
function filterByCategory(category) {
    const categorySelect = document.getElementById('chuyen-muc');
    if (categorySelect) {
        categorySelect.value = category;
        applyNewsFilters();
    }
}

// Update result count
function updateNewsResultCount(count) {
    const resultCount = document.querySelector('.result-count');
    if (resultCount) {
        resultCount.textContent = `${count} bài viết`;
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
                loadNewsPage(page);
            }
        });
    }
}

// Load news page
function loadNewsPage(page) {
    // In a real implementation, this would fetch data from server
    console.log(`Loading news page ${page}`);
    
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
    
    // Apply filters based on URL parameters
    applyNewsFilters();
}

// News card hover effects
function initNewsCardEffects() {
    const newsCards = document.querySelectorAll('.news-card');
    
    newsCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        });
    });
}

// Initialize news card effects
initNewsCardEffects();

// Export functions for use in other files
window.BatdongsanNews = {
    initNewsFilter,
    initNewsSort,
    initPagination,
    initCategoryFilter,
    applyNewsFilters,
    sortNews,
    loadNewsPage,
    loadInitialData
};