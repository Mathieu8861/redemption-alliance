'use strict';
/* LE COLOSSE DE L'ILE : SCORPAL, « LE SEIGNEUR DU VENIN » (29/12/2026, « Dragon cochon, scorpion, le mont qui marche et le squelette classique j'aime bien. Tous en 1 », Mathieu). Fiche : COLOSSES.md.
   Son nouveau modele, UNIQUEMENT sur l'ile (en vague et dans l'Arene dev, il garde l'ancien), sur le seul compte de Mathieu (P12_LA), quand COLOSSES_LA.scorpal est a true (27zr) ou avec ?colosses=1. Chez un joueur, le fichier n'est jamais charge.
   Rien ne change au combat (27j-scorpal.js) : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. Ce qui change, c'est ce qu'on voit :
   - quatre coups au lieu d'un, un geste a lui pour les pinces (saisie), le balayage (la queue couchee au ras du sol) et quand il s'enfouit ;
   - LE DARD PART DE SA VRAIE QUEUE : elle passe par-dessus son epaule gauche et se plante la ou le cercle rouge tombait (viserQueue), au lieu d'un dard qui sortait du sable ;
   - pendant qu'il est plante (1,5 s, chaque coup compte x2,5), SON VENIN S'ETEINT ; il se rallume d'un eclair quand il l'arrache.
   Modele et gestes : blender/colosses/scorpal-anime-modele.py, -moteur.py, -gestes.py (python blender/colosses/scorpal-anime-gestes.py ecrire). */
{ const ON = typeof P12_LA !== 'undefined' && P12_LA && typeof COLOSSES_LA !== 'undefined' && (COLOSSES_LA.scorpal || /[?&]colosses=1/.test(location.search));
if (ON && window.ELANCES12 && MONSTRES.scorpal) {
const CLE = 'colosse-scorpal', VERSION_SC = '20261229b', K = 0.76, M_ = MONSTRES.scorpal, estSc = (mo) => !!(mo && mo.colosseSc), IMP = { coup_1: 0.4167, coup_2: 0.4167, coup_3: 0.4167, coup_4: 0.4167 };
/* (allures : la vitesse des appuis dans le fichier x 1,5, sa taille sur l'ile, x 1,1, le rythme de sa famille ; les pieds ne patinent pas) */
SQUELETTES_A_CHARGER.push([CLE, 'assets/modeles/jeu/colosse-scorpal.glb?f=' + VERSION_SC, 6.4]); VITESSE_FAMILLE[CLE] = VITESSE_FAMILLE.scorpion || 1.1; ALLURES[CLE] = { marche: 3.223 * 1.5 * VITESSE_FAMILLE[CLE], course: 5.755 * 1.5 * VITESSE_FAMILLE[CLE] };

/* ---------------- LA MATIERE : notre style, et le venin qui s'eteint ----------------
   La ligne de la palette dit ce qui est du venin (vUv.y) : 0,27 le vert, 0,31 le vert clair, 0,35 les veines sous la peau ; les yeux (0,44) ne s'eteignent jamais. uVen : 0 eteint, 1 allume, 2 l'eclair du rallumage */
function matiereSc(m, uVen) { window.ELANCES12.matiereEl(m); const f = m.onBeforeCompile; m.uVen = uVen || { value: 1 };
  m.onBeforeCompile = (sh) => { f(sh); sh.uniforms.uVen = m.uVen; sh.fragmentShader = 'uniform float uVen;\n' + sh.fragmentShader.replace('vec3 cE = diffuseColor.rgb;', `vec3 cE = diffuseColor.rgb;
    if (vUv.y > 0.25 && vUv.y < 0.4) { cE = mix(vUv.y < 0.29 ? vec3(0.20, 0.29, 0.17) : vUv.y < 0.33 ? vec3(0.31, 0.42, 0.23) : vec3(0.36, 0.48, 0.74), cE, clamp(uVen, 0.0, 1.0)); cE = mix(cE, vec3(0.96, 1.0, 0.72), clamp(uVen - 1.0, 0.0, 1.0)); }`); };
  m.customProgramCacheKey = () => 'colosse-scorpal'; m.clone = function () { return matiereSc(Object.getPrototypeOf(this).clone.call(this), this.uVen); }; m.needsUpdate = true; return m; }
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const G = MODELES[nom]; if (nom !== CLE || !G || G.userData.habilleSc) return; G.userData.habilleSc = true;
    G.traverse((o) => { if (!o.isSkinnedMesh) return; const map = o.material.map; if (map) { map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; } o.material = matiereSc(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide })); o.receiveShadow = false; });
    [...G.children].forEach(function voir(o) { [...o.children].forEach(voir); if (o.name === 'contour') o.parent.remove(o); }); /* (aucun trait noir, meme si les autres en ont un) */
    G.userData.impacts = Object.fromEntries(Object.entries(IMP).map(([n, t]) => [n, [{ t }]])); G.userData.portee = 0; };
  const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (nom === CLE) g.traverse((o) => { if (o.isSkinnedMesh) o.material.uVen = { value: 1 }; }); return g; }; }

