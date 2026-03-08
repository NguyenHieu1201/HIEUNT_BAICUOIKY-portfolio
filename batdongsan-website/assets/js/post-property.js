// Post Property functionality for Batdongsan.vn

document.addEventListener('DOMContentLoaded', function() {
    initPostPropertyForm();
    initImageUpload();
    initCharacterCount();
    initProvinceDistrict();
    initFormValidation();
});

// Initialize post property form
function initPostPropertyForm() {
    const postForm = document.getElementById('post-form');
    
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitProperty();
        });
    }
    
    // Save draft functionality
    const saveDraftBtn = document.getElementById('save-draft');
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', function() {
            saveDraft();
        });
    }
}

// Initialize image upload functionality
function initImageUpload() {
    const uploadArea = document.getElementById('upload-area');
    const imageInput = document.getElementById('images');
    const imagePreview = document.getElementById('image-preview');
    
    if (uploadArea && imageInput) {
        // Click to upload
        uploadArea.addEventListener('click', function() {
            imageInput.click();
        });
        
        // Drag and drop
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });
        
        uploadArea.addEventListener('dragleave', function() {
            uploadArea.classList.remove('drag-over');
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                imageInput.files = files;
                previewImages(files);
            }
        });
        
        // File selection
        imageInput.addEventListener('change', function() {
            previewImages(this.files);
        });
    }
}

// Preview uploaded images
function previewImages(files) {
    const imagePreview = document.getElementById('image-preview');
    imagePreview.innerHTML = '';
    
    const maxFiles = 10;
    const currentFiles = Array.from(files).slice(0, maxFiles);
    
    currentFiles.forEach((file, index) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                const imageContainer = document.createElement('div');
                imageContainer.className = 'image-preview-item';
                
                const img = document.createElement('img');
                img.src = e.target.result;
                
                const removeBtn = document.createElement('button');
                removeBtn.className = 'remove-image';
                removeBtn.innerHTML = '<i class="fas fa-times"></i>';
                removeBtn.onclick = function() {
                    imageContainer.remove();
                    updateFileInput();
                };
                
                imageContainer.appendChild(img);
                imageContainer.appendChild(removeBtn);
                imagePreview.appendChild(imageContainer);
            };
            
            reader.readAsDataURL(file);
        }
    });
}

// Update file input after removing images
function updateFileInput() {
    const imagePreview = document.getElementById('image-preview');
    const imageInput = document.getElementById('images');
    
    // This is a simplified version - in real implementation, you'd need to handle FileList
    const previewCount = imagePreview.children.length;
    if (previewCount === 0) {
        imageInput.value = '';
    }
}

// Initialize character count
function initCharacterCount() {
    const titleInput = document.getElementById('title');
    const descriptionInput = document.getElementById('description');
    const titleCount = titleInput.nextElementSibling;
    const descriptionCount = descriptionInput.nextElementSibling;
    
    if (titleInput && titleCount) {
        titleInput.addEventListener('input', function() {
            const count = this.value.length;
            titleCount.textContent = `${count}/100`;
            
            if (count > 100) {
                titleCount.style.color = '#dc3545';
            } else {
                titleCount.style.color = '#6c757d';
            }
        });
    }
    
    if (descriptionInput && descriptionCount) {
        descriptionInput.addEventListener('input', function() {
            const count = this.value.length;
            descriptionCount.textContent = `${count}/2000`;
            
            if (count > 2000) {
                descriptionCount.style.color = '#dc3545';
            } else {
                descriptionCount.style.color = '#6c757d';
            }
        });
    }
}

// Initialize province and district selection
function initProvinceDistrict() {
    const provinceSelect = document.getElementById('province');
    const districtSelect = document.getElementById('district');
    
    if (provinceSelect && districtSelect) {
        // District data by province
        const districtData = {
            'hanoi': [
                'Ba Đình', 'Hoàn Kiếm', 'Tây Hồ', 'Long Biên', 'Cầu Giấy',
                'Đống Đa', 'Hai Bà Trưng', 'Hoàng Mai', 'Thanh Xuân', 'Sóc Sơn',
                'Đông Anh', 'Gia Lâm', 'Nam Từ Liêm', 'Bắc Từ Liêm', 'Hà Đông'
            ],
            'hcm': [
                'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6',
                'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10', 'Quận 11', 'Quận 12',
                'Bình Tân', 'Bình Thạnh', 'Gò Vấp', 'Phú Nhuận', 'Tân Bình',
                'Tân Phú', 'Thủ Đức', 'Củ Chi', 'Hóc Môn', 'Bình Chánh', 'Nhà Bè'
            ],
            'danang': [
                'Hải Châu', 'Thanh Khê', 'Liên Chiểu', 'Sơn Trà', 'Ngũ Hành Sơn',
                'Cẩm Lệ', 'Hòa Vang', 'Hoàng Sa'
            ],
            'haiduong': [
                'TP. Hải Dương', 'Chí Linh', 'Hải Dương', 'Nam Sách', 'Kinh Môn',
                'Kim Thành', 'Gia Lộc', 'Tứ Kỳ', 'Thanh Miện', 'Ninh Giang', 'Cẩm Giàng'
            ]
        };
        
        provinceSelect.addEventListener('change', function() {
            const selectedProvince = this.value;
            districtSelect.innerHTML = '<option value="">Chọn quận/huyện</option>';
            
            if (districtData[selectedProvince]) {
                districtData[selectedProvince].forEach(district => {
                    const option = document.createElement('option');
                    option.value = district.toLowerCase().replace(/\s+/g, '-');
                    option.textContent = district;
                    districtSelect.appendChild(option);
                });
            }
        });
    }
}

