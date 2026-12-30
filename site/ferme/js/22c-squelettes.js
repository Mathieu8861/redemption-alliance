'use strict';
/* LES MONSTRES A SQUELETTE (25/10/2026, palier 9, l'ile de Moon). Premier essai le matin : un squelette fait main et 3 animations, « on dirait un robot,
   il marche et tape tout le temps de la meme maniere, il est vide ce boss » (Mathieu). Le soir : Moon rige par Mixamo (le squelette d'un vrai
   personnage : dos, cou, tete) et une selection de mouvements de ses packs (blender/moon-anime.py), rangee par familles : repos, marche, course,
   coup, tourbillon, bond, rugir, touche, mort, saut. Le jeu tire au hasard dans une famille (jamais deux fois le meme d'affilee), change de repos
   toutes les quelques secondes, regle la marche sur sa vitesse, le fait encaisser les gros coups, rugir a son arrivee et quand il enrage,
   tomber a sa mort. Les coups touchent aux instants ou le marteau arrive en bas (lus sur chaque animation au chargement) : au sol, le grand
   impact et son petit cratere ; dans l'air (un coup balaye), une onde et de la poussiere. Chaque monstre a sa copie du squelette. */
/* Le soir du 25/10 : les Kannibouls et les Tortues, rattaches a leur squelette Mixamo (blender/lier-squelette.py : masques, cheveux et carapace
   rigides) puis assembles avec leurs mouvements et leur arme (blender/monstre-anime.py). Leurs coups et leurs tirs partent a l'instant ou une main ou
   un pied va le plus vite, lu sur chaque animation (attaqueSquelette) ; leurs sorts jouent un geste (gesteSort). */
const SQUELETTES_A_CHARGER = [['moon', 4.6], ['jav', 2.1], ['sarbak', 1.7], ['ark', 2.2], ['tam', 1.9], ['ebil', 3.0], ['tortue-bleue', 1.8], ['tortue-jaune', 1.8], ['tortue-rouge', 1.8], ['tortue-verte', 1.8], ['lemurien', 2.3], ['gorille-roi', 2.3], ['golem-lune', 3.4], ['tortue-corail', 3.0], ['abraknyde', 2.4], ['semeur', 3.2], ['tronknyde', 1.1], ['venerable', 2.4], ['sombre', 2.6], ['abrakne', 1.2], ['abrakne-sombre', 1.5], ['araknotron', 2.2], ['abrakleur', 4.1], ['arbre-collant', 2.0], ['ancestral', 3.6], ['chene-mou', 4.4], ['tetard', 1.1], ['crapaud', 2.0], ['fouette', 2.5], ['triton', 3.2], ['axolotl', 2.2], ['mere', 5.0]]
  .map(([n, h]) => [n, 'assets/modeles/jeu/' + n + '-anime.glb', h]); /* (charges a la demande : chargerSquelettes(noms), pour l'Arene dev) */
/* (28/10/2026) le Lemurien tiki, anime a la main dans Blender (blender/lemurien-anime.py, lemurien-export.py), pas par Mixamo (« c'est des creatures,
   Mixamo c'est plus pour des humanoides », Mathieu) : son squelette n'a pas de hanches Mixamo, la vitesse naturelle de sa marche et de sa course
   (sur place) est donnee ici, en unites du jeu par seconde */
const ALLURES = { lemurien: { marche: 0.97, course: 2.97 }, abraknyde: { marche: 0.317, course: 1.723 }, venerable: { marche: 0.393, course: 2.133 }, sombre: { marche: 0.357, course: 1.939 }, abrakne: { marche: 1.347, course: 3.234 }, 'abrakne-sombre': { marche: 1.408, course: 3.379 }, araknotron: { marche: 1.867, course: 4.482 }, abrakleur: { marche: 1.395, course: 2.792 }, ancestral: { marche: 0.466, course: 1.863 }, 'chene-mou': { marche: 0.796, course: 4.325 }, semeur: { marche: 0.52, course: 2.226 }, tronknyde: { marche: 0.478, course: 1.974 }, tetard: { marche: 0.461, course: 1.988 }, crapaud: { marche: 0.864, course: 3.403 }, fouette: { marche: 0.91, course: 2.73 }, triton: { marche: 1.291, course: 3.227 }, axolotl: { marche: 0.661, course: 1.525 }, mere: { marche: 0.866, course: 2.969 } }; /* (les amphibiens de la Saison des pluies, 13/11/2026 : blender/palier11/*.py, leurs bonds et leurs pas, mesures a l'export) */ /* (le Semeur et le Tronknyde, 05/11/2026 : semeur-export.py, tronknyde-export.py) */ /* (l'Abraknyde, 05/11/2026 : sa marche lourde et son pas presse, blender/palier10/abraknyde-export.py) */ /* (a 2,3 de haut, boss du 28/10/2026 : 0,8 et 2,45 a 1,9) */
const FAMILLES_BOUCLE = new Set(['repos', 'marche', 'course']);
/* (26/10/2026, « les monstres sont au ralenti, t'as l'impression qu'ils sont en x0.5 », Mathieu : les mouvements de Mixamo ont le rythme d'un vrai
   corps, plus lent que nos monstres de dessin anime ; tous un peu plus vifs, et une course ou une marche jamais jouee sous 90 % de sa vitesse) */
const VIF = 1.2, ALLURE_MIN = 0.9, ALLURE_MAX = 1.8;
/* (25/11/2026, « certains monstres, quand ils vont trop vite, continuent a glisser sur le sol », Mathieu : au-dela de 1,8 fois leur allure naturelle, leurs pieds ne
   suivaient plus ; ALLURE_MAX_PAR[modele] laisse accelerer davantage les jambes de ceux qui vont beaucoup plus vite que leur course : les mutants du labo, 27n) */
const ALLURE_MAX_PAR = {}, allureMax = (mo) => (mo && mo.d && ALLURE_MAX_PAR[mo.d.modele]) || ALLURE_MAX;
/* la vitesse de toutes leurs animations, par-dessus (26/10/2026, « pourquoi je ressens ca moi ? j'ai pas ce ressenti sur les autres monstres », Mathieu) :
   les mouvements captures sur de vrais acteurs paraissent au ralenti sur nos petits monstres de dessin anime ; Mathieu la regle dans l'Arene dev */
let VITESSE_ANIM = (() => { try { return +localStorage.getItem('ferme-vitesse-anim') || 1.25; } catch (e) { return 1.25; } })();
/* (27/10/2026, apres ses essais : « les Kannibouls a x1,75, sinon ca fait l'effet de ralenti », les Tortues a x1,25 ; le reglage ne sert plus qu'a Moon) */
const VITESSE_FAMILLE = { jav: 1.75, sarbak: 1.75, ark: 1.75, tam: 1.75, ebil: 1.75, 'tortue-bleue': 1.25, 'tortue-jaune': 1.25, 'tortue-rouge': 1.25, 'tortue-verte': 1.25, lemurien: 1.15, 'gorille-roi': 1.45, 'golem-lune': 1.25, 'tortue-corail': 1.4, abraknyde: 1.2, semeur: 1.2, tronknyde: 1.2, venerable: 1.1, sombre: 1.0, abrakne: 1.0, 'abrakne-sombre': 1.0, araknotron: 1.0, abrakleur: 1.0, 'arbre-collant': 1.0, ancestral: 1.0, 'chene-mou': 1.0, tetard: 1.1, crapaud: 1.0, fouette: 1.05, triton: 1.0, axolotl: 1.0, mere: 1.0 }; /* (les 4 boss du 28/10/2026, « vifs », Mathieu ; le golem, de pierre, un peu plus lourd) */
const vitAnim = (mo) => ((mo && mo.d && VITESSE_FAMILLE[mo.d.modele]) || VITESSE_ANIM) * ((mo && mo.d && mo.d.vivacite) || 1); /* (vivacite : un monstre plus vif que sa famille, Moon a +25 %, 30/10/2026) */
const vif = (mo) => VIF * vitAnim(mo);
const FAMILLES_COUP = ['coup', 'tourbillon'];
const FAMILLES_GESTE = ['coup', 'tir', 'sort', 'bond', 'fouet', 'toupie', 'ruee']; /* (les monstres sans marteau : l'instant du coup, celui ou une main ou un pied va le plus vite ; fouet, toupie et ruee : les sorts des boss du 28/10/2026) */
const BOUTS = ['mixamorigRightHand', 'mixamorigLeftHand', 'mixamorigRightFoot', 'mixamorigLeftFoot', 'mainD', 'mainG', 'queue7', 'griffeD', 'griffeG', 'machoire']; /* (griffeD, griffeG : les branches de l'Abraknyde, 05/11/2026 ; machoire : les pinces des araignees du palier 10, 08/11/2026) */ /* (mainD, mainG, queue7 : les pattes et le bout de la queue du Lemurien) */
const MAT_CONTOUR_SQ = (() => { const m = new T.MeshBasicMaterial({ color: '#3a2b1f', side: T.BackSide, skinning: true });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * 0.006;'); }; m.customProgramCacheKey = () => 'contour-squelette'; /* (07/11/2026 : « normal » et non « objectNormal », qui n'existe pas dans un MeshBasicMaterial sans carte d'environnement : le shader ne compilait pas et le contour ne s'est jamais dessine depuis le 26/10) */ return m; })();
/* le rendu du jeu : la peau en toon, texture prise telle quelle, sans ombre recue (elle faisait des taches « feuillage »), un contour qui suit le
   squelette ; le marteau, fait main, passe par versToon comme les autres modeles */
/* (25/12/2026, « ouais sans contour j'aime bien », puis « ouais » pour tous les joueurs, Mathieu) plus de trait noir autour des monstres animes ; la meme regle
   (sansTraitVivant, 09-modeles.js) vaut pour les monstres, les betes et les personnages faits de pieces fixes. window.MONSTRES_SANS_CONTOUR = false le remet. */
const sansTraitMonstre = () => sansTraitVivant();
function preparerSquelette(sc, nom) {
  const peau = []; sc.traverse((o) => { if (o.isSkinnedMesh) peau.push(o); });
  const mart = sc.getObjectByName('marteau'); if (mart) versToon(mart, { normales: 0.01, sansContour: SC_MONSTRES });
  peau.forEach((m) => { m.userData.matOrig = m.userData.matOrig || m.material.name; /* (le nom de la matiere du fichier : les couleurs du perso s'y retrouvent, 29zzx, 14/12/2026) */ const map = m.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; }
    const emi = m.material.emissiveMap || null; if (emi) { emi.encoding = T.LinearEncoding; emi.needsUpdate = true; } /* (les yeux qui luisent : l'image d'emission de l'Abraknyde, 05/11/2026) */
    m.material = new T.MeshToonMaterial(Object.assign({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide }, emi ? { emissiveMap: emi, emissive: new T.Color('#ffffff') } : {})); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false;
    if (sansTraitMonstre(nom)) return; const k = new T.SkinnedMesh(m.geometry, MAT_CONTOUR_SQ); k.name = 'contour'; k.bind(m.skeleton, m.bindMatrix); k.frustumCulled = false; m.parent.add(k); });
}
const trouverCaisse = (g) => { let c = null; g.traverse((o) => { if (!c && o.isMesh && /^caisse/.test(o.name)) c = o; }); return c; };
const familleDe = (nom) => nom.replace(/_\d+$/, '');
/* (31/10/2026) le Gorille roi vise comme Moon, avec ses poings au lieu du marteau (« refais son pack d'animation, dans le meme style que le Moon »,
   Mathieu) : ses coups se calent sur le perso, ses zones a sa couleur, le moulinet, le bond qui retombe poings au sol */
const POINGS = new Set(['gorille-roi']);
/* ce qui frappe : la caisse du marteau de Moon, ou les poings du Gorille (le plus bas des deux, ou entre les deux quand ils tombent ensemble) ; une
   fonction qui rend son bas (y) et sa position (p) dans la pose du moment */
