'use strict';
/* LE PIEGE A DENTS (19/11/2026, version dev : mode test seulement). Mathieu, sur la maquette des fabrications de l'atelier : « piege a dents », « oui, comme
   la maquette ». Il se fabrique a l'atelier (20 Dents de Bwork, 10 Os de Chafer et 50 000 kamas pour 3 : « il faut plus de ressources et de kamas pour les
   crafts », Mathieu, 19/11) et se pose comme une decoration (Amenager, Mes decorations). En vague, le premier monstre qui passe dessus perd 15 % de sa vie
   et reste bloque 2 s ; le piege se referme (son modele ferme) ; trois pieges au plus se declenchent par vague, et tous se rearment a la vague suivante.
   Les boss et les demi-boss sont pris aussi, mais moins fort : 3 % de leur vie max et 1 s (« ca marche aussi sur les boss, pas les volants, le boss prend
   3 % hp max et 1 s de stun, ca permettra de faire le boss 110 qui est super rapide », Mathieu, 19/11). Les monstres volants passent au-dessus.
   Le monstre pris est etourdi : il ne bouge plus, n'attaque plus et ne lance plus de sort (majMonstre saute ce temps-la ; le Croco a ses propres
   deplacements, que le simple blocage de la marche n'arretait pas).
   Modele : blender/piege-dents.py (arme et referme), icone : icones-piege.html. Il n'existe que dans le mode test : ajoute a son entree. */
const PIEGE = { degats: 0.15, bloque: 2, boss: { degats: 0.03, bloque: 1 }, parVague: 3, rayon: 0.9 };
RECETTES_DEV_ATELIER.push({ id: 'piege_dents', nom: 'Piège à dents', donne: 3, kamas: 50000, deco: 'piege_dents', il: [['dent_bwork', 20], ['os_chafer', 10]], ico: 'deco-piege_dents',
  desc: 'Trois pièges à poser sur ta ferme (ils vont dans tes décorations). En vague, le premier monstre qui passe dessus perd 15 % de sa vie et reste étourdi 2 s (un boss : 3 % de sa vie et 1 s). Trois pièges au plus se déclenchent par vague, puis ils se réarment. Les monstres volants passent au-dessus.' });
