'use strict';
/* LE BESTIAIRE ADMIN (05/12/2026, Mathieu : « une interface admin du jeu ou je peux cliquer sur un monstre, savoir ce qu'il fait, les degats qu'il fait,
   les sorts en combien de temps, la vie, les cooldowns etc., et pouvoir les modifier moi-meme et appuyer sur un bouton pour apporter la modification ;
   commence par les monstres 1 a 50 » ; « comme le bestiaire, mais version admin en gros » ; au formulaire : la base de l'alliance, « ton mode test,
   puis Publier », « les admins du site »).
   - Les reglages vivent dans la base (DAMOCLES/sql/097) : { type : { reglage : nombre } }, deux jeux : l'ESSAI (lu par le mode test, par-dessus le publie)
     et le PUBLIE (lu par tous les joueurs). Le jeu les lit au demarrage puis toutes les 5 min, et ne les pose jamais pendant un combat (au suivant).
   - Un reglage est un nombre de la fiche du monstre (MONSTRES[type]), a plat (« cadence ») ou dans un sort (« jet.periode ») ; la vie et le coup sont des
     multiplicateurs (pvX, degX) de ses fonctions pv / deg : la progression d'une vague a l'autre reste la meme. Les valeurs d'origine sont gardees
     (RM_ORIG) : un reglage retire ou annule les remet telles quelles. Un sort partage entre deux monstres est copie avant d'etre change.
   - La fenetre (ouvrirBestiaireAdmin) : la liste des monstres des vagues 1 a 50 par palier, les reglages du monstre choisi en clair (recharge, temps
     pour esquiver, rayon, degats...), et a cote sa vraie fiche du bestiaire des joueurs, recalculee a chaque chiffre tape. */

const RM = { publie: {}, essai: {}, lu: 0, admin: null, journal: [], brouillon: null, sel: null, n: null, t: 0, mode: 'normal' };
const RM_ORIG = {};

/* ---------- les champs : nom, unite, aide ---------- */
const RM_FORMATS = { s: ['s', 1], cases: ['cases', 1 / S], pct: ['%', 100], x: ['×', 1], n: ['', 1] };
const RM_CHAMPS = {
  cadence: ['Coup au contact : toutes les', 's'], vitesse: ['Vitesse de marche', 'n', '2,8 = lent, 4 = rapide'], portee: ['Portée de son coup', 'cases'], armure: ['Armure', 'pct', 'part de tes dégâts bloquée'],
  autoX: ['Coup de boss : force en plus', 'x'], casse: ['Chance de viser tes bâtiments', 'pct'], degSort: ['Force de ses sorts', 'x', 'multiplie les dégâts de tous ses sorts'], aggroR: ['Distance où il te repère', 'cases'],
  charge: ['Charge : toutes les', 's'], pique: ['Vol en piqué : toutes les', 's'], chargeMax: ['Charge : distance', 'cases'], chargePrepa: ['Charge : temps pour esquiver', 's'], chargeVitesse: ['Charge : vitesse de la ruée', 'n'],
  brassard: ['Coup de brassard : toutes les', 's'], brassardR: ['Coup de brassard : rayon', 'cases'], 'sortsX.brassard': ['Coup de brassard : dégâts', 'x'], repousse: ['Recul infligé', 'cases'],
  protege: ['Bouclier de cristal : toutes les', 's'], soigne: ['Soin : toutes les', 's'], galvanise: ['Galvanise : toutes les', 's'],
  carapace: ['Carapace : toutes les', 's'], epinesRenvoi: ['Carapace : coups renvoyés', 'pct'], lance: ['Lance d’os : toutes les', 's'], lanceVolee: ['Lance d’os : écart de l’éventail', 'n'], lancePrepa: ['Lance d’os : temps pour esquiver', 's'],
  bondit: ['Bond : toutes les', 's'], bondPrepa: ['Bond : temps pour esquiver', 's'],
  seisme: ['Séisme : toutes les', 's'], seismeR: ['Séisme : rayon', 'cases'], seismeProche: ['Séisme : il attend que tu sois à', 'cases', 'en plus du rayon'], seismeDuree: ['Séisme : temps pour esquiver', 's'],
  appel: ['Attraction : toutes les', 's'], appelStun: ['Attraction : étourdi pendant', 's'], appelX: ['Attraction : dégâts', 'x'], assomme: ['T’assomme pendant', 's'], ralentit: ['Te ralentit pendant', 's'], menotte: ['Menottes : pendant', 's'],
  vivacite: ['Vivacité de ses gestes', 'x', 'plus haut = sorts au contact plus rapides'], bondVif: ['Bond : vivacité en plus', 'x'], bonditR: ['Bond : rayon', 'cases'], bonditPortee: ['Bond : portée (en cases)', 'n'], bonditMax: ['Bond : portée max', 'cases'], bonditH: ['Bond : hauteur du saut', 'n'],
  boue: ['Crachat : toutes les', 's'], boueR: ['Crachat : rayon', 'cases'], boueColle: ['Crachat : collé pendant', 's'], boueEsq: ['Crachat : temps pour esquiver', 's'], boueN: ['Crachat : boules d’un coup', 'n'], boueEcart: ['Crachat : écart entre les boules', 'cases'],
  bourrasque: ['Bourrasque : toutes les', 's'], bourrasqueR: ['Bourrasque : portée', 'cases'], brassardEsquive: ['Coup de brassard : temps pour esquiver', 's'], bucheron: ['Coups sur les tours', 'x'],
  cawotteRoyale: ['Cawotte royale : toutes les', 's'], fumee: ['Nuages de fumée : toutes les', 's'], fumeeN: ['Nuages de fumée : nombre', 'n'], fumeeR: ['Nuages de fumée : rayon', 'cases'], garde: ['Recule si tu es à moins de', 'cases'],
  geyser: ['Geyser : toutes les', 's'], moulinetR: ['Moulinet : rayon', 'cases'], pierre: ['Peau de pierre : toutes les', 's'], pluie: ['Pluie : toutes les', 's'], rappel: ['Renforts : toutes les', 's'], revitRage: ['Se relève enragé : force', 'x'],
  rageSeuil: ['Rage : se déclenche sous', 'pct', 'part de sa vie ; 0 = jamais de rage'], rageCoups: ['Rage : coups plus rapides', 'x'], rageSorts: ['Rage : sorts plus souvent', 'x'],
  rappelDif: ['Renforts : toutes les', 's'], renfortsN: ['Renforts : monstres par appel', 'n'], troupeMax: ['Renforts : troupe debout au plus', 'n'], renfortsPremier: ['Renforts : premier appel après', 's'], troupeProtege: ['Renforts : chaque monstre près de lui retire', 'pct', 'de tes dégâts au boss (60 % au plus)'],
  roulade: ['Roulade : toutes les', 's'], soinBoss: ['Soin sur un boss', 'pct', 'part de la vie du boss'], chargeLarg: ['Charge : largeur de la bande', 'n'],
  souffle: ['Souffle : toutes les', 's'], souffleR: ['Souffle : longueur', 'cases'], souffleOuv: ['Souffle : ouverture du cône', 'n', 'demi-angle en radians'], souffleSol: ['Souffle : sol en feu pendant', 's'], soufflePrepa: ['Souffle : temps pour esquiver', 's']
};
const RM_GROUPES = { jet: 'Jet', tourbillon: 'Tourbillon', faille: 'Faille', malefice: 'Maléfice', epinesVolee: 'Volée d’épines', reincarnation: 'Réincarnation', lanceLoin: 'Lance d’os de loin', seismeCentre: 'Séisme', normal: 'Mode normal', sortsX: 'Dégâts des sorts',
  bain: 'Bain de boue', marteauMoon: 'Marteau de Moon', affaibli: 'À genoux', lanceVent: 'Lance de vent', tornades: 'Tornades', geyserRage: 'Geysers de rage', invoque: 'Invocation', racines: 'Racines', lianes: 'Lianes', pluieGlands: 'Pluie de glands',
  enfouit: 'Enfouissement', enracine: 'Enracinement', regard: 'Regard', tempete: 'Tempête', avale: 'Avale', lancer: 'Lancer de Tronknyde', tirLoin: 'Tir de loin', titan: 'Titan' };
