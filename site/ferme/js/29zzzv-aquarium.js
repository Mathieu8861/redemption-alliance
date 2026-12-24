'use strict';
/* LE GRAND AQUARIUM DU CHATEAU (22/12/2026, Mathieu : « faudrait que l'on voit les poissons qu'on met dans l'aquarium, si je met 5 brochets, je vois 5 brochets [...] et que
   l'aquarium soit plutot dans le chateau et beaucoup plus grand »). Un meuble de 5,3 m (blender/decos-v2/decos/aquarium_chateau.py), donne avec le chateau, qu'on deplace comme les
   autres decos (Decorer). Le jeu y ajoute l'eau, les bulles, et UN poisson par poisson mis dedans, au modele de son espece (assets/modeles/jeu/poissons, les memes que sur les icones).
   Etat : S_.peche.aquarium { niv, poissons }, comme avant ; sur le compte de Mathieu, comme l'interieur (dedansIci) et la peche. */
const AQ = { H0: 0.9, H1: 2.52, L: 4.9, P: 1.24, long: { goujon: 0.55, truite: 0.72, chaton: 0.74, brochet: 1.25, carpe: 0.92, perche: 0.8, bar: 0.92, raie: 1.0, lotte: 1.0, 'chaton-dore': 1.1 }, fond: { lotte: 1, raie: 1 } };
const AQ_POISSONS = {}, AQ_CHARGE = {}, AQ_T = { value: 0 }; let aqVie = null;
const estChateau = () => dedansC === SALLES_DEDANS.chateau;

/* ---------- les poissons ---------- */
/* il ondule : la tete tient droit, la queue bat (dans le shader, le meme pour le corps et son contour) ; ph vient de sa place dans le bac */
const aqOnde = (sh, ep) => { sh.uniforms.uAq = AQ_T; sh.vertexShader = 'uniform float uAq;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (ep ? 'transformed += normalize(normal) * ' + ep.toFixed(4) + ';\n' : '') + 'transformed.z += sin(uAq * 5.5 + modelMatrix[3].x * 1.5 + modelMatrix[3].y * 29.0 - position.x * 2.4) * 0.13 * smoothstep(-0.55, 1.05, position.x);'); };
function chargerPoissonAq(id) {
  return (AQ_CHARGE[id] = AQ_CHARGE[id] || chargerGlb('assets/modeles/jeu/poissons/' + id + '.glb?v=' + VERSION_DECOS).then((G) => {
    const L = []; G.traverse((m) => { if (m.isMesh) L.push(m); });
    L.forEach((m) => { m.castShadow = false; m.raycast = () => {}; const c = m.material.color;
      if (!m.material.map) { m.material = new T.MeshBasicMaterial({ color: c.clone().convertLinearToSRGB() }); m.material.onBeforeCompile = (sh) => aqOnde(sh); m.material.customProgramCacheKey = () => 'aq-uni'; return; }
      m.material.map.encoding = T.LinearEncoding; m.material.map.needsUpdate = true;
      m.material = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map: m.material.map, gradientMap: grad, side: T.DoubleSide }), { ombre: { value: new T.Vector3(0.84, 0.86, 0.92) }, dir: RENDU_B.dir, cle: 'aq', lisse: [-0.12, 0.32] });
      const av = m.material.onBeforeCompile; m.material.onBeforeCompile = (sh, r) => { av(sh, r); aqOnde(sh); }; m.material.customProgramCacheKey = () => 'rendu-b-aq';
      if (GRAPH.contours !== false) { const k = new T.Mesh(geoContour(m.geometry), new T.MeshBasicMaterial({ color: '#22303a', side: T.BackSide })); k.material.onBeforeCompile = (sh) => aqOnde(sh, 0.02); k.material.customProgramCacheKey = () => 'aq-contour'; k.raycast = () => {}; m.add(k); } });
    const b = new T.Box3().setFromObject(G), t = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), e = new T.Group(); G.position.sub(c); e.add(G); e.userData = { long: t.x, haut: t.y }; return (AQ_POISSONS[id] = e);
  }).catch((e) => { delete AQ_CHARGE[id]; throw e; }));
}
const aqPeuple = () => etatAquarium().poissons.filter((id) => AQ.long[id]);
const chargerPeuple = () => Promise.all([...new Set(aqPeuple())].map((id) => chargerPoissonAq(id).catch(() => null)));
{ const as0 = assurerDedans; assurerDedans = function (nom) { return Promise.all([as0.apply(this, arguments), aChateau() && dedansIci() ? chargerPeuple() : null]); }; }

