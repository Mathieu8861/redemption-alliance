'use strict';
/* L'ONGLET VAGUES DU BESTIAIRE ADMIN (05/12/2026, « dans le mode admin, tu peux me mettre les vagues et me permettre d'ajouter ou de retirer des monstres a une
   vague ? », Mathieu).
   - Une retouche est un ecart par monstre : { "35": { bouftou: 2, tofu: -1 } }, deux Bouftous de plus et un Tofu de moins a la vague 35. Il compte apres la
     horde : ce sont des monstres en plus ou en moins a l'ecran.
   - Rangees avec les reglages des monstres (ferme_reglages, DAMOCLES/sql/097), sous la cle « _vagues » : l'essai (le mode test) par-dessus le publie (tous les
     joueurs), vague par vague. Une vague vide dans l'essai la remet d'origine a la publication.
   - Le jeu l'applique a la composition (retoucheVague, compoVague, 20-monstres.js) : la vague jouee, sa fenetre et le bestiaire la voient. Le boss et les
     demi-boss ne se retirent pas ; un monstre unique ne depasse pas son nombre d'origine (1, ou les Axolutins d'un combat) ; un monstre ajoute prend la force
     de la vague ou il arrive (sa vie et ses coups a cette vague). Les temps suivants d'une vague (la horde de la 70) ne changent pas.
   - LES COMBATS DU PALIER 11 (« pour le palier 11 t'as oublie de me mettre les combats, je fais comment pour modifier la 109.1 ? », Mathieu) : les vagues 101 a
     110 se jouent en 5 combats (29zi-vagues-combats.js) ; chacun a sa retouche, sous son numero (« 109.1 »), posee sur compoCM.
   - « ENREGISTRER POUR TOUS » (« mets-moi un bouton pour enregistrer direct aussi, sans passer par le test », Mathieu) : la retouche part tout de suite chez
     tous les joueurs, sans l'essai ; dans l'onglet Monstres aussi (29zzl). */
const RV_CLE = '_vagues', RV_MAX = 60;
const rvDe = (o) => (o && o[RV_CLE] && typeof o[RV_CLE] === 'object') ? o[RV_CLE] : {};
const rvJeu = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST) ? Object.assign({}, rvDe(RM.publie), rvDe(RM.essai)) : rvDe(RM.publie);
const rvVide = (D) => !D || (!(+D._renfort > 0) && !(+D._renforcement > 0) && !Object.keys(D).some((t) => Math.round(+D[t] || 0) && MONSTRES[t] && !MONSTRES[t].boss)); /* (_renfort : le renfort de la vague regle, 11/12/2026) */
/* LE RENFORT DE LA VAGUE REGLABLE (11/12/2026, « je vois ou pour modifier le % ? », Mathieu) : range avec la retouche de la vague, sous « _renfort » (essai par-dessus
   le publie dans le mode test, comme les monstres) ; renfort (20-monstres.js) le prend avant celui du jeu. RV_RF : le temps de dessiner l'onglet, le renfort du brouillon
   pour la vague vue (v > 0), ou celui du jeu sans reglage (v = -1, la colonne « d'origine ») */
let RV_RF = null;
/* (13/12/2026, la fiche fixee sur la 1re vague du palier, 20-monstres.js) : le renforcement se range sous « _renforcement » ; un ancien « _renfort » (regle
   quand la fiche montait encore a chaque vague) est converti par rapportBase, la vague reste la meme */
const rvRfConverti = (D, n) => { const r = D ? +D._renforcement : 0; if (r > 0) return r; const o = D ? +D._renfort : 0; return o > 0 ? o * (typeof rapportBase === 'function' ? rapportBase(n) : 1) : 0; };
function renfortAdmin(n) { if (RV_RF && RV_RF.n === n) return RV_RF.v > 0 ? RV_RF.v : 0; try { const D = rvJeu()[String(n)], v = rvRfConverti(D, n); return v > 0 && v < 10 ? v : 0; } catch (e) { return 0; } }
function rvAppliquer(L, D) {
  if (rvVide(D)) return L; const F = L.map((x) => x.slice());
  Object.keys(D).forEach((t) => { const d = Math.round(+D[t] || 0), M = MONSTRES[t]; if (!M || !d || M.boss) return; const g = F.find((y) => y[0] === t);
    if (g) g[1] = Math.max(0, Math.min(M.unique ? Math.max(1, g[1]) : RV_MAX, g[1] + d)); else if (d > 0) F.push([t, Math.min(M.unique ? 1 : RV_MAX, d)]); }); /* (unique : jamais plus que son nombre d'origine, 1 ou les Axolutins d'un combat) */
  return F.filter((y) => y[1] > 0);
}
retoucheVague = function (n, L) { try { return rvAppliquer(L, rvJeu()[n]); } catch (e) { return L; } };
/* les combats du palier 11 : leur retouche, sous leur numero */
const rvCompoCM0 = typeof compoCM === 'function' ? compoCM : null;
if (rvCompoCM0) compoCM = function (C) { const L = rvCompoCM0.apply(this, arguments); try { return C && C.num ? rvAppliquer(L, rvJeu()[C.num]) : L; } catch (e) { return L; } };
const rvCM = (n) => !!rvCompoCM0 && typeof PLAN_CM !== 'undefined' && !!PLAN_CM[n] && typeof combatCM === 'function';
const rvCle = (n, k) => (rvCM(n) ? n + '.' + ((k || 0) + 1) : String(n));
const rvCombat = (n, k) => { try { return rvCM(n) ? combatCM(n, k || 0) : null; } catch (e) { return null; } };

