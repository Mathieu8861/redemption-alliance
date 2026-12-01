'use strict';
/* LE LABO : RELEVER UN ALLIE, POTIONS A RAMASSER, BOUTON DES POTIONS EN BAS (28/11/2026, Mathieu : « quand on meurt, il faudrait qu'un de nos allies puisse nous
   reanimer, en restant 3 secondes sur nous, avec une petite barre de chargement, ca nous ramene a la vie avec 30 % ; il faudrait qu'on puisse loot des potions de
   vie qu'on peut utiliser sur l'ile, 3 c'est trop leger ; et les potions tout en haut a cote du bouton Fuir, il faudrait les mettre plus vers le bas, la ou on a nos
   potions habituellement »). Chiffres de depart, a valider par Mathieu : RELEVER et POTIONS_BUTIN.
   1. RELEVER (labo a plusieurs) : un allie debout qui reste a moins de RELEVER.rayon d'un joueur a terre pendant RELEVER.duree le releve, a RELEVER.vie de sa vie, la
      ou il est tombe (2 s d'invincibilite) ; une barre de chargement au-dessus de lui, chez les deux ; s'eloigner remet la barre a zero. Le joueur a terre fait foi
      (c'est son jeu qui le releve et le dit aux autres) ; le releve tout seul au bout de 10 s (au debut de la salle, a 50 %) reste en place pour l'instant.
   2. LES POTIONS DE SOIN DU LABO (POTIONS_LABO, 29u) : on en ramasse : une chance sur chaque mutant abattu, deux sur un chef de camp, une dans chaque petit coffre de
      l'ile ; au plus POTIONS_BUTIN.max. A plusieurs, une potion trouvee sur un monstre l'est pour tout le groupe (les monstres tournent chez le chef) ; le petit coffre
      s'ouvre deja chez tous (29zt).
   3. LE BOUTON : dans l'encadre de ta vie, en bas a gauche (une fiole et son nombre), au lieu d'en haut a cote de « Fuir ». Touche H inchangee.
   4. MANGER ET BOIRE AVANT LE DEPART A PLUSIEURS : voir plus bas. */
const RELEVER = { rayon: 1.6, duree: 3, vie: 0.3, auto: 15, autoVie: 0.3 }; /* (auto, autoVie : le releve tout seul, 15 s a 30 %, « on coupe la poire en deux », Mathieu au formulaire, 28/11/2026 ; 10 s a 50 % avant) */
const POTIONS_BUTIN = { mutant: 0.04, chef: 1, coffre: 1, max: 6 }; /* (« moins genereux », Mathieu au formulaire, 28/11/2026 : 6 %, 2 par chef et 8 au plus avant) */

/* ---------- 2. LES POTIONS A RAMASSER ---------- */
function gagnerPotionsLabo(n, ou, partage) {
  const E = donjonEtat; if (!E || !n) return 0; const avant = potionsLabo(), apres = Math.min(POTIONS_BUTIN.max, avant + n), g = apres - avant; if (g <= 0) return 0;
  E.potions = apres; try { if (ou && typeof chiffre === 'function') chiffre('+' + g + ' 🧪', new T.Vector3(ou.x, ou.y, ou.z), 'soin'); } catch (e) { /* rien */ }
  toast('🧪 ' + (g > 1 ? g + ' potions de soin' : 'Une potion de soin') + (partage ? ' pour le groupe' : '') + ' ! Tu en as ' + apres + '.', 'or'); majBoutonPotionLabo(); return g;
}
function partagerPotions(n) { try { if (MULTI.role && MULTI.canal) MULTI.canal.send({ type: 'broadcast', event: 'potion', payload: { n, j: MULTI.moi } }).catch(() => {}); } catch (e) { /* rien */ } }
{ const butinPot = butin; butin = function (mo) {
    const r = butinPot.apply(this, arguments);
    try { const c = combat; if (c && c.genre === 'donjon' && donjonEtat && mo && !mo.refletM) { const n = mo.chef ? POTIONS_BUTIN.chef : !mo.specimen && Math.random() < POTIONS_BUTIN.mutant ? 1 : 0;
        if (n) gagnerPotionsLabo(n, { x: mo.x, y: (mo.m ? mo.m.position.y : 0) + (mo.haut || 2) + 1.1, z: mo.z }, false); /* (chacun sa chance depuis le 28/11/2026 au soir : chaque monstre tue par le groupe est rejoue chez chacun, section 12) */ } } catch (e) { /* rien */ }
    return r; }; }
{ const ocPot = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) { const neuf = !!C && !C.ouvert, r = ocPot.apply(this, arguments);
    try { if (neuf && C.ouvert && POTIONS_BUTIN.coffre) gagnerPotionsLabo(POTIONS_BUTIN.coffre, { x: DONJON.x + C.x, y: hTerrainLabo(C.x, C.z) + 2.3, z: DONJON.z + C.z }, false); } catch (e) { /* rien */ }
    return r; }; }
function recevoirPotion(P) { if (!P || P.j === MULTI.moi || !MULTI.role || typeof lieu === 'undefined' || lieu !== 'donjon') return; const p = paysanMesh.position; gagnerPotionsLabo(P.n || 1, { x: p.x, y: p.y + 2.4, z: p.z }, true); }

/* ---------- 3. LE BOUTON, EN BAS DANS L'ENCADRE DE LA VIE ---------- */
majBoutonPotionLabo = function () {
  let b = document.getElementById('b-potion-labo'); const ici = !!(combat && combat.genre === 'donjon' && donjonEtat && !combat.fin);
  if (!ici) { if (b) b.hidden = true; return; }
  if (b && !b.classList.contains('pot-labo')) { b.remove(); b = null; } /* (l'ancien, en haut) */ /* (29/11/2026, « le visuel de la potion c'est une potion bleue, j'aimerais une potion orange avec un bouchon de fanes de carotte », Mathieu : assets/icones/pot-labo.png, le grand pot recolore, ses fanes dessinees) */
  if (!b) { const cadre = document.querySelector('#combat .combat-perso'); if (!cadre) return;
    cadre.insertAdjacentHTML('beforeend', '<button class="b-pots pot-labo" id="b-potion-labo" data-info="Potion de soin du labo : +' + Math.round(POTIONS_LABO.soin * 100) + ' % de vie (touche H). On en trouve sur les mutants et dans les coffres de l\'île."><img src="assets/icones/pot-labo.png?v=' + VERSION_MODELES + '" alt=""><b></b><em></em></button>');
    b = document.getElementById('b-potion-labo'); b.addEventListener('click', (e) => { e.stopPropagation(); boirePotionLabo(); }); }
  const E = donjonEtat, n = potionsLabo(), reste = E ? Math.ceil(POTIONS_LABO.recharge - (E.t - (E.potionT == null ? -1e9 : E.potionT))) : 0;
  b.hidden = false; b.classList.toggle('vide', n <= 0); b.classList.toggle('attend', reste > 0); b.querySelector('b').textContent = n; b.querySelector('em').textContent = reste > 0 ? reste : '';
};
setInterval(() => { try { if (combat && combat.genre === 'donjon') majBoutonPotionLabo(); } catch (e) { /* rien */ } }, 500); /* (le compte a rebours de la recharge) */
{ const st = document.createElement('style'); st.textContent = '.combat-perso .pot-labo{position:relative;align-self:stretch;width:46px;min-height:46px;margin-left:2px;pointer-events:auto;cursor:pointer}.combat-perso .pot-labo img{width:32px;height:32px;object-fit:contain}'
  + '.combat-perso .pot-labo b{position:absolute;right:-7px;top:-8px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#3fd14a;color:#10220c;border:2px solid var(--bord);font:400 .78rem/16px var(--f-titre);text-align:center}'
  + '.combat-perso .pot-labo em{position:absolute;inset:0;display:grid;place-items:center;font:400 1.1rem var(--f-titre);color:#fff;text-shadow:0 2px 0 #000;font-style:normal;pointer-events:none}'
  + '.combat-perso .pot-labo.attend img,.combat-perso .pot-labo.vide img{filter:grayscale(1) brightness(.7)}.combat-perso .pot-labo.vide b{background:#8a8a8a;color:#fff}'
  + '@media (max-width: 720px){.combat-perso .pot-labo{width:38px;min-height:38px}.combat-perso .pot-labo img{width:26px;height:26px}}'; document.head.appendChild(st); }

/* ---------- 1. RELEVER UN ALLIE (labo a plusieurs) ---------- */
const BARRES_REL = new Map(); /* (id du joueur a terre -> la barre au-dessus de lui) */
function barreRelever(id, pos, k) {
  let el = BARRES_REL.get(id); if (k == null) { if (el) { el.remove(); BARRES_REL.delete(id); } return; }
  if (!el) { el = document.createElement('div'); el.className = 'barre-relever'; el.innerHTML = '<small>Relève…</small><i></i>'; document.body.appendChild(el); BARRES_REL.set(id, el); }
  const v = new T.Vector3(pos.x, pos.y + 2.2, pos.z).project(camera); el.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px';
  el.hidden = v.z > 1; el.querySelector('i').style.width = Math.round(Math.min(1, k) * 100) + '%';
}
{ const st = document.createElement('style'); st.textContent = '.barre-relever{position:fixed;z-index:4;transform:translate(-50%,-100%);width:92px;padding:3px 5px 5px;background:rgba(20,16,12,.82);border:2px solid var(--bord);border-radius:9px;pointer-events:none;text-align:center}'
  + '.barre-relever small{display:block;font:700 .68rem var(--f-texte);color:#ffe7a6;margin-bottom:2px}.barre-relever i{display:block;height:8px;border-radius:99px;background:linear-gradient(90deg,#3fd14a,#b6ff7a);box-shadow:0 0 6px #7dff5a}'; document.head.appendChild(st); }
