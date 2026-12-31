(function (global) {
  'use strict';

  const Popovers = {
    activeKey: null,
    open(anchorEl, key, renderFn, opts = {}) {
      const layer = document.getElementById('popover-layer');
      if (this.activeKey === key && !layer.hidden) {
        this.close();
        return;
      }
      this.activeKey = key;
      layer.className = 'popover-layer' + (opts.wide ? ' wide' : '');
      layer.innerHTML = '';
      renderFn(layer);
      layer.hidden = false;

      const r = anchorEl.getBoundingClientRect();
      const pr = layer.getBoundingClientRect();
      let left = r.left;
      let top = r.bottom + 8;
      if (left + pr.width > window.innerWidth - 12) left = window.innerWidth - pr.width - 12;
      if (left < 12) left = 12;
      if (top + pr.height > window.innerHeight - 12) top = Math.max(12, window.innerHeight - pr.height - 12);
      layer.style.left = `${left}px`;
      layer.style.top = `${top}px`;
    },
    close() {
      const layer = document.getElementById('popover-layer');
      if (layer) { layer.hidden = true; layer.innerHTML = ''; }
      this.activeKey = null;
    }
  };

  /* --- SÉLECTEUR DE COULEUR / DÉGRADÉ --- */
  function buildColorPicker(container, opts) {
    // opts: { current, allowGradient, allowTransparent, onChange, onCommit, title }
    const docColors = new Set();
    (State.activePage()?.elements || []).forEach((e) => {
      if (e.color && typeof e.color === 'string' && e.color.startsWith('#')) docColors.add(e.color);
      if (e.fill && typeof e.fill === 'string' && e.fill.startsWith('#')) docColors.add(e.fill);
      if (e.stroke && typeof e.stroke === 'string' && e.stroke.startsWith('#')) docColors.add(e.stroke);
    });
    const curHex = typeof opts.current === 'string' && opts.current.startsWith('#') ? opts.current : '#7c3aed';
    let mode = opts.current && typeof opts.current === 'object' && opts.current.type === 'gradient' ? 'gradient' : 'solid';

    const render = () => {
      container.innerHTML = '';
      const header = document.createElement('div');
      header.className = 'drawer-section-header';
      header.innerHTML = `<span>${Utils.escapeHtml(opts.title || 'Couleur')}</span>`;
      container.appendChild(header);

      if (opts.allowGradient) {
        const tabs = document.createElement('div');
        tabs.className = 'pill-tabs';
        tabs.innerHTML = `<button class="pill-tab ${mode === 'solid' ? 'active' : ''}" data-m="solid">Unie</button>` +
                         `<button class="pill-tab ${mode === 'gradient' ? 'active' : ''}" data-m="gradient">Dégradé</button>`;
        tabs.querySelectorAll('button').forEach((b) => {
          b.onclick = () => { mode = b.dataset.m; render(); };
        });
        container.appendChild(tabs);
      }

      if (mode === 'solid') {
        const customRow = document.createElement('div');
        customRow.className = 'input-row';
        const cIn = document.createElement('input');
        cIn.type = 'color';
        cIn.value = curHex;
        cIn.style.width = '42px'; cIn.style.height = '34px'; cIn.style.border = 'none'; cIn.style.background = 'none'; cIn.style.cursor = 'pointer';
        const hexIn = document.createElement('input');
        hexIn.type = 'text';
        hexIn.className = 'input';
        hexIn.value = curHex;
        cIn.oninput = () => { hexIn.value = cIn.value; opts.onChange(cIn.value); };
        cIn.onchange = () => opts.onCommit?.();
        hexIn.onchange = () => {
          const v = hexIn.value.trim();
          if (/^#[0-9a-f]{3,6}$/i.test(v)) { cIn.value = v.length === 7 ? v : cIn.value; opts.onChange(v); opts.onCommit?.(); }
        };
        customRow.append(cIn, hexIn);
        container.appendChild(customRow);

        if (docColors.size) {
          const lbl = document.createElement('div');
          lbl.className = 'field-label';
          lbl.textContent = 'Couleurs du document';
          container.appendChild(lbl);
          const dg = document.createElement('div');
          dg.className = 'color-grid';
          docColors.forEach((c) => {
            const d = document.createElement('button');
            d.className = 'color-dot' + (opts.current === c ? ' selected' : '');
            d.style.background = c;
            d.title = c;
            d.onclick = () => { opts.onChange(c); opts.onCommit?.(); };
            dg.appendChild(d);
          });
          container.appendChild(dg);
        }

        if (State.brand?.colors?.length) {
          const lbl = document.createElement('div');
          lbl.className = 'field-label';
          lbl.textContent = 'Couleurs de marque';
          container.appendChild(lbl);
          const bg = document.createElement('div');
          bg.className = 'color-grid';
          State.brand.colors.forEach((c) => {
            const d = document.createElement('button');
            d.className = 'color-dot';
            d.style.background = c;
            d.onclick = () => { opts.onChange(c); opts.onCommit?.(); };
            bg.appendChild(d);
          });
          container.appendChild(bg);
        }

        const lbl = document.createElement('div');
        lbl.className = 'field-label';
        lbl.textContent = 'Palette rapide';
        container.appendChild(lbl);
        const qg = document.createElement('div');
        qg.className = 'color-grid';
        if (opts.allowTransparent) {
          const td = document.createElement('button');
          td.className = 'color-dot transparent-dot' + (opts.current === 'transparent' ? ' selected' : '');
          td.title = 'Transparent';
          td.onclick = () => { opts.onChange('transparent'); opts.onCommit?.(); };
          qg.appendChild(td);
        }
        Assets.QUICK_COLORS.forEach((c) => {
          const d = document.createElement('button');
          d.className = 'color-dot' + (opts.current === c ? ' selected' : '');
          d.style.background = c;
          d.title = c;
          d.onclick = () => { opts.onChange(c); opts.onCommit?.(); };
          qg.appendChild(d);
        });
        container.appendChild(qg);
      } else {
        // Constructeur de dégradé
        const gObj = opts.current && typeof opts.current === 'object' && opts.current.type === 'gradient'
          ? Utils.clone(opts.current)
          : { type: 'gradient', kind: 'linear', angle: 135, stops: [{ color: '#00c4cc', pos: 0 }, { color: '#7d2ae8', pos: 100 }] };

        const applyG = (commit = false) => {
          opts.onChange(Utils.clone(gObj));
          if (commit) opts.onCommit?.();
        };

        const row = document.createElement('div');
        row.className = 'input-row';
        const c1 = document.createElement('input'); c1.type = 'color'; c1.value = gObj.stops[0]?.color || '#00c4cc';
        const c2 = document.createElement('input'); c2.type = 'color'; c2.value = gObj.stops[gObj.stops.length - 1]?.color || '#7d2ae8';
        c1.style.flex = '1'; c1.style.height = '34px'; c2.style.flex = '1'; c2.style.height = '34px';
        const kindSel = document.createElement('select'); kindSel.className = 'select'; kindSel.style.width = '110px';
        kindSel.innerHTML = '<option value="linear">Linéaire</option><option value="radial">Radial</option>';
        kindSel.value = gObj.kind || 'linear';
        c1.oninput = () => { gObj.stops[0].color = c1.value; applyG(false); };
        c1.onchange = () => applyG(true);
        c2.oninput = () => { gObj.stops[gObj.stops.length - 1].color = c2.value; applyG(false); };
        c2.onchange = () => applyG(true);
        kindSel.onchange = () => { gObj.kind = kindSel.value; applyG(true); };
        row.append(c1, c2, kindSel);
        container.appendChild(row);

        const angRow = document.createElement('div');
        angRow.className = 'field-row';
        angRow.innerHTML = `<div class="field-label"><span>Angle</span><strong id="grad-ang-val">${gObj.angle ?? 135}°</strong></div>` +
          `<input type="range" min="0" max="360" value="${gObj.angle ?? 135}" />`;
        const rng = angRow.querySelector('input');
        rng.oninput = () => {
          gObj.angle = Number(rng.value);
          angRow.querySelector('#grad-ang-val').textContent = `${gObj.angle}°`;
          applyG(false);
        };
        rng.onchange = () => applyG(true);
        container.appendChild(angRow);

        const lbl = document.createElement('div');
        lbl.className = 'field-label';
        lbl.textContent = 'Dégradés prêts à l’emploi';
        container.appendChild(lbl);
        const grid = document.createElement('div');
        grid.className = 'color-grid';
        grid.style.gridTemplateColumns = 'repeat(4, 1fr)';
        Assets.GRADIENTS.forEach((g) => {
          const btn = document.createElement('button');
          btn.className = 'color-dot';
          btn.style.height = '32px';
          btn.style.aspectRatio = 'auto';
          const grad = { type: 'gradient', kind: g.kind, angle: g.angle, stops: g.stops };
          btn.style.background = Utils.fillToCss(grad);
          btn.title = g.name;
          btn.onclick = () => { opts.onChange(Utils.clone(grad)); opts.onCommit?.(); };
          grid.appendChild(btn);
        });
        container.appendChild(grid);
      }
    };
    render();
  }

  /* --- BARRE CONTEXTUELLE --- */
  const Toolbar = {};

  function mkBtn(html, title, onClick, cls = '') {
    const b = document.createElement('button');
    b.className = `ctx-btn ${cls}`;
    b.title = title;
    b.innerHTML = html;
    b.addEventListener('click', onClick);
    return b;
  }

  function mkSep() {
    const d = document.createElement('div');
    d.className = 'ctx-sep';
    return d;
  }

  Toolbar.render = function () {
    const bar = document.getElementById('context-toolbar');
    if (!bar || !State.project) return;
    bar.innerHTML = '';

    const sel = State.getSelectedElements();
    const pg = State.activePage();

    if (!sel.length) {
      // Barre de page
      const bgVal = pg?.background;
      const swatch = typeof bgVal === 'string' && bgVal.startsWith('data:') ? 'url(' + bgVal + ') center/cover' : Utils.fillToCss(bgVal);
      bar.appendChild(mkBtn(
        `<span class="ctx-swatch" style="background:${swatch}"></span><span>Couleur de fond</span>`,
        'Changer la couleur ou le dégradé du fond',
        function () {
          Popovers.open(this, 'page-bg', (box) => buildColorPicker(box, {
            title: 'Arrière-plan de la page',
            current: pg.background,
            allowGradient: true,
            onChange: (val) => { pg.background = val; Render.renderCanvas(); },
            onCommit: () => { State.pushHistory(); State.emit('toolbar'); }
          }), { wide: true });
        }
      ));
      bar.appendChild(mkSep());
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.palette}<span>Fonds artistiques</span>`, 'Ouvrir les fonds', () => App.switchTab('backgrounds')));
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.layout}<span>Styles</span>`, 'Palettes de couleurs', () => { App.switchTab('design'); Panels.setDesignSubTab('styles'); }));
      bar.appendChild(mkSep());
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.layers}<span>Calques (${pg.elements.length})</span>`, 'Gérer les calques', () => App.switchTab('layers')));

      const sp = document.createElement('div'); sp.className = 'ctx-spacer'; bar.appendChild(sp);
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.sparkles}<span>Animer la page</span>`, 'Prévisualiser toutes les animations', () => {
        pg.elements.forEach((e, i) => {
          setTimeout(() => Render.previewAnimation(e.id, e.animation !== 'none' ? e.animation : 'rise'), i * 60);
        });
      }));
      return;
    }

    if (sel.length > 1) {
      // Multi-sélection
      const hasGroup = sel.some((x) => x.groupId);
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.group}<span>${hasGroup ? 'Dégrouper' : 'Grouper'}</span>`, 'Grouper / Dégrouper (Ctrl+G)', () => hasGroup ? State.ungroupSelected() : State.groupSelected()));
      bar.appendChild(mkSep());
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.position}<span>Aligner & Répartir</span>`, 'Aligner les éléments', function () {
        openAlignPopover(this, true);
      }));
      bar.appendChild(mkSep());
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.copy}<span>Dupliquer</span>`, 'Dupliquer', () => State.duplicateSelected()));
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.trash}`, 'Supprimer', () => State.deleteSelected(), 'danger'));
      const sp = document.createElement('div'); sp.className = 'ctx-spacer'; bar.appendChild(sp);
      const cnt = document.createElement('span');
      cnt.style.fontSize = '12px'; cnt.style.fontWeight = '600'; cnt.style.color = 'var(--text-muted)';
      cnt.textContent = `${sel.length} éléments sélectionnés`;
      bar.appendChild(cnt);
      return;
    }

    const el = sel[0];

    // --- OUTILS TEXTE ---
    if (el.type === 'text') {
      const fSel = document.createElement('select');
      fSel.className = 'ctx-select';
      fSel.style.maxWidth = '152px';
      Assets.FONTS.forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f.name;
        opt.textContent = f.name;
        opt.style.fontFamily = f.family;
        if (el.fontFamily === f.name) opt.selected = true;
        fSel.appendChild(opt);
      });
      fSel.onchange = () => { el.fontFamily = fSel.value; State.pushHistory(); Render.renderCanvas(); };
      bar.appendChild(fSel);

      const stp = document.createElement('div');
      stp.className = 'ctx-size-stepper';
      stp.innerHTML = `<button data-s="-2">−</button><input type="number" min="6" max="400" value="${Math.round(el.fontSize)}"/><button data-s="2">+</button>`;
      const szIn = stp.querySelector('input');
      szIn.onchange = () => { el.fontSize = Utils.clamp(Number(szIn.value) || 24, 6, 400); State.pushHistory(); Render.renderCanvas(); };
      stp.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          el.fontSize = Utils.clamp(el.fontSize + Number(b.dataset.s), 6, 400);
          szIn.value = Math.round(el.fontSize);
          State.pushHistory();
          Render.renderCanvas();
        };
      });
      bar.appendChild(stp);
      bar.appendChild(mkSep());

      bar.appendChild(mkBtn(
        `<span style="font-weight:900;border-bottom:3px solid ${el.color};line-height:1;padding:0 2px">A</span>`,
        'Couleur du texte',
        function () {
          Popovers.open(this, 'txt-color', (box) => buildColorPicker(box, {
            title: 'Couleur du texte',
            current: el.color,
            onChange: (val) => { el.color = val; Render.renderCanvas(); },
            onCommit: () => { State.pushHistory(); Toolbar.render(); }
          }));
        }
      ));
      bar.appendChild(mkBtn(Assets.UI_ICONS.bold, 'Gras', () => { el.fontWeight = Number(el.fontWeight) >= 700 ? '400' : '800'; State.pushHistory(); State.emit('all'); }, Number(el.fontWeight) >= 700 ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.italic, 'Italique', () => { el.fontStyle = el.fontStyle === 'italic' ? 'normal' : 'italic'; State.pushHistory(); State.emit('all'); }, el.fontStyle === 'italic' ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.underline, 'Souligné', () => { el.textDecoration = el.textDecoration === 'underline' ? 'none' : 'underline'; State.pushHistory(); State.emit('all'); }, el.textDecoration === 'underline' ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.strike, 'Barré', () => { el.textDecoration = el.textDecoration === 'line-through' ? 'none' : 'line-through'; State.pushHistory(); State.emit('all'); }, el.textDecoration === 'line-through' ? 'active' : ''));
      bar.appendChild(mkBtn('aA', 'Majuscules / Normal', () => { el.textTransform = el.textTransform === 'uppercase' ? 'none' : 'uppercase'; State.pushHistory(); State.emit('all'); }, el.textTransform === 'uppercase' ? 'active' : ''));
      bar.appendChild(mkSep());

      const alignIcons = { left: Assets.UI_ICONS.alignLeft, center: Assets.UI_ICONS.alignCenter, right: Assets.UI_ICONS.alignRight, justify: Assets.UI_ICONS.alignJustify };
      bar.appendChild(mkBtn(alignIcons[el.align || 'center'], 'Alignement du texte', () => {
        const order = ['left', 'center', 'right', 'justify'];
        el.align = order[(order.indexOf(el.align || 'center') + 1) % order.length];
        State.pushHistory();
        State.emit('all');
      }));
      bar.appendChild(mkBtn(Assets.UI_ICONS.list, 'Liste à puces / numérotée', () => {
        const order = ['none', 'bullet', 'number'];
        el.listStyle = order[(order.indexOf(el.listStyle || 'none') + 1) % order.length];
        State.pushHistory();
        State.emit('all');
      }, el.listStyle && el.listStyle !== 'none' ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.spacing, 'Espacement', function () {
        Popovers.open(this, 'txt-spacing', (box) => {
          box.innerHTML = `
            <div class="drawer-section-header"><span>Espacement</span></div>
            <div class="field-row"><div class="field-label"><span>Interlettre</span><strong id="sp-ls">${el.letterSpacing || 0}px</strong></div>
              <input id="in-ls" type="range" min="-5" max="25" step="0.5" value="${el.letterSpacing || 0}"/></div>
            <div class="field-row"><div class="field-label"><span>Interligne</span><strong id="sp-lh">${el.lineHeight ?? 1.15}</strong></div>
              <input id="in-lh" type="range" min="0.7" max="2.6" step="0.05" value="${el.lineHeight ?? 1.15}"/></div>
            <div class="field-row"><div class="field-label"><span>Courbe (Arc)</span><strong id="sp-cv">${el.curve || 0}%</strong></div>
              <input id="in-cv" type="range" min="-100" max="100" step="2" value="${el.curve || 0}"/></div>`;
          const ls = box.querySelector('#in-ls');
          ls.oninput = () => { el.letterSpacing = Number(ls.value); box.querySelector('#sp-ls').textContent = `${el.letterSpacing}px`; Render.renderCanvas(); };
          ls.onchange = () => State.pushHistory();
          const lh = box.querySelector('#in-lh');
          lh.oninput = () => { el.lineHeight = Number(lh.value); box.querySelector('#sp-lh').textContent = el.lineHeight; Render.renderCanvas(); };
          lh.onchange = () => State.pushHistory();
          const cv = box.querySelector('#in-cv');
          cv.oninput = () => { el.curve = Number(cv.value); box.querySelector('#sp-cv').textContent = `${el.curve}%`; Render.renderCanvas(); };
          cv.onchange = () => State.pushHistory();
        });
      }));
      bar.appendChild(mkSep());
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.sparkles}<span>Effets</span>`, 'Effets de texte & courbe', function () {
        openTextEffectsPopover(this, el);
      }, el.effect && el.effect !== 'none' ? 'active' : ''));
    }

    // --- OUTILS FORME ---
    if (el.type === 'shape') {
      bar.appendChild(mkBtn(`<span class="ctx-swatch" style="background:${Utils.fillToCss(el.fill)}"></span><span>Remplissage</span>`, 'Couleur ou dégradé', function () {
        Popovers.open(this, 'shp-fill', (box) => buildColorPicker(box, {
          title: 'Couleur de remplissage',
          current: el.fill,
          allowGradient: true,
          allowTransparent: true,
          onChange: (val) => { el.fill = val; Render.renderCanvas(); },
          onCommit: () => { State.pushHistory(); Toolbar.render(); }
        }), { wide: true });
      }));
      bar.appendChild(mkBtn(`<span class="ctx-swatch" style="background:${el.stroke && el.stroke !== 'transparent' ? el.stroke : '#cbd5e1'}"></span><span>Bordure</span>`, 'Style et épaisseur de bordure', function () {
        openBorderPopover(this, el);
      }));
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.sparkles}<span>Ombre</span>`, 'Ombre portée', function () {
        openShadowPopover(this, el);
      }, el.shadow?.enabled ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.flipH, 'Retourner horizontalement', () => { el.flipX = !el.flipX; State.pushHistory(); Render.renderCanvas(); }));
      bar.appendChild(mkBtn(Assets.UI_ICONS.flipV, 'Retourner verticalement', () => { el.flipY = !el.flipY; State.pushHistory(); Render.renderCanvas(); }));
    }

    // --- OUTILS IMAGE / CADRE ---
    if (el.type === 'image' || el.type === 'frame') {
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.sliders}<span>Retoucher</span>`, 'Filtres et réglages photo', function () {
        openImageFiltersPopover(this, el);
      }));
      if (el.type === 'image') {
        bar.appendChild(mkBtn(`${Assets.UI_ICONS.crop}<span>Masque</span>`, 'Recadrage et masque de forme', function () {
          openImageMaskPopover(this, el);
        }));
      } else {
        bar.appendChild(mkBtn(`${Assets.UI_ICONS.image}<span>Changer photo</span>`, 'Insérer une image dans ce cadre', () => {
          App.triggerImageUpload(el.id);
        }));
      }
      bar.appendChild(mkBtn(Assets.UI_ICONS.crop, 'Recadrer / Déplacer dans le cadre', () => {
        State.croppingId = State.croppingId === el.id ? null : el.id;
        State.emit('all');
      }, State.croppingId === el.id ? 'active' : ''));
      bar.appendChild(mkBtn(Assets.UI_ICONS.flipH, 'Miroir H', () => { el.flipX = !el.flipX; State.pushHistory(); Render.renderCanvas(); }));
      bar.appendChild(mkBtn('Fond', 'Définir comme arrière-plan de la page', () => {
        if (!el.src) return;
        State.activePage().background = { type: 'image', src: el.src, filters: el.filters ? Utils.clone(el.filters) : null };
        State.pushHistory();
        State.emit('all');
        Utils.toast('Défini en arrière-plan', 'success');
      }));
    }

    // --- ICÔNE / DESSIN ---
    if (el.type === 'icon' || el.type === 'draw') {
      const prop = el.type === 'icon' ? 'color' : 'stroke';
      bar.appendChild(mkBtn(`<span class="ctx-swatch" style="background:${el[prop] || '#0f172a'}"></span><span>Couleur</span>`, 'Changer la couleur', function () {
        Popovers.open(this, 'el-col', (box) => buildColorPicker(box, {
          title: 'Couleur',
          current: el[prop],
          onChange: (val) => { el[prop] = val; Render.renderCanvas(); },
          onCommit: () => { State.pushHistory(); Toolbar.render(); }
        }));
      }));
      if (el.type === 'draw') {
        bar.appendChild(mkBtn(`Épaisseur ${el.strokeWidth}px`, 'Modifier épaisseur', function () {
          Popovers.open(this, 'drw-w', (box) => {
            box.innerHTML = `<div class="field-row"><div class="field-label"><span>Épaisseur</span><strong>${el.strokeWidth}px</strong></div><input type="range" min="1" max="48" value="${el.strokeWidth}"/></div>`;
            const inp = box.querySelector('input');
            inp.oninput = () => { el.strokeWidth = Number(inp.value); box.querySelector('strong').textContent = `${el.strokeWidth}px`; Render.renderCanvas(); };
            inp.onchange = () => { State.pushHistory(); Toolbar.render(); };
          });
        }));
      }
    }

    // --- QR / GRAPHIQUE / TABLEAU ---
    if (el.type === 'qr') {
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.qr}<span>Modifier QR</span>`, 'Modifier le lien ou les couleurs', () => Modals.openQREditor(el.id)));
    }
    if (el.type === 'chart') {
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.chart}<span>Modifier données</span>`, 'Modifier valeurs, labels et type', () => Modals.openChartEditor(el.id)));
    }
    if (el.type === 'table') {
      bar.appendChild(mkBtn(`${Assets.UI_ICONS.table}<span>Éditer tableau</span>`, 'Modifier cellules, lignes et couleurs', () => Modals.openTableEditor(el.id)));
    }

    // --- OUTILS COMMUNS À DROITE ---
    const sp = document.createElement('div'); sp.className = 'ctx-spacer'; bar.appendChild(sp);

    bar.appendChild(mkBtn(`${Assets.UI_ICONS.animate}<span>Animer</span>`, 'Animation', function () {
      Popovers.open(this, 'anim', (box) => {
        box.innerHTML = '<div class="drawer-section-header"><span>Animation</span></div><div class="effect-grid"></div>';
        const g = box.querySelector('.effect-grid');
        Assets.ANIMATIONS.forEach((a) => {
          const b = document.createElement('button');
          b.className = 'effect-card' + ((el.animation || 'none') === a.id ? ' active' : '');
          b.innerHTML = `<span class="effect-preview" style="font-size:15px">✦</span><span>${a.name}</span>`;
          b.onclick = () => {
            el.animation = a.id;
            State.pushHistory();
            Render.previewAnimation(el.id, a.id);
            g.querySelectorAll('.effect-card').forEach((c) => c.classList.remove('active'));
            b.classList.add('active');
          };
          g.appendChild(b);
        });
      });
    }, el.animation && el.animation !== 'none' ? 'active' : ''));

    bar.appendChild(mkBtn(Assets.UI_ICONS.opacity, 'Transparence', function () {
      Popovers.open(this, 'op', (box) => {
        const pct = Math.round((el.opacity ?? 1) * 100);
        box.innerHTML = `<div class="field-row"><div class="field-label"><span>Transparence</span><strong>${pct}%</strong></div><input type="range" min="0" max="100" value="${pct}"/></div>`;
        const inp = box.querySelector('input');
        inp.oninput = () => { el.opacity = Number(inp.value) / 100; box.querySelector('strong').textContent = `${inp.value}%`; Render.renderCanvas(); };
        inp.onchange = () => State.pushHistory();
      });
    }));

    bar.appendChild(mkBtn(`${Assets.UI_ICONS.position}<span>Position</span>`, 'Aligner et ordonner', function () {
      openAlignPopover(this, false);
    }));

    bar.appendChild(mkBtn(Assets.UI_ICONS.paintRoller, 'Copier le style', () => State.copyStyle(), State.formatClipboard ? 'active' : ''));
    bar.appendChild(mkBtn(Assets.UI_ICONS.copy, 'Dupliquer (Ctrl+D)', () => State.duplicateSelected()));
    bar.appendChild(mkBtn(el.locked ? Assets.UI_ICONS.lock : Assets.UI_ICONS.unlock, el.locked ? 'Déverrouiller' : 'Verrouiller', () => {
      el.locked = !el.locked; State.pushHistory(); State.emit('all');
    }, el.locked ? 'active' : ''));
    if (!el.locked) bar.appendChild(mkBtn(Assets.UI_ICONS.trash, 'Supprimer', () => State.deleteSelected(), 'danger'));
  };

  function openTextEffectsPopover(anchor, el) {
    Popovers.open(anchor, 'txt-fx', (box) => {
      const fx = [
        ['none', 'Aucun', ''],
        ['shadow', 'Ombre', 'text-shadow:2px 3px 6px rgba(0,0,0,0.4)'],
        ['lift', 'Relief', 'text-shadow:0 6px 14px rgba(0,0,0,0.5)'],
        ['hollow', 'Creux', '-webkit-text-fill-color:transparent;-webkit-text-stroke:1.5px #7c3aed'],
        ['outline', 'Contour', '-webkit-text-stroke:1.5px #ec4899'],
        ['echo', 'Écho', 'text-shadow:3px 3px 0 #06b6d4'],
        ['neon', 'Néon', 'color:#22d3ee;text-shadow:0 0 8px #22d3ee'],
        ['background', 'Badge', 'background:#7c3aed;color:#fff;padding:1px 6px;border-radius:6px']
      ];
      box.innerHTML = `<div class="drawer-section-header"><span>Effets de texte</span></div><div class="effect-grid"></div>` +
        `<div class="field-row"><div class="field-label"><span>Couleur de l’effet</span></div><input id="fx-col" type="color" value="${el.effectColor || '#000000'}" style="width:100%;height:32px"/></div>` +
        (el.effect === 'background' ? `<div class="field-row"><div class="field-label"><span>Arrondi badge</span><strong id="fx-rad-v">${el.bgRadius ?? 12}px</strong></div><input id="fx-rad" type="range" min="0" max="40" value="${el.bgRadius ?? 12}"/></div>` : '');
      const g = box.querySelector('.effect-grid');
      fx.forEach(([id, label, css]) => {
        const b = document.createElement('button');
        b.className = 'effect-card' + ((el.effect || 'none') === id ? ' active' : '');
        b.innerHTML = `<span class="effect-preview" style="${css}">Ag</span><span>${label}</span>`;
        b.onclick = () => {
          el.effect = id;
          if (id === 'neon' && !el.effectColor) el.effectColor = '#22d3ee';
          if (id === 'background' && (!el.effectColor || el.effectColor === '#000000')) el.effectColor = '#7c3aed';
          State.pushHistory();
          Render.renderCanvas();
          Toolbar.render();
          openTextEffectsPopover(anchor, el);
        };
        g.appendChild(b);
      });
      const colIn = box.querySelector('#fx-col');
      colIn.oninput = () => { el.effectColor = colIn.value; Render.renderCanvas(); };
      colIn.onchange = () => State.pushHistory();
      const rad = box.querySelector('#fx-rad');
      if (rad) {
        rad.oninput = () => { el.bgRadius = Number(rad.value); box.querySelector('#fx-rad-v').textContent = `${el.bgRadius}px`; Render.renderCanvas(); };
        rad.onchange = () => State.pushHistory();
      }
    });
  }

  function openBorderPopover(anchor, el) {
    Popovers.open(anchor, 'shp-border', (box) => {
      box.innerHTML = `
        <div class="drawer-section-header"><span>Bordure & Coins</span></div>
        <div class="field-row"><div class="field-label"><span>Couleur</span></div><input id="bd-col" type="color" value="${el.stroke && el.stroke !== 'transparent' ? el.stroke : '#0f172a'}" style="width:100%;height:32px"/></div>
        <div class="field-row"><div class="field-label"><span>Épaisseur</span><strong id="bd-w-v">${el.strokeWidth || 0}px</strong></div><input id="bd-w" type="range" min="0" max="32" value="${el.strokeWidth || 0}"/></div>
        <div class="field-row"><div class="field-label"><span>Style</span></div>
          <select id="bd-st" class="select"><option value="solid">Plein</option><option value="dashed">Tiretés</option><option value="dotted">Pointillés</option></select></div>
        <div class="field-row"><div class="field-label"><span>Arrondi des coins</span><strong id="bd-cr-v">${el.cornerRadius || 0}px</strong></div><input id="bd-cr" type="range" min="0" max="150" value="${el.cornerRadius || 0}"/></div>`;
      const st = box.querySelector('#bd-st'); st.value = el.strokeStyle || 'solid';
      box.querySelector('#bd-col').oninput = (e) => { el.stroke = e.target.value; if (!el.strokeWidth) el.strokeWidth = 3; Render.renderCanvas(); };
      box.querySelector('#bd-col').onchange = () => State.pushHistory();
      const bw = box.querySelector('#bd-w');
      bw.oninput = () => { el.strokeWidth = Number(bw.value); if (el.strokeWidth > 0 && (!el.stroke || el.stroke === 'transparent')) el.stroke = '#0f172a'; box.querySelector('#bd-w-v').textContent = `${el.strokeWidth}px`; Render.renderCanvas(); };
      bw.onchange = () => State.pushHistory();
      st.onchange = () => { el.strokeStyle = st.value; State.pushHistory(); Render.renderCanvas(); };
      const cr = box.querySelector('#bd-cr');
      cr.oninput = () => { el.cornerRadius = Number(cr.value); box.querySelector('#bd-cr-v').textContent = `${el.cornerRadius}px`; Render.renderCanvas(); };
      cr.onchange = () => State.pushHistory();
    });
  }

  function openShadowPopover(anchor, el) {
    if (!el.shadow) el.shadow = { enabled: false, color: '#000000', blur: 16, offsetX: 0, offsetY: 8 };
    Popovers.open(anchor, 'shp-sh', (box) => {
      box.innerHTML = `
        <div class="drawer-section-header"><span>Ombre portée</span><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="sh-on" ${el.shadow.enabled ? 'checked' : ''}/> Active</label></div>
        <div class="field-row"><div class="field-label"><span>Couleur</span></div><input id="sh-col" type="color" value="${el.shadow.color || '#000000'}" style="width:100%;height:30px"/></div>
        <div class="field-row"><div class="field-label"><span>Flou</span><strong id="sh-b-v">${el.shadow.blur}px</strong></div><input id="sh-b" type="range" min="0" max="60" value="${el.shadow.blur}"/></div>
        <div class="field-row"><div class="field-label"><span>Décalage X</span><strong>${el.shadow.offsetX}px</strong></div><input id="sh-x" type="range" min="-40" max="40" value="${el.shadow.offsetX}"/></div>
        <div class="field-row"><div class="field-label"><span>Décalage Y</span><strong>${el.shadow.offsetY}px</strong></div><input id="sh-y" type="range" min="-40" max="40" value="${el.shadow.offsetY}"/></div>`;
      box.querySelector('#sh-on').onchange = (e) => { el.shadow.enabled = e.target.checked; State.pushHistory(); Render.renderCanvas(); };
      box.querySelector('#sh-col').oninput = (e) => { el.shadow.color = e.target.value; Render.renderCanvas(); };
      box.querySelector('#sh-b').oninput = (e) => { el.shadow.blur = Number(e.target.value); box.querySelector('#sh-b-v').textContent = `${el.shadow.blur}px`; Render.renderCanvas(); };
      box.querySelector('#sh-x').oninput = (e) => { el.shadow.offsetX = Number(e.target.value); e.target.previousElementSibling.querySelector('strong').textContent = `${el.shadow.offsetX}px`; Render.renderCanvas(); };
      box.querySelector('#sh-y').oninput = (e) => { el.shadow.offsetY = Number(e.target.value); e.target.previousElementSibling.querySelector('strong').textContent = `${el.shadow.offsetY}px`; Render.renderCanvas(); };
      box.querySelectorAll('input[type="range"], input[type="color"]').forEach((inp) => inp.addEventListener('change', () => State.pushHistory()));
    });
  }

  function openImageFiltersPopover(anchor, el) {
    if (!el.filters) el.filters = { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, hue: 0, blur: 0, invert: 0 };
    Popovers.open(anchor, 'img-fx', (box) => {
      box.innerHTML = `<div class="drawer-section-header"><span>Filtres & Retouches</span><button class="btn btn-sm" id="fl-reset">Réinitialiser</button></div>` +
        `<div class="chip-row" id="fl-presets"></div>` +
        `<div id="fl-sliders" style="display:flex;flex-direction:column;gap:8px"></div>`;
      const presets = box.querySelector('#fl-presets');
      Assets.FILTER_PRESETS.forEach((p) => {
        const c = document.createElement('button');
        c.className = 'chip';
        c.textContent = p.name;
        c.onclick = () => { el.filters = Utils.clone(p.filters); State.pushHistory(); Render.renderCanvas(); openImageFiltersPopover(anchor, el); };
        presets.appendChild(c);
      });
      const sliders = [
        ['brightness', 'Luminosité', 20, 200, '%'],
        ['contrast', 'Contraste', 20, 200, '%'],
        ['saturate', 'Saturation', 0, 250, '%'],
        ['grayscale', 'Noir & Blanc', 0, 100, '%'],
        ['sepia', 'Sépia', 0, 100, '%'],
        ['hue', 'Teinte', -180, 180, '°'],
        ['blur', 'Flou', 0, 20, 'px'],
        ['invert', 'Inverser', 0, 100, '%']
      ];
      const host = box.querySelector('#fl-sliders');
      sliders.forEach(([k, label, min, max, unit]) => {
        const row = document.createElement('div');
        row.className = 'field-row';
        row.innerHTML = `<div class="field-label"><span>${label}</span><strong>${el.filters[k] ?? (k === 'brightness' || k === 'contrast' || k === 'saturate' ? 100 : 0)}${unit}</strong></div>` +
          `<input type="range" min="${min}" max="${max}" value="${el.filters[k] ?? (k === 'brightness' || k === 'contrast' || k === 'saturate' ? 100 : 0)}"/>`;
        const inp = row.querySelector('input');
        inp.oninput = () => {
          el.filters[k] = Number(inp.value);
          row.querySelector('strong').textContent = `${inp.value}${unit}`;
          Render.renderCanvas();
        };
        inp.onchange = () => State.pushHistory();
        host.appendChild(row);
      });
      box.querySelector('#fl-reset').onclick = () => {
        el.filters = Utils.clone(Assets.FILTER_PRESETS[0].filters);
        State.pushHistory(); Render.renderCanvas(); openImageFiltersPopover(anchor, el);
      };
    }, { wide: true });
  }

  function openImageMaskPopover(anchor, el) {
    Popovers.open(anchor, 'img-mask', (box) => {
      const masks = [['none', 'Aucun'], ['circle', 'Cercle'], ['arch', 'Arche'], ['hexagon', 'Hexagone'], ['diamond', 'Losange'], ['star', 'Étoile']];
      box.innerHTML = `<div class="drawer-section-header"><span>Masque & Zoom</span></div><div class="effect-grid" id="mk-g"></div>` +
        `<div class="field-row"><div class="field-label"><span>Arrondi coins</span><strong>${el.cornerRadius || 0}px</strong></div><input id="mk-cr" type="range" min="0" max="150" value="${el.cornerRadius || 0}"/></div>` +
        `<div class="field-row"><div class="field-label"><span>Zoom interne</span><strong>${Math.round((el.zoom || 1) * 100)}%</strong></div><input id="mk-z" type="range" min="100" max="300" value="${Math.round((el.zoom || 1) * 100)}"/></div>`;
      const g = box.querySelector('#mk-g');
      masks.forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.className = 'effect-card' + ((el.mask || 'none') === id ? ' active' : '');
        b.textContent = lbl;
        b.onclick = () => { el.mask = id; State.pushHistory(); Render.renderCanvas(); openImageMaskPopover(anchor, el); };
        g.appendChild(b);
      });
      const cr = box.querySelector('#mk-cr');
      cr.oninput = () => { el.cornerRadius = Number(cr.value); cr.previousElementSibling.querySelector('strong').textContent = `${el.cornerRadius}px`; Render.renderCanvas(); };
      cr.onchange = () => State.pushHistory();
      const zm = box.querySelector('#mk-z');
      zm.oninput = () => { el.zoom = Number(zm.value) / 100; zm.previousElementSibling.querySelector('strong').textContent = `${zm.value}%`; Render.renderCanvas(); };
      zm.onchange = () => State.pushHistory();
    });
  }

  function openAlignPopover(anchor, isMulti) {
    Popovers.open(anchor, 'position', (box) => {
      box.innerHTML = `
        <div class="drawer-section-header"><span>Ordre des calques</span></div>
        <div class="align-grid">
          <button class="btn btn-sm" data-ord="forward">Avancer</button>
          <button class="btn btn-sm" data-ord="backward">Reculer</button>
          <button class="btn btn-sm" data-ord="front">Premier plan</button>
          <button class="btn btn-sm" data-ord="back">Arrière-plan</button>
        </div>
        <div class="drawer-section-header"><span>Aligner</span></div>
        <div class="align-grid">
          <button class="btn btn-sm" data-al="left">Gauche</button>
          <button class="btn btn-sm" data-al="centerH">Centre H</button>
          <button class="btn btn-sm" data-al="right">Droite</button>
          <button class="btn btn-sm" data-al="top">Haut</button>
          <button class="btn btn-sm" data-al="centerV">Milieu V</button>
          <button class="btn btn-sm" data-al="bottom">Bas</button>
        </div>
        ${isMulti ? `<div class="drawer-section-header"><span>Répartir</span></div>
          <div class="align-grid">
            <button class="btn btn-sm" data-dist="h">Horizontalement</button>
            <button class="btn btn-sm" data-dist="v">Verticalement</button>
          </div>` : ''}`;
      box.querySelectorAll('[data-ord]').forEach((b) => b.onclick = () => State.reorder(b.dataset.ord));
      box.querySelectorAll('[data-al]').forEach((b) => b.onclick = () => State.alignSelected(b.dataset.al));
      box.querySelectorAll('[data-dist]').forEach((b) => b.onclick = () => State.distributeSelected(b.dataset.dist));
    });
  }

  global.Popovers = Popovers;
  global.Toolbar = Toolbar;
  global.buildColorPicker = buildColorPicker;
})(window);
