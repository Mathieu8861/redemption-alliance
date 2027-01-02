'use strict';
/* ===================== ETAT ===================== */
let S_ = null;
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const dureeLisible = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); if (RAPIDE || s < 60) return s + ' s'; const m = Math.round(s / 60); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + String(r).padStart(2, '0') : ''); }; /* (1 h 02 et non 1 h 2, 04/11/2026) */
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const hasard = (t) => t[Math.floor(Math.random() * t.length)];
const de = (nom) => (/^(Cawotte|Fraise)/.test(nom) ? 'de la ' : /^Houblon/.test(nom) ? 'du ' : /^[AEIOUYÉH]/i.test(nom) ? 'de l\'' : 'du ') + nom;
const NIVBAT = { qg: 'qg', nivPuits: 'nivPuits', enclos: 'enclos', voliere: 'voliere', nivEtal: 'nivEtal' };
const nivBat = (id) => 1 + (S_.amelio[id] || 0); /* le niveau d'un batiment, de 1 a 5 */
const DERIVE = { /* les reglages d'avant le 11/10, deduits du niveau du batiment : le code des effets n'a pas bouge */
  murs: () => nivBat('qg') - 1, cadenas: () => (nivBat('qg') >= 2 ? 1 : 0),
  reservoir: () => nivBat('nivPuits') - 1, poulie: () => (nivBat('nivPuits') >= 2 ? 1 : 0), arrosoir: () => [0, 0, 2, 3, 4, 5, 6][nivBat('nivPuits') - 1],
  abreuvoir: () => (nivBat('enclos') >= 2 ? 1 : 0), mangeoire: () => (nivBat('enclos') >= 3 ? 1 : 0), cisailles: () => [0, 0, 1, 2, 3, 4][nivBat('enclos') - 1]
};
const niv = (id) => (DERIVE[id] ? DERIVE[id]() : (S_.amelio[id] || 0));
/* LA COURBE D'XP (16/10/2026, le tableau valide par Mathieu ; « des niveaux avec 4 d'XP d'ecart et d'autres avec 150 », la courbe d'avant s'aplatissait
   jusqu'au 50 puis une regle a part multipliait la Phase 2). Une seule formule pour tout : les niveaux 1 a 10 (le tutoriel) gardent leurs seuils ; ensuite
   chaque niveau coute un peu plus que le precedent, l'ecart valant 10 XP plus une part qui grandit de 17 % par niveau. Ca donne 101 XP pour passer au 11,
   592 pour le 50, 1 089 pour le 60, 3 100 pour le 70. Les sauvegardes d'avant gardent leur niveau (convertirXp). */
const seuilAncien = (n) => (n <= 1 ? 0 : Math.round(12 * Math.pow(n - 1, 1.7))); /* (la courbe d'avant le 13/10 : celle du tutoriel, et la conversion des sauvegardes) */
const SEUILS = (() => { const t = []; let cout = 0; for (let n = 0; n <= 101; n++) { if (n <= 10) { t[n] = seuilAncien(n); cout = n ? t[n] - t[n - 1] : 0; } else { cout += Math.round(10 + 0.03324 * Math.pow(1.17, n - 11)); t[n] = t[n - 1] + cout; } } return t; })();
/* LES NIVEAUX 101 A 110, le palier 11 (19/11/2026, « tu mets qu'il faut 30 % d'XP en plus au total pour monter du 100 au 110 par rapport au 90 a 100 », Mathieu) :
   la formule doublait d'un palier a l'autre (4,8 fois plus) ; ici le total du 100 au 110 vaut 1,3 fois celui du 90 au 100 (1,91 million), reparti en couts qui
   montent de 1,5 % par niveau (chacun un peu moins cher que le niveau 100 : c'est le prix de ce total). Seulement dans le mode test (NIV_PLAFOND au-dela de 100) :
   pour les joueurs, le seuil du 101 ne bouge pas (l'XP de l'Arene et de l'ile en depend au niveau 100) */
const SEUILS_P11 = (() => { const t = SEUILS.slice(0, 101), tot = 1.3 * (SEUILS[100] - SEUILS[90]), r = 1.015, c0 = tot / ((Math.pow(r, 10) - 1) / (r - 1));
  for (let n = 101; n <= 111; n++) t[n] = t[n - 1] + Math.round(c0 * Math.pow(r, n - 101));
  /* (les niveaux 111 a 120, le palier 12 a l'essai, 23/12/2026 : la meme regle d'un cran plus haut, 1,3 fois le total du 100 au 110) */
  const t2 = 1.3 * (t[110] - t[100]), c2 = t2 / ((Math.pow(r, 10) - 1) / (r - 1)); for (let n = 112; n <= 121; n++) t[n] = t[n - 1] + Math.round(c2 * Math.pow(r, n - 112)); return t; })();
const seuil = (n) => (n <= 1 ? 0 : n > 100 && (SORTIE_P11 || NIV_PLAFOND > 100) ? SEUILS_P11[Math.min(n, SORTIE_P12 || NIV_PLAFOND > 110 ? 121 : 111)] : SEUILS[Math.min(n, 101)]); /* (SORTIE_P11 : pour tous a la sortie du palier 11) */
const NIV_MAX = SORTIE_P12 ? 120 : SORTIE_P11 ? 110 : 100; /* (110 a la sortie du palier 11, SORTIE_P11) */ /* (100 depuis la Foret des Abraknydes, 12/11/2026 ; 90 depuis l'ile de Moon, 02/11/2026 ; 80 depuis le palier du Dragon Cochon, 20/10/2026 ; 70 avant) */ /* le niveau maximum (la vague 60 demande le niveau 58) ; Phase 1 : niveaux 1 a 50, Phase 2 : de 50 a 100, un palier de 10 niveaux a la fois (11/10/2026) */
/* (09/11/2026, « dans l'arene de test, mets les nouveaux items qui vont jusqu'au niveau 100 », Mathieu) NIV_PLAFOND : 100 en mode test ; NIV_ESSAI : le niveau choisi
   pour un combat de l'Arene dev, rendu a la fin (ni l'un ni l'autre ne s'enregistre) */