function frappeur(g, poings) {
  const ca = trouverCaisse(g); if (ca) { const b = new T.Box3(); return () => { b.setFromObject(ca); return { y: b.min.y, p: b.getCenter(new T.Vector3()) }; }; }
  const D = poings && g.getObjectByName('mixamorigRightHand'), G = poings && g.getObjectByName('mixamorigLeftHand'); if (!D || !G) return null;
  return () => { const a = D.getWorldPosition(new T.Vector3()), b = G.getWorldPosition(new T.Vector3()), p = Math.abs(a.y - b.y) < 0.35 ? a.add(b).multiplyScalar(0.5) : a.y < b.y ? a : b; return { y: p.y, p }; };
}
const armeDe = (d) => d.poings ? 'ses poings' : 'son marteau';
/* sur place : le jeu deplace le monstre lui-meme ; la vitesse naturelle de la marche et de la course est notee avant (pour regler leur cadence).
   La piste des hanches est dans le repere du squelette, tourne d'un quart de tour : la verticale du jeu y est un autre axe. On garde la hauteur
   des hanches (elles montent et descendent, s'accroupissent, tombent a la mort) et on retire seulement le deplacement a plat. (26/10/2026 : on
   gardait l'avance et on figeait la hauteur, les monstres avancaient puis reculaient a chaque pas, et leur chute de mort flottait) */
/* le chemin d'une roulade, avant de la mettre sur place : la part du trajet faite a chaque instant (le jeu fait avancer la Tortue comme ses pieds) */
function trajet(clip, hips) {
  const tr = clip.tracks.find((t) => /Hips\.position$/.test(t.name)); if (!tr || !hips || !hips.parent) return null;
  const up = new T.Vector3(0, 1, 0).applyQuaternion(hips.parent.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
  const v = tr.values, n = v.length / 3, plat = (i) => { const p = new T.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); return p.addScaledVector(up, -p.dot(up)); };
  const h0 = plat(0), dir = plat(n - 1).sub(h0), L = dir.length() || 1; dir.normalize();
  return { t: Array.from(tr.times), s: Array.from({ length: n }, (_, i) => Math.max(0, Math.min(1, plat(i).sub(h0).dot(dir) / L))) };
}
function surPlace(clip, hips) {
  const tr = clip.tracks.find((t) => /Hips\.position$/.test(t.name)); if (!tr || !hips || !hips.parent) return 0;
  const up = new T.Vector3(0, 1, 0).applyQuaternion(hips.parent.getWorldQuaternion(new T.Quaternion()).invert()).normalize(), ech = hips.parent.getWorldScale(new T.Vector3()).x;
  const v = tr.values, n = v.length / 3, P = (i) => new T.Vector3(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]), plat = (p) => p.clone().addScaledVector(up, -p.dot(up));
  const h0 = plat(P(0)), d = h0.distanceTo(plat(P(n - 1))) * ech;
  for (let i = 0; i < n; i++) { const r = h0.clone().addScaledVector(up, P(i).dot(up)); v[i * 3] = r.x; v[i * 3 + 1] = r.y; v[i * 3 + 2] = r.z; }
  return clip.duration > 0 ? d / clip.duration : 0;
}
/* les instants ou le marteau arrive en bas pendant un coup : les creux de la hauteur de la caisse (au sol, ou a hauteur de taille pour un coup
   balaye) ; a defaut, l'instant ou il va le plus vite */
/* un clone du squelette sans recopier ses donnees (27/10/2026, « j'ai des petits freeze », Mathieu) : Object3D.copy recopie userData en JSON, et celui
   du modele porte toutes ses animations ; chaque arrivee de monstre les serialisait, 11 a 57 ms d'un bloc */
/* LES YEUX QUI LUISENT DANS LA NUIT (08/11/2026, « les Abraknydes, on devrait plus voir leurs yeux jaunes dans la nuit, et les Abraknes des yeux rouges », Mathieu) :
   le voile de la nuit (nuitForet) est pose sur l'ecran, au-dessus de la 3D : un oeil qui luit dans la scene s'y eteint comme le reste. Les yeux, reperes sur un
   rendu de face puis touches par un rayon (blender : scratchpad yeux/face.py et rayons.py), sont des points accroches a l'os qui les porte ; la nuit, de petites
   lueurs les suivent au-dessus du voile (yeuxNuit, 21-combat.js), seulement quand le monstre regarde vers toi. Par oeil : [x, y, z, normale x, y, z, rayon,
   couleur] dans le repere du modele charge ; j : jaune (les arbres, le cavalier de l'Araknotron), r : rouge (les araignees, l'oeil du Chene Mou). L'Arbre Collant
   n'a pas d'yeux. */
const YEUX_P10 = {
  'abraknyde': [[-0.17, 1.4042, 0.4956, -0.204, -0.101, 0.974, 0.0446, 'j'], [0.2035, 1.402, 0.4934, 0.159, -0.118, 0.98, 0.0446, 'j']],
  'venerable': [[-0.1268, 1.6135, 0.3682, -0.245, 0.149, 0.958, 0.0357, 'j'], [0.1633, 1.6081, 0.3577, 0.277, 0.126, 0.952, 0.0357, 'j']],
  'sombre': [[-0.217, 1.8305, 0.506, -0.149, -0.353, 0.924, 0.0378, 'j'], [0.2134, 1.8324, 0.5081, 0.155, -0.319, 0.935, 0.0378, 'j']],
  'tronknyde': [[-0.1136, 0.6613, 0.2705, -0.167, -0.07, 0.983, 0.0221, 'j'], [0.1273, 0.6622, 0.2701, 0.272, 0.063, 0.96, 0.0221, 'j']],
  'semeur': [[-0.1261, 2.5374, 0.8932, -0.491, -0.217, 0.844, 0.0372, 'j'], [0.1209, 2.5467, 0.8917, 0.357, -0.902, 0.243, 0.0372, 'j']],
  'abrakleur': [[-0.0816, 2.886, 0.1512, -0.954, -0.11, 0.28, 0.0165, 'j'], [0.0672, 2.8916, 0.159, 0.871, 0.094, 0.482, 0.0165, 'j']],
  'ancestral': [[-0.6585, 3.1595, -0.1775, -0.487, -0.681, 0.547, 0.0483, 'j'], [-0.4713, 3.1716, -0.1861, 0.485, -0.57, 0.664, 0.0483, 'j'], [0.7362, 3.2501, -0.0621, -0.29, 0.063, 0.955, 0.0483, 'j'], [0.9173, 3.2199, -0.0794, 0.357, 0.185, 0.916, 0.0483, 'j'], [-1.6305, 2.3686, 0.2868, -0.596, 0.143, 0.79, 0.0483, 'j'], [-1.4313, 2.3807, 0.2967, 0.285, 0.28, 0.917, 0.0483, 'j'], [1.4124, 2.423, 0.3233, -0.394, -0.402, 0.826, 0.0483, 'j'], [1.6298, 2.3928, 0.3234, 0.24, -0.432, 0.869, 0.0483, 'j']],
  'chene-mou': [[-0.0147, 2.7285, 0.9929, -0.033, 0.146, 0.989, 0.2476, 'r']],
  'abrakne': [[-0.112, 0.6896, 0.3365, -0.434, -0.036, 0.9, 0.0202, 'r'], [0.102, 0.6888, 0.3438, 0.554, -0.077, 0.829, 0.0202, 'r']],
  'abrakne-sombre': [[-0.0938, 0.6871, 0.496, -0.288, 0.189, 0.939, 0.023, 'r'], [0.0932, 0.6884, 0.4968, 0.564, -0.329, 0.757, 0.023, 'r']],
  'araknotron': [[-0.0923, 1.705, -0.2346, -0.546, -0.622, 0.562, 0.021, 'j'], [0.0581, 1.7021, -0.2107, 0.004, -0.568, 0.823, 0.021, 'j'], [-0.1435, 0.6143, 0.154, -0.266, -0.481, 0.836, 0.0252, 'r'], [0.132, 0.6223, 0.1566, 0.45, -0.37, 0.812, 0.0252, 'r']]
};
function poserYeux(nom, g) {
  const L = YEUX_P10[nom]; if (!L) return; g.updateMatrixWorld(true); const sks = []; g.traverse((o) => { if (o.isSkinnedMesh) sks.push(o); }); if (!sks.length) return;
  const v = new T.Vector3(), avant = new T.Vector3(0, 0, 1);
  L.forEach(([x, y, z, nx, ny, nz, r, c]) => {
    const P = new T.Vector3(x, y, z).applyMatrix4(g.matrixWorld); let os = null, bd = Infinity;
    sks.forEach((sk) => { const pos = sk.geometry.attributes.position, SI = sk.geometry.attributes.skinIndex, SW = sk.geometry.attributes.skinWeight;
      for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k).applyMatrix4(sk.matrixWorld); const d = v.distanceToSquared(P); if (d >= bd) continue; bd = d;
        let m = 0, w = -1; for (let q = 0; q < 4; q++) { const ww = SW.array[k * 4 + q]; if (ww > w) { w = ww; m = SI.array[k * 4 + q]; } } os = sk.skeleton.bones[m]; } }); /* (l'os qui porte le point de la peau le plus proche) */
    if (!os) return; const inv = new T.Matrix4().copy(os.matrixWorld).invert(), o = new T.Object3D(); o.name = 'oeilP10'; o.position.copy(P).applyMatrix4(inv);
    const n = new T.Vector3(nx, ny, nz).add(avant).normalize().transformDirection(inv); /* (tiree vers l'avant : un rayon qui touche le bord d'une paupiere renvoie une normale de travers) */
    o.userData.oeil = { n: n.toArray(), r, c }; os.add(o);
  });
}
/* L'ARC DE L'ARAKNOTRON (08/11/2026, « le petit bonhomme orange, je le vois bien avec un arc », Mathieu) : son cavalier n'a qu'un os par bras (cbras.G,
   cbrasG une fois charge) ; sa main, c'est le bout du bras : la moyenne des points de la peau les plus eloignes de l'epaule parmi ceux que cet os porte.
   On y accroche « mainG » (ses fleches en partent, mainSquelette) et un arc tenu droit, la courbe vers l'avant ; les copies du modele les gardent. */
