'use strict';
/* LE PASSE DE COMBAT DE LA SEMAINE (22/12/2026, « a acheter toutes les semaines : il faut accomplir des choses chaque jour, chaque chose rapporte des points comme les passes
   de combat qu'on retrouve dans les autres jeux », puis « en faisant des activites en jeu, chaque semaine tu debloques une liste, un peu comme les succes », Mathieu ;
   modele : Throne and Liberty). Sur son compte seulement (passIci).
   - la semaine va du samedi 0 h au vendredi soir, comme l'ile des boss et le laboratoire (semaineDonjon) ; quatre listes a theme tournent ;
   - les missions : 4 par jour (100 points), 8 par semaine (1 600 points, et des pepites d'or pour tout le monde) ; PDC.niveaux niveaux de PDC.pas points ;
   - deux lignes de recompenses : gratuite, et premium (PDC.prix pepites, pour la semaine en cours) ;
   - ce qui est gagne ne se perd pas : au changement de jour les points finis sont comptes, au changement de semaine les recompenses atteintes sont donnees.
   Au compte : S_.ogr.pdc = { sem, L (le meilleur niveau du compte au debut), S: [les missions de la semaine], jour, J: [celles du jour], pts, prem, g: { niveau: 1 }, p: { niveau: 1 },
   b: { emplacement: les compteurs deja lus de ce perso }, dj: le dernier jour ou les defis ont ete comptes } ; une mission : { c, n: le but, t: les points, o: les pepites, f: fait, r: prise }. */
const PDC = { prix: 150, /* (120 avant le 31/12/2026, « passe-le a 150 pepites par semaine », Mathieu) */ niveaux: 20, pas: 100, nivMin: 10, onglet: 'jour', vu: null, pretVu: null, niv: null };
/* ce qu'on peut demander : [le texte, l'icone, le niveau, la condition] */
const PDC_FAIRE = {
  recoltes: ['Récolte {n} cultures', 'ble', 1], plantes: ['Plante {n} graines', 'fraise', 1], arrosages: ['Arrose {n} semis', 'arrosoir', 1], ventes: ['Vends {n} fois à l\'HDV', 'kama', 1],
  laines: ['Récolte {n} laines', 'laine', 1, () => S_.bouftous.length > 0], repas: ['Nourris tes Bouftous {n} fois', 'auge', 1, () => S_.bouftous.length > 0], tofusChasses: ['Chasse {n} Tofus', 'tofu', 1],
  monstres: ['Abats {n} monstres', 'chafer', 1], vagues: ['Gagne {n} vague{s}', 'arbalete', 1], pots: ['Bois {n} pot{s} en combat ou sur ta ferme', 'pot-grand', 1],
  revanches: ['Refais {n} boss déjà battu{s}', 'bouftou-royal', 20], revanchesDures: ['Bats {n} boss en difficile', 'moon', 40], arenes: ['Entre {n} fois dans l\'Arène', 'ile-arene', 30], areneVagues: ['Tiens {n} vagues dans l\'Arène', 'ile-arene', 30],
  ileBossEssais: ['Affronte {n} fois le boss de l\'île', 'ile-boss', 20], labo: ['Bats le Docteur du laboratoire', 'ile-labo', 70], peche: ['Pêche {n} poissons', 'poisson-carpe', 100, () => ((S_.peche || {}).total || 0) > 0],
  fabs: ['Fabrique {n} fois à l\'atelier', 'atelier', 1, () => niv('atelier') > 0], runes: ['Utilise {n} rune{s} de forgemagie', 'rune-forge', 50, () => niv('forgemagie') > 0 || runes().forge > 0], concasses: ['Concasse {n} pièces', 'concasseur', 60, () => niv('concasseur') > 0],
  caresses: ['Caresse ton gardien {n} fois', 'newton', 60, () => !!S_.gardien], defisJours: ['Fais les 3 défis du jour, {n} jours', 'opt-objectifs', 1], defis: ['Fais les 3 défis du jour', 'opt-objectifs', 1],
  /* (31/12/2026 : ce que la semaine demande en plus, compté par le passe lui-même ou par un compteur ajouté au jeu) */
  arene25: ['Tiens 25 vagues dans l\'Arène, {n} fois', 'ile-arene', 30], donjons: ['Bats {n} boss de fin de donjon', 'ile-labo', 100], cristaux: ['Utilise {n} cristaux runiques', 'rune-cristal', 90, () => runes().cristal > 0 || Object.keys(S_.cristaux || {}).length > 0],
  kamasVentes: ['Vends pour {k} de kamas', 'kama', 1], depenses: ['Dépense {k} de kamas', 'pack-bourse', 1] };
