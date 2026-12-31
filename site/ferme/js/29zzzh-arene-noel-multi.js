'use strict';
/* L'ARENE DE NOEL A PLUSIEURS (18/12/2026, ARENE-NOEL.md, etape 3 ; Mathieu par Discord : « la grande arene en multijoueurs pour Noel, disponible a partir du
   niveau 80 », « faudra aussi laisser les cartes toutes les 5 vagues comme en arene classique ») : le jeu a plusieurs du labo (29zr, 29zs, 29zu), branche sur l'Arene.
   - le depart : le chef du groupe lance l'Arene de Noel (fenetre de l'Arene, ou l'onglet Groupe des Contacts) quand tous les membres sont sur leur ferme et prets ;
     tout le groupe part avec la carte enneigee (MULTI.genre = 'arene' : le labo a plusieurs suit alors l'Arene, lieuGroupe, 29zr) ;
   - le jeu du chef fait foi, comme au labo : ses monstres, leurs coups, les zones ; les autres voient ses monstres et lui envoient leurs coups ;
   - les vagues : le chef dit quand une vague est tenue ('nt') ; chacun a ses gains, ses cartes de bonus toutes les 5 vagues, son entracte, ses pots et ses repas ;
     la vague suivante attend que tout le monde soit pret ('np', NOEL_M.attente au plus) ;
   - la vie des monstres monte avec le nombre de joueurs (NOEL_M.vie par joueur en plus, a regler avec Mathieu) ;
   - a terre : un allie qui reste 3 s pres de toi te releve (29zu), sinon une seule fois tout seul ; tout le groupe a terre : fin de la partie pour tous ;
   - les cadeaux : chaque monstre abattu par le groupe compte pour chacun, chacun tire son cadeau (29zu, section 12) ; un joueur qui a deja fait son Arene de Noel
     du jour peut venir aider, sans cadeaux. */
const NOEL_M = { vie: 0.8, attente: 30, attente1: 40, prets: {}, applique: false };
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
    if (combat || lieu !== 'ferme') { toast('Ton groupe part à l\'Arène de Noël, mais tu es occupé : il partira sans toi.', 'alerte'); return; }
    MULTI.role = 'invite'; MULTI.chefId = P.chef; MULTI.nDepart = P.membres.length; remiseNoelMulti(); suivrePresence(true);
    toast('🎄 Ton chef lance l\'Arène de Noël : en route !', 'or');
    Promise.resolve(partirAreneNoel({ groupe: true, invite: true })).then((ok) => { if (!ok) finMulti(); suivrePresence(true); }); }; }
/* l'entree : seul, comme avant ; a plusieurs, le chef a son entree du jour, un invite qui l'a deja faite vient aider sans cadeaux */
{ const paN = partirAreneNoel; partirAreneNoel = async function (o) {
    if (!o || !o.groupe) { if (noelGroupe()) return false; return paN.apply(this, arguments); }
    if (!o.invite && raisonNoel()) { toast(raisonNoel(), 'alerte'); return false; }
    if (!peutPartir('arene')) return false;
    const n = etatNoel(), deja = noelFaite(n) && !MODE_TEST; if (!deja) n.nb = (n.nb || (n.faite ? 1 : 0)) + 1; n.faite = true; NOEL_M.sansCadeaux = deja; sauver();
    ARENE_CARTE.force = 'noel'; ARENE_CARTE.ici = 'noel'; noelEnCours = true;
    areneSuite = true; try { fermerModale(); } catch (e) { /* rien */ } areneSuite = false;
    if (lieu !== 'arene') { if (!(await allerSur('arene'))) { if (!deja) { n.nb = Math.max(0, n.nb - 1); n.faite = n.nb > 0; } noelEnCours = false; ARENE_CARTE.force = null; sauver(); toast('Le ballon n\'a pas pu décoller, réessaie.', 'alerte'); return false; } }
    else { await chargerArene(); montrerIles(); }
    portesDeLaCarte(); placerDepartArene();
    toast(deja ? '🎄 Arène de Noël à plusieurs : tu as déjà fait la tienne aujourd\'hui, tu viens aider (sans cadeaux).' : '🎄 Arène de Noël à plusieurs ! Les monstres abattus par le groupe comptent pour chacun.', 'or');
    setTimeout(() => { if (lieu === 'arene' && !combat && !VOYAGE.retour) lancerArene(); }, 1600); return true; }; }
{ const laN = lancerArene; lancerArene = function () { const r = laN.apply(this, arguments); try { if (combat && combat.arene && combat.arene.noel && noelGroupe()) { combat.arene.sansCadeaux = !!NOEL_M.sansCadeaux; combat.joueurs = MULTI.nDepart; } } catch (e) { /* rien */ } return r; }; }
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
      toast('Arène de Noël, vague ' + p.k + ' : ' + p.f.length + ' monstres !', 'alerte'); try { majCombatHud(); } catch (e) { /* rien */ } evtMulti({ k: 'np', n: p.k, id: MULTI.moi }); return; }
    NOEL_M.prets[MULTI.moi] = p.k; if (tousPretsNoel(p.k)) return avN.apply(this, arguments);
    c.attenteGroupe = { p, t0: horlogeJeu.reel() }; toast('Ton groupe se prépare : la vague ' + p.k + ' part dès que tout le monde est prêt.', 'or'); }; }
