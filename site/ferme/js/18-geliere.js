'use strict';
/* ===================== LA GELIERE (13/10/2026) =====================
   L'elevage des Gelees, au niveau 25 (« les grandes etapes d'elevage, tous les 25 niveaux »), sur 6 cases d'herbe (3 x 2 ; Amenager la deplace et la tourne
   comme la grange), avec de l'eau : « des creatures semi-aquatiques, elles vivent pas dans l'eau mais ont besoin d'humidite, comme un batracien » (Mathieu).
   Modele blender/geliere-niveaux.py (4 niveaux), charge seulement quand elle existe. Les Gelees mangent tes fruits et font chacune un pot de leur couleur en
   20 min ; recette validee par Mathieu (« on valide comme ca, on ajustera par la suite ») : Bleue 4 Cawottes, Fraise 4 Fraises, Citron 3 Fraises et 3 Cawottes,
   Royale 6 Fraises et 4 Cawottes (Menthe 3 Cawottes et 2 Fraises, par defaut). Croiser deux couleurs fait parfois naitre une Gelee Royale. Effets des pots :
   la maquette du plan (Bleue +25 %, Menthe soigne pendant la vague, Citron +25 % et le perso court plus vite, Fraise +40 %, Royale toute la vie). */
const NIV_GELIERE = 25, PLACES_GELIERE = [0, 2, 4, 6, 8], PROD_GELEE = 30 * MIN, PROD_ROYALE = 4 * 60 * MIN, CROISEMENT = { fraise: 5, cawotte: 5 }, REPOS_CROISEMENT = 3 * MIN, CHANCE_ROYALE = 0.18, ROYALES_MAX = 3, VITESSE_CITRON = 1.15, ROYALE_AGI = 0.20;
/* (16/12/2026, « faudrait que la potion royale donne +10 % d'agilite et de puissance », Mathieu : sur son compte d'abord, AP_ICI ; les autres gardent +20 % d'Agilite) */
const ROYALE_AP = { agi: 0.10, puis: 0.10 }, royaleAp = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso; } catch (e) { return false; } };
const royaleTexte = () => (royaleAp() ? '+' + Math.round(ROYALE_AP.agi * 100) + ' % d\'Agilité et de Puissance' : '+' + Math.round(ROYALE_AGI * 100) + ' % d\'Agilité'); /* (09/11/2026, « nerf la potion citron a +15 % de vitesse de deplacement », Mathieu : avant +30 %) */
const GELEES = {
  bleue: { nom: 'Gelée Bleue', pot: 'petit', recette: { cawotte: 4 }, prix: 5000, prixRevente: 2000 },
  menthe: { nom: 'Gelée Menthe', pot: 'menthe', recette: { cawotte: 3, fraise: 2 }, prix: 9000, prixRevente: 3500, prod: 45 }, /* (prod : les minutes pour son pot ; 45 au lieu de 30 pour la Menthe, la Fraise et le Citron, « la bleue laisser a 30 min », Mathieu, 14/11/2026) */
  fraise: { nom: 'Gelée Fraise', pot: 'fraise', recette: { fraise: 4 }, prix: 13000, prixRevente: 5000, prod: 45 },
  citron: { nom: 'Gelée Citron', pot: 'citron', recette: { fraise: 3, cawotte: 3 }, prix: 17000, prixRevente: 6500, prod: 45 },
  royale: { nom: 'Gelée Royale', pot: 'royale', recette: { fraise: 6, cawotte: 4 }, rare: true }
};
const GELEES_HDV = ['bleue', 'menthe', 'fraise', 'citron'];
const NOMS_GELEES = ['Bloubi', 'Gloup', 'Tremblotte', 'Gélatine', 'Slurpy', 'Pudding', 'Mochi', 'Gigotte', 'Clafouti', 'Confiote', 'Marmelade', 'Sirop', 'Bonbon', 'Guimauve', 'Nougat', 'Berlingot'];
const REPERES_GELIERE = {"1": [[-1.95, 0.29, -1.1], [0.4, 0.0, 0.6]], "2": [[-2.05, 0.29, -1.15], [0.05, 0.0, 0.5], [-0.75, 0.0, 1.0], [2.15, 0.0, -0.75]], "3": [[0.25, 0.29, -1.3], [2.2, 0.0, -0.3], [-0.45, 0.0, 0.5], [-2.0, 0.0, 0.7], [0.35, 0.0, 0.75], [2.25, 0.0, 1.2]], "4": [[-2.25, 0.26, 1.15], [-1.05, 0.0, 0.35], [-0.05, 0.0, 0.6], [0.6, 0.0, 0.0], [1.45, 0.03, 0.8], [2.45, 0.0, 0.35], [2.4, 0.0, -0.45], [-0.95, 0.0, 1.4]]}, PRE_GELIERE = {"1": [[-2.2, 0, 0.4], [-1.4, 0, 0.5], [-0.4, 0, 0.2], [0.3, 0, 1.0], [2.3, 0, 1.2], [2.3, 0, -0.6], [0.5, 0, -0.6], [-1.0, 0, 1.3], [1.35, 0, 1.0], [0.5, 0, 0.4]], "2": [[-1.6, 0, 0.6], [-0.6, 0, 0.9], [0.05, 0, 0.6], [0.5, 0, 1.2], [1.6, 0, 1.2], [2.3, 0, -0.9], [0.7, 0, -0.8], [-2.3, 0, 1.2], [0.2, 0, -0.5], [2.4, 0, 0.3]], "3": [[-2.2, 0, 0.0], [-1.4, 0, -0.2], [-2.3, 0, 0.9], [-0.3, 0, 0.9], [0.4, 0, 0.1], [0.9, 0, -0.5], [2.4, 0, -0.4], [2.3, 0, 1.4], [-0.6, 0, 1.3], [1.0, 0, 0.3]], "4": [[-1.6, 0, 0.3], [-0.9, 0, 0.9], [-0.2, 0, 0.0], [0.7, 0, -0.6], [2.5, 0, 0.3], [-1.4, 0, 1.45], [1.0, 0, 0.0], [2.5, 0, 0.95], [0.2, 0, 0.55], [-0.3, 0, 1.45]]}; /* (les places du modele, puis des points libres du pre : ou les Gelees se posent entre deux bonds) */
const placesGeliere = () => PLACES_GELIERE[niv('geliere')] || 0;
let NIV_GELIERE_MAX = 4; /* (5 avec la grande confiserie, 29zk-geliere.js, version dev jusqu'a la sortie du palier 11) */
const nivModeleGeliere = () => { const n = Math.min(NIV_GELIERE_MAX, niv('geliere')); return n >= 5 && !MODELES['geliere' + n] ? 4 : n; }; /* (le niveau dont le modele est pose : le 4 en attendant que celui du 5 arrive) */
const nomFruit = (id, n) => PAR_ID[id].nom + (n > 1 ? 's' : '');
const recetteTxt = (r) => Object.entries(r).map(([id, n]) => n + ' ' + nomFruit(id, n)).join(' et ');
/* CE QUE MANGENT LES GELEES, BIEN EN VUE (07/11/2026, « il faudrait indiquer la consommation de ce que ca mange, genre X fraises, X carottes, tous les combien
   de temps ; c'est indique nulle part. Si les gelees ont des trucs differents, tu mets pour chaque gelee ; si c'est pareil pour tous, tu le mets en haut, mais assez
   visible », Mathieu) : chaque couleur a sa recette, donc une etiquette par Gelee avec ses fruits ; le rythme est le meme pour toutes, il va en haut, avec ce que
   mangent toutes tes Gelees en une heure et le temps que tiennent tes fruits */
