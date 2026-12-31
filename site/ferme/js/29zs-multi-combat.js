'use strict';
/* LE LABO A PLUSIEURS, DEUXIEME TEMPS : LE COMBAT PARTAGE (28/11/2026, « ok lance le deuxieme temps », Mathieu ; jeu-ferme/MULTIJOUEUR.md, facon A) :
   le jeu du chef fait foi. Il fait tourner le labo comme en solo (monstres, Docteur, salles, coups) et envoie environ 10 fois par seconde l'etat du combat
   (chaque monstre : position, hauteur, direction, vie ; les degats donnes, par qui) ; les autres n'ont plus leurs propres monstres : ils affichent ceux du chef
   (des « reflets », qui glissent d'une position a l'autre), et envoient au chef leurs coups (le monstre vise, les degats, critique ou non).
   - Les monstres visent un joueur : celui qui les a frappes dans les 3 dernieres secondes, sinon le plus proche (pas toujours le chef). Le temps de mettre a jour un
     monstre qui vise un autre joueur, le jeu du chef pose son perso a la place de ce joueur : le monstre le poursuit, l'attaque, et le coup part chez lui.
     Les coups en retard (projectiles, coups au bout de l'elan) gardent leur cible. Les zones rouges (zoneDanger) s'affichent chez tout le monde et touchent
     chaque joueur qui est dedans au moment du coup ; chacun encaisse avec ses propres resistances.
   - Vie selon le nombre de joueurs au depart (combat.joueurs, VIE_JOUEURS_LABO).
   - Un joueur a terre se releve au bout de 10 s, au debut de la salle, tant qu'un coequipier tient debout ; tous a terre : defaite pour tous.
   - Victoire : chacun son bilan, son coffre et sa reussite de la semaine (dans l'essai, rien n'est enregistre) ; un joueur qui avait deja ses 5 reussites aide
     sans recompense.
   - Le chef qui s'en va : les autres rentrent, avec un message.
   - Les sorts des autres se voient (une onde a leur couleur), et leur vie au-dessus de leur tete.
   Seulement dans le labo lance a plusieurs (MULTI.role), donc seulement pour ceux qui voient les Contacts. Le labo seul ne change pas. */
const MULTI_C = { morts: [], tick: 0, seq: 0, ids: new WeakMap(), etats: new Map(), reflets: new Map(), dg: [], coups: [], touches: [], terre: {}, cible: null, rejeu: false, applique: false, tEtat: 0, nEtat: 0, octets: 0, auteur: null, chefPerdu: 0, vu: {}, env: {}, rec: {}, sEvt: 0, sVu: {}, defaite: false, zones: [], sorts: [], tCoups: 0 };
const MC_PAS = { pres: 35, complet: 20, etat: 50, aggro: 3000, choix: 1000, terre: 10, perdu: 4000, glisse: 6 };
const multiCombat = () => !!(MULTI.role && typeof lieu !== 'undefined' && lieuGroupe() && combat && (combat.genre === 'donjon' || combat.genre === 'repaire' || !!(combat.arene && combat.arene.noel)) && !combat.fin && MULTI.canal);
const chefMulti = () => multiCombat() && MULTI.role === 'chef';
const inviteMulti = () => multiCombat() && MULTI.role === 'invite';
const ST_NATIF = window.setTimeout.bind(window); /* (avant l'habillage plus bas) */
const envoyerMulti = (event, payload) => { try { if (MULTI.canal) { const s = JSON.stringify(payload); MULTI_C.octets += s.length; MULTI_C.env[event] = (MULTI_C.env[event] || 0) + 1; MULTI.canal.send({ type: 'broadcast', event, payload }).catch(() => {}); } } catch (e) { /* rien */ } };
/* les evenements qui comptent (a terre, debout, salles, grilles, fin) : numerotes et renvoyes deux fois, au cas ou un message se perd ; chacun n'est applique qu'une fois */
const evtMulti = (P) => { P.s = String(MULTI.moi || '').slice(0, 6) + ':' + (++MULTI_C.sEvt); envoyerMulti('evt', P); ST_NATIF(() => envoyerMulti('evt', P), 400); ST_NATIF(() => envoyerMulti('evt', P), 1200); };
/* en combat partage, la position part dans le message du combat (un seul message par joueur et par dixieme de seconde) : lu par 29zr */
const posDansCombat = () => multiCombat();
/* le rythme des envois selon la taille du groupe (chaque message part chez tous les autres : a 5, on reste sous 100 messages recus par seconde en tout) */
const pasEnvoiM = () => { const n = MULTI.nDepart || 2; return MULTI.role === 'chef' ? (n <= 3 ? 100 : 150) : n <= 2 ? 100 : n <= 3 ? 150 : 250; };
const uidM = (o) => { let u = MULTI_C.ids.get(o); if (!u) { u = ++MULTI_C.seq; MULTI_C.ids.set(o, u); } return u; };
const monstreUid = (u) => combat && combat.monstres.find((o) => MULTI_C.ids.get(o) === u);

/* ---- le depart : qui est chef, combien de joueurs ---- */
{ const ldg0 = lancerDepartGroupe; lancerDepartGroupe = function () { const g = monGroupe(); MULTI.role = 'chef'; MULTI.chefId = MULTI.moi; MULTI.nDepart = Math.max(1, ((g && g.membres) || []).length); MULTI_C.terre = {}; return ldg0.apply(this, arguments); }; }
{ const rd0 = recevoirDepart; recevoirDepart = function (P) { if (P && Array.isArray(P.membres) && P.membres.includes(MULTI.moi) && P.chef !== MULTI.moi && !combat && lieu === 'ferme') {
    MULTI.role = 'invite'; MULTI.chefId = P.chef; MULTI.nDepart = P.membres.length; MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear();
    let S = { n: 0 }; try { S = reussitesDonjon(); } catch (e) { /* rien */ } MULTI.sansRecompense = S.n >= DONJON_SEMAINE.max; }
  return rd0.apply(this, arguments); }; }
/* la vie selon le nombre de joueurs : posee avant que les camps sortent */
{ const pc0 = posterCamps; posterCamps = function (c) { if (MULTI.role && c) c.joueurs = Math.max(1, Math.min(5, MULTI.nDepart || 1)); return pc0.apply(this, arguments); }; }

/* ---- les canaux : branches par 29zr (brancherCombatMulti) ---- */
function brancherCombatMulti(ch) {
  const on = (ev, f) => ch.on('broadcast', { event: ev }, ({ payload }) => { MULTI_C.rec[ev] = (MULTI_C.rec[ev] || 0) + 1; f(payload); }); /* (compte les messages recus, pour les mesures) */
  const sortsDe = (P) => { if (P && Array.isArray(P.s)) P.s.forEach((x) => { try { recevoirSort(x); } catch (e) { /* rien */ } }); };
  on('etat', (P) => { if (!P) return; if (P.j) recevoirPos(P.j); if (Array.isArray(P.z)) P.z.forEach((Z) => recevoirZone(Z)); /* (les zones avant les coups, 02/12/2026 : le coup d'une zone se juge chez l'invite, il lui faut la zone) */ if (P.h) recevoirTouches({ l: P.h }); recevoirEtat(P); sortsDe(P); });
  on('coups', (P) => { if (!P) return; if (P.j) recevoirPos(P.j); recevoirCoups(P); sortsDe(P); });
  on('touches', recevoirTouches); on('zone', recevoirZone); on('evt', recevoirEvt); on('sort', recevoirSort);
}

/* ---- CHEZ LE CHEF : l'etat, 10 fois par seconde ---- */
setInterval(() => {
  try {
    if (!chefMulti()) return; const now = performance.now(); if (now - MULTI_C.tEtat < pasEnvoiM() - 8) return; MULTI_C.msDebut = now; const c = combat, complet = MULTI_C.tick++ % MC_PAS.complet === 0, J = joueursDebout().map((j) => j.p).concat([...MULTI.avatars.values()].map((A) => A.W.position)); /* (allege : a chaque fois les monstres a moins de 35 d'un joueur, toute la liste toutes les 2 s) */
    const m = []; c.monstres.forEach((o) => { if (o.etat === 'mort' || !o.m || !o.m.parent || o.pv <= 0) return; if (!complet && !J.some((q) => Math.abs(q.x - o.x) + Math.abs(q.z - o.z) < MC_PAS.pres)) return; const p = o.m.position, f = (o.chef ? 1 : 0) + (o.specimen ? 2 : 0) + (o.etat !== 'actif' || (o.m.visible === false && !o.cacheVue) ? 4 : 0) + (typeof auReposLabo === 'function' && auReposLabo(o) ? 8 : 0) + (o.geantWab ? 16 : 0) + (o.zombie > 0 ? 32 : 0); /* (32 : le Wabbit Squelette s'est releve en mort-vivant, 31/12/2026) */ /* (8 : son camp dort, les invocations des invites le laissent tranquille, 03/12/2026, 29zzi) */
      m.push([uidM(o), o.type, +o.x.toFixed(2), +p.y.toFixed(2), +o.z.toFixed(2), +(o.m.rotation.y || 0).toFixed(2), Math.round(o.pv), Math.round(o.pvMax), f]); });
    const E = { m, d: MULTI_C.dg.splice(0), k: MULTI_C.morts.splice(0), p: complet ? 0 : 1, n: c.n, t: Math.round(donjonEtat ? donjonEtat.t : 0) }, j = posMulti(); if (j) E.j = j; if (MULTI_C.touches.length) E.h = MULTI_C.touches.splice(0); if (MULTI_C.zones.length) E.z = MULTI_C.zones.splice(0); if (MULTI_C.sorts.length) E.s = MULTI_C.sorts.splice(0); try { visuelsAEnvoyer(E, c); } catch (e) { /* rien */ } /* (sa position, les coups pour les autres, les zones rouges et ses sorts : dans le meme message) */
    envoyerMulti('etat', E); MULTI_C.tEtat = now; MULTI_C.nEtat++; MULTI_C.msEnvoi = (MULTI_C.msEnvoi || 0) + performance.now() - now; /* (le temps passe a preparer l'etat, pour les mesures) */
  } catch (e) { /* rien */ }
}, MC_PAS.etat);
/* les degats donnes, notes pour les chiffres chez les autres (qui, combien, sur quel monstre) */
{ const bl0 = blesser; blesser = function (mo, n, gros, src) {
    if (inviteMulti() && mo && mo.refletM) { /* (chez un invite : le coup part au chef ; le chiffre s'affiche tout de suite chez lui) */
      if (!(n > 0) || mo.etat !== 'actif') return 0; if (mo.zombie > 0) return bl0.apply(this, arguments); /* (mort-vivant : « Déjà mort ! », rien ne part au chef) */ const fc_ = mo.carapace > 0 && carapaceFermee(mo, src, true), v = Math.max(1, Math.round(n * (mo.d.armure ? 1 - mo.d.armure : 1) * (fc_ ? 0.2 : 1))); /* (31/12/2026 : l'ouverture de la carapace se juge chez celui qui frappe, a sa vraie place) */
      MULTI_C.coups.push([mo.refletM, Math.round(n), gros ? 1 : 0, src ? String(src).slice(0, 8) : ''].concat(mo.carapace > 0 ? [fc_ ? 0 : 1] : [])); mo.pv = Math.max(1, mo.pv - v); mo.tCoupLocal = performance.now();
      try { if (combat.st) combat.st.inflige += v; if (typeof noterDegats === 'function') noterDegats(src, v); } catch (e) { /* rien */ }
      try { chiffre('-' + v, new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1.4) - 0.2, mo.z), gros ? 'gros' : ''); } catch (e) { /* rien */ } return v; }
    if (!chefMulti() || !mo) return bl0.apply(this, arguments);
    const avant = mo.pv, vivant = mo.etat === 'actif', r = bl0.apply(this, arguments), fait = vivant ? Math.round(avant - Math.max(0, mo.pv)) : 0;
    if (vivant && mo.etat === 'mort') MULTI_C.morts.push(uidM(mo));
    if (fait > 0) { MULTI_C.dg.push([uidM(mo), fait, MULTI_C.auteur || MULTI.moi, gros ? 1 : 0]); if (MULTI_C.auteur) mo.aggroM = { id: MULTI_C.auteur, t: performance.now() }; else mo.aggroM = { id: MULTI.moi, t: performance.now() }; }
    return r; }; }
/* les coups des invites, appliques par le chef avec leurs degats */
function recevoirCoups(P) {
  if (!chefMulti() || !P || !Array.isArray(P.l)) return; const nom = (MULTI.presents[P.i] || {}).pseudo || 'Allié';
  P.l.forEach(([u, n, g, sc, po]) => { const mo = monstreUid(u); if (!mo || mo.etat !== 'actif' || !(n > 0)) return; const s0 = SRC_DEG; SRC_DEG = 'Allié : ' + nom; MULTI_C.auteur = P.i; MULTI_C.porte = po;
    const st = combat.st, i0 = st ? st.inflige : 0, m0 = st ? st.max : 0; MULTI_C.allie = nom; /* (01/12/2026, « un petit souci avec l'historique des degats », Mathieu : ses coups comptaient dans « Tes degats » du chef ; ils vont dans « Degats de l'equipe ») */
    try { blesser(mo, Math.min(n, 5e6), !!g, sc === 'fumee' ? 'fumee' : 'allie'); } /* (fumee : le poison de la Fumee d'un invite, sans armure comme en solo, 01/12/2026) */ finally { SRC_DEG = s0; MULTI_C.auteur = null; MULTI_C.allie = null; MULTI_C.porte = null; if (st) { st.inflige = i0; st.max = m0; } } });
}
/* ---- la cible de chaque monstre : celui qui l'a frappe (3 s), sinon le plus proche ; le perso du chef pose a sa place le temps de sa mise a jour ---- */
function joueursDebout() { const L = []; if (!MULTI_C.terre[MULTI.moi]) L.push({ id: MULTI.moi, p: MULTI_C.vrai || paysanMesh.position });
  MULTI.avatars.forEach((A, id) => { if (!MULTI_C.terre[id] && MULTI.presents[id] && MULTI.presents[id].etat === 'donjon') L.push({ id, p: A.W.position }); }); return L; }
function cibleDe(mo) { const now = performance.now(), J = joueursDebout(); if (!J.length) return MULTI.moi;
  if (mo.aggroM && now - mo.aggroM.t < MC_PAS.aggro && J.some((j) => j.id === mo.aggroM.id)) return mo.aggroM.id;
  if (mo.cibleM && now < mo.cibleM.jusque && J.some((j) => j.id === mo.cibleM.id)) return mo.cibleM.id;
  let b = J[0], bd = 1e9; J.forEach((j) => { const d = Math.hypot(j.p.x - mo.x, j.p.z - mo.z); if (d < bd) { bd = d; b = j; } }); mo.cibleM = { id: b.id, jusque: now + MC_PAS.choix }; return b.id; }
/* poser le perso du chef a la place d'un autre joueur, puis le remettre */
/* (ce qu'un coup pose sur le perso touche : etourdi, ralenti, colle, poison, son chemin coupe... ; quand le coup vise un autre joueur, le perso du chef n'en garde rien) */
const STATUTS_M = ['agrippe', 'lenteur', 'colle', 'assomme', 'vase', 'poisonAcc', 'poisonFumee', 'mauditJusque', 'mauditX', 'cdAttaque'];
function photoStatuts() { const c = combat, u = paysanMesh.userData, o = { ch: chemin, ar: arrivee, cel: u.cellule, chg: u.charge, vol: u.enVol, c }; if (c) { o.v = STATUTS_M.map((k) => c[k]); o.pa = c.poisons; o.np = c.poisons ? c.poisons.length : 0; } return o; }
function rendreStatuts(o) { chemin = o.ch; arrivee = o.ar; const u = paysanMesh.userData; u.cellule = o.cel; u.charge = o.chg; u.enVol = o.vol; const c = o.c; if (!c || c !== combat) return;
  STATUTS_M.forEach((k, i) => { if (o.v[i] === undefined) delete c[k]; else c[k] = o.v[i]; }); if (o.pa) { c.poisons = o.pa; if (o.pa.length > o.np) o.pa.length = o.np; } else delete c.poisons; }
