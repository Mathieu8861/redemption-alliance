'use strict';
/* LE PALIER 12 : SES DEUX PANOPLIES, SES RESSOURCES (23/12/2026, « commence a faire les items aussi », « plusieurs versions, on choisira ce qu'on prend », Mathieu).
   A L'ESSAI, sur son seul compte (P12_LA, 02-donnees.js) : pour les joueurs, ce fichier ne fait rien.
   - le Couverclard (tank au contact) tombe sur les rats a bougies et le rat pale ; la Mechecourte (degats a distance) sur les rats a explosifs et le rat sombre.
     Leurs pieces et leurs bonus : 03-equipements.js. Ici, ce que les bonus font en combat :
       Couverclard : Parade (toutes les 8 s, le premier coup recu est reduit de 60 %), Riposte (apres une Parade, le coup suivant fait +40 %) ;
       Mechecourte : Meche (une attaque de base sur huit explose : 60 % de ses degats sur 1,5 case autour du monstre).
   - la coiffe et la cape ont chacune TROIS DESSINS, A, B et C : on choisit dans le mode test (Ton perso) ; lookP12 donne la cle au perso (coiffes-squelette.js,
     capes-squelette.js) et l'icone suit ;
   - deux ressources : la Cire de cave et la Suie grasse. */
