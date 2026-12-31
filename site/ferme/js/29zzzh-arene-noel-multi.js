'use strict';
/* L'ARENE DE NOEL A PLUSIEURS (18/12/2026, ARENE-NOEL.md, etape 3 ; Mathieu par Discord : « la grande arene en multijoueurs pour Noel, disponible a partir du
   niveau 80 », « faudra aussi laisser les cartes toutes les 5 vagues comme en arene classique ») : le jeu a plusieurs du labo (29zr, 29zs, 29zu), branche sur l'Arene.
   - le depart : le chef du groupe lance l'Arene de Noel (fenetre de l'Arene, ou l'onglet Groupe des Contacts) quand tous les membres sont sur leur ferme et prets ;
     tout le groupe part avec la carte enneigee (MULTI.genre = 'arene' : le labo a plusieurs suit alors l'Arene, lieuGroupe, 29zr) ;
   - le jeu du chef fait foi, comme au labo : ses monstres, leurs coups, les zones ; les autres voient ses monstres et lui envoient leurs coups ;
   - les vagues : le chef dit quand une vague est tenue ('nt') ; chacun a ses gains, son entracte (la carte de bonus des 5 vagues : le chef choisit pour tous, 31/12/2026, voir LA CARTE DU GROUPE), ses pots et ses repas ;
     la vague suivante attend que tout le monde soit pret ('np', NOEL_M.attente au plus) ;
   - la vie des monstres monte avec le nombre de joueurs (NOEL_M.vie par joueur en plus, a regler avec Mathieu) ;
   - a terre : un allie qui reste 3 s pres de toi te releve (29zu), sinon une seule fois tout seul ; tout le groupe a terre : fin de la partie pour tous ;
   - les cadeaux : chaque monstre abattu par le groupe compte pour chacun, chacun tire son cadeau (29zu, section 12) ; un joueur qui a deja fait son Arene de Noel
     du jour peut venir aider, sans cadeaux. */
const NOEL_M = { partsAide: [0.5, 0.25], /* (31/12/2026, « tu peux laisser mais réduire encore un peu l'xp gagné quand on va aider, que ce soit pas une zone de full farm xp », Mathieu : la part de l'XP quand on revient aider, la premiere fois du jour puis les suivantes ; les kamas ne changent pas) */ vie: 0.8, attente: 30, attente1: 40, prets: {}, applique: false };
const noelGroupe = () => typeof MULTI !== 'undefined' && MULTI.genre === 'arene' && !!MULTI.role;
const combatNoel = () => !!(combat && combat.arene && combat.arene.noel);

/* ---------- le depart ---------- */
function departNoelPossible() {
  const g = typeof monGroupe === 'function' ? monGroupe() : null; if (!g || !MULTI.canal || !MULTI.pret) return [false, 'Connexion au groupe…'];
  if (combat || lieu !== 'ferme') return [false, 'Rentre sur ta ferme, hors combat.'];
  const r = raisonNoel(); if (r) return [false, r];
  const test = MODE_TEST && estAdmin(), manque = [], prets = [];
  (g.membres || []).forEach((m) => { if (m.id === MULTI.moi) return; const p = MULTI.presents[m.id];
    if (!p) manque.push(echapper(m.pseudo) + ' (pas connecté)'); else if (p.etat !== 'ferme') manque.push(echapper(m.pseudo) + ' (pas sur sa ferme)'); else if (!m.pret) prets.push(echapper(m.pseudo)); /* (30/12/2026, « on est 2, pk je peux pas lancer ? », Mathieu : la fenêtre dit quoi faire, plus seulement « pas prêt ») */
    else if (!test && m.niveau != null && +m.niveau < NOEL_JEU.niv) manque.push(echapper(m.pseudo) + ' (niveau ' + m.niveau + ')'); });
  if ((g.membres || []).length < 2) return [false, 'Invite au moins un ami.'];
  if (prets.length) manque.push(null); const attend = manque.filter(Boolean);
  return manque.length ? [false, (attend.length ? 'En attente : ' + attend.join(', ') + '. ' : '') + (prets.length ? prets.join(' et ') + (prets.length > 1 ? ' doivent' : ' doit') + ' toucher le bouton vert «\u00a0Prêt\u00a0», à gauche de ' + (prets.length > 1 ? 'leur' : 'son') + ' écran.' : '')] : [true, ''];
}
/* LA FORCE DES MONSTRES A PLUSIEURS (31/12/2026, « ca prend le niveau moyen des membres pour la difficulte ? » puis « moyenne haute ? », Mathieu) : la moyenne des derniers boss battus par chacun, arrondie au palier du
   dessus (110 et 60 : 90) ; jamais au-dessus du plus fort, et rien ne change entre joueurs du meme palier. Chacun annonce le sien dans sa presence (ar) ; un joueur pas encore a jour : d'apres son niveau. */
