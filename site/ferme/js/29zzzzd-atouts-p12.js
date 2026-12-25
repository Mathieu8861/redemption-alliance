'use strict';
/* LES ATOUTS DU PALIER 12 (24/12/2026, par Discord : « Ok tres bien, mais le piege pas fan, on a deja un piege. Fais d'autres ameliorations et des fabrications,
   de nouvelles fleches si tu veux, et le reste aussi », Mathieu). Tout est derriere SORTIE_P12 : son compte seulement tant que le palier n'est pas sorti.
   - deux reliques : la Sphere de Cire (le Scieur) et la Sphere de Suie (l'Assassin), a cote des Marees et de la Couvee (29p-spheres-runiques.js) ;
   - deux bottes de fleches pour les tours, l'arbalete et le Pepito-Tron, fabriquees a l'atelier, posees avant un combat comme le Bouclier de carapace ;
   - la bombe de suie : un nuage qui cache le perso des tireurs, en plein combat.
   Modeles : blender/skins-v2/objets/o12*.py */
const ATOUTS_P12 = {
  cire: { seuil: 0.3, duree: 2, soin: 0.15, recharge: 60 }, /* (sous 30 % de vie : 2 s sans prendre un coup, et 15 % de la vie rendue ; une fois par minute) */
  suie: { par: 0.02, max: 0.2, duree: 6 }, /* (+2 % de degats par monstre abattu, 20 % au plus ; tout retombe apres 6 s sans en abattre) */
  ardente: { part: 0.6, duree: 3 }, /* (la brulure : 60 % du coup en plus, sur 3 s) */
  suieTir: { moins: 0.15, duree: 3 }, /* (un monstre touche par une fleche de suie tape 15 % moins fort pendant 3 s) */
  bombe: { rayon: 2.2, duree: 4, recharge: 18 } };
const BOTTES_P12 = { ardente: { nom: 'Flèches ardentes', stock: 'bottesArdentes', ico: 'fleche-ardente', couleur: '#ff8a2a' }, suie: { nom: 'Flèches de suie', stock: 'bottesSuie', ico: 'fleche-suie', couleur: '#7a5ab0' } };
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

/* ---------- 2. LES BOTTES DE FLECHES (S_.bottesArdentes, S_.bottesSuie en reserve ; S_.botteP12 : celle posee pour le prochain combat) ---------- */
RECETTES_DEV_ATELIER.push(
  { id: 'fleches_ardentes', nom: 'Flèches ardentes', donne: 1, stock: 'bottesArdentes', il: [['cire_cave', 6], ['plume', 10, ['plume_doree', 3]], ['ecorce_abraknyde', 2]], ico: 'fleche-ardente', minuscule: 'botte de flèches ardentes',
    desc: 'Une botte pour toute une vague : les flèches de tes tours, de ton arbalète et du Pépito-Tron mettent le feu. Chaque coup brûle ' + pcP12(ATOUTS_P12.ardente.part) + ' de dégâts en plus, sur ' + ATOUTS_P12.ardente.duree + ' s. Pose-la avant une vague (colonne Défense), une seule sorte à la fois.' },
  { id: 'fleches_suie', nom: 'Flèches de suie', donne: 1, stock: 'bottesSuie', il: [['suie_grasse', 6], ['plume', 10, ['plume_doree', 3]], ['os_chafer', 4]], ico: 'fleche-suie', minuscule: 'botte de flèches de suie',
    desc: 'Une botte pour toute une vague : un monstre touché par tes défenses est aveuglé et tape ' + pcP12(ATOUTS_P12.suieTir.moins) + ' moins fort pendant ' + ATOUTS_P12.suieTir.duree + ' s, sur toi comme sur tes bâtiments. Pose-la avant une vague (colonne Défense), une seule sorte à la fois.' },
  { id: 'bombe_suie', nom: 'Bombe de suie', donne: 2, stock: 'bombesSuie', il: [['suie_grasse', 5], ['dent_bwork', 2], ['laine', 4, ['laine_noire', 2]]], ico: 'bombe-suie', minuscule: 'bombes de suie', apres: '. Le bouton est à côté de ta vie pendant une vague.',
    desc: 'En pleine vague, un nuage de suie te cache ' + ATOUTS_P12.bombe.duree + ' s : tant que tu restes dedans, les monstres qui tirent de loin ne te voient plus (pas les boss). Une toutes les ' + ATOUTS_P12.bombe.recharge + ' s.' });
