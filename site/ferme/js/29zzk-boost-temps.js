'use strict';
/* LE BOOST DU TEMPS (05/12/2026, Mathieu : « le temps qu'on met en x1,5 pour tout le monde devient la norme du temps ; tu peux laisser le sablier, le sablier
   servira pour acheter un boost pour faire accelerer le temps ; on donne plutot un boost de x2 avec un coupon ou autre a utiliser quand ils veulent, qui dure
   48 h reel, pas 48 h de jeu » ; au formulaire : « deux fois le normal », « on nous l'offre a la premiere connexion, pour les joueurs beta test », et le boost
   compte aussi pendant l'absence). La regle de l'horloge est dans 01-horloge.js (VITESSE_NORMALE, VITESSE_BOOST, boostTempsActif), l'absence dans 30-boucle.js.
   Le boost est au COMPTE, pas a une partie : S_.boostT = { coupons, fin, debut, offert } suit la partie en cours (prendrePartie, sansPartieActive, creation).
   fin, debut et offert sont de vraies heures en SECONDES (comme S_.vuReel) : l'horloge du jeu est en avance, et les recalages de dates d'une pause
   decalent tous les nombres en millisecondes de la sauvegarde (ils rallongeaient le boost, vu au banc le 05/12/2026). Pas d'achat pour l'instant : un coupon offert a chaque compte. */

/* hors essais (?test=1 en local) : le temps normal, ou le boost tant qu'il dure ; appele par le tick, toutes les 500 ms */
function synchroVitesse() {
  if (CURSEUR_LIBRE || !S_) return;
  const v = vitesseVoulue(), avant = horlogeJeu.vitesse(); if (avant === v) return;
  horlogeJeu.regler(v); if (typeof majVitesse === 'function') majVitesse();
  if (avant === VITESSE_BOOST && v === VITESSE_NORMALE && S_.boostT && S_.boostT.fin) toast('⌛ Ton boost du temps est fini : tout revient à la vitesse normale.', 'or');
}

const secReel = () => Math.round(heureReelle() / 1000);
const boostReste = () => Math.max(0, ((S_ && S_.boostT && S_.boostT.fin) || 0) * 1000 - heureReelle());
function boostDuree(ms) { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), r = m % 60; return h ? h + ' h ' + String(r).padStart(2, '0') + ' min' : r + ' min'; }

/* le coupon offert, une fois par compte (la premiere fois que la ferme tourne avec un perso) */
function offrirBoostTemps() {
  if (!S_ || !S_.perso || S_.boostT) return;
  S_.boostT = { coupons: 1, fin: 0, offert: secReel() }; sauver();
  const montrer = () => {
    if (!S_ || !S_.boostT || !(S_.boostT.coupons > 0)) return;
    if (modaleOuverte || combat || enAccueil || enPause || (typeof tuto !== 'undefined' && tuto.actif) || document.querySelector('.fete')) { setTimeout(montrer, 2000); return; }
    son('quete'); confettis(24);
    ouvrirModale('boost-temps', entete('Un boost du temps pour toi') + '<p style="font-size:.84rem;font-weight:700;margin:0 0 6px">Merci de tester la ferme pendant la bêta ! Voici un cadeau, à utiliser quand tu veux.</p>' +
      '<div class="art">' + ico('hud-sablier') + '<div><b>Boost du temps x2, 48 h</b><div class="desc">Pendant 48 vraies heures, tout va deux fois plus vite : cultures, Bouftous, Tofus, préparation des vagues et simus VSA. Les combats gardent leur vitesse. Il continue même quand tu n\'es pas là.</div></div><div></div></div>' +
      '<p style="font-size:.78rem;font-weight:700;color:#a9adb5;margin:8px 0 0">Tu le retrouves dans le sablier, en haut de l\'écran.</p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="btn" data-fermer>Plus tard</button><button class="btn kamas" data-boost-activer>Lancer mes 48 h</button></div>');
  };
  setTimeout(montrer, 1500);
}

function activerBoostTemps() {
  const B = S_ && S_.boostT; if (!B || !(B.coupons > 0) || boostTempsActif()) return false;
  B.coupons--; B.debut = secReel(); B.fin = B.debut + BOOST_TEMPS_DUREE / 1000; synchroVitesse(); sauver();
  toast('⌛ Boost du temps lancé : tout va deux fois plus vite pendant 48 h.', 'or'); return true;
}

/* le panneau du sablier (hors essais) : la vitesse, le boost en cours et son temps restant, ou le coupon a lancer */
function panneauBoostTemps() {
  const P = document.getElementById('vitesse-panneau'); if (!P || CURSEUR_LIBRE || !S_) return;
  const B = S_.boostT || {}, actif = boostTempsActif(), n = B.coupons || 0;
  const etat = actif ? '<div class="boost-etat on"><span>Boost x2 en cours</span><em>encore ' + boostDuree(boostReste()) + '</em></div>'
    : '<div class="boost-etat"><span>Vitesse normale</span><em>x1</em></div>';
  const coupon = actif ? '' : n > 0 ? '<button class="btn kamas boost-lancer" data-boost-activer>Lancer mon boost x2 (48 h)</button><small>' + (n > 1 ? 'Tu as ' + n + ' boosts en réserve.' : 'Tu as 1 boost en réserve.') + '</small>'
    : '<small>Pas de boost en réserve pour l\'instant.</small>';
  const html = '<b>Vitesse du temps</b>' + etat + coupon + '<small>Un boost x2 fait tout aller deux fois plus vite pendant 48 vraies heures : cultures, Bouftous, préparation des vagues, simus VSA. Les combats gardent leur vitesse. Il continue même quand tu n\'es pas là.</small>';
  if (P.dataset.html !== html) { P.innerHTML = html; P.dataset.html = html; }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-boost-activer]'); if (!b) return;
  e.stopPropagation(); if (activerBoostTemps() && modaleOuverte === 'boost-temps') fermerModale(); panneauBoostTemps();
});
setInterval(() => { const P = document.getElementById('vitesse-panneau'); if (P && !P.hidden) panneauBoostTemps(); }, 1000); /* (le temps restant, a la minute, tant que le panneau est ouvert) */