function arcCavalier(H) {
  const g = new T.Group(), b = H * 0.3, P0 = new T.Vector3(0, -H / 2, -b), P2 = new T.Vector3(0, H / 2, -b);
  const bois = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(P0, new T.Vector3(0, 0, b), P2), 18, H * 0.045, 6, false), mat('#a0662e'));
  const poignee = new T.Mesh(new T.CylinderGeometry(H * 0.065, H * 0.065, H * 0.18, 8), mat('#e8b84a'));
  const corde = new T.Mesh(new T.CylinderGeometry(H * 0.012, H * 0.012, H, 4), mat('#fff4dc')); corde.position.z = -b;
  const fl = new T.Group(), tige = new T.Mesh(new T.CylinderGeometry(H * 0.016, H * 0.016, H * 0.8, 5), mat('#e2d2a8')), pointe = new T.Mesh(new T.ConeGeometry(H * 0.05, H * 0.14, 5), mat('#b8bec8')), plume = new T.Mesh(new T.BoxGeometry(H * 0.012, H * 0.09, H * 0.14), mat('#e8413a'));
  tige.rotation.x = Math.PI / 2; pointe.rotation.x = Math.PI / 2; pointe.position.z = H * 0.46; plume.position.z = -H * 0.32; fl.add(tige, pointe, plume); fl.position.z = -b + H * 0.36; g.add(fl); /* (une fleche encochee : on lit tout de suite un arc) */
  g.add(bois, poignee, corde); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function armerAraknotron(g) {
  g.updateMatrixWorld(true); let sk = null; g.traverse((o) => { if (o.isSkinnedMesh && !sk) sk = o; }); if (!sk) return;
  const B = sk.skeleton.bones, i = B.findIndex((b) => b.name === 'cbrasG' || b.name === 'cbras.G'); if (i < 0) return; const os = B[i];
  const geo = sk.geometry, P = geo.attributes.position, SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, inv = sk.skeleton.boneInverses[i], L = [];
  for (let k = 0; k < P.count; k++) { let m = 0, w = -1; for (let c = 0; c < 4; c++) { const x = SW.array[k * 4 + c]; if (x > w) { w = x; m = SI.array[k * 4 + c]; } } if (m !== i) continue;
    L.push(new T.Vector3().fromBufferAttribute(P, k).applyMatrix4(sk.bindMatrix).applyMatrix4(inv)); }
  if (L.length < 4) return; L.sort((a, b) => b.length() - a.length()); const n = Math.max(3, Math.round(L.length * 0.06)), main = new T.Vector3(); for (let k = 0; k < n; k++) main.add(L[k]); main.divideScalar(n);
  const lien = new T.Object3D(); lien.name = 'mainG'; lien.position.copy(main); os.add(lien); g.updateMatrixWorld(true);
  const sc = new T.Vector3(), q = new T.Quaternion(); lien.getWorldScale(sc); lien.getWorldQuaternion(q);
  const voulu = new T.Quaternion().setFromEuler(new T.Euler(0, 1.05, -0.26, 'YXZ')); /* (la courbe vers l'avant et vers sa gauche, le haut un peu penche dehors : de face, on voit l'arc et pas sa tranche) */
  const arc = arcCavalier(Math.max(0.6, main.length() * sc.x * 2.7)); arc.quaternion.copy(q.invert().multiply(voulu)); arc.scale.setScalar(1 / sc.x); lien.add(arc);
}
function cloneNu(M) { const ud = M.userData; M.userData = {}; try { return T.SkeletonUtils.clone(M); } finally { M.userData = ud; } }
function instantsCoup(g, clip, poings) {
  const c = cloneNu(g), fr = frappeur(c, poings); if (!fr) return [{ t: clip.duration * 0.45, sol: true }];
  const mx = new T.AnimationMixer(c); mx.clipAction(clip).play(); const P = [], dt = 1 / 60, [fen, chute] = poings ? [0.5, 0.8] : [0.4, 1.3]; /* (un poing tombe de moins haut qu'un marteau : le bas du bras du Gorille, 1 en 0,5 s pour son poing abattu) */
  for (let t = 0; t <= clip.duration; t += dt) { mx.setTime(t); c.updateMatrixWorld(true); const q = fr(); P.push({ t, y: q.y, p: q.p }); }
  const L = [];
  for (let i = 2; i < P.length - 2; i++) { const y = P[i].y; if (!(y < 1.1 && y <= P[i - 1].y && y <= P[i - 2].y && y < P[i + 1].y && y <= P[i + 2].y)) continue;
    let haut = y; for (let j = i; j >= 0 && P[i].t - P[j].t <= fen; j--) haut = Math.max(haut, P[j].y); /* (un vrai coup : le marteau vient de tomber d'au moins 1,3 ; pas la pose de garde, marteau bas, du debut ou de la fin) */
    if (haut - y > chute && P[i].p.z > 0.6 && P[i].t > 0.15 && P[i].t < clip.duration - 0.2 && (!L.length || P[i].t - L[L.length - 1].t > 0.3)) L.push({ t: P[i].t, sol: y < 0.35, d: Math.hypot(P[i].p.x, P[i].p.z), x: P[i].p.x, z: P[i].p.z, chute: haut - y }); }
  /* (P[i].p.z > 0.6 : devant lui ; le modele est a l'origine, tourne vers +z, l'avant du jeu. Un creux derriere lui, c'est l'elan, pas le coup) */
  if (!L.length) { let best = 0, k = 1; for (let i = 1; i < P.length; i++) { const v = P[i].p.distanceTo(P[i - 1].p); if (v > best) { best = v; k = i; } } L.push({ t: P[k].t, sol: false }); }
  return L;
}
/* un bond : quand ses hanches quittent le sol et quand elles y reviennent (0,4 au-dessus de leur hauteur de depart) */
function envol(g, clip) {
  const c = cloneNu(g), h = c.getObjectByName('mixamorigHips'); if (!h) return null; const mx = new T.AnimationMixer(c); mx.clipAction(clip).play(); const v = new T.Vector3(); let y0 = null, t0 = null, t1 = null;
  for (let t = 0; t <= clip.duration; t += 1 / 60) { mx.setTime(t); c.updateMatrixWorld(true); const y = h.getWorldPosition(v).y; if (y0 == null) y0 = y; if (y > y0 + 0.4) { if (t0 == null) t0 = t; t1 = t; } }
  return t0 == null ? null : [t0, t1];
}
/* le tourbillon : l'instant ou la caisse est la plus loin de lui, a mi-hauteur (le marteau tendu du moulinet), et ou elle est alors */
function brasTendu(g, clip, poings) { /* (le Gorille : le poing le plus loin de lui, bras tendu au ras du sol, 31/10/2026) */
  const c = cloneNu(g), ca = trouverCaisse(c), M = ca || !poings ? [] : ['mixamorigRightHand', 'mixamorigLeftHand'].map((n) => c.getObjectByName(n)).filter(Boolean); if (!ca && !M.length) return null;
  const mx = new T.AnimationMixer(c); mx.clipAction(clip).play(); const b = new T.Box3(), bas = ca ? 0.6 : 0.3; let m = null;
  for (let t = 0; t <= clip.duration; t += 1 / 60) { mx.setTime(t); c.updateMatrixWorld(true);
    (ca ? [b.setFromObject(ca).getCenter(new T.Vector3())] : M.map((o) => o.getWorldPosition(new T.Vector3()))).forEach((p) => { const d = Math.hypot(p.x, p.z);
      if (p.y > bas && p.y < 2.2 && (!m || d > m.d)) m = { t, d, x: p.x, z: p.z, y: p.y }; }); }
  return m;
}
function instantGeste(g, clip) {
  const c = cloneNu(g), os = BOUTS.map((n) => c.getObjectByName(n)).filter(Boolean); if (!os.length) return [{ t: clip.duration * 0.45 }];
  const mx = new T.AnimationMixer(c); mx.clipAction(clip).play(); const dt = 1 / 60, av = os.map(() => null); let best = 0, tb = clip.duration * 0.45;
  for (let t = 0; t <= clip.duration; t += dt) { mx.setTime(t); c.updateMatrixWorld(true);
    os.forEach((o, i) => { const p = o.getWorldPosition(new T.Vector3()); if (av[i] && t > clip.duration * 0.12 && t < clip.duration * 0.85) { const v = p.distanceTo(av[i]); if (v > best) { best = v; tb = t; } } av[i] = p; }); }
  return [{ t: tb }];
}
/* DES PIECES DESSINEES UNE FOIS A PART (30/12/2026, « ameliorer les chargements », Mathieu) : leurs matieres, leurs textures et leurs formes partent vers la carte graphique avant d'etre vues. La vue est posee loin
   au-dessus de tout : seules ces pieces se dessinent, avec les lampes de la scene (elles comptent dans chaque programme) ; les ombres ne bougent pas. Avant, chaque preparation repassait toute la scene en revue
   (rendu.compile, 0,08 a 0,3 s d'image figee au debut d'une vague). Ce qui est encore cache dans le lieu passe par toutPreparer : seulement les matieres jamais dessinees, quelques millisecondes a la fois */
let prepareEnCours = null;
function toutPreparer(budget) { /* rend une promesse ; budget : les millisecondes par image (10 en jeu, plus derriere le voile) */
  if (prepareEnCours) return prepareEnCours; const L = [], vus = new Set(), P = rendu.properties; scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { if (!vus.has(m)) { vus.add(m); if (!P.get(m).currentProgram) L.push(o); } }); }); if (!L.length) return Promise.resolve(0);
  const n = L.length; prepareEnCours = (async () => { while (L.length) { const t = performance.now(), lot = { isScene: true, fog: scene.fog, environment: scene.environment, traverseVisible: (f) => scene.traverseVisible(f), traverse: (f) => { while (L.length && performance.now() - t < (budget || 10)) f(L.shift()); } }; rendu.compile(lot, camera); await new Promise((r) => setTimeout(r, budget ? 0 : 30)); } return n; })().catch(() => 0).finally(() => { prepareEnCours = null; });
  return prepareEnCours;
}
function dessinerAPart(g) {
  if (typeof rendu === 'undefined' || !rendu || !camera || !g.children.length) return; const O = rendu.shadowMap, au = O.autoUpdate, be = O.needsUpdate, vue = camera.clone(), d = new T.Vector3(), rt = new T.WebGLRenderTarget(64, 64), av = rendu.getRenderTarget(), L = [];
  vue.position.y += 4000; vue.updateMatrixWorld(true); vue.getWorldDirection(d); g.position.copy(vue.position).addScaledVector(d, 10); g.traverse((o) => { if (o.frustumCulled) { L.push(o); o.frustumCulled = false; } }); scene.add(g);
  try { O.autoUpdate = O.needsUpdate = false; rendu.setRenderTarget(rt); rendu.render(scene, vue); } catch (e) { /* (le jeu continue sans) */ } finally { rendu.setRenderTarget(av); O.autoUpdate = au; O.needsUpdate = be; scene.remove(g); rt.dispose(); L.forEach((o) => { o.frustumCulled = true; }); }
}
function prechaufferSquelettes(noms) { /* (les shaders de leurs matieres prepares au chargement, pas au premier affichage en plein combat, 27/10/2026) */
  const L = noms.filter((n) => MODELES[n] && MODELES[n].userData.squelette).map((n) => clonerSquelette(n)); if (!L.length) return;
  const G = new T.Group(); L.forEach((g) => G.add(g)); dessinerAPart(G); L.forEach((g) => { g.userData.anim.mixer.stopAllAction(); });
}
const SQ_EN_COURS = {}; /* (un seul chargement par modele : les deux renforts d'un meme appel ne le chargent pas deux fois) */
async function chargerSquelettes(noms) {
  for (const [nom, url, h] of SQUELETTES_A_CHARGER) {
    if (MODELES[nom] || (noms && !noms.includes(nom))) continue;
    await (SQ_EN_COURS[nom] = SQ_EN_COURS[nom] || chargerSquelette(nom, url, h).finally(() => { delete SQ_EN_COURS[nom]; }));
  }
}
/* pas de contour noir sur les persos (« je prefere sans les contours noirs partout », 07/12/2026, et « on avait pas dit qu'on arretait les contours noirs partout ? », 25/12/2026, Mathieu) : les modeles du
   Sacrieur et de l'Enutrof portent leur trait dans le fichier, une coque dont les faces tournent a l'envers de leurs normales. Elle est retiree au chargement, avant toute copie ; les lignes dessinees
   (bouche, rides, doigts) restent, l'ordre des sommets ne change pas. window.PERSO_SANS_CONTOUR = false avant l'entree en jeu la garde. */
function sansTrait(gl) { if (window.PERSO_SANS_CONTOUR === false || !gl || gl.sansTrait) return gl; gl.sansTrait = true; const vides = [];
  gl.scene.traverse((x) => { const nom = x.isMesh && x.material ? String(x.material.name) : ''; if (!/^(encre|peau)$/.test(nom) || !x.geometry.index) return; const g = x.geometry, X = g.index, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, encre = nom === 'encre';
    if (!N) { if (encre) vides.push(x); return; } if (!encre && !U) return; let u0 = Infinity; if (!encre) for (let i = 0; i < U.count; i++) u0 = Math.min(u0, U.getX(i));
    const L = [], T3 = [], coque = new Uint8Array(P.count), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
    for (let i = 0; i < X.count; i += 3) { const q = X.getX(i), r = X.getX(i + 1), t = X.getX(i + 2); if (encre || (U.getX(q) === u0 && U.getX(r) === u0 && U.getX(t) === u0)) { a.fromBufferAttribute(P, q); b.fromBufferAttribute(P, r).sub(a); c.fromBufferAttribute(P, t).sub(a); n.fromBufferAttribute(N, q).add(m.fromBufferAttribute(N, r)).add(m.fromBufferAttribute(N, t)); if (b.cross(c).dot(n) < 0) { coque[q] = coque[r] = coque[t] = 1; continue; } T3.push(L.length); } L.push(q, r, t); }
    if (T3.length) { const hors = new Set(T3.filter((i) => coque[L[i]] + coque[L[i + 1]] + coque[L[i + 2]] > 1)); if (hors.size) { const K = L.slice(); L.length = 0; for (let i = 0; i < K.length; i += 3) if (!hors.has(i)) L.push(K[i], K[i + 1], K[i + 2]); } }   /* (une face douteuse accrochee a la coque part avec elle ; une ligne dessinee ne la touche pas) */
    if (!L.length) vides.push(x); else if (L.length < X.count) g.setIndex(new THREE.BufferAttribute(X.array instanceof Uint32Array ? new Uint32Array(L) : new Uint16Array(L), 1)); });
  vides.forEach((x) => { if (x.parent) x.parent.remove(x); x.geometry.dispose(); }); return gl; }
