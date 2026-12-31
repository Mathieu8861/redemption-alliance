'use strict';
/* LA LANCE EXPLOSIVE DU ROUBLARD (Heaume du Chafer Cuirasse, 31/12/2026, « la lance du chafer cuirasse du roublard je la trouve inadapte a la classe, qui est une classe qui joue de maniere plus explosif.
   une lance explosive aurait plus de sens je pense », Mathieu, Discord). Son flingue tire un harpon garni de batons de dynamite : il traverse ce qu'il rencontre, se plante la ou l'on vise en clouant ceux qu'il y a touches, sa meche descend
   le long du manche et tout saute. La force totale est celle de la Lance d'os qu'elle remplace (mesure au banc, traces/lance) ; meme recharge, meme portee, et le reste du heaume ne bouge pas.
   Les coups sont donnes a l'instant ou le harpon passe, puis a l'instant de l'explosion : aucun dessin ne les retarde. Le cercle au sol est la vraie zone.
   Branchee sur LEG_ROUB_FX (29zzv-roublard.js) : annonce aux autres joueurs, rejeu chez eux, cristaux et bilan marchent comme pour ses autres sorts.
   Ouverte a tous le 31/12/2026 (« je valide la lance explosive », Mathieu, Discord) ; tous: false la rend aux seuls comptes qui essaient avant (compteAvant) */
const LANCE_BOUM = { tous: true, nom: 'Lance explosive', teinte: '#ff8a2a', recharge: 12, portee: 12, zone: 2, large: 0.7, perce: 0.8, boum: 1.2, meche: 0.5 }; /* perce : fois ses degats au passage ; boum : a l'explosion ; zone : 1 case ; meche : secondes, et le temps que restent cloues ceux qu'il transperce dans la zone */
(() => {
const L = LANCE_BOUM, permise = () => L.tous || (typeof compteAvant === 'function' && compteAvant()), ici = () => permise() && classeDe() === 'roub', solR = (x, z) => { const c = caseIci(x, z); return c ? posCase(c).y : solA(x, z); };
L.ici = ici;
const portee = () => { try { return ici() && legPorte('chafer'); } catch (e) { return false; } };

/* ================= LE HARPON ================= : le long de z, la pointe devant ; aK : 0 le bois, 1 l'acier, 2 la dynamite, 3 la corde et les bouchons, 4 le fer noir, 5 la meche */
const Z0 = -1.62, ZD = [-0.42, 0.52], Z1 = 1.95, TOURS = 3.5, MECHE = (u) => { const a = u * TOURS * 6.28318, r = 0.135; return [Math.cos(a) * r, Math.sin(a) * r, Z0 + 0.14 + (ZD[0] - Z0 - 0.10) * u]; }; /* (u : 0 au talon, 1 a la dynamite) */
const GEO_H = () => edForme('lanceBoum', () => { const P = [], Q = [], K = [], J = [], v = (p, n, k) => { P.push(...p); const l = Math.hypot(...n) || 1; Q.push(n[0] / l, n[1] / l, n[2] / l); K.push(k); return K.length - 1; };
  const tour = (S, k, n, cx, cy, ap) => { S.forEach(([z, r], j) => { const a = S[Math.max(0, j - 1)], b = S[Math.min(S.length - 1, j + 1)], dz = b[0] - a[0], pz = Math.abs(dz) < 1e-4 ? (b[1] < a[1] ? 9 : -9) : -(b[1] - a[1]) / dz; for (let i = 0; i <= n; i++) { const t = i / n * 6.28318, c = Math.cos(t), s = Math.sin(t), m = v([cx + c * r, cy + s * r * ap, z], [c, s / ap, pz], k); if (i < n && j < S.length - 1) J.push(m, m + 1, m + n + 2, m, m + n + 2, m + n + 1); } }); };
  tour([[Z0, 0], [Z0, 0.12], [Z0 + 0.12, 0.13], [Z0 + 0.13, 0.08]], 4, 10, 0, 0, 1); tour([[Z0 + 0.12, 0.085], [1.05, 0.085]], 0, 10, 0, 0, 1);
  tour([[0.92, 0.09], [0.94, 0.145], [1.12, 0.145], [1.16, 0.10]], 4, 10, 0, 0, 1); tour([[1.10, 0.09], [1.20, 0.30], [1.30, 0.29], [Z1, 0]], 1, 12, 0, 0, 0.42); /* (la pointe : une large feuille d'acier) */
  [1, -1].forEach((s) => { const a = v([s * 0.20, 0.05, 1.36], [0, 1, 0], 1), b = v([s * 0.20, -0.05, 1.36], [0, -1, 0], 1), c = v([s * 0.44, 0, 0.90], [s, 0, -0.3], 1), d = v([s * 0.17, 0.05, 1.14], [-s, 0.6, 0], 1), e = v([s * 0.17, -0.05, 1.14], [-s, -0.6, 0], 1); J.push(a, c, d, b, e, c, d, c, e, a, b, c); }); /* (deux barbes de harpon) */
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28318 + 0.3, x = Math.cos(a) * 0.225, y = Math.sin(a) * 0.225, d = i % 2 ? 0.05 : -0.03; tour([[ZD[0] + d, 0], [ZD[0] + d, 0.115], [ZD[0] + d + 0.05, 0.128]], 3, 9, x, y, 1); tour([[ZD[0] + d + 0.05, 0.128], [ZD[1] + d - 0.05, 0.128]], 2, 9, x, y, 1); tour([[ZD[1] + d - 0.05, 0.128], [ZD[1] + d, 0.115], [ZD[1] + d, 0]], 3, 9, x, y, 1); }
  [-0.17, 0.27].forEach((z) => tour([[z - 0.06, 0.33], [z - 0.04, 0.375], [z + 0.04, 0.375], [z + 0.06, 0.33]], 3, 14, 0, 0, 1)); /* (cinq batons, deux liens de corde) */
  { const N = 42, M = 5; for (let i = 0; i <= N; i++) { const p = MECHE(i / N), q = MECHE((i + 1) / N), t = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), o = new T.Vector3(p[0], p[1], 0).normalize(), w = t.clone().cross(o); for (let j = 0; j <= M; j++) { const b = j / M * 6.28318, n = o.clone().multiplyScalar(Math.cos(b)).addScaledVector(w, Math.sin(b)), m = v([p[0] + n.x * 0.036, p[1] + n.y * 0.036, p[2] + n.z * 0.036], [n.x, n.y, n.z], 5); if (i < N && j < M) J.push(m, m + 1, m + M + 2, m, m + M + 2, m + M + 1); } } }
  return edGeo({ position: [3, P], aN: [3, Q], aK: [1, K] }, J); });
