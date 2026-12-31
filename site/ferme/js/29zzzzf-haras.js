'use strict';
/* LE HARAS DES DRAGODINDES (24/12/2026, par Discord : « j'aimerai bien faire un nouvelle enclos de bête à débloquer au niveau 120 », Mathieu). Derriere SORTIE_P12 : son compte seulement.
   - un batiment de 6 cases (3 sur 2, comme la Geliere) : ecurie a trois stalles, sellerie, mangeoire, abreuvoir et cour. Trois niveaux : 3, 4 puis 5 Dragodindes ;
   - elles mangent les cereales du haut niveau (Frostiz, Quisnoa, Sorgho de Moon) : un repas dure 30 min et coute 2 grains par Dragodinde ; la cereale donne la vitesse ;
   - le ventre plein, chaque adulte donne un crin toutes les 12 min : plus sa robe est rare, plus il se vend cher ;
   - on n'achete que la Rousse et l'Amande : l'Indigo, l'Ebene et la Doree ne viennent que des croisements.
   Le temps passe par avancer (06-temps.js) : l'absence compte. Modeles : blender/decos-v2/decos/haras-commun.py (haras1 a haras3) et blender/haras/dragodinde.py (une seule
   Dragodinde a squelette, legere, peinte a la couleur de chaque robe par ses sommets). */
