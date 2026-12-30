'use strict';
/* LE LABO A PLUSIEURS, PREMIER TEMPS DE L'ETAPE 3 DU MULTIJOUEUR (28/11/2026, « ok vas-y lance », Mathieu ; jeu-ferme/MULTIJOUEUR.md) :
   - le chef du groupe lance le laboratoire du Docteur Wabbenstein quand tous les membres sont connectes, sur leur ferme et prets ; tout le groupe part en
     montgolfiere en meme temps et arrive au meme ponton ;
   - dans le labo, chacun voit les autres persos : position, direction, marche ou arret, classe et vraie tenue (version, apparence, coiffe, cape, arme, 28/11/2026), nom au-dessus de la tete ;
   - PAS ENCORE le combat partage (deuxieme temps) : chacun a ses propres monstres, dans son propre labo ; on se voit, on ne se bat pas ensemble.
   - Rien n'est enregistre ni gagne : un joueur qui n'est pas deja en mode test passe dans un « essai » le temps du labo (comme le mode test : pas de sauvegarde,
     ni locale ni en ligne), et « Rentrer a la ferme » recharge la page, qui rend la vraie partie.
   Comment : les canaux temps reel du serveur de l'alliance (Supabase Realtime, diffusion et presence), un canal par groupe, nomme par l'identifiant du groupe
   (impossible a deviner) ; presence = qui est connecte et ou (ferme, combat, labo) ; diffusion = le depart et les positions (10 par seconde au plus, seulement
   quand on bouge, et une fois toutes les 2 s a l'arret). Aucune table, aucune fonction serveur de plus.
   Version dev : seulement pour ceux qui voient les Contacts (contactsVisibles : mode test, sortie du palier 11, comptes d'essai). */
