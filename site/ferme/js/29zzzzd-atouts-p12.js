'use strict';
/* LES ATOUTS DU PALIER 12 (24/12/2026, par Discord : « Ok tres bien, mais le piege pas fan, on a deja un piege. Fais d'autres ameliorations et des fabrications,
   de nouvelles fleches si tu veux, et le reste aussi », Mathieu). Tout est derriere SORTIE_P12 : son compte seulement tant que le palier n'est pas sorti.
   - deux reliques : la Sphere de Cire (le Scieur) et la Sphere de Suie (l'Assassin), a cote des Marees et de la Couvee (29p-spheres-runiques.js) ;
   (Les fleches ardentes, les fleches de suie et la bombe de suie ont ete retirees le 28/12/2026 : trop de choses a fabriquer, Mathieu ; stock rembourse, 29zzzzzo-tours-niveaux.js.)
   Modeles : blender/skins-v2/objets/o12*.py */
const ATOUTS_P12 = {
  cire: { seuil: 0.3, duree: 2, soin: 0.15, recharge: 60 }, /* (sous 30 % de vie : 2 s sans prendre un coup, et 15 % de la vie rendue ; une fois par minute) */
  suie: { par: 0.02, max: 0.2, duree: 6 }, /* (+2 % de degats par monstre abattu, 20 % au plus ; tout retombe apres 6 s sans en abattre) */ };