const repasIcones = (r) => Object.entries(r).map(([id, n]) => '<span class="rp-fruit"><img src="assets/icones/' + id + '.png?v=' + VERSION_MODELES + '" alt="">' + n + ' ' + nomFruit(id, n) + '</span>').join('<i>+</i>');
function blocRepasGeliere(L) { /* (07/11/2026 au soir, « le texte est bizarre, pas tres lisible, la police du titre est moche, le 32,5 Fraises est decale », Mathieu : en cases et en pastilles) */
  const parH = {}; L.forEach((g) => Object.entries(GELEES[g.c].recette).forEach(([id, n]) => { parH[id] = (parH[id] || 0) + n * 60 * MIN / prodGelee(g); }));
  const ids = Object.keys(parH), nb = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  const tient = ids.length ? Math.min(...ids.map((id) => (S_.grange[id] || 0) / parH[id])) : 0;
  const regle = (gros, petit) => '<div class="gr-r"><b>' + gros + '</b><small>' + petit + '</small></div>';
  return '<div class="gel-repas"><div class="gr-titre">Les repas de tes Gelées</div>' +
    '<div class="gr-regles">' + regle('1 repas', 'donne 1 pot') + regle(tempsPots(GELEES_HDV), 'pour faire son pot') + regle(dureeLisible(PROD_ROYALE), 'pour la Royale') + '</div>' +
    '<p class="gr-aide">Elle a de nouveau faim dès que tu ramasses son pot. Ce qu\'elle mange dépend de sa couleur : regarde l\'étiquette jaune de chacune.</p>' +
    (ids.length ? '<div class="gr-total"><span class="gr-lib">Par heure, tes ' + L.length + ' Gelée' + (L.length > 1 ? 's' : '') + ' mangent</span><div class="gr-fruits">' +
      ids.map((id) => '<span class="gr-fruit"><img src="assets/icones/' + id + '.png?v=' + VERSION_MODELES + '" alt=""><b>' + nb(parH[id]) + '</b>' + nomFruit(id, parH[id]) + '</span>').join('') + '</div>' +
      '<span class="gr-lib">' + (tient >= 1 / 60 ? 'Ta grange les nourrit environ <b>' + dureeLisible(tient * 60 * MIN) + '</b>' : 'Il te manque des fruits pour les nourrir') + '</span></div>' : '') + '</div>';
}
const manqueRecette = (r) => Object.entries(r).filter(([id, n]) => (S_.grange[id] || 0) < n).map(([id, n]) => (n - (S_.grange[id] || 0)) + ' ' + nomFruit(id, n - (S_.grange[id] || 0)));
const nbRoyales = () => (S_.gelees || []).filter((g) => g.c === 'royale').length;
const prodGelee = (g) => g.c === 'royale' ? PROD_ROYALE : GELEES[g.c] && GELEES[g.c].prod ? GELEES[g.c].prod * MIN : PROD_GELEE; /* (PROD_GELEE : la Bleue ; Menthe, Fraise et Citron : 45 min depuis le 14/11/2026) */
const tempsPots = (L) => { const d = [...new Set(L.map((c) => prodGelee({ c })))].sort((a, b) => a - b); return d.length > 1 ? dureeLisible(d[0]) + ' à ' + dureeLisible(d[d.length - 1]) : dureeLisible(d[0] || PROD_GELEE); }; /* (14/10/2026 : 30 min par pot, 4 h pour la Royale ; 1 min avant, « n'importe quoi ») */
const etatGelee = (g) => g.fin ? (Date.now() >= g.fin ? 'pret' : 'prod') : 'faim';
const potsPretsGeliere = () => (S_.gelees || []).filter((g) => etatGelee(g) === 'pret').length;
function nouveauNomGelee() { const pris = (S_.gelees || []).map((g) => g.nom), L = NOMS_GELEES.filter((n) => !pris.includes(n)); return L.length ? hasard(L) : hasard(NOMS_GELEES) + ' ' + ((S_.gelees || []).length + 1); }
function parentsCroisement() { /* deux Gelees de couleurs differentes, reposees (pas la Royale), et une place libre */
  if ((S_.gelees || []).length >= placesGeliere()) return null;
  const L = (S_.gelees || []).filter((g) => g.c !== 'royale' && Date.now() >= (g.repos || 0));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i].c !== L[j].c) return [L[i], L[j]];
  return null;
}
/* LA FUSION (23/10/2026, « quand t'es full en gelees, comment on recupere des Royales ? si t'as une verte, une bleue, une rouge et une jaune, que tu
   puisses les fusionner », Mathieu) : une Gelee de chaque couleur se fond avec les trois autres en une Gelee Royale, a coup sur, meme Geliere pleine.
   On prend d'abord celles qui ont faim, puis celles dont le pot est pret (ramasse avant), et en dernier celles dont le pot est en route (il est perdu, dit avant) */
