'use strict';
/* LE BUTIN DU LABO, REFAIT (03/12/2026, Mathieu, sa liste écrite, puis ses réponses au formulaire) :
   « on réduit à 5 le nombre de coffres sur l'île au lieu de 9. Réduire de 20 % les hp des "boss" à l'extérieur, mais réduire le temps de leurs cooldowns de 15 %.
     Ces mêmes boss, au lieu de mettre directement notre coffre dans notre inventaire, il tombe au sol. Les coffres peuvent être récupérés au maximum 3 fois par
     semaine, que l'on gagne ou que l'on perde. Les coffres n'offrent plus de potion de soin : les potions se récupèrent à la fin d'un "boss", à l'extérieur ou à
     l'intérieur du donjon. La limite de 6 potions est retirée. Une touche pour la potion. Le drop d'item sur les monstres est divisé par deux ; le drop qu'on
     devrait avoir sur un boss vaincu est transféré dans le coffre. Petit coffre, coffre rare, coffre précieux : les ressources sont tirées au hasard. Coffre du
     labo : entre 50 000 et 190 000 kamas, entre 6 et 20 ressources au hasard, 1 rune de forgemagie 100 %, 15 % d'une rune parfaite, 30 % de chance d'avoir 1 à 2
     cristaux runiques, Lunettes du Docteur 1 %, 5 % d'un item lvl 100+, 2 % d'un item rare lvl 100+. Un historique quand on a battu le boss. Les invocations de
     l'Osamodas ne vont pas agresser les monstres qui ne cherchent pas à nous attaquer. Salle du boss : 2 drones en plus des deux gardes au début, un garde toutes
     les 30 secondes. Le Wabbit garou de la cuve ne meurt pas quand le boss meurt. Les bugs d'affichage sur la colline. »
   Au formulaire : « Tous les coffres » (petits coffres de l'île, coffres des boss, coffre du labo : chacun 3 fois par semaine), « On les retire » (plus de potion
   sur un mutant ordinaire : 3 au départ, 1 par boss), « Ma proposition » pour le coffre de spécimen et celui de chef de camp.

   CE FICHIER (le dernier chargé : il enveloppe les autres) :
    1. les compteurs de la semaine (3 par coffre, du samedi au vendredi), ce qui est ramassé est gardé tout de suite ;
    2. l'île : 5 coffres, chacun 3 fois par semaine ; les cawottes mûres aussi (une récolte par rang et par entrée) ;
    3. le coffre d'un boss (chef de camp, spécimen d'une cuve) tombe au sol, on marche dessus pour le prendre ;
    4. le contenu des coffres de boss et du coffre du labo, tiré à l'ouverture, sans la Prospection ;
    5. les chefs de camp de l'île : vie -20 %, recharges de leurs sorts -15 % ;
    6. la touche de la potion dans son infobulle ;
    7. le récap de fin : le tableau du groupe (dégâts, morts, alliés relevés) et ce que tu rapportes ;
    8. la salle du Docteur : 2 drones avec les 2 gardes, puis un garde toutes les 30 s ; le Garou géant lui survit ;
    9. les invocations laissent tranquilles les camps au repos ;
   10. les cercles au sol épousent le relief de l'île.
   Les autres fichiers touchés le même jour : 29u (5 coffres, ressources au hasard, touche), 29zu (potions), 29zh et 21 (butin des monstres), 24c et 24e (touche),
   27k (Garou géant), 29s (3 victoires), 29zs et 29zo (camps au repos). Chiffres : BUTIN_COFFRES_LABO, COFFRES_SEMAINE, CHEFS_ILE, ESCORTE_DOC. */

/* ---------- 0. PETITS OUTILS ---------- */
const COFFRES_SEMAINE = { max: 3, forcer: false }; /* (forcer : la limite aussi dans le mode test, pour les essais au banc) */
const BUTIN_LABO = { pieces: 0.5 }; /* (la pièce de panoplie sur un mutant du labo : deux fois moins, 21-combat.js) */
const entreL = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const partieLabo = () => typeof lieu !== 'undefined' && lieu === 'donjon' && typeof combat !== 'undefined' && !!combat && combat.genre === 'donjon';
/* un boss du labo (chef de camp, spécimen d'une cuve, le Docteur) ne lâche plus rien lui-même : tout est dans son coffre (butin, 21-combat.js) */
const sansButinDirect = (mo) => partieLabo() && !!mo && !!(mo.chef || mo.specimen || (mo.d && mo.d.boss));

/* ---------- 1. LES COMPTEURS DE LA SEMAINE ---------- */
const PRIS_ESSAI = { cle: 'essai', n: {} };
function prisLabo() {
  if (typeof MULTI !== 'undefined' && MULTI.essai) return PRIS_ESSAI;
  const W = etatDonjonWab(), k = semaineDonjon();
  if (!W.pris || W.pris.cle !== k) { const n = {};
    try { const A = W.chefs; if (A && A.cle === k && Array.isArray(A.faits)) A.faits.forEach((nom) => { n['chef:' + (nom === 'Garou alpha' ? 'wabGarou' : 'wabGarde')] = 1; }); } catch (e) { /* rien */ } /* (le coffre d'un chef déjà pris cette semaine, l'ancienne règle) */
    W.pris = { cle: k, n }; }
  return W.pris;
}
const sansLimiteLabo = () => !COFFRES_SEMAINE.forcer && ((typeof MODE_TEST !== 'undefined' && MODE_TEST && typeof estAdmin === 'function' && estAdmin()) || (typeof MULTI !== 'undefined' && !!MULTI.essai)); /* (le mode test compte et affiche, sans bloquer : comme les victoires de la semaine) */
const nbPrisLabo = (id) => { try { return prisLabo().n[id] || 0; } catch (e) { return 0; } };
const epuiseLabo = (id) => !sansLimiteLabo() && nbPrisLabo(id) >= COFFRES_SEMAINE.max;
function compterPrisLabo(id) { const P = prisLabo(); P.n[id] = (P.n[id] || 0) + 1; return P.n[id]; }
const NOTE_PRIS = { n: 0 }; /* (le compte du coffre qu'on range, pour son message) */

/* ---------- LE BILAN DE LA PARTIE (rempli au fil de l'eau, lu à la fin : partie 7) ---------- */
let BILAN_L = null;
function photoGainsLabo() { const R = runes(); return { kamas: S_.kamas || 0, grange: Object.assign({}, S_.grange || {}), forge: R.forge || 0, parfaite: R.parfaite || 0, cristal: R.cristal || 0 }; }
function nouveauBilanLabo(E) { BILAN_L = { E, depart: photoGainsLabo(), coffres: {}, morts: 0, releves: 0, terre: {}, mortsDe: {}, relevesDe: {}, recus: {}, multi: typeof MULTI !== 'undefined' && !!MULTI.role, moi: typeof MULTI !== 'undefined' ? MULTI.moi : null }; return BILAN_L; }

/* ---------- 2. L'ILE : CHAQUE COFFRE ET CHAQUE RANG DE CAWOTTES, 3 FOIS PAR SEMAINE ---------- */
function appliquerEtatIleLabo() { /* à chaque entrée : tout est plein, sauf ce qui a déjà été pris 3 fois cette semaine */
  try { const W = etatDonjonWab(); if (W.ile) delete W.ile; } catch (e) { /* rien */ }
  butinLabo.recoltes.forEach((R, k) => { const vide = epuiseLabo('caw' + k); R.pret = vide ? 1e9 : 0; R.grp.visible = !vide; R.m.scale.setScalar(1); R.m.position.y = 0; });
  butinLabo.coffres.forEach((C, k) => { const vide = epuiseLabo('ile' + k); C.ouvert = vide; C.rang = null; if (C.ch) C.ch.rotation.x = vide ? -1.9 : 0; });
  return { coffres: [], champs: [] };
}
{ const ocS = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) {
    if (!C || C.ouvert) return ocS.apply(this, arguments);
    const k = butinLabo.coffres.indexOf(C), id = 'ile' + k;
    if (k >= 0 && epuiseLabo(id)) { C.ouvert = true; if (C.ch) C.ch.rotation.x = -1.9; return; } /* (déjà pris 3 fois : il reste ouvert et vide) */
    if (k >= 0) NOTE_PRIS.n = compterPrisLabo(id);
    try { return ocS.apply(this, arguments); } finally { NOTE_PRIS.n = 0; try { sauver(); } catch (e) { /* rien */ } } }; }
{ const rcS = recolterLabo; recolterLabo = function (R) {
    const E = donjonEtat; if (!E || !R || R.pret > E.t) return rcS.apply(this, arguments);
    const k = butinLabo.recoltes.indexOf(R), id = 'caw' + k;
    if (k >= 0 && epuiseLabo(id)) { R.pret = 1e9; R.grp.visible = false; return; }
    const r = rcS.apply(this, arguments);
    try { R.pret = 1e9; if (k >= 0) compterPrisLabo(id); sauver(); } catch (e) { /* rien */ } /* (une récolte par rang et par entrée : elle ne repousse plus pendant la partie) */
    return r; }; }