/* la précision qui suit, dans la liste de la semaine */
const PDC_PLUS = { vagues: ', déjà gagnées comprises', revanches: ', en difficile aussi' };
/* les missions du jour : les defis, puis trois tirees au sort, les memes toute la journee ([la chose, le but au niveau 100]) */
const PDC_JOUR = { defis: 40, autre: 20, L: [['recoltes', 25], ['plantes', 25], ['arrosages', 20], ['ventes', 5], ['monstres', 40], ['vagues', 1], ['laines', 5], ['tofusChasses', 3], ['revanches', 1], ['arenes', 1], ['caresses', 1], ['peche', 3], ['pots', 1]] };
/* LES LISTES DE LA SEMAINE (31/12/2026, « défis de la semaine trop faciles », avec ses chiffres : 500 monstres, 16 vagues, 30 boss déjà battus, 20 en difficile, 25 vagues dans l'Arène 3 fois, 100 Tofus, 1 500 graines,
   100 pots, 3 boss de donjon, 5 millions de ventes, puis 15 runes, 5 cristaux, 4 millions dépensés, Mathieu). Dix défis à 200 points : avec les missions du jour (700 points la semaine), sept suffisent pour finir le passe.
   [la chose, le but au niveau 100, les points, les pépites] ; les pépites font 80 par liste, comme avant. Une liste déjà tirée reste la même jusqu'au samedi. Relevé de ses six persos sur cinq semaines, pour situer :
   2 800 à 10 500 monstres, 63 à 173 vagues, 11 à 74 boss refaits, 320 à 800 Tofus, 1 300 à 2 300 graines, 62 à 420 pots, 3 à 23 runes */
const PDC_THEMES = [
  { nom: 'La grande moisson', ico: 'ble', L: [['plantes', 1500, 200, 10], ['recoltes', 1500, 200, 10], ['arrosages', 1200, 200, 5], ['laines', 1500, 200, 5], ['kamasVentes', 5e6, 200, 10], ['depenses', 4e6, 200, 10], ['tofusChasses', 150, 200, 5], ['monstres', 2000, 200, 5], ['vagues', 30, 200, 10], ['defisJours', 6, 200, 10]] },
  { nom: 'La semaine de chasse', ico: 'moon', L: [['monstres', 2000, 200, 5], ['vagues', 30, 200, 5], ['revanches', 30, 200, 10], ['revanchesDures', 20, 200, 10], ['arene25', 3, 200, 10], ['tofusChasses', 150, 200, 5], ['plantes', 1500, 200, 10], ['pots', 100, 200, 5], ['donjons', 3, 200, 10], ['kamasVentes', 5e6, 200, 10]] },
  { nom: 'Le tour des îles', ico: 'ile-boss', L: [['donjons', 3, 200, 10], ['arene25', 3, 200, 10], ['ileBossEssais', 5, 200, 10], ['revanches', 30, 200, 10], ['revanchesDures', 20, 200, 10], ['monstres', 2000, 200, 5], ['vagues', 30, 200, 5], ['pots', 100, 200, 5], ['peche', 40, 200, 5], ['depenses', 4e6, 200, 10]] },
  { nom: 'La semaine des artisans', ico: 'atelier', L: [['runes', 15, 200, 10], ['cristaux', 5, 200, 10], ['depenses', 4e6, 200, 10], ['kamasVentes', 5e6, 200, 10], ['concasses', 40, 200, 10], ['fabs', 15, 200, 5], ['plantes', 1500, 200, 5], ['laines', 1500, 200, 5], ['vagues', 30, 200, 5], ['revanches', 30, 200, 10]] }];
const PDC_SECOURS = [['tofusChasses', 150], ['plantes', 1500], ['kamasVentes', 5e6], ['recoltes', 1500], ['monstres', 2000], ['arrosages', 1200], ['ventes', 60], ['pots', 100], ['vagues', 30], ['defisJours', 6]]; /* (ce qui remplace une mission pas encore ouverte au compte) */
/* les recompenses, niveau par niveau (kamas : au niveau 100, au prorata du niveau comme le calendrier) */
const PDC_GRATUIT = [['kamas', 15000], ['pot', 'grand', 3], ['pep', 5], ['kamas', 20000], ['coffreP', 'rare'], ['pot', 'citron', 2], ['boucliersVsa', 1], ['kamas', 25000], ['pot', 'menthe', 2], ['bon', 'xp', 50], ['pep', 5], ['pot', 'fraise', 2], ['kamas', 30000], ['forge', 1], ['coffreP', 'rare'], ['pep', 10], ['pot', 'royale', 1], ['kamas', 40000], ['forge', 1], ['coffreP', 'epique']];
const PDC_PREMIUM = [['pep', 10], ['kamas', 30000], ['forge', 1], ['pot', 'royale', 1], ['coffreP', 'epique'], ['bon', 'pros', 50], ['kamas', 40000], ['pep', 10], ['pot', 'royale', 1], ['coffreP', 'epique'], ['kamas', 50000], ['forge', 2], ['bon', 'xp', 50], ['pep', 10], ['coffreP', 'epique'], ['kamas', 60000], ['pot', 'royale', 2], ['pep', 10], ['forge', 2], ['coffreP', 'legendaire']];

