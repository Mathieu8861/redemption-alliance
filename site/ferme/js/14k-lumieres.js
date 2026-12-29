'use strict';
/* ===================== LES VRAIES LUMIERES (A L'ESSAI, mode test seulement) =====================
   12/11/2026, Mathieu, devant la maquette de la ferme la nuit sous l'orage : « pour les lampadaires et les lumieres, on n'a pas moyen d'avoir ce rendu-la ?
   On n'a pas l'espece de halo lumineux autour, mais on voit bien que le lampadaire emet de la lumiere : au sol et dans les airs, elle reflechit au sol, elle
   reflechit sur les murs, elle reflechit quand tu passes. Il faudrait que ce soit un peu plus comme ca dans le jeu. »
   Jusque-la, une lanterne allumee, c'etait un halo colle sur son verre et un rond clair peint au sol : rien n'eclairait vraiment. Ici, chaque lanterne allumee
   (et chaque batiment aux fenetres allumees) porte une vraie lumiere chaude, qui eclaire le sol, les murs et le perso qui passe ; le halo se reduit a la lueur
   du verre et le rond peint disparait.
   - Les lumieres coutent a chaque pixel : douze au plus (vingt-quatre en qualite Elevee depuis le 09/12/2026, douze en Moyenne), toujours les memes (les lanternes d'abord, puis les batiments) ; une source de trop garde son halo et son rond peints. Allumees en
     fondu. Elles sont creees a la premiere nuit (un court arret, le temps que les matieres se refassent) puis gardees.
   - En version dev seulement pour l'instant (MODE_TEST), et jamais en graphismes legers. Pour l'ouvrir a tous : retirer MODE_TEST de vraiesLumieresLa, apres
     avoir mesure la fluidite sur une tablette (la nuit lunaire du Golem allume deja les lanternes des joueurs). */
