'use strict';
/* LES ANCIENNES DECOS DE LA FERME REFAITES (22/12/2026, Mathieu : « faudrait refaire aussi les anciens objets de deco en plus jolie »). Les modeles : blender/decos-ferme, un fichier
   par deco (assets/modeles/jeu/decos/f-<deco>.glb), charge seulement quand on l'a. Memes places, memes hauteurs, memes regles que ceux de deco.glb : seul le modele change.
   Sur le compte de Mathieu d'abord ; DECOS_FERME.tous = true pour les sortir. ?decos=anciennes les remet, pour comparer. */
const DECOS_FERME = { tous: false, noms: ['rocher', 'gros_rocher', 'champignons', 'fleurs', 'arbre_rond', 'pommier', 'sapin', 'lanterne', 'banc', 'statue_gelee', 'fontaine', 'banniere', 'foin', 'route_pavee', 'cloture', 'cloture_poteau', 'lanterne_sol', 'lanterne_pied', 'lanterne_uv', 'torche'],
  vent: { arbre_rond: [0.035, 2.4], pommier: [0.03, 2.0], sapin: [0.03, 2.0], fleurs: [0.04, 0.6], banniere: [0.02, 1.6] } }; /* (vent : [de combien le haut se balance, sa hauteur]) */
/* LES PLUS DOUCES (23/12/2026, Mathieu : « je suis pas fan des nouvelles deco exterieur, les arbres, champi, fleurs etc, meme les dalles au sol, refais-moi des variantes plus douces,
   moins texture, moins gros ») : deux familles pour ces huit-la, blender/decos-ferme/doux.py. 'a' : rond et lisse ; 'b' : encore plus discret ; '' : celles du 22/12. ?decos=a, b ou
   detail pour comparer ; DOUCEUR[deco] : le choix au cas par cas. Le 23/12 il garde ses decos comme elles sont ('a') mais « les arbres font trop fake, surtout
   le sapin, ca fait plastoc » : les trois arbres passent a 'c', blender/decos-ferme/arbres.py (mats, irreguliers, de vraies branches) */
const DECOS_DOUCES = ['rocher', 'gros_rocher', 'champignons', 'fleurs', 'arbre_rond', 'pommier', 'sapin', 'route_pavee'], DOUCEUR = { arbre_rond: 'c', pommier: 'c', sapin: 'c' }, dfStyle = (/[?&]decos=(a|b|c|detail)\b/.exec(location.search) || [0, 'a'])[1];
const dfVariante = (k) => { const v = DOUCEUR[k] || dfStyle; return DECOS_DOUCES.includes(k) && v !== 'detail' ? k + '_' + v : k; };
const dfNeufs = {}, dfCharge = {}, dfAnciens = {}, DF_T = { value: 0 };
let dfAnciennes = /[?&]decos=anciennes/.test(location.search);
const dfIci = () => !dfAnciennes && (DECOS_FERME.tous || passIci());
const decoNeuve = (k) => dfIci() && !!dfNeufs[k];
function dfBalancer(mat, [a, h], cle) { const av = mat.onBeforeCompile, c0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; mat.onBeforeCompile = (sh, r) => { if (av) av(sh, r); sh.uniforms.uDf = DF_T; const L = sh.vertexShader.lastIndexOf('#include <project_vertex>');
    sh.vertexShader = 'uniform float uDf;\n' + sh.vertexShader.slice(0, L) + 'float dfK = pow(clamp(position.y / ' + h.toFixed(2) + ', 0.0, 1.3), 2.0) * ' + a.toFixed(3) + '; float dfP = uDf * 1.5 + modelMatrix[3].x * 0.7 + modelMatrix[3].z * 0.5;\ntransformed.x += dfK * (sin(dfP) + 0.35 * sin(uDf * 3.7 + position.x * 5.0 + position.z * 4.0)); transformed.z += dfK * 0.6 * cos(dfP * 0.8);\n' + sh.vertexShader.slice(L); };
  mat.customProgramCacheKey = () => c0 + 'df' + cle; return mat; }
function chargerDecoFerme(k) {
  return (dfCharge[k] = dfCharge[k] || chargerGlb('assets/modeles/jeu/decos/f-' + dfVariante(k) + '.glb?v=' + VERSION_DECOS).then((G) => {
    if (k === 'route_pavee') habillerSalle(G, 'sol'); else habillerDeco2(G); /* (la route recoit les ombres, comme l'herbe ; pas de contour) */
    const v = DECOS_FERME.vent[k]; if (v) G.traverse((m) => { if (!m.isMesh) return; if (m.material.side === T.BackSide) { const c = contourMat(0.009); m.material = c.clone(); m.material.userData = {}; m.material.onBeforeCompile = c.onBeforeCompile; m.material.customProgramCacheKey = c.customProgramCacheKey; } dfBalancer(m.material, v, k); });
    const e = new T.Group(), b = new T.Box3().setFromObject(G); e.add(G); e.userData.hauteur = b.max.y; e.userData.solY = 0; return (dfNeufs[k] = e);
  }).catch((e) => { delete dfCharge[k]; throw e; }));
}
/* celles qu'on a : posees, en reserve, les routes et les clotures */
const dfVoulues = () => { const L = new Set(); if (!S_) return L; (S_.cases || []).forEach((c) => { if (c.type === 'deco' && c.deco) L.add(c.deco); if (c.pave) L.add(c.pave); }); Object.keys(S_.decos || {}).forEach((k) => { if (S_.decos[k] > 0) L.add(k); }); 
  if (L.has('cloture') || Object.keys(S_.clotures || {}).length) { L.add('cloture'); L.add('cloture_poteau'); } return new Set([...L].filter((k) => DECOS_FERME.noms.includes(k))); };
function dfPoser() { /* les modeles du jeu pointent vers les neufs (ou reviennent aux anciens, hors du mode test) ; dit si quelque chose a change */
  let n = 0; DECOS_FERME.noms.forEach((k) => { const M = 'deco_' + k; if (!MODELES[M]) return; if (dfIci() && dfNeufs[k]) { if (MODELES[M] !== dfNeufs[k]) { dfAnciens[k] = MODELES[M]; MODELES[M] = dfNeufs[k]; n++; } } else if (dfAnciens[k] && MODELES[M] === dfNeufs[k]) { MODELES[M] = dfAnciens[k]; n++; } }); return n; }
let dfEnCours = null;
function dfAssurer() { if (!dfIci() || !MODELES.deco_rocher) return; const L = [...dfVoulues()].filter((k) => !dfNeufs[k]); if (!L.length || dfEnCours) return; dfEnCours = Promise.all(L.map((k) => chargerDecoFerme(k).catch((e) => console.warn('deco', k, e)))).then(() => { dfEnCours = null; if (dfPoser() && S_ && S_.perso) construireDecos(); }); }
{ const cd0 = construireDecos; construireDecos = function () { dfPoser(); const r = cd0.apply(this, arguments); dfAssurer(); return r; }; }
{ const al0 = animerLanternes; animerLanternes = function (s) { DF_T.value = s % 3600; return al0.apply(this, arguments); }; }
/* leurs icones aussi, sur les memes comptes (assets/icones/decof-<deco>.webp) */
function urlDeco(k) { return 'assets/icones/' + (dfIci() && DECOS_FERME.noms.includes(k) ? 'decof-' + dfVariante(k) + '.webp?v=' + VERSION_DECOS : 'deco-' + k + '.png?v=' + VERSION_MODELES); }
function icoDeco(k) { return '<span class="pic img"><img src="' + urlDeco(k) + '" alt=""></span>'; }
