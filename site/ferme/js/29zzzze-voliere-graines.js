'use strict';
/* LA VOLIERE NOURRIE AUX GRAINES (24/12/2026, par Discord : « refonte de la voliere a tofu, on doit les nourrir avec les graines du debut pour que ca produise des plumes,
   et en fonction des graines ca produit juste plus vite, et on peut mettre plus de tofu aussi », Mathieu). Derriere SORTIE_P12 : son compte seulement.
   - une mangeoire : chaque repas dure 10 min et coute 1 grain par Tofu ; sans repas, plus de plumes ;
   - la graine donne le rythme des plumes : Ble x1, Orge x1,25, Avoine x1,5, Seigle x2. Les Tofus dores mangent aussi, mais gardent leur rythme (une Plume doree vaut dix fois l'autre) ;
   - deux fois plus de Tofus a chaque niveau (4, 8, 12, 16 et 20), et 3 plumes en attente par Tofu au lieu de 2 ;
   - ils ne mangent plus quand toutes leurs plumes attendent : un repas ne se perd jamais ; avec la mangeoire automatique des Bouftous, ils se servent en Ble tout seuls.
   Le temps des plumes passe par tempsVoliere (06-temps.js). Modele de la mangeoire : blender/decos-v2/decos/mangeoire_tofu.py */
