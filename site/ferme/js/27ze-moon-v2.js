'use strict';
/* MOON REFAIT, « LE BRISE-LUNE » (24/12/2026, « reflechis aussi a refaire le Moon, fais-moi 5 versions dont 2 badass, et il court a 4 pattes en mettant son arme sur le
   dos, et des qu'il tape et repasse sur 2 pattes il prend son arme », Mathieu). Modele et gestes faits a la main dans Blender (blender/moon-v2/, version 4), avec le rendu
   des rats elances (27zc). Charge seulement sur le compte de Mathieu (P12_LA) ; dans l'Arene dev, « Les nouvelles versions » permet de revenir a l'ancien.
   Rien ne change au combat : memes degats, memes zones, memes delais, meme vitesse, memes nombres d'impacts (22c-squelettes.js et capMarteauMoon les jouent toujours).
   Loin de toi il court a quatre pattes, sa masse dans le dos ; en approchant il se redresse et la prend en main (0,32 s, sans s'arreter) ; un sort lance de loin le
   redresse pendant son elan. Son coup direct tombe au meme instant qu'avant, son elan est joue AVANT, pendant la fin de sa recharge. */
if (P12_LA && window.ELANCES12) {
const { EL_MODELE, matiereEl, sillageEl } = window.ELANCES12, VERSION_ML = '20261224d', CLE_ML = 'moon-el';
const ML = { type: 'moonV2', moon: true, modele: CLE_ML, n: 'moon', h: 4.6, h0: 2.22, teinte: '#ffc98a', lames: [['armeM', [-0.82, 0.86, 0.4], [-0.82, 1.62, 0.4]]],
  impacts: { coup_1: 0.97, coup_2: 0.92, coup_3: 1.1, coup_4: 3.07, coup_5: 1.02, coup_6: 1.03, tourbillon_1: 1.12, bond_1: 1.75, bond_2: 1.75, rugir_1: 1, rugir_2: 1 },
  sillage: { coup_1: [0.78, 1.0], coup_2: [0.7, 1.02], coup_3: [0.9, 1.25], coup_4: [2.86, 3.2], coup_5: [0.82, 1.05], coup_6: [0.84, 1.18], bond_1: [1.5, 1.78], bond_2: [1.5, 1.78] } };
/* ou et quand sa masse arrive (os armeM, unites du jeu : blender/moon-v2/export.py) ; au sol ou dans l'air comme l'ancien Moon, coup pour coup */
const S_ = (t, x, z) => ({ t, sol: true, x, z, d: Math.hypot(x, z) }), A_ = (t, x, z) => ({ t, sol: false, x, z, d: Math.hypot(x, z) });
const IMPACTS_ML = { coup_1: [S_(0.97, 0.04, 3.4)], coup_2: [S_(0.92, -0.38, 3.37)], coup_3: [A_(1.1, -0.38, 4.11)], coup_4: [A_(3.07, -0.23, 3.28)], coup_5: [S_(1.02, 0.04, 3.4), S_(2.73, 1.89, 2.83), S_(3.07, 1.75, 2.91)], coup_6: [A_(1.03, -0.06, 4.07)],
  tourbillon_1: [A_(1.12, -0.82, 3.47)], bond_1: [S_(1.75, 0, 3.48)], bond_2: [S_(1.75, -0.05, 3.47)] };
/* quand sa masse est dans le dos, geste par geste (secondes du geste) ; partout ailleurs elle est en main */
const DOS_ML = { course_1: [0, 99], repos_3: [0, 99], touche_2: [0, 99], rugir_1: [0, 99], degaine_1: [0, 0.345], range_1: [0.375, 99], bond_1: [0, 0.77] };
const QUATRE = new Set(['course_1', 'repos_3', 'touche_2', 'rugir_1', 'range_1']), DIRECTS = ['coup_1', 'coup_2', 'coup_3', 'coup_6'], T_PASSE = 0.32, T_ELAN = 0.36, T_DIRECT = 0.187; /* (T_DIRECT : le temps entre la fin de sa recharge et le coup, celui de l'ancien Moon) */
const moonV2 = (mo) => !!(mo && mo.d && mo.d.modele === CLE_ML);
EL_MODELE[CLE_ML] = ML; SQUELETTES_A_CHARGER.push([CLE_ML, 'assets/modeles/jeu/moon-elance.glb?f=' + VERSION_ML, ML.h]); VITESSE_FAMILLE[CLE_ML] = 1.25; ALLURE_MAX_PAR[CLE_ML] = 2.4;
ALLURES[CLE_ML] = { marche: 2.4, course: 2.97 }; /* (la vitesse de ses pieds a l'allure ou le jeu les joue, 2,25 fois : ils ne glissent pas) */

/* ---------------- LA MASSE ----------------
   Dans le fichier, elle est deux fois (os armeM : dans la main ; os armeB : dans le dos). Elle devient deux pieces rigides accrochees a ces os : « marteau » (celle que son
   Marteau de Moon lance et ramasse) et « marteau-dos » ; le jeu montre l'une ou l'autre */
const LAVE = { '#ff6a1e': '#ff3a10', '#ffc24a': '#fff2b0' };
function paletteMoon(map, change) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), P = D.data, L = Object.entries(change).map(([a, b]) => [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)]);
  for (let i = 0; i < P.length; i += 4) for (const [a, b] of L) if (Math.abs(P[i] - (a >> 16)) + Math.abs(P[i + 1] - (a >> 8 & 255)) + Math.abs(P[i + 2] - (a & 255)) < 5) { P[i] = b >> 16; P[i + 1] = b >> 8 & 255; P[i + 2] = b & 255; break; }
  x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = map.flipY; t.encoding = map.encoding; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return t; }
