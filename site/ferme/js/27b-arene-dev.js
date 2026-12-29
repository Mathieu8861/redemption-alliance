'use strict';
/* L'ARENE DEV (26/10/2026, « faudrait que tu me crees sur le cra un espace admin avec une arene.dev, un truc comme ca, visible que par moi, ou tu
   pourrais me faire tester les monstres en avant-premiere », Mathieu). Reservee a son compte (TESTEURS_ULTI, le meme que l'ulti libre), ouverte
   depuis les Options. Il choisit les monstres, leur nombre et leur vague, part a l'Arene : ils sortent des herses trois par trois, avec leur propre
   force (pas les regles de l'Arene). Rien ne se gagne ni ne se perd : ni XP, ni kamas, ni butin, ni record ; pas de ticket, de repas ni de potions ;
   sa vie d'avant est gardee. Les modeles des monstres a squelette (palier 9, Moon) ne se chargent qu'ici (chargerSquelettes). */
const estAdmin = () => compteTest() || TEST; /* (TEST : le jeu lance sur le PC, localhost ?test=1, 02-donnees.js ; « je fais comment pour activer le mode nuit en mode test ? », Mathieu, 11/11/2026 : l'Arene dev et le mode test s'y ouvrent aussi, sans compte. Jamais en ligne) */
const AVANT_PREMIERE = ['mereCrapaude', 'axolotl', 'triton', 'fouette', 'crapaud', 'tetard', 'cheneMou', 'ancestralMaudit', 'ancestral', 'abrakleur', 'arbreCollant', 'araknotron', 'abrakneSombre', 'abrakne', 'sombre', 'venerable', 'semeur', 'tronknyde', 'abraknyde', 'lemurienTiki', 'gorilleRoi', 'golemLune', 'tortueCorail', 'kannibJav', 'kannibSarbak', 'kannibArk', 'kannibTam', 'tortueBleue', 'tortueJaune', 'tortueRouge', 'tortueVerte', 'kannibEbil', 'moon', 'gorgouille', 'crocabulia', 'royal', 'cuirasse', 'bworker', 'craqLegendaire', 'waWabbit', 'koulosse', 'dragonCochon']; /* (31/10/2026, par Discord, « mets-moi tous les nouveaux boss dans l'arene que je teste » : les boss des paliers 1 a 8 aux sorts refaits) */ /* (la Gorgouille refaite, 30/10/2026 au soir : a tester ici) */ /* (Crocabulia, qui vole sur ses grandes ailes, 31/10/2026 : « le croca est pas dispo en arene », Mathieu) */
const GROUPES_DEV = {
  mare: { nom: 'La mare (saison des pluies)', liste: { tetard: 3, crapaud: 1, fouette: 1, triton: 1, axolotl: 1 } }, /* (13/11/2026 : les amphibiens de la saison des pluies, a tester ensemble ; la Mere Crapaude se lance seule) */
  foret: { nom: 'La Forêt des Abraknydes', liste: { abraknyde: 1, sombre: 1, venerable: 1, abrakne: 1, abrakneSombre: 1, araknotron: 1 } }, /* (08/11/2026 : la troupe du palier 10, a montrer ensemble) */
  troupe: { nom: 'La troupe', liste: { tortueJaune: 1, tortueRouge: 1, kannibJav: 1, kannibSarbak: 1, kannibArk: 1, kannibTam: 1 } },
  tortues: { nom: 'Les 4 Tortues', liste: { tortueBleue: 1, tortueJaune: 1, tortueRouge: 1, tortueVerte: 1 } },
  kannibouls: { nom: 'Les Kannibouls', liste: { kannibJav: 2, kannibSarbak: 2, kannibArk: 1, kannibTam: 1 } },
  ebil: { nom: 'Ebil et sa garde', liste: { kannibEbil: 1, kannibJav: 1, tortueBleue: 1, tortueVerte: 1 } },
  moon: { nom: 'Moon', liste: { moon: 1 } },
  wabbits: { nom: 'Les Wabbits', liste: { wabbitFonceur: 1, wabbitNoir: 1, wabbitSquelette: 1, woWabbit: 1, wabbitSorciere: 1, gwandWabbit: 1, waWabbit: 1 } }, /* (08/12/2026 : les Wabbits animes, a lancer avec « Nouvelle » choisie plus bas) */
  cochons: { nom: 'Les cochons du Repaire', liste: { donDorgan: 1, donDussAng: 1, porsalu: 1, sanglier: 1, sanglierFouisseur: 1, cochonFarle: 2, gorgouille: 1 } }, dragonCochonSeul: { nom: 'Le Dragon Cochon', liste: { dragonCochon: 1 } }, /* (09/12/2026 : le Dragon Cochon anime, a lancer avec « Nouvelle » des cochons) */ /* (09/12/2026 : refaits et animes, a lancer avec « Nouvelle » choisie plus bas) */
  koulosseSeul: { nom: 'Le Koulosse', liste: { koulosse: 1 } }, /* (09/12/2026 : ses deux propositions a l'essai, a choisir plus bas) */
  koalaks: { nom: 'Les Koalaks', liste: { koalakImmature: 1, koalakForestier: 1, koalakFossoyeur: 1, guerrierKoalak: 1, koalakFarouche: 1, mamaKoalak: 1, maitreKoalak: 1, dokAlako: 1, momieKoalak: 1, koalakGriotte: 1, koalakReinette: 1, koalakIndigo: 1, koalakCoco: 1, chevaucheurKoalakPied: 1, drakoalak: 1, chevaucheurKoalak: 1 } }, /* (09/12/2026 : les Koalaks refaits et animes, a lancer avec « Nouvelle » choisie plus bas) */
  chafers: { nom: 'Les Chafers', liste: { chafer: 2, fantassin: 2, gardien: 1, archer: 1, cuirasse: 1 } }, /* (09/12/2026 : les Chafers refaits et animes, a lancer avec « Nouvelle » choisie plus bas) */
  dragoeufs: { nom: 'Les Dragoeufs', liste: { dragBlanc: 2, dragNoir: 1, dragArdoise: 1, dragDore: 1 } }, /* (08/12/2026 : les Dragoeufs refaits et animes, a lancer avec « Nouvelle » choisie plus bas) */
  craqueleurs: { nom: 'Les Craqueleurs', liste: { craqueleur: 2, craqueboule: 2, craqLanceur: 1, craqCristal: 1, craqLegendaire: 1 } }, /* (17/11/2026, « je peux toujours pas lancer », Mathieu : les Craqueleurs refaits, a lancer en un clic) */
  bworks: { nom: 'La Horde des Bworks', liste: { bwork: 2, bworkArcher: 1, bworkMage: 1, bworkette: 1, bworker: 1 } }, /* (16/11/2026 : les Bworks refaits, a lancer en un clic avec « Nouvelle » choisie plus bas) */
  bossRefaits: { nom: 'Les boss refaits', liste: { royal: 1, cuirasse: 1, bworker: 1, craqLegendaire: 1, waWabbit: 1, koulosse: 1 } }, /* (31/10/2026, sorts refaits par Discord) */
  lesBoss: { nom: 'Les 9 boss', liste: { royal: 1, cuirasse: 1, bworker: 1, craqLegendaire: 1, crocabulia: 1, waWabbit: 1, koulosse: 1, dragonCochon: 1, moon: 1 } }, /* (01/11/2026, « mets-les tous en arène », Mathieu : un de chaque, dans l'ordre des paliers) */
  demiBoss: { nom: 'Les 5 demi-boss', liste: { gorgouille: 1, golemLune: 1, tortueCorail: 1, lemurienTiki: 1, kannibEbil: 1 } }, /* (le Gorille Roi n'en est plus un, 01/11/2026) */
  lemurien: { nom: 'Les Lémuriens', liste: { lemurienTiki: 3 } }, /* (28/10/2026, le premier monstre anime a la main) */
  nouveaux: { nom: 'Les 3 boss et la Tortue Corail', liste: { lemurienTiki: 1, gorilleRoi: 1, golemLune: 1, tortueCorail: 1 } }, /* (28/10/2026, les 4 dessins de Mathieu, des boss) */
};
const NB_DEV_MAX = 6;
let choixDev = null;
const etatDev = () => (choixDev = choixDev || { n: 81, liste: Object.assign({}, GROUPES_DEV.troupe.liste) });
function ouvrirAreneDev() {
  if (!estAdmin()) return;
  const E = etatDev(), total = Object.values(E.liste).reduce((a, k) => a + k, 0);
  const ligne = (t) => { const d = MONSTRES[t], k = E.liste[t] || 0; if (!d) return '';
    return '<div class="art">' + ico(d.icone) + '<div><b>' + d.nom + (d.boss ? ' <span class="puce">boss</span>' : '') + '</b><div class="desc">' + d.desc + '</div><div class="puces"><span class="puce">' + fmt(pvMonstre(t, E.n)) + ' PV</span><span class="puce">' + fmt(degMonstre(t, E.n)) + ' par coup</span><span class="puce">vitesse ' + String(vitesseMonstre(d)).replace('.', ',') + '</span></div></div>' +
      '<div class="act dev-nb"><button class="btn discret" data-dev-moins="' + t + '"' + (k ? '' : ' disabled') + '>−</button><b>' + k + '</b><button class="btn discret" data-dev-plus="' + t + '"' + (k < NB_DEV_MAX ? '' : ' disabled') + '>+</button></div></div>'; };
  ouvrirModale('arene-dev', rangerDev(entete('Arène dev') +
    '<p class="hdv-aide">Réservée à ton compte. Les monstres en avant-première sortent des herses de l\'Arène avec leur propre force. Rien ne se gagne ni ne se perd : ni XP, ni kamas, ni butin, ni record ; pas de ticket, de repas ni de potions ; tu rentres avec ta vie d\'avant.</p>' +
    '<div class="hdv-section">Les groupes</div><div class="puces dev-groupes">' + Object.entries(GROUPES_DEV).map(([id, g]) => '<button class="btn discret" data-dev-groupe="' + id + '">' + g.nom + '</button>').join('') + '<button class="btn discret" data-dev-groupe="vider">Vider</button></div>' +
    (() => { const T0 = E.tenue = E.tenue || {}, cl = classeDe(), bt = (attr, v, txt, on) => '<button class="btn ' + (on ? 'kamas' : 'discret') + '" data-' + attr + '="' + v + '">' + (on ? '✓ ' : '') + txt + '</button>', st = apercuEssai(E);
      return '<div class="hdv-section">Un boss seul</div><p class="hdv-aide">Il sort seul des herses, à la force de sa vague (entre parenthèses). Touche-le : le combat part tout de suite, avec l\'équipement et le niveau choisis plus bas.</p><div class="puces dev-groupes">' + bossDev().map(([t, n]) => '<button class="btn discret" data-dev-boss="' + t + '" data-dev-boss-n="' + n + '">' + MONSTRES[t].nom + ' (' + n + ')</button>').join('') + '</div>' +
        '<div class="hdv-section">Ton équipement pour le combat</div><p class="hdv-aide">Le temps du combat seulement : à la fin, tu retrouves ton vrai équipement et ton vrai niveau. La panoplie entière au jet moyen, avec l\'arme de ta classe de cette panoplie (sinon la tienne).</p><div class="puces dev-groupes">' + bt('dev-pano', '', 'Le tien', !tenueChoisie(E)) + PANOS.filter((x) => !x.cache).map((x) => bt('dev-pano', x.id, x.nom + ' (' + x.niv + ')', T0.pano === x.id)).join('') + '</div>' +
        '<p class="hdv-aide">Arme légendaire, à la place :</p><div class="puces dev-groupes">' + LEGENDAIRES.filter((x) => x.arme && OBJETS['leg-' + x.cle + '-' + ARMES[cl][0]]).map((x) => bt('dev-leg-arme', x.cle, OBJETS['leg-' + x.cle + '-' + ARMES[cl][0]].nom, T0.arme === x.cle)).join('') + '</div>' +
        '<p class="hdv-aide">Coiffe légendaire, à la place :</p><div class="puces dev-groupes">' + LEGENDAIRES.filter((x) => !x.arme && x.boss !== null && OBJETS['leg-' + x.cle]) /* (sans le Heaume du Dragon Cochon, qui ne tombe plus : un Heaume d'essai laisse sur soi deviendrait un Couperet au rechargement, 30-boucle.js) */.map((x) => bt('dev-leg-coiffe', x.cle, OBJETS['leg-' + x.cle].nom, T0.coiffe === x.cle)).join('') + '</div>' +
        '<p class="hdv-aide">Ton niveau pour le combat (jusqu\'à 110, celui des pièces du palier 11) :</p><div class="puces dev-groupes">' + bt('dev-niv', '', 'Le tien (' + niveau(S_.xp) + ')', !E.niv) + [90, 92, 94, 96, 98, 100, 101, 105, 110].map((l) => bt('dev-niv', String(l), 'Niveau ' + l, E.niv === l)).join('') + '</div>' +
        '<div class="hdv-aide"><b>Avec ce choix : ' + fmt(st.pvMax) + ' PV, ' + fmt(st.deg) + ' dégâts par coup</b></div>'; })() +
    "<div class=\"hdv-section\">Les vagues 91 à 100 : la Forêt des Abraknydes</div><p class=\"hdv-aide\">La vraie composition de chaque vague, à sa force (pas encore ouvertes aux joueurs). La 100 : la horde, puis l'Ancestral et sa garde, puis le Chêne Mou.</p><div class=\"puces dev-groupes\">" +
      Array.from({ length: 10 }, (_, i) => 91 + i).map((n) => '<button class="btn ' + (E.vague === n ? 'kamas' : 'discret') + '" data-dev-vague="' + n + '">' + n + '</button>').join('') + '</div>' +
    '<div class="hdv-section">La force des monstres : vague ' + E.n + '</div><div class="act dev-nb"><button class="btn discret" data-dev-n="-1"' + (E.n > 1 ? '' : ' disabled') + '>−</button><b>vague ' + E.n + '</b><button class="btn discret" data-dev-n="1"' + (E.n < 100 ? '' : ' disabled') + '>+</button></div>' +
    '<div class="hdv-section">Vitesse des animations de Moon</div><p class="hdv-aide">Les Kannibouls sont réglés à ×1,75 et les Tortues à ×1,25, comme tu l\'as choisi. Reste Moon : choisis celle qui te paraît juste, elle sera mise pour tout le monde.</p><div class="puces dev-groupes">' +
      [1, 1.25, 1.5, 1.75].map((x) => '<button class="btn ' + (VITESSE_ANIM === x ? 'kamas' : 'discret') + '" data-dev-vit="' + x + '">×' + String(x).replace('.', ',') + '</button>').join('') + '</div>' +
    /* (16/11/2026, « pas très clair le panneau, c'est un foutoir », Mathieu : les trois réglages « deux versions » regroupés dans un seul onglet, une ligne par famille) */
    '<div class="hdv-section">Les nouvelles versions</div><p class="hdv-aide">Une ligne par famille de monstres : choisis la version que tu verras au prochain combat (chez toi seulement).</p>' +
      [['bworker', 'Les Bworks', 'En jeu pour tous depuis le 16/11 : animés, rendu B, armes en main. « Ancienne » pour comparer, jusqu\'au prochain rechargement de la page.', 'data-dev-bworks', VERSION_BWORKS, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']].concat(STYLE_LA ? [['elancee', 'Notre style']] : []), 'bworks'],
        ['wabbit', 'Les Wabbits', 'En jeu pour tous depuis le 08/12 : les sept Wabbits animés, squelette fait main (pieds sans genou, grandes oreilles et queue animées, la Sorcière et le Wa dans leur robe). « Ancienne » pour comparer, jusqu’au prochain rechargement de la page.', 'data-dev-wab', VERSION_WAB3, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'wabbits'],
        ['don-dorgan', 'Les cochons du Repaire', 'En jeu pour tous depuis le 09/12 au soir : Don Dorgan, Don Duss Ang, Porsalu, les deux Sangliers et le Cochon de Farle tels qu’on les connaît, mais animés (trois squelettes faits main : debout, à quatre pattes, la larve). La Gorgouille et le Dragon Cochon aussi, avec leurs gestes à eux (groupe « Le Dragon Cochon » pour lui seul). « Ancienne » pour comparer, jusqu’au rechargement.', 'data-dev-co', VERSION_CO3, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'cochons'],
        ...(window.DCO_V2 ? [['dragon-cochon-v4', 'Le Dragon Cochon', 'Notre style (25/12) : la boue séchée en fines écailles, de petites ailes de dragon en peau de cochon. Mêmes dégâts, mêmes zones, mêmes délais que l’ancien. Chez toi seulement ; sur l’île, le titan garde l’ancien.', 'data-dev-dco', window.DCO_V2.version(), [['ancienne', 'Ancien'], ['ecailles', 'Notre style']], 'dragonCochonSeul']] : []), /* (25/12/2026, 27zh-dragon-cochon-v2.js) */
        ...(window.MOON_V2 && window.MOON_V2.choix ? [['moon', 'Moon', 'Le singe (24/12) : le dieu protecteur des Kannibouls. Il court à quatre pattes, son marteau dans le dos, et se redresse pour frapper ; son visage change selon le combat. Mêmes dégâts, mêmes zones, mêmes délais que l’ancien. Chez toi seulement.', 'data-dev-moon', window.MOON_V2.version(), [['ancienne', 'Ancien'], ['singe', 'Le singe']], 'moon']] : []), /* (24/12/2026, 27ze-moon-v2.js) */
        ['koulosse', 'Le Koulosse', 'La Montagne retenue le 09/12 : elle marche sur ses poings et fume une petite pipe ; même combat, même échelle que l’ancien. ' + (KOUL_MONTAGNE_POUR_TOUS ? 'En jeu pour tous ; « Ancien » pour comparer, jusqu’au rechargement.' : 'Les joueurs gardent l’ancien tant qu’elle n’est pas sortie.') + ' Le Chaman (calumet tenu comme un bâton) est gardé de côté.' + (window.KOUL_V2 ? ' La montagne qui fume (24/12) : refait dans le style des Bworks et des rats, chez toi seulement, même combat.' : ''), 'data-dev-koul', window.KOUL_V2 ? window.KOUL_V2.version() : VERSION_KOUL, [['ancienne', 'Ancien'], ['montagne', 'La Montagne'], ['chaman', 'Le Chaman (de côté)']].concat(window.KOUL_V2 ? [['elancee', 'La montagne qui fume']] : []), 'koulosseSeul'],
        ['koalak-forestier', 'Les Koalaks', 'En jeu pour tous depuis la nuit du 09/12 : les quatorze Koalaks d’origine, animés, tous leurs détails gardés (barbe et canne du Maître, paniers de fleurs, couronne du Dok...). Seul défaut corrigé : la pelle du Fossoyeur qui s’enfonçait sous le sol. Le Drakoalak et le Chevaucheur monté aussi, sur leur Dragodinde animée. « Ancienne » pour comparer, jusqu’au rechargement.', 'data-dev-koa', VERSION_KOA3, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'koalaks'],
        ['chafer', 'Les Chafers', 'En jeu pour tous depuis le 09/12 : les cinq Chafers refaits, squelette fait main (vrais genoux, armes en main, casques, capes et armure qui suivent), le Cuirassé plus effrayant avec ses cornes et sa lance d’os (2 cases). « Ancienne » pour comparer, jusqu’au rechargement.', 'data-dev-chf', VERSION_CHF3, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'chafers'],
        ['drag-blanc', 'Les Dragoeufs', 'En jeu pour tous depuis le 08/12 : refaits de zéro, grosse coquille sur la tête, squelette fait main (pattes sans genou, queue et ailes animées), l’Ardoise et le Doré en vol. « Ancienne » pour comparer, jusqu’au prochain rechargement de la page.', 'data-dev-drag', VERSION_DRAG, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'dragoeufs'],
        ['craqueleur', 'Les Craqueleurs', 'En jeu pour tous depuis le 17/11 : golems refaits, animés, yeux et runes lumineux, Craqueboule à quatre pattes. « Ancienne » pour comparer, jusqu\'au prochain rechargement de la page.', 'data-dev-craq', VERSION_CRAQ, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'craqueleurs'],
        ['crapaud', 'Les amphibiens', 'Versions du 15/11 : peau repeinte, Mère Crapaude bleu-vert, animés (la nouvelle : celle des joueurs).', 'data-dev-amphi', VERSION_AMPHI, [['ancienne', 'Ancienne'], ['nouvelle', 'Nouvelle']], 'mare'],
        ['abraknyde', 'La Forêt des Abraknydes', 'A : réaliste. B : aplats et contours, à la DA du jeu. Change aussi les monstres déjà en combat.', 'data-dev-version', VERSION_P10, [['A', 'A (réaliste)'], ['B', 'B (DA du jeu)']], 'foret']]
        .map(([ic, nom, txt, attr, cur, V, gr]) => '<div class="art">' + ico(ic) + '<div><b>' + nom + '</b><div class="desc">' + txt + '</div></div><div class="act">' + V.map(([v, l]) => '<button class="btn ' + (cur === v ? 'kamas' : 'discret') + '" ' + attr + '="' + v + '">' + l + '</button>').join('') + (gr ? '<button class="btn kamas" data-dev-essayer="' + gr + '">Essayer ▶</button>' : '') + '</div></div>').join('') + /* (« Essayer » : la famille lancee tout de suite, dans la version choisie ; le bouton Lancer restait grise a 0 monstre, 17/11/2026) */
    '<div class="hdv-section">Les monstres en avant-première</div>' + AVANT_PREMIERE.map(ligne).join('') +
    '<div class="act-bas"><small>' + total + ' monstre' + (total > 1 ? 's' : '') + '</small><button class="btn kamas" data-montgolfiere="lancerDev"' + (total ? '' : ' disabled') + '>Lancer</button></div>', ONGLETS_DEV, ongletDev, 'onglet-dev'));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-dev-essayer],[data-dev-bworks],[data-dev-craq],[data-dev-drag],[data-dev-wab],[data-dev-chf],[data-dev-koa],[data-dev-koul],[data-dev-moon],[data-dev-dco],[data-dev-co],[data-dev-amphi],[data-dev-plus],[data-dev-moins],[data-dev-groupe],[data-dev-n],[data-dev-vit],[data-dev-essai],[data-dev-version],[data-dev-vague],[data-dev-boss],[data-dev-pano],[data-dev-leg-arme],[data-dev-leg-coiffe],[data-dev-niv]'); if (!b || !estAdmin()) return;
  const E = etatDev(), T0 = E.tenue = E.tenue || {};
  if (b.dataset.devEssayer && GROUPES_DEV[b.dataset.devEssayer]) { E.liste = Object.assign({}, GROUPES_DEV[b.dataset.devEssayer].liste); E.vague = null; partirDev(); return; } /* (la famille de la ligne, lancee tout de suite) */
  if (b.dataset.devBoss) { E.liste = { [b.dataset.devBoss]: 1 }; E.n = +b.dataset.devBossN; E.vague = null; partirDev(); return; } /* (un boss seul : le combat part tout de suite) */
  if (b.hasAttribute('data-dev-pano')) { T0.pano = b.dataset.devPano || null; if (!T0.pano) { T0.arme = null; T0.coiffe = null; } ouvrirAreneDev(); return; }
  if (b.dataset.devLegArme) { T0.arme = T0.arme === b.dataset.devLegArme ? null : b.dataset.devLegArme; ouvrirAreneDev(); return; }
  if (b.dataset.devLegCoiffe) { T0.coiffe = T0.coiffe === b.dataset.devLegCoiffe ? null : b.dataset.devLegCoiffe; ouvrirAreneDev(); return; }
  if (b.hasAttribute('data-dev-niv')) { E.niv = b.dataset.devNiv ? +b.dataset.devNiv : null; ouvrirAreneDev(); return; }
  if (b.dataset.devVague) { const n = +b.dataset.devVague; E.vague = n; E.n = n; E.liste = {}; compoVague(n).forEach(([t, k]) => { E.liste[t] = (E.liste[t] || 0) + k; }); } /* (la vague telle qu'elle arrive a la ferme, horde comprise, 08/11/2026) */ /* (une vraie vague du palier 10, 08/11/2026) */
  else if (b.dataset.devPlus || b.dataset.devMoins || b.dataset.devGroupe) E.vague = null;
  if (b.dataset.devVague) { /* deja fait */ } else if (b.dataset.devPlus) E.liste[b.dataset.devPlus] = Math.min(NB_DEV_MAX, (E.liste[b.dataset.devPlus] || 0) + 1);
  else if (b.dataset.devMoins) E.liste[b.dataset.devMoins] = Math.max(0, (E.liste[b.dataset.devMoins] || 0) - 1);
  else if (b.dataset.devGroupe) E.liste = b.dataset.devGroupe === 'vider' ? {} : Object.assign({}, GROUPES_DEV[b.dataset.devGroupe].liste);
  else if (b.dataset.devN) E.n = Math.max(1, Math.min(100, E.n + Number(b.dataset.devN)));
  else if (b.dataset.devEssai) E.essai = E.essai === b.dataset.devEssai ? null : b.dataset.devEssai;
  else if (b.dataset.devBworks) { choisirVersionBworks(b.dataset.devBworks).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devWab) { choisirVersionWab(b.dataset.devWab).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devCo) { choisirVersionCo(b.dataset.devCo).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devDco) { window.DCO_V2.choisirVersionDk(b.dataset.devDco).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devMoon) { window.MOON_V2.choisirVersionMoon(b.dataset.devMoon).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devKoul) { choisirVersionKoul(b.dataset.devKoul).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devKoa) { choisirVersionKoa(b.dataset.devKoa).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devChf) { choisirVersionChf(b.dataset.devChf).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devDrag) { choisirVersionDrag(b.dataset.devDrag).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devCraq) { choisirVersionCraq(b.dataset.devCraq).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devAmphi) { choisirVersionAmphi(b.dataset.devAmphi).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devVersion) { choisirVersionP10(b.dataset.devVersion).then(() => { if (modaleOuverte === 'arene-dev') ouvrirAreneDev(); }); }
  else if (b.dataset.devVit) { VITESSE_ANIM = Number(b.dataset.devVit); try { localStorage.setItem('ferme-vitesse-anim', String(VITESSE_ANIM)); } catch (err) { /* rien */ } }
  ouvrirAreneDev();
});
/* L'EQUIPEMENT ET LE NIVEAU D'ESSAI (09/11/2026, « dans l'arene de test, mets les nouveaux items qui vont jusqu'au niveau 100 ; sinon je ne peux pas savoir si
   c'est facile ou non avec les stuffs : j'ai que mes stuffs niveau 90, et la difficulte n'est pas la meme qu'avec l'Arakne, l'Ecorce », Mathieu) : une panoplie
   entiere au jet moyen (et l'arme de ta classe de cette panoplie, sinon la tienne), une arme et une coiffe legendaires, un niveau jusqu'a 100, le temps du
   combat seulement. S_.essaiTenue garde ton vrai equipement, rendu a la fin (ou au prochain lancement si la page s'est fermee en plein combat). */
