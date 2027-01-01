'use strict';
/* LES SUCCES (22/12/2026, Mathieu par Discord : « des succes plus ou moins simples, plus ou moins longs », des decos a gagner, des kamas, un peu d'XP, des gros lots
   « si t'as debloque plusieurs succes d'une liste », « un titre visible en dessous de ton personnage », puis « vas-y fais tout ca ») ; propositions dans SUCCES.md.
   SUR SON SEUL COMPTE pour l'instant (sucIci).
   - la liste : 29zzzk-succes-liste.js ; ici, la mesure de chacun (SUC_MES : [ou j'en suis, le but]), regardee toutes les 2 s ;
   - par perso : S_.succ = { f: { numero: fait le (s) }, p: { numero: gains pris }, g: { 'liste:palier': pris }, s: { nos propres compteurs }, titre } ;
   - ce que le jeu comptait deja (S_.stats, la vague, le bestiaire...) compte donc tout de suite ; le reste part de zero (noteSucces) ;
   - les gains se prennent dans la fenetre (Reclamer) : une avalanche de succes d'un coup ne fait pas monter plusieurs niveaux sans qu'on l'ait voulu. */
const sucIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
const sucGagne = () => sucIci() && !(typeof MODE_TEST !== 'undefined' && MODE_TEST);
const succ = () => { const s = (S_.succ = S_.succ || {}); ['f', 'p', 'g', 's'].forEach((k) => { s[k] = s[k] || {}; }); return s; };
const SUC_PAR = {}; SUCCES_LISTES.forEach((C, i) => C.L.forEach(([n, nom, quoi, deco, dehors]) => { SUC_PAR[n] = { n, nom, quoi, deco, dehors: !!dehors, liste: i }; }));
const SUC_NB = Object.keys(SUC_PAR).length;
/* un de nos compteurs : noteSucces('courses') +1 ; noteSucces('cocktails', 2) retient la chose no 2 ; appele aussi depuis le Casino, la peche, l'atelier... */
function noteSucces(cle, chose) { try { if (!sucGagne()) return; const s = succ().s; if (chose === undefined) s[cle] = (typeof s[cle] === 'number' ? s[cle] : 0) + 1; else { if (!s[cle] || typeof s[cle] !== 'object') s[cle] = {}; s[cle][chose] = 1; } } catch (e) { /* rien */ } }
const sN = (k) => { const v = succ().s[k]; return typeof v === 'number' ? v : v ? Object.keys(v).length : 0; }, stS = (k) => (S_.stats && S_.stats[k]) || 0;