/* ---------- 3. LE COFFRE D'UN BOSS TOMBE AU SOL ---------- */
TEINTES_LABO.specimen = '#ff6fc0';
if (typeof OM_COUL !== 'undefined') OM_COUL['labo-specimen'] = [TEINTES_LABO.specimen, '#4a0f38', 'Coffre du labo'];
const COFFRES_SOL = []; /* { g, ch, ia, genre, type, id, x, y, z, salle, t, pris, anneau, E } */
const DIT_EPUISE = {};
function placeCoffreBoss(mo) { /* où il se pose : sur le sol de l'île, de la passerelle ou de la salle */
  let x = mo.x, z = mo.z, y = mo.m ? mo.m.position.y : 0; const s = typeof salleLaboDe === 'function' ? salleLaboDe(x, z) : null;
  if (s != null) { const S = SALLES_LABO[s], cx = DONJON.x + S.x, cz = DONJON.z + S.z, d = Math.hypot(x - cx, z - cz), dMax = S.R - 2.6; if (d > dMax) { x = cx + (x - cx) / d * dMax; z = cz + (z - cz) / d * dMax; } return { x, y: Y_SALLE, z, salle: s }; }
  const rampe = mo.lab ? mo.lab.mode === 'rampe' : (() => { const r = Math.hypot(x - DONJON.x, z - DONJON.z); let h = 0; try { h = hSolVu(x - DONJON.x, z - DONJON.z); } catch (e) { h = 0; } return r > LABO.R_IN - 0.5 && r < LABO.R_OUT + 0.5 && y - h > 1.5; })();
  if (rampe) return { x, y, z, salle: null };
  let lx = x - DONJON.x, lz = z - DONJON.z;
  try { if (!libreSolLabo(lx, lz, 0.6)) { for (let n = 1; n < 40; n++) { const b = n * 2.4, d = n * 0.3, ax = lx + Math.cos(b) * d, az = lz + Math.sin(b) * d; if (libreSolLabo(ax, az, 0.6)) { lx = ax; lz = az; break; } } } } catch (e) { /* rien */ }
  let h = y; try { h = hSolVu(lx, lz); } catch (e) { /* rien */ }
  return { x: DONJON.x + lx, y: h, z: DONJON.z + lz, salle: null };
}
function lacherCoffreBoss(mo, genre) {
  const E = donjonEtat; if (!E || !mo) return; const type = mo.type, id = (genre === 'chef' ? 'chef:' : 'spec:') + type, nom = COFFRES_SAC[genre === 'chef' ? 'chefLabo' : 'specLabo'].titre({ type });
  const haut = new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + (mo.haut || 2) + 0.6, mo.z);
  if (epuiseLabo(id)) { if (typeof chiffre === 'function') chiffre('Coffre déjà pris ' + COFFRES_SEMAINE.max + ' fois', haut, 'vol');
    if (!DIT_EPUISE[id]) { DIT_EPUISE[id] = true; toast('🎁 ' + nom + ' : tu l\'as déjà pris ' + COFFRES_SEMAINE.max + ' fois cette semaine. Il revient samedi.', 'or'); } return; }
  const rang = genre === 'chef' ? 'chef' : 'specimen', teinte = TEINTES_LABO[rang], ech = genre === 'chef' ? 1.5 : 1.35; let B = null;
  try { B = coffreLaboIA(rang, teinte, ech); } catch (e) { B = null; } if (!B) { try { B = coffreLaboOuverture(teinte, ech); } catch (e) { B = null; } }
  const Q = placeCoffreBoss(mo), K = { g: B ? B.g : null, ch: B ? B.ch : null, ia: !!(B && B.ia), genre, type, id, x: Q.x, y: Q.y, z: Q.z, salle: Q.salle, t: 0, pris: false, anneau: null, E, anim: B && B.anim, s0: B ? B.g.scale.x || 1 : 1 };
  if (!B) { prendreCoffreSol(K, true); return; } /* (sans modèle : droit dans le sac) */
  if (B.lum && B.lum.parent) B.lum.parent.remove(B.lum); /* (pas de lampe de plus dans la scène : elle ferait recompiler toutes les matières, un à-coup) */
  K.g.traverse((q) => { q.raycast = () => {}; if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } });
  const p = paysanMesh.position; K.g.position.set(K.x, K.y, K.z); K.g.rotation.y = Math.atan2(p.x - K.x, p.z - K.z); K.g.scale.setScalar(0.01 * K.s0);
  K.anneau = new T.Mesh(new T.RingGeometry(0.75, 1.0, 28), new T.MeshBasicMaterial({ color: teinte, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide })); K.anneau.rotation.x = -Math.PI / 2; K.anneau.position.set(K.x, K.y + 0.06, K.z); K.anneau.renderOrder = 2; K.anneau.raycast = () => {};
  scene.add(K.g); scene.add(K.anneau); COFFRES_SOL.push(K);
  if (typeof chiffre === 'function') chiffre('🎁 ' + nom, haut, 'butin'); son('quete');
  try { emettre(FX_VIF, 16, { x: K.x, y: K.y + 0.6, z: K.z, r: 0.4, dv: 3, haut: true, vie: [0.4, 0.8], taille: [0.14, 0.05], c: ['#ffffff', teinte, '#fff3c4'], grav: 6 }); } catch (e) { /* rien */ }
  toast('🎁 ' + nom + ' : il est tombé au sol, marche dessus pour le prendre.', 'or');
}
function retirerCoffreSol(K) { /* (le modèle généré partage sa forme et sa texture avec les autres coffres : on ne jette que ses matières ; la caisse en blocs et l'anneau sont à lui) */
  if (K.g) { if (K.ia) { if (K.g.parent) K.g.parent.remove(K.g); K.g.traverse((q) => { [].concat(q.material || []).forEach((m) => { if (m && m.dispose) m.dispose(); }); }); } else jeter(K.g); }
  if (K.anneau) jeter(K.anneau);
  K.g = K.anneau = null; }
function ditCoffrePris(K) { /* (03/12/2026, « quand on récupère un coffre au sol, mets une petite animation ou un petit texte pour confirmer », Mathieu) « ✓ Coffre ramassé ! » au-dessus du perso : il le suit 1,9 s, apparaît en grossissant puis s’efface */
  try { const nom = COFFRES_SAC[K.genre === 'chef' ? 'chefLabo' : 'specLabo'].titre({ type: K.type }), e = document.createElement('div'), q = new T.Vector3(); let t = 0;
    e.className = 'degat butin coffre-pris'; e.textContent = '✓ ' + nom + ' ramassé !'; (combat ? $('combat-zone') : zoneBulles).appendChild(e);
    effets.push((dt) => { t += dt; const p = paysanMesh.position, k = Math.min(1, t / 0.3); q.set(p.x, p.y + 2.6 + 0.7 * (1 - Math.pow(1 - k, 3)), p.z); versEcran(q, e);
      e.style.opacity = String(t < 0.12 ? t / 0.12 : Math.max(0, 1 - Math.max(0, t - 1.5) / 0.4)); e.style.transform = 'translate(-50%, -100%) scale(' + (1 + 0.45 * Math.max(0, 1 - t / 0.28)).toFixed(3) + ')'; if (t >= 1.9) { e.remove(); return true; } });
  } catch (e) { /* rien */ } }
