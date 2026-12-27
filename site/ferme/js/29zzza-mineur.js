'use strict';
/* LE KIT DU CHERCHEUR D'OR (24/12/2026, Mathieu : « faut peut-être revoir un peu les sorts aussi du coup, les choses liées aux kamas on garde, mais la pioche, le côté on
   creuse, chercheur d'or, mine etc. », puis « Oui, code-le ») : l'Enutrof tient une pioche. Les reglages (degats, portees, recharges) sont dans ENU, js/29zzvb-enutrof.js ;
   ici, les effets et les trois sorts des niveaux 30, 60 et 90.
   - Veine d'or (sort de depart) : l'or file sous terre depuis sa pioche et jaillit en cristaux la ou l'on vise ;
   - Wagonnet (30) : un chariot de mine fonce tout droit sur ses rails, bouscule et ralentit ;
   - Galerie (60) : il creuse, passe sous terre (intouchable) et ressort ou l'on vise ;
   - Ruee vers l'or (90) : quelques secondes, il court plus vite et chacun de ses coups ricoche sur d'autres monstres ;
   - Filon (passif) : le 4e coup de pioche sur un meme monstre fait jaillir l'or, degats doubles ;
   - Fievre de l'or (ulti) : les monstres se couvrent d'or ; Coup de grisou (ulti) : une pioche geante, et le gaz de la mine explose.
   Rien ici ne tourne tant que personne ne joue Enutrof ; la classe n'existe que dans le mode test de Mathieu et en local. Jamais de bonus de butin ni de kamas. */