function tenueEssai(E, base) {
  const T0 = E.tenue || {}, eq = Object.assign({}, base), t = ARMES[classeDe()][0], P = T0.pano && PANOS.find((x) => x.id === T0.pano);
  if (P) { EMPLACEMENTS.forEach(([e]) => { if (OBJETS[P.id + '-' + e]) eq[e] = P.id + '-' + e; }); if (OBJETS['arme-' + t + '-' + P.id]) eq.arme = 'arme-' + t + '-' + P.id; }
  if (T0.arme && OBJETS['leg-' + T0.arme + '-' + t]) eq.arme = 'leg-' + T0.arme + '-' + t;
  if (T0.coiffe && OBJETS['leg-' + T0.coiffe]) eq.coiffe = 'leg-' + T0.coiffe;
  return eq;
}
const tenueChoisie = (E) => { const T0 = E.tenue || {}; return !!(T0.pano || T0.arme || T0.coiffe); };
function apercuEssai(E) { const e0 = S_.equip, n0 = NIV_ESSAI; S_.equip = tenueEssai(E, (S_.essaiTenue && S_.essaiTenue.avant) || e0); NIV_ESSAI = E.niv || 0; try { return statsPerso(); } finally { S_.equip = e0; NIV_ESSAI = n0; } }
function appliquerTenueEssai() {
  const E = etatDev(); NIV_ESSAI = E.niv || 0; if (!tenueChoisie(E)) return;
  if (!S_.essaiTenue) S_.essaiTenue = { avant: Object.assign({}, S_.equip) };
  S_.equip = tenueEssai(E, S_.essaiTenue.avant); rafraichirTenue();
}
function rendreTenueEssai(sansRhabiller) {
  NIV_ESSAI = 0; const T0 = S_ && S_.essaiTenue; if (!T0) return;
  S_.equip = Object.assign({}, T0.avant); delete S_.essaiTenue; if (!sansRhabiller) rafraichirTenue();
}
/* UN BOSS SEUL (09/11/2026, « que je puisse aussi choisir un boss pour le tester directement », Mathieu) : chaque boss et demi-boss, a la force de sa vague */
function bossDev() {
  const L = []; const voir = (t, n) => { const d = MONSTRES[t]; if (d && (d.boss || d.demi) && !L.some((b) => b[0] === t)) L.push([t, n]); };
  for (let n = 1; n <= VAGUES_MAX; n++) { compoVague(n).forEach(([t]) => voir(t, n)); (PHASES_BOSS[n] || []).forEach((p) => p.L.forEach(([t]) => voir(t, n))); }
  return L;
}
async function partirDev() {
  if (!estAdmin() || combat) return;
  const E = etatDev(), file = []; Object.entries(E.liste).forEach(([t, k]) => { for (let i = 0; i < k; i++) if (MONSTRES[t]) file.push(t); });
  if (!file.length) { toast('Choisis au moins un monstre.'); return; }
  if (!peutPartir('arene')) return;
  areneSuite = true; fermerModale(); areneSuite = false;
  toast('Arène dev : chargement des monstres…');
  const suite = E.vague && PHASES_BOSS[E.vague] ? PHASES_BOSS[E.vague].map((p) => ({ nom: p.nom, f: [].concat(...p.L.map(([t, k]) => Array(k).fill(t))).filter((t) => MONSTRES[t]) })) : []; /* (les temps suivants de la vague 100) */
  const avecRenforts = [].concat(...file.concat(...suite.map((p) => p.f)).map((t) => [t].concat(MONSTRES[t].renforts ? [MONSTRES[t].renforts[0]] : [], MONSTRES[t].renfortsRage ? [MONSTRES[t].renfortsRage[0]] : [], MONSTRES[t].invoque ? MONSTRES[t].invoque.types : [], MONSTRES[t].affaibli ? [].concat(MONSTRES[t].affaibli.invoque) : [], MONSTRES[t].enracine ? (MONSTRES[t].enracine.types || ['tronknyde', 'arbreCollant']) : []))).filter((t) => MONSTRES[t]); /* (affaibli : les Gorilles de Moon, 31/10/2026) */
  await chargerSquelettes([...new Set(avecRenforts.map((t) => MONSTRES[t].modele))]); /* (et ceux qu'ils appellent : Ebil seul appelait des Jav jamais charges, et l'image se figeait, 26/10/2026) */
  prechaufferSquelettes([...new Set(avecRenforts.map((t) => MONSTRES[t].modele))]); /* (leurs shaders prets avant le combat, 27/10/2026) */
  const manque = file.filter((t) => !MONSTRES[t].fabrique && !MODELES[MONSTRES[t].modele]); /* (fabrique : le drone du labo se construit seul, 24/11/2026) */ if (manque.length) { toast('Arène dev : le modèle de ' + MONSTRES[manque[0]].nom + ' n\'a pas pu se charger.', 'alerte'); return; }
  if (lieu !== 'arene' && !(await allerSur('arene'))) { toast('Arène dev : le ballon n\'a pas pu décoller, réessaie.', 'alerte'); return; }
  const u = paysanMesh.userData; paysanMesh.position.set(ARENE.x + 0.6, 0, ARENE.z + 0.6); u.y = 0; u.angle = ROT_ARENE + Math.PI; paysanMesh.rotation.set(0, u.angle, 0); u.charge = false;
  setTimeout(() => { if (lieu === 'arene' && !combat) lancerDev(file.sort(() => Math.random() - 0.5), E.n, suite); }, 1200);
}
/* L'ARME A L'ESSAI (02/11/2026) : portee le temps du combat ; S_.essaiArme garde la vraie, rendue a la fin (ou au prochain lancement du jeu si la page
   s'est fermee en plein combat). Si une autre arme a ete mise entre-temps, elle retourne au sac ; l'arme a l'essai rangee dans le sac en repart */