const RM_SOUS = { periode: ['toutes les', 's'], R: ['rayon', 'cases'], prepa: ['temps pour esquiver', 's'], x: ['dégâts', 'x'], n: ['nombre', 'n'], max: ['au plus', 'n'], duree: ['dure', 's'], min: ['distance mini', 'cases'],
  loin: ['il lance quand tu es à plus de', 'cases'], monte: ['temps pour sortir de terre', 's'], parCase: ['dégâts en plus par case', 'x'], centre: ['dégâts au centre', 'x'], bord: ['dégâts au bord', 'x'],
  lance: ['lance d’os : toutes les', 's'], lancePrepa: ['lance d’os : temps pour esquiver', 's'], epinesRenvoi: ['carapace : coups renvoyés', 'pct'], charge: ['charge', 'x'], seisme: ['séisme', 'x'], boue: ['crachat', 'x'],
  R2: ['grand rayon', 'cases'], Rr: ['rayon des racines', 'cases'], Rz: ['rayon', 'cases'], avant: ['avant', 's'], balaye: ['balayage', 'x'], bond: ['bond', 'x'], bourrasque: ['bourrasque', 'x'], geyser: ['geyser', 'x'], marteau: ['marteau', 'x'], moulinet: ['moulinet', 'x'], brassard: ['coup de brassard', 'x'],
  bat: ['part de la vie d’un bâtiment touché', 'pct'], cadence: ['toutes les', 's'], portee: ['portée', 'cases'], casse: ['part qui casse les bâtiments', 'pct'], coupPrepa: ['coup : temps pour esquiver', 's'], ecorce: ['écorce', 'n'], ecrase: ['écrasement', 'x'],
  larg: ['largeur', 'cases'], noeuds: ['nœuds', 'n'], renoeuds: ['nœuds en plus', 'n'], pas: ['pas', 's'], plante: ['planté pendant', 's'], pousse: ['pousse en', 's'], pv: ['vie', 'n'], r: ['rayon', 'cases'], reSeuil: ['seuil', 'pct'], regen: ['soin', 'pct'],
  repos: ['de nouveau après la fin', 's'], repousse: ['recul', 'cases'], seuil: ['sous', 'pct'], soin: ['soin', 'pct'], souches: ['souches', 'n'], tour: ['durée d’un tour', 's'], tours: ['tours', 'n'], v: ['sa vitesse dedans', 'x'], xBond: ['dégâts du bond', 'x'], larg2: ['largeur', 'cases'] };
const RM_CACHES = new Set(['ombre', 'vol', 'battements', 'feuTaille', 'haut', 'taille', 'basCorps', 'titan', 'iconeIle']); /* (l'allure, pas le jeu) */
/* les reglages que le combat lit pour chaque monstre meme quand sa fiche ne les donne pas (leur valeur par defaut entre parentheses dans le code) */
const RM_FACULTATIFS = (d) => [(d.charge || d.pique) && ['chargePrepa', d.boss ? ESQUIVE.grandeCharge : ESQUIVE.charge], d.bondit && ['bondPrepa', ESQUIVE.bond], d.seisme && ['seismeDuree', 1.3], d.souffle && ['soufflePrepa', 1.0],
  d.rage && ['rageSeuil', RAGE_BOSS.seuil], d.rage && ['rageCoups', RAGE_BOSS.coups], d.rage && ['rageSorts', RAGE_BOSS.sorts], /* (la rage et les renforts, 05/12/2026 : 20-monstres.js, RAGE_BOSS, nbRenforts) */
  d.boss && d.renforts && ['rappel', RAPPEL_TROUPE], d.boss && d.renforts && ['rappelDif', DUR.rappel], d.boss && d.renforts && ['renfortsN', 2], d.boss && d.renforts && ['troupeMax', TROUPE_MAX], d.boss && d.renforts && ['renfortsPremier', 12], d.boss && d.renforts && ['troupeProtege', PROTEGE_TROUPE]].filter(Boolean);

