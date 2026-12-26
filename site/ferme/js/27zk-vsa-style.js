'use strict';
/* LA BANDE DE VSA DANS NOTRE STYLE (26/12/2026, « on peut aussi refaire esthetiquement les membres VSA », Mathieu) : le voleur (trois gars differents), le voleur monte,
   le Parachutiste, le Fumigene, le Saboteur, le Demenageur et Omeho, modeles et animes a la main dans Blender (blender/vsa/, maquettes/vsa/VSA.md).
   L'ESTHETIQUE SEULEMENT : les vies, vitesses, butins, temps, tailles et rayons de touche sont ceux d'avant, tout passe par les memes fonctions du jeu ; ici, on ne fait
   que montrer. Sur le seul compte de Mathieu (VSA_STYLE_ICI) ; les joueurs gardent les anciens modeles et ne chargent rien de tout cela. A la sortie : VSA_STYLE_ICI = STYLE_LA */
const VSA_STYLE_ICI = P12_ICI;
if (VSA_STYLE_ICI && window.ELANCES12) {
const { matiereEl } = window.ELANCES12, VERSION_VS = '20261226d';
/* f : ses fichiers (plusieurs : des gars differents) ; k : du fichier a sa taille en jeu ; e : l'echelle du modele d'avant (celle que lit le jeu) ; h : sa hauteur pour le jeu ;
   sac : la taille de son sac vide (large, haut, profond : la toile pend, plate), null sans sac ; v : la vitesse au sol de chaque allure, en cases du jeu par seconde (gestes.py glb) ; b : la boite que touche la souris (large, haut, profond) */
const E_VS = 0.5 * TAILLE_VOLEUR, H_VS = 1.7 * TAILLE_VOLEUR;
const VSA_FICHES = {
  voleur: { f: ['b_voleur', 'b_voleur2', 'b_voleur3'], k: [0.7453, 0.8016, 0.7913], e: E_VS, h: H_VS, b: [0.62, 1.22, 0.62], sac: [0.72, 0.96, 0.44], v: [{ marche_1: 0.776, course_1: 3.178, charge_1: 1.948, fuite_1: 3.178 }, { marche_1: 0.781, course_1: 3.259, charge_1: 2.024, fuite_1: 3.259 }, { marche_1: 0.841, course_1: 3.542, charge_1: 2.268, fuite_1: 3.542 }] },
  voleurMonte: { f: ['b_voleurMonte'], k: [0.7798], e: 1, h: 2.4, b: [0.7, 2.1, 2.1], sac: [0.72, 0.96, 0.44], v: [{ marche_1: 1.345, course_1: 5.839, charge_1: 5.086 }] },
  parachutiste: { f: ['b_parachutiste'], k: [0.6898], e: E_VS, h: H_VS, b: [0.62, 1.1, 0.62], sac: [0, 0, 0], v: [{ marche_1: 0.719, course_1: 2.841, charge_1: 1.803, fuite_1: 2.841 }] },
  fumigene: { f: ['b_fumigene'], k: [0.7643], e: E_VS, h: H_VS, b: [0.62, 1.22, 0.62], sac: [0, 0, 0], v: [{ marche_1: 0.796, course_1: 3.211, charge_1: 1.998, fuite_1: 3.211 }] },
  saboteur: { f: ['b_saboteur'], k: [0.6925], e: E_VS, h: H_VS, b: [0.62, 1.15, 0.62], sac: [0, 0, 0], v: [{ marche_1: 0.721, course_1: 3.001, charge_1: 1.81, fuite_1: 3.001 }] },
  demenageur: { f: ['b_demenageur'], k: [0.9784], e: 0.5, h: 1.85, b: [1.3, 1.8, 1.2], sac: [0.86, 0.84, 0.74], v: [{ marche_1: 0.652, course_1: 1.939, charge_1: 1.439, fuite_1: 1.939 }] },
  omeho: { f: ['b_omeho'], k: [0.7696], e: 0.6, h: 1.75, b: [0.9, 1.7, 0.8], sac: null, v: [{ course_1: 3.135 }] } };
/* LEURS TAILLES, calees sur le perso (26/12/2026, « il faudrait qu'ils fassent 90 % de la taille d'un Cra, les normaux, et les gros, deux fois ma taille », Mathieu ; ils etaient a 72 %
   d'un perso depuis le 17/10/2026, a sa demande aussi). Un Cra fait 1,60 sans coiffe : crane contre crane, un voleur est a 90 % (1,62 avec sa capuche), le voleur monte sur la meme echelle,
   le Demenageur a deux fois un Cra (3,27), Omeho, le chef, a peine plus grand que toi. Le modele, la zone ou l'on clique, la barre de vie, l'ombre et la carrure (les coups qui portent) suivent
   ensemble ; vies, vitesses et butins ne changent pas, seule la foulee s'allonge */
const TAILLES_VS = { voleur: 1.28, voleurMonte: 1.28, parachutiste: 1.28, fumigene: 1.28, saboteur: 1.28, demenageur: 1.85, omeho: 1.1 };
Object.entries(TAILLES_VS).forEach(([n, g]) => { const F = VSA_FICHES[n]; F.g = g; F.h *= g; F.k = F.k.map((x) => x * g); F.b = F.b.map((x) => x * g); F.v = F.v.map((v) => Object.fromEntries(Object.entries(v).map(([c, x]) => [c, x * g]))); });
const CARRURES_VS = { voleurRaid: 2.1, monture: 2.55, parachutiste: 2.1, fumigene: 2.1, saboteur: 2.1, demenageur: 3.6 };
let vsaActif = true; /* (window.VSA_BANDE.choisir(false) : revoir les anciens, pour comparer) */
const vsaDe = (m) => (m && m.userData && m.userData.vsa) || null, borne = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------------- CHARGER ----------------
   Un fichier par gars, une seule maille et une seule matiere : un dessin par voleur au lieu de 85 a 97. MODELES.<nom> les contient (la memoire se libere comme avant) */
async function chargerMembreVs(nom) { const F = VSA_FICHES[nom], lots = await Promise.all(F.f.map((f) => new Promise((ok, ko) => chargeur.load('assets/modeles/jeu/vsa/' + f + '.glb?v=' + VERSION_VS, ok, undefined, ko))));
  const M = new T.Group(); M.scale.setScalar(F.e); M.userData.hauteur = F.h; M.userData.vsaStyle = true;
  lots.forEach((gl, i) => { const sc = gl.scene, k = F.k[i] / F.e; sc.userData = {}; sc.scale.setScalar(k);
    sc.traverse((o) => { if (!o.isSkinnedMesh) return; const map = o.material.map; map.encoding = T.LinearEncoding; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true;
      o.material = matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide })); o.castShadow = true; o.receiveShadow = false; o.raycast = () => {};
      o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius *= 1.5; o.frustumCulled = true; });
    M.add(sc); M['clipsVs' + i] = gl.animations; });
  partager(M); MODELES[nom] = M; }
{ const ch = chargerPersonnagesVsa0; chargerPersonnagesVsa0 = async function (seuls) { if (!vsaActif) return ch(seuls);
    const veut = (n) => (!seuls || seuls.includes(n)) && !MODELES[n] && (!/^(fumigene|saboteur)$/.test(n) || vsaDev());
    await Promise.all(Object.keys(VSA_FICHES).filter(veut).map((n) => chargerMembreVs(n).catch((e) => { console.warn('VSA', n, e); })));
    return ch(seuls); }; } /* (le marchand, et l'ancien modele d'un membre dont le fichier aurait rate) */

