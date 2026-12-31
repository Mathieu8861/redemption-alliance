'use strict';
/* ===================== L'ARENE (14/10/2026) =====================
   « tu peux creer les iles qu'on voulait dev », puis « arene a partir du 50 ; 3 par jour, mais la difficulte est elevee et tu paies un ticket ;
   celle que tu veux, allez go, developpe a fond » (Mathieu). L'ile de l'Arene (blender/arene-jeu.py), en montgolfiere depuis la ferme :
   des vagues sans fin, de plus en plus dures, avec les monstres des paliers deja battus, qui sortent par trois herses et foncent tous sur toi ;
   un boss toutes les 5 vagues, puis un souffle pour boire et manger. Chaque vague tenue rapporte de l'experience et un peu de kamas, chaque boss
   un coffre (des kamas, parfois une piece de ta panoplie, rarement des runes : voir vagueAreneTenue). Ton record de la semaine compte au classement de l'alliance (DAMOCLES/sql/068) ;
   pour l'honneur (le podium et ses primes retires le 14/10/2026). L'entree : un ticket, trois par jour. Pendant ce temps, ni vague ni simu VSA sur la ferme. */
/* L'ARENE DES LE NIVEAU 30 (02/12/2026, choix de Mathieu au formulaire, « Arene des le niveau 30 », pour couper le long tunnel du niveau 26 au niveau 49 ; 50 avant) :
   le ticket suit, 5 000 kamas au niveau 30 et 7 500 au niveau 40 (a peu pres trois vagues et demie de ce niveau, comme les 10 000 du niveau 50). Rien d'autre a
   regler : les monstres ont deja la force du dernier boss battu (nArene), les kamas sont une part du ticket et l'XP une part du niveau. La forgemagie, elle, reste
   au niveau 50 (NIV_FORGE, 02-donnees.js) */
const NIV_ARENE = 30, ENTREES_ARENE = 1, /* (1 par jour depuis le 06/11/2026, « l'Arene maintenant on peut la faire 1 fois par jour », Mathieu ; 3 avant) */ ARENE = new T.Vector3(240, 0, 0), ROT_ARENE = Math.PI / 4, R_ARENE = 12.2; /* (9,2 avant le 30/10/2026 : « agrandis un peu l'arene, de quelques cases de diametre », Mathieu ; 3 cases de plus, blender/arene-ile.py) */ /* (le podium et ses primes retires le 14/10/2026 : « oublie-le, si on a personne Moon va gagner les 100k », Mathieu) */
/* LE TICKET SELON LE NIVEAU (09/11/2026, « augmente le prix du ticket de l'Arene : 10k au niveau 50, 20k au 60, 35k au 70, 50k au 80, 70k au 90 », Mathieu ;
   10 000 pour tous avant) : par tranche de 10 niveaux, au niveau du perso au moment d'entrer */
/* un mot, une fois, a ceux qui sont deja entre le niveau 30 et le 49 le jour du changement (les autres l'apprennent par la fenetre du niveau 30) */
function annoncerArene30() { if (!S_ || !S_.perso || S_.arene30Vue || combat || enAccueil || (typeof tuto !== 'undefined' && tuto.actif)) return; S_.arene30Vue = 1; const l = niveau(S_.xp);
  if (l >= NIV_ARENE && l < 50 && !(S_.arene && S_.arene.parties)) toast('Nouveau : l\'Arène ouvre maintenant dès le niveau ' + NIV_ARENE + '. Vas-y en montgolfière !', 'or'); }
const PALIERS_TICKET_ARENE = [[90, 70000], [80, 50000], [70, 35000], [60, 20000], [50, 10000], [40, 7500], [0, 5000]];
const ticketArene = () => ticketDeNiveau(niveau(S_.xp)), ticketDeNiveau = (l) => (l >= 100 ? 95000 + 25000 * Math.floor((l - 100) / 10) : PALIERS_TICKET_ARENE.find(([n]) => l >= n)[1]); /* (14/11/2026, « et si quelqu'un fait vague 100 dans 3 mois ? », Mathieu : au-dela du 90 le ticket ne bougeait plus, ni les kamas de l'Arene ; maintenant 95 000 au niveau 100, puis +25 000 tous les 10 niveaux) */
const PORTES_ARENE = [[0, -1], [-1, 0], [1, 0]].map(([dx, dz]) => { const d = new T.Vector3(dx, 0, dz).applyAxisAngle(new T.Vector3(0, 1, 0), ROT_ARENE); return { x: ARENE.x + d.x * 11.9, z: ARENE.z + d.z * 11.9, ox: ARENE.x + d.x * 14.6, oz: ARENE.z + d.z * 14.6 }; }); /* les trois herses : le fond, la gauche, la droite */
let ileArene = null, areneSuite = false;
/* LES CROCHETS DES CARTES DE L'ARENE (25/11/2026) : le colisee par defaut (un cercle, sans obstacle) ; le temple de la jungle les reprend quand il est tire
   (28b-arene-temple.js). dansArene : un point ou l'on peut se tenir (solSort) ; bornerArene : le perso ramene dans l'arene a chaque pas ; cheminArene : le chemin
   du perso au clic (null : on ne bouge pas) ; pasMonstreArene : le prochain point d'un monstre (null : tout droit) ; bornerMonstresArene : les monstres hors du decor */
function dansArene(x, z) { return Math.hypot(x - ARENE.x, z - ARENE.z) < R_ARENE - 0.5; }
function bornerArene(x, z) { return [x, z]; }
function cheminArene(x, z) { return Math.hypot(x - ARENE.x, z - ARENE.z) < R_ARENE ? [{ c: paysanMesh.userData.cellule, x, z }] : null; }
function pasMonstreArene() { return null; }
function bornerMonstresArene() { /* rien au colisee */ }
const RUNE_COFFRE = 0.02, RUNE_PARFAITE_COFFRE = 0.02, PIECE_COFFRE = 0.3, ITEM_MONSTRE_ARENE = 0.0025, /* (0,5 avant le 19/10/2026) */ JET_ARENE = 0.5; /* (simule sur la ferme de Moon, Osamodas 65, 9 a 12 vagues : environ 6 500 kamas pour un ticket de 10 000, 0,1 niveau, une demi-rune et 0,4 piece par entree) */ /* (14/10/2026, Mathieu : « faut pas donner gratos les recompenses », « sois moins gentil » ; la Prospection augmente runes et pieces, comme tout butin) */
const runeParMonstre = (k) => k < 3 ? 0 : k < 10 ? 0.001 : k < 15 ? 0.0025 : 0.005; /* plus on va loin, plus les monstres lachent de runes (moitie moins depuis le 19/10/2026 : 0,2, 0,5 et 1 % avant) */
function etatArene() { S_.arene = S_.arene || { record: 0, semaines: {}, parties: 0 }; if (!S_.arene.semaines) S_.arene.semaines = {}; const j = jourJeu(); if (S_.arene.jour !== j) Object.assign(S_.arene, { jour: j, entrees: 0 }); return S_.arene; }
const semaineJeu = (t) => { const d = new Date(t == null ? tempsReel() : t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const s1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-S' + String(1 + Math.round(((d - s1) / 864e5 - 3 + (s1.getDay() + 6) % 7) / 7)).padStart(2, '0'); }; /* (la semaine ISO, du lundi au dimanche) */
const recordSemaine = (sem) => etatArene().semaines[sem || semaineJeu()] || 0;
const entreesMax = () => ENTREES_ARENE * (typeof pepiActif === 'function' && pepiActif() ? PEPI.entrees : 1); /* (le Pepipass, 29zzzs : deux par jour) */
const entreesPrises = () => (entreesMax() > 1 ? 'Tes ' + entreesMax() + ' entrées du jour sont prises' : 'Ton entrée du jour est prise') + ' : l\'Arène te rouvre demain.';
const entreesRestantes = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST ? 99 : Math.max(0, entreesMax() - (etatArene().entrees || 0))); /* (26/11/2026, « donne-moi la possibilite d'en jouer plusieurs, j'ai la limite a 1 par jour en mode test, c'est chiant », Mathieu : sans limite dans le mode test) */
/* (14/11/2026, « au prorata des niveaux », Mathieu : « 1 prix de ticket arrive a la vague 20 ». Le ticket monte avec le niveau (10 000 au 50, 70 000 au 90), les kamas
   de l'Arene, eux, restaient ceux des vagues 51 a 69 : environ 15 000 pour 20 vagues a tous les niveaux. Maintenant chaque vague k rapporte 2,5 % du ticket de ton
   niveau d'entree, +5 % par vague (apres la baisse de 10 %) ; avec les coffres des boss (deux fois la vague, toutes les 5), 20 vagues tenues rendaient le ticket : c'etait trop, voir le reglage ci-dessous) */
const PART_TICKET_ARENE = 0.0132, pasArene = (k) => 1 + 0.05 * (Math.min(k, 20) - 1) + 0.1 * Math.max(0, k - 20); /* (puis, le meme jour : « vague 20 met 0,5 pas 1 ; reflechis jusqu'a la vague 60, les gens commencent a etre niveau 90 full stuff », Mathieu, courbe B choisie au formulaire :
   1,2 % du ticket a la vague 1 (apres la baisse de 10 %), +5 % par vague jusqu'a la 20e, puis +10 % par vague. Coffres compris : 0,5 ticket a la 20e, rembourse vers la 31e,
   1,5 ticket a la 40e, 3,2 a la 60e. La meme regle pour tous les niveaux : l'ancien calcul (les vagues 51 a 69, KAMAS_ARENE) ne sert plus) */
/* LA FORET ADOUCIE DANS L'ARENE (21/11/2026, retour de Yannick : « tu te retrouves a aller plus loin en arene avec des vieux Bworks qu'au niveau 100 quand la
   famille de l'Ancestral vient te peter les rotules », « foret adoucie », choix de Mathieu au formulaire) : dans l'Arene seulement, la famille du palier 10
   (la Foret des Abraknydes) a 25 % de vie et de degats en moins, une seule famille de la foret par vague, et la nuit de la foret ne tombe plus (21-combat.js) */
const ARENE_FORET = 0.75;
const multArene = (k) => 1 + 0.08 * Math.max(0, k - 20); /* au-dela de la vague 20, les monstres grossissent encore de 8 % par vague */
let forceBossArene = 1; /* (20/10/2026, « les boss, je les ai trouves trop faciles », Mathieu : a pleine force ; la moitie datait du temps ou tout le monde affrontait le boss de la vague 55) */
/* LES BONUS DE L'ARENE (20/10/2026, Mathieu : « tous les 10 niveaux de vague, qu'on puisse choisir un petit bonus : +10 agilite, +10 puissance, +10 esquive,
   +1 % de vol de vie ») : apres le boss de la 10e, de la 20e..., trois bonus au hasard ; tu en choisis un, il dure jusqu'a la fin de la partie et se cumule */
const TR_CARTE = 'stroke="#3b2a1a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'; /* (le trait des dessins des cartes) */
/* LES CARTES EN % DU TOTAL (26/11/2026, « parle directement en % bonus, ca rajoute un bonus sur le total en Arene ; sinon le bonus est nul », puis « pour la maj palier 11
   on va rajouter de nouvelles cartes et up certaines », Mathieu) : avec le palier 11 (p11Ouvert : sa sortie, ou le mode test), Rage et Mains rapides donnent +10 % du
   total chacune (03-equipements.js) et les cartes affichent effetP11 / txtP11 ; sinon, comme avant (+10 Puissance, +10 Agilite) */
const CARTE_PCT = { puissance: 0.1, agilite: 0.1 }, cartesArenePct = () => typeof p11Ouvert === 'function' && p11Ouvert();
const effetCarte = (B) => (cartesArenePct() && B.effetP11) || B.effet, texteCarte = (B) => (cartesArenePct() && B.txtP11) || B.txt;
const BONUS_ARENE = {
  puissance: { nom: 'Rage de l\'arène', c: ['#e07c0a', '#9a4f06', '#ffe2b8'], effet: '+10 Puissance', txt: '1 Puissance = 1 % de dégâts : +10 % sur tes coups et tes sorts', effetP11: '+10 % de dégâts', txtP11: 'sur tous tes dégâts, coups et sorts',
    svg: `<g ${TR_CARTE}><path d="M60 6 69 27 91 18 80 39 104 47 80 54 89 77 66 64 52 86 49 62 24 70 37 50 14 37 38 32 33 9 51 24Z" fill="#ffd04a"/>
      <path d="M68 12 45 50h15l-9 30 30-42H65l10-26Z" fill="#e07c0a"/></g><path d="M66 20 53 44" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <g fill="#fff6d8" ${TR_CARTE}><circle cx="20" cy="18" r="3"/><circle cx="102" cy="76" r="3"/></g>` },
  agilite: { nom: 'Mains rapides', c: ['#2f9a8a', '#1d6a5e', '#c9efe6'], effet: '+10 Agilité', txt: '1 Agilité = 0,5 % de vitesse d\'attaque : +5 %, tu frappes plus vite', effetP11: '+10 % de vitesse d\'attaque', txtP11: 'tu frappes et tires 10 % plus souvent',
    svg: `<g ${TR_CARTE}><path d="M98 8C66 10 40 32 32 66l-6 16 12-8c32-6 56-32 60-66Z" fill="#9fe0d2"/><path d="M96 10 30 78" fill="none"/>
      <path d="M78 22l-10 3M66 34l-12 2M56 46l-12 1M84 30l-2 10M72 44l-2 10" fill="none" stroke-width="2.4"/></g>
      <g stroke="#2f9a8a" stroke-width="4.5" stroke-linecap="round"><path d="M10 30h20M4 46h22M12 62h14"/></g>` },
  vita: { nom: 'Second souffle', c: ['#d9443a', '#8e2a24', '#ffd2cc'], effet: '+10 % de PV max', txt: 'ta vie maximale grimpe, et tu regagnes la différence',
    svg: `<g ${TR_CARTE}><path d="M60 82C30 64 18 48 18 33c0-12 10-21 21-21 9 0 17 6 21 14 4-8 12-14 21-14 11 0 21 9 21 21 0 15-12 31-42 49Z" fill="#e8504a"/></g>
      <path d="M60 34v24M48 46h24" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M30 28c0-6 4-9 9-9" stroke="#ffb3a8" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g ${TR_CARTE} fill="#ff8f86"><path d="M104 22c-6-4-8-7-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-2 6-8 10Z"/><path d="M14 72c-5-3-7-6-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 2-2 5-7 8Z"/></g>` },
  esquive: { nom: 'Esquive', c: ['#6f8fb8', '#3f5a80', '#dbe6f5'], effet: '10 % d\'esquive', txt: 'une chance d\'éviter chaque coup (50 % au plus)',
    svg: `<path d="M14 70C30 86 66 88 96 70" stroke="#6f8fb8" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="9 7"/>
      <g ${TR_CARTE}><path d="M40 28h20v26l20 6c8 2 10 8 8 14H38Z" fill="#a8693a"/><path d="M38 66h50v8H38Z" fill="#6a4426"/><path d="M40 28h20v8H40Z" fill="#d9a46a"/>
      <path d="M112 16H64" fill="none"/><path d="M64 10 50 16l14 6Z" fill="#dfe6ec"/><path d="M112 16l6-6M112 16l6 6M106 16l6-6M106 16l6 6" fill="none" stroke-width="2.4"/></g>
      <g stroke="#3f5a80" stroke-width="3" stroke-linecap="round"><path d="M22 38h10M18 48h12M24 58h8"/></g>` },
  vol: { nom: 'Vol de vie', c: ['#a8324a', '#6e1c2e', '#f6c9d2'], effet: '1 % de vol de vie', txt: 'tes coups te soignent de 1 % des dégâts infligés',
    svg: `<g ${TR_CARTE}><path d="M34 10c10 16 16 26 16 36a16 16 0 0 1-32 0c0-10 6-20 16-36Z" fill="#d0243a"/>
      <path d="M86 70C70 60 64 52 64 44c0-7 5-12 11-12 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 5 11 12 0 8-6 16-22 26Z" fill="#e8504a"/></g>
      <path d="M28 40c0-6 3-11 6-15" stroke="#ff9aa4" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M40 66c10 14 30 16 40 10" stroke="#a8324a" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="6 5"/><path d="M76 70l9 5-9 5" fill="none" stroke="#a8324a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` },
  foule: { nom: 'Chouchou de la foule', c: ['#e0a31e', '#93690c', '#ffeab0'], effet: '+10 % de vie par vague', txt: 'la foule te soigne davantage à chaque vague tenue',
    svg: `<g ${TR_CARTE}><path d="M14 90c0-14 7-22 16-22s16 8 16 22Z" fill="#7b4fc9"/><path d="M44 90c0-16 7-26 16-26s16 10 16 26Z" fill="#2f9a8a"/><path d="M74 90c0-14 7-22 16-22s16 8 16 22Z" fill="#d9443a"/>
      <circle cx="30" cy="58" r="10" fill="#f6c99a"/><circle cx="60" cy="52" r="11" fill="#f6c99a"/><circle cx="90" cy="58" r="10" fill="#f6c99a"/>
      <path d="M20 72 12 52M40 72l6-18M50 66l-8-22M70 66l8-22M80 72l-6-18M100 72l8-20" fill="none"/></g>
      <g fill="#ffd04a" ${TR_CARTE} stroke-width="2.4"><path d="M60 6l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/><path d="M22 18l2 5 5 .5-4 3.5 1 5-4-2.5-4 2.5 1-5-4-3.5 5-.5Z"/><path d="M98 16l2 5 5 .5-4 3.5 1 5-4-2.5-4 2.5 1-5-4-3.5 5-.5Z"/></g>` },
  recharge: { nom: 'Concentration', c: ['#3a7fc1', '#24527e', '#cfe4f6'], effet: 'Sorts 15 % plus vite', txt: 'tes sorts se rechargent plus vite',
    svg: `<path d="M22 54A40 40 0 0 1 92 24" stroke="#3a7fc1" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M86 14l8 11-13 3" fill="none" stroke="#3a7fc1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g ${TR_CARTE}><path d="M46 18h28c0 18-12 22-12 28s12 10 12 28H46c0-18 12-22 12-28s-12-10-12-28Z" fill="#e8f5fd"/>
      <path d="M50 24h20c-2 8-8 11-10 14-2-3-8-6-10-14Z" fill="#f2b630"/><path d="M48 72c2-8 8-10 12-12 4 2 10 4 12 12Z" fill="#f2b630"/>
      <path d="M40 12h40v7H40ZM40 73h40v7H40Z" fill="#8a5634"/></g>
      <g fill="#fff6d8" ${TR_CARTE} stroke-width="2.2"><path d="M100 60l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><path d="M18 76l1.6 4.4 4.4 1.6-4.4 1.6L18 88l-1.6-4.4L12 82l4.4-1.6Z"/></g>` },
  butin: { nom: 'Flair', c: ['#3f8a22', '#275a14', '#d6efc6'], effet: '+20 Prospection', txt: '1 Prospection = 1 % de butin : +20 % de pièces, runes et ressources', effetP11: '+20 % de butin', txtP11: 'pièces, runes et ressources',
    svg: `<g ${TR_CARTE}><path d="M50 44c-2 14-8 26-18 36" fill="none" stroke-width="4.5"/>
      <g transform="translate(50 42)">${[45, 135, 225, 315].map((r, i) => '<path transform="rotate(' + r + ')" d="M0 0C-4-6-17-9-17-18a8.5 8.5 0 0 1 17-3 8.5 8.5 0 0 1 17 3C17-9 4-6 0 0Z" fill="' + (i % 2 ? '#4fa32e' : '#5fb73a') + '"/>').join('')}</g>
      <circle cx="50" cy="42" r="3.5" fill="#3f8a22"/></g>
      <g ${TR_CARTE}><circle cx="88" cy="70" r="13" fill="#f2b630"/><circle cx="102" cy="58" r="11" fill="#f6c94a"/></g>
      <path d="M85 64v12M85 70l5-5M85 70l5 5M99 53v10M99 58l4-4M99 58l4 4" stroke="#9a6a14" stroke-width="2.4" stroke-linecap="round" fill="none"/>` },
};
const DOS_CARTE = `<svg viewBox="0 0 120 120"><g stroke="#3b2a1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="60" cy="60" r="44" fill="#ffd65a"/><circle cx="60" cy="60" r="34" fill="#8e2a3a"/>
  <path d="M34 36 78 80M86 36 42 80" stroke="#fffaf0" stroke-width="9"/><path d="M34 36 78 80M86 36 42 80" stroke="#3b2a1a" stroke-width="3" fill="none"/>
  <path d="M74 84l10-4-4 10ZM46 84l-10-4 4 10Z" fill="#f2b630"/></g></svg>`;
const bonusA = () => (combat && ((combat.genre === 'arene' && combat.arene && combat.arene.bonus) || combat.bonusAmbre)) || null; /* (les bonus pris dans cette partie) */
/* LA PROSPECTION DANS L'ARENE (07/11/2026, « a la limite la prospection compte pas en arene ? », puis « parfait » pour le juste milieu, Mathieu ; Madazoo, 157 de Prospection,
   avait 8 runes en 31 vagues) : celle de l'equipement ne compte plus, seule celle de la partie compte (la carte Flair, +20 chacune, et le repas de Fraise, +30) ;
   pour les runes et les pieces des monstres (plus pour les coffres des boss : LA PROSPECTION N'INFLUE JAMAIS SUR LES COFFRES (26/11/2026, Mathieu : « sur aucun coffre, ceux qu'on a crees jusque-la ou ceux qui arriveront a l'avenir ; jamais »)). Sur la ferme, dans les vagues et sur l'ile, rien ne change */
const prosArene = () => 1 + ((((combat && combat.boostPros) || 0) + 20 * ((bonusA() || {}).butin || 0)) / 100);
const nbBonus = (id) => { try { return (bonusA() || {})[id] || 0; } catch (e) { return 0; } };
function tirerBonusArene() { const L = Object.keys(BONUS_ARENE); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, 3); }
function prendreBonusArene(id) {
  const c = combat; if (!c || !c.entracte || !c.arene || !c.arene.choix || !c.arene.choix.includes(id)) return;
  const b = c.arene.bonus = c.arene.bonus || {}; b[id] = (b[id] || 0) + 1; c.arene.choix = null;
  if (id === 'vita') { const plus = Math.round(c.pvMax * 0.1); c.pvMax += plus; c.pv += plus; }
  son('niveau'); toast('Carte de l\'Arène : ' + BONUS_ARENE[id].nom + ' (' + effetCarte(BONUS_ARENE[id]) + ') jusqu\'à la fin de la partie.', 'or'); ouvrirEntracte();
}
/* une carte (face : sa couleur, son dessin, son effet ; dos : l'embleme de l'Arene) ; i : son rang, elles se retournent l'une apres l'autre ; vu : deja retournee */
function carteArene(id, i, vu) { const B = BONUS_ARENE[id], n = nbBonus(id);
  return '<button class="bca' + (vu ? ' vu' : '') + '" data-bonus-arene="' + id + '" style="--c:' + B.c[0] + ';--cf:' + B.c[1] + ';--cc:' + B.c[2] + ';--d:' + (0.2 + 0.32 * i).toFixed(2) + 's" aria-label="' + B.nom + ' : ' + effetCarte(B) + '"><span class="bca-tour">' +
    '<span class="bca-face"><span class="bca-gemme"></span><span class="bca-titre">' + B.nom + '</span><span class="bca-visuel"><svg viewBox="0 0 120 92">' + B.svg + '</svg></span><span class="bca-effet">' + effetCarte(B) + '</span><span class="bca-texte">' + texteCarte(B) + '</span>' +
    (n ? '<span class="bca-deja">déjà ×' + n + '</span>' : '') + '<span class="bca-pied"><i></i>jusqu\'à la fin de la partie<i></i></span></span>' +
    '<span class="bca-face bca-dos"><span class="bca-motif"></span>' + DOS_CARTE + '<span class="bca-nom">Arène</span></span></span></button>'; }
