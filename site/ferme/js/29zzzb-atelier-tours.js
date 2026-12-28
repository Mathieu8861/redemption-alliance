/* L'ATELIER DES TOURS, VERSION 2 (16/12/2026, PLAN-ATELIER-TOURS.md, « Oui, code-la », Mathieu). La version 1 du meme jour (des rangs des le niveau 30, une
   specialisation par tour) est remplacee : tout arrive au niveau 80, avec le chateau.
   - Le batiment : l'atelier des tours, une case pres de la grange, 1 000 000 kamas et 10 ressources de chaque palier du 1 au 8 (HDV, Construire).
   - L'engrenage, fabrique dans l'atelier (2 ressources de chaque palier du 1 au 8 et 10 000 kamas) : il paie les rangs des tours.
   - Les rangs des 4 tours du chateau (Degats +8 %, Cadence +3 %, Portee +0,25 case), dans l'ordre : une tour ne depasse pas celle d'avant.
   - La specialisation du chateau, choisie en cartes, 5 niveaux : 1, 2, 3 puis 4 tours specialisees (une fleche chargee sur 4), puis l'ulti de l'arbalete,
     une fois par vague, avec une fleche speciale fabriquee dans l'atelier.
   « il faudrait que ca coute quand meme assez cher », Mathieu. Sur son compte seulement (AP_ICI). Les tours du chateau portent leur emplacement (ct.slot, 12-perso.js). */