/* ---------- la mesure de chacun ---------- */
const piecesPortees = () => Object.values(S_.equip || {}).filter((k) => k && obj(k)), piecesToutes = () => piecesPortees().concat(Object.keys(S_.sac || {}).filter((k) => S_.sac[k] > 0 && obj(k)));
let SUC_BETES = null; const betesDuJeu = () => { if (!SUC_BETES) { const T0 = new Set(); for (let n = 1; n <= VAGUES_MAX; n++) { try { compoTotale(n).forEach(([t]) => T0.add(t)); } catch (e) { /* rien */ } } SUC_BETES = [...T0]; } return SUC_BETES; };
const classes50 = () => { const C = {}; const voir = (p) => { if (p && p.perso && niveau(p.xp || 0) >= 50) C[p.perso.classe] = 1; }; voir(S_); Object.values(S_.parties || {}).forEach(voir); return Object.keys(C).length; };
const jetEntier = (k) => Math.round(qualiteJet(k) * 100) + Math.round(cristauxDe(k).p || 0);
const culturesDuJeu = () => CULTURES.filter((c) => c.niv <= 110 && !c.retire);
const rangsTours = () => { let m = 0; try { const f = (o) => { if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (k === 'deg' && typeof v === 'number') m = Math.max(m, v); else f(v); }); }; f((S_.at2 || {}).r || {}); Object.entries((S_.at2 || {}).r || {}).forEach(([k, v]) => { if (/deg/.test(k) && typeof v === 'number') m = Math.max(m, v); }); } catch (e) { /* rien */ } return m; };
const SUC_MES = {
  1: () => [stS('vagues'), 1], 2: () => [stS('recoltes'), 100], 3: () => [stS('laines'), 50], 4: () => [stS('tofusChasses'), 25], 5: () => [stS('repas'), 50], 6: () => [panoMaxPorte(), 6],
  7: () => [['casinoVisites', 'areneVisites', 'ileBossVisites'].filter((k) => stS(k) > 0).length, 3], 8: () => [stS('ventes'), 100],
  20: () => [stS('recoltes'), 5000], 21: () => { const L = culturesDuJeu(); return [L.filter((c) => stS('recolte_' + c.id) >= 50).length, L.length]; }, 22: () => [stS('monstres'), 10000], 23: () => [stS('monstres'), 30000],
  24: () => [stS('tofusChasses'), 1500], 25: () => [stS('voleurs'), 1000], 26: () => [stS('laines'), 7500], 27: () => [stS('naissances'), 50], 28: () => [stS('pots'), 1000], 29: () => [Object.keys(S_.terrains || {}).length, TERRAINS.length],
  30: () => [stS('casinoGains'), 10000000], 31: () => { const L = betesDuJeu(); return [L.filter((t) => S_.bestiaire && S_.bestiaire[t] && S_.bestiaire[t].vus > 0).length, L.length]; }, 32: () => [sN('defis'), 30],
  33: () => [Math.max(stS('legendaires'), piecesToutes().some((k) => obj(k).leg) ? 1 : 0), 1], 34: () => { const L = legsDeClasse(), v = succ().s.leg || {}; return [L.filter((id) => v[id]).length, L.length]; }, 35: () => [stS('fusionsPieces'), 1],
  36: () => { const C = {}; piecesPortees().forEach((k) => { const o = obj(k); if (o.rare && o.pano != null) C[o.pano] = (C[o.pano] || 0) + 1; }); return [Math.max(0, ...Object.values(C)), 6]; }, 37: () => [stS('eveils'), 1],
  38: () => [Math.max(0, ...piecesToutes().map(jetEntier)), 200], 39: () => [piecesPortees().filter((k) => qualiteJet(k) >= 0.999).length, 6], 40: () => [stS('tofusDores'), 1], 41: () => [classes50(), 3],
  50: () => [sN('dur'), PALIERS_TOUS.length], 51: () => [etatArene().record || 0, 40], 54: () => [(etatCasino().banni || 0) > 0 ? 1 : 0, 1], 55: () => [stS('foudroyes'), 1], 56: () => [stS('caresses'), 100], 58: () => [stS('patronBattu'), 1],
  59: () => [passActif() && ogr().n < 10 ? 1 : 0, 1], 61: () => [sN('jeux'), 3], 62: () => [sN('courses'), 5], 64: () => [sN('cocktails'), 4], 65: () => [stS('arenes'), 20], 66: () => [etatArene().record || 0, 20], 67: () => [(S_.areneNoel && S_.areneNoel.parties) || 0, 1],
  68: () => [stS('ileBossEssais'), 100], 70: () => [(S_.donjons && S_.donjons.wabbits && S_.donjons.wabbits.fois) || 0, 1],
  72: () => [pecheS().total || 0, 1], 73: () => [pecheS().total || 0, 100], 74: () => [pecheS().total || 0, 500], 75: () => [Object.keys(pecheS().vues || {}).filter((k) => k !== 'chaton-dore').length, 9], 76: () => [(pecheS().vues || {})['chaton-dore'] ? 1 : 0, 1],
  77: () => [(pecheS().cannes || []).length, 5], 78: () => [(pecheS().aquarium || {}).niv || 0, 3], 79: () => [sN('rates'), 10], 80: () => [niv('atelier') ? 1 : 0, 1], 81: () => [sN('fabs'), 200], 82: () => { const L = recettesS(), v = succ().s.recettes || {}; return [L.filter((id) => v[id]).length, L.length]; },
  83: () => [stS('runes'), 50], 84: () => [stS('concasses'), 300], 85: () => [rangsTours(), 10], 86: () => [sN('ballons'), 3], 87: () => [sN('carapaces'), 20], 88: () => [new Set((S_.gelees || []).map((g) => g.c).filter((c) => c !== 'royale')).size, 4],
  89: () => [stS('royales'), 1], 90: () => [S_.armureGardien || 0, NIV_ARMURE_MAX], 92: () => [stS('recolte_noctiflore'), 500],
  93: () => [stS('vagues'), 100], 94: () => [stS('vagues'), 500], 95: () => [sN('serieMax'), 50], 96: () => [stS('defaites'), 1], 97: () => [stS('defaites'), 25], 98: () => [stS('defaites'), 100], 99: () => [stS('revanches'), 25], 100: () => [stS('revanchesDures'), 50],
  101: () => [Object.entries(S_.defaitesVague || {}).some(([k, v]) => v >= 5 && /^\d+$/.test(k) && S_.vague.num > +k) ? 1 : 0, 1], 102: () => [stS('fuites'), 10], 110: () => [sN('vite'), 3] };
for (let i = 0; i < 11; i++) SUC_MES[9 + i] = () => [S_.vague.num > (i + 1) * VAGUES_PALIER ? 1 : 0, 1];
/* les exploits : notes sur le moment (noteSucces('x44')) */
[42, 43, 44, 45, 46, 47, 48, 49, 52, 53, 57, 60, 63, 69, 71, 91, 103, 104, 105, 106, 107, 108, 109, 111, 112, 113].forEach((n) => { SUC_MES[n] = () => [sN('x' + n), 1]; });
const pecheS = () => S_.peche || {}, recettesS = () => RECETTES_ATELIER.concat(typeof RECETTES_DEV_ATELIER !== 'undefined' ? RECETTES_DEV_ATELIER : []).filter((r) => !r.dev).map((r) => r.id);
const legsDeClasse = () => [...new Set(LEGENDAIRES.filter((L) => !L.secret).map((L) => idLeg(L)).filter((id) => OBJETS[id]))];
const mesureSucces = (n) => { try { const [a, b] = SUC_MES[n](); return [Math.max(0, Math.min(a || 0, b)), b]; } catch (e) { return [0, 1]; } };