function poserSurJoueur(id) { if (!id || id === MULTI.moi) return null; const A = MULTI.avatars.get(id); if (!A) return null; const p = paysanMesh.position, u = paysanMesh.userData, sv = { x: p.x, y: p.y, z: p.z, uy: u.y, c: MULTI_C.cible, vrai: MULTI_C.vrai, st: photoStatuts() };
  if (!MULTI_C.vrai) MULTI_C.vrai = { x: p.x, y: p.y, z: p.z, uy: u.y }; p.set(A.W.position.x, A.W.position.y, A.W.position.z); u.y = A.W.position.y; MULTI_C.cible = id;
  return () => { paysanMesh.position.set(sv.x, sv.y, sv.z); paysanMesh.userData.y = sv.uy; MULTI_C.cible = sv.c; MULTI_C.vrai = sv.vrai; try { rendreStatuts(sv.st); } catch (e) { /* rien */ } }; }
/* remettre le perso du chef a sa vraie place le temps d'un coup (une zone ou il est aussi) */
function poserSurMoi() { const V = MULTI_C.vrai; if (!V) return null; const p = paysanMesh.position, u = paysanMesh.userData, sv = { x: p.x, y: p.y, z: p.z, uy: u.y, c: MULTI_C.cible };
  p.set(V.x, V.y, V.z); u.y = V.uy; MULTI_C.cible = null; MULTI_C.vrai = null; return () => { paysanMesh.position.set(sv.x, sv.y, sv.z); paysanMesh.userData.y = sv.uy; MULTI_C.cible = sv.c; MULTI_C.vrai = V; }; }
{ const mm0 = majMonstre; majMonstre = function (mo, dt, s) {
    if (inviteMulti() && mo.refletM && mo.etat === 'actif') { majReflet(mo, dt); return; }
    if (mo.refletM && mo.etat === 'actif' && !chefMulti()) return; /* (06/12/2026 : un reflet du chef n'est jamais anime comme un monstre d'ici. Le chef perdu, le role de l'invite s'efface : ses 59 reflets, tous « aggro », devenaient de vrais monstres et lui fonçaient dessus, tous les camps de l'ile d'un coup) */
    if (!chefMulti() || mo.etat !== 'actif') return mm0.apply(this, arguments);
    const id = cibleDe(mo), rend = poserSurJoueur(id); try { return mm0.apply(this, arguments); } finally { if (rend) rend(); } }; }
/* les coups en retard gardent leur cible : effets et minuteries crees pendant la mise a jour d'un monstre qui vise un autre joueur */
const avecCibleM = (id, f) => function (...a) { const rend = MULTI.avatars.has(id) ? poserSurJoueur(id) : null; try { return f.apply(this, a); } finally { if (rend) rend(); } };
{ const push0 = effets.push; effets.push = function (...fs) { const id = MULTI_C.cible; return push0.apply(this, id ? fs.map((f) => (typeof f === 'function' ? avecCibleM(id, f) : f)) : fs); }; }
{ const st0 = window.setTimeout; window.setTimeout = function (f, ...r) { const id = MULTI_C.cible; return st0.call(window, id && typeof f === 'function' ? avecCibleM(id, f) : f, ...r); }; }
/* (02/12/2026) un coup donne hors de l'effet d'une zone, mais au moment ou une zone finit et la ou elle est (le barrage du Docteur : le cercle orange s'annonce
   par zoneDanger, la cawotte tombe par sa propre minuterie) : il porte le numero de cette zone, l'invite le jugera avec sa vraie place. La fenetre : de 0,25 s
   avant la fin de la zone a 0,4 s apres ; le perso du chef est alors pose sur le joueur vise, sa place est celle de l'avatar */
function zoneProcheM() { const L = MULTI_C.zL; if (!L || !L.length) return 0; const now = performance.now(), p = paysanMesh.position;
  for (let k = L.length - 1; k >= 0; k--) { const z = L[k]; if (now - z.t > 3000) { L.splice(k, 1); continue; } if (now - z.t > 400 || z.t - now > 250) continue; if (dansDanger(z.d, p.x, p.z)) return z.d.i; } return 0; }
/* les coups recus : chez le chef, celui qui vise un autre joueur part chez lui */
{ const bp0 = blesserPerso; blesserPerso = function (n, mo) {
    if (chefMulti() && MULTI_C.cible && MULTI_C.cible !== MULTI.moi) { const zi = n > 0 ? MULTI_C.zid || zoneProcheM() : 0; if (n > 0) MULTI_C.touches.push(zi ? [MULTI_C.cible, Math.round(n), mo ? uidM(mo) : 0, zi] : [MULTI_C.cible, Math.round(n), mo ? uidM(mo) : 0]); return true; } /* (zid : ce coup vient d'une zone rouge, l'invite le juge avec sa vraie place, plus bas) */
    if (multiCombat() && MULTI_C.terre[MULTI.moi]) return; /* (a terre : plus rien ne l'atteint) */
    return bp0.apply(this, arguments); }; }
/* LES ZONES ROUGES SE JUGENT CHEZ CELUI QUI LES SUBIT (02/12/2026, Mathieu, invite dans le labo de Dino : « je prends plein de degats ou je ne suis pas cense me
   faire toucher, les zones au sol, je suis tout le temps en dehors je me fais toucher », « ca le fait pas a Dino, ca le fait que a moi ») : le jeu du chef decidait
   avec la place de l'invite telle qu'il la voit, c'est-a-dire en retard (un envoi tous les 100 a 250 ms, le reseau, puis 200 ms de lissage de son avatar : pres
   d'une demi-seconde, plus d'une case a la course). L'invite sorti de la zone chez lui y etait encore chez le chef. Maintenant le chef numerote ses zones (Z.i) et
   marque les coups qui en viennent ; l'invite garde chaque zone recue et, quand elle eclate CHEZ LUI, note s'il est dedans a sa vraie place : un coup de zone ne
   compte que si oui (arrive avant l'eclat, il attend l'eclat). Un coup sans numero (corps a corps, projectile, chef pas a jour) compte comme avant ; une zone que
   l'invite n'a pas recue aussi. Le chef, lui, a toujours ete juge a sa vraie place. */
const ZV_INVITE = { z: new Map(), epargnes: 0, pris: 0 };
function toucheInvite(n, u) { const mo = refletParUid(u); try { blesserPerso(Math.min(n, 1e6), mo || null); } catch (e) { /* rien */ } }
function recevoirTouches(P) { if (!inviteMulti() || !P || !Array.isArray(P.l)) return;
  P.l.forEach(([to, n, u, zi]) => { if (to !== MULTI.moi || !(n > 0)) return;
    const rec = zi ? ZV_INVITE.z.get(zi) : null;
    if (rec) { if (!rec.fini) { rec.file.push([n, u]); return; } if (!rec.dedans) { ZV_INVITE.epargnes++; return; } ZV_INVITE.pris++; }
    toucheInvite(n, u); }); }
/* les zones rouges : dessinees chez tout le monde ; au coup, chaque joueur qui est dedans est touche (le jeu du chef rejoue l'effet a sa place) */
{ const zd0 = zoneDanger; zoneDanger = function (o) {
    if (!chefMulti() || MULTI_C.rejeu || !o) return zd0.apply(this, arguments);
    const coul = o.couleur || (o.mo && o.mo.d && o.mo.d.couleurSorts && o.mo.d.couleurSorts[0]) || '#e2413a', Z = { x: o.x, z: o.z, r: o.r, a: o.a, ouv: o.ouv, x2: o.x2, z2: o.z2, larg: o.larg, duree: o.duree, couleur: coul, fort: o.fort, bord: o.bord };
    Object.keys(Z).forEach((k) => { if (Z[k] == null) delete Z[k]; else if (typeof Z[k] === 'number') Z[k] = +Z[k].toFixed(2); }); Z.i = MULTI_C.zSeq = (MULTI_C.zSeq || 0) % 60000 + 1; /* (son numero : les coups qu'elle donne le portent, 02/12/2026) */ MULTI_C.zones.push(Z); /* (part avec le prochain etat) */ (MULTI_C.zL = MULTI_C.zL || []).push({ d: Z, t: performance.now() + (o.duree || 0) * 1000 }); if (MULTI_C.zL.length > 120) MULTI_C.zL.shift(); /* (sa fin prevue, pour zoneProcheM) */
    const e0 = o.effet; if (typeof e0 === 'function') o.effet = function (d) {
      const dedans = joueursDebout().filter((j) => dansDanger(d, j.p.x, j.p.z)).map((j) => j.id); if (!dedans.length) return e0.apply(this, arguments); /* (personne dedans : l'effet seul, pour l'image) */
      let r, premier = true; const zid0 = MULTI_C.zid; dedans.forEach((id) => { const rend = id === MULTI.moi ? poserSurMoi() : poserSurJoueur(id); MULTI_C.rejeu = !premier; MULTI_C.zid = Z.i;
        try { const x = e0.call(this, d); if (premier) r = x; } catch (e) { /* rien */ } finally { MULTI_C.rejeu = false; MULTI_C.zid = zid0; if (rend) rend(); } premier = false; }); /* (le premier joue l'effet entier ; pour les suivants, rien ne naît deux fois) */
      return r; };
    return zd0.apply(this, arguments); }; }
/* pendant un rejeu d'effet, rien ne naît deux fois */
{ const ap0 = apparaitre; apparaitre = function (type, pres) {
    if (MULTI_C.rejeu) return;
    if (inviteMulti() && !MULTI_C.applique && !(pres && pres.refletM)) return; /* (chez un invite : les monstres viennent du chef, sous forme de reflets) */
    return ap0.apply(this, arguments); }; }

/* ---- CHEZ UN INVITE : les reflets des monstres du chef ---- */
function refletParUid(u) { const o = MULTI_C.reflets.get(u); return o && o.etat === 'actif' ? o : null; }
function recevoirEtat(P) {
  if (!inviteMulti() || !P || !Array.isArray(P.m)) return; const c = combat, vus = new Set();
  if (P.n && c.n !== P.n) c.n = P.n; /* (les monstres a la force du chef : ses coups recus se calculent pareil) */
  const tR = performance.now(); if (MULTI_C.tEtatRecu) { const d = tR - MULTI_C.tEtatRecu; MULTI_C.arrMoy = MULTI_C.arrMoy ? MULTI_C.arrMoy * 0.9 + d * 0.1 : d; MULTI_C.arrDev = (MULTI_C.arrDev || 0) * 0.9 + Math.abs(d - MULTI_C.arrMoy) * 0.1;
    MULTI_C.delai = Math.max(100, Math.min(300, MULTI_C.arrMoy + 2.5 * MULTI_C.arrDev)); if (typeof MESURE_L !== 'undefined' && MESURE_L.on) MESURE_L.net.push(d); } MULTI_C.tEtatRecu = tR; /* (28/11/2026 : l'ecart entre deux messages du chef, pour le retard d'affichage des reflets et la mesure) */
  const tS = Math.min(tR + 250, Math.max(tR, (MULTI_C.tEtatS || 0) + 0.5 * (MULTI_C.arrMoy || 150))); MULTI_C.tEtatS = tS; /* (30/11/2026 : des messages arrives en rafale, dans la meme image d'un telephone lent, sont etales sur la moitie de leur ecart habituel ; sinon le monstre traversait ce bout de chemin d'un coup) */
  P.m.forEach(([u, t, x, y, z, ry, pv, pvMax, f]) => { vus.add(u); const E0 = MULTI_C.etats.get(u), B = E0 && E0.buf ? E0.buf : []; B.push({ t: tS, x, y, z, ry }); if (B.length > 8) B.shift(); MULTI_C.etats.set(u, { x, y, z, ry, pv, pvMax, t: tR, buf: B });
    let o = MULTI_C.reflets.get(u);
    if (o && o.etat === 'actif') { o.pvMax = pvMax; if (!(o.pv < pv && performance.now() - (o.tCoupLocal || 0) < 400)) o.pv = Math.max(1, pv); o.cacheM = !!(f & 4); o.reposM = !!(f & 8); if ((f & 32) && !(o.zombie > 0) && o.d.zombie) { o.zombie = o.d.zombie.terre + o.d.zombie.leve + o.d.zombie.t; coucherZombie(o); } return; }
    if (o || MULTI_C.vu[u] || !MONSTRES[t]) return; MULTI_C.vu[u] = true;
    MULTI_C.applique = true; try { apparaitre(t, { x, z, refletM: u, apres: (m) => { m.refletM = u; m.pv = pv; m.pvMax = pvMax; m.y = y; m.ry = ry; m.aggro = true; m.lab = null; MULTI_C.reflets.set(u, m);
      if (f & 1 && typeof grandirMutant === 'function') grandirMutant(m, CHEF_LABO, '#ffb02e', t === 'wabGarou' ? 'Garou alpha' : 'Chef des gardes');
      if (f & 2 && typeof grandirMutant === 'function') grandirMutant(m, SPECIMEN, '#7dff5a', 'Spécimen (' + MONSTRES[t].nom + ')');
      if (f & 16 && typeof grandirMutant === 'function' && typeof GEANT_WAB !== 'undefined') { grandirMutant(m, GEANT_WAB, '#7dff5a', GEANT_WAB.nom); m.geantWab = true; } /* (03/12/2026 : le Garou géant du Docteur, chez un invité : il était montré comme un garou ordinaire ; il reste debout après le Docteur, il faut le reconnaître) */
      m.pv = pv; m.pvMax = pvMax; } }); } finally { MULTI_C.applique = false; } });
  const tuer = (o) => { if (o.etat !== 'actif') return; o.pv = 0; o.etat = 'mort'; o.t = 0; try { o.barre.remove(); } catch (e) { /* rien */ } if (c.cible === o) c.cible = null; try { pouf(o.x, o.m.position.y, o.z, 2); } catch (e) { /* rien */ } };
  (P.k || []).forEach((u) => { const o = MULTI_C.reflets.get(u); if (o) tuer(o); }); /* (les morts, tout de suite) */
  if (!P.p) MULTI_C.reflets.forEach((o, u) => { if (!vus.has(u) && o.etat === 'actif') { o.pv = 0; o.etat = 'mort'; o.t = 0; try { o.barre.remove(); } catch (e) { /* rien */ } if (c.cible === o) c.cible = null; try { pouf(o.x, o.m.position.y, o.z, 2); } catch (e) { /* rien */ } } });
  /* les chiffres des degats des autres */
  (P.d || []).forEach(([u, n, qui, g]) => { if (qui === MULTI.moi) return; const o = MULTI_C.reflets.get(u); if (!o || !o.m) return; try { chiffre('-' + fmt(n), new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) - 0.2, o.z), g ? 'gros' : ''); } catch (e) { /* rien */ } });
}
function posReflet(E, tR, o) { /* la position a l'instant tR, entre deux positions recues ; vieux : les deux dernieres sont trop espacees (monstre loin des joueurs), on glisse vers la derniere */
  const seg = (o && o.seg) || 600, ext = (o && o.ext) || 120, gl = (o && o.glisse) || MC_PAS.glisse; /* (o : les autres joueurs, 29zr, 30/11/2026 : des messages plus espaces, une lancee plus longue) */
  const B = E.buf, L = B && B[B.length - 1]; if (!L || B.length < 2 || L.t - B[B.length - 2].t > seg) return { x: E.x, y: E.y, z: E.z, ry: E.ry, vieux: true };
  if (tR >= L.t) { const P = B[B.length - 2], d = L.t - P.t, ex = Math.min(tR - L.t, ext) / d; if (d < 40 || Math.hypot(L.x - P.x, L.z - P.z) > gl || Math.hypot(L.x - P.x, L.z - P.z) / d > 0.015) return L; /* (30/11/2026, le labo a 5 au banc : sur un telephone lent, deux positions arrivees dans la meme image, a 1 ms d'ecart, donnaient une vitesse enorme, et la lancee envoyait le perso a 179 cases ; plus de lancee sous 40 ms d'ecart ni au-dela de 15 cases par seconde) */ return { x: L.x + (L.x - P.x) * ex, y: L.y, z: L.z + (L.z - P.z) * ex, ry: L.ry, v: Math.hypot(L.x - P.x, L.z - P.z) / (d / 1000) }; } /* (en retard : il continue un peu sur sa lancee, 0,12 s au plus) */
  for (let i = B.length - 2; i >= 0; i--) { const A = B[i]; if (A.t > tR) continue; const C = B[i + 1], d = C.t - A.t; if (d <= 0 || d > seg || Math.hypot(C.x - A.x, C.z - A.z) > gl) return C;
    const f = (tR - A.t) / d; let da = C.ry - A.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); return { x: A.x + (C.x - A.x) * f, y: A.y + (C.y - A.y) * f, z: A.z + (C.z - A.z) * f, ry: A.ry + da * f, v: Math.hypot(C.x - A.x, C.z - A.z) / (d / 1000) }; }
  return B[0]; }
