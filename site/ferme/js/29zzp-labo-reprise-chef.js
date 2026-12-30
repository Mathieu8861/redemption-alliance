'use strict';
/* LE LABO A PLUSIEURS : LE CHEF QUI RECHARGE SA PAGE (08/12/2026, suite de 29zzo ; Mathieu, le 02/12/2026 : « si on refresh en plein dj avec tout le monde, ca nous
   sort nan ? on a pas moyen que ca nous fasse revenir ou on etait ? »). Les monstres vivent dans la page du chef : avant, s'il rechargeait (ou si son jeu plantait),
   tous recevaient « Le chef a quitte le laboratoire » et la partie etait perdue pour le groupe.
   Maintenant, UNE REPRISE A LA DERNIERE SALLE FINIE :
   - le chef garde l'avancee de la partie dans son navigateur (REPRISE_CLE, ecrit chaque seconde) : le nom de la partie, les joueurs du depart, le temps, la cle, les
     salles finies, les cages ouvertes, les petits coffres de l'ile ouverts, les camps de l'ile vides, les chefs de camp et les specimens deja tombes (leur coffre ne
     retombe pas), ou il se tenait, et ce qui lui est propre (potions, releve seul, repas, pots, a terre) ;
   - chez les invites, le chef qui disparait ne finit plus la partie tout de suite : ils l'ATTENDENT (un bandeau et un compte a rebours, REPRISE_REGLES.attente),
     proteges, les monstres figes (un reflet sans chef ne bouge plus, 29zs). Sans nouvelles au bout du delai : la fin d'avant (bilan, retour a la ferme) ;
   - de retour sur sa ferme, le chef voit « Ton groupe t'attend dans le laboratoire » (carte, et bouton dans l'onglet Groupe). « Reprendre le labo » : le labo repart
     chez lui sans montgolfiere, avec l'avancee gardee. Les salles finies le restent (grilles ouvertes), la salle en cours repart du debut, les camps de l'ile deja
     vides ne reviennent pas (les autres reviennent pleins, sans leur chef s'il etait tombe), le temps reprend ou il en etait ;
   - les invites qui attendaient sont raccroches a cette partie sans repasser par leur ferme : leur labo repart sur place et ils reprennent l'etat du groupe par le
     chemin du retour d'un invite (29zzo : 'retour-demande', 'retour-etat', appliquerRetour), pres du chef ;
   - REGLES (REPRISE_REGLES, a changer ici) : comme pour un invite qui recharge (vie pleine, potions, repas et pots comme avant, a terre si on l'etait), le meme
     nombre de joueurs qu'au depart, rien de plus gagne qu'en restant, pas de reprise d'une partie finie, perdue ou fuie, et deux reprises au plus par partie
     (sinon un rechargement servirait de point de sauvegarde avant chaque defaite).
   Messages (canal du groupe, 29zr) : 'reprise-ping' (le chef, de sa ferme puis pendant son voyage : « je suis revenu »), 'reprise-ok' (un invite qui attend),
   'reprise-go' (le labo du chef est pret), 'reprise-non' (il renonce, ou il a deja repris deux fois), 'reprise-cuve' (le specimen d'une salle etait deja tombe). */
const REPRISE_REGLES = { attente: 90, apresSigne: 30, max: 300, reprises: 2, ping: 2000, frais: 7000, age: 600000, silence: 7000 }; /* (attente, apresSigne, max : en secondes) */
const REPRISE_CLE = 'ferme-labo-chef';
const REPRISE_C = { rep: 0, rnVu: 0, camps: new Set(), chefs: new Set(), specs: new Set(), campsVus: {}, enCours: null, oks: {}, tPing: 0, carte: null, refus: null, tEtat: 0, report: null, ditMax: null, chefPerdu0: null, cuves: {} };
const ATTENTE_C = { on: false, r: null, chef: null, rn: 0, t0: 0, fin: 0, max: 0, vu: false, el: null, txt: '' };