let NIV_PLAFOND = 0, NIV_ESSAI = 0;
const niveau = (xp) => { const max = Math.max(NIV_MAX, NIV_PLAFOND); let n = 1; while (n < max && xp >= seuil(n + 1)) n++; return n; };
/* LE PLAFOND D'ATTENTE (02/01/2027, « cap le niveau des joueurs au niveau 115 pour le moment, tant qu'on a pas fini les vagues 111 etc », Mathieu) : tant que les vagues 112 a 120 sont fermees
   (VAGUE_ECHANTILLON, 20-monstres.js), on ne monte pas plus haut que 115 ; il saute tout seul le jour ou elles ouvrent. L'XP deja gagnee n'est jamais reprise (gagnerXp), et les comptes d'essai, qui jouent ces vagues, gardent 120. */
const NIV_ATTENTE = 115, capHaut = () => (typeof VAGUE_ECHANTILLON !== 'undefined' && VAGUE_ECHANTILLON && !AVANT_ICI ? Math.min(NIV_MAX, NIV_ATTENTE) : NIV_MAX);
const capNiveau = () => (S_ && S_.vague ? Math.min(capHaut(), 50 + 10 * Math.max(0, Math.floor((S_.vague.num - 41) / 10))) : 50); /* (14/10/2026 : 50, puis 60 apres Crocabulia, 70 apres le Wa Wabbit) */ /* Phase 1 : niveau 50 au plus tant que Crocabulia (vague 50) n'est pas battue ; puis le palier des Wabbits ouvre jusqu'au 60 (plus tard, un palier de 10 niveaux a la fois jusqu'au 100) */
const texteCap = () => { const v = capNiveau(), P = v / 10 - 1, B = PALIERS_TOUS[P] && MONSTRES[PALIERS_TOUS[P].boss]; return (v === 50 ? 'le maximum de la Phase 1' : 'le maximum pour l\'instant') + (B && v < NIV_MAX ? '. Bats ' + leNom(B, true) + ' (vague ' + v + ') pour monter jusqu\'au niveau ' + Math.min(capHaut(), v + 10) : ''); }; /* (le plafond et le boss qui le leve : Crocabulia a la vague 50, le Wa Wabbit a la 60) */
/* l'XP de la laine et des plumes (35 % de leur valeur) ; le frein d'avance sur les vagues a ete retire le 16/10/2026 (« pas de malus en fonction du niveau ») */
const XP_FERME = 0.35; /* (14/10/2026, « faut nerf l'xp des plantes, j'suis deja 65 », Moonsbir : 0,6 et un frein de 1/2, 1/4, 1/10 avant ; ses 28 parcelles de Frostiz donnaient 1 700 XP par heure, trois fois les vagues ; maintenant environ 650, autant que les vagues) */
function xpFerme(n) { return gagnerXp(Math.max(1, Math.round(n * XP_FERME))); }
const duree = (c) => c.temps * MIN * Math.pow(0.85, niv('engrais')); /* (temps : en vraies minutes, 1,5 = 1 min 30) */
const capacite = () => Math.min([2, 3, 4, 5, 6, 7][nivBat('enclos') - 1], Math.floor(S_.cases.filter((c) => c.type === 'enclos').length / 2)); /* et 2 cases d'enclos par Bouftou */
const debloquee = (c) => { if (c.retire) return false; /* (les cultures retirees, 02-donnees.js, CULT_DIX) */ if (c.nuit && !nuitDebloquee()) return false; /* (la plante de nuit : avec le jour et la nuit du palier 10, 14i-nuit.js) */ if (niveau(S_.xp) >= c.niv) return true; if (!S_.cultAcquises) S_.cultAcquises = Object.keys(ANCIEN_NIV).filter((id) => niveau(S_.xp) >= ANCIEN_NIV[id]); return S_.cultAcquises.includes(c.id); };
const champVide = () => ({ c: null, pousse: 0, arrose: false, pretDepuis: 0, tofu: 0, vole: 0, tofuParti: 0, picore: false, poudre: 0 }); /* (poudre : la poudre d'os de cette culture, 29e-combustible.js, 25/11/2026) */
const recolte = (p) => Math.max(1, PAR_ID[p.c].rendement + (PAR_ID[p.c].arbre ? 0 : niv('faux')) - (p.vole || 0) - (p.picore ? Math.floor(PAR_ID[p.c].rendement / 2) : 0)); /* picore : anciennes sauvegardes ; un arbre, le bananier : son regime ne grossit pas avec la Faux (04/11/2026) */
/* (06/11/2026, « il a pu acheter 30 arbres banana, la limite devrait etre a 2 max et l'arbre coute 50k », Mathieu) : le bananier a un prix fixe, et on n'en possede
   jamais plus que son maximum, plantes et graines en reserve comptes ensemble */
const PRIX_BANANIER = 50000;
const arbresPossedes = (c) => (S_.graines[c.id] || 0) + S_.cases.filter((x) => x.type === 'champ' && x.c === c.id).length;
const arbresAchetables = (c) => (c.max ? Math.max(0, c.max - arbresPossedes(c)) : Infinity);
const prixGraine = (c) => c.arbre ? PRIX_BANANIER : Math.max(1, Math.round(c.graine * ((S_.cours[c.id] || 1) * 0.5 + 0.5) * [1, 1, 0.85, 0.85, 0.8, 0.75][nivBat('nivEtal') - 1])); /* le prix des graines suit un peu le cours */
const prixAchatBle = () => Math.max(5, Math.ceil(prix('ble') * 2));
/* LES ACHATS EN LOT (14/12/2026, « appliquer des reductions quand on achete en lot aussi », Mathieu ; au formulaire : la reduction « legere ») : -5 % des 5 achetes
   d'un coup, -10 % des 50 (graines, Ble, pots, fleches, filets, route et cloture, appats). prixLot : le prix de n a pu l'unite, arrondi au-dessus ; txtRemise : « (-5 %) » */
/* (15/12/2026, « les deux maj la, tu les sortiras en meme temps que la maj refonte des personnages ; tu me mets tout en admin a moi sur ma partie perso », Mathieu : les remises
   ne valent que sur son compte, et pour tous avec CARTES_CLASSES.tous, cc2Actif, 29zzy-cartes-classes.js ; la liste de la sortie : SORTIE-REFONTE-PERSOS.md) */