const RES_P1_8 = ['laine', 'os_chafer', 'dent_bwork', 'eclat_craq', 'ecaille_drag', 'poil_wabbit', 'kaliptus', 'couenne'];
const AT2 = {
  bati: { kamas: 1000000, res: RES_P1_8.map((id) => [id, 10]), niv: 80 },
  engr: { kamas: 10000, res: RES_P1_8.map((id) => [id, 2]) },
  fleche: { il: [['plume', 100, ['plume_doree', 10]], ['laine', 40, ['laine_noire', 20]], ['couenne', 10]] },
  lignes: [
    { k: 'deg', nom: 'Dégâts', picto: 'degats', max: 10, pas: 0.08, desc: 'Chaque rang : +8 % de dégâts par flèche.' },
    { k: 'cad', nom: 'Cadence', picto: 'cadence', max: 8, pas: 0.03, desc: 'Chaque rang : 3 % de tirs en plus.' },
    { k: 'por', nom: 'Portée', picto: 'portee', max: 4, pas: 0.25 * S, desc: 'Chaque rang : +0,25 case de portée.' }],
  prix: (r) => Math.floor(50000 * Math.pow(1.4, r - 1) / 1000) * 1000, /* rang 1 : 50 000, rang 10 : 1 033 000 */
  niv: (r) => 80 + 2 * (r - 1), engrs: (r) => Math.ceil(r / 2),
  /* (27/12/2026, « les specialisations, double voire triple le cout en ressources », Mathieu : x2 aux niveaux 1 et 2, x3 aux niveaux 3, 4 et 5 ; avant 20, 15, 15, 15, 15) */
  speNivs: [{ niv: 80, kamas: 500000, res: [['couenne', 40]] }, { niv: 84, kamas: 800000, res: [['plume_kanniboul', 30]] }, { niv: 88, kamas: 1200000, res: [['ecaille_tortue', 45]] },
    { niv: 92, kamas: 1800000, res: [['ecorce_abraknyde', 45]] }, { niv: 96, kamas: 2500000, res: [['soie_arakne', 45]] }],
  chargee: 4, /* une fleche chargee sur 4, sur chaque tour specialisee */
  spes: [
    { id: 'perce', nom: 'Perforante', picto: 'portee', couleur: '#f0d98a', tir: 'La flèche chargée traverse : 3 monstres derrière la cible prennent les mêmes dégâts.', ulti: 'Carreau-lance', ultiTxt: 'un carreau géant traverse tout sur 12 cases, 10 fois les dégâts de l\'arbalète.' },
    { id: 'givre', nom: 'Givre', picto: 'lenteur', couleur: '#8fd8ff', tir: 'La flèche chargée ralentit de 30 % pendant 1,5 s.', ulti: 'Blizzard', ultiTxt: 'tous les monstres à 6 cases du château ralentis de 50 % pendant 4 s.' },
    { id: 'feu', nom: 'Incendiaire', picto: 'rage', couleur: '#ff7a1e', tir: 'La flèche chargée enflamme : 60 % de ses dégâts en brûlure, sur 3 s.', ulti: 'Pluie de feu', ultiTxt: '12 carreaux enflammés sur le plus gros groupe, et le sol y brûle 4 s.' },
    { id: 'geants', nom: 'Tueuse de géants', picto: 'couronne', couleur: '#f2b630', tir: 'La flèche chargée fait 2 fois ses dégâts sur un boss ou un demi-boss.', ulti: 'Carreau du chasseur', ultiTxt: '25 fois les dégâts de l\'arbalète sur le boss ou le demi-boss.' },
    { id: 'eclats', nom: 'Éclats', picto: 'etoile', couleur: '#c9b6ff', tir: 'La flèche chargée éclate : 60 % de ses dégâts aux monstres à 1 case.', ulti: 'Bombe', ultiTxt: 'une explosion de 3 cases, 8 fois les dégâts de l\'arbalète.' }]
};
const atToursIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso; } catch (e) { return false; } };
const at2 = () => { const A = S_.at2 || (S_.at2 = {}); A.r = A.r || {}; A.engr = A.engr || 0; A.fsp = A.fsp || 0; A.speAch = A.speAch || []; A.speNiv = A.speNiv || 0; return A; };
const rangsTour = (s) => { const A = at2(); return A.r[s] || (A.r[s] = { deg: 0, cad: 0, por: 0 }); };
const atelierToursBati = () => MODE_TEST || niv('atelierTours') > 0;
const at2Actif = () => atToursIci() && atelierToursBati() && aChateau();
const speAt = () => { if (!at2Actif()) return null; const A = at2(); return A.spe && A.speNiv ? AT2.spes.find((x) => x.id === A.spe) || null : null; };
/* les stats des tours du chateau (02-donnees.js : degatsTour, cadenceTour, porteeTour) ; les tours des cases n'ont plus de rangs */
bonusTour = (c, k) => {
  const neutre = k === 'por' ? 0 : 1; if (!c || c.slot == null || c.type || !at2Actif()) return neutre;
  const r = (at2().r[c.slot] || {})[k] || 0, L = AT2.lignes.find((x) => x.k === k); if (!r || !L) return neutre;
  return k === 'por' ? r * L.pas : 1 + r * L.pas;
};
/* la fleche chargee (12-perso.js, majTours, avant le tir) : une sur 4, sur les tours specialisees (la 1re, puis 2, 3 et 4 selon le niveau) */
function tirCharge(ct) {
  const sp = speAt(); if (!sp || !ct || ct.slot == null || ct.slot >= Math.min(4, at2().speNiv)) return null;
  ct.nTir = (ct.nTir || 0) + 1; return ct.nTir % AT2.chargee === 0 ? sp : null;
}
function toucheTour(mo, ct, ch, de) {
  let n = degatsTour(ct); if (ch && ch.id === 'geants' && mo.d && mo.d.boss) n *= 2;
  blesser(mo, n, false, 'def'); if (!ch || !combat || combat.fin) return;
  const y = mo.m ? mo.m.position.y + 0.4 : 0.4; pouf(mo.x, y, mo.z, ch.id === 'eclats' ? 2 : 1, ch.couleur);
  const autres = (r) => combat.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - mo.x, o.z - mo.z) < r);
  if (ch.id === 'givre' && mo.etat === 'actif') { if (!(mo.mucus > 0) || (mo.mucusV || 1) > 0.7) mo.mucusV = 0.7; mo.mucus = Math.max(mo.mucus || 0, 1.5); }
  else if (ch.id === 'feu' && mo.etat === 'actif') { const b = Math.max(1, Math.round(n * 0.6 / 6)); mo.bruleDeg = mo.brule > 0 ? Math.max(mo.bruleDeg || 0, b) : b; mo.brule = Math.max(mo.brule || 0, 3); }
  else if (ch.id === 'eclats') { const k = Math.max(1, Math.round(n * 0.6)); autres(S).forEach((o) => blesser(o, k, false, 'def')); }
  else if (ch.id === 'perce') { /* les 3 monstres les plus proches derriere la cible, dans l'axe du tir */
    const dx = mo.x - (de ? de.x : mo.x), dz = mo.z - (de ? de.z : mo.z), L0 = Math.hypot(dx, dz) || 1, ux = dx / L0, uz = dz / L0;
    autres(4 * S).map((o) => { const px = o.x - mo.x, pz = o.z - mo.z, av = px * ux + pz * uz; return { o, av, lat: Math.abs(px * uz - pz * ux) }; })
      .filter((x) => x.av > 0 && x.lat < 0.9).sort((a, b) => a.av - b.av).slice(0, 3).forEach((x) => { blesser(x.o, n, false, 'def'); pouf(x.o.x, y, x.o.z, 1, ch.couleur); }); }
}
/* ---------- le batiment : son modele (blender/atelier-tours.py, 16/12/2026 : « pense a tout tout tout ce qui peut manquer », Mathieu) : un muret de pierre, une
   charpente sous un toit de tuiles rouges, l'etabli et une baliste en chantier, un ratelier de carreaux, l'enclume, une caisse d'engrenages, une petite grue, une
   banniere ; le grand rouage du pignon tourne. Il ne se charge que si l'atelier est construit. ---------- */
