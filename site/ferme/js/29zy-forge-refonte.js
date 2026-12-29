'use strict';
/* ===================== LA REFONTE DE L'ATELIER DE FORGEMAGIE ET DU CONCASSEUR =====================
   29/11/2026, Mathieu (captures de l'atelier) : « j'aimerais une refonte complete, la on comprend rien, tout est melange, on peut pas trier, on voit "rien" ;
   et qu'on puisse aussi cliquer sur concasseur, eveil et revenir ; et concasseur pareil, il faut qu'on puisse trier, et revenir a l'atelier au besoin ».
   Trois maquettes (maquettes/forge-refonte/), Mathieu : « forge en B, concasseur en A ».
   - LA BARRE DES QUATRE ATELIERS (barreForge) en haut de la forge, de l'eveil, de la fusion et du concasseur : on passe de l'un a l'autre et on revient.
     L'eveil, la fusion et le concasseur sont en version dev : sans eux (eveilDev faux), pas de barre.
   - LA FORGE (B, la grille et la fiche) : la reserve en haut, des filtres (emplacement, rarete, a ameliorer) et un tri (niveau, jet), les pieces en grille
     d'icones comme le sac (jet en couleur dans le coin, bord dore pour une rare, violet pour une legendaire, point vert si portee) ; on touche une piece, sa
     fiche s'ouvre dessous : chaque caracteristique en barre (l'acquis en or, ce qu'une rune de forgemagie ajoute en vert), puis les trois boutons (rune de
     forgemagie, rune parfaite, cristal runique), qui passent par les fenetres de toujours (choix de la caracteristique, confirmation).
   - LE CONCASSEUR (A, la liste rangee) : filtres (emplacement, normales ou rares), tri (niveau, jet, nom), une ligne compacte par piece avec son jet et ce
     qu'elle peut rapporter, et « Concasser les normales affichees ».
   En attendant l'accord de Mathieu : seulement dans le mode test (FORGE_REFONTE) ; les joueurs gardent l'ancienne forge. */
const FORGE_REFONTE = () => p11Ouvert(); /* (30/11/2026, « ca sort avec la maj palier 11 », Mathieu : avant, seulement dans le mode test) */
const FG2 = { emp: 'tout', rar: 'tout', ameliorer: false, tri: 'niveau', sel: null, cEmp: 'tout', cRar: 'tout', cTri: 'niveau' };
const fg2Rar = (o) => (o.leg ? 'leg' : o.rare ? 'rare' : 'n');
const fg2Img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">';
const fg2Couleur = (q) => (q >= 0.999 ? 'max' : nomJet(q));
const fg2Nom = (o) => (o.leg && !o.nom.includes('✦') ? '✦ ' : '') + o.nom;
const fg2Pluriel = (e) => (typeof PLURIELS_EMP !== 'undefined' && PLURIELS_EMP[e]) || e;
const fg2Emp = (e) => (typeof NOMS_EMP !== 'undefined' && NOMS_EMP[e]) || e;
const fg2Ordre = EMPLACEMENTS_PERSO.map((x) => x[0]);
/* la barre des quatre ateliers */
function barreForge(ici) {
  if (!p11Ouvert()) return ''; /* (30/11/2026 : avec le palier 11 ; chacun voit les ateliers qu'il a construits, tous dans le mode test) */
  const B0 = [['forge', fg2Img('rune-forge'), 'Forgemagie', 'Runes et cristaux', 'data-ouvrir-forge'], ['eveil', '<span class="ev-sym ev-sym-eveil">✦</span>', 'Éveil', 'Légendaires', 'data-ouvrir-eveil'],
    ['fusion', '<span class="ev-sym ev-sym-fusion">★</span>', 'Fusion', '10 pièces = 1 rare', 'data-ouvrir-fusion-pieces'], ['concasseur', '<span class="ev-sym">⚒</span>', 'Concasseur', 'Pièces en runes', 'data-ouvrir-concasseur']];
  const a = (id) => MODE_TEST || id === 'forge' || (id === 'concasseur' ? niv('concasseur') > 0 : niv('eveil') > 0), B = B0.filter(([id]) => a(id)); if (B.length < 2) return '';
  return '<div class="vg-onglets ev-onglets fg2-barre">' + B.map(([id, s, t, sous, a]) => '<button class="' + (id === 'fusion' ? 'ev-fusion' : '') + (id === ici ? ' on' : '') + '" ' + a + '>' + s + '<span>' + t + '</span><small>' + sous + '</small></button>').join('') + '</div>';
}
/* les puces de filtre : [cle, valeur, texte, nombre, classe] */
const fg2Puces = (titre, L) => '<div class="fg2-f">' + (titre ? '<em>' + titre + '</em>' : '') + '<div class="fp-filtres">' + L.map(([c, v, t, n, cl]) => { const on = c === 'ameliorer' ? FG2.ameliorer : FG2[c] === v;
  return '<button data-fg2="' + c + '|' + v + '"' + (cl || n === 0 ? ' class="' + (cl || '') + (n === 0 ? ' vide' : '') + '"' : '') + ' aria-pressed="' + on + '">' + t + (n != null ? ' <small>' + n + '</small>' : '') + '</button>'; }).join('') + '</div></div>';