const lotsMoinsChers = () => typeof cc2Actif === 'function' && cc2Actif();
const REMISES_LOT = [[50, 0.10], [5, 0.05]], remiseLot = (n) => (lotsMoinsChers() ? (REMISES_LOT.find(([q]) => n >= q) || [0, 0])[1] : 0);
const prixLot = (pu, n) => Math.ceil(pu * n * (1 - remiseLot(n)) - 1e-9), txtRemise = (n) => (remiseLot(n) ? ' (-' + Math.round(remiseLot(n) * 100) + ' %)' : ''); /* le Ble achete a l'HDV : le double de ce qu'il se revend (05/11/2026) */
function prix(id) {
  const v = PAR_ID[id];
  let p = v.prix * (RES_MONSTRES.includes(v) && typeof cc2Actif === 'function' && cc2Actif() ? (id === 'brassard_vsa' ? 2.25 : 4.5) * (XP_COMBAT < 1 ? 0.8 : 1) : 1) /* (01/01/2027, « reduit aussi le prix des ressources de 20 % », Mathieu : les ressources des monstres, x3,6, le Brassard x1,8) */ /* (15/12/2026, « tripe le prix de revente de toutes les ressources », Mathieu : les ressources des monstres, Tourbe comprise, avec la 1.6.0, sur son compte d'abord ; le Brassard VSA x1,5 seulement, « brassard VSA pas x3, mais x1,5 ») */ /* (puis « multiplie tout par 3 encore en fait », 15/12/2026 : x9, le Brassard x4,5) */ /* (puis « divise par deux le prix des ressources », 15/12/2026 : x4,5, le Brassard x2,25) */ * NERF_KAMAS * (S_.cours[id] || 1) * [1, 1.1, 1.1, 1.15, 1.2, 1.25][nivBat('nivEtal') - 1];
  return Math.max(1, Math.round(p));
}
function casesInitiales() { /* tout le depart en herbe, puis la ferme 8 x 5 au milieu */
  const cases = casesDepart(), par = new Map(cases.map((c) => [c.id, c]));
  PLAN.forEach((ligne, j) => ligne.forEach((code, i) => {
    const cell = par.get(idCase(i, j)); cell.type = { G: 'grange', V: 'voliere', H: 'hdv', W: 'puits', E: 'epouvantail', B: 'foin', e: 'enclos', c: 'champ', '.': 'libre' }[code];
    if (cell.type === 'champ') Object.assign(cell, champVide());
  }));
  return cases;
}
function etatInitial() {
  const t = Date.now();
  const cours = {}; VENDABLES.forEach((v) => { cours[v.id] = 1; });
  const cases = casesInitiales();
  const champs = cases.filter((c) => c.type === 'champ');
  Object.assign(champs[0], { c: 'ble', pousse: 78 * SEC, arrose: true }); /* (presque mur : 78 s sur 1 min 30) */
  Object.assign(champs[1], { c: 'ble', pousse: 18 * SEC, arrose: false });
  return {
    kamas: 100, xp: 0, graine: 'ble', cultDix: CULT_DIX ? 1 : 0, vu: t, replanter: false /* (14/12/2026, « decoche-la de base », Mathieu : un nouveau perso ne replante pas tout seul apres la recolte ; les fermes d'avant gardent leur choix, ou « Oui » si elles n'y ont jamais touche) */, rythme: REPERE_TEMPS, courbeXp: 3, cultures: 2, panosProfil: 1, prosDose: 1 /* (nee apres la Prospection divisee par deux : rien a convertir, 23/11/2026) */, pots: { petit: POTS_DEPART }, gelees: [], cases, terrains: {}, graines: { ble: 5 }, filets: 0, tofus: 0, peche: { cannes: [1], main: 0 }, gardien: null, perso: null, eau: CAPACITE_EAU, voliere: { plumes: 0, accu: 0 }, sauvage: null, prochainVoleur: t + 1.5 * MIN, prochainRaid: t + 6 * MIN, fleches: 0, arbaleteArmee: false, carreaux: 0, vague: { num: 1, repos: 0 },
    grange: { ble: 4 }, bouftous: [{ nom: 'Bêêrnard', rassasie: t, laine: 1, accu: 0 }],
    amelio: {}, citerne: 0, bats: {}, equip: {}, sac: {}, cours, coursAvant: Object.assign({}, cours), prochainCours: t + CADENCE_COURS, crise: null, parcellesAchetees: 0, ileRonde: 1, niveauxBat: 1, cultAcquises: [] /* (nee sur l'ile ronde, aux niveaux de batiments et aux cultures d'aujourd'hui : rien a convertir ; sans niveauxBat, le premier rechargement remettait les batiments ameliores au niveau 1, bug corrige le 16/10/2026) */
  };
}
/* 11/10/2026 : les ameliorations deja achetees deviennent le niveau equivalent du batiment (on ne perd rien) */
function convertirNiveaux(e) {
  if (e.niveauxBat) return;
  if ((e.amelio || {}).arbalete > 1) { e.amelio.arbDegats = Math.min(3, e.amelio.arbalete - 1); e.amelio.arbalete = 1; } /* (l'arbalete d'avant ses ameliorations separees) */
  const a = e.amelio = e.amelio || {}, g = (id) => a[id] || 0;
  a.qg = Math.min(4, Math.max(g('murs'), g('cadenas')));
  if (g('arbalete')) a.arbalete = Math.min(5, 1 + Math.round((g('arbDegats') + g('arbCadence') + g('arbChargeur') + g('arbPortee')) / 4));
  a.nivPuits = Math.max(g('reservoir'), g('poulie') ? 1 : 0, [0, 2, 2, 3, 4][Math.min(4, g('arrosoir'))]);
  a.enclos = Math.max([0, 1, 3][Math.min(2, g('enclos'))], g('abreuvoir') ? 1 : 0, g('mangeoire') ? 2 : 0, [0, 2, 3, 4][Math.min(3, g('cisailles'))]);
  a.nivEtal = g('remise') ? 2 : g('charrette') ? 1 : 0;
  const tours = 1 + Math.max(g('tours'), g('toursPortee'), Math.min(3, g('toursPv')));
  (e.cases || []).forEach((c) => { if (c.type === 'tour') c.niv = Math.min(5, tours); });
  ['murs', 'cadenas', 'arbDegats', 'arbCadence', 'arbChargeur', 'arbPortee', 'reservoir', 'poulie', 'arrosoir', 'abreuvoir', 'mangeoire', 'cisailles', 'charrette', 'remise', 'tours', 'toursPortee', 'toursPv'].forEach((id) => { delete a[id]; });
  e.niveauxBat = 1;
}
/* LA SAUVEGARDE A L'OUVERTURE (refonte du 16/10/2026) : d'abord les valeurs par defaut des champs ajoutes au fil du temps (completerSauvegarde),
   puis les conversions d'anciens formats (MIGRATIONS : chacune sait si elle a deja ete faite, et ne s'applique qu'une fois). Une ferme neuve
   (etatInitial) nait deja a jour. Ajouter un champ : sa valeur par defaut ici et dans etatInitial ; changer un format : une migration de plus. */