if (SORTIE_P12) {
/* ---------- les donnees ---------- */
const HARAS = { niv: 120, couts: [600000, 400000, 800000], places: [0, 3, 4, 5], attente: [0, 5, 6, 8], reserve: [0, 6, 8, 10], repas: 30 * MIN, grains: 2, crin: 12 * MIN, gestation: 60 * MIN, bebe: 120 * MIN, repos: 180 * MIN, xpNaissance: 400 };
const CEREALES = [{ id: 'frostiz', vit: 1, coul: '#bfefff' }, { id: 'quisnoa', vit: 1.25, coul: '#d8505a' }, { id: 'sorgho', vit: 1.5, coul: '#c06a3c' }];
/* (peau, clair, ventre, crin, corne : les couleurs du modele ; c : celle de l'interface ; prix : l'achat ; vente : la revente) */
const ROBES = {
  rousse: { nom: 'Rousse', peau: ['#c8642e', '#e08a4a', '#f2c08a', '#8e2f1a', '#f3e2b0'], c: '#e08a4a', crin: 'crin_roux', nomCrin: 'Crin roux', px: 500, xp: 30, prix: 12000, vente: 3000 },
  amande: { nom: 'Amande', peau: ['#d8c49a', '#ead8b0', '#f8eedc', '#9a7440', '#fff2cc'], c: '#ead8b0', crin: 'crin_amande', nomCrin: 'Crin amande', px: 500, xp: 30, prix: 12000, vente: 3000 },
  indigo: { nom: 'Indigo', peau: ['#4a5aa8', '#6a7ac8', '#a8b4ea', '#a9b8ff', '#f3ead2'], c: '#8a9aea', crin: 'crin_indigo', nomCrin: 'Crin indigo', px: 700, xp: 45, vente: 6000 },
  ebene: { nom: 'Ébène', peau: ['#4b4356', '#685f76', '#a298ac', '#241e30', '#ead9a8'], c: '#b0a4ba', crin: 'crin_ebene', nomCrin: 'Crin d\'ébène', px: 900, xp: 60, vente: 10000 },
  doree: { nom: 'Dorée', peau: ['#e8b84a', '#f6d27a', '#fff1b8', '#ffe88a', '#fff7dd'], c: '#ffd45e', crin: 'crin_dore', nomCrin: 'Crin doré', px: 1250, xp: 90, vente: 18000 }
};
const COMMUNES = ['rousse', 'amande'];
/* les croisements : [les deux parents, le petit rare, une chance sur n] ; sinon, la robe d'un des parents */
const CROISEMENTS = [[['rousse', 'amande'], 'indigo', 3], [['indigo', 'rousse'], 'ebene', 4], [['indigo', 'amande'], 'ebene', 4], [['ebene', 'indigo'], 'doree', 5]];
const croisement = (a, b) => CROISEMENTS.find(([P]) => (P[0] === a && P[1] === b) || (P[0] === b && P[1] === a)) || null;
const NOMS_DRAGO = ['Paprika', 'Muscade', 'Réglisse', 'Safran', 'Cannelle', 'Noisette', 'Tornade', 'Mirabelle', 'Pistache', 'Zéphyr', 'Comète', 'Sésame', 'Olive', 'Vanille', 'Truffe', 'Moutarde', 'Tempête', 'Ardoise', 'Bourrasque', 'Garance', 'Braise', 'Nacre', 'Orage', 'Cardamome'];
Object.values(ROBES).forEach((R) => { const L = { id: R.crin, nom: R.nomCrin, prix: R.px, xp: R.xp }; PAR_ID[L.id] = L; VENDABLES.push(L); if (S_ && S_.cours && !S_.cours[L.id]) S_.cours[L.id] = 1; });
const PHRASE_NIV = ['3 places, 5 crins en attente par Dragodinde.', 'Toit de tuiles, lanternes et bannières : 4 places, 6 crins en attente.', 'Soubassement de pierre et girouette dorée : 5 places, 8 crins en attente.'];
AMELIOS.push({ id: 'haras', nom: 'Le haras des Dragodindes', desc: 'L\'élevage des Dragodindes, sur 6 cases d\'herbe (3 sur 2). ' + PHRASE_NIV.map((t, i) => 'Niveau ' + (i + 1) + ' : ' + t[0].toLowerCase() + t.slice(1)).join(' '), couts: HARAS.couts.slice(), nivs: HARAS.couts.map(() => HARAS.niv), construit: true, manquePlace: () => (blocLibreHaras() ? '' : 'Libère 6 cases d\'herbe d\'un seul tenant (3 sur 2)') });
PALIERS_BAT.haras = PHRASE_NIV; BATIS.haras = 'le haras'; ICONES.haras = 'haras';
GAINS.haras = { role: 'Tes Dragodindes y donnent des crins à vendre, et leurs croisements font naître des robes rares.', looks: [null, 'l\'écurie de bois', 'l\'écurie aux tuiles rouges', 'le haras de Redemption'], stats: [['cases', 'Places pour tes Dragodindes', HARAS.places], ['laine', 'Crins en attente par Dragodinde', HARAS.attente], ['repas', 'Repas dans la mangeoire', HARAS.reserve]], neufs: { 1: [['cases', 'Il prend 6 cases d\'herbe (3 sur 2)']] } };
{ const A = CATS_AMELIO.find((c) => c[0] === 'animaux'); if (A) { A[3] = A[3].replace('tes Tofus et tes Gelées : plus de laine, de plumes et de pots de gelée.', 'tes Tofus, tes Gelées et tes Dragodindes : plus de laine, de plumes, de pots et de crins.'); A[4].push('haras'); } const k = CONSTRUCTIONS.indexOf('geliere'); CONSTRUCTIONS.splice(k + 1, 0, 'haras'); }
if (typeof DA_TONS !== 'undefined') DA_TONS.haras = 'orange';
if (typeof AIDE_LECONS !== 'undefined') AIDE_LECONS.haras = 'haras';
if (typeof LECONS_AIDE !== 'undefined') LECONS_AIDE.push({ id: 'haras', titre: 'Le haras des Dragodindes', ico: 'haras', resume: 'Des crins à vendre, et des robes rares à faire naître.',
  pages: [() => `Le <em>haras</em> se construit au <em>niveau ${HARAS.niv}</em> pour ${fmt(HARAS.couts[0])} kamas (HDV, onglet Construire). Il prend 6 cases d’herbe libres d’un seul tenant, 3 sur 2 : fais-lui de la place avec Aménager si besoin.`,
    () => `Achète tes premières Dragodindes dans la fenêtre du haras, puis remplis la mangeoire : ${CEREALES.map((g) => PAR_ID[g.id].nom + ' ' + fmtV(g.vit)).join(', ')}. Un repas dure ${dureeLisible(HARAS.repas)} et coûte ${HARAS.grains} grains par Dragodinde. Le ventre plein, chaque adulte donne <em>un crin toutes les ${dureeLisible(HARAS.crin)}</em>. Meilleure est la céréale, plus ils viennent vite.`,
    () => `Les crins se vendent à l’HDV, plus ou moins cher selon la robe : ${Object.values(ROBES).map((R) => R.nom + ' ' + fmt(prix(R.crin))).join(', ')} kamas en ce moment. Quand tous les crins attendent, elles arrêtent de manger : rien ne se perd.`,
    () => `L’<em>Indigo</em>, l’<em>Ébène</em> et la <em>Dorée</em> ne s’achètent pas. Croise deux adultes au ventre plein : ${CROISEMENTS.filter((c, i) => i !== 2).map(([P, c, n]) => (c === 'ebene' ? 'Indigo et une robe commune' : P.map((x) => ROBES[x].nom).join(' et ')) + ' : ' + ROBES[c].nom + ', ' + n1(n)).join(' ; ')}. Sinon, le petit prend la robe d’un parent. Il naît au bout de ${dureeLisible(HARAS.gestation)}, grandit en ${dureeLisible(HARAS.bebe)} de repas, et ses parents se reposent ${dureeLisible(HARAS.repos)}.`] });
/* ---------- l'etat ---------- */
const fmtV = (v) => '×' + String(v).replace('.', ','), n1 = (n) => '1 chance sur ' + n, nivH = () => Math.min(3, niv('haras'));
const etatH = () => { const h = S_.haras || (S_.haras = { betes: [], file: [], reste: 0, en: null, gest: null }); if (!Array.isArray(h.betes)) h.betes = []; if (!Array.isArray(h.file)) h.file = []; return h; };
const placesH = () => HARAS.places[nivH()], attenteH = () => HARAS.attente[nivH()], reserveH = () => HARAS.reserve[nivH()];
const cereale = (id) => CEREALES.find((g) => g.id === id) || CEREALES[0], adulteH = (b) => !b.bebe, prixRepasH = () => Math.max(1, etatH().betes.length) * HARAS.grains;
const crinsH = () => etatH().betes.reduce((t, b) => t + (b.crins || 0), 0), faimH = () => { const h = etatH(); return h.betes.length > 0 && !(h.reste > 0) && !h.file.length; };
const prisesH = () => { const h = etatH(); return h.betes.length + (h.gest ? 1 : 0); }, venteH = (b) => kamasGagnes(ROBES[b.c].vente);
const nomNeuf = () => { const pris = etatH().betes.map((b) => b.nom), L = NOMS_DRAGO.filter((n) => !pris.includes(n)); return hasard(L.length ? L : NOMS_DRAGO); };
const empecheCroiser = (b, t) => (b.bebe ? 'encore petite' : (b.repos || 0) > t ? 'se repose ' + dureeLisible(b.repos - t) : '');
/* ---------- le temps : la mangeoire se vide, les crins poussent, les petits grandissent ---------- */
function tempsHaras(dt, t) {
  const h = etatH(), mx = attenteH(); let ch = false; if (!niv('haras')) return ch;
  for (let k = 0, r = dt; k < 400 && r > 0.5 && h.betes.length; k++) {
    const v0 = cereale(h.en || h.file[0]).vit; let besoin = 0; /* (de jeu, en ms, avant que plus personne n'ait rien a faire du repas) */
    h.betes.forEach((b) => { besoin = Math.max(besoin, b.bebe ? HARAS.bebe - (b.grandi || 0) : b.crins < mx ? ((mx - b.crins) * HARAS.crin - (b.accu || 0)) / v0 : 0); });
    if (besoin <= 0) break;
    if (!(h.reste > 0)) { const g = h.file.shift(); if (!g) { h.en = null; break; } h.en = g; h.reste = HARAS.repas; ch = true; }
    const s = cereale(h.en).vit, d = Math.min(r, h.reste, besoin + 1); h.reste -= d; r -= d;
    h.betes.forEach((b) => {
      if (b.bebe) { b.grandi = (b.grandi || 0) + d; if (b.grandi >= HARAS.bebe) { delete b.bebe; delete b.grandi; b.crins = 0; b.accu = 0; ch = true; toast(b.nom + ' est adulte : elle donnera des crins.', 'or'); } return; }
      if (b.crins >= mx) return; b.accu = (b.accu || 0) + d * s; while (b.accu >= HARAS.crin && b.crins < mx) { b.crins++; b.accu -= HARAS.crin; ch = true; } if (b.crins >= mx) b.accu = 0; });
    if (h.reste <= 0) { h.reste = 0; if (!h.file.length) { h.en = null; ch = true; } }
  }
  if (h.gest && t >= h.gest.fin) { naitre(t); ch = true; }
  return ch;
}
function naitre(t) {
  const h = etatH(), g = h.gest, X = croisement(g.a, g.b), c = X && Math.random() < 1 / X[2] ? X[1] : Math.random() < 0.5 ? g.a : g.b, b = { c, nom: nomNeuf(), crins: 0, accu: 0, bebe: true, grandi: 0, nee: t }; h.gest = null; h.betes.push(b);
  gagnerXp(HARAS.xpNaissance); son('quete'); toast((X && c === X[1] ? 'Une robe rare ! ' : '') + b.nom + ', une petite ' + ROBES[c].nom + ', vient de naître au haras.', 'or'); if (X && c === X[1] && typeof confettis === 'function') confettis(24); majBetes(); return b;
}
{ const av0 = avancer; avancer = function (maintenant) { const dt = borne(maintenant - S_.vu, 0, 10 * 3600e3), r = av0.apply(this, arguments); try { if (tempsHaras(dt, maintenant)) { rendreCasesBulles(); rendreGrange(); rafraichirH(); } } catch (e) { console.error('haras', e); } return r; }; }
const rafraichirH = () => { if (modaleOuverte === 'haras' && !document.querySelector('#modale .confirme')) { const c = $('carte'), y = c.scrollTop; ouvrirHaras(); c.scrollTop = y; } };
/* ---------- les gestes ---------- */
function ramasserCrins() {
  const h = etatH(), N = {}; let n = 0, xp = 0; h.betes.forEach((b) => { if (!b.crins) return; const R = ROBES[b.c]; N[R.crin] = (N[R.crin] || 0) + b.crins; n += b.crins; xp += b.crins * R.xp; b.crins = 0; });
  if (!n) return 0; Object.entries(N).forEach(([id, q]) => { S_.grange[id] = (S_.grange[id] || 0) + q; }); gagnerXp(xp); son('tonte');
  toast('+' + Object.entries(N).map(([id, q]) => q + ' ' + PAR_ID[id].nom.replace('Crin', q > 1 ? 'Crins' : 'Crin').replace(/ (roux|amande|indigo|doré)$/, (m, a) => ' ' + (q > 1 && a === 'doré' ? 'dorés' : a))).join(', ') + (gagnerXp.dernier > 0 ? ' et ' + fmt(gagnerXp.dernier) + ' XP.' : ' à la grange.'), 'or');
  sauver(); rendreGrange(); rendreHaut(); rendreCasesBulles(); return n;
}
function servirCereale(id) {
  const h = etatH(), g = PAR_ID[id], p = prixRepasH(), st = S_.grange[id] || 0, libres = reserveH() - h.file.length, n = Math.min(libres, Math.floor(st / p));
  if (!h.betes.length) { toast('Ton haras est vide : achète d\'abord une Dragodinde.'); return; }
  if (libres <= 0) { toast('La mangeoire est déjà pleine.'); return; }
  if (n <= 0) { toast('Il te faut ' + p + ' ' + g.nom + ' par repas, ' + HARAS.grains + ' par Dragodinde : tu en as ' + st + '.', 'alerte'); return; }
  S_.grange[id] -= n * p; for (let i = 0; i < n; i++) h.file.push(id); son('avoine');
  toast(n + ' repas de ' + g.nom + ' dans la mangeoire : ' + dureeLisible(n * HARAS.repas) + ' de crins' + (cereale(id).vit > 1 ? ', vitesse ' + fmtV(cereale(id).vit) : '') + '.', 'or');
  sauver(); rendreGrange(); rendreCasesBulles(); majGrainH(); aTable(); if (modaleOuverte === 'haras') rafraichirH();
}
function acheterDrago(c) {
  const h = etatH(), R = ROBES[c]; if (!R || !R.prix) return; if (prisesH() >= placesH()) { toast('Plus de place au haras' + (h.gest ? ' : celle du petit à naître est gardée' : '') + '.', 'alerte'); return; } if (S_.kamas < R.prix) { toast('Il te manque ' + fmt(R.prix - S_.kamas) + ' kamas.'); return; }
  S_.kamas -= R.prix; const b = { c, nom: nomNeuf(), crins: 0, accu: 0 }; h.betes.push(b); son('kamas'); toast(b.nom + ', ta Dragodinde ' + R.nom + ', rejoint le haras.', 'or'); rendreHaut(); rendreGrange(); majBetes(); rendreCasesBulles(); sauver(); rafraichirH();
}
function vendreDrago(k, nom, ok) {
  const h = etatH(), b = h.betes[k]; if (!b || b.nom !== nom) { ouvrirHaras(); return; } const R = ROBES[b.c], px = venteH(b); if (b.bebe) { toast(b.nom + ' est trop petite pour partir.', 'alerte'); return; }
  if (!ok) { ouvrirModale('haras', entete('Vendre ' + b.nom + ' ?') + '<div class="confirme"><div class="gros">' + imgH('drago-' + b.c) + '</div><p>' + b.nom + ', ta Dragodinde ' + R.nom + ', part à l\'HDV pour <b>' + fmt(px) + ' kamas</b>. Une place se libère au haras.' + (COMMUNES.includes(b.c) ? '' : '<br><b>Une robe rare ne s\'achète pas.</b>') + '</p><div class="boutons"><button class="btn discret" data-hr-retour>Retour</button><button class="btn kamas" data-hr-vendre-ok="' + k + '" data-nom="' + echapper(b.nom) + '">Vendre ' + fmt(px) + ' ' + KAMA + '</button></div></div>'); return; }
  if (b.crins) ramasserCrins(); h.betes.splice(k, 1); choix = []; S_.kamas += px; compter('kamasVentes', px); son('kamas'); toast(b.nom + ' est vendue : +' + fmt(px) + ' kamas.', 'or'); majBetes(); rendreHaut(); rendreGrange(); rendreCasesBulles(); sauver(); ouvrirHaras();
}
let choix = []; /* (les parents touches dans la fenetre) */
function croiserDragos() {
  const h = etatH(), t = Date.now(), P = choix.map((n) => h.betes.find((b) => b.nom === n)).filter(Boolean); if (h.gest || P.length !== 2 || P.some((b) => empecheCroiser(b, t))) return;
  if (faimH()) { toast('Elles ont faim : remplis d\'abord la mangeoire.', 'alerte'); return; } if (prisesH() >= placesH()) { toast('Il faut une place libre pour le petit.', 'alerte'); return; }
  h.gest = { a: P[0].c, b: P[1].c, na: P[0].nom, nb: P[1].nom, fin: t + HARAS.gestation }; P.forEach((b) => { b.repos = t + HARAS.gestation + HARAS.repos; }); choix = []; son('bebe'); toast(P[0].nom + ' et ' + P[1].nom + ' attendent un petit : il naît dans ' + dureeLisible(HARAS.gestation) + '.', 'or'); seRapprocher(P); sauver(); rafraichirH();
}
document.addEventListener('click', (e) => { const x = e.target.closest && e.target.closest('[data-hr-grain],[data-hr-achat],[data-hr-vendre],[data-hr-vendre-ok],[data-hr-retour],[data-hr-crins],[data-hr-parent],[data-hr-croiser]'); if (!x || !S_ || x.disabled) return; const D = x.dataset;
  if (D.hrGrain) servirCereale(D.hrGrain); else if (D.hrAchat) acheterDrago(D.hrAchat); else if (D.hrVendre) vendreDrago(+D.hrVendre, D.nom); else if (D.hrVendreOk) vendreDrago(+D.hrVendreOk, D.nom, true); else if (D.hrRetour !== undefined) ouvrirHaras();
  else if (D.hrCrins !== undefined) { ramasserCrins(); rafraichirH(); } else if (D.hrParent) { const n = D.hrParent; choix = choix.includes(n) ? choix.filter((y) => y !== n) : choix.concat(n).slice(-2); son('touche'); rafraichirH(); } else if (D.hrCroiser !== undefined) croiserDragos(); });
/* ---------- la fenetre ---------- */
const insec = (x) => String(x).replace(/ /g, '\u00a0');
const imgH = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">';
function ouvrirHaras() {
  if (!niv('haras')) { ouvrirHdv('construire'); return; }
  const h = etatH(), L = h.betes, t = Date.now(), mx = attenteH(), faim = faimH(), enc = cereale(h.en || h.file[0]), nC = crinsH(), ad = L.filter(adulteH), max = ad.length * mx, reste = h.reste + h.file.length * HARAS.repas, libres = placesH() - prisesH(), plein = ad.length > 0 && nC >= max && ad.length === L.length;
  const ouvert = (id) => (modaleOuverte === 'haras' && (document.querySelector('#modale details[data-volet="' + id + '"]') || {}).open ? ' open' : '');
  const etat = (cls, a, b) => '<div class="arn-etat' + (cls ? ' ' + cls : '') + '"><small>' + a + '</small><b>' + b + '</b></div>';
  const etats = '<div class="arn-etats">' + etat('', 'Dragodindes', L.length + ' sur ' + placesH()) + etat(!L.length ? '' : faim ? 'mauvais' : 'bon', 'Repas', !L.length ? 'aucun' : faim ? 'Elles ont faim' : plein ? 'Elles se reposent' : PAR_ID[enc.id].nom.split(' ')[0]) + etat('', 'Vitesse', fmtV(faim || !L.length ? 0 : enc.vit)) + etat(L.length && faim ? 'mauvais' : '', 'Mangeoire', reste > 0 ? dureeLisible(reste) : 'vide') + '</div>';
  const proch = Math.min(...ad.filter((b) => b.crins < mx).map((b) => (HARAS.crin - (b.accu || 0)) / enc.vit)), valeur = L.reduce((s, b) => s + (b.crins || 0) * prix(ROBES[b.c].crin), 0);
  const suite = faim ? 'Tes Dragodindes ont faim : remplis la mangeoire.' : !ad.length ? 'Les petites donneront des crins une fois adultes.' : nC >= max ? 'Plus de place : ramasse-les.' : 'Le prochain dans ' + dureeLisible(Math.max(1000, proch)) + '.';
  const crins = '<div class="vl-plumes" style="--p:' + Math.min(1, nC / Math.max(1, max)).toFixed(3) + '"><div class="vl-rond"><span>' + imgH(ROBES[(L.slice().sort((a, b) => (b.crins || 0) - (a.crins || 0))[0] || { c: 'rousse' }).c].crin) + '</span></div><div><div><span class="vl-titre">Crins à ramasser</span><b class="vl-nb">' + nC + ' / ' + max + '</b></div><div class="vl-l2">' + suite + '</div>' + (valeur ? '<div class="vl-l2 vl-or">' + fmt(valeur) + ' ' + KAMA + ' à l\'HDV</div>' : '') + '</div><button class="btn kamas" data-hr-crins' + (nC ? '' : ' disabled') + '>Ramasser</button></div>';
  const cases = '<div class="vg-file" aria-label="Repas dans la mangeoire">' + Array.from({ length: reserveH() }, (_, k) => { const g = h.file[k]; return '<i' + (g ? ' class="on" style="--g:' + cereale(g).coul + '"' : '') + '></i>'; }).join('') + '<b>' + h.file.length + ' / ' + reserveH() + ' repas</b></div>';
  const p = prixRepasH(), tuiles = CEREALES.map((g) => { const c = PAR_ID[g.id], st = S_.grange[g.id] || 0, sert = h.en === g.id; return '<button class="enc-ration vg-grain' + (sert ? ' choisie' : '') + (st >= p ? '' : ' manque') + '" data-hr-grain="' + g.id + '"' + (L.length ? '' : ' disabled') + '>' + (sert ? '<em>Servi</em>' : '') + imgH(g.id) + '<b>' + c.nom.split(' ')[0] + '</b><i>' + fmt(st) + ' en stock</i><span class="enc-donne vg-vit">' + imgH('crin_roux') + '<span>' + fmtV(g.vit) + '</span></span></button>'; }).join('');
  const ligne = (b, k) => { const R = ROBES[b.c], prog = b.bebe ? b.grandi / HARAS.bebe : b.crins >= mx ? 1 : (b.accu || 0) / HARAS.crin;
    const e = b.bebe ? (faim ? '<span class="gl-faim">A faim, elle ne grandit plus</span>' : 'Adulte dans <b>' + dureeLisible(HARAS.bebe - b.grandi) + '</b> de repas') : b.crins >= mx ? '<span class="gl-pret">' + b.crins + ' crins prêts</span>' : faim ? '<span class="gl-faim">A faim</span>' : 'Un crin dans <b>' + dureeLisible(Math.max(1000, (HARAS.crin - (b.accu || 0)) / enc.vit)) + '</b>';
    return '<div class="gl-ligne hr-ligne" style="--c:' + R.c + ';--p:' + Math.min(1, prog).toFixed(3) + '"><div class="gl-rond"><span>' + imgH('drago-' + b.c) + '</span></div><div><div><span class="gl-nom">' + echapper(b.nom) + '</span><span class="gl-type">' + R.nom + '</span>' + (b.bebe ? '<span class="gl-orig">petite</span>' : '') + '</div><div class="gl-etat">' + e + ((b.repos || 0) > t && !(h.gest && (h.gest.na === b.nom || h.gest.nb === b.nom)) ? ' · repos ' + dureeLisible(b.repos - t) : '') + '</div>' +
      '<div class="gl-repas"><span class="gl-fr">' + imgH(R.crin) + (b.bebe ? 0 : b.crins) + ' / ' + mx + '</span><span>' + fmt(prix(R.crin)) + ' ' + KAMA + ' le crin</span></div></div><div class="gl-act">' + (b.bebe ? '' : '<button class="gl-vendre" data-hr-vendre="' + k + '" data-nom="' + echapper(b.nom) + '">Vendre ' + fmt(venteH(b)) + ' ' + KAMA + '</button>') + '</div></div>'; };
  const achats = COMMUNES.map((c) => { const R = ROBES[c]; return '<button class="enc-ration' + (S_.kamas >= R.prix ? '' : ' manque') + '" data-hr-achat="' + c + '"' + (libres > 0 ? '' : ' disabled') + '>' + imgH('drago-' + c) + '<b>' + R.nom + '</b><i>' + (libres > 0 ? 'à vendre' : 'plus de place') + '</i><span class="enc-donne hr-prix">' + fmt(R.prix) + ' ' + KAMA + '</span></button>'; }).join('') +
    ['indigo', 'ebene', 'doree'].map((c) => '<div class="enc-ration hr-rare"><span class="' + (L.some((b) => b.c === c) ? 'hr-vue' : 'hr-ombre') + '">' + imgH('drago-' + c) + '</span><b>' + ROBES[c].nom + '</b><i>à faire naître</i></div>').join('');
  /* croiser : on touche les deux parents, la chance du petit rare s'affiche */
  choix = choix.filter((n) => { const b = L.find((y) => y.nom === n); return b && !empecheCroiser(b, t); });
  const P = choix.map((n) => L.find((b) => b.nom === n)), X = P.length === 2 && croisement(P[0].c, P[1].c);
  const puce = (c, txt) => '<span class="hr-puce" style="--c:' + ROBES[c].c + '">' + imgH('drago-' + c) + '<span><b>' + ROBES[c].nom + '</b><small>' + txt + '</small></span></span>';
  const parents = L.filter(adulteH).map((b) => { const m = empecheCroiser(b, t); return '<button class="hr-parent' + (choix.includes(b.nom) ? ' choisi' : '') + '" style="--c:' + ROBES[b.c].c + '" data-hr-parent="' + echapper(b.nom) + '"' + (m ? ' disabled' : '') + '>' + imgH('drago-' + b.c) + '<b>' + echapper(b.nom) + '</b><small>' + (m || ROBES[b.c].nom) + '</small></button>'; }).join('');
  const bloque = libres <= 0 ? 'Il faut une place libre pour le petit.' : faim ? 'Elles doivent avoir mangé.' : L.filter((b) => !empecheCroiser(b, t)).length < 2 ? 'Il te faut deux adultes reposées.' : P.length < 2 ? 'Touche les deux parents.' : '';
  const autres = P.length === 2 ? [...new Set(P.map((b) => b.c))] : [];
  const petit = P.length === 2 ? '<div class="atl-titre">Le petit sera</div><div class="hr-puces">' + (X ? puce(X[1], n1(X[2])) : '') + autres.map((c) => puce(c, X ? 'sinon' : autres.length > 1 ? '1 chance sur 2' : 'à coup sûr')).join('') + '</div>' : '';
  const croiser = h.gest ? '<div class="vl-plumes hr-gest" style="--p:' + borne(1 - (h.gest.fin - t) / HARAS.gestation, 0.03, 1).toFixed(3) + '"><div class="vl-rond"><span>' + imgH('drago-' + h.gest.a) + '</span></div><div><div class="vl-titre">Un petit arrive</div><div class="vl-l2">' + echapper(h.gest.na) + ' et ' + echapper(h.gest.nb) + ' : il naît dans ' + dureeLisible(Math.max(1000, h.gest.fin - t)) + '.</div></div></div>'
    : '<div class="atl">' + (ad.length > 1 ? '<div class="hr-parents">' + parents + '</div>' + petit : '<p class="enc-aide">Il te faut deux Dragodindes adultes.</p>') + '<div class="atl-bas">' + (bloque && ad.length > 1 ? '<small class="gel-note hr-note">' + bloque + '</small>' : '') + '<button class="btn kamas" data-hr-croiser' + (bloque ? ' disabled' : '') + '>Croiser</button></div></div>';
  const arbre = '<details class="arn-detail enc-volet" data-volet="robes"' + ouvert('robes') + '><summary>Les robes rares</summary><div class="enc-texte hr-arbre">' + CROISEMENTS.map(([Q, c, n]) => '<div>' + imgH('drago-' + Q[0]) + '<i>+</i>' + imgH('drago-' + Q[1]) + '<i>→</i>' + imgH('drago-' + c) + '<b>' + ROBES[c].nom + '</b><small>' + n1(n) + '</small></div>').join('') + '<p>Sinon, le petit prend la robe d\'un parent. Il naît au bout de ' + insec(dureeLisible(HARAS.gestation)) + ', puis grandit en ' + insec(dureeLisible(HARAS.bebe)) + ' de repas. Ses parents se reposent ' + insec(dureeLisible(HARAS.repos)) + '.</p></div></details>';
  ouvrirModale('haras', entete('Haras des Dragodindes') + etats + (L.length ? crins : '<p class="hdv-aide">Ton haras est prêt. Achète ta première Dragodinde juste en dessous.</p>') +
    (L.length ? '<div class="hdv-section">La mangeoire</div><p class="enc-aide">Touche une céréale pour remplir. Un repas : ' + insec(dureeLisible(HARAS.repas)) + ', ' + p + '\u00a0grains.</p>' + cases + '<div class="enc-rations hr-3">' + tuiles + '</div>' +
      '<details class="vg-aide" data-volet="aide"' + ouvert('aide') + '><summary>Comment ça marche</summary><p>Sans repas, pas de crins. Meilleure est la céréale, plus ils poussent vite. Chaque Dragodinde garde ' + mx + ' crins au plus : quand tout attend, elles arrêtent de manger, rien ne se perd.</p></details>' : '') +
    '<div class="hdv-section">Tes Dragodindes : ' + L.length + ' sur ' + placesH() + '</div>' + L.map(ligne).join('') + (libres > 0 || !L.length ? '<div class="enc-rations hr-achats">' + achats + '</div>' : '') +
    (L.length ? '<div class="hdv-section">Croiser</div>' + croiser + arbre : '') + lignesAmelio(['haras'], 'Agrandir le haras'));
}
{ const st = document.createElement('style'); st.textContent = '.hr-note,#carte .hr-arbre p{text-wrap:balance}.enc-rations.hr-3{grid-template-columns:repeat(3,minmax(0,1fr))}.enc-rations.hr-achats{grid-template-columns:repeat(5,minmax(0,1fr));margin-top:10px}.hr-achats .enc-ration:disabled{opacity:.55;cursor:default}.hr-prix{display:flex!important;flex-direction:row!important;align-items:center;justify-content:center;gap:3px;font:800 .82rem/1 var(--f-texte);color:var(--or)}.hr-prix .kama{width:15px;height:15px}' +
  '.hr-rare{cursor:default}.hr-rare:hover{border-color:#754c28}.hr-ombre img,.hr-vue img{width:40px;height:40px;object-fit:contain}.hr-ombre img{filter:brightness(0) invert(.55) opacity(.6)}.enc-ration.hr-rare>i{color:#e1c7a0}.gl-ligne.hr-ligne .gl-rond img{width:36px;height:36px}.gl-ligne.hr-ligne .gl-repas .kama{width:14px;height:14px;vertical-align:-2px}.hr-gest{margin-top:2px}' +
  '.hr-parents{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px}.hr-parent{display:grid;justify-items:center;gap:2px;padding:8px 4px;border-radius:12px;background:#55361c;border:2px solid #754c28;color:var(--encre);cursor:pointer;font:inherit}.hr-parent:hover{border-color:#b27843}.hr-parent.choisi{border-color:var(--c);background:#3a2a14;box-shadow:0 0 0 1px var(--c) inset}.hr-parent:disabled{opacity:.5;cursor:default}.hr-parent img{width:42px;height:42px;object-fit:contain}.hr-parent b{font:800 .84rem/1.15 var(--f-texte);color:#fff}.hr-parent small{font:800 .66rem/1.2 var(--f-texte);color:var(--c);text-align:center}.hr-parent:disabled small{color:#e1c7a0}' +
  '.hr-puces{display:flex;flex-wrap:wrap;gap:6px}.hr-puce{display:flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:12px;background:#3a2412;border:2px solid var(--c)}.hr-puce img{width:32px;height:32px;object-fit:contain}.hr-puce b{display:block;font:800 .84rem/1.1 var(--f-texte);color:#fff}.hr-puce small{font:800 .68rem/1.1 var(--f-texte);color:var(--c)}' +
  '.hr-arbre>div{display:flex;align-items:center;gap:6px;padding:4px 0}.hr-arbre img{width:30px;height:30px;object-fit:contain}.hr-arbre i{font-style:normal;opacity:.6}.hr-arbre b{color:#fff}.hr-arbre small{margin-left:auto;font:800 .74rem/1 var(--f-texte);color:var(--or)}.hr-arbre p{margin:6px 0 0}' +
  '@media(max-width:520px){.enc-rations.hr-3,.enc-rations.hr-achats{grid-template-columns:minmax(0,1fr)}.hr-achats .hr-rare{display:none}}'; document.head.appendChild(st); }
/* ---------- la place, la construction ---------- */
function blocLibreHaras() { /* 6 cases d'herbe libres, 3 sur 2 ou 2 sur 3, au meme niveau, sans couper un acces (la regle de la Geliere, 18-geliere.js) */
  const deja = inaccessibles(), libre = (c) => c && c.type === 'libre' && !(S_.sauvage && S_.sauvage.id === c.id), tri = S_.cases.filter(libre).sort((a, b) => (a.terrain === 'main' ? 0 : 1) - (b.terrain === 'main' ? 0 : 1)), par = new Map(S_.cases.map((c) => [c.terrain + '_' + c.i + '_' + c.j, c]));
  for (const c0 of tri) for (const [w, h] of [[3, 2], [2, 3]]) {
    const cells = []; let ok = true; for (let a = 0; a < w && ok; a++) for (let b = 0; b < h && ok; b++) { const c = par.get(c0.terrain + '_' + (c0.i + a) + '_' + (c0.j + b)); if (!libre(c) || !memeNiveau(c, c0)) ok = false; else cells.push(c); }
    if (!ok) continue; cells.forEach((c) => { c.type = 'haras'; }); const bloque = inaccessibles().some((x) => !deja.includes(x)); cells.forEach((c) => { c.type = 'libre'; }); if (!bloque) return { cells, tourne: w === 2 }; }
  return null;
}
{ const am0 = ACTIONS.amelio; ACTIONS.amelio = function (id) {
  if (id !== 'haras') return am0.apply(this, arguments);
  const n = niv('haras'), dans = modaleOuverte === 'haras', B = n ? null : blocLibreHaras(); if (!n && !B) { toast('Pas la place : le haras prend 6 cases d\'herbe libres d\'un seul tenant (3 sur 2). Libère-les avec Aménager, ou achète un terrain.', 'alerte'); return; }
  const r = am0.apply(this, arguments); if (niv('haras') === n) return r; /* (pas le niveau, ou pas assez de kamas) */
  if (B) { S_.rot = S_.rot || {}; S_.rot.haras = B.tourne ? 3 : 0; B.cells.forEach((c) => { c.type = 'haras'; }); etatH(); const u = paysanMesh.userData; if (B.cells.includes(u.cellule) || B.cells.includes(caseIci(paysanMesh.position.x, paysanMesh.position.z))) { const v = S_.cases.find((c) => PASSABLE[c.type] && voisins(c).some((x) => B.cells.includes(x))); if (v) { const q = posCase(v); paysanMesh.position.set(q.x, q.y, q.z); u.cellule = v; u.y = q.y; chemin = []; } } B.cells.forEach((c) => rendreCase(c.id)); }
  construireBatiments(); rendreCasesBulles(); rendreHaut(); sauver(); if (!n) { fermerModale(); toast('Ton haras est construit ! Achète ta première Dragodinde.', 'or'); } if (!n || dans) ouvrirHaras(); return r; }; }
{ const ag0 = ACTIONS.agirSurCase; ACTIONS.agirSurCase = function (p) { if (p && p.type === 'haras') { ramasserCrins(); ouvrirHaras(); return; } return ag0.apply(this, arguments); }; }
/* ---------- la bulle, le panneau « Tes betes », la pancarte ---------- */
{ const rb0 = rendreCasesBulles; rendreCasesBulles = function () { const r = rb0.apply(this, arguments); const o = niv('haras') ? blocBati('haras') : null; if (!o || combat) return r; const n = crinsH(), f = faimH(), cle = 'c' + o.c0.id; if (!n && !f) { retirerBulle(cle); return r; }
  const b = etatH().betes.slice().sort((x, y) => (y.crins || 0) - (x.crins || 0))[0]; bulle(cle, icoB(n ? ROBES[b.c].crin : 'quisnoa'), n ? 'or' : 'eau', [o.x, o.y + 3.1, o.z], 'case:' + o.c0.id, n ? '×' + n : '', n ? 'Crins à ramasser' + (f ? ', et tes Dragodindes ont faim' : '') : 'Tes Dragodindes ont faim : remplis la mangeoire'); return r; }; }
window.harasElevage = () => (niv('haras') ? [['drago-rousse', 'Dragodindes', 'haras', etatH().betes.length, placesH()]] : []);
/* (les coins arrondis de la planche sont vides dans son image : on y voyait le ciel ; ils prennent le bois des chants) */
function coinsPancarte() { const p = plancheDe('Haras'); if (p.coins) return; p.coins = true; const f = () => { const x = p.c.getContext('2d'); x.save(); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#7a4a24'; x.fillRect(0, 0, p.c.width, p.c.height); x.restore(); p.tex.needsUpdate = true; }; f(); if (document.fonts) document.fonts.load('84px "Lilita One"').then(() => setTimeout(f, 60)).catch(() => {}); }
if (typeof PANCARTES !== 'undefined') PANCARTES.push(['haras', () => { const g = batiPose('haras'); if (!g) return null; coinsPancarte(); g.updateMatrixWorld(true); const q = g.localToWorld(new T.Vector3(0, 0, 1.86)); return [g, 'Haras', { h: 0.3, x: q.x, z: q.z, cotes: [0, 2], sol: g.position.y + 1.77, pied: 0.04 }]; }]);
/* ---------- les modeles : charges a la construction, un seul niveau a la fois ---------- */
const MH = { charge: {}, drago: null, geo: {}, mat: null, grp: null, betes: new Map(), grain: null };
const ROLES = ['peau', 'clair', 'ventre', 'crin', 'corne', 'griffe', 'noir', 'blanc'], FIXES = { griffe: '#efe4c2', noir: '#1d1a22', blanc: '#fffdf4' };
function assurerHaras() {
  const n = nivH(); if (!n) return null; const nom = 'haras' + n; if (MODELES[nom] && MH.drago) return null; if (MH.charge[nom]) return MH.charge[nom];
  return (MH.charge[nom] = Promise.all([MODELES[nom] || chargerGlb('assets/modeles/jeu/' + nom + '.glb?v=' + VERSION_MODELES).then((G) => habillerSalle(G, 'meubles')), MH.drago || chargerGlb('assets/modeles/jeu/dragodinde-haras.glb?v=' + VERSION_MODELES)]).then(([G, D]) => {
    if (!MODELES[nom]) { const e = new T.Group(); e.add(G); e.userData.hauteur = 2.9; e.userData.solY = 0; MODELES[nom] = e; } if (!MH.drago) MH.drago = D; delete MH.charge[nom]; [1, 2, 3].forEach((k) => { if (k !== nivH()) delete MODELES['haras' + k]; }); if (S_ && S_.perso && lieu === 'ferme') construireBatiments(); }).catch((e) => { console.warn('haras', e); delete MH.charge[nom]; }));
}
function geoRobe(c) { /* la meme Dragodinde, peinte : le role de chaque sommet est ecrit dans son UV (blender/haras/dragodinde.py) */
  if (MH.geo[c]) return MH.geo[c]; let m = null; MH.drago.traverse((o) => { if (o.isSkinnedMesh) m = o; }); const g0 = m.geometry, uv = g0.attributes.uv, n = uv.count, C = new Float32Array(n * 3), P = ROBES[c].peau, R = ROLES.map((r, i) => new T.Color(i < 5 ? P[i] : FIXES[r]));
  for (let i = 0; i < n; i++) { const k = R[Math.max(0, Math.min(7, Math.floor(uv.getX(i) * 8)))]; C[i * 3] = k.r; C[i * 3 + 1] = k.g; C[i * 3 + 2] = k.b; }
  const g = new T.BufferGeometry(); ['position', 'normal', 'skinIndex', 'skinWeight'].forEach((a) => g.setAttribute(a, a === 'position' ? g0.attributes[a].clone() : g0.attributes[a])); /* (les points copies : 29zzzx-fluide.js partage la version legere entre les geometries qui ont les memes points, et toutes les robes devenaient rousses) */ g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(g0.index); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, -0.3), 2.4); return (MH.geo[c] = g);
}
/* ---------- LA VIE DES DRAGODINDES ---------- (les coordonnees sont celles du haras : x a droite, z vers le portail) */
const OSH = ['corps', 'cou1', 'cou2', 'tete', 'queue1', 'queue2', 'queue3', 'hancheG', 'hancheD', 'genouG', 'genouD', 'piedG', 'piedD', 'brasG', 'brasD'];
const TAILLE = 0.46, TAILLE_BEBE = 0.27, YSOL = 0.035;
/* ce qu'elles ne traversent pas : [x0, x1, z0, z1, bas] (bas : la tete passe au-dessus) */
const MURS = [[-4, -2.74, -3, 3], [2.74, 4, -3, 3], [-4, 4, 1.76, 3], [-4, 4, -3, -1.86], [-4, -1.28, -3, -0.62], [-0.03, 0.09, -2, -0.64], [1.36, 1.48, -2, -0.64], [-2.67, -2.13, 0.1, 1.26, 1], [2.07, 2.74, 0, 1.36, 1], [-2.11, -1.41, -0.57, 0, 1], [-2.74, -2.02, 1.2, 1.8, 1], [2.02, 2.74, 1.2, 1.8, 1]];
/* le corps en cinq ronds : [devant ou derriere les pieds, rayon, la tete ?], en unites du modele */
const RONDS = [[0.95, 0.17, 1], [0.12, 0.46], [-0.5, 0.36], [-1.08, 0.2], [-1.62, 0.12]];
const LIEUX = [{ id: 's1', x: -0.66, z: -0.62, r: 0, g: 'stalle' }, { id: 's2', x: 0.72, z: -0.62, r: 0, g: 'stalle' }, { id: 's3', x: 2.1, z: -0.62, r: 0, g: 'stalle' },
  { id: 'm1', x: -1.8, z: 0.4, r: -Math.PI / 2, g: 'mange' }, { id: 'm2', x: -1.8, z: 0.95, r: -Math.PI / 2, g: 'mange' }, { id: 'b1', x: 1.79, z: 0.36, r: Math.PI / 2, g: 'boit' }, { id: 'b2', x: 1.79, z: 0.92, r: Math.PI / 2, g: 'boit' },
  { id: 'c1', x: -0.75, z: 0.95, r: 0.35, g: 'cour' }, { id: 'c2', x: 0.1, z: 1.12, r: -0.25, g: 'cour' }, { id: 'c3', x: 0.95, z: 0.9, r: 0.5, g: 'cour' }, { id: 'c4', x: 0.35, z: 0.45, r: 0.9, g: 'cour' }];
const angle = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, versA = (a, b, d) => { const e = angle(b - a); return a + Math.max(-d, Math.min(d, e)); };
const POSES = { /* [cou1, cou2, tete, corps] penches vers l'avant (radians) */ debout: [0, 0, 0, 0], mange: [0.98, 0.42, -0.42, 0.08], boit: [0.98, 0.42, -0.42, 0.08], hume: [0.55, 0.3, -0.15, 0.04], dresse: [-0.22, -0.18, 0.22, -0.05] };
function creerBete(b, k) {
  const g = clonerArticule(MH.drago), v = { b, os: {}, r0: Math.random() * 6.28, phase: Math.random() * 6, but: null, attend: 0.6 + Math.random() * 2.5, geste: 'debout', tg: 0, reg: 0, regV: 0, tv: 0, k: b.bebe ? TAILLE_BEBE : TAILLE, vit: 0, w: 0, pose: [0, 0, 0, 0], q: 0, courbe: 0, lieu: null, marche: 0 };
  g.traverse((o) => { if (o.isBone) { v.os[o.name] = o; o.userData.q0 = o.quaternion.clone(); } });
  let peau = null; g.traverse((o) => { if (o.isSkinnedMesh) peau = o; }); peau.geometry = geoRobe(b.c); peau.material = MH.mat || (MH.mat = matiereB(new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad, skinning: true }), { ombre: { value: new T.Vector3(0.74, 0.72, 0.8) }, dir: RENDU_B.dir, cle: 'drago', lisse: [-0.12, 0.3] }));
  peau.castShadow = true; peau.receiveShadow = false; peau.raycast = () => {}; peau.frustumCulled = true; if (!sansTraitVivant()) { const c = new T.SkinnedMesh(peau.geometry, contourB(0.0105 / TAILLE, true, '#2a1c1a')); c.name = 'contour'; c.bind(peau.skeleton, peau.bindMatrix); c.castShadow = false; c.raycast = () => {}; peau.parent.add(c); }
  v.g = g; g.userData.sansLot = true;
  const libres = LIEUX.filter((L) => ![...MH.betes.values()].some((o) => o.lieu === L.id)), L = libres.find((x) => x.g === ['stalle', 'mange', 'stalle', 'boit', 'cour'][k % 5]) || libres[0]; v.lieu = L.id; v.x = L.x; v.z = L.z; v.r = L.r; v.geste = L.g === 'mange' ? 'debout' : L.g; return v;
}
/* pousse la bete hors des murs et des autres (jamais au travers d'une cloture, meme quand elle tourne et que sa queue balaie) ; dit si elle a ete genee */
const pt = (v, R) => [v.x + Math.sin(v.r) * R[0] * v.k, v.z + Math.cos(v.r) * R[0] * v.k, R[1] * v.k];
function degager(v) {
  const A = []; for (const o of MH.betes.values()) { const a = o.x - v.x, b = o.z - v.z; if (o !== v && a * a + b * b < 4.4) A.push(ronds(o)); } let gene = 0; for (let t = 0; t < 3; t++) for (const R of RONDS) { let [x, z, r] = pt(v, R);
    if (R[0] < -1) { x += Math.cos(v.r) * v.courbe * 0.3 * v.k * -R[0]; z -= Math.sin(v.r) * v.courbe * 0.3 * v.k * -R[0]; }
    for (const M of MURS) { if (R[2] && M[4]) continue; const cx = Math.max(M[0], Math.min(M[1], x)), cz = Math.max(M[2], Math.min(M[3], z)), dx = x - cx, dz = z - cz, e = dx * dx + dz * dz; if (e >= r * r) continue; const d = Math.sqrt(e); let ux, uz, p;
      if (d > 1e-5) { ux = dx / d; uz = dz / d; p = r - d; } else { const E = [[x - M[0], -1, 0], [M[1] - x, 1, 0], [z - M[2], 0, -1], [M[3] - z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; ux = E[1]; uz = E[2]; p = E[0] + r; }
      v.x += ux * p; v.z += uz * p; x += ux * p; z += uz * p; gene += p; }
    if (R[0] > -1.5) for (const T0 of A) for (let i = 0; i < T0.length; i += 3) { if (RONDS[i / 3][0] < -1.5) continue; /* (le bout de la queue est souple : il frole les autres) */ const dx = x - T0[i], dz = z - T0[i + 1], e = dx * dx + dz * dz, m = r + T0[i + 2]; if (e >= m * m || e < 1e-10) continue; const d = Math.sqrt(e), p = m - d; v.x += dx / d * p; v.z += dz / d * p; x += dx / d * p; z += dz / d * p; gene += p; } }
  return gene; }
/* de combien elle entre dans une cloture ou dans une autre, a cette place et dans ce sens */
const PTS = new WeakMap(); /* (les cinq ronds de chaque bete, recalcules seulement quand elle a bouge) */
function ronds(o) { let P = PTS.get(o); if (!P) PTS.set(o, P = { x: NaN, z: 0, r: 0, k: 0, t: new Float64Array(RONDS.length * 3) }); if (P.x !== o.x || P.z !== o.z || P.r !== o.r || P.k !== o.k) { P.x = o.x; P.z = o.z; P.r = o.r; P.k = o.k; const S0 = Math.sin(o.r) * o.k, C0 = Math.cos(o.r) * o.k; for (let i = 0; i < RONDS.length; i++) { P.t[i * 3] = o.x + S0 * RONDS[i][0]; P.t[i * 3 + 1] = o.z + C0 * RONDS[i][0]; P.t[i * 3 + 2] = RONDS[i][1] * o.k; } } return P.t; }
function serre(v, x, z, r) { const S0 = Math.sin(r) * v.k, C0 = Math.cos(r) * v.k, A = []; let m = 0; for (const o of MH.betes.values()) { const a = o.x - x, b = o.z - z; if (o !== v && a * a + b * b < 4) A.push(ronds(o)); }
  for (const R of RONDS) { const px = x + S0 * R[0], pz = z + C0 * R[0], q = R[1] * v.k;
    for (const M of MURS) { if (R[2] && M[4]) continue; const a = px - (px < M[0] ? M[0] : px > M[1] ? M[1] : px), b = pz - (pz < M[2] ? M[2] : pz > M[3] ? M[3] : pz), e = a * a + b * b; if (e < q * q) { const p = q - Math.sqrt(e); if (p > m) m = p; } }
    if (R[0] > -1.5) for (const t of A) for (let i = 0; i < t.length; i += 3) { if (RONDS[i / 3][0] < -1.5) continue; const a = px - t[i], b = pz - t[i + 1], c = q + t[i + 2], e = a * a + b * b; if (e < c * c) { const p = c - Math.sqrt(e); if (p > m) m = p; } } } return m; }
/* le cap vers son but, devie par les autres qui se trouvent devant : elle les contourne du cote le plus court */
function contourner(v, ux, uz, d) { let gx = ux, gz = uz; for (const o of MH.betes.values()) { if (o === v) continue; for (const f of [0.1, -0.6]) { const ox = o.x + Math.sin(o.r) * f * o.k, oz = o.z + Math.cos(o.r) * f * o.k, ex = ox - v.x, ez = oz - v.z, e = Math.hypot(ex, ez), le = ex * ux + ez * uz; if (e > 1.15 || le < -0.1 || le > d + 0.25) continue;
    let c = ex * uz - ez * ux; const cote = Math.abs(c) < 0.06 ? (v.r0 > 3 ? 1 : -1) : Math.sign(c), w = Math.min(1.6, (1.15 - e) * 2.2) * (1 - Math.min(1, Math.abs(c) / 0.75)); gx -= uz * cote * w; gz += ux * cote * w; } }
  const m = v.z + gz * 0.3; if (m > 1.45 && gz > 0) gz = 0; if (m < 0.05 && gz < 0 && v.z > 0) gz = 0; return Math.atan2(gx, gz); }
/* une autre lui barre le chemin sans rien faire de special : elle s'en va ailleurs, un seul depart a la fois */
function laisserPasser(v) { let m = null, dm = 1.5; for (const o of MH.betes.values()) if (o !== v && !o.but && o.geste !== 'mange' && o.geste !== 'boit') { const d = Math.hypot(o.x - v.x, o.z - v.z); if (d < dm) { dm = d; m = o; } } if (m && enMarche() < 3) choisirLieu(m); }
const danscour = (v) => v.z > -0.2, enStalle = (L) => L.g === 'stalle';
function choisirLieu(v, voulu) {
  const nourries = !faimH(), nuit = typeof ilFaitNuit === 'function' && ilFaitNuit(), pris = new Set([...MH.betes.values()].filter((o) => o !== v).map((o) => o.lieu)), P = nuit ? { stalle: 5, mange: nourries ? 2 : 1.5, boit: 0.6, cour: 0.7 } : { stalle: 1.4, mange: nourries ? 3.2 : 2.6, boit: 1.1, cour: 2.2 };
  { const cour = [...MH.betes.values()].filter((o) => o !== v && !/^s/.test(o.lieu || '')).length; if (cour > 2) P.stalle *= 4; } /* (la cour ne se remplit pas : au-dela de trois dehors, les suivantes vont plutot dans une stalle) */
  const L = LIEUX.filter((x) => x.id !== v.lieu && !pris.has(x.id) && (!voulu || x.g === voulu)); if (!L.length) return; let s = L.reduce((t, x) => t + P[x.g] / LIEUX.filter((y) => y.g === x.g).length, 0) * Math.random(); const C = L.find((x) => (s -= P[x.g] / LIEUX.filter((y) => y.g === x.g).length) <= 0) || L[0], ici = LIEUX.find((x) => x.id === v.lieu), pas = [];
  if (!danscour(v)) pas.push({ x: ici && enStalle(ici) ? ici.x : v.x, z: 0.3, large: true }); if (enStalle(C)) pas.push({ x: C.x, z: 0.4, large: true }, { r: 0 }, { x: C.x, z: C.z, recul: true }); else pas.push({ x: C.x + (C.g === 'mange' ? 0.45 : C.g === 'boit' ? -0.45 : 0), z: C.z, large: C.g !== 'cour' }, ...(C.g === 'cour' ? [] : [{ x: C.x, z: C.z }]), { r: C.g === 'cour' ? C.r + (Math.random() - 0.5) * 0.9 : C.r });
  v.lieu = C.id; v.but = { pas, g: C.g, t: 0 }; v.geste = 'debout'; }
const enMarche = () => [...MH.betes.values()].filter((o) => o.but).length;
function vivre(v, dt, s) {
  v.k += ((v.b.bebe ? TAILLE_BEBE + (TAILLE - TAILLE_BEBE) * 0.55 * Math.min(1, (v.b.grandi || 0) / HARAS.bebe) : TAILLE) - v.k) * Math.min(1, dt * 1.5);
  let avance = 0, r0 = v.r; const vMax = v.b.bebe ? 0.52 : 0.46;
  if (v.but) { const B = v.but, p = B.pas[0]; B.t += dt; v.geste = 'marche';
    if (!p) { v.but = null; v.geste = B.g; v.tg = 0; v.attend = B.g === 'mange' ? 9 + Math.random() * 12 : B.g === 'boit' ? 5 + Math.random() * 5 : B.g === 'stalle' ? 12 + Math.random() * 16 : 5 + Math.random() * 9; }
    else if (p.r !== undefined) { v.r = versA(v.r, p.r, dt * 1.5); if (Math.abs(angle(p.r - v.r)) < 0.03) B.pas.shift(); }
    else { const dx = p.x - v.x, dz = p.z - v.z, d = Math.hypot(dx, dz), cap = p.recul || d < 0.3 ? Math.atan2(dx, dz) + (p.recul ? Math.PI : 0) : contourner(v, dx / d, dz / d, d);
      if (d < (p.large ? 0.16 : 0.05)) B.pas.shift(); else if (p.recul) { v.r = versA(v.r, Math.abs(angle(cap - v.r)) < 0.5 ? cap : 0, dt * 0.8); avance = -Math.min(vMax * 0.55, d * 3); } else { v.r = versA(v.r, cap, dt * (d < 0.5 ? 2.6 : 1.9)); avance = Math.min(vMax, 0.1 + d * 1.8) * Math.max(0, Math.cos(angle(cap - v.r))) ** 1.5; } }
    if (B.t > 22 || (v.bloc || 0) > 4) { v.bloc = 0;  v.but = null; v.geste = 'cour'; v.lieu = null; v.attend = 1 + Math.random() * 3; } /* (bloquee par une autre : elle attend, puis change d'idee) */
  } else { v.attend -= dt; if (v.attend <= 0 && enMarche() < 2) choisirLieu(v); }
  v.vit += (avance - v.vit) * Math.min(1, dt * 6); const xa = v.x, za = v.z; v.x += Math.sin(v.r) * v.vit * dt; v.z += Math.cos(v.r) * v.vit * dt;
  if (v.but || v.vit > 0.02) { const x0 = v.x, z0 = v.z, p0 = serre(v, xa, za, r0), g = degager(v), dx = v.x - x0, dz = v.z - z0, d = Math.hypot(dx, dz), mx = 0.75 * dt; if (d > mx) { v.x = x0 + dx * mx / d; v.z = z0 + dz * mx / d; }
    /* (genee : elle glisse doucement le long, jamais un saut ; le pas ou le virage qui la ferait entrer dans une cloture ou dans une autre n'est fait qu'en partie, ou pas du tout) */
    const ok = Math.max(0.015, p0), x1 = v.x, z1 = v.z, r1 = v.r; let fait = serre(v, x1, z1, r1) <= ok; if (!fait) for (const [px, pz, pr] of [[x1, z1, r0 + angle(r1 - r0) * 0.35], [x1, z1, r0], [xa, za, r1], [xa, za, r0 + angle(r1 - r0) * 0.35]]) if (serre(v, px, pz, pr) <= ok) { v.x = px; v.z = pz; v.r = pr; fait = true; break; }
    if (!fait) { v.x = xa; v.z = za; v.r = r0; v.vit *= 0.6; } if (v.but) { const c = Math.hypot(v.x - xa, v.z - za) + Math.abs(angle(v.r - r0)) * 0.3; v.bloc = Math.max(0, (v.bloc || 0) + (c < 0.06 * dt ? dt : -dt)); if (v.bloc > 0.7) laisserPasser(v); } }
  const tourne = angle(v.r - r0) / Math.max(dt, 1e-3); v.w += (tourne - v.w) * Math.min(1, dt * 5);
  /* les pattes : la phase avance avec le chemin fait (le pied pose ne glisse pas), et un peu quand elle pivote */
  const pas = Math.min(1, Math.abs(v.vit) / 0.2 + Math.min(1, Math.abs(v.w) / 1.2) * 0.55); v.marche += (pas - v.marche) * Math.min(1, dt * 7); v.phase += dt * (v.vit / (v.k * 0.44) + Math.sign(v.vit || 1) * Math.min(1.5, Math.abs(v.w)) * 2.2 * (Math.abs(v.vit) < 0.15 ? 1 : 0));
  /* le cou : mange et boit par bouchees, se redresse, regarde autour d'elle */
  v.tg += dt; let P = POSES.debout, mache = 0; const g = v.geste, plein = !faimH();
  if (g === 'mange') { const c = (v.tg + v.r0) % 6.4; if (plein ? c < 4.6 : c < 1.2) { P = POSES.mange; mache = 1; } else { P = c > 5.6 ? POSES.dresse : POSES.debout; mache = plein ? 0.7 : 0; } } else if (g === 'boit') { const c = v.tg % 4.2; P = c < 2.8 ? POSES.boit : POSES.dresse; } else if (g === 'cour' || g === 'stalle') { const c = (v.tg + v.r0) % 11; P = c < 1.6 ? POSES.hume : c > 8.8 && c < 9.9 ? POSES.dresse : POSES.debout; }
  v.pose = v.pose.map((a, i) => a + (P[i] - a) * Math.min(1, dt * 3.4)); v.tv -= dt; if (v.tv <= 0) { v.tv = 1.2 + Math.random() * 3; v.regV = P === POSES.mange || P === POSES.boit ? 0 : (Math.random() - 0.5) * 1.5; } if (g === 'marche') v.regV = v.w * 0.3; v.reg += (v.regV - v.reg) * Math.min(1, dt * 2.6);
  poser3D(v, s, mache); }
const EU = new T.Euler(), QU = new T.Quaternion();
function tourner(v, nom, x, y, z) { const o = v.os[nom]; if (!o) return; EU.set(x || 0, y || 0, z || 0, 'YXZ'); o.quaternion.copy(o.userData.q0).multiply(QU.setFromEuler(EU)); }
function poser3D(v, s, mache) {
  const g = v.g, m = v.marche, f = v.phase, t = s + v.r0, sf = Math.sin(f), souffle = Math.sin(t * 1.9), [a, b, c, d] = v.pose, brin = mache ? Math.sin(t * 9) * 0.045 * mache : 0;
  g.scale.setScalar(v.k); g.position.set(v.x, YSOL + Math.abs(sf) * 0.022 * m * v.k + (v.b.bebe ? Math.abs(sf) * 0.05 * m * v.k : 0), v.z); g.rotation.y = v.r;
  tourner(v, 'corps', d + souffle * 0.012, 0, sf * 0.035 * m); tourner(v, 'cou1', a + souffle * 0.02 + Math.sin(f * 2) * 0.05 * m, v.reg * 0.35, -sf * 0.02 * m); tourner(v, 'cou2', b - Math.sin(f * 2) * 0.03 * m, v.reg * 0.35, 0); tourner(v, 'tete', c + brin + Math.sin(f * 2 + 1) * 0.04 * m, v.reg * 0.45, Math.sin(t * 0.7) * 0.05 + brin * 0.6);
  v.courbe += (Math.max(-0.6, Math.min(0.6, -v.w * 0.35)) - v.courbe) * Math.min(1, 0.08); const q = Math.sin(t * 1.15) * 0.1 + sf * 0.1 * m, q2 = Math.sin(t * 1.15 - 0.8) * 0.13 + Math.sin(f - 0.8) * 0.11 * m; tourner(v, 'queue1', souffle * 0.02, q + v.courbe * 0.35, 0); tourner(v, 'queue2', Math.sin(t * 0.9) * 0.05, q2 + v.courbe * 0.4, 0); tourner(v, 'queue3', Math.sin(t * 0.9 - 0.6) * 0.09, Math.sin(t * 1.15 - 1.6) * 0.18 + v.courbe * 0.4, 0);
  [['G', 0], ['D', Math.PI]].forEach(([L, o]) => { const h = Math.sin(f + o), leve = Math.max(0, Math.cos(f + o)); tourner(v, 'hanche' + L, -h * 0.4 * m - leve * 0.16 * m, 0, 0); tourner(v, 'genou' + L, leve * 0.62 * m, 0, 0); tourner(v, 'pied' + L, (h * 0.4 - leve * 0.34) * m, 0, 0); tourner(v, 'bras' + L, Math.sin(t * 1.3 + o) * 0.08 - h * 0.14 * m, 0, 0); });
}
const aTable = () => { const L = [...MH.betes.values()].filter((v) => v.geste !== 'mange' && !(v.but && v.but.g === 'mange')).sort((a, b) => Math.hypot(a.x + 1.8, a.z - 0.7) - Math.hypot(b.x + 1.8, b.z - 0.7)).slice(0, 2); L.forEach((v, i) => setTimeout(() => { if (MH.betes.get(v.b) === v) choisirLieu(v, 'mange'); }, i * 900)); };
const seRapprocher = (P) => P.forEach((b, i) => { const v = MH.betes.get(b); if (v) setTimeout(() => choisirLieu(v, 'cour'), i * 700); });
/* le grain dans la mangeoire, a la couleur de la cereale servie */
function majGrainH() { if (!MH.grain || !S_) return; const h = etatH(), q = Math.min(1, ((h.reste > 0 ? h.reste / HARAS.repas : 0) + h.file.length) / Math.max(1, reserveH())), id = h.en || h.file[0]; MH.grain.visible = q > 0; MH.grain.scale.y = 0.35 + 0.65 * Math.sqrt(q); if (id) { MH.grain.userData.c.color.set(cereale(id).coul); MH.grain.userData.c2.color.set(cereale(id).coul).multiplyScalar(0.82); } }
function faireGrain() {
  const G = new T.Group(), c = matiereB(new T.MeshToonMaterial({ gradientMap: grad })), c2 = matiereB(new T.MeshToonMaterial({ gradientMap: grad })), tas = new T.Mesh(new T.SphereGeometry(1, 14, 6, 0, 6.2832, 0, 1.5708), c); tas.scale.set(0.2, 0.16, 0.46); G.add(tas); const pos = [];
  const un = new T.IcosahedronGeometry(1, 0), I = new T.InstancedMesh(un, c2, 46), M = new T.Matrix4(), Q = new T.Quaternion(); for (let i = 0; i < 46; i++) { const u = (i * 0.618) % 1, w = i / 46 * 0.96, an = u * 6.2832, x = Math.cos(an) * w * 0.19, z = Math.sin(an) * w * 0.44; Q.setFromEuler(new T.Euler(0, an * 3, 0)); M.compose(new T.Vector3(x, 0.16 * Math.sqrt(Math.max(0, 1 - w * w)) + 0.004, z), Q, new T.Vector3(0.027, 0.016, 0.019)); I.setMatrixAt(i, M); }
  G.add(I); G.traverse((o) => { o.raycast = () => {}; }); G.position.set(-2.4, 0.36, 0.68); G.userData = { c, c2, sansLot: true }; return G; }
function majBetes() { /* une bete en 3D par Dragodinde du haras */
  if (!MH.grp || !MH.drago) return; const L = etatH().betes; [...MH.betes.keys()].forEach((b) => { if (!L.includes(b)) { MH.grp.remove(MH.betes.get(b).g); MH.betes.delete(b); } }); L.forEach((b, k) => { let v = MH.betes.get(b); if (!v) { v = creerBete(b, k); MH.betes.set(b, v); } if (v.g.parent !== MH.grp) MH.grp.add(v.g); }); }
function placerHaras(pose) {
  if (MH.grp) { scene.remove(MH.grp); MH.grp = null; } const o = niv('haras') ? blocBati('haras') : null; if (!o) { delete ancres.haras; return; } { const L = S_.piegesPoses || [], K = L.filter((p) => Math.abs(p.x - o.x) > o.w + 0.2 || Math.abs(p.z - o.z) > o.h + 0.2); if (K.length < L.length) { S_.pieges = (S_.pieges || 0) + L.length - K.length; S_.piegesPoses = K; } } /* (un piege a dents pose la revient dans le stock) */
  const nom = 'haras' + nivH(); if (!MODELES[nom] || !MH.drago) { assurerHaras(); return; }
  const a = rotDe('haras'); pose(nom, o.x, o.y, o.z, o.c0.id, a); ancres.haras = new T.Vector3(o.x, o.y + 3.1, o.z);
  const G = MH.grp = new T.Group(); G.position.set(o.x, o.y, o.z); G.rotation.y = a; MH.grain = faireGrain(); G.add(MH.grain);
  const om = new T.Mesh(new T.PlaneGeometry(5.6, 3.7), new T.ShadowMaterial({ opacity: 0.24, color: '#3a2216' })); om.rotation.x = -Math.PI / 2; om.position.set(0, YSOL + 0.004, -0.03); om.receiveShadow = true; om.raycast = () => {}; om.userData.sansLot = true; G.add(om);
  scene.add(G); majBetes(); majGrainH(); }
{ const pc0 = poserCabane; poserCabane = function (pose) { const r = pc0.apply(this, arguments); try { placerHaras(pose); } catch (e) { console.error('haras', e); } return r; }; }
{ const ag = animerGelees; animerGelees = function (dt, s) { ag.apply(this, arguments); if (MH.grp && lieu === 'ferme' && MH.betes.size) MH.betes.forEach((v) => vivre(v, dt, s)); }; }
setInterval(() => { if (S_ && MH.grp && lieu === 'ferme') majGrainH(); }, 2000);
window.ESSAI_HARAS = { HARAS, ROBES, CEREALES, MH, MURS, RONDS, LIEUX, etatH, tempsHaras, naitre, faimH, crinsH, croisement, ouvrirHaras, ramasserCrins, servirCereale, acheterDrago, majBetes, choisirLieu, blocLibreHaras, degager, pt, vivre, placerHaras, creerBete, poser3D, assurerHaras };
}
