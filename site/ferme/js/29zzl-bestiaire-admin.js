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

const RM = { publie: {}, essai: {}, lu: 0, admin: null, journal: [], brouillon: null, sel: null, n: null, t: 0 };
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
  rageSeuil: ['Rage : sous', 'pct', 'part de sa vie ; 0 = jamais de rage'], rageCoups: ['Rage : coups plus rapides', 'x'], rageSorts: ['Rage : sorts plus souvent', 'x'],
  renfortsN: ['Renforts : monstres par appel', 'n'], troupeMax: ['Renforts : troupe debout au plus', 'n'], renfortsPremier: ['Renforts : premier appel après', 's'], troupeProtege: ['Renforts : chaque monstre près de lui retire', 'pct', 'de tes dégâts au boss (60 % au plus)'],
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
  d.boss && d.renforts && ['rappel', RAPPEL_TROUPE], d.boss && d.renforts && ['renfortsN', 2], d.boss && d.renforts && ['troupeMax', TROUPE_MAX], d.boss && d.renforts && ['renfortsPremier', 12], d.boss && d.renforts && ['troupeProtege', PROTEGE_TROUPE]].filter(Boolean);

/* ---------- lire et poser les reglages ---------- */
const rmOrigine = (t, p) => { const O = RM_ORIG[t] || {}, d = MONSTRES[t], k = p.split('.'); if (k.length === 1) return p in O ? O[p].v : d[p]; const o = ('@' + k[0]) in O ? O['@' + k[0]].v : d[k[0]]; return o && typeof o === 'object' ? o[k[1]] : undefined; };
function rmChamps(t) { /* les reglages modifiables d'un monstre, dans leur ordre, avec leur valeur d'origine */
  const d = MONSTRES[t]; if (!d) return []; const L = [], vu = new Set(), voir = (p, v0) => { if (vu.has(p) || typeof v0 !== 'number' || !isFinite(v0)) return; vu.add(p); L.push({ p, v0 }); };
  const O = RM_ORIG[t] || {}, base = {}; Object.keys(d).forEach((k) => { base[k] = (('@' + k) in O) ? O['@' + k].v : (k in O ? O[k].v : d[k]); }); Object.keys(O).forEach((k) => { if (k[0] !== '@' && !(k in base)) base[k] = O[k].v; });
  Object.keys(base).forEach((k) => { const v = base[k]; if (RM_CACHES.has(k) || k === 'pv' || k === 'deg') return;
    if (typeof v === 'number') voir(k, v); else if (v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach((s) => { if (typeof v[s] === 'number') voir(k + '.' + s, v[s]); }); });
  RM_FACULTATIFS(base).forEach(([p, def]) => { if (!vu.has(p)) { vu.add(p); L.push({ p, v0: def, defaut: true }); } });
  const fin = (c) => /^(rage|renforts|troupe|rappel)/.test(c.p) ? 1 : 0; L.sort((a, b) => fin(a) - fin(b)); /* (la rage et les renforts en dernier, ensemble) */
  return L;
}
function rmEtiquette(t, p) { /* le nom d'un reglage, en clair */
  const d = MONSTRES[t], k = p.split('.'), dif = d.normal && k.length === 1 && d.normal[k[0]] !== undefined ? ' (difficile)' : '';
  if (RM_CHAMPS[p]) { const c = RM_CHAMPS[p]; let nom = c[0]; if (p === 'seisme' || p.startsWith('seisme')) nom = nom.replace('Séisme', d.seismeNom || 'Séisme'); return [nom + dif, c[1], c[2] || '']; }
  if (k.length === 2) { const g = d[k[0]] || {}, G = k[0] === 'normal' ? 'Mode normal' : (g.nom || RM_GROUPES[k[0]] || k[0]), s = (k[0] === 'pluieGlands' && k[1] === 'lance') ? ['temps du lancer', 's'] : (k[0] === 'pluieGlands' && k[1] === 'pousse') ? ['un gland germe en', 's'] : (k[0] === 'enracine' && k[1] === 'pousse') ? ['un nœud repousse en', 's'] : RM_SOUS[k[1]] || [k[1], 'n'];
    return [G + ' : ' + s[0] + (k[0] === 'normal' ? ' (vagues et revanche normale)' : ''), s[1], '']; }
  return [p + dif, 'n', 'réglage avancé'];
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
    if (!d[k[0]] || typeof d[k[0]] !== 'object') return; if (!(('@' + k[0]) in O)) { O['@' + k[0]] = { v: d[k[0]], had: true }; d[k[0]] = Object.assign({}, d[k[0]]); } d[k[0]][k[1]] = v; });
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
function rmFicheJoueur(t, n) { const v0 = S_.vague.num; try { S_.vague.num = n; return rmAvec(t, RM.brouillon || {}, () => ficheMonstre(t)); } catch (e) { return '<p class="bx-verrou">Fiche indisponible : ' + String(e.message || e).slice(0, 80) + '</p>'; } finally { S_.vague.num = v0; } }
const rmChiffres = (t, n, R) => rmAvec(t, R, () => chiffresMonstre(t, n));