/* ---------- regarder, feter ---------- */
let sucPret = 0;
function regarderSucces() {
  if (!sucGagne() || enAccueil) return; const s = succ();
  const J = S_.jour; if (J && J.coffre && J.date && s.s.defisJ !== J.date) { s.s.defisJ = J.date; s.s.defis = (s.s.defis || 0) + 1; }
  piecesToutes().forEach((k) => { if (obj(k).leg) { (s.s.leg = s.s.leg || {})[baseObjet(k)] = 1; } });
  const N = []; for (let n = 1; n <= SUC_NB; n++) { if (s.f[n]) continue; const [a, b] = mesureSucces(n); if (b > 0 && a >= b) { s.f[n] = Math.round(secReel()); N.push(n); } }
  if (!N.length) return; sauver(); majPastilleSucces();
  if (N.length > 3) { toast('🏆 ' + N.length + ' succès débloqués avec ce que tu avais déjà fait ! Ouvre-les dans ta fiche (Perso), onglet Succès.', 'or'); son('niveau'); return; }
  N.forEach((n) => { toast('🏆 Succès : ' + SUC_PAR[n].nom + ' ! Tes gains t\'attendent dans Perso, onglet Succès.', 'or'); }); son('quete'); if (!combat) confettis(40);
}
setInterval(() => { try { regarderSucces(); } catch (e) { /* rien */ } }, 2000);
const aPrendre = () => { const s = succ(); return Object.keys(s.f).filter((n) => SUC_PAR[n] && !s.p[n]).map(Number); };
const faitsListe = (i) => { const s = succ(); return SUCCES_LISTES[i].L.filter(([n]) => s.f[n]).length; };
const lotsAPrendre = () => { const s = succ(), L = []; SUCCES_LISTES.forEach((C, i) => C.lots.forEach(([q]) => { if (faitsListe(i) >= q && !s.g[i + ':' + q]) L.push([i, q]); })); return L; };
function majPastilleSucces() { try { if (!sucIci()) return; const b = document.querySelector('#b-perso .tuile'); if (!b) return; let p = b.querySelector('.suc-pt'); const n = aPrendre().length + lotsAPrendre().length; if (!n) { if (p) p.remove(); return; } if (!p) { p = document.createElement('i'); p.className = 'suc-pt'; b.appendChild(p); } p.textContent = '🏆'; } catch (e) { /* rien */ } }

/* ---------- les gains ---------- */
const xpDeNiveau = (pct) => { const l = niveau(S_.xp); return Math.max(1, Math.round((seuil(l + 1) - seuil(l)) * pct / 100)); };
function prendreSucces(n, muet) {
  const s = succ(), I = SUC_PAR[n]; if (!sucGagne() || !I || !s.f[n] || s.p[n]) return false; const C = SUCCES_LISTES[I.liste]; s.p[n] = 1;
  S_.kamas += C.kamas; gagnerXp(xpDeNiveau(C.xp), true); (S_.decosSuc = S_.decosSuc || {})['d' + n] = ((S_.decosSuc || {})['d' + n] || 0) + 1;
  if (!muet) { son('kamas'); toast('+' + fmt(C.kamas) + ' kamas, de l\'XP et une déco : ' + I.deco + '.', 'or'); } return true;
}
/* les gros lots, d'apres leur texte dans la liste */
function donnerLot(i, q) {
  const s = succ(), cle = i + ':' + q, L = SUCCES_LISTES[i].lots.find((x) => x[0] === q); if (!sucGagne() || !L || s.g[cle] || faitsListe(i) < q) return false; const t = L[1], n = parseInt(t, 10) || 1, R = runes(); s.g[cle] = 1;
  if (/rune/.test(t) && /parfaite/.test(t)) R.parfaite = (R.parfaite || 0) + n; else if (/crista/.test(t)) R.cristal = (R.cristal || 0) + n; else if (/jeton/.test(t)) S_.jetonsLeg = (S_.jetonsLeg || 0) + n;
  else if (/coffre/.test(t)) rangerCoffre('calendrier', { rang: /légendaire/.test(t) ? 'legendaire' : 'precieux' }, true); else if (/^Apparat/.test(t)) (S_.lotsSuc = S_.lotsSuc || {})['a' + i] = 1; else (S_.lotsSuc = S_.lotsSuc || {})['l' + i] = 1;
  son('niveau'); confettis(80); toast('🎁 ' + SUCCES_LISTES[i].nom + ', ' + q + ' succès : ' + t + ' !', 'or'); return true;
}

