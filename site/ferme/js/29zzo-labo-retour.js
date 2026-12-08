'use strict';
/* LE LABO A PLUSIEURS : REVENIR APRES UN RECHARGEMENT (08/12/2026 ; Mathieu, le 02/12/2026 : « si on refresh en plein dj avec tout le monde, ca nous sort nan ?
   on a pas moyen que ca nous fasse revenir ou on etait ? »). Avant : une page rechargee en plein labo rendait l'invite a sa ferme, toujours dans le groupe, sans
   aucun moyen de rejoindre la partie en cours.
   Maintenant, pour un INVITE (les monstres vivent dans la page du chef : si c'est lui qui recharge, la partie s'arrete pour tous, comme avant) :
   - sur sa ferme, tant que son groupe est dans le labo, le jeu demande au chef si la partie tourne encore et s'il en faisait partie ('retour-ping' toutes les 3 s,
     reponse 'retour-info') ; une carte « Ton groupe est dans le laboratoire » propose « Rejoindre le labo », le meme bouton est dans l'onglet Groupe ;
   - il repart alors au labo sans montgolfiere ni fenetre « Avant la bataille », attend sur le ponton l'etat de la partie ('retour-demande', reponse 'retour-etat' :
     la cle, les salles ouvertes et finies, les cuves brisees, les cages ouvertes, les petits coffres de l'ile deja ouverts, les joueurs a terre, le temps de la
     partie, ou se tient le chef), puis il apparait pres du chef : dans sa salle si elle est en cours, sinon sur la passerelle ou au sol a cote de lui. Les monstres
     arrivent comme d'habitude : ce sont les reflets de ceux du chef (l'etat complet part toutes les 2 s) ;
   - rien de plus qu'en restant : le nombre de joueurs du combat ne change pas (la vie des monstres est fixee au depart), seuls ceux du depart peuvent revenir,
     un seul coffre de fin et une seule victoire (le labo n'etait pas fini), et ce qui lui est propre est retenu dans son navigateur (RETOUR_CLE, ecrit chaque seconde) :
     ses potions de soin restantes, son releve seul deja utilise, ses repas et ses pots, ses rangs de Cawottes deja recoltes, et s'il etait a terre ;
   - REGLES (RETOUR_REGLES, a changer ici) : sa vie repart pleine ; s'il a recharge a terre, il revient a terre (un allie le releve, ou il se releve seul s'il ne
     l'a pas deja fait) ; pas de retour apres avoir fui (« Fuir »), ni une fois le labo fini ou perdu, ni dans une relance a laquelle il n'a pas dit oui.
   Les messages passent par le canal du groupe (29zr). Rien ne change pour le labo seul. */
const RETOUR_REGLES = { vie: 1, terre: true, attente: 15000, ping: 3000, frais: 8000 };
const RETOUR_CLE = 'ferme-labo-retour';
const RETOUR = { partie: null, membres: [], prochains: null, coffres: new Set(), offre: null, refus: null, enCours: null, carte: null, tPing: 0, dit: {} };
const idPartie = () => Math.random().toString(36).slice(2, 10);

/* (les evenements du groupe sont numerotes par joueur, et chacun retient ceux qu'il a deja appliques : apres un rechargement, la numerotation repartait de 1 et
   les premiers evenements du joueur revenu (a terre, debout, la porte qu'il ouvre) etaient pris pour d'anciens deja vus, donc ignores par les autres ; chaque page
   part maintenant d'un numero au hasard) */
MULTI_C.sEvt = Math.floor(1e5 + Math.random() * 9e5) * 1000;

/* ---------- 1. LA PARTIE : son nom, qui en fait partie, les petits coffres de l'ile ouverts ---------- */
{ const pr0 = partirRelance; partirRelance = function (ids) { try { RETOUR.prochains = Array.isArray(ids) ? ids.slice() : null; } catch (e) { /* rien */ } return pr0.apply(this, arguments); }; }
{ const ll0 = lancerLaboMulti; lancerLaboMulti = function () {
    try { RETOUR.coffres = new Set(); RETOUR.dit = {};
      if (MULTI.role === 'chef') { const g = monGroupe(); RETOUR.partie = idPartie(); RETOUR.membres = RETOUR.prochains || ((g && g.membres) || []).map((m) => m.id); }
      else if (!RETOUR.enCours) RETOUR.partie = null; /* (un invite l'apprend du chef, dans l'etat complet) */
      RETOUR.prochains = null; } catch (e) { /* rien */ }
    return ll0.apply(this, arguments); }; }