/* ---------------- UN MEMBRE ----------------
   La meme enveloppe que l'ancien modele (echelle, hauteur) : le cercle a ses pieds, la zone ou l'on touche et la barre de vie ne bougent pas */
let pioche = [];
function clonerVs(nom, rang) { const F = VSA_FICHES[nom], M = MODELES[nom]; let i = 0; if (F.f.length > 1) { if (rang != null) i = rang; else { if (!pioche.length) pioche = [0, 1, 2].sort(() => Math.random() - 0.5); i = pioche.pop(); } }
  const G = new T.Group(), g = T.SkeletonUtils.clone(M.children[i]); G.scale.setScalar(F.e); G.add(g); g.traverse((o) => { if (o.isSkinnedMesh) { o.raycast = () => {}; o.material = matiereEl(o.material.clone()); } });
  const boite = new T.Mesh(new T.BoxGeometry(...F.b.map((x) => x / F.e)), CIBLE); boite.position.y = F.b[1] / 2 / F.e; G.add(boite);
  const mixer = new T.AnimationMixer(g), A = {}, os = {}; let peau = null; g.traverse((o) => { if (o.isSkinnedMesh) peau = o; else if (o.isBone) os[o.name] = o; });
  M['clipsVs' + i].forEach((c) => { const a = A[c.name] = mixer.clipAction(c); if (!/^(repos|marche|course|charge|fuite|coince|descente|peur|fouette)_/.test(c.name)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } });
  const V = { nom, F, rang: i, mixer, A, os, peau, cour: null, dessus: null, eclat: 0, plein: 0, pleinV: 0, phase: Math.random() }; G.userData = { hauteur: F.h, vsa: V, filet: [F.g, F.g * (nom === 'demenageur' ? 1.44 : 1)] };
  jouerVs(V, 'repos_1', 0); A.repos_1.time = V.phase * A.repos_1.getClip().duration; sacVs(V, 0); mixer.update(0); return G; }
{ const cl = cloner; cloner = function (nom) { const M = MODELES[nom]; return M && M.userData.vsaStyle ? clonerVs(nom) : cl.apply(this, arguments); }; }

