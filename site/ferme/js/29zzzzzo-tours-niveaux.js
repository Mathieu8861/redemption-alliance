'use strict';
/* LES TOURS SANS PLAFOND (28/12/2026, PROPOSITION-TOURS.md, « Ok code ca sur ma parti vas y », Mathieu, par Discord). Sur son compte seulement (compteTest, pas AP_ICI :
   l'atelier des tours d'avant est chez les joueurs, rien n'y change).
   - Une tour monte par paliers de 10 niveaux, 10, 20, 30... jusqu'au niveau maximum du palier de vagues ou en est le joueur (30/12/2026, « faut pas qu'on puisse up + que le niveau de pallier max
     dans lequel on est », Mathieu ; avant, le prix etait la seule limite) : tsPlafond. La tour de niveau 50 est faite pour les vagues 41 a 50.
   - Une seule fenetre pour la tour, le chateau et l'atelier (« ca me perd ») : les 4 tours et l'arbalete en haut, l'amelioration, puis les cinq specialisations. Au chateau, ses 4 tours
     gardent chacune leur niveau (S_.tsp.ch).
   - L'atelier des tours, des le niveau 20, ouvre les specialisations : plusieurs par tour, on en change gratuitement entre deux vagues ; et le tir special de l'arbalete, une fois par vague.
     Plus de rangs, d'engrenages, de fleches speciales ni de carreaux d'acier : convertis ou rembourses (tsConvertir, tsRembourser), personne n'y perd.
   Donnees : c.ts = { nt, spes, spe } sur la case d'une tour, S_.tsp = { v, ch: [les 4 du chateau], avant: la sauvegarde d'avant la conversion }.
   c.niv (1 a 5) reste tenu a jour : l'allure, les points de vie et le chateau le lisent. */
const TSP = {
  /* prix et degats du palier 10, 20 ... 120 (prix valides par Mathieu le 28/12 ; degats aussi, puis 90 a 120 baisses d'un cinquieme apres la mesure en vrai combat : au chateau, ou les monstres
     se rassemblent, 200, 290, 390 et 600 donnaient 28 % des degats de la vague 101, au lieu des 10 a 20 % voulus) ; la baisse generale des kamas ne s'applique pas aux prix */
  prix: [1000, 3000, 8000, 18000, 35000, 60000, 100000, 150000, 250000, 500000, 1000000, 1800000], suitePrix: 1.8,
  /* (31/12/2026, « les tours tapent un peu trop fort sur les vagues, j'ai 2 tours au niveau 42, elles font 29 % des degats », Mathieu : la mesure du 28/12 oubliait l'arbalete et prenait un robot plus fort que
     les joueurs. Remesure a leur vraie force, quatre tours a jour et l'arbalete : 21 a 31 % des vagues 11 a 100 ; le palier 10 a 100 baisse, 101 et plus ne change pas. degVsa : l'ancienne table, gardee contre les voleurs de VSA) */
  deg: [4, 7, 12, 19, 30, 50, 68, 90, 118, 180, 315, 480], suiteDeg: 1.02, deg0: 3, degVsa: [5, 10, 19, 34, 58, 86, 114, 135, 165, 235, 315, 480], /* (apres le 120 : +2 % par niveau, a recaler avec chaque nouveau palier) */
  cadence: 1.1, portee: [6.5, 7.5, 8.5, 9.5, 10.5], porteeChateau: 11.5, voleur: [15, 24, 36, 48, 60, 80], /* (contre un voleur de VSA, une fleche retire autant qu'avant) */
  atelier: { niv: 20, kamas: 35000 }, /* (30/12/2026, « met 35k », Mathieu ; 20 000 depuis le 28/12) */
  arb: 1.25, arbSol: [10, 13, 16, 20, 24, 150], /* (arbSol : ce que fait un carreau sans tour, ou avec des tours trop basses ; 30 a 150 avant le 31/12/2026, dont 120 au niveau 5 qui s'achete des le niveau 7 : autant que cinq tours a la vague 42) */ /* (30/12/2026 : un carreau de l'arbalete de niveau 6 = 1,25 fois une fleche de la meilleure tour ; niveau 5 : autant qu'elle) */
  /* la 1re specialisation achetee, la 2e... toutes tours confondues */
  prixSpe: [20000, 26000, 35000, 46000, 60000, 80000, 105000, 140000, 185000, 245000, 320000, 425000, 560000, 740000, 975000, 1250000, 1750000, 2450000, 3400000, 4800000], /* (30/12/2026, « 16000 kamas pour choisir une spe c'est trop faible, de base faut que ce soit plus cher, sans toucher le reste », Mathieu : le debut monte, 8 000, 11 000, 16 000... avant ; a partir du 16e, rien ne change) */
  prixUlti: 2500000,
  allures: true, /* (les douze allures de 29zzzzzn-tours-paliers.js, validees par Mathieu le 28/12 : « mdr vas y c'est cool comme ca ») */
  spes: {
    perce: { k: 0.75, traverse: 2, txt: 'Traverse 2 monstres de plus. Dégâts : 75 %.' },
    givre: { k: 0.6, lent: 0.25, duree: 1.5, txt: 'Ralentit de 25 %, sauf les boss. Dégâts : 60 %.' },
    feu: { k: 0.45, brule: 0.65, duree: 3, txt: 'Met le feu 3 s. Dégâts : 45 %, puis 65 % en brûlant.' },
    geants: { k: 0.85, boss: 2.36, txt: 'Vise d\'abord les boss et les demi-boss. Dégâts : 200 % sur eux, 85 % sur les autres.' },
    eclats: { k: 0.6, zone: 0.4, txt: 'Éclate à 1 case. Dégâts : 60 %, et 40 % autour.' } },
  /* LES RANGS (30/12/2026, « on peut pas upgrade une meme spe », Mathieu, puis « Oui, code-les » sur la maquette 242) : une specialisation a trois rangs, le rang 1 est celui d'avant.
     Un rang coute le prix de la prochaine specialisation, et compte comme un achat ; rangs[id] : ce qui change au rang 2, puis au rang 3 */
  rangs: { perce: [{ k: 0.85 }, { k: 0.95 }], givre: [{ lent: 0.3 }, { lent: 0.35 }], feu: [{ k: 0.5, brule: 0.75 }, { k: 0.55, brule: 0.85 }],
    geants: [{ boss: 2.3 / 0.85 }, { boss: 2.6 / 0.85 }], eclats: [{ k: 0.7, zone: 0.45 }, { k: 0.8, zone: 0.5 }] }
};
const TS_RANG_MAX = 3, TS_EFFET = {}; Object.keys(TSP.spes).forEach((id) => { TS_EFFET[id] = [TSP.spes[id]].concat(TSP.rangs[id].map((x) => Object.assign({}, TSP.spes[id], x))); });
const tsRang = (t, id) => (t && t.spes && t.spes.includes(id) ? Math.max(1, Math.min(TS_RANG_MAX, (t.rg && t.rg[id]) || 1)) : 0), tsEffet = (t, id) => TS_EFFET[id] && TS_EFFET[id][Math.max(1, tsRang(t, id)) - 1];
const tsIci = () => { try { return typeof compteTest === 'function' && compteTest() && !!S_ && !!S_.perso && !!S_.amelio; } catch (e) { return false; } };
const tsPalier = (nt) => Math.max(1, Math.round((nt || 10) / 10)), tsRond = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
const tsPlafond = () => 10 * Math.max(1, Math.ceil(vagueCourante() / 10)); /* (vague 41 a 50 : 50) */
const tsPrix = (nt) => { const p = tsPalier(nt), L = TSP.prix; return p <= L.length ? L[p - 1] : tsRond(L[L.length - 1] * Math.pow(TSP.suitePrix, p - L.length)); };
const tsCumul = (nt) => { let t = 0; for (let n = 10; n <= nt; n += 10) t += tsPrix(n); return t; };
const tsAncien = () => !def31() || !!(combat && combat.raid), tsTable = () => (tsAncien() ? TSP.degVsa : TSP.deg); /* (une simu VSA garde les degats d'avant, 31/12/2026) */
const tsDegNiv = (nt, T0) => { const p = tsPalier(nt), L = T0 || tsTable(); return p <= L.length ? L[p - 1] : Math.round(L[L.length - 1] * Math.pow(TSP.suiteDeg, (p - L.length) * 10)); };
/* dans son palier, une tour monte en puissance avec la vague jouee (« Ok » de Mathieu le 28/12, MP 185) : celle des vagues 101 a 110 fait 243 a la 101 et 315 a la 110. Avant son
   palier, le chiffre du debut ; apres, ou hors combat, celui de la fin. Rien a payer ni a compter. */
