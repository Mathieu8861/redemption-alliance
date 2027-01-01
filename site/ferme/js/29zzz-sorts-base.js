'use strict';
/* LES SORTS DE BASE DES NIVEAUX 30, 60 ET 90 (15/12/2026, Mathieu par Discord : « on a plusieurs ultis, mais toujours le meme sort de base ; on ferait pas des
   nouveaux sorts ? au moins 1 nouveau deja par classe », puis « go les 3, niveau 30 / 60 / 90 », « 3 sorts par classe ») : trois sorts de plus par classe, un
   au niveau 30, un au 60, un au 90, chacun sur son bouton (b30, b60, b90 ; boutonBase, 22-sorts.js) et sa touche (5, 6, 7 au clic ; 1, 2, 3 au clavier A E R F ;
   la croix de la manette). Ils sortent avec la refonte des persos : sur le compte de Mathieu d'abord, pour tous avec CARTES_CLASSES.tous (cc2Actif,
   29zzy-cartes-classes.js ; la liste de la sortie : SORTIE-REFONTE-PERSOS.md).
   Les choix de Mathieu : Iop (Pression, Provocation, Concentration), Cra (Saut de recul, Oeil de lynx, Fleche explosive), Osamodas (Nuee de Tofus, Echange,
   Cri de l'ours), Roublard (Rafale, Semtex, Pantin piege). Un sort : { nom, niv, recharge, teinte, desc, visee() (rien : il part sur place), lancer(pt, v) (false : refuse, la recharge ne part pas) }.
   Au labo a plusieurs, chaque lancer est annonce (boutonBase) et rejoue chez les autres (rejouer, 29zs-multi-combat.js) ; surAllie : ce qu'il fait au joueur
   qui le voit lancer par un allie (le Cri de l'ours). */
const sortsBaseActifs = () => typeof cc2Actif === 'function' && cc2Actif();
/* un minuteur de combat : f(dt) chaque image tant que le combat dure, jusqu'a ce qu'il rende true */
const minuteurBase = (f) => { const c0 = combat; effets.push((dt) => (combat !== c0 || !combat || combat.fin ? true : f(dt))); };
const monstresActifs = () => (combat ? combat.monstres.filter((o) => o.etat === 'actif') : []);
const plusProcheDe = (x, z, max) => { let b = null, bd = max == null ? Infinity : max; monstresActifs().forEach((o) => { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; b = o; } }); return b; };
/* deplacer un monstre de (dx, dz) en dur secondes, s'il y a du sol ; jamais un boss ni un monstre enracine */
function glisserMonstre(o, X, Z, dur) {
  if (!o || o.ancre || o.d.boss || o.d.demi) return false;
  { const dx = X - o.x, dz = Z - o.z, L = Math.hypot(dx, dz); let k = 1; while (k > 0.15 && !solSort(o.x + dx * k, o.z + dz * k)) k -= 0.15; if (k <= 0.15 || !L) return false; X = o.x + dx * k; Z = o.z + dz * k; } /* (contre un mur : aussi loin que le sol le permet) */
  const x0 = o.x, z0 = o.z; let t = 0; if (typeof deplacerMonstreMulti === 'function') deplacerMonstreMulti(o, X, Z, dur);
  minuteurBase((dt) => { t += dt / dur; if (o.etat !== 'actif') return true; const k = Math.min(1, t), e = 1 - (1 - k) * (1 - k); o.x = x0 + (X - x0) * e; o.z = z0 + (Z - z0) * e; return k >= 1; });
  return true;
}
/* le geste d'arme du perso, sans coup : pour l'oeil */
const gesteBase = (tour, d) => { const u = paysanMesh.userData; u.attaque = { t: 0, d: d || 0.35, classe: classeDe(), base: u.angle, tour: !!tour, surFrappe: () => {} }; };
const tournerBase = (x, z) => { const pp = paysanMesh.position, u = paysanMesh.userData; if (Math.hypot(x - pp.x, z - pp.z) > 0.05) { u.angle = Math.atan2(x - pp.x, z - pp.z); paysanMesh.rotation.y = u.angle; } };

/* ---------- LES EFFETS DES SORTS DE BASE (nuit du 15 au 16/12/2026 : « quand t'as fini les animations, donne tout pour avoir un effet "wow" de fou, prends le temps,
   fais des essais, rends ca bien propre », Mathieu) ----------
   Le premier film montrait des sorts qui marchent mais qui se lisent petits au zoom du jeu. Ce qui est ajoute ici, pour l'oeil seulement :
   - un vrai geste du perso refait pour chaque sort (gesteSB : un geste de son squelette, rugir, garde, esquive, invocation, lancer...) ;
   - des briques communes : onde en cone, mur d'onde qui s'ecarte, trainee en ruban, lien d'energie, sceau au sol, voile de couleur sur l'ecran, explosion
     propre (sans grosse fumee qui cache le perso), etiquette de degats ;
   - tout est cree une fois par lancer, mis a jour sans rien recreer a chaque image, et jete a la fin (ou a la fin du combat).
   Rien ne change au jeu : memes degats, aux memes instants, memes zones, memes durees ; les effets restent dans la zone de leur sort. Le geste ne bloque
   l'attaque automatique que la ou l'ancien geste la bloquait deja (memes durees). Dans le rejeu d'un allie (labo a plusieurs), pas de voile ni de zoom sur
   l'ecran de celui qui regarde, et le perso de l'allie garde son ancien geste. */
const moiSB = () => !(typeof REJEU !== 'undefined' && REJEU.actif);
/* un effet lie au combat : f(dt) chaque image jusqu'a ce qu'il rende vrai, ou que le combat finisse ; fin() a la fin, dans les deux cas */
function vieFxSB(f, fin) { const c0 = combat; effets.push((dt) => { const r = combat !== c0 || !combat || combat.fin || f(dt); if (r && fin) fin(); return !!r; }); }
/* un effet un peu plus tard (au temps du jeu : la pause l'arrete aussi) */
function plusTardSB(d, f) { let t = 0; effets.push((dt) => { t += dt; if (t < d) return false; f(); return true; }); }

/* ---- le geste du perso refait : un geste de son squelette, joue une fois, puis il reprend ce qu'il faisait ---- */
const SQ_SB = [() => window.IOP2, () => window.CRA2, () => window.OSA2, () => window.RATON2, () => window.ENU2], GESTES_SB = new Set();
function squeletteSB() { if (!moiSB()) return null; for (const f of SQ_SB) { const G = f(); if (G && G.parent && G.visible && G.userData && G.userData.anim) return G; } return null; }
function osSB(nom) { const G = squeletteSB(); if (!G) return null; const c = G.userData.osSB || (G.userData.osSB = {}); if (!(nom in c)) c[nom] = G.getObjectByName('mixamorig' + nom) || G.getObjectByName('mixamorig:' + nom) || null; return c[nom]; }
function pointSB(nom, dy, v) { const q = v || new T.Vector3(), o = osSB(nom); if (o) return o.getWorldPosition(q); const p = paysanMesh.position; return q.set(p.x, p.y + (dy == null ? 1 : dy), p.z); }
/* noms : le geste (le premier qui existe) ; duree : son temps a l'ecran ; o.bloque : le temps ou l'attaque automatique attend (0 : jamais, comme avant pour le Cra
   et le Roublard ; sinon la duree de l'ancien geste) ; o.debut : ou commencer dans le geste (0 a 1) ; sans squelette, l'ancien geste (gesteBase) */
function gesteSB(noms, duree, o) {
  o = o || {}; const u = paysanMesh.userData, G = squeletteSB(), an = G && G.userData.anim, nom = an && [].concat(noms).find((n) => an.A[n]);
  if (!nom) { if (o.bloque !== 0) gesteBase(o.tour, o.bloque || o.d); return null; }
  const avant = GESTES_SB.has(an.cour) ? G.userData.avantSB : an.cour; G.userData.avantSB = avant;
  const a = jouerAnim(an, nom, o.fondu == null ? 0.07 : o.fondu); if (!a) return null; const D = a.getClip().duration * (1 - (o.debut || 0));
  a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = D / Math.max(0.1, duree); if (o.debut) a.time = a.getClip().duration * o.debut; GESTES_SB.add(nom);
  if (o.bloque) u.attaque = { t: 0, d: o.bloque, classe: 'sortbase', base: u.angle, tour: false, frappe: true, annonce: true, surFrappe: () => {} }; /* (classe a part : les essais des persos ne rejouent pas un coup d'arme par-dessus ; annonce : pas de coup envoye aux autres joueurs) */
  let t = 0; const fin = duree * (o.garde || 0.9);
  effets.push((dt) => { t += dt; if (an.cour !== nom) return true; if (t < fin) return false; if (avant && an.A[avant]) jouerAnim(an, avant, 0.22); return true; });
  return a;
}

/* ---- les briques ---- */
/* une onde de choc en cone (a : sa direction, ouv : sa demi-ouverture) : un front net, et un voile derriere lui (plein) */
const FS_CONE_SB = `uniform vec3 uCol; uniform float uR, uL, uA, uOuv, uPlein; varying vec2 vP;
void main() { float r = length(vP); if (r > 1.0) discard; float an = abs(atan(vP.x, vP.y)); float cote = smoothstep(uOuv, uOuv * 0.8, an);
  float d = (r - uR) / uL; float front = exp(-d * d); float dedans = uPlein * smoothstep(uR + 0.02, uR * 0.25, r) * smoothstep(0.05, 0.3, r);
  gl_FragColor = vec4(uCol, (front + dedans) * cote * uA * smoothstep(1.0, 0.94, r)); }`;
function ondeConeSB(x, y, z, R, a, ouv, couleur, duree, o, plein, normal) {
  const U = { uCol: { value: new T.Color(couleur) }, uR: { value: 0.05 }, uL: { value: 0.1 }, uA: { value: o }, uOuv: { value: ouv }, uPlein: { value: plein || 0 } };
  const m = new T.Mesh(GEO_ONDE_P, new T.ShaderMaterial({ uniforms: U, vertexShader: VS_ONDE, fragmentShader: FS_CONE_SB, transparent: true, depthWrite: false, blending: normal ? T.NormalBlending : T.AdditiveBlending }));
  m.position.set(x, y + 0.08, z); m.rotation.y = a; m.scale.setScalar(R); m.renderOrder = 4;
  fxVie(m, duree, (k) => { const e = 1 - Math.pow(1 - k, 3); U.uR.value = 0.06 + 0.9 * e; U.uL.value = 0.05 + 0.06 * (1 - e); U.uA.value = o * (1 - k * k); });
}
/* un mur d'onde : un anneau debout qui s'ecarte (ouv : seulement dans un cone), plus fort en bas, strie, en couleur pleine (en lumiere, il disparaissait sur le sable) */
const GEO_MUR_SB = (() => { const g = new T.CylinderGeometry(1, 1, 1, 56, 1, true); g.translate(0, 0.5, 0); partager(g); return g; })();
const FS_MUR_SB = `uniform vec3 uC1, uC2; uniform float uA, uT, uOuv; varying vec2 vUv;
void main() { float th = vUv.x * 6.2832; float an = abs(mod(th + 3.1416, 6.2832) - 3.1416); float cote = uOuv > 3.1 ? 1.0 : smoothstep(uOuv, uOuv * 0.75, an);
  float h = vUv.y; float a = pow(1.0 - h, 0.8) * smoothstep(0.0, 0.05, h) * (0.7 + 0.3 * sin(h * 24.0 - uT * 30.0 + th * 5.0));
  gl_FragColor = vec4(mix(uC1, uC2, h), a * cote * uA); }`;
function murOndeSB(x, y, z, r0, r1, h0, h1, c1, c2, duree, o, ang, ouv) {
  const U = { uC1: { value: new T.Color(c1) }, uC2: { value: new T.Color(c2) }, uA: { value: o }, uT: { value: 0 }, uOuv: { value: ouv || 9 } };
  const m = new T.Mesh(GEO_MUR_SB, new T.ShaderMaterial({ uniforms: U, vertexShader: VS_RUBAN, fragmentShader: FS_MUR_SB, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.position.set(x, y + 0.03, z); m.rotation.y = ang || 0; m.renderOrder = 5;
  fxVie(m, duree, (k) => { const e = 1 - Math.pow(1 - k, 2.5), r = r0 + (r1 - r0) * e; m.scale.set(r, Math.max(0.01, h0 + (h1 - h0) * e), r); U.uT.value = k * duree; U.uA.value = o * Math.min(1, k / 0.1) * (1 - k); });
  return m;
}
/* une colonne de lumiere : un tube ouvert, plein en bas et qui s'efface vers le haut, des stries qui montent ; elle s'amincit en s'eteignant */
const GEO_COLONNE_SB = (() => { const g = new T.CylinderGeometry(1, 1, 1, 28, 1, true); g.translate(0, 0.5, 0); partager(g); return g; })();
const FS_COLONNE_SB = `uniform vec3 uC1, uC2; uniform float uA, uT; varying vec2 vUv; void main() { float h = vUv.y; float bas = smoothstep(0.0, 0.06, h) * pow(1.0 - h, 1.1);
  float stries = 0.62 + 0.38 * sin(vUv.x * 37.7 + h * 6.0 - uT * 9.0) * sin(h * 26.0 - uT * 20.0); gl_FragColor = vec4(mix(uC2, uC1, clamp(h * 0.7 + 0.3 * stries, 0.0, 1.0)), bas * (0.55 + 0.45 * stries) * uA); }`;
function colonneSB(x, y, z, r, h, c1, c2, duree, o) {
  const U = { uC1: { value: new T.Color(c1) }, uC2: { value: new T.Color(c2) }, uA: { value: 0 }, uT: { value: 0 } }, m = new T.Mesh(GEO_COLONNE_SB, new T.ShaderMaterial({ uniforms: U, vertexShader: VS_RUBAN, fragmentShader: FS_COLONNE_SB, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.position.set(x, y + 0.02, z); m.renderOrder = 6;
  fxVie(m, duree, (k) => { const s = Math.max(0.01, r * (k < 0.08 ? 0.6 + 0.4 * k / 0.08 : 1 - 0.85 * Math.pow((k - 0.08) / 0.92, 1.5))); m.scale.set(s, h * Math.min(1, k / 0.06 + 0.3), s); U.uT.value = k * duree; U.uA.value = o * (k < 0.06 ? k / 0.06 : 1 - Math.pow(k, 2)); });
  return m;
}
/* un anneau au sol qui s'ouvre (r0 < r1) ou se referme (r0 > r1) ; une geometrie par epaisseur, faite une fois et gardee (15/12/2026, « qu'on saccage pas les fps / la memoire inutilement », Mathieu : avant, une par anneau) */
const ANNEAUX_SB = new Map(), geoAnneauSB = (ep) => { const k = Math.round(ep * 1000); let g = ANNEAUX_SB.get(k); if (!g) { g = new T.RingGeometry(1 - ep, 1, 56); partager(g); ANNEAUX_SB.set(k, g); } return g; };
function anneauSolSB(x, y, z, r0, r1, couleur, duree, o, ep) {
  const m = new T.Mesh(ep ? geoAnneauSB(ep) : GEO_ANNEAU_S, fxMat(couleur, o)); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.07, z); m.renderOrder = 4;
  fxVie(m, duree, (k) => { const e = 1 - Math.pow(1 - k, 3); m.scale.setScalar(Math.max(0.01, r0 + (r1 - r0) * e)); m.material.opacity = o * Math.min(1, k / 0.08) * (1 - k * k); });
  return m;
}
/* un sceau au sol : deux cercles et des traits qui tournent ; rend le groupe, g.userData.op(f) regle son opacite */
const GEO_SCEAU1_SB = new T.RingGeometry(0.9, 1, 64), GEO_SCEAU2_SB = new T.RingGeometry(0.6, 0.66, 48), GEO_AURA_SB = new T.RingGeometry(0.75, 0.95, 40); partager(GEO_SCEAU1_SB, GEO_SCEAU2_SB, GEO_AURA_SB); /* (faits une fois) */
function sceauSB(R, c1, c2, n) {
  const g = new T.Group(), M = [], roue = new T.Group(), plat = (geo, c, o, par) => { const m = new T.Mesh(geo, fxMat(c, o)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; (par || g).add(m); M.push([m.material, o]); return m; };
  plat(GEO_SCEAU1_SB, c1, 0.9); plat(GEO_SCEAU2_SB, c2, 0.75); plat(GEO_DISQUE, c1, 0.12); g.add(roue);
  for (let i = 0; i < (n || 8); i++) { const b = new T.Mesh(GEO_TRAIT_SOL, fxMat(i % 2 ? c2 : c1, 0.95)), a = i / (n || 8) * Math.PI * 2; b.scale.set(0.06, 1, 0.2); b.position.set(Math.sin(a) * 0.78, 0.005, Math.cos(a) * 0.78); b.rotation.y = a; b.renderOrder = 3; roue.add(b); M.push([b.material, 0.95]); }
  g.scale.setScalar(R); g.userData.roue = roue; g.userData.op = (f) => M.forEach(([m, o]) => { m.opacity = o * f; }); g.userData.op(0); g.traverse((q) => { q.raycast = () => {}; }); scene.add(g); return g;
}
/* une bande de N points tournee vers la camera (une trainee, un lien) : sa geometrie est creee une fois, ses points deplaces a chaque image */
function bandeSB(N, fs, U, additif) {
  const pos = new Float32Array(N * 6), uv = new Float32Array(N * 4), idx = [];
  for (let i = 0; i < N; i++) { const s = i / (N - 1); uv[i * 4] = s; uv[i * 4 + 2] = s; uv[i * 4 + 3] = 1; if (i < N - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const geo = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3); aP.setUsage(T.DynamicDrawUsage); geo.setAttribute('position', aP); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, vertexShader: VS_RUBAN, fragmentShader: fs, transparent: true, depthWrite: false, side: T.DoubleSide, blending: additif ? T.AdditiveBlending : T.NormalBlending }));
  m.frustumCulled = false; m.renderOrder = 7; m.raycast = () => {}; scene.add(m);
  const vue = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3();
  m.userData.poser = (P, w0, w1) => { camera.getWorldDirection(vue);
    for (let i = 0; i < N; i++) { const k = i / (N - 1), w = (w0 + (w1 - w0) * k) / 2, p = P[i]; d.copy(P[Math.max(0, i - 1)]).sub(P[Math.min(N - 1, i + 1)]); s.crossVectors(d, vue); const L = s.length();
      if (L > 1e-5) s.multiplyScalar(w / L); else s.set(0, w, 0); pos[i * 6] = p.x + s.x; pos[i * 6 + 1] = p.y + s.y; pos[i * 6 + 2] = p.z + s.z; pos[i * 6 + 3] = p.x - s.x; pos[i * 6 + 4] = p.y - s.y; pos[i * 6 + 5] = p.z - s.z; }
    aP.needsUpdate = true; };
  return m;
}
/* une trainee : un ruban qui suit un point (maj(p, a) a chaque image), effile vers la queue */
const FS_TRAIN_SB = `uniform vec3 uC1, uC2; uniform float uA; varying vec2 vUv; void main() { float t = 1.0 - vUv.x; float b = 1.0 - abs(vUv.y * 2.0 - 1.0);
  gl_FragColor = vec4(mix(uC2, uC1, smoothstep(0.35, 1.0, b) * t), pow(t, 1.3) * smoothstep(0.0, 0.5, b) * uA); }`;
function rubanSB(c1, c2, larg, n, additif) {
  const N = n || 16, U = { uC1: { value: new T.Color(c1) }, uC2: { value: new T.Color(c2) }, uA: { value: 0 } }, m = bandeSB(N, FS_TRAIN_SB, U, additif), P = Array.from({ length: N }, () => new T.Vector3()); let plein = false;
  return { m, maj(p, a) { if (!plein) { P.forEach((q) => q.copy(p)); plein = true; } else { for (let i = N - 1; i > 0; i--) P[i].copy(P[i - 1]); P[0].copy(p); } m.userData.poser(P, larg, larg * 0.1); U.uA.value = a; }, fin() { jeter(m); } };
}
/* un lien d'energie de a vers b : il ondule, un flux court de b vers a (ce que a attire) */
const FS_LIEN_SB = `uniform vec3 uC1, uC2; uniform float uA, uT; varying vec2 vUv; void main() { float b = 1.0 - abs(vUv.y * 2.0 - 1.0); float coeur = smoothstep(0.5, 1.0, b);
  float flux = 0.5 + 0.5 * sin(vUv.x * 20.0 + uT * 26.0); float bouts = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
  gl_FragColor = vec4(mix(uC2, uC1, coeur), (coeur * 0.85 + smoothstep(0.0, 0.7, b) * 0.55 * flux) * bouts * uA); }`;
function lienSB(c1, c2, larg, n) {
  const N = n || 18, U = { uC1: { value: new T.Color(c1) }, uC2: { value: new T.Color(c2) }, uA: { value: 0 }, uT: { value: 0 } }, m = bandeSB(N, FS_LIEN_SB, U, false), P = Array.from({ length: N }, () => new T.Vector3());
  return { m, maj(a, b, arc, amp, t, alpha) { const px = -(b.z - a.z), pz = b.x - a.x, L = Math.hypot(px, pz) || 1;
      for (let i = 0; i < N; i++) { const s = i / (N - 1), w = Math.sin(s * Math.PI), o = Math.sin(s * Math.PI * 3 + t * 17) * amp * w; P[i].lerpVectors(a, b, s); P[i].x += px / L * o; P[i].z += pz / L * o; P[i].y += w * arc; }
      m.userData.poser(P, larg, larg); U.uT.value = t; U.uA.value = alpha; }, fin() { jeter(m); } };
}
/* le voile de couleur : l'ecran rougeoie (ou dore) sur ses bords un instant ; seulement pour celui qui lance */
let VOILE_SB = null;
function voileSB(couleur, force, duree) {
  if (!moiSB() || (typeof animationsReduites === 'function' && animationsReduites())) return;
  if (!VOILE_SB) { VOILE_SB = document.createElement('div'); Object.assign(VOILE_SB.style, { position: 'fixed', inset: '0', zIndex: '1', pointerEvents: 'none', opacity: '0' }); const cv = rendu.domElement; cv.parentNode.insertBefore(VOILE_SB, cv.nextSibling); }
  const V = VOILE_SB; V.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 38%, ' + couleur + ' 118%)'; V.t = 0; V.d = duree; V.f = force; if (V.actif) return; V.actif = true;
  effets.push((dt) => { V.t += dt; const k = Math.min(1, V.t / V.d); V.style.opacity = String(V.f * (k < 0.1 ? k / 0.1 : Math.pow(1 - (k - 0.1) / 0.9, 1.6))); if (k >= 1) { V.style.opacity = '0'; V.actif = false; return true; } });
}
const zoomSB = (z, d) => { if (moiSB() && typeof zoomPunch === 'function') zoomPunch(z, d); };
const eclatEcranSB = () => {}; /* (15/12/2026, « les gros triangles qui partent en cercle qui prennent la moitié de l'écran ça j'en veux plus », Mathieu : plus sur aucun sort de base) */
/* une etiquette qui claque au-dessus d'un coup (« x3 ») : grosse, doree, elle tombe en tampon puis monte un peu et s'efface */
function etiquetteSB(txt, pos, o) {
  o = o || {}; const zone = combat && $('combat-zone'); if (!zone) return; const e = document.createElement('div'); e.className = 'degat gros'; e.textContent = txt; e.dataset.sb = '1';
  Object.assign(e.style, { color: o.c || '#ffd23a', fontSize: (o.taille || 2.4) + 'rem', zIndex: '4', textShadow: '0 0 10px ' + (o.l1 || 'rgba(255,190,60,.95)') + ', 0 0 26px ' + (o.l2 || 'rgba(255,110,20,.7)') }); zone.appendChild(e);
  const p = pos.clone(), q = new T.Vector3(), vie = o.vie || 1; let t = 0;
  effets.push((dt) => { t += dt; if (o.suivre) { const s2 = o.suivre(); if (s2) p.copy(s2); } q.copy(p); q.y += 0.35 * t; versEcran(q, e); const pop = t < 0.08 ? 2.3 - 1.45 * (t / 0.08) : t < 0.18 ? 0.85 + 0.15 * ((t - 0.08) / 0.1) : 1;
    e.style.transform = 'translate(-50%, -100%) rotate(' + (o.rot == null ? -7 : o.rot) + 'deg) scale(' + pop.toFixed(3) + ')'; e.style.opacity = String(Math.max(0, 1 - Math.max(0, t - (vie - 0.3)) / 0.3));
    if (t >= vie || !e.isConnected) { e.remove(); return true; } });
}
/* une explosion propre (Fleche explosive, Semtex, Pantin) : l'eclair, la boule de feu, une colonne qui monte au-dessus des monstres (o.colonne), les etincelles et les
   eclats, deux ondes et un anneau net jusqu'au bord de la zone (R), la poussiere qui roule dans la zone, un sol fendu et brule ; peu de fumee, et elle part vite */
function explosionSB(x0, y, z0, R, o) { /* (o.devant : la boule de feu avancee vers la camera de tant, pour qu'un monstre ne la cache pas ; les effets au sol restent au centre de la zone) */
  o = o || {}; const f = o.f || 1, cy = y + 0.55 * f + (o.haut || 0), vc = new T.Vector3(camera.position.x - x0, 0, camera.position.z - z0).normalize(), x = x0 + vc.x * (o.devant || 0), z = z0 + vc.z * (o.devant || 0);
  emettre(FX_LUM, 1, { x, y: cy, z, vie: [0.06, 0.07], taille: [1.4 * f, 2.1 * f], c: ['#fff0c0', '#ff9a2e'], a: 0.6, entree: 0.005 }); /* (un eclair court : en grand et en blanc, le sable clair virait au blanc) */
  emettre(FX_VIF, Math.round(12 * f), { x, y: cy, z, r: 0.15 * f, dv: 1.6 * f, haut: true, vie: [0.16, 0.26], taille: [0.85 * f, 0.5 * f], c: ['#fff1a0', '#ffc23a', '#ff7a1e'], a: 1, frein: 4, vrot: 2 }); /* (le coeur jaune qui gonfle) */
  emettre(FX_VIF, Math.round(30 * f), { x, y: cy, z, r: 0.3 * f, dv: 3.6 * f, haut: true, vie: [0.34, 0.62], taille: [0.85 * f, 0.22 * f], c: ['#ffd23a', '#ff8a1e', '#e0401a', '#8a1e0a', '#2e1208'], a: 1, frein: 3.4, grav: -1.6, vrot: 2 });
  emettre(FX_LUM, Math.round(6 * f), { x, y: cy, z, r: 0.35 * f, dv: 2.4 * f, haut: true, vie: [0.22, 0.38], taille: [1.3 * f, 0.6 * f], c: ['#ffb84a', '#ff5a1e'], a: 0.4, frein: 3, grav: -1 });
  if (o.colonne) { emettre(FX_VIF, Math.round(24 * f), { x, y: y + 0.4, z, r: 0.35 * f, v: [0, 7 * f, 0], dv: 1.5, vie: [0.35, 0.62], taille: [0.8 * f, 0.15], c: ['#fff4b8', '#ffb02e', '#e8541e', '#5a1a08'], a: 1, frein: 2.2, vrot: 2 });
    emettre(FX_LUM, 6, { x, y: y + 1.5 * f, z, r: 0.3, v: [0, 5 * f, 0], dv: 0.8, vie: [0.25, 0.4], taille: [1.6 * f, 0.4], c: ['#ffe9a8', '#ff7a1e'], a: 0.55, frein: 2 }); }
  emettre(FX_VIF, Math.round(26 * f), { x, y: y + 0.4, z, r: 0.25, dv: 8 * f, haut: true, vie: [0.35, 0.8], taille: [0.09, 0.02], c: ['#ffffff', '#ffe08a', '#ff8a2e'], grav: 11, frein: 1.4, etire: 0.04, sol: y + 0.03, rebond: 0.3 });
  if (typeof eclatsRoche === 'function') eclatsRoche(x0, y, z0, Math.round(6 * f), 0.85 * f, o.bois && typeof MATS_BOIS !== 'undefined' ? MATS_BOIS : undefined);
  onde(x0, y, z0, R * 0.75, '#fff3c4', 0.22, 0.9); onde(x0, y, z0, R + 0.15, o.teinte || '#ff5a1e', 0.42, 0.85, true); anneauSolSB(x0, y, z0, 0.4, R, '#ff7a1e', 0.36, 0.95, 0.08); tacheSol(x0, y, z0, R * 0.9, '#ff5a1e', 0.3, 0.45, '#ffb02e'); /* (la zone touchee s'allume un instant au sol) */
  { const c = new T.Vector3(x, cy, z); anneauSouffle(c, camera.position.clone().sub(c).normalize(), 0.3, R * 0.8, 0.26, '#ffc24a', 0.75); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + fxAlea() * 0.3; emettre(FX_FUM, 1, { x: x0 + Math.cos(a) * R * 0.5, y: y + 0.15, z: z0 + Math.sin(a) * R * 0.5, v: [Math.cos(a) * R * 1.4, 0.5, Math.sin(a) * R * 1.4], dv: 0.3, vie: [0.5, 0.8], taille: [0.45, 1.2], c: ['#e6d6b2', '#c9b490'], a: 0.5, frein: 3.4, vrot: 1, entree: 0.1 }); }
  emettre(FX_FUM, Math.round(5 * f), { x, y: y + 0.9 * f, z, r: 0.35 * f, v: [0, 2.3 * f, 0], dv: 0.5, vie: [0.55, 0.9], taille: [0.6 * f, 1.6 * f], c: ['#5a4a42', '#8a807a'], a: 0.36, frein: 1.6, vrot: 0.8, entree: 0.1 });
  solFendu(x0, y, z0, R * 0.85, true); brulure(x0, y, z0, R * 0.6); flashLumiere(x, y + 1, z, '#ffa24a', 3.5 + f, 6 + 3 * f, 0.4);
  secousse(0.12 + 0.12 * f, 0.25 + 0.12 * f); arretImage(0.035 + 0.025 * f); zoomSB(1.03 + 0.03 * f, 240); if (o.son) son('boum', f > 1.3 ? 'gros' : undefined);
}
/* des plumes qui volent et retombent en se balancant (les Tofus) */
const MATS_PLUME_SB = ['#fff8e6', '#f6d64a', '#ffffff', '#f0b830'].map((c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); partager(...MATS_PLUME_SB);
function plumesSB(x, y, z, n, force) {
  for (let i = 0; i < n; i++) { const m = sansClic(new T.Mesh(GEO_FEUILLE, MATS_PLUME_SB[i % 4])), a = fxAlea() * Math.PI * 2, v = (1 + fxAlea() * 1.6) * (force || 1), s = 1.4 + fxAlea() * 0.9; m.scale.set(s * 0.8, s * 1.6, s); m.position.set(x, y, z); scene.add(m);
    let vx = Math.cos(a) * v, vz = Math.sin(a) * v, vy = 1.4 + fxAlea() * 1.8, t = 0; const w = fxEntre(7, 12), ph = fxAlea() * 6;
    effets.push((dt) => { t += dt; vy = Math.max(-0.55, vy - 6 * dt); vx *= 1 - Math.min(1, 3 * dt); vz *= 1 - Math.min(1, 3 * dt); m.position.x += (vx + Math.sin(t * w + ph) * 0.4) * dt; m.position.z += vz * dt; m.position.y = Math.max(y - 0.9, m.position.y + vy * dt);
      m.rotation.set(Math.sin(t * w + ph) * 0.9, t * 3 + ph, Math.cos(t * w * 0.8) * 0.7); if (t > 0.8) m.scale.setScalar(s * Math.max(0.001, 1 - (t - 0.8) / 0.3)); if (t > 1.1) { jeter(m); return true; } }); }
}
/* l'embleme qui apparait (l'oeil du lynx, l'ours) : un sprite face a la camera, a sa texture dessinee une fois */
let TEX_OEIL_SB = null, TEX_OURS_SB = null;
function texOeilSB() { return TEX_OEIL_SB || (TEX_OEIL_SB = texCanvas(256, (g, n) => { g.translate(n / 2, n / 2);
  const amande = (w, h) => { g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w * 0.45, -h, w * 0.45, -h, w, 0); g.bezierCurveTo(w * 0.45, h, -w * 0.45, h, -w, 0); g.closePath(); };
  g.shadowColor = 'rgba(170,255,80,1)'; g.shadowBlur = 24; amande(114, 74); g.fillStyle = 'rgba(14,38,12,0.95)'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#d8ff7a'; g.stroke(); g.shadowBlur = 0; amande(121, 79); g.lineWidth = 4; g.strokeStyle = '#1e4a12'; g.stroke(); /* (un fil sombre autour : lisible sur le sable clair) */
  g.save(); amande(104, 64); g.clip(); const ir = g.createRadialGradient(0, 0, 4, 0, 0, 54); ir.addColorStop(0, '#fbffc2'); ir.addColorStop(0.45, '#c8f04a'); ir.addColorStop(1, '#3f9a1e'); g.fillStyle = ir; g.beginPath(); g.arc(0, 0, 52, 0, 6.283); g.fill();
  g.strokeStyle = 'rgba(30,80,8,0.45)'; g.lineWidth = 2; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); g.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); g.stroke(); }
  g.fillStyle = '#061005'; g.beginPath(); g.ellipse(0, 0, 8, 42, 0, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(17, -20, 7, 0, 6.283); g.fill(); g.restore(); })); }
function texOursSB() { /* la tete de l'ours qui rugit : sombre, cerclee d'ambre, les yeux et la gueule qui brulent (un esprit, pas un nounours : public adulte) */
  return TEX_OURS_SB || (TEX_OURS_SB = texCanvas(256, (g, n) => { g.translate(n / 2, n / 2 + 6); g.scale(0.9, 0.9);
  const tete = () => { const P = [[0, -94], [22, -92], [38, -86], [52, -110], [74, -112], [88, -96], [84, -74], [96, -52], [110, -34], [98, -26], [114, -8], [100, -2], [112, 20], [96, 22], [102, 44], [84, 46], [76, 72], [54, 94], [28, 106], [0, 112]];
    g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = P.length - 2; i > 0; i--) g.lineTo(-P[i][0], P[i][1]); g.closePath(); };
  const fond = g.createRadialGradient(0, -30, 10, 0, -10, 130); fond.addColorStop(0, '#7a3c18'); fond.addColorStop(0.6, '#4a1e0a'); fond.addColorStop(1, '#2a0e04');
  g.shadowColor = 'rgba(255,150,40,1)'; g.shadowBlur = 26; g.fillStyle = fond; tete(); g.fill(); g.shadowBlur = 0;
  g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#ffae3a'; tete(); g.stroke();
  g.fillStyle = '#2a0e04'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 50, -98); g.lineTo(s * 70, -104); g.lineTo(s * 78, -90); g.lineTo(s * 64, -82); g.closePath(); g.fill(); });
  const mus = g.createLinearGradient(0, -20, 0, 40); mus.addColorStop(0, '#a0582a'); mus.addColorStop(1, '#6a3016'); g.fillStyle = mus; g.beginPath(); g.moveTo(-40, -8); g.quadraticCurveTo(0, -24, 40, -8); g.lineTo(50, 26); g.lineTo(-50, 26); g.closePath(); g.fill();
  const bouche = g.createRadialGradient(0, 56, 4, 0, 56, 52); bouche.addColorStop(0, '#fff0a0'); bouche.addColorStop(0.35, '#ffb02e'); bouche.addColorStop(0.75, '#d8400e'); bouche.addColorStop(1, '#5a1206');
  g.shadowColor = 'rgba(255,120,20,1)'; g.shadowBlur = 18; g.fillStyle = bouche; g.beginPath(); g.moveTo(-48, 22); g.lineTo(48, 22); g.lineTo(38, 80); g.quadraticCurveTo(0, 100, -38, 80); g.closePath(); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#fff6e0'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 24, 22); g.lineTo(s * 40, 22); g.lineTo(s * 33, 56); g.closePath(); g.fill(); g.beginPath(); g.moveTo(s * 20, 86); g.lineTo(s * 33, 80); g.lineTo(s * 28, 58); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(s * 6, 22); g.lineTo(s * 18, 22); g.lineTo(s * 12, 34); g.closePath(); g.fill(); });
  g.fillStyle = '#140604'; g.beginPath(); g.moveTo(-20, -14); g.lineTo(20, -14); g.quadraticCurveTo(22, 4, 0, 8); g.quadraticCurveTo(-22, 4, -20, -14); g.fill(); g.fillStyle = 'rgba(255,220,180,0.35)'; g.beginPath(); g.ellipse(-8, -9, 6, 2.5, -0.2, 0, 6.283); g.fill();
  g.shadowColor = 'rgba(255,240,140,1)'; g.shadowBlur = 16; g.fillStyle = '#fff3a0'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 62, -42); g.lineTo(s * 20, -28); g.lineTo(s * 26, -19); g.lineTo(s * 58, -30); g.closePath(); g.fill(); }); g.shadowBlur = 0;
  g.strokeStyle = '#1a0804'; g.lineCap = 'round'; g.lineWidth = 10; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 74, -58); g.lineTo(s * 16, -36); g.stroke(); });
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,170,60,0.55)'; [[-10, -78, -4, -56], [0, -82, 0, -58], [10, -78, 4, -56]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); })); }
function emblemeSB(tex, p, o) { /* o : taille, duree, monte, gonfle ; rend le sprite (fxVie le jette) */
  const s = sansClic(new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }))); s.position.copy(p); s.renderOrder = 9; const T0 = o.taille || 1;
  fxVie(s, o.duree || 1, (k) => { const ouvre = Math.min(1, k / 0.12), e = 1 - Math.pow(1 - ouvre, 3), gon = 1 + (o.gonfle || 0) * k; s.scale.set(T0 * gon * (0.7 + 0.3 * e), T0 * gon * (o.paupiere ? Math.max(0.04, e) : 0.7 + 0.3 * e), 1);
    s.position.y = p.y + (o.monte || 0) * k; s.material.opacity = (o.a || 1) * Math.min(1, k / 0.08) * (k > 0.7 ? (1 - k) / 0.3 : 1); if (o.maj) o.maj(k, s); });
  return s;
}

/* ---------- le Iop ---------- */
/* Pression (30) : un grand coup d'epee en arc devant lui ; 2 fois ses degats a tous les monstres du cone, repousses d'une case
   L'effet : le geste d'epee, une grande taillade doree a l'ouverture du cone, puis la pression : un front d'air qui file jusqu'au bout du cone (une onde au sol, un
   mur d'air debout, des traits de vitesse, la poussiere chassee), l'entaille au sol ; chaque monstre touche blanchit, s'ecrase, et ses etincelles partent dans le sens du coup */