/* (24/10/2026, « il faudrait ne pas pouvoir fusionner celles qu'on achete, sinon c'est trop facile, t'achetes les 4 couleurs et voila », Mathieu) :
   seules les Gelees nees dans la Geliere fusionnent. Une Gelee achetee le retient (achetee) ; celles d'avant ce jour, dont on ne sait rien, gardent le droit */
const COULEURS_FUSION = ['bleue', 'menthe', 'fraise', 'citron'];
const geleeFusionnable = (g) => g.c !== 'royale' && !g.achetee;
/* RELACHER UNE GELEE (24/10/2026, « j'en ai 8, je peux pas en vendre, pas en retirer ; il faudrait pouvoir detruire une Gelee pour gagner x5 potions de son
   element, et racheter une autre couleur », Mathieu) : elle laisse 5 pots de sa couleur. Pas la Royale (5 pots qui rendent toute la vie, et une Royale se
   refait par la fusion). Une Gelee nee ici attend 6 h (24 h jusqu'au 17/11/2026) : sinon croiser (10 fruits) puis relacher ferait 5 pots en 3 min, bien plus vite qu'en la nourrissant */
const RELACHE_POTS = 5, AGE_RELACHE = 6 * 60 * MIN; /* (24 h puis 6 h le 17/11/2026, « réduis à 6 h le temps pour revendre une Gelée au lieu de 24 h », Mathieu) */
/* (05/11/2026, « au lieu de relacher, qu'on puisse revendre assez facilement, que ce soit une Gelee achetee », Mathieu) : elle se vend la moitie de son prix
   a l'HDV (moins la baisse des kamas, NERF_KAMAS), achetee ou nee ici ; la Royale ne se vend pas ; une nee ici attend toujours 6 h (sinon croiser puis vendre) */
/* (17/11/2026, « fais en sorte qu'on puisse vendre une Gelée Royale aussi », Mathieu) : la Royale se vend comme les quatre Gelées qui la font par la fusion
   (Bleue, Menthe, Fraise, Citron), la moitié de leurs prix : fusionner puis vendre ne rapporte pas plus que vendre les quatre */