function encreMoon(e) { const m = new T.MeshBasicMaterial({ color: '#1f1a1c', side: T.BackSide }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + e.toFixed(5) + ';'); }; m.customProgramCacheKey = () => 'encre-moon-' + e.toFixed(5); return m; }
function detacherMasse(M) {
  let o = null; M.traverse((q) => { if (q.isSkinnedMesh && q.name !== 'contour') o = q; }); if (!o) return; const G = o.geometry, B = o.skeleton.bones, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, I = Array.from(G.index.array), k = ML.h / ML.h0;
  const fort = (i) => { let m = 0, q = 0; for (let c = 0; c < 4; c++) { const w = SW.array[i * SW.itemSize + c]; if (w > m) { m = w; q = SI.array[i * SI.itemSize + c]; } } return q; };
  const map = o.material.map, C = M.userData.cartesMoon = { base: map, rage: paletteMoon(map, LAVE) }, peau = (t) => matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map: t, gradientMap: grad, side: T.DoubleSide }));
  C.masse = peau(C.base); C.masseRage = peau(C.rage); const encre = encreMoon(0.013 / k), H = { armeM: [-0.82, 0.36, 0.4] }, pris = new Set();
  [['armeM', 'marteau'], ['armeB', 'marteau-dos']].forEach(([os, nom]) => { const ib = B.findIndex((b) => b.name === os); if (ib < 0) return; const R = o.skeleton.boneInverses[ib].clone().multiply(o.bindMatrix), N3 = new T.Matrix3().getNormalMatrix(R), T3 = [];
    for (let i = 0; i < I.length; i += 3) if (fort(I[i]) === ib && fort(I[i + 1]) === ib && fort(I[i + 2]) === ib) { T3.push(i); pris.add(i); }
    const w = new T.Vector3(), bas = new T.Vector3(), haut = new T.Vector3(), bte = new T.Box3(); const tete = (i) => !H[os] || [0, 1, 2].every((j) => G.attributes.position.getY(I[i + j]) - H[os][1] > 0.42);
    if (H[os]) bas.set(H[os][0], H[os][1] + 0.9, H[os][2]).applyMatrix4(R); else { T3.forEach((i) => { for (let j = 0; j < 3; j++) bte.expandByPoint(w.fromBufferAttribute(G.attributes.position, I[i + j]).applyMatrix4(R)); }); bte.getCenter(bas); }
    const g = new T.Group(); g.name = nom; g.position.copy(bas); /* (son pivot : le coeur de la lune ; lancee, elle tournoie autour et tombe au centre du cercle) */
    (H[os] ? [['caisse-lune', tete], ['manche-lune', (i) => !tete(i)]] : [['masse-dos', () => true]]).forEach(([n, choix]) => { const P = [], N = [], U = []; T3.filter(choix).forEach((i) => { for (let j = 0; j < 3; j++) { const q = I[i + j]; w.fromBufferAttribute(G.attributes.position, q).applyMatrix4(R).sub(bas); P.push(w.x, w.y, w.z); w.fromBufferAttribute(G.attributes.normal, q).applyMatrix3(N3).normalize(); N.push(w.x, w.y, w.z); U.push(G.attributes.uv.getX(q), G.attributes.uv.getY(q)); } });
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(ge, C.masse), t = new T.Mesh(ge, encre); m.name = n; t.name = 'trait-lune'; m.castShadow = true; t.raycast = m.raycast = () => {}; g.add(m, t); try { partager(ge); } catch (e) { /* rien */ } });
    B[ib].add(g); });
  try { partager(C.masse, C.masseRage, encre, C.base, C.rage); } catch (e) { /* rien */ }
  G.setIndex(I.filter((x, j) => !pris.has(j - j % 3))); }
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (nom !== CLE_ML || !M || M.userData.cartesMoon) return; M.updateMatrixWorld(true); detacherMasse(M);
    Object.assign(M.userData, { impacts: IMPACTS_ML, vols: { bond_1: [0.62, 1.52], bond_2: [0.97, 1.62] }, bras: { tourbillon_1: { t: 1.12, d: 2.81, x: -0.82, z: 3.47, y: 1.7 } }, portee: 2.91 }); }; } /* (bras.d et portee : ceux de l'ancien Moon, le cercle du moulinet garde sa taille) */
{ const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (nom !== CLE_ML) return g; const an = g.userData.anim, mart = g.getObjectByName('marteau'), dos = g.getObjectByName('marteau-dos'); if (!an || !mart || !dos) return g;
    const E = g.userData.masse = { dos: false, la: true }; [[mart, () => E.la && !E.dos], [dos, () => E.dos]].forEach(([o, v]) => Object.defineProperty(o, 'visible', { get: v, set: (x) => { if (o === mart) E.la = !!x; }, configurable: true })); /* (E.la : faux pendant que son marteau vole ou reste plante, capMarteauMoon) */
    an.F0 = Object.assign({}, an.F); posture(an, false); jouerAnim(an, 'repos_1', 0); return g; }; }

