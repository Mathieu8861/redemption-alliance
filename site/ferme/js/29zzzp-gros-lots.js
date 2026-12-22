'use strict';
/* LES GROS LOTS DES LISTES DE SUCCES (22/12/2026, sur la partie de Mathieu seulement) :
   - liste « Longs » complete : la statue de ton perso, en pierre, a poser sur la ferme ; les 113 succes : la meme en or. Elle est taillee au chargement d'apres le perso
     refait du moment (sa classe, sa coiffe, sa cape) : on fige ses maillages, une seule matiere, sur un socle ;
   - liste « Montgolfiere » complete : les deux couleurs de la montgolfiere au choix, dans la carte des vents (S_.ballon). */
const STATUES = { 901: ['Statue de ton perso', '#9a968c', '#7d7a72'], 902: ['Statue en or de ton perso', '#f2bd3c', '#8e8a80'] };
Object.entries(STATUES).forEach(([n, s]) => { DECOS['suc_' + n] = { nom: s[0], prix: 0, niv: 1, pr: 'la', succes: +n }; });
const persoRefaitLa = () => [window.IOP2, window.CRA2, window.OSA2, window.RATON2, window.ENU2].find((x) => x && x.parent && x.visible !== false);
/* figer un perso : ses maillages visibles, dans sa pose du moment, en une seule geometrie dans son repere */
function figerPerso(G) {
  G.updateMatrixWorld(true); const inv = new T.Matrix4().copy(G.matrixWorld).invert(), P = [], v = new T.Vector3(), vu = (o) => { for (let p = o; p && p !== G; p = p.parent) if (!p.visible) return false; return true; };
  G.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !vu(o)) return; const M = Array.isArray(o.material) ? o.material : [o.material]; if (/contour/i.test(o.name) || M.some((m) => !m || m.side === T.BackSide || m.colorWrite === false || (m.transparent && m.opacity < 0.9))) return;
    const g = o.geometry, A = g.attributes.position, n = A.count, W = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(A, i); if (o.isSkinnedMesh) o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
    const X = g.index ? g.index.array : null, d0 = Math.max(0, g.drawRange.start || 0), d1 = Math.min(X ? X.length : n, Number.isFinite(g.drawRange.count) ? d0 + g.drawRange.count : Infinity); for (let k = d0; k < d1; k++) { const i = X ? X[k] : k; P.push(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]); } });
  if (!P.length) return null; const S = new Map(), U = [], I = []; for (let i = 0; i < P.length; i += 3) { const c = Math.round(P[i] * 2000) + ',' + Math.round(P[i + 1] * 2000) + ',' + Math.round(P[i + 2] * 2000); let j = S.get(c); if (j == null) { j = U.length / 3; S.set(c, j); U.push(P[i], P[i + 1], P[i + 2]); } I.push(j); }   /* (les sommets doubles soudes : la pierre est lisse) */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(U, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); return g;
}
let statueDe = '';
function taillerStatue() {
  if (!S_ || !S_.perso || !skinsIci()) return; const L = Object.keys(STATUES).filter((n) => (S_.decos || {})['suc_' + n] > 0 || (S_.cases || []).some((c) => c.type === 'deco' && c.deco === 'suc_' + n)); if (!L.length) return;
  const G = persoRefaitLa(); if (!G || (typeof combat !== 'undefined' && combat) || lieu !== 'ferme') return; const c = [S_.perso.classe, S_.perso.sexe, G.userData.coiffeVoulue || '', G.userData.capeVoulue || '', L.join()].join('|'); if (c === statueDe) return; const g = figerPerso(G); if (!g) return; statueDe = c;
  const b = g.boundingBox, h = Math.max(0.1, b.max.y - b.min.y), k = 1.75 / h; g.translate(0, -b.min.y, 0); g.scale(k, k, k);
  L.forEach((n) => { const s = STATUES[n], E = new T.Group(), pierre = new T.MeshToonMaterial({ color: s[2], gradientMap: grad }), corps = new T.MeshToonMaterial({ color: s[1], gradientMap: grad }), or = new T.MeshToonMaterial({ color: '#e8b84a', gradientMap: grad }), P = (r0, r1, hh, y, m, seg) => { const q = new T.Mesh(new T.CylinderGeometry(r0, r1, hh, seg || 8), m); q.position.y = y + hh / 2; q.castShadow = q.receiveShadow = true; E.add(q); return q; };
    P(0.66, 0.72, 0.16, 0, pierre); P(0.54, 0.6, 0.34, 0.16, pierre); P(0.62, 0.58, 0.1, 0.5, pierre); E.children.forEach((q) => { q.rotation.y = Math.PI / 8; }); const pl = new T.Mesh(new T.BoxGeometry(0.46, 0.18, 0.05), or); pl.position.set(0, 0.34, 0.54); E.add(pl); const m = new T.Mesh(g, corps); m.position.y = 0.6; m.castShadow = true; E.add(m); MODELES['deco_suc_' + n] = E; });
  construireDecos();
}
/* les lots gagnes : une seule fois */
function grosLots() { if (!S_ || !S_.perso || !skinsIci()) return; const l = S_.lotsSuc = S_.lotsSuc || {}, don = (n) => { S_.decos = S_.decos || {}; S_.decos['suc_' + n] = (S_.decos['suc_' + n] || 0) + 1; toast(STATUES[n][0] + ' : elle est dans Aménager, à poser sur ta ferme.', 'or'); sauver(); };
  if (l.l2 === 1) { l.l2 = 2; don(901); } if (!l.or && Object.keys((S_.succ && S_.succ.g) || {}).length >= Object.keys(SUC_PAR).length) { l.or = 1; don(902); } taillerStatue(); teindreBallon(); }
