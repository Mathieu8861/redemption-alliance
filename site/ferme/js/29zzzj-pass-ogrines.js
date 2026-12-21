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
  toast('◆ +' + n + ' pépites d\'or : ' + pourquoi + '.', 'or'); if (modaleOuverte === 'coffre-commun') ouvrirCoffreCommun(); else if (modaleOuverte === 'boutique') ouvrirBoutique(); return true;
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
  gagnerOgrines(1000, 'cadeau de Ror', 'don-1000-2026-12-21'); /* (21/12/2026, « donne moi 1000 ogrines », Mathieu ; une seule fois, son compte seulement) */
} catch (e) { /* rien */ } }, 2000);

/* ---------- le pass ---------- */
function prendrePass() {
  if (!passIci()) return; const o = ogr(); if (o.n < PASS.prix) { toast('Il te faut ' + PASS.prix + ' pépites d\'or pour le pass (tu en as ' + o.n + ').', 'alerte'); return; }
  o.n -= PASS.prix; o.fin = Math.max(o.fin || 0, secReel()) + PASS.jours * 86400; o.journal.unshift({ t: secReel(), n: -PASS.prix, pourquoi: 'pass de ' + PASS.jours + ' jours' }); o.journal.length = Math.min(o.journal.length, 20);
  sauver(); son('niveau'); toast('◆ Pass acheté : le coffre commun est ouvert pour ' + PASS.jours + ' jours.', 'or'); ouvrirBoutique();
}

/* ---------- le coffre commun ---------- */
const RES_COFFRE = () => VENDABLES.filter((x) => !PAR_ID[x.id].temps); /* (laines, plumes, ressources de monstres : comme la grange, sans les recoltes) */
const RUNES_COFFRE = ['forge', 'parfaite', 'cristal'];
const NOM_RUNE_COFFRE = { forge: 'Runes de forgemagie', parfaite: 'Runes parfaites', cristal: 'Cristaux runiques' };
const ICONE_RUNE_COFFRE = { forge: 'rune-forge', parfaite: 'rune-parfaite', cristal: 'rune-cristal' };
let modeCoffreCommun = 10; /* (1, 10 ou 0 = tout : ce qu'un toucher deplace) */
const qteCoffre = (dispo) => (modeCoffreCommun ? Math.min(modeCoffreCommun, dispo) : dispo);

function deplacerRes(id, versCoffre) {
  const C = ogr().coffre.res, G = S_.grange; const dispo = versCoffre ? (G[id] || 0) : (C[id] || 0), q = qteCoffre(dispo); if (!(q > 0)) return;
  if (versCoffre) { G[id] -= q; if (!G[id]) delete G[id]; C[id] = (C[id] || 0) + q; } else { C[id] -= q; if (!C[id]) delete C[id]; G[id] = (G[id] || 0) + q; }
}
function deplacerRune(r, versCoffre) {
  const C = ogr().coffre.runes, R = runes(); const dispo = versCoffre ? (R[r] || 0) : (C[r] || 0), q = qteCoffre(dispo); if (!(q > 0)) return;
  if (versCoffre) { R[r] -= q; C[r] = (C[r] || 0) + q; } else { C[r] -= q; if (!C[r]) delete C[r]; R[r] = (R[r] || 0) + q; }
}
function deposerObjetCommun(k) { /* une piece du sac part au coffre, avec son jet, son eveil et ses cristaux */
  if (!(S_.sac[k] > 0) || !obj(k)) return;
  const it = { id: baseObjet(k), jet: S_.jets && S_.jets[k] ? Object.assign({}, S_.jets[k]) : null, eveil: (S_.eveils && S_.eveils[k]) || 0,
    cristaux: S_.cristaux && S_.cristaux[k] ? Object.assign({}, S_.cristaux[k]) : null, de: (S_.perso && S_.perso.nom) || '' };
  S_.sac[k]--; if (!S_.sac[k]) { delete S_.sac[k]; if (!Object.values(S_.equip || {}).includes(k)) { [S_.jets, S_.eveils, S_.cristaux, S_.neufs].forEach((M) => { if (M) delete M[k]; }); } }
  ogr().coffre.objets.push(it);
}
function retirerObjetCommun(i) { /* une piece du coffre arrive dans le sac sous une cle neuve (les cles de deux parties peuvent se croiser) */
  const L = ogr().coffre.objets, it = L[i]; if (!it || !OBJETS[it.id]) return;
  S_.nInst = (S_.nInst || 0) + 1; const nk = it.id + '~' + S_.nInst.toString(36);
  if (it.jet) (S_.jets = S_.jets || {})[nk] = it.jet; if (it.eveil) (S_.eveils = S_.eveils || {})[nk] = it.eveil; if (it.cristaux) (S_.cristaux = S_.cristaux || {})[nk] = it.cristaux;
  S_.sac[nk] = 1; marquerNeuf(nk); L.splice(i, 1);
}
/* l'objet du coffre lu comme une piece du sac, le temps de l'afficher (son jet, son eveil) */
function objCoffre(it) { const o = OBJETS[it.id]; if (!o) return null; const b = it.jet ? Object.assign({}, o, { id: it.id, stats: it.jet }) : o; return it.eveil && o.leg && typeof eveillerObjet === 'function' ? eveillerObjet(b, it.eveil, it.id) : b; }
const icoCoffre = (it) => { const o = OBJETS[it.id]; return ico(o ? o.icone || 'obj-' + (o.base || it.id) : 'obj-' + it.id); };

