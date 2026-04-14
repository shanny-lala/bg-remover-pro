const API_URL = "https://shanny01-bg-remover-api.hf.space/api/process";

// ─── Element Refs ────────────────────────────────────────
const dropArea       = document.getElementById('dropArea');
const fileInput      = document.getElementById('fileInput');
const previewSection = document.getElementById('previewSection');
const previewImg     = document.getElementById('previewImg');
const changeBtn      = document.getElementById('changeBtn');
const formatSelect   = document.getElementById('formatSelect');
const processBtn     = document.getElementById('processBtn');
const progressSection= document.getElementById('progressSection');
const progressBar    = document.getElementById('progressBar');
const statusText     = document.getElementById('statusText');
const resultSection  = document.getElementById('resultSection');
const beforeImg      = document.getElementById('beforeImg');
const afterImg       = document.getElementById('afterImg');
const afterImgWrap   = document.getElementById('afterImgWrap');
const downloadAgainBtn = document.getElementById('downloadAgainBtn');
const toast          = document.getElementById('toast');
const toastMsg       = document.getElementById('toastMsg');
const toastIcon      = document.getElementById('toastIcon');

const colorBtns      = document.querySelectorAll('.color-btn');
const customColorPicker = document.getElementById('customColorPicker');
const customColorWrapper = document.querySelector('.custom-color-wrapper');

let currentBlobUrl   = null;
let currentFormat    = 'png';
let activeBgColor    = 'transparent';

// ─── Toast ───────────────────────────────────────────────
function showToast(message, icon = '✅', duration = 3500) {
    toastMsg.textContent = message;
    toastIcon.textContent = icon;
    toast.classList.remove('hidden');
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.classList.add('hidden'), 400);
    }, duration);
}

// ─── Progress ────────────────────────────────────────────
let progressTimer = null;
function startProgress() {
    progressSection.classList.remove('hidden');
    progressBar.style.width = '0%';
    let val = 0;
    progressTimer = setInterval(() => {
        val += Math.random() * 6;
        if (val > 88) val = 88;
        progressBar.style.width = val + '%';
    }, 300);
}

function finishProgress(message = 'Terminé !') {
    clearInterval(progressTimer);
    progressBar.style.width = '100%';
    statusText.textContent = message;
    setTimeout(() => progressSection.classList.add('hidden'), 1800);
}

function resetProgress() {
    clearInterval(progressTimer);
    progressSection.classList.add('hidden');
    progressBar.style.width = '0%';
}

// ─── Background Palette Logic ─────────────────────────────
function updateBackgroundColor(color) {
    activeBgColor = color;
    
    // Reset buttons
    colorBtns.forEach(btn => btn.classList.remove('active'));
    customColorWrapper.classList.remove('active');

    if (color === 'transparent') {
        afterImgWrap.style.backgroundColor = 'transparent';
        afterImgWrap.classList.add('checkerboard');
    } else {
        afterImgWrap.classList.remove('checkerboard');
        afterImgWrap.style.backgroundColor = color;
    }
}

colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        updateBackgroundColor(btn.dataset.color);
        btn.classList.add('active'); // re-add to clicked
    });
});

customColorPicker.addEventListener('input', (e) => {
    updateBackgroundColor(e.target.value);
    customColorWrapper.classList.add('active');
});

customColorPicker.addEventListener('click', () => {
    updateBackgroundColor(customColorPicker.value);
    customColorWrapper.classList.add('active');
});

// ─── File Selection & Preview ─────────────────────────────
function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    previewImg.src = url;
    dropArea.classList.add('hidden');
    previewSection.classList.remove('hidden');
    resultSection.classList.add('hidden');
}

dropArea.addEventListener('click', () => fileInput.click());
dropArea.addEventListener('dragover', (e) => { e.preventDefault(); dropArea.classList.add('dragover'); });
dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    dropArea.classList.remove('dragover');
    handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

changeBtn.addEventListener('click', () => {
    previewSection.classList.add('hidden');
    dropArea.classList.remove('hidden');
    fileInput.value = '';
    resultSection.classList.add('hidden');
    resetProgress();
});

// ─── Process ─────────────────────────────────────────────
processBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) { showToast("Veuillez sélectionner une image d'abord", '⚠️', 2500); return; }

    currentFormat = formatSelect.value;
    processBtn.disabled = true;
    statusText.textContent = 'Analyse de l\'image en cours...';
    startProgress();

    const formData = new FormData();
    formData.append('image', file);
    formData.append('format', currentFormat);

    try {
        const response = await fetch(API_URL, { method: 'POST', body: formData });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.error || `Erreur serveur (${response.status})`);
        }

        const blob = await response.blob();

        // Store blob URL for re-download
        if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
        currentBlobUrl = URL.createObjectURL(blob);

        // Show Before/After
        beforeImg.src = previewImg.src;
        afterImg.src = currentBlobUrl;
        resultSection.classList.remove('hidden');
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Trigger download
        finishProgress('Téléchargement en cours...');
        downloadResult();

        setTimeout(() => showToast('Téléchargement terminé !', '✅', 3000), 600);

    } catch (err) {
        console.error('[BG Remover]', err);
        resetProgress();
        showToast(`Erreur : ${err.message}`, '❌', 4000);
    } finally {
        processBtn.disabled = false;
    }
});

// ─── Download & Export Logic ──────────────────────────────
function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
}

function downloadResult() {
    if (!currentBlobUrl) return;

    if (activeBgColor === 'transparent') {
        triggerDownload(currentBlobUrl, `bg_removed_${Date.now()}.png`);
        showToast('Téléchargement lancé !', '⬇️', 2500);
        return;
    }

    // Bake background color on canvas
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = activeBgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        const formatStr = (activeBgColor === '#ffffff' || currentFormat === 'jpeg') ? 'image/jpeg' : 'image/png';
        const ext = formatStr === 'image/jpeg' ? 'jpg' : 'png';
        const dataUrl = canvas.toDataURL(formatStr, 0.95);
        
        triggerDownload(dataUrl, `bg_removed_colored_${Date.now()}.${ext}`);
        showToast('Image colorisée téléchargée !', '🎨', 2500);
    };
    img.onerror = () => showToast('Erreur lors du traitement couleur', '❌');
    img.src = currentBlobUrl;
}

downloadAgainBtn.addEventListener('click', downloadResult);
