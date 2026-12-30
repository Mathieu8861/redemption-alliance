'use strict';
/* LE CALENDRIER DE L'AVENT, UN PAR MOIS (30/11/2026, Mathieu : « le cadeau du jour a refaire : un petit bouton, un cadeau et un calendrier qui scintille ; etale sur
   le mois, on commence sur decembre, du 1er au 31 ; chaque jour connecte, une recompense qui te fait passer a la suivante si tu as ete present le jour d'avant ; et
   les recompenses, de temps en temps et surtout vers la fin, de plus en plus exceptionnelles » ; au formulaire : « repart au jour 1 », « un calendrier par mois » ;
   puis, sur le premier jet : « il faut qu'on mette le nombre de ce qu'on gagne, en ordre chronologique ; un calendrier de l'Avent qui fait tout le mois ; les
   cultures, tu peux oublier ; tous les 7 jours un coffre, de differents niveaux de rarete ; le 24, 2 cristaux ; le jeton de la roue le 25 ; le 31, 1 million de
   kamas ; une rune parfaite le 15 et c'est tout ; moins de runes ; des kamas, 50 000, 100 000, 200 000 ; les Bananagrumes par 10 ou 20 ; des carreaux de
   baliste, un bouclier de simu ; des bons de +5 % et +50 % d'XP et de +50 % de Prospection pour une journee, ranges avec les coffres ; le Tofu dore un jour
   basique ; des ressources, un coffre de ressources, +5 Soies d'Arakne ; des trucs cool, mais pas que des trucs cool en permanence »).
   - Des le 1er decembre 2026 (CAL.debut), il remplace la serie de 7 jours (cadeauDuJour, 16-progression.js) : plus de fenetre qui s'ouvre seule, un bouton dans la
     barre du haut qui scintille tant que la case du jour attend.
   - (02/12/2026, « la hayden vient d'arriver sur le jeu, on est le 2 decembre, il aurait du ouvrir le 2 decembre la 2eme case, pas la premiere », puis « la case que
     tu ouvres est en fonction du jour que l'on est », Mathieu) LA CASE DU JOUR EST CELLE DE LA DATE : le 2, la case 2, meme pour un joueur arrive ce jour-la. Un
     jour manque : sa case reste fermee, perdue ; plus de serie qui repart a la case 1 (avant : une case par jour de suite, la suivante si l'on etait la la veille,
     sinon la case 1). Le 1er du mois, tout repart. La derniere case du mois a toujours la recompense de la 31e.
   - Les coffres et les bons vont dans le sac (Perso), avec les autres coffres (rangerCoffre, 29zg-coffres-sac.js) ; un bon s'active a son ouverture, pour 24 h
     de temps reel. Jamais de Prospection sur un coffre (COFFRES_CAL tire sans elle).
   - Etat dans la partie : S_.calendrier = { mois, n: derniere case prise, date: jour de cette prise, faites: [les cases ouvertes] } ; S_.bons = { xp: { pct, fin }, pros: { pct, fin } }. */
const CAL = { debut: new Date(2026, 11, 1, 0, 1).getTime(), forcer: null }; /* (30/11/2026 au soir, « a partir du 1er decembre a 12h01, les gens peuvent ouvrir la premiere case », Mathieu ; le 01/12 au matin : « j'avais dit minuit une », « pas midi » : 0 h 01) */ /* (forcer : une date pour essayer, dans le mode test seulement) */
const calT = () => (CAL.forcer && typeof MODE_TEST !== 'undefined' && MODE_TEST ? CAL.forcer : tempsReel());
const CAL_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const calOuvert = () => { try { return !!S_ && !!S_.perso && new Date(calT()).getMonth() === 11 && calT() >= CAL.debut; } catch (e) { return false; } };
/* avant l'ouverture (30/11/2026 au soir, « tu peux deja mettre le calendrier de l'Avent visible en haut ; quand la personne clique, ca met que ce sera disponible du 1er au
   31 decembre », Mathieu) : le bouton est la pour tous des maintenant, sa fenetre montre les 31 portes fermees et la date d'ouverture */
const calAvant = () => { try { return !!S_ && !!S_.perso && !calOuvert() && tempsReel() < CAL.debut; } catch (e) { return false; } }; /* (30/11/2026 au soir, « c'est le calendrier de decembre, du 1er au 31, pas le mois de novembre ; pas de recompense le 30 novembre, il demarre le 1er decembre », Mathieu : ouvert en decembre seulement, compte admin compris ; le mode test peut forcer une date de decembre ; puis « il demarre a partir de demain, du 1er decembre, et les gens devront ouvrir leur case » : pour tous les joueurs des le 1er decembre, sans attendre le palier 11, CAL_SANS_P11) */ /* (30/11/2026, « le calendrier, pousse-le que pour moi », Mathieu : seulement son compte (estAdmin), des maintenant, pour l'essayer ; les joueurs gardent la serie de 7 jours. Puis, le meme soir : « le calendrier de l'Avent et les coffres associes sortent avec la maj palier 11 » : il s'ouvre a tous avec SORTIE_P11_TOUS (02-donnees.js), rien d'autre a changer ce jour-la) */
const calMois = (t) => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1); };
const calJours = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
/* les 31 cases, dans l'ordre : une recompense par case */
const CAL_CASES = [null,
  ['pot', 'grand', 5], ['res', 'bananagrume', 10], ['bon', 'xp', 50], ['acier', 30], ['kamas', 50000], ['res', 'ecorce_abraknyde', 5], ['coffre', 'commun'], /* (30/11/2026, Mathieu : les grands pots en 1, les 50 000 kamas en 5, le bon d'XP a +50 %) */
  ['pot', 'menthe', 3], ['res', 'soie_arakne', 5], ['kamas', 100000], ['boucliers', 1], ['dore', 1], ['pot', 'fraise', 5], ['coffre', 'rare'],
  ['parfaite', 1], ['boucliersVsa', 1], ['bon', 'pros', 50], ['kamas', 100000], ['coffre', 'ressources'], ['forge', 1], ['coffre', 'precieux'],
  ['res', 'bananagrume', 20], ['bon', 'xp', 50], ['cristal', 2], ['jeton', 1], ['pot', 'royale', 3], ['kamas', 200000], ['coffre', 'legendaire'],
  ['res', 'soie_arakne', 10], ['kamas', 200000], ['kamas', 1000000]];
const CAL_GRANDES = new Set([7, 14, 15, 21, 24, 25, 28]); /* (les coffres, la rune parfaite, les cristaux, le jeton ; la derniere case a son propre cadre) */
function calCase(n, t) { const N = calJours(t), d = new Date(t), k = n === N ? 'fin' : d.getMonth() === 11 && n === 25 ? 'noel' : CAL_GRANDES.has(n) ? 'grand' : '';
  const i = n === N ? 31 : Math.min(n, 30); return { k, R: (!SORTIE_P11 && CAL_SANS_P11[i]) || CAL_CASES[i] }; }