const ligneBotte = (k) => { const B = BOTTES_P12[k], n = S_[B.stock] || 0, posee = S_.botteP12 === k, autre = S_.botteP12 && !posee;
  return '<div class="vg-ligne' + (posee ? ' pris' : '') + '"><img src="assets/icones/' + B.ico + '.png?v=' + VERSION_MODELES + '" alt=""><span class="vg-txt">' + B.nom + '<small>' + (k === 'ardente' ? 'Tes défenses mettent le feu : +' + pcP12(ATOUTS_P12.ardente.part) + ' sur ' + ATOUTS_P12.ardente.duree + ' s' : 'Un monstre touché tape ' + pcP12(ATOUTS_P12.suieTir.moins) + ' moins fort') + '</small></span>' +
    (posee ? '<b class="vg-ok">✓ Posée</b>' : n && !autre ? '<button class="btn mini" data-poser-botte="' + k + '">Poser (' + fmt(n) + ')</button>' : n ? '<button class="btn mini discret" data-poser-botte="' + k + '">Changer (' + fmt(n) + ')</button>' : '<button class="btn mini discret" data-ouvrir-atelier>Fabriquer</button>') + '</div>'; };
{ const ab = avantBataille; avantBataille = function () { const h = ab.apply(this, arguments); if (typeof h !== 'string' || !niv('atelier')) return h; const fin = '</div></div>'; return h.endsWith(fin) ? h.slice(0, -fin.length) + ligneBotte('ardente') + ligneBotte('suie') + fin : h; }; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-poser-botte]'); if (!b || combat) return; const k = b.dataset.poserBotte, B = BOTTES_P12[k]; if (!B || !((S_[B.stock] || 0) > 0) || S_.botteP12 === k) return;
  if (S_.botteP12 && BOTTES_P12[S_.botteP12]) { const o = BOTTES_P12[S_.botteP12].stock; S_[o] = (S_[o] || 0) + 1; } /* (l'autre revient en reserve) */
  S_[B.stock]--; S_.botteP12 = k; son('niveau'); toast(B.nom + ' : tes tours et ton arbalète les tireront pendant la prochaine vague.', 'or'); sauver(); if (modaleOuverte === 'vagues') ouvrirVagues(); else if (typeof rafraichirAvantCombat === 'function') rafraichirAvantCombat(); });
/* prise au debut d'une vague : elle part avec elle */
const botteIci = () => { const c = combat; if (!c || c.fin || c.genre !== 'vague') return null; if (c.botteP12 === undefined) { c.botteP12 = BOTTES_P12[S_.botteP12] ? S_.botteP12 : null; S_.botteP12 = null; if (c.botteP12) sauver(); } return c.botteP12; };
window.couleurBotteP12 = () => { const k = botteIci(); return k ? BOTTES_P12[k].couleur : null; }; /* (la fleche des tours prend la couleur de la botte, 12-perso.js) */
function toucherBotte(mo, n) { const k = botteIci(); if (!k || !mo || mo.etat !== 'actif' || !(n > 0)) return; const y = mo.m ? mo.m.position.y + (mo.haut || 1) * 0.5 : 0.8;
  if (k === 'ardente') { const A = ATOUTS_P12.ardente, b = Math.max(1, Math.round(n * A.part / (A.duree * 2))); mo.bruleDeg = mo.brule > 0 ? Math.max(mo.bruleDeg || 0, b) : b; mo.brule = Math.max(mo.brule || 0, A.duree);
    emettre(FX_LUM, 5, { x: mo.x, y, z: mo.z, r: 0.25, v: [0, 1.6, 0], dv: 0.8, vie: [0.25, 0.5], taille: [0.2, 0.03], c: ['#fff0a0', '#ff8a2a', '#e8412e'], a: 1 }); }
  else { mo.suieT = ATOUTS_P12.suieTir.duree; emettre(FX_FUM, 3, { x: mo.x, y, z: mo.z, r: 0.25, v: [0, 0.6, 0], dv: 0.5, vie: [0.5, 0.9], taille: [0.3, 0.8], c: ['#3a2e4a', '#6a5a80'], a: 0.55, frein: 1.4, entree: 0.05 }); } }
const suieMoins = (mo) => (mo && mo.suieT > 0 ? 1 - ATOUTS_P12.suieTir.moins : 1);