/* ---------- 1. CHEZ LE CHEF : ce qu'il retient dans son navigateur ---------- */
function lireMemoChef() { try { const m = JSON.parse(localStorage.getItem(REPRISE_CLE) || 'null'); return m && m.moi && m.moi === MULTI.moi ? m : null; } catch (e) { return null; } }
function ecrireMemoChef(m) { try { localStorage.setItem(REPRISE_CLE, JSON.stringify(m)); } catch (e) { /* rien */ } }
/* seul (30/12/2026, comptes de test) : la meme avancee est notee par 29zzzzzzi, et la reprise passe par appliquerRepriseChef avec seul: true */
const laboSeulSuivi = () => typeof compteTest === 'function' && compteTest() && !MULTI.role && !MULTI.essai && !MODE_TEST && partieLabo() && !combat.fin && !!donjonEtat;
function photoRepriseLabo() { const E = donjonEtat, c = combat;
  CAMPS_LABO.forEach((K, k) => { if (c.monstres.some((o) => o.camp === k && o.etat !== 'mort')) REPRISE_C.campsVus[k] = true; else if (REPRISE_C.campsVus[k]) REPRISE_C.camps.add(k); }); /* (un camp vu vivant puis vide : il ne reviendra pas) */
  c.monstres.forEach((o) => { if (o.etat !== 'mort') return; if (o.chef && o.camp != null) REPRISE_C.chefs.add(o.camp); if (o.specimen && o.salle != null) REPRISE_C.specs.add(o.salle); });
  const caw = []; butinLabo.recoltes.forEach((R, k) => { if (R.pret >= 1e9) caw.push(k); });
  return Object.assign(photoLaboRetour(), { h: horlogeJeu.reel(), sol: COFFRES_SOL.filter((K) => !K.pris).map((K) => ({ genre: K.genre, type: K.type, id: K.id })),
    camps: [...REPRISE_C.camps], chefs: [...REPRISE_C.chefs], specs: [...REPRISE_C.specs], st: Object.assign({}, c.st),
    perso: { potions: potionsLabo(), releveSeul: E.releveSeul || 0, terre: MULTI_C.terre[MULTI.moi] ? 1 : 0, caw,
      b: { regen: c.regen || 0, citron: c.citron ? 1 : 0, agi: c.agi || 0, deg: c.boostDeg || 0, pros: c.boostPros || 0, recharge: c.boostRecharge || 0, repas: Object.keys(c.repasActifs || {}) } } });
}
function noterMemoChef() {
  if (!chefMulti() || REPRISE_C.enCours || !RETOUR.partie || !MULTI.moi) return; const E = donjonEtat; if (!E || E.arrivee || E.gagne != null || MULTI_C.defaite) return;
  ecrireMemoChef(Object.assign(photoRepriseLabo(), { moi: MULTI.moi, n: MULTI.nDepart || 1, membres: RETOUR.membres.slice(), rep: REPRISE_C.rep }));
}
/* un coffre de boss pose et pas encore ramasse au moment du rechargement : il va dans le sac */
function rangerSolReprise(m) { let n = 0; (m.sol || []).forEach((K) => { if (!K || !K.id || epuiseLabo(K.id)) return; compterPrisLabo(K.id); rangerCoffre(K.genre === 'chef' ? 'chefLabo' : 'specLabo', K.genre === 'chef' ? { type: K.type } : { type: K.type, rang: 'specimen' }, true); n++; }); if (n) try { sauver(); } catch (e) { /* rien */ } return n; }
setInterval(() => { try { noterMemoChef(); } catch (e) { /* rien */ } }, 1000);
window.addEventListener('pagehide', () => { try { noterMemoChef(); } catch (e) { /* rien */ } });
/* un chef de camp ou un specimen qui tombe : note tout de suite (son coffre ne retombera pas apres une reprise) */
{ const btC = butin; butin = function (mo) { try { if (mo && !mo.refletM && (chefMulti() || laboSeulSuivi())) { if (mo.chef && mo.camp != null) REPRISE_C.chefs.add(mo.camp); if (mo.specimen && mo.salle != null) REPRISE_C.specs.add(mo.salle); } } catch (e) { /* rien */ } return btC.apply(this, arguments); }; }
/* la partie finie chez le chef (gagnee, perdue, fuie, relancee) : plus de reprise */
{ const fdC = finDonjon; finDonjon = function () { const chef = chefMulti(), r0 = RETOUR.partie, r = fdC.apply(this, arguments);
    try { if (chef && !chefMulti() && r0 && MULTI.moi) ecrireMemoChef({ moi: MULTI.moi, r: r0, fini: 1 }); } catch (e) { /* rien */ } return r; }; }
/* une nouvelle partie : les compteurs repartent ; une reprise : la partie garde son nom et ses joueurs */
{ const llC = lancerLaboMulti; lancerLaboMulti = function () { const R = REPRISE_C.enCours;
    try { REPRISE_C.tEtat = performance.now(); REPRISE_C.cuves = {};
      if (MULTI.role === 'chef' && !R) { REPRISE_C.rep = 0; REPRISE_C.camps = new Set(); REPRISE_C.chefs = new Set(); REPRISE_C.specs = new Set(); REPRISE_C.campsVus = {}; } } catch (e) { /* rien */ }
    const r = llC.apply(this, arguments);
    try { if (R && MULTI.role === 'chef') { RETOUR.partie = R.m.r; RETOUR.membres = (R.m.membres || []).slice(); } } catch (e) { /* rien */ } return r; }; }