const posJoueurM = (id) => (id === MULTI.moi ? paysanMesh.position : (MULTI.avatars.get(id) || {}).W ? MULTI.avatars.get(id).W.position : null);
const REL = { t: {}, prec: 0, par: {} }; /* (t : le temps de relevage en cours par joueur a terre ; par : qui le releve) */
function tickRelever(dt) {
  if (!multiCombat()) { BARRES_REL.forEach((el, id) => barreRelever(id)); REL.t = {}; return; }
  const terre = Object.keys(MULTI_C.terre).filter((id) => MULTI_C.terre[id]);
  BARRES_REL.forEach((el, id) => { if (!terre.includes(id)) barreRelever(id); });
  terre.forEach((id) => { const P = posJoueurM(id); if (!P) { REL.t[id] = 0; barreRelever(id); return; }
    const pres = [MULTI.moi].concat([...MULTI.avatars.keys()]).filter((j) => j !== id && !MULTI_C.terre[j] && (j === MULTI.moi || (MULTI.presents[j] && MULTI.presents[j].etat === 'donjon'))).find((j) => { const Q = posJoueurM(j); return Q && Math.hypot(Q.x - P.x, Q.z - P.z) < RELEVER.rayon; });
    if (!pres) { REL.t[id] = 0; barreRelever(id); return; }
    REL.t[id] = (REL.t[id] || 0) + dt; REL.par[id] = pres; barreRelever(id, P, REL.t[id] / RELEVER.duree);
    if (id === MULTI.moi && REL.t[id] >= RELEVER.duree) releverMoi(pres); });
}
function releverMoi(par) {
  const c = combat; if (!c || !MULTI_C.terre[MULTI.moi]) return; REL.t[MULTI.moi] = 0; barreRelever(MULTI.moi);
  paysanMesh.rotation.z = 0; MULTI_C.terre[MULTI.moi] = false; c.pv = Math.max(1, Math.round(c.pvMax * RELEVER.vie)); invincibleMulti(c, 2); majCombatHud();
  evtMulti({ k: 'debout', id: MULTI.moi, par }); const nom = echapper(((MULTI.presents[par] || {}).pseudo) || 'Un allié');
  toast(nom + ' t\'a relevé ! (' + Math.round(RELEVER.vie * 100) + ' % de ta vie)', 'or');
  try { const p = paysanMesh.position; emettre(FX_LUM, 24, { x: p.x, y: p.y + 0.4, z: p.z, r: 0.6, v: [0, 2.4, 0], dv: 0.6, vie: [0.5, 1.0], taille: [0.22, 0.04], c: ['#ffffff', '#b6ff7a', '#3fd14a'], a: 0.95, frein: 0.4 }); son('quete'); } catch (e) { /* rien */ }
}
/* a terre : la boucle d'avant (releve tout seul au bout de 10 s), qui s'arrete aussi si un allie l'a releve avant */
const RELEVER_SEUL = { max: 1 }; /* (se relever seul : une fois par partie du labo, 29/11/2026, Mathieu) */
aTerreMulti = function () {
  const c = combat; if (!c || MULTI_C.terre[MULTI.moi]) return; MULTI_C.terre[MULTI.moi] = true; c.pv = 1; c.invincible = RELEVER.auto + 1; chemin = []; arrivee = null; REL.t[MULTI.moi] = 0;
  const E0 = donjonEtat, seulOk = !(E0 && (E0.releveSeul || 0) >= RELEVER_SEUL.max); /* (29/11/2026 : se relever seul, une fois par partie du labo) */
  evtMulti({ k: 'terre', id: MULTI.moi }); toast(seulOk ? 'À terre ! Un allié peut te relever en restant 3 s près de toi, sinon tu te relèves seul dans ' + RELEVER.auto + ' s s\'il en reste un debout (une seule fois par partie).' : 'À terre ! Tu t\'es déjà relevé seul pendant cette partie : seul un allié peut te relever, en restant 3 s près de toi.', 'alerte');
  paysanMesh.rotation.z = Math.PI / 2.2; const c0 = combat; let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { paysanMesh.rotation.z = 0; return true; } if (!MULTI_C.terre[MULTI.moi]) return true; /* (releve par un allie) */
    chemin = []; arrivee = null; c0.cdAttaque = Math.max(c0.cdAttaque || 0, 0.3); c0.colle = Math.max(c0.colle || 0, 0.25); paysanMesh.rotation.z = Math.PI / 2.2; /* (29/11/2026, Mathieu en test avec Mada : « quand je suis mort je peux bouger, je dois rester au sol » : colle bloque la marche, au clavier comme a la manette, et il reste couche) */
    if (t < RELEVER.auto || !seulOk) return false; const debout = joueursDeboutTous().length > 0; if (!debout) { if (t > RELEVER.auto + 30) { paysanMesh.rotation.z = 0; return true; } return false; }
    if (E0) E0.releveSeul = (E0.releveSeul || 0) + 1;
    paysanMesh.rotation.z = 0; MULTI_C.terre[MULTI.moi] = false; c0.pv = Math.round(c0.pvMax * RELEVER.autoVie); invincibleMulti(c0, 2); majCombatHud(); barreRelever(MULTI.moi);
    try { const E = donjonEtat, P = E && E.perso; if (P && P.mode === 'salle' && P.i != null) { const S = SALLES_LABO[P.i], re = S.R - 3.4; placerPersoDonjon(DONJON.x + S.x + Math.cos(ENTREE_SALLE) * re, Y_SALLE, DONJON.z + S.z + Math.sin(ENTREE_SALLE) * re); } } catch (e) { /* rien */ }
    evtMulti({ k: 'debout', id: MULTI.moi }); toast('Debout ! Retour au combat.', 'or'); return true; });
  if (chefMulti()) verifierDefaite();
};
/* chez celui qui releve : un merci quand l'allie se releve grace a lui */
{ const reR = recevoirEvt; recevoirEvt = function (P) { const r = reR.apply(this, arguments); try { if (P && P.k === 'debout' && P.par === MULTI.moi && P.id && !REL.dit) { REL.dit = true; setTimeout(() => { REL.dit = false; }, 2000); toast('Tu as relevé ' + echapper(((MULTI.presents[P.id] || {}).pseudo) || 'ton allié') + ' !', 'or'); } } catch (e) { /* rien */ } return r; }; }
{ let tPrec = 0; const f = (t) => { const dt = tPrec ? Math.min(0.1, (t - tPrec) / 1000) : 0; tPrec = t; try { tickRelever(dt); } catch (e) { /* rien */ } requestAnimationFrame(f); }; requestAnimationFrame(f); }
{ const bR = brancherCombatMulti; brancherCombatMulti = function (ch) { bR.apply(this, arguments); ch.on('broadcast', { event: 'potion' }, ({ payload }) => { try { recevoirPotion(payload); } catch (e) { /* rien */ } }); }; }

/* ---------- 4. MANGER ET BOIRE AVANT LE DEPART A PLUSIEURS (28/11/2026, Mathieu : « nos boosts consommables, potion, gelee, cawotte, on peut les utiliser avant ?
   au moment ou on lance, avant d'arriver ; une fenetre pour utiliser tes consommables une fois, apres tu peux plus ») : le labo seul avait deja sa fenetre
   « Avant la bataille » (ouvrirPrepaLabo, 29c), le depart du groupe la sautait. Quand le chef lance, chacun voit cette fenetre (manger, boire, la defense)
   avec PREPA_GROUPE.s secondes et « Je suis pret » ; le groupe part quand tout le monde est pret, ou au bout du temps. Ce qui est pris vaut pour la partie
   (potsDeVague et appliquerRepas, au depart, comme en solo). Messages « prepa » et « prepa-pret » sur le canal du groupe. ---------- */
const PREPA_GROUPE = { s: 300, id: null, fin: 0, prets: {}, attendus: [], depart: false, moiPret: false, chefId: null, relance: false }; /* (29/11/2026, « il faut attendre que tout le monde ait mis pret, sinon ca ne lance pas », Mathieu : plus de depart au bout de 20 s ; s : au bout de 5 min sans tout le monde, le depart est annule) */
function ouvrirPrepaGroupe() {
  const P = PREPA_GROUPE, reste = Math.max(0, Math.ceil((P.fin - Date.now()) / 1000));
  ouvrirModale('labo-prepa-groupe', entete('Le groupe part pour le labo') + '<p class="hdv-aide">' + (P.relance ? 'On relance le labo : mange et bois tes potions avant de repartir. ' : 'Avant de monter dans la montgolfière : mange et bois tes potions. ') + 'Ce que tu prends vaut pour toute ta partie du labo. <b>Départ dès que tout le monde est prêt.</b></p><p class="hdv-aide">🔑 La tour est fermée à clé : à vous de trouver <b>la clé du labo</b> sur l\'île.</p><p class="hdv-aide">🎁 Les petits coffres et les cawottes de l\'île sont <b>mis de côté</b> pendant la partie : tu les gardes seulement si vous battez le Docteur (' + DONJON_SEMAINE.max + ' victoires par semaine). Si tu fuis ou si vous perdez, ils sont perdus.</p>' + (reussitesDonjon().n >= DONJON_SEMAINE.max ? '<p class="hdv-aide"><b>Tu as déjà tes ' + DONJON_SEMAINE.max + ' victoires cette semaine</b> : tu accompagnes ton groupe, sans coffre ni victoire de plus.</p>' : '')
    + avantBataille() + '<div class="pg-bas"><div class="pg-etat" id="prepa-g-qui">' + etatPrepaGroupe() + '</div><button class="btn ' + (P.moiPret ? 'pg-ok' : 'kamas') + ' pg-bouton" data-prepa-pret' + (P.moiPret ? ' disabled' : '') + '>' + (P.moiPret ? '✓ Tu es prêt' : 'Je suis prêt') + '</button></div>');
  majPrepaGroupe();
}
/* LA BARRE DES PRETS (29/11/2026, « ameliore l'affichage ici », Mathieu) : le compte en grand, une barre qui se remplit, et chaque joueur du groupe en pastille, vert quand il
   est pret ; « Toi » pour soi. Le bouton passe au vert une fois pret */
function etatPrepaGroupe() { const P = PREPA_GROUPE, L = P.attendus || [], n = L.filter((j) => P.prets[j]).length, tous = L.length && n === L.length;
  const nom = (j) => (j === MULTI.moi ? 'Toi' : echapper(((MULTI.presents && MULTI.presents[j]) || {}).pseudo || 'Un joueur'));
  return '<div class="pg-haut"><b>' + n + ' / ' + L.length + '</b> prêt' + (n > 1 ? 's' : '') + (tous ? ' · départ !' : ' · on attend ' + (L.length - n) + ' joueur' + (L.length - n > 1 ? 's' : '')) + '</div>'
    + '<div class="pg-barre"><i style="width:' + (L.length ? Math.round(100 * n / L.length) : 0) + '%"></i></div>'
    + '<div class="pg-liste">' + L.map((j) => '<span class="pg-j' + (P.prets[j] ? ' ok' : '') + '"><i>' + (P.prets[j] ? '✓' : '…') + '</i>' + nom(j) + '</span>').join('') + '</div>'; }