/* (30/11/2026, le calendrier ouvre pour tous le 1er decembre, avant le palier 11 : les cristaux runiques (24) et le jeton de la roue du Casino (25) n'existent qu'avec
   lui ; tant qu'il n'est pas sorti pour le joueur (SORTIE_P11), ces deux cases donnent 300 000 kamas et un coffre de l'Avent legendaire) */
const CAL_SANS_P11 = { 24: ['kamas', 300000], 25: ['coffre', 'legendaire'] };
/* ---------- les coffres et les bons du calendrier (dans le sac) ---------- */
const COFFRES_CAL = {
  commun: { nom: 'Coffre de l\'Avent', rar: 'normal', ico: 'coffre-avent-commun', kamas: [30000, 50000], L: [[1, 'res', 'bananagrume', 8, 12], [1, 'pot', ['grand'], 3, 3], [0.3, 'forge', 1, 1]] },
  rare: { nom: 'Coffre de l\'Avent rare', rar: 'rare', ico: 'coffre-avent-rare', kamas: [60000, 90000], L: [[1, 'pot', ['menthe', 'fraise', 'citron'], 3, 3], [1, 'res', 'soie_arakne', 3, 3], [0.5, 'forge', 1, 1]] },
  precieux: { nom: 'Coffre de l\'Avent précieux', rar: 'epique', ico: 'coffre-avent-precieux', kamas: [100000, 150000], L: [[1, 'pot', ['royale'], 3, 3], [1, 'res', 'soie_arakne', 5, 5], [1, 'forge', 1, 1], [0.3, 'rare', 1, 1]] },
  legendaire: { nom: 'Coffre de l\'Avent légendaire', rar: 'legendaire', ico: 'coffre-avent-legendaire', kamas: [200000, 300000], L: [[1, 'rare', 1, 1], [1, 'forge', 2, 2], [1, 'res', 'soie_arakne', 10, 10], [1, 'res', 'plume_doree', 5, 5]] },
  ressources: { nom: 'Coffre de ressources', rar: 'rare', ico: 'coffre-avent-ressources', kamas: [0, 0], res: [['soie_arakne', 3, 6], ['ecorce_abraknyde', 5, 10], ['ecaille_tortue', 5, 10], ['plume_kanniboul', 5, 10], ['couenne', 5, 10], ['eclat_craq', 5, 10], ['ecaille_drag', 5, 10], ['plume_doree', 2, 4]] } };
/* LES COFFRES DE L'AVENT EN 3D (30/11/2026, « Oui, l'Avent », Mathieu) : l'ouverture montrait le coffre du podium de l'ile, sans rien de Noel. Chaque coffre a son
   modele Rodin tire de son icone (allege par blender/coffres-ia-alleger.py, couvercle coupe par coffres-ia-decouper.py ; la caisse de ressources est ouverte,
   sans couvercle : ses ressources depassent), et le fond de l'ouverture a sa couleur (« le fond, c'est cense etre a la couleur du coffre »). Sources dans
   maquettes/coffres-avent-3d/. Sans le modele (pas encore charge apres 2,5 s, ou rate), l'ancienne ouverture reste la roue de secours. */
const V_COFFRES_AVENT = '20261130a', COFFRES_AVENT_IA = { p: {}, src: {} };
const FONDS_AVENT = { commun: ['#e0a96a', '#3a2412'], rare: ['#7cc4ff', '#0c2a52'], precieux: ['#c27dff', '#2e1260'], legendaire: ['#ff6a5a', '#5a0e10'], ressources: ['#ffc845', '#2f3d10'] };
if (typeof OM_COUL !== 'undefined') Object.keys(FONDS_AVENT).forEach((r) => { OM_COUL['avent-' + r] = [FONDS_AVENT[r][0], FONDS_AVENT[r][1], COFFRES_CAL[r].nom]; });
const rangAvent = (r) => (COFFRES_CAL[r] ? r : 'commun');
function chargerCoffreAvent(rang) {
  if (!COFFRES_AVENT_IA.p[rang]) COFFRES_AVENT_IA.p[rang] = chargerGlb('assets/modeles/jeu/coffre-avent-' + rang + '.glb?v=' + V_COFFRES_AVENT).then((sc) => (COFFRES_AVENT_IA.src[rang] = sc)).catch((e) => { delete COFFRES_AVENT_IA.p[rang]; throw e; });
  return COFFRES_AVENT_IA.p[rang];
}
function coffreAventIA(rang) { /* -> { g, ch, lum, L, P, H, R, couleur, anim, ia } comme coffreIA (29k) ; null si le modele n'est pas la */
  const src = COFFRES_AVENT_IA.src[rang]; if (!src) return null;
  const e = rang === 'legendaire' ? 1.15 : rang === 'precieux' ? 1.08 : 1, R = 0.1 * e, s = src.clone(true), g = new T.Group();
  s.traverse((m) => { if (!m.isMesh) return; const map = m.material.map;
    if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; m.material = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, side: T.DoubleSide }); } /* (l'image telle quelle, en lineaire, comme les coffres du podium) */
    else m.material = new T.MeshBasicMaterial({ color: '#140d08', side: T.DoubleSide }); }); /* (le dedans, sombre) */
  const b0 = new T.Box3().setFromObject(s), t0 = b0.getSize(new T.Vector3()), k = 0.8 * e / t0.x;
  s.scale.setScalar(k); s.position.set(-(b0.min.x + b0.max.x) / 2 * k, -b0.min.y * k, -(b0.min.z + b0.max.z) / 2 * k); g.add(s); g.updateMatrixWorld(true);
  let ch = s.getObjectByName('couvercle');
  if (!ch) { ch = new T.Group(); ch.position.set(0, t0.y * k * 0.62, -t0.z * k / 2); g.add(ch); } /* (0,62 : le rebord de la caisse) */ /* (la caisse de ressources : pas de couvercle, l'ouverture fait jaillir ce qu'il y a dedans) */
  const H = ch.getWorldPosition(new T.Vector3()).y, L = t0.x * k, P = t0.z * k, couleur = new T.Color(FONDS_AVENT[rang][0]);
  const lum = new T.PointLight(couleur, 0.12, R * 18); lum.position.set(0, H + R * 1.6, R * 0.6); g.add(lum); /* (faible : l'image du modele est deja peinte avec sa lumiere) */
  return { g, ch, lum, L, P, H, R, couleur, niv: rang === 'legendaire' ? 3 : rang === 'precieux' ? 2 : 1, ia: true };
}
function montrerCoffreAvent(rang, T0, cartes, fin) {
  const secours = () => montrerCoffre(T0.rar, T0.nom, 'Calendrier de l\'Avent', cartes, fin);
  const montrer = () => { const base = coffreAventIA(rang); if (!base) { secours(); return; }
    const ok = typeof ouvertureMobile === 'function' && ouvertureMobile({ rar: 'avent-' + rang, base, titre: T0.nom, sousTitre: 'Calendrier de l\'Avent', cartes, fin: () => { if (fin) fin(); } });
    if (!ok) secours(); };
  if (COFFRES_AVENT_IA.src[rang]) montrer(); else apresChargement(chargerCoffreAvent(rang), montrer);
}
const BONS = { xp: { nom: 'XP', long: 'd\'XP' }, pros: { nom: 'Prospection', long: 'de Prospection' } };
const calHasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/* LES KAMAS SUIVENT LE NIVEAU (30/11/2026, Mathieu : « il ne faut pas oublier que meme un jeune joueur va avoir ces recompenses : un joueur qui commence niveau 1 et gagne
   directement 50 000 kamas, c'est bizarre ») : les montants du calendrier valent au niveau 100 ; en dessous, au prorata du niveau, 5 % au moins ; arrondis */