/* pendant que le chef revient (son labo n'a pas encore repris l'avancee) : ses messages d'etat partent vides et marques, et il ne repond pas encore a ceux qui reviennent */
{ const vaC = visuelsAEnvoyer; visuelsAEnvoyer = function (E) { const r = vaC.apply(this, arguments);
    try { if (E) { if (REPRISE_C.enCours) { E.att = 1; E.p = 1; if (E.m) E.m.length = 0; if (E.d) E.d.length = 0; if (E.k) E.k.length = 0; delete E.h; delete E.z; delete E.s; delete E.r; }
      else if (!E.p && REPRISE_C.rep) E.rn = REPRISE_C.rep; } } catch (e) { /* rien */ } return r; }; }
{ const poC = partieOuverteAuRetour; partieOuverteAuRetour = function () { return !REPRISE_C.enCours && !(REPRISE_C.aPlacer && performance.now() - REPRISE_C.aPlacer < 4000) && poC.apply(this, arguments); }; } /* (aPlacer : le chef n'est pas encore a sa place, sa photo poserait l'invite au ponton) */

/* ---------- 2. CHEZ LE CHEF, SUR SA FERME : « Ton groupe t'attend dans le laboratoire » ---------- */
const reprisePossibleIci = () => !!MULTI.canal && MULTI.pret && !MULTI.role && !combat && typeof lieu !== 'undefined' && lieu === 'ferme' && !PREPA_GROUPE.id && !!monGroupe() && !REPRISE_C.enCours && !RETOUR.enCours;
function memoChefValide() { const m = lireMemoChef(); if (!m || m.fini || !m.r || !Array.isArray(m.membres)) return null; return horlogeJeu.reel() - (+m.h || 0) > REPRISE_REGLES.age ? null : m; }
const attendentReprise = () => { const now = performance.now(); return Object.keys(REPRISE_C.oks).filter((id) => now - REPRISE_C.oks[id] < REPRISE_REGLES.frais); };
setInterval(() => { try {
  const now = performance.now(), R = REPRISE_C.enCours;
  if (R && R.seul) { cacherCarteReprise(); return; }
  if (R) { cacherCarteReprise(); if (MULTI.canal && now - REPRISE_C.tPing >= REPRISE_REGLES.ping - 50) { REPRISE_C.tPing = now; envoyerMulti('reprise-ping', { id: MULTI.moi, r: R.m.r, go: 1 }); } return; } /* (pendant son voyage : les invites continuent de l'attendre) */
  const m = reprisePossibleIci() ? memoChefValide() : null;
  if (m && (m.rep || 0) >= REPRISE_REGLES.reprises) { /* (deja repris deux fois : la partie s'arrete pour le groupe, tout de suite) */
    if (REPRISE_C.ditMax !== m.r) { REPRISE_C.ditMax = m.r; [0, 500, 1500].forEach((d) => setTimeout(() => envoyerMulti('reprise-non', { id: MULTI.moi, r: m.r, max: 1 }), d));
      ecrireMemoChef({ moi: MULTI.moi, r: m.r, fini: 1 }); toast('Ce labo a déjà été repris ' + REPRISE_REGLES.reprises + ' fois : la partie est finie pour ton groupe.', 'alerte'); } }
  else if (m && now - REPRISE_C.tPing >= REPRISE_REGLES.ping - 50) { REPRISE_C.tPing = now; envoyerMulti('reprise-ping', { id: MULTI.moi, r: m.r }); }
  majCarteReprise();
} catch (e) { /* rien */ } }, 1000);
function recevoirRepriseOk(P) { if (!P || P.pour !== MULTI.moi || !P.id || MULTI.role) return; const m = memoChefValide(); if (!m || m.r !== P.r) return; REPRISE_C.oks[P.id] = performance.now(); majCarteReprise(); }
(() => { const st = document.createElement('style'); st.textContent = '#reprise-labo{width:min(400px, calc(100% - 24px))}#reprise-labo .ct-act{flex:1 0 100%;justify-content:flex-end}'
  + '#attente-chef{position:fixed;left:50%;top:calc(118px + env(safe-area-inset-top, 0px));transform:translateX(-50%);z-index:6;width:min(400px, calc(100% - 24px));padding:10px 14px;border-radius:14px;background:rgba(24,19,14,.93);border:2px solid #e8b64a;color:#f6ead0;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.45);pointer-events:none}'
  + '#attente-chef b{display:block;font:400 1.02rem/1.15 var(--f-titre)}#attente-chef small{display:block;font:800 .72rem/1.3 var(--f-texte);opacity:.8;margin-top:3px}'; document.head.appendChild(st); })();