if (SORTIE_P12) {
const pcP12 = (x) => Math.round(x * 100) + ' %';
/* ---------- 1. LES DEUX RELIQUES ---------- */
Object.assign(SPHERES_RUNIQUES, {
  cire: { nom: 'Sphère de Cire', fichier: 'relique-spherecire.glb', fichierC: 'relique-spherecire.glb', couleur: '#ffb648', part: '#ffd98a', taille: 0.5, fixe: true },
  suie: { nom: 'Sphère de Suie', fichier: 'relique-cyborg.glb', fichierC: 'relique-cyborg.glb', couleur: '#8a5cd6', part: '#8dff6a', taille: 0.5, fixe: true } }); /* (24/12/2026, « la cire je veux bien du vrai feu comme une vraie bougie flottante, et l'autre le côté cyborg je le retrouve pas assez », Mathieu : blender/skins-v2/objets/o12cirefeu.py et o12cyborg.py ; 26/12/2026, « celle du cierge, je préférais en sphère aussi » : la boule de cire creuse, sa bougie allumée dedans, à la place du cierge) */
Object.assign(INFOS_RELIQUES, {
  cire: { boss: 'le Scieur, vague 120', effet: () => 'Quand ta vie passe sous ' + pcP12(ATOUTS_P12.cire.seuil) + ', une coque de cire t\'enferme : ' + ATOUTS_P12.cire.duree + ' s sans prendre un coup, et ' + pcP12(ATOUTS_P12.cire.soin) + ' de ta vie rendue. Une fois par minute.' },
  suie: { boss: 'l\'Assassin, vague 120', effet: () => 'Chaque monstre abattu te donne ' + pcP12(ATOUTS_P12.suie.par) + ' de dégâts en plus, jusqu\'à ' + pcP12(ATOUTS_P12.suie.max) + '. Tout retombe après ' + ATOUTS_P12.suie.duree + ' s sans abattre personne.' } });
Object.assign(SPHERE_DU_BOSS, { scieur: 'cire', rassassin: 'suie' }); Object.assign(PALIER_SPHERE, { cire: 11, suie: 11 });
/* la coque de cire : une coquille d'ivoire qui coule, puis eclate en morceaux */
const MAT_CIRE = () => new T.MeshToonMaterial({ color: '#f3e6c6', gradientMap: grad, transparent: true, opacity: 0.74, flatShading: true, emissive: '#c9a45a', emissiveIntensity: 0.25, depthWrite: false });
function coqueDeCire(duree) {
  const g = new T.Group(), m = MAT_CIRE(), corps = new T.Mesh(new T.IcosahedronGeometry(0.95, 1), m); corps.scale.y = 1.15; g.add(corps);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, h = 0.3 + (i % 3) * 0.14, d = new T.Mesh(new T.CylinderGeometry(0.055, 0.1, h, 7), m), bout = new T.Mesh(new T.IcosahedronGeometry(0.1, 1), m); bout.position.y = -h / 2; d.add(bout); d.position.set(Math.cos(a) * 0.86, 0.32 - h / 2, Math.sin(a) * 0.86); g.add(d); } /* (les coulures) */
  const suivre = () => { const p = paysanMesh.position; g.position.set(p.x, p.y + 0.85, p.z); };
  fxVie(g, duree, (k) => { suivre(); const nait = Math.min(1, k * duree / 0.18), tremble = k > 0.82 ? 0.02 * Math.sin(k * duree * 70) : 0; g.scale.setScalar((0.6 + 0.4 * nait) * (1 + tremble)); m.opacity = 0.74 * nait;
    if (k >= 1 && !g.userData.fini) { g.userData.fini = true; eclatsDeCire(g.position); } });
  const p = paysanMesh.position; emettre(FX_LUM, 16, { x: p.x, y: p.y + 0.8, z: p.z, r: 1, dv: 1.4, vie: [0.3, 0.6], taille: [0.14, 0.02], c: ['#fff4cf', '#ffc861'], a: 1 });
}
function eclatsDeCire(o) {
  const m = new T.MeshToonMaterial({ color: '#f3e6c6', gradientMap: grad, flatShading: true });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, e = new T.Mesh(new T.TetrahedronGeometry(0.1 + (i % 4) * 0.035), m), x0 = o.x + Math.cos(a) * 0.8, z0 = o.z + Math.sin(a) * 0.8, y0 = o.y + (i % 3 - 1) * 0.35, v = 1.6 + (i % 5) * 0.35;
    fxVie(e, 0.7, (k) => { const t = k * 0.7; e.position.set(x0 + Math.cos(a) * v * t, y0 + 2.2 * t - 6 * t * t, z0 + Math.sin(a) * v * t); e.rotation.set(t * 9 + i, t * 7, 0); e.scale.setScalar(1 - k * k); }); }
  emettre(FX_LUM, 10, { x: o.x, y: o.y, z: o.z, r: 0.8, dv: 2, vie: [0.25, 0.5], taille: [0.12, 0.02], c: ['#ffffff', '#ffc861'], a: 1 });
}
function majCireP12(dt) {
  const c = combat; if (!c || c.fin || !paysanMesh || !spherePortee('cire')) return;
  if (c.cireCd > 0) { c.cireCd -= dt; return; } const A = ATOUTS_P12.cire;
  if (!(c.pv > 0) || c.deroute != null || c.pv >= c.pvMax * A.seuil) return;
  c.cireCd = A.recharge; c.invincible = Math.max(c.invincible || 0, A.duree); const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * A.soin); if (c.st) c.st.soins += c.pv - a0; coqueDeCire(A.duree); son('boire');
  const p = paysanMesh.position; chiffre('Coque de cire !', new T.Vector3(p.x, p.y + 2.2, p.z), 'perso'); chiffre('+' + Math.round(c.pv - a0), new T.Vector3(p.x, p.y + 1.7, p.z), 'soin'); majCombatHud();
}
/* la soif de la Sphere de Suie */
const bonusSuie = (c) => (c && c.suieN > 0 && spherePortee('suie') ? Math.min(ATOUTS_P12.suie.max, c.suieN * ATOUTS_P12.suie.par) : 0);
function tueSuieP12(c) { const A = ATOUTS_P12.suie, avant = bonusSuie(c); c.suieN = Math.min(Math.round(A.max / A.par), (c.suieN || 0) + 1); c.suieT = A.duree; const v = bonusSuie(c), p = paysanMesh.position;
  if ((v >= 0.1 && avant < 0.1) || (v >= A.max && avant < A.max)) chiffre('Suie +' + Math.round(v * 100) + ' %', new T.Vector3(p.x, p.y + 2.2, p.z), 'perso'); }