{ const op = ombrePieds; ombrePieds = function (g, t) { const V = vsaDe(g); return op.call(this, g, V && (t === 1.1 || t === 1.2 || t === 1.4) ? t * V.F.g : t); }; } /* (l'ombre d'Omeho, de ses gardes et du voleur isole : des tailles ecrites en dur dans le jeu ; celle des autres vient de leur carrure) */

/* une allure : elle prend la place de l'autre en fondu, au meme moment du pas (les pieds ne sautent pas) */
const ALLURES_VS = /^(marche|course|charge|fuite)_/;
function jouerVs(V, nom, fondu) { if (!V.A[nom]) nom = nom === 'fuite_1' ? 'course_1' : 'repos_1'; if (V.cour === nom) return V.A[nom]; const a = V.A[nom], b = V.cour && V.A[V.cour];
  a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1); if (b && ALLURES_VS.test(nom) && ALLURES_VS.test(V.cour)) a.time = (b.time / b.getClip().duration % 1) * a.getClip().duration; a.play();
  if (b) { if (fondu > 0) a.crossFadeFrom(b, fondu, false); else b.stop(); } V.cour = nom; return a; }
/* un geste du haut du corps par-dessus l'allure : les jambes continuent de courir, il n'est jamais fige */
function dessusVs(V, nom, depuis, vite) { const a = V.A[nom]; if (!a) return; if (V.dessus && V.dessus.a !== a) V.dessus.a.stop(); a.reset(); a.enabled = true; a.setEffectiveTimeScale(vite || 1); a.time = depuis || 0; a.setEffectiveWeight(0.001); a.play(); V.dessus = { a, t: depuis || 0, d: a.getClip().duration, v: vite || 1, t0: depuis || 0 }; }
/* son sac : une toile vide et plate a l'arrivee (les specialistes n'en ont pas), il se gonfle quand il prend sa part, le butin depasse ; vide si un gardien ou un filet le lui fait lacher */
function sacVs(V, dt) { const o = V.os.sac; if (!o || !V.F.sac) return; const but = V.porte ? 1 : 0; if (dt) { const a = (but - V.plein) * 190 - V.pleinV * 13; V.pleinV += a * dt; V.plein += V.pleinV * dt; if (Math.abs(but - V.plein) < 0.004 && Math.abs(V.pleinV) < 0.05) { V.plein = but; V.pleinV = 0; } } else V.plein = but;
  if (V.sacK === V.plein) return; V.sacK = V.plein; const e = V.F.sac.map((x) => Math.max(0.001, x + (1.06 - x) * V.plein)); o.scale.set(...e); if (V.os.butin) { const b = Math.max(0.001, borne((V.plein - 0.55) * 2.2, 0, 1.1)); V.os.butin.scale.set(b / e[0], b / e[1], b / e[2]); } }
function porteVs(m, mo) { let p = !!(mo && mo.porte && mo.type === 'demenageur'); m.children.forEach((o) => { if (o.userData.sac) { p = true; o.visible = false; } }); return p; } /* (l'ancien sac rond reste la, invisible : c'est lui que Newton ou le filet lui font lacher) */
/* chaque image */
function vivreVs(V, dt) { const D = V.dessus; if (D) { D.t += dt * D.v; const e = Math.min(1, (D.t - D.t0) / 0.07) * borne((D.d - D.t) / 0.12, 0, 1); if (D.t >= D.d) { D.a.stop(); V.dessus = null; } else D.a.setEffectiveWeight(Math.max(0.001, e / (1.03 - e))); }
  if (V.eclat > 0) { V.eclat = Math.max(0, V.eclat - dt * 5.5); const k = V.eclat; V.peau.material.emissive.setRGB(0.55 * k, 0.16 * k, 0.1 * k); }
  sacVs(V, dt); V.mixer.update(dt); }
/* a chaque vitesse son allure, et le bon rythme : le pied pose ne glisse pas */
function allerVs(V, v, ech, choix, dt) { const T0 = V.F.v[V.rang], e = ech / V.F.e; let n = choix; if (n !== 'charge_1' && v < 0.5 * (T0[n] || T0.course_1) * e && T0.marche_1) n = 'marche_1'; if (!T0[n]) n = 'course_1'; const a = jouerVs(V, n, 0.16); a.setEffectiveTimeScale(borne(v / (T0[n] * e), 0.45, 1.9)); }
function toucheVs(V) { V.eclat = 1; if (!V.dessus || V.dessus.a !== V.A.pille_1) dessusVs(V, 'touche_1', 0, 1.15); }