/* ---------------- DEBOUT OU A QUATRE PATTES ---------------- */
function posture(an, quatre) { const F = an.F; F.repos = [quatre ? 'repos_3' : 'repos_1']; F.touche = [quatre ? 'touche_2' : 'touche_1']; F.bond = [quatre ? 'bond_1' : 'bond_2']; F.rugir = [quatre ? 'rugir_1' : 'rugir_2']; if (quatre) { F.course = ['course_1']; delete F.marche; } else { F.marche = ['marche_1']; delete F.course; } an.quatre = quatre; }
function choisirPosture(mo, an, v, dt) { mo.postT = (mo.postT || 0) + dt; if (mo.quatre == null) { mo.quatre = true; posture(an, true); }
  if (mo.etat !== 'actif' || mo.faible || mo.bloqueT > 0 || (mo.geste && !mo.geste.passe) || mo.elanM || !mo.rugiArrivee || mo.postT < 0.45) return; const pp = paysanMesh.position, d = Math.hypot(pp.x - mo.x, pp.z - mo.z), P = mo.d.portee * (mo.allonge || 1);
  const veut = mo.quatre ? d > P + 1.6 : v > 0.05 && d > P + 2.7; if (veut === mo.quatre) return; mo.quatre = veut; mo.postT = 0; posture(an, veut);
  const a = jouerAnim(an, veut ? 'range_1' : 'degaine_1', 0.07); if (a) { a.timeScale = a.getClip().duration / T_PASSE; mo.geste = { t: 0, d: T_PASSE, passe: true }; } }
function montrerMasse(mo, an, dt) { const E = mo.m.userData.masse, a = an.A[an.cour]; if (!E || !a) return; if (an.vuM !== an.cour) { an.vuM = an.cour; an.tM = 0; } else an.tM += dt; const F = DOS_ML[an.cour], dos = !!F && a.time >= F[0] && a.time <= F[1]; if (E.dos && !dos && !F && an.tM < 0.09) return; E.dos = dos; } /* (un coup parti de ses quatre pattes : sa masse passe dans sa main pendant le fondu) */