/* le nom de la partie part dans l'etat complet du chef (toutes les 2 s) */
{ const va0 = visuelsAEnvoyer; visuelsAEnvoyer = function (E) { const r = va0.apply(this, arguments); try { if (E && !E.p && RETOUR.partie) E.r = RETOUR.partie; } catch (e) { /* rien */ } return r; }; }
{ const oc0 = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) { const neuf = !!C && !C.ouvert, r = oc0.apply(this, arguments);
    try { if (neuf && C.ouvert && MULTI.role) { const k = butinLabo.coffres.indexOf(C); if (k >= 0) RETOUR.coffres.add(k); } } catch (e) { /* rien */ } return r; }; }

/* ---------- 2. CE QUE L'INVITE RETIENT DANS SON NAVIGATEUR ---------- */
function lireMemoRetour() { try { const m = JSON.parse(localStorage.getItem(RETOUR_CLE) || 'null'); return m && m.moi === MULTI.moi ? m : null; } catch (e) { return null; } }
function ecrireMemoRetour(m) { try { localStorage.setItem(RETOUR_CLE, JSON.stringify(m)); } catch (e) { /* rien */ } }
function noterMemoRetour() {
  if (!inviteMulti() || !RETOUR.partie || RETOUR.enCours || !MULTI.moi) return; const E = donjonEtat, c = combat; if (!E || E.arrivee) return;
  const caw = []; butinLabo.recoltes.forEach((R, k) => { if (R.pret >= 1e9) caw.push(k); });
  ecrireMemoRetour({ moi: MULTI.moi, r: RETOUR.partie, h: horlogeJeu.reel(), potions: potionsLabo(), releveSeul: E.releveSeul || 0, terre: MULTI_C.terre[MULTI.moi] ? 1 : 0, caw,
    b: { regen: c.regen || 0, citron: c.citron ? 1 : 0, agi: c.agi || 0, deg: c.boostDeg || 0, pros: c.boostPros || 0, recharge: c.boostRecharge || 0, repas: Object.keys(c.repasActifs || {}) } });
}
setInterval(() => { try { noterMemoRetour(); } catch (e) { /* rien */ } }, 1000);
window.addEventListener('pagehide', () => { try { noterMemoRetour(); } catch (e) { /* rien */ } });
/* la partie finie pour lui (gagnee, perdue, fuie, ou le chef parti) : plus de retour possible */
{ const fdR0 = finDonjon; finDonjon = function () { const invite = inviteMulti(), r0 = RETOUR.partie, r = fdR0.apply(this, arguments);
    try { if (invite && !inviteMulti() && r0 && MULTI.moi) { ecrireMemoRetour({ moi: MULTI.moi, r: r0, fini: 1 }); RETOUR.enCours = null; } } catch (e) { /* rien */ } return r; }; }