let chargeAtelierTours = null;
function assurerAtelierTours() {
  if (chargeAtelierTours) return chargeAtelierTours;
  chargeAtelierTours = chargerGlb('assets/modeles/jeu/atelier-tours.glb?v=' + VERSION_MODELES).then((G) => { versToon(G, { normales: 0.012, sansContour: SC_BATI }); const k = ECH_TOUR * 1.25;
    const base = gabaritEchelle(G, 'AtelierTours', k, new T.Vector3(0, 0, 0)), sol = base.userData.solY || 0;
    /* une piece qui tourne autour de l'axe x : le grand rouage du pignon et son axe, et (17/12/2026, « l'engrenage tourne dans le vide, il est relie a rien »,
       Mathieu) la meule du bout de l'etabli, entrainee par la courroie de l'axe */
    const tournante = (nomG, nomJ, axe) => { const n = G.getObjectByName(nomG); if (!n) return;
      const y0 = new T.Box3().setFromObject(n).getCenter(new T.Vector3()).y, c = gabaritEchelle(G, nomG, k, new T.Vector3(axe.x, 0, axe.z)), w = new T.Group(); w.name = nomJ;
      const yb = new T.Box3().setFromObject(n).min.y; c.position.y += (yb - y0) * k; w.position.set(axe.x * k, (y0 - sol) * k, axe.z * k); w.add(c); base.add(w); };
    tournante('AtelierToursRouage', 'engrenageAT', new T.Vector3(0.88, 0, -0.05)); tournante('AtelierToursMeule', 'meuleAT', new T.Vector3(0.52, 0, -0.05));
    MODELES.atelierTours = base; construireBatiments(); }).catch((e) => { console.warn('atelier des tours', e); chargeAtelierTours = null; });
  return chargeAtelierTours;
}
function poserAtelierToursBati(pose) { /* (construireBatiments, 11-ferme-3d.js) */
  const b = blocBati('atelierTours'); poserAtelierToursBati.m = null; if (!b) { delete ancres.atelierTours; return; }
  if (!MODELES.atelierTours) { assurerAtelierTours(); return; }
  const m = pose('atelierTours', b.x, b.y, b.z, b.c0.id, rotDe('atelierTours')); poserAtelierToursBati.m = m; ancres.atelierTours = new T.Vector3(b.x, b.y + (MODELES.atelierTours.userData.hauteur || 2.4) + 0.4, b.z);
}
effets.push((dt) => { const m = poserAtelierToursBati.m; if (m && m.parent && GRAPH.decor !== false) { const e = m.userData.eng || (m.userData.eng = m.getObjectByName('engrenageAT')); if (e) e.rotation.x += dt * 0.6;
  const u = m.userData.meule || (m.userData.meule = m.getObjectByName('meuleAT')); if (u) u.rotation.x += dt * 0.6 * 0.1 / 0.06; /* (la courroie : poulie de 0,1 sur l'axe, de 0,06 sur la meule) */ } return false; });
/* le batiment dans les listes du jeu (sur le compte de Mathieu seulement) */
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  AMELIOS.push({ id: 'atelierTours', nom: 'L\'atelier des tours', desc: 'L\'établi des tours de ton château : tu y fabriques les engrenages et les flèches spéciales, tu y choisis la spécialisation du château et tu montes les rangs de ses 4 tours. Il demande le château. Il prend une case d\'herbe libre, près de la grange.', couts: [AT2.bati.kamas], niv: AT2.bati.niv });
  BATIS_CASE.push('atelierTours'); BATIS.atelierTours = 'l\'atelier des tours'; NOM_BAT.atelierTours = 'l\'atelier des tours'; ICO_BAT.atelierTours = 'atelier-tours'; PERTE_RUINE.atelierTours = 'Plus d\'améliorations des tours.'; BATS_PV_V2.push('atelierTours');
  ICONES.atelierTours = 'atelier-tours'; CONSTRUCTIONS.push('atelierTours'); { const C = CATS_AMELIO.find((x) => x[0] === 'defense'); if (C) C[4].push('atelierTours'); }
}
/* (18/12/2026, « laisse la possibilite d'utiliser d'autres types de laine au cas ou », Mathieu : la laine demandee se paie avec n'importe quelle laine, la plus
   commune d'abord ; et « attention aux explications trop longues avec toutes les ressources listees comme ca » : la carte ne liste plus que ce qui manque) */
const LAINES_AT2 = ['laine', 'laine_noire', 'laine_fine', 'laine_soyeuse', 'laine_doree', 'laine_ebene'];
const stockAt2 = (id) => { const G = S_.grange || {}; return id === 'laine' ? LAINES_AT2.reduce((t, l) => t + (G[l] || 0), 0) : (G[id] || 0); };
const nomAt2 = (id, q) => (id === 'laine' ? (q > 1 ? 'Laines' : 'Laine') + ' (au choix)' : nomRessources(id, q));
const prendreAt2 = (id, q) => { if (id !== 'laine') { S_.grange[id] -= q; return; } LAINES_AT2.forEach((l) => { const n = Math.min(q, S_.grange[l] || 0); if (n > 0) { S_.grange[l] -= n; q -= n; } }); };
const manqueRes = (res) => res.filter(([id, q]) => !MODE_TEST && stockAt2(id) < q);
const ligneRes = (res) => { const m = manqueRes(res); return m.length ? 'Il te manque : <span style="color:var(--rouge)">' + m.map(([id, q]) => fmt(q - stockAt2(id)) + ' ' + nomAt2(id, q - stockAt2(id))).join(', ') + '</span>' : 'Tes ressources sont dans ta grange ✓'; };
{ const etatAv = etatAmelio; etatAmelio = function (id) { if (id === 'atelierTours' && niv(id) === 0 && ((!AT2.bati.libre && !aChateau()) || niveau(S_.xp) < AT2.bati.niv) && !MODE_TEST) return { e: 'bloque' }; const r = etatAv.apply(this, arguments); if (id === 'atelierTours' && r.e === 'dispo' && manqueRes(AT2.bati.res).length) r.ok = false; return r; }; }
{ const artAv = artAmelio; artAmelio = function (a) { let h = artAv.apply(this, arguments); if (a.id !== 'atelierTours' || niv(a.id)) return h;
  if (AT2.bati.libre) return h; /* (les tours sans plafond, 29zzzzzo : ni chateau ni ressources) */
  const res = '<p class="a-desc">Et 10 ressources de chaque palier, du 1 au 8 (laine au choix). ' + ligneRes(AT2.bati.res) + '</p>';
  if (!aChateau() && !MODE_TEST) h = h.replace(/<div class="a-achat">[\s\S]*<\/div><\/div>$/, '<div class="a-achat"><span class="a-etat">' + picto('cadenas', GRIS_PICTO) + 'Le château d\'abord</span></div></div>');
  else if (manqueRes(AT2.bati.res).length) h = h.replace(/(<button class="btn kamas" data-amelio="atelierTours")/, '$1 disabled');
  return h.replace('<div class="a-achat">', res + '<div class="a-achat">'); }; }
{ const amAv = ACTIONS.amelio; ACTIONS.amelio = function (id) { if (id !== 'atelierTours') return amAv.apply(this, arguments);
  if (niv(id) === 0 && !MODE_TEST) { if (!AT2.bati.libre && !aChateau()) { toast('Il faut d\'abord le château.', 'alerte'); return; } if (manqueRes(AT2.bati.res).length) { toast('Il te manque des ressources dans ta grange.', 'alerte'); return; } }
  const n0 = niv(id), r = amAv.apply(this, arguments); if (n0 === 0 && niv(id) > 0 && !MODE_TEST) { AT2.bati.res.forEach(([rid, q]) => prendreAt2(rid, q)); rendreGrange(); sauver(); } return r; }; }