function completerSauvegarde(e) {
  if (!e.graines) e.graines = { ble: 3 };
  if (!e.filets) e.filets = 0;
  if (!e.peche) e.peche = { cannes: [1], main: 0 }; /* (la peche, 11/11/2026 : les cannes qu'on a (la canne de bambou vient avec la cabane), celle qu'on tient ; 14g-cabane.js) */
  if (!e.tofus) e.tofus = 0;
  if (!e.tofusDores) e.tofusDores = 0; /* (les Tofus dores de la voliere, comptes dans tofus, 07/11/2026) */
  if (e.gardien === undefined) e.gardien = null; /* le gardien de la ferme (niveau 60) : { type: 'chat' ou 'chien', rassasie, depuis } */
  if (typeof e.eau !== 'number') e.eau = CAPACITE_EAU;
  if (!e.voliere) e.voliere = { plumes: 0, accu: 0 };
  if (e.voliere.plumesD === undefined) { e.voliere.plumesD = 0; e.voliere.accuD = 0; } /* (les Plumes dorees, 07/11/2026) */
  if (e.sauvage === undefined) e.sauvage = null;
  if (!e.prochainVoleur) e.prochainVoleur = Date.now() + 1.5 * MIN;
  if (typeof e.fleches !== 'number') e.fleches = 0;
  if (e.arbaleteArmee === undefined) e.arbaleteArmee = false;
  if (typeof e.carreaux !== 'number') e.carreaux = e.arbaleteArmee ? 1 : 0;
  if (!e.prochainRaid) e.prochainRaid = Date.now() + 6 * MIN;
  if (!e.vague) e.vague = { num: 1, repos: 0 };
  if (!e.bats) e.bats = {};
  if (!e.equip) e.equip = {};
  if (typeof e.citerne !== 'number') e.citerne = [0, 6, 12, 20, 32][Math.min(4, (e.amelio || {}).arrosoir || 0)];
  if (!e.sac) e.sac = {};
  if (!e.pots) e.pots = { petit: POTS_DEPART }; /* (13/10/2026 : les pots de gelee, 3 petits pour commencer) */
  if (!Array.isArray(e.gelees)) e.gelees = [];
}
const MIGRATIONS = [convertirNiveaux, convertirRythme, convertirXp, convertirCultures, convertirPanos, convertirP10, convertirProspection, convertirMelanges, nerfTortue3011, crachopaudP11_3011, couronneCraqPv0212, jetsDansFourchette, plafonnerArbres, cadeauRevancheMada, cadeauDoreMathieu, cadeauPotsMathieu, rendreRevancheDragon, cadeauRuneMada, renommerFermiers, cadeauUltisMoonsbir, figerEveilsAnciens, cultDix]; /* (les niveaux des batiments le 11/10, le rythme fixe le 13/10, la courbe d'XP le 13/10 puis le 16/10, les temps de pousse le 16/10) */
function charger() {
  try { const e = JSON.parse(localStorage.getItem(CLE)); if (e && Array.isArray(e.cases) && typeof e.kamas === 'number') { completerSauvegarde(e); MIGRATIONS.forEach((f) => f(e)); return e; } } catch (err) { /* rien */ }
  return null;
}
/* les parties d'avant le rythme fixe (13/10/2026) : leurs durees en cours etaient comptees a l'ancienne minute de 60 s. On les ramene au nouveau rythme :
   chaque date, passee ou a venir, se rapproche d'autant de l'instant de la sauvegarde, et les compteurs (pousse, laine, croissance, plumes) rapetissent
   pareil. Une Fraise a moitie poussee reste a moitie poussee, une vague qui se preparait encore 3 h attend 9 min. */
/* les courbes d'XP d'avant, pour convertir les sauvegardes : la 1 (jusqu'au 13/10/2026), la 2 (du 13/10 au 16/10, la 1 plus une Phase 2 multipliee) */
const seuilCourbe = (v, n) => { if (n <= 1) return 0; if (v < 2 || n <= 50) return seuilAncien(n); let t = seuilAncien(50); for (let k = 51; k <= n; k++) t += Math.round((seuilAncien(k) - seuilAncien(k - 1)) * (1 + 0.3 * (k - 50))); return t; };
/* la courbe d'XP change (13/10, puis 16/10/2026) : chaque partie du compte garde son niveau, et sa progression dans ce niveau (la moitie du 37 reste la moitie du 37) */
function convertirXp(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || p.courbeXp >= 3 || typeof p.xp !== 'number') return; const v = p.courbeXp || 1, ancien = (n) => seuilCourbe(v, Math.min(n, 101)); p.courbeXp = 3;
    let L = 1; while (L < 100 && p.xp >= ancien(L + 1)) L++;
    const f = (p.xp - ancien(L)) / Math.max(1, ancien(L + 1) - ancien(L)); p.xp = Math.floor(seuil(L) + f * (seuil(L + 1) - seuil(L)));
  });
}
/* les temps de pousse changent (16/10/2026) : un champ en cours garde son avancee (a moitie pousse, il reste a moitie pousse), dans toutes les parties */
const TEMPS_CULTURES_1 = { ble: 0.75, orge: 2.25, avoine: 6, houblon: 15, lin: 30, seigle: 72, riz: 30, malt: 45, chanvre: 60, mais: 72, millet: 72, frostiz: 90 };
/* les pieces des panoplies Tortue et Kanniboul tombees avant leur profil (06/11/2026) : chaque caracteristique prend le multiplicateur du profil, le jet reste le meme
   (une Coiffe de la Tortue a 520 PV passe a 832), borne a la nouvelle fourchette */