/* ---------- les exploits d'une vague ---------- */
{ const arS = appliquerRepas; appliquerRepas = function () { const r = arS.apply(this, arguments); try { if (combat && r && r.length) combat.sucRepas = 1; } catch (e) { /* rien */ } return r; }; }
{ const lvS = lancerVague; lancerVague = function () { const c0 = combat, r = lvS.apply(this, arguments), c = combat; try { if (c && c !== c0 && c.genre === 'vague') { c.sucNu = !piecesPortees().length; c.sucGr = pvMaxBat('grange') ? pvBat('grange') / pvMaxBat('grange') : 1; c.sucPv = c.pv / c.pvMax; c.sucP0 = piecesPortees().length; c.sucPots = !!(c.regen || c.citron || c.agi || c.boostDeg); if (c.bouclierBat) noteSucces('carapaces'); } } catch (e) { /* rien */ } return r; }; }
{ const dS = commencerDeroute; commencerDeroute = function () { const c = combat, neuf = c && !c.fin && c.deroute == null; if (neuf && c.genre === 'vague') { const reste = (c.file || []).length + c.monstres.filter((o) => o.etat !== 'mort' && !o.d.totem).length + (c.phases || []).reduce((a, p) => a + p.f.length, 0); if (reste === 1) noteSucces('x57'); } return dS.apply(this, arguments); }; }
{ const fvS = finVague; finVague = function (gagne, fuite) {
    const c = combat; if (gagne && !fuite && c && !c.fin && c.genre === 'vague' && !c.raid && !c.dev) try {
      const n = c.n, boss = n % VAGUES_PALIER === 0, st = c.st || {}, part = c.pv / c.pvMax, t = c.duree || 0, bats = Object.values(c.bats || {}).reduce((a, b) => a + b, 0), g = pvMaxBat('grange') ? pvBat('grange') / pvMaxBat('grange') : 1;
      if (n >= 90 && !(st.def > 0)) noteSucces('x42'); if (n >= 90 && !c.sucRepas && !c.sucPots) noteSucces('x43'); if (n >= 50 && !(st.recus > 0)) noteSucces('x44'); if (boss && part > 0 && part < 0.05) noteSucces('x45');
      if (n >= 80 && !bats && !Object.keys(c.cultures || {}).length) noteSucces('x46'); if (n >= 40 && c.sucNu && !piecesPortees().length) noteSucces('x47'); if (n >= 70 && !(st.sorts > 0)) noteSucces('x48'); if (n >= 70 && t > 0 && t < 45) noteSucces('x49');
      if (c.rejoueBoss != null && c.difficile) noteSucces('dur', c.rejoueBoss); if (g > 0 && g < 0.05) noteSucces('x60'); const P = piecesPortees(), np = Math.max(P.length, c.sucP0 || 0), arme = S_.equip && S_.equip.arme && obj(S_.equip.arme), seul = !(st.def > 0) && !c.sucRepas && !c.sucPots;
      if (n >= 70 && np <= 4 && c.sucGr <= 0.5) noteSucces('x103'); if (n >= 80 && np <= 3) noteSucces('x104'); if (n >= 60 && !S_.equip.coiffe && !S_.equip.cape) noteSucces('x105'); if (n >= 80 && arme && arme.niv <= 40) noteSucces('x106'); if (n >= 50 && !arme) noteSucces('x107');
      if (n >= 90 && !P.some((k) => obj(k).rare || obj(k).leg)) noteSucces('x108'); if (n >= 80 && c.sucGr <= 0.3) noteSucces('x109'); if (n >= 70 && c.sucPv < 0.25) noteSucces('x111'); if (n >= 60 && boss && t > 0 && t < 120) noteSucces('x112'); if (n >= 90 && np <= 4 && seul) noteSucces('x113');
      if (sucGagne()) { const s = succ().s; s.serie = (s.serie || 0) + 1; s.serieMax = Math.max(s.serieMax || 0, s.serie); if (!succ().f[110]) s.vite = n >= 50 && t > 0 && t < 60 ? (s.vite || 0) + 1 : 0; }
      const h = new Date(secReel() * 1000).getHours(); if (h < 5) noteSucces('x91');
    } catch (e) { console.warn('succes', e); }
    if (!gagne && c && !c.fin && c.genre === 'vague' && !c.raid && sucGagne()) { succ().s.serie = 0; if (!succ().f[110]) succ().s.vite = 0; }
    return fvS.apply(this, arguments); }; }
{ const fdS = finDonjon; finDonjon = function (gagne) { const ok = gagne && combat && !combat.fin && combat.genre === 'donjon', multi = typeof MULTI !== 'undefined' && !!MULTI.role && typeof multiCombat === 'function' && multiCombat(); if (ok) noteSucces(multi ? 'x71' : 'x53'); return fdS.apply(this, arguments); }; }
{ const oiS = ogrinesIle; ogrinesIle = function (k, nP, rang) { if (rang === 0) noteSucces('x52'); if (nP >= PALIERS_ILE.length) noteSucces('x69'); return oiS.apply(this, arguments); }; }
{ const fpS = finPeche; finPeche = function (msg) { if (/décroché/.test(msg || '')) noteSucces('rates'); return fpS.apply(this, arguments); }; }
{ const ppS = prendrePoisson; prendrePoisson = function () { try { if (sucGagne() && !succ().f[79]) succ().s.rates = 0; } catch (e) { /* rien */ } return ppS.apply(this, arguments); }; }
{ const faS = fabriquer; fabriquer = function (id, fois) { const k0 = S_.kamas, g0 = JSON.stringify(S_.grange || {}), r = faS.apply(this, arguments); try { if (k0 !== S_.kamas || g0 !== JSON.stringify(S_.grange || {})) { noteSucces('recettes', id); for (let i = 0; i < Math.max(1, fois | 0); i++) noteSucces('fabs'); } } catch (e) { /* rien */ } return r; }; }
{ const lbS = lancerBallon; lancerBallon = function (id) { const n0 = JSON.stringify((S_.meteo || {}).ev || []), r = lbS.apply(this, arguments); if (n0 !== JSON.stringify((S_.meteo || {}).ev || [])) noteSucces('ballons', id); return r; }; }