async function chargerSquelette(nom, url, h) {
  {
    try { const lu = window.corpsLu && window.corpsLu.url === url ? window.corpsLu.gl : null; window.corpsLu = null; const gl = lu || await new Promise((ok, ko) => chargeur.load(url + '?v=' + VERSION_MODELES, ok, undefined, ko)); /* (corpsLu, 27/12/2026 : le corps que essai-*.js vient de lire pour ses couleurs, sans y toucher ; il etait lu et decompresse trois fois a chaque arrivee) */
      if (typeof window.cpDejaLu === 'function') window.cpDejaLu(nom, gl); if (/^enuD[FH]/.test(nom)) sansTrait(gl); preparerSquelette(gl.scene, nom);
      gl.scene.updateMatrixWorld(true); const hips = gl.scene.getObjectByName('mixamorigHips');
      const vit = {}, impacts = {}, trajets = {}; gl.animations.forEach((c) => { if (familleDe(c.name) === 'roulade') trajets[c.name] = trajet(c, hips); vit[c.name] = surPlace(c, hips); });
      if (ALLURES[nom]) gl.animations.forEach((c) => { const x = ALLURES[nom][familleDe(c.name)]; if (x) vit[c.name] = x; });
      gl.scene.userData = { squelette: true, hauteur: h, clips: gl.animations, vit, trajets };
      const poings = POINGS.has(nom), vise = !!trouverCaisse(gl.scene) || poings; /* (vise : Moon et son marteau, le Gorille et ses poings ; ses sorts aussi, au moment ou ses poings touchent le sol) */
      gl.animations.forEach((c) => { const f = familleDe(c.name); if (vise && (FAMILLES_COUP.includes(f) || f === 'bond' || (poings && FAMILLES_GESTE.includes(f)))) impacts[c.name] = instantsCoup(gl.scene, c, poings); else if (!vise && FAMILLES_GESTE.includes(f)) impacts[c.name] = instantGeste(gl.scene, c); });
      gl.scene.userData.impacts = impacts;
      if (vise) { const vols = {}, bras = {}; gl.animations.forEach((c) => { const f = familleDe(c.name); if (f === 'bond') vols[c.name] = envol(gl.scene, c); if (f === 'tourbillon') bras[c.name] = brasTendu(gl.scene, c, poings); });
        gl.scene.userData.vols = vols; gl.scene.userData.bras = bras; } /* (le bond et le moulinet de Moon, et du Gorille) */
      /* sa portee : la ou tombent ses coups au sol, en moyenne (il ne frappe que si tu es dedans) */
      const D = vise ? [].concat(...Object.values(impacts)).filter((x) => x.sol && x.d).map((x) => x.d).sort((x, y) => x - y) : []; gl.scene.userData.portee = D.length ? D[Math.floor(D.length / 2)] : 0; /* (sans marteau : la portee de sa fiche) */
      if (nom === 'araknotron') armerAraknotron(gl.scene); /* (son arc, 08/11/2026) */
      poserYeux(nom, gl.scene); /* (ses yeux qui luisent dans la nuit, 08/11/2026) */
      MODELES[nom] = gl.scene; if (VERSIONS_P10.has(nom)) { await texturesP10(nom); habillerP10(nom, peauxDe(gl.scene)); } } catch (err) { console.error('squelette', nom, err); }
  }
}
/* LES DEUX VERSIONS DES MONSTRES DU PALIER 10 (08/11/2026, par Discord : « ils font peut-etre trop realistes par rapport a notre jeu, fais les deux
   versions, celle actuelle et une version plus adaptee a notre DA actuelle, je trancherai a la fin », Mathieu). La version A (realiste) est la texture du
   glb ; la version B (a la DA du jeu : aplats, couleurs franches, contours a l'encre, blender/palier10/da-peindre.py) est une autre texture sur le meme
   modele, assets/modeles/jeu/da/<nom>-da.jpg et son image d'emission <nom>-da-emission.png. On passe de l'une a l'autre dans l'Arene dev, en direct,
   y compris sur les monstres deja en combat ; le choix est garde dans ce navigateur (localStorage). */