function majReflet(mo, dt) { const E = MULTI_C.etats.get(mo.refletM), m = mo.m; if (!E || !m) return; m.visible = !mo.cacheM; if (mo.barre) mo.barre.hidden = !!mo.cacheM;
  const Q = posReflet(E, performance.now() - (MULTI_C.delai || 150)), lisse = !Q.vieux; /* (28/11/2026, « des mobs qui buguent » : sur internet, les messages arrivent par paquets ; chaque monstre est montre ou il etait
     il y a un instant, entre deux positions recues, comme dans les jeux en ligne ; loin des joueurs, le chef ne l'envoie que toutes les 2 s : il glisse comme avant) */
  const dx = Q.x - mo.x, dz = Q.z - mo.z, D = Math.hypot(dx, dz), k = 1 - Math.exp(-dt * (lisse ? 30 : 10)); if (D > MC_PAS.glisse) { mo.x = Q.x; mo.z = Q.z; } else { mo.x += dx * k; mo.z += dz * k; }
  const v = lisse && Q.v != null ? Math.min(12, Q.v) : dt > 0 ? Math.min(12, D * k / dt) : 0; m.position.set(mo.x, m.position.y + (Q.y - m.position.y) * k, mo.z); let da = Q.ry - m.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); m.rotation.y += da * k; mo.ry = m.rotation.y;
  if (mo.zombie > 0) majZombie(mo, dt);
  if (m.userData.anim) { try { majSquelette(mo, v, dt); } catch (e) { /* rien */ } } if (window.PORTE_CARAPACE) PORTE_CARAPACE.reflet(mo, dt); if (mo.d.boss) { try { majBarreBoss(mo); } catch (e) { /* rien */ } } }
/* les coups de l'invite partent au chef, 10 fois par seconde au plus */
setInterval(() => { try { if (inviteMulti()) { const now = performance.now(); if (now - MULTI_C.tCoups < pasEnvoiM() - 8) return; const j = posMulti(); if (!(MULTI_C.coups.length || j || MULTI_C.sorts.length || alliePret())) return;
      const C = { i: MULTI.moi, l: MULTI_C.coups.splice(0) }; if (j) C.j = j; if (MULTI_C.sorts.length) C.s = MULTI_C.sorts.splice(0); try { ajouterAllie(C); } catch (e) { /* rien */ } envoyerMulti('coups', C); MULTI_C.tCoups = now; } else MULTI_C.coups.length = 0; } catch (e) { /* rien */ } }, MC_PAS.etat);
function recevoirZone(Z) { if (!inviteMulti() || !Z || !(Z.duree > 0)) return;
  const now = performance.now(), rec = Z.i ? { fini: false, dedans: false, file: [], t: now } : null; /* (la zone gardee : a son eclat ici, l'invite note s'il est dedans, a sa vraie place) */
  if (rec) { ZV_INVITE.z.forEach((r, k) => { if (now - r.t > 20000) ZV_INVITE.z.delete(k); }); ZV_INVITE.z.set(Z.i, rec); }
  const O = Object.assign({}, Z, { effet: (d) => { if (!rec) return; rec.fini = true; rec.t = performance.now(); const p = paysanMesh.position; rec.dedans = dansDanger(d, p.x, p.z);
    const F = rec.file.splice(0); if (!F.length) return; if (!rec.dedans) { ZV_INVITE.epargnes += F.length; return; } ZV_INVITE.pris += F.length; F.forEach(([n, u]) => toucheInvite(n, u)); } }); delete O.i;
  try { zoneDanger(O); } catch (e) { if (rec) ZV_INVITE.z.delete(Z.i); } }

/* ---- les salles, les grilles, les cuves et la fin : le chef decide, les invites suivent ---- */
/* (29/11/2026, CHACUN SA PORTE, Mathieu en test avec Mada : « il ne faudrait pas que ca nous tp tous, chacun doit rentrer dans la porte a chaque fois pour rentrer dans
   la salle ») : la salle s'ouvre chez tous sans y faire entrer personne (ouvrirSalleLabo(i, true), 29c) ; chacun y entre par sa porte (un invite qui ouvre le premier
   previent le chef : 'ouvre', ses mutants apparaissent chez le chef) et en ressort par sa propre sortie (sortirSalleLabo n'est plus partage) ; le chef dit a tous
   quand une salle est nettoyee ('finie') ; la grille s'ouvre chez tous a la sortie du chef, et chez soi a sa propre sortie */
const SUIT_CHEF = [['ouvrirSalleLabo', 'salle'], ['ouvrirGrille', 'grille'], ['specimenLabo', 'specimen']];
SUIT_CHEF.forEach(([nom, ev]) => { const f0 = window[nom]; if (typeof f0 !== 'function') return; window[nom] = function (i) {
  if (chefMulti() && !MULTI_C.applique) { evtMulti({ k: ev, i }); return f0.apply(this, arguments); }
  if (inviteMulti() && !MULTI_C.applique) { if (nom === 'ouvrirSalleLabo') return entrerSalleInvite(i); if (nom === 'ouvrirGrille') return f0.apply(this, arguments); return; }
  return f0.apply(this, arguments); }; });
function entrerSalleInvite(i) { const E = donjonEtat; if (!E) return;
  if (!E.salles[i]) { MULTI_C.applique = true; try { window.ouvrirSalleLabo(i, true); } finally { MULTI_C.applique = false; } evtMulti({ k: 'ouvre', i }); }
  entrerSalleSeul(i); }
function salleFinieInvite(i) { const E = donjonEtat, c = combat; if (!E || !c || i >= 4) return; const s = E.salles[i] || (E.salles[i] = { t: E.t, fini: false, dedans: false, n: 0 }); if (s.fini) return; s.fini = true;
  const P = E.perso, dedans = !!(P && P.mode === 'salle' && P.i === i);
  if (!dedans) { MULTI_C.applique = true; try { ouvrirGrille(i); } finally { MULTI_C.applique = false; } return; } /* (reste dehors : la cle est aussi pour lui, la grille s'ouvre, 29/11/2026) */
  try { const So = ileWabbits.userData.salles[i]; if (So && So.sortie) So.sortie.visible = true; } catch (e) { /* rien */ }
  majCombatHud(); /* (plus de 25 % rendus ici : la fiole de soin a ramasser, 29zzq-labo-soin.js, 08/12/2026) */ toast('Salle nettoyée : la clé est à toi ! Ramasse la fiole de soin au milieu de la salle, passe à côté des cages pour libérer les Wabbits, puis ressors par l’entrée (le cercle vert).', 'or'); son('quete'); }
{ const tdF = tickDonjon; tickDonjon = function () { const r = tdF.apply(this, arguments); try { if (chefMulti()) { const E = donjonEtat; if (E) E.salles.forEach((s, i) => { if (s && s.fini && !s.finieDite) { s.finieDite = true; evtMulti({ k: 'finie', i }); const P = E.perso; if (i < 4 && !(P && P.mode === 'salle' && P.i === i)) ouvrirGrille(i); } }); } } catch (e) { /* rien */ } return r; }; }
/* (les noms globaux : reaffectes pour que tickDonjon et les portes passent par la) */
ouvrirSalleLabo = window.ouvrirSalleLabo; sortirSalleLabo = window.sortirSalleLabo; ouvrirGrille = window.ouvrirGrille; specimenLabo = window.specimenLabo;
/* (29/11/2026 : chacun sa porte, l'invite ouvre aussi les portes ; avant, seul le chef les ouvrait et tout le groupe entrait avec lui) */
{ const vc0 = vieCampsLabo; vieCampsLabo = function () { if (inviteMulti()) return; return vc0.apply(this, arguments); }; }
{ const fd0 = finDonjon; finDonjon = function (gagne, fuite) { /* (fuite, 28/11/2026 : le chef qui fuit arrete la partie de tous ; un invite qui fuit part seul) */
    if (chefMulti() && !MULTI_C.applique) evtMulti({ k: 'fin', g: gagne ? 1 : 0, f: fuite ? 1 : 0 });
    else if (inviteMulti() && !MULTI_C.applique && !fuite) return;
    const r = fd0.apply(this, arguments); finMulti(); return r; }; }
function recevoirEvt(P) {
  if (!P || !P.k) return; if (P.s) { if (MULTI_C.sVu[P.s]) return; MULTI_C.sVu[P.s] = 1; } /* (un renvoi deja applique) */
  if (P.k === 'terre' || P.k === 'debout') { if (P.id) MULTI_C.terre[P.id] = P.k === 'terre'; if (chefMulti()) verifierDefaite(); return; }
  if (P.k === 'ouvre') { if (chefMulti()) ouvrirSalleLabo(P.i, true); return; } /* (un invite a ouvert une porte le premier : le chef ouvre la salle, sans y entrer, 29/11/2026) */
  if (!inviteMulti()) return; if (P.k === 'nco') { if (window.PORTE_CARAPACE) PORTE_CARAPACE.recue(P); return; } /* (le Chafer se referme chez le chef) */ MULTI_C.applique = true;
  try { if (P.k === 'finie') salleFinieInvite(P.i); else if (P.k === 'salle') ouvrirSalleLabo(P.i, true); else if (P.k === 'sortie') sortirSalleLabo(P.i); else if (P.k === 'grille') ouvrirGrille(P.i); else if (P.k === 'specimen') specimenLabo(P.i); else if (P.k === 'fin') { if (P.f) toast('Le chef a quitté le laboratoire : fin de la partie.', 'alerte'); if (P.g && donjonEtat) (donjonEtat.salles[4] || (donjonEtat.salles[4] = { t: donjonEtat.t, dedans: false, n: 0 })).fini = true; /* (27/12/2026 : la salle du Docteur compte aussi dans le bilan de l'invite, « 4 sur 5 » sinon) */ finDonjon(!!P.g, !!P.f); }; }
  catch (e) { /* rien */ } finally { MULTI_C.applique = false; }
}
function finMulti() { MULTI_C.reflets.clear(); MULTI_C.etats.clear(); MULTI_C.vu = {}; MULTI_C.terre = {}; MULTI_C.coups.length = 0; MULTI_C.touches.length = 0; MULTI_C.dg.length = 0; MULTI_C.zones.length = 0; MULTI_C.sorts.length = 0; MULTI_C.defaite = false; MULTI.role = null; }

/* ---- a terre : 10 s, puis debout au debut de la salle tant qu'un coequipier tient ; tous a terre : defaite ---- */
{ const pat0 = persoATerre; persoATerre = function () { if (!multiCombat()) return pat0.apply(this, arguments); aTerreMulti(); }; }
function aTerreMulti() {
  const c = combat; if (!c || MULTI_C.terre[MULTI.moi]) return; MULTI_C.terre[MULTI.moi] = true; c.pv = 1; c.invincible = MC_PAS.terre + 1; chemin = []; arrivee = null;
  evtMulti({ k: 'terre', id: MULTI.moi }); toast('À terre ! Tu te relèves dans ' + MC_PAS.terre + ' s si un coéquipier tient debout.', 'alerte');
  paysanMesh.rotation.z = Math.PI / 2.2; const c0 = combat; let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { paysanMesh.rotation.z = 0; return true; } chemin = []; arrivee = null; c0.cdAttaque = Math.max(c0.cdAttaque || 0, 0.3);
    if (t < MC_PAS.terre) return false; const debout = joueursDeboutTous().length > 0; if (!debout) { if (t > MC_PAS.terre + 30) { paysanMesh.rotation.z = 0; return true; } return false; }
    paysanMesh.rotation.z = 0; MULTI_C.terre[MULTI.moi] = false; c0.pv = Math.round(c0.pvMax * 0.5); invincibleMulti(c0, 2); majCombatHud();
    try { const E = donjonEtat, P = E && E.perso; if (P && P.mode === 'salle' && P.i != null) { const S = SALLES_LABO[P.i], re = S.R - 3.4; placerPersoDonjon(DONJON.x + S.x + Math.cos(ENTREE_SALLE) * re, Y_SALLE, DONJON.z + S.z + Math.sin(ENTREE_SALLE) * re); } } catch (e) { /* rien */ }
    evtMulti({ k: 'debout', id: MULTI.moi }); toast('Debout ! Retour au combat.', 'or'); return true; });
  if (chefMulti()) verifierDefaite();
}
/* invincible un moment (le jeu ne decompte l'invincibilite que pour le Iop, 23-fin-combat.js : ici, pour toutes les classes) */
function invincibleMulti(c0, s) { c0.invincible = s; if (classeDe() === 'iop') return; let r = s; effets.push((dt) => { r -= dt; if (combat !== c0) return true; if (r > 0) return false; if (c0.invincible > 0 && c0.invincible <= s) c0.invincible = 0; return true; }); }
function joueursDeboutTous() { const L = []; if (!MULTI_C.terre[MULTI.moi]) L.push(MULTI.moi); Object.keys(MULTI.presents).forEach((id) => { if (id !== MULTI.moi && MULTI.presents[id].etat === 'donjon' && !MULTI_C.terre[id]) L.push(id); }); return L; }
function verifierDefaite() { if (!chefMulti() || MULTI_C.defaite) return; if (joueursDeboutTous().length === 0) { MULTI_C.defaite = true; toast('Tout le groupe est à terre : défaite.', 'alerte'); ST_NATIF(() => { MULTI_C.defaite = false; if (chefMulti()) finDonjon(false); }, 1200); } }
/* a terre ou debout, aussi d'apres la position de chacun (elle le dit a chaque envoi) : si un message d'evenement se perd, l'etat se rattrape */
{ const rp0 = recevoirPos; recevoirPos = function (P) { if (P && P.id && P.id !== MULTI.moi && multiCombat()) { const t = !!P.tr; if (!!MULTI_C.terre[P.id] !== t) { MULTI_C.terre[P.id] = t; if (chefMulti()) verifierDefaite(); } } return rp0.apply(this, arguments); }; }
setInterval(() => { try { if (chefMulti() && MULTI_C.terre[MULTI.moi]) verifierDefaite(); } catch (e) { /* rien */ } }, 500);