/* ---------- les titres ---------- */
/* un titre par exploit ; il s'affiche sous le nom du perso (fiche, cartes, contacts, groupe). La couleur suit la liste */
const TITRES = { 9: 'Tombeur du Royal', 14: 'Chasseur de Wabbits', 17: 'Dompteur de Moon', 18: 'Bûcheron', 19: 'Dompteur du Mâchefange', 20: 'Le Moissonneur', 23: 'Légende vivante', 24: 'Terreur des Tofus', 25: 'Le Verrou', 28: 'Pilier de comptoir', 30: 'Le Flambeur', 31: 'Le Naturaliste',
  34: 'Chasseur de légendes', 38: 'Main de cristal', 39: 'Le Perfectionniste', 40: 'Main d\'or', 41: 'Chef de famille', 42: 'Sans filet', 43: 'Le Jeûneur', 44: 'L\'Intouchable', 45: 'Sur le fil', 46: 'Le Gardien des champs', 47: 'Tout nu et fier', 48: 'Poings liés', 49: 'L\'Éclair',
  50: 'Même pas mal', 51: 'Le Marathonien', 52: 'Roi de l\'île', 53: 'Le Docteur, c\'est moi', 54: 'Persona non grata', 55: 'Paratonnerre', 57: 'Presque', 58: 'Le Bluffeur', 60: 'Dernier rempart', 63: 'Jackpot', 74: 'Vieux pêcheur', 76: 'Touche d\'or', 82: 'Maître artisan', 91: 'Couche-tard', 94: 'L\'Increvable', 95: 'Toujours debout', 98: 'Expert en chutes', 100: 'Tête brûlée', 102: 'Pas fou', 104: 'Le Minimaliste', 107: 'Mains nues', 108: 'En haillons', 109: 'Pyromane', 113: 'Le Grand Chelem' };
const titresGagnes = () => { const s = succ(); return Object.keys(TITRES).map(Number).filter((n) => s.f[n]); };
const titreDe = (s) => { const n = s && s.titre; return n && TITRES[n] && s.f && s.f[n] ? { t: TITRES[n], c: SUCCES_LISTES[SUC_PAR[n].liste].coul } : null; };
const monTitre = () => (sucIci() ? titreDe(S_.succ) : null);
const htmlTitre = (T0) => (T0 ? '<span class="titre-perso" style="color:' + T0.c + '">« ' + echapper(T0.t) + ' »</span>' : '');

/* ---------- LE SCORE D'EQUIPEMENT (22/12/2026, « calculer un gearscore de ta classe, tes stuff, pour voir le niveau d'optimisation des joueurs », Mathieu) ----------
   une piece vaut 10 points par niveau, x1,15 en ★, x1,35 en legendaire ; son jet compte pour 30 % (de x0,7 a x1) et chaque 10 % de cristaux ajoute 3 % ;
   le total s'ajoute a 10 points par niveau du perso.
   LE POURCENTAGE (31/12/2026, « avoir une logique de calcul la plus fiable possible, a toi de voir », Mathieu) : la part de tes PIECES dans le meilleur equipement qui existe a ton niveau.
   Avant, il passait 100 % avec des cristaux, comptait le niveau du perso (toujours plein, il gonflait tout) et comptait aussi les objets des donjons encore fermes. Maintenant :
   - 100 % = la meilleure piece de chaque emplacement, jet a 100 %, cristaux au maximum (des le niveau de la forge runique) : on ne peut pas le depasser ;
   - une piece que le joueur ne peut pas encore obtenir (donjons « bientot ») ne compte pas ;
   - trois parts, montrees dans la fenetre : les pieces (niveau et rarete), leurs jets, leurs cristaux. Le total est leur produit, rien n'est cache. */
