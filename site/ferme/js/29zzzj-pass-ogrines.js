'use strict';
/* LE PASS ET LES OGRINES (21/12/2026, « ok code le pass sur ma partie », Mathieu ; choix au formulaire dans PASS-PREMIUM.md) :
   - les Pepites d'or (« Ogrines » jusqu'au 21/12/2026, « a la place des ogrines appels ca des pepites », puis « pepites d'or », Mathieu ; le code garde ogr) : une monnaie du COMPTE (S_.ogr, elle suit la partie en cours comme le boost du temps, 30-boucle.js), gagnee en jouant seulement pour l'instant ;
   - le pass de 30 jours (PASS.prix Ogrines) : il ouvre le coffre commun, rien d'autre ;
   - le coffre commun : les ressources (laines, plumes, ressources de monstres, runes) et les pieces du sac passent d'un perso a l'autre,
     legendaires compris, avec leur jet, leur eveil et leurs cristaux. Pass fini : le coffre se ferme, rien n'est perdu.
   Sur le seul compte de Mathieu (compteTest) : « tout ca tu le push que sur ma partie pour le moment, pas sur les autres ».
   S_.ogr = { n, fin (vraie heure en secondes), coffre: { res: {id: n}, runes: {forge, parfaite, cristal}, objets: [{ id, jet, eveil, cristaux, de }] }, recus: {}, journal: [] } ;
   S_.ogrSucc = { 50: true, ... } : les succes de niveau, par perso (dans la partie). */
const PASS = { prix: 300, jours: 30,
  gains: { defis: 5, succes: { 50: 50, 80: 50, 100: 50 }, ilePalier: [10, 15, 20, 25, 30], podium: [50, 30, 20], labo: 15, laboMax: 3 } };
const passIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
const gainsOgrIci = () => passIci() && !(typeof MODE_TEST !== 'undefined' && MODE_TEST);
const ogr = () => { const o = (S_.ogr = S_.ogr || {}); o.n = o.n || 0; o.fin = o.fin || 0; o.coffre = o.coffre || {}; o.coffre.res = o.coffre.res || {}; o.coffre.runes = o.coffre.runes || {};
  o.coffre.objets = o.coffre.objets || []; o.recus = o.recus || {}; o.journal = o.journal || []; return o; };
const passActif = () => !!S_ && !!S_.ogr && (S_.ogr.fin || 0) > secReel();
const passJoursReste = () => Math.max(0, Math.ceil((((S_.ogr && S_.ogr.fin) || 0) - secReel()) / 86400));

function gagnerOgrines(n, pourquoi, cle) {
  if (!gainsOgrIci() || !(n > 0)) return false; const o = ogr(); if (cle) { if (o.recus[cle]) return false; o.recus[cle] = true; }
  o.n += n; o.journal.unshift({ t: secReel(), n, pourquoi }); o.journal.length = Math.min(o.journal.length, 20); sauver();
  toast('+' + n + ' pépites d\'or : ' + pourquoi + '.', 'or'); if (modaleOuverte === 'coffre-commun') ouvrirCoffreCommun(); else if (modaleOuverte === 'boutique') ouvrirBoutique(); return true;
}
/* l'ile des boss : appele par reclamerIleBoss (27-arene.js) pour chaque semaine reclamee ; nP : les paliers de l'alliance atteints, rang : ta place (0 = premier) */
function ogrinesIle(k, nP, rang) {
  if (!gainsOgrIci()) return; const G = PASS.gains;
  if (nP > 0) gagnerOgrines(G.ilePalier[Math.min(nP, G.ilePalier.length) - 1], 'île des boss, palier ' + nP + ' de l\'alliance', 'ile:' + k);
  if (rang >= 0 && rang < G.podium.length) gagnerOgrines(G.podium[rang], 'île des boss, ' + (rang + 1) + (rang ? 'e' : 're') + ' place', 'podium:' + k);
}
/* le laboratoire fini (le Docteur battu) : PASS.gains.labo, PASS.gains.laboMax fois par semaine */
{ const rcO = rangerCoffre; rangerCoffre = function (type) {
    const r = rcO.apply(this, arguments);
    try { if (type === 'finLabo' && gainsOgrIci() && !(typeof MULTI !== 'undefined' && MULTI.essai)) { const o = ogr(), k = 'labo:' + semaineDonjon();
      if ((o.recus[k] || 0) < PASS.gains.laboMax) { o.recus[k] = (o.recus[k] || 0) + 1; gagnerOgrines(PASS.gains.labo, 'le Docteur Wabbenstein battu (' + o.recus[k] + '/' + PASS.gains.laboMax + ' cette semaine)'); } } } catch (e) { /* rien */ }
    return r; }; }
