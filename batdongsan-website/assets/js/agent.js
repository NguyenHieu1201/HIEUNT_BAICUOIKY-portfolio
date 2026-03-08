// Agent functionality for Batdongsan.vn

document.addEventListener('DOMContentLoaded', function() {
    initAgentFilter();
    initAgentSort();
    initPagination();
    initAgentCategoryFilter();
    loadInitialData();
});

// Initialize agent filter
function initAgentFilter() {
    const filterForm = document.getElementById('filter-form');
    
    if (filterForm) {
        filterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            applyAgentFilters();
        });
    }
    
    // Reset filters
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            filterForm.reset();
            applyAgentFilters();
        });
    }
}

// Initialize agent sort functionality
function initAgentSort() {
    const sortSelect = document.getElementById('sort-select');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            sortAgents(sortBy);
        });
    }
}

// Initialize category filter
function initAgentCategoryFilter() {
    const categoryLinks = document.querySelectorAll('.dropdown-menu a[href^="agent-list.html?"]');
    
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('href').split('=')[1];
            filterByCategory(category);
        });
    });
}

// Apply agent filters
function applyAgentFilters() {
    const formData = new FormData(document.getElementById('filter-form'));
    const filters = {};
    
    // Collect filter values
    for (let [key, value] of formData.entries()) {
        if (value) filters[key] = value;
    }
    
    // Get all agent cards
    const agentCards = document.querySelectorAll('.agent-card');
    let visibleCount = 0;
    
    agentCards.forEach(card => {
        const shouldShow = checkAgentFilters(card, filters);
        
        if (shouldShow) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Update result count
    updateAgentResultCount(visibleCount);
}

// Check if agent matches filters
function checkAgentFilters(card, filters) {
    // Check position
    if (filters['chuc-vu']) {
        const position = card.querySelector('.agent-position').textContent.toLowerCase();
        const filterPosition = filters['chuc-vu'].toLowerCase();
        
        if (!position.includes(filterPosition)) {
            return false;
        }
    }
    
    // Check company
    if (filters['cong-ty']) {
        const company = card.querySelector('.agent-company').textContent.toLowerCase();
        const filterCompany = filters['cong-ty'].toLowerCase();
        
        if (!company.includes(filterCompany)) {
            return false;
        }
    }
    
    // Check location
    if (filters['tinh']) {
        const location = card.querySelector('.agent-location span').textContent.toLowerCase();
        const filterLocation = filters['tinh'].toLowerCase();
        
        if (!location.includes(filterLocation)) {
            return false;
        }
    }
    
    // Check expertise
    if (filters['expertise']) {
        const expertiseTags = card.querySelectorAll('.expertise-tag');
        const hasExpertise = Array.from(expertiseTags).some(tag => 
            tag.textContent.toLowerCase().includes(filters['expertise'].toLowerCase())
        );
        
        if (!hasExpertise) {
            return false;
        }
    }
    
    // Check rating
    if (filters['rating']) {
        const rating = extractAgentRating(card);
        const filterRating = parseInt(filters['rating']);
        
        if (rating < filterRating) {
            return false;
        }
    }
    
    return true;
}

// Extract agent rating
function extractAgentRating(card) {
    const ratingText = card.querySelector('.agent-stats span:nth-child(2)').textContent;
    const ratingMatch = ratingText.match(/(\d+\.\d+)/);
    return ratingMatch ? parseFloat(ratingMatch[1]) : 0;
}

// Sort agents
function sortAgents(sortBy) {
    const agentGrid = document.getElementById('agent-grid');
    const agentCards = Array.from(agentGrid.querySelectorAll('.agent-card'));
    
    agentCards.sort((a, b) => {
        switch (sortBy) {
            case 'newest':
                return compareAgentDates(a, b, 'desc');
            case 'oldest':
                return compareAgentDates(a, b, 'asc');
            case 'rating':
                return compareAgentRatings(a, b, 'desc');
            case 'experience':
                return compareAgentExperience(a, b, 'desc');
            case 'performance':
                return compareAgentPerformance(a, b, 'desc');
            default:
                return 0;
        }
    });
    
    // Re-append sorted cards
    agentCards.forEach(card => {
        agentGrid.appendChild(card);
    });
}

// Compare agent dates
function compareAgentDates(a, b, order) {
    // In real implementation, this would use actual date data
    // For now, using a random comparison
    const result = Math.random() - 0.5;
    return order === 'desc' ? -result : result;
}

// Compare agent ratings
function compareAgentRatings(a, b, order) {
    const ratingA = extractAgentRating(a);
    const ratingB = extractAgentRating(b);
    
    const result = ratingA - ratingB;
    return order === 'desc' ? -result : result;
}

// Compare agent experience
function compareAgentExperience(a, b, order) {
    const expA = extractAgentExperience(a);
    const expB = extractAgentExperience(b);
    
    const result = expA - expB;
    return order === 'desc' ? -result : result;
}

// Compare agent performance
function compareAgentPerformance(a, b, order) {
    const perfA = extractAgentPerformance(a);
    const perfB = extractAgentPerformance(b);
    
    const result = perfA - perfB;
    return order === 'desc' ? -result : result;
}

// Extract agent experience
function extractAgentExperience(card) {
    const expText = card.querySelector('.agent-stats span:nth-child(3)').textContent;
    const expMatch = expText.match(/(\d+)\s*năm/);
    return expMatch ? parseInt(expMatch[1]) : 0;
}

// Extract agent performance
function extractAgentPerformance(card) {
    const perfText = card.querySelector('.agent-stats span:nth-child(1)').textContent;
    const perfMatch = perfText.match(/(\d+)\s*giao dịch/);
    return perfMatch ? parseInt(perfMatch[1]) : 0;
}

// Filter by category
function filterByCategory(category) {
    const chucVuSelect = document.getElementById('chuc-vu');
    if (chucVuSelect) {
        chucVuSelect.value = category;
        applyAgentFilters();
    }
}

// Update result count
function updateAgentResultCount(count) {
    const resultCount = document.querySelector('.result-count');
    if (resultCount) {
        resultCount.textContent = `${count} môi giới`;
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
                loadAgentPage(page);
            }
        });
    }
}

