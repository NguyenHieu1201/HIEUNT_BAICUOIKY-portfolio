/**
 * ============================================
 * Centralized Data Store for Batdongsan Website
 * All data for properties, projects, news, wiki, agents
 * ============================================
 */

// Utility functions
const Utils = {
    // Parse price string to number (in billions)
    parsePrice: function(priceStr) {
        if (!priceStr) return 0;
        let numStr = priceStr.toLowerCase().replace(/[^0-9.,]/g, '');
        numStr = numStr.replace(/,/g, '.');
        if (numStr.includes('tỷ')) {
            return parseFloat(numStr) || 0;
        } else if (numStr.includes('triệu')) {
            return (parseFloat(numStr) || 0) / 1000;
        }
        return parseFloat(numStr) || 0;
    },

    // Parse area string to number
    parseArea: function(areaStr) {
        if (!areaStr) return 0;
        return parseFloat(areaStr.replace(/[^0-9.,]/g, '')) || 0;
    },

    // Get URL parameter
    getUrlParam: function(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    },

    // Format price for display
    formatPrice: function(price) {
        if (price >= 1) {
            return (price).toFixed(1).replace(/\.0$/, '') + ' tỷ';
        }
        return (price * 1000).toFixed(0) + ' triệu';
    },

    // Debounce function
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Escape HTML to prevent XSS
    escapeHtml: function(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

const BatdongsanData = {
    // ======================
    // PROPERTIES DATA
    // ======================
    properties: [
        {
            id: 1,
            title: "Căn hộ cao cấp 3PN, Quận 1",
            slug: "can-ho-cao-cap-3pn-quan-1",
            price: "3.5 tỷ",
            priceValue: 3.5,
            area: "85 m²",
            areaValue: 85,
            location: "Quận 1, TP. Hồ Chí Minh",
            province: "hcm",
            district: "quan-1",
            description: "Căn hộ cao cấp view sông, nội thất sang trọng...",
            label: "Mới",
            type: "can-ho",
            category: "ban",
            bedrooms: 3,
            bathrooms: 2,
            direction: "Đông Nam",
            floor: "15/25",
            legal: "Sổ hồng riêng",
            project: "Vinhomes Grand Park",
            projectId: 1,
            roadWidth: "12m",
            furniture: "Đầy đủ",
            address: "Đường Nguyễn Xiển, Phường Long Bình, Quận 9",
            agent: {
                id: 1,
                name: "Nguyễn Văn A",
                position: "Chuyên viên cao cấp",
                company: "Batdongsan.vn",
                phone: "0909 123 456"
            },
            images: [
                "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800"
            ],
            details: "<p>Căn hộ cao cấp Vinhomes Grand Park.</p>",
            amenities: ["Trường học", "Bệnh viện", "Siêu thị"],
            tags: ["căn hộ", "cao cấp", "view sông", "nội thất"],
            postedDate: "2 giờ trước",
            postedDateRaw: new Date().getTime() - 2 * 60 * 60 * 1000,
            views: 1234,
            status: "active"
        },
        {
            id: 2,
            title: "Nhà phố 4 tầng, mặt tiền đường Lê Văn Sỹ",
            slug: "nha-pho-4-tang-mat-tien-le-van-sy",
            price: "8.2 tỷ",
            priceValue: 8.2,
            area: "120 m²",
            areaValue: 120,
            location: "Quận 3, TP. Hồ Chí Minh",
            province: "hcm",
            district: "quan-3",
            description: "Nhà đẹp, vị trí đắc địa, kinh doanh tốt...",
            label: "Giảm giá",
            type: "nha-mat-pho",
            category: "ban",
            bedrooms: 5,
            bathrooms: 4,
            direction: "Đông",
            floor: "4 tầng",
            legal: "Sổ hồng riêng",
            project: "",
            projectId: null,
            roadWidth: "8m",
            furniture: "Đầy đủ",
            address: "Đường Lê Văn Sỹ, Phường 10, Quận 3",
            agent: {
                id: 2,
                name: "Trần Thị B",
                position: "Chuyên viên kinh doanh",
                company: "Batdongsan.vn",
                phone: "0912 345 678"
            },
            images: [
                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
            ],
            details: "<p>Nhà phố 4 tầng mặt tiền.</p>",
            amenities: ["Trường học", "Bệnh viện", "Siêu thị"],
            tags: ["nhà phố", "mặt tiền", "kinh doanh", "4 tầng"],
            postedDate: "1 ngày trước",
            postedDateRaw: new Date().getTime() - 24 * 60 * 60 * 1000,
            views: 2156,
            status: "active"
        },
        {
            id: 3,
            title: "Đất nền khu dân cư, sổ đỏ",
            slug: "dat-nen-khu-dan-cu-so-do",
            price: "1.2 tỷ",
            priceValue: 1.2,
            area: "100 m²",
            areaValue: 100,
            location: "Thủ Đức, TP. Hồ Chí Minh",
            province: "hcm",
            district: "thu-duc",
            description: "Đất nền đẹp, pháp lý rõ ràng...",
            label: "Hot",
            type: "dat",
            category: "ban",
            bedrooms: 0,
            bathrooms: 0,
            direction: "Nam",
            floor: "",
            legal: "Sổ đỏ riêng",
            project: "Khu dân cư Thủ Đức",
            projectId: 1,
            roadWidth: "10m",
            furniture: "",
            address: "Phường Linh Tây, TP. Thủ Đức",
            agent: {
                id: 3,
                name: "Lê Văn C",
                position: "Chuyên viên cao cấp",
                company: "Batdongsan.vn",
                phone: "0934 567 890"
            },
            images: [
                "https://images.unsplash.com/photo-1599819816261-d66360f33112?w=800"
            ],
            details: "<p>Đất nền khu dân cư.</p>",
            amenities: ["Trường học", "Bệnh viện"],
            tags: ["đất nền", "sổ đỏ", "khu dân cư"],
            postedDate: "3 ngày trước",
            postedDateRaw: new Date().getTime() - 3 * 24 * 60 * 60 * 1000,
            views: 3421,
            status: "active"
        },
        {
            id: 4,
            title: "Biệt thự cao cấp, khu vực trung tâm",
            slug: "biet-thu-cao-cap-trung-tam",
            price: "15.5 tỷ",
            priceValue: 15.5,
            area: "250 m²",
            areaValue: 250,
            location: "Quận 7, TP. Hồ Chí Minh",
            province: "hcm",
            district: "quan-7",
            description: "Biệt thự sang trọng, thiết kế hiện đại...",
            label: "Mới",
            type: "biet-thu",
            category: "ban",
            bedrooms: 5,
            bathrooms: 4,
            direction: "Tây Nam",
            floor: "3 tầng",
            legal: "Sổ hồng riêng",
            project: "Khu biệt thự Quận 7",
            projectId: null,
            roadWidth: "15m",
            furniture: "Đầy đủ",
            address: "Đường Nguyễn Lương Bằng, Quận 7",
            agent: {
                id: 4,
                name: "Phạm Thị D",
                position: "Chuyên viên cao cấp",
                company: "Batdongsan.vn",
                phone: "0987 654 321"
            },
            images: [
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800"
            ],
            details: "<p>Biệt thự cao cấp sang trọng.</p>",
            amenities: ["Hồ bơi", "Phòng gym", "An ninh"],
            tags: ["biệt thự", "cao cấp", "hồ bơi", "sang trọng"],
            postedDate: "5 giờ trước",
            postedDateRaw: new Date().getTime() - 5 * 60 * 60 * 1000,
            views: 1567,
            status: "active"
        },
        {
            id: 5,
            title: "Shophouse mặt tiền, kinh doanh tốt",
            slug: "shophouse-mat-tien-kinh-doanh",
            price: "12.8 tỷ",
            priceValue: 12.8,
            area: "150 m²",
            areaValue: 150,
            location: "Quận Bình Thạnh, TP. Hồ Chí Minh",
            province: "hcm",
            district: "binh-thanh",
            description: "Shophouse vị trí đẹp, mặt tiền rộng...",
            label: "Hot",
            type: "shophouse",
            category: "ban",
            bedrooms: 4,
            bathrooms: 3,
            direction: "Đông Bắc",
            floor: "5 tầng",
            legal: "Sổ hồng riêng",
            project: "Khu shophouse Bình Thạnh",
            projectId: null,
            roadWidth: "12m",
            furniture: "Đầy đủ",
            address: "Đường Điện Biên Phủ, Quận Bình Thạnh",
            agent: {
                id: 5,
                name: "Nguyễn Văn E",
                position: "Chuyên viên kinh doanh",
                company: "Batdongsan.vn",
                phone: "0969 123 456"
            },
            images: [
                "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800"
            ],
            details: "<p>Shophouse mặt tiền đường Điện Biên Phủ.</p>",
            amenities: ["Siêu thị", "Giao thông", "Nhà hàng"],
            tags: ["shophouse", "mặt tiền", "kinh doanh"],
            postedDate: "12 giờ trước",
            postedDateRaw: new Date().getTime() - 12 * 60 * 60 * 1000,
            views: 2890,
            status: "active"
        },
        {
            id: 6,
            title: "Căn hộ Masteri Thảo Điền cho thuê",
            slug: "can-ho-masteri-thao-dien-cho-thue",
            price: "18 triệu/tháng",
            priceValue: 0.018,
            area: "75 m²",
            areaValue: 75,
            location: "Quận 2, TP. Hồ Chí Minh",
            province: "hcm",
            district: "quan-2",
            description: "Căn hộ cao cấp, nội thất đầy đủ...",
            label: "Cho thuê",
            type: "can-ho",
            category: "thue",
            bedrooms: 2,
            bathrooms: 2,
            direction: "Đông",
            floor: "20/30",
            legal: "Sổ hồng",
            project: "Masteri Thảo Điền",
            projectId: 1,
            roadWidth: "",
            furniture: "Đầy đủ",
            address: "Đường Quốc Hưng, Quận 2",
            agent: {
                id: 6,
                name: "Trần Văn G",
                position: "Chuyên viên cho thuê",
                company: "Batdongsan.vn",
                phone: "0945 678 901"
            },
            images: [
                "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
            ],
            details: "<p>Căn hộ Masteri Thảo Điền cho thuê.</p>",
            amenities: ["Hồ bơi", "Gym", "Siêu thị"],
            tags: ["căn hộ", "cho thuê", "masteri", "thảo điền"],
            postedDate: "2 ngày trước",
            postedDateRaw: new Date().getTime() - 2 * 24 * 60 * 60 * 1000,
            views: 876,
            status: "active"
        }
    ],

    // ======================
    // PROJECTS DATA
    // ======================
    projects: [
        {
            id: 1,
            title: "Vinhomes Grand Park",
            slug: "vinhomes-grand-park",
            price: "2.5 tỷ",
            priceValue: 2.5,
            location: "Quận 9, TP. Hồ Chí Minh",
            province: "hcm",
            district: "quan-9",
            developer: "Vingroup",
            description: "Khu đô thị hiện đại bậc nhất",
            status: "Đang xây dựng",
            progress: 75,
            totalArea: "271 ha",
            towers: "50 tòa",
            units: "15.000 căn",
            address: "Đường Nguyễn Xiển, Long Bình, Quận 9",
            images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"],
            details: "<p>Vinhomes Grand Park là khu đô thị hiện đại.</p>",
            amenities: ["Hồ bơi", "Phòng gym", "Trường học"],
            contact: { name: "Vingroup", phone: "1900 1234" },
            postedDate: "1 giờ trước",
            postedDateRaw: new Date().getTime() - 1 * 60 * 60 * 1000,
            views: 2345,
            tags: ["vingroup", "căn hộ", "đô thị", "quận 9"]
        },
        {
            id: 2,
            title: "Sunshine City",
            slug: "sunshine-city",
            price: "3.2 tỷ",
            priceValue: 3.2,
            location: "Cầu Giấy, Hà Nội",
            province: "hanoi",
            district: "cau-giay",
            developer: "Sunshine Group",
            description: "Dự án căn hộ cao cấp",
            status: "Hoàn thiện",
            progress: 100,
            totalArea: "5.5 ha",
            towers: "15 tòa",
            units: "3.000 căn",
            address: "Đường Cầu Giấy, Hà Nội",
            images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"],
            details: "<p>Sunshine City là dự án căn hộ cao cấp.</p>",
            amenities: ["Hồ bơi", "Phòng gym", "Siêu thị"],
            contact: { name: "Sunshine Group", phone: "1900 4567" },
            postedDate: "3 giờ trước",
            postedDateRaw: new Date().getTime() - 3 * 60 * 60 * 1000,
            views: 1876,
            tags: ["sunshine", "căn hộ", "cầu giấy", "hà nội"]
        }
    ],

    // ======================
    // NEWS DATA
    // ======================
    news: [
        {
            id: 1,
            title: "Thị trường bất động sản 2024: Cơ hội và thách thức",
            slug: "thi-truong-bat-dong-san-2024",
            category: "Tin thị trường",
            categorySlug: "tin-thi-truong",
            summary: "Thị trường BĐS đang có dấu hiệu phục hồi...",
            author: "Admin",
            date: "01/03/2024",
            dateRaw: new Date('2024-03-01').getTime(),
            views: 1234,
            image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800",
            tags: ["Bất động sản", "Thị trường", "Đầu tư"],
            content: "<p>Thị trường BĐS đang phục hồi.</p>"
        },
        {
            id: 2,
            title: "Chính sách mới hỗ trợ người mua nhà lần đầu",
            slug: "chinh-sach-ho-tro-nguoi-mua-nha-lan-dau",
            category: "Chính sách",
            categorySlug: "chinh-sach",
            summary: "Chính phủ ban hành chính sách hỗ trợ...",
            author: "Admin",
            date: "28/02/2024",
            dateRaw: new Date('2024-02-28').getTime(),
            views: 987,
            image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800",
            tags: ["Chính sách", "Mua nhà"],
            content: "<p>Chính sách hỗ trợ người mua nhà.</p>"
        },
        {
            id: 3,
            title: "Phong thủy nhà ở: Những điều cần biết",
            slug: "phong-thuy-nha-o",
            category: "Phong thủy",
            categorySlug: "phong-thuy",
            summary: "Phong thủy nhà ở ảnh hưởng đến vận mệnh...",
            author: "Admin",
            date: "25/02/2024",
            dateRaw: new Date('2024-02-25').getTime(),
            views: 2156,
            image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
            tags: ["Phong thủy", "Nhà ở"],
            content: "<p>Phong thủy nhà ở quan trọng.</p>"
        }
    ],

    // ======================
    // WIKI ARTICLES DATA
    // ======================
    wikiArticles: [
        {
            id: 1,
            title: "Sổ đỏ, sổ hồng là gì? Phân biệt chi tiết",
            slug: "so-do-so-hong-phan-biet",
            category: "phap-ly",
            categoryName: "Pháp lý",
            summary: "Tìm hiểu sự khác biệt giữa sổ đỏ và sổ hồng...",
            date: "01/03/2024",
            dateRaw: new Date('2024-03-01').getTime(),
            views: 2345,
            image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=400",
            tags: ["Sổ đỏ", "Sổ hồng", "Pháp lý"],
            relatedProperties: [3], // Related property IDs
            content: "<p>Nội dung về sổ đỏ, sổ hồng...</p>"
        },
        {
            id: 2,
            title: "Từ điển thuật ngữ bất động sản",
            slug: "tu-dien-thuat-ngu-bat-dong-san",
            category: "thuat-ngu",
            categoryName: "Thuật ngữ",
            summary: "Tổng hợp hơn 50 thuật ngữ chuyên ngành...",
            date: "28/02/2024",
            dateRaw: new Date('2024-02-28').getTime(),
            views: 3567,
            image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400",
            tags: ["Thuật ngữ", "BĐS"],
            relatedProperties: [],
            content: "<p>Các thuật ngữ BĐS...</p>"
        },
        {
            id: 3,
            title: "Hướng dẫn các loại thuế khi mua bán nhà đất",
            slug: "huong-dan-thue-mua-ban-nha-dat",
            category: "thue",
            categoryName: "Thuế",
            summary: "Tất tần tật về thuế TNCN, lệ phí trước bạ...",
            date: "20/02/2024",
            dateRaw: new Date('2024-02-20').getTime(),
            views: 4891,
            image: "https://images.unsplash.com/photo-1554224154-22dec7ec8818?w=400",
            tags: ["Thuế", "Phí"],
            relatedProperties: [1, 2],
            content: "<p>Hướng dẫn về thuế...</p>"
        },
        {
            id: 4,
            title: "10 kinh nghiệm mua nhà lần đầu",
            slug: "kinh-nghiem-mua-nha-lan-dau",
            category: "kinh-nghiem",
            categoryName: "Kinh nghiệm",
            summary: "Kinh nghiệm quý báu giúp mua nhà tránh rủi ro...",
            date: "15/02/2024",
            dateRaw: new Date('2024-02-15').getTime(),
            views: 5123,
            image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400",
            tags: ["Kinh nghiệm", "Mua nhà"],
            relatedProperties: [1, 4],
            content: "<p>Kinh nghiệm mua nhà...</p>"
        },
        {
            id: 5,
            title: "Phong thủy nhà ở: 5 yếu tố quan trọng",
            slug: "phong-thuy-nha-o-5-yeu-to-quan-trong",
            category: "phong-thuy",
            categoryName: "Phong thủy",
            summary: "Nguyên tắc phong thủy cơ bản...",
            date: "10/02/2024",
            dateRaw: new Date('2024-02-10').getTime(),
            views: 6234,
            image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400",
            tags: ["Phong thủy", "Nhà ở"],
            relatedProperties: [4],
            content: "<p>Phong thủy nhà ở...</p>"
        },
        {
            id: 6,
            title: "Chiến lược đầu tư BĐS hiệu quả",
            slug: "chien-luoc-dau-tu-bds-hieu-qua",
            category: "dau-tu",
            categoryName: "Đầu tư",
            summary: "Hướng dẫn đầu tư BĐS sinh lời an toàn...",
            date: "05/02/2024",
            dateRaw: new Date('2024-02-05').getTime(),
            views: 3987,
            image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
            tags: ["Đầu tư", "BĐS"],
            relatedProperties: [5],
            content: "<p>Chiến lược đầu tư...</p>"
        }
    ],

    // ======================
    // AGENTS DATA
    // ======================
    agents: [
        {
            id: 1,
            name: "Nguyễn Văn A",
            slug: "nguyen-van-a",
            position: "Chuyên viên cao cấp",
            company: "Batdongsan.vn",
            phone: "0909 123 456",
            email: "nguyenvana@example.com",
            avatar: "../../assets/images/icons/icons1/1.jpg",
            rating: 4.8,
            reviews: 150,
            properties: 45,
            experience: "5",
            area: "Quận 1, Quận 9, Quận 7",
            province: "hcm",
            description: "Chuyên gia BĐS cao cấp.",
            status: "online"
        },
        {
            id: 2,
            name: "Trần Thị B",
            slug: "tran-thi-b",
            position: "Trưởng phòng",
            company: "Batdongsan.vn",
            phone: "0912 345 678",
            email: "tranthib@example.com",
            avatar: "../../assets/images/icons/icons1/2.jpg",
            rating: 4.9,
            reviews: 98,
            properties: 32,
            experience: "3",
            area: "Quận 3, Quận 10",
            province: "hcm",
            description: "Chuyên về nhà phố và biệt thự.",
            status: "online"
        },
        {
            id: 3,
            name: "Lê Văn C",
            slug: "le-van-c",
            position: "Giám đốc",
            company: "Sàn Hưng",
            phone: "0934 567 890",
            email: "levanc@example.com",
            avatar: "../../assets/images/icons/icons1/3.jpg",
            rating: 4.7,
            reviews: 76,
            properties: 28,
            experience: "4",
            area: "Thủ Đức, Quận 9",
            province: "hcm",
            description: "Chuyên gia về đất nền.",
            status: "offline"
        }
    ],

    // ======================
    // UTILITY FUNCTIONS
    // ======================

    // Get property by ID
    getPropertyById: function(id) {
        return this.properties.find(p => p.id === parseInt(id));
    },

    // Get property by slug
    getPropertyBySlug: function(slug) {
        return this.properties.find(p => p.slug === slug);
    },

    // Get project by ID
    getProjectById: function(id) {
        return this.projects.find(p => p.id === parseInt(id));
    },

    // Get project by slug
    getProjectBySlug: function(slug) {
        return this.projects.find(p => p.slug === slug);
    },

    // Get news by ID
    getNewsById: function(id) {
        return this.news.find(n => n.id === parseInt(id));
    },

    // Get wiki by ID
    getWikiById: function(id) {
        return this.wikiArticles.find(w => w.id === parseInt(id));
    },

    // Get agent by ID
    getAgentById: function(id) {
        return this.agents.find(a => a.id === parseInt(id));
    },

    // Get properties by category (ban/thue)
    getPropertiesByCategory: function(category) {
        return this.properties.filter(p => p.category === category);
    },

    // Get properties by type
    getPropertiesByType: function(type) {
        return this.properties.filter(p => p.type === type);
    },

    // Get properties by project
    getPropertiesByProject: function(projectId) {
        return this.properties.filter(p => p.projectId === parseInt(projectId));
    },

    // Get wiki by category
    getWikiByCategory: function(category) {
        return this.wikiArticles.filter(w => w.category === category);
    },

    // Get wiki by tag
    getWikiByTag: function(tag) {
        return this.wikiArticles.filter(w => w.tags && w.tags.some(t => t.toLowerCase().includes(tag.toLowerCase())));
    },

    // Advanced filter for properties
    filterProperties: function(filters) {
        let results = [...this.properties];

        // Filter by category (ban/thue)
        if (filters.category) {
            results = results.filter(p => p.category === filters.category);
        }

        // Filter by type
        if (filters.type) {
            results = results.filter(p => p.type === filters.type);
        }

        // Filter by province
        if (filters.province) {
            results = results.filter(p => p.province === filters.province);
        }

        // Filter by district
        if (filters.district) {
            results = results.filter(p => p.district === filters.district);
        }

        // Filter by price range (in billions)
        if (filters.priceMin !== undefined && filters.priceMin !== null && filters.priceMin !== '') {
            results = results.filter(p => p.priceValue >= parseFloat(filters.priceMin));
        }

        if (filters.priceMax !== undefined && filters.priceMax !== null && filters.priceMax !== '') {
            results = results.filter(p => p.priceValue <= parseFloat(filters.priceMax));
        }

        // Filter by area range
        if (filters.areaMin !== undefined && filters.areaMin !== null && filters.areaMin !== '') {
            results = results.filter(p => p.areaValue >= parseFloat(filters.areaMin));
        }

        if (filters.areaMax !== undefined && filters.areaMax !== null && filters.areaMax !== '') {
            results = results.filter(p => p.areaValue <= parseFloat(filters.areaMax));
        }

        // Filter by bedrooms
        if (filters.bedrooms) {
            results = results.filter(p => p.bedrooms >= parseInt(filters.bedrooms));
        }

        // Sort results
        if (filters.sort) {
            switch (filters.sort) {
                case 'newest':
                    results.sort((a, b) => b.postedDateRaw - a.postedDateRaw);
                    break;
                case 'price-low':
                    results.sort((a, b) => a.priceValue - b.priceValue);
                    break;
                case 'price-high':
                    results.sort((a, b) => b.priceValue - a.priceValue);
                    break;
                case 'area-small':
                    results.sort((a, b) => a.areaValue - b.areaValue);
                    break;
                case 'area-large':
                    results.sort((a, b) => b.areaValue - a.areaValue);
                    break;
            }
        }

        return results;
    },

    // Search properties
    searchProperties: function(query) {
        if (!query || query.trim() === '') return this.properties;

        const searchTerm = query.toLowerCase().trim();
        return this.properties.filter(p =>
            p.title.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm) ||
            p.location.toLowerCase().includes(searchTerm) ||
            p.address.toLowerCase().includes(searchTerm) ||
            (p.tags && p.tags.some(t => t.toLowerCase().includes(searchTerm)))
        );
    },

    // Search wiki articles
    searchWiki: function(query) {
        if (!query || query.trim() === '') return this.wikiArticles;

        const searchTerm = query.toLowerCase().trim();
        return this.wikiArticles.filter(w =>
            w.title.toLowerCase().includes(searchTerm) ||
            w.summary.toLowerCase().includes(searchTerm) ||
            (w.tags && w.tags.some(t => t.toLowerCase().includes(searchTerm)))
        );
    },

    // Get URL parameter
    getUrlParam: function(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    },

    // Format price
    formatPrice: function(price) {
        return new Intl.NumberFormat('vi-VN').format(price) + ' VNĐ';
    }
};

// Make global
window.BatdongsanData = BatdongsanData;
window.Utils = Utils;