/* les bananiers : jamais plus que leur maximum, plantes et graines en reserve comptes ensemble (06/11/2026, « il en a achete 30, retire-lui 28 et laisse-lui les deux
   qui sont en terre », Mathieu, pour Madazoo : les graines achetees avant la limite de l'HDV) ; a chaque chargement, les plantes d'abord, puis les graines */
/* (07/11/2026, « redonne le droit de refaire 1 fois le Koulosse en difficile a Mada », Mathieu) : la revanche du Koulosse (palier 6) du samedi 07/11 rendue une fois,
   a la seule Iop « Madazezette » ; marquee dans la partie pour ne jamais se rejouer */
/* LES FERMIERS RENOMMES (25/11/2026, « rename le mec user_f81128d8 -> Zeraphire », Mathieu) : son compte est renomme en base (profiles, ferme_joueurs) ; le nom
   du fermier, garde dans sa partie, suit au prochain chargement */
const RENOMMES = { 'user_f81128d8': 'Zeraphire' };
function renommerFermiers(e) { [e].concat(Object.values(e.parties || {})).forEach((p) => { if (p && p.perso && RENOMMES[p.perso.nom]) p.perso.nom = RENOMMES[p.perso.nom]; }); }
function cadeauRevancheMada(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || p.perso.nom !== 'Madazezette' || p.perso.classe !== 'iop') return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.revancheKoulosse0711) return; p.cadeaux.revancheKoulosse0711 = true;
    if (p.bossRejoue && p.bossRejoue['6'] === 'Sat Nov 07 2026') delete p.bossRejoue['6']; });
}
/* (08/11/2026, « donne-moi un Tofu doré dans ma ferme, je me fais scam », Mathieu) : un Tofu doré offert une fois, directement dans la voliere de son Cra
   (Rorschach) ; s'il n'y a pas de place, il prend celle d'un Tofu normal, comme a la capture ; annonce au chargement (majTofuDore, 14f-tofus.js) */
/* (11/11/2026, « donne-moi le droit de refaire le Dragon Cochon, je lui tapais du 1, impossible de le finir », Mathieu) : du 10/11 a 20 h 55 au 11/11, le Dragon Cochon
   ne prenait que 1 degat par coup (un reglage des tetes de l'Ancestral portait le meme nom qu'un des siens, 20-monstres.js) : personne ne pouvait le battre. La revanche
   du Dragon Cochon (palier 7) faite le 11/11 est rendue une fois, a tous les joueurs ; marquee dans la partie pour ne jamais se rejouer */
/* (13/11/2026, « tu peux redonner une rune parfaite a Mada aussi ? », Mathieu, avec l'echange de son Heaume du Dragon Cochon contre le Couperet, 30-boucle.js) :
   une rune parfaite offerte une fois a la seule Iop « Madazezette » ; marquee dans la partie pour ne jamais se rejouer, annoncee au chargement */
function cadeauRuneMada(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || p.perso.nom !== 'Madazezette' || p.perso.classe !== 'iop') return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.runeParfaite1311) return; p.cadeaux.runeParfaite1311 = true;
    p.runes = p.runes || { forge: 0, parfaite: 0 }; p.runes.parfaite = (p.runes.parfaite || 0) + 1;
    if (p === e) setTimeout(() => { if (typeof toast === 'function') toast('Cadeau : une rune parfaite t\'attend dans ton sac, pour ton Couperet du Dragon Cochon.', 'or'); }, 9000); });
}
/* (30/11/2026, « offre a Moonsbire le fait de pouvoir changer de sorts d'ulti comme il veut », Mathieu) : les 3 ultis offerts une fois au seul Osamodas « Moonsbir »
   (niveau 82), qui en change quand il veut, gratuitement, hors combat, sans attendre le niveau 90 (ultisOfferts, 22-sorts.js) ; marque dans la partie, annonce au chargement */
function cadeauUltisMoonsbir(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || p.perso.nom !== 'Moonsbir' || p.perso.classe !== 'osa') return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.ultis3011) return; p.cadeaux.ultis3011 = true; p.ultisTous = true; p.ultisOfferts = true;
    if (p === e) setTimeout(() => { if (typeof toast === 'function') toast('Cadeau : les 3 ultis sont à toi. Change d\'ulti quand tu veux, gratuitement, depuis ta fiche.', 'or'); }, 9000); });
}
/* (30/11/2026) le plafond de l'eveil passe de 100 a 110 : les pieces deja eveillees gardent le niveau 100 au plus (plafondEveil, 27g) ; fige une fois par partie */
function figerEveilsAnciens(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p) return; p.cadeaux = p.cadeaux || {}; if (p.cadeaux.eveils3011) return; p.cadeaux.eveils3011 = true;
    if (p.eveils && Object.keys(p.eveils).length) p.eveilsAnciens = Object.assign({}, p.eveils); });
}
function rendreRevancheDragon(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso) return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.revancheDragon1111) return; p.cadeaux.revancheDragon1111 = true;
    if (p.bossRejoue && p.bossRejoue['7'] === 'Wed Nov 11 2026') delete p.bossRejoue['7']; });
}
function cadeauDoreMathieu(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || p.perso.classe !== 'cra' || !/^Rorschach/.test(p.perso.nom || '')) return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.tofuDore0811) return; p.cadeaux.tofuDore0811 = true;
    const cap = 2 + 2 * ((p.amelio || {}).voliere || 0); if ((p.tofus || 0) < cap) p.tofus = (p.tofus || 0) + 1; p.tofusDores = Math.min(p.tofus || 0, (p.tofusDores || 0) + 1); p.cadeauDoreVu = false; });
}
/* (27/11/2026, « rajoute à la session de Rorschach 50 gelées de chaque, royale comprise, et 50 Bananagrumes aussi », Mathieu) : une fois, dans la partie de son
   Cra (Rorschach) : 50 pots de chaque gelée (petit et grand pot de Bleue, Menthe, Fraise, Citron, Royale) et 50 Bananagrumes dans la grange ; marque dans la
   partie pour ne jamais se rejouer, annonce au chargement */