/* ---------- ce que l'onglet montre ---------- */
const rvEtat = (c) => (c in rvDe(RM.essai)) ? 'essai' : !rvVide(rvDe(RM.publie)[c]) ? 'publie' : '';
const rvPoint = (c) => ((c in rvDe(RM.essai)) || (c === rvCleVue() && RM.vb && rvSale()) ? 'essai' : rmRecent('v:' + c) ? 'publie' : ''); /* (le point : orange en cours, vert 30 min apres la publication, rmPoint, 29zzl) */
const rvPointVague = (n) => { if (!rvCM(n)) return rvPoint(String(n)); const E = PLAN_CM[n].map((x, k) => rvPoint(rvCle(n, k))); return E.includes('essai') ? 'essai' : E.includes('publie') ? 'publie' : ''; };
const rvEtatVague = (n) => { if (!rvCM(n)) return rvEtat(String(n)); const E = PLAN_CM[n].map((x, k) => rvEtat(rvCle(n, k))); return E.includes('essai') ? 'essai' : E.includes('publie') ? 'publie' : ''; };
const rvEnPlace = (c) => rvDe(RM.essai)[c] || rvDe(RM.publie)[c] || {}; /* (la retouche comme elle est enregistree : l'essai, sinon le publie) */
const rvPropre = (D) => { const R = {}; Object.keys(D || {}).forEach((t) => { const d = Math.round(+D[t] || 0); if (d && MONSTRES[t] && !MONSTRES[t].boss) R[t] = d; }); const r = rvRfConverti(D, RM.vn); if (r > 0 && r < 10) R._renforcement = Math.round(r * 100) / 100; return R; }; /* (le boss ne se retire pas : son ecart ne compte pas) */
const rvCleVue = () => rvCle(RM.vn, RM.vk);
const rvSale = () => JSON.stringify(rvPropre(RM.vb)) !== JSON.stringify(rvPropre(rvEnPlace(rvCleVue())));
const rvPasPublie = () => JSON.stringify(rvPropre(RM.vb)) !== JSON.stringify(rvPropre(rvDe(RM.publie)[rvCleVue()])) || rvEtat(rvCleVue()) === 'essai';
const rvBase = (n) => { try { return compoVagueJeu(n); } catch (e) { return []; } };
const rvBaseDe = (n, k) => { if (!rvCM(n)) return rvBase(n); try { return rvCompoCM0(combatCM(n, k || 0)); } catch (e) { return []; } };
const rvAjoutable = (t) => { const d = MONSTRES[t]; return !!d && !d.boss && !d.vole && !d.fabrique && !d.totem && !RM_HORS.has(t) && !RM_VSA.has(t); };
/* (12/12/2026, « les sorts sont pas pris en compte dans les dégâts par seconde ? ca prend en compte que les auto attaque nan ? », Mathieu : oui ; « Oui, sur une ligne à part »)
   LES SORTS PAR SECONDE : lus sur la fiche du bestiaire du monstre a la vague (chaque sort qui a des degats et une recharge : ses degats ÷ sa recharge), rapportes a son
   coup, pour suivre le renfort et les multiplicateurs d'un combat comme ses coups. Un sort sans recharge fixe (declenche par un seuil, une distance...) n'y est pas.
   RV_SORTS : le cache, vide a chaque dessin de l'onglet */
let RV_SORTS = {};
function rvSortsParCoup(t, n) { const c = t + '|' + n; if (c in RV_SORTS) return RV_SORTS[c]; let r = 0; const v0 = S_.vague.num;
  try { S_.vague.num = n; const h = ficheMonstre(t), coup = chiffresMonstre(t, n).coup; let s = 0;
    h.split('<div class="bx-capa">').slice(1).forEach((b) => { const p = (b.match(/<div class="puces">([\s\S]*?)<\/div>/) || [])[1] || '', dg = p.match(/>([\d\s]+) dégâts</), rc = p.match(/toutes les ([\d,.]+) s/);
      if (dg && rc) { const x = +dg[1].replace(/\D/g, ''), y = parseFloat(rc[1].replace(',', '.')); if (x > 0 && y > 0) s += x / y; } });
    r = coup > 0 ? s / coup : 0; } catch (e) { r = 0; } finally { S_.vague.num = v0; }
  RV_SORTS[c] = r; return r; }