const MULTI = { sb: null, canal: null, groupe: null, moi: null, pret: false, presents: {}, etatEnvoye: '', avatars: new Map(), essai: false, dernier: null, tEnvoi: 0, nEnvoi: 0, nRecu: 0, boucle: false, depart: 0 };
const MULTI_PAS = { envoi: 100, battement: 2000, perdu: 8000, saut: 8 }; /* (envoi : 10 par seconde au plus ; battement : a l'arret ; perdu : plus de nouvelles ; saut : au-dela, il se pose d'un coup) */
const multiOk = () => typeof contactsVisibles === 'function' && contactsVisibles() && !!window.supabase;
const lieuGroupe = () => typeof lieu !== 'undefined' && (lieu === 'donjon' || (lieu === 'arene' && MULTI.genre === 'arene') || (lieu === 'repaire' && MULTI.genre === 'repaire')); /* (le lieu ou joue le groupe : le labo, ou l'Arene de Noel, 18/12/2026, 29zzzh) */
const etatMulti = () => (lieuGroupe() ? 'donjon' : combat ? 'combat' : typeof lieu !== 'undefined' && lieu === 'ferme' ? 'ferme' : 'ailleurs');
const pseudoMulti = () => (CONTACTS.data && CONTACTS.data.moi && CONTACTS.data.moi.pseudo) || (S_ && S_.perso && S_.perso.nom) || 'Joueur';
function clientTempsReel() { if (!MULTI.sb) MULTI.sb = window.supabase.createClient(SB_URL, SB_CLE, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'ferme-temps-reel' }, realtime: { params: { eventsPerSecond: 20 } } }); return MULTI.sb; }
function fermerCanalMulti() {
  if (MULTI.canal) { MULTI.canal._ferme = true; try { MULTI.canal.send({ type: 'broadcast', event: 'quitte', payload: { id: MULTI.moi } }); } catch (e) { /* rien */ } try { MULTI.sb.removeChannel(MULTI.canal); } catch (e) { /* rien */ } }
  MULTI.canal = null; MULTI.groupe = null; MULTI.pret = false; MULTI.presents = {}; MULTI.etatEnvoye = ''; viderAvatars();
}
/* le canal suit le groupe : ouvert des qu'on est dans un groupe (relu par les Contacts), ferme sinon */
function majCanalGroupe() {
  const g = typeof monGroupe === 'function' ? monGroupe() : null, id = g && g.id, moi = CONTACTS.gr && CONTACTS.gr.moi;
  if (!multiOk() || !id || !moi) { if (MULTI.canal) fermerCanalMulti(); return; }
  if (MULTI.canal && MULTI.groupe === id) { suivrePresence(); return; }
  fermerCanalMulti(); MULTI.groupe = id; MULTI.moi = moi;
  const ch = clientTempsReel().channel('ferme-grp-' + id, { config: { broadcast: { self: false, ack: false }, presence: { key: moi } } });
  ch.on('presence', { event: 'sync' }, () => { const st = ch.presenceState(), P = {}; Object.keys(st).forEach((k) => { const L = st[k] || []; if (L.length) P[k] = L[L.length - 1]; }); MULTI.presents = P;
    MULTI.avatars.forEach((A, k) => { if (!P[k]) retirerAvatar(k); }); if (typeof modaleOuverte !== 'undefined' && modaleOuverte === 'contacts' && CONTACTS.onglet === 'groupe') redessinerContacts(); });
  ch.on('broadcast', { event: 'pos' }, ({ payload }) => recevoirPos(payload));
  ch.on('broadcast', { event: 'depart' }, ({ payload }) => recevoirDepart(payload));
  ch.on('broadcast', { event: 'quitte' }, ({ payload }) => { if (payload && payload.id) retirerAvatar(payload.id); });
  if (typeof brancherCombatMulti === 'function') brancherCombatMulti(ch); /* (le combat partage, deuxieme temps : 29zs-multi-combat.js) */
  ch.subscribe((s) => { if (ch._ferme || MULTI.canal !== ch) return;
    if (s === 'SUBSCRIBED') { MULTI.pret = true; MULTI.recoN = 0; MULTI.horsLigne = 0; suivrePresence(true); if (MULTI.reco) { MULTI.reco = false; toast('Reconnecté à ton groupe.', 'or'); } }
    else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') { MULTI.pret = false; MULTI.coupures = (MULTI.coupures || 0) + 1; reconnecterCanalMulti(); } });
  MULTI.canal = ch;
}
/* LA RECONNEXION AU GROUPE (30/11/2026, Mathieu : « Dino a crash dans la salle 1, tout a disparu autour de lui ; il a pu entrer dans la salle 2 mais il nous voyait
   plus ») : ses mesures montrent la connexion temps reel au groupe coupee en pleine partie (0 coequipier, 0 message du chef), alors que son internet marchait
   (les mesures partaient) ; le jeu ne reagissait qu'a « connecte », jamais a « coupe », et ne se reconnectait pas. Maintenant : une coupure annoncee par le canal,
   un canal qui n'est plus « rejoint » depuis 3 s, ou un invite qui ne recoit plus rien du chef pendant 5 s en pleine partie : on ferme le canal sans dire au
   revoir et on le rouvre (1,5 s, puis 3, 6, 10 s au plus entre deux essais) ; au retour de l'onglet, la verification est immediate */
function reconnecterCanalMulti() {
  if (MULTI.recoT || !MULTI.groupe) return; const d = Math.min(10000, 1500 * Math.pow(2, Math.min(3, MULTI.recoN || 0))); MULTI.recoN = (MULTI.recoN || 0) + 1;
  if (!MULTI.reco || horlogeJeu.reel() - (MULTI.recoDit || 0) > 30000) { MULTI.recoDit = horlogeJeu.reel(); toast('Connexion au groupe perdue : reconnexion…', 'alerte'); } if (!MULTI.reco) MULTI.recoDebut = horlogeJeu.reel(); MULTI.reco = true;
  MULTI.recoT = setTimeout(() => { MULTI.recoT = null; const old = MULTI.canal; if (old) { old._ferme = true; try { MULTI.sb.removeChannel(old); } catch (e) { /* rien */ } }
    MULTI.canal = null; MULTI.groupe = null; MULTI.pret = false; MULTI.horsLigne = 0; if (typeof MULTI_C !== 'undefined') MULTI_C.tEtatRecu = performance.now();
    try { const R = MULTI.sb && MULTI.sb.realtime; if (R && !R.isConnected()) R.connect(); } catch (e) { /* rien */ }
    MULTI.reconnexions = (MULTI.reconnexions || 0) + 1; try { majCanalGroupe(); } catch (e) { /* rien */ } }, d);
}
function verifierCanalMulti() {
  const ch = MULTI.canal; if (!ch || !MULTI.groupe || MULTI.recoT) return; const st = ch.state;
  if (st && st !== 'joined') { MULTI.horsLigne = (MULTI.horsLigne || 0) + 1; if (MULTI.horsLigne >= (st === 'joining' ? 10 : 3)) { MULTI.coupures = (MULTI.coupures || 0) + 1; reconnecterCanalMulti(); } return; } MULTI.horsLigne = 0;
  if (typeof inviteMulti === 'function' && inviteMulti() && lieuGroupe() && combat && !combat.fin && typeof MULTI_C !== 'undefined' && MULTI_C.tEtatRecu && performance.now() - MULTI_C.tEtatRecu > 5000) { MULTI.silences = (MULTI.silences || 0) + 1; reconnecterCanalMulti(); }
}
setInterval(() => { try { verifierCanalMulti(); } catch (e) { /* rien */ } }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { try { MULTI.horsLigne = 2; verifierCanalMulti(); } catch (e) { /* rien */ } } });
function suivrePresence(force) {
  if (!MULTI.canal || !MULTI.pret) return; const e = etatMulti(), cl = (S_ && S_.perso && S_.perso.classe) || 'iop', ca = typeof carteMulti === 'function' ? carteMulti() : {}, cle = e + '|' + cl + '|' + pseudoMulti() + JSON.stringify(ca); /* (ca : son niveau, son titre, son score et ses skins, 29zzzq, 22/12/2026) */
  if (!force && cle === MULTI.etatEnvoye) return; MULTI.etatEnvoye = cle;
  try { MULTI.canal.track(Object.assign(ca, { id: MULTI.moi, pseudo: pseudoMulti(), classe: cl, etat: e })); } catch (e2) { /* rien */ }
}
/* ---- le depart ---- */
function departPossible() { /* [ok, raison] : tous les membres connectes au canal, sur leur ferme, et prets (le chef lance : il n'a pas besoin de se dire pret) */
  const g = monGroupe(); if (!g || !MULTI.canal || !MULTI.pret) return [false, 'Connexion au groupe…'];
  if (combat || lieu !== 'ferme') return [false, 'Rentre sur ta ferme, hors combat.'];
  if (laboFermePourMoi()) return [false, 'Le laboratoire est fermé pour le moment.']; /* (30/11/2026, LABO_FERME, 02-donnees.js) */
  const manque = []; (g.membres || []).forEach((m) => { if (m.id === MULTI.moi) return; const p = MULTI.presents[m.id];
    if (!p) manque.push(echapper(m.pseudo) + ' (pas connecté)'); else if (p.etat !== 'ferme') manque.push(echapper(m.pseudo) + (p.etat === 'donjon' ? ' (déjà au labo)' : ' (en combat)')); else if (!m.pret) manque.push(echapper(m.pseudo) + ' (doit toucher «\u00a0Prêt\u00a0», à gauche de son écran)'); });
  if ((g.membres || []).length < 2) return [false, 'Invite au moins un ami.'];
  return manque.length ? [false, 'En attente : ' + manque.join(', ') + '.'] : [true, ''];
}
function lancerDepartGroupe() {
  const [ok, raison] = departPossible(); if (!ok) { toast(raison || 'Pas encore.', 'alerte'); return; }
  const g = monGroupe(), ids = (g.membres || []).map((m) => m.id);
  try { MULTI.canal.send({ type: 'broadcast', event: 'depart', payload: { chef: MULTI.moi, membres: ids, t: horlogeJeu.reel() } }); } catch (e) { toast('Le départ n\'a pas pu partir, réessaie.', 'alerte'); return; }
  lancerLaboMulti();
}
function recevoirDepart(P) {
  if (!P || !Array.isArray(P.membres) || !P.membres.includes(MULTI.moi) || P.chef === MULTI.moi) return;
  if (combat || lieu !== 'ferme') { toast('Ton groupe part au labo, mais tu es occupé : il partira sans toi.', 'alerte'); return; }
  toast('Ton chef lance le laboratoire du Docteur Wabbenstein : en route !', 'or'); lancerLaboMulti();
}
function lancerLaboMulti() {
  if (!MODE_TEST && !SORTIE_P11 && !laboPourMoi()) { try { sauver(); } catch (e) { /* rien */ } MULTI.essai = true; MODE_TEST = true; } /* (29/11/2026 : plus d'essai a la sortie du palier 11, la partie compte comme en solo) */ /* (l'essai : plus rien n'est enregistre, comme le mode test ; la vraie partie revient au retour) */
  MULTI.depart = horlogeJeu.reel(); MULTI.dernier = null; suivrePresence(true);
  try { fermerModale(); } catch (e) { /* rien */ } Promise.resolve(partirDonjon()).catch(() => {}).then(() => suivrePresence(true));
}
/* le retour : dans l'essai, la page se recharge et rend la vraie partie */
{ const am0 = actionMontgolfiere; actionMontgolfiere = function (a) { if (MULTI.essai && a === 'rentrer') { fermerCanalMulti(); toast('Retour à la ferme…', 'or'); setTimeout(() => location.reload(), 300); return; } return am0.apply(this, arguments); }; }
{ const rf0 = rentrerFerme; rentrerFerme = function () { if (MULTI.essai) { fermerCanalMulti(); setTimeout(() => location.reload(), 300); return Promise.resolve(false); } return rf0.apply(this, arguments); }; }
/* ---- les positions ---- */
/* (sa position a envoyer, ou null si rien n'a change ; en combat partage, elle part dans le message du combat, 29zs : un seul message par joueur et par dixieme de seconde) */
function posMulti() {
  if (!MULTI.canal || !MULTI.pret || !lieuGroupe() || !paysanMesh) return null;
  const p = paysanMesh.position, a = paysanMesh.userData.angle != null ? paysanMesh.userData.angle : paysanMesh.rotation.y, d = MULTI.dernier, now = performance.now();
  const bouge = !d || Math.hypot(p.x - d.x, p.z - d.z) > 0.02 || Math.abs(p.y - d.y) > 0.05, tourne = !d || Math.abs(a - d.a) > 0.05, m = bouge ? 1 : 0;
  const v = combat && combat.pvMax ? Math.round(100 * combat.pv / combat.pvMax) : 100, tr = typeof MULTI_C !== 'undefined' && MULTI_C.terre[MULTI.moi] ? 1 : 0; /* (sa vie en %, et a terre : la barre au-dessus de sa tete chez les autres, deuxieme temps) */
  if (!(bouge || tourne || !d || m !== d.m || v !== d.v || tr !== d.tr || now - MULTI.tEnvoi > MULTI_PAS.battement)) return null;
  MULTI.dernier = { x: p.x, y: p.y, z: p.z, a, m, v, tr }; MULTI.tEnvoi = now; MULTI.nEnvoi++;
  return { id: MULTI.moi, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), a: +a.toFixed(2), m, c: (S_ && S_.perso && S_.perso.classe) || 'iop', n: pseudoMulti(), v, tr };
}
setInterval(() => {
  try { if (!MULTI.canal || !MULTI.pret) return; suivrePresence(); if (typeof posDansCombat === 'function' && posDansCombat()) return;
    const P = posMulti(); if (P) MULTI.canal.send({ type: 'broadcast', event: 'pos', payload: P }).catch(() => {});
  } catch (e) { /* rien */ }
}, MULTI_PAS.envoi);
const AV_LISSE = { seg: 1800, ext: 500, glisse: 13 }; /* (les autres joueurs : segments jusqu'a 1,8 s et 13 cases, lancee de 0,5 s, 30/11/2026) */
function recevoirPos(P) {
  if (!P || !P.id || P.id === MULTI.moi) return; MULTI.nRecu++;
  if (!lieuGroupe()) return; let A = MULTI.avatars.get(P.id); if (!A) { A = creerAvatar(P); if (!A) return; MULTI.avatars.set(P.id, A); }
  { const now = performance.now(); /* LES AUTRES JOUEURS LISSES (30/11/2026, « nos deplacements, meme sur mon PC, on se tp un petit peu », Mathieu) : a 5, un invite n'envoie sa
       position que toutes les 250 ms, un telephone bien plus irregulierement (jusqu'a 2 a 3 s mesures le 30/11) ; l'avatar courait vers la derniere position puis
       s'arretait, et se posait d'un coup au-dela de 8. Comme les monstres (posReflet, 29zs) : chaque joueur est montre la ou il etait il y a un instant, entre deux
       positions recues, le retard suivant la regularite de SES messages (120 a 700 ms) ; entre deux messages espaces (jusqu'a 1,8 s), il continue sur sa lancee 0,5 s au plus */
    if (A.tR) { const d = now - A.tR; if (d < 1800) { A.arrMoy = A.arrMoy == null ? d : A.arrMoy * 0.9 + d * 0.1; A.arrDev = (A.arrDev || 0) * 0.9 + Math.abs(d - A.arrMoy) * 0.1; A.delai = Math.max(120, Math.min(700, A.arrMoy + 2 * A.arrDev)); } }
    A.tR = now; const Bp = A.buf && A.buf[A.buf.length - 1], tS = Bp ? Math.min(now + 250, Math.max(now, Bp.t + 0.5 * (A.arrMoy || 200))) : now; /* (30/11/2026 : des messages arrives en rafale sont etales dans le temps, voir posReflet) */
    (A.buf = A.buf || []).push({ t: tS, x: P.x, y: P.y, z: P.z, ry: P.a }); if (A.buf.length > 24) A.buf.shift(); }
  A.cible = P; A.vu = performance.now(); try { dessinerEtiquette(A, P.v, P.tr); } catch (e) { /* rien */ } if (!MULTI.boucle) { MULTI.boucle = true; requestAnimationFrame(boucleAvatars); }
}
/* l'apparence de base de sa classe (sans son equipement) et son nom au-dessus de la tete */
function creerAvatar(P) {
  const cl = { iop: 'iop', cra: 'cra', osa: 'osa', roub: 'roub', sacri: 'sacri', enu: 'enu' }[P.c] || 'iop', mUse = { iop: 'iop3', osa: 'osa', cra: 'cra', roub: 'cra', sacri: 'iop3', enu: 'cra' }[cl]; /* (sacri, enu, 25/12/2026 : leur modele du dessin prend la place, 29zzzzk) */ /* (roub, 14/12/2026 : un coequipier Roublard, son perso de base cache sous son raton, 29zzv-roublard.js) */ if (!MODELES[mUse]) return null;
  const g = cloner(mUse); { const e0 = g.scale.x; g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); try { elargirPerso(g, cl); } catch (e) { /* rien */ } g.scale.setScalar(e0); }
  g.rotation.order = 'YXZ'; g.traverse((o) => { o.raycast = () => {}; });
  const u = { membres: ['pivot_jambeG', 'pivot_jambeD', 'pivot_brasG', 'pivot_brasD'].map((n) => g.getObjectByName(n)), genoux: ['pivot_genouG', 'pivot_genouD'].map((n) => g.getObjectByName(n)), haut: g.getObjectByName('haut'), pas: 0, ampl: 0 };
  const W = new T.Group(); try { ombrePieds(g, 1.4); } catch (e) { /* rien */ } /* (28/11/2026 : le modele n'est plus dans W mais directement dans la scene, a la meme place ; W porte l'etiquette.
     Le rejeu des attaques et des sorts des autres (29zs) fait jouer a ce modele le role du perso : sa position doit etre celle du monde) */
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const nom = String(P.n || (MULTI.presents[P.id] || {}).pseudo || 'Joueur').slice(0, 18);
  const tex = new T.CanvasTexture(cv), mat = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }), sp = new T.Sprite(mat); sp.scale.set(2.4, 0.9, 1); sp.position.y = 2.7; sp.renderOrder = 8; W.add(sp);
  W.position.set(P.x, P.y, P.z); g.position.set(P.x, P.y, P.z); g.rotation.y = P.a; scene.add(W); scene.add(g);
  const A = { id: P.id, W, g, u, tex, sp, cv, nom, cible: P, vu: performance.now(), classe: cl, v: null, tr: null }; dessinerEtiquette(A, P.v, P.tr); habillerAvatar(A, P.id); return A;
}
/* son nom, et sous le nom sa barre de vie (deuxieme temps : la vie des autres au-dessus de leur tete ; grise s'il est a terre) */
function dessinerEtiquette(A, v, tr) { v = v == null ? 100 : Math.max(0, Math.min(100, v)); tr = tr ? 1 : 0; if (A.v === v && A.tr === tr) return; A.v = v; A.tr = tr;
  const cx = A.cv.getContext('2d'); cx.clearRect(0, 0, 256, 96); cx.font = 'bold 30px Lilita One, Quicksand, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineWidth = 7; cx.strokeStyle = 'rgba(20,16,12,0.9)'; cx.strokeText(A.nom, 128, 30); cx.fillStyle = '#ffe7a6'; cx.fillText(A.nom, 128, 30);
  if (typeof MULTI !== 'undefined' && MULTI.role) { cx.fillStyle = 'rgba(20,16,12,0.85)'; cx.fillRect(48, 58, 160, 18); cx.fillStyle = tr ? '#8a8a8a' : v > 50 ? '#5fd04a' : v > 25 ? '#f2b630' : '#e2413a'; cx.fillRect(51, 61, Math.round(154 * v / 100), 12);
    if (tr) { cx.font = 'bold 20px Quicksand, sans-serif'; cx.fillStyle = '#ffffff'; cx.fillText('À terre', 128, 68); } }
  A.tex.needsUpdate = true; }