function prendreCoffreSol(K, calme) {
  if (K.pris) return; K.pris = true; const type = K.genre === 'chef' ? 'chefLabo' : 'specLabo';
  NOTE_PRIS.n = compterPrisLabo(K.id);
  try { rangerCoffre(type, K.genre === 'chef' ? { type: K.type } : { type: K.type, rang: 'specimen' }, !!calme); } finally { NOTE_PRIS.n = 0; }
  try { sauver(); } catch (e) { /* rien */ }
  K.calme = !!calme; if (!K.g) return; if (!calme) { ditCoffrePris(K); son('quete'); try { pouf(K.x, K.y, K.z, 2.6, TEINTES_LABO[K.genre === 'chef' ? 'chef' : 'specimen']); emettre(FX_LUM, 22, { x: K.x, y: K.y + 0.7, z: K.z, r: 0.35, v: [0, 2.6, 0], dv: 1.2, vie: [0.6, 1.0], taille: [0.22, 0.04], c: ['#ffffff', TEINTES_LABO[K.genre === 'chef' ? 'chef' : 'specimen']], a: 0.95, frein: 0.4 }); } catch (e) { /* rien */ } }
  K.t = 0; /* (le couvercle s'ouvre, puis le coffre file vers le perso ; rangé sans bruit, il s'efface sur place : tickCoffresSol) */
}
function tickCoffresSol(dt) {
  if (!COFFRES_SOL.length) return; const E = donjonEtat, p = paysanMesh.position;
  for (let i = COFFRES_SOL.length - 1; i >= 0; i--) { const K = COFFRES_SOL[i]; if (K.E !== E || !K.g) { retirerCoffreSol(K); COFFRES_SOL.splice(i, 1); continue; }
    K.t += dt; if (K.anim) { try { K.anim(dt); } catch (e) { /* rien */ } }
    if (K.pris) { const k = Math.min(1, K.t / 0.4); if (K.ch) K.ch.rotation.x = -1.9 * k; if (K.anneau) { K.anneau.material.opacity = 0.6 * (1 - k); if (!K.calme) K.anneau.scale.setScalar(1 + 1.4 * k); }
      if (!K.calme) { /* (03/12/2026) ramassé en marchant dessus : le couvercle s’ouvre, le coffre saute, puis il file vers le perso en tournant et disparaît dans une gerbe à sa couleur */
        const D = 0.45, V = 0.5;
        if (K.t <= D) { const j = Math.min(1, K.t / D); K.g.scale.setScalar(K.s0 * (1 + 0.18 * Math.sin(j * Math.PI))); K.g.position.set(K.x, K.y + 0.35 * Math.sin(j * Math.PI / 2), K.z); }
        else { const u = Math.min(1, (K.t - D) / V), a = u * u, by = K.y + 0.35, cy = p.y + 1.2; K.g.position.set(K.x + (p.x - K.x) * a, by + (cy - by) * a + Math.sin(u * Math.PI) * 0.9, K.z + (p.z - K.z) * a); K.g.scale.setScalar(K.s0 * Math.max(0.05, 1 - 0.8 * a)); K.g.rotation.y += dt * 10;
          if (u >= 1) { try { const c = TEINTES_LABO[K.genre === 'chef' ? 'chef' : 'specimen']; emettre(FX_VIF, 18, { x: p.x, y: p.y + 1.2, z: p.z, r: 0.3, dv: 3.2, haut: true, vie: [0.35, 0.7], taille: [0.16, 0.04], c: ['#ffffff', c, '#fff3c4'], grav: 5 });
              emettre(FX_LUM, 10, { x: p.x, y: p.y + 1.0, z: p.z, r: 0.5, v: [0, 2.2, 0], dv: 0.6, vie: [0.5, 0.9], taille: [0.3, 0.05], c: ['#ffffff', c], a: 0.9, frein: 0.4 }); pouf(p.x, p.y, p.z, 2.2, c); son('kamas'); } catch (e2) { /* rien */ }
            retirerCoffreSol(K); COFFRES_SOL.splice(i, 1); } }
        continue; }
      K.g.position.y = K.y; if (K.t > 0.9) { const s = Math.max(0.01, 1 - (K.t - 0.9) / 0.35); K.g.scale.setScalar(K.s0 * s); } else K.g.scale.setScalar(K.s0); if (K.t > 1.25) { retirerCoffreSol(K); COFFRES_SOL.splice(i, 1); } continue; }
    const k = Math.min(1, K.t / 0.45), e = 1 - Math.pow(1 - k, 3), rebond = k < 1 ? Math.sin(k * Math.PI) * 0.7 : 0; K.g.scale.setScalar(K.s0 * Math.max(0.01, e)); K.g.position.y = K.y + rebond; /* (il jaillit du boss et retombe) */
    K.anneau.material.opacity = 0.4 + 0.25 * Math.sin(K.t * 4); K.anneau.scale.setScalar(1 + 0.08 * Math.sin(K.t * 4));
    if (Math.random() < dt * 4) { try { emettre(FX_LUM, 1, { x: K.x + (Math.random() - 0.5) * 0.9, y: K.y + 0.5, z: K.z + (Math.random() - 0.5) * 0.9, r: 0.05, v: [0, 1.1, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.14, 0.03], c: ['#ffffff', TEINTES_LABO[K.genre === 'chef' ? 'chef' : 'specimen']], a: 0.9, frein: 0.5 }); } catch (e2) { /* rien */ } }
    if (K.t < 0.6 || !E || E.arrivee) continue;
    if (Math.hypot(p.x - K.x, p.z - K.z) < 1.6 && Math.abs(p.y - K.y) < 2.5) { prendreCoffreSol(K); continue; }
    /* le coffre d'un spécimen resté dans une salle finie où l'on n'est pas (ou plus) : il vient tout seul, on n'y retournera pas */
    if (K.salle != null && E.salles[K.salle] && E.salles[K.salle].fini && !(E.perso && E.perso.mode === 'salle' && E.perso.i === K.salle) && K.t > 2) { toast('🎁 Le coffre du spécimen resté dans la salle te suit : il est dans ton sac.', 'or'); prendreCoffreSol(K, true); }
  }
}
function ramasserCoffresSol() { /* la partie finit (gagnée, perdue ou quittée) : ce qui est encore au sol part dans le sac */
  let n = 0; COFFRES_SOL.slice().forEach((K) => { if (!K.pris) { try { prendreCoffreSol(K, true); n++; } catch (e) { /* rien */ } } retirerCoffreSol(K); }); COFFRES_SOL.length = 0; return n; }
{ const glS = gagnerLabo; gagnerLabo = function (mo, R, titre) {
    if (R === LOOT_LABO.chef || R === LOOT_LABO.specimen) { try { lacherCoffreBoss(mo, R === LOOT_LABO.chef ? 'chef' : 'spec'); } catch (e) { console.warn('coffre du boss', e); } return; }
    return glS.apply(this, arguments); }; }
{ const rcB = rangerCoffre; rangerCoffre = function (type, d, calme) {
    if (!(type === 'labo' || type === 'chefLabo' || type === 'specLabo' || type === 'finLabo')) return rcB.apply(this, arguments);
    const r = rcB.call(this, type, d, true);
    try { const T0 = COFFRES_SAC[type], titre = T0 ? T0.titre(d || {}) : 'Coffre', n = NOTE_PRIS.n;
      if (BILAN_L) BILAN_L.coffres[titre] = (BILAN_L.coffres[titre] || 0) + 1;
      if (!calme) toast('🎁 ' + titre + ' : dans ton sac (Perso)' + (n ? ', ' + n + ' sur ' + COFFRES_SEMAINE.max + ' cette semaine' + (n >= COFFRES_SEMAINE.max && !sansLimiteLabo() ? ' (il revient samedi)' : '') : '') + '.', 'or'); } catch (e) { /* rien */ }
    return r; }; }
{ const pdS = partirDonjon; partirDonjon = function () { try { preparerCoffreLabo('chef').catch(() => {}); preparerCoffreLabo('specimen').catch(() => {}); } catch (e) { /* rien */ } return pdS.apply(this, arguments); }; }

/* ---------- 4. CE QU'IL Y A DANS LES COFFRES (tiré à l'ouverture, jamais la Prospection) ---------- */
/* kamas : ce que le joueur reçoit ; res : le nombre de ressources, réparties sur « types » sortes tirées au hasard ; cristal : [chance, de, à] */
const BUTIN_COFFRES_LABO = {
  spec: { kamas: [10000, 40000], res: [2, 8], types: [1, 3], forge: 0.35, parfaite: 0.03, cristal: [0.10, 1, 1], piece: 0.12, pieceRare: 0.01 },
  chef: { kamas: [25000, 90000], res: [4, 12], types: [2, 3], forge: 0.75, parfaite: 0.10, cristal: [0.15, 1, 1], piece: 0.15, pieceRare: 0.02 },
  fin: { kamas: [50000, 190000], res: [6, 20], types: [2, 4], forge: 1, parfaite: 0.15, cristal: [0.30, 1, 2], lunettes: 0.01, objet: 0.05, objetRare: 0.02 } };