function majPrepaGroupe() { const P = PREPA_GROUPE; const q = document.getElementById('prepa-g-qui'); if (q && P.attendus.length) q.innerHTML = etatPrepaGroupe(); }
{ const st = document.createElement('style'); st.textContent = '.pg-bas{display:flex;align-items:center;gap:12px;margin-top:12px;padding:10px 12px;background:#26272b;border:2px solid #43464e;border-radius:14px}'
  + '.pg-etat{flex:1;min-width:0}.pg-haut{font:800 .8rem var(--f-texte);color:#c9ccd2}.pg-haut b{font:400 1.15rem var(--f-titre);color:#fff;margin-right:2px}'
  + '.pg-barre{height:7px;border-radius:99px;background:#3a3c42;overflow:hidden;margin:5px 0 6px}.pg-barre i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#5aa02c,#92db80);transition:width .3s}'
  + '.pg-liste{display:flex;flex-wrap:wrap;gap:5px}.pg-j{display:inline-flex;align-items:center;gap:5px;padding:2px 9px 2px 4px;border-radius:99px;background:#313338;border:2px solid #43464e;font:800 .72rem var(--f-texte);color:#a9adb5}'
  + '.pg-j i{display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#43464e;color:#fff;font:900 .66rem var(--f-texte);font-style:normal}'
  + '.pg-j.ok{background:#22301c;border-color:#5aa02c;color:#b8f0a0}.pg-j.ok i{background:#5aa02c}'
  + '.pg-bouton{flex:none;padding:10px 18px;font-size:.95rem}.pg-bas .btn.pg-bouton.pg-ok,.pg-bas .btn.pg-bouton.pg-ok:disabled{background:#3f7a25 !important;color:#fff !important;opacity:1 !important;filter:none !important;cursor:default}'
  + '@media (max-width:520px){.pg-bas{flex-direction:column;align-items:stretch}.pg-bouton{width:100%}}'; document.head.appendChild(st); }
{ const rafPG = rafraichirAvantCombat; rafraichirAvantCombat = function () { if (modaleOuverte === 'labo-prepa-groupe') { ouvrirPrepaGroupe(); return; } return rafPG.apply(this, arguments); }; }
function envoyerPrepa(event, payload) { try { if (MULTI.canal) MULTI.canal.send({ type: 'broadcast', event, payload }).catch(() => {}); } catch (e) { /* rien */ } }
function direPret() { const P = PREPA_GROUPE; if (!P.id || P.moiPret) return; P.moiPret = true; P.prets[MULTI.moi] = true; envoyerPrepa('prepa-pret', { id: P.id, j: MULTI.moi });
  if (modaleOuverte === 'labo-prepa-groupe') ouvrirPrepaGroupe(); verifierPrepa(); }
function verifierPrepa() { const P = PREPA_GROUPE; if (!P.id || P.chefId !== MULTI.moi || P.depart) return;
  if (P.attendus.every((j) => P.prets[j])) { P.depart = true; const relance = P.relance, ids = P.attendus.slice(); finPrepa(); if (relance) partirRelance(ids); else lancerPrepaGroupe0(); return; }
  if (Date.now() >= P.fin) { const relance = P.relance; finPrepa(); envoyerPrepa('prepa-annule', { id: null }); toast('Départ annulé : tout le monde n\u2019était pas prêt au bout de 5 minutes.', 'alerte'); if (relance) { SORTIE_LABO.relance = false; toast('Relance annulée.', 'alerte'); } } }
function finPrepa() { const P = PREPA_GROUPE; P.id = null; P.moiPret = false; P.prets = {}; P.attendus = []; P.relance = false; if (modaleOuverte === 'labo-prepa-groupe') { try { fermerModale(); } catch (e) { /* rien */ } } }
let lancerPrepaGroupe0 = null;
{ const ldgP = lancerDepartGroupe; lancerPrepaGroupe0 = () => { try { ldgP(); } finally { PREPA_GROUPE.depart = false; } };
  lancerDepartGroupe = function () {
    if (PREPA_GROUPE.id) return; const [ok, raison] = departPossible(); if (!ok) { toast(raison || 'Pas encore.', 'alerte'); return; }
    const g = monGroupe(), ids = (g.membres || []).map((m) => m.id), P = PREPA_GROUPE;
    P.id = Math.random().toString(36).slice(2, 10); P.fin = Date.now() + P.s * 1000; P.prets = {}; P.attendus = ids; P.moiPret = false; P.chefId = MULTI.moi; P.depart = false; P.relance = false;
    envoyerPrepa('prepa', { id: P.id, chef: MULTI.moi, membres: ids, s: P.s }); try { fermerModale(); } catch (e) { /* rien */ } ouvrirPrepaGroupe(); }; }
function recevoirPrepa(Q) {
  if (!Q || !Q.id || Q.chef === MULTI.moi || !Array.isArray(Q.membres) || !Q.membres.includes(MULTI.moi)) return;
  if (Q.relance) { if (lieu !== 'donjon') return; arreterPourRelance(); } else if (combat || lieu !== 'ferme') return; const P = PREPA_GROUPE; P.id = Q.id; P.fin = Date.now() + (Q.s || P.s) * 1000; P.prets = {}; P.attendus = Q.membres; P.moiPret = false; P.chefId = Q.chef; P.relance = !!Q.relance;
  try { son('quete'); } catch (e) { /* rien */ } try { fermerModale(); } catch (e) { /* rien */ } ouvrirPrepaGroupe(); toast(Q.relance ? 'On relance le labo : reprends tes potions et tes repas avant de repartir !' : 'Ton chef lance le labo : mange et bois avant de partir !', 'or');
}
function recevoirPrepaPret(Q) { const P = PREPA_GROUPE; if (!Q || !P.id || Q.id !== P.id) return; P.prets[Q.j] = true; majPrepaGroupe(); verifierPrepa(); }
document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-prepa-pret]') : null; if (b) { ev.stopPropagation(); direPret(); } }, true);
{ const fmP = fermerModale; fermerModale = function () { const m = modaleOuverte, r = fmP.apply(this, arguments); try { if (m === 'labo-prepa-groupe' && PREPA_GROUPE.id && !PREPA_GROUPE.moiPret) direPret(); } catch (e) { /* rien */ } return r; }; } /* (fermer la fenetre : pret, sans rien prendre) */
setInterval(() => { try { const P = PREPA_GROUPE; if (!P.id) return; majPrepaGroupe(); verifierPrepa(); if (P.chefId !== MULTI.moi && Date.now() > P.fin + 8000) finPrepa(); } catch (e) { /* rien */ } }, 500); /* (chez un invite : si le depart ne vient jamais, la fenetre se ferme) */
{ const rdP = recevoirDepart; recevoirDepart = function (Q) { if (Q) { PREPA_GROUPE.id = null; PREPA_GROUPE.moiPret = false; PREPA_GROUPE.relance = false; if (modaleOuverte === 'labo-prepa-groupe') { try { fermerModale(); } catch (e) { /* rien */ } } } return rdP.apply(this, arguments); }; } /* (la relance aussi ferme la fenetre, 29/11/2026) */
{ const bP = brancherCombatMulti; brancherCombatMulti = function (ch) { bP.apply(this, arguments);
  ch.on('broadcast', { event: 'prepa' }, ({ payload }) => { try { recevoirPrepa(payload); } catch (e) { /* rien */ } });
  ch.on('broadcast', { event: 'prepa-pret' }, ({ payload }) => { try { recevoirPrepaPret(payload); } catch (e) { /* rien */ } }); }; }

/* ---------- 5. LA CLE DU LABO POUR TOUT LE GROUPE (28/11/2026, Mathieu, sur la capture « Le Garou alpha lache la cle du labo » : « il faut que ce message et la cle
   s'affichent pour tout le monde ») : a plusieurs, le Garou alpha tombe chez le chef (les monstres tournent chez lui) ; la cle et son message partent aux autres
   (evtMulti : renvoye deux fois, applique une seule fois) ---------- */
{ const butinCleM = butin; butin = function (mo) { const avait = !!(donjonEtat && donjonEtat.cleLabo), r = butinCleM.apply(this, arguments);
    try { if (!avait && donjonEtat && donjonEtat.cleLabo && MULTI.role && MULTI.canal && mo && !mo.refletM) evtMulti({ k: 'cle', x: +(+mo.x).toFixed(2), y: +(((mo.m ? mo.m.position.y : 0) + (mo.haut || 3) + 0.8)).toFixed(2), z: +(+mo.z).toFixed(2) }); } catch (e) { /* rien */ }
    return r; }; }
function recevoirCle(P) {
  const E = donjonEtat; if (!P || !MULTI.role || typeof lieu === 'undefined' || lieu !== 'donjon' || !E || E.cleLabo) return; E.cleLabo = true;
  try { if (typeof chiffre === 'function' && isFinite(P.x)) chiffre('🔑 Clé du labo', new T.Vector3(P.x, P.y, P.z), 'gros'); } catch (e) { /* rien */ }
  toast('🔑 Le Garou alpha lâche la clé du labo ! La première porte de la tour s\'ouvrira pour le groupe.', 'or'); son('quete'); confettis(30); majCombatHud();
}
{ const reC = recevoirEvt; recevoirEvt = function (P) { const r = reC.apply(this, arguments); try { if (P && P.k === 'cle') recevoirCle(P); } catch (e) { /* rien */ } return r; }; }

/* ---------- 6. PAS DE MONSTRES FANTOMES CHEZ UN INVITE (28/11/2026, Mathieu : « dans la premiere salle, Mada continuait a se battre contre des monstres que je ne
   voyais pas ») : quand le chef ouvre une salle (ou une cuve), le jeu de l'invite rejoue l'ouverture ; pendant ce rejeu, il laissait naitre les monstres de la salle
   chez lui, en plus des reflets de ceux du chef. Chez un invite, seuls les reflets du chef naissent, toujours ---------- */
{ const apF = apparaitre; apparaitre = function (type, pres) { if (inviteMulti() && !(pres && pres.refletM)) return; return apF.apply(this, arguments); }; }