/* ---- le chef qui s'en va : les autres rentrent ---- */
setInterval(() => { try {
  if (!inviteMulti()) { MULTI_C.chefPerdu = 0; return; } if (MULTI.presents[MULTI.chefId]) { MULTI_C.chefPerdu = 0; return; }
  if (MULTI.reco && horlogeJeu.reel() - (MULTI.recoDebut || 0) < 30000) { MULTI_C.chefPerdu = 0; return; } /* (pendant une reconnexion au groupe, 30 s au plus : le chef n'est pas parti, c'est nous qui revenons, 30/11/2026) */
  MULTI_C.chefPerdu += 500; if (MULTI_C.chefPerdu < MC_PAS.perdu) return; MULTI_C.chefPerdu = -1e9;
  if (MULTI.essai) { toast('Ton chef a quitté le labo : retour à la ferme.', 'alerte'); MULTI.role = null; setTimeout(() => { try { fermerCanalMulti(); location.reload(); } catch (e) { /* rien */ } }, 1500); return; }
  chefPerduLabo();
} catch (e) { /* rien */ } }, 500);
/* (06/12/2026, « on vient de se faire aggro par tous les mobs de la map à 3 sur le dj, ils ont tous couru sur nous d'un coup, et Dino a crash direct en arrivant », Mathieu.
   Dino etait le chef du groupe : son jeu plante, les deux autres restent dans le labo. Avant : le role de l'invite s'effaçait, puis « rentrerFerme », qui ne fait
   rien pendant un combat (et le labo en est un) : on restait sur l'ile, sans chef, et ses reflets devenaient de vrais monstres « aggro » d'ici, les 59 de l'ile
   en meme temps. Maintenant la partie s'arrete comme quand le chef fuit : le bilan, ce qu'on a ramasse reste a soi, « Rentrer a la ferme ») */
function chefPerduLabo() {
  try { recevoirEvt({ k: 'fin', f: 1, g: 0 }); } catch (e) { /* rien */ } /* (le meme chemin que « le chef a quitte le laboratoire » : finDonjon, le bilan, finMulti) */
  try { const c = combat; if (c && c.genre === 'donjon' && !c.fin) { toast('Ton chef a quitté le labo : retour à la ferme.', 'alerte'); nettoyerCombat(c, true); donjonEtat = null; finMulti(); rentrerFerme(); } /* (filet : la fin n'a pas pu s'afficher, on rentre quand meme) */
    else if (MULTI.role) finMulti(); } catch (e) { MULTI.role = null; }
}

/* ---- CE QUE FONT LES AUTRES, AVEC LES VRAIES ANIMATIONS (28/11/2026, « pourquoi je vois pas le stuff et les sorts de Madazezette ? », puis au formulaire
   « Tout, legendaires compris », Mathieu) : ses attaques (l'epee, l'arc et ses fleches, le fouet), son sort de classe, ses trois ultis et les sorts de ses armes
   legendaires. Chacun annonce ce qu'il lance (dans ses messages habituels) ; chez celui qui regarde, le jeu rejoue les memes fonctions que pour son propre perso,
   mais dans un REJEU : le temps de l'appel, et de chaque image des effets et minuteries qu'il lance, le perso est l'avatar de l'autre (sa vraie tenue, l'arme en
   main), le combat est un combat fantome (sans vie a perdre ; ses monstres sont des copies de position des vrais), et la partie une copie (sa classe, son arme
   legendaire). Pendant un rejeu, ce qui toucherait au jeu ne fait rien : degats, coups recus, apparitions, messages, sons, secousses et arrets sur image,
   zooms de camera, sauvegardes. Les vrais degats restent ceux d'avant (le chef applique les coups envoyes) : le rejeu est pour l'oeil seulement.
   Un joueur dont la tenue n'est pas encore arrivee garde l'onde a la couleur de sa classe (comme avant). */
const COUL_MULTI = { iop: '#ffb02e', cra: '#7fd8ff', osa: '#b48cff' };
const REJEU = { actif: null, n: 0, err: 0 };
/* LE CORPS DE CELUI QUI LANCE (27/12/2026, essai a deux) : les persos refaits ne sont pas dans paysanMesh, le jeu les garde dans window.IOP2, CRA2, OSA2, RATON2, ENU2, SACRI2 (le perso de CET ecran).
   Un sort rejoue y trouvait donc le perso de celui qui regarde : entre deux Osamodas, le coup de fouet de l'autre partait de notre main et notre laniere s'effacait (mainDe, coupDeFouet, 22b-effets.js) ;
   les silhouettes des sorts dessines (edPhoto, 29zzzzu) etaient vides, ou les notres. Le temps du rejeu, ces noms donnent le corps du coequipier */
const CORPS_REFAITS = { iop: 'IOP2', cra: 'CRA2', osa: 'OSA2', roub: 'RATON2', enu: 'ENU2', sacri: 'SACRI2' }, NOMS_CORPS = Object.values(CORPS_REFAITS);
const corpsRefaitDe = (A) => { const I = A.refait || A.raton || A.dessin; return (I && (I.G || I.g)) || null; };
function dansRejeu(ctx, f) {
  if (REJEU.actif) return f();
  const sv = { pm: paysanMesh, cb: combat, s: S_, ch: chemin, ar: arrivee, sil: window.silence, arret: ARRET.t };
  const ctl = window.__rejeuControle && sv.pm && sv.cb ? { x: sv.pm.position.x, z: sv.pm.position.z, pv: sv.cb.pv, cd: [sv.cb.cdSort, sv.cb.cdUlti, sv.cb.cdLegA, sv.cb.cdLegC, sv.cb.cdAttaque].join(), inv: sv.cb.invoc, at: sv.pm.userData.attaque, pvM: sv.cb.monstres.reduce((t, o) => t + (o.pv || 0), 0) } : null; /* (le banc : rien ne doit bouger chez celui qui regarde) */
  const corps = NOMS_CORPS.map((n) => window[n]); NOMS_CORPS.forEach((n) => { window[n] = n === CORPS_REFAITS[ctx.A.classe] ? corpsRefaitDe(ctx.A) : null; });
  REJEU.actif = ctx; paysanMesh = ctx.A.g; combat = ctx.fc; S_ = ctx.S; window.silence = true;
  try { return f(); } catch (e) { REJEU.err++; (window.__erreursRejeu = window.__erreursRejeu || []).push(String(e && e.stack || e).slice(0, 400)); return true; } /* (un effet qui plante s'arrete, sans rien casser chez celui qui regarde) */
  finally { NOMS_CORPS.forEach((n, i) => { window[n] = corps[i]; }); paysanMesh = sv.pm; combat = sv.cb; S_ = sv.s; chemin = sv.ch; arrivee = sv.ar; window.silence = sv.sil; ARRET.t = sv.arret; REJEU.actif = null;
    if (ctl) { const k = [], cb = sv.cb, pm = sv.pm; if (pm.position.x !== ctl.x || pm.position.z !== ctl.z) k.push('place'); if (cb.pv !== ctl.pv) k.push('vie'); if ([cb.cdSort, cb.cdUlti, cb.cdLegA, cb.cdLegC, cb.cdAttaque].join() !== ctl.cd) k.push('recharges');
      if (cb.invoc !== ctl.inv) k.push('invocation'); if (pm.userData.attaque !== ctl.at) k.push('geste'); if (cb.monstres.reduce((t, o) => t + (o.pv || 0), 0) !== ctl.pvM) k.push('vie des monstres'); if (k.length) (window.__fuitesRejeu = window.__fuitesRejeu || []).push(k.join(', ')); } }
}
/* ce qui ne doit rien faire pendant un rejeu */
['blesser', 'blesserPerso', 'toast', 'secousse', 'voileEcran', 'zoomPunch', 'tempsFortAnime', 'sauver', 'nuageEnvoyer', 'majCombatHud', 'gagnerXp', 'desintegrer', 'apparaitre', 'placerCamera', 'cadrer', 'annulerVisee', 'ouvrirHudCombat',
  'finVague', 'finDonjon', 'persoATerre', 'rendreGrange', 'rendreHaut'].forEach((n) => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function () { if (REJEU.actif) return; return f.apply(this, arguments); }; });
/* les effets et minuteries lances pendant un rejeu continuent dans le meme rejeu, image apres image */
{ const pushR = effets.push; effets.push = function (...fs) { const ctx = REJEU.actif; return pushR.apply(this, ctx ? fs.map((f) => (typeof f === 'function' ? (dt) => dansRejeu(ctx, () => f(dt)) : f)) : fs); }; }
{ const stR = window.setTimeout; window.setTimeout = function (f, ...r) { const ctx = REJEU.actif; return stR.call(window, ctx && typeof f === 'function' ? (...a) => dansRejeu(ctx, () => f(...a)) : f, ...r); }; }
/* LES MODELES QUI SE CHARGENT AU PREMIER LANCER (27/12/2026, essai a deux) : la suite (.then) arrivait hors du rejeu, ou combat est celui de l'ecran, et le sort la refusait. Chez les coequipiers, la premiere
   Garde de Chafers de l'Osamodas, sa premiere Bouture, ses premieres Tetes de l'Ancestral et son premier Bwork de garde, et le premier Dragonnet de tous, restaient donc invisibles jusqu'au bout. La suite se joue maintenant dans son rejeu, comme les minuteries */
{ const suiteRejeu = (f0) => function () { const ctx = REJEU.actif, p = f0.apply(this, arguments); if (!ctx || !p || !p.then) return p; const la = (f) => (typeof f === 'function' ? (v) => (ctx.fini ? undefined : dansRejeu(ctx, () => f(v))) : f); return { then: (f, g) => p.then(la(f), la(g)), catch: (g) => p.catch(la(g)) }; };
  chargerSquelettes = suiteRejeu(chargerSquelettes); if (typeof chargerFamille === 'function') chargerFamille = suiteRejeu(chargerFamille); }
/* UNE CLASSE QUI N'EXISTE PAS SUR CET ECRAN (27/12/2026, essai a deux) : l'Enutrof et le Sacrieur ne sont branches que sur le compte de Mathieu. Chez un joueur ordinaire du groupe, leur sort partait en fleche de Cra et
   plantait en route (statsPerso sans chiffres, eclats d'or absents). Son sort est maintenant annonce par la petite onde de couleur (recevoirSort) ; son ulti et ses legendaires sont rejoues avec le corps qu'on lui voit, le Iop */
const classeIci = (A) => !!STATS_CLASSE[A.classe];
/* le contexte d'un avatar : son combat fantome, la copie de partie, les copies des monstres */
function ctxAvatar(A) {
  if (A.ctx && !A.ctx.fini) return A.ctx; if (!A.habille) return null;
  const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || {};
  const fc = { fantome: true, genre: 'donjon', monstres: [], fin: false, pv: 1, pvMax: 1, n: combat ? combat.n : 51, cible: null, invoc: null, cdSort: 0, cdUlti: 0, cdLegA: 0, cdLegC: 0, cdAttaque: 0, invincible: 0, heros: { x: 0, z: 0 }, st: null, tirs: 0, joueurs: 1, ordre: false, histo: null };
  const S = Object.assign({}, S_, { perso: { classe: classeIci(A) ? A.classe : 'iop', sexe: t.sexe === 'f' ? 'f' : 'm', look: t.look || '', nom: A.nom }, equip: { coiffe: t.coiffe || null, cape: t.cape || null, arme: t.arme || null }, jets: {}, eveils: {}, ulti: null, ultisTous: true });
  return (A.ctx = { A, fc, S, proxies: new WeakMap(), fini: false });
}
function majProxies(ctx) { /* les monstres du combat fantome : une copie de chaque vrai monstre actif (position, vie, gabarit), son modele partage pour l'oeil */
  const c = combat; if (!c || c === ctx.fc || !c.monstres) return; const L = [];
  c.monstres.forEach((o) => { if (o.etat !== 'actif' || !o.m) return; let q = ctx.proxies.get(o); if (!q) { q = { m: o.m, d: o.d, type: o.type, etat: 'actif', copieDe: o }; ctx.proxies.set(o, q); }
    q.x = o.x; q.z = o.z; q.pv = o.pv; q.pvMax = o.pvMax; q.haut = o.haut; q.ry = o.ry; L.push(q); });
  ctx.fc.monstres = L; ctx.fc.n = c.n;
}
function armerAvatar(A) { /* l'arme en main, comme le perso en combat (epeeEnMain, fouetEnMain, arcEnMain, 12-perso.js) */
  if (!A.habille || A.arme || !lieuGroupe()) return; A.arme = true;
  try { if (A.classe === 'iop') epeeEnMain(A.g, true); else if (A.classe === 'osa') fouetEnMain(A.g, true); else arcEnMain(A.g, true); } catch (e) { /* rien */ }
}
/* chaque image (boucleAvatars, 29zr) : ses gestes, son arc, et ce que ses sorts ont pose (Bouftou, Dragonnet, Bouture, Cawotte geante) */
function pasRejeuAvatar(A, dt) {
  if (!A.habille) return; if (!A.arme) armerAvatar(A);
  let ctx = ctxAvatar(A); if (!ctx) return;
  const reel = combat && !combat.fin && combat !== ctx.fc && lieuGroupe() ? combat : null;
  if (ctx.reel !== reel) { if (ctx.reel !== undefined) { finRejeuAvatar(A); ctx = ctxAvatar(A); if (!ctx) return; } ctx.reel = reel; ctx.fc.fin = !reel; } /* (un nouveau combat, une relance, la fin du labo : un combat fantome neuf) */
  if (reel) majProxies(ctx);
  tempsSortsFantome(ctx.fc, dt);
  dansRejeu(ctx, () => { animerAttaque(dt); if (A.g.userData.arcMain) majArcMain(A.g);
    if (!ctx.fc.fin) { majInvoc(dt); majBouture(dt); majCawotteGeante(dt); majDragonnet(dt); } });
}
/* (06/12/2026, « l'arme légendaire du tortue corail est full bug aussi, elle reste en permanence affichée sur la map et se cumule », Mathieu, capture : une bulle de
   Carapace de corail restée sur le ponton du labo) Chez celui qui regarde, la Carapace d'un Iop allié est rejouée dans son combat fantôme : sa bulle dure tant
   que « carapace » court. Or ce temps n'est décompté que par le vrai combat (majLegendaire, 23-fin-combat.js) : dans le fantôme il ne finissait jamais, la bulle
   restait pour toujours et chaque lancer en ajoutait une. Même défaut pour la résistance de pierre de la Couronne du Craqueleur (pierreT, décomptée par majCombat).
   Les temps des sorts posés sur le combat fantôme s'écoulent donc ici, à chaque image, et tombent à zéro quand le rejeu de l'avatar s'arrête. */
function tempsSortsFantome(fc, dt) { if (!fc) return; if (fc.carapace > 0) fc.carapace -= dt; if (fc.pierreT > 0) { fc.pierreT -= dt; if (fc.pierreT <= 0) { fc.pierreT = 0; fc.pierreR = 0; } } }
function finRejeuAvatar(A) { const ctx = A.ctx; if (!ctx) return; ctx.fini = true; const fc = ctx.fc; fc.fin = true; fc.carapace = 0; fc.pierreT = 0;
  dansRejeu(ctx, () => { try { if (fc.invoc) { if (fc.invoc.aura) jeter(fc.invoc.aura); jeter(fc.invoc.m); if (fc.invoc.barre) fc.invoc.barre.remove(); fc.invoc = null; } } catch (e) { /* rien */ }
    try { finDragonnet(fc); } catch (e) { /* rien */ } try { finBouture(fc); } catch (e) { /* rien */ } try { finCawotteGeante(fc); } catch (e) { /* rien */ } }); A.ctx = null; }
