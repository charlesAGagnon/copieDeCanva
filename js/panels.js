(function (global) {
  'use strict';

  const Panels = {
    designSubTab: 'templates',
    designCat: 'Tout',
    designSearch: '',
    elementsSearch: '',
    appTool: 'qr',
    setDesignSubTab(sub) {
      this.designSubTab = sub;
      this.render();
    }
  };

  function centerPos(w, h) {
    return {
      x: Math.round((State.project.width - w) / 2),
      y: Math.round((State.project.height - h) / 2)
    };
  }

  Panels.render = function () {
    const container = document.getElementById('drawer-content');
    if (!container || !State.project) return;
    const tab = State.activeTab;

    document.querySelectorAll('.rail-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'design') renderDesign(container);
    else if (tab === 'elements') renderElements(container);
    else if (tab === 'text') renderText(container);
    else if (tab === 'brand') renderBrand(container);
    else if (tab === 'uploads') renderUploads(container);
    else if (tab === 'draw') renderDraw(container);
    else if (tab === 'backgrounds') renderBackgrounds(container);
    else if (tab === 'layers') renderLayers(container);
    else if (tab === 'apps') renderApps(container);
  };

  /* --- 1. DESIGN (MODÈLES & STYLES) --- */
  function renderDesign(c) {
    c.innerHTML = `
      <h3 class="drawer-title">Design</h3>
      <div class="pill-tabs">
        <button class="pill-tab ${Panels.designSubTab === 'templates' ? 'active' : ''}" data-sub="templates">Modèles</button>
        <button class="pill-tab ${Panels.designSubTab === 'styles' ? 'active' : ''}" data-sub="styles">Styles</button>
      </div>
      <div id="design-body" class="drawer-section"></div>`;
    c.querySelectorAll('[data-sub]').forEach((b) => {
      b.onclick = () => { Panels.designSubTab = b.dataset.sub; renderDesign(c); };
    });

    const body = c.querySelector('#design-body');
    if (Panels.designSubTab === 'styles') {
      body.innerHTML = `<div class="drawer-section-header"><span>Palettes harmonieuses</span></div>`;
      Assets.PALETTES.forEach((pal) => {
        const card = document.createElement('button');
        card.className = 'palette-card';
        card.innerHTML = `<div class="palette-swatches">` +
          [pal.bg, pal.primary, pal.secondary, pal.accent, pal.text].map((col) => `<div style="background:${col}"></div>`).join('') +
          `</div><span class="palette-card-name">${pal.name}</span>`;
        card.onclick = () => State.applyPaletteToPage(pal);
        body.appendChild(card);
      });
      return;
    }

    const cats = ['Tout', ...new Set(Templates.LIST.map((t) => t.category))];
    body.innerHTML = `
      <div class="search-box">${Assets.UI_ICONS.search}<input id="tpl-search" type="text" placeholder="Rechercher un modèle…" value="${Utils.escapeHtml(Panels.designSearch)}"/></div>
      <div class="chip-row" id="tpl-cats"></div>
      <div class="template-grid" id="tpl-grid"></div>`;
    const catsEl = body.querySelector('#tpl-cats');
    cats.forEach((cat) => {
      const ch = document.createElement('button');
      ch.className = 'chip' + (Panels.designCat === cat ? ' active' : '');
      ch.textContent = cat;
      ch.onclick = () => { Panels.designCat = cat; renderDesign(c); };
      catsEl.appendChild(ch);
    });

    const fillGrid = () => {
      const grid = body.querySelector('#tpl-grid');
      grid.innerHTML = '';
      const q = Panels.designSearch.toLowerCase().trim();
      const filtered = Templates.LIST.filter((t) => {
        const okCat = Panels.designCat === 'Tout' || t.category === Panels.designCat;
        const okQ = !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
        return okCat && okQ;
      });
      filtered.forEach((tpl) => {
        const card = document.createElement('div');
        card.className = 'template-card';
        const aspectCls = tpl.w === tpl.h ? 'square' : tpl.h / tpl.w > 1.6 ? 'story' : '';
        card.innerHTML = `<div class="template-thumb ${aspectCls}"></div>` +
          `<div class="template-thumb-meta"><span>${Utils.escapeHtml(tpl.name)}</span><span>${tpl.category}</span></div>`;
        const thumb = card.querySelector('.template-thumb');
        const built = tpl.build();
        requestAnimationFrame(() => {
          Render.renderThumbnailInto(thumb, { background: built.background, elements: built.elements }, tpl.w, tpl.h, thumb.clientWidth || 132, thumb.clientHeight || 184);
        });
        card.onclick = () => App.applyTemplate(tpl);
        grid.appendChild(card);
      });
      if (!filtered.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;color:var(--text-muted);text-align:center;padding:20px">Aucun modèle trouvé.</div>';
      }
    };
    body.querySelector('#tpl-search').oninput = (e) => { Panels.designSearch = e.target.value; fillGrid(); };
    fillGrid();
  }

  /* --- 2. ÉLÉMENTS (Formes, Cadres, Stickers, Icônes, Graphiques, Tableaux, Grilles) --- */
  function renderElements(c) {
    c.innerHTML = `
      <h3 class="drawer-title">Éléments</h3>
      <div class="search-box">${Assets.UI_ICONS.search}<input id="el-search" type="text" placeholder="Forme, icône, autocollant…" value="${Utils.escapeHtml(Panels.elementsSearch)}"/></div>
      <div id="el-body" class="drawer-section" style="gap:14px"></div>`;
    const body = c.querySelector('#el-body');

    const draw = () => {
      body.innerHTML = '';
      const q = Panels.elementsSearch.toLowerCase().trim();

      // Formes
      const shapes = Assets.SHAPES.filter((s) => !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
      if (shapes.length) {
        const sec = sectionBlock('Formes & Lignes', 'element-grid');
        shapes.forEach((s) => {
          const tile = document.createElement('button');
          tile.className = 'asset-tile';
          tile.title = s.name;
          tile.innerHTML = Render.buildShapeSvg({ id: 'pv' + s.id, shapeType: s.id, w: 60, h: 60, fill: '#7c3aed', stroke: s.id.includes('line') || s.id === 'arrowLine' ? '#7c3aed' : 'none', strokeWidth: s.id.includes('line') || s.id === 'arrowLine' ? 5 : 0 }, 'pv');
          tile.onclick = () => {
            const pos = centerPos(s.w, s.h);
            State.addElement(Templates.helpers.makeShape(s.id, pos.x, pos.y, s.w, s.h, {
              name: s.name,
              fill: s.id === 'line' || s.id === 'arrowLine' ? 'transparent' : '#7c3aed',
              stroke: s.id === 'line' || s.id === 'arrowLine' ? '#0f172a' : 'transparent',
              strokeWidth: s.id === 'line' || s.id === 'arrowLine' ? 6 : 0
            }));
          };
          sec.grid.appendChild(tile);
        });
        body.appendChild(sec.wrap);
      }

      // Cadres photo
      const frames = Assets.FRAMES.filter((f) => !q || f.name.toLowerCase().includes(q) || 'cadre photo'.includes(q));
      if (frames.length) {
        const sec = sectionBlock('Cadres photo', 'element-grid');
        frames.forEach((f) => {
          const tile = document.createElement('button');
          tile.className = 'asset-tile';
          tile.title = `Cadre ${f.name} (déposez une image dessus)`;
          const boxStyle = f.style === 'polaroid'
            ? 'background:#fff;padding:3px 3px 9px;border:1px solid #cbd5e1'
            : `clip-path:${f.clip};`;
          tile.innerHTML = `<div style="width:100%;height:100%;${boxStyle}"><div style="width:100%;height:100%;background:linear-gradient(180deg,#bae6fd 0%,#bbf7d0 58%,#4ade80 100%)"></div></div>`;
          tile.onclick = () => {
            const pos = centerPos(260, 260);
            State.addElement({
              id: Utils.uid('frm'), type: 'frame', name: `Cadre ${f.name}`,
              x: pos.x, y: pos.y, w: 260, h: f.id === 'arch' ? 320 : 260,
              rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
              frameType: f.id, src: null, filters: Utils.clone(Assets.FILTER_PRESETS[0].filters), panX: 0, panY: 0, zoom: 1
            });
          };
          sec.grid.appendChild(tile);
        });
        body.appendChild(sec.wrap);
      }

      // Autocollants
      const stickers = Assets.STICKERS.filter((s) => !q || s.name.toLowerCase().includes(q) || s.tags.includes(q));
      if (stickers.length) {
        const sec = sectionBlock('Graphismes & Autocollants', 'element-grid cols-3');
        stickers.forEach((s) => {
          const tile = document.createElement('button');
          tile.className = 'asset-tile';
          tile.title = s.name;
          tile.innerHTML = s.svg;
          tile.onclick = () => {
            const pos = centerPos(180, 180);
            State.addElement(Templates.helpers.makeSticker(s.id, pos.x, pos.y, 180, 180, { name: s.name }));
          };
          sec.grid.appendChild(tile);
        });
        body.appendChild(sec.wrap);
      }

      // Icônes
      const icons = Assets.POSTER_ICONS.filter((i) => !q || i.name.toLowerCase().includes(q) || i.tags.includes(q));
      if (icons.length) {
        const sec = sectionBlock('Icônes', 'element-grid');
        icons.forEach((i) => {
          const tile = document.createElement('button');
          tile.className = 'asset-tile';
          tile.style.color = 'var(--text-primary)';
          tile.title = i.name;
          tile.innerHTML = i.svg;
          tile.onclick = () => {
            const pos = centerPos(72, 72);
            State.addElement(Templates.helpers.makeIcon(i.id, pos.x, pos.y, 72, 72, '#0f172a', { name: i.name }));
          };
          sec.grid.appendChild(tile);
        });
        body.appendChild(sec.wrap);
      }

      // Graphiques & Tableaux
      if (!q || 'graphique tableau chart qr'.includes(q)) {
        const sec = sectionBlock('Données & Tableaux', 'element-grid cols-2');
        const items = [
          ['Barres', 'bar', Assets.UI_ICONS.chart, () => addChart('bar')],
          ['Barres H', 'hbar', Assets.UI_ICONS.chart, () => addChart('hbar')],
          ['Courbe', 'line', Assets.UI_ICONS.chart, () => addChart('line')],
          ['Anneau', 'donut', Assets.UI_ICONS.chart, () => addChart('donut')],
          ['Tableau 3×3', 'table', Assets.UI_ICONS.table, () => addTable(3, 3)],
          ['Code QR', 'qr', Assets.UI_ICONS.qr, () => {
            const pos = centerPos(180, 180);
            State.addElement(Templates.helpers.makeQR('https://atelier.local', pos.x, pos.y, 180));
          }]
        ];
        items.forEach(([label, , ico, fn]) => {
          const b = document.createElement('button');
          b.className = 'btn btn-sm';
          b.innerHTML = `${ico}<span>${label}</span>`;
          b.onclick = fn;
          sec.grid.appendChild(b);
        });
        body.appendChild(sec.wrap);
      }

      // Grilles de collage photo
      if (!q || 'grille collage'.includes(q)) {
        const sec = sectionBlock('Grilles photo', 'element-grid cols-3');
        const layouts = [
          { name: '2 Colonnes', cells: [[0,0,0.49,1],[0.51,0,0.49,1]] },
          { name: '2×2', cells: [[0,0,0.49,0.49],[0.51,0,0.49,0.49],[0,0.51,0.49,0.49],[0.51,0.51,0.49,0.49]] },
          { name: '1 + 2', cells: [[0,0,1,0.58],[0,0.6,0.49,0.4],[0.51,0.6,0.49,0.4]] }
        ];
        layouts.forEach((lay) => {
          const tile = document.createElement('button');
          tile.className = 'asset-tile';
          tile.title = `Grille ${lay.name}`;
          tile.innerHTML = `<div style="position:relative;width:100%;height:100%">` +
            lay.cells.map(([cx, cy, cw, ch]) => `<div style="position:absolute;left:${cx*100}%;top:${cy*100}%;width:${cw*100}%;height:${ch*100}%;background:#93c5fd;border-radius:2px"></div>`).join('') +
            `</div>`;
          tile.onclick = () => {
            const pw = State.project.width, ph = State.project.height;
            const pad = 40, gw = pw - pad * 2, gh = ph * 0.55;
            const sy = (ph - gh) / 2;
            const gid = Utils.uid('grp');
            const framesEls = lay.cells.map(([cx, cy, cw, ch], idx) => ({
              id: Utils.uid('frm'), type: 'frame', name: `Cellule ${idx + 1}`,
              x: Math.round(pad + cx * gw), y: Math.round(sy + cy * gh),
              w: Math.round(cw * gw), h: Math.round(ch * gh),
              rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: gid, animation: 'none',
              frameType: 'rect', src: null, filters: Utils.clone(Assets.FILTER_PRESETS[0].filters), panX: 0, panY: 0, zoom: 1
            }));
            State.addElements(framesEls);
          };
          sec.grid.appendChild(tile);
        });
        body.appendChild(sec.wrap);
      }
    };

    c.querySelector('#el-search').oninput = (e) => { Panels.elementsSearch = e.target.value; draw(); };
    draw();
  }

  function sectionBlock(title, gridCls) {
    const wrap = document.createElement('div');
    wrap.className = 'drawer-section';
    wrap.innerHTML = `<div class="drawer-section-header"><span>${title}</span></div><div class="${gridCls}"></div>`;
    return { wrap, grid: wrap.querySelector(`.${gridCls.split(' ')[0]}`) };
  }

  function addChart(chartType) {
    const pos = centerPos(440, 290);
    State.addElement({
      id: Utils.uid('cht'), type: 'chart', name: 'Graphique',
      x: pos.x, y: pos.y, w: 440, h: 290,
      rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
      chartType,
      title: 'Évolution 2026',
      labels: ['T1', 'T2', 'T3', 'T4'],
      values: [35, 62, 48, 84],
      colors: ['#7c3aed', '#06b6d4', '#f59e0b', '#ec4899'],
      textColor: '#0f172a',
      showValues: true
    });
  }

  function addTable(rows, cols) {
    const pos = centerPos(500, 220);
    const data = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, col) => r === 0 ? `Colonne ${col + 1}` : `Valeur ${r}.${col + 1}`)
    );
    State.addElement({
      id: Utils.uid('tbl'), type: 'table', name: 'Tableau',
      x: pos.x, y: pos.y, w: 500, h: 220,
      rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
      rows, cols, data,
      headerBg: '#7c3aed', headerColor: '#ffffff',
      cellBg: '#ffffff', cellColor: '#0f172a',
      borderColor: '#cbd5e1', fontSize: 18
    });
  }

  /* --- 3. TEXTE --- */
  function renderText(c) {
    c.innerHTML = `
      <h3 class="drawer-title">Texte</h3>
      <button class="btn btn-primary btn-full" id="btn-add-txt-box">${Assets.UI_ICONS.text}<span>Ajouter une zone de texte</span></button>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Styles rapides</span></div>
        <button class="text-preset-btn" id="tp-h1" style="font-size:24px;font-weight:800;font-family:'Syne',sans-serif">Ajouter un titre</button>
        <button class="text-preset-btn" id="tp-h2" style="font-size:17px;font-weight:700;font-family:'Montserrat',sans-serif">Ajouter un sous-titre</button>
        <button class="text-preset-btn" id="tp-body" style="font-size:13px;font-weight:500">Ajouter un corps de texte</button>
      </div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Combinaisons typographiques</span></div>
        <div id="pairings-list" style="display:flex;flex-direction:column;gap:8px"></div>
      </div>`;
    const addT = (txt, size, font, weight = '700') => {
      const w = Math.min(State.project.width * 0.78, 560);
      const h = Math.max(60, size * 1.5);
      const pos = centerPos(w, h);
      const el = Templates.helpers.makeText(txt, pos.x, pos.y, w, h, { fontFamily: font, fontSize: size, fontWeight: weight, color: '#0f172a' });
      State.addElement(el);
    };
    c.querySelector('#btn-add-txt-box').onclick = () => addT('Votre texte ici', 34, State.brand?.fonts?.body || 'Inter', '600');
    c.querySelector('#tp-h1').onclick = () => addT('GRAND TITRE', 72, State.brand?.fonts?.heading || 'Syne', '800');
    c.querySelector('#tp-h2').onclick = () => addT('Sous-titre accrocheur', 38, State.brand?.fonts?.subheading || 'Montserrat', '700');
    c.querySelector('#tp-body').onclick = () => addT('Ajoutez votre description détaillée, dates, lieu et informations importantes.', 22, State.brand?.fonts?.body || 'Inter', '400');

    const list = c.querySelector('#pairings-list');
    Templates.TEXT_PAIRINGS.forEach((p) => {
      const card = document.createElement('button');
      card.className = 'font-pair-card';
      card.setAttribute('style', p.previewStyle);
      card.innerHTML = `<div style="font-size:20px;font-weight:900;line-height:1">${Utils.escapeHtml(p.previewTop)}</div>` +
                       `<div style="font-size:13px;font-weight:600;opacity:0.9">${Utils.escapeHtml(p.previewBottom)}</div>`;
      card.onclick = () => {
        const els = p.create(State.project.width / 2, State.project.height / 2);
        const gid = Utils.uid('grp');
        els.forEach((x) => { x.groupId = gid; });
        State.addElements(els);
      };
      list.appendChild(card);
    });
  }

  /* --- 4. MARQUE (BRAND KIT) --- */
  function renderBrand(c) {
    const b = State.brand;
    c.innerHTML = `
      <h3 class="drawer-title">Identité de marque</h3>
      <div class="field-row"><div class="field-label"><span>Nom de la marque</span></div><input id="br-name" class="input" value="${Utils.escapeHtml(b.name)}"/></div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Couleurs de marque</span><button class="btn btn-sm" id="br-add-col">+ Couleur</button></div>
        <div class="color-grid" id="br-colors"></div>
        <button class="btn btn-sm btn-full" id="br-apply-pal">Appliquer à la page</button>
      </div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Polices de marque</span></div>
        <div class="field-row"><div class="field-label"><span>Titre</span></div><select id="br-f-h" class="select"></select></div>
        <div class="field-row"><div class="field-label"><span>Sous-titre</span></div><select id="br-f-s" class="select"></select></div>
        <div class="field-row"><div class="field-label"><span>Corps</span></div><select id="br-f-b" class="select"></select></div>
      </div>
      <div class="drawer-section">
        <div class="drawer-section-header"><span>Logos</span><button class="btn btn-sm" id="br-add-logo">+ Importer</button></div>
        <div class="upload-grid" id="br-logos"></div>
      </div>`;
    c.querySelector('#br-name').onchange = (e) => { b.name = e.target.value; Storage.saveBrand(b); };
    const colBox = c.querySelector('#br-colors');
    b.colors.forEach((col, i) => {
      const inp = document.createElement('input');
      inp.type = 'color'; inp.value = col; inp.className = 'color-dot'; inp.style.padding = '0';
      inp.title = 'Modifier • Clic droit pour supprimer';
      inp.onchange = () => { b.colors[i] = inp.value; Storage.saveBrand(b); };
      inp.oncontextmenu = (e) => { e.preventDefault(); if (b.colors.length > 1) { b.colors.splice(i, 1); Storage.saveBrand(b); renderBrand(c); } };
      colBox.appendChild(inp);
    });
    c.querySelector('#br-add-col').onclick = () => { b.colors.push('#10b981'); Storage.saveBrand(b); renderBrand(c); };
    c.querySelector('#br-apply-pal').onclick = () => {
      State.applyPaletteToPage({
        name: b.name,
        bg: b.colors[4] || '#f8fafc',
        primary: b.colors[0] || '#7c3aed',
        secondary: b.colors[1] || '#06b6d4',
        accent: b.colors[3] || '#f59e0b',
        text: b.colors[2] || '#0f172a'
      });
    };

    [['#br-f-h', 'heading'], ['#br-f-s', 'subheading'], ['#br-f-b', 'body']].forEach(([selId, key]) => {
      const s = c.querySelector(selId);
      Assets.FONTS.forEach((f) => {
        const o = document.createElement('option');
        o.value = f.name; o.textContent = f.name;
        if (b.fonts[key] === f.name) o.selected = true;
        s.appendChild(o);
      });
      s.onchange = () => { b.fonts[key] = s.value; Storage.saveBrand(b); };
    });

    const logoBox = c.querySelector('#br-logos');
    (b.logos || []).forEach((lg, idx) => {
      const d = document.createElement('div');
      d.className = 'upload-item';
      d.innerHTML = `<img src="${lg}"/><button class="upload-item-del">${Assets.UI_ICONS.close}</button>`;
      d.onclick = (e) => {
        if (e.target.closest('.upload-item-del')) { b.logos.splice(idx, 1); Storage.saveBrand(b); renderBrand(c); return; }
        App.insertImageFromSrc(lg, 'Logo');
      };
      logoBox.appendChild(d);
    });
    c.querySelector('#br-add-logo').onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = () => {
        const f = inp.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => { b.logos.push(r.result); Storage.saveBrand(b); renderBrand(c); };
        r.readAsDataURL(f);
      };
      inp.click();
    };
  }

  /* --- 5. IMPORTER (UPLOADS) --- */
  function renderUploads(c) {
    c.innerHTML = `
      <h3 class="drawer-title">Importer des médias</h3>
      <button class="btn btn-primary btn-full" id="btn-upload-trigger">${Assets.UI_ICONS.upload}<span>Importer des images</span></button>
      <div class="dropzone" id="upload-dropzone">${Assets.UI_ICONS.image}<span>Glissez vos images ici<br/><small>PNG, JPG, WebP, SVG • Ctrl+V supporté</small></span></div>
      <div class="drawer-section-header"><span>Bibliothèque (${State.uploads.length})</span></div>
      <div class="upload-grid" id="uploads-grid"></div>`;
    c.querySelector('#btn-upload-trigger').onclick = () => App.triggerImageUpload();
    const dz = c.querySelector('#upload-dropzone');
    dz.onclick = () => App.triggerImageUpload();
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('dragover'); };
    dz.ondragleave = () => dz.classList.remove('dragover');
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('dragover'); App.handleImageFiles(e.dataTransfer.files); };

    const grid = c.querySelector('#uploads-grid');
    State.uploads.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'upload-item';
      card.draggable = true;
      card.title = 'Cliquer pour insérer • Glisser sur un cadre';
      card.innerHTML = `<img src="${item.src}" alt="${Utils.escapeHtml(item.name)}"/><button class="upload-item-del" title="Supprimer">${Assets.UI_ICONS.close}</button>`;
      card.ondragstart = (e) => e.dataTransfer.setData('text/atelier-image', item.src);
      card.onclick = async (e) => {
        if (e.target.closest('.upload-item-del')) {
          await Storage.removeUpload(item.id);
          State.uploads = State.uploads.filter((x) => x.id !== item.id);
          renderUploads(c);
          return;
        }
        App.insertImageFromSrc(item.src, item.name);
      };
      grid.appendChild(card);
    });
  }

  /* --- 6. DESSINER --- */
  function renderDraw(c) {
    const ds = State.drawSettings;
    const tools = [
      ['pen', 'Stylo', Assets.UI_ICONS.pen],
      ['marker', 'Marqueur', Assets.UI_ICONS.marker],
      ['highlighter', 'Surligneur', Assets.UI_ICONS.highlighter],
      ['neon', 'Néon', Assets.UI_ICONS.sparkles],
      ['eraser', 'Gomme', Assets.UI_ICONS.eraser]
    ];
    c.innerHTML = `
      <h3 class="drawer-title">Dessiner</h3>
      <div class="brush-cards" id="brush-tools"></div>
      <div class="field-row"><div class="field-label"><span>Épaisseur</span><strong id="drw-sz-v">${ds.size}px</strong></div><input id="drw-sz" type="range" min="1" max="42" value="${ds.size}"/></div>
      <div class="field-row"><div class="field-label"><span>Opacité</span><strong id="drw-op-v">${Math.round(ds.opacity * 100)}%</strong></div><input id="drw-op" type="range" min="10" max="100" value="${Math.round(ds.opacity * 100)}"/></div>
      <div class="drawer-section"><div class="drawer-section-header"><span>Couleur du trait</span></div><div class="color-grid" id="drw-colors"></div></div>
      <button class="btn ${State.drawMode ? 'btn-primary' : ''} btn-full" id="drw-done">${Assets.UI_ICONS.check}<span>${State.drawMode ? 'Quitter le mode dessin' : 'Activer le mode dessin'}</span></button>`;

    const bt = c.querySelector('#brush-tools');
    tools.forEach(([id, lbl, ico]) => {
      const b = document.createElement('button');
      b.className = 'brush-card' + (ds.tool === id ? ' active' : '');
      b.innerHTML = `${ico}<span>${lbl}</span>`;
      b.onclick = () => {
        ds.tool = id;
        if (id === 'highlighter' && ds.size < 16) ds.size = 20;
        if (id === 'pen' && ds.size > 14) ds.size = 5;
        if (id === 'marker') ds.size = 12;
        renderDraw(c);
        Render.renderModeBanner();
      };
      bt.appendChild(b);
    });
    const sz = c.querySelector('#drw-sz');
    sz.oninput = () => { ds.size = Number(sz.value); c.querySelector('#drw-sz-v').textContent = `${ds.size}px`; };
    const op = c.querySelector('#drw-op');
    op.oninput = () => { ds.opacity = Number(op.value) / 100; c.querySelector('#drw-op-v').textContent = `${op.value}%`; };
    const cg = c.querySelector('#drw-colors');
    Assets.QUICK_COLORS.slice(0, 21).forEach((col) => {
      const d = document.createElement('button');
      d.className = 'color-dot' + (ds.color === col ? ' selected' : '');
      d.style.background = col;
      d.onclick = () => { ds.color = col; renderDraw(c); };
      cg.appendChild(d);
    });
    c.querySelector('#drw-done').onclick = () => {
      State.drawMode = !State.drawMode;
      State.emit('all');
      if (!State.drawMode) App.switchTab('elements');
    };
  }

  /* --- 7. FONDS ARTISTIQUES --- */
  function renderBackgrounds(c) {
    const pg = State.activePage();
    c.innerHTML = `
      <h3 class="drawer-title">Arrière-plans</h3>
      <div class="drawer-section"><div class="drawer-section-header"><span>Couleurs unies</span></div><div class="color-grid" id="bg-solids"></div></div>
      <div class="drawer-section"><div class="drawer-section-header"><span>Dégradés</span></div><div class="element-grid cols-3" id="bg-grads"></div></div>
      <div class="drawer-section"><div class="drawer-section-header"><span>Fonds artistiques & textures</span></div><div class="template-grid" id="bg-arts"></div></div>`;

    const sg = c.querySelector('#bg-solids');
    Assets.QUICK_COLORS.forEach((col) => {
      const d = document.createElement('button');
      d.className = 'color-dot';
      d.style.background = col;
      d.onclick = () => { pg.background = col; State.pushHistory(); State.emit('all'); };
      sg.appendChild(d);
    });
    const gg = c.querySelector('#bg-grads');
    Assets.GRADIENTS.forEach((g) => {
      const b = document.createElement('button');
      b.className = 'asset-tile';
      const obj = { type: 'gradient', kind: g.kind, angle: g.angle, stops: g.stops };
      b.style.background = Utils.fillToCss(obj);
      b.title = g.name;
      b.onclick = () => { pg.background = Utils.clone(obj); State.pushHistory(); State.emit('all'); };
      gg.appendChild(b);
    });
    const ag = c.querySelector('#bg-arts');
    Assets.BACKGROUNDS.forEach((bg) => {
      const card = document.createElement('button');
      card.className = 'template-card';
      card.innerHTML = `<div class="template-thumb" style="background:url('${bg.src}') center/cover"></div><div class="template-thumb-meta"><span>${bg.name}</span><span>SVG</span></div>`;
      card.onclick = () => { pg.background = bg.src; State.pushHistory(); State.emit('all'); };
      ag.appendChild(card);
    });
  }

  /* --- 8. CALQUES (avec Drag & Drop) --- */
  function renderLayers(c) {
    const pg = State.activePage();
    c.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between">
        <h3 class="drawer-title">Calques (${pg.elements.length})</h3>
        <button class="btn btn-sm" id="lyr-clean">Tout désélectionner</button>
      </div>
      <div class="layer-list" id="layer-list"></div>`;
    c.querySelector('#lyr-clean').onclick = () => State.select([]);
    const list = c.querySelector('#layer-list');
    // Afficher du plus haut (avant-plan) au plus bas (arrière-plan)
    const rev = [...pg.elements].map((el, idx) => ({ el, idx })).reverse();
    let dragFromIdx = null;

    rev.forEach(({ el, idx }) => {
      const row = document.createElement('div');
      row.className = 'layer-item' + (State.selectedIds.includes(el.id) ? ' selected' : '');
      row.draggable = true;
      const badge = el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : el.type === 'shape' ? '◆' : el.type === 'sticker' ? '★' : el.type === 'qr' ? 'QR' : el.type === 'chart' ? '📊' : el.type === 'table' ? '⊞' : el.type === 'draw' ? '✎' : '•';
      row.innerHTML = `
        <div class="layer-preview" style="opacity:${el.hidden ? 0.35 : 1}">${badge}</div>
        <span class="layer-name" style="opacity:${el.hidden ? 0.5 : 1}">${Utils.escapeHtml(el.name || el.type)}${el.groupId ? ' <small style="color:var(--accent)">[G]</small>' : ''}</span>
        <div class="layer-actions">
          <button data-act="eye" class="${el.hidden ? 'is-on' : ''}" title="Afficher/Masquer">${el.hidden ? Assets.UI_ICONS.eyeOff : Assets.UI_ICONS.eye}</button>
          <button data-act="lock" class="${el.locked ? 'is-on' : ''}" title="Verrouiller">${el.locked ? Assets.UI_ICONS.lock : Assets.UI_ICONS.unlock}</button>
          <button data-act="del" title="Supprimer">${Assets.UI_ICONS.trash}</button>
        </div>`;

      row.onclick = (e) => {
        const actBtn = e.target.closest('[data-act]');
        if (actBtn) {
          e.stopPropagation();
          const a = actBtn.dataset.act;
          if (a === 'eye') el.hidden = !el.hidden;
          if (a === 'lock') el.locked = !el.locked;
          if (a === 'del' && !el.locked) { pg.elements.splice(idx, 1); State.selectedIds = State.selectedIds.filter((x) => x !== el.id); }
          State.pushHistory();
          State.emit('all');
          return;
        }
        if (e.shiftKey) State.select([...State.selectedIds, el.id], { raw: true });
        else State.select([el.id]);
      };

      row.ondragstart = () => { dragFromIdx = idx; row.classList.add('dragging'); };
      row.ondragend = () => row.classList.remove('dragging');
      row.ondragover = (e) => { e.preventDefault(); row.classList.add('drag-over'); };
      row.ondragleave = () => row.classList.remove('drag-over');
      row.ondrop = (e) => {
        e.preventDefault();
        row.classList.remove('drag-over');
        if (dragFromIdx === null || dragFromIdx === idx) return;
        const [moved] = pg.elements.splice(dragFromIdx, 1);
        const target = dragFromIdx < idx ? idx - 1 : idx;
        pg.elements.splice(target, 0, moved);
        dragFromIdx = null;
        State.pushHistory();
        State.emit('all');
      };

      list.appendChild(row);
    });
    if (!rev.length) {
      list.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:24px 8px">Aucun élément sur cette page.</div>';
    }
  }

  /* --- 9. APPLIS (QR, Motifs, Harmonies, Texte courbé, Émojis) --- */
  function renderApps(c) {
    c.innerHTML = `
      <h3 class="drawer-title">Applications</h3>
      <div class="chip-row">
        <button class="chip ${Panels.appTool === 'qr' ? 'active' : ''}" data-app="qr">Code QR</button>
        <button class="chip ${Panels.appTool === 'curve' ? 'active' : ''}" data-app="curve">Texte courbé</button>
        <button class="chip ${Panels.appTool === 'harmony' ? 'active' : ''}" data-app="harmony">Harmonies</button>
        <button class="chip ${Panels.appTool === 'emoji' ? 'active' : ''}" data-app="emoji">Émojis</button>
      </div>
      <div id="app-tool-body" class="drawer-section"></div>`;
    c.querySelectorAll('[data-app]').forEach((b) => {
      b.onclick = () => { Panels.appTool = b.dataset.app; renderApps(c); };
    });

    const body = c.querySelector('#app-tool-body');
    if (Panels.appTool === 'qr') {
      body.innerHTML = `
        <div class="field-row"><div class="field-label"><span>URL ou texte</span></div><input id="qr-txt" class="input" value="https://atelier-design.fr"/></div>
        <div class="input-row">
          <div class="field-row" style="flex:1"><div class="field-label"><span>Couleur</span></div><input id="qr-fg" type="color" value="#0f172a" style="width:100%;height:34px"/></div>
          <div class="field-row" style="flex:1"><div class="field-label"><span>Fond</span></div><input id="qr-bg" type="color" value="#ffffff" style="width:100%;height:34px"/></div>
        </div>
        <div id="qr-prev" style="width:160px;height:160px;margin:6px auto;border:1px solid var(--border);border-radius:10px;overflow:hidden;padding:6px;background:#fff"></div>
        <button class="btn btn-primary btn-full" id="qr-add">Ajouter à l’affiche</button>`;
      const upd = () => {
        body.querySelector('#qr-prev').innerHTML = Utils.renderQRSvg(body.querySelector('#qr-txt').value, body.querySelector('#qr-fg').value, body.querySelector('#qr-bg').value, 2);
      };
      body.querySelector('#qr-txt').oninput = upd;
      body.querySelector('#qr-fg').oninput = upd;
      body.querySelector('#qr-bg').oninput = upd;
      upd();
      body.querySelector('#qr-add').onclick = () => {
        const pos = centerPos(200, 200);
        State.addElement(Templates.helpers.makeQR(body.querySelector('#qr-txt').value, pos.x, pos.y, 200, {
          fg: body.querySelector('#qr-fg').value, bg: body.querySelector('#qr-bg').value
        }));
      };
    } else if (Panels.appTool === 'curve') {
      body.innerHTML = `
        <div class="field-row"><div class="field-label"><span>Texte</span></div><input id="cv-txt" class="input" value="ÉDITION SPÉCIALE • 2026"/></div>
        <div class="field-row"><div class="field-label"><span>Courbure</span><strong id="cv-v">65%</strong></div><input id="cv-r" type="range" min="-100" max="100" value="65"/></div>
        <button class="btn btn-primary btn-full" id="cv-add">Créer le texte courbé</button>`;
      body.querySelector('#cv-r').oninput = (e) => { body.querySelector('#cv-v').textContent = `${e.target.value}%`; };
      body.querySelector('#cv-add').onclick = () => {
        const pos = centerPos(480, 180);
        State.addElement(Templates.helpers.makeText(body.querySelector('#cv-txt').value, pos.x, pos.y, 480, 180, {
          fontFamily: 'Montserrat', fontSize: 32, fontWeight: '800', color: '#7c3aed', letterSpacing: 4, curve: Number(body.querySelector('#cv-r').value)
        }));
      };
    } else if (Panels.appTool === 'harmony') {
      body.innerHTML = `
        <div class="input-row">
          <input id="hm-seed" type="color" value="#7c3aed" style="width:48px;height:36px"/>
          <select id="hm-mode" class="select">
            <option value="analogous">Analogue</option>
            <option value="complementary">Complémentaire</option>
            <option value="triadic">Triadique</option>
            <option value="mono">Monochrome</option>
          </select>
        </div>
        <div id="hm-out" class="drawer-section"></div>`;
      const gen = () => {
        const seed = body.querySelector('#hm-seed').value;
        const mode = body.querySelector('#hm-mode').value;
        const cols = Utils.generateHarmony(seed, mode);
        const out = body.querySelector('#hm-out');
        out.innerHTML = `<div class="palette-swatches" style="height:44px">${cols.map((col) => `<div style="background:${col}" title="${col}"></div>`).join('')}</div>` +
          `<div style="display:flex;gap:4px;font-size:10px;justify-content:space-between;color:var(--text-muted)">${cols.map((col) => `<span>${col}</span>`).join('')}</div>` +
          `<button class="btn btn-primary btn-full" id="hm-apply">Appliquer à la page</button>`;
        out.querySelector('#hm-apply').onclick = () => State.applyPaletteToPage({ name: 'Harmonie', bg: cols[0], primary: cols[2], secondary: cols[1], accent: cols[3], text: cols[4] });
      };
      body.querySelector('#hm-seed').oninput = gen;
      body.querySelector('#hm-mode').onchange = gen;
      gen();
    } else if (Panels.appTool === 'emoji') {
      const g = document.createElement('div');
      g.className = 'element-grid';
      Assets.EMOJIS.forEach((em) => {
        const b = document.createElement('button');
        b.className = 'asset-tile';
        b.style.fontSize = '24px';
        b.textContent = em;
        b.onclick = () => {
          const pos = centerPos(96, 96);
          State.addElement(Templates.helpers.makeText(em, pos.x, pos.y, 96, 96, { name: `Émoji ${em}`, fontSize: 72 }));
        };
        g.appendChild(b);
      });
      body.appendChild(g);
    }
  }

  global.Panels = Panels;
})(window);
