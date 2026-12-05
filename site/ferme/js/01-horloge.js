'use strict';
/* BETA : la vitesse du temps, de x1 a x30 (le curseur du bandeau ; x50 avant le 12/10/2026 au soir, « mets max x30, retire le x50 », Mathieu). Une horloge de jeu remplace Date.now : tout ce qui se compte en temps
   (pousse, repas, preparation des vagues, raids, Tofus) va plus vite ; les combats, rythmes par l'affichage, gardent leur vitesse.
   L'avance prise est gardee d'une visite a l'autre, sinon les cultures rajeuniraient au rechargement. */
/* LE RYTHME (13/10/2026, apres l'etude du rythme : « ok alors commence a coder de cette maniere », Mathieu) : le x20 d'avant est la vitesse normale
   (depuis le 14/10/2026, c'est le x1 et toutes les durees du code sont ecrites en vraies minutes : voir LE TEMPS, plus bas). Puis, par Discord : « laisse le curseur, juste si le mode normal est en x20. Met le x20
   = normal, le x30 = x1,5, x40 = x2, et basta ». Le curseur va donc de x1 a x2 par pas de 0,5 ; jusqu'a x10 pour les tests (?test=1 en local, ?curseur=1).
   Une seule fois, au passage au rythme, l'avance et la vitesse de l'ancien curseur s'effacent (elles etaient comptees a l'ancienne minute) : les dates
   de la ferme se recalent toutes seules sur l'heure vraie (reprendreTemps). */
const CURSEUR_LIBRE = /[?&](test|curseur)=1/.test(location.search) && !/[?&]curseur=0/.test(location.search), VITESSE_MAX = CURSEUR_LIBRE ? 10 : 2; /* (curseur=0 : un test qui joue comme tout le monde) */
/* LE TEMPS NORMAL ET LE BOOST (05/12/2026, Mathieu : « le temps qu'on met en x1,5 pour tout le monde devient la norme du temps ; tu peux laisser le sablier,
   le sablier servira pour acheter un boost pour faire accelerer le temps ; on donne plutot un boost de x2 avec un coupon a utiliser quand ils veulent, qui dure
   48 h reelles » ; au formulaire : « deux fois le normal », « on nous l'offre a la premiere connexion, pour les joueurs beta test », le boost compte aussi pendant
   l'absence). Le curseur x1 / x1,5 / x2 (x2 jusqu'au niveau 50, x1,5 au plus ensuite) disparait : tout le monde joue a l'ancien x1,5, que le jeu affiche « x1 » ;
   un boost (S_.boostT, au niveau du compte, 29zzf-boost-temps.js) le double 48 vraies heures (l'ancien x3, affiche « x2 »). Les durees du code restent
   ecrites a l'ancien x1 (LE TEMPS, 02-donnees.js) : seule l'horloge va plus vite. Le curseur libre (?test=1 en local) garde ses x1 a x10 pour les essais. */
const VITESSE_NORMALE = 1.5, VITESSE_BOOST = 2 * VITESSE_NORMALE, BOOST_TEMPS_DUREE = 48 * 3600e3;
const heureReelle = Date.now.bind(Date); /* (la vraie horloge, prise avant que horlogeJeu ne remplace Date.now) */
const boostTempsActif = () => typeof S_ !== 'undefined' && !!S_ && !!S_.boostT && S_.boostT.fin * 1000 > heureReelle(); /* (fin : une vraie heure, celle de l'appareil, en SECONDES comme S_.vuReel : les recalages de dates d'une pause ne touchent que les millisecondes et laissent le boost a ses 48 vraies heures) */
const vitesseVoulue = () => boostTempsActif() ? VITESSE_BOOST : VITESSE_NORMALE;
const vitesseMaxi = () => CURSEUR_LIBRE ? VITESSE_MAX : vitesseVoulue();
const pasVitesse = (v) => Math.min(vitesseMaxi(), Math.max(1, Math.round(v * 2) / 2));
const horlogeJeu = (() => {
  const vrai = Date.now.bind(Date); let avance = 0, vitesse = 1, ancre = vrai();
  try { if (localStorage.getItem('ferme-horloge') !== 'rythme') { localStorage.removeItem('ferme-avance'); localStorage.removeItem('ferme-vitesse'); localStorage.setItem('ferme-horloge', 'rythme'); }
    avance = +localStorage.getItem('ferme-avance') || 0; vitesse = CURSEUR_LIBRE ? pasVitesse(+localStorage.getItem('ferme-vitesse') || 1) : VITESSE_NORMALE; } /* (hors essais : le temps normal ; le boost se pose des que la sauvegarde est la, synchroVitesse) */ catch (e) { /* rien */ }
  const jeu = () => { const t = vrai(); return t + avance + (t - ancre) * (vitesse - 1); };
  const fixer = () => { avance = jeu() - vrai(); ancre = vrai(); try { localStorage.setItem('ferme-avance', String(Math.round(avance))); } catch (e) { /* rien */ } };
  Date.now = jeu; setInterval(fixer, 2000); addEventListener('pagehide', fixer);
  return { reel: vrai, /* (la vraie horloge de l'appareil, sans l'avance du temps accelere : 30-boucle.js, reprendreTemps, 12/11/2026) */ vitesse: () => vitesse, regler(v) { fixer(); vitesse = pasVitesse(v); try { localStorage.setItem('ferme-vitesse', String(vitesse)); } catch (e) { /* rien */ } } };
})();