/* ---- l'annonce (chez celui qui lance) ---- */
const q2M = (v) => +(+v).toFixed(2);
const uidDeM = (o) => (o && (o.refletM || (typeof uidM === 'function' && o.m ? uidM(o) : 0))) || 0;
function annoncerMulti(P) { if (REJEU.actif || !multiCombat()) return; P.i = MULTI.moi; P.c = classeDe(); if (typeof osaRefonte === 'function' && osaRefonte()) P.r = 1; /* (la refonte de l'Osamodas a l'essai : le sort est rejoue chez les autres comme chez celui qui le lance, 22-sorts.js) */ MULTI_C.sorts.push(P); }
function annoncerSort(k, x, z) { annoncerMulti({ k, x: q2M(x), z: q2M(z) }); } /* (l'ancien nom) */
{ const t0 = BOUTONS_SORT.sort.tirer; BOUTONS_SORT.sort.tirer = function (v, pt) { const r = t0.apply(this, arguments); try { if (r !== false) { const q = pt || paysanMesh.position; annoncerMulti({ k: 'sort', x: q2M(q.x), z: q2M(q.z) }); } } catch (e) { /* rien */ } return r; }; }
{ const eu0 = executerUlti; executerUlti = function (id, cible, pt) { const r = eu0.apply(this, arguments); try { const q = cible || pt || paysanMesh.position; annoncerMulti({ k: 'ulti', id, u: cible ? uidDeM(cible) : 0, x: q2M(q.x), z: q2M(q.z) }); } catch (e) { /* rien */ } return r; }; }
{ const el0 = executerLeg; executerLeg = function (emp, pt, compter, tire) { const c = combat, k = c ? cdLeg(emp) : null, cd0 = c ? c[k] : null; const r = el0.apply(this, arguments);
    try { if (!tire && c && !REJEU.actif && c[k] !== cd0) { const q = pt || paysanMesh.position; annoncerMulti({ k: 'leg', e: emp, o: (S_.equip && S_.equip[emp]) || null, x: q2M(q.x), z: q2M(q.z) }); } } catch (e) { /* rien */ } return r; }; } /* (annonce au premier appel : le second, apres le geste de l'arme, est rejoue de lui-meme chez l'autre) */
{ const aa0 = animerAttaque; animerAttaque = function (dt) { /* ses attaques : au debut de chaque geste d'attaque (seuls ceux du combat ont une duree, a.d) */
    try { if (!REJEU.actif && multiCombat()) { const u = paysanMesh && paysanMesh.userData, a = u && u.attaque; if (a && a.d && !a.annonce) { a.annonce = true; const c = combat.cible;
      if (c && c.m && c.etat === 'actif') annoncerMulti({ k: 'att', d: q2M(a.d), u: uidDeM(c), x: q2M(c.x), y: q2M(c.m.position.y + ((c.haut || 1.4) - ((c.d && c.d.vol) || 0)) * 0.5), z: q2M(c.z), f: classeDe() === 'cra' && typeof TIR_FEU !== 'undefined' && combat.tirs % TIR_FEU === 0 ? 1 : 0 }); } } } catch (e) { /* rien */ }
    return aa0.apply(this, arguments); }; }
/* ---- le rejeu (chez celui qui regarde) ---- */
function monstreDeUidM(u) { if (!u || !combat) return null; const o = inviteMulti() ? refletParUid(u) : monstreUid(u); return o && o.etat === 'actif' ? o : null; }
function rejouer(A, P) {
  if (!classeIci(A) && (P.k === 'sort' || P.k === 'base')) return false;
  const ctx = ctxAvatar(A); if (!ctx || ctx.fini) return false; ctx.osaRef = !!P.r; majProxies(ctx); if (!A.arme) armerAvatar(A);
  const cib = P.u ? monstreDeUidM(P.u) : null, prox = cib ? ctx.proxies.get(cib) : null, pt = { x: P.x, z: P.z }, g = A.g, gp = g.position; REJEU.n++;
  if (P.k === 'att') { const pv = prox ? new T.Vector3(prox.x, prox.m.position.y + ((prox.haut || 1.4) - ((prox.d && prox.d.vol) || 0)) * 0.5, prox.z) : new T.Vector3(P.x, isFinite(P.y) ? P.y : gp.y + 0.8, P.z);
    dansRejeu(ctx, () => { const u = g.userData; u.attaque = null; u.angle = Math.atan2(pv.x - gp.x, pv.z - gp.z); g.rotation.y = u.angle; ctx.fc.cible = prox;
      u.attaque = { t: 0, d: Math.max(0.2, Math.min(0.6, P.d || 0.5)), classe: A.classe, base: u.angle, tour: false, surFrappe: () => effetFrappe(A.classe, pv, () => {}, P.f ? true : '') }; }); return true; }
  if (P.k === 'sort') { dansRejeu(ctx, () => { ctx.fc.cdSort = 0; if (A.classe === 'osa') invoquer(pt); else if (A.classe === 'iop') bondIop(pt); else flechePercante(pt); }); return true; }
  if (P.k === 'ulti') { if (!ULTIS[P.id] || (P.id === 'mono' && !prox)) return false; dansRejeu(ctx, () => { ctx.fc.cdUlti = 0; executerUlti(P.id, P.id === 'mono' ? prox : null, P.id === 'mono' ? null : pt); }); return true; }
  if (P.k === 'leg') { if (P.e !== 'coiffe' && P.e !== 'arme') return false; if (P.o) ctx.S.equip = Object.assign({}, ctx.S.equip, { [P.e]: P.o }); if (!dansRejeu(ctx, () => !!legDe(P.e))) return false;
    dansRejeu(ctx, () => { ctx.fc[cdLeg(P.e)] = 0; ctx.fc.cible = prox; executerLeg(P.e, pt, false, false); }); return true; }
  if (P.k === 'base') { const S = typeof SORTS_BASE !== 'undefined' && SORTS_BASE[A.classe] && SORTS_BASE[A.classe][P.n]; if (!S) return false; /* (les sorts de base 30, 60 et 90, 29zzz-sorts-base.js : annonces par boutonBase, 22-sorts.js) */
    dansRejeu(ctx, () => { ctx.fc['cdB' + P.n] = 0; ctx.fc.cible = prox; S.lancer(pt, { rejeu: true }); }); if (S.surAllie) S.surAllie(); return true; } /* (surAllie : ce que le sort d'un allie fait a celui qui le voit, le Cri de l'ours) */
  return false;
}
function recevoirSort(P) { if (!multiCombat() || !P || P.i === MULTI.moi) return; const A = MULTI.avatars.get(P.i);
  if (A && A.habille && A.classe === P.c && P.k) { try { if (rejouer(A, P)) return; } catch (e) { (window.__erreursRejeu = window.__erreursRejeu || []).push(String(e && e.stack || e).slice(0, 400)); } }
  if (P.k === 'att') return; /* (une attaque sans avatar habille : rien, comme avant) */
  const x = isFinite(P.x) ? P.x : A && A.W.position.x, z = isFinite(P.z) ? P.z : A && A.W.position.z; if (!isFinite(x)) return; /* l'onde a la couleur de sa classe, la ou il le lance */
  const y = A ? A.W.position.y : solA(x, z), coul = COUL_MULTI[P.c] || '#ffe7a6', gros = P.k === 'ulti';
  try { onde(x, y + 0.08, z, gros ? 3.2 : 1.8, coul, gros ? 0.6 : 0.4, 0.9); emettre(FX_VIF, gros ? 26 : 14, { x, y: y + 1, z, r: 0.3, dv: gros ? 4 : 3, haut: true, vie: [0.3, 0.6], taille: [0.12, 0.04], c: ['#ffffff', coul], frein: 1.5 }); if (A && gros) pouf(A.W.position.x, A.W.position.y + 0.4, A.W.position.z, 1.6, coul); } catch (e) { /* rien */ } }
/* un labo lance seul (pas par le depart du groupe) : plus de role multi */
{ const pd0 = partirDonjon; partirDonjon = function () { if (horlogeJeu.reel() - (MULTI.depart || 0) > 4000) MULTI.role = null; return pd0.apply(this, arguments); }; }
/* ---- RELANCER POUR TOUT LE GROUPE (28/11/2026, Mathieu : « quand on est chef du groupe et qu'une ou plusieurs personnes du groupe sont mortes, avoir un bouton
   ou on peut relancer, et les gens acceptent ou non, comme ca relance pour tout le monde ») :
   - le chef a un bouton « Relancer » sous la barre du combat des qu'un joueur est a terre, et « Relancer pour le groupe » dans la fin du labo ;
   - chaque joueur encore au labo voit une carte : Oui / Non, 20 s pour repondre (sans reponse : non) ; le chef voit les reponses arriver ;
   - quand tout le monde a repondu, ou au bout des 20 s : le labo repart du debut pour le chef et ceux qui ont dit oui (vie selon leur nombre) ; ceux qui ont dit
     non rentrent a leur ferme ; si personne n'a dit oui, rien ne change. */
const RELANCE = { id: null, fin: 0, rep: {}, attendus: [], silencieux: false, carte: null, carteId: null, carteFin: 0, dernier: '' };
/* L'ETAT DE LA RELANCE ECRIT DANS LA FENETRE DE FIN (06/12/2026, Mathieu : au clic sur « Relancer pour le groupe », « rien du tout ») : tout ce que disait le bouton
   passait par les messages du bas de l'ecran, derriere la fenetre du bilan et son voile, donc invisibles. Une ligne au-dessus des boutons dit maintenant, en direct :
   qui est encore au labo, la proposition en cours et les reponses, ou pourquoi on ne peut pas relancer (tout le groupe est rentre a la ferme : le bouton se grise) */