if (P12_LA) {
  const P12_COMBAT = { paradeCd: 8, riposteDuree: 6, mecheTous: 8, mecheCases: 1.5 };
  const COUV = ['rongemiette', 'couverclard', 'colporat', 'lanterneux', 'vieilleMoustache', 'chauveSuif', 'rouillard', 'empilerat', 'siffleronge', 'gratteFond', /* (23/12/2026 : le clan des bougies ; l'autre, celui des explosifs, comme leurs modeles) */ 'ratacire', 'ratacireB', 'ratacireC'],
    MECH = ['crachenoyau', 'mechecourte', 'kamirat', 'fouillard', 'fiolard', 'boulonneur', 'bouillotard', 'tambourrat', 'grappinard', 'taillegouttiere', 'blattarde', 'ratasuie', 'ratasuieB', 'ratasuieC'];
  /* les ressources, dans la grange et a l'HDV comme la Tourbe (29e-combustible.js) */
  PAR_ID.cire_cave = { id: 'cire_cave', nom: 'Cire de cave', prix: 560, xp: 0 }; PAR_ID.suie_grasse = { id: 'suie_grasse', nom: 'Suie grasse', prix: 560, xp: 0 };
  COUV.forEach((k) => { if (MONSTRES[k]) { MONSTRES[k].pano = 'couverclard'; MONSTRES[k].res = 'cire_cave'; } });
  MECH.forEach((k) => { if (MONSTRES[k]) { MONSTRES[k].pano = 'mechecourte'; MONSTRES[k].res = 'suie_grasse'; } });
  RES_PALIER.push(['cire_cave', 'suie_grasse']);
  const ouvrirRes12 = () => { ['cire_cave', 'suie_grasse'].forEach((id) => { const t = PAR_ID[id]; if (VENDABLES.includes(t)) return;
    [RES_MONSTRES, VENDABLES].forEach((L) => { const i = L.indexOf(PAR_ID.brassard_vsa); L.splice(i >= 0 ? i : L.length, 0, t); }); if (S_ && S_.cours && !S_.cours[id]) S_.cours[id] = 1; }); };
  if (SORTIE_P12_TOUS) ouvrirRes12();
  { const entrer12 = entrerModeTest; entrerModeTest = function () { const r = entrer12.apply(this, arguments); if (MODE_TEST) ouvrirRes12(); return r; }; }
  /* la suie et la cire brulent bien : un charbon pour la tour a filets, sans kamas (29e-combustible.js) */
  RECETTES_DEV_ATELIER.push({ id: 'charbon_suie', nom: 'Charbon de suie', donne: 10, stock: 'charbon', il: [['suie_grasse', 3], ['cire_cave', 2]], ico: 'charbon-bois', minuscule: 'charbons de bois',
    apres: '. Verse-les dans ta tour à filets : touche-la.', desc: 'De la suie des Sous-sols liée à la cire : le même feu que le charbon de bois pour ta tour à filets, sans dépenser un kama.' });

  /* ---- les bonus en combat (une fois par combat : l'equipement ne change pas en plein combat) ---- */
  const p12 = () => { if (!combat) return {}; if (!combat.p12b) { const c = caracs(); combat.p12b = { parade: c.parade, riposte: c.riposte, meche: c.meche, n: 0, cd: 0, rip: 0 }; } return combat.p12b; };
  const dire12 = (txt, dy) => { if (!paysanMesh) return; const p = paysanMesh.position; chiffre(txt, new T.Vector3(p.x, p.y + dy, p.z), 'perso'); };
  const blesserP12 = blesser; blesser = function (mo, n, gros, src) {
    if (src != null || !combat || combat.fin || !mo || mo.etat !== 'actif' || !(n > 1)) return blesserP12.apply(this, arguments);
    const B = p12(), base = SRC_DEG === 'Coups automatiques'; let explose = false;
    if (B.riposte && B.rip > 0 && coupDirectP11()) { B.rip = 0; n = Math.round(n * (1 + B.riposte / 100)); dire12('Riposte !', 2.1); }
    if (B.meche && base && !B.dedans) { B.n++; if (B.n >= P12_COMBAT.mecheTous) { B.n = 0; explose = true; } }
    const x = mo.x, z = mo.z, r = blesserP12.call(this, mo, n, gros, src);
    if (explose && combat && !combat.fin) { const deg = Math.max(1, Math.round(n * B.meche / 100)), s0 = SRC_DEG; B.dedans = true; SRC_DEG = 'Mèche';
      try { combat.monstres.slice().forEach((m) => { if (m !== mo && m.etat === 'actif' && Math.hypot(m.x - x, m.z - z) <= P12_COMBAT.mecheCases * S + (m.r || 0)) blesserP12(m, deg, false); }); } finally { SRC_DEG = s0; B.dedans = false; }
      const y = solA(x, z); boule(x, y + 0.7, z, 1.1, ['#ffb347', '#ff7a1e'], true); onde(x, y + 0.06, z, P12_COMBAT.mecheCases * S, '#ffb347', 0.35); }
    return r;
  };
  const blesserPersoP12 = blesserPerso; blesserPerso = function (n, mo) {
    if (!combat || combat.fin) return blesserPersoP12.apply(this, arguments); const B = p12();
    if (B.parade && !(B.cd > 0) && n > 1) { const r = blesserPersoP12.call(this, Math.max(1, Math.round(n * (1 - B.parade / 100))), mo);
      if (r) { B.cd = P12_COMBAT.paradeCd; dire12('Parade !', 2.4); if (B.riposte) B.rip = P12_COMBAT.riposteDuree; const p = paysanMesh.position; onde(p.x, p.y + 0.9, p.z, 0.9, '#ffd9a0', 0.3); } return r; }
    return blesserPersoP12.apply(this, arguments);
  };
  effets.push((dt) => { if (combat && combat.p12b) { const B = combat.p12b; if (B.cd > 0) B.cd -= dt; if (B.rip > 0) B.rip -= dt; } return false; });
  Object.assign(TUILE_CARAC, { parade: ['bouclier', '#b87a3a'], riposte: ['degats', '#b87a3a'], meche: ['rage', '#e07c0a'] }); SPE_FICHE.push('parade', 'riposte', 'meche');
  Object.assign(AIDE_STAT_PIECE, { parade: 'Toutes les 8 s, le premier coup que tu reçois est réduit de ce pourcentage.', riposte: 'Après une Parade, ton coup suivant (dans les 6 s) fait ce pourcentage de dégâts en plus.', meche: 'Une attaque de base sur huit explose : ce pourcentage de ses dégâts aux monstres à moins de 1,5 case de ta cible.' });

  /* ---- les trois dessins de chaque coiffe et de chaque cape ---- */
  const LOOKS_CLE = 'ferme-p12-dessins-2', LOOKS = (() => { try { return JSON.parse(localStorage.getItem(LOOKS_CLE)) || {}; } catch (e) { return {}; } })(), COURT = { couverclard: 'couv', mechecourte: 'mech' },
    CHOIX = { 'couverclard-coiffe': 'B', 'couverclard-cape': 'A', 'mechecourte-coiffe': 'B', 'mechecourte-cape': 'B' }, /* (les choix de Mathieu, 23/12/2026 : le chaudron avec la cire pour les rats clairs, la capuche de rat avec le rodeur pour les rats sombres) */
    ECHANGE = { 'couverclard-cape-A': 'mechecourte', 'mechecourte-cape-A': 'couverclard' }; /* (la cape de cire, dessinee pour le Mechecourte, passe au Couverclard, et la rondache fait le chemin inverse : fichiers et icones gardent leur nom) */
  const source = (pano, emp, l) => ECHANGE[pano + '-' + emp + '-' + l] || pano;
  const lettre = (pano, emp) => { const l = LOOKS[pano + '-' + emp]; return 'ABC'.includes(l || '-') ? l : CHOIX[pano + '-' + emp] || 'A'; };
  window.lookP12 = (pano, emp) => { if (!COURT[pano]) return ''; const l = lettre(pano, emp); return 'p12' + COURT[source(pano, emp, l)] + (emp === 'coiffe' ? l.toLowerCase() : l); };
  Object.keys(COURT).forEach((pano) => ['coiffe', 'cape'].forEach((emp) => [pano + '-' + emp, pano + '-' + emp + '-rare'].forEach((id) => { if (OBJETS[id]) Object.defineProperty(OBJETS[id], 'icone', { enumerable: true, configurable: true, get: () => 'obj-' + source(pano, emp, lettre(pano, emp)) + '-' + emp + '-' + lettre(pano, emp).toLowerCase() }); })));
  const DESSINS = { 'couverclard-coiffe': ['Coiffe du Couverclard', ['Le couvercle', 'Le chaudron', 'Le heaume']], 'couverclard-cape': ['Cape du Couverclard', ['La cire', 'La laine à carreaux', 'La livrée']],
    'mechecourte-coiffe': ['Coiffe du Mèchecourte', ['Le chapeau à bougies', 'La capuche de rat', 'Le bonnet d\'artificier']], 'mechecourte-cape': ['Cape du Mèchecourte', ['La rondache', 'Le rôdeur', 'L\'artificier']] };
  window.panneauP12 = () => '<div class="hdv-section">Les pièces du palier 12</div><p class="hdv-aide">Les deux panoplies des Sous-sols dans ton sac, au jet moyen. Chaque coiffe et chaque cape a trois dessins : choisis, ton perso change tout de suite.</p>' +
    '<div class="puces dev-groupes"><button class="btn discret" data-test-p12-sac>Me donner les 12 pièces du palier 12 et leurs armes</button></div>' +
    Object.entries(DESSINS).map(([k, [nom, titres]]) => { const [pano, emp] = k.split('-'), l = lettre(pano, emp); return '<p class="hdv-aide">' + nom + ' :</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 10px">' + ['A', 'B', 'C'].map((x, i) => '<button class="btn ' + (l === x ? 'kamas' : 'discret') + '" style="display:grid;justify-items:center;gap:2px;padding:6px 4px;margin:0;white-space:normal" data-test-p12-look="' + k + ':' + x + '"><img src="assets/icones/obj-' + source(pano, emp, x) + '-' + emp + '-' + x.toLowerCase() + '.png" alt="" style="width:84px;height:84px"><span>' + (l === x ? '✓ ' : '') + x + ' : ' + titres[i] + '</span></button>').join('') + '</div>'; }).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-test-p12-look]'); if (b && MODE_TEST) { const [k, l] = b.dataset.testP12Look.split(':'); LOOKS[k] = l; try { localStorage.setItem(LOOKS_CLE, JSON.stringify(LOOKS)); } catch (err) { /* (navigation privee) */ } if (modaleOuverte === 'mode-test') ouvrirModeTest(); return; }
    if (!e.target.closest('[data-test-p12-sac]') || !estAdmin() || !MODE_TEST || combat) return;
    const t = ARMES[classeDe()][0], L = [].concat(...['couverclard', 'mechecourte'].map((p) => EMPLACEMENTS.map(([em]) => p + '-' + em).concat('arme-' + t + '-' + p))).filter((id) => OBJETS[id]);
    L.forEach((id) => { const k = creerObjet(id); S_.jets[k] = Object.assign({}, OBJETS[id].stats); S_.sac[k] = 1; marquerNeuf(k); });
    const nMax = Math.max(...L.map((id) => OBJETS[id].niv || 0)), monte = niveau(S_.xp) < nMax; if (monte) S_.xp = seuil(nMax); vieAuMax(); rendreHaut();
    const nA = L.filter((id) => id.startsWith('arme-')).length; toast((L.length - nA) + ' pièces du palier 12 et ' + nA + ' armes dans ton sac, au jet moyen' + (monte ? ' ; te voilà niveau ' + niveau(S_.xp) : '') + '. Bouton Perso pour les voir.', 'or');
    if (modaleOuverte === 'mode-test') ouvrirModeTest();
  });
}