const GRAINS_TOFU = [{ id: 'ble', vit: 1, coul: '#f3c03c' }, { id: 'orge', vit: 1.25, coul: '#e9d9a0' }, { id: 'avoine', vit: 1.5, coul: '#f7ecc4' }, { id: 'seigle', vit: 2, coul: '#b98a45' }];
const VOLIERE_GRAINES = { repas: 10 * MIN, places: 2, attente: 3, reserve: (n) => 4 + 2 * n };
if (SORTIE_P12) {
VOLIERE_K.places = VOLIERE_GRAINES.places; VOLIERE_K.attente = VOLIERE_GRAINES.attente;
const grainDe = (id) => GRAINS_TOFU.find((g) => g.id === id) || GRAINS_TOFU[0], fmtVit = (v) => '×' + String(v).replace('.', ',');
const mangeV = () => { const v = S_.voliere; if (!v.file) { v.file = ['ble', 'ble', 'ble']; v.reste = 0; v.en = null; } return v; }; /* (trois repas de Ble offerts la premiere fois : personne ne trouve sa voliere arretee) */
const reserveVol = () => VOLIERE_GRAINES.reserve(nivBat('voliere')), prixRepas = () => Math.max(1, S_.tofus);
const ontFaim = () => { const v = mangeV(); return S_.tofus > 0 && !(v.reste > 0) && !v.file.length && !(niv('mangeoire') && (S_.grange.ble || 0) >= prixRepas()); };
/* ---------- le temps : la mangeoire se vide, les plumes viennent a la vitesse de la graine ---------- */
tempsVoliere = function (dt) {
  const v = mangeV(), nD = Math.min(S_.tofusDores || 0, S_.tofus), nN = S_.tofus - nD, mx = plumesParTofu();
  const bN = nN > 0 && v.plumes < nN * mx ? ((nN * mx - v.plumes) * CADENCE_PLUME - (v.accu || 0)) / nN : 0, bD = nD > 0 && (v.plumesD || 0) < nD * mx ? ((nD * mx - (v.plumesD || 0)) * CADENCE_PLUME - (v.accuD || 0)) / nD : 0;
  let eN = 0, eD = 0;
  for (let k = 0; k < 400 && dt > 0.5 && (eN < bN || eD < bD); k++) {
    if (!(v.reste > 0)) {
      let g = v.file.shift(); if (!g && niv('mangeoire') && (S_.grange.ble || 0) >= prixRepas()) { g = 'ble'; S_.grange.ble -= prixRepas(); }
      if (!g) { v.en = null; break; } v.en = g; v.reste = VOLIERE_GRAINES.repas;
    }
    const s = grainDe(v.en).vit, t = Math.min(dt, v.reste, Math.max(eN < bN ? (bN - eN) / s : 0, eD < bD ? bD - eD : 0) + 1);
    eN += t * s; eD += t; v.reste -= t; dt -= t; if (v.reste <= 0) { v.reste = 0; if (!v.file.length) v.en = null; }
  }
  return [eN, eD]; };
/* ---------- remplir la mangeoire ---------- */
function servirGrain(id) {
  const v = mangeV(), g = PAR_ID[id], p = prixRepas(), st = S_.grange[id] || 0, libres = reserveVol() - v.file.length, n = Math.min(libres, Math.floor(st / p));
  if (!S_.tofus) { toast('Ta volière est vide : capture d\'abord un Tofu au filet.'); return; }
  if (libres <= 0) { toast('La mangeoire est déjà pleine.'); return; }
  if (n <= 0) { toast('Il te faut ' + p + ' ' + g.nom + ' par repas, un par Tofu : tu en as ' + st + '.', 'alerte'); return; }
  S_.grange[id] -= n * p; for (let i = 0; i < n; i++) v.file.push(id); son('grainsTofu');
  toast(n + ' repas ' + de(g.nom) + ' dans la mangeoire : ' + dureeLisible(n * VOLIERE_GRAINES.repas) + ' de plumes' + (grainDe(id).vit > 1 ? ', ' + fmtVit(grainDe(id).vit) + ' plus vite' : '') + '.', 'or');
  sauver(); rendreGrange(); rassemblerTofus(); rendreCasesBulles(); if (modaleOuverte === 'voliere') ouvrirVoliere();
}
document.addEventListener('click', (e) => { const x = e.target.closest && e.target.closest('[data-grain-tofu]'); if (x && S_ && !x.disabled) servirGrain(x.dataset.grainTofu); });
/* ---------- la fenetre ---------- */
ouvrirVoliere = function () {
  const v = mangeV(), nD = Math.min(S_.tofusDores || 0, S_.tofus), mx = plumesParTofu(), max = Math.max(1, (S_.tofus - nD) * mx), cap = capaciteVoliere(), pD = v.plumesD || 0, faim = ontFaim(), enc = grainDe(v.en || v.file[0]), nRep = v.file.length, reste = v.reste + nRep * VOLIERE_GRAINES.repas;
  const img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">', etat = (cls, t, w) => '<div class="arn-etat' + (cls ? ' ' + cls : '') + '"><small>' + t + '</small><b>' + w + '</b></div>', plein = v.plumes >= max && pD >= nD * mx;
  const suite = !S_.tofus ? '' : faim ? 'Tes Tofus ont faim : remplis la mangeoire.' : v.plumes >= max ? 'Plus de place : ramasse-les.' : 'La prochaine dans ' + dureeLisible(Math.max(1000, (CADENCE_PLUME - v.accu) / Math.max(1, S_.tofus - nD) / enc.vit)) + '.';
  const etats = '<div class="arn-etats">' + etat('', 'Tofus', S_.tofus + ' sur ' + cap) + etat(faim ? 'mauvais' : 'bon', 'Repas', !S_.tofus ? 'aucun' : faim ? 'Ils ont faim' : plein ? 'Ils se reposent' : PAR_ID[enc.id].nom) + etat('', 'Plumes', fmtVit(faim ? 0 : enc.vit)) + etat(faim ? 'mauvais' : '', 'Mangeoire', reste > 0 ? dureeLisible(reste) : faim ? 'vide' : 'Blé auto') + '</div>';
  const plumes = '<div class="vl-plumes" style="--p:' + Math.min(1, v.plumes / max).toFixed(3) + '"><div class="vl-rond"><span>' + img('plume') + '</span></div><div><div><span class="vl-titre">Plumes de Tofu</span><b class="vl-nb">' + v.plumes + ' / ' + max + '</b></div><div class="vl-l2">' + suite + '</div>' +
    (nD ? '<div class="vl-l2 vl-or">' + img('plume_doree') + pD + ' / ' + nD * mx + ' dorée' + (nD * mx > 1 ? 's' : '') + '</div>' : '') + '</div><button class="btn kamas" data-plumes' + (v.plumes || pD ? '' : ' disabled') + '>Ramasser</button></div>';
  const cases = '<div class="vg-file" aria-label="Repas dans la mangeoire">' + Array.from({ length: reserveVol() }, (_, k) => { const g = v.file[k]; return '<i' + (g ? ' class="on" style="--g:' + grainDe(g).coul + '"' : '') + '></i>'; }).join('') + '<b>' + nRep + ' / ' + reserveVol() + ' repas</b></div>';
  const tuiles = GRAINS_TOFU.filter((g) => !PAR_ID[g.id].retire || (S_.grange[g.id] || 0) > 0).map((g) => { const c = PAR_ID[g.id], st = S_.grange[g.id] || 0, ok = c.retire || debloquee(c), /* (l'Orge, retiree le 28/12 : jusqu'au bout du stock) */ p = prixRepas(), assez = st >= p;
    return '<button class="enc-ration vg-grain' + (v.en === g.id ? ' choisie' : '') + (ok && assez ? '' : ' manque') + '" data-grain-tofu="' + g.id + '"' + (ok && S_.tofus ? '' : ' disabled') + '>' + (v.en === g.id ? '<em>Servi</em>' : '') + img(g.id) + '<b>' + c.nom + '</b><i>' + (ok ? fmt(st) + ' en stock' : 'niveau ' + c.niv) + '</i><span class="enc-donne vg-vit">' + img('plume') + '<span>' + fmtVit(g.vit) + '</span></span></button>'; }).join('');
  const tofus = Array.from({ length: cap }, (_, k) => k < S_.tofus ? '<div class="vl-tofu' + (k < nD ? ' dore' : '') + '"><span>' + img('tofu') + '</span><b>' + nomTofu(k) + '</b>' + (k < nD ? '<small>doré</small>' : '') + '</div>' : '<div class="vl-tofu libre"><span></span><b>place libre</b></div>').join('');
  ouvrirModale('voliere', entete('Volière à Tofus') + (degatsBat('voliere') ? artPv('voliere') : '') + etats +
    (S_.tofus ? plumes : '<p class="hdv-aide">La volière est vide. Achète des filets de capture à l\'HDV : quand un Tofu picore un champ ou se pose dans l\'herbe, touche-le pour l\'attraper.</p>') +
    '<div class="hdv-section">La mangeoire</div><p class="enc-aide">Touche une graine pour remplir : un repas dure ' + dureeLisible(VOLIERE_GRAINES.repas) + ' et coûte ' + prixRepas() + ' grain' + (prixRepas() > 1 ? 's' : '') + ' (un par Tofu).</p>' + cases + '<div class="enc-rations">' + tuiles + '</div>' +
    '<details class="vg-aide"><summary>Comment ça marche</summary><p>Sans repas, pas de plumes. Plus la graine est bonne, plus elles viennent vite. Les Tofus dorés mangent aussi, mais gardent leur rythme. Quand toutes les plumes attendent, ils arrêtent de manger : rien ne se perd.' + (niv('mangeoire') ? ' Ta mangeoire automatique leur sert du Blé de la grange quand la leur est vide.' : '') + '</p></details>' +
    '<div class="hdv-section">Tes Tofus : ' + S_.tofus + ' sur ' + cap + (nD ? ', dont ' + nD + ' doré' + (nD > 1 ? 's' : '') : '') + '</div><div class="vl-grille">' + tofus + '</div>' + lignesAmelio(['voliere'], 'Agrandir la volière'));
};
{ const st = document.createElement('style'); st.textContent = '.vg-file{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin:0 0 9px}.vg-file i{width:17px;height:22px;border-radius:5px 5px 8px 8px;background:rgba(0,0,0,.28);border:2px solid rgba(0,0,0,.35)}.vg-file i.on{background:var(--g);border-color:#fff6;box-shadow:inset 0 -5px 0 rgba(0,0,0,.18)}.vg-file b{font:800 .74rem/1 var(--f-texte);margin-left:4px}' +
  '.vg-grain:disabled{opacity:.5;cursor:default}.vg-vit{display:flex!important;flex-direction:row!important;align-items:center;justify-content:center;gap:4px}.vg-vit img{width:18px!important;height:18px!important}.vg-vit span{font:800 .86rem/1 var(--f-texte)!important;color:var(--or)!important}.vg-aide{margin:8px 0 0;font:700 .74rem/1.4 var(--f-texte)}.vg-aide summary{cursor:pointer;color:var(--or)}.vg-aide p{margin:5px 0 0}'; document.head.appendChild(st); }
/* ---------- la bulle : ils ont faim ---------- */
bulleVoliereFaim = () => (ontFaim() && !combat ? 'Tes Tofus ont faim : remplis la mangeoire' : null);
/* ---------- la mangeoire en 3D, dans chaque voliere ---------- */
let mangeoires3D = [], charge3D = null;
const NIV_GRAIN = () => { const v = mangeV(); return Math.min(1, ((v.reste > 0 ? v.reste / VOLIERE_GRAINES.repas : 0) + v.file.length) / reserveVol()); };
function grainsDans(g) { /* le grain du bocal, et celui de l'auge, a la couleur de la graine servie */
  const coul = new T.MeshToonMaterial({ color: '#f3c03c', gradientMap: grad }), b = new T.Mesh(new T.CylinderGeometry(0.19, 0.17, 1, 14), coul), a = new T.Mesh(new T.RingGeometry(0.17, 0.335, 20), coul), H = new T.Group();
  a.rotation.x = -Math.PI / 2; a.position.y = 0.165; H.add(b, a);
  for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283 + (i % 3) * 0.2, r = 0.2 + (i % 4) * 0.032, s = new T.Mesh(new T.IcosahedronGeometry(0.026, 0), coul); s.scale.set(1.5, 0.8, 1); s.rotation.y = t * 3; s.position.set(Math.cos(t) * r, 0.172, Math.sin(t) * r); a.add(s); s.position.set(Math.cos(t) * r, Math.sin(t) * r, 0.008); }
  g.add(H); g.userData.grain = { b, a, coul }; }