function retirerAvatar(id) { const A = MULTI.avatars.get(id); if (!A) return; MULTI.avatars.delete(id); try { if (typeof finRejeuAvatar === 'function') finRejeuAvatar(A); } catch (e) { /* rien */ } try { A.tex.dispose(); A.sp.material.dispose(); } catch (e) { /* rien */ } jeter(A.W); jeter(A.g); }
function viderAvatars() { [...MULTI.avatars.keys()].forEach(retirerAvatar); }
let tAvatars = 0;
function boucleAvatars(t) {
  const dt = Math.min(0.1, tAvatars ? (t - tAvatars) / 1000 : 0.016); tAvatars = t;
  if (!lieuGroupe()) viderAvatars();
  const now = performance.now();
  MULTI.avatars.forEach((A, id) => {
    if (now - A.vu > MULTI_PAS.perdu && !MULTI.presents[id]) { retirerAvatar(id); return; }
    { const pr = MULTI.presents[id]; if (pr && pr.etat && pr.etat !== 'donjon' && now - A.vu > 1500) { retirerAvatar(id); return; } } /* (30/11/2026, le labo a 5 au banc : un joueur qui fuit et rentre a sa ferme reste dans le groupe ; les autres le voyaient encore, fige la ou il etait. Plus au labo et silencieux depuis 1,5 s : son perso s'en va) */
    const P0 = A.cible, Q = A.buf && typeof posReflet === 'function' ? posReflet({ buf: A.buf, x: P0.x, y: P0.y, z: P0.z, ry: P0.a }, now - (A.delai || 200), AV_LISSE) : null, lisse = !!Q && !Q.vieux;
    const P = lisse ? { x: Q.x, y: Q.y, z: Q.z, a: Q.ry, m: P0.m, tr: P0.tr } : P0, W = A.W, dx = P.x - W.position.x, dy = P.y - W.position.y, dz = P.z - W.position.z, D = Math.hypot(dx, dz), ug = A.g.userData || {};
    const corps = !!(ug.enVol || (ug.charge && !ug.tempete)), cap = corps || !!(ug.charge || ug.tempete || ug.attaque); /* (un rejeu en cours, 29zs : le saut ou la charge tiennent le corps ; un geste ou le tourbillon, la direction) */
    if (corps) W.position.set(A.g.position.x, A.g.position.y, A.g.position.z);
    else if (D > MULTI_PAS.saut) W.position.set(P.x, P.y, P.z); else { const k = 1 - Math.exp(-dt * (lisse ? 30 : 12)); W.position.x += dx * k; W.position.y += dy * k; W.position.z += dz * k; }
    if (!cap) { let da = P.a - A.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); A.g.rotation.y += da * (1 - Math.exp(-dt * 14)); ug.angle = A.g.rotation.y; }
    const u = A.u, marche = P.m && now - A.vu < 600 ? 1 : 0; u.ampl += (marche - u.ampl) * Math.min(1, dt * 8); u.pas += dt * 9 * marche; if (u.ampl < 0.01 && u.pas) u.pas = Math.round(u.pas / Math.PI) * Math.PI;
    const a = u.ampl, ph = u.pas, m = u.membres; /* (la marche du perso, animerPas de 24-deplacement.js, appliquee a cet avatar) */
    if (!corps) { if (m[0]) m[0].rotation.x = Math.sin(ph) * 0.62 * a; if (m[1]) m[1].rotation.x = -Math.sin(ph) * 0.62 * a; if (m[2]) m[2].rotation.x = -Math.sin(ph - 0.3) * 0.48 * a; if (m[3]) m[3].rotation.x = Math.sin(ph - 0.3) * 0.48 * a;
    const gn = u.genoux; if (gn[0]) gn[0].rotation.x = Math.pow(Math.max(0, -Math.cos(ph)), 1.3) * 0.95 * a; if (gn[1]) gn[1].rotation.x = Math.pow(Math.max(0, Math.cos(ph)), 1.3) * 0.95 * a;
    if (u.haut) u.haut.rotation.y = -Math.sin(ph) * 0.1 * a; A.g.rotation.z = Math.sin(ph) * 0.03 * a; A.g.rotation.x = 0.08 * a;
    A.g.position.set(W.position.x, W.position.y + Math.abs(Math.sin(ph)) * 0.05 * a, W.position.z); }
    if (P.tr) { A.g.rotation.z = 1.35; A.g.position.y = W.position.y + 0.25; } /* (a terre, couche sur le cote) */
    if (typeof pasRejeuAvatar === 'function') { try { pasRejeuAvatar(A, dt); } catch (e) { /* rien */ } } /* (les gestes et les sorts rejoues, 29zs) */
  });
  if (MULTI.avatars.size) requestAnimationFrame(boucleAvatars); else { MULTI.boucle = false; tAvatars = 0; }
}
/* ---- l'onglet Groupe : le depart du labo ---- */
{ const vg0 = vueGroupe; vueGroupe = function () { const h = vg0.apply(this, arguments), g = monGroupe(); if (!g || !multiOk()) return h;
    const chef = suisChef(), [ok, raison] = departPossible(), co = (g.membres || []).filter((m) => m.id === MULTI.moi || MULTI.presents[m.id]).length;
    return h + '<div class="hdv-section">Le labo à plusieurs</div><p class="hdv-aide">Le chef lance le laboratoire du Docteur Wabbenstein quand tout le monde est prêt et sur sa ferme : vous partez ensemble, de 2 à 5 joueurs, vous affrontez les mêmes monstres, et chacun gagne son propre butin.</p>' /* (30/11/2026 : l'ancien texte de l'essai, « chacun a ses propres monstres, rien n'est enregistre », etait reste) */
      + '<p class="hdv-aide">Connectés au groupe : ' + co + ' sur ' + (g.membres || []).length + '.</p>'
      + (chef ? '<div class="ct-boutons"><button class="btn kamas" data-multi-lancer' + (ok ? '' : ' disabled') + '>Lancer le labo</button></div>' + (ok ? '' : '<div class="ct-msg">' + raison + '</div>') : '<p class="ct-vide">Le chef lancera le départ quand tout le monde sera prêt.</p>'); }; }