/* ---------------- LA SIMU ---------------- */
{ const mj = majVoleurRaid; majVoleurRaid = function (mo, dt, s) { const V = vsaDe(mo.m); if (!V) return mj.apply(this, arguments);
    const x = mo.x, z = mo.z, fuyait = mo.fuite, c0 = mo.coup || 0; mj.apply(this, arguments); const m = mo.m; if (mo.etat !== 'actif') { if (mo.pv > 0 && combat && combat.enfuisVs) combat.enfuisVs.push(mo.type); return; }
    m.position.y = hauteurSol(mo.x, mo.z, caseIci(mo.x, mo.z)); m.rotation.x = m.rotation.z = 0; m.scale.setScalar(mo.echelle || 1); /* (ses pas sont dans le geste : plus de balancement ni de gonflement) */
    if (c0 > (V.coup || 0) + 0.001) toucheVs(V); V.coup = Math.max(0, mo.coup || 0);
    V.porte = porteVs(m, mo); const v = Math.hypot(mo.x - x, mo.z - z) / Math.max(dt, 0.0005); V.vit = V.vit == null ? v : V.vit + (v - V.vit) * Math.min(1, dt * 14);
    if (!mo.fuite && !V.pris) { const b = mo.cg; if (b) { const d = Math.hypot(b.x - mo.x, b.z - mo.z) - 0.8, a = V.A.pille_1; if (a && d < Math.max(0.5, V.vit) * a.getClip().duration * 0.42) { V.pris = true; dessusVs(V, 'pille_1'); } } } /* (le geste part un peu avant la grange : il se sert sans s'arreter) */
    if (mo.fuite && !fuyait) { if (!V.pris) dessusVs(V, 'pille_1', V.A.pille_1.getClip().duration * 0.3); V.pris = true; if (mo.porte) poussiere(mo.x, m.position.y + 0.5, mo.z, 5, 0.35, '#ecc05a'); }
    if (mo.coince > 0) jouerVs(V, 'coince_1', 0.1).setEffectiveTimeScale(1); else if (V.vit < 0.08) jouerVs(V, 'repos_1', 0.2).setEffectiveTimeScale(1); else allerVs(V, V.vit, m.scale.x, V.porte ? 'charge_1' : mo.fuite ? 'fuite_1' : 'course_1', dt);
    vivreVs(V, dt); }; }
/* il grimpe sur l'ile, il tombe du ciel, il est abattu : les memes durees de jeu qu'avant */
{ const mm = majMonstre; majMonstre = function (mo, dt, s) { const V = vsaDe(mo.m); if (!V) return mm.apply(this, arguments); if (!combat || combat.fin) return;
    if (mo.etat === 'mort') { finVs(mo, V, dt); return; }
    if (mo.etat !== 'grimpe') return mm.apply(this, arguments);
    const para = mo.dep && mo.dep.parachute; mm.apply(this, arguments);
    if (para) { const r = (1 - mo.t) * DUREE_PARACHUTE; if (V.os.paquet && V.cour !== 'descente_1' && !V.sol) { jouerVs(V, 'descente_1', 0); V.os.paquet.scale.set(1, 1, 0.35); } if (r < 0.2 && !V.sol) { V.sol = true; jouerVs(V, 'atterrit_1', 0.1); } } /* (il se recoit accroupi, puis repart en courant) */
    else if (mo.etat === 'grimpe') { jouerVs(V, 'course_1', 0.1).setEffectiveTimeScale(1.3); }
    if (mo.m.visible) vivreVs(V, dt); }; }
/* abattu : il culbute, puis disparait dans un nuage ; arrive chez Omeho : il saute dans la caleche */
function finVs(mo, V, dt) { const m = mo.m; if (!m.parent) return; mo.t += dt / 0.35; const ech = mo.echelle || V.F.e;
  if (mo.pv <= 0) { if (!V.chute) { V.chute = true; V.dessus && V.dessus.a.stop(); V.dessus = null; m.visible = true; m.scale.setScalar(ech); m.rotation.x = m.rotation.z = 0; jouerVs(V, 'mort_1', 0.06); V.chuteT = 0; V.eclat = 1; }
    V.chuteT += dt; const D = V.A.mort_1.getClip().duration, r = V.chuteT - D - 0.12; m.position.y = hauteurSol(mo.x, mo.z, caseIci(mo.x, mo.z)); vivreVs(V, dt);
    if (r > 0) { if (!V.pouf) { V.pouf = true; pouf(m.position.x, m.position.y, m.position.z, mo.type === 'demenageur' ? 1.8 : 1.2, '#cfc4e6'); } m.scale.setScalar(Math.max(0.001, ech * (1 - r / 0.16))); if (r >= 0.16) jeter(m); } return; }
  const k = Math.min(1, mo.t); m.position.y += dt * (3.2 - 5 * k); m.scale.setScalar(Math.max(0.001, ech * (1 - k * k))); vivreVs(V, dt); if (k >= 1) jeter(m); }