/* (21/12/2026, « le coffre etc c'est illisible on comprend rien c'est pas intuitif », Mathieu : la fenetre refaite en 3 onglets,
   Ressources / Equipement / Pass, le sac a gauche et le coffre a droite, chacun avec ce que fait un toucher) */
let ongletCoffre = null; /* ('res' ou 'obj') */
let filtreCoffre = 'tout'; /* (l'onglet Equipement : 'tout', un emplacement, 'rare' ou 'leg') */
/* le jet et le prix d'une piece du coffre, comme qualiteJet et reventeObjet (03-equipements.js) pour une piece du sac */
function jetCoffre(it) { const b = OBJETS[it.id], st = it.jet || (b && b.stats) || {}; if (!b) return 0.5; const L = []; Object.entries(b.stats).forEach(([c, v]) => { const [a, m] = fourchette(v, b.id, c); if (m > a) L.push(Math.max(0, Math.min(1, ((st[c] || 0) - a) / (m - a)))); }); return L.length ? L.reduce((x, y) => x + y, 0) / L.length : 1; }
const prixCoffre = (o) => { const v2 = typeof cc2Actif === 'function' && cc2Actif(); return kamasGagnes(15 * o.niv * (o.leg ? (v2 ? 30 : 1) : o.rare ? 3 : 1) * (v2 ? 2 : 1)); };
/* (21/12/2026, « l'achat du pass etc ca doit etre dans la boutique », Mathieu : le coffre (Ressources, Equipement) et la boutique de Pepito (le pass, les pepites)
   sont deux fenetres ; dans la grange, on les ouvre au coffre et au comptoir, 14l-grange-dedans.js) */