/* ---------- LES CARTES DE FABRICATION AU STYLE DE L'ATELIER (17/12/2026, « les nouveaux batiments / nouvelles recettes / créations, tu les as fait dans
   l'ancien style, faut les faire dans le nouveau comme l'atelier d'aujourd'hui », Mathieu) : la carte d'une recette de l'atelier (ouvrirAtelier, 03-equipements.js,
   classes .atl) : image, nom, ce qu'on a en reserve et l'explication en grand ; « Il te faut » : une case par cout (image, nombre, nom, le stock en vert ou en
   rouge) ; « au choix » : chaque « l'un ou l'autre » dans son cadre en pointilles ; les boutons en bas a droite. Pour l'atelier des tours, les ballons de la tour
   meteo (29zzzd) et les filets lestes (29zzze). Avant : des lignes de texte « 2 Laines de Bouftou (6) · 2 Os de Chafer (115) ». ---------- */
const imgFab = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">';
const caseFab = (ic, k, nom, stock, etat) => '<span class="atl-ing' + (etat ? ' ' + etat : '') + '">' + imgFab(ic) + '<span><b>' + fmt(k) + '</b> ' + nom + '</span><i>' + fmt(Math.floor(stock)) + ' en stock</i></span>';
const caseKamasFab = (k) => caseFab('kama', k, 'kamas', S_.kamas, !MODE_TEST && S_.kamas < k ? 'manque' : '');
const caseResFab = (id, q, etat) => { const n = stockAt2(id); return caseFab(id, q, nomAt2(id, q), n, etat != null ? etat : !MODE_TEST && n < q ? 'manque' : ''); };
const choixResFab = ([id, q, ou]) => { const G = S_.grange || {}, a = (G[id] || 0) >= q, b = (G[ou[0]] || 0) >= ou[1], et = (ok) => (MODE_TEST || ok ? '' : a || b ? 'terne' : 'manque'); return [caseResFab(id, q, et(a)), caseResFab(ou[0], ou[1], et(b))]; };
const carteFab = (o) => '<div class="atl"><div class="atl-tete"><span class="atl-ico">' + (o.pic || imgFab(o.ico)) + '</span><div><h3>' + o.nom + (o.reserve != null ? ' <small>' + o.reserve + '</small>' : '') + '</h3>' + (o.desc ? '<p>' + o.desc + '</p>' : '') + '</div></div>' + (o.milieu || '') +
  (o.cases && o.cases.length ? '<div class="atl-titre">' + (o.titre || 'Il te faut') + '</div><div class="atl-ings">' + o.cases.join('') + '</div>' : '') +
  (o.choix && o.choix.length ? '<div class="atl-titre">' + (o.cases && o.cases.length ? 'Et, au choix' : 'Au choix') + ' : l\'un ou l\'autre</div>' + o.choix.map(([a, b]) => '<div class="atl-choix">' + a + '<em>ou</em>' + b + '</div>').join('') : '') +
  (o.boutons ? '<div class="atl-bas">' + o.boutons + '</div>' : '') + '</div>';