/* ---------------- LE FUMIGENE ----------------
   Le coup est deja perdu et il est deja cache (le jeu n'attend rien) : un double de lui ecrase sa bombe au sol pendant que la fumee monte */
{ const lf = lancerFumigene; lancerFumigene = function (mo) { const V = vsaDe(mo.m); let G = null; if (V && mo.m.parent && mo.m.visible && MODELES[V.nom]) { G = clonerVs(V.nom, V.rang); G.position.copy(mo.m.position); G.rotation.copy(mo.m.rotation); G.scale.copy(mo.m.scale); }
    lf.apply(this, arguments); if (!G) return; const W = vsaDe(G); W.porte = porteVs(mo.m, mo); sacVs(W, 0); sansClic(G); scene.add(G); const a = jouerVs(W, 'jet_1', 0); a.time = 0.13; a.setEffectiveTimeScale(1.35); let t = 0;
    effets.push((dt) => { t += dt; if (t > 0.26 || !G.parent) { jeter(G); return true; } W.mixer.update(dt); }); }; }

/* ---------------- LE SABOTEUR ----------------
   La tour est bloquee tout de suite, comme avant ; sa cle part vers elle en tournoyant, et une autre revient dans sa main */
function pieceVs(nom, os) { const M = MODELES[nom]; if (!M || !M.userData.vsaStyle) return null; const cle = 'piece_' + os; if (M.userData[cle]) return M.userData[cle]; let o = null; M.traverse((q) => { if (q.isSkinnedMesh) o = q; }); const G = o.geometry, ib = o.skeleton.bones.findIndex((b) => b.name === os); if (ib < 0) return null;
  const inv = o.skeleton.boneInverses[ib], SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, I = G.index.array, P = [], N = [], U = [], w = new T.Vector3(), est = (i) => { for (let c = 0; c < 4; c++) if (SI.array[i * SI.itemSize + c] === ib && SW.array[i * SW.itemSize + c] > SW.array[i * SW.itemSize] * 0.99) return true; return false; };
  for (let i = 0; i < I.length; i += 3) { if (!est(I[i]) || !est(I[i + 1]) || !est(I[i + 2])) continue; for (let j = 0; j < 3; j++) { const q = I[i + j]; w.fromBufferAttribute(G.attributes.position, q).applyMatrix4(inv); P.push(w.x, w.y, w.z); w.fromBufferAttribute(G.attributes.normal, q); N.push(w.x, w.y, w.z); U.push(G.attributes.uv.getX(q), G.attributes.uv.getY(q)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z);
  return (M.userData[cle] = { g, m: matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map: o.material.map, gradientMap: grad, side: T.DoubleSide })), k: VSA_FICHES[nom].k[0] }); }
{ const st = saboterTour; saboterTour = function (g, mo) { const avant = g.userData.sabote || 0; st.apply(this, arguments); const V = mo && vsaDe(mo.m); if (!V || !(g.userData.sabote > avant)) return; dessusVs(V, 'sabote_1', 0.17, 1.1); const L = pieceVs(V.nom, 'outil'); if (!L) return;
    const m = new T.Mesh(L.g, L.m), a = new T.Vector3(), b = new T.Vector3(), G = new T.Group(); m.castShadow = true; m.scale.setScalar(L.k * 1.15); G.add(m); sansClic(G); (V.os.mainD || mo.m).getWorldPosition(a); a.y += 0.35; (g.userData.pointe || g).getWorldPosition(b); const D = borne(a.distanceTo(b) / 17, 0.16, 0.34); let t = -0.07; G.visible = false; scene.add(G); if (V.os.outil) V.os.outil.scale.setScalar(0.001);
    effets.push((dt) => { t += dt; const k = t / D; if (k < 0) return false; if (k < 1) { G.visible = true; G.position.lerpVectors(a, b, k); G.position.y += Math.sin(k * Math.PI) * 0.7; G.rotation.x += dt * 26; G.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); return false; } if (G.parent) { scene.remove(G); lueur(b, '#ffe28a', 1.1, 0.18); emettre(FX_VIF, 8, { x: b.x, y: b.y, z: b.z, r: 0.12, dv: 4, haut: true, vie: [0.2, 0.45], taille: [0.12, 0.03], c: ['#ffffff', '#ffe2a0', '#ff9a3a'], grav: 9 }); }
      if (t < 0.75) return false; if (V.os.outil) V.os.outil.scale.setScalar(1); return true; }); }; }

/* ---------------- LA TOILE DU PARACHUTISTE ----------------
   Les memes dimensions que l'ancienne (2,1 de rayon, a 2 au-dessus de lui) : bandes violettes et creme, ourlet prune, et l'ecusson de VSA sur le dessus, la ou regarde la camera */
