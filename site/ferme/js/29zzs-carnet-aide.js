'use strict';
/* LE CARNET DE PEPITO A PORTEE DE MAIN (09/12/2026, idee de Kazz relayee par Mathieu : « mettre une petite icone (i) quand t'es sur une interface pour
   re-ouvrir plus rapidement le tips du carnet de Pepito, quand on veut re-checker des infos sur un menu specifique », « le carnet de Pepito fait deja bien
   le taf, il est juste bien cache »).
   - Dans le titre d'une fenetre qui a sa lecon dans le carnet (HDV, Ameliorer, grange, Gelière, Arene...), un rond « ? » ouvre cette lecon par-dessus la
     fenetre (elle reste ouverte derriere), qu'elle ait deja ete vue ou non.
   - Dans le cadre « Objectif de Pepito », un lien « carnet » a cote de « masquer » ouvre le carnet entier (avant : Options seulement). */
const AIDE_LECONS = { hdv: 'hdv', amelio: 'amelio2', construire: 'construire', grange: 'grange', perso: 'perso', decos: 'amenager', terrain: 'agrandir',
  vagues: 'boss', ulti: 'ulti', pots: 'vie', geliere: 'geliere', arene: 'arene', tour: 'tours', enclos: 'elevage', defis: 'defis', bestiaire: 'bestiaire',
  montgolfiere: 'voyages', casino: 'casino', ileboss: 'ileboss', forge: 'runes', gardien: 'gardien', graines: 'graines', planter: 'cultures', puits: 'eau',
  epouvantail: 'tofus', voliere: 'tofus', leurre: 'wabbits',
  /* (« rajoute-le a tout ce qui manque sur le jeu », « faut laisser la possibilite d'avoir des infos », Mathieu, 09/12/2026 : les fenetres voisines d'une lecon existante) */
  tofu: 'tofus', parcelle: 'cultures', coffre: 'defis', 'ile-ressources': 'ileboss', 'ileboss-fin': 'ileboss', 'arene-fin': 'arene', 'vague-fin': 'victoire', entracte: 'boss',
  'feu-tour': 'tours', 'forge-choix': 'runes', 'forge-confirme': 'runes', course: 'casino', machine: 'casino', roulette: 'casino', blackjack: 'casino', bar: 'casino', salle: 'casino', ardoise: 'casino',
  /* (les pages ecrites pour elles, LECONS_AIDE plus bas) */
  atelier: 'atelier', contacts: 'contacts', concasseur: 'concasseur', eveil: 'eveil', 'fusion-pieces': 'eveil', calendrier: 'calendrier', 'boost-temps': 'sablier',
  'jour-nuit': 'nuit', chateau: 'chateau', reliques: 'reliques', bananier: 'bananier', batpv: 'batiments', 'labo-prepa': 'labo', 'labo-prepa-groupe': 'labo', 'porte-labo': 'labo', 'donjon-fin': 'labo' };
{ const ouvrirModale0 = ouvrirModale; ouvrirModale = function (nom, html) {
    const r = ouvrirModale0.apply(this, arguments);
    try { const id = AIDE_LECONS[nom], L = id && typeof LECONS !== 'undefined' && LECONS.find((x) => x.id === id), h = L && document.querySelector('#carte > h2');
      if (h && !h.querySelector('[data-aide-lecon]')) { const f = h.querySelector('[data-fermer]');
        const b = document.createElement('button'); b.type = 'button'; b.className = 'aide-lecon'; b.dataset.aideLecon = id; b.textContent = '?';
        b.setAttribute('aria-label', 'Le carnet de Pépito : ' + L.titre); b.dataset.info = 'Le carnet de Pépito : ' + L.titre; h.insertBefore(b, f || null); } } catch (e) { /* rien */ }
    return r; }; }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-aide-lecon]'); if (!b) return; e.stopPropagation(); ouvrirLecon(b.dataset.aideLecon, true); }, true);
document.head.insertAdjacentHTML('beforeend', '<style id="style-aide-lecon">'
  + '#carte > h2 .aide-lecon{margin-left:auto;margin-right:8px;flex:none;width:28px;height:28px;border-radius:50%;border:2px solid var(--bord);background:#f2b630;color:#2a1c08;font:400 1.05rem/1 var(--f-titre);cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 2px 0 var(--bord)}'
  + '#carte > h2 .aide-lecon:hover{filter:brightness(1.08)} .objectif .tete .tete-liens{margin-left:auto;display:flex;gap:10px;align-items:center} .objectif .tete .tete-liens button{margin-left:0}'
  + '</style>');