const FOULE_CARTE = 0.1; /* (01/12/2026, « Chouchou 10 % », Mathieu, avec les pots entre chaque vague : 6 % avant) */
let soinArene = 0.12; /* la foule t'acclame : chaque vague tenue te rend 12 % de ta vie */
let forceArene = (k) => (0.35 + 0.045 * (k - 1)) * multArene(k); /* (19/10/2026, « pas trouve ca si dur », Mathieu, record 19 en Cra 62 : 35 % a la vague 1 et +4,5 % par vague, soit 116 % a la 19e ; avant 25 % et +3 %, 79 % a la 19e) */ /* (seul et sans defenses, tout le monde sur lui : a la force d'une vague normale, le perso tombait des la premiere. Simule avec la ferme de Moon, niveau 61, le 14/10/2026 : 9 a 11 vagues tenues selon la classe, soit environ 29 000 kamas et deux coffres pour un ticket de 10 000) */
const nAreneSoi = () => Math.max(VAGUES_PALIER, VAGUES_PALIER * Math.floor((Math.min(S_.vague.num, VAGUES_TOTAL + 1) - 1) / VAGUES_PALIER)), nArene = () => (typeof NOEL_M !== 'undefined' && NOEL_M.force && MULTI.role === 'chef' && noelGroupe() ? NOEL_M.force : nAreneSoi()); /* (31/12/2026, « moyenne haute ? », Mathieu : a plusieurs, la moyenne du groupe arrondie au palier du dessus, 29zzzh ; avant, le chef seul comptait) */ /* (20/10/2026, « au niveau du boss que t'as passe juste avant », Mathieu : la vague du dernier boss battu, 55 pour tous avant) */ /* leur base : la force d'une vague 55, toujours la meme (en montant de vague, le palier 7 faisait un saut brutal a la 11e) ; c'est forceArene qui monte, en douceur */
const partNiveauArene = (k) => k <= 10 ? 0.15 * k / 55 : k <= 30 ? 0.03 : 0.01; /* (14/11/2026, « les gens commencent a etre niveau 90 full stuff », Mathieu : 1 % par vague apres la 30e ; avant, 3 % sans plafond, 1,5 niveau par jour a 60 vagues, 1 maintenant) */ /* la part d'un niveau que rapporte la vague k (15 % pour les 10 premieres, 3 % ensuite ; le double avant le 19/10/2026 : 0,84 niveau pour 19 vagues, 2,5 par jour) */
function gainsArene(k, niv0) { const L = niv0 || niveau(S_.xp);
  return { kamas: kamasGagnes(ticketDeNiveau(L) * PART_TICKET_ARENE * pasArene(k)), xp: Math.max(1, Math.round((seuil(L + 1) - seuil(L)) * partNiveauArene(k))) }; } /* (kamas : 40 % d'une vague avant le 14/10/2026) */
/* L'ARENE PLUS VARIEE (20/10/2026, « je tombe que contre les memes monstres ; plus de diversite, mais adaptes au niveau », Mathieu) : les monstres de
   toutes les vagues battues (sans les boss, les voleurs ni les Boufcouls du Koulosse), par famille (un palier = une famille) ; avant, ceux des 30 dernieres
   vagues seulement. Chaque vague de l'Arene tire 3 familles au hasard, et statsArene remet chaque monstre a la force de l'Arene */
const hautArene = () => Math.max(9, Math.min(S_.vague.num - 1, VAGUES_TOTAL - 1));
function famillesArene() {
  const F = new Map();
  for (let n = 1; n <= hautArene(); n++) { if (n % VAGUES_PALIER === 0) continue; const p = palierDe(n);
    compoVagueJeu(n).forEach(([t]) => { const d = MONSTRES[t]; if (d && !d.boss && !d.vole && !d.fabrique) { if (!F.has(p)) F.set(p, new Set()); F.get(p).add(t); } }); }
  return F.size ? [...F.entries()].map(([p, s]) => Object.assign([...s], { p })) : [['bouftou']]; /* (p : le palier de la famille) */
}
/* la force d'un monstre dans l'Arene : celle de sa vague d'origine (la derniere battue ou il vient), multipliee par le rapport entre la moyenne d'une
   vague 55 et la moyenne de sa vague d'origine ; il garde son role dans sa famille (costaud, fragile), au niveau de l'Arene */
const STATS_ARENE = new Map();
function statsArene(t) {
  const haut = hautArene(), cle = t + '|' + haut + '|' + nArene(); if (STATS_ARENE.has(cle)) return STATS_ARENE.get(cle);
  let nt = 0; for (let n = haut; n >= 1 && !nt; n--) if (n % VAGUES_PALIER && compoVagueJeu(n).some(([x]) => x === t)) nt = n;
  const N = nArene() - 1; if (!nt) nt = N; /* (la reference : la vague normale juste avant le dernier boss battu) */
  const moy = (n, f) => { let s = 0, c = 0; compoVagueJeu(n).forEach(([x, q]) => { if (MONSTRES[x] && !MONSTRES[x].boss) { s += f(x, n) * q; c += q; } }); return c ? s / c : 1; };
  const pvB = (x, n) => pvMonstre(x, n, true), degB = (x, n) => degMonstre(x, n, true); /* (les forces brutes : la horde des vagues ne touche pas l'Arene, 04/11/2026) */
  const ref = (typeof RENFORTS_P7_AVANT !== 'undefined' && RENFORTS_P7_AVANT[N]) ? RENFORTS_P7_AVANT[N] * (typeof rapportBase === 'function' ? rapportBase(N) : 1) / renfort(N) : 1; /* (rapportBase : la fiche fixee sur la 1re vague du palier, 13/12/2026) */ /* (10/12/2026 : la montee douce des Koalaks change la force
     moyenne d'un monstre des vagues 61 a 69 sans changer la force de la vague ; l'Arene garde sa reference d'avant, sinon elle montait de 24 % apres le boss de la 70) */
  const r = { pv: pvB(t, nt) * moy(N, pvB) / moy(nt, pvB) * ref, deg: degB(t, nt) * moy(N, degB) / moy(nt, degB) * ref, p: palierDe(nt) };
  STATS_ARENE.set(cle, r); return r;
}
/* un boss dans l'Arene : la force du dernier boss que tu as battu (nArene), quel que soit le boss tire ; avant, le Bouftou Royal y gardait sa fiche de
   la vague 10 et tombait en deux fleches (« je le tue plus vite que les monstres », Mathieu, 20/10/2026) */
const statsBossArene = () => { const N = nArene(), R = PALIERS_TOUS[palierDe(N)].boss; return { pv: pvMonstre(R, N), deg: degMonstre(R, N), sort: MONSTRES[R].degSort * 0.8, R }; }; /* (R : le boss de reference, pour la base de ses sorts, regleArene, 28/11/2026) */
const bossArene = () => PALIERS.slice(0, Math.max(1, Math.min(PALIERS.length, Math.floor((S_.vague.num - 1) / VAGUES_PALIER)))).map((p) => p.boss).filter((b) => MONSTRES[b]);
function vagueArene(k) {
  const fam = famillesArene(); for (let i = fam.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fam[i], fam[j]] = [fam[j], fam[i]]; } /* (3 familles au hasard par vague) */
  const pf = PALIERS_TOUS.indexOf(PALIER_FORET), choix = []; fam.forEach((F) => { if (choix.length < 3 && !(F.p === pf && choix.some((G) => G.p === pf))) choix.push(F); }); /* (une seule famille de la foret par vague) */
  const boss = k % 5 === 0, nb = Math.min(20, 6 + Math.floor(k * 0.7)) - (boss ? 2 : 0), f = [];
  for (let i = 0; i < nb; i++) f.push(hasard(hasard(choix)));
  if (boss) f.push(hasard(bossArene()));
  return { k, n: nArene(k), f, nom: 'la vague ' + k };
}
function appliquerVagueArene(c, p) {
  c.arene.k = p.k; c.n = p.n; c.file = p.f.slice(); c.total = p.f.length; c.attente = 2.2; c.victoire = 0; son('vague');
  const b = p.f.find((t) => MONSTRES[t].boss); toast('Arène, vague ' + p.k + ' : ' + p.f.length + ' monstres' + (b ? ', dont ' + leNom(MONSTRES[b], true) : '') + ' !', 'alerte'); majCombatHud();
}
function humainPublic(classe, sexe, equip, look) { /* un spectateur fait comme le perso : sa classe, son sexe, une coiffe, une cape, parfois une arme legendaire */
  const nom = modeleDe(classe, look || null, sexe), mUse = MODELES[nom] ? nom : ({ iop: 'iop3', osa: 'osa', cra: 'cra' }[classe] || 'iop3'); if (!MODELES[mUse]) return null;
  const g = cloner(mUse), e0 = g.scale.x; g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
  const sv = { equip: S_.equip, perso: S_.perso }; /* (l'habillage lit l'equipement et la classe du perso : on les lui prete le temps de l'habiller) */
  try { S_.equip = equip; S_.perso = Object.assign({}, S_.perso || {}, { classe, sexe }); elargirPerso(g, LARGEUR_PERSO[mUse] ? mUse : classe); habillerPerso(g); }
  catch (e) { /* tant pis pour la tenue */ } finally { S_.equip = sv.equip; S_.perso = sv.perso; }
  g.scale.setScalar(e0); return g;
}
function tenueAuHasard(classe) {
  const de = (emp) => Object.keys(OBJETS).filter((id) => { const o = OBJETS[id]; return o.emp === emp && !o.leg && !/~/.test(id) && PANOS[o.pano] && PANOS[o.pano].id !== 'boufcoul'; }); /* (les pieces rares aussi depuis le 30/10/2026 : plus de monde different) */ /* (sans la panoplie Boufcoul ni les armes legendaires : mal calees sur le public, enormes) */
  const e = {}; if (Math.random() < 0.85) e.coiffe = hasard(de('coiffe')); if (Math.random() < 0.65) e.cape = hasard(de('cape'));
  return e;
}
const ILE_BOSS = new T.Vector3(0, 0, 240), ROT_ILE_BOSS = Math.PI / 4, R_ILE_BOSS = 9.0; let ileBoss = null, VARIANTE_SCEAU = 'crane'; /* (le sceau du milieu : le crane, choisi par Mathieu le 15/10/2026, « je prefere le crane » ; l'etoile et l'oeil restent dans sceauIleBoss) */
const numRepere = (nom) => { let d = ((nom.split('_')[2] || '').match(/^\d+/) || [''])[0]; if (d.length >= 5) d = d.slice(0, -3); return parseInt(d, 10); }; /* (le suffixe de Blender, colle par three.js : « 30001 » = 30) */
const SOL_ILE = 65; /* (le sol : les cases (i, j) de 2 de cote, i * i + j * j <= 65, comme dans blender/boss-ile.py) */
const versLocalIle = (x, z) => { const dx = x - ILE_BOSS.x, dz = z - ILE_BOSS.z, c = Math.cos(ROT_ILE_BOSS), s = Math.sin(ROT_ILE_BOSS); return [dx * c - dz * s, dx * s + dz * c]; };
const versMondeIle = (lx, lz) => { const c = Math.cos(ROT_ILE_BOSS), s = Math.sin(ROT_ILE_BOSS); return [lx * c + lz * s + ILE_BOSS.x, -lx * s + lz * c + ILE_BOSS.z]; };
const solIle = (lx, lz, m) => [[-m, -m], [m, -m], [-m, m], [m, m]].every(([a, b]) => { const i = Math.round((lx + a) / 2), j = Math.round((lz + b) / 2); return i * i + j * j <= SOL_ILE; });
function bornerIle(x, z, m, sansDecor) { /* le point le plus proche ou l'on peut se tenir : sur le sol, hors des piliers, braseros, arbres, carcasses (sansDecor : le sol seulement) */
  m = m == null ? 0.4 : m; let [lx, lz] = versLocalIle(x, z);
  if (!solIle(lx, lz, m)) { const L = Math.hypot(lx, lz) || 1; let a = 0, b = 1; for (let k = 0; k < 14; k++) { const t = (a + b) / 2; if (solIle(lx * t, lz * t, m)) a = t; else b = t; } lx *= a; lz *= a; }
  const blocs = (!sansDecor && ileBoss && ileBoss.userData.blocs) || [];
  for (let n = 0; n < 2; n++) blocs.forEach((o) => { const dx = lx - o.x, dz = lz - o.z, d = Math.hypot(dx, dz), R = o.r + m; if (d >= R) return; if (d < 0.001) lx = o.x + R; else { lx = o.x + dx / d * R; lz = o.z + dz / d * R; } });
  return versMondeIle(lx, lz);
}
const dansIle = (x, z, m) => { const [lx, lz] = versLocalIle(x, z); if (!solIle(lx, lz, m == null ? 0.4 : m)) return false; return !((ileBoss && ileBoss.userData.blocs) || []).some((o) => Math.hypot(lx - o.x, lz - o.z) < o.r + (m == null ? 0.4 : m)); };
/* LE CHEMIN SUR L'ILE (20/11/2026, « il reste coince », Mathieu : Scorpal fonçait droit sur le perso et restait pris entre un brasero et un cactus du desert) :
   en ligne droite quand rien ne barre la route ; sinon le plus court chemin sur une grille de 0,5 autour du decor (A*), refait toutes les 0,4 s ou quand la
   cible a bouge, et il vise le point le plus loin de ce chemin qu'il voit en ligne droite */
const GRILLE_ILE = { pas: 0.5, R: 18, cache: new Map() };
function libreIle(lx, lz, m) { if (!solIle(lx, lz, m)) return false; const B = (ileBoss && ileBoss.userData.blocs) || []; for (const o of B) if (Math.hypot(lx - o.x, lz - o.z) < o.r + m) return false; return true; }
function grilleIle(m) {
  const cle = ileBoss.uuid + ':' + m; let G = GRILLE_ILE.cache.get(cle); if (G) return G;
  const p = GRILLE_ILE.pas, o = -GRILLE_ILE.R, n = Math.round(GRILLE_ILE.R * 2 / p) + 1, L = new Uint8Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L[i * n + j] = libreIle(o + i * p, o + j * p, m) ? 1 : 0;
  G = { n, o, p, L }; GRILLE_ILE.cache.set(cle, G); return G;
}
function segmentLibreIle(ax, az, bx, bz, m) { const D = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.ceil(D / 0.25)); for (let i = 1; i <= k; i++) { const t = i / k; if (!libreIle(ax + (bx - ax) * t, az + (bz - az) * t, m)) return false; } return true; }
function caseLibreIle(G, lx, lz) { /* la case libre la plus proche d'un point */
  const n = G.n; let i = Math.max(0, Math.min(n - 1, Math.round((lx - G.o) / G.p))), j = Math.max(0, Math.min(n - 1, Math.round((lz - G.o) / G.p))); if (G.L[i * n + j]) return [i, j];
  for (let r = 1; r < n; r++) { let best = null, bd = Infinity;
    for (let a = i - r; a <= i + r; a++) for (let b = j - r; b <= j + r; b++) { if (Math.max(Math.abs(a - i), Math.abs(b - j)) !== r || a < 0 || b < 0 || a >= n || b >= n || !G.L[a * n + b]) continue; const d = (a - i) * (a - i) + (b - j) * (b - j); if (d < bd) { bd = d; best = [a, b]; } }
    if (best) return best; }
  return [i, j];
}
function cheminGrilleIle(G, si, sj, gi, gj) { /* A* sur 8 voisins, sans couper les coins ; cible hors d'atteinte : le point atteint le plus proche d'elle */
  const n = G.n, L = G.L, N = n * n, g = new Float32Array(N).fill(Infinity), de = new Int32Array(N).fill(-1), ferme = new Uint8Array(N), tas = [];
  const h = (i, j) => { const a = Math.abs(i - gi), b = Math.abs(j - gj); return Math.max(a, b) + 0.414 * Math.min(a, b); };
  const pousser = (k, f) => { tas.push([f, k]); let c = tas.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (tas[p][0] <= tas[c][0]) break; const x = tas[p]; tas[p] = tas[c]; tas[c] = x; c = p; } };
  const tirer = () => { const r = tas[0], d = tas.pop(); if (tas.length) { tas[0] = d; let c = 0; for (;;) { const a = 2 * c + 1, b = a + 1; let m = c; if (a < tas.length && tas[a][0] < tas[m][0]) m = a; if (b < tas.length && tas[b][0] < tas[m][0]) m = b; if (m === c) break; const x = tas[m]; tas[m] = tas[c]; tas[c] = x; c = m; } } return r; };
  const s = si * n + sj; let but = gi * n + gj, mieux = s, hm = h(si, sj); g[s] = 0; pousser(s, hm);
  while (tas.length) { const k = tirer()[1]; if (ferme[k]) continue; ferme[k] = 1; if (k === but) break; const i = (k / n) | 0, j = k % n, hk = h(i, j); if (hk < hm) { hm = hk; mieux = k; }
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n || b >= n) continue; const q = a * n + b; if (!L[q] || ferme[q]) continue;
      if (di && dj && (!L[i * n + b] || !L[a * n + j])) continue;
      const c = g[k] + (di && dj ? 1.414 : 1); if (c < g[q]) { g[q] = c; de[q] = k; pousser(q, c + h(a, b)); } } }
  if (but !== s && de[but] < 0) but = mieux;
  const P = []; for (let k = but; k >= 0; k = de[k]) { P.push(k); if (k === s) break; } return P.reverse();
}
function pasIle(e, x, z, dt) {
  const m = e.d ? (e.d.boss ? 0.9 : 0.3) : 0.4, [ax, az] = versLocalIle(e.x, e.z), [bx, bz] = versLocalIle(x, z);
  if (segmentLibreIle(ax, az, bx, bz, m * 0.9)) { e.routeIle = null; e.horsAtteinte = false; return { x, z }; } /* rien ne barre la route : tout droit */
  e.routeIleT = (e.routeIleT || 0) - dt; let R = e.routeIle;
  if (!R || e.routeIleT <= 0 || Math.hypot(bx - R.bx, bz - R.bz) > 1.5) {
    const G = grilleIle(m), [si, sj] = caseLibreIle(G, ax, az), [gi, gj] = caseLibreIle(G, bx, bz), P = cheminGrilleIle(G, si, sj, gi, gj);
    R = e.routeIle = { pts: P.map((k) => [G.o + ((k / G.n) | 0) * G.p, G.o + (k % G.n) * G.p]), bx, bz, w: null }; e.routeIleT = 0.4;
    const fin = R.pts[R.pts.length - 1], porte = e.d && e.d.portee ? e.d.portee * (e.allonge || 1) * 0.8 : 1; e.horsAtteinte = !fin || Math.hypot(fin[0] - bx, fin[1] - bz) > porte; } /* (horsAtteinte : sa cible est dans un recoin ou il ne passe pas ; 3 s plus tard, il traverse, suivreCoince) */
  if (R.pts.length < 2) return { x, z };
  if (!R.w || Math.hypot(R.w[0] - ax, R.w[1] - az) < 0.8) { R.w = null; /* le point le plus loin du chemin qu'il voit en ligne droite */
    for (let k = R.pts.length - 1; k >= 1; k--) if (segmentLibreIle(ax, az, R.pts[k][0], R.pts[k][1], m * 0.9)) { R.w = R.pts[k]; break; }
    if (!R.w) R.w = R.pts[1]; }
  const [wx, wz] = versMondeIle(R.w[0], R.w[1]); return { x: wx, z: wz };
}
/* LA CARTE DE L'ILE SELON LE BOSS DE LA SEMAINE (20/11/2026, le desert de Scorpal, 27l-ile-desert.js) : MONSTRES[t].carteIle, sinon l'ile de toujours ;
   HABILLER_ILE[carte] la finit (couleurs, sceau, effets) apres le chargement */