const tsDegVague = (nt, n, T0) => { const p = tsPalier(nt), fin = tsDegNiv(nt, T0), av = p > 1 ? tsDegNiv(nt - 10, T0) : TSP.deg0; return n > 0 ? av + (fin - av) * Math.max(1, Math.min(10, n - (p - 1) * 10)) / 10 : fin; };
const tsDegDebut = (nt) => tsDegVague(nt, 1), tsVague = () => (combat && combat.n > 0 ? combat.n : 0), tsFourchette = (nt) => { const a = Math.round(tsDegDebut(nt)), b = tsDegNiv(nt); return a === b ? fmt(b) : fmt(a) + ' à ' + fmt(b); };
const tsNeuve = (nt) => ({ nt: nt || 10, spes: [], spe: null });
/* les donnees d'une tour : une case, ou une tour du chateau (son emplacement, 0 a 3) ; un niveau force du mode test n'a que son niveau */
const tsDe = (c) => { if (!c) return null; if (c.type === 'tour') return c.ts || (c.ts = tsNeuve(10)); if (c.slot != null) { const L = S_.tsp && S_.tsp.ch; return (L && L[c.slot]) || null; } return c.nt ? c : null; };
const tsSpe = (c) => { const t = tsDe(c); return t && t.spe && t.spes && t.spes.includes(t.spe) ? t.spe : null; };
const tsDegats = (c) => { const t = tsDe(c), s = tsSpe(c); return Math.max(1, Math.round(tsDegVague(t ? t.nt : 10, tsVague()) * (s ? tsEffet(t, s).k : 1))); };
const tsPortee = (c) => (c && c.type !== 'tour' && (c.slot != null || c.nt) ? TSP.porteeChateau : TSP.portee[Math.min(5, tsPalier((tsDe(c) || {}).nt)) - 1]);
/* la vie d'une tour ne montait plus apres le niveau 50 (2 000) alors que les casseurs tapent de plus en plus fort : visee en premier, elle tient maintenant aussi longtemps a tous les niveaux (31/12/2026 ; 3 000 au 60, 4 000 au 80) */
const tsSolide = (c) => { const nt = def31() ? (tsDe(c) || {}).nt || 10 : 10; return nt > 50 ? dpsBatiments(nt) / dpsBatiments(50) : 1; };
/* les stats passent par bonusTour : 02-donnees.js ne change pas */
{ const av = bonusTour; bonusTour = function (c, k) { if (!tsIci() || !S_.tsp) return av.apply(this, arguments); const n = nivTour(c); return k === 'deg' ? tsDegats(c) / NIV_TOURS.deg[n] : k === 'cad' ? NIV_TOURS.cadence[n] / TSP.cadence : k === 'por' ? tsPortee(c) - NIV_TOURS.portee[n] : k === 'pv' ? tsSolide(c) : 1; }; }
window.degVoleurTour = (ct) => { if (!tsIci() || !S_.tsp) return degatsTour(ct); const t = tsDe(ct); return TSP.voleur[Math.min(6, tsPalier(t ? t.nt : 10)) - 1]; };
/* L'ARBALETE DE LA GRANGE SUIT LA MEILLEURE TOUR (30/12/2026, « elle tape bcp moins que les nouvelles tours, pourtant c'est cense etre la plus puissante », Mathieu) :
   ses degats fixes (30 a 150) dataient d'avant les tours sans plafond. Un carreau vaut maintenant TSP.arb fois une fleche de la meilleure tour, a la vague jouee, sans
   le malus de sa specialisation, et jamais moins qu'avant ; son propre niveau compte dans la meme proportion qu'avant. Rien a acheter ni a regler. Contre un voleur de
   VSA, un carreau retire autant qu'avant (12-perso.js). i : son niveau - 1 ; n : la vague (0 : la fin de la fourchette) */
const tsMeilleure = () => tsToutes().reduce((n, t) => Math.max(n, (t && t.nt) || 0), 0);
window.tsDegArb = (i, n) => { if (!tsIci() || !S_.tsp) return 0; const nt = tsMeilleure(); return nt ? Math.round(tsDegVague(nt, n == null ? tsVague() || (S_.vague && S_.vague.num) || 0 : n) * TSP.arb * DEG_ARBALETE[i] / DEG_ARBALETE[5]) : 0; };
window.tsSolArb = (i) => (!tsIci() || !S_.tsp || tsAncien() ? DEG_ARBALETE[i] : TSP.arbSol[i]);
const tsArbDeg = (i, n) => Math.max(window.tsSolArb(i), window.tsDegArb(i, n)), tsArbFourchette = (i) => { const a = tsArbDeg(i, 1), b = tsArbDeg(i, 0); return a === b ? fmt(b) : fmt(a) + ' à ' + fmt(b); };
DEG_ARBALETE.forEach((d, i) => Object.defineProperty(GAINS.arbalete.stats[0][2], i + 1, { get: () => tsArbDeg(i), enumerable: true })); /* (le tableau de l'HDV : le vrai chiffre, a la vague qui vient) */

