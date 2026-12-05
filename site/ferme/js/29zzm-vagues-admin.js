'use strict';
/* L'ONGLET VAGUES DU BESTIAIRE ADMIN (05/12/2026, « dans le mode admin, tu peux me mettre les vagues et me permettre d'ajouter ou de retirer des monstres a une
   vague ? », Mathieu).
   - Une retouche est un ecart par monstre : { "35": { bouftou: 2, tofu: -1 } }, deux Bouftous de plus et un Tofu de moins a la vague 35. Il compte apres la
     horde : ce sont des monstres en plus ou en moins a l'ecran.
   - Rangees avec les reglages des monstres (ferme_reglages, DAMOCLES/sql/097), sous la cle « _vagues » : l'essai (le mode test) par-dessus le publie (tous les
     joueurs), vague par vague. Une vague vide dans l'essai la remet d'origine a la publication.
   - Le jeu l'applique a la composition (retoucheVague, compoVague, 20-monstres.js) : la vague jouee, sa fenetre et le bestiaire la voient. Le boss et les
     demi-boss ne se retirent pas ; un monstre unique reste seul ; un monstre ajoute prend la force de la vague ou il arrive (sa vie et ses coups a cette vague).
     Les temps suivants d'une vague (la horde de la 70) ne changent pas. */
const RV_CLE = '_vagues', RV_MAX = 60;
const rvDe = (o) => (o && o[RV_CLE] && typeof o[RV_CLE] === 'object') ? o[RV_CLE] : {};
const rvJeu = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST) ? Object.assign({}, rvDe(RM.publie), rvDe(RM.essai)) : rvDe(RM.publie);
const rvVide = (D) => !D || !Object.keys(D).some((t) => Math.round(+D[t] || 0) && MONSTRES[t] && !MONSTRES[t].boss);
function rvAppliquer(L, D) {
  if (rvVide(D)) return L; const F = L.map((x) => x.slice());
  Object.keys(D).forEach((t) => { const d = Math.round(+D[t] || 0), M = MONSTRES[t]; if (!M || !d || M.boss) return; const g = F.find((y) => y[0] === t);
    if (g) g[1] = Math.max(0, Math.min(RV_MAX, g[1] + d)); else if (d > 0) F.push([t, Math.min(RV_MAX, d)]); });
  return F.filter((y) => y[1] > 0).map((y) => (MONSTRES[y[0]].unique ? [y[0], Math.min(1, y[1])] : y));
}
retoucheVague = function (n, L) { try { return rvAppliquer(L, rvJeu()[n]); } catch (e) { return L; } };