function cadeauPotsMathieu(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || p.perso.classe !== 'cra' || !/^Rorschach/.test(p.perso.nom || '')) return;
    p.cadeaux = p.cadeaux || {}; if (p.cadeaux.potsBanane2711) return; p.cadeaux.potsBanane2711 = true;
    p.pots = p.pots || {}; Object.keys(POTS).forEach((t) => { p.pots[t] = (p.pots[t] || 0) + 50; });
    p.grange = p.grange || {}; p.grange.bananagrume = (p.grange.bananagrume || 0) + 50;
    if (p === e) setTimeout(() => { if (typeof toast === 'function') toast('Cadeau : 50 pots de chaque gelée (Royale comprise) et 50 Bananagrumes sont dans ta grange.', 'or'); }, 9000); });
}
/* LES CULTURES TOUS LES 10 NIVEAUX (28/12/2026, 02-donnees.js, CULT_DIX), une fois par partie : une culture deja debloquee le reste (le Houblon des le niveau 15, le Seigle des le 25...), les graines des cultures
   retirees sont rendues a leur prix d'achat, et la graine choisie change si elle n'existe plus */
function cultDix(e) {
  if (!CULT_DIX) return; [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.perso || !p.graines || p.cultDix) return; p.cultDix = 1; const n = niveau(p.xp || 0), A = p.cultAcquises || Object.keys(ANCIEN_NIV).filter((id) => n >= ANCIEN_NIV[id]);
    [['cawotte', 9], ['fraise', 12], ['houblon', 15], ['seigle', 25]].forEach(([id, nv]) => { if (n >= nv && !A.includes(id)) A.push(id); }); p.cultAcquises = A; let rendu = 0;
    CULTURES.filter((c) => c.retire).forEach((c) => { const g = p.graines[c.id] || 0; if (g > 0) rendu += g * c.graine; delete p.graines[c.id]; }); p.kamas = (p.kamas || 0) + rendu; if (PAR_ID[p.graine] && PAR_ID[p.graine].retire) p.graine = 'ble';
    const F = p.objFaits; if (F && F['recolte_orge:1'] && !F['niveau:5']) F['niveau:5'] = F['recolte_orge:1'];
    if (p === e && rendu > 0) setTimeout(() => { if (typeof toast === 'function') toast('Une culture à vendre tous les 10 niveaux : les graines retirées te sont remboursées, +' + fmt(rendu) + ' kamas.', 'or'); }, 9500); });
}
function plafonnerArbres(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || !p.graines || !Array.isArray(p.cases)) return;
    CULTURES.filter((c) => c.max).forEach((c) => { const plantes = p.cases.filter((x) => x.type === 'champ' && x.c === c.id).length, g = p.graines[c.id] || 0, garde = Math.max(0, c.max - plantes); if (g > garde) p.graines[c.id] = garde; }); });
}
function convertirPanos(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || p.panosProfil >= 1) return; p.panosProfil = 1;
    Object.entries(p.jets || {}).forEach(([k, j]) => { const o = OBJETS[baseObjet(k)]; if (!o || o.leg || o.arme || !j) return;
      Object.keys(j).forEach((c) => { const m = multPano(o.pano, c); if (m === 1 || !o.stats[c]) return; const [a, b] = fourchette(o.stats[c], o.id, c); j[c] = Math.min(b, Math.max(a, Math.round(j[c] * m))); }); });
  });
}
/* LES PIECES DU PALIER 10 DEJA TOMBEES (15/11/2026, la baisse du palier 10, NERF_P10, 03-equipements.js) : chaque piece garde la qualite de son jet, forgemagie comprise
   (sa place dans la fourchette, caracteristique par caracteristique), recalculee sur les nouvelles valeurs ; une caracteristique nouvelle (l'Agilite de l'anneau de
   l'Arakne) prend la qualite moyenne de la piece. Les anciennes valeurs de reference : */
const ANCIENNES_P10 = { 'ecorce-coiffe': { vita: 1404 }, 'ecorce-cape': { vita: 702, prospection: 65 }, 'ecorce-amulette': { puissance: 128 }, 'ecorce-anneau': { vita: 702, puissance: 64 }, 'ecorce-bottes': { agilite: 51, sagesse: 55 },
  'arakne-coiffe': { puissance: 85, agilite: 34 }, 'arakne-cape': { agilite: 34, prospection: 65 }, 'arakne-amulette': { vita: 696, puissance: 85 }, 'arakne-anneau': { puissance: 170 }, 'arakne-ceinture': { vita: 696, prospection: 65 }, 'arakne-bottes': { agilite: 34, sagesse: 55 },
  'arme-epee-ecorce': { puissance: 133, agilite: 34 }, 'arme-arc-ecorce': { puissance: 133, agilite: 34 }, 'arme-fouet-ecorce': { puissance: 133, agilite: 34 },
  'leg-chene-epee': { puissance: 186, agilite: 51, vita: 605 }, 'leg-chene-arc': { puissance: 186, agilite: 51, vita: 605 }, 'leg-chene-fouet': { puissance: 186, agilite: 51, vita: 605 },
  'leg-ancestral-epee': { puissance: 158, agilite: 43, vita: 514 }, 'leg-ancestral-arc': { puissance: 158, agilite: 43, vita: 514 }, 'leg-ancestral-fouet': { puissance: 158, agilite: 43, vita: 514 } };
/* LES PANOPLIES MELANGEES (27/11/2026, MOTIF_PANO et PANOS_MELANGEES, 03-equipements.js) : une piece deja tombee passe a ses nouvelles caracteristiques au meme niveau de
   jet : une caracteristique gardee garde sa place dans sa fourchette (meme doublee), une nouvelle prend la qualite moyenne de la piece. Sans drapeau : seul un jet qui a
   exactement les caracteristiques de l'autre format est converti, une piece deja au bon format n'est jamais touchee ; les bottes du Bouftou, inchangees, non plus.
   Dans les deux sens : melange applique (palier 11, mode test), les pieces d'avant passent au melange ; pas applique (les joueurs, 27/11/2026 : le melange repasse
   en version dev), une piece deja convertie revient a ses stats d'avant au meme jet */