/* ---------- l'eau et la vie du bac ---------- */
function viderAquarium(tout) {
  if (aqVie) { if (aqVie.g.parent) aqVie.g.parent.remove(aqVie.g); aqVie.propres.forEach((o) => { if (o.geometry && o.isMesh) o.geometry.dispose(); o.material.dispose(); }); aqVie.tex.forEach((x) => x.dispose()); aqVie = null; }
  if (tout) Object.keys(AQ_POISSONS).forEach((id) => { AQ_POISSONS[id].traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); delete AQ_POISSONS[id]; delete AQ_CHARGE[id]; });
}
{ const vd0 = viderDecosInt; viderDecosInt = function () { if (lieu !== 'dedans') viderAquarium(true); return vd0.apply(this, arguments); }; }
/* sa ligne de nage : devant ou derriere le decor (la racine et la tour sont au milieu), a sa hauteur ; ceux du fond restent pres du sable */
function aqNageur(id, i) {
  const M = AQ_POISSONS[id]; if (!M) return null; const m = M.clone(true), t = AQ.long[id], k = t / M.userData.long, h = M.userData.haut * k, dir = i % 2 ? 1 : -1, fond = AQ.fond[id], r = (n) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  m.scale.setScalar(k); const bas = AQ.H0 + 0.3 + h / 2, haut = AQ.H1 - 0.1 - h / 2, y0 = fond ? bas + r(1) * 0.12 : bas + (haut - bas) * ((i * 0.382 + r(1) * 0.12) % 1), dessus = y0 > 2.12;
  return { m, id, t, dir, ry: dir > 0 ? Math.PI : 0, x: (((i * 0.618 + 0.13 + r(2) * 0.1) % 1) - 0.5) * (AQ.L - t - 0.4), y0, bas, haut: fond ? bas + 0.5 : haut, z0: dessus ? (r(3) - 0.5) * 0.7 : (i % 3 === 2 ? -0.42 : 0.42) + (r(3) - 0.5) * 0.12, v: (fond ? 0.12 : 0.2) + r(4) * 0.18 + (id === 'brochet' ? 0.08 : 0), ph: r(5) * 6.28 };
}
function construireVieAq() {
  const g = new T.Group(), propres = [], tex = [], prop = (o) => { o.raycast = () => {}; propres.push(o); g.add(o); return o; };
  const c1 = texCanvas(256, (x, n) => { const d = x.createLinearGradient(0, 0, 0, n); d.addColorStop(0, 'rgba(112,214,250,0.86)'); d.addColorStop(0.4, 'rgba(48,146,214,0.9)'); d.addColorStop(1, 'rgba(22,82,158,0.94)'); x.fillStyle = d; x.fillRect(0, 0, n, n);
    x.globalCompositeOperation = 'lighter'; [0.14, 0.4, 0.63, 0.86].forEach((a, i) => { const e = x.createLinearGradient(0, 0, 0, n * 0.85); e.addColorStop(0, 'rgba(150,225,255,0.34)'); e.addColorStop(1, 'rgba(150,225,255,0)'); x.fillStyle = e; x.beginPath(); x.moveTo(n * a, 0); x.lineTo(n * (a + 0.07 + (i % 2) * 0.04), 0); x.lineTo(n * (a - 0.02), n * 0.85); x.lineTo(n * (a - 0.12), n * 0.85); x.fill(); }); }); tex.push(c1); /* (des rais de lumiere descendent de la surface) */
  const hy = AQ.H1 - AQ.H0, my = (AQ.H0 + AQ.H1) / 2, eau = new T.MeshBasicMaterial({ map: c1, transparent: true, depthWrite: false });
  /* l'eau sur les quatre cotes, tournee vers l'interieur : on ne voit que celle de derriere, dans n'importe quel sens du meuble */
  [[AQ.L, 0, -AQ.P / 2 + 0.01, 0], [AQ.L, 0, AQ.P / 2 - 0.01, Math.PI], [AQ.P, -AQ.L / 2 + 0.01, 0, Math.PI / 2], [AQ.P, AQ.L / 2 - 0.01, 0, -Math.PI / 2]].forEach(([l, x, z, r]) => { const e = prop(new T.Mesh(new T.PlaneGeometry(l, hy), eau)); e.position.set(x, my, z); e.rotation.y = r; e.renderOrder = 2; });
  const voile = prop(new T.Mesh(new T.BoxGeometry(AQ.L - 0.02, hy, AQ.P - 0.02), new T.MeshBasicMaterial({ color: '#3fb0ea', transparent: true, opacity: 0.1, depthWrite: false }))); voile.position.y = my; voile.renderOrder = 5;
  const c2 = texCanvas(256, (x, n) => { x.fillStyle = 'rgba(168,232,250,0.5)'; x.fillRect(0, 0, n, n); x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = (i * 97) % n, b = (i * 61 + 20) % n, l = 26 + (i * 13) % 34; for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { x.beginPath(); x.moveTo(a + ox, b + oy); x.quadraticCurveTo(a + l / 2 + ox, b - 11 + oy, a + l + ox, b + oy); x.stroke(); } } }); c2.wrapS = c2.wrapT = T.RepeatWrapping; c2.repeat.set(3, 0.8); tex.push(c2);
  const surface = prop(new T.Mesh(new T.PlaneGeometry(AQ.L, AQ.P), new T.MeshBasicMaterial({ map: c2, transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide }))); surface.rotation.x = -Math.PI / 2; surface.position.y = AQ.H1; surface.renderOrder = 6;
  const c3 = texCanvas(32, (x, n) => { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 3; x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 4, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fill(); }); tex.push(c3);
  const bulles = [...Array(12).keys()].map((i) => { const b = prop(new T.Sprite(new T.SpriteMaterial({ map: c3, transparent: true, depthWrite: false }))), k = i % 3; b.renderOrder = 6; b.userData.b = { t: i / 12, x: [-0.55, 1.5, -2.05][k] + (i % 4) * 0.03, z: [0.4, 0.05, 0.3][k], y: [1.25, 1.95, 1.05][k], s: 0.05 + (i % 4) * 0.018, v: 0.26 + (i % 5) * 0.03 }; return b; });
  const nage = aqPeuple().map(aqNageur).filter(Boolean); nage.forEach((n) => g.add(n.m));
  return { g, propres, tex, surface: c2, bulles, nage, cle: aqPeuple().join() };
}
function animerVieAq(dt) {
  const V = aqVie; if (!V) return; AQ_T.value = (AQ_T.value + dt) % 1000; const s = AQ_T.value; V.surface.offset.set(s * 0.012, Math.sin(s * 0.4) * 0.05);
  for (let i = 0; i < V.nage.length; i++) for (let j = 0; j < i; j++) { const a = V.nage[i], b = V.nage[j]; /* (deux poissons qui se croisent dans la meme ligne se poussent, l'un monte, l'autre descend : on les compte tous) */
    if (Math.abs(a.x - b.x) > (a.t + b.t) * 0.55 || Math.abs(a.z0 - b.z0) > 0.34) continue; const d = a.y0 - b.y0, m = (a.t + b.t) * 0.22; if (Math.abs(d) >= m) continue; const p = (d >= 0 ? 1 : -1) * dt * 0.22; a.y0 = borne(a.y0 + p, a.bas, a.haut); b.y0 = borne(b.y0 - p, b.bas, b.haut); }
  V.nage.forEach((n) => { const lim = AQ.L / 2 - 0.12 - n.t * 0.5; n.x += n.dir * n.v * dt * Math.abs(Math.cos(n.ry)); if (n.x > lim) n.dir = -1; else if (n.x < -lim) n.dir = 1; n.x = borne(n.x, -lim - 0.05, lim + 0.05);
    const but = n.dir > 0 ? Math.PI : 0; n.ry += (but - n.ry) * Math.min(1, dt * 2.6); n.m.rotation.y = n.ry; n.m.rotation.z = Math.sin(s * 0.8 + n.ph) * 0.05;
    n.m.position.set(n.x, n.y0 + Math.sin(s * 0.7 + n.ph * 2) * 0.035, n.z0 + Math.sin(s * 0.45 + n.ph) * 0.05); });
  V.bulles.forEach((b) => { const u = b.userData.b; u.t += dt * u.v; if (u.t > 1) u.t -= 1; b.position.set(u.x + Math.sin(u.t * 13 + u.s * 90) * 0.03, u.y + u.t * (AQ.H1 - u.y), u.z); b.scale.setScalar(u.s * (0.6 + 0.6 * u.t)); b.material.opacity = u.t > 0.92 ? (1 - u.t) * 12 : 0.85; });
}
const rangAq = () => posees().findIndex((a) => a[0] === 'aquarium');
function remettreVieAq() { /* l'eau et les poissons suivent le meuble (montrerInt le refait a chaque pose) */
  const i = estChateau() ? rangAq() : -1, M = i >= 0 && intGroupe && intGroupe.children.find((m) => m.userData.intI === i); if (!M) { if (aqVie && aqVie.g.parent) aqVie.g.parent.remove(aqVie.g); return; }
  if (aqVie && aqVie.cle !== aqPeuple().join()) { /* un poisson de plus ou de moins : les autres gardent leur place */ const av = aqVie.nage.map((n) => [n.id, n.x, n.dir, n.ry]); viderAquarium(false); aqVie = construireVieAq(); aqVie.nage.forEach((n) => { const k = av.findIndex((a) => a[0] === n.id); if (k >= 0) { [, n.x, n.dir, n.ry] = av[k]; av.splice(k, 1); } }); }
  if (!aqVie) aqVie = construireVieAq(); M.add(aqVie.g); animerVieAq(0); M.traverse((o) => { if (o.isMesh && /^verre/.test(o.name || '')) { o.material.opacity = 0.07; o.renderOrder = 7; } }); /* (un verre tres clair : les poissons gardent leurs couleurs) */
  const manque = aqPeuple().filter((id) => !AQ_POISSONS[id]); if (manque.length) Promise.all(manque.map(chargerPoissonAq)).then(() => { if (aqVie) { viderAquarium(false); remettreVieAq(); } }).catch(() => {});
}
/* deja un chateau amenage : l'aquarium s'y pose tout seul une fois, a sa place si elle est libre (la table de banquet d'origine avance un peu), sinon au premier endroit qui va */
function poserAquariumSeul() {
  if (!estChateau() || !dedansIci() || S_.aquaPose) return; S_.aquaPose = 1; const L = posees(); if (rangAq() >= 0) return;
  L.forEach((a) => { if ((a[0] === 'table_banquet' || a[0] === 'chaise_bleue') && a[1] > 8.5 && a[1] < 10.7 && a[2] > 1.2 && a[2] < 3.4) a[2] = +(a[2] + 5.95).toFixed(2); });
  const E = [[10.0, 2.4, 0], [-9.2, 3.8, 0]]; for (let x = 10; x >= -10; x -= 1) for (let z = 8; z >= -4; z -= 1) E.push([x, z, 0], [x, z, 2]);
  for (const e of E) { const a = ['aquarium', ...e]; if (!refusInt(a, -1)) { L.push(a); break; } } sauver();
}
{ const mi0 = montrerInt; montrerInt = function () { try { poserAquariumSeul(); } catch (e) { console.warn('aquarium', e); } const r = mi0.apply(this, arguments); try { placeAq(); remettreVieAq(); } catch (e) { console.warn('aquarium', e); } return r; }; }
{ const md0 = majDedans; majDedans = function (dt) { const r = md0.apply(this, arguments); if (aqVie && aqVie.g.parent) animerVieAq(Math.min(dt, 0.1)); return r; }; }