const VERSIONS_P10 = new Set(['abraknyde', 'semeur', 'tronknyde', 'venerable', 'sombre', 'abrakne', 'abrakne-sombre', 'araknotron', 'abrakleur', 'arbre-collant', 'ancestral', 'chene-mou']);
let VERSION_P10 = (() => { try { return localStorage.getItem('ferme-version-p10') === 'B' ? 'B' : 'A'; } catch (err) { return 'A'; } })();
const TEX_P10 = {}; /* nom -> { A: { map, emi }, B: { map, emi } } */
const texDa = (url) => new Promise((ok) => new T.TextureLoader().load(url + '?v=' + VERSION_MODELES, (t) => { t.flipY = false; t.encoding = T.LinearEncoding; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
const peauxDe = (g) => { const L = []; g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') L.push(o.material); }); return L; };
async function texturesP10(nom) {
  const M = MODELES[nom]; if (!M || !VERSIONS_P10.has(nom)) return null;
  const T0 = TEX_P10[nom] = TEX_P10[nom] || {}; if (!T0.A) { const m = peauxDe(M)[0]; T0.A = { map: m && m.map, emi: m && m.emissiveMap }; }
  if (VERSION_P10 === 'B' && !T0.B) { const [map, emi] = await Promise.all([texDa('assets/modeles/jeu/da/' + nom + '-da.jpg'), texDa('assets/modeles/jeu/da/' + nom + '-da-emission.png')]); T0.B = map ? { map, emi: emi || T0.A.emi } : null; }
  return T0;
}
function habillerP10(nom, mats) { const t = TEX_P10[nom] && TEX_P10[nom][VERSION_P10]; if (!t || !t.map) return; mats.forEach((m) => { m.map = t.map; if (t.emi) m.emissiveMap = t.emi; m.needsUpdate = true; }); }
async function choisirVersionP10(v) {
  VERSION_P10 = v === 'B' ? 'B' : 'A'; try { localStorage.setItem('ferme-version-p10', VERSION_P10); } catch (err) { /* rien */ }
  for (const nom of VERSIONS_P10) { if (!MODELES[nom]) continue; await texturesP10(nom); habillerP10(nom, peauxDe(MODELES[nom])); }
  if (combat && combat.monstres) combat.monstres.forEach((o) => { const n = MONSTRES[o.type] && MONSTRES[o.type].modele; if (o.m && VERSIONS_P10.has(n)) habillerP10(n, peauxDe(o.m)); });
}
function clonerSquelette(nom) {
  const M = MODELES[nom], g = cloneNu(M); g.userData = Object.assign({}, M.userData);
  const mixer = new T.AnimationMixer(g), A = {}, F = {};
  M.userData.clips.forEach((c) => { const a = mixer.clipAction(c), f = familleDe(c.name); A[c.name] = a; (F[f] = F[f] || []).push(c.name);
    if (!FAMILLES_BOUCLE.has(f)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } });
  const peau = []; g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') { o.material = o.material.clone(); peau.push(o.material); } }); /* (sa propre matiere : l'eclat d'un coup ne touche que lui) */
  g.userData.anim = { mixer, A, F, cour: null, fam: null, dernier: {}, repT: 0, caisse: trouverCaisse(g), frappe: frappeur(g, POINGS.has(nom)), peau, eclat: 0 };
  jouerAnim(g.userData.anim, piocher(g.userData.anim, 'repos'), 0);
  const kE = EPEE_K[nom]; if (kE) ['epee-iop', 'epee-iop-dos'].forEach((n) => { const o = g.getObjectByName(n); if (o) { o.scale.multiplyScalar(kE); o.userData.kEpee = kE; } });
  const kD = EPEE_DOS_K[nom]; if (kD) { const o = g.getObjectByName('epee-iop-dos'); if (o) { o.scale.multiplyScalar(kD); o.userData.kDos = kD; } }   /* (12/12/2026, « qu'elle soit pas trop grande » dans le dos, Mathieu : l'epee du dos du Iop 10 % plus petite, celle de la main inchangee) */   /* (12/12/2026, Mathieu : l'epee de l'Iop femme 25 % plus petite ; la cape la replace en gardant ce facteur) */
  return g;
}
const EPEE_K = { iopF: 0.75 }, EPEE_DOS_K = { iop: 0.9 };
/* (18/11/2026) en frenesie, le Croco sauvage garde ses allures a quatre pattes (la 2e variante de chaque famille) */
const choixAllure = (mo, an, fam) => (mo && mo.frenesie && an.F[fam] && an.F[fam][1]) || piocher(an, fam);
/* (18/11/2026, « le mot d'ordre c'est fluidite », Mathieu, sur le Croco sauvage : apres un coup il changeait de repos a chaque fois (debout, puis appuye sur ses poings),
   et de marche a chaque depart ; un monstre « stable » reprend la variante qu'il avait, elle ne change qu'a son heure) */
const garderAllure = (mo, an, fam) => (mo && mo.d && mo.d.stable && !mo.frenesie && an.dernier[fam] && an.A[an.dernier[fam]]) ? an.dernier[fam] : choixAllure(mo, an, fam);
function piocher(an, fam) { const L = an.F[fam] || an.F.repos || []; if (!L.length) return null; let n = L[Math.floor(Math.random() * L.length)]; if (L.length > 1 && n === an.dernier[fam]) n = L[(L.indexOf(n) + 1) % L.length]; an.dernier[fam] = n; return n; }
function jouerAnim(an, nom, fondu) {
  const a = nom && an.A[nom]; if (!a) return null; if (an.cour === nom && FAMILLES_BOUCLE.has(an.fam)) return a;
  const avant = an.cour && an.A[an.cour]; a.reset(); a.timeScale = 1; a.setEffectiveWeight(1); a.play();
  if (avant && avant !== a && fondu > 0) avant.crossFadeTo(a, fondu, false); else if (avant && avant !== a) avant.stop();
  an.cour = nom; an.fam = familleDe(nom); return a;
}
/* un geste d'un coup (rugir, encaisser...) : il garde la main jusqu'a sa fin, le monstre ne marche pas pendant */
/* (26/10/2026, « c'est surtout le boss le souci », Mathieu : un geste long est joue plus vite, jamais plus de ces durees en temps du jeu ;
   le cri d'arrivee d'Ebil durait 3,4 s, ses sorts 2 s, les combos du marteau de Moon jusqu'a 3 s) */
const GESTE_MAX = { rugir: 1.6, sort: 1.4, coup: 2, tourbillon: 2 };
function geste(mo, fam, bloque, choisi, tsMax) { /* (choisi : le mouvement deja tire, celui dont on a lu les impacts ; tsMax : pas plus vite, le coup de Moon s'annonce au moins 0,9 s) */
  const an = mo.m.userData.anim, nom = choisi || piocher(an, fam); if (!nom) return 0;
  const a = jouerAnim(an, nom, 0.15), D = a.getClip().duration, ts = (mo.m.userData.tsGeste || {})[nom] || Math.min(tsMax || 99, Math.max(vif(mo), GESTE_MAX[fam] ? D / GESTE_MAX[fam] : 0)); a.timeScale = ts; const d = D / ts; /* (tsGeste : un geste dessine a sa vraie vitesse, Moon le singe, 25/12/2026) */
  mo.geste = { t: 0, d: d - 0.2, ts, fam }; if (bloque) mo.bloqueT = Math.max(mo.bloqueT || 0, d - 0.25); return d;
}
/* l'eclat d'un coup recu, puis la couleur d'origine (24/12/2026 : a part, pour que Moon a genoux et le Chene Mou enracine le finissent aussi ; ils restaient pales, figes sur le dernier coup) */
function eclatPeau(mo, an, dt, rage) {
  if (an.eclat > 0 || rage) { an.eclat = Math.max(0, an.eclat - dt); const k = an.eclat / 0.16 * (mo.d.stable ? 0.4 : 1), g = rage ? 0.16 + 0.12 * Math.sin(performance.now() / 150) : 0; an.peau.forEach((m) => { const b0 = m.emissiveMap ? 1 : 0, Lu = an.lueur; m.emissive.setRGB((Lu ? Lu.r : b0) + 0.32 * k + g, (Lu ? Lu.g : b0) + 0.06 * k + g * 0.3, (Lu ? Lu.b : b0) + 0.03 * k + g * 0.04); }); /* (an.lueur : la lueur d'un monstre teinte, l'Ancestral Maudit, 09/11/2026) */ /* (b0 : un modele aux yeux qui luisent garde son image d'emission allumee ; a 0, le premier coup recu eteignait ses yeux pour tout le combat, 08/11/2026) */ /* (un eclat leger : plus fort, une Tortue jaune virait au rose ; enrage, Moon rougeoie en battant) */ }
}
/* chaque image : un geste en cours garde la main ; sinon il marche (ou court) a sa vitesse, ou il attend en changeant de repos de temps en temps.
   Il rugit a son arrivee, puis quand il enrage */
function majSquelette(mo, v, dt) {
  const an = mo.m.userData.anim; if (!an) return;
  if (mo.faible) { eclatPeau(mo, an, dt, false); majFaible(mo, an, dt); an.mixer.update(dt); return; } /* (Moon affaibli : a genoux, rien d'autre) */
  if (mo.racine && mo.racine.phase !== 'libre') { eclatPeau(mo, an, dt, false); majRacine(mo, an, dt); an.mixer.update(dt); return; } /* (le Chene Mou enracine, 08/11/2026) */
  if (mo.geste) { mo.geste.t += dt; if (mo.geste.t >= mo.geste.d) mo.geste = null; else if (mo.geste.coup && mo.geste.ti != null && !mo.d.coupDuree && mo.geste.t > mo.geste.ti + 0.08 && Math.max(v || 0, mo.vReel || 0) > 0.6) mo.geste = null; else if (mo.geste.fam === 'rugir' && mo.geste.t > 0.3 && (mo.vReel || 0) > 1.0) mo.geste = null; } /* (26/11/2026, « des mobs continuent a slider », Mathieu : apres l'impact, la fin du geste de coup se jouait encore pendant qu'il repartait, il glissait bras tendus ; des qu'il repart, sa course reprend ; le coup, lui, est deja parti) */
  if (mo.reactT > 0) mo.reactT -= dt;
  if (mo.esquive > 0) mo.esquive -= dt; if (mo.recent > 0) mo.recent -= dt;
  const face = () => { const pp = paysanMesh.position; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); }; /* (il te fait face pour rugir) */
  if (!mo.geste && !mo.rugiArrivee) { mo.rugiArrivee = true; if (mo.d.boss && !mo.d.sansCri) { face(); geste(mo, 'rugir', true); } } /* (un boss rugit a son arrivee ; la horde fonce tout de suite) */
  else if (!mo.geste && mo.enrage && !mo.rugiRage) { mo.rugiRage = true; face(); geste(mo, 'rugir', true); }
  if (!mo.geste) {
    if (v > 0.05) { /* l'allure qui colle a sa vitesse, jouee entre 90 % et 180 % : jamais de course au ralenti (une marche acceleree vaut mieux) */
      const nat = (f) => { const L = an.F[f]; const x = L && mo.m.userData.vit[L[0]]; return x > 0.2 ? x : 0; };
      const C = ['marche', 'course'].map((f) => [f, nat(f)]).filter(([, x]) => x); if (!C.length) C.push(['marche', 1.4]);
      const ecart = ([, x]) => { const r = v / x; return r < ALLURE_MIN ? (ALLURE_MIN - r) * 3 : r > allureMax(mo) ? r - allureMax(mo) : Math.abs(Math.log(r / 1.15)) * 0.1; };
      const GA = mo.d.galop && C.length > 1; const [fam, nv] = GA ? C[v > (an.fam === 'course' ? 3.6 : 4.2) ? 1 : 0] : C.sort((a, b) => ecart(a) - ecart(b))[0]; if (an.fam !== fam) { jouerAnim(an, garderAllure(mo, an, fam), 0.25); an.varT = 8 + Math.random() * 6; }
      else if (mo.d.varieAllure && (an.F[fam] || []).length > 1 && (an.varT = (an.varT || 0) - dt) <= 0) { jouerAnim(an, choixAllure(mo, an, fam), 0.45); an.varT = 8 + Math.random() * 6; } /* (varieAllure : en marchant ou en courant, il change de variante toutes les 8 a 14 s ; le Croco sauvage passe a quatre pattes de temps en temps, 18/11/2026) */
      if (an.A[an.cour]) an.A[an.cour].timeScale = GA && fam === 'course' ? Math.max(1, Math.min(1.9, v * 1.15 / nv)) : Math.max(ALLURE_MIN, Math.min(allureMax(mo), v / nv)) * vitAnim(mo); } /* (galop, 27/12/2026 : le Machefange a quatre pattes, ses pattes suivent sa vitesse) */
    else if (an.fam !== 'repos' || (an.repT -= dt) <= 0) { const garde = an.fam !== 'repos' && an.repT > 0 && mo.d.stable; const a = jouerAnim(an, garde ? garderAllure(mo, an, 'repos') : choixAllure(mo, an, 'repos'), 0.4); if (a) a.timeScale = vif(mo); if (!garde) an.repT = 5 + Math.random() * 5; }
  }
  const rage = mo.enrage && mo.d.auraRage && mo.etat === 'actif'; if (rage) auraRage(mo, an, dt);
  eclatPeau(mo, an, dt, rage);
  an.mixer.update(dt);
}
/* un coup recu : un eclat rouge, sans s'arreter (26/10/2026, « l'animation de degat pris ralentit le mob, du coup on prend 0 degat », Mathieu :
   il jouait un geste de 1 a 2 s, fige, a chaque gros coup, donc presque tout le temps contre un Cra). Seul un boss encaisse encore, d'un sursaut
   court (0,35 s), au plus toutes les 6 s */
function eclatSquelette(mo) { const an = mo.m && mo.m.userData.anim; if (an) an.eclat = 0.16; }
function reactionSquelette(mo) { if (!mo.d.boss || mo.geste || mo.reactT > 0 || mo.etat !== 'actif') return; mo.reactT = 6; if (geste(mo, 'touche', false)) { mo.geste.d = Math.min(mo.geste.d, 0.7); mo.bloqueT = Math.max(mo.bloqueT || 0, 0.35); } }
/* son coup ou son tir (les monstres sans marteau) : un geste de la famille au hasard, accelere pour que le coup tombe vite (0,42 s au plus, 0,5 pour
   un tir) ; l'effet (frapper : les degats, la fleche, le coup sur le batiment) part a l'instant du geste lu au chargement, puis le geste s'arrete
   peu apres et il repart. Sans ce geste, tout de suite */
function attaqueSquelette(mo, fam, frapper) {
  const an = mo.m.userData.anim; if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
  const enchaine = mo.d.coupDuree && mo.geste && mo.geste.coup && mo.geste.t > mo.geste.d * 0.6; /* (coupDuree : il enchaine ses coups, le suivant part sur la fin du precedent) */
  if (!fam || (mo.geste && !enchaine)) { frapper(); return; }
  const nom = piocher(an, fam), a = jouerAnim(an, nom, enchaine ? 0.18 : 0.1), d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t;
  const k = mo.d.coupDuree ? Math.max(0.7, d0 / mo.d.coupDuree) : Math.max(1, Math.min(2.4, t0 / (mo.d.elanCoup || (mo.d.distance ? 0.5 : 0.42)))) * vitAnim(mo); /* (elanCoup : le temps de son elan, plus long pour un grand monstre dont on doit voir le bras partir ; coupDuree : chaque coup dure toute sa cadence, plus de retour au repos entre deux, le Croco sauvage, 18/11/2026, « le mot d'ordre c'est fluidite », Mathieu) */ a.timeScale = k; const ti = t0 / k, c0 = combat;
  mo.geste = { t: 0, d: mo.d.coupDuree ? d0 / k - 0.05 : Math.min(d0 / k - 0.1, ti + 0.4), coup: true, ti }; mo.bloqueT = Math.max(mo.bloqueT || 0, ti + 0.08); let t = 0;
  effets.push((dt) => { t += dt; if (t < ti) return false; if (combat === c0 && !c0.fin && mo.etat === 'actif') frapper(); return true; });
}
/* la roulade des Tortues (26/10/2026) : elle se tourne dans la direction a, culbute, et avance comme dans l'animation ; pendant la culbute, les coups
   la manquent (mo.esquive, voir blesser) */
function rouladeSquelette(mo, a) {
  const an = mo.m.userData.anim, nom = an.F.roulade && an.F.roulade[0], tj = nom && (mo.m.userData.trajets || {})[nom]; if (!nom || mo.geste) return false;
  const ac = jouerAnim(an, nom, 0.08), k = 1.3 * vitAnim(mo); ac.timeScale = k; const d0 = ac.getClip().duration, D = d0 / k;
  const L = (mo.m.userData.vit[nom] || 1.5) * d0, f = pointValide(mo.x, mo.z, mo.x + Math.sin(a) * L, mo.z + Math.cos(a) * L), x0 = mo.x, z0 = mo.z, c0 = combat;
  mo.ry = a; mo.geste = { t: 0, d: D - 0.05 }; mo.bloqueT = Math.max(mo.bloqueT || 0, D); mo.esquive = D * 0.8; let t = 0;
  const part = (u) => { if (!tj) return u; const T0 = u * d0; let i = 1; while (i < tj.t.length - 1 && tj.t[i] < T0) i++;
    const a2 = tj.t[i - 1], b2 = tj.t[i], w = b2 > a2 ? Math.min(1, Math.max(0, (T0 - a2) / (b2 - a2))) : 1; return tj.s[i - 1] + (tj.s[i] - tj.s[i - 1]) * w; };
  effets.push((dt) => { t += dt; if (combat !== c0 || mo.etat !== 'actif') return true; const s = part(Math.min(1, t / D)); mo.x = x0 + (f.x - x0) * s; mo.z = z0 + (f.z - z0) * s; return t >= D; });
  return true;
}
/* le geste d'un sort (le tambour de Tam, la sagaie que Jav arme...) : il le joue, sans bloquer plus que le sort lui-meme */
function gesteSort(mo, fam, dans) { const an = mo.m && mo.m.userData.anim; if (!an || !an.F[fam] || mo.geste || mo.ancre) return; /* (ancre : le Chene Mou enracine garde sa pose) */
  if (!dans) { geste(mo, fam, false); return; }
  /* (28/10/2026, « des vraies attaques avec des animations », Mathieu) dans : le temps jusqu'a l'impact du sort (la fin de sa zone rouge) ; le geste
     est accelere ou ralenti pour que son instant de frappe tombe la, l'elan remplit l'attente. (31/10/2026) Le Gorille : l'instant ou ses poings tombent
     de plus haut, pas celui ou il pose les mains pour prendre son elan */
  const nom = piocher(an, fam), IL = (mo.m.userData.impacts || {})[nom] || [], imp = IL.length ? IL.reduce((m, x) => ((x.chute || 0) > (m.chute || 0) ? x : m)) : null, a = jouerAnim(an, nom, 0.12), D = a.getClip().duration, t0 = imp ? imp.t : D * 0.5;
  const ts = Math.max(0.5, Math.min(2.5, t0 / dans)); a.timeScale = ts; mo.geste = { t: 0, d: Math.min(D / ts, dans + 0.6), ts }; }
/* d'ou part un tir : la main qui tient l'arme (l'arc dans la main gauche) */
function mainSquelette(mo) { if (mo.d.tirBouche && mo.m) { const b = mo.m.getObjectByName('machoire'); if (b) return b.getWorldPosition(new T.Vector3()); } /* (le Crapaud cracheur crache de sa bouche, 13/11/2026) */ const o = mo.m && (mo.m.getObjectByName(mo.d.tirGauche ? 'mixamorigLeftHand' : 'mixamorigRightHand') || mo.m.getObjectByName(mo.d.tirGauche ? 'mainG' : 'mainD')); return o ? o.getWorldPosition(new T.Vector3()) : null; } /* (mainD : la main du Semeur, squelette fait main, 05/11/2026) */
/* sa mort : la chute, puis il s'enfonce dans le sol */
function mortSquelette(mo, dt) {
  const an = mo.m.userData.anim; if (!mo.chute) { mo.chute = { t: 0, d: geste(mo, 'mort', false) || 1.5 }; mo.geste = null; }
  mo.chute.t += dt; an.mixer.update(dt); if ((mo.d.boss || mo.d.demi) && !mo.invoque && mo.pv <= 0) { chuteSquelette(mo); return; } /* (un boss : l'impact quand il touche le sol, puis son corps reste couche, 01/11/2026) */
  if (mo.chute.t > mo.chute.d + 0.6) { mo.m.position.y -= dt * 1.4; if (mo.chute.t > mo.chute.d + 2.4 && mo.m.parent) jeter(mo.m); }
}
/* le coup de marteau : un coup au hasard (parfois le moulinet), ses degats a chaque instant ou le marteau arrive en bas.
   (30/10/2026 au soir, « les animations sont vraiment bizarres, le cratere au sol est pas sur moi, le saut est decale », Mathieu) : chaque coup
   tombait la ou son animation pose le marteau, jusqu'a 70 degres sur le cote et a plus de 3 de lui, presque jamais sous le perso. Maintenant il se
   tourne et se recale d'un pas, avant de frapper, pour que le premier impact au sol tombe la ou tu es : le cercle est sous tes pieds, le cratere
   dans le cercle. Un coup qui balaie (sans impact au sol) frappe en eventail devant lui, face a toi. Ses zones sont a la couleur de ses sorts */
const ALERTE_MARTEAU = 0.9; /* (le premier impact jamais moins de 0,9 s apres l'annonce : 0,5 a 0,65 s avant, on n'avait pas le temps de lire le cercle) */
const echelleSq = (mo) => mo.m.scale.x / ((MODELES[mo.d.modele] || mo.m).scale.x || 1) / (1 + Math.max(0, mo.coup || 0) * 0.9); /* (sans le gonflement d'un coup recu) */
const versMonde = (x0, z0, ry, lx, lz) => ({ x: x0 + lx * Math.cos(ry) + lz * Math.sin(ry), z: z0 - lx * Math.sin(ry) + lz * Math.cos(ry) }); /* (un point du modele, tourne de ry, pose en x0, z0) */
/* il se tourne et glisse jusqu'a sa place de frappe, en douceur */
function recaler(mo, x1, z1, ry1, duree) {
  const x0 = mo.x, z0 = mo.z, r0 = mo.ry, dr = Math.atan2(Math.sin(ry1 - r0), Math.cos(ry1 - r0)), c0 = combat; let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || mo.etat !== 'actif') return true; const k = Math.min(1, t / Math.max(0.01, duree)), e = k * k * (3 - 2 * k);
    mo.x = x0 + (x1 - x0) * e; mo.z = z0 + (z1 - z0) * e; mo.ry = r0 + dr * e; return k >= 1; });
}
function coupMarteau(mo) {
  const an = mo.m.userData.anim; if (an.F.tourbillon && Math.random() < 0.2) { moulinet(mo); return; }
  const nom = piocher(an, 'coup'), c0 = combat, pp = paysanMesh.position, e = echelleSq(mo), X = mo.d.sortsX || {};
  const brut = (mo.m.userData.impacts || {})[nom] || [{ t: 1, sol: true, x: 0, z: 2.6 }];
  const d = geste(mo, 'coup', true, nom, brut[0].t / Math.max(0.2, ALERTE_MARTEAU / (mo.d.vivacite || 1) + (mo.d.delaiPlus || 0))), /* (delaiPlus : Moon le Titan, 0,2 s de plus pour esquiver sur l'ile, 28/11/2026) */ ts = (mo.geste && mo.geste.ts) || vif(mo), L = brut.map((x) => Object.assign({}, x, { t: x.t / ts }));
  mo.cd = Math.max(mo.cd, d + 0.7); /* (un souffle entre deux coups : un enchainement long ne repart pas aussitot) */
  const aP = Math.atan2(pp.x - mo.x, pp.z - mo.z), dP = Math.hypot(pp.x - mo.x, pp.z - mo.z), sol = L.find((x) => x.sol && x.x != null), arc = !sol && L.find((x) => x.arc);
  let ry = aP, x1 = mo.x, z1 = mo.z;
  if (sol) { const lx = sol.x * e, lz = sol.z * e, k = Math.max(-1.6, Math.min(1.6, dP - Math.hypot(lx, lz))), f = pointValide(mo.x, mo.z, mo.x + Math.sin(aP) * k, mo.z + Math.cos(aP) * k);
    ry = aP - Math.atan2(lx, lz); x1 = f.x; z1 = f.z; } /* (le pas qu'il fait vers toi, ou en arriere, pour que le marteau tombe sur toi) */
  else if (arc) { const k = Math.max(-1.6, Math.min(1.6, dP - arc.arc * e)), f = pointValide(mo.x, mo.z, mo.x + Math.sin(aP) * k, mo.z + Math.cos(aP) * k); x1 = f.x; z1 = f.z; } /* (le balayage du Moon singe : meme pas, pour que ce soit la pierre qui passe sur toi, 25/12/2026) */
  recaler(mo, x1, z1, ry, Math.min(0.3, L[0].t * 0.4));
  L.forEach((imp) => {
    const dg = Math.max(1, Math.round(degSort(mo) * (imp.sol ? X.marteau || 0.5 : X.balaye || 0.25)));
    const z = imp.sol && imp.x != null ? Object.assign({ r: 1.9 }, versMonde(x1, z1, ry, imp.x * e, imp.z * e)) : { x: x1, z: z1, r: (imp.arc ? imp.arc + 0.6 : 3.7) * e, a: ry, ouv: 1.0 }; /* (imp.arc : la distance de sa pierre, la zone va jusqu'a elle) */
    const touche = (dz) => { const p2 = paysanMesh.position; if (combat === c0 && !c0.fin && mo.etat === 'actif' && !mo.faible && dansDanger(dz, p2.x, p2.z)) { /* (s'il s'effondre avant l'impact, le coup ne part pas) */ blesserPerso(dg, mo); if (combat && !combat.fin) effetsCoup(mo); } };
    zoneDanger(Object.assign({ mo, duree: Math.max(0.3, imp.t), effet: touche }, z));
  });
  if (!c0.marteauVu) { c0.marteauVu = true; toast(leNom(mo.d) + ' abat ' + armeDe(mo.d) + ' sur toi : sors du cercle avant ' + (mo.d.poings ? 'qu\'ils tombent' : 'qu\'il tombe') + ' !', 'alerte'); }
  let t = 0, k = 0;
  effets.push((dt) => { t += dt;
    while (k < L.length && t >= L[k].t) { const imp = L[k++];
      if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible || !an.frappe) return true;
      const p = an.frappe().p, y = mo.m.position.y;
      if (imp.sol) { if (mo.d.element) impactElement(mo.d.element, p.x, p.z, 2.0); else if (!(typeof LEG_DESSIN !== 'undefined' && LEG_DESSIN.moon && LEG_DESSIN.moon.boss(mo, p.x, y, p.z, 1.9, 'coup'))) impactMarteau(p.x, y, p.z, mo.d.couleurSorts); } /* (le Gorille : son element ; Moon : son marteau, 01/11/2026) */
      else { secousse(0.16, 0.3); balayage(mo, x1, y, z1, ry, (imp.arc || 3.4) * e); poussiere(p.x, y, p.z, 12, 1.4, '#d8c6a0'); } }
    return t >= d || k >= L.length && t > L[L.length - 1].t + 0.1; });
}
/* la trainee d'un coup qui balaie : une lame de vent en eventail devant lui, a sa couleur */
function balayage(mo, x, y, z, ry, r) {
  const C = mo.d.couleurSorts || ['#ff7a3a', '#ffe0c0', '#8a2a12'], g = new T.Group(); g.position.set(x, y + 1.1, z); g.rotation.y = ry;
  const lames = [['#ffffff', C[1], 1, 1.0, true], [C[1], C[0], 0.75, 1.12, false]].map(([c, b, o, sc, plein]) => { const m = new T.Mesh(GEO_RUBAN, matRuban(c, b, o, plein)); m.rotation.x = Math.PI / 2; m.scale.set(sc * r / 1.15, sc * r / 1.15, 1); m.renderOrder = plein ? 9 : 8; g.add(m); return m; });
  fxVie(g, 0.3, (k) => { const u = 1 - Math.pow(1 - k, 2.2); lames.forEach((m, i) => { m.material.uniforms.uP.value = u * 1.5; m.material.uniforms.uA.value = (i ? 0.75 : 1) * (k < 0.7 ? 1 : (1 - k) / 0.3); }); });
  onde(x, y, z, r * 1.1, C[1], 0.45, 0.6);
}
/* le moulinet (30/10/2026 au soir, « 3 tours, un coup par tour », propose a Mathieu) : il te fait face et arme son coup, le grand cercle s'annonce ;
   puis, marteau tendu (la pose du tourbillon ou la caisse est la plus loin de lui), il tourne trois fois sur lui-meme, une lame de vent derriere le
   marteau, de la poussiere au sol ; chaque tour frappe dans le cercle, qui reste affiche tant qu'il tourne */