function convertirMelanges(e) {
  const meme = (A, B) => A.length === B.length && A.every((c) => B.includes(c));
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || !p.jets) return;
    Object.entries(p.jets).forEach(([k, j]) => { const id = baseObjet(k), O = OBJETS[id]; if (!O || O.leg || O.arme || !j || !PANOS[O.pano] || !PANOS_MELANGEES.includes(PANOS[O.pano].id)) return;
      const id0 = PANOS[O.pano].id, M0 = melangeActif ? MOTIF : MOTIF_MELANGE[id0], A0 = statsAvecMotif(O.pano, O.emp, M0), A = O.rare ? rareDe(A0, M0[O.emp]) : A0; /* (l'autre format : celui d'avant le melange s'il est applique, sinon le melange, pour revenir en arriere) */
      if (meme(Object.keys(A), Object.keys(O.stats)) || !meme(Object.keys(j), Object.keys(A))) return; /* (rien n'a change pour cette piece, ou elle a deja ses nouvelles stats) */
      const Q = {}; Object.entries(A).forEach(([c, v]) => { const [a, b] = fourchette(v); Q[c] = j[c] == null ? 0.5 : b > a ? Math.max(0, Math.min(1, (j[c] - a) / (b - a))) : 0.5; });
      const qs = Object.values(Q), moy = qs.length ? qs.reduce((x, y) => x + y, 0) / qs.length : 0.5;
      p.jets[k] = Object.fromEntries(Object.entries(O.stats).map(([c, v]) => { const [a, b] = fourchette(v, O.id, c), q = Q[c] != null ? Q[c] : moy; return [c, Math.round(a + q * (b - a))]; })); });
  });
}
function convertirP10(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || p.p10Dose >= 2) return;
    if (p.p10Dose === 1) { /* (deja convertie le 15/11 au soir, avec l'anneau de l'Arakne a 54-90 de Puissance, 81-135 en rare : seul l'anneau change encore, au meme jet) */
      Object.entries(p.jets || {}).forEach(([k, j]) => { const id = baseObjet(k); if (!/^arakne-anneau(-rare)?$/.test(id) || !j || j.puissance == null) return;
        const [a, b] = /-rare$/.test(id) ? [81, 135] : [54, 90], [a2, b2] = fourchette(OBJETS[id].stats.puissance, id, 'puissance'), q = Math.max(0, Math.min(1, (j.puissance - a) / (b - a))); j.puissance = Math.round(a2 + q * (b2 - a2)); });
      p.p10Dose = 2; return; }
    p.p10Dose = 2;
    Object.entries(p.jets || {}).forEach(([k, j]) => { const id = baseObjet(k), O = OBJETS[id], rare = /-rare$/.test(id), A0 = ANCIENNES_P10[id.replace(/-rare$/, '')]; if (!O || !A0 || !j) return;
      const A = rare ? Object.fromEntries(Object.entries(A0).map(([c, v]) => [c, Math.ceil(v * 1.5)])) : A0;
      const Q = {}; Object.entries(A).forEach(([c, v]) => { const [a, b] = fourchette(v); Q[c] = j[c] == null ? 0.5 : b > a ? Math.max(0, Math.min(1, (j[c] - a) / (b - a))) : 0.5; });
      const qs = Object.values(Q), moy = qs.length ? qs.reduce((x, y) => x + y, 0) / qs.length : 0.5;
      p.jets[k] = Object.fromEntries(Object.entries(O.stats).map(([c, v]) => { const [a, b] = fourchette(v, O.id, c), q = Q[c] != null ? Q[c] : moy; return [c, Math.round(a + q * (b - a))]; })); });
  });
}
/* LES JETS TOUJOURS DANS LEUR FOURCHETTE (23/11/2026, « verifie que les stats des items qu'on a modifies, Arakne et Abra, soient bien les bonnes en jeu ; certains
   items on peut aller au-dessous / dessus de ce qui est affiche », Mathieu ; dans les sauvegardes des joueurs : 2 pieces sur 978, l'anneau et les bottes de l'Ecorce
   de Dino, tirees avant une petite retouche de leurs valeurs) : a chaque chargement, chaque caracteristique d'une piece revient dans la fourchette affichee
   aujourd'hui (fourchette, 03-equipements.js) ; une caracteristique ajoutee depuis prend la qualite moyenne de la piece, une retiree disparait. Une piece deja dans
   sa fourchette ne bouge pas. A chaque retouche future des valeurs d'une panoplie, rien a faire de plus */
/* LA PROSPECTION DIVISEE PAR DEUX (23/11/2026, 03-equipements.js, PROS_AVANT) : chaque piece deja tombee garde sa place dans la fourchette (une Cape a 80 % de son
   ancienne fourchette de Prospection reste a 80 % de la nouvelle). Une seule fois par partie (prosDose) ; une ferme neuve nait avec prosDose */
function convertirProspection(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || p.prosDose >= 1) return; p.prosDose = 1;
    Object.entries(p.jets || {}).forEach(([k, j]) => { const id = baseObjet(k), O = OBJETS[id]; if (!O || !O.stats || !O.stats.prospection || !j || j.prospection == null) return;
      const v0 = O.rare ? (PROS_AVANT[O.base] != null ? Math.ceil(PROS_AVANT[O.base] * 1.5) : null) : PROS_AVANT[id]; if (v0 == null) return;
      const [a, b] = fourchette(v0), [a2, b2] = fourchette(O.stats.prospection, id, 'prospection'), q = b > a ? Math.max(0, Math.min(1, (j.prospection - a) / (b - a))) : 0.5;
      j.prospection = Math.round(a2 + q * (b2 - a2)); });
  });
}
/* (30/11/2026) la Vitalite de la coiffe et de la cape de la Tortue -25 % (NERF_TORTUE, 03-equipements.js) : les pieces deja tombees aussi, une fois, en gardant leur jet
   (avant jetsDansFourchette, qui sinon les ramenerait au haut de la nouvelle fourchette) */