function essayerArme(cle) {
  rendreArmeEssai(); const L = cle && LEGENDAIRES.find((x) => x.cle === cle); if (!L) return; const id = idLeg(L);
  S_.essaiArme = { id, avant: S_.equip.arme || null, n0: (S_.sac && S_.sac[id]) || 0 }; S_.equip.arme = id; rafraichirTenue(); toast('À l\'essai : ' + OBJETS[id].nom + ' (sort en touche 4), le temps du combat.', 'or');
}
function rendreArmeEssai(sansRhabiller) {
  const E = S_ && S_.essaiArme; if (!E) return; const sac = S_.sac = S_.sac || {}, cur = S_.equip.arme;
  if (cur && cur !== E.id) sac[cur] = (sac[cur] || 0) + 1;
  if ((sac[E.id] || 0) > (E.n0 || 0)) { sac[E.id]--; if (!sac[E.id]) delete sac[E.id]; }
  if (E.avant) S_.equip.arme = E.avant; else delete S_.equip.arme; delete S_.essaiArme; if (!sansRhabiller) rafraichirTenue();
}
function lancerDev(file, n, suite) {
  appliquerTenueEssai(); essayerArme(etatDev().essai); /* (la tenue et le niveau d'essai, puis l'arme a l'essai par-dessus) */
  nouveauCombat('arene', { dev: { t0: performance.now(), liste: file.slice(), suite: (suite || []).map((p) => ({ nom: p.nom, f: p.f.slice() })) }, n, file: file.slice(), total: file.length, attente: 1.5, arene: { k: 1, tenues: 0, kamas: 0, xp: 0, objets: [], runes: {}, niv0: niveau(S_.xp), record: 0, recordSem: 0 }, regen: false, citron: false, agi: false });
  ouvrirHudCombat(); son('vague'); toast('Arène dev, vague ' + n + ' : ' + file.length + ' monstre' + (file.length > 1 ? 's' : '') + ' !', 'alerte'); majCombatHud();
}
/* la fin : tous abattus, a terre ou en fuyant ; un bilan, puis relancer ou rentrer */
function finDev(abandon, gagne) {
  const c = combat; if (!c || c.fin || !c.dev) return;
  const duree = Math.round((performance.now() - c.dev.t0) / 1000), tues = c.st.tues, total = c.dev.liste.length; nettoyerCombat(c, true); rendreArmeEssai(); rendreTenueEssai();
  son(gagne ? 'victoire' : abandon ? 'gelee' : 'defaite');
  ouvrirModale('arene-dev-fin', entete(gagne ? 'Tous abattus !' : abandon ? (c.entrainement ? 'Fin de l\'entraînement' : 'Tu quittes l\'Arène dev') : 'À terre dans l\'Arène dev') +
    '<div class="recap-combat">' + ligneRecap('tofu', 'Monstres abattus', tues + ' sur ' + total) + ligneRecap('degats', 'Dégâts infligés', fmt(Math.round(c.st.inflige))) +
    ligneRecap('degats', 'Dégâts reçus', fmt(Math.round(c.st.recus))) + ligneRecap('etoile', 'Durée', duree + ' s') + ligneRecap('etoile', 'Vie restante', fmt(Math.max(0, Math.round(c.pv))) + ' sur ' + fmt(c.pvMax)) + '</div>' +
    '<p class="hdv-aide">Rien n\'a été gagné ni perdu : ta vie, tes potions et ta ferme sont comme avant.</p>' +
    '<div class="act-bas"><button class="btn discret" data-montgolfiere="rentrer">Rentrer à la ferme</button><button class="btn discret" data-montgolfiere="areneDev">Changer les monstres</button><button class="btn kamas" data-montgolfiere="lancerDev">Relancer</button></div>');
}