const VRAIES_LUMIERES = { n: 36, nMoyen: 24, nDoigt: 12, couleur: '#ffad55', force: 1.0, portee: 7.5, chute: 1.8, haut: 0.35, fondu: 2.5, relu: 0.4, verre: 0.5, bati: 0.55, jour: 0.35 };
const LUM_J = { P: null, t: 0, actif: false, teinte: null };
const PORTEE_LAMPADAIRE = 2.2, HAUT_LAMPADAIRE = 1.77 + VRAIES_LUMIERES.haut; /* (la lanterne sur pied, DECOS.lanterne_pied : sa portee et la hauteur de sa lumiere, la reference des autres) */
const vraiesLumieresLa = () => /* (pour tous depuis le 12/11/2026, « je valide tout », Mathieu ; la fluidite sur tablette n'a pas ete mesuree : en cas de souci, les graphismes legers les coupent) */ !ETAT_TEST.sansLum && GRAPH.lumieres !== false && typeof lieu !== 'undefined' && lieu === 'ferme' && !enAccueil;
function sourcesLumiere() { /* ce qui eclaire en ce moment : [cle, x, y, z, force, rang], dans un ordre qui ne depend pas de la camera */
  const L = [];
  lanternesAnim.forEach((A) => { if (A.a > 0.02 && A.halo && A.halo.parent && !(A.halo.material.color.b > A.halo.material.color.r)) { const p = A.halo.position; /* (pas la lanterne UV, violette) */
    /* (19/11/2026, « torche et lanterne au sol, faut les faire comme les lampadaires, mais avec leur propre rayon d'action », Mathieu) : la lumiere du lampadaire
       (2,12 au-dessus du sol, VRAIES_LUMIERES.portee) agrandie ou reduite a la portee de chaque lampe : la petite lanterne (0,7 case) a 0,64 fois, la torche
       (2,2 cases) a 2 fois ; la meme forme de rond, a sa taille (l'attenuation de three r128 est lineaire : a l'echelle, le rond garde son eclat) */
    const k = (A.portee || PORTEE_LAMPADAIRE) / PORTEE_LAMPADAIRE, y = A.base != null ? A.base + HAUT_LAMPADAIRE * Math.pow(k, 0.5) : p.y + VRAIES_LUMIERES.haut;
    L.push(['l' + Math.round(p.x * 4) + '_' + Math.round(p.z * 4), p.x, y, p.z, A.a * Math.pow(k, k > 1 ? -1.2 : -1.4), 0, 0, k]); } /* (la torche, moins haute et un peu moins forte : posee contre le chateau, elle en blanchissait les murs ; la petite lanterne un peu plus forte, son rond se voyait a peine) */ });
  if (typeof lumieresBatA !== 'undefined' && lumieresBatA > 0.02) { const B = new Map(); /* (un batiment : une seule lumiere, au milieu de ses fenetres) */
    trousBat.forEach((g) => { if (!g.hote.parent || g.hote.visible === false) return; let b = B.get(g.hote); if (!b) { b = { x: 0, y: 0, z: 0, n: 0 }; B.set(g.hote, b); } b.x += g.c.x; b.y += g.c.y; b.z += g.c.z; b.n++; });
    B.forEach((b, hote) => { const x = b.x / b.n, z = b.z / b.n, dx = x - hote.position.x, dz = z - hote.position.z, d = Math.hypot(dx, dz) || 1; /* (poussee un peu hors des murs, pour eclairer le sol devant) */
      L.push(['b' + Math.round(x * 4) + '_' + Math.round(z * 4), x + dx / d * 0.6, b.y / b.n + 0.2, z + dz / d * 0.6, lumieresBatA * VRAIES_LUMIERES.bati, 3]); }); }
  /* LES MEMES LUMIERES OU QUE REGARDE LA CAMERA (12/11/2026, « pourquoi, quand je deplace la cam, les lumieres s'intensifient ou baissent ? », Mathieu : elles
     allaient aux sources les plus proches du point regarde, et passaient de l'une a l'autre en fondu quand la camera bougeait). L'ordre ne depend plus de la
     camera : les lanternes d'abord, les plus proches du milieu de la ferme, puis les batiments. */
  /* LES LUMIERES LA OU L'ON REGARDE (09/12/2026, « le lampadaire rouge diffuse la lumiere partout, meme sur la culture de nenuphars ; le lampadaire violet ne le
     fait pas, pourquoi ? », « la lumiere fonctionne sur le chateau, mais sur la geliere, la cabane non », Mathieu) : les douze lumieres allaient aux douze lanternes
     les plus proches du milieu de la ferme, toujours les memes ; sur une ferme qui en a plus, celles du bord n'avaient qu'un rond peint au sol, sans rien eclairer
     autour. Elles vont maintenant aux sources les plus proches de l'endroit que regarde la camera (VISEE), les batiments a peine apres les lanternes ; une source
     deja servie garde sa lumiere tant qu'elle reste parmi les plus proches (4 de marge), pour ne pas passer de l'une a l'autre au moindre mouvement : les
     changements se font au bord de l'ecran ou au-dela */
  const vx = typeof VISEE !== 'undefined' ? VISEE.x : 0, vz = typeof VISEE !== 'undefined' ? VISEE.z : 0, servies = new Set((LUM_J.P || []).filter((p) => p.cle && p.o.intensity > 0.01).map((p) => p.cle));
  L.forEach((s) => { s[6] = s[5] * 2.7 /* (les lampadaires d'abord : une fenetre luit deja toute seule, un lampadaire sans vraie lumiere laisse les murs dans le noir, 29/12/2026) */ + Math.hypot(s[1] - vx, s[3] - vz) - (servies.has(s[0]) ? 4 : 0); }); L.sort((a, b) => a[6] - b[6]); return L;
}
/* LES LAMPES CREEES DES L'ACCUEIL QUAND IL FAIT DEJA NUIT (27/12/2026, « check si on peut pas optimiser le chargement / lag », Mathieu) : le nombre de lampes de la
   scene fait partie de chaque programme de la carte graphique. Creees une demi-seconde apres l'arrivee sur la ferme, elles faisaient tout compiler deux fois : une
   fois avec une lampe, une fois avec vingt-cinq, d'un coup, la ferme figee plus de deux secondes (mesure sur le PC de Mathieu, traces/pf-arrivee-*). Creees
   (eteintes) avant la premiere image de l'ile, derriere l'ecran de chargement, tout se compile une seule fois. ?lampestot=0 : comme avant. */