/* ---------- 7. LES MONSTRES DE LA TOUR AU BON ENDROIT CHEZ UN INVITE (28/11/2026, Mathieu : « les monstres dans la tour ne sont pas synchro, pourquoi ? ») : chez un
   invite, la boucle du labo (tickDonjon, 29c) prenait les reflets des monstres du chef pour des monstres du sol de l'ile et les y ramenait a chaque image :
   les monstres d'une salle de la tour se retrouvaient dehors (mesure : 5 dans la premiere salle chez le chef, 0 chez Mada). Un reflet suit maintenant seulement les
   positions du chef : sa place n'est plus jamais corrigee ici ---------- */
{ const apL = apparaitre; apparaitre = function (type, pres) { if (pres && pres.refletM && !pres.refletLab) { const a0 = pres.apres; pres = Object.assign({}, pres, { refletLab: true, apres: (o) => { if (a0) a0(o); o.lab = { mode: 'reflet' }; } }); } const a = Array.prototype.slice.call(arguments); a[1] = pres; return apL.apply(this, a); }; } /* (tous les arguments et la valeur de retour transmis, 28/11/2026) */
{ const bdR = bornerDonjon; bornerDonjon = function (x, z, m, E) { if (E && E.mode === 'reflet') return [x, z]; return bdR.apply(this, arguments); }; }

/* ---------- 8. LA PAUSE POUR TOUT LE GROUPE (28/11/2026, Mathieu : « quand je fais pause, c'est pas synchro avec les autres joueurs ? ») : dans le labo a plusieurs,
   la pause d'un joueur (bouton, touche P, barre espace, manette) met tout le groupe en pause, avec un message qui dit qui ; « Reprendre », chez n'importe qui,
   relance pour tous. Les pauses sans ecran (la question d'une porte, une lecon de Pepito) restent a chacun ---------- */
const PAUSE_M = { recu: false };
const multiLabo = () => !!MULTI.role && !!MULTI.canal && typeof lieu !== 'undefined' && lieu === 'donjon' && !!combat && combat.genre === 'donjon';
{ const mpM = mettrePause; mettrePause = function (oui, sansEcran) { const avant = enPause, r = mpM.apply(this, arguments);
    try { if (!sansEcran && !PAUSE_M.recu && enPause !== avant && multiLabo()) MULTI.canal.send({ type: 'broadcast', event: 'pause', payload: { oui: enPause, n: pseudoMulti(), j: MULTI.moi } }).catch(() => {}); } catch (e) { /* rien */ }
    return r; }; }
function recevoirPause(P) {
  if (!P || P.j === MULTI.moi || !multiLabo() || !!P.oui === enPause) return; const nom = echapper(P.n || 'Un coéquipier');
  PAUSE_M.recu = true; try { mettrePause(!!P.oui); } finally { PAUSE_M.recu = false; }
  toast(P.oui ? nom + ' a mis le jeu en pause pour le groupe.' : nom + ' relance le jeu.', 'or');
}
{ const bPa = brancherCombatMulti; brancherCombatMulti = function (ch) { bPa.apply(this, arguments); ch.on('broadcast', { event: 'pause' }, ({ payload }) => { try { recevoirPause(payload); } catch (e) { /* rien */ } }); }; }

/* ---------- 9. LA TOUR PLUS DURE QUE L'ILE (28/11/2026, Mathieu : « les monstres de la tour doivent etre un peu plus forts que ceux de dehors : 1 monstre de plus de
   base, et les degats et la rapidite d'execution de leurs sorts +30 %, uniquement dans la tour ») : dans les quatre premieres salles, un mutant de plus du type
   principal de la salle (cages 6 enrages, serre 5 fluo, chirurgie 4 greffes, cuves 5 vampires) ; chaque mutant d'une salle (specimen et renforts compris, pas le
   Docteur) frappe 30 % plus fort (coups et sorts : o.deg) et lance ses sorts 30 % plus vite (temps entre deux sorts, temps d'annonce au sol, cadence des coups et
   elan : divises par 1,3 ; ses gestes 30 % plus vifs). Seulement en salle : l'ile ne change pas ---------- */
const TOUR_PLUS = { monstre: 1, deg: 1.3, vif: 1.3 };
SALLES_LABO.forEach((S, i) => { if (i < 4 && S.L[0]) S.L[0][1] += TOUR_PLUS.monstre; });
const TEMPS_KIT = ['cadence', 'elanCoup', 'charge', 'chargePrepa', 'bondit', 'bondPrepa', 'seisme', 'seismeDuree', 'galvanise'], TEMPS_SORT = ['periode', 'prepa'];
function renforcerTour(o) {
  if (!o || o.tourPlus || o.refletM || o.type === 'wabbenstein' || (o.d && o.d.boss && !o.d.bossMut)) return; o.tourPlus = true;
  o.deg = Math.round(o.deg * TOUR_PLUS.deg); if (o.deg0 != null) o.deg0 = Math.round(o.deg0 * TOUR_PLUS.deg);
  const d = Object.assign({}, o.d); TEMPS_KIT.forEach((k) => { if (typeof d[k] === 'number') d[k] = +(d[k] / TOUR_PLUS.vif).toFixed(3); });
  Object.keys(d).forEach((k) => { const v = d[k]; if (v && typeof v === 'object' && !Array.isArray(v) && (typeof v.periode === 'number' || typeof v.prepa === 'number')) { const w = Object.assign({}, v); TEMPS_SORT.forEach((t) => { if (typeof w[t] === 'number') w[t] = +(w[t] / TOUR_PLUS.vif).toFixed(3); }); d[k] = w; } });
  d.vivacite = (d.vivacite || 1) * TOUR_PLUS.vif; o.d = d;
}
{ const apT = apparaitre; apparaitre = function (type, pres) {
    if (pres && pres.apres && !pres.tourPlus && typeof lieu !== 'undefined' && lieu === 'donjon') { const a0 = pres.apres; pres = Object.assign({}, pres, { tourPlus: true, apres: (o) => { a0(o); try { if (o && o.lab && o.lab.mode === 'salle') renforcerTour(o); } catch (e) { /* rien */ } } }); }
    const a = Array.prototype.slice.call(arguments); a[1] = pres; return apT.apply(this, a); }; } /* (tous les arguments et la valeur de retour transmis) */

/* ---------- 10. LES PORTES DE LA TOUR A PLUSIEURS, LES GARDES QUI SUIVENT, LES GARDES QUI NE REVIENNENT PLUS (28/11/2026, Mathieu : « si je cours jusqu'a la porte,
   ca nous fait entrer, et les autres peuvent aussi entrer puisqu'ils ont la cle : le premier qui rentre fait entrer les autres » ; « tout a l'heure ca m'a affiche
   le message, j'ai clique a cote, je n'avais plus le message et j'avais tous les gardes au cul » ; « les gardes de la tour a l'exterieur ne doivent pas repop si on
   les tue, et ils peuvent entrer dans les pieces avec nous et nous suivre si on ne les tue pas sur les passerelles ») :
   - a plusieurs, plus de question devant la porte : le premier du groupe qui arrive contre elle fait entrer tout le monde (le jeu du chef ouvre la salle, les
     autres suivent) ; seul, la question reste, mais un clic a cote ne la ferme plus (seulement Oui, Non ou la croix) ;
   - les gardes et mutants de la passerelle qui te poursuivent (a moins de 9, pas les drones volants ni les gardes postes devant les portes) entrent avec toi
     dans la salle ; ils comptent dans la salle ;
   - les camps de gardes autour de la tour (le pied de la tour, la ronde des gardes) ne reviennent plus une fois tues ; les camps de mutants sauvages, si. ---------- */
const PORTE_M = { tDem: 0 };
const SUIVRE_DANS_SALLE = false; /* (29/11/2026 : coupe, « salle 2, les gardes tout en bas de la tour ont pop en S2 », Mathieu : ceux qui te poursuivent restent sur la passerelle ; seule la patrouille du troncon, intacte, et le garde de porte entrent, rejoindreSalle) */
{ const dpM = demanderPorteLabo; demanderPorteLabo = function (i) {
    const E = donjonEtat;
    if (E && multiLabo() && (chefMulti() || inviteMulti())) { E.porteNon = i;
      ouvrirSalleLabo(i); return; } /* (29/11/2026, chacun sa porte : le chef comme l'invite entrent eux-memes ; chez l'invite, ouvrirSalleLabo passe par entrerSalleInvite (29zs) :
        la salle deja ouverte, il y entre ; sinon il previent le chef ('ouvre') et y entre. Avant, l'invite demandait au chef d'ouvrir ('porteDemande') : une salle deja ouverte, rien ne se passait) */
    const r = dpM.apply(this, arguments); try { if (modaleOuverte === 'porte-labo') document.getElementById('modale').dataset.aLire = '1'; } catch (e) { /* rien */ } return r; }; }
{ const rePo = recevoirEvt; recevoirEvt = function (P) { const r = rePo.apply(this, arguments);
    try { if (P && P.k === 'porteDemande' && chefMulti()) { const E = donjonEtat, i = P.i; if (E && i != null && !E.salles[i] && (i === 0 ? E.cleLabo : !!E.grilles[i - 1])) ouvrirSalleLabo(i); } } catch (e) { /* rien */ }
    return r; }; }
{ const osF = ouvrirSalleLabo; ouvrirSalleLabo = function (i) {
    const c = combat, E = donjonEtat, suivants = [];
    try { if (SUIVRE_DANS_SALLE && c && E && !E.salles[i] && !inviteMulti()) { const p = paysanMesh.position, pres = (o) => [p].concat([...MULTI.avatars.values()].map((A) => A.W.position)).some((q) => Math.hypot(o.x - q.x, o.z - q.z) < 9);
        c.monstres.forEach((o) => { if (o.etat === 'actif' && o.lab && o.lab.mode === 'rampe' && !o.poste && !o.drone && !(o.d && (o.d.vole || o.d.vol)) && pres(o)) suivants.push(o); }); } } catch (e) { /* rien */ }
    const r = osF.apply(this, arguments);
    if (suivants.length) setTimeout(() => { try { if (combat !== c || c.fin) return; const S = SALLES_LABO[i]; let n = 0;
        suivants.forEach((o, k) => { if (o.etat !== 'actif') return; n++; const a = ENTREE_SALLE + (k % 2 ? 1 : -1) * 0.32 * (1 + Math.floor(k / 2)), rr = S.R - 1.7, x = DONJON.x + S.x + Math.cos(a) * rr, z = DONJON.z + S.z + Math.sin(a) * rr;
          o.lab = { mode: 'salle', i }; o.salle = i; o.x = x; o.z = z; o.y = Y_SALLE; o.aggro = true; if (o.m) o.m.position.set(x, Y_SALLE, z); if (o.dep) { o.dep.x = x; o.dep.z = z; o.dep.y = Y_SALLE - 1.4; } try { pouf(x, Y_SALLE, z, 1.2, '#8dff6a'); } catch (e) { /* rien */ } });
        if (E && E.salles[i]) E.salles[i].n = (E.salles[i].n || 0) + n; if (n) toast(n > 1 ? n + ' monstres de la passerelle te suivent dans la salle !' : 'Un monstre de la passerelle te suit dans la salle !', 'alerte'); } catch (e) { /* rien */ } }, 900);
    return r; }; }
{ const pcR = posterCamp; posterCamp = function (c, k, delai, repop) { try { const K = CAMPS_LABO[k]; if (repop && K && K.L.every(([t]) => t === 'wabGarde')) return; } catch (e) { /* rien */ } return pcR.apply(this, arguments); }; }