/* ---------------- SEULEMENT SUR L'ILE ---------------- */
{ const ap = apparaitre; apparaitre = function (type) { const c = combat; if (type !== 'scorpal' || !c || c.genre !== 'ile' || !MODELES[CLE]) return ap.apply(this, arguments);
    const n = c.monstres.length, v = M_.modele; M_.modele = CLE; try { return ap.apply(this, arguments); } finally { M_.modele = v; const mo = c.monstres[n]; if (mo && mo.type === 'scorpal') { try { habiller(mo); } catch (e) { console.warn('colosse', e); } } } }; }
{ const li = lancerIleBoss; lancerIleBoss = function () { let sc = false; try { sc = bossDuJour(semaineIleBoss()) === 'scorpal'; } catch (e) { sc = false; } if (!sc) return li.apply(this, arguments);
    const aller = () => { const v = M_.modele; if (MODELES[CLE]) M_.modele = CLE; try { return li.apply(this, arguments); } finally { M_.modele = v; } }; /* (l'ancien modele n'est pas charge pour rien ; s'il manquait, l'ancien viendrait) */
    if (MODELES[CLE] || lancerIleBoss.rateSc) return aller(); if (lancerIleBoss.chargeSc) return; lancerIleBoss.chargeSc = true; toast(M_.nom + ' arrive…', 'or');
    chargerSquelettes([CLE]).then(() => { if (MODELES[CLE]) prechaufferSquelettes([CLE]); }).catch(() => {}).finally(() => { lancerIleBoss.chargeSc = false; if (!MODELES[CLE]) lancerIleBoss.rateSc = true; aller(); }); }; }
function habiller(mo) { mo.colosseSc = true; if (mo.d === M_) mo.d = Object.assign({}, M_, { modele: CLE }); mo.allonge = 1; /* (celle de l'ancien, mesuree sur l'ile : il s'arrete et frappe a la meme distance) */
  const os = {}; mo.m.traverse((o) => { if (o.isBone) os[o.name] = o; }); let peau = null; mo.m.traverse((o) => { if (o.isSkinnedMesh && !peau) peau = o; });
  const pointe = new T.Object3D(); pointe.position.copy(POINTE); os.queue8.add(pointe); mo.sc = { os, Q: QO.map((n) => os[n]), sauve: null, pointe, dard: null, ven: 1, vt: 0 }; const c0 = combat;
  /* son venin, a chaque image (meme mort) */
  effets.push((dt) => { if (combat !== c0 || !mo.m.parent) return true; const S = mo.sc, plante = mo.dardPlante > 0 && mo.etat === 'actif', mort = mo.etat === 'mort'; if (mort && S.dard) lacherSc(mo);
    if (plante && !S.plante) { S.plante = true; bouffee(mo, false); } else if (!plante && S.plante) { S.plante = false; S.vt = mort ? 0 : 0.5; if (!mort) bouffee(mo, true); }
    if (S.vt > 0) { S.vt = Math.max(0, S.vt - dt); S.ven = 1 + Math.min(1, (0.5 - S.vt) / 0.08) * Math.min(1, S.vt / 0.34); } /* (l'eclair, puis le vert revient) */
    else if (plante || mort) S.ven = Math.max(0, S.ven - dt / (mort ? 1.3 : 0.16)); else S.ven = 1;
    os.goutte.scale.setScalar(Math.max(0.001, Math.min(1, S.ven))); mo.m.traverse((o) => { if (o.isSkinnedMesh && o.material.uVen) o.material.uVen.value = S.ven; }); return false; }); }