/* ---------- les coups donnes et recus ---------- */
{ const bl = blesser; let dedans = false; blesser = function (mo, n, gros, src) { const c = combat;
    if (dedans || !c || c.fin || !mo || mo.etat !== 'actif' || typeof n !== 'number' || !(n > 0)) return bl.apply(this, arguments);
    const b = src == null ? bonusSuie(c) : 0; if (b) n = Math.max(1, Math.round(n * (1 + b)));
    dedans = true; let r; try { r = bl.call(this, mo, n, gros, src); } finally { dedans = false; }
    if (src === 'def') toucherBotte(mo, n);
    if (mo.etat !== 'actif' && mo.pv <= 0 && combat === c && !c.fin && !(mo.d && mo.d.sansButin) && !mo.suieVu && spherePortee('suie')) { mo.suieVu = true; tueSuieP12(c); }
    return r; }; }
{ const bp = blesserPerso; blesserPerso = function (n, mo) { const k = suieMoins(mo || blesserPerso.auteur); return k < 1 ? bp.call(this, Math.max(1, Math.round(n * k)), mo) : bp.apply(this, arguments); }; } /* (auteur : celui d'un tir de loin, 21-combat.js ; les batiments : degatsBatiment, 13-batiments-pv.js) */

/* ---------- 3. LA BOMBE DE SUIE ---------- */
let NUAGE_P12 = null;
const cacheSuie = () => { const N = NUAGE_P12; if (!N || N.c !== combat || !paysanMesh) return false; const p = paysanMesh.position; return Math.hypot(p.x - N.x, p.z - N.z) <= ATOUTS_P12.bombe.rayon; };
function lancerBombeSuie() {
  const c = combat, A = ATOUTS_P12.bombe; if (!c || c.fin || c.genre !== 'vague' || c.deroute != null || !paysanMesh) return;
  if (!((S_.bombesSuie || 0) > 0)) { toast('Plus de bombe de suie : fabrique-en à l\'atelier.', 'alerte'); return; }
  if (c.bombeCd > 0) { toast('Prochaine bombe de suie dans ' + Math.ceil(c.bombeCd) + ' s.'); return; }
  S_.bombesSuie--; c.bombeCd = A.recharge; const p = paysanMesh.position, x = p.x, z = p.z, y = p.y; NUAGE_P12 = { c, x, z, y, t: A.duree, fx: 0 }; son('sort'); onde(x, y + 0.06, z, A.rayon, '#6a5a80', 0.4);
  emettre(FX_FUM, 26, { x, y: y + 0.5, z, r: 0.6, v: [0, 0.7, 0], dv: 3.2, vie: [0.9, 1.6], taille: [0.7, 2], c: ['#2c2438', '#51445f', '#6a5a80'], a: 0.7, frein: 2.4, vrot: 1, entree: 0.04 });
  chiffre('Caché !', new T.Vector3(x, y + 2.2, z), 'perso'); sauver(); majBoutonBombe();
}
function majNuageP12(dt) {
  const c = combat; if (c && c.bombeCd > 0) { const a = Math.ceil(c.bombeCd); c.bombeCd -= dt; if (Math.ceil(c.bombeCd) !== a) majBoutonBombe(); }
  const N = NUAGE_P12; if (!N) return; N.t -= dt; if (N.t <= 0 || N.c !== c || !c || c.fin) { NUAGE_P12 = null; return; }
  if (!N.sol) { N.sol = new T.Mesh(GEO_DISQUE, new T.MeshBasicMaterial({ color: '#33254a', transparent: true, opacity: 0, depthWrite: false })); N.sol.rotation.x = -Math.PI / 2; const s0 = N.sol; fxVie(s0, ATOUTS_P12.bombe.duree, (k) => { s0.position.set(N.x, N.y + 0.05, N.z); s0.scale.setScalar(ATOUTS_P12.bombe.rayon * Math.min(1, k * 12)); s0.material.opacity = 0.42 * Math.min(1, (1 - k) * 5); }); } /* (l'ombre au sol : on voit jusqu'ou le nuage cache) */
  N.fx -= dt; if (N.fx > 0) return; N.fx = 0.09; const R = ATOUTS_P12.bombe.rayon, a = Math.random() * 6.283, q = (0.35 + 0.65 * Math.sqrt(Math.random())) * R * 0.95;
  emettre(FX_FUM, 3, { x: N.x + Math.cos(a) * q, y: N.y + 0.25 + Math.random() * 0.8, z: N.z + Math.sin(a) * q, r: 0.2, v: [0, 0.35, 0], dv: 0.25, vie: [0.9, 1.4], taille: [1, 1.9], c: ['#2e2440', '#6a5a80'], a: 0.62, frein: 1, vrot: 0.7, entree: 0.15 }); /* (le perso reste visible au milieu : la fumee est legere) */
}
{ const tm = tirMonstre; tirMonstre = function (mo, bat, caw) { if (!bat && !caw && mo && mo.d && !mo.d.boss && cacheSuie()) { if (!((mo.perduVu || 0) > performance.now())) { mo.perduVu = performance.now() + 1500; chiffre('?', new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1.6), mo.z), 'perso'); } return; } return tm.apply(this, arguments); }; }
function majBoutonBombe() {
  const c = combat, ici = !!(c && c.genre === 'vague' && !c.fin && ((S_.bombesSuie || 0) > 0 || c.bombeCd > 0)); let b = document.getElementById('b-bombe-suie'); if (!ici) { if (b) b.hidden = true; return; }
  if (!b) { const cadre = document.querySelector('#combat .combat-perso'); if (!cadre) return;
    cadre.insertAdjacentHTML('beforeend', '<button class="b-pots pot-labo" id="b-bombe-suie" data-info="Bombe de suie : ' + ATOUTS_P12.bombe.duree + ' s caché des monstres qui tirent de loin"><img src="assets/icones/bombe-suie.png?v=' + VERSION_MODELES + '" alt=""><b></b><em></em></button>');
    b = document.getElementById('b-bombe-suie'); b.addEventListener('click', (e) => { e.stopPropagation(); lancerBombeSuie(); }); }
  const n = S_.bombesSuie || 0, r = c.bombeCd > 0 ? Math.ceil(c.bombeCd) : 0; b.hidden = false; b.classList.toggle('vide', n <= 0); b.classList.toggle('attend', r > 0); b.querySelector('b').textContent = n; b.querySelector('em').textContent = r || '';
}
{ const mh = majCombatHud; majCombatHud = function () { const r = mh.apply(this, arguments); try { majBoutonBombe(); } catch (e) { /* rien */ } return r; }; }
/* la touche de la potion du labo sert ici a la bombe (la potion n'existe qu'au labo, la bombe qu'en vague) : clavier, bouton de souris et manette */
const enVagueP12 = () => !!(combat && combat.genre === 'vague' && !combat.fin);
window.potionEnVague = () => { if (enVagueP12()) lancerBombeSuie(); };
document.addEventListener('keydown', (e) => { if (e.repeat || !enVagueP12()) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return; if (typeof mnEtat !== 'undefined' && mnEtat.capture) return;
  if (typeof tchEst === 'function' ? tchEst('potion', e.code) : (e.key || '').toLowerCase() === POTIONS_LABO.touche) { e.preventDefault(); lancerBombeSuie(); } });
addEventListener('mousedown', (e) => { if (enVagueP12() && typeof TCH_SOURIS !== 'undefined' && TCH_SOURIS.includes(e.button) && !(mnEtat && mnEtat.capture) && tchEst('potion', 'Mouse' + e.button)) lancerBombeSuie(); }, true);
/* ---------- la boucle du combat ---------- */
{ const mc = majCombat; majCombat = function (dt) { const r = mc.apply(this, arguments); try { if (combat && !combat.fin) { botteIci(); majCireP12(dt); majSuieP12(dt); combat.monstres.forEach((m) => { if (m.suieT > 0) m.suieT -= dt; }); } majNuageP12(dt); } catch (e) { if (!majCombat.err) { majCombat.err = true; console.error('atouts du palier 12 :', e); } } return r; }; }
/* le carnet d'aide */
if (typeof LECONS_AIDE !== 'undefined') { const F = LECONS_AIDE.find((x) => x.id === 'reliques'); if (F) F.pages.push(() => 'La <em>Sphère de Cire</em> : ' + INFOS_RELIQUES.cire.effet() + ' La <em>Sphère de Suie</em> : ' + INFOS_RELIQUES.suie.effet() + ' Elles tombent sur les deux chefs de la vague 120.'); }
}