function majGrain3D() { if (!S_ || !S_.voliere) return; const q = NIV_GRAIN(), v = mangeV(), id = v.en || v.file[0];
  mangeoires3D.forEach((g) => { const G = g.userData.grain; if (!G) return; const h = 0.5 * q; G.b.visible = h > 0.01; G.b.scale.y = Math.max(0.01, h); G.b.position.y = 0.335 + h / 2; G.a.visible = q > 0; if (id) G.coul.color.set(grainDe(id).coul); }); }
const placeMangeoire = (nv) => { const [W, D] = VOLIERE_DIM[nv] || VOLIERE_DIM[1]; return nv === 1 ? [-W * 0.45, D * 0.3, 0.46] : [-W * 0.22, D * 0.12, 0.62 + nv * 0.05]; };
VOLIERE_K.mangeoire = (nv) => { const [x, z, k] = placeMangeoire(nv); return [x, z, 0.44 * k]; }; /* (aucun Tofu ne niche dans la mangeoire : placesVoliere, 11-ferme-3d.js) */
function poserMangeoires() {
  mangeoires3D.forEach((m) => scene.remove(m)); mangeoires3D = []; if (!volieresMesh.length) return;
  if (!MODELES.mangeoireTofu) { if (!charge3D) charge3D = chargerGlb('assets/modeles/jeu/mangeoire-tofu.glb?v=' + VERSION_MODELES).then((G) => { MODELES.mangeoireTofu = habillerSalle(G, 'meubles'); poserMangeoires(); }).catch(() => { charge3D = null; }); return; }
  const nv = nivBat('voliere'), K = MODELES.voliereK || 1, C = nv === 1 && MODELES.voliereC ? MODELES.voliereC : { x: 0, z: 0 }, [mx, mz, k] = placeMangeoire(nv);
  volieresMesh.forEach((v) => { const e = v.scale.x, m = marquer(MODELES.mangeoireTofu.clone(true), v.userData.cellule || 'm2_0'), [ox, oz] = tourne((mx - C.x) * K * e, (mz - C.z) * K * e, v.rotation.y);
    m.scale.setScalar(k * K * e); m.position.set(v.position.x + ox, v.position.y + 0.05 * K * e, v.position.z + oz); m.rotation.y = v.rotation.y; grainsDans(m); scene.add(m); mangeoires3D.push(m); });
  majGrain3D(); }
{ const rtv = rendreTofusVoliere; rendreTofusVoliere = function () { const r = rtv.apply(this, arguments); try { poserMangeoires(); } catch (e) { console.error(e); } return r; }; }
setInterval(() => { if (S_ && mangeoires3D.length && lieu === 'ferme') majGrain3D(); }, 1500);
/* au repas, les Tofus accourent autour de l'auge, picorent un moment, puis chacun retourne a sa place */
function rassemblerTofus() {
  if (!mangeoires3D.length) return; const n = tofusVoliere.length, par = Math.min(9, n);
  tofusVoliere.forEach((t, i) => { const v = t.userData.vie; if (!v || i >= par * mangeoires3D.length) return; const m = mangeoires3D[i % mangeoires3D.length], r = 0.46 * m.scale.x, a = (Math.floor(i / mangeoires3D.length) / par) * 6.283 + m.rotation.y;
    if (!v.chez) v.chez = [v.x0, v.z0, v.ry0]; const aller = (x, z, cap) => { const d = Math.hypot(x - v.x, z - v.z); v.geste = 'marche'; v.t = 0; v.ry1 = v.ry; v.ax = v.x; v.az = v.z; v.bx = x; v.bz = z; v.cap = Math.atan2(x - v.x, z - v.z); v.sauts = Math.max(2, Math.round(d / 0.12)); v.d = 0.25 + Math.max(0.5, d * 0.9); v.x0 = x; v.z0 = z; v.ry0 = cap; };
    const x = m.position.x + Math.sin(a) * r, z = m.position.z + Math.cos(a) * r; setTimeout(() => aller(x, z, a + Math.PI), i * 70); clearTimeout(v.retour); v.retour = setTimeout(() => { if (t.parent && v.chez) { aller(v.chez[0], v.chez[1], v.chez[2]); v.chez = null; } }, 9000 + i * 160); }); }