const LAMPES_TOT = !/[?&]lampestot=0/.test(location.search);
/* 36 EN ELEVEE, 24 EN MOYENNE (29/12/2026, « on a toujours le soucis avec les lumieres qui ne reflechissent pas sur les batiments », Mathieu, une capture de l'atelier des
   tours a cote d'un lampadaire) : sa ferme a 27 sources (19 lampes et 8 batiments) ; en Moyenne, 12 places seulement, 6 lampes sur 16 a l'ecran n'etaient plus que
   peintes au sol, l'atelier des tours restait bleu nuit. Une lampe trop loin ou eteinte est sautee (LAMPES_BOUCLE) : les places de plus ne coutent presque rien. Au
   doigt, ou sans la boucle, le nombre d'avant */
const nLampes = () => { const V = VRAIES_LUMIERES, haute = typeof GRAPH !== 'undefined' && GRAPH.ombres === 'haute'; return LAMPES_BOUCLE ? (haute ? V.n : V.nMoyen) : (haute ? 24 : V.nDoigt); };
function creerLampes() { const J = LUM_J, V = VRAIES_LUMIERES, n = nLampes(); J.teinte = new T.Color(V.couleur); J.P = []; for (let i = 0; i < n; i++) { const o = new T.PointLight(V.couleur, 0, V.portee, V.chute); o.castShadow = false; scene.add(o); J.P.push({ o, cle: null, cible: 0 }); } }
/* LES LAMPES EN BOUCLE (27/12/2026, meme demande) : three.js recopie le calcul d'une lampe autant de fois qu'il y a de lampes (vingt-cinq) dans chaque programme
   de la carte graphique, avec une lecture d'image chacune : longs a compiler (l'arrivee, chaque premiere vague, chaque lieu), et toutes les lampes sont calculees a
   chaque point de l'ecran, meme eteintes, meme trop loin. Ici une vraie boucle, qui saute une lampe eteinte ou trop loin : elle n'ajoutait que zero, l'image est la
   meme. La palette du dessin anime (grad, 3 couleurs, sans niveaux reduits) est lue a son niveau 0, comme avant. Aucune lampe du jeu ne fait d'ombre ; s'il en
   venait une, le calcul de three.js reprend. ?lampesboucle=0 : comme avant. */
