/**
 * QR Code Generator - Main Script
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const qrInput = document.getElementById('qr-input');
    const generateBtn = document.getElementById('generate-btn');
    const qrDisplaySection = document.getElementById('qr-display-section');
    const qrCodeContainer = document.getElementById('qr-code');
    const downloadBtn = document.getElementById('download-btn');
    const actionGroup = document.getElementById('action-group');
    
    // New UI Elements
    const clearBtn = document.getElementById('clear-btn');
    const copyBtn = document.getElementById('copy-btn');
    const errorMsg = document.getElementById('error-msg');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    
    // Settings Elements
    const themeToggleBtn = document.getElementById('theme-toggle');
    const sizeSelect = document.getElementById('qr-size');
    const colorDarkInput = document.getElementById('qr-color-dark');
    const colorLightInput = document.getElementById('qr-color-light');
    
    let currentQRCode = null;
    let toastTimeout = null;
    let hasGenerated = false;

    // --- Settings & LocalStorage ---
    const defaultSettings = {
        theme: 'light',
        size: 180,
        colorDark: '#1e293b',
        colorLight: '#ffffff'
    };

    const loadSettings = () => {
        const savedSettings = JSON.parse(localStorage.getItem('qrSettings')) || defaultSettings;
        
        // Apply theme
        if (savedSettings.theme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            document.body.removeAttribute('data-theme');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
        
        // Apply inputs
        if (savedSettings.size) sizeSelect.value = savedSettings.size;
        if (savedSettings.colorDark) colorDarkInput.value = savedSettings.colorDark;
        if (savedSettings.colorLight) colorLightInput.value = savedSettings.colorLight;

        return { ...defaultSettings, ...savedSettings };
    };

    const saveSettings = () => {
        const settings = {
            theme: document.body.getAttribute('data-theme') || 'light',
            size: parseInt(sizeSelect.value),
            colorDark: colorDarkInput.value,
            colorLight: colorLightInput.value
        };
        localStorage.setItem('qrSettings', JSON.stringify(settings));
        return settings;
    };

    let settings = loadSettings();

    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
        settings = saveSettings();
    });

    // --- Toast Notification ---
    const showToast = (message) => {
        toastMsg.textContent = message;
        toast.classList.add('show');
        
        if (toastTimeout) clearTimeout(toastTimeout);
        
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    // --- Core Generation ---
    const generateQR = (isLivePreview = false) => {
        const inputValue = qrInput.value.trim();
        
        if (!inputValue) {
            if (!isLivePreview) {
                qrInput.classList.add('error');
                errorMsg.style.display = 'block';
                setTimeout(() => qrInput.classList.remove('error'), 500);
                qrInput.focus();
            }
            return;
        }

        hasGenerated = true;
        errorMsg.style.display = 'none';

        if (!isLivePreview) {
            const originalBtnText = generateBtn.innerHTML;
            generateBtn.innerHTML = 'Generating... <i class="fa-solid fa-spinner fa-spin"></i>';
            setTimeout(() => {
                renderQR(inputValue);
                generateBtn.innerHTML = originalBtnText;
                showToast('QR Code generated!');
            }, 300);
        } else {
            renderQR(inputValue);
        }
    };

    const renderQR = (text) => {
        qrCodeContainer.innerHTML = '';
        
        currentQRCode = new QRCode(qrCodeContainer, {
            text: text,
            width: settings.size,
            height: settings.size,
            colorDark : settings.colorDark,
            colorLight : settings.colorLight,
            correctLevel : QRCode.CorrectLevel.H
        });

        // Ensure container is sized appropriately
        qrCodeContainer.style.width = `${settings.size + 20}px`;
        qrCodeContainer.style.height = `${settings.size + 20}px`;

        qrDisplaySection.classList.add('active');
        actionGroup.style.display = 'block';
    };

    // --- Event Listeners ---
    generateBtn.addEventListener('click', () => generateQR(false));

    qrInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateQR(false);
        }
    });

    // Debounce helper for live preview
    let debounceTimer;
    const debouncedLivePreview = () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            if (hasGenerated && qrInput.value.trim() !== '') {
                generateQR(true);
            }
        }, 300);
    };

    qrInput.addEventListener('input', (e) => {
        const val = e.target.value;
        
        if (val.length > 0) {
            clearBtn.style.display = 'flex';
            copyBtn.style.display = 'flex';
            errorMsg.style.display = 'none';
        } else {
            clearBtn.style.display = 'none';
            copyBtn.style.display = 'none';
        }

        if (val.trim() === '') {
            qrDisplaySection.classList.remove('active');
            actionGroup.style.display = 'none';
            qrCodeContainer.style.width = '200px';
            qrCodeContainer.style.height = '200px';
            qrCodeContainer.innerHTML = `
                <div class="placeholder-content">
                    <i class="fa-solid fa-image"></i>
                    <p>Your QR Code will appear here</p>
                </div>
            `;
            currentQRCode = null;
            hasGenerated = false;
        } else {
            debouncedLivePreview();
        }
    });

    // Settings changes trigger live preview and save
    [sizeSelect, colorDarkInput, colorLightInput].forEach(el => {
        el.addEventListener('change', () => {
            settings = saveSettings();
            if (hasGenerated && qrInput.value.trim() !== '') {
                generateQR(true);
            }
        });
    });

    // Clear Button
    clearBtn.addEventListener('click', () => {
        qrInput.value = '';
        qrInput.dispatchEvent(new Event('input'));
        qrInput.focus();
    });

    // Copy Button
    copyBtn.addEventListener('click', () => {
        if (qrInput.value) {
            navigator.clipboard.writeText(qrInput.value).then(() => {
                showToast('Text copied to clipboard!');
            }).catch(err => {
                console.error('Failed to copy text: ', err);
            });
        }
    });

    // Download Button
    downloadBtn.addEventListener('click', () => {
        const img = qrCodeContainer.querySelector('img');
        const canvas = qrCodeContainer.querySelector('canvas');
        
        let imgURI = '';
        if (img && img.src) {
            imgURI = img.src;
        } else if (canvas) {
            imgURI = canvas.toDataURL("image/png");
        }

        if (imgURI) {
            const link = document.createElement('a');
            link.href = imgURI;
            link.download = 'qrcode.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showToast('QR Code downloaded!');
        }
    });
});
