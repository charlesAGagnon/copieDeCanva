(function (global) {
  'use strict';

  const Render = {};

  /* --- GÉNÉRATEUR SVG POUR FORMES --- */
  Render.buildShapeSvg = function (el, idPrefix = 'shp') {
    const w = Math.max(4, el.w);
    const h = Math.max(4, el.h);
    const sw = el.stroke && el.stroke !== 'transparent' ? (el.strokeWidth || 0) : 0;
    const half = sw / 2;
    const dash = el.strokeStyle === 'dashed' ? `${Math.max(8, sw * 3)} ${Math.max(6, sw * 2)}` :
                 el.strokeStyle === 'dotted' ? `${Math.max(2, sw)} ${Math.max(5, sw * 2)}` : '';

    let defs = '';
    let fillAttr = 'none';
    if (el.fill && typeof el.fill === 'object' && el.fill.type === 'gradient') {
      const gid = `grad_${idPrefix}_${el.id}`.replace(/[^a-zA-Z0-9_]/g, '');
      defs += Utils.fillToSvgDef(el.fill, gid) || '';
      fillAttr = `url(#${gid})`;
    } else if (el.fill && el.fill !== 'transparent') {
      fillAttr = el.fill;
    }

    const strokeAttr = sw > 0 ? el.stroke : 'none';
    const common = `fill="${Utils.escapeXml(fillAttr)}" stroke="${Utils.escapeXml(strokeAttr)}" stroke-width="${sw}"` +
      (dash ? ` stroke-dasharray="${dash}"` : '') +
      ` stroke-linejoin="round" stroke-linecap="round"`;

    let body = '';
    const t = el.shapeType || 'rect';
    const cr = Math.min(el.cornerRadius || 0, Math.min(w, h) / 2);

    switch (t) {
      case 'rect':
        body = `<rect x="${half}" y="${half}" width="${Math.max(1, w - sw)}" height="${Math.max(1, h - sw)}" rx="${cr}" ${common}/>`;
        break;
      case 'rounded': {
        const r = el.cornerRadius !== undefined && el.cornerRadius > 0 ? cr : Math.min(w, h) * 0.18;
        body = `<rect x="${half}" y="${half}" width="${Math.max(1, w - sw)}" height="${Math.max(1, h - sw)}" rx="${r}" ${common}/>`;
        break;
      }
      case 'circle':
      case 'ellipse':
        body = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${Math.max(1, w / 2 - half)}" ry="${Math.max(1, h / 2 - half)}" ${common}/>`;
        break;
      case 'ring': {
        const strokeC = fillAttr !== 'none' ? fillAttr : (strokeAttr !== 'none' ? strokeAttr : '#7c3aed');
        const thick = Math.max(8, Math.min(w, h) * 0.16);
        body = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${Math.max(2, w / 2 - thick / 2)}" ry="${Math.max(2, h / 2 - thick / 2)}" fill="none" stroke="${Utils.escapeXml(strokeC)}" stroke-width="${thick}"/>`;
        break;
      }
      case 'triangle':
        body = `<polygon points="${w / 2},${half} ${w - half},${h - half} ${half},${h - half}" ${common}/>`;
        break;
      case 'diamond':
        body = `<polygon points="${w / 2},${half} ${w - half},${h / 2} ${w / 2},${h - half} ${half},${h / 2}" ${common}/>`;
        break;
      case 'pentagon':
        body = `<polygon points="${Utils.polygonPoints(w / 2, h / 2, 5, Math.min(w, h) / 2 - half)}" ${common}/>`;
        break;
      case 'hexagon':
        body = `<polygon points="${Utils.polygonPoints(w / 2, h / 2, 6, Math.min(w, h) / 2 - half)}" ${common}/>`;
        break;
      case 'octagon':
        body = `<polygon points="${Utils.polygonPoints(w / 2, h / 2, 8, Math.min(w, h) / 2 - half, Math.PI / 8)}" ${common}/>`;
        break;
      case 'star5':
        body = `<polygon points="${Utils.starPoints(w / 2, h / 2, 5, Math.min(w, h) / 2 - half, (Math.min(w, h) / 2 - half) * 0.42)}" ${common}/>`;
        break;
      case 'star6':
        body = `<polygon points="${Utils.starPoints(w / 2, h / 2, 6, Math.min(w, h) / 2 - half, (Math.min(w, h) / 2 - half) * 0.5)}" ${common}/>`;
        break;
      case 'burst':
        body = `<polygon points="${Utils.starPoints(w / 2, h / 2, 12, Math.min(w, h) / 2 - half, (Math.min(w, h) / 2 - half) * 0.72)}" ${common}/>`;
        break;
      case 'heart':
        body = `<path d="M50 90C14 64 4 42 4 28c0-13 11-24 24-24 10 0 18 6 22 14 4-8 12-14 22-14 13 0 24 11 24 24 0 14-10 36-46 62z" transform="scale(${w / 100},${h / 96})" ${common}/>`;
        break;
      case 'arrowRight':
        body = `<polygon points="0,${h * 0.28} ${w * 0.58},${h * 0.28} ${w * 0.58},${half} ${w - half},${h / 2} ${w * 0.58},${h - half} ${w * 0.58},${h * 0.72} 0,${h * 0.72}" ${common}/>`;
        break;
      case 'doubleArrow':
        body = `<polygon points="${half},${h / 2} ${w * 0.26},${half} ${w * 0.26},${h * 0.28} ${w * 0.74},${h * 0.28} ${w * 0.74},${half} ${w - half},${h / 2} ${w * 0.74},${h - half} ${w * 0.74},${h * 0.72} ${w * 0.26},${h * 0.72} ${w * 0.26},${h - half}" ${common}/>`;
        break;
      case 'bubble':
        body = `<path d="M12,4 H88 A8,8 0 0 1 96,12 V64 A8,8 0 0 1 88,72 H40 L20,94 V72 H12 A8,8 0 0 1 4,64 V12 A8,8 0 0 1 12,4 Z" transform="scale(${w / 100},${h / 100})" ${common}/>`;
        break;
      case 'cloud':
        body = `<path d="M26 78h48a18 18 0 0 0 3-35.7 22 22 0 0 0-41.8-7.4A16 16 0 0 0 12 52a16 16 0 0 0 14 26z" transform="scale(${w / 100},${h / 92})" ${common}/>`;
        break;
      case 'bolt':
        body = `<polygon points="${w * 0.58},${half} ${half},${h * 0.56} ${w * 0.48},${h * 0.56} ${w * 0.36},${h - half} ${w - half},${h * 0.4} ${w * 0.54},${h * 0.4}" ${common}/>`;
        break;
      case 'arch': {
        const rx = w / 2 - half;
        body = `<path d="M${half},${h - half} V${Math.min(h * 0.5, rx + half)} A${rx},${rx} 0 0 1 ${w - half},${Math.min(h * 0.5, rx + half)} V${h - half} Z" ${common}/>`;
        break;
      }
      case 'semicircle': {
        const rx = w / 2 - half;
        const ry = h - sw;
        body = `<path d="M${half},${h - half} A${rx},${ry} 0 0 1 ${w - half},${h - half} Z" ${common}/>`;
        break;
      }
      case 'ribbon':
        body = `<polygon points="${half},${half} ${w - half},${half} ${w * 0.88},${h / 2} ${w - half},${h - half} ${half},${h - half} ${w * 0.12},${h / 2}" ${common}/>`;
        break;
      case 'line': {
        const ls = strokeAttr !== 'none' ? strokeAttr : (fillAttr !== 'none' ? fillAttr : '#0f172a');
        const lw = Math.max(2, el.strokeWidth || 4);
        body = `<line x1="${lw / 2}" y1="${h / 2}" x2="${w - lw / 2}" y2="${h / 2}" stroke="${Utils.escapeXml(ls)}" stroke-width="${lw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`;
        break;
      }
      case 'arrowLine': {
        const ls = strokeAttr !== 'none' ? strokeAttr : (fillAttr !== 'none' ? fillAttr : '#0f172a');
        const lw = Math.max(2, el.strokeWidth || 4);
        const head = Math.max(10, lw * 3);
        body = `<line x1="${lw / 2}" y1="${h / 2}" x2="${w - head * 0.7}" y2="${h / 2}" stroke="${Utils.escapeXml(ls)}" stroke-width="${lw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>` +
               `<polyline points="${w - head},${h / 2 - head * 0.65} ${w - lw / 2},${h / 2} ${w - head},${h / 2 + head * 0.65}" fill="none" stroke="${Utils.escapeXml(ls)}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
        break;
      }
      default:
        body = `<rect x="${half}" y="${half}" width="${Math.max(1, w - sw)}" height="${Math.max(1, h - sw)}" ${common}/>`;
    }

    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  };

  /* --- GÉNÉRATEUR SVG POUR GRAPHIQUES (BAR, HBAR, LINE, DONUT) --- */
  Render.buildChartSvg = function (el) {
    const w = Math.max(120, el.w);
    const h = Math.max(100, el.h);
    const labels = el.labels || ['A', 'B', 'C', 'D'];
    const values = (el.values || [30, 50, 40, 70]).map((v) => Math.max(0, Number(v) || 0));
    const colors = el.colors || ['#7c3aed', '#06b6d4', '#f59e0b', '#ec4899', '#10b981', '#3b82f6'];
    const textColor = el.textColor || '#1e293b';
    const maxVal = Math.max(1, ...values);
    const titleH = el.title ? 34 : 10;

    let svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="font-family:Inter,sans-serif">`;
    if (el.title) {
      svg += `<text x="${w / 2}" y="22" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="16" font-weight="800">${Utils.escapeXml(el.title)}</text>`;
    }

    if (el.chartType === 'donut') {
      const total = Math.max(1, values.reduce((a, b) => a + b, 0));
      const legendW = w * 0.36;
      const cx = (w - legendW) / 2 + 8;
      const cy = titleH + (h - titleH) / 2;
      const r = Math.max(24, Math.min(w - legendW, h - titleH) * 0.36);
      const sw = r * 0.48;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      values.forEach((v, i) => {
        const len = (v / total) * circ;
        svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="${sw}" stroke-dasharray="${len} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
        offset += len;
      });
      svg += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="${Math.round(r * 0.32)}" font-weight="800">${total}</text>`;
      labels.forEach((lbl, i) => {
        const ly = titleH + 22 + i * 24;
        svg += `<rect x="${w - legendW + 10}" y="${ly - 10}" width="12" height="12" rx="3" fill="${colors[i % colors.length]}"/>`;
        svg += `<text x="${w - legendW + 28}" y="${ly}" fill="${Utils.escapeXml(textColor)}" font-size="12" font-weight="600">${Utils.escapeXml(lbl)} (${values[i]})</text>`;
      });
    } else if (el.chartType === 'hbar') {
      const padL = 78, padR = 38, padB = 18;
      const plotW = Math.max(40, w - padL - padR);
      const rowH = (h - titleH - padB) / Math.max(1, labels.length);
      values.forEach((v, i) => {
        const bw = (v / maxVal) * plotW;
        const y = titleH + i * rowH + rowH * 0.18;
        const bh = Math.max(8, rowH * 0.64);
        svg += `<text x="${padL - 8}" y="${y + bh / 2 + 4}" text-anchor="end" fill="${Utils.escapeXml(textColor)}" font-size="12" font-weight="600">${Utils.escapeXml(labels[i])}</text>`;
        svg += `<rect x="${padL}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${colors[i % colors.length]}"/>`;
        if (el.showValues !== false) {
          svg += `<text x="${padL + bw + 6}" y="${y + bh / 2 + 4}" fill="${Utils.escapeXml(textColor)}" font-size="12" font-weight="700">${v}</text>`;
        }
      });
    } else if (el.chartType === 'line') {
      const padL = 36, padR = 24, padB = 34;
      const plotW = Math.max(40, w - padL - padR);
      const plotH = Math.max(40, h - titleH - padB - 14);
      const baseY = titleH + 10 + plotH;
      for (let g = 0; g <= 4; g++) {
        const gy = titleH + 10 + (plotH * g) / 4;
        svg += `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="${Utils.escapeXml(textColor)}" stroke-opacity="0.14"/>`;
      }
      const pts = values.map((v, i) => {
        const px = padL + (values.length === 1 ? plotW / 2 : (i * plotW) / (values.length - 1));
        const py = baseY - (v / maxVal) * plotH;
        return { x: px, y: py, v, lbl: labels[i] };
      });
      const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
      const areaPath = `${linePath} L${pts[pts.length - 1].x},${baseY} L${pts[0].x},${baseY} Z`;
      svg += `<path d="${areaPath}" fill="${colors[0]}" fill-opacity="0.18"/>`;
      svg += `<path d="${linePath}" fill="none" stroke="${colors[0]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      pts.forEach((p) => {
        svg += `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#fff" stroke="${colors[0]}" stroke-width="3"/>`;
        if (el.showValues !== false) {
          svg += `<text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="11.5" font-weight="700">${p.v}</text>`;
        }
        svg += `<text x="${p.x}" y="${baseY + 20}" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="11.5" font-weight="600">${Utils.escapeXml(p.lbl)}</text>`;
      });
    } else {
      // Barres verticales
      const padL = 24, padR = 24, padB = 34;
      const plotW = Math.max(40, w - padL - padR);
      const plotH = Math.max(40, h - titleH - padB - 18);
      const baseY = titleH + 14 + plotH;
      const step = plotW / Math.max(1, values.length);
      const bw = Math.min(68, step * 0.62);
      svg += `<line x1="${padL}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" stroke="${Utils.escapeXml(textColor)}" stroke-opacity="0.25" stroke-width="1.5"/>`;
      values.forEach((v, i) => {
        const bh = (v / maxVal) * plotH;
        const bx = padL + i * step + (step - bw) / 2;
        const by = baseY - bh;
        svg += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${colors[i % colors.length]}"/>`;
        if (el.showValues !== false) {
          svg += `<text x="${bx + bw / 2}" y="${by - 6}" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="12" font-weight="700">${v}</text>`;
        }
        svg += `<text x="${bx + bw / 2}" y="${baseY + 20}" text-anchor="middle" fill="${Utils.escapeXml(textColor)}" font-size="12" font-weight="600">${Utils.escapeXml(labels[i])}</text>`;
      });
    }

    svg += '</svg>';
    return svg;
  };

  /* --- FORMATAGE DE TEXTE (Listes, Effets, Courbe) --- */
  Render.formatTextLines = function (el) {
    const raw = el.text || '';
    if (el.listStyle === 'bullet') {
      return raw.split('\n').map((l) => l.trim() ? `• ${l}` : '').join('\n');
    }
    if (el.listStyle === 'number') {
      let n = 1;
      return raw.split('\n').map((l) => l.trim() ? `${n++}. ${l}` : '').join('\n');
    }
    return raw;
  };

  Render.getTextEffectStyle = function (el) {
    const eff = el.effect || 'none';
    const ec = el.effectColor || '#000000';
    const styles = {};
    if (eff === 'shadow') styles.textShadow = `3px 4px 10px ${ec}`;
    if (eff === 'lift') styles.textShadow = `0 8px 24px ${ec}aa, 0 2px 6px rgba(0,0,0,0.45)`;
    if (eff === 'hollow') {
      styles.webkitTextFillColor = 'transparent';
      styles.webkitTextStroke = `${Math.max(1.5, el.fontSize / 26)}px ${el.color}`;
    }
    if (eff === 'outline') {
      styles.webkitTextStroke = `${Math.max(1.5, el.fontSize / 20)}px ${ec}`;
      styles.paintOrder = 'stroke fill';
    }
    if (eff === 'echo') {
      styles.textShadow = `4px 4px 0 ${ec}cc, 8px 8px 0 ${ec}55`;
    }
    if (eff === 'neon') {
      styles.textShadow = `0 0 8px ${ec}, 0 0 20px ${ec}, 0 0 38px ${ec}`;
    }
    if (eff === 'background') {
      styles.background = ec;
      styles.borderRadius = `${el.bgRadius ?? 12}px`;
      styles.padding = `${el.bgPadding ?? 10}px ${(el.bgPadding ?? 10) * 1.4}px`;
      styles.display = 'inline-block';
    }
    return styles;
  };

  Render.buildCurvedTextSvg = function (el) {
    const w = el.w;
    const h = el.h;
    const curve = el.curve || 0;
    const cx = w / 2;
    const cy = h / 2;
    const sag = (curve / 100) * Math.min(w, h * 1.8) * 0.65;
    const pid = `curve_${el.id}`.replace(/[^a-zA-Z0-9_]/g, '');
    const d = `M ${w * 0.06},${cy + sag * 0.35} Q ${cx},${cy - sag} ${w * 0.94},${cy + sag * 0.35}`;
    const ff = Assets.getFontFamily(el.fontFamily);
    const txt = (el.textTransform === 'uppercase' ? (el.text || '').toUpperCase() :
                 el.textTransform === 'lowercase' ? (el.text || '').toLowerCase() : (el.text || '')).replace(/\n/g, ' ');
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="overflow:visible" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><path id="${pid}" d="${d}"/></defs>` +
      `<text fill="${Utils.escapeXml(el.color)}" font-family="${Utils.escapeXml(ff)}" font-size="${el.fontSize}" ` +
      `font-weight="${el.fontWeight}" font-style="${el.fontStyle}" letter-spacing="${el.letterSpacing || 0}">` +
      `<textPath href="#${pid}" startOffset="50%" text-anchor="middle">${Utils.escapeXml(txt)}</textPath></text></svg>`;
  };

  /* --- RENDU D'UN ÉLÉMENT EN DOM --- */
  Render.createElementNode = function (el, opts = {}) {
    const interactive = opts.interactive !== false;
    const node = document.createElement('div');
    node.className = `canvas-el el-${el.type}`;
    if (el.locked) node.classList.add('locked');
    if (el.hidden) node.classList.add('hidden-el');
    if (el.type === 'shape' || el.type === 'sticker' || el.type === 'icon' || el.type === 'draw' || el.type === 'chart') {
      node.classList.add('el-svg');
    }
    if (interactive && State.editingTextId === el.id) node.classList.add('editing-text');
    node.dataset.id = el.id;

    node.style.left = `${el.x}px`;
    node.style.top = `${el.y}px`;
    node.style.width = `${el.w}px`;
    node.style.height = `${el.h}px`;
    node.style.opacity = el.opacity ?? 1;
    const flipX = el.flipX ? -1 : 1;
    const flipY = el.flipY ? -1 : 1;
    node.style.transform = `rotate(${el.rotation || 0}deg) scale(${flipX}, ${flipY})`;

    const inner = document.createElement('div');
    inner.className = 'el-inner';

    // Ombre portée sur bloc
    if (el.shadow && el.shadow.enabled && el.type !== 'text') {
      inner.style.filter = `drop-shadow(${el.shadow.offsetX || 0}px ${el.shadow.offsetY || 6}px ${el.shadow.blur || 14}px ${el.shadow.color || '#000000'})`;
    }

    if (el.type === 'text') {
      const editing = interactive && State.editingTextId === el.id;
      if (el.curve && Math.abs(el.curve) > 1 && !editing) {
        inner.innerHTML = Render.buildCurvedTextSvg(el);
      } else {
        const box = document.createElement('div');
        box.className = 'text-content';
        box.style.fontFamily = Assets.getFontFamily(el.fontFamily);
        box.style.fontSize = `${el.fontSize}px`;
        box.style.fontWeight = el.fontWeight || '700';
        box.style.fontStyle = el.fontStyle || 'normal';
        box.style.textDecoration = el.textDecoration || 'none';
        box.style.textTransform = el.textTransform || 'none';
        box.style.color = el.color || '#0f172a';
        box.style.textAlign = el.align || 'center';
        box.style.lineHeight = el.lineHeight ?? 1.15;
        box.style.letterSpacing = `${el.letterSpacing || 0}px`;
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = el.align === 'left' ? 'flex-start' : el.align === 'right' ? 'flex-end' : 'center';

        const span = document.createElement('div');
        span.style.width = el.effect === 'background' ? 'auto' : '100%';
        Object.assign(span.style, Render.getTextEffectStyle(el));
        span.textContent = editing ? (el.text || '') : Render.formatTextLines(el);
        if (editing) {
          span.contentEditable = 'true';
          span.spellcheck = false;
          span.dataset.editor = 'true';
          span.style.outline = 'none';
          span.style.minWidth = '20px';
          span.style.minHeight = '1em';
        }
        box.appendChild(span);
        inner.appendChild(box);
      }
    } else if (el.type === 'shape') {
      inner.innerHTML = Render.buildShapeSvg(el, interactive ? 'ed' : 'th');
    } else if (el.type === 'sticker') {
      const stk = Assets.STICKERS.find((s) => s.id === el.stickerId);
      inner.innerHTML = stk ? stk.svg : (el.svg || '');
    } else if (el.type === 'icon') {
      const ico = Assets.POSTER_ICONS.find((i) => i.id === el.iconId);
      inner.style.color = el.color || '#0f172a';
      inner.innerHTML = ico ? ico.svg : '';
    } else if (el.type === 'image') {
      inner.style.overflow = 'hidden';
      const masks = {
        circle: 'circle(50% at 50% 50%)',
        arch: 'polygon(0% 100%, 0% 35%, 2% 24%, 7% 15%, 15% 8%, 26% 3%, 38% 0%, 50% 0%, 62% 0%, 74% 3%, 85% 8%, 93% 15%, 98% 24%, 100% 35%, 100% 100%)',
        hexagon: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
        diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
        star: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
      };
      if (el.mask && masks[el.mask]) inner.style.clipPath = masks[el.mask];
      else if (el.cornerRadius) inner.style.borderRadius = `${el.cornerRadius}px`;
      if (el.stroke && el.strokeWidth) inner.style.border = `${el.strokeWidth}px solid ${el.stroke}`;
      const img = document.createElement('img');
      img.src = el.src;
      img.draggable = false;
      img.style.objectFit = el.fit || 'cover';
      img.style.filter = Utils.getFilterCss(el.filters);
      const z = el.zoom || 1;
      img.style.transform = `translate(${el.panX || 0}px, ${el.panY || 0}px) scale(${z})`;
      inner.appendChild(img);
    } else if (el.type === 'frame') {
      const fdef = Assets.FRAMES.find((f) => f.id === el.frameType) || Assets.FRAMES[0];
      if (fdef.style === 'polaroid') {
        inner.style.background = '#ffffff';
        inner.style.padding = '12px 12px 42px 12px';
        inner.style.boxShadow = '0 6px 20px rgba(0,0,0,0.18)';
      }
      const frameBox = document.createElement('div');
      frameBox.style.width = '100%';
      frameBox.style.height = '100%';
      frameBox.style.overflow = 'hidden';
      if (fdef.clip && fdef.clip !== 'none') frameBox.style.clipPath = fdef.clip;
      if (el.stroke && el.strokeWidth) frameBox.style.border = `${el.strokeWidth}px solid ${el.stroke}`;
      if (el.src) {
        const img = document.createElement('img');
        img.src = el.src;
        img.draggable = false;
        img.style.objectFit = 'cover';
        img.style.filter = Utils.getFilterCss(el.filters);
        const z = el.zoom || 1;
        img.style.transform = `translate(${el.panX || 0}px, ${el.panY || 0}px) scale(${z})`;
        frameBox.appendChild(img);
      } else {
        frameBox.innerHTML = `<div class="frame-placeholder"><div style="font-size:28px">🖼️</div><div>Cadre image</div></div>`;
      }
      inner.appendChild(frameBox);
    } else if (el.type === 'draw') {
      const isGlow = el.brushType === 'neon';
      const cap = el.brushType === 'highlighter' ? 'square' : 'round';
      const glowStyle = isGlow ? `filter:drop-shadow(0 0 8px ${el.stroke});` : '';
      inner.innerHTML = `<svg viewBox="0 0 ${el.vw || el.w} ${el.vh || el.h}" preserveAspectRatio="none" style="${glowStyle}" xmlns="http://www.w3.org/2000/svg">` +
        `<path d="${el.pathData}" fill="none" stroke="${Utils.escapeXml(el.stroke || '#7c3aed')}" stroke-width="${el.strokeWidth || 6}" stroke-linecap="${cap}" stroke-linejoin="round"/></svg>`;
    } else if (el.type === 'qr') {
      inner.style.borderRadius = `${el.cornerRadius || 0}px`;
      inner.style.overflow = 'hidden';
      inner.style.background = el.bg || '#ffffff';
      inner.innerHTML = Utils.renderQRSvg(el.qrText || 'https://atelier.local', el.fg || '#0f172a', el.bg || '#ffffff', 2);
    } else if (el.type === 'chart') {
      inner.innerHTML = Render.buildChartSvg(el);
    } else if (el.type === 'table') {
      const tbl = document.createElement('table');
      const data = el.data || [];
      data.forEach((row, ri) => {
        const tr = document.createElement('tr');
        row.forEach((cell) => {
          const td = document.createElement(ri === 0 ? 'th' : 'td');
          td.textContent = cell;
          td.style.borderColor = el.borderColor || '#cbd5e1';
          td.style.fontSize = `${el.fontSize || 16}px`;
          if (ri === 0) {
            td.style.background = el.headerBg || '#7c3aed';
            td.style.color = el.headerColor || '#ffffff';
            td.style.fontWeight = '700';
          } else {
            td.style.background = el.cellBg || '#ffffff';
            td.style.color = el.cellColor || '#0f172a';
          }
          tr.appendChild(td);
        });
        tbl.appendChild(tr);
      });
      inner.appendChild(tbl);
    }

    node.appendChild(inner);
    return node;
  };

  /* --- APPLIQUER LE FOND D'UNE PAGE --- */
  Render.applyBackgroundToNode = function (bgNode, bg) {
    bgNode.innerHTML = '';
    bgNode.style.background = '#ffffff';
    if (!bg) return;
    if (typeof bg === 'string') {
      if (bg.startsWith('data:') || bg.startsWith('http') || bg.startsWith('blob:')) {
        const img = document.createElement('img');
        img.src = bg;
        img.draggable = false;
        bgNode.appendChild(img);
      } else {
        bgNode.style.background = bg;
      }
    } else if (bg.type === 'gradient') {
      bgNode.style.background = Utils.fillToCss(bg);
    } else if (bg.type === 'image') {
      const img = document.createElement('img');
      img.src = bg.src;
      img.draggable = false;
      img.style.filter = Utils.getFilterCss(bg.filters);
      bgNode.appendChild(img);
    }
  };

  /* --- RENDU MINIATURE (Modèles, Grille, Accueil) --- */
  Render.renderThumbnailInto = function (container, pageData, pageW, pageH, boxW, boxH) {
    container.innerHTML = '';
    const scale = Math.min(boxW / pageW, boxH / pageH);
    const stage = document.createElement('div');
    stage.style.width = `${pageW}px`;
    stage.style.height = `${pageH}px`;
    stage.style.position = 'absolute';
    stage.style.left = `${(boxW - pageW * scale) / 2}px`;
    stage.style.top = `${(boxH - pageH * scale) / 2}px`;
    stage.style.transformOrigin = 'top left';
    stage.style.transform = `scale(${scale})`;
    stage.style.overflow = 'hidden';
    stage.style.pointerEvents = 'none';
    const bg = document.createElement('div');
    bg.className = 'page-bg-layer';
    Render.applyBackgroundToNode(bg, pageData.background);
    stage.appendChild(bg);
    (pageData.elements || []).forEach((el) => {
      if (el.hidden) return;
      stage.appendChild(Render.createElementNode(el, { interactive: false }));
    });
    container.appendChild(stage);
  };

  /* --- RENDU PRINCIPAL DE LA SCÈNE --- */
  Render.renderCanvas = function () {
    const project = State.project;
    const page = State.activePage();
    if (!project || !page) return;

    const z = State.zoom;
    const scaledW = project.width * z;
    const scaledH = project.height * z;

    const host = document.getElementById('page-surface-host');
    const canvas = document.getElementById('page-canvas');
    const wrapper = document.getElementById('page-wrapper');
    host.style.width = `${scaledW}px`;
    host.style.height = `${scaledH}px`;
    wrapper.style.width = `${Math.max(scaledW, 260)}px`;

    canvas.style.width = `${project.width}px`;
    canvas.style.height = `${project.height}px`;
    canvas.style.transform = `scale(${z})`;

    // En-tête de page & titre
    document.getElementById('page-index-label').textContent = `Page ${State.activePageIndex + 1}`;
    const titleInput = document.getElementById('page-title-inline');
    if (document.activeElement !== titleInput) titleInput.value = page.title || '';
    document.getElementById('btn-page-up').disabled = State.activePageIndex === 0;
    document.getElementById('btn-page-down').disabled = State.activePageIndex >= project.pages.length - 1;
    document.getElementById('btn-page-del').disabled = project.pages.length <= 1;

    // Éléments
    canvas.innerHTML = '';
    const bgLayer = document.createElement('div');
    bgLayer.className = 'page-bg-layer';
    Render.applyBackgroundToNode(bgLayer, page.background);
    canvas.appendChild(bgLayer);

    page.elements.forEach((el) => {
      canvas.appendChild(Render.createElementNode(el, { interactive: true }));
    });

    // Grille & Marges & Fonds perdus
    const gridEl = document.getElementById('page-grid-overlay');
    gridEl.hidden = !State.showGrid;
    if (State.showGrid) {
      const gs = State.gridSize * z;
      gridEl.style.backgroundSize = `${gs}px ${gs}px`;
    }
    const marginsEl = document.getElementById('page-margins-overlay');
    marginsEl.hidden = !State.showMargins;
    if (State.showMargins) {
      const m = Math.round(Math.min(project.width, project.height) * 0.055 * z);
      marginsEl.style.inset = `${m}px`;
    }
    const bleedEl = document.getElementById('page-bleed-overlay');
    bleedEl.hidden = !State.showMargins;
    if (State.showMargins) {
      const b = Math.round(14 * z);
      bleedEl.style.inset = `${b}px`;
    }

    // Repères utilisateur
    Render.renderUserGuides();

    // Dessin overlay
    const drawSvg = document.getElementById('draw-preview-svg');
    drawSvg.classList.toggle('active', State.drawMode);
    drawSvg.setAttribute('viewBox', `0 0 ${project.width} ${project.height}`);

    // Badge dimensions + zoom
    document.getElementById('dim-badge').textContent = `${project.width} × ${project.height} px`;
    document.getElementById('zoom-slider').value = Math.round(z * 100);
    document.getElementById('btn-zoom-fit').textContent = `${Math.round(z * 100)}%`;

    Render.renderSelectionOverlay();
    Render.renderPagesStrip();
    Render.renderRulers();
    Render.renderModeBanner();
  };

  /* --- REPÈRES UTILISATEUR --- */
  Render.renderUserGuides = function () {
    const layer = document.getElementById('user-guides-layer');
    layer.innerHTML = '';
    const page = State.activePage();
    if (!page || !page.guides) return;
    const z = State.zoom;
    page.guides.forEach((g) => {
      const div = document.createElement('div');
      div.className = `user-guide ${g.orient === 'h' ? 'horizontal' : 'vertical'}`;
      div.dataset.guideId = g.id;
      if (g.orient === 'h') div.style.top = `${g.pos * z}px`;
      else div.style.left = `${g.pos * z}px`;
      div.title = 'Glisser pour déplacer • Double-cliquer pour supprimer';
      layer.appendChild(div);
    });
  };

  /* --- SELECTION & POIGNÉES --- */
  Render.renderSelectionOverlay = function () {
    const overlay = document.getElementById('selection-overlay');
    const floatBar = document.getElementById('floating-actions');
    overlay.innerHTML = '';
    floatBar.hidden = true;

    const sel = State.getSelectedElements();
    const z = State.zoom;

    // Hover outline
    if (State.hoveredId && !State.selectedIds.includes(State.hoveredId) && !State.drawMode) {
      const hEl = State.getElement(State.hoveredId);
      if (hEl && !hEl.hidden) {
        const hb = document.createElement('div');
        hb.className = 'sel-hover-box';
        hb.style.left = `${hEl.x * z}px`;
        hb.style.top = `${hEl.y * z}px`;
        hb.style.width = `${hEl.w * z}px`;
        hb.style.height = `${hEl.h * z}px`;
        hb.style.transform = `rotate(${hEl.rotation || 0}deg)`;
        overlay.appendChild(hb);
      }
    }

    if (!sel.length || State.drawMode) return;

    if (sel.length === 1) {
      const el = sel[0];
      const box = document.createElement('div');
      box.className = 'sel-box' + (el.locked ? ' locked' : '');
      box.style.left = `${el.x * z}px`;
      box.style.top = `${el.y * z}px`;
      box.style.width = `${el.w * z}px`;
      box.style.height = `${el.h * z}px`;
      box.style.transform = `rotate(${el.rotation || 0}deg)`;

      if (!el.locked && State.editingTextId !== el.id && State.croppingId !== el.id) {
        const handles = [
          ['nw', 'corner h-nw'], ['ne', 'corner h-ne'], ['sw', 'corner h-sw'], ['se', 'corner h-se'],
          ['n', 'edge-h h-n'], ['s', 'edge-h h-s'], ['w', 'edge-v h-w'], ['e', 'edge-v h-e']
        ];
        handles.forEach(([dir, cls]) => {
          const h = document.createElement('div');
          h.className = `sel-handle ${cls}`;
          h.dataset.handle = dir;
          box.appendChild(h);
        });
        const rLine = document.createElement('div');
        rLine.className = 'sel-rotate-line';
        const rBtn = document.createElement('div');
        rBtn.className = 'sel-rotate-handle';
        rBtn.dataset.handle = 'rotate';
        rBtn.title = 'Faire pivoter (Maj = pas de 15°)';
        rBtn.innerHTML = Assets.UI_ICONS.rotate;
        box.appendChild(rLine);
        box.appendChild(rBtn);
      }
      overlay.appendChild(box);

      // Barre flottante au-dessus
      const cx = (el.x + el.w / 2) * z;
      const topY = el.y * z - 12;
      floatBar.style.left = `${Utils.clamp(cx, 70, State.project.width * z - 70)}px`;
      floatBar.style.top = `${Math.max(-24, topY)}px`;
      floatBar.innerHTML =
        `<button data-float="duplicate" title="Dupliquer (Ctrl+D)">${Assets.UI_ICONS.copy}</button>` +
        `<button data-float="lock" class="${el.locked ? 'active' : ''}" title="${el.locked ? 'Déverrouiller' : 'Verrouiller'}">${el.locked ? Assets.UI_ICONS.lock : Assets.UI_ICONS.unlock}</button>` +
        (el.locked ? '' : `<button data-float="delete" class="danger" title="Supprimer">${Assets.UI_ICONS.trash}</button>`) +
        `<button data-float="more" title="Plus d'options">${Assets.UI_ICONS.more}</button>`;
      floatBar.hidden = false;
    } else {
      // Multi-sélection
      const minX = Math.min(...sel.map((e) => e.x));
      const minY = Math.min(...sel.map((e) => e.y));
      const maxX = Math.max(...sel.map((e) => e.x + e.w));
      const maxY = Math.max(...sel.map((e) => e.y + e.h));

      sel.forEach((el) => {
        const mb = document.createElement('div');
        mb.className = 'sel-box multi-member';
        mb.style.left = `${el.x * z}px`;
        mb.style.top = `${el.y * z}px`;
        mb.style.width = `${el.w * z}px`;
        mb.style.height = `${el.h * z}px`;
        mb.style.transform = `rotate(${el.rotation || 0}deg)`;
        overlay.appendChild(mb);
      });

      const groupBox = document.createElement('div');
      groupBox.className = 'sel-box multi-bounds';
      groupBox.style.left = `${minX * z}px`;
      groupBox.style.top = `${minY * z}px`;
      groupBox.style.width = `${(maxX - minX) * z}px`;
      groupBox.style.height = `${(maxY - minY) * z}px`;
      overlay.appendChild(groupBox);

      const cx = ((minX + maxX) / 2) * z;
      floatBar.style.left = `${cx}px`;
      floatBar.style.top = `${Math.max(-24, minY * z - 12)}px`;
      const hasGroup = sel.some((e) => e.groupId);
      floatBar.innerHTML =
        `<button data-float="group" title="${hasGroup ? 'Dégrouper' : 'Grouper (Ctrl+G)'}">${Assets.UI_ICONS.group}</button>` +
        `<button data-float="duplicate" title="Dupliquer">${Assets.UI_ICONS.copy}</button>` +
        `<button data-float="delete" class="danger" title="Supprimer">${Assets.UI_ICONS.trash}</button>`;
      floatBar.hidden = false;
    }
  };

  /* --- BANDEAU DES PAGES EN BAS --- */
  Render.renderPagesStrip = function () {
    const strip = document.getElementById('pages-strip');
    const countLabel = document.getElementById('page-count-label');
    if (!strip || !State.project) return;
    strip.innerHTML = '';
    State.project.pages.forEach((pg, idx) => {
      const btn = document.createElement('button');
      btn.className = 'page-thumb' + (idx === State.activePageIndex ? ' active' : '');
      btn.title = pg.title || `Page ${idx + 1}`;
      btn.textContent = idx + 1;
      if (typeof pg.background === 'string' && !pg.background.startsWith('data:')) {
        btn.style.background = pg.background;
        btn.style.color = Utils.isLightColor(pg.background) ? '#0f172a' : '#ffffff';
      } else if (pg.background && pg.background.type === 'gradient') {
        btn.style.background = Utils.fillToCss(pg.background);
        btn.style.color = '#ffffff';
      }
      btn.addEventListener('click', () => {
        State.activePageIndex = idx;
        State.selectedIds = [];
        State.editingTextId = null;
        State.emit('all');
      });
      strip.appendChild(btn);
    });
    if (countLabel) {
      countLabel.textContent = `${State.activePageIndex + 1} / ${State.project.pages.length}`;
    }
  };

  /* --- RÈGLES --- */
  Render.renderRulers = function () {
    const wrap = document.getElementById('viewport-wrap');
    wrap.classList.toggle('no-rulers', !State.showRulers);
    if (!State.showRulers || !State.project) return;

    const rH = document.getElementById('ruler-h');
    const rV = document.getElementById('ruler-v');
    const host = document.getElementById('page-surface-host');
    const vp = document.getElementById('canvas-viewport');
    if (!rH || !rV || !host || !vp) return;

    const hRect = rH.getBoundingClientRect();
    const vRect = rV.getBoundingClientRect();
    const hostRect = host.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    rH.width = Math.max(1, Math.floor(hRect.width * dpr));
    rH.height = Math.max(1, Math.floor(hRect.height * dpr));
    rV.width = Math.max(1, Math.floor(vRect.width * dpr));
    rV.height = Math.max(1, Math.floor(vRect.height * dpr));

    const z = State.zoom;
    const step = z < 0.35 ? 200 : z < 0.7 ? 100 : z < 1.4 ? 50 : 25;
    const isDark = document.documentElement.dataset.theme === 'dark';
    const tickCol = isDark ? '#64748b' : '#94a3b8';
    const textCol = isDark ? '#cbd5e1' : '#475569';
    const originX = hostRect.left - hRect.left;
    const originY = hostRect.top - vRect.top;

    // Horizontale
    const ctxH = rH.getContext('2d');
    ctxH.scale(dpr, dpr);
    ctxH.clearRect(0, 0, hRect.width, hRect.height);
    ctxH.strokeStyle = tickCol;
    ctxH.fillStyle = textCol;
    ctxH.font = '600 9px Inter, sans-serif';
    const startH = Math.floor((-originX / z) / step) * step;
    const endH = Math.ceil(((hRect.width - originX) / z) / step) * step;
    for (let u = startH; u <= endH; u += step / 2) {
      const x = originX + u * z;
      if (x < -10 || x > hRect.width + 10) continue;
      const major = u % step === 0;
      ctxH.beginPath();
      ctxH.moveTo(Math.round(x) + 0.5, major ? 6 : 14);
      ctxH.lineTo(Math.round(x) + 0.5, hRect.height);
      ctxH.stroke();
      if (major) ctxH.fillText(String(u), x + 3, 12);
    }

    // Verticale
    const ctxV = rV.getContext('2d');
    ctxV.scale(dpr, dpr);
    ctxV.clearRect(0, 0, vRect.width, vRect.height);
    ctxV.strokeStyle = tickCol;
    ctxV.fillStyle = textCol;
    ctxV.font = '600 9px Inter, sans-serif';
    const startV = Math.floor((-originY / z) / step) * step;
    const endV = Math.ceil(((vRect.height - originY) / z) / step) * step;
    for (let u = startV; u <= endV; u += step / 2) {
      const y = originY + u * z;
      if (y < -10 || y > vRect.height + 10) continue;
      const major = u % step === 0;
      ctxV.beginPath();
      ctxV.moveTo(major ? 6 : 14, Math.round(y) + 0.5);
      ctxV.lineTo(vRect.width, Math.round(y) + 0.5);
      ctxV.stroke();
      if (major) {
        ctxV.save();
        ctxV.translate(11, y + 3);
        ctxV.rotate(-Math.PI / 2);
        ctxV.fillText(String(u), 0, 0);
        ctxV.restore();
      }
    }
  };

  /* --- BANDEAU DE MODE (DESSIN / RECADRAGE / FORMAT PAINTER) --- */
  Render.renderModeBanner = function () {
    const banner = document.getElementById('mode-banner');
    if (State.drawMode) {
      banner.hidden = false;
      banner.innerHTML = `<span>Mode Dessin actif (${State.drawSettings.tool === 'eraser' ? 'Gomme' : 'Tracé'}) — Dessinez directement sur l’affiche</span>` +
        `<button class="banner-confirm" id="btn-exit-draw">Terminer</button>`;
      document.getElementById('btn-exit-draw').onclick = () => {
        State.drawMode = false;
        App.switchTab('elements');
      };
    } else if (State.croppingId) {
      banner.hidden = false;
      banner.innerHTML = `<span>Mode Recadrage : glissez pour repositionner l'image dans son cadre</span>` +
        `<button class="banner-confirm" id="btn-exit-crop">Valider</button>`;
      document.getElementById('btn-exit-crop').onclick = () => {
        State.croppingId = null;
        State.pushHistory();
        State.emit('all');
      };
    } else if (State.formatClipboard) {
      banner.hidden = false;
      banner.innerHTML = `<span>Style copié : cliquez sur un élément cible pour l’appliquer</span>` +
        `<button id="btn-cancel-fp">Annuler</button>`;
      document.getElementById('btn-cancel-fp').onclick = () => {
        State.formatClipboard = null;
        State.emit('selection');
      };
    } else {
      banner.hidden = true;
    }
  };

  /* --- DÉCLENCHER APERÇU ANIMATION --- */
  Render.previewAnimation = function (elId, animId) {
    const node = document.querySelector(`.canvas-el[data-id="${elId}"]`);
    if (!node) return;
    Array.from(node.classList).forEach((c) => {
      if (c.startsWith('play-anim-')) node.classList.remove(c);
    });
    if (!animId || animId === 'none') return;
    void node.offsetWidth;
    node.classList.add(`play-anim-${animId}`);
    if (animId !== 'pulse' && animId !== 'float') {
      setTimeout(() => node.classList.remove(`play-anim-${animId}`), 1100);
    }
  };

  global.Render = Render;
})(window);