const PRESSION_IOP = { mult: 2, portee: 2.4 * S, ouv: 0.8, recul: S, recharge: 8, vol: 0.15, volMax: 0.14 }; /* (vol : la part des degats infliges qu'il recupere, volMax : au plus cette part de sa vie par coup) */
const GEO_PRESSION_SB = geoRuban(0.95, 1.15, 0.55, 40);
function grandeTailladeSB(x, y, z, a, taille, sens) {
  const [cBlanc, cOr, cBord] = TONS_TRANCHE.feu, g = new T.Group(), penche = new T.Group(); g.position.set(x, y, z); g.rotation.y = a; penche.rotation.z = 0.2 * sens; g.add(penche);
  const C = [[cOr, cBord, 1.0, true, 9, 1], [cBlanc, cOr, 0.97, false, 10, 0.75], [cBlanc, cBlanc, 0.94, true, 11, 0.32]].map(([co, bo, s, plein, ro, e0]) => {
    const m = new T.Mesh(GEO_PRESSION_SB, matTranche(co, bo, plein)); m.rotation.x = Math.PI / 2; m.scale.set(s * taille * sens, s * taille, 1); m.renderOrder = ro; m.userData.e0 = e0; penche.add(m); return m; });
  fxVie(g, 0.46, (k) => { const T1 = 0.28, bal = Math.min(1, k / T1), e = 1 - Math.pow(1 - bal, 3), fin = Math.max(0, (k - T1) / (1 - T1));
    C.forEach((m) => { const U = m.material.uniforms; U.uP.value = e * 1.12; U.uQ.value = 0.35 + 0.6 * e; U.uE.value = m.userData.e0 * (1 - Math.pow(fin, 0.8)); U.uA.value = fin > 0.8 ? (1 - fin) / 0.2 : 1; }); });
}
function pressionIop(pt) {
  const st = statsPerso(), pp = paysanMesh.position, a = Math.atan2(pt.x - pp.x, pt.z - pp.z), P = PRESSION_IOP; tournerBase(pt.x, pt.z); gesteSB(['coup_2', 'coup_1'], 0.38, { bloque: 0.3 });
  const dx = Math.sin(a), dz = Math.cos(a), touches = [];
  let k = 0, fait = 0; monstresActifs().forEach((o) => { const dx = o.x - pp.x, dz = o.z - pp.z, d = Math.hypot(dx, dz); if (d > P.portee + (o.d.corps || 0.4)) return;
    let da = Math.atan2(dx, dz) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > P.ouv && d > 0.9) return;
    k++; etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 1.1); const pv0 = Math.max(0, o.pv), n = Math.round(st.deg * P.mult); blesser(o, n, true); const ote = pv0 - Math.max(0, o.pv); fait += ote > 0 ? ote : (o.refletM ? Math.min(n, pv0) : 0); touches.push([o, d || 1, dx, dz]); /* (fait : les degats vraiment infliges ; chez un invite, le coup part au chef : on compte le coup, borne a la vie du monstre) */
    if (o.etat === 'actif') { const L = d || 1; glisserMonstre(o, o.x + dx / L * P.recul, o.z + dz / L * P.recul, 0.22); } });
  /* (15/12/2026, « pression du iop il faudrait aussi boost ce sort, car le bond ca apporte 10% des hp max regen, ca fait mal de les perdre », puis « 15% des
     degats infliges ? avec une regen max par coup equivalente a 14% des hp max du joueur ? ca me semble bien », Mathieu) : il recupere 15 % des degats vraiment
     infliges (un monstre acheve ne compte que la vie qui lui restait), 14 % de sa vie au plus par coup */
  if (combat && !combat.fin && fait > 0) { const h = Math.round(Math.min(combat.pvMax - combat.pv, fait * P.vol, st.pvMax * P.volMax)); if (h > 0) { combat.pv += h; if (combat.st) combat.st.soins += h;
    chiffre('+' + h, new T.Vector3(pp.x, pp.y + 1.7, pp.z), 'soin'); croixSoin(pp.x, pp.y, pp.z, Math.min(4, k)); } }
  const y = solA(pp.x, pp.z), sens = (pressionIop.n = (pressionIop.n || 0) + 1) % 2 ? 1 : -1;
  grandeTailladeSB(pp.x, y + 0.85, pp.z, a, 2.15, sens);
  [[0.95, 0], [0.45, 0.03]].forEach(([h, ret]) => plusTardSB(0.02 + ret, () => { /* (la lame d'air : un croissant a la hauteur des monstres qui file jusqu'au bout du cone et s'amincit) */
    const g = new T.Group(), M = [['#ff7a1e', '#e8541e', 1, true, 9], ['#fff6d0', '#ffb02e', 0.96, true, 10]].map(([co, bo, s2, plein, ro]) => { const m = new T.Mesh(GEO_PRESSION_SB, matTranche(co, bo, plein)); m.rotation.x = Math.PI / 2; m.scale.set(s2, s2, 1); m.renderOrder = ro; m.material.uniforms.uP.value = 1.2; m.material.uniforms.uQ.value = 2.4; g.add(m); return m; });
    g.position.set(pp.x, y + h, pp.z); g.rotation.y = a;
    fxVie(g, 0.24, (q) => { const e = 1 - Math.pow(1 - q, 2.4), r = (1.0 + (P.portee - 1.1) * e) / 1.15; g.scale.set(r, 1, r); M.forEach((m, i) => { const U = m.material.uniforms; U.uE.value = (i ? 0.35 : 0.8) * (1 - q * 0.7); U.uA.value = (1 - q * q) * (h > 0.6 ? 1 : 0.75); }); }); }));
  ondeConeSB(pp.x, y, pp.z, P.portee, a, P.ouv, '#ff7a1e', 0.38, 0.85, 0.35, true); ondeConeSB(pp.x, y, pp.z, P.portee, a, P.ouv, '#fff1c8', 0.3, 0.9, 0); plusTardSB(0.07, () => ondeConeSB(pp.x, y, pp.z, P.portee * 0.85, a, P.ouv, '#e8541e', 0.4, 0.6, 0.15, true));
  murOndeSB(pp.x, y, pp.z, 0.7, P.portee - 0.15, 2.0, 0.55, '#ff7a1e', '#ffe08a', 0.38, 0.9, a, P.ouv);
  for (let i = 0; i < 7; i++) { const b = a + (i / 6 - 0.5) * 2 * P.ouv * 0.85, m = new T.Mesh(GEO_TRAIT_SOL, fxMat(i % 2 ? '#d8481a' : '#ff8a2e', 0.9)), r0 = 0.9 + 0.4 * fxAlea(), L = P.portee * (0.55 + 0.3 * fxAlea()); /* (des sillons d'air au sol, du perso vers le bout du cone) */
    m.rotation.y = b; m.renderOrder = 3; m.position.set(pp.x, y + 0.06, pp.z);
    fxVie(m, 0.55, (q) => { const e = Math.min(1, q / 0.35), l = L * (1 - Math.pow(1 - e, 3)); m.scale.set(0.14 * (1 - q * 0.6), 1, Math.max(0.01, l * 0.55)); m.position.set(pp.x + Math.sin(b) * (r0 + l * 0.5), y + 0.06, pp.z + Math.cos(b) * (r0 + l * 0.5)); m.material.opacity = 0.85 * (q < 0.6 ? 1 : (1 - q) / 0.4); }); }
  { const sol = new T.Mesh(GEO_LAME, fxMat('#ff9a3a', 0.85)), gs = new T.Group(); sol.rotation.x = -Math.PI / 2; sol.renderOrder = 3; sol.scale.set(1.9 * sens, 1.9, 1); gs.add(sol); gs.position.set(pp.x, y + 0.05, pp.z); gs.rotation.y = a + Math.PI;
    fxVie(gs, 0.75, (q) => { sol.material.opacity = q < 0.1 ? 0.85 * q / 0.1 : 0.85 * Math.pow(1 - (q - 0.1) / 0.9, 1.5); }); } /* (l'entaille au sol, devant lui) */
  let t = 0; effets.push((dt) => { t += dt; const e = 1 - Math.pow(1 - Math.min(1, t / 0.34), 3), r = 0.7 + (P.portee - 0.9) * e; /* (le front d'air : la poussiere chassee le long du front, des traits de vitesse) */
    for (let i = 0; i < 3; i++) { const b = a + (fxAlea() - 0.5) * 2 * P.ouv * 0.9, bx = Math.sin(b), bz = Math.cos(b);
      emettre(FX_FUM, 1, { x: pp.x + bx * r, y: y + 0.15, z: pp.z + bz * r, v: [bx * 5, 0.7, bz * 5], vie: [0.4, 0.65], taille: [0.45, 1.2], c: ['#d8bf90', '#c4a878'], a: 0.6, frein: 3.2, vrot: 1.5, entree: 0.08 });
      emettre(FX_VIF, 1, { x: pp.x + bx * r * 0.8, y: y + 0.3 + fxAlea() * 1.2, z: pp.z + bz * r * 0.8, v: [bx * 16, 0, bz * 16], vie: [0.1, 0.16], taille: [0.08, 0.03], c: ['#ffffff', '#ff9a3a'], a: 1, frein: 4, etire: 0.05 }); }
    return t >= 0.34; });
  touches.forEach(([o, d, ox, oz]) => { const dir = new T.Vector3(ox / d, 0, oz / d); if (typeof coupClasse === 'function') coupClasse(o, dir, { fort: true, recul: 0.25, couleur: '#ffb04a', n: 12 });
    anneauSouffle(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.5, o.z), dir, 0.2, 1.2, 0.22, '#fff1c8', 0.85); });
  flashLumiere(pp.x + dx * 1.6, y + 1, pp.z + dz * 1.6, '#ffb04a', 3.2, 7, 0.3); poussiere(pp.x + dx * 0.9, y, pp.z + dz * 0.9, 6, 1.1);
  if (k) { arretImage(0.05); secousse(0.18, 0.25); zoomSB(1.045, 220); } else secousse(0.08, 0.18); son('epee');
}
/* Provocation (60) : il crie ; les monstres a 3 cases sont attires d'une case vers lui, et il prend 20 % de degats en moins pendant 3 s
   L'effet : il rugit (son geste rugir) ; un mur d'onde rouge et trois ondes partent jusqu'a 3 cases, des anneaux sonores sortent de sa tete, l'ecran rougeoit, la
   camera encaisse ; chaque monstre attire est relie a lui par un lien rouge qui le tire ; pendant 3 s, un sceau rouge tourne a ses pieds et des braises montent */
/* (18/12/2026, Mathieu : « provocation rajoute 1 s de plus sur le taunt des ennemis, y'a marque 3 s mais ca dure 0,5 s en vrai », puis « il faut que ca reduise de
   40 % les degats qu'il subit » : les monstres attires le prennent vraiment pour cible pendant 4 s (ni ceux qui cassent les batiments ni les grignoteurs ne s'en
   detournent), puis reprennent ce qu'ils faisaient ; -40 % de degats recus pendant 3 s au lieu de -20 %) */
const PROVOC_IOP = { portee: 3 * S, attire: S, duree: 3, recus: 0.4, recharge: 14, cible: 4 };
function provocationIop() {
  const c = combat, pp = paysanMesh.position, P = PROVOC_IOP, y = solA(pp.x, pp.z); gesteSB('rugir_1', 1.0, { bloque: 0.4, tour: true });
  const liens = [];
  monstresActifs().forEach((o) => { const dx = pp.x - o.x, dz = pp.z - o.z, d = Math.hypot(dx, dz); if (d > P.portee) return; const hautO = () => (o.m ? new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) + 0.35, o.z) : null); etiquetteSB('!', hautO(), { c: '#ff3a22', taille: 3.1, rot: 0, vie: o.d.boss ? 1.0 : P.cible, suivre: hautO, l1: 'rgba(255,70,30,.95)', l2: 'rgba(160,20,10,.7)' });
    if (!o.d.boss) { if (typeof estCasseur === 'function') estCasseur(o); /* (tire au sort avant, sinon le rendre a « undefined » le retirerait au sort) */ const c0 = combat, av = o.provocAv || { aggro: o.aggro, casseur: o.casseur }, jeton = {}; o.provocAv = av; o.provocJ = jeton; o.aggro = true; o.casseur = false;
      plusTardSB(P.cible, () => { if (combat !== c0 || o.provocJ !== jeton) return; o.provocAv = null; o.provocJ = null; if (o.etat === 'actif') { o.aggro = av.aggro; o.casseur = av.casseur; } }); }
    if (d > 1.4) { const pas = Math.min(P.attire, d - 1.2); if (glisserMonstre(o, o.x + dx / d * pas, o.z + dz / d * pas, 0.3)) liens.push([o, lienSB('#fff0e0', '#d8281a', 0.24)]); } });
  c.provoc = P.duree;
  murOndeSB(pp.x, y, pp.z, 0.6, P.portee, 2.2, 0.7, '#ff4a2a', '#ffb07a', 0.55, 0.75); onde(pp.x, y + 0.05, pp.z, P.portee, '#e2413a', 0.5, 0.85, true);
  plusTardSB(0.1, () => onde(pp.x, y + 0.05, pp.z, P.portee * 0.9, '#ff7a3a', 0.45, 0.7)); plusTardSB(0.2, () => onde(pp.x, y + 0.05, pp.z, P.portee * 0.75, '#ffd0a0', 0.4, 0.6));
  { const h = pointSB('Head', 1.45); for (let i = 0; i < 3; i++) plusTardSB(0.05 + i * 0.09, () => { const q = pointSB('Head', 1.45); anneauSouffle(q, new T.Vector3(0, 1, 0), 0.25, 1.6 + i * 0.5, 0.3, i % 2 ? '#ffb07a' : '#ff5a3a', 0.9); });
    emettre(FX_LUM, 1, { x: h.x, y: h.y, z: h.z, vie: [0.12, 0.14], taille: [1.4, 2.4], c: ['#fff0e0', '#ff5a3a'], a: 0.75, entree: 0.01 }); }
  poussiere(pp.x, y, pp.z, 16, 2.4, '#dcc39c'); flashLumiere(pp.x, y + 1.2, pp.z, '#ff5a2a', 3.5, 8, 0.4); secousse(0.24, 0.45); voileSB('rgba(210,30,18,0.9)', 0.5, 0.6); zoomSB(1.06, 320);
  chiffre('Provocation !', new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); son('sort');
  const sc = sceauSB(1.3, '#ff4a2a', '#ffb07a', 12); let t = 0;
  vieFxSB((dt) => { t += dt; c.provoc = Math.max(0, P.duree - t); const q = paysanMesh.position, yq = solA(q.x, q.z), bat = 0.5 + 0.5 * Math.sin(t * 9);
    sc.position.set(q.x, yq + 0.06, q.z); sc.rotation.y += dt * 1.4; sc.userData.roue.rotation.y -= dt * 3.2; sc.userData.op(Math.min(1, t / 0.15) * (t > P.duree - 0.35 ? (P.duree - t) / 0.35 : 1) * (0.75 + 0.25 * bat)); sc.scale.setScalar(1.3 * (1 + 0.04 * bat));
    if (t % 0.08 < dt) { const b = fxAlea() * Math.PI * 2; emettre(FX_VIF, 1, { x: q.x + Math.sin(b) * 1.1, y: yq + 0.15, z: q.z + Math.cos(b) * 1.1, v: [0, 1.8, 0], dv: 0.4, vie: [0.4, 0.7], taille: [0.1, 0.02], c: ['#fff0c8', '#ff7a3a', '#c8200e'], a: 1, grav: -0.5, frein: 1 }); }
    liens.forEach(([o, L]) => { const f = Math.max(0, 1 - t / 0.45); if (f <= 0 || o.etat !== 'actif') { if (L.m.parent) L.fin(); return; } L.maj(new T.Vector3(q.x, yq + 1.0, q.z), new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.55, o.z), 0.3, 0.12, t, f); });
    return t >= P.duree; }, () => { liens.forEach(([, L]) => { if (L.m.parent) L.fin(); }); jeter(sc); const q = paysanMesh.position; onde(q.x, solA(q.x, q.z) + 0.05, q.z, 1.6, '#ff7a3a', 0.3, 0.6); });
}
/* Concentration (90) : son prochain coup d'epee fait 4 fois ses degats, sur ce seul monstre (le balayage reste normal) ; elle se perd au bout de 8 s
   L'effet : il se met en garde ; de la lumiere doree est aspiree vers lui, un anneau se referme a ses pieds ; tant qu'il est concentre, son epee brille (un halo
   dore autour de la lame, des etincelles qui courent dessus) ; le coup charge : image figee, la camera encaisse, une croix de lumiere sur la cible, des eclats
   a l'ecran, le sol se fend, un gros chiffre dore et « x3 » */
const CONCENTRATION_IOP = { mult: 4, duree: 8, recharge: 6 }; /* (mult 4 au lieu de 3, 31/12/2026, « fais 4 fois ses dégâts », Mathieu ; recharge 6 s au lieu de 10, 15/12/2026, « concentration on le laisse comme ca juste passe son couldown a 6 secondes », Mathieu) */
function lueurEpeeSB() { /* l'epee du perso refait qui brille : un halo dore autour de chaque piece de la lame (sa geometrie, gonflee par le shader), des etincelles sur le fil */
  const G = squeletteSB(), ep = G && G.getObjectByName('epee-iop'), mailles = []; if (ep) ep.traverse((o) => { if (o.isMesh) mailles.push(o); });
  const U = { uA: { value: 0 }, uGonfle: { value: 0.03 } }, halos = [];
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.BackSide,
    vertexShader: 'uniform float uGonfle; varying float vF; void main() { vec3 p = position + normal * uGonfle; vec4 mv = modelViewMatrix * vec4(p, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uA; varying float vF; void main() { float a = pow(1.0 - vF, 1.2); gl_FragColor = vec4(mix(vec3(1.0, 0.55, 0.08), vec3(1.0, 0.92, 0.55), a), (0.45 + 0.55 * a) * uA); }' }); /* (en couleur pleine : en lumiere, le halo disparaissait sur le sable clair) */
  let A = null, B = null; const ws = new T.Vector3();
  if (mailles.length) { const big = mailles.reduce((m, o) => { o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(ws); const v = s.x * s.y * s.z; return !m || v > m.v ? { o, v } : m; }, null).o, bb = big.geometry.boundingBox, s = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3());
    const ax = s.x >= s.y && s.x >= s.z ? 'x' : s.y >= s.z ? 'y' : 'z'; A = { o: big, p: c.clone() }; B = { o: big, p: c.clone() }; A.p[ax] = bb.min[ax] + s[ax] * 0.25; B.p[ax] = bb.max[ax];
    if (Math.abs(bb.min[ax]) > Math.abs(bb.max[ax])) { A.p[ax] = bb.max[ax] - s[ax] * 0.25; B.p[ax] = bb.min[ax]; } /* (la garde est vers l'origine de la piece, la pointe a l'autre bout) */
    mailles.forEach((o) => { const h = new T.Mesh(o.geometry, mat); h.raycast = () => {}; h.renderOrder = 8; o.add(h); halos.push(h); }); U.uGonfle.value = 0.06 / Math.max(1e-4, big.getWorldScale(ws).x); }
  const pa = new T.Vector3(), pb = new T.Vector3(), q = new T.Vector3(); let t = 0, crep = 0;
  return {
    maj(dt, f) { t += dt; U.uA.value = f * (0.75 + 0.25 * Math.sin(t * 11)); let ok = false;
      if (A && A.o.parent) { pa.copy(A.p).applyMatrix4(A.o.matrixWorld); pb.copy(B.p).applyMatrix4(B.o.matrixWorld); ok = true; } else { pointSB('RightHand', 1.0, pa); pb.copy(pa); pb.y += 0.6; ok = true; }
      if (!ok) return; for (let i = 0; i < 2; i++) { q.lerpVectors(pa, pb, fxAlea()); emettre(FX_VIF, 1, { x: q.x, y: q.y, z: q.z, r: 0.05, v: [0, 1.1, 0], vie: [0.2, 0.32], taille: [0.13, 0.02], c: ['#ffe27a', '#ff9a1e', '#d8401a'], a: f }); }
      emettre(FX_LUM, 1, { x: pb.x, y: pb.y, z: pb.z, vie: [0.06, 0.08], taille: [0.6, 0.4], c: ['#ffffff', '#ffc24a'], a: 0.8 * f });
      { const p0 = paysanMesh.position, b = fxAlea() * Math.PI * 2, r = 0.35 + 0.2 * fxAlea(); emettre(FX_VIF, 1, { x: p0.x + Math.sin(b) * r, y: p0.y + 0.1, z: p0.z + Math.cos(b) * r, v: [-Math.sin(b) * 0.3, 2.6, -Math.cos(b) * 0.3], dv: 0.3, vie: [0.35, 0.55], taille: [0.28, 0.04], c: ['#ffd23a', '#ff8a1e', '#d8401a'], a: 0.9 * f, frein: 1.2 }); } /* (une aura de flammes dorees qui monte autour de lui) */
      crep -= dt; if (crep <= 0) { crep = 0.22; q.lerpVectors(pa, pb, 0.2 + 0.6 * fxAlea()); emettre(FX_VIF, 3, { x: q.x, y: q.y, z: q.z, dv: 2.4, vie: [0.1, 0.18], taille: [0.06, 0.015], c: ['#ffffff', '#ffe08a'], a: 1, etire: 0.04, grav: 4 }); } },
    fin() { halos.forEach((h) => { if (h.parent) h.parent.remove(h); }); mat.dispose(); } }; /* (les halos partagent la geometrie de l'epee : on ne libere que leur matiere) */
}
const GEO_ECLAT_OR_SB = (() => { const g = new T.OctahedronGeometry(1, 0); g.scale(0.1, 0.42, 0.1); partager(g); return g; })();
function eclatsOrSB() { /* trois eclats de lumiere doree qui tournent autour de lui tant que dure la Concentration ; au coup charge, ils filent dans la cible */
  const M = [['#ffae1a', 0.85], ['#fff6d0', 1]].map(([c, o]) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o })), L = [0, 1, 2].map((i) => { const g = new T.Group(), a = new T.Mesh(GEO_ECLAT_OR_SB, M[0]), b = new T.Mesh(GEO_ECLAT_OR_SB, M[1]); b.scale.set(0.55, 0.8, 0.55); b.renderOrder = 9; g.add(a, b); g.traverse((q) => { q.raycast = () => {}; }); scene.add(g); return g; });
  let t = 0, vol = null; const q = new T.Vector3();
  const pos = (i, out) => { const p = paysanMesh.position, b = t * 3.4 + i * Math.PI * 2 / 3; return out.set(p.x + Math.sin(b) * 0.95, p.y + 1.55 + Math.sin(t * 5 + i * 2) * 0.14, p.z + Math.cos(b) * 0.95); };
  return {
    maj(dt, f) { if (vol) return; t += dt; L.forEach((g, i) => { pos(i, g.position); g.rotation.set(0.5, t * 6 + i, Math.sin(t * 3 + i) * 0.4); g.scale.setScalar(Math.max(0.001, f)); emettre(FX_VIF, 1, { x: g.position.x, y: g.position.y, z: g.position.z, vie: [0.14, 0.2], taille: [0.12, 0.02], c: ['#ffd23a', '#ff7a1e'], a: 0.85 * f }); }); },
    lancer(p) { if (vol) return; vol = L.map((g) => g.position.clone()); let k = 0; effets.push((dt) => { k += dt / 0.1; const e = Math.min(1, k); L.forEach((g, i) => { g.position.lerpVectors(vol[i], p, e); g.lookAt(p); g.rotateX(Math.PI / 2); emettre(FX_LUM, 1, { x: g.position.x, y: g.position.y, z: g.position.z, vie: [0.12, 0.16], taille: [0.4, 0.05], c: ['#ffffff', '#ffb52e'], a: 0.9 }); });
      if (e >= 1) { jeter(...L); M.forEach((m) => m.dispose()); return true; } }); },
    fin() { if (vol) return; jeter(...L); M.forEach((m) => m.dispose()); } };
}
function concentrationIopLancer() {
  const c = combat, pp = paysanMesh.position, y = solA(pp.x, pp.z); c.concentre = CONCENTRATION_IOP.duree; c.concentreFrappe = false; gesteSB(['garde_1', 'rugir_1'], 0.75, { bloque: 0.25 });
  chiffre('Concentration', new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); son('sort');
  anneauSolSB(pp.x, y, pp.z, 2.8, 0.5, '#ffc24a', 0.42, 0.95, 0.08); anneauSolSB(pp.x, y, pp.z, 2.0, 0.3, '#fff3c4', 0.36, 0.8, 0.06); flashLumiere(pp.x, y + 1.2, pp.z, '#ffe08a', 2.6, 5, 0.4);
  for (let i = 0; i < 26; i++) { const b = fxAlea() * Math.PI * 2, r = 1.8 + fxAlea() * 1.2, h = 0.2 + fxAlea() * 1.8, x = pp.x + Math.sin(b) * r, z = pp.z + Math.cos(b) * r, v = 1 / 0.32;
    emettre(FX_VIF, 1, { x, y: y + h, z, v: [(pp.x - x) * v, (y + 1.0 - y - h) * v, (pp.z - z) * v], vie: [0.28, 0.32], taille: [0.09, 0.03], c: ['#fff3c4', '#ffc24a'], a: 1, etire: 0.04 }); }
  colonneSB(pp.x, y, pp.z, 0.55, 4.5, '#fff3c4', '#ff8a1e', 0.55, 0.9); colonneSB(pp.x, y, pp.z, 0.2, 5, '#ffffff', '#ffc23a', 0.45, 1);
  const L = lueurEpeeSB(), E = (c.eclatsSB = eclatsOrSB()); let t = 0;
  vieFxSB((dt) => { if (!(c.concentre > 0)) return true; c.concentre -= dt; t += dt; const fo = Math.min(1, t / 0.3) * (c.concentre < 0.6 ? Math.max(0.2, c.concentre / 0.6) : 1); L.maj(dt, fo); E.maj(dt, fo);
    if (t % 0.7 < dt) { const q = paysanMesh.position; anneauSolSB(q.x, solA(q.x, q.z), q.z, 0.5, 1.2, '#ffd27a', 0.45, 0.55, 0.1); }
    return !(c.concentre > 0); }, () => { L.fin(); E.fin(); if (c.eclatsSB === E) c.eclatsSB = null; if (!c.concentreFrappe && combat === c && !c.fin) { const q = paysanMesh.position; emettre(FX_LUM, 10, { x: q.x, y: q.y + 1, z: q.z, r: 0.4, dv: 1, vie: [0.3, 0.5], taille: [0.14, 0.02], c: ['#ffffff', '#ffd27a'], a: 0.8 }); } });
}
function concentrationIop(cible) { /* (21-combat.js, au coup d'epee) */
  const c = combat; if (!c || !(c.concentre > 0)) return 1; c.concentre = 0; c.concentreFrappe = true;
  const pp = paysanMesh.position, h = cible.haut || 1.4, p = new T.Vector3(cible.x, cible.m.position.y + h * 0.5, cible.z), ys = solA(cible.x, cible.z), dir = new T.Vector3(cible.x - pp.x, 0, cible.z - pp.z);
  if (dir.lengthSq() < 1e-6) dir.set(Math.sin(paysanMesh.rotation.y), 0, Math.cos(paysanMesh.rotation.y)); dir.normalize();
  { const C = typeof JUICE_CRA !== 'undefined' && JUICE_CRA.coup; if (C) { C.gros = true; C.pop = 2.8; C.taille = 1.6; } } /* (le chiffre de ce coup : gros, il claque plus fort, 29w-juice-cra.js) */
  const zone = $('combat-zone'), avant = new Set(zone ? zone.children : []);
  Promise.resolve().then(() => { const e = zone && Array.from(zone.children).find((x) => !avant.has(x) && x.classList.contains('degat') && !x.dataset.sb); /* (le premier chiffre ne apres : celui du coup charge, avant ceux du balayage) */
    if (e) { e.style.color = '#ffd23a'; e.style.fontSize = '2.1rem'; e.style.textShadow = '0 0 10px rgba(255,170,40,.95), 0 0 24px rgba(255,90,10,.65)'; e.style.zIndex = '4'; }
    if (typeof coupClasse === 'function') coupClasse(cible, dir, { fort: true, recul: 0.75, saut: 0.35, couleur: '#ffb52e', n: 22 }); });
  if (c.eclatsSB) c.eclatsSB.lancer(p);
  etiquetteSB('×' + CONCENTRATION_IOP.mult, new T.Vector3(cible.x, cible.m.position.y + h + 0.75, cible.z), { taille: 3, c: '#ffb52e' });
  arretImage(0.1); secousse(0.3, 0.38); zoomSB(1.1, 320); eclatEcranSB(p, '#ff9a1e', { n: 12, long: 230, duree: 260 }); flashLumiere(p.x, p.y + 0.4, p.z, '#ffd24a', 5, 7, 0.4);
  etoileImpact(p, 2.0, '#ffd24a'); epinesImpact(p, '#ffd24a', 2.2); anneauSouffle(p.clone().addScaledVector(dir, 0.2), dir, 0.3, 2.2, 0.3, '#fff1c8', 0.95); anneauSouffle(p, dir, 0.2, 1.4, 0.24, '#ffb52e', 0.9);
  { const croix = new T.Group(); [0.78, -0.78].forEach((r) => { const m = new T.Mesh(GEO_TRAIT_SOL, fxMat('#fff6d0', 1, true)); m.rotation.set(Math.PI / 2, 0, r); m.scale.set(0.16, 1, 2.6); m.renderOrder = 10; croix.add(m); });
    croix.position.copy(p); fxVie(croix, 0.3, (k) => { versCamera(croix); croix.scale.set(1 + k * 0.6, 1 + k * 0.6, 1); croix.children.forEach((m) => { m.material.opacity = 1 - k; m.scale.x = 0.16 * (1 - k * 0.8); }); }); } /* (la croix de lumiere tracee sur la cible) */
  emettre(FX_VIF, 30, { x: p.x, y: p.y, z: p.z, r: 0.1, v: [dir.x * 9, 1.6, dir.z * 9], dv: 4, vie: [0.2, 0.45], taille: [0.11, 0.02], c: ['#ffffff', '#ffe08a', '#ff9a2e'], grav: 9, frein: 2, etire: 0.06 });
  onde(cible.x, ys + 0.05, cible.z, 2.2, '#fff3c4', 0.3, 0.95); onde(cible.x, ys + 0.05, cible.z, 2.8, '#ffb52e', 0.5, 0.8); solFendu(cible.x, ys, cible.z, 1.7, true); mottes(cible.x, ys, cible.z, 8, 1);
  return CONCENTRATION_IOP.mult;
}

/* ---------- le Cra ---------- */
/* Saut de recul (30) : une fleche sur le monstre le plus proche (1,5 fois ses degats), et il bondit de 2 cases en arriere
   L'effet : le geste d'esquive ; au depart, un coup de vent vert (onde, anneau d'air, poussiere, quelques feuilles) ; en l'air, deux trainees vertes le suivent et des
   filets d'air filent ; a l'arrivee, il glisse dans la poussiere */
const RECUL_CRA = { mult: 1.5, dist: 2 * S, duree: 0.32, recharge: 9 };
function sautReculCra() {
  const st = statsPerso(), pp = paysanMesh.position, u = paysanMesh.userData, cib = plusProcheDe(pp.x, pp.z, st.portee + 2 * S);
  const a = cib ? Math.atan2(pp.x - cib.x, pp.z - cib.z) : (u.angle || 0) + Math.PI; let X = pp.x, Z = pp.z;
  cherche: for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) for (let d = RECUL_CRA.dist; d > 0.6; d -= 0.4) { const x = pp.x + Math.sin(a + da) * d, z = pp.z + Math.cos(a + da) * d; if (solSort(x, z) && solSort((pp.x + x) / 2, (pp.z + z) / 2)) { X = x; Z = z; break cherche; } } /* (dos au mur : il recule en biais, ou de cote) */
  if (cib) { tournerBase(cib.x, cib.z); const pv = new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1.4) * 0.5, cib.z); effetFrappe('cra', pv, () => { if (cib.etat === 'actif') blesser(cib, Math.round(st.deg * RECUL_CRA.mult), true); }); }
  chemin = []; arrivee = null; combat.ordre = false; const de = pp.clone(); let t = 0; u.enVol = true; son('sort');
  const sq = gesteSB(['esquive_1'], RECUL_CRA.duree + 0.18, { bloque: 0 }), y0 = solA(de.x, de.z), jx = X - de.x, jz = Z - de.z, jL = Math.hypot(jx, jz) || 1, ux = jx / jL, uz = jz / jL;
  poussiere(de.x, y0, de.z, 10, 1.2); onde(de.x, y0 + 0.05, de.z, 2.0, '#5fc22a', 0.32, 0.8, true); anneauSouffle(new T.Vector3(de.x, y0 + 0.8, de.z), new T.Vector3(ux, 0, uz), 0.2, 1.7, 0.28, '#8fe05a', 0.9); anneauSouffle(new T.Vector3(de.x, y0 + 0.8, de.z), new T.Vector3(ux, 0, uz), 0.1, 1.1, 0.22, '#f4ffd0', 0.9);
  if (typeof feuillesVolantes === 'function') feuillesVolantes(de.x, y0, de.z, 1.2, 9, true);
  const fant = sq ? null : fantomes(paysanMesh, 2, '#bff0a0', 1.2), r1 = rubanSB('#e8ffc0', '#4fb82a', 0.85, 14), r2 = rubanSB('#c8f08a', '#2f8a1a', 0.5, 12), q = new T.Vector3();
  { const L = Math.hypot(X - de.x, Z - de.z); if (L > 0.3) [-0.22, 0.22].forEach((o) => { const m = new T.Mesh(GEO_TRAIT_SOL, fxMat('#7fc24a', 0.7)), mx = (de.x + X) / 2 + uz * o, mz = (de.z + Z) / 2 - ux * o; m.rotation.y = Math.atan2(ux, uz); m.renderOrder = 3; m.position.set(mx, solA(mx, mz) + 0.06, mz);
      fxVie(m, 0.9, (k) => { const e = Math.min(1, k / 0.3); m.scale.set(0.1 * (1 - k * 0.5), 1, Math.max(0.01, L * e)); m.material.opacity = 0.7 * (k < 0.5 ? 1 : (1 - k) / 0.5); }); }); } /* (deux sillons verts au sol, du depart a l'arrivee) */
  minuteurBase((dt) => { t += dt / RECUL_CRA.duree; const k = Math.min(1, t), x = de.x + (X - de.x) * k, z = de.z + (Z - de.z) * k, ce = caseIci(x, z); u.y = hauteurSol(x, z, ce);
    paysanMesh.position.set(x, u.y + Math.sin(k * Math.PI) * 0.8, z); if (fant) fant.maj(dt, Math.sin(k * Math.PI));
    const yy = paysanMesh.position.y; r1.maj(q.set(x, yy + 0.95, z), 0.9); r2.maj(q.set(x, yy + 0.35, z), 0.7);
    emettre(FX_VIF, 2, { x: x + (fxAlea() - 0.5) * 0.6, y: yy + 0.3 + fxAlea() * 1.1, z: z + (fxAlea() - 0.5) * 0.6, v: [-ux * 9, 0, -uz * 9], vie: [0.1, 0.16], taille: [0.07, 0.03], c: ['#ffffff', '#bff0a0'], a: 1, frein: 3, etire: 0.05 });
    if (k >= 1) { if (fant) fant.fin(); u.enVol = false; if (ce && praticable(ce)) u.cellule = ce; poussiere(x, u.y, z, 10, 1.0); onde(x, u.y + 0.05, z, 1.3, '#bff0a0', 0.3, 0.6);
      emettre(FX_FUM, 6, { x, y: u.y + 0.15, z, r: 0.3, v: [ux * 3, 0.4, uz * 3], dv: 0.8, vie: [0.45, 0.7], taille: [0.35, 0.9], c: ['#eadbb8', '#d6c39a'], a: 0.5, frein: 3, entree: 0.08 });
      let f = 1; effets.push((d2) => { f -= d2 / 0.25; const p2 = paysanMesh.position; r1.maj(q.set(p2.x, p2.y + 0.95, p2.z), Math.max(0, f) * 0.9); r2.maj(q.set(p2.x, p2.y + 0.35, p2.z), Math.max(0, f) * 0.7); if (f <= 0) { r1.fin(); r2.fin(); return true; } }); return true; }
    return false; });
  { const c0 = combat; effets.push(() => { if (combat === c0 && combat && !combat.fin) return !r1.m.parent; if (r1.m.parent) { r1.fin(); r2.fin(); } return true; }); } /* (le combat finit en plein saut : les trainees partent aussi) */
}
/* Oeil de lynx (60) : pendant 5 s, il tire 30 % plus vite et 2 cases plus loin
   L'effet : un grand oeil de lynx s'ouvre au-dessus de lui (pupille fendue) et plonge dans sa tete ; sa nouvelle portee s'allume au sol ; pendant 5 s, ses yeux
   brillent vert et laissent un filet de lumiere, une mire verte tourne a ses pieds, et ses fleches filent avec une trainee verte (traineeJuicy, plus bas) */
const LYNX_CRA = { cadence: 1.15, portee: 1 * S, duree: 8, recharge: 18 }; /* (16/12/2026, « +1 PO / +15 % de vitesse d'attaque, mais pendant 8 secondes au lieu de 5 », Mathieu ; avant : +30 %, 2 cases, 5 s) */
const lynxCadence = () => (combat && !combat.fin && combat.lynx > 0 ? LYNX_CRA.cadence : 1) * viseeCadence(), lynxPortee = () => (combat && !combat.fin && combat.lynx > 0 ? LYNX_CRA.portee : 0) + viseePortee(); /* (viseeCadence, viseePortee : la Visee mutagene du Cra, plus bas, 16/12/2026) */
function oeilLynxCra() {
  const c = combat, pp = paysanMesh.position, y = solA(pp.x, pp.z); c.lynx = LYNX_CRA.duree; son('sort'); gesteSB(['vise_1'], 0.55, { bloque: 0 });
  chiffre('Œil de lynx', new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); flashLumiere(pp.x, y + 1.6, pp.z, '#c8ff8a', 2.6, 6, 0.4);
  { const h0 = pointSB('Head', 1.45), p0 = new T.Vector3(h0.x, h0.y + 1.95, h0.z); /* (au-dessus de sa barre de vie et du nom du sort) */ emettre(FX_LUM, 1, { x: p0.x, y: p0.y, z: p0.z, vie: [0.12, 0.14], taille: [1.2, 2.2], c: ['#f4ffd0', '#7fd84a'], a: 0.7, entree: 0.01 });
    emblemeSB(texOeilSB(), p0, { taille: 2.1, duree: 0.9, paupiere: true, maj: (k, s) => { if (k > 0.62) { const h = pointSB('Head', 1.45), e = (k - 0.62) / 0.38; s.position.lerpVectors(p0, h, e * e); s.scale.multiplyScalar(1 - 0.85 * e); }
      if (k > 0.97 && !s.userData.fin) { s.userData.fin = true; const h = pointSB('Head', 1.45); emettre(FX_LUM, 1, { x: h.x, y: h.y, z: h.z, vie: [0.1, 0.12], taille: [0.8, 1.4], c: ['#ffffff', '#9fe07a'], a: 0.9, entree: 0.01 }); } } }); }
  { const R = statsPerso().portee + LYNX_CRA.portee; anneauSolSB(pp.x, y, pp.z, R * 0.55, R, '#4fb82a', 0.9, 0.85, 0.03); anneauSolSB(pp.x, y, pp.z, 0.6, 2.4, '#8fe05a', 0.45, 0.9, 0.12); } /* (sa nouvelle portee : un fin cercle vert qui file jusqu'au bout) */
  const sc = sceauSB(0.95, '#7fd84a', '#e8ffb0', 4), tete = new T.Vector3(), yeux = new T.Vector3(); let t = 0;
  vieFxSB((dt) => { c.lynx -= dt; t += dt; const q = paysanMesh.position, yq = solA(q.x, q.z), a = paysanMesh.rotation.y, fx = Math.sin(a), fz = Math.cos(a), fin = c.lynx < 0.5 ? Math.max(0, c.lynx / 0.5) : 1;
    sc.position.set(q.x, yq + 0.06, q.z); sc.rotation.y -= dt * 0.9; sc.userData.roue.rotation.y += dt * 2.4; sc.userData.op(Math.min(1, t / 0.2) * fin * (0.8 + 0.2 * Math.sin(t * 7)));
    pointSB('Head', 1.45, tete); for (const s of [-1, 1]) { yeux.set(tete.x + fx * 0.15 + fz * 0.065 * s, tete.y + 0.05, tete.z + fz * 0.15 - fx * 0.065 * s);
      emettre(FX_LUM, 1, { x: yeux.x, y: yeux.y, z: yeux.z, vie: [0.05, 0.06], taille: [0.34, 0.26], c: ['#ffffff', '#b8ff5a'], a: 0.95 * fin });
      emettre(FX_VIF, 1, { x: yeux.x, y: yeux.y, z: yeux.z, v: [-fx * 0.9, 0.2, -fz * 0.9], vie: [0.24, 0.32], taille: [0.09, 0.02], c: ['#f4ffb0', '#7fd84a', '#3f9a1e'], a: fin }); } /* (les yeux brillent et laissent un filet de lumiere quand il tourne la tete) */
    if (fxAlea() < dt * 16) { const b = fxAlea() * Math.PI * 2; emettre(FX_VIF, 1, { x: q.x + Math.sin(b) * 0.75, y: yq + 0.1, z: q.z + Math.cos(b) * 0.75, v: [Math.cos(b) * 1.4, 1.5, -Math.sin(b) * 1.4], vie: [0.45, 0.75], taille: [0.12, 0.02], c: ['#dfff9a', '#6fcf3a', '#2f8a1a'], a: fin, frein: 1 }); } /* (des filets verts montent en spirale autour de lui) */
    return !(c.lynx > 0); }, () => { jeter(sc); const q = paysanMesh.position; emettre(FX_LUM, 8, { x: q.x, y: q.y + 1.3, z: q.z, r: 0.3, dv: 0.8, vie: [0.2, 0.35], taille: [0.12, 0.02], c: ['#ffffff', '#9fe07a'], a: 0.8 }); });
}
/* les fleches sous l'Oeil de lynx : une trainee verte plus longue derriere chaque fleche (des traits de vitesse), un eclat vert a l'impact. Branche sur la fleche
   « juicy » du Cra (traineeJuicy et impactJuicy, 29w-juice-cra.js) : la fleche elle-meme, sa vitesse et ses degats ne changent pas */