function forceGroupe() { const g = monGroupe(); if (!g || !(g.membres || []).length) return nAreneSoi(); const L = g.membres.map((m) => { if (m.id === MULTI.moi) return nAreneSoi(); const p = (MULTI.presents || {})[m.id] || {}, n = +p.ar || 10 * Math.floor(((+p.niv || +m.niveau || 1) - 1) / 10); return Math.max(10, Math.min(VAGUES_TOTAL, n)); }); return 10 * Math.ceil(L.reduce((a, b) => a + b, 0) / L.length / 10); }
function remiseNoelMulti() { NOEL_M.force = 0; MULTI.genre = 'arene'; MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear(); MULTI_C.vu = {}; NOEL_M.prets = {}; MULTI.depart = horlogeJeu.reel(); MULTI.dernier = null; }
async function lancerNoelGroupe() {
  const [ok, raison] = departNoelPossible(); if (!ok) { toast(raison || 'Pas encore.', 'alerte'); return; }
  const g = monGroupe(), ids = (g.membres || []).map((m) => m.id);
  MULTI.role = 'chef'; MULTI.chefId = MULTI.moi; MULTI.nDepart = Math.max(1, ids.length); remiseNoelMulti(); NOEL_M.membres = ids; NOEL_M.force = forceGroupe();
  try { MULTI.canal.send({ type: 'broadcast', event: 'depart', payload: { chef: MULTI.moi, membres: ids, t: horlogeJeu.reel(), genre: 'arene' } }); } catch (e) { MULTI.role = null; MULTI.genre = null; toast('Le départ n\'a pas pu partir, réessaie.', 'alerte'); return; }
  suivrePresence(true); if (!(await partirAreneNoel({ groupe: true }))) { finMulti(); }
}
{ const rdN = recevoirDepart; recevoirDepart = function (P) {
    if (!P || P.genre !== 'arene') { if (!(typeof combat !== 'undefined' && combat)) MULTI.genre = null; return rdN.apply(this, arguments); }
    if (!Array.isArray(P.membres) || !P.membres.includes(MULTI.moi) || P.chef === MULTI.moi) return;
    if (combat || lieu !== 'ferme') { toast('Ton groupe part à la Grande Arène, mais tu es occupé : il partira sans toi.', 'alerte'); return; }
    MULTI.role = 'invite'; MULTI.chefId = P.chef; MULTI.nDepart = P.membres.length; remiseNoelMulti(); suivrePresence(true);
    toast('Ton chef lance la Grande Arène : en route !', 'or');
    Promise.resolve(partirAreneNoel({ groupe: true, invite: true })).then((ok) => { if (!ok) finMulti(); suivrePresence(true); }); }; }