function cacherCarteReprise() { if (REPRISE_C.carte) { REPRISE_C.carte.remove(); REPRISE_C.carte = null; } }
const offreReprise = () => { const m = reprisePossibleIci() ? memoChefValide() : null; return m && (m.rep || 0) < REPRISE_REGLES.reprises && attendentReprise().length ? m : null; };
function majCarteReprise() {
  const m = offreReprise(); if (!m || REPRISE_C.refus === m.r) { cacherCarteReprise(); return; } if (REPRISE_C.carte) return;
  const n = attendentReprise().length, el = document.createElement('div'); el.className = 'invit-groupe'; el.id = 'reprise-labo';
  el.innerHTML = (typeof picJoueur === 'function' ? picJoueur({ id: MULTI.moi, classe: (S_ && S_.perso && S_.perso.classe) || 'iop' }) : '') + '<div class="ig-txt"><b>Ton groupe t’attend dans le laboratoire</b><small>' + (n > 1 ? n + ' joueurs t’attendent' : '1 joueur t’attend')
    + '. Tu reprends la partie : les salles finies le restent, la salle en cours repart du début.</small></div>'
    + '<div class="ct-act"><button class="btn discret" data-reprise-labo="0">Abandonner</button><button class="btn kamas" data-reprise-labo="1">Reprendre le labo</button></div>';
  document.body.appendChild(el); REPRISE_C.carte = el; try { son('quete'); } catch (e) { /* rien */ }
}
document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-reprise-labo]') : null; if (!b) return; ev.stopPropagation();
  if (b.dataset.repriseLabo === '1') { reprendreLaboChef(); return; }
  const m = memoChefValide(); cacherCarteReprise(); if (!m) return; REPRISE_C.refus = m.r; ecrireMemoChef({ moi: MULTI.moi, r: m.r, fini: 1 });
  [0, 500, 1500].forEach((d) => setTimeout(() => envoyerMulti('reprise-non', { id: MULTI.moi, r: m.r }), d)); toast('Partie abandonnée : ton groupe rentre à la ferme.'); if (modaleOuverte === 'contacts') redessinerContacts(); }, true);
{ const vgC = vueGroupe; vueGroupe = function () { const h = vgC.apply(this, arguments); try { const m = offreReprise();
    if (m) return h + '<div class="hdv-section">Ton groupe t’attend au labo</div><p class="hdv-aide">Ta page s’est rechargée en pleine partie : tu peux la reprendre, les salles finies le restent.</p><div class="ct-boutons"><button class="btn discret" data-reprise-labo="0">Abandonner</button><button class="btn kamas" data-reprise-labo="1">Reprendre le labo</button></div>'; } catch (e) { /* rien */ } return h; }; }

/* ---------- 3. LA REPRISE CHEZ LE CHEF : le labo repart, l'avancee revient ---------- */
function reprendreLaboChef() {
  const m = offreReprise(); if (!m) { cacherCarteReprise(); toast(reprisePossibleIci() ? 'Plus personne ne t’attend dans le labo.' : 'Rentre sur ta ferme, hors combat.', 'alerte'); return; }
  if (laboFermePourMoi()) { toast('Le laboratoire est fermé pour le moment.', 'alerte'); return; }
  cacherCarteReprise(); try { fermerModale(); } catch (e) { /* rien */ }
  MULTI.role = 'chef'; MULTI.chefId = MULTI.moi; MULTI.nDepart = Math.max(1, Math.min(5, +m.n || 1)); MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear(); MULTI_C.vu = {}; MULTI_C.defaite = false;
  REPRISE_C.enCours = { m, t0: performance.now(), pose: false }; REPRISE_C.tPing = 0;
  REPRISE_C.camps = new Set(m.camps || []); REPRISE_C.chefs = new Set(m.chefs || []); REPRISE_C.specs = new Set(m.specs || []); REPRISE_C.campsVus = {};
  toast('Tu reprends le labo : ton groupe t’attend…', 'or'); lancerLaboMulti();
}
/* le voyage n'a pas abouti (ile pas chargee, labo ferme) : on ne reste pas « chef » sur sa ferme, la carte reviendra */
{ const pdC = partirDonjon; partirDonjon = async function () { const R = REPRISE_C.enCours; if (!R && !MULTI.role) { REPRISE_C.rep = 0; REPRISE_C.camps = new Set(); REPRISE_C.chefs = new Set(); REPRISE_C.specs = new Set(); REPRISE_C.campsVus = {}; RETOUR.coffres = new Set(); } const r = await pdC.apply(this, arguments);
    try { if (R && REPRISE_C.enCours === R && !(lieu === 'donjon' && combat && combat.genre === 'donjon' && donjonEtat)) { REPRISE_C.enCours = null; if (!R.seul) MULTI.role = null; } } catch (e) { /* rien */ } return r; }; }