/* LE MODE TEST (05/11/2026, « il me faudrait un espace dev où je peux lancer des vagues sur ma partie, réadapter mon niveau ; une partie fake où je peux tout
   commander : telle classe avec tel stuff, tel niveau, lancer toutes les vagues que je veux à l'infini, remettre mes PV au max », Mathieu). Réservé à son compte,
   ouvert depuis les Options. On part de sa vraie ferme, puis plus rien n'est enregistré (MODE_TEST : sauver, rpc, nuageEnvoyer) : Quitter recharge la page,
   qui reprend la vraie partie telle qu'elle était. Les vagues se lancent sans attente, sans repos ni niveau requis ; les boss se rejouent à volonté. */
function bandeauTest() {
  let b = document.getElementById('bandeau-test'); if (!b) { b = document.createElement('div'); b.id = 'bandeau-test'; document.body.appendChild(b); }
  b.innerHTML = '<b>MODE TEST</b><span>rien n\'est enregistré</span><button class="btn mini" data-test="ouvrir">Réglages</button><button class="btn mini" data-test="relancer">Relancer la vague ' + ETAT_TEST.n + '</button><button class="btn mini" data-test="pv">Vie au max</button><button class="btn mini discret" data-test="quitter">Quitter</button>';
}
/* (le reequilibrage des vagues 61 a 79 et la forgemagie refaite, d'abord a l'essai ici : en jeu pour tous depuis le 12/11/2026, 20-monstres.js et 09-modeles.js) */
function entrerModeTest() { if (!estAdmin() || MODE_TEST) return; MODE_TEST = true; if (typeof appliquerMelange === 'function' && !melangeActif) { appliquerMelange(); convertirMelanges(S_); } /* (les panoplies du niveau 1 a 90 melangees, version dev jusqu'au palier 11, 03-equipements.js) */ document.body.classList.add('mode-dev'); /* (les retouches d'interface a l'essai : css/jeu.css, .mode-dev) */ NIV_PLAFOND = Math.max(100, VAGUES_MAX); /* (jusqu'au niveau 100, pour les pieces du palier 10, 09/11/2026 ; jusqu'au 110 avec le palier 11 a l'essai, pour lancer ses vagues depuis la fenetre des vagues, 19/11/2026) */ ETAT_TEST.n = Math.max(1, Math.min(VAGUES_MAX, S_.vague.num)); if (aChateau() && !S_.chateau5) construireBatiments(); /* (la version dev : le chateau passe a 5 x 5, agrandirChateau ; rien n'est enregistre) */ S_.kamas = KAMAS_TEST; rendreHaut(); /* (kamas sans fond, 11/11/2026) */ bandeauTest(); son('niveau'); toast('Mode test : plus rien n\'est enregistré. Kamas infinis, atelier et réparations gratuits. « Quitter » te rend ta vraie partie.', 'or'); ouvrirModeTest(); }
/* RELANCER UNE VAGUE SANS QUITTER LE MODE TEST (08/11/2026, « je suis a chaque fois oblige de quitter et de relancer pour pouvoir relancer une vague comme je
   veux », Mathieu) : le combat en cours, gagne, perdu ou en plein milieu, s'arrete net, sans bilan ; la vie remonte, et la vague choisie (ou la revanche) repart */
