(function (global) {
  'use strict';

  const listeners = new Set();

  const State = {
    project: null,
    activePageIndex: 0,
    selectedIds: [],
    hoveredId: null,
    editingTextId: null,
    croppingId: null,
    formatClipboard: null,
    clipboard: [],
    zoom: 0.65,
    showRulers: true,
    showGrid: false,
    showMargins: false,
    gridSize: 40,
    snapEnabled: true,
    activeTab: 'design',
    drawerCollapsed: false,
    drawMode: false,
    drawSettings: {
      tool: 'pen', // pen | marker | highlighter | neon | eraser
      color: '#7c3aed',
      size: 6,
      opacity: 1
    },
    brand: null,
    uploads: [],
    history: [],
    historyIndex: -1,
    maxHistory: 60,
    _dirtyTimer: null,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    emit(reason = 'all') {
      listeners.forEach((fn) => {
        try { fn(reason); } catch (e) { console.error(e); }
      });
    }
  };

  function makeBlankPage(title = '') {
    return {
      id: Utils.uid('pg'),
      title,
      background: '#ffffff',
      notes: '',
      guides: [],
      elements: []
    };
  }

  State.createProjectFromTemplate = function (tpl) {
    const built = tpl.build();
    return {
      id: Utils.uid('prj'),
      title: built.title || tpl.name,
      width: tpl.w,
      height: tpl.h,
      updatedAt: Date.now(),
      versions: [],
      pages: [
        {
          id: Utils.uid('pg'),
          title: 'Affiche principale',
          background: built.background,
          notes: '',
          guides: [],
          elements: built.elements
        }
      ]
    };
  };

  State.createBlankProject = function (title = 'Nouvelle affiche', width = 800, height = 1120) {
    return {
      id: Utils.uid('prj'),
      title,
      width,
      height,
      updatedAt: Date.now(),
      versions: [],
      pages: [makeBlankPage('Page 1')]
    };
  };

  State.activePage = function () {
    if (!State.project) return null;
    if (State.activePageIndex >= State.project.pages.length) {
      State.activePageIndex = Math.max(0, State.project.pages.length - 1);
    }
    return State.project.pages[State.activePageIndex];
  };

  State.getElement = function (id) {
    const pg = State.activePage();
    return pg ? pg.elements.find((e) => e.id === id) || null : null;
  };

  State.getSelectedElements = function () {
    const pg = State.activePage();
    if (!pg) return [];
    const set = new Set(State.selectedIds);
    return pg.elements.filter((e) => set.has(e.id));
  };

  State.select = function (ids, opts = {}) {
    const arr = Array.isArray(ids) ? ids : (ids ? [ids] : []);
    // Expansion de groupe automatique sauf si opts.raw === true
    let finalIds = arr;
    if (!opts.raw) {
      const pg = State.activePage();
      if (pg) {
        const expanded = new Set(arr);
        arr.forEach((id) => {
          const el = pg.elements.find((x) => x.id === id);
          if (el && el.groupId) {
            pg.elements.forEach((m) => { if (m.groupId === el.groupId) expanded.add(m.id); });
          }
        });
        finalIds = Array.from(expanded);
      }
    }
    State.selectedIds = finalIds;
    if (!finalIds.includes(State.editingTextId)) State.editingTextId = null;
    if (!finalIds.includes(State.croppingId)) State.croppingId = null;
    State.emit('selection');
  };

  /* --- HISTORIQUE UNDO / REDO --- */
  State.resetHistory = function () {
    State.history = [JSON.stringify(State.project)];
    State.historyIndex = 0;
    State.emit('history');
  };

  State.pushHistory = function () {
    if (!State.project) return;
    const snap = JSON.stringify(State.project);
    if (State.history[State.historyIndex] === snap) return;
    State.history = State.history.slice(0, State.historyIndex + 1);
    State.history.push(snap);
    if (State.history.length > State.maxHistory) {
      State.history.shift();
    } else {
      State.historyIndex++;
    }
    State.scheduleSave();
    State.emit('history');
  };

  State.undo = function () {
    if (State.historyIndex <= 0) return false;
    State.historyIndex--;
    State.project = JSON.parse(State.history[State.historyIndex]);
    State.selectedIds = [];
    State.editingTextId = null;
    State.croppingId = null;
    State.scheduleSave();
    State.emit('all');
    Utils.toast('Annulé', 'info', 1100);
    return true;
  };

  State.redo = function () {
    if (State.historyIndex >= State.history.length - 1) return false;
    State.historyIndex++;
    State.project = JSON.parse(State.history[State.historyIndex]);
    State.selectedIds = [];
    State.editingTextId = null;
    State.croppingId = null;
    State.scheduleSave();
    State.emit('all');
    Utils.toast('Rétabli', 'info', 1100);
    return true;
  };

  State.scheduleSave = function () {
    const statusText = document.getElementById('save-status-text');
    if (statusText) statusText.textContent = 'Enregistrement…';
    clearTimeout(State._dirtyTimer);
    State._dirtyTimer = setTimeout(() => {
      if (State.project) {
        const ok = Storage.saveProject(State.project);
        if (statusText) statusText.textContent = ok ? 'Enregistré' : 'Mémoire pleine';
      }
    }, 420);
  };

  State.saveVersionSnapshot = function (label = '') {
    if (!State.project) return;
    if (!Array.isArray(State.project.versions)) State.project.versions = [];
    const data = Utils.clone({
      width: State.project.width,
      height: State.project.height,
      pages: State.project.pages
    });
    State.project.versions.unshift({
      id: Utils.uid('ver'),
      ts: Date.now(),
      label: label || `Version ${State.project.versions.length + 1}`,
      data
    });
    if (State.project.versions.length > 12) State.project.versions.length = 12;
    State.scheduleSave();
    Utils.toast('Version enregistrée dans l’historique', 'success');
  };

  /* --- ACTIONS ÉLÉMENTS --- */
  State.addElement = function (el, opts = {}) {
    const pg = State.activePage();
    if (!pg) return null;
    if (!el.id) el.id = Utils.uid(el.type || 'el');
    pg.elements.push(el);
    if (opts.select !== false) State.selectedIds = [el.id];
    if (opts.record !== false) State.pushHistory();
    State.emit('all');
    return el;
  };

  State.addElements = function (els, opts = {}) {
    const pg = State.activePage();
    if (!pg || !els.length) return;
    const ids = [];
    els.forEach((el) => {
      if (!el.id) el.id = Utils.uid(el.type || 'el');
      pg.elements.push(el);
      ids.push(el.id);
    });
    if (opts.select !== false) State.selectedIds = ids;
    if (opts.record !== false) State.pushHistory();
    State.emit('all');
  };

  State.deleteSelected = function () {
    const pg = State.activePage();
    if (!pg || !State.selectedIds.length) return;
    const set = new Set(State.selectedIds);
    const before = pg.elements.length;
    pg.elements = pg.elements.filter((e) => !set.has(e.id) || e.locked);
    if (pg.elements.length === before) {
      Utils.toast('Les éléments verrouillés ne peuvent pas être supprimés', 'info');
      return;
    }
    State.selectedIds = [];
    State.editingTextId = null;
    State.pushHistory();
    State.emit('all');
  };

  State.duplicateSelected = function () {
    const pg = State.activePage();
    const sel = State.getSelectedElements();
    if (!pg || !sel.length) return;
    const groupMap = new Map();
    const newIds = [];
    sel.forEach((el) => {
      const copy = Utils.clone(el);
      copy.id = Utils.uid(el.type || 'el');
      copy.x += 22;
      copy.y += 22;
      copy.locked = false;
      if (copy.groupId) {
        if (!groupMap.has(copy.groupId)) groupMap.set(copy.groupId, Utils.uid('grp'));
        copy.groupId = groupMap.get(copy.groupId);
      }
      pg.elements.push(copy);
      newIds.push(copy.id);
    });
    State.selectedIds = newIds;
    State.pushHistory();
    State.emit('all');
  };

  State.copySelected = function () {
    const sel = State.getSelectedElements();
    if (!sel.length) return false;
    State.clipboard = Utils.clone(sel);
    Utils.toast(`${sel.length} élément(s) copié(s)`, 'info', 1200);
    return true;
  };

  State.pasteClipboard = function () {
    if (!State.clipboard.length) return false;
    const groupMap = new Map();
    const copies = State.clipboard.map((el) => {
      const c = Utils.clone(el);
      c.id = Utils.uid(el.type || 'el');
      c.x += 26;
      c.y += 26;
      if (c.groupId) {
        if (!groupMap.has(c.groupId)) groupMap.set(c.groupId, Utils.uid('grp'));
        c.groupId = groupMap.get(c.groupId);
      }
      return c;
    });
    State.clipboard = Utils.clone(copies);
    State.addElements(copies);
    return true;
  };

  /* --- ORDRE D'EMPILEMENT --- */
  State.reorder = function (mode) {
    const pg = State.activePage();
    if (!pg || !State.selectedIds.length) return;
    const set = new Set(State.selectedIds);
    const els = pg.elements;
    if (mode === 'front') {
      const rest = els.filter((e) => !set.has(e.id));
      const sel = els.filter((e) => set.has(e.id));
      pg.elements = rest.concat(sel);
    } else if (mode === 'back') {
      const sel = els.filter((e) => set.has(e.id));
      const rest = els.filter((e) => !set.has(e.id));
      pg.elements = sel.concat(rest);
    } else if (mode === 'forward') {
      for (let i = els.length - 2; i >= 0; i--) {
        if (set.has(els[i].id) && !set.has(els[i + 1].id)) {
          [els[i], els[i + 1]] = [els[i + 1], els[i]];
        }
      }
    } else if (mode === 'backward') {
      for (let i = 1; i < els.length; i++) {
        if (set.has(els[i].id) && !set.has(els[i - 1].id)) {
          [els[i], els[i - 1]] = [els[i - 1], els[i]];
        }
      }
    }
    State.pushHistory();
    State.emit('all');
  };

  /* --- ALIGNEMENT & RÉPARTITION --- */
  State.alignSelected = function (mode) {
    const sel = State.getSelectedElements().filter((e) => !e.locked);
    if (!sel.length) return;
    const pw = State.project.width;
    const ph = State.project.height;

    if (sel.length === 1) {
      const el = sel[0];
      if (mode === 'left') el.x = 0;
      if (mode === 'centerH') el.x = (pw - el.w) / 2;
      if (mode === 'right') el.x = pw - el.w;
      if (mode === 'top') el.y = 0;
      if (mode === 'centerV') el.y = (ph - el.h) / 2;
      if (mode === 'bottom') el.y = ph - el.h;
    } else {
      const minX = Math.min(...sel.map((e) => e.x));
      const maxX = Math.max(...sel.map((e) => e.x + e.w));
      const minY = Math.min(...sel.map((e) => e.y));
      const maxY = Math.max(...sel.map((e) => e.y + e.h));
      sel.forEach((el) => {
        if (mode === 'left') el.x = minX;
        if (mode === 'centerH') el.x = (minX + maxX) / 2 - el.w / 2;
        if (mode === 'right') el.x = maxX - el.w;
        if (mode === 'top') el.y = minY;
        if (mode === 'centerV') el.y = (minY + maxY) / 2 - el.h / 2;
        if (mode === 'bottom') el.y = maxY - el.h;
      });
    }
    State.pushHistory();
    State.emit('all');
  };

  State.distributeSelected = function (axis) {
    const sel = State.getSelectedElements().filter((e) => !e.locked);
    if (sel.length < 3) {
      Utils.toast('Sélectionnez au moins 3 éléments pour répartir', 'info');
      return;
    }
    if (axis === 'h') {
      sel.sort((a, b) => a.x - b.x);
      const first = sel[0].x;
      const last = sel[sel.length - 1].x + sel[sel.length - 1].w;
      const sumW = sel.reduce((acc, e) => acc + e.w, 0);
      const gap = (last - first - sumW) / (sel.length - 1);
      let cursor = first;
      sel.forEach((e) => { e.x = cursor; cursor += e.w + gap; });
    } else {
      sel.sort((a, b) => a.y - b.y);
      const first = sel[0].y;
      const last = sel[sel.length - 1].y + sel[sel.length - 1].h;
      const sumH = sel.reduce((acc, e) => acc + e.h, 0);
      const gap = (last - first - sumH) / (sel.length - 1);
      let cursor = first;
      sel.forEach((e) => { e.y = cursor; cursor += e.h + gap; });
    }
    State.pushHistory();
    State.emit('all');
  };

  /* --- GROUPER / DÉGROUPER --- */
  State.groupSelected = function () {
    const sel = State.getSelectedElements();
    if (sel.length < 2) return;
    const gid = Utils.uid('grp');
    sel.forEach((e) => { e.groupId = gid; });
    State.pushHistory();
    State.emit('all');
    Utils.toast('Éléments groupés', 'success', 1400);
  };

  State.ungroupSelected = function () {
    const sel = State.getSelectedElements();
    if (!sel.some((e) => e.groupId)) return;
    sel.forEach((e) => { e.groupId = null; });
    State.pushHistory();
    State.emit('all');
    Utils.toast('Éléments dégroupés', 'info', 1400);
  };

  /* --- COPIER LE STYLE (FORMAT PAINTER) --- */
  State.copyStyle = function () {
    const sel = State.getSelectedElements();
    if (!sel.length) return;
    const e = sel[0];
    State.formatClipboard = {
      type: e.type,
      opacity: e.opacity,
      fontFamily: e.fontFamily,
      fontSize: e.fontSize,
      fontWeight: e.fontWeight,
      fontStyle: e.fontStyle,
      color: e.color,
      effect: e.effect,
      effectColor: e.effectColor,
      fill: Utils.clone(e.fill ?? null),
      stroke: e.stroke,
      strokeWidth: e.strokeWidth,
      strokeStyle: e.strokeStyle,
      cornerRadius: e.cornerRadius,
      shadow: e.shadow ? Utils.clone(e.shadow) : null,
      filters: e.filters ? Utils.clone(e.filters) : null
    };
    Utils.toast('Style copié ! Cliquez sur un élément pour l’appliquer', 'info');
    State.emit('selection');
  };

  State.applyFormatStyle = function (targetId) {
    if (!State.formatClipboard) return false;
    const el = State.getElement(targetId);
    if (!el || el.locked) return false;
    const s = State.formatClipboard;
    el.opacity = s.opacity ?? el.opacity;
    if (el.type === 'text' && s.type === 'text') {
      el.fontFamily = s.fontFamily;
      el.fontSize = s.fontSize;
      el.fontWeight = s.fontWeight;
      el.fontStyle = s.fontStyle;
      el.color = s.color;
      el.effect = s.effect;
      el.effectColor = s.effectColor;
    } else if (el.type === 'shape' && s.type === 'shape') {
      el.fill = Utils.clone(s.fill);
      el.stroke = s.stroke;
      el.strokeWidth = s.strokeWidth;
      el.strokeStyle = s.strokeStyle;
      el.cornerRadius = s.cornerRadius;
      if (s.shadow) el.shadow = Utils.clone(s.shadow);
    } else if ((el.type === 'image' || el.type === 'frame') && s.filters) {
      el.filters = Utils.clone(s.filters);
    }
    State.formatClipboard = null;
    State.pushHistory();
    State.emit('all');
    Utils.toast('Style appliqué', 'success', 1200);
    return true;
  };

  /* --- PAGES --- */
  State.addPage = function (afterCurrent = true) {
    const pg = makeBlankPage(`Page ${State.project.pages.length + 1}`);
    const idx = afterCurrent ? State.activePageIndex + 1 : State.project.pages.length;
    State.project.pages.splice(idx, 0, pg);
    State.activePageIndex = idx;
    State.selectedIds = [];
    State.pushHistory();
    State.emit('all');
  };

  State.duplicatePage = function (index = State.activePageIndex) {
    const src = State.project.pages[index];
    if (!src) return;
    const copy = Utils.clone(src);
    copy.id = Utils.uid('pg');
    copy.title = (src.title || `Page ${index + 1}`) + ' (copie)';
    copy.elements.forEach((el) => { el.id = Utils.uid(el.type || 'el'); });
    State.project.pages.splice(index + 1, 0, copy);
    State.activePageIndex = index + 1;
    State.selectedIds = [];
    State.pushHistory();
    State.emit('all');
  };

  State.deletePage = function (index = State.activePageIndex) {
    if (State.project.pages.length <= 1) {
      Utils.toast('Un design doit contenir au moins une page', 'info');
      return;
    }
    State.project.pages.splice(index, 1);
    State.activePageIndex = Utils.clamp(index, 0, State.project.pages.length - 1);
    State.selectedIds = [];
    State.pushHistory();
    State.emit('all');
  };

  State.movePage = function (index, dir) {
    const target = index + dir;
    if (target < 0 || target >= State.project.pages.length) return;
    const pages = State.project.pages;
    [pages[index], pages[target]] = [pages[target], pages[index]];
    State.activePageIndex = target;
    State.pushHistory();
    State.emit('all');
  };

  /* --- APPLIQUER PALETTE À LA PAGE --- */
  State.applyPaletteToPage = function (pal) {
    const pg = State.activePage();
    if (!pg) return;
    pg.background = pal.bg;
    const shapeColors = [pal.primary, pal.secondary, pal.accent];
    let si = 0;
    pg.elements.forEach((el) => {
      if (el.type === 'text') {
        if (el.fontSize >= 56) el.color = pal.primary;
        else el.color = pal.text;
        if (el.effect === 'background') el.effectColor = pal.primary;
      } else if (el.type === 'shape') {
        if (el.fill && el.fill !== 'transparent') {
          el.fill = shapeColors[si % shapeColors.length];
          si++;
        }
        if (el.stroke && el.stroke !== 'transparent') el.stroke = pal.primary;
      } else if (el.type === 'icon') {
        el.color = pal.primary;
      } else if (el.type === 'table') {
        el.headerBg = pal.primary;
        el.headerColor = Utils.isLightColor(pal.primary) ? '#0f172a' : '#ffffff';
      }
    });
    State.pushHistory();
    State.emit('all');
    Utils.toast(`Palette « ${pal.name} » appliquée`, 'success', 1500);
  };

  /* --- REDIMENSIONNER --- */
  State.resizeProject = function (newW, newH, scaleContent = true) {
    newW = Utils.clamp(Math.round(newW), 100, 4000);
    newH = Utils.clamp(Math.round(newH), 100, 4000);
    const oldW = State.project.width;
    const oldH = State.project.height;
    if (scaleContent && oldW > 0 && oldH > 0) {
      const sx = newW / oldW;
      const sy = newH / oldH;
      const sf = Math.min(sx, sy);
      State.project.pages.forEach((pg) => {
        pg.elements.forEach((el) => {
          el.x *= sx;
          el.y *= sy;
          el.w *= sx;
          el.h *= sy;
          if (el.type === 'text') el.fontSize = Math.max(8, Math.round(el.fontSize * sf));
          if (el.strokeWidth) el.strokeWidth = Math.max(1, el.strokeWidth * sf);
        });
      });
    }
    State.project.width = newW;
    State.project.height = newH;
    State.pushHistory();
    State.emit('resize');
    Utils.toast(`Format modifié : ${newW} × ${newH} px`, 'success');
  };

  global.State = State;
})(window);