const motPartXp = (p) => p === 0.5 ? 'moitié de l\'XP' : p === 0.25 ? 'un quart de l\'XP' : 'toute l\'XP';
/* l'entree : seul, comme avant ; a plusieurs, le chef a son entree du jour, un invite qui l'a deja faite vient aider sans cadeaux */
{ const paN = partirAreneNoel; partirAreneNoel = async function (o) {
    if (!o || !o.groupe) { if (noelGroupe()) return false; return paN.apply(this, arguments); }
    if (!o.invite && raisonNoel()) { toast(raisonNoel(), 'alerte'); return false; }
    if (!peutPartir('arene')) return false;
    const n = etatNoel(), deja = noelFaite(n) && !MODE_TEST; if (!deja) n.nb = (n.nb || (n.faite ? 1 : 0)) + 1; n.faite = true; NOEL_M.sansCadeaux = deja; if (deja) n.aides = (n.aides || 0) + 1; NOEL_M.partXp = deja ? NOEL_M.partsAide[Math.min(n.aides, NOEL_M.partsAide.length) - 1] : 1; sauver();
    ARENE_CARTE.force = 'noel'; ARENE_CARTE.ici = 'noel'; noelEnCours = true;
    areneSuite = true; try { fermerModale(); } catch (e) { /* rien */ } areneSuite = false;
    if (lieu !== 'arene') { if (!(await allerSur('arene'))) { if (!deja) { n.nb = Math.max(0, n.nb - 1); n.faite = n.nb > 0; } else n.aides = Math.max(0, (n.aides || 1) - 1); noelEnCours = false; ARENE_CARTE.force = null; sauver(); toast('Le ballon n\'a pas pu décoller, réessaie.', 'alerte'); return false; } }
    else { await chargerArene(); montrerIles(); }
    portesDeLaCarte(); placerDepartArene();
    toast(deja ? 'Grande Arène à plusieurs : tu as déjà fait la tienne aujourd\'hui, tu viens aider (sans cadeaux, ' + motPartXp(NOEL_M.partXp) + ').' : 'Grande Arène à plusieurs ! Les monstres abattus par le groupe comptent pour chacun.', 'or');
    setTimeout(() => { if (lieu === 'arene' && !combat && !VOYAGE.retour) lancerArene(); }, 1600); return true; }; }
{ const laN = lancerArene; lancerArene = function () { const r = laN.apply(this, arguments); try { if (combat && combat.arene && combat.arene.noel && noelGroupe()) { combat.arene.sansCadeaux = !!NOEL_M.sansCadeaux; combat.arene.partXp = NOEL_M.partXp || 1; combat.joueurs = MULTI.nDepart; } } catch (e) { /* rien */ } return r; }; }
{ const bN = butin; butin = function (mo) { const c = combat; if (c && c.arene && c.arene.noel && c.arene.sansCadeaux) { const ch = NOEL_JEU.chance; NOEL_JEU.chance = { monstre: 0, demi: 0, boss: 0 }; try { return bN.apply(this, arguments); } finally { NOEL_JEU.chance = ch; } } return bN.apply(this, arguments); }; }

/* ---------- les vagues ---------- */
{ const vtN = vagueAreneTenue; vagueAreneTenue = function (c) {
    if (c && c.arene && c.arene.noel && noelGroupe()) {
      if (c.attenteGroupe) return; /* (le chef attend que tout le monde soit pret : rien a refaire) */
      if (MULTI.role === 'invite' && !NOEL_M.applique) return; /* (chez un invite, c'est le chef qui dit quand la vague est tenue) */
      if (MULTI.role === 'chef') evtMulti({ k: 'nt', n: c.arene.k }); }
    return vtN.apply(this, arguments); }; }
{ const avN = appliquerVagueArene; appliquerVagueArene = function (c, p) {
    if (c && c.arene && noelEnCours && noelGroupe()) c.arene.noel = true; /* (la premiere vague part avant que lancerArene ne marque la partie, 29zzzg) */
    if (!(c && c.arene && c.arene.noel && noelGroupe()) || NOEL_M.lache) return avN.apply(this, arguments);
    if (MULTI.role === 'invite') { c.arene.k = p.k; c.n = p.n; c.file = []; c.total = p.f.length; c.attente = 0; c.victoire = 0; try { son('vague'); } catch (e) { /* rien */ }
      toast('Grande Arène, vague ' + p.k + ' : ' + p.f.length + ' monstres !', 'alerte'); try { majCombatHud(); } catch (e) { /* rien */ } evtMulti({ k: 'np', n: p.k, id: MULTI.moi }); return; }
    NOEL_M.prets[MULTI.moi] = p.k; if (tousPretsNoel(p.k)) return avN.apply(this, arguments);
    c.attenteGroupe = { p, t0: horlogeJeu.reel() }; toast('Ton groupe se prépare : la vague ' + p.k + ' part dès que tout le monde est prêt.', 'or'); }; }
const invitesNoel = (k) => (k <= 1 ? (NOEL_M.membres || []).filter((id) => id !== MULTI.moi) : Object.keys(MULTI.presents || {}).filter((id) => id !== MULTI.moi && MULTI.presents[id] && MULTI.presents[id].etat === 'donjon')); /* (la premiere vague attend tous les partants, meme encore en route) */
const tousPretsNoel = (k) => invitesNoel(k).every((id) => (NOEL_M.prets[id] || 0) >= k || MULTI_C.terre[id]);
setInterval(() => { try { const c = combat; if (!c || c.fin || !c.attenteGroupe || !chefMulti()) return; const A = c.attenteGroupe, lim = A.p.k <= 1 ? NOEL_M.attente1 : NOEL_M.attente;
  if (!tousPretsNoel(A.p.k) && horlogeJeu.reel() - A.t0 < lim * 1000) return; delete c.attenteGroupe; NOEL_M.lache = true; try { appliquerVagueArene(c, A.p); } finally { NOEL_M.lache = false; } } catch (e) { console.warn('Grande Arène, vague', e); } }, 250);