/* ---------- la conversion : une fois par ferme ---------- */
const tsToutes = () => (aChateau() ? ((S_.tsp && S_.tsp.ch) || []) : S_.cases.filter((c) => c.type === 'tour').map((c) => tsDe(c)));
const tsNbSpes = () => tsToutes().reduce((n, t) => n + (t.spes || []).reduce((m, id) => m + tsRang(t, id), 0), 0); /* (un rang de plus compte comme un achat) */
function tsConvertir() {
  if (S_.tsp && S_.tsp.v) return false; const A = S_.at2 || {}, R = A.r || {}, copie = (o) => JSON.parse(JSON.stringify(o || null));
  const avant = { kamas: S_.kamas, at2: copie(S_.at2), tours: S_.cases.filter((c) => c.type === 'tour').map((c) => [c.id, c.niv || 1, c.prixPaye || 0]) };
  /* assez haut pour taper au moins comme avant (degats et cadence), et au moins ce que l'argent mis dedans aurait paye ; le reste est rendu */
  const versNiveau = (n, deg, cad, paye) => { const but = NIV_TOURS.deg[n] * deg * TSP.cadence * cad / NIV_TOURS.cadence[n]; let nt = 10; while (tsDegVague(nt, 1, TSP.degVsa) < but - 0.01) nt += 10; /* (sur le chiffre du debut de palier : aucune tour ne tape moins fort qu'avant, quelle que soit la vague) */ while (nt + 10 <= tsPlafond() && tsCumul(nt + 10) <= paye) nt += 10; return nt; };
  let rendu = 0, plus = 0; S_.tsp = { v: 1, ch: null, avant };
  S_.cases.forEach((c) => { if (c.type === 'tour') { c.ts = tsNeuve(versNiveau(nivTour(c), 1, 1, c.prixPaye || 0)); c.niv = Math.min(5, tsPalier(c.ts.nt)); } });
  if (aChateau()) { S_.tsp.ch = [0, 1, 2, 3].map((s) => { const r = R[s] || {}, d = r.deg || 0, k = r.cad || 0, p = r.por || 0; let paye = 0; [d, k, p].forEach((n) => { for (let i = 1; i <= n; i++) paye += AT2.prix(i) + AT2.engrs(i) * AT2.engr.kamas; });
    const t = tsNeuve(versNiveau(5, 1 + d * 0.08, 1 + k * 0.03, paye)), nt0 = t.nt; if (A.speNiv > s && A.speAch && A.speAch.length) { t.spes = A.speAch.slice(); t.spe = A.spe || null; }
    /* une tour deja specialisee : sa fleche en fait 60 a 85 % (le feu, 110 % en brulant), son niveau monte pour qu'elle tape au moins comme avant ; ces niveaux sont pris sur ce qui est rendu */
    const F = t.spe && TSP.spes[t.spe]; if (F) { t.nt = Math.max(nt0, versNiveau(5, (1 + d * 0.08) / Math.min(1, F.k + (F.brule || 0)), 1 + k * 0.03, paye)); plus += tsCumul(t.nt) - tsCumul(nt0); }
    rendu += Math.max(0, paye - tsCumul(nt0)); return t; }); }
  if (A.speNiv > 0) { let paye = Math.max(0, (A.speAch || []).length - 1) * AT2.speNivs[0].kamas, vaut = plus + (A.speNiv >= 5 ? TSP.prixUlti : 0); for (let i = 0; i < A.speNiv; i++) paye += AT2.speNivs[i].kamas; const n = (S_.tsp.ch || []).reduce((t, x) => t + x.spes.length, 0); for (let i = 0; i < n; i++) vaut += TSP.prixSpe[Math.min(i, TSP.prixSpe.length - 1)]; rendu += Math.max(0, paye - vaut); } /* (les niveaux de la specialisation : ce qui depasse le prix d'aujourd'hui est rendu) */
  if (A.engr > 0) { rendu += A.engr * AT2.engr.kamas; AT2.engr.res.forEach(([id, q]) => { S_.grange[id] = (S_.grange[id] || 0) + q * A.engr; }); }
  if (niv('atelierTours')) rendu += Math.max(0, 1000000 - TSP.atelier.kamas); /* (il coutait un million) */
  if (S_.at2) { S_.at2.r = {}; S_.at2.engr = 0; if (S_.at2.speNiv < 5) { S_.at2.speNiv = 0; S_.at2.spe = null; } } /* (l'ulti de l'arbalete, niveau 5, reste a qui l'avait) */
  S_.kamas += rendu; S_.tsp.rendu = rendu; return true;
}
/* les listes du jeu (prix de construction, atelier des tours) suivent le compte ouvert */
const TS_AVANT = {};
function tsListes(oui) {
  if (TS_AVANT.oui === oui) return; tsSansFleches(oui); const L = AMELIOS.find((x) => x.id === 'atelierTours'); if (!TS_AVANT.prix) Object.assign(TS_AVANT, { prix: PRIX_TOUR.slice(), bati: Object.assign({}, AT2.bati), desc: L && L.desc, niv: L && L.niv, couts: L && L.couts }); TS_AVANT.oui = oui;
  TS_AVANT.prix.forEach((p, i) => { PRIX_TOUR[i] = oui ? TSP.prix[0] : p; }); Object.assign(AT2.bati, oui ? { kamas: TSP.atelier.kamas, res: [], niv: TSP.atelier.niv, libre: true } : Object.assign({ libre: false }, TS_AVANT.bati));
  if (L) { L.couts = oui ? [TSP.atelier.kamas] : TS_AVANT.couts; L.niv = oui ? TSP.atelier.niv : TS_AVANT.niv; L.desc = oui ? 'Tu y achètes les spécialisations de tes tours : perforante, givre, incendiaire, tueuse de géants, éclats. Plusieurs par tour, et tu en changes gratuitement entre deux vagues. Il prend une case d\'herbe libre, près de la grange.' : TS_AVANT.desc; }
}
function tsSuivre() { const oui = tsIci(); tsListes(oui); if (!oui || combat || !S_.cases) return; if (S_.tsp && S_.tsp.v && (tsRamener() || tsRembourser())) return; if (tsConvertir()) { sauver(); try { construireTours(); rendreHaut(); if (S_.tsp.rendu > 0) toast('Tes tours passent au nouveau système : ' + fmt(S_.tsp.rendu) + ' kamas te sont rendus.', 'or'); } catch (e) { console.warn('tours', e); } } else if (aChateau() && !S_.tsp.ch) S_.tsp.ch = [0, 1, 2, 3].map(() => tsNeuve(70)); }
setInterval(() => { try { tsSuivre(); } catch (e) { console.warn('tours', e); } }, 1000);

/* ---------- l'allure : une par palier, l'ancienne tant que la nouvelle n'est pas la ---------- */
const tsAllure = () => TSP.allures && tsIci() && !!S_.tsp && typeof TOURS_P !== 'undefined';
{ const av = modeleTourNiv; modeleTourNiv = function (c) { return (tsAllure() && TOURS_P.modele(tsPalier(tsDe(c).nt))) || av.apply(this, arguments); }; }
window.tsArmeChateau = (slot) => { const t = tsAllure() && tsDe({ slot }); return t ? TOURS_P.ac.arme(tsPalier(t.nt)) : null; }; /* (29/12 : les arbaletes du chateau, 29zzzzzn) */
/* on ne garde en memoire que les paliers de la ferme (l'ancien modele part apres une amelioration) */
{ const av = construireTours; construireTours = function () { const r = av.apply(this, arguments); if (tsAllure()) try { const P = tsToutes().filter(Boolean).map((t) => Math.min(TOURS_P.nb, tsPalier(t.nt))), ch = aChateau(); TOURS_P.ranger(ch ? [] : P); TOURS_P.ac.ranger(ch ? P : []); } catch (e) { console.warn('tours', e); } return r; }; }

/* ---------- le tir : toutes ses fleches portent la specialisation ---------- */
{ const av = tirCharge; tirCharge = function (ct) { if (!tsIci() || !S_.tsp) return av.apply(this, arguments); const s = tsSpe(ct); return s ? Object.assign({ fine: true }, AT2.spes.find((x) => x.id === s)) : null; }; }
{ const av = toucheTour; toucheTour = function (mo, ct, ch, de) { if (!tsIci() || !S_.tsp) return av.apply(this, arguments);
    const n = degatsTour(ct), F = ch && tsEffet(tsDe(ct), ch.id), y = mo.m ? mo.m.position.y + 0.4 : 0.4; if (!F) { blesser(mo, n, false, 'def'); return; }
    const c0 = combat, x0 = mo.x, z0 = mo.z, pleins = tsDegVague((tsDe(ct) || {}).nt || 10, tsVague()); blesser(mo, F.boss && mo.d && mo.d.boss ? Math.round(n * F.boss) : n, false, 'def'); if (!combat || combat !== c0 || c0.fin) return;
    if (F.lent && mo.etat === 'actif' && !(mo.d && mo.d.boss)) { const v = 1 - F.lent; mo.mucusV = mo.mucus > 0 ? Math.min(mo.mucusV || 1, v) : v; mo.mucus = Math.max(mo.mucus || 0, F.duree); }
    if (F.brule && mo.etat === 'actif') tsEnflammer(mo, pleins * F.brule, F.duree);
    if (F.zone) { const k = Math.max(1, Math.round(pleins * F.zone)); pouf(x0, y, z0, 2, ch.couleur); c0.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - x0, o.z - z0) < S).forEach((o) => blesser(o, k, false, 'def')); }
    if (F.traverse) { const dx = x0 - (de ? de.x : x0), dz = z0 - (de ? de.z : z0), L0 = Math.hypot(dx, dz) || 1, ux = dx / L0, uz = dz / L0;
      const T2 = c0.monstres.filter((o) => o !== mo && o.etat === 'actif').map((o) => { const px = o.x - x0, pz = o.z - z0; return { o, av: px * ux + pz * uz, lat: Math.abs(px * uz - pz * ux) }; }).filter((x) => x.av > 0 && x.av < 4 * S && x.lat < 0.9).sort((a, b) => a.av - b.av).slice(0, F.traverse);
      if (T2.length) { const f = T2[T2.length - 1].o; carreauVolant(new T.Vector3(x0, y, z0), new T.Vector3(f.x, f.m ? f.m.position.y + 0.4 : y, f.z), ch.couleur, 0.7, null); } T2.forEach((x) => blesser(x.o, n, false, 'def')); } }; }