const PRIX_ROYALE = GELEES_HDV.reduce((t, c) => t + GELEES[c].prixRevente, 0); /* (prixRevente : 01/01/2027, les Gelees s'achetent plus cher mais se revendent au meme montant qu'avant, sinon la hausse rapporterait des kamas) */
const prixReventeGelee = (g) => Math.round((g.c === 'royale' ? Math.round(PRIX_ROYALE * 0.5 * NERF_KAMAS) : GELEES[g.c] && GELEES[g.c].prixRevente ? Math.round(GELEES[g.c].prixRevente * 0.5 * NERF_KAMAS) : 0) * (typeof bonusReventeGeliere === 'function' ? bonusReventeGeliere() : 1)); /* (bonusReventeGeliere : +10 % par niveau de la Geliere, 29zzzc-enclos-voliere.js, 16/12/2026) */
const peutRelacher = (g) => g.nee && g.arrivee && Date.now() - g.arrivee < AGE_RELACHE ? g.nom + ' est trop jeune : encore ' + dureeLisible(g.arrivee + AGE_RELACHE - Date.now()) + ' avant de pouvoir la vendre.' : '';
function geleesFusion() {
  const L = (S_.gelees || []).filter(geleeFusionnable), rang = (g) => ({ faim: 0, pret: 1, prod: 2 })[etatGelee(g)];
  const choix = COULEURS_FUSION.map((c) => L.filter((g) => g.c === c).sort((a, b) => rang(a) - rang(b))[0]);
  return choix.every(Boolean) ? choix : null;
}
const listeNoms = (L) => L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L.join('');
function blocLibreGeliere() { /* 6 cases d'herbe libres d'un seul tenant (3 sur 2, ou 2 sur 3), au meme niveau, sans couper un acces : l'ile d'abord, puis les terrains */
  const deja = inaccessibles(), libre = (c) => c && c.type === 'libre' && !(S_.sauvage && S_.sauvage.id === c.id);
  const tri = S_.cases.filter(libre).sort((a, b) => (a.terrain === 'main' ? 0 : 1) - (b.terrain === 'main' ? 0 : 1));
  for (const c0 of tri) for (const [w, h] of [[3, 2], [2, 3]]) {
    const cells = []; let ok = true;
    for (let a = 0; a < w && ok; a++) for (let b = 0; b < h && ok; b++) { const c = S_.cases.find((x) => x.terrain === c0.terrain && x.i === c0.i + a && x.j === c0.j + b); if (!libre(c) || !memeNiveau(c, c0)) ok = false; else cells.push(c); }
    if (!ok) continue;
    cells.forEach((c) => { c.type = 'geliere'; }); const bloque = inaccessibles().some((x) => !deja.includes(x)); cells.forEach((c) => { c.type = 'libre'; });
    if (!bloque) return { cells, tourne: w === 2 };
  }
  return null;
}
/* le modele de la Geliere et les Gelees : charges la premiere fois qu'on en a besoin (1,4 Mo), pas au demarrage */
let geliereCharge = null;
function assurerGeliere() {
  if (MODELES.geliere1) return Promise.resolve(); if (geliereCharge) return geliereCharge;
  geliereCharge = Promise.all(['geliere-niveaux', 'gelees-cubes'].map((f) => chargerGlb('assets/modeles/jeu/' + f + '.glb?v=' + VERSION_MODELES))).then(([G, Gc]) => {
    versToon(G, { normales: 0.01, sansContour: SC_BATI }); versToon(Gc, { normales: 0.01, sansContour: SC_MONSTRES });
    const O = new T.Vector3(0, 0, 0); for (let n = 1; n <= 4; n++) MODELES['geliere' + n] = gabaritEchelle(G, 'Geliere' + n, 1, O); /* (modele a l'echelle du jeu : une case = 2 unites) */
    Object.keys(GELEES).forEach((c) => { MODELES['gelee_' + c] = gabarit(Gc, 'Gelee' + c[0].toUpperCase() + c.slice(1), c === 'royale' ? 0.46 : 0.36, 'y'); });
    if (S_ && S_.perso) construireBatiments();
  }).catch((e) => { console.warn('Gelière', e); geliereCharge = null; });
  return geliereCharge;
}
/* les Gelees : elles sautillent d'un point a l'autre du pre, au bord de l'eau (par bonds, comme valide) */
let geleesMesh = [];
const spotsGeliere = (n) => (REPERES_GELIERE[n] || []).concat(PRE_GELIERE[n] || []);
function rendreGelees() {
  geleesMesh.forEach((m) => scene.remove(m)); geleesMesh = [];
  const o = blocBati('geliere'); if (!o || !niv('geliere') || !MODELES.gelee_bleue) return;
  const n = nivModeleGeliere(), a = rotDe('geliere'), pts = spotsGeliere(n);
  (S_.gelees || []).forEach((g, k) => {
    const m = marquer(cloner('gelee_' + g.c), o.c0.id), p = pts[k % pts.length], [dx, dz] = tourne(p[0], p[2], a);
    m.position.set(o.x + dx, o.y + p[1], o.z + dz); m.rotation.y = a + 0.5 + k; m.userData.s0 = m.scale.x;
    m.userData.g = { spot: k % pts.length, cible: null, attente: 1 + Math.random() * 4, saut: null, pose: 0, k };
    scene.add(m); geleesMesh.push(m);
  });
}
function animerGelees(dt, s) {
  if (!geleesMesh.length || combat) return; const o = blocBati('geliere'); if (!o) return;
  const a = rotDe('geliere'), pts = spotsGeliere(nivModeleGeliere());
  geleesMesh.forEach((m) => {
    const u = m.userData.g, s0 = m.userData.s0;
    if (u.saut) { /* en l'air : une parabole, etiree en montant */
      const S = u.saut; S.t = Math.min(1, S.t + dt / S.d); const t = S.t;
      m.position.set(S.x0 + (S.x1 - S.x0) * t, S.y0 + (S.y1 - S.y0) * t + Math.sin(t * Math.PI) * S.h, S.z0 + (S.z1 - S.z0) * t);
      const e = Math.sin(t * Math.PI) * 0.12; m.scale.set(s0 * (1 - e * 0.5), s0 * (1 + e), s0 * (1 - e * 0.5));
      if (t >= 1) { u.saut = null; u.pose = 0.2; } return;
    }
    if (u.pose > 0) { u.pose = Math.max(0, u.pose - dt); const q = u.pose / 0.2; m.scale.set(s0 * (1 + 0.16 * q), s0 * (1 - 0.22 * q), s0 * (1 + 0.16 * q)); return; } /* il s'ecrase en touchant le sol */
    m.scale.set(s0, s0 * (1 + Math.sin(s * 2.6 + u.k * 1.9) * 0.025), s0); /* il respire */
    u.attente -= dt; if (u.attente > 0) return;
    if (!u.cible) { /* une nouvelle place, libre, pas trop loin */
      const pris = new Set(geleesMesh.map((x) => x.userData.g.spot)), ici = m.position;
      const L = pts.map((p, i) => i).filter((i) => !pris.has(i)).map((i) => { const [dx, dz] = tourne(pts[i][0], pts[i][2], a); return { i, x: o.x + dx, y: o.y + pts[i][1], z: o.z + dz }; }).filter((q) => Math.hypot(q.x - ici.x, q.z - ici.z) < 2.2);
      if (!L.length) { u.attente = 1.5 + Math.random() * 2; return; }
      const q = hasard(L); u.spot = q.i; u.cible = q;
    }
    const c = u.cible, dx = c.x - m.position.x, dz = c.z - m.position.z, L = Math.hypot(dx, dz);
    if (L < 0.04) { u.cible = null; u.attente = 2.5 + Math.random() * 6; return; }
    const pas = Math.min(L, 0.5), fin = L <= 0.5; m.rotation.y = Math.atan2(dx, dz);
    u.saut = { t: 0, d: 0.36, x0: m.position.x, y0: m.position.y, z0: m.position.z, x1: m.position.x + dx / L * pas, z1: m.position.z + dz / L * pas, y1: fin ? c.y : o.y, h: 0.14 + pas * 0.14 };
    u.attente = 0.12 + Math.random() * 0.3;
  });
}
/* la fenetre de la Geliere */
/* LES FICHES DES GELEES, refaites le 08/11/2026 (proposition A choisie par Mathieu : « parfait » ; avant : « les cases pour les gelees, le texte, ca va pas ») :
   une ligne par Gelee, l'icone dans un anneau a sa couleur qui se remplit jusqu'au pot, le type en pastille, l'origine en petit ; l'etat en une ligne (pot
   dans X, repos), le repas en icones et l'effet du pot en court ; a droite le bouton du moment, et la vente en petit lien dessous */
