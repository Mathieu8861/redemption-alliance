'use strict';
/* LA HACHE DE SANG DU SACRIEUR (Casque du Bworker, 31/12/2026, « je verrai bien une hache de sang que l'on jette comme elle est actuellement, juste la particularite c'est qu'elle reste plantee dans le sol,
   il faut la ramasser, si on la ramasse le cooldown est reduit de moitie, et quand elle est au sol le cooldown continue de se reduire quand meme », Mathieu, Discord).
   Le lancer ne change pas (22-sorts.js, hacheLancee) : meme portee, meme vol, memes degats (2,5 fois) sur la meme zone, meme vol de vie, meme recharge. Ce qui change : la hache est faite de son sang
   (blender/armes-classes/hache-sang.py) et reste plantee dans une mare. S'il marche dessus, elle redevient liquide, revient en lui et la recharge QUI RESTE est divisee par deux. Sinon elle fond toute seule
   quand le sort est de nouveau pret, ou des qu'il en lance une autre. Rien au sol a sa mort, a la fin du combat, ni s'il change de salle.
   A plusieurs, chaque ecran rejoue le lancer (29zs) : la hache s'y plante aussi et s'y efface quand SON lanceur marche dessus ; les autres ne la ramassent pas.
   Branchee par window.lancerLegSE (appelee par executerLeg) : les cristaux, le bilan et le rejeu marchent comme pour ses autres sorts. Sur les comptes qui essaient avant les autres (compteAvant) */