const aLaBoutique = () => { if (typeof lieu !== 'undefined' && lieu === 'dedans' && typeof allerPlace === 'function') { fermerModale(); allerPlace('boutique'); } else ouvrirBoutique(); };
function ouvrirCoffreCommun() {
  if (!passIci()) return; const o = ogr(), actif = passActif(), v = '?v=' + VERSION_MODELES, img = (n) => '<img src="assets/icones/' + n + '.png' + v + '" alt="">';
  const ong = ongletCoffre === 'obj' ? 'obj' : 'res', jr = passJoursReste();
  const kase = (attr, icone, n, titre, cls, sens) => '<div class="gr-item"><button class="gr-case cc-' + sens + (cls || '') + '" ' + attr + ' data-info="' + titre.replace(/"/g, '&quot;') + '"' + (actif ? '' : ' disabled') + '>' + icone + (n != null ? '<b>' + fmt(n) + '</b>' : '') + '</button><i class="gr-nom">' + titre + '</i></div>';
  const grille = (L, vide) => L.length ? '<div class="gr-grille cc-grille">' + L.join('') + '</div>' : '<p class="cc-vide">' + vide + '</p>';
  const R = runes(), C = o.coffre, nomP = (S_.perso && S_.perso.nom) || 'ce perso';
  const nbResC = Object.values(C.res).reduce((a, b) => a + (b > 0 ? 1 : 0), 0) + RUNES_COFFRE.filter((r) => (C.runes[r] || 0) > 0).length, nbObjC = C.objets.length;
  const nomObj = (p) => (p.leg ? '✦ ' : p.rare ? '★ ' : '') + p.nom + ' (niv. ' + p.niv + ')';
  const onglets = '<div class="vg-onglets cc-onglets">' + [['res', 'Ressources', nbResC ? nbResC + ' sorte' + (nbResC > 1 ? 's' : '') + ' au coffre' : 'coffre vide'], ['obj', 'Équipement', nbObjC ? nbObjC + ' pièce' + (nbObjC > 1 ? 's' : '') + ' au coffre' : 'coffre vide']]
    .map(([k, t, sm]) => '<button class="' + (ong === k ? 'on' : '') + '" data-cc-onglet="' + k + '">' + t + '<small>' + sm + '</small></button>').join('') + '</div>';
  let gauche, droite, filtresObj = '';
  if (ong === 'res') {
    gauche = RES_COFFRE().filter((x) => (S_.grange[x.id] || 0) > 0).map((x) => kase('data-cc-res="' + x.id + '" data-cc-vers="1"', img(x.id), S_.grange[x.id], x.nom, '', 'ranger'))
      .concat(RUNES_COFFRE.filter((r) => (R[r] || 0) > 0).map((r) => kase('data-cc-rune="' + r + '" data-cc-vers="1"', img(ICONE_RUNE_COFFRE[r]), R[r], NOM_RUNE_COFFRE[r], '', 'ranger')));
    droite = Object.keys(C.res).filter((id) => C.res[id] > 0 && PAR_ID[id]).map((id) => kase('data-cc-res="' + id + '" data-cc-vers="0"', img(id), C.res[id], PAR_ID[id].nom, '', 'reprendre'))
      .concat(RUNES_COFFRE.filter((r) => (C.runes[r] || 0) > 0).map((r) => kase('data-cc-rune="' + r + '" data-cc-vers="0"', img(ICONE_RUNE_COFFRE[r]), C.runes[r], NOM_RUNE_COFFRE[r], '', 'reprendre')));
  } else {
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
    const trier = (A) => A.sort((a, b) => { let d = 0; if (t.m === 'nom') d = String(a.o.nom).localeCompare(String(b.o.nom), 'fr', { sensitivity: 'base' }); else if (t.m !== 'conseil') d = cle(b) - cle(a); if (!d) d = a.rang - b.rang; return t.inv ? -d : d; });
    const lueur = (o) => (o.leg ? ' cc-leg' : o.rare ? ' cc-rare' : '');
    gauche = trier(L.filter((e) => e.cote === 'sac' && garde(e))).map((e) => kase('data-cc-obj="' + e.k + '"', icoObjet(e.k), S_.sac[e.k] > 1 ? S_.sac[e.k] : null, nomObj(e.o), lueur(e.o), 'ranger'));
    droite = trier(L.filter((e) => e.cote === 'coffre' && garde(e))).map((e) => kase('data-cc-pris="' + e.i + '"', icoCoffre(e.it), null, nomObj(e.o) + (e.it.de ? ', rangée par ' + e.it.de : ''), lueur(e.o), 'reprendre'));
    const nb = (f) => L.filter((x) => (f === 'tout' ? true : FR[f] ? FR[f](x.o) : x.o.emp === f)).length;
    filtresObj = '<div class="fp-filtres cc-filtres">' + [['tout', 'Tout']].concat(presents.map((e) => [e, PLURIELS_EMP[e] || NOMS_EMP[e] || e]), rarete)
      .map(([f, n]) => '<button type="button" data-cc-filtre="' + f + '" aria-pressed="' + (filtreCoffre === f) + '">' + n + ' <small>' + nb(f) + '</small></button>').join('') + '</div>' +
      '<div class="fa-tri cc-tri"><span>Tri</span>' + TRI_SAC.map(([k, n]) => '<button type="button" data-cc-tri="' + k + '" aria-pressed="' + (t.m === k) + '">' + n + '</button>').join('') +
      '<button type="button" class="fa-sens" data-cc-sens aria-label="Inverser l’ordre" title="Inverser l’ordre">' + (t.inv ? '↑' : '↓') + '</button></div>';
  }
  const qte = ong === 'res' ? '<div class="cc-qte">Quantité à chaque toucher :' + [[1, '1'], [10, '10'], [0, 'Tout']].map(([q, t]) => '<button class="btn ' + (modeCoffreCommun === q ? 'kamas' : 'discret') + '" data-cc-mode="' + q + '">' + t + '</button>').join('') + '</div>'
    : '<p class="cc-aide">Une pièce passe seule, avec son jet, son éveil et ses cristaux.</p>';
  const tete = actif ? '<span class="cc-pastille on">Pass : encore ' + jr + ' jour' + (jr > 1 ? 's' : '') + '</span>' : '<span class="cc-pastille">Coffre fermé</span>';
  const corps = (actif ? qte : '<div class="cc-ferme"><span>Le coffre est fermé : tu vois ce qu\'il contient, mais pour ranger ou reprendre, il te faut le pass. Pépito le vend à sa boutique.</span><button class="btn kamas" data-cc-boutique>Aller à la boutique</button></div>') + filtresObj +
    '<div class="cc-deux"><section class="cc-col"><h3>Sac de ' + nomP + '<small>Touche pour ranger au coffre</small></h3>' + grille(gauche, ong === 'res' ? 'Aucune ressource à ranger.' : 'Aucune pièce dans ton sac.') + '</section>' +
    '<div class="cc-fleches" aria-hidden="true"><span>→</span><span>←</span></div>' +
    '<section class="cc-col coffre"><h3>Coffre commun<small>Touche pour reprendre dans ton sac</small></h3>' + grille(droite, 'Rien ici pour l\'instant. Range quelque chose depuis ton sac, à gauche.') + '</section></div>';
  ouvrirModale('coffre-commun', '<h2>Coffre commun' + tete + '<button data-fermer aria-label="Fermer">✕</button></h2>' +
    '<p class="cc-intro">Un coffre partagé par tous les persos de ton compte : range avec un perso, reprends avec un autre.</p>' + onglets + corps);
  $('carte').classList.add('grange');
}
/* LA BOUTIQUE DE PEPITO : le pass, les pepites d'or */
const MOTS_PEPITO = ['Des pépites d\'or contre un pass, et ton coffre s\'ouvre à tous tes persos !', 'Une pépite par-ci, une pépite par-là… elles finissent toutes ici.', 'Tes autres persos te diront merci, crois-moi.', 'Fais tes défis du jour : c\'est la pépite la plus facile.'];
function ouvrirBoutique() {
  if (!passIci()) return; const o = ogr(), actif = passActif(), G = PASS.gains;
  const manque = PASS.prix - o.n, bouton = o.n >= PASS.prix ? '<button class="btn kamas" data-cc-pass>' + (actif ? 'Prolonger de ' + PASS.jours + ' jours' : 'Acheter le pass') + ' : ' + PASS.prix + ' ◆</button>'
    : '<span class="cc-manque">Il te manque <b>' + fmt(manque) + '</b> pépites d\'or.</span>';
  const fin = actif ? new Date(o.fin * 1000).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const mot = MOTS_PEPITO[(ouvrirBoutique.n = ((ouvrirBoutique.n || 0) + 1)) % MOTS_PEPITO.length];
  ouvrirModale('boutique', '<h2>Boutique de Pépito<span class="gr-valeur"><b class="cc-ogr">◆ ' + fmt(o.n) + '</b> pépites d\'or</span><button data-fermer aria-label="Fermer">✕</button></h2>' +
    '<p class="cc-pepito"><b>Pépito :</b> « ' + mot + ' »</p>' +
    '<div class="cc-carte' + (actif ? ' on' : '') + '"><div class="cc-carte-tete"><b>Pass du coffre commun</b><span>' + PASS.jours + ' jours pour ' + PASS.prix + ' ◆</span></div>' +
    '<ul class="cc-liste"><li>Tu ranges des ressources, des runes et des pièces dans un coffre que <b>tous tes persos</b> partagent.</li><li>Tu les reprends avec n\'importe quel autre perso de ton compte.</li>' +
    '<li>Une pièce garde son jet, son éveil et ses cristaux.</li><li>Quand le pass se termine, rien n\'est perdu : tout reste au coffre jusqu\'au prochain pass.</li></ul>' +
    '<div class="cc-carte-pied"><span class="cc-etat">' + (actif ? 'Actif jusqu\'au ' + fin : 'Pas de pass en cours') + '</span>' + bouton + '</div></div>' +
    '<h3 class="gr-titre">Gagner des pépites d\'or</h3><table class="cc-table"><tbody>' +
    [['Faire les 3 défis du jour', G.defis + ' par jour'], ['Monter un perso au niveau 50, 80 et 100', G.succes[50] + ' à chaque fois'], ['Île des boss : un palier de l\'alliance atteint', G.ilePalier[0] + ' à ' + G.ilePalier[G.ilePalier.length - 1] + ' par semaine'],
      ['Île des boss : une place sur le podium', G.podium.join(', ') + ' (1re, 2e, 3e place)'], ['Finir le laboratoire (le Docteur battu)', G.labo + ', ' + G.laboMax + ' fois par semaine']].map(([a, b]) => '<tr><td>' + a + '</td><td>◆ ' + b + '</td></tr>').join('') + '</tbody></table>' +
    (o.journal.length ? '<h3 class="gr-titre">Derniers mouvements</h3><table class="cc-table"><tbody>' + o.journal.slice(0, 8).map((j) => '<tr><td>' + j.pourquoi.charAt(0).toUpperCase() + j.pourquoi.slice(1) + '</td><td class="' + (j.n > 0 ? 'plus' : 'moins') + '">' + (j.n > 0 ? '+' : '') + fmt(j.n) + ' ◆</td></tr>').join('') + '</tbody></table>' : ''));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cc-ouvrir], [data-cc-onglet], [data-cc-boutique], [data-cc-filtre], [data-cc-tri], [data-cc-sens], [data-cc-pass], [data-cc-mode], [data-cc-res], [data-cc-rune], [data-cc-obj], [data-cc-pris]'); if (!b || b.disabled) return;
  e.stopPropagation(); if (b.hasAttribute('data-cc-ouvrir')) { ongletCoffre = null; ouvrirCoffreCommun(); return; }
  if (b.dataset.ccOnglet) { ongletCoffre = b.dataset.ccOnglet; son('poser'); ouvrirCoffreCommun(); return; }
  if (b.hasAttribute('data-cc-boutique')) { aLaBoutique(); return; }
  if (b.dataset.ccFiltre) { filtreCoffre = b.dataset.ccFiltre; ouvrirCoffreCommun(); return; }
  if (b.dataset.ccTri || b.hasAttribute('data-cc-sens')) { const x = triSacLire(); if (b.dataset.ccTri) x.m = b.dataset.ccTri; else x.inv = !x.inv; try { localStorage.setItem('ferme-tri-sac', JSON.stringify(x)); } catch (err) { /* rien */ } ouvrirCoffreCommun(); return; }
  if (b.hasAttribute('data-cc-pass')) { prendrePass(); return; }
  if (b.hasAttribute('data-cc-mode')) { modeCoffreCommun = +b.dataset.ccMode; ouvrirCoffreCommun(); return; }
  if (!passActif() || typeof combat !== 'undefined' && combat) return;
  if (b.dataset.ccRes) deplacerRes(b.dataset.ccRes, b.dataset.ccVers === '1');
  else if (b.dataset.ccRune) deplacerRune(b.dataset.ccRune, b.dataset.ccVers === '1');
  else if (b.dataset.ccObj) deposerObjetCommun(b.dataset.ccObj);
  else if (b.dataset.ccPris != null) retirerObjetCommun(+b.dataset.ccPris);
  sauver(); son('poser'); rendreHaut(); ouvrirCoffreCommun();
});
/* le bouton, dans la grange */
{ const ogC = ouvrirGrange; ouvrirGrange = function () {
    const r = ogC.apply(this, arguments); if (!passIci() || modaleOuverte !== 'grange') return r;
    const h = $('carte').querySelector('h2'); if (!h || h.querySelector('[data-cc-ouvrir]')) return r;
    const bt = document.createElement('button'); bt.className = 'btn ' + (passActif() ? 'kamas' : 'discret') + ' cc-ouvrir'; bt.dataset.ccOuvrir = ''; bt.textContent = '◆ Coffre commun';
    const f = h.querySelector('[data-fermer]'); h.insertBefore(bt, f); return r; }; }