const TOURS_MOULINET = 3, VITESSE_MOULINET = 2.6; /* (tours par seconde, fois sa vivacite ; 2,2 avant le 30/10/2026 au soir, « le tour qu'il fait sur lui-meme faudrait que ce soit plus rapide », Mathieu) */
function moulinet(mo) {
  const an = mo.m.userData.anim, nom = piocher(an, 'tourbillon'), c0 = combat, pp = paysanMesh.position, e = echelleSq(mo), C = mo.d.couleurSorts || ['#e2413a', '#ffd0c0', '#8a1a12'];
  const bras = ((mo.m.userData.bras || {})[nom]) || { t: 1.1, d: 2.6, y: 1.3 }, R = (bras.d + 0.9) * e * (mo.d.moulinetR || 1), viv = mo.d.vivacite || 1, /* (moulinetR : le cercle de Moon, +35 %, 07/11/2026) */ Ds = TOURS_MOULINET / (VITESSE_MOULINET * viv), alerte = Math.max(0.2, ALERTE_MARTEAU / viv + (mo.d.delaiPlus || 0));
  const dg = Math.max(1, Math.round(degSort(mo) * ((mo.d.sortsX || {}).moulinet || 0.35)));
  const a = jouerAnim(an, nom, 0.12); a.timeScale = bras.t / alerte; mo.geste = { t: 0, d: alerte + Ds + 0.15, ts: a.timeScale };
  mo.bloqueT = Math.max(mo.bloqueT || 0, alerte + Ds + 0.25); mo.cd = Math.max(mo.cd, alerte + Ds + 1.1);
  recaler(mo, mo.x, mo.z, Math.atan2(pp.x - mo.x, pp.z - mo.z) - Math.atan2(bras.x || 0, bras.z || 1), 0.25);
  if (!c0.moulinetVu) { c0.moulinetVu = true; toast(leNom(mo.d) + ' tourne trois fois sur lui-même : sors du grand cercle !', 'alerte'); }
  const touche = () => { const p2 = paysanMesh.position; if (combat === c0 && !c0.fin && mo.etat === 'actif' && Math.hypot(p2.x - mo.x, p2.z - mo.z) < R) { blesserPerso(dg, mo); if (combat && !combat.fin) effetsCoup(mo); }
    const y = mo.m.position.y; onde(mo.x, y, mo.z, R * 1.05, C[1], 0.4, 0.75); onde(mo.x, y, mo.z, R * 0.8, C[2], 0.5, 0.45, true); secousse(0.12, 0.25); };
  zoneDanger({ mo, x: mo.x, z: mo.z, r: R, duree: alerte, couleur: COULEUR_CAC, effet: () => {
    if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible) return;
    a.time = bras.t; a.timeScale = 0; touche(); /* (le marteau tendu, fige ; c'est lui qui tourne) */
    const d = { x: mo.x, z: mo.z, r: R }; (c0.dangers = c0.dangers || []).push(d);
    const g = new T.Group(), y0 = mo.m.position.y; g.position.set(mo.x, y0 + 0.07, mo.z);
    const fond = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: COULEUR_CAC, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide })), bord = new T.Mesh(new T.RingGeometry(R - 0.16, R, 56), new T.MeshBasicMaterial({ color: COULEUR_CAC, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
    [fond, bord].forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 2; g.add(m); }); scene.add(g);
    const lame = new T.Group(); lame.position.set(mo.x, y0 + bras.y * e, mo.z);
    const lames = [['#ffffff', C[1], 0.9, 1.0, true], [C[1], C[0], 0.6, 1.1, false]].map(([c, b, o, sc, plein]) => { const m = new T.Mesh(GEO_RUBAN, matRuban(c, b, o, plein)); m.rotation.x = Math.PI / 2; m.scale.set(sc * (R - 0.3) / 1.15, sc * (R - 0.3) / 1.15, 1); m.material.uniforms.uP.value = 1; m.material.uniforms.uQ.value = 0.85; m.renderOrder = plein ? 9 : 8; lame.add(m); return m; });
    scene.add(lame);
    const r0 = mo.ry, a0 = Math.atan2(bras.x || 0, bras.z || 1); let t = 0, tours = 0, pf = 0;
    const fin = () => { jeter(g); jeter(lame); const i = c0.dangers.indexOf(d); if (i >= 0) c0.dangers.splice(i, 1); if (mo.geste) mo.geste.d = Math.min(mo.geste.d, mo.geste.t); return true; };
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible) return fin();
      const k = Math.min(1, t / Ds); mo.ry = r0 + k * TOURS_MOULINET * Math.PI * 2; lame.rotation.y = mo.ry + a0 - 1.25; /* (la tete de la lame, a +1,25 dans le ruban, sur le marteau) */
      lames.forEach((m, i) => { m.material.uniforms.uA.value = (i ? 0.6 : 0.9) * Math.min(1, t / 0.12) * Math.min(1, (Ds - t) / 0.15 + 0.2); });
      fond.material.opacity = 0.16 + 0.1 * Math.abs(Math.sin(t * 9));
      if ((pf -= dt) <= 0) { pf = 0.06; const am = mo.ry + a0, rx = mo.x + Math.sin(am) * (R - 0.6), rz = mo.z + Math.cos(am) * (R - 0.6);
        emettre(FX_FUM, 2, { x: rx, y: y0 + 0.15, z: rz, v: [Math.cos(am) * 2.2, 0.9, -Math.sin(am) * 2.2], dv: 0.6, vie: [0.5, 0.8], taille: [0.6, 1.4], c: ['#e6d6b4', '#d2bf98'], a: 0.5, frein: 2.5, vrot: 1.2 }); }
      const n = Math.floor(k * TOURS_MOULINET + 1e-6); if (n > tours && tours < TOURS_MOULINET - 1) { tours = n; touche(); } else tours = Math.max(tours, n);
      if (k >= 1) { mo.ry = r0; return fin(); } });
  } });
}
/* le bond de Moon (30/10/2026 au soir) : il vise l'endroit ou tu es ; son animation est recalee pour que le marteau s'abatte sur le centre du cercle
   a la fin du temps pour esquiver (le dernier impact au sol, pas le premier : celui-la, c'etait l'elan, et les degats tombaient une seconde avant
   le marteau), et il ne quitte le sol qu'entre le moment ou ses hanches decollent et celui ou elles retombent (lus sur l'animation). Il atterrit a la
   longueur de son marteau du centre, plus au centre ; son ombre grandit sur le cercle pendant qu'il est en l'air */
