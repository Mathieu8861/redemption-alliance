'use strict';
/* ---------- le ciel peint : degrade, lueur du soleil, iles lointaines dans la brume, mer de nuages, oiseaux ---------- */
const cielCanvas = document.getElementById('ciel'), cx2 = cielCanvas.getContext('2d');
let gC = 11; const aC = () => { gC = (gC * 16807) % 2147483647; return (gC - 1) / 2147483646; };
const banc = (y, n, rmin, rmax) => Array.from({ length: n }, (_, k) => ({ x: -0.1 + 1.2 * (k + aC() * 0.8) / n, y: y + (aC() - 0.5) * 0.05, r: rmin + aC() * (rmax - rmin), p: aC() * 6.28 }));
const BANCS = [banc(0.6, 22, 0.025, 0.05), banc(0.83, 18, 0.05, 0.1), banc(0.94, 16, 0.07, 0.12)];
/* LES VRAIES ILES AU LOIN (05/12/2026, « voir les autres iles dans le fond de la ferme au lieu de faux blocs bizarres ; fais ce qui coute le moins cher », Mathieu) :
   l'Arene, l'ile des boss et le Casino a la place des iles peintes (le laboratoire du Docteur Wabbenstein n'y est pas : « elle est au sol, pas dans les airs »).
   D'abord des photos posees sur le ciel peint ; puis le soir meme, « il faudrait que les iles dans le fond, lorsqu'on fait pivoter la camera, ce soit aussi
   fluide que la ferme, et neglige pas de deplacer les iles aussi en fonction de si on place la cam vers le haut / le bas » : de VRAIES iles 3D, allegees.
   Chaque ile du jeu fondue en un seul maillage a ses couleurs et simplifiee a 20 000 triangles (au lieu de 210 000 a 800 000 ; outils/iles_loin.py fabrique
   assets/modeles/jeu/iles-loin.glb), dessinee en toon comme le jeu, dans un voile de brume, le dessous qui s'efface. Version 1 choisie sur planche et video :
   elles sont posees en cercle autour de la ferme (ILES_LOIN.theta, en degres) ; la camera tourne et s'incline, elles suivent exactement, comme la ferme.
   A chaque image, chacune est placee loin derriere tout (LOIN.profondeur), a une taille fixe a l'ecran (w, part de la largeur, quel que soit le zoom) : le
   cercle est vu comme la ferme (une ellipse qui s'ouvre quand la camera monte), celles de devant ne se montrent que vue du dessus, l'ile ou l'on est jamais.
   Cout mesure au banc : 3 dessins et 60 000 triangles de plus par image (+2,6 %), aucun ecart d'images par seconde, 4,6 Mo de memoire (7 avec les photos).
   Chargees une fois la ferme prete ; ni ombre, ni lot, ni clic. */