/* ---------- la fenetre de l'atelier ---------- */
const ongletAt = { v: 'fab', tour: 0 };
function ouvrirAtelierTours(onglet) {
  if (!atToursIci()) return; if (!atelierToursBati()) { toast('Construis d\'abord l\'atelier des tours (HDV, Construire, niveau ' + AT2.bati.niv + ').'); return; }
  if (onglet) ongletAt.v = onglet; const A = at2(), nv = niveau(S_.xp), G = S_.grange || {}, chat = aChateau() || MODE_TEST, v = ongletAt.v;
  const onglets = '<div class="act-bas" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin:0 0 10px">' + [['fab', 'Fabriquer'], ['spe', 'Spécialisation'], ['rangs', 'Rangs des tours']].map(([k, t]) => '<button class="btn' + (k === v ? ' kamas' : ' discret') + '" data-at2-onglet="' + k + '">' + t + '</button>').join('') + '</div>';
  const stock = '<p class="hdv-aide">En réserve : <b>' + fmt(A.engr) + '</b> engrenage' + (A.engr > 1 ? 's' : '') + ', <b>' + fmt(A.fsp) + '</b> flèche' + (A.fsp > 1 ? 's' : '') + ' spéciale' + (A.fsp > 1 ? 's' : '') + '.' + (MODE_TEST ? ' Mode test : tout est libre.' : '') + '</p>';
  let corps = '';
  if (v === 'fab') {
    const peutE = (k) => MODE_TEST || (S_.kamas >= AT2.engr.kamas * k && AT2.engr.res.every(([id, q]) => stockAt2(id) >= q * k));
    const faisF = (I) => MODE_TEST || (G[I[0]] || 0) >= I[1] || (I[2] && (G[I[2][0]] || 0) >= I[2][1]), peutF = AT2.fleche.il.every(faisF);
    const reserve = (n) => fmt(n) + ' en réserve';
    corps = carteFab({ ico: 'engrenage', nom: 'Engrenage', reserve: reserve(A.engr), desc: 'La pièce des rangs des tours : chaque rang en demande quelques-uns (onglet Rangs des tours).',
        cases: [caseKamasFab(AT2.engr.kamas)].concat(AT2.engr.res.map(([id, q]) => caseResFab(id, q))),
        boutons: (peutE(5) ? '<button class="btn discret" data-at2-engr="5">×5</button>' : '') + '<button class="btn kamas" data-at2-engr="1"' + (peutE(1) ? '' : ' disabled') + '>Fabriquer</button>' }) +
      carteFab({ ico: 'fleche-speciale-v2' /* (17/12/2026 : refaite, « la fleche est affreuse », Mathieu ; nouveau nom contre le cache) */, nom: 'Flèche spéciale', reserve: reserve(A.fsp), desc: 'Pour l\'ulti de l\'arbalète (spécialisation niveau 5) : une flèche par ulti.',
        cases: AT2.fleche.il.filter((I) => !I[2]).map(([id, q]) => caseResFab(id, q)), choix: AT2.fleche.il.filter((I) => I[2]).map(choixResFab),
        boutons: '<button class="btn kamas" data-at2-fleche' + (peutF ? '' : ' disabled') + '>Fabriquer</button>' });
  } else if (v === 'spe') {
    if (!chat) corps = '<p class="hdv-aide">La spécialisation se choisit avec le château.</p>';
    else {
      const sp = A.spe ? AT2.spes.find((x) => x.id === A.spe) : null, N = A.speNiv, suiv = N < 5 ? AT2.speNivs[N] : null;
      const quoi = (k) => k <= 4 ? (k === 1 ? '1 tour spécialisée' : k === 4 ? 'les 4 tours spécialisées' : k + ' tours spécialisées') : 'l\'ulti de l\'arbalète, une fois par vague';
      const coutsFab = (kamas, res) => [caseKamasFab(kamas)].concat(res.map(([id, q]) => caseResFab(id, q)));
      const niveauTxt = sp ? carteFab({ ico: 'at-spe-' + sp.id + '-v2', nom: sp.nom, reserve: 'niveau ' + N + ' sur 5', desc: 'En ce moment : ' + quoi(N) + '.' + (suiv ? ' Au niveau ' + (N + 1) + ' : ' + quoi(N + 1) + '.' : ''),
        titre: 'Pour le niveau ' + (N + 1), cases: suiv ? coutsFab(suiv.kamas, suiv.res) : [],
        boutons: !suiv ? '<span class="gr-aide">Niveau maximum</span>' : nv < suiv.niv && !MODE_TEST ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + suiv.niv + '</span>'
          : '<button class="btn kamas" data-at2-speniv' + ((!MODE_TEST && S_.kamas < suiv.kamas) || manqueRes(suiv.res).length ? ' disabled' : '') + '>Passer au niveau ' + (N + 1) + '</button>' }) : '';
      const p1 = AT2.speNivs[0];
      const prix = '<div class="atl"><div class="atl-titre" style="margin-top:0">Une nouvelle spécialisation</div><div class="atl-ings">' + coutsFab(p1.kamas, p1.res).join('') + '</div></div>';
      const cartes = AT2.spes.map((x) => { const a = A.speAch.includes(x.id), sienne = A.spe === x.id;
        const bt = sienne ? '<span class="gr-aide">✓ Choisie</span>' : nv < p1.niv && !MODE_TEST ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + p1.niv + '</span>'
          : a ? '<button class="btn kamas" data-at2-spe="' + x.id + '"' + (combat ? ' disabled' : '') + '>Reprendre</button>'
          : '<button class="btn kamas" data-at2-spe="' + x.id + '"' + ((!MODE_TEST && S_.kamas < p1.kamas) || manqueRes(p1.res).length ? ' disabled' : '') + '>' + (A.spe ? 'Acheter' : 'Choisir') + '</button>';
        return carteFab({ ico: 'at-spe-' + x.id + '-v2', nom: x.nom, reserve: a && !sienne ? 'déjà achetée' : null, desc: x.tir + ' Ulti de l\'arbalète, <b>' + x.ulti + '</b> : ' + x.ultiTxt, boutons: bt }); }).join('');
      corps = '<p class="hdv-aide">Une seule pour le château. Elle a 5 niveaux : 1, 2, 3 puis 4 tours spécialisées (une flèche chargée sur ' + AT2.chargee + '), puis l\'ulti de l\'arbalète. Tu reprends gratuitement celles déjà achetées, hors vague, et tu gardes ton niveau.</p>' + niveauTxt + '<div class="hdv-section">Les spécialisations</div>' + prix + cartes;
    }
  } else {
    if (!chat) corps = '<p class="hdv-aide">Les rangs se montent sur les 4 tours du château.</p>';
    else {
      const s = ongletAt.tour, R = rangsTour(s), prec = s > 0 ? rangsTour(s - 1) : null;
      const tours = '<div class="act-bas" style="justify-content:flex-start;gap:6px;margin:0 0 8px">' + [0, 1, 2, 3].map((k) => '<button class="btn' + (k === s ? ' kamas' : ' discret') + '" data-at2-tour="' + k + '">Tour ' + (k + 1) + '</button>').join('') + '</div>';
      const valeur = (k, r) => { const L = AT2.lignes.find((x) => x.k === k), b = k === 'por' ? r * L.pas : 1 + r * L.pas;
        return k === 'deg' ? fmt(Math.round(NIV_TOURS.deg[5] * b)) + ' dégâts' : k === 'cad' ? 'un tir toutes les ' + virgule(Math.round(NIV_TOURS.cadence[5] / b * 100) / 100) + ' s' : enCases(NIV_TOURS.portee[5] + b) + ' cases'; };
      corps = '<p class="hdv-aide">Dans l\'ordre : une tour ne dépasse jamais celle d\'avant sur une ligne. Chaque rang coûte des kamas et des engrenages (' + fmt(A.engr) + ' en réserve).</p>' + tours +
        AT2.lignes.map((L) => { const r = R[L.k] || 0, fini = r >= L.max, rr = r + 1, pk = AT2.prix(rr), pe = AT2.engrs(rr), nr = AT2.niv(rr), ordre = prec && (prec[L.k] || 0) < rr;
          const act = fini ? '<span class="gr-aide">Rang maximum</span>' : nv < nr && !MODE_TEST ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + nr + '</span>' : ordre && !MODE_TEST ? '<span class="gr-aide">Tour ' + s + ' d\'abord</span>'
            : '<button class="btn kamas" data-at2-rang="' + s + '|' + L.k + '"' + (!MODE_TEST && (S_.kamas < pk || A.engr < pe) ? ' disabled' : '') + '>Rang ' + rr + '</button>';
          return carteFab({ ico: 'at-rang-' + { deg: 'degats', cad: 'cadence', por: 'portee' }[L.k] + '-v2', nom: L.nom, reserve: 'rang ' + r + ' sur ' + L.max,
            desc: L.desc + ' ' + (fini ? 'Maintenant : <b>' + valeur(L.k, r) + '</b>.' : (r ? '<s>' + valeur(L.k, r) + '</s> → ' : 'Au rang 1 : ') + '<b>' + valeur(L.k, rr) + '</b>.'),
            titre: 'Pour le rang ' + rr, cases: fini ? [] : [caseKamasFab(pk), caseFab('engrenage', pe, pe > 1 ? 'engrenages' : 'engrenage', A.engr, !MODE_TEST && A.engr < pe ? 'manque' : '')], boutons: act }); }).join('');
    }
  }
  ouvrirModale('atelier-tours', entete('L\'atelier des tours') + onglets + (v === 'fab' ? (MODE_TEST ? '<p class="hdv-aide">Mode test : tout est libre.</p>' : '') : stock) + corps);
}
const payerAt2 = (kamas, res) => { if (MODE_TEST) return true; if (S_.kamas < kamas) { toast('Il manque ' + fmt(kamas - S_.kamas) + ' kamas.'); return false; } if (manqueRes(res).length) { toast('Il te manque des ressources dans ta grange.'); return false; } S_.kamas -= kamas; res.forEach(([id, q]) => prendreAt2(id, q)); return true; };
function fabriquerEngrenages(k) { const A = at2(); if (!payerAt2(AT2.engr.kamas * k, AT2.engr.res.map(([id, q]) => [id, q * k]))) return; A.engr += k; son('niveau'); toast('+' + k + ' engrenage' + (k > 1 ? 's' : '') + ' : ' + fmt(A.engr) + ' en réserve.', 'or'); }
function fabriquerFlecheSpe() { const A = at2(), G = S_.grange;
  if (!MODE_TEST) { const choix = AT2.fleche.il.map((I) => (G[I[0]] || 0) >= I[1] ? [I[0], I[1]] : I[2] && (G[I[2][0]] || 0) >= I[2][1] ? [I[2][0], I[2][1]] : null); if (choix.some((x) => !x)) { toast('Il te manque des ressources dans ta grange.'); return; } choix.forEach(([id, q]) => { G[id] -= q; }); }
  A.fsp++; son('niveau'); toast('+1 flèche spéciale : ' + fmt(A.fsp) + ' en réserve.', 'or'); }