function bondMarteau(mo, cx, cz, o) { /* (o : le bond du Marteau de Moon, son onde : R, et ses degats x, plus forts au centre, 01/11/2026) */
  const an = mo.m.userData.anim, U = mo.m.userData, nom = (o && an.A[U.bondDeux] && U.bondDeux) || piocher(an, 'bond'), E = Math.max(0.2, ESQUIVE.bond / ((mo.d.vivacite || 1) * (mo.d.bondVif || 1)) + (mo.d.delaiPlus || 0) + ((o && o.plus) || 0)), c0 = combat, e = echelleSq(mo), C = mo.d.couleurSorts || ['#e2413a', '#ffd0c0', '#8a1a12'];
  if (!nom) return;
  const S = ((U.impacts || {})[nom] || []).filter((x) => x.sol && x.x != null), imp = S[S.length - 1] || { t: 1.75, x: 0, z: 1.8 }, vol = (U.vols || {})[nom] || [imp.t * 0.35, imp.t * 0.9];
  const a = jouerAnim(an, nom, 0.1), D = a.getClip().duration, ts = imp.t / E; a.timeScale = ts; mo.geste = { t: 0, d: Math.min(D / ts - 0.15, E + 0.7), ts }; mo.bloqueT = Math.max(mo.bloqueT || 0, E + 0.6); /* (il se releve en marchant : la fin du bond, 1,6 s debout sur place, est coupee) */
  const x0 = mo.x, z0 = mo.z, lx = imp.x * e, lz = imp.z * e, ry = Math.atan2(cx - x0, cz - z0) - Math.atan2(lx, lz), q = versMonde(0, 0, ry, lx, lz);
  const f = pointValide(x0, z0, cx - q.x, cz - q.z), c = { x: f.x + q.x, z: f.z + q.z }, R = (o && o.R) || 2.8; /* (c : la ou le marteau tombe vraiment, si un mur l'a arrete avant) */
  recaler(mo, x0, z0, ry, 0.2);
  if (!c0.bonditVu) { c0.bonditVu = true; toast(leNom(mo.d) + ' va bondir et abattre ' + armeDe(mo.d) + ' sur toi : sors du cercle !', 'alerte'); }
  const ombre = new T.Mesh(GEO_DISQUE, fxMat('#1c120a', 0.5)); ombre.rotation.x = -Math.PI / 2; ombre.position.set(c.x, solA(c.x, c.z) + 0.09, c.z); ombre.renderOrder = 3; ombre.scale.setScalar(0.01); scene.add(ombre);
  const t0 = vol[0] / ts, t1 = Math.max(t0 + 0.2, vol[1] / ts); let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible) { jeter(ombre); return true; }
    if (t > t0) { const k = Math.min(1, (t - t0) / (t1 - t0)), e2 = k * k * (3 - 2 * k); mo.x = x0 + (f.x - x0) * e2; mo.z = z0 + (f.z - z0) * e2; }
    const o = Math.max(0, Math.min(1, (t - t0) / (E - t0))); ombre.scale.setScalar(Math.max(0.01, R * (0.25 + 0.65 * o))); ombre.material.opacity = 0.2 + 0.4 * o;
    if (t >= E) { jeter(ombre); return true; } });
  zoneDanger({ mo, x: c.x, z: c.z, r: R, duree: E, effet: (d) => { if (mo.faible) return; mo.frappe = 0.4; const y = solA(c.x, c.z); if (mo.d.element) { impactElement(mo.d.element, c.x, c.z, R * 1.1); secousse(0.3, 0.4); } else if (!(typeof LEG_DESSIN !== 'undefined' && LEG_DESSIN.moon && LEG_DESSIN.moon.boss(mo, c.x, y, c.z, R, 'bond'))) { impactMarteau(c.x, y, c.z, C); onde(c.x, y, c.z, 7.5, C[1], 0.7, 0.6);
    pouf(c.x, y, c.z, 5, '#8e7a5e'); } /* (le Gorille : son element, 01/11/2026) */ const p2 = paysanMesh.position; if (o) { const dg = degatsOnde(mo, c.x, c.z, R, o.x); if (dg) blesserPerso(dg, mo); } else if (dansDanger(d, p2.x, p2.z)) blesserPerso(Math.round(degSort(mo) * ((mo.d.sortsX || {}).bond || 1)), mo); } });
  if (o) zoneDanger({ mo, x: c.x, z: c.z, r: R * 0.45, duree: E, fort: 1.6, effet: () => {} }); /* (son centre, plus fonce) */
}
/* L'ETAT AFFAIBLI DE MOON (31/10/2026, « lorsque Moon tombe sous 30 % il passe dans l'etat affaibli, il devient invulnerable et bloque a 30 % ; une
   animation ou il est un genou a terre, ou endormi, pas bien ; il invoque 4 gorilles de 12k PV ; tant qu'ils ne sont pas tous morts, il regagne 1 %
   toutes les 3 s ; une fois les gorilles vaincus, il sort de l'etat affaibli et passe dans l'etat enrage », Mathieu). Il tombe a genoux, penche sur
   son marteau (le debut de sa mort en avant, clip faible_1), puis respire lourdement (l'animation va et vient entre deux instants du clip) ; une
   bulle a sa couleur le protege (plus de filet vert vers ses Gorilles : « oublie le fil vert qui le relie », Mathieu). Quand le dernier tombe, il se releve (le meme clip a
   l'envers) et entre en rage (capRage l'attend, finFaible) */
const FAIBLE = { tombe: 0.55, a: 0.55, b: 0.8, souffle: 1.7, releve: 1.3 }; /* (instants du clip : a genoux a 0,55 s, il respire entre 0,55 et 0,8 s ; il se releve a 1,3 fois la vitesse) */
/* (01/11/2026, « ca lag un peu quand il y a les 4 gorilles sur le terrain », Mathieu) : leur modele allege (7 000 triangles au lieu de 20 000, monstre-anime.py),
   et pas d'ombre calculee pour eux (leur ombre ronde au sol reste) */