const COULEUR_GELEE = { bleue: '#3a95d1', menthe: '#3fbf8a', fraise: '#e2556a', citron: '#f2cf3a', royale: '#b07ad6' };
const EFFET_POT_COURT = { petit: '+25 % de vie', menthe: '+25 % de vie, soigne en vague', fraise: '+40 % de vie', citron: '+25 % de vie, +' + Math.round((VITESSE_CITRON - 1) * 100) + ' % de vitesse', royale: 'Toute ta vie, +20 % d\'Agilité' };
Object.defineProperty(EFFET_POT_COURT, 'royale', { get: () => 'Toute ta vie, ' + royaleTexte(), enumerable: true, configurable: true });
const repasMini = (r) => Object.entries(r).map(([id, n]) => '<span class="gl-fr"><img src="assets/icones/' + id + '.png?v=' + VERSION_MODELES + '" alt="' + nomFruit(id, n) + '"><b>' + n + '</b></span>').join('');
function ouvrirGeliere() {
  const nv = niv('geliere'); if (!nv) { ouvrirHdv('ameliorer'); return; } S_.gelees = S_.gelees || [];
  const L = S_.gelees, places = placesGeliere(), prets = potsPretsGeliere(), faim = L.filter((g) => etatGelee(g) === 'faim'), look = GAINS.geliere.looks[Math.min(NIV_GELIERE_MAX, nv)];
  const ligne = (g, k) => {
    const G = GELEES[g.c], e = etatGelee(g), m = manqueRecette(G.recette), now = Date.now(), rel = peutRelacher(g);
    const prog = e === 'pret' ? 1 : e === 'prod' ? Math.max(0.04, 1 - (g.fin - now) / prodGelee(g)) : 0;
    const etat = e === 'pret' ? '<span class="gl-pret">Pot prêt</span>' : e === 'prod' ? 'Pot dans <b>' + dureeLisible(g.fin - now) + '</b>' : '<span class="gl-faim">A faim' + (m.length ? ' : il manque ' + m.join(' et ') : '') + '</span>';
    const repos = g.repos && now < g.repos ? ' · repos ' + dureeLisible(g.repos - now) : '';
    const act = e === 'pret' ? '<button class="btn kamas" data-gelee-ramasser>Ramasser</button>' : e === 'faim' ? '<button class="btn kamas" data-gelee-nourrir="' + k + '"' + (m.length ? ' disabled' : '') + '>Nourrir</button>' : '';
    const origine = g.achetee ? 'Achetée' : g.nee && g.c !== 'royale' ? 'Née ici' : '';
    const vente = rel ? '<span class="gl-vendre attente" title="' + echapper(rel) + '">Vendable dans ' + dureeLisible(Math.max(0, (g.arrivee || 0) + AGE_RELACHE - now)) + '</span>' /* (09/11/2026, « au lieu de Vendre 2 250, le temps d'attente avant de pouvoir vendre, il y a des gens qui se demandent », Mathieu) */
      : '<button class="gl-vendre" data-gelee-relacher="' + k + '" data-nom="' + echapper(g.nom) + '" title="Elle part à l\'HDV : ' + fmt(prixReventeGelee(g)) + ' kamas">Vendre ' + fmt(prixReventeGelee(g)) + ' ' + KAMA + '</button>';
    return '<div class="gl-ligne" style="--c:' + (COULEUR_GELEE[g.c] || '#888') + ';--p:' + prog.toFixed(3) + '"><div class="gl-rond"><span><img src="assets/icones/gelee-' + g.c + '.png?v=' + VERSION_MODELES + '" alt=""></span></div>' +
      '<div><div><span class="gl-nom">' + g.nom + '</span><span class="gl-type">' + G.nom.replace('Gelée ', '') + '</span>' + (origine ? '<span class="gl-orig">' + origine + '</span>' : '') + '</div>' +
      '<div class="gl-etat">' + etat + repos + '</div><div class="gl-repas">' + repasMini(G.recette) + '<i>→</i><span>' + (EFFET_POT_COURT[G.pot] || BREF_POT[G.pot]) + ' · ' + dureeLisible(prodGelee(g)) + '</span></div></div>' +
      '<div class="gl-act">' + act + vente + '</div></div>';
  };
  const parents = parentsCroisement(), mc = manqueRecette(CROISEMENT);
  ouvrirModale('geliere', entete('La Gelière') + '<p class="hdv-aide">' + look[0].toUpperCase() + look.slice(1) + ', niveau ' + nv + '. Tes Gelées vivent au bord de l\'eau et te font des pots de leur couleur.</p>' +
    (prets ? '<div class="vie-alerte"><div><b>' + prets + ' pot' + (prets > 1 ? 's' : '') + ' de gelée prêt' + (prets > 1 ? 's' : '') + '</b><small>Ils iront avec tes autres pots : bouton potion, à côté de ta vie.</small></div><div class="va-pots"><button class="btn kamas" data-gelee-ramasser>Ramasser</button></div></div>' : '') +
    (faim.length > 1 ? '<div style="display:flex;justify-content:flex-end;margin:0 0 6px"><button class="btn kamas" data-gelee-nourrir="tout">Nourrir toutes celles qui ont faim</button></div>' : '') +
    blocRepasGeliere(L) +
    '<div class="hdv-section">Tes Gelées : ' + L.length + ' sur ' + places + ' place' + (places > 1 ? 's' : '') + '</div>' +
    (L.length ? L.map(ligne).join('') : '<p class="hdv-aide">Aucune Gelée pour l\'instant : achète ta première à l\'HDV, catégorie Gelées.</p>') +
    (() => { /* (08/12/2026, la suite du tour des fenetres qui datent) : croiser et fusionner comme une recette de l'atelier, ce qu'il faut en cases (image, nombre, stock, en rouge ce qui manque),
         les deux textes d'avant mot pour mot dans les volets « Tous les détails ». Memes boutons (data-gelee-croiser, data-gelee-fusion, data-hdv-cat), memes regles. */
      const img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">', now = Date.now(), libres = Math.max(0, places - L.length);
      const volet = (id, corps) => '<details class="arn-detail enc-volet" data-volet="' + id + '"' + (modaleOuverte === 'geliere' && (document.querySelector('#modale details[data-volet="' + id + '"]') || {}).open ? ' open' : '') + '><summary>Tous les détails</summary><div class="enc-texte">' + corps + '</div></details>';
      const cas = (manque, i, t, s) => '<span class="atl-ing' + (manque ? ' manque' : '') + '">' + i + '<span>' + t + '</span><i>' + s + '</i></span>';
      const R = L.filter((g) => g.c !== 'royale' && now >= (g.repos || 0)); let paire = null; for (let i = 0; i < R.length && !paire; i++) for (let j = i + 1; j < R.length; j++) if (R[i].c !== R[j].c) { paire = [R[i], R[j]]; break; }
      const croiser = '<div class="atl gl-croiser"><div class="atl-tete"><span class="atl-ico">' + img('gelee-bleue') + '</span><div><h3>Croiser deux Gelées <small>Royale : 1 chance sur ' + Math.round(1 / CHANCE_ROYALE) + '</small></h3><p>Un petit de la couleur d\'un parent, et parfois une <b>Gelée Royale</b>.</p></div></div>' +
        '<div class="atl-titre">Il te faut</div><div class="atl-ings">' + cas(!paire, img('gelee-menthe'), '<b>2</b> Gelées reposées', paire ? paire[0].nom + ' et ' + paire[1].nom : 'de couleurs différentes') +
          Object.entries(CROISEMENT).map(([id, n]) => cas((S_.grange[id] || 0) < n, img(id), '<b>' + n + '</b> ' + nomFruit(id, n), fmt(S_.grange[id] || 0) + ' en stock')).join('') +
          cas(!libres, img('geliere'), '<b>1</b> place libre', libres ? libres + ' libre' + (libres > 1 ? 's' : '') : 'Gelière pleine') + '</div>' + volet('croiser', 'Deux Gelées de couleurs différentes et ' + recetteTxt(CROISEMENT) + ' : un petit de la couleur d\'un parent, et parfois (environ une fois sur ' + Math.round(1 / CHANCE_ROYALE) + ') une <b>Gelée Royale</b>, dont le pot rend toute ta vie et donne ' + royaleTexte() + ' pour la vague (un pot toutes les ' + dureeLisible(PROD_ROYALE) + ', ' + ROYALES_MAX + ' Royales au plus' + (nbRoyales() >= ROYALES_MAX ? ' : tu les as, les croisements n\'en donnent plus' : ', tu en as ' + nbRoyales()) + '). Les parents se reposent ensuite ' + dureeLisible(REPOS_CROISEMENT) + '.') +
        '<div class="atl-bas"><button class="btn discret" data-hdv-cat="animaux" data-hdv-voir="[data-gelee-achat]">Acheter une Gelée</button><button class="btn kamas" data-gelee-croiser' + (parents && !mc.length ? '' : ' disabled') + '>' + (parents ? 'Croiser ' + parents[0].nom + ' et ' + parents[1].nom : 'Croiser') + '</button></div></div>';
      const fus = geleesFusion(), plein = nbRoyales() >= ROYALES_MAX, manque = COULEURS_FUSION.filter((c) => !L.some((g) => g.c === c && geleeFusionnable(g)));
      const fusion = '<div class="atl gl-fusion"><div class="atl-tete"><span class="atl-ico">' + img('gelee-royale') + '</span><div><h3>Fusionner quatre Gelées</h3><p>Une Gelée <b>née ici</b> de chaque couleur : les quatre se fondent en une <b>Gelée Royale</b>, à coup sûr.</p></div></div>' +
        '<div class="fusion-gel">' + COULEURS_FUSION.map((c) => '<span class="fg' + (manque.includes(c) ? ' manque' : '') + '" title="' + GELEES[c].nom + '"><img src="assets/icones/gelee-' + c + '.png?v=' + VERSION_MODELES + '" alt="' + GELEES[c].nom + '"></span>').join('<b>+</b>') + '<b>=</b><span class="fg royale" title="Gelée Royale"><img src="assets/icones/gelee-royale.png?v=' + VERSION_MODELES + '" alt="Gelée Royale"></span></div>' + volet('fusion', 'Quatre Gelées <b>nées dans ta Gelière</b>, une de chaque couleur, se fondent en une <b>Gelée Royale</b>, à coup sûr, même quand la Gelière est pleine. Les quatre la quittent pour de bon. Celles achetées à l\'HDV ne fusionnent pas.') +
        '<div class="atl-bas">' + (plein ? '<small class="gel-note">Tu as déjà ' + ROYALES_MAX + ' Gelées Royales, le plus possible.</small>' : !fus ? '<small class="gel-note">Il te manque ' + listeNoms(manque.map((c) => 'une ' + GELEES[c].nom)) + (manque.length > 1 ? ', nées ici' : ' née ici') + '.</small>' : '') +
        '<button class="btn kamas" data-gelee-fusion' + (fus && !plein ? '' : ' disabled') + '>Fusionner</button></div></div>';
      return '<div class="hdv-section">Croiser et fusionner</div>' + croiser + fusion; })() +
    lignesAmelio(['geliere'], 'Agrandir la Gelière'));
}
/* equilibrage des classes (11/10/2026, « faut equilibrer les classes ») : le Iop encaisse mieux (Peau de Iop) et sa Charge le soigne ;
   l'Osamodas vise ou poser son Bouftou, qui retombe en frappant autour de lui, au lieu d'un Bouftou qui sortait tout seul et restait en permanence */