/* les defis du jour et les succes de niveau : regardes toutes les 2 s */
setInterval(() => { try {
  if (!gainsOgrIci() || enAccueil) return;
  const N = niveau(S_.xp || 0), Sc = (S_.ogrSucc = S_.ogrSucc || {});
  Object.keys(PASS.gains.succes).map(Number).forEach((L) => { if (N >= L && !Sc[L]) { Sc[L] = true; gagnerOgrines(PASS.gains.succes[L], 'niveau ' + L + ' atteint avec ' + (S_.perso.nom || 'ce perso')); } });
  const J = S_.jour; if (J && J.coffre && J.date) gagnerOgrines(PASS.gains.defis, 'défis du jour faits', 'defis:' + J.date);
  if (compteMoi()) gagnerOgrines(1000, 'cadeau de Ror', 'don-1000-2026-12-21'); /* (21/12/2026, « donne moi 1000 ogrines », Mathieu ; une seule fois, son compte seulement) */
  if (compteMoi()) gagnerOgrines(20000, 'cadeau de Ror', 'don-20000-2026-12-31'); /* (31/12/2026, « rajoute-moi sur ma partie 20 000 pépites », Mathieu ; une seule fois, son compte seulement) */
  if (COMPTES_AVANT.slice(0, 2).includes(enLigneSv.compte)) gagnerOgrines(1000, 'cadeau de Ror', 'don-1000-2026-12-29'); /* (29/12/2026, « oui, 1 000 », Mathieu : Mirabelle essaie la boutique ; 30/12, « donne 1000 pepites a dinomight aussi » ; une seule fois pour tout le compte. Un compte ajoute plus tard ne les a pas) */
  if (enLigneSv.compte === COMPTES_AVANT[1]) { retirerPacksEssai(); gagnerOgrines(1500, 'cadeau de Ror', 'don-1500-2026-12-30'); } /* (« redonne 1500 pepites a dino », Mathieu, 30/12/2026 : toujours apres la reprise des packs, une seule fois) */
  if (enLigneSv.compte && !compteMoi() && enLigneSv.compte !== COMPTES_AVANT[1] && secReel() < Date.UTC(2027, 1, 1) / 1000) gagnerOgrines(1500, 'cadeau de la mise à jour 1.7.0', 'don-1500-maj-1-7-0'); /* (31/12/2026, « offre 1500 pépites à tout le monde aussi, sauf dino et moi », Mathieu : une seule fois par compte, pour ceux qui jouent avant le 1er février) */
} catch (e) { /* rien */ } }, 2000);

/* CE QUI EST PAYE EN PEPITES EST AU COMPTE (29/12/2026, « oui, pour tous », Mathieu, a « tes achats en pepites : pour tous tes persos ? ») : S_.ogr.achats = { skins: {k: 1}, chateaux: {k: 1},
   decos: {id: combien}, gardiens: {l: 1} }. Chaque perso recoit sa copie des qu'il joue (livrerAchats) : il porte, pose ou range la sienne sans toucher a celles des autres. Un gardien ne se
   livre pas tout seul, il grandit avec son perso : la boutique le donne gratuitement (gevAcheter, plus bas). S_.decosPep : les exemplaires deja recus par ce perso. Les achats en kamas restent au perso.
   La premiere fois, tout ce que les persos du compte avaient deja paye en pepites est releve. */