function etatRelanceChef() {
  const nom = (j) => echapper((MULTI.presents[j] || {}).pseudo || 'Un joueur');
  if (RELANCE.id) { const s = Math.max(0, Math.ceil((RELANCE.fin - horlogeJeu.reel()) / 1000)); return '<b>Relance proposée</b> (' + s + ' s) : ' + RELANCE.attendus.map((j) => nom(j) + ' ' + (j in RELANCE.rep ? (RELANCE.rep[j] ? '✓' : '✗') : '…')).join(', '); }
  if (!MULTI.canal || !MULTI.pret) return 'Connexion au groupe en cours…';
  const L = membresAuLabo(); if (!L.length) return '<b>Tout ton groupe est rentré à la ferme</b> : sors du labo et relance depuis le groupe.';
  return (RELANCE.dernier ? RELANCE.dernier + ' ' : '') + 'Encore au labo : <b>' + L.map(nom).join(', ') + '</b>.';
}
const RELANCE_S = 20;
const membresAuLabo = () => Object.keys(MULTI.presents || {}).filter((id) => id !== MULTI.moi && MULTI.presents[id] && MULTI.presents[id].etat === 'donjon');
function proposerRelance() {
  if (RELANCE.id || lieu !== 'donjon') return;
  if (!MULTI.canal || !MULTI.pret) { toast('Connexion au groupe en cours : réessaie dans quelques secondes.', 'alerte'); return; } /* (06/12/2026, « ça fonctionne pas ce bouton », Mathieu : le bouton ne reste plus jamais muet) */
  const L = membresAuLabo();
  if (!L.length) { toast('Plus personne du groupe dans le labo.', 'alerte'); majBoutonRelance(); return; }
  RELANCE.dernier = ''; RELANCE.id = Math.random().toString(36).slice(2, 10); RELANCE.rep = {}; RELANCE.attendus = L; RELANCE.fin = horlogeJeu.reel() + RELANCE_S * 1000;
  try { MULTI.canal.send({ type: 'broadcast', event: 'relance', payload: { id: RELANCE.id, chef: MULTI.moi, n: pseudoMulti(), c: (S_ && S_.perso && S_.perso.classe) || 'iop', s: RELANCE_S } }); }
  catch (e) { RELANCE.id = null; toast('La proposition n\'a pas pu partir, réessaie.', 'alerte'); return; }
  toast('Relance proposée : chacun a ' + RELANCE_S + ' s pour répondre.', 'or'); majBoutonRelance();
}
function recevoirReponseRelance(P) {
  if (!P || !RELANCE.id || P.id !== RELANCE.id || !RELANCE.attendus.includes(P.j) || P.j in RELANCE.rep) return; RELANCE.rep[P.j] = !!P.ok;
  toast(echapper((MULTI.presents[P.j] || {}).pseudo || 'Un joueur') + (P.ok ? ' est partant pour relancer.' : ' refuse la relance.'), P.ok ? 'or' : undefined);
  if (RELANCE.attendus.every((j) => j in RELANCE.rep)) conclureRelance();
}
function conclureRelance() {
  if (!RELANCE.id) return; const oui = RELANCE.attendus.filter((j) => RELANCE.rep[j] && MULTI.presents[j] && MULTI.presents[j].etat === 'donjon'); RELANCE.id = null; majBoutonRelance(); /* (06/12/2026 : un joueur qui a dit oui puis est sorti du labo ne compte plus) */
  if (!oui.length) { RELANCE.dernier = 'Personne n\u2019a accepté.'; toast('Personne n\'a accepté : pas de relance.', 'alerte'); majBoutonRelance(); return; }
  const ids = [MULTI.moi].concat(oui);
  if (typeof demarrerPrepaRelance === 'function' && demarrerPrepaRelance(ids)) return; /* (29/11/2026 : d'abord « Avant la bataille » pour tous, 29zu) */
  try { MULTI.canal.send({ type: 'broadcast', event: 'depart', payload: { chef: MULTI.moi, membres: ids, t: horlogeJeu.reel(), relance: 1 } }); } catch (e) { toast('La relance n\'a pas pu partir, réessaie.', 'alerte'); return; }
  toast('C\'est reparti, à ' + ids.length + ' !', 'or'); relancerIci('chef', MULTI.moi, ids.length);
}
/* le labo qui repart du debut ici : la partie en cours s'arrete sans sa fenetre de fin (ni son, ni message aux autres), puis le depart comme la premiere fois */
function relancerIci(role, chefId, n) {
  RELANCE.silencieux = true; SORTIE_LABO.relance = true; const s0 = window.silence;
  try { if (combat && combat.genre === 'donjon' && !combat.fin) { window.silence = true; MULTI_C.applique = true; try { finDonjon(false); } finally { MULTI_C.applique = false; window.silence = s0; } } } catch (e) { console.warn('relance', e); }
  finally { RELANCE.silencieux = false; }
  MULTI.role = role; MULTI.chefId = chefId; MULTI.nDepart = Math.max(1, n || 1); MULTI_C.terre = {}; MULTI_C.etats.clear(); MULTI_C.reflets.clear(); MULTI_C.defaite = false;
  lancerLaboMulti();
}
/* chez les autres : la carte Oui / Non */
function montrerCarteRelance(P) {
  cacherCarteRelance(); const el = document.createElement('div'); el.className = 'invit-groupe'; el.id = 'relance-groupe';
  el.innerHTML = (typeof picJoueur === 'function' ? picJoueur({ id: P.chef, classe: P.c }) : '') + '<div class="ig-txt"><b>' + echapper(P.n || 'Ton chef') + '</b> propose de relancer le labo pour tout le groupe<small>Tout le monde repart du début. Si tu dis non et que le groupe repart, tu rentres à ta ferme.</small></div>'
    + '<div class="ct-act"><button class="btn discret" data-relance-rep="0">Non</button><button class="btn kamas" data-relance-rep="1">Oui, on relance</button></div><div class="ig-temps"><i></i></div>';
  document.body.appendChild(el); RELANCE.carte = el; RELANCE.carteId = P.id; const T = (P.s || RELANCE_S) * 1000; RELANCE.carteFin = performance.now() + T; try { son('quete'); } catch (e) { /* rien */ }
  const barre = el.querySelector('.ig-temps i'); const f = () => { if (RELANCE.carte !== el) return; const k = (RELANCE.carteFin - performance.now()) / T; if (k <= 0) { cacherCarteRelance(); return; } barre.style.width = (k * 100).toFixed(1) + '%'; requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function cacherCarteRelance() { if (RELANCE.carte) { RELANCE.carte.remove(); RELANCE.carte = null; RELANCE.carteId = null; } }
function recevoirRelance(P) { if (!P || !P.id || P.chef === MULTI.moi || lieu !== 'donjon') return; montrerCarteRelance(P); }
document.addEventListener('click', (ev) => {
  const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
  const r = t.closest('[data-relance-rep]'); if (r && RELANCE.carteId) { ev.stopPropagation(); const ok = r.dataset.relanceRep === '1', id = RELANCE.carteId; cacherCarteRelance();
    try { MULTI.canal.send({ type: 'broadcast', event: 'relance-rep', payload: { id, j: MULTI.moi, ok } }); } catch (e) { /* rien */ }
    toast(ok ? 'Réponse envoyée : partant ! Le labo repart dès que tout le monde a répondu.' : 'Tu as refusé : si le groupe repart, tu rentres à ta ferme.', ok ? 'or' : undefined); return; }
  if (t.closest('[data-relance-proposer]')) { ev.stopPropagation(); proposerRelance(); }
}, true);
/* le depart de la relance : le meme message que le premier depart, avec relance */
{ const rdR = recevoirDepart; recevoirDepart = function (P) {
  if (P && P.relance && P.chef !== MULTI.moi) { cacherCarteRelance(); if (lieu !== 'donjon') return;
    if (!Array.isArray(P.membres) || !P.membres.includes(MULTI.moi)) { toast('Le groupe relance le labo sans toi : retour à ta ferme.', 'alerte'); MULTI.role = null;
      setTimeout(() => { try { if (MULTI.essai) { fermerCanalMulti(); location.reload(); } else { finMulti(); rentrerFerme(); } } catch (e) { /* rien */ } }, 1500); return; }
    let S = { n: 0 }; try { S = reussitesDonjon(); } catch (e) { /* rien */ } MULTI.sansRecompense = S.n >= DONJON_SEMAINE.max;
    toast('Ton chef relance le laboratoire : tout le monde repart du début !', 'or'); relancerIci('invite', P.chef, P.membres.length); return; }
  return rdR.apply(this, arguments); }; }
{ const bR = brancherCombatMulti; brancherCombatMulti = function (ch) { bR.apply(this, arguments);
  ch.on('broadcast', { event: 'relance' }, ({ payload }) => recevoirRelance(payload)); ch.on('broadcast', { event: 'relance-rep' }, ({ payload }) => recevoirReponseRelance(payload)); }; }
/* le bouton du chef sous la barre du combat (quelqu'un a terre), et dans la fin du labo */
function majBoutonRelance() {
  const voir = chefMulti() && MULTI.genre !== 'repaire' && Object.keys(MULTI_C.terre).some((k) => MULTI_C.terre[k]), txt = RELANCE.id ? 'Réponses : ' + Math.max(0, Math.ceil((RELANCE.fin - horlogeJeu.reel()) / 1000)) + ' s' : null; let b = document.getElementById('b-relance-groupe');
  if (voir || RELANCE.id) {
    if (!b) { const haut = document.querySelector('#hud .combat-haut') || document.querySelector('.combat-haut'); if (haut) { haut.insertAdjacentHTML('beforeend', '<button class="btn kamas" id="b-relance-groupe" data-relance-proposer data-info="Propose au groupe de relancer le labo du début : chacun dit oui ou non">Relancer</button>'); b = document.getElementById('b-relance-groupe'); } }
    if (b) { b.hidden = !(voir || (RELANCE.id && combat)); b.disabled = !!RELANCE.id; b.textContent = txt || 'Relancer'; }
  } else if (b) b.hidden = true;
  const seul = !RELANCE.id && MULTI.canal && MULTI.pret && !membresAuLabo().length; /* (plus personne au labo : le bouton se grise, la ligne dit pourquoi) */
  document.querySelectorAll('[data-relance-proposer]:not(#b-relance-groupe)').forEach((f) => { f.disabled = !!RELANCE.id || !!seul; const t = txt || 'Relancer pour le groupe'; if (f.textContent !== t) f.textContent = t; });
  const et = document.getElementById('relance-etat'); if (et) { const h = etatRelanceChef(); if (et.dataset.h !== h) { et.dataset.h = h; et.innerHTML = h; } }
}
setInterval(() => { try { if (RELANCE.id && horlogeJeu.reel() > RELANCE.fin) conclureRelance(); majBoutonRelance(); } catch (e) { /* rien */ } }, 500);
{ const st = document.createElement('style'); st.textContent = '#b-relance-groupe{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);grid-row:auto;grid-column:auto;white-space:nowrap}#b-relance-groupe[hidden]{display:none}@media (max-width: 720px){#b-relance-groupe{left:0;transform:none;top:calc(100% + 6px)}}'; document.head.appendChild(st); }
{ const fdR = finDonjon; finDonjon = function () { const chef = chefMulti(), invite = inviteMulti(), r = fdR.apply(this, arguments);
  try { if (!RELANCE.silencieux && modaleOuverte === 'donjon-fin') { const bas = document.querySelector('#modale .act-bas') || document.querySelector('.act-bas');
    if (bas && chef && membresAuLabo().length) { RELANCE.dernier = ''; bas.insertAdjacentHTML('afterbegin', '<button class="btn kamas" data-relance-proposer>Relancer pour le groupe</button>'); bas.insertAdjacentHTML('beforebegin', '<p class="hdv-aide" id="relance-etat"></p>'); majBoutonRelance(); }
    else if (bas && invite) bas.insertAdjacentHTML('beforebegin', '<p class="hdv-aide"><b>Reste ici si tu veux rejouer</b> : ton chef peut relancer le labo pour tout le groupe, une carte te demandera si tu es partant. Si tu sors, il devra relancer depuis la ferme.</p>');
    if (bas && (chef || invite) && (invite || !estAdmin())) { const rc = bas.querySelector('[data-donjon="partir"]'); if (rc) rc.remove(); } } } catch (e) { /* rien */ } /* (« Recommencer » ne marche que pour un compte admin : a plusieurs, c'est « Relancer pour le groupe ») */
  return r; }; }
/* ---- LA MESURE DE FLUIDITE DU LABO A PLUSIEURS (28/11/2026, Mathieu : « j'ai peur qu'a plusieurs ca lag a mort et que personne ne prenne de plaisir »,
   puis « pourquoi je lag a mort sur l'ile alors que j'ai un PC de fou et une bonne connexion » ; sur son PC, le labo seul tourne a 66-85 images par seconde) :
   pendant un labo lance a plusieurs, le jeu de chacun note les images par seconde, les blocages, le temps des grandes taches (rendu, monstres, squelettes,
   effets, messages du groupe), la regularite des messages du chef, la memoire ; chaque minute, un resume part au serveur (DAMOCLES/sql/093, ferme_mesure,
   lu seulement par l'admin) ; la fin du labo affiche la fluidite de la partie. Rien n'est mesure hors du labo a plusieurs. */
const MESURE_L = { on: false, boucle: false, prec: 0, ft: [], fn: {}, net: [], appels: 0, tri: 0, tDebut: 0, tEnvoi: 0, env0: {}, rec0: {}, machine: null, partie: { im: 0, ms: 0, lents: 0, pire: 0 }, attente: null };
const FN_MESURE = ['majCombat', 'majMonstre', 'majSquelette', 'majEffets', 'majCombatHud', 'tickDonjon', 'recevoirEtat', 'recevoirCoups', 'recevoirPos', 'majCadreGroupe', 'boucleAvatars', 'persoCacheLabo'];
FN_MESURE.forEach((n) => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function () { if (!MESURE_L.on) return f.apply(this, arguments); const t0 = performance.now(); try { return f.apply(this, arguments); } finally { MESURE_L.fn[n] = (MESURE_L.fn[n] || 0) + performance.now() - t0; } }; });
{ const rM = rendu.render.bind(rendu); rendu.render = function () { if (!MESURE_L.on) return rM.apply(null, arguments); const t0 = performance.now(); try { return rM.apply(null, arguments); } finally { MESURE_L.fn.rendu = (MESURE_L.fn.rendu || 0) + performance.now() - t0; MESURE_L.appels += rendu.info.render.calls; MESURE_L.tri += rendu.info.render.triangles; } }; }
/* (30/11/2026) l'affichage du telephone perdu (memoire pleine : le navigateur reprend la carte graphique, « tout a disparu autour de lui ») : compte dans les mesures */
const GL_PERTES = { perdu: 0, rendu: 0 };
try { rendu.domElement.addEventListener('webglcontextlost', () => { GL_PERTES.perdu++; }); rendu.domElement.addEventListener('webglcontextrestored', () => { GL_PERTES.rendu++; }); } catch (e) { /* rien */ }
function machineMesure() {
  if (MESURE_L.machine) return MESURE_L.machine; let carte = '?'; try { const gl = rendu.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); carte = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).slice(0, 120); } catch (e) { /* rien */ }
  const ua = navigator.userAgent, nav = (/(Edg|OPR|Firefox|Chrome|Safari)\/[0-9]+/.exec(ua) || ['?'])[0], os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '?';
  return (MESURE_L.machine = { carte, coeurs: navigator.hardwareConcurrency || null, memGo: navigator.deviceMemory || null, ecran: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio, rendu: rendu.getPixelRatio(), nav, os, tactile: matchMedia('(pointer: coarse)').matches });
}
const pct = (L, p) => { if (!L.length) return null; const S = L.slice().sort((a, b) => a - b); return S[Math.min(S.length - 1, Math.floor(S.length * p))]; };
function resumeMesure() {
  const ft = MESURE_L.ft, n = ft.length; if (n < 5) return null; /* (06/12/2026 : 5 images suffisent, 30 avant : un jeu qui rame à mort n'envoyait rien) */ const ms = ft.reduce((a, b) => a + b, 0), sec = (performance.now() - MESURE_L.tDebut) / 1000, net = MESURE_L.net;
  const R = { v: 1, role: MULTI.role || '?', joueurs: MULTI.nDepart || null, sec: Math.round(sec), ips: Math.round(1000 * n / ms), ms: +(ms / n).toFixed(1), p95: Math.round(pct(ft, 0.95)), p99: Math.round(pct(ft, 0.99)), pire: Math.round(Math.max(...ft)),
    lents50: ft.filter((x) => x > 50).length, lents100: ft.filter((x) => x > 100).length, cache: document.hidden ? 1 : 0, appels: Math.round(MESURE_L.appels / n), triK: Math.round(MESURE_L.tri / n / 1000),
    taches: Object.fromEntries(Object.entries(MESURE_L.fn).sort((a, b) => b[1] - a[1]).map(([k, t]) => [k, +(t / n).toFixed(2)])),
    monstres: combat ? combat.monstres.filter((o) => o.etat === 'actif').length : 0, reflets: MULTI_C.reflets.size, avatars: MULTI.avatars.size, effets: typeof effets !== 'undefined' ? effets.length : null,
    env: Object.fromEntries(Object.keys(MULTI_C.env).map((k) => [k, +(((MULTI_C.env[k] || 0) - (MESURE_L.env0[k] || 0)) / sec).toFixed(1)])), rec: Object.fromEntries(Object.keys(MULTI_C.rec).map((k) => [k, +(((MULTI_C.rec[k] || 0) - (MESURE_L.rec0[k] || 0)) / sec).toFixed(1)])),
    net: net.length ? { moy: Math.round(net.reduce((a, b) => a + b, 0) / net.length), p95: Math.round(pct(net, 0.95)), pire: Math.round(Math.max(...net)), retard: Math.round(MULTI_C.delai || 0) } : null,
    memMo: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    canal: { etat: MULTI.canal ? MULTI.canal.state : 'aucun', coupures: MULTI.coupures || 0, silences: MULTI.silences || 0, reco: MULTI.reconnexions || 0 }, gl: { perdu: GL_PERTES.perdu, rendu: GL_PERTES.rendu },
    q: qualiteMesure(), gpu: (() => { try { const g = retardCarte('donjon'); return { n: g[0], r100: g[1] }; } catch (e) { return null; } })() }; /* (30/11/2026 : la connexion au groupe et l'affichage perdu, pour comprendre un « crash ») */
  if (!MESURE_L.machineEnvoyee) { R.machine = machineMesure(); MESURE_L.machineEnvoyee = true; }
  return R;
}
/* (06/12/2026) la qualité en vigueur (le choix du joueur, le cran d'Auto, et le cran où la garde du labo l'a descendue : 29zze-mesure.js) et le retard de la carte */
function qualiteMesure() { try { const r = reglagesGraph, g = typeof GARDE_LABO !== 'undefined' && GARDE_LABO.niveau; return r.niveau + (r.niveau === 'auto' ? ':' + r.auto : '') + (g ? '>' + g + '(' + (GARDE_LABO.pourquoi || '') + ')' : ''); } catch (e) { return null; } }
function envoyerMesure(final) {
  const R = resumeMesure(); const P = MESURE_L.partie, ft = MESURE_L.ft; P.im += ft.length; P.ms += ft.reduce((a, b) => a + b, 0); P.lents += ft.filter((x) => x > 50).length; P.pire = Math.max(P.pire, ...ft, 0);
  MESURE_L.ft = []; MESURE_L.fn = {}; MESURE_L.net = []; MESURE_L.appels = 0; MESURE_L.tri = 0; MESURE_L.tDebut = performance.now(); MESURE_L.env0 = Object.assign({}, MULTI_C.env); MESURE_L.rec0 = Object.assign({}, MULTI_C.rec);
  MESURE_L.premiere = true; if (!R) return; if (final) R.fin = 1;
  const go = () => { MESURE_L.tEnvoi = horlogeJeu.reel(); appelContacts('ferme_mesure', { p_donnees: R }).catch(() => {}); };
  const reste = 21000 - (horlogeJeu.reel() - MESURE_L.tEnvoi); if (reste <= 0) go(); else { clearTimeout(MESURE_L.attente); MESURE_L.attente = setTimeout(go, reste); } /* (le serveur n'en prend qu'un toutes les 20 s par joueur) */
}
function boucleMesure(t) { if (!MESURE_L.on) { MESURE_L.boucle = false; return; } if (MESURE_L.prec) MESURE_L.ft.push(t - MESURE_L.prec); MESURE_L.prec = t; requestAnimationFrame(boucleMesure); }
setInterval(() => { try {
  const actif = !!MULTI.role && lieuGroupe() && !!combat && !document.hidden;
  if (actif && !MESURE_L.on) { MESURE_L.on = true; MESURE_L.premiere = false; MESURE_L.prec = 0; MESURE_L.tDebut = performance.now(); MESURE_L.env0 = Object.assign({}, MULTI_C.env); MESURE_L.rec0 = Object.assign({}, MULTI_C.rec); if (!MESURE_L.boucle) { MESURE_L.boucle = true; requestAnimationFrame(boucleMesure); } }
  else if (!actif && MESURE_L.on) { MESURE_L.on = false; envoyerMesure(true); }
  else if (actif && performance.now() - MESURE_L.tDebut > (MESURE_L.premiere ? 60000 : 10000)) envoyerMesure(false); /* (06/12/2026 : la première dès 10 s, puis chaque minute. Le jeu de Dino, chef, est mort dans la première minute : aucune trace) */
} catch (e) { /* rien */ } }, 1000);
/* la fluidite de la partie dans la fin du labo (seulement apres un labo a plusieurs) */
function texteFluidite() { const P = MESURE_L.partie, ft = MESURE_L.ft, im = P.im + ft.length, ms = P.ms + ft.reduce((a, b) => a + b, 0), lents = P.lents + ft.filter((x) => x > 50).length; if (im < 60) return '';
  return 'Fluidité de ta partie : ' + Math.round(1000 * im / ms) + ' images par seconde en moyenne, ' + (lents ? lents + ' blocage' + (lents > 1 ? 's' : '') + ' de plus de 0,05 s' : 'aucun blocage') + '.'; }
{ const fdM = finDonjon; finDonjon = function () { const multi = !!MULTI.role, txt = multi ? texteFluidite() : '', r = fdM.apply(this, arguments);
  try { if (txt && !RELANCE.silencieux && modaleOuverte === 'donjon-fin') { const bas = document.querySelector('#modale .act-bas'); if (bas) bas.insertAdjacentHTML('beforebegin', '<p class="hdv-aide">' + txt + '</p>'); } } catch (e) { /* rien */ }
  if (multi) MESURE_L.partie = { im: 0, ms: 0, lents: 0, pire: 0 }; return r; }; }