const FICHIERS_ILE = { base: 'boss-ile.glb' }, HABILLER_ILE = {};
const carteIleBoss = () => { let t = null; try { t = bossDuJour(semaineIleBoss()); } catch (e) { t = null; } const c = t && MONSTRES[t] && MONSTRES[t].carteIle; return c && FICHIERS_ILE[c] ? c : 'base'; };
async function chargerIleBoss() { /* l'ile des boss (blender/boss-ile.py), rendue comme la ferme, et ses effets animes */
  const carte = carteIleBoss(); if (ileBoss && ileBoss.userData.carte === carte) return ileBoss;
  if (ileBoss) { scene.remove(ileBoss); ileBoss = null; } /* (le boss de la semaine a change de carte) */
  const sc = await chargerGlb('assets/modeles/jeu/' + FICHIERS_ILE[carte] + '?v=' + VERSION_MODELES), reperes = [];
  sc.updateMatrixWorld(true); sc.traverse((o) => { if (/^repere_/.test(o.name)) { const p = new T.Vector3(); o.getWorldPosition(p); reperes.push({ nom: o.name, p }); } });
  versToon(sc, { echelle: 0.012, souple: SOUPLE_ILE, sansContour: SC_ILE, douce: true, centre: true });
  const g = new T.Group(); g.add(fusionner(sc.getObjectByName('BossIle') || sc, { teintes: false /* (son decor vivant reconnait les fissures et les cristaux a leur couleur, 27e-decor-vivant.js : pas de fusion a teintes ici, chantier fluidite du 01/12/2026) */ })); g.position.copy(ILE_BOSS); g.rotation.y = ROT_ILE_BOSS;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const fx = { t: 0, cercles: [], motes: [], flammes: [], bulles: [], flaques: [], feux: [] }, add = (m) => { m.raycast = () => {}; g.add(m); return m; };
  const brille = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  /* le cercle magique : deux anneaux qui respirent, six rayons, et des etincelles qui montent */
  [[6.2, 0.22], [3.0, 0.12]].forEach(([R, l], k) => { const m = add(new T.Mesh(new T.RingGeometry(R - l, R + l, 72), brille('#b98cff', 0.35))); m.rotation.x = -Math.PI / 2; m.position.y = 0.07 + k * 0.005; fx.cercles.push({ m, k }); });
  { const m = add(new T.Mesh(new T.CircleGeometry(6.0, 64), brille('#7a3fe0', 0.06))); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; fx.cercles.push({ m, k: 2 }); }
  /* les flammes violettes des cranes */
  reperes.filter((x) => /^repere_flamme/.test(x.nom)).forEach((x) => { /* (les petits cranes ; les yeux du grand crane de l'arche ont de vraies flammes, 27e-decor-vivant.js, 17/11/2026) */ const gr = /grande/.test(x.nom) ? 2.4 : 1.15, f = new T.Group(); f.position.copy(x.p); add(f); /* (une goutte de flamme violette, douce, pas un cone blanc : « des animations bizarres », Mathieu) */
    const doux = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });
    const a = new T.Mesh(new T.SphereGeometry(0.075 * gr, 10, 8), doux('#8f55e0', 0.7)), b = new T.Mesh(new T.SphereGeometry(0.04 * gr, 8, 6), doux('#c9a2ff', 0.85));
    a.scale.set(1, 2.1, 1); b.scale.set(1, 1.7, 1); a.position.y = 0.13 * gr; b.position.y = 0.1 * gr; f.add(a, b);
    fx.flammes.push({ f, a, b, ph: Math.random() * 6, gr }); });
  /* les flaques de poison : un voile vert qui palpite, des bulles qui montent et eclatent */
  reperes.filter((x) => /^repere_flaque/.test(x.nom)).forEach((x) => { const e = (numRepere(x.nom) || 100) / 100;
    const v = add(new T.Mesh(new T.CircleGeometry(0.7 * e, 20), brille('#8be05a', 0.3))); v.rotation.x = -Math.PI / 2; v.scale.set(1, 0.72, 1); v.position.set(x.p.x, 0.045, x.p.z); fx.flaques.push({ v, ph: Math.random() * 6 });
    for (let k = 0; k < 2; k++) { const m = add(new T.Mesh(new T.SphereGeometry(0.08 + Math.random() * 0.05, 8, 6), new T.MeshBasicMaterial({ color: k % 2 ? '#b6f27a' : '#c9a2ff', transparent: true, opacity: 0.9 })));
      fx.bulles.push({ m, x: x.p.x + (Math.random() - 0.5) * 0.6 * e, z: x.p.z + (Math.random() - 0.5) * 0.4 * e, t: Math.random() * 4, v: 0.8 + Math.random() * 0.4 }); } });
  /* (les bols de feu du bord, les braseros violets, les bougies, les cristaux, la brume, les ames et le tourbillon de l'arche : 27e-decor-vivant.js, 17/11/2026 ;
     les deux cones orange des bols sont partis) */
  fx.sceau = sceauIleBoss(VARIANTE_SCEAU); g.add(fx.sceau);
  g.userData.blocs = reperes.filter((x) => /^repere_bloc_/.test(x.nom)).map((x) => ({ x: x.p.x, z: x.p.z, r: (numRepere(x.nom) || 40) / 100 })); /* (les gros elements du decor, on bute dessus) */
  g.userData.fx = fx; g.userData.carte = carte; decorIle(g, reperes); if (HABILLER_ILE[carte]) HABILLER_ILE[carte](g, reperes); scene.add(g); ileBoss = g; if (!soleil.target.parent) scene.add(soleil.target); return g;
}
function sceauIleBoss(v) { /* le sceau au milieu du cercle magique, a plat ; v : 'etoile', 'crane' ou 'oeil' */
  const g = new T.Group(), c = new T.Group(); g.add(c); c.rotation.x = -Math.PI / 2; g.rotation.y = 0; g.position.y = 0.035; g.userData.v = v; /* (le haut du dessin vers le haut de l'ecran) */
  let rang = 3; const plat = (geo, col, op, add, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending })); m.position.z = z || 0; m.renderOrder = 3 + Math.round((z || 0) * 1000); m.raycast = () => {}; c.add(m); return m; }; /* (l'ordre des couches suit leur hauteur : tout est transparent, sinon le disque recouvrait le dessin) */
  plat(new T.CircleGeometry(1.15, 48), '#1d1430', 0.92, false, 0); g.userData.halo = plat(new T.RingGeometry(1.12, 1.22, 48), '#b98cff', 0.35, true, 0.002);
  const barre = (x1, y1, x2, y2, e, col, op) => { const L = Math.hypot(x2 - x1, y2 - y1), m = plat(new T.PlaneGeometry(L, e), col, op, true, 0.004); m.position.x = (x1 + x2) / 2; m.position.y = (y1 + y2) / 2; m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m; };
  if (v === 'etoile') { /* deux triangles de lumiere violette et un petit cercle au coeur */
    for (const d of [Math.PI / 2, -Math.PI / 2]) { const P3 = [0, 1, 2].map((k) => [Math.cos(d + k * 2 * Math.PI / 3) * 0.95, Math.sin(d + k * 2 * Math.PI / 3) * 0.95]); for (let k = 0; k < 3; k++) barre(P3[k][0], P3[k][1], P3[(k + 1) % 3][0], P3[(k + 1) % 3][1], 0.07, '#c9a2ff', 0.7); }
    plat(new T.RingGeometry(0.26, 0.33, 32), '#c9a2ff', 0.7, true, 0.005); plat(new T.CircleGeometry(0.12, 20), '#8f55e0', 0.9, false, 0.006);
  } else if (v === 'crane') { /* un crane d'os incruste, les yeux qui luisent */
    const sh = new T.Shape(); sh.moveTo(-0.34, -0.42); sh.lineTo(-0.36, -0.2); sh.absarc(0, 0.12, 0.6, Math.PI * 1.18, Math.PI * -0.18, true); sh.lineTo(0.36, -0.2); sh.lineTo(0.34, -0.42); sh.quadraticCurveTo(0, -0.58, -0.34, -0.42);
    const oeil = (x) => { const h = new T.Path(); h.absellipse(x, 0.08, 0.15, 0.17, 0, Math.PI * 2, false); return h; }; sh.holes.push(oeil(-0.22), oeil(0.22));
    const nez = new T.Path(); nez.moveTo(0, -0.08); nez.lineTo(-0.07, -0.22); nez.lineTo(0.07, -0.22); nez.lineTo(0, -0.08); sh.holes.push(nez);
    plat(new T.ShapeGeometry(sh, 24), '#e9dfc6', 1, false, 0.004);
    for (const x of [-0.22, 0.22]) { const m = plat(new T.CircleGeometry(0.11, 18), '#b98cff', 0.85, true, 0.003); m.position.x = x; m.position.y = 0.08; m.scale.set(1, 1.15, 1); }
    for (let k = 0; k < 4; k++) barre(-0.27 + k * 0.18, -0.36, -0.27 + k * 0.18, -0.5, 0.05, '#1d1430', 1);
  } else { /* l'oeil du boss : une amande violette, l'iris, une pupille fendue qui te suit */
    const sh = new T.Shape(); sh.moveTo(-0.95, 0); sh.quadraticCurveTo(0, 0.95, 0.95, 0); sh.quadraticCurveTo(0, -0.95, -0.95, 0);
    plat(new T.ShapeGeometry(sh, 24), '#8f55e0', 0.95, false, 0.003); g.userData.iris = plat(new T.CircleGeometry(0.3, 28), '#d6bcff', 1, false, 0.005);
    g.userData.pupille = plat(new T.CircleGeometry(0.12, 20), '#16121e', 1, false, 0.007); g.userData.pupille.scale.set(0.45, 2.2, 1);
    const cil = new T.Shape(); cil.moveTo(-1.0, 0); cil.quadraticCurveTo(0, 1.04, 1.0, 0); cil.quadraticCurveTo(0, 0.86, -1.0, 0); plat(new T.ShapeGeometry(cil, 24), '#c9a2ff', 0.6, true, 0.004);
  }
  return g;
}
let JOUR_ILE_BOSS = 5; /* (le vendredi : chaque semaine de l'ile commence ce jour-la ; let : les tests le changent) */
const ESSAIS_ILE_BOSS = 5 /* (5 depuis le 06/11/2026, « qu'on puisse le retry 5 fois au lieu de 3 », Mathieu) */, PV_ILE_BOSS = 1000000, /* (1 000 000 le 06/11/2026, « 500k c'est trop petit », Mathieu ; 500 000, Mathieu le 15/10/2026, apres son premier essai a 39 246 avec son Cra 38 ; 5 000 000 au depart, puis 100 000 « en attendant ») */ NIV_ILE_BOSS = 15, ENRAGE_ILE = { periode: 15 /* (15 s depuis le 07/11/2026 au soir, « mets l'enragement pour tous les boss toutes les 15 secondes », Mathieu ; 30 avant) */, pas: 0.05 }; /* (3 essais par compte et par semaine) */
/* LA VIE D'UN BOSS DE L'ILE, BOSS PAR BOSS (07/11/2026, « rajoute 1 million de PV sur le Craqueleur legendaire, il est trop faible contre le Iop, Mada peut le tuer solo », Mathieu) :
   les autres gardent PV_ILE_BOSS. Pour une semaine deja passee, on lit le boss qu'elle avait (J.boss) */
const PV_ILE_BOSS_PAR = { craqLegendaire: 2000000, bworker: 1500000 /* (12/11/2026, le choix de Mathieu au formulaire, la veille de sa semaine : l'alliance a fait 1 063 000 a 6 sur le Craqueleur) */ }, pvIleBoss = (t) => PV_ILE_BOSS_PAR[t] || PV_ILE_BOSS;
/* UN BOSS DE L'ILE RENFORCE, SUR L'ILE SEULEMENT (07/11/2026, Craqueleur legendaire : « son cercle, il met combien de temps avant d'exploser ? » ; 2,6 s, trop confortable
   pour un Iop colle a lui ; « ok applique les changements, monte les autres stats aussi », Mathieu). d : ce qui remplace sa fiche (sur une copie, le boss de la vague 40
   ne change pas), deg : ses coups, vit : sa vitesse de marche, rappel : ses renforts (s) */
const RENFORT_ILE = { craqLegendaire: { d: { seisme: 6, seismeDuree: 1.6, cadence: 1.7, armure: 0.45, sortsX: { seisme: 1.5 }, jet: { periode: 2.2, prepa: 0.85, R: 2.6, x: 0.65 }, faille: { periode: 8, x: 0.9 } }, deg: 1.3, vit: 1.15, rappel: 12 },
  bworker: { d: { bondit: 6.5, bondPrepa: 1, bonditR: 3.0, cadence: 1.6, armure: 0.4, sortsX: { bond: 1.3, brassard: 1 }, jet: { periode: 5, prepa: 0.9, R: 3.8, x: 1.2 }, tourbillon: { periode: 6, prepa: 1, R: 4.6, x: 0.9 },
    brassard: 4, brassardR: 4.6, brassardEsquive: 0.8, repousse: 1.2, brassardTitre: 'Coup de hache', brassardNom: 'lève sa hache au-dessus de sa tête', brassardCoup: 'un grand coup de hache qui fend le sol' }, deg: 1.3, vit: 1.15, rappel: 12 } }; /* (le Bworker, 12/11/2026 : voir ci-dessous) */
/* (13/11/2026, « faut modifier le Bworker, trop simple pour les mecs au cac : il jump et lance sa hache qui nous arrache le crane a distance, en melee tu prends rien », Mathieu.
   Mesure sur l'ile, Iop 90 a 5 691 PV : au contact, des coups de 86 toutes les 1,6 s et le tourbillon (929, 1 s pour sortir, toutes les 6 s) ; de loin, le bond (1 342) et la
   hache lancee (1 238). Il prend le coup frontal de la Gorgouille (capBrassard) en COUP DE HACHE : un arc bleu devant lui (4,6 de rayon), 0,8 s pour en sortir par le cote
   ou dans son dos, 1 032 degats (ses degats de sort x1), un petit recul ; toutes les 4 s, 30 % plus vite au contact (SORTS_CAC). Le Bworker de la vague 30 ne change pas) */
/* LE BWORKER RENFORCE (12/11/2026, « tu me le up a la maniere du craqueleur ? », Mathieu, la veille de sa semaine sur l'ile) : les memes leviers que le
   Craqueleur, dans les memes proportions. Sa Hache lancee (son ultime) : toutes les 5 s au lieu de 7, 0,9 s pour sortir du cercle au lieu de 1,2, cercle de 3,8 au
   lieu de 3,2, x1,5. Son bond : toutes les 6,5 s au lieu de 9, 1 s au lieu de 1,3, cercle de 3 au lieu de 2,3, x1,3. Son tourbillon (contre un Iop colle a lui) :
   toutes les 6 s au lieu de 8, 1 s au lieu de 1,2, cercle de 4,6 au lieu de 3,6 (il est une fois et demie plus grand sur l'ile), +29 %. Un coup toutes les 1,6 s
   au lieu de 2, armure 40 % au lieu de 30, coups +30 %, marche +15 %, Bworks toutes les 12 s au lieu de 16. D'abord dans son mode test seulement, puis
   « Oui, tel quel » au formulaire le meme jour : il est dans RENFORT_ILE et VITESSE_ILE, pour tous. RENFORT_ILE_ESSAI et VITESSE_ILE_ESSAI restent pour le prochain
   boss a essayer : ce qu'on y met n'est lu que dans le mode test, tant que Mathieu n'a pas valide */
const RENFORT_ILE_ESSAI = {};
const VITESSE_ILE_ESSAI = {};
const essaiIleLa = () => MODE_TEST; /* (le mode test : les renforts a l'essai) */
const renfortIle = (t) => RENFORT_ILE[t] || (essaiIleLa() ? RENFORT_ILE_ESSAI[t] : null), vitesseIle = (t) => VITESSE_ILE[t] || (essaiIleLa() ? VITESSE_ILE_ESSAI[t] : 0) || 1;
/* LA MEME VITESSE POUR TOUS LES BOSS DE L'ILE (09/12/2026, « met la vitesse de base de tous les boss à 5,2 », « laisse le dragon cochon à 6 », puis au formulaire
   « Île des boss seulement », Mathieu, devant le tableau de leurs vitesses, de 2,42 a 6,11) : sur l'ile, tout boss marche a 5,2 avant sa rage, quels que soient sa fiche,
   VITESSE_ILE et le « vit » de son renfort ; le Dragon Cochon garde la sienne (6,11). Un boss qui ne marche pas (plante) ne marche toujours pas. Une vitesse saisie
   dans l'onglet Colossal du bestiaire admin passe apres (29zzl-bestiaire-admin.js). Vagues, revanches et Arene : rien ne change */
const VITESSE_BOSS_ILE = 5.2, VITESSE_BOSS_ILE_LIBRE = {}; /* (le Dragon Cochon aussi, le meme jour : il marchait a 4,95 sur l'ile et non a 6,11 comme l'annoncait un tableau faux, « 5,2 comme les autres », Mathieu ; un boss nomme ici garderait sa propre vitesse) */
const vitesseBossIle = (t, d) => (VITESSE_BOSS_ILE_LIBRE[t] || !(vitesseMonstre(d) > 0) ? 0 : VITESSE_BOSS_ILE); /* (0 : pas de vitesse imposee) */
function renforcerIle(o) {
  const R = renfortIle(o.type);
  if (R) { const d0 = o.d, d = Object.assign({}, d0, R.d);
    ['jet', 'faille', 'tourbillon', 'sortsX'].forEach((k) => { if (R.d[k]) d[k] = Object.assign({}, d0[k] || {}, R.d[k]); }); o.d = d;
    if (R.deg) o.deg = o.deg0 = Math.max(1, Math.round(o.deg * R.deg)); if (R.vit) o.vitM = (o.vitM || 1) * R.vit; if (R.rappel) o.rappel = R.rappel; }
  const v = vitesseBossIle(o.type, o.d); if (v) o.vitM = v / vitesseMonstre(o.d);
}
const VITESSE_ILE = { craqLegendaire: 1.25, bworker: 1.25 /* (12/11/2026, comme le Craqueleur) */ }; /* (05/11/2026, « rends-le un poil plus rapide que la normale, ca risque d'etre simple », Mathieu : le Craqueleur Legendaire de la semaine du 6/11 marche 25 % plus vite sur l'ile) */
const ROTATION_ILE_BOSS = ['koulosse', 'waWabbit', 'crocabulia', 'craqLegendaire', 'bworker', 'cuirasse', 'royal', 'dragonCochon']; /* (le Dragon Cochon en dernier, 20/10/2026 : la semaine en cours garde son boss, il arrive la semaine du vendredi 4/12/2026) */
let ileBossTotal = null, ileBossListe = null; /* (le total de l'alliance, lu dans la base) */
const RECOMPENSES_ILE = { participation: { kamas: kamasGagnes(10000), forge: 1, xp: 0.15 }, tombe: { kamas: 100000, forge: 2, xp: 0, piece: 0.75, leg: 0.1 } /* (21/11/2026, « retire l'XP, mets le nombre de runes a 2, mets les kamas a 100 000, la piece reste », Mathieu : 100 000 tels quels, deja nets ; 36 000, 3 runes et 40 % d'un niveau avant) */, podium: [{ kamas: 200000, parfaite: 1 }, { kamas: 100000, forge: 3 }, { kamas: 50000, forge: 2 }] }; /* (le podium, 21/11/2026, « mets a 200 000 le 1er, 100 000 le 2e, 50 000 le 3e », Mathieu : tels quels, nets ; 27 000, 18 000 et 9 000 avant) */
/* LES PALIERS DE L'ALLIANCE (21/11/2026, « on va changer le systeme du boss de l'ile : que le boss ait des PV infinis, on ne fonctionne plus avec un systeme ou il
   faut le faire tomber ; un systeme par paliers realises par l'ensemble des joueurs, qui remplace celui ou on doit le faire tomber pour recuperer des recompenses ;
   et toujours le classement par joueur avec les coffres, ca ne bouge pas », Mathieu ; au formulaire : les paliers « plus haut », les recompenses proposees, des
   cette semaine). Des la semaine du 21/11 (Scorpal), le boss de l'ile ne tombe plus : sa vie revient a chaque coup, l'essai dure tant que tu tiens. Le total de
   l'alliance (le meilleur essai de chaque compte, additionne, comme la vie commune avant, sql/086) franchit des paliers ; chaque joueur qui l'a frappe recoit au
   coffre de la semaine les recompenses de TOUS les paliers atteints, en plus du podium (ses ressources s'ajoutent a celles des paliers). Montants tels quels,
   nets, comme le podium. Les semaines d'avant gardent l'ancien coffre (la participation, ou mieux s'il est tombe) */