/* ---------- lire et poser les reglages ---------- */
const rmSimple = (o) => !!o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype;
const rmCopie = (o) => Array.isArray(o) ? o.slice() : rmSimple(o) ? Object.keys(o).reduce((a, k) => { a[k] = rmCopie(o[k]); return a; }, {}) : o; /* (un sort et ses sous-parties, avant d'en changer un chiffre) */
function rmChamps(t) { /* les reglages modifiables d'un monstre, dans leur ordre, avec leur valeur d'origine */
  const d = MONSTRES[t]; if (!d) return []; const L = [], vu = new Set(), voir = (p, v0) => { if (vu.has(p) || typeof v0 !== 'number' || !isFinite(v0)) return; vu.add(p); L.push({ p, v0 }); };
  const O = RM_ORIG[t] || {}, base = {}; Object.keys(d).forEach((k) => { base[k] = (('@' + k) in O) ? O['@' + k].v : (k in O ? O[k].v : d[k]); }); Object.keys(O).forEach((k) => { if (k[0] !== '@' && !(k in base)) base[k] = O[k].v; });
  Object.keys(base).forEach((k) => { const v = base[k]; if (RM_CACHES.has(k) || k === 'pv' || k === 'deg') return;
    if (typeof v === 'number') voir(k, v); else if (v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach((s) => { if (typeof v[s] === 'number') voir(k + '.' + s, v[s]);
      else if (k === 'normal' && rmSimple(v[s])) Object.keys(v[s]).forEach((s2) => { if (typeof v[s][s2] === 'number') voir(k + '.' + s + '.' + s2, v[s][s2]); }); }); }); /* (le mode normal d'un boss : ses sorts entiers aussi, la Volee d'epines et la Reincarnation du Chafer Cuirasse) */
  RM_FACULTATIFS(base).forEach(([p, def]) => { if (!vu.has(p) && (p !== 'rappelDif' || rmDeuxModes(t))) { vu.add(p); L.push({ p, v0: def, defaut: true }); } });
  const fin = (c) => /^(rage|renforts|troupe|rappel)/.test(c.p) ? 1 : 0; L.sort((a, b) => fin(a) - fin(b)); /* (la rage et les renforts en dernier, ensemble) */
  return L;
}
function rmEtiquette(t, p) { /* le nom d'un reglage, en clair (un reglage du mode normal porte le nom du meme reglage : les onglets Normal / Difficile les separent) */
  if (p.startsWith('normal.')) return rmEtiquette(t, p.slice(7));
  const d = MONSTRES[t], k = p.split('.');
  if (RM_CHAMPS[p]) { const c = RM_CHAMPS[p]; let nom = c[0]; if (p === 'seisme' || p.startsWith('seisme')) nom = nom.replace('Séisme', d.seismeNom || 'Séisme'); return [nom, c[1], c[2] || '']; }
  if (k.length === 2) { const g = d[k[0]] || {}, G = g.nom || RM_GROUPES[k[0]] || k[0], s = (k[0] === 'pluieGlands' && k[1] === 'lance') ? ['temps du lancer', 's'] : (k[0] === 'pluieGlands' && k[1] === 'pousse') ? ['un gland germe en', 's'] : (k[0] === 'enracine' && k[1] === 'pousse') ? ['un nœud repousse en', 's'] : RM_SOUS[k[1]] || [k[1], 'n'];
    return [G + ' : ' + s[0], s[1], '']; }
  return [p, 'n', 'réglage avancé'];
}
/* LES DEUX MODES D'UN BOSS (05/12/2026, « le Chafer Cuirasse, on peut le faire en mode facile et en mode difficile : il faudrait une case qui differencie les deux,
   je vois les sorts en mode facile et les sorts en mode difficile, pour eviter de melanger et de faire des betises », Mathieu). Un boss de palier se joue en normal
   (vagues et revanche normale) et en revanche difficile. Par defaut ses reglages sont les memes dans les deux ; un reglage n'est propre a un mode que si le combat le
   lit a part : la fiche « normal » d'un boss (d.normal, lue par reglageBoss : le Chafer Cuirasse), et ses renforts (rappel en normal, rappelDif en difficile, 21-combat.js) */
const rmNormalOrig = (t) => { const O = RM_ORIG[t]; return O && ('@normal' in O) ? O['@normal'].v : MONSTRES[t] && MONSTRES[t].normal; };
const rmDeuxModes = (t) => { const d = MONSTRES[t]; return !!d && !!d.boss && !d.demi && (!!rmNormalOrig(t) || PALIERS_TOUS.some((P) => P.boss === t)); };
function rmModeDe(t, p) { /* 'normal', 'difficile' ou 'deux' (le meme reglage dans les deux modes) */
  if (!rmDeuxModes(t)) return 'deux'; if (p.startsWith('normal.') || p === 'rappel') return 'normal'; if (p === 'rappelDif') return 'difficile';
  const N = rmNormalOrig(t); return N && N[p.split('.')[0]] !== undefined ? 'difficile' : 'deux';
}
/* LE RANGEMENT EN BLOCS (05/12/2026, « range chaque sort dans des blocs : la partie caracteristiques d'un cote, un sort par un sort, la c'est un peu le bazar », Mathieu) */
const RM_CARAC = new Set(['cadence', 'vitesse', 'portee', 'armure', 'autoX', 'casse', 'degSort', 'aggroR', 'vivacite', 'repousse', 'garde', 'bucheron', 'assomme', 'ralentit']);
const RM_SORT_DE = [[/^(charge|chargeMax|chargePrepa|chargeVitesse|chargeLarg|menotte)$/, 'charge'], [/^(brassard|brassardR|brassardEsquive)$/, 'brassard'], [/^(lance|lanceVolee|lancePrepa|lanceLoin)$/, 'lance'],
  [/^(carapace|epinesRenvoi)$/, 'carapace'], [/^(bondit|bondPrepa|bondVif|bonditR|bonditPortee|bonditMax|bonditH)$/, 'bond'], [/^(seisme|seismeR|seismeProche|seismeDuree|seismeCentre)$/, 'seisme'], [/^(appel|appelStun|appelX)$/, 'appel'],
  [/^boue(R|Colle|Esq|N|Ecart)?$/, 'boue'], [/^bourrasqueR?$/, 'bourrasque'], [/^fumee(N|R)?$/, 'fumee'], [/^souffle(R|Ouv|Sol|Prepa)?$/, 'souffle'], [/^rage(Seuil|Coups|Sorts)$/, 'rage'],
  [/^(rappel|rappelDif|renfortsN|troupeMax|renfortsPremier|troupeProtege)$/, 'renforts'], [/^(soigne|soinBoss)$/, 'soin'], [/^moulinetR$/, 'moulinet']];
const RM_BLOCS = { carac: ['Caractéristiques', 'vita', 'or'], charge: ['Charge', 'charge'], pique: ['Vol en piqué', 'pique'], brassard: ['Coup de brassard', 'degats', 'rouge'], lance: ['Lance d’os', 'carreaux'],
  carapace: ['Carapace', 'bouclier', 'bleu'], epinesVolee: ['Volée d’épines', 'sort'], reincarnation: ['Réincarnation des morts', 'renfort'], bond: ['Bond', 'saut'], seisme: ['Séisme', 'sort'], appel: ['Attraction', 'sort'],
  boue: ['Crachat', 'poison', 'vert'], bourrasque: ['Bourrasque', 'sort'], fumee: ['Nuages de fumée', 'sort'], souffle: ['Souffle', 'rage', 'rouge'], rage: ['Rage', 'rage', 'rouge'], renforts: ['Renforts', 'renfort'],
  soin: ['Soin', 'soin', 'vert'], protege: ['Bouclier de cristal', 'protege', 'bleu'], galvanise: ['Galvanise', 'galvanise', 'or'], moulinet: ['Moulinet', 'sort'], geyser: ['Geyser', 'eau', 'bleu'], balaye: ['Balayage', 'sort'], marteau: ['Marteau', 'degats', 'rouge'] };
function rmBlocDe(t, p) { /* le bloc d'un reglage : 'carac', ou le sort auquel il appartient */
  const k = (p.startsWith('normal.') ? p.slice(7) : p).split('.'), d = MONSTRES[t];
  if (k[0] === 'sortsX' && k[1]) return k[1] === 'marteau' && d.marteauMoon ? 'marteauMoon' : k[1]; /* (les degats d'un sort, avec ce sort) */
  if (k.length === 1 && RM_CARAC.has(k[0])) return 'carac';
  if (k[0] === 'chargePrepa' && d.pique && !d.charge) return 'pique';
  for (const [re, b] of RM_SORT_DE) if (re.test(k[0])) return b;
  return k[0];
}
function rmTitreBloc(t, b, p) { const d = MONSTRES[t], g = d[b];
  if (b === 'seisme') return d.seismeNom || 'Séisme'; if (RM_BLOCS[b]) return RM_BLOCS[b][0]; if (rmSimple(g) && g.nom) return g.nom; if (RM_GROUPES[b]) return RM_GROUPES[b];
  const nom = rmEtiquette(t, p)[0], i = nom.indexOf(' : '); return i > 0 ? nom.slice(0, i) : nom; }
function rmCourt(t, p, b, titre) { /* le nom d'un reglage dans son bloc : « Volee d'epines : nombre » devient « Nombre » */
  const nom = rmEtiquette(t, p)[0], maj = (x) => x.charAt(0).toUpperCase() + x.slice(1); if (b === 'carac') return nom;
  if ((p.startsWith('normal.') ? p.slice(7) : p).startsWith('sortsX.')) return 'Dégâts';
  const i = nom.indexOf(' : '); if (i < 0) return nom; const g = nom.slice(0, i), s = nom.slice(i + 3);
  if (g === titre || titre.startsWith(g + ' ')) return maj(s); if (g.startsWith(titre + ' ')) return maj(g.slice(titre.length + 1) + ' : ' + s); return nom; /* (« Reincarnation : nombre » dans « Reincarnation des morts » : « Nombre ») */
}
function rmPermis(t, p) { return rmChamps(t).some((c) => c.p === p); }
function rmRestaurer(t) {
  const O = RM_ORIG[t], d = MONSTRES[t]; if (!O || !d) { delete RM_ORIG[t]; return; }
  Object.keys(O).forEach((p) => { const e = O[p], k = p[0] === '@' ? p.slice(1) : p; if (e.had) d[k] = e.v; else delete d[k]; }); delete RM_ORIG[t];
}
function rmPoser(t, R) {
  const d = MONSTRES[t]; if (!d || !R || typeof R !== 'object') return; const O = RM_ORIG[t] || (RM_ORIG[t] = {});
  Object.keys(R).forEach((p) => { const v = R[p]; if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 1e7) return;
    if (p === 'pvX' || p === 'degX') { const c = p === 'pvX' ? 'pv' : 'deg'; if (!(c in O)) { if (typeof d[c] !== 'function') return; O[c] = { v: d[c], had: true }; } const f = O[c].v; d[c] = (n) => f(n) * v; return; }
    if (!rmPermis(t, p)) return; const k = p.split('.');
    if (k.length === 1) { if (!(p in O)) O[p] = { v: d[p], had: Object.prototype.hasOwnProperty.call(d, p) }; d[p] = v; return; }
    if (!d[k[0]] || typeof d[k[0]] !== 'object') return; if (!(('@' + k[0]) in O)) { O['@' + k[0]] = { v: d[k[0]], had: true }; d[k[0]] = rmCopie(d[k[0]]); }
    let o = d[k[0]]; for (let i = 1; i < k.length - 1; i++) { o = o[k[i]]; if (!o || typeof o !== 'object') return; } o[k[k.length - 1]] = v; }); /* (« normal.epinesVolee.n » : trois niveaux ; la copie entiere garde l'original intact) */
}
const rmJeu = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST) ? Object.assign({}, RM.publie, RM.essai) : RM.publie; /* (le mode test : l'essai par-dessus le publie, monstre par monstre) */
function rmToutPoser() { Object.keys(RM_ORIG).forEach(rmRestaurer); if (RM.ile) return; const J = rmJeu(); Object.keys(J || {}).forEach((t) => { try { rmPoser(t, J[t]); } catch (e) { console.warn('reglage', t, e); } }); }
function rmPoserQuandLibre() { clearTimeout(RM.t); if (typeof combat !== 'undefined' && combat) { RM.t = setTimeout(rmPoserQuandLibre, 2000); return; } rmToutPoser(); } /* (jamais pendant un combat : au suivant) */
function rmAvec(t, R, fn) { /* calculer quelque chose avec d'autres reglages pour un monstre, puis remettre ceux du jeu */
  rmRestaurer(t); try { rmPoser(t, R); return fn(); } finally { rmRestaurer(t); const J = rmJeu(); if (J[t]) rmPoser(t, J[t]); }
}
async function rmCharger() {
  try { const r = await fetch(SB_URL + '/rest/v1/rpc/ferme_reglages_monstres', { method: 'POST', headers: { apikey: SB_CLE, 'Content-Type': 'application/json' }, body: '{}' });
    if (!r.ok) return; const j = await r.json(); if (!j || !j.ok) return;
    const avant = JSON.stringify([RM.publie, RM.essai]); RM.publie = j.publie || {}; RM.essai = j.essai || {}; RM.lu = horlogeJeu.reel();
    if (JSON.stringify([RM.publie, RM.essai]) !== avant || !RM.pose) { RM.pose = true; rmPoserQuandLibre(); }
  } catch (e) { /* hors ligne : les reglages d'avant restent */ }
}
rmCharger(); setInterval(rmCharger, 5 * 60000);
/* L'ILE DES BOSS A PART : ses boss (titans compris) et leur troupe gardent les reglages du jeu ; ceux du bestiaire admin reviennent au retour a la ferme */
{ const pib = typeof partirIleBoss === 'function' ? partirIleBoss : null; if (pib) partirIleBoss = function () { RM.ile = true; clearTimeout(RM.t); Object.keys(RM_ORIG).forEach(rmRestaurer); return pib.apply(this, arguments); }; }
{ const rf = typeof rentrerFerme === 'function' ? rentrerFerme : null; if (rf) rentrerFerme = async function () { const r = await rf.apply(this, arguments); if (RM.ile && (typeof lieu === 'undefined' || lieu !== 'ile')) { RM.ile = false; rmPoserQuandLibre(); } return r; }; }
{ const emt = typeof entrerModeTest === 'function' ? entrerModeTest : null; if (emt) entrerModeTest = function () { const r = emt.apply(this, arguments); rmPoserQuandLibre(); return r; }; } /* (le mode test lit l'essai ; on en sort en rechargeant la page) */