const MINEUR = (() => {
  const OR = '#ffd03a', OR2 = '#ffb21e', OR3 = '#fff3b0', TERRE = '#8a6a48';
  const FX = () => window.ENU_FX || {}, DZ = () => window.ENU_TRAITS || null; /* (DZ : le rendu dessine, 29zzzzza-enu-dessine.js ; null si on n'y a pas droit) */
  /* ---------- les petits modeles (blender/mineur, assets/modeles/jeu/mineur.glb), charges au premier combat d'un Enutrof ; en attendant, des formes simples ---------- */
  const PIECES = {}; let charge = null;
  function charger() { if (charge) return charge; charge = new Promise((ok) => { chargeur.load('assets/modeles/jeu/mineur.glb?v=' + VERSION_MODELES, (g) => { try { g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => { if (!o.isMesh) return; let n = o, nom = ''; while (n && !nom) { if (/^(wagonnet|roue|rail|cristal|roche|tas|grandepioche)/.test(n.name)) nom = n.name.match(/^[a-z]+/)[0]; n = n.parent; } if (!nom) return;
        const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), m0 = o.material, mt = new T.MeshToonMaterial({ color: m0.color ? m0.color.clone() : '#ffffff', map: m0.map || null, vertexColors: !!geo.attributes.color, gradientMap: grad }); if (mt.map) mt.map.encoding = T.sRGBEncoding; partager(geo, mt, mt.map); const gc = geoContour(geo); partager(gc); (PIECES[nom] = PIECES[nom] || []).push([geo, mt, gc]); }); } catch (e) { console.warn('mineur', e); } ok(); }, undefined, () => ok()); }); return charge; }
  const TRAIT = () => window.PERSO_SANS_CONTOUR === false;   /* (25/12/2026 : plus de contour sombre sur les persos ni sur les objets de leurs sorts) */
  const MAT_CERNE = new T.MeshBasicMaterial({ color: '#5a3208', side: T.BackSide }), MAT_OR = new T.MeshToonMaterial({ color: '#ffcf3a', emissive: '#c26a00', emissiveIntensity: 0.4, gradientMap: grad }), MAT_OR_CLAIR = new T.MeshToonMaterial({ color: '#ffe58a', emissive: '#d08a10', emissiveIntensity: 0.45, gradientMap: grad });
  const geoCristal = (() => { const g = new T.CylinderGeometry(0.17, 0.2, 0.66, 6, 1); g.translate(0, 0.33, 0); const p = new T.ConeGeometry(0.17, 0.34, 6); p.translate(0, 0.83, 0); return [g, p]; })();
  partager(MAT_CERNE, MAT_OR, MAT_OR_CLAIR, ...geoCristal);
  const sansRayon = (g) => { g.traverse((x) => { x.raycast = () => {}; }); return g; };
  function deGlb(nom) { const L = PIECES[nom]; if (!L) return null; const g = new T.Group(); L.forEach(([geo, mt, gc]) => { const m = new T.Mesh(geo, mt); m.castShadow = true; if (TRAIT()) m.add(new T.Mesh(gc, contourMat(nom === 'wagonnet' ? 0.013 : 0.011))); g.add(m); }); return g; }
  function cristal(clair) { const v = deGlb('cristal'); if (v) return sansRayon(v); const g = new T.Group(), M = clair ? MAT_OR_CLAIR : MAT_OR; geoCristal.forEach((geo) => { const m = new T.Mesh(geo, M), c = new T.Mesh(geo, MAT_CERNE); c.scale.set(1.13, 1.04, 1.13); g.add(m); if (TRAIT()) g.add(c); }); return sansRayon(g); }
  const boiteM = (x, y, z, c) => { const m = boite(x, y, z, c); return m; };
  function rail() { const g = deGlb('rail'); if (g) return sansRayon(g); const h = new T.Group(); [-0.38, 0.38].forEach((x) => { const r = boiteM(0.08, 0.09, 1, '#8b929b'); r.position.set(x, 0.12, 0); h.add(r); }); const t = boiteM(1.15, 0.08, 0.26, '#7a5230'); t.position.y = 0.04; h.add(t); return sansRayon(h); }
  const ROUES = { x: 0.44, z: 0.46, y: 0.22 }; /* (la place des quatre roues sous le chariot) */
  function wagonnet() {
    const g = new T.Group(), c = deGlb('wagonnet'), roues = [];
    if (c) g.add(c); else { const k = boiteM(1.15, 0.62, 1.5, '#7d5130'); k.position.y = 0.68; g.add(k); [-0.62, 0.62].forEach((z) => { const f = boiteM(1.22, 0.1, 0.1, '#4a4f57'); f.position.set(0, 0.95, z); g.add(f); }); for (let i = 0; i < 9; i++) { const q = cristal(i % 2); q.scale.setScalar(0.42 + 0.18 * (i % 3)); q.position.set(((i % 3) - 1) * 0.32, 0.92, (Math.floor(i / 3) - 1) * 0.4); q.rotation.set((i % 2 ? 0.5 : -0.5), i, (i % 3 - 1) * 0.5); g.add(q); } }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = deGlb('roue') || (() => { const w = new T.Group(), m = maille(new T.CylinderGeometry(0.22, 0.22, 0.1, 14), '#4a4f57'); m.rotation.z = Math.PI / 2; w.add(m); return w; })(); r.position.set(sx * ROUES.x, ROUES.y, sz * ROUES.z); if (sx < 0) r.scale.x = -1; g.add(r); roues.push(r); }
    g.userData.roues = roues; return sansRayon(g); }
  function tas() { const g = deGlb('tas'); if (g) return sansRayon(g); const h = new T.Group(), b = maille(new T.TorusGeometry(0.62, 0.2, 7, 16), TERRE); b.rotation.x = Math.PI / 2; b.position.y = 0.06; h.add(b); const t = new T.Mesh(new T.CircleGeometry(0.56, 20), new T.MeshBasicMaterial({ color: '#2a1a10' })); t.rotation.x = -Math.PI / 2; t.position.y = 0.09; h.add(t); return sansRayon(h); }
  /* la grande pioche d'or, la pointe en bas a l'origine : or plein cerne de brun et un halo (une lumiere additive disparait sur les sols clairs) */
  function grandePioche(taille) {
    const g = new T.Group(), matC = new T.MeshToonMaterial({ color: '#ffd84a', emissive: '#ffb000', emissiveIntensity: 0.55, gradientMap: grad, transparent: true, opacity: 0.96 }), matB = new T.MeshBasicMaterial({ color: '#7a4300', transparent: true, opacity: 0.95, side: T.BackSide }), matH = new T.MeshBasicMaterial({ color: '#ffc83a', transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide }), k = new T.Group();
    const poser = (geo, par, ep, gc) => { const m = new T.Mesh(geo, matC), c = gc ? new T.Mesh(gc, contourMat(0.014)) : new T.Mesh(geo, matB), h = new T.Mesh(geo, matH); if (!gc) c.scale.setScalar(ep || 1.07); h.scale.setScalar(1.25); if (!DZ()) m.add(h); if (TRAIT()) m.add(c); (par || k).add(m); return m; };
    const L = PIECES.grandepioche;
    if (L) { matC.vertexColors = true; matC.color.set('#ffffff'); matC.emissive.set('#7a4a00'); matC.emissiveIntensity = 0.5; if (DZ()) { matC.transparent = false; matC.opacity = 1; matC.emissiveIntensity = 0.22; } L.forEach(([geo, , gc]) => poser(geo, null, 0, gc)); }
    else { const manche = poser(new T.CylinderGeometry(0.035, 0.04, 0.85, 10)); manche.position.y = 0.72; manche.rotation.z = 0.0; const moyeu = poser(new T.CylinderGeometry(0.13, 0.13, 0.12, 12)); moyeu.position.y = 0.3; moyeu.rotation.x = Math.PI / 2; const pic = poser(new T.ConeGeometry(0.075, 0.42, 7)); pic.position.set(-0.27, 0.16, 0); pic.rotation.z = Math.PI - 0.85; const lame = poser(new T.TorusGeometry(0.34, 0.05, 6, 12, 1.25)); lame.position.set(0.02, -0.02, 0); lame.rotation.z = 0.35; }
    k.scale.setScalar(taille); g.add(k); g.userData.mats = [matC, matB, matH]; g.traverse((x) => { x.raycast = () => {}; x.renderOrder = 6; }); return g; }

  /* ---------- la boite a outils ---------- */
  const solM = (x, z) => (typeof solA === 'function' ? solA(x, z) : paysanMesh.position.y);
  /* un geste de l'Enutrof : I.jouerGeste(nom, duree) du modele s'il l'a, sinon l'ancien geste le plus proche */
  function gesteM(nom, duree, secours) { const I = FX().enuI && FX().enuI(); if (!I) return; if (I.jouerGeste && I.jouerGeste(nom, duree)) return; if (secours && I[secours]) I[secours](); }
  /* un cristal qui jaillit du sol, tient, puis rentre sous terre (pour l'oeil) */
  function pousse(x, y, z, h, larg, incl, dir, duree, retard, clair) {
    const g = cristal(clair); g.position.set(x, y, z); g.rotation.set(Math.cos(dir) * incl, dir * 0.7, -Math.sin(dir) * incl); g.scale.setScalar(0.001); const d = retard || 0, D = duree + d;
    fxVie(g, D, (k) => { const t = k * D - d; if (t < 0) return; const m = Math.min(1, t / 0.1), e = m < 1 ? m * (1.7 - 0.7 * m) * 1.0 : 1 + 0.12 * Math.exp(-(t - 0.1) * 14) * Math.cos((t - 0.1) * 40), f = t > duree - 0.3 ? Math.max(0, (duree - t) / 0.3) : 1; const s = Math.max(0.001, e * (0.35 + 0.65 * f)); g.scale.set(larg * s, h * Math.max(0.001, e * f), larg * s); }); }
  const blesserOr = (o, mult, k, t, gros) => FX().avecTouche({ mult: 1, k, t }, () => { blesser(o, Math.max(1, Math.round(statsPerso().deg * mult)), !!gros); if (typeof reactionJuicy === 'function') reactionJuicy(o, !!gros); });
  const bouger = (o) => !o.ancre && !o.d.boss && !o.d.demi && !o.d.plante && !o.d.totem;
  const debut = (x, z) => { chemin = []; arrivee = null; combat.ordre = false; tournerBase(x, z); };

  /* ---------- VEINE D'OR : le sort de depart ---------- */
  function veine(pt) {
    const E = ENU.sort, pp = paysanMesh.position, c0 = combat; charger();
    let x = pt.x, z = pt.z; { const d = Math.hypot(x - pp.x, z - pp.z); if (d > E.portee) { x = pp.x + (x - pp.x) / d * E.portee; z = pp.z + (z - pp.z) / d * E.portee; } }
    combat.cdSort = E.recharge; debut(x, z); toast('Veine d\'or !', 'or'); gesteM('planter', 0.55, 'sort'); son('sort');
    const x0 = pp.x, z0 = pp.z, L = Math.hypot(x - x0, z - z0), ux = L > 0.01 ? (x - x0) / L : 0, uz = L > 0.01 ? (z - z0) / L : 1, y = solM(x, z), F = 0.12;
    onde(x, y, z, E.rayon, OR, 0.25, 0.7);
    /* la fissure d'or qui file sous la terre : des petits cristaux sortent un a un, de chaque cote, plus hauts vers le bout */
    { const N = Math.max(2, Math.min(fxLeger() ? 7 : 13, Math.round((L - 0.6) / 0.6))); let px = x0 + ux * 0.6, pz = z0 + uz * 0.6;
      for (let i = 0; i < N && L > 1.2; i++) { const k = (i + 1) / N, d = 0.6 + (L - 0.6) * k, lat = (i % 2 ? 1 : -1) * (0.12 + 0.16 * fxAlea()) * (i === N - 1 ? 0 : 1), qx = x0 + ux * d + uz * lat, qz = z0 + uz * d - ux * lat, r = F * k;
        filet(px, pz, qx, qz, r, 0.95); px = qx; pz = qz; if (i < N - 1) pousse(qx, solM(qx, qz) - 0.05, qz, 0.6 + 0.6 * k, 0.85, 0.45, fxAlea() * 6.28, 0.75, r, i % 2 === 0); } }
    plusTardSB(F, () => { if (combat !== c0 || !c0 || c0.fin) return;
      FX().autourEnu(x, z, E.rayon).forEach((o) => blesserOr(o, E.part, E.k, E.t, true));
      const R = E.rayon * 0.72, n = fxLeger() ? 6 : 10; pousse(x, y - 0.1, z, 2.9, 2.0, 0.06, 0.4, 1.2, 0, true); /* (le grand cristal du milieu, puis une couronne penchee vers dehors) */
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, loin = i % 2 ? 1 : 0.52, qx = x + Math.sin(a) * R * loin, qz = z + Math.cos(a) * R * loin; pousse(qx, y - 0.1, qz, (i % 2 ? 1.45 : 2.0) * fxEntre(0.85, 1.15), i % 2 ? 1.35 : 1.55, i % 2 ? 0.7 : 0.36, a, fxEntre(0.95, 1.15), 0.015 * (i % 3), i % 3 === 0); }
      secousse(0.28, 0.28); fissuresOr(x, z, E.rayon * 1.02, 1.3); eclatsRoche(x, y, z, 6, 0.9); poussiere(x, y, z, 9, 1.2, '#e9c98a'); FX().giclePieces(new T.Vector3(x, y + 0.5, z), 6, 1.1, 1); onde(x, y, z, E.rayon * 1.08, OR, 0.42, 0.95);
      emettre(FX_LUM, 14, { x, y: y + 0.2, z, r: E.rayon * 0.7, plat: true, v: [0, 2.6, 0], dv: 0.7, vie: [0.35, 0.65], taille: [0.24, 0.04], c: [OR3, OR], a: 0.9 }); flashLumiere(x, y + 1.4, z, OR, 3, 8, 0.4); if (typeof arretImage === 'function') arretImage(0.05); });
  }
  /* un trait d'or au sol, d'un point a l'autre, qui s'allume apres un retard et s'eteint */
  const GEO_FILET = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.5, 0.17); s.lineTo(1, 0); s.lineTo(0.5, -0.17); s.closePath(); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(-Math.PI / 2); return g; })(); partager(GEO_FILET); /* (un losange allonge vers +z) */
  function filet(xa, za, xb, zb, retard, duree, fin) { const e = fin || 1, L = Math.hypot(xb - xa, zb - za), a = Math.atan2(xb - xa, zb - za), y = (solM(xa, za) + solM(xb, zb)) / 2 + 0.07, g = new T.Group(), b = new T.Mesh(GEO_FILET, fxMat('#8a4a08', 0.9)), h = new T.Mesh(GEO_FILET, fxMat('#ffdc5a', 1)), D = duree + retard; b.renderOrder = 3; h.renderOrder = 4; h.position.y = 0.01; g.add(b, h); g.position.set(xa, y, za); g.rotation.y = a; g.scale.setScalar(0.001);
    fxVie(g, D, (k) => { const t = k * D - retard; if (t < 0) return; const m = Math.min(1, t / 0.04), f = t > duree * 0.55 ? Math.max(0, 1 - (t - duree * 0.55) / (duree * 0.45)) : 1; g.scale.set(1, 1, Math.max(0.001, L * 1.12 * m)); b.scale.set(2.3 * e * f + 0.001, 1, 1); h.scale.set(1.15 * e * f + 0.001, 1, 1); b.material.opacity = 0.85 * f; h.material.opacity = f; }); }

  /* des fissures d'or qui partent en etoile, chacune en deux traits casses (« solFendu » faisait des batons noirs sur le sable clair) */
  function fissuresOr(x, z, R, duree) { const n = fxLeger() ? 5 : 8; for (let i = 0; i < n; i++) { const a = (i + fxAlea() * 0.5) / n * Math.PI * 2, b = a + (fxAlea() - 0.5) * 0.9, m = R * fxEntre(0.42, 0.55), xm = x + Math.sin(a) * m, zm = z + Math.cos(a) * m; filet(x, z, xm, zm, 0, duree, 0.62); filet(xm, zm, x + Math.sin(b) * R, z + Math.cos(b) * R, 0.04, duree, 0.42); } }

  /* ---------- WAGONNET : le sort du niveau 30 ---------- */
  const voieLibre = (x, z) => (lieu === 'donjon' || lieu === 'arene' || lieu === 'ile' ? solSort(x, z) : !!caseIci(x, z));
  function lancerWagonnet(pt) {
    const W = ENU.wagon, c0 = combat, pp = paysanMesh.position; charger();
    let v = pt && Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? pt : plusProcheDe(pp.x, pp.z, W.portee + 2); if (!v) v = { x: pp.x + Math.sin(paysanMesh.rotation.y), z: pp.z + Math.cos(paysanMesh.rotation.y) };
    const a = Math.atan2(v.x - pp.x, v.z - pp.z), dx = Math.sin(a), dz = Math.cos(a), x0 = pp.x, z0 = pp.z, A = 0.7; debut(v.x, v.z); gesteM('wagonnet', 0.5, 'ulti'); son('sort'); secousse(0.1, 0.2);
    let L = W.portee; for (let d = 1; d <= W.portee; d += 0.4) if (!voieLibre(x0 + dx * d, z0 + dz * d)) { L = Math.max(1.6, d - 0.6); break; } /* (il s'arrete contre un mur) */
    /* la voie se pose devant lui, un troncon apres l'autre, et s'enfonce derriere */
    const dureeV = (L - A) / W.vitesse; for (let d = A; d < L + 0.4; d += 1) { const r = rail(), X = x0 + dx * d, Z = z0 + dz * d, y = solM(X, Z), t0 = Math.max(0, (d - A) / W.vitesse - 0.13), D = dureeV + 0.75; r.position.set(X, y - 0.5, Z); r.rotation.y = a; r.visible = false;
      fxVie(r, D, (k) => { const t = k * D; r.visible = t >= t0; const m = Math.min(1, Math.max(0, (t - t0) / 0.07)), f = Math.max(0, (t - (t0 + 0.65)) / 0.25); r.position.y = y - 0.18 * (1 - m) - 0.3 * Math.min(1, f) + 0.02; r.scale.set(1, 1, 0.6 + 0.4 * m); if (f >= 1) r.visible = false; }); }
    const w = wagonnet(); w.position.set(x0 + dx * A, solM(x0, z0) + 0.14, z0 + dz * A); w.rotation.y = a; scene.add(w); const touches = new Set(); let d = A, t = 0, fini = false, et = 0;
    onde(x0 + dx, solM(x0, z0), z0 + dz, 1.4, OR, 0.3, 0.7); poussiere(x0 + dx, solM(x0, z0), z0 + dz, 7, 0.9, '#d8c8a0');
    vieFxSB((dt) => { t += dt; if (fini) return true; d = Math.min(L, d + W.vitesse * dt); const X = x0 + dx * d, Z = z0 + dz * d, y = solM(X, Z); w.position.set(X, y + 0.14 + Math.abs(Math.sin(t * 34)) * 0.05, Z); w.rotation.z = Math.sin(t * 27) * 0.05; w.rotation.x = -0.05; w.userData.roues.forEach((r) => { r.rotation.x += W.vitesse * dt / 0.22; });
      if ((et += dt) > 0.028) { et = 0; for (const s of [-1, 1]) emettre(FX_VIF, 2, { x: X - dx * 0.5 + dz * 0.45 * s, y: y + 0.16, z: Z - dz * 0.5 - dx * 0.45 * s, v: [-dx * 5, 1.6, -dz * 5], dv: 1.3, vie: [0.18, 0.34], taille: [0.09, 0.02], c: ['#ffffff', OR, '#ff8a2e'], grav: 9, etire: 0.05, sol: y + 0.03, rebond: 0.3 }); poussiere(X - dx * 0.9, y, Z - dz * 0.9, 1, 0.5, '#d8c8a0'); if (fxAlea() < 0.5) FX().giclePieces(new T.Vector3(X, y + 1.2, Z), 1, 0.7, 0.85); }
      monstresActifs().forEach((o) => { if (touches.has(o)) return; const rx = o.x - x0, rz = o.z - z0, av = rx * dx + rz * dz, lat = Math.abs(rx * dz - rz * dx), r = 0.3 * ((o.d && o.d.ombre) || 1); if (av < -0.2 || av > d + 1.0 + r || lat > W.demiLarge + r) return; touches.add(o);
        const h = new T.Vector3(o.x, (o.m ? o.m.position.y : y) + (o.haut || 1.2) * 0.5, o.z); FX().eclatOr(h, true); blesserOr(o, W.mult, W.k, W.t, true); secousse(0.12, 0.14); if (typeof arretImage === 'function') arretImage(0.03); if (o.etat === 'actif' && bouger(o)) { o.bloqueT = Math.max(o.bloqueT || 0, W.sonne); bousculer(o, a, x0, z0); } });
      if (d < L) return false; fini = true; return true; },
    () => { const X = w.position.x, Z = w.position.z, y = solM(X, Z); if (combat === c0 && c0 && !c0.fin) { /* au bout, il bascule et renverse son or */
        secousse(0.16, 0.22); son('kamas'); poussiere(X + dx * 0.6, y, Z + dz * 0.6, 9, 1.1, '#d8c8a0'); FX().giclePieces(new T.Vector3(X + dx * 0.6, y + 0.9, Z + dz * 0.6), fxLeger() ? 6 : 11, 1.2, 1); eclatsRoche(X + dx * 0.5, y, Z + dz * 0.5, 4, 0.7);
        const x1 = X, z1 = Z; fxVie(w, 0.75, (k) => { const q = Math.min(1, k / 0.35), e = 1 - (1 - q) * (1 - q), f = k > 0.6 ? (k - 0.6) / 0.4 : 0; w.rotation.x = 1.25 * e; w.position.set(x1 + dx * 0.75 * e, y + 0.14 + 0.5 * Math.sin(q * Math.PI) - 1.3 * f, z1 + dz * 0.75 * e); }); } else jeter(w); });
    return true; }

  /* ---------- GALERIE : le sort du niveau 60 ---------- */
  function creuserGalerie(pt) {
    const E = ENU.galerie, c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, de = pp.clone(), fin = pointSort(pt, E.portee); charger();
    if (u.charge || u.enVol) return false; if (Math.hypot(fin.x - de.x, fin.z - de.z) < 0.6) { toast('Vise un peu plus loin : la galerie doit mener quelque part.'); return false; }
    const a = Math.atan2(fin.x - de.x, fin.z - de.z), cacher = (c) => { const I = FX().enuI && FX().enuI(); if (!I) paysanMesh.visible = !c; u.sousTerre = !!c; };
    debut(fin.x, fin.z); u.charge = true; u.enVol = true; u.enuVol = 'creuser'; gesteM('creuser', 0.35); son('sort');
    const trou = (x, y, z, D) => { const g = tas(); g.position.set(x, y + 0.02, z); g.rotation.y = fxAlea() * 6; g.scale.setScalar(0.001); fxVie(g, D, (k) => { const t = k * D, m = Math.min(1, t / 0.12), f = t > D - 0.45 ? (D - t) / 0.45 : 1; g.scale.set(Math.max(0.001, m), Math.max(0.001, m * f), Math.max(0.001, m)); g.position.y = y + 0.02 - 0.12 * (1 - f); }); };
    trou(de.x, de.y, de.z, 2.6); mottes(de.x, de.y, de.z, 12, 1.1); poussiere(de.x, de.y, de.z, 9, 1.1, TERRE); secousse(0.08, 0.2);
    const PLONGE = 0.22, FILE = Math.max(0.25, Math.min(0.5, Math.hypot(fin.x - de.x, fin.z - de.z) / 18)), SORT = 0.2; let t = 0, trace = 0, frappe = false;
    const ranger = () => { u.charge = false; u.enVol = false; u.enuVol = ''; cacher(false); };
    effets.push((dt) => { t += dt; if (combat !== c0) { ranger(); return true; }
      if (t < PLONGE) { const k = t / PLONGE; paysanMesh.position.set(de.x, de.y - 2.6 * k * k, de.z); paysanMesh.rotation.y = a; return false; }
      if (t < PLONGE + FILE) { cacher(true); const k = (t - PLONGE) / FILE, x = de.x + (fin.x - de.x) * k, z = de.z + (fin.z - de.z) * k, y = solM(x, z); paysanMesh.position.set(x, y - 3.2, z);
        if ((trace += dt) > 0.045) { trace = 0; mottes(x, y, z, 2, 0.45); bosse(x, y, z, a); emettre(FX_LUM, 2, { x, y: y + 0.15, z, r: 0.25, v: [0, 1.4, 0], dv: 0.4, vie: [0.3, 0.5], taille: [0.16, 0.03], c: [OR3, OR], a: 0.85 }); } /* (une bosse de terre court au-dessus de lui) */
        return false; }
      const k = Math.min(1, (t - PLONGE - FILE) / SORT), y = solM(fin.x, fin.z); cacher(false); paysanMesh.position.set(fin.x, y - 2.6 * (1 - k) * (1 - k) + Math.sin(k * Math.PI) * 0.8, fin.z); paysanMesh.rotation.y = a;
      if (!frappe) { frappe = true; u.enuVol = 'sortir'; gesteM('sortir', 0.4); trou(fin.x, y, fin.z, 1.9); secousse(0.18, 0.28); mottes(fin.x, y, fin.z, 14, 1.3); eclatsRoche(fin.x, y, fin.z, 7, 1.0); poussiere(fin.x, y, fin.z, 12, E.rayon, TERRE); onde(fin.x, y, fin.z, E.rayon, OR, 0.4, 0.9); fissuresOr(fin.x, fin.z, E.rayon * 0.95, 1.1); FX().giclePieces(new T.Vector3(fin.x, y + 0.4, fin.z), 6, 1.1, 0.95); flashLumiere(fin.x, y + 1.1, fin.z, OR, 2.2, 6, 0.35);
        if (!c0.fin) FX().autourEnu(fin.x, fin.z, E.rayon).forEach((o) => blesserOr(o, E.mult, E.k, E.t, true)); }
      if (k < 1) return false; const cel = caseIci(fin.x, fin.z); u.y = y; paysanMesh.position.y = y; if (cel && praticable(cel)) u.cellule = cel; ranger(); return true; });
    return true; }
  const GEO_BOSSE = (() => { const g = new T.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.62, 1.15); return g; })(), MAT_BOSSE = new T.MeshToonMaterial({ color: '#7d5a38', gradientMap: grad }); partager(GEO_BOSSE, MAT_BOSSE);
  function bosse(x, y, z, a) { const m = new T.Mesh(GEO_BOSSE, MAT_BOSSE); m.position.set(x, y - 0.03, z); m.rotation.y = a + (fxAlea() - 0.5) * 0.6; fxVie(m, 0.9, (k) => { const s = k < 0.12 ? k / 0.12 : k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1; m.scale.set(0.8 + 0.2 * s, Math.max(0.001, s), 0.8 + 0.2 * s); }); }

  /* ---------- RUEE VERS L'OR : le sort du niveau 90 ---------- */
  function rueeOr() {
    const E = ENU.ruee, c = combat, pp = paysanMesh.position, y = solM(pp.x, pp.z); charger(); c.rueeOr = E.duree; c.rueeOrV = E.vitesse; son('sort'); gesteM('ruee', 0.45, 'sort');
    chiffre('Ruée vers l\'or', new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); flashLumiere(pp.x, y + 1.4, pp.z, OR, 2.8, 7, 0.45); FX().giclePieces(new T.Vector3(pp.x, y + 0.9, pp.z), 9, 1.2, 1); onde(pp.x, y, pp.z, 2.2, OR, 0.4, 0.9);
    const sc = sceauSB(0.95, OR, OR3, 6), T_ = []; for (let i = 0; i < 3; i++) { const p = FX().pieceOr(1.25); scene.add(p); T_.push(p); } let t = 0, tr = 0; const av = pp.clone();
    vieFxSB((dt) => { c.rueeOr -= dt; t += dt; const q = paysanMesh.position, yq = solM(q.x, q.z), f = Math.min(1, t / 0.2) * (c.rueeOr < 0.5 ? Math.max(0, c.rueeOr / 0.5) : 1), cache = !!(paysanMesh.userData.enVol && q.y < yq - 0.5);
      sc.position.set(q.x, yq + 0.06, q.z); sc.userData.roue.rotation.y -= dt * 3; sc.userData.op((cache ? 0 : 1) * f * (0.8 + 0.2 * Math.sin(t * 9)));
      T_.forEach((p, i) => { const b = t * 4.2 + i * 2.094; p.visible = !cache; p.position.set(q.x + Math.sin(b) * 0.85, yq + 0.75 + Math.sin(t * 5 + i) * 0.14, q.z + Math.cos(b) * 0.85); p.rotation.set(Math.PI / 2, 0, b * 2); p.scale.setScalar(Math.max(0.001, 1.25 * f)); });
      if ((tr += dt) > 0.03) { tr = 0; const v = Math.hypot(q.x - av.x, q.z - av.z); av.copy(q); if (v > 0.05 && !cache) emettre(FX_LUM, 2, { x: q.x, y: yq + 0.25, z: q.z, r: 0.22, v: [0, 0.6, 0], dv: 0.3, vie: [0.3, 0.55], taille: [0.24, 0.03], c: [OR3, OR, OR2], a: 0.9 * f }); } /* (une trainee d'or quand il court) */
      return !(c.rueeOr > 0); }, () => { c.rueeOr = 0; jeter(sc); T_.forEach((p) => jeter(p)); });
    return true; }
  /* le ricochet : la piece repart du monstre touche vers le plus proche, puis vers un autre */
  function ricochet(p, mo) {
    const E = ENU.ruee, c0 = combat; if (!c0 || c0.fin || !(c0.rueeOr > 0)) return; const vus = new Set([mo]);
    const saut = (de, n) => { if (n <= 0 || combat !== c0 || c0.fin) return; let b = null, bd = E.saut; monstresActifs().forEach((o) => { if (vus.has(o)) return; const d = Math.hypot(o.x - de.x, o.z - de.z); if (d < bd) { bd = d; b = o; } }); if (!b) return; vus.add(b);
      const m = FX().pieceOr(1.35), a = de.clone(); scene.add(m); let t = 0; const vol = 0.05 + bd / 45;
      vieFxSB((dt) => { t += dt / vol; const k = Math.min(1, t), fin = new T.Vector3(b.x, (b.m ? b.m.position.y : a.y) + (b.haut || 1.2) * 0.5, b.z); m.position.lerpVectors(a, fin, k); m.rotation.x += dt * 40; emettre(FX_LUM, 1, { x: m.position.x, y: m.position.y, z: m.position.z, vie: [0.14, 0.24], taille: [0.28, 0.03], c: [OR3, OR], a: 0.9 });
        if (k < 1) return false; if (b.etat === 'actif') { FX().eclatOr(fin, false); const s0 = SRC_DEG; SRC_DEG = 'Ruée vers l\'or'; try { blesserOr(b, E.part, ENU.or.k, ENU.or.t, false); } finally { SRC_DEG = s0; } } saut(fin, n - 1); return true; }, () => jeter(m)); };
    saut(p, E.ricochets); }

  /* ---------- FILON : le passif ---------- */
  /* un eclat d'or reste plante dans le monstre a chaque coup de pioche (trois au plus) ; au quatrieme, le filon s'ouvre et tout jaillit */
  function eclatPlante(mo, n) {
    if (!mo || !mo.m || mo.etat !== 'actif') return; mo.filonT = ENU.filon.duree; const L = mo.eclatsOr = (mo.eclatsOr || []).filter((x) => x.parent), g = cristal(n % 2), c0 = combat, h = mo.haut || 1.2, r = 0.32 * ((mo.d && mo.d.ombre) || 1), a = Math.atan2(paysanMesh.position.x - mo.x, paysanMesh.position.z - mo.z) + (n - 2) * 0.75, s = 0.3 + 0.1 * h;
    scene.add(g); L.push(g); let t = 0; g.scale.setScalar(0.001);
    vieFxSB((dt) => { t += dt; if (!g.parent || mo.etat !== 'actif' || !mo.m) return true; if (t > ENU.filon.duree && !(mo.filonT > 0)) { mo.filonN = 0; return true; } if (L[0] === g && mo.filonT > 0) mo.filonT -= dt; const e = Math.min(1, t / 0.08); g.position.set(mo.x + Math.sin(a) * r * 0.75, mo.m.position.y + h * (0.42 + 0.1 * (n % 2)), mo.z + Math.cos(a) * r * 0.75); g.rotation.set(Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05); g.scale.setScalar(s * e * (1 + 0.06 * Math.sin(t * 8))); return combat !== c0; }, () => { if (g.parent) jeter(g); }); }
  function filonOuvert(mo) {
    if (!mo) return; (mo.eclatsOr || []).forEach((g) => { if (g.parent) jeter(g); }); mo.eclatsOr = []; const y = mo.m ? mo.m.position.y : solM(mo.x, mo.z), p = new T.Vector3(mo.x, y + (mo.haut || 1.2) * 0.55, mo.z);
    chiffre('Filon !', new T.Vector3(p.x, y + (mo.haut || 1.2) + 0.5, p.z), 'butin'); FX().eclatOr(p, true); FX().giclePieces(p, fxLeger() ? 5 : 9, 1.2, 1); const sol = solM(mo.x, mo.z); onde(mo.x, sol, mo.z, 1.7, OR, 0.35, 0.95); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.4; pousse(mo.x + Math.sin(a) * 0.75, sol - 0.08, mo.z + Math.cos(a) * 0.75, 0.75, 0.75, 0.6, a, 0.7, 0, i % 2 === 0); }
    flashLumiere(p.x, p.y, p.z, OR, 2.6, 6, 0.3); secousse(0.16, 0.18); if (typeof arretImage === 'function') arretImage(0.05); son('kamas'); }

  /* ---------- FIEVRE DE L'OR : les monstres se couvrent d'or tant qu'ils sont figes ---------- */
  function dorer(o) {
    const an = o.m && o.m.userData.anim, L = an && an.peau; if (o.dore) return; o.dore = true; const dz = DZ(), c0 = combat, lu0 = L ? an.lueur : null, av = L ? L.map((m) => m.color && m.color.clone()) : null; let t = 0;
    const mettre = () => { if (!L) return; an.lueur = dz ? dz.DORE.lueur : { r: 0.42, g: 0.25, b: 0.02 }; an.eclat = Math.max(an.eclat || 0, 1e-4); L.forEach((m) => { if (m.color) m.color.setRGB(...(dz ? dz.DORE.coul : [1.25, 0.86, 0.22])); }); };
    const oter = () => { o.dore = false; if (dz && o.givre) { const G = o.givre; G.visible = false; let q = 0; effets.push((d) => { if ((q += d) < 0.3 || o.dore) return q > 0.3; G.material.color.set('#9fd8ff'); return true; }); } if (!L) return; an.lueur = lu0; an.eclat = Math.max(an.eclat || 0, 1e-4); L.forEach((m, i) => { if (m.color && av[i]) m.color.copy(av[i]); if (m.emissive) { const b = m.emissiveMap ? 1 : 0; m.emissive.setRGB(lu0 ? lu0.r : b, lu0 ? lu0.g : b, lu0 ? lu0.b : b); } }); };
    mettre(); if (dz) dz.statue(o); effets.push((dt) => { t += dt; if (combat === c0 && c0 && !c0.fin && o.etat === 'actif' && o.lent > 0) { if (dz) { if (o.givre) o.givre.material.color.set('#e8941a'); const r = Math.max(0, 1 - Math.abs((t + o.x * 0.13) % 1.6 - 0.2) / 0.16), C = dz.DORE.coul; if (L) L.forEach((m) => { if (m.color) m.color.setRGB(C[0] + 0.35 * r, C[1] + 0.45 * r, C[2] + 0.5 * r); }); return false; } /* (un reflet passe sur la statue) */ if (o.m && fxAlea() < dt * 5) emettre(FX_LUM, 1, { x: o.x + (fxAlea() - 0.5) * 0.7, y: o.m.position.y + (o.haut || 1) * fxAlea(), z: o.z + (fxAlea() - 0.5) * 0.7, vie: [0.25, 0.4], taille: [0.2, 0.03], c: ['#ffffff', OR], a: 0.95 }); return false; }
      oter(); if (dz && o.m) dz.brise(o); else if (o.m) emettre(FX_VIF, 10, { x: o.x, y: o.m.position.y + (o.haut || 1) * 0.5, z: o.z, r: 0.4, dv: 2.6, haut: true, vie: [0.3, 0.6], taille: [0.12, 0.03], c: [OR3, OR, OR2], grav: 9 }); return true; }); }
  function fievre() {
    const U = ENU.ulti.gel, pp = paysanMesh.position, y = solM(pp.x, pp.z), st = statsPerso(); charger();
    flashLumiere(pp.x, y + 1.2, pp.z, OR, 3, 10, 0.5); onde(pp.x, y, pp.z, U.rayon, OR, 0.5, 0.95); onde(pp.x, y, pp.z, U.rayon * 0.6, '#ffffff', 0.35, 0.8); FX().giclePieces(new T.Vector3(pp.x, y + 0.6, pp.z), 8, 1.3, 1); secousse(0.2, 0.3);
    FX().avecTouche({ mult: 1, k: 0.4, t: U.lent }, () => FX().autourEnu(pp.x, pp.z, U.rayon).forEach((o) => { o.lent = Math.max(o.lent || 0, U.lent); blesser(o, Math.round(st.deg * U.part)); if (o.etat !== 'actif') return; dorer(o); const r = 0.55 * ((o.d && o.d.ombre) || 1), yo = solM(o.x, o.z); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + fxAlea(); pousse(o.x + Math.sin(a) * r, yo - 0.08, o.z + Math.cos(a) * r, fxEntre(0.6, 0.95), 0.8, 0.5, a, 1.5, 0.02 * i, i % 2 === 0); } }));
    const n = fxLeger() ? 9 : 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = U.rayon * (i % 2 ? 0.92 : 0.62), qx = pp.x + Math.sin(a) * d, qz = pp.z + Math.cos(a) * d; pousse(qx, solM(qx, qz) - 0.08, qz, i % 2 ? 0.9 : 0.6, 0.85, 0.5, a, 1.3, 0.05 + 0.08 * d / U.rayon, i % 3 === 0); }
    emettre(FX_LUM, 26, { x: pp.x, y: y + 0.3, z: pp.z, r: U.rayon, plat: true, v: [0, 2.5, 0], dv: 1, vie: [0.5, 0.9], taille: [0.28, 0.05], c: [OR3, OR, OR2], a: 0.85 }); }

  /* ---------- COUP DE GRISOU : une pioche geante tombe, et le gaz de la mine explose ---------- */
  function grisou(q, c) {
    const U = ENU.ulti.mono, c0 = combat; if (!c) return; charger(); const a0 = paysanMesh.rotation.y, g = grandePioche(4.6), y0 = c.m ? solM(c.x, c.z) : 0; g.position.set(c.x, y0 + 7, c.z); g.rotation.set(0, a0, 0); scene.add(g); let t = 0, frappe = false, tf = 0;
    /* le gaz qui sort de terre pendant la chute : une brume jaune-vert, basse, sous la cible */
    emettre(FX_FUM, fxLeger() ? 8 : 16, { x: c.x, y: y0 + 0.2, z: c.z, r: 0.9, v: [0, 0.8, 0], dv: 0.8, vie: [0.25, 0.4], taille: [0.5, 1.2], c: ['#e6e07a', '#b8c24a'], a: 0.6, frein: 2, entree: 0.05 }); onde(c.x, y0, c.z, 1.7, '#d8d85a', 0.24, 0.8);
    effets.push((dt) => { t += dt; const M = g.userData.mats; if (combat !== c0) { jeter(g); return true; }
      if (!frappe) { const k = Math.min(1, t / 0.22), y = solM(c.x, c.z); g.position.set(c.x, y + 7 - 7 * k * k, c.z); g.rotation.x = -0.35 * (1 - k); if (k < 1) return false; frappe = true; tf = t;
        if (c0 && !c0.fin && c.etat === 'actif') FX().avecTouche({ mult: 1, k: 0.4, t: 3 }, () => blesser(c, Math.round(statsPerso().deg * U.part), true));
        explosionSB(c.x, y, c.z, 1.9, { f: 1.45, son: true, devant: 1.0, teinte: '#ffb21e' }); FX().giclePieces(new T.Vector3(c.x, y + 0.4, c.z), fxLeger() ? 7 : 13, 1.5, 1.1); FX().eclatOr(new T.Vector3(c.x, y + (c.haut || 1) * 0.5, c.z), true); mottes(c.x, y, c.z, 10, 1.4); return false; }
      const k = (t - tf) / 0.85, o = k < 0.45 ? 1 : Math.max(0, 1 - (k - 0.45) / 0.55); M[2].opacity = 0.3 * o; { const f = 1 - o; g.scale.setScalar(Math.max(0.001, 1 - 0.55 * f * f)); g.position.y = solM(g.position.x, g.position.z) - 0.35 - 5 * f * f; } /* (elle s'enfonce dans le trou et rapetisse : une pioche doree a moitie transparente devenait brune) */ g.rotation.z = 0.05 * Math.sin(t * 60) * Math.max(0, 1 - k * 4); if (k >= 1) { jeter(g); return true; } return false; }); }

  /* ---------- la table des sorts 30, 60 et 90 (SORTS_BASE, 29zzz-sorts-base.js) ---------- */
  const c1 = (x) => String(x).replace('.', ','), pc = (x) => Math.round(x * 100);
  function sorts() { const W = ENU.wagon, G = ENU.galerie, R = ENU.ruee; return {
    30: { icone: 'sortbase-enu-30', nom: 'Wagonnet', niv: 30, recharge: W.recharge, teinte: OR, desc: 'Il pousse un chariot de mine rempli d\'or qui file tout droit sur ' + Math.round(W.portee / S) + ' cases : ' + c1(W.mult) + ' fois ses dégâts à chaque monstre sur sa route, bousculé sur le côté (pas les boss) et ralenti de ' + pc(1 - W.k) + ' % pendant ' + c1(W.t) + ' s.',
      visee: () => ({ ligne: true, largeur: 2 * W.demiLarge, portee: W.portee }), lancer: (pt) => lancerWagonnet(pt) },
    60: { icone: 'sortbase-enu-60', nom: 'Galerie', niv: 60, recharge: G.recharge, teinte: '#e0a860', desc: 'Il creuse, passe sous terre et ressort là où tu vises (' + Math.round(G.portee / S) + ' cases au plus). Rien ne le touche pendant qu\'il est dessous. En ressortant, ' + c1(G.mult) + ' fois ses dégâts autour de lui (' + c1(G.rayon / S) + ' case), et les monstres sont ralentis de moitié pendant ' + c1(G.t) + ' s.',
      visee: () => ({ rayon: G.rayon, portee: G.portee }), lancer: (pt) => creuserGalerie(pt) },
    90: { icone: 'sortbase-enu-90', nom: 'Ruée vers l\'or', niv: 90, recharge: R.recharge, teinte: '#ffe08a', desc: 'Pendant ' + R.duree + ' s, il court ' + pc(R.vitesse) + ' % plus vite et chacun de ses coups, pioche ou kama, ricoche sur ' + R.ricochets + ' autres monstres (' + pc(R.part) + ' % de ses dégâts à chaque rebond).',
      lancer: () => rueeOr() } }; }
  if (typeof SORTS_BASE !== 'undefined' && typeof ENU !== 'undefined') Object.defineProperty(SORTS_BASE, 'enu', { value: sorts(), enumerable: false, configurable: true });
  return { charger, veine, lancerWagonnet, creuserGalerie, rueeOr, ricochet, eclatPlante, filonOuvert, fievre, grisou, dorer, filet, PIECES, ROUES, pieces: { cristal, rail, wagonnet, tas, grandePioche } };
})();
window.MINEUR = MINEUR;