/* la Tueuse de geants : un boss ou un demi-boss a portee passe avant les autres */
window.tsViser = (ct, pos) => { if (!tsIci() || !S_.tsp || tsSpe(ct) !== 'geants') return null; const r = porteeTour(ct); let m = null, d0 = r; combat.monstres.forEach((o) => { if (o.etat !== 'actif' || !(o.d && o.d.boss) || o.d.parCoups || o.ancre || o.faible) return; const d = Math.hypot(o.x - pos.x, o.z - pos.z); if (d < d0) { d0 = d; m = o; } }); return m; };
/* le feu des tours : chaque fleche ajoute sa brulure, par demi-seconde ; les tours s'additionnent (la brulure des sorts, elle, ne garde que la plus forte) */
const TS_FEU = { L: [], t: 0 };
function tsEnflammer(mo, total, duree) { const pas = Math.round(duree * 2); let f = TS_FEU.L.find((x) => x.mo === mo); if (!f) TS_FEU.L.push(f = { mo, c: combat, b: [] }); f.b.push({ n: total / pas, k: pas }); }
effets.push((dt) => { if (!TS_FEU.L.length) { TS_FEU.t = 0; return false; } TS_FEU.t += dt; if (TS_FEU.t < 0.5) return false; TS_FEU.t -= 0.5;
  TS_FEU.L = TS_FEU.L.filter((f) => { const mo = f.mo; if (combat !== f.c || !combat || combat.fin || mo.etat !== 'actif') return false; const n = f.b.reduce((t, b) => t + b.n, 0); f.b.forEach((b) => { b.k--; }); f.b = f.b.filter((b) => b.k > 0);
    pouf(mo.x, mo.m ? mo.m.position.y + (mo.haut || 1) * 0.5 : 0.8, mo.z, 1, '#ff8a2a'); blesser(mo, Math.max(1, Math.round(n)), false, 'def'); return f.b.length > 0 && mo.etat === 'actif'; }); return false; });

/* ---------- construire, ameliorer, fusionner, demonter ---------- */
const tsTour = (cle) => (/^ch:/.test(cle) ? tsDe({ slot: +cle.slice(3) }) : tsDe(caseTour(cle)));
const tsNum = (cle) => (/^ch:/.test(cle) ? +cle.slice(3) + 1 : S_.cases.filter((c) => c.type === 'tour').findIndex((c) => c.id === cle) + 1);
const tsCles = () => (aChateau() ? [0, 1, 2, 3].map((s) => 'ch:' + s) : S_.cases.filter((c) => c.type === 'tour').map((c) => c.id));
{ const av = ACTIONS.construireTour; ACTIONS.construireTour = function (id) { const r = av.apply(this, arguments); if (tsIci() && S_.tsp) { const c = caseTour(id); if (c && !c.ts) { c.ts = tsNeuve(10); sauver(); } } return r; }; }
{ const av = ACTIONS.ameliorerTour; ACTIONS.ameliorerTour = function (id, surPlace) { /* (surPlace : payé depuis l'HDV, sa fenêtre ne s'ouvre pas) */ if (!tsIci() || !S_.tsp) return av.apply(this, arguments);
    const t = tsTour(id); if (!t) return; const nt = t.nt + 10, prix = tsPrix(nt); if (nt > tsPlafond()) { toast(tsPlafond() >= vaguesOuvertes() ? 'Ta tour est déjà au maximum.' : 'Le niveau ' + nt + ' s\'ouvre à la vague ' + (tsPlafond() + 1) + '.', 'alerte'); return; } if (S_.kamas < prix) { toast('Il manque ' + fmt(prix - S_.kamas) + ' kamas.'); return; }
    S_.kamas -= prix; t.nt = nt; const c = caseTour(id); if (c) { c.niv = Math.min(5, tsPalier(nt)); c.prixPaye = (c.prixPaye || 0) + prix; } compter('amelios'); son('quete'); toast('Tour niveau ' + nt + ' : ' + tsFourchette(nt) + ' dégâts par flèche, selon la vague.', 'or');
    construireTours(); majBarresBat(); rendreHaut(); sauver(); if (!surPlace) ouvrirMesTours(id); }; }
{ const av = ACTIONS.demonterTour; ACTIONS.demonterTour = function (id) { const c = caseTour(id), r = av.apply(this, arguments); if (c && c.type !== 'tour' && c.ts) { delete c.ts; sauver(); } return r; }; }
{ const av = ACTIONS.batirChateau; ACTIONS.batirChateau = function () { const T4 = tsIci() && S_.tsp ? S_.cases.filter((c) => c.type === 'tour') : null, L = T4 && T4.map((c) => tsDe(c)), q = niv('qg'); if (L && L.length === TOURS_MAX) S_.tsp.ch = L;
    const r = av.apply(this, arguments); if (!L) return r; if (q < 5 && niv('qg') >= 5) { T4.forEach((c) => { delete c.ts; }); construireTours(); sauver(); } else if (q < 5) S_.tsp.ch = null; return r; }; }

/* ---------- LA FENETRE DES TOURS : une seule, pour la tour, le chateau et l'atelier (28/12/2026, « ok » de Mathieu sur la maquette, MP 184) ---------- */
{ const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = `#carte:has(.mt){width:min(700px,96vw);max-width:none}.mt{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.mt-on{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.mt-on button,.mt-on div{display:grid;justify-items:center;align-content:center;gap:2px;padding:6px 2px 7px;border:2px solid #7b502b;border-radius:12px;background:#43270f;color:#e7cda4;font:800 .74rem/1.15 var(--f-texte);text-align:center;cursor:pointer}.mt-on div{border-style:dashed;background:none;color:#c9a67a;cursor:default}.mt-on button img{height:46px;max-width:58px;object-fit:contain}.mt-on button[aria-pressed=true]{background:#e8871e;border-color:#ffd27a;color:#fff}
.mt-tour{display:grid;grid-template-columns:150px 34px 150px 1fr;align-items:center;gap:6px 10px;padding:12px 16px;border:2px solid #7b502b;border-radius:14px;background:#55351c}.mt-tour figure{margin:0;display:grid;justify-items:center;gap:4px;font:800 .8rem/1.15 var(--f-texte);color:#fff3da;text-align:center}.mt-tour figure img{height:128px;max-width:128px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(20,9,2,.5))}.mt-tour figure small{display:block;font:700 .76rem/1.25 var(--f-texte);color:#dfc29a}.mt-fl{font:400 1.7rem/1 var(--f-titre);color:#ffb23e;text-align:center;font-style:normal}.mt-tour.fini{grid-template-columns:150px 1fr}
.mt-note{margin:2px 0 0;text-wrap:balance;font:700 .82rem/1.3 var(--f-texte);color:#dfc29a;text-align:center}.mt-act{display:grid;justify-items:center;gap:8px}.mt-act b{font:400 1.12rem/1.2 var(--f-titre);color:#fff3da;text-align:center;text-wrap:balance}.mt-act small,.mt-dit small{font:700 .76rem/1.25 var(--f-texte);color:#ffb59c;text-align:center;text-wrap:balance}.mt-act .btn{min-width:150px}
.mt-sp{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.mt-c{display:grid;justify-items:center;align-content:start;gap:4px;padding:10px 4px 9px;border:2px solid #7b502b;border-radius:12px;background:#43270f;text-align:center;color:#fff3da;cursor:pointer}.mt-c>img{width:54px;height:54px;object-fit:contain}.mt-c b{font:800 .84rem/1.15 var(--f-texte);text-wrap:balance}.mt-c small{font:700 .74rem/1.2 var(--f-texte);color:#ffcf86;text-wrap:balance}.mt-c em{margin-top:3px;font:800 .8rem/1 var(--f-texte);font-style:normal;display:inline-flex;gap:3px;align-items:center;color:#f3dfbd}.mt-c em img{width:15px;height:15px}.mt-c.on{border-color:#5ecb77;background:#2c4a24}.mt-c.on em,.mt-c.la em{color:#9cf0ae}.mt-c.vu{box-shadow:0 0 0 2px #ffd27a}.mt-c.non>img,.mt-c.non b,.mt-c.non small{opacity:.6}
.mt-dit{display:flex;align-items:center;gap:10px 12px;justify-content:space-between;padding:10px 14px;border-radius:12px;background:rgba(28,14,4,.42);font:700 .9rem/1.35 var(--f-texte);color:#fff3da}.mt-dit>span{flex:1 1 0;min-width:0}.mt-dit>div{display:grid;gap:4px;justify-items:center;flex:none}.mt-dit b{color:#ffcf86}.mt-rg{display:flex;gap:5px;margin:3px 0 0}.mt-rg i{width:9px;height:9px;border-radius:50%;background:rgba(0,0,0,.38);box-shadow:inset 0 0 0 1.5px rgba(255,214,120,.45)}.mt-rg i.p{background:#ffcf4a;box-shadow:inset 0 0 0 1.5px #a8650f}.mt-suite{display:block;margin-top:4px;font-style:normal;color:#ffd977;text-wrap:pretty}.mt-dit>div .btn{width:100%}.mt-bas{display:flex;align-items:center;justify-content:space-between;gap:10px;font:700 .82rem/1.3 var(--f-texte);color:#dfc29a}
@media (min-width:621px) and (min-height:600px) and (max-height:860px){.mt{gap:9px}.mt-tour{padding:8px 16px}.mt-tour figure img{height:98px}.mt-c{padding:7px 4px}.mt-c>img{width:46px;height:46px}}@media (max-width:620px){.mt-tour{grid-template-columns:1fr 26px 1fr;padding:10px}.mt-tour.fini{grid-template-columns:1fr}.mt-tour figure img{height:104px}.mt-act{grid-column:1/-1}.mt-sp{grid-template-columns:repeat(6,minmax(0,1fr))}.mt-sp .mt-c{grid-column:span 2}.mt-sp .mt-c:nth-child(4){grid-column:2/span 2}.mt-on button img{height:38px}.mt-dit{flex-wrap:wrap}.mt-dit>span{flex:1 1 100%}.mt-dit>div,.mt-dit .btn{width:100%}.mt .btn:not(.mini){min-height:40px}}`; document.head.appendChild(st); }
/* ce que dit chaque case : a quoi elle sert ; les pourcentages sont dans le « ? » */
const TS_MOTS = {
  perce: ['Contre les files', 'Sa flèche traverse 2 monstres de plus.', 'Dégâts : 75 % de ceux de la tour, sur chaque monstre touché.', 'Un carreau géant traverse tout sur 12 cases.', '10 fois les dégâts de l\'arbalète.', 'Contre les files'],
  eclats: ['Contre les groupes', 'Sa flèche éclate et touche aussi les monstres autour.', 'Dégâts : 60 % de ceux de la tour sur la cible, 40 % à 1 case autour.', 'Une grosse explosion sur le plus gros groupe.', '3 cases autour, 8 fois les dégâts de l\'arbalète.', 'Contre les groupes'],
  geants: ['Contre les boss', 'Elle vise d\'abord les boss et leur fait deux fois plus mal.', 'Dégâts : 200 % de ceux de la tour sur un boss ou un demi-boss, 85 % sur les autres.', 'Un seul carreau énorme, sur le boss.', '25 fois les dégâts de l\'arbalète sur le boss ou le demi-boss.', 'Contre les boss'],
  feu: ['Contre les gros PV', 'Ses flèches mettent le feu pendant 3 s.', 'Dégâts : 45 % de ceux de la tour, puis 65 % en brûlant.', '12 carreaux en feu tombent sur le plus gros groupe.', 'Chaque carreau : 1,5 fois les dégâts de l\'arbalète. Le sol brûle encore 4 s.', 'Contre les groupes'],
  givre: ['Pour ralentir', 'Les monstres touchés avancent 25 % moins vite, sauf les boss.', 'Dégâts : 60 % de ceux de la tour.', 'Tous les monstres près du château avancent deux fois moins vite.', '6 cases autour du château, pendant 4 s.', 'Pour ralentir'] };