const ILE_PALIERS_DES = '2026-11-21', ileInfinie = (cle) => !!cle && cle >= ILE_PALIERS_DES;
const PALIERS_ILE = [{ seuil: 500000, kamas: 20000, forge: 1, res: 5 }, { seuil: 1000000, kamas: 30000, forge: 1 }, { seuil: 2000000, kamas: 40000, piece: 0.75 },
  { seuil: 4000000, kamas: 50000, forge: 1, res: 5 }, { seuil: 6000000, kamas: 60000, leg: 0.1 }];
const palierIleAtteint = (total) => PALIERS_ILE.filter((p) => (total || 0) >= p.seuil).length; /* (de 0 a 5) */
/* UN BOSS SANS PIECE LEGENDAIRE (Scorpal, 21/11/2026, au formulaire : « une piece rare du palier ») : son palier 5 donne a la place une piece rare garantie,
   de la panoplie du palier du joueur (comme celles des coffres, 29n) */
function rareDuPalierIle() { const P = panoAuHasard(palierCourant()), ids = EMPLACEMENTS.map(([e]) => P.id + '-' + e).filter((id) => OBJETS[id + '-rare']); if (!ids.length) return null;
  const id = hasard(ids) + '-rare', k = donnerObjet(id); return { ico: iconeObjet(k), t: OBJETS[id].nom, brille: true, nom: OBJETS[id].nom }; }
const cleJour = (t) => { const d = new Date(t == null ? tempsReel() : t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* L'ILE A LA SEMAINE (18/10/2026, « dispo du vendredi au vendredi, ca reset les PV ; 3 essais comme d'hab mais sur toute la semaine », Mathieu ; l'acces libre de
   test de son compte est retire, « remets-moi en mode joueur normal ») : la semaine de l'ile va du vendredi 0 h au jeudi 23 h 59 ; sa cle est la date de son
   vendredi (le format que lit la base). Chaque vendredi : un nouveau boss (la rotation), une vie commune neuve, 3 essais neufs, et le coffre de la semaine finie. */
/* LE DECALAGE D'UN JOUR (19/11/2026 au soir, « on va decaler d'un jour tout simplement pour se laisser le temps de finir le scorpion », Mathieu) : la semaine
   de l'ile va desormais du samedi 0 h au vendredi 23 h 59 (le Bworker reste jusqu'au vendredi 20/11 au soir). Sa cle reste la date du vendredi qui la precede :
   la base, les coffres et les essais offerts par semaine ne changent pas ; seule l'horloge de l'ile retarde d'un jour */
/* SCORPAL OUVERT DES LE VENDREDI 20/11/2026 AU SOIR (« on peut push des maintenant le nouveau boss », Mathieu, 20 h) : de 20 h a minuit ce soir-la, l'ile vit deja
   le samedi (la semaine du Bworker se ferme et son coffre se distribue comme d'habitude) ; les semaines suivantes repartent du samedi 0 h */
const OUVERTURE_AVANCEE = [Date.parse('2026-11-20T20:00:00+01:00'), Date.parse('2026-11-21T00:00:00+01:00')];
const DECALAGE_ILE_J = 1, tIle = (t) => { let x = t == null ? tempsReel() : t; if (x >= OUVERTURE_AVANCEE[0] && x < OUVERTURE_AVANCEE[1]) x = OUVERTURE_AVANCEE[1]; return x - DECALAGE_ILE_J * 864e5; };
/* LA REMISE A ZERO DE SCORPAL (21/11/2026, « il va falloir modifier le boss et reset les scores, sur tel les mecs font 3M5 en Cra, moi en Cra sur PC au mieux je fais
   1M », « oui, a zero, 6M », Mathieu, apres les correctifs contre le kite : Scorpal plus rapide sur l'ile, ses tirs et ses pinces, le joystick moins rapide) : la semaine
   en cours prend une nouvelle cle (le 21/11 au lieu du 20/11). La base additionne les meilleurs essais de la nouvelle cle : Scorpal repart a 6 millions et les anciens
   essais ne comptent plus, sans toucher aux sauvegardes. L'ancienne cle est annulee (pas de coffre pour elle) ; la nouvelle donne le coffre la semaine prochaine.
   Dino et Yannick, qui avaient abattu Scorpal, recoivent une compensation (COMPENSATION_ILE) */
const REMISE_ILE = { '2026-11-20': '2026-11-21' }, ILE_ANNULEES = new Set(Object.keys(REMISE_ILE)), ILE_EN_PLUS = new Set(Object.values(REMISE_ILE));
const semaineIleBoss = (t) => { const d = new Date(tIle(t)); d.setDate(d.getDate() - ((d.getDay() - JOUR_ILE_BOSS + 7) % 7)); const k = cleJour(d.getTime()); return REMISE_ILE[k] || k; };
const finSemaineIle = () => { const d = new Date(tIle()); d.setDate(d.getDate() + ((JOUR_ILE_BOSS - 1 - d.getDay() + 7) % 7) + DECALAGE_ILE_J); return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/\b1 /, '1er '); }; /* (le jeudi, dernier jour) */
function bossDuJour(cle) { if (MODE_TEST && ETAT_TEST.ileBoss && MONSTRES[ETAT_TEST.ileBoss]) return ETAT_TEST.ileBoss; /* (le mode test : le boss de l'ile au choix, 12/11/2026, « tu peux me le mettre en mode test que je vois ? », Mathieu) */ const [y, m, d] = cle.split('-').map(Number), sem = parseInt(semaineJeu(new Date(y, m - 1, d, 12).getTime()).split('-S')[1], 10); const L = ROTATION_ILE_BOSS.length; return ROTATION_ILE_BOSS[(((sem - 42) % L) + L) % L]; } /* (le Koulosse le vendredi 16/10/2026, puis la rotation) */
const palierDuBoss = (t) => Math.max(0, PALIERS.findIndex((p) => p.boss === t)), vagueDuBoss = (t) => (MONSTRES[t] && MONSTRES[t].vagueIle) || (palierDuBoss(t) + 1) * VAGUES_PALIER; /* (vagueIle : un boss de l'ile sans palier, Scorpal, 27j-scorpal.js) */
/* UNE CORRECTION DE SCORE, UNE SEULE FOIS (20/11/2026 au soir, « tu peux remettre a 0 le score de yannick ? ca avait enregistre son ancien score sur le Chafer »,
   Mathieu) : sa page, ouverte avant le passage a Scorpal, lui a fait jouer le Chafer Cuirasse (1 000 000 PV) sous la cle de la semaine du 20/11 ; son essai de la
   semaine repart a zero (meilleur et essais) a la premiere lecture, la base est corrigee a part */
const CORRECTIONS_ILE = [{ nom: 'yannick-jadot', cle: '2026-11-20', si: 1000000 }];
function etatIleBoss() { S_.ileBoss = S_.ileBoss || { jours: {}, recus: {} }; const J = S_.ileBoss.jours; Object.keys(J).sort().slice(0, -8).forEach((k) => { delete J[k]; });
  const nom = S_.perso && S_.perso.nom; if (nom) CORRECTIONS_ILE.forEach((c) => { const Jc = J[c.cle], fait = (S_.ileBoss.corrections = S_.ileBoss.corrections || {}); if (c.nom === nom && Jc && Jc.meilleur === c.si && !fait[c.nom + c.cle]) { Jc.meilleur = 0; Jc.essais = 0; fait[c.nom + c.cle] = true; } });
  return S_.ileBoss; }
const partiesIle = () => [S_].concat(Object.values(S_.parties || {}).filter((e) => e && e.perso)); /* (la partie en cours et les autres du compte) */
const jourIleDe = (e, cle) => (e.ileBoss && e.ileBoss.jours && e.ileBoss.jours[cle]) || null;
/* LES ESSAIS EN PLUS (14/11/2026, « rajoute 5 essais a tout le monde sur le boss de l'ile et met moi en mode infini sur le boss de l'ile », Mathieu) : 5 essais offerts
   a tous la semaine du vendredi 13/11 (jusqu'au jeudi 19/11 inclus), et des essais sans limite pour son compte (TESTEURS_ULTI, 22-sorts.js) */
const ESSAIS_BONUS_ILE = { '2026-11-13': 5 };
/* ESSAIS SANS LIMITE POUR TOUS (15/11/2026, « met essai infini sur le boss de l'ile pour tout le monde », Mathieu) : seul le meilleur essai de la semaine compte toujours */
const ILE_ESSAIS_LIBRES = true;
const ileSansLimite = () => ILE_ESSAIS_LIBRES || (typeof ultiLibre === 'function' && ultiLibre());
const essaisMax = (cle) => (ileSansLimite() ? Infinity : ESSAIS_ILE_BOSS + (ESSAIS_BONUS_ILE[cle] || 0));
const essaisCompte = (cle) => MODE_TEST ? 0 : partiesIle().reduce((a, e) => a + ((jourIleDe(e, cle) || {}).essais || 0), 0); /* (3 essais par compte, toutes parties confondues) */
const meilleurCompte = (cle) => Math.max(0, ...partiesIle().map((e) => (jourIleDe(e, cle) || {}).meilleur || 0));
const aReclamerIle = () => Object.entries(etatIleBoss().jours).filter(([k, J]) => (new Date(k + 'T12:00:00').getDay() === JOUR_ILE_BOSS || ILE_EN_PLUS.has(k)) && !ILE_ANNULEES.has(k) && k !== semaineIleBoss() && J.meilleur > 0 && J.meilleur >= meilleurCompte(k) && !etatIleBoss().recus[k]); /* (le coffre va a la partie du meilleur essai) */
const jourIle = (cle) => (etatIleBoss().jours[cle] = etatIleBoss().jours[cle] || { essais: 0, meilleur: 0, boss: bossDuJour(cle) });
const prochainVendredi = () => { const d = new Date(tIle()); d.setDate(d.getDate() + ((JOUR_ILE_BOSS - d.getDay() + 7) % 7 || 7) + DECALAGE_ILE_J); return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/\b1 /, '1er '); };
/* LE TABLEAU DU CLASSEMENT DE L'ILE (17/11/2026, « fais un tableau un peu plus joli et affiche le nombre de try », Mathieu) : une ligne par joueur, rang
   (medailles pour le podium), joueur (icone de sa classe et son niveau), essais joues (sur ceux de la semaine quand ils sont limites), degats de son meilleur essai, avec une jauge
   rapportee au premier. Les 10 premiers ; si tu es plus loin, ta ligne s'ajoute en dessous avec ton vrai rang */
function tableauIle(L, cle) {
  const max = Math.max(1, ...L.map((j) => +j.degats || 0)), nEss = ESSAIS_ILE_BOSS + (ESSAIS_BONUS_ILE[cle] || 0), CL = { iop: 'Iop', cra: 'Cra', osa: 'Osa', roub: 'Roublard' }; /* (Osa : « Osamodas, niv. 92 » ne tenait pas sur un telephone) */
  const ligne = (j, i) => '<div class="ib-cl-l' + (i < 3 ? ' r' + (i + 1) : '') + (j.moi ? ' moi' : '') + '"><i class="jauge" style="width:' + (100 * (+j.degats || 0) / max).toFixed(1) + '%"></i>' +
    '<span class="rg">' + (i + 1) + '</span>' +
    '<span class="qui">' + (CL[j.classe] ? '<img src="assets/icones/' + j.classe + '.png?v=' + VERSION_MODELES + '" alt="">' : '<em></em>') + '<span><span class="nom"><b>' + echapper(j.nom || '?') + '</b>' + (j.moi ? '<small class="toi">toi</small>' : '') + '</span><small>' + (CL[j.classe] || '') + (j.niveau ? (CL[j.classe] ? ', ' : '') + 'niv. ' + j.niveau : '') + '</small></span></span>' +
    '<span class="ess"><b>' + ((+j.essais || 0) >= 99 ? '99+' : (+j.essais || 0)) + '</b>' + (ILE_ESSAIS_LIBRES ? '' : '<small>/' + nEss + '</small>') + '</span>' + /* (essais sans limite pour tous depuis le 15/11/2026 : le seul nombre joue ; la base le plafonne a 99, sql/086) */
    '<span class="deg">' + fmt(+j.degats || 0) + '</span></div>';
  const moi = L.findIndex((j) => j.moi);
  return '<div class="ib-cl"><div class="ib-cl-tete"><span>#</span><span>Joueur</span><span>Essais</span><span>Dégâts</span></div>' + L.slice(0, 10).map(ligne).join('') +
    (moi >= 10 ? '<div class="ib-cl-sep">…</div>' + ligne(L[moi], moi) : '') + '</div>';
}
async function classementIleBoss(cle) { /* le total et le classement de l'alliance ce jour-la (DAMOCLES/sql/069) */
  if (!ENLIGNE || !enLigneSv.compte) return null;
  try { const jeton = jetonInvite(), jwt = jeton ? null : (enLigneSv.jwt || await jetonSite()); const r = await rpc('ferme_ile_boss', { p_jeton: jeton, p_jour: cle }, jwt); return r && r.ok ? r : null; } catch (e) { return null; }
}
/* L'ILE QUAND LE BOSS EST TOMBE, ET DES RECOMPENSES EN CLAIR (18/11/2026, « la le boss il est tombe, on l'a vaincu : on peut pas mettre une autre image ? En bas
   on peut cliquer sur Partir, normalement on devrait pas pouvoir le refaire ; il faudrait que ca affiche qu'il a ete vaincu, en un peu plus gros ; plus besoin
   d'afficher ses sorts ; les recompenses, ameliorer l'esthetique ; le 15 % d'un niveau, 10 % de sa piece legendaire, on comprend pas. Fais-moi 3 propales et je
   t'en valide une », Mathieu ; retenue : la A, « le tampon »). Sa vie commune a 0 : plus d'essai (Partir grise, partirIleBoss refuse), ni regles ni repas, le
   boss en gris sous un tampon VAINCU. Les gains en trois cartes (s'il tient, s'il tombe, le podium), en vrais chiffres : l'XP selon ton niveau, l'icone et le
   nom de sa piece legendaire (« 1 chance sur 10 »), la panoplie de la piece offerte. Le mode test force le boss vaincu (ETAT_TEST.ileVaincu) et peut prendre un
   classement d'essai (ETAT_TEST.ileListe). */
const ileVaincue = (t, total) => (MODE_TEST ? !!ETAT_TEST.ileVaincu : total != null && total >= pvIleBoss(t));
const rangTxt = (i) => (i + 1) + (i ? 'e' : 'er');
function avantVendredi() { const d = new Date(tIle()), f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((JOUR_ILE_BOSS - d.getDay() + 7) % 7 || 7)), m = Math.max(0, f - d), j = Math.floor(m / 864e5), h = Math.floor((m % 864e5) / 36e5); return (j ? j + ' j ' : '') + h + ' h'; }
function gainsIle(t) { /* les recompenses, en « jetons » (image, chiffre, legende) : la participation, le boss tombe, le podium */
  const R = RECOMPENSES_ILE, l = niveau(S_.xp), xpDe = (f) => xpReel(Math.round((seuil(l + 1) - seuil(l)) * f), true), v = '?v=' + VERSION_MODELES;
  const img = (n) => '<img src="assets/icones/' + n + '.png' + v + '" alt="">';
  const k = (n) => ({ i: img('kama'), g: fmt(n), p: 'kamas' }), ru = (n, parf) => ({ i: img(parf ? 'rune-parfaite' : 'rune-forge'), g: String(n), p: parf ? 'rune' + (n > 1 ? 's' : '') + ' parfaite' + (n > 1 ? 's' : '') : 'rune' + (n > 1 ? 's' : '') + ' de forgemagie' });
  const x = (f) => { const n = xpDe(f); return n > 0 ? { i: '<span class="ig-xp">XP</span>', g: '+' + fmt(n), p: 'XP (selon ton niveau)' } : null; };
  const P = panosDuPalier(palierCourant()), pid = P[0].id + '-' + EMPLACEMENTS[0][0], leg = LEGENDAIRES.find((L) => L.boss === t), idl = leg && idLeg(leg);
  const piece = { i: img(iconeObjet(pid)), g: '1 pièce', p: 'de la panoplie ' + P.map((p) => p.nom).join(' ou ') + ', jet de ' + Math.round(R.tombe.piece * 100) + ' % ou plus' };
  const lg = idl && OBJETS[idl] ? { i: img(iconeObjet(idl)), g: '1 chance sur ' + Math.round(1 / R.tombe.leg), p: '✦ ' + OBJETS[idl].nom, leg: true } : null;
  const res = (n) => ({ i: img('ressources-choix'), g: String(n), p: 'ressources au choix' }); /* (les ressources du coffre, 21/11/2026 : 5 pour chaque participant, 30, 20, 10 au podium, dont le coffre remplace les 5) */
  const pcP = (q) => Object.assign({}, piece, { p: 'de la panoplie ' + P.map((p) => p.nom).join(' ou ') + ', jet de ' + Math.round(q * 100) + ' % ou plus' }), rid = P[0].id + '-' + EMPLACEMENTS[0][0] + '-rare',
    lgP = (q) => (lg ? Object.assign({}, lg, { g: '1 chance sur ' + Math.round(1 / q) }) : { i: img(iconeObjet(OBJETS[rid] ? rid : pid)), g: '1 pièce rare ★', p: 'de la panoplie ' + P.map((p) => p.nom).join(' ou ') + ', à coup sûr' }); /* (a la place de la chance de legendaire : ce boss n'en a pas) */ /* (Scorpal, 21/11/2026) */
  return { paliers: PALIERS_ILE.map((p) => [p.kamas && k(p.kamas), p.forge && ru(p.forge), p.res && res(p.res), p.piece && pcP(p.piece), p.leg && lgP(p.leg)].filter(Boolean)), /* (les paliers de l'alliance, 21/11/2026) */
    part:[k(R.participation.kamas), ru(R.participation.forge), x(R.participation.xp), res(RESSOURCES_ILE.participation)].filter(Boolean), tombe: [k(R.tombe.kamas), ru(R.tombe.forge), x(R.tombe.xp), piece, lg, res(RESSOURCES_ILE.participation)].filter(Boolean),
    podium: R.podium.map((p, i) => [k(p.kamas), p.parfaite ? ru(p.parfaite, true) : ru(p.forge), res(RESSOURCES_ILE.podium[i])]) };
}
const jetonsIle = (L, cl) => '<div class="ig-jetons' + (cl ? ' ' + cl : '') + '">' + L.map((j) => '<div class="ig-jeton' + (j.leg ? ' leg' : '') + '"><span class="ig-i">' + j.i + '</span><b>' + j.g + '</b><small>' + j.p + '</small></div>').join('') + '</div>';
/* LA JAUGE ET LA LISTE DES PALIERS (21/11/2026) : la jauge de la fiche, ses cinq reperes places a leur vrai seuil (jusqu'a 6 M, ou plus loin si l'alliance depasse),
   et une ligne par palier : son seuil, ce qu'il donne a chacun, coche quand il est atteint, le suivant mis en avant */