/* il s'eteint : le venin retombe en gouttes ; il se rallume : une gerbe verte au bout de sa queue */
const _b = new T.Vector3();
function bouffee(mo, allume) { const S = mo.sc, e = (mo.echelle || 1) * (mo.vueK || 1); ['queue8', 'queue6', 'queue4', 'ab2'].forEach((n, k) => { S.os[n].getWorldPosition(_b); if (allume) emettre(FX_VIF, k ? 4 : 12, { x: _b.x, y: _b.y, z: _b.z, r: 0.4 * e, dv: k ? 2 : 4, haut: true, vie: [0.25, 0.5], taille: [0.30, 0.04], c: ['#f2ffb8', '#dbff78', '#8fdf26'], grav: 4, frein: 1.6 });
    else emettre(FX_VIF, k ? 3 : 6, { x: _b.x, y: _b.y, z: _b.z, r: 0.4 * e, v: [0, -0.6, 0], dv: 0.6, vie: [0.35, 0.6], taille: [0.20, 0.03], c: ['#8fdf26', '#5d7f3c'], grav: 9, frein: 0.6 }); });
  if (allume) { S.os.queue8.getWorldPosition(_b); pouf(_b.x, _b.y, _b.z, 1.8, '#b8f55a'); } }

/* ---------------- LA QUEUE QUI VISE ----------------
   Le geste « pique » plante deja la queue devant lui ; ici, on l'amene exactement au centre du cercle. Le meme calcul que blender/colosses/scorpal-anime-gestes.py (arc) : une courbe de sa base au point vise, qui passe a gauche de sa tete,
   et ses anneaux ranges dessus. L'ecart et la hauteur de l'arc viennent d'une table (calculee avec sa tete et ses epaules a eviter), selon la distance ; au-dela de 6,2 il se jette en avant (pique_2). Distances du modele : x 1,14 sur l'ile */
const QO = ['queue1', 'queue2', 'queue3', 'queue4', 'queue5', 'queue6', 'queue7', 'queue8'], QL = [0.98, 0.9958, 1.0516, 1.0558, 1.0542, 1.0767, 1.1519, 1.359], POINTE = new T.Vector3(0, -0.893, 1.0245);
const QD = [[0, 0.4033, -0.9151], [0, 0.8548, -0.519], [0, 0.9974, -0.0723], [0, 0.9214, 0.3887], [0, 0.6777, 0.7354], [0, 0.3247, 0.9458], [0, -0.0693, 0.9976], [0, -0.6571, 0.7538]].map((a) => new T.Vector3(...a).normalize()), FR = (() => { let s = 0; const L = QL.slice(0, 7).map((l) => (s += l)); return L.map((x) => x / s); })();
const ARCS = { 1: [[2.0, 2.5, 6.4], [2.4, 2.5, 4.9], [2.8, 3.25, 4.3], [3.2, 3.0, 4.15], [3.6, 3.0, 4.75], [4.0, 3.0, 4.6], [4.4, 2.5, 4.75], [4.8, 2.5, 5.05], [5.2, 2.5, 4.75], [5.6, 2.5, 4.45], [6.0, 2.5, 4.15], [6.4, 2.5, 3.85]],
  2: [[6.0, 3.0, 4.6], [6.4, 2.5, 4.75], [6.8, 2.5, 5.05], [7.2, 2.5, 4.75], [7.6, 2.5, 4.45], [8.0, 2.5, 4.15], [8.4, 2.5, 3.85], [8.8, 2.5, 3.4], [9.2, 2.5, 3.1]] }, PRES = 3.2, LOIN = 6.2, ALLONGE = 9.6; /* (sa queue ne s'etire presque pas) */ /* (PRES : si le perso est colle a lui, il pique juste derriere lui, sinon la queue disparait sous son torse) */
