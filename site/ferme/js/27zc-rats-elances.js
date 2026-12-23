'use strict';
/* LES DEUX BOSS ELANCES DES SOUS-SOLS (23/12/2026) : le Scieur (clan blanc) et l'Assassin (clan noir). « Oui, les deux boss », puis « faut extremement bien gerer les
   mouvements / animations et les sorts. reduit un peu la taille des boss » et « fais en sorte que les coups d'epee puissent etre differents, coup droit, de gauche a droite »
   (Mathieu). Modeles et gestes faits a la main dans Blender (blender/rat-elance.py, rat-assassin.py, puis rat-anime.py : gestes-scieur.py, gestes-assassin.py).
   Charge seulement sur le compte de Mathieu (P12_LA), joue seulement dans l'Arene dev. Ce que ce fichier ajoute au moteur des rats (27z-rats-p12.js) :
   - leur rendu : la lumiere en quatre marches et le trait d'encre du rendu Blender ;
   - l'instant exact de chaque impact, ecrit par le script des gestes : les degats tombent quand la lame arrive, jamais avant ni apres ;
   - la trainee des lames, et des sorts en plusieurs temps (etapes : [S1, S2, ...]) */
if (P12_LA) {
const VERSION_EL = '20261223a';
/* fichier, hauteur en jeu, hauteur du modele des pieds aux oreilles, vitesses des pas (mesurees par rat-anime.py), instants d'impact, lames (os, pied, pointe : reperes du modele), vif : la vitesse de ses coups ordinaires */
const ELANCES = {
  scieur: { n: 'scieur', h: 4.0, h0: 2.1, marche: 1.633, course: 3.333, vif: 1.25, teinte: '#b9d2ff', lames: [['arme', [-0.276, 1.563, 0.131], [-0.436, 2.26, -1.037]]],
    impacts: { coup_1: 0.665, coup_2: 0.57, coup_3: 0.57, coup_4: 0.545, coup_5: 0.575, toupie_1: 0.7, sort_1: 0.83, rugir_1: 0.56, bond_1: 0.815 }, sillage: { toupie_1: [0.5, 1.2], sort_1: [0.66, 0.86], coup_4: [0.45, 0.6] } },
  rassassin: { n: 'assassin', h: 3.6, h0: 1.75, marche: 1.461, course: 3.048, vif: 1.2, teinte: '#9fec84', lames: [['mainG', [0.665, 1.088, 0.678], [1.098, 1.382, 0.972]], ['mainD', [-0.898, 0.862, 0.19], [-1.37, 1.076, -0.111]]],
    impacts: { coup_1: 0.39, coup_2: 0.345, coup_3: 0.385, coup_4: 0.395, toupie_1: 0.54, tir_1: 0.45, sort_1: 0.625, rugir_1: 0.42, bond_1: 0.71 }, sillage: { toupie_1: [0.38, 0.95], sort_1: [0.48, 0.65], coup_2: [0.27, 0.37] } } };
const EL_MODELE = {}; Object.entries(ELANCES).forEach(([t, E]) => { E.modele = 'el-' + E.n; EL_MODELE[E.modele] = E; });
const elanceDe = (mo) => (mo && mo.d && EL_MODELE[mo.d.modele]) || null;
Object.values(ELANCES).forEach((E) => { const k = E.h / E.h0; SQUELETTES_A_CHARGER.push([E.modele, 'assets/modeles/jeu/' + E.n + '-anime.glb?f=' + VERSION_EL, E.h]); VITESSE_FAMILLE[E.modele] = 1.0; ALLURES[E.modele] = { marche: E.marche * k, course: E.course * k }; ALLURE_MAX_PAR[E.modele] = 2.2; });

/* ---------------- LE RENDU ----------------
   La ligne de la palette dit comment eclairer (vUv.y) : jusqu'a 0,25 une piece a pans (chaque facette sa teinte), jusqu'a 0,5 ce qui luit, le reste est lisse */
function matiereEl(m) { m.extensions = { derivatives: true };
  m.onBeforeCompile = (sh) => { sh.uniforms.uDirB = RENDU_B.dir; sh.fragmentShader = 'uniform vec3 uDirB;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
    vec3 nE = vUv.y < 0.25 ? normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))) : normal; float kE = dot(nE, normalize(uDirB)) * 0.5 + 0.5; vec3 cE = diffuseColor.rgb;
    float blancE = step(0.93, cE.r) * step(0.9, cE.g) * step(0.82, cE.b);
    vec3 tE = mix(mix(vec3(0.60, 0.60, 0.68), vec3(0.83, 0.75, 0.63), blancE), mix(vec3(0.80, 0.80, 0.84), vec3(0.93, 0.90, 0.85), blancE), smoothstep(0.23, 0.25, kE));
    tE = mix(tE, vec3(1.0), smoothstep(0.54, 0.57, kE)); tE = mix(tE, mix(vec3(1.13), vec3(1.03), blancE), smoothstep(0.92, 0.94, kE));
    if (vUv.y > 0.25 && vUv.y < 0.5) tE = vec3(1.08);
    gl_FragColor = vec4(min(cE * tE, vec3(1.0)) + totalEmissiveRadiance, diffuseColor.a);`); };
  m.customProgramCacheKey = () => 'rat-elance'; m.needsUpdate = true; return m; }
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const E = EL_MODELE[nom], M = MODELES[nom]; if (!E || !M || M.userData.habilleEl) return; const k = E.h / E.h0;
    M.children.forEach((c) => { c.scale.multiplyScalar(k); c.position.multiplyScalar(k); }); M.updateMatrixWorld(true); const v = new T.Vector3();
    M.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour') return; const map = o.material.map; if (map) { map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; }
      o.material = matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide })); o.receiveShadow = false; const c = o.parent && o.parent.children.find((q) => q.name === 'contour' && q.isSkinnedMesh && q.geometry === o.geometry); if (c) c.material = contourDr3(0.013 / o.getWorldScale(v).x); });
    M.userData.impacts = Object.fromEntries(Object.entries(E.impacts).map(([n, t]) => [n, [{ t, chute: 1 }]]));
    M.userData.lames = E.lames.map(([os, a, b]) => { const o = M.getObjectByName(os); return o && [os, o.worldToLocal(new T.Vector3(...a).multiplyScalar(k)), o.worldToLocal(new T.Vector3(...b).multiplyScalar(k))]; }).filter(Boolean); M.userData.habilleEl = true; };
  const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (EL_MODELE[nom]) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereEl(o.material); }); return g; }; }

/* ---------------- LA TRAINEE DES LAMES ----------------
   Un ruban entre le pied et la pointe de la lame, seulement pendant le passage du coup ; il s'efface en 0,16 s. Lisse entre deux images (une lame fait un demi-tour en 0,1 s) */
const N_SIL = 72;
function sillageEl(mo, nom) { const E = elanceDe(mo), an = mo.m && mo.m.userData.anim, L = mo.m && mo.m.userData.lames, act = an && an.A[nom]; if (!E || !L || !L.length || !act) return; const F = (E.sillage || {})[nom] || [E.impacts[nom] - 0.16, E.impacts[nom] + 0.1]; if (!(F[0] >= 0)) return;
  const c0 = combat, R = L.map(([os, a, b]) => { const o = mo.m.getObjectByName(os); if (!o) return null; const g = new T.BufferGeometry(), P = new Float32Array(N_SIL * 6), A = new Float32Array(N_SIL * 4), I = []; for (let i = 0; i < N_SIL - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('al', new T.BufferAttribute(A, 2)); g.setIndex(I); g.setDrawRange(0, 0);
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(E.teinte) } }, vertexShader: 'attribute vec2 al; varying vec2 v; void main(){ v = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 c; varying vec2 v; void main(){ float b = smoothstep(0.0, 0.55, v.y) * (0.55 + 0.45 * smoothstep(0.8, 0.98, v.y)); gl_FragColor = vec4(mix(c, vec3(1.0), smoothstep(0.86, 0.97, v.y)), v.x * b * 0.88); }' })); m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; scene.add(m); return { o, a, b, m, S: [] }; }).filter(Boolean);
  let t = 0; const jet = () => { R.forEach((r) => jeter(r.m)); return true; };
  effets.push((dt) => { t += dt; if (combat !== c0 || (c0 && c0.fin) || !mo.m.parent || t > 4) return jet(); const la = an.cour === nom && act.time >= F[0] && act.time <= F[1], passe = an.cour !== nom || act.time > F[1]; let reste = 0;
    R.forEach((r) => { r.S.forEach((s) => { s[2] += dt; }); r.S = r.S.filter((s) => s[2] < 0.16); if (la) { r.o.updateWorldMatrix(true, false); r.S.push([r.a.clone().applyMatrix4(r.o.matrixWorld), r.b.clone().applyMatrix4(r.o.matrixWorld), 0]); }
      const S = r.S, n = S.length, P = r.m.geometry.attributes.position, A = r.m.geometry.attributes.al; let k = 0; const D = n > 1 ? Math.min(6, Math.floor((N_SIL - 1) / (n - 1))) : 0;
      const cr = (q, i, u, x) => { const p0 = S[Math.max(0, i - 1)][q][x], p1 = S[i][q][x], p2 = S[i + 1][q][x], p3 = S[Math.min(n - 1, i + 2)][q][x]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); };
      if (D) for (let i = 0; i < n - 1; i++) for (let j = 0; j < D + (i === n - 2 ? 1 : 0); j++) { const u = j / D, al = 1 - (S[i][2] + (S[i + 1][2] - S[i][2]) * u) / 0.16; [0, 1].forEach((q) => { P.setXYZ(k * 2 + q, cr(q, i, u, 'x'), cr(q, i, u, 'y'), cr(q, i, u, 'z')); A.setXY(k * 2 + q, Math.max(0, al), q); }); k++; }
      P.needsUpdate = A.needsUpdate = true; r.m.geometry.setDrawRange(0, Math.max(0, (k - 1) * 6)); reste += n; });
    return passe && !reste ? jet() : false; }); }

/* ---------------- LES COUPS ET LES GESTES ----------------
   Le coup ordinaire : le geste entier, l'elan se voit, les degats tombent quand la lame arrive ; jamais deux fois le meme coup d'affilee */
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { const E = elanceDe(mo); if (!E) return at(mo, fam, frapper); const an = mo.m && mo.m.userData.anim; if (!an || mo.geste) { frapper(); return; }
    const nom = piocher(an, 'coup'), a = jouerAnim(an, nom, 0.12), k = E.vif * vitAnim(mo) * (mo.enrage ? 1.12 : 1), D = a.getClip().duration, ti = E.impacts[nom] / k, c0 = combat; a.timeScale = k;
    mo.geste = { t: 0, d: Math.max(ti + 0.2, D / k - 0.14), coup: true, ti }; mo.bloqueT = Math.max(mo.bloqueT || 0, ti + 0.16); sillageEl(mo, nom); let t = 0;
    effets.push((dt) => { t += dt; if (t < ti) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif') { frapper(); etincelleLame(mo, nom); } return true; }); };
  /* un sort : l'elan est etire ou resserre pour que l'impact tombe a la fin de la zone, mais la frappe garde sa vraie vitesse, et la fin du geste se joue */
  const gs = gesteSort; gesteSort = function (mo, fam, dans) { const E = elanceDe(mo); if (!E) return gs(mo, fam, dans); const an = mo.m && mo.m.userData.anim; if (!an || mo.geste) return; const nom = an.A[fam] ? fam : piocher(an, an.F[fam] ? fam : 'sort'); if (!dans) { geste(mo, 'sort', false, nom); return; }
    const a = jouerAnim(an, nom, 0.12), D = a.getClip().duration, t0 = E.impacts[nom] || D * 0.45, vif_ = Math.min(0.17, t0 * 0.4, dans * 0.4), lent = (t0 - vif_) / Math.max(0.05, dans - vif_), fin = (D - t0) / 1.05, c0 = combat; a.timeScale = lent; mo.geste = { t: 0, d: dans + Math.max(0.2, fin - 0.14), ts: lent }; const g0 = mo.geste;
    mo.bloqueT = Math.max(mo.bloqueT || 0, dans + Math.min(0.55, fin * 0.6)); sillageEl(mo, nom); let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g0 || an.cour !== nom) return true; a.timeScale = t < dans - vif_ ? lent : t < dans ? 1 : 1.05; return t > dans + 0.1; }); }; }
/* la lame qui touche le sol ou l'air : quelques etincelles a sa pointe, seulement pour les coups qui descendent */
function etincelleLame(mo, nom) { const L = (mo.m.userData.lames || [])[0], o = L && mo.m.getObjectByName(L[0]); if (!o || nom !== 'coup_1' || mo.type !== 'scieur') return; o.updateWorldMatrix(true, false); const p = L[2].clone().applyMatrix4(o.matrixWorld), y = solA(p.x, p.z); if (p.y - y > 0.9) return; sciure(p.x, y, p.z, 0.8, 6); secousse(0.07, 0.14); }

/* ---------------- LES EFFETS DE LEURS SORTS ---------------- */
function sciure(x, y, z, r, n) { emettre(FX_VIF, n, { x, y: y + 0.15, z, r: r * 0.35, dv: 4.6, haut: true, vie: [0.18, 0.4], taille: [0.14, 0.03], c: ['#ffffff', '#ffe2a0', '#ffb14a'], grav: 11, frein: 0.8 }); poussiere(x, y, z, Math.ceil(n * 0.5), r * 0.5, '#d9b98a'); }
/* une lame de scie ronde : disque, dents, moyeu */
const GEO_SCIE = (() => { const s = new T.Shape(), n = 16; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 0.72) / n * Math.PI * 2, p = [Math.cos(a) * 1.0, Math.sin(a) * 1.0]; i ? s.lineTo(...p) : s.moveTo(...p); s.lineTo(Math.cos(b) * 0.8, Math.sin(b) * 0.8); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false }); g.translate(0, 0, -0.045); return g; })();
function scieRonde(r) { const g = new T.Group(), d = new T.Mesh(GEO_SCIE, mat('#cfd6e2')), a = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.11, 24), mat('#8d97a8')), m = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.2, 8), mat('#c0733a')); a.rotation.x = m.rotation.x = Math.PI / 2; g.add(d, a, m); g.scale.setScalar(r); g.traverse((q) => { q.raycast = () => {}; }); return g; }
/* elle fend le sol : d'abord un trait et de la sciure qui tremblent (la preparation), puis la lame jaillit en tournant et rentre */
function scieDuSol(x, z, duree, r) { const c0 = combat, y = solA(x, z), s = scieRonde(r * 0.95), fente = new T.Mesh(new T.PlaneGeometry(r * 1.7, 0.16), new T.MeshBasicMaterial({ color: '#2a2028', transparent: true, opacity: 0.85, depthWrite: false })); const b = Math.random() * Math.PI; fente.rotation.set(-Math.PI / 2, 0, b); fente.position.set(x, y + 0.05, z); fente.raycast = () => {}; s.rotation.order = 'YXZ'; s.rotation.y = b; s.rotation.x = -0.55; /* (penchee : vue de dessus, une lame droite n'est qu'un trait) */ s.position.set(x, y - r, z); s.visible = false; scene.add(s, fente); let t = 0, tic = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || t > duree + 0.75) { jeter(s); jeter(fente); return true; } const u = t - duree; fente.scale.x = Math.min(1, t / (duree * 0.5)); fente.material.opacity = 0.85 * Math.min(1, Math.max(0, (duree + 0.75 - t) / 0.25));
    if ((tic += dt) > 0.07 && u < 0.5) { tic = 0; const q = (Math.random() - 0.5) * r * 1.5; emettre(FX_VIF, u > -0.1 ? 2 : 1, { x: x + Math.cos(b) * q, y: y + 0.1, z: z - Math.sin(b) * q, r: 0.05, v: [0, u > -0.1 ? 4 : 1.8, 0], dv: 1, vie: [0.2, 0.35], taille: [0.12, 0.03], c: ['#ffffff', '#ffd27a', '#e0b98a'], grav: 9 }); }
    s.visible = u > -0.1; if (s.visible) { const k = u < 0.06 ? Math.max(0, (u + 0.1) / 0.16) : u > 0.42 ? Math.max(0, 1 - (u - 0.42) / 0.26) : 1; s.position.y = y - r + r * 1.25 * k; s.rotation.z -= dt * 26; } return false; }); }
/* le trait de scie : une entaille qui s'ouvre d'un bout a l'autre, puis se referme */
function sillon(x, z, a, L, larg) { const c0 = combat, y = solA(x, z), n = Math.max(6, Math.round(L * 1.4)), P = [], I = [], w = (i) => i === 0 || i === n ? 0.02 : larg * (0.16 + 0.1 * Math.random()), dx = Math.sin(a), dz = Math.cos(a);
  for (let i = 0; i <= n; i++) { const q = L * i / n, e = (Math.random() - 0.5) * 0.16, l = w(i), xx = x + dx * q, zz = z + dz * q, yy = solA(xx, zz) + 0.06; P.push(xx + dz * (e + l), yy, zz - dx * (e + l), xx + dz * (e - l), yy, zz - dx * (e - l)); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#2a2028', transparent: true, opacity: 0.88, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 2; m.raycast = () => {}; m.frustumCulled = false; g.setDrawRange(0, 0); scene.add(m); let t = 0, f = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || t > 1.5) { jeter(m); return true; } const k = Math.min(n, Math.ceil(t / 0.16 * n)); while (f < k) { const q = L * (f + 0.5) / n, xx = x + dx * q, zz = z + dz * q; sciure(xx, solA(xx, zz), zz, 0.7, 4); f++; } g.setDrawRange(0, k * 6); m.material.opacity = 0.88 * Math.min(1, (1.5 - t) / 0.5); return false; }); }
const X12 = window.EXT_RATS12;
Object.assign(X12.fx, { scie: (x, z, r) => { const y = solA(x, z); sciure(x, y, z, r, 9); onde(x, y + 0.07, z, r, '#fff0cf', 0.3, 0.55); },
  sciesol: (x, z, r) => { sciure(x, solA(x, z), z, r, 8); }, trait: () => {},
  taille: (x, z, r) => { const y = solA(x, z); emettre(FX_VIF, 5, { x, y: y + 0.9, z, r: r * 0.6, dv: 3.4, haut: true, vie: [0.15, 0.3], taille: [0.13, 0.03], c: ['#ffffff', '#ffe2a0'], grav: 6, frein: 1.4 }); poussiere(x, y, z, 2, r * 0.5, '#d9b98a'); },
  lamepoison: (x, z, r) => { const y = solA(x, z); emettre(FX_VIF, 7, { x, y: y + 0.8, z, r: r * 0.5, dv: 3.6, haut: true, vie: [0.18, 0.35], taille: [0.15, 0.04], c: ['#ffffff', '#b8ff8a', '#5fb83a'], grav: 7, frein: 1.2 }); } });
X12.ronde.sciesol = (x, z, duree, r) => scieDuSol(x, z, duree, r || 1.3);
X12.ligne.trait = (x, z, a, L, larg) => { sillon(x, z, a, L, larg); secousse(0.16, 0.25); };
/* un sort en plusieurs temps : chaque etape reprend le sort et change ce qu'elle dit ; elle vise la ou tu es a ce moment-la */
X12.etapes = (mo, S, dP) => { const c0 = combat, L = S.etapes.map((e) => Object.assign({}, S, { etapes: null }, e)); let i = 0, t = 0, apres = 0; const part = () => { const e = L[i++], pp = paysanMesh.position; window.RATS12.jouerSortRat(mo, e, Math.hypot(pp.x - mo.x, pp.z - mo.z)); apres = t + e.prepa * (mo.fureur12 ? 0.9 : 1) + (e.pause != null ? e.pause : 0.16); if (i < L.length) mo.bloqueT = Math.max(mo.bloqueT, apres - t + 0.1); }; part();
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || c0.deroute != null) return true; if (t < apres) return false; if (i >= L.length) return true; part(); return i >= L.length; }); };
/* la dague lancee */
window.RATS12.LANCES12.dague = () => { const g = new T.Group(), s = new T.Shape(); s.moveTo(-0.09, 0); s.quadraticCurveTo(-0.13, 0.4, 0.05, 0.85); s.quadraticCurveTo(0.14, 0.4, 0.08, 0); s.closePath(); const l = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), mat('#cfe0d2')), f = boite(0.34, 0.08, 0.1, '#c0733a'), m = boite(0.08, 0.3, 0.08, '#4a2f2a'); m.position.y = -0.18; l.position.z = -0.02; const q = new T.Group(); q.add(l, f, m); q.rotation.x = Math.PI / 2; g.add(q); return g; };
window.RATS12.LANCE_TRAINEE.dague = ['#e8ffd8', '#7ad04a'];

/* ---------------- LES FICHES ---------------- */
const baseEl = { boss: true, rage: true, stable: true, troupeMax: 5, gestes: { renforts: 'rugir' } };
Object.assign(MONSTRES, {
  scieur: Object.assign({}, baseEl, { element: 'terre', nom: 'Scieur', modele: 'el-scieur', icone: 'rat-scieur', pv: () => Math.round(pvBoss(12) * 1.35), deg: () => 138, autoX: 2.0, degSort: 1.7, cadence: 1.5, vitesse: 3.4, portee: 4.0, ombre: 4.2, corps: 2.2, armure: 0.25, renforts: ['chauveSuif', 'Chauves-suifs'], rappel: 20, frere: 'sombre', couleurSorts: ['#ffc23a', '#fff0b8', '#a86a0c'],
    desc: 'le grand rat blanc à la lame de scie tenue à deux mains, armure (-25 %) : lent à l’élan, foudroyant à l’impact ; il scie devant lui en aller et retour, fend le sol en ligne droite, tourne sur lui-même (dedans, puis dehors), s’abat sur toi et fait jaillir des lames du sol en rond autour de toi ; enragé sous 30 % de vie',
    sortsR: [{ nom: 'Va-et-vient', pic: 'casse', texte: 'La scie va, puis revient : deux grands coups de suite devant lui. Au second, il vise là où tu es passé.', forme: 'cone', R: 5.2, ouv: 1.15, periode: 5.2, prepa: 0.8, max: 5.6, x: 0.85, repousse: 1.2, fx: 'taille', geste: 'coup_2', etapes: [{}, { geste: 'coup_3', prepa: 0.62, repousse: 2.4 }] },
      { nom: 'Trait de scie', pic: 'degats', texte: 'Sa lame s’abat et fend le sol tout droit, loin devant lui.', forme: 'ligne', L: 13, larg: 1.8, periode: 5.6, prepa: 0.85, min: 2, max: 13, x: 1.2, geste: 'coup_1', fx: 'trait' },
      { nom: 'La grande toupie', pic: 'rage', texte: 'Il tourne sur lui-même, lame tendue : d’abord tout autour de lui, puis le souffle balaie le reste. Sors, puis reviens.', forme: 'autour', R: 4.6, puis: { R0: 4.6, R: 8.6, dans: 0.7 }, periode: 9, prepa: 0.95, max: 8.5, x: 1.1, geste: 'toupie_1', fx: 'scie' },
      { nom: 'Les lames du sol', pic: 'pique', texte: 'Il plante sa scie dans le sol : huit lames rondes jaillissent autour de toi. Reste au milieu, ou passe entre deux.', forme: 'ronde', n: 8, rr: 3.6, R: 1.45, periode: 8.5, prepa: 1.05, max: 15, x: 1.1, geste: 'sort_1', fx: 'sciesol' },
      { nom: 'Abattage', pic: 'saut', texte: 'Il bondit et s’abat là où tu es, la lame la première.', forme: 'cercle', R: 3.0, periode: 7, prepa: 0.9, min: 4, max: 15, x: 1.25, saut: 3.6, assomme: 0.4, geste: 'bond_1', fx: 'scie' }] }),
  rassassin: Object.assign({}, baseEl, { element: 'poison', nom: 'Assassin', modele: 'el-assassin', icone: 'rat-assassin', pv: () => Math.round(pvBoss(12) * 0.9), deg: () => 104, autoX: 1.9, degSort: 1.7, cadence: 0.95, vitesse: 5.0, portee: 3.0, ombre: 3.4, corps: 1.8, armure: 0.15, renforts: ['taillegouttiere', 'Taillegouttières'], rappel: 18, frere: 'pale', couleurSorts: ['#6fd04a', '#d8ffb0', '#2f6a1c'],
    desc: 'le rat noir, moitié chair moitié fer, une dague empoisonnée dans chaque main : il file, frappe et n’est déjà plus là ; il traverse l’arène d’une estocade à l’autre, disparaît et ressort dans ton dos, lance ses lames en éventail, tombe du plafond et plante son venin dans le sol ; enragé sous 30 % de vie',
    sortsR: [{ nom: 'Dans ton dos', pic: 'degats', texte: 'Il disparaît, ressort derrière toi et croise ses deux lames.', forme: 'dos', R: 2.6, periode: 6, prepa: 0.7, min: 2, max: 13, x: 1.1, geste: 'coup_1', fx: 'lamepoison' },
      { nom: 'Lames volantes', pic: 'carreaux', texte: 'Il ouvre les bras : cinq lames empoisonnées partent en éventail.', forme: 'eventail', n: 5, ecart: 0.32, L: 13, larg: 0.95, periode: 5.4, prepa: 0.75, min: 2.5, max: 14, x: 0.95, geste: 'tir_1', fx: 'lamepoison', lance: 'dague' },
      { nom: 'Venin planté', pic: 'poison', texte: 'Ses deux lames plantées, le venin remonte du sol en cinq endroits. Les flaques empoisonnent.', forme: 'pluie', n: 5, ecart: 3.6, R: 1.5, periode: 8.5, prepa: 0.9, max: 14, x: 0.85, flaque: 'poison', duree: 4.5, geste: 'sort_1', fx: 'poison' },
      { nom: 'Trois estocades', pic: 'pique', texte: 'Il te traverse trois fois de suite, de plus en plus vite. Écarte-toi de la bande, pas en arrière.', forme: 'ligne', L: 12, larg: 1.6, periode: 9, prepa: 0.72, min: 1.5, max: 11, x: 0.8, saut: 0.25, geste: 'coup_2', fx: 'lamepoison', etapes: [{}, { prepa: 0.6, geste: 'coup_2' }, { prepa: 0.52, geste: 'coup_4', x: 1.0 }] },
      { nom: 'Du plafond', pic: 'saut', texte: 'Il saute hors de vue et retombe sur toi, pointes en avant.', forme: 'cercle', R: 2.4, periode: 6.5, prepa: 0.75, min: 3, max: 15, x: 1.15, saut: 4.4, geste: 'bond_1', fx: 'lamepoison' }] }) });
const EL_TYPES = Object.keys(ELANCES);
EL_TYPES.forEach((t) => { KITS_BOSS[t] = { ultime: 'r3', sort: 'r0' }; MONSTRES[t].versionDe = t; });
AVANT_PREMIERE.unshift(...EL_TYPES);
const G1 = { ratsElances: { nom: 'Le Scieur et l’Assassin', liste: { scieur: 1, rassassin: 1 } } }, G0 = Object.assign({}, GROUPES_DEV); Object.keys(GROUPES_DEV).forEach((k) => delete GROUPES_DEV[k]); Object.assign(GROUPES_DEV, G1, G0); /* (en tete de liste : c'est ce qu'il vient essayer) */
window.ELANCES12 = { ELANCES, elanceDe };
}