const LAMPES_BOUCLE = (/[?&]lampesboucle=1/.test(location.search) || (!/[?&]lampesboucle=0/.test(location.search) && !DOIGT)) && !!rendu.capabilities.isWebGL2;   /* (au doigt : jamais essaye sur un vrai telephone, et mesure le 29/12/2026 : 10 % de gagnes seulement a 12 lampes, pas de quoi risquer ; ?lampesboucle=1 pour l'essayer) */
if (LAMPES_BOUCLE) { const C = T.ShaderChunk, L = C.lights_fragment_begin, i = L.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'), j = L.indexOf('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )'), lu = 'return texture2D( gradientMap, coord ).rgb;';
  if (i >= 0 && j > i && C.gradientmap_pars_fragment.includes(lu)) {
    C.gradientmap_pars_fragment = C.gradientmap_pars_fragment.replace(lu, 'return textureLod( gradientMap, coord, 0.0 ).rgb;');
    C.lights_fragment_begin = L.slice(0, i) + '#if NUM_POINT_LIGHT_SHADOWS > 0\n' + L.slice(i, j) + `#elif ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	for ( int iLampe = 0; iLampe < NUM_POINT_LIGHTS; iLampe ++ ) {
		pointLight = pointLights[ iLampe ];
		if ( pointLight.color != vec3( 0.0 ) ) {
			getPointDirectLightIrradiance( pointLight, geometry, directLight );
			if ( directLight.visible ) { RE_Direct( directLight, geometry, material, reflectedLight ); }
		}
	}
#endif
` + L.slice(j); } }
function lampesTot() { try { if (LAMPES_TOT && !LUM_J.P && GRAPH.lumieres !== false && !ETAT_TEST.sansLum && S_ && ilFaitNuit()) creerLampes(); } catch (e) { /* (elles se creeront a la premiere lanterne, comme avant) */ } } /* (aussi appelee par construireIle, 33-demarrage.js, avant la toute premiere image) */
function majVraiesLumieres(dt) { /* a chaque image, apres les lanternes */
  const J = LUM_J, V = VRAIES_LUMIERES, la = vraiesLumieresLa();
  /* QUALITE BASSE : LES LAMPES S'EN VONT POUR DE BON (29/12/2026, l'iPad de Mirabelle) : eteintes, elles restaient dans la scene, donc dans chaque programme de la carte graphique : passer de Moyenne a
     Basse n'allegeait presque rien la nuit (mesure : 11,6 ms avec les ombres et les lampes, 6 sans elles, la meme image). Elles reviennent si la qualite remonte */
  if (!la && !J.actif) { if (J.P && GRAPH.lumieres === false && !J.P.some((p) => p.o.intensity > 0.01)) { J.P.forEach((p) => { scene.remove(p.o); if (p.o.dispose) p.o.dispose(); }); J.P = null; J.S = []; } if (enAccueil) lampesTot(); return; }
  /* (09/12/2026, « augmente le nombre de vraies lumieres », Mathieu : 24 en qualite Elevee, 12 en Moyenne ; changer de qualite refait les lumieres, et les matieres se
     refont une fois, un court arret) */
  const nV = nLampes();
  if (J.P && J.P.length !== nV) { J.P.forEach((p) => { scene.remove(p.o); if (p.o.dispose) p.o.dispose(); }); J.P = null; J.t = 0; }
  J.t -= dt; if (J.t <= 0 || !la) { J.t = V.relu; J.S = la ? sourcesLumiere().slice(0, nV) : []; }
  const S0 = J.S || [];
  if (!J.P) { if (!S0.length) return; creerLampes(); } /* (creees a la premiere lanterne allumee) */
  /* chaque lumiere garde sa source tant qu'elle est voulue ; une lumiere libre (eteinte) prend une source pas encore servie */
  const sombre = Math.max(typeof NUIT_J !== 'undefined' && NUIT_J ? NUIT_J.k : 0, (typeof NUIT_F !== 'undefined' && NUIT_F && NUIT_F.actif) || (typeof NUIT !== 'undefined' && NUIT && NUIT.actif) ? 1 : 0), F = V.force * (V.jour + (1 - V.jour) * sombre); /* (sous la pluie en plein jour, elles eclairent bien moins : le soleil est encore la) */
  const voulues = new Map(S0.map((s) => [s[0], s]));
  J.P.forEach((p) => { const s = p.cle && voulues.get(p.cle); if (s) { p.cible = s[4] * F; p.o.position.set(s[1], s[2], s[3]); p.o.distance = V.portee * (s[7] || 1); voulues.delete(p.cle); } else p.cible = 0; });
  J.P.forEach((p) => { if (p.cible || p.o.intensity > 0.01 || !voulues.size) return; const [cle, s] = voulues.entries().next().value; voulues.delete(cle); p.cle = cle; p.o.position.set(s[1], s[2], s[3]); p.o.distance = V.portee * (s[7] || 1); p.cible = s[4] * F; });
  let allume = false;
  J.P.forEach((p) => { const i = p.o.intensity; p.o.intensity = p.cible > i ? Math.min(p.cible, i + dt * V.fondu) : Math.max(p.cible, i - dt * V.fondu); p.o.color.copy(J.teinte); /* (sa couleur : les nuits du jeu bleuissent toutes les lumieres de la scene) */
    if (p.o.intensity > 0.01) allume = true; else if (!p.cible) p.cle = null; });
  /* les lanternes : celle qui porte une vraie lumiere ne garde que la lueur de son verre, sans le rond peint au sol ; une lanterne sans vraie lumiere (plus de
     sources que de lumieres, la ferme vue de loin) garde son halo et son rond, sinon elle parait eteinte (« sur ma map on voit rien », Mathieu, 12/11/2026) */
  const servie = new Map(); J.P.forEach((p) => { if (p.cle) servie.set(p.cle, Math.min(1, p.o.intensity / Math.max(0.01, F))); });
  lanternesAnim.forEach((A) => { const q = A.halo.position, t = la ? servie.get('l' + Math.round(q.x * 4) + '_' + Math.round(q.z * 4)) || 0 : 0;
    A.halo.scale.setScalar(A.r * HALO_LANTERNE.taille * (1 - (1 - V.verre) * t)); if (A.sol) { const j = SOL_JOUR * (1 - nuitLanternes()); A.sol.material.opacity = Math.max(1 - t, j) * A.a; A.sol.visible = A.a > 0.01 && (t < 0.99 || j > 0.01); } });
  J.actif = la || allume;
}
