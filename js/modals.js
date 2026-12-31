(function (global) {
  'use strict';

  const Modals = {};

  function openModal(title, bodyHtml, opts = {}) {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.innerHTML = `
      <div class="modal-dialog ${opts.size || ''}" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h2>${Utils.escapeHtml(title)}</h2>
          <button class="mini-icon-btn" id="modal-close-x" title="Fermer">${Assets.UI_ICONS.close}</button>
        </div>
        <div class="modal-body" id="modal-body-slot">${bodyHtml}</div>
        ${opts.footerHtml !== undefined ? `<div class="modal-footer" id="modal-footer-slot">${opts.footerHtml}</div>` : ''}
      </div>`;
    backdrop.hidden = false;
    backdrop.querySelector('#modal-close-x').onclick = Modals.close;
    backdrop.onclick = (e) => { if (e.target === backdrop) Modals.close(); };
    return backdrop;
  }

  Modals.close = function () {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.hidden = true;
    backdrop.innerHTML = '';
  };

  /* --- ACCUEIL / MES DESIGNS --- */
  Modals.openHome = function () {
    const projects = Storage.loadProjects();
    const m = openModal('Accueil Atelier', `
      <div class="home-hero">
        <div>
          <h3>Créez des affiches remarquables</h3>
          <p>Choisissez un format vierge, un modèle professionnel ou reprenez l’un de vos designs enregistrés.</p>
        </div>
        <button class="primary-btn" id="hm-new-blank">${Assets.UI_ICONS.plus}<span>Affiche vierge A4</span></button>
      </div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Formats populaires</span></div>
        <div class="format-grid" id="hm-formats"></div>
      </div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Mes designs récents (${projects.length})</span></div>
        <div class="projects-grid" id="hm-projects"></div>
      </div>
    `, { size: 'xl', footerHtml: `<button class="btn" id="hm-close">Retour à l’éditeur</button>` });

    m.querySelector('#hm-close').onclick = Modals.close;
    m.querySelector('#hm-new-blank').onclick = () => {
      State.project = State.createBlankProject('Nouvelle affiche', 794, 1123);
      State.activePageIndex = 0; State.selectedIds = [];
      State.resetHistory(); State.emit('all'); Interactions.fitZoom();
      Modals.close();
    };

    const fg = m.querySelector('#hm-formats');
    Assets.FORMATS.forEach((f) => {
      const ratio = f.w / f.h;
      const bw = ratio >= 1 ? 38 : Math.max(18, 38 * ratio);
      const bh = ratio >= 1 ? Math.max(18, 38 / ratio) : 38;
      const card = document.createElement('button');
      card.className = 'format-card';
      card.innerHTML = `<div class="format-icon-box" style="width:${bw}px;height:${bh}px"></div><strong>${f.name}</strong><span>${f.desc}</span>`;
      card.onclick = () => {
        State.project = State.createBlankProject(f.name, f.w, f.h);
        State.activePageIndex = 0; State.selectedIds = [];
        State.resetHistory(); State.emit('all'); Interactions.fitZoom();
        Modals.close();
      };
      fg.appendChild(card);
    });

    const pg = m.querySelector('#hm-projects');
    if (!projects.length) {
      pg.innerHTML = '<div style="color:var(--text-muted);padding:12px">Aucun projet enregistré pour le moment.</div>';
    } else {
      projects.forEach((p) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
          <div class="project-card-preview"></div>
          <div class="project-card-info">
            <strong>${Utils.escapeHtml(p.title || 'Sans titre')}</strong>
            <span>${p.width}×${p.height} px • ${Utils.formatRelativeDate(p.updatedAt)}</span>
          </div>
          <div class="project-card-actions">
            <button class="mini-icon-btn" data-pdel="${p.id}" title="Supprimer">${Assets.UI_ICONS.trash}</button>
          </div>`;
        const prev = card.querySelector('.project-card-preview');
        if (p.pages && p.pages[0]) {
          requestAnimationFrame(() => Render.renderThumbnailInto(prev, p.pages[0], p.width, p.height, prev.clientWidth || 160, 134));
        }
        card.onclick = (e) => {
          if (e.target.closest('[data-pdel]')) {
            e.stopPropagation();
            Storage.deleteProject(p.id);
            Modals.openHome();
            return;
          }
          State.project = Utils.clone(p);
          State.activePageIndex = 0; State.selectedIds = [];
          State.resetHistory(); State.emit('all'); Interactions.fitZoom();
          Modals.close();
        };
        pg.appendChild(card);
      });
    }
  };

  /* --- EXPORT / TÉLÉCHARGEMENT --- */
  Modals.openExport = function () {
    const prj = State.project;
    let fmt = 'png', scale = 2, quality = 0.92, transparent = false, scope = 'current';
    const m = openModal('Exporter le design', `
      <div class="export-preview-box" id="exp-preview"><span style="color:var(--text-muted)">Génération de l’aperçu…</span></div>
      <div class="input-row">
        <div class="field-row" style="flex:1">
          <div class="field-label"><span>Format de fichier</span></div>
          <select id="exp-fmt" class="select">
            <option value="png">PNG (Haute qualité, transparence possible)</option>
            <option value="jpeg">JPEG (Idéal photo & web)</option>
            <option value="webp">WebP (Léger et moderne)</option>
            <option value="svg">SVG (Vectoriel évolutif)</option>
            <option value="pdf">PDF (Document d'impression multi-pages)</option>
            <option value="json">JSON (Projet Atelier modifiable)</option>
          </select>
        </div>
        <div class="field-row" style="width:160px" id="exp-scope-wrap">
          <div class="field-label"><span>Pages</span></div>
          <select id="exp-scope" class="select">
            <option value="current">Page active (${State.activePageIndex + 1})</option>
            <option value="all">Toutes (${prj.pages.length})</option>
          </select>
        </div>
      </div>
      <div id="exp-opts-row" style="display:flex;flex-direction:column;gap:10px"></div>
    `, {
      size: '',
      footerHtml: `<button class="btn" id="exp-cancel">Annuler</button><button class="btn btn-primary" id="exp-go">${Assets.UI_ICONS.download}<span>Télécharger</span></button>`
    });

    const refreshPreview = async () => {
      const box = m.querySelector('#exp-preview');
      try {
        const cv = await Exporter.renderPageToCanvas(State.activePage(), prj.width, prj.height, {
          scale: Math.min(0.6, 480 / Math.max(prj.width, prj.height)),
          transparent: fmt === 'png' && transparent
        });
        box.innerHTML = `<img src="${cv.toDataURL('image/png')}" alt="Aperçu export"/>`;
      } catch (err) {
        box.innerHTML = `<span style="color:var(--danger)">Impossible de générer l'aperçu</span>`;
      }
    };

    const renderOpts = () => {
      const row = m.querySelector('#exp-opts-row');
      row.innerHTML = '';
      if (fmt === 'json' || fmt === 'svg') return;
      row.innerHTML = `
        <div class="field-row"><div class="field-label"><span>Résolution</span><strong id="exp-sc-v">${scale}× (${prj.width * scale} × ${prj.height * scale} px)</strong></div>
          <input id="exp-sc" type="range" min="1" max="3" step="1" value="${scale}"/></div>` +
        (fmt === 'png' ? `<label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600"><input id="exp-tr" type="checkbox" ${transparent ? 'checked' : ''}/> Arrière-plan transparent</label>` :
         `<div class="field-row"><div class="field-label"><span>Qualité JPEG / WebP</span><strong id="exp-q-v">${Math.round(quality * 100)}%</strong></div>
            <input id="exp-q" type="range" min="50" max="100" step="2" value="${Math.round(quality * 100)}"/></div>`);
      row.querySelector('#exp-sc').oninput = (e) => {
        scale = Number(e.target.value);
        row.querySelector('#exp-sc-v').textContent = `${scale}× (${prj.width * scale} × ${prj.height * scale} px)`;
      };
      const tr = row.querySelector('#exp-tr');
      if (tr) tr.onchange = () => { transparent = tr.checked; refreshPreview(); };
      const q = row.querySelector('#exp-q');
      if (q) q.oninput = () => { quality = Number(q.value) / 100; row.querySelector('#exp-q-v').textContent = `${q.value}%`; };
    };

    m.querySelector('#exp-fmt').onchange = (e) => { fmt = e.target.value; renderOpts(); refreshPreview(); };
    m.querySelector('#exp-scope').onchange = (e) => { scope = e.target.value; };
    m.querySelector('#exp-cancel').onclick = Modals.close;
    m.querySelector('#exp-go').onclick = async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = '<span>Export en cours…</span>';
      try {
        await Exporter.run({ format: fmt, scale, quality, transparent, scope });
        Modals.close();
      } catch (err) {
        console.error(err);
        Utils.toast("Erreur lors de l'export", 'error');
        btn.disabled = false;
        btn.innerHTML = `${Assets.UI_ICONS.download}<span>Télécharger</span>`;
      }
    };
    renderOpts();
    refreshPreview();
  };

  /* --- REDIMENSIONNER (MAGIC RESIZE) --- */
  Modals.openResize = function () {
    let unit = 'px';
    const prj = State.project;
    const m = openModal('Redimensionner le design', `
      <div class="input-row">
        <div class="field-row" style="flex:1"><div class="field-label"><span>Largeur</span></div><input id="rs-w" type="number" class="input" value="${prj.width}"/></div>
        <div class="field-row" style="flex:1"><div class="field-label"><span>Hauteur</span></div><input id="rs-h" type="number" class="input" value="${prj.height}"/></div>
        <div class="field-row" style="width:90px"><div class="field-label"><span>Unité</span></div>
          <select id="rs-u" class="select"><option value="px">px</option><option value="mm">mm</option><option value="cm">cm</option></select></div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:12.5px">
        <input type="checkbox" id="rs-scale" checked/> Adapter le contenu proportionnellement (Redimensionnement magique)
      </label>
      <div class="drawer-section-header"><span>Formats prédéfinis</span></div>
      <div class="format-grid" id="rs-presets"></div>
    `, {
      size: 'lg',
      footerHtml: `<button class="btn" id="rs-cancel">Annuler</button><button class="btn btn-primary" id="rs-apply">Appliquer le format</button>`
    });

    const wIn = m.querySelector('#rs-w');
    const hIn = m.querySelector('#rs-h');
    m.querySelector('#rs-u').onchange = (e) => {
      const curPxW = Utils.unitConvert.toPx(Number(wIn.value), unit);
      const curPxH = Utils.unitConvert.toPx(Number(hIn.value), unit);
      unit = e.target.value;
      wIn.value = Utils.unitConvert.fromPx(curPxW, unit);
      hIn.value = Utils.unitConvert.fromPx(curPxH, unit);
    };

    const grid = m.querySelector('#rs-presets');
    Assets.FORMATS.forEach((f) => {
      const card = document.createElement('button');
      card.className = 'format-card';
      card.innerHTML = `<strong>${f.name}</strong><span>${f.w} × ${f.h} px</span>`;
      card.onclick = () => {
        wIn.value = Utils.unitConvert.fromPx(f.w, unit);
        hIn.value = Utils.unitConvert.fromPx(f.h, unit);
      };
      grid.appendChild(card);
    });

    m.querySelector('#rs-cancel').onclick = Modals.close;
    m.querySelector('#rs-apply').onclick = () => {
      const nw = Utils.unitConvert.toPx(Number(wIn.value), unit);
      const nh = Utils.unitConvert.toPx(Number(hIn.value), unit);
      State.resizeProject(nw, nh, m.querySelector('#rs-scale').checked);
      Interactions.fitZoom();
      Modals.close();
    };
  };

  /* --- VUE GRILLE DES PAGES --- */
  Modals.openGridView = function () {
    const prj = State.project;
    const m = openModal(`Vue grille (${prj.pages.length} page${prj.pages.length > 1 ? 's' : ''})`, `
      <div class="grid-view-list" id="gv-list"></div>
    `, { size: 'xl', footerHtml: `<button class="btn" id="gv-add">+ Ajouter une page</button><button class="btn btn-primary" id="gv-close">Terminer</button>` });

    const renderList = () => {
      const list = m.querySelector('#gv-list');
      list.innerHTML = '';
      prj.pages.forEach((pg, idx) => {
        const card = document.createElement('div');
        card.className = 'grid-page-card' + (idx === State.activePageIndex ? ' active' : '');
        card.innerHTML = `<div class="grid-page-preview"></div>` +
          `<div class="grid-page-footer"><span>${idx + 1}. ${Utils.escapeHtml(pg.title || 'Sans titre')}</span>` +
          `<div style="display:flex;gap:2px"><button class="mini-icon-btn" data-dup="${idx}" title="Dupliquer">${Assets.UI_ICONS.copy}</button>` +
          `<button class="mini-icon-btn" data-del="${idx}" title="Supprimer">${Assets.UI_ICONS.trash}</button></div></div>`;
        const prev = card.querySelector('.grid-page-preview');
        requestAnimationFrame(() => Render.renderThumbnailInto(prev, pg, prj.width, prj.height, prev.clientWidth || 170, prev.clientHeight || 230));
        card.onclick = (e) => {
          const dup = e.target.closest('[data-dup]');
          const del = e.target.closest('[data-del]');
          if (dup) { e.stopPropagation(); State.duplicatePage(Number(dup.dataset.dup)); renderList(); return; }
          if (del) { e.stopPropagation(); State.deletePage(Number(del.dataset.del)); renderList(); return; }
          State.activePageIndex = idx; State.selectedIds = []; State.emit('all'); Modals.close();
        };
        list.appendChild(card);
      });
    };
    renderList();
    m.querySelector('#gv-add').onclick = () => { State.addPage(false); renderList(); };
    m.querySelector('#gv-close').onclick = Modals.close;
  };

  /* --- HISTORIQUE DES VERSIONS --- */
  Modals.openVersionHistory = function () {
    const prj = State.project;
    if (!Array.isArray(prj.versions)) prj.versions = [];
    const m = openModal('Historique des versions', `
      <div class="input-row">
        <input id="ver-lbl" class="input" placeholder="Nom de la version (ex. Avant changement de titre)"/>
        <button class="btn btn-primary" id="ver-save">Sauvegarder</button>
      </div>
      <div id="ver-list" style="display:flex;flex-direction:column;gap:8px"></div>
    `, { size: 'sm', footerHtml: `<button class="btn" id="ver-close">Fermer</button>` });

    const renderList = () => {
      const box = m.querySelector('#ver-list');
      box.innerHTML = '';
      if (!prj.versions.length) {
        box.innerHTML = '<div style="color:var(--text-muted);text-align:center;padding:16px">Aucune version enregistrée. Créez un point de restauration ci-dessus.</div>';
        return;
      }
      prj.versions.forEach((v, idx) => {
        const row = document.createElement('div');
        row.className = 'layer-item';
        row.innerHTML = `<div style="flex:1"><strong>${Utils.escapeHtml(v.label)}</strong><br/><small style="color:var(--text-muted)">${Utils.formatRelativeDate(v.ts)}</small></div>` +
          `<button class="btn btn-sm" data-rest="${idx}">Restaurer</button>`;
        row.querySelector('[data-rest]').onclick = () => {
          State.project.width = v.data.width;
          State.project.height = v.data.height;
          State.project.pages = Utils.clone(v.data.pages);
          State.activePageIndex = 0; State.selectedIds = [];
          State.pushHistory(); State.emit('all'); Interactions.fitZoom();
          Utils.toast('Version restaurée', 'success');
          Modals.close();
        };
        box.appendChild(row);
      });
    };
    renderList();
    m.querySelector('#ver-save').onclick = () => {
      State.saveVersionSnapshot(m.querySelector('#ver-lbl').value.trim());
      m.querySelector('#ver-lbl').value = '';
      renderList();
    };
    m.querySelector('#ver-close').onclick = Modals.close;
  };

  /* --- RACCOURCIS --- */
  Modals.openShortcuts = function () {
    const html = `<div class="kbd-list">${Assets.SHORTCUTS.map(([lbl, key]) =>
      `<div class="kbd-row"><span>${lbl}</span><kbd>${key}</kbd></div>`
    ).join('')}</div>`;
    const m = openModal('Raccourcis clavier', html, { size: '', footerHtml: `<button class="btn btn-primary" id="sh-ok">Compris</button>` });
    m.querySelector('#sh-ok').onclick = Modals.close;
  };

  /* --- ÉDITEUR DE TABLEAU --- */
  Modals.openTableEditor = function (elId) {
    const el = State.getElement(elId);
    if (!el) return;
    const data = Utils.clone(el.data);
    const m = openModal('Éditer le tableau', `
      <div class="input-row">
        <button class="btn btn-sm" id="tb-add-r">+ Ligne</button>
        <button class="btn btn-sm" id="tb-rem-r">− Ligne</button>
        <button class="btn btn-sm" id="tb-add-c">+ Colonne</button>
        <button class="btn btn-sm" id="tb-rem-c">− Colonne</button>
        <input type="color" id="tb-hbg" value="${el.headerBg || '#7c3aed'}" title="Couleur en-tête"/>
        <input type="color" id="tb-cbg" value="${el.cellBg || '#ffffff'}" title="Couleur cellules"/>
      </div>
      <div style="overflow:auto;max-height:320px"><table class="data-editor-table" id="tb-grid"></table></div>
    `, { size: 'lg', footerHtml: `<button class="btn" id="tb-cancel">Annuler</button><button class="btn btn-primary" id="tb-save">Enregistrer</button>` });

    const draw = () => {
      const g = m.querySelector('#tb-grid');
      g.innerHTML = '';
      data.forEach((row, ri) => {
        const tr = document.createElement('tr');
        row.forEach((val, ci) => {
          const td = document.createElement('td');
          const inp = document.createElement('input');
          inp.value = val;
          inp.oninput = () => { data[ri][ci] = inp.value; };
          td.appendChild(inp); tr.appendChild(td);
        });
        g.appendChild(tr);
      });
    };
    draw();
    m.querySelector('#tb-add-r').onclick = () => { data.push(new Array(data[0].length).fill('')); draw(); };
    m.querySelector('#tb-rem-r').onclick = () => { if (data.length > 2) { data.pop(); draw(); } };
    m.querySelector('#tb-add-c').onclick = () => { data.forEach((r, i) => r.push(i === 0 ? 'Col.' : '')); draw(); };
    m.querySelector('#tb-rem-c').onclick = () => { if (data[0].length > 1) { data.forEach((r) => r.pop()); draw(); } };
    m.querySelector('#tb-cancel').onclick = Modals.close;
    m.querySelector('#tb-save').onclick = () => {
      el.data = data;
      el.rows = data.length;
      el.cols = data[0].length;
      el.headerBg = m.querySelector('#tb-hbg').value;
      el.headerColor = Utils.isLightColor(el.headerBg) ? '#0f172a' : '#ffffff';
      el.cellBg = m.querySelector('#tb-cbg').value;
      el.cellColor = Utils.isLightColor(el.cellBg) ? '#0f172a' : '#ffffff';
      State.pushHistory(); State.emit('all'); Modals.close();
    };
  };

  /* --- ÉDITEUR DE GRAPHIQUE --- */
  Modals.openChartEditor = function (elId) {
    const el = State.getElement(elId);
    if (!el) return;
    const labels = [...(el.labels || ['A', 'B', 'C'])];
    const values = [...(el.values || [20, 40, 60])];
    const m = openModal('Données du graphique', `
      <div class="input-row">
        <div class="field-row" style="flex:1"><div class="field-label"><span>Titre</span></div><input id="ch-title" class="input" value="${Utils.escapeHtml(el.title || '')}"/></div>
        <div class="field-row" style="width:160px"><div class="field-label"><span>Type</span></div>
          <select id="ch-type" class="select">
            <option value="bar">Barres verticales</option>
            <option value="hbar">Barres horizontales</option>
            <option value="line">Courbe</option>
            <option value="donut">Anneau / Donut</option>
          </select>
        </div>
      </div>
      <div id="ch-rows" style="display:flex;flex-direction:column;gap:6px"></div>
      <button class="btn btn-sm" id="ch-add">+ Ajouter une série</button>
    `, { footerHtml: `<button class="btn" id="ch-cancel">Annuler</button><button class="btn btn-primary" id="ch-save">Mettre à jour</button>` });
    m.querySelector('#ch-type').value = el.chartType || 'bar';

    const draw = () => {
      const box = m.querySelector('#ch-rows');
      box.innerHTML = '';
      labels.forEach((lbl, i) => {
        const row = document.createElement('div');
        row.className = 'input-row';
        row.innerHTML = `<input class="input" value="${Utils.escapeHtml(lbl)}" placeholder="Label"/>` +
          `<input class="input" type="number" value="${values[i]}" style="width:110px"/>` +
          `<button class="mini-icon-btn">${Assets.UI_ICONS.trash}</button>`;
        const [li, vi] = row.querySelectorAll('input');
        li.oninput = () => { labels[i] = li.value; };
        vi.oninput = () => { values[i] = Number(vi.value) || 0; };
        row.querySelector('button').onclick = () => { if (labels.length > 1) { labels.splice(i, 1); values.splice(i, 1); draw(); } };
        box.appendChild(row);
      });
    };
    draw();
    m.querySelector('#ch-add').onclick = () => { labels.push(`S${labels.length + 1}`); values.push(50); draw(); };
    m.querySelector('#ch-cancel').onclick = Modals.close;
    m.querySelector('#ch-save').onclick = () => {
      el.title = m.querySelector('#ch-title').value;
      el.chartType = m.querySelector('#ch-type').value;
      el.labels = labels;
      el.values = values;
      State.pushHistory(); State.emit('all'); Modals.close();
    };
  };

  /* --- ÉDITEUR DE CODE QR --- */
  Modals.openQREditor = function (elId) {
    const el = State.getElement(elId);
    if (!el) return;
    const m = openModal('Modifier le Code QR', `
      <div class="field-row"><div class="field-label"><span>Lien / Texte encodé</span></div><input id="qre-t" class="input" value="${Utils.escapeHtml(el.qrText)}"/></div>
      <div class="input-row">
        <div class="field-row" style="flex:1"><div class="field-label"><span>Couleur</span></div><input id="qre-fg" type="color" value="${el.fg || '#0f172a'}" style="width:100%;height:34px"/></div>
        <div class="field-row" style="flex:1"><div class="field-label"><span>Fond</span></div><input id="qre-bg" type="color" value="${el.bg || '#ffffff'}" style="width:100%;height:34px"/></div>
      </div>
    `, { size: 'sm', footerHtml: `<button class="btn" id="qre-cancel">Annuler</button><button class="btn btn-primary" id="qre-save">Appliquer</button>` });
    m.querySelector('#qre-cancel').onclick = Modals.close;
    m.querySelector('#qre-save').onclick = () => {
      el.qrText = m.querySelector('#qre-t').value;
      el.fg = m.querySelector('#qre-fg').value;
      el.bg = m.querySelector('#qre-bg').value;
      State.pushHistory(); State.emit('all'); Modals.close();
    };
  };

  /* --- MODE PRÉSENTATEUR PLEIN ÉCRAN --- */
  Modals.openPresenter = function () {
    const overlay = document.getElementById('presenter-overlay');
    const prj = State.project;
    let idx = State.activePageIndex;

    const renderSlide = () => {
      const pg = prj.pages[idx];
      const maxW = window.innerWidth - 80;
      const maxH = window.innerHeight - 130;
      const s = Math.min(maxW / prj.width, maxH / prj.height);
      overlay.innerHTML = `
        <div class="presenter-stage">
          <div id="pres-canvas" style="width:${prj.width * s}px;height:${prj.height * s}px;position:relative;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.65);background:#fff"></div>
        </div>
        <div class="presenter-controls">
          <button id="pres-prev" ${idx === 0 ? 'disabled' : ''}>← Précédent</button>
          <span>${idx + 1} / ${prj.pages.length}</span>
          <button id="pres-next" ${idx >= prj.pages.length - 1 ? 'disabled' : ''}>Suivant →</button>
          <button id="pres-exit">Quitter (Échap)</button>
        </div>`;
      const host = overlay.querySelector('#pres-canvas');
      Render.renderThumbnailInto(host, pg, prj.width, prj.height, prj.width * s, prj.height * s);
      overlay.querySelector('#pres-prev').onclick = () => { if (idx > 0) { idx--; renderSlide(); } };
      overlay.querySelector('#pres-next').onclick = () => { if (idx < prj.pages.length - 1) { idx++; renderSlide(); } };
      overlay.querySelector('#pres-exit').onclick = closePres;
    };

    const onKey = (e) => {
      if (e.key === 'Escape') closePres();
      if (e.key === 'ArrowRight' || e.key === ' ') { if (idx < prj.pages.length - 1) { idx++; renderSlide(); } }
      if (e.key === 'ArrowLeft') { if (idx > 0) { idx--; renderSlide(); } }
    };
    const closePres = () => {
      overlay.hidden = true;
      overlay.innerHTML = '';
      window.removeEventListener('keydown', onKey);
    };
    overlay.hidden = false;
    window.addEventListener('keydown', onKey);
    renderSlide();
  };

  global.Modals = Modals;
})(window);