const COUL_TOILE = ['#6a4cb4', '#efe2c2', '#a83a78', '#c88f2c', '#e8b64a', '#c9d3e0', '#5a3420', '#3a2a1a']; let toileM = null;
function matiereToile() { if (toileM) return toileM; const d = new Uint8Array(COUL_TOILE.length * 4); COUL_TOILE.forEach((c, i) => { d.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)), i * 4); d[i * 4 + 3] = 255; }); const t = new T.DataTexture(d, COUL_TOILE.length, 1, T.RGBAFormat); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; toileM = matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map: t, gradientMap: grad, side: T.DoubleSide })); partager(toileM); return toileM; }
function toileVs(h, mains) { const R = 2.1, N = 12, B = Math.PI * 0.42, P = [], U = [], yc = h + 2.0 - R * 0.62 * Math.cos(B), tri = (a, b, c, k, l) => { [a, b, c].forEach((p) => { P.push(p[0], p[1], p[2]); U.push((k + 0.5) / COUL_TOILE.length, l ? 0.75 : 0.125); }); }, quad = (a, b, c, d, k, l) => { tri(a, b, c, k, l); tri(a, c, d, k, l); };
  const pt = (a, th, e) => { const r = R * Math.sin(th), n = 1 + 0.045 * e * Math.sin(th / B * Math.PI / 2); return [Math.cos(a) * r * n, yc + R * 0.62 * Math.cos(th) + 0.10 * e * Math.sin(th / B * Math.PI / 2), Math.sin(a) * r * n]; }, L = 6;
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a0 = (i + j / 4) / N * 6.28319, a1 = (i + (j + 1) / 4) / N * 6.28319, e0 = Math.sin(j / 4 * Math.PI), e1 = Math.sin((j + 1) / 4 * Math.PI); for (let q = 0; q < L; q++) { const t0 = B * q / L, t1 = B * (q + 1) / L; quad(pt(a0, t0, e0), pt(a0, t1, e0), pt(a1, t1, e1), pt(a1, t0, e1), q === L - 1 ? 2 : i % 2 ? 1 : 0, false); }
      const f = (p, e) => [p[0] * 1.01, p[1] - 0.16 * (0.35 + 0.65 * e), p[2] * 1.01]; quad(pt(a0, B, e0), f(pt(a0, B, e0), e0), f(pt(a1, B, e1), e1), pt(a1, B, e1), 2, false); } /* (l'ourlet en festons) */
  const sur = (x, z, o) => { const r = Math.min(R * 0.999, Math.hypot(x, z)); return [x, yc + 0.62 * Math.sqrt(R * R - r * r) + 0.10 + o, z]; }, disque = (r0, r1, k, o) => { for (let i = 0; i < 24; i++) for (let q = 0; q < 3; q++) { const a0 = i / 24 * 6.28319, a1 = (i + 1) / 24 * 6.28319, u = r0 + (r1 - r0) * q / 3, w = r0 + (r1 - r0) * (q + 1) / 3, c = (a, r) => sur(Math.cos(a) * r, Math.sin(a) * r, o); quad(c(a0, u), c(a0, w), c(a1, w), c(a1, u), k, true); } };
  disque(0, 0.98, 2, 0.02); disque(0, 0.82, 3, 0.04); disque(0, 0.66, 4, 0.06);
  { const d = Math.SQRT1_2, c = (x, y) => sur((x + y) * d, (y - x) * d, 0.09), bande = (x0, y0, x1, y1, l0, l1, k) => { for (let q = 0; q < 4; q++) { const a = q / 4, b = (q + 1) / 4, f = (t, s) => { const l = l0 + (l1 - l0) * t, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t, D = Math.hypot(x1 - x0, y1 - y0); return c(X + s * l * (y1 - y0) / D, Y - s * l * (x1 - x0) / D); }; quad(f(a, -1), f(b, -1), f(b, 1), f(a, 1), k, true); } }; /* (la dague en travers du kama, comme sur leur epaule) */
    bande(0, -0.12, 0, 0.52, 0.13, 0.12, 5); bande(0, 0.52, 0, 0.80, 0.12, 0.004, 5); bande(-0.30, -0.16, 0.30, -0.16, 0.055, 0.055, 2); bande(0, -0.20, 0, -0.56, 0.07, 0.07, 6); bande(0, -0.54, 0, -0.68, 0.10, 0.10, 3); }
  for (let i = 0; i < N; i++) { const a = i / N * 6.28319, A = pt(a, B, 0), H = mains[A[0] > 0 ? 0 : 1], ou = [H.x, H.y, H.z], r = 0.014, ax = [[r, 0, 0], [-r * 0.5, 0, r], [-r * 0.5, 0, -r]]; for (let q = 0; q < 3; q++) { const p = ax[q], n = ax[(q + 1) % 3], s = (o, d) => [o[0] + d[0], o[1] + d[1], o[2] + d[2]]; quad(s(A, p), s(ou, p), s(ou, n), s(A, n), 7, false); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); const G = new T.Group(), m = new T.Mesh(g, matiereToile()); m.castShadow = true; G.add(m); return G; }
{ const eq = equiperParachute; let pour = null; equiperParachute = function (o) { pour = vsaDe(o.m) ? o.m : null; try { eq.apply(this, arguments); } finally { pour = null; } };
  const vo = voileParachute; voileParachute = function (h) { const V = pour && vsaDe(pour); if (!V || !V.A.descente_1) return vo.apply(this, arguments); jouerVs(V, 'descente_1', 0); if (V.os.paquet) V.os.paquet.scale.set(1, 1, 0.35); V.mixer.update(0.001); const p = pour; p.updateMatrixWorld(true);
    return toileVs(h, ['mainG', 'mainD'].map((n) => { const w = new T.Vector3(); V.os[n].getWorldPosition(w); p.worldToLocal(w); w.y += 0.12; return w; }).sort((a, b) => b.x - a.x)); }; }