function rvForce(L, n, C) { /* le nombre de monstres, leur vie totale, leurs coups et leurs sorts par seconde (le boss compris ; un combat du palier 11 avec ses multiplicateurs) */
  let nb = 0, vie = 0, dps = 0, sorts = 0, poison = 0; const pvRef = (() => { try { return forceRefIle(niveauRequis(n)).pv; } catch (e) { return 0; } })(); L.forEach(([t, k]) => { const dP = MONSTRES[t] && MONSTRES[t].poison; if (Array.isArray(dP) && pvRef) poison += k * dP[0] * pvRef * Math.min(1, dP[1] / Math.max(0.2, MONSTRES[t].cadence || 1)); /* (21/12/2026 : son poison, un par monstre, en part de la vie d'un perso moyen du niveau de la vague) */ let c = null; try { c = C && typeof chiffresCM === 'function' ? chiffresCM(C, t) : chiffresMonstre(t, n); } catch (e) { c = null; } nb += k; if (c) { vie += k * c.pv; dps += k * c.coup / Math.max(0.2, MONSTRES[t].cadence || 1); sorts += k * c.coup * rvSortsParCoup(t, n); } });
  return { nb, vie: Math.round(vie), dps: Math.round(dps), sorts: Math.round(sorts), poison: Math.round(poison), tot: Math.round(dps + sorts + poison) };
}
const rvForceDe = (n, k) => rvForce(rvAppliquer(rvBaseDe(n, k), rvEnPlace(rvCle(n, k))), n, rvCombat(n, k));
const rvIcone = (t) => 'assets/icones/' + MONSTRES[t].icone + '.png?v=' + VERSION_MODELES;
function rvListe() { /* a gauche : les vagues par palier */
  return PALIERS_TOUS.map((P, k) => { const a = k * VAGUES_PALIER + 1, b = (k + 1) * VAGUES_PALIER, B = [];
    for (let n = a; n <= b; n++) { const e = rvPointVague(n); B.push('<button class="bv-n' + (n === b ? ' boss' : '') + (n === RM.vn ? ' choisie' : '') + '" data-bv-vague="' + n + '"' + (n === b && MONSTRES[P.boss] ? ' data-info="' + MONSTRES[P.boss].nom + '"' : '') + '>' + n + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'); }
    return '<h3 class="bx-titre">' + P.nom.replace(/^./, (c) => c.toUpperCase()) + '<small>vagues ' + a + ' à ' + b + (PLAN_CM && PLAN_CM[a] ? ', en 5 combats' : '') + '</small></h3><div class="bv-grille">' + B.join('') + '</div>'; }).join('');
}
function rvCombats(n) { /* les 5 combats d'une vague du palier 11 */
  if (!rvCM(n)) return '';
  return '<div class="bv-combats">' + PLAN_CM[n].map((x, k) => { const C = rvCombat(n, k), e = rvPoint(rvCle(n, k));
    return '<button type="button" class="bv-cb' + (k === RM.vk ? ' on' : '') + (C && C.boss ? ' boss' : '') + '" data-bv-combat="' + k + '">' + n + '.' + (k + 1) + '<small>' + (C ? C.nom : '') + '</small>' + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'; }).join('') + '</div>';
}
function rvLigne(t, k0, k, n, C) {
  const d = MONSTRES[t], chg = k !== k0, plein = d.boss || (d.unique && k >= Math.max(1, k0)) || k >= RV_MAX;
  let ch = null; try { ch = C && typeof chiffresCM === 'function' ? chiffresCM(C, t) : chiffresMonstre(t, n); } catch (e) { ch = null; } /* (ses vrais chiffres ici : ceux du combat au palier 11, 05/12/2026) */
  const qui = (ch ? fmt(ch.pv) + ' PV · ' + fmt(ch.coup) + ' dégâts · ' : '') + (d.distance ? 'à distance' : 'au contact') + (d.boss ? (d.demi ? ' · demi-boss : il reste' : ' · le boss : il reste') : '') + (d.unique ? ' · pas plus qu’à l’origine' : '');
  return '<div class="bv-ligne' + (chg ? ' change' : '') + (d.boss ? ' boss' : '') + '"><img src="' + rvIcone(t) + '" alt="" data-bv-fiche="' + t + '" title="Ouvrir sa fiche"><span class="ba-nom" data-bv-fiche="' + t + '" title="Ouvrir sa fiche">' + d.nom + '<small>' + qui + '</small></span>' +
    (d.boss ? '<span class="bv-pm"><b class="bv-fixe">' + k + '</b></span>' : '<span class="bv-pm"><button type="button" data-bv-moins="' + t + '"' + (k <= 0 ? ' disabled' : '') + ' aria-label="Un de moins">−</button><input inputmode="numeric" data-bv-nb="' + t + '" value="' + k + '"><button type="button" data-bv-plus="' + t + '"' + (plein ? ' disabled' : '') + ' aria-label="Un de plus">+</button></span>') +
    '<span class="ba-orig">' + (chg ? (k0 ? 'd’origine ' + k0 : 'ajouté') + ' <button type="button" class="ba-reset" data-bv-reset="' + t + '" aria-label="Remettre">↺</button>' : '') + '</span></div>';
}
function rvAjout(n, dans) { /* les monstres a ajouter : ceux du palier de la vague, puis les autres paliers */
  const P = palierDe(n), G = rmTypes().filter((x) => x.base != null).map((x, k) => ({ k, nom: x.nom, types: x.types.filter((t) => rvAjoutable(t) && !dans.has(t)) })).filter((x) => x.types.length);
  const case_ = (t) => '<button type="button" class="bx-case" data-bv-plus="' + t + '" data-info="' + MONSTRES[t].nom + (MONSTRES[t].distance ? ' (à distance)' : '') + '"><img src="' + rvIcone(t) + '" alt=""></button>';
  const ici = G.find((x) => x.k === P), autres = G.filter((x) => x.k !== P);
  return '<div class="ba-bloc bv-ajout"><h4>Ajouter un monstre<small>un clic = un de plus</small></h4>' +
    (ici ? '<p class="bv-sous">De ce palier</p><div class="bx-grille">' + ici.types.map(case_).join('') + '</div>' : '<p class="bv-sous">Tous les monstres de ce palier sont déjà là : + sur leur ligne.</p>') +
    (autres.length ? '<details class="bv-autres"><summary>Des autres paliers</summary>' + autres.map((x) => '<p class="bv-sous">' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '</p><div class="bx-grille">' + x.types.map(case_).join('') + '</div>').join('') + '</details>' : '') + '</div>';
}
function rvVoisine(n, k, s) { /* la vague (ou le combat) d'avant (s = -1) ou d'apres (s = 1) */
  const H = PALIERS_TOUS.length * VAGUES_PALIER, nb = (m) => (rvCM(m) ? PLAN_CM[m].length : 1);
  if (rvCM(n) && k + s >= 0 && k + s < nb(n)) return [n, k + s]; const m = n + s; if (m < 1 || m > H) return null; return [m, s < 0 ? nb(m) - 1 : 0];
}
/* (11/12/2026) LE RENFORT DE LA VAGUE, AFFICHE (« dans le mode admin, le pourcentage, il est ou ? tu me mets ce pourcentage la », Mathieu) : le seul multiplicateur qui
   change d'une vague a l'autre dans un palier (renfort, 20-monstres.js) ; il multiplie la vie et les coups de chaque monstre ordinaire de la vague (ni le boss ni les
   demi-boss). Une vague de boss : son escorte a la force de la vague d'avant, fois ESCORTE. En lecture seule */
function renfortTexte(n) { if (!(n >= 1)) return '-'; const f = (x) => '×' + String(Math.round(x * 100) / 100).replace('.', ',');
  if (n % VAGUES_PALIER === 0 && typeof ESCORTE !== 'undefined' && n <= 10 * VAGUES_PALIER) { const r = renfortAdmin(n); return f(r > 0 ? r : escorteJeu(n)) + ' (escorte)'; } return f(renfort(n)); }
/* CE QUE LA VAGUE RAPPORTE (14/12/2026, « qu'on voie aussi l'xp et les kamas apportes, et que ca nous indique par rapport a un niveau de personnage identique au
   niveau de la vague, histoire d'avoir un comparatif, j'ai le sentiment que les vagues xp rien », Mathieu). Les gains de la premiere victoire, comme le bilan les
   donne : gainsVague (XP_VAGUES, KAMAS_VAGUES, NERF_KAMAS compris) puis la baisse de 10 % de l'XP (NERF_XP), avant la Sagesse (+1 % par point) ; un combat du palier 11 :
   sa part de la vague (COMBATS_MARE.part.premiere, 29zi). Le comparatif : l'XP qu'il faut a un perso du niveau de la vague (niveau = numero de la vague) pour monter
   d'un niveau. Ils ne dependent pas des monstres : la retouche ne les change pas */
function rvGains(n, k) { try { const g = gainsVague(n, false), f = rvCombat(n, k) ? ((typeof COMBATS_MARE !== 'undefined' && COMBATS_MARE.part && COMBATS_MARE.part.premiere) || 0.5) : 1;
  return { xp: Math.round(g.xp * f * NERF_XP), kamas: Math.round(g.kamas * f) }; } catch (e) { return null; } }
function rvNiveau(n) { const L = Math.max(1, Math.min(P12_LA ? 120 : 110, n)), S = L > 100 ? SEUILS_P11 : SEUILS; return { L, T: Math.max(1, S[L + 1] - S[L]) }; } /* (le niveau L de la vague, et l'XP pour passer au suivant) */
const rvPct = (x) => { const p = x * 100; return (p >= 10 ? String(Math.round(p)) : String(Math.round(p * 10) / 10).replace('.', ',')) + ' %'; };
function rvLignesGains(n, k, V0, V1) {
  const g = (V) => (V ? rvGains(V[0], V[1]) : null), a = g(V0), x = rvGains(n, k), b = g(V1), c = (G, q) => (G ? fmt(G[q]) : '-');
  const part = (V, G) => { if (!V || !G) return '-'; const N = rvNiveau(V[0]); return rvPct(G.xp / N.T) + '<small>du niveau ' + N.L + '</small>'; };
  const ici = part([n, k], x);
  return '<tr class="bv-gain"><th>XP gagnée<br><small>première victoire, avant la Sagesse</small></th><td>' + c(a, 'xp') + '</td><td>' + c(x, 'xp') + '</td><td><b>' + c(x, 'xp') + '</b></td><td>' + c(b, 'xp') + '</td></tr>' +
    '<tr class="bv-gain"><th>Part d’un niveau<br><small>pour un perso du niveau de la vague</small></th><td>' + part(V0, a) + '</td><td>' + ici + '</td><td><b>' + ici + '</b></td><td>' + part(V1, b) + '</td></tr>' +
    '<tr class="bv-gain"><th>Kamas gagnés<br><small>première victoire</small></th><td>' + c(a, 'kamas') + '</td><td>' + c(x, 'kamas') + '</td><td><b>' + c(x, 'kamas') + '</b></td><td>' + c(b, 'kamas') + '</td></tr>';
}
function rvPhraseGains(n, k) {
  const x = rvGains(n, k); if (!x || !(x.xp > 0)) return ''; const N = rvNiveau(n), nb = N.T / x.xp, ici = rvCombat(n, k) ? 'ce combat' : 'cette vague';
  const sag = (s) => Math.ceil(N.T / Math.max(1, Math.round(x.xp * (1 + s / 100))));
  return '<div class="ba-regles bv-gains"><b>Ce que ' + ici + ' rapporte</b><ul><li>Un perso niveau ' + N.L + ' a besoin de <b>' + fmt(N.T) + ' XP</b> pour passer niveau ' + (N.L + 1) + '.</li>' +
    '<li>' + (ici === 'ce combat' ? 'Ce combat' : 'Cette vague') + ' lui en donne <b>' + fmt(x.xp) + '</b>, soit <b>' + rvPct(x.xp / N.T) + '</b> de son niveau : il lui en faudrait <b>' + (nb < 10 ? String(Math.round(nb * 10) / 10).replace('.', ',') : fmt(Math.ceil(nb))) + '</b> comme ' + (ici === 'ce combat' ? 'lui' : 'elle') + ' pour monter d’un niveau.</li>' +
    '<li>Avec la Sagesse (+1 % d’XP par point) : ' + sag(50) + ' avec 50 de Sagesse, ' + sag(100) + ' avec 100.</li>' +
    (ici === 'ce combat' ? '<li>Un combat déjà gagné rapporte la moitié.</li>' : '') + '<li>L’XP et les kamas ne dépendent pas des monstres : retoucher la vague ne les change pas.</li></ul></div>';
}
/* LES TEMPS DE LA VAGUE ET L'ARRIVEE (21/12/2026, « pourquoi a la vague 100 il me compte pas le demi boss et le boss ? pareil comment on sait a quel moment apparait un
   monstre dans la vague ? », Mathieu) : les temps apres la horde (PHASES_BOSS, ou ceux d'un combat du palier 11), leur force, et quand les monstres arrivent
   (majCombat, 23-fin-combat.js : un premier groupe, puis des renforts ; tous d'un coup jusqu'a la vague 40). Ces temps ne se retouchent pas ici. */
const rvTemps = (n, C) => { try { return !C || C.boss ? (PHASES_BOSS[n] || []).map((p) => ({ nom: p.nom, L: p.L })) : (C.P.tempsCM || []).map((T) => ({ nom: T.nom, L: compoTempsCM(T) })); } catch (e) { return []; } };
const rvLeChef = (t) => { const x = leNom(MONSTRES[t]); return x.charAt(0).toLowerCase() + x.slice(1); };
const rvSomme = (L) => L.reduce((s, [, x]) => s + x, 0);
const rvGroupe = (n, C, L) => { const m = C ? (C.P.horde || HORDE_MARE) : multVague(n); return m > 1 ? Math.ceil(rvSomme(L) / m) : 0; };
function rvArrivee(n, C, L, G, suite) { /* L : les monstres du temps ; G : le premier groupe de la vague (il vaut pour tous ses temps) ; suite : un temps d'apres la horde */
  const nb = rvSomme(L), chef = L.find(([t]) => MONSTRES[t].boss), R = n > 9 * VAGUES_PALIER ? [RENFORT_FORET, RYTHME_FORET] : [HORDE_RENFORT, HORDE_RYTHME], attend = chef && nb > 1 ? BOSS_QUAND_IL_RESTE[n] : null, seuls = attend != null ? nb - chef[1] : nb; let t;
  if (!G || G >= seuls) t = seuls > 1 ? 'les ' + seuls + ' d’un coup' : 'seul';
  else { const f = Math.ceil((seuls - G) / R[0]); t = '<b>' + G + '</b> au départ, puis <b>' + Math.min(R[0], seuls - G) + '</b> toutes les ' + R[1] + ' s' + (f > 1 ? ' (les derniers ' + f * R[1] + ' s après)' : ' (une seule fois)'); }
  if (attend != null) t += ' ; ' + rvLeChef(chef[0]) + ' attend qu’il en reste ' + attend + ' ou moins'; else if (chef && nb > 1 && G && G < nb) t += suite ? '' : ' ; ' + rvLeChef(chef[0]) + ' en dernier';
  return t;
}
function rvBlocTemps(n, C, L) { /* a gauche, sous « Ses monstres » : quand ils arrivent, et les temps d'apres avec leurs monstres */
  const T = rvTemps(n, C), G = rvGroupe(n, C, L);
  const fixe = ([t, k]) => { const d = MONSTRES[t]; let ch = null; try { ch = C && typeof chiffresCM === 'function' ? chiffresCM(C, t) : chiffresMonstre(t, n); } catch (e) { ch = null; }
    return '<div class="bv-ligne fixe' + (d.boss ? ' boss' : '') + '"><img src="' + rvIcone(t) + '" alt="" data-bv-fiche="' + t + '" title="Ouvrir sa fiche"><span class="ba-nom" data-bv-fiche="' + t + '" title="Ouvrir sa fiche">' + d.nom + '<small>' + (ch ? fmt(ch.pv) + ' PV · ' + fmt(ch.coup) + ' dégâts · ' : '') + (d.distance ? 'à distance' : 'au contact') + (d.boss ? (d.demi ? ' · demi-boss' : ' · le boss') : '') + '</small></span><span class="bv-pm"><b class="bv-fixe">' + k + '</b></span><span></span></div>'; };
  return '<div class="ba-bloc bv-temps"><h4>Quand ils arrivent<small>' + (T.length ? 'en ' + (T.length + 1) + ' temps, chacun attend que le précédent soit mort' : 'l’ordre des monstres est tiré au sort') + '</small></h4>' +
    '<p class="bv-arr">' + (T.length ? '<b class="bv-num">1</b><span><b>La horde</b> (les ' + rvSomme(L) + ' ci-dessus)<br>' : '<span>') + rvArrivee(n, C, L, G, false) + '</span></p>' +
    T.map((x, i) => '<p class="bv-arr"><b class="bv-num">' + (i + 2) + '</b><span><b>' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '</b> (' + rvSomme(x.L) + ')<br>' + rvArrivee(n, C, x.L, G, true) + '</span></p>' + x.L.slice().sort((a, b) => (MONSTRES[b[0]].boss ? 1 : 0) - (MONSTRES[a[0]].boss ? 1 : 0)).map(fixe).join('')).join('') +
    (T.length ? '<p class="ba-legende">Ces temps-là ne se modifient pas ici.' + (C ? '' : ' Ton renforcement compte aussi pour la garde, pas pour le boss ni le demi-boss.') + '</p>' : '') + '</div>';
}
function rvTableTemps(n, C, f) { /* a droite, au-dessus de la comparaison : la force de chaque temps, la vague entiere */
  const T = rvTemps(n, C); if (!T.length) return ''; const F = [['La horde', f]].concat(T.map((x) => [x.nom.replace(/^./, (c) => c.toUpperCase()), rvForce(x.L, n, C)])), som = (q) => F.reduce((s, x) => s + x[1][q], 0), fort = F.reduce((a, x) => (x[1].tot > a[1].tot ? x : a));
  return '<p class="ba-fiche-titre"><b>' + (C ? 'Tout le combat' : 'Toute la vague') + ', temps par temps</b></p><table class="bv-force bv-parts"><thead><tr><th></th><th>Monstres</th><th>Vie</th><th>Dégâts par seconde</th></tr></thead><tbody>' +
    F.map(([t, x], i) => '<tr><th>' + (i + 1) + '. ' + t + '</th><td>' + fmt(x.nb) + '</td><td>' + fmt(x.vie) + '</td><td>' + fmt(x.tot) + '</td></tr>').join('') +
    '<tr class="tout"><th>En tout<br><small>les temps ne se battent jamais ensemble</small></th><td><b>' + fmt(som('nb')) + '</b></td><td><b>' + fmt(som('vie')) + '</b></td><td><b>' + fmt(fort[1].tot) + '</b> <small>au plus</small></td></tr></tbody></table>' +
    '<p class="ba-legende">Pour un boss, c’est un minimum : ses sorts sans recharge fixe et les renforts qu’il appelle ne sont pas comptés.</p>';
}
function rvFiche(n, k, L0, L) { /* a droite : la force de la vague (ou du combat), et ses voisines */
  RV_SORTS = {}; const C = rvCombat(n, k), RF = RV_RF; RV_RF = { n, v: -1 }; const f0 = rvForce(L0, n, C); RV_RF = RF; const f = rvForce(L, n, C), pc = (a, b) => (b && a !== b ? ' <span class="ba-pct">' + (a > b ? '+' : '') + Math.round((a / b - 1) * 100) + ' %</span>' : '');
  const V0 = rvVoisine(n, k, -1), V1 = rvVoisine(n, k, 1), av = V0 && rvForceDe(V0[0], V0[1]), ap = V1 && rvForceDe(V1[0], V1[1]), nom = (V) => (V ? rvCle(V[0], V[1]) : '-'), ici = rvCle(n, k), mot = C ? 'Combat' : 'Vague';
  const col = (x) => (x ? fmt(x) : '-');
  const ligne = (t, q) => '<tr><th>' + t + '</th><td>' + col(av && av[q]) + '</td><td>' + col(f0[q]) + '</td><td><b>' + col(f[q]) + '</b>' + pc(f[q], f0[q]) + '</td><td>' + col(ap && ap[q]) + '</td></tr>';
  const temps = C ? (C.boss ? (PHASES_BOSS[n] || []).length : (C.P.tempsCM || []).length) : (PHASES_BOSS[n] || []).length;
  return rvTableTemps(n, C, f) + '<p class="ba-fiche-titre"><b>' + (temps ? 'La horde seule' : 'La force ' + (C ? 'du combat' : 'de la vague')) + '</b> · comparée à ses voisins, tels qu’ils sont enregistrés' + (C ? ' (vie et coups de ce combat)' : '') + '</p>' +
    '<table class="bv-force"><thead><tr><th></th><th>' + nom(V0) + '</th><th>' + ici + '<small>d’origine</small></th><th>' + ici + '<small>retouché' + (C ? '' : 'e') + '</small></th><th>' + nom(V1) + '</th></tr></thead><tbody>' +
    ligne('Monstres', 'nb') + ligne('Vie totale', 'vie') + ligne('Coups par seconde<br><small>chaque coup ÷ son temps entre deux coups</small>', 'dps') + ligne('Sorts par seconde<br><small>chaque sort ÷ sa recharge, comme sur sa fiche</small>', 'sorts') + ligne('Poison par seconde<br><small>un poison par monstre, sur la vie d’un perso moyen du niveau</small>', 'poison') + ligne('Total par seconde<br><small>coups, sorts et poison</small>', 'tot') +
    rvLignesGains(n, k, V0, V1) +
    '<tr><th>Renforcement de la vague<br><small>vie et coups de chaque monstre</small></th><td>' + (V0 ? renfortTexte(V0[0]) : '-') + '</td><td>' + '×' + String(Math.round((n % VAGUES_PALIER ? renfortJeu(n) : escorteJeu(n)) * 100) / 100).replace('.', ',') + '</td><td><b>' + renfortTexte(n) + '</b></td><td>' + (V1 ? renfortTexte(V1[0]) : '-') + '</td></tr></tbody></table>' +
    (C && typeof leviersCM === 'function' ? '<div class="ba-regles bv-leviers"><b>Les multiplicateurs de ce combat</b><ul>' + leviersCM(C).map(([q, v, x]) => '<li><b>' + q + ' ' + foisCM(v) + '</b> : ' + x + '</li>').join('') + '</ul>Ils sont déjà comptés dans la vie et les dégâts de chaque monstre, à gauche (les dégâts : ce que reçoit le joueur, avant ses résistances).</div>' : '') + /* (« ajoute le multiplicateur partout », Mathieu, 05/12/2026) */
    rvPhraseGains(n, k) +
    '<div class="ba-regles bv-aide"><b>Comment ça marche</b><ul><li>Les nombres sont ceux de l’écran, horde comprise.</li><li>Un monstre ajouté a la vie et les coups de cette vague, même s’il vient d’un autre palier.</li><li>Les sorts par seconde : chaque sort de sa fiche qui a des dégâts et une recharge, comme s’il le relançait dès qu’il revient ; un sort sans recharge fixe n’y est pas.</li>' +
    '<li>Le boss et les demi-boss ne se retirent pas ; un monstre « pas plus qu’à l’origine » ne monte pas au-dessus de son nombre d’origine.</li>' +
    '<li>« Essayer » l’envoie dans ton mode test, puis « Publier pour tous » (en haut). « Enregistrer pour tous » l’envoie tout de suite à tous les joueurs, à leur prochaine vague, sans passer par le test.</li></ul></div>';
}
function rvRendre() {
  const H = PALIERS_TOUS.length * VAGUES_PALIER; if (!(RM.vn >= 1 && RM.vn <= H)) RM.vn = Math.max(1, Math.min((S_.vague && S_.vague.num) || 1, H)); const n = RM.vn, P = PALIERS_TOUS[palierDe(n)];
  if (!rvCM(n)) RM.vk = 0; else if (!(RM.vk >= 0 && RM.vk < PLAN_CM[n].length)) RM.vk = 0; const k = RM.vk, cle = rvCle(n, k), C = rvCombat(n, k);
  if (!RM.vb || RM.vbDe !== cle) { RM.vb = rvPropre(rvEnPlace(cle)); RM.vbDe = cle; }
  RV_RF = { n, v: +RM.vb._renforcement > 0 ? +RM.vb._renforcement : -1 };
  try { rvRendreIci(n, k, cle, C, P, H); } finally { RV_RF = null; }
}
function rvRendreIci(n, k, cle, C, P, H) {
  const L0 = rvBaseDe(n, k), L = rvAppliquer(L0, RM.vb), k0 = new Map(L0), k1 = new Map(L), types = L0.map(([t]) => t).concat(L.map(([t]) => t).filter((t) => !k0.has(t)));
  types.sort((a, b) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b].boss ? 1 : 0));
  const e = rvEtat(cle), sale = rvSale(), direct = rvPasPublie(), statut = e === 'essai' ? '<span class="ba-tag essai">en essai</span>' : e === 'publie' ? '<span class="ba-tag publie">retouché' + (C ? '' : 'e') + ', publié' + (C ? '' : 'e') + '</span>' : '<span class="ba-tag">d’origine</span>';
  const tot0 = L0.reduce((s, [, x]) => s + x, 0), tot = L.reduce((s, [, x]) => s + x, 0), ic = MONSTRES[(L.slice().sort((a, b) => b[1] - a[1])[0] || [P.boss])[0]] || MONSTRES[P.boss];
  const titre = C ? 'Combat ' + cle + ' · ' + C.nom : 'Vague ' + n;
  const edit = rvCombats(n) + '<div class="ba-tete"><img src="assets/icones/' + ic.icone + '.png?v=' + VERSION_MODELES + '" alt=""><div><b>' + titre + '</b> ' + statut + '<small>' + P.nom.replace(/^./, (c) => c.toUpperCase()) + ' · niveau ' + niveauRequis(n) + ' · <b>' + tot + '</b> monstre' + (tot > 1 ? 's' : '') + (tot !== tot0 ? ' (d’origine ' + tot0 + ')' : '') + '</small></div></div>' +
    rvBlocRenfort(n, C) + '<div class="ba-bloc bv-compo"><h4>Ses monstres<small>− et + : un de moins, un de plus</small></h4>' + types.map((t) => rvLigne(t, k0.get(t) || 0, k1.get(t) || 0, n, C)).join('') + '</div>' + rvBlocTemps(n, C, L) + rvAjout(n, new Set(types)) +
    '<div class="ba-actions"><button class="btn" data-bv-origine' + (rvVide(RM.vb) ? ' disabled' : '') + '>D’origine</button><button class="btn" data-bv-essayer' + (sale ? '' : ' disabled') + '>Essayer dans mon mode test</button><button class="btn" data-bv-lancer>Lancer en mode test</button><button class="btn kamas" data-bv-direct' + (direct ? '' : ' disabled') + '>Enregistrer pour tous</button></div>' +
    (sale ? '<p class="ba-note">Pas encore enregistré : « Essayer » l’envoie dans ton mode test, « Enregistrer pour tous » à tous les joueurs.</p>' : e === 'essai' ? '<p class="ba-note">Dans ton mode test. Lance-le pour le voir, puis « Enregistrer pour tous ».</p>' : '');
  const html = '<h2>Bestiaire admin<span class="bx-compte">les vagues 1 à ' + H + ' : ajoute ou retire des monstres</span><button data-fermer aria-label="Fermer">✕</button></h2>' + rmBarre() + rmVuesHtml() +
    '<div class="ba-corps"><div class="ba-liste">' + rvListe() + '</div><div class="ba-edit">' + edit + '</div><div class="ba-fiche">' + rvFiche(n, k, L0, L) + '</div></div>';
  const defile = {}; if (modaleOuverte === 'bestiaire-admin') (RM.vuDe === 'v' + cle ? ['.ba-liste', '.ba-edit', '.ba-fiche'] : ['.ba-liste']).forEach((q) => { const x = document.querySelector('#modale ' + q); if (x) defile[q] = x.scrollTop; }); RM.vuDe = 'v' + cle;
  const ouv = !!document.querySelector('#modale .bv-autres[open]');
  ouvrirModale('bestiaire-admin', html); Object.keys(defile).forEach((q) => { const x = document.querySelector('#modale ' + q); if (x) x.scrollTop = defile[q]; });
  if (ouv) { const d = document.querySelector('#modale .bv-autres'); if (d) d.open = true; }
}

const rvRenfortJeu = (n) => (n % VAGUES_PALIER ? renfortJeu(n) : escorteJeu(n)); /* le renfort sans la retouche de cette vague (une vague de boss : son escorte) */
function rvBlocRenfort(n, C) { /* le renfort de la vague, reglable (pas une vague de boss : son escorte suit la vague d'avant ; pas un combat du palier 11) */
  if (C) return ''; const fr = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const vb = !(n % VAGUES_PALIER), b = rvRenfortJeu(n), v = +RM.vb._renforcement > 0 ? +RM.vb._renforcement : b, chg = +RM.vb._renforcement > 0; /* (11/12/2026 : aussi sur une vague de boss, pour son escorte seulement) */
  const sous = vb ? 'multiplie la vie et les coups de chaque monstre, garde du demi-boss et du boss comprise ; le boss et les demi-boss ne changent pas (ils se règlent dans leur fiche)' : 'multiplie la vie et les coups de chaque monstre ordinaire (ni le boss ni les demi-boss)';
  const jeu = vb ? 'celui du jeu : la vague ' + (n - 1) + ' (×' + fr(renfort(n - 1)) + ') fois ' + fr(ESCORTE[palierDe(n)] || 1) : 'celui du jeu';
  return '<div class="ba-bloc bv-renfort"><h4>Renforcement de la vague<small>' + sous + '</small></h4>' +
    '<label class="ba-ligne' + (chg ? ' change' : '') + '"><span class="ba-nom">Renforcement<small>' + (chg ? 'd’origine ×' + fr(b) : jeu) + '</small></span><span class="ba-val"><input inputmode="decimal" data-bv-renfort value="' + fr(v) + '"><em>×</em></span>' +
    (chg ? '<button class="btn mini discret" style="flex:none;width:auto;min-width:0;padding:4px 10px" data-bv-renfort-origine title="Revenir au renforcement du jeu">↺</button>' : '') + '</label></div>';
}
/* ---------- les clics ---------- */
{ const st = document.createElement('style'); st.textContent = '#modale .bv-ligne [data-bv-fiche]{cursor:pointer}#modale .bv-ligne span[data-bv-fiche]:hover{text-decoration:underline}#modale .bv-ligne img[data-bv-fiche]:hover{filter:brightness(1.2)}#modale .bv-gain td small{display:block;font-weight:400;opacity:.7}'; document.head.appendChild(st); }
function rvChanger(t, k) { /* il y a k monstres de ce type : l'ecart a l'origine va dans le brouillon */
  const d = MONSTRES[t]; if (!d || d.boss) return; const k0 = new Map(rvBaseDe(RM.vn, RM.vk)).get(t) || 0; k = Math.max(0, Math.min(d.unique ? Math.max(1, k0) : RV_MAX, Math.round(k)));
  if (k === k0) delete RM.vb[t]; else RM.vb[t] = k - k0; rvRendre();
}
const rvNb = (t) => new Map(rvAppliquer(rvBaseDe(RM.vn, RM.vk), RM.vb)).get(t) || 0;
async function rvEssayer() {
  const E = Object.assign({}, RM.essai), V = Object.assign({}, rvDe(RM.essai)), D = rvPropre(RM.vb), c = rvCleVue();
  if (Object.keys(D).length || !rvVide(rvDe(RM.publie)[c])) V[c] = D; else delete V[c]; /* (revenue a l'origine : vide dans l'essai seulement si le publie la retouche) */
  if (Object.keys(V).length) E[RV_CLE] = V; else delete E[RV_CLE];
  const ok = await rmEcrire('monstres_essai', E, 'essai : vague ' + c); if (ok) { RM.vb = null; toast((rvCM(RM.vn) ? 'Le combat ' : 'La vague ') + c + ' est dans ton mode test.', 'or'); } return ok;
}
async function rvDirect() { /* tout de suite chez tous les joueurs, sans l'essai ; l'essai de cette vague est retire */
  const c = rvCleVue(), D = rvPropre(RM.vb), Pu = Object.assign({}, RM.publie), V = Object.assign({}, rvDe(RM.publie)), quoi = (rvCM(RM.vn) ? 'le combat ' : 'la vague ') + c;
  if (!confirm('Enregistrer ' + quoi + ' pour tous les joueurs, sans passer par le mode test ?\n\n' + (Object.keys(D).length ? 'Ils l’auront à leur prochaine vague (5 min au plus).' : 'Elle revient d’origine pour tous.'))) return false;
  if (Object.keys(D).length) V[c] = D; else delete V[c]; if (Object.keys(V).length) Pu[RV_CLE] = V; else delete Pu[RV_CLE];
  if (!(await rmEcrire('monstres_publie', Pu, 'enregistré pour tous : vague ' + c))) return false;
  if (c in rvDe(RM.essai)) { const E = Object.assign({}, RM.essai), VE = Object.assign({}, rvDe(RM.essai)); delete VE[c]; if (Object.keys(VE).length) E[RV_CLE] = VE; else delete E[RV_CLE]; await rmEcrire('monstres_essai', E, 'essai retiré : vague ' + c + ' enregistrée pour tous'); }
  RM.vb = null; toast('Enregistré pour tous : ' + quoi + '.', 'or'); return true;
}
document.addEventListener('click', async (e) => {
  if (modaleOuverte !== 'bestiaire-admin') return;
  const b = e.target.closest && e.target.closest('[data-ba-vue],[data-bv-vague],[data-bv-combat],[data-bv-plus],[data-bv-moins],[data-bv-reset],[data-bv-origine],[data-bv-renfort-origine],[data-bv-fiche],[data-bv-essayer],[data-bv-lancer],[data-bv-direct]'); if (!b || b.disabled) return; e.preventDefault();
  if (b.dataset.baVue) { RM.vue = b.dataset.baVue === 'vagues' ? 'vagues' : 'monstres'; rmRendre(); return; }
  if (b.dataset.bvFiche) { /* (11/12/2026, « qu'on puisse cliquer sur le monstre pour aller modifier sa fiche directement », Mathieu) : sa fiche dans l'onglet Monstres, a cette vague si elle est dans les siennes */
    const t = b.dataset.bvFiche; if (!MONSTRES[t]) return; RM.vue = 'monstres'; if (RM.mode === 'colossal') RM.mode = 'normal'; if (t !== RM.sel) { RM.sel = t; RM.brouillon = null; } let V = []; try { V = rmVagues(t); } catch (er) {} if (V.includes(RM.vn)) RM.n = RM.vn; rmRendre(); return; }
  if (b.dataset.bvVague) { RM.vn = +b.dataset.bvVague; RM.vk = 0; rvRendre(); return; }
  if (b.dataset.bvCombat) { RM.vk = +b.dataset.bvCombat; rvRendre(); return; }
  if (b.dataset.bvPlus) { rvChanger(b.dataset.bvPlus, rvNb(b.dataset.bvPlus) + 1); return; }
  if (b.dataset.bvMoins) { rvChanger(b.dataset.bvMoins, rvNb(b.dataset.bvMoins) - 1); return; }
  if (b.dataset.bvReset) { delete RM.vb[b.dataset.bvReset]; rvRendre(); return; }
  if (b.hasAttribute('data-bv-origine')) { RM.vb = {}; rvRendre(); return; }
  if (b.hasAttribute('data-bv-renfort-origine')) { delete RM.vb._renforcement; delete RM.vb._renfort; rvRendre(); return; }
  if (b.hasAttribute('data-bv-essayer')) { b.disabled = true; await rvEssayer(); rvRendre(); return; }
  if (b.hasAttribute('data-bv-direct')) { b.disabled = true; await rvDirect(); rvRendre(); return; }
  if (b.hasAttribute('data-bv-lancer')) { const n = RM.vn, k = RM.vk, cm = rvCM(n);
    if (rvSale() && !(await rvEssayer())) { rvRendre(); return; }
    if (typeof combat !== 'undefined' && combat && !MODE_TEST) { toast('Finis d’abord ton combat.', 'alerte'); return; }
    if (!MODE_TEST) { if (!confirm('Entrer en mode test pour lancer ' + (cm ? 'le combat ' + rvCle(n, k) : 'la vague ' + n) + ' ?\n\nRien n’est enregistré en mode test ; « Quitter le mode test » recharge la page et te rend ta partie.')) return; entrerModeTest(); }
    if (!MODE_TEST) return; if (cm) { etatCM().vue = n; etatVagueCM(n).choix = k; } /* (le combat choisi, 29zi) */ ETAT_TEST.n = n; ETAT_TEST.dernier = 'vague'; relancerTest('vague'); }
});
document.addEventListener('change', (e) => { const i = e.target.closest && e.target.closest('#modale [data-bv-renfort]'); if (!i || modaleOuverte !== 'bestiaire-admin') return; const x = rmLireNombre(i.value);
  if (x == null || !(x > 0.05 && x < 10)) { rvRendre(); return; } const v = Math.round(x * 100) / 100; if (Math.abs(v - Math.round(rvRenfortJeu(RM.vn) * 100) / 100) < 0.005) delete RM.vb._renforcement; else RM.vb._renforcement = v; delete RM.vb._renfort; rvRendre(); });
document.addEventListener('change', (e) => { const i = e.target.closest && e.target.closest('#modale [data-bv-nb]'); if (!i || modaleOuverte !== 'bestiaire-admin') return; const x = rmLireNombre(i.value); if (x == null) { rvRendre(); return; } rvChanger(i.dataset.bvNb, x); });