/* ---------- ce que l'onglet montre ---------- */
const rvEtat = (n) => (n in rvDe(RM.essai)) ? 'essai' : !rvVide(rvDe(RM.publie)[n]) ? 'publie' : '';
const rvEnPlace = (n) => rvDe(RM.essai)[n] || rvDe(RM.publie)[n] || {}; /* (la retouche de la vague comme elle est enregistree : l'essai, sinon le publie) */
const rvPropre = (D) => { const R = {}; Object.keys(D || {}).forEach((t) => { const d = Math.round(+D[t] || 0); if (d && MONSTRES[t] && !MONSTRES[t].boss) R[t] = d; }); return R; }; /* (le boss ne se retire pas : son ecart ne compte pas) */
const rvSale = () => JSON.stringify(rvPropre(RM.vb)) !== JSON.stringify(rvPropre(rvEnPlace(RM.vn)));
const rvBase = (n) => { try { return compoVagueJeu(n); } catch (e) { return []; } };
const rvAjoutable = (t) => { const d = MONSTRES[t]; return !!d && !d.boss && !d.vole && !d.fabrique && !d.totem && !RM_HORS.has(t) && !RM_VSA.has(t); };
function rvForce(L, n) { /* le nombre de monstres, leur vie totale et leurs coups par seconde a cette vague (le boss compris) */
  let nb = 0, vie = 0, dps = 0; L.forEach(([t, k]) => { let c = null; try { c = chiffresMonstre(t, n); } catch (e) { c = null; } nb += k; if (c) { vie += k * c.pv; dps += k * c.coup / Math.max(0.2, MONSTRES[t].cadence || 1); } });
  return { nb, vie: Math.round(vie), dps: Math.round(dps) };
}
const rvIcone = (t) => 'assets/icones/' + MONSTRES[t].icone + '.png?v=' + VERSION_MODELES;
function rvListe() { /* a gauche : les vagues par palier */
  return PALIERS_TOUS.map((P, k) => { const a = k * VAGUES_PALIER + 1, b = (k + 1) * VAGUES_PALIER, B = [];
    for (let n = a; n <= b; n++) { const e = rvEtat(n); B.push('<button class="bv-n' + (n === b ? ' boss' : '') + (n === RM.vn ? ' choisie' : '') + '" data-bv-vague="' + n + '"' + (n === b && MONSTRES[P.boss] ? ' data-info="' + MONSTRES[P.boss].nom + '"' : '') + '>' + n + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'); }
    return '<h3 class="bx-titre">' + P.nom.replace(/^./, (c) => c.toUpperCase()) + '<small>vagues ' + a + ' à ' + b + '</small></h3><div class="bv-grille">' + B.join('') + '</div>'; }).join('');
}
function rvLigne(t, k0, k) {
  const d = MONSTRES[t], chg = k !== k0, plein = d.boss || (d.unique && k >= 1) || k >= RV_MAX;
  const qui = (d.distance ? 'à distance' : 'au contact') + (d.boss ? (d.demi ? ' · demi-boss : il reste' : ' · le boss : il reste') : '') + (d.unique ? ' · un seul par vague' : '');
  return '<div class="bv-ligne' + (chg ? ' change' : '') + (d.boss ? ' boss' : '') + '"><img src="' + rvIcone(t) + '" alt=""><span class="ba-nom">' + d.nom + '<small>' + qui + '</small></span>' +
    (d.boss ? '<span class="bv-pm"><b class="bv-fixe">' + k + '</b></span>' : '<span class="bv-pm"><button type="button" data-bv-moins="' + t + '"' + (k <= 0 ? ' disabled' : '') + ' aria-label="Un de moins">−</button><input inputmode="numeric" data-bv-nb="' + t + '" value="' + k + '"><button type="button" data-bv-plus="' + t + '"' + (plein ? ' disabled' : '') + ' aria-label="Un de plus">+</button></span>') +
    '<span class="ba-orig">' + (chg ? (k0 ? 'd’origine ' + k0 : 'ajouté') + ' <button type="button" class="ba-reset" data-bv-reset="' + t + '" aria-label="Remettre">↺</button>' : '') + '</span></div>';
}
function rvAjout(n, dans) { /* les monstres a ajouter : ceux du palier de la vague, puis les autres paliers */
  const P = palierDe(n), G = rmTypes().filter((x) => x.base != null).map((x, k) => ({ k, nom: x.nom, types: x.types.filter((t) => rvAjoutable(t) && !dans.has(t)) })).filter((x) => x.types.length);
  const case_ = (t) => '<button type="button" class="bx-case" data-bv-plus="' + t + '" data-info="' + MONSTRES[t].nom + (MONSTRES[t].distance ? ' (à distance)' : '') + '"><img src="' + rvIcone(t) + '" alt=""></button>';
  const ici = G.find((x) => x.k === P), autres = G.filter((x) => x.k !== P);
  return '<div class="ba-bloc bv-ajout"><h4>Ajouter un monstre<small>un clic = un de plus</small></h4>' +
    (ici ? '<p class="bv-sous">De ce palier</p><div class="bx-grille">' + ici.types.map(case_).join('') + '</div>' : '<p class="bv-sous">Tous les monstres de ce palier sont déjà dans la vague : + sur leur ligne.</p>') +
    (autres.length ? '<details class="bv-autres"><summary>Des autres paliers</summary>' + autres.map((x) => '<p class="bv-sous">' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '</p><div class="bx-grille">' + x.types.map(case_).join('') + '</div>').join('') + '</details>' : '') + '</div>';
}
function rvFiche(n, L0, L) { /* a droite : la force de la vague, et ses voisines */
  const H = PALIERS_TOUS.length * VAGUES_PALIER, f0 = rvForce(L0, n), f = rvForce(L, n), pc = (a, b) => (b && a !== b ? ' <span class="ba-pct">' + (a > b ? '+' : '') + Math.round((a / b - 1) * 100) + ' %</span>' : '');
  const voisine = (m) => (m >= 1 && m <= H ? rvForce(rvAppliquer(rvBase(m), rvEnPlace(m)), m) : null), av = voisine(n - 1), ap = voisine(n + 1);
  const col = (x) => (x ? fmt(x) : '-');
  const ligne = (nom, k) => '<tr><th>' + nom + '</th><td>' + col(av && av[k]) + '</td><td>' + col(f0[k]) + '</td><td><b>' + col(f[k]) + '</b>' + pc(f[k], f0[k]) + '</td><td>' + col(ap && ap[k]) + '</td></tr>';
  const ph = (PHASES_BOSS[n] || []).length;
  return '<p class="ba-fiche-titre"><b>La force de la vague</b> · comparée à ses voisines, telles qu’elles sont enregistrées</p>' +
    '<table class="bv-force"><thead><tr><th></th><th>Vague ' + (n - 1 >= 1 ? n - 1 : '-') + '</th><th>Vague ' + n + '<small>d’origine</small></th><th>Vague ' + n + '<small>retouchée</small></th><th>Vague ' + (n + 1 <= H ? n + 1 : '-') + '</th></tr></thead><tbody>' +
    ligne('Monstres', 'nb') + ligne('Vie totale', 'vie') + ligne('Coups par seconde', 'dps') + '</tbody></table>' +
    (ph ? '<p class="ba-legende">Cette vague a aussi ' + ph + ' temps après la horde : ils ne sont pas comptés ici et ne changent pas.</p>' : '') +
    '<div class="ba-regles bv-aide"><b>Comment ça marche</b><ul><li>Les nombres sont ceux de l’écran, horde comprise.</li><li>Un monstre ajouté a la vie et les coups de cette vague, même s’il vient d’un autre palier.</li>' +
    '<li>Le boss et les demi-boss ne se retirent pas ; un monstre « un seul par vague » reste seul.</li><li>« Essayer » l’envoie dans ton mode test ; « Publier pour tous » (en haut) l’envoie à tous les joueurs, à leur prochaine vague.</li></ul></div>';
}
function rvRendre() {
  const H = PALIERS_TOUS.length * VAGUES_PALIER; if (!(RM.vn >= 1 && RM.vn <= H)) RM.vn = Math.max(1, Math.min((S_.vague && S_.vague.num) || 1, H)); const n = RM.vn, P = PALIERS_TOUS[palierDe(n)];
  if (!RM.vb || RM.vbDe !== n) { RM.vb = rvPropre(rvEnPlace(n)); RM.vbDe = n; }
  const L0 = rvBase(n), L = rvAppliquer(L0, RM.vb), k0 = new Map(L0), k1 = new Map(L), types = L0.map(([t]) => t).concat(L.map(([t]) => t).filter((t) => !k0.has(t)));
  types.sort((a, b) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b].boss ? 1 : 0));
  const e = rvEtat(n), sale = rvSale(), statut = e === 'essai' ? '<span class="ba-tag essai">en essai</span>' : e === 'publie' ? '<span class="ba-tag publie">retouchée, publiée</span>' : '<span class="ba-tag">d’origine</span>';
  const tot0 = L0.reduce((s, [, k]) => s + k, 0), tot = L.reduce((s, [, k]) => s + k, 0), ic = MONSTRES[(L.slice().sort((a, b) => b[1] - a[1])[0] || [P.boss])[0]] || MONSTRES[P.boss];
  const edit = '<div class="ba-tete"><img src="assets/icones/' + ic.icone + '.png?v=' + VERSION_MODELES + '" alt=""><div><b>Vague ' + n + '</b> ' + statut + '<small>' + P.nom.replace(/^./, (c) => c.toUpperCase()) + ' · niveau ' + niveauRequis(n) + ' · <b>' + tot + '</b> monstre' + (tot > 1 ? 's' : '') + (tot !== tot0 ? ' (d’origine ' + tot0 + ')' : '') + '</small></div></div>' +
    '<div class="ba-bloc bv-compo"><h4>Ses monstres<small>− et + : un de moins, un de plus</small></h4>' + types.map((t) => rvLigne(t, k0.get(t) || 0, k1.get(t) || 0)).join('') + '</div>' + rvAjout(n, new Set(types)) +
    '<div class="ba-actions"><button class="btn" data-bv-origine' + (rvVide(RM.vb) ? ' disabled' : '') + '>Vague d’origine</button><button class="btn kamas" data-bv-essayer' + (sale ? '' : ' disabled') + '>Essayer dans mon mode test</button><button class="btn" data-bv-lancer>Lancer la vague ' + n + ' en mode test</button></div>' +
    (sale ? '<p class="ba-note">Pas encore enregistré : « Essayer » l’envoie dans ton mode test.</p>' : e === 'essai' ? '<p class="ba-note">Dans ton mode test. Lance-la pour la voir, puis « Publier pour tous » en haut.</p>' : '');
  const html = '<h2>Bestiaire admin<span class="bx-compte">les vagues 1 à ' + H + ' : ajoute ou retire des monstres</span><button data-fermer aria-label="Fermer">✕</button></h2>' + rmBarre() + rmVuesHtml() +
    '<div class="ba-corps"><div class="ba-liste">' + rvListe() + '</div><div class="ba-edit">' + edit + '</div><div class="ba-fiche">' + rvFiche(n, L0, L) + '</div></div>';
  const defile = {}; if (modaleOuverte === 'bestiaire-admin') (RM.vuDe === 'v' + n ? ['.ba-liste', '.ba-edit', '.ba-fiche'] : ['.ba-liste']).forEach((k) => { const x = document.querySelector('#modale ' + k); if (x) defile[k] = x.scrollTop; }); RM.vuDe = 'v' + n;
  const ouv = !!document.querySelector('#modale .bv-autres[open]');
  ouvrirModale('bestiaire-admin', html); Object.keys(defile).forEach((k) => { const x = document.querySelector('#modale ' + k); if (x) x.scrollTop = defile[k]; });
  if (ouv) { const d = document.querySelector('#modale .bv-autres'); if (d) d.open = true; }
}