const lynxIci = () => !!(combat && !combat.fin && combat.lynx > 0 && classeDe() === 'cra');
if (typeof traineeJuicy === 'function') { const tjSB = traineeJuicy; traineeJuicy = function (a, b, style) { tjSB.apply(this, arguments); if (!lynxIci()) return;
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; for (let i = 0; i < 3; i++) { const k = (i + 0.5) / 3; emettre(FX_VIF, 1, { x: a.x + dx * k, y: a.y + dy * k, z: a.z + dz * k, vie: [0.24, 0.34], taille: [0.22, 0.03], c: ['#d8ff8a', '#4fb82a', '#1f6a12'], a: 1 }); emettre(FX_LUM, 1, { x: a.x + dx * k, y: a.y + dy * k, z: a.z + dz * k, vie: [0.14, 0.2], taille: [0.4, 0.06], c: ['#f4ffd0', '#7fd84a'], a: 0.55 }); }
  emettre(FX_VIF, 2, { x: b.x, y: b.y, z: b.z, v: [-dx * 18, -dy * 18, -dz * 18], dv: 0.6, vie: [0.1, 0.15], taille: [0.1, 0.03], c: ['#f4ffd0', '#5fc22a'], a: 1, etire: 0.07 }); }; }
if (typeof impactJuicy === 'function') { const ijSB = impactJuicy; impactJuicy = function (p, dir) { ijSB.apply(this, arguments); if (!lynxIci()) return;
  emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.08, 0.1], taille: [0.9, 1.3], c: ['#f4ffd0', '#7fd84a'], a: 0.7, entree: 0.01 }); anneauSouffle(p.clone().addScaledVector(dir, 0.15), dir, 0.1, 0.8, 0.18, '#6fd23a', 0.9); emettre(FX_VIF, 8, { x: p.x, y: p.y, z: p.z, r: 0.05, v: [dir.x * 5, 1, dir.z * 5], dv: 2.5, vie: [0.15, 0.3], taille: [0.08, 0.02], c: ['#f4ffb0', '#6fd23a'], grav: 6, frein: 2, etire: 0.05 }); }; }
/* Fleche explosive (90) : sur le monstre vise, 2,5 fois ses degats ; 1 fois a ceux qui l'entourent (1 case)
   L'effet : le geste de tir ; une mire rouge se referme sur la cible pendant le vol de la fleche de feu ; a l'impact, une vraie explosion a la taille de sa zone
   (1 case) : eclair, boule de feu, etincelles et eclats, deux ondes, un anneau net au bord de la zone, poussiere, sol fendu et brule, des flammes qui restent un instant */
const EXPLOSIVE_CRA = { mult: 2.5, autour: 1, rayon: 1.3 * S, portee: 2 * S, recharge: 10 }; /* (15/12/2026, « augmente sa portee de 1 case, cible en priorite les groupes, et la zone de degats +0,3 case », Mathieu : portee +2 cases au lieu de +1, zone 1,3 case) */
/* la cible : le monstre a portee qui a le plus de monstres autour de lui dans la zone ; a egalite, le plus proche de la ou l'on vise (ou de soi) */
function cibleGroupeExplosive(pt) { const pp = paysanMesh.position, portee = statsPerso().portee + EXPLOSIVE_CRA.portee, R = EXPLOSIVE_CRA.rayon, L = monstresActifs(), ref = pt || pp; let best = null, bn = -1, bd = 1e9;
  L.forEach((o) => { if (Math.hypot(o.x - pp.x, o.z - pp.z) > portee + (o.d.corps || 0.4)) return; let n = 0; L.forEach((q) => { if (Math.hypot(q.x - o.x, q.z - o.z) <= R + (q.d.corps || 0.4)) n++; });
    const d = Math.hypot(o.x - ref.x, o.z - ref.z); if (n > bn || (n === bn && d < bd)) { best = o; bn = n; bd = d; } }); return best; }
/* LA FLECHE EXPLOSIVE REFAITE (15/12/2026, « les gros triangles qui partent en cercle qui prennent la moitié de l'écran ça j'en veux plus [...] une explosion un peu
   comme les bombes, couplée aux flammes du croca », puis « une grenade incendiaire au bout d'une flèche qui explose au contact », Mathieu) : la fleche part avec une petite
   grenade rouge au bout, meche allumee qui crepite ; au contact, la boule de feu des bombes du Roublard, une gerbe de flammes basses comme le souffle de Crocabulia, des
   gouttes de feu qui retombent et le sol qui brule un moment dans la zone. Rien ne change au jeu (degats, zone, recharge). */
let GRENADE_SB = null; /* (le modele, fait une fois ; chaque fleche en prend une copie qui partage ses formes et ses matieres) */
function grenadeSB() { if (!GRENADE_SB) { GRENADE_SB = grenadeNeuveSB(); delete GRENADE_SB.userData.meche; partager(GRENADE_SB); } /* (sans sa reference dans userData : clone() la copierait en JSON) */ const g = GRENADE_SB.clone(); g.userData.meche = g.children[g.children.length - 1]; return g; }
function grenadeNeuveSB() { const g = new T.Group(), corps = sphere(0.1, '#b8321e', 1); corps.scale.set(1, 1, 1.25); g.add(corps);
  const bande = cyl(0.104, 0.104, 0.05, '#2e2a26', 10); bande.rotation.x = Math.PI / 2; g.add(bande);
  const tete = cyl(0.04, 0.05, 0.06, '#8a8f96', 8); tete.rotation.x = -Math.PI / 2; tete.position.z = -0.14; g.add(tete);
  const meche = new T.Mesh(new T.IcosahedronGeometry(0.045, 1), new T.MeshBasicMaterial({ color: '#ffd04a', transparent: true, depthWrite: false })); meche.position.z = -0.19; g.add(meche); g.userData.meche = meche;
  g.traverse((o) => { o.raycast = () => {}; }); return g; }
function flammesCrocaSB(x, y, z, R) { /* la gerbe de flammes basses qui roule sur le sol jusqu'au bord de la zone, comme le souffle du Heaume de Crocabulia */
  let t = 0; const N = 16, v = R * 2.1;
  effets.push((dt) => { t += dt; if (t > 0.3) return true; const n = t < 0.18 ? 2 : 1;
    for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2 + t * 1.3, dx = Math.sin(a), dz = Math.cos(a);
      for (let i = 0; i < n; i++) { const e = (fxAlea() - 0.5) * 0.5, ca = Math.cos(e), sa = Math.sin(e), vx = (dx * ca - dz * sa) * v * fxEntre(0.8, 1.1), vz = (dz * ca + dx * sa) * v * fxEntre(0.8, 1.1);
        emettre(FX_VIF, 1, { x: x + dx * 0.2, y: y + 0.25, z: z + dz * 0.2, v: [vx, 0.6 + fxAlea() * 0.8, vz], vie: [0.42, 0.6], taille: [0.16, 1.45], c: ['#fffbe0', '#ffd04a', '#ff6a1e', '#8a1a06'], a: 1, frein: 1.1, grav: -1.6, vrot: 3, entree: 0.03 }); } }
    return false; }); }
function incendieSB(x, y, z, R) { /* le sol qui brule : des langues de feu qui vacillent un moment dans la zone, puis s'eteignent */
  if (typeof langueFeu === 'function') for (let i = 0; i < 11; i++) { const b = i / 11 * Math.PI * 2 + fxAlea() * 0.6, d = R * (0.15 + 0.75 * fxAlea()); langueFeu(x + Math.sin(b) * d, y + 0.02, z + Math.cos(b) * d, 0.75 + fxAlea() * 0.55, 1.5 + fxAlea() * 0.9, fxAlea() * 6); }
  emettre(FX_VIF, 22, { x, y: y + 0.5, z, r: 0.2, dv: 3.2, v: [0, 3.4, 0], vie: [0.6, 1.0], taille: [0.16, 0.06], c: ['#fff1a0', '#ffb02e', '#ff5a1e'], a: 1, grav: 9, frein: 0.8, sol: y + 0.03, rebond: 0.15 }); /* (des gouttes de feu qui retombent) */
  tacheSol(x, y, z, R * 0.95, '#ff5a1e', 0.32, 1.4, '#ffb02e'); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; brulure(x + Math.sin(a) * R * 0.6, y, z + Math.cos(a) * R * 0.6, 0.55); } }
function flecheExplosiveCra(pt) {
  const st = statsPerso(), pp = paysanMesh.position, cib = cibleGroupeExplosive(pt), portee = st.portee + EXPLOSIVE_CRA.portee;
  if (!cib) { toast('Aucun monstre à portée.'); return false; }
  if (Math.hypot(cib.x - pp.x, cib.z - pp.z) > portee + (cib.d.corps || 0.4)) { toast('Trop loin : rapproche-toi.'); return false; }
  tournerBase(cib.x, cib.z); son('arc'); const pv = new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1.4) * 0.5, cib.z); gesteSB(['tir_2', 'tir_1'], 0.42, { bloque: 0, debut: 0.25 });
  { const ys = solA(cib.x, cib.z); anneauSolSB(cib.x, ys, cib.z, EXPLOSIVE_CRA.rayon, 0.5, '#ff5a1e', 0.3, 0.95, 0.06); }
  const de = pointeArc(paysanMesh), fl = new T.Group(), tige = boite(0.04, 0.04, 0.6, '#8a5a2e'); tige.position.z = -0.1; fl.add(tige); const G = grenadeSB(); G.position.z = 0.32; G.rotation.y = Math.PI; fl.add(G);
  [-1, 1].forEach((sgn) => { const p = boite(0.005, 0.09, 0.12, '#f4efe2'); p.position.set(0, sgn * 0.03, -0.36); p.rotation.x = sgn * 0.5; fl.add(p); }); /* (l'empennage) */
  fl.traverse((o) => { o.raycast = () => {}; }); scene.add(fl); fl.position.copy(de); G.scale.setScalar(1.45); fl.lookAt(pv); decocher(de, pv);
  let t = 0, tr = 0; vieFxSB((dt) => { t += dt / 0.34; const u = Math.min(1, t); const avant = fl.position.clone(); fl.position.lerpVectors(de, pv, u); fl.position.y += Math.sin(u * Math.PI) * 0.45;
    if (fl.position.distanceToSquared(avant) > 1e-6) fl.lookAt(fl.position.clone().add(fl.position.clone().sub(avant)));
    const m = G.userData.meche; m.scale.setScalar(0.8 + 0.5 * fxAlea()); traineeFleche(fl.position, 'feu');
    if ((tr += dt) > 0.02) { tr = 0; const q = m.getWorldPosition(new T.Vector3()); emettre(FX_VIF, 3, { x: q.x, y: q.y, z: q.z, r: 0.03, dv: 1.6, vie: [0.12, 0.25], taille: [0.07, 0.02], c: ['#ffffff', '#ffe08a', '#ff8a2e'], a: 1, grav: 4, etire: 0.03 }); }
    if (t < 1) return false;
    const x = cib.x, z = cib.z, y = solA(x, z), R = EXPLOSIVE_CRA.rayon, vc = new T.Vector3(camera.position.x - x, 0, camera.position.z - z).normalize(), dv = 0.55 * ((cib.d && cib.d.ombre) || 1) + 0.3;
    if (typeof explosion === 'function' && typeof bouleFeu === 'function') explosion(x + vc.x * dv, y, z + vc.z * dv, 1.15); else explosionSB(x, y, z, R, { f: 1.15, son: true, devant: dv });
    flammesCrocaSB(x, y, z, R); incendieSB(x, y, z, R); flashLumiere(x, y + 0.8, z, '#ff7a1e', 3, 6, 0.9);
    if (cib.etat === 'actif') blesser(cib, Math.round(st.deg * EXPLOSIVE_CRA.mult), true);
    monstresActifs().forEach((o) => { if (o !== cib && Math.hypot(o.x - x, o.z - z) <= EXPLOSIVE_CRA.rayon + (o.d.corps || 0.4)) { blesser(o, Math.round(st.deg * EXPLOSIVE_CRA.autour)); const d = new T.Vector3(o.x - x, 0, o.z - z); if (d.lengthSq() > 1e-6 && typeof coupClasse === 'function') coupClasse(o, d.normalize(), { recul: 0.4, couleur: '#ff7a1e', n: 8 }); } });
    return true; }, () => jeter(fl));
}

/* ---------- l'Osamodas ---------- */
/* Nuee de Tofus (30) : 3 Tofus sortent de sa besace et picorent pendant 8 s les monstres autour de lui (3 cases) : un coup par seconde chacun, 0,3 fois ses degats
   L'effet : trois vrais Tofus (a la taille d'un Tofu), qui battent des ailes ; ils jaillissent de sa besace dans des plumes, tournent autour de lui en se penchant
   dans le virage, et piquent sur leur cible en arc (une trainee jaune) ; au coup de bec, la cible blanchit et des plumes volent ; a la fin, ils s'envolent */
/* LA NUEE DE TOFUS EST UNE VRAIE INVOCATION (15/12/2026, « nuée de tofu je voyais plus ça comme un sort d'invocation car le bouftou c'est vraiment bien, il faut un sort
   qui soit différent certes mais pas forcément moins bien », Mathieu) : avec un seul sort equipe, la prendre fait perdre le Bouftou ; elle le vaut donc. Trois Tofus restent
   aussi longtemps que le Bouftou (DUREE_INVOC) et reviennent aussi vite (RECHARGE_INVOC) ; chacun chasse son propre monstre autour de l'Osamodas (5 cases) et le pique au rythme
   du Bouftou. Ensemble, ils font autant que le Bouftou (mesure dans l'Arene sur 14 s : 4 300 contre 5 000 a 0,385, d'ou 0,45), mais repartis sur plusieurs monstres (la Meute, elle, reste au seul Bouftou : c'est la difference). La nuee
   compte pour une invocation (Force du nombre), l'Echange se fait avec un Tofu, la Galvanisation et le Cri de l'ours les renforcent comme les autres invocations. */
const NUEE_OSA = { n: 3, part: 0.45, portee: 5 * S, get duree() { return DUREE_INVOC; }, get recharge() { return RECHARGE_INVOC; } };
INVOCS_NOMBRE.push((c) => !!(c.nueeSB && c.nueeSB.some((T0) => T0.m && T0.m.parent)));
function tofuNuee() {
  let m = null; try { if (MODELES.tofu) { m = cloner('tofu'); m.position.set(0, 0, 0); m.updateMatrixWorld(true); const h = new T.Box3().setFromObject(m).getSize(new T.Vector3()).y; m.scale.multiplyScalar(h > 0.01 ? 0.78 / h : 1); } } catch (e) { m = null; }
  if (!m) { m = sphere(0.3, '#f2d24a', 1); } m.traverse((o) => { o.raycast = () => {}; }); scene.add(m);
  const A = []; if (m.userData && m.userData.ailes) m.userData.ailes.forEach((a) => { if (a) A.push(a); }); if (!A.length) m.traverse((o) => { if (/^aile/i.test(o.name) && A.length < 2) A.push(o); });
  m.userData.ailesSB = A.map((a) => [a, a.rotation.z, A.length > 1 && a === A[1] ? -1 : 1]); m.userData.s0 = m.scale.x; return m;
}
function nueeTofus() {
  const c0 = combat, N = NUEE_OSA, pp = paysanMesh.position, y0 = solA(pp.x, pp.z); if (c0.nueeFin) c0.nueeFin(); /* (relancee : la nuee d'avant s'envole) */
  son('sort'); chiffre('Nuée de Tofus', new T.Vector3(pp.x, y0 + 2.1, pp.z), 'butin'); gesteSB(['invocation_1'], 0.6, { bloque: 0 }); toast('Trois Tofus chassent les monstres autour de toi pendant ' + N.duree + ' s.', 'or');
  const besace = pointSB('Hips', 0.8);
  const T3 = []; for (let i = 0; i < N.n; i++) { const m = tofuNuee(); m.position.copy(besace); T3.push({ m, a: i / N.n * Math.PI * 2, cd: 0.5 + i * 0.25, vise: null, chasse: null, k: 0, x: besace.x, z: besace.z, y: besace.y, nait: -i * 0.07, rebond: 0, tr: rubanSB('#fff8d0', '#f0b830', 0.22, 12), d0: new T.Vector3(), cible: new T.Vector3() }); }
  c0.nueeSB = T3; poussiere(pp.x, y0, pp.z, 6, 0.8, '#f2d24a'); plumesSB(besace.x, besace.y, besace.z, 9, 1.2); emettre(FX_LUM, 1, { x: besace.x, y: besace.y, z: besace.z, vie: [0.12, 0.14], taille: [1, 1.6], c: ['#fff8d0', '#f2d24a'], a: 0.7, entree: 0.01 });
  let t = 0, fini = false; const vol = (T0, dt, ax, az) => { T0.m.userData.ailesSB.forEach(([a, z0, s]) => { a.rotation.z = z0 + s * Math.sin(t * 34 + T0.a) * 0.75; }); T0.m.rotation.y = Math.atan2(ax, az);
    if (!T0.m.userData.ailesSB.length) { const b = Math.sin(t * 30 + T0.a * 3); T0.m.position.y += b * 0.045; T0.m.scale.y *= 1 + 0.07 * b; } /* (le Tofu n'a pas d'ailes a part : il vole en battant, le corps qui monte et descend tres vite) */
    if (fxAlea() < dt * 2.5) plumesSB(T0.m.position.x, T0.m.position.y, T0.m.position.z, 1, 0.4); };
  const envol = () => { if (fini) return; fini = true; const q = paysanMesh.position; T3.forEach((T0) => { T0.tr.fin(); const m = T0.m; if (!m.parent) return; const p0 = m.position.clone(), b = Math.atan2(p0.x - q.x, p0.z - q.z); plumesSB(p0.x, p0.y, p0.z, 4, 0.8); /* (ils s'envolent au loin et disparaissent) */
    fxVie(m, 0.45, (k) => { m.position.set(p0.x + Math.sin(b) * 2.2 * k, p0.y + 2.4 * k * k + 0.4 * k, p0.z + Math.cos(b) * 2.2 * k); m.scale.setScalar(m.userData.s0 * Math.max(0.001, 1 - k * k)); m.rotation.y = b; m.rotation.x = -0.5; m.userData.ailesSB.forEach(([a, z0, s]) => { a.rotation.z = z0 + s * Math.sin(k * 60) * 0.8; }); }); }); if (c0.nueeSB === T3) c0.nueeSB = null; if (c0.nueeFin === envol) c0.nueeFin = null; };
  c0.nueeFin = envol;
  const proie = (T0, q) => { /* chacun son monstre : le plus proche de l'Osamodas que les autres Tofus ne chassent pas, sinon le plus proche */
    const L = monstresActifs().filter((o) => Math.hypot(o.x - q.x, o.z - q.z) <= N.portee).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z));
    return L.find((o) => !T3.some((A) => A !== T0 && A.chasse === o)) || L[0] || null; };
  vieFxSB((dt) => { if (fini) return true; t += dt; const q = paysanMesh.position, yq = solA(q.x, q.z), niv = statsPerso().niveau;
    T3.forEach((T0, i) => { T0.a += dt * 2.6; T0.cd -= dt; T0.nait += dt; const s0 = T0.m.userData.s0, pop = T0.nait < 0 ? 0.001 : T0.nait < 0.18 ? 1.25 * T0.nait / 0.18 : T0.nait < 0.3 ? 1.25 - 0.25 * (T0.nait - 0.18) / 0.12 : 1;
      T0.m.scale.setScalar(s0 * pop); const px = T0.x, pz = T0.z;
      if (T0.vise) { T0.k += dt / 0.22; const o = T0.vise, k = Math.min(1, T0.k); T0.cible.set(o.x, o.m.position.y + (o.haut || 1.2) * 0.7, o.z);
        const u = 1 - k, hx = (T0.d0.x + T0.cible.x) / 2, hz = (T0.d0.z + T0.cible.z) / 2, hy = Math.max(T0.d0.y, T0.cible.y) + 0.8; /* (le pique : un arc au-dessus, puis il fond sur sa cible) */
        T0.x = u * u * T0.d0.x + 2 * u * k * hx + k * k * T0.cible.x; T0.z = u * u * T0.d0.z + 2 * u * k * hz + k * k * T0.cible.z; T0.y = u * u * T0.d0.y + 2 * u * k * hy + k * k * T0.cible.y;
        T0.m.position.set(T0.x, T0.y, T0.z); vol(T0, dt, T0.x - px, T0.z - pz); T0.m.rotation.x = 0.9 * k; T0.m.rotation.z = 0; T0.tr.maj(T0.m.position, 0.95);
        if (k >= 1) { if (o.etat === 'actif') { blesser(o, Math.max(1, Math.round(degBouftou(niv) * N.part * galvaDegOsa()))); const p = new T.Vector3(o.x, o.m.position.y + (o.haut || 1.2) * 0.6, o.z); etoileImpact(p, 0.65, '#f2d24a'); plumesSB(p.x, p.y, p.z, 5, 1); if (typeof reactionJuicy === 'function') { reactionJuicy(o, false); flashSansSquelette(o); } } T0.vise = null; T0.rebond = 0.25; }
        return; }
      if (T0.chasse && (T0.chasse.etat !== 'actif' || Math.hypot(T0.chasse.x - q.x, T0.chasse.z - q.z) > N.portee + 1)) T0.chasse = null; if (!T0.chasse) T0.chasse = proie(T0, q);
      const H = T0.chasse, cx = H ? H.x : q.x, cz = H ? H.z : q.z, cy = H ? solA(H.x, H.z) : yq, R = H ? 1.0 + 0.3 * ((H.d && H.d.ombre) || 1) : 1.3; /* (il tourne autour de sa proie, sinon autour de l'Osamodas) */
      const ox = cx + Math.sin(T0.a) * R, oz = cz + Math.cos(T0.a) * R, oy = cy + 1.35 + Math.sin(t * 5 + i * 2) * 0.16; const kk = Math.min(1, dt * (T0.rebond > 0 ? 4 : 5)); T0.rebond -= dt;
      T0.x += (ox - T0.x) * kk; T0.z += (oz - T0.z) * kk; T0.y += (oy + (T0.rebond > 0 ? 0.6 * T0.rebond / 0.25 : 0) - T0.y) * kk;
      T0.m.position.set(T0.x, T0.y, T0.z); vol(T0, dt, T0.x - px || Math.cos(T0.a), T0.z - pz || -Math.sin(T0.a)); T0.m.rotation.x *= 1 - Math.min(1, dt * 8); T0.m.rotation.z = -0.38; T0.tr.maj(T0.m.position, 0.25);
      if (T0.cd <= 0 && H && Math.hypot(T0.x - H.x, T0.z - H.z) < R + 1.2) { T0.cd = cadenceBouftou() / galvaCadOsa(); T0.vise = H; T0.k = 0; T0.d0.copy(T0.m.position); } });
    if (t >= N.duree) { envol(); return true; }
    return false; }, () => { T3.forEach((T0) => { T0.tr.fin(); if (T0.m.parent) jeter(T0.m); }); if (c0.nueeSB === T3) c0.nueeSB = null; fini = true; }); /* (fin du combat : les Tofus repartent) */
}
/* LA GARDE DE CHAFERS, LE SORT DU NIVEAU 90 DE L'OSAMODAS (15/12/2026, « Et pourquoi pas 2 chafer fantassin ? Ceux avec les bouclier et épée », Mathieu ; le Cri de l'ours
   devient son 4e ulti) : deux Chafers Fantassins (le modele anime des vagues) sortent de terre a ses cotes pour la duree du Bouftou (DUREE_INVOC, meme recharge) ; chacun
   va au contact d'un monstre a 6 cases autour de l'Osamodas, frappe de l'epee au rythme du Bouftou, et toutes les 4 s donne un coup de bouclier (1,5 fois, sonne 0,6 s,
   recule d'une demi-case ; un boss n'est sonne qu'un quart de seconde et ne recule pas). Ensemble, autant que le Bouftou. Une invocation pour la Force du nombre,
   l'Echange se fait avec eux, la Galvanisation et le Cri de l'ours les renforcent. A la fin, ils retombent en poussiere d'os. */
const CHAFERS_OSA = { n: 2, taille: 1.25 /* (« c'est mes gardes du corps [...] ils peuvent être un peu plus grands que les monstres classiques des vagues ? », Mathieu, 15/12/2026) */, part: 0.54, /* (mesure dans l'Arene sur 14 s, sans les coups de l'Osa : Bouftou 4 973, Chafers 4 763 a 0,58 ; 0,54 : leurs coups font 10 % de moins que le Bouftou, « -10% de degat par rapport au bouftou », Mathieu, 15/12/2026) */ bouclier: 4, sonne: 0.6, portee: 6 * S, get duree() { return DUREE_INVOC; }, get recharge() { return RECHARGE_INVOC; } };
INVOCS_NOMBRE.push((c) => !!(c.chafersSB && c.chafersSB.some((C0) => C0.m && C0.m.parent)));
const osDeChaferSB = (x, y, z, n) => emettre(FX_VIF, n, { x, y: y + 0.4, z, r: 0.35, dv: 3, haut: true, vie: [0.4, 0.8], taille: [0.12, 0.06], c: ['#f2ead6', '#d8ccb0', '#9a8e78'], a: 1, grav: 9, frein: 1, vrot: 8, sol: y + 0.03, rebond: 0.25 });
function gardeChafers() {
  const c0 = combat, N = CHAFERS_OSA, d = MONSTRES.fantassin, pp = paysanMesh.position;
  if (!MODELES[d.modele]) { const p0 = { x: pp.x, z: pp.z }; chargerSquelettes([d.modele]).then(() => { if (combat === c0 && !c0.fin && MODELES[d.modele]) gardeChafers(); }).catch(() => {}); return; } /* (le modele se charge au premier lancer : ils sortent des qu'il est la) */
  if (c0.chafersFin) c0.chafersFin(); son('sort'); gesteSB(['invocation_1'], 0.6, { bloque: 0 });
  const a0 = paysanMesh.rotation.y, y0 = solA(pp.x, pp.z); chiffre('Garde de Chafers', new T.Vector3(pp.x, y0 + 2.1, pp.z), 'butin');
  const L = []; for (let i = 0; i < N.n; i++) { const sg = i ? 1 : -1; let x = pp.x + Math.sin(a0) * 0.9 + Math.cos(a0) * sg * 1.2, z = pp.z + Math.cos(a0) * 0.9 - Math.sin(a0) * sg * 1.2; if (!solSort(x, z)) { x = pp.x; z = pp.z; }
    const y = solA(x, z), m = cloner(d.modele); m.traverse((o) => { o.raycast = () => {}; }); m.scale.multiplyScalar(CHAFERS_OSA.taille); scene.add(m); m.position.set(x, y - 1.6, z); m.rotation.y = a0;
    L.push({ m, x, z, y, ry: a0, sort: -i * 0.12, cd: 0.5 + i * 0.3, cdB: N.bouclier * (0.4 + 0.5 * i), lance: 0, chasse: null, cote: sg, faux: { m, d: Object.assign({}, d, { boss: false }), etat: 'allie', x, z, rugiArrivee: true, rugiRage: true } });
    if (typeof cercleInvocation === 'function') cercleInvocation(x, y, z); solFendu(x, y, z, 0.7, false); mottes(x, y, z, 6, 0.9); poussiere(x, y, z, 8, 0.9, '#b8a68a'); osDeChaferSB(x, y, z, 8); }
  c0.chafersSB = L; let t = 0, fini = false;
  const tomber = (C0) => { const m = C0.m; if (!m.parent) return; const p0 = m.position.clone(); poussiere(p0.x, C0.y, p0.z, 8, 0.9, '#c9bca0'); osDeChaferSB(p0.x, C0.y, p0.z, 10); /* (il retombe en poussiere d'os) */
    fxVie(m, 0.5, (k) => { m.position.y = p0.y - 1.8 * k * k; m.rotation.z = 0.5 * k * C0.cote; }); };
  const fin = () => { if (fini) return; fini = true; L.forEach(tomber); if (c0.chafersSB === L) c0.chafersSB = null; if (c0.chafersFin === fin) c0.chafersFin = null; };
  c0.chafersFin = fin;
  const proie = (C0, q) => { const P = monstresActifs().filter((o) => Math.hypot(o.x - q.x, o.z - q.z) <= N.portee).sort((a, b) => Math.hypot(a.x - C0.x, a.z - C0.z) - Math.hypot(b.x - C0.x, b.z - C0.z));
    return P.find((o) => !L.some((A) => A !== C0 && A.chasse === o)) || P[0] || null; };
  vieFxSB((dt) => { if (fini) return true; t += dt; const q = paysanMesh.position, niv = statsPerso().niveau, vit = vitInvocOsa(VITESSE_BOUFTOU);
    L.forEach((C0) => { if (!C0.m.parent) return; C0.sort = Math.min(1, C0.sort + dt / 0.45); if (C0.lance > 0) C0.lance -= dt; C0.cd -= dt; C0.cdB -= dt;
      if (C0.chasse && (C0.chasse.etat !== 'actif' || Math.hypot(C0.chasse.x - q.x, C0.chasse.z - q.z) > N.portee + 1)) C0.chasse = null; if (!C0.chasse) C0.chasse = proie(C0, q);
      const H = C0.chasse; let v = 0, tx = null, tz = null, but = 0, dd = Infinity; const reach = (d.portee || 1.15) + 0.35 * ((H && H.d && H.d.ombre) || 1);
      if (H) { dd = Math.hypot(H.x - C0.x, H.z - C0.z); if (dd > reach) { tx = H.x; tz = H.z; but = dd - reach * 0.9; } }
      else { const a = paysanMesh.rotation.y, X = q.x - Math.sin(a) * 0.5 + Math.cos(a) * C0.cote * 1.3, Z = q.z - Math.cos(a) * 0.5 - Math.sin(a) * C0.cote * 1.3, D = Math.hypot(X - C0.x, Z - C0.z); if (D > 40) { C0.x = X; C0.z = Z; } else if (D > 0.6) { tx = X; tz = Z; but = D - 0.3; } } /* (personne a chasser : ils reviennent a ses cotes) */
      if (tx != null && C0.sort >= 1 && !(C0.lance > 0)) { const D = Math.hypot(tx - C0.x, tz - C0.z) || 1, pas = Math.min(but, vit * dt), nx = C0.x + (tx - C0.x) / D * pas, nz = C0.z + (tz - C0.z) / D * pas; if (solSort(nx, nz)) { C0.x = nx; C0.z = nz; v = pas / Math.max(dt, 1e-4); } tourner(C0, Math.atan2(tx - C0.x, tz - C0.z), dt); }
      if (H && dd <= reach + 0.2) tourner(C0, Math.atan2(H.x - C0.x, H.z - C0.z), dt);
      { const ys = solA(C0.x, C0.z); C0.y = Math.abs(ys - q.y) > 1.2 ? C0.y + (q.y - C0.y) * Math.min(1, dt * 6) : ys; } /* (sur la passerelle du laboratoire : a la hauteur du perso) */
      if (H && dd <= reach + 0.2 && C0.cd <= 0 && C0.sort >= 1) { C0.cd = cadenceBouftou() / galvaCadOsa(); C0.lance = 0.3; const bou = C0.cdB <= 0; if (bou) C0.cdB = N.bouclier;
        const frappe = () => { if (H.etat !== 'actif') return; const p = new T.Vector3(H.x, H.m.position.y + (H.haut || 1.2) * 0.55, H.z); blesser(H, Math.max(1, Math.round(degBouftou(niv) * N.part * galvaDegOsa() * (bou ? 1.5 : 1))), bou);
          if (!bou) { etoileImpact(p, 0.6, '#e8dcc0'); return; }
          const fort = H.d.boss || H.d.demi; H.bloqueT = Math.max(H.bloqueT || 0, fort ? 0.25 : N.sonne); if (!fort) { const dx = H.x - C0.x, dz = H.z - C0.z, l = Math.hypot(dx, dz) || 1; glisserMonstre(H, H.x + dx / l * S * 0.5, H.z + dz / l * S * 0.5, 0.15); }
          etoileImpact(p, 1.0, '#fff3c4'); onde(H.x, solA(H.x, H.z) + 0.05, H.z, 0.9, '#d8ccb0', 0.3, 0.8); secousse(0.06, 0.12); chiffre('Sonné', new T.Vector3(H.x, p.y + 1.1, H.z), 'vol');
          emettre(FX_VIF, 8, { x: p.x, y: p.y + 0.5, z: p.z, r: 0.25, dv: 1.2, vie: [0.4, 0.6], taille: [0.12, 0.05], c: ['#fff6c0', '#ffd04a'], a: 1, grav: -0.5, frein: 2 }); }; /* (le coup de bouclier : des etoiles, il est sonne) */
        try { C0.faux.geste = null; attaqueSquelette(C0.faux, 'coup', frappe); } catch (e) { frappe(); } }
      const e = C0.sort <= 0 ? 0 : 1 - Math.pow(1 - C0.sort, 3); C0.m.position.set(C0.x, C0.y - 1.6 * (1 - e), C0.z); C0.m.rotation.y = C0.ry;
      if (C0.sort > 0 && C0.sort < 1 && fxAlea() < dt * 20) poussiere(C0.x, C0.y, C0.z, 1, 0.5, '#b8a68a'); /* (il sort de terre) */
      const F = C0.faux; F.x = C0.x; F.z = C0.z; F.vReel = v; try { majSquelette(F, v, dt); } catch (err) { /* rien */ } });
    if (t >= N.duree) { fin(); return true; } return false; }, () => { if (!fini) { fini = true; L.forEach((C0) => { if (C0.m.parent) jeter(C0.m); }); if (c0.chafersSB === L) c0.chafersSB = null; } });
}
/* Echange (60) : il prend la place de son invocation la plus proche ; elle pousse un cri, et les monstres a 2,5 cases d'elle sont attires d'une case vers elle
   L'effet : un vrai teleport : deux colonnes de lumiere violette et deux sceaux aux deux places, un eclair violet qui les relie, de la lumiere aspiree ; puis le
   cri de l'invocation : des anneaux sonores sortent d'elle, l'anneau de la provocation s'allume a 2,5 cases, des liens violets tirent les monstres vers elle */
const ECHANGE_OSA = { portee: 2.5 * S, attire: S, recharge: 12 };
const invocsEchange = (c) => [c.invoc, c.dragonnet, c.bouture, c.lapino, c.craqboule].concat(c.nueeSB || [], c.chafersSB || []).filter((iv) => iv && iv.m && iv.m.parent !== null && isFinite(iv.x)); /* (c.nueeSB : les Tofus de la Nuee, 15/12/2026) */
function portailSB(x, y, z) { /* une colonne de lumiere violette et un sceau qui tourne */
  colonneSB(x, y, z, 0.85, 5.5, '#efe2ff', '#7a4ad8', 0.6, 0.85); colonneSB(x, y, z, 0.32, 6.5, '#ffffff', '#c9a6ff', 0.45, 1);
  const sc = sceauSB(1.15, '#b48cff', '#efe2ff', 6); sc.position.set(x, y + 0.06, z); let t = 0; effets.push((dt) => { t += dt; sc.rotation.y += dt * 3; sc.userData.op(Math.min(1, t / 0.06) * Math.max(0, 1 - t / 0.75)); if (t >= 0.75) { jeter(sc); return true; } });
  emettre(FX_LUM, 18, { x, y: y + 0.1, z, r: 1.1, plat: true, v: [0, 3, 0], dv: 0.5, vie: [0.35, 0.6], taille: [0.14, 0.03], c: ['#ffffff', '#c9a6ff', '#7a4ad8'], a: 0.95, frein: 0.8 });
  emettre(FX_LUM, 1, { x, y: y + 1, z, vie: [0.1, 0.12], taille: [1.6, 2.6], c: ['#ffffff', '#b48cff'], a: 0.8, entree: 0.01 });
}
function echangeOsa() {
  const c = combat, pp = paysanMesh.position, u = paysanMesh.userData, L = invocsEchange(c); if (!L.length) { toast('Invoque d\'abord : l\'Échange se fait avec une de tes invocations.'); return false; }
  const iv = L.sort((a, b) => Math.hypot(a.x - pp.x, a.z - pp.z) - Math.hypot(b.x - pp.x, b.z - pp.z))[0], x0 = pp.x, z0 = pp.z, X = iv.x, Z = iv.z;
  { const ya = solA(x0, z0), yb = solA(X, Z); portailSB(x0, ya, z0); portailSB(X, yb, Z); const A = new T.Vector3(x0, ya + 1, z0), B = new T.Vector3(X, yb + 1, Z), Lb = lienSB('#ffffff', '#9a6aff', 0.28, 22); let t = 0;
    effets.push((dt) => { t += dt; Lb.maj(A, B, 0.9, 0.22, t, Math.max(0, 1 - t / 0.4)); if (fxAlea() < 0.8) { const k = fxAlea(); emettre(FX_LUM, 1, { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k + Math.sin(k * Math.PI) * 0.9, z: A.z + (B.z - A.z) * k, dv: 0.6, vie: [0.2, 0.3], taille: [0.16, 0.02], c: ['#ffffff', '#b48cff'], a: 0.9 }); }
      if (t >= 0.4) { Lb.fin(); return true; } }); } /* (l'eclair violet qui relie les deux places) */
  chemin = []; arrivee = null; c.ordre = false; secousse(0.12, 0.2); flashLumiere((x0 + X) / 2, solA(X, Z) + 1.2, (z0 + Z) / 2, '#b48cff', 3, 8, 0.35);
  iv.x = x0; iv.z = z0; iv.m.position.x = x0; iv.m.position.z = z0; const ce = caseIci(X, Z); u.y = hauteurSol(X, Z, ce); paysanMesh.position.set(X, u.y, Z); if (ce && praticable(ce)) u.cellule = ce;
  gesteSB(['invocation_1'], 0.55, { bloque: 0 });
  const y = solA(x0, z0); onde(x0, y + 0.05, z0, ECHANGE_OSA.portee, '#b48cff', 0.45, 0.8); chiffre('!', new T.Vector3(x0, y + 1.8, z0), 'gros'); son('sort');
  anneauSolSB(x0, y, z0, ECHANGE_OSA.portee * 0.82, ECHANGE_OSA.portee, '#9a6aff', 0.7, 0.9, 0.06);
  for (let i = 0; i < 3; i++) plusTardSB(0.08 + i * 0.09, () => { const p = new T.Vector3(x0, y + 0.9, z0); anneauSouffle(p, camera.position.clone().sub(p).normalize(), 0.2, 1.2 + i * 0.45, 0.28, i % 2 ? '#efe2ff' : '#b48cff', 0.85); });
  for (let i = 0; i < 24; i++) { const b = i / 24 * Math.PI * 2, R = ECHANGE_OSA.portee * 0.95; emettre(FX_LUM, 1, { x: x0 + Math.sin(b) * R, y: y + 0.3, z: z0 + Math.cos(b) * R, v: [-Math.sin(b) * R * 2.4, 0.3, -Math.cos(b) * R * 2.4], vie: [0.3, 0.38], taille: [0.16, 0.04], c: ['#ffffff', '#b48cff'], a: 0.95, etire: 0.04 }); }
  const liens = [];
  monstresActifs().forEach((o) => { const dx = x0 - o.x, dz = z0 - o.z, d = Math.hypot(dx, dz); if (d > ECHANGE_OSA.portee || d < 1.3) return; const pas = Math.min(ECHANGE_OSA.attire, d - 1.1); if (glisserMonstre(o, o.x + dx / d * pas, o.z + dz / d * pas, 0.3)) liens.push([o, lienSB('#f2eaff', '#8a5ae8', 0.15)]); });
  if (liens.length) { let t = 0; const A = new T.Vector3(x0, y + 0.8, z0), B = new T.Vector3(); vieFxSB((dt) => { t += dt; const f = Math.max(0, 1 - t / 0.45); liens.forEach(([o, Li]) => { B.set(o.x, o.m.position.y + (o.haut || 1.4) * 0.55, o.z); Li.maj(A, B, 0.3, 0.12, t, o.etat === 'actif' ? f : 0); }); return f <= 0; }, () => liens.forEach(([, Li]) => Li.fin())); }
}
/* Cri de l'ours (90) : pendant 6 s, ses invocations frappent 30 % plus fort et 15 % plus vite (la Galvanisation, galvaOsa, 22-sorts.js), et lui et ses allies du labo
   font 20 % de degats en plus (criOursDeg, statsPerso)
   L'effet : il rugit (son geste rugir) ; l'esprit de l'ours, une tete d'ours qui rugit, monte derriere lui et grandit ; un mur d'onde ambre, des ondes et la poussiere,
   trois griffures au sol devant lui, l'ecran prend une teinte ambre, la camera encaisse ; un filet de lumiere file vers chaque invocation, qui s'entoure d'un
   anneau ambre et de braises pendant les 6 s ; ses mains rougeoient tant que dure le bonus */