/* (18/12/2026, premier soir de l'Arene de Noel a 4, « les monstres n'ont jamais spawn », Mathieu : le « pret » d'un invite arrive avant que le chef soit en combat,
   il se perdait, et le chef attendait sans rien dire. L'invite redit ou il en est toutes les 2 s ; le chef voit qui il attend et dans combien de temps ca part) */
setInterval(() => { try { const c = combat; if (!c || c.fin || !inviteMulti() || !combatNoel() || !(c.arene.k >= 1)) return;
  envoyerMulti('evt', { k: 'np', n: c.arene.k, id: MULTI.moi, s: String(MULTI.moi || '').slice(0, 6) + ':r' + (++MULTI_C.sEvt) }); } catch (e) { /* rien */ } }, 2000);
setInterval(() => { try { const c = combat; if (!c || c.fin || !c.attenteGroupe || !chefMulti()) return; const A = c.attenteGroupe, lim = A.p.k <= 1 ? NOEL_M.attente1 : NOEL_M.attente;
  const reste = Math.max(0, Math.ceil(lim - (horlogeJeu.reel() - A.t0) / 1000)), qui = invitesNoel(A.p.k).filter((id) => !((NOEL_M.prets[id] || 0) >= A.p.k || MULTI_C.terre[id])).map((id) => (MULTI.presents[id] || {}).pseudo || 'un joueur');
  if (qui.length) toast('Vague ' + A.p.k + ' : on attend ' + qui.join(', ') + ' (au plus ' + reste + ' s).', 'or'); } catch (e) { /* rien */ } }, 5000);
/* la vie des monstres selon le nombre de joueurs, chez le chef */
{ const apN = apparaitre; apparaitre = function (type, pres) { const c = combat, n0 = c && c.monstres ? c.monstres.length : 0, r = apN.apply(this, arguments);
    try { if (c && c === combat && c.arene && c.arene.noel && chefMulti() && c.monstres.length > n0 && !(pres && pres.refletM)) { const k = 1 + NOEL_M.vie * Math.max(0, (MULTI.nDepart || 1) - 1);
      c.monstres.slice(n0).forEach((o) => { if (o.noelVie) return; o.noelVie = true; o.pv = Math.round(o.pv * k); o.pvMax = Math.round(o.pvMax * k); }); } } catch (e) { /* rien */ }
    return r; }; }

/* ---------- les evenements : vague tenue, pret, fin ---------- */
{ const reN = recevoirEvt; recevoirEvt = function (P) {
    const dup = !!(P && P.s && MULTI_C.sVu[P.s]);
    if (P && !dup && P.k === 'fin' && inviteMulti() && combatNoel()) { if (P.s) MULTI_C.sVu[P.s] = 1; finNoelRecue(P.f ? 'Ton chef a quitté la Grande Arène : fin de la partie.' : 'Fin de la partie.'); return; }
    const r = reN.apply(this, arguments); if (dup || !P) return r;
    try { if (P.k === 'np' && MULTI.role === 'chef' && noelGroupe() && P.id) /* (pas chefMulti : un invite arrive parfois dans l'arene avant le chef, son « pret » tombait alors avant le combat du chef et se perdait, 18/12) */ NOEL_M.prets[P.id] = Math.max(NOEL_M.prets[P.id] || 0, +P.n || 0);
      else if (P.k === 'nca' && inviteMulti() && combatNoel()) recevoirCarteM(P);
      else if (P.k === 'nt' && inviteMulti() && combatNoel()) { const c = combat; c.arene.k = +P.n || c.arene.k; NOEL_M.applique = true; try { vagueAreneTenue(c); } finally { NOEL_M.applique = false; } }
      else if (P.k === 'nfin' && inviteMulti() && combatNoel()) finNoelRecue(P.d ? 'Tout le groupe est à terre : fin de la partie.' : 'Ton chef a quitté la Grande Arène : fin de la partie.'); } catch (e) { console.warn('Grande Arène, événement', e); }
    return r; }; }