/* ---------- les clics ---------- */
function rvChanger(t, k) { /* la vague a k monstres de ce type : l'ecart a l'origine va dans le brouillon */
  const d = MONSTRES[t]; if (!d || d.boss) return; k = Math.max(0, Math.min(d.unique ? 1 : RV_MAX, Math.round(k))); const k0 = new Map(rvBase(RM.vn)).get(t) || 0;
  if (k === k0) delete RM.vb[t]; else RM.vb[t] = k - k0; rvRendre();
}
const rvNb = (t) => new Map(rvAppliquer(rvBase(RM.vn), RM.vb)).get(t) || 0;
async function rvEssayer() {
  const E = Object.assign({}, RM.essai), V = Object.assign({}, rvDe(RM.essai)), D = rvPropre(RM.vb), n = RM.vn;
  if (Object.keys(D).length || !rvVide(rvDe(RM.publie)[n])) V[n] = D; else delete V[n]; /* (revenue a l'origine : vide dans l'essai seulement si le publie la retouche) */
  if (Object.keys(V).length) E[RV_CLE] = V; else delete E[RV_CLE];
  const ok = await rmEcrire('monstres_essai', E, 'essai : vague ' + n); if (ok) { RM.vb = null; toast('La vague ' + n + ' est dans ton mode test.', 'or'); } return ok;
}
document.addEventListener('click', async (e) => {
  if (modaleOuverte !== 'bestiaire-admin') return;
  const b = e.target.closest && e.target.closest('[data-ba-vue],[data-bv-vague],[data-bv-plus],[data-bv-moins],[data-bv-reset],[data-bv-origine],[data-bv-essayer],[data-bv-lancer]'); if (!b || b.disabled) return; e.preventDefault();
  if (b.dataset.baVue) { RM.vue = b.dataset.baVue === 'vagues' ? 'vagues' : 'monstres'; rmRendre(); return; }
  if (b.dataset.bvVague) { RM.vn = +b.dataset.bvVague; rvRendre(); return; }
  if (b.dataset.bvPlus) { rvChanger(b.dataset.bvPlus, rvNb(b.dataset.bvPlus) + 1); return; }
  if (b.dataset.bvMoins) { rvChanger(b.dataset.bvMoins, rvNb(b.dataset.bvMoins) - 1); return; }
  if (b.dataset.bvReset) { delete RM.vb[b.dataset.bvReset]; rvRendre(); return; }
  if (b.hasAttribute('data-bv-origine')) { RM.vb = {}; rvRendre(); return; }
  if (b.hasAttribute('data-bv-essayer')) { b.disabled = true; await rvEssayer(); rvRendre(); return; }
  if (b.hasAttribute('data-bv-lancer')) { const n = RM.vn;
    if (rvSale() && !(await rvEssayer())) { rvRendre(); return; }
    if (typeof combat !== 'undefined' && combat && !MODE_TEST) { toast('Finis d’abord ton combat.', 'alerte'); return; }
    if (!MODE_TEST) { if (!confirm('Entrer en mode test pour lancer la vague ' + n + ' ?\n\nRien n’est enregistré en mode test ; « Quitter le mode test » recharge la page et te rend ta partie.')) return; entrerModeTest(); }
    if (!MODE_TEST) return; ETAT_TEST.n = n; ETAT_TEST.dernier = 'vague'; relancerTest('vague'); }
});
document.addEventListener('change', (e) => { const i = e.target.closest && e.target.closest('#modale [data-bv-nb]'); if (!i || modaleOuverte !== 'bestiaire-admin') return; const x = rmLireNombre(i.value); if (x == null) { rvRendre(); return; } rvChanger(i.dataset.bvNb, x); });