function majSuieP12(dt) {
  const c = combat; if (!c || c.fin || !paysanMesh || !(c.suieN > 0)) return; c.suieT -= dt; if (c.suieT <= 0 || !spherePortee('suie')) { c.suieN = 0; return; }
  c.suieFx = (c.suieFx || 0) - dt; if (c.suieFx > 0) return; const v = bonusSuie(c); c.suieFx = 0.28 - v; const p = paysanMesh.position; /* (des volutes violettes et des braises vertes a ses pieds, plus il en a abattu plus il y en a) */
  emettre(FX_FUM, 1, { x: p.x + fxEntre(-0.3, 0.3), y: p.y + 0.15, z: p.z + fxEntre(-0.3, 0.3), v: [0, 0.9, 0], vie: [0.5, 0.8], taille: [0.2, 0.5], c: ['#4a3568', '#2a2238'], a: 0.35, frein: 1, entree: 0.1 });
  emettre(FX_LUM, 1, { x: p.x + fxEntre(-0.35, 0.35), y: p.y + 0.3, z: p.z + fxEntre(-0.35, 0.35), v: [0, 1.3, 0], vie: [0.4, 0.7], taille: [0.09, 0.02], c: ['#8dff6a', '#b08cff'], a: 0.9 });
}
/* LES DEUX RELIQUES SONT VIVANTES (24/12/2026) : la bougie de la Sphere de Cire brule d'une vraie flamme (la meme que les torches de l'Arene), sa cire goutte et sa lame tourne ; la Sphere de Suie fait tourner ses
   rouages, cherche du regard le monstre le plus proche, remue ses pattes et fume par son tuyau. Les morceaux du modele (« pan.scie », « pan.rouagea »...) gardent leur nom dans le fichier */
const vers = (a, e, d) => { const A = a * Math.PI / 180, B = e * Math.PI / 180; return new T.Vector3(Math.sin(A) * Math.cos(B), Math.sin(B), Math.cos(A) * Math.cos(B)).multiplyScalar(d || 1); };
const TOURNE_P12 = { panscie: [new T.Vector3(0, 0.985, 0.174), new T.Vector3(0, -0.2, 0), 0.9], panrouagea: [vers(-6, 4), vers(-6, 4, 0.42), 0.5], panrouageb: [vers(188, 6), vers(188, 6, 0.5), -2.2], panrouagec: [vers(-92, 2), vers(-92, 2, 0.47), 1.6] }; /* (l'axe, le centre, les tours) */
const RELIQUE_VIE = { modele: null, noeuds: {}, flamme: null, t: 0, fum: 0, gt: 0, gx: 0, gy: 0, vx: 0, vy: 0, change: 0 };
const pivoterP12 = (m, q, c) => { m.quaternion.copy(q); m.position.copy(c).sub(c.clone().applyQuaternion(q)); };
function vivreReliqueP12(dt) {
  const V = RELIQUE_VIE, cle = SPH.cle, m = SPH.modele; if ((cle !== 'cire' && cle !== 'suie') || !SPH.g || !m || !SPH.g.visible || (typeof enPause !== 'undefined' && enPause)) return; if (dt > 0.1) dt = 0.1; V.t += dt; const t = V.t, q = new T.Quaternion();
  if (V.modele !== m) { V.modele = m; V.noeuds = {}; V.flamme = null; m.traverse((o) => { const n = (o.name || '').replace(/[._]/g, '').toLowerCase(); if (/^pan/.test(n) && !V.noeuds[n]) V.noeuds[n] = o; if (o.isMesh && o.name !== 'contour-b' && o.material.emissive) { const brille = /^pan(lueur|feu)/.test(n); o.material.emissiveIntensity = brille ? 0.55 : 0.04; if (!brille) o.material.color.set(cle === 'cire' ? '#f1e6d2' : '#dfe0e6'); } }); /* (les couleurs du modele, pas delavees : seuls l'oeil, le venin, la rune et la cire fondue brillent) */
    if (cle === 'cire') { V.flamme = flammeVivante(m, new T.Vector3(0.015, -0.12, 0), { h: 0.98, pal: 'orange', braises: 3, halo: 1.7 }); if (SPH.halo) SPH.halo.position.y = 0.12; /* (la flamme part de la mèche, au fond de la boule : on la voit par les trous, elle sort par le haut) */ } }
  const N = V.noeuds; for (const n in TOURNE_P12) if (N[n]) { const [axe, c, v] = TOURNE_P12[n]; pivoterP12(N[n], q.setFromAxisAngle(axe, t * v), c); }
  if (cle === 'cire') { if (V.flamme) V.flamme.maj(dt, null, t);
    if (N.pangoutte) { V.gt = (V.gt + dt / 1.9) % 1; const k = V.gt, g = N.pangoutte, f = Math.max(0, k - 0.55) / 0.45, s = k < 0.55 ? 0.15 + 0.85 * k / 0.55 : f > 0.75 ? Math.max(0.01, 1 - (f - 0.75) * 4) : 1; g.scale.setScalar(s); g.position.y = (1 - s) * -0.84 + (k < 0.55 ? 0.05 : 0.05 - 1.5 * f * f); } return; } /* (une goutte de cire grossit au bout, se decroche, tombe) */
  let but = null, bd = 9; if (combat && !combat.fin) combat.monstres.forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - SPH.g.position.x, o.z - SPH.g.position.z); if (d < bd) { bd = d; but = o; } }); /* (l'oeil : le monstre le plus proche, sinon il regarde ailleurs de temps en temps) */
  if (but) { const l = m.worldToLocal(new T.Vector3(but.x, SPH.g.position.y - 0.4, but.z)); V.vx = Math.max(-0.2, Math.min(0.2, Math.atan2(l.x, Math.max(0.2, l.z)) * 0.3)); V.vy = 0.08; } else if ((V.change -= dt) < 0) { V.change = 0.8 + Math.random() * 1.8; V.vx = (Math.random() - 0.5) * 0.36; V.vy = (Math.random() - 0.5) * 0.2; }
  const kv = 1 - Math.exp(-dt * 12); V.gx += (V.vx - V.gx) * kv; V.gy += (V.vy - V.gy) * kv; q.setFromEuler(new T.Euler(V.gy, V.gx, 0)); ['panfente', 'panfeu'].forEach((n) => { if (N[n]) N[n].quaternion.copy(q); });
  ['a', 'b', 'c'].forEach((x, i) => { const p = N['panpatte' + x]; if (!p) return; const A = [-58, 58, 180][i] * Math.PI / 180, b = Math.sin(t * 2.6 + i * 2.1) * 0.13 + (but ? 0.16 : 0); pivoterP12(p, q.setFromAxisAngle(new T.Vector3(Math.cos(A), 0, -Math.sin(A)), -b), new T.Vector3(0.2 * Math.sin(A), -0.36, 0.2 * Math.cos(A))); });
  if ((V.fum += dt) > 0.3) { V.fum = 0; const p = m.localToWorld(new T.Vector3(-0.275, 0.7, -0.445)); emettre(FX_FUM, 1, { x: p.x, y: p.y, z: p.z, v: [0, 0.55, 0], dv: 0.12, vie: [0.6, 0.9], taille: [0.1, 0.3], c: ['#4a3f5c', '#6b5c80'], a: 0.55, frein: 1, entree: 0.08 }); }
}
{ const as = animerSphere; animerSphere = function (dt) { const r = as.apply(this, arguments); vivreReliqueP12(dt); return r; }; }