const enPepites = { skins: (k) => typeof SKINS !== 'undefined' && !!SKINS[k] && SKINS[k][3] > 0 && SKINS[k][4] == null, chateaux: (k) => typeof CH_SKINS !== 'undefined' && !!CH_SKINS[k] && k !== 'classique',
  decos: (k) => typeof INT_BOUTIQUE !== 'undefined' && !!INT_BOUTIQUE[k] && INT_BOUTIQUE[k][2] > 0, gardiens: (k) => !!window.GARDEVO && !!window.GARDEVO.LIGNEES[k] && window.GARDEVO.LIGNEES[k].prix > 0 };
function achatsCompte() {
  const o = ogr(); if (o.achats) return o.achats; const A = { skins: {}, chateaux: {}, decos: {}, gardiens: {} };
  [S_].concat(Object.values(S_.parties || {})).forEach((p) => { if (!p || !p.perso) return; Object.keys(p.apparats || {}).filter(enPepites.skins).forEach((k) => { A.skins[k] = 1; }); Object.keys(p.chateaux || {}).filter(enPepites.chateaux).forEach((k) => { A.chateaux[k] = 1; });
    Object.entries(p.decosInt || {}).forEach(([k, n]) => { if (n > 0 && enPepites.decos(k)) { A.decos[k] = (A.decos[k] || 0) + n; (p.decosPep = p.decosPep || {})[k] = n; } });
    Object.entries((p.gardienEvo && p.gardienEvo.L) || {}).forEach(([l, F]) => { if (F && F.ou === 'boutique' && enPepites.gardiens(l)) A.gardiens[l] = 1; }); });
  return (o.achats = A);
}
function noterAchat(quoi, k) { if (!passIci() || !enPepites[quoi](k)) return; const A = achatsCompte(); if (quoi === 'decos') { A.decos[k] = (A.decos[k] || 0) + 1; (S_.decosPep = S_.decosPep || {})[k] = (S_.decosPep[k] || 0) + 1; } else A[quoi][k] = 1; }
function livrerAchats() { /* rend le nombre de choses recues */
  const A = achatsCompte(); let n = 0;
  Object.keys(A.skins).forEach((k) => { if (enPepites.skins(k) && !(S_.apparats || {})[k]) { (S_.apparats = S_.apparats || {})[k] = 1; n++; } });
  Object.keys(A.chateaux).forEach((k) => { if (enPepites.chateaux(k) && !(S_.chateaux || {})[k]) { (S_.chateaux = S_.chateaux || {})[k] = 1; n++; } });
  Object.entries(A.decos).forEach(([k, tot]) => { const d = tot - ((S_.decosPep || {})[k] || 0); if (d > 0 && enPepites.decos(k)) { (S_.decosInt = S_.decosInt || {})[k] = (S_.decosInt[k] || 0) + d; (S_.decosPep = S_.decosPep || {})[k] = tot; n += d; } });
  if (n) sauver(); return n;
}
setInterval(() => { try { if (gainsOgrIci() && !enAccueil) livrerAchats(); } catch (e) { /* rien */ } }, 2000);

/* ---------- le pass ---------- */
function prendrePass() {
  if (!passIci()) return; const o = ogr(); if (o.n < PASS.prix) { toast('Il te faut ' + PASS.prix + ' pépites d\'or pour le Pépipass (tu en as ' + o.n + ').', 'alerte'); return; }
  o.n -= PASS.prix; o.fin = Math.max(o.fin || 0, secReel()) + PASS.jours * 86400; o.journal.unshift({ t: secReel(), n: -PASS.prix, pourquoi: 'Pépipass, ' + PASS.jours + ' jours' }); o.journal.length = Math.min(o.journal.length, 20);
  sauver(); son('niveau'); toast('Pépipass actif pour ' + PASS.jours + ' jours : boosts allumés, coffre commun ouvert.', 'or'); ouvrirBoutique();
}

/* ---------- le coffre commun ---------- */
/* (21/12/2026 au soir, « on peut pas deplacer les ressources, juste les items. un item peut etre place qu'une seule fois dans le coffre, il peut pas faire plusieurs
   allez retour, c'est un allez simple », Mathieu) : que des pieces d'equipement (ni ressources ni runes), et UN PASSAGE par piece. Prise par un autre perso, elle est notee
   dans S_.passees (par exemplaire, dans la partie de ce perso) et ne revient plus au coffre ; reprise par le perso qui l'avait rangee, elle n'a pas voyage : rien n'est
   note. Une piece reprise a toujours son jet a elle, sa cle ne change donc plus (forge, eveil, cristaux). */