const calPartNiv = () => { try { return Math.max(0.05, Math.min(1, niveau(S_.xp) / 100)); } catch (e) { return 1; } };
const calKamasNiv = (base) => { const v = base * calPartNiv(); return v >= 10000 ? Math.round(v / 1000) * 1000 : Math.max(100, Math.round(v / 100) * 100); };
function calPieceRare() { try { const P = panoAuHasard(palierCourant()), ids = EMPLACEMENTS.map(([e]) => P.id + '-' + e).filter((id) => OBJETS[id + '-rare']); if (ids.length) { const id = hasard(ids) + '-rare', k = donnerObjet(id); return { ico: iconeObjet(k), t: OBJETS[id].nom, brille: true }; } } catch (e) { /* rien */ }
  runes().forge = (runes().forge || 0) + 2; return { ico: 'rune-forge', n: 2, t: 'runes de forgemagie' }; }
COFFRES_SAC.calendrier = { titre: (d) => (COFFRES_CAL[d.rang] || COFFRES_CAL.commun).nom, rar: (d) => (COFFRES_CAL[d.rang] || COFFRES_CAL.commun).rar, image: (d) => (COFFRES_CAL[d.rang] || COFFRES_CAL.commun).ico,
  ouvrir: (d, fin) => { const T0 = COFFRES_CAL[d.rang] || COFFRES_CAL.commun, G = S_.grange = S_.grange || {}, cartes = []; S_.pots = S_.pots || {};
    if (T0.kamas[1] > 0) { const k = calKamasNiv(calHasard(T0.kamas[0], T0.kamas[1])); S_.kamas += k; cartes.push({ ico: 'kama', n: k, t: 'kamas', son: 'kamas' }); }
    if (T0.res) { T0.res.slice().sort(() => Math.random() - 0.5).slice(0, 4).forEach(([id, a, b]) => { const n = calHasard(a, b); G[id] = (G[id] || 0) + n; cartes.push({ ico: id, n, t: nomRessources(id, n) }); }); }
    (T0.L || []).forEach(([p, type, a, b, c]) => { if (Math.random() >= p) return; /* (sans la Prospection, jamais sur un coffre) */
      if (type === 'pot') { const t = a[Math.floor(Math.random() * a.length)], n = calHasard(b, c); S_.pots[t] = (S_.pots[t] || 0) + n; cartes.push({ ico: 'pot-' + t, n, t: (n > 1 ? POTS[t].court : POTS[t].nom).toLowerCase() }); }
      else if (type === 'res') { const n = calHasard(b, c); G[a] = (G[a] || 0) + n; cartes.push({ ico: a, n, t: nomRessources(a, n) }); }
      else if (type === 'forge') { runes().forge = (runes().forge || 0) + a; cartes.push({ ico: 'rune-forge', n: a, t: a > 1 ? 'runes de forgemagie' : 'rune de forgemagie', son: 'quete' }); }
      else if (type === 'rare') cartes.push(calPieceRare()); });
    sauver(); rendreHaut(); rendreGrange(); montrerCoffreAvent(rangAvent(d.rang), T0, cartes, fin); } };
COFFRES_SAC.bon = { titre: (d) => 'Bon : +' + d.pct + ' % ' + (BONS[d.k] || BONS.xp).long + ' (24\u00a0h)', rar: (d) => (d.pct >= 50 ? 'epique' : 'rare'), image: (d) => (d.k === 'pros' ? 'bon-prospection' : 'bon-xp'),
  ouvrir: (d, fin) => { REVELE.apres = fin || null; activerBon(d.k, d.pct); } };
/* ---------- les bons : +X % pendant 24 h de temps reel ; un bon du meme genre deja en cours : le plus fort reste, la duree s'ajoute ---------- */
const bonActif = (k) => { const B = S_ && S_.bons && S_.bons[k]; return B && B.fin > tempsReel() ? B : null; };
function activerBon(k, pct) { S_.bons = S_.bons || {}; const B = bonActif(k), now = tempsReel();
  S_.bons[k] = { pct: Math.max(pct, B ? B.pct : 0), fin: (B ? B.fin : now) + 86400000 }; sauver(); calBouton();
  revelerRecompense({ ico: k === 'pros' ? 'bon-prospection' : 'bon-xp', q: '+' + S_.bons[k].pct + ' %', titre: 'Bon activé', t: '+' + S_.bons[k].pct + ' % ' + (BONS[k] || BONS.xp).long, sous: 'Pendant ' + Math.round((S_.bons[k].fin - now) / 3600000) + ' h, en temps réel.', rar: 'epique' }); }
{ const gagnerXpBon = gagnerXp; gagnerXp = function (n, exact, sag) { const B = n > 0 ? bonActif('xp') : null; if (B) n = exact ? Math.round(n * (1 + B.pct / 100)) : n * (1 + B.pct / 100); return gagnerXpBon.call(this, n, exact, sag); }; }
{ const caracsBon = caracs; caracs = function () { const t = caracsBon.apply(this, arguments); try { const B = bonActif('pros'); if (B && t) t.prospection = (t.prospection || 0) + B.pct; } catch (e) { /* rien */ } return t; }; }
/* ---------- une case : son nom, son icone, son petit texte de quantite ---------- */
const CAL_POTS = { grand: 'grands pots', menthe: 'pots de Menthe', fraise: 'pots de Fraise', citron: 'pots de Citron', royale: 'pots de Royale', petit: 'petits pots' };
const calCourt = (n) => (n >= 1000000 ? (Math.round(n / 100000) / 10).toString().replace('.', ',') + ' M' : n >= 1000 ? (Math.round(n / 100) / 10).toString().replace('.', ',') + ' k' : String(n));
function calObjet(R) { const [type, a, b] = R;
  switch (type) {
    case 'kamas': { const v = calKamasNiv(a); return { ico: 'kama', q: calCourt(v), t: fmt(v) + ' kamas' }; }
    case 'res': return { ico: a, q: '×' + b, t: b + ' ' + nomRessources(a, b) };
    case 'pot': return { ico: 'pot-' + a, q: '×' + b, t: b + ' ' + (b > 1 ? CAL_POTS[a] || 'pots' : (CAL_POTS[a] || 'pots').replace(/^(\S+)s\b/, '$1').replace(/^(grand|petit) pots/, '$1 pot')) };
    case 'acier': if (sansAcier()) return { ico: 'kama', q: fmt(a * 400), t: fmt(a * 400) + ' kamas' }; return { ico: 'carreaux-acier', q: '×' + a, t: a + ' carreaux d\'acier' };
    case 'boucliers': return { ico: 'bouclier-ecailles', q: '×' + a, t: a > 1 ? a + ' boucliers de carapace' : 'un bouclier de carapace' };
    case 'boucliersVsa': return { ico: 'bouclier-vsa', q: '×' + a, t: a > 1 ? a + ' boucliers anti-VSA' : 'un bouclier anti-VSA' };
    case 'coffre': { const C = COFFRES_CAL[a]; return { ico: C.ico, q: ({ commun: 'Coffre', rare: 'Rare', precieux: 'Précieux', legendaire: 'Légendaire', ressources: 'Ressources' })[a], t: C.nom.replace(/^Coffre/, 'un coffre').replace('un coffre de l\'Avent', 'un coffre de l\'Avent') }; }
    case 'bon': return { ico: a === 'pros' ? 'bon-prospection' : 'bon-xp', q: '+' + b + ' %', t: 'un bon de +' + b + ' % ' + BONS[a].long + ' (24\u00a0h)' };
    case 'forge': return { ico: 'rune-forge', q: '×' + a, t: a > 1 ? a + ' runes de forgemagie' : 'une rune de forgemagie' };
    case 'parfaite': return { ico: 'rune-parfaite', q: '×' + a, t: a > 1 ? a + ' runes parfaites' : 'une rune parfaite' };
    case 'cristal': return { ico: 'rune-cristal', q: '×' + a, t: a + (a > 1 ? ' cristaux runiques' : ' cristal runique') };
    case 'jeton': return { ico: 'jeton-legendaire', q: '×' + a, t: 'un jeton légendaire (la roue du Casino)' };
    case 'dore': return { ico: 'tofu', q: 'Doré', t: 'un Tofu doré', dore: true };
    default: return { ico: 'kama', q: '', t: type }; } }