/* ce que vaut chaque rang : la phrase de la case au rang tenu, le chiffre du rang suivant, puis le chiffre court du dernier */
const TS_RANGS = {
  perce: { dit: (r) => TS_MOTS.perce[1] + (r > 1 ? ' Dégâts : ' + [75, 85, 95][r - 1] + ' %.' : ''), aide: (r) => 'Dégâts : ' + [75, 85, 95][r - 1] + ' % de ceux de la tour, sur chaque monstre touché.', plein: ['', '85 % de dégâts au lieu de 75', '95 % de dégâts'], court: '95 %' },
  eclats: { dit: () => TS_MOTS.eclats[1], aide: (r) => 'Dégâts : ' + [60, 70, 80][r - 1] + ' % de ceux de la tour sur la cible, ' + [40, 45, 50][r - 1] + ' % à 1 case autour.', plein: ['', '70 % de dégâts et 45 % autour, au lieu de 60 et 40', '80 % de dégâts et 50 % autour'], court: '80 et 50 %' },
  geants: { dit: (r) => (r > 1 ? 'Elle vise d\'abord les boss et leur fait ' + [200, 230, 260][r - 1] + ' % de dégâts.' : TS_MOTS.geants[1]), aide: (r) => 'Dégâts : ' + [200, 230, 260][r - 1] + ' % de ceux de la tour sur un boss ou un demi-boss, 85 % sur les autres.', plein: ['', '230 % de dégâts sur les boss, au lieu de 200', '260 % de dégâts sur les boss'], court: '260 %' },
  feu: { dit: () => TS_MOTS.feu[1], aide: (r) => 'Dégâts : ' + [45, 50, 55][r - 1] + ' % de ceux de la tour, puis ' + [65, 75, 85][r - 1] + ' % en brûlant.', plein: ['', '50 % de dégâts puis 75 % en brûlant, au lieu de 45 et 65', '55 % de dégâts puis 85 % en brûlant'], court: '55 et 85 %' },
  givre: { dit: (r) => 'Les monstres touchés avancent ' + [25, 30, 35][r - 1] + ' % moins vite, sauf les boss.', aide: () => TS_MOTS.givre[2], plein: ['', '30 % moins vite', '35 % moins vite'], court: '35 %' } };