/* les camps de l'ile : un camp deja vide ne revient pas ; un camp dont le chef etait tombe revient sans lui (comme un camp qui se repeuple : son coffre ne tombe qu'une fois) */
{ const pcC = posterCamp; posterCamp = function (c, k, delai, repop) { const R = REPRISE_C.enCours;
    if (R && !repop && c) { if ((R.m.camps || []).includes(k)) return; if ((R.m.chefs || []).includes(k)) { const t0 = c.total, r = pcC.call(this, c, k, delai, true); c.total = t0; return r; } }
    return pcC.apply(this, arguments); }; }
/* pas de montgolfiere : pose sur le ponton, protege, le temps que l'ile soit prete */
{ const dbC = debarquer; debarquer = function () { const R = REPRISE_C.enCours, E = donjonEtat;
    if (!R || !E || (MULTI.role !== 'chef' && !R.seul)) return dbC.apply(this, arguments);
    const b = ileWabbits && ileWabbits.userData.ballon, B = versDock(BALLON_LABO.u, 0), S = versDock(BALLON_LABO.u - 1.8, 0); if (b) { b.position.set(B.x, 0, B.z); b.rotation.z = 0; }
    E.arrivee = true; E.ballonPose = true; placerPersoDonjon(DONJON.x + S.x, -0.06, DONJON.z + S.z); if (combat) combat.invincible = 60; R.pose = true; R.t0 = performance.now(); }; }