const ILES_LOIN = { arene: { theta: 165, brume: 0.22, w: 0.15 }, ile: { theta: 285, brume: 0.3, w: 0.12 }, casino: { theta: 45, brume: 0.4, w: 0.1 } };
const LOIN = { charge: null, iles: [], A: 0.84, yH: -0.05, Bmax: 0.8, profondeur: 330 };
const LIEUX_CIEL = new Set(['ferme', 'arene', 'ile', 'casino']); /* (les lieux ou le ciel peint se voit derriere) */
function chargerIlesLoin() {
  if (LOIN.charge) return; LOIN.charge = chargerGlb('assets/modeles/jeu/iles-loin.glb?v=' + (VERSIONS_FICHIERS['iles-loin.glb'] || VERSION_MODELES)).then((sc) => {
    const ciel = new T.Color(CIEL_ETOILE.actif ? CIEL_ETOILE.brume : '#cfe9f3'), R = new T.Vector3(), U = new T.Vector3(), F = new T.Vector3(), P = new T.Vector3(); LOIN.ciel = ciel; /* (la brume des iles prend la couleur du ciel choisi) */
    sc.traverse((o) => {
      const r = ILES_LOIN[o.name]; if (!o.isMesh || !r) return;
      const src = o.geometry, ix = src.index.array, pa = src.attributes.position.array, ca = src.attributes.color.array, n = ix.length;
      const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3); /* (sommets separes : une normale par face, le rendu plat des iles du jeu) */
      for (let k = 0; k < n; k++) { const v = ix[k]; pos[k * 3] = pa[v * 3]; pos[k * 3 + 1] = pa[v * 3 + 1]; pos[k * 3 + 2] = pa[v * 3 + 2]; col[k * 3] = ca[v * 4]; col[k * 3 + 1] = ca[v * 4 + 1]; col[k * 3 + 2] = ca[v * 4 + 2]; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.computeVertexNormals(); g.computeBoundingBox(); src.dispose();
      const bb = g.boundingBox, uni = { uBrume: { value: r.brume * (CIEL_ETOILE.actif ? CIEL_ETOILE.brumeK : 1) }, uCiel: { value: ciel }, uBas: { value: bb.min.y } }; (LOIN.brumes = LOIN.brumes || []).push([uni.uBrume, r.brume]);
      const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, transparent: true });
      m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, uni); /* (la brume du lointain, et le dessous qui s'efface dans les nuages) */
        sh.vertexShader = 'varying float vLocY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocY = position.y;');
        sh.fragmentShader = 'uniform float uBrume; uniform vec3 uCiel; uniform float uBas; varying float vLocY;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uCiel, uBrume);\ngl_FragColor.a *= smoothstep(uBas, uBas + 9.0, vLocY);'); };
      m.customProgramCacheKey = () => 'ile-loin';
      const mesh = new T.Mesh(g, m), larg = bb.max.x - bb.min.x, th = r.theta * Math.PI / 180, dx = Math.cos(th), dz = Math.sin(th);
      mesh.name = 'ile-loin-' + o.name; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.sansLot = true; mesh.castShadow = mesh.receiveShadow = false;
      mesh.onBeforeRender = (ren, scn, cam) => { /* (placee a chaque image, pour la camera qui dessine : rien dans les autres rendus, portraits, ombres) */
        const M = mesh.matrixWorld; let vis = 0;
        if (cam === camera && LIEUX_CIEL.has(lieu) && lieu !== o.name && !(lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans)) {
          cam.matrixWorld.extractBasis(R, U, F); F.negate(); /* (F : la ou regarde la camera) */
          const halfW = (cam.right - cam.left) / 2, halfH = (cam.top - cam.bottom) / 2, e = elevActuelle(), fh = Math.hypot(F.x, F.z) || 1, dF = (dx * F.x + dz * F.z) / fh; /* (dF : 1 = juste derriere la ferme, -1 = devant) */
          const haut = Math.min(1, Math.max(0, (e - 0.95) / 0.55)); vis = Math.min(1, Math.max(0, (dF + 0.12 + 1.15 * haut) / 0.3)); /* (celles de devant : seulement vues du dessus) */
          if (vis > 0) { const sx = LOIN.A * (dx * R.x + dz * R.z), sy = LOIN.yH * Math.cos(e) + Math.min(LOIN.Bmax, LOIN.A * (halfW / halfH) * Math.sin(e)) * dF, k = r.w * 2 * halfW / larg;
            P.copy(cam.position).addScaledVector(F, LOIN.profondeur).addScaledVector(R, sx * halfW).addScaledVector(U, sy * halfH); M.makeScale(k, k, k); M.setPosition(P); }
        }
        if (vis <= 0) M.makeScale(1e-6, 1e-6, 1e-6); m.opacity = vis;
      };
      scene.add(mesh); LOIN.iles.push(mesh);
    });
  }).catch(() => { LOIN.essais = (LOIN.essais || 0) + 1; LOIN.charge = null; }); /* (rate : le ciel reste vide, on reessaie a l'image suivante, trois fois au plus) */
}
/* LE CIEL ETOILE, A L'ESSAI (09/12/2026, une capture d'un temple dans les nuages, « essaie de faire un test pour rendre notre ciel un peu plus comme ca autour de
   l'ile pour voir », Mathieu). Un ciel bleu nuit peint, toujours sur la toile du fond (aucun objet 3D en plus) :
     - le fond : un degrade bleu vif en haut a gauche, bleu canard puis bleu profond vers le bas a droite, et la lueur de la source de lumiere ;
     - des etoiles qui scintillent, plus nombreuses en haut, et quelques etoiles a quatre branches ;
     - des nuages en volutes (corps bleu canard, ombre en bas a droite, bord eclaire en haut a gauche), une mer de nuages tout en bas ;
     - des rayons de lumiere en biais depuis le haut a gauche, qui respirent lentement ;
     - des groupes de rochers qui flottent et se balancent.
   Le ciel tourne avec la camera, a la vitesse des iles au loin (un tour de camera = 2,6 largeurs d'ecran), et monte quand la camera se penche : vu du dessus,
   on voit la mer de nuages. Les nuages derivent doucement. Nuages et rayons sont peints une fois (a la taille de l'ecran), le reste est pose a chaque image.
   Les nuages 3D du bord de l'ile et la brume des iles au loin prennent sa teinte. Pour l'instant seulement par l'adresse : ?ciel=etoile (garde ensuite),
   ?ciel=jour pour revenir. */