/* ---------- s'en approcher : on s'arrete devant, ou derriere si le devant est pris ---------- */
function devantAq(a) { const t = a[3] * Math.PI / 4, s = Math.sin(t), c = Math.cos(t); for (const k of [1, -1]) for (const l of [0, 1.2, -1.2, 2, -2]) { const x = a[1] + s * 1.27 * k + c * l, z = a[2] + c * 1.27 * k - s * l; if (libreDedans(x, z, 0.24)) return [x, z, a[1] + c * l, a[2] - s * l, ouvrirAquarium]; } return null; }
function placeAq(a) { const C = SALLES_DEDANS.chateau, i = estChateau() ? rangAq() : -1; delete C.places.aquarium; const q = a || (i >= 0 ? posees()[i] : null), p = q && devantAq(q); if (p) C.places.aquarium = p; }
{ const rf0 = refusInt; refusInt = function (a, sauf) { if (!estChateau()) return rf0.apply(this, arguments); const P = dedansC.places, g = P.aquarium; delete P.aquarium;
    if (a[0] !== 'aquarium' && rangAq() !== sauf && g) P.aquarium = g; const r = rf0.apply(this, arguments); if (g) P.aquarium = g; else delete P.aquarium; return r; }; }
{ const cd0 = clicDedans; clicDedans = function (hits) { if (!DECO.on && estChateau() && dedansC.places.aquarium) { const i = rangAq(), h = hits.find((x) => { let o = x.object; while (o) { if (o === paysanMesh) return false; if (o === dedansSalle) return true; o = o.parent; } return false; }); if (h && h.object.userData.intI === i) { allerPlace('aquarium'); return; } } return cd0.apply(this, arguments); }; }