function finNoelRecue(txt) { const debout = !MULTI_C.terre[MULTI.moi]; toast(txt, 'alerte'); NOEL_M.applique = true; try { finArene(false); } finally { NOEL_M.applique = false; }
  if (debout) document.querySelectorAll('#carte h2').forEach((h) => { h.innerHTML = h.innerHTML.replace('À terre dans l\'Arène !', 'Fin de la partie'); }); } /* (28/12/2026 : quand le chef s'en va, un invite debout lisait « A terre » sur son bilan) */
/* la fin : le chef l'annonce aux autres ; tout le groupe a terre (verifierDefaite, 29zs) passe par finDonjon : ici, c'est la fin de l'Arene */
{ const fdN = finDonjon; finDonjon = function (gagne, fuite) { if (combatNoel() && noelGroupe()) { if (chefMulti()) NOEL_M.defaite = !gagne && !fuite; finArene(!!fuite); return; } return fdN.apply(this, arguments); }; }
{ const faN = finArene; finArene = function (abandon) {
    const groupe = combatNoel() && noelGroupe() && !combat.fin, chef = groupe && chefMulti();
    if (chef && !NOEL_M.applique) evtMulti({ k: 'nfin', d: NOEL_M.defaite ? 1 : 0 }); NOEL_M.defaite = false;
    const r = faN.apply(this, arguments);
    if (groupe) { const part = NOEL_M.partXp || 1; NOEL_M.partXp = 1; finMulti(); const bil = document.querySelector('#carte .noel-bilan'); if (bil) bil.insertAdjacentHTML('afterend', '<p class="hdv-aide" style="text-align:center">Partie à plusieurs : tous les monstres abattus par le groupe ont compté pour toi.' + (part < 1 ? ' Tu revenais aider : ' + motPartXp(part) + '.' : '') + '</p>'); }
    return r; }; }
{ const fmN = finMulti; finMulti = function () { const r = fmN.apply(this, arguments); MULTI.genre = null; NOEL_M.force = 0; NOEL_M.prets = {}; NOEL_M.membres = []; NOEL_M.sansCadeaux = false; return r; }; }

/* ---------- les boutons : la fenetre de l'Arene et l'onglet Groupe ---------- */
function blocNoelGroupe() {
  const g = typeof monGroupe === 'function' ? monGroupe() : null; if (!g || (g.membres || []).length < 2 || typeof multiOk !== 'function' || !multiOk()) return '';
  if (!suisChef()) return '<p class="hdv-aide">Tu es dans un groupe : ton chef peut lancer la Grande Arène pour tout le groupe.</p>';
  const [ok, raison] = departNoelPossible();
  return '<div class="noel-groupe"><button class="btn kamas" data-noel-groupe' + (ok ? '' : ' disabled') + '>Lancer avec mon groupe (' + (g.membres || []).length + ')</button>' + (ok ? '' : '<small>' + raison + '</small>') + '</div>';
}
/* la case « A plusieurs » du bloc de la fenetre de l'Arene : toujours un bouton, avec ce qui manque dessous */
function voieNoelMulti() {
  const g = typeof monGroupe === 'function' ? monGroupe() : null, n = g ? (g.membres || []).length : 0;
  if (!g || n < 2) return '<button class="btn" data-noel-contacts>Former un groupe</button>';
  if (!suisChef()) return '<small>Tu es dans un groupe : c\'est ton chef qui lance.</small>';
  const [ok, raison] = typeof multiOk === 'function' && multiOk() ? departNoelPossible() : [false, 'Connexion au groupe…'];
  return (ok ? '' : '<small>' + raison + '</small>') + '<button class="btn kamas" data-noel-groupe' + (ok ? '' : ' disabled') + '>Lancer avec mon groupe (' + n + ')</button>';
}
{ const oaM = ouvrirArene; ouvrirArene = function () { const r = oaM.apply(this, arguments); try { const v = document.querySelector('#carte .noel-multi'); if (v) v.insertAdjacentHTML('beforeend', voieNoelMulti()); } catch (e) { /* rien */ } return r; }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-noel-contacts]') : null; if (b) { e.stopPropagation(); ouvrirContacts('groupe'); } }, true);
{ const vgN = vueGroupe; vueGroupe = function () { const h = vgN.apply(this, arguments); try { if (!noelOuvert()) return h; const b = blocNoelGroupe(); if (!b) return h;
    return h + '<div class="hdv-section">La Grande Arène à plusieurs</div><p class="hdv-aide">Dès le niveau ' + NOEL_JEU.niv + ', de 2 à 5 joueurs : les vagues de l\'Arène sur la grande carte, une carte de bonus toutes les 5 vagues, choisie par le chef pour tout le groupe, et des cadeaux pour chacun. Les monstres ont la force moyenne du groupe : pour vous, celle de la vague ' + forceGroupe() + '. Un allié qui reste 3 s près de toi te relève. Ton Arène du jour est déjà faite ? Tu peux revenir aider, sans cadeaux : moitié de l\'XP la première fois, un quart ensuite.</p>' + b; } catch (e) { return h; } }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-noel-groupe]') : null; if (b) { e.stopPropagation(); lancerNoelGroupe(); } }, true);
{ const st = document.createElement('style'); st.textContent = '.noel-groupe{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:-4px 0 12px}.noel-groupe small{color:#ffd27a}'; document.head.appendChild(st); }