const CRI_OURS = { duree: 6, deg: 1.2, recharge: 18 };
const criOursDeg = () => (combat && !combat.fin && combat.criOurs > 0 ? CRI_OURS.deg : 1);
function poserCriOurs(c) { c.criOurs = CRI_OURS.duree; minuteurBase((dt) => { c.criOurs -= dt; return !(c.criOurs > 0); }); }
const GEO_GRIFFE_SB = geoLame(0.5, 0.14); GEO_GRIFFE_SB.translate(0, -1.1, 0); GEO_GRIFFE_SB.rotateX(-Math.PI / 2); GEO_GRIFFE_SB.rotateY(Math.PI / 2); partager(GEO_GRIFFE_SB); /* (couchee au sol, sa longueur dans l'axe z) */
function griffuresSB(x, y, z, a) { /* trois griffures au sol, tracees l'une apres l'autre */
  const g = new T.Group(); g.position.set(x, y + 0.05, z); g.rotation.y = a;
  const L = [-1, 0, 1].map((i) => { const b = new T.Group(), fond = new T.Mesh(GEO_GRIFFE_SB, fxMat('#ffb04a', 0.85)), coeur = new T.Mesh(GEO_GRIFFE_SB, fxMat('#5a1806', 0.9)); [fond, coeur].forEach((m) => { m.renderOrder = 3; b.add(m); });
    coeur.scale.set(0.55, 1, 1); coeur.position.y = 0.005; b.position.set(i * 0.42, 0, 0.2 * Math.abs(i)); b.userData.t0 = (i + 1) * 0.05; g.add(b); return b; });
  fxVie(g, 1.4, (k) => { const t = k * 1.4; L.forEach((b) => { const u = Math.min(1, Math.max(0, (t - b.userData.t0) / 0.08)); b.scale.set(1.9, 1, Math.max(0.001, 1.9 * u)); b.children.forEach((m, j) => { m.material.opacity = (j ? 0.9 : 0.85) * (k < 0.6 ? 1 : (1 - k) / 0.4); }); }); });
}
function criOurs() {
  const c = combat, pp = paysanMesh.position, y = solA(pp.x, pp.z), a = paysanMesh.rotation.y; gesteSB('rugir_1', 1.0, { bloque: 0.45, tour: true }); son('sort'); poserCriOurs(c);
  c.galvaT = c.galvaT0 = Math.max(c.galvaT || 0, CRI_OURS.duree); c.galvaM = Math.max(c.galvaM || 0, 1);
  { const v = camera.position.clone().sub(pp).setY(0).normalize(), p = new T.Vector3(pp.x - v.x * 0.6, y + 1.7, pp.z - v.z * 0.6); /* (l'esprit de l'ours, derriere lui) */
    emblemeSB(texOursSB(), p, { taille: 2.4, duree: 1.15, monte: 0.9, gonfle: 0.45, a: 0.92, maj: (k, s) => { s.material.rotation = Math.sin(k * 40) * 0.04 * (1 - k); } });
    emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.25, 0.3], taille: [2.6, 4.2], c: ['#ffd27a', '#ff8a2e'], a: 0.45, entree: 0.02 }); }
  murOndeSB(pp.x, y, pp.z, 0.6, 3.6, 2.4, 0.8, '#d9822a', '#ffd27a', 0.6, 0.75); onde(pp.x, y + 0.05, pp.z, 3.4, '#c9873a', 0.55, 0.85, true); plusTardSB(0.12, () => onde(pp.x, y + 0.05, pp.z, 2.6, '#ffd27a', 0.45, 0.7));
  griffuresSB(pp.x + Math.sin(a) * 1.3, y, pp.z + Math.cos(a) * 1.3, a);
  { for (let i = 0; i < 3; i++) plusTardSB(0.06 + i * 0.1, () => { const q = pointSB('Head', 1.45); anneauSouffle(q, new T.Vector3(0, 1, 0), 0.25, 1.8 + i * 0.6, 0.32, i % 2 ? '#ffd27a' : '#d9822a', 0.9); }); }
  secousse(0.26, 0.5); flashLumiere(pp.x, y + 1.3, pp.z, '#ffb04a', 3.2, 8, 0.45); voileSB('rgba(200,110,20,0.85)', 0.45, 0.65); zoomSB(1.065, 340);
  chiffre('Cri de l\'ours !', new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); poussiere(pp.x, y, pp.z, 16, 2.4, '#c9a27a');
  const de = pointSB('Head', 1.45), auras = new Map(); let t = 0;
  invocsEchange(c).forEach((iv) => { let s = 0; const D = 0.35 + Math.hypot(iv.x - pp.x, iv.z - pp.z) * 0.035; /* (un filet de lumiere ambre file vers chaque invocation) */
    effets.push((dt) => { s += dt; if (!iv.m || !combat || combat.fin) return true; const k = Math.min(1, s / D), iy = iv.m.position.y + 0.8;
      emettre(FX_LUM, 2, { x: de.x + (iv.x - de.x) * k, y: de.y + (iy - de.y) * k + Math.sin(k * Math.PI) * 1.1, z: de.z + (iv.z - de.z) * k, r: 0.06, vie: [0.22, 0.34], taille: [0.32, 0.05], c: ['#ffffff', '#ffb04a'], a: 0.95 });
      if (k < 1) return false; flechesBonus(iv.x, iv.m.position.y + 0.7, iv.z, '#ffb04a'); onde(iv.x, iv.m.position.y + 0.05, iv.z, 1.6, '#ffb04a', 0.35, 0.8); emettre(FX_LUM, 14, { x: iv.x, y: iv.m.position.y + 0.2, z: iv.z, r: 0.6, plat: true, v: [0, 2.2, 0], dv: 0.3, vie: [0.4, 0.7], taille: [0.16, 0.03], c: ['#ffffff', '#ffd27a', '#d9822a'], a: 0.9 });
      const r = new T.Mesh(GEO_AURA_SB, fxMat('#ffb04a', 0)); r.rotation.x = -Math.PI / 2; r.renderOrder = 3; r.raycast = () => {}; scene.add(r); auras.set(iv, r); return true; }); });
  vieFxSB((dt) => { t += dt; const f = Math.min(1, t / 0.3) * (c.criOurs < 0.5 ? Math.max(0, c.criOurs / 0.5) : 1), bat = 0.5 + 0.5 * Math.sin(t * 8);
    auras.forEach((r, iv) => { if (!iv.m || !iv.m.parent) { r.visible = false; return; } r.visible = true; r.position.set(iv.x, iv.m.position.y + 0.07, iv.z); r.scale.setScalar(1 + 0.08 * bat); r.material.opacity = 0.75 * f * (0.7 + 0.3 * bat);
      if (fxAlea() < dt * 12) { const b = fxAlea() * Math.PI * 2; emettre(FX_VIF, 1, { x: iv.x + Math.sin(b) * 0.6, y: iv.m.position.y + 0.2, z: iv.z + Math.cos(b) * 0.6, v: [0, 1.6, 0], dv: 0.4, vie: [0.4, 0.7], taille: [0.09, 0.02], c: ['#fff0c8', '#ffb04a', '#c8501a'], a: f, grav: -0.4, frein: 1 }); } });
    if (fxAlea() < dt * 14) { const h = pointSB(fxAlea() < 0.5 ? 'RightHand' : 'LeftHand', 0.9); emettre(FX_LUM, 1, { x: h.x, y: h.y, z: h.z, r: 0.06, v: [0, 0.8, 0], vie: [0.2, 0.32], taille: [0.2, 0.03], c: ['#ffffff', '#ffb04a'], a: 0.85 * f }); }
    return !(c.criOurs > 0); }, () => auras.forEach((r) => jeter(r)));
}

/* ---------- le Roublard (sur le compte de Mathieu, 29zzv-roublard.js) ---------- */
/* la bouche du flingue du raton qui agit (comme bouche(), 29zzv-roublard.js, qui n'est pas exportee) */
function boucheSB() { const P = paysanMesh, R = P && P.userData && P.userData.raton, c = R && R.P_ ? R.P_.canon : null;
  if (c && c.visible && c.userData.bouche) { if (R.G) { if (R.local && window.__suivi) window.__suivi(R.G, P); R.G.updateMatrixWorld(true); } return c.localToWorld(c.userData.bouche.clone()); }
  const p = P.position, a = P.rotation.y; return new T.Vector3(p.x + Math.sin(a) * 0.55 + Math.cos(a) * 0.2, p.y + 0.95, p.z + Math.cos(a) * 0.55 - Math.sin(a) * 0.2); }
/* Rafale (30) : 6 tirs ultra rapides en ligne droite, chacun sur le premier monstre de la ligne (1 fois ses degats)
   L'effet : six balles plus grosses, chacune avec son eclair a la bouche, un traceur net du canon a la cible, une douille ejectee sur le cote, un petit coup de camera */
const RAFALE_ROUB = { balles: 6, ecart: 0.05, portee: 5 * S, part: 0.75, recharge: 10 };   /* (20/12/2026 : 0,75 fois ses degats par tir, 1 avant, comme le Tir en eventail, Mathieu) */
function traceurSB(de, fin) { const F = faisceau(de, fin, [['#fff3b0', '#ff7a1e', 0.22, false], ['#ffffff', '#ffe9a8', 0.07, true]]); let t = 0; F.maj(1, 1, 0);
  effets.push((dt) => { t += dt; F.maj(1 + t * 4, Math.max(0, 1 - t / 0.09), t); if (t >= 0.09) { jeter(F.g); return true; } }); }
function rafaleRoub(pt) {
  const R = RAFALE_ROUB, pp = paysanMesh.position, st = statsPerso(), c0 = combat, a0 = Math.atan2(pt.x - pp.x, pt.z - pp.z); tournerBase(pt.x, pt.z); chemin = []; arrivee = null; c0.ordre = false;
  { const Rt = paysanMesh.userData.raton; if (Rt && Rt.rafale) Rt.rafale(R.balles, R.ecart); } /* (le raton leve son flingue le temps de la rafale, essai-raton.js ; ratonIci n'est pas exportee) */
  let tb = 0, tirees = 0; minuteurBase((dt) => { tb += dt; while (tirees < R.balles && tb >= tirees * R.ecart) { tirees++; tirBalleRafale(); } return tirees >= R.balles; }); /* (au temps du jeu : la pause l'arrete) */
  function tirBalleRafale() { const a = a0 + (fxAlea() - 0.5) * 0.03, dx = Math.sin(a), dz = Math.cos(a), p0 = paysanMesh.position;
    const cib = ROUB_FX.premierSurLigne(p0, dx, dz, R.portee), dist = cib ? Math.hypot(cib.x - p0.x, cib.z - p0.z) : R.portee, x = p0.x + dx * dist, z = p0.z + dz * dist;
    const pv = new T.Vector3(x, cib ? cib.m.position.y + cib.haut * 0.5 : solA(x, z) + 0.4, z), de = boucheSB();
    const n = tirees; ROUB_FX.tirerBalle(pv, (p, dir) => { ROUB_FX.eclatBalle(p, dir, { gros: n >= R.balles }); emettre(FX_VIF, n >= R.balles ? 14 : 7, { x: p.x, y: p.y, z: p.z, r: 0.08, dv: n >= R.balles ? 4.5 : 3, haut: true, vie: [0.18, 0.35], taille: [0.09, 0.02], c: ['#ffffff', '#ffe08a', '#ff8a2e'], a: 1, grav: 9, etire: 0.03 }); /* (des etincelles a chaque impact) */
      if (n >= R.balles) { etoileImpact(p, 1.0, '#ffb04a'); onde(p.x, solA(p.x, p.z) + 0.05, p.z, 1.0, '#ff9a3a', 0.3, 0.8); zoomSB(1.03, 160); secousse(0.12, 0.16); } /* (la derniere balle cogne plus fort) */
      if (cib && cib.etat === 'actif' && combat === c0) ROUB_FX.blesserAvecJuice(cib, Math.max(1, Math.round(st.deg * R.part)), false); }, { droit: true, vol: 0.12, taille: 1.35 });
    emettre(FX_FUM, 1, { x: de.x, y: de.y, z: de.z, v: [dx * 1.2, 0.6, dz * 1.2], dv: 0.2, vie: [0.4, 0.7], taille: [0.12, 0.5], c: ['#d8d0c4', '#8a8078'], a: 0.45, frein: 2.5 }); /* (la fumee du canon) */
    traceurSB(de, pv); emettre(FX_LUM, 1, { x: de.x, y: de.y, z: de.z, vie: [0.05, 0.06], taille: [1.1, 1.5], c: ['#ffffff', '#ffcf3e'], a: 0.95, entree: 0.005 }); etoileImpact(de, 0.5, '#ff9a1e');
    { const cx = Math.cos(a), cz = -Math.sin(a); emettre(FX_VIF, 1, { x: de.x - dx * 0.35, y: de.y + 0.05, z: de.z - dz * 0.35, v: [cx * 2.6 - dx * 0.6, 2.6, cz * 2.6 - dz * 0.6], dv: 0.5, vie: [1.6, 2.2], taille: [0.07, 0.06], c: ['#ffe08a', '#c99a3a', '#8a6a2a'], a: 1, grav: 13, etire: 0.02, sol: solA(p0.x, p0.z) + 0.04, rebond: 0.35, vrot: 12 }); } /* (la douille : elle rebondit et reste un moment au sol) */
    secousse(0.05, 0.08); if (tirees >= R.balles && combat === c0 && ROUB_FX.compterBalle) ROUB_FX.compterBalle(R.balles); }
}
/* Semtex (60) : une charge collee au monstre vise, qui explose 2 s plus tard : 2 fois ses degats sur lui et sur ceux a 1 case de lui (« nerf les degats ;
   et appelle-la la Semtex », Mathieu : 3 fois d'abord) */
const SEMTEX_ROUB = { meche: 2, mult: 2, rayon: S, recharge: 12 };
/* la Semtex (« une petite bombe ronde avec un point rouge qui clignote, et qui se colle », Mathieu, 15/12/2026) : une boule sombre cerclee de laiton, une diode rouge,
   des filets de colle verte. Elle part du flingue en tournant (le meme temps de vol que la balle d'avant), s'ecrase sur le monstre dans une giclee de colle, et
   reste collee sur son flanc ; sa diode clignote de plus en plus vite et un cercle rouge au sol, a la taille de la zone (1 case), se remplit jusqu'a l'explosion :
   une explosion propre, grosse, qui ne cache pas le perso sous la fumee */
let SEMTEX_SB = null; /* (formes et matieres faites une fois ; la diode de chaque copie a sa matiere, elle clignote) */
function modeleSemtexSB() { if (!SEMTEX_SB) { SEMTEX_SB = semtexNeuveSB(); delete SEMTEX_SB.userData.diode; partager(SEMTEX_SB); } const g = SEMTEX_SB.clone(), diode = g.children[2]; diode.material = diode.material.clone(); g.userData.diode = diode; return g; }
function semtexNeuveSB() {
  const g = new T.Group(), boule = new T.Mesh(new T.SphereGeometry(0.17, 18, 14), new T.MeshToonMaterial({ color: '#3a3f47' })); g.add(boule);
  const bande = new T.Mesh(new T.TorusGeometry(0.17, 0.025, 6, 24), new T.MeshToonMaterial({ color: '#c9a24a' })); bande.rotation.x = Math.PI / 2; g.add(bande);
  const diode = new T.Mesh(new T.SphereGeometry(0.055, 12, 10), new T.MeshBasicMaterial({ color: '#ff2a1a' })); diode.position.set(0, 0.12, 0.1); g.add(diode);
  const colle = new T.MeshToonMaterial({ color: '#8fe03a' }); [[-0.13, -0.1, 0.06, 0.07], [0.12, -0.12, 0.04, 0.06], [0, -0.17, 0.09, 0.08]].forEach(([x, y, z, rr]) => { const c = new T.Mesh(new T.SphereGeometry(rr, 10, 8), colle); c.scale.set(1, 0.6, 0.8); c.position.set(x, y, z); g.add(c); });
  g.traverse((m) => { m.raycast = () => {}; }); g.userData.diode = diode; return g;
}
function semtexCollee(o, duree) {
  const h = Math.max(0.6, o.haut || 1), r = 0.55 * ((o.d && o.d.ombre) || 1), g = modeleSemtexSB(), diode = g.userData.diode; g.scale.setScalar(1.25); scene.add(g); let t = 0, flash = 0;
  const cercle = new T.Mesh(GEO_ANNEAU_S, fxMat('#ff3b2e', 0.8)), rempli = new T.Mesh(GEO_DISQUE, fxMat('#ff3b2e', 0.16)); [cercle, rempli].forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.raycast = () => {}; scene.add(m); });
  emettre(FX_VIF, 12, { x: o.x, y: o.m.position.y + h * 0.5, z: o.z, r: 0.1, dv: 2.4, vie: [0.25, 0.45], taille: [0.1, 0.03], c: ['#e8ffb0', '#8fe03a', '#4f9a1e'], a: 1, grav: 8, frein: 1.5 }); /* (la giclee de colle) */
  vieFxSB((dt) => { t += dt; if (o.etat !== 'actif' || t >= duree) return true;
    const cx = camera.position.x - o.x, cz = camera.position.z - o.z, L = Math.hypot(cx, cz) || 1; g.position.set(o.x + cx / L * r * 0.9, o.m.position.y + h * 0.5, o.z + cz / L * r * 0.9); g.rotation.y = Math.atan2(cx, cz);
    const k = t / duree, per = 0.45 - 0.33 * k, ys = solA(o.x, o.z) + 0.07; flash -= dt;
    if (flash <= 0) { flash = per; diode.material.color.set('#ff2a1a'); lueur(diode.getWorldPosition(new T.Vector3()), '#ff3b2e', 1.1 + k, 0.15); son('meche'); cercle.userData.bip = 1; } else if (flash < per * 0.5) diode.material.color.set('#5a1410');
    cercle.userData.bip = Math.max(0, (cercle.userData.bip || 0) - dt * 6); cercle.position.set(o.x, ys + 0.005, o.z); rempli.position.set(o.x, ys, o.z); cercle.scale.setScalar(SEMTEX_ROUB.rayon * (1 + 0.04 * cercle.userData.bip)); rempli.scale.setScalar(Math.max(0.01, SEMTEX_ROUB.rayon * k));
    cercle.material.opacity = Math.min(1, t / 0.15) * (0.45 + 0.45 * cercle.userData.bip); rempli.material.opacity = 0.14 + 0.12 * k;
    if (k > 0.85) g.scale.setScalar(1.25 * (1 + 0.25 * (k - 0.85) / 0.15 * (0.5 + 0.5 * Math.sin(t * 60)))); /* (elle gonfle et tremble juste avant) */
    return false; }, () => jeter(g, cercle, rempli));
}
function semtexRoub(pt) {
  const st = statsPerso(), pp = paysanMesh.position, cib = monstreVise(pt, 2.2), portee = ROUB.portee + S, c0 = combat;
  if (!cib) { toast('Vise un monstre.'); return false; } if (Math.hypot(cib.x - pp.x, cib.z - pp.z) > portee + (cib.d.corps || 0.4)) { toast('Trop loin : rapproche-toi.'); return false; }
  tournerBase(cib.x, cib.z); const pv = new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1.2) * 0.5, cib.z); { const Rt = paysanMesh.userData.raton; if (Rt && Rt.tir) Rt.tir(); }
  const colle = () => { if (combat !== c0 || cib.etat !== 'actif') return; semtexCollee(cib, SEMTEX_ROUB.meche); chiffre('Semtex', new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1.2) + 0.5, cib.z), 'gros');
    let t = 0; minuteurBase((dt) => { t += dt; if (t < SEMTEX_ROUB.meche) return false; const x = cib.x, z = cib.z, y = solA(x, z), rC = 0.55 * ((cib.d && cib.d.ombre) || 1); { const vc = new T.Vector3(camera.position.x - x, 0, camera.position.z - z).normalize(), dv = rC + 0.35; if (typeof explosion === 'function' && typeof bouleFeu === 'function') explosion(x + vc.x * dv, y, z + vc.z * dv, 1.25); else explosionSB(x, y, z, SEMTEX_ROUB.rayon, { f: 1.3, son: true, devant: dv }); } /* (15/12/2026, « réadapte les animations des sorts du roublard aussi », Mathieu : l'explosion des bombes, comme la Fleche explosive et le Pantin) */
      flammesCrocaSB(x, y, z, SEMTEX_ROUB.rayon); flashLumiere(x, y + 0.8, z, '#ff7a1e', 3, 6, 0.7); tacheSol(x, y, z, SEMTEX_ROUB.rayon * 0.95, '#3a2a22', 0.35, 2.5, '#ff7a1e'); brulure(x, y, z, SEMTEX_ROUB.rayon * 0.7);
      emettre(FX_VIF, 16, { x, y: y + (cib.haut || 1.2) * 0.5, z, r: 0.15, dv: 5.5, haut: true, vie: [1.2, 1.8], taille: [0.09, 0.06], c: ['#3a3f47', '#5a6068', '#c9a24a'], a: 1, grav: 12, frein: 0.8, vrot: 14, sol: y + 0.03, rebond: 0.25 }); /* (les eclats de la coque et de sa bande de laiton, qui retombent et restent un moment) */
      emettre(FX_VIF, 10, { x, y: y + (cib.haut || 1.2) * 0.5, z, r: 0.1, dv: 3.5, haut: true, vie: [0.5, 0.8], taille: [0.12, 0.05], c: ['#e8ffb0', '#8fe03a'], a: 1, grav: 9, frein: 1, sol: y + 0.03, rebond: 0.1 }); /* (et la colle verte) */
      monstresActifs().forEach((o) => { if (o === cib || Math.hypot(o.x - x, o.z - z) <= SEMTEX_ROUB.rayon + (o.d.corps || 0.4)) blesser(o, Math.round(st.deg * SEMTEX_ROUB.mult), o === cib); }); return true; }); };
  /* le lancer : la Semtex part du flingue en tournant, en arc, et arrive au meme instant que la balle d'avant (tirerBalle : ROUB.vol, selon la distance) */
  const de = boucheSB(), L = Math.max(0.3, de.distanceTo(pv)), vol = ROUB.vol * Math.min(1.4, Math.max(0.6, L / 6)), g = modeleSemtexSB(), dir = pv.clone().sub(de).normalize(); g.scale.setScalar(1.25); g.position.copy(de); scene.add(g);
  if (ROUB_FX.departCoup) ROUB_FX.departCoup(de, dir, {}); son('flingue', undefined, 0, 0); let t = 0;
  vieFxSB((dt) => { t += dt / vol; const k = Math.min(1, t); g.position.lerpVectors(de, pv, k); g.position.y += Math.sin(k * Math.PI) * Math.min(0.8, L * 0.1); g.rotation.set(t * 14, t * 9, 0);
    emettre(FX_LUM, 1, { x: g.position.x, y: g.position.y, z: g.position.z, vie: [0.1, 0.14], taille: [0.3, 0.04], c: ['#ffb0a0', '#ff2a1a'], a: 0.8 });
    if (k < 1) return false; colle(); return true; }, () => jeter(g));
}
/* Pantin pieges (90) : un pantin la ou tu vises ; 3 s durant, les monstres a 3 cases sont attires vers lui (pas les boss), puis il explose : 2 fois ses degats a 1,5 case
   L'effet : le geste de lancer ; le pantin tombe et se plante dans un nuage de poussiere, un sceau rouge a ses pieds ; un tourbillon rouge tourne au sol jusqu'a
   3 cases, et chaque monstre qu'il tire y est relie par un lien rouge qui palpite a chaque tirage ; le pantin rougeoit de plus en plus, bipe de plus en plus vite,
   gonfle et blanchit juste avant ; l'explosion monte en colonne de feu au-dessus des monstres, avec ses morceaux de bois et de paille */
/* LES DEBRIS DU PANTIN (15/12/2026, « ce serait cool d'avoir des débris du pantin qui volent et qu'on voit au sol pour plus de réalisme », Mathieu) : le vrai pantin se casse,
   chaque morceau (socle, poteau, sac, cordes, bras, tete, cible, paille) part en tournant, noirci par le feu, retombe, rebondit, glisse et reste au sol 8 s, puis s'enfonce */
/* chaque morceau se couche a plat en arrivant au sol (le poteau, les bras et la paille sur le flanc, les cordes et la cible a plat), le plus mince a la verticale */
function couchePieceSB(o) { const t = o.geometry && o.geometry.type, p = o.geometry && o.geometry.parameters || {}, ry = fxAlea() * Math.PI * 2;
  if (t === 'TorusGeometry') o.rotation.set(Math.PI / 2, 0, ry); else if (t === 'CircleGeometry') o.rotation.set(-Math.PI / 2, 0, ry);
  else if (t === 'CylinderGeometry' && p.height > 1.6 * Math.max(p.radiusTop, p.radiusBottom)) o.rotation.set(0, ry, Math.PI / 2); else if (t === 'ConeGeometry') o.rotation.set(0, ry, Math.PI / 2);
  else if (t === 'CylinderGeometry') o.rotation.set(0, ry, 0); else o.rotation.y = ry; }
function epaisseurSB(o) { const t = o.geometry && o.geometry.type, p = o.geometry && o.geometry.parameters || {}, k = Math.abs(o.scale.y) || 1, kx = Math.abs(o.scale.x) || 1;
  if (t === 'TorusGeometry') return p.tube * k + 0.01; if (t === 'CircleGeometry') return 0.015; if (t === 'SphereGeometry' || t === 'IcosahedronGeometry') return p.radius * k;
  if (t === 'CylinderGeometry') return p.height > 1.6 * Math.max(p.radiusTop, p.radiusBottom) ? Math.max(p.radiusTop, p.radiusBottom) * kx : p.height * k / 2; if (t === 'ConeGeometry') return p.radius * kx; return 0.05; }
function debrisPantinSB(m, x0, y0, z0) {
  const c0 = combat, L = []; m.updateMatrixWorld(true); const pieces = []; m.traverse((o) => { if (o.isMesh) pieces.push(o); });
  pieces.forEach((o) => { scene.attach(o); if (o.material && o.material.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.45 + 0.25 * fxAlea()); }
    const b = Math.atan2(o.position.x - x0, o.position.z - z0) + (fxAlea() - 0.5) * 1.2, f = 2.2 + 3.2 * fxAlea();
    o.geometry.computeBoundingSphere(); const r = Math.max(0.03, (o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 0.1) * o.scale.y * 0.5);
    L.push({ o, vx: Math.sin(b) * f, vz: Math.cos(b) * f, vy: 3.5 + 4 * fxAlea(), wx: (fxAlea() - 0.5) * 16, wz: (fxAlea() - 0.5) * 16, r, rPose: epaisseurSB(o), pose: false, s0: o.scale.clone() }); });
  if (m.parent) m.parent.remove(m);
  let t = 0; const fin = () => L.forEach((D) => jeter(D.o));
  effets.push((dt) => { t += dt; if (combat !== c0 || !combat || combat.fin) { fin(); return true; }
    L.forEach((D) => { const o = D.o; if (!D.pose) { D.vy -= 16 * dt; o.position.x += D.vx * dt; o.position.y += D.vy * dt; o.position.z += D.vz * dt; o.rotation.x += D.wx * dt; o.rotation.z += D.wz * dt;
        if (t < 0.6 && fxAlea() < dt * 20) emettre(FX_FUM, 1, { x: o.position.x, y: o.position.y, z: o.position.z, r: 0.05, dv: 0.2, vie: [0.35, 0.6], taille: [0.15, 0.4], c: ['#3a2e26', '#6a5e56'], a: 0.5 }); /* (ils fument en volant) */
        const ys = solA(o.position.x, o.position.z) + D.r; if (o.position.y <= ys && D.vy < 0) { o.position.y = ys; if (D.vy > -2.2) { D.pose = true; couchePieceSB(o); o.position.y = solA(o.position.x, o.position.z) + D.rPose; } else { D.vy *= -0.32; D.vx *= 0.55; D.vz *= 0.55; D.wx *= 0.5; D.wz *= 0.5; poussiere(o.position.x, ys - D.r, o.position.z, 2, 0.3, '#b8a68a'); } } }
      if (t > 8) { const k = Math.min(1, (t - 8) / 0.8); o.scale.copy(D.s0).multiplyScalar(Math.max(0.001, 1 - k)); o.position.y -= dt * 0.25; } });
    if (t > 8.8) { fin(); return true; } return false; });
}
const PANTIN_ROUB = { duree: 3, portee: 3 * S, rayon: 1.5 * S, mult: 2, dist: 5 * S, recharge: 15 };
const FS_TOURBILLON_SB = `uniform vec3 uC; uniform float uT, uA; varying vec2 vP; void main() { float r = length(vP); if (r > 1.0) discard; float an = atan(vP.y, vP.x);
  float bras = smoothstep(0.45, 1.0, sin(an * 4.0 + r * 10.0 + uT * 7.0)); float bord = smoothstep(1.0, 0.86, r) * smoothstep(0.06, 0.3, r);
  gl_FragColor = vec4(uC, (bras * 0.5 + 0.08) * bord * uA); }`;
function pantinRoub(pt) {
  const st = statsPerso(), c0 = combat, q = pointLibre(pt, PANTIN_ROUB.dist), x = q.x, z = q.z, y = solA(x, z); let m = null;
  try { m = fabriquerPoutch(); m.scale.setScalar(0.7); } catch (e) { m = sphere(0.4, '#c9a27a', 1); } m.position.set(x, y, z); m.traverse((o) => { o.raycast = () => {}; }); scene.add(m);
  gesteSB(['lancer_1'], 0.5, { bloque: 0 }); const s0 = m.scale.x;
  pouf(x, y, z, 1.4, '#c9a27a'); onde(x, y + 0.05, z, PANTIN_ROUB.portee, '#ff3b2e', 0.5, 0.7); chiffre('Pantin piégé', new T.Vector3(x, y + 2, z), 'butin'); son('sort');
  const U = { uC: { value: new T.Color('#e8402e') }, uT: { value: 0 }, uA: { value: 0 } }, tour = new T.Mesh(GEO_ONDE_P, new T.ShaderMaterial({ uniforms: U, vertexShader: VS_ONDE, fragmentShader: FS_TOURBILLON_SB, transparent: true, depthWrite: false }));
  tour.position.set(x, y + 0.06, z); tour.scale.setScalar(PANTIN_ROUB.portee); tour.renderOrder = 3; tour.raycast = () => {}; scene.add(tour);
  const sc = sceauSB(0.9, '#ff3b2e', '#ffb07a', 6); sc.position.set(x, y + 0.07, z); const liens = new Map(), A = new T.Vector3(x, y + 0.9, z), B = new T.Vector3();
  let t = 0, tic = 0, bip = 0, pulse = 0; minuteurBase((dt) => { t += dt; tic -= dt; bip -= dt; pulse = Math.max(0, pulse - dt * 4); m.rotation.z = Math.sin(t * 9) * 0.12; const k = t / PANTIN_ROUB.duree;
    const chute = Math.min(1, t / 0.14); m.position.y = y + (1 - chute * chute) * 1.6; if (chute >= 1 && !m.userData.pose) { m.userData.pose = true; poussiere(x, y, z, 10, 1.2, '#cdb89a'); secousse(0.08, 0.15); onde(x, y + 0.05, z, 1.4, '#ffffff', 0.25, 0.7); }
    const enfle = k > 0.88 ? 1 + 0.22 * (k - 0.88) / 0.12 : 1; m.scale.set(s0 * enfle * (1 + 0.06 * pulse), s0 * enfle * (1 - 0.05 * pulse), s0 * enfle * (1 + 0.06 * pulse)); if (k > 0.88) m.rotation.z += Math.sin(t * 70) * 0.06;
    U.uT.value = t; U.uA.value = Math.min(1, t / 0.25) * (0.75 + 0.25 * pulse); sc.rotation.y += dt * 2; sc.userData.roue.rotation.y -= dt * 4; sc.userData.op(Math.min(1, t / 0.15));
    emettre(FX_LUM, 1, { x, y: y + 0.85, z, vie: [0.06, 0.08], taille: [0.6 + 1.0 * k, 0.4], c: k > 0.9 ? ['#ffe0c0', '#ff5a2a'] : ['#ff8a6a', '#ff2a1a'], a: 0.3 + 0.35 * k });
    if (bip <= 0) { bip = 0.42 - 0.32 * k; son('meche'); lueur(new T.Vector3(x, y + 1.3, z), '#ff3b2e', 1.4, 0.15); }
    if (tic <= 0) { tic = 0.3; pulse = 1; monstresActifs().forEach((o) => { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d > PANTIN_ROUB.portee || d < 1.0) return; glisserMonstre(o, o.x + dx / d * Math.min(0.5, d - 0.9), o.z + dz / d * Math.min(0.5, d - 0.9), 0.28);
      if (!liens.has(o) && !o.d.boss && !o.d.demi && !o.ancre) liens.set(o, lienSB('#ffd0c0', '#e2413a', 0.17)); }); }
    liens.forEach((L, o) => { const d = Math.hypot(o.x - x, o.z - z); if (o.etat !== 'actif' || d > PANTIN_ROUB.portee + 0.5) { L.fin(); liens.delete(o); return; } B.set(o.x, o.m.position.y + (o.haut || 1.2) * 0.55, o.z); L.maj(A, B, 0.35, 0.1, t, 0.55 + 0.45 * pulse);
      if (fxAlea() < dt * 10) { const s = fxAlea(); emettre(FX_LUM, 1, { x: B.x + (A.x - B.x) * s, y: B.y + (A.y - B.y) * s + Math.sin(s * Math.PI) * 0.35, z: B.z + (A.z - B.z) * s, v: [(A.x - B.x) * 1.5, 0, (A.z - B.z) * 1.5], vie: [0.18, 0.26], taille: [0.16, 0.03], c: ['#ffffff', '#ff5a3a'], a: 0.9 }); } });
    if (t < PANTIN_ROUB.duree) return false; debrisPantinSB(m, x, y, z); /* (15/12/2026, « ok parfait, fais pareil pour le pantin », Mathieu : l'explosion de la Fleche explosive, plus grosse, a la place de la colonne de feu ; ses morceaux volent et restent au sol, debrisPantinSB) */
    { const R = PANTIN_ROUB.rayon, vc = new T.Vector3(camera.position.x - x, 0, camera.position.z - z).normalize(); if (typeof explosion === 'function' && typeof bouleFeu === 'function') explosion(x + vc.x * 1.1, y, z + vc.z * 1.1, 1.5); else explosionSB(x, y, z, R, { f: 1.5, son: true, bois: true, devant: 1.1 });
      flammesCrocaSB(x, y, z, R); incendieSB(x, y, z, R); flashLumiere(x, y + 0.8, z, '#ff7a1e', 3.5, 7, 0.9); if (typeof eclatsRoche === 'function' && typeof MATS_BOIS !== 'undefined') eclatsRoche(x, y, z, 7, 1.1, MATS_BOIS); } /* (les eclats de bois du pantin) */
    emettre(FX_VIF, 22, { x, y: y + 0.8, z, r: 0.3, dv: 6, haut: true, vie: [0.6, 1.1], taille: [0.12, 0.08], c: ['#f2d98a', '#d8b060', '#a88040'], a: 1, grav: 7, frein: 1.2, vrot: 10, sol: y + 0.03, rebond: 0.2 }); /* (la paille du pantin) */
    monstresActifs().forEach((o) => { if (Math.hypot(o.x - x, o.z - z) <= PANTIN_ROUB.rayon + (o.d.corps || 0.4)) blesser(o, Math.round(st.deg * PANTIN_ROUB.mult), true); }); return true; });
  effets.push(() => { if (combat === c0 && combat && !combat.fin && m.parent) return false; liens.forEach((L) => L.fin()); liens.clear(); jeter(tour, sc); if (m.parent) jeter(m); return true; });
}