const fg2Stock = (cristal) => { const nr = runes(); return '<div class="forge-stock">' + Object.keys(RUNES).map((t) => '<span class="puce">' + fg2Img('rune-' + t) + '<b>' + fmt(nr[t] || 0) + '</b> ' + ((nr[t] || 0) > 1 ? RUNES[t].court : RUNES[t].nom).toLowerCase() + '</span>').join('') +
  (cristal ? '<span class="puce">' + fg2Img('rune-cristal') + '<b>' + fmt(nr.cristal || 0) + '</b> ' + ((nr.cristal || 0) > 1 ? CRISTAL.court : CRISTAL.nom).toLowerCase() + '</span>' : '') + '</div>'; };
/* ---------- LA FORGE ---------- */
function forgeGrille() {
  const eq = Object.values(S_.equip).filter(Boolean), cx = typeof cristauxVisibles === 'function' && cristauxVisibles();
  const cles = [...new Set(eq.concat(Object.keys(S_.sac).filter((k) => S_.sac[k] > 0 && obj(k) && obj(k).emp)))].filter((k) => obj(k) && OBJETS[baseObjet(k)]);
  const maxi = (k) => qualiteJet(k) >= 0.999, pEmp = (k) => FG2.emp === 'tout' || obj(k).emp === FG2.emp, pRar = (k) => FG2.rar === 'tout' || fg2Rar(obj(k)) === FG2.rar, pAm = (k) => !FG2.ameliorer || !maxi(k);
  const nb = (f) => cles.filter(f).reduce((t, k) => t + Math.max(1, eq.includes(k) ? 1 : S_.sac[k] || 1), 0);
  const emps = fg2Ordre.filter((e) => cles.some((k) => obj(k).emp === e)); if (FG2.emp !== 'tout' && !emps.includes(FG2.emp)) FG2.emp = 'tout';
  const tri = FG2.tri === 'jet' ? (a, b) => qualiteJet(a) - qualiteJet(b) || obj(b).niv - obj(a).niv : (a, b) => obj(b).niv - obj(a).niv || qualiteJet(a) - qualiteJet(b);
  const vus = cles.filter((k) => pEmp(k) && pRar(k) && pAm(k)).sort((a, b) => (eq.includes(b) ? 1 : 0) - (eq.includes(a) ? 1 : 0) || tri(a, b));
  if (!FG2.sel || !cles.includes(FG2.sel)) FG2.sel = vus[0] || null; const sel = FG2.sel;
  const filtres = fg2Puces('Emplacement', [['emp', 'tout', 'Tout', nb((k) => pRar(k) && pAm(k))]].concat(emps.map((e) => ['emp', e, fg2Pluriel(e), nb((k) => obj(k).emp === e && pRar(k) && pAm(k))]))) +
    fg2Puces('Rareté', [['rar', 'tout', 'Toutes'], ['rar', 'n', 'Normales'], ['rar', 'rare', '★ Rares', null, 'rare'], ['rar', 'leg', '✦ Légendaires', null, 'leg']]) +
    fg2Puces('Afficher', [['ameliorer', '1', 'À améliorer', nb((k) => pEmp(k) && pRar(k) && !maxi(k))], ['tri', 'niveau', 'Trier par niveau'], ['tri', 'jet', 'Trier par jet']]);
  const tuile = (k) => { const o = obj(k), q = qualiteJet(k), C = cx ? cristauxDe(k) : { p: 0 }, n = eq.includes(k) ? 0 : S_.sac[k] || 0;
    return '<button class="fg2-t ' + fg2Rar(o) + (k === sel ? ' sel' : '') + '" data-fg2-sel="' + k + '" title="' + echapper(o.nom) + ', niveau ' + o.niv + '">' + fg2Img(iconeObjet(k)) + (eq.includes(k) ? '<i class="fg2-porte"></i>' : '') + (n > 1 ? '<span class="fg2-nb">×' + n + '</span>' : '') +
      '<span class="fg2-pj j-' + fg2Couleur(q) + '">' + Math.round(q * 100 + (C.p || 0)) + '%</span></button>'; };
  const grille = vus.length ? '<div class="fg2-grille">' + vus.map(tuile).join('') + '</div>' : '<p class="hdv-aide">' + (cles.length ? 'Aucune pièce avec ces filtres.' : 'Aucune pièce d\'équipement pour l\'instant : les monstres des vagues en lâchent.') + '</p>';
  ouvrirModale('forge', entete('L\'atelier de forgemagie') + barreForge('forge') + fg2Stock(cx) +
    '<p class="hdv-aide fg2-aide"><b>Rune de forgemagie</b> : +20 % de jet sur une caractéristique au choix. <b>Rune parfaite</b> : tout au jet maximum.' + (cx ? ' <b>Cristal runique</b> : au-delà du maximum, sur une pièce à 100 % (forge runique).' : '') + ' Les runes se gagnent dans l\'Arène.</p>' +
    filtres + grille + (vus.length ? '<p class="hdv-aide fg2-legende">Point vert : tu la portes. Touche une pièce pour la forger.</p>' : '') + (sel ? ficheForge(sel, eq.includes(sel), cx) : ''));
}
function ficheForge(k, porte, cx) {
  const o = obj(k), b0 = objBrut(k), B = OBJETS[baseObjet(k)], q = qualiteJet(k), maxi = q >= 0.999, nr = runes(), R = RUNES.forge, C = cx ? cristauxDe(k) : { p: 0, n: 0 }; if (!o || !b0 || !B) return '';
  const L = Object.entries(B.stats).map(([c, v]) => { const [a, b] = fourchette(v, B.id, c), cur = b0.stats[c] != null ? b0.stats[c] : v, apres = Math.min(b, cur + gainRune(R, a, b)), p = (x) => (b > a ? Math.round(100 * (x - a) / (b - a)) : 100), X = CARACS[c] || [c, '', ''];
    return '<div class="fg2-c"><span>' + (X[2] || '') + ' ' + X[0] + '</span><div class="fg2-cb"><i style="width:' + p(cur) + '%"></i>' + (maxi ? '' : '<u style="left:' + p(cur) + '%;width:' + Math.max(0, p(apres) - p(cur)) + '%"></u>') + '</div><span><b>' + fmt(o.stats[c]) + '</b><small>' + (cur >= b ? 'max' : p(cur) + ' %') + '</small></span></div>'; }).join('');
  const bouton = (att, ok, img, t, sous, cl) => '<button class="btn ' + (ok ? (cl || 'kamas') : 'discret') + '" ' + att + (ok ? '' : ' disabled') + '>' + fg2Img(img) + '<span>' + t + '</span><small>' + sous + '</small></button>';
  let cristal = ''; if (cx) { const stock = nr.cristal || 0, fini = C.p >= CRISTAL.plafond, G = gainsCristal(k);
    cristal = '<button class="btn ' + (maxi && !fini && forgeRunique() && stock ? 'kamas' : 'discret') + '" data-cristal="' + k + '"' + (maxi && !fini ? '' : ' disabled') + '>' + fg2Img('rune-cristal') + '<span>Cristal</span><small>' +
      (fini ? (100 + C.p) + ' %, le maximum' : !maxi ? 'à 100 % de jet' : !forgeRunique() ? '🔒 forge niv. 2' : !stock ? 'aucun en réserve' : '+' + G.min + (G.max > G.min ? ' à ' + G.max : '') + ' %') + '</small></button>'; }
  return '<div class="fg2-fiche ' + fg2Rar(o) + '"><div class="fg2-haut">' + icoObjet(k) + '<div><b class="fg2-nom ' + fg2Rar(o) + '">' + fg2Nom(o) + '</b>' + (porte ? ' <span class="puce bonne">portée</span>' : '') +
    '<div class="fg2-sous">niveau ' + o.niv + ' · ' + fg2Emp(o.emp) + ' · jet ' + nomJet(q) + (C.p ? ' · <span class="fg2-cx">+' + C.p + ' % de cristaux</span>' : '') + '</div>' +
    '<div class="forge-jet fg2-jet j-' + fg2Couleur(q) + '"><div class="barre"><i style="width:' + Math.round(q * 100) + '%"></i></div><small>' + Math.round(q * 100) + ' %</small></div></div></div>' + L +
    (maxi ? '<p class="hdv-aide fg2-max">✓ Jet maximum : les runes n\'y font plus rien.' + (cx ? ' Un cristal la fait passer au-delà.' : '') + '</p>' : '<p class="hdv-aide fg2-max">En vert : ce qu\'une rune de forgemagie ajouterait.</p>') +
    '<div class="fg2-act' + (cx ? '' : ' deux') + '">' + bouton('data-forger="forge|' + k + '"', !maxi && nr.forge > 0, 'rune-forge', 'Rune +20 %', maxi ? '✓ jet max' : nr.forge > 0 ? 'carac. au choix' : 'plus de runes') +
    bouton('data-forger="parfaite|' + k + '"', !maxi && nr.parfaite > 0, 'rune-parfaite', 'Rune parfaite', maxi ? '✓ jet max' : nr.parfaite > 0 ? 'tout au maximum' : 'plus de runes') + cristal + '</div></div>';
}
{ const ouvrirForgeV1 = ouvrirForge; ouvrirForge = function () {
    if (!FORGE_REFONTE() || !niv('forge')) return ouvrirForgeV1.apply(this, arguments);
    if (typeof CX_RETOUR !== 'undefined' && CX_RETOUR.perso && (modaleOuverte === 'forge-confirme' || modaleOuverte === 'perso')) return ouvrirForgeV1.apply(this, arguments); /* (un cristal pose depuis la fiche du perso : retour a la fiche, 29zn) */
    if (typeof CX_RETOUR !== 'undefined') CX_RETOUR.perso = false; return forgeGrille(); }; }