function arcDe(v, z) { const L = ARCS[v]; if (z <= L[0][0]) return L[0]; for (let i = 1; i < L.length; i++) if (z <= L[i][0]) { const k = (z - L[i - 1][0]) / 0.4; return [z, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k, L[i - 1][2] + (L[i][2] - L[i - 1][2]) * k]; } return L[L.length - 1]; }
const NB = 32, cX = new Float32Array((NB + 1) * 3), cL = new Float32Array(NB + 1), V3 = () => new T.Vector3(), Jc = [...Array(9)].map(V3), Js = [...Array(9)].map(V3), J = [...Array(9)].map(V3), inv = new T.Matrix4(), mA = new T.Matrix4(), pA = V3(), qA = new T.Quaternion(), sA = V3(), cible = V3(), pl = V3(), dd = V3(), MM = V3(), c1 = V3(), c2 = V3(), tmp = V3(), qR = new T.Quaternion(), qI = new T.Quaternion(), qT = new T.Quaternion(), doux = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function courbe(P0, but, s, h) { pl.copy(but).sub(P0).setY(0).normalize(); dd.copy(pl).multiplyScalar(0.42); dd.y -= 1; dd.normalize(); MM.copy(but).addScaledVector(dd, -QL[7]);
  tmp.set(-pl.x * 0.35, 0.9, -pl.z * 0.35).normalize(); c1.copy(P0).addScaledVector(tmp, h); c1.x += s * 0.5; tmp.set(-pl.x * 0.30, 1, -pl.z * 0.30).normalize(); c2.copy(MM).addScaledVector(tmp, h * 0.95); c2.x += s;
  for (let i = 0; i <= NB; i++) { const u = i / NB, w = 1 - u, a = w * w * w, b = 3 * w * w * u, c = 3 * w * u * u, d = u * u * u; cX[i * 3] = a * P0.x + b * c1.x + c * c2.x + d * MM.x; cX[i * 3 + 1] = a * P0.y + b * c1.y + c * c2.y + d * MM.y; cX[i * 3 + 2] = a * P0.z + b * c1.z + c * c2.z + d * MM.z; cL[i] = i ? cL[i - 1] + Math.hypot(cX[i * 3] - cX[i * 3 - 3], cX[i * 3 + 1] - cX[i * 3 - 2], cX[i * 3 + 2] - cX[i * 3 - 1]) : 0; }
  Js[0].copy(P0); let i = 1; FR.forEach((f, k) => { const l = f * cL[NB]; while (i < NB && cL[i] < l) i++; const u = Math.min(1, Math.max(0, (l - cL[i - 1]) / Math.max(1e-6, cL[i] - cL[i - 1]))); Js[k + 1].set(...[0, 1, 2].map((q) => cX[i * 3 - 3 + q] + (cX[i * 3 + q] - cX[i * 3 - 3 + q]) * u)); }); Js[8].copy(but); }
