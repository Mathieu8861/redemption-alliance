'use strict';
/* LE PASS ET LES OGRINES (21/12/2026, « ok code le pass sur ma partie », Mathieu ; choix au formulaire dans PASS-PREMIUM.md) :
   - les Ogrines : une monnaie du COMPTE (S_.ogr, elle suit la partie en cours comme le boost du temps, 30-boucle.js), gagnee en jouant seulement pour l'instant ;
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
  toast('◆ +' + n + ' Ogrines : ' + pourquoi + '.', 'or'); if (modaleOuverte === 'coffre-commun') ouvrirCoffreCommun(); return true;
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
  if (!passIci()) return; const o = ogr(); if (o.n < PASS.prix) { toast('Il te faut ' + PASS.prix + ' Ogrines pour le pass (tu en as ' + o.n + ').', 'alerte'); return; }
  o.n -= PASS.prix; o.fin = Math.max(o.fin || 0, secReel()) + PASS.jours * 86400; o.journal.unshift({ t: secReel(), n: -PASS.prix, pourquoi: 'pass de ' + PASS.jours + ' jours' }); o.journal.length = Math.min(o.journal.length, 20);
  sauver(); son('niveau'); toast('◆ Pass pris : le coffre commun est ouvert pour ' + PASS.jours + ' jours.', 'or'); ouvrirCoffreCommun();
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

function ouvrirCoffreCommun() {
  if (!passIci()) return; const o = ogr(), actif = passActif(), v = '?v=' + VERSION_MODELES, img = (n) => '<img src="assets/icones/' + n + '.png' + v + '" alt="">';
  const kase = (attr, icone, n, titre, cls) => '<div class="gr-item"><button class="gr-case' + (cls || '') + '" ' + attr + ' data-info="' + titre.replace(/"/g, '&quot;') + '"' + (actif ? '' : ' disabled') + '>' + icone + (n != null ? '<b>' + fmt(n) + '</b>' : '') + '</button><i class="gr-nom">' + titre + '</i></div>';
  const grille = (L, vide) => L.length ? '<div class="gr-grille">' + L.join('') + '</div>' : '<p class="hdv-aide">' + vide + '</p>';
  const R = runes(), C = o.coffre, nomP = (S_.perso && S_.perso.nom) || 'ce perso';
  const resSac = RES_COFFRE().filter((x) => (S_.grange[x.id] || 0) > 0).map((x) => kase('data-cc-res="' + x.id + '" data-cc-vers="1"', img(x.id), S_.grange[x.id], x.nom))
    .concat(RUNES_COFFRE.filter((r) => (R[r] || 0) > 0).map((r) => kase('data-cc-rune="' + r + '" data-cc-vers="1"', img(ICONE_RUNE_COFFRE[r]), R[r], NOM_RUNE_COFFRE[r])));
  const resCof = Object.keys(C.res).filter((id) => C.res[id] > 0 && PAR_ID[id]).map((id) => kase('data-cc-res="' + id + '" data-cc-vers="0"', img(id), C.res[id], PAR_ID[id].nom))
    .concat(RUNES_COFFRE.filter((r) => (C.runes[r] || 0) > 0).map((r) => kase('data-cc-rune="' + r + '" data-cc-vers="0"', img(ICONE_RUNE_COFFRE[r]), C.runes[r], NOM_RUNE_COFFRE[r])));
  const objSac = Object.keys(S_.sac).filter((k) => S_.sac[k] > 0 && obj(k)).sort((x, y) => obj(y).niv - obj(x).niv)
    .map((k) => { const p = obj(k); return kase('data-cc-obj="' + k + '"', icoObjet(k), S_.sac[k] > 1 ? S_.sac[k] : null, (p.leg ? '✦ ' : p.rare ? '★ ' : '') + p.nom + ' (niv. ' + p.niv + ')', p.leg || p.rare ? ' rare' : ''); });
  const objCof = C.objets.map((it, i) => { const p = objCoffre(it); if (!p) return ''; return kase('data-cc-pris="' + i + '"', icoCoffre(it), null, (p.leg ? '✦ ' : p.rare ? '★ ' : '') + p.nom + ' (niv. ' + p.niv + ')' + (it.de ? ', déposée par ' + it.de : ''), p.leg || p.rare ? ' rare' : ''); }).filter(Boolean);
  const G = PASS.gains, statut = actif
    ? '<div class="cc-pass on"><b>Pass actif</b><span>encore ' + passJoursReste() + ' jour' + (passJoursReste() > 1 ? 's' : '') + '</span>' + (o.n >= PASS.prix ? '<button class="btn discret" data-cc-pass>Prolonger de ' + PASS.jours + ' jours (' + PASS.prix + ' Ogrines)</button>' : '') + '</div>'
    : '<div class="cc-pass"><b>Coffre fermé</b><span>Le pass de ' + PASS.jours + ' jours l\'ouvre. Ce qui est dedans t\'attend.</span><button class="btn kamas" data-cc-pass' + (o.n >= PASS.prix ? '' : ' disabled') + '>Prendre le pass (' + PASS.prix + ' Ogrines)</button></div>';
  const modes = '<div class="cc-modes">Un toucher déplace : ' + [[1, '1'], [10, '10'], [0, 'tout']].map(([q, t]) => '<button class="btn ' + (modeCoffreCommun === q ? 'kamas' : 'discret') + '" data-cc-mode="' + q + '">' + t + '</button>').join('') + '<small>Une pièce passe toujours seule, avec son jet, son éveil et ses cristaux.</small></div>';
  const gains = '<details class="cc-gains"><summary>Gagner des Ogrines</summary><ul>' +
    '<li>Les 3 défis du jour faits : <b>' + G.defis + '</b> par jour</li><li>Niveau 50, 80 et 100 avec chaque perso : <b>' + G.succes[50] + '</b> chacun</li>' +
    '<li>Île des boss, palier de l\'alliance atteint : <b>' + G.ilePalier[0] + ' à ' + G.ilePalier[G.ilePalier.length - 1] + '</b> par semaine</li><li>Podium de l\'île : <b>' + G.podium.join(' / ') + '</b></li>' +
    '<li>Laboratoire fini, le Docteur battu : <b>' + G.labo + '</b>, ' + G.laboMax + ' fois par semaine</li></ul>' +
    (o.journal.length ? '<p class="hdv-aide">Derniers mouvements : ' + o.journal.slice(0, 6).map((j) => (j.n > 0 ? '+' : '') + j.n + ' (' + j.pourquoi + ')').join(' · ') + '</p>' : '') + '</details>';
  ouvrirModale('coffre-commun', '<h2>Coffre commun<span class="gr-valeur"><b class="cc-ogr">◆ ' + fmt(o.n) + '</b> Ogrines</span><button data-fermer aria-label="Fermer">✕</button></h2>' + statut + gains + (actif ? modes : '') +
    '<div class="gr-corps cc-corps"><div><h3 class="gr-titre">Sac de ' + nomP + '</h3>' + grille(resSac, 'Aucune ressource à déposer.') + grille(objSac, 'Aucune pièce dans le sac.') + '</div>' +
    '<div><h3 class="gr-titre">Coffre commun<small>tous tes persos</small></h3>' + grille(resCof, 'Aucune ressource.') + grille(objCof, 'Aucune pièce.') + '</div></div>');
  $('carte').classList.add('grange');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cc-ouvrir], [data-cc-pass], [data-cc-mode], [data-cc-res], [data-cc-rune], [data-cc-obj], [data-cc-pris]'); if (!b || b.disabled) return;
  e.stopPropagation(); if (b.hasAttribute('data-cc-ouvrir')) { ouvrirCoffreCommun(); return; }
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