const empCoffre = () => S_.emplacement || 1;
const dejaPassee = (k) => !!(S_.passees && S_.passees[k]);
const aMoiCoffre = (it) => it.par === empCoffre() && it.de === ((S_.perso && S_.perso.nom) || '');
function deposerObjetCommun(k) { /* une piece du sac part au coffre, avec son jet, son eveil et ses cristaux */
  if (!(S_.sac[k] > 0) || !obj(k)) return false; if (dejaPassee(k)) { toast(obj(k).nom + ' est déjà passée par le coffre : elle reste à ce perso.', 'alerte'); return false; }
  const it = { id: baseObjet(k), jet: S_.jets && S_.jets[k] ? Object.assign({}, S_.jets[k]) : null, eveil: (S_.eveils && S_.eveils[k]) || 0,
    cristaux: S_.cristaux && S_.cristaux[k] ? Object.assign({}, S_.cristaux[k]) : null, de: (S_.perso && S_.perso.nom) || '', par: empCoffre() };
  S_.sac[k]--; if (!S_.sac[k]) { delete S_.sac[k]; if (!Object.values(S_.equip || {}).includes(k)) { [S_.jets, S_.eveils, S_.cristaux, S_.neufs].forEach((M) => { if (M) delete M[k]; }); } }
  ogr().coffre.objets.push(it); return true;
}
function retirerObjetCommun(it) { /* une piece du coffre arrive dans le sac sous une cle neuve (les cles de deux parties peuvent se croiser) */
  const L = ogr().coffre.objets, i = L.indexOf(it); if (i < 0 || !OBJETS[it.id]) return false; const retour = aMoiCoffre(it);
  S_.nInst = (S_.nInst || 0) + 1; const nk = it.id + '~' + S_.nInst.toString(36);
  (S_.jets = S_.jets || {})[nk] = it.jet || Object.assign({}, OBJETS[it.id].stats); if (it.eveil) (S_.eveils = S_.eveils || {})[nk] = it.eveil; if (it.cristaux) (S_.cristaux = S_.cristaux || {})[nk] = it.cristaux;
  S_.sac[nk] = 1; marquerNeuf(nk); L.splice(i, 1); if (!retour) (S_.passees = S_.passees || {})[nk] = true; return true;
}
const rangerPassees = () => { if (S_.passees) Object.keys(S_.passees).forEach((k) => { if (!(S_.sac[k] > 0) && !Object.values(S_.equip || {}).includes(k)) delete S_.passees[k]; }); }; /* (vendue, sacrifiee : plus rien a retenir) */
let ccDemande = null; /* (la piece qu'on veut prendre : son seul passage, on demande avant) */
/* l'objet du coffre lu comme une piece du sac, le temps de l'afficher (son jet, son eveil) */
function objCoffre(it) { const o = OBJETS[it.id]; if (!o) return null; const b = it.jet ? Object.assign({}, o, { id: it.id, stats: it.jet }) : o; return it.eveil && o.leg && typeof eveillerObjet === 'function' ? eveillerObjet(b, it.eveil, it.id) : b; }
const icoCoffre = (it) => { const o = OBJETS[it.id]; return ico(o ? o.icone || 'obj-' + (o.base || it.id) : 'obj-' + it.id); };

/* (21/12/2026, « le coffre etc c'est illisible on comprend rien c'est pas intuitif », Mathieu : la fenetre refaite en 3 onglets,
   Ressources / Equipement / Pass, le sac a gauche et le coffre a droite, chacun avec ce que fait un toucher) */