/* ---------- LE CONCASSEUR ---------- */
{ const ouvrirConcasseurV1 = ouvrirConcasseur; ouvrirConcasseur = function () { if (!FORGE_REFONTE()) return ouvrirConcasseurV1.apply(this, arguments); return concasseurListe(); }; }
const fg2Chance = (o) => { const T = tauxConcasse(o) /* (02/12/2026 : divisées par deux sous le niveau 60, 27g) */, s = (x) => (x >= 1 ? 'sûre' : '1 chance sur ' + Math.round(1 / x));
  return (T.forge >= 1 ? '1 rune de forgemagie sûre' : s(T.forge) + ' d\'une rune') + ' · ' + (T.parfaite >= 1 ? '1 parfaite sûre' : s(T.parfaite).replace('1 chance sur', '1 sur') + ' d\'une parfaite'); };
function concasseurListe() {
  const tous = Object.keys(S_.sac || {}).filter(concassable), r = (k) => (objBrut(k).rare ? 'rare' : 'n'), n = (L) => L.reduce((t, k) => t + (S_.sac[k] || 0), 0);
  const pEmp = (k) => FG2.cEmp === 'tout' || objBrut(k).emp === FG2.cEmp, pRar = (k) => FG2.cRar === 'tout' || r(k) === FG2.cRar;
  const emps = fg2Ordre.filter((e) => tous.some((k) => objBrut(k).emp === e)); if (FG2.cEmp !== 'tout' && !emps.includes(FG2.cEmp)) FG2.cEmp = 'tout';
  const tri = FG2.cTri === 'jet' ? (a, b) => qualiteJet(a) - qualiteJet(b) : FG2.cTri === 'nom' ? (a, b) => objBrut(a).nom.localeCompare(objBrut(b).nom, 'fr') : (a, b) => objBrut(b).niv - objBrut(a).niv;
  const vus = tous.filter((k) => pEmp(k) && pRar(k)).sort((a, b) => tri(a, b) || objBrut(b).niv - objBrut(a).niv), normales = vus.filter((k) => !objBrut(k).rare), nN = n(normales);
  const filtres = fg2Puces('Emplacement', [['cEmp', 'tout', 'Tout', n(tous.filter(pRar))]].concat(emps.map((e) => ['cEmp', e, fg2Pluriel(e), n(tous.filter((k) => objBrut(k).emp === e && pRar(k)))]))) +
    fg2Puces('Rareté', [['cRar', 'tout', 'Toutes'], ['cRar', 'n', 'Normales', n(tous.filter((k) => pEmp(k) && r(k) === 'n'))], ['cRar', 'rare', '★ Rares', n(tous.filter((k) => pEmp(k) && r(k) === 'rare')), 'rare']]) +
    fg2Puces('Trier par', [['cTri', 'niveau', 'Niveau'], ['cTri', 'jet', 'Jet'], ['cTri', 'nom', 'Nom']]);
  const ligne = (k) => { const o = objBrut(k), q = qualiteJet(k), nb = S_.sac[k];
    return '<div class="fg2-l">' + icoObjet(k) + '<div><b class="fg2-nom ' + r(k) + '">' + o.nom + '</b>' + (nb > 1 ? ' <span class="fg2-sous">×' + nb + '</span>' : '') + '<div class="fg2-sous">niveau ' + o.niv + ' · ' + fg2Emp(o.emp) + '</div>' +
      '<div class="forge-jet fg2-jet j-' + fg2Couleur(q) + '"><div class="barre"><i style="width:' + Math.round(q * 100) + '%"></i></div><small>' + Math.round(q * 100) + ' %</small></div><div class="fg2-chance">' + fg2Chance(o) + '</div></div>' +
      '<div class="act"><button class="btn ' + (o.rare ? 'kamas' : 'discret') + '" data-concasser="' + k + '">' + (nb > 1 ? 'Concasser les ' + nb : 'Concasser') + '</button></div></div>'; }; /* (concasser() broie tous les exemplaires d'une meme cle, avec confirmation des qu'il y en a plusieurs) */
  ouvrirModale('concasseur', entete('Le concasseur') + barreForge('concasseur') + fg2Stock(false) +
    '<p class="hdv-aide fg2-aide">Toute pièce de ton sac se broie contre des runes, <b>quel que soit son niveau</b> : elle est détruite. <b>Sous le niveau ' + NIV_CONCASSE + '</b>, les chances de rune sont divisées par deux. Les pièces portées et les légendaires ne se concassent pas (les légendaires servent à l\'éveil).</p>' +
    (tous.length ? filtres : '') + (nN > 1 ? '<div class="fg2-ensemble"><span>' + nN + ' pièces normales affichées</span><button class="btn kamas" data-fg2-concasser>Concasser les ' + nN + ' normales</button></div>' : '') +
    (vus.length ? vus.map(ligne).join('') : '<p class="hdv-aide">' + (tous.length ? 'Aucune pièce avec ces filtres.' : 'Aucune pièce à concasser dans ton sac.') + '</p>'));
}
/* les clics : filtres, choix d'une piece, la barre, concasser les normales affichees */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fg2],[data-fg2-sel],[data-ouvrir-forge],[data-fg2-concasser]'); if (!b) return;
  if (b.hasAttribute('data-ouvrir-forge')) { const pc = b.closest('.fp-forge, .fp-detail') && persoSel && typeof compteTest === 'function' && compteTest() ? persoSel : null; if (pc) { FG2.emp = FG2.rar = 'tout'; FG2.ameliorer = false; FG2.sel = pc; } ouvrirForge(); if (pc) setTimeout(() => { const f = modaleOuverte === 'forge' && document.querySelector('#carte .fg2-fiche'); if (f) f.scrollIntoView({ block: 'nearest' }); }, 120); return; } /* (29/12/2026 : « Forger » depuis la fiche d'une piece s'ouvre sur cette piece, son compte) */
  if (b.dataset.fg2Sel) { FG2.sel = b.dataset.fg2Sel; son('poser'); forgeGrille(); const f = document.querySelector('#carte .fg2-fiche'); if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  if (b.hasAttribute('data-fg2-concasser')) { const L = [...document.querySelectorAll('#carte .fg2-l [data-concasser]')].map((x) => x.dataset.concasser).filter((k) => !objBrut(k).rare); if (L.length) concasser(L, false); return; }
  const [c, v] = b.dataset.fg2.split('|'); if (c === 'ameliorer') FG2.ameliorer = !FG2.ameliorer; else FG2[c] = v;
  if (modaleOuverte === 'concasseur') concasseurListe(); else forgeGrille();
});
document.head.insertAdjacentHTML('beforeend', '<style>'
  + '.fg2-barre { gap: 5px; } .fg2-barre button { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 6px 2px 5px; } .fg2-barre button > img, .fg2-barre .ev-sym { width: 22px; height: 22px; font-size: 1.15rem; line-height: 22px; }'
  + ' .fg2-barre button > span:not(.ev-sym) { font-size: .82rem; } .fg2-barre button small { font-size: .6rem; }'
  + ' .fg2-aide { margin: 4px 0 8px; } .fg2-f { display: grid; grid-template-columns: 82px minmax(0, 1fr); gap: 4px; align-items: start; margin-bottom: 5px; } .fg2-f > em { font: 800 .68rem var(--f-texte); font-style: normal; color: #7d828c; padding-top: 3px; }'
  + ' .fg2-f .fp-filtres { margin: 0; } .fg2-f .fp-filtres button[aria-pressed="true"] { background: var(--or); border-color: var(--or); color: #1d1e22; } .fg2-f .fp-filtres button.vide:not([aria-pressed="true"]) { opacity: .45; } .fg2-haut .puce { border-radius: 99px; padding: 1px 7px; font-size: .64rem; font-weight: 800; vertical-align: 2px; } .fg2-haut .puce.bonne { background: #385922; color: #92db80; } .fg2-f .fp-filtres button.rare[aria-pressed="true"] { background: var(--or); color: #1d1e22; } .fg2-f .fp-filtres button.leg[aria-pressed="true"] { background: #9b6cff; border-color: #9b6cff; color: #fff; }'
  + ' .fg2-grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(58px, 1fr)); gap: 6px; margin: 8px 0 4px; }'
  + ' .fg2-t { position: relative; aspect-ratio: 1; padding: 0; border-radius: 12px; border: 2px solid #43464e; background: radial-gradient(circle at 50% 40%, #26272b, #3a3c42); cursor: pointer; display: grid; place-items: center; }'
  + ' .fg2-t img { width: 82%; height: 82%; object-fit: contain; pointer-events: none; } .fg2-t.rare { border-color: var(--or); } .fg2-t.leg { border-color: #9b6cff; box-shadow: 0 0 0 1px #9b6cff66; } .fg2-t.sel { outline: 3px solid #6fb6ff; outline-offset: 1px; }'
  + ' .fg2-porte { position: absolute; top: 3px; right: 3px; width: 10px; height: 10px; border-radius: 50%; background: #5aa02c; border: 2px solid #1e1f22; } .fg2-nb { position: absolute; top: 1px; left: 4px; font: 900 .62rem var(--f-texte); color: #e8eaed; }'
  + ' .fg2-pj { position: absolute; bottom: 2px; right: 3px; font: 900 .6rem var(--f-texte); padding: 0 4px; border-radius: 99px; background: #1e1f22; }'
  + ' .j-faible { --jc: #e97a72; } .j-moyen { --jc: #f0a54a; } .j-bon { --jc: #d8d64a; } .j-excellent { --jc: #7fcf5a; } .j-max { --jc: #92db80; } .fg2-pj { color: var(--jc); }'
  + ' .fg2-jet .barre i { background: var(--jc) !important; } .fg2-jet small { color: var(--jc); font-weight: 900; }'
  + ' .fg2-legende { font-size: .66rem; margin: 2px 0 8px; } .fg2-fiche { background: #26272b; border: 2px solid #43464e; border-radius: 14px; padding: 10px; scroll-margin: 12px; } .fg2-fiche.rare { border-color: #8a6414; } .fg2-fiche.leg { border-color: #6a45c2; }'
  + ' .fg2-haut { display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 10px; align-items: center; margin-bottom: 4px; } .fg2-haut .pic.img { width: 54px; height: 54px; border-radius: 14px; background: radial-gradient(circle at 50% 40%, #1e1f22, #3a3c42); display: grid; place-items: center; border: 2px solid var(--bord); } .fg2-haut .pic.img img { width: 50px; height: 50px; object-fit: contain; }'
  + ' .fg2-nom { font: 900 .92rem var(--f-texte); } .fg2-nom.rare { color: #f2c25a; } .fg2-nom.leg { color: #c9a5ff; } .fg2-sous { font: 700 .7rem var(--f-texte); color: #8b9099; } .fg2-cx { color: #c9a5ff; }'
  + ' .fg2-c { display: grid; grid-template-columns: 108px minmax(0, 1fr) 74px; gap: 8px; align-items: center; font: 800 .74rem var(--f-texte); margin-top: 6px; } .fg2-c > span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }'
  + ' .fg2-cb { position: relative; height: 9px; border-radius: 99px; background: #3a3c42; overflow: hidden; } .fg2-cb i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--or); } .fg2-cb u { position: absolute; top: 0; bottom: 0; background: #5aa02c; }'
  + ' .fg2-c > span:last-child { text-align: right; } .fg2-c > span:last-child small { display: block; font-size: .6rem; color: #8b9099; } .fg2-max { font-size: .68rem; margin: 6px 0 0; }'
  + ' .fg2-act { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 9px; } .fg2-act.deux { grid-template-columns: repeat(2, 1fr); }'
  + ' .fg2-act .btn { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 6px 4px; min-width: 0; } .fg2-act .btn img { width: 24px; height: 24px; } .fg2-act .btn span { font-size: .8rem; } .fg2-act .btn small { font-size: .6rem; font-weight: 700; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }'
  + ' .fg2-ensemble { display: flex; justify-content: space-between; align-items: center; gap: 8px; background: #2b2d31; border-radius: 12px; padding: 7px 9px; margin: 8px 0 4px; font: 800 .76rem var(--f-texte); }'
  + ' .fg2-l { display: grid; grid-template-columns: 50px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 7px 0; border-top: 2px solid #2f3136; } .fg2-l .pic.img { width: 50px; height: 50px; border-radius: 14px; background: radial-gradient(circle at 50% 40%, #26272b, #3a3c42); display: grid; place-items: center; border: 2px solid var(--bord); } .fg2-l .pic.img img { width: 46px; height: 46px; object-fit: contain; }'
  + ' .fg2-l .forge-jet { margin-top: 3px; } .fg2-chance { font: 700 .66rem var(--f-texte); color: #a9adb5; margin-top: 2px; }'
  + ' @media (max-width: 520px) { .fg2-barre button small { display: none; } .fg2-f { grid-template-columns: 1fr; } .fg2-c { grid-template-columns: 86px minmax(0, 1fr) 62px; } }'
  + '</style>');