const CIEL_ETOILE = { actif: (() => { let q = null; try { q = new URLSearchParams(location.search).get('ciel'); if (q) localStorage.setItem('ferme-ciel', q); else q = localStorage.getItem('ferme-ciel'); } catch (e) { /* rien */ } return q === 'etoile'; })(),
  brume: '#3f7fa3', nuage3d: '#8fbfce', brumeK: 1.6, tour: 2.6, haut: 1.38, ech: 0.3, w: 0, h: 0 };
const CE_COUL = { fond: ['#4f93d6', '#2c6f9c', '#1d5470', '#143a4c'], lueur: 'rgba(185,228,255,', ombre: [20, 56, 72], corps: [36, 96, 110], bord: [84, 156, 166], eclat: [168, 220, 214],
  rayon: [205, 238, 255], etoile: '#ffffff', voile: [47, 110, 150], brumeBas: 'rgba(110,190,205,' };
function aleaCiel(g) { let x = g; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
function preparerCielEtoile(w, h) {
  const C = CIEL_ETOILE, W = Math.round(w * C.tour), H = Math.round(h * C.haut), k = C.ech; C.w = w; C.h = h; C.W = W; C.H = H;
  /* 1. les nuages, sur une bande qui fait le tour (ses bords se raccordent), a 30 % de la taille de l'ecran. Un bruit de nuages (des octaves de bruit
     qui se raccordent en largeur, un peu tordues), decoupe selon la hauteur (voiles fins et etires en haut, grands nuages au milieu, mer de nuages en bas),
     puis eclaire depuis le haut a gauche : la ou la lumiere arrive sans traverser de nuage, le bord s'eclaire ; au coeur et en bas a droite, il fonce */
  const neb = C.neb || document.createElement('canvas'); neb.width = Math.round(W * k); neb.height = Math.round(H * k); C.neb = neb;
  const n = neb.getContext('2d'), a = aleaCiel(97), bw = neb.width, bh = neb.height, P0 = 7, val = new Float32Array(256), perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) { val[i] = a(); perm[i] = i; } for (let i = 255; i > 0; i--) { const j = Math.floor(a() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  const hs = (ix, iy) => val[perm[(perm[ix & 255] + iy) & 255]];
  const bruit = (x, y, per) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), x0 = ((ix % per) + per) % per, x1 = (x0 + 1) % per;
    const a0 = hs(x0, iy), b0 = hs(x1, iy), a1 = hs(x0, iy + 1), b1 = hs(x1, iy + 1); return a0 + (b0 - a0) * u + (a1 - a0) * v + (a0 - b0 - a1 + b1) * u * v; };
  const fbm = (x, y, oct) => { let s = 0, am = 0.5, f = 1, t = 0; for (let o = 0; o < oct; o++) { s += am * bruit(x * f, y * f + o * 7.3, P0 * f); t += am; am *= 0.5; f *= 2; } return s / t; };
  const D = new Float32Array(bw * bh), sl = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < bh; j++) { const v = j / bh, etire = 1 + 1.6 * (1 - sl(0.2, 0.45, v)), seuil = 0.59 - 0.14 * sl(0.22, 0.42, v) + 0.04 * sl(0.6, 0.7, v) - 0.24 * sl(0.72, 0.95, v);
    for (let i = 0; i < bw; i++) { const x = i / bw * P0, y = j / bw * P0 * etire, qx = fbm(x + 3.1, y + 1.7, 3), qy = fbm(x + 8.4, y + 5.2, 3);
      D[j * bw + i] = sl(seuil, seuil + 0.11, fbm(x + 1.1 * (qx - 0.5), y + 0.8 * (qy - 0.5), 5)); } }
  const img = n.createImageData(bw, bh), px = img.data, L = Math.max(2, Math.round(bh * 0.012)), c0 = CE_COUL.ombre, c1 = CE_COUL.corps, c2 = CE_COUL.bord, c3 = CE_COUL.eclat;
  const lu = (i, j) => (j < 0 ? 0 : D[j * bw + ((i % bw) + bw) % bw]);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const d = D[j * bw + i]; if (d < 0.004) continue;
    const occ = (lu(i - L, j - L) + lu(i - 2 * L, j - 2 * L) * 0.8 + lu(i - 4 * L, j - 4 * L) * 0.6) / 2.4, li = 1 - occ, so = (lu(i + 2 * L, j + 2 * L) + lu(i + 4 * L, j + 4 * L)) / 2; /* (li : la lumiere qui arrive ; so : du nuage en bas a droite, le dessous) */
    const t = li * 0.85 + (1 - so) * 0.15, e = sl(0.72, 0.98, li) * sl(0.5, 0.9, d), o = (1 - t) * (1 - t), q = (j * bw + i) * 4;
    for (let c = 0; c < 3; c++) px[q + c] = (c0[c] * o + c1[c] * (1 - o)) * (1 - t * 0.9) + c2[c] * t * 0.9 + (c3[c] - c2[c]) * e * 0.8;
    px[q + 3] = 255 * d * (0.88 + 0.1 * t); }
  n.putImageData(img, 0, 0);
  if ('filter' in n) { const tmp = document.createElement('canvas'); tmp.width = bw; tmp.height = bh; const tc = tmp.getContext('2d'); tc.drawImage(neb, 0, 0); n.clearRect(0, 0, bw, bh); n.filter = 'blur(1px)'; n.drawImage(tmp, 0, 0); n.filter = 'none'; } /* (un rien de flou : la touche peinte) */
  /* 2. les etoiles (posees a chaque image, nettes) */
  const nb = Math.round(W * H / (1920 * 1080) * 260); C.etoiles = [];
  for (let i = 0; i < nb; i++) { const v = Math.pow(a(), 1.7) * 0.8, gros = a() < 0.05; C.etoiles.push({ u: a(), v, r: gros ? 1.5 + a() * 0.8 : 0.6 + a() * 0.9, al: 0.45 + a() * 0.55, f: 0.6 + a() * 2.2, p: a() * 6.28, croix: gros && a() < 0.6 }); }
  /* 3. les rayons de lumiere, en deux jeux qui se relaient, a 35 % de la taille de l'ecran */
  const kr = 0.35; C.rayons = [0, 1].map((j) => { const c = document.createElement('canvas'); c.width = Math.round(w * kr); c.height = Math.round(h * kr); const r = c.getContext('2d'), b = aleaCiel(31 + j * 17), cw = c.width, ch = c.height;
    if ('filter' in r) r.filter = 'blur(' + Math.max(2, Math.round(ch * 0.012)) + 'px)'; r.globalCompositeOperation = 'lighter';
    const ox = -cw * 0.08, oy = -ch * 0.35, L = Math.hypot(cw, ch) * 1.25;
    for (let i = 0; i < 7; i++) { const an = (0.4 + (i + b() * 0.8) / 7 * 0.66), lg = 0.014 + b() * 0.034, al = 0.05 + b() * 0.09;
      const g = r.createLinearGradient(ox, oy, ox + Math.cos(an) * L, oy + Math.sin(an) * L); const c3 = CE_COUL.rayon.join(',');
      g.addColorStop(0, 'rgba(' + c3 + ',' + al + ')'); g.addColorStop(0.45, 'rgba(' + c3 + ',' + (al * 0.7).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c3 + ',0)'); r.fillStyle = g;
      r.beginPath(); r.moveTo(ox, oy); r.lineTo(ox + Math.cos(an - lg) * L, oy + Math.sin(an - lg) * L); r.lineTo(ox + Math.cos(an + lg) * L, oy + Math.sin(an + lg) * L); r.closePath(); r.fill(); }
    return c; });
  /* 4. les rochers qui flottent : des pierres taillees en facettes, eclairees depuis le haut a gauche (creme au soleil, bleu-gris a l'ombre), un trait sombre
     comme les contours du jeu ; les petits, plus loin, se perdent dans la brume */
  const roc = (r, gr) => { const c = document.createElement('canvas'), m = Math.ceil(r * 3); c.width = c.height = m; const q = c.getContext('2d'), b = aleaCiel(gr), o = m / 2, P = [], nbP = 6 + Math.floor(b() * 3);
    for (let i = 0; i < nbP; i++) { const t = (i + b() * 0.5) / nbP * Math.PI * 2; P.push([o + Math.cos(t) * r * (0.8 + b() * 0.35), o + Math.sin(t) * r * (Math.sin(t) > 0 ? 0.95 : 0.7) * (0.8 + b() * 0.3)]); }
    const S = [o - r * 0.18, o - r * 0.22], tons = ['#6f8894', '#a8b1a6', '#d8cdb0', '#f0e6c8'], lx = -0.62, ly = -0.78;
    q.lineJoin = 'round'; q.beginPath(); P.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.lineWidth = Math.max(1.5, r * 0.14); q.strokeStyle = 'rgba(34,52,64,0.7)'; q.stroke();
    P.forEach((p, i) => { const p2 = P[(i + 1) % nbP], mx = (p[0] + p2[0]) / 2 - o, my = (p[1] + p2[1]) / 2 - o, l = Math.hypot(mx, my) || 1, s = (mx * lx + my * ly) / l;
      q.beginPath(); q.moveTo(S[0], S[1]); q.lineTo(p[0], p[1]); q.lineTo(p2[0], p2[1]); q.closePath(); q.fillStyle = tons[s > 0.45 ? 3 : s > -0.1 ? 2 : s > -0.6 ? 1 : 0]; q.fill(); q.strokeStyle = q.fillStyle; q.lineWidth = 0.8; q.stroke(); });
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(' + CE_COUL.voile.join(',') + ',' + Math.max(0.03, 0.26 - r / 45).toFixed(2) + ')'; q.fillRect(0, 0, m, m);
    return c; };
  const ab = aleaCiel(53); C.rocs = [];
  for (let gI = 0; gI < 13; gI++) { const u0 = (gI + ab() * 0.6) / 13, v0 = 0.22 + ab() * 0.55, nbR = 3 + Math.floor(ab() * 5), taille = h * (0.012 + ab() * 0.026);
    for (let i = 0; i < nbR; i++) { const r = taille * (i ? 0.25 + ab() * 0.5 : 1); C.rocs.push({ u: u0 + (ab() - 0.5) * 0.03, v: v0 + (ab() - 0.5) * 0.08, img: roc(r, 200 + gI * 10 + i), p: ab() * 6.28 }); } }
}
function poserBande(img, k, ox, oy, w, h, W) { /* une bande qui fait le tour, posee de ox a ox + w (elle se raccorde a elle-meme) */
  let x = ((ox % W) + W) % W, dx = 0; while (dx < w - 0.5) { const part = Math.min(W - x, w - dx); cx2.drawImage(img, x * k, oy * k, part * k, h * k, dx, 0, part, h); dx += part; x = 0; } }