/* la ligne doree : ce que donnent les rangs qui restent */
const tsSuite = (id, r) => (!r ? '' : r >= TS_RANG_MAX ? 'Rang maximum.' : 'Au rang ' + (r + 1) + ' : ' + TS_RANGS[id].plein[r] + '.' + (r < TS_RANG_MAX - 1 ? ' Au rang ' + TS_RANG_MAX + ' : ' + TS_RANGS[id].court + '.' : ''));
const TS_AT = { cle: null, spe: null }, tsNomSpe = (id) => AT2.spes.find((x) => x.id === id).nom;
const tsImg = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">', tsImgTour = (nt, ch) => tsImg((ch ? 'arbalete-chateau-' : 'tour-palier-') + Math.min(12, tsPalier(nt))) /* (au chateau, on voit l'arbalete de l'angle, pas la tour) */, tsManque = (p) => (S_.kamas < p ? '<small>Il manque ' + fmt(p - S_.kamas) + ' kamas</small>' : '');
const tsPrixSuivant = () => TSP.prixSpe[Math.min(tsNbSpes(), TSP.prixSpe.length - 1)];
function tsCadreTour(cle) {
  const t = tsTour(cle), nt = t.nt, prix = tsPrix(nt + 10), libre = !/^ch:/.test(cle), por = TSP.portee[Math.min(5, tsPalier(nt)) - 1], porP = TSP.portee[Math.min(5, tsPalier(nt + 10)) - 1], plus = libre && porP > por, p = tsPalier(nt + 10);
  const fig = (n, r) => '<figure>' + tsImgTour(n, !libre) + '<span>Niveau ' + n + '<small>' + tsFourchette(n) + ' dégâts' + (plus ? '<br>Portée ' + enCases(r) + ' cases' : '') + '</small></span></figure>';
  const max = tsPlafond(), aide = '<p class="mt-note">Une tour ne dépasse pas ton palier ' + aideQ('Tu en es aux vagues ' + (max - 9) + ' à ' + max + ' : tes tours montent jusqu\'au niveau ' + max + '. Le palier suivant ouvre dix niveaux de plus.') + '</p>';
  if (nt >= max && max >= vaguesOuvertes()) return '<div class="mt-tour fini">' + fig(nt, por) + '<div class="mt-act"><b>Ta tour est au maximum</b>' + aide + '</div></div>'; /* (dernier palier du jeu) */
  if (nt >= max) return '<div class="mt-tour">' + fig(nt, por) + '<i class="mt-fl">➜</i>' + fig(nt + 10, porP) + '<div class="mt-act"><b>Au maximum de ton palier</b><span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'La suite à la vague\u00a0' + (max + 1) + '</span>' + aide + '</div></div>';
  return '<div class="mt-tour">' + fig(nt, por) + '<i class="mt-fl">➜</i>' + fig(nt + 10, porP) + '<div class="mt-act"><b>' + (p <= TOURS_P.noms.length ? 'Prochaine allure : ' + TOURS_P.noms[p - 1] : 'Niveau ' + (nt + 10)) + '</b><button class="btn kamas" data-ameliorer-tour="' + cle + '"' + (S_.kamas < prix ? ' disabled' : '') + '>Améliorer · ' + fmt(prix) + ' ' + KAMA + '</button>' + tsManque(prix) + '<p class="mt-note">Dégâts par flèche, selon la vague ' + aideQ('Une tour de niveau ' + nt + ' est faite pour les vagues ' + (nt - 9) + ' à ' + nt + ' : ' + fmt(Math.round(tsDegDebut(nt))) + ' dégâts à la vague ' + (nt - 9) + ', puis un peu plus à chaque vague, jusqu\'à ' + fmt(tsDegNiv(nt)) + ' à la vague ' + nt + '.') + '</p></div></div>';
}
function tsCadreArb() {
  const a = AMELIOS.find((x) => x.id === 'arbalete'), n = niv('arbalete'), fini = n >= a.couts.length, im = (k) => tsImg((typeof CHATEAU2 !== 'undefined' && CHATEAU2 ? 'arbalete-toit-' : 'arbalete-niv-') + k), fig = (k) => '<figure>' + im(k) + '<span>Niveau ' + k + '<small>' + tsArbFourchette(k - 1) + ' dégâts<br>Portée ' + enCases([7, 8, 9.5, 10.5, 12, 13][k - 1]) + ' cases</small></span></figure>';
  const nt = tsMeilleure(), suit = nt && window.tsDegArb(5, 0) > window.tsSolArb(5) ? '<p class="mt-note">Elle suit ta meilleure tour ' + aideQ('Tu n\'as rien à payer : quand ta meilleure tour monte de niveau, l\'arbalète monte avec elle. Au niveau 6, un carreau fait 25 % de dégâts de plus qu\'une flèche de cette tour (au niveau 5, autant), et elle tire presque deux fois plus vite.') + '</p>' : '';
  if (fini) { /* (31/12/2026, « 150 dégâts ? », Mathieu, avec des tours de niveau 70 à la vague 94 : tant que ses tours sont trop basses, l'arbalète garde ses 150 dégâts d'avant ; on dit maintenant à partir de quel niveau elle monte) */
    let k = nt + 10; while (k < 200 && Math.round(tsDegNiv(k) * TSP.arb) <= tsArbDeg(5, 0)) k += 10;
    const monte = suit ? '' : '<p class="mt-note">Elle monte avec ta meilleure tour : ' + fmt(Math.round(tsDegNiv(k) * TSP.arb)) + ' dégâts avec une tour de niveau ' + k + ' ' + aideQ('Un carreau fait 25 % de dégâts de plus qu\'une flèche de ta meilleure tour' + (nt ? ', qui est au niveau ' + nt : '') + ', et jamais moins de ' + window.tsSolArb(5) + '. Tu n\'as rien à payer sur l\'arbalète : améliore une seule tour, et elle suit.') + '</p>';
    return '<div class="mt-tour fini">' + fig(n) + '<div class="mt-act"><b>Ton arbalète est au maximum</b>' + suit + monte + '</div></div>'; }
  const prix = a.couts[n], req = nivRequis(a, n), trop = niveau(S_.xp) < req && !MODE_TEST;
  return '<div class="mt-tour">' + (n ? fig(n) : '<figure>' + im(1) + '<span>Pas encore construite</span></figure>') + '<i class="mt-fl">➜</i>' + fig(n + 1) + '<div class="mt-act"><b>' + (n ? 'Une arbalète plus forte' : 'Sur le toit de ta grange') + '</b>' + (trop ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + req + '</span>' : '<button class="btn kamas" data-ts-arb' + (S_.kamas < prix ? ' disabled' : '') + '>' + (n ? 'Améliorer' : 'Construire') + ' · ' + fmt(prix) + ' ' + KAMA + '</button>' + tsManque(prix)) + suit + '</div></div>';
}
/* les cinq cases, puis la ligne qui explique celle qu'on touche ; etat(id) : 'on', 'la', '' ou 'non' (pas encore ouvert) */
function tsCases(ulti, etat, prixTxt, bouton, rang) { /* rang(id) : 0 a 3, pour les specialisations d'une tour */
  const L = Object.keys(TS_MOTS); if (!L.includes(TS_AT.spe)) TS_AT.spe = L.find((id) => etat(id) === 'on') || L[0]; const v = TS_AT.spe, M = TS_MOTS[v], nom = (id) => (ulti ? AT2.spes.find((x) => x.id === id).ulti : tsNomSpe(id));
  return '<div class="hdv-section" style="margin:0">' + (ulti ? 'Son tir spécial, une fois par vague' : 'Sa spécialisation : une seule active à la fois') + '</div><div class="mt-sp">' + L.map((id) => { const e = etat(id); return '<button class="mt-c ' + e + (id === v ? ' vu' : '') + '" data-ts-voir="' + id + '">' + tsImg('at-spe-' + id + '-v2') + '<b>' + nom(id) + '</b><small>' + TS_MOTS[id][ulti ? 5 : 0] + '</small>' + (rang ? '<span class="mt-rg" aria-hidden="true">' + [1, 2, 3].map((k) => '<i' + (k <= rang(id) ? ' class="p"' : '') + '></i>').join('') + '</span>' : '') + '<em>' + (e === 'on' ? '✓ Active' + (rang ? ', rang ' + rang(id) : '') : e === 'la' ? 'À toi' + (rang ? ', rang ' + rang(id) : '') : prixTxt) + '</em></button>'; }).join('') +
    '</div><div class="mt-dit"><span><b>' + nom(v) + ' :</b> ' + (rang ? TS_RANGS[v].dit(Math.max(1, rang(v))) + ' ' + aideQ(TS_RANGS[v].aide(Math.max(1, rang(v))) + ' Elle a trois rangs : chacun la renforce, au prix de ta prochaine spécialisation.') + (rang(v) ? '<em class="mt-suite">' + tsSuite(v, rang(v)) + '</em>' : '') : M[3] + ' ' + aideQ(M[4])) + '</span><div>' + bouton(v, etat(v)) + '</div></div>';
}
function tsSpesTour(cle) {
  const t = tsTour(cle), p = tsPrixSuivant(), at = atelierToursBati(), trop = !at && niveau(S_.xp) < TSP.atelier.niv;
  return tsCases(false, (id) => (t.spe === id ? 'on' : t.spes.includes(id) ? 'la' : at ? '' : 'non'), at ? fmt(p) + ' ' + tsImg('kama') : '', (id, e) => (e === 'on' ? (tsRang(t, id) < TS_RANG_MAX ? '<button class="btn kamas" data-ts-rang="' + id + '"' + (S_.kamas < p ? ' disabled' : '') + '>Passer au rang ' + (tsRang(t, id) + 1) + ' · ' + fmt(p) + ' ' + KAMA + '</button>' + tsManque(p) : '') + '<button class="btn discret" data-ts-choisir="">Retirer</button>' : e === 'la' ? '<button class="btn kamas" data-ts-choisir="' + id + '">Choisir</button>'
    : at ? '<button class="btn kamas" data-ts-acheter="' + id + '"' + (S_.kamas < p ? ' disabled' : '') + '>Acheter · ' + fmt(p) + ' ' + KAMA + '</button>' + tsManque(p) : trop ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + TSP.atelier.niv + '</span>' : '<button class="btn kamas" data-hdv-onglet="construire">Construire l\'atelier des tours</button>'), (id) => tsRang(t, id));
}
function tsUltis() {
  const A = at2(), a = A.speNiv >= 5, ouvert = aChateau() && atelierToursBati() && niv('arbalete') > 0, p = TSP.prixUlti;
  return tsCases(true, (id) => (a && ouvert ? (A.spe === id ? 'on' : 'la') : 'non'), '', (id, e) => (e === 'on' ? '' : e === 'la' ? '<button class="btn kamas" data-ts-ulti-choix="' + id + '">Choisir</button>'
    : !aChateau() ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Avec le château</span>' : !niv('arbalete') ? '<span class="gr-aide">Construis d\'abord l\'arbalète</span>' : !atelierToursBati() ? '<button class="btn kamas" data-hdv-onglet="construire">Construire l\'atelier des tours</button>'
      : '<button class="btn kamas" data-ts-ulti' + (S_.kamas < p ? ' disabled' : '') + '>Débloquer les 5 · ' + fmt(p) + ' ' + KAMA + '</button>' + tsManque(p)));
}
function ouvrirMesTours(cle) {
  const L = tsCles(); if (cle && cle !== TS_AT.cle) TS_AT.spe = null; if (cle) TS_AT.cle = cle; if (TS_AT.cle !== 'arb' && !L.includes(TS_AT.cle)) { TS_AT.cle = L[0] || 'arb'; TS_AT.spe = null; }
  const k = TS_AT.cle, arb = k === 'arb', bout = (c, im, nom) => '<button aria-pressed="' + (c === k) + '" data-ts-onglet="' + c + '">' + im + '<span>' + nom + '</span></button>', pv = arb ? 'grange' : /^ch:/.test(k) ? 'grange' : 'tour:' + k;
  const n = Math.max(1, niv('arbalete')), vides = Math.max(0, TOURS_MAX - L.length), fl = '<span>' + fmt(S_.fleches) + ' flèche' + (S_.fleches > 1 ? 's' : '') + ' en réserve</span>';
  ouvrirModale('tours', entete('Tes tours') + '<div class="mt"><div class="mt-on">' + L.map((c, i) => bout(c, tsImgTour(tsTour(c).nt, /^ch:/.test(c)), 'Tour ' + (i + 1))).join('') + Array.from({ length: vides }, (_, i) => '<div>Tour ' + (L.length + i + 1) + '<br>à construire</div>').join('') + bout('arb', tsImg('arbalete-niv-' + n), 'Arbalète') + '</div>' +
    (enRuine(pv) || degatsBat(pv) ? artPv(pv) : '') + (arb ? tsCadreArb() + tsUltis() : tsCadreTour(k) + tsSpesTour(k)) +
    '<div class="mt-bas">' + fl + (arb || /^ch:/.test(k) ? (aChateau() ? '<button class="btn discret mini" data-ts-grange>Le château</button>' : '') : '<button class="btn discret mini" data-demonter-tour="' + k + '" title="La moitié de ce qu\'elle a coûté t\'est rendue">Démonter</button>') + '</div></div>');
}
{ const av = ouvrirTour; ouvrirTour = function (p) { if (!tsIci() || !S_.tsp) return av.apply(this, arguments); ouvrirMesTours(p.id); }; }
{ const av = ouvrirAtelierTours; ouvrirAtelierTours = function () { if (!tsIci() || !S_.tsp) return av.apply(this, arguments); ouvrirMesTours(TS_AT.cle === 'arb' ? tsCles()[0] : null); }; }
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ts-onglet],[data-ts-voir],[data-ts-acheter],[data-ts-rang],[data-ts-choisir],[data-ts-ulti],[data-ts-ulti-choix],[data-ts-arb],[data-ts-grange],[data-ts-chateau]'); if (!b || b.disabled || !tsIci() || !S_.tsp) return; const d = b.dataset;
  if (b.hasAttribute('data-ts-grange')) { ouvrirGrange(); return; } if (b.hasAttribute('data-ts-chateau')) { ouvrirMesTours(tsCles()[0]); return; }
  if (d.tsOnglet) { ouvrirMesTours(d.tsOnglet); return; } if (d.tsVoir) { TS_AT.spe = d.tsVoir; ouvrirMesTours(); const l = document.querySelector('#carte .mt-dit'); if (l) l.scrollIntoView({ block: 'nearest' }); return; } /* (au telephone, la ligne qui explique est sous les cases) */
  if (combat) { toast('Pas pendant une vague.'); return; } const A = at2(), t = TS_AT.cle === 'arb' ? null : tsTour(TS_AT.cle);
  if (b.hasAttribute('data-ts-arb')) { ACTIONS.amelio('arbalete'); ouvrirMesTours('arb'); return; }
  if (d.tsAcheter) { const p = tsPrixSuivant(); if (!t || t.spes.includes(d.tsAcheter) || S_.kamas < p) return; S_.kamas -= p; const c = caseTour(TS_AT.cle); if (c) c.prixPaye = (c.prixPaye || 0) + p; t.spes.push(d.tsAcheter); t.spe = d.tsAcheter; son('quete'); toast('Tour ' + tsNum(TS_AT.cle) + ' : ' + tsNomSpe(t.spe).toLowerCase() + '. Elle est à toi, tu en changes quand tu veux.', 'or'); }
  else if (d.tsRang) { const p = tsPrixSuivant(), id = d.tsRang, g = tsRang(t, id); if (!t || !g || g >= TS_RANG_MAX || t.spe !== id || S_.kamas < p) return; S_.kamas -= p; const c = caseTour(TS_AT.cle); if (c) c.prixPaye = (c.prixPaye || 0) + p; (t.rg = t.rg || {})[id] = g + 1; son('quete'); toast('Tour ' + tsNum(TS_AT.cle) + ' : ' + tsNomSpe(id).toLowerCase() + ', rang ' + (g + 1) + '.', 'or'); }
  else if (b.hasAttribute('data-ts-choisir')) { if (!t) return; t.spe = d.tsChoisir && t.spes.includes(d.tsChoisir) ? d.tsChoisir : null; son('niveau'); }
  else if (b.hasAttribute('data-ts-ulti')) { if (S_.kamas < TSP.prixUlti || A.speNiv >= 5) return; S_.kamas -= TSP.prixUlti; A.speNiv = 5; A.spe = TS_AT.spe || AT2.spes[0].id; son('quete'); toast('Le tir spécial de l\'arbalète est prêt : son bouton est à côté de tes sorts, une fois par vague.', 'or'); }
  else if (d.tsUltiChoix) { if (A.speNiv < 5) return; A.spe = d.tsUltiChoix; son('niveau'); }
  rendreHaut(); sauver(); ouvrirMesTours();
});
/* TES TOURS DANS « AMELIORER », RUBRIQUE DEFENSE (01/01/2027, « dans ameliorer rubrique defense, je retrouve pas les tours, c'est dommage », Mathieu) : une ligne par tour, son niveau,
   ce que donne le suivant et le bouton pour le payer sans quitter l'HDV ; les specialisations restent dans la fenetre « Tes tours ». tsPretes : 1 si une tour peut monter tout de suite (la pastille) */