/* LES BOOSTS DU MODE TEST (08/11/2026, « rajoute-moi la possibilite de mettre les potions / fruits de boost », Mathieu) : les repas (Cawotte, Fraise, Bananagrume,
   deux au plus comme en vrai) et les pots bus avant la vague (Menthe, Citron, Royale), coches une fois, repris a chaque vague lancee ou relancee */
const BOOSTS_TEST = [['cawotte', 'repas', 'Cawotte', '+20 % de dégâts'], ['fraise', 'repas', 'Fraise', '+30 % de prospection'], ['bananagrume', 'repas', 'Bananagrume', 'sorts 20 % plus vite'],
  ['menthe', 'pot', 'Pot de Menthe', 'te soigne pendant la vague'], ['citron', 'pot', 'Pot de Citron', 'tu cours 15 % plus vite'], ['royale', 'pot', 'Pot de Royale', royaleTexte()], ['bouclier', 'base', 'Bouclier de carapace', 'grange : un bouclier de 20 % de sa vie']]; /* (le bouclier de la base, 10/11/2026) */
function boostsTest() { const B = ETAT_TEST.boosts || {}; S_.mange = {}; BOOSTS_TEST.forEach(([id, g]) => { if (g === 'repas' && B[id]) S_.mange[id] = true; }); S_.mangeDeux = false;
  S_.menthe = !!B.menthe; S_.citron = !!B.citron; S_.royale = B.royale ? POTS.royale.agi : 0; S_.bouclierPose = !!B.bouclier || !!S_.bouclierPose; } /* (un bouclier pose dans la fenetre des vagues reste pose) */