/* LES PAGES EN PLUS (09/12/2026, « rajoute-le a tout ce qui manque sur le jeu », « faut laisser la possibilite d'avoir des infos », Mathieu) : une lecon pour
   chaque fenetre qui n'en avait pas (l'atelier, les contacts, l'autel de l'eveil, le concasseur, le calendrier, le sablier, le jour et la nuit, le chateau,
   le laboratoire...). Ce sont des pages d'aide : Pepito ne les propose jamais de lui-meme (quand : jamais), elles se lisent par le « ? » de leur fenetre et
   dans le carnet, ouvertes d'office. Le carnet (31-pepito.js) se charge apres ce fichier : elles y sont ajoutees une fois la page chargee. */
const LECONS_AIDE = [ /* (relues dans le code le 09/12/2026 : chiffres de 02-donnees.js, 03-equipements.js, 27g, 29e, 29zq, 29zzb, 29zzk, 14i, 29p, 13-batiments-pv.js, 29c/29zu/29zzi) */
  { id: 'atelier', titre: 'L’atelier', ico: 'atelier', resume: 'Fabriquer avec les ressources de ta grange.',
    pages: [() => `L’<em>atelier</em> se construit au <em>niveau 90</em> pour 300 000 kamas (HDV, onglet Construire). À l’établi, tu fabriques des objets avec les ressources de ta grange, parfois avec des kamas en plus.`,
      () => `<em>Pour les vagues</em> : ${sansAcier() ? '' : 'les carreaux d’acier (dégâts doublés, ils traversent le premier monstre ; seule la baliste, l’arbalète niveau 6, les tire), '}le bouclier de carapace (20 % de la vie de ta grange en plus, pour une vague) et les pièges à dents (fabriqués en stock, posés avant la vague depuis la colonne Défense : le monstre pris reste coincé jusqu’à sa mort, un boss 2 s ; un piège sert une fois).`,
      () => `<em>Pour la ferme</em> : la torche et la lanterne UV (la nuit, les cultures des 12 cases autour poussent à pleine vitesse), le charbon de bois pour la tour à filets, la poudre d’os (un champ qui pousse va 50 % plus vite jusqu’à la récolte), le bouclier anti-VSA et l’armure du gardien.`,
      () => `Chaque recette montre ce qu’il faut et ce que tu as en stock. Quand deux ressources sont au choix, la première sert tant que tu en as assez. ` + (lotsMoinsChers() ? `Les boutons <em>×5</em> et <em>×10</em> apparaissent quand tu peux en faire autant d’un coup : en lot, ça coûte moins cher (10 % de ressources en moins par 5, 20 % par 10).` : `Le bouton <em>×5</em> apparaît quand tu peux en faire 5 d’un coup.`)] },
  { id: 'contacts', titre: 'Tes contacts et ton groupe', ico: 'barre-contacts', resume: 'Tes amis, les demandes, le groupe pour le laboratoire.',
    pages: [() => `Le bouton <em>Contacts</em>, en bas de l’écran, sert à retrouver tes amis : ajoute quelqu’un avec son pseudo exact (le tien est affiché, pour le donner), accepte ou refuse les demandes, et vois qui est en ligne. 50 amis au plus.<br><br>Pour écrire à un ami, touche la bulle orange à côté de son nom : vos <em>messages</em> s’affichent en bas à gauche de l’écran, et il les trouve en revenant s’il n’est pas là.`,
      () => `Le <em>groupe</em> : crée-le dans l’onglet Groupe, puis invite tes amis, 5 joueurs au plus. Chacun clique sur « Je suis prêt ». Si le chef part, le membre le plus ancien prend sa place.`,
      () => `Le groupe sert au <em>laboratoire du Docteur Wabbenstein</em> et à l’<em>Arène de Noël</em> (dès le niveau 80) : le chef lance la partie quand tout le monde est prêt, sur sa ferme et hors combat. Fermer le jeu te fait quitter le groupe au bout de quelques minutes ; recharger la page, non.`] },
  { id: 'concasseur', titre: 'Le concasseur', ico: 'concasseur', resume: 'Broyer tes pièces contre des runes.',
    pages: [() => `Le <em>concasseur</em> (niveau 100, 600 000 kamas, HDV onglet Construire) broie les pièces de ton sac en échange de runes.`,
      () => `Une pièce normale : 1 chance sur 40 de donner une <em>rune de forgemagie</em>, 1 sur 100 une <em>rune parfaite</em>. Une pièce rare ★ donne une rune de forgemagie à coup sûr, et 1 chance sur 5 une rune parfaite. Sous le niveau 60, les chances sont divisées par deux.`,
      () => `Les légendaires ne se broient pas : elles servent à l’éveil. Les pièces que tu portes ne sont pas proposées. « Concasser toutes les normales » vide ton sac d’un coup, après confirmation.`] },
  { id: 'eveil', titre: 'L’éveil et la fusion', ico: 'eveil', resume: 'Faire monter un légendaire, rendre une pièce rare.',
    pages: [() => `Le <em>sanctuaire de l’éveil</em> (niveau 100, 600 000 kamas) fait monter tes légendaires. Pose la pièce au centre et son double exact (même pièce, même boss) dans l’offrande : elle gagne <em>10 niveaux</em> et les stats du palier suivant, en gardant son jet.`,
      () => `Le double est détruit, mais ses cristaux runiques passent sur la pièce gardée (200 % au plus). Si le double a un meilleur jet, le jeu te le dit et propose de les échanger. Chaque éveil coûte plus cher : ${[0, 1, 2, 3, 4, 5].map((n) => fmt(prixEveil(n))).join(', ')} kamas, puis ${fmt(prixEveil(6) - prixEveil(5))} de plus à chaque fois.`,
      () => `L’onglet <em>Fusion</em> : pose une pièce, le jeu prend dans ton sac les 9 autres exemplaires normaux aux moins bons jets. Pour ${typeof cc2Actif === 'function' && cc2Actif() ? '15 000 kamas par palier de la pièce (150 000 au palier 10)' : '50 000 kamas'}, ta pièce devient <em>rare ★</em> (stats +50 %) et garde son jet.`] },
  { id: 'calendrier', titre: 'Le calendrier de l’Avent', ico: 'calendrier-avent', resume: 'Une case par jour en décembre.',
    pages: [() => `En décembre, le <em>calendrier de l’Avent</em> (en haut de l’écran) ouvre une case par jour : le 2, la case 2. Une case qui n’est pas ouverte le jour même est <em>perdue</em>.`,
      () => `Les coffres et les bons vont dans ton sac (fiche Perso) : ouvre-les quand tu veux. Un bon donne de l’XP ou de la Prospection en plus pendant 24 vraies heures ; deux bons pareils gardent le meilleur pourcentage et additionnent leur durée. Les kamas des cases suivent ton niveau.`] },
  { id: 'sablier', titre: 'Le sablier', ico: 'hud-sablier', resume: 'La vitesse du temps, ton boost x2 de 48 h.',
    pages: [() => `Le <em>sablier</em>, en haut de l’écran, montre la vitesse du temps de ta ferme. Ton bon de boost (un cadeau de la bêta, un par compte) la passe à <em>x2 pendant 48 vraies heures</em>, même quand tu ne joues pas.`,
      () => `Pendant le boost, les cultures, les Bouftous, les Tofus, la préparation des vagues et les simus VSA vont deux fois plus vite. Les combats gardent leur vitesse. Un seul boost à la fois.`] },
  { id: 'nuit', titre: 'Le jour et la nuit', ico: 'hud-lune', resume: 'La nuit après la vague 90, les cultures, la lanterne UV.',
    pages: [() => `Après la vague 90, ta ferme connaît <em>le jour et la nuit</em>. De la vague 91 à la 100, il fait nuit tout le temps. À partir de la 101, la nuit va de <em>18 h à 7 h</em> (heure de Paris), pour tout le monde, à l’heure réelle.`,
      () => `La nuit, une culture pousse <em>deux fois moins vite</em>. Sous une <em>lanterne UV</em> (fabriquée à l’atelier), les cultures des 12 cases autour poussent à pleine vitesse. La Noctiflore, elle, pousse à pleine vitesse la nuit et deux fois moins vite le jour.`,
      () => `Le soleil ou la lune, en haut de l’écran, dit combien de temps il reste avant le changement. Les lampes et les lumières des bâtiments éclairent, mais ne changent rien aux cultures ni aux monstres.`] },
  { id: 'chateau', titre: 'Le château', ico: 'grange', resume: 'Le niveau 6 de la grange : grange et tours réunies.',
    pages: [() => `Le <em>château</em> est le niveau 6 de ta grange : niveau 80, 500 000 kamas, et tes <em>4 tours de défense au niveau ${(typeof tsIci === 'function' && tsIci()) ? 50 : 5}</em>. La grange et les 4 tours se réunissent en un château de 5 × 5 cases.`,
      () => `Choisis sa place : il faut 5 × 5 cases d’herbe à la même hauteur (la grange et les tours comptent comme libres). Il a 12 000 points de vie ${(typeof tsIci === 'function' && tsIci()) ? 'et tes 4 tours y gardent leur niveau et leurs spécialisations' : 'et ses 4 tours tirent comme des tours de niveau 6'}. Tu peux le déplacer et le tourner avec Aménager.`] },
  { id: 'reliques', titre: 'Les reliques', ico: 'relique-marees', resume: 'Les sphères runiques et leur effet en combat.',
    pages: [() => `La case <em>Relique</em>, ronde, à droite de l’arme dans ta fiche, porte une sphère runique : pas de stats, mais un effet en combat. Une seule à la fois, et pas pendant un combat.`,
      () => `La <em>Sphère des Marées</em> : une bulle d’eau absorbe un coup entier, puis se reforme (8 s pour le Iop, 12 s pour les autres classes). La <em>Sphère de la Couvée</em> : une grenouille crache sur le monstre le plus proche, pour 20 % de tes dégâts, à ta vitesse d’attaque.`,
      () => `Elles tombent rarement sur les boss des vagues 105 et 110 (2 %, 4 % en revanche difficile), jamais sur l’île des boss ni à l’Arène. Une sphère que tu as déjà ne retombe pas.`] },
  { id: 'bananier', titre: 'Le bananier', ico: 'bananagrume', resume: 'Un arbre qui redonne des Bananagrumes.',
    pages: [() => `Le <em>bananier</em> (graine de Bananagrume, niveau 80) se plante comme une culture, <em>3 au plus</em>. Il met environ 3 h 30 à donner sa première grappe (moins avec l’Engrais).`,
      () => `Après la récolte, il reste en place et repousse : chaque grappe suivante arrive en un peu plus de la moitié du temps et donne 2 Bananagrumes. Mangée avant un combat, la Bananagrume fait recharger tes sorts 20 % plus vite. « Arracher » vide le champ : il faudra replanter.`] },
  { id: 'batiments', titre: 'Les bâtiments abîmés', ico: 'marteau', resume: 'La vie des bâtiments en vague, les réparations.',
    pages: [() => `Pendant les vagues, certains monstres <em>cassent tes bâtiments</em> (grange, volière, puits, épouvantail, tours, forgemagie, atelier, concasseur, sanctuaire, tour à filets) jusqu’à ce que tu viennes les taper. L’HDV ne s’abîme jamais, et les boss ne s’en prennent pas aux bâtiments.`,
      () => `Un bâtiment à 0 point de vie est <em>en ruine</em> et ne sert plus : sans grange, l’arbalète s’arrête et les voleurs de VSA prennent deux fois plus ; sans volière, plus de plumes ; sans puits, plus d’eau ; une tour en ruine ne tire plus.`,
      () => `Après la vague, touche le bâtiment (ou le marteau de sa barre de vie) pour le <em>réparer</em> : le prix suit la vie qui manque et ton niveau. Une ruine coûte 1,2 fois une réparation à rebâtir. Le bouclier de carapace ne protège que la grange ou le château.`] },
  { id: 'labo', titre: 'Le laboratoire', ico: 'ile-labo', resume: 'Le donjon du Docteur Wabbenstein, à plusieurs.',
    pages: [() => `Le <em>laboratoire du Docteur Wabbenstein</em> se fait <em>à plusieurs</em> : de 2 à 5 joueurs, tous au niveau 100. Crée un groupe dans Contacts, puis prends la montgolfière (carte des vents). Le chef lance quand tout le monde est prêt.`,
      () => `Avant de partir, mange et bois tes pots : ils tiennent toute la partie. Sur l’île, des camps de mutants et des patrouilles ; la tour est fermée, à toi de trouver comment l’ouvrir. Dans la tour, 5 salles, et le Docteur tout en haut.`,
      () => `Tu as 3 potions de soin offertes (touche H, 40 % de ta vie), plus une par chef de camp ou spécimen abattu. Une fiole de soin apparaît dans chaque salle finie. À terre, un allié qui reste 3 s à côté de toi te relève.`,
      () => `Les coffres des boss tombent au sol : marche dessus. Ce que tu ramasses est à toi, même en cas de défaite. Chaque coffre se prend <em>3 fois par semaine</em> (du samedi au vendredi), et le coffre du laboratoire va à tes 3 premières victoires de la semaine.`] },
];
function aideInstaller() {
  if (aideInstaller.fait || typeof LECONS === 'undefined') return; aideInstaller.fait = true;
  LECONS_AIDE.forEach((L) => { L.aide = true; L.quand = () => false; if (!LECONS.some((x) => x.id === L.id)) LECONS.push(L); });
  if (typeof ouvrirCarnet === 'function') { const ouvrirCarnet0 = ouvrirCarnet; ouvrirCarnet = function () { try { const v = leconsVues(); LECONS.forEach((L) => { if (L.aide) v[L.id] = true; }); } catch (e) { /* rien */ } return ouvrirCarnet0.apply(this, arguments); }; }
}
document.addEventListener('DOMContentLoaded', aideInstaller);