/* ---------- la table des sorts ---------- */
const SORTS_BASE = {
  iop: {
    30: { icone: 'sortbase-iop-30', nom: 'Pression', niv: 30, recharge: PRESSION_IOP.recharge, teinte: '#ffb04a', desc: 'Un grand coup d\'épée en arc devant lui : ' + PRESSION_IOP.mult + ' fois ses dégâts à tous les monstres du cône, repoussés d\'une case (pas les boss). Il récupère ' + Math.round(PRESSION_IOP.vol * 100) + ' % des dégâts infligés, ' + Math.round(PRESSION_IOP.volMax * 100) + ' % de sa vie au plus par coup.',
      visee: () => ({ cone: true, ouv: PRESSION_IOP.ouv, portee: PRESSION_IOP.portee, texte: 'Vise : le coup part vers la souris.' }), lancer: (pt) => pressionIop(pt) },
    60: { icone: 'sortbase-iop-60', nom: 'Provocation', niv: 60, recharge: PROVOC_IOP.recharge, teinte: '#e2413a', desc: 'Il crie : les monstres à 3 cases (pas les boss) sont attirés d\'une case vers lui et le prennent pour cible pendant ' + PROVOC_IOP.cible + ' s ; il prend ' + Math.round(PROVOC_IOP.recus * 100) + ' % de dégâts en moins pendant ' + PROVOC_IOP.duree + ' s.',
      lancer: () => provocationIop() },
    90: { icone: 'sortbase-iop-90', nom: 'Concentration', niv: 90, recharge: CONCENTRATION_IOP.recharge, teinte: '#ffe08a', desc: 'Son prochain coup d\'épée fait ' + CONCENTRATION_IOP.mult + ' fois ses dégâts sur ce seul monstre (dans les ' + CONCENTRATION_IOP.duree + ' s). Bon contre les boss.',
      lancer: () => concentrationIopLancer() } },
  cra: {
    30: { icone: 'sortbase-cra-30', nom: 'Saut de recul', niv: 30, recharge: RECUL_CRA.recharge, teinte: '#9fe07a', desc: 'Il tire une flèche sur le monstre le plus proche (' + String(RECUL_CRA.mult).replace('.', ',') + ' fois ses dégâts) et bondit de 2 cases en arrière, pour garder ses distances.',
      lancer: () => sautReculCra() },
    60: { icone: 'sortbase-cra-60', nom: 'Œil de lynx', niv: 60, recharge: LYNX_CRA.recharge, teinte: '#c8ff8a', desc: 'Pendant ' + LYNX_CRA.duree + ' s, il tire ' + Math.round((LYNX_CRA.cadence - 1) * 100) + ' % plus vite et ' + (LYNX_CRA.portee / S) + ' case' + (LYNX_CRA.portee / S > 1 ? 's' : '') + ' plus loin.',
      lancer: () => oeilLynxCra() },
    90: { icone: 'sortbase-cra-90', nom: 'Flèche explosive', niv: 90, recharge: EXPLOSIVE_CRA.recharge, teinte: '#ff8a2e', desc: 'Elle vise d\'elle-même le plus gros groupe de monstres à portée (' + EXPLOSIVE_CRA.portee / S + ' cases de plus que tes flèches) et explose : ' + String(EXPLOSIVE_CRA.mult).replace('.', ',') + ' fois tes dégâts sur le monstre touché, et ' + EXPLOSIVE_CRA.autour + ' fois à ceux qui l\'entourent (' + String(EXPLOSIVE_CRA.rayon / S).replace('.', ',') + ' case).',
      visee: () => ({ rayon: 0.75, portee: statsPerso().portee + EXPLOSIVE_CRA.portee }), lancer: (pt) => flecheExplosiveCra(pt) } },
  osa: {
    30: { icone: 'sortbase-osa-30', nom: 'Nuée de Tofus', niv: 30, recharge: NUEE_OSA.recharge, teinte: '#f2d24a', desc: 'Invocation : ' + NUEE_OSA.n + ' Tofus sortent de sa besace pendant ' + NUEE_OSA.duree + ' s et chassent chacun un monstre autour de lui (5 cases). Ensemble, ils frappent autant que le Bouftou, mais sur plusieurs monstres ; pas de Meute avec eux.',
      lancer: () => nueeTofus() },
    60: { icone: 'sortbase-osa-60', nom: 'Échange', niv: 60, recharge: ECHANGE_OSA.recharge, teinte: '#b48cff', desc: 'Il prend la place de son invocation la plus proche. Elle pousse un cri : les monstres à 2,5 cases d\'elle sont attirés d\'une case vers elle (pas les boss).',
      refus: () => (combat && invocsEchange(combat).length ? '' : 'Invoque d\'abord : l\'Échange se fait avec une de tes invocations.'), lancer: () => echangeOsa() },
    90: { icone: 'sortbase-osa-90-chafers', nom: 'Garde de Chafers', niv: 90, recharge: CHAFERS_OSA.recharge, teinte: '#d8ccb0', desc: 'Invocation : deux Chafers Fantassins sortent de terre à ses côtés pendant ' + CHAFERS_OSA.duree + ' s et vont chacun au contact d\'un monstre (6 cases autour de lui). Toutes les ' + CHAFERS_OSA.bouclier + ' s, un coup de bouclier sonne leur cible. Ensemble, 10 % de dégâts de moins que le Bouftou, mais leur bouclier sonne ; pas de Meute avec eux.',
      lancer: () => gardeChafers() } },
  roub: {
    30: { icone: 'sortbase-roub-30', nom: 'Rafale', niv: 30, recharge: RAFALE_ROUB.recharge, teinte: '#ffb04a', desc: RAFALE_ROUB.balles + ' tirs ultra rapides en ligne droite, chacun sur le premier monstre de la ligne (' + String(RAFALE_ROUB.part).replace('.', ',') + ' fois ses dégâts).',
      visee: () => ({ ligne: true, largeur: 0.5, portee: RAFALE_ROUB.portee }), lancer: (pt) => rafaleRoub(pt) },
    60: { icone: 'sortbase-roub-60', nom: 'Semtex', niv: 60, recharge: SEMTEX_ROUB.recharge, teinte: '#ff3b2e', desc: 'Une charge collée au monstre visé, qui explose ' + SEMTEX_ROUB.meche + ' s plus tard : ' + SEMTEX_ROUB.mult + ' fois ses dégâts sur lui et sur tous ceux à 1 case de lui.',
      visee: () => ({ rayon: 0.75, portee: ROUB.portee + S }), lancer: (pt) => semtexRoub(pt) },
    90: { icone: 'sortbase-roub-90', nom: 'Pantin piégé', niv: 90, recharge: PANTIN_ROUB.recharge, teinte: '#c9a27a', desc: 'Un pantin là où tu vises : pendant ' + PANTIN_ROUB.duree + ' s, il attire les monstres à 3 cases (pas les boss), puis explose : ' + PANTIN_ROUB.mult + ' fois ses dégâts à 1,5 case.',
      visee: () => ({ rayon: PANTIN_ROUB.rayon, portee: PANTIN_ROUB.dist, libre: true }), lancer: (pt) => pantinRoub(pt) } },
};

/* ---------- UN SEUL SORT EQUIPE, COMME L'ULTI (15/12/2026, « les sorts, tu dois les faire un peu comme les ultis. Tu sais, genre, sur ulti, tu fais voir ou
   changer d'ulti ou changer de sort. Ouais, changer de sort, c'est bien et tu vois les différents sorts avec, ce qu'ils font », puis au formulaire « Un seul sort
   équipé », Mathieu) : S_.sortB (30, 60 ou 90 ; rien : le sort de la classe). Le bouton du sort lance celui qu'on a pris (BOUTONS_SORT.sort renvoie a b30, b60
   ou b90), les trois boutons en plus restent caches (majBoutonsBase, 22-sorts.js). On en change dans la fiche du perso, gratuitement, hors combat. ---------- */
const sortChoisi = () => { const n = S_ && S_.sortB; return n && sortBase(n) ? n : null; };
{ const B0 = BOUTONS_SORT.sort, aucun = { dispo: true, refus: '' }; if (window.sourceSortClasse) B0.tirer = sourceSortClasse(B0.tirer); /* (le nom du sort de classe dans le bilan, pour toutes les classes) */
  ['dispo', 'refus', 'visee', 'tirer'].forEach((k) => { const f = B0[k]; B0[k] = function () { const n = sortChoisi(), B = n ? BOUTONS_SORT['b' + n] : null; const g = B ? B[k] : f, ici = B || this;
    return g ? g.apply(ici, arguments) : aucun[k]; }; });
  Object.defineProperty(B0, 'cd', { configurable: true, get: () => { const n = sortChoisi(); return n ? 'cdB' + n : 'cdSort'; } }); } /* (la recharge lue par le doigt, la manette et le clavier) */
const icoSortClasseSB = () => { const m = modeleIcones(classeDe(), S_.perso.look); return ICONES_3D.has('sort3d-' + m + '-sort') ? icone3d('sort3d-' + m + '-sort') : ico('sort-' + m + '-sort'); };
function boutonsSortSB() { const l = NIV_ESSAI || niveau(S_.xp), ouvert = l >= RANGS_BASE[0];
  return '<div class="act' + (ouvert ? ' duo' : '') + '"><button class="btn discret" data-voir-sorts>Voir</button>' + (ouvert ? '<button class="btn kamas" data-voir-sorts>Changer de sort</button>' : '') + '</div>'; }
function ligneSortChoisi(lg) { /* la ligne « Sort » de la fiche (25-interface.js) : le sort pris, et les boutons Voir et Changer de sort */
  if (!sortsBaseActifs() || !SORTS_BASE[classeDe()]) return lg; const n = sortChoisi();
  if (!n) return lg.replace(/<div><\/div><\/div>$/, boutonsSortSB() + '</div>'); const S = sortBase(n);
  return '<div class="art"><span class="pic img trois-d"><img src="assets/icones/' + S.icone + '.png?v=' + VERSION_MODELES + '" alt=""></span><div><b>Sort : ' + S.nom + '</b><div class="desc">' + S.desc + ' Recharge ' + S.recharge + ' s.</div></div>' + boutonsSortSB() + '</div>'; }
function ouvrirSortsChoix() {
  const cl = CLASSES.find((c) => c.id === classeDe()), L = SORTS_BASE[classeDe()], l = NIV_ESSAI || niveau(S_.xp), pris = String(sortChoisi() || 'classe'), [, sc] = SORTS[classeDe()], E = enBref(classeDe()); /* (String : le sort pris est un nombre, les cartes portent du texte ; sans ca, aucune carte ne se disait prise, « les boutons sont tous les mêmes », Mathieu, 15/12/2026) */
  const act = (id, niv) => '<div class="act">' + (pris === id ? '<span class="sb-equipe">✓ Équipé</span>' : niv && !nivSortOk(niv) ? '<span class="cadenas">' + picto('cadenas', '#a3957a') + 'Niveau ' + niv + '</span>' : '<button class="btn kamas" data-prendre-sort="' + id + '">Prendre</button>') + '</div>';
  const carte = (pic, nom, desc, id, niv) => '<div class="art' + (niv && !nivSortOk(niv) ? ' verrou' : '') + (pris === id ? ' sb-pris' : '') + '">' + pic + '<div><b>' + nom + (id === 'classe' ? '' : ' <small style="opacity:.7">(niveau ' + niv + ')</small>') + '</b><div class="desc">' + desc.replace(/ ([:%;!?])/g, '\u00a0$1').replace(/(\d) (s|fois|cases?|monstres?)\b/g, '$1\u00a0$2') + '</div></div>' + act(id, niv) + '</div>'; /* (jamais un « % » ni un « : » seul en debut de ligne, 24/12/2026) */
  ouvrirModale('sorts-choix', entete('Les sorts du ' + cl.nom) + '<p style="font-size:.8rem;font-weight:600;margin:0 0 6px">Un seul sort à la fois, sur ton bouton de sort. Tu en changes quand tu veux, gratuitement, hors combat. Les autres se débloquent aux niveaux ' + (L[120] ? '30, 60, 90 et 120' : '30, 60 et 90') + '.</p><div class="fp-sorts">' +
    carte(icoSortClasseSB(), sc[0], sc[1] + (E.passifSort && sc[1].indexOf(E.passifSort.slice(0, 30)) < 0 ? ' ' + E.passifSort.charAt(0).toUpperCase() + E.passifSort.slice(1) + '.' : ''), 'classe', 0) +
    RANGS_BASE.map((n) => { const S = L[n]; return S ? carte('<span class="pic img trois-d"><img src="assets/icones/' + S.icone + '.png?v=' + VERSION_MODELES + '" alt=""></span>', S.nom, S.desc + ' Recharge ' + S.recharge + ' s.', String(n), n) : ''; }).join('') + '</div>');
}
function prendreSortB(id) {
  if (combat && !combat.fin && !combat.entrainement) { toast('Tu changes de sort hors combat (ou à l\'entraînement au Poutch).'); return; } /* (15/12/2026, « qu'on puisse aussi changer de sort en étant au poutch », Mathieu) */
  const n = id === 'classe' ? null : +id; if (n && !(SORTS_BASE[classeDe()] && SORTS_BASE[classeDe()][n] && nivSortOk(n))) return;
  S_.sortB = n; sauver(); son('sort'); toast((n ? SORTS_BASE[classeDe()][n].nom : SORTS[classeDe()][1][0]) + ' est ton sort.', 'or'); if (combat && !n) iconeSortClasseSB(); ouvrirSortsChoix();
}
/* le bouton du sort reprend l'icone du sort de classe (comme au debut d'un combat, 21-combat.js) quand on y revient a l'entrainement */
function iconeSortClasseSB() { const r = $('sort-rond'); if (!r) return; const cl = CLASSES.find((c) => c.id === classeDe()), mi = modeleIcones(classeDe(), S_.perso.look), m3 = 'sort3d-' + mi + '-sort';
  r.innerHTML = (ICONES_3D.has(m3) ? '<img class="trois-d" src="assets/icones/' + m3 + '.png?v=' + VERSION_MODELES + (typeof V_ICONES_3D !== 'undefined' ? V_ICONES_3D : '') + '" alt="">' : '<img src="assets/icones/btn-sort-' + mi + '.png?v=' + VERSION_MODELES + '" alt="">') + '<span>' + cl.sort + '</span>'; }
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-voir-sorts], [data-prendre-sort]'); if (!b || b.disabled) return;
  if (b.hasAttribute('data-voir-sorts')) ouvrirSortsChoix(); else prendreSortB(b.dataset.prendreSort); });

/* LE CRI DE L'OURS DEVIENT UN 4E ULTI DE L'OSAMODAS (15/12/2026, « ok tu peux faire une nouvelle invocation à l'osa dans son kit de sort aussi ? cri de l'ours ou autre on va le
   mettre en ulti à la place », puis « Cri de l'ours devient un 4eme ulti », Mathieu) : avec la refonte des persos (meme verrou que les sorts de base), l'Osamodas a quatre
   ultis au choix ; le Cri de l'ours part sur place, recharge de l'ulti. Ceux qui ont debloque les ultis l'ont aussi. Le sort du niveau 90 devient une nouvelle invocation. */
const ultiCriIci = () => sortsBaseActifs() && classeDe() === 'osa';
ULTIS.cri = { nom: { iop: 'Cri de l\'ours', cra: 'Cri de l\'ours', osa: 'Cri de l\'ours', roub: 'Cri de l\'ours' }, genre: 'Soutien', teinte: '#c9873a',
  desc: 'Il rugit, l\'esprit de l\'ours derrière lui : pendant ' + CRI_OURS.duree + ' s, ses invocations frappent 30 % plus fort et 15 % plus vite, et lui et ses alliés du labo font ' + Math.round((CRI_OURS.deg - 1) * 100) + ' % de dégâts en plus.',
  chiffres: () => ['invocations +30 %', '+' + Math.round((CRI_OURS.deg - 1) * 100) + ' % de dégâts', CRI_OURS.duree + ' s'] };
{ const V0 = BOUTONS_SORT.ulti.visee; BOUTONS_SORT.ulti.visee = function () { if (S_.ulti === 'cri') return { quoi: 'ulti', id: 'cri', instant: true, teinte: ULTIS.cri.teinte }; return V0.apply(this, arguments); }; }
{ const eu = executerUlti; executerUlti = function (id) { if (id === 'cri') { if (combat && !combat.fin) { combat.cdUlti = rechargeUlti(); toast(nomUlti('cri') + ' !', 'or'); criOurs(); } return; } return eu.apply(this, arguments); }; }

/* LES RETOUCHES DU 15/12/2026 SUR LE COMPTE DE MATHIEU SEULEMENT (« on est d'accord que toutes les modifs de sort etc sont pas push pour les joueurs ? », puis « Oui, sur mon
   compte », Mathieu) : la Cawotte geante du Iop (sort Wabbit) et les 4 Cawottes chercheuses du Cra (22-sorts.js, cc2Actif), le souffle de dragon de Crocabulia et du Dragonnet,
   l'icone du Poutch (25-interface.js) ; ici, le sort du Iop et les textes de l'arme. A la sortie de la refonte : CARTES_CLASSES.tous = true, rien d'autre a faire. */
if (sortsBaseActifs()) {
  try { SORTS_LEG.wa.parClasse.iop = { nom: 'Cawotte géante', recharge: 13, portee: 5, zone: 4 }; } catch (e) { /* rien */ }
  try { const Lw = LEGENDAIRES.find((L) => L.cle === 'wa'); if (Lw && Lw.pouvoirs) { Lw.pouvoirs.epee = 'Sort Cawotte géante (touche 4) : une cawotte géante sort de terre là où tu vises et reste 8 s ; dans sa zone (2 cases), toi et tes alliés reprenez 2 % de votre vie max par seconde. Recharge 13 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.'; Lw.pouvoirs.arc = 'Sort Cawottes chercheuses (touche 4) : sans viser, tu tires en l\'air et quatre cawottes retombent chacune sur un monstre différent, jusqu\'à 8 cases de toi (s\'il y en a moins, elles se les partagent, deux au plus sur le même), 2 fois tes dégâts chacune. Recharge 13 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.';
    /* (18/12/2026, Mathieu : l'Epee du Wa Wabbit disait encore « Pluie de cawottes » : l'arme copie son texte a sa creation, 03-equipements.js, on le reporte ici) */
    ['epee', 'arc'].forEach((t) => { const o = OBJETS['leg-wa-' + t]; if (o) o.pouvoir = Lw.pouvoirs[t]; }); } } catch (e) { /* rien */ }
}

/* LE BOUFTOU ROYAL DE LA COURONNE, POUR L'OSAMODAS (15/12/2026, « la légende bouftou royal, fais en sorte que ça invoque le bouf royal refait pour l'osa, et que le
   bouftou royal pareil adopte les couleurs de son invocateur », Mathieu ; sur son compte, avec la refonte) : le Royal refait (bouftou.js, OPTIONS_ROYAL) aux couleurs
   de l'Osamodas qui l'invoque (ses cornes et la bande de ses sabots, couleursBouftouOsa de traces/perso-v2/bouftou-osa.js, comme son Bouftou), un gabarit par jeu de
   couleurs ; et sans Bouftou sur le terrain (avec un seul sort equipe, il a pu prendre la Nuee ou les Chafers), la Couronne en invoque un, qui devient Royal aussitot */
function royalAuxCouleursSB() {
  const c = typeof window.couleursBouftouOsa === 'function' ? window.couleursBouftouOsa() : {}, o = Object.assign({}, window.OPTIONS_ROYAL || { royal: true });
  if (c.cornes) o.cornes = c.cornes; if (c.bande) o.bande = c.bande;
  return copieGabarit('royalOsa' + (o.cornes || '') + (o.bande || ''), () => { const b = fusionnerBouftou(creerBouftou(T, mailleVive, o)); b.updateMatrixWorld(true); const h = new T.Box3().setFromObject(b).getSize(new T.Vector3()).y || 1; return emballerBouftou(b, 2.7 / h); });
}
if (sortsBaseActifs() && typeof bouftouRoyalOsa === 'function') { const broSB = bouftouRoyalOsa;
  bouftouRoyalOsa = function () { const c = combat; if (c && !c.fin && !c.invoc && typeof invoquer === 'function') { const pp = paysanMesh.position, a = paysanMesh.rotation.y, p = pointLibre({ x: pp.x + Math.sin(a) * 1.5, z: pp.z + Math.cos(a) * 1.5 }, 3);
      try { invoquer(p); } catch (e) { /* rien */ } } return broSB.apply(this, arguments); }; }

/* LA BARRE DU MODE TEST (15/12/2026, « change-moi la barre violette en mode test, elle se superpose avec les sorts pour les lancer, c'est trop chiant, et rajoute le
   poutch aussi dans la barre que ce soit simple d'accès, et qu'on puisse aussi changer de sort en étant au poutch », Mathieu) : elle passe en colonne sur le bord gauche
   (css/jeu.css), avec deux boutons de plus : « Poutch » (l'entrainement, meme en plein combat : le combat s'arrete net) et « Sorts » (la fenetre des sorts) */
if (typeof bandeauTest === 'function') { const btSB = bandeauTest; bandeauTest = function () { btSB.apply(this, arguments); const b = document.getElementById('bandeau-test'); if (!b || b.querySelector('[data-test-poutch]')) return;
  const ap = b.querySelector('[data-test="pv"]') || b.querySelector('[data-test="relancer"]'), f = document.createElement('span'); f.className = 'bt-extra';
  f.innerHTML = '<button class="btn mini" data-test-poutch>Poutch</button>' + (sortsBaseActifs() ? '<button class="btn mini" data-test-sorts>Sorts</button>' : '');
  if (ap && ap.nextSibling) b.insertBefore(f, ap.nextSibling); else b.appendChild(f); }; }
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-test-poutch], [data-test-sorts]'); if (!b) return;
  if (b.hasAttribute('data-test-sorts')) { ouvrirSortsChoix(); return; }
  if (combat && combat.entrainement) { toast('Tu es déjà au Poutch.'); return; } if (combat) nettoyerCombat(combat, true); if (typeof vieAuMax === 'function') vieAuMax(); partirEntrainement(); });

/* ---------- LA RESURRECTION DU CHAFER (Iop, compte de Mathieu) ----------
   (15/12/2026, « Chafer legendaire sur Iop : vous mourez, apres 2 secondes vous ramene a la vie avec 15 % de vos PV max, un peu le meme principe que la reanimation
   dans le labo ; pendant qu'on est mort ca retire 8 s de recharge a nos sorts, comme ca quand on revient a la vie on a peut-etre des sorts de prets pour s'en
   sortir », puis « la coiffe a 60 secondes de recharge », Mathieu) : sur le Iop, le Heaume du Chafer Cuirasse perd sa Lance d'os pour un passif, la Resurrection.
   Quand sa vie tombe a 0 et que la Resurrection est prete : il reste a terre 2 s (plus rien ne l'atteint, il ne bouge pas, ses autres sorts se rechargent de 8 s
   pendant ce temps), puis il se releve a 15 % de sa vie, 1 s intouchable. Recharge 60 s, affichee sur le bouton de la coiffe ; appuyer dessus dit juste ou elle
   en est. Ses deux autres effets (10 % de degats en moins, 10 % renvoyes au corps a corps) restent. Sur le compte de Mathieu (AP_ICI) */
const RESU_IOP = { nom: 'Résurrection', teinte: '#e8dcc0', recharge: 60, instant: true, mort: 2, vie: 0.15, cd: 8, apres: 1 };
const resuIopIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'iop'; } catch (e) { return false; } };
/* (le getter de SORTS_LEG.chafer.parClasse est pose plus bas, avec le Rappel de l'Osamodas) */
{ const o = OBJETS['leg-chafer']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (resuIopIci() ? 'Résurrection (passif, recharge ' + RESU_IOP.recharge + ' s) : quand tu meurs, tu restes à terre ' + RESU_IOP.mort + ' s, puis tu te relèves avec ' + Math.round(RESU_IOP.vie * 100) + ' % de ta vie. Pendant ces ' + RESU_IOP.mort + ' s, tes autres sorts se rechargent de ' + RESU_IOP.cd + ' s. Et tu prends 10 % de dégâts en moins, et tu renvoies 10 % des coups reçus au corps à corps.' : lire.call(o)), enumerable: true, configurable: true }); } }
const empResuIop = () => (legDe('coiffe') === 'chafer' ? 'coiffe' : legDe('arme') === 'chafer' ? 'arme' : null);
function resurrectionIop() {
  const c = combat; if (!c || c.fin || !resuIopIci() || !paysanMesh) return false; const emp = empResuIop(); if (!emp) return false; const kc = cdLeg(emp); if (c[kc] > 0) return false;
  const R = RESU_IOP, pp = paysanMesh.position, x0 = pp.x, z0 = pp.z, y0 = solA(x0, z0); c[kc] = R.recharge; c.resuT = R.mort; c.pv = 0; chemin = []; arrivee = null;
  paysanMesh.rotation.z = Math.PI / 2.2; poussiere(x0, y0, z0, 8, 0.8, '#b8ab94'); onde(x0, y0 + 0.05, z0, 1.6, '#e8dcc0', 0.5, 0.7); toast('Résurrection : tu te relèves dans ' + R.mort + ' s…', 'or');
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c || c.fin) { paysanMesh.rotation.z = 0; c.resuT = 0; return true; }
    c.resuT -= dt; c.pv = 0; chemin = []; arrivee = null; pp.x = x0; pp.z = z0; c.cdAttaque = Math.max(c.cdAttaque || 0, 0.3); paysanMesh.rotation.z = Math.PI / 2.2;
    const r = dt * R.cd / R.mort; ['cdSort', 'cdUlti', 'cdLegA', 'cdLegC', 'cdB30', 'cdB60', 'cdB90', 'cdB120'].forEach((k) => { if (k !== kc && c[k] > 0) c[k] = Math.max(0, c[k] - r); }); /* (8 s de recharge en moins sur ses autres sorts, etales sur les 2 s) */
    if (fxAlea() < dt * 14) emettre(FX_LUM, 1, { x: x0 + (fxAlea() - 0.5) * 0.8, y: y0 + 0.2, z: z0 + (fxAlea() - 0.5) * 0.8, v: [0, 1.4, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.18, 0.03], c: ['#fff6e0', '#e8dcc0'], a: 0.9, frein: 0.6 }); /* (des feux follets d'os qui montent de lui) */
    if (c.resuT > 0) return false;
    paysanMesh.rotation.z = 0; const pv = Math.max(1, Math.round(c.pvMax * Math.min(1, R.vie * mxLegPorte('chafer')))); c.pv = pv; c.resuGrace = R.apres; { let g = R.apres; effets.push((dt2) => { g -= dt2; c.resuGrace = Math.max(0, g); return g <= 0 || combat !== c; }); } if (c.st) c.st.soins += pv; /* (1 s intouchable, a part de son invincibilite : la fin de celle-ci lui donne l'elan de son ulti) */
    flashLumiere(x0, y0 + 1.2, z0, '#fff3d8', 3, 7, 0.5); onde(x0, y0 + 0.05, z0, 2.2, '#fff3d8', 0.4, 0.9); onde(x0, y0 + 0.05, z0, 1.6, '#e8dcc0', 0.6, 0.7, true); secousse(0.12, 0.25);
    emettre(FX_LUM, 30, { x: x0, y: y0 + 0.2, z: z0, r: 0.5, v: [0, 6, 0], dv: 1.2, vie: [0.4, 0.8], taille: [0.25, 0.04], c: ['#ffffff', '#fff3d8', '#e8dcc0'], a: 1, frein: 1.2, etire: 0.03 }); /* (une colonne de lumiere pale) */
    if (typeof eclatsRoche === 'function' && typeof MATS_OS !== 'undefined') eclatsRoche(x0, y0, z0, 8, 0.9, MATS_OS);
    chiffre('+' + pv, new T.Vector3(x0, y0 + 1.9, z0), 'soin'); chiffre('Résurrection !', new T.Vector3(x0, y0 + 2.5, z0), 'gros'); if (typeof majCombatHud === 'function') majCombatHud(); return true; });
  return true;
}
{ const patR = persoATerre; persoATerre = function () { const c = combat; if (c && c.resuT > 0) return; if (resurrectionIop()) return; return patR.apply(this, arguments); }; }
{ const bpR = blesserPerso; blesserPerso = function () { if (combat && (combat.resuT > 0 || combat.resuGrace > 0)) return; return bpR.apply(this, arguments); }; } /* (a terre pendant la Resurrection : plus rien ne l'atteint) */
{ const exR = executerLeg; executerLeg = function (emp) { if (resuIopIci() && legDe(emp) === 'chafer') { const c = combat, r = c ? c[cdLeg(emp)] || 0 : 0; toast(r > 0 ? 'Résurrection : prête dans ' + Math.ceil(r) + ' s.' : 'Résurrection : passif, elle te relève toute seule quand tu meurs.', 'or'); return; }
  return exR.apply(this, arguments); }; }

/* ---------- LA COLERE LANCEE DE LOIN (Iop, compte de Mathieu) ----------
   (15/12/2026, « quand je lance la Colere et que je ne suis pas au contact du monstre, ca ne me fait pas courir sur le monstre pour lancer le sort ; et si je clique
   avec la souris, ca me fait courir sur l'ennemi mais ca ne lance pas le sort », Mathieu) : un monstre vise trop loin n'est plus refuse ; le Iop court vers lui et
   la Colere part des qu'il est a portee. Elle est abandonnee s'il marche lui-meme (clavier, manette, clic au sol), si le monstre meurt, ou au bout de 6 s.
   Sur le compte de Mathieu (AP_ICI) */
const COLERE_COURSE = { max: 6 };
{ const B = BOUTONS_SORT.ulti, tir0 = B.tirer;
  B.tirer = function (v, pt) {
    if (!(v && v.id === 'mono' && typeof AP_ICI !== 'undefined' && AP_ICI && classeDe() === 'iop')) return tir0.apply(this, arguments);
    const m = monstreVise(pt, 2.2), c = combat; if (!m || !c) return tir0.apply(this, arguments);
    const pp = paysanMesh.position; if (Math.hypot(m.x - pp.x, m.z - pp.z) <= porteeMono()) return tir0.apply(this, arguments);
    annulerVisee(); cibler(m.id); chemin = []; arrivee = null; const jeton = {}; c.colereCourse = jeton; let t = 0;
    { const q = m.m ? m.m.position.clone() : new T.Vector3(m.x, 0, m.z); q.y += (m.haut || 2) + 0.6; chiffre('Colère !', q, 'gros'); }
    effets.push((dt) => { t += dt; if (combat !== c || c.fin || c.colereCourse !== jeton) return true;
      const fini = () => { if (c.colereCourse === jeton) c.colereCourse = null; return true; };
      if (m.etat !== 'actif' || t > COLERE_COURSE.max || c.ordre || (dg && dg.joy) || (typeof manetteEnJeu === 'function' && manetteEnJeu() && typeof mnEtat !== 'undefined' && mnEtat.marche)) return fini(); /* (il reprend la main, ou plus de cible) */
      if (c.cdUlti > 0 || c.resuT > 0) return false;
      if (c.cible !== m) { c.cible = m; c.ordre = false; c.tenir = false; } /* (il garde ce monstre pour cible : majPerso court vers lui) */
      const p = paysanMesh.position; if (Math.hypot(m.x - p.x, m.z - p.z) > porteeMono()) return false;
      if (c.st) c.st.sorts++; executerUlti('mono', m); return fini(); });
    return; };
}

/* ---------- LE RAPPEL DU CHAFER (Osamodas, compte de Mathieu) ----------
   (15/12/2026, « pour la coiffe Chafer de l'Osa, on peut faire en sorte que ca ramene a la vie la derniere invocation qu'on a posee ? quitte a avoir le Bouftou qui
   tape (sort classique) plus le Chafer qui reinvoque le Bouftou qu'on a pose precedemment », Mathieu) : sur l'Osamodas, le Heaume du Chafer Cuirasse perd sa Lance
   d'os pour le Rappel : il refait la derniere invocation posee (Bouftou, Dragonnet, Bouture, Lapino, Craqueboule), la ou l'on vise, EN PLUS de celle qui est deja
   la (une copie dans une case a part, mise a jour en echangeant les cases le temps de son tour). Une seule copie a la fois : un nouveau Rappel renvoie l'ancienne.
   Recharge RAPPEL_OSA.recharge (20 s, choix par defaut). Elle compte pour la Force du nombre. Sur le compte de Mathieu (AP_ICI) */
const RAPPEL_OSA = { nom: 'Rappel', teinte: '#e8dcc0', recharge: 20, portee: 10, zone: 1.4 };
const rappelOsaIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'osa'; } catch (e) { return false; } };
{ const L = SORTS_LEG.chafer; if (L) Object.defineProperty(L, 'parClasse', { get: () => { if (!(typeof AP_ICI !== 'undefined' && AP_ICI)) return undefined; const cl = (() => { try { return classeDe(); } catch (e) { return ''; } })();
    return { iop: resuIopIci() ? RESU_IOP : {}, osa: RAPPEL_OSA, cra: LANCE_CRA, [cl]: cl === 'iop' ? (resuIopIci() ? RESU_IOP : {}) : cl === 'osa' ? RAPPEL_OSA : cl === 'cra' ? LANCE_CRA : {} }; }, enumerable: true, configurable: true }); } /* (les autres classes : {} = la Lance d'os de base) */
{ const o = OBJETS['leg-chafer']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (rappelOsaIci() ? 'Sort Rappel (touche 3) : tu refais ta dernière invocation posée (Bouftou, Dragonnet, Bouture, Lapino ou Craqueboule) là où tu vises, en plus de celle qui est déjà là. Une seule copie à la fois. Recharge ' + RAPPEL_OSA.recharge + ' s. Et tu prends 10 % de dégâts en moins, et tu renvoies 10 % des coups reçus au corps à corps.' : lire.call(o)), enumerable: true, configurable: true }); } }
const RAPPEL_TYPES = { invoc: { nom: 'Bouftou', maj: () => majInvoc }, dragonnet: { nom: 'Dragonnet', maj: () => majDragonnet }, bouture: { nom: 'Bouture', maj: () => majBouture }, lapino: { nom: 'Lapino', maj: () => majLapino }, craqboule: { nom: 'Craqueboule', maj: () => majCraqboule } };
let enRappelOsa = false;
[['invoquer', 'invoc'], ['dragonnet', 'dragonnet'], ['boutureOsa', 'bouture'], ['lapinoOsa', 'lapino'], ['craqbouleOsa', 'craqboule']].forEach(([nom, k]) => { const f0 = window[nom]; if (typeof f0 !== 'function') return;
  window[nom] = function () { const c = combat; if (c && !enRappelOsa) { try { if (classeDe() === 'osa') c.derniereInvoc = { k, f: nom, S: arguments[2], M0: arguments[3] }; } catch (e) { /* rien */ } } return f0.apply(this, arguments); }; }); /* (on note la derniere invocation posee) */
function rappelOsa(pt) {
  const c = combat, D = c && c.derniereInvoc; if (!D) return false; const k = D.k, f = window[D.f]; if (typeof f !== 'function') return false;
  (c.copiesRappel || []).forEach((q) => { q.o.vie = 0; }); /* (l'ancienne copie s'en va a son prochain tour) */
  const stash = c[k]; c[k] = null; enRappelOsa = true; let neuf = null;
  try { f(pt, statsPerso(), D.S, D.M0); neuf = c[k]; } catch (e) { console.error(e); } finally { enRappelOsa = false; c[k] = stash; }
  if (!neuf) return false; (c.copiesRappel = c.copiesRappel || []).push({ k, o: neuf });
  const p = neuf.m ? neuf.m.position : new T.Vector3(neuf.x || 0, 0, neuf.z || 0); chiffre('Rappel : ' + RAPPEL_TYPES[k].nom, new T.Vector3(p.x, (p.y || 0) + 2.6, p.z), 'gros');
  onde(p.x, (p.y || 0) + 0.05, p.z, 1.6, '#e8dcc0', 0.5, 0.7); if (typeof eclatsRoche === 'function' && typeof MATS_OS !== 'undefined') eclatsRoche(p.x, p.y || 0, p.z, 8, 0.9, MATS_OS); return true;
}
function majCopiesRappel(dt) { const c = combat; if (!c || !c.copiesRappel || !c.copiesRappel.length) return;
  c.copiesRappel = c.copiesRappel.filter((q) => { const T0 = RAPPEL_TYPES[q.k], maj = T0 && T0.maj(); if (typeof maj !== 'function') return false; const save = c[q.k]; c[q.k] = q.o; let reste = true;
    try { maj(dt); reste = c[q.k] === q.o; } catch (e) { console.error(e); reste = false; } finally { c[q.k] = save; } return reste; }); }
{ const mCGr = majCawotteGeante; majCawotteGeante = function (dt) { const r = mCGr.apply(this, arguments); majCopiesRappel(dt); return r; }; }
{ const nCr = nettoyerCombat; nettoyerCombat = function (c) { try { (c && c.copiesRappel || []).forEach((q) => { const save = c[q.k]; c[q.k] = q.o; try { if (q.k === 'lapino') finLapino(c, true); else if (q.k === 'craqboule') finCraqboule(c, true); else if (q.k === 'dragonnet') finDragonnet(c); else { if (q.o.m) jeter(q.o.m); if (q.o.barre) q.o.barre.remove(); } } catch (e) { /* rien */ } c[q.k] = save; }); if (c) c.copiesRappel = []; } catch (e) { /* rien */ } return nCr.apply(this, arguments); }; }
INVOCS_NOMBRE.push((c) => (c.copiesRappel || []).some((q) => q.o && (q.o.m || q.o.M) && q.o.vie > 0)); /* (la copie compte pour la Force du nombre) */
{ const exO = executerLeg; executerLeg = function (emp, pt, compter) { if (rappelOsaIci() && legDe(emp) === 'chafer') { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    if (!c.derniereInvoc) { const q = paysanMesh.position.clone(); q.y += 2.1; chiffre('Pose d\'abord une invocation', q, 'vol'); return; }
    if (!rappelOsa(pt || { x: paysanMesh.position.x, z: paysanMesh.position.z })) return; c[cdLeg(emp)] = RAPPEL_OSA.recharge; if (compter && c.st) c.st.sorts++; son('sort'); return; }
  return exO.apply(this, arguments); }; }

/* ---------- LA HACHE DU BWORKER REFAITE (compte de Mathieu) ----------
   (15/12/2026, « la hache actuelle faut la refaire, elle ressemble a rien », Mathieu) : une vraie hache de Bworker, trapue et lisible de loin : grosse lame en
   croissant au fil clair, pique au dos, collier de fer rive d'or, manche de bois aux bandes de cuir, pommeau de fer, ruban rouge noue sous la tete. Modelee ici
   (formes simples, contour du jeu). Le manche suit l'axe y, la lame part vers +x, le centre du groupe est a peu pres son centre de gravite (pour tournoyer) */