const invitesNoel = (k) => (k <= 1 ? (NOEL_M.membres || []).filter((id) => id !== MULTI.moi) : Object.keys(MULTI.presents || {}).filter((id) => id !== MULTI.moi && MULTI.presents[id] && MULTI.presents[id].etat === 'donjon')); /* (la premiere vague attend tous les partants, meme encore en route) */
const tousPretsNoel = (k) => invitesNoel(k).every((id) => (NOEL_M.prets[id] || 0) >= k || MULTI_C.terre[id]);
setInterval(() => { try { const c = combat; if (!c || c.fin || !c.attenteGroupe || !chefMulti()) return; const A = c.attenteGroupe, lim = A.p.k <= 1 ? NOEL_M.attente1 : NOEL_M.attente;
  if (!tousPretsNoel(A.p.k) && horlogeJeu.reel() - A.t0 < lim * 1000) return; delete c.attenteGroupe; NOEL_M.lache = true; try { appliquerVagueArene(c, A.p); } finally { NOEL_M.lache = false; } } catch (e) { console.warn('Arène de Noël, vague', e); } }, 250);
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
    if (P && !dup && P.k === 'fin' && inviteMulti() && combatNoel()) { if (P.s) MULTI_C.sVu[P.s] = 1; finNoelRecue(P.f ? 'Ton chef a quitté l\'Arène de Noël : fin de la partie.' : 'Fin de la partie.'); return; }
    const r = reN.apply(this, arguments); if (dup || !P) return r;
    try { if (P.k === 'np' && MULTI.role === 'chef' && noelGroupe() && P.id) /* (pas chefMulti : un invite arrive parfois dans l'arene avant le chef, son « pret » tombait alors avant le combat du chef et se perdait, 18/12) */ NOEL_M.prets[P.id] = Math.max(NOEL_M.prets[P.id] || 0, +P.n || 0);
      else if (P.k === 'nt' && inviteMulti() && combatNoel()) { const c = combat; c.arene.k = +P.n || c.arene.k; NOEL_M.applique = true; try { vagueAreneTenue(c); } finally { NOEL_M.applique = false; } }
      else if (P.k === 'nfin' && inviteMulti() && combatNoel()) finNoelRecue(P.d ? 'Tout le groupe est à terre : fin de la partie.' : 'Ton chef a quitté l\'Arène de Noël : fin de la partie.'); } catch (e) { console.warn('Arène de Noël, événement', e); }
    return r; }; }
function finNoelRecue(txt) { const debout = !MULTI_C.terre[MULTI.moi]; toast(txt, 'alerte'); NOEL_M.applique = true; try { finArene(false); } finally { NOEL_M.applique = false; }
  if (debout) document.querySelectorAll('#carte h2').forEach((h) => { h.innerHTML = h.innerHTML.replace('À terre dans l\'Arène !', 'Fin de la partie'); }); } /* (28/12/2026 : quand le chef s'en va, un invite debout lisait « A terre » sur son bilan) */