function relancerTest(a) {
  if (lieu !== 'ferme') { toast('Rentre d\'abord à la ferme.'); return; }
  if (combat) nettoyerCombat(combat, true); fermerModale(); vieAuMax(); ETAT_TEST.dernier = a; const n = ETAT_TEST.n; bandeauTest();
  setTimeout(() => { if (combat || !MODE_TEST) return; boostsTest(); if (a === 'vague') { S_.vague.num = n; S_.vague.prepa = 0; S_.vague.repos = 0; lancerVague(); } else lancerVague(palierDe(n), a === 'difficile'); }, 250);
}
function vieAuMax() { const m = statsPerso().pvMax; S_.pv = m; if (combat && combat.pvMax) { combat.pv = combat.pvMax; majCombatHud(); } rendreHaut(); }
function equiperTest(P) { /* la panoplie entiere au jet moyen, et l'arme de ta classe de cette panoplie */
  if (combat) return; const cl = classeDe(), t = ARMES[cl][0];
  EMPLACEMENTS.forEach(([e]) => { S_.equip[e] = P ? P.id + '-' + e : null; });
  S_.equip.arme = P && OBJETS['arme-' + t + '-' + P.id] ? 'arme-' + t + '-' + P.id : null; rhabiller(); rendreHaut();
}
function changerClasseTest(cl) {
  if (combat || !CLASSES.some((c) => c.id === cl)) return; const a = S_.equip.arme && obj(S_.equip.arme), t = ARMES[cl][0]; S_.perso.classe = cl;
  if (a && a.leg) S_.equip.arme = OBJETS['leg-' + a.leg + '-' + t] ? 'leg-' + a.leg + '-' + t : null; /* (l'arme suit la classe) */
  else if (a) S_.equip.arme = OBJETS['arme-' + t + '-' + PANOS[a.pano].id] ? 'arme-' + t + '-' + PANOS[a.pano].id : null;
  rhabiller(); vieAuMax();
}
function ouvrirModeTest() {
  if (!estAdmin()) return;
  if (!MODE_TEST) { ouvrirModale('mode-test', entete('Mode test') + '<p class="hdv-aide">Tu pars de ta vraie ferme, puis <b>plus rien n\'est enregistré</b>, ni sur cet appareil ni en ligne. Choisis ta classe, ton niveau et ton équipement, lance n\'importe quelle vague autant de fois que tu veux, remets ta vie au max. « Quitter » recharge la page et te rend ta vraie partie, telle qu\'elle était.</p><div class="act-bas"><button class="btn kamas" data-test="entrer">Entrer en mode test</button></div>'); return; }
  const cl = classeDe(), L = niveau(S_.xp), E = S_.equip || {}, n = ETAT_TEST.n, P = palierDe(n), bouton = (attr, v, txt, on) => '<button class="btn ' + (on ? 'kamas' : 'discret') + '" data-' + attr + '="' + v + '">' + (on ? '✓ ' : '') + txt + '</button>';
  const panoPortee = (() => { const o = E.coiffe && obj(E.coiffe), o2 = E.bottes && obj(E.bottes); return o && !o.leg && PANOS[o.pano] ? PANOS[o.pano].id : o2 && PANOS[o2.pano] ? PANOS[o2.pano].id : null; /* (PANOS[...] : une coiffe ou des bottes hors panoplie, les objets du labo, 26/11/2026) */ })(), arme = E.arme && obj(E.arme), coiffe = E.coiffe && obj(E.coiffe);
  const pas = (attr, v) => '<div class="act dev-nb">' + [-10, -1].map((d) => '<button class="btn discret" data-' + attr + '="' + d + '">' + d + '</button>').join('') + '<b>' + v + '</b>' + [1, 10].map((d) => '<button class="btn discret" data-' + attr + '="' + d + '">+' + d + '</button>').join('') + '</div>';
  ouvrirModale('mode-test', rangerDev(entete('Mode test') + '<p class="hdv-aide">Plus rien n\'est enregistré. « Quitter le mode test » recharge la page et te rend ta vraie partie.</p>' +
    /* (tout en haut : « je vois toujours pas le mode nuit en mode test », Mathieu, 11/11/2026 ; il etait en bas du panneau, apres les defenses) */
    /* (l'ile des boss, 12/11/2026, « tu peux me le mettre en mode test que je vois ? », Mathieu, pour le Bworker de la semaine du 13/11 : le boss au choix, essais libres, rien ne compte) */
    '<div class="hdv-section">L\'île des boss</div><p class="hdv-aide">Le boss de ton choix, autant d\'essais que tu veux : rien ne compte, ni tes essais ni le total de l\'alliance (le bouton du total en fait un pour voir les paliers). Chaque boss est celui que les joueurs auront, renforts de l\'île compris.</p><div class="puces dev-groupes">' + bouton('test-ile', 'semaine', 'Celui de la semaine', !ETAT_TEST.ileBoss) + (typeof BOSS_ILE_HORS_ROTATION !== 'undefined' ? BOSS_ILE_HORS_ROTATION : []).concat(ROTATION_ILE_BOSS).map((t) => bouton('test-ile', t, MONSTRES[t].nom, ETAT_TEST.ileBoss === t)).join('') + '</div>' +
    '<div class="puces dev-groupes">' + bouton('test', 'ile', 'Partir sur l\'île', false) + bouton('test', 'iletotal', 'Total de l\'alliance : ' + (ETAT_TEST.ileTotal == null ? 'aucun' : fmt(ETAT_TEST.ileTotal)) + ' (changer)', ETAT_TEST.ileTotal != null) + '</div>' +
    '<p class="hdv-aide">Ouvrir un coffre de l\'île pour voir (rien n\'est donné) :</p><div class="puces dev-groupes">' + ['Le 1er (légendaire)', 'Le 2e (épique)', 'Le 3e (rare)', 'Un participant'].map((t, i) => '<button class="btn discret" data-essai-coffre-ile="' + i + '">' + t + '</button>').join('') + '<button class="btn discret" data-roue-essai>La roue légendaire</button></div>' + /* (21/11/2026, 29k-coffres-podium.js) */
    '<div class="hdv-section">Sphère runique (aperçu)</div><p class="hdv-aide">Les légendaires du palier 11 : la sphère flotte près de ton perso ; avec la Couvée, sa petite grenouille s\'assoit sur ton épaule et crache ses bulles. Seulement leur rendu pour l\'instant, pas encore leur effet.</p><div class="puces dev-groupes">' +
      [['marees', 'Sphère des Marées'], ['couvee', 'Sphère de la Couvée'],['aucune', 'Aucune']].map(([c, t]) => bouton('test-sphere', c, t, c === 'aucune' ? !ETAT_TEST.sphere : ETAT_TEST.sphere === c)).join('') + '</div><div class="puces dev-groupes">' +
      [['A', 'A : texture d\'origine'], ['C', 'C : entre les deux'], ['B', 'B : aplats, ombre nette, contour']].map(([c, t]) => bouton('test-sphere-da', c, t, (ETAT_TEST.sphDA || 'C') === c)).join('') + '</div><div class="puces dev-groupes"><button class="btn discret" data-test-reliques>Me donner les deux sphères (case Relique de la fiche)</button></div>' + /* (22/11/2026 : la DA du jeu en essai) */ /* (29p-spheres-runiques.js, 21/11/2026) */
    '<div class="hdv-section">Le jour et la nuit</div><p class="hdv-aide">Sur ta ferme : nuit tout le temps aux vagues 91 à 100, puis de 18 h à 7 h, heure française, à partir de la 101. Force l\'un ou l\'autre pour essayer à toute heure.</p><div class="puces dev-groupes">' + bouton('test-nuit', 'vraie', 'L\'heure vraie', !ETAT_TEST.nuit) + bouton('test-nuit', 'jour', 'Toujours le jour', ETAT_TEST.nuit === 'jour') + bouton('test-nuit', 'nuit', 'Toujours la nuit', ETAT_TEST.nuit === 'nuit') + '</div>' +
    '<div class="puces dev-groupes">' + bouton('test', 'vraieslum', 'Vraies lumières (les lanternes éclairent le sol, les murs et ton perso)', !ETAT_TEST.sansLum) + '</div>' +
    '<div class="hdv-section">La pluie (palier 11)</div><p class="hdv-aide">Comme les joueurs : 3 ou 4 averses par jour de 20 à 30 min, aux mêmes heures pour tous, dès le niveau 100 ; une vague a le temps de la ferme : sous une averse, l’orage (la nuit, une petite pluie) ; ferme au sec, vague sèche ; et la marée haute sur les combats « marée montante ». Par temps d’orage, la foudre peut frapper un monstre en combat. Rien ne ralentit ni ne blesse : la pluie arrose les cultures et le Lotus pousse 30 % plus vite.' + (typeof texteAverses === 'function' ? ' ' + texteAverses() : '') + '</p><div class="puces dev-groupes">' + bouton('test-pluie', 'auto', 'Comme les joueurs', !ETAT_TEST.pluie) + bouton('test-pluie', 'non', 'Pas de pluie', ETAT_TEST.pluie === 'non') + bouton('test-pluie', 'soleil', 'Soleil et pluie', ETAT_TEST.pluie === 'soleil') + bouton('test-pluie', 'pluie', 'Il pleut', ETAT_TEST.pluie === 'pluie') + bouton('test-pluie', 'orage', 'Orage (foudre)', ETAT_TEST.pluie === 'orage') + bouton('test-pluie', 'petite', 'Petite pluie (nuit)', ETAT_TEST.pluie === 'petite') + bouton('test-pluie', 'maree', 'Marée haute', ETAT_TEST.pluie === 'maree') + '</div>' + /* (la meteo des vagues, 29/11/2026, 29zw) */
    '<div class="hdv-section">Ton perso</div><div class="puces dev-groupes">' + CLASSES.map((c) => bouton('test-classe', c.id, c.nom, c.id === cl)).join('') + bouton('test-sexe', 'm', 'Homme', sexeDe() === 'm') + bouton('test-sexe', 'f', 'Femme', sexeDe() === 'f') + '</div>' +
    '<div class="hdv-aide">Niveau ' + L + ', ' + fmt(statsPerso().pvMax) + ' PV avec ton équipement</div>' + pas('test-niv', L) +
    '<div class="hdv-section">Ton équipement</div><p class="hdv-aide">La panoplie entière au jet moyen, et l\'arme de ta classe de cette panoplie.</p><div class="puces dev-groupes">' + bouton('test-pano', '', 'Rien', !panoPortee && !arme) + PANOS.filter((x) => !x.cache).map((x) => bouton('test-pano', x.id, x.nom + ' (' + x.niv + ')', panoPortee === x.id)).join('') + '</div>' +
    /* (25/11/2026, « mets-les en jeu en mode test, que j'aille les voir », Mathieu, pour les stats de combat du palier 11 : les pieces dans le sac, une par une) */
    '<p class="hdv-aide">Les pièces du palier 11 dans ton sac, au jet moyen : ouvre leurs fiches (fiche du perso), porte-les une par une, mélange 3 + 3 pour le Sang-mêlé.</p><div class="puces dev-groupes"><button class="btn discret" data-test-p11-sac>Me donner les 12 pièces du palier 11 et leurs armes</button></div>' +
    (typeof panneauP12 === 'function' ? panneauP12() : '') + (typeof panneauAmbre === 'function' ? panneauAmbre() : '') + /* (le palier 12 a l'essai, 29zzzzb, 23/12/2026) */
    '<p class="hdv-aide">Arme légendaire, à la place de celle de la panoplie :</p><div class="puces dev-groupes">' + LEGENDAIRES.filter((x) => x.arme && OBJETS['leg-' + x.cle + '-' + ARMES[cl][0]]).map((x) => bouton('test-leg-arme', x.cle, OBJETS['leg-' + x.cle + '-' + ARMES[cl][0]].nom, arme && arme.leg === x.cle)).join('') + '</div>' +
    '<p class="hdv-aide">Coiffe légendaire, à la place de celle de la panoplie :</p><div class="puces dev-groupes">' + LEGENDAIRES.filter((x) => !x.arme && x.boss !== null && OBJETS['leg-' + x.cle]) /* (sans le Heaume du Dragon Cochon, qui ne tombe plus : un Heaume d'essai laisse sur soi deviendrait un Couperet au rechargement, 30-boucle.js) */.map((x) => bouton('test-leg-coiffe', x.cle, OBJETS['leg-' + x.cle].nom, coiffe && coiffe.leg === x.cle)).join('') + '</div>' +
    '<div class="hdv-section">Tes boosts</div><p class="hdv-aide">Repris à chaque vague lancée ou relancée. Deux repas au plus, comme en vrai.</p><div class="puces dev-groupes">' + BOOSTS_TEST.map(([id, , nom, eff]) => bouton('test-boost', id, nom + ' (' + eff + ')', !!(ETAT_TEST.boosts || {})[id])).join('') + '</div>' +
    /* LA SIMU VSA A LA DEMANDE (15/11/2026, « je peux tester comment ? y'a un mode pour declencher une simu ? », Mathieu) : en mode test, les simus ne tombent pas d'elles-memes */
    '<div class="hdv-section">La simu VSA</div><p class="hdv-aide">' + (() => { const t = tailleSimu(); return 'Réglée sur la vague choisie plus bas (' + t.v + ') et ton niveau (' + L + ') : ' + t.nb + ' voleurs, dont ' + t.montes + ' sur Dragodinde' + (t.saboteurs ? ', ' + t.saboteurs + ' Saboteurs' : '') + (t.fumigenes ? ' et ' + t.fumigenes + ' Fumigènes' : '') + (t.demenageurs ? ', + ' + t.demenageurs + ' Déménageurs' : '') + (t.parachutistes ? ' et ' + t.parachutistes + ' parachutistes' : '') + ' ; ' + fmt(pvSimu(false)) + ' PV à pied. Annoncée 30 s avant : « Lancer maintenant » pour ne pas attendre.'; })() + '</p>' +
    '<div class="puces dev-groupes">' + bouton('test', 'simu', 'Lancer une simu VSA', false) + '</div>' +
    '<div class="hdv-section">Le Poutch</div><p class="hdv-aide">Des sacs d\'entraînement à l\'Arène dev, devant toi : ils ne bougent pas, ne frappent pas et ne tombent jamais. Sans armure ni élément, ils prennent tes dégâts bruts ; un compteur affiche les dégâts, les dégâts par seconde, le plus gros coup et le dernier. Plusieurs Poutchs pour les sorts de zone ; « Fuir » pour finir.</p>' +
    '<div class="puces dev-groupes">' + bouton('test', 'poutch1', '1 Poutch', false) + bouton('test', 'poutch3', '3 Poutchs', false) + bouton('test', 'poutch5', '5 Poutchs', false) + '</div>' +
    '<div class="hdv-section">La vague</div><div class="hdv-aide"><b>Vague ' + n + (n % VAGUES_PALIER ? '' : ' : ' + MONSTRES[PALIERS_TOUS[P].boss].nom) + '</b>, ' + PALIERS_TOUS[P].nom + ' (vagues ' + (P * VAGUES_PALIER + 1) + ' à ' + ((P + 1) * VAGUES_PALIER) + ')' + (P >= PALIERS.length ? ', <b>en avant-première</b> (fermé aux joueurs)' : '') + (multVague(n) > 1 ? ', la horde : ' + String(multVague(n)).replace('.', ',') + ' fois plus de monstres' : '') + '</div>' + pas('test-n', n) +
    '<div class="puces dev-groupes">' + bouton('test', 'vague', 'Lancer la vague ' + n, false) + (n % VAGUES_PALIER || P >= PALIERS.length ? '' : bouton('test', 'revanche', 'Revanche normale', false) + bouton('test', 'difficile', 'Revanche difficile', false)) + '</div>' +
    '<div class="hdv-section">Tes défenses</div><p class="hdv-aide">Tes ' + nbTours() + ' tourelles : les tiennes, coupées, ou toutes au niveau de ton choix' + ((typeof tsIci === 'function' && tsIci()) ? '' : ' (6 : celles du château)') + '.</p><div class="puces dev-groupes">' + bouton('test-tours', 'tiennes', 'Les tiennes', ETAT_TEST.tours == null) + bouton('test-tours', '0', 'Coupées', ETAT_TEST.tours === 0) + ((typeof tsIci === 'function' && tsIci()) ? [10, 30, 50, 70, 90, 100, 110, 120] : [1, 2, 3, 4, 5, 6]).map((k) => bouton('test-tours', String(k), 'Niveau ' + k, ETAT_TEST.tours === k)).join('') + '</div>' +
    '<div class="puces dev-groupes">' + bouton('test', 'sansdef', 'Arbalète de la grange et Pépito-Tron coupés', ETAT_TEST.sansDef) + '</div>' +
    '<div class="hdv-section">En combat</div><div class="puces dev-groupes">' + bouton('test', 'immortel', 'Immortel (les coups s\'affichent, tu ne tombes pas)', ETAT_TEST.immortel) + bouton('test', 'pv', 'Vie au max', false) + '</div>' +
    '<div class="act-bas"><button class="btn discret" data-test="quitter">Quitter le mode test</button></div>', ONGLETS_TEST, ongletTest, 'onglet-test'));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-test],[data-test-classe],[data-test-sexe],[data-test-niv],[data-test-pano],[data-test-leg-arme],[data-test-leg-coiffe],[data-test-n],[data-test-tours],[data-test-boost],[data-test-nuit],[data-test-equi],[data-test-pluie],[data-test-ile]'); if (!b || !estAdmin()) return;
  const d = b.dataset, a = d.test;
  if (a === 'ouvrir') { ouvrirModeTest(); return; }
  if (a === 'entrer') { entrerModeTest(); return; }
  if (!MODE_TEST) return;
  if (a === 'quitter') { location.reload(); return; }
  if (a === 'relancer') { relancerTest(ETAT_TEST.dernier || 'vague'); return; }
  if (a === 'pv') { vieAuMax(); if (modaleOuverte === 'mode-test') ouvrirModeTest(); return; }
  if (/^poutch[135]$/.test(a)) { if (combat) { toast('Finis ou quitte le combat d\'abord.'); return; } const avant = choixDev, E = etatDev(); choixDev = { n: E.n, liste: { poutch: +a.slice(6) } }; partirDev().finally(() => { choixDev = avant; }); return; } /* (le Poutch du mode test, 15/11/2026) */
  if (a === 'simu') { if (combat || raidAnnonce || simuEnAttente) { toast('Une attaque est déjà en cours.'); return; } if (lieu !== 'ferme') { toast('La simu VSA se lance sur ta ferme.'); return; }
    fermerModale(); derniereAction = Date.now(); annoncerRaid(); return; } /* (la simu VSA du mode test, 15/11/2026) */
  if (a === 'ile') { if (combat) { toast('Finis ou quitte le combat d\'abord.'); return; } partirIleBoss(); return; } /* (l'ile des boss du mode test) */
  if (d.testIle) { if (combat) { toast('Finis ou quitte le combat d\'abord.'); return; } ETAT_TEST.ileBoss = d.testIle === 'semaine' ? null : d.testIle; }
  else if (a === 'immortel') ETAT_TEST.immortel = !ETAT_TEST.immortel;
  else if (a === 'sansdef') ETAT_TEST.sansDef = !ETAT_TEST.sansDef;
  else if (a === 'iletotal') { const L = [null, 750000, 2500000, 6500000]; ETAT_TEST.ileTotal = L[(L.indexOf(ETAT_TEST.ileTotal == null ? null : ETAT_TEST.ileTotal) + 1) % L.length]; fermerModale(); ouvrirIleBoss(); return; } /* (un total d'essai pour voir les paliers de l'alliance sur la fiche, 21/11/2026 ; le boss vaincu n'existe plus) */
  else if (a === 'ilevaincu') { ETAT_TEST.ileVaincu = !ETAT_TEST.ileVaincu; if (ETAT_TEST.ileVaincu) { fermerModale(); ouvrirIleBoss(); return; } } /* (la fiche du boss vaincu de l'ile, 18/11/2026) */
  else if (a === 'vraieslum') ETAT_TEST.sansLum = !ETAT_TEST.sansLum; /* (les vraies lumieres a l'essai, 14k-lumieres.js) */
  else if (d.testTours) ETAT_TEST.tours = d.testTours === 'tiennes' ? null : Number(d.testTours);
  else if (d.testPluie) ETAT_TEST.pluie = d.testPluie === 'auto' ? null : d.testPluie; /* (la pluie a l'essai du palier 11, 14j-pluie.js) */
  else if (d.testNuit) { ETAT_TEST.nuit = d.testNuit === 'vraie' ? null : d.testNuit; if (typeof majPastilleNuit === 'function') majPastilleNuit.t = 0; } /* (le jour et la nuit du palier 10, 14i-nuit.js) */
  else if (a === 'vague' || a === 'revanche' || a === 'difficile') {
    relancerTest(a); return; /* (un combat en cours s'arrete, la vague choisie repart) */
  }
  else if (d.testClasse) changerClasseTest(d.testClasse);
  else if (d.testSexe) { if (combat) return; S_.perso.sexe = d.testSexe; rhabiller(); }
  else if (d.testNiv) { if (combat) return; S_.xp = seuil(Math.max(1, Math.min(Math.max(NIV_MAX, NIV_PLAFOND), niveau(S_.xp) + Number(d.testNiv)))); vieAuMax(); }
  else if (d.testPano != null && b.hasAttribute('data-test-pano')) equiperTest(PANOS.find((x) => x.id === d.testPano) || null);
  else if (d.testLegArme) { if (combat) return; const id = 'leg-' + d.testLegArme + '-' + ARMES[classeDe()][0], o = S_.equip.arme && obj(S_.equip.arme); S_.equip.arme = o && o.leg === d.testLegArme ? null : id; rhabiller(); }
  else if (d.testLegCoiffe) { if (combat) return; const o = S_.equip.coiffe && obj(S_.equip.coiffe); S_.equip.coiffe = o && o.leg === d.testLegCoiffe ? null : 'leg-' + d.testLegCoiffe; rhabiller(); }
  else if (d.testBoost) { const B = ETAT_TEST.boosts = ETAT_TEST.boosts || {}, id = d.testBoost, g = (BOOSTS_TEST.find((x) => x[0] === id) || [])[1];
    if (!B[id] && g === 'repas' && BOOSTS_TEST.filter(([x, gg]) => gg === 'repas' && B[x]).length >= REPAS) toast('Deux repas au plus, comme en vrai : décoche-en un.'); else B[id] = !B[id]; }
  else if (d.testN) { ETAT_TEST.n = Math.max(1, Math.min(VAGUES_MAX, ETAT_TEST.n + Number(d.testN))); bandeauTest(); }
  vieAuMax(); ouvrirModeTest();
});