function rmLigne(t, c) {
  const B = RM.brouillon || {}, [nom, f, aide0] = rmEtiquette(t, c.p), v = B[c.p] != null ? B[c.p] : c.v0, change = B[c.p] != null && Math.abs(B[c.p] - c.v0) > 1e-9;
  let aide = aide0; if (c.p === 'vitesse') { try { aide = 'en jeu : ' + String(Math.round(rmAvec(t, B, () => vitesseMonstre(MONSTRES[t])) * 100) / 100).replace('.', ',') + ' (tous les monstres ont un bonus et un plancher)'; } catch (e) { /* rien */ } } /* (la fiche montre la vitesse en jeu, pas celle de base) */
  return '<label class="ba-ligne' + (change ? ' change' : '') + '"><span class="ba-nom">' + nom + (aide ? '<small>' + aide + '</small>' : '') + '</span><span class="ba-val"><input inputmode="decimal" data-ba-champ="' + c.p + '" data-ba-f="' + f + '" value="' + rmFmt(v, f) + '"><em>' + RM_FORMATS[f][0] + '</em></span>' +
    '<span class="ba-orig">' + (change ? 'avant ' + rmFmt(c.v0, f) + ' ' + RM_FORMATS[f][0] + ' <button type="button" class="ba-reset" data-ba-reset="' + c.p + '" aria-label="Remettre">↺</button>' : c.defaut ? 'par défaut' : '') + '</span></label>';
}
function rmFormulaire(t, n) {
  const B = RM.brouillon || {}, base = rmChiffres(t, n, {}), cur = rmChiffres(t, n, B), chg = (k) => B[k] != null && Math.abs(B[k] - 1) > 1e-9;
  const vieCoup = '<label class="ba-ligne' + (chg('pvX') ? ' change' : '') + '"><span class="ba-nom">Vie<small>à la vague ' + n + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-vie value="' + cur.pv + '"><em>PV</em></span><span class="ba-orig">' + (chg('pvX') ? 'avant ' + fmt(base.pv) + ' <button type="button" class="ba-reset" data-ba-reset="pvX">↺</button>' : '') + '</span></label>' +
    '<label class="ba-ligne' + (chg('degX') ? ' change' : '') + '"><span class="ba-nom">Coup<small>à la vague ' + n + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-coup value="' + cur.coup + '"><em>dégâts</em></span><span class="ba-orig">' + (chg('degX') ? 'avant ' + fmt(base.coup) + ' <button type="button" class="ba-reset" data-ba-reset="degX">↺</button>' : '') + '</span></label>';
  return '<div class="ba-groupe"><h4>Vie et coup</h4>' + vieCoup + '</div><div class="ba-groupe"><h4>Ses réglages</h4>' + rmChamps(t).map((c) => rmLigne(t, c)).join('') + '</div>';
}
function rmRendre() {
  const P = rmTypes(), tous = P.flatMap((x) => x.types); if (!RM.sel || !tous.includes(RM.sel)) RM.sel = tous[0]; const t = RM.sel, d = MONSTRES[t], V = rmVagues(t); if (!V.includes(RM.n)) RM.n = V[0]; const n = RM.n, v = '?v=' + VERSION_MODELES;
  if (!RM.brouillon || RM.brouillonDe !== t) { RM.brouillon = Object.assign({}, RM.essai[t] || RM.publie[t] || {}); RM.brouillonDe = t; }
  const nEssai = Object.keys(RM.essai).length, nPub = Object.keys(RM.publie).filter((k) => Object.keys(RM.publie[k] || {}).length).length, B = RM.brouillon, sale = JSON.stringify(B) !== JSON.stringify(RM.essai[t] || RM.publie[t] || {});
  const liste = P.map((x) => '<h3 class="bx-titre">' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '<small>vagues ' + (x.base + 1) + ' à ' + (x.base + VAGUES_PALIER) + '</small></h3><div class="bx-grille">' + x.types.map((k) => { const e = rmEtat(k);
    return '<button class="bx-case' + (MONSTRES[k].boss ? ' boss' : '') + (k === t ? ' choisie' : '') + '" data-ba-monstre="' + k + '" data-info="' + MONSTRES[k].nom + '"><img src="assets/icones/' + MONSTRES[k].icone + '.png' + v + '" alt="">' + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'; }).join('') + '</div>').join('');
  const etat = rmEtat(t), statut = etat === 'essai' ? '<span class="ba-tag essai">en essai</span>' : etat === 'publie' ? '<span class="ba-tag publie">modifié, publié</span>' : '<span class="ba-tag">d’origine</span>';
  const vagues = '<div class="ba-vagues">' + V.slice(0, 12).map((k) => '<button class="btn mini' + (k === n ? ' kamas' : ' discret') + '" data-ba-vague="' + k + '">' + k + '</button>').join('') + (V.length > 12 ? '<small>…</small>' : '') + '</div>';
  const edit = '<div class="ba-tete"><img src="assets/icones/' + d.icone + '.png' + v + '" alt=""><div><b>' + d.nom + '</b> ' + statut + '<small>Vagues ' + V[0] + (V.length > 1 ? ' à ' + V[V.length - 1] : '') + ' · les chiffres de la fiche sont ceux de la vague choisie</small></div></div>' + vagues +
    '<div class="ba-form">' + rmFormulaire(t, n) + '</div>' +
    '<div class="ba-actions"><button class="btn" data-ba-origine>Valeurs d’origine</button><button class="btn kamas" data-ba-essayer' + (sale ? '' : ' disabled') + '>Essayer dans mon mode test</button></div>' +
    (sale ? '<p class="ba-note">Pas encore enregistré : « Essayer » l’envoie dans ton mode test.</p>' : etat === 'essai' ? '<p class="ba-note">Dans ton mode test. Lance une vague en mode test pour le voir, puis « Publier pour tous » en haut.</p>' : '');
  const barre = '<div class="ba-barre"><span>' + (RM.admin ? 'Connecté en admin' : estAdmin() ? 'Ton PC : rien ne part en ligne sans connexion admin' : '') + ' · <b>' + nPub + '</b> monstre' + (nPub > 1 ? 's' : '') + ' modifié' + (nPub > 1 ? 's' : '') + ' pour tous · <b>' + nEssai + '</b> en essai</span>' +
    '<span class="ba-boutons"><button class="btn mini" data-ba-journal>Historique</button><button class="btn mini" data-ba-annuler' + (nEssai ? '' : ' disabled') + '>Annuler l’essai</button><button class="btn mini kamas" data-ba-publier' + (nEssai ? '' : ' disabled') + '>Publier pour tous (' + nEssai + ')</button></span></div>';
  const html = '<h2>Bestiaire admin<span class="bx-compte">les monstres des vagues 1 à 100 (l’île des boss garde ses propres réglages)</span><button data-fermer aria-label="Fermer">✕</button></h2>' + barre +
    '<div class="ba-corps"><div class="ba-liste">' + liste + '</div><div class="ba-edit">' + edit + '</div><div class="ba-fiche">' + rmFicheJoueur(t, n) + '</div></div>';
  const z = document.querySelector('#modale .carte.bestiaire-admin .ba-form input:focus'); const focus = z && (z.dataset.baChamp || (z.hasAttribute('data-ba-vie') ? 'vie' : 'coup'));
  ouvrirModale('bestiaire-admin', html);
  if (focus) { const e = document.querySelector('#modale [data-ba-champ="' + focus + '"]') || document.querySelector('#modale [data-ba-' + focus + ']'); if (e) { e.focus(); const L = e.value.length; try { e.setSelectionRange(L, L); } catch (er) { /* rien */ } } }
}
function ouvrirBestiaireAdmin(t) { if (!rmPeutOuvrir()) return; if (t) { RM.sel = t; RM.brouillon = null; } rmRendre(); if (RM.admin == null && typeof ENLIGNE !== 'undefined' && ENLIGNE) rmVerifierAdmin().then(() => { if (modaleOuverte === 'bestiaire-admin') rmRendre(); }); }
function rmMajFiche() { /* une saisie : la fiche et les chiffres se recalculent sans redessiner les champs (le curseur reste ou il est) */
  const t = RM.sel, n = RM.n, F = document.querySelector('#modale .ba-fiche'); if (F) F.innerHTML = rmFicheJoueur(t, n);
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
  const b = e.target.closest('[data-ba-monstre],[data-ba-vague],[data-ba-reset],[data-ba-origine],[data-ba-essayer],[data-ba-publier],[data-ba-annuler],[data-ba-journal],[data-ba-version],[data-ba-retour]'); if (!b) return; e.preventDefault();
  const t = RM.sel, B = RM.brouillon || {};
  if (b.dataset.baMonstre) { RM.sel = b.dataset.baMonstre; RM.brouillon = null; RM.n = null; rmRendre(); return; }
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