/* ---------- 11. LES CAGES DES WABBITS POUR TOUT LE GROUPE (28/11/2026, Mathieu : « s'il y en a un qui ouvre, ca ouvre pour tout le monde, et s'ils ont le succes,
   tout le monde a le succes ») : une cage ouverte par un joueur s'ouvre chez tous ceux du groupe qui sont au labo ; chacun compte ses Wabbits liberes et ses
   cages ouvertes (le succes « Liberer tous les Wabbits » vient a chacun) ---------- */
const CAGE_M = { recu: false };
{ const ocL = ouvrirCageLabo; ouvrirCageLabo = function (i, k) {
    const I = typeof ileWabbits !== 'undefined' && ileWabbits && ileWabbits.userData.salles[i], C = I && I.cages && I.cages[k], neuve = !!C && !C.ouverte, r = ocL.apply(this, arguments);
    try { if (neuve && C.ouverte && !CAGE_M.recu && MULTI.role && MULTI.canal && lieu === 'donjon') MULTI.canal.send({ type: 'broadcast', event: 'cage', payload: { i, k, j: MULTI.moi, n: pseudoMulti() } }).catch(() => {}); } catch (e) { /* rien */ }
    return r; }; }
function recevoirCage(P) {
  if (!P || P.j === MULTI.moi || !MULTI.role || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat) return; const I = ileWabbits && ileWabbits.userData.salles[P.i], C = I && I.cages && I.cages[P.k]; if (!C || C.ouverte) return;
  toast(echapper(P.n || 'Un coéquipier') + ' ouvre une cage pour le groupe !', 'or'); CAGE_M.recu = true; try { ouvrirCageLabo(P.i, P.k); } finally { CAGE_M.recu = false; }
}
{ const bCa = brancherCombatMulti; brancherCombatMulti = function (ch) { bCa.apply(this, arguments); ch.on('broadcast', { event: 'cage' }, ({ payload }) => { try { recevoirCage(payload); } catch (e) { /* rien */ } }); }; }

/* ---------- 12. CHAQUE MONSTRE TUE PAR LE GROUPE COMPTE POUR CHACUN, CHACUN SON BUTIN (28/11/2026 au soir, Mathieu : « chaque monstre abattu par le groupe compte
   comme si c'etait toi qui l'avais tue ; les chances de loot, tout le monde a la meme, mais c'est propre a chacun : comme en solo ») : a plusieurs, les monstres
   tournent chez le chef ; a chaque mort, son jeu le dit aux autres (messages regroupes toutes les 0,25 s), et chacun la compte (monstres abattus du bilan,
   bestiaire, defis) et tire son propre butin comme s'il l'avait tue : ressource, piece, cristal, Poil de Wabbit, potion de soin, coffre d'un chef de camp ou
   d'un specimen, cle du labo. Ce qui n'est pas du butin (la flaque d'un Wabbit fluo qui meurt) ne se rejoue pas : elle arrive deja du chef ---------- */
const MORTS_M = { file: [], rejeu: false };
{ const butM = butin; butin = function (mo) {
    const r = butM.apply(this, arguments);
    try { if (!MORTS_M.rejeu && mo && !mo.refletM && chefMulti()) MORTS_M.file.push({ t: mo.type, x: +(+mo.x).toFixed(2), y: +((mo.m ? mo.m.position.y : 0)).toFixed(2), z: +(+mo.z).toFixed(2), h: +(mo.haut || 2).toFixed(2), nom: mo.d && mo.d.nom, ch: mo.chef ? 1 : 0, sp: mo.specimen ? 1 : 0, iv: mo.invoque ? 1 : 0, rf: mo.renfort ? 1 : 0 }); } catch (e) { /* rien */ }
    return r; }; }
setInterval(() => { try { if (!MORTS_M.file.length) return; if (!chefMulti()) { MORTS_M.file.length = 0; return; } const l = MORTS_M.file.splice(0, 40); envoyerMulti('morts', { l }); } catch (e) { /* rien */ } }, 250);
function recevoirMorts(P) {
  if (!P || !Array.isArray(P.l) || !inviteMulti()) return; const c = combat;
  P.l.forEach((Q) => { const D = MONSTRES[Q.t]; if (!D) return;
    const mo = { type: Q.t, d: Object.assign({}, D, Q.nom ? { nom: Q.nom } : {}, { flaqueMort: null }), x: Q.x, z: Q.z, haut: Q.h || 2, m: { position: new T.Vector3(Q.x, Q.y || 0, Q.z) }, chef: !!Q.ch, specimen: !!Q.sp, invoque: !!Q.iv, renfort: !!Q.rf, pv: 0, etat: 'mort' };
    try { if (c.st && !D.sansButin) c.st.tues++; if (!D.sansButin) { noterTue(Q.t); compter('monstres'); } } catch (e) { /* rien */ }
    MORTS_M.rejeu = true; try { if (!D.sansButin) butin(mo); } catch (e) { console.warn('butin rejoue', e); } finally { MORTS_M.rejeu = false; } });
  try { rendreHaut(); rendreGrange(); } catch (e) { /* rien */ }
}
{ const bMo = brancherCombatMulti; brancherCombatMulti = function (ch) { bMo.apply(this, arguments); ch.on('broadcast', { event: 'morts' }, ({ payload }) => { try { recevoirMorts(payload); } catch (e) { /* rien */ } }); }; }

/* ===================== 13. LE LABO DES LE NIVEAU 100 =====================
   29/11/2026, Mathieu : « le dj a partir du niveau 100 ouais ». Seul (le bouton « Partir pour le labo ») comme en groupe (le chef ne peut pas lancer tant qu'un
   membre est sous le niveau 100). Le mode test de l'admin passe outre (ses essais a plusieurs se font parfois avec un perso plus bas) : le groupe affiche alors
   qui est trop bas, sans bloquer. */
const LABO_NIV = 100;
{ const dpNiv = departPossible; departPossible = function () { const R = dpNiv.apply(this, arguments); if (!R || !R[0]) return R;
    try { const g = monGroupe(), bas = ((g && g.membres) || []).map((m) => (m.id === MULTI.moi ? Object.assign({}, m, { niveau: niveau(S_.xp) }) : m)).filter((m) => m.niveau != null && +m.niveau < LABO_NIV);
      if (!bas.length) return R; const qui = bas.map((m) => echapper(m.pseudo) + ' (niveau ' + m.niveau + ')').join(', ');
      if (MODE_TEST && estAdmin()) return [true, '']; return [false, 'Le labo s\'ouvre au niveau ' + LABO_NIV + ' : ' + qui + '.']; } catch (e) { return R; } }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-donjon="partir"]') : null; if (!b) return;
  try { if ((MODE_TEST && estAdmin()) || niveau(S_.xp) >= LABO_NIV) return; } catch (er) { return; }
  e.stopPropagation(); e.preventDefault(); toast('Le laboratoire du Docteur Wabbenstein s\'ouvre au niveau ' + LABO_NIV + '.', 'alerte'); }, true);
/* a terre, pas de sort non plus (29/11/2026) */
{ const armerSortT = armerSort; armerSort = function () { try { if (typeof multiCombat === 'function' && multiCombat() && MULTI_C.terre[MULTI.moi]) return; } catch (e) { /* rien */ } return armerSortT.apply(this, arguments); }; }
/* LES GARDES MOINS SOLIDES (29/11/2026, Mathieu en test avec Mada : « il faudrait reduire de 20 % les hp des gardes et du boss des gardes ») : le Garde lapin-machine
   x0,8 ; le Chef des gardes en part (x CHEF_LABO.pv, 27o-kits-mutants.js), il baisse donc d'autant */
{ const D = MONSTRES.wabGarde; if (D) { const p0 = D.pv; D.pv = (n) => Math.max(1, Math.round(p0(n) * 0.8)); } }
/* LES GARDES REJOIGNENT LA SALLE (29/11/2026, Mathieu : « tous ceux qui n'ont pas ete combattus en amont rejoignent la salle ; pas de repop de garde ») : quand une salle
   s'ouvre (chez le chef, ou en solo), les monstres de la passerelle encore intacts (gardes et drones, jamais touches) y entrent, au fond, et comptent dans la salle ;
   les deux gardes de la porte (29s, postesPortes) apparaissent directement dans la salle au lieu de l'attendre dehors. Ils ne reviennent jamais (posterCamp, 29c) */
