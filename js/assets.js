(function (global) {
  'use strict';

  const Assets = {};

  /* --- ICÔNES UI (SVG propres type Lucide) --- */
  const icon = (paths, vb = '0 0 24 24') =>
    `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  Assets.UI_ICONS = {
    layout: icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>'),
    shapes: icon('<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>'),
    text: icon('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'),
    crown: icon('<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>'),
    upload: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
    brush: icon('<path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>'),
    palette: icon('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>'),
    layers: icon('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
    apps: icon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'),
    undo: icon('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>'),
    redo: icon('<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>'),
    cloudCheck: icon('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="m9 14 2 2 4-4"/>'),
    resize: icon('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    moon: icon('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
    sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2M20 12h2m-17.07 7.07 1.41-1.41m11.32-11.32 1.41-1.41"/>'),
    help: icon('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>'),
    history: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>'),
    play: icon('<polygon points="6 3 20 12 6 21 6 3"/>'),
    download: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
    chevronLeft: icon('<path d="m15 18-6-6 6-6"/>'),
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
    minus: icon('<path d="M5 12h14"/>'),
    copy: icon('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
    trash: icon('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    lock: icon('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    unlock: icon('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'),
    eye: icon('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: icon('<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>'),
    arrowUp: icon('<path d="m18 15-6-6-6 6"/>'),
    arrowDown: icon('<path d="m6 9 6 6 6-6"/>'),
    note: icon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'),
    ruler: icon('<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>'),
    grid: icon('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
    margins: icon('<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="7" y="7" width="10" height="10" stroke-dasharray="2 2"/>'),
    gridView: icon('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'),
    expand: icon('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
    close: icon('<path d="M18 6 6 18M6 6l12 12"/>'),
    search: icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    rotate: icon('<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'),
    alignLeft: icon('<path d="M21 6H3M15 12H3M17 18H3"/>'),
    alignCenter: icon('<path d="M21 6H3M17 12H7M19 18H5"/>'),
    alignRight: icon('<path d="M21 6H3M21 12H9M21 18H7"/>'),
    alignJustify: icon('<path d="M21 6H3M21 12H3M21 18H3"/>'),
    bold: icon('<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>'),
    italic: icon('<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>'),
    underline: icon('<path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16"/>'),
    strike: icon('<path d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16"/>'),
    list: icon('<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>'),
    spacing: icon('<path d="M21 10H3M21 6H3M21 14H3M21 18H3"/>'),
    sparkles: icon('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>'),
    flipH: icon('<path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M12 20v2M12 14v2M12 8v2M12 2v2"/>'),
    flipV: icon('<path d="M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3M4 12H2M10 12H8M16 12h-2M22 12h-2"/>'),
    opacity: icon('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'),
    crop: icon('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>'),
    sliders: icon('<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>'),
    position: icon('<rect width="8" height="8" x="3" y="3" rx="1"/><rect width="8" height="8" x="13" y="13" rx="1"/><path d="M14 7h7M14 4h4M3 17h7M3 20h4"/>'),
    paintRoller: icon('<rect width="16" height="6" x="2" y="2" rx="2"/><path d="M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 16h4v6H8z"/>'),
    group: icon('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="18" height="18" x="3" y="3" rx="2" stroke-dasharray="3 3" opacity="0.5"/>'),
    more: icon('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'),
    folder: icon('<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>'),
    save: icon('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'),
    filePlus: icon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15h6"/>'),
    image: icon('<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
    pen: icon('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>'),
    eraser: icon('<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21M22 21H7M5 11l9 9"/>'),
    highlighter: icon('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
    marker: icon('<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    check: icon('<path d="M20 6 9 17l-5-5"/>'),
    zap: icon('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
    table: icon('<path d="M12 3v18M3 9h18M3 15h18M3 3h18v18H3z"/>'),
    chart: icon('<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>'),
    qr: icon('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3M21 21v.01M12 7v3a2 2 0 0 1-2 2H7M3 12h.01M12 3h.01M12 16v.01M16 12h1M21 12v.01M12 21v-1"/>'),
    animate: icon('<path d="M5 3l14 9-14 9V3z"/>'),
    chevronRight: icon('<path d="m9 18 6-6-6-6"/>'),
    home: icon('<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>')
  };

  /* --- POLICES DISPONIBLES --- */
  Assets.FONTS = [
    { name: 'Inter', family: "'Inter', 'Segoe UI', Arial, sans-serif", cat: 'Sans' },
    { name: 'Montserrat', family: "'Montserrat', 'Segoe UI', Arial, sans-serif", cat: 'Sans' },
    { name: 'Poppins', family: "'Poppins', 'Trebuchet MS', Arial, sans-serif", cat: 'Sans' },
    { name: 'DM Sans', family: "'DM Sans', 'Segoe UI', sans-serif", cat: 'Sans' },
    { name: 'Syne', family: "'Syne', 'Arial Black', sans-serif", cat: 'Display' },
    { name: 'Oswald', family: "'Oswald', 'Arial Narrow', Impact, sans-serif", cat: 'Display' },
    { name: 'Bebas Neue', family: "'Bebas Neue', 'Impact', 'Arial Narrow', sans-serif", cat: 'Display' },
    { name: 'Righteous', family: "'Righteous', 'Trebuchet MS', sans-serif", cat: 'Display' },
    { name: 'Playfair Display', family: "'Playfair Display', Georgia, 'Times New Roman', serif", cat: 'Serif' },
    { name: 'Lora', family: "'Lora', Georgia, Palatino, serif", cat: 'Serif' },
    { name: 'Caveat', family: "'Caveat', 'Brush Script MT', 'Segoe Script', cursive", cat: 'Manuscrite' },
    { name: 'JetBrains Mono', family: "'JetBrains Mono', Consolas, 'Courier New', monospace", cat: 'Mono' }
  ];

  Assets.getFontFamily = function (name) {
    const f = Assets.FONTS.find((x) => x.name === name);
    return f ? f.family : `'${name}', 'Inter', sans-serif`;
  };

  /* --- FORMATS PRÉDÉFINIS --- */
  Assets.FORMATS = [
    { id: 'poster-a4', name: 'Affiche A4', cat: 'Impression', w: 794, h: 1123, desc: '210 × 297 mm' },
    { id: 'poster-a3', name: 'Affiche A3', cat: 'Impression', w: 1123, h: 1587, desc: '297 × 420 mm' },
    { id: 'poster-std', name: 'Affiche Studio', cat: 'Affiches', w: 800, h: 1120, desc: '800 × 1120 px' },
    { id: 'poster-land', name: 'Affiche Paysage', cat: 'Affiches', w: 1120, h: 800, desc: '1120 × 800 px' },
    { id: 'flyer-a5', name: 'Flyer A5', cat: 'Impression', w: 559, h: 794, desc: '148 × 210 mm' },
    { id: 'ig-post', name: 'Post Instagram', cat: 'Réseaux', w: 1080, h: 1080, desc: '1080 × 1080 px' },
    { id: 'ig-story', name: 'Story / Reel', cat: 'Réseaux', w: 1080, h: 1920, desc: '1080 × 1920 px' },
    { id: 'yt-thumb', name: 'Miniature YouTube', cat: 'Réseaux', w: 1280, h: 720, desc: '1280 × 720 px' },
    { id: 'fb-cover', name: 'Bannière Facebook', cat: 'Réseaux', w: 1200, h: 630, desc: '1200 × 630 px' },
    { id: 'pres-16-9', name: 'Présentation 16:9', cat: 'Présentation', w: 1280, h: 720, desc: '1280 × 720 px' },
    { id: 'linkedin', name: 'Bannière LinkedIn', cat: 'Réseaux', w: 1584, h: 396, desc: '1584 × 396 px' },
    { id: 'card', name: 'Carte de visite', cat: 'Impression', w: 640, h: 380, desc: '85 × 55 mm' }
  ];

  /* --- PALETTES DE COULEURS --- */
  Assets.QUICK_COLORS = [
    '#000000', '#1e293b', '#475569', '#94a3b8', '#cbd5e1', '#f1f5f9', '#ffffff',
    '#dc2626', '#ea580c', '#f59e0b', '#eab308', '#84cc16', '#10b981', '#06b6d4',
    '#0ea5e9', '#2563eb', '#4f46e5', '#7c3aed', '#a855f7', '#d946ef', '#ec4899',
    '#fef2f2', '#fff7ed', '#fefce8', '#ecfdf5', '#eff6ff', '#f5f3ff', '#fdf2f8'
  ];

  Assets.PALETTES = [
    { name: 'Minuit & Or', bg: '#0f172a', primary: '#f59e0b', secondary: '#e2e8f0', accent: '#38bdf8', text: '#f8fafc' },
    { name: 'Canva Vibrant', bg: '#f8fafc', primary: '#7c3aed', secondary: '#06b6d4', accent: '#ec4899', text: '#0f172a' },
    { name: 'Terracotta', bg: '#fbf3e8', primary: '#c2410c', secondary: '#78350f', accent: '#d97706', text: '#29170f' },
    { name: 'Été Corail', bg: '#fff5f2', primary: '#ff5a5f', secondary: '#00a699', accent: '#fcbf49', text: '#1f2937' },
    { name: 'Bauhaus', bg: '#f4f0e8', primary: '#e63946', secondary: '#1d3557', accent: '#f4a261', text: '#111827' },
    { name: 'Botanique', bg: '#eef5ef', primary: '#1b4332', secondary: '#40916c', accent: '#d4a373', text: '#142b21' },
    { name: 'Néon Cyber', bg: '#09071a', primary: '#00f5d4', secondary: '#ff007f', accent: '#fee440', text: '#ffffff' },
    { name: 'Lavande Doux', bg: '#f5f0ff', primary: '#6d28d9', secondary: '#a78bfa', accent: '#f472b6', text: '#2e1065' },
    { name: 'Café Crème', bg: '#f5ebe0', primary: '#4a2c2a', secondary: '#8c5e3c', accent: '#d5bdaf', text: '#2b1917' },
    { name: 'Océan Profond', bg: '#022c43', primary: '#ffd700', secondary: '#115173', accent: '#00b4d8', text: '#f0f9ff' },
    { name: 'Monochrome', bg: '#f4f4f5', primary: '#18181b', secondary: '#52525b', accent: '#a1a1aa', text: '#09090b' },
    { name: 'Sunset Pop', bg: '#2b0f3a', primary: '#ff6b6b', secondary: '#ffd93d', accent: '#c084fc', text: '#fff7ed' }
  ];

  /* --- DÉGRADÉS PRÉDÉFINIS --- */
  Assets.GRADIENTS = [
    { name: 'Aurore', kind: 'linear', angle: 135, stops: [{ color: '#00c4cc', pos: 0 }, { color: '#7d2ae8', pos: 100 }] },
    { name: 'Soleil', kind: 'linear', angle: 135, stops: [{ color: '#ff512f', pos: 0 }, { color: '#f09819', pos: 100 }] },
    { name: 'Corail', kind: 'linear', angle: 120, stops: [{ color: '#ff758c', pos: 0 }, { color: '#ff7eb3', pos: 100 }] },
    { name: 'Lagune', kind: 'linear', angle: 135, stops: [{ color: '#0284c7', pos: 0 }, { color: '#2dd4bf', pos: 100 }] },
    { name: 'Forêt', kind: 'linear', angle: 135, stops: [{ color: '#11998e', pos: 0 }, { color: '#38ef7d', pos: 100 }] },
    { name: 'Nuit', kind: 'linear', angle: 160, stops: [{ color: '#0f172a', pos: 0 }, { color: '#312e81', pos: 100 }] },
    { name: 'Or', kind: 'linear', angle: 135, stops: [{ color: '#d97706', pos: 0 }, { color: '#fde047', pos: 100 }] },
    { name: 'Cyber', kind: 'linear', angle: 135, stops: [{ color: '#ec4899', pos: 0 }, { color: '#8b5cf6', pos: 50 }, { color: '#06b6d4', pos: 100 }] },
    { name: 'Pastel', kind: 'linear', angle: 135, stops: [{ color: '#e0c3fc', pos: 0 }, { color: '#8ec5fc', pos: 100 }] },
    { name: 'Pêche', kind: 'linear', angle: 135, stops: [{ color: '#ffecd2', pos: 0 }, { color: '#fcb69f', pos: 100 }] },
    { name: 'Bourgogne', kind: 'linear', angle: 145, stops: [{ color: '#450a0a', pos: 0 }, { color: '#991b1b', pos: 100 }] },
    { name: 'Radar', kind: 'radial', angle: 0, stops: [{ color: '#7c3aed', pos: 0 }, { color: '#0f172a', pos: 100 }] }
  ];

  /* --- PRÉRÉGLAGES DE FILTRES PHOTO --- */
  Assets.FILTER_PRESETS = [
    { id: 'none', name: 'Original', filters: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, hue: 0, blur: 0, invert: 0 } },
    { id: 'vivid', name: 'Vivant', filters: { brightness: 108, contrast: 118, saturate: 145, grayscale: 0, sepia: 0, hue: 0, blur: 0, invert: 0 } },
    { id: 'cinema', name: 'Cinéma', filters: { brightness: 94, contrast: 128, saturate: 82, grayscale: 0, sepia: 12, hue: -8, blur: 0, invert: 0 } },
    { id: 'vintage', name: 'Vintage', filters: { brightness: 104, contrast: 92, saturate: 75, grayscale: 0, sepia: 42, hue: 0, blur: 0, invert: 0 } },
    { id: 'bw', name: 'Noir & Blanc', filters: { brightness: 104, contrast: 122, saturate: 0, grayscale: 100, sepia: 0, hue: 0, blur: 0, invert: 0 } },
    { id: 'pastel', name: 'Pastel', filters: { brightness: 116, contrast: 86, saturate: 90, grayscale: 0, sepia: 10, hue: 0, blur: 0, invert: 0 } },
    { id: 'warm', name: 'Chaud', filters: { brightness: 106, contrast: 106, saturate: 118, grayscale: 0, sepia: 25, hue: -10, blur: 0, invert: 0 } },
    { id: 'cool', name: 'Froid', filters: { brightness: 104, contrast: 108, saturate: 95, grayscale: 0, sepia: 0, hue: 185, blur: 0, invert: 0 } },
    { id: 'drama', name: 'Dramatique', filters: { brightness: 88, contrast: 148, saturate: 70, grayscale: 20, sepia: 0, hue: 0, blur: 0, invert: 0 } }
  ];

  /* --- ANIMATIONS --- */
  Assets.ANIMATIONS = [
    { id: 'none', name: 'Aucune' },
    { id: 'fade', name: 'Fondu' },
    { id: 'rise', name: 'Ascension' },
    { id: 'pan', name: 'Glissement' },
    { id: 'pop', name: 'Apparition' },
    { id: 'bounce', name: 'Rebond' },
    { id: 'spin', name: 'Rotation' },
    { id: 'tumble', name: 'Culbute' },
    { id: 'blur', name: 'Flou net' },
    { id: 'pulse', name: 'Pulsation' },
    { id: 'float', name: 'Flottement' }
  ];

  /* --- FORMES VECTORIELLES --- */
  Assets.SHAPES = [
    { id: 'rect', name: 'Rectangle', w: 180, h: 120 },
    { id: 'rounded', name: 'Arrondi', w: 180, h: 120 },
    { id: 'circle', name: 'Cercle', w: 150, h: 150 },
    { id: 'ellipse', name: 'Ovale', w: 200, h: 120 },
    { id: 'triangle', name: 'Triangle', w: 160, h: 140 },
    { id: 'diamond', name: 'Losange', w: 140, h: 140 },
    { id: 'pentagon', name: 'Pentagone', w: 150, h: 150 },
    { id: 'hexagon', name: 'Hexagone', w: 150, h: 150 },
    { id: 'octagon', name: 'Octogone', w: 150, h: 150 },
    { id: 'star5', name: 'Étoile 5', w: 150, h: 150 },
    { id: 'star6', name: 'Étoile 6', w: 150, h: 150 },
    { id: 'burst', name: 'Éclat', w: 155, h: 155 },
    { id: 'heart', name: 'Cœur', w: 150, h: 140 },
    { id: 'arrowRight', name: 'Flèche', w: 180, h: 100 },
    { id: 'doubleArrow', name: 'Double flèche', w: 200, h: 90 },
    { id: 'bubble', name: 'Bulle', w: 180, h: 140 },
    { id: 'cloud', name: 'Nuage', w: 190, h: 130 },
    { id: 'bolt', name: 'Éclair', w: 120, h: 160 },
    { id: 'arch', name: 'Arche', w: 150, h: 200 },
    { id: 'semicircle', name: 'Demi-cercle', w: 180, h: 100 },
    { id: 'ribbon', name: 'Ruban', w: 220, h: 80 },
    { id: 'ring', name: 'Anneau', w: 150, h: 150 },
    { id: 'line', name: 'Ligne', w: 260, h: 24 },
    { id: 'arrowLine', name: 'Ligne flèche', w: 260, h: 32 }
  ];

  /* --- MASQUES DE CADRES --- */
  Assets.FRAMES = [
    { id: 'rect', name: 'Rectangle', clip: 'none' },
    { id: 'rounded', name: 'Arrondi', clip: 'inset(0 round 18%)' },
    { id: 'circle', name: 'Cercle', clip: 'circle(50% at 50% 50%)' },
    { id: 'arch', name: 'Arche', clip: 'polygon(0% 100%, 0% 35%, 2% 24%, 7% 15%, 15% 8%, 26% 3%, 38% 0%, 50% 0%, 62% 0%, 74% 3%, 85% 8%, 93% 15%, 98% 24%, 100% 35%, 100% 100%)' },
    { id: 'hexagon', name: 'Hexagone', clip: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)' },
    { id: 'diamond', name: 'Losange', clip: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
    { id: 'star', name: 'Étoile', clip: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' },
    { id: 'polaroid', name: 'Polaroid', clip: 'none', style: 'polaroid' }
  ];

  /* --- GRAPHISMES / AUTOCOLLANTS VECTORIELS --- */
  const stk = (id, name, tags, svg, fill = null) => ({ id, name, tags, svg, defaultColor: fill });

  Assets.STICKERS = [
    stk('sun', 'Soleil', 'soleil ete chaleureux nature',
      '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="28" fill="#fbbf24"/><g stroke="#f59e0b" stroke-width="6" stroke-linecap="round"><path d="M60 10v14M60 96v14M10 60h14M96 60h14M25 25l10 10M85 85l10 10M95 25L85 35M35 85L25 95"/></g></svg>'),
    stk('moon', 'Croissant Lune', 'lune nuit etoile jazz',
      '<svg viewBox="0 0 120 120"><path d="M78 16a46 46 0 1 0 28 74 36 36 0 1 1-28-74z" fill="#fde047"/><circle cx="88" cy="36" r="4" fill="#fef08a"/><path d="M98 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fde047"/></svg>'),
    stk('vinyl', 'Vinyle', 'musique concert jazz disque',
      '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#18181b"/><circle cx="60" cy="60" r="46" fill="none" stroke="#3f3f46" stroke-width="1.5"/><circle cx="60" cy="60" r="38" fill="none" stroke="#27272a" stroke-width="1.5"/><circle cx="60" cy="60" r="30" fill="none" stroke="#3f3f46" stroke-width="1.5"/><circle cx="60" cy="60" r="20" fill="#f59e0b"/><circle cx="60" cy="60" r="5" fill="#18181b"/></svg>'),
    stk('sax', 'Note Musique', 'musique note concert son',
      '<svg viewBox="0 0 120 120"><path d="M44 82V28l54-12v56" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 44l54-12" stroke="#fbbf24" stroke-width="7"/><ellipse cx="32" cy="86" rx="16" ry="12" transform="rotate(-18 32 86)" fill="#f59e0b"/><ellipse cx="86" cy="74" rx="16" ry="12" transform="rotate(-18 86 74)" fill="#f59e0b"/></svg>'),
    stk('coffee', 'Tasse Café', 'cafe boisson brunch artisan',
      '<svg viewBox="0 0 120 120"><path d="M38 26c0-8 10-8 10-16M58 26c0-8 10-8 10-16M78 26c0-8 10-8 10-16" fill="none" stroke="#a16207" stroke-width="4" stroke-linecap="round"/><path d="M22 44h66v28a30 30 0 0 1-30 30h-6a30 30 0 0 1-30-30V44z" fill="#7c2d12"/><path d="M88 52h10a12 12 0 0 1 0 24H86" fill="none" stroke="#7c2d12" stroke-width="8"/><ellipse cx="55" cy="44" rx="33" ry="6" fill="#d6b49c"/><ellipse cx="55" cy="44" rx="26" ry="3.5" fill="#4a2c2a"/></svg>'),
    stk('leaf', 'Feuille', 'plante nature eco botanique',
      '<svg viewBox="0 0 120 120"><path d="M98 18C52 16 20 46 22 98c52 2 80-30 76-80z" fill="#16a34a"/><path d="M24 96L86 30" stroke="#dcfce7" stroke-width="3.5" stroke-linecap="round"/><path d="M44 76l26 0M56 62l22 0M44 76l0-22" stroke="#dcfce7" stroke-width="2.5" stroke-linecap="round"/></svg>'),
    stk('flower', 'Fleur', 'fleur ete printemps nature',
      '<svg viewBox="0 0 120 120"><g fill="#fb7185"><circle cx="60" cy="30" r="18"/><circle cx="88" cy="50" r="18"/><circle cx="78" cy="84" r="18"/><circle cx="42" cy="84" r="18"/><circle cx="32" cy="50" r="18"/></g><circle cx="60" cy="60" r="17" fill="#fbbf24"/></svg>'),
    stk('rocket', 'Fusée', 'tech lancement startup espace',
      '<svg viewBox="0 0 120 120"><path d="M60 10c18 16 26 38 24 62H36C34 48 42 26 60 10z" fill="#e2e8f0"/><path d="M60 10c10 9 16 20 20 32H40c4-12 10-23 20-32z" fill="#ef4444"/><path d="M36 58L18 78l18 4zM84 58l18 20-18 4z" fill="#7c3aed"/><circle cx="60" cy="54" r="10" fill="#38bdf8" stroke="#1e293b" stroke-width="3"/><path d="M48 76c0 16 12 32 12 32s12-16 12-32z" fill="#f59e0b"/><path d="M54 76c0 9 6 18 6 18s6-9 6-18z" fill="#fef08a"/></svg>'),
    stk('badge-new', 'Badge Nouveau', 'nouveau badge promo etiquette',
      '<svg viewBox="0 0 160 80"><rect x="4" y="8" width="152" height="64" rx="32" fill="#ef4444"/><text x="80" y="48" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="24" letter-spacing="2">NOUVEAU</text></svg>'),
    stk('badge-sale', 'Badge -50%', 'promo reduction solde vente',
      '<svg viewBox="0 0 130 130"><polygon points="65,4 79,19 99,14 104,34 123,41 118,61 128,79 113,93 114,113 94,115 84,129 65,121 46,129 36,115 16,113 17,93 2,79 12,61 7,41 26,34 31,14 51,19" fill="#e11d48"/><text x="65" y="74" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="36">-50%</text></svg>'),
    stk('stamp-quality', 'Sceau Qualité', 'qualite tampon label bio',
      '<svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="56" fill="none" stroke="#1e293b" stroke-width="5"/><circle cx="65" cy="65" r="46" fill="none" stroke="#1e293b" stroke-width="2" stroke-dasharray="4 4"/><text x="65" y="59" text-anchor="middle" fill="#1e293b" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="14" letter-spacing="2">QUALITÉ</text><text x="65" y="79" text-anchor="middle" fill="#f59e0b" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="16" letter-spacing="1">★ 100% ★</text></svg>'),
    stk('sparkle-pair', 'Étincelles', 'etoile briller magie luxe',
      '<svg viewBox="0 0 120 120"><path d="M52 14l9 28 28 9-28 9-9 28-9-28-28-9 28-9z" fill="#fbbf24"/><path d="M90 66l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#a855f7"/><circle cx="88" cy="26" r="6" fill="#06b6d4"/></svg>'),
    stk('waves', 'Vagues', 'mer vague ete abstrait',
      '<svg viewBox="0 0 160 80"><path d="M4 22q18-18 36 0t36 0 36 0 36 0" fill="none" stroke="#06b6d4" stroke-width="8" stroke-linecap="round"/><path d="M4 44q18-18 36 0t36 0 36 0 36 0" fill="none" stroke="#0284c7" stroke-width="8" stroke-linecap="round"/><path d="M4 66q18-18 36 0t36 0 36 0 36 0" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/></svg>'),
    stk('camera', 'Appareil Photo', 'photo cinema art souvenir',
      '<svg viewBox="0 0 120 120"><rect x="14" y="34" width="92" height="62" rx="12" fill="#1e293b"/><path d="M42 34l8-14h20l8 14z" fill="#1e293b"/><circle cx="60" cy="65" r="21" fill="#f8fafc"/><circle cx="60" cy="65" r="14" fill="#38bdf8"/><circle cx="55" cy="60" r="4" fill="#fff" opacity="0.8"/><circle cx="90" cy="48" r="4" fill="#ef4444"/></svg>'),
    stk('crown-gold', 'Couronne Or', 'luxe roi vip fete',
      '<svg viewBox="0 0 120 90"><path d="M12 72L6 24l30 22 24-32 24 32 30-22-6 48z" fill="#f59e0b" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="72" width="96" height="10" rx="4" fill="#d97706"/><circle cx="6" cy="22" r="5" fill="#fde047"/><circle cx="60" cy="12" r="6" fill="#fde047"/><circle cx="114" cy="22" r="5" fill="#fde047"/></svg>'),
    stk('heart-grad', 'Cœur Vibrant', 'amour saint valentin like',
      '<svg viewBox="0 0 120 110"><defs><linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><path d="M60 100C20 72 8 48 8 32c0-15 12-26 26-26 11 0 20 6 26 15 6-9 15-15 26-15 14 0 26 11 26 26 0 16-12 40-52 68z" fill="url(#hg1)"/></svg>'),
    stk('confetti', 'Confettis', 'fete anniversaire celebration',
      '<svg viewBox="0 0 120 120"><rect x="16" y="20" width="14" height="6" rx="2" transform="rotate(28 16 20)" fill="#ef4444"/><rect x="78" y="18" width="16" height="6" rx="2" transform="rotate(-35 78 18)" fill="#06b6d4"/><circle cx="48" cy="36" r="5" fill="#fbbf24"/><polygon points="24,80 34,64 44,80" fill="#a855f7"/><rect x="64" y="64" width="14" height="7" rx="2" transform="rotate(50 64 64)" fill="#10b981"/><circle cx="96" cy="54" r="6" fill="#ec4899"/><path d="M36 98q12-10 24 0t24 0" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="52" r="4" fill="#3b82f6"/></svg>'),
    stk('mountain', 'Montagne', 'voyage nature sport aventure',
      '<svg viewBox="0 0 140 100"><circle cx="106" cy="24" r="14" fill="#fbbf24"/><path d="M8 92L52 24l44 68z" fill="#334155"/><path d="M52 24l12 19-8 4-6-6-8 6z" fill="#f8fafc"/><path d="M56 92L92 38l40 54z" fill="#475569"/><path d="M92 38l10 15-8 3-4-4-7 4z" fill="#f8fafc"/></svg>'),
    stk('dots-grid', 'Trame Points', 'motif grille deco fond',
      '<svg viewBox="0 0 100 100" fill="#7c3aed">' +
      Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<circle cx="${10 + c * 20}" cy="${10 + r * 20}" r="4.5"/>`).join('')).join('') +
      '</svg>'),
    stk('burst-lines', 'Rayons Éclat', 'attention accent comic',
      '<svg viewBox="0 0 120 120" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"><path d="M60 8v22M60 90v22M8 60h22M90 60h22M23 23l16 16M81 81l16 16M97 23L81 39M39 81L23 97"/></svg>'),
    stk('mic', 'Micro Scène', 'podcast concert voix standup',
      '<svg viewBox="0 0 100 120"><rect x="34" y="12" width="32" height="54" rx="16" fill="#0f172a"/><path d="M34 28h32M34 40h32M34 52h32" stroke="#f59e0b" stroke-width="3"/><path d="M22 54a28 28 0 0 0 56 0" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/><path d="M50 82v24M32 106h36" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/></svg>'),
    stk('trophy', 'Trophée', 'sport prix gagnant concours',
      '<svg viewBox="0 0 120 120"><path d="M34 18h52v26a26 26 0 0 1-52 0z" fill="#f59e0b"/><path d="M34 28H20a14 14 0 0 0 14 22M86 28h14a14 14 0 0 1-14 22" fill="none" stroke="#d97706" stroke-width="6"/><rect x="52" y="68" width="16" height="22" fill="#d97706"/><rect x="34" y="90" width="52" height="14" rx="4" fill="#1e293b"/></svg>'),
    stk('check-circle', 'Validé', 'check ok certifie',
      '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#10b981"/><path d="M30 52l13 13 28-30" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
    stk('arrow-doodle', 'Flèche Main', 'fleche direction accent',
      '<svg viewBox="0 0 140 80"><path d="M12 58Q60 10 122 36" fill="none" stroke="#7c3aed" stroke-width="7" stroke-linecap="round"/><path d="M100 18l24 19-28 11" fill="none" stroke="#7c3aed" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>')
  ];

  /* --- ICÔNES VECTORIELLES MONOCHROMES POUR AFFICHES --- */
  const picIcon = (id, name, tags, paths) => ({
    id, name, tags,
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`
  });

  Assets.POSTER_ICONS = [
    picIcon('cal', 'Calendrier', 'date evenement', '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    picIcon('clock', 'Horloge', 'heure temps', '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    picIcon('pin', 'Lieu', 'adresse map', '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
    picIcon('phone', 'Téléphone', 'contact appel', '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'),
    picIcon('mail', 'E-mail', 'contact message', '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
    picIcon('globe', 'Web', 'site url', '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>'),
    picIcon('ticket', 'Billet', 'entree concert', '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>'),
    picIcon('wifi', 'Wi-Fi', 'internet', '<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>'),
    picIcon('ig', 'Social', 'instagram photo', '<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
    picIcon('music', 'Musique', 'son concert', '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    picIcon('star', 'Étoile', 'favori avis', '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
    picIcon('heart', 'Cœur', 'amour like', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
    picIcon('bag', 'Boutique', 'shopping vente', '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'),
    picIcon('gift', 'Cadeau', 'offre fete', '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
    picIcon('flame', 'Flamme', 'hot promo', '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    picIcon('bulb', 'Idée', 'atelier creation', '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>'),
    picIcon('award', 'Médaille', 'prix diplome', '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'),
    picIcon('user', 'Personne', 'profil invite', '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    picIcon('users', 'Équipe', 'groupe', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    picIcon('utensils', 'Resto', 'menu brunch', '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>')
  ];

  /* --- FONDS ARTISTIQUES (SVG offline, 0 erreur CORS) --- */
  function svgBgData(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  Assets.BACKGROUNDS = [
    {
      id: 'bg-aurora', name: 'Aurore',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="50%" stop-color="#312e81"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><radialGradient id="r1" cx="20%" cy="20%" r="55%"><stop offset="0%" stop-color="#00c4cc" stop-opacity="0.7"/><stop offset="100%" stop-color="#00c4cc" stop-opacity="0"/></radialGradient><radialGradient id="r2" cx="85%" cy="75%" r="55%"><stop offset="0%" stop-color="#d946ef" stop-opacity="0.65"/><stop offset="100%" stop-color="#d946ef" stop-opacity="0"/></radialGradient></defs><rect width="800" height="1120" fill="url(#g)"/><rect width="800" height="1120" fill="url(#r1)"/><rect width="800" height="1120" fill="url(#r2)"/></svg>`)
    },
    {
      id: 'bg-sunset-waves', name: 'Ondes Soleil',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fecaca"/></linearGradient></defs><rect width="800" height="1120" fill="url(#g)"/><path d="M0 700Q200 600 400 720T800 680V1120H0Z" fill="#fb923c" opacity="0.55"/><path d="M0 820Q250 740 500 840T800 790V1120H0Z" fill="#f43f5e" opacity="0.5"/><circle cx="610" cy="240" r="110" fill="#fbbf24" opacity="0.65"/></svg>`)
    },
    {
      id: 'bg-bauhaus', name: 'Bauhaus',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><rect width="800" height="1120" fill="#f4efe6"/><rect x="0" y="0" width="260" height="260" fill="#1d3557"/><circle cx="650" cy="180" r="130" fill="#e63946"/><path d="M0 1120L320 760L640 1120Z" fill="#f4a261"/><circle cx="140" cy="600" r="70" fill="#2a9d8f"/><rect x="520" y="640" width="280" height="480" fill="#1d3557" opacity="0.14"/></svg>`)
    },
    {
      id: 'bg-grid-light', name: 'Grille Papier',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#cbd5e1" stroke-width="1"/></pattern></defs><rect width="800" height="1120" fill="#f8fafc"/><rect width="800" height="1120" fill="url(#p)"/></svg>`)
    },
    {
      id: 'bg-dots-cream', name: 'Points Crème',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><pattern id="d" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="3" fill="#d6c5b3"/></pattern></defs><rect width="800" height="1120" fill="#fbf6ee"/><rect width="800" height="1120" fill="url(#d)"/></svg>`)
    },
    {
      id: 'bg-stripes', name: 'Rayures Rétro',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><pattern id="s" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width="30" height="60" fill="#fde68a"/><rect x="30" width="30" height="60" fill="#fb923c"/></pattern></defs><rect width="800" height="1120" fill="url(#s)" opacity="0.45"/><rect width="800" height="1120" fill="#fffbeb" opacity="0.45"/></svg>`)
    },
    {
      id: 'bg-mesh-pastel', name: 'Pastel Doux',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><radialGradient id="a" cx="15%" cy="15%" r="60%"><stop offset="0%" stop-color="#f9a8d4"/><stop offset="100%" stop-color="#f9a8d4" stop-opacity="0"/></radialGradient><radialGradient id="b" cx="85%" cy="30%" r="65%"><stop offset="0%" stop-color="#a5f3fc"/><stop offset="100%" stop-color="#a5f3fc" stop-opacity="0"/></radialGradient><radialGradient id="c" cx="45%" cy="90%" r="65%"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#c4b5fd" stop-opacity="0"/></radialGradient></defs><rect width="800" height="1120" fill="#faf5ff"/><rect width="800" height="1120" fill="url(#a)"/><rect width="800" height="1120" fill="url(#b)"/><rect width="800" height="1120" fill="url(#c)"/></svg>`)
    },
    {
      id: 'bg-dark-gold', name: 'Noir & Or',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><radialGradient id="g" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#27272a"/><stop offset="100%" stop-color="#09090b"/></radialGradient></defs><rect width="800" height="1120" fill="url(#g)"/><rect x="34" y="34" width="732" height="1052" fill="none" stroke="#d97706" stroke-width="3" opacity="0.7"/><rect x="46" y="46" width="708" height="1028" fill="none" stroke="#fbbf24" stroke-width="1" opacity="0.5"/></svg>`)
    },
    {
      id: 'bg-terrazzo', name: 'Terrazzo',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><rect width="800" height="1120" fill="#f7f1ea"/>
      <polygon points="80,110 140,80 150,150 95,165" fill="#e07a5f" opacity="0.8"/>
      <polygon points="580,90 650,130 610,190 555,150" fill="#3d405b" opacity="0.75"/>
      <polygon points="290,260 360,240 340,310" fill="#81b29a" opacity="0.85"/>
      <polygon points="690,420 760,400 740,480 675,470" fill="#f2cc8f"/>
      <polygon points="100,520 190,490 165,590" fill="#3d405b" opacity="0.7"/>
      <polygon points="410,680 490,650 510,740 420,730" fill="#e07a5f" opacity="0.75"/>
      <polygon points="140,920 220,880 245,980 155,990" fill="#81b29a" opacity="0.8"/>
      <polygon points="590,890 670,860 695,945" fill="#e07a5f" opacity="0.75"/>
      <polygon points="360,990 420,960 440,1040" fill="#f2cc8f"/>
      <circle cx="480" cy="180" r="22" fill="#e07a5f" opacity="0.5"/>
      <circle cx="240" cy="760" r="18" fill="#f2cc8f"/>
      <circle cx="670" cy="650" r="20" fill="#81b29a" opacity="0.7"/></svg>`)
    },
    {
      id: 'bg-cyber-grid', name: 'Cyber Néon',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#09071a"/><stop offset="65%" stop-color="#2e1065"/><stop offset="100%" stop-color="#be185d"/></linearGradient><pattern id="cg" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#00f5d4" stroke-width="1" opacity="0.28"/></pattern></defs><rect width="800" height="1120" fill="url(#sky)"/><circle cx="400" cy="540" r="190" fill="#ff007f" opacity="0.3"/><rect y="640" width="800" height="480" fill="url(#cg)"/></svg>`)
    },
    {
      id: 'bg-botanic', name: 'Botanique',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><rect width="800" height="1120" fill="#edf4ee"/><circle cx="720" cy="120" r="220" fill="#b7d7c0" opacity="0.55"/><circle cx="90" cy="990" r="260" fill="#95c2a2" opacity="0.45"/><path d="M680 0C620 160 660 320 800 400" fill="none" stroke="#2d6a4f" stroke-width="4" opacity="0.4"/><path d="M0 780C180 760 280 900 240 1120" fill="none" stroke="#2d6a4f" stroke-width="4" opacity="0.35"/></svg>`)
    },
    {
      id: 'bg-confetti', name: 'Fête',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><rect width="800" height="1120" fill="#fffdf7"/>
      <rect x="70" y="90" width="44" height="14" rx="5" transform="rotate(24 70 90)" fill="#ff5a5f"/>
      <rect x="620" y="140" width="52" height="14" rx="5" transform="rotate(-32 620 140)" fill="#06b6d4"/>
      <circle cx="380" cy="120" r="14" fill="#fbbf24"/>
      <circle cx="140" cy="460" r="18" fill="#a855f7" opacity="0.7"/>
      <circle cx="690" cy="520" r="16" fill="#10b981" opacity="0.8"/>
      <rect x="90" y="920" width="54" height="16" rx="5" transform="rotate(-18 90 920)" fill="#fbbf24"/>
      <rect x="610" y="950" width="46" height="14" rx="5" transform="rotate(30 610 950)" fill="#ec4899"/>
      <polygon points="400,1010 422,970 444,1010" fill="#7c3aed" opacity="0.6"/></svg>`)
    },
    {
      id: 'bg-arch-minimal', name: 'Arche Minimal',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><rect width="800" height="1120" fill="#f3ebe1"/><path d="M120 1120V420a280 280 0 0 1 560 0v700z" fill="#e5d5c3"/><circle cx="660" cy="210" r="68" fill="#c2410c" opacity="0.22"/></svg>`)
    },
    {
      id: 'bg-halftone', name: 'Pop Halftone',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><pattern id="ht" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="6" fill="#f59e0b" opacity="0.35"/></pattern></defs><rect width="800" height="1120" fill="#fef08a"/><rect y="560" width="800" height="560" fill="url(#ht)"/><circle cx="120" cy="180" r="160" fill="#ef4444" opacity="0.18"/></svg>`)
    },
    {
      id: 'bg-ocean', name: 'Océan',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><linearGradient id="oc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="50%" stop-color="#0369a1"/><stop offset="100%" stop-color="#082f49"/></linearGradient></defs><rect width="800" height="1120" fill="url(#oc)"/><path d="M0 400Q200 320 400 410T800 380V1120H0Z" fill="#0284c7" opacity="0.35"/><path d="M0 680Q240 590 480 690T800 660V1120H0Z" fill="#0c4a6e" opacity="0.5"/></svg>`)
    },
    {
      id: 'bg-checker', name: 'Damier Y2K',
      src: svgBgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120"><defs><pattern id="ck" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#ede9fe"/><rect x="40" y="40" width="40" height="40" fill="#ede9fe"/><rect x="40" width="40" height="40" fill="#ddd6fe"/><rect y="40" width="40" height="40" fill="#ddd6fe"/></pattern></defs><rect width="800" height="1120" fill="url(#ck)"/></svg>`)
    }
  ];

  /* --- ÉMOJIS POPULAIRES --- */
  Assets.EMOJIS = [
    '✨','🔥','🎉','🎶','🎤','🎨','☕','🍕','🌿','🌸','⚡','💡','❤️','⭐','🏆','🚀',
    '📸','🎬','🎭','🎧','📚','💻','🎯','📣','🛍️','🎁','💎','👑','🌙','☀️','🌈','🌊',
    '📍','📅','⏰','☎️','✉️','✅','➡️','👇','🥳','🤩','😎','🙌','💪','🥂','🍰','🏃'
  ];

  /* --- RACCOURCIS CLAVIER --- */
  Assets.SHORTCUTS = [
    ['Annuler', 'Ctrl + Z'],
    ['Rétablir', 'Ctrl + Y'],
    ['Copier', 'Ctrl + C'],
    ['Coller', 'Ctrl + V'],
    ['Dupliquer', 'Ctrl + D'],
    ['Tout sélectionner', 'Ctrl + A'],
    ['Grouper', 'Ctrl + G'],
    ['Dégrouper', 'Ctrl + Maj + G'],
    ['Supprimer', 'Suppr / Retour'],
    ['Désélectionner', 'Échap'],
    ['Déplacer finement', 'Flèches (1 px)'],
    ['Déplacer vite', 'Maj + Flèches (10 px)'],
    ['Zoom avant / arrière', 'Ctrl + Molette'],
    ['Ajuster à la fenêtre', 'Ctrl + 0'],
    ['Zoom 100%', 'Ctrl + 1'],
    ['Déplacer la vue', 'Espace + Glisser'],
    ['Éditer un texte', 'Double-clic'],
    ['Afficher l’aide', '?']
  ];

  global.Assets = Assets;
})(window);
