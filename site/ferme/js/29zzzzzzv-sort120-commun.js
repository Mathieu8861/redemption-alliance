'use strict';
/* LES OUTILS DES SORTS DU NIVEAU 120 DU IOP, DU SACRIEUR, DU CRA ET DU ROUBLARD (01/01/2027) : la matiere a aplats francs (une palette par objet), la zone dessinee au sol, la preparation au debut du combat
   (seulement si le sort est equipe) et les degats au nom du sort. Comptes d'essai seulement (AVANT_ICI), comme le socle (29zzzzzzu) */
window.ATELIER120 = typeof AVANT_ICI !== 'undefined' && AVANT_ICI && window.ATELIER3 && typeof poserSort120 === 'function' ? (() => {
  const v3 = (h) => { const c = new T.Color(h); return 'vec3(' + c.r.toFixed(3) + ', ' + c.g.toFixed(3) + ', ' + c.b.toFixed(3) + ')'; };
  /* pal : pour chaque partie [clair, moyen, sombre] ou [lueur] ; uF : la dissolution, uL : la hauteur d'un reflet qui passe */
  const FS = (pal) => 'uniform float uF, uL; varying vec3 vN, vQ; varying float vK; void main(){ float n = edN(vec2(vQ.x * 2.4 + vQ.z * 1.9, vQ.y * 2.6)); if (uF > 0.0 && n < uF * 1.15) discard; float l = dot(normalize(vN), normalize(vec3(-0.45, 0.75, 0.5))), b = smoothstep(0.34, 0.30, abs(vQ.y + vQ.x * 0.6 - uL)); vec3 a, m, c; '
    + pal.map((p, i) => (i ? 'else ' : '') + (i < pal.length - 1 ? 'if (vK < ' + (i + 0.5).toFixed(1) + ') ' : '') + '{ a = ' + v3(p[0]) + '; m = ' + v3(p[1] || p[0]) + '; c = ' + v3(p[2] || p[1] || p[0]) + '; }').join(' ') + ' vec3 q = l > 0.55 ? a : l > -0.02 ? m : c; gl_FragColor = vec4(min(q + b * 0.22, vec3(1.0)), 1.0); }';
  const uni = () => ({ uF: edV(0), uL: edV(-99) });
  const objet = (geo, fs) => { const m = edSans(() => edMesh(geo, edMat(window.ATELIER3.VS, fs, uni()))); m.material.side = T.DoubleSide; return m; };
  const FS_ZONE = 'uniform float uA, uT; uniform vec3 uC; varying vec2 vP; void main(){ float r = length(vP); if (r > 1.0) discard; float a = atan(vP.y, vP.x) / 6.28318, d = fract(a * 22.0 + uT * 0.35), k = r > 0.965 ? (d < 0.66 ? 0.85 : 0.0) : 0.05 + 0.13 * smoothstep(0.55, 0.96, r); gl_FragColor = vec4(uC, k * uA); }';
  const zone = (x, z, R, c) => { const m = edSans(() => edMesh(edGeoPlat(1), edMat(ED_VS_PLAT, FS_ZONE, { uA: edV(0), uT: edV(0), uC: edC(c) }))); m.material.transparent = true; m.material.depthWrite = false; m.renderOrder = 1; m.position.set(x, window.ATELIER3.sol(x, z) + 0.05, z); m.scale.set(R, 1, R); scene.add(m); return m; };
  const equipe = (cl) => { try { return classeDe() === cl && typeof sortChoisi === 'function' && sortChoisi() === 120; } catch (e) { return false; } };
  const prets = (cl, f) => { const e0 = window.ED_PRETS_EN_PLUS; window.ED_PRETS_EN_PLUS = () => (equipe(cl) ? e0().concat(f()) : e0()); };
  const rejeu = () => typeof REJEU !== 'undefined' && !!REJEU.actif;
  const blesse = (nom, o, n, gros) => { const s0 = SRC_DEG; SRC_DEG = nom; try { blesser(o, Math.max(1, Math.round(n)), gros); } finally { SRC_DEG = s0; } };
  const dans = (c, x, z, R) => c.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < R + window.ATELIER3.rayon(o));
  const pou = () => ({ uFixe: edV(1), uTon: edTon(...ED_POUSSIERE) });
  return { FS, uni, objet, zone, FS_ZONE, prets, equipe, rejeu, blesse, dans, pou };
})() : null;