function dessinerCielEtoile(s, w, h) {
  const C = CIEL_ETOILE, c = CE_COUL;
  if (!C.neb) preparerCielEtoile(w, h); /* (une fenetre qu'on redimensionne : le ciel n'est repeint (0,1 s) qu'une fois sa taille arretee depuis un quart de seconde) */
  else if (C.w !== w || C.h !== h) { const cle = w + 'x' + h, t = performance.now(); if (C.voulu !== cle) { C.voulu = cle; C.vouluT = t; } else if (t - C.vouluT > 250) preparerCielEtoile(w, h); }
  const W = C.W, e = elevActuelle(), monte = Math.min(1, Math.max(0, (e - ELEV_MIN) / (ELEV_MAX - ELEV_MIN))), oy = monte * (C.H - h), ox = angleCam / (Math.PI * 2) * W;
  const g = cx2.createLinearGradient(0, 0, w * 0.55, h * 1.15); c.fond.forEach((x, i) => g.addColorStop(i / (c.fond.length - 1), x)); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
  const gl = cx2.createRadialGradient(w * 0.08, -h * 0.1, 0, w * 0.08, -h * 0.1, h * 0.95); gl.addColorStop(0, c.lueur + '0.55)'); gl.addColorStop(0.4, c.lueur + '0.18)'); gl.addColorStop(1, c.lueur + '0)'); cx2.fillStyle = gl; cx2.fillRect(0, 0, w, h);
  const gb = cx2.createRadialGradient(w * 0.5, h * 1.1, 0, w * 0.5, h * 1.1, h * 0.85); gb.addColorStop(0, c.brumeBas + '0.3)'); gb.addColorStop(1, c.brumeBas + '0)'); cx2.fillStyle = gb; cx2.fillRect(0, 0, w, h); /* (une brume claire sous l'ile, la profondeur) */
  cx2.fillStyle = c.etoile; /* les etoiles, sous les nuages */
  C.etoiles.forEach((t) => { const X = ((t.u * W - ox) % W + W) % W, Y = t.v * C.H - oy; if (X > w + 4 || Y < -4 || Y > h + 4) return;
    const al = t.al * (0.6 + 0.4 * Math.sin(s * t.f + t.p)); cx2.globalAlpha = al; cx2.beginPath(); cx2.arc(X, Y, t.r, 0, Math.PI * 2); cx2.fill();
    if (t.croix) { const L = t.r * 4.5 * (0.8 + 0.2 * Math.sin(s * t.f * 0.7 + t.p)); cx2.globalAlpha = al * 0.7; cx2.fillRect(X - L, Y - 0.5, 2 * L, 1); cx2.fillRect(X - 0.5, Y - L, 1, 2 * L); } });
  cx2.globalAlpha = 1; poserBande(C.neb, C.ech, ox + s * 1.5, oy, w, h, W); /* (les nuages derivent d'un pixel et demi par seconde) */
  const rs = 0.5 + 0.5 * Math.sin(s * 0.22); cx2.globalCompositeOperation = 'lighter'; /* les rayons, qui se relaient */
  cx2.globalAlpha = 0.55 + 0.45 * rs; cx2.drawImage(C.rayons[0], 0, 0, w, h); cx2.globalAlpha = 0.55 + 0.45 * (1 - rs); cx2.drawImage(C.rayons[1], 0, 0, w, h);
  cx2.globalCompositeOperation = 'source-over'; cx2.globalAlpha = 1;
  const Wr = W * 1.25; /* les rochers, un peu plus pres : ils glissent un peu plus vite */
  C.rocs.forEach((r) => { const X = ((r.u * Wr - ox * 1.25) % Wr + Wr) % Wr, Y = r.v * C.H * 1.0 - oy * 1.25 + Math.sin(s * 0.45 + r.p) * h * 0.005, m = r.img.width; if (X > w + m || Y < -m || Y > h + m) return; cx2.drawImage(r.img, X - m / 2, Y - m / 2); });
}
function teindreNuagesCiel() { /* les nuages 3D du bord de l'ile et la brume des iles au loin, a la teinte du ciel choisi */
  const C = CIEL_ETOILE, cle = C.actif ? 'etoile' : 'jour'; if (typeof nuages === 'undefined' || (teindreNuagesCiel.n === nuages && teindreNuagesCiel.cle === cle)) return;
  teindreNuagesCiel.n = nuages; teindreNuagesCiel.cle = cle;
  nuages.forEach((g) => g.traverse((o) => { if (o.isMesh && o.material && o.material.color) o.material.color.set(C.actif ? C.nuage3d : '#ffffff'); }));
  if (LOIN.ciel) LOIN.ciel.set(C.actif ? C.brume : '#cfe9f3'); (LOIN.brumes || []).forEach(([u, b]) => { u.value = b * (C.actif ? C.brumeK : 1); });
}
const OISEAUX = [[0.25, 0.18, 0.0], [0.29, 0.2, 1.3], [0.27, 0.23, 2.1], [0.62, 0.12, 3.4]];
const TEINTE = { haut: ['#3f9fe0', '#86c9ef', '#cfe9f3', '#fbe6c4', '#f6cfa6'], soleil: 'rgba(255,248,220,', nuage: '#fffaf2', ombre: '#e9d6c8', ile: 'rgba(120,165,190,', oiseau: 'rgba(40,60,80,0.45)' };
function dessinerCiel(s) {
  const w = innerWidth, h = innerHeight, d = TEINTE;
  if (cielCanvas.width !== w || cielCanvas.height !== h) { cielCanvas.width = w; cielCanvas.height = h; }
  if (!LOIN.charge && !(LOIN.essais >= 3) && LIEUX_CIEL.has(lieu)) chargerIlesLoin(); /* (les iles au loin, chargees une fois la ferme prete) */
  if (typeof GRAPH !== 'undefined' && GRAPH.decor === false) { /* (01/12/2026, reglages graphiques : sans les animations du decor, ce grand dessin plein ecran n'est refait que si quelque chose change, la taille, le lieu, les couleurs du ciel) */
    const sig = [w, h, lieu, typeof casinoDedans !== 'undefined' && casinoDedans, d.haut.join(), d.soleil, d.nuage, d.ombre, CIEL_ETOILE.actif ? Math.round(angleCam * 40) + ',' + Math.round(elevActuelle() * 40) : ''].join('|'); if (dessinerCiel.sig === sig) return; dessinerCiel.sig = sig; s = 0; }
  else dessinerCiel.sig = null;
  teindreNuagesCiel();
  if ((lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans) || lieu === 'cabane') { /* (la cabane du pecheur aussi, 11/11/2026 : « mets pas le ciel en fond, mais fond noir comme au casino », Mathieu) */ /* (08/11/2026, « l'interieur, mets pas le ciel en arriere-plan, c'est pas une piece qui vole, on est dans le batiment », Mathieu) : l'ombre chaude du palais */
    const gp = cx2.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75); gp.addColorStop(0, '#3a1a1c'); gp.addColorStop(0.6, '#1e0c0f'); gp.addColorStop(1, '#0c0507'); cx2.fillStyle = gp; cx2.fillRect(0, 0, w, h); return; }
  if (CIEL_ETOILE.actif) { dessinerCielEtoile(s, w, h); return; }
  const g = cx2.createLinearGradient(0, 0, 0, h); d.haut.forEach((c, k) => g.addColorStop(k / (d.haut.length - 1), c)); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
  const sx = 0.2 * w, sy = 0.13 * h, sr = 0.5 * h; const gs = cx2.createRadialGradient(sx, sy, 0, sx, sy, sr);
  gs.addColorStop(0, d.soleil + '0.9)'); gs.addColorStop(0.25, d.soleil + '0.35)'); gs.addColorStop(1, d.soleil + '0)'); cx2.fillStyle = gs; cx2.fillRect(0, 0, w, h);
  const dec = Math.sin(s * 2 * Math.PI / 6) * 0.004 * w;
  BANCS.forEach((b, k) => {
    cx2.globalAlpha = k === 0 ? 0.7 : 1; cx2.fillStyle = d.ombre;
    b.forEach((c) => { cx2.beginPath(); cx2.arc(c.x * w + dec * (k + 1), c.y * h + c.r * w * 0.28, c.r * w, 0, Math.PI * 2); cx2.fill(); });
    cx2.fillStyle = d.nuage;
    b.forEach((c) => { cx2.beginPath(); cx2.arc(c.x * w + dec * (k + 1), c.y * h + Math.sin(s * 2 * Math.PI / 6 + c.p) * 2, c.r * w * 0.94, 0, Math.PI * 2); cx2.fill(); });
    cx2.globalAlpha = 1;
  });
  cx2.strokeStyle = d.oiseau; cx2.lineWidth = 2; cx2.lineCap = 'round';
  OISEAUX.forEach(([x, y, p]) => {
    const X = (x + 0.03 * Math.sin(s * 2 * Math.PI / 6 + p)) * w, Y = (y + 0.01 * Math.cos(s * 2 * Math.PI / 3 + p)) * h, e = 7 + 3 * Math.sin(s * 2 * Math.PI * 4 / 3 + p);
    cx2.beginPath(); cx2.moveTo(X - 9, Y - e * 0.6); cx2.quadraticCurveTo(X - 4, Y - 2, X, Y); cx2.quadraticCurveTo(X + 4, Y - 2, X + 9, Y - e * 0.6); cx2.stroke();
  });
}
let graine = 11; const alea = () => { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; };
const cx = (i) => (i - (COLS - 1) / 2) * S, cz = (j) => (j - (ROWS - 1) / 2) * S;
const TERRE = { libre: '#8fd45c', labour: '#6e4226', sec: '#b0844f', mouille: '#4b2f1b', enclos: '#7ccb52' };
function vider(g) { while (g.children.length) g.remove(g.children[0]); }