/* ---------- les coups donnes et recus ---------- */
{ const bl = blesser; let dedans = false; blesser = function (mo, n, gros, src) { const c = combat;
    if (dedans || !c || c.fin || !mo || mo.etat !== 'actif' || typeof n !== 'number' || !(n > 0)) return bl.apply(this, arguments);
    const b = src == null ? bonusSuie(c) : 0; if (b) n = Math.max(1, Math.round(n * (1 + b)));
    dedans = true; let r; try { r = bl.call(this, mo, n, gros, src); } finally { dedans = false; }
    if (mo.etat !== 'actif' && mo.pv <= 0 && combat === c && !c.fin && !(mo.d && mo.d.sansButin) && !mo.suieVu && spherePortee('suie')) { mo.suieVu = true; tueSuieP12(c); }
    return r; }; }
/* ---------- la boucle du combat ---------- */
{ const mc = majCombat; majCombat = function (dt) { const r = mc.apply(this, arguments); try { if (combat && !combat.fin) { majCireP12(dt); majSuieP12(dt); } } catch (e) { if (!majCombat.err) { majCombat.err = true; console.error('atouts du palier 12 :', e); } } return r; }; }
/* le carnet d'aide */
if (typeof LECONS_AIDE !== 'undefined') { const F = LECONS_AIDE.find((x) => x.id === 'reliques'); if (F) F.pages.push(() => 'La <em>Sphère de Cire</em> : ' + INFOS_RELIQUES.cire.effet() + ' La <em>Sphère de Suie</em> : ' + INFOS_RELIQUES.suie.effet() + ' Elles tombent sur les deux chefs de la vague 120.'); }
}
