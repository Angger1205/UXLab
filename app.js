(() => {
  'use strict';

  /* ========================================================================
     1. Default States & Teacher Presets
     ======================================================================== */
  const BROKEN_STATE = {
    // Cat 1: Warna & Kontras
    cardBg: '#FFFFFF',
    textColor: '#CBD5E1',
    accentColor: '#94A3B8',
    // Cat 2: Tipografi & Hierarki
    fontFamily: 'decorative',
    titleSize: 12,
    titleBold: false,
    bodySize: 20,
    // Cat 3: Target Sentuh & Hierarki Tombol
    buttonHeight: 28,
    buttonGap: 2,
    cancelStyle: 'same',
    // Cat 4: Aset Grafis & Navigasi
    coverAspect: 'stretched',
    statusBadgeContrast: false,
    navIconStyle: 'abstract',
    navShowLabels: false,
    // Cat 5: Umpan Balik Interaksi
    feedbackToast: false,
    feedbackMicrocopy: 'Berhasil Dipinjam — Ambil di Rak B2',
    feedbackButtonState: false,
    feedbackAudio: false,
    // Jalur C: Error State (Stok = 0)
    errorMicrocopy: 'Error 404: NullPointerException (Stock_Qty = 0)',
    errorIconStyle: 'technical',
    errorActionNotify: false,
    errorActionBack: false,
    errorActionSimilar: false,
    // Jalur C: Dark Mode Aksesibel
    darkBg: '#000000',
    darkCardBg: '#000000',
    darkTextColor: '#334155',
    darkAccentColor: '#38BDF8'
  };

  const FIXED_CORE_BASE = {
    cardBg: '#FFFFFF',
    textColor: '#1E293B',
    accentColor: '#1D4ED8',
    fontFamily: 'sans',
    titleSize: 22,
    titleBold: true,
    bodySize: 14,
    buttonHeight: 48,
    buttonGap: 12,
    cancelStyle: 'secondary',
    coverAspect: 'ratio-2-3',
    statusBadgeContrast: true,
    navIconStyle: 'universal',
    navShowLabels: true,
    feedbackToast: true,
    feedbackMicrocopy: 'Berhasil Dipinjam — Ambil di Rak B2',
    feedbackButtonState: true,
    feedbackAudio: true
  };

  const TEACHER_PRESETS = {
    'preset-broken': {
      label: 'Preset Fase 1 — PerpusGo Rusak Parah',
      focusTab: 'color',
      state: { ...BROKEN_STATE }
    },
    'preset-clinic-1': {
      label: 'Audit Clinic #1 — Kontras Pucat & Tipografi Terbalik',
      focusTab: 'color',
      state: {
        ...BROKEN_STATE,
        ...FIXED_CORE_BASE,
        textColor: '#CBD5E1',
        fontFamily: 'decorative',
        titleSize: 12,
        titleBold: false,
        bodySize: 20
      }
    },
    'preset-clinic-2': {
      label: 'Audit Clinic #2 — Sampul Gepeng & Navigasi Abstrak',
      focusTab: 'assets',
      state: {
        ...BROKEN_STATE,
        ...FIXED_CORE_BASE,
        coverAspect: 'stretched',
        statusBadgeContrast: false,
        navIconStyle: 'abstract',
        navShowLabels: false
      }
    },
    'preset-clinic-3': {
      label: 'Audit Clinic #3 — Tombol Kecil Rapat & Tanpa Feedback',
      focusTab: 'touch',
      state: {
        ...BROKEN_STATE,
        ...FIXED_CORE_BASE,
        accentColor: '#94A3B8',
        buttonHeight: 28,
        buttonGap: 2,
        cancelStyle: 'same',
        feedbackToast: false,
        feedbackButtonState: false,
        feedbackAudio: false
      }
    }
  };

  const SESSION_STORAGE_KEY = 'uxlab_perpusgo_session_v1';
  const TEACHER_PINS = ['GURU', 'GURU2026', 'PPLG2026'];

  function safeStorageGet() {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(data) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // Ignore storage errors (e.g. private browsing)
    }
  }

  function safeStorageRemove() {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  let appState = { ...BROKEN_STATE };

  const uiState = {
    track: 'B',
    showJalurAHints: true,
    activeInspectorTab: 'color',
    activePhoneScreen: 'main',
    activePhoneNav: 'beranda',
    glareEnabled: false,
    isMuted: false,
    bookBorrowed: false,
    bookStock: 3,
    loanHistory: [
      { title: 'Basis Data Relasional', meta: '02 Des 2026 • Rak A4', status: 'Dikembalikan' }
    ],
    frustrationClicks: 0,
    selectedScenarioId: 1,
    activeSimulationId: 0,
    isSimulating: false,
    simStatuses: {},
    phoneToastTimer: null,
    globalToastTimer: null,
    sessionLocked: false,
    groupName: '',
    initialTrack: null,
    upgradedFromB: false,
    startedAt: null,
    teacherUnlocked: false,
    selectedStartTrack: null,
    logoClickCount: 0,
    logoClickTimer: null,
    activeMateriIndex: 0,
    hasSimulated: false,
    resultStale: false,
    lastSimulationEval: null,
    simulationHistory: []
  };

  const MATERI_PANEL_IDS = [
    'materi-intro',
    'materi-color-typo',
    'materi-touch',
    'materi-assets',
    'materi-feedback-ux'
  ];

  /* ========================================================================
     2. DOM References
     ======================================================================== */
  const el = {
    body: document.body,
    brandLogoTrigger: document.getElementById('brandLogoTrigger'),
    groupNameInput: document.getElementById('groupNameInput'),
    trackSelector: document.getElementById('trackSelector'),
    lockedTrackBadge: document.getElementById('lockedTrackBadge'),
    btnChangeTrack: document.getElementById('btnChangeTrack'),
    btnUpgradeToC: document.getElementById('btnUpgradeToC'),
    headerScoreBadge: document.getElementById('headerScoreBadge'),
    btnMateri: document.getElementById('btnMateri'),
    btnTutorial: document.getElementById('btnTutorial'),
    btnReference: document.getElementById('btnReference'),
    btnQuickRefFromA: document.getElementById('btnQuickRefFromA'),
    btnTeacherMode: document.getElementById('btnTeacherMode'),
    teacherMenu: document.getElementById('teacherMenu'),
    btnMuteToggle: document.getElementById('btnMuteToggle'),
    iconAudioOn: document.getElementById('iconAudioOn'),
    iconAudioOff: document.getElementById('iconAudioOff'),
    btnExportPng: document.getElementById('btnExportPng'),
    btnToggleJalurAHints: document.getElementById('btnToggleJalurAHints'),
    inspectorTabs: document.getElementById('inspectorTabs'),
    btnResetBroken: document.getElementById('btnResetBroken'),

    // Cat 1 Controls
    wcagMainBadge: document.getElementById('wcagMainBadge'),
    wcagMainRatio: document.getElementById('wcagMainRatio'),
    wcagMainStatus: document.getElementById('wcagMainStatus'),
    wcagButtonBadge: document.getElementById('wcagButtonBadge'),
    ctrlCardBg: document.getElementById('ctrlCardBg'),
    ctrlCardBgHex: document.getElementById('ctrlCardBgHex'),
    ctrlTextColor: document.getElementById('ctrlTextColor'),
    ctrlTextColorHex: document.getElementById('ctrlTextColorHex'),
    ctrlAccentColor: document.getElementById('ctrlAccentColor'),
    ctrlAccentColorHex: document.getElementById('ctrlAccentColorHex'),

    // Cat 2 Controls
    ctrlFontDecorative: document.getElementById('ctrlFontDecorative'),
    ctrlFontSans: document.getElementById('ctrlFontSans'),
    ctrlTitleSize: document.getElementById('ctrlTitleSize'),
    valTitleSize: document.getElementById('valTitleSize'),
    ctrlTitleBold: document.getElementById('ctrlTitleBold'),
    ctrlBodySize: document.getElementById('ctrlBodySize'),
    valBodySize: document.getElementById('valBodySize'),
    typoHierarchyBadge: document.getElementById('typoHierarchyBadge'),

    // Cat 3 Controls
    ctrlButtonHeight: document.getElementById('ctrlButtonHeight'),
    valButtonHeight: document.getElementById('valButtonHeight'),
    ctrlButtonGap: document.getElementById('ctrlButtonGap'),
    valButtonGap: document.getElementById('valButtonGap'),
    ctrlCancelSame: document.getElementById('ctrlCancelSame'),
    ctrlCancelSecondary: document.getElementById('ctrlCancelSecondary'),

    // Cat 4 Controls
    ctrlCoverStretched: document.getElementById('ctrlCoverStretched'),
    ctrlCoverProportional: document.getElementById('ctrlCoverProportional'),
    ctrlStatusBadge: document.getElementById('ctrlStatusBadge'),
    ctrlNavAbstract: document.getElementById('ctrlNavAbstract'),
    ctrlNavUniversal: document.getElementById('ctrlNavUniversal'),
    ctrlNavLabels: document.getElementById('ctrlNavLabels'),

    // Cat 5 Controls
    ctrlFeedbackToast: document.getElementById('ctrlFeedbackToast'),
    ctrlFeedbackMicrocopy: document.getElementById('ctrlFeedbackMicrocopy'),
    ctrlFeedbackBtnState: document.getElementById('ctrlFeedbackBtnState'),
    ctrlFeedbackAudio: document.getElementById('ctrlFeedbackAudio'),

    // Jalur C Error State Controls
    ctrlErrorMicrocopy: document.getElementById('ctrlErrorMicrocopy'),
    errorJargonBadge: document.getElementById('errorJargonBadge'),
    ctrlErrorIconTechnical: document.getElementById('ctrlErrorIconTechnical'),
    ctrlErrorIconFriendly: document.getElementById('ctrlErrorIconFriendly'),
    ctrlErrorNotify: document.getElementById('ctrlErrorNotify'),
    ctrlErrorBack: document.getElementById('ctrlErrorBack'),
    ctrlErrorSimilar: document.getElementById('ctrlErrorSimilar'),

    // Jalur C Dark Mode Controls
    wcagDarkBadge: document.getElementById('wcagDarkBadge'),
    wcagDarkRatio: document.getElementById('wcagDarkRatio'),
    wcagDarkStatus: document.getElementById('wcagDarkStatus'),
    darkGlareBadge: document.getElementById('darkGlareBadge'),
    ctrlDarkBg: document.getElementById('ctrlDarkBg'),
    ctrlDarkBgHex: document.getElementById('ctrlDarkBgHex'),
    ctrlDarkCardBg: document.getElementById('ctrlDarkCardBg'),
    ctrlDarkCardBgHex: document.getElementById('ctrlDarkCardBgHex'),
    ctrlDarkText: document.getElementById('ctrlDarkText'),
    ctrlDarkTextHex: document.getElementById('ctrlDarkTextHex'),
    ctrlDarkAccent: document.getElementById('ctrlDarkAccent'),
    ctrlDarkAccentHex: document.getElementById('ctrlDarkAccentHex'),

    // Center Stage & Phone Mockup
    phoneScreenTabs: document.getElementById('phoneScreenTabs'),
    btnGlareToggle: document.getElementById('btnGlareToggle'),
    btnResetLoan: document.getElementById('btnResetLoan'),
    phoneScreen: document.getElementById('phoneScreen'),
    phoneScreenTag: document.getElementById('phoneScreenTag'),
    phoneContent: document.getElementById('phoneContent'),
    phoneToast: document.getElementById('phoneToast'),
    phoneBottomNav: document.getElementById('phoneBottomNav'),
    phoneGlareOverlay: document.getElementById('phoneGlareOverlay'),
    stageTelemetry: document.getElementById('stageTelemetry'),

    // Right Validator Panel
    personaCard: document.getElementById('personaCard'),
    personaAvatar: document.getElementById('personaAvatar'),
    personaName: document.getElementById('personaName'),
    personaRole: document.getElementById('personaRole'),
    personaMood: document.getElementById('personaMood'),
    personaQuote: document.getElementById('personaQuote'),
    btnRunSimulation: document.getElementById('btnRunSimulation'),
    btnRunSimLabel: document.getElementById('btnRunSimLabel'),
    scoreText: document.getElementById('scoreText'),
    scoreSplit: document.getElementById('scoreSplit'),
    scoreProgressFill: document.getElementById('scoreProgressFill'),
    simHistoryBox: document.getElementById('simHistoryBox'),
    simHistoryCount: document.getElementById('simHistoryCount'),
    simHistoryList: document.getElementById('simHistoryList'),
    upgradeBannerB: document.getElementById('upgradeBannerB'),
    btnUpgradeToCFromPanel: document.getElementById('btnUpgradeToCFromPanel'),
    scenarioList: document.getElementById('scenarioList'),

    // Start Gate, Upgrade & Teacher PIN Modals
    startGateOverlay: document.getElementById('startGateOverlay'),
    startGateLogo: document.getElementById('startGateLogo'),
    startGroupInput: document.getElementById('startGroupInput'),
    startGateError: document.getElementById('startGateError'),
    btnStartSession: document.getElementById('btnStartSession'),
    modalUpgradeConfirm: document.getElementById('modalUpgradeConfirm'),
    btnConfirmUpgradeC: document.getElementById('btnConfirmUpgradeC'),
    modalChangeTrackConfirm: document.getElementById('modalChangeTrackConfirm'),
    btnConfirmChangeTrack: document.getElementById('btnConfirmChangeTrack'),
    modalTeacherPin: document.getElementById('modalTeacherPin'),
    teacherPinInput: document.getElementById('teacherPinInput'),
    teacherPinError: document.getElementById('teacherPinError'),
    btnPinEnterTeacher: document.getElementById('btnPinEnterTeacher'),
    btnPinResetSession: document.getElementById('btnPinResetSession'),

    // Modals & Global Toast
    modalMateri: document.getElementById('modalMateri'),
    materiTabs: document.getElementById('materiTabs'),
    materiBody: document.getElementById('materiBody'),
    btnMateriPrev: document.getElementById('btnMateriPrev'),
    btnMateriNext: document.getElementById('btnMateriNext'),
    materiStepIndicator: document.getElementById('materiStepIndicator'),
    modalTutorial: document.getElementById('modalTutorial'),
    modalReference: document.getElementById('modalReference'),
    uxlabToast: document.getElementById('uxlabToast')
  };

  /* ========================================================================
     3. Offline Web Audio API Engine
     ======================================================================== */
  const audioEngine = (() => {
    let ctx = null;

    function getContext() {
      if (uiState.isMuted) return null;
      try {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        return ctx;
      } catch (_err) {
        return null;
      }
    }

    function playTone(freqStart, freqEnd, duration, type, volume, delay = 0) {
      const c = getContext();
      if (!c) return;
      try {
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_err) {
        // Ignore audio errors cleanly
      }
    }

    return {
      playSuccessDing() {
        playTone(523.25, 659.25, 0.14, 'sine', 0.10, 0);
        playTone(783.99, 783.99, 0.18, 'triangle', 0.09, 0.08);
      },
      playFailBuzz() {
        playTone(185, 145, 0.20, 'sawtooth', 0.045, 0);
      },
      playFanfare() {
        playTone(523.25, 523.25, 0.14, 'sine', 0.09, 0);
        playTone(659.25, 659.25, 0.14, 'sine', 0.09, 0.10);
        playTone(783.99, 783.99, 0.16, 'sine', 0.09, 0.20);
        playTone(1046.5, 1046.5, 0.28, 'triangle', 0.10, 0.30);
      }
    };
  })();

  /* ========================================================================
     4. WCAG 2.1 Color Math & Validation Helpers
     ======================================================================== */
  function normalizeHex(val) {
    if (typeof val !== 'string') return null;
    let hex = val.trim().replace(/^#/, '');
    if (/^[0-9A-Fa-f]{3}$/.test(hex)) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (!/^[0-9A-Fa-f]{6}$/.test(hex)) return null;
    return '#' + hex.toUpperCase();
  }

  function hexToRgb(hex) {
    const norm = normalizeHex(hex) || '#000000';
    const num = parseInt(norm.slice(1), 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function channelLuminance(c255) {
    const s = c255 / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(rgb) {
    return (
      0.2126 * channelLuminance(rgb.r) +
      0.7152 * channelLuminance(rgb.g) +
      0.0722 * channelLuminance(rgb.b)
    );
  }

  function getContrastRatio(hex1, hex2) {
    const l1 = relativeLuminance(hexToRgb(hex1));
    const l2 = relativeLuminance(hexToRgb(hex2));
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function hasTechnicalJargon(text) {
    const pattern = /\b(error|404|500|null|nullptr|nullpointer|nullpointerexception|exception|undefined|nan|fatal|crash|stacktrace|sql|syntax|err_|stock_qty)\b/i;
    return pattern.test(text || '');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ========================================================================
     5. UX Scenario Validation Engine (6 Core + 3 Jalur C)
     ======================================================================== */
  function evaluateScenarios(s) {
    const mainContrast = getContrastRatio(s.textColor, s.cardBg);
    const btnTextContrast = getContrastRatio(s.accentColor, '#FFFFFF');
    const btnCardContrast = getContrastRatio(s.accentColor, s.cardBg);

    // S1: Koridor Terang
    const s1Checks = {
      contrast: mainContrast >= 4.5,
      font: s.fontFamily === 'sans',
      titleSize: s.titleSize >= 20 && s.titleSize <= 24,
      titleBold: s.titleBold === true,
      bodySize: s.bodySize >= 13 && s.bodySize <= 16,
      hierarchy: s.titleSize > s.bodySize
    };
    const s1Pass = Object.values(s1Checks).every(Boolean);
    const s1Issues = [];
    if (!s1Checks.contrast) s1Issues.push(`kontras ${mainContrast.toFixed(2)}:1 (< 4.5:1)`);
    if (!s1Checks.font) s1Issues.push('font dekoratif sulit dibaca');
    if (!s1Checks.hierarchy) s1Issues.push('judul lebih kecil/sama dengan isi');
    if (!s1Checks.titleSize || !s1Checks.titleBold) s1Issues.push('judul belum 20–24px Bold');
    if (!s1Checks.bodySize) s1Issues.push('teks isi belum 13–16px');

    // S2: Satu Tangan / Ibu Jari
    const s2HeightOk = s.buttonHeight >= 44;
    const s2GapOk = s.buttonGap >= 8;
    const s2Pass = s2HeightOk && s2GapOk;
    const s2Issues = [];
    if (!s2HeightOk) s2Issues.push(`tinggi tombol ${s.buttonHeight}px (< 44px)`);
    if (!s2GapOk) s2Issues.push(`jarak ${s.buttonGap}px (< 8px)`);

    // S3: Identifikasi Cepat
    const s3CoverOk = s.coverAspect === 'ratio-2-3';
    const s3BadgeOk = s.statusBadgeContrast === true;
    const s3Pass = s3CoverOk && s3BadgeOk;
    const s3Issues = [];
    if (!s3CoverOk) s3Issues.push('sampul masih gepeng/distorsi');
    if (!s3BadgeOk) s3Issues.push('lencana status masih samar');

    // S4: Kepastian Transaksi
    const s4ToastOk = s.feedbackToast === true && s.feedbackMicrocopy.trim().length >= 5;
    const s4StateOk = s.feedbackButtonState === true;
    const s4Pass = s4ToastOk && s4StateOk;
    const s4Issues = [];
    if (!s4ToastOk) s4Issues.push('toast konfirmasi belum aktif/kosong');
    if (!s4StateOk) s4Issues.push('status tombol & stok tidak berubah');

    // S5: Cegah Salah Batal
    const s5BtnContrastOk = btnTextContrast >= 4.5 && btnCardContrast >= 3.0;
    const s5CancelOk = s.cancelStyle === 'secondary';
    const s5GapOk = s.buttonGap >= 8;
    const s5Pass = s5BtnContrastOk && s5CancelOk && s5GapOk;
    const s5Issues = [];
    if (!s5BtnContrastOk) s5Issues.push(`aksen tombol kurang kontras (${btnTextContrast.toFixed(2)}:1)`);
    if (!s5CancelOk) s5Issues.push('tombol "Batal" masih solid sama persis');
    if (!s5GapOk) s5Issues.push(`jarak tombol ${s.buttonGap}px (< 8px)`);

    // S6: Cek Riwayat
    const s6IconOk = s.navIconStyle === 'universal';
    const s6LabelOk = s.navShowLabels === true;
    const s6Pass = s6IconOk && s6LabelOk;
    const s6Issues = [];
    if (!s6IconOk) s6Issues.push('ikon masih abstrak');
    if (!s6LabelOk) s6Issues.push('label teks navigasi disembunyikan');

    // S7 (Jalur C): Error State Ramah
    const trimmedErr = s.errorMicrocopy.trim();
    const s7LenOk = trimmedErr.length >= 10;
    const s7NoJargon = !hasTechnicalJargon(trimmedErr);
    const s7IconOk = s.errorIconStyle === 'friendly';
    const s7NotifyOk = s.errorActionNotify === true;
    const s7Pass = s7LenOk && s7NoJargon && s7IconOk && s7NotifyOk;
    const s7Issues = [];
    if (!s7LenOk) s7Issues.push('pesan terlalu singkat');
    if (!s7NoJargon) s7Issues.push('masih ada jargon teknis (404/Null/Error)');
    if (!s7IconOk) s7Issues.push('ikon masih bernuansa error teknis');
    if (!s7NotifyOk) s7Issues.push('opsi "Ingatkan Saat Tersedia" belum aktif');

    // S8 (Jalur C): Dark Mode Aksesibel
    const darkBgLum = relativeLuminance(hexToRgb(s.darkBg));
    const darkCardLum = relativeLuminance(hexToRgb(s.darkCardBg));
    const darkContrast = getContrastRatio(s.darkTextColor, s.darkCardBg);
    const darkBgUpper = (normalizeHex(s.darkBg) || '#000000').toUpperCase();
    const darkCardUpper = (normalizeHex(s.darkCardBg) || '#000000').toUpperCase();
    const darkTextUpper = (normalizeHex(s.darkTextColor) || '#334155').toUpperCase();

    const s8DarkEnough = darkBgLum <= 0.12 && darkCardLum <= 0.18;
    const s8Separation = darkBgUpper !== darkCardUpper;
    const s8NoHarshHalation = !(darkBgUpper === '#000000' && darkTextUpper === '#FFFFFF');
    const s8ContrastOk = darkContrast >= 4.5;
    const s8Pass = s8DarkEnough && s8Separation && s8NoHarshHalation && s8ContrastOk;
    const s8Issues = [];
    if (!s8DarkEnough) s8Issues.push('latar/kartu belum bernuansa gelap');
    if (!s8Separation) s8Issues.push('warna latar dan kartu menyatu tanpa elevasi');
    if (!s8NoHarshHalation) s8Issues.push('hitam #000000 + putih #FFFFFF memicu silau');
    if (!s8ContrastOk) s8Issues.push(`kontras gelap ${darkContrast.toFixed(2)}:1 (< 4.5:1)`);

    // S9 (Jalur C): Anti Dead-End
    const solutionCount = [s.errorActionNotify, s.errorActionBack, s.errorActionSimilar].filter(Boolean).length;
    const s9BackOk = s.errorActionBack === true;
    const s9CountOk = solutionCount >= 2;
    const s9Pass = s9BackOk && s9CountOk;
    const s9Issues = [];
    if (!s9BackOk) s9Issues.push('tombol "Kembali ke Katalog" belum aktif');
    if (!s9CountOk) s9Issues.push(`baru ${solutionCount} tombol solusi (min. 2)`);

    const list = [
      {
        id: 1,
        code: 'S1',
        title: 'Koridor Terang',
        track: 'core',
        persona: 'raka',
        relatedTab: 'color',
        relatedScreen: 'main',
        passed: s1Pass,
        neutralDesc: 'Menguji keterbacaan teks & hierarki judul di cahaya terang',
        reason: s1Pass
          ? `Kontras ${mainContrast.toFixed(2)}:1, Sans-Serif, Judul ${s.titleSize}px Bold > Isi ${s.bodySize}px`
          : `Gagal: ${s1Issues.join(', ')}`,
        failQuote: `Aduh, layar silau di koridor! Tulisan buku ini ${s1Issues.join(' dan ')}. Mata saya kesulitan membaca judulnya!`,
        passQuote: `Mantap! Di bawah cahaya koridor yang terang, judul buku tetap kontras (${mainContrast.toFixed(2)}:1) dan langsung terbaca jelas.`
      },
      {
        id: 2,
        code: 'S2',
        title: 'Satu Tangan / Ibu Jari',
        track: 'core',
        persona: 'raka',
        relatedTab: 'touch',
        relatedScreen: 'main',
        passed: s2Pass,
        neutralDesc: 'Menguji tinggi tombol & jarak aman untuk satu tangan',
        reason: s2Pass
          ? `Tinggi ${s.buttonHeight}px (≥44px) & jarak ${s.buttonGap}px (≥8px)`
          : `Gagal: ${s2Issues.join(', ')}`,
        failQuote: `Tombolnya susah dipencet sambil jalan pakai satu tangan! ${s2Issues.join(' dan ')}, jempol saya sering meleset.`,
        passQuote: `Nyaman banget! Tombol tingginya ${s.buttonHeight}px dengan jarak ${s.buttonGap}px, jempol saya langsung pas menekan tanpa salah sentuh.`
      },
      {
        id: 3,
        code: 'S3',
        title: 'Identifikasi Cepat',
        track: 'core',
        persona: 'raka',
        relatedTab: 'assets',
        relatedScreen: 'main',
        passed: s3Pass,
        neutralDesc: 'Menguji proporsi sampul buku & kejelasan lencana status',
        reason: s3Pass
          ? 'Sampul proporsional 2:3 & lencana status kontras'
          : `Gagal: ${s3Issues.join(', ')}`,
        failQuote: `Saya bingung mana buku yang bisa dipinjam dan mana yang habis. ${s3Issues.join(' dan ')} bikin tampilan terlihat asal-asalan.`,
        passQuote: `Sekilas langsung ketahuan! Sampul buku proporsional 2:3 rapi, label hijau "Tersedia" dan merah "Dipinjam" sangat jelas.`
      },
      {
        id: 4,
        code: 'S4',
        title: 'Kepastian Transaksi',
        track: 'core',
        persona: 'raka',
        relatedTab: 'feedback',
        relatedScreen: 'main',
        passed: s4Pass,
        neutralDesc: 'Menguji notifikasi & respons sistem saat meminjam buku',
        reason: s4Pass
          ? 'Toast informatif & status tombol/stok aktif'
          : `Gagal: ${s4Issues.join(', ')}`,
        failQuote: `Saya sudah tekan "Pinjam Buku" berkali-kali tapi tidak ada reaksi apa-apa! ${s4Issues.join(' dan ')}. Jadi masuk tidak ya?`,
        passQuote: `Jelas dan menenangkan! Begitu diklik langsung muncul notifikasi "${s.feedbackMicrocopy.trim()}" dan tombol berubah jadi "Dipinjam ✓".`
      },
      {
        id: 5,
        code: 'S5',
        title: 'Cegah Salah Batal',
        track: 'core',
        persona: 'raka',
        relatedTab: 'touch',
        relatedScreen: 'main',
        passed: s5Pass,
        neutralDesc: 'Menguji perbedaan visual tombol utama vs tombol Batal',
        reason: s5Pass
          ? `Aksi utama kontras (${btnTextContrast.toFixed(2)}:1), "Batal" sekunder`
          : `Gagal: ${s5Issues.join(', ')}`,
        failQuote: `Hampir saja saya membatalkan pinjaman! Tombol "Pinjam" dan "Batal" susah dibedakan karena ${s5Issues.join(' dan ')}.`,
        passQuote: `Hierarki tombolnya aman! Tombol "Pinjam Buku" solid menonjol, sedangkan tombol "Batal" tampil sekunder dan berjarak aman.`
      },
      {
        id: 6,
        code: 'S6',
        title: 'Cek Riwayat (Pustakawan)',
        track: 'core',
        persona: 'sari',
        relatedTab: 'assets',
        relatedScreen: 'main',
        passed: s6Pass,
        neutralDesc: 'Menguji kejelasan ikon & label menu navigasi bawah',
        reason: s6Pass
          ? 'Ikon universal & 4 label teks navigasi aktif'
          : `Gagal: ${s6Issues.join(', ')}`,
        failQuote: `Ibu bingung mencari menu Riwayat Peminjaman di bawah sini. ${s6Issues.join(' dan ')}, simbol abstraknya tidak bisa ditebak.`,
        passQuote: `Terima kasih Nak, menu navigasi bawah sekarang sangat jelas! Ikon jam dan label "Riwayat" mudah dipahami siapa saja.`
      },
      {
        id: 7,
        code: 'S7',
        title: 'Stok 0 Ramah & Solusi',
        track: 'c',
        persona: 'raka',
        relatedTab: 'error',
        relatedScreen: 'error',
        passed: s7Pass,
        neutralDesc: 'Menguji keramahan pesan & pengingat saat stok buku habis',
        reason: s7Pass
          ? 'Microcopy ramah bebas jargon + ikon ramah + Pengingat'
          : `Gagal: ${s7Issues.join(', ')}`,
        failQuote: `Saat buku habis malah muncul tulisan teknis yang bikin panik! Masalahnya: ${s7Issues.join(', ')}.`,
        passQuote: `Pesan stok habisnya sopan dan mudah dimengerti, plus ada tombol "Ingatkan Saat Tersedia" jadi saya tidak kecewa!`
      },
      {
        id: 8,
        code: 'S8',
        title: 'Dark Mode Aksesibel',
        track: 'c',
        persona: 'raka',
        relatedTab: 'dark',
        relatedScreen: 'dark',
        passed: s8Pass,
        neutralDesc: 'Menguji kenyamanan kontras & elevasi pada Dark Mode',
        reason: s8Pass
          ? `Kontras gelap ${darkContrast.toFixed(2)}:1, elevasi & bebas silau`
          : `Gagal: ${s8Issues.join(', ')}`,
        failQuote: `Mode gelapnya tidak nyaman di mata waktu belajar malam: ${s8Issues.join(', ')}.`,
        passQuote: `Mode gelapnya adem di mata! Permukaan kartu terpisah rapi dari latar gelap dan teksnya sangat terbaca (${darkContrast.toFixed(2)}:1).`
      },
      {
        id: 9,
        code: 'S9',
        title: 'Anti Dead-End Tombol Kembali',
        track: 'c',
        persona: 'raka',
        relatedTab: 'error',
        relatedScreen: 'error',
        passed: s9Pass,
        neutralDesc: 'Menguji ketersediaan tombol solusi & kembali ke katalog',
        reason: s9Pass
          ? `${solutionCount} tombol solusi aktif termasuk "Kembali ke Katalog"`
          : `Gagal: ${s9Issues.join(', ')}`,
        failQuote: `Saya terjebak di halaman stok habis! ${s9Issues.join(' dan ')}, tidak ada jalan keluar ke katalog.`,
        passQuote: `Tidak ada jalan buntu lagi! Ada ${solutionCount} pilihan solusi dan tombol "Kembali ke Katalog" langsung membawa saya balik.`
      }
    ];

    return {
      mainContrast,
      btnTextContrast,
      btnCardContrast,
      darkContrast,
      darkBgLum,
      darkCardLum,
      darkSeparation: s8Separation,
      darkNoHarshHalation: s8NoHarshHalation,
      s1Pass,
      s2Pass,
      s3Pass,
      s4Pass,
      s5Pass,
      s6Pass,
      s7Pass,
      s8Pass,
      s9Pass,
      scenarios: list
    };
  }

  function getActiveScenarios(evalData) {
    return uiState.track === 'C'
      ? evalData.scenarios
      : evalData.scenarios.filter((sc) => sc.track === 'core');
  }

  function computeTabPassMap(evalData) {
    return {
      color: evalData.mainContrast >= 4.5 && evalData.btnTextContrast >= 4.5 && evalData.btnCardContrast >= 3.0,
      typo:
        appState.fontFamily === 'sans' &&
        appState.titleSize >= 20 &&
        appState.titleSize <= 24 &&
        appState.titleBold &&
        appState.bodySize >= 13 &&
        appState.bodySize <= 16 &&
        appState.titleSize > appState.bodySize,
      touch: evalData.s2Pass && appState.cancelStyle === 'secondary',
      assets: evalData.s3Pass && evalData.s6Pass,
      feedback: evalData.s4Pass,
      error: evalData.s7Pass && evalData.s9Pass,
      dark: evalData.s8Pass
    };
  }

  /* ========================================================================
     6. Inline SVG Asset Generators (100% Offline)
     ======================================================================== */
  function getBookCoverSVG(bookKey, stretched) {
    const preserve = stretched ? 'none' : 'xMidYMid slice';

    if (bookKey === 'pplg') {
      return `
        <svg viewBox="0 0 120 180" preserveAspectRatio="${preserve}" aria-hidden="true">
          <defs>
            <linearGradient id="covGrad1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1E3A8A"/>
              <stop offset="100%" stop-color="#2563EB"/>
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill="url(#covGrad1)"/>
          <rect x="0" y="0" width="12" height="180" fill="#172554" opacity="0.55"/>
          <circle cx="88" cy="44" r="34" fill="#60A5FA" opacity="0.22"/>
          <circle cx="34" cy="142" r="28" fill="#93C5FD" opacity="0.16"/>
          <rect x="22" y="24" width="78" height="18" rx="4" fill="#DBEAFE" opacity="0.24"/>
          <text x="27" y="37" fill="#FFFFFF" font-size="9" font-weight="700" font-family="sans-serif">SMK PPLG • X</text>
          <text x="22" y="72" fill="#FFFFFF" font-size="14" font-weight="800" font-family="sans-serif">DESAIN</text>
          <text x="22" y="90" fill="#BFDBFE" font-size="14" font-weight="800" font-family="sans-serif">UI/UX</text>
          <rect x="22" y="106" width="76" height="44" rx="6" fill="#0F172A" opacity="0.35"/>
          <rect x="29" y="114" width="26" height="28" rx="3" fill="#38BDF8"/>
          <rect x="61" y="114" width="30" height="8" rx="2" fill="#E0F2FE"/>
          <rect x="61" y="126" width="22" height="6" rx="2" fill="#93C5FD"/>
          <rect x="61" y="136" width="26" height="6" rx="2" fill="#60A5FA"/>
          <text x="22" y="167" fill="#DBEAFE" font-size="8.5" font-weight="600" font-family="sans-serif">Pustaka Digital</text>
        </svg>
      `;
    }

    if (bookKey === 'python') {
      return `
        <svg viewBox="0 0 120 180" preserveAspectRatio="${preserve}" aria-hidden="true">
          <defs>
            <linearGradient id="covGrad2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0F766E"/>
              <stop offset="100%" stop-color="#059669"/>
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill="url(#covGrad2)"/>
          <rect x="0" y="0" width="12" height="180" fill="#064E3B" opacity="0.5"/>
          <circle cx="92" cy="144" r="32" fill="#6EE7B7" opacity="0.22"/>
          <text x="22" y="42" fill="#A7F3D0" font-size="9" font-weight="700" font-family="sans-serif">MODUL PRAKTIK</text>
          <text x="22" y="72" fill="#FFFFFF" font-size="14" font-weight="800" font-family="sans-serif">PYTHON</text>
          <text x="22" y="90" fill="#D1FAE5" font-size="13" font-weight="700" font-family="sans-serif">ALGORITMA</text>
          <path d="M26 116H74M26 128H92M26 140H64" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
          <text x="22" y="166" fill="#D1FAE5" font-size="8.5" font-weight="600" font-family="sans-serif">Edisi Sekolah</text>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 120 180" preserveAspectRatio="${preserve}" aria-hidden="true">
        <defs>
          <linearGradient id="covGrad3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4338CA"/>
            <stop offset="100%" stop-color="#7C3AED"/>
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill="url(#covGrad3)"/>
        <rect x="0" y="0" width="12" height="180" fill="#312E81" opacity="0.55"/>
        <polygon points="68,36 104,96 32,96" fill="#C4B5FD" opacity="0.25"/>
        <text x="22" y="42" fill="#E0E7FF" font-size="9" font-weight="700" font-family="sans-serif">ASET DIGITAL</text>
        <text x="22" y="72" fill="#FFFFFF" font-size="14" font-weight="800" font-family="sans-serif">GRAFIS</text>
        <text x="22" y="90" fill="#DDD6FE" font-size="13" font-weight="700" font-family="sans-serif">VEKTOR</text>
        <circle cx="64" cy="128" r="22" fill="#FDE68A" opacity="0.85"/>
        <rect x="44" y="114" width="26" height="26" rx="5" fill="#A78BFA" opacity="0.9"/>
      </svg>
    `;
  }

  function getNavIconSVG(tabKey, style) {
    if (style === 'abstract') {
      const shapes = {
        beranda: '<circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2"/>',
        cari: '<polygon points="12,4 20,19 4,19" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
        riwayat: '<rect x="5" y="5" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"/>',
        profil: '<polygon points="12,3 14.8,9 21,9.7 16.4,14 17.6,20.5 12,17.2 6.4,20.5 7.6,14 3,9.7 9.2,9" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>'
      };
      return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">${shapes[tabKey]}</svg>`;
    }

    const universal = {
      beranda: '<path d="M4 10.5L12 4L20 10.5V19.5C20 20.05 19.55 20.5 19 20.5H14.5V14.5H9.5V20.5H5C4.45 20.5 4 20.05 4 19.5V10.5Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
      cari: '<circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.9"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      riwayat: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.5V12L15 14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      profil: '<circle cx="12" cy="8.5" r="3.8" stroke="currentColor" stroke-width="1.9"/><path d="M5 20C5.8 16.5 8.5 14.5 12 14.5C15.5 14.5 18.2 16.5 19 20" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'
    };
    return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">${universal[tabKey]}</svg>`;
  }

  function getErrorIconSVG(style) {
    if (style === 'technical') {
      return `
        <svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
          <polygon points="22,6 42,6 58,22 58,42 42,58 22,58 6,42 6,22" fill="#FEE2E2" stroke="#DC2626" stroke-width="3"/>
          <path d="M23 23L41 41M41 23L23 41" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="#EEF2FF"/>
        <rect x="17" y="19" width="24" height="28" rx="4" fill="#4338CA"/>
        <rect x="21" y="23" width="16" height="20" rx="2" fill="#E0E7FF"/>
        <circle cx="45" cy="21" r="9" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2.5"/>
        <path d="M45 17V21.5M45 24.5V25" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `;
  }

  function getAvatarSVG(persona, mood) {
    const isSari = persona === 'sari';
    const skin = '#F6C7A3';
    const hairOrHijab = isSari ? '#4338CA' : '#1E293B';
    const shirt = isSari ? '#0F766E' : '#2563EB';

    let brows = '<path d="M17 20H22M26 20H31" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>';
    let mouth = '<path d="M20.5 31H27.5" stroke="#7C2D12" stroke-width="1.8" stroke-linecap="round"/>';
    let extra = '';

    if (mood === 'protest') {
      brows = '<path d="M16.5 19L22 21.5M31.5 19L26 21.5" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>';
      mouth = '<path d="M20 33C21.5 30.2 26.5 30.2 28 33" stroke="#991B1B" stroke-width="2" fill="none" stroke-linecap="round"/>';
      extra = '<path d="M38 14C39.5 16.5 39.5 19 37.5 19.5C35.5 19.5 35.5 16.5 38 14Z" fill="#38BDF8"/>';
    } else if (mood === 'happy') {
      brows = '<path d="M17 19.5C18.5 18 20.5 18 22 19.5M26 19.5C27.5 18 29.5 18 31 19.5" stroke="#1E293B" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M19.5 30C21.5 33.8 26.5 33.8 28.5 30" stroke="#065F46" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
      extra = '<circle cx="10" cy="13" r="2" fill="#10B981"/><circle cx="39" cy="11" r="2.2" fill="#F59E0B"/>';
    } else if (mood === 'testing') {
      brows = '<path d="M17 19.5H22M26 18.5L31 19.5" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/>';
      mouth = '<circle cx="24" cy="31.5" r="2" fill="#7C2D12"/>';
    }

    const glasses = isSari
      ? '<rect x="16" y="21.5" width="6.5" height="5" rx="1.5" stroke="#1E293B" stroke-width="1.3" fill="none"/><rect x="25.5" y="21.5" width="6.5" height="5" rx="1.5" stroke="#1E293B" stroke-width="1.3" fill="none"/><path d="M22.5 23.5H25.5" stroke="#1E293B" stroke-width="1.3"/>'
      : '';

    const headWrap = isSari
      ? `<path d="M11 26C11 13 17 8 24 8C31 8 37 13 37 26V40H11V26Z" fill="${hairOrHijab}"/><circle cx="24" cy="24" r="10.5" fill="${skin}"/>`
      : `<circle cx="24" cy="24" r="11" fill="${skin}"/><path d="M13 22C13 13 18 9 24 9C30 9 35 13 35 22C33 17 29 15 24 15C19 15 15 17 13 22Z" fill="${hairOrHijab}"/>`;

    return `
      <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true">
        <rect width="48" height="48" rx="24" fill="#F8FAFC"/>
        <path d="M9 48C10.5 39 16.5 36 24 36C31.5 36 37.5 39 39 48H9Z" fill="${shirt}"/>
        ${headWrap}
        ${brows}
        <circle cx="19.5" cy="24" r="1.6" fill="#0F172A"/>
        <circle cx="28.5" cy="24" r="1.6" fill="#0F172A"/>
        ${glasses}
        ${mouth}
        ${extra}
      </svg>
    `;
  }

  /* ========================================================================
     7. Render Functions (Inspector, Phone Mockup, Validator)
     ======================================================================== */
  function syncInspectorControls(evalData) {
    // Track, Hint & Teacher Mode body classes
    el.body.classList.toggle('track-a', uiState.track === 'A');
    el.body.classList.toggle('track-b', uiState.track === 'B');
    el.body.classList.toggle('track-c', uiState.track === 'C');
    el.body.classList.toggle('show-jalur-a-hints', uiState.track === 'A' && uiState.showJalurAHints);
    el.body.classList.toggle('teacher-mode', uiState.teacherUnlocked);

    // Locked group & track badge state
    el.groupNameInput.readOnly = !uiState.teacherUnlocked && uiState.sessionLocked;
    if (uiState.track === 'A') {
      el.lockedTrackBadge.textContent = '🔒 Jalur A (Pendampingan)';
      el.lockedTrackBadge.className = 'locked-track-badge is-track-a';
    } else if (uiState.track === 'B') {
      el.lockedTrackBadge.textContent = '🔒 Jalur B (Reguler)';
      el.lockedTrackBadge.className = 'locked-track-badge is-track-b';
    } else {
      el.lockedTrackBadge.textContent = uiState.upgradedFromB
        ? '🔒 Jalur C (Naik dari B)'
        : '🔒 Jalur C (Pengayaan)';
      el.lockedTrackBadge.className = 'locked-track-badge is-track-c';
    }
    el.btnUpgradeToC.classList.toggle('is-hidden', uiState.teacherUnlocked || uiState.track !== 'B');

    el.btnToggleJalurAHints.classList.toggle('is-on', uiState.showJalurAHints);
    el.btnToggleJalurAHints.textContent = uiState.showJalurAHints
      ? 'Sembunyikan Petunjuk'
      : 'Tampilkan Petunjuk Jalur A';

    // Track segmented buttons
    el.trackSelector.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.track === uiState.track);
    });

    // Inspector tab status dots (revealed only from verified simulation results)
    const showVerifiedTabs =
      uiState.hasSimulated &&
      !uiState.resultStale &&
      !uiState.isSimulating &&
      Boolean(uiState.lastSimulationEval);

    const tabPassMap = showVerifiedTabs
      ? uiState.lastSimulationEval.tabPassMap
      : null;

    el.inspectorTabs.querySelectorAll('.tab-status-dot[data-dot]').forEach((dot) => {
      const tabKey = dot.dataset.dot;
      if (!tabPassMap) {
        dot.classList.add('is-pending');
        dot.classList.remove('is-pass', 'is-fail');
      } else {
        const isOk = Boolean(tabPassMap[tabKey]);
        dot.classList.remove('is-pending');
        dot.classList.toggle('is-pass', isOk);
        dot.classList.toggle('is-fail', !isOk);
      }
    });

    // Cat 1 WCAG badges & inputs
    const mainRatio = evalData.mainContrast;
    const mainOk = mainRatio >= 4.5;
    el.wcagMainBadge.classList.toggle('is-pass', mainOk);
    el.wcagMainBadge.classList.toggle('is-fail', !mainOk);
    el.wcagMainRatio.textContent = `${mainRatio.toFixed(2)}:1`;
    el.wcagMainStatus.classList.toggle('is-pass', mainOk);
    el.wcagMainStatus.classList.toggle('is-fail', !mainOk);
    el.wcagMainStatus.textContent = mainOk ? 'LULUS WCAG AA (≥ 4.5:1)' : 'GAGAL (< 4.5:1)';

    const btnOk = evalData.btnTextContrast >= 4.5 && evalData.btnCardContrast >= 3.0;
    el.wcagButtonBadge.innerHTML = `Kontras Tombol Aksi: <strong>${evalData.btnTextContrast.toFixed(2)}:1</strong> — ${
      btnOk ? 'LULUS (≥ 4.5:1)' : 'GAGAL (Target ≥ 4.5:1)'
    }`;

    setHexControls(el.ctrlCardBg, el.ctrlCardBgHex, appState.cardBg, 'cardBg');
    setHexControls(el.ctrlTextColor, el.ctrlTextColorHex, appState.textColor, 'textColor');
    setHexControls(el.ctrlAccentColor, el.ctrlAccentColorHex, appState.accentColor, 'accentColor');

    // Cat 2 Typography
    el.ctrlFontDecorative.classList.toggle('is-active', appState.fontFamily === 'decorative');
    el.ctrlFontSans.classList.toggle('is-active', appState.fontFamily === 'sans');
    el.ctrlTitleSize.value = String(appState.titleSize);
    el.valTitleSize.textContent = `${appState.titleSize}px`;
    el.ctrlTitleBold.checked = appState.titleBold;
    el.ctrlBodySize.value = String(appState.bodySize);
    el.valBodySize.textContent = `${appState.bodySize}px`;

    const liveTabPassMap = computeTabPassMap(evalData);
    const typoOk = liveTabPassMap.typo;
    el.typoHierarchyBadge.classList.toggle('is-pass', typoOk);
    el.typoHierarchyBadge.classList.toggle('is-fail', !typoOk);
    if (typoOk) {
      el.typoHierarchyBadge.textContent = `Standar Lulus: Sans-Serif, Judul (${appState.titleSize}px Bold) > Isi (${appState.bodySize}px)`;
    } else if (appState.titleSize <= appState.bodySize) {
      el.typoHierarchyBadge.textContent = `Hierarki Terbalik: Judul (${appState.titleSize}px) harus lebih besar dari Isi (${appState.bodySize}px)`;
    } else {
      el.typoHierarchyBadge.textContent = `Belum Standar: Gunakan Sans-Serif, Judul 20–24px Bold, Isi 13–16px`;
    }

    // Cat 3 Touch & Buttons
    el.ctrlButtonHeight.value = String(appState.buttonHeight);
    el.valButtonHeight.textContent = `${appState.buttonHeight}px`;
    el.ctrlButtonGap.value = String(appState.buttonGap);
    el.valButtonGap.textContent = `${appState.buttonGap}px`;
    el.ctrlCancelSame.classList.toggle('is-active', appState.cancelStyle === 'same');
    el.ctrlCancelSecondary.classList.toggle('is-active', appState.cancelStyle === 'secondary');

    // Cat 4 Assets & Nav
    el.ctrlCoverStretched.classList.toggle('is-active', appState.coverAspect === 'stretched');
    el.ctrlCoverProportional.classList.toggle('is-active', appState.coverAspect === 'ratio-2-3');
    el.ctrlStatusBadge.checked = appState.statusBadgeContrast;
    el.ctrlNavAbstract.classList.toggle('is-active', appState.navIconStyle === 'abstract');
    el.ctrlNavUniversal.classList.toggle('is-active', appState.navIconStyle === 'universal');
    el.ctrlNavLabels.checked = appState.navShowLabels;

    // Cat 5 Feedback
    el.ctrlFeedbackToast.checked = appState.feedbackToast;
    if (document.activeElement !== el.ctrlFeedbackMicrocopy) {
      el.ctrlFeedbackMicrocopy.value = appState.feedbackMicrocopy;
    }
    el.ctrlFeedbackBtnState.checked = appState.feedbackButtonState;
    el.ctrlFeedbackAudio.checked = appState.feedbackAudio;

    // Jalur C Error State
    if (document.activeElement !== el.ctrlErrorMicrocopy) {
      el.ctrlErrorMicrocopy.value = appState.errorMicrocopy;
    }
    const jargonFound = hasTechnicalJargon(appState.errorMicrocopy);
    const errTooShort = appState.errorMicrocopy.trim().length < 10;
    const errCopyOk = !jargonFound && !errTooShort;
    el.errorJargonBadge.classList.toggle('is-pass', errCopyOk);
    el.errorJargonBadge.classList.toggle('is-fail', !errCopyOk);
    if (jargonFound) {
      el.errorJargonBadge.textContent = 'Terdeteksi jargon teknis (404 / Null / Error / Exception) — ubah ke bahasa ramah!';
    } else if (errTooShort) {
      el.errorJargonBadge.textContent = 'Pesan terlalu singkat — tulis minimal 10 karakter yang menjelaskan kondisi stok habis.';
    } else {
      el.errorJargonBadge.textContent = 'UX Microcopy ramah dan bebas jargon teknis ✓';
    }

    el.ctrlErrorIconTechnical.classList.toggle('is-active', appState.errorIconStyle === 'technical');
    el.ctrlErrorIconFriendly.classList.toggle('is-active', appState.errorIconStyle === 'friendly');
    el.ctrlErrorNotify.checked = appState.errorActionNotify;
    el.ctrlErrorBack.checked = appState.errorActionBack;
    el.ctrlErrorSimilar.checked = appState.errorActionSimilar;

    // Jalur C Dark Mode
    const darkRatio = evalData.darkContrast;
    const darkContrastOk = darkRatio >= 4.5;
    el.wcagDarkBadge.classList.toggle('is-pass', evalData.s8Pass);
    el.wcagDarkBadge.classList.toggle('is-fail', !evalData.s8Pass);
    el.wcagDarkRatio.textContent = `${darkRatio.toFixed(2)}:1`;
    el.wcagDarkStatus.classList.toggle('is-pass', darkContrastOk);
    el.wcagDarkStatus.classList.toggle('is-fail', !darkContrastOk);
    el.wcagDarkStatus.textContent = darkContrastOk ? 'LULUS (≥ 4.5:1)' : 'GAGAL (< 4.5:1)';

    const glareFreeOk = evalData.darkSeparation && evalData.darkNoHarshHalation && evalData.darkBgLum <= 0.12 && evalData.darkCardLum <= 0.18;
    el.darkGlareBadge.innerHTML = glareFreeOk
      ? 'Elevasi &amp; Bebas Silau: <strong>LULUS</strong> — Permukaan kartu terpisah lembut dari latar gelap'
      : 'Elevasi &amp; Bebas Silau: <strong>GAGAL</strong> — Pisahkan warna latar &amp; kartu gelap (hindari #000000 + #FFFFFF)';

    setHexControls(el.ctrlDarkBg, el.ctrlDarkBgHex, appState.darkBg, 'darkBg');
    setHexControls(el.ctrlDarkCardBg, el.ctrlDarkCardBgHex, appState.darkCardBg, 'darkCardBg');
    setHexControls(el.ctrlDarkText, el.ctrlDarkTextHex, appState.darkTextColor, 'darkTextColor');
    setHexControls(el.ctrlDarkAccent, el.ctrlDarkAccentHex, appState.darkAccentColor, 'darkAccentColor');
  }

  function setHexControls(colorInput, hexInput, value, targetKey) {
    const norm = normalizeHex(value) || '#000000';
    colorInput.value = norm;
    if (document.activeElement !== hexInput) {
      hexInput.value = norm;
    }
    const row = document.querySelector(`.swatch-row[data-target="${targetKey}"]`);
    if (row) {
      row.querySelectorAll('.swatch-btn').forEach((btn) => {
        btn.classList.toggle('is-selected', (btn.dataset.color || '').toUpperCase() === norm);
      });
    }
  }

  function renderPhoneMockup(evalData) {
    const isDark = uiState.activePhoneScreen === 'dark' && uiState.track === 'C';
    const isError = uiState.activePhoneScreen === 'error' && uiState.track === 'C';

    el.phoneScreen.classList.toggle('is-dark-mode', isDark);
    el.phoneScreen.classList.toggle('font-decorative', appState.fontFamily === 'decorative');
    el.phoneScreen.classList.toggle('font-sans', appState.fontFamily === 'sans');

    if (isDark) {
      el.phoneScreen.style.backgroundColor = appState.darkBg;
      el.phoneScreenTag.textContent = 'Mode Gelap';
    } else if (isError) {
      el.phoneScreen.style.backgroundColor = '#F1F5F9';
      el.phoneScreenTag.textContent = 'Stok Habis (0)';
    } else {
      el.phoneScreen.style.backgroundColor = '#F1F5F9';
      el.phoneScreenTag.textContent = 'Perpustakaan SMK';
    }

    // Screen switcher tabs
    el.phoneScreenTabs.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.screen === uiState.activePhoneScreen);
    });

    // Glare overlay
    el.phoneGlareOverlay.classList.toggle('is-active', uiState.glareEnabled);
    el.btnGlareToggle.classList.toggle('is-active', uiState.glareEnabled);
    el.btnGlareToggle.setAttribute('aria-pressed', String(uiState.glareEnabled));

    // Bottom Navigation
    const navItems = [
      { key: 'beranda', label: 'Beranda' },
      { key: 'cari', label: 'Cari' },
      { key: 'riwayat', label: 'Riwayat' },
      { key: 'profil', label: 'Profil' }
    ];
    el.phoneBottomNav.innerHTML = navItems
      .map((item) => {
        const activeCls = uiState.activePhoneNav === item.key && !isError ? 'is-active' : '';
        const labelHtml = appState.navShowLabels ? `<span class="nav-label">${item.label}</span>` : '';
        return `
          <button type="button" class="nav-item ${activeCls}" data-nav="${item.key}" title="${item.label}">
            ${getNavIconSVG(item.key, appState.navIconStyle)}
            ${labelHtml}
          </button>
        `;
      })
      .join('');

    // Render screen content
    if (isError) {
      renderErrorScreen();
      return;
    }

    if (isDark) {
      renderDarkScreen(evalData);
      return;
    }

    renderMainScreen();
  }

  function renderMainScreen() {
    const titleWeight = appState.titleBold ? '700' : '400';
    const isProp = appState.coverAspect === 'ratio-2-3';
    const coverCls = isProp ? 'cover-ratio-2-3' : 'cover-stretched';
    const layoutCls = isProp ? 'book-main-layout is-proportional' : 'book-main-layout';

    if (uiState.activePhoneNav === 'cari') {
      el.phoneContent.innerHTML = `
        <div class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
          <h3 class="phone-subpage-title" style="font-size:${appState.titleSize}px; font-weight:${titleWeight};">Cari Katalog Buku</h3>
          <p class="book-desc" style="font-size:${appState.bodySize}px;">
            Ketik judul buku, nama pengarang, atau topik keahlian PPLG untuk mengecek ketersediaan rak.
          </p>
          <div style="margin-top:10px; padding:8px 10px; border-radius:8px; border:1px solid #CBD5E1; font-size:12px; opacity:0.85;">
            🔍 Desain UI, Basis Data, Algoritma...
          </div>
        </div>
        <div class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
          <div class="mini-card-row">
            <div class="book-cover-wrap ${isProp ? 'mini-cover-2-3' : 'mini-cover-stretched'}">
              ${getBookCoverSVG('vektor', !isProp)}
            </div>
            <div>
              <div style="font-weight:${titleWeight}; font-size:${Math.max(13, appState.titleSize - 3)}px;">Desain Grafis Vektor</div>
              <div style="font-size:${Math.min(14, appState.bodySize)}px; opacity:0.8;">Rak C1 • Stok: 0 (Habis)</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (uiState.activePhoneNav === 'riwayat') {
      const itemsHtml = uiState.loanHistory
        .map(
          (item) => `
          <div class="history-item">
            <div>
              <div style="font-weight:700;">${escapeHtml(item.title)}</div>
              <div style="font-size:11px; opacity:0.75;">${escapeHtml(item.meta)}</div>
            </div>
            <span class="book-status-badge ${
              appState.statusBadgeContrast
                ? item.status === 'Aktif'
                  ? 'badge-available'
                  : 'badge-borrowed'
                : 'badge-faint'
            }">${escapeHtml(item.status)}</span>
          </div>
        `
        )
        .join('');

      el.phoneContent.innerHTML = `
        <div class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
          <h3 class="phone-subpage-title" style="font-size:${appState.titleSize}px; font-weight:${titleWeight};">Riwayat Peminjaman</h3>
          <p class="book-desc" style="font-size:${appState.bodySize}px; margin-bottom:8px;">
            Daftar transaksi peminjaman buku siswa.
          </p>
          ${itemsHtml}
        </div>
      `;
      return;
    }

    if (uiState.activePhoneNav === 'profil') {
      el.phoneContent.innerHTML = `
        <div class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
          <h3 class="phone-subpage-title" style="font-size:${appState.titleSize}px; font-weight:${titleWeight};">Kartu Anggota PerpusGo</h3>
          <p class="book-desc" style="font-size:${appState.bodySize}px;">
            Nama: Raka Pratama<br>
            Kelas: X PPLG 1 • NIS: 20261042<br>
            Pinjaman Aktif: ${uiState.bookBorrowed ? 1 : 0} buku
          </p>
        </div>
      `;
      return;
    }

    // Default Beranda View
    const badge1Cls = appState.statusBadgeContrast
      ? uiState.bookBorrowed
        ? 'badge-borrowed'
        : 'badge-available'
      : 'badge-faint';
    const badge1Text = uiState.bookBorrowed ? 'Dipinjam ✓' : 'Tersedia';

    const badge2Cls = appState.statusBadgeContrast ? 'badge-borrowed' : 'badge-faint';

    const cancelStyleCls = appState.cancelStyle === 'secondary' ? 'is-secondary' : 'is-same';
    const cancelInlineStyle =
      appState.cancelStyle === 'same'
        ? `height:${appState.buttonHeight}px; background:${appState.accentColor};`
        : `height:${appState.buttonHeight}px;`;

    el.phoneContent.innerHTML = `
      <article class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
        <div class="${layoutCls}">
          <div class="book-cover-wrap ${coverCls}">
            ${getBookCoverSVG('pplg', !isProp)}
          </div>
          <div class="book-info-col">
            <span class="book-status-badge ${badge1Cls}">
              <span class="badge-dot"></span>
              <span>${badge1Text}</span>
            </span>
            <h3 class="book-title" style="font-size:${appState.titleSize}px; font-weight:${titleWeight};">
              Desain UI &amp; Aset Digital SMK
            </h3>
            <div class="book-meta">Rak B2 • Stok: <strong id="phoneBookStock">${uiState.bookStock}</strong> eks.</div>
            <p class="book-desc" style="font-size:${appState.bodySize}px;">
              Panduan menyusun kontras warna, tipografi, dan ikon aksesibel untuk aplikasi sekolah.
            </p>
          </div>
        </div>

        <div class="book-actions" style="gap:${appState.buttonGap}px;">
          <button
            type="button"
            id="mockBtnBorrow"
            class="phone-btn phone-btn-primary ${uiState.bookBorrowed ? 'is-borrowed' : ''}"
            style="height:${appState.buttonHeight}px; background:${appState.accentColor};"
            ${uiState.bookBorrowed ? 'disabled' : ''}
          >
            ${uiState.bookBorrowed ? 'Dipinjam ✓' : 'Pinjam Buku'}
          </button>
          <button
            type="button"
            id="mockBtnCancel"
            class="phone-btn phone-btn-cancel ${cancelStyleCls}"
            style="${cancelInlineStyle}"
          >
            Batal
          </button>
        </div>
      </article>

      <article class="phone-card" style="background:${appState.cardBg}; color:${appState.textColor};">
        <div class="mini-card-row">
          <div class="book-cover-wrap ${isProp ? 'mini-cover-2-3' : 'mini-cover-stretched'}">
            ${getBookCoverSVG('python', !isProp)}
          </div>
          <div class="book-info-col">
            <span class="book-status-badge ${badge2Cls}">
              <span class="badge-dot"></span>
              <span>Dipinjam</span>
            </span>
            <h4 class="book-title" style="font-size:${Math.max(13, appState.titleSize - 4)}px; font-weight:${titleWeight};">
              Algoritma Python Praktis
            </h4>
            <div class="book-meta" style="margin-bottom:0;">Rak A1 • Sedang dipinjam</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderErrorScreen() {
    const actions = [];
    if (appState.errorActionNotify) {
      actions.push(`
        <button type="button" id="mockErrNotify" class="phone-btn phone-btn-primary" style="height:44px; background:#1D4ED8; width:100%;">
          🔔 Ingatkan Saat Tersedia
        </button>
      `);
    }
    if (appState.errorActionSimilar) {
      actions.push(`
        <button type="button" id="mockErrSimilar" class="phone-btn phone-btn-cancel is-secondary" style="height:42px; width:100%;">
          Lihat Buku Serupa
        </button>
      `);
    }
    if (appState.errorActionBack) {
      actions.push(`
        <button type="button" id="mockErrBack" class="phone-btn phone-btn-cancel is-secondary" style="height:42px; width:100%;">
          ← Kembali ke Katalog
        </button>
      `);
    }

    const actionsMarkup =
      actions.length > 0
        ? `<div class="error-actions-stack">${actions.join('')}</div>`
        : `<div class="error-dead-end">⚠ Jalan Buntu (Dead End): Siswa tidak punya tombol keluar atau solusi!</div>`;

    const safeCopy = appState.errorMicrocopy.trim() || '(Pesan belum diisi)';

    el.phoneContent.innerHTML = `
      <div class="phone-card error-state-card">
        <div class="error-icon-wrap">
          ${getErrorIconSVG(appState.errorIconStyle)}
        </div>
        <h3 class="error-state-title">Desain Grafis Vektor Modern</h3>
        <div style="font-size:11.5px; color:#64748B; margin-bottom:10px;">Rak C1 • Stok Tersisa: <strong>0 eksemplar</strong></div>
        <p class="error-state-copy">${escapeHtml(safeCopy)}</p>
        ${actionsMarkup}
      </div>
    `;
  }

  function renderDarkScreen(evalData) {
    const accentLum = relativeLuminance(hexToRgb(appState.darkAccentColor));
    const btnTextColor = accentLum > 0.35 ? '#0F172A' : '#FFFFFF';
    const isProp = appState.coverAspect === 'ratio-2-3';
    const coverCls = isProp ? 'cover-ratio-2-3' : 'cover-stretched';
    const layoutCls = isProp ? 'book-main-layout is-proportional' : 'book-main-layout';
    const titleWeight = appState.titleBold ? '700' : '400';

    el.phoneContent.innerHTML = `
      <article class="phone-card" style="background:${appState.darkCardBg}; color:${appState.darkTextColor}; border-color:rgba(148,163,184,0.22);">
        <div class="${layoutCls}">
          <div class="book-cover-wrap ${coverCls}">
            ${getBookCoverSVG('pplg', !isProp)}
          </div>
          <div class="book-info-col">
            <span class="book-status-badge badge-available">
              <span class="badge-dot"></span>
              <span>Mode Malam</span>
            </span>
            <h3 class="book-title" style="font-size:${Math.max(18, appState.titleSize)}px; font-weight:${titleWeight};">
              Desain UI &amp; Aset Digital SMK
            </h3>
            <div class="book-meta">Rak B2 • Stok: ${uiState.bookStock} eks.</div>
            <p class="book-desc" style="font-size:${Math.min(16, appState.bodySize)}px;">
              Pratinjau Dark Mode nyaman untuk membaca katalog perpustakaan di malam hari.
            </p>
            <span class="dark-contrast-chip">
              WCAG: ${evalData.darkContrast.toFixed(2)}:1
            </span>
          </div>
        </div>

        <div class="book-actions" style="gap:${Math.max(8, appState.buttonGap)}px;">
          <button
            type="button"
            id="mockBtnBorrow"
            class="phone-btn phone-btn-primary ${uiState.bookBorrowed ? 'is-borrowed' : ''}"
            style="height:${Math.max(44, appState.buttonHeight)}px; background:${appState.darkAccentColor}; color:${btnTextColor};"
            ${uiState.bookBorrowed ? 'disabled' : ''}
          >
            ${uiState.bookBorrowed ? 'Dipinjam ✓' : 'Pinjam Buku'}
          </button>
          <button
            type="button"
            id="mockBtnCancel"
            class="phone-btn phone-btn-cancel is-secondary"
            style="height:${Math.max(44, appState.buttonHeight)}px; border-color:${appState.darkTextColor}; color:${appState.darkTextColor};"
          >
            Batal
          </button>
        </div>
      </article>
    `;
  }

  function renderValidatorPanel(evalData) {
    const activeScenarios = getActiveScenarios(evalData);
    const totalCount = activeScenarios.length;
    const showVerifiedResult =
      uiState.hasSimulated &&
      !uiState.resultStale &&
      !uiState.isSimulating &&
      Boolean(uiState.lastSimulationEval);

    // Run button label
    if (!uiState.isSimulating) {
      el.btnRunSimLabel.textContent = `Jalankan Simulasi Uji UX (${totalCount} Skenario)`;
    }

    // Header score pill, Score summary, Progress bar & Upgrade banner
    if (uiState.isSimulating) {
      el.headerScoreBadge.className = 'score-pill is-neutral';
      el.headerScoreBadge.textContent = 'Skor UX: Menguji...';
      el.scoreText.textContent = `Sedang menguji ${totalCount} skenario...`;
      el.scoreSplit.textContent = 'Menunggu hasil';
      el.scoreProgressFill.className = 'progress-fill is-neutral';
      el.scoreProgressFill.style.width = '0%';
      if (el.upgradeBannerB) el.upgradeBannerB.classList.add('is-hidden');
    } else if (showVerifiedResult) {
      const lastEval = uiState.lastSimulationEval;
      const passedCount = lastEval.passCount;
      const verifiedTotal = lastEval.totalCount;
      const pct = Math.round((passedCount / verifiedTotal) * 100);
      const statusCls = passedCount === verifiedTotal ? 'is-pass' : passedCount === 0 ? 'is-fail' : 'is-warn';

      el.headerScoreBadge.className = `score-pill ${statusCls}`;
      el.headerScoreBadge.textContent = `Skor UX: ${passedCount}/${verifiedTotal}`;
      el.scoreText.textContent = `${passedCount} / ${verifiedTotal} LULUS (${pct}%)`;
      if (uiState.track === 'C') {
        const corePass = lastEval.scenarios.filter((s) => s.track === 'core' && s.passed).length;
        const cPass = lastEval.scenarios.filter((s) => s.track === 'c' && s.passed).length;
        el.scoreSplit.textContent = `Utama ${corePass}/6 • Jalur C ${cPass}/3`;
      } else {
        el.scoreSplit.textContent = passedCount === verifiedTotal ? 'Standar LKPD Terpenuhi' : 'Perlu Perbaikan';
      }
      el.scoreProgressFill.className = `progress-fill ${statusCls}`;
      el.scoreProgressFill.style.width = `${pct}%`;

      if (el.upgradeBannerB) {
        const showUpgradeBanner = !uiState.teacherUnlocked && uiState.track === 'B' && passedCount === 6;
        el.upgradeBannerB.classList.toggle('is-hidden', !showUpgradeBanner);
      }
    } else if (uiState.hasSimulated && uiState.resultStale) {
      const lastRun = uiState.simulationHistory[uiState.simulationHistory.length - 1];
      el.headerScoreBadge.className = 'score-pill is-neutral';
      el.headerScoreBadge.textContent = 'Skor UX: Perlu Uji Ulang';
      el.scoreText.textContent = 'Perubahan Belum Diuji';
      el.scoreSplit.textContent = lastRun
        ? `Terakhir: ${lastRun.passed}/${lastRun.total} Lulus`
        : 'Tekan tombol simulasi di atas';
      el.scoreProgressFill.className = 'progress-fill is-neutral';
      el.scoreProgressFill.style.width = '0%';
      if (el.upgradeBannerB) el.upgradeBannerB.classList.add('is-hidden');
    } else {
      el.headerScoreBadge.className = 'score-pill is-neutral';
      el.headerScoreBadge.textContent = 'Skor UX: Belum Diuji';
      el.scoreText.textContent = 'Belum Diuji';
      el.scoreSplit.textContent = 'Tekan tombol simulasi di atas';
      el.scoreProgressFill.className = 'progress-fill is-neutral';
      el.scoreProgressFill.style.width = '0%';
      if (el.upgradeBannerB) el.upgradeBannerB.classList.add('is-hidden');
    }

    // Render Simulation History Box
    const history = uiState.simulationHistory || [];
    if (el.simHistoryBox) {
      el.simHistoryBox.classList.toggle('is-hidden', history.length === 0);
      if (history.length > 0) {
        el.simHistoryCount.textContent = `${history.length}× diuji`;
        el.simHistoryList.innerHTML = history
          .map((run) => {
            const pillCls = run.failed === 0 ? 'is-pass' : run.passed === 0 ? 'is-fail' : 'is-warn';
            return `
              <div class="sim-history-item">
                <div class="sim-history-left">
                  <span class="sim-history-attempt">#${run.attempt}</span>
                  <span class="sim-history-detail">Lulus ${run.passed}, Gagal ${run.failed} (Jalur ${escapeHtml(run.track)})</span>
                </div>
                <span class="sim-history-pill ${pillCls}">${run.passed}/${run.total}</span>
              </div>
            `;
          })
          .join('');
      } else {
        el.simHistoryList.innerHTML = '';
      }
    }

    // Render Scenario List (Neutral Gray until simulated!)
    el.scenarioList.innerHTML = activeScenarios
      .map((sc) => {
        const isSelected = uiState.selectedScenarioId === sc.id;
        let badgeText = 'BELUM DIUJI';
        let badgeCls = 'is-pending';
        let descText = sc.neutralDesc;
        let itemExtraCls = '';

        if (uiState.isSimulating) {
          const simState = uiState.simStatuses[sc.id] || 'pending';
          if (simState === 'testing') {
            badgeText = 'MENGUJI...';
            badgeCls = 'is-testing';
            itemExtraCls = 'is-testing';
          } else if (simState === 'pending') {
            badgeText = 'MENUNGGU';
            badgeCls = 'is-pending';
          } else if (simState === 'pass') {
            badgeText = 'LULUS';
            badgeCls = 'is-pass';
            descText = sc.reason;
          } else if (simState === 'fail') {
            badgeText = 'GAGAL';
            badgeCls = 'is-fail';
            descText = sc.reason;
          }
        } else if (showVerifiedResult) {
          const snap = uiState.lastSimulationEval.scenarios.find((item) => item.id === sc.id) || sc;
          badgeText = snap.passed ? 'LULUS' : 'GAGAL';
          badgeCls = snap.passed ? 'is-pass' : 'is-fail';
          descText = snap.reason;
        }

        return `
          <button
            type="button"
            class="scenario-item ${isSelected ? 'is-selected' : ''} ${itemExtraCls}"
            data-scenario-id="${sc.id}"
            role="listitem"
          >
            <div class="scenario-left">
              <span class="scenario-code">${sc.code}</span>
              <div class="scenario-text">
                <span class="scenario-title">${escapeHtml(sc.title)}</span>
                <span class="scenario-reason">${escapeHtml(descText)}</span>
              </div>
            </div>
            <span class="scenario-badge ${badgeCls}">${badgeText}</span>
          </button>
        `;
      })
      .join('');

    // Update Persona Stage when not mid-animation
    if (!uiState.isSimulating) {
      const selected = activeScenarios.find((s) => s.id === uiState.selectedScenarioId) || activeScenarios[0];
      if (showVerifiedResult && selected) {
        const snap = uiState.lastSimulationEval.scenarios.find((item) => item.id === selected.id) || selected;
        updatePersonaCard({
          persona: snap.persona,
          mood: snap.passed ? 'happy' : 'protest',
          moodLabel: snap.passed ? 'Puas (Lulus)' : 'Protes (Gagal)',
          quote: snap.passed ? snap.passQuote : snap.failQuote
        });
      } else if (uiState.hasSimulated && uiState.resultStale) {
        updatePersonaCard({
          persona: selected ? selected.persona : 'raka',
          mood: 'neutral',
          moodLabel: 'Perlu Uji Ulang',
          quote: 'Pengaturan desain baru saja diubah. Klik "Jalankan Simulasi Uji UX" untuk menguji ulang rancangan terbaru!'
        });
      } else if (selected) {
        updatePersonaCard({
          persona: selected.persona,
          mood: 'neutral',
          moodLabel: 'Siap Menguji',
          quote: `Skenario ${selected.code} (${selected.title}): ${selected.neutralDesc}. Klik "Jalankan Simulasi Uji UX" untuk melihat hasilnya.`
        });
      }
    }
  }

  function updatePersonaCard({ persona, mood, moodLabel, quote }) {
    el.personaCard.className = `persona-card mood-${mood}`;
    el.personaAvatar.innerHTML = getAvatarSVG(persona, mood);
    if (persona === 'sari') {
      el.personaName.textContent = 'Bu Sari';
      el.personaRole.textContent = 'Pustakawan Sekolah';
    } else {
      el.personaName.textContent = 'Raka';
      el.personaRole.textContent = 'Siswa Kelas X PPLG';
    }
    el.personaMood.textContent = moodLabel;
    el.personaQuote.textContent = quote;
  }

  function renderAll() {
    const evalData = evaluateScenarios(appState);
    syncInspectorControls(evalData);
    renderPhoneMockup(evalData);
    renderValidatorPanel(evalData);
  }

  /* ========================================================================
     8. Navigation, Tabs, Toasts & Interactive Mockup Actions
     ======================================================================== */
  function setInspectorTab(tabKey) {
    uiState.activeInspectorTab = tabKey;
    el.inspectorTabs.querySelectorAll('.tab-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === tabKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${tabKey}`);
    });

    // Two-way sync with Phone Screen
    if (tabKey === 'error' && uiState.track === 'C') {
      uiState.activePhoneScreen = 'error';
    } else if (tabKey === 'dark' && uiState.track === 'C') {
      uiState.activePhoneScreen = 'dark';
    } else if (uiState.activePhoneScreen !== 'main') {
      uiState.activePhoneScreen = 'main';
    }
    renderAll();
  }

  function setPhoneScreen(screenKey) {
    if ((screenKey === 'error' || screenKey === 'dark') && uiState.track !== 'C') return;
    uiState.activePhoneScreen = screenKey;
    if (screenKey === 'error') {
      uiState.activeInspectorTab = 'error';
    } else if (screenKey === 'dark') {
      uiState.activeInspectorTab = 'dark';
    } else if (uiState.activeInspectorTab === 'error' || uiState.activeInspectorTab === 'dark') {
      uiState.activeInspectorTab = 'color';
    }
    setInspectorTab(uiState.activeInspectorTab);
  }

  function showPhoneToast(message) {
    if (uiState.phoneToastTimer) {
      clearTimeout(uiState.phoneToastTimer);
    }
    el.phoneToast.textContent = message;
    el.phoneToast.classList.add('is-visible');
    uiState.phoneToastTimer = setTimeout(() => {
      el.phoneToast.classList.remove('is-visible');
    }, 3200);
  }

  function showGlobalToast(message) {
    if (uiState.globalToastTimer) {
      clearTimeout(uiState.globalToastTimer);
    }
    el.uxlabToast.textContent = message;
    el.uxlabToast.classList.add('is-visible');
    uiState.globalToastTimer = setTimeout(() => {
      el.uxlabToast.classList.remove('is-visible');
    }, 2800);
  }

  function updateTelemetry(html, mode = 'neutral') {
    el.stageTelemetry.className = 'stage-telemetry';
    if (mode === 'frustrated') el.stageTelemetry.classList.add('is-frustrated');
    if (mode === 'success') el.stageTelemetry.classList.add('is-success');
    el.stageTelemetry.innerHTML = html;
  }

  function handleMockBorrowClick() {
    const hasVisualFeedback = appState.feedbackToast || appState.feedbackButtonState;

    if (!hasVisualFeedback) {
      uiState.frustrationClicks += 1;
      if (appState.feedbackAudio) {
        audioEngine.playSuccessDing();
      }
      updateTelemetry(
        `⚠️ <strong>${uiState.frustrationClicks} klik frustrasi</strong> — Tombol ditekan tapi layar diam tanpa umpan balik visual!`,
        'frustrated'
      );
      return;
    }

    uiState.frustrationClicks = 0;

    if (appState.feedbackButtonState) {
      uiState.bookBorrowed = true;
      uiState.bookStock = Math.max(0, uiState.bookStock - 1);
      uiState.loanHistory.unshift({
        title: 'Desain UI & Aset Digital SMK',
        meta: 'Hari ini • Rak B2',
        status: 'Aktif'
      });
    }

    if (appState.feedbackToast) {
      const msg = appState.feedbackMicrocopy.trim() || 'Notifikasi kosong — isi teks microcopy!';
      showPhoneToast(msg);
    }

    if (appState.feedbackAudio) {
      audioEngine.playSuccessDing();
    }

    updateTelemetry(
      '✅ Umpan balik berhasil! Sistem memberi kepastian transaksi kepada siswa.',
      'success'
    );
    renderAll();
  }

  function handleMockCancelClick() {
    if (uiState.bookBorrowed) {
      uiState.bookBorrowed = false;
      uiState.bookStock = 3;
      if (uiState.loanHistory[0] && uiState.loanHistory[0].status === 'Aktif') {
        uiState.loanHistory.shift();
      }
      if (appState.feedbackToast) {
        showPhoneToast('Peminjaman dibatalkan — stok buku dikembalikan.');
      }
      updateTelemetry('Pinjaman dibatalkan dan stok kembali ke 3.', 'neutral');
      renderAll();
    } else {
      updateTelemetry('Tombol "Batal" ditekan. Pastikan gayanya sekunder agar tidak membingungkan.', 'neutral');
    }
  }

  function resetLoanSimulation() {
    uiState.bookBorrowed = false;
    uiState.bookStock = 3;
    uiState.frustrationClicks = 0;
    uiState.loanHistory = [
      { title: 'Basis Data Relasional', meta: '02 Des 2026 • Rak A4', status: 'Dikembalikan' }
    ];
    el.phoneToast.classList.remove('is-visible');
    updateTelemetry('Siap diuji — klik tombol <strong>"Pinjam Buku"</strong> langsung di layar ponsel.', 'neutral');
    renderAll();
  }

  /* ========================================================================
     9. Sequential UX Validation Simulation Runner
     ======================================================================== */
  function cancelSimulation() {
    uiState.activeSimulationId += 1;
    uiState.isSimulating = false;
    uiState.simStatuses = {};
    el.btnRunSimulation.disabled = false;
  }

  function markDesignModified() {
    cancelSimulation();
    if (uiState.hasSimulated) {
      uiState.resultStale = true;
    }
  }

  function runSimulation() {
    const runId = ++uiState.activeSimulationId;
    uiState.isSimulating = true;
    uiState.simStatuses = {};
    el.btnRunSimulation.disabled = true;

    const evalData = evaluateScenarios(appState);
    const activeScenarios = getActiveScenarios(evalData);
    el.btnRunSimLabel.textContent = `Menguji ${activeScenarios.length} Skenario...`;

    activeScenarios.forEach((sc) => {
      uiState.simStatuses[sc.id] = 'pending';
    });
    renderValidatorPanel(evalData);

    const STEP_MS = 400;

    activeScenarios.forEach((sc, index) => {
      const startDelay = index * STEP_MS;

      // Phase A: Testing
      setTimeout(() => {
        if (uiState.activeSimulationId !== runId) return;
        uiState.selectedScenarioId = sc.id;
        uiState.simStatuses[sc.id] = 'testing';

        if (uiState.track === 'C' && uiState.activePhoneScreen !== sc.relatedScreen) {
          uiState.activePhoneScreen = sc.relatedScreen;
          renderPhoneMockup(evalData);
        }

        updatePersonaCard({
          persona: sc.persona,
          mood: 'testing',
          moodLabel: `Menguji ${sc.code}...`,
          quote: `Sedang menguji skenario "${sc.title}" pada desain PerpusGo...`
        });
        renderValidatorPanel(evalData);
      }, startDelay);

      // Phase B: Verdict
      setTimeout(() => {
        if (uiState.activeSimulationId !== runId) return;
        uiState.simStatuses[sc.id] = sc.passed ? 'pass' : 'fail';

        updatePersonaCard({
          persona: sc.persona,
          mood: sc.passed ? 'happy' : 'protest',
          moodLabel: sc.passed ? `${sc.code} LULUS` : `${sc.code} GAGAL`,
          quote: sc.passed ? sc.passQuote : sc.failQuote
        });

        if (sc.passed) {
          audioEngine.playSuccessDing();
        } else {
          audioEngine.playFailBuzz();
        }
        renderValidatorPanel(evalData);
      }, startDelay + 210);
    });

    // Final Summary
    const finishDelay = activeScenarios.length * STEP_MS + 120;
    setTimeout(() => {
      if (uiState.activeSimulationId !== runId) return;
      uiState.isSimulating = false;
      el.btnRunSimulation.disabled = false;

      const latestEval = evaluateScenarios(appState);
      const latestActive = getActiveScenarios(latestEval);
      const passCount = latestActive.filter((s) => s.passed).length;
      const total = latestActive.length;

      uiState.hasSimulated = true;
      uiState.resultStale = false;
      uiState.lastSimulationEval = {
        track: uiState.track,
        passCount,
        totalCount: total,
        scenarios: latestActive.map((s) => ({ ...s })),
        tabPassMap: computeTabPassMap(latestEval)
      };

      uiState.simulationHistory.push({
        attempt: uiState.simulationHistory.length + 1,
        track: uiState.track,
        passed: passCount,
        failed: total - passCount,
        total,
        timeStr: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        failedCodes: latestActive.filter((s) => !s.passed).map((s) => s.code)
      });

      saveCurrentSession();
      syncInspectorControls(latestEval);
      renderValidatorPanel(latestEval);

      if (passCount === total) {
        audioEngine.playFanfare();
        updatePersonaCard({
          persona: 'raka',
          mood: 'happy',
          moodLabel: `Skor Sempurna ${passCount}/${total}`,
          quote: `Luar biasa! Seluruh ${total} skenario uji UX LULUS. Aplikasi PerpusGo sekarang nyaman, aksesibel, dan siap dipakai siswa serta pustakawan!`
        });
      } else {
        const firstFail = latestActive.find((s) => !s.passed);
        if (firstFail) {
          uiState.selectedScenarioId = firstFail.id;
          updatePersonaCard({
            persona: firstFail.persona,
            mood: 'protest',
            moodLabel: `Skor ${passCount}/${total} (${total - passCount} Gagal)`,
            quote: firstFail.failQuote
          });
          renderValidatorPanel(latestEval);
        }
      }
    }, finishDelay);
  }

  /* ========================================================================
     10. Offline HTML5 Canvas PNG Report Exporter
     ======================================================================== */
  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
    const words = String(text).split(/\s+/);
    let line = '';
    let linesDrawn = 0;

    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        if (linesDrawn + 1 >= maxLines) {
          ctx.fillText(line + '…', x, y + linesDrawn * lineHeight);
          return;
        }
        ctx.fillText(line, x, y + linesDrawn * lineHeight);
        linesDrawn += 1;
        line = words[i];
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y + linesDrawn * lineHeight);
    }
  }

  function sanitizeGroupFilename(raw) {
    const cleaned = String(raw || '')
      .trim()
      .replace(/^kelompok[\s._:-]*/i, '')
      .replace(/[^A-Za-z0-9_-]+/g, '');
    return `PerpusGo_Kelompok${cleaned || '01'}.png`;
  }

  function exportReportPNG() {
    const evalData = evaluateScenarios(appState);
    const activeScenarios = getActiveScenarios(evalData);
    const isJalurC = uiState.track === 'C';
    const history = uiState.simulationHistory || [];
    const hasAnySim = history.length > 0 && Boolean(uiState.lastSimulationEval);
    const showVerifiedTable = hasAnySim && !uiState.resultStale && uiState.lastSimulationEval.track === uiState.track;

    const historyStartY = 492;
    const historyRowH = 34;
    const historyRowGap = 6;
    const historyBlockH = history.length === 0 ? 54 : history.length * (historyRowH + historyRowGap) + 4;
    const tableStartY = historyStartY + historyBlockH + 34;
    const rowH = 44;

    const width = 1200;
    const height = Math.max(940, tableStartY + activeScenarios.length * (rowH + 6) + 52);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, width, height);

    // Header Banner
    ctx.fillStyle = '#312E81';
    ctx.fillRect(0, 0, width, 114);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('UXLab — Laporan Validasi UI/UX PerpusGo', 40, 50);

    ctx.fillStyle = '#C7D2FE';
    ctx.font = '16px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SMK Kelas X PPLG • Dasar-Dasar PPLG (Desain UI, Aset Digital & Validasi UX)', 40, 82);

    // Score Pill in Header (from latest completed simulation, or BELUM DIUJI)
    let pillBg = '#64748B';
    let pillLabel = 'BELUM DIUJI';
    if (hasAnySim) {
      const lastSim = uiState.lastSimulationEval;
      const allPass = lastSim.passCount === lastSim.totalCount;
      pillBg = allPass ? '#10B981' : lastSim.passCount === 0 ? '#EF4444' : '#F59E0B';
      pillLabel = `${allPass ? 'LULUS' : 'PROGRES'} ${lastSim.passCount}/${lastSim.totalCount}`;
    }
    ctx.fillStyle = pillBg;
    drawRoundRect(ctx, width - 250, 29, 210, 56, 14);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(pillLabel, width - 145, 65);
    ctx.textAlign = 'left';

    // Metadata Card
    const groupText = el.groupNameInput.value.trim() || uiState.groupName || 'Kelompok 01';
    let trackLabel = 'Jalur B (Reguler • Terkunci)';
    if (uiState.track === 'A') {
      trackLabel = uiState.teacherUnlocked ? 'Jalur A (Pendampingan)' : 'Jalur A (Pendampingan • Terkunci)';
    } else if (uiState.track === 'B') {
      trackLabel = uiState.teacherUnlocked ? 'Jalur B (Reguler)' : 'Jalur B (Reguler • Terkunci)';
    } else {
      trackLabel = uiState.upgradedFromB
        ? 'Jalur C (Naik dari B)'
        : uiState.teacherUnlocked
        ? 'Jalur C (Pengayaan)'
        : 'Jalur C (Pengayaan • Terkunci)';
    }
    const nowStr = new Date().toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    ctx.fillStyle = '#FFFFFF';
    drawRoundRect(ctx, 40, 134, width - 80, 76, 12);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const metaCols = [
      { label: 'KELOMPOK / NAMA', val: groupText },
      { label: 'MODE JALUR', val: trackLabel },
      { label: 'WAKTU EXPORT', val: nowStr },
      {
        label: 'SKOR KONTRAS WCAG',
        val: isJalurC
          ? `Utama ${evalData.mainContrast.toFixed(2)}:1 | Dark ${evalData.darkContrast.toFixed(2)}:1`
          : `${evalData.mainContrast.toFixed(2)}:1 (${evalData.mainContrast >= 4.5 ? 'LULUS AA' : 'GAGAL'})`
      }
    ];

    metaCols.forEach((col, i) => {
      const cx = 62 + i * 282;
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 11px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(col.label, cx, 160);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 15px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(col.val, cx, 186);
    });

    // 5-Category Config Summary Section
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Ringkasan Konfigurasi Desain UI/Aset', 40, 244);

    const configs = [
      {
        title: '1. Warna & Kontras',
        detail: `Kartu ${appState.cardBg} | Teks ${appState.textColor} | Aksen ${appState.accentColor}`,
        sub: `WCAG Teks ${evalData.mainContrast.toFixed(2)}:1 • Tombol ${evalData.btnTextContrast.toFixed(2)}:1`,
        swatches: [appState.cardBg, appState.textColor, appState.accentColor]
      },
      {
        title: '2. Tipografi & Hierarki',
        detail: `Font: ${appState.fontFamily === 'sans' ? 'Sans-Serif' : 'Dekoratif/Cursive'}`,
        sub: `Judul ${appState.titleSize}px (${appState.titleBold ? 'Bold' : 'Normal'}) • Isi ${appState.bodySize}px`
      },
      {
        title: '3. Target Sentuh & Tombol',
        detail: `Tinggi ${appState.buttonHeight}px • Jarak ${appState.buttonGap}px`,
        sub: `Tombol Batal: ${appState.cancelStyle === 'secondary' ? 'Sekunder (Outlined)' : 'Sama (Solid)'}`
      },
      {
        title: '4. Aset & Navigasi',
        detail: `Sampul: ${appState.coverAspect === 'ratio-2-3' ? 'Proporsional 2:3' : 'Gepeng'} • Badge ${appState.statusBadgeContrast ? 'Aktif' : 'Samar'}`,
        sub: `Ikon: ${appState.navIconStyle === 'universal' ? 'Universal' : 'Abstrak'} • Label ${appState.navShowLabels ? 'Tampil' : 'Sembunyi'}`
      },
      {
        title: '5. Umpan Balik (Feedback)',
        detail: `Toast: ${appState.feedbackToast ? 'Aktif' : 'Mati'} • Status Tombol/Stok: ${appState.feedbackButtonState ? 'Aktif' : 'Mati'}`,
        sub: `Audio: ${appState.feedbackAudio ? 'Aktif' : 'Mati'} • "${appState.feedbackMicrocopy.slice(0, 38)}"`
      }
    ];

    if (isJalurC) {
      configs.push({
        title: '6. Pengayaan Jalur C',
        detail: `Error: ${appState.errorIconStyle === 'friendly' ? 'Ramah' : 'Teknis'} (${[appState.errorActionNotify, appState.errorActionBack, appState.errorActionSimilar].filter(Boolean).length} solusi)`,
        sub: `Dark: ${appState.darkBg}/${appState.darkCardBg} • Teks ${appState.darkTextColor} (${evalData.darkContrast.toFixed(2)}:1)`,
        swatches: [appState.darkBg, appState.darkCardBg, appState.darkTextColor]
      });
    }

    const cols = 3;
    const cardW = 358;
    const cardH = 88;
    const cardGap = 23;

    configs.forEach((cfg, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = 40 + c * (cardW + cardGap);
      const y = 260 + r * (cardH + 14);

      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, x, y, cardW, cardH, 10);
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#4338CA';
      ctx.font = 'bold 13px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(cfg.title, x + 14, y + 24);

      if (cfg.swatches) {
        cfg.swatches.forEach((hex, sIdx) => {
          const sx = x + cardW - 68 + sIdx * 18;
          ctx.fillStyle = hex;
          ctx.fillRect(sx, y + 12, 14, 14);
          ctx.strokeStyle = '#94A3B8';
          ctx.strokeRect(sx, y + 12, 14, 14);
        });
      }

      ctx.fillStyle = '#0F172A';
      ctx.font = '12.5px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(cfg.detail, x + 14, y + 48);

      ctx.fillStyle = '#475569';
      ctx.font = '12px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(cfg.sub, x + 14, y + 70);
    });

    // Simulation Attempts History Section
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px system-ui, -apple-system, Segoe UI, sans-serif';
    const staleTag = uiState.resultStale ? ' • Ada perubahan belum diuji ulang' : '';
    ctx.fillText(`Riwayat Hasil Simulasi Uji UX (${history.length}× Pengujian${staleTag})`, 40, historyStartY - 12);

    if (history.length === 0) {
      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, 40, historyStartY, width - 80, 44, 8);
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '13px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('Belum ada simulasi yang dijalankan. Tekan "Jalankan Simulasi Uji UX" sebelum mengunduh bukti.', 56, historyStartY + 27);
    } else {
      history.forEach((run, idx) => {
        const hy = historyStartY + idx * (historyRowH + historyRowGap);
        const allOk = run.failed === 0;
        const noneOk = run.passed === 0;

        ctx.fillStyle = '#FFFFFF';
        drawRoundRect(ctx, 40, hy, width - 80, historyRowH, 8);
        ctx.fill();
        ctx.strokeStyle = allOk ? '#A7F3D0' : noneOk ? '#FECACA' : '#FDE68A';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Attempt badge
        ctx.fillStyle = '#EEF2FF';
        drawRoundRect(ctx, 52, hy + 6, 86, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#4338CA';
        ctx.textAlign = 'center';
        ctx.font = 'bold 11.5px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(`Simulasi #${run.attempt}`, 95, hy + 21);
        ctx.textAlign = 'left';

        // Track & time
        ctx.fillStyle = '#64748B';
        ctx.font = '12px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(`Jalur ${run.track} • ${run.timeStr}`, 150, hy + 21);

        // Pass / Fail summary
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 12.5px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(`Lulus ${run.passed}, Gagal ${run.failed} (${run.passed}/${run.total})`, 325, hy + 21);

        // Failed scenario codes
        const detailText = run.failedCodes && run.failedCodes.length > 0
          ? `Gagal: ${run.failedCodes.join(', ')}`
          : 'Semua Skenario Lulus';
        ctx.fillStyle = '#475569';
        ctx.font = '12px system-ui, -apple-system, Segoe UI, sans-serif';
        wrapText(ctx, detailText, 560, hy + 21, 500, 14, 1);

        // Percentage pill
        const pctRun = Math.round((run.passed / run.total) * 100);
        ctx.fillStyle = allOk ? '#ECFDF5' : noneOk ? '#FEF2F2' : '#FFFBEB';
        drawRoundRect(ctx, width - 130, hy + 6, 74, 22, 11);
        ctx.fill();
        ctx.fillStyle = allOk ? '#059669' : noneOk ? '#DC2626' : '#B45309';
        ctx.textAlign = 'center';
        ctx.font = 'bold 11.5px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(`${pctRun}%`, width - 93, hy + 21);
        ctx.textAlign = 'left';
      });
    }

    // Usability Test Table
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Hasil Pengujian Skenario UX Terakhir (Usability Test Table)', 40, tableStartY - 12);

    activeScenarios.forEach((sc, idx) => {
      const ry = tableStartY + idx * (rowH + 6);
      const snap = showVerifiedTable
        ? uiState.lastSimulationEval.scenarios.find((item) => item.id === sc.id) || sc
        : null;

      const isPass = snap ? snap.passed : null;
      const borderCol = snap ? (isPass ? '#A7F3D0' : '#FECACA') : '#CBD5E1';
      const descText = snap ? snap.reason : sc.neutralDesc;
      const badgeBg = snap ? (isPass ? '#ECFDF5' : '#FEF2F2') : '#F1F5F9';
      const badgeTextCol = snap ? (isPass ? '#059669' : '#DC2626') : '#475569';
      const badgeLabel = snap ? (isPass ? 'LULUS' : 'GAGAL') : 'BELUM DIUJI';

      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, 40, ry, width - 80, rowH, 8);
      ctx.fill();
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Code Badge
      ctx.fillStyle = '#EEF2FF';
      drawRoundRect(ctx, 54, ry + 10, 40, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#4338CA';
      ctx.font = 'bold 12px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sc.code, 74, ry + 26);
      ctx.textAlign = 'left';

      // Title
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13.5px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(sc.title, 108, ry + 27);

      // Reason / Neutral description
      ctx.fillStyle = '#475569';
      ctx.font = '12.5px system-ui, -apple-system, Segoe UI, sans-serif';
      wrapText(ctx, descText, 345, ry + 27, 650, 16, 1);

      // Status Pill
      ctx.fillStyle = badgeBg;
      drawRoundRect(ctx, width - 160, ry + 9, 104, 26, 13);
      ctx.fill();
      ctx.fillStyle = badgeTextCol;
      ctx.textAlign = 'center';
      ctx.font = 'bold 11.5px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(badgeLabel, width - 108, ry + 26);
      ctx.textAlign = 'left';
    });

    // Footer
    let durationLabel = '';
    if (uiState.startedAt) {
      const elapsedSec = Math.max(0, Math.floor((Date.now() - uiState.startedAt) / 1000));
      const mins = Math.floor(elapsedSec / 60);
      const secs = elapsedSec % 60;
      durationLabel = ` • Durasi Sesi: ${mins} mnt ${secs} dtk`;
    }
    ctx.fillStyle = '#64748B';
    ctx.font = '12px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(
      `Dihasilkan secara luring oleh UXLab: PerpusGo UI Fixer (HTML5 Canvas Offline Export)${durationLabel}`,
      40,
      height - 22
    );

    const filename = sanitizeGroupFilename(el.groupNameInput.value);
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showGlobalToast(`Bukti hasil diunduh: ${filename}`);
  }

  /* ========================================================================
     11. Event Binding
     ======================================================================== */
  function bindColorPair(colorInput, hexInput, stateKey) {
    colorInput.addEventListener('input', () => {
      markDesignModified();
      appState[stateKey] = colorInput.value.toUpperCase();
      hexInput.value = appState[stateKey];
      renderAll();
    });

    hexInput.addEventListener('input', () => {
      const norm = normalizeHex(hexInput.value);
      if (norm) {
        markDesignModified();
        appState[stateKey] = norm;
        colorInput.value = norm;
        renderAll();
      }
    });

    hexInput.addEventListener('blur', () => {
      hexInput.value = appState[stateKey];
    });
  }

  function applyTeacherPreset(presetId) {
    const preset = TEACHER_PRESETS[presetId];
    if (!preset) return;
    markDesignModified();
    appState = { ...BROKEN_STATE, ...preset.state };
    resetLoanSimulation();
    setInspectorTab(preset.focusTab);
    el.teacherMenu.classList.remove('is-open');
    el.btnTeacherMode.setAttribute('aria-expanded', 'false');
    showGlobalToast(`Preset diterapkan: ${preset.label}`);
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
  }

  function setMateriTab(index) {
    const clamped = Math.max(0, Math.min(MATERI_PANEL_IDS.length - 1, Number(index) || 0));
    uiState.activeMateriIndex = clamped;
    const targetPanelId = MATERI_PANEL_IDS[clamped];

    if (el.materiTabs) {
      el.materiTabs.querySelectorAll('.tab-btn[data-materi-index]').forEach((btn) => {
        const isMatch = Number(btn.dataset.materiIndex) === clamped;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', String(isMatch));
      });
    }

    if (el.materiBody) {
      el.materiBody.querySelectorAll('.materi-panel').forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === targetPanelId);
      });
      el.materiBody.scrollTop = 0;
    }

    if (el.materiStepIndicator) {
      el.materiStepIndicator.textContent = `Topik ${clamped + 1} dari ${MATERI_PANEL_IDS.length}`;
    }
    if (el.btnMateriPrev) {
      el.btnMateriPrev.disabled = clamped === 0;
    }
    if (el.btnMateriNext) {
      el.btnMateriNext.disabled = clamped === MATERI_PANEL_IDS.length - 1;
    }
  }

  function saveCurrentSession() {
    if (!uiState.sessionLocked) return;
    safeStorageSet({
      groupName: uiState.groupName,
      track: uiState.track,
      initialTrack: uiState.initialTrack || uiState.track,
      upgradedFromB: Boolean(uiState.upgradedFromB),
      startedAt: uiState.startedAt || Date.now(),
      simulationHistory: uiState.simulationHistory || []
    });
  }

  function startStudentSession() {
    const name = el.startGroupInput.value.trim();
    const chosenTrack = uiState.selectedStartTrack;

    if (name.length < 2) {
      el.startGateError.textContent = 'Mohon isi Nama / Nomor Kelompok minimal 2 karakter.';
      el.startGateError.classList.remove('is-hidden');
      el.startGroupInput.focus();
      return;
    }

    if (!['A', 'B', 'C'].includes(chosenTrack)) {
      el.startGateError.textContent = 'Pilih salah satu jalur praktikum (Jalur A, Jalur B, atau Jalur C).';
      el.startGateError.classList.remove('is-hidden');
      return;
    }

    el.startGateError.classList.add('is-hidden');
    cancelSimulation();

    uiState.sessionLocked = true;
    uiState.teacherUnlocked = false;
    uiState.groupName = name;
    uiState.track = chosenTrack;
    uiState.initialTrack = chosenTrack;
    uiState.upgradedFromB = false;
    uiState.startedAt = Date.now();
    uiState.showJalurAHints = chosenTrack === 'A';
    uiState.selectedScenarioId = 1;
    uiState.hasSimulated = false;
    uiState.resultStale = false;
    uiState.lastSimulationEval = null;
    uiState.simulationHistory = [];

    saveCurrentSession();

    appState = { ...BROKEN_STATE };
    el.groupNameInput.value = name;
    el.groupNameInput.readOnly = true;
    el.startGateOverlay.hidden = true;

    resetLoanSimulation();
    setInspectorTab('color');
    showGlobalToast(`Sesi dimulai: ${name} — Jalur ${chosenTrack} terkunci`);
  }

  function upgradeBToC() {
    if (uiState.track !== 'B') return;
    cancelSimulation();
    uiState.track = 'C';
    uiState.upgradedFromB = true;
    if (uiState.hasSimulated) {
      uiState.resultStale = true;
    }
    saveCurrentSession();
    closeModal(el.modalUpgradeConfirm);
    renderAll();
    showGlobalToast('Selamat! Anda sekarang berada di Jalur C (Pengayaan)');
  }

  function handleSecretLogoClick() {
    uiState.logoClickCount += 1;
    if (uiState.logoClickTimer) {
      clearTimeout(uiState.logoClickTimer);
    }
    uiState.logoClickTimer = setTimeout(() => {
      uiState.logoClickCount = 0;
    }, 2500);

    if (uiState.logoClickCount >= 5) {
      uiState.logoClickCount = 0;
      el.teacherPinInput.value = '';
      el.teacherPinError.classList.add('is-hidden');
      openModal(el.modalTeacherPin);
      setTimeout(() => el.teacherPinInput.focus(), 40);
    }
  }

  function verifyTeacherPin() {
    const entered = el.teacherPinInput.value.trim().toUpperCase();
    if (!TEACHER_PINS.includes(entered)) {
      el.teacherPinError.textContent = 'PIN Guru tidak valid.';
      el.teacherPinError.classList.remove('is-hidden');
      el.teacherPinInput.focus();
      return false;
    }
    el.teacherPinError.classList.add('is-hidden');
    return true;
  }

  function enterTeacherMode(fromUrl = false) {
    uiState.teacherUnlocked = true;
    el.groupNameInput.readOnly = false;
    closeModal(el.modalTeacherPin);
    el.startGateOverlay.hidden = true;
    renderAll();
    showGlobalToast(fromUrl ? 'Mode Guru aktif (Demo Kelas)' : 'Mode Guru aktif');
  }

  function resetStudentSession(options = {}) {
    const {
      preserveGroupName = false,
      toastMessage = 'Sesi PC direset — siap untuk kelompok berikutnya'
    } = options;
    const prevGroupName = uiState.groupName || el.groupNameInput.value.trim();

    safeStorageRemove();
    cancelSimulation();
    appState = { ...BROKEN_STATE };
    uiState.sessionLocked = false;
    uiState.teacherUnlocked = false;
    uiState.groupName = '';
    uiState.track = 'B';
    uiState.initialTrack = null;
    uiState.upgradedFromB = false;
    uiState.startedAt = null;
    uiState.selectedStartTrack = null;
    uiState.showJalurAHints = true;
    uiState.selectedScenarioId = 1;
    uiState.hasSimulated = false;
    uiState.resultStale = false;
    uiState.lastSimulationEval = null;
    uiState.simulationHistory = [];

    el.groupNameInput.value = '';
    el.groupNameInput.readOnly = true;
    el.startGroupInput.value = preserveGroupName ? prevGroupName : '';
    el.startGateError.classList.add('is-hidden');
    el.startGateOverlay.querySelectorAll('.track-choice-card').forEach((card) => {
      card.classList.remove('is-selected');
    });

    closeModal(el.modalTeacherPin);
    closeModal(el.modalChangeTrackConfirm);
    el.teacherMenu.classList.remove('is-open');
    el.btnTeacherMode.setAttribute('aria-expanded', 'false');
    el.startGateOverlay.hidden = false;

    resetLoanSimulation();
    setInspectorTab('color');
    showGlobalToast(toastMessage);
    setTimeout(() => el.startGroupInput.focus(), 40);
  }

  function exitTeacherMode() {
    uiState.teacherUnlocked = false;
    el.teacherMenu.classList.remove('is-open');
    el.btnTeacherMode.setAttribute('aria-expanded', 'false');

    const saved = safeStorageGet();
    if (uiState.sessionLocked && saved && ['A', 'B', 'C'].includes(saved.track)) {
      uiState.track = saved.track;
      uiState.groupName = saved.groupName;
      uiState.showJalurAHints = saved.track === 'A';
      el.groupNameInput.value = saved.groupName;
      el.groupNameInput.readOnly = true;
      if (uiState.track !== 'C' && (uiState.activeInspectorTab === 'error' || uiState.activeInspectorTab === 'dark')) {
        uiState.activeInspectorTab = 'color';
        uiState.activePhoneScreen = 'main';
      }
      setInspectorTab(uiState.activeInspectorTab);
    } else if (!uiState.sessionLocked) {
      el.startGateOverlay.hidden = false;
      renderAll();
    } else {
      renderAll();
    }
    showGlobalToast('Keluar dari Mode Guru');
  }

  function initSession() {
    let isUrlTeacher = false;
    try {
      const params = new URLSearchParams(window.location.search);
      isUrlTeacher = params.get('guru') === '1';
    } catch (_err) {
      isUrlTeacher = false;
    }

    if (isUrlTeacher) {
      enterTeacherMode(true);
      return;
    }

    const saved = safeStorageGet();
    if (
      saved &&
      ['A', 'B', 'C'].includes(saved.track) &&
      typeof saved.groupName === 'string' &&
      saved.groupName.trim().length >= 2
    ) {
      uiState.sessionLocked = true;
      uiState.groupName = saved.groupName.trim();
      uiState.track = saved.track;
      uiState.initialTrack = saved.initialTrack || saved.track;
      uiState.upgradedFromB = Boolean(saved.upgradedFromB);
      uiState.startedAt = saved.startedAt || Date.now();
      uiState.showJalurAHints = saved.track === 'A';
      if (Array.isArray(saved.simulationHistory) && saved.simulationHistory.length > 0) {
        uiState.simulationHistory = saved.simulationHistory;
        uiState.hasSimulated = true;
        uiState.resultStale = true;
      }

      el.groupNameInput.value = uiState.groupName;
      el.groupNameInput.readOnly = true;
      el.startGateOverlay.hidden = true;
    } else {
      el.startGateOverlay.hidden = false;
      setTimeout(() => el.startGroupInput.focus(), 40);
    }
  }

  function bindEvents() {
    // Secret Teacher Mode Logo Trigger (5x click)
    if (el.brandLogoTrigger) {
      el.brandLogoTrigger.addEventListener('click', handleSecretLogoClick);
    }
    if (el.startGateLogo) {
      el.startGateLogo.addEventListener('click', handleSecretLogoClick);
    }

    // Start Gate Events
    el.startGateOverlay.addEventListener('click', (e) => {
      const card = e.target.closest('.track-choice-card[data-start-track]');
      if (!card) return;
      uiState.selectedStartTrack = card.dataset.startTrack;
      el.startGateOverlay.querySelectorAll('.track-choice-card').forEach((btn) => {
        btn.classList.toggle('is-selected', btn === card);
      });
      el.startGateError.classList.add('is-hidden');
    });
    el.btnStartSession.addEventListener('click', startStudentSession);
    el.startGroupInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        startStudentSession();
      }
    });

    // Change Track (Return to Start Gate)
    el.btnChangeTrack.addEventListener('click', () => {
      openModal(el.modalChangeTrackConfirm);
    });
    el.btnConfirmChangeTrack.addEventListener('click', () => {
      resetStudentSession({
        preserveGroupName: true,
        toastMessage: 'Kembali ke halaman pemilihan jalur — progres direset'
      });
    });

    // One-Way Upgrade B -> C
    el.btnUpgradeToC.addEventListener('click', () => {
      if (uiState.track === 'B') openModal(el.modalUpgradeConfirm);
    });
    el.btnUpgradeToCFromPanel.addEventListener('click', () => {
      if (uiState.track === 'B') openModal(el.modalUpgradeConfirm);
    });
    el.btnConfirmUpgradeC.addEventListener('click', upgradeBToC);

    // PIN Modal Events
    el.btnPinEnterTeacher.addEventListener('click', () => {
      if (verifyTeacherPin()) enterTeacherMode(false);
    });
    el.btnPinResetSession.addEventListener('click', () => {
      if (verifyTeacherPin()) resetStudentSession();
    });
    el.teacherPinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (verifyTeacherPin()) enterTeacherMode(false);
      }
    });

    // Track Selector (Teacher Mode only)
    el.trackSelector.addEventListener('click', (e) => {
      if (!uiState.teacherUnlocked) return;
      const btn = e.target.closest('.seg-btn[data-track]');
      if (!btn) return;
      const nextTrack = btn.dataset.track;
      if (nextTrack === uiState.track) return;

      cancelSimulation();
      uiState.track = nextTrack;
      if (nextTrack === 'A') {
        uiState.showJalurAHints = true;
      }
      if (nextTrack !== 'C') {
        if (uiState.activeInspectorTab === 'error' || uiState.activeInspectorTab === 'dark') {
          uiState.activeInspectorTab = 'color';
        }
        if (uiState.activePhoneScreen === 'error' || uiState.activePhoneScreen === 'dark') {
          uiState.activePhoneScreen = 'main';
        }
        if (uiState.selectedScenarioId > 6) {
          uiState.selectedScenarioId = 1;
        }
      }
      setInspectorTab(uiState.activeInspectorTab);
    });

    // Jalur A hints toggle
    el.btnToggleJalurAHints.addEventListener('click', () => {
      uiState.showJalurAHints = !uiState.showJalurAHints;
      renderAll();
    });

    // Inspector tabs
    el.inspectorTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn[data-tab]');
      if (!btn) return;
      setInspectorTab(btn.dataset.tab);
    });

    // Cat 1 Color bindings + Swatches
    bindColorPair(el.ctrlCardBg, el.ctrlCardBgHex, 'cardBg');
    bindColorPair(el.ctrlTextColor, el.ctrlTextColorHex, 'textColor');
    bindColorPair(el.ctrlAccentColor, el.ctrlAccentColorHex, 'accentColor');

    // Jalur C Dark Mode color bindings
    bindColorPair(el.ctrlDarkBg, el.ctrlDarkBgHex, 'darkBg');
    bindColorPair(el.ctrlDarkCardBg, el.ctrlDarkCardBgHex, 'darkCardBg');
    bindColorPair(el.ctrlDarkText, el.ctrlDarkTextHex, 'darkTextColor');
    bindColorPair(el.ctrlDarkAccent, el.ctrlDarkAccentHex, 'darkAccentColor');

    document.addEventListener('click', (e) => {
      const swatch = e.target.closest('.swatch-btn[data-color]');
      if (swatch) {
        const row = swatch.closest('.swatch-row');
        const targetKey = row ? row.dataset.target : null;
        if (targetKey && targetKey in appState) {
          markDesignModified();
          appState[targetKey] = swatch.dataset.color.toUpperCase();
          renderAll();
        }
      }
    });

    // Cat 2 Typography
    el.ctrlFontDecorative.addEventListener('click', () => {
      markDesignModified();
      appState.fontFamily = 'decorative';
      renderAll();
    });
    el.ctrlFontSans.addEventListener('click', () => {
      markDesignModified();
      appState.fontFamily = 'sans';
      renderAll();
    });
    el.ctrlTitleSize.addEventListener('input', () => {
      markDesignModified();
      appState.titleSize = Number(el.ctrlTitleSize.value);
      renderAll();
    });
    el.ctrlTitleBold.addEventListener('change', () => {
      markDesignModified();
      appState.titleBold = el.ctrlTitleBold.checked;
      renderAll();
    });
    el.ctrlBodySize.addEventListener('input', () => {
      markDesignModified();
      appState.bodySize = Number(el.ctrlBodySize.value);
      renderAll();
    });

    // Cat 3 Touch & Buttons
    el.ctrlButtonHeight.addEventListener('input', () => {
      markDesignModified();
      appState.buttonHeight = Number(el.ctrlButtonHeight.value);
      renderAll();
    });
    el.ctrlButtonGap.addEventListener('input', () => {
      markDesignModified();
      appState.buttonGap = Number(el.ctrlButtonGap.value);
      renderAll();
    });
    el.ctrlCancelSame.addEventListener('click', () => {
      markDesignModified();
      appState.cancelStyle = 'same';
      renderAll();
    });
    el.ctrlCancelSecondary.addEventListener('click', () => {
      markDesignModified();
      appState.cancelStyle = 'secondary';
      renderAll();
    });

    // Cat 4 Assets & Nav
    el.ctrlCoverStretched.addEventListener('click', () => {
      markDesignModified();
      appState.coverAspect = 'stretched';
      renderAll();
    });
    el.ctrlCoverProportional.addEventListener('click', () => {
      markDesignModified();
      appState.coverAspect = 'ratio-2-3';
      renderAll();
    });
    el.ctrlStatusBadge.addEventListener('change', () => {
      markDesignModified();
      appState.statusBadgeContrast = el.ctrlStatusBadge.checked;
      renderAll();
    });
    el.ctrlNavAbstract.addEventListener('click', () => {
      markDesignModified();
      appState.navIconStyle = 'abstract';
      renderAll();
    });
    el.ctrlNavUniversal.addEventListener('click', () => {
      markDesignModified();
      appState.navIconStyle = 'universal';
      renderAll();
    });
    el.ctrlNavLabels.addEventListener('change', () => {
      markDesignModified();
      appState.navShowLabels = el.ctrlNavLabels.checked;
      renderAll();
    });

    // Cat 5 Feedback
    el.ctrlFeedbackToast.addEventListener('change', () => {
      markDesignModified();
      appState.feedbackToast = el.ctrlFeedbackToast.checked;
      renderAll();
    });
    el.ctrlFeedbackMicrocopy.addEventListener('input', () => {
      markDesignModified();
      appState.feedbackMicrocopy = el.ctrlFeedbackMicrocopy.value;
      renderAll();
    });
    el.ctrlFeedbackBtnState.addEventListener('change', () => {
      markDesignModified();
      appState.feedbackButtonState = el.ctrlFeedbackBtnState.checked;
      renderAll();
    });
    el.ctrlFeedbackAudio.addEventListener('change', () => {
      markDesignModified();
      appState.feedbackAudio = el.ctrlFeedbackAudio.checked;
      renderAll();
    });

    // Jalur C Error State
    el.ctrlErrorMicrocopy.addEventListener('input', () => {
      markDesignModified();
      appState.errorMicrocopy = el.ctrlErrorMicrocopy.value;
      renderAll();
    });
    el.ctrlErrorIconTechnical.addEventListener('click', () => {
      markDesignModified();
      appState.errorIconStyle = 'technical';
      renderAll();
    });
    el.ctrlErrorIconFriendly.addEventListener('click', () => {
      markDesignModified();
      appState.errorIconStyle = 'friendly';
      renderAll();
    });
    el.ctrlErrorNotify.addEventListener('change', () => {
      markDesignModified();
      appState.errorActionNotify = el.ctrlErrorNotify.checked;
      renderAll();
    });
    el.ctrlErrorBack.addEventListener('change', () => {
      markDesignModified();
      appState.errorActionBack = el.ctrlErrorBack.checked;
      renderAll();
    });
    el.ctrlErrorSimilar.addEventListener('change', () => {
      markDesignModified();
      appState.errorActionSimilar = el.ctrlErrorSimilar.checked;
      renderAll();
    });

    // Reset to broken
    el.btnResetBroken.addEventListener('click', () => {
      markDesignModified();
      appState = { ...BROKEN_STATE };
      resetLoanSimulation();
      setInspectorTab('color');
      showGlobalToast('Tampilan direset ke kondisi rusak awal');
    });

    // Phone Screen Tabs & Tools
    el.phoneScreenTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-screen]');
      if (!btn) return;
      setPhoneScreen(btn.dataset.screen);
    });
    el.btnGlareToggle.addEventListener('click', () => {
      uiState.glareEnabled = !uiState.glareEnabled;
      renderAll();
    });
    el.btnResetLoan.addEventListener('click', resetLoanSimulation);

    // Delegated clicks inside Phone Mockup
    el.phoneContent.addEventListener('click', (e) => {
      if (e.target.closest('#mockBtnBorrow')) {
        handleMockBorrowClick();
        return;
      }
      if (e.target.closest('#mockBtnCancel')) {
        handleMockCancelClick();
        return;
      }
      if (e.target.closest('#mockErrBack')) {
        setPhoneScreen('main');
        showPhoneToast('Kembali ke Katalog Utama');
        return;
      }
      if (e.target.closest('#mockErrNotify')) {
        audioEngine.playSuccessDing();
        showPhoneToast('Pengingat aktif! Kamu akan diberi tahu saat stok tersedia.');
        return;
      }
      if (e.target.closest('#mockErrSimilar')) {
        showPhoneToast('Menampilkan buku Desain UI & Aset Digital serupa.');
      }
    });

    el.phoneBottomNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item[data-nav]');
      if (!btn) return;
      uiState.activePhoneNav = btn.dataset.nav;
      if (uiState.activePhoneScreen === 'error') {
        uiState.activePhoneScreen = 'main';
      }
      renderAll();
    });

    // Right Validator Panel
    el.btnRunSimulation.addEventListener('click', runSimulation);

    el.scenarioList.addEventListener('click', (e) => {
      const row = e.target.closest('.scenario-item[data-scenario-id]');
      if (!row) return;
      const scId = Number(row.dataset.scenarioId);
      uiState.selectedScenarioId = scId;
      const evalData = evaluateScenarios(appState);
      const sc = evalData.scenarios.find((item) => item.id === scId);
      if (sc) {
        if (uiState.track === 'C') {
          uiState.activePhoneScreen = sc.relatedScreen;
        }
        setInspectorTab(sc.relatedTab);
      }
    });

    // Teacher Mode Dropdown
    el.btnTeacherMode.addEventListener('click', (e) => {
      if (!uiState.teacherUnlocked) return;
      e.stopPropagation();
      const isOpen = el.teacherMenu.classList.toggle('is-open');
      el.btnTeacherMode.setAttribute('aria-expanded', String(isOpen));
    });
    el.teacherMenu.addEventListener('click', (e) => {
      if (!uiState.teacherUnlocked) return;
      const presetItem = e.target.closest('.dropdown-item[data-preset]');
      if (presetItem) {
        applyTeacherPreset(presetItem.dataset.preset);
        return;
      }
      const actionItem = e.target.closest('.dropdown-item[data-teacher-action]');
      if (!actionItem) return;
      const action = actionItem.dataset.teacherAction;
      if (action === 'reset-session') {
        resetStudentSession();
      } else if (action === 'exit-teacher') {
        exitTeacherMode();
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrap')) {
        el.teacherMenu.classList.remove('is-open');
        el.btnTeacherMode.setAttribute('aria-expanded', 'false');
      }
    });

    // Audio Mute Toggle
    el.btnMuteToggle.addEventListener('click', () => {
      uiState.isMuted = !uiState.isMuted;
      el.btnMuteToggle.classList.toggle('is-muted', uiState.isMuted);
      el.iconAudioOn.classList.toggle('is-hidden', uiState.isMuted);
      el.iconAudioOff.classList.toggle('is-hidden', !uiState.isMuted);
      el.btnMuteToggle.title = uiState.isMuted ? 'Suara Dimatikan (Klik untuk Aktifkan)' : 'Suara Aktif (Klik untuk Mute)';
    });

    // Export PNG
    el.btnExportPng.addEventListener('click', exportReportPNG);

    // Modals (Referensi UI guarded for Jalur A or Teacher Mode only)
    el.btnMateri.addEventListener('click', () => {
      setMateriTab(uiState.activeMateriIndex);
      openModal(el.modalMateri);
    });
    el.materiTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn[data-materi-index]');
      if (!btn) return;
      setMateriTab(Number(btn.dataset.materiIndex));
    });
    el.btnMateriPrev.addEventListener('click', () => {
      setMateriTab(uiState.activeMateriIndex - 1);
    });
    el.btnMateriNext.addEventListener('click', () => {
      setMateriTab(uiState.activeMateriIndex + 1);
    });

    el.btnTutorial.addEventListener('click', () => openModal(el.modalTutorial));
    el.btnReference.addEventListener('click', () => {
      if (uiState.track === 'A' || uiState.teacherUnlocked) {
        openModal(el.modalReference);
      }
    });
    el.btnQuickRefFromA.addEventListener('click', () => {
      if (uiState.track === 'A' || uiState.teacherUnlocked) {
        openModal(el.modalReference);
      }
    });

    document.addEventListener('click', (e) => {
      const closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        closeModal(document.getElementById(closeTarget.dataset.closeModal));
      } else if (e.target.classList.contains('modal-backdrop') && e.target.id !== 'startGateOverlay') {
        closeModal(e.target);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(el.modalMateri);
        closeModal(el.modalTutorial);
        closeModal(el.modalReference);
        closeModal(el.modalUpgradeConfirm);
        closeModal(el.modalChangeTrackConfirm);
        closeModal(el.modalTeacherPin);
        el.teacherMenu.classList.remove('is-open');
      }
    });
  }

  /* ========================================================================
     12. Initialize Application
     ======================================================================== */
  bindEvents();
  initSession();
  renderAll();
})();