/* LE COMPTEUR DU POUTCH (15/11/2026) : ce que prennent les Poutchs du mode test (21-combat.js, blesser) ; leur vie se remplit d'elle-meme. Le temps court du premier coup
   au dernier ; « fois tes degats » : le coup divise par tes degats de base (la fiche du perso) */
function poutchCoup(mo, n) {
  const c = combat; if (!c) return; const P = c.poutch || (c.poutch = { total: 0, max: 0, coups: 0, t0: 0, t1: 0, dernier: 0 }), t = performance.now();
  if (!P.coups) P.t0 = t; P.total += n; P.coups++; P.t1 = t; P.dernier = n; if (n > P.max) P.max = n;
  if (c.entrainement) { if (mo.x < ARENE.x) P.seul = (P.seul || 0) + n; else P.groupe = (P.groupe || 0) + n; } /* (l'entrainement : le Poutch seul a gauche, le groupe a droite) */
  if (mo.pv < mo.pvMax * 0.5) mo.pv = mo.pvMax;
}
function majPoutch() {
  let e = document.getElementById('poutch-cpt'); const c = combat, actif = !!(c && c.dev && c.monstres.some((o) => o.d.poutch && o.etat !== 'mort'));
  if (!actif) { if (e) e.hidden = true; return; }
  if (!e) { e = document.createElement('div'); e.id = 'poutch-cpt'; e.style.cssText = 'position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:30;background:rgba(32,33,36,.94);border:2px solid #f2b630;border-radius:14px;padding:8px 14px;font:800 13px/1.35 Nunito,sans-serif;color:#e8eaed;text-align:center;pointer-events:auto;min-width:300px';
    e.addEventListener('click', (ev) => { if (ev.target.closest('[data-poutch-zero]') && combat) { combat.poutch = null; majPoutch(); } }); document.body.appendChild(e); }
  e.hidden = false; const P = c.poutch || { total: 0, max: 0, coups: 0, t0: 0, t1: 0, dernier: 0 }, d = Math.max(1, statsPerso().deg), duree = P.coups > 1 ? (P.t1 - P.t0) / 1000 : 0, fois = (x) => (x / d).toFixed(1).replace('.', ',');
  const h = '<div style="font:400 15px/1.2 Lilita One,sans-serif;color:#f2b630">Poutch</div>' +
    '<div><b>' + fmt(P.total) + '</b> d\u00e9g\u00e2ts' + (duree ? ' en ' + duree.toFixed(1).replace('.', ',') + ' s, <b>' + fmt(Math.round(P.total / duree)) + '</b> par seconde' : '') + '</div>' +
    (c.entrainement ? '<div>Poutch seul <b>' + fmt(P.seul || 0) + '</b> \u00b7 groupe de 4 <b>' + fmt(P.groupe || 0) + '</b></div>' : '') +
    '<div>Plus gros coup <b>' + fmt(P.max) + '</b> (' + fois(P.max) + ' fois tes d\u00e9g\u00e2ts) \u00b7 dernier <b>' + fmt(P.dernier) + '</b> (' + fois(P.dernier) + ')</div>' +
    '<div style="margin-top:4px"><button class="btn discret" data-poutch-zero style="padding:3px 10px;font-size:12px">Remettre \u00e0 z\u00e9ro</button> <span style="color:#a9adb5;font-size:12px">tes d\u00e9g\u00e2ts de base : ' + fmt(d) + '</span></div>';
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; }
}
setInterval(majPoutch, 250);