let filtreCoffre = 'tout'; /* (l'onglet Equipement : 'tout', un emplacement, 'rare' ou 'leg') */
/* le jet et le prix d'une piece du coffre, comme qualiteJet et reventeObjet (03-equipements.js) pour une piece du sac */
function jetCoffre(it) { const b = OBJETS[it.id], st = it.jet || (b && b.stats) || {}; if (!b) return 0.5; const L = []; Object.entries(b.stats).forEach(([c, v]) => { const [a, m] = fourchette(v, b.id, c); if (m > a) L.push(Math.max(0, Math.min(1, ((st[c] || 0) - a) / (m - a)))); }); return L.length ? L.reduce((x, y) => x + y, 0) / L.length : 1; }
const prixCoffre = (o) => { const v2 = typeof cc2Actif === 'function' && cc2Actif(); return kamasGagnes(15 * o.niv * (o.leg ? (v2 ? 30 : 1) : o.rare ? 3 : 1) * (v2 ? 2 : 1)); };
/* (21/12/2026, « l'achat du pass etc ca doit etre dans la boutique », Mathieu : le coffre (Ressources, Equipement) et la boutique de Pepito (le pass, les pepites)
   sont deux fenetres ; dans la grange, on les ouvre au coffre et au comptoir, 14l-grange-dedans.js) */