setInterval(() => { try { grosLots(); } catch (e) { console.warn('gros lots', e); } }, 3000);

/* ---------- la montgolfiere a ses couleurs ---------- */
const BALLON_COUL = ['#d8343f', '#ef7f22', '#f6c63a', '#58a83c', '#2f9fa8', '#3478d8', '#7a48c8', '#e06aa8', '#33343c', '#f7f0df'];
let ballonTeint = '';
function teindreBallon() { const M = typeof montgolfiereMesh !== 'undefined' && montgolfiereMesh; if (!M) return; const v = (S_ && S_.lotsSuc && S_.lotsSuc.l6 && skinsIci() && S_.ballon) || null, c = v ? v.join() : ''; if (c === ballonTeint) return; ballonTeint = c;
  M.traverse((o) => { if (!o.isMesh || !/^ballon/.test(o.name) || Array.isArray(o.material)) return; let m = o.material; if (!m.userData.teinte0) { const n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData = Object.assign({}, m.userData, { teinte0: '#' + m.color.getHexString() }); o.material = m = n; }   /* (versToon ne garde pas le nom des matieres : la toile est la rouge, les bandes les claires) */
    const q = new T.Color(m.userData.teinte0); m.color.set(v ? v[q.g < 0.5 ? 0 : 1] : m.userData.teinte0); }); }
{ const om0 = ouvrirMontgolfiere; ouvrirMontgolfiere = function () { const r = om0.apply(this, arguments); if (!S_.montgolfiere || !skinsIci() || !(S_.lotsSuc && S_.lotsSuc.l6)) return r; const c = $('carte'), I = c && c.querySelector('.cv-iles'); if (!I) return r; const v = S_.ballon || ['#d8343f', '#f7f0df'], rang = (k, t) => '<div class="bl-rang"><b>' + t + '</b>' + BALLON_COUL.map((q) => '<button type="button" class="bl-pastille' + (v[k] === q ? ' on' : '') + '" style="background:' + q + '" data-ballon="' + k + '" data-ballon-c="' + q + '" aria-label="couleur ' + q + '"></button>').join('') + '</div>';
    I.insertAdjacentHTML('beforebegin', '<div class="bl-choix"><span>Les couleurs de ta montgolfière</span>' + rang(0, 'Toile') + rang(1, 'Bandes') + '</div>'); return r; }; }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ballon]'); if (!b || !skinsIci()) return; e.stopPropagation(); const v = (S_.ballon || ['#d8343f', '#f7f0df']).slice(); v[+b.dataset.ballon] = b.dataset.ballonC; S_.ballon = v; sauver(); teindreBallon(); try { son('clic'); } catch (er) { /* rien */ } const c = $('carte'), y = c.scrollTop; ouvrirMontgolfiere(); $('carte').scrollTop = y; });