function nerfTortue3011(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || p.nerfTortue3011) return; p.nerfTortue3011 = true;
    Object.entries(p.jets || {}).forEach(([k, j]) => { const b = baseObjet(k).replace(/-rare$/, ''); if (j && j.vita && NERF_TORTUE.ids.includes(b)) j.vita = Math.round(j.vita * NERF_TORTUE.vita); }); });
}
/* (30/11/2026) le palier 11 retouche (PUIS_P11, PIECES_P11, BORNES_JET) : les pieces deja tombees aussi, une fois, en gardant leur jet. La Puissance du Crachopaud et du
   Croquevase (armes comprises, sauf les bottes du Croquevase, fixees a part) monte dans la meme proportion que la nouvelle valeur ; les degats fixes de la ceinture du
   Crachopaud gardent leur place dans la fourchette (4 a 8 -> 18 a 28 ; rare 6 a 12 -> 27 a 42). Avant jetsDansFourchette */
function crachopaudP11_3011(e) {
  const place = (v, a, b, A, B) => Math.round(A + (v - a) * (B - A) / (b - a));
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || p.crachopaudP11_3011) return; p.crachopaudP11_3011 = true;
    Object.entries(p.jets || {}).forEach(([k, j]) => { if (!j) return; const id = baseObjet(k), rare = /-rare$/.test(id), b = id.replace(/-rare$/, ''), pa = /crachopaud$|^crachopaud-/.test(b) ? 'crachopaud' : /croquevase$|^croquevase-/.test(b) ? 'croquevase' : null;
      if (!pa) return;
      if (j.puissance && b !== 'croquevase-bottes') j.puissance = Math.round(j.puissance * PUIS_P11[pa] / PUIS_P11_AVANT[pa]);
      if (b === 'crachopaud-ceinture' && j.degFixe != null) j.degFixe = rare ? place(j.degFixe, 6, 12, 27, 42) : place(j.degFixe, 4, 8, 18, 28); }); });
}
/* (02/12/2026) la Couronne du Craqueleur Legendaire : sa Vitalite de base passe de 188-313 a 294-457 (PV_COURONNE_CRAQ, 03-equipements.js) ; les Couronnes deja
   tombees gardent leur place dans la fourchette, une fois. Avant jetsDansFourchette, qui sinon les ramenerait toutes au bas de la nouvelle. Rien tant que ce n'est pas sorti */
function couronneCraqPv0212(e) {
  if (!PV_COURONNE_CRAQ.sorti) return; const [a, b] = PV_COURONNE_CRAQ.avant, [A, B] = PV_COURONNE_CRAQ.apres;
  [e].concat(Object.values(e.parties || {})).forEach((p) => { if (!p || p.couronneCraqPv0212) return; p.couronneCraqPv0212 = true;
    Object.entries(p.jets || {}).forEach(([k, j]) => { if (j && j.vita != null && baseObjet(k) === 'leg-craq') j.vita = Math.round(A + (Math.max(a, Math.min(b, j.vita)) - a) * (B - A) / (b - a)); }); });
}
function jetsDansFourchette(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || !p.jets) return;
    Object.entries(p.jets).forEach(([k, j]) => { const id = baseObjet(k), O = OBJETS[id]; if (!O || !O.stats || !j) return; const F = {}; Object.entries(O.stats).forEach(([c, v]) => { F[c] = fourchette(v, id, c); });
      const qs = Object.keys(F).filter((c) => j[c] != null).map((c) => { const [a, b] = F[c]; return b > a ? Math.max(0, Math.min(1, (j[c] - a) / (b - a))) : 0.5; }), moy = qs.length ? qs.reduce((x, y) => x + y, 0) / qs.length : 0.5;
      Object.keys(j).forEach((c) => { if (!F[c]) delete j[c]; });
      Object.entries(F).forEach(([c, [a, b]]) => { j[c] = j[c] == null ? Math.round(a + moy * (b - a)) : Math.max(a, Math.min(b, j[c])); }); });
  });
}
function convertirCultures(e) {
  [e].concat(Object.values(e.parties || {})).forEach((p) => {
    if (!p || p.cultures >= 2 || !Array.isArray(p.cases)) return; p.cultures = 2;
    p.cases.forEach((x) => { const t0 = x.type === 'champ' && x.c && TEMPS_CULTURES_1[x.c]; if (t0 && typeof x.pousse === 'number') x.pousse *= PAR_ID[x.c].temps / t0; });
  });
}
function convertirRythme(e) {
  const r = REPERE_TEMPS, k = r / (e.rythme || 1); if (Math.abs(k - 1) < 1e-9) return; const ref = e.vu || Date.now();
  const dates = (o) => { for (const c in o) { const v = o[c]; if (typeof v === 'number') { if (v > 1.5e12 && v < 4e12) o[c] = Math.round(ref + (v - ref) / k); } else if (v && typeof v === 'object') dates(v); } };
  dates(e);
  (e.cases || []).forEach((p) => { if (typeof p.pousse === 'number') p.pousse /= k; });
  (e.bouftous || []).forEach((b) => { if (typeof b.accu === 'number') b.accu /= k; if (typeof b.grandi === 'number') b.grandi /= k; });
  if (e.voliere && typeof e.voliere.accu === 'number') e.voliere.accu /= k;
  e.rythme = r;
}
/* LE MODE TEST (05/11/2026, 27b-arene-dev.js) : tant qu'il dure, rien n'est enregistre, ni sur l'appareil ni en ligne (sauver ici, rpc et nuageEnvoyer dans 05-nuage.js) ;
   la vraie partie reste telle qu'elle etait, la page rechargee la reprend */
/* LE MODE TEST EST LIBRE (11/11/2026 au soir, « mets-moi kamas infini en mode dev + atelier je peux craft ce que je veux + je peux reconstruire les batiments free aussi »,
   Mathieu) : des kamas sans fond (KAMAS_TEST, remis a chaque rendu du bandeau, affiches « ∞ »), l'atelier fabrique sans ressources (faisables, paieIngredient,
   03-equipements.js), reparer et reconstruire ne coutent rien (13-batiments-pv.js). Rien n'est enregistre en mode test : la vraie partie n'y gagne rien. */
const KAMAS_TEST = 999999999;
let MODE_TEST = false; const ETAT_TEST = { n: 1, immortel: false, tours: null, sansDef: false }; /* (tours : null les siennes, 0 coupees, 1 a 6 un niveau force ; sansDef : arbalete et Pepito-Tron coupes) */
function sauver() { if (MODE_TEST) return; try { localStorage.setItem(CLE, JSON.stringify(S_)); } catch (err) { /* rien */ } nuageMarquer(); }