window.tsPretes = () => (tsIci() && S_.tsp && tsCles().some((c) => { const t = tsTour(c); return t && t.nt + 10 <= tsPlafond() && S_.kamas >= tsPrix(t.nt + 10); }) ? 1 : 0);
window.tsCarteHdv = () => {
  const L = tsIci() && S_.tsp ? tsCles().filter((c) => tsTour(c)) : []; if (!L.length) return ''; const max = tsPlafond(), fin = max >= vaguesOuvertes(), ch = aChateau();
  return '<div class="amel"><img class="a-ico" src="assets/icones/' + (ICONES.tour || 'tour') + '.png?v=' + VERSION_MODELES + '" alt=""><h3>Tes tours</h3><div class="a-niv"><span>' + (ch ? 'les 4 tours du château' : L.length + ' sur ' + TOURS_MAX + ' construite' + (L.length > 1 ? 's' : '')) + '</span></div><p class="a-desc">Elles tirent sur les monstres des vagues et sur les voleurs de VSA.</p><div class="ts-hdv">' + L.map((c) => {
    const t = tsTour(c), nt = t.nt, plein = nt >= max, prix = tsPrix(nt + 10);
    return '<div>' + tsImgTour(nt, ch) + '<span><b>Tour ' + tsNum(c) + ', niveau ' + nt + '</b><small>' + (plein ? tsFourchette(nt) + ' dégâts par flèche' : fmt(tsDegNiv(nt)) + ' → <i>' + fmt(tsDegNiv(nt + 10)) + '</i> dégâts par flèche') + '</small>' + (!plein && S_.kamas < prix ? '<small class="a-manque">Il manque ' + fmt(prix - S_.kamas) + ' kamas</small>' : '') + '</span>' +
      (plein ? '<em>' + (fin ? 'Au maximum' : picto('cadenas', GRIS_PICTO) + 'La suite à la vague\u00a0' + (max + 1)) + '</em>' : '<button class="btn kamas" data-ts-hdv="' + c + '"' + (S_.kamas < prix ? ' disabled' : '') + '>Niveau ' + (nt + 10) + ' · ' + fmt(prix) + ' ' + KAMA + '</button>') + '</div>'; }).join('') +
    '</div><div class="a-achat"><button class="btn discret" data-ts-onglet="' + L[0] + '">Voir leurs spécialisations</button></div></div>'; };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ts-hdv]'); if (!b || b.disabled || !tsIci() || !S_.tsp) return; ACTIONS.ameliorerTour(b.dataset.tsHdv, true); ouvrirHdv('ameliorer'); });
{ const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = `.ts-hdv{grid-column:1/-1;display:grid;gap:6px;margin-top:10px}.ts-hdv>div{display:flex;align-items:center;gap:10px;padding:7px 10px;border:2px solid #7b502b;border-radius:12px;background:#43270f}.ts-hdv img{width:44px;height:48px;object-fit:contain;flex:none}.ts-hdv>div>span{flex:1 1 0;min-width:0;display:grid;gap:1px}.ts-hdv b{font:800 .95rem/1.2 var(--f-texte);color:#fff3da}.ts-hdv small{font:700 .84rem/1.25 var(--f-texte);color:#dfc29a}.ts-hdv small i{font-style:normal;font-weight:900;color:#98df7c}.ts-hdv small.a-manque{color:#ffb59c}.ts-hdv em{display:inline-flex;align-items:center;gap:5px;flex:none;font:800 .84rem/1.2 var(--f-texte);font-style:normal;color:#dfc29a}.ts-hdv em svg.pc{width:16px;height:16px}.ts-hdv .btn{flex:none;font-size:.92rem;padding:8px 12px}.ts-hdv .btn img{width:18px;height:18px}
@media (max-width:620px){.ts-hdv>div{flex-wrap:wrap;gap:6px 10px}.ts-hdv>div>span{flex:1 1 calc(100% - 60px)}.ts-hdv .btn,.ts-hdv em{margin-left:auto}}`; document.head.appendChild(st); }
/* la fiche du chateau : la ligne des tours ouvre la fenetre */
{ const av = ouvrirGrange; ouvrirGrange = function () { const r = av.apply(this, arguments); if (!tsIci() || !S_.tsp || modaleOuverte !== 'grange') return r; const i = $('carte').querySelector('.gr-amel img[src*="icones/tour.png"]'), l = i && i.closest('.gr-amel'); if (!l || !aChateau()) return r;
    const s = l.querySelector('span'), L = tsToutes().map((t) => t.nt), a = l.querySelector('.gr-aide'), v = l.querySelector('[data-at-ouvrir]'); if (s) s.textContent = 'Les 4 tours, niveau ' + (Math.min(...L) === Math.max(...L) ? L[0] : Math.min(...L) + ' à ' + Math.max(...L)); if (a) a.remove(); if (v) v.remove();
    const b = document.createElement('button'); b.className = 'btn kamas'; b.dataset.tsChateau = ''; b.textContent = 'Améliorer'; l.appendChild(b); return r; }; }