function appliquerRepriseChef(m, seul) {
  const E = donjonEtat, c = combat; if (!E || !c) return; const sac = rangerSolReprise(m); const I = ileWabbits.userData, memo = m.perso || null;
  E.t = Math.max(0, +m.t || 0); if (m.cle) E.cleLabo = true;
  (m.salles || []).forEach((s, i) => { if (!s || !s[1] || i >= 4) return; /* (une salle finie : fermee, sans mutants, sa grille ouverte ; les autres repartent du debut) */
    E.salles[i] = { t: E.t, fini: true, dedans: false, n: SALLES_LABO[i].L.reduce((a, [, k]) => a + k, 0), specimen: true, finieDite: true, moi: true }; /* (moi : sa porte ne lui redemande pas d'entrer) */
    if (!E.grilles[i]) { E.grilles[i] = true; const G = I.grilles && I.grilles[i]; if (G) { G.position.y = -2.8; G.visible = false; } } });
  (m.cages || []).forEach(([i, k]) => { try { ouvrirCageRetour(i, k); } catch (e) { /* rien */ } }); try { majSuccesWabbits(E); } catch (e) { /* rien */ }
  RETOUR.coffres = new Set(); (m.coffres || []).forEach((k) => { const C = butinLabo.coffres[k]; if (C) { if (!C.ouvert) { C.ouvert = true; if (C.ch) C.ch.rotation.x = -1.9; } RETOUR.coffres.add(k); } });
  try { const st = m.st || {}; Object.keys(st).forEach((k) => { if (typeof st[k] === 'number' && typeof c.st[k] === 'number') c.st[k] = k === 'max' ? Math.max(c.st[k], st[k]) : c.st[k] + st[k]; }); } catch (e) { /* rien */ } /* (son bilan : ses degats d'avant le rechargement comptent) */
  if (memo) { E.potions = Math.max(0, Math.round(+memo.potions || 0)); E.releveSeul = Math.max(0, Math.round(+memo.releveSeul || 0));
    (memo.caw || []).forEach((k) => { const Rc = butinLabo.recoltes[k]; if (Rc) { Rc.pret = 1e9; Rc.grp.visible = false; } });
    const b = memo.b || {}; c.regen = c.regen || b.regen || 0; c.citron = c.citron || !!b.citron; c.agi = Math.max(c.agi || 0, +b.agi || 0);
    c.boostDeg = Math.max(c.boostDeg || 0, +b.deg || 0); c.boostPros = Math.max(c.boostPros || 0, +b.pros || 0); c.boostRecharge = Math.max(c.boostRecharge || 0, +b.recharge || 0);
    (b.repas || []).forEach((id) => { if (PAR_ID[id] && PAR_ID[id].mange) (c.repasActifs = c.repasActifs || {})[id] = true; }); }
  try { majBoutonPotionLabo(); } catch (e) { /* rien */ }
  REPRISE_C.rep = (m.rep || 0) + 1; REPRISE_C.aPlacer = performance.now(); REPRISE_C.enCours = null; /* (a partir d'ici : il repond a ceux qui reviennent, et ses messages d'etat disent le numero de la reprise) */
  const go = { id: MULTI.moi, chef: MULTI.moi, r: m.r, n: MULTI.nDepart || 1, rn: REPRISE_C.rep }; [0, 400, 1200].forEach((d) => setTimeout(() => { if (chefMulti() && RETOUR.partie === m.r) envoyerMulti('reprise-go', go); }, d));
  /* sa place : la ou il etait (devant la porte de sa salle s'il etait dedans) */
  const Q = m.pos || {}, Pp = E.perso, rr = LABO.R_IN + 1.0;
  const fin = () => { REPRISE_C.aPlacer = 0; E.arrivee = false; E.calme = E.t + 5; c.pv = c.pvMax; c.invincible = 0; invincibleMulti(c, 3); majCombatHud();
    toast('Labo repris (' + REPRISE_C.rep + ' sur ' + REPRISE_REGLES.reprises + ') : les salles finies le restent' + (seul ? '.' : ', ton groupe te rejoint.') + (sac ? ' Le coffre que tu n’avais pas ramassé est dans ton sac.' : ''), 'or');
    if (RETOUR_REGLES.terre && memo && memo.terre) setTimeout(() => { try { if (chefMulti() && combat === c) { c.invincible = 0; aTerreMulti(); } } catch (e) { /* rien */ } }, 1200); };
  fonduDonjon(() => {
    if ((Q.m === 'salle' && Q.i != null) || Q.m === 'rampe') { const ta = Math.max(LABO.A0 + 0.06, Math.min(rampeMax(), Q.m === 'salle' ? angleRampe(LABO.PORTES[Q.i]) - 0.4 : (+Q.th || LABO.A0)));
      Pp.mode = 'rampe'; Pp.theta = ta; Pp.i = null; placerPersoDonjon(DONJON.x + rr * Math.cos(ta), hautRampe(ta), DONJON.z + rr * Math.sin(ta)); }
    else if (isFinite(Q.x) && isFinite(Q.z)) { Pp.mode = 'sol'; Pp.theta = LABO.A0; Pp.i = null; const q = bornerDonjon(+Q.x, +Q.z, 0.4, Pp);
      if (Pp.mode === 'sol') placerPersoDonjon(q[0], hSolVu(q[0] - DONJON.x, q[1] - DONJON.z), q[1]); else placerPersoDonjon(q[0], hautRampe(Pp.theta), q[1]); }
    zoom = VOYAGES.donjon.zoom(); cadrer(); placerCamera(); fin(); });
}
setInterval(() => { try {
  const R = REPRISE_C.enCours;
  if (R && R.pose) { if (R.seul ? !!MULTI.role : MULTI.role !== 'chef') { REPRISE_C.enCours = null; return; } if ((R.seul || chefMulti()) && donjonEtat && donjonEtat.butinPret && !R.fait) { R.fait = true; appliquerRepriseChef(R.m, R.seul); } return; } /* (apres la premiere image du labo : l'ile vient d'etre remise a neuf, 29zzi) */
  /* le specimen d'une salle deja tombe avant le rechargement : la salle rouverte n'en fait pas sortir un autre (son coffre ne retombe pas) */
  if ((chefMulti() || laboSeulSuivi()) && REPRISE_C.rep && REPRISE_C.specs.size) { const E = donjonEtat; REPRISE_C.specs.forEach((i) => { const s = E.salles[i]; if (!s || s.fini || i >= 4) return;
    if (!s.specimen) s.specimen = true; if (s.cuveG) { briserCuveLabo(i); if (chefMulti()) [0, 600].forEach((d) => setTimeout(() => envoyerMulti('reprise-cuve', { i }), d)); } }); }
  /* le bilan d'un invite raccroche : ses chiffres d'avant comptent toujours */
  const Rp = REPRISE_C.report; if (Rp && combat && donjonEtat && donjonEtat.butinPret && !RETOUR.enCours && inviteMulti()) { REPRISE_C.report = null;
    try { Object.keys(Rp.st || {}).forEach((k) => { if (typeof Rp.st[k] === 'number' && typeof combat.st[k] === 'number') combat.st[k] = k === 'max' ? Math.max(combat.st[k], Rp.st[k]) : combat.st[k] + Rp.st[k]; });
      if (Rp.B && typeof BILAN_L !== 'undefined' && BILAN_L && BILAN_L.E === donjonEtat) ['depart', 'coffres', 'morts', 'releves', 'mortsDe', 'relevesDe', 'recus'].forEach((k) => { if (Rp.B[k] != null) BILAN_L[k] = Rp.B[k]; }); } catch (e) { /* rien */ } }
} catch (e) { console.warn('reprise du labo', e); } }, 200);