/* ---------- 3. CHEZ LE CHEF : repondre a celui qui veut revenir ---------- */
function partieOuverteAuRetour(id) { const E = donjonEtat; return chefMulti() && !!E && E.gagne == null && !MULTI_C.defaite && !!id && id !== MULTI.moi && RETOUR.membres.includes(id); }
function recevoirRetourPing(P) {
  if (!P || !partieOuverteAuRetour(P.id)) return; const pr = MULTI.presents[P.id]; if (pr && pr.etat === 'donjon') return;
  envoyerMulti('retour-info', { pour: P.id, chef: MULTI.moi, r: RETOUR.partie, n: MULTI.nDepart || 1, nom: pseudoMulti(), c: (S_ && S_.perso && S_.perso.classe) || 'iop' });
}
function photoLaboRetour() {
  const E = donjonEtat, I = (ileWabbits && ileWabbits.userData.salles) || [], p = MULTI_C.vrai || paysanMesh.position, P = E.perso || {}, salles = [], cages = [];
  for (let i = 0; i < 5; i++) { const s = E.salles[i]; salles.push(s ? [1, s.fini ? 1 : 0, s.specimen ? 1 : 0] : 0); }
  I.forEach((S, i) => ((S && S.cages) || []).forEach((C, k) => { if (C.ouverte) cages.push([i, k]); }));
  return { r: RETOUR.partie, t: Math.round(E.t), cle: E.cleLabo ? 1 : 0, salles, cages, coffres: [...RETOUR.coffres], terre: Object.keys(MULTI_C.terre).filter((k) => MULTI_C.terre[k]),
    pos: { m: P.mode || 'sol', th: +(+P.theta || 0).toFixed(3), i: P.i == null ? null : P.i, x: +p.x.toFixed(2), z: +p.z.toFixed(2) } };
}
function recevoirRetourDemande(P) {
  if (!P || !partieOuverteAuRetour(P.id)) return;
  envoyerMulti('retour-etat', Object.assign({ pour: P.id }, photoLaboRetour()));
  const now = performance.now(); if (now - (RETOUR.dit[P.id] || 0) < 20000) return; RETOUR.dit[P.id] = now;
  const txt = ((MULTI.presents[P.id] || {}).pseudo || 'Un coéquipier') + ' revient dans le labo.'; toast(echapper(txt), 'or'); try { evtMulti({ k: 'dire', t: txt }); } catch (e) { /* rien */ }
}

/* ---------- 4. CHEZ L'INVITE, SUR SA FERME : la carte « Rejoindre le labo » ---------- */
const offreRetour = () => { const O = RETOUR.offre; return O && performance.now() - O.t < RETOUR_REGLES.frais ? O : null; };
function retourPossibleIci() { return !!MULTI.canal && MULTI.pret && !MULTI.role && !combat && typeof lieu !== 'undefined' && lieu === 'ferme' && !PREPA_GROUPE.id && !!monGroupe() && !RETOUR.enCours; }
setInterval(() => { try {
  const now = performance.now();
  if (retourPossibleIci() && Object.keys(MULTI.presents).some((id) => id !== MULTI.moi && MULTI.presents[id] && MULTI.presents[id].etat === 'donjon') && now - RETOUR.tPing >= RETOUR_REGLES.ping - 50) {
    RETOUR.tPing = now; envoyerMulti('retour-ping', { id: MULTI.moi }); }
  majCarteRetour();
} catch (e) { /* rien */ } }, 1000);
function recevoirRetourInfo(P) {
  if (!P || P.pour !== MULTI.moi || !P.chef || !P.r || !retourPossibleIci()) return; const m = lireMemoRetour(); if (m && m.r === P.r && m.fini) return; /* (il a fui ou fini cette partie) */
  const neuve = !offreRetour(); RETOUR.offre = { chef: P.chef, r: P.r, n: Math.max(1, Math.min(5, +P.n || 1)), nom: String(P.nom || 'ton chef').slice(0, 24), c: P.c, t: performance.now() };
  majCarteRetour(); if (neuve && modaleOuverte === 'contacts' && CONTACTS.onglet === 'groupe') redessinerContacts();
}
/* (les deux boutons passent sous le texte : a cote, ils l'ecrasaient sur trois lignes) */
(() => { const st = document.createElement('style'); st.textContent = '#retour-labo{width:min(400px, calc(100% - 24px))}#retour-labo .ct-act{flex:1 0 100%;justify-content:flex-end}'; document.head.appendChild(st); })();
function cacherCarteRetour() { if (RETOUR.carte) { RETOUR.carte.remove(); RETOUR.carte = null; } }
function majCarteRetour() {
  const O = retourPossibleIci() ? offreRetour() : null;
  if (!O || RETOUR.refus === O.r) { cacherCarteRetour(); return; } if (RETOUR.carte) return;
  const el = document.createElement('div'); el.className = 'invit-groupe'; el.id = 'retour-labo';
  el.innerHTML = (typeof picJoueur === 'function' ? picJoueur({ id: O.chef, classe: O.c }) : '') + '<div class="ig-txt"><b>Ton groupe est dans le laboratoire</b><small>Tu peux le rejoindre : tu arrives près de ' + echapper(O.nom) + ', là où le groupe en est.</small></div>'
    + '<div class="ct-act"><button class="btn discret" data-retour-labo="0">Plus tard</button><button class="btn kamas" data-retour-labo="1">Rejoindre le labo</button></div>';
  document.body.appendChild(el); RETOUR.carte = el; try { son('quete'); } catch (e) { /* rien */ }
}
document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-retour-labo]') : null; if (!b) return; ev.stopPropagation();
  if (b.dataset.retourLabo === '1') rejoindreLaboEnCours(); else { const O = offreRetour(); RETOUR.refus = O ? O.r : null; cacherCarteRetour(); toast('D’accord. Le bouton reste dans Contacts, onglet Groupe, tant que ton groupe est au labo.'); } }, true);
{ const vgR = vueGroupe; vueGroupe = function () { const h = vgR.apply(this, arguments); try { const O = retourPossibleIci() ? offreRetour() : null;
    if (O) return h + '<div class="hdv-section">Ton groupe est au labo</div><p class="hdv-aide">La partie est en cours : tu peux la rejoindre, tu arrives près de ' + echapper(O.nom) + '.</p><div class="ct-boutons"><button class="btn kamas" data-retour-labo="1">Rejoindre le labo en cours</button></div>'; } catch (e) { /* rien */ } return h; }; }