/* les pièces de niveau 100 et plus déjà sorties, pour le coffre du labo : panoplies sorties (pas celles en version dev), les objets du labo, l'arme de ta classe */
function objetsNiv100(rare) {
  const cl = classeDe(), panoDev = (o) => { const P = typeof o.pano === 'number' ? PANOS[o.pano] : null; return !!(P && (P.dev || P.cache || P.niv > VAGUES_COMMUNES)); }; /* (VAGUES_COMMUNES : pas de pieces d'un palier que les autres n'ont pas) */
  return Object.keys(OBJETS).filter((id) => { const o = OBJETS[id]; if (!o || !(o.niv >= 100) || o.leg || o.dev || !!o.rare !== !!rare || panoDev(o)) return false;
    return o.arme ? o.classe === cl : true; });
}
function carteObjet(id) { const k = donnerObjet(id), o = OBJETS[id]; if (BILAN_OUVERTURE.objets) BILAN_OUVERTURE.objets.push(k); return { ico: iconeObjet(k), t: o.nom, brille: true, son: o.leg || o.rare ? 'niveau' : 'quete' }; }
const BILAN_OUVERTURE = { objets: null };
function tirerButinCoffre(T0, O) {
  O = O || {}; const G = S_.grange = S_.grange || {}, cartes = [];
  const kamas = kamasGagnes(Math.round(entreL(T0.kamas[0], T0.kamas[1]) / NERF_KAMAS)); S_.kamas += kamas; cartes.push({ ico: 'kama', n: kamas, t: 'kamas', son: 'kamas' });
  { const N = entreL(T0.res[0], T0.res[1]), nT = Math.max(1, Math.min(N, entreL(T0.types[0], T0.types[1]))), parts = Array(nT).fill(1), lot = {}; for (let i = nT; i < N; i++) parts[Math.floor(Math.random() * nT)]++;
    parts.forEach((n) => { let id = resHasardLabo(), g = 0; while (lot[id] && g++ < 8) id = resHasardLabo(); lot[id] = (lot[id] || 0) + n; });
    Object.keys(lot).forEach((id) => { G[id] = (G[id] || 0) + lot[id]; cartes.push({ ico: id, n: lot[id], t: nomRessources(id, lot[id]) }); }); }
  if (Math.random() < T0.forge) { runes().forge = (runes().forge || 0) + 1; cartes.push({ ico: 'rune-forge', n: 1, t: 'rune de forgemagie', son: 'quete' }); }
  if (O.parfaite || Math.random() < T0.parfaite) { runes().parfaite = (runes().parfaite || 0) + 1; cartes.push({ ico: 'rune-parfaite', n: 1, t: O.premier ? 'rune parfaite (première victoire)' : 'rune parfaite', brille: true }); }
  { const nC = O.cristal != null ? O.cristal : Math.random() < T0.cristal[0] ? entreL(T0.cristal[1], T0.cristal[2]) : 0;
    if (nC > 0 && typeof gagnerCristaux === 'function') { gagnerCristaux(nC); cartes.push({ ico: 'rune-cristal', n: nC, t: nC > 1 ? 'cristaux runiques' : 'cristal runique', brille: true }); } }
  /* la pièce du boss (coffre de spécimen, coffre de chef de camp) : sa version rare d'abord, sinon la pièce */
  if (T0.piece && O.type) { const L0 = (typeof OBJET_DU_MONSTRE !== 'undefined' && OBJET_DU_MONSTRE[O.type]) || [], u = Math.random();
    if (L0.length && u < T0.pieceRare + T0.piece) { const base = hasard(L0), id = u < T0.pieceRare && OBJETS[base + '-rare'] ? base + '-rare' : base; cartes.push(carteObjet(id)); } }
  /* le coffre du labo : les Lunettes du Docteur, une pièce de niveau 100 et plus, sa version rare */
  if (T0.lunettes && Math.random() < T0.lunettes) { try { const Lg = LEGENDAIRES.find((x) => x.boss === 'wabbenstein'), id = Lg ? idLeg(Lg) : 'leg-docteur'; if (OBJETS[id]) { cartes.push(carteObjet(id)); compter('legendaires'); } } catch (e) { /* rien */ } }
  if (T0.objetRare && Math.random() < T0.objetRare) { const L = objetsNiv100(true); if (L.length) cartes.push(carteObjet(hasard(L))); }
  if (T0.objet && Math.random() < T0.objet) { const L = objetsNiv100(false); if (L.length) cartes.push(carteObjet(hasard(L))); }
  return cartes;
}
const typeChefAncien = (d) => (d && d.type) || (d && d.nom === 'Garou alpha' ? 'wabGarou' : 'wabGarde'); /* (un coffre « de Garou alpha » rangé avant le 03/12/2026) */
COFFRES_SAC.chefLabo = { titre: () => 'Coffre de chef de camp', rar: () => 'epique', image: () => 'coffre-labo-chef',
  ouvrir: (d, fin) => { const cartes = tirerButinCoffre(BUTIN_COFFRES_LABO.chef, { type: typeChefAncien(d) }); sauver(); rendreHaut(); rendreGrange();
    montrerCoffreLabo(TEINTES_LABO.chef, 1.15, 'Coffre de chef de camp', 'Un chef de camp de l\'île du labo', cartes, fin); } };
COFFRES_SAC.specLabo = { titre: () => 'Coffre de spécimen', rar: () => 'rare', image: () => 'coffre-labo-specimen',
  ouvrir: (d, fin) => { const cartes = tirerButinCoffre(BUTIN_COFFRES_LABO.spec, { type: d && d.type }); sauver(); rendreHaut(); rendreGrange();
    montrerCoffreLabo(TEINTES_LABO.specimen, 1.08, 'Coffre de spécimen', 'Le spécimen d\'une cuve du labo', cartes, fin); } };
COFFRES_SAC.finLabo = { titre: () => 'Le coffre du labo', rar: (d) => (d.premier ? 'legendaire' : 'epique'), image: () => 'coffre-labo-fin',
  ouvrir: (d, fin) => { const cartes = tirerButinCoffre(BUTIN_COFFRES_LABO.fin, { parfaite: !!(d.premier || d.parfaite), premier: !!d.premier, cristal: d.cristal != null ? d.cristal : null }); sauver(); rendreHaut(); rendreGrange(); /* (premier : la rune parfaite sûre de la première victoire ; parfaite, cristal : un coffre rangé avant le 03/12/2026, déjà tiré) */
    montrerCoffreLabo(TEINTES_LABO.fin, 1.3, 'Le coffre du labo', d.sous || 'Les Wabbits sont libres !', cartes, fin); } };
/* dans le sac : les coffres identiques sur une seule ligne, « ×3 » ; « Ouvrir » ouvre le premier */
blocCoffresSac = function () {
  const L = listeCoffresSac(); if (!L.length) return '';
  const img = (C) => { if (COFFRES_SAC[C.type].image) return 'assets/icones/' + COFFRES_SAC[C.type].image(C.d) + '.png?v=' + VERSION_MODELES; const rar = COFFRES_SAC[C.type].rar(C.d), look = typeof lookCoffre === 'function' && rar !== 'normal' ? lookCoffre(rar) : rar === 'normal' ? 'ferme' : rar; return 'assets/icones/coffre-' + look + '.png?v=' + VERSION_MODELES; };
  /* les bons a part (06/12/2026, « sépare le bon des coffres pour que ça porte pas à confusion », Mathieu) : bloc « Coffres » avec « Tout ouvrir »,
     puis bloc « Bons », chacun avec « Activer » ; « Tout ouvrir » ne les touche jamais (toutOuvrirCoffres, 29zg) */
  const grouper = (L2) => { const G = []; L2.forEach((C) => { const titre = COFFRES_SAC[C.type].titre(C.d), src = img(C), g = G.find((x) => x.titre === titre && x.src === src); if (g) g.n++; else G.push({ titre, src, id: C.id, n: 1 }); }); return G; };
  const ligne = (g, bouton) => '<div class="fpc"><img src="' + g.src + '" alt=""><span>' + g.titre + (g.n > 1 ? ' <b class="fpc-n">×' + g.n + '</b>' : '') + '</span><button class="btn kamas mini" data-coffre-sac="' + g.id + '">' + bouton + '</button></div>';
  const Lc = L.filter((C) => C.type !== 'bon'), Lb = L.filter((C) => C.type === 'bon');
  return (Lc.length ? '<div class="fp-coffres"><h3>Coffres <small>' + Lc.length + ' à ouvrir</small></h3><div class="fpc-liste">' + grouper(Lc).map((g) => ligne(g, 'Ouvrir')).join('') + '</div>' +
      (Lc.length > 1 ? '<button class="btn kamas" data-coffres-tout="1">Tout ouvrir (' + Lc.length + ')</button>' : '') + '</div>' : '') +
    (Lb.length ? '<div class="fp-coffres fp-bons"><h3>Bons <small>à activer quand tu veux</small></h3><div class="fpc-liste">' + grouper(Lb).map((g) => ligne(g, 'Activer')).join('') + '</div></div>' : '');
};
{ const st = document.createElement('style'); st.textContent = '.fpc .fpc-n{color:var(--or);font-weight:900;margin-left:2px}.fp-coffres.fp-bons{background:linear-gradient(180deg,rgba(110,175,255,.18),rgba(110,175,255,.05));border-color:rgba(120,180,255,.55)}.fp-bons .fpc-liste{margin-bottom:0}.fp-bons h3 small{opacity:.8}'; /* (le bloc des bons en bleu, a part des coffres dores, 06/12/2026) */ document.head.appendChild(st); }
{ const pcS = prechargerCoffres; prechargerCoffres = function (L) { try { if (L.some((c) => c.type === 'specLabo')) preparerCoffreLabo('specimen').catch(() => {}); } catch (e) { /* rien */ } return pcS.apply(this, arguments); }; }

/* ---------- 5. LES CHEFS DE CAMP DE L'ILE : VIE -20 %, RECHARGES DE LEURS SORTS -15 % ---------- */
const CHEFS_ILE = { pv: 0.8, recharge: 0.85, kit: ['charge', 'bondit', 'seisme', 'galvanise'] };
{ const gmS = grandirMutant; grandirMutant = function (o, k, couleur, nom) { const r = gmS.apply(this, arguments);
    try { if (o && k === CHEF_LABO && o.refletM == null && !(typeof inviteMulti === 'function' && inviteMulti())) {
        o.pvMax = o.pv = Math.max(1, Math.round(o.pvMax * CHEFS_ILE.pv));
        const d = Object.assign({}, o.d); CHEFS_ILE.kit.forEach((c) => { if (typeof d[c] === 'number') d[c] = +(d[c] * CHEFS_ILE.recharge).toFixed(3); });
        Object.keys(d).forEach((c) => { const v = d[c]; if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.periode === 'number') d[c] = Object.assign({}, v, { periode: +(v.periode * CHEFS_ILE.recharge).toFixed(3) }); });
        o.d = d; } } catch (e) { /* rien */ }
    return r; }; }

