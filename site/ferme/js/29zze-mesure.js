'use strict';
/* LA MESURE CHEZ LES JOUEURS (01/12/2026, chantier fluidité, étape 6 : « on a pas mis des centaines d'heures pour que des gens lag », Mathieu ; au banc on ne mesure
   que son PC, dont la carte graphique suit toujours). Chaque appareil note, lieu par lieu, combien d'images il dessine : le temps joué, le nombre d'images,
   celles de plus de 33 ms (sous 30 images par seconde) et les à-coups de plus de 100 ms. Avec ça : la carte graphique, le nombre de coeurs, l'écran, le
   niveau de qualité où « Auto » est descendu, et si les lots se sont coupés sur une erreur (avec son message).
   Rien pour le joueur : tout va dans la sauvegarde (S_.mesure, quelques centaines d'octets), part en base avec la ferme (ferme_joueurs.etat) et se lit avec
   outils/fluidite_joueurs.py. Les compteurs repartent de zéro à chaque nouvelle version du jeu, pour ne pas mêler l'avant et l'après d'une mise à jour ;
   au-delà d'une heure dans un lieu ils sont divisés par deux (ce sont les dernières parties qui comptent).
   Les lieux : ferme, arene, ile, casino, donjon, cabane ; en combat, le genre du combat est ajouté (ferme:vague, arene:arene, donjon:donjon...). */
const MESURE = { t0: 0, note: 0, sauve: 0, L: null, ver: '', pret: false, periode: 30000 };
function carteGraphique() { try { const gl = rendu.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').replace(/ \(0x[0-9a-fA-F]+\)/g, '').replace(/ Direct3D11 vs_5_0 ps_5_0/, '').slice(0, 90); } catch (e) { return '?'; } }
function mesurerJoueur() {
  const t = performance.now(), dt = t - (MESURE.t0 || t); MESURE.t0 = t;
  if (typeof S_ === 'undefined' || !S_ || !S_.cases || (typeof MODE_TEST !== 'undefined' && MODE_TEST && !window.__mesureEnTest) || enAccueil || document.hidden || !(dt > 0) || dt > 1000 || enPause) return; /* (un onglet qui revient, une pause, l'accueil : pas une mesure) */
  if (!MESURE.pret) { /* (au premier passage dans une partie : reprendre les compteurs de la sauvegarde s'ils sont de cette version du jeu) */
    MESURE.pret = true; const meta = document.querySelector('meta[name="version-jeu"]'); MESURE.ver = meta ? meta.content : '';
    const m = S_.mesure; MESURE.L = m && m.ver === MESURE.ver && m.L && typeof m.L === 'object' ? m.L : {}; MESURE.note = t; MESURE.sauve = t; }
  const cle = lieu + (typeof combat !== 'undefined' && combat ? ':' + (combat.genre || 'combat') : '');
  let c = MESURE.L[cle]; if (!c) c = MESURE.L[cle] = [0, 0, 0, 0]; /* (secondes, images, images de plus de 33 ms, à-coups de plus de 100 ms) */
  c[0] += dt / 1000; c[1]++; if (dt > 33.4) c[2]++; if (dt > 100) c[3]++;
  if (c[0] > 3600) { c[0] /= 2; c[1] = Math.round(c[1] / 2); c[2] = Math.round(c[2] / 2); c[3] = Math.round(c[3] / 2); }
  if (t - MESURE.note < MESURE.periode) return; MESURE.note = t; /* toutes les 30 s : la fiche de l'appareil dans la sauvegarde */
  const L = {}; Object.keys(MESURE.L).forEach((k) => { const v = MESURE.L[k]; L[k] = [Math.round(v[0]), v[1], v[2], v[3]]; });
  const coupe = (window.__erreursBoucle || []).find((x) => String(x).indexOf('lots') === 0);
  S_.mesure = { v: 1, ver: MESURE.ver, maj: Date.now(), carte: MESURE.carte || (MESURE.carte = carteGraphique()), coeurs: navigator.hardwareConcurrency || 0, mem: navigator.deviceMemory || 0,
    ecran: innerWidth + 'x' + innerHeight + '@' + (+(window.devicePixelRatio || 1).toFixed(2)), doigt: DOIGT ? 1 : 0, qualite: reglagesGraph.niveau + (reglagesGraph.niveau === 'auto' ? ':' + reglagesGraph.auto : ''),
    lots: typeof LOTS !== 'undefined' && LOTS.on ? 1 : 0, teintes: typeof TEINTES_TOUT !== 'undefined' && TEINTES_TOUT ? 1 : 0, coupe: coupe ? String(coupe).slice(0, 160) : '', L };
  if (t - MESURE.sauve > 300000 && !(typeof combat !== 'undefined' && combat)) { MESURE.sauve = t; try { sauver(); } catch (e) { /* rien */ } } /* (au plus toutes les 5 minutes, hors combat : elle part avec la sauvegarde habituelle sinon) */
}
{ const suivre0 = surveillerFluidite; surveillerFluidite = function (dt) { suivre0(dt); try { mesurerJoueur(); } catch (e) { /* (la mesure ne doit jamais gêner le jeu) */ } }; }
