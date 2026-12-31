(function (global) {
  'use strict';

  const App = {};
  let pendingFrameTargetId = null;

  function hydrateIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const k = el.dataset.icon;
      if (Assets.UI_ICONS[k]) el.innerHTML = Assets.UI_ICONS[k];
    });
  }

  App.switchTab = function (tab) {
    State.activeTab = tab;
    State.drawMode = tab === 'draw';
    if (State.drawerCollapsed) {
      State.drawerCollapsed = false;
      document.getElementById('side-drawer').classList.remove('collapsed');
    }
    Panels.render();
    Render.renderCanvas();
  };

  App.applyTemplate = function (tpl) {
    const built = tpl.build();
    const pg = State.activePage();
    if (!pg) return;
    if (pg.elements.length > 0) {
      const ok = window.confirm(`Remplacer le contenu de la page actuelle par « ${tpl.name} » ?\n(Cliquez sur Annuler pour l’ajouter en nouvelle page.)`);
      if (!ok) {
        State.project.pages.push({
          id: Utils.uid('pg'),
          title: tpl.name,
          background: built.background,
          notes: '',
          guides: [],
          elements: built.elements
        });
        State.activePageIndex = State.project.pages.length - 1;
        State.selectedIds = [];
        State.pushHistory();
        State.emit('all');
        Utils.toast(`Modèle « ${tpl.name} » ajouté en nouvelle page`, 'success');
        return;
      }
    }
    State.project.width = tpl.w;
    State.project.height = tpl.h;
    State.project.title = built.title || tpl.name;
    pg.background = built.background;
    pg.elements = built.elements;
    pg.title = tpl.name;
    State.selectedIds = [];
    State.pushHistory();
    State.emit('all');
    Interactions.fitZoom();
    Utils.toast(`Modèle « ${tpl.name} » appliqué`, 'success');
  };

  App.triggerImageUpload = function (frameTargetId = null) {
    pendingFrameTargetId = frameTargetId;
    document.getElementById('global-image-input').click();
  };

  App.handleImageFiles = function (files, frameTargetId = null) {
    Array.from(files || []).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = async () => {
        const src = reader.result;
        const item = { id: Utils.uid('upl'), name: file.name, src, createdAt: Date.now() };
        await Storage.addUpload(item);
        State.uploads.unshift(item);
        if (frameTargetId) {
          const el = State.getElement(frameTargetId);
          if (el) { el.src = src; State.pushHistory(); State.emit('all'); return; }
        }
        App.insertImageFromSrc(src, file.name);
        if (State.activeTab === 'uploads') Panels.render();
      };
      reader.readAsDataURL(file);
    });
  };

  App.insertImageFromSrc = function (src, name = 'Image', dropX = null, dropY = null) {
    const img = new Image();
    img.onload = () => {
      const maxW = State.project.width * 0.56;
      const maxH = State.project.height * 0.56;
      const ratio = img.width / Math.max(1, img.height);
      let w = Math.min(img.width, maxW);
      let h = w / ratio;
      if (h > maxH) { h = maxH; w = h * ratio; }
      w = Math.round(Math.max(40, w));
      h = Math.round(Math.max(40, h));
      const x = dropX !== null ? Math.round(dropX - w / 2) : Math.round((State.project.width - w) / 2);
      const y = dropY !== null ? Math.round(dropY - h / 2) : Math.round((State.project.height - h) / 2);
      State.addElement({
        id: Utils.uid('img'), type: 'image', name,
        x, y, w, h,
        rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
        src, fit: 'cover', cornerRadius: 0, mask: 'none',
        filters: Utils.clone(Assets.FILTER_PRESETS[0].filters),
        panX: 0, panY: 0, zoom: 1,
        stroke: 'transparent', strokeWidth: 0
      });
    };
    img.src = src;
  };

  /* --- MENU FICHIER --- */
  function buildFileMenu() {
    const menu = document.getElementById('file-menu');
    const items = [
      ['filePlus', 'Nouveau design vierge', '', () => {
        State.project = State.createBlankProject('Nouvelle affiche', 794, 1123);
        State.activePageIndex = 0; State.selectedIds = [];
        State.resetHistory(); State.emit('all'); Interactions.fitZoom();
      }],
      ['home', 'Accueil & Mes designs', '', () => Modals.openHome()],
      ['resize', 'Redimensionner…', '', () => Modals.openResize()],
      'sep',
      ['upload', 'Importer une image…', '', () => App.triggerImageUpload()],
      ['folder', 'Ouvrir un projet (.json)', '', () => document.getElementById('global-project-input').click()],
      ['save', 'Enregistrer maintenant', 'Ctrl+S', () => {
        Storage.saveProject(State.project);
        Utils.toast('Design enregistré localement', 'success');
      }],
      ['copy', 'Faire une copie', '', () => {
        const copy = Utils.clone(State.project);
        copy.id = Utils.uid('prj');
        copy.title = (copy.title || 'Sans titre') + ' (copie)';
        State.project = copy;
        Storage.saveProject(copy);
        State.emit('all');
        Utils.toast('Copie créée', 'success');
      }],
      ['download', 'Exporter (PNG / JPG / PDF / SVG)…', '', () => Modals.openExport()],
      'sep',
      ['ruler', 'Afficher / masquer règles', '', () => toggleFlag('showRulers')],
      ['grid', 'Afficher / masquer grille', '', () => toggleFlag('showGrid')],
      ['margins', 'Marges & fonds perdus', '', () => toggleFlag('showMargins')],
      ['history', 'Historique des versions', '', () => Modals.openVersionHistory()],
      'sep',
      ['help', 'Raccourcis clavier', '?', () => Modals.openShortcuts()]
    ];
    menu.innerHTML = '';
    items.forEach((it) => {
      if (it === 'sep') { const s = document.createElement('div'); s.className = 'menu-sep'; menu.appendChild(s); return; }
      const [ico, lbl, kbd, fn] = it;
      const b = document.createElement('button');
      b.className = 'menu-item';
      b.innerHTML = `<span class="menu-item-left">${Assets.UI_ICONS[ico] || ''}<span>${lbl}</span></span>${kbd ? `<span class="menu-kbd">${kbd}</span>` : ''}`;
      b.onclick = () => { menu.hidden = true; fn(); };
      menu.appendChild(b);
    });
  }

  /* --- MENU CONTEXTUEL CLIC DROIT --- */
  App.openContextMenu = function (x, y, elId) {
    const cm = document.getElementById('context-menu');
    const el = elId ? State.getElement(elId) : null;
    if (el && !State.selectedIds.includes(elId)) State.select([elId]);

    const items = el ? [
      ['copy', 'Copier', 'Ctrl+C', () => State.copySelected()],
      ['copy', 'Coller', 'Ctrl+V', () => State.pasteClipboard()],
      ['copy', 'Dupliquer', 'Ctrl+D', () => State.duplicateSelected()],
      ['paintRoller', 'Copier le style', '', () => State.copyStyle()],
      'sep',
      ['arrowUp', 'Premier plan', '', () => State.reorder('front')],
      ['arrowUp', 'Avancer d’un cran', '', () => State.reorder('forward')],
      ['arrowDown', 'Reculer d’un cran', '', () => State.reorder('backward')],
      ['arrowDown', 'Arrière-plan', '', () => State.reorder('back')],
      'sep',
      ['group', State.getSelectedElements().some((e) => e.groupId) ? 'Dégrouper' : 'Grouper', 'Ctrl+G', () => {
        if (State.getSelectedElements().some((e) => e.groupId)) State.ungroupSelected();
        else State.groupSelected();
      }],
      [el.locked ? 'unlock' : 'lock', el.locked ? 'Déverrouiller' : 'Verrouiller', '', () => {
        el.locked = !el.locked; State.pushHistory(); State.emit('all');
      }],
      ...(el.type === 'image' && el.src ? [['image', 'Définir comme fond', '', () => {
        State.activePage().background = { type: 'image', src: el.src, filters: el.filters ? Utils.clone(el.filters) : null };
        State.pushHistory(); State.emit('all');
      }]] : []),
      'sep',
      ['trash', 'Supprimer', 'Suppr', () => State.deleteSelected(), 'danger']
    ] : [
      ['copy', 'Coller', 'Ctrl+V', () => State.pasteClipboard()],
      ['plus', 'Ajouter une page', '', () => State.addPage()],
      ['grid', 'Afficher / masquer la grille', '', () => toggleFlag('showGrid')],
      ['margins', 'Marges de sécurité', '', () => toggleFlag('showMargins')]
    ];

    cm.innerHTML = '';
    items.forEach((it) => {
      if (it === 'sep') { const s = document.createElement('div'); s.className = 'menu-sep'; cm.appendChild(s); return; }
      const [ico, lbl, kbd, fn, cls] = it;
      const b = document.createElement('button');
      b.className = 'menu-item' + (cls ? ' ' + cls : '');
      b.innerHTML = `<span class="menu-item-left">${Assets.UI_ICONS[ico] || ''}<span>${lbl}</span></span>${kbd ? `<span class="menu-kbd">${kbd}</span>` : ''}`;
      b.onclick = () => { cm.hidden = true; fn(); };
      cm.appendChild(b);
    });
    cm.hidden = false;
    const r = cm.getBoundingClientRect();
    cm.style.left = `${Math.min(x, window.innerWidth - r.width - 8)}px`;
    cm.style.top = `${Math.min(y, window.innerHeight - r.height - 8)}px`;
  };

  function toggleFlag(flag) {
    State[flag] = !State[flag];
    document.getElementById('btn-toggle-rulers').classList.toggle('active', State.showRulers);
    document.getElementById('btn-toggle-grid').classList.toggle('active', State.showGrid);
    document.getElementById('btn-toggle-margins').classList.toggle('active', State.showMargins);
    Render.renderCanvas();
  }

  function syncTopUI() {
    document.getElementById('design-title-input').value = State.project?.title || 'Sans titre';
    document.getElementById('btn-undo').disabled = State.historyIndex <= 0;
    document.getElementById('btn-redo').disabled = State.historyIndex >= State.history.length - 1;
    document.getElementById('btn-toggle-rulers').classList.toggle('active', State.showRulers);
    document.getElementById('btn-toggle-grid').classList.toggle('active', State.showGrid);
    document.getElementById('btn-toggle-margins').classList.toggle('active', State.showMargins);
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    Storage.saveTheme(theme);
    const btn = document.getElementById('btn-theme-toggle');
    btn.innerHTML = theme === 'dark' ? Assets.UI_ICONS.sun : Assets.UI_ICONS.moon;
    Render.renderRulers();
  }

  function bindGlobalEvents() {
    // Rail gauche
    document.getElementById('left-rail').addEventListener('click', (e) => {
      const btn = e.target.closest('.rail-item');
      if (btn) App.switchTab(btn.dataset.tab);
    });

    document.getElementById('btn-drawer-collapse').onclick = () => {
      State.drawerCollapsed = !State.drawerCollapsed;
      document.getElementById('side-drawer').classList.toggle('collapsed', State.drawerCollapsed);
      setTimeout(() => Render.renderRulers(), 200);
    };

    // Barre supérieure
    document.getElementById('btn-home').onclick = () => Modals.openHome();
    document.getElementById('btn-resize').onclick = () => Modals.openResize();
    document.getElementById('btn-undo').onclick = () => State.undo();
    document.getElementById('btn-redo').onclick = () => State.redo();
    document.getElementById('btn-history').onclick = () => Modals.openVersionHistory();
    document.getElementById('btn-present').onclick = () => Modals.openPresenter();
    document.getElementById('btn-export').onclick = () => Modals.openExport();
    document.getElementById('btn-shortcuts').onclick = () => Modals.openShortcuts();
    document.getElementById('btn-theme-toggle').onclick = () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    };

    document.getElementById('btn-file-menu').onclick = (e) => {
      e.stopPropagation();
      const m = document.getElementById('file-menu');
      m.hidden = !m.hidden;
    };

    document.getElementById('design-title-input').onchange = (e) => {
      State.project.title = e.target.value.trim() || 'Sans titre';
      State.scheduleSave();
    };

    // En-tête de page
    document.getElementById('page-title-inline').onchange = (e) => {
      State.activePage().title = e.target.value;
      State.scheduleSave();
    };
    document.getElementById('btn-page-up').onclick = () => State.movePage(State.activePageIndex, -1);
    document.getElementById('btn-page-down').onclick = () => State.movePage(State.activePageIndex, 1);
    document.getElementById('btn-page-dup').onclick = () => State.duplicatePage();
    document.getElementById('btn-page-del').onclick = () => State.deletePage();
    document.getElementById('btn-page-add-top').onclick = () => State.addPage(true);
    document.getElementById('btn-add-page-below').onclick = () => State.addPage(true);
    document.getElementById('btn-strip-add-page').onclick = () => State.addPage(false);

    // Notes
    const toggleNotes = () => {
      const np = document.getElementById('notes-panel');
      np.hidden = !np.hidden;
      if (!np.hidden) {
        document.getElementById('notes-panel-title').textContent = `Notes de la page ${State.activePageIndex + 1}`;
        document.getElementById('notes-textarea').value = State.activePage().notes || '';
      }
    };
    document.getElementById('btn-page-notes').onclick = toggleNotes;
    document.getElementById('btn-notes-drawer').onclick = toggleNotes;
    document.getElementById('btn-notes-close').onclick = () => { document.getElementById('notes-panel').hidden = true; };
    document.getElementById('notes-textarea').oninput = (e) => {
      State.activePage().notes = e.target.value;
      State.scheduleSave();
    };

    // Barre inférieure
    document.getElementById('btn-toggle-rulers').onclick = () => toggleFlag('showRulers');
    document.getElementById('ruler-corner').onclick = () => toggleFlag('showRulers');
    document.getElementById('btn-toggle-grid').onclick = () => toggleFlag('showGrid');
    document.getElementById('btn-toggle-margins').onclick = () => toggleFlag('showMargins');
    document.getElementById('btn-grid-view').onclick = () => Modals.openGridView();
    document.getElementById('btn-fullscreen').onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    };

    document.getElementById('btn-zoom-in').onclick = () => {
      State.zoom = Utils.clamp(Utils.round(State.zoom + 0.1, 2), 0.1, 4);
      Render.renderCanvas();
    };
    document.getElementById('btn-zoom-out').onclick = () => {
      State.zoom = Utils.clamp(Utils.round(State.zoom - 0.1, 2), 0.1, 4);
      Render.renderCanvas();
    };
    document.getElementById('zoom-slider').oninput = (e) => {
      State.zoom = Utils.clamp(Number(e.target.value) / 100, 0.1, 4);
      Render.renderCanvas();
    };
    document.getElementById('btn-zoom-fit').onclick = () => Interactions.fitZoom();

    // Fermeture menus au clic extérieur
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#file-menu') && !e.target.closest('#btn-file-menu')) {
        document.getElementById('file-menu').hidden = true;
      }
      if (!e.target.closest('#context-menu')) {
        document.getElementById('context-menu').hidden = true;
      }
      if (!e.target.closest('#popover-layer') && !e.target.closest('#context-toolbar')) {
        Popovers.close();
      }
    });

    // Clic droit
    document.getElementById('page-surface-host').addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const node = e.target.closest('.canvas-el');
      App.openContextMenu(e.clientX, e.clientY, node ? node.dataset.id : null);
    });

    // Inputs fichiers cachés
    document.getElementById('global-image-input').addEventListener('change', (e) => {
      App.handleImageFiles(e.target.files, pendingFrameTargetId);
      pendingFrameTargetId = null;
      e.target.value = '';
    });
    document.getElementById('global-project-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (!data.pages || !data.width || !data.height) throw new Error('Format invalide');
          State.project = data;
          State.activePageIndex = 0; State.selectedIds = [];
          State.resetHistory(); State.emit('all'); Interactions.fitZoom();
          Utils.toast('Projet importé avec succès', 'success');
        } catch {
          Utils.toast('Fichier JSON invalide', 'error');
        }
      };
      r.readAsText(file);
      e.target.value = '';
    });

    // Coller une image depuis le presse-papiers
    document.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items || [];
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          const f = it.getAsFile();
          if (f) App.handleImageFiles([f]);
        }
      }
    });

    // Raccourcis clavier globaux
    document.addEventListener('keydown', (e) => {
      const active = document.activeElement;
      const typing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable);
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape') {
        Popovers.close();
        document.getElementById('context-menu').hidden = true;
        document.getElementById('file-menu').hidden = true;
        if (!document.getElementById('modal-backdrop').hidden) { Modals.close(); return; }
        if (State.editingTextId) { active?.blur(); State.editingTextId = null; State.emit('all'); return; }
        if (State.drawMode) { State.drawMode = false; State.emit('all'); return; }
        if (State.croppingId) { State.croppingId = null; State.emit('all'); return; }
        State.select([]);
        return;
      }

      if (typing) return;

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) State.redo(); else State.undo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault(); State.redo();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        Storage.saveProject(State.project);
        Utils.toast('Enregistré automatiquement', 'success', 1200);
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault(); State.duplicateSelected();
      } else if (mod && e.key.toLowerCase() === 'c') {
        State.copySelected();
      } else if (mod && e.key.toLowerCase() === 'v') {
        if (State.clipboard.length) { e.preventDefault(); State.pasteClipboard(); }
      } else if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        State.select(State.activePage().elements.filter((x) => !x.locked && !x.hidden).map((x) => x.id));
      } else if (mod && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        if (e.shiftKey) State.ungroupSelected(); else State.groupSelected();
      } else if (mod && e.key === '0') {
        e.preventDefault(); Interactions.fitZoom();
      } else if (mod && e.key === '1') {
        e.preventDefault(); State.zoom = 1; Render.renderCanvas();
      } else if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault(); State.zoom = Utils.clamp(Utils.round(State.zoom + 0.1, 2), 0.1, 4); Render.renderCanvas();
      } else if (mod && e.key === '-') {
        e.preventDefault(); State.zoom = Utils.clamp(Utils.round(State.zoom - 0.1, 2), 0.1, 4); Render.renderCanvas();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (State.selectedIds.length) { e.preventDefault(); State.deleteSelected(); }
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const sel = State.getSelectedElements().filter((x) => !x.locked);
        if (!sel.length) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        sel.forEach((el) => {
          if (e.key === 'ArrowLeft') el.x -= step;
          if (e.key === 'ArrowRight') el.x += step;
          if (e.key === 'ArrowUp') el.y -= step;
          if (e.key === 'ArrowDown') el.y += step;
        });
        State.pushHistory();
        Render.renderCanvas();
      } else if (e.key === '?') {
        Modals.openShortcuts();
      }
    });
  }

  async function init() {
    hydrateIcons();
    buildFileMenu();
    State.brand = Storage.loadBrand();
    State.uploads = await Storage.getUploads();
    setTheme(Storage.loadTheme());

    // Charger le dernier projet ou démarrer avec la superbe affiche "Nuit du Jazz"
    const projects = Storage.loadProjects();
    const curId = Storage.getCurrentProjectId();
    const found = projects.find((p) => p.id === curId) || projects[0];
    if (found && found.pages?.length) {
      State.project = found;
    } else {
      State.project = State.createProjectFromTemplate(Templates.LIST[0]);
      Storage.saveProject(State.project);
    }

    State.onChange((reason) => {
      syncTopUI();
      if (reason === 'all' || reason === 'resize') {
        Render.renderCanvas();
        Toolbar.render();
        Panels.render();
      } else if (reason === 'selection') {
        Render.renderSelectionOverlay();
        Render.renderModeBanner();
        Toolbar.render();
        if (State.activeTab === 'layers') Panels.render();
      } else if (reason === 'toolbar') {
        Toolbar.render();
      } else if (reason === 'layers' && State.activeTab === 'layers') {
        Panels.render();
      }
      if (!document.getElementById('notes-panel').hidden) {
        document.getElementById('notes-panel-title').textContent = `Notes de la page ${State.activePageIndex + 1}`;
        const nt = document.getElementById('notes-textarea');
        if (document.activeElement !== nt) nt.value = State.activePage()?.notes || '';
      }
    });

    bindGlobalEvents();
    Interactions.init();
    State.resetHistory();
    State.emit('all');
    Interactions.fitZoom();
    setTimeout(() => Interactions.fitZoom(), 180);
  }

  global.App = App;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