/* ---------------- OMEHO ET SES GARDES ---------------- */
{ const an = animerOmeho; animerOmeho = function (dt, s) { const o = omeho, saut = o ? o.saut : 0; an.apply(this, arguments); if (!o || o !== omeho) return; o.gardes.forEach((v) => { const V = vsaDe(v); if (V) { v.position.y = o.so.y; vivreVs(V, dt); } });
    const m = o.m, V = vsaDe(m); if (!V) return; m.rotation.x = m.rotation.z = 0; m.position.x = m.userData.x0; m.position.z = m.userData.z0; if (!(o.saut > 0)) m.position.y = m.userData.y0; const pp = paysanMesh && paysanMesh.position, d = pp ? Math.hypot(pp.x - m.userData.x0, pp.z - m.userData.z0) : 99;
    if (saut > (V.saut || 0) + 0.3) { V.joie = 0.62; if (V.cour === 'joie_1') V.cour = 'repos_1'; jouerVs(V, 'joie_1', 0.08); } V.saut = o.saut; if (V.joie > 0) V.joie -= dt; else if (d < 3) V.peur = 0.7; if (V.peur > 0) V.peur -= dt;
    if (!(V.joie > 0)) jouerVs(V, V.peur > 0 ? 'peur_1' : 'repos_1', 0.22); vivreVs(V, dt); }; }
{ const po = partirOmeho; partirOmeho = function (vole) { const o = omeho, m = o && o.m, V = vsaDe(m); if (V) o.gardes.forEach((v) => { v.userData.vsa = null; }); const r = po.apply(this, arguments); if (!V) return r; const aPied = !o.caleche; let t = 0; m.rotation.x = m.rotation.z = 0; if (vole) { V.cour = 'repos_1'; jouerVs(V, 'joie_1', 0.1); } else jouerVs(V, 'peur_1', 0.15);
    effets.push((dt) => { if (!m.parent) return true; t += dt; if (t > 0.72) { const a = jouerVs(V, aPied ? 'course_1' : 'fouette_1', 0.15); if (aPied) a.setEffectiveTimeScale(borne(0.5 + (t - 0.9) * 0.9, 0.6, 1.6)); } vivreVs(V, dt); }); return r; }; }

/* ---------------- LE VOLEUR ISOLE DE LA FERME ---------------- */
{ const dv = deplacerVoleur; deplacerVoleur = function (dt, s) { const v = voleur, m = v && v.m, V = vsaDe(m); if (!V) return dv.apply(this, arguments); const x = m.position.x, z = m.position.z, pv = v.pv; dv.apply(this, arguments); if (!m.parent) return;
    m.rotation.x = m.rotation.z = 0; if (v.etat !== 'parti') m.position.y = hauteurSol(m.position.x, m.position.z); if (V.pv != null && pv < V.pv) toucheVs(V); V.pv = pv; V.porte = porteVs(m, null);
    const w = Math.hypot(m.position.x - x, m.position.z - z) / Math.max(dt, 0.0005); V.vit = V.vit == null ? w : V.vit + (w - V.vit) * Math.min(1, dt * 14); const reste = v.pts ? v.pts.length - v.k : 9, b = v.pts && v.pts[v.k];
    if (v.etat === 'approche' && !V.pris && reste === 1 && b && Math.hypot(b.x - m.position.x, b.z - m.position.z) < Math.max(0.5, V.vit) * V.A.pille_1.getClip().duration * 0.42) { V.pris = true; dessusVs(V, 'pille_1'); }
    if (v.etourdi > 0 && (v.etat !== 'fuite' || v.porte)) jouerVs(V, 'coince_1', 0.1); else if (v.etat === 'arrive' || v.etat === 'parti') jouerVs(V, 'course_1', 0.1).setEffectiveTimeScale(1); else if (V.vit < 0.08) jouerVs(V, 'repos_1', 0.2).setEffectiveTimeScale(1); else allerVs(V, V.vit, m.scale.x, V.porte ? 'charge_1' : v.etat === 'fuite' ? 'fuite_1' : 'course_1', dt);
    vivreVs(V, dt); }; }