/* ---------- les coffres du passe ---------- */
const pdcCoffre = (r) => 'coffre-' + (typeof lookCoffre === 'function' ? lookCoffre(r) : r); /* (violet pour le legendaire, turquoise pour l'epique, comme a l'ouverture : LOOK_COFFRE, 29k) */
const PDC_COFFRES = { rare: { nom: 'Coffre du passe', q: 'Rare', kamas: [12000, 20000], pots: [['menthe', 'fraise', 'citron'], 2], res: 1, forge: 0.3, piece: 0 }, epique: { nom: 'Coffre du passe épique', q: 'Épique', kamas: [30000, 45000], pots: [['royale'], 1], res: 2, forge: 1, piece: 0.15 },
  legendaire: { nom: 'Coffre du passe légendaire', q: 'Légendaire', kamas: [80000, 120000], pots: [['royale'], 2], res: 3, forge: 2, piece: 1 } };
const pdcKamas = (a) => { const v = kamasGagnes(calKamasNiv(a)); return v >= 1000 ? Math.round(v / 100) * 100 : v; };
COFFRES_SAC.passe = { titre: (d) => (PDC_COFFRES[d.rang] || PDC_COFFRES.rare).nom, rar: (d) => (PDC_COFFRES[d.rang] ? d.rang : 'rare'), image: (d) => pdcCoffre(PDC_COFFRES[d.rang] ? d.rang : 'rare'),
  ouvrir: (d, fin) => { const rar = PDC_COFFRES[d.rang] ? d.rang : 'rare', T0 = PDC_COFFRES[rar], G = S_.grange = S_.grange || {}, cartes = [], k = pdcKamas(calHasard(T0.kamas[0], T0.kamas[1])); S_.pots = S_.pots || {}; /* (sans la Prospection, jamais sur un coffre) */
    S_.kamas += k; cartes.push({ ico: 'kama', n: k, t: 'kamas', son: 'kamas' });
    { const L = T0.pots[0], t = L[Math.floor(Math.random() * L.length)], n = T0.pots[1]; S_.pots[t] = (S_.pots[t] || 0) + n; cartes.push({ ico: 'pot-' + t, n, t: (n > 1 ? POTS[t].court : POTS[t].nom).toLowerCase() }); }
    COFFRES_CAL.ressources.res.slice().sort(() => Math.random() - 0.5).slice(0, T0.res).forEach(([id, a, b]) => { const n = calHasard(a, b); G[id] = (G[id] || 0) + n; cartes.push({ ico: id, n, t: nomRessources(id, n) }); });
    if (T0.forge >= 1 || Math.random() < T0.forge) { const n = Math.max(1, Math.round(T0.forge)); runes().forge = (runes().forge || 0) + n; cartes.push({ ico: 'rune-forge', n, t: n > 1 ? 'runes de forgemagie' : 'rune de forgemagie', son: 'quete' }); }
    if (Math.random() < T0.piece) cartes.push(calPieceRare());
    sauver(); rendreHaut(); rendreGrange(); montrerCoffre(rar, T0.nom, 'Passe de combat', cartes, fin); } };