function monterSpe() { const A = at2(), sv = AT2.speNivs[A.speNiv]; if (!A.spe || !sv) return; if (!MODE_TEST && niveau(S_.xp) < sv.niv) { toast('Il faut le niveau ' + sv.niv + '.'); return; } if (!payerAt2(sv.kamas, sv.res)) return;
  A.speNiv++; son('quete'); toast('Spécialisation niveau ' + A.speNiv + ' : ' + (A.speNiv <= 4 ? A.speNiv + ' tour' + (A.speNiv > 1 ? 's' : '') + ' spécialisée' + (A.speNiv > 1 ? 's' : '') : 'l\'ulti de l\'arbalète') + '.', 'or'); }
function choisirSpe(id) { const A = at2(), x = AT2.spes.find((s) => s.id === id); if (!x || A.spe === id) return; if (!aChateau() && !MODE_TEST) return;
  if (A.speAch.includes(id)) { if (combat) { toast('Pas pendant une vague.'); return; } A.spe = id; }
  else { const p1 = AT2.speNivs[0]; if (!MODE_TEST && niveau(S_.xp) < p1.niv) return; if (!payerAt2(p1.kamas, p1.res)) return; A.speAch.push(id); A.spe = id; if (!A.speNiv) A.speNiv = 1; }
  son('quete'); toast('Spécialisation du château : ' + x.nom.toLowerCase() + '.', 'or'); }