function jaugeIleHtml(total) {
  const n = palierIleAtteint(total), haut = Math.max(PALIERS_ILE[PALIERS_ILE.length - 1].seuil, total || 0) * 1.04, suiv = PALIERS_ILE[n];
  const txt = total == null ? (MODE_TEST ? 'Mode test : rien ne compte pour l\'alliance' : 'Connecte-toi pour voir le total de l\'alliance') : fmt(total) + ' dégâts' + (suiv ? ' · encore ' + fmt(suiv.seuil - total) + ' pour le palier ' + (n + 1) : ' · tous les paliers !');
  return '<div class="ib-barre ip-jauge"><i style="width:' + (100 * Math.min(1, (total || 0) / haut)).toFixed(1) + '%"></i>' + PALIERS_ILE.map((p, i) => '<s class="' + (i < n ? 'ok' : '') + '" style="left:' + (100 * p.seuil / haut).toFixed(1) + '%"><em>' + (i + 1) + '</em></s>').join('') + '<span>' + txt + '</span></div>';
}
function paliersIleHtml(t, total) {
  const G = gainsIle(t), n = palierIleAtteint(total);
  return '<div class="ip-liste">' + PALIERS_ILE.map((p, i) => '<div class="ip-l' + (i < n ? ' ok' : i === n && total != null ? ' suiv' : '') + '"><span class="ip-n">' + (i < n ? '✓' : i + 1) + '</span><div class="ip-s"><b>' + fmt(p.seuil) + '</b><small>' + (i < n ? 'atteint' : 'dégâts') + '</small></div>' + jetonsIle(G.paliers[i], 'mini') + '</div>').join('') + '</div>';
}
function recompensesIle(t, vaincu, rang, frappe, inf, total) { /* les trois cartes des recompenses ; inf : la semaine a paliers (21/11/2026), deux cartes : les paliers, le podium */
  const G = gainsIle(t), rien = vaincu && !frappe ? '<p class="ig-rien">Tu n\'as pas frappé ce boss cette semaine : pas de coffre pour toi. Le prochain arrive ' + prochainVendredi() + '.</p>' : '';
  /* (les coffres du podium, 21/11/2026, « on les met visuellement du coup pour le podium ? », puis « c'est pas tres propre, affiche pas ce que ca donne, reste
     vague », Mathieu : les trois coffres en grand, leur nom et leur place, sans le detail ; le contenu se decouvre a l'ouverture) */
  const podium = '<div class="ig-pods">' + RANG_COFFRE.map((rar, i) => '<div class="ig-pod2 ' + rar + (rang === i ? ' moi' : '') + '"><span class="ig-med m' + (i + 1) + '">' + (i + 1) + '</span>' +
    '<img src="assets/icones/coffre-' + (typeof lookCoffre === 'function' ? lookCoffre(rar) : rar) + '.png?v=' + VERSION_MODELES + '" alt=""><div><b>Coffre ' + ['légendaire', 'épique', 'rare'][i] + '</b><small>' + ['1re', '2e', '3e'][i] + ' place</small></div></div>').join('') + '</div>' +
    '<p class="ig-note">Des kamas, des runes et des ressources au choix, en plus de ta part. Plus la place est haute, plus le coffre est riche.</p>';
  const carte = (titre, cl, L, badge, ok) => '<div class="ig-carte ' + cl + '"><div class="ig-carte-t"><span>' + titre + '</span>' + (badge ? '<span class="ig-badge' + (ok ? ' ok' : '') + '">' + badge + '</span>' : '') + '</div>' + L + '</div>';
  return '<div class="hdv-section">Les récompenses' + (vaincu ? '' : ', le samedi suivant (le coffre arrive dans ton sac, à ouvrir quand tu veux)') + '</div>' + rien + (inf ? '<div class="ig-cartes deux">' +
    carte('Les paliers de l\'alliance', 'paliers', '<p class="ig-note ip-note">Chaque palier atteint par l\'alliance ajoute ses gains à ton coffre, pourvu que tu aies frappé le boss.</p>' + paliersIleHtml(t, total), palierIleAtteint(total) ? palierIleAtteint(total) + ' sur ' + PALIERS_ILE.length : 'si tu as frappé', palierIleAtteint(total) > 0) +
    carte('Le podium', 'podium', podium, 'en plus') + '</div>' : '<div class="ig-cartes">' +
    carte('S\'il tient', 'part' + (vaincu ? ' fini' : ''), jetonsIle(G.part), vaincu ? 'remplacé par mieux' : 'si tu as frappé') +
    carte(vaincu ? 'Il est tombé' : 'S\'il tombe', 'tombe', jetonsIle(G.tombe), vaincu ? (frappe ? '✓ gagné' : 'il fallait frapper') : 'si tu as frappé', vaincu && frappe) +
    carte('Le podium', 'podium', podium, 'en plus') + '</div>') +
    (ROUE_SORTIE ? '<p class="ig-note ig-chance"><img src="assets/icones/jeton-legendaire.png?v=' + VERSION_MODELES + '" alt="">Chaque coffre peut aussi cacher une pièce rare ★ ou un jeton légendaire, à jouer à la roue du Casino : plus tu finis haut au classement, plus tu as de chances.' +
    (jetonsLeg() > 0 ? ' <b>Tu as ' + jetonsLeg() + ' jeton' + (jetonsLeg() > 1 ? 's' : '') + ' : la roue t\'attend au Casino.</b>' : '') + '</p>'
    : '<p class="ig-note">Chaque coffre peut aussi cacher une pièce rare ★ : plus tu finis haut au classement, plus tu as de chances.</p>'); /* (la roue et ses jetons : avec le palier 11, 29n) */
}
function teteIleVaincue(t, cle, liste, rang, frappe) { /* le haut de la fiche : le boss en gris sous le tampon, le titre en grand, la suite, ton essai */
  const B = MONSTRES[t], nom = (B.nomIle || B.nom) + ' colossal' + (B.fem ? 'e' : ''), e = B.fem ? 'e' : '';
  const moi = '<div class="puces arene-puces">' + (frappe ? '<span class="puce bonne">ton meilleur essai : ' + fmt(meilleurCompte(cle) || (rang >= 0 ? +liste[rang].degats : 0)) + ' dégâts</span>' : '<span class="puce mauvaise">tu ne l\'as pas frappé' + e + '</span>') +
    (rang >= 0 ? '<span class="puce">' + rangTxt(rang) + ' sur ' + liste.length + '</span>' : '') + '</div>';
  return '<div class="ibv-a"><div class="ibv-img"><img src="assets/icones/' + (B.iconeIle || B.icone) + '.png?v=' + VERSION_MODELES + '" alt=""><span class="ibv-tampon">Vaincu' + e + '</span></div><div><div class="ibv-titre">' + nom + ' est tombé' + e + ' !</div>' +
    '<p>L\'alliance l\'a abattu' + e + ' cette semaine : ' + fmt(pvIleBoss(t)) + ' PV, tous à terre. Plus d\'essai possible.</p><p>Un nouveau boss arrive <b>' + prochainVendredi() + '</b>, dans ' + avantVendredi() + '.</p>' + moi + '</div></div>';
}
function ouvrirIleBoss() { /* la fiche de l'ile : le boss du jour, tes essais, la vie commune, les recompenses, le classement */
  const cle = semaineIleBoss(), l = niveau(S_.xp), v = '?v=' + VERSION_MODELES, aReclamer = aReclamerIle();
  const t = bossDuJour(cle), B = MONSTRES[t], J = jourIle(cle), reste = Math.max(0, essaisMax(cle) - essaisCompte(cle));
  const raison = l < NIV_ILE_BOSS ? 'Il faut le niveau ' + NIV_ILE_BOSS + '.' : !reste ? 'Tes ' + essaisMax(cle) + ' essais de la semaine sont pris : un nouveau boss arrive ' + prochainVendredi() + '.' : '';
  const total = ileBossTotal != null && cle && !MODE_TEST ? ileBossTotal : null, pc = total != null ? Math.min(100, 100 * total / pvIleBoss(t)) : 0;
  const liste = MODE_TEST ? ETAT_TEST.ileListe || null : ileBossListe, rang = liste ? liste.findIndex((j) => j.moi) : -1;
  const inf = ileInfinie(cle), totP = MODE_TEST ? (ETAT_TEST.ileTotal != null ? ETAT_TEST.ileTotal : null) : total; /* (les paliers de l'alliance, 21/11/2026 ; le mode test peut prendre un total d'essai) */
  if (!inf && ileVaincue(t, total)) { /* le boss est tombe : sa fiche de vaincu, plus d'essai (18/11/2026) */
    const frappe = meilleurCompte(cle) > 0 || rang >= 0, fin = 'Il est tombé : plus d\'essai cette semaine. Nouveau boss ' + prochainVendredi() + '.';
    ouvrirModale('ileboss', entete('L\'Île des boss') + teteIleVaincue(t, cle, liste, rang, frappe) + recompensesIle(t, true, rang, frappe) +
      '<div class="hdv-section">Le classement final de la semaine</div><div id="ileboss-classement">' + (liste ? (liste.length ? tableauIle(liste, cle) : '<p class="hdv-aide">Personne n\'a frappé.</p>') : '<p class="hdv-aide">Chargement…</p>') + '</div>' +
      '<div class="act-bas"><small>' + fin + '</small><button class="btn discret" data-montgolfiere="carte">La carte des vents</button>' + (aReclamer.length ? '<button class="btn kamas" data-montgolfiere="reclamerIleBoss">Ouvrir le coffre de la semaine</button>' : '') + (!aReclamer.length && etatIleBoss().dernierCoffre ? '<button class="btn discret" data-montgolfiere="revoirCoffreIle">Mon dernier coffre</button>' : '') + '<button class="btn kamas" disabled>Partir</button></div>');
    if (!ouvrirIleBoss.relu && !MODE_TEST) classementIleBoss(cle).then((r) => { if (!r || modaleOuverte !== 'ileboss') return; ileBossTotal = r.total; ileBossListe = r.joueurs; ouvrirIleBoss.relu = true; try { ouvrirIleBoss(); } finally { ouvrirIleBoss.relu = false; } });
    return; }
  ouvrirModale('ileboss', entete('L\'Île des boss') + '<div class="arene-tete"><img src="assets/icones/' + (B.iconeIle || B.icone) + '.png' + v + '" alt=""><div><b>' + (B.nomIle || B.nom) + ' colossal' + (B.fem ? 'e' : '') + ' est là</b><p>Toute la semaine, jusqu\'à ' + finSemaineIle() + ' à 23 h 59 : un nouveau boss chaque samedi' + (inf ? '. <b>Sa vie est sans fin</b> : chacun tape tant qu\'il tient, et les dégâts de toute l\'alliance s\'additionnent pour franchir des paliers.' : ', avec une vie neuve. Toute l\'alliance tape sur la même vie.') + '</p></div></div>' +
    '<div class="puces arene-puces"><span class="puce ' + (l >= NIV_ILE_BOSS ? 'bonne' : 'mauvaise') + '">ouvert dès le niveau ' + NIV_ILE_BOSS + '</span><span class="puce">boss niveau ' + niveauIle() + ' pour tous</span>' + '<span class="puce ' + (reste ? 'bonne' : 'mauvaise') + '">' + (reste === Infinity ? 'essais sans limite' : reste + ' essai' + (reste > 1 ? 's' : '') + ' sur ' + essaisMax(cle) + ' cette semaine') + '</span><span class="puce">ton meilleur : ' + fmt(meilleurCompte(cle)) + '</span>' + '<span class="puce">gratuit</span></div>' +
    (inf ? '<div class="hdv-section">Les paliers de l\'alliance</div>' + jaugeIleHtml(totP) : '<div class="hdv-section">La vie du boss, pour toute l\'alliance</div><div class="ib-barre"><i style="width:' + (100 - pc).toFixed(1) + '%"></i><span>' + (total != null ? fmt(Math.max(0, pvIleBoss(t) - total)) + ' / ' + fmt(pvIleBoss(t)) + ' PV' : MODE_TEST ? 'Mode test : boss au choix, essais libres, rien ne compte pour l\'alliance' : 'Connecte-toi pour voir la vie commune') + '</span></div>') +
    '<ul class="arene-regles"><li><b>' + (ILE_ESSAIS_LIBRES ? 'Essais sans limite' : ESSAIS_ILE_BOSS + ' essais par semaine' + (ESSAIS_BONUS_ILE[cle] ? ' (+' + ESSAIS_BONUS_ILE[cle] + ' offerts cette semaine)' : '')) + ', seul le meilleur compte</b> : tes dégâts sur le boss pendant ton meilleur essai s\'ajoutent à ceux de l\'alliance. Les essais sont par compte, toutes tes parties confondues.</li>' +
    '<li><b>Il est au niveau ' + niveauIle() + ' pour tout le monde</b> (celui du dernier palier ouvert), quels que soient ton niveau et ta classe, et enrage de plus en plus : toutes les ' + ENRAGE_ILE.periode + ' s, lui et sa troupe gagnent ' + Math.round(ENRAGE_ILE.pas * 100) + ' % de dégâts, de vitesse de déplacement et de vitesse d\'attaque, et leurs sorts reviennent ' + Math.round(ENRAGE_ILE.pas * 100) + ' % plus vite. Toute l\'île est à toi : esquive tant que tu peux, et tape le plus fort possible.</li>' +
    '<li><b>Sa troupe le protège</b>, comme sur ta ferme : dégage-la pour bien le toucher. Ni tours ni arbalète ici, ton perso seul.</li></ul>' +
    recompensesIle(t, false, rang, false, inf, totP) +
    (raison ? '' : sectionPotsBonus('l\'essai') + sectionRepas('ile')) +
    '<div class="hdv-section">Le classement de la semaine</div><div id="ileboss-classement"><p class="hdv-aide">Chargement…</p></div>' +
    '<div class="act-bas">' + (raison ? '<small>' + raison + '</small>' : '') + '<button class="btn discret" data-montgolfiere="carte">La carte des vents</button>' + (aReclamer.length ? '<button class="btn kamas" data-montgolfiere="reclamerIleBoss">Ouvrir le coffre de la semaine</button>' : '') + (!aReclamer.length && etatIleBoss().dernierCoffre ? '<button class="btn discret" data-montgolfiere="revoirCoffreIle">Mon dernier coffre</button>' : '') + '<button class="btn kamas" data-montgolfiere="partirIleBoss"' + (raison ? ' disabled' : '') + '>Partir</button></div>');
  classementIleBoss(cle).then((r0) => { const e = document.getElementById('ileboss-classement'); if (!e) return; if (!MODE_TEST) { ileBossTotal = r0 ? r0.total : null; ileBossListe = r0 ? r0.joueurs : null; }
    const r = r0 || (MODE_TEST && ETAT_TEST.ileListe ? { total: 0, joueurs: ETAT_TEST.ileListe } : null); /* (le classement d'essai du mode test) */
    if (!inf && r0 && !MODE_TEST && r0.total >= pvIleBoss(t) && modaleOuverte === 'ileboss') { ouvrirIleBoss.relu = true; try { ouvrirIleBoss(); } finally { ouvrirIleBoss.relu = false; } return; } /* (il vient de tomber : la fiche du vaincu) */
    if (!r) { e.innerHTML = '<p class="hdv-aide">Le classement s\'affiche quand tu joues connecté à ton compte.</p>'; return; }
    e.innerHTML = r.joueurs.length ? tableauIle(r.joueurs, cle) : '<p class="hdv-aide">Personne n\'a encore frappé : à toi l\'honneur !</p>';
    const b = document.querySelector('.ib-barre');
    if (inf) { if (!MODE_TEST && r0) { const n = palierIleAtteint(r0.total), li = document.querySelector('.ip-liste'), bg = document.querySelector('.ig-carte.paliers .ig-badge'); if (b) b.outerHTML = jaugeIleHtml(r0.total); if (li) li.outerHTML = paliersIleHtml(t, r0.total);
      if (bg) { bg.textContent = n ? n + ' sur ' + PALIERS_ILE.length : 'si tu as frappé'; bg.classList.toggle('ok', n > 0); } } } /* (les paliers a jour avec le total lu, 21/11/2026) */
    else if (b) { b.querySelector('i').style.width = Math.max(0, 100 - 100 * r.total / pvIleBoss(t)).toFixed(1) + '%'; b.querySelector('span').textContent = fmt(Math.max(0, pvIleBoss(t) - r.total)) + ' / ' + fmt(pvIleBoss(t)) + ' PV'; } });
}
async function partirIleBoss() {
  const cle = semaineIleBoss();
  const J = jourIle(cle); if (!ileInfinie(cle) && ileVaincue(bossDuJour(cle), MODE_TEST ? null : ileBossTotal)) { toast(MONSTRES[bossDuJour(cle)].nom + ' est déjà tombé : plus d\'essai cette semaine. Nouveau boss ' + prochainVendredi() + '.', 'alerte'); return; } /* (18/11/2026 : plus d'essai sur un boss a 0 PV) */
  if (essaisCompte(cle) >= essaisMax(cle)) { toast('Tes ' + essaisMax(cle) + ' essais de la semaine sont pris : un nouveau boss arrive ' + prochainVendredi() + '.', 'alerte'); return; }
  if (niveau(S_.xp) < NIV_ILE_BOSS) { toast('L\'île des boss ouvre au niveau ' + NIV_ILE_BOSS + '.'); return; }
  if (!peutPartir('ile')) return;
  areneSuite = true; fermerModale(); areneSuite = false;
  if (lieu !== 'ile') {
    if (!(await allerSur('ile'))) { toast('Le ballon n\'a pas pu décoller (chargement de l\'île), réessaie.', 'alerte'); return; }
    compter('ileBossVisites');
  }
  const p = new T.Vector3(2.2, 0, 3.0).applyAxisAngle(new T.Vector3(0, 1, 0), ROT_ILE_BOSS).add(ILE_BOSS), u = paysanMesh.userData; paysanMesh.position.set(p.x, 0, p.z); u.y = 0; u.angle = Math.atan2(ILE_BOSS.x - p.x, ILE_BOSS.z - p.z); paysanMesh.rotation.set(0, u.angle, 0); u.charge = false;
  if (ileBossTotal == null) classementIleBoss(cle).then((r) => { if (r) { ileBossTotal = r.total; ileBossListe = r.joueurs; } });
  toast('L\'île des boss ! ' + (MONSTRES[bossDuJour(cle)].nomIle || MONSTRES[bossDuJour(cle)].nom) + ' sort de l\'arche-crâne...', 'alerte');
  setTimeout(() => { if (lieu === 'ile' && !combat && !VOYAGE.retour) lancerIleBoss(); }, 1800); /* (pas pendant un retour a la ferme, 03/12/2026 : VOYAGE, 28-voyage.js) */
}
function lancerIleBoss() {
  const cle = semaineIleBoss(); if (combat || !paysanMesh || lieu !== 'ile') return; const J = jourIle(cle); if (essaisCompte(cle) >= essaisMax(cle)) return;
  J.essais++; sauver(); /* (l'essai compte des qu'il commence) */
  const t = J.boss = bossDuJour(cle), n = vagueDuBoss(t);
  nouveauCombat('ile', { n, arene: { k: 0, ileBoss: true, cle, boss: t, deg: 0, t: 0, pas: 0, avant: MODE_TEST ? 0 : Math.max(0, (ileBossTotal || 0) - meilleurCompte(cle)), infini: ileInfinie(cle), meilleur0: MODE_TEST ? 0 : meilleurCompte(cle) }, attente: 99, ...potsDeVague() }); /* (chaque essai part avec toute sa vie) */
  { const repas = appliquerRepas(); if (repas.length) setTimeout(() => toast('Repas avant l\'essai : ' + texteRepas(repas) + '.', 'or'), 2600); }
  ouvrirHudCombat();
  const g = new T.Vector3(-6.4, 0, -6.4).applyAxisAngle(new T.Vector3(0, 1, 0), ROT_ILE_BOSS).add(ILE_BOSS); apparaitre(t, { x: g.x, z: g.z }); { const b = combat.monstres[combat.monstres.length - 1]; if (b && b.type === t && b.etat === 'grimpe') b.t = 0; } /* (il sort de l'arche-crane, tout de suite : plus d'attente au hasard jusqu'a 0,8 s avant qu'il monte, 20/11/2026) */
  son('vague'); toast((MONSTRES[t].nomIle || MONSTRES[t].nom) + ' colossal' + (MONSTRES[t].fem ? 'e' : '') + ' ! Tape le plus fort possible : il enrage toutes les ' + ENRAGE_ILE.periode + ' s.', 'alerte'); majCombatHud();
}
function finIleBoss(abandon, tombe) {
  const c = combat; if (!c || c.fin || c.genre !== 'ile') return;
  nettoyerCombat(c, true);
  /* (la vie de la ferme reste celle d'avant le voyage : un essai rate ne te renvoie pas a 1 PV) */
  const A = c.arene, J = jourIle(A.cle), d = Math.round(A.deg), mc = meilleurCompte(A.cle), record = d > mc; if (record && ileBossTotal != null && !MODE_TEST) ileBossTotal += d - mc; if (d > J.meilleur) J.meilleur = d; /* (record : le meilleur du compte, toutes parties) */ compter('ileBossEssais');
  son(tombe || record ? 'victoire' : 'defaite'); if (tombe || record) confettis(tombe ? 80 : 40);
  const reste = Math.max(0, essaisMax(A.cle) - essaisCompte(A.cle)), B = MONSTRES[A.boss], m = Math.floor(A.t / 60), sec = Math.round(A.t % 60);
  ouvrirModale('ileboss-fin', entete(tombe ? B.nom + ' est tombé !' : abandon ? 'Tu quittes l\'île' : 'À terre !') +
    '<div class="arene-bilan"><div class="gros degats">' + fmt(d) + '</div><div class="sous">dégâts sur ' + leNom(B, true) + '</div>' + (record ? '<div class="record">★ Ton meilleur essai de la semaine !</div>' : '<div class="sous">ton meilleur cette semaine : ' + fmt(meilleurCompte(A.cle)) + '</div>') + '</div>' +
    '<div class="recap-combat">' + ligneRecap('cadence', 'Tenu', (m ? m + ' min ' : '') + sec + ' s') + ligneRecap('rage', 'Sa rage', '+' + Math.round(A.pas * ENRAGE_ILE.pas * 100) + ' %') + ligneRecap('renfort', 'Monstres abattus', c.st.tues) +
    ligneRecap('degats', 'Dégâts par seconde (sur lui)', fmt(Math.round(d / Math.max(1, A.t)))) + /* (18/11/2026, « il faudrait indiquer aussi le DPS par seconde », Mathieu : ses dégâts divisés par le temps tenu) */
    /* (16/11/2026, « rajoute le récapitulatif des dégâts faits aussi », Mathieu : les lignes du bilan des vagues, et le détail par source) */
    ligneRecap('degats', 'Tes dégâts (boss et troupe)', fmt(Math.round(c.st.inflige))) + ligneRecap('puissance', 'Ton plus gros coup', fmt(Math.round(c.st.max))) + ligneRecap('vita', 'Dégâts reçus', fmt(Math.round(c.st.recus))) +
    ligneRecap('soin', 'Soins reçus', fmt(Math.round(c.st.soins || 0))) + (c.st.menthe >= 1 ? ligneRecap('soin', 'Dont Menthe', fmt(Math.round(c.st.menthe))) : '') + ligneRecap('etoile', 'Sorts et ultis lancés', c.st.sorts) + '</div>' + detailCombat(c) +
    (A.infini && !MODE_TEST && ileBossTotal != null ? '<div class="hdv-section">Les paliers de l\'alliance</div>' + jaugeIleHtml(ileBossTotal) : '') + /* (21/11/2026 : ou en est l'alliance apres ton essai) */
    '<p class="hdv-aide">Le coffre de la semaine s\'ouvre tout seul à ta ferme ' + prochainVendredi() + (A.infini ? ', avec les gains de chaque palier atteint par l\'alliance, et un coffre en plus si tu finis sur le podium.' : ', selon ton meilleur essai et si l\'alliance l\'a fait tomber.') + '</p>' +
    '<div class="act-bas"><small style="color:#a9adb5">' + (reste === Infinity ? 'Essais sans limite' : reste + ' essai' + (reste > 1 ? 's' : '') + ' restant' + (reste > 1 ? 's' : '') + ' cette semaine') + '</small><button class="btn discret" data-montgolfiere="rentrer">Rentrer à la ferme</button><button class="btn kamas" data-montgolfiere="ileBoss"' + (reste ? '' : ' disabled') + '>Réessayer</button></div>'); /* (16/11/2026, « quand on veut réessayer direct, qu'on nous propose de manger nos fruits et boire nos potions », Mathieu : Réessayer rouvre la fiche de l'île, ses repas et ses pots, d'où l'on repart) */
  rendreHaut(); sauver();
}
/* LE COFFRE DE L'ILE, TOUT SEUL (02/11/2026, « on recoit a quel moment les recompenses de classement, de participation ? il faudrait un message ou une notif
   avec les gains quand on les recoit », Mathieu) : avant, il fallait penser a rouvrir la fiche de l'ile et toucher « Ouvrir le coffre de la semaine ». Maintenant,
   des que la semaine est finie (le vendredi), il s'ouvre de lui-meme a la ferme, connecte, sans fenetre ni combat en cours, et sa fenetre detaille les gains.
   Le bouton de la fiche reste. Un classement illisible : un nouvel essai toutes les 5 min, sans message. */
