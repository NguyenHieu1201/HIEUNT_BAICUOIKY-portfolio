/**
 * Agent Filter Module
 * Handles filtering, sorting and pagination for agent list
 */

// Agent Filter Configuration
const AgentFilter = {
    currentPage: 1,
    itemsPerPage: 9,
    currentFilters: {
        position: '',
        company: '',
        province: '',
        expertise: [],
        sort: 'newest'
    },

    // Initialize filters
    init: function() {
        this.initFromURL();
        this.bindEvents();
        this.loadAgents();
    },

    // Initialize from URL parameters
    initFromURL: function() {
        const urlParams = new URLSearchParams(window.location.search);
        this.currentFilters = {
            position: urlParams.get('chuc-vu') || '',
            company: urlParams.get('cong-ty') || '',
            province: urlParams.get('tinh') || '',
            expertise: [],
            sort: urlParams.get('sort') || 'newest'
        };

        // Set form values
        this.setFormValues();
    },

    // Set form values from filters
    setFormValues: function() {
        const form = document.getElementById('filter-form');
        if (form) {
            if (this.currentFilters.position) {
                const el = form.querySelector('[name="chuc-vu"]');
                if (el) el.value = this.currentFilters.position;
            }
            if (this.currentFilters.company) {
                const el = form.querySelector('[name="cong-ty"]');
                if (el) el.value = this.currentFilters.company;
            }
            if (this.currentFilters.province) {
                const el = form.querySelector('[name="tinh"]');
                if (el) el.value = this.currentFilters.province;
            }
        }

        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) sortSelect.value = this.currentFilters.sort;
    },

    // Bind event listeners
    bindEvents: function() {
        // Filter form submit
        const filterForm = document.getElementById('filter-form');
        if (filterForm) {
            filterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.applyFilters();
            });
        }

        // Reset filters
        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }

        // Sort change
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                this.currentFilters.sort = sortSelect.value;
                this.currentPage = 1;
                this.loadAgents();
                this.updateURL();
            });
        }
    },

    // Apply filters from form
    applyFilters: function() {
        const form = document.getElementById('filter-form');
        if (!form) return;

        const formData = new FormData(form);
        this.currentFilters = {
            position: formData.get('chuc-vu') || '',
            company: formData.get('cong-ty') || '',
            province: formData.get('tinh') || '',
            expertise: [],
            sort: document.getElementById('sort-select')?.value || 'newest'
        };

        // Get expertise checkboxes
        const expertiseCheckboxes = form.querySelectorAll('input[name="expertise"]:checked');
        expertiseCheckboxes.forEach(cb => {
            this.currentFilters.expertise.push(cb.value);
        });

        this.currentPage = 1;
        this.loadAgents();
        this.updateURL();
    },

    // Reset all filters
    resetFilters: function() {
        this.currentFilters = {
            position: '',
            company: '',
            province: '',
            expertise: [],
            sort: 'newest'
        };

        const form = document.getElementById('filter-form');
        if (form) form.reset();

        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) sortSelect.value = 'newest';

        this.currentPage = 1;
        this.loadAgents();
        this.updateURL();
    },

    // Update URL with current filters
    updateURL: function() {
        const params = new URLSearchParams();
        if (this.currentFilters.position) params.set('chuc-vu', this.currentFilters.position);
        if (this.currentFilters.company) params.set('cong-ty', this.currentFilters.company);
        if (this.currentFilters.province) params.set('tinh', this.currentFilters.province);
        if (this.currentFilters.sort && this.currentFilters.sort !== 'newest') params.set('sort', this.currentFilters.sort);

        const newURL = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', newURL);
    },

    // Load and render agents
    loadAgents: function() {
        let agents = window.BatdongsanData?.agents || [];
        
        // Apply filters
        agents = this.filterAgents(agents);
        
        // Update count display
        this.updateCount(agents.length);

        // Render agents
        this.renderAgents(agents);
    },

    // Update agent count
    updateCount: function(count) {
        const countEl = document.querySelector('.text-gray-500.bg-gray-100');
        if (countEl) {
            countEl.textContent = `${count} môi giới`;
        }
    },

    // Filter agents
    filterAgents: function(agents) {
        let results = [...agents];

        // Filter by position
        if (this.currentFilters.position) {
            const positionMap = {
                'chuyen-vien': 'Chuyên viên',
                'truong-phong': 'Trưởng phòng',
                'giam-doc': 'Giám đốc'
            };
            const positionText = positionMap[this.currentFilters.position];
            if (positionText) {
                results = results.filter(a => a.position && a.position.includes(positionText));
            }
        }

        // Filter by company
        if (this.currentFilters.company) {
            const companyMap = {
                'batdongsan': 'batdongsan',
                'sanhung': 'hưng',
                'datxanh': 'đất xanh'
            };
            const companyText = companyMap[this.currentFilters.company];
            results = results.filter(a => a.company && a.company.toLowerCase().includes(companyText || this.currentFilters.company));
        }

        // Filter by province
        if (this.currentFilters.province) {
            results = results.filter(a => a.province === this.currentFilters.province);
        }

        // Filter by expertise
        if (this.currentFilters.expertise.length > 0) {
            results = results.filter(a => {
                const expertise = a.expertise || a.area || '';
                return this.currentFilters.expertise.some(e => expertise.toLowerCase().includes(e));
            });
        }

        // Sort results
        results = this.sortAgents(results);

        return results;
    },

    // Sort agents
    sortAgents: function(agents) {
        const sort = this.currentFilters.sort;
        
        switch (sort) {
            case 'newest':
                agents.sort((a, b) => (b.id || 0) - (a.id || 0));
                break;
            case 'rating':
                agents.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'experience':
                agents.sort((a, b) => {
                    const expA = parseInt(a.experience) || 0;
                    const expB = parseInt(b.experience) || 0;
                    return expB - expA;
                });
                break;
            case 'transactions':
                agents.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
                break;
        }

        return agents;
    },

    // Render agents to grid
    renderAgents: function(agents) {
        const grid = document.querySelector('.grid');
        if (!grid) return;

        const totalPages = Math.ceil(agents.length / this.itemsPerPage);
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageAgents = agents.slice(start, end);

        if (pageAgents.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="text-gray-400 text-lg mb-4">
                        <i class="fas fa-user-tie text-4xl mb-4"></i>
                        <p>Không tìm thấy môi giới nào</p>
                    </div>
                    <p class="text-gray-500">Thử thay đổi bộ lọc để tìm kiếm</p>
                </div>
            `;
            this.renderPagination(0, totalPages);
            return;
        }

        grid.innerHTML = pageAgents.map(agent => this.renderAgentCard(agent)).join('');
        this.renderPagination(agents.length, totalPages);
    },

    // Render single agent card
    renderAgentCard: function(agent) {
        const avatar = agent.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=300&fit=crop';
        const name = agent.name || 'Chuyên viên';
        const position = agent.position || 'Chuyên viên';
        const company = agent.company || 'Home';
        const rating = agent.rating || '5.0';
        const reviews = agent.reviews || 0;
        const experience = agent.experience || '1 năm';
        const area = agent.area || 'TP. Hồ Chí Minh';
        
        const expertiseTags = (agent.expertise || 'Căn hộ, Nhà đất').split(',').slice(0, 3);
        
        const isTop = rating >= 4.9;
        const isOnline = agent.status === 'online';

        return `
            <article class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group">
                <div class="relative h-48 bg-gray-100">
                    <img src="${avatar}" 
                        alt="${name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                    ${isTop ? `
                    <div class="absolute top-3 left-3 flex flex-col gap-1">
                        <span class="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">TOP</span>
                    </div>` : ''}
                    ${isOnline ? `
                    <div class="absolute bottom-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <span class="w-2 h-2 bg-white rounded-full"></span> Online
                    </div>` : ''}
                    <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 text-sm font-semibold text-orange-600">
                        <i class="fas fa-star text-yellow-400"></i> ${rating}
                    </div>
                </div>
                <div class="p-5">
                    <h3 class="font-bold text-gray-900 text-lg mb-1 group-hover:text-orange-600 transition">${name}</h3>
                    <p class="text-orange-600 font-medium text-sm mb-1">${position}</p>
                    <p class="text-gray-500 text-sm mb-3">${company}</p>
                    
                    <div class="flex items-center gap-4 text-xs text-gray-500 mb-3">
                        <span class="flex items-center gap-1"><i class="fas fa-handshake text-green-500"></i> ${reviews} giao dịch</span>
                        <span class="flex items-center gap-1"><i class="fas fa-clock text-gray-400"></i> ${experience}</span>
                    </div>
                    
                    <div class="flex flex-wrap gap-1.5 mb-3">
                        ${expertiseTags.map(exp => `
                            <span class="bg-orange-50 text-orange-700 text-xs px-2 py-1 rounded-full font-medium">${exp.trim()}</span>
                        `).join('')}
                    </div>
                    
                    <div class="flex items-center gap-2 text-sm text-gray-500 mb-4">
                        <i class="fas fa-map-marker-alt text-orange-400"></i>
                        <span>${area}</span>
                    </div>
                    
                    <div class="flex gap-2">
                        <button onclick="handleContactAgent('${name.replace(/'/g, "\\'")}')" 
                            class="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-medium transition shadow-md hover:shadow-lg">
                            <i class="fas fa-phone mr-1"></i> Liên hệ
                        </button>
                        <button class="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:border-orange-500 hover:text-orange-600 transition">
                            <i class="fas fa-user"></i>
                        </button>
                    </div>
                </div>
            </article>
        `;
    },

    // Render pagination
    renderPagination: function(totalItems, totalPages) {
        const paginationContainer = document.querySelector('nav.mt-10');
        if (!paginationContainer) return;
        
        const pagination = paginationContainer.querySelector('.flex.items-center.gap-1');
        if (!pagination) return;

        if (totalPages <= 1) {
            paginationContainer.classList.add('hidden');
            return;
        }

        paginationContainer.classList.remove('hidden');

        let html = '';
        
        // Previous button
        html += `<a href="#" onclick="AgentFilter.changePage(${this.currentPage - 1}); return false;" class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-orange-500 hover:text-orange-600 transition ${this.currentPage === 1 ? 'pointer-events-none opacity-50' : ''}">
            <i class="fas fa-chevron-left text-sm"></i>
        </a>`;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.currentPage - 1 && i <= this.currentPage + 1)) {
                html += `<a href="#" onclick="AgentFilter.changePage(${i}); return false;" class="w-10 h-10 flex items-center justify-center rounded-lg ${i === this.currentPage ? 'bg-orange-500 text-white font-medium' : 'border border-gray-200 text-gray-600 hover:border-orange-500 hover:text-orange-600'} transition">${i}</a>`;
            } else if (i === this.currentPage - 2 || i === this.currentPage + 2) {
                html += `<span class="w-10 h-10 flex items-center justify-center text-gray-400">...</span>`;
            }
        }
        
        // Next button
        html += `<a href="#" onclick="AgentFilter.changePage(${this.currentPage + 1}); return false;" class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-orange-500 hover:text-orange-600 transition ${this.currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}">
            <i class="fas fa-chevron-right text-sm"></i>
        </a>`;
        
        pagination.innerHTML = html;
    },

    // Change page
    changePage: function(page) {
        this.currentPage = page;
        this.loadAgents();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

// Make AgentFilter globally accessible
window.AgentFilter = AgentFilter;