if (typeof DRONES_RAMPE !== 'undefined') DRONES_RAMPE.porte = 0; /* (plus de gardes postes devant la porte : ils sont dans la salle) */
const GARDES_SALLE = { porte: 1 }; /* (29/11/2026 au soir : 2 avant ; la salle 1 « vraiment super dure », Mathieu) */
function rejoindreSalle(i) {
  const c = combat, E = donjonEtat, S = SALLES_LABO[i]; if (!c || !E || !E.salles[i] || !S) return;
  const libres = c.monstres.filter((o) => o.etat === 'actif' && o.lab && o.lab.mode === 'rampe' && o.troncon === i && !(o.pv < o.pvMax) && !(o.d && (o.d.boss || o.d.demi))); /* (29/11/2026 au soir : seulement la patrouille du troncon qui mene a cette porte ; les gardes du pied de la tour et de la ronde qui ont suivi sur l'escalier n'y entrent plus) */
  const place = (k, n) => { const a = ENTREE_SALLE + Math.PI + (n > 1 ? ((k % 5) / Math.max(1, Math.min(n, 5) - 1) - 0.5) * 1.5 : 0), rr = Math.max(2.5, S.R - 3.4 - Math.floor(k / 5) * 1.8); return [DONJON.x + S.x + Math.cos(a) * rr, DONJON.z + S.z + Math.sin(a) * rr]; };
  const n = libres.length + (i < 4 ? GARDES_SALLE.porte : 0);
  libres.forEach((o, k) => { const [x, z] = place(k, n); try { pouf(o.x, o.m ? o.m.position.y : 0, o.z, 1.2, '#8dff6a'); } catch (e) { /* rien */ }
    o.lab = { mode: 'salle', i }; o.salle = i; o.poste = false; o.x = x; o.z = z; o.y = Y_SALLE; o.aggro = true; if (o.m) o.m.position.set(x, Y_SALLE, z); if (o.dep) { o.dep.x = x; o.dep.z = z; o.dep.y = Y_SALLE - 1.4; }
    o.ry = Math.atan2(Math.cos(ENTREE_SALLE), Math.sin(ENTREE_SALLE)); });
  E.salles[i].n += libres.length;
  if (i < 4 && !(E.postes && E.postes[i])) { (E.postes = E.postes || {})[i] = true; for (let k = 0; k < GARDES_SALLE.porte; k++) { const [x, z] = place(libres.length + k, n); c.total++; E.salles[i].n++;
      setTimeout(() => { if (combat !== c || c.fin) return; apparaitre('wabGarde', { x, z, apres: (o) => { transmuter(o); o.lab = { mode: 'salle', i }; o.salle = i; o.y = Y_SALLE; o.aggro = true; o.ry = Math.atan2(Math.cos(ENTREE_SALLE), Math.sin(ENTREE_SALLE)); if (o.dep) { o.dep.x = x; o.dep.z = z; o.dep.y = Y_SALLE - 1.4; } } }); }, 600 + k * 220); } }
  if (libres.length) toast((libres.length > 1 ? libres.length + ' gardes de la passerelle rejoignent' : 'Un garde de la passerelle rejoint') + ' la salle !', 'alerte');
}
/* A TERRE, PLUS AUCUN SORT (29/11/2026, Mathieu : « je suis mort et je pouvais lancer mes sorts aussi ; si je suis mort, je ne suis pas cense bouger, utiliser des
   sorts ») : le blocage d'armerSort ne couvrait pas le doigt ni la manette ; c'est maintenant le tir de chaque sort (BOUTONS_SORT[..].tirer) qui refuse */
const aTerreMoi = () => { try { return typeof multiCombat === 'function' && multiCombat() && !!MULTI_C.terre[MULTI.moi]; } catch (e) { return false; } };
Object.keys(BOUTONS_SORT).forEach((k) => { const B = BOUTONS_SORT[k], t0 = B.tirer; if (typeof t0 !== 'function') return;
  B.tirer = function () { if (aTerreMoi()) { try { annulerVisee(); } catch (e) { /* rien */ } return; } return t0.apply(this, arguments); }; });
/* LA PORTE FACILE A PRENDRE (29/11/2026, Mathieu : « il faut qu'il puisse cliquer facilement sur la porte, un peu n'importe ou a la souris ; il a pu rentrer mais il a du
   reorienter sa camera, faire plein d'essais ») : un clic sur la porte (a moins de PORTE_CLIC.px pixels de son milieu a l'ecran), le perso etant sur la passerelle a moins
   de PORTE_CLIC.loin d'elle, fait entrer ; la zone « devant la porte » couvre aussi toute la largeur de la passerelle (29c, porteDevant) */
const PORTE_CLIC = { px: 110, loin: 9 };
function porteSousClic(ev) {
  const E = donjonEtat; if (!E || !combat || combat.genre !== 'donjon' || combat.fin || typeof lieu === 'undefined' || lieu !== 'donjon') return null; const P = E.perso; if (!P || P.mode !== 'rampe') return null;
  const R = canvas.getBoundingClientRect(), rm = (LABO.R_IN + LABO.R_OUT) / 2; let best = null, bd = PORTE_CLIC.px;
  LABO.PORTES.forEach((h, i) => { if ((E.salles[i] && E.salles[i].moi) || (i > 0 && !E.grilles[i - 1])) return; const ta = angleRampe(h), v = new T.Vector3(DONJON.x + LABO.R_IN * Math.cos(ta), hautRampe(ta) + 1.3, DONJON.z + LABO.R_IN * Math.sin(ta)).project(camera);
    if (v.z > 1) return; const sx = R.left + (v.x + 1) / 2 * R.width, sy = R.top + (1 - v.y) / 2 * R.height, d = Math.hypot(ev.clientX - sx, ev.clientY - sy);
    if (d < bd && Math.abs(P.theta - ta) * rm < PORTE_CLIC.loin) { bd = d; best = i; } });
  return best;
}
canvas.addEventListener('pointerdown', (ev) => { if (ev.button > 0 || aTerreMoi()) return; let i = null; try { i = porteSousClic(ev); } catch (e) { i = null; } if (i == null) return;
  const E = donjonEtat; if (i === 0 && !E.cleLabo) { toast('🔒 La porte est fermée à clé. La clé du labo est quelque part sur l’île : cherche-la.', 'alerte'); ev.stopImmediatePropagation(); return; }
  ev.stopImmediatePropagation(); ev.preventDefault(); E.porteNon = null; demanderPorteLabo(i); }, true);
/* LE GAROU ALPHA (29/11/2026, Mathieu : « le Wabbit garou sur lequel on recupere la cle, fais-le sauter plus souvent, reduis de 20 % ses PV, augmente un peu ses degats,
   et ses deplacements de 0,4 en plus ») : un bond toutes les 2,5 s au lieu de 3,5 (le kit des garous chefs, BOSS_MUT, 27o), vie x0,8, coups x1,15, vitesse +0,4 */
const GAROU_ALPHA = { bondit: 2.5, pv: 0.8, deg: 1.15, vit: 0.4 };
if (typeof BOSS_MUT !== 'undefined' && BOSS_MUT.wabGarou) BOSS_MUT.wabGarou.bondit = GAROU_ALPHA.bondit;
{ const grandirAlpha = grandirMutant; grandirMutant = function (o, k, couleur, nom) { const r = grandirAlpha.apply(this, arguments);
    try { if (nom === 'Garou alpha' && o) { o.pvMax = o.pv = Math.max(1, Math.round(o.pvMax * GAROU_ALPHA.pv)); o.deg = o.deg0 = Math.max(1, Math.round(o.deg * GAROU_ALPHA.deg));
        const vb = vitesseMonstre(o.d) * (o.vitM || 1); if (vb > 0) o.vitM = (o.vitM || 1) * (vb + GAROU_ALPHA.vit) / vb; } } catch (e) { /* rien */ }
    return r; }; }
/* LA RELANCE REPASSE PAR « AVANT LA BATAILLE » (29/11/2026, Mathieu : « quand on meurt et que le chef propose de relancer pour le groupe, il faudrait qu'on puisse
   reprendre nos consommables, potions, cawottes ») : ceux qui ont dit oui (et le chef) voient la fenetre du depart (manger, boire, la defense, « Je suis pret ») ;
   la partie en cours s'arrete (sans sa fenetre de fin) ; le labo repart quand tout le monde est pret (partirRelance) */
function arreterPourRelance() { RELANCE.silencieux = true; SORTIE_LABO.relance = true; const s0 = window.silence;
  try { if (combat && combat.genre === 'donjon' && !combat.fin) { window.silence = true; MULTI_C.applique = true; try { finDonjon(false); } finally { MULTI_C.applique = false; window.silence = s0; } } } catch (e) { console.warn('relance', e); }
  finally { RELANCE.silencieux = false; } } /* (SORTIE_LABO.relance reste vrai : fermer la fenetre de fin ne renvoie pas a la ferme pendant la preparation) */
function demarrerPrepaRelance(ids) { const P = PREPA_GROUPE; if (P.id) return false; arreterPourRelance();
  P.id = Math.random().toString(36).slice(2, 10); P.fin = Date.now() + P.s * 1000; P.prets = {}; P.attendus = ids; P.moiPret = false; P.chefId = MULTI.moi; P.depart = false; P.relance = true;
  envoyerPrepa('prepa', { id: P.id, chef: MULTI.moi, membres: ids, s: P.s, relance: 1 }); try { fermerModale(); } catch (e) { /* rien */ } P.relance = true; ouvrirPrepaGroupe(); return true; }
function partirRelance(ids) {
  try { MULTI.canal.send({ type: 'broadcast', event: 'depart', payload: { chef: MULTI.moi, membres: ids, t: Date.now(), relance: 1 } }); } catch (e) { toast('La relance n’a pas pu partir, réessaie.', 'alerte'); return; }
  toast('C’est reparti, à ' + ids.length + ' !', 'or'); relancerIci('chef', MULTI.moi, ids.length); }
function recevoirPrepaAnnule() { const P = PREPA_GROUPE; if (!P.id || P.chefId === MULTI.moi) return; const rl = P.relance; finPrepa(); if (rl) SORTIE_LABO.relance = false; toast('Le départ est annulé : tout le monde n’était pas prêt.', 'alerte'); }
{ const bA = brancherCombatMulti; brancherCombatMulti = function (ch) { bA.apply(this, arguments); ch.on('broadcast', { event: 'prepa-annule' }, () => { try { recevoirPrepaAnnule(); } catch (e) { /* rien */ } }); }; }
/* LA CLE DU LABO D'OFFICE EN MODE TEST (29/11/2026, Mathieu : « en mode test donne-nous direct la cle, qu'on n'ait pas a refaire le boss lapin garou a chaque fois
   pour tester la tour ») : le compte admin en mode test a la cle des qu'il debarque ; a plusieurs, elle part au groupe comme celle du Garou alpha (evenement 'cle') */
{ const tdCle = tickDonjon; tickDonjon = function () { const r = tdCle.apply(this, arguments);
    try { const E = donjonEtat; if (E && !E.cleLabo && !E.arrivee && typeof MODE_TEST !== 'undefined' && MODE_TEST && estAdmin()) { /* (29/11/2026 au soir : aussi dans l'essai du labo a plusieurs, chef ou invite ; « j'ai pas la clef la », Mathieu) */
        E.cleLabo = true; toast('🔑 Mode test : la clé du labo t’est donnée d’office.', 'or'); try { majCombatHud(); } catch (e) { /* rien */ }
        if (typeof MULTI !== 'undefined' && MULTI.role && MULTI.canal) { const p = paysanMesh.position; evtMulti({ k: 'cle', x: +p.x.toFixed(2), y: +(p.y + 2.4).toFixed(2), z: +p.z.toFixed(2) }); } } } catch (e) { /* rien */ }
    return r; }; }