/* ---------- les droits : les admins du site (profiles.is_admin), ou le compte de Mathieu et le jeu lance sur son PC ---------- */
async function rmAppelAdmin(nom, args) {
  const jwt = typeof jetonSite === 'function' ? await jetonSite() : null; if (!jwt || /^membre/.test(jwt)) return { ok: false, erreur: 'connexion' };
  const r = await fetch(SB_URL + '/rest/v1/rpc/' + nom, { method: 'POST', headers: { apikey: SB_CLE, Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
  if (!r.ok) return { ok: false, erreur: 'HTTP ' + r.status }; return r.json();
}
async function rmVerifierAdmin() { try { const r = await rmAppelAdmin('ferme_admin_reglages'); RM.admin = !!(r && r.ok); if (RM.admin) { RM.publie = r.publie || {}; RM.essai = r.essai || {}; RM.journal = r.journal || []; } } catch (e) { RM.admin = false; } return RM.admin; }
const rmPeutOuvrir = () => RM.admin === true || (typeof estAdmin === 'function' && estAdmin());
setTimeout(() => { if (typeof ENLIGNE !== 'undefined' && ENLIGNE) rmVerifierAdmin(); }, 6000);
async function rmEcrire(cle, valeur, note) {
  if (!RM.admin) { await rmVerifierAdmin(); }
  if (!RM.admin) { toast('Pas enregistré : il faut être connecté avec un compte admin du site (Discord).', 'alerte'); return false; }
  const r = await rmAppelAdmin('ferme_admin_reglages_ecrire', { p_cle: cle, p_valeur: valeur, p_note: note || null });
  if (!r || !r.ok) { toast('Pas enregistré (' + ((r && r.erreur) || 'erreur') + ').', 'alerte'); return false; }
  if (cle === 'monstres_essai') RM.essai = valeur; else RM.publie = valeur; rmPoserQuandLibre(); rmVerifierAdmin().then(() => { if (modaleOuverte === 'bestiaire-admin') rmRendre(); }); return true;
}

/* ---------- la fenetre ---------- */
function rmTypes() { /* les monstres des vagues 1 a 50, par palier (les boss en dernier) */
  const P = []; for (let k = 0; k < 10 && k < PALIERS_TOUS.length; k++) { const L = []; for (let n = k * VAGUES_PALIER + 1; n <= (k + 1) * VAGUES_PALIER; n++) { try { compoTotale(n).forEach(([t]) => { if (MONSTRES[t] && !L.includes(t)) L.push(t); }); } catch (e) { /* rien */ } }
    const b = PALIERS_TOUS[k].boss; if (MONSTRES[b] && !L.includes(b)) L.push(b); L.sort((a, b2) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b2].boss ? 1 : 0)); P.push({ nom: PALIERS_TOUS[k].nom, base: k * VAGUES_PALIER, types: L }); }
  return P;
}
const rmFmt = (v, f) => { const x = v * RM_FORMATS[f][1]; return String(Math.round(x * 1000) / 1000).replace('.', ','); };
const rmLireNombre = (s) => { const x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : null; };
const rmVagues = (t) => { try { const V = vaguesFiche(t).filter((n) => n <= 100); return V.length ? V : [1]; } catch (e) { return [1]; } };
const rmEtat = (t) => (RM.essai[t] ? 'essai' : RM.publie[t] && Object.keys(RM.publie[t]).length ? 'publie' : '');
const rmModeVu = (t) => rmDeuxModes(t) ? RM.mode : ''; /* (l'onglet ouvert, pour un boss qui a deux modes) */
function rmFicheJoueur(t, n) { /* sa fiche des joueurs ; l'onglet Difficile la montre avec les sorts du difficile (sans sa fiche « normal ») */
  const v0 = S_.vague.num, dif = rmModeVu(t) === 'difficile';
  try { S_.vague.num = n; return rmAvec(t, RM.brouillon || {}, () => { const d = MONSTRES[t], N = d.normal; if (dif && N) d.normal = undefined; try { return ficheMonstre(t); } finally { if (dif && N) d.normal = N; } }); }
  catch (e) { return '<p class="bx-verrou">Fiche indisponible : ' + String(e.message || e).slice(0, 80) + '</p>'; } finally { S_.vague.num = v0; }
}
const rmFicheVue = (t, n) => { const vu = rmModeVu(t); return '<p class="ba-fiche-titre"><b>Sa fiche dans le bestiaire</b>' + (vu === 'difficile' ? ' · avec les sorts du mode difficile (sa vie et son coup en difficile sont à gauche)' : vu ? ' · mode normal, à la vague ' + n : ' · à la vague ' + n) + '</p>' + rmFicheJoueur(t, n); };
/* (05/12/2026, « je dois changer quel numero pour que ca change les autres ? pas tres clair », Mathieu : n'importe lequel ; la vie et le coup se tapent a la vague vue,
   et toutes ses vagues suivent dans la meme proportion : on le dit sous le champ, avec le pourcentage une fois change) */
const rmSuit = (k, n) => { const x = (RM.brouillon || {})[k], p = x != null ? Math.round((x - 1) * 100) : 0;
  return 'à la vague ' + n + ' ; ' + (p ? '<b class="ba-pct">' + (p > 0 ? '+' : '') + p + ' % à toutes ses vagues</b>' : 'tape un chiffre : toutes ses vagues suivent'); };
const rmAideVie = (t, n, k) => rmSuit(k, n) + (k === 'pvX' && rmModeVu(t) && PALIERS_TOUS.some((P) => P.boss === t) ? ' ; c’est aussi la vie du difficile des joueurs de son niveau' : '');
const rmChiffres = (t, n, R) => rmAvec(t, R, () => chiffresMonstre(t, n));
function rmRefDifficile(t, n) { /* la revanche difficile, au niveau de l'admin : la vie et les coups du boss de son niveau (facteurRejoue, autoBoss, 21-combat.js) */
  try { const L = niveau(S_.xp), nr = vagueRefBoss(L, n), ref = PALIERS_TOUS[palierDe(nr)].boss, pV = PLUS_VAGUE[n] || 1, ch = chefDe(t);
    return rmAvec(t, RM.brouillon || {}, () => ({ L, nr, ref, pv: Math.round(pvMonstre(ref, nr) * pV * (ch.pv || 1) * DUR.pv),
      coup: Math.max(1, Math.round(degMonstre(ref, nr) * pV * (ch.deg || 1) * multDegats(nr) * multHautes(nr) * (AUTO_BOSS[palierDe(nr)] || 1) * (MONSTRES[t].autoX || 1) * AUTO_DIFFICILE)) })); }
  catch (e) { return null; }
}

function rmLigne(t, c, court, vu, sansEtiquette) {
  const B = RM.brouillon || {}, [, f, aide0] = rmEtiquette(t, c.p), v = B[c.p] != null ? B[c.p] : c.v0, change = B[c.p] != null && Math.abs(B[c.p] - c.v0) > 1e-9, m = vu ? rmModeDe(t, c.p) : 'deux';
  let aide = aide0; if (c.p === 'vitesse') { try { aide = 'en jeu : ' + String(Math.round(rmAvec(t, B, () => vitesseMonstre(MONSTRES[t])) * 100) / 100).replace('.', ',') + ' (tous les monstres ont un bonus et un plancher)'; } catch (e) { /* rien */ } } /* (la fiche montre la vitesse en jeu, pas celle de base) */
  if (c.p === 'rageSeuil' && vu === 'difficile') aide += (aide ? ' ; ' : '') + 'en difficile, 5 points de plus';
  const seul = sansEtiquette ? '' : m === 'normal' ? '<i class="ba-seul normal">normal seulement</i>' : m === 'difficile' ? '<i class="ba-seul difficile">difficile seulement</i>' : '';
  return '<label class="ba-ligne' + (change ? ' change' : '') + '"><span class="ba-nom">' + court + seul + (aide ? '<small>' + aide + '</small>' : '') + '</span><span class="ba-val"><input inputmode="decimal" data-ba-champ="' + c.p + '" data-ba-f="' + f + '" value="' + rmFmt(v, f) + '"><em>' + RM_FORMATS[f][0] + '</em></span>' +
    '<span class="ba-orig">' + (change ? 'avant ' + rmFmt(c.v0, f) + ' ' + RM_FORMATS[f][0] + ' <button type="button" class="ba-reset" data-ba-reset="' + c.p + '" aria-label="Remettre">↺</button>' : c.defaut ? 'par défaut' : '') + '</span></label>';
}
const rmBloc = (b, titre, lignes, cl, nb) => { const R = RM_BLOCS[b] || [titre, 'sort', 'violet'];
  return '<section class="ba-bloc' + (b === 'carac' ? ' carac' : '') + (cl ? ' ' + cl : '') + '"><h4><span class="bx-ic ' + (R[2] || 'violet') + '">' + picto(R[1] || 'sort') + '</span>' + titre + (nb ? '<small>' + nb + '</small>' : '') + '</h4>' + lignes + '</section>'; };
function rmFormulaire(t, n) {
  const B = RM.brouillon || {}, vu = rmModeVu(t), base = rmChiffres(t, n, {}), cur = rmChiffres(t, n, B), chg = (k) => B[k] != null && Math.abs(B[k] - 1) > 1e-9, d = MONSTRES[t];
  const palier = PALIERS_TOUS.some((P) => P.boss === t), Rd = vu === 'difficile' ? rmRefDifficile(t, n) : null;
  const lecture = (nom, aide, val, u) => '<div class="ba-ligne lecture"><span class="ba-nom">' + nom + '<small>' + aide + '</small></span><span class="ba-val"><b>' + val + '</b><em>' + u + '</em></span><span class="ba-orig"></span></div>';
  const vieCoup = vu === 'difficile' ? (Rd ? lecture('Vie', 'celle de ' + (Rd.ref === t ? 'sa propre vague ' + Rd.nr : leNom(MONSTRES[Rd.ref]) + ' (vague ' + Rd.nr + ')') + ' + ' + Math.round((DUR.pv - 1) * 100) + ' %, pour un joueur de ton niveau (' + Rd.L + ')', '≈ ' + fmt(Rd.pv), 'PV') +
      lecture('Coup', 'celui de ' + (Rd.ref === t ? 'sa propre vague ' + Rd.nr : leNom(MONSTRES[Rd.ref])) + ' × ' + String(AUTO_DIFFICILE).replace('.', ','), '≈ ' + fmt(Rd.coup), 'dégâts') : '')
    : '<label class="ba-ligne' + (chg('pvX') ? ' change' : '') + '"><span class="ba-nom">Vie<small>' + rmAideVie(t, n, 'pvX') + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-vie value="' + cur.pv + '"><em>PV</em></span><span class="ba-orig">' + (chg('pvX') ? 'avant ' + fmt(base.pv) + ' <button type="button" class="ba-reset" data-ba-reset="pvX">↺</button>' : '') + '</span></label>' +
    '<label class="ba-ligne' + (chg('degX') ? ' change' : '') + '"><span class="ba-nom">Coup<small>' + rmAideVie(t, n, 'degX') + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-coup value="' + cur.coup + '"><em>dégâts</em></span><span class="ba-orig">' + (chg('degX') ? 'avant ' + fmt(base.coup) + ' <button type="button" class="ba-reset" data-ba-reset="degX">↺</button>' : '') + '</span></label>';
  /* les reglages du mode vu, ranges par bloc : les caracteristiques, puis un bloc par sort, la rage et les renforts a la fin */
  const T = rmChamps(t), pos = new Map(T.map((c, i) => [c.p, i])), rang = (p) => p.startsWith('normal.') && pos.has(p.slice(7)) ? pos.get(p.slice(7)) + 0.5 : p === 'rappelDif' && pos.has('rappel') ? pos.get('rappel') + 0.5 : pos.get(p); /* (le meme ordre dans les deux onglets : un reglage du mode normal a la place du meme reglage) */
  const C = T.filter((c) => !vu || rmModeDe(t, c.p) === 'deux' || rmModeDe(t, c.p) === vu).sort((a, b) => rang(a.p) - rang(b.p)), blocs = new Map([['carac', []]]);
  C.forEach((c) => { const b = rmBlocDe(t, c.p); if (!blocs.has(b)) blocs.set(b, []); blocs.get(b).push(c); });
  const ordre = [...blocs.keys()].filter((b) => b !== 'rage' && b !== 'renforts' && b !== 'carac').concat(['rage', 'renforts'].filter((b) => blocs.has(b)));
  const html = rmBloc('carac', 'Caractéristiques', vieCoup + blocs.get('carac').map((c) => rmLigne(t, c, rmCourt(t, c.p, 'carac', ''), vu)).join('')) +
    ordre.map((b) => { const L = blocs.get(b), titre = rmTitreBloc(t, b, L[0].p), K = L.map((c) => [c, rmCourt(t, c.p, b, titre)]); K.sort((x, y) => (/^Toutes les/.test(x[1]) ? 0 : 1) - (/^Toutes les/.test(y[1]) ? 0 : 1)); /* (« Toutes les » en tete de chaque sort) */
      const M = vu ? new Set(K.map(([c]) => rmModeDe(t, c.p))) : null, tout = M && M.size === 1 && !M.has('deux') ? [...M][0] : ''; /* (tout le sort propre a ce mode : l'etiquette une fois, dans son titre) */
      return rmBloc(b, titre, K.map(([c, court]) => rmLigne(t, c, court, vu, !!tout)).join(''), '', tout ? '<i class="ba-seul ' + tout + '">' + tout + ' seulement</i>' : ''); }).join('');
  /* les onglets, et en difficile les regles que le jeu ajoute pour tous les boss */
  const seuls = vu && C.some((c) => rmModeDe(t, c.p) !== 'deux');
  const onglets = vu ? '<div class="ba-modes"><button type="button" class="ba-mode' + (vu === 'normal' ? ' on' : '') + '" data-ba-mode="normal">Normal<small>vagues et revanche normale</small></button><button type="button" class="ba-mode dif' + (vu === 'difficile' ? ' on' : '') + '" data-ba-mode="difficile">Difficile<small>revanche difficile</small></button></div>' +
    '<p class="ba-legende">' + (seuls ? 'Sans étiquette, un réglage est le même dans les deux modes : le changer change les deux.' : 'Ses réglages sont les mêmes dans les deux modes : les changer change les deux.') + '</p>' : '';
  const regles = vu === 'difficile' ? '<div class="ba-regles"><b>En revanche difficile, le jeu ajoute (pour tous les boss) :</b><ul><li>la vie et le coup du boss du niveau du joueur, avec ' + Math.round((DUR.pv - 1) * 100) + ' % de vie en plus (ci-dessous, à ton niveau) ;</li>' +
    '<li>ses sorts à la force de la revanche normale (jusqu’à ×1,5 selon l’avance du joueur), jamais moins de 80 % de ceux du boss de son niveau, lancés ' + Math.round((DUR.sorts - 1) * 100) + ' % plus souvent ;</li>' +
    '<li>la rage 5 points plus tôt, sa troupe remise au niveau du joueur, et ' + DUR.leg + ' fois plus de chances pour sa pièce légendaire.</li></ul></div>' : '';
  return onglets + regles + '<div class="ba-blocs">' + html + '</div>';
}
function rmRendre() {
  const P = rmTypes(), tous = P.flatMap((x) => x.types); if (!RM.sel || !tous.includes(RM.sel)) RM.sel = tous[0]; const t = RM.sel, d = MONSTRES[t], V = rmVagues(t); if (!V.includes(RM.n)) RM.n = V[0]; const n = RM.n, v = '?v=' + VERSION_MODELES;
  if (!RM.brouillon || RM.brouillonDe !== t) { RM.brouillon = Object.assign({}, RM.essai[t] || RM.publie[t] || {}); RM.brouillonDe = t; }
  const nEssai = Object.keys(RM.essai).length, nPub = Object.keys(RM.publie).filter((k) => Object.keys(RM.publie[k] || {}).length).length, B = RM.brouillon, sale = JSON.stringify(B) !== JSON.stringify(RM.essai[t] || RM.publie[t] || {});
  const liste = P.map((x) => '<h3 class="bx-titre">' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '<small>vagues ' + (x.base + 1) + ' à ' + (x.base + VAGUES_PALIER) + '</small></h3><div class="bx-grille">' + x.types.map((k) => { const e = rmEtat(k);
    return '<button class="bx-case' + (MONSTRES[k].boss ? ' boss' : '') + (k === t ? ' choisie' : '') + '" data-ba-monstre="' + k + '" data-info="' + MONSTRES[k].nom + '"><img src="assets/icones/' + MONSTRES[k].icone + '.png' + v + '" alt="">' + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'; }).join('') + '</div>').join('');
  const etat = rmEtat(t), statut = etat === 'essai' ? '<span class="ba-tag essai">en essai</span>' : etat === 'publie' ? '<span class="ba-tag publie">modifié, publié</span>' : '<span class="ba-tag">d’origine</span>';
  const vagues = '<div class="ba-vagues"><span class="ba-vagues-t">' + (V.length > 1 ? 'Voir ses chiffres à la vague' : 'Ses chiffres à la vague') + '</span>' + V.slice(0, 12).map((k) => '<button class="btn mini' + (k === n ? ' kamas' : ' discret') + '" data-ba-vague="' + k + '">' + k + '</button>').join('') + (V.length > 12 ? '<small>…</small>' : '') + '</div>';
  const edit = '<div class="ba-tete"><img src="assets/icones/' + d.icone + '.png' + v + '" alt=""><div><b>' + d.nom + '</b> ' + statut + '<small>Vagues ' + V[0] + (V.length > 1 ? ' à ' + V[V.length - 1] : '') + ' · un réglage vaut pour toutes ses vagues</small></div></div>' + vagues +
    '<div class="ba-form">' + rmFormulaire(t, n) + '</div>' +
    '<div class="ba-actions"><button class="btn" data-ba-origine>Valeurs d’origine</button><button class="btn kamas" data-ba-essayer' + (sale ? '' : ' disabled') + '>Essayer dans mon mode test</button></div>' +
    (sale ? '<p class="ba-note">Pas encore enregistré : « Essayer » l’envoie dans ton mode test.</p>' : etat === 'essai' ? '<p class="ba-note">Dans ton mode test. Lance une vague en mode test pour le voir, puis « Publier pour tous » en haut.</p>' : '');
  const barre = '<div class="ba-barre"><span>' + (RM.admin ? 'Connecté en admin' : estAdmin() ? 'Ton PC : rien ne part en ligne sans connexion admin' : '') + ' · <b>' + nPub + '</b> monstre' + (nPub > 1 ? 's' : '') + ' modifié' + (nPub > 1 ? 's' : '') + ' pour tous · <b>' + nEssai + '</b> en essai</span>' +
    '<span class="ba-boutons"><button class="btn mini" data-ba-journal>Historique</button><button class="btn mini" data-ba-annuler' + (nEssai ? '' : ' disabled') + '>Annuler l’essai</button><button class="btn mini kamas" data-ba-publier' + (nEssai ? '' : ' disabled') + '>Publier pour tous (' + nEssai + ')</button></span></div>';
  const html = '<h2>Bestiaire admin<span class="bx-compte">les monstres des vagues 1 à 100 (l’île des boss garde ses propres réglages)</span><button data-fermer aria-label="Fermer">✕</button></h2>' + barre +
    '<div class="ba-corps"><div class="ba-liste">' + liste + '</div><div class="ba-edit">' + edit + '</div><div class="ba-fiche">' + rmFicheVue(t, n) + '</div></div>';
  const z = document.querySelector('#modale .carte.bestiaire-admin .ba-form input:focus'); const focus = z && (z.dataset.baChamp || (z.hasAttribute('data-ba-vie') ? 'vie' : 'coup'));
  const defile = {}; if (modaleOuverte === 'bestiaire-admin') (RM.vuDe === t ? ['.ba-liste', '.ba-edit', '.ba-fiche'] : ['.ba-liste']).forEach((k) => { const e = document.querySelector('#modale ' + k); if (e) defile[k] = e.scrollTop; }); RM.vuDe = t; /* (un champ quitte : on reste ou l'on etait dans la liste) */
  ouvrirModale('bestiaire-admin', html); Object.keys(defile).forEach((k) => { const e = document.querySelector('#modale ' + k); if (e) e.scrollTop = defile[k]; });
  if (focus) { const e = focus === 'vie' || focus === 'coup' ? document.querySelector('#modale [data-ba-' + focus + ']') : document.querySelector('#modale [data-ba-champ="' + focus + '"]'); /* (un champ de l'autre onglet n'est plus la : rien a reprendre) */ if (e) { e.focus(); const L = e.value.length; try { e.setSelectionRange(L, L); } catch (er) { /* rien */ } } }
}
function ouvrirBestiaireAdmin(t) { if (!rmPeutOuvrir()) return; if (t) { RM.sel = t; RM.brouillon = null; } rmRendre(); if (RM.admin == null && typeof ENLIGNE !== 'undefined' && ENLIGNE) rmVerifierAdmin().then(() => { if (modaleOuverte === 'bestiaire-admin') rmRendre(); }); }
function rmMajFiche() { /* une saisie : la fiche et les chiffres se recalculent sans redessiner les champs (le curseur reste ou il est) */
  const t = RM.sel, n = RM.n, F = document.querySelector('#modale .ba-fiche'); if (F) F.innerHTML = rmFicheVue(t, n);
  [['data-ba-vie', 'pvX'], ['data-ba-coup', 'degX']].forEach(([a, k]) => { const i = document.querySelector('#modale [' + a + ']'), sm = i && i.closest('.ba-ligne').querySelector('.ba-nom small'); if (sm) sm.innerHTML = rmAideVie(t, n, k); }); /* (le pourcentage, en tapant) */
  document.querySelectorAll('#modale .ba-ligne').forEach((l) => { const i = l.querySelector('input'); if (!i) return; const p = i.dataset.baChamp; if (p) { const c = rmChamps(t).find((x) => x.p === p), B = RM.brouillon || {}; l.classList.toggle('change', !!c && B[p] != null && Math.abs(B[p] - c.v0) > 1e-9); } });
  const sale = JSON.stringify(RM.brouillon || {}) !== JSON.stringify(RM.essai[t] || RM.publie[t] || {}), b = document.querySelector('#modale [data-ba-essayer]'); if (b) b.disabled = !sale;
}
document.addEventListener('input', (e) => {
  const i = e.target.closest && e.target.closest('#modale .ba-form input'); if (!i || modaleOuverte !== 'bestiaire-admin') return; const t = RM.sel, B = RM.brouillon || (RM.brouillon = {}), x = rmLireNombre(i.value); if (x == null || x < 0) return;
  if (i.hasAttribute('data-ba-vie') || i.hasAttribute('data-ba-coup')) { const k = i.hasAttribute('data-ba-vie') ? 'pvX' : 'degX', base = rmChiffres(t, RM.n, {})[k === 'pvX' ? 'pv' : 'coup']; if (!(base > 0) || !(x > 0)) return; const m = x / base; if (Math.abs(m - 1) < 1e-4) delete B[k]; else B[k] = Math.round(m * 10000) / 10000; }
  else { const p = i.dataset.baChamp, f = i.dataset.baF, c = rmChamps(t).find((y) => y.p === p); if (!c) return; const v = Math.round(x / RM_FORMATS[f][1] * 100000) / 100000; if (Math.abs(v - c.v0) < 1e-9) delete B[p]; else B[p] = v; }
  rmMajFiche();
});
document.addEventListener('change', (e) => { if (e.target.closest && e.target.closest('#modale .ba-form input') && modaleOuverte === 'bestiaire-admin') rmRendre(); }); /* (en quittant un champ : tout se redessine, les « avant » compris) */
document.addEventListener('click', async (e) => {
  if (modaleOuverte !== 'bestiaire-admin') { const o = e.target.closest && e.target.closest('[data-ba-ouvrir]'); if (o) { e.preventDefault(); ouvrirBestiaireAdmin(o.dataset.baOuvrir || ouvrirBestiaire.sel); } return; }
  const b = e.target.closest('[data-ba-monstre],[data-ba-mode],[data-ba-vague],[data-ba-reset],[data-ba-origine],[data-ba-essayer],[data-ba-publier],[data-ba-annuler],[data-ba-journal],[data-ba-version],[data-ba-retour]'); if (!b) return; e.preventDefault();
  const t = RM.sel, B = RM.brouillon || {};
  if (b.dataset.baMonstre) { RM.sel = b.dataset.baMonstre; RM.brouillon = null; RM.n = null; rmRendre(); return; }
  if (b.dataset.baMode) { RM.mode = b.dataset.baMode === 'difficile' ? 'difficile' : 'normal'; rmRendre(); const E = document.querySelector('#modale .ba-edit'); if (E) E.scrollTop = 0; return; }
  if (b.dataset.baVague) { RM.n = +b.dataset.baVague; rmRendre(); return; }
  if (b.dataset.baReset) { delete B[b.dataset.baReset]; rmRendre(); return; }
  if (b.hasAttribute('data-ba-origine')) { RM.brouillon = {}; rmRendre(); return; }
  if (b.hasAttribute('data-ba-essayer')) { b.disabled = true; const E = Object.assign({}, RM.essai); E[t] = Object.assign({}, B); if (await rmEcrire('monstres_essai', E, 'essai : ' + MONSTRES[t].nom)) toast('« ' + MONSTRES[t].nom + ' » est dans ton mode test : lance une vague en mode test pour essayer.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-annuler')) { if (!confirm('Annuler l’essai ? Ton mode test reprend les réglages publiés.')) return; if (await rmEcrire('monstres_essai', {}, 'essai annulé')) toast('Essai annulé.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-publier')) { const noms = Object.keys(RM.essai).map((k) => MONSTRES[k] ? MONSTRES[k].nom : k);
    if (!confirm('Publier pour tous les joueurs les réglages de : ' + noms.join(', ') + ' ?\n\nIls les auront à leur prochain combat (5 min au plus).')) return;
    const Pu = Object.assign({}, RM.publie); Object.keys(RM.essai).forEach((k) => { const R = RM.essai[k] || {}; if (Object.keys(R).length) Pu[k] = R; else delete Pu[k]; });
    if (await rmEcrire('monstres_publie', Pu, 'publié : ' + noms.join(', ')) && await rmEcrire('monstres_essai', {}, 'essai vidé après publication')) toast('Publié pour tous : ' + noms.join(', ') + '.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-journal')) { if (!RM.admin) await rmVerifierAdmin(); const J = RM.journal || [];
    ouvrirModale('bestiaire-admin', '<h2>Historique des réglages<button data-fermer aria-label="Fermer">✕</button></h2><p class="hdv-aide">Chaque enregistrement. « Charger dans l’essai » remet une version dans ton mode test : tu essaies, puis tu publies.</p><div class="ba-journal">' +
      (J.length ? J.map((j) => '<div class="ba-jl"><span><b>' + (j.cle === 'monstres_publie' ? 'Publié' : 'Essai') + '</b> · ' + new Date(j.maj).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + (j.qui || '?') + ' · ' + j.monstres + ' monstre' + (j.monstres > 1 ? 's' : '') + '<small>' + (j.note || '') + '</small></span><button class="btn mini" data-ba-version="' + j.id + '">Charger dans l’essai</button></div>').join('') : '<p class="bx-verrou">Rien pour l’instant' + (RM.admin ? '' : ' (connexion admin nécessaire)') + '.</p>') +
      '</div><div class="vg-pied"><button class="btn discret" data-ba-retour>Retour</button></div>'); return; }
  if (b.hasAttribute('data-ba-retour')) { rmRendre(); return; }
  if (b.dataset.baVersion) { const r = await rmAppelAdmin('ferme_admin_reglages_version', { p_id: +b.dataset.baVersion }); if (!r || !r.ok) { toast('Version introuvable.', 'alerte'); return; }
    const E = {}; const pub = RM.publie, val = r.valeur || {}; new Set(Object.keys(pub).concat(Object.keys(val))).forEach((k) => { E[k] = val[k] || {}; }); /* (l'essai remet chaque monstre comme dans cette version, y compris ceux qui y etaient d'origine) */
    if (await rmEcrire('monstres_essai', E, 'version ' + b.dataset.baVersion + ' chargée')) toast('Version chargée dans ton mode test : essaie-la, puis publie.', 'or'); RM.brouillon = null; rmRendre(); }
});
/* le bouton dans le bestiaire des joueurs, pour les admins */
{ const ob = typeof ouvrirBestiaire === 'function' ? ouvrirBestiaire : null; if (ob) ouvrirBestiaire = function () { const r = ob.apply(this, arguments); try { if (rmPeutOuvrir() && modaleOuverte === 'bestiaire') { const h = document.querySelector('#modale .hdv-tete'); if (h && !h.querySelector('[data-ba-ouvrir]')) h.insertAdjacentHTML('beforeend', '<button class="btn kamas" data-ba-ouvrir="">Bestiaire admin</button>'); } } catch (e) { /* rien */ } return r; }; }
{ const om = ouvrirModale; ouvrirModale = function (nom) { const r = om.apply(this, arguments); $('carte').classList.toggle('bestiaire-admin', nom === 'bestiaire-admin'); return r; }; } /* (la grande fenetre du bestiaire admin) */
/* LE LIEN DIRECT (05/12/2026, « communique-moi le lien », Mathieu) : https://ferme-incarnam.vercel.app/?admin=bestiaire ouvre le bestiaire admin des que la partie
   est lancee (apres « Jouer » sur l'accueil), pour un admin du site connecte avec Discord, ou sur le PC de Mathieu */
if (/[?&]admin=bestiaire/.test(location.search)) { let essais = 0; const t = setInterval(() => { essais++; if (essais > 600) { clearInterval(t); return; }
  if (typeof S_ === 'undefined' || !S_ || !S_.perso || (typeof enAccueil !== 'undefined' && enAccueil) || (typeof combat !== 'undefined' && combat) || modaleOuverte) return;
  if (RM.admin == null && typeof ENLIGNE !== 'undefined' && ENLIGNE) { if (!t.verif) { t.verif = true; rmVerifierAdmin(); } return; }
  clearInterval(t); if (rmPeutOuvrir()) ouvrirBestiaireAdmin(); else toast('Le bestiaire admin est réservé aux admins du site : connecte-toi avec ton compte Discord.', 'alerte'); }, 1000); }