const HACHE_SANG = { tous: true, /* (pour tous depuis le 31/12/2026 au soir, « trop bien », Mathieu) */ prise: 1.15, recharge: 0.5, mult: 2.5, attente: 0.35, loin: 40 }; /* prise : le rayon ou on la reprend (1 case = 2) ; recharge : ce qui reste de la recharge une fois reprise ; attente : secondes plantee avant de pouvoir la reprendre */
(() => {
const S = HACHE_SANG, D = SACRI_D, FXS = () => window.SACRI_FX || {}, solM = (x, z) => (typeof solA === 'function' ? solA(x, z) : paysanMesh.position.y);
const permise = () => S.tous || (typeof compteAvant === 'function' && compteAvant()), ici = () => permise() && classeDe() === 'sacri';
S.ici = ici;
/* ---------- la hache : un petit fichier a part, les memes couleurs que les objets de ses autres sorts ; pas encore chargee : le couperet de sang de ses mains part a sa place ---------- */
const M = { url: 'assets/modeles/essais/persos/armes-classes/hache-sang.glb?v=1', enCours: null, L: null,
  charger() { if (M.enCours) return M.enCours; const Q = window.LEG_SE_ESSAI && LEG_SE_ESSAI.MODELES; if (!Q) return null; return (M.enCours = Q.charger().then(() => new Promise((ok, ko) => chargeur.load(M.url, ok, undefined, ko))).then((gl) => {
    let peau = null; Q.L.marteau.traverse((x) => { if (x.isMesh && x.material.isMeshToonMaterial) peau = x.material; }); const g = new T.Group(); gl.scene.updateMatrixWorld(true);
    gl.scene.traverse((x) => { if (!x.isMesh || x.material.name === 'encre' || !peau) return; const p = peau.clone(); p.onBeforeCompile = peau.onBeforeCompile; p.customProgramCacheKey = peau.customProgramCacheKey; const t = x.material.map; t.encoding = T.LinearEncoding; t.generateMipmaps = false; t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; p.map = t;
      const m = new T.Mesh(x.geometry, p); m.applyMatrix4(x.matrixWorld); m.castShadow = true; m.raycast = () => {}; partager(x.geometry, p); g.add(m); }); if (g.children.length) M.L = g; }).catch((e) => { M.enCours = null; console.warn('hache de sang', e); })); } };
S.modele = M;
const hache = () => { if (M.L) return M.L.clone(true); M.charger(); const g = new T.Group(), a = FXS().arme ? FXS().arme('couperet') : null; if (a) { a.position.y = 0.1; g.add(a); } return g; };
const portee = () => { try { return ici() && legPorte('bworker'); } catch (e) { return false; } };
{ const f0 = rhabiller; rhabiller = function () { const r = f0.apply(this, arguments); if (portee()) M.charger(); return r; }; }
if (typeof prechaufferVague === 'function') { const f0 = prechaufferVague; prechaufferVague = function () { const r = f0.apply(this, arguments); if (portee()) M.charger(); return r; }; }

/* ---------- le croissant de sang que laisse le tranchant : trois bandes franches, la queue se dechire en gouttes ---------- */
const N = 16, GEO_CRO = () => edForme('hacheSangArc', () => { const L = [], J = []; for (let i = 0; i < N; i++) { L.push(i, 0, i, 1); if (i < N - 1) { const b = i * 2; J.push(b, b + 1, b + 3, b, b + 3, b + 2); } } return edGeo({ position: [3, new Array(N * 6).fill(0)], aL: [2, L] }, J); });
const VS_CRO = `uniform vec3 uH[${N}], uI[${N}]; uniform float uF; attribute vec2 aL; varying vec2 vL; void main(){ vec3 h = uH[0], d = uI[0]; for (int i = 1; i < ${N}; i++) if (abs(aL.x - float(i)) < 0.5) { h = uH[i]; d = uI[i]; } float s = aL.x / ${(N - 1).toFixed(1)}; vL = vec2(s, aL.y); gl_Position = projectionMatrix * viewMatrix * vec4(mix(h, d, aL.y * pow(s, 0.7) * (1.0 - uF)), 1.0); if (uF >= 1.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
const FS_CRO = D.SG + ` uniform float uG; varying vec2 vL; void main(){ float n = edN(vec2(vL.x * 9.0 + uG, vL.y * 3.0)); if (vL.x < 0.05 || n + 0.15 < (1.0 - vL.x) * 1.05 * (0.55 + 0.45 * vL.y)) discard; gl_FragColor = vec4(vL.y < 0.16 ? S0 : vL.y < 0.62 ? S1 : S2, 1.0); }`;
const uC = () => ({ uF: edV(0), uG: edV(fxAlea() * 20), uH: { value: Array.from({ length: N }, () => new T.Vector3()) }, uI: { value: Array.from({ length: N }, () => new T.Vector3()) } });
/* ---------- la mare : la place exacte ou il faut marcher ; un rond clair y court a chaque battement ; uF : elle se retire ---------- */
const FS_MAR = `uniform float uT, uG, uF, uB; ` + D.SG + ` varying vec2 vP; void main(){ float r = length(vP), an = atan(vP.y, vP.x), e = (1.0 - pow(1.0 - min(1.0, uT / 0.16), 3.0)) * (1.0 - uF), bo = (0.84 + 0.022 * sin(an * 3.0 + uG) + 0.030 * sin(an * 7.0 + uG * 2.3 + 0.6 * sin(uT * 1.6)) + 0.022 * sin(an * 11.0 - uG)) * e; float a = an / 6.28318 * 7.0 + uG, i = mod(floor(a), 7.0), g = edH(vec2(i, 1.0 + uG)), f = (fract(a) - 0.5) * r * 0.897;
  bool co = r < bo, go = g > 0.35 && length(vec2(r - 0.93 * e, f)) < (0.022 + 0.030 * edH(vec2(i, 9.0 + uG))) * e; if (!(co || go) || e < 0.02) discard; float q = r / max(0.01, bo), an2 = abs(q - uB) - 0.055 * (1.0 - uB * 0.6), re = abs(q - 0.70 + 0.05 * sin(an * 4.0 + uG)) - 0.05 * smoothstep(0.9, 0.3, abs(an - 2.2));
  gl_FragColor = vec4(co && uB > 0.0 && uB < 1.0 && an2 < 0.0 ? S1 : co && re < 0.0 && abs(an - 2.2) < 0.9 ? S1 : co && q < 0.88 ? S3 : S2, 1.0); }`;
const uM = () => ({ uG: edV(Math.floor(fxAlea() * 40)), uF: edV(0), uB: edV(0) }), RM = S.prise * 1.1;
/* ---------- la goutte au-dessus : on la retrouve au milieu d'une horde ---------- */
let GEO_GOU = null, MAT_GOU = null, MAT_REF = null;
const goutte = () => { if (!GEO_GOU) { GEO_GOU = new T.LatheGeometry([[0, -0.34], [0.05, -0.24], [0.12, -0.10], [0.17, 0.03], [0.16, 0.13], [0.10, 0.21], [0, 0.24]].map(([a, b]) => new T.Vector2(a, -b)).reverse(), 12); MAT_GOU = new T.MeshToonMaterial({ color: '#e2203a', emissive: '#8e0d22', emissiveIntensity: 0.6, gradientMap: grad }); MAT_REF = new T.MeshBasicMaterial({ color: '#ffb6ba' }); partager(GEO_GOU, MAT_GOU, MAT_REF); }
  const g = new T.Mesh(GEO_GOU, MAT_GOU), r = new T.Mesh(GEO_GOU, MAT_REF); r.scale.setScalar(0.26); r.position.set(-0.07, -0.05, 0.12); g.add(r); [g, r].forEach((m) => { m.raycast = () => {}; }); return g; };

/* ---------- LE SORT ---------- */
const TOUR = 4 * Math.PI + 2.55, E = 1.34, PENCHE = 0.5, TR = new T.Vector3(1.0 * E, 0.72 * E, 0), IN = new T.Vector3(0.42 * E, 0.55 * E, 0);
function lancerHacheSang(x, z, R, st, recharge) {
  const c0 = combat, moi = !c0.fantome, pp = paysanMesh.position, u = paysanMesh.userData, a = Math.atan2(x - pp.x, z - pp.z), d = Math.hypot(x - pp.x, z - pp.z), vol = Math.max(0.35, Math.min(0.6, d / 16)), y = solM(x, z), H = 1.6 + d * 0.12, cd = cdLeg(legDe('coiffe') === 'bworker' ? 'coiffe' : 'arme');
  if (c0.hacheS) c0.hacheS.fondre(); /* (celle d'avant n'a pas ete reprise : elle s'en va) */
  chemin = []; arrivee = null; c0.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.attaque = { t: 0, classe: classeDe(), base: a, tour: false, surFrappe: () => {} }; son('lameSang'); secousse(0.05, 0.12);
  const g = new T.Group(), piv = new T.Group(), h = hache(), U = uC(), de = new T.Vector3(pp.x + Math.sin(a) * 0.4, pp.y + 1.5, pp.z + Math.cos(a) * 0.4), vers = new T.Vector3(x, y, z); h.scale.multiplyScalar(E); piv.add(h); g.add(piv); scene.add(g);
  const c1 = Math.cos(TOUR), s1 = Math.sin(TOUR), fin = new T.Vector3(-(TR.x * c1 + TR.y * s1), TR.x * s1 - TR.y * c1, 0); /* (a la fin : la tete a moitie dans le sol au point vise, le manche en l'air) */
  /* elle tourne dans l'axe du lancer, et sur la fin du vol elle se couche vers la camera : plantee, on voit sa lame de face, de pres comme de dessus, jamais par la tranche */
  const X = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize(), Z = new T.Vector3(), Y = new T.Vector3(0, 1, 0), qA = new T.Quaternion().setFromAxisAngle(Y, a - Math.PI / 2); if (X.x * Math.sin(a) + X.z * Math.cos(a) < 0) X.negate(); Z.crossVectors(X, Y);
  const cam = new T.Vector3(0, 0, 1).applyQuaternion(camera.quaternion), pen = Z.dot(cam) < 0 ? -PENCHE : PENCHE, qB = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -pen));
  const poser = (k) => { g.quaternion.copy(qA).slerp(qB, Math.max(0, (k - 0.35) / 0.65)); piv.rotation.z = -(-1.2 + (TOUR + 1.2) * k); g.position.lerpVectors(de, vers, k); g.position.y += Math.sin(k * Math.PI) * H; piv.position.copy(fin).multiplyScalar(k * k * k); }, point = (k, q, o) => { poser(k); g.updateMatrixWorld(true); return o.copy(q).applyMatrix4(piv.matrixWorld); };
  edJouer(0, 0, 0, 1, [[GEO_CRO(), VS_CRO, FS_CRO, U]], vol + 0.16, (t) => { if (combat !== c0 || c0.fin) return 'fin'; const k = Math.min(1, t / vol); for (let i = 0; i < N; i++) { const q = Math.max(0, k - (N - 1 - i) / (N - 1) * 0.30); point(q, TR, U.uH.value[i]); point(q, IN, U.uI.value[i]); } U.uF.value = Math.max(0, (t - vol) / 0.14); poser(k); });
  const A = { x, z, g, plantee: false, prise: false, fin: 0, fondre() { if (!A.fin) A.fin = 1e-6; } }; c0.hacheS = A;
  let t = 0, gou = null, UM = null, p0 = null, bat = 0, bouge = false;
  vieFxSB((dt) => { t += dt; if (t < vol) { poser(t / vol); return false; }
    const s = t - vol, p = paysanMesh.position;
    if (!A.plantee) { A.plantee = true; poser(1); p0 = p.clone(); UM = uM(); toucherHacheSang(x, y, z, R, st, c0);
      const f = edJouer(x, y, z, 1, [[edGeoPlat(1), ED_VS_PLAT, FS_MAR, UM]], 1e5, () => (combat !== c0 || c0.fin || UM.uF.value >= 1 ? 'fin' : null)); f.children[0].scale.set(RM, 1, RM); f.children[0].position.y = 0.045; D.sol(f.children[0]);
      gou = goutte(); gou.position.set(x, y + 3.65, z); scene.add(gou); }
    /* le choc la fait vibrer, puis elle bat comme un coeur */
    bat = (s % 1.15) / 1.15; const b = Math.exp(-bat * 9) + 0.6 * Math.exp(-Math.pow((bat - 0.2) * 11, 2)); piv.rotation.z = -TOUR + 0.13 * Math.sin(s * 46) * Math.exp(-s * 5.5); UM.uB.value = s > 0.5 ? Math.min(1, bat * 1.6) : 0;
    if (!A.fin) { h.scale.setScalar(E * (1 + 0.045 * b)); const q = Math.min(1, s / 0.25); gou.scale.setScalar(0.001 + 1.3 * q * (1 + 0.12 * b)); gou.position.y = y + 3.6 + 0.12 * Math.sin(s * 3.2); gou.rotation.y = (typeof angleCam === 'number' ? Math.PI / 2 - angleCam : 0);
      if (!bouge && Math.hypot(p.x - p0.x, p.z - p0.z) > 0.25) bouge = true; const L = Math.hypot(p.x - x, p.z - z); /* (lancee a ses pieds, il faut quand meme faire un pas : on la reprend en marchant dessus) */
      if (L > S.loin || (moi ? c0.deroute != null || !(c0.pv > 0) : false)) return true;
      if (bouge && s > S.attente && L < S.prise + (moi ? 0 : 0.3)) { A.prise = true; A.fin = 1e-6; reprendreHacheSang(x, y, z, c0, moi, cd); }
      else if (moi ? s > 0.2 && !(c0[cd] > 0) : s > recharge) A.fin = 1e-6; }
    if (A.fin) { A.fin += dt; const k = Math.min(1, A.fin / (A.prise ? 0.22 : 0.55)), w = 1 - k * k; h.scale.set(E * (A.prise ? w : 1 + 0.15 * k), E * w, E * (A.prise ? w : 1 + 0.4 * k)); if (!A.prise) piv.position.y = fin.y - 1.1 * k * k; gou.scale.setScalar(Math.max(0.001, 1.3 * (1 - k * 1.6))); UM.uF.value = A.prise ? k : Math.max(0, (A.fin - 0.35) / 0.4); if (c0.hacheS === A) c0.hacheS = null; return A.fin > (A.prise ? 0.24 : 0.8); }
    return false; }, () => { jeter(g); if (gou) { scene.remove(gou); } if (UM) UM.uF.value = 1; if (c0.hacheS === A) c0.hacheS = null; });
}
/* elle tombe : la couronne d'eclaboussure, l'onde jusqu'au bord de la zone, et les coups */
function toucherHacheSang(x, y, z, R, st, c0) {
  edJouer(x, y, z, 1, [D.couronne(R * 0.78, 1.35, 13), D.perles(22, [2.2, 4.8], [2.6, 5.4])], 0.95, D.tant(c0)); D.vague(x, y, z, R * 1.02, 0.4); secousse(0.16, 0.28);
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) >= R + 0.25 * (o.d.ombre || 1)) return; const q = new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), v = new T.Vector3(o.x - x, 0, o.z - z); if (v.lengthSq() < 1e-4) v.set(0, 0, 1); if (FXS().eclab) FXS().eclab(q, v.normalize(), 0.9); blesser(o, Math.round(st.deg * S.mult), true); });
}
/* il marche dessus : le sang revient en lui, la recharge qui reste est divisee par deux */
function reprendreHacheSang(x, y, z, c0, moi, cd) {
  if (FXS().gouttes) FXS().gouttes(new T.Vector3(x, y + 0.9, z), 8, 1.25); edJouer(x, y, z, 1, [D.couronne(S.prise * 0.9, 1.0, 9)], 0.62, D.tant(c0)); if (!moi) return;
  if (c0[cd] > 0) c0[cd] *= S.recharge; const p = paysanMesh.position; chiffre('Hache reprise', new T.Vector3(p.x, p.y + 2.5, p.z), 'gros'); majCombatHud();
}
{ const f0 = window.lancerLegSE; window.lancerLegSE = function (cle, pt, st, SL) { const r = f0.apply(this, arguments); if (r || cle !== 'bworker' || !ici()) return r; lancerHacheSang(pt.x, pt.z, SL.zone, st, SL.recharge); return 'fait'; }; }
/* ses pieces pretes avant le premier lancer */
{ const e0 = window.ED_PRETS_EN_PLUS; window.ED_PRETS_EN_PLUS = () => (portee() ? e0().concat([[GEO_CRO(), VS_CRO, FS_CRO, uC()], [edGeoPlat(1), ED_VS_PLAT, FS_MAR, uM()], D.couronne(2, 1.4, 13), D.perles(22, [2.2, 4.8], [2.6, 5.4])].map((q) => q.slice(0, 4))) : e0()); }

/* ---------- son nom, sa couleur, son texte ---------- */
{ const S0 = SORTS_LEG.bworker, d = Object.getOwnPropertyDescriptor(S0, 'parClasse'), lire = d && d.get ? d.get : () => d && d.value, moi = { nom: 'Hache de sang', teinte: '#c1102a' };
  Object.defineProperty(S0, 'parClasse', { enumerable: true, configurable: true, get: () => { const a = lire.call(S0); return ici() ? Object.assign({}, a, { sacri: Object.assign({}, a && a.sacri, moi) }) : a; } }); }
const TEXTE = 'Sort Hache de sang (touche 3) : tu lances une hache faite de ton sang là où tu vises (5\u00a0cases au plus) : 2,5\u00a0fois tes dégâts sur 1\u00a0case autour. Elle reste plantée dans le sol : marche dessus pour la reprendre, et la recharge qui reste est divisée par deux. Recharge 12\u00a0s.';
let decrit = false; const decrire = () => { if (decrit || !(window.LEG_SE_ESSAI && LEG_SE_ESSAI.PRET.sacri)) return; const o = OBJETS['leg-bworker']; if (!o) return; decrit = true; const q = Object.getOwnPropertyDescriptor(o, 'pouvoir'), avant = q && q.get ? q.get : () => q && q.value;
  Object.defineProperty(o, 'pouvoir', { enumerable: true, configurable: true, get: () => { const t = avant.call(o); return typeof S_ !== 'undefined' && S_ && S_.perso && ici() && typeof t === 'string' ? t.replace(/Sort Hache lancée[\s\S]*?Recharge 12\s*s\./, TEXTE) : t; } }); };
decrire(); { const f0 = rhabiller; rhabiller = function () { decrire(); return f0.apply(this, arguments); }; }
})();
