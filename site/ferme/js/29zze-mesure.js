'use strict';
/* LA MESURE CHEZ LES JOUEURS (01/12/2026, chantier fluidité, étape 6 : « on a pas mis des centaines d'heures pour que des gens lag », Mathieu ; au banc on ne mesure
   que son PC, dont la carte graphique suit toujours). Chaque appareil note, lieu par lieu, combien d'images il dessine : le temps joué, le nombre d'images,
   celles de plus de 33 ms (sous 30 images par seconde) et les à-coups de plus de 100 ms. Avec ça : la carte graphique, le nombre de coeurs, l'écran, le
   niveau de qualité où « Auto » est descendu, et si les lots se sont coupés sur une erreur (avec son message).
   Rien pour le joueur : tout va dans la sauvegarde (S_.mesure, quelques centaines d'octets), part en base avec la ferme (ferme_joueurs.etat) et se lit avec
   outils/fluidite_joueurs.py. Les compteurs repartent de zéro à chaque nouvelle version du jeu, pour ne pas mêler l'avant et l'après d'une mise à jour ;
   au-delà d'une heure dans un lieu ils sont divisés par deux (ce sont les dernières parties qui comptent).
   Les lieux : ferme, arene, ile, casino, donjon, cabane ; en combat, le genre du combat est ajouté (ferme:vague, arene:arene, donjon:donjon...). */