/* LA COMPENSATION (21/11/2026, « on donne a Dino et Yannick une recompense de compensation a leur prochaine connexion ? 10 ressources de leur choix parmi une liste
   + 2 runes de forgemagie +20 % », Mathieu) : a leur prochaine connexion, a la ferme, une fenetre : ils repartissent 10 ressources comme ils veulent dans la liste, et
   recoivent 2 runes de forgemagie. Une fois par compte (toutes ses parties). « Plus tard » la referme jusqu'a la connexion suivante */
const COMPENSATION_ILE = { cle: 'scorpal-2026-11-21', comptes: ['dinomight-kight', 'yannick-jadot'], n: 10, forge: 2,
  liste: ['ecorce_abraknyde', 'soie_arakne', 'ecaille_tortue', 'plume_kanniboul', 'couenne', 'kaliptus', 'poil_wabbit', 'ecaille_drag', 'eclat_craq', 'dent_bwork'] };
const choixCompensation = {};
const compensationDue = () => typeof enLigneSv !== 'undefined' && COMPENSATION_ILE.comptes.includes(String(enLigneSv.pseudo || '').toLowerCase()) && !partiesIle().some((e) => e.compensations && e.compensations[COMPENSATION_ILE.cle]);
function ouvrirCompensation() {
  const C = COMPENSATION_ILE, total = C.liste.reduce((t, r) => t + (choixCompensation[r] || 0), 0), reste = C.n - total;
  ouvrirModale('compensation-ile', entete('Une compensation pour toi') + '<p class="hdv-aide">Scorpal a été corrigé (il se laissait distancer à l\'infini) et les scores de la semaine repartent de zéro. Tu l\'avais abattu : choisis <b>' + C.n + ' ressources</b> dans la liste, et reçois <b>' + C.forge + ' runes de forgemagie</b> (+20 % de jet).</p>' +
    '<div class="hdv-section">Tes ' + C.n + ' ressources : encore ' + reste + ' à choisir</div>' +
    C.liste.map((r) => { const n = choixCompensation[r] || 0; return '<div class="art"><img src="assets/icones/' + r + '.png?v=' + VERSION_MODELES + '" alt="" style="width:40px;height:40px"><div><b>' + PAR_ID[r].nom + '</b><div class="desc">Tu en as ' + fmt(S_.grange[r] || 0) + '</div></div>' +
      '<div class="act" style="display:flex;flex-direction:row;gap:6px;align-items:center"><button class="btn mini discret" data-comp-moins="' + r + '"' + (n ? '' : ' disabled') + '>−</button> <b style="display:inline-block;min-width:26px;text-align:center">' + n + '</b> <button class="btn mini discret" data-comp-plus="' + r + '"' + (reste ? '' : ' disabled') + '>+</button></div></div>'; }).join('') +
    '<div class="act-bas"><button class="btn discret" data-comp-tard>Plus tard</button><button class="btn kamas" data-comp-ok' + (reste ? ' disabled' : '') + '>Recevoir</button></div>');
}
function recevoirCompensation() {
  const C = COMPENSATION_ILE; if (!compensationDue()) return; const L = C.liste.filter((r) => choixCompensation[r] > 0), total = L.reduce((t, r) => t + choixCompensation[r], 0); if (total !== C.n) return;
  L.forEach((r) => { S_.grange[r] = (S_.grange[r] || 0) + choixCompensation[r]; delete choixCompensation[r]; }); runes().forge = (runes().forge || 0) + C.forge;
  (S_.compensations = S_.compensations || {})[C.cle] = true; sauver(); rendreHaut(); fermerModale(); son('niveau'); confettis(40);
  toast('Compensation reçue : ' + C.n + ' ressources et ' + C.forge + ' runes de forgemagie. Merci d\'avoir joué le jeu !', 'or');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-comp-plus],[data-comp-moins],[data-comp-ok],[data-comp-tard]'); if (!b) return; const C = COMPENSATION_ILE;
  if (b.dataset.compPlus) { const total = C.liste.reduce((t, r) => t + (choixCompensation[r] || 0), 0); if (total < C.n) choixCompensation[b.dataset.compPlus] = (choixCompensation[b.dataset.compPlus] || 0) + 1; ouvrirCompensation(); return; }
  if (b.dataset.compMoins) { choixCompensation[b.dataset.compMoins] = Math.max(0, (choixCompensation[b.dataset.compMoins] || 0) - 1); ouvrirCompensation(); return; }
  if (b.hasAttribute('data-comp-ok')) { recevoirCompensation(); return; }
  if (b.hasAttribute('data-comp-tard')) { compensationAuto.plusTard = true; fermerModale(); }
});
function compensationAuto() { /* (a la ferme, connecte, sans fenetre ni combat ; une fois par seconde au plus) */
  try { cadeauJoueurAuto(); } catch (e) { /* rien */ }   /* (les cadeaux de Ror : ici, car 29zg-coffres-sac.js remplace coffreIleAuto et n'appelle plus que compensationAuto, 14/12/2026) */
  if (compensationAuto.plusTard || !S_ || !S_.perso || enAccueil || combat || modaleOuverte || lieu !== 'ferme' || lecon.ouverte || !ENLIGNE || !enLigneSv.compte) return;
  if (compensationAuto.t && Date.now() - compensationAuto.t < 1000) return; compensationAuto.t = Date.now(); if (compensationDue()) { compensationAuto.plusTard = true; ouvrirCompensation(); } /* (une fois par connexion : fermee a la croix ou a Echap, elle ne revient qu'a la connexion suivante, 21/11/2026) */
}
/* LES CADEAUX DE MATHIEU A UN JOUEUR (14/12/2026, « envoie lui un jeton : tiens jeton pour toi le malchanceux, va le jouer a la roue du casino », a kazz) :
   a sa prochaine connexion, a la ferme, une fenetre avec le message et le cadeau ; « Merci ! » le donne. Une fois par compte (toutes ses parties) ;
   fermee sans le prendre, elle revient a la connexion suivante */
const CADEAUX_JOUEURS = [{ cle: 'jeton-kazz-2026-12-14', de: 'Ror', comptes: ['kazz'], jetons: 1, mot: 'Tiens, jeton pour toi le malchanceux, va le jouer à la roue du Casino !' },
  /* (14/12/2026, « avoir atteint le niveau 50 et 10 h de jeu, ces deux conditions », puis « il faudrait que ce soit automatique », Mathieu : tout compte qui a une
     partie au niveau 50 ou plus et 10 h de jeu le recoit, ceux de ce soir comme ceux qui y arriveront ; le temps de jeu vient du serveur a la connexion, sql/101) */
  { cle: 'jeton-n50-10h-2026-12-14', de: 'Ror', parPerso: () => typeof compteTest === 'function' && compteTest(), cond: () => (enLigneSv.tempsJeu || 0) >= 10 * 3600 && niveau(S_.xp || 0) >= 50, jetons: 1, /* (21/12/2026, « une fois que tu as depasse 10h de jeu globale sur ton compte peu importe le personnage, tous les persos de niveau 50 recoivent un jeton », Mathieu : un par perso, plus un par compte ; le perso qui l'a deja eu ne le recoit pas deux fois. Puis « tout ca tu le push que sur ma partie pour le moment, pas sur les autres » : sur son seul compte (compteTest) ; les autres joueurs gardent un jeton par compte) */
    mot: 'Niveau 50 avec ce perso et plus de 10 heures sur la ferme : merci de la faire vivre ! Voilà un jeton légendaire, va tenter ta chance à la roue du Casino.' }];
const cadeauDu = () => typeof enLigneSv === 'undefined' ? null : CADEAUX_JOUEURS.find((C) => (C.cond ? C.cond() : C.comptes.includes(String(enLigneSv.pseudo || '').toLowerCase())) && (String(enLigneSv.pseudo || '').toLowerCase() !== 'rorschach' || (C.parPerso && C.parPerso())) && !(C.parPerso && C.parPerso() ? [S_] : partiesIle()).some((e) => e.cadeauxRecus && e.cadeauxRecus[C.cle])) || null;
function ouvrirCadeauJoueur(L) { L = [].concat(L); const n = L.reduce((t, C) => t + (C.jetons || 0), 0);
  ouvrirModale('cadeau-joueur', entete('Un cadeau de ' + (L[0].de || 'Ror')) + '<div style="text-align:center"><img src="assets/icones/jeton-legendaire.png?v=' + VERSION_MODELES + '" alt="Jeton légendaire" style="width:96px;height:96px">' +
    L.map((C) => '<p style="font-size:1rem;font-weight:800;margin:8px 0 4px">« ' + C.mot + ' »</p>').join('') + '<p class="hdv-aide">' + (n > 1 ? n + ' jetons légendaires ajoutés' : 'Un jeton légendaire ajouté') + ' : un tour de la roue légendaire chacun, dans le hall du Casino.</p></div>' +
    '<div class="act-bas"><button class="btn kamas" data-cadeau-ok>Merci !</button></div>');
}
/* (14/12/2026, « il me dit qu'il recoit toujours rien », Mathieu : le jeton n'etait donne qu'au clic sur « Merci ! », et une autre fenetre de la connexion pouvait
   remplacer la notre aussitot ; il est maintenant donne et sauve des que les conditions sont remplies, la fenetre ne fait que prevenir, et un message reste dans le fil) */
function donnerCadeauxJoueur() { const L = []; let C; while ((C = cadeauDu())) { S_.jetonsLeg = (S_.jetonsLeg || 0) + (C.jetons || 0); (S_.cadeauxRecus = S_.cadeauxRecus || {})[C.cle] = true; L.push(C); }
  if (!L.length) return null; sauver(); rendreHaut(); if (typeof majBoutonRoue === 'function') try { majBoutonRoue(); } catch (e) { /* rien */ }
  const n = L.reduce((t, x) => t + (x.jetons || 0), 0); toast('🎁 Cadeau de ' + (L[0].de || 'Ror') + ' : ' + (n > 1 ? n + ' jetons légendaires' : 'un jeton légendaire') + ', à jouer à la roue du Casino !', 'or'); return L; }
document.addEventListener('click', (e) => { if (e.target.closest('[data-cadeau-ok]')) { fermerModale(); son('niveau'); confettis(40); } });
function cadeauJoueurAuto() {
  if (!S_ || !S_.perso || enAccueil || !ENLIGNE || !enLigneSv.compte) return;
  if (cadeauJoueurAuto.t && Date.now() - cadeauJoueurAuto.t < 1000) return; cadeauJoueurAuto.t = Date.now();
  if (cadeauDu()) { const L = donnerCadeauxJoueur(); if (L) cadeauJoueurAuto.attente = (cadeauJoueurAuto.attente || []).concat(L); }   /* (donne tout de suite, meme en combat ou fenetre ouverte) */
  if (cadeauJoueurAuto.attente && cadeauJoueurAuto.attente.length && !combat && !modaleOuverte && lieu === 'ferme' && !lecon.ouverte) { const L = cadeauJoueurAuto.attente; cadeauJoueurAuto.attente = null; ouvrirCadeauJoueur(L); }
}
function coffreIleAuto() {
  compensationAuto();
  if (!S_ || !S_.perso || enAccueil || combat || modaleOuverte || lieu !== 'ferme' || lecon.ouverte || reclamerIleBoss.enCours || !ENLIGNE || !enLigneSv.compte) return;
  if (coffreIleAuto.t && Date.now() - coffreIleAuto.t < 5 * 60000) return;
  if ((etatIleBoss().aChoisir || 0) > 0 && !aReclamerIle().length) { coffreIleAuto.t = Date.now(); ouvrirChoixIle(); return; } /* (des ressources au choix pas encore prises : la fenetre revient, 21/11/2026) */
  if (!aReclamerIle().length) return; coffreIleAuto.t = Date.now(); reclamerIleBoss(true);
}
async function reclamerIleBoss(auto) { /* le coffre de la semaine finie : la participation, ou mieux s'il est tombe, et le podium ; auto : ouvert tout seul a la ferme (coffreIleAuto) */
  if (reclamerIleBoss.enCours) return; const S0 = etatIleBoss(), L = aReclamerIle(); if (!L.length) return;
  reclamerIleBoss.enCours = true; /* (un double clic ne paie plus deux fois) */
  try {
  const lignes = []; let rangCoffre = 3; /* (la meilleure place du podium parmi les semaines : le coffre montre, 29k-coffres-podium.js) */
  const cumul = { k: 0, f: 0, p: 0, xp: 0, objets: [], res: 0 }; /* (les cartes de l'ouverture facon jeux mobiles, 29m-ouverture-coffre.js) */
  for (const [k, J] of L) {
    const r = await classementIleBoss(k); if (!r) { if (!auto) toast('Le classement de l\'île n\'est pas lisible pour l\'instant (hors connexion ?) : ton coffre t\'attend, réessaie dans un moment.', 'alerte'); continue; } /* (avant le 16/10/2026 : la participation, et la recompense du boss tombe perdue) */
    const inf = ileInfinie(k), nP = inf ? palierIleAtteint(r.total) : 0, GP = PALIERS_ILE.slice(0, nP), somme = (f) => GP.reduce((a, p) => a + (p[f] || 0), 0); /* (les paliers de l'alliance, 21/11/2026 : tous ceux atteints s'additionnent) */
    const tombe = !inf && !!(r && r.total >= pvIleBoss(J.boss)), rang = r ? r.joueurs.findIndex((j) => j.moi) : -1, B = MONSTRES[J.boss] || MONSTRES.koulosse,
      R = inf ? { kamas: somme('kamas'), forge: somme('forge'), xp: 0, piece: (GP.find((p) => p.piece) || {}).piece || 0, leg: (GP.find((p) => p.leg) || {}).leg || 0 } : tombe ? RECOMPENSES_ILE.tombe : RECOMPENSES_ILE.participation;
    S0.recus[k] = true; if (typeof ogrinesIle === 'function') try { ogrinesIle(k, nP, rang); } catch (e) { /* rien */ } S_.kamas += R.kamas; runes().forge = (runes().forge || 0) + R.forge; let xp = Math.round((seuil(niveau(S_.xp) + 1) - seuil(niveau(S_.xp))) * R.xp); gagnerXp(xp, false, true); xp = gagnerXp.dernier; /* (le vrai gain, affiche) */
    /* « on pourrait etre plus explicite sur les gains, c'est pas tres clair » (Mathieu, 17/10/2026) : ce qui s'est passe, puis ce que tu recois ligne par
       ligne (la participation ou le boss tombe, le bonus du classement), le total, et ce que le boss tombe aurait donne */
    const runesTxt = (n, parf) => [n ? n + ' rune' + (n > 1 ? 's' : '') + ' de forgemagie' : '', parf ? parf + ' rune' + (parf > 1 ? 's' : '') + ' parfaite' + (parf > 1 ? 's' : '') : ''].filter(Boolean).join(', ');
    const base = [fmt(R.kamas) + ' kamas', runesTxt(R.forge, 0), xp ? fmt(xp) + ' XP' : ''].filter(Boolean); /* (sans XP quand le boss tombe, 21/11/2026) */
    let totK = R.kamas, totF = R.forge, totP = 0; const objets = [];
    if (tombe || R.piece) { const id = tirerPiece(panoAuHasard(palierCourant()), 1), cle = donnerObjet(id, R.piece); /* (1 : sans la Prospection, LA PROSPECTION N'INFLUE JAMAIS SUR LES COFFRES (26/11/2026, Mathieu : « sur aucun coffre, ceux qu'on a crees jusque-la ou ceux qui arriveront a l'avenir ; jamais »)) */ /* (une piece neuve en priorite, parfois rare, comme les autres coffres : 16/10/2026) */ objets.push(OBJETS[id].nom + ' (jet ' + Math.round(100 * qualiteJet(cle)) + ' %)');
      cumul.objets.push({ ico: iconeObjet(cle), t: OBJETS[id].nom + ', jet ' + Math.round(100 * qualiteJet(cle)) + ' %', brille: !!OBJETS[id].rare, son: 'quete' });
      const leg = LEGENDAIRES.find((x) => x.boss === J.boss); if (leg && R.leg && Math.random() < R.leg) { const idl = idLeg(leg), cl = donnerObjet(idl); objets.push('✦ ' + OBJETS[idl].nom); cumul.objets.push({ ico: iconeObjet(cl || idl), t: '✦ ' + OBJETS[idl].nom, brille: true }); }
      if (!leg && inf && R.leg) { const rp = rareDuPalierIle(); if (rp) { objets.push(rp.nom); cumul.objets.push(rp); } } } /* (un boss sans piece legendaire, Scorpal : une piece rare garantie au palier 5, 21/11/2026) */
    const L2 = [inf ? ligneRecap('kama', nP ? 'Paliers de l\'alliance (' + nP + ' sur ' + PALIERS_ILE.length + ')' : 'Paliers de l\'alliance', nP ? base.concat(objets).join(', ') : 'aucun palier atteint cette semaine') : ligneRecap('kama', tombe ? 'Le boss est tombé' : 'Ta participation', base.concat(objets).join(', '))];
    if (rang >= 0 && rang < 3) { const Pd = RECOMPENSES_ILE.podium[rang]; S_.kamas += Pd.kamas; if (Pd.parfaite) runes().parfaite = (runes().parfaite || 0) + Pd.parfaite; if (Pd.forge) runes().forge += Pd.forge;
      totK += Pd.kamas; totF += Pd.forge || 0; totP += Pd.parfaite || 0; L2.push(ligneRecap('couronne', 'Bonus ' + (rang + 1) + (rang ? 'e' : 'er') + ' du classement', '+' + fmt(Pd.kamas) + ' kamas, ' + runesTxt(Pd.forge || 0, Pd.parfaite || 0))); rangCoffre = Math.min(rangCoffre, rang); }
    const nRes = r ? (rang >= 0 && rang < 3 ? RESSOURCES_ILE.podium[rang] : !inf && (J.meilleur || 0) > 0 ? RESSOURCES_ILE.participation : 0) + (inf ? somme('res') : 0) : 0; /* (semaine a paliers : celles des paliers, en plus du podium) */ /* (les ressources au choix, 21/11/2026 : 30, 20, 10 au podium, 5 aux autres participants) */
    if (nRes) { S0.aChoisir = (S0.aChoisir || 0) + nRes; L2.push(ligneRecap('epi', 'Ressources au choix', nRes + ', à choisir ci-dessous')); }
    const br = butinRareIle(rang); /* (une piece rare et un jeton legendaire, selon le rang : 29n-roue-legendaire.js, 21/11/2026) */
    br.objets.forEach((o) => { objets.push(o.nom); cumul.objets.push(o); L2.push(ligneRecap('etoile', 'Pièce rare', o.nom)); });
    if (br.jeton) { cumul.jetons = (cumul.jetons || 0) + 1; L2.push(ligneRecap('etoile', 'Jeton légendaire', '1, à jouer à la roue du Casino')); }
    if (inf) cumul.paliers = true; cumul.k += totK; cumul.f += totF; cumul.p += totP; cumul.xp += xp; cumul.res += nRes;
    const total = [fmt(totK) + ' kamas', runesTxt(totF, totP), xp ? fmt(xp) + ' XP' : ''].filter(Boolean).concat(objets).concat(nRes ? [nRes + ' ressources au choix'] : []).concat(br.jeton ? ['1 jeton légendaire'] : []).join(', ');
    const T2 = RECOMPENSES_ILE.tombe, PS = inf ? PALIERS_ILE[nP] : null, siTombe = inf ? (PS ? '<p class="hdv-aide">Au palier ' + (nP + 1) + ' (' + fmt(PS.seuil) + ' dégâts pour l\'alliance), chacun aurait reçu en plus ' + [fmt(PS.kamas) + ' kamas', PS.forge ? PS.forge + ' rune' + (PS.forge > 1 ? 's' : '') + ' de forgemagie' : '', PS.res ? PS.res + ' ressources au choix' : '', PS.piece ? 'une pièce de la panoplie (jet de ' + Math.round(PS.piece * 100) + ' % ou plus)' : '', PS.leg ? (LEGENDAIRES.some((x) => x.boss === J.boss) ? Math.round(PS.leg * 100) + ' % de chance d\'avoir sa pièce légendaire' : 'une pièce rare ★ de la panoplie') : ''].filter(Boolean).join(', ') + '.</p>' : '') : !tombe && r ? '<p class="hdv-aide">S’il était tombé, chacun aurait reçu ' + fmt(T2.kamas) + ' kamas au lieu de ' + fmt(R.kamas) + ', ' + T2.forge + ' runes au lieu d’une, une pièce de sa panoplie (jet de ' + Math.round(T2.piece * 100) + ' % ou plus) et ' + Math.round(T2.leg * 100) + ' % de chance d’avoir sa pièce légendaire.</p>' : '';
    const etat = r && inf ? 'L’alliance lui a fait ' + fmt(r.total) + ' dégâts : ' + (nP ? 'palier ' + nP + ' sur ' + PALIERS_ILE.length + ' atteint.' : 'aucun palier atteint (le premier est à ' + fmt(PALIERS_ILE[0].seuil) + ').') : r ? (tombe ? 'Tombé ! L’alliance lui a fait ' + fmt(r.total) + ' dégâts sur ' + fmt(pvIleBoss(J.boss)) + '.' : 'Il a tenu : l’alliance lui a fait ' + fmt(r.total) + ' dégâts sur ' + fmt(pvIleBoss(J.boss)) + '.') : 'Classement non disponible hors connexion.';
    lignes.push('<div class="art">' + ico(B.iconeIle || B.icone) + '<div><b>' + B.nom + ' colossal' + (B.fem ? 'e' : '') + ', semaine du ' + k.split('-').reverse().join('/') + '</b><div class="desc">' + etat + ' Ton meilleur essai : ' + fmt(J.meilleur) + ' dégâts' + (rang >= 0 && r ? ', ' + (rang + 1) + (rang ? 'e' : 'er') + ' sur ' + r.joueurs.length + ' joueur' + (r.joueurs.length > 1 ? 's' : '') : '') + '.</div></div><div></div></div>' +
      '<div class="hdv-section">Ce que tu reçois</div><div class="ib-rec">' + L2.join('') + '<div class="rc-l ib-total">' + picto('etoile', '#7a4fc9') + '<span>Au total</span><b>' + total + '</b></div></div>' + siTombe);
  }
  if (!lignes.length) return; /* (aucun classement lisible : le coffre attend) */
  S0.dernierCoffre = { quand: tempsReel(), html: lignes.join('') }; /* (20/11/2026 : on peut le revoir depuis la fiche de l'ile, revoirCoffreIle) */
  rendreHaut(); sauver(); /* (le son et les confettis : a l'ouverture du coffre, jouerCoffre) */
  if (rangCoffre < 3) { try { await Promise.race([chargerCoffreIA(RANG_COFFRE[rangCoffre]), new Promise((ok) => setTimeout(ok, 4000))]); } catch (e) { /* (le coffre construit le remplace) */ } }
  ESSAI_COFFRE_ILE.n = null; Object.keys(choixResIle).forEach((r) => delete choixResIle[r]);
  const om = typeof ouvertureMobile === 'function', gc = 'gain-coffre bloc' + (om ? ' vu' : ''); /* (avec l'ouverture facon jeux mobiles, la fenetre est deja ouverte dessous, sans son petit coffre) */
  ouvrirModale('ileboss', entete(titreCoffreIle(rangCoffre)) + '<p class="hdv-aide">La semaine de l\'île est finie : voici ce que tu gagnes. C\'est déjà ajouté : les kamas et l\'XP sur ta ferme, les runes et les pièces dans ton inventaire (Perso).' + ((S0.aChoisir || 0) > 0 ? ' Il te reste à choisir tes ressources, tout en bas.' : '') + '</p>' +
    '<div class="ouverture-coffre' + (om ? ' fini' : '') + '">' + (om ? '' : sceneCoffre()) + '<div class="gains-coffre">' + lignes.map((l) => '<div class="' + gc + '">' + l + '</div>').join('') + ((S0.aChoisir || 0) > 0 ? '<div class="' + gc + '">' + blocChoixIle() + '</div>' : '') + '</div>' +
    '<div class="boutons"><button class="btn discret" data-montgolfiere="ileBoss">Voir l\'île des boss</button><button class="btn kamas" data-fermer>Super !</button></div></div>');
  $('modale').dataset.aLire = '1'; /* (il ne se ferme qu'avec ses boutons) */
  majChoixIle(); const base = rangCoffre < 3 ? coffrePodium(rangCoffre) : null;
  if (!(om && ouvertureMobile({ rar: rangCoffre < 3 ? RANG_COFFRE[rangCoffre] : 'normal', base, cartes: cartesCoffreIle(cumul), sousTitre: rangCoffre < 3 ? (rangCoffre + 1) + (rangCoffre ? 'e' : 'er') + ' du classement' : cumul.paliers ? 'Les paliers de l\'alliance' : 'Ta participation' }))) {
    if (om) document.querySelectorAll('#carte .ouverture-coffre').forEach((z) => z.insertAdjacentHTML('afterbegin', sceneCoffre())); jouerCoffre('ileboss', base); } /* (sans WebGL : le petit coffre de la fenetre, comme avant) */ /* (le coffre en 3D, 05/11/2026 ; celui du podium, 21/11/2026) */
  } finally { reclamerIleBoss.enCours = false; }
}
/* REVOIR SON DERNIER COFFRE DE L'ILE (20/11/2026, « j'ai clique a cote et j'ai pas eu le temps de voir ce que j'ai gagne », Mathieu) : le detail garde a l'ouverture, sans rien redonner */
function revoirCoffreIle() { const D = etatIleBoss().dernierCoffre; if (!D) return;
  ouvrirModale('ileboss', entete('Ton dernier coffre de l\'île') + '<p class="hdv-aide">Ouvert le ' + new Date(D.quand).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/\b1 /, '1er ') + '. Tout a déjà été ajouté à ta ferme et à ton inventaire.</p><div class="gains-coffre"><div class="gain-coffre bloc">' + D.html + '</div></div>' +
    '<div class="boutons"><button class="btn discret" data-montgolfiere="ileBoss">Retour à l\'île des boss</button><button class="btn kamas" data-fermer>Fermer</button></div>'); }