/* ---------- les textes ---------- */
{ const V = AMELIOS.find((x) => x.id === 'voliere'); if (V) V.desc = V.desc.replace('Deux places de plus à chaque niveau : 4, 6, 8 puis 10 Tofus.', 'Quatre places de plus à chaque niveau : 8, 12, 16 puis 20 Tofus, et une mangeoire plus grande.');
  PALIERS_BAT.voliere = PALIERS_BAT.voliere.map((t) => t.replace(/(\d+) Tofus/, (_, n) => 2 * n + ' Tofus')); GAINS.voliere.stats[0][2] = [4, 8, 12, 16, 20]; GAINS.voliere.stats.push(['repas', 'Repas dans la mangeoire', [1, 2, 3, 4, 5].map((n) => VOLIERE_GRAINES.reserve(n))]); GAINS.voliere.role = 'Nourris tes Tofus capturés : ils donnent des plumes.';
  if (typeof LECONS_AIDE !== 'undefined') { const F = LECONS_AIDE.find((x) => x.id === 'tofus'); if (F) F.pages.push(() => 'Tes Tofus ne donnent des plumes que <em>le ventre plein</em>. Remplis la mangeoire de la volière : ' + GRAINS_TOFU.map((g) => PAR_ID[g.id].nom + ' ' + fmtVit(g.vit)).join(', ') + '. Un repas dure ' + dureeLisible(VOLIERE_GRAINES.repas) + ' et coûte un grain par Tofu.'); } }
window.ESSAI_VOLIERE = { mangeV, servirGrain, ontFaim, reserveVol, majGrain3D, get mesh() { return mangeoires3D; } };
}
