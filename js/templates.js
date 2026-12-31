(function (global) {
  'use strict';

  const makeText = (text, x, y, w, h, opts = {}) => ({
    id: Utils.uid('txt'),
    type: 'text',
    name: opts.name || text.slice(0, 22).replace(/\n/g, ' '),
    x, y, w, h,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    flipX: false, flipY: false, locked: false, hidden: false,
    groupId: opts.groupId || null,
    animation: opts.animation || 'none',
    text,
    fontFamily: opts.fontFamily || 'Inter',
    fontSize: opts.fontSize || 32,
    fontWeight: opts.fontWeight || '700',
    fontStyle: opts.fontStyle || 'normal',
    textDecoration: opts.textDecoration || 'none',
    textTransform: opts.textTransform || 'none',
    color: opts.color || '#0f172a',
    align: opts.align || 'center',
    lineHeight: opts.lineHeight ?? 1.15,
    letterSpacing: opts.letterSpacing ?? 0,
    listStyle: opts.listStyle || 'none',
    effect: opts.effect || 'none',
    effectColor: opts.effectColor || '#000000',
    bgRadius: opts.bgRadius ?? 12,
    bgPadding: opts.bgPadding ?? 10,
    curve: opts.curve || 0
  });

  const makeShape = (shapeType, x, y, w, h, opts = {}) => ({
    id: Utils.uid('shp'),
    type: 'shape',
    name: opts.name || shapeType,
    x, y, w, h,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    flipX: false, flipY: false, locked: false, hidden: false,
    groupId: opts.groupId || null,
    animation: opts.animation || 'none',
    shapeType,
    fill: opts.fill !== undefined ? opts.fill : '#7c3aed',
    stroke: opts.stroke || 'transparent',
    strokeWidth: opts.strokeWidth || 0,
    strokeStyle: opts.strokeStyle || 'solid',
    cornerRadius: opts.cornerRadius ?? 0,
    shadow: opts.shadow || { enabled: false, color: '#000000', blur: 16, offsetX: 0, offsetY: 8 }
  });

  const makeSticker = (stickerId, x, y, w, h, opts = {}) => ({
    id: Utils.uid('stk'),
    type: 'sticker',
    name: opts.name || stickerId,
    x, y, w, h,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    flipX: false, flipY: false, locked: false, hidden: false,
    groupId: opts.groupId || null,
    animation: opts.animation || 'none',
    stickerId,
    shadow: opts.shadow || { enabled: false, color: '#000000', blur: 14, offsetX: 0, offsetY: 6 }
  });

  const makeIcon = (iconId, x, y, w, h, color = '#0f172a', opts = {}) => ({
    id: Utils.uid('ico'),
    type: 'icon',
    name: opts.name || iconId,
    x, y, w, h,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    flipX: false, flipY: false, locked: false, hidden: false,
    groupId: opts.groupId || null,
    animation: opts.animation || 'none',
    iconId,
    color
  });

  const makeQR = (qrText, x, y, size, opts = {}) => ({
    id: Utils.uid('qr'),
    type: 'qr',
    name: 'Code QR',
    x, y, w: size, h: size,
    rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false,
    groupId: null, animation: 'none',
    qrText,
    fg: opts.fg || '#0f172a',
    bg: opts.bg || '#ffffff',
    cornerRadius: opts.cornerRadius ?? 10
  });

  const Templates = {};

  Templates.LIST = [
    {
      id: 'nuit-jazz',
      name: 'Nuit du Jazz',
      category: 'Musique',
      w: 800, h: 1120,
      build: () => ({
        title: 'Nuit du Jazz',
        background: { type: 'gradient', kind: 'linear', angle: 165, stops: [{ color: '#09090b', pos: 0 }, { color: '#18181b', pos: 55 }, { color: '#272017', pos: 100 }] },
        elements: [
          makeShape('rect', 36, 36, 728, 1048, { name: 'Cadre doré', fill: 'transparent', stroke: '#d97706', strokeWidth: 3 }),
          makeShape('rect', 48, 48, 704, 1024, { name: 'Filet intérieur', fill: 'transparent', stroke: '#fbbf24', strokeWidth: 1, opacity: 0.55 }),
          makeShape('circle', 210, 290, 380, 380, { name: 'Halo or', fill: { type: 'gradient', kind: 'radial', stops: [{ color: '#f59e0b', pos: 0 }, { color: '#09090b', pos: 72 }] }, opacity: 0.35 }),
          makeSticker('vinyl', 255, 340, 290, 290, { name: 'Disque vinyle', opacity: 0.96, shadow: { enabled: true, color: '#000000', blur: 32, offsetX: 0, offsetY: 14 } }),
          makeSticker('moon', 605, 86, 98, 98, { name: 'Lune dorée', rotation: -12 }),
          makeText('CONCERT LIVE • ÉDITION 2026', 80, 108, 640, 42, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: '700', color: '#fbbf24', letterSpacing: 6 }),
          makeText('NUIT DU\nJAZZ', 60, 162, 680, 210, { fontFamily: 'Playfair Display', fontSize: 96, fontWeight: '800', color: '#fef3c7', lineHeight: 0.98, effect: 'lift', effectColor: '#000000', animation: 'rise' }),
          makeShape('line', 240, 668, 320, 12, { name: 'Séparateur', fill: 'transparent', stroke: '#fbbf24', strokeWidth: 3 }),
          makeText('QUARTET ÉTOILE & INVITÉS SPÉCIAUX', 70, 702, 660, 48, { fontFamily: 'Montserrat', fontSize: 22, fontWeight: '700', color: '#fde68a', letterSpacing: 2 }),
          makeText('SAMEDI 24 OCTOBRE  •  20H30', 70, 774, 660, 56, { fontFamily: 'Bebas Neue', fontSize: 44, fontWeight: '400', color: '#ffffff', letterSpacing: 3 }),
          makeIcon('pin', 228, 846, 26, 26, '#fbbf24', { name: 'Icône lieu' }),
          makeText('THÉÂTRE DES ARTS, LYON', 260, 840, 320, 38, { fontFamily: 'Inter', fontSize: 21, fontWeight: '600', color: '#e4e4e7', align: 'left' }),
          makeShape('rounded', 240, 916, 320, 68, { name: 'Bouton billet', fill: { type: 'gradient', kind: 'linear', angle: 90, stops: [{ color: '#d97706', pos: 0 }, { color: '#fbbf24', pos: 100 }] }, cornerRadius: 34 }),
          makeText('ENTRÉE LIBRE • RÉSERVEZ', 240, 932, 320, 38, { fontFamily: 'Montserrat', fontSize: 17, fontWeight: '800', color: '#09090b', letterSpacing: 1.5 }),
          makeText('atelier-musique.fr  •  @nuitdujazz', 120, 1008, 560, 34, { fontFamily: 'Inter', fontSize: 16, fontWeight: '500', color: '#a1a1aa' })
        ]
      })
    },
    {
      id: 'festival-ete',
      name: 'Festival d’Été',
      category: 'Événements',
      w: 800, h: 1120,
      build: () => ({
        title: "Festival d'Été",
        background: { type: 'gradient', kind: 'linear', angle: 160, stops: [{ color: '#fef08a', pos: 0 }, { color: '#fdba74', pos: 52 }, { color: '#fb7185', pos: 100 }] },
        elements: [
          makeSticker('sun', 548, 56, 190, 190, { name: 'Soleil' }),
          makeShape('circle', -80, 680, 380, 380, { name: 'Cercle corail', fill: '#f43f5e', opacity: 0.25 }),
          makeShape('circle', 540, 740, 340, 340, { name: 'Cercle turquoise', fill: '#06b6d4', opacity: 0.28 }),
          makeSticker('waves', 56, 940, 260, 120, { name: 'Vagues' }),
          makeSticker('confetti', 60, 80, 180, 180, { name: 'Confettis' }),
          makeShape('rounded', 220, 98, 360, 46, { name: 'Badge date', fill: '#0f172a', cornerRadius: 23 }),
          makeText('12 • 13 • 14 JUILLET 2026', 220, 108, 360, 28, { fontFamily: 'Montserrat', fontSize: 16, fontWeight: '800', color: '#fef08a', letterSpacing: 2 }),
          makeText('FESTIVAL\nSOLAIRE', 30, 204, 740, 250, { fontFamily: 'Syne', fontSize: 82, fontWeight: '800', color: '#0f172a', lineHeight: 0.96 }),
          makeText('Musique • Food Trucks • Art de Rue', 70, 476, 660, 52, { fontFamily: 'Caveat', fontSize: 44, fontWeight: '700', color: '#881337' }),
          makeShape('rounded', 110, 562, 580, 240, { name: 'Carte programme', fill: '#ffffff', cornerRadius: 26, opacity: 0.88, shadow: { enabled: true, color: '#881337', blur: 32, offsetX: 0, offsetY: 16 } }),
          makeText('LINE-UP PRINCIPAL', 140, 592, 520, 34, { fontFamily: 'Montserrat', fontSize: 15, fontWeight: '800', color: '#e11d48', letterSpacing: 3 }),
          makeText('LUMIÈRE • PARADIS • LES ONDES\nNOVA COLLECTIF • DJ HORIZON', 135, 642, 530, 92, { fontFamily: 'Bebas Neue', fontSize: 38, fontWeight: '400', color: '#0f172a', lineHeight: 1.2, letterSpacing: 1.5 }),
          makeText('Parc de la Plage — De 14h à Minuit', 140, 742, 520, 34, { fontFamily: 'Inter', fontSize: 18, fontWeight: '600', color: '#475569' }),
          makeQR('https://atelier-festival.example', 590, 892, 130, { fg: '#0f172a', bg: '#ffffff', cornerRadius: 12 }),
          makeText('SCANNEZ POUR\nLES BILLETS', 390, 932, 190, 54, { fontFamily: 'Montserrat', fontSize: 16, fontWeight: '800', color: '#0f172a', align: 'right', lineHeight: 1.2 })
        ]
      })
    },
    {
      id: 'cafe-artisan',
      name: 'Café Artisan',
      category: 'Gastronomie',
      w: 800, h: 1120,
      build: () => ({
        title: 'Café Artisan',
        background: '#f6ede2',
        elements: [
          makeShape('arch', 110, 180, 580, 780, { name: 'Arche sable', fill: '#ead9c4' }),
          makeShape('rect', 42, 42, 716, 1036, { name: 'Cadre fin', fill: 'transparent', stroke: '#6c422c', strokeWidth: 2, opacity: 0.45 }),
          makeText('TORRÉFACTION MAISON • PARIS', 80, 92, 640, 36, { fontFamily: 'Montserrat', fontSize: 15, fontWeight: '700', color: '#8c5e3c', letterSpacing: 4 }),
          makeText('Café\nArtisan', 90, 152, 620, 210, { fontFamily: 'Playfair Display', fontSize: 94, fontWeight: '800', color: '#3b2116', lineHeight: 0.96 }),
          makeSticker('coffee', 260, 392, 280, 280, { name: 'Tasse de café' }),
          makeSticker('leaf', 540, 490, 110, 110, { name: 'Feuille', rotation: 22 }),
          makeText('ESPRESSO  •  MATCHA  •  PÂTISSERIES', 80, 716, 640, 42, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: '700', color: '#6c422c', letterSpacing: 2 }),
          makeShape('line', 260, 772, 280, 10, { name: 'Ligne', fill: 'transparent', stroke: '#8c5e3c', strokeWidth: 2 }),
          makeText('Ouvert du Mardi au Dimanche\n08h00 — 18h30', 120, 804, 560, 76, { fontFamily: 'Lora', fontSize: 25, fontWeight: '600', color: '#3b2116', lineHeight: 1.4 }),
          makeText('24 Rue des Lilas, 75011 Paris', 120, 906, 560, 38, { fontFamily: 'Inter', fontSize: 18, fontWeight: '500', color: '#785038' }),
          makeSticker('stamp-quality', 590, 886, 130, 130, { name: 'Sceau qualité', rotation: 10 })
        ]
      })
    },
    {
      id: 'vente-flash',
      name: 'Vente Flash -50%',
      category: 'Promotions',
      w: 800, h: 1120,
      build: () => ({
        title: 'Vente Flash -50%',
        background: '#0f172a',
        elements: [
          makeShape('rect', 0, 0, 800, 18, { name: 'Barre haute', fill: '#facc15' }),
          makeShape('rect', 0, 1102, 800, 18, { name: 'Barre basse', fill: '#facc15' }),
          makeShape('circle', 500, -100, 440, 440, { name: 'Accent rose', fill: '#e11d48', opacity: 0.9 }),
          makeShape('circle', -140, 760, 420, 420, { name: 'Accent violet', fill: '#7c3aed', opacity: 0.55 }),
          makeSticker('badge-sale', 540, 90, 195, 195, { name: 'Badge -50%', rotation: 12 }),
          makeShape('rounded', 64, 96, 220, 44, { name: 'Tag limité', fill: '#facc15', cornerRadius: 22 }),
          makeText('OFFRE LIMITÉE', 64, 106, 220, 26, { fontFamily: 'Montserrat', fontSize: 14, fontWeight: '900', color: '#0f172a', letterSpacing: 1.5 }),
          makeText('VENTE\nFLASH', 60, 190, 620, 290, { fontFamily: 'Bebas Neue', fontSize: 146, fontWeight: '400', color: '#ffffff', align: 'left', lineHeight: 0.88 }),
          makeText('JUSQU’À -50%', 64, 496, 670, 90, { fontFamily: 'Syne', fontSize: 66, fontWeight: '800', color: '#facc15', align: 'left' }),
          makeText('Sur toute la collection Printemps — Été\nen boutique et sur notre site web.', 64, 608, 560, 88, { fontFamily: 'DM Sans', fontSize: 27, fontWeight: '500', color: '#e2e8f0', align: 'left', lineHeight: 1.38 }),
          makeShape('rounded', 64, 756, 390, 92, { name: 'Bouton CTA', fill: '#e11d48', cornerRadius: 18, shadow: { enabled: true, color: '#e11d48', blur: 28, offsetX: 0, offsetY: 12 } }),
          makeText('CODE : FLASH50', 64, 782, 390, 42, { fontFamily: 'JetBrains Mono', fontSize: 28, fontWeight: '700', color: '#ffffff' }),
          makeSticker('burst-lines', 530, 740, 140, 140, { name: 'Rayons' }),
          makeText('VALABLE JUSQU’AU DIMANCHE 23H59', 64, 916, 670, 38, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: '700', color: '#cbd5e1', align: 'left', letterSpacing: 2 }),
          makeText('www.maboutique-design.fr', 64, 976, 460, 36, { fontFamily: 'Inter', fontSize: 20, fontWeight: '600', color: '#facc15', align: 'left' })
        ]
      })
    },
    {
      id: 'expo-bauhaus',
      name: 'Exposition Bauhaus',
      category: 'Affiches',
      w: 800, h: 1120,
      build: () => ({
        title: 'Exposition Art Moderne',
        background: '#f4efe6',
        elements: [
          makeShape('rect', 0, 0, 290, 340, { name: 'Bloc marine', fill: '#1d3557' }),
          makeShape('circle', 500, 90, 230, 230, { name: 'Cercle rouge', fill: '#e63946' }),
          makeShape('triangle', 460, 560, 340, 340, { name: 'Triangle ocre', fill: '#f4a261' }),
          makeShape('semicircle', 0, 760, 420, 210, { name: 'Arche sarcelle', fill: '#2a9d8f', rotation: 0 }),
          makeText('MUSÉE D’ART CONTEMPORAIN', 48, 392, 704, 34, { fontFamily: 'Montserrat', fontSize: 16, fontWeight: '800', color: '#1d3557', align: 'left', letterSpacing: 4 }),
          makeText('FORMES\n& COULEURS', 46, 434, 708, 190, { fontFamily: 'Syne', fontSize: 78, fontWeight: '800', color: '#111827', align: 'left', lineHeight: 0.96 }),
          makeShape('line', 48, 646, 200, 12, { name: 'Barre', fill: 'transparent', stroke: '#e63946', strokeWidth: 8 }),
          makeText('Rétrospective Géométrique\n1925 — 2026', 48, 678, 420, 78, { fontFamily: 'DM Sans', fontSize: 24, fontWeight: '600', color: '#1d3557', align: 'left', lineHeight: 1.3 }),
          makeShape('rect', 0, 970, 800, 150, { name: 'Bandeau pied', fill: '#111827' }),
          makeText('15 MAI — 30 AOÛT 2026', 48, 1004, 460, 42, { fontFamily: 'Bebas Neue', fontSize: 40, fontWeight: '400', color: '#f4a261', align: 'left', letterSpacing: 2 }),
          makeText('Entrée : 12€ • Gratuit -26 ans', 48, 1052, 460, 32, { fontFamily: 'Inter', fontSize: 17, fontWeight: '500', color: '#e5e7eb', align: 'left' }),
          makeText('GALERIE\nNORD', 580, 1006, 170, 76, { fontFamily: 'Montserrat', fontSize: 24, fontWeight: '900', color: '#ffffff', align: 'right', lineHeight: 1.1 })
        ]
      })
    },
    {
      id: 'tech-ia',
      name: 'Conférence Tech & IA',
      category: 'Événements',
      w: 800, h: 1120,
      build: () => ({
        title: 'Sommet Tech & IA',
        background: { type: 'gradient', kind: 'linear', angle: 145, stops: [{ color: '#020617', pos: 0 }, { color: '#1e1b4b', pos: 52 }, { color: '#0f172a', pos: 100 }] },
        elements: [
          makeShape('circle', 430, -80, 480, 480, { name: 'Orbe cyan', fill: { type: 'gradient', kind: 'radial', stops: [{ color: '#06b6d4', pos: 0 }, { color: '#020617', pos: 72 }] }, opacity: 0.45 }),
          makeShape('circle', -120, 620, 460, 460, { name: 'Orbe magenta', fill: { type: 'gradient', kind: 'radial', stops: [{ color: '#a855f7', pos: 0 }, { color: '#020617', pos: 72 }] }, opacity: 0.4 }),
          makeSticker('dots-grid', 585, 68, 150, 150, { name: 'Grille', opacity: 0.55 }),
          makeSticker('rocket', 560, 360, 165, 165, { name: 'Fusée', rotation: 16 }),
          makeShape('rounded', 64, 96, 210, 38, { name: 'Badge', fill: 'rgba(6,182,212,0.18)', stroke: '#22d3ee', strokeWidth: 1.5, cornerRadius: 19 }),
          makeText('SOMMET ANNUEL', 64, 105, 210, 22, { fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: '700', color: '#67e8f9', letterSpacing: 1.5 }),
          makeText('FUTUR\nDE L’IA', 56, 182, 650, 220, { fontFamily: 'Syne', fontSize: 82, fontWeight: '800', color: '#ffffff', align: 'left', lineHeight: 0.96, effect: 'neon', effectColor: '#22d3ee' }),
          makeText('Design • Code • Innovation', 64, 422, 490, 44, { fontFamily: 'Montserrat', fontSize: 25, fontWeight: '600', color: '#c4b5fd', align: 'left' }),
          makeShape('rounded', 64, 520, 672, 230, { name: 'Carte infos', fill: 'rgba(30,41,59,0.68)', stroke: 'rgba(148,163,184,0.35)', strokeWidth: 1.5, cornerRadius: 22 }),
          makeText('INTERVENANTS', 96, 548, 300, 26, { fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: '700', color: '#22d3ee', align: 'left', letterSpacing: 2 }),
          makeText('• Camille Laurent — Labo Vision\n• Thomas Bernard — Architecte Cloud\n• Nadia Benali — Studio Créatif IA', 96, 588, 600, 134, { fontFamily: 'DM Sans', fontSize: 24, fontWeight: '500', color: '#f1f5f9', align: 'left', lineHeight: 1.55 }),
          makeIcon('cal', 68, 824, 28, 28, '#22d3ee', { name: 'Calendrier' }),
          makeText('05 Novembre 2026 • 09h – 18h', 110, 818, 460, 40, { fontFamily: 'Inter', fontSize: 24, fontWeight: '700', color: '#ffffff', align: 'left' }),
          makeIcon('pin', 68, 880, 28, 28, '#a855f7', { name: 'Lieu' }),
          makeText('Campus Numérique, Montréal', 110, 874, 460, 40, { fontFamily: 'Inter', fontSize: 24, fontWeight: '500', color: '#cbd5e1', align: 'left' }),
          makeQR('https://sommet-ia.example', 588, 820, 140, { fg: '#0f172a', bg: '#ffffff', cornerRadius: 14 }),
          makeText('INSCRIPTION GRATUITE EN LIGNE', 64, 984, 520, 32, { fontFamily: 'JetBrains Mono', fontSize: 15, fontWeight: '700', color: '#67e8f9', align: 'left', letterSpacing: 1.5 })
        ]
      })
    },
    {
      id: 'sport-marathon',
      name: 'Marathon Urbain',
      category: 'Sport',
      w: 800, h: 1120,
      build: () => ({
        title: 'Marathon Urbain',
        background: '#111827',
        elements: [
          makeShape('rect', 0, 0, 800, 560, { name: 'Haut orange', fill: { type: 'gradient', kind: 'linear', angle: 135, stops: [{ color: '#f97316', pos: 0 }, { color: '#ef4444', pos: 100 }] } }),
          makeShape('bolt', 520, 80, 220, 310, { name: 'Éclair déco', fill: '#fde047', opacity: 0.92, rotation: 8 }),
          makeText('ÉDITION 2026', 64, 70, 360, 34, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: '900', color: '#111827', align: 'left', letterSpacing: 4 }),
          makeText('RUN\nCITY\n10 KM', 58, 114, 540, 390, { fontFamily: 'Bebas Neue', fontSize: 148, fontWeight: '400', color: '#ffffff', align: 'left', lineHeight: 0.86, effect: 'shadow', effectColor: 'rgba(0,0,0,0.28)' }),
          makeShape('rounded', 64, 608, 672, 130, { name: 'Bande stats', fill: '#1f2937', cornerRadius: 20, stroke: '#374151', strokeWidth: 1 }),
          makeText('5 000\nCOUREURS', 90, 632, 190, 84, { fontFamily: 'Oswald', fontSize: 34, fontWeight: '700', color: '#fbbf24', lineHeight: 1.08 }),
          makeText('10 KM\nPARCOURS', 305, 632, 190, 84, { fontFamily: 'Oswald', fontSize: 34, fontWeight: '700', color: '#ffffff', lineHeight: 1.08 }),
          makeText('09H00\nDÉPART', 520, 632, 190, 84, { fontFamily: 'Oswald', fontSize: 34, fontWeight: '700', color: '#fb923c', lineHeight: 1.08 }),
          makeSticker('trophy', 64, 796, 130, 130, { name: 'Trophée' }),
          makeText('DIMANCHE 18 OCTOBRE\nPlace de l’Hôtel de Ville', 218, 814, 520, 96, { fontFamily: 'Montserrat', fontSize: 28, fontWeight: '800', color: '#f9fafb', align: 'left', lineHeight: 1.3 }),
          makeShape('rounded', 64, 966, 672, 82, { name: 'Bouton', fill: '#facc15', cornerRadius: 41 }),
          makeText('INSCRIS-TOI MAINTENANT  •  RUNCITY.FR', 64, 990, 672, 36, { fontFamily: 'Montserrat', fontSize: 21, fontWeight: '900', color: '#111827', letterSpacing: 1.5 })
        ]
      })
    },
    {
      id: 'atelier-poterie',
      name: 'Atelier Poterie',
      category: 'Minimaliste',
      w: 800, h: 1120,
      build: () => ({
        title: 'Atelier Céramique',
        background: '#eef4ef',
        elements: [
          makeShape('circle', 500, 120, 380, 380, { name: 'Cercle sauge', fill: '#b7d7c0', opacity: 0.7 }),
          makeShape('circle', -100, 680, 380, 380, { name: 'Cercle sable', fill: '#e9d8c6', opacity: 0.8 }),
          makeSticker('flower', 82, 84, 96, 96, { name: 'Fleur', rotation: -12 }),
          makeSticker('leaf', 610, 820, 120, 120, { name: 'Feuille', rotation: -18 }),
          makeText('COURS CRÉATIFS DU WEEK-END', 80, 210, 640, 34, { fontFamily: 'Montserrat', fontSize: 15, fontWeight: '700', color: '#2d6a4f', letterSpacing: 4 }),
          makeText('Atelier\nCéramique', 70, 268, 660, 210, { fontFamily: 'Playfair Display', fontSize: 88, fontWeight: '700', fontStyle: 'italic', color: '#1b4332', lineHeight: 0.98 }),
          makeShape('line', 310, 500, 180, 10, { name: 'Filet', fill: 'transparent', stroke: '#40916c', strokeWidth: 3 }),
          makeText('Initiation au tournage & modelage\nTout le matériel est fourni', 100, 536, 600, 86, { fontFamily: 'Lora', fontSize: 25, fontWeight: '400', color: '#2d4a3b', lineHeight: 1.45 }),
          makeShape('rounded', 170, 668, 460, 190, { name: 'Encadré', fill: '#ffffff', cornerRadius: 24, stroke: '#b7d7c0', strokeWidth: 2 }),
          makeText('SAMEDIS • 14H À 17H\n65€ par personne\nThé & biscuits offerts', 190, 696, 420, 134, { fontFamily: 'DM Sans', fontSize: 24, fontWeight: '700', color: '#1b4332', lineHeight: 1.5 }),
          makeText('Places limitées à 8 participants', 120, 916, 560, 36, { fontFamily: 'Caveat', fontSize: 38, fontWeight: '700', color: '#40916c' }),
          makeText('studio-argile.fr  •  01 23 45 67 89', 120, 984, 560, 34, { fontFamily: 'Inter', fontSize: 17, fontWeight: '600', color: '#52796f' })
        ]
      })
    },
    {
      id: 'soiree-cinema',
      name: 'Soirée Cinéma',
      category: 'Événements',
      w: 800, h: 1120,
      build: () => ({
        title: 'Soirée Cinéma',
        background: { type: 'gradient', kind: 'linear', angle: 180, stops: [{ color: '#450a0a', pos: 0 }, { color: '#7f1d1d', pos: 45 }, { color: '#1c1917', pos: 100 }] },
        elements: [
          makeShape('rect', 30, 30, 740, 1060, { name: 'Bordure', fill: 'transparent', stroke: '#fde047', strokeWidth: 4, strokeStyle: 'dashed' }),
          makeSticker('camera', 305, 86, 190, 190, { name: 'Caméra' }),
          makeText('PROJECTION EN PLEIN AIR', 80, 294, 640, 34, { fontFamily: 'Montserrat', fontSize: 17, fontWeight: '800', color: '#fde047', letterSpacing: 5 }),
          makeText('CINÉMA\nSOUS LES\nÉTOILES', 60, 344, 680, 310, { fontFamily: 'Bebas Neue', fontSize: 108, fontWeight: '400', color: '#fef9c3', lineHeight: 0.92, effect: 'shadow', effectColor: 'rgba(0,0,0,0.45)' }),
          makeSticker('sparkle-pair', 590, 355, 110, 110, { name: 'Étoiles' }),
          makeShape('rounded', 180, 690, 440, 56, { name: 'Bandeau', fill: '#fde047', cornerRadius: 8 }),
          makeText('POP-CORN & TRANSATS OFFERTS', 180, 704, 440, 28, { fontFamily: 'Montserrat', fontSize: 17, fontWeight: '900', color: '#450a0a', letterSpacing: 1 }),
          makeText('VENDREDI 21 AOÛT • 21H15\nJardin Botanique — Entrée Gratuite', 90, 796, 620, 100, { fontFamily: 'Lora', fontSize: 28, fontWeight: '700', color: '#fafaf9', lineHeight: 1.45 }),
          makeText('Apportez votre plaid • Tout public', 120, 962, 560, 38, { fontFamily: 'Caveat', fontSize: 40, fontWeight: '700', color: '#fde047' })
        ]
      })
    },
    {
      id: 'menu-brunch',
      name: 'Menu Brunch',
      category: 'Gastronomie',
      w: 800, h: 1120,
      build: () => ({
        title: 'Menu Brunch',
        background: '#fffaf0',
        elements: [
          makeShape('rect', 42, 42, 716, 1036, { name: 'Cadre double', fill: 'transparent', stroke: '#c2410c', strokeWidth: 3 }),
          makeText('DIMANCHE • 10H À 15H', 80, 88, 640, 32, { fontFamily: 'Montserrat', fontSize: 15, fontWeight: '800', color: '#c2410c', letterSpacing: 4 }),
          makeText('LE GRAND\nBRUNCH', 80, 130, 640, 170, { fontFamily: 'Playfair Display', fontSize: 82, fontWeight: '800', color: '#431407', lineHeight: 0.96 }),
          makeShape('line', 220, 322, 360, 10, { name: 'Filet', fill: 'transparent', stroke: '#ea580c', strokeWidth: 2 }),
          {
            id: Utils.uid('tbl'),
            type: 'table',
            name: 'Tableau Menu',
            x: 96, y: 368, w: 608, h: 370,
            rotation: 0, opacity: 1, flipX: false, flipY: false, locked: false, hidden: false, groupId: null, animation: 'none',
            rows: 5, cols: 2,
            data: [
              ['ASSIETTE / BOISSON', 'PRIX'],
              ['Avocado Toast & Œuf Poché', '14 €'],
              ['Pancakes Sirop d’Érable & Fruits', '12 €'],
              ['Granola Maison & Yaourt Grec', '10 €'],
              ['Jus Pressé + Latte Artisan', '9 €']
            ],
            headerBg: '#c2410c',
            headerColor: '#ffffff',
            cellBg: '#fff7ed',
            cellColor: '#431407',
            borderColor: '#fed7aa',
            fontSize: 20
          },
          makeShape('rounded', 180, 796, 440, 118, { name: 'Formule', fill: '#431407', cornerRadius: 20 }),
          makeText('FORMULE COMPLÈTE', 180, 816, 440, 28, { fontFamily: 'Montserrat', fontSize: 14, fontWeight: '700', color: '#fdba74', letterSpacing: 3 }),
          makeText('26 € / personne', 180, 848, 440, 50, { fontFamily: 'Playfair Display', fontSize: 40, fontWeight: '800', color: '#fff7ed' }),
          makeText('Réservation : 01 44 55 66 77  •  Maison Soleil', 100, 968, 600, 34, { fontFamily: 'Inter', fontSize: 18, fontWeight: '600', color: '#7c2d12' })
        ]
      })
    },
    {
      id: 'post-citation',
      name: 'Post Citation',
      category: 'Réseaux sociaux',
      w: 1080, h: 1080,
      build: () => ({
        title: 'Citation Inspirante',
        background: { type: 'gradient', kind: 'linear', angle: 135, stops: [{ color: '#4f46e5', pos: 0 }, { color: '#7c3aed', pos: 52 }, { color: '#ec4899', pos: 100 }] },
        elements: [
          makeShape('circle', 760, -80, 420, 420, { name: 'Cercle déco', fill: '#ffffff', opacity: 0.1 }),
          makeShape('circle', -120, 720, 460, 460, { name: 'Cercle bas', fill: '#06b6d4', opacity: 0.18 }),
          makeText('“', 120, 130, 180, 180, { fontFamily: 'Playfair Display', fontSize: 220, fontWeight: '800', color: '#fde047', align: 'left', opacity: 0.9 }),
          makeText('La créativité,\nc’est l’intelligence\nqui s’amuse.', 120, 300, 840, 420, { fontFamily: 'Syne', fontSize: 76, fontWeight: '800', color: '#ffffff', align: 'left', lineHeight: 1.12 }),
          makeShape('line', 120, 770, 180, 12, { name: 'Barre', fill: 'transparent', stroke: '#fde047', strokeWidth: 6 }),
          makeText('— ALBERT EINSTEIN', 120, 804, 620, 48, { fontFamily: 'Montserrat', fontSize: 26, fontWeight: '700', color: '#fef08a', align: 'left', letterSpacing: 4 }),
          makeText('@studio.atelier', 720, 960, 260, 40, { fontFamily: 'Inter', fontSize: 22, fontWeight: '600', color: '#e2e8f0', align: 'right' })
        ]
      })
    },
    {
      id: 'story-promo',
      name: 'Story Lancement',
      category: 'Réseaux sociaux',
      w: 1080, h: 1920,
      build: () => ({
        title: 'Story Lancement',
        background: { type: 'gradient', kind: 'linear', angle: 165, stops: [{ color: '#00c4cc', pos: 0 }, { color: '#5a32fa', pos: 55 }, { color: '#c026d3', pos: 100 }] },
        elements: [
          makeSticker('badge-new', 360, 220, 360, 180, { name: 'Badge Nouveau', rotation: -6 }),
          makeText('COLLECTION\nPRINTEMPS', 90, 490, 900, 340, { fontFamily: 'Syne', fontSize: 108, fontWeight: '800', color: '#ffffff', lineHeight: 0.98 }),
          makeShape('circle', 290, 890, 500, 500, { name: 'Cercle vitrine', fill: 'rgba(255,255,255,0.2)', stroke: '#ffffff', strokeWidth: 4 }),
          makeSticker('sparkle-pair', 680, 880, 180, 180, { name: 'Étincelles' }),
          makeText('DISPONIBLE\nDÈS\nAUJOURD’HUI', 310, 1020, 460, 260, { fontFamily: 'Bebas Neue', fontSize: 78, fontWeight: '400', color: '#fef08a', lineHeight: 1.02 }),
          makeShape('rounded', 220, 1520, 640, 124, { name: 'Bouton', fill: '#ffffff', cornerRadius: 62, shadow: { enabled: true, color: '#1e1b4b', blur: 32, offsetX: 0, offsetY: 16 } }),
          makeText('DÉCOUVRIR MAINTENANT ↑', 220, 1560, 640, 48, { fontFamily: 'Montserrat', fontSize: 30, fontWeight: '900', color: '#5b21b6', letterSpacing: 1.5 })
        ]
      })
    }
  ];

  /* --- COMBINAISONS TYPOGRAPHIQUES --- */
  Templates.TEXT_PAIRINGS = [
    {
      name: 'Néon Party',
      previewStyle: 'background:#0f172a;color:#22d3ee;text-shadow:0 0 10px #22d3ee;',
      previewTop: 'SOIRÉE',
      previewBottom: 'Électro 2026',
      create: (cx, cy) => [
        makeText('SOIRÉE', cx - 180, cy - 72, 360, 84, { fontFamily: 'Bebas Neue', fontSize: 82, fontWeight: '400', color: '#22d3ee', effect: 'neon', effectColor: '#22d3ee' }),
        makeText('Électro 2026', cx - 160, cy + 8, 320, 48, { fontFamily: 'Caveat', fontSize: 42, fontWeight: '700', color: '#f472b6' })
      ]
    },
    {
      name: 'Édition Luxe',
      previewStyle: 'background:#faf7f2;color:#1c1917;',
      previewTop: 'COLLECTION',
      previewBottom: 'Hiver Doré',
      create: (cx, cy) => [
        makeText('COLLECTION', cx - 170, cy - 58, 340, 34, { fontFamily: 'Montserrat', fontSize: 16, fontWeight: '700', color: '#92400e', letterSpacing: 6 }),
        makeText('Hiver Doré', cx - 190, cy - 22, 380, 74, { fontFamily: 'Playfair Display', fontSize: 64, fontWeight: '800', fontStyle: 'italic', color: '#1c1917' })
      ]
    },
    {
      name: 'Promo Flash',
      previewStyle: 'background:#ef4444;color:#fff;',
      previewTop: 'JUSQU’À -50%',
      previewBottom: 'Stock limité',
      create: (cx, cy) => [
        makeText('JUSQU’À -50%', cx - 200, cy - 58, 400, 72, { fontFamily: 'Syne', fontSize: 48, fontWeight: '800', color: '#ffffff', effect: 'background', effectColor: '#e11d48', bgRadius: 12 }),
        makeText('OFFRE SPÉCIALE WEEK-END', cx - 180, cy + 20, 360, 34, { fontFamily: 'Montserrat', fontSize: 16, fontWeight: '800', color: '#111827', letterSpacing: 2 })
      ]
    },
    {
      name: 'Save The Date',
      previewStyle: 'background:#f5f0ff;color:#5b21b6;',
      previewTop: 'Save the date',
      previewBottom: '24 • 09 • 2026',
      create: (cx, cy) => [
        makeText('Save the date', cx - 190, cy - 60, 380, 68, { fontFamily: 'Caveat', fontSize: 62, fontWeight: '700', color: '#5b21b6' }),
        makeText('24 • 09 • 2026', cx - 150, cy + 12, 300, 36, { fontFamily: 'Montserrat', fontSize: 20, fontWeight: '800', color: '#1e293b', letterSpacing: 5 })
      ]
    },
    {
      name: 'Café & Brunch',
      previewStyle: 'background:#f5ebe0;color:#4a2c2a;',
      previewTop: 'CAFÉ',
      previewBottom: 'ARTISANAL',
      create: (cx, cy) => [
        makeText('CAFÉ', cx - 150, cy - 68, 300, 82, { fontFamily: 'Playfair Display', fontSize: 74, fontWeight: '800', color: '#4a2c2a' }),
        makeText('ARTISANAL', cx - 150, cy + 16, 300, 34, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: '700', color: '#9a5b32', letterSpacing: 7 })
      ]
    },
    {
      name: 'Impact Bold',
      previewStyle: 'background:#111827;color:#facc15;',
      previewTop: 'NOUVEAU',
      previewBottom: 'DISPONIBLE MAINTENANT',
      create: (cx, cy) => [
        makeText('NOUVEAU', cx - 190, cy - 62, 380, 86, { fontFamily: 'Bebas Neue', fontSize: 90, fontWeight: '400', color: '#facc15', effect: 'echo', effectColor: '#ef4444' }),
        makeText('DISPONIBLE MAINTENANT', cx - 170, cy + 28, 340, 30, { fontFamily: 'Inter', fontSize: 15, fontWeight: '800', color: '#0f172a', letterSpacing: 3 })
      ]
    }
  ];

  Templates.helpers = { makeText, makeShape, makeSticker, makeIcon, makeQR };
  global.Templates = Templates;
})(window);
