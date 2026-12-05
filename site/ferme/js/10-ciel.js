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
    const ciel = new T.Color('#cfe9f3'), R = new T.Vector3(), U = new T.Vector3(), F = new T.Vector3(), P = new T.Vector3();
    sc.traverse((o) => {
      const r = ILES_LOIN[o.name]; if (!o.isMesh || !r) return;
      const src = o.geometry, ix = src.index.array, pa = src.attributes.position.array, ca = src.attributes.color.array, n = ix.length;
      const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3); /* (sommets separes : une normale par face, le rendu plat des iles du jeu) */
      for (let k = 0; k < n; k++) { const v = ix[k]; pos[k * 3] = pa[v * 3]; pos[k * 3 + 1] = pa[v * 3 + 1]; pos[k * 3 + 2] = pa[v * 3 + 2]; col[k * 3] = ca[v * 4]; col[k * 3 + 1] = ca[v * 4 + 1]; col[k * 3 + 2] = ca[v * 4 + 2]; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.computeVertexNormals(); g.computeBoundingBox(); src.dispose();
      const bb = g.boundingBox, uni = { uBrume: { value: r.brume }, uCiel: { value: ciel }, uBas: { value: bb.min.y } };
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
const OISEAUX = [[0.25, 0.18, 0.0], [0.29, 0.2, 1.3], [0.27, 0.23, 2.1], [0.62, 0.12, 3.4]];
const TEINTE = { haut: ['#3f9fe0', '#86c9ef', '#cfe9f3', '#fbe6c4', '#f6cfa6'], soleil: 'rgba(255,248,220,', nuage: '#fffaf2', ombre: '#e9d6c8', ile: 'rgba(120,165,190,', oiseau: 'rgba(40,60,80,0.45)' };
function dessinerCiel(s) {
  const w = innerWidth, h = innerHeight, d = TEINTE;
  if (cielCanvas.width !== w || cielCanvas.height !== h) { cielCanvas.width = w; cielCanvas.height = h; }
  if (!LOIN.charge && !(LOIN.essais >= 3) && LIEUX_CIEL.has(lieu)) chargerIlesLoin(); /* (les iles au loin, chargees une fois la ferme prete) */
  if (typeof GRAPH !== 'undefined' && GRAPH.decor === false) { /* (01/12/2026, reglages graphiques : sans les animations du decor, ce grand dessin plein ecran n'est refait que si quelque chose change, la taille, le lieu, les couleurs du ciel) */
    const sig = [w, h, lieu, typeof casinoDedans !== 'undefined' && casinoDedans, d.haut.join(), d.soleil, d.nuage, d.ombre].join('|'); if (dessinerCiel.sig === sig) return; dessinerCiel.sig = sig; s = 0; }
  else dessinerCiel.sig = null;
  if ((lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans) || lieu === 'cabane') { /* (la cabane du pecheur aussi, 11/11/2026 : « mets pas le ciel en fond, mais fond noir comme au casino », Mathieu) */ /* (08/11/2026, « l'interieur, mets pas le ciel en arriere-plan, c'est pas une piece qui vole, on est dans le batiment », Mathieu) : l'ombre chaude du palais */
    const gp = cx2.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75); gp.addColorStop(0, '#3a1a1c'); gp.addColorStop(0.6, '#1e0c0f'); gp.addColorStop(1, '#0c0507'); cx2.fillStyle = gp; cx2.fillRect(0, 0, w, h); return; }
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