/* ---------- 4. CHEZ LES INVITES : attendre le chef, puis etre raccroche ---------- */
function debuterAttenteChef() {
  const A = ATTENTE_C; if (A.on) return; const now = performance.now();
  Object.assign(A, { on: true, r: RETOUR.partie, chef: MULTI.chefId, rn: REPRISE_C.rnVu || 0, t0: now, fin: now + REPRISE_REGLES.attente * 1000, max: now + REPRISE_REGLES.max * 1000, vu: false, txt: '' });
  toast('Ton chef a disparu : la partie est en pause, on l’attend.', 'alerte'); majBandeauAttente();
}
function finAttenteChef() { const A = ATTENTE_C; if (!A.on) return; A.on = false; if (A.el) { A.el.remove(); A.el = null; }
  try { const c = combat; if (c && !c.fin && !MULTI_C.terre[MULTI.moi]) { c.invincible = 0; invincibleMulti(c, 1.5); } } catch (e) { /* rien */ } }
function majBandeauAttente() {
  const A = ATTENTE_C; if (!A.on) return; if (!A.el) { A.el = document.createElement('div'); A.el.id = 'attente-chef'; document.body.appendChild(A.el); A.txt = ''; }
  const s = Math.max(0, Math.ceil((Math.min(A.fin, A.max) - performance.now()) / 1000));
  const txt = A.vu ? '<b>Ton chef est revenu</b><small>Il relance le labo : tu le rejoins dans un instant. Les salles finies le restent.</small>'
    : '<b>Ton chef a disparu : on l’attend (' + s + ' s)</b><small>S’il recharge sa page, la partie reprend à la dernière salle finie. Tu es protégé en attendant.</small>';
  if (txt !== A.txt) { A.txt = txt; A.el.innerHTML = txt; }
}
/* le chef perdu (29zs, 4 s sans lui dans le groupe) : on l'attend d'abord ; sans nouvelles au bout du delai, la fin d'avant */
{ const cpC = chefPerduLabo; REPRISE_C.chefPerdu0 = cpC; chefPerduLabo = function () { if (ATTENTE_C.on) return;
    if (inviteMulti() && !MULTI.essai && !RETOUR.enCours && RETOUR.partie && donjonEtat && donjonEtat.gagne == null) { debuterAttenteChef(); return; }
    return cpC.apply(this, arguments); }; }
setInterval(() => { try {
  const A = ATTENTE_C, now = performance.now();
  if (!A.on) { /* (le chef deja revenu sur sa ferme avant les 4 s : il est la, mais plus au labo, et il ne dit plus rien) */
    if (inviteMulti() && !RETOUR.enCours && !MULTI.essai && RETOUR.partie && donjonEtat && !donjonEtat.arrivee && donjonEtat.gagne == null && REPRISE_C.tEtat && now - REPRISE_C.tEtat > REPRISE_REGLES.silence) {
      const pr = MULTI.presents[MULTI.chefId]; if (pr && pr.etat !== 'donjon') debuterAttenteChef(); }
    return; }
  if (!inviteMulti()) { finAttenteChef(); return; } /* (il a fui, ou sa partie a fini autrement) */
  const c = combat; c.invincible = Math.max(c.invincible || 0, 2); MULTI_C.tEtatRecu = now; MULTI_C.chefPerdu = 0; /* (protege ; pas de reconnexion en boucle : le silence du chef est attendu) */
  if (now > Math.min(A.fin, A.max)) { finAttenteChef(); REPRISE_C.chefPerdu0(); return; }
  majBandeauAttente();
} catch (e) { console.warn('attente du chef', e); } }, 500);
function recevoirReprisePing(P) {
  if (!P || !P.r || !P.id) return; const A = ATTENTE_C;
  if (!A.on) { if (inviteMulti() && !RETOUR.enCours && !MULTI.essai && RETOUR.partie === P.r && P.id === MULTI.chefId && donjonEtat && donjonEtat.gagne == null) debuterAttenteChef(); else return; }
  if (A.r !== P.r || A.chef !== P.id) return; A.vu = true; A.fin = Math.min(A.max, Math.max(A.fin, performance.now() + REPRISE_REGLES.apresSigne * 1000));
  envoyerMulti('reprise-ok', { id: MULTI.moi, pour: P.id, r: P.r }); majBandeauAttente();
}
function recevoirRepriseNon(P) { const A = ATTENTE_C; if (!P || !A.on || P.r !== A.r || P.id !== A.chef) return; finAttenteChef();
  toast(P.max ? 'Ton chef a déjà repris ce labo ' + REPRISE_REGLES.reprises + ' fois : la partie s’arrête.' : 'Ton chef ne reprend pas la partie.', 'alerte'); REPRISE_C.chefPerdu0(); }