function calDonner(R) { const [type, a, b] = R; S_.grange = S_.grange || {}; S_.pots = S_.pots || {};
  switch (type) {
    case 'kamas': S_.kamas += calKamasNiv(a); break;
    case 'res': S_.grange[a] = (S_.grange[a] || 0) + b; break;
    case 'pot': S_.pots[a] = (S_.pots[a] || 0) + b; break;
    case 'acier': if (sansAcier()) { S_.kamas += a * 400; break; } S_.acier = (S_.acier || 0) + a; break;
    case 'boucliers': S_.boucliers = (S_.boucliers || 0) + a; break;
    case 'boucliersVsa': S_.boucliersVsa = (S_.boucliersVsa || 0) + a; break;
    case 'coffre': rangerCoffre('calendrier', { rang: a }, true); break;
    case 'bon': rangerCoffre('bon', { k: a, pct: b }, true); break;
    case 'forge': case 'parfaite': runes()[type] = (runes()[type] || 0) + a; break;
    case 'cristal': if (typeof gagnerCristaux === 'function') gagnerCristaux(a); else runes().cristal = (runes().cristal || 0) + a; break;
    case 'jeton': S_.jetonsLeg = (S_.jetonsLeg || 0) + a; break;
    case 'dore': { const cap = capaciteVoliere(); if ((S_.tofus || 0) < cap) S_.tofus = (S_.tofus || 0) + 1; S_.tofusDores = Math.min(S_.tofus || 0, (S_.tofusDores || 0) + 1); S_.cadeauDoreVu = false; break; } /* (comme le cadeau du 08/11 : un Tofu de plus si la voliere a la place, et un Tofu devenu dore) */
  } }
/* ---------- l'etat du jour, l'ouverture d'une case ---------- */
function calEtat() {
  const t = calT(), m = calMois(t), jour = new Date(t).getDate(); let C = S_.calendrier;
  if (!C || C.mois !== m) C = S_.calendrier = { mois: m, n: 0, date: null, faites: [] };
  /* (02/12/2026 : la case du jour est celle de la date. Une partie d'avant n'a pas la liste : ses cases 1 a n, ouvertes a la suite. Celui qui a ouvert la case 1 le
     2 decembre, comme Hayden, peut donc encore ouvrir la 2 ce jour-la. n et date restent ecrits, pour une page pas encore rechargee) */
  if (!Array.isArray(C.faites)) { C.faites = []; for (let k = 1; k <= (C.n || 0); k++) C.faites.push(k); }
  if (C.date === jourDe(t) && C.n === jour && !C.faites.includes(jour)) C.faites.push(jour); /* (case du jour ouverte par une page d'avant la correction) */
  const pris = C.faites.includes(jour);
  return { C, t, pris, ici: jour, faites: C.faites, N: calJours(t), mois: new Date(t).getMonth() };
}
function calOuvrirCase() {
  if (!calOuvert() || combat) return; const E = calEtat(); if (E.pris) return;
  const { k, R } = calCase(E.ici, E.t), o = calObjet(R); calDonner(R); if (!E.C.faites.includes(E.ici)) E.C.faites.push(E.ici); E.C.n = E.ici; E.C.date = jourDe(E.t);
  sauver(); rendreHaut(); rendreGrange(); majPastilleCoffres(); try { if (typeof rendreBouftous === 'function') rendreBouftous(); } catch (e) { /* rien */ } calBouton();
  son(k ? 'niveau' : 'quete'); confettis(k === 'fin' ? 120 : k ? 50 : 25);
  fermerModale(); revelerRecompense({ ico: o.ico, q: R[0] === 'coffre' ? '' : o.q, titre: 'Case ' + E.ici, t: o.t[0].toUpperCase() + o.t.slice(1), sous: R[0] === 'coffre' || R[0] === 'bon' ? 'Rangé dans ton sac (Perso) : ouvre-le quand tu veux.' : '', rar: k === 'fin' || k === 'noel' ? 'leg' : k ? 'epique' : 'normal', dore: o.dore }, () => ouvrirCalendrier(true)); /* (30/11/2026 : la recompense surgit, facon jeux mobiles) */
}
/* ---------- la fenetre : le calendrier de l'Avent ---------- */
function ouvrirCalendrier(juste) {
  if (!calOuvert()) { if (calAvant()) calBientot(); return; } const E = calEtat(), img = (x) => '<img src="assets/icones/' + x + '.png?v=' + VERSION_MODELES + '" alt="">';
  const cases = Array.from({ length: E.N }, (_, i) => { const n = i + 1, { k, R } = calCase(n, E.t), o = calObjet(R), fait = E.faites.includes(n), auj = n === E.ici && !E.pris, manque = !fait && n < E.ici; /* (manque : un jour passe sans ouvrir, la porte reste fermee) */
    /* (30/11/2026 au soir, « il faut pas que les gens voient ce qu'il y a derriere avant d'ouvrir, comme un calendrier de l'Avent », Mathieu : une case pas encore
       ouverte est une porte fermee, son numero au milieu ; rien de son contenu dans la page, ni dans l'infobulle) */
    if (!fait) return '<button class="cal-case ferme' + (k ? ' ' + k : '') + (auj ? ' auj' : '') + (n > E.ici ? ' futur' : '') + (manque ? ' manque' : '') + '"' + (auj ? ' data-cal-ouvrir data-info="Case ' + n + ' : touche-la pour l\'ouvrir"' : ' tabindex="-1" data-info="Case ' + n + (manque ? ' : manquée' : '') + '"') + '>'
      + '<i class="cal-rayons"></i><i class="cal-lumiere"></i><span class="cal-battant"><span class="cal-face"><i class="cal-porte"></i><b class="cal-n">' + n + '</b></span><i class="cal-dos"></i></span>' + (auj ? '<i class="cal-go">Ouvrir</i>' : '') + '</button>';
    return '<button class="cal-case' + (k ? ' ' + k : '') + ' fait' + (juste && n === E.ici && E.pris ? ' ouverte' : '') + '" tabindex="-1" data-info="Case ' + n + ' : ' + o.t + '">'
      + '<b class="cal-n">' + n + '</b><span class="cal-ico' + (o.dore ? ' dore' : '') + '">' + img(o.ico) + '</span><span class="cal-q">' + o.q + '</span><i class="cal-ok">✓</i></button>'; }).join('');
  const nomMois = CAL_MOIS[E.mois], titre = E.mois === 11 ? 'Calendrier de l\'Avent' : 'Calendrier de ' + nomMois;
  ouvrirModale('calendrier', entete(titre) + '<p class="cal-aide">' + (E.pris ? '✓ Case ' + E.ici + ' ouverte aujourd\'hui. ' + (E.ici < E.N ? 'Reviens demain pour la case ' + (E.ici + 1) + ' !' : 'C\'était la dernière case du mois !') : 'Ta case du jour : la <b>' + E.ici + '</b>. Touche-la pour l\'ouvrir !')
    + '<br><small>Chaque jour, la case du jour : le 2, la case 2. Un jour manqué, c\'est une case perdue : viens tous les jours pour les ouvrir toutes.</small></p>'
    + bonsEnCours() + '<div class="cal-grille">' + cases + '</div>');
  try { document.getElementById('carte').classList.add('large', 'cal-carte'); } catch (e) { /* rien */ }
}
const bonsEnCours = () => { const L = Object.keys(BONS).map((k) => [k, bonActif(k)]).filter(([, B]) => B); return L.length ? '<p class="cal-bons">' + L.map(([k, B]) => '⚡ +' + B.pct + ' % ' + BONS[k].long + ', encore ' + Math.max(1, Math.round((B.fin - tempsReel()) / 3600000)) + ' h').join(' · ') + '</p>' : ''; };
{ const omCal = ouvrirModale; ouvrirModale = function (nom) { const r = omCal.apply(this, arguments); try { if (nom !== 'calendrier') document.getElementById('carte').classList.remove('cal-carte'); } catch (e) { /* rien */ } return r; }; }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-cal-ouvrir], #b-calendrier'); if (!b) return;
  if (b.id === 'b-calendrier') ouvrirCalendrier(); else calOuvrirPorte(b); });
