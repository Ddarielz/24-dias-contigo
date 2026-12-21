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

  // Todos los días respetan su horario oficial de desbloqueo (06:00:00-07:00)
  const MANUALLY_UNLOCKED_DAYS = new Set([]);

  // Clave separada en modo prueba para no alterar el progreso real
  const STORAGE_KEY = IS_TEST_MODE
    ? "advent_2026_opened_days_test"
    : "advent_2026_opened_days";
  const FRAGMENTS_STORAGE_KEY = IS_TEST_MODE
    ? "vinilo_fragmentos_test"
    : "vinilo_fragmentos";
  const TIMELINE_RESET_KEY = "doom_timeline_restored_v1";
  const DOOM_TIMELINE_RESET_DAYS = new Set([14, 15, 16, 17, 18, 19, 20]);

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
    xmasActivateBtn: document.getElementById("xmas-activate-btn"),
    xmasActivateLabel: document.getElementById("xmas-activate-label"),
    testBadge: document.getElementById("test-badge"),
    bgMusic: document.getElementById("bg-music"),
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
    modalPrizeTitle: document.getElementById("modal-prize-title"),
    modalFigure: document.getElementById("modal-figure"),
    modalImage: document.getElementById("modal-image"),
    modalCaption: document.getElementById("modal-caption"),
    modalMessage: document.getElementById("modal-message"),
    modalWhatsappWrap: document.getElementById("modal-whatsapp-wrap"),
    modalWhatsappBtn: document.getElementById("modal-whatsapp-btn"),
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
    envelopeSceneHint: document.getElementById("envelope-scene-hint"),
    letterSheet: document.getElementById("letter-sheet"),
    letterWaxSeal: document.getElementById("letter-wax-seal"),
    letterScroll: document.querySelector(".letter-sheet__scroll"),
    letterDayLabel: document.getElementById("letter-day-label"),
    letterSpecialPill: document.getElementById("letter-special-pill"),
    letterClose: document.getElementById("letter-close"),
    letterSubtitle: document.getElementById("letter-subtitle"),
    letterTitle: document.getElementById("letter-title"),
    letterFigure: document.getElementById("letter-figure"),
    letterImage: document.getElementById("letter-image"),
    letterCaption: document.getElementById("letter-caption"),
    letterMessage: document.getElementById("letter-message"),
    letterLinkWrap: document.getElementById("letter-link-wrap"),
    letterLink: document.getElementById("letter-link"),
    letterLinkText: document.getElementById("letter-link-text"),
    letterSign: document.getElementById("letter-sign"),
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
    vinylAlbumCover: document.getElementById("vinyl-album-cover"),
    vinylAlbumFallback: document.getElementById("vinyl-album-fallback"),
    vinylTitle: document.getElementById("vinyl-title"),
    vinylArtist: document.getElementById("vinyl-artist"),
    vinylPlayer: document.getElementById("vinyl-player"),
    vinylAudio: document.getElementById("vinyl-audio"),
    vinylSeek: document.getElementById("vinyl-seek"),
    vinylCurrent: document.getElementById("vinyl-current"),
    vinylDuration: document.getElementById("vinyl-duration"),
    vinylPlayBtn: document.getElementById("vinyl-play-btn"),
    vinylPlayLabel: document.getElementById("vinyl-play-label"),
    vinylUnavailable: document.getElementById("vinyl-unavailable"),
    vinylPrizeTitle: document.getElementById("vinyl-prize-title"),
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
    vinylWhatsappWrap: document.getElementById("vinyl-whatsapp-wrap"),
    vinylWhatsappBtn: document.getElementById("vinyl-whatsapp-btn"),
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
    nailsDone: document.getElementById("nails-done"),
    puzzleStage: document.getElementById("puzzle-stage"),
    puzzleBurst: document.getElementById("puzzle-burst"),
    puzzleEnvelopeScene: document.getElementById("puzzle-envelope-scene"),
    puzzleEnvelopeDayLabel: document.getElementById("puzzle-envelope-day-label"),
    puzzleEnvelopeClose: document.getElementById("puzzle-envelope-close"),
    puzzleEnvelopeTrigger: document.getElementById("puzzle-envelope-trigger"),
    puzzleEnvelopeHint: document.getElementById("puzzle-envelope-hint"),
    puzzleCard: document.getElementById("puzzle-card"),
    puzzleScroll: document.querySelector(".puzzle-card__scroll"),
    puzzleConfetti: document.getElementById("puzzle-confetti"),
    puzzleDayLabel: document.getElementById("puzzle-day-label"),
    puzzleSpecialPill: document.getElementById("puzzle-special-pill"),
    puzzleTypeBadge: document.getElementById("puzzle-type-badge"),
    puzzleClose: document.getElementById("puzzle-close"),
    puzzleTitle: document.getElementById("puzzle-title"),
    puzzleHint: document.getElementById("puzzle-hint"),
    puzzleCounter: document.getElementById("puzzle-counter"),
    puzzleBoardWrap: document.getElementById("puzzle-board-wrap"),
    puzzleBoard: document.getElementById("puzzle-board"),
    puzzleCompleteImg: document.getElementById("puzzle-complete-img"),
    puzzleSlot0: document.getElementById("puzzle-slot-0"),
    puzzleSlot1: document.getElementById("puzzle-slot-1"),
    puzzleSlot2: document.getElementById("puzzle-slot-2"),
    puzzleSlot3: document.getElementById("puzzle-slot-3"),
    puzzleSlot4: document.getElementById("puzzle-slot-4"),
    puzzleSlot5: document.getElementById("puzzle-slot-5"),
    puzzleSlot6: document.getElementById("puzzle-slot-6"),
    puzzleSlot7: document.getElementById("puzzle-slot-7"),
    puzzleSlot8: document.getElementById("puzzle-slot-8"),
    puzzleLetterCard: document.getElementById("puzzle-letter-card"),
    puzzleLetterHeading: document.getElementById("puzzle-letter-heading"),
    puzzleMessage: document.getElementById("puzzle-message"),
    puzzleLinkWrap: document.getElementById("puzzle-link-wrap"),
    puzzleLink: document.getElementById("puzzle-link"),
    puzzleLinkText: document.getElementById("puzzle-link-text"),
    puzzleDone: document.getElementById("puzzle-done"),
    reactorStage: document.getElementById("reactor-stage"),
    reactorIntroCard: document.getElementById("reactor-intro-card"),
    reactorIntroDayLabel: document.getElementById("reactor-intro-day-label"),
    reactorIntroClose: document.getElementById("reactor-intro-close"),
    reactorStartBtn: document.getElementById("reactor-start-btn"),
    reactorCard: document.getElementById("reactor-card"),
    reactorScroll: document.querySelector(".reactor-card__scroll"),
    reactorHoloFlash: document.getElementById("reactor-holo-flash"),
    reactorDayLabel: document.getElementById("reactor-day-label"),
    reactorSpecialPill: document.getElementById("reactor-special-pill"),
    reactorTypeBadge: document.getElementById("reactor-type-badge"),
    reactorClose: document.getElementById("reactor-close"),
    reactorTitle: document.getElementById("reactor-title"),
    reactorEnergyPanel: document.getElementById("reactor-energy-panel"),
    reactorEnergyValue: document.getElementById("reactor-energy-value"),
    reactorEnergyFill: document.getElementById("reactor-energy-fill"),
    reactorHint: document.getElementById("reactor-hint"),
    reactorCase: document.getElementById("reactor-case"),
    reactorSparks: document.getElementById("reactor-sparks"),
    reactorUnit: document.getElementById("reactor-unit"),
    reactorCoil0: document.getElementById("reactor-coil-0"),
    reactorCoil1: document.getElementById("reactor-coil-1"),
    reactorCoil2: document.getElementById("reactor-coil-2"),
    reactorCoil3: document.getElementById("reactor-coil-3"),
    reactorCoil4: document.getElementById("reactor-coil-4"),
    reactorCoil5: document.getElementById("reactor-coil-5"),
    reactorCoil6: document.getElementById("reactor-coil-6"),
    reactorCoil7: document.getElementById("reactor-coil-7"),
    reactorCoil8: document.getElementById("reactor-coil-8"),
    reactorCoil9: document.getElementById("reactor-coil-9"),
    reactorCoreBtn: document.getElementById("reactor-core-btn"),
    reactorPlaque: document.getElementById("reactor-plaque"),
    reactorHudCard: document.getElementById("reactor-hud-card"),
    reactorPrizeTitle: document.getElementById("reactor-prize-title"),
    reactorMessage: document.getElementById("reactor-message"),
    reactorWhatsappWrap: document.getElementById("reactor-whatsapp-wrap"),
    reactorWhatsappBtn: document.getElementById("reactor-whatsapp-btn"),
    reactorLinkWrap: document.getElementById("reactor-link-wrap"),
    reactorLink: document.getElementById("reactor-link"),
    reactorLinkText: document.getElementById("reactor-link-text"),
    reactorDone: document.getElementById("reactor-done"),
    lokiStage: document.getElementById("loki-stage"),
    lokiIntroCard: document.getElementById("loki-intro-card"),
    lokiIntroDayLabel: document.getElementById("loki-intro-day-label"),
    lokiIntroClose: document.getElementById("loki-intro-close"),
    lokiStartBtn: document.getElementById("loki-start-btn"),
    lokiCard: document.getElementById("loki-card"),
    lokiScroll: document.querySelector(".loki-card__scroll"),
    lokiConfetti: document.getElementById("loki-confetti"),
    lokiDayLabel: document.getElementById("loki-day-label"),
    lokiSpecialPill: document.getElementById("loki-special-pill"),
    lokiTypeBadge: document.getElementById("loki-type-badge"),
    lokiClose: document.getElementById("loki-close"),
    lokiTitle: document.getElementById("loki-title"),
    lokiRoundBadge: document.getElementById("loki-round-badge"),
    lokiPip1: document.getElementById("loki-pip-1"),
    lokiPip2: document.getElementById("loki-pip-2"),
    lokiPip3: document.getElementById("loki-pip-3"),
    lokiGuide: document.getElementById("loki-guide"),
    lokiRecruitedBadge: document.getElementById("loki-recruited-badge"),
    lokiArena: document.getElementById("loki-arena"),
    lokiPortal0: document.getElementById("loki-portal-0"),
    lokiPortal1: document.getElementById("loki-portal-1"),
    lokiPortal2: document.getElementById("loki-portal-2"),
    lokiPortal3: document.getElementById("loki-portal-3"),
    lokiRewardCard: document.getElementById("loki-reward-card"),
    lokiPrizeTitle: document.getElementById("loki-prize-title"),
    lokiMessage: document.getElementById("loki-message"),
    lokiWhatsappWrap: document.getElementById("loki-whatsapp-wrap"),
    lokiWhatsappBtn: document.getElementById("loki-whatsapp-btn"),
    lokiLinkWrap: document.getElementById("loki-link-wrap"),
    lokiLink: document.getElementById("loki-link"),
    lokiLinkText: document.getElementById("loki-link-text"),
    lokiDone: document.getElementById("loki-done"),
    wandaStage: document.getElementById("wanda-stage"),
    wandaIntroCard: document.getElementById("wanda-intro-card"),
    wandaIntroDayLabel: document.getElementById("wanda-intro-day-label"),
    wandaIntroClose: document.getElementById("wanda-intro-close"),
    wandaStartBtn: document.getElementById("wanda-start-btn"),
    wandaCard: document.getElementById("wanda-card"),
    wandaScroll: document.querySelector(".wanda-card__scroll"),
    wandaConfetti: document.getElementById("wanda-confetti"),
    wandaDayLabel: document.getElementById("wanda-day-label"),
    wandaSpecialPill: document.getElementById("wanda-special-pill"),
    wandaTypeBadge: document.getElementById("wanda-type-badge"),
    wandaClose: document.getElementById("wanda-close"),
    wandaTitle: document.getElementById("wanda-title"),
    wandaEraBadge: document.getElementById("wanda-era-badge"),
    wandaPip1: document.getElementById("wanda-pip-1"),
    wandaPip2: document.getElementById("wanda-pip-2"),
    wandaPip3: document.getElementById("wanda-pip-3"),
    wandaEraPct: document.getElementById("wanda-era-pct"),
    wandaEraFill: document.getElementById("wanda-era-fill"),
    wandaRecruitedHeader: document.getElementById("wanda-recruited-header"),
    wandaRecruitedBadge: document.getElementById("wanda-recruited-badge"),
    wandaTv: document.getElementById("wanda-tv"),
    wandaTvScreen: document.getElementById("wanda-tv-screen"),
    wandaChaosOrb: document.getElementById("wanda-chaos-orb"),
    wandaMagicSparks: document.getElementById("wanda-magic-sparks"),
    wandaEraLabel: document.getElementById("wanda-era-label"),
    wandaTvFlash: document.getElementById("wanda-tv-flash"),
    wandaChannelWrap: document.getElementById("wanda-channel-wrap"),
    wandaChannelBtn: document.getElementById("wanda-channel-btn"),
    wandaChannelText: document.getElementById("wanda-channel-text"),
    wandaGuide: document.getElementById("wanda-guide"),
    wandaRewardCard: document.getElementById("wanda-reward-card"),
    wandaPrizeTitle: document.getElementById("wanda-prize-title"),
    wandaMessage: document.getElementById("wanda-message"),
    wandaWhatsappWrap: document.getElementById("wanda-whatsapp-wrap"),
    wandaWhatsappBtn: document.getElementById("wanda-whatsapp-btn"),
    wandaLinkWrap: document.getElementById("wanda-link-wrap"),
    wandaLink: document.getElementById("wanda-link"),
    wandaLinkText: document.getElementById("wanda-link-text"),
    wandaDone: document.getElementById("wanda-done"),
    antmanStage: document.getElementById("antman-stage"),
    antmanIntroCard: document.getElementById("antman-intro-card"),
    antmanIntroDayLabel: document.getElementById("antman-intro-day-label"),
    antmanIntroClose: document.getElementById("antman-intro-close"),
    antmanStartBtn: document.getElementById("antman-start-btn"),
    antmanCard: document.getElementById("antman-card"),
    antmanScroll: document.querySelector(".antman-card__scroll"),
    antmanConfetti: document.getElementById("antman-confetti"),
    antmanDayLabel: document.getElementById("antman-day-label"),
    antmanSpecialPill: document.getElementById("antman-special-pill"),
    antmanTypeBadge: document.getElementById("antman-type-badge"),
    antmanClose: document.getElementById("antman-close"),
    antmanTitle: document.getElementById("antman-title"),
    antmanObstaclesLabel: document.getElementById("antman-obstacles-label"),
    antmanSizePill: document.getElementById("antman-size-pill"),
    antmanLives: document.getElementById("antman-lives"),
    antmanArena: document.getElementById("antman-arena"),
    antmanCanvas: document.getElementById("antman-canvas"),
    antmanGameoverOverlay: document.getElementById("antman-gameover-overlay"),
    antmanRetryBtn: document.getElementById("antman-retry-btn"),
    antmanControls: document.getElementById("antman-controls"),
    antmanShrinkBtn: document.getElementById("antman-shrink-btn"),
    antmanGrowBtn: document.getElementById("antman-grow-btn"),
    antmanGuide: document.getElementById("antman-guide"),
    antmanRecruitedBadge: document.getElementById("antman-recruited-badge"),
    antmanRewardCard: document.getElementById("antman-reward-card"),
    antmanPrizeTitle: document.getElementById("antman-prize-title"),
    antmanMessage: document.getElementById("antman-message"),
    antmanWhatsappWrap: document.getElementById("antman-whatsapp-wrap"),
    antmanWhatsappBtn: document.getElementById("antman-whatsapp-btn"),
    antmanLinkWrap: document.getElementById("antman-link-wrap"),
    antmanLink: document.getElementById("antman-link"),
    antmanLinkText: document.getElementById("antman-link-text"),
    antmanDone: document.getElementById("antman-done"),
    spideyStage: document.getElementById("spidey-stage"),
    spideyIntroCard: document.getElementById("spidey-intro-card"),
    spideyIntroDayLabel: document.getElementById("spidey-intro-day-label"),
    spideyIntroClose: document.getElementById("spidey-intro-close"),
    spideyStartBtn: document.getElementById("spidey-start-btn"),
    spideyCard: document.getElementById("spidey-card"),
    spideyScroll: document.querySelector(".spidey-card__scroll"),
    spideyConfetti: document.getElementById("spidey-confetti"),
    spideyDayLabel: document.getElementById("spidey-day-label"),
    spideySpecialPill: document.getElementById("spidey-special-pill"),
    spideyTypeBadge: document.getElementById("spidey-type-badge"),
    spideyClose: document.getElementById("spidey-close"),
    spideyTitle: document.getElementById("spidey-title"),
    spideyDronesLabel: document.getElementById("spidey-drones-label"),
    spideyComboPill: document.getElementById("spidey-combo-pill"),
    spideyLives: document.getElementById("spidey-lives"),
    spideyArena: document.getElementById("spidey-arena"),
    spideyCanvas: document.getElementById("spidey-canvas"),
    spideyGameoverOverlay: document.getElementById("spidey-gameover-overlay"),
    spideyRetryBtn: document.getElementById("spidey-retry-btn"),
    spideyGuide: document.getElementById("spidey-guide"),
    spideyRecruitedBadge: document.getElementById("spidey-recruited-badge"),
    spideyRewardCard: document.getElementById("spidey-reward-card"),
    spideyPrizeTitle: document.getElementById("spidey-prize-title"),
    spideyMessage: document.getElementById("spidey-message"),
    spideyWhatsappWrap: document.getElementById("spidey-whatsapp-wrap"),
    spideyWhatsappBtn: document.getElementById("spidey-whatsapp-btn"),
    spideyLinkWrap: document.getElementById("spidey-link-wrap"),
    spideyLink: document.getElementById("spidey-link"),
    spideyLinkText: document.getElementById("spidey-link-text"),
    spideyDone: document.getElementById("spidey-done"),
    thorStage: document.getElementById("thor-stage"),
    thorIntroCard: document.getElementById("thor-intro-card"),
    thorIntroDayLabel: document.getElementById("thor-intro-day-label"),
    thorIntroClose: document.getElementById("thor-intro-close"),
    thorStartBtn: document.getElementById("thor-start-btn"),
    thorCard: document.getElementById("thor-card"),
    thorScroll: document.querySelector(".thor-card__scroll"),
    thorConfetti: document.getElementById("thor-confetti"),
    thorDayLabel: document.getElementById("thor-day-label"),
    thorSpecialPill: document.getElementById("thor-special-pill"),
    thorTypeBadge: document.getElementById("thor-type-badge"),
    thorClose: document.getElementById("thor-close"),
    thorTitle: document.getElementById("thor-title"),
    thorShieldLabel: document.getElementById("thor-shield-label"),
    thorShieldBarFill: document.getElementById("thor-shield-bar-fill"),
    thorChargeLabel: document.getElementById("thor-charge-label"),
    thorChargeBarFill: document.getElementById("thor-charge-bar-fill"),
    thorArena: document.getElementById("thor-arena"),
    thorCanvas: document.getElementById("thor-canvas"),
    thorTapWrap: document.getElementById("thor-tap-wrap"),
    thorTapBtn: document.getElementById("thor-tap-btn"),
    thorGuide: document.getElementById("thor-guide"),
    thorRecruitedBadge: document.getElementById("thor-recruited-badge"),
    thorRewardCard: document.getElementById("thor-reward-card"),
    thorPrizeTitle: document.getElementById("thor-prize-title"),
    thorMessage: document.getElementById("thor-message"),
    thorWhatsappWrap: document.getElementById("thor-whatsapp-wrap"),
    thorWhatsappBtn: document.getElementById("thor-whatsapp-btn"),
    thorLinkWrap: document.getElementById("thor-link-wrap"),
    thorLink: document.getElementById("thor-link"),
    thorLinkText: document.getElementById("thor-link-text"),
    thorDone: document.getElementById("thor-done"),
    doomStage: document.getElementById("doom-stage"),
    doomIntroCard: document.getElementById("doom-intro-card"),
    doomIntroDayLabel: document.getElementById("doom-intro-day-label"),
    doomIntroClose: document.getElementById("doom-intro-close"),
    doomStartBtn: document.getElementById("doom-start-btn"),
    doomCard: document.getElementById("doom-card"),
    doomScroll: document.querySelector(".doom-card__scroll"),
    doomConfetti: document.getElementById("doom-confetti"),
    doomDayLabel: document.getElementById("doom-day-label"),
    doomSpecialPill: document.getElementById("doom-special-pill"),
    doomTypeBadge: document.getElementById("doom-type-badge"),
    doomClose: document.getElementById("doom-close"),
    doomTitle: document.getElementById("doom-title"),
    doomHpLabel: document.getElementById("doom-hp-label"),
    doomPhasePill: document.getElementById("doom-phase-pill"),
    doomHpFill: document.getElementById("doom-hp-fill"),
    doomArena: document.getElementById("doom-arena"),
    doomCanvas: document.getElementById("doom-canvas"),
    doomPhaseBanner: document.getElementById("doom-phase-banner"),
    doomSnapOverlay: document.getElementById("doom-snap-overlay"),
    doomSnapBtn: document.getElementById("doom-snap-btn"),
    doomTeamControls: document.getElementById("doom-team-controls"),
    doomHeroPips: document.getElementById("doom-hero-pips"),
    doomPip0: document.getElementById("doom-pip-0"),
    doomPip1: document.getElementById("doom-pip-1"),
    doomPip2: document.getElementById("doom-pip-2"),
    doomPip3: document.getElementById("doom-pip-3"),
    doomPip4: document.getElementById("doom-pip-4"),
    doomHeroBtn: document.getElementById("doom-hero-btn"),
    doomHeroBtnFill: document.getElementById("doom-hero-btn-fill"),
    doomHeroBtnLabel: document.getElementById("doom-hero-btn-label"),
    doomClashControls: document.getElementById("doom-clash-controls"),
    doomBeamBtn: document.getElementById("doom-beam-btn"),
    doomGuide: document.getElementById("doom-guide"),
    doomRecruitedBadge: document.getElementById("doom-recruited-badge"),
    doomRewardCard: document.getElementById("doom-reward-card"),
    doomPrizeTitle: document.getElementById("doom-prize-title"),
    doomMessage: document.getElementById("doom-message"),
    doomWhatsappWrap: document.getElementById("doom-whatsapp-wrap"),
    doomWhatsappBtn: document.getElementById("doom-whatsapp-btn"),
    doomLinkWrap: document.getElementById("doom-link-wrap"),
    doomLink: document.getElementById("doom-link"),
    doomLinkText: document.getElementById("doom-link-text"),
    doomDone: document.getElementById("doom-done"),
    santaStage: document.getElementById("santa-stage"),
    santaConfetti: document.getElementById("santa-confetti"),
    santaGiftScene: document.getElementById("santa-gift-scene"),
    santaSceneDay: document.getElementById("santa-scene-day"),
    santaSceneClose: document.getElementById("santa-scene-close"),
    santaGiftTrigger: document.getElementById("santa-gift-trigger"),
    santaCard: document.getElementById("santa-card"),
    santaScroll: document.querySelector(".santa-card__scroll"),
    santaDayLabel: document.getElementById("santa-day-label"),
    santaClose: document.getElementById("santa-close"),
    santaTitle: document.getElementById("santa-title"),
    santaSubtitle: document.getElementById("santa-subtitle"),
    santaPolaroid: document.getElementById("santa-polaroid"),
    santaImage: document.getElementById("santa-image"),
    santaCaption: document.getElementById("santa-caption"),
    santaMessage: document.getElementById("santa-message"),
    santaDone: document.getElementById("santa-done"),
    starphotoStage: document.getElementById("starphoto-stage"),
    starphotoParticles: document.getElementById("starphoto-particles"),
    starphotoScene: document.getElementById("starphoto-scene"),
    starphotoSceneDay: document.getElementById("starphoto-scene-day"),
    starphotoSceneClose: document.getElementById("starphoto-scene-close"),
    starphotoTrigger: document.getElementById("starphoto-trigger"),
    starphotoCard: document.getElementById("starphoto-card"),
    starphotoScroll: document.querySelector(".starphoto-card__scroll"),
    starphotoDayLabel: document.getElementById("starphoto-day-label"),
    starphotoClose: document.getElementById("starphoto-close"),
    starphotoTitle: document.getElementById("starphoto-title"),
    starphotoSubtitle: document.getElementById("starphoto-subtitle"),
    starphotoPolaroid: document.getElementById("starphoto-polaroid"),
    starphotoImage: document.getElementById("starphoto-image"),
    starphotoCaption: document.getElementById("starphoto-caption"),
    starphotoMessage: document.getElementById("starphoto-message"),
    starphotoDone: document.getElementById("starphoto-done"),
    coralineStage: document.getElementById("coraline-stage"),
    coralineParticles: document.getElementById("coraline-particles"),
    coralineDoorScene: document.getElementById("coraline-door-scene"),
    coralineSceneDay: document.getElementById("coraline-scene-day"),
    coralineSceneClose: document.getElementById("coraline-scene-close"),
    coralineKeyBtn: document.getElementById("coraline-key-btn"),
    coralineKeyLabel: document.getElementById("coraline-key-label"),
    coralineCard: document.getElementById("coraline-card"),
    coralineScroll: document.querySelector(".coraline-card__scroll"),
    coralineDayLabel: document.getElementById("coraline-day-label"),
    coralineClose: document.getElementById("coraline-close"),
    coralineTitle: document.getElementById("coraline-title"),
    coralineSubtitle: document.getElementById("coraline-subtitle"),
    coralineMessage: document.getElementById("coraline-message"),
    coralineDone: document.getElementById("coraline-done"),
    couponStage: document.getElementById("coupon-stage"),
    couponCard: document.getElementById("coupon-card"),
    couponScroll: document.querySelector(".coupon-card__scroll"),
    couponDayLabel: document.getElementById("coupon-day-label"),
    couponClose: document.getElementById("coupon-close"),
    couponTitle: document.getElementById("coupon-title"),
    couponSubtitle: document.getElementById("coupon-subtitle"),
    couponMessage: document.getElementById("coupon-message"),
    couponWhatsappWrap: document.getElementById("coupon-whatsapp-wrap"),
    couponWhatsappBtn: document.getElementById("coupon-whatsapp-btn"),
    couponDone: document.getElementById("coupon-done"),
    jackStage: document.getElementById("jack-stage"),
    jackParticles: document.getElementById("jack-particles"),
    jackIntroScene: document.getElementById("jack-intro-scene"),
    jackSceneDay: document.getElementById("jack-scene-day"),
    jackSceneClose: document.getElementById("jack-scene-close"),
    jackTrigger: document.getElementById("jack-trigger"),
    jackCard: document.getElementById("jack-card"),
    jackScroll: document.querySelector(".jack-card__scroll"),
    jackDayLabel: document.getElementById("jack-day-label"),
    jackClose: document.getElementById("jack-close"),
    jackTitle: document.getElementById("jack-title"),
    jackSubtitle: document.getElementById("jack-subtitle"),
    jackMessage: document.getElementById("jack-message"),
    jackWhatsappWrap: document.getElementById("jack-whatsapp-wrap"),
    jackWhatsappBtn: document.getElementById("jack-whatsapp-btn"),
    jackDone: document.getElementById("jack-done")
  };

  /* ============================================================
     ESTADO
     ============================================================ */
  const daysByNumber = normalizeDaysMap(typeof DIAS !== "undefined" ? DIAS : []);
  const orderedDays = BENTO_ORDER
    .map((num) => daysByNumber.get(num))
    .filter(Boolean);
  applyDoomTimelineRestoreOnce();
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
  let wasBgMusicPlayingBeforeVinyl = false;
  let vinylTimers = [];
  let isVinylPlacing = false;
  let currentVinylItem = null;
  let santaTimers = [];
  let isSantaOpening = false;
  let starphotoTimers = [];
  let isStarPhotoRevealing = false;
  let jackTimers = [];
  let isJackSnapping = false;
  let coralineTimers = [];
  let isCoralineOpening = false;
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
  let puzzleOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let puzzleSelectedSlot = null;
  let isPuzzleEnvelopeOpening = false;
  let isPuzzleSolved = false;
  let puzzleCurrentImgUrl = "";
  let puzzleLoadToken = 0;
  let puzzleTimers = [];
  const reactorChargedCoils = new Set();
  let isReactorIntroLeaving = false;
  let isReactorActivated = false;
  let reactorTimers = [];
  let lokiSlotByPortal = [0, 1, 2, 3];
  let lokiRealPortalId = 0;
  let lokiRound = 1;
  let lokiPhase = "intro";
  let isLokiIntroLeaving = false;
  let lokiTimers = [];
  let wandaEra = 1;
  let wandaProgress = 0;
  let wandaIsHolding = false;
  let wandaFingerDown = false;
  let wandaIsTransitioning = false;
  let wandaIsWon = false;
  let isWandaIntroLeaving = false;
  let wandaRafId = null;
  let wandaLastTickAt = 0;
  let wandaLastSparkAt = 0;
  let wandaLastSoundAt = 0;
  let wandaLastPointerDownAt = 0;
  let wandaActivePointerId = null;
  let wandaTimers = [];
  let antmanGameState = "idle"; // "idle" | "playing" | "gameover" | "won"
  let antmanClearedCount = 0;
  let antmanLivesCount = 3;
  let antmanSizeMode = "normal"; // "normal" | "shrink" | "grow"
  let antmanHeldMode = null;
  let antmanModeTimer = 0;
  let antmanScale = 1;
  let antmanRunPhase = 0;
  let antmanBgScroll = 0;
  let antmanShakeTimer = 0;
  let antmanShakeMag = 0;
  let antmanDamageFlash = 0;
  let antmanVictoryFlash = 0;
  let antmanObstacles = [];
  let antmanParticles = [];
  let antmanFloatTexts = [];
  let antmanStreakType = "";
  let antmanStreakCount = 0;
  let antmanRafId = null;
  let antmanLastTickAt = 0;
  let antmanLastPointerDownAt = 0;
  let isAntmanIntroLeaving = false;
  let antmanTimers = [];
  let spideyGameState = "idle"; // "idle" | "playing" | "gameover" | "won"
  let spideyDownedCount = 0;
  let spideyCombo = 0;
  let spideyLivesCount = 3;
  let spideyDrones = [];
  let spideyWebShots = [];
  let spideyLasers = [];
  let spideyParticles = [];
  let spideyFloatTexts = [];
  let spideyRaindrops = [];
  let spideyShakeTimer = 0;
  let spideyShakeMag = 0;
  let spideyDamageFlash = 0;
  let spideyVictoryFlash = 0;
  let spideySpawnCooldown = 0;
  let spideyAimX = 220;
  let spideyAimY = 120;
  let spideyRafId = null;
  let spideyLastTickAt = 0;
  let spideyNextDroneId = 1;
  let isSpideyIntroLeaving = false;
  let spideyTimers = [];
  let thorGameState = "idle"; // "idle" | "playing" | "won"
  let thorShieldHp = 3;
  let thorCharge = 0;
  let thorStrikeLockTimer = 0;
  let thorFlashAlpha = 0;
  let thorVictoryFlash = 0;
  let thorShakeTimer = 0;
  let thorShakeMag = 0;
  let thorBolts = [];
  let thorShards = [];
  let thorParticles = [];
  let thorFloatTexts = [];
  let thorRafId = null;
  let thorLastTickAt = 0;
  let thorLastPointerDownAt = 0;
  let isThorIntroLeaving = false;
  let thorTimers = [];
  let doomBattleState = "idle"; // "idle" | "phase1" | "phase2_intro" | "phase2" | "phase3_snap" | "won"
  let doomBossHp = 100;
  let doomHeroIndex = 0;
  let doomHeroCharge = 0;
  let doomArmorCracks = 0;
  let doomClashPos = 0.34;
  let doomSurgeTimer = 0;
  let doomSurgeCooldown = 1.9;
  let doomOrbs = [];
  let doomOrbSpawnTimer = 0;
  let doomHeroFx = [];
  let doomParticles = [];
  let doomDustParticles = [];
  let doomFloatTexts = [];
  let doomShockwave = 0;
  let doomFlashColor = "";
  let doomFlashAlpha = 0;
  let doomShakeTimer = 0;
  let doomShakeMag = 0;
  let doomRafId = null;
  let doomLastTickAt = 0;
  let doomLastPointerDownAt = 0;
  let isDoomIntroLeaving = false;
  let doomTimers = [];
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
        imagenPosicion: typeof item.imagenPosicion === "string"
          ? item.imagenPosicion.trim().toLowerCase()
          : "",
        pieFoto: typeof item.pieFoto === "string" ? item.pieFoto.trim() : "",
        mostrarViniloCompleto: Boolean(item.mostrarViniloCompleto),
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
     PERSISTENCIA (localStorage) + RESET ÚNICO DE LÍNEA TEMPORAL (DÍA 21)
     ============================================================ */
  function applyDoomTimelineRestoreOnce() {
    if (IS_TEST_MODE) return;
    try {
      if (window.localStorage.getItem(TIMELINE_RESET_KEY) === "true") return;

      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const restored = Array.from(
            new Set(
              parsed
                .map(Number)
                .filter(
                  (n) =>
                    Number.isInteger(n) &&
                    n >= 1 &&
                    n <= 24 &&
                    !DOOM_TIMELINE_RESET_DAYS.has(n)
                )
            )
          ).sort((a, b) => a - b);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        }
      }

      // Guardamos inmediatamente la bandera para que no se vuelvan a cerrar en recargas futuras
      window.localStorage.setItem(TIMELINE_RESET_KEY, "true");
    } catch {
      // Ignorar si el navegador bloquea localStorage
    }
  }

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
    const view = typeof item.tipoVista === "string" ? item.tipoVista.trim().toLowerCase() : "";
    if (view === "sobre-arbol" || view === "carta") return true;
    if (view === "postal") return false;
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

  function renderVinylFragmentBadge(fragmentNum, { showCompleteSummary = false } = {}) {
    if (!dom.vinylFragmentCard) return;
    const hasFragment = Number.isInteger(fragmentNum) && fragmentNum >= 1 && fragmentNum <= 3;
    if (!hasFragment && !showCompleteSummary) {
      dom.vinylFragmentCard.hidden = true;
      return;
    }

    dom.vinylFragmentCard.hidden = false;
    const unlockedCount = vinylFragments.size;
    const remaining = Math.max(0, 3 - unlockedCount);

    if (!hasFragment && showCompleteSummary) {
      if (dom.vinylFragmentTitle) {
        dom.vinylFragmentTitle.textContent =
          remaining === 0
            ? "💿 ¡Vinilo completo (3 de 3)!"
            : `Progreso del vinilo (${unlockedCount} de 3)`;
      }
      if (dom.vinylFragmentSubtitle) {
        dom.vinylFragmentSubtitle.textContent =
          remaining === 0
            ? "Reuniste los 3 fragmentos y salvaste la Navidad ✨🎄"
            : "Abre también los Días 4, 12 y 15 para iluminar los 3 fragmentos ✨";
      }
    } else if (fragmentNum === 1) {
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
      const isCurrent = (hasFragment && fragmentNum === i && isUnlocked) || (showCompleteSummary && remaining === 0);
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

  function setVinylPlayButtonUI(playing) {
    if (dom.turntable) dom.turntable.classList.toggle("is-playing", playing);
    if (dom.vinylPlayer) dom.vinylPlayer.classList.toggle("is-playing", playing);
    if (dom.vinylPlayBtn) {
      dom.vinylPlayBtn.setAttribute("aria-label", playing ? "Pausar canción" : "Escuchar canción");
    }
    if (dom.vinylPlayLabel) {
      dom.vinylPlayLabel.textContent = playing ? "⏸ Pausar" : "▶ Escuchar canción";
    }
    if (dom.vinylDiscBtn) {
      dom.vinylDiscBtn.setAttribute("aria-label", playing ? "Pausar vinilo" : "Reproducir vinilo");
    }
  }

  function resumeBgMusicAfterVinyl() {
    if (wasBgMusicPlayingBeforeVinyl) {
      wasBgMusicPlayingBeforeVinyl = false;
      soundEngine.start();
    }
  }

  function stopVinylAudio({ resumeBg = false } = {}) {
    if (dom.vinylAudio) {
      try {
        dom.vinylAudio.pause();
        dom.vinylAudio.currentTime = 0;
      } catch {
        // Ignorar en entornos sin audio real
      }
    }
    setVinylPlayButtonUI(false);
    if (dom.vinylCurrent) dom.vinylCurrent.textContent = "0:00";
    setVinylSeekVisual(0);
    isSeekingVinyl = false;
    if (resumeBg) {
      resumeBgMusicAfterVinyl();
    }
  }

  function markVinylUnavailable() {
    setVinylPlayButtonUI(false);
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
    resumeBgMusicAfterVinyl();
  }

  function setupVinylPlayer(audioSrc) {
    stopVinylAudio({ resumeBg: false });
    if (!dom.vinylPlayer || !dom.vinylAudio) return;

    if (!audioSrc) {
      dom.vinylPlayer.hidden = true;
      dom.vinylAudio.dataset.fallbackTried = "";
      dom.vinylAudio.dataset.originalSrc = "";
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

    dom.vinylAudio.dataset.fallbackTried = "";
    dom.vinylAudio.dataset.originalSrc = audioSrc;
    dom.vinylAudio.src = audioSrc;
    if (typeof dom.vinylAudio.load === "function") {
      dom.vinylAudio.load();
    }
  }

  function resetVinylView() {
    clearVinylTimers();
    stopVinylAudio({ resumeBg: true });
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

    // Pausa música de fondo recordando si estaba sonando para reanudarla al pausar o cerrar
    if (soundEngine.isActive()) {
      wasBgMusicPlayingBeforeVinyl = true;
      soundEngine.stop();
    }
    stopVoiceAudio();

    const playPromise = dom.vinylAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setVinylPlayButtonUI(true);
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return;
          if (silentOnAutoplayBlock && err && err.name === "NotAllowedError") {
            resumeBgMusicAfterVinyl();
            return;
          }
          if (!silentOnAutoplayBlock) {
            markVinylUnavailable();
          }
        });
    } else {
      setVinylPlayButtonUI(true);
    }
  }

  function handleVinylPlayToggle() {
    if (!dom.vinylAudio || !dom.vinylPlayer || (dom.vinylPlayBtn && dom.vinylPlayBtn.disabled)) return;

    if (dom.vinylAudio.paused) {
      startVinylPlayback({ silentOnAutoplayBlock: false });
    } else {
      dom.vinylAudio.pause();
      setVinylPlayButtonUI(false);
      resumeBgMusicAfterVinyl();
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
      renderVinylFragmentBadge(currentVinylItem.fragmentoVinilo, {
        showCompleteSummary: Boolean(currentVinylItem.mostrarViniloCompleto)
      });
    } else if (currentVinylItem && currentVinylItem.mostrarViniloCompleto) {
      renderVinylFragmentBadge(null, { showCompleteSummary: true });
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

  /* ============================================================
     VISTA INTERACTIVA "ROMPECABEZAS 3X3 + CARTA" (TIPO "ROMPECABEZAS" — DÍA 14)
     ============================================================ */
  function isPuzzleView(item) {
    return Boolean(
      item &&
      item.tipoVista &&
      item.tipoVista.trim().toLowerCase() === "rompecabezas"
    );
  }

  function clearPuzzleTimers() {
    puzzleTimers.forEach((id) => window.clearTimeout(id));
    puzzleTimers = [];
  }

  function getPuzzleTileElements() {
    return [
      dom.puzzleSlot0,
      dom.puzzleSlot1,
      dom.puzzleSlot2,
      dom.puzzleSlot3,
      dom.puzzleSlot4,
      dom.puzzleSlot5,
      dom.puzzleSlot6,
      dom.puzzleSlot7,
      dom.puzzleSlot8
    ];
  }

  function countPuzzleCorrect(order) {
    let count = 0;
    for (let i = 0; i < order.length; i += 1) {
      if (order[i] === i) count += 1;
    }
    return count;
  }

  function createShuffledPuzzleOrder() {
    const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (let attempt = 0; attempt < 40; attempt += 1) {
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      if (countPuzzleCorrect(arr) <= 2) {
        return arr.slice();
      }
    }
    // Respaldo determinista que nunca inicia resuelto
    return [4, 7, 1, 8, 2, 0, 5, 3, 6];
  }

  function applyPuzzleImageUrl(url, altText) {
    puzzleCurrentImgUrl = url || "";
    const cssBg = puzzleCurrentImgUrl
      ? `url("${puzzleCurrentImgUrl.replace(/"/g, '\\"')}")`
      : "";
    getPuzzleTileElements().forEach((tile) => {
      if (!tile) return;
      tile.style.backgroundImage = cssBg;
      tile.style.backgroundSize = "300% 300%";
    });
    if (dom.puzzleCompleteImg) {
      if (puzzleCurrentImgUrl) {
        dom.puzzleCompleteImg.src = puzzleCurrentImgUrl;
        dom.puzzleCompleteImg.alt = altText || "Foto completa del rompecabezas";
        dom.puzzleCompleteImg.hidden = false;
      } else {
        dom.puzzleCompleteImg.removeAttribute("src");
        dom.puzzleCompleteImg.alt = "";
        dom.puzzleCompleteImg.hidden = true;
      }
    }
  }

  function buildFallbackPuzzleArtwork() {
    try {
      const canvas = document.createElement("canvas");
      if (!canvas || typeof canvas.getContext !== "function") return "";
      const size = 720;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";

      // Fondo degradado borgoña nocturno glam con sectores bien distinguibles
      const bg = ctx.createLinearGradient(0, 0, size, size);
      bg.addColorStop(0, "#3B0D24");
      bg.addColorStop(0.45, "#1E0F17");
      bg.addColorStop(1, "#5C1130");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Resplandor cálido central y esquinas contrastantes
      const glow = ctx.createRadialGradient(size * 0.5, size * 0.46, 30, size * 0.5, size * 0.46, 320);
      glow.addColorStop(0, "rgba(250, 204, 21, 0.42)");
      glow.addColorStop(0.55, "rgba(244, 114, 182, 0.2)");
      glow.addColorStop(1, "rgba(18, 9, 14, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // Luna creciente dorada (arriba izquierda)
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(140, 130, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#340D20";
      ctx.beginPath();
      ctx.arc(162, 118, 44, 0, Math.PI * 2);
      ctx.fill();

      // Destello estelar grande (arriba derecha)
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(580, 74);
      ctx.lineTo(596, 122);
      ctx.lineTo(644, 138);
      ctx.lineTo(596, 154);
      ctx.lineTo(580, 202);
      ctx.lineTo(564, 154);
      ctx.lineTo(516, 138);
      ctx.lineTo(564, 122);
      ctx.closePath();
      ctx.fill();

      // Pinitos invernales en la base (abajo izquierda y derecha)
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(40, 680);
      ctx.lineTo(130, 505);
      ctx.lineTo(220, 680);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#9F1239";
      ctx.beginPath();
      ctx.moveTo(500, 680);
      ctx.lineTo(590, 485);
      ctx.lineTo(680, 680);
      ctx.closePath();
      ctx.fill();

      // Suelo nevado cálido abajo
      ctx.fillStyle = "#FFF1F2";
      ctx.beginPath();
      ctx.moveTo(0, 650);
      ctx.quadraticCurveTo(360, 596, 720, 646);
      ctx.lineTo(720, 720);
      ctx.lineTo(0, 720);
      ctx.closePath();
      ctx.fill();

      // Gran corazón dorado y cereza en el centro
      ctx.save();
      ctx.translate(360, 365);
      const heartGrad = ctx.createLinearGradient(-130, -120, 130, 130);
      heartGrad.addColorStop(0, "#F472B6");
      heartGrad.addColorStop(0.5, "#BE123C");
      heartGrad.addColorStop(1, "#FACC15");
      ctx.fillStyle = heartGrad;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, 132);
      ctx.bezierCurveTo(-190, 24, -192, -138, -74, -138);
      ctx.bezierCurveTo(-24, -138, 0, -96, 0, -76);
      ctx.bezierCurveTo(0, -96, 24, -138, 74, -138);
      ctx.bezierCurveTo(192, -138, 190, 24, 0, 132);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFF1F2";
      ctx.font = "italic 700 44px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("14 · Dic", 0, -6);
      ctx.font = "600 22px system-ui, sans-serif";
      ctx.fillStyle = "#FEF08A";
      ctx.fillText("PIEZA POR PIEZA", 0, 36);
      ctx.restore();

      // Marco interior fino dorado
      ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, size - 48, size - 48);

      return canvas.toDataURL("image/png");
    } catch {
      return "";
    }
  }

  function loadPuzzleSquareImage(src, altText) {
    puzzleLoadToken += 1;
    const token = puzzleLoadToken;

    if (!src) {
      const fallback = buildFallbackPuzzleArtwork();
      applyPuzzleImageUrl(fallback, altText);
      return;
    }

    // Mostrar de inmediato con background-size: 300% 300% mientras se recorta a cuadrado perfecto
    applyPuzzleImageUrl(src, altText);

    if (typeof window.Image !== "function") return;

    const img = new window.Image();
    img.onload = () => {
      if (token !== puzzleLoadToken) return;
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      if (!w || !h) return;

      // Recorte cuadrado centrado (equivalente exacto a object-fit: cover) para que nunca se deforme
      try {
        const canvas = document.createElement("canvas");
        if (!canvas || typeof canvas.getContext !== "function") return;
        const targetSize = 720;
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const side = Math.min(w, h);
        const sx = (w - side) / 2;
        const sy = (h - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

        const squareDataUrl = canvas.toDataURL("image/jpeg", 0.92);
        if (squareDataUrl && squareDataUrl.length > 64) {
          applyPuzzleImageUrl(squareDataUrl, altText);
        }
      } catch {
        // Si el navegador restringe toDataURL (ej. file://), mantenemos la ruta original
      }
    };

    img.onerror = () => {
      if (token !== puzzleLoadToken) return;
      const fallback = buildFallbackPuzzleArtwork();
      if (fallback) {
        applyPuzzleImageUrl(fallback, altText);
      }
    };

    img.src = src;
  }

  function spawnPuzzleBurst() {
    if (!dom.puzzleBurst || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const particles = [
      { glyph: "♥", color: "#FACC15" },
      { glyph: "✦", color: "#FEF08A" },
      { glyph: "♥", color: "#FBCFE8" },
      { glyph: "✧", color: "#FFF1F2" }
    ];
    const count = 10;

    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("span");
      const spec = particles[i % particles.length];
      p.className = "puzzle-burst__particle";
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
      puzzleTimers.push(window.setTimeout(cleanup, dur + 120));

      dom.puzzleBurst.appendChild(p);
    }
  }

  function handlePuzzleEnvelopeOpen() {
    if (isPuzzleEnvelopeOpening || !dom.puzzleEnvelopeTrigger || !dom.puzzleCard) return;
    isPuzzleEnvelopeOpening = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dom.puzzleEnvelopeTrigger.classList.add("is-opening");
    if (dom.puzzleEnvelopeScene) {
      dom.puzzleEnvelopeScene.classList.add("is-opening-hint");
    }

    spawnPuzzleBurst();
    triggerVibrate(22);
    soundEngine.playOpenChime();

    if (prefersReducedMotion) {
      if (dom.puzzleEnvelopeScene) dom.puzzleEnvelopeScene.hidden = true;
      dom.puzzleCard.hidden = false;
      if (dom.puzzleScroll) dom.puzzleScroll.scrollTop = 0;
      if (dom.puzzleSlot0) dom.puzzleSlot0.focus();
      return;
    }

    puzzleTimers.push(
      window.setTimeout(() => {
        if (dom.puzzleEnvelopeScene) {
          dom.puzzleEnvelopeScene.classList.add("is-fading");
        }
      }, 640)
    );

    puzzleTimers.push(
      window.setTimeout(() => {
        if (dom.puzzleEnvelopeScene) {
          dom.puzzleEnvelopeScene.hidden = true;
        }
        dom.puzzleCard.hidden = false;
        if (dom.puzzleScroll) dom.puzzleScroll.scrollTop = 0;
        window.requestAnimationFrame(() => {
          if (dom.puzzleSlot0) dom.puzzleSlot0.focus();
        });
      }, 860)
    );
  }

  function spawnPuzzleConfetti(count = 32) {
    if (!dom.puzzleConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#FACC15", "#FEF08A", "#FBCFE8", "#F472B6", "#FFF1F2", "#EAB308"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "puzzle-confetti__piece";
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
      puzzleTimers.push(window.setTimeout(cleanup, 3100));
      dom.puzzleConfetti.appendChild(piece);
    }
  }

  function renderPuzzleBoard({ swappedSlots = [] } = {}) {
    const tiles = getPuzzleTileElements();
    const correctCount = countPuzzleCorrect(puzzleOrder);

    tiles.forEach((tile, slotIdx) => {
      if (!tile) return;
      const pieceId = puzzleOrder[slotIdx];
      const row = Math.floor(pieceId / 3);
      const col = pieceId % 3;

      tile.dataset.piece = String(pieceId);
      tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
      tile.style.backgroundSize = "300% 300%";

      const isSelected = !isPuzzleSolved && puzzleSelectedSlot === slotIdx;
      tile.classList.toggle("is-selected", isSelected);
      tile.classList.toggle("is-correct", pieceId === slotIdx);
      tile.setAttribute("aria-pressed", isSelected ? "true" : "false");
      tile.disabled = isPuzzleSolved;

      if (swappedSlots.includes(slotIdx)) {
        tile.classList.remove("is-swapped");
        void tile.offsetWidth;
        tile.classList.add("is-swapped");
        puzzleTimers.push(
          window.setTimeout(() => {
            tile.classList.remove("is-swapped");
          }, 360)
        );
      }
    });

    if (dom.puzzleBoardWrap) {
      dom.puzzleBoardWrap.classList.toggle("is-solved", isPuzzleSolved);
    }

    if (dom.puzzleCounter) {
      dom.puzzleCounter.textContent = isPuzzleSolved
        ? "9 / 9 en su lugar ✨"
        : `${correctCount} / 9 en su lugar`;
      dom.puzzleCounter.classList.toggle("is-complete", isPuzzleSolved);
    }

    if (dom.puzzleHint) {
      dom.puzzleHint.textContent = isPuzzleSolved
        ? "¡Lo armaste! Aquí está tu carta 💌✨"
        : "¡Casi! Primero ármanos pieza por pieza para leer tu carta 🧩";
    }

    if (dom.puzzleLetterCard) {
      dom.puzzleLetterCard.hidden = !isPuzzleSolved;
    }

    if (dom.puzzleDone) {
      dom.puzzleDone.classList.toggle("is-highlighted", isPuzzleSolved);
    }
  }

  function completePuzzle(swappedSlots = []) {
    isPuzzleSolved = true;
    puzzleSelectedSlot = null;
    renderPuzzleBoard({ swappedSlots });
    spawnPuzzleConfetti(32);
    triggerVibrate([30, 45, 80]);
    soundEngine.playOpenChime();

    // Fase 3: desplaza suavemente hacia la carta desplegada debajo de la foto
    if (dom.puzzleLetterCard && typeof dom.puzzleLetterCard.scrollIntoView === "function") {
      puzzleTimers.push(
        window.setTimeout(() => {
          try {
            dom.puzzleLetterCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } catch {
            // Ignorar
          }
        }, 380)
      );
    }
  }

  function handlePuzzleTileClick(slotIdx) {
    if (isPuzzleSolved) return;
    if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 8) return;

    if (puzzleSelectedSlot === null) {
      puzzleSelectedSlot = slotIdx;
      triggerVibrate(10);
      renderPuzzleBoard();
      return;
    }

    if (puzzleSelectedSlot === slotIdx) {
      puzzleSelectedSlot = null;
      triggerVibrate(8);
      renderPuzzleBoard();
      return;
    }

    const firstSlot = puzzleSelectedSlot;
    const tmp = puzzleOrder[firstSlot];
    puzzleOrder[firstSlot] = puzzleOrder[slotIdx];
    puzzleOrder[slotIdx] = tmp;
    puzzleSelectedSlot = null;

    if (countPuzzleCorrect(puzzleOrder) === 9) {
      completePuzzle([firstSlot, slotIdx]);
    } else {
      triggerVibrate(14);
      renderPuzzleBoard({ swappedSlots: [firstSlot, slotIdx] });
    }
  }

  function resetPuzzleView() {
    clearPuzzleTimers();
    puzzleLoadToken += 1;
    puzzleOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    puzzleSelectedSlot = null;
    isPuzzleEnvelopeOpening = false;
    isPuzzleSolved = false;
    puzzleCurrentImgUrl = "";
    if (dom.puzzleBurst) dom.puzzleBurst.innerHTML = "";
    if (dom.puzzleConfetti) dom.puzzleConfetti.innerHTML = "";
    if (dom.puzzleEnvelopeTrigger) {
      dom.puzzleEnvelopeTrigger.classList.remove("is-opening");
    }
    if (dom.puzzleEnvelopeScene) {
      dom.puzzleEnvelopeScene.classList.remove("is-fading", "is-opening-hint");
      dom.puzzleEnvelopeScene.hidden = false;
    }
    if (dom.puzzleCard) {
      dom.puzzleCard.hidden = true;
    }
    getPuzzleTileElements().forEach((tile) => {
      if (!tile) return;
      tile.classList.remove("is-selected", "is-swapped", "is-correct");
    });
    renderPuzzleBoard();
  }

  /* ============================================================
     VISTA INTERACTIVA "EL REACTOR ARC DE PEPPER — IRON MAN 1" (TIPO "REACTOR" — DÍA 14)
     ============================================================ */
  const REACTOR_COIL_COUNT = 10;
  const REACTOR_COIL_COORDS = [
    { x: 50.0, y: 17.5 },
    { x: 69.1, y: 23.7 },
    { x: 80.9, y: 40.0 },
    { x: 80.9, y: 60.0 },
    { x: 69.1, y: 76.3 },
    { x: 50.0, y: 82.5 },
    { x: 30.9, y: 76.3 },
    { x: 19.1, y: 60.0 },
    { x: 19.1, y: 40.0 },
    { x: 30.9, y: 23.7 }
  ];

  function isReactorView(item) {
    return Boolean(
      item &&
      item.tipoVista &&
      item.tipoVista.trim().toLowerCase() === "reactor"
    );
  }

  function clearReactorTimers() {
    reactorTimers.forEach((id) => window.clearTimeout(id));
    reactorTimers = [];
  }

  function getReactorCoilElements() {
    return [
      dom.reactorCoil0,
      dom.reactorCoil1,
      dom.reactorCoil2,
      dom.reactorCoil3,
      dom.reactorCoil4,
      dom.reactorCoil5,
      dom.reactorCoil6,
      dom.reactorCoil7,
      dom.reactorCoil8,
      dom.reactorCoil9
    ];
  }

  function spawnReactorSparks(originXPercent, originYPercent, count = 8, includeGold = false) {
    if (!dom.reactorSparks || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = includeGold
      ? ["#38BDF8", "#E0F2FE", "#FACC15", "#7DD3FC", "#FFFFFF"]
      : ["#38BDF8", "#E0F2FE", "#7DD3FC", "#FFFFFF"];

    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement("span");
      spark.className = "reactor-spark";
      spark.style.left = `${originXPercent}%`;
      spark.style.top = `${originYPercent}%`;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const dist = (includeGold ? 46 : 22) + Math.random() * (includeGold ? 96 : 36);
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist);
      const size = Math.round(4 + Math.random() * 4.5);
      const dur = Math.round((includeGold ? 680 : 420) + Math.random() * 280);

      spark.style.setProperty("--dx", `${dx}px`);
      spark.style.setProperty("--dy", `${dy}px`);
      spark.style.setProperty("--s", `${size}px`);
      spark.style.setProperty("--c", colors[i % colors.length]);
      spark.style.setProperty("--dur", `${dur}ms`);

      const cleanup = () => {
        if (spark.parentNode) spark.remove();
      };
      spark.addEventListener("animationend", cleanup);
      reactorTimers.push(window.setTimeout(cleanup, dur + 120));
      dom.reactorSparks.appendChild(spark);
    }
  }

  function renderReactorState() {
    const count = reactorChargedCoils.size;
    const pct = Math.min(100, count * 10);
    const isFull = count >= REACTOR_COIL_COUNT;

    getReactorCoilElements().forEach((btn, idx) => {
      if (!btn) return;
      const charged = reactorChargedCoils.has(idx);
      btn.classList.toggle("is-charged", charged);
      btn.setAttribute("aria-pressed", charged ? "true" : "false");
    });

    if (dom.reactorEnergyValue) {
      dom.reactorEnergyValue.textContent = `${pct}%`;
    }
    if (dom.reactorEnergyFill) {
      dom.reactorEnergyFill.style.width = `${pct}%`;
    }
    if (dom.reactorEnergyPanel) {
      dom.reactorEnergyPanel.classList.toggle("is-full", isFull);
    }

    if (dom.reactorHint) {
      if (isReactorActivated) {
        dom.reactorHint.textContent = "¡Reactor Arc activado al 100%! 💠⚡";
      } else if (isFull) {
        dom.reactorHint.textContent = "¡Energía al 100%! Toca el núcleo central para activarlo 💠";
      } else {
        dom.reactorHint.textContent = "Toca las 10 bobinas para energizar el Reactor Arc ⚡";
      }
    }

    if (dom.reactorCase) {
      dom.reactorCase.classList.toggle("is-ready", isFull && !isReactorActivated);
      dom.reactorCase.classList.toggle("is-activated", isReactorActivated);
    }

    if (dom.reactorCoreBtn) {
      dom.reactorCoreBtn.disabled = !isFull || isReactorActivated;
      dom.reactorCoreBtn.classList.toggle("is-ready", isFull && !isReactorActivated);
      dom.reactorCoreBtn.classList.toggle("is-activated", isReactorActivated);
    }

    if (dom.reactorPlaque) {
      if (isReactorActivated) {
        dom.reactorPlaque.textContent = "PRUEBA DE QUE TONY STARK TIENE CORAZÓN";
      } else if (isFull) {
        dom.reactorPlaque.textContent = "ENERGÍA 100% · TOCA EL NÚCLEO CENTRAL";
      } else {
        dom.reactorPlaque.textContent = `STANDBY · ${count} / 10 BOBINAS`;
      }
    }

    if (dom.reactorHudCard) {
      dom.reactorHudCard.hidden = !isReactorActivated;
    }

    if (dom.reactorDone) {
      dom.reactorDone.classList.toggle("is-highlighted", isReactorActivated);
    }
  }

  function handleReactorCoilTap(coilIdx) {
    if (isReactorActivated) return;
    if (!Number.isInteger(coilIdx) || coilIdx < 0 || coilIdx >= REACTOR_COIL_COUNT) return;
    if (reactorChargedCoils.has(coilIdx)) return;

    reactorChargedCoils.add(coilIdx);
    const coord = REACTOR_COIL_COORDS[coilIdx] || { x: 50, y: 50 };
    spawnReactorSparks(coord.x, coord.y * 0.86 + 6, 8, false);
    soundEngine.playReactorCoilCharge(reactorChargedCoils.size);
    triggerVibrate(14);
    renderReactorState();

    if (reactorChargedCoils.size === REACTOR_COIL_COUNT && dom.reactorCoreBtn) {
      triggerVibrate([20, 35, 30]);
      window.requestAnimationFrame(() => {
        if (dom.reactorCoreBtn && !dom.reactorCoreBtn.disabled) {
          dom.reactorCoreBtn.focus();
        }
      });
    }
  }

  function handleReactorCoreActivate() {
    if (isReactorActivated || reactorChargedCoils.size < REACTOR_COIL_COUNT) return;
    isReactorActivated = true;

    soundEngine.playReactorPowerUp();
    triggerVibrate([35, 45, 95]);

    if (dom.reactorHoloFlash) {
      dom.reactorHoloFlash.classList.remove("is-flashing");
      void dom.reactorHoloFlash.offsetWidth;
      dom.reactorHoloFlash.classList.add("is-flashing");
      reactorTimers.push(
        window.setTimeout(() => {
          if (dom.reactorHoloFlash) dom.reactorHoloFlash.classList.remove("is-flashing");
        }, 1000)
      );
    }

    spawnReactorSparks(50, 46, 26, true);
    renderReactorState();

    if (dom.reactorHudCard && typeof dom.reactorHudCard.scrollIntoView === "function") {
      reactorTimers.push(
        window.setTimeout(() => {
          try {
            dom.reactorHudCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } catch {
            // Ignorar
          }
        }, 320)
      );
    }
  }

  function handleReactorStartProtocol() {
    if (isReactorIntroLeaving || !dom.reactorIntroCard || !dom.reactorCard) return;
    isReactorIntroLeaving = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    soundEngine.playReactorCoilCharge(4);
    triggerVibrate(18);

    if (prefersReducedMotion) {
      dom.reactorIntroCard.hidden = true;
      dom.reactorCard.hidden = false;
      if (dom.reactorScroll) dom.reactorScroll.scrollTop = 0;
      if (dom.reactorCoil0) dom.reactorCoil0.focus();
      return;
    }

    dom.reactorIntroCard.classList.add("is-leaving");
    reactorTimers.push(
      window.setTimeout(() => {
        if (dom.reactorIntroCard) {
          dom.reactorIntroCard.hidden = true;
          dom.reactorIntroCard.classList.remove("is-leaving");
        }
        if (dom.reactorCard) {
          dom.reactorCard.hidden = false;
          if (dom.reactorScroll) dom.reactorScroll.scrollTop = 0;
          window.requestAnimationFrame(() => {
            if (dom.reactorCoil0) dom.reactorCoil0.focus();
          });
        }
      }, 260)
    );
  }

  function resetReactorView() {
    clearReactorTimers();
    reactorChargedCoils.clear();
    isReactorIntroLeaving = false;
    isReactorActivated = false;
    if (dom.reactorSparks) dom.reactorSparks.innerHTML = "";
    if (dom.reactorHoloFlash) dom.reactorHoloFlash.classList.remove("is-flashing");
    if (dom.reactorIntroCard) {
      dom.reactorIntroCard.classList.remove("is-leaving");
      dom.reactorIntroCard.hidden = false;
    }
    if (dom.reactorCard) {
      dom.reactorCard.hidden = true;
    }
    renderReactorState();
  }

  /* ============================================================
     VISTA INTERACTIVA "RECLUTAMIENTO DE LOKI — JUEGO DE ILUSIONES" (tipoVista: "loki")
     ============================================================ */
  const LOKI_SLOT_COORDS = [
    { x: "0%", y: "0%" },
    { x: "112.77%", y: "0%" },
    { x: "0%", y: "112.77%" },
    { x: "112.77%", y: "112.77%" }
  ];

  const LOKI_ROUND_CONFIG = {
    1: { swaps: 3, stepMs: 560, animMs: 490 },
    2: { swaps: 4, stepMs: 470, animMs: 410 },
    3: { swaps: 5, stepMs: 380, animMs: 330 }
  };

  function isLokiView(item) {
    return Boolean(
      item &&
      item.tipoVista &&
      item.tipoVista.trim().toLowerCase() === "loki"
    );
  }

  function clearLokiTimers() {
    lokiTimers.forEach((id) => window.clearTimeout(id));
    lokiTimers = [];
  }

  function getLokiPortalElements() {
    return [dom.lokiPortal0, dom.lokiPortal1, dom.lokiPortal2, dom.lokiPortal3];
  }

  function getLokiPipElements() {
    return [dom.lokiPip1, dom.lokiPip2, dom.lokiPip3];
  }

  function applyLokiPortalPositions(animMs = 460) {
    const portals = getLokiPortalElements();
    portals.forEach((btn, portalId) => {
      if (!btn) return;
      const slotIdx = lokiSlotByPortal[portalId] ?? portalId;
      const coords = LOKI_SLOT_COORDS[slotIdx] || LOKI_SLOT_COORDS[0];
      btn.style.setProperty("--slot-x", coords.x);
      btn.style.setProperty("--slot-y", coords.y);
      btn.style.setProperty("--swap-ms", `${animMs}ms`);
      btn.dataset.slot = String(slotIdx);
    });
  }

  function setLokiGuide(text, stateClass = "") {
    if (!dom.lokiGuide) return;
    dom.lokiGuide.textContent = text;
    dom.lokiGuide.classList.remove("is-prompt", "is-error", "is-success");
    if (stateClass) dom.lokiGuide.classList.add(stateClass);
  }

  function updateLokiRoundUI(roundNum, allCompleted = false) {
    if (dom.lokiRoundBadge) {
      dom.lokiRoundBadge.textContent = allCompleted
        ? "COMPLETADO · 3 / 3"
        : `RONDA ${roundNum} / 3`;
    }
    getLokiPipElements().forEach((pip, idx) => {
      if (!pip) return;
      const num = idx + 1;
      pip.classList.toggle("is-won", allCompleted || num < roundNum);
      pip.classList.toggle("is-current", !allCompleted && num === roundNum);
    });
  }

  function buildLokiSwapPlan(swapsCount, realId) {
    const plan = [];
    let lastKey = "";
    for (let i = 0; i < swapsCount; i += 1) {
      const involveReal = i === 0 || i === swapsCount - 1 || Math.random() < 0.78;
      let a;
      let b;
      let attempts = 0;
      do {
        if (involveReal) {
          a = realId;
          const others = [0, 1, 2, 3].filter((n) => n !== realId);
          b = others[Math.floor(Math.random() * others.length)];
        } else {
          const all = [0, 1, 2, 3];
          a = all[Math.floor(Math.random() * all.length)];
          const rest = all.filter((n) => n !== a);
          b = rest[Math.floor(Math.random() * rest.length)];
        }
        const pairKey = a < b ? `${a}-${b}` : `${b}-${a}`;
        attempts += 1;
        if (pairKey !== lastKey || attempts > 8) {
          lastKey = pairKey;
          break;
        }
      } while (attempts <= 8);
      plan.push([a, b]);
    }
    return plan;
  }

  function spawnLokiConfetti(count = 36) {
    if (!dom.lokiConfetti) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.lokiConfetti.innerHTML = "";

    const colors = ["#10B981", "#34D399", "#6EE7B7", "#FACC15", "#D97706", "#FEF08A"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "loki-confetti__piece";
      const size = 6 + Math.random() * 6;
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${Math.round(size * (0.55 + Math.random() * 0.75))}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--dur", `${(1.75 + Math.random() * 1.15).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.42).toFixed(2)}s`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 140)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 440))}deg`);
      dom.lokiConfetti.appendChild(piece);
    }
  }

  function startLokiRound(roundNum) {
    clearLokiTimers();
    lokiRound = roundNum;
    lokiPhase = "reveal";
    updateLokiRoundUI(roundNum, false);

    const cfg = LOKI_ROUND_CONFIG[roundNum] || LOKI_ROUND_CONFIG[1];
    const portals = getLokiPortalElements();
    lokiRealPortalId = Math.floor(Math.random() * 4);

    portals.forEach((btn, idx) => {
      if (!btn) return;
      btn.disabled = true;
      btn.classList.remove("is-real-revealed", "is-guessing", "is-shuffling", "is-correct-hit", "is-illusion-miss");
      if (idx === lokiRealPortalId) {
        btn.classList.add("is-real-revealed");
      }
    });

    applyLokiPortalPositions(cfg.animMs);
    setLokiGuide("Observa bien dónde aparece el Loki REAL... 👀✨");

    const revealMs = 900;
    lokiTimers.push(
      window.setTimeout(() => {
        portals.forEach((btn) => {
          if (!btn) return;
          btn.classList.remove("is-real-revealed");
          btn.classList.add("is-shuffling");
        });

        lokiPhase = "shuffling";
        setLokiGuide("¡No lo pierdas de vista! Mezclando ilusiones... 🌀");

        const swaps = buildLokiSwapPlan(cfg.swaps, lokiRealPortalId);
        const startOffset = 150;

        swaps.forEach(([pA, pB], stepIdx) => {
          lokiTimers.push(
            window.setTimeout(() => {
              const tmp = lokiSlotByPortal[pA];
              lokiSlotByPortal[pA] = lokiSlotByPortal[pB];
              lokiSlotByPortal[pB] = tmp;
              applyLokiPortalPositions(cfg.animMs);
              soundEngine.playLokiSwap();
            }, startOffset + stepIdx * cfg.stepMs)
          );
        });

        const endDelay = startOffset + swaps.length * cfg.stepMs + 90;
        lokiTimers.push(
          window.setTimeout(() => {
            lokiPhase = "guessing";
            portals.forEach((btn) => {
              if (!btn) return;
              btn.classList.remove("is-shuffling");
              btn.classList.add("is-guessing");
              btn.disabled = false;
            });
            setLokiGuide("¿Dónde está el Loki verdadero? Tócalo 👇", "is-prompt");
          }, endDelay)
        );
      }, revealMs)
    );
  }

  function completeLokiRecruitment() {
    clearLokiTimers();
    lokiPhase = "won";
    updateLokiRoundUI(3, true);

    getLokiPortalElements().forEach((btn, idx) => {
      if (!btn) return;
      btn.disabled = true;
      btn.classList.remove("is-guessing", "is-shuffling", "is-illusion-miss");
      btn.classList.toggle("is-real-revealed", idx === lokiRealPortalId);
    });

    setLokiGuide("¡Loki ha sido reclutado para tu equipo! 💚👑", "is-success");

    if (dom.lokiRecruitedBadge) dom.lokiRecruitedBadge.hidden = false;
    if (dom.lokiRewardCard) dom.lokiRewardCard.hidden = false;
    if (dom.lokiDone) dom.lokiDone.classList.add("is-highlighted");

    spawnLokiConfetti(38);
    soundEngine.playLokiVictory();
    triggerVibrate([25, 35, 45, 35, 65]);

    lokiTimers.push(
      window.setTimeout(() => {
        if (dom.lokiRewardCard && typeof dom.lokiRewardCard.scrollIntoView === "function") {
          dom.lokiRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 140)
    );
  }

  function handleLokiPortalPick(portalId) {
    if (lokiPhase !== "guessing") return;
    const portals = getLokiPortalElements();
    const pickedBtn = portals[portalId];
    if (!pickedBtn) return;

    portals.forEach((btn) => {
      if (!btn) return;
      btn.disabled = true;
      btn.classList.remove("is-guessing");
    });

    if (portalId === lokiRealPortalId) {
      lokiPhase = "round_win";
      pickedBtn.classList.add("is-real-revealed", "is-correct-hit");
      soundEngine.playLokiSuccess();
      triggerVibrate([15, 25, 30]);

      const pip = getLokiPipElements()[lokiRound - 1];
      if (pip) {
        pip.classList.remove("is-current");
        pip.classList.add("is-won");
      }

      if (lokiRound < 3) {
        setLokiGuide("¡Acertaste! ✨ Prepárate para la siguiente ilusión...", "is-success");
        lokiTimers.push(
          window.setTimeout(() => {
            startLokiRound(lokiRound + 1);
          }, 950)
        );
      } else {
        setLokiGuide("¡Lo atrapaste! Superaste todas las ilusiones de Loki 👑✨", "is-success");
        lokiTimers.push(
          window.setTimeout(() => {
            completeLokiRecruitment();
          }, 620)
        );
      }
      return;
    }

    // Falló: era una ilusión -> mensaje burlón y repite la misma ronda
    lokiPhase = "round_miss";
    pickedBtn.classList.add("is-illusion-miss");
    soundEngine.playLokiIllusion();
    triggerVibrate([35, 30, 35]);
    setLokiGuide("¡Ja! Era solo una ilusión 😏 Intenta de nuevo", "is-error");

    lokiTimers.push(
      window.setTimeout(() => {
        startLokiRound(lokiRound);
      }, 1250)
    );
  }

  function handleLokiStartGame() {
    if (isLokiIntroLeaving) return;
    isLokiIntroLeaving = true;
    clearLokiTimers();

    soundEngine.playLokiSwap();
    triggerVibrate([18, 28, 32]);

    if (dom.lokiIntroCard) {
      dom.lokiIntroCard.classList.add("is-leaving");
    }

    lokiTimers.push(
      window.setTimeout(() => {
        if (dom.lokiIntroCard) {
          dom.lokiIntroCard.hidden = true;
          dom.lokiIntroCard.classList.remove("is-leaving");
        }
        if (dom.lokiCard) {
          dom.lokiCard.hidden = false;
          if (dom.lokiScroll) dom.lokiScroll.scrollTop = 0;
        }
        startLokiRound(1);
      }, 260)
    );
  }

  function resetLokiView() {
    clearLokiTimers();
    lokiSlotByPortal = [0, 1, 2, 3];
    lokiRealPortalId = 0;
    lokiRound = 1;
    lokiPhase = "intro";
    isLokiIntroLeaving = false;

    if (dom.lokiConfetti) dom.lokiConfetti.innerHTML = "";
    if (dom.lokiRecruitedBadge) dom.lokiRecruitedBadge.hidden = true;
    if (dom.lokiRewardCard) dom.lokiRewardCard.hidden = true;
    if (dom.lokiDone) dom.lokiDone.classList.remove("is-highlighted");
    if (dom.lokiIntroCard) {
      dom.lokiIntroCard.classList.remove("is-leaving");
      dom.lokiIntroCard.hidden = false;
    }
    if (dom.lokiCard) {
      dom.lokiCard.hidden = true;
    }

    getLokiPortalElements().forEach((btn) => {
      if (!btn) return;
      btn.disabled = true;
      btn.classList.remove("is-real-revealed", "is-guessing", "is-shuffling", "is-correct-hit", "is-illusion-miss");
    });

    applyLokiPortalPositions(0);
    updateLokiRoundUI(1, false);
    setLokiGuide("Observa bien dónde aparece el Loki REAL... 👀✨");
  }

  /* ============================================================
     VISTA INTERACTIVA "REESCRIBIR LA REALIDAD — WANDAVISION" (tipoVista: "wanda")
     ============================================================ */
  const WANDA_ERAS = {
    1: {
      label: "1950s • B&N — Realidad alterada",
      guide: "Mantén presionado (o da toques rápidos) para romper el blanco y negro 📺🔴"
    },
    2: {
      label: "1980s • VHS — Rompiendo el hechizo",
      guide: "¡El color está volviendo! Sigue canalizando la magia ✨"
    },
    3: {
      label: "2026 • REALIDAD ESCARLATA — ¡Un poco más!",
      guide: "¡Último empujón! Libera todo el poder de la Magia del Caos 🔴⚡"
    }
  };

  function isWandaView(item) {
    return Boolean(
      item &&
      item.tipoVista &&
      item.tipoVista.trim().toLowerCase() === "wanda"
    );
  }

  function clearWandaTimers() {
    wandaTimers.forEach((id) => window.clearTimeout(id));
    wandaTimers = [];
  }

  function stopWandaRaf() {
    if (wandaRafId !== null) {
      window.cancelAnimationFrame(wandaRafId);
      wandaRafId = null;
    }
  }

  function getWandaPipElements() {
    return [dom.wandaPip1, dom.wandaPip2, dom.wandaPip3];
  }

  function renderWandaState() {
    const pct = Math.max(0, Math.min(100, Math.round(wandaProgress)));
    if (dom.wandaEraFill) {
      dom.wandaEraFill.style.width = `${wandaIsWon ? 100 : pct}%`;
    }
    if (dom.wandaEraPct) {
      dom.wandaEraPct.textContent = `${wandaIsWon ? 100 : pct}%`;
    }
    if (dom.wandaEraBadge) {
      dom.wandaEraBadge.textContent = wandaIsWon
        ? "COMPLETADO · 3 / 3"
        : `ERA ${wandaEra} / 3`;
    }
    getWandaPipElements().forEach((pip, idx) => {
      if (!pip) return;
      const eraNum = idx + 1;
      pip.classList.toggle("is-won", wandaIsWon || eraNum < wandaEra);
      pip.classList.toggle("is-current", !wandaIsWon && eraNum === wandaEra);
    });
    if (dom.wandaTv) {
      dom.wandaTv.dataset.era = String(wandaEra);
      dom.wandaTv.classList.toggle("is-restored", wandaIsWon);
    }
    if (dom.wandaEraLabel) {
      dom.wandaEraLabel.textContent = wandaIsWon
        ? "✨ REALIDAD RESTAURADA ✨"
        : (WANDA_ERAS[wandaEra] || WANDA_ERAS[1]).label;
    }
    if (dom.wandaGuide && !wandaIsWon) {
      dom.wandaGuide.textContent = (WANDA_ERAS[wandaEra] || WANDA_ERAS[1]).guide;
    }
  }

  function spawnWandaMagicBurst(heavy = false) {
    if (!dom.wandaMagicSparks) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wave = document.createElement("span");
    wave.className = "wanda-magic-wave";
    dom.wandaMagicSparks.appendChild(wave);
    wandaTimers.push(window.setTimeout(() => wave.remove(), 680));

    const sparkCount = heavy ? 10 : 5;
    for (let i = 0; i < sparkCount; i += 1) {
      const spark = document.createElement("span");
      spark.className = "wanda-magic-spark";
      const angle = (Math.PI * 2 * i) / sparkCount + Math.random() * 0.55;
      const dist = (heavy ? 52 : 36) + Math.random() * 44;
      spark.style.setProperty("--dx", `${Math.round(Math.cos(angle) * dist)}px`);
      spark.style.setProperty("--dy", `${Math.round(Math.sin(angle) * dist)}px`);
      dom.wandaMagicSparks.appendChild(spark);
      wandaTimers.push(window.setTimeout(() => spark.remove(), 580));
    }
  }

  function spawnWandaConfetti(count = 40) {
    if (!dom.wandaConfetti) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.wandaConfetti.innerHTML = "";

    const colors = ["#EF4444", "#DC2626", "#F43F5E", "#BE185D", "#FFF1F2", "#FCA5A5"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "wanda-confetti__piece";
      const size = 6 + Math.random() * 6;
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${Math.round(size * (0.55 + Math.random() * 0.75))}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--dur", `${(1.75 + Math.random() * 1.15).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.42).toFixed(2)}s`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 145)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 440))}deg`);
      dom.wandaConfetti.appendChild(piece);
    }
  }

  function triggerWandaTvFlash(climax = false) {
    if (!dom.wandaTvFlash) return;
    dom.wandaTvFlash.classList.remove("is-flashing", "is-climax");
    void dom.wandaTvFlash.offsetWidth;
    dom.wandaTvFlash.classList.add(climax ? "is-climax" : "is-flashing");
  }

  function stopWandaHold() {
    wandaIsHolding = false;
    stopWandaRaf();
    if (dom.wandaChannelBtn) dom.wandaChannelBtn.classList.remove("is-holding");
    if (dom.wandaTv) dom.wandaTv.classList.remove("is-channeling");
  }

  function completeWandaRecruitment() {
    clearWandaTimers();
    stopWandaHold();
    wandaFingerDown = false;
    wandaIsTransitioning = false;
    wandaIsWon = true;
    wandaEra = 3;
    wandaProgress = 100;

    renderWandaState();
    triggerWandaTvFlash(true);
    spawnWandaMagicBurst(true);

    if (dom.wandaChannelBtn) dom.wandaChannelBtn.disabled = true;
    if (dom.wandaChannelWrap) dom.wandaChannelWrap.hidden = true;
    if (dom.wandaRecruitedHeader) dom.wandaRecruitedHeader.hidden = false;
    if (dom.wandaRewardCard) dom.wandaRewardCard.hidden = false;
    if (dom.wandaDone) dom.wandaDone.classList.add("is-highlighted");

    spawnWandaConfetti(42);
    soundEngine.playWandaVictory();
    triggerVibrate([25, 35, 50, 35, 70]);

    wandaTimers.push(
      window.setTimeout(() => {
        if (dom.wandaRewardCard && typeof dom.wandaRewardCard.scrollIntoView === "function") {
          dom.wandaRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 150)
    );
  }

  function completeWandaEra() {
    if (wandaIsWon || wandaIsTransitioning) return;
    wandaProgress = 100;
    wandaIsTransitioning = true;
    stopWandaHold();
    renderWandaState();

    if (wandaEra >= 3) {
      completeWandaRecruitment();
      return;
    }

    // Destello rojo y transición a la siguiente Era (1 -> 2 -> 3)
    triggerWandaTvFlash(false);
    spawnWandaMagicBurst(true);
    soundEngine.playWandaEraShift();
    triggerVibrate([20, 28, 36]);

    wandaTimers.push(
      window.setTimeout(() => {
        wandaEra += 1;
        wandaProgress = 0;
        wandaIsTransitioning = false;
        renderWandaState();

        // Si Alejandra sigue manteniendo el dedo presionado, continúa fluido en la nueva era
        if (wandaFingerDown && !wandaIsWon) {
          startWandaHoldLoop();
        }
      }, 420)
    );
  }

  function stepWandaChannel(now) {
    if (!wandaIsHolding || wandaIsWon || wandaIsTransitioning) {
      wandaRafId = null;
      return;
    }

    const dt = Math.min(0.1, Math.max(0, (now - wandaLastTickAt) / 1000));
    wandaLastTickAt = now;
    wandaProgress = Math.min(100, wandaProgress + dt * 50);
    renderWandaState();

    if (now - wandaLastSparkAt >= 175) {
      wandaLastSparkAt = now;
      spawnWandaMagicBurst(false);
    }
    if (now - wandaLastSoundAt >= 230) {
      wandaLastSoundAt = now;
      soundEngine.playWandaChannelPulse(wandaEra, wandaProgress);
    }

    if (wandaProgress >= 100) {
      completeWandaEra();
      return;
    }

    wandaRafId = window.requestAnimationFrame(stepWandaChannel);
  }

  function startWandaHoldLoop() {
    if (wandaIsWon || wandaIsTransitioning) return;
    wandaIsHolding = true;
    wandaLastTickAt = performance.now();
    if (dom.wandaChannelBtn) dom.wandaChannelBtn.classList.add("is-holding");
    if (dom.wandaTv) dom.wandaTv.classList.add("is-channeling");
    stopWandaRaf();
    wandaRafId = window.requestAnimationFrame(stepWandaChannel);
  }

  function applyWandaTapImpulse() {
    if (wandaIsWon || wandaIsTransitioning) return;
    wandaProgress = Math.min(100, wandaProgress + 16);
    renderWandaState();
    spawnWandaMagicBurst(false);
    soundEngine.playWandaChannelPulse(wandaEra, wandaProgress);
    triggerVibrate(14);

    if (dom.wandaTv) {
      dom.wandaTv.classList.add("is-channeling");
      wandaTimers.push(
        window.setTimeout(() => {
          if (!wandaIsHolding && dom.wandaTv) {
            dom.wandaTv.classList.remove("is-channeling");
          }
        }, 160)
      );
    }

    if (wandaProgress >= 100) {
      completeWandaEra();
    }
  }

  function handleWandaPointerDown(event) {
    if (wandaIsWon || wandaIsTransitioning) return;
    if (event.button !== undefined && event.button !== 0) return;
    if (typeof event.preventDefault === "function") event.preventDefault();

    wandaLastPointerDownAt = performance.now();
    wandaFingerDown = true;
    wandaActivePointerId = event.pointerId ?? null;
    if (dom.wandaChannelBtn && event.pointerId !== undefined && typeof dom.wandaChannelBtn.setPointerCapture === "function") {
      try {
        dom.wandaChannelBtn.setPointerCapture(event.pointerId);
      } catch (_) {}
    }

    // Da un impulso inmediato (para toques rápidos) y arranca la carga continua (para mantener presionado)
    applyWandaTapImpulse();
    if (!wandaIsWon && !wandaIsTransitioning) {
      wandaLastSparkAt = performance.now();
      wandaLastSoundAt = performance.now();
      startWandaHoldLoop();
    }
  }

  function handleWandaPointerUp(event) {
    if (wandaActivePointerId !== null && event && event.pointerId !== undefined && event.pointerId !== wandaActivePointerId) {
      return;
    }
    wandaFingerDown = false;
    wandaActivePointerId = null;
    stopWandaHold();
  }

  function handleWandaFallbackClick() {
    if (wandaIsWon || wandaIsTransitioning) return;
    // Evita doble conteo si ya fue manejado por pointerdown hace menos de 450ms
    if (performance.now() - wandaLastPointerDownAt < 450) return;
    applyWandaTapImpulse();
  }

  function handleWandaStartHex() {
    if (isWandaIntroLeaving) return;
    isWandaIntroLeaving = true;
    clearWandaTimers();

    soundEngine.playWandaEraShift();
    triggerVibrate([18, 28, 34]);

    if (dom.wandaIntroCard) {
      dom.wandaIntroCard.classList.add("is-leaving");
    }

    wandaTimers.push(
      window.setTimeout(() => {
        if (dom.wandaIntroCard) {
          dom.wandaIntroCard.hidden = true;
          dom.wandaIntroCard.classList.remove("is-leaving");
        }
        if (dom.wandaCard) {
          dom.wandaCard.hidden = false;
          if (dom.wandaScroll) dom.wandaScroll.scrollTop = 0;
          window.requestAnimationFrame(() => {
            if (dom.wandaChannelBtn) dom.wandaChannelBtn.focus();
          });
        }
      }, 260)
    );
  }

  function resetWandaView() {
    clearWandaTimers();
    stopWandaHold();
    wandaEra = 1;
    wandaProgress = 0;
    wandaFingerDown = false;
    wandaIsTransitioning = false;
    wandaIsWon = false;
    isWandaIntroLeaving = false;
    wandaActivePointerId = null;

    if (dom.wandaConfetti) dom.wandaConfetti.innerHTML = "";
    if (dom.wandaMagicSparks) dom.wandaMagicSparks.innerHTML = "";
    if (dom.wandaTvFlash) dom.wandaTvFlash.classList.remove("is-flashing", "is-climax");
    if (dom.wandaRecruitedHeader) dom.wandaRecruitedHeader.hidden = true;
    if (dom.wandaRewardCard) dom.wandaRewardCard.hidden = true;
    if (dom.wandaChannelWrap) dom.wandaChannelWrap.hidden = false;
    if (dom.wandaChannelBtn) dom.wandaChannelBtn.disabled = false;
    if (dom.wandaDone) dom.wandaDone.classList.remove("is-highlighted");
    if (dom.wandaIntroCard) {
      dom.wandaIntroCard.classList.remove("is-leaving");
      dom.wandaIntroCard.hidden = false;
    }
    if (dom.wandaCard) {
      dom.wandaCard.hidden = true;
    }

    renderWandaState();
  }

  /* ============================================================
     VISTA INTERACTIVA "INFILTRACIÓN EN EL FIREWALL DE DOOM — ANT-MAN" (tipoVista: "antman")
     ============================================================ */
  const ANTMAN_W = 440;
  const ANTMAN_H = 236;
  const ANTMAN_CEIL_Y = 26;
  const ANTMAN_GROUND_Y = 196;
  const ANTMAN_PLAYER_X = 96;
  const ANTMAN_TOTAL_OBSTACLES = 10;

  function isAntmanView(item) {
    return Boolean(
      item &&
      item.tipoVista &&
      item.tipoVista.trim().toLowerCase() === "antman"
    );
  }

  function clearAntmanTimers() {
    antmanTimers.forEach((id) => window.clearTimeout(id));
    antmanTimers = [];
  }

  function stopAntmanRaf() {
    if (antmanRafId !== null) {
      window.cancelAnimationFrame(antmanRafId);
      antmanRafId = null;
    }
  }

  function updateAntmanHud() {
    if (dom.antmanObstaclesLabel) {
      dom.antmanObstaclesLabel.textContent = `OBSTÁCULOS: ${antmanClearedCount} / ${ANTMAN_TOTAL_OBSTACLES}`;
    }
    if (dom.antmanLives) {
      const hearts = "❤️".repeat(Math.max(0, antmanLivesCount)) + "🖤".repeat(Math.max(0, 3 - antmanLivesCount));
      dom.antmanLives.textContent = hearts;
      dom.antmanLives.setAttribute("aria-label", `${Math.max(0, antmanLivesCount)} vidas restantes`);
    }
    if (dom.antmanSizePill) {
      dom.antmanSizePill.dataset.size = antmanSizeMode;
      dom.antmanSizePill.textContent =
        antmanSizeMode === "shrink"
          ? "🔴 HORMIGA"
          : antmanSizeMode === "grow"
            ? "🔵 GIANT-MAN"
            : "NORMAL";
    }
    if (dom.antmanShrinkBtn) {
      dom.antmanShrinkBtn.classList.toggle("is-active", antmanSizeMode === "shrink");
    }
    if (dom.antmanGrowBtn) {
      dom.antmanGrowBtn.classList.toggle("is-active", antmanSizeMode === "grow");
    }
    if (dom.antmanArena) {
      dom.antmanArena.dataset.state = antmanGameState;
      const nextObs = antmanObstacles.find((o) => !o.resolved && o.x + 20 >= ANTMAN_PLAYER_X - 14);
      dom.antmanArena.dataset.nextType = nextObs ? nextObs.type : "";
    }
  }

  function emitAntmanParticles(x, y, color, count = 10, speed = 135, gravity = 180) {
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      antmanParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 2.2 + Math.random() * 4.2,
        life: 0.35 + Math.random() * 0.42,
        maxLife: 0.77,
        color,
        gravity
      });
    }
  }

  function addAntmanFloatText(x, y, text, color) {
    antmanFloatTexts.push({
      x,
      y,
      text,
      color,
      life: 0.85,
      maxLife: 0.85
    });
  }

  function setAntmanSizeMode(mode, isHold = false) {
    if (antmanGameState !== "playing") return;
    const prevMode = antmanSizeMode;
    antmanSizeMode = mode;
    antmanModeTimer = isHold ? 1.55 : 1.45;

    if (mode !== prevMode || !isHold) {
      const color = mode === "shrink" ? "#EF4444" : "#38BDF8";
      emitAntmanParticles(ANTMAN_PLAYER_X, ANTMAN_GROUND_Y - 24, color, 11, 145, 80);
      if (mode === "shrink") {
        soundEngine.playAntmanShrink();
      } else if (mode === "grow") {
        soundEngine.playAntmanGrow();
      }
      triggerVibrate(14);
    }

    updateAntmanHud();
  }

  function handleAntmanControlDown(mode, event) {
    if (antmanGameState !== "playing") return;
    if (event && event.button !== undefined && event.button !== 0) return;
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    antmanLastPointerDownAt = performance.now();
    antmanHeldMode = mode;
    setAntmanSizeMode(mode, true);
  }

  function handleAntmanControlUp(mode) {
    if (mode === null || antmanHeldMode === mode) {
      if (antmanHeldMode !== null) {
        antmanHeldMode = null;
        if (antmanSizeMode !== "normal") {
          antmanModeTimer = Math.max(antmanModeTimer, 0.7);
        }
      }
    }
  }

  function handleAntmanControlFallbackClick(mode) {
    if (antmanGameState !== "playing") return;
    if (performance.now() - antmanLastPointerDownAt < 450) return;
    setAntmanSizeMode(mode, false);
  }

  function pickNextAntmanObstacleType() {
    let type;
    if (antmanStreakCount >= 2) {
      type = antmanStreakType === "laser" ? "wall" : "laser";
    } else if (!antmanStreakType) {
      type = "laser";
    } else {
      type = Math.random() < 0.56 ? (antmanStreakType === "laser" ? "wall" : "laser") : antmanStreakType;
    }
    if (type === antmanStreakType) {
      antmanStreakCount += 1;
    } else {
      antmanStreakType = type;
      antmanStreakCount = 1;
    }
    return type;
  }

  function spawnAntmanObstacle(xPos) {
    const type = pickNextAntmanObstacleType();
    antmanObstacles.push({
      type,
      x: xPos,
      w: type === "wall" ? 38 : 32,
      resolved: false,
      smashed: false,
      dissolved: false
    });
  }

  function spawnAntmanConfetti(count = 42) {
    if (!dom.antmanConfetti) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.antmanConfetti.innerHTML = "";

    const colors = ["#EF4444", "#DC2626", "#38BDF8", "#0EA5E9", "#E2E8F0", "#FCA5A5"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "antman-confetti__piece";
      const size = 6 + Math.random() * 6;
      piece.style.left = `${4 + Math.random() * 92}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${Math.round(size * (0.55 + Math.random() * 0.75))}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--dur", `${(1.75 + Math.random() * 1.15).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(Math.random() * 0.42).toFixed(2)}s`);
      piece.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 145)}px`);
      piece.style.setProperty("--spin", `${Math.round((Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 440))}deg`);
      dom.antmanConfetti.appendChild(piece);
    }
  }

  function setupAntmanCanvasContext() {
    const canvas = dom.antmanCanvas;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(ANTMAN_W * dpr);
    const targetH = Math.round(ANTMAN_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return ctx;
  }

  function drawAntmanCharacter(ctx, x, groundY, scale, mode, runPhase) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    // Aura de partículas Pym según el tamaño
    if (mode === "shrink" || mode === "grow") {
      const auraColor = mode === "shrink" ? "rgba(239, 68, 68, 0.36)" : "rgba(56, 189, 248, 0.34)";
      const ringColor = mode === "shrink" ? "#EF4444" : "#38BDF8";
      ctx.fillStyle = auraColor;
      ctx.beginPath();
      ctx.arc(0, -24, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -24, 21 + Math.sin(runPhase * 1.4) * 2.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    const stride = Math.sin(runPhase);
    const bounce = Math.abs(Math.cos(runPhase)) * 2.4;

    // Piernas corriendo (traje negro + rojo Ant-Man)
    ctx.lineCap = "round";
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(-2, -16 - bounce);
    ctx.lineTo(-2 + stride * 9, -2);
    ctx.stroke();

    ctx.strokeStyle = "#DC2626";
    ctx.beginPath();
    ctx.moveTo(2, -16 - bounce);
    ctx.lineTo(2 - stride * 9, -2);
    ctx.stroke();

    // Torso (traje rojo/negro con regulador Pym en el cinturón)
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-7, -33 - bounce, 14, 18);
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(-5, -32 - bounce, 10, 11);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-7, -20 - bounce, 14, 3);
    ctx.fillStyle = mode === "grow" ? "#38BDF8" : "#EF4444";
    ctx.beginPath();
    ctx.arc(0, -18.5 - bounce, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Brazo delantero balanceándose
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(2, -30 - bounce);
    ctx.lineTo(4 + stride * 7, -21 - bounce);
    ctx.stroke();

    // Casco plateado de Ant-Man + visor rojo brillante + antenas
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(0, -40 - bounce, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -46 - bounce);
    ctx.lineTo(-9, -53 - bounce);
    ctx.moveTo(4, -46 - bounce);
    ctx.lineTo(9, -53 - bounce);
    ctx.stroke();

    // Visor rojo brillante
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(1, -43 - bounce, 7.5, 4.5);
    ctx.fillStyle = "#FFE4E6";
    ctx.fillRect(3, -42 - bounce, 3.5, 1.5);

    ctx.restore();
  }

  function renderAntmanCanvas() {
    const ctx = setupAntmanCanvasContext();
    if (!ctx) return;

    ctx.save();
    if (antmanShakeTimer > 0) {
      const sx = (Math.random() - 0.5) * 2 * antmanShakeMag;
      const sy = (Math.random() - 0.5) * 2 * antmanShakeMag;
      ctx.translate(sx, sy);
    }

    // Fondo del pasillo tecnológico del Firewall de Doctor Doom
    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, ANTMAN_W, ANTMAN_H);

    // Franjas de circuitos verdes/azules moviéndose hacia la izquierda
    ctx.strokeStyle = "rgba(34, 197, 94, 0.14)";
    ctx.lineWidth = 1;
    const gridOffset = -(antmanBgScroll % 44);
    for (let x = gridOffset; x < ANTMAN_W + 44; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, ANTMAN_CEIL_Y);
      ctx.lineTo(x, ANTMAN_GROUND_Y);
      ctx.stroke();
    }
    for (let y = 62; y < ANTMAN_GROUND_Y; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ANTMAN_W, y);
      ctx.stroke();
    }

    // Techo blindado de Doom
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, ANTMAN_W, ANTMAN_CEIL_Y);
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(0, ANTMAN_CEIL_Y - 2, ANTMAN_W, 2);

    // Piso tecnológico deslizándose
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, ANTMAN_GROUND_Y, ANTMAN_W, ANTMAN_H - ANTMAN_GROUND_Y);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(0, ANTMAN_GROUND_Y, ANTMAN_W, 2.5);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 1.5;
    const floorOffset = -(antmanBgScroll % 36);
    for (let x = floorOffset; x < ANTMAN_W + 36; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, ANTMAN_GROUND_Y + 3);
      ctx.lineTo(x - 16, ANTMAN_H);
      ctx.stroke();
    }

    // Dibujar obstáculos (Láser verde de Doom / Muro agrietado de Firewall)
    for (let i = 0; i < antmanObstacles.length; i += 1) {
      const obs = antmanObstacles[i];
      if (obs.smashed || obs.dissolved) continue;

      if (obs.type === "laser") {
        // Emisor metálico superior + rejilla láser verde dejando solo un hueco diminuto abajo (26px)
        const beamBottom = ANTMAN_GROUND_Y - 26;
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(obs.x - 16, ANTMAN_CEIL_Y, 32, 16);
        ctx.fillStyle = "#22C55E";
        ctx.fillRect(obs.x - 12, ANTMAN_CEIL_Y + 13, 24, 3);

        // Resplandor verde de los rayos láser
        ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
        ctx.fillRect(obs.x - 14, ANTMAN_CEIL_Y + 16, 28, beamBottom - (ANTMAN_CEIL_Y + 16));

        // 3 haces de láser neón
        ctx.fillStyle = "#4ADE80";
        ctx.fillRect(obs.x - 9, ANTMAN_CEIL_Y + 16, 3.5, beamBottom - (ANTMAN_CEIL_Y + 16));
        ctx.fillRect(obs.x - 1.5, ANTMAN_CEIL_Y + 16, 3.5, beamBottom - (ANTMAN_CEIL_Y + 16));
        ctx.fillRect(obs.x + 6, ANTMAN_CEIL_Y + 16, 3.5, beamBottom - (ANTMAN_CEIL_Y + 16));

        // Barra límite inferior del láser (hueco diminuto para modo Hormiga)
        ctx.fillStyle = "#052E16";
        ctx.fillRect(obs.x - 16, beamBottom - 5, 32, 6);
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(obs.x - 14, beamBottom - 2, 28, 2);

        // Etiqueta clara "⬇️ ENCOGER"
        ctx.fillStyle = "rgba(153, 27, 27, 0.92)";
        ctx.fillRect(obs.x - 38, ANTMAN_CEIL_Y + 24, 76, 18);
        ctx.strokeStyle = "#FCA5A5";
        ctx.lineWidth = 1;
        ctx.strokeRect(obs.x - 38, ANTMAN_CEIL_Y + 24, 76, 18);
        if (typeof ctx.fillText === "function") {
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "bold 9.5px monospace";
          ctx.textAlign = "center";
          ctx.fillText("⬇ ENCOGER", obs.x, ANTMAN_CEIL_Y + 36);
        }
      } else {
        // Muro blindado agrietado del Firewall de Doom (para romper como Giant-Man)
        const wallH = 98;
        const wallTop = ANTMAN_GROUND_Y - wallH;
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(obs.x - 19, wallTop, 38, wallH);
        ctx.strokeStyle = "#22C55E";
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x - 19, wallTop, 38, wallH);

        // Grietas brillantes verdes del firewall (indicando que se puede destrozar)
        ctx.strokeStyle = "#4ADE80";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(obs.x - 8, wallTop + 14);
        ctx.lineTo(obs.x + 3, wallTop + 34);
        ctx.lineTo(obs.x - 6, wallTop + 56);
        ctx.lineTo(obs.x + 9, wallTop + 80);
        ctx.moveTo(obs.x + 3, wallTop + 34);
        ctx.lineTo(obs.x + 14, wallTop + 44);
        ctx.stroke();

        // Etiqueta clara "⬆️ ROMPER"
        ctx.fillStyle = "rgba(3, 105, 161, 0.94)";
        ctx.fillRect(obs.x - 36, wallTop - 24, 72, 18);
        ctx.strokeStyle = "#7DD3FC";
        ctx.lineWidth = 1;
        ctx.strokeRect(obs.x - 36, wallTop - 24, 72, 18);
        if (typeof ctx.fillText === "function") {
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "bold 9.5px monospace";
          ctx.textAlign = "center";
          ctx.fillText("⬆ ROMPER", obs.x, wallTop - 12);
        }
      }
    }

    // Dibujar a Ant-Man (escala animada fluida)
    drawAntmanCharacter(ctx, ANTMAN_PLAYER_X, ANTMAN_GROUND_Y, antmanScale, antmanSizeMode, antmanRunPhase);

    // Partículas (Pym rojas/azules y pedazos del muro destrozado)
    for (let i = 0; i < antmanParticles.length; i += 1) {
      const p = antmanParticles[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Textos flotantes (+1 ✓, 💥 ¡ROTO!, etc.)
    if (typeof ctx.fillText === "function") {
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      for (let i = 0; i < antmanFloatTexts.length; i += 1) {
        const ft = antmanFloatTexts[i];
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;
    }

    // Destello rojo si sufrió daño
    if (antmanDamageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(antmanDamageFlash * 0.65).toFixed(2)})`;
      ctx.fillRect(0, 0, ANTMAN_W, ANTMAN_H);
    }

    // Destello cuántico de victoria
    if (antmanVictoryFlash > 0) {
      ctx.fillStyle = `rgba(56, 189, 248, ${(antmanVictoryFlash * 0.45).toFixed(2)})`;
      ctx.fillRect(0, 0, ANTMAN_W, ANTMAN_H);
    }

    ctx.restore();
  }

  function triggerAntmanGameOver() {
    antmanGameState = "gameover";
    antmanHeldMode = null;
    stopAntmanRaf();
    updateAntmanHud();
    if (dom.antmanGameoverOverlay) dom.antmanGameoverOverlay.hidden = false;
    if (dom.antmanShrinkBtn) dom.antmanShrinkBtn.disabled = true;
    if (dom.antmanGrowBtn) dom.antmanGrowBtn.disabled = true;
    renderAntmanCanvas();
  }

  function completeAntmanVictory() {
    antmanGameState = "won";
    antmanHeldMode = null;
    antmanSizeMode = "normal";
    antmanVictoryFlash = 0.85;
    emitAntmanParticles(ANTMAN_PLAYER_X, ANTMAN_GROUND_Y - 26, "#EF4444", 18, 190, 90);
    emitAntmanParticles(ANTMAN_PLAYER_X, ANTMAN_GROUND_Y - 26, "#38BDF8", 18, 190, 90);
    addAntmanFloatText(ANTMAN_W * 0.5, 92, "🐜 ¡FIREWALL SUPERADO! 🔵🔴", "#38BDF8");

    updateAntmanHud();
    if (dom.antmanControls) dom.antmanControls.hidden = true;
    if (dom.antmanRecruitedBadge) dom.antmanRecruitedBadge.hidden = false;
    if (dom.antmanRewardCard) dom.antmanRewardCard.hidden = false;
    if (dom.antmanDone) dom.antmanDone.classList.add("is-highlighted");

    spawnAntmanConfetti(44);
    soundEngine.playAntmanVictory();
    triggerVibrate([25, 35, 50, 35, 70]);
    renderAntmanCanvas();

    antmanTimers.push(
      window.setTimeout(() => {
        if (dom.antmanRewardCard && typeof dom.antmanRewardCard.scrollIntoView === "function") {
          dom.antmanRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 150)
    );
  }

  function stepAntmanGame(now) {
    const dt = Math.min(0.05, Math.max(0.004, (now - antmanLastTickAt) / 1000));
    antmanLastTickAt = now;

    // Actualizar partículas y textos flotantes incluso brevemente tras ganar
    for (let i = antmanParticles.length - 1; i >= 0; i -= 1) {
      const p = antmanParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        antmanParticles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = antmanFloatTexts.length - 1; i >= 0; i -= 1) {
      const ft = antmanFloatTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        antmanFloatTexts.splice(i, 1);
        continue;
      }
      ft.y -= 28 * dt;
    }

    if (antmanShakeTimer > 0) antmanShakeTimer = Math.max(0, antmanShakeTimer - dt);
    if (antmanDamageFlash > 0) antmanDamageFlash = Math.max(0, antmanDamageFlash - dt * 1.8);
    if (antmanVictoryFlash > 0) antmanVictoryFlash = Math.max(0, antmanVictoryFlash - dt * 1.4);

    if (antmanGameState === "playing") {
      // Velocidad progresiva suave
      const speed = 150 + antmanClearedCount * 7;
      antmanBgScroll += speed * dt;
      antmanRunPhase += dt * (antmanSizeMode === "shrink" ? 18 : antmanSizeMode === "grow" ? 9.5 : 13.5);

      // Temporizador de tamaño Pym (~1.45s o mientras mantenga presionado el botón)
      if (antmanHeldMode) {
        antmanSizeMode = antmanHeldMode;
        antmanModeTimer = 1.45;
      } else if (antmanSizeMode !== "normal") {
        antmanModeTimer -= dt;
        if (antmanModeTimer <= 0) {
          antmanSizeMode = "normal";
          antmanModeTimer = 0;
          updateAntmanHud();
        }
      }

      // Escala visual animada fluida
      const targetScale =
        antmanSizeMode === "shrink" ? 0.34 : antmanSizeMode === "grow" ? 1.92 : 1.0;
      antmanScale += (targetScale - antmanScale) * Math.min(1, dt * 16);

      // Generar obstáculos hasta completar 10 superados
      const activeUnresolved = antmanObstacles.filter((o) => !o.resolved).length;
      if (antmanClearedCount + activeUnresolved < ANTMAN_TOTAL_OBSTACLES) {
        const rightmostX = antmanObstacles.reduce((max, o) => Math.max(max, o.x), -999);
        if (rightmostX < ANTMAN_W - 258) {
          spawnAntmanObstacle(ANTMAN_W + 52);
        }
      }

      // Mover obstáculos y evaluar colisiones / superación
      for (let i = antmanObstacles.length - 1; i >= 0; i -= 1) {
        const obs = antmanObstacles[i];
        obs.x -= speed * dt;

        if (!obs.resolved) {
          if (obs.type === "laser") {
            const inZone = obs.x - 16 <= ANTMAN_PLAYER_X + 14 && obs.x + 16 >= ANTMAN_PLAYER_X - 14;
            if (inZone && antmanSizeMode !== "shrink" && antmanScale > 0.58) {
              // Chocó con el láser por no encogerse
              obs.resolved = true;
              obs.dissolved = true;
              antmanLivesCount -= 1;
              antmanDamageFlash = 0.72;
              antmanShakeTimer = 0.24;
              antmanShakeMag = 6;
              emitAntmanParticles(ANTMAN_PLAYER_X + 10, ANTMAN_GROUND_Y - 28, "#EF4444", 12, 160, 140);
              addAntmanFloatText(ANTMAN_PLAYER_X + 10, ANTMAN_GROUND_Y - 58, "¡ENCOGE! ⬇️", "#F87171");
              soundEngine.playAntmanHit();
              triggerVibrate([35, 25, 35]);
              updateAntmanHud();
              if (antmanLivesCount <= 0) {
                triggerAntmanGameOver();
                return;
              }
            } else if (obs.x + 18 < ANTMAN_PLAYER_X - 14) {
              // ¡Pasó limpio por debajo del láser!
              obs.resolved = true;
              antmanClearedCount += 1;
              emitAntmanParticles(ANTMAN_PLAYER_X, ANTMAN_GROUND_Y - 12, "#EF4444", 8, 110, 60);
              addAntmanFloatText(ANTMAN_PLAYER_X + 14, ANTMAN_GROUND_Y - 46, "+1 ✓", "#4ADE80");
              soundEngine.playAntmanPass();
              updateAntmanHud();
              if (antmanClearedCount >= ANTMAN_TOTAL_OBSTACLES) {
                completeAntmanVictory();
                break;
              }
            }
          } else {
            // Muro de Firewall agrietado de Doom
            const hitsWall = obs.x - 20 <= ANTMAN_PLAYER_X + 26 && obs.x + 20 >= ANTMAN_PLAYER_X - 14;
            if (hitsWall) {
              if (antmanSizeMode === "grow" || antmanScale >= 1.38) {
                // ¡GIANT-MAN DESTROZA EL MURO!
                obs.resolved = true;
                obs.smashed = true;
                antmanClearedCount += 1;
                antmanShakeTimer = 0.28;
                antmanShakeMag = 8.5;
                emitAntmanParticles(obs.x, ANTMAN_GROUND_Y - 48, "#22C55E", 14, 210, 320);
                emitAntmanParticles(obs.x, ANTMAN_GROUND_Y - 48, "#38BDF8", 10, 185, 240);
                addAntmanFloatText(obs.x, ANTMAN_GROUND_Y - 96, "💥 ¡ROTO!", "#7DD3FC");
                soundEngine.playAntmanSmash();
                triggerVibrate([24, 18, 34]);
                updateAntmanHud();
                if (antmanClearedCount >= ANTMAN_TOTAL_OBSTACLES) {
                  completeAntmanVictory();
                  break;
                }
              } else {
                // Chocó con el muro sin ser Giant-Man
                obs.resolved = true;
                obs.dissolved = true;
                antmanLivesCount -= 1;
                antmanDamageFlash = 0.72;
                antmanShakeTimer = 0.24;
                antmanShakeMag = 6;
                emitAntmanParticles(obs.x, ANTMAN_GROUND_Y - 36, "#EF4444", 12, 160, 180);
                addAntmanFloatText(ANTMAN_PLAYER_X + 10, ANTMAN_GROUND_Y - 58, "¡AGRANDA! ⬆️", "#F87171");
                soundEngine.playAntmanHit();
                triggerVibrate([35, 25, 35]);
                updateAntmanHud();
                if (antmanLivesCount <= 0) {
                  triggerAntmanGameOver();
                  return;
                }
              }
            }
          }
        }

        if (obs.x < -60) {
          antmanObstacles.splice(i, 1);
        }
      }

      updateAntmanHud();
    }

    renderAntmanCanvas();

    if (antmanGameState === "playing" || antmanParticles.length > 0 || antmanFloatTexts.length > 0 || antmanVictoryFlash > 0) {
      antmanRafId = window.requestAnimationFrame(stepAntmanGame);
    } else {
      antmanRafId = null;
    }
  }

  function startAntmanRun() {
    clearAntmanTimers();
    stopAntmanRaf();
    antmanGameState = "playing";
    antmanClearedCount = 0;
    antmanLivesCount = 3;
    antmanSizeMode = "normal";
    antmanHeldMode = null;
    antmanModeTimer = 0;
    antmanScale = 1;
    antmanRunPhase = 0;
    antmanBgScroll = 0;
    antmanShakeTimer = 0;
    antmanDamageFlash = 0;
    antmanVictoryFlash = 0;
    antmanObstacles = [];
    antmanParticles = [];
    antmanFloatTexts = [];
    antmanStreakType = "";
    antmanStreakCount = 0;

    if (dom.antmanGameoverOverlay) dom.antmanGameoverOverlay.hidden = true;
    if (dom.antmanRecruitedBadge) dom.antmanRecruitedBadge.hidden = true;
    if (dom.antmanRewardCard) dom.antmanRewardCard.hidden = true;
    if (dom.antmanControls) dom.antmanControls.hidden = false;
    if (dom.antmanShrinkBtn) dom.antmanShrinkBtn.disabled = false;
    if (dom.antmanGrowBtn) dom.antmanGrowBtn.disabled = false;
    if (dom.antmanDone) dom.antmanDone.classList.remove("is-highlighted");
    if (dom.antmanConfetti) dom.antmanConfetti.innerHTML = "";

    // Primer obstáculo entrando suavemente desde la derecha
    spawnAntmanObstacle(ANTMAN_W + 76);
    updateAntmanHud();
    renderAntmanCanvas();

    antmanLastTickAt = performance.now();
    antmanRafId = window.requestAnimationFrame(stepAntmanGame);
  }

  function handleAntmanStartGame() {
    if (isAntmanIntroLeaving) return;
    isAntmanIntroLeaving = true;
    clearAntmanTimers();

    soundEngine.playAntmanShrink();
    triggerVibrate([18, 25, 35]);

    if (dom.antmanIntroCard) {
      dom.antmanIntroCard.classList.add("is-leaving");
    }

    antmanTimers.push(
      window.setTimeout(() => {
        if (dom.antmanIntroCard) {
          dom.antmanIntroCard.hidden = true;
          dom.antmanIntroCard.classList.remove("is-leaving");
        }
        if (dom.antmanCard) {
          dom.antmanCard.hidden = false;
          if (dom.antmanScroll) dom.antmanScroll.scrollTop = 0;
        }
        startAntmanRun();
      }, 260)
    );
  }

  function resetAntmanView() {
    clearAntmanTimers();
    stopAntmanRaf();
    antmanGameState = "idle";
    antmanClearedCount = 0;
    antmanLivesCount = 3;
    antmanSizeMode = "normal";
    antmanHeldMode = null;
    antmanModeTimer = 0;
    antmanScale = 1;
    antmanObstacles = [];
    antmanParticles = [];
    antmanFloatTexts = [];
    antmanShakeTimer = 0;
    antmanDamageFlash = 0;
    antmanVictoryFlash = 0;
    isAntmanIntroLeaving = false;

    if (dom.antmanConfetti) dom.antmanConfetti.innerHTML = "";
    if (dom.antmanGameoverOverlay) dom.antmanGameoverOverlay.hidden = true;
    if (dom.antmanRecruitedBadge) dom.antmanRecruitedBadge.hidden = true;
    if (dom.antmanRewardCard) dom.antmanRewardCard.hidden = true;
    if (dom.antmanControls) dom.antmanControls.hidden = false;
    if (dom.antmanShrinkBtn) dom.antmanShrinkBtn.disabled = false;
    if (dom.antmanGrowBtn) dom.antmanGrowBtn.disabled = false;
    if (dom.antmanDone) dom.antmanDone.classList.remove("is-highlighted");
    if (dom.antmanIntroCard) {
      dom.antmanIntroCard.classList.remove("is-leaving");
      dom.antmanIntroCard.hidden = false;
    }
    if (dom.antmanCard) {
      dom.antmanCard.hidden = true;
    }

    updateAntmanHud();
  }

  /* ============================================================
     VISTA INTERACTIVA "DEFENSA DE NUEVA YORK — SPIDER-MAN" (tipoVista: "spiderman" — DÍA 18)
     Minijuego Arcade HTML5 Canvas a 60fps: derriba 12 drones de Doom con telarañas
     ============================================================ */
  const SPIDEY_W = 440;
  const SPIDEY_H = 320;
  const SPIDEY_SHOOTER_X = 220;
  const SPIDEY_SHOOTER_Y = 294;
  const SPIDEY_TOTAL_DRONES = 12;
  const SPIDEY_HIT_RADIUS = 46;
  const SPIDEY_BUILDINGS = [
    { x: 0, w: 34, h: 66, winRows: 3 },
    { x: 32, w: 38, h: 92, winRows: 4 },
    { x: 68, w: 28, h: 58, winRows: 2 },
    { x: 94, w: 42, h: 112, winRows: 5, spire: true },
    { x: 134, w: 36, h: 74, winRows: 3 },
    { x: 168, w: 34, h: 54, winRows: 2 },
    { x: 200, w: 40, h: 86, winRows: 4 },
    { x: 238, w: 32, h: 62, winRows: 3 },
    { x: 268, w: 46, h: 118, winRows: 5, spire: true },
    { x: 312, w: 34, h: 78, winRows: 3 },
    { x: 344, w: 36, h: 56, winRows: 2 },
    { x: 378, w: 34, h: 94, winRows: 4 },
    { x: 410, w: 32, h: 70, winRows: 3 }
  ];

  function isSpideyView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "spiderman";
  }

  function clearSpideyTimers() {
    spideyTimers.forEach((id) => window.clearTimeout(id));
    spideyTimers = [];
  }

  function stopSpideyRaf() {
    if (spideyRafId !== null) {
      window.cancelAnimationFrame(spideyRafId);
      spideyRafId = null;
    }
  }

  function initSpideyRain() {
    spideyRaindrops = Array.from({ length: 42 }, () => ({
      x: Math.random() * SPIDEY_W,
      y: Math.random() * SPIDEY_H,
      len: 10 + Math.random() * 14,
      speed: 220 + Math.random() * 140,
      alpha: 0.16 + Math.random() * 0.24
    }));
  }

  function spawnSpideyConfetti(count = 44) {
    if (!dom.spideyConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.spideyConfetti.innerHTML = "";
    const colors = ["#EF4444", "#DC2626", "#2563EB", "#3B82F6", "#F8FAFC", "#FACC15"];

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "spidey-confetti__piece";
      const left = Math.round(Math.random() * 100);
      const drift = Math.round((Math.random() - 0.5) * 140);
      const spin = Math.round(280 + Math.random() * 520);
      const dur = (1.7 + Math.random() * 1.45).toFixed(2);
      const delay = (Math.random() * 0.4).toFixed(2);
      const w = Math.round(6 + Math.random() * 5);
      const h = Math.round(10 + Math.random() * 7);

      piece.style.left = `${left}%`;
      piece.style.width = `${w}px`;
      piece.style.height = `${h}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--drift", `${drift}px`);
      piece.style.setProperty("--spin", `${spin}deg`);
      piece.style.setProperty("--dur", `${dur}s`);
      piece.style.setProperty("--delay", `${delay}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      spideyTimers.push(window.setTimeout(cleanup, Math.round((Number(dur) + Number(delay) + 0.3) * 1000)));
      dom.spideyConfetti.appendChild(piece);
    }
  }

  function emitSpideyParticles(x, y, color, count = 10, spread = 165) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 36 + Math.random() * spread;
      spideyParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 2.2 + Math.random() * 3.8,
        color,
        life: 0.34 + Math.random() * 0.28,
        maxLife: 0.62
      });
    }
  }

  function addSpideyFloatText(x, y, text, color) {
    spideyFloatTexts.push({
      x: Math.max(46, Math.min(SPIDEY_W - 46, x)),
      y: Math.max(36, y),
      text,
      color,
      life: 0.78,
      maxLife: 0.78
    });
  }

  function spawnSpideyDrone() {
    let x = 80 + Math.random() * (SPIDEY_W - 160);
    let y = 62 + Math.random() * 124;

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candX = 64 + Math.random() * (SPIDEY_W - 128);
      const candY = 58 + Math.random() * 128;
      let clear = true;
      for (let i = 0; i < spideyDrones.length; i += 1) {
        const d = spideyDrones[i];
        const dist = Math.hypot(candX - d.x, candY - d.y);
        if (dist < 102) {
          clear = false;
          break;
        }
      }
      if (clear) {
        x = candX;
        y = candY;
        break;
      }
    }

    const dirX = Math.random() < 0.5 ? -1 : 1;
    const speedX = 28 + Math.random() * 34 + spideyDownedCount * 1.8;
    const speedY = (Math.random() - 0.5) * 26;
    const chargeDuration = Math.max(2.75, 3.35 - spideyDownedCount * 0.04);

    spideyDrones.push({
      id: spideyNextDroneId++,
      x,
      y,
      vx: dirX * speedX,
      vy: speedY,
      radius: 22,
      bobPhase: Math.random() * Math.PI * 2,
      age: 0,
      charge: 0,
      chargeDuration,
      webbed: false,
      webTimer: 0
    });
  }

  function updateSpideyHud() {
    if (dom.spideyDronesLabel) {
      dom.spideyDronesLabel.textContent = `DRONES: ${spideyDownedCount} / ${SPIDEY_TOTAL_DRONES}`;
    }

    const shownCombo = Math.max(1, spideyCombo);
    if (dom.spideyComboPill) {
      dom.spideyComboPill.textContent = `COMBO x${shownCombo}`;
      dom.spideyComboPill.classList.toggle("is-hot", spideyCombo >= 2);
    }

    if (dom.spideyLives) {
      const hearts = "❤️".repeat(Math.max(0, spideyLivesCount)) + "🖤".repeat(Math.max(0, 3 - spideyLivesCount));
      dom.spideyLives.textContent = hearts;
      dom.spideyLives.setAttribute("aria-label", `${spideyLivesCount} vidas restantes`);
    }

    if (dom.spideyArena) {
      dom.spideyArena.dataset.state = spideyGameState;
      dom.spideyArena.dataset.drones = String(spideyDownedCount);
      dom.spideyArena.dataset.combo = String(shownCombo);
      const activeTarget = spideyDrones.find((d) => !d.webbed);
      if (activeTarget) {
        dom.spideyArena.dataset.targetX = String(Math.round(activeTarget.x));
        dom.spideyArena.dataset.targetY = String(Math.round(activeTarget.y));
      } else {
        dom.spideyArena.dataset.targetX = "";
        dom.spideyArena.dataset.targetY = "";
      }
    }
  }

  function triggerSpideyGameOver() {
    spideyGameState = "gameover";
    spideyDamageFlash = 0.88;
    updateSpideyHud();

    if (dom.spideyGameoverOverlay) {
      dom.spideyGameoverOverlay.hidden = false;
    }
    if (dom.spideyGuide) {
      dom.spideyGuide.textContent = "Los drones dispararon... ¡Toca Reintentar y dispara tus telarañas! 🕸️";
    }
    soundEngine.playSpideyLaserHit();
    triggerVibrate([55, 35, 70]);
  }

  function completeSpideyVictory() {
    if (spideyGameState === "won") return;
    spideyGameState = "won";
    spideyDownedCount = SPIDEY_TOTAL_DRONES;
    spideyVictoryFlash = 0.85;
    spideyLasers = [];
    spideyDrones = [];

    emitSpideyParticles(SPIDEY_W * 0.5, SPIDEY_H * 0.42, "#EF4444", 18, 220);
    emitSpideyParticles(SPIDEY_W * 0.5, SPIDEY_H * 0.42, "#3B82F6", 18, 220);
    emitSpideyParticles(SPIDEY_W * 0.5, SPIDEY_H * 0.42, "#F8FAFC", 16, 200);
    addSpideyFloatText(SPIDEY_W * 0.5, 118, "🕸️ ¡NUEVA YORK A SALVO!", "#F8FAFC");

    updateSpideyHud();

    if (dom.spideyGameoverOverlay) dom.spideyGameoverOverlay.hidden = true;
    if (dom.spideyGuide) {
      dom.spideyGuide.textContent = "✨ ¡Nueva York a salvo! Spider-Man se unió a tu equipo 🕸️☔";
    }
    if (dom.spideyRecruitedBadge) dom.spideyRecruitedBadge.hidden = false;
    if (dom.spideyRewardCard) dom.spideyRewardCard.hidden = false;
    if (dom.spideyDone) dom.spideyDone.classList.add("is-highlighted");

    spawnSpideyConfetti(44);
    soundEngine.playSpideyVictory();
    triggerVibrate([40, 45, 70, 45, 110]);

    spideyTimers.push(
      window.setTimeout(() => {
        if (dom.spideyRewardCard && typeof dom.spideyRewardCard.scrollIntoView === "function") {
          dom.spideyRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 220)
    );
  }

  function handleSpideyCanvasPointerDown(event) {
    if (spideyGameState !== "playing" || !dom.spideyCanvas) return;
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }

    const rect =
      typeof dom.spideyCanvas.getBoundingClientRect === "function"
        ? dom.spideyCanvas.getBoundingClientRect()
        : { left: 0, top: 0, width: SPIDEY_W, height: SPIDEY_H };
    const rectW = rect.width || SPIDEY_W;
    const rectH = rect.height || SPIDEY_H;
    const rawX = typeof event.clientX === "number" ? event.clientX - rect.left : rectW * 0.5;
    const rawY = typeof event.clientY === "number" ? event.clientY - rect.top : rectH * 0.4;
    const tapX = Math.max(0, Math.min(SPIDEY_W, (rawX / rectW) * SPIDEY_W));
    const tapY = Math.max(0, Math.min(SPIDEY_H, (rawY / rectH) * SPIDEY_H));

    spideyAimX = tapX;
    spideyAimY = tapY;

    // Buscar el drone activo más cercano dentro del hitbox táctil generoso
    let closestDrone = null;
    let closestDist = SPIDEY_HIT_RADIUS + 1;
    for (let i = 0; i < spideyDrones.length; i += 1) {
      const d = spideyDrones[i];
      if (d.webbed) continue;
      const dist = Math.hypot(tapX - d.x, tapY - d.y);
      if (dist <= SPIDEY_HIT_RADIUS && dist < closestDist) {
        closestDist = dist;
        closestDrone = d;
      }
    }

    if (closestDrone) {
      closestDrone.webbed = true;
      closestDrone.webTimer = 0.14;
      spideyDownedCount += 1;
      spideyCombo += 1;
      spideyShakeTimer = 0.14;
      spideyShakeMag = 4.5;
      spideyAimX = closestDrone.x;
      spideyAimY = closestDrone.y;

      spideyWebShots.push({
        x1: SPIDEY_SHOOTER_X,
        y1: SPIDEY_SHOOTER_Y,
        x2: closestDrone.x,
        y2: closestDrone.y,
        life: 0.28,
        maxLife: 0.28,
        hit: true
      });

      emitSpideyParticles(closestDrone.x, closestDrone.y, "#F8FAFC", 10, 175);
      emitSpideyParticles(closestDrone.x, closestDrone.y, "#22C55E", 12, 195);
      addSpideyFloatText(
        closestDrone.x,
        closestDrone.y - 22,
        spideyCombo >= 2 ? `🕸️ THWIP! x${spideyCombo}` : "🕸️ ¡THWIP!",
        spideyCombo >= 3 ? "#FACC15" : "#F8FAFC"
      );

      soundEngine.playSpideyThwip();
      soundEngine.playSpideyDronePop(spideyCombo);
      triggerVibrate(18);
      updateSpideyHud();

      if (spideyDownedCount >= SPIDEY_TOTAL_DRONES) {
        completeSpideyVictory();
      }
      renderSpideyCanvas();
      return;
    }

    // Disparo cosmético de telaraña al cielo si tocó fuera de un drone (sin penalizar vidas)
    spideyWebShots.push({
      x1: SPIDEY_SHOOTER_X,
      y1: SPIDEY_SHOOTER_Y,
      x2: tapX,
      y2: tapY,
      life: 0.2,
      maxLife: 0.2,
      hit: false
    });
    emitSpideyParticles(tapX, tapY, "#E2E8F0", 4, 72);
    soundEngine.playSpideyThwip();
    renderSpideyCanvas();
  }

  function drawSpideySenseLines(ctx, t) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 24);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = pulse;

    const pairs = [
      { pts: [[24, 28], [40, 16], [52, 28], [68, 16]], color: "#EF4444", w: 3 },
      { pts: [[84, 22], [96, 12], [108, 22], [120, 12]], color: "#FACC15", w: 2.5 },
      { pts: [[320, 12], [332, 22], [344, 12], [356, 22]], color: "#FACC15", w: 2.5 },
      { pts: [[372, 16], [388, 28], [400, 16], [416, 28]], color: "#EF4444", w: 3 }
    ];

    for (let i = 0; i < pairs.length; i += 1) {
      const p = pairs[i];
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.w;
      ctx.beginPath();
      ctx.moveTo(p.pts[0][0], p.pts[0][1]);
      for (let j = 1; j < p.pts.length; j += 1) {
        ctx.lineTo(p.pts[j][0], p.pts[j][1]);
      }
      ctx.stroke();
    }

    if (typeof ctx.fillText === "function") {
      ctx.font = "900 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#FACC15";
      ctx.fillText("⚡ ¡SENTIDO ARÁCNIDO — DISPARA! ⚡", SPIDEY_W * 0.5, 22);
    }
    ctx.restore();
  }

  function drawSpideyDrone(ctx, drone, t) {
    const bobY = Math.sin(t * 5.2 + drone.bobPhase) * 3.5;
    const cx = drone.x;
    const cy = drone.y + bobY;
    const inDanger = !drone.webbed && drone.charge >= 0.7;
    const dangerFlash = inDanger && Math.sin(t * 28) > 0;

    ctx.save();

    // Anillo circular de carga del drone (se llena en ~3.2s; >70% parpadea rojo)
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 3.2;
    ctx.stroke();

    if (!drone.webbed && drone.charge > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 30, -Math.PI * 0.5, -Math.PI * 0.5 + Math.min(1, drone.charge) * Math.PI * 2);
      ctx.strokeStyle = inDanger ? (dangerFlash ? "#FACC15" : "#EF4444") : "#22C55E";
      ctx.lineWidth = inDanger ? 4.2 : 3.4;
      ctx.stroke();
    }

    // Aura verde o roja de peligro
    ctx.fillStyle = inDanger ? "rgba(239, 68, 68, 0.28)" : "rgba(34, 197, 94, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();

    // Aletas laterales metálicas del drone de Doctor Doom
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 6);
    ctx.lineTo(cx - 12, cy - 11);
    ctx.lineTo(cx - 12, cy + 11);
    ctx.lineTo(cx - 24, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 24, cy - 6);
    ctx.lineTo(cx + 12, cy - 11);
    ctx.lineTo(cx + 12, cy + 11);
    ctx.lineTo(cx + 24, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chasis metálico oscuro verde-acero de Doom
    ctx.fillStyle = "#0F291E";
    ctx.strokeStyle = inDanger ? "#EF4444" : "#22C55E";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Visor / ojo láser central brillante
    ctx.fillStyle = inDanger ? (dangerFlash ? "#FEF08A" : "#EF4444") : "#4ADE80";
    ctx.beginPath();
    ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx - 1.8, cy - 1.8, 2, 0, Math.PI * 2);
    ctx.fill();

    // Envoltura de telaraña blanca cuando acaba de ser atrapado
    if (drone.webbed) {
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.moveTo(cx - 20, cy - 12);
      ctx.lineTo(cx + 20, cy + 12);
      ctx.moveTo(cx + 20, cy - 12);
      ctx.lineTo(cx - 20, cy + 12);
      ctx.moveTo(cx, cy - 21);
      ctx.lineTo(cx, cy + 21);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSpideyWebShooter(ctx) {
    const angle = Math.atan2(spideyAimY - SPIDEY_SHOOTER_Y, spideyAimX - SPIDEY_SHOOTER_X);
    ctx.save();
    ctx.translate(SPIDEY_SHOOTER_X, SPIDEY_SHOOTER_Y);

    // Base azul del traje en el centro inferior
    ctx.fillStyle = "#1E3A8A";
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 8, 26, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Lanzarredes rojo apuntando hacia el último disparo
    ctx.rotate(angle + Math.PI * 0.5);
    ctx.fillStyle = "#DC2626";
    ctx.strokeStyle = "#090D16";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -20, 14, 22);
    ctx.strokeRect(-7, -20, 14, 22);

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(-3.5, -24, 7, 5);
    ctx.restore();
  }

  function renderSpideyCanvas() {
    if (!dom.spideyCanvas) return;
    const ctx = dom.spideyCanvas.getContext("2d");
    if (!ctx) return;

    const nowSec = performance.now() * 0.001;
    ctx.save();

    if (spideyShakeTimer > 0) {
      const s = spideyShakeMag * (spideyShakeTimer / 0.24);
      ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }

    // 1. Cielo nocturno lluvioso de Nueva York
    const sky = ctx.createLinearGradient(0, 0, 0, SPIDEY_H);
    sky.addColorStop(0, "#050914");
    sky.addColorStop(0.55, "#0B162D");
    sky.addColorStop(1, "#132242");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SPIDEY_W, SPIDEY_H);

    // Resplandor sutil rojo/azul en el horizonte
    ctx.fillStyle = "rgba(220, 38, 38, 0.08)";
    ctx.fillRect(0, SPIDEY_H - 125, SPIDEY_W * 0.55, 125);
    ctx.fillStyle = "rgba(37, 99, 235, 0.1)";
    ctx.fillRect(SPIDEY_W * 0.45, SPIDEY_H - 125, SPIDEY_W * 0.55, 125);

    // 2. Silueta de rascacielos de Nueva York en la parte inferior
    for (let i = 0; i < SPIDEY_BUILDINGS.length; i += 1) {
      const b = SPIDEY_BUILDINGS[i];
      const topY = SPIDEY_H - b.h;
      ctx.fillStyle = "#060B16";
      ctx.fillRect(b.x, topY, b.w, b.h);
      ctx.strokeStyle = "rgba(59, 130, 246, 0.24)";
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, topY, b.w, b.h);

      if (b.spire) {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.5, topY);
        ctx.lineTo(b.x + b.w * 0.5, topY - 18);
        ctx.stroke();
      }

      // Ventanitas encendidas en los edificios
      for (let r = 0; r < b.winRows; r += 1) {
        const wy = topY + 10 + r * 15;
        if (wy > SPIDEY_H - 12) break;
        ctx.fillStyle = (i + r) % 3 === 0 ? "rgba(250, 204, 21, 0.34)" : "rgba(147, 197, 253, 0.22)";
        ctx.fillRect(b.x + 6, wy, 5, 6);
        if (b.w >= 34) {
          ctx.fillRect(b.x + b.w - 11, wy, 5, 6);
        }
      }
    }

    // 3. Lluvia diagonal animada
    ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
    ctx.lineWidth = 1.1;
    for (let i = 0; i < spideyRaindrops.length; i += 1) {
      const r = spideyRaindrops[i];
      ctx.globalAlpha = r.alpha;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - 4.2, r.y + r.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 4. Rayos de láser verde de drones que alcanzaron el 100%
    for (let i = 0; i < spideyLasers.length; i += 1) {
      const l = spideyLasers[i];
      const alpha = Math.max(0, l.life / l.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#22C55E";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x, SPIDEY_H);
      ctx.stroke();

      ctx.strokeStyle = "#DCFCE7";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x, SPIDEY_H);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Drones metálicos verdes de Doctor Doom + alerta de Sentido Arácnido (>70%)
    let anyDanger = false;
    for (let i = 0; i < spideyDrones.length; i += 1) {
      const d = spideyDrones[i];
      if (!d.webbed && d.charge >= 0.7) {
        anyDanger = true;
      }
      drawSpideyDrone(ctx, d, nowSec);
    }
    if (anyDanger && spideyGameState === "playing") {
      drawSpideySenseLines(ctx, nowSec);
    }

    // 6. Líneas blancas animadas de telaraña desde el lanzarredes inferior
    for (let i = 0; i < spideyWebShots.length; i += 1) {
      const w = spideyWebShots[i];
      const alpha = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = w.hit ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      if (w.hit) {
        // Anillito de impacto de telaraña
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(w.x2, w.y2, 16 * (1.25 - alpha * 0.4), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Lanzarredes de Spider-Man en la base central
    drawSpideyWebShooter(ctx);

    // 8. Partículas de explosión (verdes y blancas)
    for (let i = 0; i < spideyParticles.length; i += 1) {
      const p = spideyParticles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    // 9. Textos flotantes ("🕸️ ¡THWIP!", "⚡ ¡IMPACTO!")
    if (typeof ctx.fillText === "function") {
      for (let i = 0; i < spideyFloatTexts.length; i += 1) {
        const ft = spideyFloatTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = "900 13px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#060A14";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    // 10. Flash rojo de daño / destello blanco-azul de victoria
    if (spideyDamageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(spideyDamageFlash * 0.44).toFixed(3)})`;
      ctx.fillRect(0, 0, SPIDEY_W, SPIDEY_H);
    }
    if (spideyVictoryFlash > 0) {
      ctx.fillStyle = `rgba(59, 130, 246, ${(spideyVictoryFlash * 0.34).toFixed(3)})`;
      ctx.fillRect(0, 0, SPIDEY_W, SPIDEY_H);
    }

    ctx.restore();
  }

  function stepSpideyGame(now) {
    if (spideyGameState !== "playing" && spideyGameState !== "won") {
      spideyRafId = null;
      return;
    }

    const dt = spideyLastTickAt ? Math.min(0.05, Math.max(0.008, (now - spideyLastTickAt) / 1000)) : 0.016;
    spideyLastTickAt = now;

    if (spideyShakeTimer > 0) spideyShakeTimer = Math.max(0, spideyShakeTimer - dt);
    if (spideyDamageFlash > 0) spideyDamageFlash = Math.max(0, spideyDamageFlash - dt * 2.2);
    if (spideyVictoryFlash > 0) spideyVictoryFlash = Math.max(0, spideyVictoryFlash - dt * 1.4);

    // Animar lluvia diagonal
    for (let i = 0; i < spideyRaindrops.length; i += 1) {
      const r = spideyRaindrops[i];
      r.x -= r.speed * 0.28 * dt;
      r.y += r.speed * dt;
      if (r.y > SPIDEY_H + 16) {
        r.y = -16;
        r.x = Math.random() * (SPIDEY_W + 60);
      }
      if (r.x < -16) {
        r.x = SPIDEY_W + 12;
      }
    }

    // Actualizar disparos de telaraña
    for (let i = spideyWebShots.length - 1; i >= 0; i -= 1) {
      spideyWebShots[i].life -= dt;
      if (spideyWebShots[i].life <= 0) spideyWebShots.splice(i, 1);
    }

    // Actualizar rayos láser de Doom
    for (let i = spideyLasers.length - 1; i >= 0; i -= 1) {
      spideyLasers[i].life -= dt;
      if (spideyLasers[i].life <= 0) spideyLasers.splice(i, 1);
    }

    // Actualizar partículas y textos flotantes
    for (let i = spideyParticles.length - 1; i >= 0; i -= 1) {
      const p = spideyParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) spideyParticles.splice(i, 1);
    }
    for (let i = spideyFloatTexts.length - 1; i >= 0; i -= 1) {
      const ft = spideyFloatTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) spideyFloatTexts.splice(i, 1);
    }

    if (spideyGameState === "playing") {
      // Spawnear 1 o 2 drones simultáneamente (sin superar los restantes por derribar)
      const activeUnwebbed = spideyDrones.filter((d) => !d.webbed).length;
      const remainingToDown = Math.max(0, SPIDEY_TOTAL_DRONES - spideyDownedCount);
      const maxConcurrent = Math.min(remainingToDown, spideyDownedCount >= 3 ? 2 : 1);

      spideySpawnCooldown = Math.max(0, spideySpawnCooldown - dt);
      if (activeUnwebbed < maxConcurrent && spideySpawnCooldown <= 0) {
        spawnSpideyDrone();
        spideySpawnCooldown = 0.42;
      }

      // Actualizar drones activos y sus anillos de carga
      for (let i = spideyDrones.length - 1; i >= 0; i -= 1) {
        const d = spideyDrones[i];
        d.age += dt;

        if (d.webbed) {
          d.webTimer -= dt;
          if (d.webTimer <= 0) {
            emitSpideyParticles(d.x, d.y, "#22C55E", 8, 150);
            spideyDrones.splice(i, 1);
          }
          continue;
        }

        // Desplazamiento suave rebotando en los márgenes del cielo nocturno
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x < 52) {
          d.x = 52;
          d.vx = Math.abs(d.vx);
        } else if (d.x > SPIDEY_W - 52) {
          d.x = SPIDEY_W - 52;
          d.vx = -Math.abs(d.vx);
        }
        if (d.y < 52) {
          d.y = 52;
          d.vy = Math.abs(d.vy);
        } else if (d.y > 196) {
          d.y = 196;
          d.vy = -Math.abs(d.vy);
        }

        d.charge += dt / d.chargeDuration;
        if (d.charge >= 1) {
          // El drone cargó al 100% y dispara su láser verde hacia abajo
          spideyLasers.push({ x: d.x, y: d.y + 14, life: 0.34, maxLife: 0.34 });
          spideyLivesCount = Math.max(0, spideyLivesCount - 1);
          spideyCombo = 0;
          spideyDamageFlash = 0.72;
          spideyShakeTimer = 0.24;
          spideyShakeMag = 7;
          emitSpideyParticles(d.x, d.y, "#22C55E", 10, 145);
          addSpideyFloatText(d.x, Math.max(46, d.y - 16), "⚡ ¡IMPACTO!", "#F87171");
          spideyDrones.splice(i, 1);

          soundEngine.playSpideyLaserHit();
          triggerVibrate([35, 25, 45]);
          updateSpideyHud();

          if (spideyLivesCount <= 0) {
            triggerSpideyGameOver();
            break;
          }
        }
      }

      if (spideyGameState === "playing") {
        updateSpideyHud();
      }
    }

    renderSpideyCanvas();

    if (
      spideyGameState === "playing" ||
      spideyParticles.length > 0 ||
      spideyFloatTexts.length > 0 ||
      spideyWebShots.length > 0 ||
      spideyVictoryFlash > 0
    ) {
      spideyRafId = window.requestAnimationFrame(stepSpideyGame);
    } else {
      spideyRafId = null;
    }
  }

  function startSpideyDefense() {
    clearSpideyTimers();
    stopSpideyRaf();
    spideyGameState = "playing";
    spideyDownedCount = 0;
    spideyCombo = 0;
    spideyLivesCount = 3;
    spideyDrones = [];
    spideyWebShots = [];
    spideyLasers = [];
    spideyParticles = [];
    spideyFloatTexts = [];
    spideyShakeTimer = 0;
    spideyDamageFlash = 0;
    spideyVictoryFlash = 0;
    spideySpawnCooldown = 0.55;
    spideyAimX = SPIDEY_W * 0.5;
    spideyAimY = 120;
    initSpideyRain();

    if (dom.spideyGameoverOverlay) dom.spideyGameoverOverlay.hidden = true;
    if (dom.spideyRecruitedBadge) dom.spideyRecruitedBadge.hidden = true;
    if (dom.spideyRewardCard) dom.spideyRewardCard.hidden = true;
    if (dom.spideyDone) dom.spideyDone.classList.remove("is-highlighted");
    if (dom.spideyConfetti) dom.spideyConfetti.innerHTML = "";
    if (dom.spideyGuide) {
      dom.spideyGuide.textContent =
        "Toca cada drone verde de Doom para disparar tu telaraña antes de que dispare 🕸️";
    }

    // Primer drone apareciendo en el cielo lluvioso de Nueva York
    spawnSpideyDrone();
    updateSpideyHud();
    renderSpideyCanvas();

    spideyLastTickAt = performance.now();
    spideyRafId = window.requestAnimationFrame(stepSpideyGame);
  }

  function handleSpideyStartGame() {
    if (isSpideyIntroLeaving) return;
    isSpideyIntroLeaving = true;
    clearSpideyTimers();

    soundEngine.playSpideyThwip();
    triggerVibrate([18, 25, 35]);

    if (dom.spideyIntroCard) {
      dom.spideyIntroCard.classList.add("is-leaving");
    }

    spideyTimers.push(
      window.setTimeout(() => {
        if (dom.spideyIntroCard) {
          dom.spideyIntroCard.hidden = true;
          dom.spideyIntroCard.classList.remove("is-leaving");
        }
        if (dom.spideyCard) {
          dom.spideyCard.hidden = false;
          if (dom.spideyScroll) dom.spideyScroll.scrollTop = 0;
        }
        startSpideyDefense();
      }, 260)
    );
  }

  function resetSpideyView() {
    clearSpideyTimers();
    stopSpideyRaf();
    spideyGameState = "idle";
    spideyDownedCount = 0;
    spideyCombo = 0;
    spideyLivesCount = 3;
    spideyDrones = [];
    spideyWebShots = [];
    spideyLasers = [];
    spideyParticles = [];
    spideyFloatTexts = [];
    spideyShakeTimer = 0;
    spideyDamageFlash = 0;
    spideyVictoryFlash = 0;
    spideySpawnCooldown = 0;
    isSpideyIntroLeaving = false;

    if (dom.spideyConfetti) dom.spideyConfetti.innerHTML = "";
    if (dom.spideyGameoverOverlay) dom.spideyGameoverOverlay.hidden = true;
    if (dom.spideyRecruitedBadge) dom.spideyRecruitedBadge.hidden = true;
    if (dom.spideyRewardCard) dom.spideyRewardCard.hidden = true;
    if (dom.spideyDone) dom.spideyDone.classList.remove("is-highlighted");
    if (dom.spideyIntroCard) {
      dom.spideyIntroCard.classList.remove("is-leaving");
      dom.spideyIntroCard.hidden = false;
    }
    if (dom.spideyCard) {
      dom.spideyCard.hidden = true;
    }

    updateSpideyHud();
  }

  /* ============================================================
     VISTA INTERACTIVA "ROMPER EL ESCUDO DE LATVERIA — THOR" (tipoVista: "thor" — DÍA 19)
     Minijuego Arcade HTML5 Canvas a 60fps: carga el Mjolnir al 100% y lanza 3 rayos
     ============================================================ */
  const THOR_W = 440;
  const THOR_H = 310;
  const THOR_MAX_SHIELD = 3;
  const THOR_MJOLNIR_X = 220;
  const THOR_MJOLNIR_Y = 236;
  const THOR_SHIELD_CX = 220;
  const THOR_SHIELD_CY = 148;
  const THOR_SHIELD_R = 114;

  function isThorView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "thor";
  }

  function clearThorTimers() {
    thorTimers.forEach((id) => window.clearTimeout(id));
    thorTimers = [];
  }

  function stopThorRaf() {
    if (thorRafId !== null) {
      window.cancelAnimationFrame(thorRafId);
      thorRafId = null;
    }
  }

  function spawnThorConfetti(count = 48) {
    if (!dom.thorConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.thorConfetti.innerHTML = "";
    const colors = ["#38BDF8", "#7DD3FC", "#E2E8F0", "#FFFFFF", "#DC2626", "#EF4444"];

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "thor-confetti__piece";
      const left = Math.round(Math.random() * 100);
      const drift = Math.round((Math.random() - 0.5) * 146);
      const spin = Math.round(280 + Math.random() * 540);
      const dur = (1.7 + Math.random() * 1.45).toFixed(2);
      const delay = (Math.random() * 0.4).toFixed(2);
      const w = Math.round(6 + Math.random() * 5);
      const h = Math.round(10 + Math.random() * 7);

      piece.style.left = `${left}%`;
      piece.style.width = `${w}px`;
      piece.style.height = `${h}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--drift", `${drift}px`);
      piece.style.setProperty("--spin", `${spin}deg`);
      piece.style.setProperty("--dur", `${dur}s`);
      piece.style.setProperty("--delay", `${delay}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      thorTimers.push(window.setTimeout(cleanup, Math.round((Number(dur) + Number(delay) + 0.3) * 1000)));
      dom.thorConfetti.appendChild(piece);
    }
  }

  function emitThorParticles(x, y, color, count = 12, spread = 175) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * spread;
      thorParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        size: 2.2 + Math.random() * 4.2,
        color,
        life: 0.34 + Math.random() * 0.32,
        maxLife: 0.66
      });
    }
  }

  function addThorFloatText(x, y, text, color) {
    thorFloatTexts.push({
      x: Math.max(54, Math.min(THOR_W - 54, x)),
      y: Math.max(36, y),
      text,
      color,
      life: 0.92,
      maxLife: 0.92
    });
  }

  function buildThorBoltPath(x1, y1, x2, y2, segments = 8, jitter = 22) {
    const pts = [[x1, y1]];
    for (let i = 1; i < segments; i += 1) {
      const t = i / segments;
      const bx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter * 2;
      const by = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 8;
      pts.push([bx, by]);
    }
    pts.push([x2, y2]);
    return pts;
  }

  function spawnThorShieldShatter() {
    const shardColors = ["#22C55E", "#4ADE80", "#86EFAC", "#38BDF8", "#7DD3FC", "#E2E8F0"];
    for (let i = 0; i < 46; i += 1) {
      const angle = Math.PI + Math.random() * Math.PI;
      const r = 45 + Math.random() * (THOR_SHIELD_R - 35);
      const sx = THOR_SHIELD_CX + Math.cos(angle) * r;
      const sy = THOR_SHIELD_CY + Math.sin(angle) * r;
      const outAngle = Math.atan2(sy - THOR_SHIELD_CY, sx - THOR_SHIELD_CX) + (Math.random() - 0.5) * 0.6;
      const speed = 95 + Math.random() * 215;
      thorShards.push({
        x: sx,
        y: sy,
        vx: Math.cos(outAngle) * speed,
        vy: Math.sin(outAngle) * speed - 45,
        size: 5 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        color: shardColors[i % shardColors.length],
        life: 0.95 + Math.random() * 0.55,
        maxLife: 1.5
      });
    }
  }

  function updateThorHud() {
    const shieldPct = Math.max(0, Math.min(100, (thorShieldHp / THOR_MAX_SHIELD) * 100));
    const chargeInt = Math.max(0, Math.min(100, Math.round(thorCharge)));

    if (dom.thorShieldLabel) {
      dom.thorShieldLabel.textContent = `ESCUDO DE DOOM: ${thorShieldHp} / ${THOR_MAX_SHIELD}`;
    }
    if (dom.thorShieldBarFill) {
      dom.thorShieldBarFill.style.width = `${shieldPct.toFixed(1)}%`;
    }
    if (dom.thorChargeLabel) {
      dom.thorChargeLabel.textContent = `CARGA DE RAYO: ${chargeInt}%`;
    }
    if (dom.thorChargeBarFill) {
      dom.thorChargeBarFill.style.width = `${chargeInt}%`;
    }
    if (dom.thorArena) {
      dom.thorArena.dataset.state = thorGameState;
      dom.thorArena.dataset.shield = String(thorShieldHp);
      dom.thorArena.dataset.charge = String(chargeInt);
      dom.thorArena.dataset.strikes = String(THOR_MAX_SHIELD - thorShieldHp);
    }
  }

  function completeThorVictory() {
    if (thorGameState === "won") return;
    thorGameState = "won";
    thorShieldHp = 0;
    thorCharge = 100;
    thorVictoryFlash = 0.9;

    emitThorParticles(THOR_SHIELD_CX, THOR_SHIELD_CY - 40, "#38BDF8", 22, 230);
    emitThorParticles(THOR_SHIELD_CX, THOR_SHIELD_CY - 40, "#22C55E", 22, 240);
    emitThorParticles(THOR_SHIELD_CX, THOR_SHIELD_CY - 40, "#FFFFFF", 16, 200);
    addThorFloatText(THOR_W * 0.5, 92, "⚡ ¡ESCUDO DESTROZADO! ⚡", "#F8FAFC");

    updateThorHud();

    if (dom.thorTapWrap) dom.thorTapWrap.hidden = true;
    if (dom.thorTapBtn) dom.thorTapBtn.disabled = true;
    if (dom.thorGuide) {
      dom.thorGuide.textContent = "✨ ¡Escudo de Latveria destrozado! El camino hacia el Día 20 está abierto ⚡🔨";
    }
    if (dom.thorRecruitedBadge) dom.thorRecruitedBadge.hidden = false;
    if (dom.thorRewardCard) dom.thorRewardCard.hidden = false;
    if (dom.thorDone) dom.thorDone.classList.add("is-highlighted");

    spawnThorConfetti(48);
    soundEngine.playThorVictory();
    triggerVibrate([45, 40, 80, 40, 120]);

    thorTimers.push(
      window.setTimeout(() => {
        if (dom.thorRewardCard && typeof dom.thorRewardCard.scrollIntoView === "function") {
          dom.thorRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 220)
    );
  }

  function fireThorLightningStrike() {
    thorShieldHp = Math.max(0, thorShieldHp - 1);
    const strikeNum = THOR_MAX_SHIELD - thorShieldHp;
    thorCharge = 0;
    thorStrikeLockTimer = thorShieldHp > 0 ? 0.24 : 0;
    thorFlashAlpha = 0.92;
    thorShakeTimer = 0.36;
    thorShakeMag = thorShieldHp === 0 ? 11.5 : 7.5;

    const hitX = THOR_SHIELD_CX + (strikeNum === 1 ? -18 : strikeNum === 2 ? 20 : 0);
    const hitY = 74;

    // Rayo masivo central + 2 ramificaciones eléctricas desde el Mjolnir hasta la cúpula de Doom
    thorBolts.push({
      pts: buildThorBoltPath(THOR_MJOLNIR_X, THOR_MJOLNIR_Y - 26, hitX, hitY, 9, 24),
      width: 11,
      life: 0.44,
      maxLife: 0.44
    });
    thorBolts.push({
      pts: buildThorBoltPath(THOR_MJOLNIR_X, THOR_MJOLNIR_Y - 26, hitX - 48, hitY + 26, 7, 18),
      width: 5,
      life: 0.36,
      maxLife: 0.36
    });
    thorBolts.push({
      pts: buildThorBoltPath(THOR_MJOLNIR_X, THOR_MJOLNIR_Y - 26, hitX + 48, hitY + 26, 7, 18),
      width: 5,
      life: 0.36,
      maxLife: 0.36
    });

    emitThorParticles(hitX, hitY, "#38BDF8", 16, 200);
    emitThorParticles(hitX, hitY, "#FFFFFF", 12, 180);
    emitThorParticles(hitX, hitY, "#22C55E", 16, 210);

    soundEngine.playThorThunderStrike(strikeNum);
    triggerVibrate([35, 25, 60]);

    if (thorShieldHp === 2) {
      addThorFloatText(hitX, hitY + 22, "⚡ ¡IMPACTO 1 / 3!", "#7DD3FC");
      if (dom.thorGuide) {
        dom.thorGuide.textContent = "¡Primer rayo conectado! El escudo se agrietó... ¡sigue cargando rápido! ⚡";
      }
      updateThorHud();
    } else if (thorShieldHp === 1) {
      addThorFloatText(hitX, hitY + 22, "⚡ ¡ESCUDO AGRIETADO!", "#FACC15");
      if (dom.thorGuide) {
        dom.thorGuide.textContent = "¡Un último impacto! Carga al 100% para destrozar el escudo de Doom 🔨⚡";
      }
      updateThorHud();
    } else {
      spawnThorShieldShatter();
      completeThorVictory();
    }

    renderThorCanvas();
  }

  function handleThorChargeTap(event) {
    if (thorGameState !== "playing") return;
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    if (thorStrikeLockTimer > 0) return;

    // Cada golpe pide un poquito más de energía, manteniéndolo dinámico y cómodo en celular
    const gainPerTap = thorShieldHp === 3 ? 14 : thorShieldHp === 2 ? 11 : 9;
    thorCharge = Math.min(100, thorCharge + gainPerTap);

    if (dom.thorTapBtn) {
      dom.thorTapBtn.classList.add("is-tapping");
      thorTimers.push(
        window.setTimeout(() => {
          if (dom.thorTapBtn) dom.thorTapBtn.classList.remove("is-tapping");
        }, 90)
      );
    }

    emitThorParticles(
      THOR_MJOLNIR_X + (Math.random() - 0.5) * 44,
      THOR_MJOLNIR_Y - 12 + (Math.random() - 0.5) * 26,
      Math.random() < 0.65 ? "#38BDF8" : "#F8FAFC",
      6,
      115
    );
    soundEngine.playThorSpark(thorCharge);
    triggerVibrate(10);

    if (thorCharge >= 100) {
      fireThorLightningStrike();
      return;
    }

    updateThorHud();
    renderThorCanvas();
  }

  function handleThorBtnPointerDown(event) {
    if (thorGameState !== "playing") return;
    if (event && event.button !== undefined && event.button !== 0) return;
    thorLastPointerDownAt = performance.now();
    handleThorChargeTap(event);
  }

  function handleThorBtnFallbackClick(event) {
    if (performance.now() - thorLastPointerDownAt < 380) return;
    handleThorChargeTap(event);
  }

  function drawThorFortress(ctx) {
    const baseY = 148;
    ctx.save();

    // Base rocosa / muralla oscura de Latveria
    ctx.fillStyle = "#080F1C";
    ctx.fillRect(108, baseY - 12, 224, 16);

    // Torres laterales góticas
    ctx.fillStyle = "#0F172A";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.2;

    // Torre izquierda
    ctx.fillRect(130, baseY - 56, 30, 52);
    ctx.strokeRect(130, baseY - 56, 30, 52);
    ctx.beginPath();
    ctx.moveTo(126, baseY - 56);
    ctx.lineTo(145, baseY - 82);
    ctx.lineTo(164, baseY - 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Torre derecha
    ctx.fillRect(280, baseY - 56, 30, 52);
    ctx.strokeRect(280, baseY - 56, 30, 52);
    ctx.beginPath();
    ctx.moveTo(276, baseY - 56);
    ctx.lineTo(295, baseY - 82);
    ctx.lineTo(314, baseY - 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ciudadela central de Doctor Doom
    ctx.fillRect(166, baseY - 70, 108, 66);
    ctx.strokeRect(166, baseY - 70, 108, 66);
    ctx.beginPath();
    ctx.moveTo(192, baseY - 70);
    ctx.lineTo(220, baseY - 104);
    ctx.lineTo(248, baseY - 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ventanas verde neón de Doom
    const glowColor = thorShieldHp > 0 ? "#22C55E" : "#38BDF8";
    ctx.fillStyle = glowColor;
    ctx.fillRect(141, baseY - 42, 8, 12);
    ctx.fillRect(291, baseY - 42, 8, 12);
    ctx.fillRect(184, baseY - 46, 10, 14);
    ctx.fillRect(214, baseY - 52, 12, 18);
    ctx.fillRect(246, baseY - 46, 10, 14);

    // Puerta central
    ctx.fillStyle = "#040812";
    ctx.fillRect(208, baseY - 26, 24, 24);
    ctx.strokeStyle = glowColor;
    ctx.strokeRect(208, baseY - 26, 24, 24);

    ctx.restore();
  }

  function drawThorDoomShield(ctx, t) {
    if (thorShieldHp <= 0) return;

    const pulse = 0.72 + 0.28 * Math.sin(t * (thorShieldHp === 1 ? 16 : 5));
    const unstable = thorShieldHp === 1 && Math.sin(t * 24) > 0.35;

    ctx.save();

    // Cúpula verde neón translúcida protegiendo la fortaleza
    const domeGrad = ctx.createRadialGradient(
      THOR_SHIELD_CX,
      THOR_SHIELD_CY - 22,
      20,
      THOR_SHIELD_CX,
      THOR_SHIELD_CY,
      THOR_SHIELD_R
    );
    domeGrad.addColorStop(0, "rgba(34, 197, 94, 0.08)");
    domeGrad.addColorStop(0.68, unstable ? "rgba(239, 68, 68, 0.22)" : "rgba(34, 197, 94, 0.22)");
    domeGrad.addColorStop(1, unstable ? "rgba(74, 222, 128, 0.54)" : "rgba(34, 197, 94, 0.48)");

    ctx.beginPath();
    ctx.arc(THOR_SHIELD_CX, THOR_SHIELD_CY, THOR_SHIELD_R, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = domeGrad;
    ctx.fill();

    // Patrón hexagonal interior sobre la cúpula
    ctx.strokeStyle = `rgba(74, 222, 128, ${(0.24 * pulse).toFixed(2)})`;
    ctx.lineWidth = 1.1;
    const hexR = 18;
    for (let row = 0; row < 4; row += 1) {
      const hy = THOR_SHIELD_CY - 16 - row * 25;
      for (let col = -4; col <= 4; col += 1) {
        const hx = THOR_SHIELD_CX + col * 28 + (row % 2 === 0 ? 0 : 14);
        if (Math.hypot(hx - THOR_SHIELD_CX, hy - THOR_SHIELD_CY) > THOR_SHIELD_R - 14) continue;
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) {
          const a = (Math.PI / 3) * k + Math.PI / 6;
          const px = hx + Math.cos(a) * (hexR * 0.62);
          const py = hy + Math.sin(a) * (hexR * 0.62);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Borde exterior luminoso del escudo
    ctx.beginPath();
    ctx.arc(THOR_SHIELD_CX, THOR_SHIELD_CY, THOR_SHIELD_R, Math.PI, 0);
    ctx.strokeStyle = unstable ? "#86EFAC" : "#22C55E";
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Grietas progresivas según el daño (2 HP = grietas medias, 1 HP = grietas críticas)
    const cracks = [];
    if (thorShieldHp <= 2) {
      cracks.push([[188, 52], [202, 74], [194, 92], [210, 114]]);
      cracks.push([[252, 60], [238, 84], [248, 102], [232, 120]]);
    }
    if (thorShieldHp <= 1) {
      cracks.push([[220, 36], [214, 62], [228, 86], [218, 112], [234, 134]]);
      cracks.push([[146, 86], [166, 98], [158, 116], [178, 132]]);
      cracks.push([[296, 86], [274, 100], [282, 118], [262, 134]]);
    }

    if (cracks.length > 0) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < cracks.length; i += 1) {
        const c = cracks[i];
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(c[0][0], c[0][1]);
        for (let j = 1; j < c.length; j += 1) ctx.lineTo(c[j][0], c[j][1]);
        ctx.stroke();

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(c[0][0], c[0][1]);
        for (let j = 1; j < c.length; j += 1) ctx.lineTo(c[j][0], c[j][1]);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawThorMjolnir(ctx, t) {
    const ratio = Math.max(0, Math.min(1, thorCharge / 100));
    const bobY = Math.sin(t * 4.2) * 4;
    const vibAmp = 0.6 + ratio * 6.5;
    const vx = (Math.random() - 0.5) * vibAmp * 2;
    const vy = (Math.random() - 0.5) * vibAmp * 1.4;
    const mx = THOR_MJOLNIR_X + vx;
    const my = THOR_MJOLNIR_Y + bobY + vy;

    ctx.save();

    // Anillo circular eléctrico de carga alrededor del Mjolnir
    ctx.beginPath();
    ctx.arc(THOR_MJOLNIR_X, THOR_MJOLNIR_Y, 48, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 3.4;
    ctx.stroke();

    if (ratio > 0.01) {
      ctx.beginPath();
      ctx.arc(THOR_MJOLNIR_X, THOR_MJOLNIR_Y, 48, -Math.PI * 0.5, -Math.PI * 0.5 + ratio * Math.PI * 2);
      ctx.strokeStyle = ratio > 0.78 ? "#FFFFFF" : "#38BDF8";
      ctx.lineWidth = 4.2;
      ctx.stroke();
    }

    // Aura de rayos creciendo conforme sube la carga
    const aura = ctx.createRadialGradient(mx, my - 6, 6, mx, my - 6, 42 + ratio * 30);
    aura.addColorStop(0, `rgba(224, 242, 254, ${(0.22 + ratio * 0.45).toFixed(2)})`);
    aura.addColorStop(0.55, `rgba(56, 189, 248, ${(0.12 + ratio * 0.38).toFixed(2)})`);
    aura.addColorStop(1, "rgba(5, 10, 20, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(mx, my - 6, 42 + ratio * 30, 0, Math.PI * 2);
    ctx.fill();

    // Mango de cuero y pomo metálico
    ctx.fillStyle = "#92400E";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.8;
    ctx.fillRect(mx - 6, my + 2, 12, 34);
    ctx.strokeRect(mx - 6, my + 2, 12, 34);

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(mx - 8, my + 34, 16, 6);
    ctx.strokeRect(mx - 8, my + 34, 16, 6);

    // Cabeza metálica biselada del Mjolnir
    const headGrad = ctx.createLinearGradient(mx - 34, my - 28, mx + 34, my + 4);
    headGrad.addColorStop(0, "#F8FAFC");
    headGrad.addColorStop(0.45, "#CBD5E1");
    headGrad.addColorStop(1, "#475569");
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = ratio > 0.5 ? "#7DD3FC" : "#0F172A";
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(mx - 28, my - 28);
    ctx.lineTo(mx + 28, my - 28);
    ctx.lineTo(mx + 34, my - 20);
    ctx.lineTo(mx + 34, my - 2);
    ctx.lineTo(mx + 28, my + 6);
    ctx.lineTo(mx - 28, my + 6);
    ctx.lineTo(mx - 34, my - 2);
    ctx.lineTo(mx - 34, my - 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Grabado rúnico azul brillante en el centro del Mjolnir
    ctx.strokeStyle = ratio > 0.6 ? "#FFFFFF" : "#38BDF8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx - 10, my - 19);
    ctx.lineTo(mx, my - 11);
    ctx.lineTo(mx - 10, my - 3);
    ctx.moveTo(mx + 10, my - 19);
    ctx.lineTo(mx, my - 11);
    ctx.lineTo(mx + 10, my - 3);
    ctx.moveTo(mx, my - 21);
    ctx.lineTo(mx, my - 1);
    ctx.stroke();

    // Arcos de rayos azul eléctrico crepitando alrededor del martillo
    const arcCount = Math.floor(1 + ratio * 6);
    ctx.lineCap = "round";
    for (let i = 0; i < arcCount; i += 1) {
      const a1 = (Math.PI * 2 * i) / arcCount + t * 4.5;
      const r1 = 22 + Math.random() * 14;
      const r2 = 36 + ratio * 26;
      const x1 = mx + Math.cos(a1) * r1;
      const y1 = my - 10 + Math.sin(a1) * r1;
      const x2 = mx + Math.cos(a1 + 0.35) * r2;
      const y2 = my - 10 + Math.sin(a1 + 0.35) * r2;
      const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * 14;
      const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * 14;

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderThorCanvas() {
    if (!dom.thorCanvas) return;
    const ctx = dom.thorCanvas.getContext("2d");
    if (!ctx) return;

    const nowSec = performance.now() * 0.001;
    ctx.save();

    if (thorShakeTimer > 0) {
      const s = thorShakeMag * (thorShakeTimer / 0.36);
      ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }

    // 1. Cielo tormentoso de Latveria
    const sky = ctx.createLinearGradient(0, 0, 0, THOR_H);
    sky.addColorStop(0, "#040812");
    sky.addColorStop(0.5, "#0A172D");
    sky.addColorStop(1, "#0E2242");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, THOR_W, THOR_H);

    // Nubes tormentosas superiores con leve brillo eléctrico
    ctx.fillStyle = "rgba(56, 189, 248, 0.09)";
    ctx.beginPath();
    ctx.arc(85, 22, 68, 0, Math.PI * 2);
    ctx.arc(220, 14, 88, 0, Math.PI * 2);
    ctx.arc(360, 24, 72, 0, Math.PI * 2);
    ctx.fill();

    // Suelo de plataforma oscura abajo
    ctx.fillStyle = "#060C18";
    ctx.fillRect(0, 148, THOR_W, THOR_H - 148);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 148);
    ctx.lineTo(THOR_W, 148);
    ctx.stroke();

    // 2. Fortaleza de Doctor Doom + Escudo Hexagonal verde neón
    drawThorFortress(ctx);
    drawThorDoomShield(ctx, nowSec);

    // 3. Pedazos del escudo destrozado volando en mil fragmentos
    for (let i = 0; i < thorShards.length; i += 1) {
      const sh = thorShards[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.moveTo(0, -sh.size);
      ctx.lineTo(sh.size * 0.75, sh.size * 0.45);
      ctx.lineTo(-sh.size * 0.75, sh.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4. Mjolnir flotando y vibrando en el centro-abajo
    drawThorMjolnir(ctx, nowSec);

    // 5. Rayos masivos azul/blanco disparados desde Mjolnir al escudo
    for (let i = 0; i < thorBolts.length; i += 1) {
      const b = thorBolts[i];
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = b.width;
      ctx.beginPath();
      ctx.moveTo(b.pts[0][0], b.pts[0][1]);
      for (let j = 1; j < b.pts.length; j += 1) ctx.lineTo(b.pts[j][0], b.pts[j][1]);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(2, b.width * 0.42);
      ctx.beginPath();
      ctx.moveTo(b.pts[0][0], b.pts[0][1]);
      for (let j = 1; j < b.pts.length; j += 1) ctx.lineTo(b.pts[j][0], b.pts[j][1]);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Chispas y partículas
    for (let i = 0; i < thorParticles.length; i += 1) {
      const p = thorParticles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    // 7. Textos flotantes de impacto
    if (typeof ctx.fillText === "function") {
      for (let i = 0; i < thorFloatTexts.length; i += 1) {
        const ft = thorFloatTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = "900 13px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#050A14";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    // 8. Flash blanco/azul de relámpago al impactar el escudo
    if (thorFlashAlpha > 0) {
      ctx.fillStyle = `rgba(224, 242, 254, ${(thorFlashAlpha * 0.62).toFixed(3)})`;
      ctx.fillRect(0, 0, THOR_W, THOR_H);
    }
    if (thorVictoryFlash > 0) {
      ctx.fillStyle = `rgba(56, 189, 248, ${(thorVictoryFlash * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, THOR_W, THOR_H);
    }

    ctx.restore();
  }

  function stepThorGame(now) {
    if (thorGameState !== "playing" && thorGameState !== "won") {
      thorRafId = null;
      return;
    }

    const dt = thorLastTickAt ? Math.min(0.05, Math.max(0.008, (now - thorLastTickAt) / 1000)) : 0.016;
    thorLastTickAt = now;

    if (thorStrikeLockTimer > 0) thorStrikeLockTimer = Math.max(0, thorStrikeLockTimer - dt);
    if (thorShakeTimer > 0) thorShakeTimer = Math.max(0, thorShakeTimer - dt);
    if (thorFlashAlpha > 0) thorFlashAlpha = Math.max(0, thorFlashAlpha - dt * 2.5);
    if (thorVictoryFlash > 0) thorVictoryFlash = Math.max(0, thorVictoryFlash - dt * 1.4);

    // La carga baja suavemente si deja de tocar, dándole emoción
    if (thorGameState === "playing" && thorCharge > 0 && thorStrikeLockTimer <= 0) {
      const decayPerSec = thorShieldHp === 3 ? 10 : thorShieldHp === 2 ? 13 : 16;
      thorCharge = Math.max(0, thorCharge - decayPerSec * dt);
      updateThorHud();
    }

    for (let i = thorBolts.length - 1; i >= 0; i -= 1) {
      thorBolts[i].life -= dt;
      if (thorBolts[i].life <= 0) thorBolts.splice(i, 1);
    }
    for (let i = thorShards.length - 1; i >= 0; i -= 1) {
      const sh = thorShards[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 290 * dt;
      sh.rot += sh.vrot * dt;
      sh.life -= dt;
      if (sh.life <= 0) thorShards.splice(i, 1);
    }
    for (let i = thorParticles.length - 1; i >= 0; i -= 1) {
      const p = thorParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.life -= dt;
      if (p.life <= 0) thorParticles.splice(i, 1);
    }
    for (let i = thorFloatTexts.length - 1; i >= 0; i -= 1) {
      const ft = thorFloatTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) thorFloatTexts.splice(i, 1);
    }

    renderThorCanvas();

    if (
      thorGameState === "playing" ||
      thorBolts.length > 0 ||
      thorShards.length > 0 ||
      thorParticles.length > 0 ||
      thorFloatTexts.length > 0 ||
      thorFlashAlpha > 0 ||
      thorVictoryFlash > 0
    ) {
      thorRafId = window.requestAnimationFrame(stepThorGame);
    } else {
      thorRafId = null;
    }
  }

  function startThorStorm() {
    clearThorTimers();
    stopThorRaf();
    thorGameState = "playing";
    thorShieldHp = THOR_MAX_SHIELD;
    thorCharge = 0;
    thorStrikeLockTimer = 0;
    thorFlashAlpha = 0;
    thorVictoryFlash = 0;
    thorShakeTimer = 0;
    thorBolts = [];
    thorShards = [];
    thorParticles = [];
    thorFloatTexts = [];

    if (dom.thorTapWrap) dom.thorTapWrap.hidden = false;
    if (dom.thorTapBtn) {
      dom.thorTapBtn.disabled = false;
      dom.thorTapBtn.classList.remove("is-tapping");
    }
    if (dom.thorRecruitedBadge) dom.thorRecruitedBadge.hidden = true;
    if (dom.thorRewardCard) dom.thorRewardCard.hidden = true;
    if (dom.thorDone) dom.thorDone.classList.remove("is-highlighted");
    if (dom.thorConfetti) dom.thorConfetti.innerHTML = "";
    if (dom.thorGuide) {
      dom.thorGuide.textContent =
        "Toca rápido el botón o el lienzo para cargar el Mjolnir al 100% y lanzar 3 rayos ⚡";
    }

    updateThorHud();
    renderThorCanvas();

    thorLastTickAt = performance.now();
    thorRafId = window.requestAnimationFrame(stepThorGame);
  }

  function handleThorStartGame() {
    if (isThorIntroLeaving) return;
    isThorIntroLeaving = true;
    clearThorTimers();

    soundEngine.playThorThunderStrike(1);
    triggerVibrate([20, 25, 45]);

    if (dom.thorIntroCard) {
      dom.thorIntroCard.classList.add("is-leaving");
    }

    thorTimers.push(
      window.setTimeout(() => {
        if (dom.thorIntroCard) {
          dom.thorIntroCard.hidden = true;
          dom.thorIntroCard.classList.remove("is-leaving");
        }
        if (dom.thorCard) {
          dom.thorCard.hidden = false;
          if (dom.thorScroll) dom.thorScroll.scrollTop = 0;
        }
        startThorStorm();
      }, 260)
    );
  }

  function resetThorView() {
    clearThorTimers();
    stopThorRaf();
    thorGameState = "idle";
    thorShieldHp = THOR_MAX_SHIELD;
    thorCharge = 0;
    thorStrikeLockTimer = 0;
    thorFlashAlpha = 0;
    thorVictoryFlash = 0;
    thorShakeTimer = 0;
    thorBolts = [];
    thorShards = [];
    thorParticles = [];
    thorFloatTexts = [];
    isThorIntroLeaving = false;

    if (dom.thorConfetti) dom.thorConfetti.innerHTML = "";
    if (dom.thorTapWrap) dom.thorTapWrap.hidden = false;
    if (dom.thorTapBtn) {
      dom.thorTapBtn.disabled = false;
      dom.thorTapBtn.classList.remove("is-tapping");
    }
    if (dom.thorRecruitedBadge) dom.thorRecruitedBadge.hidden = true;
    if (dom.thorRewardCard) dom.thorRewardCard.hidden = true;
    if (dom.thorDone) dom.thorDone.classList.remove("is-highlighted");
    if (dom.thorIntroCard) {
      dom.thorIntroCard.classList.remove("is-leaving");
      dom.thorIntroCard.hidden = false;
    }
    if (dom.thorCard) {
      dom.thorCard.hidden = true;
    }

    updateThorHud();
  }

  /* ============================================================
     VISTA INTERACTIVA "BATALLA FINAL: VENGADORES VS. DOCTOR DOOM" (tipoVista: "doom" — DÍA 20)
     Fase 1: Asalto en Equipo (100% -> 40%) -> Fase 2: Choque de Rayos con Iron Man (40% -> 0%) -> Fase 3: "Y yo... soy Iron Man"
     ============================================================ */
  const DOOM_W = 440;
  const DOOM_H = 310;
  const DOOM_BOSS_X = 220;
  const DOOM_BOSS_Y = 74;
  const DOOM_ORB_HIT_RADIUS = 36;
  const DOOM_TEAM_ATTACKS = [
    {
      id: "spidey",
      label: "🕸️ SPIDER-MAN: ¡TELARAÑA!",
      shortName: "🕸️ SPIDER-MAN",
      callout: "🕸️ ¡TELARAÑA ENREDADA! -12%",
      color: "#F8FAFC",
      accent: "#EF4444"
    },
    {
      id: "antman",
      label: "🐜 ANT-MAN: ¡GIANT-MAN!",
      shortName: "🐜 ANT-MAN",
      callout: "🐜 ¡GOLPE GIANT-MAN! -12%",
      color: "#38BDF8",
      accent: "#EF4444"
    },
    {
      id: "loki",
      label: "🐍 LOKI: ¡ILUSIÓN!",
      shortName: "🐍 LOKI",
      callout: "🐍 ¡GUARDIA ROTA! -12%",
      color: "#FACC15",
      accent: "#10B981"
    },
    {
      id: "wanda",
      label: "🔴 WANDA: ¡MAGIA DEL CAOS!",
      shortName: "🔴 WANDA",
      callout: "🔴 ¡MAGIA DEL CAOS! -12%",
      color: "#F43F5E",
      accent: "#DC2626"
    },
    {
      id: "thor",
      label: "⚡ THOR: ¡RAYO ASGARDIANO!",
      shortName: "⚡ THOR",
      callout: "⚡ ¡RAYO ASGARDIANO! -12%",
      color: "#7DD3FC",
      accent: "#38BDF8"
    }
  ];

  function isDoomView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "doom";
  }

  function clearDoomTimers() {
    doomTimers.forEach((id) => window.clearTimeout(id));
    doomTimers = [];
  }

  function stopDoomRaf() {
    if (doomRafId !== null) {
      window.cancelAnimationFrame(doomRafId);
      doomRafId = null;
    }
  }

  function getDoomPipElements() {
    return [dom.doomPip0, dom.doomPip1, dom.doomPip2, dom.doomPip3, dom.doomPip4];
  }

  function spawnDoomConfetti(count = 60) {
    if (!dom.doomConfetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dom.doomConfetti.innerHTML = "";
    // Colores de todos los héroes: rojo, dorado, verde, azul, escarlata y plata
    const colors = ["#EF4444", "#FBBF24", "#10B981", "#38BDF8", "#BE185D", "#E2E8F0", "#2563EB", "#F59E0B"];

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "doom-confetti__piece";
      const left = Math.round(Math.random() * 100);
      const drift = Math.round((Math.random() - 0.5) * 160);
      const spin = Math.round(300 + Math.random() * 540);
      const dur = (1.75 + Math.random() * 1.5).toFixed(2);
      const delay = (Math.random() * 0.45).toFixed(2);
      const w = Math.round(6 + Math.random() * 5);
      const h = Math.round(10 + Math.random() * 8);

      piece.style.left = `${left}%`;
      piece.style.width = `${w}px`;
      piece.style.height = `${h}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--drift", `${drift}px`);
      piece.style.setProperty("--spin", `${spin}deg`);
      piece.style.setProperty("--dur", `${dur}s`);
      piece.style.setProperty("--delay", `${delay}s`);

      const cleanup = () => {
        if (piece.parentNode) piece.remove();
      };
      piece.addEventListener("animationend", cleanup);
      doomTimers.push(window.setTimeout(cleanup, Math.round((Number(dur) + Number(delay) + 0.3) * 1000)));
      dom.doomConfetti.appendChild(piece);
    }
  }

  function emitDoomParticles(x, y, color, count = 12, spread = 185) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 38 + Math.random() * spread;
      doomParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 2.2 + Math.random() * 4.2,
        color,
        life: 0.36 + Math.random() * 0.34,
        maxLife: 0.7
      });
    }
  }

  function spawnDoomDisintegration() {
    const dustColors = ["#22C55E", "#10B981", "#064E3B", "#CBD5E1", "#64748B", "#FBBF24"];
    for (let i = 0; i < 72; i += 1) {
      const ox = DOOM_BOSS_X + (Math.random() - 0.5) * 84;
      const oy = DOOM_BOSS_Y + (Math.random() - 0.5) * 92;
      doomDustParticles.push({
        x: ox,
        y: oy,
        vx: (Math.random() - 0.3) * 115,
        vy: -35 - Math.random() * 115,
        size: 2.5 + Math.random() * 4.8,
        color: dustColors[i % dustColors.length],
        life: 1.0 + Math.random() * 0.8,
        maxLife: 1.8
      });
    }
  }

  function addDoomFloatText(x, y, text, color) {
    doomFloatTexts.push({
      x: Math.max(58, Math.min(DOOM_W - 58, x)),
      y: Math.max(36, y),
      text,
      color,
      life: 0.96,
      maxLife: 0.96
    });
  }

  function spawnDoomOrb(forceKind = null) {
    const x = 56 + Math.random() * (DOOM_W - 112);
    const activeGreenCount = doomOrbs.filter((o) => o.kind !== "trap").length;
    const allowTrap = doomHeroIndex >= 1 && activeGreenCount >= 1;
    const kind = forceKind || (allowTrap && Math.random() < 0.27 ? "trap" : "green");
    const speedBoost = doomHeroIndex * 18;
    doomOrbs.push({
      kind,
      x,
      y: DOOM_BOSS_Y + 34,
      vx: (Math.random() - 0.5) * (68 + doomHeroIndex * 14),
      vy: (kind === "trap" ? 104 : 98) + speedBoost + Math.random() * 28,
      swayAmp: 34 + doomHeroIndex * 10,
      swayFreq: 3.4 + Math.random() * 2.2,
      radius: kind === "trap" ? 16 : 16.5,
      phase: Math.random() * Math.PI * 2
    });
  }

  function updateDoomHud() {
    const hpInt = Math.max(0, Math.min(100, Math.round(doomBossHp)));
    if (dom.doomHpLabel) {
      dom.doomHpLabel.textContent = `DOCTOR DOOM: ${hpInt}%`;
      dom.doomHpLabel.classList.toggle("is-critical", hpInt <= 40);
    }
    if (dom.doomHpFill) {
      dom.doomHpFill.style.width = `${hpInt}%`;
      dom.doomHpFill.classList.toggle("is-danger", hpInt <= 40);
    }
    if (dom.doomPhasePill) {
      if (doomBattleState === "phase1") {
        dom.doomPhasePill.textContent = "FASE 1 · EQUIPO";
      } else if (doomBattleState === "phase2_intro" || doomBattleState === "phase2") {
        dom.doomPhasePill.textContent = "FASE 2 · IRON MAN";
      } else if (doomBattleState === "phase3_snap") {
        dom.doomPhasePill.textContent = "FASE 3 · GOLPE FINAL";
      } else if (doomBattleState === "won") {
        dom.doomPhasePill.textContent = "VICTORIA TOTAL 🏆";
      } else {
        dom.doomPhasePill.textContent = "ASALTO EN EQUIPO";
      }
    }

    // Actualizar pips y botón de ataque especial de Fase 1
    const pips = getDoomPipElements();
    pips.forEach((pip, idx) => {
      if (!pip) return;
      pip.classList.toggle("is-used", idx < doomHeroIndex);
      pip.classList.toggle("is-current", doomBattleState === "phase1" && idx === doomHeroIndex);
    });

    if (dom.doomHeroBtn && doomHeroIndex < DOOM_TEAM_ATTACKS.length) {
      const hero = DOOM_TEAM_ATTACKS[doomHeroIndex];
      const chargeInt = doomHeroCharge >= 100 ? 100 : Math.max(0, Math.min(99, Math.floor(doomHeroCharge)));
      const ready = doomBattleState === "phase1" && doomHeroCharge >= 100;
      dom.doomHeroBtn.dataset.hero = hero.id;
      dom.doomHeroBtn.disabled = !ready;
      dom.doomHeroBtn.classList.toggle("is-ready", ready);
      if (dom.doomHeroBtnFill) {
        dom.doomHeroBtnFill.style.width = `${chargeInt}%`;
      }
      if (dom.doomHeroBtnLabel) {
        dom.doomHeroBtnLabel.textContent = ready
          ? hero.label
          : `Cargando ${hero.shortName}: ${chargeInt}%`;
      }
    }

    if (dom.doomArena) {
      dom.doomArena.dataset.state = doomBattleState;
      dom.doomArena.dataset.hp = String(hpInt);
      dom.doomArena.dataset.heroIndex = String(doomHeroIndex);
      dom.doomArena.dataset.heroCharge = String(Math.round(doomHeroCharge));
      dom.doomArena.dataset.clashPos = doomClashPos.toFixed(2);
      dom.doomArena.dataset.surge = doomSurgeTimer > 0 ? "1" : "0";
      const firstGreen = doomOrbs.find((o) => o.kind !== "trap");
      const firstTrap = doomOrbs.find((o) => o.kind === "trap");
      dom.doomArena.dataset.orbX = firstGreen ? String(Math.round(firstGreen.x)) : "";
      dom.doomArena.dataset.orbY = firstGreen ? String(Math.round(firstGreen.y)) : "";
      dom.doomArena.dataset.trapX = firstTrap ? String(Math.round(firstTrap.x)) : "";
      dom.doomArena.dataset.trapY = firstTrap ? String(Math.round(firstTrap.y)) : "";
    }
  }

  function enterDoomPhase2() {
    if (doomBattleState !== "phase1") return;
    doomBattleState = "phase2_intro";
    doomOrbs = [];
    doomClashPos = 0.34;
    doomSurgeTimer = 0;
    doomSurgeCooldown = 1.9;

    if (dom.doomTeamControls) dom.doomTeamControls.hidden = true;
    if (dom.doomPhaseBanner) dom.doomPhaseBanner.hidden = false;
    if (dom.doomGuide) {
      dom.doomGuide.textContent = "⚠️ ¡Doctor Doom desata todo su poder! Iron Man toma el frente...";
    }

    soundEngine.playReactorPowerUp();
    soundEngine.switchBgTrack("ironman", {
      fadeOutMs: 400,
      fadeInMs: 280,
      startTime: 0,
      volume: 0.62
    });
    triggerVibrate([35, 30, 65]);
    updateDoomHud();

    doomTimers.push(
      window.setTimeout(() => {
        if (doomBattleState !== "phase2_intro") return;
        doomBattleState = "phase2";
        if (dom.doomPhaseBanner) dom.doomPhaseBanner.hidden = true;
        if (dom.doomClashControls) dom.doomClashControls.hidden = false;
        if (dom.doomGuide) {
          dom.doomGuide.textContent =
            "¡Toca muy rápido para empujar el Unibeam y resistir los contraataques de Doctor Doom! 🔥💠";
        }
        updateDoomHud();
        renderDoomCanvas();
      }, 1250)
    );
  }

  function enterDoomPhase3Snap() {
    if (doomBattleState === "phase3_snap" || doomBattleState === "won") return;
    doomBattleState = "phase3_snap";
    doomBossHp = 0;
    doomClashPos = 1;
    doomFlashColor = "251, 191, 36";
    doomFlashAlpha = 0.85;
    doomShakeTimer = 0.3;
    doomShakeMag = 6;

    if (dom.doomClashControls) dom.doomClashControls.hidden = true;
    if (dom.doomSnapOverlay) dom.doomSnapOverlay.hidden = false;
    if (dom.doomGuide) {
      dom.doomGuide.textContent = "¡El instante decisivo! Toca el botón dorado para acabar con Doctor Doom 🫰✨";
    }

    soundEngine.playReactorPowerUp();
    triggerVibrate([30, 35, 70]);
    updateDoomHud();
    renderDoomCanvas();
  }

  function handleDoomHeroAttack() {
    if (doomBattleState !== "phase1" || doomHeroCharge < 100) return;
    const hero = DOOM_TEAM_ATTACKS[doomHeroIndex];
    if (!hero) return;

    doomBossHp = Math.max(40, doomBossHp - 12);
    doomHeroIndex += 1;
    doomHeroCharge = 0;

    // Animación, sacudida y sonido únicos por cada integrante del equipo
    if (hero.id === "spidey") {
      doomHeroFx.push({ type: "spidey", life: 0.72, maxLife: 0.72 });
      doomFlashColor = "248, 250, 252";
      doomFlashAlpha = 0.42;
      doomShakeTimer = 0.24;
      doomShakeMag = 6;
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#F8FAFC", 16, 190);
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#EF4444", 12, 175);
      soundEngine.playSpideyThwip();
      soundEngine.playSpideyDronePop(5);
    } else if (hero.id === "antman") {
      doomHeroFx.push({ type: "antman", life: 0.68, maxLife: 0.68 });
      doomFlashColor = "56, 189, 248";
      doomFlashAlpha = 0.56;
      doomShakeTimer = 0.36;
      doomShakeMag = 10;
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#EF4444", 16, 210);
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#38BDF8", 16, 210);
      soundEngine.playAntmanGrow();
      soundEngine.playAntmanSmash();
    } else if (hero.id === "loki") {
      doomHeroFx.push({ type: "loki", life: 0.74, maxLife: 0.74 });
      doomFlashColor = "250, 204, 21";
      doomFlashAlpha = 0.5;
      doomShakeTimer = 0.26;
      doomShakeMag = 6.5;
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#FACC15", 18, 205);
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#10B981", 14, 185);
      soundEngine.playLokiSwap();
      soundEngine.playLokiSuccess();
    } else if (hero.id === "wanda") {
      doomArmorCracks = 1;
      doomHeroFx.push({ type: "wanda", life: 0.78, maxLife: 0.78 });
      doomFlashColor = "239, 68, 68";
      doomFlashAlpha = 0.62;
      doomShakeTimer = 0.34;
      doomShakeMag = 8.5;
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#EF4444", 20, 220);
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#BE185D", 16, 200);
      soundEngine.playWandaEraShift();
    } else if (hero.id === "thor") {
      doomArmorCracks = 2;
      doomHeroFx.push({
        type: "thor",
        pts: buildThorBoltPath(DOOM_BOSS_X, 0, DOOM_BOSS_X, DOOM_BOSS_Y + 12, 8, 26),
        life: 0.66,
        maxLife: 0.66
      });
      doomFlashColor = "224, 242, 254";
      doomFlashAlpha = 0.85;
      doomShakeTimer = 0.38;
      doomShakeMag = 10.5;
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#38BDF8", 22, 230);
      emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#FFFFFF", 16, 205);
      soundEngine.playThorThunderStrike(3);
    }

    addDoomFloatText(DOOM_BOSS_X, DOOM_BOSS_Y + 46, hero.callout, hero.color);
    triggerVibrate([28, 22, 48]);
    updateDoomHud();
    renderDoomCanvas();

    // Tras el rayo de Thor (5to ataque -> Doom al 40%), comienza la Fase 2 con Iron Man
    if (doomHeroIndex >= DOOM_TEAM_ATTACKS.length) {
      doomTimers.push(window.setTimeout(enterDoomPhase2, 520));
    }
  }

  function handleDoomBeamPush(event) {
    if (doomBattleState !== "phase2") return;
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }

    doomClashPos = Math.min(1, doomClashPos + 0.052);
    const progress = Math.max(0, Math.min(1, (doomClashPos - 0.3) / 0.7));
    doomBossHp = Math.max(0, Math.min(40, Math.round(40 * (1 - progress))));

    const clashY = 238 - doomClashPos * 144;
    emitDoomParticles(DOOM_W * 0.5 + (Math.random() - 0.5) * 26, clashY, Math.random() < 0.5 ? "#38BDF8" : "#FBBF24", 8, 155);
    doomShakeTimer = 0.1;
    doomShakeMag = 3.2;

    if (dom.doomBeamBtn) {
      dom.doomBeamBtn.classList.add("is-pushing");
      doomTimers.push(
        window.setTimeout(() => {
          if (dom.doomBeamBtn) dom.doomBeamBtn.classList.remove("is-pushing");
        }, 80)
      );
    }

    soundEngine.playDoomBeamPush(doomClashPos);
    triggerVibrate(12);

    if (doomClashPos >= 1) {
      enterDoomPhase3Snap();
      return;
    }

    updateDoomHud();
    renderDoomCanvas();
  }

  function handleDoomBeamBtnPointerDown(event) {
    if (doomBattleState !== "phase2") return;
    if (event && event.button !== undefined && event.button !== 0) return;
    doomLastPointerDownAt = performance.now();
    handleDoomBeamPush(event);
  }

  function handleDoomBeamBtnFallbackClick(event) {
    if (performance.now() - doomLastPointerDownAt < 380) return;
    handleDoomBeamPush(event);
  }

  function handleDoomIronManSnap() {
    if (doomBattleState !== "phase3_snap") return;
    doomBattleState = "won";
    doomBossHp = 0;
    doomShockwave = 0.02;
    doomFlashColor = "251, 191, 36";
    doomFlashAlpha = 0.96;
    doomShakeTimer = 0.45;
    doomShakeMag = 11;

    spawnDoomDisintegration();
    emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#FBBF24", 24, 240);
    emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#38BDF8", 22, 230);
    emitDoomParticles(DOOM_BOSS_X, DOOM_BOSS_Y, "#22C55E", 20, 220);
    addDoomFloatText(DOOM_W * 0.5, 134, "🫰 ¡Y YO... SOY IRON MAN!", "#FEF08A");

    if (dom.doomSnapOverlay) dom.doomSnapOverlay.hidden = true;
    if (dom.doomTeamControls) dom.doomTeamControls.hidden = true;
    if (dom.doomClashControls) dom.doomClashControls.hidden = true;
    if (dom.doomGuide) {
      dom.doomGuide.textContent = "🏆 ¡Doctor Doom derrotado! Salvaste el calendario de adviento 🛡️❤️";
    }
    if (dom.doomRecruitedBadge) dom.doomRecruitedBadge.hidden = false;
    if (dom.doomRewardCard) dom.doomRewardCard.hidden = false;
    if (dom.doomDone) dom.doomDone.classList.add("is-highlighted");

    spawnDoomConfetti(60);
    soundEngine.playDoomSnapVictory();
    triggerVibrate([50, 40, 90, 40, 140]);
    updateDoomHud();
    renderDoomCanvas();

    doomTimers.push(
      window.setTimeout(() => {
        if (dom.doomRewardCard && typeof dom.doomRewardCard.scrollIntoView === "function") {
          dom.doomRewardCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 240)
    );
  }

  function handleDoomCanvasPointerDown(event) {
    if (!dom.doomCanvas) return;
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }

    if (doomBattleState === "phase2") {
      handleDoomBeamPush(event);
      return;
    }

    if (doomBattleState !== "phase1") return;

    const rect =
      typeof dom.doomCanvas.getBoundingClientRect === "function"
        ? dom.doomCanvas.getBoundingClientRect()
        : { left: 0, top: 0, width: DOOM_W, height: DOOM_H };
    const rectW = rect.width || DOOM_W;
    const rectH = rect.height || DOOM_H;
    const rawX = typeof event.clientX === "number" ? event.clientX - rect.left : rectW * 0.5;
    const rawY = typeof event.clientY === "number" ? event.clientY - rect.top : rectH * 0.5;
    const tapX = Math.max(0, Math.min(DOOM_W, (rawX / rectW) * DOOM_W));
    const tapY = Math.max(0, Math.min(DOOM_H, (rawY / rectH) * DOOM_H));

    let hitIdx = -1;
    let bestDist = DOOM_ORB_HIT_RADIUS + 1;
    for (let i = 0; i < doomOrbs.length; i += 1) {
      const o = doomOrbs[i];
      const d = Math.hypot(tapX - o.x, tapY - o.y);
      if (d <= DOOM_ORB_HIT_RADIUS && d < bestDist) {
        bestDist = d;
        hitIdx = i;
      }
    }

    if (hitIdx >= 0) {
      const orb = doomOrbs[hitIdx];
      doomOrbs.splice(hitIdx, 1);

      if (orb.kind === "trap") {
        doomHeroCharge = Math.max(0, doomHeroCharge - 25);
        doomFlashColor = "239, 68, 68";
        doomFlashAlpha = 0.56;
        doomShakeTimer = 0.28;
        doomShakeMag = 7.5;
        emitDoomParticles(orb.x, orb.y, "#EF4444", 16, 185);
        emitDoomParticles(orb.x, orb.y, "#FCA5A5", 8, 140);
        addDoomFloatText(orb.x, orb.y - 10, "💥 ¡TRAMPA! -25%", "#FCA5A5");
        soundEngine.playDoomDamageHit();
        triggerVibrate([35, 20, 45]);
      } else {
        doomHeroCharge = Math.min(100, doomHeroCharge + 25);
        emitDoomParticles(orb.x, orb.y, "#22C55E", 10, 150);
        emitDoomParticles(orb.x, orb.y, "#FBBF24", 8, 130);
        addDoomFloatText(orb.x, orb.y - 10, "+25% ⚡", "#FDE68A");
        soundEngine.playDoomOrbPop();
        triggerVibrate(14);
      }

      updateDoomHud();
      renderDoomCanvas();
    }
  }

  function drawDoomBossOnCanvas(ctx, t) {
    if (doomBattleState === "won") return;

    const bobY = Math.sin(t * 3.4) * 5;
    const cx = DOOM_BOSS_X;
    const cy = DOOM_BOSS_Y + bobY;
    const enraged = doomBattleState === "phase2_intro" || doomBattleState === "phase2";

    ctx.save();

    // Aura verde esmeralda giratoria alrededor de Doctor Doom
    const aura = ctx.createRadialGradient(cx, cy, 14, cx, cy, enraged ? 72 : 58);
    aura.addColorStop(0, enraged ? "rgba(34, 197, 94, 0.54)" : "rgba(16, 185, 129, 0.4)");
    aura.addColorStop(0.6, "rgba(6, 78, 59, 0.24)");
    aura.addColorStop(1, "rgba(4, 7, 6, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, enraged ? 72 : 58, 0, Math.PI * 2);
    ctx.fill();

    // Capucha verde oscuro de Doom
    ctx.fillStyle = "#064E3B";
    ctx.strokeStyle = enraged ? "#4ADE80" : "#10B981";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 42);
    ctx.lineTo(cx + 34, cy - 12);
    ctx.lineTo(cx + 38, cy + 36);
    ctx.lineTo(cx, cy + 28);
    ctx.lineTo(cx - 38, cy + 36);
    ctx.lineTo(cx - 34, cy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Interior oscuro de la capucha
    ctx.fillStyle = "#030706";
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 24, 0, Math.PI * 2);
    ctx.fill();

    // Máscara metálica de acero/plata
    ctx.fillStyle = "#CBD5E1";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 24);
    ctx.lineTo(cx + 18, cy - 16);
    ctx.lineTo(cx + 20, cy + 4);
    ctx.lineTo(cx + 13, cy + 22);
    ctx.lineTo(cx, cy + 26);
    ctx.lineTo(cx - 13, cy + 22);
    ctx.lineTo(cx - 20, cy + 4);
    ctx.lineTo(cx - 18, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ojos brillantes verde neón
    ctx.fillStyle = "#040706";
    ctx.fillRect(cx - 14, cy - 7, 11, 6);
    ctx.fillRect(cx + 3, cy - 7, 11, 6);
    ctx.fillStyle = enraged ? "#86EFAC" : "#22C55E";
    ctx.fillRect(cx - 12, cy - 5.5, 7, 3.2);
    ctx.fillRect(cx + 5, cy - 5.5, 7, 3.2);

    // Rejilla de la boca
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(cx - 10, cy + 10, 20, 8);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.2;
    for (let gx = -6; gx <= 6; gx += 4) {
      ctx.beginPath();
      ctx.moveTo(cx + gx, cy + 10);
      ctx.lineTo(cx + gx, cy + 18);
      ctx.stroke();
    }

    // Grietas en la armadura tras Wanda / Thor
    if (doomArmorCracks >= 1) {
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 16);
      ctx.lineTo(cx - 6, cy - 4);
      ctx.lineTo(cx - 12, cy + 8);
      ctx.stroke();
    }
    if (doomArmorCracks >= 2) {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + 14, cy - 14);
      ctx.lineTo(cx + 6, cy + 2);
      ctx.lineTo(cx + 12, cy + 14);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawDoomIronManFighter(ctx, t) {
    const cx = DOOM_W * 0.5;
    const cy = 266;
    const pulse = 0.78 + 0.22 * Math.sin(t * 14);

    ctx.save();
    // Hombros de la armadura Iron Man (carmesí y dorado)
    ctx.fillStyle = "#991B1B";
    ctx.strokeStyle = "#FBBF24";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 46, DOOM_H);
    ctx.lineTo(cx - 34, cy - 12);
    ctx.lineTo(cx + 34, cy - 12);
    ctx.lineTo(cx + 46, DOOM_H);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Casco estilizado de Iron Man
    ctx.fillStyle = "#B91C1C";
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(cx - 10, cy - 26, 20, 14);
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(cx - 8, cy - 22, 6, 3);
    ctx.fillRect(cx + 2, cy - 22, 6, 3);

    // Reactor Arc central brillando en azul/dorado
    const arcGlow = ctx.createRadialGradient(cx, cy + 4, 2, cx, cy + 4, 24 * pulse);
    arcGlow.addColorStop(0, "#FFFFFF");
    arcGlow.addColorStop(0.45, "#38BDF8");
    arcGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = arcGlow;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 24 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E0F2FE";
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function renderDoomCanvas() {
    if (!dom.doomCanvas) return;
    const ctx = dom.doomCanvas.getContext("2d");
    if (!ctx) return;

    const nowSec = performance.now() * 0.001;
    ctx.save();

    if (doomShakeTimer > 0) {
      const s = doomShakeMag * (doomShakeTimer / 0.36);
      ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }

    // 1. Campo de batalla de Latveria / Doomsday
    const bg = ctx.createLinearGradient(0, 0, 0, DOOM_H);
    bg.addColorStop(0, "#040807");
    bg.addColorStop(0.55, "#091512");
    bg.addColorStop(1, "#0F172A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, DOOM_W, DOOM_H);

    // Piso en perspectiva táctica
    ctx.strokeStyle = "rgba(16, 185, 129, 0.2)";
    ctx.lineWidth = 1;
    for (let y = 210; y <= DOOM_H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(DOOM_W, y);
      ctx.stroke();
    }

    // 2. Doctor Doom flotando en la parte superior
    drawDoomBossOnCanvas(ctx, nowSec);

    // 3. Fase 1: Línea defensiva inferior + Orbes verdes (+25%) y Trampas rojas con ✕ (-25%)
    if (doomBattleState === "phase1") {
      ctx.save();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.36)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, DOOM_H - 16);
      ctx.lineTo(DOOM_W - 14, DOOM_H - 16);
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < doomOrbs.length; i += 1) {
        const o = doomOrbs[i];
        const pulse = 1 + 0.12 * Math.sin(nowSec * 9 + o.phase);
        ctx.save();
        if (o.kind === "trap") {
          // Orbe trampa rojo con púas y ✕ (¡NO tocar!)
          ctx.fillStyle = "rgba(239, 68, 68, 0.32)";
          ctx.beginPath();
          ctx.arc(o.x, o.y, (o.radius + 7) * pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#FCA5A5";
          ctx.lineWidth = 2;
          for (let s = 0; s < 8; s += 1) {
            const ang = (s * Math.PI) / 4 + nowSec * 2.4;
            ctx.beginPath();
            ctx.moveTo(o.x + Math.cos(ang) * (o.radius - 2), o.y + Math.sin(ang) * (o.radius - 2));
            ctx.lineTo(o.x + Math.cos(ang) * (o.radius + 6), o.y + Math.sin(ang) * (o.radius + 6));
            ctx.stroke();
          }

          ctx.fillStyle = "#991B1B";
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#FEF2F2";
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(o.x - 5.5, o.y - 5.5);
          ctx.lineTo(o.x + 5.5, o.y + 5.5);
          ctx.moveTo(o.x + 5.5, o.y - 5.5);
          ctx.lineTo(o.x - 5.5, o.y + 5.5);
          ctx.stroke();
        } else {
          // Orbe verde de energía de Doom (tocar para destruir y cargar +25%)
          ctx.fillStyle = "rgba(34, 197, 94, 0.28)";
          ctx.beginPath();
          ctx.arc(o.x, o.y, (o.radius + 7) * pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#10B981";
          ctx.strokeStyle = "#86EFAC";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ECFDF5";
          ctx.beginPath();
          ctx.arc(o.x - 4, o.y - 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4. Efectos visuales de los 5 ataques especiales del equipo
    for (let i = 0; i < doomHeroFx.length; i += 1) {
      const fx = doomHeroFx[i];
      const alpha = Math.max(0, fx.life / fx.maxLife);
      const prog = 1 - alpha;
      ctx.save();
      ctx.globalAlpha = alpha;

      if (fx.type === "spidey") {
        ctx.strokeStyle = "#F8FAFC";
        ctx.lineWidth = 2.8;
        for (let w = -2; w <= 2; w += 1) {
          ctx.beginPath();
          ctx.moveTo(DOOM_W * 0.5 + w * 65, DOOM_H);
          ctx.lineTo(DOOM_BOSS_X + w * 12, DOOM_BOSS_Y + (w % 2) * 8);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(DOOM_BOSS_X, DOOM_BOSS_Y, 34, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === "antman") {
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 8 * alpha;
        ctx.beginPath();
        ctx.arc(DOOM_BOSS_X, DOOM_BOSS_Y, 18 + prog * 92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 4 * alpha;
        ctx.beginPath();
        ctx.arc(DOOM_BOSS_X, DOOM_BOSS_Y, 10 + prog * 68, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === "loki") {
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(DOOM_BOSS_X, DOOM_BOSS_Y, 22 + prog * 64, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(DOOM_BOSS_X - 58, DOOM_BOSS_Y - 28);
        ctx.lineTo(DOOM_BOSS_X + 58, DOOM_BOSS_Y + 28);
        ctx.moveTo(DOOM_BOSS_X + 58, DOOM_BOSS_Y - 28);
        ctx.lineTo(DOOM_BOSS_X - 58, DOOM_BOSS_Y + 28);
        ctx.stroke();
      } else if (fx.type === "wanda") {
        const hexGrad = ctx.createRadialGradient(DOOM_BOSS_X, DOOM_BOSS_Y, 6, DOOM_BOSS_X, DOOM_BOSS_Y, 24 + prog * 96);
        hexGrad.addColorStop(0, "rgba(255, 228, 230, 0.85)");
        hexGrad.addColorStop(0.5, "rgba(239, 68, 68, 0.65)");
        hexGrad.addColorStop(1, "rgba(190, 24, 93, 0)");
        ctx.fillStyle = hexGrad;
        ctx.beginPath();
        ctx.arc(DOOM_BOSS_X, DOOM_BOSS_Y, 24 + prog * 96, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === "thor" && fx.pts) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(fx.pts[0][0], fx.pts[0][1]);
        for (let j = 1; j < fx.pts.length; j += 1) ctx.lineTo(fx.pts[j][0], fx.pts[j][1]);
        ctx.stroke();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(fx.pts[0][0], fx.pts[0][1]);
        for (let j = 1; j < fx.pts.length; j += 1) ctx.lineTo(fx.pts[j][0], fx.pts[j][1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Fase 2 y 3: Iron Man vs. Doctor Doom — Choque de Rayos (Unibeam azul/dorado vs. Rayo verde Doom)
    if (doomBattleState === "phase2" || doomBattleState === "phase3_snap") {
      const beamX = DOOM_W * 0.5;
      const topY = DOOM_BOSS_Y + 22;
      const botY = 258;
      const clashY = botY - doomClashPos * (botY - topY);
      const jitter = doomBattleState === "phase2" ? Math.sin(nowSec * 42) * 3 : 0;

      // Rayo masivo verde neón de Doctor Doom bajando desde arriba (se engrosa durante contraataque)
      const surgeBoost = doomSurgeTimer > 0 ? 12 : 0;
      ctx.save();
      ctx.strokeStyle = doomSurgeTimer > 0 ? "rgba(74, 222, 128, 0.62)" : "rgba(34, 197, 94, 0.42)";
      ctx.lineWidth = 34 + surgeBoost;
      ctx.beginPath();
      ctx.moveTo(beamX, topY);
      ctx.lineTo(beamX + jitter, clashY);
      ctx.stroke();

      ctx.strokeStyle = doomSurgeTimer > 0 ? "#4ADE80" : "#22C55E";
      ctx.lineWidth = 18 + surgeBoost * 0.55;
      ctx.beginPath();
      ctx.moveTo(beamX, topY);
      ctx.lineTo(beamX + jitter, clashY);
      ctx.stroke();

      ctx.strokeStyle = "#DCFCE7";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(beamX, topY);
      ctx.lineTo(beamX + jitter, clashY);
      ctx.stroke();

      // Unibeam azul/dorado de Iron Man subiendo desde abajo
      ctx.strokeStyle = "rgba(251, 191, 36, 0.44)";
      ctx.lineWidth = 36;
      ctx.beginPath();
      ctx.moveTo(beamX, botY);
      ctx.lineTo(beamX - jitter, clashY);
      ctx.stroke();

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(beamX, botY);
      ctx.lineTo(beamX - jitter, clashY);
      ctx.stroke();

      ctx.strokeStyle = "#FEF9C3";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(beamX, botY);
      ctx.lineTo(beamX - jitter, clashY);
      ctx.stroke();

      // Esfera explosiva en el punto de choque
      const orbR = 24 + Math.sin(nowSec * 30) * 4;
      const clashGrad = ctx.createRadialGradient(beamX, clashY, 3, beamX, clashY, orbR + 12);
      clashGrad.addColorStop(0, "#FFFFFF");
      clashGrad.addColorStop(0.45, "#FBBF24");
      clashGrad.addColorStop(0.75, "#38BDF8");
      clashGrad.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = clashGrad;
      ctx.beginPath();
      ctx.arc(beamX, clashY, orbR + 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawDoomIronManFighter(ctx, nowSec);
    }

    // 6. Onda expansiva dorada/azul + cenizas verdes de desintegración de Doctor Doom (Fase 3 Victoria)
    if (doomShockwave > 0 && doomShockwave < 1.25) {
      const alpha = Math.max(0, 1 - doomShockwave / 1.25);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 14 * alpha;
      ctx.beginPath();
      ctx.arc(DOOM_W * 0.5, DOOM_H * 0.45, doomShockwave * 280, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      ctx.arc(DOOM_W * 0.5, DOOM_H * 0.45, doomShockwave * 220, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < doomDustParticles.length; i += 1) {
      const d = doomDustParticles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
      ctx.fillStyle = d.color;
      ctx.fillRect(d.x - d.size * 0.5, d.y - d.size * 0.5, d.size, d.size);
      ctx.restore();
    }

    // 7. Partículas de combate
    for (let i = 0; i < doomParticles.length; i += 1) {
      const p = doomParticles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    // 8. Textos flotantes de combate
    if (typeof ctx.fillText === "function") {
      for (let i = 0; i < doomFloatTexts.length; i += 1) {
        const ft = doomFloatTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = "900 13px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#040706";
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    // 9. Flash de impacto / golpe final dorado
    if (doomFlashAlpha > 0 && doomFlashColor) {
      ctx.fillStyle = `rgba(${doomFlashColor}, ${(doomFlashAlpha * 0.55).toFixed(3)})`;
      ctx.fillRect(0, 0, DOOM_W, DOOM_H);
    }

    ctx.restore();
  }

  function stepDoomBattle(now) {
    if (doomBattleState === "idle") {
      doomRafId = null;
      return;
    }

    const dt = doomLastTickAt ? Math.min(0.05, Math.max(0.008, (now - doomLastTickAt) / 1000)) : 0.016;
    doomLastTickAt = now;

    if (doomShakeTimer > 0) doomShakeTimer = Math.max(0, doomShakeTimer - dt);
    if (doomFlashAlpha > 0) doomFlashAlpha = Math.max(0, doomFlashAlpha - dt * 2.1);
    if (doomShockwave > 0 && doomShockwave < 1.25) doomShockwave += dt * 1.9;

    if (doomBattleState === "phase1") {
      // Sin carga regalada: debes interceptar los orbes VERDES (+25%) y evitar las trampas ROJAS (-25%)
      const nowSec = now * 0.001;
      doomOrbSpawnTimer -= dt;
      const maxOrbs = doomHeroIndex >= 2 ? 5 : 4;
      if (doomOrbSpawnTimer <= 0 && doomOrbs.length < maxOrbs) {
        spawnDoomOrb();
        // A partir de la ronda 3 (Loki), Doom lanza ráfagas dobles ocasionales
        if (doomHeroIndex >= 2 && doomOrbs.length < maxOrbs && Math.random() < 0.36) {
          spawnDoomOrb();
        }
        doomOrbSpawnTimer = Math.max(0.52, 0.86 - doomHeroIndex * 0.085);
      }

      for (let i = doomOrbs.length - 1; i >= 0; i -= 1) {
        const o = doomOrbs[i];
        const sway = Math.sin(nowSec * o.swayFreq + o.phase) * o.swayAmp;
        o.x += (o.vx + sway) * dt;
        o.y += o.vy * dt;
        if (o.x < 30) {
          o.x = 30;
          o.vx = Math.abs(o.vx);
        } else if (o.x > DOOM_W - 30) {
          o.x = DOOM_W - 30;
          o.vx = -Math.abs(o.vx);
        }

        if (o.kind !== "trap" && o.y >= DOOM_H - 14) {
          // Un orbe verde impactó al equipo: Doom drena -25% de carga mientras estás cargando
          const wasReady = doomHeroCharge >= 100;
          const lostCharge = !wasReady && doomHeroCharge > 0;
          if (!wasReady) {
            doomHeroCharge = Math.max(0, doomHeroCharge - 25);
          }
          doomFlashColor = "239, 68, 68";
          doomFlashAlpha = 0.48;
          doomShakeTimer = 0.24;
          doomShakeMag = 6.5;
          emitDoomParticles(o.x, DOOM_H - 16, "#22C55E", 12, 165);
          emitDoomParticles(o.x, DOOM_H - 16, "#EF4444", 8, 140);
          addDoomFloatText(
            o.x,
            DOOM_H - 28,
            wasReady
              ? "⚡ ¡LANZA EL ATAQUE YA!"
              : lostCharge
                ? "💥 ¡DOOM ATACÓ! -25%"
                : "⚠️ ¡BLOQUEA LOS VERDES!",
            "#FCA5A5"
          );
          soundEngine.playDoomDamageHit();
          triggerVibrate([25, 20, 35]);
          doomOrbs.splice(i, 1);
        } else if (o.kind === "trap" && o.y > DOOM_H + 20) {
          // Trampa esquivada con éxito
          doomOrbs.splice(i, 1);
        }
      }

      updateDoomHud();
    } else if (doomBattleState === "phase2") {
      // Doctor Doom resiste con fuerza y lanza contraataques periódicos de rayo verde
      if (doomSurgeTimer > 0) {
        doomSurgeTimer = Math.max(0, doomSurgeTimer - dt);
      } else {
        doomSurgeCooldown -= dt;
        if (doomSurgeCooldown <= 0) {
          doomSurgeTimer = 0.72;
          doomSurgeCooldown = 2.35;
          doomShakeTimer = 0.24;
          doomShakeMag = 5.5;
          addDoomFloatText(DOOM_W * 0.5, DOOM_BOSS_Y + 42, "⚡ ¡DOOM CONTRAATACA!", "#86EFAC");
          soundEngine.playDoomDamageHit();
        }
      }

      const pushBack = 0.21 + 0.11 * doomClashPos + (doomSurgeTimer > 0 ? 0.085 : 0);
      doomClashPos = Math.max(0, doomClashPos - pushBack * dt);

      if (doomClashPos <= 0.04) {
        // Doom sobrecarga el Unibeam si bajas el ritmo: te empuja de regreso al inicio de la Fase 2
        doomClashPos = 0.28;
        doomBossHp = 40;
        doomSurgeTimer = 0;
        doomSurgeCooldown = 1.9;
        doomFlashColor = "34, 197, 94";
        doomFlashAlpha = 0.65;
        doomShakeTimer = 0.34;
        doomShakeMag = 9;
        emitDoomParticles(DOOM_W * 0.5, 245, "#22C55E", 18, 210);
        addDoomFloatText(DOOM_W * 0.5, 206, "💥 ¡DOOM TE EMPUJÓ! ¡MÁS RÁPIDO!", "#86EFAC");
        soundEngine.playDoomDamageHit();
        triggerVibrate([40, 25, 60]);
      } else {
        const progress = Math.max(0, Math.min(1, (doomClashPos - 0.3) / 0.7));
        doomBossHp = Math.max(0, Math.min(40, Math.round(40 * (1 - progress))));
      }

      updateDoomHud();
    }

    for (let i = doomHeroFx.length - 1; i >= 0; i -= 1) {
      doomHeroFx[i].life -= dt;
      if (doomHeroFx[i].life <= 0) doomHeroFx.splice(i, 1);
    }
    for (let i = doomParticles.length - 1; i >= 0; i -= 1) {
      const p = doomParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt;
      if (p.life <= 0) doomParticles.splice(i, 1);
    }
    for (let i = doomDustParticles.length - 1; i >= 0; i -= 1) {
      const d = doomDustParticles[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.life <= 0) doomDustParticles.splice(i, 1);
    }
    for (let i = doomFloatTexts.length - 1; i >= 0; i -= 1) {
      const ft = doomFloatTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) doomFloatTexts.splice(i, 1);
    }

    renderDoomCanvas();

    if (
      doomBattleState !== "won" ||
      doomShockwave < 1.25 ||
      doomDustParticles.length > 0 ||
      doomParticles.length > 0 ||
      doomFloatTexts.length > 0 ||
      doomFlashAlpha > 0
    ) {
      doomRafId = window.requestAnimationFrame(stepDoomBattle);
    } else {
      doomRafId = null;
    }
  }

  function startDoomFinalBattle() {
    clearDoomTimers();
    stopDoomRaf();
    doomBattleState = "phase1";
    doomBossHp = 100;
    doomHeroIndex = 0;
    doomHeroCharge = 0;
    doomArmorCracks = 0;
    doomClashPos = 0.34;
    doomSurgeTimer = 0;
    doomSurgeCooldown = 1.9;
    doomOrbs = [];
    doomOrbSpawnTimer = 0.45;
    doomHeroFx = [];
    doomParticles = [];
    doomDustParticles = [];
    doomFloatTexts = [];
    doomShockwave = 0;
    doomFlashColor = "";
    doomFlashAlpha = 0;
    doomShakeTimer = 0;

    if (dom.doomPhaseBanner) dom.doomPhaseBanner.hidden = true;
    if (dom.doomSnapOverlay) dom.doomSnapOverlay.hidden = true;
    if (dom.doomTeamControls) dom.doomTeamControls.hidden = false;
    if (dom.doomClashControls) dom.doomClashControls.hidden = true;
    if (dom.doomRecruitedBadge) dom.doomRecruitedBadge.hidden = true;
    if (dom.doomRewardCard) dom.doomRewardCard.hidden = true;
    if (dom.doomDone) dom.doomDone.classList.remove("is-highlighted");
    if (dom.doomConfetti) dom.doomConfetti.innerHTML = "";
    if (dom.doomGuide) {
      dom.doomGuide.textContent =
        "Destruye los orbes VERDES (+25%) antes de que caigan para cargar cada héroe • ¡Evita las trampas ROJAS con ✕! 🛡️";
    }

    spawnDoomOrb("green");
    soundEngine.switchBgTrack("doom", { fadeOutMs: 320, fadeInMs: 320 });
    updateDoomHud();
    renderDoomCanvas();

    doomLastTickAt = performance.now();
    doomRafId = window.requestAnimationFrame(stepDoomBattle);
  }

  function handleDoomStartBattle() {
    if (isDoomIntroLeaving) return;
    isDoomIntroLeaving = true;
    clearDoomTimers();

    soundEngine.playDoomPortalAssemble();
    triggerVibrate([24, 24, 52]);

    if (dom.doomIntroCard) {
      dom.doomIntroCard.classList.add("is-leaving");
    }

    doomTimers.push(
      window.setTimeout(() => {
        if (dom.doomIntroCard) {
          dom.doomIntroCard.hidden = true;
          dom.doomIntroCard.classList.remove("is-leaving");
        }
        if (dom.doomCard) {
          dom.doomCard.hidden = false;
          if (dom.doomScroll) dom.doomScroll.scrollTop = 0;
        }
        startDoomFinalBattle();
      }, 260)
    );
  }

  function resetDoomView() {
    clearDoomTimers();
    stopDoomRaf();
    doomBattleState = "idle";
    doomBossHp = 100;
    doomHeroIndex = 0;
    doomHeroCharge = 0;
    doomArmorCracks = 0;
    doomClashPos = 0.34;
    doomSurgeTimer = 0;
    doomSurgeCooldown = 1.9;
    doomOrbs = [];
    doomHeroFx = [];
    doomParticles = [];
    doomDustParticles = [];
    doomFloatTexts = [];
    doomShockwave = 0;
    doomFlashColor = "";
    doomFlashAlpha = 0;
    doomShakeTimer = 0;
    isDoomIntroLeaving = false;

    if (dom.doomConfetti) dom.doomConfetti.innerHTML = "";
    if (dom.doomPhaseBanner) dom.doomPhaseBanner.hidden = true;
    if (dom.doomSnapOverlay) dom.doomSnapOverlay.hidden = true;
    if (dom.doomTeamControls) dom.doomTeamControls.hidden = false;
    if (dom.doomClashControls) dom.doomClashControls.hidden = true;
    if (dom.doomRecruitedBadge) dom.doomRecruitedBadge.hidden = true;
    if (dom.doomRewardCard) dom.doomRewardCard.hidden = true;
    if (dom.doomDone) dom.doomDone.classList.remove("is-highlighted");
    if (dom.doomIntroCard) {
      dom.doomIntroCard.classList.remove("is-leaving");
      dom.doomIntroCard.hidden = false;
    }
    if (dom.doomCard) {
      dom.doomCard.hidden = true;
    }

    soundEngine.switchBgTrack("doom", { fadeOutMs: 350, fadeInMs: 350 });
    updateDoomHud();
  }

  /* ============================================================
     VISTAS ESPECIALES DÍAS 16, 17, 19, 20 Y 21
     ("coraline", "cupon", "santa-regalo", "foto-estrella", "jack-navidad")
     ============================================================ */
  function isCoralineView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "coraline";
  }

  function isCouponView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "cupon";
  }

  function isSantaGiftView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "santa-regalo";
  }

  function isStarPhotoView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "foto-estrella";
  }

  function isJackChristmasView(item) {
    return typeof item.tipoVista === "string" && item.tipoVista.trim().toLowerCase() === "jack-navidad";
  }

  function spawnBurstGlyphs(hostEl, timersArr, glyphs, colors, className, count = 22) {
    if (!hostEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hostEl.innerHTML = "";
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("span");
      p.className = className;
      p.textContent = glyphs[i % glyphs.length];
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 68 + Math.random() * 150;
      p.style.setProperty("--dx", `${Math.round(Math.cos(ang) * dist)}px`);
      p.style.setProperty("--dy", `${Math.round(Math.sin(ang) * dist - 24)}px`);
      p.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 320)}deg`);
      p.style.setProperty("--sz", `${12 + Math.round(Math.random() * 11)}px`);
      p.style.setProperty("--c", colors[i % colors.length]);
      p.style.setProperty("--dur", `${(0.95 + Math.random() * 0.48).toFixed(2)}s`);
      hostEl.appendChild(p);
      timersArr.push(
        window.setTimeout(() => {
          if (p.parentNode) p.remove();
        }, 1550)
      );
    }
  }

  function clearSantaTimers() {
    santaTimers.forEach((id) => window.clearTimeout(id));
    santaTimers = [];
  }

  function resetSantaView() {
    clearSantaTimers();
    isSantaOpening = false;
    if (dom.santaConfetti) dom.santaConfetti.innerHTML = "";
    if (dom.santaGiftScene) {
      dom.santaGiftScene.classList.remove("is-opening", "is-fading");
      dom.santaGiftScene.hidden = false;
    }
    if (dom.santaGiftTrigger) dom.santaGiftTrigger.disabled = false;
    if (dom.santaCard) dom.santaCard.hidden = true;
  }

  function handleSantaGiftOpen() {
    if (isSantaOpening || !dom.santaGiftScene || !dom.santaCard) return;
    isSantaOpening = true;
    if (dom.santaGiftTrigger) dom.santaGiftTrigger.disabled = true;

    triggerVibrate([24, 24, 48]);
    soundEngine.playOpenChime();
    spawnBurstGlyphs(
      dom.santaConfetti,
      santaTimers,
      ["✦", "❄", "★", "🎅", "✨"],
      ["#EF4444", "#FBBF24", "#FFFDF5", "#22C55E"],
      "santa-confetti__piece",
      24
    );

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      dom.santaGiftScene.hidden = true;
      dom.santaCard.hidden = false;
      if (dom.santaScroll) dom.santaScroll.scrollTop = 0;
      dom.santaCard.focus();
      return;
    }

    dom.santaGiftScene.classList.add("is-opening");
    santaTimers.push(
      window.setTimeout(() => {
        if (dom.santaGiftScene) dom.santaGiftScene.classList.add("is-fading");
      }, 420)
    );
    santaTimers.push(
      window.setTimeout(() => {
        if (dom.santaGiftScene) dom.santaGiftScene.hidden = true;
        dom.santaCard.hidden = false;
        if (dom.santaScroll) dom.santaScroll.scrollTop = 0;
        window.requestAnimationFrame(() => dom.santaCard.focus());
      }, 660)
    );
  }

  function clearStarPhotoTimers() {
    starphotoTimers.forEach((id) => window.clearTimeout(id));
    starphotoTimers = [];
  }

  function resetStarPhotoView() {
    clearStarPhotoTimers();
    isStarPhotoRevealing = false;
    if (dom.starphotoParticles) dom.starphotoParticles.innerHTML = "";
    if (dom.starphotoTrigger) {
      dom.starphotoTrigger.classList.remove("is-snapping");
      dom.starphotoTrigger.disabled = false;
    }
    if (dom.starphotoScene) {
      dom.starphotoScene.classList.remove("is-fading");
      dom.starphotoScene.hidden = false;
    }
    if (dom.starphotoCard) dom.starphotoCard.hidden = true;
    if (dom.starphotoImage) dom.starphotoImage.classList.remove("is-developing");
  }

  function handleStarPhotoReveal() {
    if (isStarPhotoRevealing || !dom.starphotoScene || !dom.starphotoCard) return;
    isStarPhotoRevealing = true;
    if (dom.starphotoTrigger) dom.starphotoTrigger.disabled = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    soundEngine.playShutterClick();
    soundEngine.playOpenChime();
    triggerVibrate([20, 26, 44]);

    if (prefersReducedMotion) {
      dom.starphotoScene.hidden = true;
      dom.starphotoCard.hidden = false;
      if (dom.starphotoImage) dom.starphotoImage.classList.remove("is-developing");
      if (dom.starphotoScroll) dom.starphotoScroll.scrollTop = 0;
      dom.starphotoCard.focus();
      return;
    }

    if (dom.starphotoTrigger) {
      dom.starphotoTrigger.classList.remove("is-snapping");
      void dom.starphotoTrigger.offsetWidth;
      dom.starphotoTrigger.classList.add("is-snapping");
    }

    if (dom.cameraFlash) {
      dom.cameraFlash.classList.remove("is-flashing");
      void dom.cameraFlash.offsetWidth;
      dom.cameraFlash.classList.add("is-flashing");
    }

    // En el pico del flash blanco (~135ms), aparece la Polaroid oscura/desenfocada y se revela suavemente
    starphotoTimers.push(
      window.setTimeout(() => {
        if (dom.starphotoScene) dom.starphotoScene.hidden = true;
        if (dom.starphotoImage) dom.starphotoImage.classList.add("is-developing");
        dom.starphotoCard.hidden = false;
        if (dom.starphotoScroll) dom.starphotoScroll.scrollTop = 0;
        spawnBurstGlyphs(
          dom.starphotoParticles,
          starphotoTimers,
          ["✦", "♥", "✨", "★", "💛"],
          ["#FBBF24", "#FEF08A", "#FB7185", "#FFFDF5"],
          "starphoto-particle",
          24
        );
      }, 135)
    );

    starphotoTimers.push(
      window.setTimeout(() => {
        if (dom.starphotoImage) dom.starphotoImage.classList.remove("is-developing");
      }, 210)
    );

    starphotoTimers.push(
      window.setTimeout(() => {
        if (dom.cameraFlash) dom.cameraFlash.classList.remove("is-flashing");
        if (dom.starphotoTrigger) dom.starphotoTrigger.classList.remove("is-snapping");
        window.requestAnimationFrame(() => dom.starphotoCard.focus());
      }, 440)
    );
  }

  function clearJackTimers() {
    jackTimers.forEach((id) => window.clearTimeout(id));
    jackTimers = [];
  }

  function resetJackView() {
    clearJackTimers();
    isJackSnapping = false;
    if (dom.jackParticles) dom.jackParticles.innerHTML = "";
    if (dom.jackTrigger) {
      dom.jackTrigger.classList.remove("is-snapping");
      dom.jackTrigger.disabled = false;
    }
    if (dom.jackIntroScene) dom.jackIntroScene.hidden = false;
    if (dom.jackCard) dom.jackCard.hidden = true;
  }

  // Reutiliza exactamente la mecánica interactiva de toque + snap + flash del Día 2
  function handleJackGiftSnap() {
    if (isJackSnapping || !dom.jackTrigger || !dom.jackCard) return;
    isJackSnapping = true;
    dom.jackTrigger.disabled = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    soundEngine.playShutterClick();
    soundEngine.playOpenChime();
    triggerVibrate([24, 24, 52]);

    if (prefersReducedMotion) {
      if (dom.jackIntroScene) dom.jackIntroScene.hidden = true;
      dom.jackCard.hidden = false;
      if (dom.jackScroll) dom.jackScroll.scrollTop = 0;
      dom.jackCard.focus();
      return;
    }

    dom.jackTrigger.classList.remove("is-snapping");
    void dom.jackTrigger.offsetWidth;
    dom.jackTrigger.classList.add("is-snapping");

    if (dom.cameraFlash) {
      dom.cameraFlash.classList.remove("is-flashing");
      void dom.cameraFlash.offsetWidth;
      dom.cameraFlash.classList.add("is-flashing");
    }

    // Al pico del flash (~135ms), cambia el regalo de Jack por la luna, colina en espiral y mensaje final
    jackTimers.push(
      window.setTimeout(() => {
        if (dom.jackIntroScene) dom.jackIntroScene.hidden = true;
        dom.jackCard.hidden = false;
        if (dom.jackScroll) dom.jackScroll.scrollTop = 0;
        spawnBurstGlyphs(
          dom.jackParticles,
          jackTimers,
          ["❄", "✦", "★", "✨", "🎄"],
          ["#FEF08A", "#FFFDF5", "#C084FC", "#FACC15"],
          "jack-particle",
          24
        );
      }, 135)
    );

    jackTimers.push(
      window.setTimeout(() => {
        if (dom.cameraFlash) dom.cameraFlash.classList.remove("is-flashing");
        if (dom.jackTrigger) dom.jackTrigger.classList.remove("is-snapping");
        window.requestAnimationFrame(() => dom.jackCard.focus());
      }, 440)
    );
  }

  function clearCoralineTimers() {
    coralineTimers.forEach((id) => window.clearTimeout(id));
    coralineTimers = [];
  }

  function spawnCoralineParticles(count = 20) {
    spawnBurstGlyphs(
      dom.coralineParticles,
      coralineTimers,
      ["✦", "●", "★", "✧", "🗝️"],
      ["#38BDF8", "#FACC15", "#7DD3FC", "#FEF08A"],
      "coraline-particle",
      count
    );
  }

  function resetCoralineView() {
    clearCoralineTimers();
    isCoralineOpening = false;
    if (dom.coralineParticles) dom.coralineParticles.innerHTML = "";
    if (dom.coralineDoorScene) {
      dom.coralineDoorScene.classList.remove("is-opening", "is-fading");
      dom.coralineDoorScene.hidden = false;
    }
    if (dom.coralineKeyBtn) dom.coralineKeyBtn.disabled = false;
    if (dom.coralineKeyLabel) dom.coralineKeyLabel.textContent = "Abrir con la llave de botón";
    if (dom.coralineCard) dom.coralineCard.hidden = true;
  }

  function handleCoralineKeyOpen() {
    if (isCoralineOpening || !dom.coralineDoorScene || !dom.coralineCard) return;
    isCoralineOpening = true;
    if (dom.coralineKeyBtn) dom.coralineKeyBtn.disabled = true;
    if (dom.coralineKeyLabel) dom.coralineKeyLabel.textContent = "✨ Abriendo puerta secreta...";

    triggerVibrate([24, 26, 48]);
    soundEngine.playOpenChime();
    spawnCoralineParticles(22);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      dom.coralineDoorScene.hidden = true;
      dom.coralineCard.hidden = false;
      if (dom.coralineScroll) dom.coralineScroll.scrollTop = 0;
      dom.coralineCard.focus();
      return;
    }

    dom.coralineDoorScene.classList.add("is-opening");
    coralineTimers.push(
      window.setTimeout(() => {
        if (dom.coralineDoorScene) dom.coralineDoorScene.classList.add("is-fading");
      }, 540)
    );
    coralineTimers.push(
      window.setTimeout(() => {
        if (dom.coralineDoorScene) dom.coralineDoorScene.hidden = true;
        dom.coralineCard.hidden = false;
        if (dom.coralineScroll) dom.coralineScroll.scrollTop = 0;
        window.requestAnimationFrame(() => dom.coralineCard.focus());
      }, 820)
    );
  }

  function hideAllModalStages() {
    [
      dom.letterStage, dom.polaroidStage, dom.hugStage, dom.vinylStage,
      dom.jarStage, dom.slotStage, dom.gingerStage, dom.windowStage,
      dom.snowmanStage, dom.clawStage, dom.colaStage, dom.radioStage,
      dom.nailsStage, dom.puzzleStage, dom.reactorStage, dom.lokiStage,
      dom.wandaStage, dom.antmanStage, dom.spideyStage, dom.thorStage,
      dom.doomStage, dom.santaStage, dom.starphotoStage, dom.coralineStage,
      dom.couponStage, dom.jackStage
    ].forEach((st) => {
      if (st) st.hidden = true;
    });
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
    resetPuzzleView();
    resetReactorView();
    resetLokiView();
    resetWandaView();
    resetAntmanView();
    resetSpideyView();
    resetThorView();
    resetDoomView();
    resetSantaView();
    resetStarPhotoView();
    resetJackView();
    resetCoralineView();
    hideAllModalStages();

    const dayLabelText =
      item.dia === 24
        ? "Día 24 · Nochebuena"
        : `Día ${item.dia} · ${item.dia} de diciembre`;

    // Día 16: Coraline — "La Puerta Secreta" (tipoVista: "coraline")
    if (isCoralineView(item) && dom.coralineStage) {
      dom.modal.dataset.mode = "coraline";
      dom.modal.setAttribute("aria-labelledby", "coraline-title");
      dom.coralineStage.hidden = false;
      resetCoralineView();

      if (dom.coralineSceneDay) dom.coralineSceneDay.textContent = dayLabelText;
      if (dom.coralineDayLabel) dom.coralineDayLabel.textContent = dayLabelText;
      if (dom.coralineTitle) dom.coralineTitle.textContent = item.titulo || "🗝️ La Puerta Secreta";
      if (dom.coralineSubtitle) {
        dom.coralineSubtitle.textContent = item.premioTitulo || "✨ Mucho mejor que el Otro Mundo";
      }
      if (dom.coralineMessage) dom.coralineMessage.textContent = item.mensaje;

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      window.requestAnimationFrame(() => {
        if (dom.coralineKeyBtn) dom.coralineKeyBtn.focus();
      });
      return;
    }

    // Día 17: Cupón VIP Coleccionable (tipoVista: "cupon")
    if (isCouponView(item) && dom.couponStage) {
      dom.modal.dataset.mode = "cupon";
      dom.modal.setAttribute("aria-labelledby", "coupon-title");
      dom.couponStage.hidden = false;

      if (dom.couponDayLabel) dom.couponDayLabel.textContent = dayLabelText;
      if (dom.couponTitle) dom.couponTitle.textContent = item.titulo;
      if (dom.couponSubtitle) dom.couponSubtitle.textContent = item.premioTitulo || "";
      if (dom.couponMessage) dom.couponMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.couponWhatsappBtn && dom.couponWhatsappWrap) {
        dom.couponWhatsappBtn.href = waUrl;
        dom.couponWhatsappWrap.hidden = false;
      } else if (dom.couponWhatsappBtn && dom.couponWhatsappWrap) {
        dom.couponWhatsappBtn.removeAttribute("href");
        dom.couponWhatsappWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.couponScroll) dom.couponScroll.scrollTop = 0;
      window.requestAnimationFrame(() => {
        if (dom.couponCard) dom.couponCard.focus();
      });
      return;
    }

    // Día 19: Chimenea + Regalo Navideño Interactivo -> Polaroid "Tu Santa oficial" (tipoVista: "santa-regalo")
    if (isSantaGiftView(item) && dom.santaStage) {
      dom.modal.dataset.mode = "santa-regalo";
      dom.modal.setAttribute("aria-labelledby", "santa-title");
      dom.santaStage.hidden = false;
      resetSantaView();

      if (dom.santaSceneDay) dom.santaSceneDay.textContent = dayLabelText;
      if (dom.santaDayLabel) dom.santaDayLabel.textContent = dayLabelText;
      if (dom.santaTitle) dom.santaTitle.textContent = item.titulo || "Tu Santa oficial";
      if (dom.santaSubtitle) {
        dom.santaSubtitle.textContent = item.premioTitulo || "🎅 ¡Ho, ho, ho... feliz diciembre!";
        dom.santaSubtitle.hidden = !dom.santaSubtitle.textContent;
      }
      if (dom.santaImage && dom.santaPolaroid) {
        if (item.imagen) {
          dom.santaImage.dataset.fallbackTried = "";
          dom.santaImage.dataset.originalSrc = item.imagen;
          dom.santaImage.style.objectPosition = item.imagenPosicion || "top";
          dom.santaImage.src = item.imagen;
          dom.santaImage.alt = item.titulo || "Tu Santa oficial";
          dom.santaPolaroid.hidden = false;
        } else {
          dom.santaPolaroid.hidden = true;
        }
      }
      if (dom.santaCaption) dom.santaCaption.textContent = item.pieFoto || "Tu Santa oficial 🎅";
      if (dom.santaMessage) dom.santaMessage.textContent = item.mensaje;

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      window.requestAnimationFrame(() => {
        if (dom.santaGiftTrigger) dom.santaGiftTrigger.focus();
      });
      return;
    }

    // Día 20: Recuerdo Estrella — Flash + Revelado de Polaroid (tipoVista: "foto-estrella")
    if (isStarPhotoView(item) && dom.starphotoStage) {
      dom.modal.dataset.mode = "foto-estrella";
      dom.modal.setAttribute("aria-labelledby", "starphoto-title");
      dom.starphotoStage.hidden = false;
      resetStarPhotoView();

      if (dom.starphotoSceneDay) dom.starphotoSceneDay.textContent = dayLabelText;
      if (dom.starphotoDayLabel) dom.starphotoDayLabel.textContent = dayLabelText;
      if (dom.starphotoTitle) dom.starphotoTitle.textContent = item.titulo || "Mi foto favorita de esta Navidad";
      if (dom.starphotoSubtitle) {
        dom.starphotoSubtitle.textContent = item.premioTitulo || "📸 Navidad HMO contigo";
        dom.starphotoSubtitle.hidden = !dom.starphotoSubtitle.textContent;
      }
      if (dom.starphotoImage && dom.starphotoPolaroid) {
        if (item.imagen) {
          dom.starphotoImage.dataset.fallbackTried = "";
          dom.starphotoImage.dataset.originalSrc = item.imagen;
          dom.starphotoImage.style.objectPosition = item.imagenPosicion || "center";
          dom.starphotoImage.src = item.imagen;
          dom.starphotoImage.alt = item.titulo || "Navidad HMO contigo";
          dom.starphotoPolaroid.hidden = false;
        } else {
          dom.starphotoPolaroid.hidden = true;
        }
      }
      if (dom.starphotoCaption) dom.starphotoCaption.textContent = item.pieFoto || "Navidad HMO contigo ❤️";
      if (dom.starphotoMessage) dom.starphotoMessage.textContent = item.mensaje;

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      window.requestAnimationFrame(() => {
        if (dom.starphotoTrigger) dom.starphotoTrigger.focus();
      });
      return;
    }

    // Día 21: Fase 1 estilo Día 2 (Regalo de Jack) -> Cierre "Navidad Salvada" (tipoVista: "jack-navidad")
    if (isJackChristmasView(item) && dom.jackStage) {
      dom.modal.dataset.mode = "jack-navidad";
      dom.modal.setAttribute("aria-labelledby", "jack-title");
      dom.jackStage.hidden = false;
      resetJackView();

      if (dom.jackSceneDay) dom.jackSceneDay.textContent = dayLabelText;
      if (dom.jackDayLabel) dom.jackDayLabel.textContent = dayLabelText;
      if (dom.jackTitle) dom.jackTitle.textContent = item.titulo || "¡Navidad Salvada!";
      if (dom.jackSubtitle) {
        dom.jackSubtitle.textContent = item.premioTitulo || "🎃🎄 Al estilo de El Increíble Mundo de Jack";
      }
      if (dom.jackMessage) dom.jackMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.jackWhatsappBtn && dom.jackWhatsappWrap) {
        dom.jackWhatsappBtn.href = waUrl;
        dom.jackWhatsappWrap.hidden = false;
      } else if (dom.jackWhatsappBtn && dom.jackWhatsappWrap) {
        dom.jackWhatsappBtn.removeAttribute("href");
        dom.jackWhatsappWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      window.requestAnimationFrame(() => {
        if (dom.jackTrigger) dom.jackTrigger.focus();
      });
      return;
    }

    // 000000000000000000. Vista interactiva "Batalla Final: Vengadores vs. Doctor Doom" (tipoVista: "doom")
    if (isDoomView(item) && dom.doomStage) {
      dom.modal.dataset.mode = "doom";
      dom.modal.setAttribute("aria-labelledby", "doom-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      if (dom.lokiStage) dom.lokiStage.hidden = true;
      if (dom.wandaStage) dom.wandaStage.hidden = true;
      if (dom.antmanStage) dom.antmanStage.hidden = true;
      if (dom.spideyStage) dom.spideyStage.hidden = true;
      if (dom.thorStage) dom.thorStage.hidden = true;
      dom.doomStage.hidden = false;
      resetDoomView();

      if (dom.doomIntroDayLabel) dom.doomIntroDayLabel.textContent = dayLabelText;
      if (dom.doomDayLabel) dom.doomDayLabel.textContent = dayLabelText;
      if (dom.doomSpecialPill) dom.doomSpecialPill.hidden = !item.especial;

      if (dom.doomTypeBadge) {
        if (item.tipo) {
          dom.doomTypeBadge.textContent = item.tipo;
          dom.doomTypeBadge.hidden = false;
        } else {
          dom.doomTypeBadge.hidden = true;
        }
      }

      if (dom.doomTitle) dom.doomTitle.textContent = item.titulo || "Batalla Final — Vengadores vs. Doctor Doom";
      if (dom.doomPrizeTitle) {
        dom.doomPrizeTitle.textContent =
          item.premioTitulo || "🏆 «Y YO... SOY IRON MAN» — ¡VICTORIA TOTAL! ❤️";
      }
      if (dom.doomMessage) dom.doomMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.doomWhatsappBtn && dom.doomWhatsappWrap) {
        dom.doomWhatsappBtn.href = waUrl;
        dom.doomWhatsappWrap.hidden = false;
      } else if (dom.doomWhatsappBtn && dom.doomWhatsappWrap) {
        dom.doomWhatsappBtn.removeAttribute("href");
        dom.doomWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.doomLink && dom.doomLinkWrap) {
        dom.doomLink.href = item.linkUrl;
        if (dom.doomLinkText) {
          dom.doomLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.doomLinkWrap.hidden = false;
      } else if (dom.doomLink && dom.doomLinkWrap) {
        dom.doomLink.removeAttribute("href");
        dom.doomLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.doomScroll) dom.doomScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.doomStartBtn) dom.doomStartBtn.focus();
      });
      return;
    }

    if (dom.doomStage) {
      dom.doomStage.hidden = true;
    }

    // 00000000000000000. Vista interactiva "Romper el Escudo de Latveria — Thor" (tipoVista: "thor")
    if (isThorView(item) && dom.thorStage) {
      dom.modal.dataset.mode = "thor";
      dom.modal.setAttribute("aria-labelledby", "thor-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      if (dom.lokiStage) dom.lokiStage.hidden = true;
      if (dom.wandaStage) dom.wandaStage.hidden = true;
      if (dom.antmanStage) dom.antmanStage.hidden = true;
      if (dom.spideyStage) dom.spideyStage.hidden = true;
      dom.thorStage.hidden = false;
      resetThorView();

      if (dom.thorIntroDayLabel) dom.thorIntroDayLabel.textContent = dayLabelText;
      if (dom.thorDayLabel) dom.thorDayLabel.textContent = dayLabelText;
      if (dom.thorSpecialPill) dom.thorSpecialPill.hidden = !item.especial;

      if (dom.thorTypeBadge) {
        if (item.tipo) {
          dom.thorTypeBadge.textContent = item.tipo;
          dom.thorTypeBadge.hidden = false;
        } else {
          dom.thorTypeBadge.hidden = true;
        }
      }

      if (dom.thorTitle) dom.thorTitle.textContent = item.titulo || "Tormenta sobre Latveria — Thor";
      if (dom.thorPrizeTitle) {
        dom.thorPrizeTitle.textContent =
          item.premioTitulo || "⚡ «ERES MÁS QUE DIGNA» ⚡🔨";
      }
      if (dom.thorMessage) dom.thorMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.thorWhatsappBtn && dom.thorWhatsappWrap) {
        dom.thorWhatsappBtn.href = waUrl;
        dom.thorWhatsappWrap.hidden = false;
      } else if (dom.thorWhatsappBtn && dom.thorWhatsappWrap) {
        dom.thorWhatsappBtn.removeAttribute("href");
        dom.thorWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.thorLink && dom.thorLinkWrap) {
        dom.thorLink.href = item.linkUrl;
        if (dom.thorLinkText) {
          dom.thorLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.thorLinkWrap.hidden = false;
      } else if (dom.thorLink && dom.thorLinkWrap) {
        dom.thorLink.removeAttribute("href");
        dom.thorLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.thorScroll) dom.thorScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.thorStartBtn) dom.thorStartBtn.focus();
      });
      return;
    }

    if (dom.thorStage) {
      dom.thorStage.hidden = true;
    }

    // 0000000000000000. Vista interactiva "Defensa de Nueva York — Spider-Man" (tipoVista: "spiderman")
    if (isSpideyView(item) && dom.spideyStage) {
      dom.modal.dataset.mode = "spiderman";
      dom.modal.setAttribute("aria-labelledby", "spidey-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      if (dom.lokiStage) dom.lokiStage.hidden = true;
      if (dom.wandaStage) dom.wandaStage.hidden = true;
      if (dom.antmanStage) dom.antmanStage.hidden = true;
      dom.spideyStage.hidden = false;
      resetSpideyView();

      if (dom.spideyIntroDayLabel) dom.spideyIntroDayLabel.textContent = dayLabelText;
      if (dom.spideyDayLabel) dom.spideyDayLabel.textContent = dayLabelText;
      if (dom.spideySpecialPill) dom.spideySpecialPill.hidden = !item.especial;

      if (dom.spideyTypeBadge) {
        if (item.tipo) {
          dom.spideyTypeBadge.textContent = item.tipo;
          dom.spideyTypeBadge.hidden = false;
        } else {
          dom.spideyTypeBadge.hidden = true;
        }
      }

      if (dom.spideyTitle) dom.spideyTitle.textContent = item.titulo || "Defensa de Nueva York — Spider-Man";
      if (dom.spideyPrizeTitle) {
        dom.spideyPrizeTitle.textContent =
          item.premioTitulo || "🕸️ «BAJO MI PARAGUAS SIEMPRE» ☔❤️";
      }
      if (dom.spideyMessage) dom.spideyMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.spideyWhatsappBtn && dom.spideyWhatsappWrap) {
        dom.spideyWhatsappBtn.href = waUrl;
        dom.spideyWhatsappWrap.hidden = false;
      } else if (dom.spideyWhatsappBtn && dom.spideyWhatsappWrap) {
        dom.spideyWhatsappBtn.removeAttribute("href");
        dom.spideyWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.spideyLink && dom.spideyLinkWrap) {
        dom.spideyLink.href = item.linkUrl;
        if (dom.spideyLinkText) {
          dom.spideyLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.spideyLinkWrap.hidden = false;
      } else if (dom.spideyLink && dom.spideyLinkWrap) {
        dom.spideyLink.removeAttribute("href");
        dom.spideyLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.spideyScroll) dom.spideyScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.spideyStartBtn) dom.spideyStartBtn.focus();
      });
      return;
    }

    if (dom.spideyStage) {
      dom.spideyStage.hidden = true;
    }

    // 000000000000000. Vista interactiva "Infiltración en el Firewall de Doom — Ant-Man" (tipoVista: "antman")
    if (isAntmanView(item) && dom.antmanStage) {
      dom.modal.dataset.mode = "antman";
      dom.modal.setAttribute("aria-labelledby", "antman-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      if (dom.lokiStage) dom.lokiStage.hidden = true;
      if (dom.wandaStage) dom.wandaStage.hidden = true;
      dom.antmanStage.hidden = false;
      resetAntmanView();

      if (dom.antmanIntroDayLabel) dom.antmanIntroDayLabel.textContent = dayLabelText;
      if (dom.antmanDayLabel) dom.antmanDayLabel.textContent = dayLabelText;
      if (dom.antmanSpecialPill) dom.antmanSpecialPill.hidden = !item.especial;

      if (dom.antmanTypeBadge) {
        if (item.tipo) {
          dom.antmanTypeBadge.textContent = item.tipo;
          dom.antmanTypeBadge.hidden = false;
        } else {
          dom.antmanTypeBadge.hidden = true;
        }
      }

      if (dom.antmanTitle) dom.antmanTitle.textContent = item.titulo || "Infiltración Cuántica — Ant-Man";
      if (dom.antmanPrizeTitle) {
        dom.antmanPrizeTitle.textContent =
          item.premioTitulo || "🐜 «EL HÉROE MÁS PEQUEÑO (Y MÁS GRANDE)» 🔵🔴";
      }
      if (dom.antmanMessage) dom.antmanMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.antmanWhatsappBtn && dom.antmanWhatsappWrap) {
        dom.antmanWhatsappBtn.href = waUrl;
        dom.antmanWhatsappWrap.hidden = false;
      } else if (dom.antmanWhatsappBtn && dom.antmanWhatsappWrap) {
        dom.antmanWhatsappBtn.removeAttribute("href");
        dom.antmanWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.antmanLink && dom.antmanLinkWrap) {
        dom.antmanLink.href = item.linkUrl;
        if (dom.antmanLinkText) {
          dom.antmanLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.antmanLinkWrap.hidden = false;
      } else if (dom.antmanLink && dom.antmanLinkWrap) {
        dom.antmanLink.removeAttribute("href");
        dom.antmanLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.antmanScroll) dom.antmanScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.antmanStartBtn) dom.antmanStartBtn.focus();
      });
      return;
    }

    if (dom.antmanStage) {
      dom.antmanStage.hidden = true;
    }

    // 00000000000000. Vista interactiva "Reescribir la Realidad — WandaVision" (tipoVista: "wanda")
    if (isWandaView(item) && dom.wandaStage) {
      dom.modal.dataset.mode = "wanda";
      dom.modal.setAttribute("aria-labelledby", "wanda-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      if (dom.lokiStage) dom.lokiStage.hidden = true;
      dom.wandaStage.hidden = false;
      resetWandaView();

      if (dom.wandaIntroDayLabel) dom.wandaIntroDayLabel.textContent = dayLabelText;
      if (dom.wandaDayLabel) dom.wandaDayLabel.textContent = dayLabelText;
      if (dom.wandaSpecialPill) dom.wandaSpecialPill.hidden = !item.especial;

      if (dom.wandaTypeBadge) {
        if (item.tipo) {
          dom.wandaTypeBadge.textContent = item.tipo;
          dom.wandaTypeBadge.hidden = false;
        } else {
          dom.wandaTypeBadge.hidden = true;
        }
      }

      if (dom.wandaTitle) dom.wandaTitle.textContent = item.titulo || "Realidad Escarlata — Wanda";
      if (dom.wandaPrizeTitle) {
        dom.wandaPrizeTitle.textContent =
          item.premioTitulo || "🔴 «TÚ ERES MI REALIDAD FAVORITA» 🔴";
      }
      if (dom.wandaMessage) dom.wandaMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.wandaWhatsappBtn && dom.wandaWhatsappWrap) {
        dom.wandaWhatsappBtn.href = waUrl;
        dom.wandaWhatsappWrap.hidden = false;
      } else if (dom.wandaWhatsappBtn && dom.wandaWhatsappWrap) {
        dom.wandaWhatsappBtn.removeAttribute("href");
        dom.wandaWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.wandaLink && dom.wandaLinkWrap) {
        dom.wandaLink.href = item.linkUrl;
        if (dom.wandaLinkText) {
          dom.wandaLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.wandaLinkWrap.hidden = false;
      } else if (dom.wandaLink && dom.wandaLinkWrap) {
        dom.wandaLink.removeAttribute("href");
        dom.wandaLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.wandaScroll) dom.wandaScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.wandaStartBtn) dom.wandaStartBtn.focus();
      });
      return;
    }

    if (dom.wandaStage) {
      dom.wandaStage.hidden = true;
    }

    // 0000000000000. Vista interactiva "Reclutamiento de Loki — Juego de Ilusiones" (tipoVista: "loki")
    if (isLokiView(item) && dom.lokiStage) {
      dom.modal.dataset.mode = "loki";
      dom.modal.setAttribute("aria-labelledby", "loki-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      if (dom.reactorStage) dom.reactorStage.hidden = true;
      dom.lokiStage.hidden = false;
      resetLokiView();

      if (dom.lokiIntroDayLabel) dom.lokiIntroDayLabel.textContent = dayLabelText;
      if (dom.lokiDayLabel) dom.lokiDayLabel.textContent = dayLabelText;
      if (dom.lokiSpecialPill) dom.lokiSpecialPill.hidden = !item.especial;

      if (dom.lokiTypeBadge) {
        if (item.tipo) {
          dom.lokiTypeBadge.textContent = item.tipo;
          dom.lokiTypeBadge.hidden = false;
        } else {
          dom.lokiTypeBadge.hidden = true;
        }
      }

      if (dom.lokiTitle) dom.lokiTitle.textContent = item.titulo || "Propósito Glorioso — Loki";
      if (dom.lokiPrizeTitle) {
        dom.lokiPrizeTitle.textContent =
          item.premioTitulo || "👑 «CARGADO CON UN PROPÓSITO GLORIOSO» 👑";
      }
      if (dom.lokiMessage) dom.lokiMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.lokiWhatsappBtn && dom.lokiWhatsappWrap) {
        dom.lokiWhatsappBtn.href = waUrl;
        dom.lokiWhatsappWrap.hidden = false;
      } else if (dom.lokiWhatsappBtn && dom.lokiWhatsappWrap) {
        dom.lokiWhatsappBtn.removeAttribute("href");
        dom.lokiWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.lokiLink && dom.lokiLinkWrap) {
        dom.lokiLink.href = item.linkUrl;
        if (dom.lokiLinkText) {
          dom.lokiLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.lokiLinkWrap.hidden = false;
      } else if (dom.lokiLink && dom.lokiLinkWrap) {
        dom.lokiLink.removeAttribute("href");
        dom.lokiLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.lokiScroll) dom.lokiScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.lokiStartBtn) dom.lokiStartBtn.focus();
      });
      return;
    }

    if (dom.lokiStage) {
      dom.lokiStage.hidden = true;
    }

    // 000000000000. Vista interactiva "El Reactor Arc de Pepper — Iron Man 1" (tipoVista: "reactor")
    if (isReactorView(item) && dom.reactorStage) {
      dom.modal.dataset.mode = "reactor";
      dom.modal.setAttribute("aria-labelledby", "reactor-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      if (dom.puzzleStage) dom.puzzleStage.hidden = true;
      dom.reactorStage.hidden = false;
      resetReactorView();

      if (dom.reactorIntroDayLabel) dom.reactorIntroDayLabel.textContent = dayLabelText;
      if (dom.reactorDayLabel) dom.reactorDayLabel.textContent = dayLabelText;
      if (dom.reactorSpecialPill) dom.reactorSpecialPill.hidden = !item.especial;

      if (dom.reactorTypeBadge) {
        if (item.tipo) {
          dom.reactorTypeBadge.textContent = item.tipo;
          dom.reactorTypeBadge.hidden = false;
        } else {
          dom.reactorTypeBadge.hidden = true;
        }
      }

      if (dom.reactorTitle) dom.reactorTitle.textContent = item.titulo || "Protocolo Stark — Día 1";
      if (dom.reactorPrizeTitle) {
        dom.reactorPrizeTitle.textContent =
          item.premioTitulo || "💠 PRUEBA DE QUE TONY STARK TIENE CORAZÓN 💠";
      }
      if (dom.reactorMessage) dom.reactorMessage.textContent = item.mensaje;

      const waUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (waUrl && dom.reactorWhatsappBtn && dom.reactorWhatsappWrap) {
        dom.reactorWhatsappBtn.href = waUrl;
        dom.reactorWhatsappWrap.hidden = false;
      } else if (dom.reactorWhatsappBtn && dom.reactorWhatsappWrap) {
        dom.reactorWhatsappBtn.removeAttribute("href");
        dom.reactorWhatsappWrap.hidden = true;
      }

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.reactorLink && dom.reactorLinkWrap) {
        dom.reactorLink.href = item.linkUrl;
        if (dom.reactorLinkText) {
          dom.reactorLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.reactorLinkWrap.hidden = false;
      } else if (dom.reactorLink && dom.reactorLinkWrap) {
        dom.reactorLink.removeAttribute("href");
        dom.reactorLinkWrap.hidden = true;
      }

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.reactorScroll) dom.reactorScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.reactorStartBtn) dom.reactorStartBtn.focus();
      });
      return;
    }

    if (dom.reactorStage) {
      dom.reactorStage.hidden = true;
    }

    // 00000000000. Vista interactiva "Rompecabezas 3x3 + Carta" (tipoVista: "rompecabezas")
    if (isPuzzleView(item) && dom.puzzleStage) {
      dom.modal.dataset.mode = "rompecabezas";
      dom.modal.setAttribute("aria-labelledby", "puzzle-title");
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
      if (dom.nailsStage) dom.nailsStage.hidden = true;
      dom.puzzleStage.hidden = false;
      resetPuzzleView();

      if (dom.puzzleEnvelopeDayLabel) dom.puzzleEnvelopeDayLabel.textContent = dayLabelText;
      if (dom.puzzleDayLabel) dom.puzzleDayLabel.textContent = dayLabelText;
      if (dom.puzzleSpecialPill) dom.puzzleSpecialPill.hidden = !item.especial;

      if (dom.puzzleTypeBadge) {
        if (item.tipo) {
          dom.puzzleTypeBadge.textContent = item.tipo;
          dom.puzzleTypeBadge.hidden = false;
        } else {
          dom.puzzleTypeBadge.hidden = true;
        }
      }

      const displayTitle = item.titulo || "Pieza por pieza";
      if (dom.puzzleTitle) dom.puzzleTitle.textContent = displayTitle;
      if (dom.puzzleLetterHeading) dom.puzzleLetterHeading.textContent = displayTitle;
      if (dom.puzzleMessage) dom.puzzleMessage.textContent = item.mensaje;

      if (item.linkUrl && isSafeUrl(item.linkUrl) && dom.puzzleLink && dom.puzzleLinkWrap) {
        dom.puzzleLink.href = item.linkUrl;
        if (dom.puzzleLinkText) {
          dom.puzzleLinkText.textContent = item.linkTexto || "Abrir sorpresa";
        }
        dom.puzzleLinkWrap.hidden = false;
      } else if (dom.puzzleLink && dom.puzzleLinkWrap) {
        dom.puzzleLink.removeAttribute("href");
        dom.puzzleLinkWrap.hidden = true;
      }

      puzzleOrder = createShuffledPuzzleOrder();
      loadPuzzleSquareImage(item.imagen, displayTitle);
      renderPuzzleBoard();

      dom.modal.hidden = false;
      document.body.classList.add("modal-open");
      starfieldController.sync();
      if (dom.puzzleScroll) dom.puzzleScroll.scrollTop = 0;

      window.requestAnimationFrame(() => {
        if (dom.puzzleEnvelopeTrigger) dom.puzzleEnvelopeTrigger.focus();
      });
      return;
    }

    if (dom.puzzleStage) {
      dom.puzzleStage.hidden = true;
    }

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
            : item.dia === 21
              ? "33 RPM ✦ NAVIDAD RESTAURADA · VINILO COMPLETO"
              : item.dia === 15
                ? "33 RPM ✦ FRAGMENTO 3/3 · DÍA 15"
                : `33 RPM ✦ VINILO NOCTURNO · DÍA ${item.dia}`;
      }

      const coverSrc = item.portada || item.imagen;
      const coverAlt = item.artista
        ? `Portada de ${displayTitle} — ${item.artista}`
        : displayTitle || `Portada del día ${item.dia}`;
      applyVinylCoverTarget(dom.vinylCover, dom.vinylCoverFallback, coverSrc, coverAlt);
      applyVinylCoverTarget(dom.vinylPeekCover, dom.vinylPeekFallback, coverSrc, coverAlt);
      applyVinylCoverTarget(dom.vinylSleeveCover, dom.vinylSleeveFallback, coverSrc, coverAlt);
      applyVinylCoverTarget(dom.vinylAlbumCover, dom.vinylAlbumFallback, coverSrc, coverAlt);
      if (dom.vinylAlbumCover) {
        dom.vinylAlbumCover.dataset.fallbackTried = "";
        dom.vinylAlbumCover.dataset.originalSrc = coverSrc || "";
      }

      if (dom.vinylPrizeTitle) {
        if (item.premioTitulo) {
          dom.vinylPrizeTitle.textContent = item.premioTitulo;
          dom.vinylPrizeTitle.hidden = false;
        } else {
          dom.vinylPrizeTitle.textContent = "";
          dom.vinylPrizeTitle.hidden = true;
        }
      }

      if (dom.vinylMessage) {
        dom.vinylMessage.textContent = item.mensaje;
        dom.vinylMessage.hidden = !item.mensaje;
      }

      renderVinylFragmentBadge(item.fragmentoVinilo, {
        showCompleteSummary: Boolean(item.mostrarViniloCompleto)
      });
      setupVinylPlayer(item.audio);

      const vinylWaUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
      if (vinylWaUrl && dom.vinylWhatsappBtn && dom.vinylWhatsappWrap) {
        dom.vinylWhatsappBtn.href = vinylWaUrl;
        dom.vinylWhatsappWrap.hidden = false;
      } else if (dom.vinylWhatsappBtn && dom.vinylWhatsappWrap) {
        dom.vinylWhatsappBtn.removeAttribute("href");
        dom.vinylWhatsappWrap.hidden = true;
      }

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

    // 2. Si el regalo es tipo "Carta" (Día 1 morado, Día 14 navideño + Polaroid, Día 18 pergamino + lacre rojo)
    if (isLetterType(item) && dom.letterStage) {
      const viewMode = typeof item.tipoVista === "string" ? item.tipoVista.trim().toLowerCase() : "";
      const letterTheme =
        viewMode === "sobre-arbol"
          ? "christmas"
          : viewMode === "carta"
            ? "parchment"
            : "purple";

      dom.modal.dataset.mode = "carta";
      dom.modal.setAttribute("aria-labelledby", "letter-title");
      dom.letterStage.dataset.theme = letterTheme;
      dom.letterStage.hidden = false;
      resetEnvelopeView();

      if (dom.envelopeSceneHint) {
        dom.envelopeSceneHint.textContent =
          letterTheme === "christmas"
            ? "Toca el sello para abrir tu carta"
            : "Toca el sobre para abrir tu carta 💌";
      }
      if (dom.letterWaxSeal) {
        dom.letterWaxSeal.hidden = letterTheme !== "parchment";
      }
      if (dom.letterSubtitle) {
        if (item.premioTitulo && letterTheme !== "purple") {
          dom.letterSubtitle.textContent = item.premioTitulo;
          dom.letterSubtitle.hidden = false;
        } else {
          dom.letterSubtitle.textContent = "";
          dom.letterSubtitle.hidden = true;
        }
      }
      if (dom.letterSign) {
        dom.letterSign.textContent =
          letterTheme === "parchment"
            ? "Siempre tuyo, Erick ♥"
            : letterTheme === "christmas"
              ? "🎄 Diciembre contigo"
              : "Con cariño ♥";
      }

      if (dom.envelopeDayLabel) dom.envelopeDayLabel.textContent = dayLabelText;
      if (dom.letterDayLabel) dom.letterDayLabel.textContent = dayLabelText;
      if (dom.letterSpecialPill) dom.letterSpecialPill.hidden = !item.especial;
      if (dom.letterTitle) dom.letterTitle.textContent = item.titulo;
      if (dom.letterMessage) dom.letterMessage.textContent = item.mensaje;

      if (item.imagen && dom.letterImage && dom.letterFigure) {
        const usePolaroid = Boolean(item.pieFoto);
        dom.letterFigure.classList.toggle("is-polaroid", usePolaroid);
        if (dom.letterCaption) {
          dom.letterCaption.textContent = item.pieFoto || "";
          dom.letterCaption.hidden = !usePolaroid;
        }
        dom.letterImage.dataset.fallbackTried = "";
        dom.letterImage.dataset.originalSrc = item.imagen;
        dom.letterImage.src = item.imagen;
        dom.letterImage.alt = item.titulo || `Imagen del día ${item.dia}`;
        dom.letterFigure.hidden = false;
        if (typeof dom.letterImage.decode === "function") {
          dom.letterImage.decode().catch(() => {});
        }
      } else if (dom.letterImage && dom.letterFigure) {
        dom.letterFigure.classList.remove("is-polaroid");
        if (dom.letterCaption) {
          dom.letterCaption.textContent = "";
          dom.letterCaption.hidden = true;
        }
        dom.letterImage.dataset.fallbackTried = "";
        dom.letterImage.dataset.originalSrc = "";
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
    if (dom.modalPrizeTitle) {
      if (item.premioTitulo) {
        dom.modalPrizeTitle.textContent = item.premioTitulo;
        dom.modalPrizeTitle.hidden = false;
      } else {
        dom.modalPrizeTitle.textContent = "";
        dom.modalPrizeTitle.hidden = true;
      }
    }
    dom.modalMessage.textContent = item.mensaje;

    if (item.imagen) {
      const imgPos =
        item.imagenPosicion === "top" || item.dia === 19
          ? "top"
          : item.imagenPosicion === "bottom"
            ? "bottom"
            : "center";
      const isPolaroid = Boolean(item.pieFoto);
      dom.modalFigure.classList.toggle("is-polaroid", isPolaroid);
      if (dom.modalCaption) {
        dom.modalCaption.textContent = item.pieFoto || "";
        dom.modalCaption.hidden = !isPolaroid;
      }
      dom.modalImage.dataset.fallbackTried = "";
      dom.modalImage.dataset.originalSrc = item.imagen;
      dom.modalImage.classList.toggle("is-pos-top", imgPos === "top");
      dom.modalImage.classList.toggle("is-pos-center", imgPos === "center");
      dom.modalImage.style.objectPosition = imgPos;
      dom.modalImage.src = item.imagen;
      dom.modalImage.alt = item.titulo || `Imagen del día ${item.dia}`;
      dom.modalFigure.hidden = false;
    } else {
      dom.modalFigure.classList.remove("is-polaroid");
      if (dom.modalCaption) {
        dom.modalCaption.textContent = "";
        dom.modalCaption.hidden = true;
      }
      dom.modalImage.dataset.fallbackTried = "";
      dom.modalImage.dataset.originalSrc = "";
      dom.modalImage.classList.remove("is-pos-top", "is-pos-center");
      dom.modalImage.style.objectPosition = "";
      dom.modalImage.removeAttribute("src");
      dom.modalImage.alt = "";
      dom.modalFigure.hidden = true;
    }

    const stdWaUrl = buildWhatsAppUrl(item.whatsapp, item.textoWhatsapp);
    if (stdWaUrl && dom.modalWhatsappBtn && dom.modalWhatsappWrap) {
      dom.modalWhatsappBtn.href = stdWaUrl;
      dom.modalWhatsappWrap.hidden = false;
    } else if (dom.modalWhatsappBtn && dom.modalWhatsappWrap) {
      dom.modalWhatsappBtn.removeAttribute("href");
      dom.modalWhatsappWrap.hidden = true;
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
    resetPuzzleView();
    resetReactorView();
    resetLokiView();
    resetWandaView();
    resetAntmanView();
    resetSpideyView();
    resetThorView();
    resetDoomView();
    resetSantaView();
    resetStarPhotoView();
    resetJackView();
    resetCoralineView();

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
      const orig = dom.modalImage.dataset.originalSrc || "";
      if (!dom.modalImage.dataset.fallbackTried && orig) {
        let altSrc = "";
        if (orig.startsWith("imagenes/")) {
          altSrc = `assets/img/${orig.slice("imagenes/".length)}`;
        } else if (orig.startsWith("assets/img/")) {
          altSrc = `imagenes/${orig.slice("assets/img/".length)}`;
        }
        if (altSrc) {
          dom.modalImage.dataset.fallbackTried = "1";
          dom.modalImage.src = altSrc;
          return;
        }
      }
      dom.modalFigure.hidden = true;
    });

    if (dom.letterImage && dom.letterFigure) {
      dom.letterImage.addEventListener("error", () => {
        const orig = dom.letterImage.dataset.originalSrc || "";
        if (!dom.letterImage.dataset.fallbackTried && orig.startsWith("imagenes/")) {
          dom.letterImage.dataset.fallbackTried = "1";
          dom.letterImage.src = `assets/img/${orig.slice("imagenes/".length)}`;
          return;
        }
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
    if (dom.vinylAlbumCover) {
      dom.vinylAlbumCover.addEventListener("error", () => {
        const orig = dom.vinylAlbumCover.dataset.originalSrc || "";
        if (!dom.vinylAlbumCover.dataset.fallbackTried && orig.startsWith("imagenes/")) {
          dom.vinylAlbumCover.dataset.fallbackTried = "1";
          dom.vinylAlbumCover.src = "assets/img/la-mejor-de-las-historias.jpg";
          return;
        }
        dom.vinylAlbumCover.hidden = true;
        if (dom.vinylAlbumFallback) dom.vinylAlbumFallback.hidden = false;
      });
    }

    // Eventos de las vistas nuevas Días 16, 17, 19, 20 y 21
    if (dom.santaSceneClose) dom.santaSceneClose.addEventListener("click", closeModal);
    if (dom.santaClose) dom.santaClose.addEventListener("click", closeModal);
    if (dom.santaDone) dom.santaDone.addEventListener("click", closeModal);
    if (dom.santaGiftTrigger) dom.santaGiftTrigger.addEventListener("click", handleSantaGiftOpen);
    if (dom.santaImage && dom.santaPolaroid) {
      dom.santaImage.addEventListener("error", () => {
        const orig = dom.santaImage.dataset.originalSrc || "";
        if (!dom.santaImage.dataset.fallbackTried && orig.startsWith("imagenes/")) {
          dom.santaImage.dataset.fallbackTried = "1";
          dom.santaImage.src = `assets/img/${orig.slice("imagenes/".length)}`;
          return;
        }
        dom.santaPolaroid.hidden = true;
      });
    }

    if (dom.starphotoSceneClose) dom.starphotoSceneClose.addEventListener("click", closeModal);
    if (dom.starphotoClose) dom.starphotoClose.addEventListener("click", closeModal);
    if (dom.starphotoDone) dom.starphotoDone.addEventListener("click", closeModal);
    if (dom.starphotoTrigger) dom.starphotoTrigger.addEventListener("click", handleStarPhotoReveal);
    if (dom.starphotoImage && dom.starphotoPolaroid) {
      dom.starphotoImage.addEventListener("error", () => {
        const orig = dom.starphotoImage.dataset.originalSrc || "";
        if (!dom.starphotoImage.dataset.fallbackTried && orig.startsWith("imagenes/")) {
          dom.starphotoImage.dataset.fallbackTried = "1";
          dom.starphotoImage.src = `assets/img/${orig.slice("imagenes/".length)}`;
          return;
        }
        dom.starphotoPolaroid.hidden = true;
      });
    }

    if (dom.coralineSceneClose) dom.coralineSceneClose.addEventListener("click", closeModal);
    if (dom.coralineClose) dom.coralineClose.addEventListener("click", closeModal);
    if (dom.coralineDone) dom.coralineDone.addEventListener("click", closeModal);
    if (dom.coralineKeyBtn) dom.coralineKeyBtn.addEventListener("click", handleCoralineKeyOpen);

    if (dom.couponClose) dom.couponClose.addEventListener("click", closeModal);
    if (dom.couponDone) dom.couponDone.addEventListener("click", closeModal);

    if (dom.jackSceneClose) dom.jackSceneClose.addEventListener("click", closeModal);
    if (dom.jackTrigger) dom.jackTrigger.addEventListener("click", handleJackGiftSnap);
    if (dom.jackClose) dom.jackClose.addEventListener("click", closeModal);
    if (dom.jackDone) dom.jackDone.addEventListener("click", closeModal);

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
        setVinylPlayButtonUI(false);
        dom.vinylAudio.currentTime = 0;
        if (dom.vinylCurrent) dom.vinylCurrent.textContent = "0:00";
        setVinylSeekVisual(0);
        resumeBgMusicAfterVinyl();
      });

      dom.vinylAudio.addEventListener("error", () => {
        const orig = dom.vinylAudio.dataset.originalSrc || "";
        if (!dom.vinylAudio.dataset.fallbackTried && orig.startsWith("audio/")) {
          dom.vinylAudio.dataset.fallbackTried = "1";
          dom.vinylAudio.src = "assets/audio/la-mejor-de-las-historias.mp3";
          if (typeof dom.vinylAudio.load === "function") dom.vinylAudio.load();
          return;
        }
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

    // Eventos de la vista en 3 fases: Sobre -> Rompecabezas 3x3 -> Carta (tipoVista: "rompecabezas")
    if (dom.puzzleEnvelopeClose) dom.puzzleEnvelopeClose.addEventListener("click", closeModal);
    if (dom.puzzleEnvelopeTrigger) dom.puzzleEnvelopeTrigger.addEventListener("click", handlePuzzleEnvelopeOpen);
    if (dom.puzzleEnvelopeHint) dom.puzzleEnvelopeHint.addEventListener("click", handlePuzzleEnvelopeOpen);
    if (dom.puzzleClose) dom.puzzleClose.addEventListener("click", closeModal);
    if (dom.puzzleDone) dom.puzzleDone.addEventListener("click", closeModal);

    getPuzzleTileElements().forEach((tile, slotIdx) => {
      if (tile) {
        tile.addEventListener("click", () => handlePuzzleTileClick(slotIdx));
      }
    });

    // Eventos de la vista "El Reactor Arc de Pepper" (tipoVista: "reactor")
    if (dom.reactorIntroClose) dom.reactorIntroClose.addEventListener("click", closeModal);
    if (dom.reactorStartBtn) dom.reactorStartBtn.addEventListener("click", handleReactorStartProtocol);
    if (dom.reactorClose) dom.reactorClose.addEventListener("click", closeModal);
    if (dom.reactorDone) dom.reactorDone.addEventListener("click", closeModal);
    if (dom.reactorCoreBtn) dom.reactorCoreBtn.addEventListener("click", handleReactorCoreActivate);

    getReactorCoilElements().forEach((coilBtn, idx) => {
      if (coilBtn) {
        coilBtn.addEventListener("click", () => handleReactorCoilTap(idx));
      }
    });

    // Eventos de la vista "Reclutamiento de Loki — Juego de Ilusiones" (tipoVista: "loki")
    if (dom.lokiIntroClose) dom.lokiIntroClose.addEventListener("click", closeModal);
    if (dom.lokiStartBtn) dom.lokiStartBtn.addEventListener("click", handleLokiStartGame);
    if (dom.lokiClose) dom.lokiClose.addEventListener("click", closeModal);
    if (dom.lokiDone) dom.lokiDone.addEventListener("click", closeModal);

    getLokiPortalElements().forEach((portalBtn, idx) => {
      if (portalBtn) {
        portalBtn.addEventListener("click", () => handleLokiPortalPick(idx));
      }
    });

    // Eventos de la vista "Reescribir la Realidad — WandaVision" (tipoVista: "wanda")
    if (dom.wandaIntroClose) dom.wandaIntroClose.addEventListener("click", closeModal);
    if (dom.wandaStartBtn) dom.wandaStartBtn.addEventListener("click", handleWandaStartHex);
    if (dom.wandaClose) dom.wandaClose.addEventListener("click", closeModal);
    if (dom.wandaDone) dom.wandaDone.addEventListener("click", closeModal);
    if (dom.wandaChannelBtn) {
      dom.wandaChannelBtn.addEventListener("pointerdown", handleWandaPointerDown);
      dom.wandaChannelBtn.addEventListener("pointerup", handleWandaPointerUp);
      dom.wandaChannelBtn.addEventListener("pointercancel", handleWandaPointerUp);
      dom.wandaChannelBtn.addEventListener("click", handleWandaFallbackClick);
    }
    window.addEventListener("pointerup", handleWandaPointerUp);
    window.addEventListener("pointercancel", handleWandaPointerUp);

    // Eventos de la vista "Infiltración en el Firewall de Doom — Ant-Man" (tipoVista: "antman")
    if (dom.antmanIntroClose) dom.antmanIntroClose.addEventListener("click", closeModal);
    if (dom.antmanStartBtn) dom.antmanStartBtn.addEventListener("click", handleAntmanStartGame);
    if (dom.antmanClose) dom.antmanClose.addEventListener("click", closeModal);
    if (dom.antmanDone) dom.antmanDone.addEventListener("click", closeModal);
    if (dom.antmanRetryBtn) dom.antmanRetryBtn.addEventListener("click", startAntmanRun);

    if (dom.antmanShrinkBtn) {
      dom.antmanShrinkBtn.addEventListener("pointerdown", (e) => handleAntmanControlDown("shrink", e));
      dom.antmanShrinkBtn.addEventListener("pointerup", () => handleAntmanControlUp("shrink"));
      dom.antmanShrinkBtn.addEventListener("pointercancel", () => handleAntmanControlUp("shrink"));
      dom.antmanShrinkBtn.addEventListener("click", () => handleAntmanControlFallbackClick("shrink"));
    }
    if (dom.antmanGrowBtn) {
      dom.antmanGrowBtn.addEventListener("pointerdown", (e) => handleAntmanControlDown("grow", e));
      dom.antmanGrowBtn.addEventListener("pointerup", () => handleAntmanControlUp("grow"));
      dom.antmanGrowBtn.addEventListener("pointercancel", () => handleAntmanControlUp("grow"));
      dom.antmanGrowBtn.addEventListener("click", () => handleAntmanControlFallbackClick("grow"));
    }
    window.addEventListener("pointerup", () => handleAntmanControlUp(null));
    window.addEventListener("pointercancel", () => handleAntmanControlUp(null));

    // Eventos de la vista "Defensa de Nueva York — Spider-Man" (tipoVista: "spiderman")
    if (dom.spideyIntroClose) dom.spideyIntroClose.addEventListener("click", closeModal);
    if (dom.spideyStartBtn) dom.spideyStartBtn.addEventListener("click", handleSpideyStartGame);
    if (dom.spideyClose) dom.spideyClose.addEventListener("click", closeModal);
    if (dom.spideyDone) dom.spideyDone.addEventListener("click", closeModal);
    if (dom.spideyRetryBtn) dom.spideyRetryBtn.addEventListener("click", startSpideyDefense);
    if (dom.spideyCanvas) {
      dom.spideyCanvas.addEventListener("pointerdown", handleSpideyCanvasPointerDown, { passive: false });
      dom.spideyCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
    }

    // Eventos de la vista "Romper el Escudo de Latveria — Thor" (tipoVista: "thor")
    if (dom.thorIntroClose) dom.thorIntroClose.addEventListener("click", closeModal);
    if (dom.thorStartBtn) dom.thorStartBtn.addEventListener("click", handleThorStartGame);
    if (dom.thorClose) dom.thorClose.addEventListener("click", closeModal);
    if (dom.thorDone) dom.thorDone.addEventListener("click", closeModal);
    if (dom.thorCanvas) {
      dom.thorCanvas.addEventListener("pointerdown", handleThorBtnPointerDown, { passive: false });
      dom.thorCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
    }
    if (dom.thorTapBtn) {
      dom.thorTapBtn.addEventListener("pointerdown", handleThorBtnPointerDown, { passive: false });
      dom.thorTapBtn.addEventListener("click", handleThorBtnFallbackClick);
    }

    // Eventos de la vista "Batalla Final: Vengadores vs. Doctor Doom" (tipoVista: "doom")
    if (dom.doomIntroClose) dom.doomIntroClose.addEventListener("click", closeModal);
    if (dom.doomStartBtn) dom.doomStartBtn.addEventListener("click", handleDoomStartBattle);
    if (dom.doomClose) dom.doomClose.addEventListener("click", closeModal);
    if (dom.doomDone) dom.doomDone.addEventListener("click", closeModal);
    if (dom.doomHeroBtn) dom.doomHeroBtn.addEventListener("click", handleDoomHeroAttack);
    if (dom.doomSnapBtn) dom.doomSnapBtn.addEventListener("click", handleDoomIronManSnap);
    if (dom.doomCanvas) {
      dom.doomCanvas.addEventListener("pointerdown", handleDoomCanvasPointerDown, { passive: false });
      dom.doomCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
    }
    if (dom.doomBeamBtn) {
      dom.doomBeamBtn.addEventListener("pointerdown", handleDoomBeamBtnPointerDown, { passive: false });
      dom.doomBeamBtn.addEventListener("click", handleDoomBeamBtnFallbackClick);
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.modal.hidden) {
        closeModal();
        return;
      }
      if (!dom.modal.hidden && dom.modal.dataset.mode === "doom") {
        if (doomBattleState === "phase2" && (event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          handleDoomBeamPush(event);
          return;
        }
      }
      if (!dom.modal.hidden && dom.modal.dataset.mode === "thor" && thorGameState === "playing") {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          handleThorChargeTap(event);
          return;
        }
      }
      if (!dom.modal.hidden && dom.modal.dataset.mode === "antman" && antmanGameState === "playing") {
        if (event.key === "ArrowDown" && !event.repeat) {
          event.preventDefault();
          antmanHeldMode = "shrink";
          setAntmanSizeMode("shrink", true);
          return;
        }
        if (event.key === "ArrowUp" && !event.repeat) {
          event.preventDefault();
          antmanHeldMode = "grow";
          setAntmanSizeMode("grow", true);
          return;
        }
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
      if (event.key === "ArrowDown") {
        handleAntmanControlUp("shrink");
      } else if (event.key === "ArrowUp") {
        handleAntmanControlUp("grow");
      }
    });
  }

  /* ============================================================
     CAJITA MUSICAL NAVIDEÑA SUAVE (ORIGINAL PRE-DOOM — WEB AUDIO API)
     ============================================================ */
  const soundEngine = (() => {
    let audioCtx = null;
    let isPlaying = false;
    let stepTimer = null;
    let noteIndex = 0;

    // Melodía suave estilo cajita musical invernal (Hz) restaurada del calendario original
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

    function syncButtonUI(active) {
      if (!dom.soundToggle) return;
      dom.soundToggle.classList.toggle("is-playing", active);
      dom.soundToggle.setAttribute("aria-pressed", active ? "true" : "false");
      dom.soundToggle.setAttribute(
        "aria-label",
        active ? "Silenciar sonido navideño" : "Activar sonido navideño"
      );
    }

    function toggle() {
      if (isPlaying) {
        isPlaying = false;
        if (stepTimer !== null) {
          window.clearTimeout(stepTimer);
          stepTimer = null;
        }
        if (dom.bgMusic && typeof dom.bgMusic.pause === "function") {
          dom.bgMusic.pause();
        }
        return false;
      }

      const ctx = ensureContext();
      if (!ctx) return false;

      isPlaying = true;
      tickMelody();
      return true;
    }

    function switchBgTrack() {
      // Mantenida por compatibilidad con vistas archivadas; la música navideña usa la cajita musical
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
      if (dom.bgMusic && typeof dom.bgMusic.pause === "function") {
        dom.bgMusic.pause();
      }
      syncButtonUI(false);
    }

    function playShutterClick() {
      if (!isPlaying) return;
      playBell(1320, 0.06, 0.036);
      window.setTimeout(() => playBell(980, 0.09, 0.03), 45);
    }

    // Sonido sutil de carga eléctrica del Reactor Arc (Web Audio API sin archivos externos)
    function playReactorCoilCharge(step = 1) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = 260 + Math.min(10, Math.max(1, step)) * 54;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + 0.16);

      sub.type = "sine";
      sub.frequency.setValueAtTime(baseFreq * 0.5, now);
      sub.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.16);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      sub.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.25);
      sub.stop(now + 0.25);
    }

    // Encendido futurista completo del núcleo del Reactor Arc (Web Audio API)
    function playReactorPowerUp() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = "sawtooth";
      sweep.frequency.setValueAtTime(110, now);
      sweep.frequency.exponentialRampToValueAtTime(660, now + 0.52);

      sweepGain.gain.setValueAtTime(0.0001, now);
      sweepGain.gain.exponentialRampToValueAtTime(0.042, now + 0.12);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

      sweep.connect(sweepGain);
      sweepGain.connect(ctx.destination);
      sweep.start(now);
      sweep.stop(now + 0.72);

      playBell(523.25, 0.9, 0.04);
      window.setTimeout(() => playBell(659.25, 1.0, 0.042), 110);
      window.setTimeout(() => playBell(1046.5, 1.25, 0.048), 220);
    }

    // Sonido mágico sutil al intercambiar ilusiones de Loki (Web Audio API)
    function playLokiSwap() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    // Acierto de ronda contra las ilusiones de Loki (Web Audio API)
    function playLokiSuccess() {
      playBell(587.33, 0.45, 0.042);
      window.setTimeout(() => playBell(880, 0.72, 0.046), 85);
    }

    // Ilusión fallida: tono travieso descendente (Web Audio API)
    function playLokiIllusion() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(195, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    }

    // Fanfarria mágica asgardiana al reclutar a Loki (Web Audio API)
    function playLokiVictory() {
      playBell(523.25, 0.85, 0.042);
      window.setTimeout(() => playBell(659.25, 0.9, 0.044), 100);
      window.setTimeout(() => playBell(783.99, 1.0, 0.046), 200);
      window.setTimeout(() => playBell(1046.5, 1.35, 0.05), 310);
    }

    // Pulso de energía de Magia del Caos de Wanda (Web Audio API)
    function playWandaChannelPulse(era = 1, pct = 0) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = 210 + (era - 1) * 95 + (Math.min(100, Math.max(0, pct)) / 100) * 140;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, now + 0.14);

      harm.type = "triangle";
      harm.frequency.setValueAtTime(baseFreq * 1.5, now);
      harm.frequency.exponentialRampToValueAtTime(baseFreq * 2.0, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.038, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

      osc.connect(gain);
      harm.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harm.start(now);
      osc.stop(now + 0.19);
      harm.stop(now + 0.19);
    }

    // Cambio de era / destello del Hex (Web Audio API)
    function playWandaEraShift() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.34);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);

      playBell(659.25, 0.55, 0.04);
    }

    // Explosión carmesí triunfal al reclutar a la Bruja Escarlata (Web Audio API)
    function playWandaVictory() {
      playWandaEraShift();
      window.setTimeout(() => playBell(523.25, 0.9, 0.044), 90);
      window.setTimeout(() => playBell(659.25, 0.95, 0.046), 190);
      window.setTimeout(() => playBell(783.99, 1.1, 0.048), 290);
      window.setTimeout(() => playBell(1046.5, 1.4, 0.052), 400);
    }

    // Sonido Pym al encogerse a modo Hormiga (barrido ascendente agudo)
    function playAntmanShrink() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    // Sonido Pym al agrandarse a Giant-Man (barrido grave potente)
    function playAntmanGrow() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.18);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    }

    // Impacto al destrozar un muro blindado del Firewall como Giant-Man
    function playAntmanSmash() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);

      sub.type = "square";
      sub.frequency.setValueAtTime(95, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.2);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      osc.connect(gain);
      sub.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.28);
      sub.stop(now + 0.28);

      playBell(659.25, 0.3, 0.036);
    }

    // Acierto limpio al pasar por debajo de un láser en modo Hormiga
    function playAntmanPass() {
      playBell(783.99, 0.28, 0.036);
      window.setTimeout(() => playBell(1046.5, 0.34, 0.036), 65);
    }

    // Daño al chocar con tamaño incorrecto
    function playAntmanHit() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.052, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    // Fanfarria cuántica al reclutar a Ant-Man
    function playAntmanVictory() {
      playAntmanShrink();
      window.setTimeout(() => playBell(523.25, 0.75, 0.044), 100);
      window.setTimeout(() => playBell(659.25, 0.85, 0.046), 195);
      window.setTimeout(() => playBell(783.99, 1.0, 0.048), 290);
      window.setTimeout(() => playBell(1046.5, 1.35, 0.052), 395);
    }

    // Disparo "thwip" de telaraña de Spider-Man (Web Audio API sin archivos externos)
    function playSpideyThwip() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    // Impacto / explosión de drone de Doom + campanita ascendente por combo
    function playSpideyDronePop(combo = 1) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.046, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      const pitch = Math.min(1320, 560 + Math.max(0, combo - 1) * 58);
      playBell(pitch, 0.28, 0.036);
    }

    // Láser enemigo de Doctor Doom al recibir impacto
    function playSpideyLaserHit() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(86, now + 0.25);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.056, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    }

    // Fanfarria heroica al reclutar a Spider-Man y salvar Nueva York
    function playSpideyVictory() {
      playSpideyThwip();
      window.setTimeout(() => playBell(523.25, 0.78, 0.044), 95);
      window.setTimeout(() => playBell(659.25, 0.88, 0.046), 190);
      window.setTimeout(() => playBell(783.99, 1.0, 0.048), 285);
      window.setTimeout(() => playBell(1046.5, 1.38, 0.054), 390);
    }

    // Chispa eléctrica ascendente al cargar el Mjolnir (Web Audio API)
    function playThorSpark(chargePct = 0) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = 320 + (Math.min(100, Math.max(0, chargePct)) / 100) * 620;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.07);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    // Trueno asgardiano e impacto masivo de rayo sobre el escudo de Latveria (Web Audio API)
    function playThorThunderStrike(strikeNum = 1) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const crack = ctx.createOscillator();
      const rumble = ctx.createOscillator();
      const gain = ctx.createGain();

      crack.type = "sawtooth";
      crack.frequency.setValueAtTime(980 + strikeNum * 140, now);
      crack.frequency.exponentialRampToValueAtTime(110, now + 0.24);

      rumble.type = "triangle";
      rumble.frequency.setValueAtTime(125, now);
      rumble.frequency.exponentialRampToValueAtTime(42, now + 0.48);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.068, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      crack.connect(gain);
      rumble.connect(gain);
      gain.connect(ctx.destination);
      crack.start(now);
      rumble.start(now);
      crack.stop(now + 0.54);
      rumble.stop(now + 0.54);

      playBell(587.33 + strikeNum * 95, 0.55, 0.038);
    }

    // Trueno final + acorde asgardiano al destrozar el escudo de Doctor Doom
    function playThorVictory() {
      playThorThunderStrike(3);
      window.setTimeout(() => playBell(523.25, 0.85, 0.045), 110);
      window.setTimeout(() => playBell(659.25, 0.95, 0.046), 210);
      window.setTimeout(() => playBell(783.99, 1.1, 0.048), 310);
      window.setTimeout(() => playBell(1046.5, 1.45, 0.056), 420);
    }

    // Portal dorado Avengers al reunir al equipo contra Doctor Doom
    function playDoomPortalAssemble() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.42);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);

      playBell(523.25, 0.6, 0.04);
      window.setTimeout(() => playBell(783.99, 0.72, 0.044), 100);
    }

    // Destrucción de orbe verde de Doctor Doom
    function playDoomOrbPop() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    // Impacto de Doctor Doom (orbe perdido, trampa roja o contraataque en Fase 2)
    function playDoomDamageHit() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    // Pulso de empuje del Unibeam de Iron Man en el choque de rayos
    function playDoomBeamPush(pos = 0.5) {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freq = 280 + Math.min(1, Math.max(0, pos)) * 540;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, now + 0.08);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    // Chasquido "Y yo... soy Iron Man" + fanfarria épica de victoria total
    function playDoomSnapVictory() {
      const ctx = ensureContext();
      if (ctx) {
        const now = ctx.currentTime;
        const snap = ctx.createOscillator();
        const boom = ctx.createOscillator();
        const gain = ctx.createGain();

        snap.type = "triangle";
        snap.frequency.setValueAtTime(2200, now);
        snap.frequency.exponentialRampToValueAtTime(260, now + 0.08);

        boom.type = "sine";
        boom.frequency.setValueAtTime(140, now);
        boom.frequency.exponentialRampToValueAtTime(38, now + 0.62);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.075, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

        snap.connect(gain);
        boom.connect(gain);
        gain.connect(ctx.destination);
        snap.start(now);
        boom.start(now);
        snap.stop(now + 0.68);
        boom.stop(now + 0.68);
      }

      window.setTimeout(() => playBell(523.25, 0.9, 0.046), 110);
      window.setTimeout(() => playBell(659.25, 1.0, 0.048), 220);
      window.setTimeout(() => playBell(783.99, 1.15, 0.05), 330);
      window.setTimeout(() => playBell(1046.5, 1.55, 0.058), 450);
    }

    function start() {
      if (isPlaying) return true;
      const active = toggle();
      syncButtonUI(active);
      return active;
    }

    return {
      start,
      toggle,
      stop,
      isActive: () => isPlaying,
      switchBgTrack,
      playOpenChime,
      playLockedTap,
      playShutterClick,
      playReactorCoilCharge,
      playReactorPowerUp,
      playLokiSwap,
      playLokiSuccess,
      playLokiIllusion,
      playLokiVictory,
      playWandaChannelPulse,
      playWandaEraShift,
      playWandaVictory,
      playAntmanShrink,
      playAntmanGrow,
      playAntmanSmash,
      playAntmanPass,
      playAntmanHit,
      playAntmanVictory,
      playSpideyThwip,
      playSpideyDronePop,
      playSpideyLaserHit,
      playSpideyVictory,
      playThorSpark,
      playThorThunderStrike,
      playThorVictory,
      playDoomPortalAssemble,
      playDoomOrbPop,
      playDoomDamageHit,
      playDoomBeamPush,
      playDoomSnapVictory
    };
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
     FONDO ANIMADO "NAVIDAD CLÁSICA": NIEVE CAYENDO Y DESTELLOS DORADOS
     ============================================================ */
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = ["#FFFDF5", "#FEF3C7", "#FBBF24", "#FDE68A"];
    const driftColors = ["#FFFFFF", "#FFFDF5", "#FEF3C7", "#FDE68A"];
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
        const isCream = Math.random() < 0.52;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isCream ? 0.7 + Math.random() * 1.0 : 0.8 + Math.random() * 1.1,
          baseAlpha: isCream ? 0.24 + Math.random() * 0.36 : 0.26 + Math.random() * 0.36,
          twinkleSpeed: 0.45 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          color: isCream
            ? palette[Math.random() < 0.6 ? 0 : 1]
            : palette[Math.random() < 0.6 ? 2 : 3]
        };
      });

      // Copos de nieve suaves cayendo en el fondo navideño
      const driftCount = Math.max(26, Math.min(48, Math.floor(width / 22)));
      drifters = Array.from({ length: driftCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.2 + Math.random() * 2.1,
        speedY: 0.42 + Math.random() * 0.78,
        swayAmp: 0.28 + Math.random() * 0.48,
        swaySpeed: 0.45 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.26 + Math.random() * 0.44,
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
     PANTALLA INICIAL FESTIVA: LÍNEA TEMPORAL RESTAURADA (SOLO PARA LA SESIÓN ACTUAL)
     ============================================================ */
  function initGiftIntro() {
    const overlay = dom.giftIntro;
    if (!overlay) return;

    document.documentElement.classList.remove("skip-intro");
    document.body.classList.add("intro-open");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isOpening = false;

    function handleXmasOpen() {
      if (isOpening) return;
      isOpening = true;

      soundEngine.start();
      soundEngine.playOpenChime();
      triggerVibrate([24, 22, 48]);

      if (dom.xmasActivateBtn) {
        dom.xmasActivateBtn.disabled = true;
      }
      if (dom.xmasActivateLabel) {
        dom.xmasActivateLabel.textContent = "✨ ¡FELIZ NAVIDAD!";
      }

      overlay.classList.add("is-opening");

      const finishDelay = prefersReducedMotion ? 30 : 560;
      window.setTimeout(() => {
        document.body.classList.remove("intro-open");
        overlay.remove();
        starfieldController.sync();
      }, finishDelay);
    }

    if (dom.xmasActivateBtn) {
      dom.xmasActivateBtn.addEventListener("click", handleXmasOpen);
      window.requestAnimationFrame(() => {
        if (!overlay.removed && dom.xmasActivateBtn) {
          dom.xmasActivateBtn.focus();
        }
      });
    } else {
      overlay.addEventListener("click", handleXmasOpen);
    }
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