function recevoirRepriseGo(P) { const A = ATTENTE_C; if (!P || !A.on || P.r !== A.r || P.chef !== A.chef) return; raccrocherInvite(P); }
function recevoirRepriseCuve(P) { if (!P || P.i == null || !inviteMulti()) return; REPRISE_C.cuves[P.i] = true; const E = donjonEtat, s = E && E.salles[P.i]; if (s && !s.fini) { s.specimen = true; try { briserCuveLabo(P.i); } catch (e) { /* rien */ } } }
/* son labo repart sur place (sans fenetre de fin : rien n'est fini), puis il reprend l'etat du groupe par le chemin du retour d'un invite (29zzo) */
function raccrocherInvite(P) {
  const c = combat, E = donjonEtat; if (!c || !E || !inviteMulti()) return; finAttenteChef();
  try { noterMemoRetour(); } catch (e) { /* rien */ } /* (ses potions, son releve seul, a terre ou non : comme a l'instant) */
  try { if (typeof enPause !== 'undefined' && enPause) mettrePause(false); } catch (e) { /* rien */ } try { fermerModale(); } catch (e) { /* rien */ }
  REPRISE_C.report = { B: typeof BILAN_L !== 'undefined' ? BILAN_L : null, st: Object.assign({}, c.st), moi: (E.salles || []).map((s, i) => (s && s.fini && s.moi ? i : -1)).filter((i) => i >= 0) };
  try { ramasserCoffresSol(); } catch (e) { /* rien */ } /* (un coffre de boss encore au sol : dans son sac) */
  try { (E.salles || []).forEach((s, i) => { if (s && s.cuveG) briserCuveLabo(i); }); } catch (e) { /* rien */ }
  try { nettoyerCombat(c, true); } catch (e) { console.warn('raccrocher', e); } donjonEtat = null; try { effacerTourReset(); } catch (e) { /* rien */ } try { coucherMoi(false); } catch (e) { /* rien */ }
  MULTI.role = 'invite'; MULTI.chefId = P.chef; MULTI.nDepart = Math.max(1, Math.min(5, +P.n || MULTI.nDepart || 1)); MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear(); MULTI_C.vu = {}; MULTI_C.defaite = false;
  if (P.rn) REPRISE_C.rnVu = +P.rn;
  RETOUR.partie = P.r; RETOUR.offre = null; RETOUR.enCours = { r: P.r, chef: P.chef, t0: performance.now(), pose: false, tDem: 0, etat: null };
  toast('Ton chef a repris le labo : tu le rejoins…', 'or'); lancerLaboMulti();
}

/* un invite raccroche : la porte d'une salle finie ou il etait entre ne lui repose pas la question */
{ const apC = appliquerRetour; appliquerRetour = function (P) { const Rp = REPRISE_C.report, r = apC.apply(this, arguments);
    try { if (Rp && donjonEtat) (Rp.moi || []).forEach((i) => { const s = donjonEtat.salles[i]; if (s && s.fini) s.moi = true; }); } catch (e) { /* rien */ } return r; }; }

/* ---------- 5. LES MESSAGES ---------- */
{ const bRp = brancherCombatMulti; brancherCombatMulti = function (ch) { bRp.apply(this, arguments);
  const on = (ev, f) => ch.on('broadcast', { event: ev }, ({ payload }) => { try { f(payload); } catch (e) { console.warn(ev, e); } });
  on('reprise-ping', recevoirReprisePing); on('reprise-ok', recevoirRepriseOk); on('reprise-non', recevoirRepriseNon); on('reprise-go', recevoirRepriseGo); on('reprise-cuve', recevoirRepriseCuve);
  on('etat', (P) => { if (!P || MULTI.role !== 'invite') return; REPRISE_C.tEtat = performance.now(); if (P.att) return; const A = ATTENTE_C;
    if (!A.on) { if (P.r && inviteMulti() && !RETOUR.enCours) REPRISE_C.rnVu = +P.rn || 0; return; }
    if (!P.r || P.r !== A.r) return;
    if ((+P.rn || 0) !== A.rn) raccrocherInvite({ r: P.r, chef: A.chef, n: MULTI.nDepart, rn: +P.rn || 0 }); /* (le « c'est reparti » s'est perdu : son etat le dit aussi) */
    else { finAttenteChef(); toast('Ton chef est de retour : la partie continue.', 'or'); } }); /* (il n'avait pas recharge : une coupure de son cote) */ }; }
/* une salle rouverte apres une reprise, chez un invite : la cuve du specimen deja tombe est brisee d'office */
setInterval(() => { try { if (!inviteMulti()) return; const E = donjonEtat; Object.keys(REPRISE_C.cuves).forEach((i) => { const s = E && E.salles[i]; if (s && !s.fini && s.cuveG) { s.specimen = true; briserCuveLabo(+i); } }); } catch (e) { /* rien */ } }, 1000);