/* LES ATTAQUES DES MONSTRES CHEZ LES AUTRES (30/11/2026, Mathieu : « Yannick il voit pas les animations du garde quand il tire les cawottes » ; puis le 01/12/2026,
   « apparemment les gars voient pas certaines attaques aussi ») : chez un invite, les monstres sont des reflets ; seuls leurs deplacements, les cercles au sol et les coups
   recus arrivaient. Le chef envoie maintenant, dans son message habituel (pour l'oeil seulement, les degats restent ceux qu'il envoie, « touches ») :
   - chaque NOUVEAU GESTE d'un monstre (coup, tir, sort, cri, roulade : tout ce qui pose mo.geste, quelle que soit la fonction qui l'a lance), avec son animation, sa vitesse,
     l'instant du clip et ce qu'il reste a jouer : le reflet joue exactement le meme geste ;
   - les PROJECTILES : tirs (tirMonstre), obus et bombes en cloche (cawotteVolante), bulles de mutagene (bulleMut), tourelles du Docteur (leur sortie, leur rafale, ses
     tirs automatiques) ;
   - ce que dessine le COUP D'UNE ZONE a la fin de son annonce (explosion, poussiere, etincelles, sang, secousse...) : les dessins appeles pendant son effet, rejoues tels quels ;
   - les FLAQUES de poison (crachat et mort du fluo) : chez l'invite, elles empoisonnent son perso a lui (avant, seul le chef les voyait et y prenait du poison) */
MULTI_C.mt = []; MULTI_C.pj = []; MULTI_C.fx = []; MULTI_C.jn = 0; MULTI_C.jd = 0; MULTI_C.visuel = 0;
const rejeuM = () => typeof REJEU !== 'undefined' && REJEU.actif;
const pjM = (x) => { if (chefMulti() && !MULTI_C.rejeu && !rejeuM() && MULTI_C.pj.length < 80) MULTI_C.pj.push(x); };
const r2 = (v) => Math.round(v * 100) / 100;
/* -- les gestes : a chaque envoi, ceux qui ont commence depuis le dernier -- */
const GESTES_ENV = new WeakMap();
function gestesNeufs(c) { const L = [];
  c.monstres.forEach((o) => { const g = o.geste, an = o.m && o.m.userData.anim; if (!g || !an || o.etat !== 'actif' || GESTES_ENV.get(o) === g || L.length >= 40) return; GESTES_ENV.set(o, g);
    const a = an.cour && an.A[an.cour]; if (!a) return; L.push([uidM(o), an.cour, r2(a.timeScale), r2(a.time), r2(Math.max(0.05, g.d - g.t)), (g.coup ? 1 : 0) + (g.fam === 'rugir' ? 2 : 0), g.ti != null ? r2(g.ti - g.t) : null]); });
  return L; }
function visuelsAEnvoyer(E, c) { const G = gestesNeufs(c); if (G.length) E.ga = G; if (MULTI_C.tl.length) E.tl = MULTI_C.tl.splice(0, 40); if (MULTI_C.mt.length) E.mt = MULTI_C.mt.splice(0, 40); if (MULTI_C.pj.length) E.pj = MULTI_C.pj.splice(0, 40); if (MULTI_C.fx.length) E.fx = MULTI_C.fx.splice(0, 60); }
/* -- le mode « pour l'oeil » chez l'invite : ce qui est rejoue (et ce qu'il lance ensuite, image apres image) ne blesse, ne pousse et n'assomme personne -- */
const enVisuel = (f) => { MULTI_C.visuel++; try { return f(); } finally { MULTI_C.visuel--; } };
{ const ep0 = effets.push; effets.push = function (...fs) { return ep0.apply(this, MULTI_C.visuel > 0 ? fs.map((f) => (typeof f === 'function' ? function (...a) { MULTI_C.visuel++; try { return f.apply(this, a); } finally { MULTI_C.visuel--; } } : f)) : fs); }; }
{ const bpV = blesserPerso; blesserPerso = function () { if (MULTI_C.visuel > 0) return false; return bpV.apply(this, arguments); }; }
['repousserPerso', 'attirerPerso', 'etourdir', 'chiffre'].forEach((n) => { const f0 = window[n]; if (typeof f0 !== 'function') return; window[n] = function () { if (MULTI_C.visuel > 0) return; return f0.apply(this, arguments); }; });
/* -- les projectiles -- */
{ const tm0 = tirMonstre; tirMonstre = function (mo, bat, caw) {
    try { if (chefMulti() && mo && mo.m && !bat && !caw && !rejeuM() && MULTI_C.mt.length < 80) { const v = paysanMesh.position; MULTI_C.mt.push([uidM(mo), +v.x.toFixed(1), +(v.y + 0.9).toFixed(1), +v.z.toFixed(1)]); } } catch (e) { /* rien */ }
    return tm0.apply(this, arguments); }; }
{ const cv0 = cawotteVolante; cawotteVolante = function (de, x, y, z, depart, arrivee, k, grosse) { try { if (de) pjM(['cv', r2(de.x), r2(de.y), r2(de.z), r2(x), r2(y), r2(z), r2(depart), r2(arrivee), r2(k || 1), grosse ? 1 : 0]); } catch (e) { /* rien */ } return cv0.apply(this, arguments); }; }
{ const bu0 = bulleMut; bulleMut = function (de, x, y, z, tg, prepa) { try { pjM(['bu', r2(de.x), r2(de.y), r2(de.z), r2(x), r2(y), r2(z), r2(tg), r2(prepa)]); } catch (e) { /* rien */ } return bu0.apply(this, arguments); }; }
{ const tw0 = tourellesWab; tourellesWab = function (mo, phase) { try { if (mo) pjM(['tw', uidM(mo), phase]); } catch (e) { /* rien */ } return tw0.apply(this, arguments); }; }
{ const tc0 = tirerCawotte; tirerCawotte = function (mo, c, R) { try { if (mo && R) pjM(['tc', uidM(mo), c, r2(R.vitesse), r2(R.R), r2(R.toucher)]); } catch (e) { /* rien */ } return tc0.apply(this, arguments); }; }
{ const ta0 = tirAutoWab; tirAutoWab = function (mo, c) { try { if (mo) pjM(['ta', uidM(mo), c, MULTI_C.cible || MULTI.moi]); } catch (e) { /* rien */ } return ta0.apply(this, arguments); }; }
/* -- les flaques (le chef ne les pose qu'une fois, meme si son effet est rejoue pour chaque joueur dedans) -- */
{ const fm0 = flaqueMut; flaqueMut = function (x, z, y, R, duree, pct) { if (chefMulti() && (MULTI_C.rejeu || rejeuM())) return; try { pjM(['fl', r2(x), r2(z), r2(y), r2(R), r2(duree), pct]); } catch (e) { /* rien */ } return fm0.apply(this, arguments); }; }
{ const ff0 = flaqueFluo; flaqueFluo = function (mo) { try { const F = mo && mo.d && mo.d.flaqueMort; if (F) pjM(['fl', r2(mo.x), r2(mo.z), r2(mo.m ? mo.m.position.y : 0), r2(F.R), r2(F.duree), F.pct]); } catch (e) { /* rien */ } return ff0.apply(this, arguments); }; }
/* -- les dessins du coup d'une zone : notes pendant son effet chez le chef (les appels du premier niveau seulement), rejoues chez l'invite -- */
const FX_NOMMES = { FX_LUM, FX_VIF, FX_FUM }, DESSINS_ZONE = ['pouf', 'onde', 'mottes', 'poussiere', 'emettre', 'secousse', 'flashLumiere', 'etincelle', 'etoileImpact', 'lueur', 'solFendu', 'cratere', 'planterCawotte', 'epinesImpact', 'boule', 'explosionGel', 'explosionZone', 'seisme', 'geyserEau', 'impactSang', 'givre', 'croixSoin', 'braiseSol', 'failleSol'];
const PAS_SER = {};
function serV(v, n) { if (n > 4) return PAS_SER; if (v == null || typeof v === 'string' || typeof v === 'boolean') return v; if (typeof v === 'number') return Math.round(v * 1000) / 1000;
  if (v && v.isVector3) return { _v: [r2(v.x), r2(v.y), r2(v.z)] }; for (const k in FX_NOMMES) if (FX_NOMMES[k] === v) return { _fx: k };
  if (Array.isArray(v)) { const L = v.map((x) => serV(x, n + 1)); return L.includes(PAS_SER) ? PAS_SER : L; }
  if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { const o = {}; for (const k in v) { const x = serV(v[k], n + 1); if (x === PAS_SER) return PAS_SER; o[k] = x; } return o; }
  return PAS_SER; }