const aLaBoutique = () => { if (typeof lieu !== 'undefined' && lieu === 'dedans' && typeof allerPlace === 'function') { fermerModale(); allerPlace('boutique'); } else ouvrirBoutique(); };
function ouvrirCoffreCommun() {
  if (!passIci()) return; const o = ogr(), actif = passActif(), jr = passJoursReste(); rangerPassees(); if (ccDemande && !o.coffre.objets.includes(ccDemande)) ccDemande = null;
  const kase = (attr, icone, n, titre, cls, sens, jet) => '<div class="gr-item"><button class="gr-case cc-' + sens + (cls || '') + '" ' + attr + ' data-info="' + titre.replace(/"/g, '&quot;') + '"' + (actif ? '' : ' disabled') + '>' + icone + (n != null ? '<b class="cc-nb">×' + fmt(n) + '</b>' : '') + (jet || '') + '</button><i class="gr-nom">' + titre + '</i></div>';
  const grille = (L, vide) => L.length ? '<div class="gr-grille cc-grille">' + L.join('') + '</div>' : '<p class="cc-vide">' + vide + '</p>';
  const C = o.coffre, nomP = (S_.perso && S_.perso.nom) || 'ce perso';
  const nomObj = (p) => (p.leg ? '✦ ' : p.rare ? '★ ' : '') + p.nom.replace(/ ★$/, '') + ' (niv. ' + p.niv + ')';
  let gauche, droite, filtresObj = '';
  {
    /* (21/12/2026, « rajoute une cellule de tri pour trier comme dans l'inventaire du perso », Mathieu) : les memes filtres (emplacement, rares, legendaires)
       et le meme tri (TRI_SAC, 29zzu-fiche-a.js, le choix garde dans ce navigateur) que la fiche du perso, sur les deux colonnes */
    const EMP = EMPLACEMENTS_PERSO.map(([e]) => e), rar = (o) => (o.leg ? 2 : o.rare ? 1 : 0);
    const L = Object.keys(S_.sac).filter((k) => S_.sac[k] > 0 && obj(k)).map((k, i) => ({ k, o: obj(k), jet: () => qualiteJet(k), prix: () => reventeObjet(k), rang: i, cote: 'sac' }))
      .concat(C.objets.map((it, i) => { const o = objCoffre(it); return o ? { i, it, o, jet: () => jetCoffre(it), prix: () => prixCoffre(o), rang: i, cote: 'coffre' } : null; }).filter(Boolean));
    L.forEach((e) => { if (e.cote === 'sac') e.rang = -e.o.niv * 1000 + e.rang; });
    const FR = { rare: (o) => o.rare && !o.leg, leg: (o) => !!o.leg }, garde = (e) => filtreCoffre === 'tout' || (FR[filtreCoffre] ? FR[filtreCoffre](e.o) : e.o.emp === filtreCoffre);
    const presents = EMP.filter((e) => L.some((x) => x.o.emp === e)), rarete = [['rare', '★ Rares'], ['leg', '✦ Légendaires']].filter(([f]) => L.some((x) => FR[f](x.o)));
    if (filtreCoffre !== 'tout' && !presents.includes(filtreCoffre) && !rarete.some(([f]) => f === filtreCoffre)) filtreCoffre = 'tout';
    const t = typeof triSacLire === 'function' ? triSacLire() : { m: 'conseil', inv: false };
    const cle = { conseil: () => 0, nom: () => 0, niveau: (e) => e.o.niv, rarete: (e) => rar(e.o) * 1000 + e.o.niv, jet: (e) => e.jet(), type: (e) => -EMP.indexOf(e.o.emp) * 1000 + e.o.niv, prix: (e) => e.prix() }[t.m] || (() => 0);
    const trier = (A) => A.sort((a, b) => { let d = 0; if (t.m === 'nom') d = String(a.o.nom).localeCompare(String(b.o.nom), 'fr', { sensitivity: 'base' }); else if (t.m !== 'conseil') d = cle(b) - cle(a); if (!d && typeof triAuto === 'function' && triAuto()) d = b.o.niv - a.o.niv || Math.round(b.jet() * 100) - Math.round(a.jet() * 100) || rar(b.o) - rar(a.o); if (!d) d = a.rang - b.rang; return t.inv ? -d : d; });
    const lueur = (o) => (o.leg ? ' cc-leg' : o.rare ? ' cc-rare' : '');
    gauche = trier(L.filter((e) => e.cote === 'sac' && garde(e))).sort((a, b) => dejaPassee(a.k) - dejaPassee(b.k)).map((e) => kase('data-cc-obj="' + e.k + '"', icoObjet(e.k), S_.sac[e.k] > 1 ? S_.sac[e.k] : null, dejaPassee(e.k) ? nomObj(e.o) + ' : déjà passée par le coffre, elle reste à ce perso' : nomObj(e.o), lueur(e.o) + (dejaPassee(e.k) ? ' cc-passee' : ''), 'ranger', pastilleJet(e.jet(), cristauxDe(e.k).p)));
    droite = trier(L.filter((e) => e.cote === 'coffre' && garde(e))).map((e) => kase('data-cc-pris="' + e.i + '"', icoCoffre(e.it), null, nomObj(e.o) + (e.it.de ? ', rangée par ' + e.it.de : ''), lueur(e.o) + (e.it === ccDemande ? ' choisie' : ''), 'reprendre', pastilleJet(e.jet(), e.it.cristaux && e.it.cristaux.p)));
    const nb = (f) => L.filter((x) => (f === 'tout' ? true : FR[f] ? FR[f](x.o) : x.o.emp === f)).length;
    filtresObj = '<div class="fp-filtres cc-filtres">' + [['tout', 'Tout']].concat(presents.map((e) => [e, PLURIELS_EMP[e] || NOMS_EMP[e] || e]), rarete)
      .map(([f, n]) => '<button type="button" data-cc-filtre="' + f + '" aria-pressed="' + (filtreCoffre === f) + '">' + n + ' <small>' + nb(f) + '</small></button>').join('') + '</div>' +
      '<div class="fa-tri cc-tri"><span>Tri</span>' + TRI_SAC.map(([k, n]) => '<button type="button" data-cc-tri="' + k + '" aria-pressed="' + (t.m === k) + '">' + n + '</button>').join('') +
      '<button type="button" class="fa-sens" data-cc-sens aria-label="Inverser l’ordre" title="Inverser l’ordre">' + (t.inv ? '↑' : '↓') + '</button></div>';
  }
  const D = ccDemande && objCoffre(ccDemande), qte = D ? '<div class="cc-ferme cc-demande"><span>Prendre <b>' + nomObj(D) + '</b> avec ' + nomP + ' ? <b>C’est un aller simple</b> : elle ne pourra plus revenir au coffre.</span><button class="btn kamas" data-cc-oui>Prendre</button><button class="btn discret" data-cc-non>Annuler</button></div>'
    : '<p class="cc-aide">Le chiffre, c’est le jet : 100 % est le maximum de la pièce. Elle le garde, avec son éveil et ses cristaux. Tu t’es trompé ? Le perso qui l’a rangée peut la reprendre et la ranger de nouveau.</p>';
  const tete = actif ? '<span class="cc-pastille on">Pépipass : encore ' + jr + ' jour' + (jr > 1 ? 's' : '') + '</span>' : '<span class="cc-pastille">Coffre fermé</span>';
  const corps = (actif ? qte : '<div class="cc-ferme"><span>Le coffre est fermé : tu vois ce qu\'il contient, mais pour ranger ou prendre une pièce, il te faut le Pépipass. Pépito le vend à sa boutique.</span><button class="btn kamas" data-cc-boutique>Aller à la boutique</button></div>') + filtresObj +
    '<div class="cc-deux"><section class="cc-col"><h3>Sac de ' + nomP + '<small>Touche pour ranger au coffre</small></h3>' + grille(gauche, 'Aucune pièce dans ton sac.') + '</section>' +
    '<div class="cc-fleches" aria-hidden="true"><span>→</span><span>←</span></div>' +
    '<section class="cc-col coffre"><h3>Coffre commun<small>Touche pour prendre dans ton sac</small></h3>' + grille(droite, 'Rien ici pour l\'instant. Range quelque chose depuis ton sac, à gauche.') + '</section></div>';
  ouvrirModale('coffre-commun', '<h2>Coffre commun' + tete + '<button data-fermer aria-label="Fermer">✕</button></h2>' +
    '<p class="cc-intro">Pour donner une pièce d\'équipement à un autre de tes persos : range-la ici, puis prends-la avec lui. <b>Chaque pièce ne fait le voyage qu\'une fois.</b></p>' + corps);
  $('carte').classList.add('grange');
}
/* LA BOUTIQUE DE PEPITO : le pass, les pepites d'or */
const MOTS_PEPITO = ['Des pépites d\'or contre un pass, et ton coffre s\'ouvre à tous tes persos !', 'Une pépite par-ci, une pépite par-là… elles finissent toutes ici.', 'Tes autres persos te diront merci, crois-moi.', 'Fais tes défis du jour : c\'est la pépite la plus facile.'];
function ouvrirBoutique() {
  if (!passIci()) return; const o = ogr(), actif = passActif(), G = PASS.gains;
  const manque = PASS.prix - o.n, bouton = o.n >= PASS.prix ? '<button class="btn kamas" data-cc-pass>' + (actif ? 'Prolonger de ' + PASS.jours + ' jours' : 'Acheter le pass') + ' : ' + PASS.prix + ' ' + PEPITE + '</button>'
    : '<span class="cc-manque">Il te manque <b>' + fmt(manque) + '</b> pépites d\'or.</span>';
  const fin = actif ? new Date(o.fin * 1000).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/\b1 /, '1er ') : '';
  const mot = MOTS_PEPITO[(ouvrirBoutique.n = ((ouvrirBoutique.n || 0) + 1)) % MOTS_PEPITO.length];
  ouvrirModale('boutique', '<h2>Boutique de Pépito<span class="gr-valeur"><b class="cc-ogr">' + PEPITE + ' ' + fmt(o.n) + '</b> pépites d\'or</span><button data-fermer aria-label="Fermer">✕</button></h2>' +
    '<p class="cc-pepito"><b>Pépito :</b> « ' + mot + ' »</p>' +
    '<div class="cc-carte' + (actif ? ' on' : '') + '"><div class="cc-carte-tete"><b>Pass du coffre commun</b><span>' + PASS.jours + ' jours pour ' + PASS.prix + ' ' + PEPITE + '</span></div>' +
    '<ul class="cc-liste"><li>Tu ranges des <b>pièces d\'équipement</b> dans un coffre que <b>tous tes persos</b> partagent, et tu les prends avec un autre perso.</li><li>Chaque pièce ne fait le voyage qu\'<b>une fois</b> : une fois prise par un autre perso, elle reste à lui.</li>' +
    '<li>Une pièce garde son jet, son éveil et ses cristaux.</li><li>Quand le pass se termine, rien n\'est perdu : tout reste au coffre jusqu\'au prochain pass.</li></ul>' +
    '<div class="cc-carte-pied"><span class="cc-etat">' + (actif ? 'Actif jusqu\'au ' + fin : 'Pas de pass en cours') + '</span>' + bouton + '</div></div>' +
    '<h3 class="gr-titre">Gagner des pépites d\'or</h3><table class="cc-table"><tbody>' +
    [['Faire les 3 défis du jour', G.defis + ' par jour'], ['Monter un perso au niveau 50, 80 et 100', G.succes[50] + ' à chaque fois'], ['Île des boss : un palier de l\'alliance atteint', G.ilePalier[0] + ' à ' + G.ilePalier[G.ilePalier.length - 1] + ' par semaine'],
      ['Île des boss : une place sur le podium', G.podium.join(', ') + ' (1re, 2e, 3e place)'], ['Finir le laboratoire (le Docteur battu)', G.labo + ', ' + G.laboMax + ' fois par semaine']].map(([a, b]) => '<tr><td>' + a + '</td><td>' + PEPITE + ' ' + b + '</td></tr>').join('') + '</tbody></table>' +
    (o.journal.length ? '<h3 class="gr-titre">Derniers mouvements</h3><table class="cc-table"><tbody>' + o.journal.slice(0, 8).map((j) => '<tr><td>' + j.pourquoi.charAt(0).toUpperCase() + j.pourquoi.slice(1) + '</td><td class="' + (j.n > 0 ? 'plus' : 'moins') + '">' + (j.n > 0 ? '+' : '') + fmt(j.n) + ' ' + PEPITE + '</td></tr>').join('') + '</tbody></table>' : ''));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cc-ouvrir], [data-cc-oui], [data-cc-non], [data-cc-boutique], [data-cc-filtre], [data-cc-tri], [data-cc-sens], [data-cc-pass], [data-cc-obj], [data-cc-pris]'); if (!b || b.disabled) return;
  e.stopPropagation(); if (b.hasAttribute('data-cc-ouvrir')) { ccDemande = null; ouvrirCoffreCommun(); return; }
  if (b.hasAttribute('data-cc-non')) { ccDemande = null; ouvrirCoffreCommun(); return; }
  if (b.hasAttribute('data-cc-boutique')) { BOUT.onglet = 'passes'; ECH.sel.passes = 'pepipass'; aLaBoutique(); return; }
  if (b.dataset.ccFiltre) { filtreCoffre = b.dataset.ccFiltre; ouvrirCoffreCommun(); return; }
  if (b.dataset.ccTri || b.hasAttribute('data-cc-sens')) { const x = triSacLire(); if (b.dataset.ccTri) x.m = b.dataset.ccTri; else x.inv = !x.inv; try { localStorage.setItem('ferme-tri-sac', JSON.stringify(x)); } catch (err) { /* rien */ } ouvrirCoffreCommun(); return; }
  if (b.hasAttribute('data-cc-pass')) { prendrePass(); return; }
  if (!passActif() || typeof combat !== 'undefined' && combat) return;
  let fait = false;
  if (b.dataset.ccObj) { ccDemande = null; fait = deposerObjetCommun(b.dataset.ccObj); if (!fait) return; }
  else if (b.dataset.ccPris != null) { const it = ogr().coffre.objets[+b.dataset.ccPris]; if (!it) return; if (aMoiCoffre(it)) fait = retirerObjetCommun(it); else { ccDemande = it; ouvrirCoffreCommun(); return; } } /* (rangee par un autre perso : on demande, c'est son seul voyage) */
  else if (b.hasAttribute('data-cc-oui') && ccDemande) { fait = retirerObjetCommun(ccDemande); ccDemande = null; }
  if (!fait) return;
  sauver(); son('poser'); rendreHaut(); ouvrirCoffreCommun();
});
/* le bouton, dans la grange */
{ const ogC = ouvrirGrange; ouvrirGrange = function () {
    const r = ogC.apply(this, arguments); if (!passIci() || modaleOuverte !== 'grange') return r;
    const h = $('carte').querySelector('h2'); if (!h || h.querySelector('[data-cc-ouvrir]')) return r;
    const bt = document.createElement('button'); bt.className = 'btn ' + (passActif() ? 'kamas' : 'discret') + ' cc-ouvrir'; bt.dataset.ccOuvrir = ''; bt.textContent = 'Coffre commun';
    const f = h.querySelector('[data-fermer]'); h.insertBefore(bt, f); return r; }; }