/* LES BETES : la meme image que dans le bestiaire (30/12/2026, « quand on voit un boss ou un monstre ca affiche encore les anciens visuels », Mathieu) ; le gardien : celui qui est de garde, a son stade. Ailleurs l'ancienne reste, donc rien ne change pour qui n'a pas le nouveau bestiaire */
const PDC_BETES = { chafer: 'chafer', 'bouftou-royal': 'royal', moon: 'moon', tofu: 'tofu' };
function pdcImage(n) { try { const V = window.GARDEVO; if (n === 'newton' && V && V.gevIco) { const l = V.gevActif(); if (l) return V.gevIco(l, V.gevVue(l)); } const M = PDC_BETES[n] && MONSTRES[PDC_BETES[n]]; if (M && /^bx\//.test(M.icone || '')) return 'assets/icones/' + M.icone + '.png?v=' + VERSION_MODELES; } catch (e) { /* l'ancienne */ } return ''; }
const pdcIco = (n) => pdcImage(n) || 'assets/icones/' + n + (/^(pepite|potion|pack|pepipass|passe)/.test(n) ? '.webp' : '.png?v=' + VERSION_MODELES);
function pdcObjet(R) { /* ce qu'on montre : { ico, q, t } */
  if (R[0] === 'pep') return { ico: 'pepite', q: '×' + R[1], t: R[1] + ' pépites d\'or' }; if (R[0] === 'coffreP') { const C = PDC_COFFRES[R[1]]; return { ico: pdcCoffre(R[1]), q: C.q, t: C.nom.replace(/^C/, 'un c') }; }
  if (R[0] === 'kamas') { const v = pdcKamas(R[1]); return { ico: 'kama', q: calCourt(v), t: fmt(v) + ' kamas' }; } return calObjet(R); }
function pdcDonner(R) { if (R[0] === 'pep') pdcPepites(R[1], 'passe de combat'); else if (R[0] === 'coffreP') rangerCoffre('passe', { rang: R[1] }, true); else if (R[0] === 'kamas') S_.kamas += pdcKamas(R[1]); else calDonner(R); }
function pdcPepites(n, quoi) { const o = ogr(), j = o.journal[0]; o.n += n; if (j && j.pourquoi === quoi && secReel() - j.t < 120) j.n += n; else { o.journal.unshift({ t: secReel(), n, pourquoi: quoi }); o.journal.length = Math.min(o.journal.length, 20); } } /* (une seule ligne pour ce qu'on ramasse d'un coup) */

/* ---------- la semaine et le jour ---------- */
const pdcNumero = (sem) => Math.floor(Date.UTC(...String(sem).split('-').map((x, i) => +x - (i === 1 ? 1 : 0))) / 6048e5);
const pdcTheme = (E, d) => PDC_THEMES[(((pdcNumero(E.sem) + (d || 0)) % 4) + 4) % 4];
const pdcOuvert = (c, L) => { const F = PDC_FAIRE[c]; try { return L >= F[2] && (!F[3] || !!F[3]()); } catch (e) { return false; } };
const pdcBut = (n, L) => (n <= 2 ? n : Math.max(2, Math.round(n * (0.35 + 0.65 * Math.min(1, L / 100)))));
/* le but d'un défi de la semaine (31/12/2026, « pour les gens de bas niveau les kamas ça va être dur, les monstres ça change rien ; un juste milieu, mais tiré vers le haut », Mathieu).
   LES KAMAS suivent ce que rapportent les vraies fermes (relevé du 31/12 : environ 50 000 de ventes par heure au niveau 50, 100 000 au 77, 150 000 au 110) : plein but au niveau 115, 3,5 millions au 100, 1,5 million au 70, 620 000 au 50, 170 000 au 30.
   LE RESTE baisse seulement comme le niveau, jusqu'au 100 (moins de champs et des vagues plus petites), les petits comptes (30 vagues, 20 boss) à peine. */
const pdcButSem = (c, n, L) => { const l = Math.max(5, L), k = Math.min(1, l / 100), rond = (v, a) => Math.max(a, Math.round(v / a) * a); if (n >= 1e6) { const v = n * Math.pow(Math.min(1, l / 115), 2.5); return rond(v, v >= 1e6 ? 100000 : v >= 1e5 ? 10000 : 5000); } return n >= 1000 ? rond(n * k, 50) : n >= 100 ? rond(n * k, 10) : pdcBut(n, L); };
const pdcMission = (c, n, t, o, L) => ({ c, n: pdcBut(n, L), t, o: o || 0, f: 0, r: 0 });
function pdcTirerSemaine(E) { const T0 = pdcTheme(E), pris = new Set(T0.L.map(([c]) => c)), libre = PDC_SECOURS.filter(([c]) => !pris.has(c));
  const M = (c, n, t, o) => Object.assign(pdcMission(c, n, t, o, E.L), { n: pdcButSem(c, n, E.L), s: 1 });
  E.S = T0.L.map(([c, n, t, o]) => { if (pdcOuvert(c, E.L)) return M(c, n, t, o); const s = libre.shift(); return s ? M(s[0], s[1], t, o) : null; }).filter(Boolean); }
function pdcTirerJour(E, jour) { let g = [...jour].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7); const alea = () => (g = (g * 1664525 + 1013904223) >>> 0) / 4294967296;
  const L = PDC_JOUR.L.filter(([c]) => pdcOuvert(c, E.L)).map((x) => [alea(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, x]) => x);
  E.jour = jour; E.J = [pdcMission('defis', 1, PDC_JOUR.defis, 0, E.L)].concat(L.map(([c, n]) => pdcMission(c, n, PDC_JOUR.autre, 0, E.L))); }
function pdcEtat() { /* l'etat a jour : une nouvelle semaine solde l'ancienne, un nouveau jour compte les points deja faits */
  if (!passIci()) return null; const o = ogr(), sem = semaineDonjon(), jour = jourDe(tempsReel()); let E = o.pdc;
  if (E && E.sem === sem && E.jour === jour) return E; if (combat || enAccueil) return E || null; /* (on ne change pas de liste en plein combat) */
  if (E && E.sem !== sem) { pdcSolder(E); E = null; }
  if (!E) { E = o.pdc = { sem, L: Math.max(niveau(S_.xp || 0), meilleurAutrePerso()), pts: 0, prem: 0, g: {}, p: {}, b: {}, dj: (o.pdcDj || null) }; pdcTirerSemaine(E); pdcTirerJour(E, jour); pdcBase(E); PDC.niv = null; }
  else if (E.jour !== jour) { const P = E.J.filter((m) => m.f >= m.n && !m.r); P.forEach((m) => { E.pts += m.t; }); if (P.length) toast('Passe de combat : tes ' + P.reduce((t, m) => t + m.t, 0) + ' points d\'hier sont comptés.', 'or'); pdcTirerJour(E, jour); }
  sauver(); return E; }
function pdcSolder(E) { /* la semaine finie : les missions faites, puis toutes les recompenses atteintes */
  E.J.concat(E.S).forEach((m) => { if (m.f >= m.n && !m.r) { m.r = 1; E.pts += m.t; if (m.o) pdcPepites(m.o, 'passe de combat'); } }); const L = pdcPretes(E).map(([l, n]) => pdcPrendre(E, l, n)); if (L.length) { toast('Passe de combat : la semaine est finie, tes ' + L.length + ' récompenses en attente sont dans ton sac.', 'or'); rendreHaut(); } }
/* les compteurs : lus toutes les 2 s, l'ecart depuis la derniere lecture de CE perso avance les missions (rien a brancher dans le jeu) */
const pdcLire = (c) => (c === 'donjons' ? (((S_.donjons || {}).wabbits || {}).fois || 0) + ((S_.repaire || {}).victoires || 0) + ((S_.ambre || {}).victoires || 0) : c === 'peche' ? (S_.peche || {}).total || 0 : c === 'fabs' ? sN('fabs') : ((S_.stats || {})[c]) || 0), PDC_LUS = Object.keys(PDC_FAIRE).filter((c) => !['labo', 'defis', 'defisJours', 'arene25', 'depenses'].includes(c));
function pdcBase(E) { const b = (E.b[empCoffre()] = {}); PDC_LUS.forEach((c) => { b[c] = pdcLire(c); }); return b; }
function pdcCompter(c, n) { const E = ogr().pdc; if (!E || !(n > 0)) return; E.J.concat(E.S).forEach((m) => { if (m.c !== c || m.r || m.f >= m.n) return; m.f = Math.min(m.n, m.f + n); if (m.f >= m.n) toast('Passe de combat : « ' + pdcTexte(m) + ' », c\'est fait. +' + m.t + ' points à récupérer.', 'or'); }); }
const pdcMillions = (n) => (n >= 1e6 ? (n / 1e6).toString().replace('.', ',') + (n >= 2e6 ? ' millions' : ' million') : fmt(n)), pdcArgent = (m) => m.c === 'kamasVentes' || m.c === 'depenses', pdcCompte = (m, v) => (pdcArgent(m) && m.n >= 1e6 ? calCourt(v) : fmt(v));
const pdcTexte = (m) => (PDC_FAIRE[m.c][0] + ((m.s && PDC_PLUS[m.c]) || '')).replace('{k}', pdcMillions(m.n)).replace(' de kamas', m.n < 1e6 ? ' kamas' : ' de kamas').replace('{n}', fmt(m.n)).replace(/\{s\}/g, m.n > 1 ? 's' : '');
function pdcSuivre() { if (!passIci()) { if (document.getElementById('b-passe')) pdcBouton(); return; } if (!gainsOgrIci() || enAccueil || !S_.perso) return; const E = pdcEtat(); if (!E) return; const b = E.b[empCoffre()] || pdcBase(E); let bouge = false;
  PDC_LUS.forEach((c) => { const v = pdcLire(c), d = v - (b[c] || 0); if (d) { b[c] = v; if (d > 0) { pdcCompter(c, d); bouge = true; } } });
  const J = S_.jour; if (J && J.coffre && J.date === E.jour && E.dj !== J.date) { E.dj = ogr().pdcDj = J.date; pdcCompter('defis', 1); pdcCompter('defisJours', 1); bouge = true; }
  if (bouge && modaleOuverte === 'passe-combat') ouvrirPasseCombat(); pdcBouton(); }
setInterval(() => { try { pdcSuivre(); } catch (e) { if (!PDC.dit) { PDC.dit = 1; console.warn('passe de combat', e); } } }, 2000);
{ const rcP = rangerCoffre; rangerCoffre = function (type) { const r = rcP.apply(this, arguments); try { if (type === 'finLabo' && gainsOgrIci() && !(typeof MULTI !== 'undefined' && MULTI.essai)) pdcCompter('labo', 1); } catch (e) { /* rien */ } return r; }; }

/* les kamas dépensés : ce qui quitte la bourse de ce perso, lu 3 fois par seconde. Pas au Casino (miser et perdre n'est pas dépenser), ni quand la partie change ou se recharge ; une Arène tenue 25 vagues compte tout de suite */
const PDC_BOURSE = { S: null, k: 0 };
setInterval(() => { try { const S = S_; if (!S || !passIci() || !gainsOgrIci() || enAccueil || !S.perso) { PDC_BOURSE.S = null; return; } const k = S.kamas || 0, d = PDC_BOURSE.k - k, meme = PDC_BOURSE.S === S; PDC_BOURSE.S = S; PDC_BOURSE.k = k;
  if (meme && d > 0 && lieu !== 'casino' && modaleOuverte !== 'ardoise') pdcCompter('depenses', d);
  const c = combat; if (c && c.arene && !c.dev && c.arene.tenues >= 25 && !c.arene.pdc25) { c.arene.pdc25 = 1; pdcCompter('arene25', 1); } } catch (e) { /* rien */ } }, 350);

/* ---------- prendre ---------- */
const pdcNiveau = (E) => Math.min(PDC.niveaux, Math.floor(E.pts / PDC.pas));
const pdcPretes = (E) => { const L = [], N = pdcNiveau(E); for (let n = 1; n <= N; n++) { if (!E.g[n]) L.push(['g', n]); if (E.prem && !E.p[n]) L.push(['p', n]); } return L; };
const pdcFaites = (E, L) => (L || E.J.concat(E.S)).filter((m) => m.f >= m.n && !m.r);
function pdcPrendre(E, l, n) { const R = (l === 'g' ? PDC_GRATUIT : PDC_PREMIUM)[n - 1]; E[l][n] = 1; const o = pdcObjet(R); pdcDonner(R); return o; }
function pdcApres(L) { sauver(); rendreHaut(); rendreGrange(); try { majPastilleCoffres(); } catch (e) { /* rien */ } son('quete'); ouvrirPasseCombat(); if (L && L.length) pdcMontrer(L); pdcBouton(); }
function pdcMontrer(L) { /* ce qu'on vient de ramasser, regroupe */
  const c = $('carte'), G = []; L.forEach((o) => { const g = G.find((x) => x.t === o.t); if (g) g.k++; else G.push(Object.assign({ k: 1 }, o)); }); const v = c.querySelector('.pdc-butin'); if (v) v.remove(); const coffre = L.some((o) => /coffre|bon de/.test(o.t));
  const e = document.createElement('div'); e.className = 'pdc-butin'; e.setAttribute('role', 'status'); e.innerHTML = '<div><strong>À toi !</strong><div class="pdc-lots">' + G.map((o) => { /* (deux fois la meme chose : un seul total) */ const m = /^×(\d+)$/.exec(o.q || ''), q = m ? '×' + m[1] * o.k : (o.q || '') + (o.k > 1 ? ' ×' + o.k : ''), t = m ? o.t.replace(/^\d+/, m[1] * o.k) : o.t; return '<span><img src="' + pdcIco(o.ico) + '" alt=""><b>' + echapper(q) + '</b><small>' + echapper(t).replace(/ %/g, '\u00a0%') + '</small></span>'; }).join('') + '</div>' + (coffre ? '<p>Les coffres et les bons sont dans ton sac (Perso) : ouvre-les quand tu veux.</p>' : '') + '<button type="button" class="ec-acheter" data-pdc="butin">Super</button></div>'; c.appendChild(e); const b = e.querySelector('button'); if (b) b.focus({ preventScroll: true }); if (L.length > 2) try { confettis(40); } catch (er) { /* rien */ } }
function pdcPremium() { const E = pdcEtat(); if (!E || E.prem || !payerPepito(0, PDC.prix, 'passe de combat premium')) return; E.prem = 1; sauver(); son('niveau'); try { confettis(60); } catch (e) { /* rien */ } const n = pdcPretes(E).length; toast('Ligne premium ouverte jusqu\'à vendredi soir' + (n ? ' : ' + n + ' récompenses t\'attendent déjà.' : '.'), 'or'); if (modaleOuverte === 'boutique') ouvrirBoutique(); else ouvrirPasseCombat(); pdcBouton(); }

/* ---------- la fenetre ---------- */
const pdcDuree = (ms) => { const h = Math.max(0, Math.floor(ms / 36e5)), j = Math.floor(h / 24); return j ? j + ' j ' + (h % 24) + ' h' : h ? h + ' h' : 'moins d\'une heure'; };
const pdcMinuit = () => { const d = new Date(tempsReel()); d.setHours(24, 0, 0, 0); return d.getTime() - tempsReel(); };
function pdcCase(E, l, n) { const R = (l === 'g' ? PDC_GRATUIT : PDC_PREMIUM)[n - 1], o = pdcObjet(R), pris = !!E[l][n], att = pdcNiveau(E) >= n, ferme = l === 'p' && !E.prem, pret = att && !pris && !ferme;
  return '<button type="button" class="pdc-lot ' + (l === 'p' ? 'or' : '') + (pris ? ' pris' : '') + (pret ? ' pret' : '') + (ferme ? ' ferme' : '') + (n % 5 === 0 ? ' grand' : '') + '" data-pdc="lot:' + l + ':' + n + '" data-info="Niveau ' + n + ' : ' + o.t + (ferme ? ' (ligne premium)' : '') + '" aria-label="Niveau ' + n + ' : ' + o.t.replace(/"/g, '') + (pris ? ', déjà pris' : pret ? ', à récupérer' : '') + '"><img src="' + pdcIco(o.ico) + '" alt=""><b>' + (o.q || '') + '</b>' + (pris ? '<i class="pdc-tampon">✓</i>' : ferme ? '<img class="pdc-cadenas" src="assets/icones/cadenas.png" alt="">' : '') + '</button>'; }
function pdcLigne(m, i, l) { const fini = m.f >= m.n; return '<li class="' + (m.r ? 'prise' : fini ? 'finie' : '') + '"><img src="' + pdcIco(PDC_FAIRE[m.c][1]) + '" alt=""><div><b>' + pdcTexte(m) + '</b><span class="pdc-barre"><i style="width:' + (100 * m.f / m.n).toFixed(1) + '%"></i><em>' + pdcCompte(m, m.f) + ' / ' + pdcCompte(m, m.n) + '</em></span></div><span class="pdc-gain">+' + m.t + ' pts' + (m.o ? '<small>+' + m.o + ' ' + PEPITE + '</small>' : '') + '</span>' +
  (m.r ? '<span class="pdc-ok" aria-label="Récupéré">✓</span>' : fini ? '<button type="button" class="pdc-prendre" data-pdc="mission:' + l + ':' + i + '">Récupérer</button>' : '') + '</li>'; }
function ouvrirPasseCombat() {
  const E = pdcEtat(); if (!E) return; const c0 = $('carte'), ici = modaleOuverte === 'passe-combat', p0 = ici && c0.querySelector('.pdc-piste'), x = p0 ? p0.scrollLeft : null, l0 = ici && c0.querySelector('.pdc-liste'), y = l0 && PDC.vu === PDC.onglet ? l0.scrollTop : 0, cor = ici && c0.querySelector('.pdc-corps'), yc = cor ? cor.scrollTop : 0; PDC.vu = PDC.onglet;
  const N = pdcNiveau(E), T0 = pdcTheme(E), dans = E.pts - N * PDC.pas, plein = N >= PDC.niveaux, jour = PDC.onglet === 'jour', L = jour ? E.J : E.S, nJ = pdcFaites(E, E.J).length, nS = pdcFaites(E, E.S).length, prets = pdcPretes(E).length, fin = resetLaboDans() || 0;
  const col = (n) => '<div class="pdc-col' + (n <= N ? ' ok' : '') + (n === N + 1 ? ' suivant' : '') + '">' + pdcCase(E, 'g', n) + '<span class="pdc-num"><i style="width:' + (n <= N ? 100 : n === N + 1 ? dans : 0) + '%"></i><b>' + n + '</b></span>' + pdcCase(E, 'p', n) + '</div>';
  ouvrirModale('passe-combat', '<div class="ec-auvent" aria-hidden="true"></div><header class="ec-haut"><h2 class="ec-enseigne">Passe de combat</h2><div class="ec-bourse"><button type="button" class="ec-solde pep" data-bt-onglet="pepites" aria-label="Tes pépites d\'or">' + PEPITE + '<b>' + fmt(ogr().n) + '</b></button></div><button type="button" class="ec-fermer" data-fermer aria-label="Fermer">✕</button></header>' +
    '<div class="pdc-corps"><section class="pdc-gauche"><div class="pdc-affiche"><img class="pdc-etendard" src="assets/icones/passe-combat.webp" alt=""><div class="pdc-titre"><b>' + T0.nom + '</b><small>Encore ' + pdcDuree(fin) + '</small></div><div class="pdc-final"><span><img src="' + pdcIco(pdcCoffre('epique')) + '" alt=""><small>gratuit</small></span><span class="or"><img src="' + pdcIco(pdcCoffre('legendaire')) + '" alt=""><small>premium</small></span></div>' +
      (E.prem ? '<span class="pdc-actif">Premium actif</span>' : '<button type="button" class="ec-acheter pdc-achat" data-pp="premium">Premium<span>' + PDC.prix + ' ' + PEPITE + '</span></button>') + '</div>' +
      '<div class="pdc-niveau"><span class="pdc-rond"><small>niveau</small><b>' + N + '</b></span><span class="pdc-barre gros"><i style="width:' + (plein ? 100 : dans) + '%"></i><em>' + (plein ? 'Passe terminé, bravo !' : dans + ' / ' + PDC.pas + ' points') + '</em></span></div>' +
      '<div class="pdc-rail"><div class="pdc-etiq"><span>Gratuit</span><i></i><span class="or">Premium</span></div><div class="pdc-piste" tabindex="-1">' + Array.from({ length: PDC.niveaux }, (_, i) => col(i + 1)).join('') + '</div></div>' +
      '<div class="pdc-bas"><small>Pour ' + echapper(S_.perso.nom || 'ce perso') + '. Tout ce qui reste vendredi soir t\'est donné.</small><button type="button" class="ec-acheter" data-pdc="lots"' + (prets ? '' : ' disabled') + '>' + (prets ? 'Récupérer ' + (prets > 1 ? 'les ' + prets + ' récompenses' : 'la récompense') : 'Rien à récupérer') + '</button></div></section>' +
    '<section class="pdc-droite"><nav class="ec-onglets">' + [['jour', 'Aujourd\'hui', nJ], ['semaine', 'Cette semaine', nS]].map(([k, t, n]) => '<button type="button" class="' + (k === PDC.onglet ? 'on' : '') + '" data-pdc="onglet:' + k + '" aria-pressed="' + (k === PDC.onglet) + '">' + t + (n ? '<i class="pdc-pastille">' + n + '</i>' : '') + '</button>').join('') + '</nav><div class="pdc-liste"><p class="pdc-delai">' + (jour ? 'Nouvelles missions dans ' + pdcDuree(pdcMinuit()) : 'Nouvelle liste samedi') + '</p><ul>' + L.map((m, i) => pdcLigne(m, i, jour ? 'J' : 'S')).join('') + '</ul>' +
      (jour ? '' : '<h3 class="ec-planche"><span>Les prochaines semaines</span></h3><div class="pdc-suite">' + [1, 2, 3].map((d) => '<span><img src="' + pdcIco(pdcTheme(E, d).ico) + '" alt=""><b>' + pdcTheme(E, d).nom + '</b><img class="pdc-cadenas" src="assets/icones/cadenas.png" alt=""></span>').join('') + '</div>') +
      '</div><button type="button" class="ec-acheter pdc-points" data-pdc="points"' + (nJ + nS ? '' : ' disabled') + '>' + (nJ + nS ? 'Récupérer ' + pdcFaites(E).reduce((t, m) => t + m.t, 0) + ' points' : 'Aucun point à récupérer') + '</button></section></div>');
  const c = $('carte'), P = c.querySelector('.pdc-piste'); c.classList.remove('grange', 'large'); c.classList.add('echoppe', 'pdc'); c.querySelector('.pdc-liste').scrollTop = y; c.querySelector('.pdc-corps').scrollTop = yc;
  const but = P.children[Math.max(0, Math.min(PDC.niveaux - 1, N))]; if (x != null) P.scrollLeft = x; if (x == null || PDC.niv !== N) P.scrollTo({ left: Math.max(0, but.offsetLeft - P.clientWidth * 0.4), behavior: x == null ? 'auto' : 'smooth' });
  if (PDC.niv != null && N > PDC.niv && ici) { son('niveau'); c.querySelector('.pdc-rond').classList.add('monte'); } PDC.niv = N;
  P.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && P.scrollWidth > P.clientWidth) { P.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
}
function pdcPrendreMission(E, m) { m.r = 1; E.pts += m.t; if (m.o) pdcPepites(m.o, 'passe de combat'); }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-pdc]') : null; if (!b || b.disabled || !passIci()) return; e.stopPropagation(); const [q, k, i] = b.dataset.pdc.split(':'), E = pdcEtat(); if (!E) return;
  if (q === 'butin') { const v = b.closest('.pdc-butin'); if (v) v.remove(); return; } if (q === 'onglet') { PDC.onglet = k; son('clic'); ouvrirPasseCombat(); return; }
  if (q === 'mission') { const m = E[k][+i]; if (!m || m.r || m.f < m.n) return; pdcPrendreMission(E, m); pdcApres(); return; }
  if (q === 'points') { const L = pdcFaites(E); if (!L.length) return; L.forEach((m) => pdcPrendreMission(E, m)); pdcApres(); return; }
  if (q === 'lots') { const L = pdcPretes(E); if (L.length) pdcApres(L.map(([l, n]) => pdcPrendre(E, l, n))); return; }
  if (q === 'lot') { const n = +i, o = pdcObjet((k === 'g' ? PDC_GRATUIT : PDC_PREMIUM)[n - 1]); if (E[k][n]) return; if (k === 'p' && !E.prem) { toast('Niveau ' + n + ' premium : ' + o.t + '. La ligne premium s\'ouvre pour ' + PDC.prix + ' pépites.', 'alerte'); return; } if (pdcNiveau(E) < n) { toast('Niveau ' + n + ' : ' + o.t + '. Encore ' + (n * PDC.pas - E.pts) + ' points.'); return; } pdcApres([pdcPrendre(E, k, n)]); } });
{ const om = ouvrirModale; ouvrirModale = function (nom) { if (nom !== 'passe-combat') $('carte').classList.remove('pdc'); return om.apply(this, arguments); }; }
{ const fm = fermerModale; fermerModale = function () { $('carte').classList.remove('pdc'); return fm.apply(this, arguments); }; }

/* ---------- le bouton de la barre du haut : une pastille quand quelque chose attend ---------- */
function pdcBouton() { let b = document.getElementById('b-passe'); const E = passIci() ? ogr().pdc : null, voir = !!E && !enAccueil && E.L >= PDC.nivMin; if (!voir) { if (b) b.hidden = true; return; }
  if (!b) { const v = document.getElementById('b-calendrier') || document.getElementById('b-vitesse'); if (!v) return; v.insertAdjacentHTML('beforebegin', '<button class="pastille pdc-btn" id="b-passe" aria-label="Passe de combat"><img src="assets/icones/passe-combat.webp" alt=""><i hidden></i></button>'); b = document.getElementById('b-passe'); b.addEventListener('click', (e) => { e.stopPropagation(); if (typeof combat !== 'undefined' && combat) return; son('clic'); ouvrirPasseCombat(); }); }
  const n = pdcFaites(E).length + pdcPretes(E).length, i = b.querySelector('i'); b.hidden = false; i.hidden = !n; i.textContent = n > 9 ? '9+' : n; b.dataset.info = 'Passe de combat : niveau ' + pdcNiveau(E) + (n ? ', ' + n + ' à récupérer' : ''); }
