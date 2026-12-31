(function (global) {
  'use strict';

  const Utils = {};

  let _idSeq = 1;
  Utils.uid = function (prefix = 'el') {
    return `${prefix}_${Date.now().toString(36)}_${(_idSeq++).toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  };

  Utils.clone = function (obj) {
    return JSON.parse(JSON.stringify(obj));
  };

  Utils.clamp = function (v, min, max) {
    return Math.max(min, Math.min(max, v));
  };

  Utils.round = function (v, d = 1) {
    const f = Math.pow(10, d);
    return Math.round(v * f) / f;
  };

  Utils.debounce = function (fn, ms) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  };

  Utils.escapeHtml = function (str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  Utils.escapeXml = Utils.escapeHtml;

  /* --- COULEURS & HARMONIES --- */
  Utils.hexToRgb = function (hex) {
    if (!hex || typeof hex !== 'string') return { r: 0, g: 0, b: 0 };
    let h = hex.trim().replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return { r: 0, g: 0, b: 0 };
    const n = parseInt(h, 16);
    if (Number.isNaN(n)) return { r: 0, g: 0, b: 0 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };

  Utils.rgbToHex = function (r, g, b) {
    const toH = (x) => Utils.clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0');
    return '#' + toH(r) + toH(g) + toH(b);
  };

  Utils.hexToHsl = function (hex) {
    let { r, g, b } = Utils.hexToRgb(hex);
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  Utils.hslToHex = function (h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Utils.clamp(s, 0, 100) / 100;
    l = Utils.clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return Utils.rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  };

  Utils.hexToRgba = function (hex, alpha = 1) {
    const { r, g, b } = Utils.hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  Utils.isLightColor = function (hex) {
    const { r, g, b } = Utils.hexToRgb(hex);
    return (r * 0.299 + g * 0.587 + b * 0.114) > 160;
  };

  Utils.generateHarmony = function (seedHex, mode = 'analogous') {
    const { h, s, l } = Utils.hexToHsl(seedHex);
    const baseS = Math.max(s, 45);
    const baseL = Utils.clamp(l, 30, 65);
    if (mode === 'complementary') {
      return [
        Utils.hslToHex(h, baseS, Math.min(baseL + 38, 95)),
        seedHex,
        Utils.hslToHex(h, baseS, Math.max(baseL - 22, 14)),
        Utils.hslToHex(h + 180, baseS, baseL),
        Utils.hslToHex(h + 180, baseS - 10, Math.min(baseL + 20, 82))
      ];
    }
    if (mode === 'triadic') {
      return [
        Utils.hslToHex(h, Math.min(baseS, 30), 95),
        seedHex,
        Utils.hslToHex(h + 120, baseS, baseL),
        Utils.hslToHex(h + 240, baseS, baseL),
        Utils.hslToHex(h + 240, baseS, 18)
      ];
    }
    if (mode === 'mono') {
      return [
        Utils.hslToHex(h, baseS * 0.5, 95),
        Utils.hslToHex(h, baseS * 0.7, 76),
        seedHex,
        Utils.hslToHex(h, baseS, Math.max(baseL - 18, 22)),
        Utils.hslToHex(h, baseS * 0.9, 12)
      ];
    }
    return [
      Utils.hslToHex(h - 30, Math.min(baseS, 30), 95),
      Utils.hslToHex(h - 28, baseS, baseL),
      seedHex,
      Utils.hslToHex(h + 30, baseS, baseL),
      Utils.hslToHex(h + 32, baseS, 16)
    ];
  };

  /* --- CONVERSION GRADIENT --- */
  Utils.fillToCss = function (fill) {
    if (!fill) return 'transparent';
    if (typeof fill === 'string') return fill;
    if (fill.type === 'gradient') {
      const stops = (fill.stops || []).map((s) => `${s.color} ${s.pos}%`).join(', ');
      if (fill.kind === 'radial') {
        return `radial-gradient(circle at 50% 50%, ${stops})`;
      }
      return `linear-gradient(${fill.angle ?? 135}deg, ${stops})`;
    }
    return 'transparent';
  };

  Utils.fillToSvgDef = function (fill, id) {
    if (!fill || typeof fill !== 'object' || fill.type !== 'gradient') return null;
    const stops = (fill.stops || [])
      .map((s) => `<stop offset="${s.pos}%" stop-color="${Utils.escapeXml(s.color)}"/>`)
      .join('');
    if (fill.kind === 'radial') {
      return `<radialGradient id="${id}" cx="50%" cy="50%" r="70%">${stops}</radialGradient>`;
    }
    const angle = ((fill.angle ?? 135) - 90) * (Math.PI / 180);
    const x1 = Utils.round(50 - Math.cos(angle) * 50, 2);
    const y1 = Utils.round(50 - Math.sin(angle) * 50, 2);
    const x2 = Utils.round(50 + Math.cos(angle) * 50, 2);
    const y2 = Utils.round(50 + Math.sin(angle) * 50, 2);
    return `<linearGradient id="${id}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stops}</linearGradient>`;
  };

  Utils.getFilterCss = function (filters) {
    if (!filters) return 'none';
    const parts = [];
    if (filters.brightness !== undefined && filters.brightness !== 100) parts.push(`brightness(${filters.brightness}%)`);
    if (filters.contrast !== undefined && filters.contrast !== 100) parts.push(`contrast(${filters.contrast}%)`);
    if (filters.saturate !== undefined && filters.saturate !== 100) parts.push(`saturate(${filters.saturate}%)`);
    if (filters.grayscale) parts.push(`grayscale(${filters.grayscale}%)`);
    if (filters.sepia) parts.push(`sepia(${filters.sepia}%)`);
    if (filters.hue) parts.push(`hue-rotate(${filters.hue}deg)`);
    if (filters.blur) parts.push(`blur(${filters.blur}px)`);
    if (filters.invert) parts.push(`invert(${filters.invert}%)`);
    return parts.length ? parts.join(' ') : 'none';
  };

  Utils.unitConvert = {
    toPx(val, unit) {
      if (unit === 'mm') return (val / 25.4) * 96;
      if (unit === 'cm') return (val / 2.54) * 96;
      if (unit === 'in') return val * 96;
      return val;
    },
    fromPx(px, unit) {
      if (unit === 'mm') return Utils.round((px / 96) * 25.4, 1);
      if (unit === 'cm') return Utils.round((px / 96) * 2.54, 2);
      if (unit === 'in') return Utils.round(px / 96, 2);
      return Math.round(px);
    }
  };

  /* --- NOTIFICATIONS TOAST --- */
  Utils.toast = function (message, kind = 'info', duration = 2600) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s, transform 0.25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 260);
    }, duration);
  };

  Utils.downloadBlob = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  Utils.downloadDataUrl = function (dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  Utils.slugify = function (str) {
    return (str || 'affiche')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'affiche';
  };

  Utils.formatRelativeDate = function (ts) {
    if (!ts) return '';
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return "À l'instant";
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
    return new Date(ts).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  };

  /* --- GÉNÉRATEUR DE CODE QR RÉEL (Byte mode, ECC L, Versions 1 à 6) --- */
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsCompute(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  const QR_VERSIONS = [
    null,
    { size: 21, totalData: 19, ecPerBlock: 7, blocks: 1, align: [] },
    { size: 25, totalData: 34, ecPerBlock: 10, blocks: 1, align: [6, 18] },
    { size: 29, totalData: 55, ecPerBlock: 15, blocks: 1, align: [6, 22] },
    { size: 33, totalData: 80, ecPerBlock: 20, blocks: 1, align: [6, 26] },
    { size: 37, totalData: 108, ecPerBlock: 26, blocks: 1, align: [6, 30] },
    { size: 41, totalData: 136, ecPerBlock: 18, blocks: 2, align: [6, 34] }
  ];

  function encodeQRBytes(text) {
    const encoder = new TextEncoder();
    return Array.from(encoder.encode(text || 'https://atelier.local'));
  }

  function qrFormatBits(ecLevelBits, mask) {
    const data = (ecLevelBits << 3) | mask;
    let rem = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  Utils.generateQRMatrix = function (text) {
    const bytes = encodeQRBytes(String(text || 'https://atelier.local').slice(0, 134));
    let ver = 1;
    while (ver <= 6 && bytes.length > QR_VERSIONS[ver].totalData - 2) ver++;
    if (ver > 6) ver = 6;
    const spec = QR_VERSIONS[ver];
    const maxBytes = spec.totalData - 2;
    const payload = bytes.slice(0, maxBytes);

    // Flux binaire mode Byte (0100) + longueur 8 bits + octets + terminateur
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    for (const b of payload) pushBits(b, 8);
    const totalBits = spec.totalData * 8;
    const term = Math.min(4, totalBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataBytes.push(byte);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (dataBytes.length < spec.totalData) {
      dataBytes.push(pads[p++ & 1]);
    }

    // Blocs Reed-Solomon & entrelacement
    const blockSize = spec.totalData / spec.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = new Uint8Array(dataBytes.slice(b * blockSize, (b + 1) * blockSize));
      dataBlocks.push(slice);
      ecBlocks.push(rsCompute(slice, spec.ecPerBlock));
    }
    const interleaved = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < spec.blocks; b++) interleaved.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) interleaved.push(ecBlocks[b][i]);
    }

    const size = spec.size;
    const base = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    const setMod = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      base[r][c] = dark ? 1 : 0;
      isFunc[r][c] = true;
    };

    const drawFinder = (r, c) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setMod(rr, cc, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(ar + dr, ac + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Dark module
    setMod(4 * ver + 9, 8, true);

    // Reserve format info modules
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setMod(8, i, false);
      if (!isFunc[i][8]) setMod(i, 8, false);
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) setMod(8, i, false);
      if (!isFunc[i][8]) setMod(i, 8, false);
    }

    // Place data bits (zigzag from bottom right)
    const codeBits = [];
    for (const byte of interleaved) {
      for (let i = 7; i >= 0; i--) codeBits.push((byte >>> i) & 1);
    }
    let bi = 0;
    let up = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = up ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            base[r][c] = bi < codeBits.length ? codeBits[bi++] : 0;
          }
        }
      }
      up = !up;
    }

    const applyMaskFn = (mask, r, c) => {
      switch (mask) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      }
      return false;
    };

    const writeFormat = (grid, mask) => {
      const f = qrFormatBits(0b01, mask); // ECC Level L = 01
      const getBit = (i) => (f >>> i) & 1;
      // Autour du finder haut-gauche
      const seq1 = [
        [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
        [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
      ];
      seq1.forEach(([r, c], idx) => { grid[r][c] = getBit(14 - idx); });
      // Bas-gauche & haut-droit
      for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = getBit(i);
      for (let i = 7; i < 15; i++) grid[8][size - 15 + i] = getBit(i);
    };

    const penalty = (g) => {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (g[r][c] === g[r][c - 1]) { run++; }
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (g[r][c] === g[r - 1][c]) { run++; }
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = g[r][c];
          if (g[r][c + 1] === v && g[r + 1][c] === v && g[r + 1][c + 1] === v) score += 3;
        }
      }
      let dark = 0;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (g[r][c]) dark++;
      const pct = (dark * 100) / (size * size);
      score += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return score;
    };

    let bestMask = 0, bestScore = Infinity, bestGrid = null;
    for (let m = 0; m < 8; m++) {
      const g = base.map((row) => row.slice());
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && applyMaskFn(m, r, c)) g[r][c] ^= 1;
        }
      }
      writeFormat(g, m);
      const s = penalty(g);
      if (s < bestScore) { bestScore = s; bestMask = m; bestGrid = g; }
    }
    return bestGrid;
  };

  Utils.renderQRSvg = function (text, fg = '#0f172a', bg = '#ffffff', quiet = 2) {
    const matrix = Utils.generateQRMatrix(text);
    const n = matrix.length;
    const total = n + quiet * 2;
    let paths = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
    return `<svg viewBox="0 0 ${total} ${total}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">` +
      `<rect width="${total}" height="${total}" fill="${Utils.escapeXml(bg)}"/>` +
      `<path d="${paths}" fill="${Utils.escapeXml(fg)}"/>` +
      `</svg>`;
  };

  /* --- GÉNÉRATEUR PDF MULTI-PAGES EN JS PUR (JPEG DCTDecode) --- */
  Utils.buildPdfBlob = function (pages) {
    // pages: [{ jpegBytes: Uint8Array, imgW, imgH, ptW, ptH }]
    const chunks = [];
    const offsets = [0];
    let length = 0;

    const enc = new TextEncoder();
    const pushStr = (s) => {
      const bytes = enc.encode(s);
      chunks.push(bytes);
      length += bytes.length;
    };
    const pushBytes = (u8) => {
      chunks.push(u8);
      length += u8.length;
    };
    const startObj = (num) => {
      offsets[num] = length;
      pushStr(`${num} 0 obj\n`);
    };

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    // 1: Catalog, 2: Pages
    const pageObjIds = [];
    let nextId = 3;
    const entries = pages.map((p) => {
      const pageId = nextId++;
      const imgId = nextId++;
      const contentId = nextId++;
      pageObjIds.push(pageId);
      return { ...p, pageId, imgId, contentId };
    });

    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    pushStr(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${entries.length} >>\nendobj\n`);

    entries.forEach((e, idx) => {
      const imName = `/Im${idx + 1}`;
      const streamCmd = `q\n${e.ptW.toFixed(2)} 0 0 ${e.ptH.toFixed(2)} 0 0 cm\n${imName} Do\nQ\n`;

      startObj(e.pageId);
      pushStr(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${e.ptW.toFixed(2)} ${e.ptH.toFixed(2)}] ` +
        `/Resources << /XObject << ${imName} ${e.imgId} 0 R >> >> /Contents ${e.contentId} 0 R >>\nendobj\n`
      );

      startObj(e.imgId);
      pushStr(
        `<< /Type /XObject /Subtype /Image /Width ${e.imgW} /Height ${e.imgH} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${e.jpegBytes.length} >>\nstream\n`
      );
      pushBytes(e.jpegBytes);
      pushStr('\nendstream\nendobj\n');

      startObj(e.contentId);
      pushStr(`<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);
    });

    const xrefOffset = length;
    const totalObjs = nextId;
    pushStr(`xref\n0 ${totalObjs}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i < totalObjs; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  };

  Utils.dataUrlToBytes = function (dataUrl) {
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  };

  /* --- CHEMIN / POLYGONES SVG POUR FORMES & MASQUES --- */
  Utils.starPoints = function (cx, cy, spikes, outerR, innerR) {
    const pts = [];
    const step = Math.PI / spikes;
    for (let i = 0; i < 2 * spikes; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = i * step - Math.PI / 2;
      pts.push(`${Utils.round(cx + Math.cos(a) * r, 2)},${Utils.round(cy + Math.sin(a) * r, 2)}`);
    }
    return pts.join(' ');
  };

  Utils.polygonPoints = function (cx, cy, sides, r, rotOffset = -Math.PI / 2) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = rotOffset + (i * 2 * Math.PI) / sides;
      pts.push(`${Utils.round(cx + Math.cos(a) * r, 2)},${Utils.round(cy + Math.sin(a) * r, 2)}`);
    }
    return pts.join(' ');
  };

  global.Utils = Utils;
})(window);
