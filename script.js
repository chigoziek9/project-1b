document.addEventListener('DOMContentLoaded', () => {
    const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";
    
    const timeDisplay = document.querySelector('.epoch-time');
    const fileInput = document.getElementById('avatar-upload');
    const displayAvatar = document.getElementById('display-avatar');
    const removeBtn = document.getElementById('remove-photo');
    
    const modal = document.getElementById('crop-modal');
    const cropPreview = document.getElementById('crop-preview');
    const cropWindow = document.querySelector('.crop-window');
    const zoomSlider = document.getElementById('zoom-slider');
    const canvas = document.getElementById('crop-canvas');
    const ctx = canvas.getContext('2d');

    let isDragging = false;
    let startX, startY;
    let currentX = 0, currentY = 0;
    let scale = 1;

    /* Time */
    setInterval(() => {
        if (timeDisplay) timeDisplay.textContent = Date.now();
    }, 500);

    /* Upload */
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                cropPreview.src = event.target.result;
                modal.classList.remove('hidden');

                cropPreview.onload = () => {
                    currentX = 0;
                    currentY = 0;
                    scale = 1;
                    zoomSlider.value = 1;
                    updatePreviewTransform();
                };
            };
            reader.readAsDataURL(file);
        }
    });

    /* Zoom */
    zoomSlider.addEventListener('input', (e) => {
        scale = parseFloat(e.target.value);
        updatePreviewTransform();
    });

    /* Drag */
    cropWindow.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX - currentX;
        startY = e.clientY - currentY;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        currentX = e.clientX - startX;
        currentY = e.clientY - startY;
        updatePreviewTransform();
    });

    window.addEventListener('mouseup', () => isDragging = false);

    function updatePreviewTransform() {
        cropPreview.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scale})`;
    }

    /* 🔥 APPLY CIRCULAR CROP */
    document.getElementById('save-crop').addEventListener('click', () => {
        const size = 400;
        const radius = size / 2;

        const naturalRatio = cropPreview.naturalWidth / cropPreview.width;

        ctx.clearRect(0, 0, size, size);

        ctx.save();
        ctx.beginPath();
        ctx.arc(radius, radius, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(
            cropPreview,
            (-currentX / scale) * naturalRatio,
            (-currentY / scale) * naturalRatio,
            (220 / scale) * naturalRatio,
            (220 / scale) * naturalRatio,
            0, 0, size, size
        );

        ctx.restore();

        displayAvatar.src = canvas.toDataURL('image/png');

        removeBtn.classList.remove('hidden');
        modal.classList.add('hidden');
    });

    document.getElementById('cancel-crop').addEventListener('click', () => {
        modal.classList.add('hidden');
        fileInput.value = "";
    });

    removeBtn.addEventListener('click', () => {
        displayAvatar.src = DEFAULT_AVATAR;
        removeBtn.classList.add('hidden');
        fileInput.value = "";
    });
});