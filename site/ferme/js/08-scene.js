'use strict';
/* ===================== SCENE 3D ===================== */
const T = THREE;
const canvas = document.getElementById('scene');
const rendu = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: /[?&]fluide=0/.test(location.search), powerPreference: 'high-performance' }); /* (02/12/2026 : Yannick et Dino jouent sur la puce graphique intégrée d'un PC qui a sans doute une vraie carte : on demande la plus forte, là où le navigateur veut bien choisir ; 22/12/2026 : l'image n'est plus gardée d'une image à l'autre, une puce de tablette ou de téléphone devait la recopier en entier à chaque fois ; la capture de « Signaler un bug » redessine avant de lire) */
rendu.setClearColor(0x000000, 0); rendu.setPixelRatio(Math.min(matchMedia('(pointer: coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1));
rendu.rendreBrut = rendu.render; /* (27/12/2026 : le rendu de three.js sans ce que le jeu y ajoute ensuite, pour la photo du perso, traces/perso-v2/essai-commun.js) */
rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
rendu.shadowMap.autoUpdate = false; /* la carte des ombres (le tiers du temps de chaque image) n'est redessinee qu'une image sur deux, voir la boucle */
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
const VISEE = new T.Vector3(0.6, 0.6, 0.6);
camera.position.set(VISEE.x + 30, VISEE.y + 27, VISEE.z + 30); camera.lookAt(VISEE);
let zoom = 1, angleCam = Math.PI / 4, enAccueil = true, departAngle = performance.now();
const ZOOM_MIN = 0.36; /* (l'ile ronde : de quoi la voir en entier) */
var ZOOM_MAX = 2.2; /* (le plus pres ; les pages d'essai des persos refaits vont plus pres, 12/12/2026, traces/perso-v2/essai-commun.js) */
/* tourner autour de la ferme (29/10/2026, « je peux pas placer ma tour derriere la grange, il y a des cases que je vois pas ; il faudrait pouvoir
   faire un 360 », Mathieu) : clic droit ou molette maintenus en glissant, A et E (Q et E en qwerty) d'un quart de tour, R pour revenir ; l'angle est garde */
const ANGLE_DEPART = Math.PI / 4;
let angleVise = null;
const angleSauve = () => { try { const a = parseFloat(localStorage.getItem('ferme-angle-camera')); return isFinite(a) ? a : ANGLE_DEPART; } catch (e) { return ANGLE_DEPART; } };
function garderAngle() { if (typeof lieu !== 'undefined' && lieu === 'dedans') return; /* (la vue de l'interieur ne change pas celle de la ferme) */ try { localStorage.setItem('ferme-angle-camera', String(angleVise != null ? angleVise : angleCam)); } catch (e) { /* rien */ } }
const vueFixe = () => (typeof casinoDedans !== 'undefined' && casinoDedans && lieu === 'casino') || (typeof lieu !== 'undefined' && lieu === 'cabane'); /* (27/12/2026, « dans le chateau fais en sorte qu'on soit pas en camera fixe », Mathieu : l'interieur de la grange et du chateau tourne et s'incline, 14l-grange-dedans.js) */ /* (le hall du palais se regarde d'un seul cote : ses murs hauts cacheraient la salle, 08/11/2026) */
function tournerCamera(da) { if (vueFixe()) return; angleVise = null; angleCam += da; placerCamera(); garderAngle(); }
function tournerCameraVers(a) { if (vueFixe()) return; angleVise = a; garderAngle(); }
/* L'INCLINAISON (09/11/2026, « on peut pas faire glisser de haut en bas aussi ? », Mathieu ; puis Ctrl + clic droit, le clic droit seul servant aux actions, et Z / S au clavier) : le glisser de haut en bas incline la camera, de presque
   a plat (ELEV_MIN) a presque vue du dessus (ELEV_MAX) ; la distance ne change pas. Elle est gardee comme l'angle ; R remet aussi l'inclinaison de depart.
   Le hall du casino garde sa vue fixe */
/* (27/11/2026, « la camera on peut plus la mettre en vue du haut ? vue aerienne, elle est pas pile au centre », Mathieu : 1,2 laissait la camera penchee, a 69 degres ;
   1,55, a 89 degres, la met pile au-dessus. Le depart et le reste ne changent pas) */
const DIST_CAM = Math.hypot(27, 42.4), ELEV_DEPART = Math.atan2(27, 42.4), ELEV_MIN = 0.3, ELEV_MAX = 1.55;
let elevCam = (() => { try { const a = parseFloat(localStorage.getItem('ferme-elev-camera')); return isFinite(a) ? Math.min(ELEV_MAX, Math.max(ELEV_MIN, a)) : ELEV_DEPART; } catch (e) { return ELEV_DEPART; } })(), elevVise = null;
function garderElev() { if (typeof lieu !== 'undefined' && lieu === 'dedans') return; try { localStorage.setItem('ferme-elev-camera', String(elevVise != null ? elevVise : elevCam)); } catch (e) { /* rien */ } }
function inclinerCamera(d) { if (vueFixe()) return; elevVise = null; elevCam = Math.min(ELEV_MAX, Math.max(ELEV_MIN, elevCam + d)); placerCamera(); garderElev(); }
function inclinerCameraVers(e) { if (vueFixe()) return; elevVise = e; garderElev(); }
const elevActuelle = () => (vueFixe() ? ELEV_DEPART : elevCam);
function placerCamera() { const e = elevActuelle(), r = DIST_CAM * Math.cos(e); camera.position.set(VISEE.x + Math.cos(angleCam) * r, VISEE.y + DIST_CAM * Math.sin(e), VISEE.z + Math.sin(angleCam) * r); camera.lookAt(VISEE); }
function cadrer() {
  const w = innerWidth, h = innerHeight, a = w / h;
  const d = (a < 1 ? 9.6 / a : 11.2) / zoom; /* en portrait l'ile deborde un peu, on glisse et on pince pour zoomer */
  camera.left = -d * a; camera.right = d * a; camera.top = d; camera.bottom = -d; camera.updateProjectionMatrix();
  rendu.setSize(w, h, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
}
scene.add(new T.HemisphereLight('#fff6e0', '#8aa6c0', 0.5));
const soleil = new T.DirectionalLight('#ffe9c4', 0.75); soleil.position.set(-16, 28, 12); soleil.castShadow = true;
soleil.shadow.mapSize.set(...(matchMedia('(pointer: coarse)').matches ? [1024, 1024] : [2048, 2048])); /* (tablette : moitie moins de calcul d'ombres) */ Object.assign(soleil.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 100 }); soleil.shadow.bias = -0.0008; scene.add(soleil);
const contre = new T.DirectionalLight('#bfe2ff', 0.22); contre.position.set(18, 10, -20); scene.add(contre);
/* LES REGLAGES GRAPHIQUES (01/12/2026, Mathieu : « beaucoup de personnes relevent des lags », « l'onglet coute 1,5 giga », « il faut qu'on ait des graphismes qu'on
   peut regler de A a Z : retirer les ombrages, baisser la qualite, meme la meteo »). Avant : deux etats seulement, complets ou legers (sans ombres ni contours,
   resolution normale), et un seul test au premier lancement. Maintenant :
     - huit reglages independants : ombres (nettes, simples, sans), contours, resolution (100, 85, 75, 60 %), meteo (complete, legere, masquee), lumieres de nuit
       (vraies ou simples), effets (tous, moitie, un quart), animations du decor (le vent, les nuages, l'eau, la fumee, les tourelles qui guettent : « tu peux
       rajouter aussi de retirer les animations de decor », Mathieu), images par seconde (60 ou 30) ;
     - quatre niveaux tout faits (GRAPH_NIVEAUX) et « Auto » : le jeu part du plus haut (moyen au doigt) et descend d'un cran des qu'il passe sous 33 images par
       seconde pendant 6 s de jeu ; le cran atteint est garde pour cet appareil. Recliquer « Auto » dans les Options remesure depuis le haut.
   Mesure du jour sur une grande ferme (PERF.md) : les ombres pesent 18 % d'une image, les contours 3 % (et 900 000 triangles), la meteo et les lumieres de nuit
   presque rien sur un ordinateur, la resolution rien sur une bonne carte (elle compte sur telephone et sur les petites cartes). Le reste est le nombre d'objets. */
const DOIGT = matchMedia('(pointer: coarse)').matches; /* tablette, telephone */
/* AU DOIGT, RIEN DE 3D AVANT « JOUER » (28/12/2026 ; ILE_FOND, 33-demarrage.js) : beaucoup de fichiers du jeu demandent leurs modeles des leur lecture (cultures, puits, pieges, PNJ, chateau...) ; 13 Mo partaient
   et s'ouvraient pendant l'accueil. Ils attendent ici, dans l'ordre, et partent avec l'ile ; seuls passent les persos (la photo des cartes, « Changer l'allure ») */
const ILE_TARD = DOIGT && !/[?&]ilefond=1/.test(location.search), GLB_ATTENTE = { ouvert: !ILE_TARD, file: [], ouvrir() { if (this.ouvert) return; this.ouvert = true; this.file.splice(0).forEach(([l, a]) => l.load(...a)); } };
if (ILE_TARD && T.GLTFLoader) { const l0 = T.GLTFLoader.prototype.load; T.GLTFLoader.prototype.load = function (u) { if (GLB_ATTENTE.ouvert || /\/essais\/persos\//.test(u)) return l0.apply(this, arguments); GLB_ATTENTE.file.push([this, arguments]); }; }
const GRAPH_NIVEAUX = {
  eleve: { ombres: 'haute', contours: true, resolution: 1, meteo: 'complete', lumieres: true, particules: 1, decor: true, ips: 60 },
  moyen: { ombres: 'basse', contours: true, resolution: 0.85, meteo: 'legere', lumieres: true, particules: 0.5, decor: true, ips: 60 },
  bas: { ombres: 'non', contours: false, resolution: 0.75, meteo: 'legere', lumieres: false, particules: 0.5, decor: true, ips: 60 },
  mini: { ombres: 'non', contours: false, resolution: 0.6, meteo: 'non', lumieres: false, particules: 0.25, decor: false, ips: 30 } };
const GRAPH_ORDRE = ['eleve', 'moyen', 'bas', 'mini'], GRAPH_NOMS = { auto: 'Auto', eleve: 'Élevée', moyen: 'Moyenne', bas: 'Basse', mini: 'Minimale', perso: 'Personnalisée' };
const reglagesGraph = (() => { let r = null; try { r = JSON.parse(localStorage.getItem('ferme-graph')); } catch (e) { r = null; }
  if (!r || typeof r !== 'object') { let vieux = ''; try { vieux = localStorage.getItem('ferme-graphismes') || ''; } catch (e) { vieux = ''; } r = { niveau: vieux === 'leger' ? 'bas' : vieux === 'complet' ? 'eleve' : 'auto' }; } /* (l'ancien choix : legers = Basse, complets = Elevee, jamais choisi = Auto) */
  if (!GRAPH_NOMS[r.niveau]) r.niveau = 'auto'; if (!GRAPH_NIVEAUX[r.auto]) r.auto = DOIGT ? 'moyen' : 'eleve'; r.perso = Object.assign({}, GRAPH_NIVEAUX.eleve, r.perso || {});
  /* AUTO REMONTE (29/12/2026, les lampes « peintes » de Mathieu) : Auto ne savait que descendre ; un ordinateur occupe ailleurs pendant six secondes (une video, un calcul),
     et le jeu restait en Moyenne pour toujours. A chaque ouverture du jeu, sur ordinateur, il reprend un cran plus haut si la derniere partie tournait bien (r.bon) ; un
     cran qui n'a pas tenu attend dix ouvertures avant d'etre reessaye (r.attente) */
  if (r.niveau === 'auto' && !DOIGT) { const k = GRAPH_ORDRE.indexOf(r.auto), haut = GRAPH_ORDRE[k - 1]; r.attente = r.attente && typeof r.attente === 'object' ? r.attente : {};
    Object.keys(r.attente).forEach((n) => { if (r.attente[n] > 0) r.attente[n]--; });
    if (haut && r.bon !== false && !(r.attente[haut] > 0)) { r.auto = haut; r.bon = false; } /* (r.bon : a prouver de nouveau a ce cran) */
    try { localStorage.setItem('ferme-graph', JSON.stringify(r)); } catch (e) { /* rien */ } }
  /* AU DOIGT, UNE REMISE A NIVEAU (29/12/2026, l'iPad de Mirabelle tombe en Minimale) : l'ouverture des coffres comptait comme un jeu lent, et au doigt Auto ne remonte jamais. Une seule fois, ceux qui sont tombes en Basse ou en Minimale repartent de Moyenne ; si l'appareil ne suit vraiment pas, il redescend tout seul */
  if (r.niveau === 'auto' && DOIGT && r.rev !== 2) { r.rev = 2; if (r.auto === 'bas' || r.auto === 'mini') r.auto = 'moyen'; try { localStorage.setItem('ferme-graph', JSON.stringify(r)); } catch (e) { /* rien */ } }
  return r; })();
const persoAttend = (tAvant) => (GRAPH.ips === 30 || DOIGT) && typeof boucle === 'function' && !!boucle.quand && tAvant > boucle.quand; /* (les persos refaits, traces/perso-v2/essai-*.js, ont leur propre boucle : une seule fois par image dessinee par le jeu, 22/12/2026) */
const GRAPH = {}; /* les reglages en vigueur, lus partout (contours, lumieres, pluie, particules, boucle) */
function calculerGraph() { const r = reglagesGraph; Object.assign(GRAPH, GRAPH_NIVEAUX.eleve, r.niveau === 'perso' ? r.perso : GRAPH_NIVEAUX[r.niveau === 'auto' ? r.auto : r.niveau]); if (SANS_TRAIT_DECOR) GRAPH.contours = false; /* (02-donnees.js) */ return GRAPH; }
calculerGraph();
function garderGraph() { try { localStorage.setItem('ferme-graph', JSON.stringify(reglagesGraph)); } catch (e) { /* rien */ } }
const graphismes = () => (GRAPH.ombres === 'non' && !GRAPH.contours ? 'leger' : ''); /* (l'ancien nom, pour ce qui le lit encore) */
function appliquerGraphismes() {
  const G = calculerGraph(), cote = (G.ombres === 'basse' ? 0.5 : 1) * (DOIGT ? 1024 : 2048);
  rendu.setPixelRatio(Math.min(DOIGT ? 1.5 : 2, window.devicePixelRatio || 1) * G.resolution); /* au doigt : 1,5 au plus, presque pareil a l'oeil et bien plus leger */
  soleil.castShadow = G.ombres !== 'non';
  if (soleil.shadow.mapSize.x !== cote) { soleil.shadow.mapSize.set(cote, cote); if (soleil.shadow.map) { soleil.shadow.map.dispose(); soleil.shadow.map = null; } } /* (la carte d'ombres est refaite a sa nouvelle taille) */
  if (typeof contours !== 'undefined') Object.values(contours).forEach((m) => { m.visible = G.contours; }); /* les contours doublent presque tout le dessin */
  if (typeof CONTOURS_DESSOUS !== 'undefined') Object.values(CONTOURS_DESSOUS).forEach((m) => { m.visible = G.contours; }); /* (ceux du dessous de l'ile, 10-ciel.js) */
  if (typeof CONTOUR !== 'undefined') CONTOUR.visible = G.contours; /* et ceux des pieces faites dans la page (Bouftous, arbaletes...) */
  if (typeof animerLanternes === 'function') animerLanternes.t = 0; if (typeof majLumieresBat === 'function') majLumieresBat.t = 0; /* (les lumieres de nuit se reposent tout de suite) */
  if (typeof cadrer === 'function') cadrer();
}
/* la fluidite : les images par seconde de la derniere seconde (FLUIDITE.ips, montrees dans les Options), et la qualite automatique */
const FLUIDITE = { n: 0, t: 0, ips: 0 }, AUTO_G = { n: 0, somme: 0, lent: 0 };
function surveillerFluidite(dt) {
  if (!(dt > 0) || document.hidden) return;
  FLUIDITE.n++; FLUIDITE.t += dt; if (FLUIDITE.t >= 1) { FLUIDITE.ips = Math.round(FLUIDITE.n / FLUIDITE.t); FLUIDITE.n = 0; FLUIDITE.t = 0; }
  if (reglagesGraph.niveau !== 'auto' || enAccueil || dt > 0.25) return; /* (un chargement, un onglet qui revient : pas une mesure) */
  AUTO_G.n++; AUTO_G.somme += dt; if (AUTO_G.somme < 6) return;
  const moy = AUTO_G.somme / AUTO_G.n, k = GRAPH_ORDRE.indexOf(reglagesGraph.auto); AUTO_G.n = 0; AUTO_G.somme = 0;
  { const bon = moy <= (GRAPH.ips === 30 ? 1 / 28 : 1 / 50); if (bon !== (reglagesGraph.bon === true) && !DOIGT) { reglagesGraph.bon = bon; garderGraph(); } }
  if (moy <= (GRAPH.ips === 30 ? 1 / 24 : 1 / 33) || k < 0 || k >= GRAPH_ORDRE.length - 1) { AUTO_G.lent = 0; return; } /* (a 30 images par seconde voulues, 33 ms est normal : 28/12/2026) */
  if (++AUTO_G.lent < 2) return; /* (deux mesures lentes de suite : douze secondes, pas un simple passage charge ; sur ordinateur, puis au doigt aussi, 29/12/2026) */
  AUTO_G.lent = 0; if (!DOIGT) (reglagesGraph.attente = reglagesGraph.attente || {})[reglagesGraph.auto] = 10;
  reglagesGraph.auto = GRAPH_ORDRE[k + 1]; garderGraph(); appliquerGraphismes();
  try { toast('Qualité réglée sur « ' + GRAPH_NOMS[reglagesGraph.auto] + ' » pour que le jeu reste fluide sur cet appareil (Options, Graphismes).', 'or'); if (typeof rendreReglagesGraph === 'function') rendreReglagesGraph(); } catch (e) { /* rien */ }
}

const grad = new T.DataTexture(new Uint8Array([120, 120, 120, 180, 180, 180, 235, 235, 235]), 3, 1, T.RGBFormat);
grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
const CONTOUR = new T.MeshBasicMaterial({ color: '#3a2b1f', side: T.BackSide });
const mat = (c, o) => new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o || {}));
function maille(geo, couleur, o) {
  const materiau = typeof couleur === 'string' ? mat(couleur, typeof o === 'object' ? o : undefined) : couleur;
  const m = new T.Mesh(geo, materiau); m.castShadow = true; m.receiveShadow = true;
  if (materiau.transparent) return m;
  const g = new T.Group(); g.add(m); const c = new T.Mesh(geo, CONTOUR); c.scale.setScalar(1 + (typeof o === 'number' ? o : 0.04)); g.add(c); return g;
}
/* (25/12/2026) la meme piece pour un vivant (Bouftous, Mere Crapaude, Poutch, noeuds, totems...) : sans contour (sansTraitVivant, 09-modeles.js) */
const mailleVive = (geo, couleur, o) => { const g = maille(geo, couleur, o); if (sansTraitVivant() && g.isGroup) g.children.filter((k) => k.material === CONTOUR).forEach((k) => g.remove(k)); return g; };
const boite = (w, h, d, c, o) => maille(new T.BoxGeometry(w, h, d), c, o);
const cyl = (rh, rb, h, c, s) => maille(new T.CylinderGeometry(rh, rb, h, s || 7), c);
const sphere = (r, c, d) => maille(new T.IcosahedronGeometry(r, d || 1), c);
const cone = (r, h, c, s) => maille(new T.ConeGeometry(r, h, s || 6), c);
function poser(o, x, y, z, ry, parent) { o.position.set(x, y, z); if (ry) o.rotation.y = ry; (parent || scene).add(o); return o; }
/* JETER CE QUI QUITTE LA SCENE (16/10/2026, la fuite de memoire des combats : chaque effet et chaque monstre fabrique laissait ses geometries et ses
   materiaux dans la carte graphique, 2 350 geometries perdues en 3 min d'Arene). jeter(objet) le retire et libere ce qui lui appartient en propre ; ce qui
   est partage (les modeles charges, que les copies de monstres reutilisent, et les objets communs marques par partager) n'est jamais libere. Une liberation
   de trop ne casse rien : three.js renvoie l'objet a la carte graphique s'il resert, il coute juste un peu de temps. */
const PARTAGES = new WeakSet(); let modelesPartages = 0;
function partager(...L) { L.forEach((x) => { if (!x) return; if (Array.isArray(x)) partager(...x); else if (x.isMaterial || x.isBufferGeometry || x.isTexture) PARTAGES.add(x); else if (x.traverse) x.traverse((o) => { if (o.geometry) PARTAGES.add(o.geometry); [].concat(o.material || []).forEach((m) => PARTAGES.add(m)); }); }); }
function jeter(...L) {
  const n = Object.keys(MODELES).length; if (n !== modelesPartages) { modelesPartages = n; partager(...Object.values(MODELES)); } /* (les modeles charges depuis la derniere fois, ceux des iles compris) */
  L.forEach((x) => { if (!x) return; if (x.parent) x.parent.remove(x);
    x.traverse((o) => { if (o.geometry && !PARTAGES.has(o.geometry)) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m && !PARTAGES.has(m)) m.dispose(); });
      if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); }); /* (27/11/2026, « Mada avait des pertes de FPS / memoire sur le boss de l'ile », Mathieu : chaque squelette a sa petite texture d'os sur la carte
         graphique ; un monstre a squelette tue, un Bouftou invoque remplace n'etaient jamais rendus : une texture de plus a chaque fois, 18 par minute pour un Osamodas.
         Si l'objet resert, three.js refait la texture, rien ne casse) */
}
partager(CONTOUR, grad);

