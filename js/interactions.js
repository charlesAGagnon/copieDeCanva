(function (global) {
  'use strict';

  const Interactions = {};
  let spaceDown = false;
  let drawPoints = [];
  let isDrawing = false;

  function clientToPage(clientX, clientY) {
    const host = document.getElementById('page-surface-host');
    const r = host.getBoundingClientRect();
    return {
      x: (clientX - r.left) / State.zoom,
      y: (clientY - r.top) / State.zoom
    };
  }

  function showTooltip(clientX, clientY, text) {
    const tt = document.getElementById('transform-tooltip');
    const host = document.getElementById('page-surface-host').getBoundingClientRect();
    tt.textContent = text;
    tt.style.left = `${clientX - host.left + 14}px`;
    tt.style.top = `${clientY - host.top - 26}px`;
    tt.hidden = false;
  }

  function hideTooltip() {
    document.getElementById('transform-tooltip').hidden = true;
  }

  function showSmartGuides(guides) {
    const layer = document.getElementById('smart-guides-layer');
    layer.innerHTML = '';
    const z = State.zoom;
    guides.forEach((g) => {
      const div = document.createElement('div');
      div.className = `smart-guide ${g.axis}${g.dashed ? ' dashed' : ''}`;
      if (g.axis === 'v') div.style.left = `${g.pos * z}px`;
      else div.style.top = `${g.pos * z}px`;
      layer.appendChild(div);
    });
  }

  function clearSmartGuides() {
    const layer = document.getElementById('smart-guides-layer');
    if (layer) layer.innerHTML = '';
  }

  function computeSnap(el, others, pw, ph, guides) {
    const thresh = 6 / State.zoom;
    const xTargets = [
      { pos: 0, dashed: false },
      { pos: pw / 2, dashed: false },
      { pos: pw, dashed: false },
      { pos: pw * 0.055, dashed: true },
      { pos: pw * 0.945, dashed: true }
    ];
    const yTargets = [
      { pos: 0, dashed: false },
      { pos: ph / 2, dashed: false },
      { pos: ph, dashed: false },
      { pos: ph * 0.055, dashed: true },
      { pos: ph * 0.945, dashed: true }
    ];
    guides.forEach((ug) => {
      if (ug.orient === 'v') xTargets.push({ pos: ug.pos, dashed: true });
      else yTargets.push({ pos: ug.pos, dashed: true });
    });
    others.forEach((o) => {
      xTargets.push({ pos: o.x }, { pos: o.x + o.w / 2 }, { pos: o.x + o.w });
      yTargets.push({ pos: o.y }, { pos: o.y + o.h / 2 }, { pos: o.y + o.h });
    });

    let snapDx = 0, bestX = thresh + 1, xGuide = null;
    const myXs = [el.x, el.x + el.w / 2, el.x + el.w];
    for (const mx of myXs) {
      for (const t of xTargets) {
        const d = Math.abs(mx - t.pos);
        if (d < bestX) { bestX = d; snapDx = t.pos - mx; xGuide = { axis: 'v', pos: t.pos, dashed: !!t.dashed }; }
      }
    }

    let snapDy = 0, bestY = thresh + 1, yGuide = null;
    const myYs = [el.y, el.y + el.h / 2, el.y + el.h];
    for (const my of myYs) {
      for (const t of yTargets) {
        const d = Math.abs(my - t.pos);
        if (d < bestY) { bestY = d; snapDy = t.pos - my; yGuide = { axis: 'h', pos: t.pos, dashed: !!t.dashed }; }
      }
    }

    if (State.showGrid && bestX > thresh) {
      const gx = Math.round(el.x / State.gridSize) * State.gridSize;
      if (Math.abs(el.x - gx) < thresh) snapDx = gx - el.x;
    }
    if (State.showGrid && bestY > thresh) {
      const gy = Math.round(el.y / State.gridSize) * State.gridSize;
      if (Math.abs(el.y - gy) < thresh) snapDy = gy - el.y;
    }

    const active = [];
    if (xGuide) active.push(xGuide);
    if (yGuide) active.push(yGuide);
    return { dx: snapDx, dy: snapDy, active };
  }

  /* --- AJUSTEMENT DU ZOOM --- */
  Interactions.fitZoom = function () {
    const vp = document.getElementById('canvas-viewport');
    if (!vp || !State.project) return;
    const availW = Math.max(200, vp.clientWidth - 150);
    const availH = Math.max(200, vp.clientHeight - 170);
    const z = Math.min(availW / State.project.width, availH / State.project.height, 1.3);
    State.zoom = Utils.clamp(Utils.round(z, 2), 0.15, 3);
    Render.renderCanvas();
  };

  /* --- DÉMARRAGE D'ÉDITION DE TEXTE INLINE --- */
  Interactions.startTextEdit = function (elId) {
    const el = State.getElement(elId);
    if (!el || el.type !== 'text' || el.locked) return;
    State.editingTextId = elId;
    State.selectedIds = [elId];
    Render.renderCanvas();
    const editor = document.querySelector(`.canvas-el[data-id="${elId}"] [data-editor="true"]`);
    if (editor) {
      editor.focus();
      const range = document.createRange();
      range.selectNodeContents(editor);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      editor.addEventListener('input', () => {
        el.text = editor.innerText.replace(/\r/g, '');
        el.name = el.text.slice(0, 22).replace(/\n/g, ' ') || 'Texte';
      });
      editor.addEventListener('blur', () => {
        if (State.editingTextId === elId) {
          State.editingTextId = null;
          State.pushHistory();
          State.emit('all');
        }
      });
    }
  };

  /* --- INITIALISATION --- */
  Interactions.init = function () {
    const viewport = document.getElementById('canvas-viewport');
    const host = document.getElementById('page-surface-host');
    const drawSvg = document.getElementById('draw-preview-svg');
    const marqueeBox = document.getElementById('marquee-box');

    // Espace pour déplacer la vue
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !isTypingInField(e.target) && !State.editingTextId) {
        spaceDown = true;
        viewport.classList.add('panning');
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        spaceDown = false;
        viewport.classList.remove('panning', 'panning-active');
      }
    });

    // Pan + Règles au scroll
    viewport.addEventListener('scroll', () => Render.renderRulers());
    window.addEventListener('resize', Utils.debounce(() => Render.renderRulers(), 60));

    // Ctrl + Molette = Zoom
    viewport.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        State.zoom = Utils.clamp(Utils.round(State.zoom * factor, 2), 0.1, 4);
        Render.renderCanvas();
      }
    }, { passive: false });

    // Hover outline
    host.addEventListener('mousemove', (e) => {
      if (State.drawMode) return;
      const node = e.target.closest('.canvas-el');
      const next = node ? node.dataset.id : null;
      if (next !== State.hoveredId) {
        State.hoveredId = next;
        Render.renderSelectionOverlay();
      }
    });
    host.addEventListener('mouseleave', () => {
      if (State.hoveredId) { State.hoveredId = null; Render.renderSelectionOverlay(); }
    });

    // Double-clic : édition texte ou recadrage image
    host.addEventListener('dblclick', (e) => {
      const guide = e.target.closest('.user-guide');
      if (guide) {
        const pg = State.activePage();
        pg.guides = (pg.guides || []).filter((g) => g.id !== guide.dataset.guideId);
        State.pushHistory();
        Render.renderUserGuides();
        return;
      }
      const node = e.target.closest('.canvas-el');
      if (!node) return;
      const el = State.getElement(node.dataset.id);
      if (!el || el.locked) return;
      if (el.type === 'text') {
        Interactions.startTextEdit(el.id);
      } else if (el.type === 'image' || (el.type === 'frame' && el.src)) {
        State.croppingId = el.id;
        State.emit('all');
      } else if (el.type === 'table') {
        Modals.openTableEditor(el.id);
      } else if (el.type === 'chart') {
        Modals.openChartEditor(el.id);
      } else if (el.type === 'qr') {
        Modals.openQREditor(el.id);
      }
    });

    // Souris principale sur le viewport (Drag / Resize / Rotate / Marquee / Pan / Crop / Draw)
    viewport.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return; // clic droit géré par contextmenu
      if (e.target.closest('.floating-actions') || e.target.closest('.page-header-bar') || e.target.closest('.add-page-below-btn')) return;

      // Mode Pan (Espace ou clic molette)
      if (spaceDown || e.button === 1) {
        e.preventDefault();
        viewport.classList.add('panning-active');
        const startX = e.clientX, startY = e.clientY;
        const sl = viewport.scrollLeft, st = viewport.scrollTop;
        const move = (ev) => {
          viewport.scrollLeft = sl - (ev.clientX - startX);
          viewport.scrollTop = st - (ev.clientY - startY);
        };
        const up = () => {
          viewport.classList.remove('panning-active');
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        return;
      }

      // Déplacement d'un repère utilisateur
      const guideNode = e.target.closest('.user-guide');
      if (guideNode) {
        e.preventDefault();
        const pg = State.activePage();
        const g = (pg.guides || []).find((x) => x.id === guideNode.dataset.guideId);
        if (!g) return;
        const move = (ev) => {
          const p = clientToPage(ev.clientX, ev.clientY);
          g.pos = Math.round(g.orient === 'h' ? p.y : p.x);
          Render.renderUserGuides();
          showTooltip(ev.clientX, ev.clientY, `${g.pos} px`);
        };
        const up = () => {
          hideTooltip();
          if (g.pos < 0 || (g.orient === 'h' ? g.pos > State.project.height : g.pos > State.project.width)) {
            pg.guides = pg.guides.filter((x) => x.id !== g.id);
            Render.renderUserGuides();
          }
          State.pushHistory();
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        return;
      }

      // Mode Dessin
      if (State.drawMode && e.target.closest('#page-surface-host')) {
        e.preventDefault();
        startFreehandDraw(e, drawSvg);
        return;
      }

      // Poignées de redimensionnement ou rotation
      const handleEl = e.target.closest('[data-handle]');
      if (handleEl && State.selectedIds.length === 1) {
        e.preventDefault();
        const el = State.getElement(State.selectedIds[0]);
        if (!el || el.locked) return;
        const hType = handleEl.dataset.handle;
        if (hType === 'rotate') startRotate(e, el);
        else startResize(e, el, hType);
        return;
      }

      // Clic sur un élément
      const elNode = e.target.closest('.canvas-el');
      if (elNode) {
        const id = elNode.dataset.id;
        if (State.editingTextId === id) return; // Laisser la sélection texte native
        if (State.formatClipboard) {
          e.preventDefault();
          State.applyFormatStyle(id);
          return;
        }
        const el = State.getElement(id);
        if (!el) return;

        // Mode recadrage d'image (pan inside frame)
        if (State.croppingId === id) {
          e.preventDefault();
          const sx = e.clientX, sy = e.clientY;
          const ox = el.panX || 0, oy = el.panY || 0;
          const move = (ev) => {
            el.panX = Math.round(ox + (ev.clientX - sx) / State.zoom);
            el.panY = Math.round(oy + (ev.clientY - sy) / State.zoom);
            Render.renderCanvas();
          };
          const up = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
          };
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', up);
          return;
        }

        e.preventDefault();
        Popovers.close();

        if (e.shiftKey) {
          if (State.selectedIds.includes(id)) {
            State.select(State.selectedIds.filter((x) => x !== id), { raw: true });
          } else {
            State.select([...State.selectedIds, id], { raw: true });
          }
          return;
        }

        if (!State.selectedIds.includes(id)) {
          State.select([id]);
        }

        // Alt + Glisser = dupliquer immédiatement
        if (e.altKey && !el.locked) {
          State.duplicateSelected();
        }

        startMove(e);
        return;
      }

      // Clic dans le vide → Désélection & sélection lasso (marquee)
      if (!e.target.closest('.popover-layer')) {
        Popovers.close();
        if (State.editingTextId) {
          document.activeElement?.blur();
          State.editingTextId = null;
        }
        if (State.croppingId) {
          State.croppingId = null;
        }
        State.select([]);
        if (e.target.closest('#page-surface-host')) {
          startMarquee(e, marqueeBox);
        }
      }
    });

    // Glisser depuis les règles pour créer un repère
    document.getElementById('ruler-h').addEventListener('pointerdown', (e) => createGuideFromRuler(e, 'h'));
    document.getElementById('ruler-v').addEventListener('pointerdown', (e) => createGuideFromRuler(e, 'v'));

    // Barre d'actions flottante
    document.getElementById('floating-actions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-float]');
      if (!btn) return;
      const act = btn.dataset.float;
      if (act === 'duplicate') State.duplicateSelected();
      if (act === 'delete') State.deleteSelected();
      if (act === 'group') {
        const hasG = State.getSelectedElements().some((x) => x.groupId);
        if (hasG) State.ungroupSelected();
        else State.groupSelected();
      }
      if (act === 'lock') {
        State.getSelectedElements().forEach((x) => { x.locked = !x.locked; });
        State.pushHistory();
        State.emit('all');
      }
      if (act === 'more') {
        const r = btn.getBoundingClientRect();
        App.openContextMenu(r.left, r.bottom + 4, State.selectedIds[0]);
      }
    });

    // Déposer une image importée directement sur le canevas ou sur un cadre
    host.addEventListener('dragover', (e) => {
      e.preventDefault();
      host.querySelectorAll('.frame-drop-target').forEach((n) => n.classList.remove('frame-drop-target'));
      const node = e.target.closest('.canvas-el.el-frame');
      if (node) node.classList.add('frame-drop-target');
    });
    host.addEventListener('drop', (e) => {
      e.preventDefault();
      host.querySelectorAll('.frame-drop-target').forEach((n) => n.classList.remove('frame-drop-target'));
      const assetSrc = e.dataTransfer.getData('text/atelier-image');
      const files = e.dataTransfer.files;
      const frameNode = e.target.closest('.canvas-el.el-frame');
      const pt = clientToPage(e.clientX, e.clientY);

      if (assetSrc) {
        if (frameNode) {
          const el = State.getElement(frameNode.dataset.id);
          if (el) { el.src = assetSrc; State.pushHistory(); State.emit('all'); return; }
        }
        App.insertImageFromSrc(assetSrc, 'Image', pt.x, pt.y);
      } else if (files && files.length) {
        App.handleImageFiles(files, frameNode ? frameNode.dataset.id : null);
      }
    });
  };

  function startMove(e) {
    const sel = State.getSelectedElements().filter((x) => !x.locked);
    if (!sel.length) return;
    const startP = clientToPage(e.clientX, e.clientY);
    const origins = sel.map((el) => ({ el, x: el.x, y: el.y }));
    const pg = State.activePage();
    const selSet = new Set(sel.map((x) => x.id));
    const others = pg.elements.filter((x) => !selSet.has(x.id) && !x.hidden);
    let moved = false;

    const move = (ev) => {
      const p = clientToPage(ev.clientX, ev.clientY);
      let dx = p.x - startP.x;
      let dy = p.y - startP.y;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved = true;
      if (ev.shiftKey) {
        if (Math.abs(dx) > Math.abs(dy)) dy = 0;
        else dx = 0;
      }

      if (origins.length === 1 && State.snapEnabled && !ev.ctrlKey) {
        const probe = { x: origins[0].x + dx, y: origins[0].y + dy, w: origins[0].el.w, h: origins[0].el.h };
        const snap = computeSnap(probe, others, State.project.width, State.project.height, pg.guides || []);
        dx += snap.dx;
        dy += snap.dy;
        showSmartGuides(snap.active);
      } else {
        clearSmartGuides();
      }

      origins.forEach(({ el, x, y }) => {
        el.x = Math.round(x + dx);
        el.y = Math.round(y + dy);
        const node = document.querySelector(`.canvas-el[data-id="${el.id}"]`);
        if (node) {
          node.style.left = `${el.x}px`;
          node.style.top = `${el.y}px`;
        }
      });
      Render.renderSelectionOverlay();
      if (origins.length === 1) {
        showTooltip(ev.clientX, ev.clientY, `X:${origins[0].el.x}  Y:${origins[0].el.y}`);
      }
    };

    const up = () => {
      clearSmartGuides();
      hideTooltip();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (moved) {
        State.pushHistory();
        State.emit('layers');
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startResize(e, el, handle) {
    const startP = clientToPage(e.clientX, e.clientY);
    const orig = { x: el.x, y: el.y, w: el.w, h: el.h, fontSize: el.fontSize || 24 };
    const ratio = orig.w / Math.max(1, orig.h);
    const isCorner = handle.length === 2;
    const rad = ((el.rotation || 0) * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);

    const move = (ev) => {
      const p = clientToPage(ev.clientX, ev.clientY);
      const rawDx = p.x - startP.x;
      const rawDy = p.y - startP.y;
      // Projets dans le repère local de l'élément
      const ldx = rawDx * cos + rawDy * sin;
      const ldy = -rawDx * sin + rawDy * cos;

      let nx = orig.x, ny = orig.y, nw = orig.w, nh = orig.h;
      if (handle.includes('e')) nw = orig.w + ldx;
      if (handle.includes('w')) { nw = orig.w - ldx; nx = orig.x + ldx; }
      if (handle.includes('s')) nh = orig.h + ldy;
      if (handle.includes('n')) { nh = orig.h - ldy; ny = orig.y + ldy; }

      const keepRatio = (isCorner && !ev.shiftKey && el.type !== 'text' && el.type !== 'table') || (el.type === 'qr');
      if (keepRatio) {
        if (Math.abs(nw - orig.w) / Math.max(1, orig.w) > Math.abs(nh - orig.h) / Math.max(1, orig.h)) {
          nh = nw / ratio;
        } else {
          nw = nh * ratio;
        }
        if (handle.includes('w')) nx = orig.x + (orig.w - nw);
        if (handle.includes('n')) ny = orig.y + (orig.h - nh);
      }

      if (nw < 20) {
        if (handle.includes('w')) nx = orig.x + orig.w - 20;
        nw = 20;
      }
      if (nh < 16) {
        if (handle.includes('n')) ny = orig.y + orig.h - 16;
        nh = 16;
      }

      el.x = Math.round(nx);
      el.y = Math.round(ny);
      el.w = Math.round(nw);
      el.h = Math.round(nh);
      if (el.type === 'text' && isCorner) {
        el.fontSize = Math.max(8, Math.round(orig.fontSize * (nw / Math.max(1, orig.w))));
      }
      Render.renderCanvas();
      showTooltip(ev.clientX, ev.clientY, `${el.w} × ${el.h}`);
    };

    const up = () => {
      hideTooltip();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      State.pushHistory();
      State.emit('toolbar');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startRotate(e, el) {
    const host = document.getElementById('page-surface-host').getBoundingClientRect();
    const cx = host.left + (el.x + el.w / 2) * State.zoom;
    const cy = host.top + (el.y + el.h / 2) * State.zoom;
    const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
    const origRot = el.rotation || 0;

    const move = (ev) => {
      const a = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      let deg = origRot + ((a - startAngle) * 180) / Math.PI;
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
      else if (Math.abs(deg % 90) < 3) deg = Math.round(deg / 90) * 90;
      deg = ((Math.round(deg) + 180) % 360) - 180;
      el.rotation = deg;
      const node = document.querySelector(`.canvas-el[data-id="${el.id}"]`);
      if (node) {
        node.style.transform = `rotate(${deg}deg) scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})`;
      }
      Render.renderSelectionOverlay();
      showTooltip(ev.clientX, ev.clientY, `${deg}°`);
    };

    const up = () => {
      hideTooltip();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      State.pushHistory();
      State.emit('toolbar');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startMarquee(e, marqueeBox) {
    const start = clientToPage(e.clientX, e.clientY);
    const z = State.zoom;
    let moved = false;

    const move = (ev) => {
      const cur = clientToPage(ev.clientX, ev.clientY);
      const x1 = Math.min(start.x, cur.x), y1 = Math.min(start.y, cur.y);
      const x2 = Math.max(start.x, cur.x), y2 = Math.max(start.y, cur.y);
      if (x2 - x1 > 4 || y2 - y1 > 4) moved = true;
      marqueeBox.hidden = !moved;
      marqueeBox.style.left = `${x1 * z}px`;
      marqueeBox.style.top = `${y1 * z}px`;
      marqueeBox.style.width = `${(x2 - x1) * z}px`;
      marqueeBox.style.height = `${(y2 - y1) * z}px`;
    };

    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      marqueeBox.hidden = true;
      if (!moved) return;
      const cur = clientToPage(ev.clientX, ev.clientY);
      const x1 = Math.min(start.x, cur.x), y1 = Math.min(start.y, cur.y);
      const x2 = Math.max(start.x, cur.x), y2 = Math.max(start.y, cur.y);
      const hits = State.activePage().elements
        .filter((el) => !el.hidden && !el.locked && el.x < x2 && el.x + el.w > x1 && el.y < y2 && el.y + el.h > y1)
        .map((el) => el.id);
      if (hits.length) State.select(hits);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function startFreehandDraw(e, drawSvg) {
    const tool = State.drawSettings.tool;
    if (tool === 'eraser') {
      // Effacer le tracé dessiné le plus proche
      const p = clientToPage(e.clientX, e.clientY);
      const pg = State.activePage();
      const hit = [...pg.elements].reverse().find((el) =>
        el.type === 'draw' && p.x >= el.x - 10 && p.x <= el.x + el.w + 10 && p.y >= el.y - 10 && p.y <= el.y + el.h + 10
      );
      if (hit) {
        pg.elements = pg.elements.filter((x) => x.id !== hit.id);
        State.pushHistory();
        State.emit('all');
      }
      return;
    }

    isDrawing = true;
    drawPoints = [clientToPage(e.clientX, e.clientY)];
    const color = State.drawSettings.color;
    const size = State.drawSettings.size;
    const op = tool === 'highlighter' ? 0.42 : State.drawSettings.opacity;
    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('fill', 'none');
    pathEl.setAttribute('stroke', color);
    pathEl.setAttribute('stroke-width', String(size));
    pathEl.setAttribute('stroke-linecap', tool === 'highlighter' ? 'square' : 'round');
    pathEl.setAttribute('stroke-linejoin', 'round');
    pathEl.setAttribute('opacity', String(op));
    if (tool === 'neon') pathEl.style.filter = `drop-shadow(0 0 8px ${color})`;
    drawSvg.innerHTML = '';
    drawSvg.appendChild(pathEl);

    const buildD = (pts) => {
      if (pts.length === 1) return `M${pts[0].x},${pts[0].y} L${pts[0].x + 0.5},${pts[0].y}`;
      let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        d += ` Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
      }
      const last = pts[pts.length - 1];
      d += ` L${last.x.toFixed(1)},${last.y.toFixed(1)}`;
      return d;
    };
    pathEl.setAttribute('d', buildD(drawPoints));

    const move = (ev) => {
      if (!isDrawing) return;
      const p = clientToPage(ev.clientX, ev.clientY);
      const prev = drawPoints[drawPoints.length - 1];
      if (Math.hypot(p.x - prev.x, p.y - prev.y) > 2.5) {
        drawPoints.push(p);
        pathEl.setAttribute('d', buildD(drawPoints));
      }
    };

    const up = () => {
      isDrawing = false;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      drawSvg.innerHTML = '';
      if (!drawPoints.length) return;
      const pad = Math.max(size, 8);
      const minX = Math.min(...drawPoints.map((p) => p.x)) - pad;
      const minY = Math.min(...drawPoints.map((p) => p.y)) - pad;
      const maxX = Math.max(...drawPoints.map((p) => p.x)) + pad;
      const maxY = Math.max(...drawPoints.map((p) => p.y)) + pad;
      const localPts = drawPoints.map((p) => ({ x: p.x - minX, y: p.y - minY }));
      const el = {
        id: Utils.uid('drw'),
        type: 'draw',
        name: tool === 'highlighter' ? 'Surlignage' : tool === 'neon' ? 'Tracé néon' : 'Dessin',
        x: Math.round(minX), y: Math.round(minY),
        w: Math.max(20, Math.round(maxX - minX)),
        h: Math.max(20, Math.round(maxY - minY)),
        vw: Math.max(20, Math.round(maxX - minX)),
        vh: Math.max(20, Math.round(maxY - minY)),
        rotation: 0, opacity: op, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
        pathData: buildD(localPts),
        stroke: color,
        strokeWidth: size,
        brushType: tool
      };
      State.addElement(el, { select: false });
      Utils.toast('Tracé ajouté', 'info', 800);
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function createGuideFromRuler(e, orient) {
    e.preventDefault();
    const pg = State.activePage();
    if (!pg) return;
    if (!pg.guides) pg.guides = [];
    const guide = { id: Utils.uid('gd'), orient, pos: 0 };
    pg.guides.push(guide);
    const move = (ev) => {
      const p = clientToPage(ev.clientX, ev.clientY);
      guide.pos = Math.round(orient === 'h' ? p.y : p.x);
      Render.renderUserGuides();
      showTooltip(ev.clientX, ev.clientY, `Repère : ${guide.pos} px`);
    };
    const up = () => {
      hideTooltip();
      if (guide.pos < 0 || (orient === 'h' ? guide.pos > State.project.height : guide.pos > State.project.width)) {
        pg.guides = pg.guides.filter((x) => x.id !== guide.id);
        Render.renderUserGuides();
      } else {
        State.pushHistory();
      }
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function isTypingInField(target) {
    return target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  }

  global.Interactions = Interactions;
})(window);