/* LA PORTE QUI S'OUVRE (30/11/2026 au soir, « quand on clique sur une case ca affiche quoi ? j'espere on a une petite animation un peu cool », Mathieu) : la case
   fremit, s'avance, la porte pivote sur ses gonds et une lumiere doree jaillit de derriere, puis la recompense surgit (revelerRecompense) */
function calOuvrirPorte(b) {
  if (!b || b.classList.contains('ouvre') || !calOuvert() || combat || calEtat().pris) return;
  b.classList.add('ouvre'); b.removeAttribute('data-cal-ouvrir'); try { son('clic'); } catch (e) { /* rien */ }
  setTimeout(() => { try { son('quete'); } catch (e) { /* rien */ } }, 380);
  setTimeout(calOuvrirCase, 1500); /* (30/11 : la porte pivote lentement, 1 s, puis on la laisse ouverte un instant sur la lumiere avant la recompense) */
}
/* ---------- avant l'ouverture : les 31 portes fermees et la date (rien n'est a ouvrir) ---------- */
function calBientot() {
  const t = CAL.debut, cases = Array.from({ length: calJours(t) }, (_, i) => { const n = i + 1, { k } = calCase(n, t);
    return '<button class="cal-case ferme' + (k ? ' ' + k : '') + ' futur" tabindex="-1" data-info="Case ' + n + '"><i class="cal-rayons"></i><i class="cal-lumiere"></i><span class="cal-battant"><span class="cal-face"><i class="cal-porte"></i><b class="cal-n">' + n + '</b></span><i class="cal-dos"></i></span></button>'; }).join('');
  ouvrirModale('calendrier', entete('Calendrier de l\'Avent') + '<p class="cal-aide">Disponible du <b>1er au 31 décembre</b>. La première case s\'ouvre le <b>mardi 1er décembre à 0 h 01</b>.'
    + '<br><small>Chaque jour, une porte à ouvrir : celle du jour. Un jour manqué, c\'est une case perdue : viens tous les jours pour les ouvrir toutes.</small></p>'
    + '<div class="cal-grille">' + cases + '</div>');
  try { document.getElementById('carte').classList.add('large', 'cal-carte'); } catch (e) { /* rien */ }
}
/* ---------- le bouton de la barre du haut : il scintille tant que la case du jour attend ; les bons en cours a cote ---------- */
function calBouton() {
  let b = document.getElementById('b-calendrier'); const avant = calAvant(); if (!calOuvert() && !avant) { if (b) b.hidden = true; return; }
  if (!b) { const v = document.getElementById('b-vitesse'); if (!v) return; v.insertAdjacentHTML('beforebegin', '<button class="pastille cal-btn" id="b-calendrier" aria-label="Calendrier"><img class="cal-btn-ico" src="assets/icones/calendrier-avent.png?v=' + VERSION_MODELES + '" alt=""><span class="cal-btn-jour"></span></button><span class="pastille cal-bon" id="cal-bon" hidden></span>'); b = document.getElementById('b-calendrier'); }
  if (avant) { b.hidden = false; b.classList.remove('dispo'); b.querySelector('.cal-btn-jour').hidden = true; b.dataset.info = 'Calendrier de l\'Avent : du 1er au 31 décembre, première case le 1er décembre à 0 h 01'; return; }
  const E = calEtat(); b.hidden = false; b.classList.toggle('dispo', !E.pris); b.querySelector('.cal-btn-jour').hidden = false; b.querySelector('.cal-btn-jour').textContent = new Date(E.t).getDate();
  b.dataset.info = E.pris ? 'Calendrier : case ' + E.ici + ' ouverte, reviens demain' : 'Calendrier : ta case du jour t\'attend (case ' + E.ici + ')';
  const p = document.getElementById('cal-bon'), L = Object.keys(BONS).map((k) => [k, bonActif(k)]).filter(([, B]) => B);
  if (p) { p.hidden = !L.length; if (L.length) { p.textContent = '⚡ ' + L.map(([k, B]) => '+' + B.pct + ' % ' + (k === 'pros' ? 'Pros.' : 'XP')).join(' · '); p.dataset.info = L.map(([k, B]) => 'Bon : +' + B.pct + ' % ' + BONS[k].long + ', encore ' + Math.max(1, Math.round((B.fin - tempsReel()) / 3600000)) + ' h').join(' ; '); } }
}
/* des le 1er decembre, plus de fenetre du cadeau qui s'ouvre seule : le bouton scintille (et la premiere fois, un mot) */
{ const cadeauDuJourCal = cadeauDuJour; cadeauDuJour = function () {
    if (!calOuvert()) { try { calBouton(); } catch (e) { /* rien */ } return cadeauDuJourCal.apply(this, arguments); } /* (avant l'ouverture : le bouton est deja la, la serie de 7 jours continue) */
    calBouton(); try { if (!S_.calVu) { S_.calVu = true; sauver(); setTimeout(() => toast('🎄 Nouveau : le calendrier de l\'Avent ! Touche-le en haut de l\'écran pour ouvrir ta case du jour, une par jour jusqu\'au 31.', 'or'), 1500); } } catch (e) { /* rien */ } }; }