let piegeCharge = null, piegeGab = null;
function chargerPiege() {
  if (piegeCharge) return piegeCharge;
  return (piegeCharge = chargerGlb('assets/modeles/jeu/piege-dents.glb?v=' + VERSION_MODELES).then((sc) => {
    versToon(sc, { normales: 0.01, sansContour: new Set(['dent', 'maillon', 'brin', 'signe']) });
    MODELES.deco_piege_dents = gabaritEchelle(sc, 'Deco_piege_dents', 1); MODELES.deco_piege_dents_ferme = gabaritEchelle(sc, 'Deco_piege_dents_ferme', 1); piegeGab = { a: MODELES.deco_piege_dents, f: MODELES.deco_piege_dents_ferme }; /* (17/12/2026 : gardes a part, le chargement des decorations remplacait MODELES.deco_piege_dents par un groupe vide, deco.glb n'ayant pas ce piege) */
    if (S_ && S_.cases.some((c) => c.type === 'deco' && c.deco === 'piege_dents')) construireDecos();
  }).catch(() => { piegeCharge = null; }));
}
const entrerModeTestPiege = entrerModeTest; entrerModeTest = function () {
  const r = entrerModeTestPiege.apply(this, arguments);
  if (MODE_TEST) ouvrirPiege();
  return r;
};
function ouvrirPiege() { DECOS.piege_dents = DECOS.piege_dents || { nom: 'Piège à dents', prix: 0, niv: 90, pr: 'le', atelier: true }; chargerPiege(); }
if (SORTIE_P11) ouvrirPiege(); /* (la sortie du palier 11 : avant le chargement de la partie, sinon ses pieges poses seraient perdus) */
/* le declenchement : toutes les 0,1 s pendant une vague a la ferme */
let piegesFermes = [], piegeCombat = null;
function rearmerPieges() { piegesFermes.forEach(({ m, o }) => { scene.remove(m); if (o) o.visible = true; }); piegesFermes = []; }
function fermerPiege(k) {
  const o = decosMesh.find((m) => m.parent === scene && m.userData && m.userData.cellule === k.id); if (!o || !MODELES.deco_piege_dents_ferme) return;
  const f = MODELES.deco_piege_dents_ferme.clone(true); f.position.copy(o.position); f.rotation.copy(o.rotation); f.traverse((q) => { q.raycast = () => {}; }); scene.add(f); o.visible = false; piegesFermes.push({ m: f, o });
}
setInterval(() => {
  try {
    if (PIEGE_POSE()) { piegesTick(); return; } /* (le nouveau systeme, 17/12/2026 : plus bas) */
    const c = combat; if (piegeCombat && piegeCombat !== c) { piegeCombat = null; rearmerPieges(); } /* (la vague finie : tous se rearment) */
    if (!p11Ouvert() || !c || c.fin || c.genre !== 'vague' || lieu !== 'ferme' || enPause) return;
    piegeCombat = c; const P = c.pieges || (c.pieges = { pris: new Set(), n: 0 }); if (P.n >= PIEGE.parVague) return;
    S_.cases.forEach((k) => {
      if (P.n >= PIEGE.parVague || k.type !== 'deco' || k.deco !== 'piege_dents' || P.pris.has(k.id)) return; const q = posCase(k);
      const mo = c.monstres.find((o) => o.etat === 'actif' && o.m && !o.d.vol && !o.plonge && Math.hypot(o.x - q.x, o.z - q.z) < PIEGE.rayon); if (!mo) return;
      const R = mo.d.boss || mo.d.demi ? PIEGE.boss : PIEGE; P.pris.add(k.id); P.n++; mo.piegeT = Math.max(mo.piegeT || 0, R.bloque); mo.bloqueT = Math.max(mo.bloqueT || 0, R.bloque);
      const pos = mo.m.position.clone(); pos.y += (mo.haut || 1) * 0.9;
      blesser(mo, Math.max(1, Math.round(mo.pvMax * R.degats)), true, 'def'); chiffre('Piège !', pos); try { son('touche'); } catch (e) { /* (sans le son) */ }
      fermerPiege(k);
    });
  } catch (e) { /* (avant le chargement de la ferme) */ }
}, 100);
/* l'etourdissement : le monstre pris saute son tour (ni marche, ni coup, ni sort) ; ses minuteries attendent avec lui */
const majMonstrePiege = majMonstre; majMonstre = function (mo, dt) { if (mo && mo.piegeT > 0 && mo.etat === 'actif' && combat && !combat.fin) { mo.piegeT -= dt; if (mo.piegeTenu && mo.m && mo.m.userData.anim) { try { majSquelette(mo, 0, dt); } catch (e) { /* rien */ } } /* (pris pour de bon : il se debat sur place, il ne se fige pas) */ return; } return majMonstrePiege.apply(this, arguments); };

/* LES PIEGES POSES AVANT LA VAGUE (17/12/2026, « les pièges aussi qu'on peut faire à l'atelier, c'est pas pratique, faudrait trouver un nouveau système »,
   « le fait que ce soit dans deco pour les placer etc, bizarre », Mathieu ; puis au formulaire : « avant le début de la vague, quand on est au moment où on prend
   nos potions, on sélectionne les flèches et le bouclier ou non, au même endroit il y a le piège avec un bouton Poser piège et on peut les placer avant le début
   de la vague », consommable, posé partout où l'on marche, le monstre pris reste bloqué dedans jusqu'à sa mort sans plus rien faire, un boss ou un demi-boss
   pris 2 s puis il casse le piège, trois au plus, même recette).
   Le piège ne passe plus par les décorations : la recette donne un stock (S_.pieges). Dans la fenêtre des vagues, colonne Défense, « Poser » ferme la fenêtre :
   on touche le sol pour en poser un (trois au plus sur la ferme), on touche un piège posé pour le reprendre, « Terminé » rouvre la fenêtre. Les pièges posés
   (S_.piegesPoses) attendent sur la ferme ; celui qui prend un monstre est perdu. Les pièges déjà posés en décoration, et ceux des décorations, reviennent dans
   le stock (une fois). Compte de Mathieu jusqu'à la sortie du 18/12 (AP_ICI) ; l'ancien système reste tel quel pour les autres. */