function monterRang(s, k) { const A = at2(), L = AT2.lignes.find((x) => x.k === k), R = rangsTour(s), r = R[k] || 0; if (!L || r >= L.max) return; const rr = r + 1;
  if (!MODE_TEST) { if (niveau(S_.xp) < AT2.niv(rr)) { toast('Il faut le niveau ' + AT2.niv(rr) + '.'); return; } if (s > 0 && (rangsTour(s - 1)[k] || 0) < rr) { toast('Monte d\'abord la tour ' + s + '.'); return; } if (A.engr < AT2.engrs(rr)) { toast('Il te manque des engrenages.'); return; } }
  if (!payerAt2(AT2.prix(rr), [])) return; if (!MODE_TEST) A.engr -= AT2.engrs(rr); R[k] = rr; son('quete'); toast('Tour ' + (s + 1) + ' : ' + L.nom.toLowerCase() + ' rang ' + rr + '.', 'or'); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-at2-onglet],[data-at2-tour],[data-at2-engr],[data-at2-fleche],[data-at2-speniv],[data-at2-spe],[data-at2-rang]'); if (!b || !atToursIci()) return; const d = b.dataset;
  if (b.hasAttribute('data-at2-onglet')) ongletAt.v = d.at2Onglet; else if (b.hasAttribute('data-at2-tour')) ongletAt.tour = +d.at2Tour;
  else if (b.hasAttribute('data-at2-engr')) fabriquerEngrenages(+d.at2Engr); else if (b.hasAttribute('data-at2-fleche')) fabriquerFlecheSpe();
  else if (b.hasAttribute('data-at2-speniv')) monterSpe(); else if (b.hasAttribute('data-at2-spe')) choisirSpe(d.at2Spe);
  else if (b.hasAttribute('data-at2-rang')) { const [s, k] = d.at2Rang.split('|'); monterRang(+s, k); }
  rendreHaut(); sauver(); ouvrirAtelierTours();
});
/* la grange (le chateau) : un bouton vers l'atelier, sur la ligne des tours */
const ouvrirGrangeAvantAt = ouvrirGrange;
ouvrirGrange = function () {
  const r = ouvrirGrangeAvantAt.apply(this, arguments); if (!atToursIci() || modaleOuverte !== 'grange' || !niv('atelierTours')) return r;
  const img = $('carte').querySelector('.gr-amel img[src*="icones/tour.png"]'), l = img && img.closest('.gr-amel'); if (!l || l.querySelector('[data-at-ouvrir]')) return r;
  const b = document.createElement('button'); b.className = 'btn discret'; b.dataset.atOuvrir = ''; b.textContent = 'Atelier'; b.addEventListener('click', (e) => { e.stopPropagation(); ouvrirAtelierTours(); }); l.appendChild(b); return r;
};
/* ---------- l'ulti de l'arbalete : un bouton en combat, une fois par vague, une fleche speciale ---------- */
const ultiArbPret = () => { const sp = speAt(); return !!(sp && at2().speNiv >= 5 && combat && !combat.fin && lieu === 'ferme' && !enRuine('grange')); };
function origineArb() { if (typeof arbalete !== 'undefined' && arbalete) { const p = new T.Vector3(); arbalete.getWorldPosition(p); p.y += 0.6; return p; } const o = blocBati('grange'); return o ? new T.Vector3(o.x, o.y + 3, o.z) : paysanMesh.position.clone(); }
const actifsAt = () => combat.monstres.filter((m) => m.etat === 'actif');
function groupeAtelierTours(r) { let best = null, bn = -1; const L = actifsAt(); L.forEach((m) => { const n = L.filter((o) => Math.hypot(o.x - m.x, o.z - m.z) < r).length; if (n > bn) { bn = n; best = m; } }); return best; }
function anneauAt(x, y, z, r, coul, duree) { const m = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: coul, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.1, z); scene.add(m); let t = 0;
  effets.push((dt) => { t += dt / duree; m.scale.setScalar(0.2 + r * Math.min(1, t * 1.4)); m.material.opacity = 0.8 * (1 - t); if (t >= 1) { jeter(m); return true; } }); }
function carreauVolant(de, vers, coul, k, fin) { const fl = boite(0.07 * k, 0.07 * k, 0.9 * k, coul); scene.add(fl); fl.position.copy(de); fl.lookAt(vers); let u = 0; const L = de.distanceTo(vers);
  effets.push((dt) => { u += dt * 22 / Math.max(4, L); fl.position.lerpVectors(de, vers, Math.min(1, u)); if (u >= 1) { jeter(fl); if (fin) fin(); return true; } }); }