/* « AVANT LA BATAILLE » DU LABO PLUS LISIBLE (29/11/2026, Mathieu : « ameliore l'affichage de ca, c'est pas beau ») : les fenetres du depart du labo (seul : 'labo-prepa',
   a plusieurs : 'labo-prepa-groupe') passent a la largeur de la fenetre des vagues ; chaque ligne devient une petite carte (icone plus grande, nom en blanc, effet
   dessous, bouton a droite), en vert quand c'est pris ; les titres des colonnes en plus gros. Les autres fenetres (vagues, revanches) ne changent pas */
{ const omP = ouvrirModale; ouvrirModale = function (nom) { const r = omP.apply(this, arguments);
    try { const k = nom === 'labo-prepa-groupe' || nom === 'labo-prepa', C = document.getElementById('carte'); C.classList.toggle('prepa-labo', k); if (k) C.classList.add('large'); } catch (e) { /* rien */ }
    return r; }; }
{ const st = document.createElement('style'); st.textContent = '#carte.prepa-labo .vg-trois{grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}#carte.prepa-labo .vg-trois > .vg-col:nth-child(3){display:none}' /* (pas de Defense au labo : « ca sert a rien », Mathieu, 29/11/2026) */
  + '#carte.prepa-labo .vg-col{background:#232427;border-color:#36383e;padding:9px 8px 4px}'
  + '#carte.prepa-labo .vg-col h4{font:400 1.05rem var(--f-titre);color:var(--or);margin:0 0 7px;padding:0 2px}'
  + '#carte.prepa-labo .vg-ligne{display:grid;grid-template-columns:36px minmax(0,1fr);grid-template-areas:"i t" "i a";column-gap:9px;row-gap:5px;align-items:center;background:#2b2d31;border:2px solid #3a3c42;border-radius:12px;padding:6px 8px;margin:0 0 7px;font:800 .82rem/1.2 var(--f-texte);color:#f1f2f4}'
  + '#carte.prepa-labo .vg-ligne > img{grid-area:i;width:36px;height:36px;object-fit:contain;align-self:start}'
  + '#carte.prepa-labo .vg-ligne > .vg-txt{grid-area:t;min-width:0}'
  + '#carte.prepa-labo .vg-ligne > :not(img):not(.vg-txt){grid-area:a;margin:0;justify-self:end}'
  + '#carte.prepa-labo .vg-ligne small{font:700 .7rem/1.25 var(--f-texte);color:#9da2ab;margin-top:2px}'
  + '#carte.prepa-labo .vg-ligne.pris{background:#1f2b1a;border-color:#3f6b35}#carte.prepa-labo .vg-ligne.pris small{color:#9be08a}'
  + '#carte.prepa-labo .vg-ligne .btn.mini{padding:5px 10px;font-size:.76rem}'
  + '#carte.prepa-labo .vg-zero{color:#7d828c;font-size:.68rem}'
  + '#carte.prepa-labo .acier-bloc{border-radius:12px;padding:7px 8px;margin:0 0 7px}'
  + '@media (max-width:620px){#carte.prepa-labo .vg-trois{grid-template-columns:1fr}}'; document.head.appendChild(st); }
/* LA PASSERELLE PAR ETAGES (29/11/2026, Mathieu : « sur la passerelle, quand on est un personnage a distance, qu'on ne puisse pas aggro en tapant de maniere automatique quand
   on s'arrete des mobs qui ne sont pas sur la passerelle, tout en bas ou sur des niveaux superieurs / inferieurs, sinon on aggro tout le monde » ; « et les gardes des
   niveaux inferieurs, qu'ils ne nous attendent pas a la sortie ») :
   - memeEtageLabo(o) : au labo, l'attaque automatique (le perso qui tient sa position, la cible la plus proche) ne prend un monstre de la passerelle que si le perso y est
     aussi, et a moins de ETAGE_LABO de hauteur (un tour de spirale monte de 10,5) ; depuis la passerelle, jamais un monstre au sol ; dans une salle, ceux de la salle ;
   - plafondRampe(o) : un monstre de la passerelle ne monte pas plus haut que son etage : la patrouille d'un troncon s'arrete a la porte de ce troncon, les gardes venus
     du bas de la tour a la premiere porte ; ils n'attendent donc plus a la sortie des salles du dessus */
const ETAGE_LABO = 3.5;
function salleLaboDe(x, z) { for (let i = 0; i < SALLES_LABO.length; i++) { const S = SALLES_LABO[i]; if (Math.hypot(x - DONJON.x - S.x, z - DONJON.z - S.z) < S.R + 4) return i; } return null; } /* (la salle dont le rond contient ce point, sinon rien) */
function memeEtageLabo(o) { try { if (typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat || !o) return true; const P = donjonEtat.perso; if (!P) return true;
    const oy = o.m ? o.m.position.y : (o.y || 0), py = paysanMesh.position.y, seuil = ETAGE_LABO + (o.drone || o.type === 'wabDrone' || (o.d && (o.d.vole || o.d.vol)) ? 1.6 : 0);
    /* (01/12/2026, « on pouvait pas lancer d'auto attaque dans les salles du dj » et « il fait vraiment 0 dégâts », Mathieu, à trois avec Yannick et Dino : chez un invité,
       les monstres sont des reflets de ceux du chef, rangés « reflet » (partie 7, plus haut) et sans numéro de salle : le filtre les écartait TOUS dans une salle
       et sur la passerelle. Plus de cible la plus proche : le perso qui tient sa position ne tirait plus, le Bouftou de l'Osamodas ne trouvait personne, la visée
       automatique non plus ; seul un clic pile sur un monstre marchait. Un reflet (ou un monstre sans étage connu) se range maintenant par sa place : dans une
       salle s'il est dans le rond de cette salle (elles sont à 110 l'une de l'autre, loin de l'île) ; sur la passerelle s'il est bien au-dessus du terrain) */
    if (!o.lab || o.lab.mode === 'reflet') { const s = salleLaboDe(o.x, o.z); if (P.mode === 'salle') return s === P.i; if (s != null) return false;
      if (P.mode === 'rampe') return Math.abs(oy - py) < seuil;
      let hs = null; try { hs = hSolVu(o.x - DONJON.x, o.z - DONJON.z); } catch (e) { hs = null; } /* (au sol : jamais un monstre de la passerelle, donc pas celui qui est haut au-dessus du terrain) */
      return hs == null || !isFinite(hs) ? oy - py < seuil : oy - ((o.d && o.d.vol) || 0) - hs < 2.5 + (o.drone || (o.d && o.d.vole) ? 1.6 : 0); }
    if (P.mode === 'salle') return o.salle === P.i;
    if (o.lab.mode === 'salle') return false; /* (un monstre resté dans une salle, le perso dehors : un autre endroit) */
    const oR = o.lab.mode === 'rampe', pR = P.mode === 'rampe'; if (!oR && !pR) return true; if (oR !== pR) return false; return Math.abs(oy - py) < seuil; } catch (e) { return true; } }
{ const ppmE = plusProcheMonstre; plusProcheMonstre = function (p, max) { if (typeof lieu === 'undefined' || lieu !== 'donjon' || !combat) return ppmE.apply(this, arguments);
    let best = null, bd = max || Infinity, invu = null, bdI = max || Infinity;
    combat.monstres.forEach((o) => { if (o.etat !== 'actif' || o.fume > 0 || !memeEtageLabo(o)) return; const d = Math.hypot(o.x - p.x, o.z - p.z); if (o.ancre || o.faible) { if (d < bdI) { bdI = d; invu = o; } return; } if (d < bd) { bd = d; best = o; } });
    return best || invu; }; }
function plafondRampe(o) { try { if (o.troncon != null) return angleRampe(LABO.PORTES[Math.min(o.troncon, LABO.PORTES.length - 1)]) + 0.25; if (o.camp != null) return angleRampe(LABO.PORTES[0]) + 0.25; } catch (e) { /* rien */ } return 99; }
/* PAS DE LIMITE DE LA SEMAINE PENDANT L'ESSAI A PLUSIEURS (29/11/2026, Mathieu : « redonne 10 acces a Mada pour le labo ») : dans l'essai (MULTI.essai, rien n'est
   enregistre), ses victoires s'accumulaient en memoire, relance apres relance, jusqu'a 5 : elle aidait sans coffre. Pendant l'essai, le compte de la semaine repart
   de zero a chaque fois ; a la sortie du palier 11 (plus d'essai), la vraie limite de 5 revient d'elle-meme */
{ const rdE = reussitesDonjon; reussitesDonjon = function (W) { const r = rdE.apply(this, arguments); try { if (typeof MULTI !== 'undefined' && MULTI.essai) return { cle: r.cle, n: 0 }; } catch (e) { /* rien */ } return r; }; }
/* LE COFFRE DU GAROU ALPHA (29/11/2026, Mathieu : « sur le Garou, mets a 10 % la parfaite, 60 % la rune de forgemagie ») : 60 % de chance d'une rune de forgemagie (une sure
   avant), 10 % d'une rune parfaite (20 % avant). Le coffre du Chef des gardes ne change pas (une rune sure, 20 % de parfaite) */
const LOOT_GAROU = { forge: 0.6, parfaite: 0.1 };
{ const CG = COFFRES_SAC.chefLabo, oG = CG.ouvrir; CG.ouvrir = function (d) { if (!d || d.nom !== 'Garou alpha') return oG.apply(this, arguments);
    const R = LOOT_LABO.chef, sv = { forge: R.forge, parfaite: R.parfaite }; R.forge = Math.random() < LOOT_GAROU.forge ? 1 : 0; R.parfaite = LOOT_GAROU.parfaite;
    try { return oG.apply(this, arguments); } finally { R.forge = sv.forge; R.parfaite = sv.parfaite; } }; }