/* ---------- 5. LE RETOUR : le voyage, l'attente sur le ponton, l'etat de la partie, la place pres du chef ---------- */
function rejoindreLaboEnCours() {
  const O = offreRetour(); if (!O) { toast('Le labo de ton groupe n’est plus en cours.', 'alerte'); cacherCarteRetour(); return; }
  if (!retourPossibleIci()) { toast('Rentre sur ta ferme, hors combat.', 'alerte'); return; }
  if (laboFermePourMoi()) { toast('Le laboratoire est fermé pour le moment.', 'alerte'); return; }
  cacherCarteRetour(); try { fermerModale(); } catch (e) { /* rien */ }
  MULTI.role = 'invite'; MULTI.chefId = O.chef; MULTI.nDepart = O.n; MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear(); MULTI_C.vu = {}; MULTI_C.defaite = false;
  RETOUR.partie = O.r; RETOUR.offre = null; RETOUR.enCours = { r: O.r, chef: O.chef, t0: performance.now(), pose: false, tDem: 0, etat: null };
  toast('Tu rejoins ton groupe dans le laboratoire…', 'or'); lancerLaboMulti();
}
function annulerRetour(msg) {
  const R = RETOUR.enCours; if (!R) return; RETOUR.enCours = null; if (msg) toast(msg, 'alerte');
  try { const c = combat; if (c && c.genre === 'donjon' && !c.fin) { nettoyerCombat(c, true); donjonEtat = null; } } catch (e) { /* rien */ }
  try { finMulti(); } catch (e) { MULTI.role = null; } try { if (lieu === 'donjon') rentrerFerme(); } catch (e) { /* rien */ }
}
/* le voyage n'a pas abouti (ile pas chargee, labo ferme) : on ne reste pas « invite » sur sa ferme */
{ const pdR = partirDonjon; partirDonjon = async function () { const R = RETOUR.enCours, r = await pdR.apply(this, arguments);
    try { if (R && RETOUR.enCours === R && !(lieu === 'donjon' && combat && combat.genre === 'donjon' && donjonEtat)) { RETOUR.enCours = null; MULTI.role = null; } } catch (e) { /* rien */ } return r; }; }
/* pas de montgolfiere : il est pose sur le ponton, protege, le temps de recevoir l'etat de la partie */
{ const db0 = debarquer; debarquer = function () { const R = RETOUR.enCours, E = donjonEtat;
    if (!R || !E || !inviteMulti()) return db0.apply(this, arguments);
    const b = ileWabbits && ileWabbits.userData.ballon, B = versDock(BALLON_LABO.u, 0), S = versDock(BALLON_LABO.u - 1.8, 0); if (b) { b.position.set(B.x, 0, B.z); b.rotation.z = 0; }
    E.arrivee = true; E.ballonPose = true; placerPersoDonjon(DONJON.x + S.x, -0.06, DONJON.z + S.z); if (combat) combat.invincible = 60; R.pose = true; R.t0 = performance.now(); }; }