/* position monde d'une case : l'ile ronde est une seule grille, toute plate */
function posCase(p) { return { x: cx(p.i), y: 0, z: cz(p.j) }; }
/* les cases rangees par (i, j) : les recherches par position (sous le perso, sous chaque monstre, a chaque image) ne parcourent plus toutes les cases.
   L'index se refait tout seul quand la liste change (achat d'un terrain, partie rechargee) */
let idxCases = null, idxListe = null, idxN = -1;
function invaliderIndex() { idxCases = null; }
function caseAt(i, j) {
  if (!S_) return undefined;
  if (!idxCases || idxListe !== S_.cases || idxN !== S_.cases.length) { idxCases = new Map(); S_.cases.forEach((c) => idxCases.set(c.i + '_' + c.j, c)); idxListe = S_.cases; idxN = S_.cases.length; }
  return idxCases.get(i + '_' + j);
}
function socle(ox, oz, cols, rows, fantome, marge) {
  const g = new T.Group(); const w = cols * S + 2 * (marge || 0), d = rows * S + 2 * (marge || 0);
  const terre = fantome ? mat('#b9c8d6', { transparent: true, opacity: 0.32 }) : mat('#8a5634');
  const roche = fantome ? mat('#c6d3de', { transparent: true, opacity: 0.25 }) : mat('#8e8a85');
  const corps = maille(new T.BoxGeometry(w + 0.12, 1.3, d + 0.12), terre); corps.position.y = -0.95; g.add(corps);
  const bande = maille(new T.BoxGeometry(w + 0.2, 0.18, d + 0.2), fantome ? mat('#d5e0ea', { transparent: true, opacity: 0.35 }) : mat('#5f9b3a')); bande.position.y = -0.36; g.add(bande);
  for (let k = 0; k < Math.round(cols * rows / (fantome ? 5 : 3)); k++) {
    const r = 0.8 + alea() * 1.3; const b = maille(new T.DodecahedronGeometry(r, 0), roche);
    const fx = (alea() - 0.5) * (w - 1.5), fz = (alea() - 0.5) * (d - 1.5); const prof = 1 - Math.max(Math.abs(fx) / (w / 2), Math.abs(fz) / (d / 2));
    b.position.set(fx, -1.7 - prof * 2.6 - alea() * 0.6, fz); b.rotation.set(alea() * 3, alea() * 3, alea() * 3); g.add(b);
  }
  g.position.set(ox, 0, oz); scene.add(g); return g;
}
/* un modele pose sur une ou plusieurs cases, cliquable comme ces cases */
function batiment(nom, x, y, z, cellule, ry) { const g = marquer(cloner(nom), cellule); poser(g, x, y, z, ry); return g; }
