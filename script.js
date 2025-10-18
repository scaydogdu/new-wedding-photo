let selectedFiles = [];

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const uploadBtn = document.getElementById('uploadBtn');
const previewSection = document.getElementById('previewSection');
const statusMessage = document.getElementById('statusMessage');
const imagesGrid = document.getElementById('imagesGrid');

// Event Listeners
browseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);
uploadBtn.addEventListener('click', uploadFiles);

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    addFiles(files);
});

uploadArea.addEventListener('click', (e) => {
    if (e.target === uploadArea || e.target.classList.contains('upload-icon') || e.target.classList.contains('upload-text')) {
        fileInput.click();
    }
});

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
}

function addFiles(files) {
    selectedFiles = [...selectedFiles, ...files];
    updatePreview();
    uploadBtn.disabled = selectedFiles.length === 0;
}

function updatePreview() {
    previewSection.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = e.target.result;
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-preview';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = () => removeFile(index);
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            previewSection.appendChild(previewItem);
        };
        
        reader.readAsDataURL(file);
    });
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updatePreview();
    uploadBtn.disabled = selectedFiles.length === 0;
    fileInput.value = '';
}

async function uploadFiles() {
    if (selectedFiles.length === 0) return;
    
    const formData = new FormData();
    selectedFiles.forEach(file => {
        formData.append('images', file);
    });
    
    uploadBtn.disabled = true;
    uploadBtn.classList.add('loading');
    hideStatus();
    
    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showStatus('success', `Successfully uploaded ${selectedFiles.length} image(s)!`);
            selectedFiles = [];
            previewSection.innerHTML = '';
            fileInput.value = '';
            uploadBtn.disabled = true;
            loadUploadedImages();
        } else {
            showStatus('error', result.error || 'Upload failed. Please try again.');
        }
    } catch (error) {
        showStatus('error', 'Upload failed. Please check your connection.');
        console.error('Upload error:', error);
    } finally {
        uploadBtn.classList.remove('loading');
        uploadBtn.disabled = selectedFiles.length === 0;
    }
}

function showStatus(type, message) {
    statusMessage.className = `status-message ${type}`;
    statusMessage.textContent = message;
    
    if (type === 'success') {
        setTimeout(() => {
            hideStatus();
        }, 5000);
    }
}

function hideStatus() {
    statusMessage.className = 'status-message';
    statusMessage.textContent = '';
}

async function loadUploadedImages() {
    try {
        const response = await fetch('/images');
        const images = await response.json();
        
        if (images.length === 0) {
            imagesGrid.innerHTML = '<div class="no-images">No images uploaded yet. Be the first to share!</div>';
            return;
        }
        
        imagesGrid.innerHTML = '';
        images.forEach(image => {
            const card = document.createElement('div');
            card.className = 'image-card';
            
            const img = document.createElement('img');
            img.src = `/uploads/${image}`;
            img.alt = image;
            img.loading = 'lazy';
            
            card.appendChild(img);
            card.onclick = () => window.open(`/uploads/${image}`, '_blank');
            
            imagesGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Failed to load images:', error);
        imagesGrid.innerHTML = '<div class="no-images">Failed to load images.</div>';
    }
}

// Load images on page load
loadUploadedImages();