/* ---------- 6. LA TOUCHE DE LA POTION, DANS SON INFOBULLE ---------- */
function touchePotionLabo() { try { if (typeof commandesJeu !== 'undefined' && commandesJeu.mode === 'manette') { const i = commandesJeu.manette.potion; return i != null ? 'bouton ' + (NOMS_BOUTONS[i] || '?') + ' de la manette' : ''; }
    const L = typeof tchListe === 'function' ? tchListe('potion').map((c) => libelleCode(c)).filter(Boolean) : ['H']; return L.length ? 'touche ' + L.join(' ou ') : ''; } catch (e) { return ''; } }
{ const mbS = majBoutonPotionLabo; majBoutonPotionLabo = function () { const r = mbS.apply(this, arguments);
    try { const b = document.getElementById('b-potion-labo'); if (b && !b.hidden) { const t = touchePotionLabo(), base = b.dataset.infoBase || (b.dataset.infoBase = b.dataset.info || ''), txt = base + (t ? ' Raccourci : ' + t + ' (Options, Commandes).' : ''); if (b.dataset.info !== txt) b.dataset.info = txt; } } catch (e) { /* rien */ }
    return r; }; }

/* ---------- 8. LA SALLE DU DOCTEUR : 2 DRONES AVEC LES 2 GARDES, PUIS UN GARDE TOUTES LES 30 S ---------- */
/* Ses renforts ne comptent pas comme ses créatures (o.escorteDoc, pas o.invoqueur) : son barrage de cawottes et ses créatures ne changent pas.
   Ils s'éteignent quand il tombe (capEscorteDoc). Aucun butin (o.invoque). Chez un invité, ils viennent du chef comme tous les monstres */
const ESCORTE_DOC = { drones: 2, garde: 30 };
function escorteDocteur(c) {
  if (typeof inviteMulti === 'function' && inviteMulti()) return; const S = SALLES_LABO[4], cx = DONJON.x + S.x, cz = DONJON.z + S.z, pt = (a, r) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  const docteur = () => c.monstres.find((o) => o.type === 'wabbenstein' && o.salle === 4 && o.etat !== 'mort');
  const entrer = (type, cote, rang) => { const D = docteur(); if (combat !== c || c.fin || !D || !MONSTRES[type]) return false; const garde = type !== 'wabDrone';
    const [x, z] = pt(ENTREE_SALLE + cote * (garde ? 0.5 : 0.75), S.R - (garde ? 3.4 : 5.2) - rang * 0.6), [dx, dz] = pt(ENTREE_SALLE + cote * 0.14, S.R - 1.2), [ox, oz] = pt(ENTREE_SALLE + cote * 0.1, S.R + 3);
    c.total++; if (donjonEtat && donjonEtat.salles[4]) donjonEtat.salles[4].n++;
    apparaitre(type, { x, z, apres: (o) => { if (garde) transmuter(o); else o.drone = true; o.lab = { mode: 'salle', i: 4 }; o.salle = 4; o.y = Y_SALLE; o.aggro = true;
      o.escorteDoc = D.id; o.invoque = true; o.horsService = true; o.ry = Math.atan2(cx - x, cz - z);
      if (garde) { o.dep = { x: dx, y: Y_SALLE, z: dz, friche: true, haut: 0.3, loin: { x: ox, z: oz, k: 0 } }; if (o.m) o.m.position.set(ox, Y_SALLE, oz); } /* (il entre par la porte, comme les deux premiers) */
      else { if (o.dep) { o.dep.x = x; o.dep.z = z; o.dep.y = Y_SALLE - 1.4; } try { pouf(x, Y_SALLE + 1.6, z, 1.1, '#8dff6a'); } catch (e) { /* rien */ } } } });
    return true; };
  setTimeout(() => { if (combat !== c || c.fin || !docteur()) return; for (let k = 0; k < ESCORTE_DOC.drones; k++) entrer('wabDrone', k % 2 ? 1 : -1, Math.floor(k / 2)); }, GARDES_DOCTEUR.delai + GARDES_DOCTEUR.n * GARDES_DOCTEUR.ecart + 300);
  let t = 0, n = 0; effets.push((dt) => { if (combat !== c || c.fin) return true; const E = donjonEtat; if (!E || !E.salles[4] || E.salles[4].fini) return true; if (!docteur()) return t > 4 ? true : (t += dt, false); /* (le Docteur met une demi-seconde à entrer) */
    t += dt; if (t < ESCORTE_DOC.garde) return false; t = 0; n++; if (entrer('wabGarde', n % 2 ? 1 : -1, 0)) { const txt = 'Un garde de plus entre dans le labo !'; toast(txt, 'alerte'); try { if (typeof chefMulti === 'function' && chefMulti()) evtMulti({ k: 'dire', t: txt, i: 4 }); } catch (e) { /* rien */ } } return false; });
}
{ const gdS = gardesDocteur; gardesDocteur = function (c) { const r = gdS.apply(this, arguments); try { escorteDocteur(c); } catch (e) { console.warn('escorte du Docteur', e); } return r; }; }
function capEscorteDoc(mo) {
  if (mo.escorteDoc == null || mo.etat !== 'actif' || !combat) return; const inv = combat.monstres.find((o) => o.id === mo.escorteDoc); if (inv && inv.etat !== 'mort') return;
  const y = mo.m.position.y; try { pouf(mo.x, y + 0.4, mo.z, 1.8, '#7dff5a'); chiffre('Hors service', new T.Vector3(mo.x, y + (mo.haut || 1.6) + 0.4, mo.z), 'vol'); } catch (e) { /* rien */ }
  mo.pv = 0; mo.etat = 'mort'; mo.t = 0; mo.m.visible = false; if (mo.barre) mo.barre.remove(); if (combat.cible === mo) combat.cible = null;
}
CAPACITES.unshift(capEscorteDoc);

/* ---------- 9. LES INVOCATIONS LAISSENT TRANQUILLES LES CAMPS AU REPOS ---------- */
/* Un camp au repos : il n'a pas vu le perso (ou il est rentré chez lui), et personne ne l'a blessé. Le Bouftou, le Dragonnet, la Bouture, la tourelle des
   Lunettes et le Craqueboule cherchent leur cible par plusProcheMonstre, depuis leur propre place : ils ne prennent plus un mutant au repos. Le perso, lui,
   vise toujours ce qu'il veut. Chez un invité, le chef dit quels monstres sont au repos (o.reposM, 29zs) */
let INVOC_CALME = 0;
const auReposLabo = (o) => { try { if (!o || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat) return false; if (o.refletM != null) return !!o.reposM;
    if (o.camp == null) return false; const st = donjonEtat.camps[o.camp]; return !!st && !st.actif && !(o.pv < o.pvMax); } catch (e) { return false; } };
{ const meS = memeEtageLabo; memeEtageLabo = function (o) { if (INVOC_CALME > 0 && auReposLabo(o)) return false; return meS.apply(this, arguments); }; }
{ const ppS = plusProcheMonstre; plusProcheMonstre = function (p) {
    if (!(typeof lieu !== 'undefined' && lieu === 'donjon' && typeof paysanMesh !== 'undefined' && paysanMesh && p !== paysanMesh.position)) return ppS.apply(this, arguments);
    INVOC_CALME++; try { return ppS.apply(this, arguments); } finally { INVOC_CALME--; } }; }

/* ---------- LA BOUCLE : l'état de l'île à la première image, les coffres au sol, le bilan, le Garou géant ---------- */
{ const tdS = tickDonjon; tickDonjon = function (dt) {
    try { const E0 = donjonEtat; if (E0 && !E0.butinPret && typeof lieu !== 'undefined' && lieu === 'donjon') { E0.butinPret = true; appliquerEtatIleLabo(); nouveauBilanLabo(E0); Object.keys(DIT_EPUISE).forEach((k) => delete DIT_EPUISE[k]); } } catch (e) { /* rien */ } /* (avant la boucle : l'île est construite, rien n'a encore été ramassé) */
    const r = tdS.apply(this, arguments);
    try { const E = donjonEtat; if (E && typeof lieu !== 'undefined' && lieu === 'donjon') {
        tickCoffresSol(dt || 0); suivreBilanLabo();
        if (!E.geantDit && !(typeof inviteMulti === 'function' && inviteMulti()) && combat && E.salles[4] && !E.salles[4].fini) { const L = combat.monstres, doc = L.find((o) => o.type === 'wabbenstein' && o.salle === 4);
          if (doc && doc.etat === 'mort' && L.some((o) => o.geantWab && o.etat !== 'mort')) { E.geantDit = true; const txt = 'Le Docteur est à terre, mais son Garou géant tient encore debout : abats-le pour libérer les Wabbits !'; toast(txt, 'alerte'); try { if (typeof chefMulti === 'function' && chefMulti()) evtMulti({ k: 'dire', t: txt }); } catch (e) { /* rien */ } } }
      } else if (COFFRES_SOL.length && !E) ramasserCoffresSol(); } catch (e) { /* rien */ }
    return r; }; }
{ const reS = recevoirEvt; recevoirEvt = function (P) { const vu = !!(P && P.s && MULTI_C.sVu[P.s]), r = reS.apply(this, arguments);
    try { if (P && !vu) { if (P.k === 'dire' && P.t && typeof inviteMulti === 'function' && inviteMulti() && (P.i == null || (donjonEtat && donjonEtat.perso && donjonEtat.perso.mode === 'salle' && donjonEtat.perso.i === P.i))) toast(echapper(P.t), 'alerte'); /* (P.i : seulement pour ceux qui sont dans cette salle) */
        if (P.k === 'debout' && P.par && BILAN_L) BILAN_L.relevesDe[P.par] = (BILAN_L.relevesDe[P.par] || 0) + 1; } } catch (e) { /* rien */ }
    return r; }; }