setInterval(() => { try {
  const R = RETOUR.enCours; if (!R || !R.pose) return; const now = performance.now();
  if (!inviteMulti()) { if (now - R.t0 > 3000) RETOUR.enCours = null; return; }
  if (R.etat) { if (donjonEtat && donjonEtat.butinPret) appliquerRetour(R.etat); return; } /* (apres la premiere image du labo : l'ile vient d'etre remise a neuf, 29zzi) */
  if (now - R.t0 > RETOUR_REGLES.attente) { annulerRetour('Ton chef ne répond pas : retour à la ferme.'); return; }
  if (now - R.tDem > 1000) { R.tDem = now; envoyerMulti('retour-demande', { id: MULTI.moi }); }
} catch (e) { console.warn('retour au labo', e); } }, 200);
function recevoirRetourEtat(P) { const R = RETOUR.enCours; if (!P || P.pour !== MULTI.moi || !R || R.etat || P.r !== R.r) return; R.etat = P; }
function ouvrirCageRetour(i, k) { /* une cage deja ouverte par le groupe : ouverte ici sans bruit ; elle compte comme s'il avait ete la (le succes des Wabbits est celui du groupe) */
  const E = donjonEtat, I = ileWabbits && ileWabbits.userData.salles[i], C = I && I.cages && I.cages[k]; if (!E || !C || C.ouverte) return; C.ouverte = true;
  try { const P0 = ileWabbits.userData.protos; if (P0 && P0.cageOuverte && C.grp && C.grp.parent) { const o = P0.cageOuverte.clone(true); o.position.copy(C.grp.position); o.rotation.copy(C.grp.rotation); o.traverse((q) => { q.raycast = () => {}; }); C.grp.parent.add(o); C.grp.parent.remove(C.grp); C.grp = o; }
    if (C.wab && C.wab.parent) C.wab.parent.remove(C.wab); } catch (e) { /* rien */ }
  E.wabLiberes = (E.wabLiberes || 0) + FIN_LABO.parCage; E.cagesOuvertes = (E.cagesOuvertes || 0) + 1;
}
function appliquerRetour(P) {
  const R = RETOUR.enCours, E = donjonEtat, c = combat; if (!R || !E || !c) return; RETOUR.enCours = null;
  const I = ileWabbits.userData, m = lireMemoRetour(), memo = m && m.r === P.r && !m.fini ? m : null;
  E.t = Math.max(E.t, +P.t || 0); if (P.cle) E.cleLabo = true;
  MULTI_C.applique = true;
  try { (P.salles || []).forEach((s, i) => { if (!s) return; if (!E.salles[i]) ouvrirSalleLabo(i, true); const es = E.salles[i]; if (!es) return; es.t = E.t;
      if (s[2] && !es.specimen) { es.specimen = true; try { briserCuveLabo(i); } catch (e) { /* rien */ } }
      if (s[1]) { es.fini = true; if (i < 4 && !E.grilles[i]) { E.grilles[i] = true; const G = I.grilles && I.grilles[i]; if (G) { G.position.y = -2.8; G.visible = false; } } } }); }
  finally { MULTI_C.applique = false; }
  (P.cages || []).forEach(([i, k]) => { try { ouvrirCageRetour(i, k); } catch (e) { /* rien */ } }); try { majSuccesWabbits(E); } catch (e) { /* rien */ }
  (P.coffres || []).forEach((k) => { const C = butinLabo.coffres[k]; if (C && !C.ouvert) { C.ouvert = true; if (C.ch) C.ch.rotation.x = -1.9; RETOUR.coffres.add(k); } });
  (P.terre || []).forEach((id) => { if (id !== MULTI.moi) MULTI_C.terre[id] = true; });
  if (memo) { /* ce qui lui est propre : comme il l'avait en partant */
    E.potions = Math.max(0, Math.round(+memo.potions || 0)); E.releveSeul = Math.max(0, Math.round(+memo.releveSeul || 0));
    (memo.caw || []).forEach((k) => { const Rc = butinLabo.recoltes[k]; if (Rc) { Rc.pret = 1e9; Rc.grp.visible = false; } });
    const b = memo.b || {}; c.regen = c.regen || b.regen || 0; c.citron = c.citron || !!b.citron; c.agi = Math.max(c.agi || 0, +b.agi || 0);
    c.boostDeg = Math.max(c.boostDeg || 0, +b.deg || 0); c.boostPros = Math.max(c.boostPros || 0, +b.pros || 0); c.boostRecharge = Math.max(c.boostRecharge || 0, +b.recharge || 0);
    (b.repas || []).forEach((id) => { if (PAR_ID[id] && PAR_ID[id].mange) (c.repasActifs = c.repasActifs || {})[id] = true; }); }
  try { majBoutonPotionLabo(); } catch (e) { /* rien */ }
  /* sa place : dans la salle du chef si elle est en cours, a sa porte si elle est finie, sinon sur la passerelle ou au sol a cote de lui */
  const Q = P.pos || {}, Pp = E.perso, rr = LABO.R_IN + 1.0, enSalle = Q.m === 'salle' && Q.i != null && !!E.salles[Q.i], combatEnSalle = enSalle && (!E.salles[Q.i].fini || Q.i === 4);
  const fin = () => { E.arrivee = false; E.calme = E.t + 3; c.pv = Math.round(c.pvMax * RETOUR_REGLES.vie); c.invincible = 0; invincibleMulti(c, 3); majCombatHud();
    toast('De retour dans le labo, près de ton groupe !', 'or');
    if (RETOUR_REGLES.terre && memo && memo.terre) setTimeout(() => { try { if (inviteMulti() && combat === c) { c.invincible = 0; aTerreMulti(); } } catch (e) { /* rien */ } }, 1200); };
  if (combatEnSalle) { E.arrivee = false; entrerSalleSeul(Q.i); setTimeout(fin, 500); return; }
  fonduDonjon(() => {
    if (enSalle || Q.m === 'rampe') { const ta = Math.max(LABO.A0 + 0.06, Math.min(rampeMax(), enSalle ? angleRampe(LABO.PORTES[Q.i]) + 0.05 : (+Q.th || LABO.A0) - 0.05));
      Pp.mode = 'rampe'; Pp.theta = ta; Pp.i = null; placerPersoDonjon(DONJON.x + rr * Math.cos(ta), hautRampe(ta), DONJON.z + rr * Math.sin(ta)); }
    else if (isFinite(Q.x) && isFinite(Q.z)) { Pp.mode = 'sol'; Pp.theta = LABO.A0; Pp.i = null; const q = bornerDonjon(Q.x + 0.9, Q.z + 0.9, 0.4, Pp);
      if (Pp.mode === 'sol') placerPersoDonjon(q[0], hSolVu(q[0] - DONJON.x, q[1] - DONJON.z), q[1]); else placerPersoDonjon(q[0], hautRampe(Pp.theta), q[1]); }
    zoom = VOYAGES.donjon.zoom(); cadrer(); placerCamera(); fin(); });
}

/* ---------- 6. LES MESSAGES ---------- */
{ const bRt = brancherCombatMulti; brancherCombatMulti = function (ch) { bRt.apply(this, arguments);
  const on = (ev, f) => ch.on('broadcast', { event: ev }, ({ payload }) => { try { f(payload); } catch (e) { console.warn(ev, e); } });
  on('retour-ping', recevoirRetourPing); on('retour-info', recevoirRetourInfo); on('retour-demande', recevoirRetourDemande); on('retour-etat', recevoirRetourEtat);
  on('etat', (P) => { if (P && P.r && inviteMulti() && !RETOUR.enCours) RETOUR.partie = P.r; });
  on('coffre', (P) => { if (P && P.i != null && MULTI.role) RETOUR.coffres.add(+P.i); }); }; }