// Load agent page
function loadAgentPage(page) {
    // In a real implementation, this would fetch data from server
    console.log(`Loading agent page ${page}`);
    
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
    
    if (urlParams.has('chuc-vu')) {
        const chucVuSelect = document.getElementById('chuc-vu');
        if (chucVuSelect) {
            chucVuSelect.value = urlParams.get('chuc-vu');
        }
    }
    
    if (urlParams.has('cong-ty')) {
        const congTySelect = document.getElementById('cong-ty');
        if (congTySelect) {
            congTySelect.value = urlParams.get('cong-ty');
        }
    }
    
    // Apply filters based on URL parameters
    applyAgentFilters();
}

// Agent card hover effects
function initAgentCardEffects() {
    const agentCards = document.querySelectorAll('.agent-card');
    
    agentCards.forEach(card => {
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

// Initialize agent card effects
initAgentCardEffects();

// Agent contact functionality
function initAgentContact() {
    const contactButtons = document.querySelectorAll('.btn-primary');
    
    contactButtons.forEach(button => {
        button.addEventListener('click', function() {
            const agentCard = this.closest('.agent-card');
            const agentName = agentCard.querySelector('h3').textContent;
            
            alert(`Liên hệ với ${agentName}\nSĐT: 0123 456 789\nEmail: ${agentName.toLowerCase().replace(/\s+/g, '')}@batdongsan.vn`);
        });
    });
}

// Initialize agent contact
initAgentContact();

// Export functions for use in other files
window.BatdongsanAgent = {
    initAgentFilter,
    initAgentSort,
    initPagination,
    initAgentCategoryFilter,
    applyAgentFilters,
    sortAgents,
    loadAgentPage,
    loadInitialData
};