/* ---------------- SON COUP DIRECT ----------------
   Une attaque sur deux, sans cercle. Quatre coups differents, jamais deux fois le meme d'affilee ; l'elan part avant la fin de sa recharge */
function frapperEn(mo, nom, dans) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; const an = mo.m && mo.m.userData.anim; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && an && an.cour === nom && an.frappe) { const p = an.frappe().p, y = solA(p.x, p.z); if (p.y - y < 2.2) { poussiere(p.x, y, p.z, 9, 1.1, '#d8c6a0'); secousse(0.09, 0.18); } } return true; }); }
function elanMoon(mo, an, dt) { const vite = mo.cdM != null && mo.cdM > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdM - mo.cd) / dt)) : 1; mo.cdM = mo.cd;
  if (mo.elanM) { mo.elanM.t -= dt; if (!mo.arrete || mo.bloqueT > 0 || mo.elanM.t < -0.3) { if (mo.geste === mo.elanM.g) mo.geste = null; mo.elanM = null; } return; }
  if ((mo.geste && !mo.geste.passe) || mo.etat !== 'actif' || mo.faible || !mo.arrete || mo.bloqueT > 0 || !(mo.cd > 0) || !combat || combat.fin || (mo.chasse && mo.direct)) return; /* (mo.direct : la prochaine sera son marteau, avec son cercle) */
  const reste = mo.cd / vite; if (reste > T_ELAN || reste < 0.04) return; const nom = tirerDirect(an), a = jouerAnim(an, nom, 0.12); if (!a) return; const T = reste + T_DIRECT; a.timeScale = ML.impacts[nom] / T; mo.geste = { t: 0, d: T + 0.7, coup: true, ti: T }; mo.elanM = { t: reste, g: mo.geste, nom }; sillageEl(mo, nom); }