const VS_H = `attribute vec3 aN; attribute float aK; varying vec3 vN, vQ; varying float vK; void main(){ vN = normalMatrix * aN; vK = aK; vQ = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/* uBr : la meche brulee jusqu'ici (z) ; uCh : la dynamite rougit ; uTe : apres l'explosion il ne reste que la pointe */
const FS_H = `uniform float uBr, uCh, uTe; varying vec3 vN, vQ; varying float vK; void main(){ if (uTe > 0.5 && vQ.z < 0.93 + 0.10 * sin(atan(vQ.y, vQ.x) * 5.0)) discard; float l = dot(normalize(vN), normalize(vec3(-0.45, 0.75, 0.5))); vec3 a, b, c;
  if (vK > 4.5) { if (vQ.z < uBr) discard; a = vec3(1.0, 0.95, 0.76); b = vec3(0.93, 0.80, 0.55); c = vec3(0.68, 0.52, 0.34); if (vQ.z < uBr + 0.07) a = b = c = vec3(1.0, 0.55, 0.12); }
  else if (vK > 3.5) { a = vec3(0.47, 0.47, 0.58); b = vec3(0.27, 0.26, 0.35); c = vec3(0.16, 0.15, 0.22); }
  else if (vK > 2.5) { a = vec3(1.0, 0.94, 0.76); b = vec3(0.90, 0.76, 0.51); c = vec3(0.66, 0.50, 0.32); }
  else if (vK > 1.5) { a = mix(vec3(0.98, 0.34, 0.24), vec3(1.0, 0.72, 0.34), uCh); b = mix(vec3(0.83, 0.15, 0.12), vec3(1.0, 0.40, 0.14), uCh); c = mix(vec3(0.56, 0.07, 0.10), vec3(0.84, 0.18, 0.08), uCh); }
  else if (vK > 0.5) { a = vec3(0.97, 0.99, 1.0); b = vec3(0.71, 0.79, 0.88); c = vec3(0.45, 0.54, 0.67); if (uTe > 0.5 && vQ.z < 1.2) { a = vec3(1.0, 0.70, 0.32); b = vec3(0.95, 0.42, 0.14); } }
  else { a = vec3(0.76, 0.50, 0.28); b = vec3(0.57, 0.34, 0.18); c = vec3(0.36, 0.20, 0.12); }
  gl_FragColor = vec4(l > 0.45 ? a : l > -0.12 ? b : c, 1.0); }`;
const uH = () => ({ uBr: edV(-9), uCh: edV(0), uTe: edV(0) });

/* ================= L'EXPLOSION ================= : la gerbe monte le long du manche, une couronne de feu va jusqu'au bord de la zone, le bois part en eclats */
const FEU = ['#ffe27a', '#ff9a1c', '#e8480f'], FEU2 = ['#ffb02e', '#f0601a', '#b8200c'];
const GEO_B = () => edForme('lanceBoumFeu', () => ({ impact: edGeoImpact(1.7, '#ff7a1c', '#ffe27a'), sol: edGeoSol(1.75, 2.5),
  pics: edGeoPics([{ n: 13, el: [0.14, 0.5], l: [1.9, 2.75], w: 0.24, d: [0, 0.02], v: 0.26, c: FEU, c2: FEU2 }, { n: 6, el: [1.15, 1.5], l: [2.5, 3.7], w: 0.30, d: [0, 0.03], v: 0.34, c: FEU, c2: FEU2 }]),
  feu: edGeoBoules([{ n: 9, r: [0.95, 1.55], s: [0.42, 0.62], y: 0.2, chaud: 1, d: [0, 0.04], v: 0.66 }, { n: 5, r: [0.15, 0.4], s: [0.55, 0.8], y: 1.7, chaud: 1, d: [0, 0.06], v: 0.78 }]), fumee: edGeoBoules([{ n: 13, r: [2.0, 2.3], s: [0.2, 0.34], d: [0.05, 0.10], v: 0.56 }]),
  gouttes: edGeoGouttes(14, [2.8, 5.4], [2.4, 5.2], ED_FEU_P, [0.36, 0.64]), bois: edGeoEclats(16, [0.1, 0.5], [2.6, 5.6], [0, 0.02], [0.12, 0.26], ['#c28048', '#8f552d', '#5c341f']) }));
const PIECES = () => { const G = GEO_B(); return [[G.sol, ED_VS_SOL, ED_FS_SOL, { uVie: edV(1.2) }], [G.pics, ED_VS_PICS, ED_FS_UNI, {}, 0, 0.5], [G.feu, ED_VS_BOULES, ED_FS_BOULES, {}, 0, 1.1], [G.fumee, ED_VS_BOULES, ED_FS_BOULES, { uFixe: edV(1), uTon: edTon(...ED_POUSSIERE) }, 0, 0.9], [G.gouttes, ED_VS_GOUTTES, ED_FS_UNI, {}, 0, 0.72], [G.bois, ED_VS_ECLATS, ED_FS_UNI, {}, 0, 1.0], edCometes(edGerbe(6, 2.2, 1.7, 0.05, edEntre(0, 6)), 0.24, 0.3)]; };
function sauterLanceBoum(x, y, z, R) { edChoc(x, y + 0.9, z, GEO_B().impact, 1); edJouer(x, y, z, R / 2.5, PIECES(), 1.25); flashLumiere(x, y + 1.3, z, '#ff8a2e', 0.65, 8, 0.4); secousse(0.22, 0.36); if (typeof arretImage === 'function') arretImage(0.055); son('boum', 'gros', 0, typeof hasardCents === 'function' ? hasardCents(60) : 0); }

/* ================= LE SORT ================= */
function lancerLanceBoum(pt, st, c0) {
  const pp = paysanMesh.position, a = Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? Math.atan2(pt.x - pp.x, pt.z - pp.z) : paysanMesh.rotation.y, d = Math.max(0.8, Math.min(L.portee, Math.hypot(pt.x - pp.x, pt.z - pp.z))), sa = Math.sin(a), ca = Math.cos(a), x = pp.x + sa * d, z = pp.z + ca * d, y = solR(x, z), R = L.zone, x0 = pp.x, z0 = pp.z;
  const B = window.ROUB_FX, de = pp.clone().add(new T.Vector3(sa * 0.7, 1.15, ca * 0.7)), vol = Math.max(0.1, Math.min(0.32, d / 36)), U = uH(), os = edSans(() => edMesh(GEO_H(), edMat(VS_H, FS_H, U))), et = edSans(() => edMesh(GEO_PLAN, edMat(ED_VS_ETINC, ED_FS_ETINC, {}), 6)), touches = new Set();
  const PIC = 0.92, cible = new T.Vector3(x, y, z), f0 = cible.clone().sub(de).normalize(), f1 = new T.Vector3(sa * Math.cos(PIC), -Math.sin(PIC), ca * Math.cos(PIC)), f = new T.Vector3(), pos = new T.Vector3(), PT = Z1 - 0.34; /* (le fer dans le sol, le manche releve) */
  const poser = (dir, pointe) => { os.position.copy(pointe).addScaledVector(dir, -PT * os.scale.x); os.lookAt(os.position.x + dir.x, os.position.y + dir.y, os.position.z + dir.z); };
  et.scale.setScalar(0.42); os.add(et); et.position.set(...MECHE(0)); const sort = de.clone().addScaledVector(f0, 0.7); os.scale.setScalar(0.3); poser(f0, sort); scene.add(os); /* (il sort du canon : petit, la pointe d'abord, sa taille en 6 centiemes) */
  if (B && B.departCoup) B.departCoup(de, f0, { fort: true }); son('flingue', undefined, 2, -200);
  edJouer(de.x, de.y, de.z, 1, [[edGeoTrait(), ED_VS_TRAIT, ED_FS_TRAIT, edTrait(cible.clone().sub(de), 0, 0.26, ['#fff6d6', '#ffc93a', '#f2701a', '#a8685a'])]], vol + 0.3, (t, g, M) => { const u = M[0].material.uniforms, k = Math.min(1, t / vol), q = Math.max(0, Math.min(1, (t - vol) / 0.26)); u.uTete.value = k; u.uQueue.value = Math.max(0, k - 0.6) + (1 - Math.max(0, k - 0.6)) * q; if (q >= 1) M[0].visible = false; });
  const fois = (o, n, gros) => (typeof roubSansHalo === 'function' ? roubSansHalo : blesser)(o, Math.round(st.deg * n), gros);
  let t = 0, plante = false, saute = false, cercle = null, der = 0; const ote = () => { jeter(os); if (cercle) cercle(); };
  effets.push((dt) => { t += dt; if (combat !== c0 || (c0.fin && !saute)) { ote(); return true; }
    et.material.uniforms.uT.value = t;
    if (!plante) { const k = Math.min(1, t / vol); pos.lerpVectors(sort, cible, k); os.scale.setScalar(Math.min(1, 0.3 + 0.7 * t / 0.06)); poser(f0, pos);
      /* ce que le harpon a depasse depuis la derniere image : personne n'est saute, meme quand l'image traine */
      const s1 = 0.7 + (d - 0.7) * k; c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || touches.has(o)) return; const ox = o.x - x0, oz = o.z - z0, le = ox * sa + oz * ca, co = Math.abs(ox * ca - oz * sa), r = L.large + 0.25 * ((o.d && o.d.ombre) || 1); if (co > r || le < der - r || le > s1 + r) return; touches.add(o); if (Math.hypot(o.x - x, o.z - z) <= R) o.bloqueT = Math.max(o.bloqueT || 0, (vol - t + L.meche + 0.04) * (o.d && o.d.boss ? 0.5 : 1)); /* (cloue au sol jusqu'a l'explosion : sans ca, un monstre qui marche en sortait toujours ; un boss, moitie moins, comme pour les autres sorts qui clouent) */ const q = new T.Vector3(o.x, o.m.position.y + (o.haut || 1.2) * 0.5, o.z); if (window.LEG_DESSIN && LEG_DESSIN.fendoir) LEG_DESSIN.fendoir.touche(q, 1); fois(o, L.perce, false); }); der = s1;
      if (k < 1) return false; plante = true; os.scale.setScalar(1); t = 0; secousse(0.08, 0.14); edJouer(x, y, z, 1, [[ED_IMPB().boules, ED_VS_BOULES, ED_FS_BOULES, { uTon: edTon(...ED_POUSSIERE) }]], 0.5); if (window.ROUB_DESSIN) cercle = ROUB_DESSIN.meche(x, y, z, L.meche, R); }
    if (!saute) { const k = Math.min(1, t / L.meche), q = Math.min(1, t / 0.05), p = MECHE(k); f.copy(f0).lerp(f1, q).normalize(); const w = 0.10 * Math.sin(t * 60) * Math.exp(-t * 9) + 0.035 * k * Math.sin(t * 85); f.x += w * ca; f.z -= w * sa; f.normalize(); poser(f, cible);
      et.position.set(...p); et.scale.setScalar(0.42 + 0.34 * k); U.uBr.value = p[2]; U.uCh.value = k * (0.5 + 0.5 * Math.sin(t * (16 + 34 * k)));
      if (k < 1) return false; saute = true; t = 0; if (cercle) { cercle(); cercle = null; } os.remove(et); U.uTe.value = 1; et.material.dispose();
      const J = typeof LEG_LANCERS !== 'undefined' && LEG_LANCERS['Sort légendaire : ' + L.nom]; if (J) { J.x = x; J.z = z; J.mode = 'zone'; }
      edSans(() => sauterLanceBoum(x, y, z, R)); c0.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) <= R + 0.25 * ((o.d && o.d.ombre) || 1)) fois(o, L.boum, true); }); }
    /* la pointe d'acier saute en l'air, retombe et se plante, puis s'enfonce */
    { const V = 0.62, k = Math.min(1, t / V), l = 0.9 * k; pos.set(x - sa * l + ca * 0.5 * k, y + 5.6 * k * (1 - k) * V * 1.35 + 0.04, z - ca * l - sa * 0.5 * k); const an = PIC + (k < 1 ? 1 - k : 0) * 12.0; f.set(sa * Math.cos(an), -Math.sin(an), ca * Math.cos(an)); os.position.copy(pos).addScaledVector(f, -(k < 1 ? 1.3 : PT)); if (k >= 1) os.position.y -= 1.6 * Math.max(0, t - 1.15); os.lookAt(os.position.x + f.x, os.position.y + f.y, os.position.z + f.z); if (t > 1.6) { ote(); return true; } }
    return false; });
}
L.lancer = lancerLanceBoum;
Object.defineProperty(LEG_ROUB_FX, 'chafer', { enumerable: true, configurable: true, get: () => (ici() ? lancerLanceBoum : undefined) });
{ const e0 = window.ED_PRETS_EN_PLUS; window.ED_PRETS_EN_PLUS = () => (portee() ? e0().concat([[GEO_H(), VS_H, FS_H, uH()]], PIECES().map((q) => q.slice(0, 4))) : e0()); }

/* ---------- son nom, sa zone, ses textes ---------- */
{ const S0 = SORTS_LEG.chafer, d = Object.getOwnPropertyDescriptor(S0, 'parClasse'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(S0, 'parClasse', { enumerable: true, configurable: true, get: () => { const a = lire.call(S0); return ici() ? Object.assign({}, a, { roub: { nom: L.nom, teinte: L.teinte, recharge: L.recharge, portee: L.portee, zone: L.zone, ligne: false, largeur: undefined } }) : a; } }); }
const fr = (n) => String(n).replace('.', ','), TEXTE = () => 'Sort Lance explosive (touche 3) : ton flingue tire un harpon chargé de dynamite là où tu vises (' + L.portee / 2 + '\u00a0cases au plus). Il traverse les monstres sur sa route (' + fr(L.perce) + '\u00a0fois tes dégâts), se plante et cloue sur place ceux qu\'il vient de toucher là, puis il explose au bout de ' + fr(L.meche) + '\u00a0s, sur ' + fr(L.zone / 2) + '\u00a0case autour (' + fr(L.boum) + '\u00a0fois tes dégâts). Recharge ' + L.recharge + '\u00a0s.';
{ const o = OBJETS['leg-chafer'], q = Object.getOwnPropertyDescriptor(o, 'pouvoir'), avant = q && q.get ? q.get : () => q && q.value;
  Object.defineProperty(o, 'pouvoir', { enumerable: true, configurable: true, get: () => { const t = avant.call(o); return typeof S_ !== 'undefined' && S_ && S_.perso && ici() && typeof t === 'string' ? t.replace(/Sort Lance d'os[\s\S]*?Recharge 12\s*s\./, TEXTE()) : t; } }); }
if (typeof EFFETS_LEG !== 'undefined') { const X = EFFETS_LEG.chafer; EFFETS_LEG.chafer = (cl) => (cl === 'roub' && ici() ? [cxDg(L.perce, 'Dégâts, au passage'), cxDg(L.boum, 'Dégâts, à l\'explosion'), cxE('Dégâts reçus', -10, ' %'), cxE('Coups renvoyés', 10, ' %')] : typeof X === 'function' ? X(cl) : X ? X[cl] || X.tous || [] : []); }
})();