/* ---------- 7. LE RECAP DE FIN : LE GROUPE, ET CE QUE TU RAPPORTES ---------- */
/* Morts : chaque fois qu'un joueur tombe à terre (vu par tous, MULTI_C.terre). A relevé : chaque allié qu'il a relevé en restant près de lui (l'événement
   « debout » porte son nom). Dégâts : les tiens (c.st.inflige), ceux des alliés tels que ton jeu les a vus (c.histo.equipe). À la fin, chaque jeu envoie ses
   propres chiffres au groupe (message « bilan ») : le tableau se complète tout seul tant que la fenêtre est ouverte */
function suivreBilanLabo() { const B = BILAN_L; if (!B || typeof MULTI === 'undefined' || !MULTI.role) return; B.multi = true; B.moi = MULTI.moi;
  Object.keys(MULTI_C.terre).forEach((id) => { const t = !!MULTI_C.terre[id]; if (t && !B.terre[id]) B.mortsDe[id] = (B.mortsDe[id] || 0) + 1; B.terre[id] = t; }); }
{ const rmS = releverMoi; releverMoi = function (par) { const avant = typeof MULTI_C !== 'undefined' && !!MULTI_C.terre[MULTI.moi], r = rmS.apply(this, arguments);
    try { if (avant && par && BILAN_L && !MULTI_C.terre[MULTI.moi]) BILAN_L.relevesDe[par] = (BILAN_L.relevesDe[par] || 0) + 1; } catch (e) { /* rien */ } return r; }; }
const BILAN_RECU = { lignes: {}, cle: null };
function lignesGroupeLabo(B, c) { /* -> [{ id, nom, inflige, recus, morts, releves }] : moi d'abord, puis les autres */
  const L = [], moi = B.moi, pseudoDe = (id) => (B.noms && B.noms[id]) || 'Allié';
  L.push({ id: moi || 'moi', nom: 'Toi', inflige: Math.round(c.st.inflige || 0), recus: Math.round(c.st.recus || 0), morts: moi ? B.mortsDe[moi] || 0 : 0, releves: moi ? B.relevesDe[moi] || 0 : 0 });
  const EQ = (c.histo && c.histo.equipe) || {}, ids = Object.keys(B.noms || {}).filter((id) => id !== moi);
  ids.forEach((id) => { const nom = pseudoDe(id), R = BILAN_RECU.lignes[id]; L.push({ id, nom, inflige: R ? R.inflige : Math.round((EQ[nom] && EQ[nom].n) || 0), recus: R ? R.recus : null, morts: R ? R.morts : B.mortsDe[id] || 0, releves: R ? R.releves : B.relevesDe[id] || 0 }); });
  return L;
}
function htmlGroupeLabo(B, c) { const L = lignesGroupeLabo(B, c);
  return '<div class="bl-titre">Le groupe</div><table class="dc-table bl-table"><tr><th>Joueur</th><th>Dégâts</th><th>Dégâts reçus</th><th>Morts</th><th>Alliés relevés</th></tr>' +
    L.map((l) => '<tr' + (l.nom === 'Toi' ? ' class="bl-moi"' : '') + '><td>' + echapper(l.nom) + '</td><td>' + fmt(l.inflige) + '</td><td>' + (l.recus == null ? '…' : fmt(l.recus)) + '</td><td>' + l.morts + '</td><td>' + l.releves + '</td></tr>').join('') + '</table>'; }
function htmlRapporteLabo(B, c) {
  const D = B.depart, R = runes(), G = S_.grange || {}, L = [], img = (ico) => '<img src="assets/icones/' + ico + '.png?v=' + VERSION_MODELES + '" alt="">', ligne = (ico, n, t) => '<div class="bl-l">' + img(ico) + '<b>' + (n != null ? fmt(n) + ' ' : '') + '</b><span>' + t + '</span></div>';
  const dk = (S_.kamas || 0) - D.kamas; if (dk > 0) L.push(ligne('kama', dk, 'kamas'));
  const res = Object.keys(G).map((id) => [id, (G[id] || 0) - (D.grange[id] || 0)]).filter(([id, n]) => n > 0 && PAR_ID[id]).sort((a, b) => (b[0] === 'cawotte') - (a[0] === 'cawotte') || b[1] - a[1]);
  res.forEach(([id, n]) => L.push(ligne(PAR_ID[id].icone || id, n, nomRessources(id, n))));
  const df = (R.forge || 0) - D.forge, dp = (R.parfaite || 0) - D.parfaite, dc = (R.cristal || 0) - D.cristal;
  if (df > 0) L.push(ligne('rune-forge', df, df > 1 ? 'Runes de forgemagie' : 'Rune de forgemagie')); if (dp > 0) L.push(ligne('rune-parfaite', dp, dp > 1 ? 'Runes parfaites' : 'Rune parfaite')); if (dc > 0) L.push(ligne('rune-cristal', dc, dc > 1 ? 'Cristaux runiques' : 'Cristal runique'));
  const IMG = { 'Coffre de chef de camp': 'coffre-labo-chef', 'Coffre de spécimen': 'coffre-labo-specimen', 'Le coffre du labo': 'coffre-labo-fin' };
  Object.keys(B.coffres).forEach((titre) => { const rang = Object.keys(COFFRES_ILE_LABO).find((r) => COFFRES_ILE_LABO[r].nom === titre); L.push(ligne(IMG[titre] || 'coffre-labo-' + (rang && TEINTES_LABO[rang] ? rang : 'commun'), B.coffres[titre], titre + ' <small>à ouvrir dans ton sac</small>')); });
  const objets = (c.loot && c.loot.objets) || []; let pieces = ''; try { if (objets.length) pieces = '<div class="bl-pieces">' + lignesButin(objets, false, false) + '</div>'; } catch (e) { pieces = ''; }
  if (!L.length && !pieces) return '<div class="bl-titre">Ce que tu rapportes</div><p class="hdv-aide">Rien cette fois : ni coffre, ni cawotte, ni butin.</p>';
  return '<div class="bl-titre">Ce que tu rapportes</div><div class="bl-liste">' + L.join('') + '</div>' + pieces;
}
function poserRecapLabo(B, c) { const carte = document.getElementById('carte'); if (!carte || modaleOuverte !== 'donjon-fin') return; let z = carte.querySelector('.bilan-labo');
  if (!z) { const bas = carte.querySelector('.act-bas'), ancre = carte.querySelector('.detail-combat') || carte.querySelector('.recap-combat'); if (!ancre && !bas) return; z = document.createElement('div'); z.className = 'bilan-labo'; if (ancre) ancre.insertAdjacentElement('afterend', z); else bas.insertAdjacentElement('beforebegin', z); }
  z.innerHTML = (B.multi ? '<div id="bl-groupe">' + htmlGroupeLabo(B, c) + '</div>' : '') + htmlRapporteLabo(B, c);
  const bas = carte.querySelector('.act-bas'), sortir = bas && bas.querySelector('[data-montgolfiere="rentrer"]'); if (sortir) { sortir.textContent = 'Sortir du labo'; sortir.classList.remove('discret'); sortir.classList.add('kamas'); const re = bas.querySelector('[data-donjon="partir"]'); if (re) { re.classList.remove('kamas'); re.classList.add('discret'); } } /* (« un bouton à la fin de l'historique pour sortir », Mathieu) */
}
{ const st = document.createElement('style'); st.textContent = '.bilan-labo{margin:10px 0 4px}.bl-titre{font:400 1.05rem var(--f-titre);color:var(--or);margin:10px 0 6px}'
  + '.bl-table{width:100%}.bl-table td,.bl-table th{text-align:center}.bl-table td:first-child,.bl-table th:first-child{text-align:left}.bl-table tr.bl-moi td{color:#fff;font-weight:900}'
  + '.bl-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.bl-l{display:flex;align-items:center;gap:8px;background:#2b2d31;border:2px solid #3a3c42;border-radius:12px;padding:5px 9px;font:800 .82rem/1.2 var(--f-texte);color:#f1f2f4}'
  + '.bl-l img{width:30px;height:30px;object-fit:contain;flex:none}.bl-l b{color:var(--or);white-space:nowrap}.bl-l small{display:block;font:700 .68rem var(--f-texte);color:#9da2ab}.bl-pieces{margin-top:8px}'; document.head.appendChild(st); }
