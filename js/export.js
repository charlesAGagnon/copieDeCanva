(function (global) {
  'use strict';

  const Exporter = {};

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function ensureSvgStandalone(svgStr, w, h) {
    if (!svgStr) return '';
    let out = svgStr.trim();
    const openMatch = out.match(/^<svg\b[^>]*>/i);
    if (!openMatch) return out;
    let tag = openMatch[0];
    if (!/\bxmlns\s*=/i.test(tag)) {
      tag = tag.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (w && !/\bwidth\s*=/i.test(tag)) {
      tag = tag.replace(/^<svg\b/i, `<svg width="${Math.max(1, Math.round(w))}"`);
    }
    if (h && !/\bheight\s*=/i.test(tag)) {
      tag = tag.replace(/^<svg\b/i, `<svg height="${Math.max(1, Math.round(h))}"`);
    }
    return tag + out.slice(openMatch[0].length);
  }

  function svgToDataUrl(svgStr, w, h) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ensureSvgStandalone(svgStr, w, h));
  }

  function makeCanvasGradient(ctx, fill, w, h) {
    if (!fill || typeof fill !== 'object' || fill.type !== 'gradient') return fill || 'transparent';
    let grad;
    if (fill.kind === 'radial') {
      grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
    } else {
      const ang = ((fill.angle ?? 135) - 90) * (Math.PI / 180);
      const cx = w / 2, cy = h / 2;
      const len = (Math.abs(Math.cos(ang)) * w + Math.abs(Math.sin(ang)) * h) / 2;
      grad = ctx.createLinearGradient(
        cx - Math.cos(ang) * len, cy - Math.sin(ang) * len,
        cx + Math.cos(ang) * len, cy + Math.sin(ang) * len
      );
    }
    (fill.stops || []).forEach((s) => grad.addColorStop(Utils.clamp(s.pos / 100, 0, 1), s.color));
    return grad;
  }

  function wrapLines(ctx, text, maxW) {
    const out = [];
    const paras = String(text || '').split('\n');
    for (const para of paras) {
      if (!para.trim()) { out.push(''); continue; }
      const words = para.split(' ');
      let line = '';
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxW && line) {
          out.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) out.push(line);
    }
    return out;
  }

  function clipFramePath(ctx, type, w, h) {
    ctx.beginPath();
    if (type === 'circle') {
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (type === 'rounded') {
      const r = Math.min(w, h) * 0.18;
      ctx.roundRect(0, 0, w, h, r);
    } else if (type === 'diamond') {
      ctx.moveTo(w / 2, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w / 2, h); ctx.lineTo(0, h / 2); ctx.closePath();
    } else if (type === 'hexagon') {
      const pts = [[0.5,0],[0.95,0.25],[0.95,0.75],[0.5,1],[0.05,0.75],[0.05,0.25]];
      pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px * w, py * h) : ctx.lineTo(px * w, py * h));
      ctx.closePath();
    } else if (type === 'star') {
      const pts = [[0.5,0],[0.61,0.35],[0.98,0.35],[0.68,0.57],[0.79,0.91],[0.5,0.70],[0.21,0.91],[0.32,0.57],[0.02,0.35],[0.39,0.35]];
      pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px * w, py * h) : ctx.lineTo(px * w, py * h));
      ctx.closePath();
    } else if (type === 'arch') {
      const r = Math.min(w / 2, h * 0.45);
      ctx.moveTo(0, h);
      ctx.lineTo(0, r);
      ctx.arc(w / 2, r, w / 2, Math.PI, 0, false);
      ctx.lineTo(w, h);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
  }

  /* --- RENDU D'UNE PAGE EN <canvas> HAUTE RÉSOLUTION --- */
  Exporter.renderPageToCanvas = async function (page, width, height, opts = {}) {
    const scale = opts.scale || 1;
    const transparent = !!opts.transparent;
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch {}
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1. Fond de page
    if (!transparent) {
      const bg = page.background;
      if (!bg) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      } else if (typeof bg === 'string') {
        if (bg.startsWith('data:') || bg.startsWith('blob:') || bg.startsWith('http')) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          const img = await loadImage(bg);
          if (img) drawImageCover(ctx, img, 0, 0, width, height);
        } else {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, width, height);
        }
      } else if (bg.type === 'gradient') {
        ctx.fillStyle = makeCanvasGradient(ctx, bg, width, height);
        ctx.fillRect(0, 0, width, height);
      } else if (bg.type === 'image') {
        const img = await loadImage(bg.src);
        if (img) {
          ctx.save();
          ctx.filter = Utils.getFilterCss(bg.filters);
          drawImageCover(ctx, img, 0, 0, width, height);
          ctx.restore();
        }
      }
    }

    // 2. Éléments
    for (const el of (page.elements || [])) {
      if (el.hidden) continue;
      ctx.save();
      ctx.globalAlpha = Utils.clamp(el.opacity ?? 1, 0, 1);
      ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
      ctx.rotate(((el.rotation || 0) * Math.PI) / 180);
      ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
      ctx.translate(-el.w / 2, -el.h / 2);

      if (el.shadow && el.shadow.enabled && el.type !== 'text') {
        ctx.shadowColor = el.shadow.color || '#000000';
        ctx.shadowBlur = el.shadow.blur || 14;
        ctx.shadowOffsetX = el.shadow.offsetX || 0;
        ctx.shadowOffsetY = el.shadow.offsetY || 6;
      }

      if (el.type === 'shape') {
        const svgStr = Render.buildShapeSvg(el, 'exp');
        const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
        if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
      } else if (el.type === 'sticker') {
        const stk = Assets.STICKERS.find((s) => s.id === el.stickerId);
        const svgStr = stk ? stk.svg : (el.svg || '');
        if (svgStr) {
          const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
          if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
        }
      } else if (el.type === 'icon') {
        const ico = Assets.POSTER_ICONS.find((i) => i.id === el.iconId);
        if (ico) {
          const colored = ico.svg.replace(/currentColor/g, el.color || '#0f172a');
          const img = await loadImage(svgToDataUrl(colored, el.w, el.h));
          if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
        }
      } else if (el.type === 'draw') {
        const cap = el.brushType === 'highlighter' ? 'square' : 'round';
        const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${el.w}" height="${el.h}" viewBox="0 0 ${el.vw || el.w} ${el.vh || el.h}" preserveAspectRatio="none">` +
          `<path d="${el.pathData}" fill="none" stroke="${Utils.escapeXml(el.stroke || '#7c3aed')}" stroke-width="${el.strokeWidth || 6}" stroke-linecap="${cap}" stroke-linejoin="round"/></svg>`;
        if (el.brushType === 'neon') { ctx.shadowColor = el.stroke; ctx.shadowBlur = 14; }
        const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
        if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
      } else if (el.type === 'qr') {
        const svgStr = Utils.renderQRSvg(el.qrText || 'https://atelier.local', el.fg || '#0f172a', el.bg || '#ffffff', 2);
        ctx.save();
        if (el.cornerRadius) { ctx.beginPath(); ctx.roundRect(0, 0, el.w, el.h, el.cornerRadius); ctx.clip(); }
        const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
        if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
        ctx.restore();
      } else if (el.type === 'chart') {
        const svgStr = Render.buildChartSvg(el);
        const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
        if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
      } else if (el.type === 'image') {
        const img = await loadImage(el.src);
        if (img) {
          ctx.save();
          if (el.mask && el.mask !== 'none') {
            clipFramePath(ctx, el.mask, el.w, el.h);
            ctx.clip();
          } else if (el.cornerRadius) {
            ctx.beginPath();
            ctx.roundRect(0, 0, el.w, el.h, el.cornerRadius);
            ctx.clip();
          }
          ctx.filter = Utils.getFilterCss(el.filters);
          const z = el.zoom || 1;
          ctx.translate(el.w / 2 + (el.panX || 0), el.h / 2 + (el.panY || 0));
          ctx.scale(z, z);
          ctx.translate(-el.w / 2, -el.h / 2);
          drawImageCover(ctx, img, 0, 0, el.w, el.h);
          ctx.restore();
        }
      } else if (el.type === 'frame') {
        const fdef = Assets.FRAMES.find((f) => f.id === el.frameType) || Assets.FRAMES[0];
        let padL = 0, padT = 0, padR = 0, padB = 0;
        if (fdef.style === 'polaroid') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, el.w, el.h);
          padL = 12; padT = 12; padR = 12; padB = 42;
        }
        const iw = el.w - padL - padR, ih = el.h - padT - padB;
        ctx.save();
        ctx.translate(padL, padT);
        clipFramePath(ctx, el.frameType, iw, ih);
        ctx.clip();
        if (el.src) {
          const img = await loadImage(el.src);
          if (img) {
            ctx.filter = Utils.getFilterCss(el.filters);
            const z = el.zoom || 1;
            ctx.translate(iw / 2 + (el.panX || 0), ih / 2 + (el.panY || 0));
            ctx.scale(z, z);
            ctx.translate(-iw / 2, -ih / 2);
            drawImageCover(ctx, img, 0, 0, iw, ih);
          }
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, ih);
          g.addColorStop(0, '#bae6fd'); g.addColorStop(0.55, '#bbf7d0'); g.addColorStop(1, '#4ade80');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, iw, ih);
        }
        ctx.restore();
      } else if (el.type === 'table') {
        drawTableCanvas(ctx, el);
      } else if (el.type === 'text') {
        if (el.curve && Math.abs(el.curve) > 1) {
          const svgStr = Render.buildCurvedTextSvg(el);
          const img = await loadImage(svgToDataUrl(svgStr, el.w, el.h));
          if (img) ctx.drawImage(img, 0, 0, el.w, el.h);
        } else {
          drawTextCanvas(ctx, el);
        }
      }

      ctx.restore();
    }

    return canvas;
  };

  function drawImageCover(ctx, img, x, y, w, h) {
    const ir = img.width / Math.max(1, img.height);
    const br = w / Math.max(1, h);
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (ir > br) {
      sw = img.height * br;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / br;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawTableCanvas(ctx, el) {
    const data = el.data || [];
    const rows = data.length;
    if (!rows) return;
    const cols = data[0].length || 1;
    const cw = el.w / cols;
    const rh = el.h / rows;
    ctx.font = `600 ${el.fontSize || 16}px Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    data.forEach((row, ri) => {
      row.forEach((cell, ci) => {
        const x = ci * cw, y = ri * rh;
        ctx.fillStyle = ri === 0 ? (el.headerBg || '#7c3aed') : (el.cellBg || '#ffffff');
        ctx.fillRect(x, y, cw, rh);
        ctx.strokeStyle = el.borderColor || '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cw, rh);
        ctx.fillStyle = ri === 0 ? (el.headerColor || '#ffffff') : (el.cellColor || '#0f172a');
        ctx.font = `${ri === 0 ? '700' : '500'} ${el.fontSize || 16}px Inter, sans-serif`;
        ctx.save();
        ctx.beginPath(); ctx.rect(x + 6, y, cw - 12, rh); ctx.clip();
        ctx.fillText(String(cell ?? ''), x + 8, y + rh / 2);
        ctx.restore();
      });
    });
  }

  function drawTextCanvas(ctx, el) {
    const ff = Assets.getFontFamily(el.fontFamily);
    const fs = el.fontSize || 24;
    const fw = el.fontWeight || '700';
    const fst = el.fontStyle || 'normal';
    ctx.font = `${fst} ${fw} ${fs}px ${ff}`;
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) {
      try { ctx.letterSpacing = `${el.letterSpacing || 0}px`; } catch {}
    }

    let raw = Render.formatTextLines(el);
    if (el.textTransform === 'uppercase') raw = raw.toUpperCase();
    else if (el.textTransform === 'lowercase') raw = raw.toLowerCase();

    const padX = el.effect === 'background' ? (el.bgPadding ?? 10) * 1.4 : 4;
    const lines = wrapLines(ctx, raw, Math.max(20, el.w - padX * 2));
    const lh = fs * (el.lineHeight ?? 1.15);
    const totalH = lines.length * lh;
    let startY = (el.h - totalH) / 2 + lh / 2;

    const align = el.align || 'center';
    const tx = align === 'left' ? padX : align === 'right' ? el.w - padX : el.w / 2;
    ctx.textAlign = align === 'justify' ? 'left' : align;

    // Badge d'arrière-plan
    if (el.effect === 'background') {
      const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width), 20);
      const bp = el.bgPadding ?? 10;
      const bw = maxLineW + bp * 2.8;
      const bh = totalH + bp * 1.8;
      const bx = align === 'left' ? 0 : align === 'right' ? el.w - bw : (el.w - bw) / 2;
      const by = (el.h - bh) / 2;
      ctx.fillStyle = el.effectColor || '#7c3aed';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, el.bgRadius ?? 12);
      ctx.fill();
    }

    lines.forEach((line, i) => {
      const y = startY + i * lh;
      const eff = el.effect || 'none';
      const ec = el.effectColor || '#000000';
      ctx.save();
      if (eff === 'shadow') { ctx.shadowColor = ec; ctx.shadowBlur = 10; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4; }
      if (eff === 'lift') { ctx.shadowColor = 'rgba(0,0,0,0.48)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; }
      if (eff === 'neon') { ctx.shadowColor = ec; ctx.shadowBlur = 26; }
      if (eff === 'echo') {
        ctx.fillStyle = Utils.hexToRgba(ec, 0.35);
        ctx.fillText(line, tx + 8, y + 8);
        ctx.fillStyle = Utils.hexToRgba(ec, 0.78);
        ctx.fillText(line, tx + 4, y + 4);
      }
      if (eff === 'outline') {
        ctx.strokeStyle = ec;
        ctx.lineWidth = Math.max(2, fs / 14);
        ctx.lineJoin = 'round';
        ctx.strokeText(line, tx, y);
      }
      if (eff === 'hollow') {
        ctx.strokeStyle = el.color || '#0f172a';
        ctx.lineWidth = Math.max(1.5, fs / 24);
        ctx.strokeText(line, tx, y);
      } else {
        ctx.fillStyle = el.color || '#0f172a';
        ctx.fillText(line, tx, y);
      }

      if (el.textDecoration === 'underline' || el.textDecoration === 'line-through') {
        const mw = ctx.measureText(line).width;
        const lx = align === 'left' ? tx : align === 'right' ? tx - mw : tx - mw / 2;
        const ly = el.textDecoration === 'underline' ? y + fs * 0.42 : y;
        ctx.strokeStyle = el.color || '#0f172a';
        ctx.lineWidth = Math.max(1.5, fs / 18);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + mw, ly);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  /* --- EXPORT SVG VECTORIEL --- */
  Exporter.exportSVG = function (page, width, height) {
    let defs = '';
    let content = '';
    const bg = page.background;
    if (!bg) content += `<rect width="${width}" height="${height}" fill="#ffffff"/>`;
    else if (typeof bg === 'string') {
      if (bg.startsWith('data:')) content += `<image href="${bg}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`;
      else content += `<rect width="${width}" height="${height}" fill="${Utils.escapeXml(bg)}"/>`;
    } else if (bg.type === 'gradient') {
      defs += Utils.fillToSvgDef(bg, 'pagebg') || '';
      content += `<rect width="${width}" height="${height}" fill="url(#pagebg)"/>`;
    } else if (bg.type === 'image') {
      content += `<image href="${bg.src}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`;
    }

    (page.elements || []).forEach((el) => {
      if (el.hidden) return;
      const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
      const tr = `translate(${cx},${cy}) rotate(${el.rotation || 0}) scale(${el.flipX ? -1 : 1},${el.flipY ? -1 : 1}) translate(${-el.w / 2},${-el.h / 2})`;
      let inner = '';
      if (el.type === 'shape') {
        inner = Render.buildShapeSvg(el, 'svgex');
      } else if (el.type === 'sticker') {
        const s = Assets.STICKERS.find((x) => x.id === el.stickerId);
        if (s) inner = ensureSvgStandalone(s.svg, el.w, el.h);
      } else if (el.type === 'table') {
        const data = el.data || [];
        const rows = data.length;
        if (rows) {
          const cols = data[0].length || 1;
          const cw = el.w / cols, rh = el.h / rows;
          inner = data.map((row, ri) => row.map((cell, ci) => {
            const fill = ri === 0 ? (el.headerBg || '#7c3aed') : (el.cellBg || '#ffffff');
            const col = ri === 0 ? (el.headerColor || '#ffffff') : (el.cellColor || '#0f172a');
            return `<rect x="${ci * cw}" y="${ri * rh}" width="${cw}" height="${rh}" fill="${Utils.escapeXml(fill)}" stroke="${Utils.escapeXml(el.borderColor || '#cbd5e1')}"/>` +
                   `<text x="${ci * cw + 8}" y="${ri * rh + rh / 2 + 5}" fill="${Utils.escapeXml(col)}" font-family="Inter,sans-serif" font-size="${el.fontSize || 16}" font-weight="${ri === 0 ? 700 : 500}">${Utils.escapeXml(cell)}</text>`;
          }).join('')).join('');
        }
      } else if (el.type === 'icon') {
        const i = Assets.POSTER_ICONS.find((x) => x.id === el.iconId);
        if (i) inner = i.svg.replace(/currentColor/g, el.color || '#0f172a').replace('<svg ', `<svg width="${el.w}" height="${el.h}" `);
      } else if (el.type === 'qr') {
        inner = Utils.renderQRSvg(el.qrText, el.fg, el.bg, 2).replace('<svg ', `<svg width="${el.w}" height="${el.h}" `);
      } else if (el.type === 'chart') {
        inner = Render.buildChartSvg(el).replace('<svg ', `<svg width="${el.w}" height="${el.h}" `);
      } else if (el.type === 'draw') {
        inner = `<svg viewBox="0 0 ${el.vw || el.w} ${el.vh || el.h}" width="${el.w}" height="${el.h}"><path d="${el.pathData}" fill="none" stroke="${Utils.escapeXml(el.stroke)}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      } else if (el.type === 'image' && el.src) {
        inner = `<image href="${el.src}" width="${el.w}" height="${el.h}" preserveAspectRatio="xMidYMid slice"/>`;
      } else if (el.type === 'text') {
        if (el.curve && Math.abs(el.curve) > 1) {
          inner = Render.buildCurvedTextSvg(el);
        } else {
          const ff = Assets.getFontFamily(el.fontFamily);
          const lines = Render.formatTextLines(el).split('\n');
          const lh = el.fontSize * (el.lineHeight ?? 1.15);
          const sy = (el.h - lines.length * lh) / 2 + lh * 0.72;
          const anchor = el.align === 'left' ? 'start' : el.align === 'right' ? 'end' : 'middle';
          const tx = el.align === 'left' ? 4 : el.align === 'right' ? el.w - 4 : el.w / 2;
          inner = lines.map((l, idx) =>
            `<text x="${tx}" y="${sy + idx * lh}" text-anchor="${anchor}" fill="${Utils.escapeXml(el.color)}" font-family="${Utils.escapeXml(ff)}" font-size="${el.fontSize}" font-weight="${el.fontWeight}" font-style="${el.fontStyle}" letter-spacing="${el.letterSpacing || 0}">${Utils.escapeXml(l)}</text>`
          ).join('');
        }
      }
      content += `<g transform="${tr}" opacity="${el.opacity ?? 1}">${inner}</g>`;
    });

    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      (defs ? `<defs>${defs}</defs>` : '') + content + '</svg>';
  };

  /* --- POINT D'ENTRÉE PRINCIPAL D'EXPORT --- */
  Exporter.run = async function (opts) {
    // opts: { format: 'png'|'jpeg'|'webp'|'svg'|'pdf'|'json', scale: 1|2|3, quality: 0.92, transparent: false, scope: 'current'|'all' }
    const prj = State.project;
    if (!prj) return;
    const baseName = Utils.slugify(prj.title);

    if (opts.format === 'json') {
      const blob = new Blob([JSON.stringify(prj, null, 2)], { type: 'application/json' });
      Utils.downloadBlob(blob, `${baseName}.atelier.json`);
      Utils.toast('Projet JSON téléchargé', 'success');
      return;
    }

    const pages = opts.scope === 'all' ? prj.pages : [State.activePage()];

    if (opts.format === 'svg') {
      pages.forEach((pg, i) => {
        const svg = Exporter.exportSVG(pg, prj.width, prj.height);
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const suffix = pages.length > 1 ? `-page-${i + 1}` : '';
        Utils.downloadBlob(blob, `${baseName}${suffix}.svg`);
      });
      Utils.toast('Export SVG réussi !', 'success');
      return;
    }

    if (opts.format === 'pdf') {
      const pdfPages = [];
      for (const pg of pages) {
        const cv = await Exporter.renderPageToCanvas(pg, prj.width, prj.height, { scale: opts.scale || 2, transparent: false });
        const dataUrl = cv.toDataURL('image/jpeg', opts.quality || 0.92);
        pdfPages.push({
          jpegBytes: Utils.dataUrlToBytes(dataUrl),
          imgW: cv.width,
          imgH: cv.height,
          ptW: (prj.width / 96) * 72,
          ptH: (prj.height / 96) * 72
        });
      }
      const pdfBlob = Utils.buildPdfBlob(pdfPages);
      Utils.downloadBlob(pdfBlob, `${baseName}.pdf`);
      Utils.toast(`PDF exporté (${pages.length} page${pages.length > 1 ? 's' : ''}) !`, 'success');
      return;
    }

    const mime = opts.format === 'jpeg' ? 'image/jpeg' : opts.format === 'webp' ? 'image/webp' : 'image/png';
    const ext = opts.format === 'jpeg' ? 'jpg' : opts.format;
    for (let i = 0; i < pages.length; i++) {
      const cv = await Exporter.renderPageToCanvas(pages[i], prj.width, prj.height, {
        scale: opts.scale || 2,
        transparent: opts.format === 'png' && !!opts.transparent
      });
      const url = cv.toDataURL(mime, opts.quality || 0.92);
      const suffix = pages.length > 1 ? `-page-${i + 1}` : '';
      Utils.downloadDataUrl(url, `${baseName}${suffix}.${ext}`);
    }
    Utils.toast(`Export ${ext.toUpperCase()} réussi !`, 'success');
  };

  global.Exporter = Exporter;
})(window);