function entrerFaible(mo) {
  const A = mo.d.affaibli, an = mo.m.userData.anim, c0 = combat, C = mo.d.couleurSorts || ['#e2413a', '#ffd0c0', '#8a1a12'];
  mo.faible = { t: 0, regen: 0, phase: 'tombe' }; mo.bloqueT = 1e9; mo.cd = 1e9; mo.vise = null; mo.geste = null;
  const a = an.F.faible && jouerAnim(an, an.F.faible[0], 0.2); if (a) a.timeScale = 1;
  const y = mo.m.position.y; pouf(mo.x, y, mo.z, 3.5, '#8e7a5e'); onde(mo.x, y, mo.z, 5, C[1], 0.6, 0.8); secousse(0.15, 0.3);
  toast(leNom(mo.d) + ' tombe à genoux, invulnérable : ' + (mo.d.fem ? 'elle' : 'il') + ' appelle ' + A.n + ' ' + A.noms + ' qui le soignent. Abats-les tous !', 'alerte');
  const places = []; for (let k = 0; k < A.n; k++) { const ang = mo.ry + (k + 0.5) / A.n * Math.PI * 2, p = pointValide(mo.x, mo.z, mo.x + Math.sin(ang) * 4, mo.z + Math.cos(ang) * 4); places.push(p); cercleInvocation(p.x, solA(p.x, p.z), p.z, C); }
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true; if (t < 0.8) return false;
    places.forEach((p, k) => { const quoi = [].concat(A.invoque), type = quoi[k % quoi.length]; /* (sa garde, quatre singes differents, sur le compte de Mathieu : 27zn-garde-moon.js) */ pouf(p.x, solA(p.x, p.z), p.z, 2.4, C[1]); apparaitre(type, { x: p.x, z: p.z, apres: (o) => { o.invoqueur = mo.id; o.invoque = true; o.gardeMoon = mo.id; o.pv = o.pvMax = A.pvs ? A.vie(o, mo) : A.pv; /* (pvs : la vie de leur fiche, celle de la vague 90 ; elle suit le niveau du joueur en revanche, comme Moon) */ o.m.traverse((x) => { if (x.isSkinnedMesh) x.castShadow = false; }); } }); c0.total++; });
    return true; });
  /* la bulle : il est invulnerable tant qu'elle est la */
  const g = new T.Group(), plein = new T.Mesh(GEO_BOUCLIER, fxMat(C[1], 0.16)), fil = new T.Mesh(GEO_BOUCLIER, new T.MeshBasicMaterial({ color: C[1], wireframe: true, transparent: true, opacity: 0.6, depthWrite: false })); g.add(plein, fil); scene.add(g);
  effets.push((dt) => { if (combat !== c0 || !mo.faible || mo.etat !== 'actif') { jeter(g); return true; } const k = Math.min(1, mo.faible.t / 0.4), s = mo.faible.t, eB = Math.min(1, echelleSq(mo)); /* (eB : la bulle a la taille de Moon, 28/12/2026) */
    g.position.set(mo.x, mo.m.position.y + 1.4 * eB, mo.z); g.scale.setScalar(2.7 * eB * k * (1 + 0.03 * Math.sin(s * 5))); g.rotation.y = s * 0.4; plein.material.opacity = 0.16 * k; fil.material.opacity = (0.45 + 0.15 * Math.sin(s * 5)) * k; });
}
function majFaible(mo, an, dt) {
  const F = mo.faible, A = mo.d.affaibli, FAIBLE_ = mo.m.userData.faibleT || FAIBLE, a = an.F.faible && an.A[an.F.faible[0]]; F.t += dt; mo.bloqueT = 1e9; mo.cd = 1e9;
  if (a) { if (F.phase === 'tombe') { if (a.time >= FAIBLE_.tombe) { F.phase = 'souffle'; F.s = 0; } }
    if (F.phase === 'souffle') { F.s += dt; a.timeScale = 0; a.time = FAIBLE_.a + (FAIBLE_.b - FAIBLE_.a) * (0.5 - 0.5 * Math.cos(F.s / FAIBLE_.souffle * Math.PI * 2)); }
    if (F.phase === 'releve') { a.timeScale = 0; a.time = Math.max(0, a.time - dt * FAIBLE_.releve); if (a.time <= 0) { finFaible(mo); return; } } }
  else if (F.phase === 'releve') { finFaible(mo); return; }
  const G = combat.monstres.filter((o) => o.gardeMoon === mo.id && o.etat !== 'mort'), y = mo.m.position.y;
  if (F.phase === 'releve') return;
  /* tant qu'un Gorille est debout, il se soigne */
  if (G.length && (F.regen += dt) >= A.pas) { F.regen -= A.pas; const a0 = mo.pv; mo.pv = Math.min(mo.pvMax, mo.pv + Math.round(mo.pvMax * A.regen));
    if (mo.pv > a0) { chiffre('+' + fmt(mo.pv - a0), new T.Vector3(mo.x, y + mo.haut * 0.8, mo.z), 'soin'); emettre(FX_VIF, 14, { x: mo.x, y: y + 1, z: mo.z, r: 1.4, v: [0, 2.4, 0], dv: 0.8, vie: [0.5, 0.8], taille: [0.14, 0.04], c: ['#d8ffd8', '#4fd06a'], a: 1, frein: 0.8 }); onde(mo.x, y, mo.z, 3, '#4fd06a', 0.5, 0.7, true); } }
  /* le dernier Gorille tombe (pas avant qu'ils soient arrives) : il se releve */
  if (!G.length && F.t > 2.5) { F.phase = 'releve'; toast('Ses ' + A.noms + ' sont tombés : ' + leNom(mo.d) + ' se relève, fou de rage !', 'alerte'); }
}
/* LE CHENE MOU ENRACINE (08/11/2026, capEnracine dans 21-combat.js) : son geste arrache_1, fige entre deux instants du debut, il est enfonce jusqu'aux bras et
   pousse sur ses bras-branches en se debattant ; ses noeuds tombes, le meme geste joue jusqu'au bout : il s'arrache du sol et retombe sur ses racines */
const RACINE = { a: 0.06, b: 0.5, souffle: 2.4 };
function majRacine(mo, an, dt) {
  const R = mo.racine, nom = an.F.arrache && an.F.arrache[0], a = nom && an.A[nom]; if (!a) { if (R.phase === 'arrache') libererChene(mo); return; }
  if (an.cour !== nom) jouerAnim(an, nom, 0.15);
  if (R.phase === 'replonge') { /* (il replonge a 25 % de vie, 09/11/2026 : arrache_1 a l'envers, jusqu'a sa pose enfoncee) */
    if (!R.rp) { R.rp = true; a.time = a.getClip().duration - 0.05; a.timeScale = -1.6; a.paused = false; a.enabled = true; }
    if (a.time <= RACINE.b) { R.phase = 'enfonce'; R.rp = false; R.s = RACINE.souffle / 2; } return; }
  if (R.phase === 'enfonce') { R.s = (R.s || 0) + dt; a.timeScale = 0; a.time = RACINE.a + (RACINE.b - RACINE.a) * (0.5 - 0.5 * Math.cos(R.s / RACINE.souffle * Math.PI * 2)); return; }
  if (!R.lance) { R.lance = true; a.timeScale = 1; a.paused = false; }
  if (a.time >= a.getClip().duration - 0.03) libererChene(mo);
}
function finFaible(mo) {
  const an = mo.m.userData.anim; mo.faible = null; mo.faibleFini = true; mo.bloqueT = 0; mo.cd = 1.2; mo.geste = null;
  const a = jouerAnim(an, piocher(an, 'repos'), 0.2); if (a) a.timeScale = vif(mo);
  mo.enrage = true; pouf(mo.x, mo.m.position.y, mo.z, 3, '#e2413a'); /* (capRage ne passe plus : il est en rage, il rugit au prochain tour, majSquelette) */
}
/* sa colere (enrage, auraRage dans sa fiche) : sa peau rougeoie en battant, des braises montent autour de lui et de la vapeur sort de sa tete */
function auraRage(mo, an, dt) {
  if (!an.rageVu) { an.rageVu = true; const y = mo.m.position.y; onde(mo.x, y, mo.z, 6, '#ff9a4a', 0.6, 0.8); flashLumiere(mo.x, y + 2, mo.z, '#ff7a2e', 3, 9, 0.35); emettre(FX_VIF, 30, { x: mo.x, y: y + 2, z: mo.z, r: 1.2, dv: 5, vie: [0.4, 0.8], taille: [0.12, 0.03], c: ['#fff1c0', '#ff9a3a', '#e2413a'], grav: 4, frein: 1.5, etire: 0.03 }); }
  if ((an.rageT = (an.rageT || 0) - dt) > 0) return; an.rageT = 0.08; const h = mo.haut || 4, y = mo.m.position.y, a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 1.2;
  emettre(FX_VIF, 2, { x: mo.x + Math.sin(a) * r, y: y + 0.3 + Math.random() * h * 0.7, z: mo.z + Math.cos(a) * r, r: 0.3, v: [0, 2.2, 0], dv: 0.5, vie: [0.5, 0.9], taille: [0.13, 0.03], c: ['#ffb02e', '#e8411a', '#9a1a08'], frein: 0.6 }); /* (des braises en couleur pleine : en lumiere, elles disparaissaient sur le sable clair) */
  if ((an.vapeurT = (an.vapeurT || 0) - 1) > 0) return; an.vapeurT = 5;
  const tete = an.tete || (an.tete = mo.m.getObjectByName('mixamorigHead')); if (!tete) return; const p = tete.getWorldPosition(new T.Vector3());
  emettre(FX_FUM, 4, { x: p.x, y: p.y + 0.6, z: p.z, r: 0.35, v: [0, 2.2, 0], dv: 0.6, vie: [0.7, 1.1], taille: [0.6, 1.8], c: ['#d8cfc8', '#b8aca4'], a: 0.7, frein: 1.5, vrot: 1 });
}
/* le petit cratere (« l'impact doit faire comme un pti cratere », Mathieu) : un creux sombre, un bourrelet de terre souleve tout autour, des mottes et
   des touffes d'herbe sur le bord ; il jaillit en 0,1 s, reste, puis s'enfonce dans le sol et s'efface */
const GEO_BOURRELET = new T.TorusGeometry(1, 0.2, 8, 28); GEO_BOURRELET.rotateX(Math.PI / 2); partager(GEO_BOURRELET);
const MAT_CRATERE = { terre: mat('#7a5a3a'), terreF: mat('#5e4129'), herbe: mat('#6fa443') }; partager(...Object.values(MAT_CRATERE));
function cratere(x, y, z, r, duree) {
  const g = new T.Group(); g.position.set(x, y, z);
  const fond = new T.Mesh(GEO_DISQUE, fxMat('#3a2716', 0.92)), bord = new T.Mesh(GEO_DISQUE, fxMat('#5c4128', 0.85));
  fond.rotation.x = bord.rotation.x = -Math.PI / 2; fond.position.y = 0.035; bord.position.y = 0.03; fond.scale.setScalar(r * 0.72); bord.scale.setScalar(r * 1.02); fond.renderOrder = 3; bord.renderOrder = 2;
  const tore = new T.Mesh(GEO_BOURRELET, MAT_CRATERE.terre); tore.scale.set(r, 0.55, r); tore.position.y = 0.02; tore.castShadow = tore.receiveShadow = true; g.add(bord, fond, tore);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + fxEntre(-0.2, 0.2), d = r * fxEntre(0.92, 1.2), m = new T.Mesh(GEO_MOTTE, i % 4 === 0 ? MAT_CRATERE.herbe : i % 2 ? MAT_CRATERE.terreF : MAT_CRATERE.terre);
    m.position.set(Math.sin(a) * d, 0.1 + fxAlea() * 0.06, Math.cos(a) * d); m.rotation.set(fxAlea() * 3, fxAlea() * 3, fxAlea() * 3); m.scale.setScalar(fxEntre(1.4, 2.6)); m.castShadow = true; g.add(m); }
  fxVie(g, duree, (k) => { const tk = k * duree, monte = Math.min(1, tk / 0.1), fin = Math.max(0, (tk - (duree - 0.7)) / 0.7);
    g.scale.set(0.6 + 0.4 * monte, monte * (1 - fin) + 0.001, 0.6 + 0.4 * monte); fond.material.opacity = 0.92 * (1 - fin); bord.material.opacity = 0.85 * (1 - fin); });
}
function impactMarteau(x, y, z, C) { /* (C : la couleur de ses sorts, pour l'onde) */
  secousse(0.32, 0.45); flashLumiere(x, y + 0.6, z, '#fff1d0', 3.2, 9, 0.22);
  emettre(FX_LUM, 1, { x, y: y + 0.3, z, vie: [0.12, 0.14], taille: [3.5, 5.5], c: ['#ffffff', C ? C[1] : '#ffe2a0'], a: 0.85, entree: 0.01 });
  onde(x, y, z, 5.5, C ? C[1] : '#fff3d6', 0.5, 0.95); onde(x, y, z, 3.6, '#8b6a45', 0.7, 0.55, true);
  solFendu(x, y, z, 3.0, false); poussiere(x, y, z, 18, 1.8, '#d8c6a0'); mottes(x, y, z, 12, 1.4); cratere(x, y, z, 1.15, 4);
}