function modeleHacheIop() {
  const g = new T.Group(), H = new T.Group(); g.add(H); H.position.y = 0.28;
  const ext = (sh, prof, c) => { const geo = new T.ExtrudeGeometry(sh, { depth: prof, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1, curveSegments: 10 }); geo.translate(0, 0, -prof / 2); return maille(geo, c, { flatShading: true }); };
  const lame = new T.Shape(); lame.moveTo(0.06, 0.15); lame.quadraticCurveTo(0.27, 0.2, 0.5, 0.45); lame.quadraticCurveTo(0.82, 0.04, 0.6, -0.42); lame.quadraticCurveTo(0.33, -0.22, 0.06, -0.12); lame.lineTo(0.06, 0.15);
  H.add(ext(lame, 0.07, '#a9b4bf'));
  const fil = new T.Shape(); fil.moveTo(0.5, 0.45); fil.quadraticCurveTo(0.82, 0.04, 0.6, -0.42); fil.lineTo(0.53, -0.32); fil.quadraticCurveTo(0.7, 0.04, 0.45, 0.37); fil.lineTo(0.5, 0.45);
  H.add(ext(fil, 0.085, '#eef4f8')); /* (le fil, plus clair, un rien plus epais pour ne pas se melanger a la lame) */
  const pique = maille(new T.ConeGeometry(0.075, 0.3, 5), '#5d6670', { flatShading: true }); pique.rotation.z = Math.PI / 2; pique.position.set(-0.22, 0.03, 0); H.add(pique);
  const col = boite(0.2, 0.36, 0.17, '#5d6670'); col.position.y = 0.02; H.add(col);
  const cap = maille(new T.ConeGeometry(0.09, 0.14, 6), '#5d6670', { flatShading: true }); cap.position.y = 0.27; H.add(cap);
  [[0.11], [-0.07]].forEach(([y]) => [-1, 1].forEach((s) => { const r = maille(new T.SphereGeometry(0.03, 6, 4), '#e0b04a'); r.position.set(0, y + 0.02, s * 0.095); H.add(r); })); /* (les rivets dores) */
  const manche = cyl(0.06, 0.075, 1.5, '#9a6436', 7); manche.position.y = -0.55; H.add(manche);
  [-0.92, -1.02, -1.12].forEach((y) => { const b = cyl(0.086, 0.086, 0.06, '#5a3420', 8); b.position.y = y; H.add(b); }); /* (le cuir de la poignee) */
  const pom = maille(new T.SphereGeometry(0.095, 7, 5), '#5d6670', { flatShading: true }); pom.position.y = -1.32; H.add(pom);
  [[0.05, -0.08], [-0.05, 0.12]].forEach(([dx, rz]) => { const r = boite(0.06, 0.3, 0.02, '#c8402e'); r.position.set(dx, -0.34, 0.09); r.rotation.z = rz; H.add(r); }); /* (le ruban rouge) */
  const nd = boite(0.17, 0.07, 0.17, '#c8402e'); nd.position.y = -0.2; H.add(nd);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.raycast = () => {}; } }); return g;
}
{ const hj0 = hacheJoueurBw; hacheJoueurBw = function () { if (typeof AP_ICI !== 'undefined' && AP_ICI) { const g = modeleHacheIop(); g.scale.setScalar(1.05); return g; } return hj0.apply(this, arguments); }; } /* (la Hache lancee aussi, sur ton compte) */

/* ---------- LA HACHE BOOMERANG (Iop, Casque du Bworker, compte de Mathieu) ----------
   (15/12/2026, « hache boomerang vas-y », Mathieu, sur la proposition : il lance sa hache en ligne droite sur 5 cases ; elle traverse les monstres (1,5 fois ses
   degats), puis revient vers lui en les retouchant (1 fois) et ramene chaque monstre touche d'une case vers lui ; recharge 12 s). La hache est la hache refaite
   (modeleHacheIop), elle tournoie a plat ; au retour elle suit le Iop la ou il est. Les boss et les monstres ancres ne sont pas ramenes. Sur le compte de Mathieu */
const HACHE_BOOM = { nom: 'Hache boomerang', teinte: '#c08a4a', recharge: 12, portee: 10, ligne: true, largeur: 1.0, aller: 1.5, retour: 1, tire: S, duree: 1.0, large: 1.2 }; /* (duree : la boucle entiere ; large : l'ecart de la boucle sur le cote, « c'est pas trop un effet boomerang », Mathieu, 15/12/2026) */
const hacheBoomIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'iop'; } catch (e) { return false; } };
{ const L = SORTS_LEG.bworker; if (L) Object.defineProperty(L, 'parClasse', { get: () => (hacheBoomIci() ? { iop: HACHE_BOOM } : undefined), enumerable: true, configurable: true }); }
{ const o = OBJETS['leg-bworker']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => { const t = lire.call(o) || '', i = t.indexOf('. Et '); return hacheBoomIci() ? 'Sort Hache boomerang (touche 3) : tu lances ta hache en ligne droite sur 5 cases ; elle traverse les monstres (' + String(HACHE_BOOM.aller).replace('.', ',') + ' fois tes dégâts), puis revient vers toi en les retouchant (' + HACHE_BOOM.retour + ' fois tes dégâts) et ramène chaque monstre touché d\'une case vers toi (pas les boss). Recharge ' + HACHE_BOOM.recharge + ' s.' + (i >= 0 ? t.slice(i + 1) : '') : t; }, enumerable: true, configurable: true }); } }
function hacheBoomerang(pt) {
  const c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, st = statsPerso(), H = HACHE_BOOM; let a = Math.atan2(pt.x - pp.x, pt.z - pp.z); if (Math.hypot(pt.x - pp.x, pt.z - pp.z) < 0.05) a = u.angle || 0;
  chemin = []; arrivee = null; u.angle = a; paysanMesh.rotation.y = a; if (!u.attaque) u.attaque = { t: 0, classe: 'iop', base: a, tour: false, surFrappe: () => {} }; /* (le geste de lancer) */
  const g = new T.Group(), penche = new T.Group(), tour = new T.Group(), axe = modeleHacheIop(); axe.rotation.set(0, 0, Math.PI / 2); axe.position.x = 0.25; axe.scale.setScalar(1.0); tour.add(axe); penche.add(tour); g.add(penche); scene.add(g);
  penche.rotation.order = 'YXZ'; penche.rotation.set(0.55, 0, 0); /* (couchee sur le cote et penchee vers la camera : on la voit tournoyer comme un disque) */
  const yH = 1.1, de = new T.Vector3(pp.x + Math.sin(a) * 0.5, pp.y + yH, pp.z + Math.cos(a) * 0.5), fin = new T.Vector3(pp.x + Math.sin(a) * H.portee, 0, pp.z + Math.cos(a) * H.portee);
  fin.y = solA(fin.x, fin.z) + yH; g.position.copy(de); secousse(0.05, 0.12); son('epee');
  const touchesA = new Set(), touchesR = new Set(), dejaTire = new Set(); let t = 0; const p0 = new T.Vector3(pp.x, pp.y, pp.z), sens = Math.random() < 0.5 ? -1 : 1, D = H.portee - 0.5;
  /* LA BOUCLE : une ellipse, elle part en courbe d'un cote, tourne au bout (5 cases) et revient par l'autre cote ; son point d'arrivee suit le Iop la ou il est */
  /* (24/12/2026, « le retour fait pas toujours les degats, et certains monstres deviennent invisibles apres », Mathieu : l'elan vers le Iop passait par fxVie, qui retire son objet a la fin, donc le
     monstre lui-meme ; et au retour la hache, partie de l'autre cote de la boucle, passait a plus de 1,2 des monstres un peu de cote. Un monstre touche a l'aller est maintenant toujours retouche :
     au moment ou la hache repasse a sa hauteur, ou quand le Iop la rattrape. Le chemin entre deux images compte aussi (un appareil lent sautait des monstres) */
  const avance = (x, z) => (x - p0.x) * Math.sin(a) + (z - p0.z) * Math.cos(a), av0 = new T.Vector3().copy(de);
  const dansLigne = (o) => avance(o.x, o.z) > 0 && Math.abs((o.x - p0.x) * Math.cos(a) - (o.z - p0.z) * Math.sin(a)) <= H.largeur * 0.6 + 0.3 * (o.d.ombre || 1); /* (dans la ligne visee : toujours touche a l'aller) */
  const tirerVers = (o) => { dejaTire.add(o); const x0 = o.x, z0 = o.z, q = paysanMesh.position, d = Math.hypot(q.x - x0, q.z - z0), pas = Math.max(0, Math.min(H.tire, d - 1.3)); if (pas < 0.05) return; const X = x0 + (q.x - x0) / d * pas, Z = z0 + (q.z - z0) / d * pas; if (!solSort(X, Z)) return;
    let k = 0; deplacerMonstreMulti(o, X, Z, 0.2); effets.push((dt) => { k += dt / 0.2; if (combat !== c0 || o.etat !== 'actif') return true; const m = Math.min(1, k), e = 1 - (1 - m) * (1 - m); o.x = x0 + (X - x0) * e; o.z = z0 + (Z - z0) * e; return m >= 1; }); poussiere(x0, solA(x0, z0), z0, 4, 0.6, '#b8ab94'); };
  const coup = (o, set, mult, tirer) => { set.add(o); etoileImpact(new T.Vector3(o.x, o.m.position.y + (o.haut || 1) * 0.5, o.z), 0.85, '#ffd27a'); blesser(o, Math.round(st.deg * mult), true); if (tirer && o.etat === 'actif' && !dejaTire.has(o) && !(o.d.boss || o.d.demi || o.boss || o.ancre)) tirerVers(o); };
  const toucher = (set, mult, retour, fini) => { if (c0.fin) return; const p = g.position, lx = p.x - av0.x, lz = p.z - av0.z, l2 = lx * lx + lz * lz, ah = avance(p.x, p.z);
    c0.monstres.slice().forEach((o) => { if (c0.fin || o.etat !== 'actif' || set.has(o)) return; const r = Math.max(H.largeur * 0.6, H.large * 0.75) + 0.3 * (o.d.ombre || 1), k = l2 > 1e-6 ? Math.max(0, Math.min(1, ((o.x - av0.x) * lx + (o.z - av0.z) * lz) / l2)) : 0; /* (la distance au chemin parcouru depuis l'image d'avant) */
      if (Math.hypot(o.x - av0.x - lx * k, o.z - av0.z - lz * k) <= r || (retour ? touchesA.has(o) && (fini || ah <= avance(o.x, o.z)) : dansLigne(o) && ah >= avance(o.x, o.z))) coup(o, set, mult, retour); }); av0.copy(p); };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; }
    const sv = Math.min(1, t / H.duree), th = sv * Math.PI * 2, q = paysanMesh.position, av = D * (1 - Math.cos(th)) / 2, la = sens * H.large * Math.sin(th), e = sv * sv * (3 - 2 * sv);
    const x = p0.x + Math.sin(a) * (0.5 + av) + Math.cos(a) * la + (q.x - p0.x) * e, z = p0.z + Math.cos(a) * (0.5 + av) - Math.sin(a) * la + (q.z - p0.z) * e;
    g.position.set(x, solA(x, z) + yH, z); tour.rotation.y += dt * 20 * sens; penche.rotation.y = versCameraY(g.position);
    if (sv < 0.5) toucher(touchesA, H.aller, false); else toucher(touchesR, H.retour, true, sv >= 1);
    if (sv >= 1) { flashLumiere(q.x, q.y + 1.2, q.z, '#ffd27a', 1.4, 3, 0.18); etoileImpact(new T.Vector3(q.x, q.y + 1.2, q.z), 0.5, '#ffffff'); jeter(g); return true; } /* (il la rattrape) */
    traineeFleche(g.position); if (fxAlea() < 0.5) emettre(FX_VIF, 1, { x: g.position.x, y: g.position.y, z: g.position.z, r: 0.3, v: [0, 0.6, 0], dv: 0.5, vie: [0.15, 0.3], taille: [0.1, 0.02], c: ['#ffffff', '#ffd27a'], a: 0.9 });
    return false; });
}
{ const exB = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (hacheBoomIci() && legDe(emp) === 'bworker' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    hacheBoomerang(pt || { x: paysanMesh.position.x + Math.sin(paysanMesh.userData.angle || 0), z: paysanMesh.position.z + Math.cos(paysanMesh.userData.angle || 0) }); c[cdLeg(emp)] = HACHE_BOOM.recharge; if (compter && c.st) c.st.sorts++; return; }
  return exB.apply(this, arguments); }; }

/* ---------- LA CONTAGION (Iop, Lame du Koulosse, compte de Mathieu) ----------
   (15/12/2026, « contagion vas-y », Mathieu, sur la proposition : un coup d'epee charge sur un monstre, 2 fois tes degats et le poison du Koulosse pendant 8 s ; s'il
   meurt empoisonne, il eclate en fumee et le poison passe aux monstres a 2 cases autour, qui peuvent le transmettre a leur tour ; recharge 13 s). Le poison est celui de
   la Fumee (empoisonnerFumee : 3 % de sa vie par seconde, 200 au moins, 550 au plus), sur 8 s. Un monstre trop loin : le Iop court vers lui puis frappe (comme la
   Colere). Les porteurs de la contagion lachent des bulles vertes. Sur le compte de Mathieu (AP_ICI) */
const CONTAGION = { nom: 'Contagion', teinte: '#7cc34a', recharge: 13, zone: 0.75, mult: 2, duree: 8, rayon: 2 * S, course: 6 };
const contagionIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'iop'; } catch (e) { return false; } };
{ const L = SORTS_LEG.koulosse; if (L) Object.defineProperty(L, 'parClasse', { get: () => (contagionIci() ? { iop: Object.assign({ portee: porteeMono() }, CONTAGION) } : undefined), enumerable: true, configurable: true }); }
Object.keys(OBJETS).forEach((id) => { const o = OBJETS[id]; if (!o || o.leg !== 'koulosse' || !/-epee$/.test(id)) return; const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (contagionIci() ? 'Sort Contagion (touche 4) : un coup d\'épée chargé sur le monstre visé, ' + CONTAGION.mult + ' fois tes dégâts, et il est empoisonné ' + CONTAGION.duree + ' s (le poison du Koulosse : 3 % de sa vie par seconde, 200 au moins, 550 au plus). S\'il meurt empoisonné, il éclate en fumée et le poison passe aux monstres à 2 cases autour, qui peuvent le transmettre à leur tour. Trop loin : tu cours jusqu\'à lui. Recharge ' + CONTAGION.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); });
/* LA TETE DE MORT DES CONTAMINES (15/12/2026, « mets une petite tete de mort avec les os en croix, comme sur les bouteilles qu'il ne faut pas boire », Mathieu) :
   un picto dessine sur une toile (crane blanc, os en croix, liseré vert), au-dessus de chaque porteur de la contagion, qui flotte doucement */
let TEX_TETE_MORT = null;
function texTeteMort() { if (TEX_TETE_MORT) return TEX_TETE_MORT; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const os = (a) => { x.save(); x.translate(64, 64); x.rotate(a); x.fillStyle = '#f4efe2'; x.strokeStyle = '#1d2a14'; x.lineWidth = 5;
    const L = 44; /* (centre des os remonte derriere le crane, os raccourcis : « les os en croix depassent trop en bas », Mathieu) */ x.beginPath(); x.roundRect(-L, -6, 2 * L, 12, 6); x.fill(); x.stroke(); [-L, L].forEach((e) => [-1, 1].forEach((sg) => { x.beginPath(); x.arc(e, sg * 7, 8.5, 0, Math.PI * 2); x.fill(); x.stroke(); })); x.restore(); };
  x.shadowColor = '#7fd04a'; x.shadowBlur = 14; os(0.5); os(-0.5); x.shadowBlur = 0; os(0.5); os(-0.5);
  x.fillStyle = '#f4efe2'; x.strokeStyle = '#1d2a14'; x.lineWidth = 5; x.beginPath(); x.arc(64, 46, 30, Math.PI * 0.82, Math.PI * 2.18); x.lineTo(84, 78); x.lineTo(44, 78); x.closePath(); x.fill(); x.stroke(); /* (le crane et sa machoire) */
  x.fillStyle = '#1d2a14'; [[52, 48], [76, 48]].forEach(([ex, ey]) => { x.beginPath(); x.ellipse(ex, ey, 8.5, 9.5, 0, 0, Math.PI * 2); x.fill(); });
  x.beginPath(); x.moveTo(64, 58); x.lineTo(59, 67); x.lineTo(69, 67); x.closePath(); x.fill(); [52, 60, 68, 76].forEach((dx) => x.fillRect(dx - 1.5, 71, 3, 7)); /* (les orbites, le nez, les dents) */
  TEX_TETE_MORT = new T.CanvasTexture(cv); if ('colorSpace' in TEX_TETE_MORT) TEX_TETE_MORT.colorSpace = T.SRGBColorSpace; else TEX_TETE_MORT.encoding = T.sRGBEncoding; return TEX_TETE_MORT; }
function teteMortSur(o) { if (o.teteMort) return o.teteMort; const sp = new T.Sprite(new T.SpriteMaterial({ map: texTeteMort(), transparent: true, depthWrite: false })); sp.scale.setScalar(0.75); sp.renderOrder = 6; scene.add(sp); o.teteMort = sp; return sp; }
function oterTeteMort(o) { if (o && o.teteMort) { scene.remove(o.teteMort); o.teteMort.material.dispose(); o.teteMort = null; } }
function contaminer(c, mo) { if (!mo || mo.etat !== 'actif') return; const M = mxc(); if (mo.fumee) { mo.fumee.t = Math.max(mo.fumee.t, CONTAGION.duree * M); mo.fumee.m = Math.max(mo.fumee.m || 1, M); } else { empoisonnerFumee(mo, M); mo.fumee.t = CONTAGION.duree * M; }
  (c.contagion = c.contagion || new Set()).add(mo); if (!c.contagionBoucle) { c.contagionBoucle = true; let bul = 0; let tt = 0; effets.push((dt) => { if (combat !== c || c.fin) { (c.contagion || []).forEach(oterTeteMort); return true; } bul += dt; tt += dt; const L = c.contagion;
      L.forEach((o) => { if (o.etat !== 'actif') { L.delete(o); oterTeteMort(o); if (o.pv <= 0) eclaterContagion(c, o); return; } if (!o.fumee || o.fumee.t <= 0) { L.delete(o); oterTeteMort(o); return; }
        if (o.m) { const sp = teteMortSur(o), k = Math.min(1, (o.fumee.t || 0) / 0.6); sp.position.set(o.x, o.m.position.y + (o.haut || 1.2) + 0.55 + 0.08 * Math.sin(tt * 4 + (+o.id || 0)), o.z); sp.material.opacity = k; sp.scale.setScalar(0.65 * (1 + 0.06 * Math.sin(tt * 6))); } /* (la tete de mort flotte au-dessus) */
        if (bul > 0.12 && o.m) lueur(new T.Vector3(o.x + (fxAlea() - 0.5) * 0.6, o.m.position.y + (o.haut || 1) * (0.4 + fxAlea() * 0.6), o.z + (fxAlea() - 0.5) * 0.6), fxAlea() < 0.5 ? '#7fd04a' : '#b8ec7a', 1.5, 0.7); if (bul > 0.12 && o.m && fxAlea() < 0.45) emettre(FX_FUM, 1, { x: o.x, y: o.m.position.y + (o.haut || 1) * 0.6, z: o.z, r: 0.35, v: [0, 0.9, 0], dv: 0.3, vie: [0.6, 1.0], taille: [0.35, 1.0], c: ['#6fbf3e', '#9ad65e'], a: 0.55, frein: 1, vrot: 1 }); }); /* (les bulles et la fumee verte du porteur) */
      if (bul > 0.12) bul = 0; return false; }); } }
function eclaterContagion(c, o) { const y = o.m ? o.m.position.y : solA(o.x, o.z), R = CONTAGION.rayon; pouf(o.x, y, o.z, 1.8, '#7cc34a'); onde(o.x, y + 0.05, o.z, R, '#7cc34a', 0.45, 0.6);
  emettre(FX_FUM, 10, { x: o.x, y: y + 0.6, z: o.z, r: 0.6, v: [0, 1.2, 0], dv: 1.2, vie: [0.6, 1.1], taille: [0.6, 1.8], c: ['#6fbf3e', '#9ad65e'], a: 0.5, frein: 1.2, vrot: 1 });
  c.monstres.forEach((m) => { if (m.etat !== 'actif' || m === o || Math.hypot(m.x - o.x, m.z - o.z) > R + 0.3 * (m.d.ombre || 1)) return; const dx = m.x - o.x, dz = m.z - o.z;
    emettre(FX_LUM, 5, { x: o.x, y: y + 0.8, z: o.z, r: 0.2, v: [dx * 2.2, 2.5, dz * 2.2], dv: 0.4, vie: [0.4, 0.5], taille: [0.25, 0.08], c: ['#b8ec7a', '#5fae3a'], a: 1, grav: 6 }); /* (des spores filent vers les voisins) */
    contaminer(c, m); }); }
function frapperContagion(m, emp) { const c = combat; c[cdLeg(emp)] = CONTAGION.recharge; if (c.st) c.st.sorts++; const pp = paysanMesh.position, u = paysanMesh.userData, st = statsPerso(), a = Math.atan2(m.x - pp.x, m.z - pp.z); chemin = []; arrivee = null; u.angle = a; paysanMesh.rotation.y = a;
  lueur(new T.Vector3(pp.x, pp.y + 1.2, pp.z), '#9ad65e', 1.6, 0.35); /* (la lame se charge de fumee) */
  const coup = () => { if (combat !== c || c.fin || m.etat !== 'actif') return; const y = m.m ? m.m.position.y : pp.y; etoileImpact(new T.Vector3(m.x, y + (m.haut || 1) * 0.5, m.z), 1.1, '#9ad65e'); pouf(m.x, y, m.z, 1.2, '#7cc34a'); secousse(0.08, 0.15);
    blesser(m, Math.round(st.deg * CONTAGION.mult), true); if (m.etat === 'actif') contaminer(c, m); else if (m.pv <= 0) eclaterContagion(c, m); }; /* (tue net par le coup : il eclate aussi) */
  u.attaque = { t: 0, classe: 'iop', base: a, tour: false, surFrappe: coup }; son('epee'); }
{ const exK = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (contagionIci() && legDe(emp) === 'koulosse' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    const m = pt && monstreVise(pt, 2.2); if (!m) { const q = paysanMesh.position.clone(); q.y += 2.1; chiffre('Vise un monstre', q, 'vol'); return; }
    const pp = paysanMesh.position; /* (la recharge part au coup, pas si la course est abandonnee) */
    if (Math.hypot(m.x - pp.x, m.z - pp.z) <= porteeMono()) { frapperContagion(m, emp); return; }
    cibler(m.id); chemin = []; arrivee = null; const jeton = {}; c.contagionCourse = jeton; let t = 0; /* (trop loin : il court, comme pour la Colere) */
    effets.push((dt) => { t += dt; if (combat !== c || c.fin || c.contagionCourse !== jeton) return true; if (m.etat !== 'actif' || t > CONTAGION.course || c.ordre || (dg && dg.joy)) { c.contagionCourse = null; return true; }
      if (c.cible !== m) { c.cible = m; c.ordre = false; c.tenir = false; } const p = paysanMesh.position; if (Math.hypot(m.x - p.x, m.z - p.z) > porteeMono()) return false;
      c.contagionCourse = null; frapperContagion(m, emp); return true; }); return; }
  return exK.apply(this, arguments); }; }

/* ---------- LE BOURBIER (Iop, Couperet du Dragon Cochon, compte de Mathieu) ----------
   (15/12/2026, « Bourbier vas-y, faut bien gerer les animations par contre », Mathieu, sur la proposition : il plante son couperet dans le sol, la boue jaillit en
   anneau autour de lui sur 1,5 case ; 2 fois tes degats, monstres colles 2 s (1 s un boss), et tant qu'ils sont colles ils prennent 25 % de degats en plus ; instantane,
   recharge 12 s). L'animation : le geste coup_3 (l'arme levee au-dessus de la tete puis abattue), et a l'impact une flaque qui s'etale d'un coup, huit geysers de boue en
   anneau, des paquets de boue projetes qui retombent en eclaboussures, des bulles qui crevent tant que la boue tient ; une galette de boue aux pieds des monstres colles.
   Sur le compte de Mathieu (AP_ICI) */
const BOURBIER = { nom: 'Bourbier', teinte: '#8e6640', recharge: 12, instant: true, rayon: 1.5 * S, mult: 2, colle: 2, colleBoss: 1, vuln: 0.25, geste: 0.62, impact: 0.22 };
const bourbierIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'iop'; } catch (e) { return false; } };
{ const L = SORTS_LEG.dcochon; if (L) Object.defineProperty(L, 'parClasse', { get: () => (bourbierIci() ? { iop: BOURBIER } : undefined), enumerable: true, configurable: true }); }
Object.keys(OBJETS).forEach((id) => { const o = OBJETS[id]; if (!o || o.leg !== 'dcochon' || !/-epee$/.test(id)) return; const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (bourbierIci() ? 'Sort Bourbier (touche 4) : tu plantes ton couperet dans le sol et la boue jaillit autour de toi, sur 1,5 case : ' + BOURBIER.mult + ' fois tes dégâts, et les monstres restent collés ' + BOURBIER.colle + ' s (' + BOURBIER.colleBoss + ' s pour un boss). Tant qu\'ils sont collés, ils prennent ' + Math.round(BOURBIER.vuln * 100) + ' % de dégâts en plus. Recharge ' + BOURBIER.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); });
const BOUE_COUL = ['#4e3218', '#6a4524', '#7a5230', '#8e6640'], MATS_BOUE = BOUE_COUL.map((c) => mat(c)), GEO_BOULE_BOUE = new T.IcosahedronGeometry(1, 1), GEO_GEYSER_BOUE = (() => { const g = new T.CylinderGeometry(0.24, 0.15, 1, 8, 1, true); g.translate(0, 0.5, 0); return g; })(); /* (un jet evase vers le haut, une gerbe au sommet : pas un piquet) */
function bourbierIop() {
  const c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, B = BOURBIER; chemin = []; arrivee = null;
  gesteSB(['coup_3', 'coup_2', 'coup_1'], B.geste, { bloque: B.geste * 0.85 }); son('epee');
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true; chemin = []; arrivee = null; if (t < B.impact) return false; impactBourbier(c0); return true; }); /* (il reste en place le temps d'abattre son couperet) */
}
function impactBourbier(c0) {
  const B = BOURBIER, pp = paysanMesh.position, a = paysanMesh.userData.angle || 0, x = pp.x, z = pp.z, y = solA(x, z), R = B.rayon, M = mxc(), D = B.colle * M, st = statsPerso();
  const xL = x + Math.sin(a) * 0.7, zL = z + Math.cos(a) * 0.7; /* (la ou la lame entre dans le sol) */
  secousse(0.18, 0.32); onde(x, y + 0.06, z, R + 0.4, '#8e6640', 0.45, 0.75); onde(x, y + 0.06, z, R * 0.6, '#6a4524', 0.35, 0.8); poussiere(x, y, z, 10, R * 0.8, '#9a7650');
  if (typeof cratere === 'function') cratere(xL, y, zL, 0.7, 1.4); mottes(xL, y, zL, 10, 0.9);
  /* la flaque : elle s'etale d'un coup, tient le temps que la boue colle, puis s'efface ; un bord plus sombre */
  const mF = new T.MeshBasicMaterial({ color: '#5e3c1f', transparent: true, opacity: 0, depthWrite: false }), mB = new T.MeshBasicMaterial({ color: '#3a2410', transparent: true, opacity: 0, depthWrite: false });
  const flaque = new T.Mesh(new T.CircleGeometry(R, 44), mF), bord = new T.Mesh(new T.RingGeometry(R * 0.88, R * 1.02, 44), mB); [flaque, bord].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.05 + i * 0.01, z); m.renderOrder = 2; scene.add(m); });
  /* les huit geysers en anneau : ils jaillissent l'un apres l'autre en tournant, retombent */
  const geysers = []; for (let i = 0; i < 8; i++) { const an = a + i / 8 * Math.PI * 2, r = R * (0.72 + 0.12 * fxAlea()), g = new T.Mesh(GEO_GEYSER_BOUE, MATS_BOUE[i % 3]); g.position.set(x + Math.sin(an) * r, y, z + Math.cos(an) * r); g.scale.set(1, 0.01, 1); g.rotation.set((fxAlea() - 0.5) * 0.3, 0, (fxAlea() - 0.5) * 0.3); scene.add(g); const cr = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[2 + (i % 2)]); cr.scale.setScalar(0.01); scene.add(cr); geysers.push({ g, cr, t0: i * 0.025, h: 1.0 + fxAlea() * 0.6, an, eclate: false }); }
  /* les paquets de boue projetes : ils montent, retombent et s'ecrasent en galettes */
  const paquets = []; for (let i = 0; i < 26; i++) { const an = fxAlea() * Math.PI * 2, r0 = R * (0.25 + 0.7 * fxAlea()), m = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[i % 4]), s0 = 0.08 + fxAlea() * 0.12; m.scale.setScalar(s0); m.position.set(x + Math.sin(an) * r0, y + 0.2, z + Math.cos(an) * r0); scene.add(m);
    paquets.push({ m, s0, vx: Math.sin(an) * (1 + fxAlea() * 2.5), vz: Math.cos(an) * (1 + fxAlea() * 2.5), vy: 4 + fxAlea() * 4, t0: fxAlea() * 0.08, vr: (fxAlea() - 0.5) * 12 }); }
  const galettes = [], bulles = []; let t = 0, tb = 0;
  /* les coups : 2 fois ses degats ; les monstres colles, une galette a leurs pieds et +25 % de degats pris */
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) > R + 0.3 * (o.d.ombre || 1)) return; const yo = o.m ? o.m.position.y : y;
    etoileImpact(new T.Vector3(o.x, yo + (o.haut || 1) * 0.4, o.z), 0.8, '#c89a64'); blesser(o, Math.round(st.deg * B.mult), true); if (o.etat !== 'actif') return;
    const du = (o.d.boss || o.d.demi ? B.colleBoss : B.colle) * M; o.bloqueT = Math.max(o.bloqueT || 0, du); o.bourbierJ = performance.now() + du * 1000; chiffre('Embourbé', new T.Vector3(o.x, yo + (o.haut || 1.2) + 0.5, o.z), 'vol');
    const pied = new T.Mesh(new T.CircleGeometry(0.55 * (o.d.ombre || 1), 18), new T.MeshBasicMaterial({ color: '#4e3218', transparent: true, opacity: 0.85, depthWrite: false })); pied.rotation.x = -Math.PI / 2; pied.renderOrder = 3; scene.add(pied);
    const boue = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[1]); boue.scale.set(0.42 * (o.d.ombre || 1), 0.16, 0.42 * (o.d.ombre || 1)); scene.add(boue); let tp = 0;
    effets.push((d2) => { tp += d2; const fin = combat !== c0 || c0.fin || o.etat !== 'actif' || performance.now() > o.bourbierJ; const k = fin ? 0 : Math.min(1, tp / 0.15);
      if (fin) { jeter(pied); jeter(boue); if (o.etat === 'actif' && combat === c0) mottes(o.x, solA(o.x, o.z), o.z, 4, 0.5); return true; } const ys = solA(o.x, o.z); pied.position.set(o.x, ys + 0.07, o.z); pied.scale.setScalar(k); boue.position.set(o.x, ys + 0.08, o.z); boue.scale.y = 0.16 * k * (1 + 0.08 * Math.sin(tp * 9));
      if (fxAlea() < d2 * 3) mottes(o.x, ys, o.z, 1, 0.3); return false; }); }); /* (la boue a ses pieds, qui gargouille, et saute quand il se libere) */
  effets.push((dt) => { t += dt; const vivant = combat === c0 && !c0.fin, ouv = Math.min(1, t / 0.18), e = 1 - Math.pow(1 - ouv, 3), fade = Math.max(0, Math.min(1, (D + 0.5 - t) / 0.5));
    flaque.scale.setScalar(Math.max(0.05, e)); bord.scale.setScalar(Math.max(0.05, e)); mF.opacity = 0.82 * fade; mB.opacity = 0.9 * fade;
    geysers.forEach((G) => { const tg = t - G.t0; if (tg < 0) return; const mon = Math.min(1, tg / 0.12), desc = Math.max(0, (tg - 0.12) / 0.35); G.g.scale.set(1 - 0.4 * desc, Math.max(0.01, G.h * (desc > 0 ? 1 - desc : 1 - Math.pow(1 - mon, 3))), 1 - 0.4 * desc); G.g.visible = desc < 1;
      const hc = G.g.scale.y; G.cr.position.set(G.g.position.x, y + hc + 0.08, G.g.position.z); G.cr.scale.set(0.3 * mon, 0.22 * mon, 0.3 * mon); G.cr.visible = desc <= 0;
      if (desc > 0 && !G.eclate) { G.eclate = true; mottes(G.cr.position.x, y + G.h * 0.8, G.cr.position.z, 4, 0.5); } /* (la gerbe du sommet eclate quand le jet retombe) */
      if (tg < 0.12 && fxAlea() < 0.5) mottes(G.g.position.x, y + G.h * mon, G.g.position.z, 1, 0.4); }); /* (chaque geyser monte vite, puis retombe sur lui-meme) */
    paquets.forEach((P) => { if (!P.m.parent) return; const tp = t - P.t0; if (tp < 0) return; P.vy -= 18 * dt; P.m.position.x += P.vx * dt; P.m.position.y += P.vy * dt; P.m.position.z += P.vz * dt; P.m.rotation.x += P.vr * dt; P.m.rotation.z += P.vr * 0.7 * dt;
      const ys = solA(P.m.position.x, P.m.position.z); if (P.vy < 0 && P.m.position.y <= ys + 0.05) { scene.remove(P.m); const gl = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[0]); gl.position.set(P.m.position.x, ys + 0.04, P.m.position.z); gl.scale.set(P.s0 * 2.0, P.s0 * 0.22, P.s0 * 1.6); gl.rotation.y = fxAlea() * 6; scene.add(gl); galettes.push({ m: gl, t0: t }); } }); /* (ils s'ecrasent en galettes) */
    galettes.forEach((G) => { if (t > D) G.m.scale.multiplyScalar(Math.pow(0.04, dt)); }); /* (les galettes fondent quand la boue s'en va) */
    tb += dt; if (vivant && t < D && tb > 0.07) { tb = 0; const an = fxAlea() * Math.PI * 2, r = Math.sqrt(fxAlea()) * R * 0.9, bu = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[2 + (bulles.length % 2)]); bu.position.set(x + Math.sin(an) * r, y + 0.06, z + Math.cos(an) * r); bu.scale.setScalar(0.01); scene.add(bu); bulles.push({ m: bu, t0: t, s: 0.08 + fxAlea() * 0.1 }); }
    for (let i = bulles.length - 1; i >= 0; i--) { const b = bulles[i], k = (t - b.t0) / 0.45; if (k >= 1) { mottes(b.m.position.x, y, b.m.position.z, 1, 0.25); jeter(b.m); bulles.splice(i, 1); continue; } b.m.scale.set(b.s * k * 1.2, b.s * k * 0.8, b.s * k * 1.2); } /* (une bulle gonfle et creve) */
    if (!vivant || t > D + 0.7) { [flaque, bord].forEach((m) => jeter(m)); geysers.forEach((G) => { scene.remove(G.g); scene.remove(G.cr); }); paquets.forEach((P) => scene.remove(P.m)); galettes.forEach((G) => scene.remove(G.m)); bulles.forEach((b) => scene.remove(b.m)); mF.dispose(); mB.dispose(); return true; }
    return false; });
}
{ const blB = blesser; blesser = function (mo, n, gros, src) { if (mo && mo.bourbierJ && performance.now() < mo.bourbierJ && src !== 'def' && n > 0) n = Math.round(n * (1 + BOURBIER.vuln)); return blB.call(this, mo, n, gros, src); }; } /* (embourbe : 25 % de degats en plus) */
{ const exD = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (bourbierIci() && legDe(emp) === 'dcochon' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    c[cdLeg(emp)] = BOURBIER.recharge; if (compter && c.st) c.st.sorts++; bourbierIop(); return; }
  return exD.apply(this, arguments); }; }

/* ---------- LE SERUM MUTAGENE (Iop, Lunettes du Docteur, compte de Mathieu) ----------
   (15/12/2026, « serum mutagene vas-y, fais une animation cool », Mathieu, sur la proposition : il s'injecte une seringue de mutagene vert ; pendant 6 s il grossit
   de 30 %, frappe 30 % plus vite, court 20 % plus vite, et chaque coup d'epee eclabousse de mutagene les monstres a 1 case autour de sa cible (0,4 fois ses degats) ;
   a la fin, le contrecoup : ralenti de 20 % pendant 1,5 s ; recharge 16 s). Le perso grossit d'un bloc, ses objets avec lui (comme la Forme de titan de l'Arene, qui
   a la main : pendant un titan, le serum ne touche pas a la taille). L'animation : la seringue a l'epaule (le piston se vide), puis il rugit et gonfle d'un coup avec
   un rebond, eclair et onde verte ; une aura de mutagene (lueurs, bulles, anneau qui pulse a ses pieds) ; a la fin il degonfle en lachant une bouffee verte. */
const SERUM_MUTA = { nom: 'Sérum mutagène', teinte: '#7fe33a', recharge: 16, instant: true, duree: 6, taille: 0.45, cadence: 0.3, vitesse: 0.2, eclab: 0.4, contre: 1.5, lent: 0.2, injection: 0.5 };
const serumIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'iop'; } catch (e) { return false; } };
{ const L = SORTS_LEG.docteur; if (L) Object.defineProperty(L, 'parClasse', { get: () => (serumIci() ? { iop: SERUM_MUTA } : undefined), enumerable: true, configurable: true }); }
{ const o = OBJETS['leg-docteur']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (serumIci() ? 'Sort Sérum mutagène (touche 3) : tu t\'injectes le mutagène du Docteur ; pendant ' + SERUM_MUTA.duree + ' s tu grossis, tu frappes ' + Math.round(SERUM_MUTA.cadence * 100) + ' % plus vite, tu cours ' + Math.round(SERUM_MUTA.vitesse * 100) + ' % plus vite, et chaque coup d\'épée éclabousse les monstres à 1 case autour de ta cible (' + String(SERUM_MUTA.eclab).replace('.', ',') + ' fois tes dégâts). À la fin, le contrecoup : ralenti de ' + Math.round(SERUM_MUTA.lent * 100) + ' % pendant ' + String(SERUM_MUTA.contre).replace('.', ',') + ' s. Recharge ' + SERUM_MUTA.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); } }
function seringueMuta() { const g = new T.Group(), verre = new T.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.22, depthWrite: false }), jus = new T.MeshBasicMaterial({ color: '#5cff12' });
  const corps = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.34, 10, 1, true), verre); g.add(corps);
  const liq = new T.Mesh(new T.CylinderGeometry(0.058, 0.058, 1, 10), jus); liq.geometry.translate(0, 0.5, 0); liq.position.y = -0.15; liq.scale.y = 0.29; g.add(liq);
  const aig = maille(new T.CylinderGeometry(0.008, 0.012, 0.2, 5), '#c8ced6'); aig.position.y = -0.27; g.add(aig); const bout = maille(new T.CylinderGeometry(0.03, 0.065, 0.05, 8), '#c8ced6'); bout.position.y = -0.19; g.add(bout);
  const piston = new T.Group(), tige = maille(new T.CylinderGeometry(0.018, 0.018, 0.3, 6), '#e0e4ea'), tete = maille(new T.CylinderGeometry(0.06, 0.06, 0.025, 10), '#e0e4ea'), joint = maille(new T.CylinderGeometry(0.055, 0.055, 0.03, 10), '#3a3f46');
  tige.position.y = 0.15; tete.position.y = 0.3; piston.add(tige, tete, joint); piston.position.y = 0.14; g.add(piston); const aile = maille(new T.BoxGeometry(0.2, 0.02, 0.06), '#e0e4ea'); aile.position.y = 0.17; g.add(aile);
  g.userData = { liq, piston, verre }; return g; }