/* SANG CHAUD, passif du Iop (23/11/2026, Mathieu : « a chaque auto-attaque touchee sur un ennemi, il augmente sa vitesse de deplacement et sa regen, mais faudrait pas
   un truc abuse », puis au formulaire : +0,25 % de vitesse par coup, 0,1 % de vie par seconde a cumuls pleins, perdus apres 6 s sans toucher, « faudrait que ca le
   mette en pause lorsque t'es pas en combat ») : chaque coup d'epee qui touche donne un cumul (max au plus) ; par cumul, +vitesse de deplacement et regen de sa vie
   par seconde ; tout retombe apres oubli s sans toucher. Le compte s'arrete (et la regen aussi) quand aucun monstre n'est la : entre deux vagues de l'Arene,
   pendant un entracte, avant l'arrivee d'une vague. 23-fin-combat.js (majCombat), 24-deplacement.js (vitesse), 21-combat.js (le coup) */
const soinBond = (k) => (k > 0 ? Math.min(SOIN_BOND_MAX, SOIN_BOND_PREMIER + SOIN_CHARGE * (k - 1)) : 0); /* (le soin du Bond du Iop pour k monstres touches : 6 %, puis 2 % par monstre, 12 % au plus ; les constantes sont un peu plus bas, lues a l'appel) */
const textesSoinBond = () => Math.round(SOIN_BOND_PREMIER * 100) + ' % de sa vie pour le premier monstre touché, puis ' + Math.round(SOIN_CHARGE * 100) + ' % par monstre de plus (' + Math.round(SOIN_BOND_MAX * 100) + ' % au plus, ' + Math.round(1 + (SOIN_BOND_MAX - SOIN_BOND_PREMIER) / SOIN_CHARGE) + ' monstres)';
const SANG_CHAUD = { max: 40, vitesse: 0.005, vitesseMax: 0.2, regen: 0.00075, regenMax: 0.0075, oubli: 6 }; /* (23/11/2026 au soir, apres l'essai de Mathieu : « je voulais juste que ce soit divise par deux par rapport a avant, pour tomber a 45, sans toucher au cumul ni a la limite » : 0,075 % par cumul, 0,75 %/s au plus a 10 cumuls, environ 45 PV/s sur un Iop de 6 000 PV ; 0,15 % et 1,5 % avant, puis 0,025 % et 0,25 % une demi-heure, mal compris) */ /* (le meme soir, « met +0,5 % en vitesse de deplacement et 0,15 % de vie par seconde, et plafonne au max a 20 % de vitesse et 1,5 % de regen par seconde », Mathieu : la regen plafonne a 10 cumuls, la vitesse a 40 ; avant 0,25 % et 0,01 %, 10 cumuls) */
const pcSang = (x) => String(Math.round(x * 100000) / 1000).replace('.', ','); /* (0,0015 -> « 0,15 », sans les restes de virgule flottante) */
const sangChaudVitesse = (n) => Math.min(SANG_CHAUD.vitesseMax, SANG_CHAUD.vitesse * (n || 0)), sangChaudRegen = (n) => Math.min(SANG_CHAUD.regenMax, SANG_CHAUD.regen * (n || 0));
let PEAU_IOP = 0.15; const SOIN_BOND_PREMIER = 0.06, SOIN_CHARGE = 0.02, SOIN_BOND_MAX = 0.12 /* (23/11/2026, « la premiere unite touchee regen 6 % des PV max et les autres 2 %, jusqu'a 12 % par saut au total (6 + 2 + 2 + 2), donc 4 entites max », Mathieu ; avant : 3 % par monstre touche, 10 % au plus depuis le 07/11/2026 au soir, 12 % avant) */, RECHARGE_INVOC = 10, DUREE_INVOC = 14 /* (12 puis 14 s, 09/11/2026) */, RAYON_INVOC = 1.8, PORTEE_INVOC = 8;
/* le Iop au corps a corps (30/10/2026 au soir, « le Iop, faut absolument faire quelque chose, etre corps a corps ca pique trop », Mathieu) : son coup d'epee
   balaie aussi les monstres colles a sa cible (BALAYAGE_IOP de ses degats, a RAYON_BALAYAGE de la cible ; 21-combat.js, coupIop). Puis le kit voulu par
   Mathieu le meme soir, a la place d'un vol de vie de 8 % (« moi je mettrais pas du vol de vie, mais de la regeneration, +1 % toutes les 3 secondes ;
   son ultimate au declenchement le rend invincible pendant 3 secondes ; et sous 50 % de ses HP il gagne degats x2 ») : REGEN_IOP toutes les PAS_REGEN_IOP s
   (23-fin-combat.js), INVINCIBLE_IOP s a chaque ulti (22-sorts.js, blesserPerso), le Berserker sous SEUIL_BERSERKER_IOP de vie (statsPerso ; « Colère du Iop, non, ça c'est un ultime, appelle-le Berserker », Mathieu, 31/10/2026).
   let : les tests les changent pour comparer */