function lancerUltiArb() {
  if (!ultiArbPret()) return; const A = at2(), c0 = combat; if (c0.ultiArb) { toast('L\'ulti de l\'arbalète est déjà parti pendant cette vague.'); return; }
  const libre = MODE_TEST || sansAcier(); if (A.fsp <= 0 && !libre) { toast('Il te faut une flèche spéciale (atelier des tours).', 'alerte'); return; }
  const sp = speAt(), D = Math.max(80, degatsArbalete() || 0), O = origineArb(), ok = () => combat === c0 && !c0.fin;
  const cible = sp.id === 'geants' ? (actifsAt().filter((m) => m.d.boss).sort((a, b) => b.pv - a.pv)[0] || actifsAt().sort((a, b) => b.pv - a.pv)[0]) : groupeAtelierTours(2 * S);
  if (!cible && sp.id !== 'givre') { toast('Aucun monstre à viser.'); return; }
  c0.ultiArb = true; if (!libre) A.fsp--; sauver(); son('quete'); chiffre(sp.ulti + ' !', new T.Vector3(O.x, O.y + 1.2, O.z), 'perso');
  const P = cible ? new T.Vector3(cible.x, cible.m.position.y + 0.5, cible.z) : null;
  if (sp.id === 'perce') { const dx = P.x - O.x, dz = P.z - O.z, L0 = Math.hypot(dx, dz) || 1, ux = dx / L0, uz = dz / L0, bout = new T.Vector3(O.x + ux * 12 * S, P.y, O.z + uz * 12 * S);
    carreauVolant(O, bout, sp.couleur, 2.2, null); setTimeout(() => { if (!ok()) return; actifsAt().forEach((m) => { const px = m.x - O.x, pz = m.z - O.z, av = px * ux + pz * uz; if (av > 0 && av < 12 * S && Math.abs(px * uz - pz * ux) < S * 0.6) { blesser(m, D * 10, true, 'def'); pouf(m.x, m.m.position.y + 0.5, m.z, 2, sp.couleur); } }); }, 250); }
  else if (sp.id === 'givre') { const o = blocBati('grange') || { x: O.x, y: 0, z: O.z }; anneauAt(o.x, o.y, o.z, 6 * S, sp.couleur, 0.9);
    actifsAt().filter((m) => Math.hypot(m.x - o.x, m.z - o.z) < 6 * S).forEach((m) => { m.mucusV = 0.5; m.mucus = Math.max(m.mucus || 0, 4); pouf(m.x, m.m.position.y + 0.5, m.z, 2, sp.couleur); }); }
  else if (sp.id === 'geants') carreauVolant(O, P, sp.couleur, 2, () => { if (ok() && cible.etat === 'actif') { blesser(cible, D * 25, true, 'def'); pouf(P.x, P.y, P.z, 4, sp.couleur); } });
  else if (sp.id === 'eclats') carreauVolant(O, P, sp.couleur, 1.8, () => { if (!ok()) return; anneauAt(P.x, cible.m.position.y, P.z, 3 * S, sp.couleur, 0.6); pouf(P.x, P.y, P.z, 6, sp.couleur); actifsAt().filter((m) => Math.hypot(m.x - P.x, m.z - P.z) < 3 * S).forEach((m) => blesser(m, D * 8, true, 'def')); });
  else if (sp.id === 'feu') { const y0 = cible.m.position.y; for (let i = 0; i < 12; i++) setTimeout(() => { if (!ok()) return; const a = Math.random() * Math.PI * 2, r = Math.random() * 1.5 * S, X = P.x + Math.cos(a) * r, Z = P.z + Math.sin(a) * r;
      carreauVolant(new T.Vector3(X + 1, y0 + 9, Z - 1), new T.Vector3(X, y0, Z), sp.couleur, 1.2, () => { if (!ok()) return; pouf(X, y0 + 0.2, Z, 2, '#ff7a1e'); actifsAt().filter((m) => Math.hypot(m.x - X, m.z - Z) < S).forEach((m) => blesser(m, Math.round(D * 1.5), false, 'def')); }); }, i * 100);
    const sol = new T.Mesh(new T.CircleGeometry(2 * S, 40), new T.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.35, depthWrite: false })); sol.rotation.x = -Math.PI / 2; sol.position.set(P.x, y0 + 0.08, P.z); scene.add(sol); let t = 0, tic = 0;
    effets.push((dt) => { t += dt; tic += dt; sol.material.opacity = 0.25 + 0.12 * Math.sin(t * 9); if (tic >= 0.5 && ok()) { tic = 0; actifsAt().filter((m) => Math.hypot(m.x - P.x, m.z - P.z) < 2 * S).forEach((m) => blesser(m, Math.round(D * 0.3), false, 'def')); }
      if (t >= 5.2 || !ok()) { jeter(sol); return true; } }); }
}
{ const coller = () => { const z = $('combat-sorts'); if (!z || $('b-arb-ulti')) return; const b = document.createElement('button'); b.className = 'combat-sort leg base'; b.id = 'b-arb-ulti'; b.hidden = true;
    b.innerHTML = '<span class="rond" id="arb-ulti-rond"><img class="trois-d" id="arb-ulti-img" src="assets/icones/arbalete.png?v=' + VERSION_MODELES + '" alt=""><span>Arbalète</span></span><small id="arb-ulti-etat">prêt</small>';
    b.addEventListener('click', (e) => { e.stopPropagation(); lancerUltiArb(); }); z.appendChild(b); };
  coller(); setInterval(() => { if (!atToursIci()) return; coller(); const b = $('b-arb-ulti'); if (!b) return; const vis = ultiArbPret(); b.hidden = !vis; if (!vis) return;
    const A = at2(), sp = speAt(), fait = combat.ultiArb, libre = MODE_TEST || sansAcier(), sans = A.fsp <= 0 && !libre, r = $('arb-ulti-rond'); r.style.setProperty('--teinte', sp.couleur); r.style.setProperty('--cd', fait || sans ? '100%' : '0%'); r.querySelector('span').textContent = sp.ulti; { const im = $('arb-ulti-img'), src = 'assets/icones/at-spe-' + sp.id + '-v2.png?v=' + VERSION_MODELES; if (im && im.getAttribute('src') !== src) im.setAttribute('src', src); }
    $('arb-ulti-etat').textContent = fait ? 'fait' : sans ? 'sans flèche' : libre ? 'prêt' : 'prêt (' + A.fsp + ')'; }, 300); }