/* la fin : le chef l'annonce aux autres ; tout le groupe a terre (verifierDefaite, 29zs) passe par finDonjon : ici, c'est la fin de l'Arene */
{ const fdN = finDonjon; finDonjon = function (gagne, fuite) { if (combatNoel() && noelGroupe()) { if (chefMulti()) NOEL_M.defaite = !gagne && !fuite; finArene(!!fuite); return; } return fdN.apply(this, arguments); }; }
{ const faN = finArene; finArene = function (abandon) {
    const groupe = combatNoel() && noelGroupe() && !combat.fin, chef = groupe && chefMulti();
    if (chef && !NOEL_M.applique) evtMulti({ k: 'nfin', d: NOEL_M.defaite ? 1 : 0 }); NOEL_M.defaite = false;
    const r = faN.apply(this, arguments);
    if (groupe) { finMulti(); const bil = document.querySelector('#carte .noel-bilan'); if (bil) bil.insertAdjacentHTML('afterend', '<p class="hdv-aide" style="text-align:center">Partie à plusieurs : tous les monstres abattus par le groupe ont compté pour toi.</p>'); }
    return r; }; }
{ const fmN = finMulti; finMulti = function () { const r = fmN.apply(this, arguments); MULTI.genre = null; NOEL_M.force = 0; NOEL_M.prets = {}; NOEL_M.membres = []; NOEL_M.sansCadeaux = false; return r; }; }

/* ---------- les boutons : la fenetre de l'Arene et l'onglet Groupe ---------- */
function blocNoelGroupe() {
  const g = typeof monGroupe === 'function' ? monGroupe() : null; if (!g || (g.membres || []).length < 2 || typeof multiOk !== 'function' || !multiOk()) return '';
  if (!suisChef()) return '<p class="hdv-aide">Tu es dans un groupe : ton chef peut lancer l\'Arène de Noël pour tout le groupe.</p>';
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
    return h + '<div class="hdv-section">🎄 L\'Arène de Noël à plusieurs</div><p class="hdv-aide">Dès le niveau ' + NOEL_JEU.niv + ', de 2 à 5 joueurs : les vagues de l\'Arène sur la grande carte enneigée, une carte de bonus toutes les 5 vagues pour chacun, et des cadeaux pour chacun. Les monstres ont la force moyenne du groupe : pour vous, celle de la vague ' + forceGroupe() + '. Un allié qui reste 3 s près de toi te relève.</p>' + b; } catch (e) { return h; } }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-noel-groupe]') : null; if (b) { e.stopPropagation(); lancerNoelGroupe(); } }, true);
{ const st = document.createElement('style'); st.textContent = '.noel-groupe{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:-4px 0 12px}.noel-groupe small{color:#ffd27a}'; document.head.appendChild(st); }

/* L'ENTREE DU 18/12 RENDUE (« Oui, rends-la », Mathieu, 18/12/2026 au soir) : la premiere Arene de Noel a quatre (Rorschach, Yannick, Madazezette, kazz) n'a jamais
   lance sa premiere vague (record a 0) ; leur entree du jour leur revient une fois, par le jeu (une ecriture en base serait ecrasee par une partie ouverte) */
const NOEL_RENDU = { jour: 'Fri Dec 18 2026', cle: 'rendu1812', comptes: ['9a67160a-0234-46dc-aeb3-f52e3d03408b', 'ca553f90-eebd-4776-8832-92f7dfa86e3f', '0bcec130-844c-4a2f-b9f0-1dc63d358e3c', '17a011ab-0ce8-42dc-9663-f6c431cb4dea'] };
setInterval(() => { try { if (!S_ || !S_.perso || combat || !enLigneSv.compte /* (le compte n'est rempli qu'en ligne) */ || !NOEL_RENDU.comptes.includes(enLigneSv.compte)) return;
  const n = S_.areneNoel; if (!n || n.jour !== NOEL_RENDU.jour || !n.faite || n[NOEL_RENDU.cle] || (n.record || 0) > 0) return;
  n.faite = false; n[NOEL_RENDU.cle] = true; sauver(); toast('🎄 Ton entrée de l\'Arène de Noël t\'est rendue : la partie à plusieurs n\'avait pas démarré.', 'or'); } catch (e) { /* rien */ } }, 3000);