setInterval(() => { try { calBouton(); } catch (e) { /* rien */ } }, 30000); /* (minuit passe, la case du lendemain ; un bon qui s'eteint) */
{ const st = document.createElement('style'); st.textContent =
  '.cal-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:2px 6px;min-width:44px}.cal-btn-ico{width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}'
  + '.cal-btn-jour{position:absolute;bottom:1px;right:3px;font:900 .62rem/1 var(--f-texte);color:#fff;background:#c2342b;border-radius:6px;padding:1px 4px;box-shadow:0 1px 0 rgba(0,0,0,.3)}'
  + '.cal-btn.dispo{animation:calLueur 1.6s ease-in-out infinite}.cal-btn.dispo::after{content:"✦";position:absolute;top:-7px;right:-5px;color:#ffe27a;font-size:.85rem;animation:calEtoile 1.2s ease-in-out infinite;text-shadow:0 0 6px #ffd24a}'
  + '.cal-btn.dispo::before{content:"✦";position:absolute;bottom:-4px;left:-4px;color:#fff6c8;font-size:.6rem;animation:calEtoile 1.5s ease-in-out .4s infinite;text-shadow:0 0 5px #ffd24a}'
  + '.cal-bon{font:800 .72rem var(--f-texte);color:#ffe27a}'
  + '@keyframes calLueur{0%,100%{box-shadow:0 0 0 0 rgba(255,210,74,0)}50%{box-shadow:0 0 14px 4px rgba(255,210,74,.8)}}@keyframes calEtoile{0%,100%{opacity:.2;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(25deg)}}'
  + '#carte.cal-carte{background:linear-gradient(180deg,#1d2a22 0%,#17201b 100%);border-color:#c9a13b;overflow-x:hidden;scrollbar-width:none}#carte.cal-carte::-webkit-scrollbar{width:0;height:0}' /* (30/11/2026 au soir, « les liseres en bas et le carre blanc, ca sert a rien, ca tient en une page », Mathieu : plus de barres de defilement ; la guirlande retiree, « pas fan ») */
  + '.cal-guirlande{position:relative;height:26px;margin:-6px 0 6px;display:flex;justify-content:space-between;padding:0 6px;border-top:2px solid rgba(60,90,50,.9);border-radius:50% 50% 0 0/14px 14px 0 0}' /* (la guirlande lumineuse, sans image : « aucune banniere, ca fait trop IA », Mathieu, 30/11/2026) */
  + '.cal-guirlande i{display:block;width:10px;height:14px;margin-top:2px;border-radius:50% 50% 45% 45%;background:hsl(calc(var(--i) * 67), 85%, 62%);box-shadow:0 0 10px 2px hsl(calc(var(--i) * 67), 90%, 60%);transform:translateY(calc(sin(var(--i) * 0.6) * 4px));animation:calBulbe 1.8s ease-in-out calc(var(--i) * -0.23s) infinite}'
  + '@keyframes calBulbe{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.45;filter:brightness(.7)}}'
  + '.cal-aide{text-align:center;font:700 .84rem/1.4 var(--f-texte);margin:0 0 8px}.cal-aide small{color:#a9b3ab;font-weight:700}.cal-bons{text-align:center;color:#ffe27a;font:800 .8rem var(--f-texte);margin:0 0 8px}'
  + '.cal-grille{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}' /* (minmax(0,1fr) : au telephone, la 7e colonne debordait a droite, cases 7, 14, 21 et 28 coupees, 30/11/2026) */
  + '.cal-case{position:relative;aspect-ratio:1/1.08;border-radius:12px;background:linear-gradient(160deg,#7a2a24,#5a1c18);border:2px solid #b8873a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:14px 3px 4px;cursor:default;color:#fff;box-shadow:inset 0 0 0 2px rgba(255,226,122,.12),0 2px 0 rgba(0,0,0,.35)}'
  + '.cal-case::before{content:"";position:absolute;top:0;left:50%;width:2px;height:100%;background:rgba(255,226,122,.12)}'
  + '.cal-n{position:absolute;top:3px;left:6px;font:400 .95rem var(--f-titre);color:#ffe27a;text-shadow:0 1px 0 rgba(0,0,0,.5)}'
  + '.cal-ico img{width:36px;height:36px;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}.cal-ico.dore img{filter:sepia(1) saturate(5) hue-rotate(5deg) brightness(1.1) drop-shadow(0 0 4px #ffd24a)}'
  + '.cal-q{font:900 .7rem/1 var(--f-texte);color:#fff;background:rgba(0,0,0,.35);border-radius:6px;padding:2px 5px;white-space:nowrap}'
  + '.cal-case.grand,.cal-case.noel,.cal-case.fin{border-color:#ffd24a;box-shadow:inset 0 0 0 2px rgba(255,210,74,.35),0 2px 0 rgba(0,0,0,.35)}' /* (30/11/2026, « pourquoi des cases vertes, rouges et violettes ? je ne comprends pas l'ordre », Mathieu : une seule couleur ; les grandes cases, un cadre dore et une etoile ; une case ouverte s'assombrit) */
  + '.cal-case.grand::after,.cal-case.noel::after,.cal-case.fin::after{position:absolute;top:2px;right:5px;font-size:.8rem;line-height:1;text-shadow:0 0 6px rgba(255,210,74,.9)}.cal-case.grand::after{content:"★";color:#ffe27a}.cal-case.noel::after{content:"🎄"}.cal-case.fin::after{content:"👑"}'
  + '.cal-case.fin{box-shadow:0 0 14px rgba(255,210,74,.65),inset 0 0 0 2px rgba(255,210,74,.5)}'
  + '.cal-case.fait{filter:brightness(.55) saturate(.6)}.cal-case.fait::after{display:none}'
  + '.cal-case.manque{filter:brightness(.45) saturate(.3)}.cal-case.manque::after{display:none}' /* (02/12/2026 : un jour manque, la porte reste fermee, eteinte) */
  + '.cal-ok{position:absolute;top:50%;left:50%;transform:translate(-50%,-60%);font-style:normal;font-weight:900;color:#9be08a;font-size:2rem;text-shadow:0 2px 4px rgba(0,0,0,.8);filter:brightness(1.8)}'
  + '.cal-case.auj{cursor:pointer;border-color:#ffe27a;filter:none;animation:calLueur 1.6s ease-in-out infinite;transform:scale(1.04);z-index:1}.cal-case.auj:hover{transform:scale(1.08)}'
  + '.cal-go{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);font:900 .62rem var(--f-texte);font-style:normal;color:#2a1d05;background:#ffd24a;border-radius:8px;padding:2px 7px;white-space:nowrap}'
  + '.cal-case.ferme{background:radial-gradient(circle at 50% 50%,#3a1a0c,#150605 75%);perspective:520px}.cal-case.ferme::before{display:none}'
  + '.cal-battant{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d}'
  + '.cal-face,.cal-dos{position:absolute;inset:0;border-radius:10px;-webkit-backface-visibility:hidden;backface-visibility:hidden}'
  + '.cal-face{background:linear-gradient(160deg,#8a2f28,#5e1d19);display:grid;place-items:center;box-shadow:inset 0 0 0 2px rgba(255,226,122,.12)}'
  + '.cal-dos{background:linear-gradient(200deg,#5a1c16,#2e0d0a);transform:rotateY(180deg);box-shadow:inset 0 0 0 2px rgba(255,214,120,.2),inset 0 0 0 7px rgba(0,0,0,.18)}' /* (le dos de la porte : on la voit ouverte sur le cote, comme une vraie porte) */
  + '.cal-lumiere{position:absolute;inset:3px;border-radius:8px;background:radial-gradient(circle,#fffbe6 0,#ffe27a 30%,rgba(255,170,40,.55) 55%,rgba(255,150,30,0) 78%);opacity:0}'
  + '.cal-case.ouvre{z-index:3;animation:calFremit .32s ease-in-out,calAvance .5s .3s cubic-bezier(.2,1.4,.4,1) forwards}.cal-case.ouvre .cal-go{display:none}'
  + '.cal-case.ouvre .cal-battant{animation:calBattant 1s .4s cubic-bezier(.45,0,.4,1) forwards}'
  + '.cal-case.ouvre .cal-lumiere{animation:calLumiere .9s .5s ease-out forwards}'
  + '.cal-rayons{display:none;pointer-events:none;content:"";position:absolute;inset:-30px;border-radius:50%;background:repeating-conic-gradient(rgba(255,226,122,.55) 0 7deg,rgba(255,226,122,0) 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 25%,transparent 70%);mask:radial-gradient(circle,#000 25%,transparent 70%);opacity:0;z-index:-1}.cal-case.ouvre .cal-rayons{display:block;animation:calRayons 1.1s .6s ease-out forwards}' /* (les rayons n'existent qu'a l'ouverture : toujours la, ils depassaient de la grille et faisaient defiler la fenetre) */ /* (les rayons a part : l'etoile des grandes cases reste jusqu'au bout) */
  + '@keyframes calFremit{0%,100%{transform:scale(1.04) rotate(0)}20%{transform:scale(1.06) rotate(-3deg)}45%{transform:scale(1.06) rotate(3deg)}70%{transform:scale(1.05) rotate(-2deg)}}'
  + '@keyframes calAvance{to{transform:scale(1.22)}}@keyframes calBattant{0%{transform:rotateY(0)}12%{transform:rotateY(7deg)}100%{transform:rotateY(-118deg)}}'
  + '@keyframes calLumiere{0%{opacity:0;transform:scale(.6)}40%{opacity:1;transform:scale(1.05)}100%{opacity:1;transform:scale(1.25);filter:brightness(1.3)}}@keyframes calRayons{0%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1}100%{opacity:.9;transform:scale(1.15) rotate(40deg)}}'

  + '.cal-porte{position:absolute;inset:7px;border-radius:7px;border:1.5px solid rgba(255,214,120,.28);box-shadow:inset 0 0 0 1px rgba(40,8,6,.35)}'
  + '.cal-porte::after{content:"";position:absolute;top:62%;right:5px;width:3px;height:13px;border-radius:2px;background:#e9bb52;box-shadow:0 1px 0 rgba(0,0,0,.45)}' /* (une poignee verticale, sous la hauteur du numero : ronde, elle se lisait comme un point apres le chiffre ; pas de poignee au telephone, les chiffres prennent toute la case) */
  + '.cal-case.ferme .cal-n{position:relative;top:auto;left:auto;margin-top:-10px;font:400 1.9rem/1 var(--f-titre);color:#ffe7a6;text-shadow:0 2px 0 rgba(40,8,6,.75),0 0 10px rgba(255,200,90,.25)}'
  + '.cal-case.ferme.grand .cal-n,.cal-case.ferme.noel .cal-n,.cal-case.ferme.fin .cal-n{color:#ffe27a}' /* (les portes : un numero au milieu, une poignee, rien de ce qu'il y a derriere ; les grandes cases gardent leur cadre dore et leur etoile) */
  + '.cal-case.ouverte{animation:calOuvre .6s ease-out}@keyframes calOuvre{0%{transform:scale(1)}40%{transform:scale(1.2)}100%{transform:scale(1)}}'
  + '@media (max-width:620px){.cal-guirlande i{width:7px;height:10px}.cal-grille{gap:4px}.cal-case{border-radius:9px;padding-top:11px}.cal-ico img{width:22px;height:22px}.cal-n{font-size:.7rem;left:4px}.cal-case.ferme .cal-n{font-size:1.2rem;margin-top:-6px}.cal-porte{inset:4px}.cal-porte::after{display:none}.cal-q{font-size:.5rem;padding:1px 3px}.cal-go{font-size:.5rem;bottom:-7px}}';
  document.head.appendChild(st); }