// Initialize form validation
function initFormValidation() {
    const postForm = document.getElementById('post-form');
    
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            const isValid = validateForm();
            if (!isValid) {
                e.preventDefault();
            }
        });
    }
}

// Validate form
function validateForm() {
    let isValid = true;
    const errors = [];
    
    // Check required fields
    const requiredFields = [
        'property-type', 'transaction-type', 'title', 'price', 'area',
        'province', 'district', 'address', 'description',
        'contact-name', 'contact-phone'
    ];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            markFieldError(field);
            isValid = false;
            errors.push(`Vui lòng điền ${field.labels[0].textContent}`);
        } else {
            markFieldSuccess(field);
        }
    });
    
    // Validate phone number
    const phoneInput = document.getElementById('contact-phone');
    if (phoneInput && !isValidPhone(phoneInput.value)) {
        markFieldError(phoneInput);
        isValid = false;
        errors.push('Số điện thoại không hợp lệ');
    }
    
    // Validate email
    const emailInput = document.getElementById('contact-email');
    if (emailInput && emailInput.value && !isValidEmail(emailInput.value)) {
        markFieldError(emailInput);
        isValid = false;
        errors.push('Email không hợp lệ');
    }
    
    // Validate images
    const imageInput = document.getElementById('images');
    if (imageInput && imageInput.files.length === 0) {
        markFieldError(imageInput.parentElement.parentElement);
        isValid = false;
        errors.push('Vui lòng tải lên ít nhất 1 hình ảnh');
    }
    
    // Show errors
    if (!isValid) {
        showErrors(errors);
    }
    
    return isValid;
}

// Mark field as error
function markFieldError(field) {
    if (field) {
        field.classList.add('error');
        const label = field.querySelector('label');
        if (label) {
            label.style.color = '#dc3545';
        }
    }
}

// Mark field as success
function markFieldSuccess(field) {
    if (field) {
        field.classList.remove('error');
        const label = field.querySelector('label');
        if (label) {
            label.style.color = '#495057';
        }
    }
}

// Validate phone number
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][0-9]{7,15}$/;
    return phoneRegex.test(phone.replace(/\s|-/g, ''));
}

// Validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show validation errors
function showErrors(errors) {
    // Remove existing error messages
    const existingErrors = document.querySelectorAll('.error-message');
    existingErrors.forEach(error => error.remove());
    
    // Show new errors
    errors.forEach(error => {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = error;
        document.querySelector('.post-content').prepend(errorDiv);
    });
    
    // Auto remove errors after 5 seconds
    setTimeout(() => {
        const errorMessages = document.querySelectorAll('.error-message');
        errorMessages.forEach(error => error.remove());
    }, 5000);
}

// Submit property
function submitProperty() {
    if (!validateForm()) {
        return;
    }
    
    // Show loading
    const submitBtn = document.querySelector('.btn-primary.btn-large');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Đang đăng...';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        alert('Tin đăng của bạn đã được gửi thành công!\nTin đăng sẽ được kiểm duyệt trước khi hiển thị.');
        
        // Reset form
        document.getElementById('post-form').reset();
        document.getElementById('image-preview').innerHTML = '';
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2000);
}

// Save draft
function saveDraft() {
    const formData = new FormData(document.getElementById('post-form'));
    const draftData = {};
    
    // Collect form data
    for (let [key, value] of formData.entries()) {
        draftData[key] = value;
    }
    
    // Save to localStorage
    localStorage.setItem('property-draft', JSON.stringify(draftData));
    
    // Show success message
    const message = document.createElement('div');
    message.className = 'success-message';
    message.textContent = 'Đã lưu nháp thành công!';
    document.querySelector('.post-content').prepend(message);
    
    // Auto remove message after 3 seconds
    setTimeout(() => {
        message.remove();
    }, 3000);
}

// Load draft (if exists)
function loadDraft() {
    const draftData = localStorage.getItem('property-draft');
    if (draftData) {
        const data = JSON.parse(draftData);
        
        // Fill form fields
        Object.keys(data).forEach(key => {
            const field = document.getElementById(key);
            if (field) {
                field.value = data[key];
            }
        });
        
        // Show draft loaded message
        const message = document.createElement('div');
        message.className = 'info-message';
        message.textContent = 'Đã tải lại dữ liệu từ bản nháp!';
        document.querySelector('.post-content').prepend(message);
        
        // Auto remove message after 3 seconds
        setTimeout(() => {
            message.remove();
        }, 3000);
    }
}

// Initialize draft loading
loadDraft();

// Export functions for use in other files
window.BatdongsanPostProperty = {
    initPostPropertyForm,
    initImageUpload,
    initCharacterCount,
    initProvinceDistrict,
    initFormValidation,
    submitProperty,
    saveDraft,
    loadDraft
};