let BALAYAGE_IOP = 0.5, REGEN_IOP = 0 /* (18/11/2026, « retirer la regen de 0,5 % toutes les 4 s au Iop », Mathieu : plus de régénération) */, PAS_REGEN_IOP = 4 /* (11/11/2026, « sa regen 1 % toutes les 6 secondes, on va la changer : ca va etre 0,5 % de regen toutes les 4 secondes », Mathieu ; 1 % toutes les 6 s depuis le 07/11, toutes les 4 s avant) */, INVINCIBLE_IOP = 2 /* (11/11/2026, « nerf Iop : l'invulnerabilite pendant son ultime de 2,5 s, passe-la a 2 s, mais quand ses 2 s sont ecoulees, augmente sa vitesse de 10 % », Mathieu) */, ELAN_IOP = 0.10, DUREE_ELAN_IOP = 2 /* (l'elan : il court ELAN_IOP plus vite pendant DUREE_ELAN_IOP s, des que l'invincibilite s'arrete ; « iop 10 % pendant 2 secondes », Mathieu, 11/11/2026 au soir ; 5 s, mon premier choix, quelques heures) */, SEUIL_BERSERKER_IOP = 0.5, BERSERKER_IOP = 1.5; /* (06/11/2026, « un petit nerf, la classe est trop broken », Mathieu : regeneration toutes les 4 s au lieu de 3, Berserker x1,5 au lieu de x2, Peau de Iop sur les coups de loin seulement ; puis l'ulti : invincible 2,5 s au lieu de 3, recharge 24 s, 22-sorts.js) */ const RAYON_BALAYAGE = 1 * S;
const RECHARGE_PERCANTE = 20; /* (la Fleche percante du Cra : 20 s, elle traverse toute une ligne a 3 fois les degats ; avant le 16/10/2026 : 30 monstres a abattre) */
const rechargeSort = () => classeDe() === 'osa' ? RECHARGE_INVOC : classeDe() === 'cra' ? RECHARGE_PERCANTE : classeDe() === 'roub' && typeof ROUB !== 'undefined' ? ROUB.eventail.recharge : classeDe() === 'enu' && typeof ENU !== 'undefined' ? ENU.sort.recharge : classeDe() === 'sacri' && typeof SACRI !== 'undefined' ? SACRI.saignee.recharge : RECHARGE_SORT; /* (roub : le Tir en eventail du Roublard, a l'essai en local, 29zzv-roublard.js) */
/* le rythme : la vague suivante se prepare un moment apres chaque victoire (plus longtemps aux paliers eleves), et il faut un niveau
   minimum pour la lancer. Sans ca, l'experience des vagues suffisait a tout enchainer en moins d'une heure (bot de test). */
const PREPA_VAGUE = 0, /* (06/12/2026, « j'avais demande qu'on retire le fait de devoir attendre pour lancer une vague », Mathieu : plus d'attente, la vague suivante est prete tout de suite) */ /* (1 minute avant la vague suivante, quel que soit le palier : « tu mets 1 minute d'attente, peu importe le niveau de vague », Mathieu, 18/10/2026 ; avant, de 30 s au palier 1 a 16 min 30 au palier 7 ; le niveau requis reste la vraie limite) */ niveauRequis = (n) => Math.max(1, n - 2);
const CADENCE_RAID = 30 * MIN, ANNONCE_RAID = 30000, NIV_SIMU = 20; /* une simu VSA toutes les 30 min pile quand on joue, des le niveau 20, annoncee 30 s avant (17/10/2026) */
/* LES SIMUS EN VRAIES MINUTES (05/12/2026, « espacer un peu plus les attaques VSA », Mathieu) : depuis que le temps normal va 1,5 fois plus vite (01-horloge.js), les 30 min
   de l'horloge du jeu n'en faisaient plus que 20 vraies, et 10 sous le boost ; l'ecart se compte maintenant en vrai temps : 30 vraies minutes entre deux simus, boost ou non */