/* ---------------- LEURS PORTRAITS ----------------
   Pris sur les modeles (blender/vsa/icones.py, traces/chargement/plans-vsa-icones.js) : le bestiaire et les fenetres, l'annonce de la simu (chaque role a sa tete, Omeho aussi),
   le bilan (la tete de ceux qui sont vraiment venus, plus la meme quatorze fois), la lecon de Pepito. Les fichiers des joueurs (icones/voleur.png) ne bougent pas */
const TETES_VS = { voleurRaid: 'vsa-voleur', monture: 'vsa-monte', parachutiste: 'vsa-parachutiste', fumigene: 'vsa-fumigene', saboteur: 'vsa-saboteur', demenageur: 'vsa-demenageur' }, srcVs = (n) => 'assets/icones/' + n + '.png?v=' + VERSION_VS;
Object.entries(CARRURES_VS).forEach(([t, n]) => { const d = MONSTRES[t], avant = d && d.ombre; if (d) Object.defineProperty(d, 'ombre', { get: () => (vsaActif ? n : avant), set: () => {}, enumerable: true, configurable: true }); });
Object.entries(TETES_VS).forEach(([t, n]) => { const d = MONSTRES[t], vieille = d && d.icone; if (d) Object.defineProperty(d, 'icone', { get: () => (vsaActif ? n : vieille), set: () => {}, enumerable: true, configurable: true }); });
{ const f = () => { const L = typeof LECONS !== 'undefined' && LECONS.find((l) => l.id === 'raids'); if (L) L.ico = () => (vsaActif ? 'vsa-voleur' : 'voleur'); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }
{ const ca = construireRaidAnnonce; construireRaidAnnonce = function () { const r = ca.apply(this, arguments); if (!vsaActif || !raidAnnonce) return r; const Z = $('raid-annonce'); Z.querySelectorAll('img[src*="icones/voleur.png"]').forEach((i) => { i.src = srcVs('vsa-voleur'); });
    Z.querySelectorAll('.ra-puces span').forEach((s) => { const x = s.textContent, n = /Dragodinde/.test(x) ? 'vsa-monte' : /Déménageur/.test(x) ? 'vsa-demenageur' : /Saboteur/.test(x) ? 'vsa-saboteur' : /Fumigène/.test(x) ? 'vsa-fumigene' : /Parachutiste/.test(x) ? 'vsa-parachutiste' : /Omeho/.test(x) ? 'vsa-omeho' : null; if (n && !s.querySelector('img')) { const i = new Image(); i.alt = ''; i.src = srcVs(n); s.insertBefore(i, s.firstChild); } }); return r; }; }
{ const lr = lancerRaid; lancerRaid = function () { const c0 = combat, r = lr.apply(this, arguments); if (combat && combat !== c0 && combat.raid) { combat.venusVs = combat.file.slice(); combat.enfuisVs = []; } return r; }; } /* (qui est venu, qui s'est enfui : pour le bilan) */
{ const fv = finVague; finVague = function () { const c = combat, bon = vsaActif && c && c.raid && !c.fin && c.venusVs, r = fv.apply(this, arguments); if (!bon) return r;
    try { const reste = c.venusVs.slice(), fuis = c.enfuisVs.slice(); fuis.forEach((t) => { const i = reste.indexOf(t); if (i >= 0) reste.splice(i, 1); }); let q = 0; const tete = (t) => { const n = TETES_VS[t] || 'vsa-voleur'; return n === 'vsa-voleur' ? n + ['', '-2', '-3'][q++ % 3] : n; };
      document.querySelectorAll('.bv-vol span').forEach((s) => { const i = s.querySelector('img'); if (i && /icones\/voleur\.png/.test(i.src)) i.src = srcVs(tete((s.classList.contains('enfui') ? fuis : reste).shift())); }); } catch (e) { /* rien */ } return r; }; }

window.VSA_BANDE = { VSA_FICHES, vsaDe, clonerVs, jouerVs, dessusVs, vivreVs, sacVs, toileVs, choisir(oui) { vsaActif = !!oui; Object.keys(VSA_FICHES).forEach((n) => { delete MODELES[n]; }); return chargerPersonnagesVsa0(); } };
}