function viserQueue(mo, w) { const S = mo.sc, D = S.dard, Q = S.Q; S.os.ab4.updateWorldMatrix(true, false); inv.copy(mo.m.matrixWorld); if (mo.vueK) inv.multiply(mA.makeTranslation(0, 0, (S.elan || 0) / (mo.m.scale.x || 1))).scale(sA.setScalar(mo.vueK)); inv.invert(); mA.multiplyMatrices(inv, S.os.ab4.matrixWorld).decompose(pA, qA, sA);
  S.sauve = Q.map((o) => [o.position.clone(), o.quaternion.clone()]); let p = pA.clone(); qR.copy(qA); Q.forEach((o, i) => { p.add(tmp.copy(o.position).applyQuaternion(qR)); Jc[i].copy(p); qR.multiply(o.quaternion); }); Jc[8].copy(p).add(tmp.copy(POINTE).applyQuaternion(qR)); /* (ou le geste la met) */
  cible.set(D.x, D.y, D.z).applyMatrix4(inv); courbe(Jc[0], cible, D.s * K, D.h * K); for (let i = 0; i <= 8; i++) J[i].copy(Jc[i]).lerp(Js[i], w);
  qR.copy(qA); for (let i = 0; i < 8; i++) { qI.copy(qR).invert(); if (i) Q[i].position.copy(tmp.copy(J[i]).sub(J[i - 1]).applyQuaternion(qI)); /* (chaque anneau tourne du plus court chemin depuis le precedent, comme dans le fichier) */
    dd.copy(J[i + 1]).sub(J[i]).normalize(); tmp.copy(QD[i]).applyQuaternion(qR); qT.setFromUnitVectors(tmp, dd).multiply(qR); Q[i].quaternion.copy(qI).multiply(qT); qR.copy(qT); } }
function rendreQueue(S) { if (!S.sauve) return; S.sauve.forEach(([p, q], i) => { S.Q[i].position.copy(p); S.Q[i].quaternion.copy(q); }); S.sauve = null; }
function elanSc(mo, D, dt) { const S = mo.sc, but = D && D.phase < 2 ? D.elan || 0 : 0; S.elan = S.elan || 0; if (!but && !S.elan) return; S.elan += (but - S.elan) * (1 - Math.exp(-(dt || 0) * 10)); if (!but && S.elan < 0.01) S.elan = 0; if (!S.cadre) { let o = S.os.ab4; while (o.parent && o.parent !== mo.m) o = o.parent; S.cadre = o; S.cadreZ = o.position.z; } S.cadre.position.z = S.cadreZ + S.elan / (mo.m.scale.x || 1); }
function lacherSc(mo) { rendreQueue(mo.sc); mo.sc.dard = null; }
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estSc(mo)) return mj.apply(this, arguments); const S = mo.sc; rendreQueue(S); const r = mj.apply(this, arguments), D = S.dard; elanSc(mo, D, dt); if (!D) return r; D.t += dt;
    if (D.phase === 0) { if (mo.dardPlante > 0) D.phase = 1; else if (D.t > D.prepa + 0.25) { D.phase = 2; D.t = 0; } } else if (D.phase === 1 && !(mo.dardPlante > 0)) { D.phase = 2; D.t = 0; }
    const w = D.phase === 0 ? doux((D.t / D.prepa * 0.56 - 0.38) / 0.17) : D.phase === 1 ? 1 : 1 - doux(D.t / 0.2); if (D.phase === 2 && w <= 0) { S.dard = null; return r; } if (w > 0) viserQueue(mo, w); return r; }; }

