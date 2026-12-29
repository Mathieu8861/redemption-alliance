'use strict';
/* NOTRE STYLE, LE MOTEUR (25/12/2026, sorti de 27zc-rats-elances.js sans rien y changer) : le rendu, les gestes et les effets communs a tous les monstres faits a la main
   dans Blender (les rats du palier 12, les Bworks, Moon, le Koulosse, le Tonkoalak). Un monstre s'inscrit dans EL_MODELE avec sa fiche (hauteurs, impacts, lames).
   Ce fichier ne connait aucun monstre : il est charge des qu'un seul d'entre eux est ouvert (STYLE_LA, 02-donnees.js) */
if (STYLE_LA) {
const EL_MODELE = {}, elanceDe = (mo) => (mo && mo.d && EL_MODELE[mo.d.modele]) || null;

/* ---------------- LE RENDU ----------------
   La ligne de la palette dit comment eclairer (vUv.y) : jusqu'a 0,25 une piece a pans (chaque facette sa teinte), jusqu'a 0,5 ce qui luit, le reste est lisse */
function matiereEl(m) { m.extensions = { derivatives: true }; m.userData.peint = true; /* (peint : son eclat sous une lanterne la nuit, 21-combat.js) */
  m.onBeforeCompile = (sh) => { sh.uniforms.uDirB = RENDU_B.dir; sh.fragmentShader = 'uniform vec3 uDirB;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
    vec3 nE = vUv.y < 0.25 ? normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))) : normal; float kE = dot(nE, normalize(uDirB)) * 0.5 + 0.5; vec3 cE = diffuseColor.rgb;
    float blancE = step(0.93, cE.r) * step(0.9, cE.g) * step(0.82, cE.b);
    vec3 tE = mix(mix(vec3(0.60, 0.60, 0.68), vec3(0.83, 0.75, 0.63), blancE), mix(vec3(0.80, 0.80, 0.84), vec3(0.93, 0.90, 0.85), blancE), smoothstep(0.23, 0.25, kE));
    tE = mix(tE, vec3(1.0), smoothstep(0.54, 0.57, kE)); tE = mix(tE, mix(vec3(1.13), vec3(1.03), blancE), smoothstep(0.92, 0.94, kE));
    if (vUv.y > 0.25 && vUv.y < 0.5) tE = vec3(1.08);
    gl_FragColor = vec4(min(cE * tE, vec3(1.0)) + totalEmissiveRadiance, diffuseColor.a);`); };
  m.customProgramCacheKey = () => 'rat-elance'; m.clone = function () { return matiereEl(Object.getPrototypeOf(this).clone.call(this)); }; m.needsUpdate = true; return m; } /* (clone, 28/12/2026 : la nuit, pres d'une lanterne, le jeu copie la matiere d'un monstre pour l'eclairer, 21-combat.js ; la copie perdait ce rendu) */
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const E = EL_MODELE[nom], M = MODELES[nom]; if (!E || !M || M.userData.habilleEl) return; const k = E.h / E.h0;
    M.children.forEach((c) => { c.scale.multiplyScalar(k); c.position.multiplyScalar(k); }); M.updateMatrixWorld(true); const v = new T.Vector3();
    M.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour') return; const map = o.material.map; if (map) { map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; }
      o.material = matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide })); o.receiveShadow = false; const c = o.parent && o.parent.children.find((q) => q.name === 'contour' && q.isSkinnedMesh && q.geometry === o.geometry); if (c) c.material = contourDr3((E.h < 1.5 ? 0.008 : E.petit ? 0.0105 : 0.013) / o.getWorldScale(v).x); });
    M.userData.impacts = Object.fromEntries(Object.entries(E.impacts).map(([n, t]) => [n, [{ t, chute: 1 }]]));
    const ptDe = (o, a) => (a ? o.worldToLocal(new T.Vector3(...a).multiplyScalar(k)) : new T.Vector3());
    M.userData.depart = E.depart && [E.depart[0], ptDe(M.getObjectByName(E.depart[0]), E.depart[1])]; M.userData.vieEl = (E.vie || []).map(([os, p, quoi, per]) => [os, ptDe(M.getObjectByName(os), p), quoi, per]);
    M.userData.lames = E.lames.map(([os, a, b]) => { const o = M.getObjectByName(os); return o && [os, o.worldToLocal(new T.Vector3(...a).multiplyScalar(k)), o.worldToLocal(new T.Vector3(...b).multiplyScalar(k))]; }).filter(Boolean); M.userData.habilleEl = true; };
  const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (EL_MODELE[nom]) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereEl(o.material); }); const E = EL_MODELE[nom]; if (E && E.flamme && window.RATS12) window.RATS12.flammePortee(g, E.flamme); return g; }; }

/* ---------------- LA TRAINEE DES LAMES ----------------
   Un ruban entre le pied et la pointe de la lame, seulement pendant le passage du coup ; il s'efface en 0,16 s. Lisse entre deux images (une lame fait un demi-tour en 0,1 s) */
const N_SIL = 72;
function sillageEl(mo, nom, E0) { const E = E0 || elanceDe(mo), an = mo.m && mo.m.userData.anim, L = mo.m && mo.m.userData.lames, act = an && an.A[nom]; if (!E || !L || !L.length || !act) return; const F = (E.sillage || {})[nom] || [E.impacts[nom] - 0.16, E.impacts[nom] + 0.1]; if (!(F[0] >= 0)) return;
  const c0 = combat, Q = (E.par || {})[nom], R = (Q ? L.filter((l, i) => Q.includes(i)) : L).map(([os, a, b]) => { const o = mo.m.getObjectByName(os); if (!o) return null; const g = new T.BufferGeometry(), P = new Float32Array(N_SIL * 6), A = new Float32Array(N_SIL * 4), I = []; for (let i = 0; i < N_SIL - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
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
    if (E.petit && !an.F[fam]) fam = 'coup'; const nom = piocher(an, E.petit ? fam : 'coup'), a = jouerAnim(an, nom, 0.12), k = E.vif * vitAnim(mo) * (mo.enrage ? 1.12 : 1), D = a.getClip().duration, ti = E.impacts[nom] / k, c0 = combat; a.timeScale = k;
    mo.geste = { t: 0, d: Math.max(ti + 0.2, D / k - 0.14), coup: true, ti }; mo.bloqueT = Math.max(mo.bloqueT || 0, ti + 0.16); sillageEl(mo, nom); let t = 0;
    effets.push((dt) => { t += dt; if (t < ti) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif') { frapper(); if (window.ELANCES12.auCoup) window.ELANCES12.auCoup(mo, nom); chocEl(mo, nom); } return true; }); };
  /* un sort : l'elan est etire ou resserre pour que l'impact tombe a la fin de la zone, mais la frappe garde sa vraie vitesse, et la fin du geste se joue */
  const gs = gesteSort; gesteSort = function (mo, fam, dans) { const E = elanceDe(mo); if (!E) return gs(mo, fam, dans); const an = mo.m && mo.m.userData.anim; if (!an || mo.geste) return; const nom = an.A[fam] ? fam : piocher(an, an.F[fam] ? fam : 'sort'); if (!dans) { geste(mo, 'sort', false, nom); return; }
    const a = jouerAnim(an, nom, 0.12), D = a.getClip().duration, t0 = E.impacts[nom] || D * 0.45, vif_ = Math.min(0.17, t0 * 0.4, dans * 0.4), lent = (t0 - vif_) / Math.max(0.05, dans - vif_), va = mo.vitApres || 1.05, fin = (D - t0) / va, c0 = combat; a.timeScale = lent; mo.geste = { t: 0, d: dans + Math.max(0.2, fin - 0.14), ts: lent }; const g0 = mo.geste;
    mo.bloqueT = Math.max(mo.bloqueT || 0, dans + Math.min(0.55, fin * 0.6)); sillageEl(mo, nom); let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g0 || an.cour !== nom) return true; a.timeScale = t < dans - vif_ ? lent : t < dans ? 1 : va; return t > dans + 0.1; }); }; }
/* ce que son coup souleve en arrivant : la terre, le son de la cloche, la vapeur du piston */
function chocEl(mo, nom) { const E = elanceDe(mo), q = E.choc && E.choc[nom]; if (!q || !mo.m) return; const L = (mo.m.userData.lames || [])[E.type === 'elAraignee' ? (nom === 'coup_3' ? 2 : 3) : E.type === 'elVapeurat' ? 1 : 0], o = L && mo.m.getObjectByName(L[0]); if (!o) return; o.updateWorldMatrix(true, false); const p = L[2].clone().applyMatrix4(o.matrixWorld), y = solA(p.x, p.z);
  if (q === 'piston') { emettre(FX_FUM, 7, { x: p.x, y: p.y, z: p.z, r: 0.18, v: [Math.sin(mo.ry) * 1.6, 0.8, Math.cos(mo.ry) * 1.6], dv: 1.3, vie: [0.3, 0.55], taille: [0.35, 0.95], c: ['#ffffff', '#cfe3ea'], a: 0.6 }); secousse(0.05, 0.12); return; }
  if (q === 'cloche') onde(p.x, Math.max(y + 0.1, p.y), p.z, 1.5, '#ffe08a', 0.35, 0.7); if (p.y - y > 1.1) return; poussiere(p.x, y, p.z, 5, 0.45, '#d8c6a0'); if (mo.haut > 2) secousse(0.06, 0.14); }
/* CE QUI VIT SUR EUX EN PERMANENCE : la meche du Kamirat crepite, les cheminees fument, la fiole degage ses vapeurs ; et la flamme du Boutefeu, toujours allumee, sauf quand il
   souffle dessus : le feu quitte la meche et part devant lui (« une petite flamme sur la bougie en permanence, sauf quand il lance son sort pour nous cracher dessus », Mathieu) */
const EL_P = new T.Vector3(), EL_E = new T.Vector3();
function emettreVie(quoi, p, mo) {
  if (quoi === 'meche') emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, r: 0.03, v: [0, 0.9, 0], dv: 1.1, vie: [0.1, 0.24], taille: [0.16, 0.03], c: ['#ffffff', '#ffe27a', '#ff9a2e'], a: 0.95 });
  else if (quoi === 'gaz') emettre(FX_FUM, 1, { x: p.x, y: p.y, z: p.z, r: 0.05, v: [-Math.sin(mo.ry) * 0.9, 0.4, -Math.cos(mo.ry) * 0.9], dv: 0.2, vie: [0.35, 0.6], taille: [0.14, 0.42], c: ['#8a8590', '#6a6672'], a: 0.32 });
  else if (quoi === 'miasme') emettre(FX_FUM, 1, { x: p.x, y: p.y, z: p.z, r: 0.03, v: [0, 0.55, 0], dv: 0.12, vie: [0.5, 0.9], taille: [0.1, 0.34], c: ['#8fe05a', '#5fb83a'], a: 0.42 });
  else emettre(FX_FUM, 1, { x: p.x, y: p.y, z: p.z, r: 0.05, v: [0, 1.25, 0], dv: 0.22, vie: [0.6, 1.1], taille: [0.2, 0.8], c: ['#6d6a76', '#9b98a4'], a: 0.42 }); }
function vieEl(mo, dt) { const E = elanceDe(mo), g = mo.m, an = g && g.userData.anim; if (!E || !an) return; const act = an.A[an.cour], dansF = (F) => !!(F && act && act.time >= F[0] && act.time <= F[1]);
  const V = g.userData.vieEl; if (V && V.length && combat) { const T0 = mo.vieT || (mo.vieT = V.map((v) => Math.random() * v[3])); V.forEach((v, i) => { if ((T0[i] += dt) < v[3]) return; T0[i] = 0; const o = g.getObjectByName(v[0]); if (!o || o.getWorldScale(EL_E).x < 0.35 * (mo.echelle || 1)) return; /* (la fiole lancee : plus de vapeur) */ emettreVie(v[2], EL_P.copy(v[1]).applyMatrix4(o.matrixWorld), mo); }); }
  if (E.jet && combat && dansF(E.jet[an.cour]) && V) V.forEach((v) => { const o = g.getObjectByName(v[0]); if (o) { EL_P.copy(v[1]).applyMatrix4(o.matrixWorld); emettre(FX_FUM, 2, { x: EL_P.x, y: EL_P.y, z: EL_P.z, r: 0.1, v: [0, 5.5, 0], dv: 1.4, vie: [0.35, 0.6], taille: [0.3, 1.1], c: ['#ffffff', '#cfe3ea'], a: 0.6 }); } });
  const F = g.userData.flammeP; if (!F || !E.souffle) return; const os = g.getObjectByName('flamme'), S = dansF(E.souffle[an.cour]); if (!os) return;
  if (S) { F.k = Math.max(0, F.k - dt * 14); mo.souffleEl = true; if (combat) { os.getWorldPosition(EL_P); const sx = Math.sin(mo.ry), sz = Math.cos(mo.ry), gros = an.cour === 'sort_1' ? 1.35 : 1, pj = paysanMesh.position, vj = 6.2 * gros, bj = Math.max(-4.5, Math.min(0.25, (pj.y + 0.85 - EL_P.y) * vj / Math.max(1, Math.hypot(pj.x - EL_P.x, pj.z - EL_P.z)))); /* (il vise ton torse) */ emettre(FX_LUM, 3, { x: EL_P.x + sx * 0.12, y: EL_P.y + 0.04, z: EL_P.z + sz * 0.12, r: 0.06, v: [sx * vj, bj, sz * vj], dv: 0.95, vie: [0.16, 0.32 * gros], taille: [0.2 * gros, 0.55 * gros], c: ['#ffb02e', '#ff7a1e', '#e8401a'], a: 0.6 }); } }
  else { if (mo.souffleEl) { mo.souffleEl = false; if (combat) { os.getWorldPosition(EL_P); emettre(FX_FUM, 2, { x: EL_P.x, y: EL_P.y, z: EL_P.z, r: 0.03, v: [0, 0.8, 0], dv: 0.15, vie: [0.4, 0.7], taille: [0.1, 0.32], c: ['#b9b2ac'], a: 0.45 }); emettre(FX_LUM, 4, { x: EL_P.x, y: EL_P.y, z: EL_P.z, r: 0.03, dv: 1, haut: true, vie: [0.15, 0.3], taille: [0.12, 0.03], c: ['#ffffff', '#ffe27a'], a: 0.9 }); } } F.k = Math.min(1, F.k + dt * 3.4); } } /* (un filet de fumee, une etincelle, elle se rallume) */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const E = elanceDe(mo); if (E && E.petit) { mo.rugiArrivee = true; mo.rugiRage = true; } const r = mj(mo, v, dt); if (E && E.petit) vieEl(mo, dt); return r; };
  /* le Kamirat a saute avec sa poudre : il ne reste de lui que des cerceaux et des planches */
  const mt = mortSquelette; mortSquelette = function (mo, dt) { if (mo.sauteEl && mo.m && !mo.eclateEl) { mo.eclateEl = true; mo.m.traverse((o) => { if (o.isMesh) o.visible = false; }); debrisBaril(mo.x, mo.z); } return mt(mo, dt); }; }
function debrisBaril(x, z) { const c0 = combat, y = solA(x, z); for (let i = 0; i < 7; i++) { const cercle_ = i < 2, m = cercle_ ? new T.Mesh(new T.TorusGeometry(0.2, 0.028, 5, 14), mat('#c0733a')) : boite(0.09, 0.36, 0.035, i % 2 ? '#8a5a36' : '#6d4428'), a = i * 0.9 + Math.random(), q = 1.8 + Math.random() * 1.6; let vy = 4 + Math.random() * 2.4, t = 0; m.position.set(x, y + 0.6, z); m.raycast = () => {}; m.castShadow = false; scene.add(m);
    effets.push((dt) => { t += dt; if (combat !== c0 || t > 2.6) { jeter(m); return true; } vy -= 13 * dt; const bas = y + 0.05; if (m.position.y > bas || vy > 0) { m.position.x += Math.cos(a) * q * dt; m.position.z += Math.sin(a) * q * dt; m.position.y = Math.max(bas, m.position.y + vy * dt); m.rotation.x += dt * 9; m.rotation.z += dt * 7; if (m.position.y <= bas && vy < -2) vy *= -0.35; } else m.rotation.set(Math.PI / 2, 0, a); if (t > 2.1) m.scale.setScalar(Math.max(0.01, (2.6 - t) / 0.5)); return false; }); } }
/* d'ou part leur tir : la corde, la fiole, la gueule du canon */
{ const ms = mainSquelette; mainSquelette = function (mo) { const D = mo && mo.m && mo.m.userData.depart, o = D && mo.m.getObjectByName(D[0]); if (!o) return ms(mo); o.updateWorldMatrix(true, false); return D[1].clone().applyMatrix4(o.matrixWorld); }; }
/* le coup de canon : l'eclair, la fumee qui s'etale devant la gueule */
function feuCanon(mo) { const p = mainSquelette(mo), sx = Math.sin(mo.ry), sz = Math.cos(mo.ry); if (!p) return; emettre(FX_LUM, 9, { x: p.x, y: p.y, z: p.z, r: 0.1, v: [sx * 4, 0.8, sz * 4], dv: 1.6, vie: [0.1, 0.22], taille: [0.6, 0.1], c: ['#ffffff', '#ffe27a', '#ff7a1e'], a: 0.95 }); emettre(FX_FUM, 7, { x: p.x + sx * 0.2, y: p.y, z: p.z + sz * 0.2, r: 0.14, v: [sx * 2.2, 0.7, sz * 2.2], dv: 0.8, vie: [0.5, 1.0], taille: [0.4, 1.3], c: ['#a8a29e', '#6f6a68'], a: 0.6, frein: 1.4 }); secousse(0.05, 0.12); }
{ const tm = tirMonstre; tirMonstre = function (mo) { const E = elanceDe(mo); if (E && E.canon) feuCanon(mo); return tm.apply(this, arguments); }; }
window.ELANCES12 = { elanceDe, EL_MODELE, matiereEl, sillageEl, chocEl, feuCanon, emettreVie };
}