function tirerDirect(an) { const L = DIRECTS.filter((n) => n !== an.dernier.direct); return (an.dernier.direct = L[Math.floor(Math.random() * L.length)]); }
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!moonV2(mo)) return at(mo, fam, frapper); const an = mo.m && mo.m.userData.anim, c0 = combat; if (!an) { frapper(); return; } const E = mo.elanM; mo.elanM = null; let nom = E && E.nom;
    if (!E) { nom = tirerDirect(an); const a = jouerAnim(an, nom, 0.08), k = 2.4; if (a) { a.time = Math.max(0, ML.impacts[nom] - T_DIRECT * k); a.timeScale = k; } mo.geste = { t: 0, d: T_DIRECT + 0.6, coup: true, ti: T_DIRECT }; sillageEl(mo, nom); }
    mo.bloqueT = Math.max(mo.bloqueT || 0, T_DIRECT + 0.08); frapperEn(mo, nom, T_DIRECT); let t = 0; effets.push((dt) => { t += dt; if (t < T_DIRECT) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif') frapper(); return true; }); }; }
/* son triple coup : le premier sur toi, puis il pivote vers sa gauche et martele a cote (les cercles tombent la ou tombaient ceux de l'ancien Moon : rester sur place n'en prend que deux) */
const PIVOT_ML = 32.35 * Math.PI / 180;
function pivoter(mo) { const c0 = combat; let f0 = 0; effets.push(() => { const an = mo.m && mo.m.userData.anim, a = an && an.A.coup_5; if (combat !== c0 || !c0 || c0.fin || mo.etat !== 'actif' || mo.faible || !a || an.cour !== 'coup_5') return true;
  const k = Math.min(1, Math.max(0, (a.time - 1.5) / 0.8)), f = k * k * (3 - 2 * k); mo.ry += (f - f0) * PIVOT_ML; f0 = f; return k >= 1; }); }
{ const cm = coupMarteau; coupMarteau = function (mo) { const r = cm(mo); if (moonV2(mo)) { mo.elanM = null; const n = mo.m.userData.anim.cour; if (/^coup/.test(n)) sillageEl(mo, n); if (n === 'coup_5') pivoter(mo); } return r; };
  const bm = bondMarteau; bondMarteau = function (mo, x, z, o) { const r = bm(mo, x, z, o); if (moonV2(mo)) { mo.elanM = null; sillageEl(mo, mo.m.userData.anim.cour); } return r; };
  const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (moonV2(mo)) { const an = mo.m && mo.m.userData.anim; if (!an || !an.F[fam]) return; if (mo.geste && (mo.geste.passe || mo.geste.coup)) { mo.geste = null; mo.elanM = null; } } return gs(mo, fam, dans); }; }

/* ---------------- CHAQUE IMAGE ---------------- */
function rageMoon(mo, an, dt) { const C = mo.m.userData.cartesMoon; if (!mo.rageM2) { mo.rageM2 = true; if (C) { an.peau.forEach((m) => { m.map = C.rage; }); mo.m.traverse((o) => { if (o.isMesh && o.material === C.masse) o.material = C.masseRage; }); } }
  if ((mo.braiseM = (mo.braiseM || 0) + dt) < 0.12) return; mo.braiseM = 0; const E = mo.m.userData.masse, g = E && E.la && mo.m.getObjectByName(E.dos ? 'marteau-dos' : 'marteau'); if (!g) return; const p = g.getWorldPosition(new T.Vector3()); emettre(FX_LUM, 2, { x: p.x, y: p.y, z: p.z, r: 0.7, v: [0, 1.3, 0], dv: 0.5, vie: [0.3, 0.7], taille: [0.2, 0.04], c: ['#fff2b0', '#ff9a3a', '#ff3a10'], a: 0.85 }); }
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const an = moonV2(mo) && mo.m && mo.m.userData.anim; if (!an) return mj(mo, v, dt); choisirPosture(mo, an, v, dt); elanMoon(mo, an, dt);
    const tb = an.cour === 'tourbillon_1' && an.A.tourbillon_1; if (tb && tb.timeScale === 0) tb.timeScale = 1.4 * VITESSE_MOULINET * (mo.d.vivacite || 1) / TOURS_MOULINET; /* (pendant ses trois tours, ses pieds piochent) */
    const E = mo.m.userData.masse, c1 = an.cour === 'coup_1' && an.A.coup_1; if (E && !E.la && !mo.faible && c1 && mo.geste && !mo.geste.lache) { mo.geste.lache = true; mo.geste.d = mo.geste.t + 1.4; c1.timeScale = 0.45; } /* (sa masse vole : il reste penche, les mains ouvertes sur son lancer, jusqu'a son saut) */
    const r = mj(mo, v, dt); if (!QUATRE.has(an.cour) && an.cour !== 'degaine_1' && mo.quatre) { mo.quatre = false; mo.postT = 0; posture(an, false); } montrerMasse(mo, an, dt); if (mo.enrage && mo.etat === 'actif') rageMoon(mo, an, dt); return r; };
  const ms = mortSquelette; mortSquelette = function (mo, dt) { const r = ms(mo, dt), an = moonV2(mo) && mo.m && mo.m.userData.anim; if (an) montrerMasse(mo, an, dt); return r; }; }

/* ---------------- LE CHOIX DE VERSION (Arene dev) ---------------- */
let VERSION_MOON = 'ancienne'; /* (24/12, Mathieu : « tu as fait des gorilles, le moon est un singe de base » : l'ancien Moon revient partout en attendant le choix du singe, blender/moon-v3) */
async function choisirVersionMoon(v) { VERSION_MOON = v === 'elancee' ? 'elancee' : 'ancienne'; MONSTRES.moon.modele = VERSION_MOON === 'elancee' ? CLE_ML : 'moon'; await chargerSquelettes([MONSTRES.moon.modele]); toast(VERSION_MOON === 'elancee' ? 'Moon : le Brise-lune.' : 'Moon : l\'ancien.', 'or'); }
{ const li = lancerIleBoss; lancerIleBoss = function () { let manque = false; try { manque = bossDuJour(semaineIleBoss()) === 'moon' && !MODELES[MONSTRES.moon.modele]; } catch (e) { manque = false; } if (!manque) return li(); if (lancerIleBoss.charge) return; lancerIleBoss.charge = true; const N = [MONSTRES.moon.modele]; chargerSquelettes(N).then(() => prechaufferSquelettes(N)).catch(() => {}).finally(() => { lancerIleBoss.charge = false; li(); }); }; }
window.MOON_V2 = { ML, moonV2, choisirVersionMoon, version: () => VERSION_MOON, choix: false }; /* (choix : montre les boutons de version dans l'Arene dev) */
}