const ecartSimu = () => CADENCE_RAID * horlogeJeu.vitesse();
/* le joueur est-il la ? pas de raid ni de voleur s'il n'a rien touche depuis 3 vraies minutes : on ne se fait pas piller en son absence */
let derniereAction = Date.now(); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, () => { derniereAction = Date.now(); }, { passive: true }));
const joueurPresent = () => Date.now() - derniereAction < 180000 && !document.hidden && lieu === 'ferme'; /* au Casino, a l'Arene, sur l'ile des boss : pas de raid */
let raidAnnonce = null;
/* LA SIMU VSA, UNE SEULE REGLE (17/10/2026, « trop aleatoire, je vois pas la limite », Mathieu) : elle suit ta vague, de la 20e (la premiere simu, niveau 20)
   a la 70e. 4 voleurs, un de plus toutes les 5 vagues, 12 au plus (vague 60), un sur trois sur Dragodinde ; 40 PV + 12 par vague a pied, le double monte. */
/* LA VERSION DEV DES SIMUS VSA (15/11/2026, « en version dev d'abord », Mathieu, au formulaire) : les voleurs malins, leur vie par palier, leur butin et le Brassard VSA
   ne valent que dans le mode test de Mathieu (MODE_TEST) ; pour les joueurs, tout reste comme avant. Pour les sortir : vsaDev = () => true */
const VSA_SORTI = true; /* (sorti aux joueurs le 15/11/2026 au soir, « oui, aux joueurs », Mathieu, pour avoir leurs retours) */
const vsaDev = () => VSA_SORTI || !!MODE_TEST;
const vagueSimu = () => (vsaDev() ? Math.max(20, (MODE_TEST && ETAT_TEST.n) || S_.vague.num) : /* (en mode test : la vague choisie dans le panneau, pour essayer chaque palier) */ Math.max(20, Math.min(9 * VAGUES_PALIER, S_.vague.num))); /* (version dev, 15/11/2026 : la simu suit de nouveau ta vague au-dela de la 90, « pareil entre le palier 9 et 10 », Mathieu ; bloquee a la 90 depuis le 12/11) */ /* (12/11/2026 : la simu VSA reste a la vague 90 au plus, comme avant l'ouverture de la foret ; une simu sur les vagues 91 a 100 n'a jamais ete jouee) */
const NIV_PARACHUTE = 80, PARACHUTISTES = 2; /* (le Parachutiste de VSA, des le niveau 80 du perso, 06/11/2026) */
/* VSA qui continue de monter de la vague 60 a la 90 (06/11/2026, « entre la 60 et la 90, 100 PV de plus sur les mecs c'est pas un gros changement, c'est bof », Mathieu) :
   12 voleurs a la 60 puis +1 toutes les 5 vagues (18 a la 90, un tiers a dos de Dragodinde) ; Demenageurs 1 a la 30, 2 a la 50, 3 a la 70, 4 a la 85 ;
   parachutistes 2 au niveau 80, 3 au 85, 4 au 90 ; vie +20 par vague au lieu de +12 a partir de la 60 */
const parachutistesSimu = () => { const l = niveau(S_.xp); return l >= 90 ? 4 : l >= 85 ? 3 : l >= NIV_PARACHUTE ? PARACHUTISTES : 0; };
/* LES VOLEURS MALINS (15/11/2026, « revoir les simus VSA a partir du niveau 80, elles sont trop simples », Mathieu ; au formulaire : « nouveaux voleurs malins »,
   et viser « la moitie s'echappe » quand on ne joue pas) : des le niveau 80 du perso, une partie des voleurs a pied devient des Fumigenes et des Saboteurs
   (19-raids.js) ; meme nombre de voleurs, meme vie. Mesure avant : 1 voleur sur 23 s'echappait sans jouer (Rorschach, Cra 95) */
const NIV_MALINS = 80, MALINS = [[90, 5, 5], [85, 5, 5], [80, 4, 4], [70, 1, 2]]; /* (1 Fumigene et 2 Saboteurs des le niveau 70, « rajoute 2 saboteurs », puis « rajoute 1 fumigene en plus », Mathieu, 15/11/2026 : sans jouer, 2 voleurs sur 19 s'enfuyaient chez Yannick, Osa 79) */ /* (5 Saboteurs au lieu de 6 des le niveau 90, « un chouille dur », 15/11/2026) */ /* (niveau du perso, Fumigenes, Saboteurs) */
const malinsSimu = () => { if (!vsaDev()) return { fumigenes: 0, saboteurs: 0 }; const l = niveau(S_.xp), m = MALINS.find(([n]) => l >= n); return m ? { fumigenes: m[1], saboteurs: m[2] } : { fumigenes: 0, saboteurs: 0 }; };
const tailleSimu = () => { const v = vagueSimu(), nb = Math.min(16, 4 + Math.floor((v - 20) / 5)); return { v, nb, montes: Math.floor(nb / 3), demenageurs: v >= 75 ? 3 : v >= 50 ? 2 : v >= 30 ? 1 : 0, /* (un peu adouci le 06/11/2026, « peut-etre un peu too much » : 16 voleurs et 3 Demenageurs au plus, au lieu de 18 et 4) */ parachutistes: parachutistesSimu(), fumigenes: malinsSimu().fumigenes, saboteurs: malinsSimu().saboteurs }; }; /* (les Demenageurs en plus des voleurs, 19/10/2026) */
/* LA VIE DES VOLEURS PAR PALIER (15/11/2026, « a partir du 80, +20 % de PV par rapport au 70, et pareil entre le palier 9 et 10 », Mathieu, au formulaire) : la regle
   d'avant jusqu'a la vague 70 (920 PV a pied), puis +20 % tous les 10 vagues, en continu : 1 104 a la 80, 1 325 a la 90, 1 590 a la 100 */
const VIE_VSA_PALIER = 1.2, pvSimuBase = (v) => 40 + 12 * v + 4 * Math.max(0, v - 60);
const pvSimu = (monte) => { const v = vagueSimu(), b = v <= 70 || !vsaDev() ? pvSimuBase(v) : pvSimuBase(70) * Math.pow(VIE_VSA_PALIER, (v - 70) / 10); return Math.round(b * (monte ? 2 : 1)); }; /* (+16 par vague des la 60, 06/11/2026 ; +20 le temps d'un essai, juge trop dur) */