/* L'ENTREE DU 18/12 RENDUE (« Oui, rends-la », Mathieu, 18/12/2026 au soir) : la premiere Arene de Noel a quatre (Rorschach, Yannick, Madazezette, kazz) n'a jamais
   lance sa premiere vague (record a 0) ; leur entree du jour leur revient une fois, par le jeu (une ecriture en base serait ecrasee par une partie ouverte) */
const NOEL_RENDU = { jour: 'Fri Dec 18 2026', cle: 'rendu1812', comptes: ['9a67160a-0234-46dc-aeb3-f52e3d03408b', 'ca553f90-eebd-4776-8832-92f7dfa86e3f', '0bcec130-844c-4a2f-b9f0-1dc63d358e3c', '17a011ab-0ce8-42dc-9663-f6c431cb4dea'] };
setInterval(() => { try { if (!S_ || !S_.perso || combat || !enLigneSv.compte /* (le compte n'est rempli qu'en ligne) */ || !NOEL_RENDU.comptes.includes(enLigneSv.compte)) return;
  const n = S_.areneNoel; if (!n || n.jour !== NOEL_RENDU.jour || !n.faite || n[NOEL_RENDU.cle] || (n.record || 0) > 0) return;
  n.faite = false; n[NOEL_RENDU.cle] = true; sauver(); toast('Ton entrée de la Grande Arène t\'est rendue : la partie à plusieurs n\'avait pas démarré.', 'or'); } catch (e) { /* rien */ } }, 3000);

/* LA CARTE DU GROUPE (31/12/2026, « il faudrait que le chef decide pour tout le monde, mais tout le monde voit l'affichage des cartes et qu'ils voient que le chef selectionne la carte », Mathieu ; avant, chacun tirait
   et choisissait les siennes) : le chef tire trois cartes, les envoie a tous (nca : n la vague, L les cartes, v celle qu'il vise, p celle qu'il prend) ; son nom suit la carte visee chez les invites ; la carte prise s'allume
   chez tout le monde, puis chacun la recoit. Le message repart toutes les 2 s : un invite en retard rattrape. Un chef a l'ancienne version n'envoie rien : au bout de 8 s, l'invite choisit seul, comme avant. */
const CARTE_M = { n: 0, L: null, v: -1, p: null, faite: 0, tp: 0, t0: 0, seul: 0, montre: 1500 };
const carteGroupe = () => { const c = combat; return !!(c && !c.fin && c.arene && c.arene.noel && noelGroupe()); };
const nomChefM = () => (MULTI.role === 'chef' ? pseudoMulti() : (MULTI.presents[MULTI.chefId] || {}).pseudo) || 'Ton chef';
const messageCarteM = () => ({ k: 'nca', n: CARTE_M.n, L: CARTE_M.L, v: CARTE_M.v, p: CARTE_M.p });
const redireCarteM = () => envoyerMulti('evt', Object.assign(messageCarteM(), { s: String(MULTI.moi || '').slice(0, 6) + ':c' + (++MULTI_C.sEvt) }));
{ const tb = tirerBonusArene; tirerBonusArene = function () { let L = tb.apply(this, arguments); if (!carteGroupe()) return L;
    if (MULTI.role !== 'chef') { const n = combat.arene.tenues; if (CARTE_M.n === n && CARTE_M.L) return CARTE_M.L.slice(); Object.assign(CARTE_M, { t0: horlogeJeu.reel() }); return L; }
    for (let i = 0; i < 20 && L.some((id) => BONUS_ARENE[id].requiert); i++) L = tb.apply(this, arguments); /* (pas de carte qui demande une piece legendaire ou un ulti : un equipier ne l'a peut-etre pas) */
    Object.assign(CARTE_M, { n: combat.arene.tenues, L: L.slice(), v: -1, p: null, tp: 0 }); evtMulti(messageCarteM()); return L; }; }