function deserV(v) { if (v == null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(deserV); if (v._v) return new T.Vector3(v._v[0], v._v[1], v._v[2]); if (v._fx) return FX_NOMMES[v._fx];
  const o = {}; for (const k in v) o[k] = deserV(v[k]); return o; }
DESSINS_ZONE.forEach((n) => { const f0 = window[n]; if (typeof f0 !== 'function') return; window[n] = function (...a) {
    if (MULTI_C.jn > 0 && MULTI_C.jd === 0 && !MULTI_C.rejeu && MULTI_C.fx.length < 120 && chefMulti()) { const s = serV(a, 0); if (s !== PAS_SER) MULTI_C.fx.push([n, s]); }
    MULTI_C.jd++; try { return f0.apply(this, a); } finally { MULTI_C.jd--; } }; });
{ const zdJ = zoneDanger; zoneDanger = function (o) { if (o && typeof o.effet === 'function' && chefMulti() && !MULTI_C.rejeu) { const e1 = o.effet; o.effet = function () { MULTI_C.jn++; try { return e1.apply(this, arguments); } finally { MULTI_C.jn--; } }; } return zdJ.apply(this, arguments); }; }
/* -- chez l'invite -- */
function tirAutoVisuel(mo, c, id) { /* le tir automatique du Docteur, pour l'oeil : la cawotte suit le joueur vise (moi ou un coequipier) */
  const cible = () => { if (id === MULTI.moi) return paysanMesh.position; const A = MULTI.avatars.get(id); return A && A.W ? A.W.position : null; }, q0 = cible(); if (!q0 || !osWab(mo)) return;
  const { p, d } = boucheTourelle(mo, c), g = cawotteTir(); g.position.copy(p); scene.add(g); pouf(p.x, p.y, p.z, 0.6, '#d8c6a0');
  const P2 = q0.clone(), Q = new T.Vector3(), av = new T.Vector3(), dist = p.distanceTo(q0), P1 = p.clone().addScaledVector(d, Math.max(1.5, dist * 0.45)), duree = Math.max(0.45, dist / 13), c0 = combat; let t = 0;
  effets.push((dt) => { if (combat !== c0 || c0.fin) { jeter(g); return true; } t += dt / duree; const k = Math.min(1, t), u = 1 - k, q = cible(); if (q) { P2.copy(q); P2.y += 0.9; } av.copy(g.position);
    Q.copy(p).multiplyScalar(u * u).addScaledVector(P1, 2 * u * k).addScaledVector(P2, k * k); g.position.copy(Q); if (Q.distanceToSquared(av) > 1e-6) g.lookAt(Q.clone().multiplyScalar(2).sub(av));
    if (k >= 1) { jeter(g); pouf(P2.x, P2.y, P2.z, 1.0, '#ee7a26'); return true; } return false; }); }
function rejouerVisuels(P) {
  (P.ga || []).forEach(([u, nom, ts, tm, d, fl, ti]) => { const o = MULTI_C.reflets.get(u), an = o && o.m && o.m.userData.anim; if (!an || o.etat !== 'actif' || !an.A[nom]) return;
    try { const a = jouerAnim(an, nom, 0.1); if (!a) return; a.timeScale = ts || 1; a.time = Math.min(a.getClip().duration, tm || 0); o.geste = { t: 0, d, coup: !!(fl & 1) }; if (ti != null) o.geste.ti = ti; if (fl & 2) o.geste.fam = 'rugir'; } catch (e) { /* rien */ } });
  (P.mt || []).forEach(([u, x, y, z]) => { const o = MULTI_C.reflets.get(u); if (o && o.m && o.etat === 'actif') { try { tirVisuelReflet(o, new T.Vector3(x, y, z)); } catch (e) { /* rien */ } } });
  (P.pj || []).forEach((J) => { try { const o = typeof J[1] === 'number' && ['tw', 'tc', 'ta'].includes(J[0]) ? MULTI_C.reflets.get(J[1]) : null;
    if (J[0] === 'cv') enVisuel(() => cawotteVolante(new T.Vector3(J[1], J[2], J[3]), J[4], J[5], J[6], J[7], J[8], J[9], !!J[10]));
    else if (J[0] === 'bu') enVisuel(() => bulleMut(new T.Vector3(J[1], J[2], J[3]), J[4], J[5], J[6], J[7], J[8]));
    else if (J[0] === 'fl') flaqueMut(J[1], J[2], J[3], J[4], J[5], J[6]);
    else if (o && o.m && o.etat === 'actif') { if (J[0] === 'tw') tourellesWab(o, J[2]); else if (J[0] === 'tc') enVisuel(() => tirerCawotte(o, J[2], { vitesse: J[3], R: J[4], toucher: J[5], pct: 0 }, combat)); else if (J[0] === 'ta') enVisuel(() => tirAutoVisuel(o, J[2], J[3])); }
  } catch (e) { /* rien */ } });
  (P.fx || []).forEach(([n, s]) => { const f = window[n]; if (typeof f !== 'function') return; try { enVisuel(() => f.apply(null, deserV(s))); } catch (e) { /* rien */ } }); }
function tirVisuelReflet(mo, vers) { /* le tir de tirMonstre, sans degats : le projectile part de sa main (ou de son corps) et vole jusqu'a la cible */
  const main = mainSquelette(mo), type = mo.d.magie ? 'magie' : TIRS[mo.d.projectile] ? mo.d.projectile : 'fleche', T0 = TIRS[type];
  const de = main || new T.Vector3(mo.x, mo.m.position.y + Math.max(1.0, (mo.haut || 1.6) * 0.6), mo.z), fl = projectileMonstre(type, mo); scene.add(fl); fl.position.copy(de); fl.lookAt(vers);
  if (T0.long) decocher(de, vers); else pouf(de.x, de.y - 0.3, de.z, 0.7, type === 'feu' ? '#ff9a2e' : '#d8c6a0');
  const dist = de.distanceTo(vers), duree = Math.min(0.9, Math.max(0.3, dist / T0.v)), H = T0.arc + dist * T0.parD, avant = new T.Vector3(), c0 = combat; let t = 0;
  effets.push((dt2) => { t += dt2 / duree; const k = Math.min(1, t); avant.copy(fl.position); fl.position.lerpVectors(de, vers, k); fl.position.y += Math.sin(k * Math.PI) * H;
    if (T0.long) { if (fl.position.distanceToSquared(avant) > 1e-6) fl.lookAt(fl.position.clone().multiplyScalar(2).sub(avant)); } else { fl.rotation.x += dt2 * 9; fl.rotation.y += dt2 * 6; }
    try { traineeTir(type, fl.position, mo); } catch (e) { /* rien */ }
    if (t >= 1 || combat !== c0) { jeter(fl); if (combat === c0) { try { impactTir(type, vers, mo, false); } catch (e) { /* rien */ } } return true; } return false; });
}
{ const re0 = recevoirEtat; recevoirEtat = function (P) { const r = re0.apply(this, arguments); try { if (inviteMulti() && P) rejouerVisuels(P); } catch (e) { /* rien */ } return r; }; }
/* L'EQUIPE DANS L'HISTORIQUE DES DEGATS (01/12/2026, « y'a un petit souci avec l'historique des degats », Mathieu : chez le chef, « Tes degats » comptait aussi les coups de
   ses allies, et ils se melangeaient a ses sorts dans le detail). Les coups d'un allie vont dans un tableau a part, « Degats de l'equipe » (toi, puis chacun) ; chez un invite,
   le meme tableau, rempli par les degats que le chef envoie (le chef et les autres invites) */
function noterEquipe(nom, n) { const c = combat; if (!c || !(n > 0)) return; const H = c.histo || (c.histo = { infl: {}, recu: {} }), E = H.equipe || (H.equipe = {});
  const h = E[nom] || (E[nom] = { n: 0, coups: 0, max: 0 }); h.n += n; h.coups++; if (n > h.max) h.max = n; }
{ const nd0 = noterDegats; noterDegats = function (src, n) { if (MULTI_C.allie) return noterEquipe(MULTI_C.allie, n); return nd0.apply(this, arguments); }; }
{ const reE = recevoirEtat; recevoirEtat = function (P) { const r = reE.apply(this, arguments);
    try { if (inviteMulti() && P && Array.isArray(P.d)) P.d.forEach(([, n, a]) => { if (a && a !== MULTI.moi && n > 0) noterEquipe((MULTI.presents[a] || {}).pseudo || 'Allié', n); }); } catch (e) { /* rien */ }
    return r; }; }
/* CE QU'UN INVITE FAIT AUX MONSTRES (01/12/2026, « verifie que les invocations tapent ou pas les monstres et que le tronknyde prend les dps etc », Mathieu). Chez un invite,
   les monstres sont des reflets : ses coups partaient au chef, mais rien d'autre. Verifie au banc et corrige :
   - SES INVOCATIONS : le Bouftou, le Dragonnet et le Tronknyde tapaient deja (leurs coups partent au chef comme les siens) ; mais le TRONKNYDE de la Bouture et la CAWOTTE
     GEANTE d'un invite n'attiraient aucun monstre (leurs monstres sont ceux du chef, qui ne les connaissait pas). L'invite envoie maintenant ou ils sont et leur vie ; le chef en
     garde une copie : ses monstres y vont et les frappent comme les siens, les coups repartent chez l'invite (la Cawotte renvoie 1,35 fois le coup, compte a son nom) ;
   - SES EFFETS SUR LA DUREE : la Brulure, le Venin (il ne naissait meme pas : il nait dans la partie du coup que l'invite court-circuite) et la Fumee ne s'ecoulaient pas
     sur un reflet. Ils s'ecoulent chez lui, chaque tick part au chef comme un coup, a son nom ;
   - SES CONTROLES : la Fleche maudite (+25 % de degats), le ralentissement du Gel, la Tempete de feuilles, les monstres immobilises (Etreinte, charges) restaient sur le reflet :
     ils partent au chef, qui les pose sur le vrai monstre ; un monstre bouscule ou tire par son sort est deplace pareil chez le chef */
MULTI_C.stM = []; MULTI_C.mvM = []; MULTI_C.tl = []; MULTI_C.leurres = {}; MULTI_C.lrEnvoye = false;
const CHAMPS_ALLIE = ['lent', 'maudit', 'ventT', 'bloqueT'];
/* -- chez l'invite -- */
deplacerMonstreMulti = function (o, X, Z, d) { if (inviteMulti() && o && o.refletM && MULTI_C.mvM.length < 40) { MULTI_C.mvM.push([o.refletM, r2(X), r2(Z), d]); o.__libre = performance.now() + d * 1000 + 350; } };
function leurresLocaux() { const c = combat, bo = c && c.bouture, ca = c && c.cawotteG;
  return { b: bo && bo.m && bo.pv > 0 ? [r2(bo.x), r2(bo.z), Math.round(bo.pv), Math.round(bo.pvMax)] : 0, c: ca && ca.m && ca.pv > 0 ? [r2(ca.x), r2(ca.z), Math.round(ca.pv), Math.round(ca.pvMax), r2(ca.mult || 1)] : 0 }; }
const alliePret = () => { if (MULTI_C.stM.length || MULTI_C.mvM.length) return true; const L = leurresLocaux(); return !!(L.b || L.c || MULTI_C.lrEnvoye); };
function ajouterAllie(C) { if (MULTI_C.stM.length) C.st = MULTI_C.stM.splice(0, 60); if (MULTI_C.mvM.length) C.mv = MULTI_C.mvM.splice(0, 40);
  const L = leurresLocaux(); if (L.b || L.c) { C.lr = L; MULTI_C.lrEnvoye = true; } else if (MULTI_C.lrEnvoye) { C.lr = L; MULTI_C.lrEnvoye = false; } }
/* le venin de l'invite sur un reflet (il nait dans blesser, apres l'endroit ou le coup de l'invite part au chef) */
{ const blV = blesser; blesser = function (mo, n, gros, src) {
    try { if (inviteMulti() && mo && mo.refletM && mo.etat === 'actif' && src == null && n > 0) { if (combat.venin == null) combat.venin = (caracs().venin || 0) / 100;
      if (combat.venin > 0) { const V = mo.venin || (mo.venin = { L: [], tic: 0 }); V.L.push([n * combat.venin / 3, 3]); if (V.L.length > 80) V.L.shift(); } } } catch (e) { /* rien */ }
    return blV.apply(this, arguments); }; }
function dotsReflet(mo, dt) { if (mo.etat !== 'actif') return; /* (le meme code que majMonstre, 21-combat.js, pour un reflet) */
  if (mo.venin) { const V = mo.venin; V.tic += dt; if (V.tic >= 0.5) { const p = V.tic; V.tic = 0; let d = 0; V.L.forEach((x) => { d += x[0] * Math.min(p, x[1]); x[1] -= p; }); V.L = V.L.filter((x) => x[1] > 0.001); if (d > 0) blesser(mo, Math.max(1, Math.round(d)), false, 'venin'); } if (mo.venin && !mo.venin.L.length) mo.venin = null; }
  if (mo.fumee && mo.etat === 'actif') { const F = mo.fumee; F.t -= dt; F.tic += dt; if (F.tic >= 1 && F.t > -0.05) { F.tic = 0; blesser(mo, Math.round(Math.max(FUMEE_LEG.min, Math.min(mo.pvMax * FUMEE_LEG.part, FUMEE_LEG.max)) * (F.m || 1)), false, 'fumee'); } if (F.t <= 0) mo.fumee = null; }
  if (mo.brule > 0 && mo.etat === 'actif') { mo.brule -= dt; mo.bruleT = (mo.bruleT || 0) + dt; if (mo.bruleT >= 0.5) { mo.bruleT = 0; const p0 = SRC_DEG; SRC_DEG = 'Brûlure'; try { blesser(mo, mo.bruleDeg); } finally { SRC_DEG = p0; } }
    if (mo.m) { if (!mo.flamme) { mo.flamme = (typeof edFlammeTete === 'function' && edFlammeTete()) || new T.Mesh(new T.ConeGeometry(0.18, 0.5, 6), new T.MeshBasicMaterial({ color: '#ff7a1e', transparent: true, opacity: 0.85 })); mo.m.add(mo.flamme); }
      mo.flamme.visible = true; mo.flamme.position.set(0, (mo.haut || 1.5) - 0.1, 0); mo.flamme.scale.set(1, 0.8 + Math.abs(Math.sin(performance.now() / 1000 * 14)) * 0.5, 1); } }
  else if (mo.flamme) mo.flamme.visible = false; }
{ const mr0 = majReflet; majReflet = function (mo, dt) { const S = mo.__sn || (mo.__sn = {});
    try { CHAMPS_ALLIE.forEach((f) => { const v = mo[f] || 0; if (v > (S[f] || 0) + 0.01 && MULTI_C.stM.length < 60) MULTI_C.stM.push(f === 'maudit' ? [mo.refletM, f, r2(v), r2(mo.mauditM || 1)] : f === 'ventT' ? [mo.refletM, f, r2(v), r2(mo.ventM || 1)] : f === 'orT' ? [mo.refletM, f, r2(v), r2(mo.orV || 1)] : [mo.refletM, f, r2(v)]); }); } catch (e) { /* rien */ }
    const L = mo.__libre > performance.now() ? { x: mo.x, z: mo.z } : null, r = mr0.apply(this, arguments);
    if (L && mo.m) { mo.x = L.x; mo.z = L.z; mo.m.position.x = L.x; mo.m.position.z = L.z; } /* (bouscule ou tire par son sort : il garde sa place le temps que le chef fasse pareil) */
    try { dotsReflet(mo, dt); } catch (e) { /* rien */ }
    CHAMPS_ALLIE.forEach((f) => { if (mo[f] > 0) mo[f] = Math.max(0, mo[f] - dt); S[f] = mo[f] || 0; }); /* (apres majSquelette : un cri du monstre qui le bloque n'est pas renvoye) */
    return r; }; }
/* -- chez le chef -- */
function commeAllie(id, f) { const nom = (MULTI.presents[id] || {}).pseudo || 'Allié', s0 = SRC_DEG, st = combat && combat.st, i0 = st ? st.inflige : 0, m0 = st ? st.max : 0;
  SRC_DEG = 'Allié : ' + nom; MULTI_C.auteur = id; MULTI_C.allie = nom; try { return f(); } finally { SRC_DEG = s0; MULTI_C.auteur = null; MULTI_C.allie = null; if (st) { st.inflige = i0; st.max = m0; } } }
function deplacerParAllie(mo, X, Z, d) { if (mo.ancre) return; const x0 = mo.x, z0 = mo.z, c0 = combat; let t = 0;
  effets.push((dt) => { t += dt / (d || 0.2); if (combat !== c0 || mo.etat !== 'actif') return true; const k = Math.min(1, t), e = 1 - (1 - k) * (1 - k); mo.x = x0 + (X - x0) * e; mo.z = z0 + (Z - z0) * e; return k >= 1; }); }
function appliquerAllie(P) { const now = performance.now();
  (P.st || []).forEach(([u, f, v, M]) => { const mo = monstreUid(u); if (!mo || mo.etat !== 'actif' || !(v > 0)) return;
    if (f === 'maudit') { if (typeof maudire === 'function') maudire(mo, M || 1); mo.maudit = Math.max(mo.maudit || 0, v); }
    else if (f === 'ventT') { mo.ventT = Math.max(mo.ventT || 0, v); mo.ventM = Math.max(mo.ventM || 0, M || 1); }
    else if (f === 'lent' || f === 'bloqueT') mo[f] = Math.max(mo[f] || 0, v); });
  (P.mv || []).forEach(([u, X, Z, d]) => { const mo = monstreUid(u); if (mo && mo.etat === 'actif') deplacerParAllie(mo, X, Z, d); });
  if (P.lr) { const A = MULTI_C.leurres[P.i] || (MULTI_C.leurres[P.i] = {}), B = P.lr.b, C = P.lr.c; A.t = now;
    if (B) { const o = A.b || (A.b = { proxy: P.i, m: true, eclat: 0 }); o.x = B[0]; o.z = B[1]; o.pv = B[2]; o.pvMax = B[3]; } else A.b = null;
    if (C) { const o = A.c || (A.c = { proxy: P.i, m: true, attires: new Set(), tenus: {}, eclat: 0 }); o.x = C[0]; o.z = C[1]; o.pv = C[2]; o.pvMax = C[3]; o.mult = C[4]; } else A.c = null; } }
{ const rc0 = recevoirCoups; recevoirCoups = function (P) { const r = rc0.apply(this, arguments); try { if (chefMulti() && P) appliquerAllie(P); } catch (e) { /* rien */ } return r; }; }
const leurresAllies = (k) => { const L = [], now = performance.now(); Object.keys(MULTI_C.leurres).forEach((id) => { const A = MULTI_C.leurres[id]; if (now - (A.t || 0) > 1500) { delete MULTI_C.leurres[id]; return; } const o = A[k]; if (o && o.pv > 0) L.push(o); }); return L; };
/* qui attire chaque Cawotte geante d'un invite : les 4 monstres les plus proches dans son anneau, un boss 3 s au plus (comme majCawotteGeante) */
setInterval(() => { try { if (!chefMulti()) return; const C = CAWOTTE_GEANTE, chef = (o) => o.d.boss || o.d.demi;
  leurresAllies('c').forEach((ca) => { const dist = (o) => Math.hypot(o.x - ca.x, o.z - ca.z);
    const L = combat.monstres.filter((o) => o.etat === 'actif' && dist(o) < C.rayon && !(chef(o) && (ca.tenus[o.id] || 0) >= C.bossMax * (ca.mult || 1))).sort((a, b) => dist(a) - dist(b)).slice(0, C.max);
    ca.attires = new Set(L.map((o) => o.id)); L.forEach((o) => { if (chef(o)) ca.tenus[o.id] = (ca.tenus[o.id] || 0) + 0.1; }); }); } catch (e) { /* rien */ } }, 100);
function boutureVue(mo, own) { const L = leurresAllies('b'); if (!L.length) return own; if (own && own.m && own.pv > 0) L.push(own);
  let best = own, dm = RAYON_BOUTURE; L.forEach((b) => { const d = Math.hypot(b.x - mo.x, b.z - mo.z); if (d < dm) { dm = d; best = b; } }); return best; }
function cawotteVue(mo, own) { if (own && own.attires && own.attires.has(mo.id)) return own; const p = leurresAllies('c').find((ca) => ca.attires && ca.attires.has(mo.id)); return p || own; }
{ const mmL = majMonstre; majMonstre = function (mo) {
    if (!chefMulti() || !mo || mo.etat !== 'actif' || !Object.keys(MULTI_C.leurres).length) return mmL.apply(this, arguments);
    const c = combat, bo0 = c.bouture, ca0 = c.cawotteG, bo = boutureVue(mo, bo0), ca = cawotteVue(mo, ca0), x0 = MULTI_C.lrCtx; c.bouture = bo; c.cawotteG = ca;
    MULTI_C.lrCtx = (bo && bo.proxy) || (ca && ca.proxy) ? { bo, ca } : null;
    try { return mmL.apply(this, arguments); } finally { MULTI_C.lrCtx = x0; if (combat === c) { if (c.bouture === bo) c.bouture = bo0; if (c.cawotteG === ca) c.cawotteG = ca0; } } }; }
/* le coup part souvent plus tard (au bout du geste) et verifie que le Tronknyde vise est toujours celui du combat : le leurre de l'invite le reste pour ce coup-la */
function avecLeurres(X, f) { return function (...a) { const c = combat; if (!c) return f.apply(this, a); const b0 = c.bouture, k0 = c.cawotteG; c.bouture = X.bo; c.cawotteG = X.ca;
  try { return f.apply(this, a); } finally { if (combat === c) { if (c.bouture === X.bo) c.bouture = b0; if (c.cawotteG === X.ca) c.cawotteG = k0; } } }; }
{ const epL = effets.push; effets.push = function (...fs) { const X = MULTI_C.lrCtx; return epL.apply(this, X ? fs.map((f) => (typeof f === 'function' ? avecLeurres(X, f) : f)) : fs); }; }
{ const stL = window.setTimeout; window.setTimeout = function (f, ...r) { const X = MULTI_C.lrCtx; return stL.call(window, X && typeof f === 'function' ? avecLeurres(X, f) : f, ...r); }; }
{ const bb0 = blesserBouture; blesserBouture = function (bo, dg) { if (bo && bo.proxy) { if (bo.pv > 0 && dg > 0) { bo.pv -= Math.max(1, Math.round(dg * 0.5)); MULTI_C.tl.push([bo.proxy, 'b', Math.round(dg)]); } return; } return bb0.apply(this, arguments); }; }
{ const bc0 = blesserCawotteGeante; blesserCawotteGeante = function (ca, dg, mo) {
    if (ca && ca.proxy) { if (!(ca.pv > 0)) return; const n = Math.max(1, Math.round(dg)); ca.pv -= n; MULTI_C.tl.push([ca.proxy, 'c', n]);
      if (mo && mo.etat === 'actif') { commeAllie(ca.proxy, () => blesser(mo, Math.round(n * CAWOTTE_GEANTE.renvoi * (ca.mult || 1)))); try { etoileImpact(new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1) * 0.5, mo.z), 0.7, '#f08a24'); } catch (e) { /* rien */ } } return; }
    return bc0.apply(this, arguments); }; }
/* -- chez l'invite : les coups recus par son Tronknyde et sa Cawotte -- */
{ const reL = recevoirEtat; recevoirEtat = function (P) { const r = reL.apply(this, arguments);
    try { if (inviteMulti() && P && Array.isArray(P.tl)) P.tl.forEach(([to, k, n]) => { if (to !== MULTI.moi || !(n > 0)) return; const c = combat; if (k === 'b' && c.bouture) blesserBouture(c.bouture, n); else if (k === 'c' && c.cawotteG) blesserCawotteGeante(c.cawotteG, n, null); }); } catch (e) { /* rien */ }
    return r; }; }