/* ---------- LA RECOMPENSE QUI SURGIT (30/11/2026, Mathieu : « des animations quand les gens cliquent et gagnent : que ca fasse apparaitre la ressource avec des
   petites animations derriere, comme sur les jeux mobiles, un peu flashy ») : un voile sombre, des rayons qui tournent, un eclair, l'icone qui jaillit et rebondit,
   des etincelles, la quantite qui tombe dessous, puis « Recuperer ». Rayons bleus pour une grande case (epique), roses et dores pour Noel et la derniere (leg). ---------- */
const REVELE = { apres: null };
function revelerRecompense(r, fin) {
  const vieux = document.getElementById('revele'); if (vieux) vieux.remove();
  const rar = r.rar || 'normal', n = rar === 'leg' ? 26 : rar === 'epique' ? 18 : 12, img = 'assets/icones/' + r.ico + '.png?v=' + VERSION_MODELES;
  const etin = Array.from({ length: n }, (_, i) => { const a = (i / n) * 360 + Math.random() * 14, d = 120 + Math.random() * 110, t = 0.5 + Math.random() * 0.5;
    return '<i class="rv-etin" style="--a:' + a.toFixed(0) + 'deg;--d:' + d.toFixed(0) + 'px;--t:' + t.toFixed(2) + 's;--r:' + (Math.random() * 0.4).toFixed(2) + 's"></i>'; }).join('');
  const el = document.createElement('div'); el.id = 'revele'; el.className = 'rv ' + rar;
  el.innerHTML = '<div class="rv-voile"></div><div class="rv-centre"><div class="rv-titre">' + echapper(r.titre || '') + '</div><div class="rv-scene"><div class="rv-rayons"></div><div class="rv-rayons r2"></div><div class="rv-halo"></div><div class="rv-eclair"></div>'
    + etin + '<img class="rv-ico' + (r.dore ? ' dore' : '') + '" src="' + img + '" alt="">' + (r.q ? '<b class="rv-q">' + echapper(r.q) + '</b>' : '') + '</div><div class="rv-t">' + echapper(r.t || '') + '</div>' + (r.sous ? '<div class="rv-sous">' + echapper(r.sous) + '</div>' : '')
    + '<button class="btn kamas rv-ok">Récupérer</button></div>';
  document.body.appendChild(el); son(rar === 'normal' ? 'quete' : 'niveau'); setTimeout(() => { try { confettis(rar === 'leg' ? 120 : rar === 'epique' ? 60 : 30); } catch (e) { /* rien */ } }, 380);
  const fermer = () => { if (el.dataset.ferme) return; el.dataset.ferme = '1'; el.classList.add('part'); son('kamas'); setTimeout(() => { el.remove(); const f = fin || REVELE.apres; REVELE.apres = null; if (f) f(); }, 320); };
  setTimeout(() => { el.querySelector('.rv-ok').addEventListener('click', (e) => { e.stopPropagation(); fermer(); }); el.querySelector('.rv-voile').addEventListener('click', fermer); }, 600);
}
{ const st = document.createElement('style'); st.textContent =
  '#revele{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;font-family:var(--f-texte)}.rv-voile{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(40,30,10,.55),rgba(0,0,0,.85));animation:rvVoile .3s ease-out}'
  + '.rv-centre{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:0 16px}.rv-titre{font:400 1.25rem var(--f-titre);color:#ffe27a;text-shadow:0 2px 0 rgba(0,0,0,.5);opacity:0;animation:rvMonte .35s .15s ease-out forwards}'
  + '.rv-scene{position:relative;width:260px;height:260px;display:grid;place-items:center}'
  + '.rv-rayons{position:absolute;inset:-40px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,226,122,.55) 0 8deg,rgba(255,226,122,0) 8deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);animation:rvTourne 9s linear infinite,rvApparait .5s ease-out}'
  + '.rv-rayons.r2{inset:-10px;opacity:.6;animation:rvTourne 14s linear infinite reverse,rvApparait .6s ease-out}'
  + '.rv-halo{position:absolute;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,180,.95),rgba(255,200,60,.35) 45%,rgba(255,200,60,0) 70%);animation:rvPulse 1.6s ease-in-out infinite}'
  + '.rv-eclair{position:absolute;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 0 60px 40px #fff;opacity:0;animation:rvEclair .5s .1s ease-out}'
  + '.rv-ico{position:relative;width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6));transform:scale(0) rotate(-20deg);animation:rvJaillit .65s .15s cubic-bezier(.2,1.6,.4,1) forwards,rvFlotte 2.4s 1s ease-in-out infinite}'
  + '.rv-ico.dore{filter:sepia(1) saturate(5) hue-rotate(5deg) brightness(1.15) drop-shadow(0 0 14px #ffd24a)}'
  + '.rv-q{position:absolute;bottom:22px;font:900 1.6rem var(--f-texte);color:#fff;text-shadow:0 3px 0 #7a4b00,0 0 12px rgba(255,210,74,.9);opacity:0;transform:translateY(-20px) scale(1.6);animation:rvTombe .4s .55s ease-out forwards}'
  + '.rv-etin{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#fff6c8;box-shadow:0 0 8px 2px #ffd24a;opacity:0;animation:rvEtin var(--t) calc(.2s + var(--r)) ease-out forwards}'
  + '.rv-t{font:900 1.15rem var(--f-texte);color:#fff;max-width:340px;opacity:0;animation:rvMonte .35s .6s ease-out forwards}.rv-sous{font:700 .82rem var(--f-texte);color:#cfd3c8;max-width:340px;opacity:0;animation:rvMonte .35s .7s ease-out forwards}'
  + '.rv-ok{margin-top:10px;padding:10px 28px;font-size:1rem;opacity:0;animation:rvMonte .35s .85s ease-out forwards}'
  + '.rv.epique .rv-rayons{background:repeating-conic-gradient(from 0deg,rgba(130,200,255,.6) 0 8deg,rgba(130,200,255,0) 8deg 22deg)}.rv.epique .rv-halo{background:radial-gradient(circle,rgba(235,245,255,.95),rgba(110,180,255,.4) 45%,rgba(110,180,255,0) 70%)}'
  + '.rv.leg .rv-rayons{background:repeating-conic-gradient(from 0deg,rgba(255,120,220,.55) 0 6deg,rgba(255,226,122,.6) 6deg 12deg,rgba(255,226,122,0) 12deg 20deg)}.rv.leg .rv-halo{width:230px;height:230px;background:radial-gradient(circle,#fff,rgba(255,200,90,.6) 40%,rgba(200,120,255,.25) 60%,transparent 72%)}'
  + '#revele.part .rv-centre{animation:rvPart .3s ease-in forwards}#revele.part .rv-voile{animation:rvVoile .3s ease-in reverse forwards}'
  + '@keyframes rvVoile{from{opacity:0}to{opacity:1}}@keyframes rvTourne{to{transform:rotate(360deg)}}@keyframes rvApparait{from{opacity:0;transform:scale(.3)}}@keyframes rvPulse{0%,100%{transform:scale(.92);opacity:.85}50%{transform:scale(1.06);opacity:1}}'
  + '@keyframes rvEclair{0%{opacity:0;transform:scale(.2)}30%{opacity:1}100%{opacity:0;transform:scale(3)}}@keyframes rvJaillit{0%{transform:scale(0) rotate(-20deg)}100%{transform:scale(1) rotate(0)}}@keyframes rvFlotte{0%,100%{translate:0 0}50%{translate:0 -8px}}'
  + '@keyframes rvTombe{to{opacity:1;transform:none}}@keyframes rvMonte{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes rvPart{to{opacity:0;transform:scale(.85) translateY(-30px)}}'
  + '@keyframes rvEtin{0%{opacity:1;transform:rotate(var(--a)) translateX(0) scale(1.4)}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d)) scale(.3)}}'
  + '@media (max-width:620px){.rv-scene{width:210px;height:210px}.rv-ico{width:120px;height:120px}}';
  document.head.appendChild(st); }
