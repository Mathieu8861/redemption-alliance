/* LES COIFFES DES PERSOS REFAITS, A LA FACON DES JEUX (08/12/2026, « on fait comme hier avec les capes mais pour les coiffes », Mathieu)
   Les coiffes sont ajustees une fois dans Blender sur la tete de chaque perso (blender/coiffes-perso.py : crane mesure, bord pose au ras des sourcils, tete
   penchee suivie, visage degage) et sorties dans assets/modeles/essais/persos/coiffes-<perso>.glb + .json. Le jeu :
   - pose la coiffe choisie, rigide, sous l'os de la tete (elle suit la tete dans tous les mouvements, comme un casque dans n'importe quel jeu) ;
   - fait les « cheveux de chapeau » : les cheveux au-dessus du bord rentrent sur le crane, ceux juste dessous se resserrent en douceur ; la peau, les
     oreilles et tout le reste ne bougent pas. La forme d'origine revient quand on retire la coiffe. Chaque perso a sa propre copie de la geometrie.
   Rien n'est branche dans le jeu en ligne : essais locaux seulement (essai-squelette.js, essai-iop.js, plans de banc). */
window.coiffesSquelette = (() => {
  const GLB = {}, DON = {};
  const base = (nom, suf) => 'assets/modeles/essais/persos/coiffes-' + nom + (suf != null ? suf : (window.__COIFFES_SUFFIXE || ''));
  /* LE POIDS DES COIFFES (14/12/2026, « faut verifier le poids des nouveaux items, que l'on alourdisse pas trop le jeu », Mathieu) : avant, les quatre fichiers
     de coiffes (environ 10 Mo) etaient telecharges a chaque perso, et retelecharges a chaque fois (?v=Date.now()). Maintenant : les quatre fiches (JSON,
     0,2 a 0,3 Mo) d'abord, puis seulement le fichier 3D qui contient la coiffe portee ; en ligne, une version fixe (le cache du navigateur sert), en local
     toujours le fichier du disque (les essais de refonte). Les formes ne changent pas. */
  const vEssai = (f) => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? Date.now() : ((typeof VERSIONS_FICHIERS !== 'undefined' && VERSIONS_FICHIERS[f]) || VERSION_MODELES));
  const fic = (nom, suf) => base(nom, suf).split('/').pop();
  const chargerGlb = (nom, suf) => GLB[nom + '|' + suf] || (GLB[nom + '|' + suf] = new Promise((ok, ko) => chargeur.load(base(nom, suf) + '.glb?v=' + vEssai(fic(nom, suf) + '.glb'), (g) => { g.scene.updateMatrixWorld(true); ok(g.scene); }, undefined, ko)).catch(() => null));
  const chargerDon = (nom, suf) => { const k = nom + '|' + suf; return DON['p' + k] || (DON['p' + k] = fetch(base(nom, suf) + '.json?v=' + vEssai(fic(nom, suf) + '.glb')).then((r) => { if (!r.ok) throw new Error('absent'); return r.json(); }).then((d) => (DON[k] = preparer(d))).catch(() => null)); };
  const chargerUn = (nom, suf) => Promise.all([chargerGlb(nom, suf), chargerDon(nom, suf)]).then(([sc, d]) => (sc && d ? { sc, d } : null));
  /* (12/12/2026, mode test : les coiffes neuves (-v2) d'abord, puis les anciennes recalees sur le perso refait (-v3), puis le fichier de base ; un plan
     de banc qui fixe window.__COIFFES_SUFFIXE ne charge que ce fichier-la) */
  const SOURCES = ['-v2', '-v3', '-v4', '-v5', '-v6', ''];   /* (-v6, 22/12/2026 : les coiffes d'apparat, cles app..., blender/coiffes-apparats.py) */   /* (-v5, 18/12/2026 : le Bonnet de Noel, premier apparat, blender/bonnet-noel.py) */   /* (-v4, 12/12/2026 : les deux coiffes du labo, viseur du drone et lunettes du Docteur) */
  const NEUVES = { bouftou: 'v2bouftou', bwork: 'v2bwork', craqueleur: 'v2craqueleur', dragoeuf: 'v2dragoeuf', boufcoul: 'v2boufcoul', dragoncochon: 'v2porsalu', chafer: 'chafervisiere', wabbit: 'wabbitoreilles' };   /* (12/12 : le crane a visiere d'os et les oreilles de Wabbit remplacent les anciennes coiffes) */
  const NEUVES_PERSO = { osa: { craqueleur: 'v2craqheaume' } };
  async function trouver(nom, cle) {
    const sufs = window.__COIFFES_SUFFIXE != null ? [window.__COIFFES_SUFFIXE] : (/^p12/.test(cle) ? ['-p12'] : /^app/.test(cle) ? ['-v6'] : SOURCES.filter((x) => x !== '-v6' && (x !== '-v5' || cle === 'bonnetnoel'))),   /* (le fichier du bonnet n'est lu que pour lui) */ dons = await Promise.all(sufs.map((x) => chargerDon(nom, x)));
    const cles = [((NEUVES_PERSO[nom] || {})[cle]) || NEUVES[cle], cle].filter(Boolean);
    for (const k of cles) for (let i = 0; i < sufs.length; i++) { const d = dons[i], C = d && d.coiffes && d.coiffes[k]; if (!C) continue;   /* (le fichier 3D n'est charge que s'il a cette coiffe) */
      const sc = await chargerGlb(nom, sufs[i]), o = sc && sc.getObjectByName('coiffe_' + k); if (o) return { sc, d, src: o, C: corrigee(nom, k, C), k }; }
    return emprunter(nom, cle, dons.find(Boolean));
  }
  /* LE TOUR DE TOUTES LES COIFFES (23/12/2026, « reverifie toutes les capes et coiffes en faisant bien le tour du perso », Mathieu) : les retouches trouvees en
     regardant chaque coiffe de dos et de profil sur les 10 persos (plans-tetes-*.js). Sur la partie de Mathieu seulement pour l'instant.
     nuque : le bord descend d'autant a l'arriere (le couvre-nuque du Croquevase laissait passer des meches) ; serre : les cheveux rentrent plus loin ;
     anneau : les cheveux sont serres sous le bandeau seulement (la couronne de flammes etait noyee dans les cheveux longs). */
  const surSaPartie = () => { try { return compteTest(); } catch (e) { return false; } };
  const CORRIGE = window.CORRIGE_COIFFES || (window.CORRIGE_COIFFES = { 'osa|bonnetnoel': { cacher_cornes: true, serre: 0.88 }, 'osa|croquevase': { nuque: 0.12, serre: 0.92, retire_nuque: true }, 'enuH|croquevase': { nuque: 0.11, serre: 0.92 }, 'iopF|bonnetnoel': { serre: 0.9 },
    'iopF|appflammes': { anneau: 0.075, haut: null }, 'craElfeF|appflammes': { anneau: 0.075, haut: null }, 'osaF|appflammes': { anneau: 0.075, haut: null } });
  function corrigee(nom, k, C) { const c = surSaPartie() && CORRIGE[nom + '|' + k]; return c ? Object.assign({}, C, c) : C; }
  /* LES DEUX COIFFES DU LABO sur le Roublard et l'Enutrof (elles n'existaient que pour les trois premieres classes : la tete restait nue) : celle de la Iop, dont la tete est
     droite, remise a la taille et a la place du crane de ce perso (memes rapports que blender/coiffes-perso.py : largeur sur le crane, assise sur le sourcil). */
  async function emprunter(nom, cle, d) {
    if (!surSaPartie() || !d || !/^(labo-viseur|leg-docteur)$/.test(cle)) return null; const d0 = await chargerDon('iopF', '-v4'), C0 = d0 && d0.coiffes[cle], sc = C0 && await chargerGlb('iopF', '-v4'), o = sc && sc.getObjectByName('coiffe_' + cle); if (!o) return null;
    const M0 = C0.ajustement.matrice, doc = cle === 'leg-docteur', ap = (await chargerDon(nom, '-v6')), fl = ap && ap.coiffes.appflammes, e = d.crane.r[0] * (doc ? 2.247 : 2.52), ey = e * (doc ? 0.95 : 1) * d.crane.r[1] / d.crane.r[0];
    const siege = doc ? d.sourcil : (fl ? fl.ajustement.siege : d.sourcil) - 0.015, tz = siege - e * (doc ? 0.5756 : 0.27), sx = e / M0[0][0], sy = ey / M0[1][1], sz = e / M0[2][2];
    const adapte = new T.Matrix4().makeScale(sx, sz, sy).setPosition(0, tz - sz * M0[2][3], -(d.crane.c[1] - sy * M0[1][3]));
    return { sc, d, src: o, k: cle, adapte, C: Object.assign({}, C0, { bord: C0.bord.map((z) => z * sz + tz - sz * M0[2][3]), cacher_cornes: !doc && !!(d.cornes && d.cornes.length), coupe: null, dos: null }) };
  }
  const R0 = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'coiffe-sq', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const cleDe = (x, y, z) => x + ',' + y + ',' + z;
  function preparer(d) {
    const ens = (L) => { const s = new Set(); for (let i = 0; i < L.length; i += 3) s.add(cleDe(L[i], L[i + 1], L[i + 2])); return s; };
    d.setCheveux = ens(d.cheveux || []); d.setProt = ens(d.proteges || []); d.setCornes = ens(d.cornes || []); d.cubesCornes = ens(d.cornes_cubes || []); d.cubesChev = ens(d.cheveux_cubes || []); d.setFrange = ens(d.frange || []);
    const a = (d.penche || 0) * Math.PI / 180; d.cos = Math.cos(a); d.sin = Math.sin(a); return d;
  }
  /* un point du fichier (repere Blender, mm) est-il un cheveu ? (arrondi au mm, les 8 voisins : les flottants ne tombent pas toujours du meme cote) */
  function dans(set, x, y, z) {
    const X = [Math.floor(x), Math.ceil(x)], Y = [Math.floor(y), Math.ceil(y)], Z = [Math.floor(z), Math.ceil(z)];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) if (set.has(cleDe(X[i], Y[j], Z[k]))) return true; return false;
  }
  const corpsDe = (G) => { const L = []; G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && o.name !== 'cape_sq' && !o.userData.estTete && o.geometry.attributes.skinIndex) L.push(o); }); return L; };
  /* la matrice qui amene la geometrie d'un maillage dans le repere du fichier (pose de liaison, y vers le haut) : celle de la liaison, ou rien ; on garde
     celle qui retrouve le plus de points connus */
  function versFichier(o, d) {
    if (o.userData.versFichier) return o.userData.versFichier; const P = o.geometry.attributes.position, v = new T.Vector3(); let mieux = null;
    [o.bindMatrix.clone(), new T.Matrix4()].forEach((M) => { let n = 0, vus = 0; for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i).applyMatrix4(M); vus++;
        if (dans(d.setCheveux, v.x * 1000, -v.z * 1000, v.y * 1000) || dans(d.setProt, v.x * 1000, -v.z * 1000, v.y * 1000)) n++; }
      if (!mieux || n > mieux.n) mieux = { M, n, vus }; });
    return (o.userData.versFichier = mieux);
  }
  /* la geometrie propre a ce perso (les clones du meme modele gardent leurs cheveux) ; les maillages qui la partageaient (contour, pochoir) suivent */
  function geometriePropre(G, o) {
    if (o.userData.geoCoiffe) return; const g0 = o.geometry, p0 = g0.attributes.position, g = g0.clone(); o.geometry = g; o.userData.geoCoiffe = true; o.userData.posOrig = new Float32Array(g.attributes.position.array); o.userData.indexOrig = g.index ? g.index.array.slice() : null;
    G.traverse((x) => { if (x === o || !x.isMesh) return; if (x.geometry === g0) x.geometry = g; else if (x.geometry.attributes.position === p0) x.geometry.setAttribute('position', g.attributes.position); });
  }
  /* les cheveux de chapeau (meme calcul que blender/coiffes-perso.py, fonction rentrer) */
  /* la couleur de la texture sous chaque sommet (11/12/2026 : le perso allege du jeu n'a pas les sommets du fichier ; la frange blanche se reconnait a sa couleur) */
  function blancsDe(o) {
    if (o.userData.blancs !== undefined) return o.userData.blancs; o.userData.blancs = null;
    const map = o.material && o.material.map, img = map && map.image, uv = o.geometry.attributes.uv; if (!img || !uv || !img.width) return null;
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, img.width, img.height).data, out = new Uint8Array(uv.count);
    for (let i = 0; i < uv.count; i++) { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; if (map.flipY) w = 1 - w;
      const k = (Math.min(img.height - 1, Math.floor(w * img.height)) * img.width + Math.min(img.width - 1, Math.floor(u * img.width))) * 4, r = px[k] / 255, g = px[k + 1] / 255, b = px[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      out[i] = (mx > 0.58 && (mx - mn) / Math.max(mx, 1e-4) < 0.17) ? 1 : (mx > 0.8 && (mx - mn) / Math.max(mx, 1e-4) < 0.3 ? 2 : 0); }   /* (2 : clair mais teinte, la criniere beige ; la corne reste sous 0,8) */
    return (o.userData.blancs = out);
  }
  const CRANE = window.CRANE_RENTRE || (window.CRANE_RENTRE = { on: true, r: 0.97, av: -0.15 }), craneRentre = (d) => { try { return CRANE.on && compteTest() ? { r: CRANE.r, av: CRANE.av, bas: d.crane.c[2] - d.crane.r[2] * 0.5 } : null; } catch (e) { return null; } };   /* (sur la partie de Mathieu seulement pour l'instant) */
  function rentrer(G, d, C) {
    const cr = d.crane, CY = cr.c[1], CZ = cr.c[2], k = 1 + (C.marge != null ? C.marge : d.marge), RX = cr.r[0] * k, RY = cr.r[1] * k, RZ = cr.r[2] * k, NS = d.secteurs, F = d.fondu, FF = d.force_fondu, piv = d.pivot, c = d.cos, s = d.sin;
    const v = new T.Vector3(); let bouges = 0, cheveux = 0, cornes = 0, frange = 0, peau = 0, diagBL = 'rien'; const CRANE_ = craneRentre(d), rayonC = (z, qy, x, y) => { const sec = Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS, h = Math.max(0, Math.min(1, (z - C.bord[sec] - 0.015) / 0.05)), ar = Math.max(0, Math.min(1, (qy - CRANE_.av) / 0.2)); return 0.85 + (CRANE_.r - 0.85) * (1 - h) * ar; };   /* (le rayon des cheveux plaques : presque a fleur sous le bord du chapeau, plus rentre au-dessus, ou il ne se voit plus) */
    corpsDe(G).forEach((o) => { const vf = versFichier(o, d); if (!vf || vf.n < 20) return; geometriePropre(G, o);
      const P = o.geometry.attributes.position, A = P.array, O = o.userData.posOrig, M = vf.M, Mi = M.clone().invert(); A.set(O); if (o.geometry.index && o.userData.indexOrig) { o.geometry.index.array.set(o.userData.indexOrig); o.geometry.index.needsUpdate = true; } const TETE_RET = ((C.cacher_tete || (C.coupe && C.coupe.length)) && o.geometry.index) ? new Uint8Array(P.count) : null; if (C.coupe && !C.setCoupe) C.setCoupe = (() => { const z = new Set(); for (let q = 0; q < C.coupe.length; q += 3) z.add(cleDe(C.coupe[q], C.coupe[q + 1], C.coupe[q + 2])); return z; })(); const BL = (C.cacher_frange || C.cacher_tete) ? blancsDe(o) : null; const SI = C.cacher_tete ? o.geometry.attributes.skinIndex : null, SW = C.cacher_tete ? o.geometry.attributes.skinWeight : null, OS_T = C.cacher_tete ? o.skeleton.bones.map((b) => /(Head|HeadTop_End)$/.test(b.name)) : null; if (C.cacher_frange) diagBL = BL ? 'texture ' + BL.reduce((a2, b2) => a2 + b2, 0) : ('sans texture ' + !!(o.material && o.material.map) + ' ' + !!(o.material && o.material.map && o.material.map.image)); const cachees = (C.cacher_cornes || (C.cacher_tete && !C.garder_cornes)) ? new Uint8Array(P.count) : null;
      for (let i = 0; i < P.count; i++) { v.set(O[i * 3], O[i * 3 + 1], O[i * 3 + 2]).applyMatrix4(M); const bx = v.x, by = -v.z, bz = v.y;   // (repere Blender : z haut, visage vers -y)
        if (SI) {   /* (12/12/2026, heaume integral de l'Osa homme : « retire les cheveux et les oreilles », Mathieu ; toute la tete (sauf les cornes) est ramassee au centre du crane, sous le heaume) */
          let mx = -1, os = -1; for (let q = 0; q < 4; q++) { const w = SW.array[i * 4 + q]; if (w > mx) { mx = w; os = SI.array[i * 4 + q]; } }
          const corne = C.garder_cornes && !(BL && BL[i]) && (dans(d.setCornes, bx * 1000, by * 1000, bz * 1000) || d.cubesCornes.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))));
          if (corne && C.cornes_echelle && C.cornes_echelle !== 1) {   /* (12/12/2026 : des cornes plus petites sous le heaume, raccourcies vers le crane) */
            const dx = bx, dy2 = by - CY, dz2 = bz - CZ, L = Math.sqrt(dx * dx + dy2 * dy2 + dz2 * dz2) || 1, R0 = cr.r[0], f = C.cornes_echelle;
            const sx = dx / L * R0, sy = CY + dy2 / L * R0, sz = CZ + dz2 / L * R0; v.set(sx + (bx - sx) * f, sz + (bz - sz) * f, -(sy + (by - sy) * f)).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }
          let criniere = false; if (!OS_T[os] && C.criniere_z != null) { const fy = by - piv[1], fz = bz - piv[2], hz = -s * fy + c * fz + piv[2]; criniere = hz > C.criniere_z; }   /* (la criniere du cou qui depasse au-dessus du bas du heaume) */
          if ((OS_T[os] || criniere) && !corne && TETE_RET) { TETE_RET[i] = 1; bouges++; continue; }   /* (12/12/2026 : la tete est retiree par ses triangles, rien ne bouge, plus rien ne s'etire) */
          if ((OS_T[os] || criniere) && !corne) { /* (plaque juste sous le crane, pas au centre : les triangles qui touchent les cornes ne s'etirent plus en eventail) */
            if (C.tete_vers_cou) v.set(0, piv[2] + 0.04, -piv[1]).applyMatrix4(Mi); else { const f = C.tete_echelle != null ? C.tete_echelle : 0; v.set(bx * f, CZ + (bz - CZ) * f, -(CY + (by - CY) * f)).applyMatrix4(Mi); }   /* (tete_vers_cou : ramassee en haut du cou, les triangles du cou restent courts sous le heaume) */ if (cachees) cachees[i] = 1;   /* (tete_echelle : la tete retrecie sur place plutot qu'en un point, les triangles des cornes ne s'etirent pas) */ A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; } if (corne) continue; }
        if (C.cacher_cornes && (dans(d.setCornes, bx * 1000, by * 1000, bz * 1000) || d.cubesCornes.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))))) {   /* (11/12/2026 : sous une coiffe a cornes, les cornes du perso sont ramassees au centre du crane : invisibles) */
          v.set(0, CZ, -CY).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; cachees[i] = 1; bouges++; cornes++; continue; }
        if (C.setCoupe && TETE_RET && C.setCoupe.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100)))) { TETE_RET[i] = 1; bouges++; continue; }   /* (12/12/2026, Mathieu : ce qui ressort a travers la coiffe est retire par ses triangles, la coiffe ne bouge pas) */
        let estFrange = C.cacher_frange && dans(d.setFrange, bx * 1000, by * 1000, bz * 1000);
        if (!estFrange && BL && BL[i] === 1 && d.yeux != null) { const fy = by - piv[1], fz = bz - piv[2], hz = -s * fy + c * fz + piv[2], hy = c * fy + s * fz + piv[1];
          if (hz > d.yeux + 0.015 && hy < d.crane.c[1] - 0.3 * d.crane.r[1] && Math.abs(bx) < 0.14) estFrange = true; }
        if (estFrange) frange++;
        if (CRANE_ && !estFrange && !dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000)) {   /* (23/12/2026, Mathieu : « cheveux bizarre derriere la tete » ; les cheveux rentres sous le chapeau passaient sous la peau du crane, une bande chauve se voyait sous le bord : la peau de l'arriere du crane rentre avec eux, un peu plus loin ; le visage et les oreilles ne bougent pas) */
          const dy = by - piv[1], dz = bz - piv[2], x = bx, y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2], qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz); if (C.retire_nuque && TETE_RET && qy > 0 && r > 0.8 && Math.abs(x) < RX * 1.15 && z > C.bord[Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS] - C.nuque + 0.02) { TETE_RET[i] = 1; bouges++; continue; }
          const rc = (C.cacher_cheveux ? rayonC(z, qy, x, y) : 0.985) - 0.055; if (z > CRANE_.bas && qy > CRANE_.av && r > rc && r < 1.12) { const e = rc / r, nx = x * e, ny = CY + qy * e * RY, nz = CZ + qz * e * RZ, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2]; v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; peau++; }
          continue; }
        if (!estFrange && !dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000) && !(C.cacher_cheveux && d.cubesChev.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))))) continue; cheveux++;
        /* repere de la tete (tournee de « penche » autour de x au pivot) */
        const dy = by - piv[1], dz = bz - piv[2], x = bx, y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2];
        const sec = Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS, zb = C.bord[sec] - (C.nuque && Math.abs(((sec / NS + 0.5) % 1) - 0.5) > 0.27 ? C.nuque : 0), an = C.anneau ? Math.max(0, Math.min(1, (zb + C.anneau + 0.04 - z) / 0.04)) : 1; if (!an) continue; if (C.retire_nuque && TETE_RET && z > zb + 0.02 && y > CY - 0.05) { TETE_RET[i] = 1; bouges++; continue; }
        if (!estFrange && (z <= zb - F || (C.haut != null && z >= C.haut))) continue;
        if (C.cacher_cheveux && C.frange_libre != null && y < CY - C.frange_libre * RY) continue;   /* (11/12/2026 : la frange de l'Osa homme, a moitie rentree, lui tachait le front : elle reste entiere) */
        if (C.cacher_cheveux) {   /* (11/12/2026, Osa homme sous le Craqueleur : sa criniere ne tient pas sous un casque a sa taille ; les cheveux sous le casque sont plaques DANS le crane, au plus pres (pas au centre : les triangles voisins s'etiraient en longues trainees)) */
          const qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.max(1e-4, Math.sqrt(qx * qx + qy * qy + qz * qz)), e = Math.min(1, (C.serre ? Math.min(C.serre, 0.85) : CRANE_ ? rayonC(z, qy, x, y) : 0.85) / r), f = (z > zb || estFrange) ? 1 : Math.pow((z - (zb - F)) / F, 2);
          const nx = x + (qx * e * RX - x) * f, ny = y + (CY + qy * e * RY - y) * f, nz = z + (CZ + qz * e * RZ - z) * f, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2];
          v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }
        const qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz); const lim = C.serre || 0.985; if (r <= lim) continue;
        const e = lim / r, f = an * (z > zb ? 1 : FF * Math.pow((z - (zb - F)) / F, 2)), nx = x + (qx * e * RX - x) * f, ny = y + (CY + qy * e * RY - y) * f, nz = z + (CZ + qz * e * RZ - z) * f;
        /* retour : repere du fichier, puis geometrie */
        const ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2];
        v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; }
      if (TETE_RET) { const ix = o.geometry.index.array; for (let t3 = 0; t3 < ix.length; t3 += 3) if (TETE_RET[ix[t3]] || TETE_RET[ix[t3 + 1]] || TETE_RET[ix[t3 + 2]]) { ix[t3 + 1] = ix[t3]; ix[t3 + 2] = ix[t3]; } o.geometry.index.needsUpdate = true; }
      if (cachees) {   /* (un triangle a moitie ramasse s'etire jusqu'au centre du crane et ressort en paillettes : on le ramasse en entier) */
        const ix = o.geometry.index ? o.geometry.index.array : null, nT = ix ? ix.length : P.count, w = new T.Vector3().set(0, CZ, -CY).applyMatrix4(Mi);
        for (let t3 = 0; t3 < nT; t3 += 3) { const a0 = ix ? ix[t3] : t3, a1 = ix ? ix[t3 + 1] : t3 + 1, a2 = ix ? ix[t3 + 2] : t3 + 2;
          if (!(cachees[a0] === 1 || cachees[a1] === 1 || cachees[a2] === 1)) continue;   /* (13/12/2026 : seulement les triangles qui touchent un sommet cache au depart ; avec « cachees[q] = 2 » compte comme cache, sur un maillage indexe le ramassage gagnait de proche en proche et avalait tout le visage de la ratonne) */ [a0, a1, a2].forEach((q) => { if (cachees[q]) return; A[q * 3] = w.x; A[q * 3 + 1] = w.y; A[q * 3 + 2] = w.z; cachees[q] = 2; }); } }
      P.needsUpdate = true; });
    return { cheveux, bouges, cornes, frange, peau, diagBL, nbCornes: d.setCornes ? d.setCornes.size : -1, cacher: !!C.cacher_cornes };
  }
  /* LES OBJETS DU DOS SOUS LA COIFFE (08/12/2026, la garde et la poignee de l'epee du Iop traversaient l'arriere du crane du Chafer) : comme avec une
     cape, l'objet change de place ; Blender l'a calculee pour chaque coiffe (json, coiffes[cle].dos : une matrice 4 x 4 par objet, dans son repere propre,
     colonnes d'abord), elle s'applique par-dessus sa place du moment (celle d'une cape comprise). La cape retire ce deplacement avant de poser le sien,
     puis le redemande (dosRetirer, dosPoser). */
  function dosRetirer(G) { (G.userData.dosCoiffe || []).forEach(([o, p, q, s]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }); G.userData.dosCoiffe = null; }
  function dosPoser(G) {
    dosRetirer(G); const h = G.userData.coiffeSq; if (!h || !h.dos) return; const L = [];
    Object.keys(h.dos).forEach((nom) => { const o = G.getObjectByName(nom); if (!o || !Array.isArray(h.dos[nom]) || h.dos[nom].length !== 16) return;
      L.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
      const M = new T.Matrix4().compose(o.position, o.quaternion, o.scale).multiply(new T.Matrix4().fromArray(h.dos[nom])); M.decompose(o.position, o.quaternion, o.scale);
      if (surSaPartie() && window.DOS_ECART !== 1) { const q1 = L[L.length - 1], k = window.DOS_ECART || 0.5; o.position.lerpVectors(q1[1], o.position.clone(), k); o.quaternion.copy(q1[2].clone().slerp(o.quaternion.clone(), k)); } });   /* (23/12/2026 : le carquois du Cra sous le Bouftou colore partait trop loin du dos, il avait l'air decroche : la moitie de l'ecart suffit) */
    G.userData.dosCoiffe = L; G.userData.ressorts = null;   /* (les ressorts de la cape relisent la place des objets du dos) */
  }
  function retirer(G) {
    dosRetirer(G);
    const h = G.userData.coiffeSq; if (h) { if (h.objet.parent) h.objet.parent.remove(h.objet); G.userData.coiffeSq = null; }
    corpsDe(G).forEach((o) => { if (o.userData.posOrig) { o.geometry.attributes.position.array.set(o.userData.posOrig); o.geometry.attributes.position.needsUpdate = true; } if (o.userData.indexOrig && o.geometry.index) { o.geometry.index.array.set(o.userData.indexOrig); o.geometry.index.needsUpdate = true; } });
  }
  /* LAINE PLUS BLANCHE (12/12/2026, « la coiffe Bouftou, on peut rendre la laine plus blanche ? », Mathieu) : dans la texture de la coiffe, les tons
     beiges peu satures (la laine) glissent vers un blanc creme, l'ombre gardee ; les cornes bleues et les traits sombres ne bougent pas. Une fois par
     texture (elle sert a tous les persos). BLANCHIR[cle] : de 0 (rien) a 1 (blanc). */
  const BLANCHIR = window.BLANCHIR_COIFFES || (window.BLANCHIR_COIFFES = { bouftou: 0.38 });
  function blanchir(map, k) {
    const img = map.image; if (!img || !img.width || (map.userData && map.userData.blanchi === k)) return;
    const src = (map.userData && map.userData.imgOrig) || img; map.userData = map.userData || {}; map.userData.imgOrig = src;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
      if (r < b || sat > 0.45 || mx < 70) continue; /* (les cornes bleues, les couleurs franches et les traits sombres restent) */
      const l = 0.299 * r + 0.587 * g + 0.114 * b, w = Math.min(255, l * 1.12 + 38), f = k * Math.min(1, (mx - 70) / 50);
      d[i] = r + (w - r) * f; d[i + 1] = g + (w - g) * f; d[i + 2] = b + (w * 0.97 - b) * f; }
    x.putImageData(D, 0, 0); map.image = c; map.userData.blanchi = k; map.needsUpdate = true;
  }
  /* CASQUE DU CRAQUELEUR AU GRIS DE SA CAPE (13/12/2026, « le casque Craqueleur il est pas de la bonne couleur, tu peux changer la couleur fonce pour la mettre
     dans la meme couleur que le gris de la cape ? pour voir », Mathieu) : le bleu nuit de la texture (pixels sombres, sous TEINTE.seuil) passe dans le gris
     pierre de la cape Craqueleur (a_craqueleur #9C968E, clair d_craqueleur #BEB8AE), l'ombre et les fissures gardees ; les cristaux turquoise (clairs) ne
     bougent pas ; la calotte unie (#343F48) prend le gris. Une fois par texture. Par modele (le heaume de l'Osa homme, v2craqheaume, n'est pas touche). */
  const TEINTE = window.TEINTE_COIFFES || (window.TEINTE_COIFFES = { v2craqueleur: { gris: '#9c968e', clair: '#beb8ae', seuil: 85 }, v2porsalu: { peau: '#eea17f', de: '#e8cd9b', essai: true } });   /* (v2porsalu : 23/12/2026, « la coiffe du Dragon Cochon a pas la meme couleur rose que sa cape de panoplie », Mathieu : la peau creme passe au rose de la cape (matiere « rose » d'equipements-cochon), le foulard violet, les cornes, le groin et les yeux ne bougent pas ; essai : sur sa partie seulement) */
  function teinter(map, t) {
    const img = map.image; if (!img || !img.width || (map.userData && map.userData.teinte === t)) return;
    const src = (map.userData && map.userData.imgOrig) || img; map.userData = map.userData || {}; map.userData.imgOrig = src;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
    if (t.peau) { const p = new T.Color(t.peau), q = new T.Color(t.de), fr = p.r / q.r, fv = p.g / q.g, fb = p.b / q.b; for (let i = 0; i < d.length; i += 4) { const w = Math.max(0, Math.min(1, (d[i + 1] - d[i + 2] - 14) / 18)); if (!w) continue; d[i] *= 1 + (fr - 1) * w; d[i + 1] *= 1 + (fv - 1) * w; d[i + 2] *= 1 + (fb - 1) * w; } x.putImageData(D, 0, 0); map.image = c; map.userData.teinte = t; map.needsUpdate = true; return; }   /* (la peau : tout ce qui est creme) */
    const g = new T.Color(t.gris), cl = new T.Color(t.clair);
    for (let i = 0; i < d.length; i += 4) { const r = d[i], v = d[i + 1], b = d[i + 2], mx = Math.max(r, v, b);
      if (v - r > 45 && b - v < 12) continue;   /* (le turquoise des cristaux, ombres comprises) */
      if (mx >= t.seuil && !(b - v >= 10 && v < 120 && mx < 140)) continue;   /* (au-dessus du seuil, seuls les reflets bleu nuit passent au gris) */
      const f = 0.55 + 0.9 * Math.min(mx, 110) / t.seuil, h = Math.max(0, f - 1);   /* (f : 0,55 dans les fissures noires, 1 pour le bleu nuit courant, au-dela vers le clair) */
      const base = Math.min(f, 1); d[i] = 255 * (g.r * base + (cl.r - g.r) * h * 2.2); d[i + 1] = 255 * (g.g * base + (cl.g - g.g) * h * 2.2); d[i + 2] = 255 * (g.b * base + (cl.b - g.b) * h * 2.2); }
    x.putImageData(D, 0, 0); map.image = c; map.userData.teinte = t; map.needsUpdate = true;
  }
  async function porter(G, nomPerso, cle, R) {
    retirer(G); if (!cle) return null;
    const tr = await trouver(nomPerso, cle); if (!tr) return { absente: cle }; const { sc, d, src, C } = tr, teinte = TEINTE[tr.k] && (!TEINTE[tr.k].essai || surSaPartie()) ? TEINTE[tr.k] : null;
    const corps = corpsDe(G); if (!corps.length) return { absente: 'corps' };
    const o = corps[0], iT = o.skeleton.bones.findIndex((b) => /Head$/.test(b.name)); if (iT < 0) return { absente: 'os de la tete' };
    const vf = versFichier(o, d); R = R || R0;
    /* la coiffe, rigide sous l'os de la tete : ses points sont dans le repere du fichier (pose de liaison) */
    const objet = new T.Group(); objet.name = 'coiffe_sq'; objet.matrixAutoUpdate = false;
    objet.matrix.copy(o.skeleton.boneInverses[iT]).multiply(o.bindMatrix).multiply(vf.M.clone().invert());
    src.updateMatrixWorld(true); let morceaux = 0;
    src.traverse((m) => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
      const faits = mats.map((m0) => { const map = m0.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; if (BLANCHIR[cle]) blanchir(map, BLANCHIR[cle]); if (teinte) teinter(map, teinte); }
        const col = map ? new T.Color('#ffffff') : teinte ? new T.Color(teinte.gris) : (m0.color ? m0.color.clone().convertLinearToSRGB() : new T.Color('#ccc'));
        const mt = new T.MeshToonMaterial({ color: col, map, gradientMap: grad, side: T.DoubleSide, vertexColors: !!m.geometry.attributes.color && !map });
        if (m0.emissive && (m0.emissive.r + m0.emissive.g + m0.emissive.b) > 0.01) { mt.emissive = m0.emissive.clone(); mt.emissiveIntensity = m0.emissiveIntensity != null ? m0.emissiveIntensity : 1; }
        return matiereB(mt, R); });
      const k = new T.Mesh(m.geometry, Array.isArray(m.material) ? faits : faits[0]); k.name = 'coiffe_sq_' + m.name; k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); if (tr.adapte) k.matrix.premultiply(tr.adapte); k.castShadow = false; k.frustumCulled = false; k.raycast = () => {};
      objet.add(k); morceaux++; });
    o.skeleton.bones[iT].add(objet); objet.updateMatrixWorld(true);
    const ch = rentrer(G, d, C);
    G.userData.coiffeSq = { cle, objet, dos: C.dos || null }; dosPoser(G); return { cle, morceaux, cheveux: ch.cheveux, rentres: ch.bouges, cornes: ch.cornes, frange: ch.frange, diagBL: ch.diagBL, nbCornes: ch.nbCornes, cacher: ch.cacher, retrouves: vf.n + '/' + vf.vus, ajustement: C.ajustement, mesures: C.mesures };
  }
  /* de l'objet porte (« bouftou-coiffe~1 », « leg-bworker ») a la cle du fichier */
  function cleEquip(id) {
    if (!id || typeof obj !== 'function') return ''; const o0 = obj(id), o = o0 && (o0.base ? OBJETS[o0.base] : o0); if (!o || o.emp !== 'coiffe') return '';
    if (o.leg) return 'leg-' + o.leg; if (o.labo) return o.id; const P = PANOS[o.pano], p12 = P && typeof window.lookP12 === 'function' && window.lookP12(P.id, 'coiffe'); return p12 || (P && P.id) || '';   /* (lookP12 : les panoplies du palier 12 et leurs trois dessins, 29zzzzb, 23/12/2026) */   /* (o.labo : le viseur du drone, cle labo-viseur, 12/12/2026) */
  }
  /* (l'icone de la coiffe du Dragon Cochon prend le meme rose, sur sa partie : essai-commun.js pose la « -v2 », celle-ci la suit, 23/12/2026) */
  let iconeRose = false;
  function iconeRosePoser() { if (iconeRose || typeof OBJETS === 'undefined' || !surSaPartie()) return; Object.values(OBJETS).forEach((o) => { if (o.icone === 'obj-dragoncochon-coiffe-v2') { o.icone = 'obj-dragoncochon-coiffe-v3'; iconeRose = true; } }); }
  /* a chaque image : la coiffe portee suit l'equipement (S_.equip.coiffe) */
  function maj(G) {
    if (!G || typeof S_ === 'undefined' || !S_) return; iconeRosePoser(); const cle = (typeof window.apparatCoiffe === 'function' && window.apparatCoiffe()) || cleEquip(S_.equip && S_.equip.coiffe);   /* (l'apparat porte par-dessus la coiffe : on voit lui, la coiffe garde ses stats, 29zzzi, 18/12/2026) */
    if (G.userData.coiffeVoulue === cle) return; G.userData.coiffeVoulue = cle;
    porter(G, G.userData.nomSq, cle).then((r) => { G.userData.coiffeInfo = r; }).catch((e) => console.warn('coiffe', e));
  }
  return { charger, porter, retirer, maj, cleEquip, dosPoser, dosRetirer, trouver };   /* (trouver : le prechargement a l'accueil, 29zzw, 16/12/2026) */
})();