function recevoirCarteM(P) { if (!(P.n >= CARTE_M.n) || !Array.isArray(P.L)) return; const L = P.L.filter((id) => BONUS_ARENE[id]), neuf = P.n !== CARTE_M.n; if (!L.length) return;
  Object.assign(CARTE_M, { n: P.n, L, v: P.v == null ? -1 : P.v, p: P.p && BONUS_ARENE[P.p] ? P.p : neuf ? null : CARTE_M.p }); suivreCarteM(); }
/* chez l'invite : les cartes du chef a la place des siennes, puis sa carte */
function suivreCarteM() { const c = combat; if (!carteGroupe() || MULTI.role !== 'invite' || CARTE_M.faite >= CARTE_M.n || c.arene.tenues !== CARTE_M.n) return; const A = c.arene;
  if (A.choix && CARTE_M.seul !== CARTE_M.n && A.choix.join() !== CARTE_M.L.join()) { A.choix = CARTE_M.L.slice(); A.choixVu = false; if (c.entracte) ouvrirEntracte(); }
  if (CARTE_M.p && !CARTE_M.tp) { CARTE_M.tp = horlogeJeu.reel(); try { son('niveau'); } catch (e) { /* rien */ } } peindreCarteM(); }
function donnerCarteM() { const c = combat, id = CARTE_M.p, n = CARTE_M.n; CARTE_M.faite = n; CARTE_M.tp = 0; if (!carteGroupe() || !id) return; NOEL_M.donne = true;
  try { if (c.entracte && c.arene.choix) { if (!c.arene.choix.includes(id)) c.arene.choix = [id]; prendreBonusArene(id); }
    else if (c.arene.choix) { const b = c.arene.bonus = c.arene.bonus || {}; b[id] = (b[id] || 0) + 1; c.arene.choix = null; if (id === 'vita') { const plus = Math.round(c.pvMax * 0.1); c.pvMax += plus; c.pv += plus; } c.p11 = null; toast('Carte du groupe : ' + BONUS_ARENE[id].nom + ' (' + effetCarte(BONUS_ARENE[id]) + ').', 'or'); } } finally { NOEL_M.donne = false; } }
{ const pr = prendreBonusArene; prendreBonusArene = function (id) { const c = combat; if (!carteGroupe() || NOEL_M.donne || (MULTI.role === 'invite' && CARTE_M.seul === c.arene.tenues)) return pr.apply(this, arguments);
    if (MULTI.role === 'invite') { toast('C\'est ' + nomChefM() + ' qui choisit la carte du groupe.'); return; }
    if (!c.arene.choix || !c.arene.choix.includes(id) || CARTE_M.p) return; CARTE_M.p = id; CARTE_M.v = CARTE_M.L.indexOf(id); CARTE_M.tp = horlogeJeu.reel(); evtMulti(messageCarteM()); try { son('niveau'); } catch (e) { /* rien */ } peindreCarteM(); }; }