document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-multi-lancer]') : null; if (b) { ev.stopPropagation(); lancerDepartGroupe(); } }, true);
/* le canal suit chaque relecture des Contacts (et l'entree en mode test) */
{ const cc0 = chargerContacts; chargerContacts = function () { return cc0.apply(this, arguments).then((r) => { try { majCanalGroupe(); } catch (e) { /* rien */ } return r; }); }; }
window.addEventListener('pagehide', () => { try { fermerCanalMulti(); } catch (e) { /* rien */ } });
/* SA VRAIE TENUE (28/11/2026, « je vois Mirabelle avec un chapeau de paille alors qu'elle a une coiffe du Craqueleur », Mathieu) : la tenue lue avec les Contacts
   (TENUES, 29zq, DAMOCLES/sql/091 : classe, version, apparence, coiffe, cape, arme) ; le perso est refait comme le sien (paysan, comme l'ecran des parties),
   et remplace l'apparence de base des que ses modeles sont la */
async function habillerAvatar(A, id) {
  if (A.habille || A.enCours) return; const t = typeof TENUES !== 'undefined' && TENUES.de[id]; if (!t || t.classe !== A.classe) return; A.enCours = true;
  try {
    const e = { perso: { classe: t.classe, sexe: t.sexe === 'f' ? 'f' : 'm', look: t.look || '' }, equip: {} }; ['coiffe', 'cape', 'arme'].forEach((k) => { if (t[k] && objBrut(t[k])) e.equip[k] = t[k]; });
    await assurerLook(modeleDe(e.perso.classe, e.perso.look, e.perso.sexe)); if (e.equip.coiffe || e.equip.cape || e.equip.arme) { await assurerVisuels(); await assurerTardifsDe(e.equip); }
    if (MULTI.avatars.get(id) !== A || !lieuGroupe()) return;
    const S0 = S_; let g; S_ = e; try { g = paysan(0, 0, 0, e.perso.classe); } finally { S_ = S0; }
    if (!g.parent) scene.add(g); g.position.copy(A.g.position); g.rotation.order = 'YXZ'; g.rotation.set(0, A.g.rotation.y, 0); g.traverse((o) => { o.raycast = () => {}; });
    try { if (typeof fusionnerPerso === 'function' && !/[?&]sansfusion=1/.test(location.search)) { g.updateMatrixWorld(true); fusionnerPerso(g); } } catch (err) { /* rien : il reste en pieces */ } /* (soude comme le sien, 29r-perf.js : 300 pieces sinon, a chaque image) */
    const vieux = A.g; A.g = g; jeter(vieux); A.habille = true; g.userData.angle = g.rotation.y;
    A.u.membres = g.userData.membres || ['pivot_jambeG', 'pivot_jambeD', 'pivot_brasG', 'pivot_brasD'].map((n) => g.getObjectByName(n)); A.u.genoux = ['pivot_genouG', 'pivot_genouD'].map((n) => g.getObjectByName(n)); A.u.haut = g.getObjectByName('haut'); if (typeof armerAvatar === 'function') armerAvatar(A);
  } catch (err) { console.warn('tenue avatar', err); } finally { A.enCours = false; }
}
/* (28/11/2026, « pourquoi je vois pas le stuff de Madazezette ») : si sa tenue n'etait pas encore lue quand son perso est apparu, on la redemande et on l'habille des qu'elle arrive */
setInterval(() => { try { if (typeof lieu === 'undefined' || !lieuGroupe() || !MULTI.avatars.size || typeof TENUES === 'undefined') return; let manque = false;
  MULTI.avatars.forEach((A, id) => { if (A.habille) return; if (TENUES.de[id]) habillerAvatar(A, id); else manque = true; });
  if (manque && !TENUES.charge && horlogeJeu.reel() - (TENUES.redemande || 0) > 20000) { TENUES.redemande = horlogeJeu.reel(); TENUES.lu = 0; TENUES.ids = ''; majTenues(); } } catch (e) { /* rien */ } }, 2000);