/* ---------------- SES SORTS : les memes, avec ses gestes ---------------- */
const CAPS_SC = {}, enveloppe = (cap, f) => { const i = CAPACITES.indexOf(cap); if (i < 0) { console.warn('colosse scorpal : sort introuvable', cap && cap.name); return; } CAPS_SC[cap.name] = CAPACITES[i] = function (mo, ctx) { return estSc(mo) ? f(mo, ctx) : cap(mo, ctx); }; };
const prendre = (mo, fam, L, f) => { const F = mo.m.userData.anim.F, v = F[fam]; F[fam] = L; try { return f(); } finally { F[fam] = v; } };
enveloppe(capScorpDard, (mo, ctx) => { const e = (mo.echelle || 1) * (mo.vueK || 1), D = mo.d.scorpKit.dard, F = mo.m.userData.anim.F, g0 = mo.geste, r = Math.min(Math.hypot(ctx.pp.x - mo.x, ctx.pp.z - mo.z), D.portee * (mo.echelle || 1)), u = r / (e * K), v = u > LOIN ? 2 : 1;
  if (!(mo.dardPlante > 0)) { F.pique = ['pique_' + v]; if (!mo.sc.dard) { F.coince = ['coince_' + v]; F.arrache = ['arrache_' + v]; } }
  capScorpDard(mo, ctx); if (mo.geste === g0 || mo.scorpDardT !== 0) return; F.coince = ['coince_' + v]; F.arrache = ['arrache_' + v];
  const z = Math.max(PRES, u), A = arcDe(v, z), q = z * e * K, x = mo.x + Math.sin(mo.ry) * q, zz = mo.z + Math.cos(mo.ry) * q; rendreQueue(mo.sc); mo.sc.dard = { x, z: zz, y: solA(x, zz) - 0.12 * e, xc: mo.x + Math.sin(mo.ry) * r, zc: mo.z + Math.cos(mo.ry) * r, s: A[1], h: A[2], t: 0, prepa: D.prepa, phase: 0, elan: Math.max(0, u - ALLONGE) * e * K }; /* (elan : plus petit qu'avant, avec la meme portee, il se jette en avant du reste quand le cercle est loin) */ });
enveloppe(capScorpPinces, (mo, ctx) => prendre(mo, 'coup', ['saisie_1'], () => capScorpPinces(mo, ctx)));
enveloppe(capScorpBalayage, (mo, ctx) => { const g0 = mo.geste; capScorpBalayage(mo, ctx); if (mo.geste === g0 || mo.scorpBalayageT !== 0) return; const a = jouerAnim(mo.m.userData.anim, 'balaye_1', 0.1); if (a) a.timeScale = 0.75 / mo.d.scorpKit.balayage.prepa; });
enveloppe(capScorpVenin, (mo, ctx) => { const o = mo.m.getObjectByName; mo.m.getObjectByName = function (n) { return n === 'queue8' ? mo.sc.pointe : o.call(this, n); }; try { capScorpVenin(mo, ctx); } finally { delete mo.m.getObjectByName; } }); /* (les boules partent de la pointe de son dard) */
/* le vrai dard est la : plus de dard qui sort du sable, l'anneau dore et le cratere sont autour de lui */
const dardDe = (f) => { const c = combat; return c && c.monstres ? c.monstres.find((mo) => estSc(mo) && mo.sc.dard && f(mo.sc.dard)) : null; };
{ const dj = dardJaillit; dardJaillit = function (x, z, e) { const mo = dardDe((D) => Math.hypot(D.xc - x, D.zc - z) < 0.3); if (!mo) return dj.apply(this, arguments); const D = mo.sc.dard, y = solA(D.x, D.z); mottes(D.x, y, D.z, 14, 1.6); poussiere(D.x, y, D.z, 12, 1.4, '#d8b67a'); pouf(D.x, y + 0.3, D.z, 2.2, '#c7a2ff');
    return { secouer: () => {}, rentrer: () => { mottes(D.x, y, D.z, 8, 1.0); } }; }; }
{ const qe = queueEnterree; queueEnterree = function (mo) { return estSc(mo) && mo.sc.dard ? { x: mo.sc.dard.x, z: mo.sc.dard.z } : qe.apply(this, arguments); }; }
/* il s'enfouit : ses pattes et ses pinces creusent */
{ const fs = fouirScorpal; fouirScorpal = function (mo) { const ok = fs.apply(this, arguments); if (ok && estSc(mo)) { jouerAnim(mo.m.userData.anim, 'fouir_1', 0.1); mo.geste = { t: 0, d: FOUIR_SCORPAL.desc }; } return ok; }; }
window.COLOSSE_SCORPAL = { CLE, caps: CAPS_SC, estSc, viserQueue, arcDe, matiereSc, pointe: (mo) => mo.sc.pointe.getWorldPosition(new T.Vector3()) };
} }