function animerIleBoss(dt) { /* tout en douceur (« plus lent, tranquille, que ca ne bouille pas dans tous les sens, que ca ne clignote pas : leger, fluide, joli », Mathieu, 15/10/2026) */
  if (!ileBoss || !ileBoss.visible) return; const fx = ileBoss.userData.fx; fx.t += dt; const t = fx.t;
  fx.cercles.forEach(({ m, k }) => { m.material.opacity = k === 2 ? 0.06 + 0.015 * Math.sin(t * 0.8) : (k ? 0.24 : 0.3) + 0.05 * Math.sin(t * 0.9 + k * 1.3); if (k < 2) m.rotation.z = t * (k ? -0.025 : 0.018); }); /* (une respiration de 7 s, a peine) */
  fx.flammes.forEach((o) => { o.a.scale.set(1, 2.1 * (0.94 + 0.06 * Math.sin(t * 2.2 + o.ph)), 1); o.b.scale.set(1, 1.7 * (0.94 + 0.06 * Math.sin(t * 2.9 + o.ph)), 1); o.f.rotation.z = Math.sin(t * 0.8 + o.ph) * 0.08; });
  fx.flaques.forEach((o) => { o.v.material.opacity = 0.24 + 0.06 * Math.sin(t * 0.9 + o.ph); });
  fx.bulles.forEach((o) => { o.t += dt * o.v * 0.3; if (o.t > 1) o.t = 0; const k = o.t; o.m.position.set(o.x, 0.04 + k * 0.28, o.z); const e = k < 0.8 ? 0.5 + k * 0.6 : (1 - k) * 4.5; o.m.scale.setScalar(Math.max(0.01, e)); o.m.material.opacity = k < 0.8 ? 0.8 : (1 - k) * 4; }); /* (une bulle toutes les 3 a 4 s, qui monte doucement) */
  if (fx.sceau) { const u = fx.sceau.userData; u.halo.material.opacity = 0.28 + 0.07 * Math.sin(t * 0.9);
    if (u.pupille && paysanMesh) { const loc = ileBoss.worldToLocal(paysanMesh.position.clone()), L = Math.hypot(loc.x, loc.z) || 1, d = Math.min(1, L / 6) * 0.12; /* (la pupille regarde le perso, en douceur) */
      const tx = loc.x / L * d, ty = -loc.z / L * d; u.pupille.position.x += (tx - u.pupille.position.x) * Math.min(1, dt * 2); u.pupille.position.y += (ty - u.pupille.position.y) * Math.min(1, dt * 2); u.iris.position.x = u.pupille.position.x * 0.6; u.iris.position.y = u.pupille.position.y * 0.6; } }
  fx.feux.forEach((o) => { o.a.scale.set(1, 0.94 + 0.08 * Math.sin(t * 3.2 + o.ph) + 0.03 * Math.sin(t * 5.3 + o.ph), 1); o.b.scale.set(1, 0.92 + 0.08 * Math.sin(t * 4.1 + o.ph * 2), 1); o.f.rotation.y = t * 0.15 + o.ph; });
}
/* LE PUBLIC FIGE EN DECOR (30/10/2026, « refaire les mecs dans les gradins, on a beaucoup plus de stuff different pour mettre plein de gens differents, mais
   comme si c'etait des elements de decor pour eviter que ca bouffe trop, car je ressens pas mal de petits lags », Mathieu). Mesure avant : 37 spectateurs,
   4 828 pieces, 2,8 millions de sommets ; 3 118 dessins par image (96 sans eux), 25 ms par image au lieu de 8. Chaque spectateur etait un vrai perso complet
   (130 pieces, 76 000 sommets) qui ne bougeait pas. Premier essai le jour meme : fondus par couleur et simplifies, 311 dessins, mais encore 2,5 millions de
   triangles (les pieces d'equipement sont des modeles tres detailles), pour 0,45 million dans tout le reste de l'Arene : « elle full lag a nouveau l'arene ».
   Maintenant, des images : une vingtaine d'aventuriers differents (classe, homme ou femme, coiffe, cape, au hasard parmi tout l'equipement) et une douzaine
   de monstres sont habilles une fois, puis photographies sous l'angle de la camera du jeu et sous VUES_PUBLIC directions, dans une seule grande image
   (photographierPublic). Chaque place des gradins est un rectangle debout, tourne vers la camera, qui montre la photo de la direction la plus proche de la
   sienne (imagesPublic) : deux triangles par spectateur, un seul dessin pour tout le public. */
const AVENTURIERS_PUBLIC = 20, MONSTRES_PUBLIC = 12, PART_AVENTURIERS = 0.62;
const VUES_PUBLIC = 8, CASE_PUBLIC = 128, COTE_PUBLIC = 16, ELEV_PUBLIC = Math.atan2(27, 42.4); /* (16 x 16 cases de 128 : 32 spectateurs sous 8 directions ; ELEV : la pente de la camera du jeu, placerCamera) */
function photographierPublic(L) { /* L : les spectateurs habilles, poses a l'origine -> { tex, cadres } */
  const N = COTE_PUBLIC * CASE_PUBLIC, opt = { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, generateMipmaps: false };
  const rt = rendu.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(N, N, opt) : new T.WebGLRenderTarget(N, N, opt); if (rt.isWebGLMultisampleRenderTarget) rt.samples = 4;
  const sc = new T.Scene(); sc.add(new T.HemisphereLight('#fff6e0', '#8aa6c0', 0.5)); const s1 = new T.DirectionalLight('#ffe9c4', 0.75); s1.position.set(-16, 28, 12); sc.add(s1);
  const s2 = new T.DirectionalLight('#bfe2ff', 0.22); s2.position.set(18, 10, -20); sc.add(s2); /* (les lumieres du jeu, 08-scene.js) */
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), aC = Math.PI / 4, ce = Math.cos(ELEV_PUBLIC), se = Math.sin(ELEV_PUBLIC), cadres = [], av = rendu.getRenderTarget(), b = new T.Box3();
  L.forEach((g, i) => {
    g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); b.makeEmpty(); g.traverseVisible((o) => { if (o.isMesh && o.name !== 'contour' && !(o.material && o.material.side === T.BackSide)) b.expandByObject(o); });
    const rH = Math.hypot(Math.max(Math.abs(b.min.x), Math.abs(b.max.x)), Math.max(Math.abs(b.min.z), Math.abs(b.max.z))), H = Math.max(0.3, b.max.y), y0 = Math.min(0, b.min.y);
    const ty = (H + y0) / 2, S = Math.max(rH, ((H - y0) * ce + 2 * rH * se) / 2) * 1.05; /* (le cadre : la silhouette sous tous les angles, centree) */
    cadres.push({ S, v0: 0.5 - ty * ce / (2 * S) }); /* (v0 : la hauteur, dans la case, de l'endroit ou il pose les pieds) */
    cam.left = cam.bottom = -S; cam.right = cam.top = S; cam.updateProjectionMatrix(); cam.position.set(Math.cos(aC) * 42.4, ty + 27, Math.sin(aC) * 42.4); cam.lookAt(0, ty, 0); cam.updateMatrixWorld(true);
    sc.add(g);
    for (let j = 0; j < VUES_PUBLIC; j++) { const c = i * VUES_PUBLIC + j, x = (c % COTE_PUBLIC) * CASE_PUBLIC, y = Math.floor(c / COTE_PUBLIC) * CASE_PUBLIC;
      g.rotation.y = (Math.PI / 2 - aC) - j * Math.PI * 2 / VUES_PUBLIC; g.updateMatrixWorld(true); /* (vue j : la camera est a j huitiemes de tour de son devant) */
      rt.viewport.set(x, y, CASE_PUBLIC, CASE_PUBLIC); rt.scissor.set(x, y, CASE_PUBLIC, CASE_PUBLIC); rt.scissorTest = true;
      rendu.setRenderTarget(rt); rendu.clear(); rendu.render(sc, cam); }
    sc.remove(g);
  });
  /* les mipmaps une fois, sur l'image complete : un dernier rendu vide (three.js les calcule avant de recopier l'image lissee, d'ou ce passage de plus) */
  rt.texture.generateMipmaps = true; const ac = rendu.autoClear; rendu.autoClear = false; rendu.setRenderTarget(rt); rendu.render(new T.Scene(), cam); rendu.autoClear = ac;
  rendu.setRenderTarget(av);
  /* (29/12/2026, « verifie surtout les lag », Mathieu) la photo prise, les tampons lisses qui ont servi a la prendre sont rendus a la carte graphique (144 Mo) ; et quand l'Arene se vide, l'image (21 Mo) part
     avec elle : three.js ne rend pas l'image d'un rendu quand on ne jette que l'image. Les deux restaient, a chaque visite du colisee */
  try { const P = rendu.properties.get(rt), gl = rendu.getContext(); ['__webglColorRenderbuffer', '__webglDepthRenderbuffer', '__webglDepthbuffer'].forEach((k) => { if (P[k]) { gl.deleteRenderbuffer(P[k]); P[k] = undefined; } }); rt.texture.addEventListener('dispose', () => rt.dispose()); } catch (e) { /* (gardes comme avant) */ }
  return { tex: rt.texture, cadres };
}
function imagesPublic(places, A) { /* chaque place : un rectangle debout, tourne vers la camera, qui montre la photo de la direction la plus proche */
  const n = places.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), idx = new Uint16Array(n * 6), du = 1 / COTE_PUBLIC, ce = Math.cos(ELEV_PUBLIC), te = Math.tan(ELEV_PUBLIC);
  for (let k = 0; k < n; k++) idx.set([0, 1, 2, 0, 2, 3].map((x) => x + 4 * k), 6 * k);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(new T.BufferAttribute(idx, 1));
  geo.attributes.position.setUsage(T.DynamicDrawUsage); geo.attributes.uv.setUsage(T.DynamicDrawUsage);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: A.tex, alphaTest: 0.5, side: T.DoubleSide })); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.name = 'public'; m.renderOrder = 1;
  const r = new T.Vector3(); let dernier = null;
  m.onBeforeRender = (rd, sc, cam) => { /* (seulement quand la camera a tourne) */
    r.setFromMatrixColumn(cam.matrixWorld, 0); r.y = 0; r.normalize(); const cle = r.x.toFixed(4) + r.z.toFixed(4); if (cle === dernier) return; dernier = cle;
    const dcx = -r.z, dcz = r.x, aCam = Math.atan2(dcx, dcz), D = 0.3; /* (D : un peu vers la camera, pour que la marche ne mange pas le bout des pieds ; et autant plus haut, la photo ne bouge pas a l'ecran) */
    places.forEach((p, k) => { const C = A.cadres[p.i], S = C.S, t0 = -C.v0 * 2 * S / ce, t1 = (1 - C.v0) * 2 * S / ce; /* (la photo, prise en pente, debout : etiree de 1 / cos de la pente) */
      let j = Math.round((aCam - p.ry) / (Math.PI * 2 / VUES_PUBLIC)) % VUES_PUBLIC; if (j < 0) j += VUES_PUBLIC;
      const c = p.i * VUES_PUBLIC + j, u0 = (c % COTE_PUBLIC) * du, v0 = Math.floor(c / COTE_PUBLIC) * du, x = p.x + dcx * D, y = p.y + D * te, z = p.z + dcz * D;
      pos.set([x - r.x * S, y + t0, z - r.z * S, x + r.x * S, y + t0, z + r.z * S, x + r.x * S, y + t1, z + r.z * S, x - r.x * S, y + t1, z - r.z * S], 12 * k);
      uv.set([u0, v0, u0 + du, v0, u0 + du, v0 + du, u0, v0 + du], 8 * k); });
    geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; };
  return m;
}
async function figerPublic(places, types) {
  if (!places.length) return null;
  const pause = () => new Promise((r) => setTimeout(r, 0)), aventuriers = [], monstres = [];
  const looks = ['iop-berserker-a', 'iop-berserker-b', 'iop-berserker-c'].filter((m) => MODELES[m]); /* (les autres apparences du Iop, seulement si elles sont deja chargees : rien de plus a telecharger) */
  for (let k = 0; k < AVENTURIERS_PUBLIC; k++) {
    const cl = hasard(['iop', 'cra', 'osa']), sexe = Math.random() < 0.5 ? 'f' : 'm', look = cl === 'iop' && sexe === 'm' && looks.length && Math.random() < 0.5 ? LOOKS_IOP.find((l) => l[2] === hasard(looks))[0] : null;
    const m = humainPublic(cl, sexe, tenueAuHasard(cl), look); if (m) aventuriers.push(m); if (k % 3 === 2) await pause();
  }
  const T0 = types.slice().sort(() => Math.random() - 0.5).slice(0, MONSTRES_PUBLIC);
  for (const t of T0) { const m = cloner(t); m.position.set(0, 0, 0); monstres.push(m); }
  const L = aventuriers.concat(monstres).slice(0, COTE_PUBLIC * COTE_PUBLIC / VUES_PUBLIC); if (!L.length) return null;
  places.forEach((p) => { p.i = (Math.random() < PART_AVENTURIERS && aventuriers.length) || !monstres.length ? Math.floor(Math.random() * aventuriers.length) : aventuriers.length + Math.floor(Math.random() * monstres.length); });
  return imagesPublic(places, photographierPublic(L));
}
async function chargerArene() { /* l'ile de l'Arene (blender/arene-ile.py), faite avec les outils de la ferme et rendue comme elle ; le fond est deja tourne loin de la camera */
  if (ileArene) return;
  await Promise.all((PUBLIC_NEUF ? [assurerVisuels()] : [assurerTousVisuels(), assurerLook('feminin-iop'), assurerLook('feminin-cra'), assurerLook('feminin-osa')]).map((p) => p.catch(() => false))); /* (les tenues et les versions feminines, pour les humains du public) */
  const sc = await chargerGlb('assets/modeles/jeu/arene-ile.glb?v=' + VERSION_MODELES), reperes = [];
  sc.updateMatrixWorld(true); sc.traverse((o) => { if (/^repere_/.test(o.name)) { const p = new T.Vector3(); o.getWorldPosition(p); reperes.push({ nom: o.name, p }); } }); /* (les flammes animees, 17/11/2026 : 27e-decor-vivant.js) */
  versToon(sc, { echelle: 0.012, souple: SOUPLE_ILE, sansContour: SC_ILE, douce: true, centre: true });
  const drapeau = (m) => /^(drapeau_|grille)/.test(m.name) || !!(m.parent && /^(drapeau_|grille)/.test(m.parent.name)); /* (et les herses, qui se levent) */ /* (le tissu qui flotte et son contour restent a part) */
  const g = new T.Group(); g.add(fusionner(sc.getObjectByName('AreneIle') || sc, { garder: drapeau })); g.position.copy(ARENE);
  if (MODELES.montgolfiere) { const m = MODELES.montgolfiere.clone(true); m.traverse((o) => { delete o.userData.montgolfiere; }); m.position.set(16, 0, 3.9); m.rotation.set(0, -Math.PI / 2, 0); m.visible = true; g.add(m); g.userData.montgolfiere = m; } /* (la montgolfiere de la ferme, posee a cote) */
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  { /* le public, assis sur les trois gradins du fond (blender/arene-ile.py), tourne vers le sable : des aventuriers habilles comme le perso et des monstres
       du jeu a leur taille de combat (30/10/2026 : deux fois plus nombreux, plus varies, figes en decor, voir figerPublic) */
    const types = [...new Set(Object.values(MONSTRES).filter((d) => !d.boss && !d.vole && !d.fabrique && MODELES[d.modele] && !MODELES[d.modele].userData.squelette).map((d) => d.modele))] /* (pas les monstres a squelette : figes en croix dans les gradins, 26/10/2026) */.filter((nom) => (MODELES[nom].userData.hauteur || 1.8) <= 2.7).concat(MODELES.voleur ? ['voleur'] : []);
    const places = [], fond = 225 * Math.PI / 180;
    [[14.3, 1.4, 1.45], [15.15, 2.2, 1.6], [16.0, 3.0, 1.5]].forEach(([rr, y, pas], ri) => {
      const a0 = 150 * Math.PI / 180, a1 = 300 * Math.PI / 180, n = Math.floor((a1 - a0) * rr / pas);
      for (let q = 0; q < n; q++) {
        const a = a0 + (a1 - a0) * (q + (ri % 2 ? 0.9 : 0.4)) / n; if (Math.abs(Math.atan2(Math.sin(a - fond), Math.cos(a - fond))) < 0.33) continue;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr; places.push({ x, y: y + 0.03, z, ry: Math.atan2(-x, -z) + (Math.random() - 0.5) * 0.4 });
      }
    });
    const pub = PUBLIC_NEUF ? await publicNeuf(places) : await figerPublic(places, types); if (pub) g.add(pub); g.userData.pub = PUBLIC_NEUF ? null : pub; /* (le nouveau public bouge tout seul : 27f-public-arene.js, 28/12/2026) */ }
  decorArene(g, reperes, g.userData.pub); /* (drapeaux qui flottent, flammes, public qui s'agite, poussieres : 27e-decor-vivant.js, 17/11/2026) */
  scene.add(g); ileArene = g; if (!soleil.target.parent) scene.add(soleil.target);
}
async function classementArene(sem) { /* le classement de l'alliance pour une semaine (il faut etre connecte ; DAMOCLES/sql/068) */
  if (!ENLIGNE || !enLigneSv.compte) return null;
  try { const jeton = jetonInvite(), jwt = jeton ? null : (enLigneSv.jwt || await jetonSite()); const r = await rpc('ferme_arene_classement', { p_jeton: jeton, p_semaine: sem }, jwt); return r && r.ok ? (r.joueurs || []) : null; }
  catch (e) { return null; }
}
async function afficherClassementArene() {
  const sem = semaineJeu(), moi = recordSemaine(sem), L = await classementArene(sem), e = document.getElementById('arene-classement'); if (!e) return;
  const ligne = (rang, nom, v, estMoi) => '<div class="rc-l' + (estMoi ? ' moi' : '') + '"><span>' + rang + ' ' + echapper(nom) + '</span><b>' + v + ' vague' + (v > 1 ? 's' : '') + '</b></div>';
  if (!L) { e.innerHTML = ligne('', 'Ton record cette semaine', moi, true) + '<p class="hdv-aide">Le classement de l\'alliance s\'affiche quand tu joues connecté à ton compte.</p>'; return; }
  e.innerHTML = L.length ? L.slice(0, 10).map((j, i) => ligne(i < 3 ? '<span class="rang r' + (i + 1) + '">' + (i + 1) + '</span>' : (i + 1) + '.', j.nom, j.vagues, j.moi)).join('') + (L.some((j) => j.moi) ? '' : ligne('', 'Toi', moi, true)) : '<p class="hdv-aide">Personne n\'est encore entré cette semaine : à toi l\'honneur !</p>';
}
/* LA FENETRE DE L'ARENE EN TUILES (07/12/2026, « y'a d'autres choses comme ça qui date à améliorer ? », Mathieu) : les neuf puces de regles lues d'affilee
   deviennent quatre cases d'etat, trois tuiles « comment ca se passe », quatre tuiles « ce que tu gagnes » et une ligne « sans risque » ; toutes les regles
   d'avant, mot pour mot, restent dans le volet « Tous les chiffres » (il reste ouvert quand la fenetre se redessine apres un repas). */
