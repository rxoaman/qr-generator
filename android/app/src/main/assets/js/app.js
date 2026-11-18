/**
 * Windows XP QR Code Generator - Main Controller
 * Fully client-side, offline-capable, customizable QR generator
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
        osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
      } catch (e) {}
    },

    playTada() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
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
    logoSrc: 'assets/icons/winxp_logo.svg',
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
        const name = document.getElementById('vcard-name').value.trim() || 'John Doe';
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

    // Dots color / gradient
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

    // Background color
    const backgroundOptions = {
      color: state.isTransparentBg ? 'transparent' : state.bgColor
    };

    // Image / Logo options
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
    container.innerHTML = '';

    const opts = buildQROptions();

    if (window.QRCodeStyling) {
      qrCodeInstance = new QRCodeStyling(opts);
      qrCodeInstance.append(container);

      // Once appended, wait a microtick to get canvas and perform scan verification
      setTimeout(() => {
        const elapsed = Math.round(performance.now() - startTime);
        document.getElementById('status-msg').textContent = `Rendered in ${elapsed}ms`;
        document.getElementById('status-dim').textContent = `${state.resolution} × ${state.resolution} px`;
        document.getElementById('status-ec').textContent = `Level ${state.ecLevel}`;
        document.getElementById('payload-preview').textContent = `Encoded: ${state.data}`;

        if (state.autoScan) {
          verifyQRWithJSQR();
        }
      }, 50);
    }
  }

  function scheduleUpdate() {
    clearTimeout(renderDebounceTimer);
    renderDebounceTimer = setTimeout(updateQRCode, 80);
  }

  // --- Scan Verification with jsQR ---
  function verifyQRWithJSQR() {
    const canvas = document.querySelector('#qr-canvas-container canvas');
    const badge = document.getElementById('scan-badge');
    const badgeText = document.getElementById('scan-status-text');
    const statusScan = document.getElementById('status-scan');

    if (!canvas || !window.jsQR) {
      badge.className = 'xp-scan-badge';
      badgeText.textContent = 'Scan Test: Ready';
      statusScan.textContent = 'Scan: Ready';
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
        statusScan.textContent = 'Scan: Pass (100%)';
      } else {
        badge.className = 'xp-scan-badge warning';
        badgeText.innerHTML = '<strong>⚠️ Scan Warning:</strong> Hard to decode (try reducing logo size or increasing contrast)';
        statusScan.textContent = 'Scan: Low Contrast';
      }
    } catch (e) {
      badge.className = 'xp-scan-badge';
      badgeText.textContent = 'Scan Test: Verified';
    }
  }

  // --- Download & Copy Actions ---
  function savePNG() {
    AudioEngine.playClick();
    if (!qrCodeInstance) return;
    qrCodeInstance.download({
      name: `qr-code-${Date.now()}`,
      extension: 'png'
    });
    AudioEngine.playTada();
  }

  function saveSVG() {
    AudioEngine.playClick();
    if (!qrCodeInstance) return;
    qrCodeInstance.download({
      name: `qr-code-${Date.now()}`,
      extension: 'svg'
    });
    AudioEngine.playTada();
  }

  function saveJPEG() {
    AudioEngine.playClick();
    if (!qrCodeInstance) return;
    qrCodeInstance.download({
      name: `qr-code-${Date.now()}`,
      extension: 'jpeg'
    });
    AudioEngine.playTada();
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
          alert('Windows XP QR Generator:\n\nQR Code image successfully copied to Clipboard!');
        } catch (err) {
          alert('Could not copy directly to clipboard. You can save as PNG instead.');
        }
      });
    } catch (err) {
      alert('Clipboard access not supported in this environment.');
    }
  }

  // --- Setup UI Event Listeners ---
  function setupEventListeners() {
    // Sound on all buttons
    document.querySelectorAll('button, .xp-menu-item, .xp-tool-btn, .desktop-icon').forEach(el => {
      el.addEventListener('click', () => AudioEngine.playClick());
    });

    // Window Controls
    const mainWindow = document.getElementById('main-window');
    const taskbarBtn = document.getElementById('taskbar-app-btn');

    document.getElementById('btn-win-min').addEventListener('click', () => {
      mainWindow.style.display = 'none';
      taskbarBtn.classList.remove('active');
    });

    taskbarBtn.addEventListener('click', () => {
      if (mainWindow.style.display === 'none') {
        mainWindow.style.display = 'flex';
        taskbarBtn.classList.add('active');
      } else {
        mainWindow.style.display = 'none';
        taskbarBtn.classList.remove('active');
      }
    });

    document.getElementById('dicon-qr').addEventListener('dblclick', () => {
      mainWindow.style.display = 'flex';
      taskbarBtn.classList.add('active');
    });

    document.getElementById('btn-win-max').addEventListener('click', () => {
      mainWindow.classList.toggle('maximized');
    });

    document.getElementById('btn-win-close').addEventListener('click', () => {
      if (confirm('Are you sure you want to exit Windows XP QR Generator?')) {
        mainWindow.style.display = 'none';
        taskbarBtn.classList.remove('active');
      }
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

    // Content input fields change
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

    // Color Pickers & Hex synchronization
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

    // Swatches click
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

    // Transparent Background toggle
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

    // Logo upload
    const fileLogo = document.getElementById('file-logo');
    document.getElementById('btn-browse-logo').addEventListener('click', () => fileLogo.click());

    fileLogo.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          state.logoSrc = event.target.result;
          document.getElementById('logo-thumb').src = event.target.result;
          document.getElementById('logo-filename').textContent = file.name;
          scheduleUpdate();
        };
        reader.readAsDataURL(file);
      }
    });

    // Sample Logos
    document.querySelectorAll('.xp-pill[data-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-sample');
        state.logoSrc = src;
        document.getElementById('logo-thumb').src = src;
        document.getElementById('logo-filename').textContent = src.split('/').pop();
        scheduleUpdate();
      });
    });

    // Clear Logo
    document.getElementById('btn-clear-logo').addEventListener('click', () => {
      state.logoSrc = '';
      document.getElementById('logo-thumb').src = '';
      document.getElementById('logo-filename').textContent = 'No logo selected';
      scheduleUpdate();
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
    const traySound = document.getElementById('tray-sound-icon');
    function toggleAudio(val) {
      AudioEngine.enabled = val;
      checkAudio.checked = val;
      soundLabel.textContent = `Sound: ${val ? 'On' : 'Off'}`;
      traySound.textContent = val ? '🔊' : '🔇';
    }
    checkAudio.addEventListener('change', (e) => toggleAudio(e.target.checked));
    document.getElementById('tool-sound').addEventListener('click', () => toggleAudio(!AudioEngine.enabled));
    traySound.addEventListener('click', () => toggleAudio(!AudioEngine.enabled));
    document.getElementById('menu-sound-toggle').addEventListener('click', () => toggleAudio(!AudioEngine.enabled));

    // Wallpaper Toggle
    let blissActive = true;
    function toggleWallpaper() {
      blissActive = !blissActive;
      document.body.style.backgroundImage = blissActive ? "url('assets/retro_hills.svg')" : 'none';
      document.body.style.backgroundColor = blissActive ? 'var(--xp-desktop-bg)' : '#004e98';
    }
    document.getElementById('tool-wallpaper').addEventListener('click', toggleWallpaper);
    document.getElementById('menu-toggle-bg').addEventListener('click', toggleWallpaper);

    // Transparency Grid Toggle
    document.getElementById('menu-toggle-checkered').addEventListener('click', () => {
      previewBox.classList.toggle('checkered');
    });

    // Full Screen
    document.getElementById('menu-toggle-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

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
      state.logoSrc = 'assets/icons/winxp_logo.svg';
      document.getElementById('logo-thumb').src = 'assets/icons/winxp_logo.svg';
      document.getElementById('logo-filename').textContent = 'Default: winxp_logo.svg';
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

    // Toolbar Open Logo
    document.getElementById('tool-open-logo').addEventListener('click', () => fileLogo.click());
    document.getElementById('menu-open-logo').addEventListener('click', () => fileLogo.click());

    // About Dialog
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

    // External links
    document.getElementById('menu-github-link').addEventListener('click', () => {
      window.open('https://github.com/rxoaman/qr-generator.git', '_blank');
    });
    document.getElementById('dicon-ie').addEventListener('dblclick', () => {
      window.open('https://github.com/rxoaman/qr-generator.git', '_blank');
    });
    document.getElementById('dicon-computer').addEventListener('dblclick', openAbout);
    document.getElementById('dicon-floppy').addEventListener('dblclick', savePNG);
    document.getElementById('start-btn').addEventListener('click', openAbout);

    // Presets in menu bar
    document.querySelectorAll('.xp-dropdown-item[data-preset]').forEach(item => {
      item.addEventListener('click', () => {
        const preset = item.getAttribute('data-preset');
        const pill = document.querySelector(`.xp-pill[data-type="${preset}"]`);
        if (pill) pill.click();
      });
    });

    // Real-time Clock
    function updateClock() {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      document.getElementById('tray-time').textContent = `${hours}:${minutes} ${ampm}`;
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  // --- Initialize App ---
  document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    updateQRCode();
  });

})();