/* GARDES SEULEMENT SI TU GAGNES (30/11/2026 vers 0 h 20, Mathieu par Discord : « le truc des coffres, je ne suis pas 100 % convaincu de notre maniere de faire.
   Pour moi, une fois que tu as recupere un coffre (ceux au sol), tu peux les ramasser, et tu les recuperes tous seulement si tu gagnes le dj, max 5 fois par
   semaine comme prevu. Ce sera le plus simple. Il faut juste l'expliquer clairement ») : remplace la regle « une fois par victoire » du 29/11 au soir. A chaque
   entree, les petits coffres et les cawottes de l'ile sont pleins ; ce qu'on y prend est MIS DE COTE (LABO_ATTENTE) : a la victoire (si elle compte, pas
   au-dela des 5 de la semaine : MULTI.sansRecompense), tout part dans le sac et la grange ; si l'on fuit ou si l'on perd, c'est perdu. A plusieurs, chacun met
   de cote le meme coffre (29zt-multi-coffres.js, sa graine). Les coffres des chefs de camp et le coffre du labo ne changent pas. Le titre du combat compte ce
   qui est mis de cote. Les sauvegardes qui ont garde l'etat de la regle d'avant (S_.donjons.wabbits.ile) le perdent a l'entree. */
const LABO_ATTENTE = { coffres: [], cawottes: 0, dit: false };
const enPartieLabo = () => !!(typeof combat !== 'undefined' && combat && !combat.fin && combat.genre === 'donjon' && typeof donjonEtat !== 'undefined' && donjonEtat);
function appliquerEtatIleLabo() { /* une nouvelle partie : tout est plein, rien n'est mis de cote */
  try { const W = etatDonjonWab(); if (W.ile) delete W.ile; } catch (e) { /* rien */ }
  LABO_ATTENTE.coffres = []; LABO_ATTENTE.cawottes = 0; LABO_ATTENTE.dit = false;
  butinLabo.recoltes.forEach((R) => { R.pret = 0; R.grp.visible = true; R.m.scale.setScalar(1); R.m.position.y = 0; });
  butinLabo.coffres.forEach((C) => { C.ouvert = false; if (C.ch) C.ch.rotation.x = 0; }); return { coffres: [], champs: [] }; }
{ const rcAtt = rangerCoffre; rangerCoffre = function (type, d, calme) {
    if (type !== 'labo' || !enPartieLabo()) return rcAtt.apply(this, arguments);
    const D = Object.assign({}, d || {}); if (typeof COFFRES_M !== 'undefined' && COFFRES_M.graine != null) D.graine = COFFRES_M.graine; /* (le meme contenu pour tout le groupe) */
    LABO_ATTENTE.coffres.push(D); try { majCombatHud(); } catch (e) { /* rien */ }
    const nom = (COFFRES_SAC.labo && COFFRES_SAC.labo.titre ? COFFRES_SAC.labo.titre(D) : 'Petit coffre'), n = LABO_ATTENTE.coffres.length;
    const sansR = !!(typeof MULTI !== 'undefined' && MULTI.sansRecompense); /* (deja 5 victoires cette semaine : il aide, ses coequipiers mettent le coffre de cote, pas lui) */
    if (sansR) { if (!LABO_ATTENTE.dit) { LABO_ATTENTE.dit = true; toast('🎁 ' + nom + ' : tu as déjà tes ' + DONJON_SEMAINE.max + ' victoires cette semaine, les coffres de l\'île ne sont plus pour toi. Tes coéquipiers, eux, le mettent de côté.', 'or'); } }
    else if (!LABO_ATTENTE.dit) { LABO_ATTENTE.dit = true; toast('🎁 ' + nom + ' mis de côté : les coffres et les cawottes de l\'île sont à toi seulement si vous battez le Docteur. Si tu fuis ou si vous perdez, ils sont perdus.', 'or'); }
    else if (!sansR) toast('🎁 ' + nom + ' mis de côté (' + n + ' à gagner).', 'or');
    return null; };
  /* la victoire, la fuite, la defaite : ce qui etait mis de cote part dans le sac, ou il est perdu */
  const fdAtt = finDonjon; finDonjon = function (gagne, fuite) {
    const c = combat, enJeu = !!(c && !c.fin && c.genre === 'donjon'), A = { coffres: LABO_ATTENTE.coffres.slice(), cawottes: LABO_ATTENTE.cawottes }, sansR = !!(typeof MULTI !== 'undefined' && MULTI.sansRecompense);
    LABO_ATTENTE.coffres = []; LABO_ATTENTE.cawottes = 0;
    const r = fdAtt.apply(this, arguments);
    try { if (!enJeu || (!A.coffres.length && !A.cawottes)) return r; const garde = !!gagne && !sansR, quoi = [A.coffres.length ? A.coffres.length + ' petit' + (A.coffres.length > 1 ? 's coffres' : ' coffre') : '', A.cawottes ? A.cawottes + ' ' + nomRessources('cawotte', A.cawottes) : ''].filter(Boolean).join(' et ');
      if (garde) { A.coffres.forEach((D) => rcAtt('labo', D, true)); const G = S_.grange = S_.grange || {}; G.cawotte = (G.cawotte || 0) + A.cawottes; sauver(); rendreGrange(); }
      const recap = document.querySelector('#carte .recap-combat'); if (recap) recap.insertAdjacentHTML('beforeend', ligneRecap('etoile', 'Butin de l\'île', garde ? quoi + ' : dans ton sac' + (A.cawottes ? ' et ta grange' : '') : gagne ? 'tu avais déjà tes ' + DONJON_SEMAINE.max + ' victoires de la semaine : ' + quoi + ' perdus' : 'perdu : ' + quoi + ' (gardés seulement si vous battez le Docteur)').replace('class="rc-l"', 'class="rc-l large"'));
    } catch (e) { /* rien */ }
    return r; }; }
{ const rcAtt2 = recolterLabo; recolterLabo = function (R) { const G = S_.grange = S_.grange || {}, avant = G.cawotte || 0, r = rcAtt2.apply(this, arguments), n = (G.cawotte || 0) - avant;
    if (n > 0 && enPartieLabo()) { G.cawotte = avant; LABO_ATTENTE.cawottes += n; rendreGrange(); try { majCombatHud(); } catch (e) { /* rien */ } } /* (mises de cote comme les coffres) */
    return r; }; }
{ const majHudAtt = majCombatHud; majCombatHud = function () { const r = majHudAtt.apply(this, arguments);
    try { const n = LABO_ATTENTE.coffres.length; if (n && enPartieLabo()) { const t = $('combat-titre'); if (t) t.textContent += (typeof MULTI !== 'undefined' && MULTI.sansRecompense) ? (innerWidth < 600 ? ' · sans coffre' : ' · déjà ' + DONJON_SEMAINE.max + ' victoires : sans coffre') : innerWidth < 600 ? ' · 🎁 ' + n : ' · 🎁 ' + n + ' coffre' + (n > 1 ? 's' : '') + ' à gagner'; } } catch (e) { /* rien */ }
    return r; }; }
/* LE LABO A DEUX AU MOINS (30/11/2026, Mathieu par Discord : « pour moi, le labo, tu ne peux pas le lancer seul : minimum a 2 ») : plus de depart en solo (« Y aller »
   de la carte des vents, « Partir pour le labo », « Recommencer ») : un clic y explique la regle et ouvre l'onglet Groupe des Contacts ; on le lance depuis son
   groupe (« Lancer le labo », qui demandait deja un ami au moins, departPossible, 29zr). Pendant une partie a plusieurs (MULTI.role), rien ne change. Le mode test
   de l'admin passe outre (ses essais en solo). */
const LABO_MIN = 2;
const laboSoloBloque = () => !(typeof MODE_TEST !== 'undefined' && MODE_TEST && typeof estAdmin === 'function' && estAdmin()) && !(typeof MULTI !== 'undefined' && MULTI.role);
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-donjon="prepa"], [data-donjon="partir"]') : null; if (!b || !laboSoloBloque()) return;
  try { if (niveau(S_.xp) < LABO_NIV) return; } catch (er) { /* rien */ } /* (sous le niveau 100, l'autre message suffit) */
  e.stopImmediatePropagation(); e.preventDefault(); toast('Le laboratoire du Docteur Wabbenstein se joue à ' + LABO_MIN + ' au moins : invite un ami, puis lance-le depuis ton groupe (« Lancer le labo »).', 'alerte');
  try { if (combat) return; fermerModale(); ouvrirContacts('groupe'); } catch (er) { /* rien */ } }, true);
/* LE COFFRE D'UN CHEF DE CAMP, UNE FOIS PAR SEMAINE (30/11/2026, Mathieu : « quand on perd, on peut recuperer a chaque fois le coffre Garou, c'est qu'une seule fois par
   semaine comme les autres ») : le Garou alpha et le Chef des gardes donnaient leur coffre a chaque mort, et une partie perdue puis relancee les refaisait apparaitre.
   Chaque coffre de chef se prend une fois par semaine et par joueur (la semaine du labo, du samedi au vendredi, semaineDonjon), gagne ou perdu ; a plusieurs, chacun
   le sien (recevoirCoffreChef passe aussi par ici). Le chef tombe quand meme et lache la cle */
function chefsLaboSemaine() { const W = etatDonjonWab(), k = semaineDonjon(); if (!W.chefs || W.chefs.cle !== k) W.chefs = { cle: k, faits: [] }; return W.chefs; }
const chefDejaPris = (nom) => { try { return chefsLaboSemaine().faits.includes(nom); } catch (e) { return false; } };
{ const rcChef = rangerCoffre; rangerCoffre = function (type, d) {
    if (type !== 'chefLabo' || !d || !d.nom) return rcChef.apply(this, arguments);
    const C = chefsLaboSemaine(); if (C.faits.includes(d.nom)) { toast('🎁 Coffre de ' + d.nom + ' : déjà pris cette semaine. Il revient samedi.', 'or'); return null; }
    C.faits.push(d.nom); try { sauver(); } catch (e) { /* rien */ } return rcChef.apply(this, arguments); }; }