/* ---------- la fenetre : une case par espece ---------- */
ouvrirAquarium = function () {
  const P = etatPeche(), A = etatAquarium(), cap = AQUARIUM.places[A.niv - 1], suiv = AQUARIUM.places[A.niv], prix = AQUARIUM.prix[A.niv], n = A.poissons.length, plein = n >= cap;
  const L = POISSONS.map((p) => ({ p, d: A.poissons.filter((id) => id === p.id).length, t: P.prises[p.id] || 0 })).filter((x) => x.d || x.t || P.vues[x.p.id]);
  ouvrirModale('aquarium', entete('Le grand aquarium') + '<div class="aq-haut"><div class="aq-jauge"><i style="width:' + (100 * n / cap) + '%"></i><b>' + n + ' / ' + cap + ' poissons</b></div>' +
    (suiv ? '<button class="btn kamas" data-peche="agrandir"' + (S_.kamas >= prix ? '' : ' disabled') + '>' + suiv + ' places · ' + fmt(prix) + ' ' + KAMA + '</button>' : '<span class="puce bonne">Au maximum</span>') + '</div>' +
    (L.length ? '<div class="aq-grille">' + L.map(({ p, d, t }) => '<div class="aq-case' + (d ? ' dedans' : '') + '"><div class="aq-img">' + ico('poisson-' + p.id) + (d ? '<b>×' + d + '</b>' : '') + '</div><strong>' + p.nom + '</strong><small>' + (t ? t + ' au tonneau' : 'plus au tonneau') + '</small><div class="aq-act"><button class="btn discret mini" data-peche="sortir:' + p.id + '" aria-label="Retirer : ' + p.nom + '"' + (d ? '' : ' disabled') + '>−</button><button class="btn kamas mini" data-peche="entrer:' + p.id + '" aria-label="Mettre dans l\'aquarium : ' + p.nom + '"' + (t && !plein ? '' : ' disabled') + '>+</button></div></div>').join('') + '</div>' : '<p class="hdv-aide">Aucun poisson pour l\'instant : va pêcher à la cabane, puis reviens les mettre ici.</p>') +
    '<p class="hdv-aide">' + (aChateau() ? 'Chaque poisson mis ici nage dans le bac de ton château.' : 'Le bac arrive avec le château, le niveau 6 de la grange.') + '</p>');
};