const MESURE_REV = '.2912'; /* (28/12/2026 : le jeu a ete allege au doigt sans changer de version ; les compteurs repartent de zero, pour voir l'avant et l'apres. A changer a chaque allegement) */
const MESURE = { t0: 0, note: 0, sauve: 0, L: null, ver: '', pret: false, periode: 30000 };
function carteGraphique() { try { const gl = rendu.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').replace(/ \(0x[0-9a-fA-F]+\)/g, '').replace(/ Direct3D11 vs_5_0 ps_5_0/, '').slice(0, 90); } catch (e) { return '?'; } }
function mesurerJoueur() {
  const t = performance.now(), dt = t - (MESURE.t0 || t); MESURE.t0 = t;
  if (typeof S_ === 'undefined' || !S_ || !S_.cases || (typeof MODE_TEST !== 'undefined' && MODE_TEST && !window.__mesureEnTest) || enAccueil || document.hidden || !(dt > 0) || dt > 1000 || enPause) return; /* (un onglet qui revient, une pause, l'accueil : pas une mesure) */
  if (!MESURE.pret) { /* (au premier passage dans une partie : reprendre les compteurs de la sauvegarde s'ils sont de cette version du jeu) */
    MESURE.pret = true; const meta = document.querySelector('meta[name="version-jeu"]'); MESURE.ver = (meta ? meta.content : '') + MESURE_REV;
    const m = S_.mesure; MESURE.L = m && m.ver === MESURE.ver && m.L && typeof m.L === 'object' ? m.L : {}; MESURE.note = t; MESURE.sauve = t; }
  const cle = lieu + (typeof combat !== 'undefined' && combat ? ':' + (combat.genre || 'combat') : '');
  let c = MESURE.L[cle]; if (!c) c = MESURE.L[cle] = [0, 0, 0, 0]; /* (secondes, images, images de plus de 33 ms, à-coups de plus de 100 ms) */
  c[0] += dt / 1000; c[1]++; if (dt > 33.4) c[2]++; if (dt > 100) c[3]++;
  if (c[0] > 3600) { c[0] /= 2; c[1] = Math.round(c[1] / 2); c[2] = Math.round(c[2] / 2); c[3] = Math.round(c[3] / 2); }
  if (t - MESURE.note < MESURE.periode) return; MESURE.note = t; /* toutes les 30 s : la fiche de l'appareil dans la sauvegarde */
  const L = {}; Object.keys(MESURE.L).forEach((k) => { const v = MESURE.L[k]; L[k] = [Math.round(v[0]), v[1], v[2], v[3]]; });
  const coupe = (window.__erreursBoucle || []).find((x) => String(x).indexOf('lots') === 0);
  S_.mesure = { v: 1, ver: MESURE.ver, maj: Date.now(), carte: MESURE.carte || (MESURE.carte = carteGraphique()), coeurs: navigator.hardwareConcurrency || 0, mem: navigator.deviceMemory || 0,
    ecran: innerWidth + 'x' + innerHeight + '@' + (+(window.devicePixelRatio || 1).toFixed(2)), doigt: DOIGT ? 1 : 0, qualite: reglagesGraph.niveau + (reglagesGraph.niveau === 'auto' ? ':' + reglagesGraph.auto : ''), G: Object.values(GRAPH).join('/'), leger: typeof FLUIDE !== 'undefined' && FLUIDE.leger ? 1 : 0,
    lots: typeof LOTS !== 'undefined' && LOTS.on ? 1 : 0, teintes: typeof TEINTES_TOUT !== 'undefined' && TEINTES_TOUT ? 1 : 0, coupe: coupe ? String(coupe).slice(0, 160) : '', L,
    D: (() => { const D = {}; Object.keys(DIAG.L).forEach((k) => { const v = DIAG.L[k], o = {}; Object.keys(v).forEach((c) => { o[c] = Math.round(v[c] * 10) / 10; }); D[k] = o; }); return D; })(), /* (le détecteur de gels, plus bas : depuis le chargement de la page) */
    E: (window.__erreursBoucle || []).slice(0, 3).map((x) => String(x).slice(0, 260)), N: DIAG.N, C: DIAG.C,
    T: [...DIAG.S.entries()].sort((x, y) => y[1][1] - x[1][1]).slice(0, 10).map(([k, v]) => [k, v[0], Math.round(v[1]), Math.round(v[2])]) };
  if (t - MESURE.sauve > 300000 && !(typeof combat !== 'undefined' && combat)) { MESURE.sauve = t; try { sauver(); } catch (e) { /* rien */ } } /* (au plus toutes les 5 minutes, hors combat : elle part avec la sauvegarde habituelle sinon) */
}
{ const suivre0 = surveillerFluidite; surveillerFluidite = function (dt) { suivre0(dt); try { mesurerJoueur(); } catch (e) { /* (la mesure ne doit jamais gêner le jeu) */ } }; }
/* LE DETECTEUR DE GELS (01/12/2026, la nuit : « je full lag sur l'île », « ça freeze à mort, comme si ma mémoire pc saturait », Mathieu, invité d'un groupe de quatre
   au laboratoire, alors que sa mesure dit 119 images par seconde et aucun à-coup : l'image est dessinée, c'est autre chose qui se fige). Depuis le chargement de
   la page, endroit par endroit (au laboratoire : donjon:sol = dehors sur l'île, donjon:rampe = la passerelle, donjon:salle), on note de quoi trancher :
   - s : les secondes passées là ; g1 : les images de plus d'une seconde (la mesure du dessus les ignore) ; max : la plus longue image, en ms ;
   - err : le nombre d'images où la boucle du jeu a levé une erreur (elle est rattrapée, mais tout ce qui suit dans la boucle ne tourne pas : le jeu a l'air figé
     alors que l'image continue) ; les trois premières erreurs partent avec (E) ;
   - arret, pause : les secondes d'arrêt sur image (gros coups) et de pause ;
   - ev, evMax, evTr : les clics et touches qui ont mis plus de 0,1 s à se voir à l'écran, le pire, et le pire temps passé dans le code du jeu (le reste est de
     l'attente d'affichage : la carte graphique) ; laf, lafMax : les images longues vues par le navigateur ;
   - chef, chefMax, chef500 : chez un invité, les messages d'état reçus du chef, le plus long trou entre deux, et le nombre de trous de plus d'une demi-seconde
     (pendant un trou, les monstres et les alliés ne bougent plus chez lui).
   Lu avec outils/fluidite_joueurs.py --gels. */
const DIAG = { L: {}, t0: 0, tChef: 0, cle: '' };
function cleDiag() { let k = typeof lieu !== 'undefined' ? lieu : '?'; try { if (k === 'donjon' && donjonEtat && donjonEtat.perso) k += ':' + (donjonEtat.perso.mode || '?'); else if (typeof combat !== 'undefined' && combat) k += ':' + (combat.genre || 'combat'); } catch (e) { /* rien */ } return k; }
function ligneDiag(k) { return DIAG.L[k] || (DIAG.L[k] = { s: 0, g1: 0, max: 0, err: 0, arret: 0, pause: 0, ev: 0, evMax: 0, evTr: 0, laf: 0, lafMax: 0, chef: 0, chefMax: 0, chef500: 0, gpuN: 0, gpuMax: 0, gpu100: 0, gpu250: 0 }); }
/* (02/12/2026, « là je l'ai eu tout à l'heure sur une simu », Mathieu : pendant cette simu, sa plus longue image a duré 42 ms, aucun clic lent, 87 images par seconde.
   Le jeu produit donc ses images à l'heure : ce qui se fige est après lui, du côté de la carte graphique.) LA SONDE DE LA CARTE GRAPHIQUE : à chaque image on pose
   un repère dans la file des commandes envoyées à la carte, et on regarde aux images suivantes quand elle l'a atteint. gpuN : les repères lus ; gpuMax : le
   plus long retard en ms ; gpu100, gpu250 : combien de fois elle a mis plus de 0,1 s et plus de 0,25 s à finir une image (l'écran reste figé pendant ce temps,
   alors que le jeu continue de compter ses images). Rien n'est attendu : la lecture ne bloque jamais. */
const SONDE_GPU = { q: [], non: false };
function sondeGpu(d) { if (SONDE_GPU.non) return; const gl = rendu.getContext(); if (!gl || !gl.fenceSync) { SONDE_GPU.non = true; return; } const t = performance.now(), Q = SONDE_GPU.q; if (DOIGT && t - (SONDE_GPU.t || 0) < 1000) return; SONDE_GPU.t = t; /* (22/12/2026 : au doigt, une fois par seconde ; sur Safari chaque question posee a la carte oblige le jeu a l'attendre) */
  while (Q.length) { const r = Q[0], fini = gl.getSyncParameter(r[0], gl.SYNC_STATUS) === gl.SIGNALED; if (!fini && t - r[1] < 8000) break; gl.deleteSync(r[0]); Q.shift(); const ms = t - r[1]; d.gpuN++; if (ms > d.gpuMax) d.gpuMax = Math.round(ms); if (ms > 100) d.gpu100++; if (ms > 250) d.gpu250++; }
  if (Q.length < (DOIGT ? 1 : 6)) Q.push([gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t]); }
function diagJoueur() {
  const t = performance.now(), dt = t - (DIAG.t0 || t); DIAG.t0 = t;
  if (typeof S_ === 'undefined' || !S_ || !S_.cases || (typeof MODE_TEST !== 'undefined' && MODE_TEST && !window.__mesureEnTest) || enAccueil || document.hidden || !(dt > 0) || dt > 60000) return;
  const k = DIAG.cle = cleDiag(), d = ligneDiag(k); d.s += dt / 1000; if (dt > 1000) d.g1++; if (dt > d.max) d.max = Math.round(dt);
  if (enPause) d.pause += dt / 1000; else if (typeof ARRET !== 'undefined' && ARRET.t > 0) d.arret += dt / 1000;
  try { sondeGpu(d); } catch (e) { SONDE_GPU.non = true; }
  if (typeof inviteMulti === 'function' && inviteMulti() && MULTI_C.tEtatRecu) { if (DIAG.tChef && MULTI_C.tEtatRecu !== DIAG.tChef) { const g = MULTI_C.tEtatRecu - DIAG.tChef; d.chef++; if (g > d.chefMax) d.chefMax = Math.round(g); if (g > 500) d.chef500++; } DIAG.tChef = MULTI_C.tEtatRecu; } else DIAG.tChef = 0;
}
document.addEventListener('visibilitychange', () => { DIAG.t0 = 0; DIAG.tChef = 0; try { const gl = rendu.getContext(); SONDE_GPU.q.forEach((r) => gl.deleteSync(r[0])); } catch (e) { /* rien */ } SONDE_GPU.q.length = 0; }); /* (un onglet qui revient : ni une longue image ni un trou du chef) */
{ const eb0 = erreurBoucle; erreurBoucle = function (err) { try { ligneDiag(DIAG.cle || cleDiag()).err++; } catch (e) { /* rien */ } return eb0.apply(this, arguments); }; }
/* (02/12/2026, « je continue à avoir des lags et eux aussi », Mathieu) QUI : pour les clics et touches lents, le nom de l'événement (N : combien de chaque sorte, les 6
   premières) et, quand le code du jeu y a passé plus de 50 ms, lequel et sur quoi (C : les 6 pires) ; pour les images de plus de 0,1 s, le code qui les a tenues, d'après
   le navigateur (T : les 10 qui pèsent le plus : qui l'a lancé, la fonction, le fichier et la place dans le fichier, combien de fois, le total et le pire en ms). */
const cibleDiag = (t) => { try { if (!t || !t.tagName) return ''; return (t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + (t.className && typeof t.className === 'string' ? '.' + t.className.trim().split(' ').slice(0, 2).join('.') : '')).slice(0, 50); } catch (e) { return ''; } };
DIAG.N = {}; DIAG.C = []; DIAG.S = new Map();
try { new PerformanceObserver((l) => { l.getEntries().forEach((e) => { const d = ligneDiag(DIAG.cle || 'debut'), tr = e.processingEnd - e.processingStart; d.ev++; if (e.duration > d.evMax) d.evMax = Math.round(e.duration); if (tr > d.evTr) d.evTr = Math.round(tr);
    if (DIAG.N[e.name] || Object.keys(DIAG.N).length < 6) DIAG.N[e.name] = (DIAG.N[e.name] || 0) + 1;
    if (tr > 50) { DIAG.C.push([Math.round(tr), e.name, cibleDiag(e.target), DIAG.cle]); DIAG.C.sort((x, y) => y[0] - x[0]); if (DIAG.C.length > 6) DIAG.C.length = 6; } }); }).observe({ type: 'event', durationThreshold: 104 }); } catch (e) { /* (navigateur sans cette mesure) */ }
try { new PerformanceObserver((l) => { l.getEntries().forEach((e) => { if (e.duration < 100) return; const d = ligneDiag(DIAG.cle || 'debut'); d.laf++; if (e.duration > d.lafMax) d.lafMax = Math.round(e.duration);
    (e.scripts || []).forEach((sc) => { if (!(sc.duration >= 30)) return; const k = ((sc.invoker || sc.name || '?') + ' | ' + (sc.sourceFunctionName || '') + ' | ' + String(sc.sourceURL || '').split('/').pop().split('?')[0] + (sc.sourceCharPosition >= 0 ? ':' + sc.sourceCharPosition : '')).slice(0, 120);
      let v = DIAG.S.get(k); if (!v) { if (DIAG.S.size >= 60) return; v = [0, 0, 0]; DIAG.S.set(k, v); } v[0]++; v[1] += sc.duration; if (sc.duration > v[2]) v[2] = sc.duration; }); }); }).observe({ type: 'long-animation-frame' }); } catch (e) { /* (navigateur sans cette mesure) */ }
{ const suivre1 = surveillerFluidite; surveillerFluidite = function (dt) { suivre1(dt); try { diagJoueur(); } catch (e) { /* (le détecteur ne doit jamais gêner le jeu) */ } }; }
/* LA GARDE DU LABO (06/12/2026, « on vient de se faire aggro par tous les mobs de la map à 3 sur le dj [...] et Dino a crash direct en arrivant », puis « Oui, ajoute-la »,
   Mathieu). Dino, chef du groupe, jouait sur un PC à carte graphique intégrée (Intel UHD) avec la qualité réglée à la main sur Moyenne : sur sa ferme, 30 images par
   seconde et une carte en retard de plus de 0,1 s sur 87 % des images ; son jeu est mort à l'arrivée sur l'île. « Auto » ne descend que si le joueur est resté sur
   Auto. Au laboratoire (seul ou à plusieurs), sur un niveau choisi à la main, le jeu descend donc d'un cran quand l'appareil ne suit pas :
   - à l'arrivée, si la carte était déjà saturée sur la ferme (plus de la moitié des images en retard de plus de 0,1 s depuis le chargement de la page) ;
   - puis par tranches de 3 s de jeu : plus de la moitié des images sous 33 par seconde (les à-coups d'un chargement ne comptent donc pas), ou plus de 40 % des
     images en retard de plus de 0,1 s sur la carte.
   Rien n'est enregistré : le réglage du joueur revient à la sortie du labo. S'il touche à ses graphismes pendant le labo, la garde se tait jusqu'à la sortie. */
const GARDE_LABO = { niveau: null, stop: false, dedans: false, n: 0, lents: 0, somme: 0, g: null, baisses: 0 };
{ const cg0 = calculerGraph; calculerGraph = function () { cg0.apply(this, arguments); const n = GARDE_LABO.niveau; if (n && GRAPH_NIVEAUX[n]) Object.assign(GRAPH, GRAPH_NIVEAUX.eleve, GRAPH_NIVEAUX[n]); return GRAPH; }; }
function retardCarte(prefixe) { let n = 0, r = 0; Object.keys(DIAG.L).forEach((k) => { if (k === prefixe || k.indexOf(prefixe + ':') === 0) { n += DIAG.L[k].gpuN; r += DIAG.L[k].gpu100; } }); return [n, r]; }
function cranDessousLabo() { /* le niveau juste en dessous de celui en vigueur ; null s'il n'y a plus rien à retirer */
  const r = reglagesGraph, c = GARDE_LABO.niveau || r.niveau;
  if (c === 'perso') return GRAPH.ombres !== 'non' || GRAPH.contours || GRAPH.resolution > 0.75 ? 'bas' : GRAPH.resolution > 0.6 || GRAPH.decor !== false || GRAPH.meteo !== 'non' ? 'mini' : null;
  const k = GRAPH_ORDRE.indexOf(c); return k < 0 || k >= GRAPH_ORDRE.length - 1 ? null : GRAPH_ORDRE[k + 1]; }
function baisserGardeLabo(pourquoi) { const n = cranDessousLabo(); if (!n) return false; GARDE_LABO.niveau = n; GARDE_LABO.baisses++; GARDE_LABO.pourquoi = pourquoi; appliquerGraphismes();
  try { toast('Ta carte graphique ne suit pas : qualité « ' + GRAPH_NOMS[n] + ' » le temps du laboratoire. Ton réglage revient à la sortie (Options, Graphismes).', 'or'); if (typeof rendreReglagesGraph === 'function') rendreReglagesGraph(); } catch (e) { /* rien */ }
  return true; }
function gardeLabo(dt) {
  const G = GARDE_LABO, auLabo = typeof lieu !== 'undefined' && lieu === 'donjon';
  if (!auLabo) { if (G.dedans) { const avait = G.niveau; G.niveau = null; G.stop = false; G.dedans = false; G.n = 0; G.lents = 0; G.somme = 0; G.g = null; if (avait) { appliquerGraphismes(); try { if (typeof rendreReglagesGraph === 'function') rendreReglagesGraph(); } catch (e) { /* rien */ } } } return; }
  if (!G.dedans) { G.dedans = true; G.n = 0; G.lents = 0; G.somme = 0; G.g = null; /* l'arrivée : la carte suivait-elle sur la ferme ? */
    if (reglagesGraph.niveau !== 'auto') { const F = retardCarte('ferme'); if (F[0] >= 200 && F[1] / F[0] > 0.5) baisserGardeLabo('ferme'); } return; }
  if (G.stop || reglagesGraph.niveau === 'auto' || enAccueil || enPause || document.hidden || !(dt > 0) || dt > 0.25) return; /* (un chargement, une pause, un onglet qui revient : pas une mesure) */
  if (!G.g) G.g = retardCarte('donjon'); G.n++; G.somme += dt; if (dt > 1 / (GRAPH.ips === 30 ? 24 : 33)) G.lents++; if (G.somme < 3) return; /* (à 30 images par seconde voulues : lent sous 24) */
  const part = G.lents / G.n, g1 = retardCarte('donjon'), dn = g1[0] - G.g[0], dr = g1[1] - G.g[1]; G.n = 0; G.lents = 0; G.somme = 0; G.g = g1;
  if (part > 0.5) baisserGardeLabo('images'); else if (dn >= 30 && dr / dn > 0.4) baisserGardeLabo('carte');
}
{ const suivre2 = surveillerFluidite; surveillerFluidite = function (dt) { suivre2(dt); try { gardeLabo(dt); } catch (e) { /* (la garde ne doit jamais gêner le jeu) */ } }; }
/* le joueur reprend la main : son choix s'applique tel quel, et la garde ne touche plus à rien jusqu'à la sortie du labo */
{ const cn0 = choisirNiveauGraph; choisirNiveauGraph = function () { if (GARDE_LABO.dedans) { GARDE_LABO.niveau = null; GARDE_LABO.stop = true; } return cn0.apply(this, arguments); }; }
{ const rg0 = reglerGraph; reglerGraph = function () { if (GARDE_LABO.dedans) { GARDE_LABO.niveau = null; GARDE_LABO.stop = true; } return rg0.apply(this, arguments); }; }
{ const hr0 = htmlReglagesGraph; htmlReglagesGraph = function () { const h = hr0.apply(this, arguments), n = GARDE_LABO.niveau; return n ? h.replace(/Si le jeu rame, descends d.un niveau\./, 'Le temps du laboratoire, le jeu l’a descendue sur ' + GRAPH_NOMS[n] + ' : ta carte graphique ne suivait pas.') : h; }; }