/* LE DEPART SANS ATTENTE (28/11/2026, « ca vient de le faire, mais pourquoi ca a mis autant de temps », Mathieu) : au depart, le jeu telechargeait les mutants et
   l'ile du labo (environ 18 Mo) avant le voyage. Dans un groupe, sur sa ferme, ces fichiers sont recuperes en douce a l'avance (un par un, priorite basse) : ils
   attendent dans le cache du navigateur, rien n'est garde en memoire, et le depart les relit tout de suite */
const PRECHARGE_LABO = { fait: false, enCours: false };
function fichiersLabo() {
  const v = (u) => { const f = u.split('/').pop(); return u + '?v=' + (VERSIONS_FICHIERS[f] || VERSION_MODELES); };
  const mut = typeof MUTANTS_LABO !== 'undefined' ? MUTANTS_LABO.map(([m]) => m) : [];
  return SQUELETTES_A_CHARGER.filter(([n, u]) => mut.includes(n) && typeof u === 'string').map(([, u]) => v(u))
    .concat(['wab-drone'].concat(LABO_NEUF ? ['ile-labo-v2', 'ile-labo-flore-v2'] : ['ile-labo', 'ile-labo-flore'], 'ile-labo-salles').map((f) => v('assets/modeles/jeu/' + f + '.glb')));
}
async function prechargerLabo() {
  if (PRECHARGE_LABO.fait || PRECHARGE_LABO.enCours) return; PRECHARGE_LABO.enCours = true;
  try { for (const u of fichiersLabo()) { if (combat || lieu !== 'ferme') break; try { const r = await fetch(u, { priority: 'low' }); await r.arrayBuffer(); } catch (e) { /* rien */ } } PRECHARGE_LABO.fait = !combat && lieu === 'ferme'; }
  finally { PRECHARGE_LABO.enCours = false; }
}
setInterval(() => { try { if (!PRECHARGE_LABO.fait && multiOk() && monGroupe() && (monGroupe().membres || []).length > 1 && lieu === 'ferme' && !combat && !document.hidden) prechargerLabo(); } catch (e) { /* rien */ } }, 15000);
/* « FUIR » DANS LE LABO (28/11/2026, « j'ai voulu cliquer sur fuir, retourner a la ferme, je suis bloque sur l'ile », Mathieu) : le bouton finissait la partie comme
   une vague, sans la fenetre du labo ; plus de combat, plus de bouton, et rien pour rentrer. Il ouvre maintenant la fin du labo, avec « Rentrer a la ferme » */
{ const fvLabo = finVague; finVague = function (gagne, fuite) { if (fuite && combat && !combat.fin && combat.genre === 'donjon' && typeof finDonjon === 'function') { finDonjon(false, true); return; } return fvLabo.apply(this, arguments); }; }
