(() => {
  "use strict";

  /* ============================================================
     CONSTANTES, ORDEN BENTO Y PAPELES DE REGALO
     ============================================================ */
  const ADVENT_YEAR = 2026;
  const ADVENT_MONTH = 12;
  const UNLOCK_HOUR = "06:00:00";
  const TIMEZONE_SUFFIX = "-07:00";
  const TIMEZONE_OFFSET_MS = -7 * 60 * 60 * 1000;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  // Orden exacto desordenado (28 celdas = 7 filas x 4 columnas)
  const BENTO_ORDER = [
    1, 9, 17, 5, 12, 21, 3, 24, 14, 7, 19, 2,
    10, 16, 22, 6, 13, 4, 20, 8, 15, 11, 23, 18
  ];

  // 5 papeles de regalo CSS alternados sin repetir vecinos + Día 24 Nochebuena
  const PAPER_BY_DAY = {
    1: "paper--dots",
    9: "paper--stripes",
    17: "paper--solid-purple",
    5: "paper--stripes",
    12: "paper--tartan",
    21: "paper--dots",
    3: "paper--solid-blue",
    24: "paper--nochebuena",
    14: "paper--stripes",
    7: "paper--noir",
    19: "paper--solid-blue",
    2: "paper--dots",
    10: "paper--dots",
    16: "paper--noir",
    22: "paper--stripes",
    6: "paper--solid-purple",
    13: "paper--solid-blue",
    4: "paper--tartan",
    20: "paper--dots",
    8: "paper--noir",
    15: "paper--tartan",
    11: "paper--solid-purple",
    23: "paper--stripes",
    18: "paper--solid-blue"
  };

  const params = new URLSearchParams(window.location.search);
  const IS_TEST_MODE = params.get("test") === "1";
  const IS_INTRO_FORCED = params.get("intro") === "1";

  // Todos los días respetan su horario oficial de desbloqueo (06:00:00-07:00)
  const MANUALLY_UNLOCKED_DAYS = new Set([]);

  const INTRO_STORAGE_KEY = "envoltura_abierta_2026_12_13";
  const INTRO_REQUIRED_TAPS = 5;
  const INTRO_MESSAGES = [
    "Toca el regalo para abrirlo ✨",
    "Mmm, está bien amarrado... toca otra vez",
    "Ya casi se desata el moño 👀",
    "¡Un poquito más!",
    "¡Último toque! 🎁"
  ];

  // Clave separada en modo prueba para no alterar el progreso real
  const STORAGE_KEY = IS_TEST_MODE
    ? "advent_2026_opened_days_test"
    : "advent_2026_opened_days";
  const FRAGMENTS_STORAGE_KEY = IS_TEST_MODE
    ? "vinilo_fragmentos_test"
    : "vinilo_fragmentos";

  /* ============================================================
     ICONOS DE ESTADO Y 24 ÍCONOS NAVIDEÑOS/MÁGICOS DISTINTOS
     ============================================================ */
  const STATUS_ICONS = {
    lock: `
      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2.5"></rect>
        <path d="M8 11V7.5a4 4 0 0 1 8 0V11"></path>
      </svg>
    `,
    check: `
      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `,
    star: `
      <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5l2.3 6.2 6.2 2.3-6.2 2.3-2.3 6.2-2.3-6.2-6.2-2.3 6.2-2.3L12 2.5z"></path>
      </svg>
    `
  };

  const DAY_ICONS = {
    // 1: Esfera navideña con estrellitas
    1: `<svg viewBox="0 0 32 32" fill="none"><path d="M14 5h4v3h-4z" fill="currentColor"/><circle cx="16" cy="4" r="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="18" r="9.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/><path d="M7 16.5h18M7.8 20.5h16.4" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="18.5" r="1.1" fill="currentColor"/><circle cx="16" cy="18.5" r="1.1" fill="currentColor"/><circle cx="20" cy="18.5" r="1.1" fill="currentColor"/></svg>`,
    // 2: Arbolito de Navidad
    2: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4l1.2 2.4 2.6.4-1.9 1.8.4 2.6L16 10l-2.3 1.2.4-2.6-1.9-1.8 2.6-.4L16 4z" fill="currentColor"/><path d="M16 9l6 7h-3l4.5 6h-3.5l4.5 5H7.5l4.5-5H8.5L13 16h-3l6-7z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><rect x="14.2" y="27" width="3.6" height="3" rx="0.8" fill="currentColor"/></svg>`,
    // 3: Moño elegante
    3: `<svg viewBox="0 0 32 32" fill="none"><path d="M15.2 15C10.5 15 5 15.5 4.2 11.4C3.5 7.8 7.5 5.8 11 8C13.6 9.7 14.8 12.6 15.5 14.8Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M16.8 15C21.5 15 27 15.5 27.8 11.4C28.5 7.8 24.5 5.8 21 8C18.4 9.7 17.2 12.6 16.5 14.8Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M14.5 16.8L9 26M17.5 16.8L23 26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="15.2" r="2.3" fill="currentColor"/></svg>`,
    // 4: Caja de regalo minimalista
    4: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="13" width="20" height="14" rx="2.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><rect x="5" y="10" width="22" height="4.5" rx="1.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.6"/><path d="M16 10v17M16 10c-2.5-4-6-4-6-1.5S13.5 10 16 10zm0 0c2.5-4 6-4 6-1.5S18.5 10 16 10z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    // 5: Campana navideña
    5: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 7c-4.5 0-7.5 3.6-7.5 8.5 0 3.2-1.5 5.5-2.5 6.5h20c-1-1-2.5-3.3-2.5-6.5C23.5 10.6 20.5 7 16 7z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.2 22a2.8 2.8 0 0 0 5.6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="5.5" r="1.5" fill="currentColor"/></svg>`,
    // 6: Adorno gota vintage
    6: `<svg viewBox="0 0 32 32" fill="none"><path d="M14 5h4v2.5h-4z" fill="currentColor"/><path d="M16 7.5C21 11.5 23 16 21 20.5 19.5 23.8 16 27.5 16 27.5s-3.5-3.7-5-7C9 16 11 11.5 16 7.5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 7.5v20M11.5 16.5c2.8 1.5 6.2 1.5 9 0" stroke="currentColor" stroke-width="1.3"/></svg>`,
    // 7: Media luna con estrellas
    7: `<svg viewBox="0 0 32 32" fill="none"><path d="M21.5 19.8A8.5 8.5 0 0 1 11.2 8.5a8.5 8.5 0 1 0 12.3 11.3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 7l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8L22 7z" fill="currentColor"/><circle cx="25.5" cy="14" r="1.1" fill="currentColor"/></svg>`,
    // 8: Estrella mágica de 8 puntas
    8: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4l2.7 8.3L27 15l-8.3 2.7L16 26l-2.7-8.3L5 15l8.3-2.7L16 4z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="16" cy="15" r="2" fill="currentColor"/></svg>`,
    // 9: Bota navideña
    9: `<svg viewBox="0 0 32 32" fill="none"><rect x="12" y="5" width="11" height="4.5" rx="1.8" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.6"/><path d="M13 9.5v8.8l-3.8 2.2a3.8 3.8 0 0 0 2 7c3.8 0 10.8-2.2 10.8-7.5V9.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M17.5 14.5l.8 1.6 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3.8-1.6z" fill="currentColor"/></svg>`,
    // 10: Copo de nieve
    10: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 4v24M5.6 10l20.8 12M26.4 10L5.6 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M13.5 6.5L16 9l2.5-2.5M13.5 25.5L16 23l2.5 2.5M7 13.5l3-.8-.8-3M25 18.5l-3 .8.8 3M25 13.5l-3-.8.8-3M7 18.5l3 .8-.8 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    // 11: Corazón con destello
    11: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 26.2S6 19.6 6 12.8A5.5 5.5 0 0 1 16 9.5a5.5 5.5 0 0 1 10 3.3c0 6.8-10 13.4-10 13.4z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 12.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" fill="currentColor"/></svg>`,
    // 12: Mitón de invierno
    12: `<svg viewBox="0 0 32 32" fill="none"><path d="M11 22V12a6 6 0 0 1 12 0v5.5a2.5 2.5 0 0 1 2.5 2.5c0 2-1.8 3-3.5 3h-11v-1z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 16.5l-3-2.2a2.1 2.1 0 0 0-2.5 3.3l5.5 4.4" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="10" y="22.5" width="13" height="4" rx="1.8" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.6"/></svg>`,
    // 13: Taza de chocolate caliente
    13: `<svg viewBox="0 0 32 32" fill="none"><path d="M7 13h14v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-9z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M21 15h2.5a3 3 0 0 1 0 6H21" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M11 9.5c0-1.5 1.5-1.8 1.5-3.2M16 9.5c0-1.5 1.5-1.8 1.5-3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    // 14: Estrella fugaz
    14: `<svg viewBox="0 0 32 32" fill="none"><path d="M21.5 7l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6L21.5 7z" fill="currentColor"/><path d="M15 17.5L5.5 25M12.5 14L6 19M18 20.5L11.5 26" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    // 15: Farol navideño
    15: `<svg viewBox="0 0 32 32" fill="none"><path d="M13 6a3 3 0 0 1 6 0M10 10h12l-1.5 14h-9L10 10z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 10h14M10.5 24h11M16 14.2c1.2 1.5 1.2 3.3 0 4.3-1.2-1-1.2-2.8 0-4.3z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    // 16: Casita de jengibre
    16: `<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 15L16 6.5 26.5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 13.5V26h15V13.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.5 26v-5.5a2.5 2.5 0 0 1 5 0V26" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="12.8" r="1.4" fill="currentColor"/></svg>`,
    // 17: Esfera rombo / diamante vintage
    17: `<svg viewBox="0 0 32 32" fill="none"><path d="M14.2 5h3.6v2.8h-3.6z" fill="currentColor"/><path d="M16 7.8L23 17l-7 10.2L9 17l7-9.2z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.5 17h13M12.5 12.5h7M12.5 21.5h7" stroke="currentColor" stroke-width="1.3"/></svg>`,
    // 18: Muñeco de nieve minimalista
    18: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="11.5" r="4.2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="21.5" r="6" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><path d="M12.5 7.5h7M13.8 5h4.4v2.5h-4.4z" fill="currentColor" stroke="currentColor" stroke-width="1.3"/><circle cx="14.7" cy="11" r="0.8" fill="currentColor"/><circle cx="17.3" cy="11" r="0.8" fill="currentColor"/><circle cx="16" cy="20" r="0.9" fill="currentColor"/><circle cx="16" cy="23" r="0.9" fill="currentColor"/></svg>`,
    // 19: Hojas de acebo / muérdago
    19: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 17C12 12 6.5 12.5 5 16c3 1.5 3.5 4.5 7.5 4.5 1.8 0 3-.8 3.5-3.5z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 17c4-5 9.5-4.5 11-1-3 1.5-3.5 4.5-7.5 4.5-1.8 0-3-.8-3.5-3.5z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16" cy="14" r="1.9" fill="currentColor"/><circle cx="13.8" cy="16.5" r="1.7" fill="currentColor"/><circle cx="18.2" cy="16.5" r="1.7" fill="currentColor"/></svg>`,
    // 20: Corona navideña
    20: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16.5" r="8.8" stroke="currentColor" stroke-width="3.6" stroke-opacity="0.3"/><circle cx="16" cy="16.5" r="8.8" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3.5 2.5"/><path d="M13 8.5l3 2 3-2M14.2 10.5L12 14M17.8 10.5L20 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="10" r="1.7" fill="currentColor"/></svg>`,
    // 21: Vela navideña
    21: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 5.5c2 2.4 2 4.8 0 6.3-2-1.5-2-3.9 0-6.3z" fill="currentColor"/><rect x="11.5" y="13" width="9" height="14" rx="1.8" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/><path d="M9 27h14M13.5 13v3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    // 22: Bastón de caramelo
    22: `<svg viewBox="0 0 32 32" fill="none"><path d="M21 11.5a5 5 0 0 0-10 0v14a2.2 2.2 0 0 0 4.4 0v-14a.6.6 0 0 1 1.2 0v1.8a2.2 2.2 0 0 0 4.4 0v-1.8z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 15l4.4-2M11 20l4.4-2M11 24.5l4.4-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    // 23: Carta / sobre con corazón
    23: `<svg viewBox="0 0 32 32" fill="none"><rect x="5.5" y="9" width="21" height="15" rx="2.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/><path d="M6.5 10.5L16 17.8l9.5-7.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="17.5" r="1.7" fill="currentColor"/></svg>`,
    // 24: Trío de regalos de Nochebuena
    24: `<svg viewBox="0 0 44 36" fill="none"><rect x="4" y="16" width="16" height="16" rx="2.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/><path d="M4 21h16M12 16v16" stroke="currentColor" stroke-width="1.9"/><path d="M12 16c-2-3.5-5-3.5-5-1.2S10 16 12 16zm0 0c2-3.5 5-3.5 5-1.2S14 16 12 16z" stroke="currentColor" stroke-width="1.7"/><rect x="22" y="10" width="18" height="22" rx="2.5" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="2"/><path d="M22 16h18M31 10v22" stroke="currentColor" stroke-width="1.9"/><path d="M31 10c-2.2-3.8-5.5-3.8-5.5-1.3S28.8 10 31 10zm0 0c2.2-3.8 5.5-3.8 5.5-1.3S33.2 10 31 10z" stroke="currentColor" stroke-width="1.8"/><path d="M12 24.5l.8 1.7 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3.8-1.7z" fill="currentColor"/></svg>`
  };

  /* ============================================================
     REFERENCIAS AL DOM
     ============================================================ */
  const dom = {
    giftIntro: document.getElementById("gift-intro"),
    giftIntroBow: document.getElementById("gift-intro-bow"),
    giftIntroTag: document.getElementById("gift-intro-tag"),
    giftIntroHint: document.getElementById("gift-intro-hint"),
    giftIntroDots: document.getElementById("gift-intro-dots"),
    giftIntroSparks: document.getElementById("gift-intro-sparks"),
    testBadge: document.getElementById("test-badge"),
    soundToggle: document.getElementById("sound-toggle"),
    grid: document.getElementById("calendar-grid"),
    progressLabel: document.getElementById("progress-label"),
    nextUnlockLabel: document.getElementById("next-unlock-label"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toast-message"),
    modal: document.getElementById("day-modal"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalPanel: document.querySelector(".modal__panel"),
    modalSparkles: document.getElementById("modal-sparkles"),
    modalDayLabel: document.getElementById("modal-day-label"),
    modalSpecialPill: document.getElementById("modal-special-pill"),
    modalTypeBadge: document.getElementById("modal-type-badge"),
    modalTitle: document.getElementById("modal-title"),
    modalFigure: document.getElementById("modal-figure"),
    modalImage: document.getElementById("modal-image"),
    modalMessage: document.getElementById("modal-message"),
    modalLinkWrap: document.getElementById("modal-link-wrap"),
    modalLink: document.getElementById("modal-link"),
    modalLinkText: document.getElementById("modal-link-text"),
    modalClose: document.getElementById("modal-close"),
    modalDone: document.getElementById("modal-done"),
    letterStage: document.getElementById("letter-stage"),
    letterBurst: document.getElementById("letter-burst"),
    envelopeScene: document.getElementById("envelope-scene"),
    envelopeDayLabel: document.getElementById("envelope-day-label"),
    envelopeClose: document.getElementById("envelope-close"),
    envelopeTrigger: document.getElementById("envelope-trigger"),
    letterSheet: document.getElementById("letter-sheet"),
    letterScroll: document.querySelector(".letter-sheet__scroll"),
    letterDayLabel: document.getElementById("letter-day-label"),
    letterSpecialPill: document.getElementById("letter-special-pill"),
    letterClose: document.getElementById("letter-close"),
    letterTitle: document.getElementById("letter-title"),
    letterFigure: document.getElementById("letter-figure"),
    letterImage: document.getElementById("letter-image"),
    letterMessage: document.getElementById("letter-message"),
    letterLinkWrap: document.getElementById("letter-link-wrap"),
    letterLink: document.getElementById("letter-link"),
    letterLinkText: document.getElementById("letter-link-text"),
    letterDone: document.getElementById("letter-done"),
    polaroidStage: document.getElementById("polaroid-stage"),
    cameraScene: document.getElementById("camera-scene"),
    cameraDayLabel: document.getElementById("camera-day-label"),
    cameraClose: document.getElementById("camera-close"),
    cameraTrigger: document.getElementById("camera-trigger"),
    cameraFlash: document.getElementById("camera-flash"),
    polaroidGallery: document.getElementById("polaroid-gallery"),
    polaroidScroll: document.querySelector(".polaroid-gallery__scroll"),
    polaroidDayLabel: document.getElementById("polaroid-day-label"),
    polaroidSpecialPill: document.getElementById("polaroid-special-pill"),
    polaroidTypeBadge: document.getElementById("polaroid-type-badge"),
    polaroidClose: document.getElementById("polaroid-close"),
    polaroidTitle: document.getElementById("polaroid-title"),
    polaroidLegend: document.getElementById("polaroid-legend"),
    polaroidGrid: document.getElementById("polaroid-grid"),
    polaroidLinkWrap: document.getElementById("polaroid-link-wrap"),
    polaroidLink: document.getElementById("polaroid-link"),
    polaroidLinkText: document.getElementById("polaroid-link-text"),
    polaroidDone: document.getElementById("polaroid-done"),
    hugStage: document.getElementById("hug-stage"),
    hugBloom: document.getElementById("hug-bloom"),
    hugHearts: document.getElementById("hug-hearts"),
    hugScene: document.getElementById("hug-scene"),
    hugDayLabel: document.getElementById("hug-day-label"),
    hugClose: document.getElementById("hug-close"),
    hugTrigger: document.getElementById("hug-trigger"),
    hugProgressCircle: document.getElementById("hug-progress-circle"),
    hugHint: document.getElementById("hug-hint"),
    hugCard: document.getElementById("hug-card"),
    hugCardScroll: document.querySelector(".hug-card__scroll"),
    hugCardDay: document.getElementById("hug-card-day"),
    hugCardSpecial: document.getElementById("hug-card-special"),
    hugCardType: document.getElementById("hug-card-type"),
    hugCardClose: document.getElementById("hug-card-close"),
    hugCardTitle: document.getElementById("hug-card-title"),
    hugCardFigure: document.getElementById("hug-card-figure"),
    hugCardImage: document.getElementById("hug-card-image"),
    hugCardMessage: document.getElementById("hug-card-message"),
    voicePlayer: document.getElementById("voice-player"),
    hugAudio: document.getElementById("hug-audio"),
    voicePlayBtn: document.getElementById("voice-play-btn"),
    voiceSeek: document.getElementById("voice-seek"),
    voiceCurrent: document.getElementById("voice-current"),
    voiceDuration: document.getElementById("voice-duration"),
    voiceUnavailable: document.getElementById("voice-unavailable"),
    hugCardLinkWrap: document.getElementById("hug-card-link-wrap"),
    hugCardLink: document.getElementById("hug-card-link"),
    hugCardLinkText: document.getElementById("hug-card-link-text"),
    hugDone: document.getElementById("hug-done"),
    vinylStage: document.getElementById("vinyl-stage"),
    vinylScene: document.getElementById("vinyl-scene"),
    vinylSceneDay: document.getElementById("vinyl-scene-day"),
    vinylSceneClose: document.getElementById("vinyl-scene-close"),
    vinylDropTrigger: document.getElementById("vinyl-drop-trigger"),
    vinylPeekDisc: document.getElementById("vinyl-peek-disc"),
    vinylPeekCover: document.getElementById("vinyl-peek-cover"),
    vinylPeekFallback: document.getElementById("vinyl-peek-fallback"),
    vinylSleeveCover: document.getElementById("vinyl-sleeve-cover"),
    vinylSleeveFallback: document.getElementById("vinyl-sleeve-fallback"),
    vinylSleeveFallbackTitle: document.getElementById("vinyl-sleeve-fallback-title"),
    vinylSleeveFallbackArtist: document.getElementById("vinyl-sleeve-fallback-artist"),
    vinylSceneHint: document.getElementById("vinyl-scene-hint"),
    vinylCard: document.getElementById("vinyl-card"),
    vinylScroll: document.querySelector(".vinyl-card__scroll"),
    vinylDayLabel: document.getElementById("vinyl-day-label"),
    vinylSpecialPill: document.getElementById("vinyl-special-pill"),
    vinylTypeBadge: document.getElementById("vinyl-type-badge"),
    vinylClose: document.getElementById("vinyl-close"),
    turntable: document.getElementById("turntable"),
    vinylDiscBtn: document.getElementById("vinyl-disc-btn"),
    vinylDisc: document.getElementById("vinyl-disc"),
    vinylCover: document.getElementById("vinyl-cover"),
    vinylCoverFallback: document.getElementById("vinyl-cover-fallback"),
    vinylTitle: document.getElementById("vinyl-title"),
    vinylArtist: document.getElementById("vinyl-artist"),
    vinylPlayer: document.getElementById("vinyl-player"),
    vinylAudio: document.getElementById("vinyl-audio"),
    vinylSeek: document.getElementById("vinyl-seek"),
    vinylCurrent: document.getElementById("vinyl-current"),
    vinylDuration: document.getElementById("vinyl-duration"),
    vinylPlayBtn: document.getElementById("vinyl-play-btn"),
    vinylUnavailable: document.getElementById("vinyl-unavailable"),
    vinylMessage: document.getElementById("vinyl-message"),
    vinylFragmentCard: document.getElementById("vinyl-fragment-card"),
    vinylFragmentTitle: document.getElementById("vinyl-fragment-title"),
    vinylFragmentSubtitle: document.getElementById("vinyl-fragment-subtitle"),
    vinylStamp: document.getElementById("vinyl-stamp"),
    vinylPiece1: document.getElementById("vinyl-piece-1"),
    vinylPiece2: document.getElementById("vinyl-piece-2"),
    vinylPiece3: document.getElementById("vinyl-piece-3"),
    vinylSlot1: document.getElementById("vinyl-slot-1"),
    vinylSlot2: document.getElementById("vinyl-slot-2"),
    vinylSlot3: document.getElementById("vinyl-slot-3"),
    vinylLinkWrap: document.getElementById("vinyl-link-wrap"),
    vinylLink: document.getElementById("vinyl-link"),
    vinylLinkText: document.getElementById("vinyl-link-text"),
    vinylDone: document.getElementById("vinyl-done"),
    jarStage: document.getElementById("jar-stage"),
    jarCard: document.getElementById("jar-card"),
    jarScroll: document.querySelector(".jar-card__scroll"),
    jarDayLabel: document.getElementById("jar-day-label"),
    jarSpecialPill: document.getElementById("jar-special-pill"),
    jarTypeBadge: document.getElementById("jar-type-badge"),
    jarClose: document.getElementById("jar-close"),
    jarTitle: document.getElementById("jar-title"),
    jarCounter: document.getElementById("jar-counter"),
    jarPips: document.getElementById("jar-pips"),
    jarFlyLayer: document.getElementById("jar-fly-layer"),
    jarTrigger: document.getElementById("jar-trigger"),
    jarInnerStars: document.getElementById("jar-inner-stars"),
    jarHint: document.getElementById("jar-hint"),
    jarNoteCard: document.getElementById("jar-note-card"),
    jarNoteIndex: document.getElementById("jar-note-index"),
    jarNoteText: document.getElementById("jar-note-text"),
    jarNextStar: document.getElementById("jar-next-star"),
    jarNav: document.getElementById("jar-nav"),
    jarPrevBtn: document.getElementById("jar-prev-btn"),
    jarNavPos: document.getElementById("jar-nav-pos"),
    jarNextBtn: document.getElementById("jar-next-btn"),
    jarFinalCard: document.getElementById("jar-final-card"),
    jarFinalMessage: document.getElementById("jar-final-message"),
    jarLinkWrap: document.getElementById("jar-link-wrap"),
    jarLink: document.getElementById("jar-link"),
    jarLinkText: document.getElementById("jar-link-text"),
    jarDone: document.getElementById("jar-done"),
    slotStage: document.getElementById("slot-stage"),
    slotCard: document.getElementById("slot-card"),
    slotScroll: document.querySelector(".slot-card__scroll"),
    slotConfetti: document.getElementById("slot-confetti"),
    slotDayLabel: document.getElementById("slot-day-label"),
    slotSpecialPill: document.getElementById("slot-special-pill"),
    slotTypeBadge: document.getElementById("slot-type-badge"),
    slotClose: document.getElementById("slot-close"),
    slotTitle: document.getElementById("slot-title"),
    slotMachine: document.getElementById("slot-machine"),
    slotMarqueeText: document.getElementById("slot-marquee-text"),
    slotStrip1: document.getElementById("slot-strip-1"),
    slotStrip2: document.getElementById("slot-strip-2"),
    slotStrip3: document.getElementById("slot-strip-3"),
    slotLever: document.getElementById("slot-lever"),
    slotStatus: document.getElementById("slot-status"),
    slotControls: document.getElementById("slot-controls"),
    slotPullBtn: document.getElementById("slot-pull-btn"),
    slotTicket: document.getElementById("slot-ticket"),
    slotPrizeTitle: document.getElementById("slot-prize-title"),
    slotMessage: document.getElementById("slot-message"),
    slotWhatsappWrap: document.getElementById("slot-whatsapp-wrap"),
    slotWhatsappBtn: document.getElementById("slot-whatsapp-btn"),
    slotLinkWrap: document.getElementById("slot-link-wrap"),
    slotLink: document.getElementById("slot-link"),
    slotLinkText: document.getElementById("slot-link-text"),
    slotDone: document.getElementById("slot-done"),
    gingerStage: document.getElementById("ginger-stage"),
    gingerCard: document.getElementById("ginger-card"),
    gingerScroll: document.querySelector(".ginger-card__scroll"),
    gingerDayLabel: document.getElementById("ginger-day-label"),
    gingerSpecialPill: document.getElementById("ginger-special-pill"),
    gingerTypeBadge: document.getElementById("ginger-type-badge"),
    gingerClose: document.getElementById("ginger-close"),
    gingerTitle: document.getElementById("ginger-title"),
    gingerProgress: document.getElementById("ginger-progress"),
    gingerScene: document.getElementById("ginger-scene"),
    gingerSparkles: document.getElementById("ginger-sparkles"),
    gingerLayerParedes: document.getElementById("ginger-layer-paredes"),
    gingerLayerTecho: document.getElementById("ginger-layer-techo"),
    gingerLayerPuerta: document.getElementById("ginger-layer-puerta"),
    gingerLayerDulces: document.getElementById("ginger-layer-dulces"),
    gingerLayerLuces: document.getElementById("ginger-layer-luces"),
    gingerDoorBtn: document.getElementById("ginger-door-btn"),
    gingerHint: document.getElementById("ginger-hint"),
    gingerPieces: document.getElementById("ginger-pieces"),
    gingerBtnParedes: document.getElementById("ginger-btn-paredes"),
    gingerBtnTecho: document.getElementById("ginger-btn-techo"),
    gingerBtnPuerta: document.getElementById("ginger-btn-puerta"),
    gingerBtnDulces: document.getElementById("ginger-btn-dulces"),
    gingerBtnLuces: document.getElementById("ginger-btn-luces"),
    gingerLetterCard: document.getElementById("ginger-letter-card"),
    gingerMessage: document.getElementById("ginger-message"),
    gingerLinkWrap: document.getElementById("ginger-link-wrap"),
    gingerLink: document.getElementById("ginger-link"),
    gingerLinkText: document.getElementById("ginger-link-text"),
    gingerDone: document.getElementById("ginger-done"),
    windowStage: document.getElementById("window-stage"),
    windowCard: document.getElementById("window-card"),
    windowScroll: document.querySelector(".window-card__scroll"),
    windowDayLabel: document.getElementById("window-day-label"),
    windowSpecialPill: document.getElementById("window-special-pill"),
    windowTypeBadge: document.getElementById("window-type-badge"),
    windowClose: document.getElementById("window-close"),
    windowProgressLabel: document.getElementById("window-progress-label"),
    windowProgressFill: document.getElementById("window-progress-fill"),
    frostWindow: document.getElementById("frost-window"),
    frostPane: document.getElementById("frost-pane"),
    windowTitle: document.getElementById("window-title"),
    windowMessage: document.getElementById("window-message"),
    frostCanvas: document.getElementById("frost-canvas"),
    windowOverlayHint: document.getElementById("window-overlay-hint"),
    windowLinkWrap: document.getElementById("window-link-wrap"),
    windowLink: document.getElementById("window-link"),
    windowLinkText: document.getElementById("window-link-text"),
    windowDone: document.getElementById("window-done"),
    snowmanStage: document.getElementById("snowman-stage"),
    snowmanCard: document.getElementById("snowman-card"),
    snowmanScroll: document.querySelector(".snowman-card__scroll"),
    snowmanConfetti: document.getElementById("snowman-confetti"),
    snowmanDayLabel: document.getElementById("snowman-day-label"),
    snowmanSpecialPill: document.getElementById("snowman-special-pill"),
    snowmanTypeBadge: document.getElementById("snowman-type-badge"),
    snowmanClose: document.getElementById("snowman-close"),
    snowmanTitle: document.getElementById("snowman-title"),
    snowmanProgress: document.getElementById("snowman-progress"),
    snowmanScene: document.getElementById("snowman-scene"),
    snowmanSparkles: document.getElementById("snowman-sparkles"),
    snowmanLayerBase: document.getElementById("snowman-layer-base"),
    snowmanLayerPecho: document.getElementById("snowman-layer-pecho"),
    snowmanLayerCabeza: document.getElementById("snowman-layer-cabeza"),
    snowmanLayerCara: document.getElementById("snowman-layer-cara"),
    snowmanLayerBufanda: document.getElementById("snowman-layer-bufanda"),
    snowmanLayerSombrero: document.getElementById("snowman-layer-sombrero"),
    snowmanLayerSombreroArms: document.getElementById("snowman-layer-sombrero-arms"),
    snowmanChestBtn: document.getElementById("snowman-chest-btn"),
    snowmanHint: document.getElementById("snowman-hint"),
    snowmanPieces: document.getElementById("snowman-pieces"),
    snowmanBtnBase: document.getElementById("snowman-btn-base"),
    snowmanBtnPecho: document.getElementById("snowman-btn-pecho"),
    snowmanBtnCabeza: document.getElementById("snowman-btn-cabeza"),
    snowmanBtnCara: document.getElementById("snowman-btn-cara"),
    snowmanBtnBufanda: document.getElementById("snowman-btn-bufanda"),
    snowmanBtnSombrero: document.getElementById("snowman-btn-sombrero"),
    snowmanTicket: document.getElementById("snowman-ticket"),
    snowmanPrizeTitle: document.getElementById("snowman-prize-title"),
    snowmanMessage: document.getElementById("snowman-message"),
    snowmanWhatsappWrap: document.getElementById("snowman-whatsapp-wrap"),
    snowmanWhatsappBtn: document.getElementById("snowman-whatsapp-btn"),
    snowmanLinkWrap: document.getElementById("snowman-link-wrap"),
    snowmanLink: document.getElementById("snowman-link"),
    snowmanLinkText: document.getElementById("snowman-link-text"),
    snowmanDone: document.getElementById("snowman-done"),
    clawStage: document.getElementById("claw-stage"),
    clawCard: document.getElementById("claw-card"),
    clawScroll: document.querySelector(".claw-card__scroll"),
    clawConfetti: document.getElementById("claw-confetti"),
    clawDayLabel: document.getElementById("claw-day-label"),
    clawSpecialPill: document.getElementById("claw-special-pill"),
    clawTypeBadge: document.getElementById("claw-type-badge"),
    clawClose: document.getElementById("claw-close"),
    clawTitle: document.getElementById("claw-title"),
    clawMachine: document.getElementById("claw-machine"),
    clawMarqueeText: document.getElementById("claw-marquee-text"),
    clawCabinet: document.getElementById("claw-cabinet"),
    clawTrolley: document.getElementById("claw-trolley"),
    clawCable: document.getElementById("claw-cable"),
    clawAimBeam: document.getElementById("claw-aim-beam"),
    clawHead: document.getElementById("claw-head"),
    clawHeldItem: document.getElementById("claw-held-item"),
    clawFallingCapsule: document.getElementById("claw-falling-capsule"),
    clawChute: document.getElementById("claw-chute"),
    clawPit: document.getElementById("claw-pit"),
    clawItem0: document.getElementById("claw-item-0"),
    clawItem1: document.getElementById("claw-item-1"),
    clawItem2: document.getElementById("claw-item-2"),
    clawItemGolden: document.getElementById("claw-item-golden"),
    clawItem4: document.getElementById("claw-item-4"),
    clawItem5: document.getElementById("claw-item-5"),
    clawStatus: document.getElementById("claw-status"),
    clawControls: document.getElementById("claw-controls"),
    clawLeftBtn: document.getElementById("claw-left-btn"),
    clawDropBtn: document.getElementById("claw-drop-btn"),
    clawRightBtn: document.getElementById("claw-right-btn"),
    clawCapsuleStage: document.getElementById("claw-capsule-stage"),
    clawRewardCard: document.getElementById("claw-reward-card"),
    clawPrizeTitle: document.getElementById("claw-prize-title"),
    clawMessage: document.getElementById("claw-message"),
    clawWhatsappWrap: document.getElementById("claw-whatsapp-wrap"),
    clawWhatsappBtn: document.getElementById("claw-whatsapp-btn"),
    clawLinkWrap: document.getElementById("claw-link-wrap"),
    clawLink: document.getElementById("claw-link"),
    clawLinkText: document.getElementById("claw-link-text"),
    clawDone: document.getElementById("claw-done"),
    colaStage: document.getElementById("cola-stage"),
    colaCard: document.getElementById("cola-card"),
    colaScroll: document.querySelector(".cola-card__scroll"),
    colaFlood: document.getElementById("cola-flood"),
    colaFloodBubbles: document.getElementById("cola-flood-bubbles"),
    colaDayLabel: document.getElementById("cola-day-label"),
    colaSpecialPill: document.getElementById("cola-special-pill"),
    colaTypeBadge: document.getElementById("cola-type-badge"),
    colaClose: document.getElementById("cola-close"),
    colaScene: document.getElementById("cola-scene"),
    colaTitle: document.getElementById("cola-title"),
    colaOops: document.getElementById("cola-oops"),
    colaJet: document.getElementById("cola-jet"),
    colaTrigger: document.getElementById("cola-trigger"),
    colaBottleWrap: document.getElementById("cola-bottle-wrap"),
    colaCap: document.getElementById("cola-cap"),
    colaHint: document.getElementById("cola-hint"),
    colaInvite: document.getElementById("cola-invite"),
    colaPrizeTitle: document.getElementById("cola-prize-title"),
    colaMessage: document.getElementById("cola-message"),
    colaWhatsappWrap: document.getElementById("cola-whatsapp-wrap"),
    colaWhatsappBtn: document.getElementById("cola-whatsapp-btn"),
    colaLinkWrap: document.getElementById("cola-link-wrap"),
    colaLink: document.getElementById("cola-link"),
    colaLinkText: document.getElementById("cola-link-text"),
    colaDone: document.getElementById("cola-done"),
    radioStage: document.getElementById("radio-stage"),
    radioScene: document.getElementById("radio-scene"),
    radioSceneDay: document.getElementById("radio-scene-day"),
    radioSceneClose: document.getElementById("radio-scene-close"),
    radioSceneTitle: document.getElementById("radio-scene-title"),
    radioHintClue: document.getElementById("radio-hint-clue"),
    radioBox: document.getElementById("radio-box"),
    radioDialScreen: document.getElementById("radio-dial-screen"),
    radioFreqReadout: document.getElementById("radio-freq-readout"),
    radioNeedle: document.getElementById("radio-needle"),
    radioSignalStatus: document.getElementById("radio-signal-status"),
    radioSlider: document.getElementById("radio-slider"),
    radioKnobLeft: document.getElementById("radio-knob-left"),
    radioKnobRight: document.getElementById("radio-knob-right"),
    radioVinylCard: document.getElementById("radio-vinyl-card"),
    radioScroll: document.querySelector(".radio-vinyl-card__scroll"),
    radioDayLabel: document.getElementById("radio-day-label"),
    radioSpecialPill: document.getElementById("radio-special-pill"),
    radioTypeBadge: document.getElementById("radio-type-badge"),
    radioClose: document.getElementById("radio-close"),
    radioTurntable: document.getElementById("radio-turntable"),
    radioDiscBtn: document.getElementById("radio-disc-btn"),
    radioDisc: document.getElementById("radio-disc"),
    radioVinylCover: document.getElementById("radio-vinyl-cover"),
    radioVinylFallback: document.getElementById("radio-vinyl-fallback"),
    radioVinylFallbackText: document.getElementById("radio-vinyl-fallback-text"),
    radioSongTitle: document.getElementById("radio-song-title"),
    radioSongArtist: document.getElementById("radio-song-artist"),
    radioPlayer: document.getElementById("radio-player"),
    radioAudio: document.getElementById("radio-audio"),
    radioSeek: document.getElementById("radio-seek"),
    radioCurrent: document.getElementById("radio-current"),
    radioDuration: document.getElementById("radio-duration"),
    radioPlayBtn: document.getElementById("radio-play-btn"),
    radioUnavailable: document.getElementById("radio-unavailable"),
    radioMessage: document.getElementById("radio-message"),
    radioFragmentBanner: document.getElementById("radio-fragment-banner"),
    radioFragmentTitle: document.getElementById("radio-fragment-title"),
    radioFragmentSubtitle: document.getElementById("radio-fragment-subtitle"),
    radioPiece1: document.getElementById("radio-piece-1"),
    radioPiece2: document.getElementById("radio-piece-2"),
    radioPiece3: document.getElementById("radio-piece-3"),
    radioSlot1: document.getElementById("radio-slot-1"),
    radioSlot2: document.getElementById("radio-slot-2"),
    radioSlot3: document.getElementById("radio-slot-3"),
    radioLinkWrap: document.getElementById("radio-link-wrap"),
    radioLink: document.getElementById("radio-link"),
    radioLinkText: document.getElementById("radio-link-text"),
    radioDone: document.getElementById("radio-done"),
    nailsStage: document.getElementById("nails-stage"),
    nailsCard: document.getElementById("nails-card"),
    nailsScroll: document.querySelector(".nails-card__scroll"),
    nailsConfetti: document.getElementById("nails-confetti"),
    nailsDayLabel: document.getElementById("nails-day-label"),
    nailsSpecialPill: document.getElementById("nails-special-pill"),
    nailsTypeBadge: document.getElementById("nails-type-badge"),
    nailsClose: document.getElementById("nails-close"),
    nailsTitle: document.getElementById("nails-title"),
    nailsActiveLabel: document.getElementById("nails-active-label"),
    nailsHandStage: document.getElementById("nails-hand-stage"),
    nailsStampBadge: document.getElementById("nails-stamp-badge"),
    nailsUvLamp: document.getElementById("nails-uv-lamp"),
    nail0: document.getElementById("nail-0"),
    nail1: document.getElementById("nail-1"),
    nail2: document.getElementById("nail-2"),
    nail3: document.getElementById("nail-3"),
    nail4: document.getElementById("nail-4"),
    nailsTools: document.getElementById("nails-tools"),
    nailsPaintAll: document.getElementById("nails-paint-all"),
    nailsColors: document.getElementById("nails-colors"),
    nailsGlitterBtn: document.getElementById("nails-glitter-btn"),
    nailsCharms: document.getElementById("nails-charms"),
    nailsClearCharm: document.getElementById("nails-clear-charm"),
    nailsCureBtn: document.getElementById("nails-cure-btn"),
    nailsRewardCard: document.getElementById("nails-reward-card"),
    nailsPrizeTitle: document.getElementById("nails-prize-title"),
    nailsMessage: document.getElementById("nails-message"),
    nailsWhatsappWrap: document.getElementById("nails-whatsapp-wrap"),
    nailsWhatsappBtn: document.getElementById("nails-whatsapp-btn"),
    nailsLinkWrap: document.getElementById("nails-link-wrap"),
    nailsLink: document.getElementById("nails-link"),
    nailsLinkText: document.getElementById("nails-link-text"),
    nailsDone: document.getElementById("nails-done")
  };

  /* ============================================================
     ESTADO
     ============================================================ */
  const daysByNumber = normalizeDaysMap(typeof DIAS !== "undefined" ? DIAS : []);
  const orderedDays = BENTO_ORDER
    .map((num) => daysByNumber.get(num))
    .filter(Boolean);
  const openedDays = loadOpenedDays();
  const vinylFragments = loadVinylFragments();
  const cardRefs = new Map();
  let toastTimeoutId = null;
  let lastFocusedTrigger = null;
  let envelopeTimers = [];
  let isEnvelopeOpening = false;
  let polaroidTimers = [];
  let isCameraSnapping = false;
  let hugTimers = [];
  let hugRafId = null;
  let hugProgress = 0;
  let hugIsHolding = false;
  let hugIsCompleted = false;
  let hugLastTickAt = 0;
  let isSeekingAudio = false;
  let isSeekingVinyl = false;
  let vinylTimers = [];
  let isVinylPlacing = false;
  let currentVinylItem = null;
  let jarTimers = [];
  let jarNotes = [];
  let jarFinalText = "";
  let jarDiscoveredCount = 0;
  let jarCurrentIndex = -1;
  let slotTimers = [];
  let slotSpinCount = 0;
  let isSlotSpinning = false;
  let isSlotWon = false;
  let slotCurrentSymbols = ["🍓", "💎", "⭐"];
  const gingerBuiltPieces = new Set();
  let gingerTimers = [];
  let isGingerDoorOpen = false;
  let activeGingerDrag = null;
  let frostGrid = null;
  let frostClearedCount = 0;
  let isFrostWiping = false;
  let isFrostCleared = false;
  let frostActivePointerId = null;
  let frostLastPt = null;
  let frostWidth = 0;
  let frostHeight = 0;
  let frostBrushRadius = 38;
  let frostRafResizeId = null;
  const snowmanBuiltPieces = new Set();
  let snowmanTimers = [];
  let isSnowmanTicketOpen = false;
  let activeSnowmanDrag = null;
  let clawTimers = [];
  let clawX = 26;
  let clawMoveDir = 0;
  let clawMoveRafId = null;
  let clawLastTickAt = 0;
  let isClawBusy = false;
  let isClawWon = false;
  let colaTimers = [];
  let isColaPopped = false;
  let colaSwipeStartY = null;
  let colaActivePointerId = null;
  let radioTimers = [];
  let isRadioLocked = false;
  let isSeekingRadioAudio = false;
  let currentRadioItem = null;
  let radioTargetFreq = 101.2;
  let nailsState = Array.from({ length: 5 }, () => ({ color: null, glitter: false, charm: "" }));
  let selectedNailIndex = 0;
  let lastNailColor = "#BE123C";
  let isNailsCuring = false;
  let isNailsCured = false;
  let nailsTimers = [];
  let starfieldController = { sync() {} };

  /* ============================================================
     UTILIDADES DE FECHAS Y TIEMPO (-07:00)
     ============================================================ */
  function normalizePolaroids(list) {
    if (!Array.isArray(list)) return [];
    return list.map((p, idx) => ({
      imagen: typeof (p.imagen || p.foto || p.src) === "string"
        ? String(p.imagen || p.foto || p.src).trim()
        : "",
      pie: typeof (p.pie || p.caption || p.titulo) === "string"
        ? String(p.pie || p.caption || p.titulo).trim()
        : `Recuerdo ${idx + 1}`,
      dedicatoria: typeof (p.dedicatoria || p.reverso || p.texto || p.mensaje) === "string"
        ? String(p.dedicatoria || p.reverso || p.texto || p.mensaje).trim()
        : ""
    }));
  }

  function normalizeDaysMap(source) {
    const rawList = Array.isArray(source) ? source : Object.values(source || {});
    const map = new Map();

    rawList.forEach((item) => {
      const dia = Number(item.dia);
      if (!Number.isInteger(dia) || dia < 1 || dia > 24) return;
      const rawFragment = Number(
        item.fragmentoVinilo !== undefined ? item.fragmentoVinilo : item.fragmento
      );
      const fragmentoVinilo =
        Number.isInteger(rawFragment) && rawFragment >= 1 && rawFragment <= 3
          ? rawFragment
          : null;
      const rawFreq = Number(item.frecuenciaObjetivo);
      const frecuenciaObjetivo =
        Number.isFinite(rawFreq) && rawFreq >= 88.0 && rawFreq <= 108.0
          ? Number(rawFreq.toFixed(1))
          : 101.2;
      map.set(dia, {
        dia,
        especial: Boolean(item.especial),
        titulo: item.titulo || `Día ${dia}`,
        cancion: typeof item.cancion === "string" ? item.cancion.trim() : "",
        artista: typeof item.artista === "string" ? item.artista.trim() : "",
        tipo: item.tipo || "Sorpresa",
        tipoVista: typeof item.tipoVista === "string" ? item.tipoVista.trim() : "",
        frecuenciaObjetivo,
        pistaFrecuencia: typeof item.pistaFrecuencia === "string" ? item.pistaFrecuencia.trim() : "",
        fragmentoVinilo,
        leyenda: typeof item.leyenda === "string" ? item.leyenda.trim() : "",
        polaroids: normalizePolaroids(item.polaroids || item.fotos),
        notas: Array.isArray(item.notas)
          ? item.notas.map((n) => String(n || "").trim()).filter(Boolean)
          : [],
        mensajeFinal: typeof item.mensajeFinal === "string" ? item.mensajeFinal.trim() : "",
        premioTitulo: typeof item.premioTitulo === "string" ? item.premioTitulo.trim() : "",
        whatsapp: typeof item.whatsapp === "string" ? item.whatsapp.trim() : "",
        textoWhatsapp: typeof item.textoWhatsapp === "string" ? item.textoWhatsapp.trim() : "",
        audio: typeof item.audio === "string" ? item.audio.trim() : "",
        mensaje: typeof item.mensaje === "string" ? item.mensaje : "",
        imagen: typeof item.imagen === "string" && item.imagen.trim()
          ? item.imagen.trim()
          : (typeof item.portada === "string" ? item.portada.trim() : ""),
        portada: typeof item.portada === "string" && item.portada.trim()
          ? item.portada.trim()
          : (typeof item.imagen === "string" ? item.imagen.trim() : ""),
        linkTexto: typeof item.linkTexto === "string" ? item.linkTexto.trim() : "",
        linkUrl: typeof item.linkUrl === "string" ? item.linkUrl.trim() : "",
        unlockAt: getUnlockTimestamp(dia)
      });
    });

    return map;
  }

  function getUnlockTimestamp(dayNumber) {
    const dd = String(dayNumber).padStart(2, "0");
    return new Date(
      `${ADVENT_YEAR}-${String(ADVENT_MONTH).padStart(2, "0")}-${dd}T${UNLOCK_HOUR}${TIMEZONE_SUFFIX}`
    ).getTime();
  }

  function getTodayAdventDay(nowMs) {
    const shifted = new Date(nowMs + TIMEZONE_OFFSET_MS);
    const year = shifted.getUTCFullYear();
    const month = shifted.getUTCMonth() + 1;
    const day = shifted.getUTCDate();

    if (year === ADVENT_YEAR && month === ADVENT_MONTH && day >= 1 && day <= 24) {
      return day;
    }
    return null;
  }

  // Formato compacto para casillas bento (ej. "3d 8h", "8h 30m", o "12m 05s" en la última hora)
  function formatCompactCountdown(diffMs) {
    const totalSeconds = Math.max(1, Math.ceil(diffMs / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }

  // Formato detallado en vivo para el pie discreto de la tarjeta
  function formatFullCountdown(diffMs) {
    const totalSeconds = Math.max(1, Math.ceil(diffMs / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  function isSafeUrl(url) {
    if (!url) return false;
    try {
      const parsed = new URL(url, window.location.href);
      return ["http:", "https:", "mailto:"].includes(parsed.protocol);
    } catch {
      return false;
    }
  }

  /* ============================================================
     PERSISTENCIA (localStorage)
     ============================================================ */
  function loadOpenedDays() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return new Set();
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(
        parsed
          .map(Number)
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 24)
      );
    } catch {
      return new Set();
    }
  }

  function saveOpenedDays() {
    try {
      const ordered = Array.from(openedDays).sort((a, b) => a - b);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ordered));
    } catch {
      // Ignorar si el navegador bloquea localStorage
    }
  }

  function loadVinylFragments() {
    try {
      const saved = window.localStorage.getItem(FRAGMENTS_STORAGE_KEY);
      if (!saved) return new Set();
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(
        parsed
          .map(Number)
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 3)
      );
    } catch {
      return new Set();
    }
  }

  function saveVinylFragments() {
    try {
      const ordered = Array.from(vinylFragments).sort((a, b) => a - b);
      window.localStorage.setItem(FRAGMENTS_STORAGE_KEY, JSON.stringify(ordered));
    } catch {
      // Ignorar si el navegador bloquea localStorage
    }
  }

  function collectVinylFragment(fragmentNum) {
    if (!Number.isInteger(fragmentNum) || fragmentNum < 1 || fragmentNum > 3) return;
    if (!vinylFragments.has(fragmentNum)) {
      vinylFragments.add(fragmentNum);
      saveVinylFragments();
    }
  }

  /* ============================================================
     CONSTRUCCIÓN Y ACTUALIZACIÓN DEL GRID BENTO
     ============================================================ */
  function buildCalendar() {
    const fragment = document.createDocumentFragment();

    orderedDays.forEach((item) => {
      const tile = document.createElement("button");
      tile.type = "button";
      const paperClass = PAPER_BY_DAY[item.dia] || "paper--solid-purple";
      tile.className = `bento-tile ${paperClass}`;
      tile.dataset.day = String(item.dia);

      if (item.dia === 1) tile.classList.add("bento-tile--day1");
      if (item.dia === 24) tile.classList.add("bento-tile--day24");
      if (item.especial) tile.classList.add("is-special");

      // Arriba a la izquierda: pastilla crema con el número del día
      const numPill = document.createElement("span");
      numPill.className = "bento-tile__num";
      numPill.textContent = String(item.dia);

      // Arriba a la derecha: contenedor de candado / check dorado / estrella de hoy
      const statusWrap = document.createElement("span");
      statusWrap.className = "bento-tile__status";

      const badge = document.createElement("span");
      badge.className = "bento-tile__badge";

      // Contador compacto discreto (solo visible cuando está bloqueada)
      const countdown = document.createElement("span");
      countdown.className = "bento-tile__countdown";
      countdown.hidden = true;

      if (item.dia === 24) {
        statusWrap.append(countdown, badge);
      } else {
        statusWrap.append(badge);
      }

      // Abajo a la derecha: ícono SVG navideño/mágico distinto
      const art = document.createElement("span");
      art.className = "bento-tile__art";
      art.setAttribute("aria-hidden", "true");
      art.innerHTML = DAY_ICONS[item.dia] || DAY_ICONS[8];

      tile.append(numPill, statusWrap, art);

      if (item.dia === 24) {
        const nochebuenaPill = document.createElement("span");
        nochebuenaPill.className = "bento-tile__nochebuena";
        nochebuenaPill.textContent = "Nochebuena";
        tile.appendChild(nochebuenaPill);
      } else {
        tile.appendChild(countdown);
      }

      tile.addEventListener("click", () => handleCardClick(item, tile));
      tile.addEventListener("animationend", (event) => {
        if (event.animationName === "cardShake") {
          tile.classList.remove("is-shaking");
        }
      });

      cardRefs.set(item.dia, {
        item,
        el: tile,
        badgeEl: badge,
        countdownEl: countdown,
        stateKey: ""
      });

      fragment.appendChild(tile);
    });

    dom.grid.innerHTML = "";
    dom.grid.appendChild(fragment);
  }

  function updateCalendar() {
    const nowMs = Date.now();
    const todayAdventDay = getTodayAdventDay(nowMs);
    let nextLockedDiff = null;
    let openedVisibleCount = 0;

    orderedDays.forEach((item) => {
      const ref = cardRefs.get(item.dia);
      if (!ref) return;

      const diffMs = item.unlockAt - nowMs;
      const isUnlocked = IS_TEST_MODE || MANUALLY_UNLOCKED_DAYS.has(item.dia) || diffMs <= 0;
      const isOpened = isUnlocked && openedDays.has(item.dia);
      const isToday = isUnlocked && todayAdventDay === item.dia;

      if (isOpened) {
        openedVisibleCount += 1;
      }

      if (!isUnlocked && (nextLockedDiff === null || diffMs < nextLockedDiff)) {
        nextLockedDiff = diffMs;
      }

      const stateKey = `${isUnlocked ? "U" : "L"}-${isOpened ? "O" : "N"}-${isToday ? "T" : "F"}`;

      if (ref.stateKey !== stateKey) {
        ref.stateKey = stateKey;
        renderTileState(ref, { isUnlocked, isOpened, isToday, diffMs });
      } else if (!isUnlocked && ref.countdownEl) {
        const compact = formatCompactCountdown(diffMs);
        if (ref.countdownEl.textContent !== compact) {
          ref.countdownEl.textContent = compact;
        }
      }
    });

    updateFooterProgress(openedVisibleCount, nextLockedDiff);
  }

  function renderTileState(ref, { isUnlocked, isOpened, isToday, diffMs }) {
    const { item, el, badgeEl, countdownEl } = ref;

    el.classList.toggle("is-locked", !isUnlocked);
    el.classList.toggle("is-unlocked", isUnlocked);
    el.classList.toggle("is-opened", isOpened);
    el.classList.toggle("is-today", isToday);

    if (!isUnlocked) {
      badgeEl.hidden = false;
      badgeEl.innerHTML = STATUS_ICONS.lock;
      countdownEl.hidden = false;
      countdownEl.textContent = formatCompactCountdown(diffMs);
      el.setAttribute(
        "aria-label",
        `Día ${item.dia}, bloqueado. Disponible el ${item.dia} de diciembre a las 6:00 AM.`
      );
    } else if (isOpened) {
      badgeEl.hidden = false;
      badgeEl.innerHTML = STATUS_ICONS.check;
      countdownEl.hidden = true;
      countdownEl.textContent = "";
      el.setAttribute(
        "aria-label",
        `Día ${item.dia}, ya abierto (${item.tipo}). Pulsa para volver a leer.`
      );
    } else if (isToday) {
      badgeEl.hidden = false;
      badgeEl.innerHTML = STATUS_ICONS.star;
      countdownEl.hidden = true;
      countdownEl.textContent = "";
      el.setAttribute("aria-label", `Día ${item.dia}, disponible hoy. Pulsa para abrir.`);
    } else {
      badgeEl.hidden = false;
      badgeEl.innerHTML = STATUS_ICONS.star;
      countdownEl.hidden = true;
      countdownEl.textContent = "";
      el.setAttribute("aria-label", `Día ${item.dia}, disponible para abrir.`);
    }
  }

  function updateFooterProgress(openedCount, nextLockedDiff) {
    const total = orderedDays.length || 24;
    if (dom.progressLabel) {
      dom.progressLabel.textContent = `${openedCount} de ${total} abiertos`;
    }
    if (dom.nextUnlockLabel) {
      if (IS_TEST_MODE) {
        dom.nextUnlockLabel.textContent = "Vista previa activa";
      } else if (nextLockedDiff !== null) {
        dom.nextUnlockLabel.textContent = `Próximo en ${formatFullCountdown(nextLockedDiff)}`;
      } else {
        dom.nextUnlockLabel.textContent = "¡Feliz Navidad! ✦";
      }
    }
  }

  /* ============================================================
     INTERACCIÓN CON CASILLAS, TOAST Y MODAL
     ============================================================ */
  function handleCardClick(item, tileEl) {
    const nowMs = Date.now();
    const diffMs = item.unlockAt - nowMs;
    const isUnlocked = IS_TEST_MODE || MANUALLY_UNLOCKED_DAYS.has(item.dia) || diffMs <= 0;

    if (!isUnlocked) {
      triggerCardShake(tileEl);
      soundEngine.playLockedTap();
      const sweetMessage =
        diffMs <= ONE_DAY_MS
          ? "Todavía no, vuelve a las 6:00 AM ✨"
          : `Todavía no, el día ${item.dia} se abre el ${item.dia} de dic a las 6:00 AM ✨`;
      showToast(sweetMessage);
      return;
    }

    const isFirstOpen = !openedDays.has(item.dia);
    if (isFirstOpen) {
      openedDays.add(item.dia);
      saveOpenedDays();
      updateCalendar();
    }

    soundEngine.playOpenChime();
    openModal(item, tileEl, isFirstOpen);
  }

  function triggerCardShake(tileEl) {
    tileEl.classList.remove("is-shaking");
    void tileEl.offsetWidth;
    tileEl.classList.add("is-shaking");
  }

  function showToast(message) {
    dom.toastMessage.textContent = message;
    dom.toast.classList.add("is-visible");

    if (toastTimeoutId !== null) {
      window.clearTimeout(toastTimeoutId);
    }

    toastTimeoutId = window.setTimeout(() => {
      dom.toast.classList.remove("is-visible");
      toastTimeoutId = null;
    }, 3200);
  }

  function isLetterType(item) {
    return typeof item.tipo === "string" && item.tipo.trim().toLowerCase() === "carta";
  }

  function clearEnvelopeTimers() {
    envelopeTimers.forEach((id) => window.clearTimeout(id));
    envelopeTimers = [];
  }

  function resetEnvelopeView() {
    clearEnvelopeTimers();
    isEnvelopeOpening = false;

    if (dom.envelopeTrigger) {
      dom.envelopeTrigger.classList.remove("is-opening");
    }
    if (dom.envelopeScene) {
      dom.envelopeScene.classList.remove("is-fading", "is-opening-hint");
      dom.envelopeScene.hidden = false;
    }
    if (dom.letterSheet) {
      dom.letterSheet.hidden = true;
    }
    if (dom.letterBurst) {
      dom.letterBurst.innerHTML = "";
    }
  }

  function spawnLetterBurst() {
    if (!dom.letterBurst || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const particles = [
      { glyph: "♥", color: "#FFEE55" },
      { glyph: "✦", color: "#FACC15" },
      { glyph: "♥", color: "#F7F3E9" },
      { glyph: "✧", color: "#FFEE55" }
    ];
    const count = 10;

    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("span");
      const spec = particles[i % particles.length];
      p.className = "letter-particle";
      p.textContent = spec.glyph;

      const angle = -Math.PI * 0.9 + (Math.PI * 0.8 * i) / (count - 1) + (Math.random() - 0.5) * 0.25;
      const dist = 70 + Math.random() * 110;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist - 20);
      const rot = Math.round((Math.random() - 0.5) * 90);
      const size = Math.round(12 + Math.random() * 9);
      const dur = Math.round(820 + Math.random() * 420);

      p.style.setProperty("--dx", `${dx}px`);
      p.style.setProperty("--dy", `${dy}px`);
      p.style.setProperty("--rot", `${rot}deg`);
      p.style.setProperty("--size", `${size}px`);
      p.style.setProperty("--dur", `${dur}ms`);
      p.style.setProperty("--p-color", spec.color);

      const cleanup = () => {
        if (p.parentNode) p.remove();
      };
      p.addEventListener("animationend", cleanup);
      envelopeTimers.push(window.setTimeout(cleanup, dur + 120));

      dom.letterBurst.appendChild(p);
    }
  }

  function handleEnvelopeOpen() {
    if (isEnvelopeOpening || !dom.envelopeTrigger || !dom.letterSheet) return;
    isEnvelopeOpening = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dom.envelopeTrigger.classList.add("is-opening");
    if (dom.envelopeScene) {
      dom.envelopeScene.classList.add("is-opening-hint");
    }

    spawnLetterBurst();
    soundEngine.playOpenChime();

    if (prefersReducedMotion) {
      if (dom.envelopeScene) dom.envelopeScene.hidden = true;
      dom.letterSheet.hidden = false;
      if (dom.letterScroll) dom.letterScroll.scrollTop = 0;
      dom.letterSheet.focus();
      return;
    }

    envelopeTimers.push(
      window.setTimeout(() => {
        if (dom.envelopeScene) {
          dom.envelopeScene.classList.add("is-fading");
        }
      }, 640)
    );

    envelopeTimers.push(
      window.setTimeout(() => {
        if (dom.envelopeScene) {
          dom.envelopeScene.hidden = true;
        }
        dom.letterSheet.hidden = false;
        if (dom.letterScroll) {
          dom.letterScroll.scrollTop = 0;
        }
        window.requestAnimationFrame(() => {
          dom.letterSheet.focus();
        });
      }, 860)
    );
  }

  function isPolaroidsView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "polaroids";
  }

  function clearPolaroidTimers() {
    polaroidTimers.forEach((id) => window.clearTimeout(id));
    polaroidTimers = [];
  }

  function resetPolaroidView() {
    clearPolaroidTimers();
    isCameraSnapping = false;

    if (dom.cameraTrigger) {
      dom.cameraTrigger.classList.remove("is-snapping");
    }
    if (dom.cameraFlash) {
      dom.cameraFlash.classList.remove("is-flashing");
    }
    if (dom.cameraScene) {
      dom.cameraScene.classList.remove("is-fading");
      dom.cameraScene.hidden = false;
    }
    if (dom.polaroidGallery) {
      dom.polaroidGallery.hidden = true;
    }
  }

  function buildPolaroidCards(polaroids) {
    if (!dom.polaroidGrid) return;
    dom.polaroidGrid.innerHTML = "";

    const total = polaroids.length;
    const fragment = document.createDocumentFragment();

    polaroids.forEach((p, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `${p.pie || `Foto ${idx + 1}`}. Pulsa para girar y leer la dedicatoria.`);

      const inner = document.createElement("span");
      inner.className = "polaroid-card__inner";

      // Frente de la Polaroid
      const front = document.createElement("span");
      front.className = "polaroid-card__face polaroid-card__face--front";

      const photoBox = document.createElement("span");
      photoBox.className = "polaroid-card__photo-box";

      const showPlaceholder = () => {
        photoBox.innerHTML = "";
        const ph = document.createElement("span");
        ph.className = "polaroid-card__placeholder";
        const icon = document.createElement("span");
        icon.className = "polaroid-card__placeholder-icon";
        icon.textContent = "✦";
        const txt = document.createElement("span");
        txt.textContent = `Foto ${idx + 1}`;
        ph.append(icon, txt);
        photoBox.appendChild(ph);
      };

      if (p.imagen) {
        const img = document.createElement("img");
        img.className = "polaroid-card__img";
        img.src = p.imagen;
        img.alt = p.pie || `Recuerdo ${idx + 1}`;
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", showPlaceholder);
        photoBox.appendChild(img);
        if (typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      } else {
        showPlaceholder();
      }

      const caption = document.createElement("span");
      caption.className = "polaroid-card__caption";
      caption.textContent = p.pie || `Recuerdo ${idx + 1}`;

      const hint = document.createElement("span");
      hint.className = "polaroid-card__hint";
      hint.textContent = "Toca para leer ↻";

      front.append(photoBox, caption, hint);

      // Reverso de la Polaroid (papel crema + dedicatoria)
      const back = document.createElement("span");
      back.className = "polaroid-card__face polaroid-card__face--back";

      const backTop = document.createElement("span");
      backTop.className = "polaroid-card__back-top";
      const star = document.createElement("span");
      star.className = "polaroid-card__gold-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = "✦";
      const numLabel = document.createElement("span");
      numLabel.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      backTop.append(star, numLabel);

      const dedication = document.createElement("span");
      dedication.className = "polaroid-card__dedication";
      dedication.textContent = p.dedicatoria || p.pie || "Un momento especial contigo.";

      const backHint = document.createElement("span");
      backHint.className = "polaroid-card__back-hint";
      backHint.textContent = "Toca para volver ↺";

      back.append(backTop, dedication, backHint);

      inner.append(front, back);
      card.appendChild(inner);

      card.addEventListener("click", () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", flipped ? "true" : "false");
        soundEngine.playOpenChime();
      });

      fragment.appendChild(card);
    });

    dom.polaroidGrid.appendChild(fragment);
  }

  function handleCameraSnap() {
    if (isCameraSnapping || !dom.cameraTrigger || !dom.polaroidGallery) return;
    isCameraSnapping = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    soundEngine.playShutterClick();

    if (prefersReducedMotion) {
      if (dom.cameraScene) dom.cameraScene.hidden = true;
      dom.polaroidGallery.hidden = false;
      if (dom.polaroidScroll) dom.polaroidScroll.scrollTop = 0;
      dom.polaroidGallery.focus();
      return;
    }

    dom.cameraTrigger.classList.remove("is-snapping");
    void dom.cameraTrigger.offsetWidth;
    dom.cameraTrigger.classList.add("is-snapping");

    if (dom.cameraFlash) {
      dom.cameraFlash.classList.remove("is-flashing");
      void dom.cameraFlash.offsetWidth;
      dom.cameraFlash.classList.add("is-flashing");
    }

    // Al pico del flash blanco (~135ms), cambiamos la cámara por la galería
    polaroidTimers.push(
      window.setTimeout(() => {
        if (dom.cameraScene) dom.cameraScene.hidden = true;
        dom.polaroidGallery.hidden = false;
        if (dom.polaroidScroll) dom.polaroidScroll.scrollTop = 0;
      }, 135)
    );

    polaroidTimers.push(
      window.setTimeout(() => {
        if (dom.cameraFlash) dom.cameraFlash.classList.remove("is-flashing");
        if (dom.cameraTrigger) dom.cameraTrigger.classList.remove("is-snapping");
        window.requestAnimationFrame(() => {
          dom.polaroidGallery.focus();
        });
      }, 440)
    );
  }

  /* ============================================================
     VISTA INTERACTIVA DE ABRAZO (3 SEGUNDOS) + NOTA DE VOZ
     ============================================================ */
  const HUG_DURATION_MS = 3000;
  const HUG_DECAY_MS = 450;
  const HUG_CIRCUMFERENCE = 2 * Math.PI * 94;
  const HUG_HINT_IDLE = "Mantén presionado 3 segundos para recibirlo 🤍";
  const HUG_HINT_HOLDING = "Abrazándote fuerte...";

  function isHugView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "abrazo";
  }

  function triggerVibrate(pattern) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignorar en navegadores sin soporte
      }
    }
  }

  function clearHugTimers() {
    hugTimers.forEach((id) => window.clearTimeout(id));
    hugTimers = [];
    if (hugRafId !== null) {
      window.cancelAnimationFrame(hugRafId);
      hugRafId = null;
    }
  }

  function renderHugProgress(value) {
    const clamped = Math.max(0, Math.min(1, value));
    if (dom.hugProgressCircle) {
      const offset = HUG_CIRCUMFERENCE * (1 - clamped);
      dom.hugProgressCircle.style.strokeDashoffset = offset.toFixed(2);
    }
    if (dom.hugTrigger) {
      dom.hugTrigger.style.setProperty("--hug-progress", clamped.toFixed(4));
    }
  }

  function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function setSeekVisual(pct) {
    if (!dom.voiceSeek) return;
    const clamped = Math.max(0, Math.min(100, pct));
    dom.voiceSeek.value = String(clamped);
    dom.voiceSeek.style.setProperty("--seek-pct", `${clamped.toFixed(2)}%`);
  }

  function stopVoiceAudio() {
    if (!dom.hugAudio) return;
    try {
      dom.hugAudio.pause();
      dom.hugAudio.currentTime = 0;
    } catch {
      // Ignorar en entornos sin audio real
    }
    if (dom.voicePlayer) dom.voicePlayer.classList.remove("is-playing");
    if (dom.voicePlayBtn) dom.voicePlayBtn.setAttribute("aria-label", "Reproducir nota de voz");
    if (dom.voiceCurrent) dom.voiceCurrent.textContent = "0:00";
    setSeekVisual(0);
  }

  function markAudioUnavailable() {
    if (dom.voicePlayer) dom.voicePlayer.classList.remove("is-playing");
    if (dom.voicePlayBtn) {
      dom.voicePlayBtn.disabled = true;
      dom.voicePlayBtn.setAttribute("aria-label", "Audio no disponible todavía");
    }
    if (dom.voiceSeek) dom.voiceSeek.disabled = true;
    if (dom.voiceUnavailable) dom.voiceUnavailable.hidden = false;
  }

  function setupVoicePlayer(audioSrc) {
    stopVoiceAudio();
    if (!dom.voicePlayer || !dom.hugAudio) return;

    if (!audioSrc) {
      dom.voicePlayer.hidden = true;
      dom.hugAudio.removeAttribute("src");
      return;
    }

    dom.voicePlayer.hidden = false;
    if (dom.voiceUnavailable) dom.voiceUnavailable.hidden = true;
    if (dom.voicePlayBtn) dom.voicePlayBtn.disabled = false;
    if (dom.voiceSeek) dom.voiceSeek.disabled = false;
    if (dom.voiceDuration) dom.voiceDuration.textContent = "--:--";

    dom.hugAudio.src = audioSrc;
    if (typeof dom.hugAudio.load === "function") {
      dom.hugAudio.load();
    }
  }

  function resetHugView() {
    clearHugTimers();
    stopVoiceAudio();
    hugProgress = 0;
    hugIsHolding = false;
    hugIsCompleted = false;
    hugLastTickAt = 0;
    renderHugProgress(0);

    if (dom.hugTrigger) dom.hugTrigger.classList.remove("is-holding");
    if (dom.hugHint) dom.hugHint.textContent = HUG_HINT_IDLE;
    if (dom.hugBloom) dom.hugBloom.classList.remove("is-blooming");
    if (dom.hugHearts) dom.hugHearts.innerHTML = "";
    if (dom.hugScene) {
      dom.hugScene.classList.remove("is-fading");
      dom.hugScene.hidden = false;
    }
    if (dom.hugCard) {
      dom.hugCard.hidden = true;
    }
  }

  function spawnHugHearts() {
    if (!dom.hugHearts || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const specs = [
      { glyph: "🤍", color: "#FFF1F2" },
      { glyph: "♥", color: "#FACC15" },
      { glyph: "✦", color: "#F472B6" },
      { glyph: "♥", color: "#FBCFE8" }
    ];
    const count = 14;

    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("span");
      const spec = specs[i % specs.length];
      p.className = "hug-particle";
      p.textContent = spec.glyph;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 75 + Math.random() * 115;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist - 35);
      const rot = Math.round((Math.random() - 0.5) * 70);
      const size = Math.round(13 + Math.random() * 10);
      const dur = Math.round(900 + Math.random() * 420);

      p.style.setProperty("--dx", `${dx}px`);
      p.style.setProperty("--dy", `${dy}px`);
      p.style.setProperty("--rot", `${rot}deg`);
      p.style.setProperty("--size", `${size}px`);
      p.style.setProperty("--dur", `${dur}ms`);
      p.style.setProperty("--p-color", spec.color);

      const cleanup = () => {
        if (p.parentNode) p.remove();
      };
      p.addEventListener("animationend", cleanup);
      hugTimers.push(window.setTimeout(cleanup, dur + 120));

      dom.hugHearts.appendChild(p);
    }
  }

  function completeHug() {
    if (hugIsCompleted) return;
    hugIsCompleted = true;
    hugIsHolding = false;
    hugProgress = 1;
    clearHugTimers();
    renderHugProgress(1);

    if (dom.hugTrigger) dom.hugTrigger.classList.remove("is-holding");
    triggerVibrate([45, 55, 90]);
    soundEngine.playOpenChime();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      if (dom.hugScene) dom.hugScene.hidden = true;
      if (dom.hugCard) {
        dom.hugCard.hidden = false;
        if (dom.hugCardScroll) dom.hugCardScroll.scrollTop = 0;
        dom.hugCard.focus();
      }
      return;
    }

    if (dom.hugBloom) {
      dom.hugBloom.classList.remove("is-blooming");
      void dom.hugBloom.offsetWidth;
      dom.hugBloom.classList.add("is-blooming");
    }
    spawnHugHearts();

    hugTimers.push(
      window.setTimeout(() => {
        if (dom.hugScene) dom.hugScene.classList.add("is-fading");
      }, 200)
    );

    hugTimers.push(
      window.setTimeout(() => {
        if (dom.hugScene) dom.hugScene.hidden = true;
        if (dom.hugCard) {
          dom.hugCard.hidden = false;
          if (dom.hugCardScroll) dom.hugCardScroll.scrollTop = 0;
          window.requestAnimationFrame(() => {
            dom.hugCard.focus();
          });
        }
      }, 520)
    );

    hugTimers.push(
      window.setTimeout(() => {
        if (dom.hugBloom) dom.hugBloom.classList.remove("is-blooming");
      }, 780)
    );
  }

  function stepHugFrame(now) {
    if (hugIsCompleted) {
      hugRafId = null;
      return;
    }

    const dt = hugLastTickAt ? Math.min(80, Math.max(0, now - hugLastTickAt)) : 16;
    hugLastTickAt = now;

    if (hugIsHolding) {
      hugProgress = Math.min(1, hugProgress + dt / HUG_DURATION_MS);
      renderHugProgress(hugProgress);
      if (hugProgress >= 1) {
        completeHug();
        return;
      }
      hugRafId = window.requestAnimationFrame(stepHugFrame);
      return;
    }

    if (hugProgress > 0) {
      hugProgress = Math.max(0, hugProgress - dt / HUG_DECAY_MS);
      renderHugProgress(hugProgress);
      if (hugProgress > 0) {
        hugRafId = window.requestAnimationFrame(stepHugFrame);
        return;
      }
    }

    hugRafId = null;
  }

  function startHugHold(event) {
    if (hugIsCompleted || hugIsHolding) return;
    if (event && event.type === "touchstart" && typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    if (event && event.type === "mousedown" && event.button !== 0) return;

    hugIsHolding = true;
    hugLastTickAt = performance.now();
    if (dom.hugTrigger) dom.hugTrigger.classList.add("is-holding");
    if (dom.hugHint) dom.hugHint.textContent = HUG_HINT_HOLDING;
    triggerVibrate(25);

    if (hugRafId === null) {
      hugRafId = window.requestAnimationFrame(stepHugFrame);
    }
  }

  function stopHugHold() {
    if (!hugIsHolding || hugIsCompleted) return;
    hugIsHolding = false;
    hugLastTickAt = performance.now();
    if (dom.hugTrigger) dom.hugTrigger.classList.remove("is-holding");
    if (dom.hugHint) dom.hugHint.textContent = HUG_HINT_IDLE;

    if (hugProgress > 0 && hugRafId === null) {
      hugRafId = window.requestAnimationFrame(stepHugFrame);
    }
  }

  function handleVoicePlayToggle() {
    if (!dom.hugAudio || !dom.voicePlayer || (dom.voicePlayBtn && dom.voicePlayBtn.disabled)) return;

    if (dom.hugAudio.paused) {
      // Pausar otros audios para escuchar la nota de voz con claridad
      soundEngine.stop();
      stopVinylAudio();
      const playPromise = dom.hugAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            dom.voicePlayer.classList.add("is-playing");
            if (dom.voicePlayBtn) dom.voicePlayBtn.setAttribute("aria-label", "Pausar nota de voz");
          })
          .catch((err) => {
            if (err && err.name === "AbortError") return;
            markAudioUnavailable();
          });
      } else {
        dom.voicePlayer.classList.add("is-playing");
        if (dom.voicePlayBtn) dom.voicePlayBtn.setAttribute("aria-label", "Pausar nota de voz");
      }
    } else {
      dom.hugAudio.pause();
      dom.voicePlayer.classList.remove("is-playing");
      if (dom.voicePlayBtn) dom.voicePlayBtn.setAttribute("aria-label", "Reproducir nota de voz");
    }
  }

  /* ============================================================
     VISTA INTERACTIVA DE VINILO / TOCADISCOS (tipoVista: "vinilo")
     ============================================================ */
  function isVinylView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "vinilo";
  }

  function clearVinylTimers() {
    vinylTimers.forEach((id) => window.clearTimeout(id));
    vinylTimers = [];
  }

  function setVinylSeekVisual(pct) {
    if (!dom.vinylSeek) return;
    const clamped = Math.max(0, Math.min(100, pct));
    dom.vinylSeek.value = String(clamped);
    dom.vinylSeek.style.setProperty("--seek-pct", `${clamped.toFixed(2)}%`);
  }

  function renderVinylFragmentBadge(fragmentNum) {
    if (!dom.vinylFragmentCard) return;
    if (!Number.isInteger(fragmentNum) || fragmentNum < 1 || fragmentNum > 3) {
      dom.vinylFragmentCard.hidden = true;
      return;
    }

    dom.vinylFragmentCard.hidden = false;
    const unlockedCount = vinylFragments.size;
    const remaining = Math.max(0, 3 - unlockedCount);

    if (fragmentNum === 1) {
      if (dom.vinylFragmentTitle) {
        dom.vinylFragmentTitle.textContent = `Fragmento encontrado (${unlockedCount} de 3)`;
      }
      if (dom.vinylFragmentSubtitle) {
        dom.vinylFragmentSubtitle.textContent =
          "Guárdalo bien... algo especial se está armando, pero todavía no es momento de saber qué es.";
      }
    } else if (fragmentNum === 2) {
      if (dom.vinylFragmentTitle) {
        dom.vinylFragmentTitle.textContent = "💿 ¡Fragmento 2 de 3 desbloqueado!";
      }
      if (dom.vinylFragmentSubtitle) {
        dom.vinylFragmentSubtitle.textContent =
          remaining === 0
            ? "¡Reuniste los 3 fragmentos! Prepárate para la sorpresa final ✨"
            : "Solo falta 1 para la sorpresa final";
      }
    } else {
      if (dom.vinylFragmentTitle) {
        dom.vinylFragmentTitle.textContent = `💿 ¡Fragmento ${fragmentNum} de 3 desbloqueado!`;
      }
      if (dom.vinylFragmentSubtitle) {
        dom.vinylFragmentSubtitle.textContent =
          remaining === 0
            ? "¡Reuniste los 3 fragmentos! Prepárate para la sorpresa final ✨"
            : remaining === 1
              ? "Solo falta 1 para la sorpresa final"
              : `Faltan ${remaining} para la sorpresa final`;
      }
    }

    const pieces = [dom.vinylPiece1, dom.vinylPiece2, dom.vinylPiece3];
    const slots = [dom.vinylSlot1, dom.vinylSlot2, dom.vinylSlot3];

    for (let i = 1; i <= 3; i += 1) {
      const isUnlocked = vinylFragments.has(i);
      const isCurrent = fragmentNum === i && isUnlocked;
      const pieceEl = pieces[i - 1];
      const slotEl = slots[i - 1];
      if (pieceEl) {
        pieceEl.classList.toggle("is-unlocked", isUnlocked);
        pieceEl.classList.toggle("is-current", isCurrent);
      }
      if (slotEl) {
        slotEl.classList.toggle("is-unlocked", isUnlocked);
        slotEl.classList.toggle("is-current", isCurrent);
      }
    }
  }

  function stopVinylAudio() {
    if (dom.vinylAudio) {
      try {
        dom.vinylAudio.pause();
        dom.vinylAudio.currentTime = 0;
      } catch {
        // Ignorar en entornos sin audio real
      }
    }
    if (dom.turntable) dom.turntable.classList.remove("is-playing");
    if (dom.vinylPlayer) dom.vinylPlayer.classList.remove("is-playing");
    if (dom.vinylPlayBtn) dom.vinylPlayBtn.setAttribute("aria-label", "Reproducir canción");
    if (dom.vinylDiscBtn) dom.vinylDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
    if (dom.vinylCurrent) dom.vinylCurrent.textContent = "0:00";
    setVinylSeekVisual(0);
    isSeekingVinyl = false;
  }

  function markVinylUnavailable() {
    if (dom.turntable) dom.turntable.classList.remove("is-playing");
    if (dom.vinylPlayer) dom.vinylPlayer.classList.remove("is-playing");
    if (dom.vinylPlayBtn) {
      dom.vinylPlayBtn.disabled = true;
      dom.vinylPlayBtn.setAttribute("aria-label", "Canción no disponible todavía");
    }
    if (dom.vinylDiscBtn) {
      dom.vinylDiscBtn.disabled = true;
      dom.vinylDiscBtn.setAttribute("aria-label", "Canción no disponible todavía");
    }
    if (dom.vinylSeek) dom.vinylSeek.disabled = true;
    if (dom.vinylUnavailable) dom.vinylUnavailable.hidden = false;
  }

  function setupVinylPlayer(audioSrc) {
    stopVinylAudio();
    if (!dom.vinylPlayer || !dom.vinylAudio) return;

    if (!audioSrc) {
      dom.vinylPlayer.hidden = true;
      dom.vinylAudio.removeAttribute("src");
      if (dom.vinylDiscBtn) dom.vinylDiscBtn.disabled = true;
      return;
    }

    dom.vinylPlayer.hidden = false;
    if (dom.vinylUnavailable) dom.vinylUnavailable.hidden = true;
    if (dom.vinylPlayBtn) dom.vinylPlayBtn.disabled = false;
    if (dom.vinylDiscBtn) dom.vinylDiscBtn.disabled = false;
    if (dom.vinylSeek) dom.vinylSeek.disabled = false;
    if (dom.vinylDuration) dom.vinylDuration.textContent = "--:--";

    dom.vinylAudio.src = audioSrc;
    if (typeof dom.vinylAudio.load === "function") {
      dom.vinylAudio.load();
    }
  }

  function resetVinylView() {
    clearVinylTimers();
    stopVinylAudio();
    isVinylPlacing = false;
    currentVinylItem = null;

    if (dom.vinylScene) {
      dom.vinylScene.classList.remove("is-placing", "is-fading");
      dom.vinylScene.hidden = false;
    }
    if (dom.vinylDropTrigger) {
      dom.vinylDropTrigger.disabled = false;
    }
    if (dom.vinylCard) {
      dom.vinylCard.hidden = true;
    }
  }

  function startVinylPlayback({ silentOnAutoplayBlock = false } = {}) {
    if (!dom.vinylAudio || !dom.vinylPlayer || (dom.vinylPlayBtn && dom.vinylPlayBtn.disabled)) return;
    if (!dom.vinylAudio.src) return;

    // Pausar otros audios para escuchar el vinilo sin empalmes
    soundEngine.stop();
    stopVoiceAudio();

    const playPromise = dom.vinylAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (dom.turntable) dom.turntable.classList.add("is-playing");
          dom.vinylPlayer.classList.add("is-playing");
          if (dom.vinylPlayBtn) dom.vinylPlayBtn.setAttribute("aria-label", "Pausar canción");
          if (dom.vinylDiscBtn) dom.vinylDiscBtn.setAttribute("aria-label", "Pausar vinilo");
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return;
          if (silentOnAutoplayBlock && err && err.name === "NotAllowedError") return;
          if (!silentOnAutoplayBlock) {
            markVinylUnavailable();
          }
        });
    } else {
      if (dom.turntable) dom.turntable.classList.add("is-playing");
      dom.vinylPlayer.classList.add("is-playing");
      if (dom.vinylPlayBtn) dom.vinylPlayBtn.setAttribute("aria-label", "Pausar canción");
      if (dom.vinylDiscBtn) dom.vinylDiscBtn.setAttribute("aria-label", "Pausar vinilo");
    }
  }

  function handleVinylPlayToggle() {
    if (!dom.vinylAudio || !dom.vinylPlayer || (dom.vinylPlayBtn && dom.vinylPlayBtn.disabled)) return;

    if (dom.vinylAudio.paused) {
      startVinylPlayback({ silentOnAutoplayBlock: false });
    } else {
      dom.vinylAudio.pause();
      if (dom.turntable) dom.turntable.classList.remove("is-playing");
      dom.vinylPlayer.classList.remove("is-playing");
      if (dom.vinylPlayBtn) dom.vinylPlayBtn.setAttribute("aria-label", "Reproducir canción");
      if (dom.vinylDiscBtn) dom.vinylDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
    }
  }

  function handleVinylDrop() {
    if (isVinylPlacing || !dom.vinylScene || !dom.vinylCard) return;
    isVinylPlacing = true;

    if (dom.vinylDropTrigger) {
      dom.vinylDropTrigger.disabled = true;
    }

    // Si este día otorga un fragmento de vinilo (1, 2 o 3), lo guardamos al colocar el disco
    if (currentVinylItem && currentVinylItem.fragmentoVinilo) {
      collectVinylFragment(currentVinylItem.fragmentoVinilo);
      renderVinylFragmentBadge(currentVinylItem.fragmentoVinilo);
    }

    triggerVibrate(25);
    soundEngine.playOpenChime();

    // Arrancamos la reproducción dentro del gesto del usuario para compatibilidad con iOS Safari
    if (currentVinylItem && currentVinylItem.audio) {
      startVinylPlayback({ silentOnAutoplayBlock: true });
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      dom.vinylScene.hidden = true;
      dom.vinylCard.hidden = false;
      if (dom.vinylScroll) dom.vinylScroll.scrollTop = 0;
      dom.vinylCard.focus();
      return;
    }

    dom.vinylScene.classList.add("is-placing");

    vinylTimers.push(
      window.setTimeout(() => {
        if (dom.vinylScene) dom.vinylScene.classList.add("is-fading");
      }, 560)
    );

    vinylTimers.push(
      window.setTimeout(() => {
        if (dom.vinylScene) dom.vinylScene.hidden = true;
        dom.vinylCard.hidden = false;
        if (dom.vinylScroll) dom.vinylScroll.scrollTop = 0;
        window.requestAnimationFrame(() => {
          dom.vinylCard.focus();
        });
      }, 740)
    );
  }

  function applyVinylCoverTarget(imgEl, fallbackEl, src, altText) {
    if (src && imgEl) {
      imgEl.hidden = false;
      if (fallbackEl) fallbackEl.hidden = true;
      imgEl.src = src;
      imgEl.alt = altText;
    } else {
      if (imgEl) {
        imgEl.removeAttribute("src");
        imgEl.alt = "";
        imgEl.hidden = true;
      }
      if (fallbackEl) fallbackEl.hidden = false;
    }
  }

  /* ============================================================
     VISTA INTERACTIVA "FRASCO DE ESTRELLAS" (tipoVista: "frasco")
     ============================================================ */
  function isJarView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "frasco";
  }

  function clearJarTimers() {
    jarTimers.forEach((id) => window.clearTimeout(id));
    jarTimers = [];
  }

  function buildJarPips(total) {
    if (!dom.jarPips) return;
    dom.jarPips.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < total; i += 1) {
      const pip = document.createElement("span");
      pip.className = "jar-pip";
      pip.textContent = "★";
      fragment.appendChild(pip);
    }
    dom.jarPips.appendChild(fragment);
  }

  function updateJarInnerStars(discoveredCount) {
    if (!dom.jarInnerStars || !dom.jarInnerStars.children) return;
    const items = Array.from(dom.jarInnerStars.children);
    items.forEach((el) => {
      const num = Number(el.getAttribute ? el.getAttribute("data-jar-star") : 0);
      if (Number.isInteger(num) && num >= 1) {
        el.classList.toggle("is-pulled", num <= discoveredCount);
      }
    });
  }

  function triggerJarShake() {
    if (!dom.jarTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.jarTrigger.classList.remove("is-shaking");
    void dom.jarTrigger.offsetWidth;
    dom.jarTrigger.classList.add("is-shaking");
    jarTimers.push(
      window.setTimeout(() => {
        if (dom.jarTrigger) dom.jarTrigger.classList.remove("is-shaking");
      }, 580)
    );
  }

  function spawnJarFlyingStars() {
    if (!dom.jarFlyLayer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const specs = [
      { glyph: "★", color: "#FEF08A", size: 28, dx: 0, dy: -136, rot: 36, dur: 940 },
      { glyph: "✦", color: "#FACC15", size: 16, dx: -36, dy: -108, rot: -48, dur: 820 },
      { glyph: "✧", color: "#E2E8F0", size: 15, dx: 38, dy: -112, rot: 54, dur: 860 },
      { glyph: "★", color: "#FACC15", size: 12, dx: 12, dy: -152, rot: -26, dur: 980 }
    ];

    specs.forEach((spec) => {
      const el = document.createElement("span");
      el.className = "jar-flying-star";
      el.textContent = spec.glyph;
      const jitterX = Math.round((Math.random() - 0.5) * 18);
      el.style.setProperty("--dx", `${spec.dx + jitterX}px`);
      el.style.setProperty("--dy", `${spec.dy}px`);
      el.style.setProperty("--rot", `${spec.rot}deg`);
      el.style.setProperty("--size", `${spec.size}px`);
      el.style.setProperty("--dur", `${spec.dur}ms`);
      el.style.setProperty("--p-color", spec.color);

      const cleanup = () => {
        if (el.parentNode) el.remove();
      };
      el.addEventListener("animationend", cleanup);
      jarTimers.push(window.setTimeout(cleanup, spec.dur + 120));
      dom.jarFlyLayer.appendChild(el);
    });
  }

  function animateJarNoteCard() {
    if (!dom.jarNoteCard || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.jarNoteCard.classList.remove("is-entering");
    void dom.jarNoteCard.offsetWidth;
    dom.jarNoteCard.classList.add("is-entering");
  }

  function renderJarState({ animateCard = false } = {}) {
    const total = jarNotes.length;
    const allDiscovered = total > 0 && jarDiscoveredCount >= total;

    if (dom.jarCounter) {
      dom.jarCounter.textContent = `${jarDiscoveredCount} de ${total} estrellas descubiertas`;
    }

    if (dom.jarPips && dom.jarPips.children) {
      Array.from(dom.jarPips.children).forEach((pip, idx) => {
        pip.classList.toggle("is-found", idx < jarDiscoveredCount);
        pip.classList.toggle("is-active", idx === jarCurrentIndex);
      });
    }

    updateJarInnerStars(jarDiscoveredCount);

    if (dom.jarHint) {
      if (jarDiscoveredCount === 0) {
        dom.jarHint.textContent = "Toca el frasco para sacar una estrella ✨";
        dom.jarHint.classList.remove("is-complete");
      } else if (!allDiscovered) {
        dom.jarHint.textContent = "Toca el frasco para sacar otra estrella ✨";
        dom.jarHint.classList.remove("is-complete");
      } else {
        dom.jarHint.textContent = "¡Descubriste todas las estrellas! ✨";
        dom.jarHint.classList.add("is-complete");
      }
    }

    if (dom.jarNoteCard) {
      if (jarCurrentIndex < 0 || total === 0) {
        dom.jarNoteCard.hidden = true;
      } else {
        dom.jarNoteCard.hidden = false;
        if (dom.jarNoteIndex) {
          dom.jarNoteIndex.textContent = `✦ Estrella ${jarCurrentIndex + 1} de ${total}`;
        }
        if (dom.jarNoteText) {
          dom.jarNoteText.textContent = jarNotes[jarCurrentIndex] || "";
        }
        if (animateCard) {
          animateJarNoteCard();
        }
      }
    }

    if (dom.jarNextStar) {
      dom.jarNextStar.hidden = allDiscovered || jarDiscoveredCount === 0;
    }

    if (dom.jarNav) {
      dom.jarNav.hidden = jarDiscoveredCount <= 1;
    }
    if (dom.jarNavPos && jarDiscoveredCount > 0) {
      dom.jarNavPos.textContent = `${jarCurrentIndex + 1} / ${jarDiscoveredCount}`;
    }
    if (dom.jarPrevBtn) {
      dom.jarPrevBtn.disabled = jarCurrentIndex <= 0;
    }
    if (dom.jarNextBtn) {
      dom.jarNextBtn.disabled = jarCurrentIndex >= jarDiscoveredCount - 1;
    }

    if (dom.jarFinalCard) {
      const showFinal = allDiscovered && Boolean(jarFinalText);
      dom.jarFinalCard.hidden = !showFinal;
      if (showFinal && dom.jarFinalMessage) {
        dom.jarFinalMessage.textContent = jarFinalText;
      }
    }

    if (dom.jarDone) {
      dom.jarDone.classList.toggle("is-highlighted", allDiscovered);
    }
  }

  function handleJarPull() {
    if (jarNotes.length === 0) return;

    triggerJarShake();
    spawnJarFlyingStars();
    soundEngine.playOpenChime();

    if (jarDiscoveredCount < jarNotes.length) {
      jarDiscoveredCount += 1;
      jarCurrentIndex = jarDiscoveredCount - 1;
      triggerVibrate(jarDiscoveredCount === jarNotes.length ? [35, 45, 75] : 20);
      renderJarState({ animateCard: true });
      return;
    }

    // Si ya descubrió todas, tocar el frasco vuelve a recorrerlas con brillo
    jarCurrentIndex = (jarCurrentIndex + 1) % jarNotes.length;
    triggerVibrate(15);
    renderJarState({ animateCard: true });
  }

  function handleJarPrev() {
    if (jarCurrentIndex <= 0) return;
    jarCurrentIndex -= 1;
    soundEngine.playOpenChime();
    renderJarState({ animateCard: true });
  }

  function handleJarNext() {
    if (jarCurrentIndex >= jarDiscoveredCount - 1) return;
    jarCurrentIndex += 1;
    soundEngine.playOpenChime();
    renderJarState({ animateCard: true });
  }

  function resetJarView() {
    clearJarTimers();
    jarNotes = [];
    jarFinalText = "";
    jarDiscoveredCount = 0;
    jarCurrentIndex = -1;

    if (dom.jarTrigger) dom.jarTrigger.classList.remove("is-shaking");
    if (dom.jarFlyLayer) dom.jarFlyLayer.innerHTML = "";
    if (dom.jarNoteCard) {
      dom.jarNoteCard.classList.remove("is-entering");
      dom.jarNoteCard.hidden = true;
    }
    if (dom.jarFinalCard) dom.jarFinalCard.hidden = true;
    if (dom.jarDone) dom.jarDone.classList.remove("is-highlighted");
    if (dom.jarHint) dom.jarHint.classList.remove("is-complete");
    updateJarInnerStars(0);
  }

  /* ============================================================
     VISTA INTERACTIVA "MÁQUINA TRAGAPERRAS" (tipoVista: "tragaperras")
     ============================================================ */
  const SLOT_SYMBOLS = ["🍓", "💎", "⭐", "🍀", "🍒", "❤️"];
  const SLOT_REEL_HEIGHT = 76;
  const SLOT_SCRIPT = [
    {
      reels: ["🍓", "💎", "⭐"],
      message: "Casi... ¡intenta otra vez! 😉",
      isJackpot: false
    },
    {
      reels: ["❤️", "❤️", "🍒"],
      message: "Uff, ¡por poquito! Un giro más, tú puedes 🎰",
      isJackpot: false
    },
    {
      reels: ["❤️", "❤️", "❤️"],
      message: "🎉 ¡JACKPOT! 🎉",
      isJackpot: true
    }
  ];

  function isSlotView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "tragaperras";
  }

  function clearSlotTimers() {
    slotTimers.forEach((id) => window.clearTimeout(id));
    slotTimers = [];
  }

  function buildWhatsAppUrl(phone, text) {
    if (!phone) return "";
    const cleanPhone = String(phone).replace(/[\s+\-()]/g, "");
    if (!cleanPhone) return "";
    const base = `https://wa.me/${encodeURIComponent(cleanPhone)}`;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
  }

  function getSlotStrips() {
    return [dom.slotStrip1, dom.slotStrip2, dom.slotStrip3];
  }

  function renderSlotStaticReels(symbols) {
    const strips = getSlotStrips();
    strips.forEach((strip, idx) => {
      if (!strip) return;
      strip.innerHTML = "";
      const cell = document.createElement("span");
      cell.className = "slot-symbol";
      cell.textContent = symbols[idx] || SLOT_SYMBOLS[idx % SLOT_SYMBOLS.length];
      strip.appendChild(cell);
      strip.style.transition = "none";
      strip.style.transform = "translateY(0px)";
    });
  }

  function animateSlotReel(stripEl, startSymbol, targetSymbol, totalSteps, durationMs) {
    if (!stripEl) return;
    stripEl.innerHTML = "";
    const fragment = document.createDocumentFragment();
    const sequence = [startSymbol];

    for (let i = 1; i < totalSteps; i += 1) {
      const prev = sequence[i - 1];
      let next = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
      if (next === prev) {
        next = SLOT_SYMBOLS[(SLOT_SYMBOLS.indexOf(prev) + 1) % SLOT_SYMBOLS.length];
      }
      sequence.push(next);
    }
    sequence.push(targetSymbol);

    sequence.forEach((sym) => {
      const cell = document.createElement("span");
      cell.className = "slot-symbol";
      cell.textContent = sym;
      fragment.appendChild(cell);
    });

    stripEl.appendChild(fragment);
    stripEl.style.transition = "none";
    stripEl.style.transform = "translateY(0px)";
    void stripEl.offsetWidth;

    const finalOffset = (sequence.length - 1) * SLOT_REEL_HEIGHT;
    stripEl.style.transition = `transform ${durationMs}ms cubic-bezier(0.14, 0.86, 0.24, 1)`;
    stripEl.style.transform = `translateY(-${finalOffset}px)`;
  }

  function spawnSlotConfetti() {
    if (!dom.slotConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.slotConfetti.innerHTML = "";
    const colors = ["#FACC15", "#D4AF37", "#FAF3E0", "#DC2626", "#7A121C", "#F5C542"];
    const count = 34;

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "slot-confetti-piece";
      const color = colors[i % colors.length];
      const leftPct = Math.round(4 + Math.random() * 92);
      const width = Math.round(6 + Math.random() * 6);
      const height = Math.round(9 + Math.random() * 9);
      const drift = Math.round((Math.random() - 0.5) * 110);
      const spin = Math.round((Math.random() < 0.5 ? -1 : 1) * (280 + Math.random() * 440));
      const dur = Math.round(1400 + Math.random() * 900);
      const delay = Math.round(Math.random() * 320);

      piece.style.setProperty("--x", `${leftPct}%`);
      piece.style.setProperty("--w", `${width}px`);
      piece.style.setProperty("--h", `${height}px`);
      piece.style.setProperty("--r", i % 3 === 0 ? "50%" : "2px");
      piece.style.setProperty("--c", color);
      piece.style.setProperty("--drift", `${drift}px`);
      piece.style.setProperty("--spin", `${spin}deg`);
      piece.style.setProperty("--dur", `${dur}ms`);
      piece.style.setProperty("--delay", `${delay}ms`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      slotTimers.push(window.setTimeout(cleanup, dur + delay + 160));
      dom.slotConfetti.appendChild(piece);
    }
  }

  function resetSlotView() {
    clearSlotTimers();
    slotSpinCount = 0;
    isSlotSpinning = false;
    isSlotWon = false;
    slotCurrentSymbols = ["🍓", "💎", "⭐"];

    renderSlotStaticReels(slotCurrentSymbols);

    if (dom.slotMachine) {
      dom.slotMachine.classList.remove("is-spinning", "is-jackpot");
    }
    if (dom.slotMarqueeText) {
      dom.slotMarqueeText.textContent = "✦ CASINO DEL AMOR ✦";
    }
    if (dom.slotLever) {
      dom.slotLever.classList.remove("is-pulling");
      dom.slotLever.disabled = false;
    }
    if (dom.slotStatus) {
      dom.slotStatus.classList.remove("is-jackpot");
      dom.slotStatus.textContent = "¡Prueba tu suerte! Jala la palanca 🎰";
    }
    if (dom.slotControls) {
      dom.slotControls.hidden = false;
    }
    if (dom.slotPullBtn) {
      dom.slotPullBtn.disabled = false;
      dom.slotPullBtn.textContent = "🎰 Jalar palanca";
    }
    if (dom.slotTicket) {
      dom.slotTicket.hidden = true;
    }
    if (dom.slotConfetti) {
      dom.slotConfetti.innerHTML = "";
    }
    if (dom.slotDone) {
      dom.slotDone.classList.remove("is-highlighted");
    }
  }

  function handleSlotPull() {
    if (isSlotSpinning || isSlotWon) return;
    isSlotSpinning = true;

    const outcome = SLOT_SCRIPT[Math.min(slotSpinCount, SLOT_SCRIPT.length - 1)];
    slotSpinCount += 1;

    if (dom.slotPullBtn) dom.slotPullBtn.disabled = true;
    if (dom.slotLever) {
      dom.slotLever.disabled = true;
      dom.slotLever.classList.remove("is-pulling");
      void dom.slotLever.offsetWidth;
      dom.slotLever.classList.add("is-pulling");
    }
    if (dom.slotMachine) dom.slotMachine.classList.add("is-spinning");
    if (dom.slotStatus) {
      dom.slotStatus.classList.remove("is-jackpot");
      dom.slotStatus.textContent = "Girando los rodillos... 🍀";
    }

    triggerVibrate(22);
    soundEngine.playOpenChime();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const strips = getSlotStrips();
    const durations = prefersReducedMotion ? [140, 180, 220] : [900, 1420, 1980];
    const stepCounts = [14, 19, 25];

    if (prefersReducedMotion) {
      renderSlotStaticReels(outcome.reels);
    } else {
      strips.forEach((strip, idx) => {
        animateSlotReel(
          strip,
          slotCurrentSymbols[idx] || SLOT_SYMBOLS[idx],
          outcome.reels[idx],
          stepCounts[idx],
          durations[idx]
        );
      });

      slotTimers.push(
        window.setTimeout(() => {
          triggerVibrate(12);
          soundEngine.playLockedTap();
        }, durations[0])
      );
      slotTimers.push(
        window.setTimeout(() => {
          triggerVibrate(12);
          soundEngine.playLockedTap();
        }, durations[1])
      );
    }

    slotTimers.push(
      window.setTimeout(() => {
        isSlotSpinning = false;
        slotCurrentSymbols = outcome.reels.slice();
        renderSlotStaticReels(slotCurrentSymbols);

        if (dom.slotMachine) dom.slotMachine.classList.remove("is-spinning");
        if (dom.slotLever) dom.slotLever.classList.remove("is-pulling");
        if (dom.slotStatus) dom.slotStatus.textContent = outcome.message;

        if (!outcome.isJackpot) {
          if (dom.slotPullBtn) dom.slotPullBtn.disabled = false;
          if (dom.slotLever) dom.slotLever.disabled = false;
          return;
        }

        // ¡JACKPOT en el Tiro 3!
        isSlotWon = true;
        if (dom.slotMachine) dom.slotMachine.classList.add("is-jackpot");
        if (dom.slotMarqueeText) dom.slotMarqueeText.textContent = "🎉 ¡JACKPOT! 🎉";
        if (dom.slotStatus) dom.slotStatus.classList.add("is-jackpot");
        if (dom.slotControls) dom.slotControls.hidden = true;
        if (dom.slotTicket) dom.slotTicket.hidden = false;
        if (dom.slotDone) dom.slotDone.classList.add("is-highlighted");

        spawnSlotConfetti();
        triggerVibrate([50, 50, 90, 50, 120]);
        soundEngine.playOpenChime();
      }, durations[2] + 40)
    );
  }

  /* ============================================================
     VISTA INTERACTIVA "CASITA DE JENGIBRE ARMABLE" (DRAG & DROP TÁCTIL)
     ============================================================ */
  const GINGER_PIECE_IDS = ["paredes", "techo", "puerta", "dulces", "luces"];
  const GINGER_MAGNET_PAD = 44;

  function isGingerView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "jengibre";
  }

  function clearGingerTimers() {
    gingerTimers.forEach((id) => window.clearTimeout(id));
    gingerTimers = [];
  }

  function getGingerPieceMap() {
    return {
      paredes: { layerEl: dom.gingerLayerParedes, btnEl: dom.gingerBtnParedes },
      techo: { layerEl: dom.gingerLayerTecho, btnEl: dom.gingerBtnTecho },
      puerta: { layerEl: dom.gingerLayerPuerta, btnEl: dom.gingerBtnPuerta },
      dulces: { layerEl: dom.gingerLayerDulces, btnEl: dom.gingerBtnDulces },
      luces: { layerEl: dom.gingerLayerLuces, btnEl: dom.gingerBtnLuces }
    };
  }

  function cleanupGingerDrag() {
    if (!activeGingerDrag) return;
    const drag = activeGingerDrag;
    activeGingerDrag = null;

    window.removeEventListener("pointermove", drag.onMove);
    window.removeEventListener("pointerup", drag.onUp);
    window.removeEventListener("pointercancel", drag.onUp);

    if (drag.btnEl) {
      drag.btnEl.classList.remove("is-dragging-source");
      if (typeof drag.btnEl.releasePointerCapture === "function") {
        try {
          drag.btnEl.releasePointerCapture(drag.pointerId);
        } catch {
          // Ignorar si ya fue liberado
        }
      }
    }
    if (drag.ghostEl && drag.ghostEl.parentNode) {
      drag.ghostEl.remove();
    }
    if (dom.gingerScene) {
      dom.gingerScene.classList.remove("is-drag-active", "is-drop-near");
    }
  }

  function isPointInGingerDropZone(clientX, clientY) {
    if (!dom.gingerScene || typeof dom.gingerScene.getBoundingClientRect !== "function") {
      return false;
    }
    const rect = dom.gingerScene.getBoundingClientRect();
    return (
      clientX >= rect.left - GINGER_MAGNET_PAD &&
      clientX <= rect.right + GINGER_MAGNET_PAD &&
      clientY >= rect.top - GINGER_MAGNET_PAD &&
      clientY <= rect.bottom + GINGER_MAGNET_PAD
    );
  }

  function spawnGingerSparkles(count = 10) {
    if (!dom.gingerSparkles || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const specs = [
      { glyph: "✦", color: "#FEF08A" },
      { glyph: "✧", color: "#FFF8F0" },
      { glyph: "♥", color: "#F4A261" },
      { glyph: "✦", color: "#E07A2F" }
    ];

    for (let i = 0; i < count; i += 1) {
      const sp = document.createElement("span");
      const spec = specs[i % specs.length];
      sp.className = "ginger-sparkle";
      sp.textContent = spec.glyph;

      const angle = -Math.PI * 0.9 + (Math.PI * 0.8 * i) / Math.max(1, count - 1) + (Math.random() - 0.5) * 0.25;
      const dist = 54 + Math.random() * 82;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist - 14);
      const rot = Math.round((Math.random() - 0.5) * 90);
      const size = Math.round(12 + Math.random() * 10);
      const dur = Math.round(780 + Math.random() * 380);

      sp.style.setProperty("--dx", `${dx}px`);
      sp.style.setProperty("--dy", `${dy}px`);
      sp.style.setProperty("--rot", `${rot}deg`);
      sp.style.setProperty("--size", `${size}px`);
      sp.style.setProperty("--dur", `${dur}ms`);
      sp.style.setProperty("--c", spec.color);

      const cleanup = () => {
        if (sp.parentNode) sp.remove();
      };
      sp.addEventListener("animationend", cleanup);
      gingerTimers.push(window.setTimeout(cleanup, dur + 120));
      dom.gingerSparkles.appendChild(sp);
    }
  }

  function renderGingerState() {
    const builtCount = gingerBuiltPieces.size;
    const total = GINGER_PIECE_IDS.length;
    const allBuilt = builtCount >= total;
    const pieceMap = getGingerPieceMap();
    const nextSuggestedId = GINGER_PIECE_IDS.find((id) => !gingerBuiltPieces.has(id)) || null;

    if (dom.gingerProgress) {
      dom.gingerProgress.textContent = `${builtCount} de ${total} piezas armadas`;
    }

    GINGER_PIECE_IDS.forEach((id) => {
      const entry = pieceMap[id];
      const isBuilt = gingerBuiltPieces.has(id);
      if (entry.layerEl) {
        entry.layerEl.classList.toggle("is-visible", isBuilt);
      }
      if (entry.btnEl) {
        entry.btnEl.hidden = isBuilt;
        entry.btnEl.classList.toggle("is-suggested", !isBuilt && id === nextSuggestedId);
      }
    });

    if (dom.gingerPieces) {
      dom.gingerPieces.hidden = allBuilt;
    }

    if (dom.gingerDoorBtn) {
      dom.gingerDoorBtn.hidden = !gingerBuiltPieces.has("puerta");
      if (allBuilt && !isGingerDoorOpen) {
        dom.gingerDoorBtn.setAttribute("aria-label", "¡Lista! Toca la puerta para entrar");
      } else if (isGingerDoorOpen) {
        dom.gingerDoorBtn.setAttribute("aria-label", "Puerta abierta");
      } else {
        dom.gingerDoorBtn.setAttribute("aria-label", "Completa las 5 piezas para abrir la puerta");
      }
    }

    if (dom.gingerScene) {
      dom.gingerScene.classList.toggle("has-lights", gingerBuiltPieces.has("luces") || allBuilt);
      dom.gingerScene.classList.toggle("is-ready", allBuilt);
      dom.gingerScene.classList.toggle("is-door-open", isGingerDoorOpen);
    }

    if (dom.gingerHint) {
      dom.gingerHint.classList.toggle("is-ready", allBuilt && !isGingerDoorOpen);
      dom.gingerHint.classList.toggle("is-opened", isGingerDoorOpen);

      if (isGingerDoorOpen) {
        dom.gingerHint.textContent = "¡Bienvenida a nuestra casita! 🏡💛";
      } else if (allBuilt) {
        dom.gingerHint.textContent = "¡Lista! Toca la puerta para entrar 🚪✨";
      } else if (builtCount === 0) {
        dom.gingerHint.textContent = "Arrastra las piezas hacia la casita para armarla 🍪";
      } else {
        const remaining = total - builtCount;
        dom.gingerHint.textContent = remaining === 1
          ? "¡Ya casi! Arrastra la última pieza 🍪"
          : `¡Qué bonita va quedando! Faltan ${remaining} piezas 🍪`;
      }
    }

    if (dom.gingerLetterCard) {
      dom.gingerLetterCard.hidden = !isGingerDoorOpen;
    }

    if (dom.gingerDone) {
      dom.gingerDone.classList.toggle("is-highlighted", isGingerDoorOpen);
    }
  }

  function placeGingerPiece(pieceId) {
    if (!GINGER_PIECE_IDS.includes(pieceId) || gingerBuiltPieces.has(pieceId)) return;
    gingerBuiltPieces.add(pieceId);

    const allBuilt = gingerBuiltPieces.size >= GINGER_PIECE_IDS.length;
    triggerVibrate(allBuilt ? [30, 40, 65] : 22);
    soundEngine.playOpenChime();
    renderGingerState();
    spawnGingerSparkles(allBuilt ? 12 : 7);
  }

  function startGingerDrag(pieceId, btnEl, event) {
    if (gingerBuiltPieces.has(pieceId) || activeGingerDrag) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    if (typeof event.preventDefault === "function") {
      event.preventDefault();
    }

    const rect = typeof btnEl.getBoundingClientRect === "function"
      ? btnEl.getBoundingClientRect()
      : { left: 0, top: 0, width: 108, height: 74 };
    const width = rect.width || 108;
    const height = rect.height || 74;
    const offsetX = width / 2;
    const offsetY = height / 2;
    const startX = typeof event.clientX === "number" ? event.clientX : rect.left + offsetX;
    const startY = typeof event.clientY === "number" ? event.clientY : rect.top + offsetY;
    const pointerId = event.pointerId !== undefined ? event.pointerId : 1;

    const ghostEl = document.createElement("div");
    ghostEl.className = "ginger-drag-ghost";
    ghostEl.innerHTML = btnEl.innerHTML;
    ghostEl.style.width = `${width}px`;
    ghostEl.style.height = `${height}px`;
    ghostEl.style.transform = `translate3d(${startX - offsetX}px, ${startY - offsetY}px, 0) scale(1.12) rotate(-3deg)`;
    document.body.appendChild(ghostEl);

    btnEl.classList.add("is-dragging-source");
    if (dom.gingerScene) {
      dom.gingerScene.classList.add("is-drag-active");
    }

    if (typeof btnEl.setPointerCapture === "function") {
      try {
        btnEl.setPointerCapture(pointerId);
      } catch {
        // Ignorar en entornos sin pointer capture
      }
    }

    let maxMoveDist = 0;

    const onMove = (ev) => {
      if (!activeGingerDrag) return;
      if (ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
      if (typeof ev.preventDefault === "function") ev.preventDefault();

      const cx = typeof ev.clientX === "number" ? ev.clientX : startX;
      const cy = typeof ev.clientY === "number" ? ev.clientY : startY;
      maxMoveDist = Math.max(maxMoveDist, Math.hypot(cx - startX, cy - startY));

      ghostEl.style.transform = `translate3d(${cx - offsetX}px, ${cy - offsetY}px, 0) scale(1.12) rotate(-3deg)`;

      const over = isPointInGingerDropZone(cx, cy);
      ghostEl.classList.toggle("is-over-target", over);
      if (dom.gingerScene) {
        dom.gingerScene.classList.toggle("is-drop-near", over);
      }
    };

    const onUp = (ev) => {
      if (!activeGingerDrag) return;
      if (ev.pointerId !== undefined && ev.pointerId !== pointerId) return;

      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      activeGingerDrag = null;

      if (typeof btnEl.releasePointerCapture === "function") {
        try {
          btnEl.releasePointerCapture(pointerId);
        } catch {
          // Ignorar
        }
      }

      if (dom.gingerScene) {
        dom.gingerScene.classList.remove("is-drag-active", "is-drop-near");
      }

      const cx = typeof ev.clientX === "number" ? ev.clientX : startX;
      const cy = typeof ev.clientY === "number" ? ev.clientY : startY;
      const droppedInside = ev.type !== "pointercancel" && isPointInGingerDropZone(cx, cy);

      if (droppedInside) {
        // Efecto imán: encaja hacia el centro de la casita y desaparece de la bandeja
        const sceneRect = dom.gingerScene && typeof dom.gingerScene.getBoundingClientRect === "function"
          ? dom.gingerScene.getBoundingClientRect()
          : { left: cx, top: cy, width: 0, height: 0 };
        const targetX = sceneRect.left + sceneRect.width / 2 - offsetX;
        const targetY = sceneRect.top + sceneRect.height / 2 - offsetY;

        ghostEl.style.transition = "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease";
        ghostEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(0.55) rotate(0deg)`;
        ghostEl.style.opacity = "0";
        btnEl.classList.remove("is-dragging-source");

        placeGingerPiece(pieceId);

        gingerTimers.push(
          window.setTimeout(() => {
            if (ghostEl.parentNode) ghostEl.remove();
          }, 240)
        );
        return;
      }

      // Soltada lejos de la casita: regresa suavemente a la bandeja
      const backRect = typeof btnEl.getBoundingClientRect === "function"
        ? btnEl.getBoundingClientRect()
        : rect;
      ghostEl.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease";
      ghostEl.style.transform = `translate3d(${backRect.left}px, ${backRect.top}px, 0) scale(1) rotate(0deg)`;
      ghostEl.style.opacity = "0.85";

      if (ev.type !== "pointercancel" && maxMoveDist < 8 && dom.gingerHint && gingerBuiltPieces.size < GINGER_PIECE_IDS.length) {
        dom.gingerHint.textContent = "Mantén y arrastra la pieza hasta la casita 🍪";
      }

      gingerTimers.push(
        window.setTimeout(() => {
          if (ghostEl.parentNode) ghostEl.remove();
          btnEl.classList.remove("is-dragging-source");
        }, 285)
      );
    };

    activeGingerDrag = { pieceId, btnEl, ghostEl, pointerId, onMove, onUp };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function handleGingerDoorOpen() {
    if (isGingerDoorOpen) return;
    if (gingerBuiltPieces.size < GINGER_PIECE_IDS.length) {
      triggerVibrate(15);
      showToast("Primero arrastra las 5 piezas a la casita 🍪");
      return;
    }

    isGingerDoorOpen = true;
    renderGingerState();
    spawnGingerSparkles(14);
    triggerVibrate([40, 50, 85]);
    soundEngine.playOpenChime();
  }

  function resetGingerView() {
    cleanupGingerDrag();
    clearGingerTimers();
    gingerBuiltPieces.clear();
    isGingerDoorOpen = false;
    if (dom.gingerSparkles) dom.gingerSparkles.innerHTML = "";
    renderGingerState();
  }

  /* ============================================================
     VISTA INTERACTIVA "VENTANA EMPAÑADA" (tipoVista: "ventana")
     ============================================================ */
  const FROST_GRID_COLS = 24;
  const FROST_GRID_ROWS = 28;
  const FROST_CLEAR_THRESHOLD = 0.55;

  function isWindowView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "ventana");
  }

  function drawFrostCornerCrystal(ctx, originX, originY, dirX, dirY, scale) {
    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(dirX * scale, dirY * scale);
    ctx.lineCap = "round";

    const mainBranches = [
      { angle: 0.22, len: 74, width: 1.45, alpha: 0.56 },
      { angle: 0.62, len: 88, width: 1.65, alpha: 0.62 },
      { angle: 1.04, len: 78, width: 1.45, alpha: 0.54 },
      { angle: 1.38, len: 62, width: 1.25, alpha: 0.44 }
    ];

    mainBranches.forEach((branch) => {
      const endX = Math.cos(branch.angle) * branch.len;
      const endY = Math.sin(branch.angle) * branch.len;

      ctx.strokeStyle = `rgba(248, 250, 252, ${branch.alpha})`;
      ctx.lineWidth = branch.width;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      for (let t = 0.28; t <= 0.86; t += 0.22) {
        const bx = endX * t;
        const by = endY * t;
        const twigLen = (1 - t * 0.45) * 20;

        [-0.56, 0.56].forEach((offset) => {
          const twigAngle = branch.angle + offset;
          ctx.strokeStyle = "rgba(186, 230, 253, 0.48)";
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(
            bx + Math.cos(twigAngle) * twigLen,
            by + Math.sin(twigAngle) * twigLen
          );
          ctx.stroke();
        });
      }
    });

    ctx.restore();
  }

  function paintFrostSurface(ctx, width, height) {
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    // 1. Capa base translúcida de vaho y escarcha fría
    const baseGrad = ctx.createLinearGradient(0, 0, width, height);
    baseGrad.addColorStop(0, "rgba(232, 244, 253, 0.96)");
    baseGrad.addColorStop(0.45, "rgba(206, 231, 249, 0.93)");
    baseGrad.addColorStop(1, "rgba(182, 217, 243, 0.96)");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Nubes suaves orgánicas de condensación
    const fogClouds = [
      { rx: 0.18, ry: 0.22, rr: 0.42, c: "rgba(255, 255, 255, 0.46)" },
      { rx: 0.82, ry: 0.2, rr: 0.38, c: "rgba(186, 230, 253, 0.36)" },
      { rx: 0.5, ry: 0.48, rr: 0.48, c: "rgba(240, 249, 255, 0.44)" },
      { rx: 0.24, ry: 0.78, rr: 0.42, c: "rgba(147, 197, 253, 0.32)" },
      { rx: 0.78, ry: 0.76, rr: 0.44, c: "rgba(255, 255, 255, 0.42)" },
      { rx: 0.45, ry: 0.14, rr: 0.34, c: "rgba(224, 242, 254, 0.36)" },
      { rx: 0.58, ry: 0.88, rr: 0.36, c: "rgba(248, 250, 252, 0.38)" }
    ];

    const minDim = Math.min(width, height);
    fogClouds.forEach((cloud) => {
      const cx = cloud.rx * width;
      const cy = cloud.ry * height;
      const r = cloud.rr * minDim;
      const g = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
      g.addColorStop(0, cloud.c);
      g.addColorStop(1, "rgba(224, 242, 254, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });

    // 3. Viñeta blanca escarchada en los bordes del marco
    const edgeGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      minDim * 0.22,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    edgeGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    edgeGrad.addColorStop(0.7, "rgba(224, 242, 254, 0.18)");
    edgeGrad.addColorStop(1, "rgba(248, 250, 252, 0.52)");
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, width, height);

    // 4. Cristales de hielo y helechos de escarcha en las 4 esquinas
    const crystalScale = Math.max(0.72, Math.min(1.15, minDim / 330));
    drawFrostCornerCrystal(ctx, 4, 4, 1, 1, crystalScale);
    drawFrostCornerCrystal(ctx, width - 4, 4, -1, 1, crystalScale);
    drawFrostCornerCrystal(ctx, 4, height - 4, 1, -1, crystalScale);
    drawFrostCornerCrystal(ctx, width - 4, height - 4, -1, -1, crystalScale);

    // 5. Microgotas y destellos sutiles de hielo sobre el cristal
    for (let i = 0; i < 42; i += 1) {
      const px = ((i * 73.13 + 17) % 100) / 100 * width;
      const py = ((i * 41.79 + 29) % 100) / 100 * height;
      const radius = 0.8 + (i % 4) * 0.55;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255, 255, 255, 0.58)" : "rgba(186, 230, 253, 0.48)";
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function updateWindowProgressUI(ratio) {
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    const visualPercent = isFrostCleared
      ? 100
      : Math.min(99, Math.round((clampedRatio / FROST_CLEAR_THRESHOLD) * 100));

    if (dom.windowProgressFill) {
      dom.windowProgressFill.style.width = `${visualPercent}%`;
    }
    if (dom.windowProgressLabel) {
      dom.windowProgressLabel.textContent = isFrostCleared
        ? "¡Cristal despejado! ✨"
        : `Escarcha limpia: ${visualPercent}%`;
    }
  }

  function initFrostCanvas() {
    if (!dom.frostCanvas) return;
    const ctx = dom.frostCanvas.getContext("2d");
    if (!ctx) return;

    const host = dom.frostPane || dom.frostCanvas;
    const rect = typeof host.getBoundingClientRect === "function"
      ? host.getBoundingClientRect()
      : { width: 320, height: 360 };

    const width = Math.max(240, Math.round(rect.width || 320));
    const height = Math.max(320, Math.round(rect.height || 360));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    frostWidth = width;
    frostHeight = height;
    frostBrushRadius = Math.max(32, Math.min(44, Math.round(Math.min(width, height) * 0.125)));

    dom.frostCanvas.width = Math.round(width * dpr);
    dom.frostCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    frostGrid = new Uint8Array(FROST_GRID_COLS * FROST_GRID_ROWS);
    frostClearedCount = 0;
    isFrostWiping = false;
    isFrostCleared = false;
    frostActivePointerId = null;
    frostLastPt = null;

    paintFrostSurface(ctx, width, height);

    if (dom.frostCanvas) dom.frostCanvas.classList.remove("is-cleared");
    if (dom.frostWindow) dom.frostWindow.classList.remove("is-cleared");
    if (dom.windowOverlayHint) dom.windowOverlayHint.classList.remove("is-hidden");
    if (dom.windowDone) dom.windowDone.classList.remove("is-highlighted");
    updateWindowProgressUI(0);
  }

  function completeFrostClear() {
    if (isFrostCleared) return;
    isFrostCleared = true;
    isFrostWiping = false;
    frostActivePointerId = null;
    frostLastPt = null;

    if (dom.windowOverlayHint) dom.windowOverlayHint.classList.add("is-hidden");
    if (dom.frostCanvas) dom.frostCanvas.classList.add("is-cleared");
    if (dom.frostWindow) dom.frostWindow.classList.add("is-cleared");
    if (dom.windowDone) dom.windowDone.classList.add("is-highlighted");
    updateWindowProgressUI(1);

    triggerVibrate([30, 45, 65]);
    soundEngine.playOpenChime();
  }

  function getFrostLocalPoint(event) {
    if (!dom.frostCanvas) return { x: 0, y: 0 };
    const rect = typeof dom.frostCanvas.getBoundingClientRect === "function"
      ? dom.frostCanvas.getBoundingClientRect()
      : { left: 0, top: 0, width: frostWidth || 320, height: frostHeight || 360 };

    const safeW = rect.width > 0 ? rect.width : (frostWidth || 320);
    const safeH = rect.height > 0 ? rect.height : (frostHeight || 360);
    const scaleX = (frostWidth || safeW) / safeW;
    const scaleY = (frostHeight || safeH) / safeH;

    const rawX = (event.clientX - rect.left) * scaleX;
    const rawY = (event.clientY - rect.top) * scaleY;
    return {
      x: Math.max(0, Math.min(frostWidth || safeW, rawX)),
      y: Math.max(0, Math.min(frostHeight || safeH, rawY))
    };
  }

  function wipeFrostAt(x, y) {
    if (!dom.frostCanvas || isFrostCleared) return;
    const ctx = dom.frostCanvas.getContext("2d");
    if (!ctx) return;

    const r = frostBrushRadius;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    const grad = ctx.createRadialGradient(x, y, r * 0.22, x, y, r);
    grad.addColorStop(0, "rgba(0, 0, 0, 1)");
    grad.addColorStop(0.58, "rgba(0, 0, 0, 0.92)");
    grad.addColorStop(0.85, "rgba(0, 0, 0, 0.45)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!frostGrid || !frostWidth || !frostHeight) return;

    const cellW = frostWidth / FROST_GRID_COLS;
    const cellH = frostHeight / FROST_GRID_ROWS;
    const hitRadius = r * 0.88;
    const hitRadiusSq = hitRadius * hitRadius;

    const minCol = Math.max(0, Math.floor((x - hitRadius) / cellW));
    const maxCol = Math.min(FROST_GRID_COLS - 1, Math.floor((x + hitRadius) / cellW));
    const minRow = Math.max(0, Math.floor((y - hitRadius) / cellH));
    const maxRow = Math.min(FROST_GRID_ROWS - 1, Math.floor((y + hitRadius) / cellH));

    for (let row = minRow; row <= maxRow; row += 1) {
      const cy = (row + 0.5) * cellH;
      const dy = cy - y;
      const dySq = dy * dy;
      const rowOffset = row * FROST_GRID_COLS;

      for (let col = minCol; col <= maxCol; col += 1) {
        const idx = rowOffset + col;
        if (frostGrid[idx]) continue;
        const cx = (col + 0.5) * cellW;
        const dx = cx - x;
        if (dx * dx + dySq <= hitRadiusSq) {
          frostGrid[idx] = 1;
          frostClearedCount += 1;
        }
      }
    }
  }

  function wipeFrostStroke(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(8, frostBrushRadius * 0.26);
    const steps = Math.max(1, Math.ceil(dist / step));

    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      wipeFrostAt(x0 + dx * t, y0 + dy * t);
    }

    const ratio = frostGrid && frostGrid.length > 0
      ? frostClearedCount / frostGrid.length
      : 0;
    if (ratio >= FROST_CLEAR_THRESHOLD) {
      completeFrostClear();
    } else {
      updateWindowProgressUI(ratio);
    }
  }

  function handleFrostPointerDown(event) {
    if (isFrostCleared || !dom.frostCanvas) return;
    if (typeof event.button === "number" && event.button > 0) return;

    event.preventDefault();
    if (dom.windowOverlayHint) {
      dom.windowOverlayHint.classList.add("is-hidden");
    }

    isFrostWiping = true;
    frostActivePointerId = event.pointerId !== undefined ? event.pointerId : 1;

    if (typeof dom.frostCanvas.setPointerCapture === "function" && event.pointerId !== undefined) {
      try {
        dom.frostCanvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignorar si no soporta capture
      }
    }

    const pt = getFrostLocalPoint(event);
    frostLastPt = pt;
    wipeFrostAt(pt.x, pt.y);

    const ratio = frostGrid && frostGrid.length > 0
      ? frostClearedCount / frostGrid.length
      : 0;
    if (ratio >= FROST_CLEAR_THRESHOLD) {
      completeFrostClear();
    } else {
      updateWindowProgressUI(ratio);
    }
  }

  function handleFrostPointerMove(event) {
    if (!isFrostWiping || isFrostCleared || !dom.frostCanvas) return;
    if (event.pointerId !== undefined && event.pointerId !== frostActivePointerId) return;

    event.preventDefault();
    const pt = getFrostLocalPoint(event);
    const from = frostLastPt || pt;
    wipeFrostStroke(from.x, from.y, pt.x, pt.y);
    frostLastPt = pt;
  }

  function handleFrostPointerUp(event) {
    if (!isFrostWiping) return;
    if (event && event.pointerId !== undefined && event.pointerId !== frostActivePointerId) return;

    if (
      dom.frostCanvas &&
      typeof dom.frostCanvas.releasePointerCapture === "function" &&
      event &&
      event.pointerId !== undefined
    ) {
      try {
        dom.frostCanvas.releasePointerCapture(event.pointerId);
      } catch {
        // Ignorar
      }
    }

    isFrostWiping = false;
    frostActivePointerId = null;
    frostLastPt = null;
  }

  function resetWindowView() {
    if (frostRafResizeId !== null) {
      window.cancelAnimationFrame(frostRafResizeId);
      frostRafResizeId = null;
    }
    isFrostWiping = false;
    isFrostCleared = false;
    frostActivePointerId = null;
    frostLastPt = null;
    frostClearedCount = 0;
    frostGrid = null;

    if (dom.frostCanvas) dom.frostCanvas.classList.remove("is-cleared");
    if (dom.frostWindow) dom.frostWindow.classList.remove("is-cleared");
    if (dom.windowOverlayHint) dom.windowOverlayHint.classList.remove("is-hidden");
    if (dom.windowDone) dom.windowDone.classList.remove("is-highlighted");
    if (dom.windowProgressFill) dom.windowProgressFill.style.width = "0%";
    if (dom.windowProgressLabel) dom.windowProgressLabel.textContent = "Escarcha limpia: 0%";
  }

  /* ============================================================
     VISTA INTERACTIVA "MUÑECO DE NIEVE ARMABLE" (tipoVista: "muneco")
     ============================================================ */
  const SNOWMAN_PIECE_IDS = ["base", "pecho", "cabeza", "cara", "bufanda", "sombrero"];

  function isSnowmanView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "muneco");
  }

  function clearSnowmanTimers() {
    snowmanTimers.forEach((id) => window.clearTimeout(id));
    snowmanTimers = [];
  }

  function cleanupSnowmanDrag() {
    if (!activeSnowmanDrag) return;
    window.removeEventListener("pointermove", activeSnowmanDrag.onMove);
    window.removeEventListener("pointerup", activeSnowmanDrag.onUp);
    window.removeEventListener("pointercancel", activeSnowmanDrag.onUp);
    if (activeSnowmanDrag.ghostEl && activeSnowmanDrag.ghostEl.parentNode) {
      activeSnowmanDrag.ghostEl.remove();
    }
    if (activeSnowmanDrag.btnEl) {
      activeSnowmanDrag.btnEl.classList.remove("is-dragging-source");
    }
    if (dom.snowmanScene) {
      dom.snowmanScene.classList.remove("is-drag-active", "is-drop-near");
    }
    activeSnowmanDrag = null;
  }

  function getSnowmanPieceConfig(pieceId) {
    switch (pieceId) {
      case "base":
        return { layers: [dom.snowmanLayerBase], btn: dom.snowmanBtnBase };
      case "pecho":
        return { layers: [dom.snowmanLayerPecho], btn: dom.snowmanBtnPecho };
      case "cabeza":
        return { layers: [dom.snowmanLayerCabeza], btn: dom.snowmanBtnCabeza };
      case "cara":
        return { layers: [dom.snowmanLayerCara], btn: dom.snowmanBtnCara };
      case "bufanda":
        return { layers: [dom.snowmanLayerBufanda], btn: dom.snowmanBtnBufanda };
      case "sombrero":
        return {
          layers: [dom.snowmanLayerSombrero, dom.snowmanLayerSombreroArms],
          btn: dom.snowmanBtnSombrero
        };
      default:
        return { layers: [], btn: null };
    }
  }

  function spawnSnowmanSparkles(count = 8) {
    if (!dom.snowmanSparkles || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const glyphs = ["✦", "❄", "★", "✧"];
    const colors = ["#FACC15", "#F8FAFC", "#7DD3FC", "#FEF08A"];

    for (let i = 0; i < count; i += 1) {
      const sp = document.createElement("span");
      sp.className = "snowman-sparkle";
      sp.textContent = glyphs[i % glyphs.length];

      const dx = Math.round((Math.random() - 0.5) * 190);
      const dy = Math.round(-25 - Math.random() * 115);
      const rot = Math.round((Math.random() - 0.5) * 160);
      const size = Math.round(11 + Math.random() * 10);
      const dur = Math.round(620 + Math.random() * 340);

      sp.style.setProperty("--dx", `${dx}px`);
      sp.style.setProperty("--dy", `${dy}px`);
      sp.style.setProperty("--rot", `${rot}deg`);
      sp.style.setProperty("--size", `${size}px`);
      sp.style.setProperty("--dur", `${dur}ms`);
      sp.style.setProperty("--sp-c", colors[i % colors.length]);

      const removeSp = () => {
        if (sp.parentNode) sp.remove();
      };
      sp.addEventListener("animationend", removeSp);
      snowmanTimers.push(window.setTimeout(removeSp, dur + 120));
      dom.snowmanSparkles.appendChild(sp);
    }
  }

  function spawnSnowmanConfetti(count = 28) {
    if (!dom.snowmanConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#FACC15", "#FEF08A", "#D97706", "#F8FAFC", "#DC2626", "#7DD3FC"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "snowman-confetti__piece";
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.setProperty("--c", colors[i % colors.length]);
      piece.style.setProperty("--w", `${6 + Math.round(Math.random() * 5)}px`);
      piece.style.setProperty("--h", `${9 + Math.round(Math.random() * 7)}px`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 120)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 720)}deg`);
      piece.style.setProperty("--dur", `${(1.5 + Math.random() * 1.1).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.35).toFixed(2)}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      snowmanTimers.push(window.setTimeout(cleanup, 3100));
      dom.snowmanConfetti.appendChild(piece);
    }
  }

  function renderSnowmanState() {
    const builtCount = snowmanBuiltPieces.size;
    const total = SNOWMAN_PIECE_IDS.length;
    const allReady = builtCount === total;
    const nextSuggestedId = SNOWMAN_PIECE_IDS.find((id) => !snowmanBuiltPieces.has(id)) || null;

    if (dom.snowmanProgress) {
      dom.snowmanProgress.textContent = allReady
        ? "¡Muñeco listo! ⛄✨"
        : `${builtCount} de ${total} piezas`;
    }

    SNOWMAN_PIECE_IDS.forEach((id) => {
      const isPlaced = snowmanBuiltPieces.has(id);
      const { layers, btn } = getSnowmanPieceConfig(id);
      layers.forEach((layer) => {
        if (layer) layer.classList.toggle("is-visible", isPlaced);
      });
      if (btn) {
        btn.hidden = isPlaced;
        btn.classList.toggle("is-suggested", !isPlaced && id === nextSuggestedId);
      }
    });

    if (dom.snowmanPieces) {
      dom.snowmanPieces.hidden = allReady;
    }

    if (dom.snowmanScene) {
      dom.snowmanScene.classList.toggle("is-ready", allReady);
      dom.snowmanScene.classList.toggle("is-ticket-open", isSnowmanTicketOpen);
    }

    if (dom.snowmanChestBtn) {
      dom.snowmanChestBtn.hidden = !allReady || isSnowmanTicketOpen;
    }

    if (dom.snowmanHint) {
      if (isSnowmanTicketOpen) {
        dom.snowmanHint.textContent = "¡Encontraste el boleto secreto! 🎫🍫";
        dom.snowmanHint.classList.add("is-ready");
      } else if (allReady) {
        dom.snowmanHint.textContent = "¡Listo! Algo brilla en su pecho... tócalo para ver qué es ✨";
        dom.snowmanHint.classList.add("is-ready");
      } else {
        dom.snowmanHint.textContent = "Arrastra cada pieza al paisaje nevado para armarlo ⛄";
        dom.snowmanHint.classList.remove("is-ready");
      }
    }

    if (dom.snowmanTicket) {
      dom.snowmanTicket.hidden = !isSnowmanTicketOpen;
    }

    if (dom.snowmanDone) {
      dom.snowmanDone.classList.toggle("is-highlighted", isSnowmanTicketOpen);
    }
  }

  function placeSnowmanPiece(pieceId) {
    if (isSnowmanTicketOpen || snowmanBuiltPieces.has(pieceId)) return;

    snowmanBuiltPieces.add(pieceId);
    renderSnowmanState();

    const allReady = snowmanBuiltPieces.size === SNOWMAN_PIECE_IDS.length;
    spawnSnowmanSparkles(allReady ? 14 : 8);

    if (allReady) {
      triggerVibrate([30, 40, 75]);
      soundEngine.playOpenChime();
    } else {
      triggerVibrate(18);
    }
  }

  function isPointInSnowmanDropZone(clientX, clientY) {
    if (!dom.snowmanScene || typeof dom.snowmanScene.getBoundingClientRect !== "function") {
      return true;
    }
    const rect = dom.snowmanScene.getBoundingClientRect();
    const pad = 44;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }

  function startSnowmanDrag(pieceId, btnEl, event) {
    if (isSnowmanTicketOpen || snowmanBuiltPieces.has(pieceId) || activeSnowmanDrag) return;
    if (typeof event.button === "number" && event.button > 0) return;

    event.preventDefault();

    const rect = typeof btnEl.getBoundingClientRect === "function"
      ? btnEl.getBoundingClientRect()
      : { left: 0, top: 0, width: 96, height: 74 };

    const startX = typeof event.clientX === "number" ? event.clientX : rect.left + rect.width / 2;
    const startY = typeof event.clientY === "number" ? event.clientY : rect.top + rect.height / 2;
    const offsetX = startX - rect.left;
    const offsetY = startY - rect.top;
    const pointerId = event.pointerId !== undefined ? event.pointerId : 1;

    if (typeof btnEl.setPointerCapture === "function") {
      try {
        btnEl.setPointerCapture(pointerId);
      } catch {
        // Ignorar si no soporta capture
      }
    }

    const ghostEl = document.createElement("div");
    ghostEl.className = "snowman-drag-ghost";
    ghostEl.innerHTML = btnEl.innerHTML;
    ghostEl.style.width = `${Math.max(82, Math.round(rect.width))}px`;
    ghostEl.style.height = `${Math.max(66, Math.round(rect.height))}px`;
    ghostEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(1.1) rotate(-3deg)`;
    document.body.appendChild(ghostEl);

    btnEl.classList.add("is-dragging-source");
    if (dom.snowmanScene) dom.snowmanScene.classList.add("is-drag-active");
    triggerVibrate(12);

    let maxMoveDist = 0;

    const onMove = (ev) => {
      if (!activeSnowmanDrag) return;
      if (ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
      ev.preventDefault();

      const cx = typeof ev.clientX === "number" ? ev.clientX : startX;
      const cy = typeof ev.clientY === "number" ? ev.clientY : startY;
      maxMoveDist = Math.max(maxMoveDist, Math.hypot(cx - startX, cy - startY));

      ghostEl.style.transform = `translate3d(${cx - offsetX}px, ${cy - offsetY}px, 0) scale(1.12) rotate(-3deg)`;

      const over = isPointInSnowmanDropZone(cx, cy);
      ghostEl.classList.toggle("is-over-target", over);
      if (dom.snowmanScene) {
        dom.snowmanScene.classList.toggle("is-drop-near", over);
      }
    };

    const onUp = (ev) => {
      if (!activeSnowmanDrag) return;
      if (ev.pointerId !== undefined && ev.pointerId !== pointerId) return;

      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      activeSnowmanDrag = null;

      if (typeof btnEl.releasePointerCapture === "function") {
        try {
          btnEl.releasePointerCapture(pointerId);
        } catch {
          // Ignorar
        }
      }

      if (dom.snowmanScene) {
        dom.snowmanScene.classList.remove("is-drag-active", "is-drop-near");
      }

      const cx = typeof ev.clientX === "number" ? ev.clientX : startX;
      const cy = typeof ev.clientY === "number" ? ev.clientY : startY;
      const droppedInside = ev.type !== "pointercancel" && isPointInSnowmanDropZone(cx, cy);

      if (droppedInside) {
        const sceneRect = dom.snowmanScene && typeof dom.snowmanScene.getBoundingClientRect === "function"
          ? dom.snowmanScene.getBoundingClientRect()
          : { left: cx, top: cy, width: 0, height: 0 };
        const targetX = sceneRect.left + sceneRect.width / 2 - offsetX;
        const targetY = sceneRect.top + sceneRect.height / 2 - offsetY;

        ghostEl.style.transition = "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease";
        ghostEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(0.55) rotate(0deg)`;
        ghostEl.style.opacity = "0";
        btnEl.classList.remove("is-dragging-source");

        placeSnowmanPiece(pieceId);

        snowmanTimers.push(
          window.setTimeout(() => {
            if (ghostEl.parentNode) ghostEl.remove();
          }, 240)
        );
        return;
      }

      const backRect = typeof btnEl.getBoundingClientRect === "function"
        ? btnEl.getBoundingClientRect()
        : rect;
      ghostEl.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease";
      ghostEl.style.transform = `translate3d(${backRect.left}px, ${backRect.top}px, 0) scale(1) rotate(0deg)`;
      ghostEl.style.opacity = "0.85";

      if (ev.type !== "pointercancel" && maxMoveDist < 8 && dom.snowmanHint && snowmanBuiltPieces.size < SNOWMAN_PIECE_IDS.length) {
        dom.snowmanHint.textContent = "Mantén y arrastra la pieza hasta el muñeco de nieve ⛄";
      }

      snowmanTimers.push(
        window.setTimeout(() => {
          if (ghostEl.parentNode) ghostEl.remove();
          btnEl.classList.remove("is-dragging-source");
        }, 285)
      );
    };

    activeSnowmanDrag = { pieceId, btnEl, ghostEl, pointerId, onMove, onUp };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function handleSnowmanChestOpen() {
    if (isSnowmanTicketOpen) return;
    if (snowmanBuiltPieces.size < SNOWMAN_PIECE_IDS.length) {
      triggerVibrate(15);
      showToast("Primero arrastra las 6 piezas para armar el muñeco ⛄");
      return;
    }

    isSnowmanTicketOpen = true;
    renderSnowmanState();
    spawnSnowmanSparkles(14);
    spawnSnowmanConfetti(28);
    triggerVibrate([40, 50, 85]);
    soundEngine.playOpenChime();

    if (dom.snowmanTicket && typeof dom.snowmanTicket.scrollIntoView === "function") {
      snowmanTimers.push(
        window.setTimeout(() => {
          try {
            dom.snowmanTicket.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } catch {
            // Ignorar
          }
        }, 120)
      );
    }
  }

  function resetSnowmanView() {
    cleanupSnowmanDrag();
    clearSnowmanTimers();
    snowmanBuiltPieces.clear();
    isSnowmanTicketOpen = false;
    if (dom.snowmanSparkles) dom.snowmanSparkles.innerHTML = "";
    if (dom.snowmanConfetti) dom.snowmanConfetti.innerHTML = "";
    renderSnowmanState();
  }

  /* ============================================================
     VISTA INTERACTIVA "MÁQUINA DE GARRA" (CLAW MACHINE, tipoVista: "garra")
     ============================================================ */
  const CLAW_MIN_X = 24;
  const CLAW_MAX_X = 87;
  const CLAW_CHUTE_X = 13.5;
  const CLAW_START_X = 26;
  const CLAW_SPEED_PCT_PER_SEC = 42;
  const CLAW_CABLE_REST_PX = 24;
  const CLAW_CABLE_DROP_FRONT_PX = 160;
  const CLAW_CABLE_DROP_BACK_PX = 142;

  const CLAW_PRIZES = [
    {
      domKey: "clawItem0",
      key: "bear",
      x: 33,
      row: "back",
      golden: false,
      label: "ese osito 🧸",
      html: '<span class="claw-plush-orb claw-plush-orb--pink">🧸</span>'
    },
    {
      domKey: "clawItem1",
      key: "pink-cap",
      x: 43,
      row: "front",
      golden: false,
      label: "esa cápsula rosa 💖",
      html: '<span class="claw-gacha-mini claw-gacha-mini--pink">💖</span>'
    },
    {
      domKey: "clawItem2",
      key: "star",
      x: 53,
      row: "back",
      golden: false,
      label: "esa estrellita 🌟",
      html: '<span class="claw-plush-orb claw-plush-orb--cyan">🌟</span>'
    },
    {
      domKey: "clawItemGolden",
      key: "golden",
      x: 65,
      row: "front",
      golden: true,
      label: "la cápsula dorada",
      html: '<span class="claw-gacha-mini claw-gacha-mini--gold">★</span>'
    },
    {
      domKey: "clawItem4",
      key: "bunny",
      x: 76,
      row: "back",
      golden: false,
      label: "ese conejito 🐰",
      html: '<span class="claw-plush-orb claw-plush-orb--lav">🐰</span>'
    },
    {
      domKey: "clawItem5",
      key: "cyan-cap",
      x: 85,
      row: "front",
      golden: false,
      label: "esa cápsula pastel 🎀",
      html: '<span class="claw-gacha-mini claw-gacha-mini--cyan">🎀</span>'
    }
  ];

  function isClawView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "garra");
  }

  function clearClawTimers() {
    clawTimers.forEach((id) => window.clearTimeout(id));
    clawTimers = [];
  }

  function setClawPosition(nextX) {
    clawX = Math.max(CLAW_MIN_X, Math.min(CLAW_MAX_X, nextX));
    if (dom.clawTrolley) {
      dom.clawTrolley.style.left = `${clawX.toFixed(2)}%`;
    }
  }

  function syncClawButtonsDisabled() {
    const locked = isClawBusy || isClawWon;
    if (dom.clawLeftBtn) dom.clawLeftBtn.disabled = locked;
    if (dom.clawRightBtn) dom.clawRightBtn.disabled = locked;
    if (dom.clawDropBtn) dom.clawDropBtn.disabled = locked;
  }

  function stopClawMove() {
    clawMoveDir = 0;
    if (clawMoveRafId !== null) {
      window.cancelAnimationFrame(clawMoveRafId);
      clawMoveRafId = null;
    }
    if (dom.clawLeftBtn) dom.clawLeftBtn.classList.remove("is-pressed");
    if (dom.clawRightBtn) dom.clawRightBtn.classList.remove("is-pressed");
  }

  function tickClawMove(now) {
    if (clawMoveDir === 0 || isClawBusy || isClawWon) {
      clawMoveRafId = null;
      return;
    }
    const dt = Math.min(0.06, Math.max(0.004, (now - clawLastTickAt) / 1000));
    clawLastTickAt = now;
    setClawPosition(clawX + clawMoveDir * CLAW_SPEED_PCT_PER_SEC * dt);
    clawMoveRafId = window.requestAnimationFrame(tickClawMove);
  }

  function startClawMove(dir, event) {
    if (isClawBusy || isClawWon) return;
    if (event && typeof event.button === "number" && event.button > 0) return;
    if (event && typeof event.preventDefault === "function") event.preventDefault();

    if (dom.clawTrolley) dom.clawTrolley.classList.remove("is-gliding");
    clawMoveDir = dir;
    if (dom.clawLeftBtn) dom.clawLeftBtn.classList.toggle("is-pressed", dir < 0);
    if (dom.clawRightBtn) dom.clawRightBtn.classList.toggle("is-pressed", dir > 0);

    // Pequeño paso inmediato para que un toque corto también mueva con precisión
    setClawPosition(clawX + dir * 3.5);
    clawLastTickAt = performance.now();

    if (clawMoveRafId === null) {
      clawMoveRafId = window.requestAnimationFrame(tickClawMove);
    }
  }

  function spawnClawConfetti(count = 34) {
    if (!dom.clawConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#FACC15", "#FEF08A", "#F472B6", "#22D3EE", "#C084FC", "#FAF5FF"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "claw-confetti__piece";
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.setProperty("--c", colors[i % colors.length]);
      piece.style.setProperty("--w", `${6 + Math.round(Math.random() * 5)}px`);
      piece.style.setProperty("--h", `${9 + Math.round(Math.random() * 7)}px`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 130)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 720)}deg`);
      piece.style.setProperty("--dur", `${(1.5 + Math.random() * 1.1).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.35).toFixed(2)}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      clawTimers.push(window.setTimeout(cleanup, 3100));
      dom.clawConfetti.appendChild(piece);
    }
  }

  function findClawTarget(xPct) {
    const golden = CLAW_PRIZES.find((p) => p.golden);
    if (golden && Math.abs(xPct - golden.x) <= 9.5) {
      return golden;
    }
    let best = null;
    let bestDist = Infinity;
    CLAW_PRIZES.forEach((p) => {
      if (p.golden) return;
      const dist = Math.abs(xPct - p.x);
      if (dist <= 7.5 && dist < bestDist) {
        best = p;
        bestDist = dist;
      }
    });
    return best;
  }

  function handleClawDrop() {
    if (isClawBusy || isClawWon) return;

    stopClawMove();
    isClawBusy = true;
    syncClawButtonsDisabled();
    if (dom.clawMachine) dom.clawMachine.classList.add("is-busy");
    if (dom.clawTrolley) dom.clawTrolley.classList.remove("is-gliding");

    const target = findClawTarget(clawX);
    const dropPx = target && target.row === "back"
      ? CLAW_CABLE_DROP_BACK_PX
      : CLAW_CABLE_DROP_FRONT_PX;

    // Fase 1: Abrir tenazas y bajar el cable
    if (dom.clawHead) {
      dom.clawHead.classList.remove("is-closed");
      dom.clawHead.classList.add("is-open");
    }
    if (dom.clawCable) {
      dom.clawCable.style.height = `${dropPx}px`;
    }
    if (dom.clawStatus) {
      dom.clawStatus.classList.remove("is-win");
      dom.clawStatus.textContent = "Bajando la garra... 👇";
    }
    triggerVibrate(14);

    // Fase 2 (700ms): Cerrar tenazas sobre el premio (si le atinó)
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawHead) {
          dom.clawHead.classList.remove("is-open");
          dom.clawHead.classList.add("is-closed");
        }
        triggerVibrate(22);

        if (target) {
          const itemEl = dom[target.domKey];
          if (itemEl) {
            itemEl.classList.remove("is-bounced");
            itemEl.classList.add("is-picked");
          }
          if (dom.clawHeldItem) {
            dom.clawHeldItem.classList.remove("is-slipping");
            dom.clawHeldItem.innerHTML = target.html;
            dom.clawHeldItem.hidden = false;
          }
          if (dom.clawStatus) {
            dom.clawStatus.textContent = target.golden
              ? "¡La atrapaste! Subiendo la cápsula dorada... ✨"
              : "¡Agarró algo! Subiendo despacio...";
          }
        } else if (dom.clawStatus) {
          dom.clawStatus.textContent = "Uy, no alcanzó nada... subiendo...";
        }
      }, 700)
    );

    // Fase 3 (1020ms): Subir el cable de regreso
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawCable) {
          dom.clawCable.style.height = `${CLAW_CABLE_REST_PX}px`;
        }
      }, 1020)
    );

    // Caso A: Falló (aire)
    if (!target) {
      clawTimers.push(
        window.setTimeout(() => {
          if (dom.clawHead) dom.clawHead.classList.remove("is-closed", "is-open");
          if (dom.clawMachine) dom.clawMachine.classList.remove("is-busy");
          if (dom.clawStatus) {
            dom.clawStatus.textContent = "¡Uy, puro aire! Mueve la garra sobre la cápsula dorada ✨";
          }
          isClawBusy = false;
          syncClawButtonsDisabled();
        }, 1720)
      );
      return;
    }

    // Caso B: Peluche/cápsula pastel normal -> se resbala a mitad de subida (¡clásico arcade!)
    if (!target.golden) {
      clawTimers.push(
        window.setTimeout(() => {
          if (dom.clawHeldItem) dom.clawHeldItem.classList.add("is-slipping");
          if (dom.clawStatus) {
            dom.clawStatus.textContent = `¡Casi! Se resbaló ${target.label} — apunta a la cápsula dorada ✨`;
          }
          triggerVibrate([15, 30, 15]);
        }, 1360)
      );

      clawTimers.push(
        window.setTimeout(() => {
          if (dom.clawHeldItem) {
            dom.clawHeldItem.hidden = true;
            dom.clawHeldItem.classList.remove("is-slipping");
            dom.clawHeldItem.innerHTML = "";
          }
          const itemEl = dom[target.domKey];
          if (itemEl) {
            itemEl.classList.remove("is-picked");
            itemEl.classList.add("is-bounced");
          }
          if (dom.clawHead) dom.clawHead.classList.remove("is-closed", "is-open");
          if (dom.clawMachine) dom.clawMachine.classList.remove("is-busy");
          isClawBusy = false;
          syncClawButtonsDisabled();
        }, 1820)
      );
      return;
    }

    // Caso C: ¡CÁPSULA DORADA ATRAPADA! -> Viaja al tubo, cae y se abre con confeti
    isClawWon = true;

    // Fase 4 (1720ms): Deslizar el carro sobre el tubo de salida izquierdo
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawTrolley) {
          dom.clawTrolley.classList.add("is-gliding");
          dom.clawTrolley.style.left = `${CLAW_CHUTE_X}%`;
        }
        if (dom.clawChute) dom.clawChute.classList.add("is-glowing");
        if (dom.clawStatus) {
          dom.clawStatus.textContent = "Llevando la cápsula dorada al tubo de salida... 🎁";
        }
      }, 1720)
    );

    // Fase 5 (2480ms): Abrir tenazas y dejar caer la cápsula dorada por el tubo
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawHead) {
          dom.clawHead.classList.remove("is-closed");
          dom.clawHead.classList.add("is-open");
        }
        if (dom.clawHeldItem) {
          dom.clawHeldItem.hidden = true;
          dom.clawHeldItem.innerHTML = "";
        }
        if (dom.clawFallingCapsule) {
          dom.clawFallingCapsule.hidden = false;
          dom.clawFallingCapsule.classList.remove("is-dropping");
          void dom.clawFallingCapsule.offsetWidth;
          dom.clawFallingCapsule.classList.add("is-dropping");
        }
        triggerVibrate([30, 45, 70]);
        soundEngine.playOpenChime();
      }, 2480)
    );

    // Fase 6 (3120ms): Cápsula grande se abre con destello + confeti neón
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawFallingCapsule) {
          dom.clawFallingCapsule.hidden = true;
          dom.clawFallingCapsule.classList.remove("is-dropping");
        }
        if (dom.clawMachine) {
          dom.clawMachine.classList.remove("is-busy");
          dom.clawMachine.classList.add("is-won");
        }
        if (dom.clawMarqueeText) {
          dom.clawMarqueeText.textContent = "✨ ¡PREMIO ATRAPADO! ✨";
        }
        if (dom.clawStatus) {
          dom.clawStatus.classList.add("is-win");
          dom.clawStatus.textContent = "¡Cápsula dorada abierta! 🎉✨";
        }
        if (dom.clawCapsuleStage) {
          dom.clawCapsuleStage.hidden = false;
          dom.clawCapsuleStage.classList.remove("is-opening");
          void dom.clawCapsuleStage.offsetWidth;
          dom.clawCapsuleStage.classList.add("is-opening");
        }
        spawnClawConfetti(34);
        triggerVibrate([40, 50, 90]);
        soundEngine.playOpenChime();
      }, 3120)
    );

    // Fase 7 (3620ms): Mostrar tarjeta final del premio/mensaje y resaltar Guardar y cerrar
    clawTimers.push(
      window.setTimeout(() => {
        if (dom.clawCapsuleStage) {
          dom.clawCapsuleStage.hidden = true;
          dom.clawCapsuleStage.classList.remove("is-opening");
        }
        if (dom.clawRewardCard) {
          dom.clawRewardCard.hidden = false;
          if (typeof dom.clawRewardCard.scrollIntoView === "function") {
            try {
              dom.clawRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } catch {
              // Ignorar
            }
          }
        }
        if (dom.clawDone) dom.clawDone.classList.add("is-highlighted");
        isClawBusy = false;
        syncClawButtonsDisabled();
      }, 3620)
    );
  }

  function resetClawView() {
    stopClawMove();
    clearClawTimers();
    isClawBusy = false;
    isClawWon = false;
    clawX = CLAW_START_X;

    if (dom.clawMachine) dom.clawMachine.classList.remove("is-busy", "is-won");
    if (dom.clawMarqueeText) dom.clawMarqueeText.textContent = "✦ ARCADE DEL AMOR ✦";
    if (dom.clawTrolley) {
      dom.clawTrolley.classList.remove("is-gliding");
      dom.clawTrolley.style.left = `${CLAW_START_X}%`;
    }
    if (dom.clawCable) dom.clawCable.style.height = `${CLAW_CABLE_REST_PX}px`;
    if (dom.clawHead) dom.clawHead.classList.remove("is-open", "is-closed");
    if (dom.clawHeldItem) {
      dom.clawHeldItem.hidden = true;
      dom.clawHeldItem.classList.remove("is-slipping");
      dom.clawHeldItem.innerHTML = "";
    }
    if (dom.clawFallingCapsule) {
      dom.clawFallingCapsule.hidden = true;
      dom.clawFallingCapsule.classList.remove("is-dropping");
    }
    if (dom.clawChute) dom.clawChute.classList.remove("is-glowing");
    CLAW_PRIZES.forEach((p) => {
      const el = dom[p.domKey];
      if (el) el.classList.remove("is-picked", "is-bounced");
    });
    if (dom.clawStatus) {
      dom.clawStatus.classList.remove("is-win");
      dom.clawStatus.textContent = "Mueve la garra y atrapa la cápsula dorada ✨";
    }
    if (dom.clawCapsuleStage) {
      dom.clawCapsuleStage.hidden = true;
      dom.clawCapsuleStage.classList.remove("is-opening");
    }
    if (dom.clawRewardCard) dom.clawRewardCard.hidden = true;
    if (dom.clawConfetti) dom.clawConfetti.innerHTML = "";
    if (dom.clawDone) dom.clawDone.classList.remove("is-highlighted");
    syncClawButtonsDisabled();
  }

  /* ============================================================
     VISTA INTERACTIVA "BOTELLA DE COCA-COLA AGITADA" (tipoVista: "cocacola")
     ============================================================ */
  function isColaView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "cocacola");
  }

  function clearColaTimers() {
    colaTimers.forEach((id) => window.clearTimeout(id));
    colaTimers = [];
  }

  function spawnColaFloodBubbles(count = 38) {
    if (!dom.colaFloodBubbles) return;
    dom.colaFloodBubbles.innerHTML = "";

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const b = document.createElement("span");
      b.className = "cola-bubble";
      b.style.left = `${3 + Math.random() * 94}%`;
      b.style.setProperty("--b-size", `${5 + Math.round(Math.random() * 14)}px`);
      b.style.setProperty("--b-dur", `${(0.85 + Math.random() * 1.15).toFixed(2)}s`);
      b.style.setProperty("--b-delay", `${(Math.random() * 0.75).toFixed(2)}s`);
      b.style.setProperty("--b-drift", `${Math.round((Math.random() - 0.5) * 44)}px`);
      frag.appendChild(b);
    }
    dom.colaFloodBubbles.appendChild(frag);
  }

  function triggerColaPop() {
    if (isColaPopped) return;
    isColaPopped = true;
    colaSwipeStartY = null;
    colaActivePointerId = null;

    if (dom.colaTrigger) dom.colaTrigger.disabled = true;
    if (dom.colaHint) dom.colaHint.classList.add("is-hidden");

    // 1. La corcholata sale disparada girando + la botella vibra + "¡Ups... estaba agitada! 😱"
    if (dom.colaCap) dom.colaCap.classList.add("is-popped");
    if (dom.colaBottleWrap) dom.colaBottleWrap.classList.add("is-shaking");
    if (dom.colaOops) dom.colaOops.hidden = false;

    triggerVibrate([25, 35, 60]);
    soundEngine.playShutterClick();

    // 2. Chorro explosivo de espuma + inundación total del modal de abajo hacia arriba
    colaTimers.push(
      window.setTimeout(() => {
        if (dom.colaJet) dom.colaJet.classList.add("is-spraying");
        spawnColaFloodBubbles(38);
        if (dom.colaFlood) {
          dom.colaFlood.classList.remove("is-draining");
          void dom.colaFlood.offsetWidth;
          dom.colaFlood.classList.add("is-rising");
        }
        triggerVibrate([40, 30, 80]);
      }, 420)
    );

    // 3. Detrás de la pantalla llena de soda, cambiamos la botella por la invitación navideña
    colaTimers.push(
      window.setTimeout(() => {
        if (dom.colaScene) dom.colaScene.hidden = true;
        if (dom.colaInvite) dom.colaInvite.hidden = false;
        if (dom.colaScroll) dom.colaScroll.scrollTop = 0;
      }, 1100)
    );

    // 4. Tras ~1.4s con la pantalla llena de soda burbujeante, baja suavemente revelando la tarjeta
    colaTimers.push(
      window.setTimeout(() => {
        if (dom.colaFlood) {
          dom.colaFlood.classList.remove("is-rising");
          dom.colaFlood.classList.add("is-draining");
        }
        if (dom.colaDone) dom.colaDone.classList.add("is-highlighted");
        soundEngine.playOpenChime();
        triggerVibrate([30, 45, 70]);
      }, 1880)
    );

    // 5. Limpieza final de burbujas cuando el overlay ya bajó por completo
    colaTimers.push(
      window.setTimeout(() => {
        if (dom.colaFloodBubbles) dom.colaFloodBubbles.innerHTML = "";
        if (dom.colaFlood) dom.colaFlood.classList.remove("is-draining");
      }, 2880)
    );
  }

  function handleColaPointerDown(event) {
    if (isColaPopped) return;
    if (typeof event.button === "number" && event.button > 0) return;

    event.preventDefault();
    colaSwipeStartY = typeof event.clientY === "number" ? event.clientY : 0;
    colaActivePointerId = event.pointerId !== undefined ? event.pointerId : 1;

    if (dom.colaTrigger && typeof dom.colaTrigger.setPointerCapture === "function" && event.pointerId !== undefined) {
      try {
        dom.colaTrigger.setPointerCapture(event.pointerId);
      } catch {
        // Ignorar
      }
    }
  }

  function handleColaPointerMove(event) {
    if (isColaPopped || colaSwipeStartY === null) return;
    if (event.pointerId !== undefined && event.pointerId !== colaActivePointerId) return;

    const currentY = typeof event.clientY === "number" ? event.clientY : colaSwipeStartY;
    // Swipe hacia arriba >= 24px destapa la corcholata al instante
    if (colaSwipeStartY - currentY >= 24) {
      event.preventDefault();
      triggerColaPop();
    }
  }

  function handleColaPointerUp(event) {
    if (isColaPopped || colaSwipeStartY === null) return;
    if (event && event.pointerId !== undefined && event.pointerId !== colaActivePointerId) return;

    if (
      dom.colaTrigger &&
      typeof dom.colaTrigger.releasePointerCapture === "function" &&
      event &&
      event.pointerId !== undefined
    ) {
      try {
        dom.colaTrigger.releasePointerCapture(event.pointerId);
      } catch {
        // Ignorar
      }
    }

    colaSwipeStartY = null;
    colaActivePointerId = null;

    if (!event || event.type !== "pointercancel") {
      triggerColaPop();
    }
  }

  function resetColaView() {
    clearColaTimers();
    isColaPopped = false;
    colaSwipeStartY = null;
    colaActivePointerId = null;

    if (dom.colaTrigger) dom.colaTrigger.disabled = false;
    if (dom.colaScene) dom.colaScene.hidden = false;
    if (dom.colaInvite) dom.colaInvite.hidden = true;
    if (dom.colaOops) dom.colaOops.hidden = true;
    if (dom.colaCap) dom.colaCap.classList.remove("is-popped");
    if (dom.colaBottleWrap) dom.colaBottleWrap.classList.remove("is-shaking");
    if (dom.colaJet) dom.colaJet.classList.remove("is-spraying");
    if (dom.colaHint) dom.colaHint.classList.remove("is-hidden");
    if (dom.colaFlood) dom.colaFlood.classList.remove("is-rising", "is-draining");
    if (dom.colaFloodBubbles) dom.colaFloodBubbles.innerHTML = "";
    if (dom.colaDone) dom.colaDone.classList.remove("is-highlighted");
  }

  /* ============================================================
     VISTA INTERACTIVA "RADIO RETRO -> VINILO" (tipoVista: "radio_vinilo")
     ============================================================ */
  const RADIO_MIN_FM = 88.0;
  const RADIO_MAX_FM = 108.0;
  const RADIO_START_FM = 92.4;
  const RADIO_NEAR_DELTA = 1.5;
  const RADIO_LOCK_DELTA = 0.3;

  function isRadioVinylView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "radio_vinilo");
  }

  function clearRadioTimers() {
    radioTimers.forEach((id) => window.clearTimeout(id));
    radioTimers = [];
  }

  function setRadioSeekVisual(pct) {
    if (!dom.radioSeek) return;
    const clamped = Math.max(0, Math.min(100, pct));
    dom.radioSeek.value = String(clamped);
    dom.radioSeek.style.setProperty("--seek-pct", `${clamped.toFixed(2)}%`);
  }

  function stopRadioAudio() {
    if (dom.radioAudio) {
      try {
        dom.radioAudio.pause();
        dom.radioAudio.currentTime = 0;
      } catch {
        // Ignorar en entornos sin audio real
      }
    }
    if (dom.radioTurntable) dom.radioTurntable.classList.remove("is-playing");
    if (dom.radioPlayer) dom.radioPlayer.classList.remove("is-playing");
    if (dom.radioPlayBtn) dom.radioPlayBtn.setAttribute("aria-label", "Reproducir canción");
    if (dom.radioDiscBtn) dom.radioDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
    if (dom.radioCurrent) dom.radioCurrent.textContent = "0:00";
    setRadioSeekVisual(0);
    isSeekingRadioAudio = false;
  }

  function markRadioUnavailable() {
    if (dom.radioTurntable) dom.radioTurntable.classList.remove("is-playing");
    if (dom.radioPlayer) dom.radioPlayer.classList.remove("is-playing");
    if (dom.radioPlayBtn) {
      dom.radioPlayBtn.disabled = true;
      dom.radioPlayBtn.setAttribute("aria-label", "Canción no disponible todavía");
    }
    if (dom.radioDiscBtn) {
      dom.radioDiscBtn.disabled = true;
      dom.radioDiscBtn.setAttribute("aria-label", "Canción no disponible todavía");
    }
    if (dom.radioSeek) dom.radioSeek.disabled = true;
    if (dom.radioUnavailable) dom.radioUnavailable.hidden = false;
  }

  function setupRadioPlayer(audioSrc) {
    stopRadioAudio();
    if (!dom.radioPlayer || !dom.radioAudio) return;

    if (!audioSrc) {
      dom.radioPlayer.hidden = true;
      dom.radioAudio.removeAttribute("src");
      if (dom.radioDiscBtn) dom.radioDiscBtn.disabled = true;
      return;
    }

    dom.radioPlayer.hidden = false;
    if (dom.radioUnavailable) dom.radioUnavailable.hidden = true;
    if (dom.radioPlayBtn) dom.radioPlayBtn.disabled = false;
    if (dom.radioDiscBtn) dom.radioDiscBtn.disabled = false;
    if (dom.radioSeek) dom.radioSeek.disabled = false;
    if (dom.radioDuration) dom.radioDuration.textContent = "--:--";

    dom.radioAudio.src = audioSrc;
    if (typeof dom.radioAudio.load === "function") {
      dom.radioAudio.load();
    }
  }

  function startRadioPlayback({ silentOnAutoplayBlock = false } = {}) {
    if (!dom.radioAudio || !dom.radioPlayer || (dom.radioPlayBtn && dom.radioPlayBtn.disabled)) return;
    if (!dom.radioAudio.src) return;

    soundEngine.stop();
    stopVoiceAudio();
    stopVinylAudio();

    const playPromise = dom.radioAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (dom.radioTurntable) dom.radioTurntable.classList.add("is-playing");
          dom.radioPlayer.classList.add("is-playing");
          if (dom.radioPlayBtn) dom.radioPlayBtn.setAttribute("aria-label", "Pausar canción");
          if (dom.radioDiscBtn) dom.radioDiscBtn.setAttribute("aria-label", "Pausar vinilo");
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return;
          if (silentOnAutoplayBlock && err && err.name === "NotAllowedError") return;
          if (!silentOnAutoplayBlock) {
            markRadioUnavailable();
          }
        });
    } else {
      if (dom.radioTurntable) dom.radioTurntable.classList.add("is-playing");
      dom.radioPlayer.classList.add("is-playing");
      if (dom.radioPlayBtn) dom.radioPlayBtn.setAttribute("aria-label", "Pausar canción");
      if (dom.radioDiscBtn) dom.radioDiscBtn.setAttribute("aria-label", "Pausar vinilo");
    }
  }

  function handleRadioPlayToggle() {
    if (!dom.radioAudio || !dom.radioPlayer || (dom.radioPlayBtn && dom.radioPlayBtn.disabled)) return;

    if (dom.radioAudio.paused) {
      startRadioPlayback({ silentOnAutoplayBlock: false });
    } else {
      dom.radioAudio.pause();
      if (dom.radioTurntable) dom.radioTurntable.classList.remove("is-playing");
      dom.radioPlayer.classList.remove("is-playing");
      if (dom.radioPlayBtn) dom.radioPlayBtn.setAttribute("aria-label", "Reproducir canción");
      if (dom.radioDiscBtn) dom.radioDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
    }
  }

  function renderRadioFragmentBanner(fragmentNum) {
    if (!dom.radioFragmentBanner) return;
    if (!Number.isInteger(fragmentNum) || fragmentNum < 1 || fragmentNum > 3) {
      dom.radioFragmentBanner.hidden = true;
      return;
    }

    dom.radioFragmentBanner.hidden = false;
    const unlockedCount = vinylFragments.size;
    const remaining = Math.max(0, 3 - unlockedCount);

    if (dom.radioFragmentTitle) {
      dom.radioFragmentTitle.textContent = `💿 ¡Fragmento ${fragmentNum} de 3 desbloqueado!`;
    }
    if (dom.radioFragmentSubtitle) {
      if (remaining === 0) {
        dom.radioFragmentSubtitle.textContent = "¡Reuniste los 3 fragmentos! Prepárate para la sorpresa final ✨";
      } else if (remaining === 1) {
        dom.radioFragmentSubtitle.textContent = "Solo falta 1 para la sorpresa final";
      } else {
        dom.radioFragmentSubtitle.textContent = `Faltan ${remaining} para la sorpresa final`;
      }
    }

    const pieces = [dom.radioPiece1, dom.radioPiece2, dom.radioPiece3];
    const slots = [dom.radioSlot1, dom.radioSlot2, dom.radioSlot3];

    for (let i = 1; i <= 3; i += 1) {
      const isUnlocked = vinylFragments.has(i);
      const isCurrent = fragmentNum === i && isUnlocked;
      const pieceEl = pieces[i - 1];
      const slotEl = slots[i - 1];
      if (pieceEl) {
        pieceEl.classList.toggle("is-unlocked", isUnlocked);
        pieceEl.classList.toggle("is-current", isCurrent);
      }
      if (slotEl) {
        slotEl.classList.toggle("is-unlocked", isUnlocked);
        slotEl.classList.toggle("is-current", isCurrent);
      }
    }
  }

  function enterRadioVinylPhase() {
    if (!dom.radioScene || !dom.radioVinylCard) return;

    // Desbloquea y guarda el fragmento (2 de 3) en el mismo sistema localStorage del Día 4
    if (currentRadioItem && currentRadioItem.fragmentoVinilo) {
      const wasNew = !vinylFragments.has(currentRadioItem.fragmentoVinilo);
      vinylFragments.add(currentRadioItem.fragmentoVinilo);
      if (wasNew) {
        saveVinylFragments();
      }
      renderRadioFragmentBanner(currentRadioItem.fragmentoVinilo);
    }

    dom.radioScene.hidden = true;
    dom.radioScene.classList.remove("is-fading");
    dom.radioVinylCard.hidden = false;
    if (dom.radioScroll) dom.radioScroll.scrollTop = 0;

    window.requestAnimationFrame(() => {
      if (dom.radioPlayBtn && !dom.radioPlayBtn.disabled) {
        dom.radioPlayBtn.focus();
      } else if (dom.radioVinylCard) {
        dom.radioVinylCard.focus();
      }
    });
  }

  function updateRadioDialUI(rawFreq, { allowLock = true } = {}) {
    let freq = Math.max(RADIO_MIN_FM, Math.min(RADIO_MAX_FM, Number(rawFreq) || RADIO_START_FM));
    const diff = Math.abs(freq - radioTargetFreq);

    let signalState = "far";
    let statusText = "Sin señal... 📻";

    if (allowLock && !isRadioLocked && diff <= RADIO_LOCK_DELTA) {
      // Efecto imán suave: fija la frecuencia exactamente en frecuenciaObjetivo
      freq = radioTargetFreq;
      isRadioLocked = true;
      signalState = "locked";
      statusText = "✅ Señal sintonizada";

      if (dom.radioSlider) {
        dom.radioSlider.value = freq.toFixed(1);
        dom.radioSlider.disabled = true;
      }

      triggerVibrate([30, 45, 75]);
      soundEngine.playOpenChime();

      // Tras 0.8s hace transición suave a la Fase 2 (Reproductor de Vinilo + Fragmento 2/3)
      radioTimers.push(
        window.setTimeout(() => {
          if (dom.radioScene) dom.radioScene.classList.add("is-fading");
        }, 560)
      );
      radioTimers.push(
        window.setTimeout(() => {
          enterRadioVinylPhase();
        }, 800)
      );
    } else if (isRadioLocked) {
      freq = radioTargetFreq;
      signalState = "locked";
      statusText = "✅ Señal sintonizada";
    } else if (diff <= RADIO_NEAR_DELTA) {
      signalState = "near";
      statusText = "¡Señal cerca! Casi la tienes... ✨";
    }

    const pct = ((freq - RADIO_MIN_FM) / (RADIO_MAX_FM - RADIO_MIN_FM)) * 100;
    const knobDeg = Math.round((pct - 50) * 3.2);

    if (dom.radioBox) dom.radioBox.dataset.signal = signalState;
    if (dom.radioFreqReadout) dom.radioFreqReadout.textContent = freq.toFixed(1);
    if (dom.radioNeedle) dom.radioNeedle.style.left = `${pct.toFixed(2)}%`;
    if (dom.radioSignalStatus) dom.radioSignalStatus.textContent = statusText;
    if (dom.radioKnobLeft) dom.radioKnobLeft.style.transform = `rotate(${knobDeg}deg)`;
    if (dom.radioKnobRight) dom.radioKnobRight.style.transform = `rotate(${-knobDeg}deg)`;
  }

  function resetRadioView() {
    clearRadioTimers();
    stopRadioAudio();
    isRadioLocked = false;
    currentRadioItem = null;
    radioTargetFreq = 101.2;

    if (dom.radioScene) {
      dom.radioScene.hidden = false;
      dom.radioScene.classList.remove("is-fading");
    }
    if (dom.radioVinylCard) {
      dom.radioVinylCard.hidden = true;
    }
    if (dom.radioSlider) {
      dom.radioSlider.disabled = false;
      dom.radioSlider.value = RADIO_START_FM.toFixed(1);
    }
    if (dom.radioFragmentBanner) {
      dom.radioFragmentBanner.hidden = true;
    }
    updateRadioDialUI(RADIO_START_FM, { allowLock: false });
  }

  /* ============================================================
     VISTA INTERACTIVA "ESTUDIO DE UÑAS NAVIDEÑO" (tipoVista: "unas")
     ============================================================ */
  const NAIL_FINGER_NAMES = ["Pulgar", "Índice", "Medio", "Anular", "Meñique"];
  const NAIL_POLISH_BG = {
    "#BE123C": "linear-gradient(180deg, #E11D48 0%, #BE123C 54%, #881337 100%)",
    "#14532D": "linear-gradient(180deg, #166534 0%, #14532D 54%, #052E16 100%)",
    "#F8FAFC": "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 56%, #E2E8F0 100%)",
    "#D97706": "linear-gradient(180deg, #FEF08A 0%, #FACC15 38%, #D97706 100%)",
    "#18181B": "linear-gradient(180deg, #3F3F46 0%, #18181B 48%, #09090B 100%)",
    "#F472B6": "linear-gradient(180deg, #FBCFE8 0%, #F472B6 52%, #DB2777 100%)"
  };

  function isNailsView(item) {
    return Boolean(item && item.tipoVista && item.tipoVista.toLowerCase() === "unas");
  }

  function clearNailsTimers() {
    nailsTimers.forEach((id) => window.clearTimeout(id));
    nailsTimers = [];
  }

  function getNailElements() {
    return [dom.nail0, dom.nail1, dom.nail2, dom.nail3, dom.nail4];
  }

  function getPaintedNailsCount() {
    return nailsState.filter((n) => Boolean(n.color)).length;
  }

  function renderNailsStudio() {
    const nailEls = getNailElements();
    const paintedCount = getPaintedNailsCount();
    const currentNail = nailsState[selectedNailIndex] || nailsState[0];

    nailEls.forEach((btn, idx) => {
      if (!btn) return;
      const state = nailsState[idx];
      btn.classList.toggle("is-selected", idx === selectedNailIndex && !isNailsCuring);
      btn.classList.toggle("has-glitter", Boolean(state.glitter));

      const tip = typeof btn.querySelector === "function" ? btn.querySelector(".nail-tip") : null;
      const charmEl = typeof btn.querySelector === "function" ? btn.querySelector(".nail-tip__charm") : null;
      if (tip) {
        if (state.color) {
          tip.style.setProperty("--nail-bg", NAIL_POLISH_BG[state.color] || state.color);
        } else {
          tip.style.setProperty("--nail-bg", "linear-gradient(180deg, #FDE7F0 0%, #F5CADB 100%)");
        }
      }
      if (charmEl) {
        charmEl.textContent = state.charm || "";
      }
    });

    if (dom.nailsActiveLabel) {
      if (isNailsCuring) {
        dom.nailsActiveLabel.textContent = "Curando set en lámpara UV... 💡";
      } else if (isNailsCured) {
        dom.nailsActiveLabel.textContent = "✨ ¡Set curado y brillante! Puedes tomar captura o retocarlo 💅";
      } else {
        dom.nailsActiveLabel.textContent =
          `Uña seleccionada: ${NAIL_FINGER_NAMES[selectedNailIndex]} · ${paintedCount} de 5 pintadas`;
      }
    }

    if (dom.nailsColors && dom.nailsColors.children) {
      Array.from(dom.nailsColors.children).forEach((swatch) => {
        const swatchColor = swatch.dataset ? swatch.dataset.color : "";
        swatch.classList.toggle(
          "is-active",
          Boolean(currentNail.color && swatchColor === currentNail.color)
        );
      });
    }

    if (dom.nailsGlitterBtn) {
      const hasGlitter = Boolean(currentNail.glitter);
      dom.nailsGlitterBtn.classList.toggle("is-active", hasGlitter);
      dom.nailsGlitterBtn.setAttribute("aria-pressed", hasGlitter ? "true" : "false");
    }

    if (dom.nailsCharms && dom.nailsCharms.children) {
      Array.from(dom.nailsCharms.children).forEach((btn) => {
        const c = btn.dataset ? btn.dataset.charm : "";
        btn.classList.toggle("is-active", Boolean(c && c === currentNail.charm));
      });
    }

    if (dom.nailsHandStage) {
      dom.nailsHandStage.classList.toggle("is-curing", isNailsCuring);
      dom.nailsHandStage.classList.toggle("is-cured", isNailsCured);
    }

    if (dom.nailsStampBadge) {
      dom.nailsStampBadge.hidden = !isNailsCured;
    }

    if (dom.nailsCureBtn) {
      const canCure = paintedCount >= 3 && !isNailsCuring;
      dom.nailsCureBtn.disabled = !canCure;
      if (isNailsCuring) {
        dom.nailsCureBtn.textContent = "Curando set en lámpara UV... 💡";
      } else if (isNailsCured) {
        dom.nailsCureBtn.textContent = "💅 Volver a curar en lámpara UV ✨";
      } else if (paintedCount >= 3) {
        dom.nailsCureBtn.textContent = "💅 Curar en lámpara UV ✨";
      } else {
        dom.nailsCureBtn.textContent = `Pinta al menos 3 uñas para curar (${paintedCount}/5)`;
      }
    }

    if (dom.nailsRewardCard) {
      dom.nailsRewardCard.hidden = !isNailsCured;
    }

    if (dom.nailsDone) {
      dom.nailsDone.classList.toggle("is-highlighted", isNailsCured);
    }
  }

  function triggerNailPopAnimation(idx) {
    const btn = getNailElements()[idx];
    if (!btn) return;
    btn.classList.remove("is-just-painted");
    void btn.offsetWidth;
    btn.classList.add("is-just-painted");
    nailsTimers.push(
      window.setTimeout(() => {
        btn.classList.remove("is-just-painted");
      }, 360)
    );
  }

  function selectNail(idx) {
    if (isNailsCuring || idx < 0 || idx > 4) return;
    selectedNailIndex = idx;
    triggerVibrate(8);
    renderNailsStudio();
  }

  function paintSelectedNail(color) {
    if (isNailsCuring || !color) return;
    lastNailColor = color;
    nailsState[selectedNailIndex].color = color;
    triggerNailPopAnimation(selectedNailIndex);
    triggerVibrate(12);
    renderNailsStudio();
  }

  function paintAllNails() {
    if (isNailsCuring) return;
    const colorToUse = (nailsState[selectedNailIndex] && nailsState[selectedNailIndex].color) || lastNailColor;
    lastNailColor = colorToUse;
    nailsState.forEach((n, idx) => {
      n.color = colorToUse;
      triggerNailPopAnimation(idx);
    });
    triggerVibrate([15, 25, 15]);
    renderNailsStudio();
  }

  function toggleSelectedNailGlitter() {
    if (isNailsCuring) return;
    nailsState[selectedNailIndex].glitter = !nailsState[selectedNailIndex].glitter;
    triggerNailPopAnimation(selectedNailIndex);
    triggerVibrate(12);
    renderNailsStudio();
  }

  function applyCharmToSelectedNail(charm) {
    if (isNailsCuring) return;
    nailsState[selectedNailIndex].charm = charm || "";
    triggerNailPopAnimation(selectedNailIndex);
    triggerVibrate(10);
    renderNailsStudio();
  }

  function spawnNailsConfetti(count = 34) {
    if (!dom.nailsConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#FACC15", "#FEF08A", "#F472B6", "#FBCFE8", "#FFF1F2", "#D97706"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "nails-confetti__piece";
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.setProperty("--c", colors[i % colors.length]);
      piece.style.setProperty("--w", `${6 + Math.round(Math.random() * 5)}px`);
      piece.style.setProperty("--h", `${9 + Math.round(Math.random() * 7)}px`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 130)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 720)}deg`);
      piece.style.setProperty("--dur", `${(1.5 + Math.random() * 1.1).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.35).toFixed(2)}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      nailsTimers.push(window.setTimeout(cleanup, 3100));
      dom.nailsConfetti.appendChild(piece);
    }
  }

  function handleNailsCure() {
    if (isNailsCuring || getPaintedNailsCount() < 3) return;

    isNailsCuring = true;
    renderNailsStudio();
    triggerVibrate([25, 40, 25]);
    soundEngine.playShutterClick();

    // Lámpara UV violeta/neón cura las uñas durante 1.8 segundos
    nailsTimers.push(
      window.setTimeout(() => {
        isNailsCuring = false;
        isNailsCured = true;
        renderNailsStudio();
        spawnNailsConfetti(34);
        triggerVibrate([35, 45, 85]);
        soundEngine.playOpenChime();

        if (dom.nailsRewardCard && typeof dom.nailsRewardCard.scrollIntoView === "function") {
          nailsTimers.push(
            window.setTimeout(() => {
              try {
                dom.nailsRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
              } catch {
                // Ignorar
              }
            }, 120)
          );
        }
      }, 1800)
    );
  }

  function resetNailsView() {
    clearNailsTimers();
    nailsState = Array.from({ length: 5 }, () => ({ color: null, glitter: false, charm: "" }));
    selectedNailIndex = 0;
    lastNailColor = "#BE123C";
    isNailsCuring = false;
    isNailsCured = false;
    if (dom.nailsConfetti) dom.nailsConfetti.innerHTML = "";
    renderNailsStudio();
  }

  function openModal(item, triggerEl, isFirstOpen) {
    lastFocusedTrigger = triggerEl;
    clearEnvelopeTimers();
    clearPolaroidTimers();
    clearHugTimers();
    stopVoiceAudio();
    resetVinylView();
    resetJarView();
    resetSlotView();
    resetGingerView();
    resetWindowView();
    resetSnowmanView();
    resetClawView();
    resetColaView();
    resetRadioView();
    resetNailsView();

    const dayLabelText =
      item.dia === 24
        ? "Día 24 · Nochebuena"
        : `Día ${item.dia} · ${item.dia} de diciembre`;

    // 0000000000. Vista interactiva "Estudio de Uñas Navideño" (tipoVista: "unas")
    if (isNailsView(item) && dom.nailsStage) {
      dom.modal.dataset.mode = "unas";
      dom.modal.setAttribute("aria-labelledby", "nails-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      if (dom.windowStage) dom.windowStage.hidden = true;
      if (dom.snowmanStage) dom.snowmanStage.hidden = true;
      if (dom.clawStage) dom.clawStage.hidden = true;
      if (dom.colaStage) dom.colaStage.hidden = true;
      if (dom.radioStage) dom.radioStage.hidden = true;
      dom.nailsStage.hidden = false;
      resetNailsView();

      if (dom.nailsDayLabel) dom.nailsDayLabel.textContent = dayLabelText;
      if (dom.nailsSpecialPill) dom.nailsSpecialPill.hidden = !item.especial;

      if (dom.nailsTypeBadge) {
        if (item.tipo) {
          dom.nailsTypeBadge.textContent = item.tipo;
          dom.nailsTypeBadge.hidden = false;
        } else {
          dom.nailsTypeBadge.hidden = true;
        }
      }

      if (dom.nailsTitle) dom.nailsTitle.textContent = item.titulo || "Tu estudio navideño";
      if (dom.nailsPrizeTitle) {
        dom.nailsPrizeTitle.textContent =
          item.premioTitulo || "💅✨ 10/10 — LA MEJOR MANICURISTA ✨💅";
      }
      if (dom.nailsMessage) dom.nailsMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.nailsWhatsappBtn && dom.nailsWhatsappWrap) {
        dom.nailsWhatsappBtn.href = waUrl;
        dom.nailsWhatsappWrap.hidden = false;
      } else if (dom.nailsWhatsappBtn && dom.nailsWhatsappWrap) {
        dom.nailsWhatsappBtn.removeAttribute("href");
        dom.nailsWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.nailsLink && dom.nailsLinkWrap) {
        dom.nailsLink.href = item.linkUrl;
        if (dom.nailsLinkText) {
          dom.nailsLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.nailsLinkWrap.hidden = false;
      } else if (dom.nailsLink && dom.nailsLinkWrap) {
        dom.nailsLink.removeAttribute("href");
        dom.nailsLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.nailsScroll) dom.nailsScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.nail0) dom.nail0.focus();
      });
      return;
    }

    if (dom.nailsStage) {
      dom.nailsStage.hidden = true;
    }

    // 000000000. Vista interactiva "Radio Retro -> Vinilo" (tipoVista: "radio_vinilo")
    if (isRadioVinylView(item) && dom.radioStage) {
      dom.modal.dataset.mode = "radio_vinilo";
      dom.modal.setAttribute("aria-labelledby", "radio-scene-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      if (dom.windowStage) dom.windowStage.hidden = true;
      if (dom.snowmanStage) dom.snowmanStage.hidden = true;
      if (dom.clawStage) dom.clawStage.hidden = true;
      if (dom.colaStage) dom.colaStage.hidden = true;
      dom.radioStage.hidden = false;
      resetRadioView();

      currentRadioItem = item;
      radioTargetFreq = item.frecuenciaObjetivo || 101.2;

      if (dom.radioSceneDay) dom.radioSceneDay.textContent = dayLabelText;
      if (dom.radioDayLabel) dom.radioDayLabel.textContent = dayLabelText;
      if (dom.radioSpecialPill) dom.radioSpecialPill.hidden = !item.especial;

      if (dom.radioTypeBadge) {
        if (item.tipo) {
          dom.radioTypeBadge.textContent = item.tipo;
          dom.radioTypeBadge.hidden = false;
        } else {
          dom.radioTypeBadge.hidden = true;
        }
      }

      if (dom.radioSceneTitle) dom.radioSceneTitle.textContent = item.titulo || "Frecuencia secreta";
      if (dom.radioHintClue) {
        dom.radioHintClue.textContent =
          item.pistaFrecuencia ||
          `Busca la frecuencia secreta (${radioTargetFreq.toFixed(1)} FM) 📻`;
      }

      const songTitle = item.cancion || item.titulo || "Nuestra canción";
      if (dom.radioSongTitle) dom.radioSongTitle.textContent = songTitle;
      if (dom.radioSongArtist) {
        dom.radioSongArtist.textContent = item.artista;
        dom.radioSongArtist.hidden = !item.artista;
      }
      if (dom.radioVinylFallbackText) {
        dom.radioVinylFallbackText.textContent = `${radioTargetFreq.toFixed(1)} FM`;
      }

      const coverAlt = item.artista ? `Portada de ${songTitle} — ${item.artista}` : songTitle;
      applyVinylCoverTarget(dom.radioVinylCover, dom.radioVinylFallback, item.imagen, coverAlt);

      if (dom.radioMessage) {
        dom.radioMessage.textContent = item.mensaje;
        dom.radioMessage.hidden = !item.mensaje;
      }

      setupRadioPlayer(item.audio);

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.radioLink && dom.radioLinkWrap) {
        dom.radioLink.href = item.linkUrl;
        if (dom.radioLinkText) {
          dom.radioLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.radioLinkWrap.hidden = false;
      } else if (dom.radioLink && dom.radioLinkWrap) {
        dom.radioLink.removeAttribute("href");
        dom.radioLinkWrap.hidden = true;
      }

      // Colocar dial inicial lejos del objetivo para que pueda buscarlo
      const initialFreq = Math.abs(RADIO_START_FM - radioTargetFreq) > 3 ? RADIO_START_FM : 99.6;
      if (dom.radioSlider) dom.radioSlider.value = initialFreq.toFixed(1);
      updateRadioDialUI(initialFreq, { allowLock: false });

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.radioScroll) dom.radioScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.radioSlider) dom.radioSlider.focus();
      });
      return;
    }

    if (dom.radioStage) {
      dom.radioStage.hidden = true;
    }

    // 00000000. Vista interactiva "Botella de Coca-Cola Agitada" (tipoVista: "cocacola")
    if (isColaView(item) && dom.colaStage) {
      dom.modal.dataset.mode = "cocacola";
      dom.modal.setAttribute("aria-labelledby", "cola-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      if (dom.windowStage) dom.windowStage.hidden = true;
      if (dom.snowmanStage) dom.snowmanStage.hidden = true;
      if (dom.clawStage) dom.clawStage.hidden = true;
      dom.colaStage.hidden = false;
      resetColaView();

      if (dom.colaDayLabel) dom.colaDayLabel.textContent = dayLabelText;
      if (dom.colaSpecialPill) dom.colaSpecialPill.hidden = !item.especial;

      if (dom.colaTypeBadge) {
        if (item.tipo) {
          dom.colaTypeBadge.textContent = item.tipo;
          dom.colaTypeBadge.hidden = false;
        } else {
          dom.colaTypeBadge.hidden = true;
        }
      }

      if (dom.colaTitle) dom.colaTitle.textContent = item.titulo || "Algo refrescante";
      if (dom.colaPrizeTitle) {
        dom.colaPrizeTitle.textContent =
          item.premioTitulo || "🎄 ¿ME ACOMPAÑAS HOY AL DESFILE NAVIDEÑO? 🥤✨";
      }
      if (dom.colaMessage) dom.colaMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.colaWhatsappBtn && dom.colaWhatsappWrap) {
        dom.colaWhatsappBtn.href = waUrl;
        dom.colaWhatsappWrap.hidden = false;
      } else if (dom.colaWhatsappBtn && dom.colaWhatsappWrap) {
        dom.colaWhatsappBtn.removeAttribute("href");
        dom.colaWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.colaLink && dom.colaLinkWrap) {
        dom.colaLink.href = item.linkUrl;
        if (dom.colaLinkText) {
          dom.colaLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.colaLinkWrap.hidden = false;
      } else if (dom.colaLink && dom.colaLinkWrap) {
        dom.colaLink.removeAttribute("href");
        dom.colaLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.colaScroll) dom.colaScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.colaTrigger) dom.colaTrigger.focus();
      });
      return;
    }

    if (dom.colaStage) {
      dom.colaStage.hidden = true;
    }

    // 0000000. Vista interactiva "Máquina de Garra" (Claw Machine, tipoVista: "garra")
    if (isClawView(item) && dom.clawStage) {
      dom.modal.dataset.mode = "garra";
      dom.modal.setAttribute("aria-labelledby", "claw-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      if (dom.windowStage) dom.windowStage.hidden = true;
      if (dom.snowmanStage) dom.snowmanStage.hidden = true;
      dom.clawStage.hidden = false;
      resetClawView();

      if (dom.clawDayLabel) dom.clawDayLabel.textContent = dayLabelText;
      if (dom.clawSpecialPill) dom.clawSpecialPill.hidden = !item.especial;

      if (dom.clawTypeBadge) {
        if (item.tipo) {
          dom.clawTypeBadge.textContent = item.tipo;
          dom.clawTypeBadge.hidden = false;
        } else {
          dom.clawTypeBadge.hidden = true;
        }
      }

      if (dom.clawTitle) dom.clawTitle.textContent = item.titulo || "Atrapa tu premio";
      if (dom.clawPrizeTitle) {
        dom.clawPrizeTitle.textContent = item.premioTitulo || "✨ CÁPSULA DORADA ATRAPADA ✨";
      }
      if (dom.clawMessage) dom.clawMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.clawWhatsappBtn && dom.clawWhatsappWrap) {
        dom.clawWhatsappBtn.href = waUrl;
        dom.clawWhatsappWrap.hidden = false;
      } else if (dom.clawWhatsappBtn && dom.clawWhatsappWrap) {
        dom.clawWhatsappBtn.removeAttribute("href");
        dom.clawWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.clawLink && dom.clawLinkWrap) {
        dom.clawLink.href = item.linkUrl;
        if (dom.clawLinkText) {
          dom.clawLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.clawLinkWrap.hidden = false;
      } else if (dom.clawLink && dom.clawLinkWrap) {
        dom.clawLink.removeAttribute("href");
        dom.clawLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.clawScroll) dom.clawScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.clawRightBtn) dom.clawRightBtn.focus();
      });
      return;
    }

    if (dom.clawStage) {
      dom.clawStage.hidden = true;
    }

    // 000000. Vista interactiva "Muñeco de Nieve Armable" (tipoVista: "muneco")
    if (isSnowmanView(item) && dom.snowmanStage) {
      dom.modal.dataset.mode = "muneco";
      dom.modal.setAttribute("aria-labelledby", "snowman-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      if (dom.windowStage) dom.windowStage.hidden = true;
      dom.snowmanStage.hidden = false;
      resetSnowmanView();

      if (dom.snowmanDayLabel) dom.snowmanDayLabel.textContent = dayLabelText;
      if (dom.snowmanSpecialPill) dom.snowmanSpecialPill.hidden = !item.especial;

      if (dom.snowmanTypeBadge) {
        if (item.tipo) {
          dom.snowmanTypeBadge.textContent = item.tipo;
          dom.snowmanTypeBadge.hidden = false;
        } else {
          dom.snowmanTypeBadge.hidden = true;
        }
      }

      if (dom.snowmanTitle) dom.snowmanTitle.textContent = item.titulo || "Arma tu muñeco de nieve";
      if (dom.snowmanPrizeTitle) {
        dom.snowmanPrizeTitle.textContent = item.premioTitulo || "🎫 BOLETO SECRETO ENCONTRADO 🍫";
      }
      if (dom.snowmanMessage) dom.snowmanMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.snowmanWhatsappBtn && dom.snowmanWhatsappWrap) {
        dom.snowmanWhatsappBtn.href = waUrl;
        dom.snowmanWhatsappWrap.hidden = false;
      } else if (dom.snowmanWhatsappBtn && dom.snowmanWhatsappWrap) {
        dom.snowmanWhatsappBtn.removeAttribute("href");
        dom.snowmanWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.snowmanLink && dom.snowmanLinkWrap) {
        dom.snowmanLink.href = item.linkUrl;
        if (dom.snowmanLinkText) {
          dom.snowmanLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.snowmanLinkWrap.hidden = false;
      } else if (dom.snowmanLink && dom.snowmanLinkWrap) {
        dom.snowmanLink.removeAttribute("href");
        dom.snowmanLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.snowmanScroll) dom.snowmanScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.snowmanBtnBase) dom.snowmanBtnBase.focus();
      });
      return;
    }

    if (dom.snowmanStage) {
      dom.snowmanStage.hidden = true;
    }

    // 00000. Vista interactiva "Ventana Empañada" con Canvas táctil (tipoVista: "ventana")
    if (isWindowView(item) && dom.windowStage) {
      dom.modal.dataset.mode = "ventana";
      dom.modal.setAttribute("aria-labelledby", "window-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      if (dom.gingerStage) dom.gingerStage.hidden = true;
      dom.windowStage.hidden = false;
      resetWindowView();

      if (dom.windowDayLabel) dom.windowDayLabel.textContent = dayLabelText;
      if (dom.windowSpecialPill) dom.windowSpecialPill.hidden = !item.especial;

      if (dom.windowTypeBadge) {
        if (item.tipo) {
          dom.windowTypeBadge.textContent = item.tipo;
          dom.windowTypeBadge.hidden = false;
        } else {
          dom.windowTypeBadge.hidden = true;
        }
      }

      if (dom.windowTitle) dom.windowTitle.textContent = item.titulo || "Detrás de la escarcha";
      if (dom.windowMessage) dom.windowMessage.textContent = item.mensaje;

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.windowLink && dom.windowLinkWrap) {
        dom.windowLink.href = item.linkUrl;
        if (dom.windowLinkText) {
          dom.windowLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.windowLinkWrap.hidden = false;
      } else if (dom.windowLink && dom.windowLinkWrap) {
        dom.windowLink.removeAttribute("href");
        dom.windowLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.windowScroll) dom.windowScroll.scrollTop = 0;

      initFrostCanvas();

      frostRafResizeId = window.requestAnimationFrame(() => {
        frostRafResizeId = null;
        if (dom.modal.hidden || dom.modal.dataset.mode !== "ventana") return;
        if (!isFrostWiping && !isFrostCleared && frostClearedCount === 0 && dom.frostPane) {
          const rect = typeof dom.frostPane.getBoundingClientRect === "function"
            ? dom.frostPane.getBoundingClientRect()
            : null;
          if (
            rect &&
            rect.width > 0 &&
            rect.height > 0 &&
            (Math.abs(Math.round(rect.width) - frostWidth) > 2 ||
              Math.abs(Math.round(rect.height) - frostHeight) > 2)
          ) {
            initFrostCanvas();
          }
        }
        if (dom.frostCanvas) dom.frostCanvas.focus();
      });
      return;
    }

    if (dom.windowStage) {
      dom.windowStage.hidden = true;
    }

    // 0000. Vista interactiva "Casita de Jengibre Armable" (tipoVista: "jengibre")
    if (isGingerView(item) && dom.gingerStage) {
      dom.modal.dataset.mode = "jengibre";
      dom.modal.setAttribute("aria-labelledby", "ginger-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      if (dom.slotStage) dom.slotStage.hidden = true;
      dom.gingerStage.hidden = false;
      resetGingerView();

      if (dom.gingerDayLabel) dom.gingerDayLabel.textContent = dayLabelText;
      if (dom.gingerSpecialPill) dom.gingerSpecialPill.hidden = !item.especial;

      if (dom.gingerTypeBadge) {
        if (item.tipo) {
          dom.gingerTypeBadge.textContent = item.tipo;
          dom.gingerTypeBadge.hidden = false;
        } else {
          dom.gingerTypeBadge.hidden = true;
        }
      }

      if (dom.gingerTitle) dom.gingerTitle.textContent = item.titulo || "Nuestra casita de jengibre";
      if (dom.gingerMessage) dom.gingerMessage.textContent = item.mensaje;

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.gingerLink && dom.gingerLinkWrap) {
        dom.gingerLink.href = item.linkUrl;
        if (dom.gingerLinkText) {
          dom.gingerLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.gingerLinkWrap.hidden = false;
      } else if (dom.gingerLink && dom.gingerLinkWrap) {
        dom.gingerLink.removeAttribute("href");
        dom.gingerLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.gingerScroll) dom.gingerScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.gingerBtnParedes) dom.gingerBtnParedes.focus();
      });
      return;
    }

    if (dom.gingerStage) {
      dom.gingerStage.hidden = true;
    }

    // 000. Vista interactiva "Máquina Tragaperras" (tipoVista: "tragaperras")
    if (isSlotView(item) && dom.slotStage) {
      dom.modal.dataset.mode = "tragaperras";
      dom.modal.setAttribute("aria-labelledby", "slot-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      if (dom.jarStage) dom.jarStage.hidden = true;
      dom.slotStage.hidden = false;
      resetSlotView();

      if (dom.slotDayLabel) dom.slotDayLabel.textContent = dayLabelText;
      if (dom.slotSpecialPill) dom.slotSpecialPill.hidden = !item.especial;

      if (dom.slotTypeBadge) {
        if (item.tipo) {
          dom.slotTypeBadge.textContent = item.tipo;
          dom.slotTypeBadge.hidden = false;
        } else {
          dom.slotTypeBadge.hidden = true;
        }
      }

      if (dom.slotTitle) dom.slotTitle.textContent = item.titulo || "Tu suerte hoy";
      if (dom.slotPrizeTitle) {
        dom.slotPrizeTitle.textContent = item.premioTitulo || "✨ VALE POR 1 DESEO LIBRE ✨";
      }
      if (dom.slotMessage) dom.slotMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.slotWhatsappBtn && dom.slotWhatsappWrap) {
        dom.slotWhatsappBtn.href = waUrl;
        dom.slotWhatsappWrap.hidden = false;
      } else if (dom.slotWhatsappBtn && dom.slotWhatsappWrap) {
        dom.slotWhatsappBtn.removeAttribute("href");
        dom.slotWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.slotLink && dom.slotLinkWrap) {
        dom.slotLink.href = item.linkUrl;
        if (dom.slotLinkText) {
          dom.slotLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.slotLinkWrap.hidden = false;
      } else if (dom.slotLink && dom.slotLinkWrap) {
        dom.slotLink.removeAttribute("href");
        dom.slotLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.slotScroll) dom.slotScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.slotPullBtn) dom.slotPullBtn.focus();
      });
      return;
    }

    if (dom.slotStage) {
      dom.slotStage.hidden = true;
    }

    // 00. Vista interactiva "Frasco de Estrellas" (tipoVista: "frasco")
    if (isJarView(item) && dom.jarStage) {
      dom.modal.dataset.mode = "frasco";
      dom.modal.setAttribute("aria-labelledby", "jar-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      if (dom.vinylStage) dom.vinylStage.hidden = true;
      dom.jarStage.hidden = false;
      resetJarView();

      if (dom.jarDayLabel) dom.jarDayLabel.textContent = dayLabelText;
      if (dom.jarSpecialPill) dom.jarSpecialPill.hidden = !item.especial;

      if (dom.jarTypeBadge) {
        if (item.tipo) {
          dom.jarTypeBadge.textContent = item.tipo;
          dom.jarTypeBadge.hidden = false;
        } else {
          dom.jarTypeBadge.hidden = true;
        }
      }

      if (dom.jarTitle) dom.jarTitle.textContent = item.titulo || "Frasco de estrellas";

      jarNotes = item.notas.length > 0
        ? item.notas.slice()
        : (item.mensaje ? [item.mensaje] : []);
      jarFinalText = item.mensajeFinal || "";
      jarDiscoveredCount = 0;
      jarCurrentIndex = -1;

      buildJarPips(jarNotes.length);
      renderJarState({ animateCard: false });

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.jarLink && dom.jarLinkWrap) {
        dom.jarLink.href = item.linkUrl;
        if (dom.jarLinkText) {
          dom.jarLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.jarLinkWrap.hidden = false;
      } else if (dom.jarLink && dom.jarLinkWrap) {
        dom.jarLink.removeAttribute("href");
        dom.jarLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.jarScroll) dom.jarScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.jarTrigger) dom.jarTrigger.focus();
      });
      return;
    }

    if (dom.jarStage) {
      dom.jarStage.hidden = true;
    }

    // 0a. Vista interactiva de Vinilo / Tocadiscos (tipoVista: "vinilo")
    if (isVinylView(item) && dom.vinylStage) {
      dom.modal.dataset.mode = "vinilo";
      dom.modal.setAttribute("aria-labelledby", "vinyl-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      if (dom.hugStage) dom.hugStage.hidden = true;
      dom.vinylStage.hidden = false;
      resetVinylView();
      currentVinylItem = item;

      if (dom.vinylSceneDay) dom.vinylSceneDay.textContent = dayLabelText;
      if (dom.vinylDayLabel) dom.vinylDayLabel.textContent = dayLabelText;
      if (dom.vinylSpecialPill) dom.vinylSpecialPill.hidden = !item.especial;

      if (dom.vinylTypeBadge) {
        if (item.tipo) {
          dom.vinylTypeBadge.textContent = item.tipo;
          dom.vinylTypeBadge.hidden = false;
        } else {
          dom.vinylTypeBadge.hidden = true;
        }
      }

      const displayTitle = item.cancion || item.titulo;
      if (dom.vinylTitle) dom.vinylTitle.textContent = displayTitle;
      if (dom.vinylArtist) {
        dom.vinylArtist.textContent = item.artista;
        dom.vinylArtist.hidden = !item.artista;
      }

      if (dom.vinylSleeveFallbackTitle) {
        dom.vinylSleeveFallbackTitle.textContent = displayTitle || "Vinilo especial";
      }
      if (dom.vinylSleeveFallbackArtist) {
        dom.vinylSleeveFallbackArtist.textContent = item.artista || "EDICIÓN ESPECIAL";
      }
      if (dom.vinylStamp) {
        dom.vinylStamp.textContent =
          item.dia === 4
            ? "33 RPM ✦ BALAS PERDIDAS"
            : `33 RPM ✦ VINILO NOCTURNO · DÍA ${item.dia}`;
      }

      const coverSrc = item.portada || item.imagen;
      const coverAlt = item.artista
        ? `Portada de ${displayTitle} — ${item.artista}`
        : displayTitle || `Portada del día ${item.dia}`;
      applyVinylCoverTarget(dom.vinylCover, dom.vinylCoverFallback, coverSrc, coverAlt);
      applyVinylCoverTarget(dom.vinylPeekCover, dom.vinylPeekFallback, coverSrc, coverAlt);
      applyVinylCoverTarget(dom.vinylSleeveCover, dom.vinylSleeveFallback, coverSrc, coverAlt);

      if (dom.vinylMessage) {
        dom.vinylMessage.textContent = item.mensaje;
        dom.vinylMessage.hidden = !item.mensaje;
      }

      renderVinylFragmentBadge(item.fragmentoVinilo);
      setupVinylPlayer(item.audio);

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.vinylLink && dom.vinylLinkWrap) {
        dom.vinylLink.href = item.linkUrl;
        if (dom.vinylLinkText) {
          dom.vinylLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.vinylLinkWrap.hidden = false;
      } else if (dom.vinylLink && dom.vinylLinkWrap) {
        dom.vinylLink.removeAttribute("href");
        dom.vinylLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.vinylScroll) dom.vinylScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.vinylDropTrigger) dom.vinylDropTrigger.focus();
      });
      return;
    }

    if (dom.vinylStage) {
      dom.vinylStage.hidden = true;
    }

    // 0b. Vista interactiva "Mantén presionado para un abrazo" + Nota de voz (tipoVista: "abrazo")
    if (isHugView(item) && dom.hugStage) {
      dom.modal.dataset.mode = "abrazo";
      dom.modal.setAttribute("aria-labelledby", "hug-card-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      if (dom.polaroidStage) dom.polaroidStage.hidden = true;
      dom.hugStage.hidden = false;
      resetHugView();

      if (dom.hugDayLabel) dom.hugDayLabel.textContent = dayLabelText;
      if (dom.hugCardDay) dom.hugCardDay.textContent = dayLabelText;
      if (dom.hugCardSpecial) dom.hugCardSpecial.hidden = !item.especial;

      if (dom.hugCardType) {
        if (item.tipo) {
          dom.hugCardType.textContent = item.tipo;
          dom.hugCardType.hidden = false;
        } else {
          dom.hugCardType.hidden = true;
        }
      }

      if (dom.hugCardTitle) dom.hugCardTitle.textContent = item.titulo;
      if (dom.hugCardMessage) dom.hugCardMessage.textContent = item.mensaje;

      if (item.imagen && dom.hugCardImage && dom.hugCardFigure) {
        dom.hugCardImage.src = item.imagen;
        dom.hugCardImage.alt = item.titulo || `Imagen del día ${item.dia}`;
        dom.hugCardFigure.hidden = false;
      } else if (dom.hugCardImage && dom.hugCardFigure) {
        dom.hugCardImage.removeAttribute("src");
        dom.hugCardImage.alt = "";
        dom.hugCardFigure.hidden = true;
      }

      setupVoicePlayer(item.audio);

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.hugCardLink && dom.hugCardLinkWrap) {
        dom.hugCardLink.href = item.linkUrl;
        if (dom.hugCardLinkText) {
          dom.hugCardLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.hugCardLinkWrap.hidden = false;
      } else if (dom.hugCardLink && dom.hugCardLinkWrap) {
        dom.hugCardLink.removeAttribute("href");
        dom.hugCardLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();

      window.requestAnimationFrame(() => {
        if (dom.hugTrigger) dom.hugTrigger.focus();
      });
      return;
    }

    if (dom.hugStage) {
      dom.hugStage.hidden = true;
    }

    // 1. Vista interactiva de Polaroids (tipoVista: "polaroids")
    if (isPolaroidsView(item) && dom.polaroidStage) {
      dom.modal.dataset.mode = "polaroids";
      dom.modal.setAttribute("aria-labelledby", "polaroid-title");
      if (dom.letterStage) dom.letterStage.hidden = true;
      dom.polaroidStage.hidden = false;
      resetPolaroidView();

      if (dom.cameraDayLabel) dom.cameraDayLabel.textContent = dayLabelText;
      if (dom.polaroidDayLabel) dom.polaroidDayLabel.textContent = dayLabelText;
      if (dom.polaroidSpecialPill) dom.polaroidSpecialPill.hidden = !item.especial;

      if (dom.polaroidTypeBadge) {
        if (item.tipo) {
          dom.polaroidTypeBadge.textContent = item.tipo;
          dom.polaroidTypeBadge.hidden = false;
        } else {
          dom.polaroidTypeBadge.hidden = true;
        }
      }

      if (dom.polaroidTitle) dom.polaroidTitle.textContent = item.titulo;

      const legendText = item.leyenda || item.mensaje || "";
      if (dom.polaroidLegend) {
        dom.polaroidLegend.textContent = legendText;
        dom.polaroidLegend.hidden = !legendText;
      }

      buildPolaroidCards(item.polaroids);

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.polaroidLink && dom.polaroidLinkWrap) {
        dom.polaroidLink.href = item.linkUrl;
        if (dom.polaroidLinkText) {
          dom.polaroidLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.polaroidLinkWrap.hidden = false;
      } else if (dom.polaroidLink && dom.polaroidLinkWrap) {
        dom.polaroidLink.removeAttribute("href");
        dom.polaroidLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();

      window.requestAnimationFrame(() => {
        if (dom.cameraTrigger) dom.cameraTrigger.focus();
      });
      return;
    }

    if (dom.polaroidStage) {
      dom.polaroidStage.hidden = true;
    }

    // 2. Si el regalo es tipo "Carta", mostramos el sobre interactivo 3D (intacto)
    if (isLetterType(item) && dom.letterStage) {
      dom.modal.dataset.mode = "carta";
      dom.modal.setAttribute("aria-labelledby", "letter-title");
      dom.letterStage.hidden = false;
      resetEnvelopeView();

      if (dom.envelopeDayLabel) dom.envelopeDayLabel.textContent = dayLabelText;
      if (dom.letterDayLabel) dom.letterDayLabel.textContent = dayLabelText;
      if (dom.letterSpecialPill) dom.letterSpecialPill.hidden = !item.especial;
      if (dom.letterTitle) dom.letterTitle.textContent = item.titulo;
      if (dom.letterMessage) dom.letterMessage.textContent = item.mensaje;

      if (item.imagen && dom.letterImage && dom.letterFigure) {
        dom.letterImage.src = item.imagen;
        dom.letterImage.alt = item.titulo || `Imagen del día ${item.dia}`;
        dom.letterFigure.hidden = false;
        if (typeof dom.letterImage.decode === "function") {
          dom.letterImage.decode().catch(() => {});
        }
      } else if (dom.letterImage && dom.letterFigure) {
        dom.letterImage.removeAttribute("src");
        dom.letterImage.alt = "";
        dom.letterFigure.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.letterLink && dom.letterLinkWrap) {
        dom.letterLink.href = item.linkUrl;
        if (dom.letterLinkText) {
          dom.letterLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.letterLinkWrap.hidden = false;
      } else if (dom.letterLink && dom.letterLinkWrap) {
        dom.letterLink.removeAttribute("href");
        dom.letterLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();

      window.requestAnimationFrame(() => {
        if (dom.envelopeTrigger) dom.envelopeTrigger.focus();
      });
      return;
    }

    // Modal estándar para el resto de tipos (Sorpresa, Cupón, Recuerdo, etc.)
    dom.modal.dataset.mode = "standard";
    dom.modal.setAttribute("aria-labelledby", "modal-title");
    if (dom.letterStage) {
      dom.letterStage.hidden = true;
    }

    dom.modalPanel.dataset.special = item.especial ? "true" : "false";
    dom.modalDayLabel.textContent = dayLabelText;
    dom.modalSpecialPill.hidden = !item.especial;

    if (item.tipo) {
      dom.modalTypeBadge.textContent = item.tipo;
      dom.modalTypeBadge.hidden = false;
    } else {
      dom.modalTypeBadge.hidden = true;
    }

    dom.modalTitle.textContent = item.titulo;
    dom.modalMessage.textContent = item.mensaje;

    if (item.imagen) {
      dom.modalImage.src = item.imagen;
      dom.modalImage.alt = item.titulo || `Imagen del día ${item.dia}`;
      dom.modalFigure.hidden = false;
    } else {
      dom.modalImage.removeAttribute("src");
      dom.modalImage.alt = "";
      dom.modalFigure.hidden = true;
    }

    if (item.linkUrl && isSafeUrl(item.linkUrl)) {
      dom.modalLink.href = item.linkUrl;
      dom.modalLinkText.textContent = item.linkTexto || "Abrir sorpresa";
      dom.modalLinkWrap.hidden = false;
    } else {
      dom.modalLink.removeAttribute("href");
      dom.modalLinkWrap.hidden = true;
    }

    dom.modalSparkles.innerHTML = "";
    if (isFirstOpen) {
      spawnModalSparkles();
    }

    dom.modal.hidden = false;
    document.body.classList.add("modal-open");
    starfieldController.sync();
    dom.modalPanel.scrollTop = 0;

    window.requestAnimationFrame(() => {
      dom.modalPanel.focus();
    });
  }

  function closeModal() {
    if (dom.modal.hidden) return;
    dom.modal.hidden = true;
    document.body.classList.remove("modal-open");
    starfieldController.sync();
    dom.modalSparkles.innerHTML = "";
    resetEnvelopeView();
    resetPolaroidView();
    resetHugView();
    resetVinylView();
    resetJarView();
    resetSlotView();
    resetGingerView();
    resetWindowView();
    resetSnowmanView();
    resetClawView();
    resetColaView();
    resetRadioView();
    resetNailsView();

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  function spawnModalSparkles() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const glyphs = ["✦", "✧", "❄"];
    const count = 10;
    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement("span");
      spark.className = "modal__sparkle";
      spark.textContent = glyphs[i % glyphs.length];
      spark.style.left = `${10 + Math.random() * 80}%`;
      spark.style.top = `${12 + Math.random() * 48}%`;
      spark.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
      spark.style.setProperty("--tx", `${Math.round((Math.random() - 0.5) * 70)}px`);
      spark.style.setProperty("--ty", `${Math.round(-25 - Math.random() * 55)}px`);
      dom.modalSparkles.appendChild(spark);
    }
  }

  function bindModalEvents() {
    dom.modalClose.addEventListener("click", closeModal);
    dom.modalDone.addEventListener("click", closeModal);
    dom.modalBackdrop.addEventListener("click", closeModal);

    if (dom.envelopeTrigger) {
      dom.envelopeTrigger.addEventListener("click", handleEnvelopeOpen);
    }
    if (dom.envelopeClose) {
      dom.envelopeClose.addEventListener("click", closeModal);
    }
    if (dom.letterClose) {
      dom.letterClose.addEventListener("click", closeModal);
    }
    if (dom.letterDone) {
      dom.letterDone.addEventListener("click", closeModal);
    }
    if (dom.cameraTrigger) {
      dom.cameraTrigger.addEventListener("click", handleCameraSnap);
    }
    if (dom.cameraClose) {
      dom.cameraClose.addEventListener("click", closeModal);
    }
    if (dom.polaroidClose) {
      dom.polaroidClose.addEventListener("click", closeModal);
    }
    if (dom.polaroidDone) {
      dom.polaroidDone.addEventListener("click", closeModal);
    }

    // Eventos de la vista de abrazo (mouse, touch y teclado sin menú contextual)
    if (dom.hugClose) dom.hugClose.addEventListener("click", closeModal);
    if (dom.hugCardClose) dom.hugCardClose.addEventListener("click", closeModal);
    if (dom.hugDone) dom.hugDone.addEventListener("click", closeModal);

    if (dom.hugTrigger) {
      dom.hugTrigger.addEventListener("mousedown", startHugHold);
      dom.hugTrigger.addEventListener("mouseup", stopHugHold);
      dom.hugTrigger.addEventListener("mouseleave", stopHugHold);
      dom.hugTrigger.addEventListener("touchstart", startHugHold, { passive: false });
      dom.hugTrigger.addEventListener("touchend", stopHugHold);
      dom.hugTrigger.addEventListener("touchcancel", stopHugHold);
      dom.hugTrigger.addEventListener("contextmenu", (event) => event.preventDefault());
      dom.hugTrigger.addEventListener("keydown", (event) => {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          startHugHold(event);
        }
      });
      dom.hugTrigger.addEventListener("keyup", (event) => {
        if (event.key === " " || event.key === "Enter") {
          stopHugHold();
        }
      });
    }

    window.addEventListener("mouseup", stopHugHold);
    window.addEventListener("blur", stopHugHold);

    if (dom.hugCardImage && dom.hugCardFigure) {
      dom.hugCardImage.addEventListener("error", () => {
        dom.hugCardFigure.hidden = true;
      });
    }

    // Eventos del reproductor de nota de voz
    if (dom.voicePlayBtn) {
      dom.voicePlayBtn.addEventListener("click", handleVoicePlayToggle);
    }

    if (dom.hugAudio) {
      const syncAudioDuration = () => {
        if (dom.voiceDuration && Number.isFinite(dom.hugAudio.duration) && dom.hugAudio.duration > 0) {
          dom.voiceDuration.textContent = formatAudioTime(dom.hugAudio.duration);
        }
        if (dom.voiceUnavailable) dom.voiceUnavailable.hidden = true;
      };

      dom.hugAudio.addEventListener("loadedmetadata", syncAudioDuration);
      dom.hugAudio.addEventListener("durationchange", syncAudioDuration);

      dom.hugAudio.addEventListener("timeupdate", () => {
        if (isSeekingAudio) return;
        const current = dom.hugAudio.currentTime || 0;
        const duration = dom.hugAudio.duration || 0;
        if (dom.voiceCurrent) dom.voiceCurrent.textContent = formatAudioTime(current);
        if (duration > 0) {
          if (dom.voiceDuration && dom.voiceDuration.textContent === "--:--") {
            dom.voiceDuration.textContent = formatAudioTime(duration);
          }
          setSeekVisual((current / duration) * 100);
        }
      });

      dom.hugAudio.addEventListener("ended", () => {
        if (dom.voicePlayer) dom.voicePlayer.classList.remove("is-playing");
        if (dom.voicePlayBtn) dom.voicePlayBtn.setAttribute("aria-label", "Reproducir nota de voz");
        dom.hugAudio.currentTime = 0;
        if (dom.voiceCurrent) dom.voiceCurrent.textContent = "0:00";
        setSeekVisual(0);
      });

      dom.hugAudio.addEventListener("error", () => {
        markAudioUnavailable();
      });
    }

    if (dom.voiceSeek && dom.hugAudio) {
      dom.voiceSeek.addEventListener("mousedown", () => { isSeekingAudio = true; });
      dom.voiceSeek.addEventListener("touchstart", () => { isSeekingAudio = true; }, { passive: true });
      dom.voiceSeek.addEventListener("mouseup", () => { isSeekingAudio = false; });
      dom.voiceSeek.addEventListener("touchend", () => { isSeekingAudio = false; });
      dom.voiceSeek.addEventListener("input", () => {
        const pct = Number(dom.voiceSeek.value) || 0;
        setSeekVisual(pct);
        const duration = dom.hugAudio.duration || 0;
        if (duration > 0) {
          const targetTime = (pct / 100) * duration;
          dom.hugAudio.currentTime = targetTime;
          if (dom.voiceCurrent) dom.voiceCurrent.textContent = formatAudioTime(targetTime);
        }
      });
    }

    dom.modalImage.addEventListener("error", () => {
      dom.modalFigure.hidden = true;
    });

    if (dom.letterImage && dom.letterFigure) {
      dom.letterImage.addEventListener("error", () => {
        dom.letterFigure.hidden = true;
      });
    }

    // Eventos de la vista de Vinilo / Tocadiscos (pantalla previa + reproductor)
    if (dom.vinylSceneClose) dom.vinylSceneClose.addEventListener("click", closeModal);
    if (dom.vinylDropTrigger) dom.vinylDropTrigger.addEventListener("click", handleVinylDrop);
    if (dom.vinylClose) dom.vinylClose.addEventListener("click", closeModal);
    if (dom.vinylDone) dom.vinylDone.addEventListener("click", closeModal);
    if (dom.vinylPlayBtn) dom.vinylPlayBtn.addEventListener("click", handleVinylPlayToggle);
    if (dom.vinylDiscBtn) dom.vinylDiscBtn.addEventListener("click", handleVinylPlayToggle);

    if (dom.vinylCover) {
      dom.vinylCover.addEventListener("error", () => {
        dom.vinylCover.hidden = true;
        if (dom.vinylCoverFallback) dom.vinylCoverFallback.hidden = false;
      });
    }
    if (dom.vinylPeekCover) {
      dom.vinylPeekCover.addEventListener("error", () => {
        dom.vinylPeekCover.hidden = true;
        if (dom.vinylPeekFallback) dom.vinylPeekFallback.hidden = false;
      });
    }
    if (dom.vinylSleeveCover) {
      dom.vinylSleeveCover.addEventListener("error", () => {
        dom.vinylSleeveCover.hidden = true;
        if (dom.vinylSleeveFallback) dom.vinylSleeveFallback.hidden = false;
      });
    }

    if (dom.vinylAudio) {
      const syncVinylDuration = () => {
        if (dom.vinylDuration && Number.isFinite(dom.vinylAudio.duration) && dom.vinylAudio.duration > 0) {
          dom.vinylDuration.textContent = formatAudioTime(dom.vinylAudio.duration);
        }
        if (dom.vinylUnavailable) dom.vinylUnavailable.hidden = true;
      };

      dom.vinylAudio.addEventListener("loadedmetadata", syncVinylDuration);
      dom.vinylAudio.addEventListener("durationchange", syncVinylDuration);

      dom.vinylAudio.addEventListener("timeupdate", () => {
        if (isSeekingVinyl) return;
        const current = dom.vinylAudio.currentTime || 0;
        const duration = dom.vinylAudio.duration || 0;
        if (dom.vinylCurrent) dom.vinylCurrent.textContent = formatAudioTime(current);
        if (duration > 0) {
          if (dom.vinylDuration && dom.vinylDuration.textContent === "--:--") {
            dom.vinylDuration.textContent = formatAudioTime(duration);
          }
          setVinylSeekVisual((current / duration) * 100);
        }
      });

      dom.vinylAudio.addEventListener("ended", () => {
        if (dom.turntable) dom.turntable.classList.remove("is-playing");
        if (dom.vinylPlayer) dom.vinylPlayer.classList.remove("is-playing");
        if (dom.vinylPlayBtn) dom.vinylPlayBtn.setAttribute("aria-label", "Reproducir canción");
        if (dom.vinylDiscBtn) dom.vinylDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
        dom.vinylAudio.currentTime = 0;
        if (dom.vinylCurrent) dom.vinylCurrent.textContent = "0:00";
        setVinylSeekVisual(0);
      });

      dom.vinylAudio.addEventListener("error", () => {
        markVinylUnavailable();
      });
    }

    if (dom.vinylSeek && dom.vinylAudio) {
      dom.vinylSeek.addEventListener("mousedown", () => { isSeekingVinyl = true; });
      dom.vinylSeek.addEventListener("touchstart", () => { isSeekingVinyl = true; }, { passive: true });
      dom.vinylSeek.addEventListener("mouseup", () => { isSeekingVinyl = false; });
      dom.vinylSeek.addEventListener("touchend", () => { isSeekingVinyl = false; });
      dom.vinylSeek.addEventListener("change", () => { isSeekingVinyl = false; });
      dom.vinylSeek.addEventListener("input", () => {
        const pct = Number(dom.vinylSeek.value) || 0;
        setVinylSeekVisual(pct);
        const duration = dom.vinylAudio.duration || 0;
        if (duration > 0) {
          const targetTime = (pct / 100) * duration;
          dom.vinylAudio.currentTime = targetTime;
          if (dom.vinylCurrent) dom.vinylCurrent.textContent = formatAudioTime(targetTime);
        }
      });
    }

    // Eventos de la vista "Frasco de Estrellas" (tipoVista: "frasco")
    if (dom.jarClose) dom.jarClose.addEventListener("click", closeModal);
    if (dom.jarDone) dom.jarDone.addEventListener("click", closeModal);
    if (dom.jarTrigger) dom.jarTrigger.addEventListener("click", handleJarPull);
    if (dom.jarNextStar) dom.jarNextStar.addEventListener("click", handleJarPull);
    if (dom.jarPrevBtn) dom.jarPrevBtn.addEventListener("click", handleJarPrev);
    if (dom.jarNextBtn) dom.jarNextBtn.addEventListener("click", handleJarNext);

    // Eventos de la vista "Máquina Tragaperras" (tipoVista: "tragaperras")
    if (dom.slotClose) dom.slotClose.addEventListener("click", closeModal);
    if (dom.slotDone) dom.slotDone.addEventListener("click", closeModal);
    if (dom.slotPullBtn) dom.slotPullBtn.addEventListener("click", handleSlotPull);
    if (dom.slotLever) dom.slotLever.addEventListener("click", handleSlotPull);

    // Eventos de la vista "Casita de Jengibre Armable" (tipoVista: "jengibre")
    if (dom.gingerClose) dom.gingerClose.addEventListener("click", closeModal);
    if (dom.gingerDone) dom.gingerDone.addEventListener("click", closeModal);
    if (dom.gingerDoorBtn) dom.gingerDoorBtn.addEventListener("click", handleGingerDoorOpen);

    const gingerButtons = [
      ["paredes", dom.gingerBtnParedes],
      ["techo", dom.gingerBtnTecho],
      ["puerta", dom.gingerBtnPuerta],
      ["dulces", dom.gingerBtnDulces],
      ["luces", dom.gingerBtnLuces]
    ];
    gingerButtons.forEach(([pieceId, btn]) => {
      if (btn) {
        btn.addEventListener("pointerdown", (event) => startGingerDrag(pieceId, btn, event));
        btn.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            placeGingerPiece(pieceId);
          }
        });
      }
    });

    // Eventos de la vista "Ventana Empañada" (tipoVista: "ventana")
    if (dom.windowClose) dom.windowClose.addEventListener("click", closeModal);
    if (dom.windowDone) dom.windowDone.addEventListener("click", closeModal);

    if (dom.frostCanvas) {
      dom.frostCanvas.addEventListener("pointerdown", handleFrostPointerDown, { passive: false });
      dom.frostCanvas.addEventListener("pointermove", handleFrostPointerMove, { passive: false });
      dom.frostCanvas.addEventListener("pointerup", handleFrostPointerUp);
      dom.frostCanvas.addEventListener("pointercancel", handleFrostPointerUp);
      dom.frostCanvas.addEventListener("lostpointercapture", handleFrostPointerUp);
      dom.frostCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
      dom.frostCanvas.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          completeFrostClear();
        }
      });
    }

    window.addEventListener("resize", () => {
      if (
        !dom.modal.hidden &&
        dom.modal.dataset.mode === "ventana" &&
        !isFrostWiping &&
        !isFrostCleared &&
        frostClearedCount === 0
      ) {
        initFrostCanvas();
      }
    });

    // Eventos de la vista "Muñeco de Nieve Armable" (tipoVista: "muneco")
    if (dom.snowmanClose) dom.snowmanClose.addEventListener("click", closeModal);
    if (dom.snowmanDone) dom.snowmanDone.addEventListener("click", closeModal);
    if (dom.snowmanChestBtn) dom.snowmanChestBtn.addEventListener("click", handleSnowmanChestOpen);

    const snowmanButtons = [
      ["base", dom.snowmanBtnBase],
      ["pecho", dom.snowmanBtnPecho],
      ["cabeza", dom.snowmanBtnCabeza],
      ["cara", dom.snowmanBtnCara],
      ["bufanda", dom.snowmanBtnBufanda],
      ["sombrero", dom.snowmanBtnSombrero]
    ];
    snowmanButtons.forEach(([pieceId, btn]) => {
      if (btn) {
        btn.addEventListener("pointerdown", (event) => startSnowmanDrag(pieceId, btn, event));
        btn.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            placeSnowmanPiece(pieceId);
          }
        });
      }
    });

    // Eventos de la vista "Máquina de Garra" (Claw Machine, tipoVista: "garra")
    if (dom.clawClose) dom.clawClose.addEventListener("click", closeModal);
    if (dom.clawDone) dom.clawDone.addEventListener("click", closeModal);
    if (dom.clawDropBtn) dom.clawDropBtn.addEventListener("click", handleClawDrop);

    if (dom.clawLeftBtn) {
      dom.clawLeftBtn.addEventListener("pointerdown", (event) => startClawMove(-1, event), { passive: false });
      dom.clawLeftBtn.addEventListener("pointerup", stopClawMove);
      dom.clawLeftBtn.addEventListener("pointercancel", stopClawMove);
      dom.clawLeftBtn.addEventListener("pointerleave", stopClawMove);
      dom.clawLeftBtn.addEventListener("contextmenu", (event) => event.preventDefault());
    }
    if (dom.clawRightBtn) {
      dom.clawRightBtn.addEventListener("pointerdown", (event) => startClawMove(1, event), { passive: false });
      dom.clawRightBtn.addEventListener("pointerup", stopClawMove);
      dom.clawRightBtn.addEventListener("pointercancel", stopClawMove);
      dom.clawRightBtn.addEventListener("pointerleave", stopClawMove);
      dom.clawRightBtn.addEventListener("contextmenu", (event) => event.preventDefault());
    }
    window.addEventListener("pointerup", stopClawMove);
    window.addEventListener("blur", stopClawMove);

    // Eventos de la vista "Botella de Coca-Cola Agitada" (tipoVista: "cocacola")
    if (dom.colaClose) dom.colaClose.addEventListener("click", closeModal);
    if (dom.colaDone) dom.colaDone.addEventListener("click", closeModal);

    if (dom.colaTrigger) {
      dom.colaTrigger.addEventListener("pointerdown", handleColaPointerDown, { passive: false });
      dom.colaTrigger.addEventListener("pointermove", handleColaPointerMove, { passive: false });
      dom.colaTrigger.addEventListener("pointerup", handleColaPointerUp);
      dom.colaTrigger.addEventListener("pointercancel", handleColaPointerUp);
      dom.colaTrigger.addEventListener("click", () => {
        if (!isColaPopped) triggerColaPop();
      });
      dom.colaTrigger.addEventListener("contextmenu", (event) => event.preventDefault());
      dom.colaTrigger.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " " || event.key === "ArrowUp") {
          event.preventDefault();
          triggerColaPop();
        }
      });
    }

    // Eventos de la vista "Radio Retro -> Vinilo" (tipoVista: "radio_vinilo")
    if (dom.radioSceneClose) dom.radioSceneClose.addEventListener("click", closeModal);
    if (dom.radioClose) dom.radioClose.addEventListener("click", closeModal);
    if (dom.radioDone) dom.radioDone.addEventListener("click", closeModal);
    if (dom.radioPlayBtn) dom.radioPlayBtn.addEventListener("click", handleRadioPlayToggle);
    if (dom.radioDiscBtn) dom.radioDiscBtn.addEventListener("click", handleRadioPlayToggle);

    if (dom.radioSlider) {
      const handleDialInput = () => {
        updateRadioDialUI(Number(dom.radioSlider.value), { allowLock: true });
      };
      dom.radioSlider.addEventListener("input", handleDialInput);
      dom.radioSlider.addEventListener("change", handleDialInput);
    }

    if (dom.radioVinylCover) {
      dom.radioVinylCover.addEventListener("error", () => {
        dom.radioVinylCover.hidden = true;
        if (dom.radioVinylFallback) dom.radioVinylFallback.hidden = false;
      });
    }

    if (dom.radioAudio) {
      const syncRadioDuration = () => {
        if (dom.radioDuration && Number.isFinite(dom.radioAudio.duration) && dom.radioAudio.duration > 0) {
          dom.radioDuration.textContent = formatAudioTime(dom.radioAudio.duration);
        }
        if (dom.radioUnavailable) dom.radioUnavailable.hidden = true;
      };

      dom.radioAudio.addEventListener("loadedmetadata", syncRadioDuration);
      dom.radioAudio.addEventListener("durationchange", syncRadioDuration);

      dom.radioAudio.addEventListener("timeupdate", () => {
        if (isSeekingRadioAudio) return;
        const current = dom.radioAudio.currentTime || 0;
        const duration = dom.radioAudio.duration || 0;
        if (dom.radioCurrent) dom.radioCurrent.textContent = formatAudioTime(current);
        if (duration > 0) {
          if (dom.radioDuration && dom.radioDuration.textContent === "--:--") {
            dom.radioDuration.textContent = formatAudioTime(duration);
          }
          setRadioSeekVisual((current / duration) * 100);
        }
      });

      dom.radioAudio.addEventListener("ended", () => {
        if (dom.radioTurntable) dom.radioTurntable.classList.remove("is-playing");
        if (dom.radioPlayer) dom.radioPlayer.classList.remove("is-playing");
        if (dom.radioPlayBtn) dom.radioPlayBtn.setAttribute("aria-label", "Reproducir canción");
        if (dom.radioDiscBtn) dom.radioDiscBtn.setAttribute("aria-label", "Reproducir vinilo");
        dom.radioAudio.currentTime = 0;
        if (dom.radioCurrent) dom.radioCurrent.textContent = "0:00";
        setRadioSeekVisual(0);
      });

      dom.radioAudio.addEventListener("error", () => {
        markRadioUnavailable();
      });
    }

    if (dom.radioSeek && dom.radioAudio) {
      dom.radioSeek.addEventListener("mousedown", () => { isSeekingRadioAudio = true; });
      dom.radioSeek.addEventListener("touchstart", () => { isSeekingRadioAudio = true; }, { passive: true });
      dom.radioSeek.addEventListener("mouseup", () => { isSeekingRadioAudio = false; });
      dom.radioSeek.addEventListener("touchend", () => { isSeekingRadioAudio = false; });
      dom.radioSeek.addEventListener("change", () => { isSeekingRadioAudio = false; });
      dom.radioSeek.addEventListener("input", () => {
        const pct = Number(dom.radioSeek.value) || 0;
        setRadioSeekVisual(pct);
        const duration = dom.radioAudio.duration || 0;
        if (duration > 0) {
          const targetTime = (pct / 100) * duration;
          dom.radioAudio.currentTime = targetTime;
          if (dom.radioCurrent) dom.radioCurrent.textContent = formatAudioTime(targetTime);
        }
      });
    }

    // Eventos de la vista "Estudio de Uñas Navideño" (tipoVista: "unas")
    if (dom.nailsClose) dom.nailsClose.addEventListener("click", closeModal);
    if (dom.nailsDone) dom.nailsDone.addEventListener("click", closeModal);
    if (dom.nailsPaintAll) dom.nailsPaintAll.addEventListener("click", paintAllNails);
    if (dom.nailsGlitterBtn) dom.nailsGlitterBtn.addEventListener("click", toggleSelectedNailGlitter);
    if (dom.nailsCureBtn) dom.nailsCureBtn.addEventListener("click", handleNailsCure);

    getNailElements().forEach((btn, idx) => {
      if (btn) {
        btn.addEventListener("click", () => selectNail(idx));
      }
    });

    if (dom.nailsColors) {
      dom.nailsColors.addEventListener("click", (event) => {
        const target = event.target;
        const swatch = target && typeof target.closest === "function"
          ? target.closest("[data-color]")
          : target;
        const color = swatch && swatch.dataset ? swatch.dataset.color : "";
        if (color) paintSelectedNail(color);
      });
    }

    if (dom.nailsCharms) {
      dom.nailsCharms.addEventListener("click", (event) => {
        const target = event.target;
        const charmBtn = target && typeof target.closest === "function"
          ? target.closest("[data-charm]")
          : target;
        if (charmBtn && charmBtn.dataset && "charm" in charmBtn.dataset) {
          applyCharmToSelectedNail(charmBtn.dataset.charm);
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.modal.hidden) {
        closeModal();
        return;
      }
      if (!dom.modal.hidden && dom.modal.dataset.mode === "garra" && !isClawBusy && !isClawWon) {
        if (event.key === "ArrowLeft" && !event.repeat) {
          event.preventDefault();
          startClawMove(-1, null);
        } else if (event.key === "ArrowRight" && !event.repeat) {
          event.preventDefault();
          startClawMove(1, null);
        } else if (event.key === " " && !event.repeat) {
          event.preventDefault();
          handleClawDrop();
        }
      }
    });

    document.addEventListener("keyup", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        stopClawMove();
      }
    });
  }

  /* ============================================================
     CAJITA MUSICAL NAVIDEÑA SUAVE (WEB AUDIO API SIN ARCHIVOS)
     ============================================================ */
  const soundEngine = (() => {
    let audioCtx = null;
    let isPlaying = false;
    let stepTimer = null;
    let noteIndex = 0;

    // Melodía suave estilo cajita musical invernal (Hz)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 783.99, 987.77, 783.99,
      659.25, 783.99, 1046.5, 987.77,
      880.0, 783.99, 659.25, 587.33
    ];

    function ensureContext() {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return null;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    }

    function playBell(freq, duration = 1.4, volume = 0.038) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.16, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + duration + 0.05);
      harmonic.stop(now + duration + 0.05);
    }

    function tickMelody() {
      if (!isPlaying) return;
      const freq = melody[noteIndex % melody.length];
      playBell(freq, 1.5, 0.032);
      noteIndex += 1;
      stepTimer = window.setTimeout(tickMelody, 620);
    }

    function toggle() {
      if (isPlaying) {
        isPlaying = false;
        if (stepTimer !== null) {
          window.clearTimeout(stepTimer);
          stepTimer = null;
        }
        return false;
      }

      const ctx = ensureContext();
      if (!ctx) return false;

      isPlaying = true;
      tickMelody();
      return true;
    }

    function playOpenChime() {
      if (!isPlaying) return;
      playBell(783.99, 0.7, 0.045);
      window.setTimeout(() => playBell(1046.5, 1.0, 0.042), 95);
    }

    function playLockedTap() {
      if (!isPlaying) return;
      playBell(329.63, 0.22, 0.028);
    }

    function stop() {
      if (!isPlaying) return;
      isPlaying = false;
      if (stepTimer !== null) {
        window.clearTimeout(stepTimer);
        stepTimer = null;
      }
      if (dom.soundToggle) {
        dom.soundToggle.classList.remove("is-playing");
        dom.soundToggle.setAttribute("aria-pressed", "false");
        dom.soundToggle.setAttribute("aria-label", "Activar sonido navideño");
      }
    }

    function playShutterClick() {
      if (!isPlaying) return;
      playBell(1320, 0.06, 0.036);
      window.setTimeout(() => playBell(980, 0.09, 0.03), 45);
    }

    return { toggle, stop, playOpenChime, playLockedTap, playShutterClick };
  })();

  function bindSoundButton() {
    if (!dom.soundToggle) return;
    dom.soundToggle.addEventListener("click", () => {
      const active = soundEngine.toggle();
      dom.soundToggle.classList.toggle("is-playing", active);
      dom.soundToggle.setAttribute("aria-pressed", active ? "true" : "false");
      dom.soundToggle.setAttribute(
        "aria-label",
        active ? "Silenciar sonido navideño" : "Activar sonido navideño"
      );
    });
  }

  /* ============================================================
     FONDO ANIMADO "SALÓN GLAM NAVIDEÑO": DESTELLOS DORADO Y ROSA PERLA
     ============================================================ */
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = ["#FDE047", "#FACC15", "#FBCFE8", "#FFF1F2"];
    const driftColors = ["#FDE047", "#FBCFE8", "#FFF1F2", "#F472B6"];
    const FRAME_INTERVAL = 33; // ~30 fps: suave y fluido para GPU y batería

    let width = 0;
    let height = 0;
    let stars = [];
    let drifters = [];
    let rafId = null;
    let lastFrameAt = 0;
    let resizeTimer = null;

    function shouldAnimate() {
      return (
        !prefersReducedMotion &&
        !document.hidden &&
        !document.body.classList.contains("intro-open") &&
        !document.body.classList.contains("modal-open")
      );
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.max(36, Math.min(72, Math.floor((width * height) / 18000)));
      stars = Array.from({ length: starCount }, () => {
        const isSilver = Math.random() < 0.58;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isSilver ? 0.65 + Math.random() * 0.95 : 0.75 + Math.random() * 1.0,
          baseAlpha: isSilver ? 0.22 + Math.random() * 0.36 : 0.24 + Math.random() * 0.34,
          twinkleSpeed: 0.45 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          color: isSilver
            ? palette[Math.random() < 0.6 ? 0 : 1]
            : palette[Math.random() < 0.65 ? 2 : 3]
        };
      });

      const driftCount = Math.max(10, Math.min(18, Math.floor(width / 62)));
      drifters = Array.from({ length: driftCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.9 + Math.random() * 1.15,
        speedY: 0.2 + Math.random() * 0.36,
        swayAmp: 0.14 + Math.random() * 0.26,
        swaySpeed: 0.38 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.22,
        color: driftColors[Math.floor(Math.random() * driftColors.length)]
      }));

      drawFrame(performance.now(), false);
    }

    function drawFrame(now, animate) {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = animate ? 0.48 + 0.52 * Math.sin(t * s.twinkleSpeed + s.phase) : 0.85;
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < drifters.length; i += 1) {
        const d = drifters[i];
        if (animate) {
          d.y += d.speedY;
          d.x += Math.sin(t * d.swaySpeed + d.phase) * d.swayAmp;
          if (d.y > height + 8) {
            d.y = -8;
            d.x = Math.random() * width;
          }
          if (d.x < -8) d.x = width + 8;
          if (d.x > width + 8) d.x = -8;
        }

        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (!shouldAnimate()) {
        rafId = null;
        return;
      }

      if (now - lastFrameAt >= FRAME_INTERVAL) {
        lastFrameAt = now;
        drawFrame(now, true);
      }

      rafId = window.requestAnimationFrame(loop);
    }

    function sync() {
      if (shouldAnimate()) {
        if (rafId === null) {
          lastFrameAt = performance.now();
          rafId = window.requestAnimationFrame(loop);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    starfieldController = { sync };
    resize();
    sync();

    window.addEventListener("resize", () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });
    document.addEventListener("visibilitychange", sync);
  }

  /* ============================================================
     PANTALLA INICIAL: ENVOLTORIO INTERACTIVO (5 TOQUES)
     ============================================================ */
  function isIntroAlreadyOpened() {
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function markIntroOpened() {
    // En modo prueba (?test=1 o ?intro=1) no ensuciamos el localStorage del link normal
    if (IS_TEST_MODE || IS_INTRO_FORCED) return;
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, "true");
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  function initGiftIntro() {
    const overlay = dom.giftIntro;
    if (!overlay) return;

    if (!IS_INTRO_FORCED && isIntroAlreadyOpened()) {
      overlay.remove();
      document.body.classList.remove("intro-open");
      return;
    }

    document.documentElement.classList.remove("skip-intro");
    document.body.classList.add("intro-open");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = dom.giftIntroDots
      ? Array.from(dom.giftIntroDots.children)
      : [];

    let taps = 0;
    let isOpening = false;

    if (dom.giftIntroHint) {
      dom.giftIntroHint.textContent = INTRO_MESSAGES[0];
    }

    function retriggerClass(el, className) {
      if (!el) return;
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
    }

    function spawnIntroSparks(count, minRadius, maxRadius) {
      if (!dom.giftIntroSparks || prefersReducedMotion) return;
      const glyphs = ["✦", "✧", "★", "✦", "•"];

      for (let i = 0; i < count; i += 1) {
        const spark = document.createElement("span");
        spark.className = "gift-spark";
        spark.textContent = glyphs[i % glyphs.length];

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const distance = minRadius + Math.random() * (maxRadius - minRadius);
        const dx = Math.round(Math.cos(angle) * distance);
        const dy = Math.round(Math.sin(angle) * distance);
        const rot = Math.round((Math.random() - 0.5) * 260);
        const size = Math.round(11 + Math.random() * 12);
        const dur = Math.round(520 + Math.random() * 380);
        const scale = (0.85 + Math.random() * 0.65).toFixed(2);

        spark.style.setProperty("--dx", `${dx}px`);
        spark.style.setProperty("--dy", `${dy}px`);
        spark.style.setProperty("--rot", `${rot}deg`);
        spark.style.setProperty("--size", `${size}px`);
        spark.style.setProperty("--dur", `${dur}ms`);
        spark.style.setProperty("--scale", scale);

        const removeSpark = () => {
          if (spark.parentNode) spark.remove();
        };
        spark.addEventListener("animationend", removeSpark);
        window.setTimeout(removeSpark, dur + 120);

        dom.giftIntroSparks.appendChild(spark);
      }
    }

    function handleIntroTap() {
      if (isOpening) return;
      taps += 1;

      if (dots[taps - 1]) {
        dots[taps - 1].classList.add("is-lit");
      }

      if (taps < INTRO_REQUIRED_TAPS) {
        overlay.dataset.taps = String(taps);
        retriggerClass(dom.giftIntroBow, "is-bouncing");
        retriggerClass(dom.giftIntroTag, "is-swinging");

        if (dom.giftIntroHint) {
          dom.giftIntroHint.textContent = INTRO_MESSAGES[taps];
          retriggerClass(dom.giftIntroHint, "is-pop");
        }

        spawnIntroSparks(7 + taps, 55, 130 + taps * 16);
        return;
      }

      // Toque 5: desatar listones/moño, explosión de destellos y abrir puertas
      isOpening = true;
      overlay.dataset.taps = String(INTRO_REQUIRED_TAPS);
      markIntroOpened();
      spawnIntroSparks(20, 75, 220);
      overlay.classList.add("is-opening");

      const finishDelay = prefersReducedMotion ? 30 : 980;
      window.setTimeout(() => {
        document.body.classList.remove("intro-open");
        overlay.remove();
        starfieldController.sync();
      }, finishDelay);
    }

    if (dom.giftIntroBow) {
      dom.giftIntroBow.addEventListener("animationend", () => {
        dom.giftIntroBow.classList.remove("is-bouncing");
      });
    }

    if (dom.giftIntroTag) {
      dom.giftIntroTag.addEventListener("animationend", () => {
        dom.giftIntroTag.classList.remove("is-swinging");
      });
    }

    overlay.addEventListener("click", handleIntroTap);
    overlay.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleIntroTap();
      }
    });
  }

  /* ============================================================
     INICIALIZACIÓN
     ============================================================ */
  function init() {
    if (IS_TEST_MODE && dom.testBadge) {
      dom.testBadge.hidden = false;
    }

    initGiftIntro();
    bindSoundButton();
    bindModalEvents();
    buildCalendar();
    updateCalendar();
    initStarfield();

    window.setInterval(updateCalendar, 1000);
  }

  init();
})();
