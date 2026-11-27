/**
 * Windows XP QR Code Generator - Main Controller
 * Fully client-side, offline-capable, customizable QR generator
 * Default Logo: voyager.png
 * Native saving support for Android Gallery & Windows PC Save As Dialog
 */

(function () {
  'use strict';

  // --- Sound Effects Engine (Web Audio API Synthesizer) ---
  const AudioEngine = {
    enabled: true,
    ctx: null,

    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.ctx = new AudioContext();
        }
      }
    },

    playClick() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.03);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.03);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.03);
      } catch (e) {}
    },

    playDing() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.35);
      } catch (e) {}
    },

    playTada() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const start = this.ctx.currentTime + (idx * 0.07);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.15, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(start);
          osc.stop(start + 0.35);
        });
      } catch (e) {}
    }
  };

  // Base64 Data URI ensures instant synchronous rendering on Android WebView
  const DEFAULT_LOGO = window.VOYAGER_LOGO_DATA_URI || 'assets/voyager.png';

  // --- App State ---
  const state = {
    contentType: 'url',
    data: 'https://github.com/rxoaman/qr-generator.git',
    fillColor: '#0055ea',
    bgColor: '#ffffff',
    isTransparentBg: false,
    useGradient: false,
    gradientType: 'linear',
    gradientColor: '#3593ff',
    dotsStyle: 'square',
    cornerSquareStyle: 'square',
    cornerDotStyle: 'square',
    logoSrc: DEFAULT_LOGO,
    logoFilename: 'voyager.png (Default)',
    logoScale: 0.20,
    logoMargin: 8,
    hideBackgroundDots: true,
    ecLevel: 'H',
    resolution: 512,
    margin: 4,
    autoScan: true
  };

  let qrCodeInstance = null;
  let renderDebounceTimer = null;

  // --- Notification Modal Helper ---
  function showSaveNotification(title, message, path) {
    const modal = document.getElementById('save-notify-modal');
    if (!modal) return;
    document.getElementById('save-notify-title').textContent = title;
    document.getElementById('save-notify-msg').textContent = message;
    document.getElementById('save-notify-path').textContent = path;
    modal.classList.add('show');
    AudioEngine.playTada();
  }

  // Global callback for Android native bridge
  window.onQRFileSaved = function (filename, location) {
    document.getElementById('status-msg').textContent = `Saved: ${filename}`;
    showSaveNotification(
      'Saved to Android Gallery!',
      'Your QR Code was successfully saved to your phone Photos / Gallery:',
      location
    );
  };

  // --- Helper: Build Payload String ---
  function getPayloadData() {
    switch (state.contentType) {
      case 'url':
        return document.getElementById('input-url').value.trim() || 'https://github.com/rxoaman/qr-generator.git';
      
      case 'wifi': {
        const ssid = document.getElementById('wifi-ssid').value.trim() || 'WiFi';
        const pass = document.getElementById('wifi-pass').value;
        const auth = document.getElementById('wifi-auth').value;
        const hidden = document.getElementById('wifi-hidden').checked;
        return `WIFI:S:${ssid};T:${auth};P:${pass};H:${hidden ? 'true' : 'false'};;`;
      }

      case 'vcard': {
        const name = document.getElementById('vcard-name').value.trim() || 'Aman Rao';
        const phone = document.getElementById('vcard-phone').value.trim();
        const email = document.getElementById('vcard-email').value.trim();
        const org = document.getElementById('vcard-org').value.trim();
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${org}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
      }

      case 'email': {
        const to = document.getElementById('email-to').value.trim();
        const subj = encodeURIComponent(document.getElementById('email-subject').value.trim());
        const body = encodeURIComponent(document.getElementById('email-body').value.trim());
        return `mailto:${to}?subject=${subj}&body=${body}`;
      }

      case 'sms': {
        const phone = document.getElementById('sms-phone').value.trim();
        const body = encodeURIComponent(document.getElementById('sms-body').value.trim());
        return `smsto:${phone}:${body}`;
      }

      case 'text':
        return document.getElementById('input-text').value || 'Hello from Windows XP!';

      default:
        return 'https://github.com/rxoaman/qr-generator.git';
    }
  }

  // --- Helper: Build QRCodeStyling Options ---
  function buildQROptions(customSize = null) {
    const payload = getPayloadData();
    state.data = payload;
    const size = customSize || state.resolution;

    const dotsOptions = {
      type: state.dotsStyle
    };

    if (state.useGradient) {
      dotsOptions.gradient = {
        type: state.gradientType,
        rotation: 45,
        colorStops: [
          { offset: 0, color: state.fillColor },
          { offset: 1, color: state.gradientColor }
        ]
      };
    } else {
      dotsOptions.color = state.fillColor;
    }

    const backgroundOptions = {
      color: state.isTransparentBg ? 'transparent' : state.bgColor
    };

    const imageOptions = {
      hideBackgroundDots: state.hideBackgroundDots,
      imageSize: state.logoScale,
      margin: state.logoMargin
    };

    return {
      width: size,
      height: size,
      type: 'canvas',
      data: payload,
      image: state.logoSrc || undefined,
      margin: state.margin,
      qrOptions: {
        typeNumber: 0,
        mode: 'Byte',
        errorCorrectionLevel: state.ecLevel
      },
      imageOptions: imageOptions,
      dotsOptions: dotsOptions,
      cornersSquareOptions: {
        type: state.cornerSquareStyle,
        color: state.fillColor
      },
      cornersDotOptions: {
        type: state.cornerDotStyle,
        color: state.fillColor
      },
      backgroundOptions: backgroundOptions
    };
  }

  // --- Render QR Code ---
  function updateQRCode() {
    const startTime = performance.now();
    const container = document.getElementById('qr-canvas-container');
    const opts = buildQROptions();

    if (!window.QRCodeStyling) return;

    if (!qrCodeInstance) {
      container.innerHTML = '';
      qrCodeInstance = new QRCodeStyling(opts);
      qrCodeInstance.append(container);
    } else {
      qrCodeInstance.update(opts);
    }

    setTimeout(() => {
      const elapsed = Math.round(performance.now() - startTime);
      document.getElementById('status-msg').textContent = `Rendered in ${elapsed}ms`;
      document.getElementById('status-dim').textContent = `${state.resolution} × ${state.resolution} px`;
      document.getElementById('status-ec').textContent = `Level ${state.ecLevel}`;
      document.getElementById('status-scan').textContent = `Logo: ${state.logoSrc ? state.logoFilename : 'None'}`;
      document.getElementById('payload-preview').textContent = `Encoded: ${state.data}`;

      if (state.autoScan) {
        verifyQRWithJSQR();
      }
    }, 120);
  }

  function scheduleUpdate() {
    clearTimeout(renderDebounceTimer);
    renderDebounceTimer = setTimeout(updateQRCode, 60);
  }

  // --- Scan Verification with jsQR ---
  function verifyQRWithJSQR(retryCount = 0) {
    const canvas = document.querySelector('#qr-canvas-container canvas');
    const badge = document.getElementById('scan-badge');
    const badgeText = document.getElementById('scan-status-text');

    if (!canvas || !window.jsQR) {
      if (badge && badgeText) {
        badge.className = 'xp-scan-badge';
        badgeText.textContent = 'Scan Test: Ready';
      }
      return;
    }

    if (canvas.width === 0 || canvas.height === 0) {
      if (retryCount < 3) {
        setTimeout(() => verifyQRWithJSQR(retryCount + 1), 150);
      }
      return;
    }

    try {
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth'
      });

      if (code) {
        badge.className = 'xp-scan-badge';
        badgeText.innerHTML = '<strong>✅ Scan Test: Verified & Readable!</strong>';
      } else {
        badge.className = 'xp-scan-badge warning';
        badgeText.innerHTML = '<strong>⚠️ Scan Warning:</strong> Hard to decode (try reducing logo size or increasing contrast)';
      }
    } catch (e) {
      badge.className = 'xp-scan-badge';
      badgeText.textContent = 'Scan Test: Ready';
    }
  }

  // --- Unified Multiplatform Save Handler ---
  async function performSave(extension) {
    AudioEngine.playClick();
    if (!qrCodeInstance) return;

    const ext = extension.toLowerCase();
    const mime = ext === 'svg' ? 'image/svg+xml' : (ext === 'jpeg' || ext === 'jpg') ? 'image/jpeg' : 'image/png';
    const filename = `qr-code-${Date.now()}.${ext === 'jpeg' ? 'jpg' : ext}`;

    let dataUri = '';
    const canvas = document.querySelector('#qr-canvas-container canvas');

    if (ext === 'svg') {
      try {
        const rawBlob = await qrCodeInstance.getRawData('svg');
        const text = await rawBlob.text();
        dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
      } catch (e) {
        dataUri = canvas ? canvas.toDataURL('image/png') : '';
      }
    } else {
      if (canvas) {
        dataUri = canvas.toDataURL(mime, 0.95);
      } else {
        const rawBlob = await qrCodeInstance.getRawData(ext);
        dataUri = await new Promise((res) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.readAsDataURL(rawBlob);
        });
      }
    }

    // 1. Check if running inside Android APK
    if (window.AndroidBridge && typeof window.AndroidBridge.saveQRCode === 'function') {
      window.AndroidBridge.saveQRCode(filename, dataUri, mime);
      return;
    }

    // 2. Check if running inside PC Standalone Desktop App (pywebview)
    if (window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_qr_file === 'function') {
      try {
        const res = await window.pywebview.api.save_qr_file(filename, dataUri);
        if (res && res.success) {
          document.getElementById('status-msg').textContent = `Saved: ${filename}`;
          showSaveNotification(
            'Saved on PC Successfully!',
            'Your QR Code was saved to:',
            res.path
          );
        }
        return;
      } catch (err) {
        console.error('pywebview save failed:', err);
      }
    }

    // 3. Fallback for Web Browser: standard <a> download + informative XP popup
    try {
      const a = document.createElement('a');
      a.download = filename;
      a.href = dataUri;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      document.getElementById('status-msg').textContent = `Downloaded: ${filename}`;
      showSaveNotification(
        'Downloaded to Downloads Folder',
        'Your QR Code has been downloaded to your computer Downloads folder as:',
        filename
      );
    } catch (e) {
      alert(`Could not save file: ${e.message}`);
    }
  }

  // --- Download & Copy Actions ---
  function savePNG() {
    performSave('png');
  }

  function saveSVG() {
    performSave('svg');
  }

  function saveJPEG() {
    performSave('jpeg');
  }

  async function copyImageToClipboard() {
    AudioEngine.playClick();
    const canvas = document.querySelector('#qr-canvas-container canvas');
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          AudioEngine.playTada();
          showSaveNotification(
            'Copied to Clipboard!',
            'The QR Code image is now copied to your clipboard.',
            'You can now paste (Ctrl+V) it anywhere!'
          );
        } catch (err) {
          alert('Could not copy directly to clipboard. You can click Save PNG instead.');
        }
      });
    } catch (err) {
      alert('Clipboard access not supported in this environment.');
    }
  }

  // --- Setup UI Event Listeners ---
  function setupEventListeners() {
    // Sound on buttons
    document.querySelectorAll('button, .xp-menu-item, .xp-tool-btn').forEach(el => {
      el.addEventListener('click', () => AudioEngine.playClick());
    });

    // Menus
    const menuItems = document.querySelectorAll('.xp-menu-item');
    menuItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = item.querySelector('.xp-dropdown-menu');
        const isShown = dropdown && dropdown.classList.contains('show');
        document.querySelectorAll('.xp-dropdown-menu').forEach(d => d.classList.remove('show'));
        menuItems.forEach(m => m.classList.remove('active'));
        if (dropdown && !isShown) {
          dropdown.classList.add('show');
          item.classList.add('active');
        }
      });
    });

    document.addEventListener('click', () => {
      document.querySelectorAll('.xp-dropdown-menu').forEach(d => d.classList.remove('show'));
      menuItems.forEach(m => m.classList.remove('active'));
    });

    // Tabs Switcher
    const tabBtns = document.querySelectorAll('.xp-tab-btn');
    const tabPanes = document.querySelectorAll('.xp-tab-pane');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-tab');
        const pane = document.getElementById(targetId);
        if (pane) pane.classList.add('active');
      });
    });

    // Content Type Pills
    const typePills = document.querySelectorAll('.xp-pill[data-type]');
    const contentPanels = document.querySelectorAll('.content-subpanel');

    typePills.forEach(pill => {
      pill.addEventListener('click', () => {
        typePills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const type = pill.getAttribute('data-type');
        state.contentType = type;

        contentPanels.forEach(panel => panel.style.display = 'none');
        const targetPanel = document.getElementById(`panel-${type}`);
        if (targetPanel) targetPanel.style.display = 'block';

        scheduleUpdate();
      });
    });

    // Content input fields
    const inputsToWatch = [
      'input-url', 'wifi-ssid', 'wifi-pass', 'wifi-auth', 'wifi-hidden',
      'vcard-name', 'vcard-phone', 'vcard-email', 'vcard-org',
      'email-to', 'email-subject', 'email-body',
      'sms-phone', 'sms-body', 'input-text'
    ];
    inputsToWatch.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', scheduleUpdate);
        el.addEventListener('change', scheduleUpdate);
      }
    });

    // Quick URL helpers
    document.getElementById('quick-url-https')?.addEventListener('click', () => {
      const input = document.getElementById('input-url');
      if (!input.value.startsWith('http')) input.value = 'https://' + input.value;
      scheduleUpdate();
    });
    document.getElementById('quick-url-gh')?.addEventListener('click', () => {
      document.getElementById('input-url').value = 'https://github.com/rxoaman/qr-generator.git';
      scheduleUpdate();
    });
    document.getElementById('quick-url-google')?.addEventListener('click', () => {
      document.getElementById('input-url').value = 'https://www.google.com';
      scheduleUpdate();
    });
    document.getElementById('quick-url-yt')?.addEventListener('click', () => {
      document.getElementById('input-url').value = 'https://www.youtube.com';
      scheduleUpdate();
    });

    // Color Pickers & Hex sync
    const colorFill = document.getElementById('color-fill');
    const hexFill = document.getElementById('hex-fill');
    const colorBg = document.getElementById('color-bg');
    const hexBg = document.getElementById('hex-bg');
    const colorGrad = document.getElementById('color-gradient');
    const hexGrad = document.getElementById('hex-gradient');

    colorFill.addEventListener('input', (e) => {
      state.fillColor = e.target.value;
      hexFill.value = e.target.value.toUpperCase();
      scheduleUpdate();
    });
    hexFill.addEventListener('input', (e) => {
      let val = e.target.value;
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        state.fillColor = val;
        colorFill.value = val;
        scheduleUpdate();
      }
    });

    colorBg.addEventListener('input', (e) => {
      state.bgColor = e.target.value;
      hexBg.value = e.target.value.toUpperCase();
      scheduleUpdate();
    });
    hexBg.addEventListener('input', (e) => {
      let val = e.target.value;
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        state.bgColor = val;
        colorBg.value = val;
        scheduleUpdate();
      }
    });

    colorGrad.addEventListener('input', (e) => {
      state.gradientColor = e.target.value;
      hexGrad.value = e.target.value.toUpperCase();
      scheduleUpdate();
    });
    hexGrad.addEventListener('input', (e) => {
      let val = e.target.value;
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        state.gradientColor = val;
        colorGrad.value = val;
        scheduleUpdate();
      }
    });

    // Swatches
    document.querySelectorAll('.xp-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        const color = swatch.getAttribute('data-color');
        const parentGroupBox = swatch.closest('.xp-groupbox');
        if (parentGroupBox.textContent.includes('Modules Color')) {
          state.fillColor = color;
          colorFill.value = color;
          hexFill.value = color.toUpperCase();
        } else {
          state.bgColor = color;
          colorBg.value = color;
          hexBg.value = color.toUpperCase();
        }
        scheduleUpdate();
      });
    });

    // Gradient toggle
    const checkGradient = document.getElementById('check-gradient');
    const gradOptionsDiv = document.getElementById('gradient-options');
    checkGradient.addEventListener('change', (e) => {
      state.useGradient = e.target.checked;
      gradOptionsDiv.style.display = e.target.checked ? 'block' : 'none';
      scheduleUpdate();
    });

    document.getElementById('gradient-type').addEventListener('change', (e) => {
      state.gradientType = e.target.value;
      scheduleUpdate();
    });

    // Transparent Background
    const checkBgTrans = document.getElementById('check-bg-transparent');
    const previewBox = document.getElementById('preview-box');
    checkBgTrans.addEventListener('change', (e) => {
      state.isTransparentBg = e.target.checked;
      if (state.isTransparentBg) {
        previewBox.classList.add('checkered');
      } else {
        previewBox.classList.remove('checkered');
      }
      scheduleUpdate();
    });

    // Dot Styles
    document.getElementById('select-dots-style').addEventListener('change', (e) => {
      state.dotsStyle = e.target.value;
      scheduleUpdate();
    });
    document.getElementById('select-corner-square').addEventListener('change', (e) => {
      state.cornerSquareStyle = e.target.value;
      scheduleUpdate();
    });
    document.getElementById('select-corner-dot').addEventListener('change', (e) => {
      state.cornerDotStyle = e.target.value;
      scheduleUpdate();
    });

    // --- Center Logo Controls ---
    const fileLogo = document.getElementById('file-logo');
    const logoThumb = document.getElementById('logo-thumb');
    const logoFilename = document.getElementById('logo-filename');

    // Browse custom logo
    document.getElementById('btn-browse-logo').addEventListener('click', () => fileLogo.click());
    document.getElementById('tool-open-logo').addEventListener('click', () => fileLogo.click());
    document.getElementById('menu-open-logo').addEventListener('click', () => fileLogo.click());

    fileLogo.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          state.logoSrc = event.target.result;
          state.logoFilename = file.name;
          logoThumb.src = event.target.result;
          logoThumb.style.display = 'block';
          logoFilename.textContent = file.name;
          scheduleUpdate();
        };
        reader.readAsDataURL(file);
      }
    });

    // Reset to Default Voyager Logo
    document.getElementById('btn-reset-default-logo').addEventListener('click', () => {
      state.logoSrc = DEFAULT_LOGO;
      state.logoFilename = 'voyager.png (Default)';
      logoThumb.src = DEFAULT_LOGO;
      logoThumb.style.display = 'block';
      logoFilename.textContent = 'voyager.png (Default)';
      scheduleUpdate();
      AudioEngine.playDing();
    });

    // Remove Logo
    document.getElementById('btn-clear-logo').addEventListener('click', () => {
      state.logoSrc = '';
      state.logoFilename = 'None';
      logoThumb.style.display = 'none';
      logoFilename.textContent = 'No logo selected (Plain QR)';
      scheduleUpdate();
      AudioEngine.playDing();
    });

    // Logo Sliders
    const sliderLogoScale = document.getElementById('slider-logo-scale');
    const valLogoScale = document.getElementById('val-logo-scale');
    sliderLogoScale.addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10);
      valLogoScale.textContent = `${pct}%`;
      state.logoScale = pct / 100;
      scheduleUpdate();
    });

    const sliderLogoMargin = document.getElementById('slider-logo-margin');
    const valLogoMargin = document.getElementById('val-logo-margin');
    sliderLogoMargin.addEventListener('input', (e) => {
      const px = parseInt(e.target.value, 10);
      valLogoMargin.textContent = `${px} px`;
      state.logoMargin = px;
      scheduleUpdate();
    });

    document.getElementById('check-hide-dots').addEventListener('change', (e) => {
      state.hideBackgroundDots = e.target.checked;
      scheduleUpdate();
    });

    // Settings Sliders
    document.getElementById('select-ec-level').addEventListener('change', (e) => {
      state.ecLevel = e.target.value;
      scheduleUpdate();
    });

    const sliderRes = document.getElementById('slider-resolution');
    const valRes = document.getElementById('val-resolution');
    sliderRes.addEventListener('input', (e) => {
      const res = parseInt(e.target.value, 10);
      valRes.textContent = `${res} px`;
      state.resolution = res;
      scheduleUpdate();
    });

    const sliderQuiet = document.getElementById('slider-quiet-zone');
    const valQuiet = document.getElementById('val-quiet-zone');
    sliderQuiet.addEventListener('input', (e) => {
      const q = parseInt(e.target.value, 10);
      valQuiet.textContent = `${q} mod`;
      state.margin = q;
      scheduleUpdate();
    });

    document.getElementById('check-auto-scan').addEventListener('change', (e) => {
      state.autoScan = e.target.checked;
      if (state.autoScan) verifyQRWithJSQR();
    });

    // Audio FX toggle
    const checkAudio = document.getElementById('check-audio-fx');
    const soundLabel = document.getElementById('sound-label');
    function toggleAudio(val) {
      AudioEngine.enabled = val;
      checkAudio.checked = val;
      soundLabel.textContent = `Sound: ${val ? 'On' : 'Off'}`;
    }
    checkAudio.addEventListener('change', (e) => toggleAudio(e.target.checked));
    document.getElementById('tool-sound').addEventListener('click', () => toggleAudio(!AudioEngine.enabled));
    document.getElementById('menu-sound-toggle').addEventListener('click', () => toggleAudio(!AudioEngine.enabled));

    // Save & Copy Actions
    document.getElementById('btn-action-png').addEventListener('click', savePNG);
    document.getElementById('btn-action-svg').addEventListener('click', saveSVG);
    document.getElementById('btn-action-jpeg').addEventListener('click', saveJPEG);
    document.getElementById('btn-action-copy').addEventListener('click', copyImageToClipboard);

    document.getElementById('tool-save-png').addEventListener('click', savePNG);
    document.getElementById('tool-save-svg').addEventListener('click', saveSVG);
    document.getElementById('tool-copy').addEventListener('click', copyImageToClipboard);

    document.getElementById('menu-save-png').addEventListener('click', savePNG);
    document.getElementById('menu-save-svg').addEventListener('click', saveSVG);
    document.getElementById('menu-save-jpeg').addEventListener('click', saveJPEG);
    document.getElementById('menu-copy-img').addEventListener('click', copyImageToClipboard);

    // Randomize Colors
    const randomColors = ['#0055ea', '#b91500', '#398327', '#6a1b9a', '#000000', '#0072ce', '#c97100', '#172554'];
    function randomizeColors() {
      const fill = randomColors[Math.floor(Math.random() * randomColors.length)];
      state.fillColor = fill;
      colorFill.value = fill;
      hexFill.value = fill.toUpperCase();
      scheduleUpdate();
      AudioEngine.playDing();
    }
    document.getElementById('tool-random').addEventListener('click', randomizeColors);
    document.getElementById('menu-random-colors').addEventListener('click', randomizeColors);

    // Reset Defaults
    function resetDefaults() {
      state.contentType = 'url';
      document.getElementById('input-url').value = 'https://github.com/rxoaman/qr-generator.git';
      state.fillColor = '#0055ea';
      colorFill.value = '#0055ea';
      hexFill.value = '#0055EA';
      state.bgColor = '#ffffff';
      colorBg.value = '#ffffff';
      hexBg.value = '#FFFFFF';
      state.isTransparentBg = false;
      checkBgTrans.checked = false;
      previewBox.classList.remove('checkered');
      state.useGradient = false;
      checkGradient.checked = false;
      gradOptionsDiv.style.display = 'none';
      state.dotsStyle = 'square';
      document.getElementById('select-dots-style').value = 'square';
      state.cornerSquareStyle = 'square';
      document.getElementById('select-corner-square').value = 'square';
      state.cornerDotStyle = 'square';
      document.getElementById('select-corner-dot').value = 'square';
      
      // Default logo: voyager.png
      state.logoSrc = DEFAULT_LOGO;
      state.logoFilename = 'voyager.png (Default)';
      logoThumb.src = DEFAULT_LOGO;
      logoThumb.style.display = 'block';
      logoFilename.textContent = 'voyager.png (Default)';
      
      state.logoScale = 0.20;
      sliderLogoScale.value = 20;
      valLogoScale.textContent = '20%';
      state.logoMargin = 8;
      sliderLogoMargin.value = 8;
      valLogoMargin.textContent = '8 px';
      state.ecLevel = 'H';
      document.getElementById('select-ec-level').value = 'H';
      state.resolution = 512;
      sliderRes.value = 512;
      valRes.textContent = '512 px';
      state.margin = 4;
      sliderQuiet.value = 4;
      valQuiet.textContent = '4 mod';
      scheduleUpdate();
      AudioEngine.playDing();
    }
    document.getElementById('tool-new').addEventListener('click', resetDefaults);
    document.getElementById('menu-new-qr').addEventListener('click', resetDefaults);
    document.getElementById('menu-reset-all').addEventListener('click', resetDefaults);
    document.getElementById('menu-reset-all-file').addEventListener('click', resetDefaults);

    // File Saved Notification Dialog Events
    const saveNotifyModal = document.getElementById('save-notify-modal');
    function closeSaveNotify() {
      if (saveNotifyModal) saveNotifyModal.classList.remove('show');
    }
    document.getElementById('btn-close-notify')?.addEventListener('click', closeSaveNotify);
    document.getElementById('btn-notify-ok')?.addEventListener('click', closeSaveNotify);

    // About Dialog Events
    const aboutModal = document.getElementById('about-modal');
    function openAbout() {
      aboutModal.classList.add('show');
      AudioEngine.playDing();
    }
    function closeAbout() {
      aboutModal.classList.remove('show');
    }
    document.getElementById('menu-about').addEventListener('click', openAbout);
    document.getElementById('btn-close-about').addEventListener('click', closeAbout);
    document.getElementById('btn-about-ok').addEventListener('click', closeAbout);

    // Presets in menu bar
    document.querySelectorAll('.xp-dropdown-item[data-preset]').forEach(item => {
      item.addEventListener('click', () => {
        const preset = item.getAttribute('data-preset');
        const pill = document.querySelector(`.xp-pill[data-type="${preset}"]`);
        if (pill) pill.click();
      });
    });

    document.getElementById('menu-toggle-checkered').addEventListener('click', () => {
      previewBox.classList.toggle('checkered');
    });
  }

  // --- Initialize App ---
  document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    updateQRCode();
  });

})();