/* L'ENTRAINEMENT DES MEMBRES (15/11/2026, « rajoute-le aux membres aussi : ca te tp dans l'arene, avec un endroit ou il y a un Poutch et un endroit ou il y en a
   plusieurs, dans la meme zone », Mathieu) : la ligne « L'entrainement » des Options (25-interface.js) emmene a l'Arene, sans ticket ni niveau ; un Poutch seul a
   gauche, un groupe de 4 a droite (placePoutch, 21-combat.js), le compteur des degats par zone ; c'est un combat de l'Arene dev sans ses reglages d'essai : rien n'est
   gagne ni perdu, « Fuir » pour finir */
async function partirEntrainement() {
  if (combat) { toast('Finis ton combat d\'abord.'); return; }
  if (!peutPartir('arene')) return;
  fermerModale();
  if (lieu !== 'arene' && !(await allerSur('arene'))) { toast('Le voyage vers l\'Ar\u00e8ne a rat\u00e9, r\u00e9essaie.', 'alerte'); return; }
  const u = paysanMesh.userData; paysanMesh.position.set(ARENE.x, 0, ARENE.z + 1.6); u.y = 0; u.angle = ROT_ARENE + Math.PI; paysanMesh.rotation.set(0, u.angle, 0); u.charge = false;
  setTimeout(() => { if (lieu === 'arene' && !combat) lancerEntrainement(); }, 900);
}
function lancerEntrainement() {
  const file = Array(POUTCHS_ENTRAINEMENT.length).fill('poutch');
  nouveauCombat('arene', { dev: { t0: performance.now(), liste: file.slice(), suite: [] }, entrainement: true, n: Math.max(1, niveau(S_.xp)), file: file.slice(), total: file.length, attente: 0.2,
    arene: { k: 1, tenues: 0, kamas: 0, xp: 0, objets: [], runes: {}, niv0: niveau(S_.xp), record: 0, recordSem: 0 }, regen: false, citron: false, agi: false });
  ouvrirHudCombat(); majCombatHud(); toast('Entra\u00eenement : un Poutch seul \u00e0 gauche, un groupe \u00e0 droite pour tes sorts de zone. \u00ab Fuir \u00bb pour finir.', 'or');
}

/* LES PIECES DU PALIER 11 DANS LE SAC (mode test, 25/11/2026) : les 12 pieces et l'arme de ta classe des deux panoplies, au jet moyen (la valeur de reference) ;
   ton niveau monte a celui de la plus haute piece s'il est en dessous, pour pouvoir les porter. Rien n'est enregistre, comme tout le mode test */
document.addEventListener('click', (e) => { if (!e.target.closest('[data-test-p11-sac]') || !estAdmin() || !MODE_TEST || combat) return;
  const t = ARMES[classeDe()][0], L = [].concat(...['croquevase', 'crachopaud'].map((p) => EMPLACEMENTS.map(([em]) => p + '-' + em).concat('arme-' + t + '-' + p))).filter((id) => OBJETS[id]);
  L.forEach((id) => { const k = creerObjet(id); S_.jets[k] = Object.assign({}, OBJETS[id].stats); S_.sac[k] = 1; marquerNeuf(k); });
  const nMax = Math.max(...L.map((id) => OBJETS[id].niv || 0)), monte = niveau(S_.xp) < nMax; if (monte) S_.xp = seuil(nMax); vieAuMax(); rendreHaut();
  const nA = L.filter((id) => id.startsWith('arme-')).length; toast((L.length - nA) + ' pièces du palier 11' + (nA ? ' et ' + nA + ' armes' : '') + ' dans ton sac, au jet moyen' + (monte ? ' ; te voilà niveau ' + nMax + ' pour les porter' : '') + '. Bouton Perso pour les voir.', 'or');
  if (modaleOuverte === 'mode-test') ouvrirModeTest();
});
/* DES PANNEAUX PLUS LISIBLES (15/11/2026, « fais-moi un panneau plus lisible, ou il y a moins besoin de scroller, pour le mode test et l'Arene dev, c'est dur a force,
   il y a trop de choses », Mathieu) : les memes sections, rangees en onglets, sur une fenetre plus large en deux colonnes (css/jeu.css, .carte.dev) ; les onglets et
   le bouton du bas restent visibles en defilant. rangerDev decoupe le panneau a ses titres de section : ajouter une section, c'est l'ajouter a un onglet ici */
const ONGLETS_TEST = [
  { id: 'combat', nom: 'Combat', titres: ['La vague', 'Le Poutch', 'La simu VSA', 'Tes d\u00e9fenses', 'En combat'] },
  { id: 'perso', nom: 'Perso', titres: ['Ton perso', 'Ton \u00e9quipement', 'Tes boosts', 'Les pi\u00e8ces du palier 12'], plein: ['Ton \u00e9quipement', 'Les pi\u00e8ces du palier 12'] },
  { id: 'monde', nom: '\u00cele, jour et pluie', titres: ['L\'\u00eele des boss', 'Le jour et la nuit', 'La pluie'] },
  { id: 'lien-dev', nom: 'Ar\u00e8ne dev \u2192', lien: true }];
const ONGLETS_DEV = [
  { id: 'monstres', nom: 'Groupes et vagues', titres: ['Les groupes', 'La force des monstres', 'Les vagues 91'], plein: ['Les groupes'] }, /* (16/11/2026 : les versions ont leur onglet ; une section dont le titre n'est dans aucun onglet reste cachee) */
  { id: 'versions', nom: 'Versions des monstres', titres: ['Les nouvelles versions'], plein: ['Les nouvelles versions'] },
  { id: 'liste', nom: 'Un par un', titres: ['Les monstres en avant-premi\u00e8re'], plein: ['Les monstres en avant-premi\u00e8re'], liste: ['Les monstres en avant-premi\u00e8re'] },
  { id: 'boss', nom: 'Un boss seul', titres: ['Un boss seul'], plein: ['Un boss seul'] },
  { id: 'equipement', nom: '\u00c9quipement', titres: ['Ton \u00e9quipement pour le combat'], plein: ['Ton \u00e9quipement pour le combat'] },
  { id: 'reglages', nom: 'Réglages', titres: ['Vitesse des animations'] },
  { id: 'carte', nom: 'Carte', titres: ['La carte de l\u2019Ar\u00e8ne'], plein: ['La carte de l\u2019Ar\u00e8ne'] }, /* (30/11/2026, « un bouton pour choisir la map d'arene sur laquelle je veux me battre », Mathieu ; 28b-arene-temple.js) */
  { id: 'lien-test', nom: 'Mode test \u2192', lien: true }];
let ongletTest = 'combat', ongletDev = 'monstres';
function rangerDev(html, onglets, actif, attr) {
  const i0 = html.indexOf('<div class="hdv-section">'), iBas = html.lastIndexOf('<div class="act-bas">'); if (i0 < 0) return html;
  const tete = html.slice(0, i0), bas = iBas > i0 ? html.slice(iBas) : '', corps = html.slice(i0, iBas > i0 ? iBas : undefined);
  const S = corps.split('<div class="hdv-section">').slice(1).map((p) => ({ titre: p.slice(0, p.indexOf('</div>')), html: '<div class="hdv-section">' + p }));
  const rang = (O, t) => O.titres ? O.titres.findIndex((x) => t.startsWith(x)) : -1, O = onglets.find((o) => o.id === actif) || onglets[0];
  const a = (t, L) => (L || []).some((x) => t.startsWith(x));
  const blocs = S.map((s) => ({ s, k: rang(O, s.titre) })).filter((x) => x.k >= 0).sort((x, y) => x.k - y.k)
    .map(({ s }) => '<div class="dev-bloc' + (a(s.titre, O.plein) ? ' plein' : '') + (a(s.titre, O.liste) ? ' liste' : '') + '">' + s.html + '</div>').join('');
  const nav = '<div class="dev-onglets">' + onglets.map((o) => '<button data-' + attr + '="' + o.id + '" aria-pressed="' + (o.id === O.id) + '"' + (o.lien ? ' class="lien-onglet"' : '') + '>' + o.nom + '</button>').join('') + '</div>';
  return tete.replace('<p class="hdv-aide">', '<p class="hdv-aide dev-intro">') + nav + '<div class="dev-cols">' + (blocs || '<p class="hdv-aide">Rien ici.</p>') + '</div>' + bas;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-onglet-test],[data-onglet-dev]'); if (!b || !estAdmin()) return;
  const v = b.dataset.ongletTest || b.dataset.ongletDev;
  if (v === 'lien-dev') { ouvrirAreneDev(); return; } if (v === 'lien-test') { ouvrirModeTest(); return; }
  if (b.dataset.ongletTest) { ongletTest = v; ouvrirModeTest(); } else { ongletDev = v; ouvrirAreneDev(); }
  $('carte').scrollTop = 0;
});