const PIEGE_POSE = () => typeof AP_ICI !== 'undefined' && AP_ICI;
const PIEGE2 = { degats: 0.15, boss: { degats: 0.03, bloque: 2 }, max: 3, rayon: 0.9, ecart: 0.7 };
if (PIEGE_POSE()) { const R = RECETTES_DEV_ATELIER.find((x) => x.id === 'piege_dents');
  if (R) { delete R.deco; R.stock = 'pieges'; R.minuscule = 'pièges à dents'; R.apres = '. Pose-les avant une vague : fenêtre des vagues, colonne Défense, « Poser ».';
    R.desc = 'Trois pièges à poser avant une vague (fenêtre des vagues, colonne Défense), là où passent les monstres. Le monstre qui marche dessus perd 15 % de sa vie et reste pris jusqu\'à sa mort, sans plus rien faire. Un boss ou un demi-boss : 3 % de sa vie et 2 s, puis il casse le piège. Trois pièges au plus sur ta ferme ; celui qui a pris un monstre est perdu. Les monstres volants passent au-dessus.'; } }
function migrerPieges() { /* les pieges des decorations reviennent dans le stock, une fois par sauvegarde */
  if (!S_ || !S_.perso || !S_.cases || S_.piegesMigres) return; let n = nbDecos('piege_dents'); if (S_.decos) delete S_.decos.piege_dents;
  S_.cases.forEach((c) => { if (c.type !== 'deco' || c.deco !== 'piege_dents') return; n++; c.type = 'libre'; ['deco', 'rotD', 'ile', 'orig'].forEach((x) => { delete c[x]; }); try { rendreCase(c.id); } catch (e) { /* rien */ } });
  S_.piegesMigres = true; if (!n) return; S_.pieges = (S_.pieges || 0) + n;
  try { construireDecos(); } catch (e) { /* rien */ } toast('Tes ' + n + ' piège' + (n > 1 ? 's' : '') + ' à dents ' + (n > 1 ? 'reviennent' : 'revient') + ' dans ton stock : ils se posent maintenant avant une vague (fenêtre des vagues, colonne Défense).', 'or'); sauver();
}
/* les pieges poses sur la ferme, armes */
let piegesMesh = [], piegesSig = '';
function construirePiegesPoses() {
  piegesMesh.forEach((m) => scene.remove(m)); piegesMesh = []; piegesSig = sigPieges(); if (!PIEGE_POSE() || !S_ || !piegeGab) return;
  (S_.piegesPoses || []).forEach((p) => { const m = piegeGab.a.clone(true); m.position.set(p.x, 0, p.z); m.rotation.y = p.r || 0; m.traverse((q) => { q.raycast = () => {}; }); scene.add(m); piegesMesh.push(m); });
}
const sigPieges = () => (S_ ? (S_.piegesPoses || []).map((p) => p.x + ',' + p.z).join(';') : '') + '|' + !!piegeGab;
/* en vague : le monstre qui marche dessus est pris (jusqu'a sa mort ; un boss 2 s) */
let piegesTenus = [];
function lacherTenus() { piegesTenus.forEach((t) => { if (t.m) scene.remove(t.m); if (t.mo) { t.mo.piegeT = 0; t.mo.piegeTenu = false; } }); piegesTenus = []; }
function piegesTick() {
  migrerPieges(); if (!piegeCharge) chargerPiege(); if (sigPieges() !== piegesSig) construirePiegesPoses();
  if (posePiege && (combat || lieu !== 'ferme')) finirPosePiege(false);
  const c = combat; if (piegeCombat && piegeCombat !== c) { piegeCombat = null; lacherTenus(); }
  piegesTenus = piegesTenus.filter((t) => { if (t.mo.etat === 'actif' && c && !c.fin) { t.mo.x = t.x; t.mo.z = t.z; if (t.mo.m) { t.mo.m.position.x = t.x; t.mo.m.position.z = t.z; } return true; } if (t.m) scene.remove(t.m); return false; }); /* (tenu sur le piege, meme repousse) */
  if (!p11Ouvert() || !c || c.fin || c.genre !== 'vague' || lieu !== 'ferme' || enPause) return;
  piegeCombat = c; const L = S_.piegesPoses || []; if (!L.length) return; let pris = false;
  for (let i = L.length - 1; i >= 0; i--) { const p = L[i];
    const mo = c.monstres.find((o) => o.etat === 'actif' && o.m && !o.d.vol && !o.plonge && !(o.piegeT > 0) && Math.hypot(o.x - p.x, o.z - p.z) < PIEGE2.rayon); if (!mo) continue;
    L.splice(i, 1); pris = true; const boss = !!(mo.d.boss || mo.d.demi), R = boss ? PIEGE2.boss : PIEGE2, pos = mo.m.position.clone(); pos.y += (mo.haut || 1) * 0.9;
    const f = piegeGab ? piegeGab.f.clone(true) : null; if (f) { f.position.set(p.x, 0, p.z); f.rotation.y = p.r || 0; f.traverse((q) => { q.raycast = () => {}; }); scene.add(f); }
    if (boss) { mo.piegeT = Math.max(mo.piegeT || 0, R.bloque); mo.bloqueT = Math.max(mo.bloqueT || 0, R.bloque); if (f) setTimeout(() => scene.remove(f), R.bloque * 1000); } /* (il casse le piege) */
    else { mo.piegeT = Infinity; mo.piegeTenu = true; mo.geste = null; mo.x = p.x; mo.z = p.z; piegesTenus.push({ mo, x: p.x, z: p.z, m: f }); }
    blesser(mo, Math.max(1, Math.round(mo.pvMax * R.degats)), true, 'def'); chiffre('Piège !', pos); try { son('touche'); } catch (e) { /* (sans le son) */ }
  }
  if (pris) { sauver(); construirePiegesPoses(); }
}
/* la pose : « Poser » dans la fenetre des vagues, puis toucher le sol */
let posePiege = null, pdPiege = null;
const bandeauPiege = document.createElement('div'); bandeauPiege.id = 'piege-bandeau'; bandeauPiege.hidden = true; document.body.appendChild(bandeauPiege);
{ const st = document.createElement('style'); st.textContent = '#piege-bandeau{position:fixed;top:78px;left:50%;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:14px;max-width:calc(100vw - 24px);padding:10px 12px 10px 16px;border-radius:16px;background:rgba(22,26,34,.94);border:2px solid #e8a23a;color:#fff;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.4)}#piege-bandeau[hidden]{display:none}#piege-bandeau img{width:38px;height:38px}#piege-bandeau small{display:block;font-weight:600;opacity:.8;font-size:.82em}#piege-bandeau b{color:#ffd27a}'; document.head.appendChild(st); }
function majBandeauPiege() {
  const n = S_.pieges || 0, k = (S_.piegesPoses || []).length;
  bandeauPiege.innerHTML = '<img src="assets/icones/deco-piege_dents.png?v=' + VERSION_MODELES + '" alt=""><span>Touche le sol pour poser un piège : <b>' + n + '</b> en stock, <b>' + k + '/' + PIEGE2.max + '</b> posés<small>Là où marchent les monstres. Touche un piège posé pour le reprendre.</small></span><button class="btn kamas mini" data-piege-fini>Terminé</button>';
}
function commencerPosePiege() {
  if (combat || lieu !== 'ferme') { toast('Les pièges se posent sur ta ferme, avant la vague.'); return; }
  posePiege = { onglet: ouvrirVagues.onglet, prep: ouvrirVagues.prep }; fermerModale(); majBandeauPiege(); bandeauPiege.hidden = false;
}
function finirPosePiege(rouvrir) {
  const P = posePiege; posePiege = null; bandeauPiege.hidden = true; if (!P || !rouvrir) return;
  ouvrirVagues(); if (modaleOuverte === 'vagues' && (P.onglet !== ouvrirVagues.onglet || P.prep)) { ouvrirVagues.onglet = P.onglet; ouvrirVagues.prep = P.prep; ouvrirVagues(); } /* (la revanche en preparation revient telle quelle) */
}
function clicPosePiege(pt) {
  const L = S_.piegesPoses || (S_.piegesPoses = []), i = L.findIndex((p) => Math.hypot(p.x - pt.x, p.z - pt.z) < 0.6);
  if (i >= 0) { L.splice(i, 1); S_.pieges = (S_.pieges || 0) + 1; son('planter'); toast('Piège repris : il revient dans ton stock.'); }
  else if (L.length >= PIEGE2.max) { toast('Trois pièges au plus sur ta ferme : touche un piège posé pour le reprendre.'); return; }
  else if (!(S_.pieges > 0)) { toast('Plus de piège en stock : fabrique-en à l\'atelier.'); return; }
  else { const c = caseSous(pt.x, pt.z); if (!c || !sansObstacle(c) || c.type === 'ponton') { toast('Pas ici : pose-le là où l\'on marche (herbe, champ, chemin, décoration).'); return; }
    if (L.some((p) => Math.hypot(p.x - pt.x, p.z - pt.z) < PIEGE2.ecart)) { toast('Trop près d\'un autre piège.'); return; }
    L.push({ x: Math.round(pt.x * 1000) / 1000, z: Math.round(pt.z * 1000) / 1000, r: Math.round(Math.random() * 628) / 100 }); S_.pieges--; son('planter'); }
  sauver(); construirePiegesPoses(); majBandeauPiege();
}
canvas.addEventListener('pointerdown', (e) => { pdPiege = posePiege ? { x: e.clientX, y: e.clientY } : null; }, true);
canvas.addEventListener('pointerup', (e) => { if (!posePiege) return; e.stopImmediatePropagation(); const d = pdPiege; pdPiege = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return; const pt = pointSol(e); if (pt) clicPosePiege(pt); }, true); /* (la pose prend le clic avant le deplacement ; un glisser bouge la vue) */
addEventListener('keydown', (e) => { if (posePiege && e.key === 'Escape') { e.preventDefault(); finirPosePiege(true); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-poser-piege], [data-piege-fini]'); if (!b) return;
  if (b.hasAttribute('data-piege-fini')) finirPosePiege(true); else commencerPosePiege();
});
/* la ligne de la colonne Defense, dans la fenetre des vagues (et la preparation d'une revanche) */
function lignePiege() {
  if (!PIEGE_POSE() || combat || modaleOuverte !== 'vagues' || !p11Ouvert()) return;
  const col = [...document.querySelectorAll('#carte .vg-col')].find((x) => /Défense/.test((x.querySelector('h4') || {}).textContent || '')); if (!col || col.querySelector('[data-poser-piege], .vg-piege')) return;
  const n = S_.pieges || 0, k = (S_.piegesPoses || []).length; if (!n && !k && !(niv('atelier') && !amelioCachee('atelier'))) return;
  const act = n || k ? '<button class="btn mini" data-poser-piege>' + (n ? 'Poser (' + fmt(n) + ')' : 'Déplacer') + '</button>' : '<button class="btn mini discret" data-ouvrir-atelier>Fabriquer</button>';
  col.insertAdjacentHTML('beforeend', '<div class="vg-ligne vg-piege' + (k ? ' pris' : '') + '"><img src="assets/icones/deco-piege_dents.png?v=' + VERSION_MODELES + '" alt=""><span class="vg-txt">Pièges à dents<small>' + (k ? k + ' posé' + (k > 1 ? 's' : '') + ' sur ta ferme. ' : '') + 'Le monstre pris reste bloqué jusqu\'à sa mort (un boss : 2 s)</small></span>' + act + '</div>');
}
{ const ouvrirVaguesPiege = ouvrirVagues; ouvrirVagues = function () { const r = ouvrirVaguesPiege.apply(this, arguments); try { lignePiege(); } catch (e) { console.warn('pièges', e); } return r; }; }