function envoyerBilanLabo(B, c) { try { if (!B || !B.multi || !MULTI.canal || !B.moi) return; const moi = B.moi;
    MULTI.canal.send({ type: 'broadcast', event: 'bilan', payload: { id: moi, cle: B.cle, inflige: Math.round(c.st.inflige || 0), recus: Math.round(c.st.recus || 0), morts: B.mortsDe[moi] || 0, releves: B.relevesDe[moi] || 0 } }).catch(() => {}); } catch (e) { /* rien */ } }
function recevoirBilanLabo(P) { if (!P || !P.id) return; if (typeof MULTI !== 'undefined' && P.id === MULTI.moi) return; BILAN_RECU.lignes[P.id] = { inflige: +P.inflige || 0, recus: +P.recus || 0, morts: +P.morts || 0, releves: +P.releves || 0 };
  try { const z = document.getElementById('bl-groupe'), F = BILAN_FIN; if (z && F && modaleOuverte === 'donjon-fin') z.innerHTML = htmlGroupeLabo(F.B, F.c); } catch (e) { /* rien */ } }
{ const bcS = brancherCombatMulti; brancherCombatMulti = function (ch) { bcS.apply(this, arguments); ch.on('broadcast', { event: 'bilan' }, ({ payload }) => { try { recevoirBilanLabo(payload); } catch (e) { /* rien */ } }); }; }
let BILAN_FIN = null;
{ const fdS = finDonjon; finDonjon = function (gagne, fuite) {
    const c = combat, E = donjonEtat, enJeu = !!(c && !c.fin && c.genre === 'donjon' && E), B = enJeu && BILAN_L && BILAN_L.E === E ? BILAN_L : null;
    if (B) { try { suivreBilanLabo(); B.noms = {}; if (typeof MULTI !== 'undefined' && MULTI.role) Object.keys(MULTI.presents || {}).forEach((id) => { const p = MULTI.presents[id]; if (p && (p.etat === 'donjon' || id === MULTI.moi)) B.noms[id] = p.pseudo || 'Allié'; }); } catch (e) { /* rien */ } }
    const r = fdS.apply(this, arguments);
    try { if (!enJeu || !c.fin) return r; /* (chez un invité qui tombe, la partie continue : rien n'a fini) */
      ramasserCoffresSol();
      if (B) { BILAN_L = null; BILAN_FIN = { B, c }; BILAN_RECU.lignes = {}; envoyerBilanLabo(B, c); if (!(typeof RELANCE !== 'undefined' && RELANCE.silencieux)) poserRecapLabo(B, c); }
      try { sauver(); } catch (e) { /* rien */ } } catch (e) { console.warn('recap du labo', e); }
    return r; }; }

/* ---------- 10. LES CERCLES AU SOL EPOUSENT LE RELIEF DE L'ILE ---------- */
/* (« pas mal de petits bugs d'affichage au niveau de la colline : les cercles de dégâts qui sont coupés ou pas en relief mais posés en l'air », Mathieu). Au labo,
   une zone était un disque plat à la hauteur de son centre, dessiné par-dessus tout : sur une pente, un côté flottait en l'air et l'autre traversait la colline.
   Sur le sol de l'île (pas dans une salle ni sur la passerelle, qui sont plates), chaque morceau de la zone est redécoupé fin et chacun de ses points se pose
   sur le terrain dessiné (hSolVu) ; il est caché par ce qui est devant lui, comme partout ailleurs. Pour l'œil seulement : la zone touche comme avant */
const DRAPE_LABO = { actif: true, pas: 0.55, leve: 0.07 }; /* (actif : false pour revoir les zones plates d'avant, au banc) */
function drapable(o, g) { try { if (!DRAPE_LABO.actif || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat || !g || !g.children.length) return false; if (typeof salleLaboDe === 'function' && salleLaboDe(o.x, o.z) != null) return false;
    const h = (x, z) => hSolVu(x - DONJON.x, z - DONJON.z), y0 = g.position.y - 0.07, hc = o.r ? h(o.x, o.z) : Math.max(h(o.x, o.z), h(o.x2, o.z2)); if (!isFinite(hc) || Math.abs(y0 - hc) > 0.6) return false; /* (une zone de la passerelle : bien au-dessus du terrain) */
    return true; } catch (e) { return false; } }
function finirGeo(geo, m) { const vieux = m.geometry; m.geometry = geo; if (vieux && vieux.dispose) vieux.dispose(); m.frustumCulled = false; m.material.depthTest = true; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -3; m.material.polygonOffsetUnits = -6; m.material.needsUpdate = true; }
function affinerZone(g) { const seg = (L) => Math.max(1, Math.ceil(L / DRAPE_LABO.pas));
  g.children.forEach((m) => { if (!m.isMesh || !m.geometry) return; const P = m.geometry.parameters || {}, type = m.geometry.type;
    if (/^Circle/.test(type)) finirGeo(new T.RingGeometry(0.001, P.radius, Math.min(72, Math.max(24, seg(2 * Math.PI * P.radius * ((P.thetaLength || Math.PI * 2) / (Math.PI * 2))))), Math.min(16, Math.max(3, seg(P.radius))), P.thetaStart || 0, P.thetaLength != null ? P.thetaLength : Math.PI * 2), m);
    else if (/^Ring/.test(type)) finirGeo(new T.RingGeometry(P.innerRadius, P.outerRadius, Math.min(72, Math.max(24, seg(2 * Math.PI * P.outerRadius * ((P.thetaLength || Math.PI * 2) / (Math.PI * 2))))), 1, P.thetaStart || 0, P.thetaLength != null ? P.thetaLength : Math.PI * 2), m);
    else if (/^Plane/.test(type)) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = b.max.x - b.min.x, hgt = b.max.y - b.min.y, geo = new T.PlaneGeometry(w, hgt, Math.min(10, seg(w)), Math.min(48, seg(hgt))); geo.translate((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, 0); finirGeo(geo, m); } });
}
function draperZone(g) { /* chaque point : sa place dans le monde (la rotation du groupe autour de la verticale, l'échelle du morceau), puis la hauteur du terrain */
  const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y), gx = g.position.x, gy = g.position.y, gz = g.position.z;
  g.children.forEach((m) => { if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return; const A = m.geometry.attributes.position, sx = m.scale.x, sy = m.scale.y, sz = m.scale.z || 1;
    for (let i = 0; i < A.count; i++) { const lx = A.getX(i) * sx, lz = -A.getY(i) * sy, wx = gx + lx * c + lz * s, wz = gz - lx * s + lz * c; let h = gy; try { h = hSolVu(wx - DONJON.x, wz - DONJON.z) + DRAPE_LABO.leve; } catch (e) { h = gy; } A.setZ(i, (h - gy) / sz); }
    A.needsUpdate = true; });
}
{ const zdS = zoneDanger; zoneDanger = function (o) { const d = zdS.apply(this, arguments);
    try { const g = d && d.g; if (o && g && g.parent && drapable(o, g)) { affinerZone(g); draperZone(g); effets.push(() => { if (!g.parent) return true; draperZone(g); return false; }); } } catch (e) { /* rien */ }
    return d; }; }

/* ---------- 10 bis. LE RESTE DE L'AFFICHAGE SUR LA COLLINE (« les sorts qui passent à travers la montagne », Mathieu) ---------- */
/* Pour l'œil seulement, et seulement sur le sol de l'île (jamais dans une salle, ni pour ce qui vole au-dessus de la passerelle) :
   - une flaque de mutagène était un disque plat, posé à la hauteur du point le plus haut sous elle : sur la pente, un côté flottait. Elle épouse le terrain, comme les zones ;
   - une onde de choc, une tache, des fentes, une cible ou un trait de braise au sol se couchent sur le plan qui colle au terrain sous eux (planSolLabo, comme l'ombre des monstres) ;
   - une flèche ou un tir qui vole reste au-dessus du sol dessiné : en visant par-dessus la butte, il la traversait ;
   - le trait de la Flèche perçante part à plat de l'arc : il suit maintenant la pente entre l'arc et le bout de sa portée. Ce qu'il touche ne change pas (c'est compté à plat). */
const PENTE_L = { N: new T.Vector3(), Q: new T.Quaternion(), HAUT: new T.Vector3(0, 1, 0), vol: 0.4 };
function surPenteLabo(x, z, y, marge) { try { if (!DRAPE_LABO.actif || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat) return false; if (typeof salleLaboDe === 'function' && salleLaboDe(x, z) != null) return false;
    const h = hSolVu(x - DONJON.x, z - DONJON.z); return isFinite(h) && Math.abs(y - h) < (marge || 0.5); } catch (e) { return false; } }