let TEX_HALO_MUTA = null;
function auraMuta(c0, fin) { /* l'aura : anneau qui pulse aux pieds, lueurs et bulles vertes qui montent, tant que dure le serum */
  const anneau = new T.Mesh(new T.RingGeometry(0.7, 0.95, 36), new T.MeshBasicMaterial({ color: '#3f9f14', transparent: true, opacity: 0, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.renderOrder = 3; scene.add(anneau);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: TEX_HALO_MUTA || (TEX_HALO_MUTA = texDouce([[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']])), color: '#8cff3a', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); halo.renderOrder = 4; scene.add(halo); /* (un halo vert autour de lui : il se voit sur tous les sols) */
  let t = 0; effets.push((dt) => { t += dt; const p = paysanMesh.position, k = paysanMesh.scale.x; if (combat !== c0 || c0.fin || !(c0.mutaT > 0) || c0.mutaV < 0) { jeter(anneau); scene.remove(halo); halo.material.dispose(); return true; }
    anneau.position.set(p.x, p.y + 0.06, p.z); anneau.scale.setScalar(k * (1 + 0.12 * Math.sin(t * 9))); anneau.material.opacity = 0.6 + 0.25 * Math.sin(t * 9); halo.position.set(p.x, p.y + 1.0 * k, p.z); halo.scale.setScalar(3.4 * k * (1 + 0.08 * Math.sin(t * 7))); halo.material.opacity = Math.min(1, t / 0.2) * (0.4 + 0.12 * Math.sin(t * 7)); /* (devant lui : il luit de vert, comme irradie) */
    if (fxAlea() < dt * 22) { const a = fxAlea() * 6.28, r = 0.5 * k; lueur(new T.Vector3(p.x + Math.cos(a) * r, p.y + fxAlea() * 1.9 * k, p.z + Math.sin(a) * r), fxAlea() < 0.5 ? '#8cff3a' : '#c8ff8a', 1.1, 0.5); }
    if (fxAlea() < dt * 10) emettre(FX_VIF, 1, { x: p.x + (fxAlea() - 0.5) * 0.8 * k, y: p.y + 0.3, z: p.z + (fxAlea() - 0.5) * 0.8 * k, v: [0, 2.2, 0], dv: 0.5, vie: [0.5, 0.8], taille: [0.12, 0.03], c: ['#eaffc8', '#7fe33a'], a: 1, frein: 0.6 });
    return false; }); }
/* la taille du perso : le perso du jeu ET le perso refait qu'on voit (IOP2 et les autres sont des modeles a part, poses sur le perso du jeu cache ;
   15/12/2026, « j'ai pas vu le personnage grandir », Mathieu : seul le perso cache grossissait) */
function tailleMuta(E, k) { if (E.base == null) { E.base = paysanMesh.scale.x; const G = squeletteSB(); E.G = G; E.gBase = G ? G.scale.clone() : null; }
  paysanMesh.scale.setScalar(E.base * k); if (E.G && E.gBase) E.G.scale.copy(E.gBase).multiplyScalar(k); }
function finTailleMuta(E) { if (E.base == null) return; paysanMesh.scale.setScalar(E.base); if (E.G && E.gBase) E.G.scale.copy(E.gBase); E.base = null; }
function serumMutaIop() {
  const c0 = combat, u = paysanMesh.userData, Sm = SERUM_MUTA, mxS = c0.mutaMx = mxc() /* (les cristaux des Lunettes, 27/12/2026) */, cote = new T.Vector3(); chemin = []; arrivee = null;
  gesteSB(['garde_1', 'rugir_1'], Sm.injection + 0.1, { bloque: Sm.injection });
  const sr = seringueMuta(); sr.scale.setScalar(0.01); scene.add(sr); let t = 0, gonfle = false, titan = false; const G0 = { palier: 0 }, E = {};
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(sr); finTailleMuta(E); return true; } const p = paysanMesh.position, a = u.angle || 0, k = paysanMesh.scale.x;
    if (t < Sm.injection + 0.25) { /* la seringue : elle arrive contre l'epaule, le piston descend, le liquide vert se vide, puis elle s'envole en tournoyant */
      { const ac = versCameraY(p); cote.set(Math.sin(ac) * 0.8 + Math.cos(ac) * 0.6, 0, Math.cos(ac) * 0.8 - Math.sin(ac) * 0.6).normalize(); } const e = Math.min(1, t / 0.12) /* (du cote de la camera, un peu de biais : on la voit) */, pr = Math.max(0, Math.min(1, (t - 0.12) / 0.3)), sort = Math.max(0, (t - Sm.injection) / 0.25);
      sr.scale.setScalar(2.3 * e * (1 - sort * 0.6)); sr.position.set(p.x + cote.x * (0.55 - 0.18 * e) * k + cote.x * sort * 0.8, p.y + 1.35 * k + sort * 0.9, p.z + cote.z * (0.55 - 0.18 * e) * k + cote.z * sort * 0.8);
      sr.lookAt(p.x, p.y + 1.35 * k, p.z); sr.rotateX(-Math.PI / 2); sr.rotateZ(sort * 5); /* (l'aiguille vers l'epaule) */ sr.userData.liq.scale.y = 0.29 * (1 - pr) + 0.005; sr.userData.piston.position.y = 0.14 - 0.26 * pr; sr.userData.verre.opacity = 0.22 * (1 - sort);
      if (pr > 0 && pr < 1 && fxAlea() < 0.5) lueur(new T.Vector3(sr.position.x - cote.x * 0.1, sr.position.y - 0.1, sr.position.z - cote.z * 0.1), '#8cff3a', 0.7, 0.3); }
    else if (sr.parent) jeter(sr);
    if (!gonfle && t >= Sm.injection) { gonfle = true; titan = c0.titanT > 0; c0.mutaT = Sm.duree; c0.mutaV = Sm.vitesse * mxS; /* LA MUTATION */
      gesteSB(['rugir_1', 'garde_1'], 0.7, { bloque: 0.35 }); son('sort'); secousse(0.05, 0.2); /* (une petite secousse : la grosse faisait trembler tout l'ecran et cachait la mutation, « juste la camera full trembler », Mathieu) */ flashLumiere(p.x, p.y + 1.2, p.z, '#8cff3a', 3.2, 7, 0.35);
      onde(p.x, p.y + 0.06, p.z, 2.4, '#7fe33a', 0.45, 0.9); onde(p.x, p.y + 0.06, p.z, 1.4, '#c8ff8a', 0.3, 0.7, true); chiffre('Mutation !', new T.Vector3(p.x, p.y + 2.8, p.z), 'gros');
      emettre(FX_VIF, 34, { x: p.x, y: p.y + 1.0, z: p.z, r: 0.4, v: [0, 3, 0], dv: 4.5, vie: [0.4, 0.7], taille: [0.22, 0.04], c: ['#ffffff', '#c8ff8a', '#7fe33a'], a: 1, frein: 2, grav: 4 });
      emettre(FX_FUM, 10, { x: p.x, y: p.y + 0.4, z: p.z, r: 0.6, v: [0, 1.4, 0], dv: 1.2, vie: [0.6, 1.0], taille: [0.6, 1.8], c: ['#6fbf3e', '#9ad65e'], a: 0.5, frein: 1.4, vrot: 1 }); auraMuta(c0); }
    if (gonfle) { const ta = t - Sm.injection, D = Sm.duree;
      if (ta <= D) { c0.mutaT = D - ta; c0.mutaV = Sm.vitesse * mxS; c0.cdAttaque -= dt * Sm.cadence * mxS; /* (frappe 30 % plus vite : sa recharge d'attaque fond 1,3 fois plus vite) */
        if (!titan && !(c0.titanT > 0)) { const P = 0.2, n = Math.min(3, Math.floor(ta / P) + 1), f = Math.min(1, (ta - (n - 1) * P) / P), eb = 1 + 2.7 * Math.pow(f - 1, 3) + 1.7 * Math.pow(f - 1, 2) /* (easeOutBack : chaque palier deborde puis se pose) */, el = ta >= 3 * P ? 1 + Sm.taille : 1 + Sm.taille * ((n - 1) + eb) / 3 /* (il gonfle en trois a-coups, comme des muscles qui poussent) */, fe = ta > D - 0.3 ? Math.max(0, (D - ta) / 0.3) : 1; tailleMuta(E, 1 + (el - 1) * fe); if (n !== G0.palier && ta < 3 * P) { G0.palier = n; const p3 = paysanMesh.position; onde(p3.x, p3.y + 0.06, p3.z, 0.9 + 0.5 * n, '#8cff3a', 0.3, 0.35); emettre(FX_VIF, 10, { x: p3.x, y: p3.y + 1.1 * paysanMesh.scale.x, z: p3.z, r: 0.45 * paysanMesh.scale.x, v: [0, 1, 0], dv: 3, vie: [0.25, 0.4], taille: [0.16, 0.03], c: ['#ffffff', '#8cff3a'], a: 1, frein: 2 }); } } }
      else if (ta <= D + Sm.contre) { if (c0.mutaV > 0) { const p2 = paysanMesh.position; if (!titan && !(c0.titanT > 0)) finTailleMuta(E); pouf(p2.x, p2.y, p2.z, 1.4, '#7fe33a'); emettre(FX_FUM, 8, { x: p2.x, y: p2.y + 1, z: p2.z, r: 0.4, v: [0, 1, 0], dv: 0.8, vie: [0.6, 1], taille: [0.5, 1.4], c: ['#6fbf3e', '#9ad65e'], a: 0.45, frein: 1.2 }); chiffre('Contrecoup', new T.Vector3(p2.x, p2.y + 2.3, p2.z), 'vol'); }
        c0.mutaT = D + Sm.contre - ta; c0.mutaV = -Sm.lent; if (fxAlea() < dt * 6) { const p2 = paysanMesh.position; emettre(FX_LUM, 1, { x: p2.x + (fxAlea() - 0.5) * 0.4, y: p2.y + 2, z: p2.z + (fxAlea() - 0.5) * 0.4, v: [0, 0.4, 0], vie: [0.4, 0.6], taille: [0.14, 0.04], c: ['#d8e8c8', '#9aaa8a'], a: 0.8 }); } } /* (sonne : de petites etoiles ternes) */
      else { c0.mutaT = 0; c0.mutaV = 0; return true; } }
    return false; });
}
{ const cI = coupIop; coupIop = function (cible, st, bk) { const r = cI.apply(this, arguments); const c = combat; if (c && !c.fin && c.mutaT > 0 && c.mutaV > 0 && cible) { const y = cible.m ? cible.m.position.y : 0, Sm = SERUM_MUTA;
      emettre(FX_VIF, 12, { x: cible.x, y: y + (cible.haut || 1) * 0.5, z: cible.z, r: 0.2, v: [0, 2.5, 0], dv: 3.5, vie: [0.3, 0.5], taille: [0.16, 0.03], c: ['#eaffc8', '#8cff3a', '#4fae1a'], a: 1, grav: 7, frein: 1 }); onde(cible.x, y + 0.06, cible.z, S, '#7fe33a', 0.25, 0.5);
      c.monstres.slice().forEach((o) => { if (o === cible || o.etat !== 'actif' || Math.hypot(o.x - cible.x, o.z - cible.z) > S + 0.3 * (o.d.ombre || 1)) return; blesser(o, Math.max(1, Math.round(st.deg * Sm.eclab * (c.mutaMx || 1)))); }); } /* (l'eclaboussure de mutagene a chaque coup d'epee) */
    return r; }; }
{ const exS = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (serumIci() && legDe(emp) === 'docteur' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0 || c.mutaT > 0) return;
    c[cdLeg(emp)] = SERUM_MUTA.recharge; if (compter && c.st) c.st.sorts++; serumMutaIop(); return; }
  return exS.apply(this, arguments); }; }

/* ---------- LA VOLEE EMPOISONNEE (Cra, Arc du Koulosse, compte de Mathieu) ----------
   (16/12/2026, par Discord, Mathieu : « tire 3 fleches empoisonnees en cone, un peu comme le sort du Chafer legendaire mais 3 vraies fleches ; si ca touche une
   cible, la cible subit x3 les degats + degats x2 des poisons issus d'autres sources (item Arakne par exemple) ».) Trois fleches vertes en eventail vers la visee ;
   chacune s'arrete sur le premier monstre qu'elle croise et que la volee n'a pas deja touche (un boss seul prend donc une fleche, pas trois) : 3 fois tes degats,
   le poison du Koulosse 4 s, et pendant 6 s tous les poisons sur lui font le double (le venin de l'Arakne, la fumee du Koulosse) ; une tete de mort verte le
   signale. Recharge 12 s. */
/* (puis, 16/12/2026 : « nan, il prend du poison = a 3x mes degats etale sur 3 secondes », Mathieu : pas de coup direct, la fleche pose un poison qui fait 3 fois
   tes degats en 3 s ; les AUTRES poisons sur lui font le double pendant 6 s, pas le sien ; plus de fumee du Koulosse) */
const VOLEE_POISON = { nom: 'Volée empoisonnée', teinte: '#7cc34a', recharge: 12, mult: 3, duree: 3, angle: 0.3, vitesse: 26, marque: 6, xPoison: 2, rayon: 0.55 };
const voleeIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'cra'; } catch (e) { return false; } };
{ const L = SORTS_LEG.koulosse; if (L) Object.defineProperty(L, 'parClasse', { get: () => (contagionIci() ? { iop: Object.assign({ portee: porteeMono() }, CONTAGION) } : voleeIci() ? { cra: Object.assign({ portee: statsPerso().portee, ligne: true, largeur: 1.2 }, VOLEE_POISON) } : undefined), enumerable: true, configurable: true }); }
Object.keys(OBJETS).forEach((id) => { const o = OBJETS[id]; if (!o || o.leg !== 'koulosse' || !/-arc$/.test(id)) return; const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (voleeIci() ? 'Sort Volée empoisonnée (touche 4) : 3 flèches empoisonnées en éventail ; chaque monstre touché est empoisonné : ' + VOLEE_POISON.mult + ' fois tes dégâts en ' + VOLEE_POISON.duree + ' s, et pendant ' + VOLEE_POISON.marque + ' s ses autres poisons font le double (venin de l\'Arakne, fumée du Koulosse, mutagène du Docteur). Un même monstre n\'est touché qu\'une fois par volée. Recharge ' + VOLEE_POISON.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); });
{ const bP = blesser; blesser = function (mo, n, gros, src) { if (mo && (src === 'venin' || src === 'fumee' || src === 'mutagene') && (mo.poisonX2 || 0) > performance.now()) n = Math.round(n * VOLEE_POISON.xPoison); return bP.call(this, mo, n, gros, src); }; } /* (les poisons doubles sur un monstre marque) */
function flechePoison() { const g = new T.Group(), tige = boite(0.035, 0.035, 0.62, '#5a7a2e'); g.add(tige);
  const pointe = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 6), mat('#9bea4a')); pointe.rotation.x = Math.PI / 2; pointe.position.z = 0.38; g.add(pointe);
  const goutte = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), new T.MeshBasicMaterial({ color: '#b6ff5a' })); goutte.position.set(0, -0.05, 0.3); goutte.scale.set(0.8, 1.3, 0.8); g.add(goutte);
  [-1, 1].forEach((sg) => { const p = boite(0.005, 0.09, 0.13, '#c8f08a'); p.position.set(0, sg * 0.03, -0.3); p.rotation.x = sg * 0.5; g.add(p); });
  g.traverse((o) => { o.raycast = () => {}; }); return g; }
function marquerPoison(c, mo, total) { const mxV = mxc(); total *= mxV; mo.poisonX2 = performance.now() + VOLEE_POISON.marque * mxV * 1000; /* (mxV : les cristaux de l'arc, 27/12/2026) */ const P = mo.poisonVolee || (mo.poisonVolee = { L: [], tic: 0 }); P.L.push([total / VOLEE_POISON.duree, VOLEE_POISON.duree]); const DV = typeof legDessine === 'function' && legDessine('volee'); if (DV) LEG_DESSIN.volee.bulles(mo, () => !!mo.poisonVolee); /* (DV : son dessin refait, 29zzzzze-leg-dessine.js) */ /* (chaque fleche ajoute son poison : 3 fois les degats en 3 s) */
  if (c.marquesPoison) { c.marquesPoison.add(mo); return; } c.marquesPoison = new Set([mo]); let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c || c.fin) { c.marquesPoison.forEach((o) => oterTeteMort(o)); c.marquesPoison = null; return true; }
    const now = performance.now(); c.marquesPoison.forEach((o) => { const P = o.poisonVolee; if (P && o.etat === 'actif') { P.tic += dt; if (P.tic >= 0.5) { const p = P.tic; P.tic = 0; let d = 0; P.L.forEach((x) => { d += x[0] * Math.min(p, x[1]); x[1] -= p; }); P.L = P.L.filter((x) => x[1] > 0.001); if (d > 0) blesser(o, Math.max(1, Math.round(d)), false, 'volee'); if (!P.L.length) o.poisonVolee = null; } } /* (le poison de la volee, toutes les 0,5 s ; src 'volee' : il ne se double pas lui-meme) */
      if (o.etat !== 'actif' || (!((o.poisonX2 || 0) > now) && !o.poisonVolee)) { oterTeteMort(o); c.marquesPoison.delete(o); o.poisonVolee = null; return; }
      const sp = teteMortSur(o), y = o.m ? o.m.position.y : 0; sp.position.set(o.x, y + (o.haut || 1.2) + 0.55, o.z); sp.scale.setScalar(0.65 * (1 + 0.06 * Math.sin(t * 6)));
      if (!DV && fxAlea() < dt * 5) emettre(FX_VIF, 1, { x: o.x + (fxAlea() - 0.5) * 0.6, y: y + (o.haut || 1) * 0.6, z: o.z + (fxAlea() - 0.5) * 0.6, v: [0, 1.2, 0], dv: 0.3, vie: [0.5, 0.8], taille: [0.12, 0.03], c: ['#eaffc8', '#7cc34a'], a: 0.9, frein: 0.6 }); });
    if (!c.marquesPoison.size) { c.marquesPoison = null; return true; } return false; }); }
function voleePoisonCra(pt) {
  const c0 = combat, st = statsPerso(), pp = paysanMesh.position, V = VOLEE_POISON, portee = st.portee + 0.5;
  let vise = pt ? new T.Vector3(pt.x, 0, pt.z) : null; if (!vise) { const m = monstresActifs().filter((o) => Math.hypot(o.x - pp.x, o.z - pp.z) <= portee + 2).sort((a, b) => Math.hypot(a.x - pp.x, a.z - pp.z) - Math.hypot(b.x - pp.x, b.z - pp.z))[0]; if (m) vise = new T.Vector3(m.x, 0, m.z); }
  if (!vise) { toast('Aucun monstre à portée.'); return false; }
  const a0 = Math.atan2(vise.x - pp.x, vise.z - pp.z); tournerBase(vise.x, vise.z); son('arc'); gesteSB(['tir_2', 'tir_1'], 0.4, { bloque: 0, debut: 0.25 });
  const de = pointeArc(paysanMesh), touches = new Set(), y0 = de.y, DV = typeof legDessine === 'function' && legDessine('volee') ? LEG_DESSIN.volee : null, fils = DV ? DV.fils(de, [-1, 0, 1].map((k) => a0 + k * V.angle), V.vitesse, portee, solA(pp.x, pp.z)) : null;
  if (!DV) { const ys = solA(pp.x, pp.z); [-1, 0, 1].forEach((k) => { const a = a0 + k * V.angle; lueur(new T.Vector3(pp.x + Math.sin(a) * 1.2, ys + 0.1, pp.z + Math.cos(a) * 1.2), '#9bea4a', 0.9, 0.3); }); }
  if (!DV) decocher(de, new T.Vector3(pp.x + Math.sin(a0) * 3, y0, pp.z + Math.cos(a0) * 3)); if (!DV) emettre(FX_FUM, 6, { x: de.x, y: de.y, z: de.z, r: 0.15, v: [Math.sin(a0) * 2, 0.4, Math.cos(a0) * 2], dv: 0.8, vie: [0.4, 0.7], taille: [0.2, 0.7], c: ['#7cc34a', '#a8e06a'], a: 0.55, frein: 2 });
  [-1, 0, 1].forEach((k, i) => { const a = a0 + k * V.angle, dir = new T.Vector3(Math.sin(a), 0, Math.cos(a)), fl = flechePoison(); fl.scale.setScalar(1.5); fl.position.copy(de); scene.add(fl); fl.lookAt(de.clone().add(dir));
    let d = 0, fini = false;
    vieFxSB((dt) => { if (fini) return true; d += V.vitesse * dt; const p = de.clone().addScaledVector(dir, d); p.y = y0 - 0.15 * (d / portee); fl.position.copy(p); if (fils) fils.maj(i, Math.min(d, portee));
      if (!DV && fxAlea() < 0.8) emettre(FX_VIF, 1, { x: p.x, y: p.y, z: p.z, r: 0.04, v: [0, -0.6, 0], dv: 0.3, vie: [0.25, 0.4], taille: [0.09, 0.03], c: ['#d8ff9a', '#7cc34a', '#3f7a1a'], a: 1, grav: 3 }); /* (des gouttes de poison qui tombent derriere) */
      if (!DV) emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.1, 0.16], taille: [0.22, 0.05], c: ['#eaffc8', '#7cc34a'], a: 0.7 });
      const cib = monstresActifs().find((o) => !touches.has(o) && Math.hypot(o.x - p.x, o.z - p.z) <= V.rayon + (o.d.corps || 0.4));
      if (cib) { touches.add(cib); fini = true; const ym = cib.m ? cib.m.position.y : solA(cib.x, cib.z), hp = new T.Vector3(cib.x, ym + (cib.haut || 1.2) * 0.5, cib.z);
        if (typeof coupClasse === 'function' && cib.etat === 'actif') { const cc = () => coupClasse(cib, dir.clone(), { recul: 0.25, couleur: '#7cc34a', n: 8 }); if (DV) edMasque(ED_SOURDINE, cc); else cc(); } if (DV) DV.impact(cib, ym, Math.min(1.7, 0.75 + 0.2 * (cib.haut || 1.2)));
        if (!DV) { pouf(hp.x, ym, hp.z, 1.3, '#7cc34a'); emettre(FX_VIF, 16, { x: hp.x, y: hp.y, z: hp.z, r: 0.2, v: [0, 2, 0], dv: 3.2, vie: [0.3, 0.55], taille: [0.16, 0.03], c: ['#eaffc8', '#9bea4a', '#3f7a1a'], a: 1, grav: 7, frein: 1 });
        emettre(FX_FUM, 5, { x: hp.x, y: hp.y, z: hp.z, r: 0.3, v: [0, 0.8, 0], dv: 0.6, vie: [0.6, 0.9], taille: [0.4, 1.1], c: ['#6fae3a', '#9ad65e'], a: 0.5, frein: 1.4 }); onde(hp.x, ym + 0.05, hp.z, 1.1, '#7cc34a', 0.3, 0.45); }
        if (cib.etat === 'actif') { marquerPoison(c0, cib, st.deg * V.mult); chiffre('Empoisonné',  new T.Vector3(hp.x, hp.y + 1.2, hp.z), 'vol'); }
        return true; }
      return d >= portee; }, () => jeter(fl)); });
  return true;
}
{ const exV = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (voleeIci() && legDe(emp) === 'koulosse' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    if (voleePoisonCra(pt)) { c[cdLeg(emp)] = VOLEE_POISON.recharge; if (compter && c.st) c.st.sorts++; } return; }
  return exV.apply(this, arguments); }; }


/* ---------- LA LANCE D'OS DU CRA (Heaume du Chafer, compte de Mathieu) ----------
   (16/12/2026, par Discord, Mathieu : « la lance actuelle est pas si mal sur Cra, juste revoir les degats et la portee peut-etre », puis « ok » sur la proposition :
   8 cases au lieu de 6, et de 2 a 4 fois tes degats au lieu de 1,5 a 3, toujours +0,25 par case parcourue ; le reste ne bouge pas.) */
const LANCE_CRA = { portee: 16, base: 2, max: 4, parCase: 0.25 };
const lanceCraIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'cra'; } catch (e) { return false; } };
{ const pL = porteeLance, mL = multLance; porteeLance = function () { return lanceCraIci() ? LANCE_CRA.portee : pL(); }; multLance = function (cases) { return lanceCraIci() ? Math.min(LANCE_CRA.max, LANCE_CRA.base + LANCE_CRA.parCase * cases) : mL(cases); }; }
{ const o = OBJETS['leg-chafer']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => { const t = lire.call(o); return lanceCraIci() && typeof t === 'string' ? t.replace('(6 cases)', '(' + LANCE_CRA.portee / S + ' cases)').replace('de 1,5 à 3 fois', 'de ' + LANCE_CRA.base + ' à ' + LANCE_CRA.max + ' fois') : t; }, enumerable: true, configurable: true }); } }

/* ---------- LA FLECHE FENDOIR (Cra, Casque du Bworker, compte de Mathieu) ----------
   (16/12/2026, par Discord, Mathieu : « on tire une fleche dont la pointe est comme une hache / pioche assez large ; elle ne va pas tres loin car tres lourde, mais
   super large, repousse les monstres sur les cotes et les ralentit de 30 % pendant 1,5 s ; 2 fois les degats ».) Une fleche a tete de hache double, lourde : elle
   part en cloche basse sur 4 cases, fend tout sur 1,5 case de large, chaque monstre touche prend 2 fois tes degats, est ecarte sur le cote de la trajectoire
   (pas les boss) et ralenti de 30 % pendant 1,5 s ; au bout, elle se plante dans le sol. Recharge 12 s. */
const FENDOIR = { nom: 'Flèche fendoir', teinte: '#c8ccd2', recharge: 12, portee: 4 * S, demiLarge: 1.5, mult: 2, ecart: 1.2, lent: 1.5, vol: 0.55, plantee: 1.5 };
const fendoirIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'cra'; } catch (e) { return false; } };
{ const L = SORTS_LEG.bworker; if (L) Object.defineProperty(L, 'parClasse', { get: () => (hacheBoomIci() ? { iop: HACHE_BOOM } : fendoirIci() ? { cra: Object.assign({ ligne: true, largeur: 2 * FENDOIR.demiLarge }, FENDOIR) } : undefined), enumerable: true, configurable: true }); }
{ const o = OBJETS['leg-bworker']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (fendoirIci() ? 'Sort Flèche fendoir (touche 3) : une lourde flèche à tête de hache qui part en ligne sur ' + FENDOIR.portee / S + ' cases et fend tout sur ' + String(2 * FENDOIR.demiLarge / S).replace('.', ',') + ' case de large : chaque monstre touché prend ' + FENDOIR.mult + ' fois tes dégâts, est écarté sur le côté (pas les boss) et ralenti de 30 % pendant ' + String(FENDOIR.lent).replace('.', ',') + ' s. Et sous 30 % de vie, tu entres en rage : tu frappes 30 % plus vite. Recharge ' + FENDOIR.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); } }
function flecheFendoir() { const g = new T.Group(), tige = boite(0.07, 0.07, 1.1, '#6a4a2a'); tige.position.z = -0.35; g.add(tige);
  [-1, 1].forEach((sg) => { const p = boite(0.008, 0.16, 0.22, '#d8c8a0'); p.position.set(0, sg * 0.05, -0.85); p.rotation.x = sg * 0.5; g.add(p); });
  const sh = new T.Shape(); sh.moveTo(0, 0.1); sh.quadraticCurveTo(0.35, 0.12, 0.62, 0.42); sh.quadraticCurveTo(0.74, 0, 0.62, -0.42); sh.quadraticCurveTo(0.35, -0.12, 0, -0.1); sh.closePath(); /* (une lame en croissant, vue de dessus) */
  const geo = new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 8 }); geo.translate(0, 0, -0.035);
  [-1, 1].forEach((sg) => { const l = maille(geo, '#9aa3ad'); l.rotation.x = -Math.PI / 2; l.rotation.z = sg > 0 ? 0 : Math.PI; l.position.z = 0.28; g.add(l); /* (hache double, les deux lames sur les cotes) */
    const fil = maille(new T.BoxGeometry(0.05, 0.08, 0.8), '#eef2f6'); fil.position.set(sg * 0.68, 0, 0.28); g.add(fil); });
  const douille = maille(new T.CylinderGeometry(0.11, 0.11, 0.3, 10), '#5a5f66'); douille.rotation.x = Math.PI / 2; douille.position.z = 0.28; g.add(douille);
  const pic = maille(new T.ConeGeometry(0.09, 0.34, 6), '#c8ccd2'); pic.rotation.x = Math.PI / 2; pic.position.z = 0.58; g.add(pic); /* (la pointe de pioche devant) */
  g.traverse((o) => { o.raycast = () => {}; }); return g; }
function tirerFendoir(pt) {
  const c0 = combat, st = statsPerso(), pp = paysanMesh.position, F = FENDOIR; let vise = pt ? new T.Vector3(pt.x, 0, pt.z) : null;
  if (!vise || Math.hypot(vise.x - pp.x, vise.z - pp.z) < 0.05) { const m = plusProcheDe(pp.x, pp.z, F.portee + 3); vise = m ? new T.Vector3(m.x, 0, m.z) : new T.Vector3(pp.x + Math.sin(paysanMesh.rotation.y), 0, pp.z + Math.cos(paysanMesh.rotation.y)); }
  const a = Math.atan2(vise.x - pp.x, vise.z - pp.z), dir = new T.Vector3(Math.sin(a), 0, Math.cos(a)), cote = new T.Vector3(dir.z, 0, -dir.x); tournerBase(vise.x, vise.z);
  gesteSB(['tir_2', 'tir_1'], 0.5, { bloque: 0, debut: 0.2 }); son('arc', undefined, 0, -500); secousse(0.07, 0.16);
  const x0 = pp.x, z0 = pp.z, de = pointeArc(paysanMesh), fin = new T.Vector3(x0 + dir.x * F.portee, 0, z0 + dir.z * F.portee); fin.y = solA(fin.x, fin.z) + 0.15;
  const DF = typeof legDessine === 'function' && legDessine('fendoir') ? LEG_DESSIN.fendoir : null; /* (DF : son dessin refait, 29zzzzze-leg-dessine.js) */
  const fl = DF ? DF.fleche() : flecheFendoir(); fl.scale.setScalar(1.25); fl.position.copy(de); scene.add(fl); fl.lookAt(fin); decocher(de, fin); if (DF) DF.lancer(de.x, de.z, fin.x, fin.z, F.vol, F.demiLarge); else emettre(FX_FUM, 5, { x: de.x, y: de.y, z: de.z, r: 0.2, v: [dir.x * 2, 0.3, dir.z * 2], dv: 0.6, vie: [0.4, 0.6], taille: [0.25, 0.8], c: ['#d8cbb0', '#b8a888'], a: 0.5, frein: 2 });
  const touches = new Set(), avant = new T.Vector3(); let t = 0, sillon = 0;
  vieFxSB((dt) => { t += dt; const k = Math.min(1, t / F.vol), e = 1 - (1 - k) * (1 - k) * 0.35 - 0.65 * (1 - k) * 0 /* (lourde : elle ralentit un peu) */; avant.copy(fl.position);
    fl.position.lerpVectors(de, fin, k); if (DF) { const j = Math.min(1, k * 3.2); fl.position.y = de.y + (solA(fl.position.x, fl.position.z) + 0.3 - de.y) * j * (2 - j); } else fl.position.y += Math.sin(k * Math.PI) * 0.35; /* (DF : elle descend vite au ras du sol, comme un soc) */ if (fl.position.distanceToSquared(avant) > 1e-6) fl.lookAt(fl.position.clone().multiplyScalar(2).sub(avant)); fl.rotateZ(Math.sin(t * 20) * 0.03);
    const P = fl.position, ys = solA(P.x, P.z);
    if (!DF && (sillon += dt) > 0.035) { sillon = 0; tacheSol(P.x, ys, P.z, 0.5, '#8a7a5a', 0.35, 1.0); poussiere(P.x + cote.x * 0.9, ys, P.z + cote.z * 0.9, 2); poussiere(P.x - cote.x * 0.9, ys, P.z - cote.z * 0.9, 2); } /* (le souffle de la lame souleve la poussiere des deux cotes) */
    if (!DF) emettre(FX_VIF, 2, { x: P.x, y: P.y, z: P.z, r: 0.5, dv: 0.6, vie: [0.15, 0.25], taille: [0.12, 0.03], c: ['#ffffff', '#c8d2dc'], a: 0.9, etire: 0.05 });
    if (!c0.fin) monstresActifs().forEach((o) => { if (touches.has(o)) return; const rx = o.x - x0, rz = o.z - z0, av = rx * dir.x + rz * dir.z, lat = rx * cote.x + rz * cote.z, r = o.d.corps || 0.4;
      if (av < -r || av > Math.hypot(P.x - x0, P.z - z0) + r || Math.abs(lat) > F.demiLarge + r) return; touches.add(o);
      const yo = o.m ? o.m.position.y : ys, q = new T.Vector3(o.x, yo + (o.haut || 1.2) * 0.5, o.z), sg = lat >= 0 ? 1 : -1;
      if (DF) edMasque({ onde: edRien, etoileImpact: edRien }, () => blesser(o, Math.round(st.deg * F.mult), true)); else blesser(o, Math.round(st.deg * F.mult), true); if (DF) DF.touche(q, sg); else { etoileImpact(q, 1.2, '#eef2f6'); mottes(o.x, yo, o.z, 4, 0.5); emettre(FX_VIF, 10, { x: q.x, y: q.y, z: q.z, r: 0.2, v: [cote.x * sg * 3, 1.5, cote.z * sg * 3], dv: 2, vie: [0.2, 0.35], taille: [0.12, 0.03], c: ['#ffffff', '#ffe08a'], a: 1, etire: 0.04, grav: 6 }); }
      if (o.etat === 'actif') { o.ventT = Math.max(o.ventT || 0, F.lent * mxc()); if (!(o.ventM > 1)) o.ventM = 1; /* (-30 % de vitesse, le ralenti de la Tempete de feuilles) */
        const loin = Math.max(0, F.demiLarge + F.ecart - Math.abs(lat)); if (loin > 0.2) glisserMonstre(o, o.x + cote.x * sg * loin, o.z + cote.z * sg * loin, 0.3);
        chiffre('Ralenti', new T.Vector3(o.x, yo + (o.haut || 1.2) + 0.6, o.z), 'vol'); } });
    if (k < 1) return false;
    const yf = solA(fin.x, fin.z); if (DF) { secousse(0.14, 0.24); let s3 = 0; const cx = fin.x - dir.x * 0.6, cz = fin.z - dir.z * 0.6; minuteurBase((d3) => { s3 += d3; if (combat !== c0 || s3 > F.plantee + 0.26) { jeter(fl); return true; }
      const p = Math.min(1, s3 / 0.07) * 1.08 + Math.sin(s3 * 46) * 0.13 * Math.exp(-s3 * 6), ex = Math.max(0, s3 - F.plantee), av = -0.2 + ex * 5, f = new T.Vector3(dir.x * Math.cos(p), -Math.sin(p), dir.z * Math.cos(p)); /* (le fil dans la terre, le manche en l'air ; elle vibre sous le choc, puis s'enfonce) */
      fl.position.set(cx + f.x * av, yf + 0.04 + f.y * av - ex * 3, cz + f.z * av); fl.lookAt(fl.position.x + f.x, fl.position.y + f.y, fl.position.z + f.z); return false; }); return true; } /* (« que la hache reste plantee dans le sol a la fin, au moins 1/2 secondes pour plus de realisme », Mathieu, 27/12/2026) */
    fl.position.set(fin.x, yf + 0.35, fin.z); secousse(0.12, 0.22); mottes(fin.x, yf, fin.z, 10, 0.8); poussiere(fin.x, yf, fin.z, 8); onde(fin.x, yf + 0.05, fin.z, 1.4, '#c8b890', 0.35, 0.5); if (typeof cratere === 'function') cratere(fin.x, yf, fin.z, 0.7);
    let s2 = 0; minuteurBase((d3) => { s2 += d3; if (combat !== c0) { jeter(fl); return true; } if (s2 > 1.2) fl.position.y = yf + 0.35 - (s2 - 1.2) * 1.2; if (s2 > 1.8) { jeter(fl); return true; } return false; }); /* (plantee au sol, puis elle s'enfonce) */
    return true; }, () => { if (fl.parent && !(combat === c0)) jeter(fl); });
  return true;
}
{ const exF = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (fendoirIci() && legDe(emp) === 'bworker' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return;
    if (tirerFendoir(pt)) { c[cdLeg(emp)] = FENDOIR.recharge; if (compter && c.st) c.st.sorts++; } return; }
  return exF.apply(this, arguments); }; }

/* ---------- LA VISEE MUTAGENE (Cra, Lunettes du Docteur, compte de Mathieu) ----------
   (16/12/2026, Mathieu, sur la Lunette de visee proposee : « +1 portee, +10 % de vitesse d'attaque bonus, les fleches envoient le serum mutagene sur les monstres
   touches, ca les empoisonne (15 % de tes degats par seconde pendant 4 s, cumulable x3 au max sur une meme cible) ».) Pendant 6 s : +1 case de portee, 10 % de
   fleches en plus, et chaque fleche de base qui touche pose une dose de mutagene : 15 % de tes degats par seconde pendant 4 s ; jusqu'a 3 doses sur un meme
   monstre (45 % par seconde), une 4e remplace la plus ancienne. Le poison continue apres la fin de la visee. Recharge 16 s. */
const VISEE_MUTA = { nom: 'Visée mutagène', teinte: '#7fe33a', recharge: 16, instant: true, duree: 6, portee: 1 * S, cadence: 1.1, part: 0.15, poison: 4, max: 3 };
function viseeCadence() { return combat && !combat.fin && combat.viseeMuta > 0 ? 1 + (VISEE_MUTA.cadence - 1) * (combat.viseeMx || 1) : 1; } /* (viseeMx : les cristaux des Lunettes, 27/12/2026) */
function viseePortee() { return combat && !combat.fin && combat.viseeMuta > 0 ? VISEE_MUTA.portee : 0; }
const viseeIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'cra'; } catch (e) { return false; } };
{ const L = SORTS_LEG.docteur; if (L) Object.defineProperty(L, 'parClasse', { get: () => (serumIci() ? { iop: SERUM_MUTA } : viseeIci() ? { cra: VISEE_MUTA } : undefined), enumerable: true, configurable: true }); }
{ const o = OBJETS['leg-docteur']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (viseeIci() ? 'Sort Visée mutagène (touche 3) : pendant ' + VISEE_MUTA.duree + ' s, +' + VISEE_MUTA.portee / S + ' case de portée, ' + Math.round((VISEE_MUTA.cadence - 1) * 100) + ' % de flèches en plus, et chaque flèche qui touche injecte le mutagène du Docteur : ' + Math.round(VISEE_MUTA.part * 100) + ' % de tes dégâts par seconde pendant ' + VISEE_MUTA.poison + ' s, jusqu\'à ' + VISEE_MUTA.max + ' doses sur un même monstre. Recharge ' + VISEE_MUTA.recharge + ' s.' : lire.call(o)), enumerable: true, configurable: true }); } }
function doseMutagene(c, mo) { /* une dose de mutagene sur le monstre ; les doses coulent toutes les 0,5 s (src 'mutagene') */
  const V = VISEE_MUTA, par = Math.max(1, statsPerso().deg * V.part * (c.viseeMx || 1)), P = mo.mutagene || (mo.mutagene = { L: [], tic: 0 });
  if (P.L.length >= V.max) { P.L.sort((a, b) => a[1] - b[1]); P.L[0] = [par, V.poison]; } else P.L.push([par, V.poison]); /* (au-dela de 3 doses, la plus ancienne est remplacee : le poison est rafraichi, pas cumule) */
  if (c.mutagenes) { c.mutagenes.add(mo); return; } c.mutagenes = new Set([mo]);
  const DV = (typeof legDessine === 'function' && legDessine('visee')); if (DV) LEG_DESSIN.visee.dose(c); /* (27/12/2026 : une cloque dessinee par dose, 29zzzzze) */
  effets.push((dt) => { if (combat !== c || c.fin) { c.mutagenes.forEach((o) => { o.mutagene = null; }); c.mutagenes = null; return true; }
    c.mutagenes.forEach((o) => { const Q = o.mutagene; if (!Q || o.etat !== 'actif') { o.mutagene = null; c.mutagenes.delete(o); return; }
      Q.tic += dt; if (Q.tic >= 0.5) { const p = Q.tic; Q.tic = 0; let n = 0; Q.L.forEach((x) => { n += x[0] * Math.min(p, x[1]); x[1] -= p; }); Q.L = Q.L.filter((x) => x[1] > 0.001); if (n > 0) blesser(o, Math.max(1, Math.round(n)), false, 'mutagene'); if (!Q.L.length || o.etat !== 'actif') { o.mutagene = null; c.mutagenes.delete(o); return; } }
      const y = o.m ? o.m.position.y : 0; if (!DV && fxAlea() < dt * (3 + 3 * Q.L.length)) emettre(FX_VIF, 1, { x: o.x + (fxAlea() - 0.5) * 0.6, y: y + (o.haut || 1) * (0.3 + 0.5 * fxAlea()), z: o.z + (fxAlea() - 0.5) * 0.6, v: [0, 1.1, 0], dv: 0.3, vie: [0.4, 0.7], taille: [0.12, 0.03], c: ['#eaffc8', '#7fe33a'], a: 0.9, frein: 0.6 }); }); /* (des bulles vertes, plus nombreuses avec les doses) */
    if (!c.mutagenes.size) { c.mutagenes = null; return true; } return false; }); }