const RAR_SCORE = (o) => (o.leg ? 1.35 : o.rare ? 1.15 : 1), CRISTAL_SCORE = 0.3, scorePiece = (niv0, o, q, p) => 10 * niv0 * RAR_SCORE(o) * (0.7 + 0.3 * q) * (1 + CRISTAL_SCORE * (p || 0) / 100);
const pieceFermee = (id, o) => !(typeof donjonsNeufsIci === 'function' && donjonsNeufsIci()) && (o.leg === 'lucane' || (o.pano != null && !o.leg && (PANOS[o.pano] || {}).id === 'ambre') || /^ambre-/.test(id));
const cristauxComptes = (l) => l >= NIV_FORGE2;
const SCORE_MAX = {};
/* la meilleure piece de chaque emplacement, jet au maximum, sans cristaux */
function meilleuresPieces(l, classe) { const cle = l + classe + (typeof donjonsNeufsIci === 'function' && donjonsNeufsIci() ? '+' : ''); if (SCORE_MAX[cle]) return SCORE_MAX[cle]; const M = {}, legs = new Set(LEGENDAIRES.map((L) => idLeg(L, classe)));
  Object.entries(OBJETS).forEach(([id, o]) => { if (!o || !o.emp || !(o.niv <= l) || (o.leg && !legs.has(id)) || (o.classe && o.classe !== classe) || pieceFermee(id, o)) return; const v = scorePiece(o.niv, o, 1, 0); if (!M[o.emp] || v > M[o.emp].v) M[o.emp] = { v, o }; });
  return (SCORE_MAX[cle] = M); }
function scoreEquip() { const l = niveau(S_.xp), M = meilleuresPieces(l, classeDe()), cr = cristauxComptes(l), P = piecesPortees().map((k) => { const o = obj(k), p = cristauxDe(k).p, q = qualiteJet(k); return { k, o, p, q, v: Math.round(scorePiece(o.niv, o, q, p)), base: scorePiece(o.niv, o, 1, 0), jet: scorePiece(o.niv, o, q, 0) }; });
  const S = (f) => P.reduce((a, x) => a + f(x), 0), plein = EMPLACEMENTS_PERSO.reduce((s, [e]) => s + (M[e] ? M[e].v : 0), 0) || 1, base = S((x) => x.base), jet = S((x) => x.jet), pct = (a, b) => Math.max(0, Math.min(100, Math.round(100 * a / Math.max(1, b)))), xC = cr ? 1 + CRISTAL_SCORE : 1;
  return { l, P, M, tot: Math.round(10 * l + S((x) => x.v)), max: Math.round(10 * l + plein * xC), opt: pct(S((x) => (cr ? x.v : x.jet)), plein * xC), pieces: pct(base, plein), jets: P.length ? pct(S((x) => x.o.niv * RAR_SCORE(x.o) * x.q), S((x) => x.o.niv * RAR_SCORE(x.o))) : 0, cristaux: cr ? (P.length ? pct(S((x) => Math.min(100, x.p)), 100 * EMPLACEMENTS_PERSO.length) : 0) : null }; }