function coucherSurPente(m, R) { const P = planSolLabo(m.position.x - DONJON.x, m.position.z - DONJON.z, Math.max(0.4, R || 1)); PENTE_L.N.set(-P.a, 1, -P.b).normalize(); PENTE_L.Q.setFromUnitVectors(PENTE_L.HAUT, PENTE_L.N);
  m.quaternion.premultiply(PENTE_L.Q); m.position.y = P.c + P.haut + 0.06; m.userData.couche = true; }
{ const couche = (f, rayon) => function () { const n0 = scene.children.length, r = f.apply(this, arguments);
    try { for (let i = n0; i < scene.children.length; i++) { const m = scene.children[i]; if (m && (m.isMesh || m.isGroup) && !m.userData.couche && surPenteLabo(m.position.x, m.position.z, m.position.y - 0.06)) coucherSurPente(m, rayon(arguments)); } } catch (e) { /* rien */ }
    return r; };
  onde = couche(onde, (a) => a[3]); tacheSol = couche(tacheSol, (a) => a[3]); solFendu = couche(solFendu, (a) => a[3] * 0.9); cibleSol = couche(cibleSol, () => 1); braiseSol = couche(braiseSol, (a) => (a[3] || 0.7) * 0.6); }
/* les flaques de mutagène (27n, 27o) : la dernière posée épouse le terrain */
{ const fauxGroupe = (m) => ({ rotation: { y: 0 }, position: m.position, children: [m] });
  const draperFlaque = (n0, y0, mode) => { try { if (FLAQUES_FLUO.length <= n0) return; const F = FLAQUES_FLUO[FLAQUES_FLUO.length - 1], m = F && F.m; if (!m || m.userData.couche || (mode && mode !== 'sol') || !surPenteLabo(F.x, F.z, y0, 0.9)) return; /* (y0 : la hauteur de qui l'a posée ; la flaque, elle, est déjà remontée au point le plus haut sous elle, jusqu'à 2 m au-dessus du sol sur la pente raide) */
      const g = fauxGroupe(m); affinerZone(g); draperZone(g); m.userData.couche = true; } catch (e) { /* rien */ } };
  const ffS = flaqueFluo; flaqueFluo = function (mo) { const n0 = FLAQUES_FLUO.length, r = ffS.apply(this, arguments); if (mo) draperFlaque(n0, mo.m ? mo.m.position.y : 0, mo.lab && mo.lab.mode); return r; };
  const fmS = flaqueMut; flaqueMut = function (x, z, y) { const n0 = FLAQUES_FLUO.length, r = fmS.apply(this, arguments); draperFlaque(n0, y); return r; }; }
/* ce qui vole : jamais sous le sol dessiné */
function leverVolLabo(p) { try { if (!p || !DRAPE_LABO.actif || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat) return p; if (typeof salleLaboDe === 'function' && salleLaboDe(p.x, p.z) != null) return p;
    const h = hSolVu(p.x - DONJON.x, p.z - DONJON.z) + PENTE_L.vol; if (isFinite(h) && p.y < h && h - p.y < 5) p.y = h; } catch (e) { /* rien */ } return p; }
{ const ttS = traineeTir; traineeTir = function (type, p) { leverVolLabo(p); return ttS.apply(this, arguments); };
  const tfS = traineeFleche; traineeFleche = function (p) { leverVolLabo(p); return tfS.apply(this, arguments); }; }
/* le trait de la Flèche perçante (22-sorts.js, 29zd) : aussi haut au-dessus du sol au bout qu'à l'arc, et il passe la bosse du milieu */
function penteTraitLabo(de, fin) { try { if (!DRAPE_LABO.actif || typeof lieu === 'undefined' || lieu !== 'donjon' || !donjonEtat || !donjonEtat.perso || donjonEtat.perso.mode !== 'sol') return;
    const h = (v) => Math.max(0, hSolVu(v.x - DONJON.x, v.z - DONJON.z)), dy = de.y - h(de); if (!(dy > -0.5 && dy < 4)) return;
    const mi = de.clone().lerp(fin, 0.5), y = h(fin) + dy, bosse = de.y + (h(mi) + 0.45 - de.y) * 2; fin.y = Math.max(y, Math.min(bosse, y + 3)); } catch (e) { /* rien */ } }

/* ---------- 11. TES COFFRES DE LA SEMAINE, AVANT DE PARTIR (05/12/2026, Mathieu : « quand on ouvre l'interface pour lancer le donjon du labo, il faudrait que ça
   nous dise les coffres consommés, genre 1/3 boss spécimen, 3/4 rare etc., et le temps qu'il reste avant le reset des coffres qui repassent à 0/3 chaque semaine ») :
   le coffre du labo (les victoires), les coffres des chefs de camp et des spécimens, les 5 coffres de l'île, chacun « pris / 3 », et le temps jusqu'au samedi 0 h.
   Dans l'onglet Groupe des Contacts (d'où l'on lance le labo) et dans les fenêtres avant le départ (seul et en groupe). ---------- */
function resetLaboDans() { /* le temps jusqu'au changement de semaine (samedi 0 h, semaineDonjon) */
  try { const t0 = tempsReel(), k = semaineDonjon(t0); let a = t0, b = t0 + 8 * 864e5; if (semaineDonjon(b) === k) return null;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (semaineDonjon(m) === k) a = m; else b = m; } return b - t0; } catch (e) { return null; } }
const dureeJours = (ms) => { const m = Math.max(1, Math.round(ms / 60000)), j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mn = m % 60; return j ? j + ' j ' + h + ' h' : h ? h + ' h ' + String(mn).padStart(2, '0') : mn + ' min'; };
function htmlCoffresSemaineLabo() {
  try { const M = COFFRES_SEMAINE.max, pris = (id) => Math.min(M, nbPrisLabo(id)), S = reussitesDonjon(), V = DONJON_SEMAINE.max;
    const chip = (nom, k, max, cl) => '<span class="cl-chip ' + (cl || '') + (k >= max ? ' plein' : '') + '"><b>' + k + '/' + max + '</b>' + nom + '</span>';
    const chefs = [], specs = []; CAMPS_LABO.forEach((K) => K.L.forEach(([t, , ch]) => { if (ch === 'chef' && !chefs.includes(t)) chefs.push(t); }));
    SALLES_LABO.slice(0, 4).forEach((Sa, i) => { const t = Sa.L[0][0]; specs.push([t, i]); });
    const nIle = typeof PLACES_COFFRES_LABO !== 'undefined' ? PLACES_COFFRES_LABO.length : 5, r = resetLaboDans();
    const ligne = (titre, chips) => '<div class="cl-ligne"><span class="cl-t">' + titre + '</span><span class="cl-chips">' + chips + '</span></div>';
    return '<div class="cl-semaine"><div class="cl-tete"><b>🎁 Tes coffres cette semaine</b><span>' + (r != null ? 'tout repasse à 0 dans <b>' + dureeJours(r) + '</b> (samedi 0 h)' : 'tout repasse à 0 samedi') + '</span></div>' +
      ligne('Coffre du labo', chip('victoires', Math.min(V, S.n), V, 'labo')) +
      ligne('Chefs de camp', chefs.map((t) => chip(t === 'wabGarou' ? 'Garou alpha' : 'Chef des gardes', pris('chef:' + t), M, 'chef')).join('')) +
      ligne('Spécimens', specs.map(([t, i]) => chip('n°' + (i + 1) + ' ' + MONSTRES[t].nom, pris('spec:' + t), M, 'spec')).join('')) +
      ligne('Coffres de l’île', Array.from({ length: nIle }, (x, k) => chip('n°' + (k + 1), pris('ile' + k), M, 'ile')).join('')) +
      (sansLimiteLabo() ? '<p class="cl-note">Mode test : les coffres se comptent, sans bloquer.</p>' : '') + '</div>';
  } catch (e) { return ''; } }
{ const vgC = vueGroupe; vueGroupe = function () { const h = vgC.apply(this, arguments); try { if (typeof laboOuvert === 'function' && laboOuvert() && /data-multi-lancer|Le labo à plusieurs/.test(h)) return h + htmlCoffresSemaineLabo(); } catch (e) { /* rien */ } return h; }; }
function poserCoffresSemaineLabo() { try { const c = document.querySelector('#modale .carte') || document.getElementById('carte'); if (!c || c.querySelector('.cl-semaine')) return;
    const p = [...c.querySelectorAll('.hdv-aide')].find((x) => /🎁/.test(x.textContent)); const h = htmlCoffresSemaineLabo(); if (!h) return; if (p) p.insertAdjacentHTML('afterend', h); else { const e = c.querySelector('.hdv-aide'); if (e) e.insertAdjacentHTML('afterend', h); } } catch (e) { /* rien */ } }
{ const opl = ouvrirPrepaLabo; ouvrirPrepaLabo = function () { const r = opl.apply(this, arguments); if (modaleOuverte === 'labo-prepa') poserCoffresSemaineLabo(); return r; }; }
if (typeof ouvrirPrepaGroupe === 'function') { const opg = ouvrirPrepaGroupe; ouvrirPrepaGroupe = function () { const r = opg.apply(this, arguments); if (modaleOuverte === 'labo-prepa-groupe') poserCoffresSemaineLabo(); return r; }; }