/* ce qui se voit : le titre, le nom du chef sur la carte visee, la carte prise */
function peindreCarteM() { const c = combat; if (!carteGroupe() || modaleOuverte !== 'entracte' || !c.arene.choix || (MULTI.role === 'invite' && CARTE_M.seul === c.arene.tenues)) return; const inv = MULTI.role === 'invite', R = document.querySelector('#modale .bca-rang'); if (!R) return; const nom = echapper(nomChefM());
  const ti = R.previousElementSibling; if (ti && ti.classList.contains('hdv-section')) { const x = CARTE_M.p ? 'La carte du groupe : ' + BONUS_ARENE[CARTE_M.p].nom : inv ? nom + ' choisit la carte du groupe' : 'Choisis la carte de tout le groupe'; if (ti.innerHTML !== x) ti.innerHTML = x; }
  const bt = document.querySelector('#modale [data-entracte-suite]'); if (bt && bt.disabled) { const x = inv ? 'Ton chef choisit la carte' : 'Choisis d\'abord la carte'; if (bt.textContent !== x) bt.textContent = x; }
  const ph = [...document.querySelectorAll('#modale p.hdv-aide')].find((e) => e.innerHTML.includes('choisis ta carte, ')); if (ph) ph.innerHTML = ph.innerHTML.replace('choisis ta carte, ', inv ? '' : 'choisis la carte du groupe, ');
  if (inv && (CARTE_M.p || CARTE_M.v >= 0) && CARTE_M.montree !== CARTE_M.n) { CARTE_M.montree = CARTE_M.n; try { R.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* rien */ } } /* (les cartes sont sous le coffre du boss : elles viennent a l'ecran quand le chef s'en occupe) */
  [...R.children].forEach((e, i) => { const pris = CARTE_M.p && CARTE_M.L[i] === CARTE_M.p, vise = !CARTE_M.p && inv && CARTE_M.v === i; e.classList.toggle('bca-invite', inv || !!CARTE_M.p); e.classList.toggle('bca-prise', !!pris); e.classList.toggle('bca-non', !!CARTE_M.p && !pris); e.classList.toggle('bca-vise', vise);
    let q = e.querySelector('.bca-qui'); if (pris || vise) { if (!q) { q = document.createElement('span'); q.className = 'bca-qui'; q.textContent = nomChefM(); e.appendChild(q); } } else if (q) q.remove(); }); }
{ const oe = ouvrirEntracte; ouvrirEntracte = function () { const r = oe.apply(this, arguments); try { peindreCarteM(); } catch (e) { console.warn('Carte du groupe', e); } return r; }; }
/* la carte que le chef vise (souris, manette ou clavier) */
{ let der = 0, att_ = null; const viser = (e) => { if (!carteGroupe() || MULTI.role !== 'chef' || CARTE_M.p || modaleOuverte !== 'entracte') return; const b = e.target && e.target.closest ? e.target.closest('.bca-rang [data-bonus-arene]') : null, v = b ? [...b.parentNode.children].indexOf(b) : -1; if (v < 0 || v === CARTE_M.v) return; CARTE_M.v = v;
    const t = horlogeJeu.reel(); clearTimeout(att_); if (t - der > 180) { der = t; redireCarteM(); } else att_ = setTimeout(() => { der = horlogeJeu.reel(); if (carteGroupe() && !CARTE_M.p) redireCarteM(); }, 190); };
  document.addEventListener('pointerover', viser, true); document.addEventListener('focusin', viser, true); }
setInterval(() => { try { if (!carteGroupe()) { if (CARTE_M.n && !(combat && !combat.fin)) Object.assign(CARTE_M, { n: 0, L: null, v: -1, p: null, faite: 0, tp: 0, seul: 0, montree: 0 }); return; } const c = combat, t = horlogeJeu.reel();
  if (CARTE_M.tp && t - CARTE_M.tp > CARTE_M.montre) { donnerCarteM(); return; }
  if (MULTI.role === 'invite' && c.entracte && c.arene.choix) { if (CARTE_M.n === c.arene.tenues) suivreCarteM(); else if (CARTE_M.t0 && t - CARTE_M.t0 > 8000 && CARTE_M.seul !== c.arene.tenues) { CARTE_M.seul = c.arene.tenues; ouvrirEntracte(); } } } catch (e) { console.warn('Carte du groupe', e); } }, 200);
setInterval(() => { try { const c = combat; if (carteGroupe() && MULTI.role === 'chef' && CARTE_M.n && CARTE_M.L && (c.entracte || c.attenteGroupe) && CARTE_M.n === c.arene.tenues) redireCarteM(); } catch (e) { /* rien */ } }, 2000);
{ const st = document.createElement('style'); st.textContent = '.bca{transition:transform .22s,opacity .3s,filter .3s}.bca.bca-invite{pointer-events:none;cursor:default}.bca.bca-vise{transform:translateY(-.6em) rotate(-1.2deg)}.bca.bca-vise .bca-face:first-child{box-shadow:0 .36em 0 var(--bord),0 1.4em 2em rgba(59,42,26,.32),0 0 0 .3em rgba(255,214,90,.75)}' +
  '.bca.bca-prise{transform:translateY(-.5em) scale(1.03);z-index:3}.bca.bca-prise .bca-face:first-child{box-shadow:0 .36em 0 #6e4a10,0 0 0 .34em #ffd65a,0 0 2.4em .7em rgba(255,200,70,.7)}.bca.bca-non{opacity:.34!important;filter:saturate(.35)}' +
  '.bca-qui{position:absolute;bottom:-1.75em;left:50%;transform:translateX(-50%);z-index:5;max-width:112%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#ffd65a;color:#3b2a1a;border:.16em solid #3b2a1a;border-radius:.8em;font:400 1.02em/1 var(--f-titre);padding:.36em .7em}'; document.head.appendChild(st); }