const couleurOpt = (p) => (p >= 95 ? '#ffb347' : p >= 85 ? '#c79bff' : p >= 70 ? '#6fb6ff' : p >= 50 ? '#7fd66a' : '#a9adb5');
function ouvrirScore() { const X = scoreEquip(), deFiche = modaleOuverte === 'perso' || modaleOuverte === 'score', part = (nom, v, aide) => '<div class="sco-part"><span>' + nom + '</span><i><u style="width:' + v + '%;background:' + couleurOpt(v) + '"></u></i><b>' + v + ' %</b><small>' + aide + '</small></div>';
  ouvrirModale('score', entete('Ton score d\'équipement') + '<div class="sco-tete"><b style="color:' + couleurOpt(X.opt) + '">' + fmt(X.tot) + '</b><span><b>' + X.opt + ' %</b> du meilleur équipement possible pour un ' + (CLASSES.find((c) => c.id === classeDe()) || {}).nom + ' de niveau ' + X.l + '</span></div>' +
    '<div class="sco-parts">' + part('Tes pièces', X.pieces, 'leur niveau et leur rareté') + part('Leurs jets', X.jets, 'les runes les montent à 100 %') + (X.cristaux != null ? part('Leurs cristaux', X.cristaux, 'jusqu\'à +100 % sur chaque pièce') : '') + '</div>' +
    '<table class="cc-table"><tbody><tr><td>Ton niveau</td><td>' + fmt(10 * X.l) + '</td></tr>' + EMPLACEMENTS_PERSO.map(([e]) => { const p = X.P.find((x) => x.o.emp === e), m = X.M[e], mieux = m && (!p || m.v > p.base + 1) ? '<small class="sco-mieux">Mieux à ton niveau : ' + (m.o.leg ? '✦ légendaire' : m.o.rare ? '★ rare' : 'pièce') + ' de niveau ' + m.o.niv + '</small>' : '';
      return '<tr><td>' + (p ? (p.o.leg ? '✦ ' : p.o.rare ? '★ ' : '') + p.o.nom.replace(/ ★$/, '') + ' <small>niv. ' + p.o.niv + ', jet ' + jetEntier(p.k) + ' %</small>' : NOMS_EMP[e] + ' : rien') + mieux + '</td><td>' + (p ? fmt(p.v) : '0') + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="hdv-aide">100 % : les meilleures pièces de ton niveau, au jet maximum' + (X.cristaux != null ? ' et pleines de cristaux' : '') + '. Rien ne peut faire mieux.</p>' + (deFiche ? '<div class="act-bas"><button class="btn discret" data-suc-fiche>Revenir à la fiche</button></div>' : '')); }

/* ---------- la fenetre : un onglet de la fiche du perso ---------- */
let sucListe = 0;
const recuSuc = (C) => '+' + fmt(C.kamas) + ' kamas, ' + String(C.xp).replace('.', ',') + ' % d\'un niveau';
function blocSuccesOnglet() {
  const s = succ(), faits = Object.keys(s.f).length, P = aPrendre(), G = lotsAPrendre(), C = SUCCES_LISTES[sucListe], secret = C.nom === 'Secrets';
  const T0 = titresGagnes(), actuel = s.titre || 0;
  return '<div class="suc-tete"><div><b>' + faits + ' <small>sur ' + SUC_NB + ' succès</small></b><div class="suc-barre"><i style="width:' + (100 * faits / SUC_NB).toFixed(1) + '%"></i></div></div>' +
    (P.length || G.length ? '<button class="btn kamas" data-suc-tout>Tout réclamer (' + (P.length + G.length) + ')</button>' : '') + '<button class="btn discret" data-suc-score>Score : ' + fmt(scoreEquip().tot) + '</button></div>' +
    (T0.length ? '<div class="suc-titres"><span>Ton titre</span><button type="button" data-suc-titre="0" aria-pressed="' + !actuel + '">Aucun</button>' + T0.map((n) => '<button type="button" data-suc-titre="' + n + '" aria-pressed="' + (actuel === n) + '" style="--c:' + SUCCES_LISTES[SUC_PAR[n].liste].coul + '">' + TITRES[n] + '</button>').join('') + '</div>' : '<p class="hdv-aide">Certains succès donnent un titre, à afficher sous ton nom.</p>') +
    '<div class="suc-onglets">' + SUCCES_LISTES.map((L, i) => { const pr = L.L.some(([n]) => s.f[n] && !s.p[n]) || G.some(([j]) => j === i); return '<button type="button" data-suc-liste="' + i + '" aria-pressed="' + (i === sucListe) + '" style="--c:' + L.coul + '">' + L.nom + '<small>' + faitsListe(i) + '/' + L.L.length + '</small>' + (pr ? '<i></i>' : '') + '</button>'; }).join('') + '</div>' +
    '<div class="suc-lots">' + C.lots.map(([q, t]) => { const pris = s.g[sucListe + ':' + q], ok = faitsListe(sucListe) >= q; return '<div class="' + (pris ? 'pris' : ok ? 'ok' : '') + '"><b>' + Math.min(q, faitsListe(sucListe)) + '/' + q + '</b><span>' + t + '</span>' + (pris ? '<em>✓</em>' : ok ? '<button class="btn kamas mini" data-suc-lot="' + q + '">Réclamer</button>' : '') + '</div>'; }).join('') + '</div>' +
    '<div class="suc-grille">' + C.L.map(([n, nom, quoi, deco, dehors]) => { const f = s.f[n], [a, b] = f ? [1, 1] : mesureSucces(n), cache = secret && !f;
      return '<div class="suc' + (f ? ' fait' : '') + (f && !s.p[n] ? ' prendre' : '') + '" style="--c:' + C.coul + '">' + (cache ? '<span class="suc-ico">?</span>' : '<span class="suc-ico"><img src="assets/icones/suc-' + n + '.webp?v=' + VERSION_DECOS + '" alt="" loading="lazy" onerror="this.replaceWith(\'🏆\')"></span>') +
        '<div><b>' + (cache ? '???' : nom) + '</b><p>' + (cache ? 'Un secret. À toi de le trouver.' : quoi) + '</p>' + (cache ? '' : '<p class="d">' + deco + (dehors ? ' (se pose dehors)' : '') + (TITRES[n] ? ' · titre «\u00a0' + TITRES[n] + '\u00a0»' : '') + '</p>') +
        (f ? (s.p[n] ? '<em>✓ Gagné</em>' : '<button class="btn kamas mini" data-suc-prendre="' + n + '">Réclamer</button>') : b > 1 && !cache ? '<div class="suc-barre"><i style="width:' + (100 * a / b).toFixed(1) + '%"></i></div><small>' + fmt(a) + ' / ' + fmt(b) + '</small>' : '') + '</div></div>'; }).join('') + '</div>' +
    '<p class="hdv-aide">Chaque succès de cette liste : sa déco, ' + recuSuc(C) + '.</p>';
}
{ const opS = ouvrirPerso; ouvrirPerso = function () {
    const r = opS.apply(this, arguments); try { if (!sucIci()) return r; const carte = $('carte'), O = carte && carte.querySelector('.fp-onglets'); if (!O || combat) return r;
      const n = aPrendre().length + lotsAPrendre().length, b = document.createElement('button'); b.dataset.fpOnglet = 'succes'; b.setAttribute('aria-pressed', String(persoOnglet === 'succes')); b.innerHTML = 'Succès' + (n ? '<em>' + n + '</em>' : ''); O.appendChild(b);
      if (persoOnglet === 'succes') { O.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); let x = O.nextElementSibling; while (x) { const y = x.nextElementSibling; x.remove(); x = y; } O.insertAdjacentHTML('afterend', '<div class="fp-sorts suc-page">' + blocSuccesOnglet() + '</div>'); }
      const T0 = monTitre(), h = carte.querySelector('.fp-tete > div'); if (T0 && h && !h.querySelector('.titre-perso')) h.insertAdjacentHTML('beforeend', htmlTitre(T0));
      /* le score d'equipement, en tete des caracteristiques (31/12/2026, « on avait mis en place un calcul du gearscore, faut qu'il soit affiche », Mathieu) : avant, seulement au fond de l'onglet Succes et au depart en groupe */
      const ca = carte.querySelector('.fp-carac'); if (ca && !ca.querySelector('.fp-score')) { const X = scoreEquip(); ca.insertAdjacentHTML('afterbegin', '<button type="button" class="fp-cr fp-score" data-suc-score><span class="rond" style="background:#d98a12">' + picto('etoile', '#fff') + '</span><span class="nom">Score d\'équipement</span><b>' + fmt(X.tot) + '</b><em style="--co:' + couleurOpt(X.opt) + '">' + X.opt + ' %</em></button>'); }
    } catch (e) { console.warn('succes', e); } return r; }; }
{ const st = document.createElement('style'); st.textContent = '.sco-parts{display:grid;gap:9px;margin:0 0 14px}.sco-part{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:3px 10px;font:800 14px var(--f-texte)}.sco-part>span{min-width:104px}.sco-part i{height:10px;border-radius:6px;background:rgba(0,0,0,.34);overflow:hidden}.sco-part u{display:block;height:100%;border-radius:6px}.sco-part>b{min-width:46px;text-align:right}.sco-part small{grid-column:1/-1;font:600 12.5px var(--f-texte);opacity:.8;margin-top:-1px}.sco-mieux{display:block;color:#ffcf6b}#carte .fp-carac>.fp-score{grid-column:1/-1}#carte .fp-carac>.fp-score b{font-size:1.25em;color:var(--or,#ffd65a)}#carte .fp-carac>.fp-score em{font:800 12.5px var(--f-texte);font-style:normal;margin-left:8px;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.34);color:var(--co)}'; document.head.appendChild(st); }
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-suc-liste],[data-suc-prendre],[data-suc-lot],[data-suc-tout],[data-suc-titre],[data-suc-score],[data-suc-fiche]'); if (!b || !sucIci()) return; e.stopPropagation(); const D = b.dataset;
  if (D.sucScore !== undefined) { ouvrirScore(); return; } if (D.sucFiche !== undefined) { ouvrirPerso(); return; }
  if (D.sucListe !== undefined) sucListe = +D.sucListe; else if (D.sucPrendre) prendreSucces(+D.sucPrendre); else if (D.sucLot) donnerLot(sucListe, +D.sucLot);
  else if (D.sucTitre !== undefined) { succ().titre = +D.sucTitre || 0; son('clic'); }
  else { let k = 0, n = 0; aPrendre().forEach((i) => { if (prendreSucces(i, true)) { n++; k += SUCCES_LISTES[SUC_PAR[i].liste].kamas; } }); lotsAPrendre().forEach(([i, q]) => donnerLot(i, q)); if (n) toast('+' + fmt(k) + ' kamas et ' + n + ' déco' + (n > 1 ? 's' : '') + ' : pose-les dans ta grange ou sur ta ferme.', 'or'); }
  sauver(); rendreHaut(); majPastilleSucces(); const y = document.querySelector('#carte'), st = y ? y.scrollTop : 0; ouvrirPerso(); if (y) y.scrollTop = st; });