let FRAPPE_MUTA = false;
{ const bM = blesser; blesser = function (mo, n, gros, src) { const r = bM.apply(this, arguments); if (FRAPPE_MUTA && src == null && mo && mo.etat === 'actif' && combat && !combat.fin) { FRAPPE_MUTA = false; doseMutagene(combat, mo); } return r; }; } /* (la fleche de base du Cra : la premiere cible blessee a l'impact prend la dose) */
{ const eF = effetFrappe; effetFrappe = function (classe, pv, auImpact, feu) { if (classe === 'cra' && combat && !combat.fin && combat.viseeMuta > 0 && typeof auImpact === 'function') { const c0 = combat, f0 = auImpact;
    auImpact = function () { FRAPPE_MUTA = true; try { return f0.apply(this, arguments); } finally { FRAPPE_MUTA = false; if (combat === c0 && pv && !(typeof legDessine === 'function' && legDessine('visee'))) emettre(FX_VIF, 8, { x: pv.x, y: pv.y, z: pv.z, r: 0.12, v: [0, 1.6, 0], dv: 2.4, vie: [0.25, 0.45], taille: [0.13, 0.03], c: ['#eaffc8', '#8cff3a', '#4fae1a'], a: 1, grav: 6, frein: 1 }); } }; } /* (une giclee de mutagene a l'impact) */
  return eF.call(this, classe, pv, auImpact, feu); }; }
function viseeMutaCra() {
  const c = combat, pp = paysanMesh.position, y = solA(pp.x, pp.z), V = VISEE_MUTA; c.viseeMuta = V.duree; c.viseeMx = mxc(); son('sort'); gesteSB(['vise_1'], 0.55, { bloque: 0 });
  chiffre(V.nom, new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); const DV = (typeof legDessine === 'function' && legDessine('visee')); if (DV) { LEG_DESSIN.visee.lancer(c); vieFxSB((dt) => { c.viseeMuta -= dt; return !(c.viseeMuta > 0); }, () => { c.viseeMuta = 0; }); return; } /* (27/12/2026 : les verres dessines, 29zzzzze) */
  flashLumiere(pp.x, y + 1.6, pp.z, '#8cff3a', 2.6, 6, 0.4);
  { const h = pointSB('Head', 1.45); emettre(FX_VIF, 20, { x: h.x, y: h.y, z: h.z, r: 0.15, v: [0, 1.2, 0], dv: 3, vie: [0.3, 0.55], taille: [0.16, 0.03], c: ['#ffffff', '#c8ff8a', '#7fe33a'], a: 1, frein: 2 }); } /* (les lunettes s'allument : un eclat vert au visage) */
  { const R = statsPerso().portee; anneauSolSB(pp.x, y, pp.z, R * 0.55, R, '#4fae1a', 0.9, 0.85, 0.03); onde(pp.x, y + 0.06, pp.z, 1.6, '#7fe33a', 0.35, 0.6); } /* (sa nouvelle portee au sol) */
  let t = 0; vieFxSB((dt) => { c.viseeMuta -= dt; t += dt; const h = pointSB('Head', 1.45);
    if (fxAlea() < dt * 14) lueur(new T.Vector3(h.x + (fxAlea() - 0.5) * 0.25, h.y + (fxAlea() - 0.3) * 0.2, h.z + (fxAlea() - 0.5) * 0.25), fxAlea() < 0.5 ? '#8cff3a' : '#c8ff8a', 0.7, 0.3); /* (les verres luisent vert tant que dure la visee) */
    if (fxAlea() < dt * 6) { const q = paysanMesh.position; emettre(FX_VIF, 1, { x: q.x + (fxAlea() - 0.5) * 0.7, y: q.y + 0.3, z: q.z + (fxAlea() - 0.5) * 0.7, v: [0, 1.8, 0], dv: 0.4, vie: [0.5, 0.8], taille: [0.1, 0.03], c: ['#eaffc8', '#7fe33a'], a: 1, frein: 0.6 }); }
    return !(c.viseeMuta > 0); }, () => { c.viseeMuta = 0; const q = paysanMesh.position; emettre(FX_LUM, 8, { x: q.x, y: q.y + 1.3, z: q.z, r: 0.3, dv: 0.8, vie: [0.2, 0.35], taille: [0.12, 0.02], c: ['#ffffff', '#8cff3a'], a: 0.8 }); });
}
{ const exM = executerLeg; executerLeg = function (emp, pt, compter, tire) { if (viseeIci() && legDe(emp) === 'docteur' && !tire) { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0 || c.viseeMuta > 0) return;
    c[cdLeg(emp)] = VISEE_MUTA.recharge; if (compter && c.st) c.st.sorts++; viseeMutaCra(); return; }
  return exM.apply(this, arguments); }; }
{ const nD = noterDegats; noterDegats = function (src, n, nom) { return nD.call(this, src, n, nom || (src === 'mutagene' ? 'Mutagène du Docteur' : src === 'volee' ? 'Volée empoisonnée' : nom)); }; } /* (16/12/2026, « ca compte bien comme un poison ? », Mathieu : le mutagene et le poison de la Volee ont leur ligne dans le bilan ; la Volee double aussi le mutagene, plus haut) */

/* ---------- LES LEGENDAIRES DE L'OSAMODAS (compte de Mathieu) ----------
   (16/12/2026, au formulaire, Mathieu : le Bwork de garde pour le Casque du Bworker, les Crocs venimeux pour le Fouet du Koulosse, les Porcelets de boue pour le
   Fouet du Dragon Cochon ; « laisse lui la tourelle, faut juste la refaire bien propre » pour les Lunettes du Docteur, 29zh-objets-labo.js). Leurs coups sont ceux
   d'invocations (SRC_DEG a leur nom) : les +15 % des Lunettes, la Galvanisation et la Force du nombre comptent ; ils nourrissent la Force du nombre */
const osaLegIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso && classeDe() === 'osa'; } catch (e) { return false; } };
const BWORK_GARDE = { nom: 'Bwork de garde', teinte: '#c08a4a', recharge: 16, portee: 10, zone: 1.4, duree: 10, pv: 0.7, armure: 0.5, part: 0.6, allonge: 2.2, ouv: 1.2, cadence: 1.1, taille: 0.85, vitesse: 3 }; /* (allonge : la portee de son coup de hache, 1,1 case ; ouv : la demi-ouverture de l'arc devant lui, 70 degres) */
const CROCS_VENIN = { nom: 'Crocs venimeux', teinte: '#79b54a', recharge: 15, instant: true, duree: 8 };
const PORCELETS = { nom: 'Porcelets de boue', teinte: '#8e6640', recharge: 14, portee: 10, zone: 1.4, n: 3, part: 1, rayon: 1 * S, lent: 2, lentV: 0.6, vitesse: 7.5, vie: 3.5 };
['Bwork de garde', 'Porcelets de boue'].forEach((n) => SOURCES_INVOC.add(n)); /* (les +15 % des Lunettes du Docteur) */
const SOURCES_CROCS = new Set(['Bouftou invoqué', 'Bouture', 'Dragonnet', 'Tourelle à cawottes', 'Craqueboule', 'Bwork de garde', 'Porcelets de boue', 'Rappel', 'Sort légendaire : Têtes de l\'Ancestral']);
/* les sorts et leurs textes */
{ const L = SORTS_LEG.bworker; if (L) Object.defineProperty(L, 'parClasse', { get: () => (hacheBoomIci() ? { iop: HACHE_BOOM } : fendoirIci() ? { cra: Object.assign({ ligne: true, largeur: 2 * FENDOIR.demiLarge }, FENDOIR) } : osaLegIci() ? { osa: BWORK_GARDE } : undefined), enumerable: true, configurable: true }); }
{ const L = SORTS_LEG.koulosse; if (L) Object.defineProperty(L, 'parClasse', { get: () => (contagionIci() ? { iop: Object.assign({ portee: porteeMono() }, CONTAGION) } : voleeIci() ? { cra: Object.assign({ portee: statsPerso().portee, ligne: true, largeur: 1.2 }, VOLEE_POISON) } : osaLegIci() ? { osa: CROCS_VENIN } : undefined), enumerable: true, configurable: true }); }
{ const L = SORTS_LEG.dcochon; if (L) Object.defineProperty(L, 'parClasse', { get: () => (bourbierIci() ? { iop: BOURBIER } : osaLegIci() ? { osa: PORCELETS } : undefined), enumerable: true, configurable: true }); }
const texteOsaLeg = (o, lire, t) => { const a = lire.call(o) || '', i = a.indexOf('. Et '); return osaLegIci() ? (i >= 0 ? t.replace(/\.$/, '') + a.slice(i) : t) : a; }; /* (le passif de la piece reste au bout) */
{ const o = OBJETS['leg-bworker']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => texteOsaLeg(o, lire, 'Sort Bwork de garde (touche 3) : un Bwork à massue te rejoint là où tu vises (jusqu\'à 5 cases de toi) et se bat ' + BWORK_GARDE.duree + ' s. Il a ' + Math.round(BWORK_GARDE.pv * 100) + ' % de ta vie et son armure lui fait encaisser ' + Math.round(BWORK_GARDE.armure * 100) + ' % des coups ; les monstres au contact à moins de 3 cases de lui le frappent au lieu de toi (pas les boss, ni les demi-boss, ni les tireurs). Sa massue balaie un arc devant lui : ' + String(BWORK_GARDE.part).replace('.', ',') + ' fois tes dégâts à chaque monstre touché. Et sous 30 % de vie, tu entres en rage : tu frappes 30 % plus vite. Recharge ' + BWORK_GARDE.recharge + ' s.'), enumerable: true, configurable: true }); } }
Object.keys(OBJETS).forEach((id) => { const o = OBJETS[id]; if (!o || !/-fouet$/.test(id) || (o.leg !== 'koulosse' && o.leg !== 'dcochon')) return; const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  const t = o.leg === 'koulosse' ? 'Sort Crocs venimeux (touche 4) : pendant ' + CROCS_VENIN.duree + ' s, chaque coup de tes invocations empoisonne le monstre touché (le poison du Koulosse : 3 % de sa vie par seconde pendant 4 s, 200 au moins, 550 au plus). Recharge ' + CROCS_VENIN.recharge + ' s.'
    : 'Sort Porcelets de boue (touche 4) : ' + PORCELETS.n + ' porcelets de boue jaillissent là où tu vises (jusqu\'à 5 cases de toi) et foncent chacun sur un monstre ; ils éclatent à son contact : ' + PORCELETS.part + ' fois tes dégâts aux monstres à 1 case, ralentis de ' + Math.round((1 - PORCELETS.lentV) * 100) + ' % pendant ' + PORCELETS.lent + ' s. Tant qu\'ils courent, chacun compte dans ta Force du nombre. Recharge ' + PORCELETS.recharge + ' s.';
  Object.defineProperty(o, 'pouvoir', { get: () => texteOsaLeg(o, lire, t), enumerable: true, configurable: true }); });

/* --- le Bwork de garde : il prend la case de la Bouture (combat.bouture, garde: true) pour que les monstres le frappent (21-combat.js, surBo) ; la vraie
   Bouture passe avant lui : s'il y en a une, il se bat sans attirer, et reprend la case quand elle s'en va --- */
const VEC_GARDE = new T.Vector3();
function finBworkGarde(c, abattu) { const g = c && c.bworkGarde; if (!g) return; c.bworkGarde = null; if (c.bouture === g) c.bouture = null; if (g.barre) g.barre.remove();
  if (g.m) { const p = g.m.position; pouf(p.x, p.y + 0.6, p.z, 2.2, abattu ? '#6b4528' : '#c08a4a'); poussiere(p.x, p.y, p.z, 8, 1.1, '#9a7650'); jeter(g.m); } }
function bworkGardeOsa(pt) {
  const c0 = combat, B = BWORK_GARDE; finBworkGarde(c0, false); const q = pointSort(pt, B.portee), x = q.x, z = q.z, y = hauteurSol(x, z, caseIci(x, z)), pp = paysanMesh.position, st = statsPerso(), pv = Math.round(st.pvMax * B.pv * mxc());
  const g = c0.bworkGarde = { garde: true, x, z, ry: Math.atan2(pp.x - x, pp.z - z), vie: B.duree * mxc(), pv, pvMax: pv, cd: 0.7, chute: 0.3, m: null, frappe: 0, eclat: 0, posee: false }; if (!c0.bouture) c0.bouture = g;
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre); g.barre = barre;
  cercleInvocation(x, y, z); chiffre(B.nom, new T.Vector3(x, y + 3.2, z), 'gros'); son('sort');
  const poserBw = () => { if (combat !== c0 || c0.bworkGarde !== g || !MODELES['bwork-v2']) return; const m = cloner('bwork-v2'); m.traverse((o) => { o.raycast = () => {}; });
    const anneau = new T.Mesh(new T.RingGeometry(0.75, 0.95, 32), new T.MeshBasicMaterial({ color: '#56d27a', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; m.add(anneau);
    g.echelle = m.scale.x * B.taille; m.scale.setScalar(g.echelle); poser(m, x, y + 6, z, g.ry); g.m = m; };
  if (MODELES['bwork-v2']) poserBw(); else chargerSquelettes(['bwork-v2']).then(poserBw);
  if (!c0.bworkGardeVu) { c0.bworkGardeVu = true; toast('Le Bwork de garde attire les coups des monstres autour de lui pendant ' + B.duree + ' s.', 'or'); }
}
function arcBworkGarde(g) { /* le coup de hache : un arc devant lui, chaque monstre dedans */
  const c = combat, B = BWORK_GARDE, st = statsPerso(), y = solA(g.x, g.z); let n = 0;
  c.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const dx = o.x - g.x, dz = o.z - g.z, d = Math.hypot(dx, dz); if (d > B.allonge + 0.35 * (o.d.ombre || 1)) return;
    let e = Math.atan2(dx, dz) - g.ry; e = Math.atan2(Math.sin(e), Math.cos(e)); if (d > 0.6 && Math.abs(e) > B.ouv) return;
    blesser(o, Math.max(1, Math.round(st.deg * B.part * galvaDegOsa()))); n++; if (o.m) etoileImpact(new T.Vector3(o.x, o.m.position.y + (o.haut || 1) * 0.5, o.z), 0.75, '#e8c08a'); });
  { const geo = new T.RingGeometry(0.5, B.allonge, 24, 1, -B.ouv, 2 * B.ouv), m = new T.Mesh(geo, fxMat('#fff1d0', 0.75)); m.rotation.x = -Math.PI / 2; m.rotation.z = g.ry - Math.PI / 2; m.position.set(g.x, y + 0.35, g.z); m.renderOrder = 3; scene.add(m);
    fxVie(m, 0.22, (k) => { m.material.opacity = 0.75 * (1 - k); m.scale.setScalar(0.8 + 0.25 * k); }); } /* (la trace blanche du coup, en eventail devant lui) */
  if (n) { poussiere(g.x + Math.sin(g.ry) * 1.2, y, g.z + Math.cos(g.ry) * 1.2, 5, 0.7, '#9a7650'); }
}
function majBworkGarde(dt) {
  const c = combat, g = c && c.bworkGarde; if (!g) return; if (!c.bouture) c.bouture = g; const B = BWORK_GARDE;
  g.vie -= dt; if (g.vie <= 0) { finBworkGarde(c, false); return; } if (!g.m) return; const m = g.m, an = m.userData.anim;
  if (g.barre) { g.barre.firstChild.style.width = Math.max(0, Math.min(100, 100 * g.pv / g.pvMax)).toFixed(0) + '%'; versEcran(VEC_GARDE.set(g.x, m.position.y + 2.7 * B.taille, g.z), g.barre); }
  let haut = 0; if (g.chute > 0) { g.chute -= dt; haut = Math.pow(Math.max(0, g.chute) / 0.3, 2) * 6; if (g.chute <= 0) { const y = solA(g.x, g.z); secousse(0.14, 0.25); onde(g.x, y + 0.05, g.z, 2.4, '#c08a4a', 0.4, 0.8); poussiere(g.x, y, g.z, 12, 1.6, '#9a7650'); mottes(g.x, y, g.z, 8, 0.8); if (typeof cratere === 'function') cratere(g.x, y, g.z, 0.9, 1.2); g.posee = true; } } /* (il tombe du ciel et atterrit lourdement) */
  g.cd -= dt; if (g.frappe > 0) g.frappe -= dt; let v = 0; const cib = g.posee ? plusProcheMonstre(g) : null;
  if (cib) { const d = Math.hypot(cib.x - g.x, cib.z - g.z);
    if (d > B.allonge - 0.3 + 0.3 * (cib.d.ombre || 1)) { if (!(g.frappe > 0)) { const w = prochainPas(g, cib.x, cib.z, dt), dx = w.x - g.x, dz = w.z - g.z, L = Math.hypot(dx, dz) || 1; v = vitInvocOsa(B.vitesse); g.x += dx / L * Math.min(L, v * dt); g.z += dz / L * Math.min(L, v * dt); tourner(g, Math.atan2(dx, dz), dt); } }
    else { tourner(g, Math.atan2(cib.x - g.x, cib.z - g.z), dt); if (g.cd <= 0) { g.cd = B.cadence / galvaCadOsa(); g.frappe = 0.55; if (an) { const a = jouerAnim(an, piocher(an, 'coup'), 0.08); if (a) a.timeScale = 1.3; }
      const c0 = c; setTimeout(() => { if (combat !== c0 || c0.fin || c0.bworkGarde !== g) return; arcBworkGarde(g); }, 300); } } }
  if (an) { if (!(g.frappe > 0)) { const fam = v > 0.1 ? 'marche' : 'repos'; if (an.fam !== fam) jouerAnim(an, piocher(an, fam), 0.2); if (fam === 'marche' && an.A[an.cour]) an.A[an.cour].timeScale = Math.min(2.4, 1.1 * v / 2.6); }
    an.mixer.update(dt); } const choc = Math.max(0, g.eclat) / 0.16; g.eclat = Math.max(0, g.eclat - dt); /* (un coup recu : il se tasse un instant, sans changer de couleur) */
  m.position.set(g.x, hauteurSol(g.x, g.z, caseIci(g.x, g.z)) + haut, g.z); m.rotation.y = g.ry; m.scale.setScalar(g.echelle * (1 - 0.05 * choc) * Math.min(1, g.vie / 0.3 + 0.0001));
}
{ const fB = finBouture; finBouture = function (c, abattu) { if (c && c.bouture && c.bouture.garde) { finBworkGarde(c, abattu); return; } return fB.apply(this, arguments); }; }
{ const bB = blesserBouture; blesserBouture = function (bo, dg) { if (!bo || !bo.garde) return bB.apply(this, arguments); if (bo.pv <= 0) return; const n = Math.max(1, Math.round(dg * BWORK_GARDE.armure)); bo.pv -= n; bo.eclat = 0.16;
    if (bo.m) chiffre('-' + fmt(n), new T.Vector3(bo.x, bo.m.position.y + 2.4 * BWORK_GARDE.taille, bo.z)); if (bo.pv <= 0) finBworkGarde(combat, true); }; }
{ const bO = boutureOsa; boutureOsa = function () { const c = combat; if (c && c.bouture && c.bouture.garde) c.bouture = null; return bO.apply(this, arguments); }; } /* (la vraie Bouture prend la case, le Bwork reste) */
{ const mB = majBouture; majBouture = function (dt) { const c = combat; if (!(c && c.bouture && c.bouture.garde)) mB.apply(this, arguments);
    if (c && c.bworkGarde) { const p = SRC_DEG; SRC_DEG = 'Bwork de garde'; try { majBworkGarde(dt); } finally { SRC_DEG = p; } } }; }
INVOCS_NOMBRE.push((c) => c.bworkGarde && c.bworkGarde.m && c.bouture !== c.bworkGarde); /* (dans la case de la Bouture, il compte deja) */

/* --- les Crocs venimeux : pendant 8 s, chaque coup d'une invocation empoisonne (le poison de la Fumee du Koulosse, empoisonnerFumee, 21-combat.js) --- */
function invocsVisibles(c) { const L = invocsEchange(c).map((iv) => ({ x: iv.x, z: iv.z, y: iv.m.position.y, h: 1.2 }));
  if (c.bworkGarde && c.bworkGarde.m && c.bouture !== c.bworkGarde) L.push({ x: c.bworkGarde.x, z: c.bworkGarde.z, y: c.bworkGarde.m.position.y, h: 2 });
  if (c.tourelleDoc && c.tourelleDoc.M) L.push({ x: c.tourelleDoc.x, z: c.tourelleDoc.z, y: c.tourelleDoc.M.g.position.y, h: 1.2 });
  (c.porcelets || []).forEach((p) => { if (p.m && !p.fini) L.push({ x: p.x, z: p.z, y: p.m.position.y, h: 0.6 }); }); return L; }
function crocsVenimeux() {
  const c = combat, pp = paysanMesh.position, y = solA(pp.x, pp.z), C = CROCS_VENIN; c.crocsVenin = C.duree * mxc(); c.crocsM = mxc(); son('sort'); gesteSB(['invocation_1'], 0.55, { bloque: 0 });
  chiffre(C.nom, new T.Vector3(pp.x, y + 2.1, pp.z), 'butin'); onde(pp.x, y + 0.05, pp.z, 2.4, '#79b54a', 0.45, 0.8); flashLumiere(pp.x, y + 1.3, pp.z, '#8fd84e', 2.4, 6, 0.35);
  emettre(FX_FUM, 10, { x: pp.x, y: y + 0.8, z: pp.z, r: 0.5, v: [0, 0.6, 0], dv: 0.8, vie: [0.6, 1], taille: [0.4, 1.2], c: ['#9fe06a', '#5f9a32'], a: 0.5, frein: 1.5 });
  const de = new T.Vector3(pp.x, y + 1.2, pp.z); invocsVisibles(c).forEach((q) => { const Li = lienSB('#eaffc8', '#5fae2a', 0.14, 16), B = new T.Vector3(q.x, q.y + q.h * 0.6, q.z); let t = 0; /* (un filet vert file vers chaque invocation) */
    vieFxSB((dt) => { t += dt; Li.maj(de, B, 0.5, 0.1, t, Math.max(0, 1 - t / 0.45)); if (t > 0.2 && !Li.ok) { Li.ok = true; emettre(FX_FUM, 5, { x: B.x, y: B.y, z: B.z, r: 0.3, v: [0, 0.5, 0], vie: [0.5, 0.8], taille: [0.3, 0.8], c: ['#9fe06a', '#5f9a32'], a: 0.55, frein: 1.5 }); } return t >= 0.45; }, () => Li.fin()); });
  vieFxSB((dt) => { c.crocsVenin -= dt; if (fxAlea() < dt * 14) invocsVisibles(c).forEach((q) => { emettre(FX_FUM, 1, { x: q.x + (fxAlea() - 0.5) * 0.8, y: q.y + q.h * (0.3 + fxAlea() * 0.6), z: q.z + (fxAlea() - 0.5) * 0.8, v: [0, 0.5, 0], vie: [0.7, 1.1], taille: [0.45, 1.1], c: ['#8fe04a', '#4f9a22'], a: 0.65, frein: 1.5 }); if (fxAlea() < 0.6) emettre(FX_VIF, 1, { x: q.x + (fxAlea() - 0.5) * 0.6, y: q.y + q.h * 0.8, z: q.z + (fxAlea() - 0.5) * 0.6, r: 0.03, dv: 0.3, vie: [0.4, 0.6], taille: [0.1, 0.03], c: ['#d8ff9a', '#6fd02a'], grav: 6 }); lueur(new T.Vector3(q.x + (fxAlea() - 0.5) * 0.6, q.y + q.h * (0.4 + fxAlea() * 0.5), q.z + (fxAlea() - 0.5) * 0.6), '#8fe04a', 0.9, 0.4); });
    return !(c.crocsVenin > 0); }, () => { c.crocsVenin = 0; }); /* (un nuage vert flotte sur elles tant que durent les crocs) */
}
{ const bC = blesser; blesser = function (mo, n, gros, src) { const c = combat, k = !!(mo && src == null && n > 0 && c && !c.fin && c.crocsVenin > 0 && mo.etat === 'actif' && typeof SRC_DEG === 'string' && SOURCES_CROCS.has(SRC_DEG)), r = bC.apply(this, arguments);
    if (k && mo.etat === 'actif') { const M = c.crocsM || 1; if (mo.fumee) { mo.fumee.t = Math.max(mo.fumee.t, FUMEE_LEG.duree * M); mo.fumee.m = Math.max(mo.fumee.m || 1, M); } else empoisonnerFumee(mo, M);
      if (mo.m) emettre(FX_VIF, 4, { x: mo.x, y: mo.m.position.y + (mo.haut || 1) * 0.6, z: mo.z, r: 0.15, dv: 1.6, vie: [0.25, 0.4], taille: [0.1, 0.03], c: ['#c8ff8a', '#6fae3a'], grav: 5, frein: 1.2 }); } /* (une giclee de venin a la morsure) */
    return r; }; }
{ const mCR = majCopiesRappel; majCopiesRappel = function () { const p = SRC_DEG; SRC_DEG = 'Rappel'; try { return mCR.apply(this, arguments); } finally { SRC_DEG = p; } }; } /* (les copies du Rappel : leurs coups ont un nom, et empoisonnent aussi) */

/* --- les Porcelets de boue : trois petits cochons de boue, fabriques ici (formes simples, contour du jeu) ; ils foncent chacun sur un monstre et eclatent en boue --- */
function porceletBoue() {
  const g = new T.Group(), C = new T.Group(); g.add(C); const R = '#f0a49c', RF = '#d98078', BO = '#6a4524', pl = (geo, c, p, r, s) => { const m = maille(geo, c); if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]); if (s) m.scale.set(s[0], s[1], s[2]); return m; };
  C.add(pl(new T.IcosahedronGeometry(0.38, 2), R, [0, 0.42, 0], null, [1, 0.88, 1.18]), pl(new T.IcosahedronGeometry(0.27, 2), R, [0, 0.55, 0.42])); /* (le corps rond, la grosse tete) */
  C.add(pl(new T.CylinderGeometry(0.13, 0.14, 0.12, 12), RF, [0, 0.5, 0.68], [Math.PI / 2, 0, 0])); [-1, 1].forEach((s) => { C.add(pl(new T.IcosahedronGeometry(0.025, 0), '#5a2a26', [s * 0.045, 0.51, 0.745]), pl(new T.IcosahedronGeometry(0.038, 1), '#2a1a14', [s * 0.11, 0.64, 0.62]), pl(new T.ConeGeometry(0.09, 0.17, 4), RF, [s * 0.16, 0.8, 0.38], [-0.4, 0, -s * 0.5])); }); /* (le groin, les yeux, les oreilles) */
  const P = []; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const p = new T.Group(); p.position.set(sx * 0.19, 0.22, sz * 0.24); C.add(p); p.add(pl(new T.CylinderGeometry(0.075, 0.065, 0.2, 7), R, [0, -0.08, 0]), pl(new T.CylinderGeometry(0.075, 0.075, 0.08, 7), BO, [0, -0.17, 0])); p.userData.ph = sx * sz > 0 ? 0 : Math.PI; P.push(p); }); /* (les pattes, chaussettes de boue) */
  C.add(pl(new T.TorusGeometry(0.06, 0.022, 5, 10, 4.5), RF, [0, 0.52, -0.46], [0, Math.PI / 2, 0]));
  [[0.1, 0.72, -0.1, 0.16], [-0.16, 0.66, 0.08, 0.13], [0.2, 0.52, 0.2, 0.11], [-0.12, 0.6, -0.3, 0.12], [0.02, 0.73, 0.32, 0.1], [0.24, 0.4, -0.2, 0.1]].forEach(([x, y, z, r], i) => { C.add(pl(new T.IcosahedronGeometry(r, 1), i % 2 ? BO : '#7a5230', [x, y, z], null, [1, 0.45, 1])); }); /* (des plaques de boue sur le dos) */
  g.userData.C = C; g.userData.P = P; g.traverse((o) => { o.raycast = () => {}; if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(0.95); return g;
}
function boomPorcelet(c0, p) {
  if (p.fini) return; p.fini = true; const P = PORCELETS, x = p.x, z = p.z, y = solA(x, z), st = statsPerso(), M = p.M; jeter(p.m); p.m = null;
  const s0 = SRC_DEG; SRC_DEG = 'Porcelets de boue'; try { c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) > P.rayon + 0.3 * (o.d.ombre || 1)) return;
    blesser(o, Math.max(1, Math.round(st.deg * P.part * galvaDegOsa()))); if (o.etat !== 'actif') return; o.porcLent = P.lent * M; o.mucus = Math.max(o.mucus || 0, 0.1); o.mucusV = Math.min(o.mucusV || 1, P.lentV);
    if (!o.porcLentFx) { o.porcLentFx = true; const c1 = c0; effets.push((dt) => { if (combat !== c1 || c1.fin || o.etat !== 'actif') { o.porcLentFx = false; return true; } o.porcLent -= dt; if (o.porcLent <= 0) { o.porcLentFx = false; o.mucus = 0; o.mucusV = 1; return true; } o.mucus = Math.max(o.mucus || 0, 0.1); if (fxAlea() < dt * 4 && o.m) mottes(o.x, solA(o.x, o.z), o.z, 1, 0.3); return false; }); } }); } finally { SRC_DEG = s0; } /* (ralenti : le mucus du jeu, tenu tant que dure la boue) */
  secousse(0.06, 0.15); onde(x, y + 0.05, z, P.rayon + 0.3, '#8e6640', 0.35, 0.8); mottes(x, y + 0.2, z, 10, 1.1); poussiere(x, y, z, 5, 0.8, '#9a7650');
  for (let i = 0; i < 12; i++) { const a = fxAlea() * Math.PI * 2, v = 2 + fxAlea() * 3, b = new T.Mesh(GEO_BOULE_BOUE, MATS_BOUE[i % 4]), s = 0.08 + fxAlea() * 0.08; b.scale.setScalar(s); b.position.set(x, y + 0.4, z); scene.add(b); let vy = 3 + fxAlea() * 3, t = 0;
    effets.push((dt) => { t += dt; vy -= 16 * dt; b.position.x += Math.sin(a) * v * dt; b.position.z += Math.cos(a) * v * dt; b.position.y += vy * dt; const ys = solA(b.position.x, b.position.z); if (b.position.y <= ys + 0.03 || t > 1.2) { b.position.y = ys + 0.03; b.scale.set(s * 1.8, s * 0.25, s * 1.8); fxVie(b, 1.2, (k) => { b.scale.set(s * 1.8 * (1 - k), s * 0.25, s * 1.8 * (1 - k)); }); return true; } return false; }); } /* (des paquets de boue qui retombent en galettes) */
  { const f = new T.Mesh(new T.CircleGeometry(P.rayon, 28), new T.MeshBasicMaterial({ color: '#5e3c1f', transparent: true, opacity: 0.8, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(x, y + 0.05, z); f.renderOrder = 2; scene.add(f); fxVie(f, P.lent * M, (k) => { f.material.opacity = 0.8 * Math.min(1, (1 - k) * 4); f.scale.setScalar(Math.min(1, k * 12)); }); } /* (la flaque qui reste le temps de la boue) */
}
function porceletsBoue(pt) {
  const c0 = combat, P = PORCELETS, q = pointSort(pt, P.portee), x = q.x, z = q.z, y = solA(x, z), M = mxc(), pp = paysanMesh.position, dir = Math.atan2(x - pp.x, z - pp.z); son('sort');
  onde(x, y + 0.05, z, 1.4, '#8e6640', 0.35, 0.8); mottes(x, y, z, 12, 1.0); poussiere(x, y, z, 6, 1, '#9a7650'); chiffre(P.nom, new T.Vector3(x, y + 1.8, z), 'gros');
  const L = c0.porcelets = (c0.porcelets || []).filter((p) => !p.fini);
  for (let i = 0; i < P.n; i++) { const a = dir + (i - 1) * 0.7, m = porceletBoue(), p = { x: x + Math.sin(a) * 0.5, z: z + Math.cos(a) * 0.5, ry: a, vie: P.vie, M, m, ph: i * 1.3, saut: 0.35 + i * 0.08, cible: null, fini: false }; poser(m, p.x, y, p.z, a); L.push(p); }
}
function majPorcelets(dt) {
  const c = combat; if (!c || !c.porcelets || !c.porcelets.length) return; const P = PORCELETS, pris = new Set();
  c.porcelets.forEach((p) => { if (p.fini) return; if (p.cible && p.cible.etat === 'actif') pris.add(p.cible.id); });
  c.porcelets.forEach((p) => { if (p.fini) return; p.vie -= dt; if (p.vie <= 0) { boomPorcelet(c, p); return; }
    if (!p.cible || p.cible.etat !== 'actif') { const A = monstresActifs().filter((o) => !(o.fume > 0)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); p.cible = A.find((o) => !pris.has(o.id)) || A[0] || null; if (p.cible) pris.add(p.cible.id); } /* (chacun le sien, tant qu'il y a assez de monstres) */
    const y0 = solA(p.x, p.z); let v = 0;
    if (p.saut > 0) { p.saut -= dt; } /* (ils sortent de la boue en sautant) */
    else if (p.cible) { const o = p.cible, d = Math.hypot(o.x - p.x, o.z - p.z); if (d <= 0.7 + 0.35 * (o.d.ombre || 1)) { boomPorcelet(c, p); return; }
      const w = ligneLibre({ x: p.x, z: p.z }, { x: o.x, z: o.z }) ? { x: o.x, z: o.z } : prochainPas(p, o.x, o.z, dt), dx = w.x - p.x, dz = w.z - p.z, Lw = Math.hypot(dx, dz) || 1; v = P.vitesse; p.x += dx / Lw * Math.min(Lw, v * dt); p.z += dz / Lw * Math.min(Lw, v * dt); tourner(p, Math.atan2(dx, dz), dt); }
    else { v = P.vitesse * 0.6; p.x += Math.sin(p.ry) * v * dt; p.z += Math.cos(p.ry) * v * dt; }
    p.ph += dt * (v > 0 ? 18 : 6); const m = p.m, U = m.userData, hop = p.saut > 0 ? Math.sin((1 - p.saut / 0.4) * Math.PI) * 0.7 : Math.abs(Math.sin(p.ph)) * 0.12;
    m.position.set(p.x, solA(p.x, p.z) + Math.max(0, hop), p.z); m.rotation.y = p.ry; U.C.rotation.x = v > 0 ? 0.12 : 0; U.C.rotation.z = Math.sin(p.ph) * 0.08;
    U.P.forEach((q) => { q.rotation.x = v > 0 ? Math.sin(p.ph + q.userData.ph) * 0.7 : 0; });
    if (v > 0 && fxAlea() < dt * 10) mottes(p.x, y0, p.z, 1, 0.3); });
  c.porcelets = c.porcelets.filter((p) => !p.fini);
}
for (let i = 0; i < PORCELETS.n; i++) INVOCS_NOMBRE.push((c) => !!(c.porcelets && c.porcelets.filter((p) => !p.fini && p.m)[i])); /* (chacun compte tant qu'il court) */
{ const mB2 = majBouture; majBouture = function (dt) { const r = mB2.apply(this, arguments); const p = SRC_DEG; SRC_DEG = 'Porcelets de boue'; try { majPorcelets(dt); } finally { SRC_DEG = p; } return r; }; }
{ const nCo = nettoyerCombat; nettoyerCombat = function (c) { try { if (c) { if (c.bworkGarde) { if (c.bouture === c.bworkGarde) c.bouture = null; const g = c.bworkGarde; c.bworkGarde = null; if (g.barre) g.barre.remove(); if (g.m) jeter(g.m); }
      (c.porcelets || []).forEach((p) => { if (p.m) jeter(p.m); p.fini = true; }); c.porcelets = []; c.crocsVenin = 0; } } catch (e) { /* rien */ } return nCo.apply(this, arguments); }; }
/* les trois sorts, aux touches des pieces */
{ const exO2 = executerLeg; executerLeg = function (emp, pt, compter, tire) { const k = osaLegIci() && !tire ? legDe(emp) : null;
    if (k === 'bworker' || k === 'koulosse' || k === 'dcochon') { const c = combat; if (!c || c.fin || (c[cdLeg(emp)] || 0) > 0) return; const pp = paysanMesh.position, cible = pt || { x: pp.x, z: pp.z };
      if (k !== 'koulosse' && Math.hypot(cible.x - pp.x, cible.z - pp.z) > 0.05) paysanMesh.userData.angle = Math.atan2(cible.x - pp.x, cible.z - pp.z);
      if (k === 'bworker') { c[cdLeg(emp)] = BWORK_GARDE.recharge; bworkGardeOsa(cible); } else if (k === 'koulosse') { c[cdLeg(emp)] = CROCS_VENIN.recharge; crocsVenimeux(); } else { c[cdLeg(emp)] = PORCELETS.recharge; porceletsBoue(cible); }
      if (compter && c.st) c.st.sorts++; return; }
  return exO2.apply(this, arguments); }; }
{ const o = OBJETS['leg-docteur']; if (o) { const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => { const t = lire.call(o); return tourelleNeuveIci() && typeof t === 'string' ? t.replace('chacune 40 % de tes dégâts', 'chacune ' + Math.round(TOURELLE_DOC.partNeuve * 100) + ' % de tes dégâts') : t; }, enumerable: true, configurable: true }); } } /* (la Tourelle a 60 %, sur le compte de Mathieu) */

/* (19/12/2026 : la fenetre de niveau annonce le nouveau sort des niveaux 30, 60 et 90 ; avant, rien ne disait qu'il etait la) */
{ const nn0 = nouveautesNiveau; nouveautesNiveau = function (avant, apres) { const L = nn0.apply(this, arguments);
    try { if (sortsBaseActifs()) { const T = SORTS_BASE[classeDe()] || {}; Object.keys(T).map(Number).filter((n) => n > avant && n <= apres).reverse().forEach((n) => L.unshift('Nouveau sort : ' + T[n].nom + ' (fiche, Classe et sorts)')); } } catch (e) { /* rien */ }
    return L.slice(0, 5); }; }
