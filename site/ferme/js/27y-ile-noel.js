'use strict';
/* L'ILE DES BOSS DE NOEL, LA SEMAINE DU BOUFTOU ROYAL DE NOEL (17/12/2026, « on ferait pas une map ile du boss de noel aussi ? », puis « fais ca propre et que
   ca coute pas bcp plus de triangles ou je sais pas quoi qui bouffe de la memoire / fps », Mathieu).
   - Le modele : blender/boss-ile-noel.py (copie de boss-ile-desert.py : meme sol, arche-crane et portail, bols de feu et tableau a leur place ; pierre givree,
     neige, rouge et or ; sapins enneiges et un grand sapin decore a etoile, rochers coiffes de neige, bonhomme de neige geant, cadeaux, sucres d'orge, congeres,
     glacons). 128 000 triangles (l'ile de base 210 000, le desert 149 000), 2,9 Mo.
   - Ici : l'habillage (le cercle magique rouge et or, un flocon de givre au milieu, une brume blanche, des lueurs blanches au lieu des ames violettes, une lueur
     doree sur l'etoile du sapin) et une neige legere qui tombe sans arret : UN seul nuage de points, 600 flocons, un seul dessin par image.
   Elle suit le Royal de Noel (noelSemaine, 27x-royal-noel.js) : dans le mode test de Mathieu tant que NOEL_POUR_TOUS est faux. */
FICHIERS_ILE.noel = 'boss-ile-noel.glb';
Object.defineProperty(MONSTRES.royal, 'carteIle', { get: () => (noelSemaine() ? 'noel' : null), configurable: true });
HABILLER_ILE.noel = function (g, reperes) {
  const fx = g.userData.fx, rouge = new T.Color('#ff5a4a'), or = new T.Color('#ffd25a');
  fx.cercles.forEach(({ m, k }) => { m.material.color.copy(k === 2 ? new T.Color('#c8302a') : k ? or : rouge); });
  fx.flammes.forEach((o) => { o.a.material.color.set('#ff9a3c'); o.b.material.color.set('#ffd27a'); }); /* (les petites flammes des cranes : orange, on se rechauffe) */
  if (fx.sceau) g.remove(fx.sceau); fx.sceau = sceauFlocon(); g.add(fx.sceau);
  const V = g.userData.vivant || {};
  if (V.brume && V.brume.material.uniforms && V.brume.material.uniforms.uC) V.brume.material.uniforms.uC.value.set('#eef6ff'); /* (une brume de neige) */
  (V.ames || []).forEach((o) => { o.m.material.map = lueurDe('orange'); o.m.material.color.set('#ffffff'); o.m.material.needsUpdate = true; o.e *= 0.55; }); /* (de petites lueurs blanches au lieu des ames violettes) */
  reperes.filter((x) => /^repere_etoile/.test(x.nom)).forEach((x) => { const m = new T.Mesh(GEO_PLAN, new T.MeshBasicMaterial({ map: lueurDe('orange'), color: '#ffe9a0', transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    m.position.copy(x.p); m.scale.setScalar(2.2); m.renderOrder = 7; m.raycast = () => {}; g.add(m); fx.etoile = m; });
  fx.neige = neigeIle(g);
};
/* le sceau du milieu : un flocon de givre, six branches et leurs ramures, sur un disque bleu nuit */
function sceauFlocon() {
  const g = new T.Group(), c = new T.Group(); g.add(c); c.rotation.x = -Math.PI / 2; g.position.y = 0.035; g.userData.v = 'flocon';
  const plat = (geo, col, op, add, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending })); m.position.z = z || 0; m.raycast = () => {}; c.add(m); return m; };
  const barre = (x1, y1, x2, y2, e, col, z) => { const L = Math.hypot(x2 - x1, y2 - y1), m = plat(new T.PlaneGeometry(L, e), col, 1, false, z || 0.004); m.position.x = (x1 + x2) / 2; m.position.y = (y1 + y2) / 2; m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m; };
  plat(new T.CircleGeometry(1.15, 48), '#13233d', 0.9, false, 0); g.userData.halo = plat(new T.RingGeometry(1.12, 1.22, 48), '#ffd25a', 0.35, true, 0.002);
  const A = '#e8f6ff', F = '#8fcaf0';
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a);
    barre(0, 0, ux * 0.92, uy * 0.92, 0.07, A, 0.005);
    [[0.38, 0.22], [0.62, 0.16]].forEach(([d, L]) => [-1, 1].forEach((s) => { const b = a + s * 0.85; barre(ux * d, uy * d, ux * d + Math.cos(b) * L, uy * d + Math.sin(b) * L, 0.05, A, 0.005); }));
    const pt = plat(new T.CircleGeometry(0.06, 6), F, 1, false, 0.006); pt.position.set(ux * 0.92, uy * 0.92, 0.006); }
  plat(new T.CircleGeometry(0.16, 6), F, 1, false, 0.007); plat(new T.CircleGeometry(0.08, 6), A, 1, false, 0.008);
  return g;
}
/* la neige qui tombe sur l'ile : des flocons qui descendent doucement en ondulant et reviennent en haut ; dans le repere de l'ile */
const NEIGE_ILE = { n: 600, R: 19, haut: 12, vitesse: [0.7, 1.3], taille: 0.16 };
let TEX_FLOCON = null;
function neigeIle(g) {
  if (!TEX_FLOCON) { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); TEX_FLOCON = new T.CanvasTexture(cv); }
  const K = NEIGE_ILE, P = new Float32Array(K.n * 3), D = [];
  for (let i = 0; i < K.n; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * K.R; P[i * 3] = Math.cos(a) * r; P[i * 3 + 1] = Math.random() * K.haut; P[i * 3 + 2] = Math.sin(a) * r;
    D.push({ v: K.vitesse[0] + Math.random() * (K.vitesse[1] - K.vitesse[0]), ph: Math.random() * 6.28, x0: P[i * 3], z0: P[i * 3 + 2] }); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3));
  const m = new T.Points(geo, new T.PointsMaterial({ size: K.taille, map: TEX_FLOCON, transparent: true, depthWrite: false, opacity: 0.9, sizeAttenuation: true }));
  m.frustumCulled = false; m.renderOrder = 6; m.raycast = () => {}; g.add(m); return { m, P, D };
}
{ const animerIleBossNoel = animerIleBoss; animerIleBoss = function (dt) { animerIleBossNoel.apply(this, arguments);
  const fx = ileBoss && ileBoss.visible && ileBoss.userData.fx; if (!fx) return;
  if (fx.etoile) fx.etoile.material.opacity = 0.75 + 0.2 * Math.sin(fx.t * 1.6);
  const N = fx.neige; if (!N) return; const K = NEIGE_ILE, t = fx.t;
  for (let i = 0; i < K.n; i++) { const d = N.D[i]; let y = N.P[i * 3 + 1] - d.v * dt; if (y < 0) y += K.haut;
    N.P[i * 3 + 1] = y; N.P[i * 3] = d.x0 + Math.sin(t * 0.6 + d.ph) * 0.35; N.P[i * 3 + 2] = d.z0 + Math.cos(t * 0.5 + d.ph) * 0.35; }
  N.m.geometry.attributes.position.needsUpdate = true; }; }