function tuilesArene(l, reste, a, regles) {
  const img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">', ouvert = !!(document.querySelector('.arn-detail') || {}).open;
  const etat = (cls, t, v) => '<div class="arn-etat' + (cls ? ' ' + cls : '') + '"><small>' + t + '</small><b>' + v + '</b></div>';
  const tuile = (i, t, x) => '<div class="arn-tuile"><span class="arn-ico">' + i + '</span><div><b>' + t + '</b><p>' + x + '</p></div></div>';
  const rec = a.record || 0;
  return '<div class="arn-etats">' + etat(l >= NIV_ARENE ? 'bon' : 'mauvais', 'Niveau requis', NIV_ARENE + (l >= NIV_ARENE ? ' ✓' : '')) + etat(reste ? 'bon' : 'mauvais', 'Entrées du jour', reste + ' sur ' + entreesMax()) +
    etat('', 'Ticket', fmt(ticketArene()) + ' ' + KAMA) + etat('', 'Ton record', rec + ' vague' + (rec > 1 ? 's' : '')) + '</div>' +
    '<div class="hdv-section">Comment ça se passe</div><div class="arn-tuiles">' +
    tuile(picto('degats'), 'Des vagues sans fin', 'Trois familles de monstres par vague, à la force du boss de ta vague ' + nArene() + ', puis de plus en plus forts.') +
    tuile(picto('couronne'), 'Un boss toutes les 5 vagues', 'Puis un souffle pour boire tes pots et manger.') +
    tuile(picto('etoile'), 'Un bonus au choix toutes les ' + CARTES_ARENE_TOUTES + ' vagues', 'Une carte parmi trois, gardée jusqu\'à la fin de la partie.') + '</div>' +
    '<div class="hdv-section">Ce que tu gagnes</div><div class="arn-tuiles deux">' +
    tuile(img('bon-xp'), 'Expérience et kamas', 'À chaque vague tenue.') + tuile(img('rune-forge'), 'Runes de forgemagie', 'Sur les monstres, dès la vague 3.') +
    tuile(img('obj-bouftou-amulette'), 'Pièces de panoplie', 'Sur les monstres, dès la vague 5.') + tuile(img('coffre'), 'Coffre des boss', 'Kamas, pièce de ta panoplie, runes.') + '</div>' +
    '<p class="arn-note">' + picto('protege') + '<span><b>Sans risque</b> : tomber ne coûte rien de plus, tu gardes tout ce que tu as gagné. Le bouton Fuir arrête la partie quand tu veux.</span></p>' +
    '<details class="arn-detail"' + (ouvert ? ' open' : '') + '><summary>Tous les chiffres</summary>' + regles + '</details>';
}
function ouvrirArene() {
  const l = niveau(S_.xp), reste = entreesRestantes(), a = etatArene(), sem = semaineJeu();
  const raison = l < NIV_ARENE ? 'Il faut le niveau ' + NIV_ARENE + '.' : !reste ? entreesPrises() : S_.kamas < ticketArene() ? 'Il te manque ' + fmt(ticketArene() - S_.kamas) + ' kamas pour le ticket.' : '';
  ouvrirModale('arene', entete('L\'Arène') + '<div class="arene-tete"><img src="assets/icones/ile-arene.png?v=' + VERSION_MODELES + '" alt=""><div><b>Tiens le plus longtemps possible</b><p>Des vagues sans fin, de plus en plus dures, devant toute l\'alliance.</p></div></div>' +
    tuilesArene(l, reste, a, '<ul class="arene-regles"><li><b>Vagues sans fin</b> : les monstres de tous tes paliers déjà battus, trois familles au hasard par vague, tous à la force du dernier boss que tu as battu (celui de la vague ' + nArene() + '), puis de plus en plus forts. Ils sortent des herses et foncent tous sur toi.</li>' +
    '<li><b>Un boss toutes les 5 vagues</b>, lui aussi à la force de ce boss, puis un souffle pour boire tes pots et manger (un repas vaut pour toute la partie, il ne se cumule pas avec lui-même).</li>' +
    '<li><b>Toutes les ' + CARTES_ARENE_TOUTES + ' vagues, un bonus au choix</b> parmi trois (Puissance, Agilité, esquive, vol de vie...), gardé jusqu\'à la fin de la partie.</li>' +
    '<li><b>À chaque vague tenue</b> : de l\'expérience (25 vagues valent environ la moitié d\'un niveau, la Sagesse ne compte pas ici) et un peu de kamas. L\'Arène ne se fait pas pour l\'argent : ses kamas ne remboursent qu\'une part du ticket. On y vient pour le record, les pièces aux bons jets et les runes.</li>' +
    '<li><b>Les runes se méritent</b> : plus tu vas loin, plus les monstres en lâchent. Une <b>rune de forgemagie</b> (+20 % de jet sur la caractéristique de ton choix) tombe sur 0,1 % des monstres de la vague 3 à la 9, 0,25 % de la 10e à la 14e, 0,5 % dès la 15e.</li>' +
    '<li><b>Les monstres lâchent des pièces</b> : dès la 5e vague, 0,25 % de chance par monstre d\'une pièce de <b>sa</b> panoplie (un Bouftou, une pièce du Bouftou), avec un jet de 50 % au moins. De quoi revendre à l\'HDV.</li>' +
    '<li><b>Le coffre de chaque boss</b> (toutes les 5 vagues) : des kamas ; dès le boss de la 5e, 30 % de chance d\'une pièce de ta panoplie, <b>avec un jet jamais sous la moyenne</b> ; 2 % de chance de runes de forgemagie ; dès le boss de la 10e aussi, 2 % de chance de <b>rune parfaite</b> (jet maximum). La Prospection ne change rien aux coffres.</li>' +
    '<li><b>Ton record de la semaine</b> compte au classement de l\'alliance, pour l\'honneur.</li>' +
    '<li>Tomber ne coûte rien de plus : tu gardes tout ce que tu as gagné et tu rentres avec la vie que tu avais en entrant. Le bouton Fuir arrête la partie quand tu veux.</li></ul>') + blocVie() + sectionRepas('arene') +
    '<div class="hdv-section">Classement de la semaine (' + sem.replace('-S', ', semaine ') + ')</div><div id="arene-classement"><p class="hdv-aide">Chargement…</p></div>' +
    '<div class="act-bas">' + (raison ? '<small>' + raison + '</small>' : '') + '<button class="btn discret" data-montgolfiere="carte">La carte des vents</button><button class="btn kamas" data-montgolfiere="entrerArene"' + (raison ? ' disabled' : '') + '>Entrer : ' + fmt(ticketArene()) + ' ' + KAMA + '</button></div>');
  afficherClassementArene();
}
async function partirArene() {
  const a = etatArene();
  if (niveau(S_.xp) < NIV_ARENE) { toast('L\'Arène ouvre au niveau ' + NIV_ARENE + '.'); return; }
  if (!entreesRestantes()) { toast(entreesPrises(), 'alerte'); return; }
  if (S_.kamas < ticketArene()) { toast('Il te faut ' + fmt(ticketArene()) + ' kamas pour le ticket.', 'alerte'); return; }
  if (!peutPartir('arene')) return;
  areneSuite = true; fermerModale(); areneSuite = false;
  S_.kamas -= ticketArene(); a.entrees = (a.entrees || 0) + 1; rendreHaut(); sauver();
  if (lieu !== 'arene') {
    if (!(await allerSur('arene'))) { S_.kamas += ticketArene(); a.entrees--; rendreHaut(); sauver(); toast('Le ballon n\'a pas pu décoller (chargement de l\'Arène), réessaie : ton ticket t\'est rendu.', 'alerte'); return; }
    compter('areneVisites');
  }
  const u = paysanMesh.userData; paysanMesh.position.set(ARENE.x + 0.6, 0, ARENE.z + 0.6); u.y = 0; u.angle = ROT_ARENE + Math.PI; paysanMesh.rotation.set(0, u.angle, 0); u.charge = false;
  toast('Bienvenue dans l\'Arène ! Ticket payé : ' + fmt(ticketArene()) + ' kamas. Tiens le plus longtemps possible.', 'or');
  setTimeout(() => { if (lieu === 'arene' && !combat && !VOYAGE.retour) lancerArene(); }, 1600); /* (pas pendant un retour a la ferme, 03/12/2026) */
}
function lancerArene() {
  if (combat || !paysanMesh || lieu !== 'arene') return;
  const a = etatArene();
  nouveauCombat('arene', { n: nArene(1), arene: { k: 0, tenues: 0, kamas: 0, xp: 0, objets: [], runes: {}, niv0: niveau(S_.xp), record: a.record || 0, recordSem: recordSemaine() }, pv: vieActuelle(), ...potsDeVague() });
  { const repas = appliquerRepas(); if (repas.length) setTimeout(() => toast('Repas avant l\'Arène : ' + texteRepas(repas) + ' pendant toute la partie.', 'or'), 1200); } /* (valable pour toute la partie) */
  ouvrirHudCombat();
  appliquerVagueArene(combat, vagueArene(1));
}
const CARTES_ARENE_TOUTES = 5; /* une carte au choix toutes les 5 vagues (07/12/2026 ; toutes les 10 avant) */
function vagueAreneTenue(c) { /* une vague nettoyee : ses gains, le coffre du boss, le record ; puis la suivante (apres un souffle, si c'etait un boss) */
  const k = c.arene.k, g = gainsArene(k, c.arene.niv0), a = etatArene(), sem = semaineJeu(), soin = soinArene + FOULE_CARTE * nbBonus('foule'); c.arene.tenues = k; { const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * soin); if (c.st) c.st.soins += c.pv - a0; }
  S_.kamas += g.kamas; c.arene.kamas += g.kamas; gagnerXp(Math.round(g.xp * (c.arene.partXp || 1))); /* (partXp : celui qui revient aider, 29zzzh) */ /* (31/12/2026, « ok on fait ca », Mathieu : la Sagesse ne compte plus dans l'Arene, seul comme a plusieurs ; avec 245 % de Sagesse, 25 vagues donnaient 2 niveaux au lieu d'un demi) */ c.arene.xp += gagnerXp.dernier; const xpV = gagnerXp.dernier; /* (le vrai gain, affiche) */
  if (k > (a.record || 0)) a.record = k; if (k > (a.semaines[sem] || 0)) a.semaines[sem] = k;
  Object.keys(a.semaines).sort().slice(0, -8).forEach((x) => { delete a.semaines[x]; }); /* (les 8 dernieres semaines) */
  let coffre = '', pieceCoffre = null;
  const gagneRune = (t, nb) => { runes()[t] = (runes()[t] || 0) + nb; c.arene.runes[t] = (c.arene.runes[t] || 0) + nb; };
  if (k % 5 === 0) { /* le coffre du boss : des kamas (deux fois la vague) ; des le boss de la 10e, 30 % de chance d'une piece de ta panoplie (50 % avant le 19/10/2026) ; 2 % de runes de forgemagie
       (1 a la 5e vague, 2 a la 10e, 3 a la 20e) ; des la 10e, 2 % de rune parfaite. La piece tombe avec un jet jamais sous la moyenne (JET_ARENE) */
    const pros = 1, nf = 1 + Math.floor(k / 10), bonus = 2 * g.kamas, dans = ['+' + fmt(bonus) + ' kamas']; /* (pros = 1 : LA PROSPECTION N'INFLUE JAMAIS SUR LES COFFRES (26/11/2026, Mathieu : « sur aucun coffre, ceux qu'on a crees jusque-la ou ceux qui arriveront a l'avenir ; jamais ») ; avant, prosArene) */
    S_.kamas += bonus; c.arene.kamas += bonus;
    if (k >= 5 && Math.random() < PIECE_COFFRE * pros) { const id = tirerPiece(panoAuHasard(palierCourant()), pros); /* (des le boss de la 5e depuis le 20/10/2026, la 10e avant) */
      const cle = donnerObjet(id, JET_ARENE); c.arene.objets.push(cle); pieceCoffre = cle; dans.push((OBJETS[id].rare ? '★ ' : '') + OBJETS[id].nom + ' (jet ' + Math.round(100 * qualiteJet(cle)) + ' %)'); }
    if (Math.random() < RUNE_COFFRE * pros) { gagneRune('forge', nf); dans.push('★ ' + nf + ' rune' + (nf > 1 ? 's' : '') + ' de forgemagie'); }
    if (k >= 10 && Math.random() < RUNE_PARFAITE_COFFRE * pros) { gagneRune('parfaite', 1); dans.push('★ une RUNE PARFAITE'); } /* (des le boss de la 10e depuis le 15/10/2026 : « la rune parfaite descend a la 10 », Mathieu ; la 15e avant) */
    c.arene.coffre = { kamas: bonus, dans: dans.slice(1), objets: pieceCoffre ? [pieceCoffre] : [], vu: false }; /* (ouvert en 3D dans l'entracte qui suit, 05/11/2026) */
  }
  toast('Vague ' + k + ' tenue, la foule t\'acclame (+' + Math.round(100 * soin) + ' % de vie) : +' + fmt(g.kamas) + ' kamas, +' + xpV + ' XP.' + coffre, 'or'); rendreHaut(); sauver();
  const p = vagueArene(k + 1);
  if (k % 5 === 0) { c.phases = [p]; c.entracte = true; c.entracteLeger = false; c.repasEntracte = {}; if (k % CARTES_ARENE_TOUTES === 0) { c.arene.choix = tirerBonusArene(); c.arene.choixVu = false; } /* (une carte toutes les 5 vagues depuis le 07/12/2026, « tous les 5 vagues qu'on peut prendre une carte et plus toutes les 10 », Mathieu) */ ouvrirEntracte(); } else if (potsEntreVagues(c)) { c.phases = [p]; c.entracte = true; c.entracteLeger = true; ouvrirEntracte(); } /* (les pots entre chaque vague, 01/12/2026, 21-combat.js) */ else appliquerVagueArene(c, p);
}
function finArene(abandon) {
  if (combat && combat.genre === 'ile') { finIleBoss(abandon); return; } /* (l'ile des boss a son bilan) */
  if (combat && combat.dev) { finDev(abandon, false); return; } /* (l'Arene dev, 27b-arene-dev.js : ni gain ni perte) */
  const c = combat; if (!c || c.fin || !c.arene) return;
  nettoyerCombat(c, true);
  { const max = statsPerso().pvMax; S_.pv = Math.max(1, vieActuelle(), Math.min(max, Math.round(c.pv))); } /* (au moins la vie d'avant l'Arene, comme a l'ile des boss : a terre, on ne rentre plus a 1 PV, 20/10/2026) */
  const a = etatArene(), A = c.arene, t = A.tenues, rec = t > A.record, recSem = !rec && t > A.recordSem; a.parties = (a.parties || 0) + 1; compter('arenes');
  son(rec || recSem ? 'victoire' : abandon ? 'gelee' : 'defaite'); if (rec) confettis(60);
  const objets = lignesButin(A.objets, false, true); /* (le jet, le tri par rarete, la ligne doree, 03/11/2026) */
  const reste = entreesRestantes(), peut = reste > 0 && S_.kamas >= ticketArene();
  ouvrirModale('arene-fin', entete(abandon ? 'Tu quittes l\'Arène' : 'À terre dans l\'Arène !') +
    '<div class="arene-bilan"><div class="gros">' + t + '</div><div class="sous">vague' + (t > 1 ? 's' : '') + ' tenue' + (t > 1 ? 's' : '') + '</div>' + (rec ? '<div class="record">★ Nouveau record !</div>' : recSem ? '<div class="record">★ Record de la semaine !</div>' : '<div class="sous">record : ' + Math.max(A.record, t) + ', cette semaine : ' + Math.max(A.recordSem, t) + '</div>') + '</div>' +
    '<div class="recap-combat">' + ligneRecap('kama', 'Kamas gagnés', fmt(A.kamas)) + ligneRecap('etoile', 'Expérience', fmt(A.xp)) +
    ligneRecap('tofu', 'Monstres abattus', c.st.tues) + ligneRecap('degats', 'Dégâts infligés', fmt(Math.round(c.st.inflige))) + '</div>' + detailCombat(c) +
    (objets ? '<div class="hdv-section">Les pièces</div>' + objets : '') +
    (Object.keys(A.runes).length ? '<div class="hdv-section">Les runes</div>' + Object.entries(A.runes).map(([t, nb]) => '<div class="art">' + ico('rune-' + t) + '<div><b>' + nb + ' ' + (nb > 1 ? RUNES[t].court : RUNES[t].nom).toLowerCase() + '</b><div class="desc">' + RUNES[t].bref + ' sur une pièce, à ton atelier de forgemagie (Améliorer, ' + fmt(100000) + ' kamas).</div></div><div class="act"></div></div>').join('') : '') +
    '<div class="act-bas"><small style="color:#a9adb5">' + reste + ' entrée' + (reste > 1 ? 's' : '') + ' restante' + (reste > 1 ? 's' : '') + ' aujourd\'hui</small><button class="btn discret" data-montgolfiere="rentrer">Rentrer à la ferme</button>' +
    '<button class="btn kamas" data-montgolfiere="arene"' + (peut ? '' : ' disabled') + '>Rejouer : ' + fmt(ticketArene()) + ' ' + KAMA + '</button></div>'); /* (16/11/2026 : Rejouer rouvre la fiche de l'Arène, ses repas et ses pots, comme Réessayer sur l'île) */
  rendreHaut(); sauver();
}