/* ---------- PLUS AUCUNE FLECHE SPECIALE A FABRIQUER (28/12/2026, « ok » de Mathieu : « Je retire les fleches ardentes, les fleches de suie, la bombe de suie, le charbon de suie et les
   carreaux d'acier, stock rembourse ») : le stock est rendu en kamas, au prix des ressources de la recette. Le charbon de suie donnait du charbon de bois : celui-la reste ---------- */
const TS_RENDRE = [['acier', 'carreaux d\'acier', 30, [['plume', 10], ['laine', 6], ['soie_arakne', 1], ['ecorce_abraknyde', 1], ['ecaille_drag', 2]]], ['bottesArdentes', 'flèches ardentes', 1, [['cire_cave', 6], ['plume', 10], ['ecorce_abraknyde', 2]]],
  ['bottesSuie', 'flèches de suie', 1, [['suie_grasse', 6], ['plume', 10], ['os_chafer', 4]]], ['bombesSuie', 'bombes de suie', 2, [['suie_grasse', 5], ['dent_bwork', 2], ['laine', 4]]], ['fsp', 'flèches spéciales', 1, [['plume', 100], ['laine', 40], ['couenne', 10]]]];
/* (31/12/2026, « la tour de dinomight, tu la repasses au niveau 120, et tu lui rembourses les 3,2 millions », Mathieu) : achetee avant que le palier du joueur ne soit la limite (tsPlafond). Une seule fois,
   faite par le jeu a l'ouverture de sa partie : corriger la sauvegarde pendant qu'il joue serait ecrase par sa page */
const TS_TROP_HAUT = { compte: '3abc39ff-8765-4cdd-afba-9abd494d370a', max: 120 };
function tsRamener() {
  if (MODE_TEST || enAccueil || enLigneSv.compte !== TS_TROP_HAUT.compte || !S_.tsp || S_.tsp.r130) return false; const L = (S_.tsp.ch || []).filter((t) => t && t.nt > TS_TROP_HAUT.max); if (!L.length) return false; let rendu = 0;
  L.forEach((t) => { while (t.nt > TS_TROP_HAUT.max) { rendu += tsPrix(t.nt); t.nt -= 10; } }); S_.tsp.r130 = rendu; S_.kamas += rendu; sauver(); construireTours(); majBarresBat(); rendreHaut();
  toast('Ta tour de niveau 130 revient au niveau 120, le maximum pour le moment : ' + fmt(rendu) + ' kamas te sont rendus.', 'or'); return true;
}
function tsRembourser() {
  if (MODE_TEST || !S_.tsp) return false; if (S_.botteP12) { const k = S_.botteP12 === 'ardente' ? 'bottesArdentes' : 'bottesSuie'; S_[k] = (S_[k] || 0) + 1; S_.botteP12 = null; } let total = 0;
  TS_RENDRE.forEach(([k, nom, par, il]) => { const O = k === 'fsp' ? S_.at2 : S_, n = (O && O[k]) || 0; if (!(n > 0)) return; total += n * il.reduce((t, [id, q]) => t + q * prix(id), 0) / par; O[k] = 0; });
  S_.acierCharge = false; if (!total) return false; total = Math.round(total); S_.kamas += total; S_.tsp.stock = (S_.tsp.stock || 0) + total; sauver(); rendreHaut(); toast('Il n\'y a plus de flèches spéciales ni de carreaux d\'acier à fabriquer : ton stock t\'est remboursé, ' + fmt(total) + ' kamas.', 'or'); return true;
}
/* les textes et les recettes du jeu qui parlent encore des carreaux d'acier : remis comme avant hors de ce compte */
const TS_TEXTES = { recette: null, r: [] };
function tsSansFleches(oui) {
  const L = RECETTES_ATELIER, i = L.findIndex((x) => x.id === 'acier'); if (oui && i >= 0) TS_TEXTES.recette = L.splice(i, 1)[0]; else if (!oui && i < 0 && TS_TEXTES.recette) L.unshift(TS_TEXTES.recette);
  if (!oui) { TS_TEXTES.r.forEach(([o, k, v]) => { o[k] = v; }); TS_TEXTES.r = []; return; } if (TS_TEXTES.r.length) return;
  const met = (o, k, v) => { if (!o) return; TS_TEXTES.r.push([o, k, o[k]]); o[k] = v; }, A = AMELIOS.find((x) => x.id === 'arbalete'), T0 = AMELIOS.find((x) => x.id === 'atelier');
  met(A, 'desc', A.desc.replace(', et elle tire les carreaux d\'acier de l\'atelier quand tu les charges', '')); met(T0, 'desc', 'L\'établi sous l\'appentis : tu y fabriques avec les ressources de ta grange, le bouclier de carapace qui protège ta grange pendant une vague, des torches, des lanternes. Il prend une case d\'herbe libre, près de la grange.');
  met(PALIERS_BAT.arbalete, 6, PALIERS_BAT.arbalete[6].replace(', et les carreaux d\'acier de l\'atelier', '')); met(GAINS.arbalete.neufs, 6, []); met(GAINS.atelier, 'stats', [['etoile', 'Fabrication', ['', 'bouclier de carapace, torches, lanternes'], (x) => x]]);
}
