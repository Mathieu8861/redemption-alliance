'use strict';
/* LES DECOS D'INTERIEUR EN POSE LIBRE (22/12/2026, Mathieu par Discord : « on rajoute des deco d'interieur pour la grange / le chateau ? on retire quelques trucs et on rajoute
   des decors qu'on peut acheter / debloquer avec des succes », « Pose libre »). Sur son seul compte (dedansIci).
   - les modeles : blender/decos-succes*.py, un fichier par deco (assets/modeles/jeu/decos) ; celles de la ferme passent par DECOS, 11-ferme-3d.js ;
   - chacun a d'office le mobilier de base de son niveau de grange (INT_BASE), deja pose (INT_DEFAUT) la ou il etait dans les modeles d'avant ; le reste se gagne (succes,
     S_.decosSuc) ou s'achete chez Pepito (INT_BOUTIQUE : kamas ou pepites d'or) ;
   - S_.interieur = { grange3: [[id, x, z, r]...] } : une disposition par salle (r : huitiemes de tour) ; le stock = ce qu'on a moins ce qui est pose dans CETTE salle ;
   - au sol : l'encombrement (INT_TAILLES) ne mord ni les meubles, ni les autres, ni le passage (porte, coffre, boutique, reserves : le chemin est verifie) ; un tapis se pose sous tout ;
     au mur : le mur du fond ou de gauche, le plus proche du doigt ; un lustre au plafond, au-dessus de n'importe quoi. */
const INT_MUR = new Set([1, 9, 10, 11, 12, 13, 16, 26, 29, 41, 43, 48, 51, 58, 64, 65, 66, 71, 75, 81, 87, 105].map((n) => 'd' + n).concat(['banniere_orange', 'banniere_bleue', 'banniere_verte', 'lanterne_mur']));
const INT_PLAFOND = new Set(['d38', 'lustre']), INT_TAPIS = new Set(['d3', 'd36', 'tapis_orange', 'tapis_rouge', 'tapis_bleu', 'tapis_rond']);
const intGenre = (id) => (INT_MUR.has(id) ? 'mur' : INT_PLAFOND.has(id) ? 'plafond' : INT_TAPIS.has(id) ? 'tapis' : 'sol');
/* la boutique : [nom, kamas, pepites d'or] */
const VERSION_DECOS = '20261229a'; /* (29/12/2026 : 130 decos sans leurs triangles qui ne se voient pas, un quart de moins, la meme image ; outils/alleger-maillages.py, ecart 0,003) */ /* les modeles et les icones des decos : a changer quand on en refait une, sinon le navigateur garde l'ancienne */
const INT_BOUTIQUE = { tapis_orange: ['Tapis orange', 15000], tapis_bleu: ['Tapis bleu', 15000], tapis_rouge: ['Grand tapis rouge', 25000], tapis_rond: ['Tapis rond', 12000], table: ['Table', 10000], chaise: ['Chaise orange', 4000], chaise_bleue: ['Chaise bleue', 4000], fauteuil: ['Fauteuil rouge', 20000],
  banniere_orange: ['Bannière orange', 12000], banniere_bleue: ['Bannière bleue', 12000], banniere_verte: ['Bannière verte', 12000], lanterne_mur: ['Lanterne murale', 15000], plante: ['Plante verte', 5000], tonneau_deco: ['Tonneau', 4000], foin_deco: ['Botte de foin', 2000], table_carte: ['Table de la carte', 30000], table_banquet: ['Table de banquet', 40000], colonne: ['Colonne', 35000],
  candelabre: ['Candélabre', 0, 20], vasque: ['Vasque de feu', 0, 30], lustre: ['Lustre', 0, 40], armure: ['Armure', 0, 60], tresor: ['Table au trésor', 0, 100] };
const intNom = (id) => (id === 'aquarium' ? 'Grand aquarium' : INT_BOUTIQUE[id] ? INT_BOUTIQUE[id][0] : SUC_PAR[+id.slice(1)] ? (+id.slice(1) >= 9 && +id.slice(1) <= 19 ? SUC_PAR[+id.slice(1)].nom + ' : ' + SUC_PAR[+id.slice(1)].deco.toLowerCase() : SUC_PAR[+id.slice(1)].deco) : id);
const intIcone = (id) => 'assets/icones/' + (/^d\d+$/.test(id) ? 'suc-' + id.slice(1) : 'int-' + id) + '.webp?v=' + VERSION_DECOS;
/* ce que chacun a d'office, selon le niveau de sa grange (1 a 6) */
const INT_BASE = [{ plante: 1 }, { table: 1, chaise: 2, tapis_rond: 1 }, { tapis_orange: 1, banniere_orange: 1 }, { table_carte: 1, chaise: 1, banniere_orange: 2 }, { table_banquet: 1, chaise_bleue: 6, fauteuil: 1 }, { banniere_bleue: 4, vasque: 2, fauteuil: 1, armure: 2, lustre: 1, aquarium: 1 }];
const intBase = () => { const B = {}, n = Math.min(6, niv('qg') + 1); for (let i = 0; i < n; i++) Object.entries(INT_BASE[i]).forEach(([k, v]) => { B[k] = (B[k] || 0) + v; }); return B; };
const INT_DEFAUT = {
  grange1: [],
  grange2: [['tapis_rond', 0.1, 0.75, 0], ['table', 1.8, 1.45, 0], ['chaise', 1.8, 0.75, 0], ['chaise', 1.8, 2.15, 4], ['plante', 3.2, 2.4, 0]],
  grange3: [['tapis_orange', 0.05, 0.75, 0], ['banniere_orange', 0, -9, 0], ['table', 2.75, 1.6, 0], ['chaise', 2.75, 0.9, 0], ['chaise', 2.75, 2.35, 4], ['plante', 3.85, 2.85, 0]],
  grange4: [['tapis_orange', 0, 0.9, 0], ['banniere_orange', 0, -9, 0], ['banniere_orange', -9, -2.35, 0], ['banniere_orange', -9, 1.75, 0], ['table_carte', 3.05, 1.75, 0], ['chaise', 3.05, 0.5, 0], ['chaise', 3.0, 3.05, 4], ['chaise', 4.4, 1.75, 6], ['plante', 4.65, 3.45, 0]],
  grange5: [['tapis_orange', 0, 0.9, 0], ['banniere_orange', 0, -9, 0], ['banniere_orange', -9, -2.6, 0], ['banniere_orange', -9, 1.75, 0], ['table_banquet', 3.95, 1.7, 0], ['chaise_bleue', 3.0, 0.75, 0], ['chaise_bleue', 3.95, 0.75, 0], ['chaise_bleue', 4.9, 0.75, 0], ['chaise_bleue', 3.0, 2.65, 4], ['chaise_bleue', 3.95, 2.65, 4], ['chaise_bleue', 4.9, 2.65, 4], ['fauteuil', -4.1, 1.85, 6], ['plante', 5.7, 4.3, 0]],
  chateau: [['banniere_bleue', -4.45, -9, 0], ['banniere_bleue', 4.45, -9, 0], ['banniere_bleue', -9, -2.6, 0], ['banniere_bleue', -9, 2.6, 0], ['vasque', -2.1, 4.9, 0], ['vasque', 2.1, 4.9, 0], ['armure', -4.1, -4.45, 0], ['armure', 4.1, -4.45, 0], ['lustre', 0, 0.9, 0], ['aquarium', 6.0, 2.4, 0], ['table_banquet', 5.6, 5.25, 0], ['chaise_bleue', 4.65, 4.3, 0], ['chaise_bleue', 5.6, 4.3, 0], ['chaise_bleue', 6.55, 4.3, 0], ['chaise_bleue', 4.65, 6.2, 4], ['chaise_bleue', 5.6, 6.2, 4], ['chaise_bleue', 6.55, 6.2, 4],
    ['table_carte', -5.3, 4.1, 0], ['chaise', -5.3, 5.4, 4], ['chaise', -6.65, 4.1, 2], ['fauteuil', -5.6, -1.4, 7], ['fauteuil', -6.0, 2.0, 5], ['plante', 8.4, 6.4, 0]] };
/* la chaine d'un lustre, jusqu'au plafond, hors de l'image (24/12/2026 : sans elle, il avait l'air pose par terre) : des maillons croises, un seul dessin */
const MAILLON_LUSTRE = { g: null, m: null };
function chaineLustre(m, H) {
  if (m.userData.chaine) return; m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), haut = b.max.y - m.position.y, L = H + 9 - b.max.y; /* (au-dela des murs : elle sort de l'image) */
  if (!MAILLON_LUSTRE.g) { MAILLON_LUSTRE.g = new T.TorusGeometry(0.058, 0.016, 4, 8); MAILLON_LUSTRE.g.scale(0.72, 1.25, 1); MAILLON_LUSTRE.m = new T.MeshLambertMaterial({ color: '#3a3f4d' }); }
  const n = Math.ceil(L / 0.115), I = new T.InstancedMesh(MAILLON_LUSTRE.g, MAILLON_LUSTRE.m, n), M = new T.Matrix4(); for (let k = 0; k < n; k++) { M.makeRotationY(k % 2 ? Math.PI / 2 : 0); M.setPosition(0, haut + k * 0.115 - 0.06, 0); I.setMatrixAt(k, M); }
  I.raycast = () => {}; I.frustumCulled = false; I.name = 'chaine'; m.userData.chaine = I; m.add(I);
}
/* les lueurs et les flammes : [hauteur, taille, couleur] (sans couleur : la lumiere chaude d'une bougie) */
const INT_LUEUR = { candelabre: [1.85, 1.3], lanterne_mur: [1.7, 1.1], lustre: [2.7, 2.6], d38: [2.6, 2.6], d45: [1.0, 0.9], d91: [1.05, 1.2], d92: [1.0, 1.3, '#8fb0ff'], d88: [1.1, 1.2, '#ffd0e0'], d37: [1.2, 1.3, '#b070ff'], d34: [1.3, 1.2], d55: [1.2, 1.4], d70: [0.7, 1.0, '#7dff6a'], d74: [1.6, 1.2], vasque: [1.5, 1.9], d5: [0.25, 1.0], d60: [0.5, 0.9], d100: [1.2, 1.4] }, INT_FEU = { vasque: [1.14, 0.85] };

/* ---------- ce qu'on a, ce qui est pose ---------- */
const salleInt = () => Object.keys(SALLES_DEDANS).find((k) => SALLES_DEDANS[k] === dedansC) || salleVoulue();
const posees = () => { S_.interieur = S_.interieur || {}; const s = salleInt(), neuve = !S_.interieur[s]; if (neuve) S_.interieur[s] = (INT_DEFAUT[s] || []).map((a) => a.slice()); if (s === 'chateau' && !S_.interieur.grand) elargirInt(neuve); else if (neuve) S_.interieur[s].forEach(calerInt); return S_.interieur[s]; };
/* LE CHATEAU AGRANDI (24/12/2026) : l'ancienne salle (18 x 14, les mesures d'INT_DEFAUT) s'est ouverte en bandes. Ce qui etait pres d'un mur le suit (4 cases sur les cotes, 3 au fond et
   devant), le milieu ne bouge pas : la table garde ses chaises, les fauteuils leur cheminee. Si l'une tombait quand meme dans un meuble neuf, elle va a la place libre la plus proche */
function elargirInt(neuve) {
  S_.interieur.grand = 1; const L = S_.interieur.chateau, C = dedansC; L.forEach((a) => { const mur = intGenre(a[0]) === 'mur'; if (!(mur && a[3] === 2) && Math.abs(a[1]) > 4.5) a[1] = +(a[1] + 4 * Math.sign(a[1])).toFixed(2); if (Math.abs(a[2]) > 4) a[2] = +(a[2] + 3 * Math.sign(a[2])).toFixed(2); if (mur) { if (a[3] === 2) a[1] = -C.X; else if (a[2] < -9) a[2] = -C.Z; else a[1] = -C.X; calerInt(a); } });
  if (neuve) return; const Z0 = []; for (let x = -C.X + 0.6; x < C.X; x += 0.5) for (let z = -C.Z + 0.6; z < C.Z; z += 0.5) Z0.push([x, z]);
  for (let i = 0; i < L.length; i++) { const a = L[i], non = refusInt(a, i); if (!/meuble|bord|passage|mur/.test(non)) continue; const P = Z0.slice().sort((p, q) => Math.hypot(p[0] - a[1], p[1] - a[2]) - Math.hypot(q[0] - a[1], q[1] - a[2])).slice(0, 400);
    for (const [x, z] of P) { const b = calerInt([a[0], +x.toFixed(2), +z.toFixed(2), a[3]]); if (!refusInt(b, i)) { L[i] = b; break; } } }
}
const possedees = () => { const B = intBase(); Object.entries(S_.decosSuc || {}).forEach(([k, v]) => { if (!dehorsSuc(k)) B[k] = (B[k] || 0) + v; }); Object.entries(S_.decosInt || {}).forEach(([k, v]) => { B[k] = (B[k] || 0) + v; }); return B; };
const dehorsSuc = (id) => /^d\d+$/.test(id) && !!(SUC_PAR[+id.slice(1)] || {}).dehors;
const stockInt = () => { const B = possedees(); posees().forEach(([id]) => { B[id] = (B[id] || 0) - 1; }); Object.keys(B).forEach((k) => { if (B[k] <= 0) delete B[k]; }); return B; };
/* une deco murale colle a son mur : le fond (r 0) ou la gauche (r 2), celui dont on est le plus pres */
function calerInt(a) { const C = dedansC; if (intGenre(a[0]) !== 'mur') return a; const l = (INT_TAILLES[a[0]] || [1])[0] / 2, nord = a[2] + C.Z <= a[1] + C.X;
  if (nord) { a[1] = borne(a[1], -C.X + l + 0.05, C.X - l - 0.05); a[2] = -C.Z; a[3] = 0; } else { a[1] = -C.X; a[2] = borne(a[2], -C.Z + l + 0.05, C.Z - l - 0.05); a[3] = 2; } return a; }
function boiteInt([id, x, z, r]) { const [w, , d] = INT_TAILLES[id] || [0.6, 1, 0.6], q = r * Math.PI / 4, c = Math.abs(Math.cos(q)), s = Math.abs(Math.sin(q)), k = r % 2 ? 0.82 : 1, a = (w * c + d * s) / 2 * k, b = (w * s + d * c) / 2 * k; return [x - a, x + a, z - b, z + b]; }
const croise = (A, B, m) => A[0] < B[1] - m && A[1] > B[0] + m && A[2] < B[3] - m && A[3] > B[2] + m;
let INT_BOITES = []; /* (les boites des decos posees au sol, pour la marche ; libreDedans les lit) */
const intGene = (x, z, m) => INT_BOITES.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
/* pourquoi on ne peut pas la poser la ('' : on peut) ; sauf : son rang, si elle est deja posee */
function refusInt(a, sauf) {
  const C = dedansC, G = intGenre(a[0]), B = boiteInt(a), L = posees().filter((x, i) => i !== sauf);
  if (G === 'mur') { const l = (INT_TAILLES[a[0]] || [1])[0] / 2, axe = a[3] === 0 ? 1 : 2, c = a[axe], b = C.boites;
    if (L.some((x) => intGenre(x[0]) === 'mur' && x[3] === a[3] && Math.abs(x[axe] - c) < l + (INT_TAILLES[x[0]] || [1])[0] / 2 - 0.05)) return 'Il y a déjà quelque chose à cet endroit du mur.';
    const M = a[3] === 0 ? (C.murs ? C.murs.nord : [[b[1][0], b[1][1]], [b[2][0], b[2][1]]]) : C.murs ? C.murs.ouest : C.places.cheminee ? [[C.places.cheminee[1] - 1.15, C.places.cheminee[1] + 1.15]] : []; return M.some(([p, q]) => c + l > p + 0.12 && c - l < q - 0.12) ? 'Un meuble prend déjà cette place.' : ''; }
  if (B[0] < -C.X + 0.02 || B[1] > C.X - 0.02 || B[2] < -C.Z + 0.02 || B[3] > C.Z - 0.02) return 'Trop près du bord.'; if (G === 'plafond') return L.some((x) => intGenre(x[0]) === 'plafond' && croise(B, boiteInt(x), 0)) ? 'Deux lustres ne tiennent pas là.' : '';
  if (G === 'tapis') return C.boites.some((b) => croise(B, b, 0.12)) ? 'Un meuble gêne.' : L.some((x) => intGenre(x[0]) === 'tapis' && croise(B, boiteInt(x), 0.1)) ? 'Il y a déjà un tapis.' : '';
  if (C.boites.some((b) => croise(B, b, 0.03)) || C.ronds.some(([x, z, r]) => croise(B, [x - r, x + r, z - r, z + r], 0.05))) return 'Un meuble gêne.'; if (L.some((x) => intGenre(x[0]) === 'sol' && croise(B, boiteInt(x), 0.03))) return 'Une autre déco gêne.';
  const garde = INT_BOITES, L2 = L.concat([a]); INT_BOITES = L2.filter((x) => intGenre(x[0]) === 'sol').map(boiteInt); C.grille = null; let ok = true;
  try { const g = grilleDe(grilleDedans(C), libreDedans, null), P0 = [0, C.depart]; ok = Object.values(C.places).every((q) => { if (!libreDedans(q[0], q[1], 0.2)) return false; const c = cheminSur(g, libreDedans, null, P0[0], P0[1], q[0], q[1]); return !!c && c.length > 0; }); } catch (e) { ok = true; }
  INT_BOITES = garde; C.grille = null; return ok ? '' : 'Ça bloquerait le passage.';
}

/* ---------- les modeles, la scene ---------- */
/* LES DECOS REFAITES (22/12/2026, Mathieu : « juste les decos des succes tu t'es pas foule quand meme ») : un fichier par deco (blender/decos-v2, assets/modeles/jeu/decos/<id>.glb),
   une texture peinte, chargee seulement quand la deco est posee, rendue en sortant de la grange ; rendu B et contour, comme les monstres peints. « lumiere » brille, « verre » est transparent. */
const chargesD2 = {}, PRETS_INT = {};
function habillerDeco2(G) { let trait = null; G.traverse((m) => { if (m.isMesh && /^trait_/.test(m.name || '')) trait = m; }); if (trait) trait.parent.remove(trait); habillerDeco2Pleine(G); if (!trait) return G;
  /* la copie legere (blender/alleger-interieurs.py) porte le contour et l'ombre : le vrai modele n'est dessine qu'une fois (22/12/2026) */
  let g = null; G.traverse((m) => { if (m.isMesh && m.material.map) g = m; }); if (!g) return G; g.children.filter((k) => k.isMesh && k.material.side === T.BackSide).forEach((k) => g.remove(k));
  const k = new T.Mesh(geoContour(trait.geometry), contourMat(0.009)); k.userData.ep = 0.009; k.userData.sansLot = true; k.raycast = () => {}; k.castShadow = true; g.add(k); g.userData.ombreSiTrait = true; ombresTrait(G); return G; }
function habillerDeco2Pleine(G) { G.traverse((m) => { if (!m.isMesh) return; const n = m.name || '', c = m.material.color; if (/^lumiere/.test(n)) { m.material = new T.MeshBasicMaterial({ color: c.clone().convertLinearToSRGB(), vertexColors: !!m.geometry.attributes.color }); m.castShadow = false; } else if (/^verre/.test(n)) { m.material = new T.MeshToonMaterial({ color: c.clone().convertLinearToSRGB(), gradientMap: grad, transparent: true, opacity: 0.3, depthWrite: false }); m.castShadow = false; m.renderOrder = 4; } else if (m.material.map) { m.material.map.encoding = T.LinearEncoding; m.material.map.needsUpdate = true; m.castShadow = true; } }); return peintsRenduB(G, 0.009); }
/* les decos de la salle ou l'on va entrer (posees() regarde la salle ou l'on est : a la porte, c'etait encore la premiere grange) */
const decosVoulues = () => { const s = salleVoulue(); return [...new Set(((S_.interieur || {})[s] || INT_DEFAUT[s] || []).map((a) => a[0]))]; };
const adresseDeco = (id) => 'assets/modeles/jeu/decos/' + id + '.glb?v=' + VERSION_DECOS, adressesInt = () => decosVoulues().map(adresseDeco); /* (les decos posees, prechargees : prechargerDedans, 14l) */
function chargerDeco2(id) { return (chargesD2[id] = chargesD2[id] || chargerGlb(adresseDeco(id)).then((G) => (PRETS_INT[id] = habillerDeco2(G))).catch((e) => { delete chargesD2[id]; throw e; })); }
/* les decos posees dans la salle, chargees avant d'y entrer */
const assurerInt = () => Promise.all(decosVoulues().map((id) => suivreDedans(chargerDeco2(id)).catch(() => null)));
const modeleInt = (id) => { if (PRETS_INT[id]) return PRETS_INT[id]; chargerDeco2(id).then(() => { if (dedansSalle && posees().some((a) => a[0] === id)) montrerInt(); }).catch(() => {}); return null; };
function viderDecosInt() { if (lieu === 'dedans') return; if (intGroupe) { if (intGroupe.parent) intGroupe.parent.remove(intGroupe); intGroupe = null; } Object.keys(PRETS_INT).filter((id) => !dehorsSuc(id)).forEach((id) => { PRETS_INT[id].traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); if (!(m.material.userData && m.material.userData.contour)) m.material.dispose(); }); delete PRETS_INT[id]; delete chargesD2[id]; }); }
{ const vlD = viderLieux; viderLieux = function () { const R = vlD.apply(this, arguments); try { viderDecosInt(); R.dedans = viderDedans(); } catch (e) { console.warn('vider decos', e); } return R; }; }
let intGroupe = null, intFeux = [], intHalos = [];
/* (22/12/2026, « le tapis vert, quand on le pose, il est transparent », Mathieu) : les dalles et le tapis d'une salle depassent de quelques centimetres du sol ou l'on marche, un tapis
   pose y disparaissait. Il se pose maintenant sur ce qu'il recouvre : 35 rayons vers le bas sur son emprise, le plus haut gagne (retenu par endroit) */
const SOL_TAPIS = {}, rayTapis = new T.Raycaster(), RAY_BAS = new T.Vector3(0, -1, 0);
function hautTapis(id, x, z, r, base) {
  const cle = salleInt() + '|' + [id, x, z, r].join(','); if (SOL_TAPIS[cle] != null) return SOL_TAPIS[cle]; const t = INT_TAILLES[id] || [1.5, 0, 1.5], L = [], o = new T.Vector3(); let y = base;
  dedansSalle.updateMatrixWorld(true); dedansSalle.traverse((m) => { if (!m.isMesh || !m.visible) return; for (let p = m; p && p !== dedansSalle; p = p.parent) if (p === intGroupe || p === dedansSalle.userData.pepito) return; if (m.name !== 'contour') L.push(m); });
  const c = Math.cos(r * Math.PI / 4), si = Math.sin(r * Math.PI / 4), d = base + 0.14;
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const u = i / 3 * t[0] * 0.48, v = j / 2 * t[2] * 0.48; o.set(x + u * c + v * si, d, z - u * si + v * c); dedansSalle.localToWorld(o); rayTapis.set(o, RAY_BAS); rayTapis.near = 0; rayTapis.far = 0.3; const h = rayTapis.intersectObjects(L, false)[0]; if (h) y = Math.max(y, d - h.distance); }
  return (SOL_TAPIS[cle] = y + 0.012);
}
function montrerInt() { /* tout ce qui est pose dans la salle */
  if (!dedansSalle) return; if (intGroupe && intGroupe.parent) intGroupe.parent.remove(intGroupe); intHalos.forEach((s) => s.material.dispose()); intFeux.forEach((m) => m.material.dispose()); intFeux = []; intHalos = []; intGroupe = new T.Group(); dedansSalle.add(intGroupe); const L = posees(), C = dedansC;
  L.forEach((a, i) => { const M = modeleInt(a[0]); if (!M) return; const m = M.clone(true), G = (ombresTrait(m), intGenre(a[0])), H = C.H || 5.2; m.traverse((o) => { o.userData.intI = i; });
    const y = G === 'mur' ? Math.max(0, (H - 3.1) * 0.45) : G === 'plafond' ? Math.max(-0.4, H - 4.75) : G === 'tapis' ? hautTapis(a[0], a[1], a[2], a[3], C.haut(a[1], a[2])) : C.haut(a[1], a[2]); m.position.set(a[1] + (G === 'mur' && a[3] === 2 ? 0.09 : 0), y, a[2] + (G === 'mur' && a[3] === 0 ? 0.09 : 0)); m.rotation.y = a[3] * Math.PI / 4; if (G === 'plafond') chaineLustre(m, H); if (i === DECO.sel) { const t = INT_TAILLES[a[0]] || [1, 1, 1]; const an = new T.Mesh(new T.RingGeometry(Math.max(t[0], t[2]) * 0.62, Math.max(t[0], t[2]) * 0.62 + 0.07, 40), new T.MeshBasicMaterial({ color: '#ffd35a', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); an.raycast = () => {}; if (G === 'mur') an.position.set(0, t[1] / 2 + (['d1', 'd26', 'd105'].includes(a[0]) ? 0.9 : 1.0), 0.2); else { an.rotation.x = -Math.PI / 2; an.position.y = 0.08; } an.renderOrder = 7; m.add(an); }
    intGroupe.add(m); const lu = INT_LUEUR[a[0]]; if (lu) { const s = new T.Sprite(new T.SpriteMaterial({ map: lu[2] ? texLueurBlanche() : texLueurInt(), color: lu[2] || '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.7 })); s.raycast = () => {}; s.position.set(m.position.x + (G === 'mur' && a[3] === 2 ? 0.3 : 0), y + lu[0], m.position.z + (G === 'mur' && a[3] === 0 ? 0.3 : 0)); s.scale.setScalar(lu[1]); s.userData.t = lu[1]; s.renderOrder = 6; intGroupe.add(s); intHalos.push(s); }
    const fe = INT_FEU[a[0]]; if (fe) { const f = new T.Mesh(GEO_PLAN, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uS: { value: i * 1.7 } }, vertexShader: FEU_VS, fragmentShader: FEU_FS, transparent: true, depthWrite: false, side: T.DoubleSide })); f.raycast = () => {}; f.scale.set(fe[1] * 0.85, fe[1], 1); f.position.set(a[1], y + fe[0] + fe[1] * 0.42, a[2]); f.renderOrder = 6; intGroupe.add(f); intFeux.push(f); } });
  INT_BOITES = L.filter((a) => intGenre(a[0]) === 'sol').map(boiteInt); C.grille = null; if (rendu.shadowMap) rendu.shadowMap.needsUpdate = true;
}
let texLB = null; const texLueurBlanche = () => (texLB = texLB || texCanvas(64, (x, n) => { const r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,0.75)'); r.addColorStop(0.35, 'rgba(255,255,255,0.32)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); }));
let texLI = null; const texLueurInt = () => (texLI = texLI || texCanvas(64, (x, n) => { const r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,232,190,0.8)'); r.addColorStop(0.3, 'rgba(255,190,90,0.4)'); r.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); }));
{ const as0 = assurerDedans; assurerDedans = function () { return Promise.all([as0.apply(this, arguments), assurerInt().catch(() => {})]); }; }
{ const ps0 = poserSalleDedans; poserSalleDedans = function () { const r = ps0.apply(this, arguments); try { DECO.sel = -1; montrerInt(); } catch (e) { console.warn('interieur', e); } return r; }; }
{ const md0 = majDedans; majDedans = function (dt) { const r = md0.apply(this, arguments); const s = performance.now() / 1000; intFeux.forEach((m) => { m.material.uniforms.uT.value = s; m.quaternion.copy(camera.quaternion); }); intHalos.forEach((h, i) => { h.scale.setScalar(h.userData.t * (0.92 + 0.05 * Math.sin(s * 5.1 + i * 2) + 0.03 * Math.sin(s * 11.3 + i))); }); return r; }; }

/* ---------- le mode Decorer ---------- */
var DECO = { on: false, sel: -1, filtre: 'tout' };
function modeDecorer(on) { DECO.on = on; DECO.sel = -1; dedansMarche = null; dedansPas = null; fermerModale(); if ($('dedans-sortir')) $('dedans-sortir').hidden = on; if ($('dedans-deco')) $('dedans-deco').hidden = on || lieu !== 'dedans'; montrerInt(); panneauDeco(); if (!on) sauver(); }
function panneauDeco() {
  let p = $('deco-int'); if (!p) { p = document.createElement('div'); p.id = 'deco-int'; document.body.appendChild(p); } p.hidden = !DECO.on; if (!DECO.on) return; const S0 = stockInt(), L = posees(), a = L[DECO.sel], y = p.querySelector('.di-liste') ? p.querySelector('.di-liste').scrollLeft : 0;
  const F = { tout: ['Tout', () => true], sol: ['Au sol', (id) => intGenre(id) === 'sol'], mur: ['Au mur', (id) => intGenre(id) === 'mur'], autre: ['Tapis et lustres', (id) => /tapis|plafond/.test(intGenre(id))] }, ids = Object.keys(S0).filter((id) => INT_TAILLES[id] && F[DECO.filtre][1](id));
  p.innerHTML = '<div class="di-haut"><b>' + (a ? intNom(a[0]) : 'Décorer') + '</b><span>' + (a ? 'Touche un autre endroit pour la déplacer.' : 'Touche une déco posée, ou choisis-en une ici.') + '</span>' + (a ? (intGenre(a[0]) === 'mur' ? '' : '<button class="btn" data-di="tourner">Tourner</button>') + '<button class="btn discret" data-di="ranger">Ranger</button>' : '') + '<button class="btn kamas" data-di="fini">Terminé</button></div>' +
    '<div class="di-filtres">' + Object.entries(F).map(([k, [n]]) => '<button type="button" data-di-filtre="' + k + '" aria-pressed="' + (k === DECO.filtre) + '">' + n + '</button>').join('') + '<button type="button" data-di="base">Tout remettre comme au début</button></div>' +
    '<div class="di-liste">' + (ids.length ? ids.map((id) => '<button type="button" data-di-poser="' + id + '" title="' + intNom(id) + '"><img src="' + intIcone(id) + '" alt="">' + (S0[id] > 1 ? '<b>×' + S0[id] + '</b>' : '') + '<small>' + intNom(id) + '</small></button>').join('') : '<p>Rien à poser ici. Gagne des décos avec les succès (Perso, onglet Succès), ou achètes-en chez Pépito.</p>') + '</div>';
  p.querySelector('.di-liste').scrollLeft = y;
}
/* une deco prise dans la liste arrive au premier endroit libre, en partant du milieu de l'ecran */
function sortirInt(id) { const C = dedansC, G = intGenre(id), L = [], O = GRANGE_DEDANS, cx = borne(VISEE.x - O.x, -C.X + 0.6, C.X - 0.6), cz = borne(VISEE.z - O.z, -C.Z + 0.6, C.Z - 0.6);
  if (G === 'mur') { for (let x = -C.X + 0.3; x < C.X; x += 0.35) L.push([x, -C.Z]); for (let z = -C.Z + 0.6; z < C.Z; z += 0.35) L.push([-C.X, z]); } else for (let x = -C.X + 0.4; x < C.X; x += 0.4) for (let z = -C.Z + 0.4; z < C.Z; z += 0.4) L.push([x, z]);
  L.sort((p, q) => Math.hypot(p[0] - cx, p[1] - cz) - Math.hypot(q[0] - cx, q[1] - cz)); for (const [x, z] of L) { const a = calerInt([id, +x.toFixed(2), +z.toFixed(2), 0]); if (!refusInt(a, -1)) { posees().push(a); DECO.sel = posees().length - 1; son('planter'); montrerInt(); panneauDeco(); return true; } }
  toast('Plus de place pour ça ici : range quelque chose.', 'alerte'); return false; }
function clicDeco(hits) {
  const O = GRANGE_DEDANS, L = posees(), h = hits.find((x) => x.object.userData && x.object.userData.intI != null), i = h ? h.object.userData.intI : -1, a = L[DECO.sel];
  if (i >= 0 && i !== DECO.sel && !(a && intGenre(L[i][0]) === 'tapis')) { DECO.sel = i; son('clic'); montrerInt(); panneauDeco(); return; } if (!a) { if (i >= 0) { DECO.sel = i; montrerInt(); panneauDeco(); } return; }
  const R = ray.ray, C = dedansC, sur = (axe, v) => { const d = R.direction[axe]; if (Math.abs(d) < 1e-5) return null; const t = (v - R.origin[axe]) / d; return t > 0 ? new T.Vector3().copy(R.origin).addScaledVector(R.direction, t) : null; }; let x, z;
  if (intGenre(a[0]) === 'mur') { const N = sur('z', O.z - C.Z), W = sur('x', O.x - C.X), H = C.H || 5.2, okN = N && N.y > 0 && N.y < H + 0.5 && Math.abs(N.x - O.x) < C.X, okW = W && W.y > 0 && W.y < H + 0.5 && Math.abs(W.z - O.z) < C.Z; if (okN) { x = N.x - O.x; z = -C.Z; } else if (okW) { x = -C.X; z = W.z - O.z; } else { toast('Celle-là se pend au mur : touche un mur.'); return; } }
  else { const p = sur('y', O.y); if (!p) return; x = p.x - O.x; z = p.z - O.z; }
  const b = calerInt([a[0], +x.toFixed(2), +z.toFixed(2), a[3]]), non = refusInt(b, DECO.sel); if (non) { toast(non, 'alerte'); son('gelee'); return; } L[DECO.sel] = b; son('planter'); montrerInt(); panneauDeco();
}
{ const cd0 = clicDedans; clicDedans = function (hits) { if (DECO.on) { clicDeco(hits); return; } return cd0.apply(this, arguments); }; }
{ const dc0 = dedansClavier; dedansClavier = function (d) { if (DECO.on) d = null; return dc0.call(this, d); }; }
{ const ag0 = agirDedans; agirDedans = function () { if (DECO.on) return false; return ag0.apply(this, arguments); }; }
{ const so0 = sortirDedans; sortirDedans = async function () { if (DECO.on) modeDecorer(false); return so0.apply(this, arguments); }; }
{ const ba0 = barreDedans; barreDedans = function (on) { const r = ba0.apply(this, arguments); let b = $('dedans-deco'); if (!b) { b = document.createElement('button'); b.id = 'dedans-deco'; b.className = 'btn kamas'; b.textContent = 'Décorer'; b.addEventListener('click', () => { if (lieu === 'dedans') modeDecorer(true); }); document.body.appendChild(b); } b.hidden = !on; return r; }; }
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-di],[data-di-filtre],[data-di-poser]'); if (!b || !DECO.on) return; e.stopPropagation(); const D = b.dataset, L = posees(), a = L[DECO.sel];
  if (D.diFiltre) { DECO.filtre = D.diFiltre; panneauDeco(); return; } if (D.diPoser) { sortirInt(D.diPoser); return; }
  if (D.di === 'fini') { modeDecorer(false); return; } if (D.di === 'base') { S_.interieur[salleInt()] = null; if (S_.interieur.lit) delete S_.interieur.lit[salleInt()]; DECO.sel = -1; posees(); if (window.VIE_GARDIEN) VIE_GARDIEN.poserLit(); montrerInt(); panneauDeco(); son('planter'); toast('La salle est remise comme au début ; tes autres décos t\'attendent dans la liste.', 'or'); return; }
  if (!a) return; if (D.di === 'ranger') { L.splice(DECO.sel, 1); DECO.sel = -1; son('planter'); montrerInt(); panneauDeco(); return; }
  if (D.di === 'tourner') { for (let k = 1; k <= 8; k++) { const c = [a[0], a[1], a[2], (a[3] + k) % 8]; if (!refusInt(c, DECO.sel)) { L[DECO.sel] = c; son('clic'); montrerInt(); return; } } toast('Pas la place de la tourner ici.', 'alerte'); } });

/* ---------- celles de la ferme : des decorations comme les autres (Mes decorations, Amenager) ---------- */
const INT_PR = { les: [2, 74, 93], la: [20, 21, 25, 40, 42, 52, 60, 68, 73, 76, 79, 85, 86, 90, 113, 109] };
Object.values(SUC_PAR).filter((I) => I.dehors).forEach((I) => { DECOS['suc_' + I.n] = { nom: I.deco === 'Sa statue' ? 'Statue du Poisson-Chaton' : I.deco, prix: 0, niv: 1, pr: INT_PR.les.includes(I.n) ? 'les' : INT_PR.la.includes(I.n) ? 'la' : 'le', succes: I.n }; });
const dehorsVoulues = () => (S_ ? [...new Set(Object.keys(S_.decos || {}).filter((k) => S_.decos[k] > 0).concat((S_.cases || []).filter((c) => c.type === 'deco').map((c) => c.deco || '')))].filter((k) => DECOS[k] && DECOS[k].succes && !MODELES['deco_' + k]) : []);
function assurerDehors() { const L = dehorsVoulues(); if (!L.length) return null; return Promise.all(L.map((k) => chargerDeco2('d' + DECOS[k].succes).then((G) => { if (MODELES['deco_' + k]) return; const e = new T.Group(); e.add(G); e.userData.hauteur = (INT_TAILLES['d' + DECOS[k].succes] || [1, 1])[1]; e.userData.solY = 0; MODELES['deco_' + k] = e; return true; }).catch((e) => { console.warn('deco dehors', k, e); }))).then((R) => { if (R.some(Boolean) && S_ && S_.perso) construireDecos(); }); }
{ const ad0 = assurerDecos; assurerDecos = function () { assurerDehors(); return ad0.apply(this, arguments); }; }
/* un succes reclame range sa deco de la ferme dans « Mes decorations » */
{ const pr0 = prendreSucces; prendreSucces = function (n) { const r = pr0.apply(this, arguments); if (r && SUC_PAR[n].dehors) { S_.decos = S_.decos || {}; S_.decos['suc_' + n] = (S_.decos['suc_' + n] || 0) + 1; assurerDehors(); } return r; }; }

/* ---------- la boutique de Pepito : les decos ---------- */
var BOUT = { onglet: 'pass' };
const ONGLETS_BOUT = [['pass', 'Pass et pépites'], ['decos', 'Décos']];
const CORPS_BOUT = { decos: () => '<p class="hdv-aide">Des meubles pour ta grange. Ils arrivent dans ta liste de décos : dedans, touche <b>Décorer</b>.</p><div class="bt-grille">' + Object.entries(INT_BOUTIQUE).map(([id, [nom, k, p]]) => { const n = possedees()[id] || 0, ok = p ? ogr().n >= p : S_.kamas >= k; return '<div class="bt-carte"><img src="' + intIcone(id) + '" alt=""><b>' + nom + '</b><small>' + (n ? 'tu en as ' + n : '&nbsp;') + '</small><button class="btn kamas mini" data-bt-deco="' + id + '"' + (ok ? '' : ' disabled') + '>' + (p ? p + ' ' + PEPITE : fmt(k) + ' ' + KAMA) + '</button></div>'; }).join('') + '</div>' };
{ const ob0 = ouvrirBoutique; ouvrirBoutique = function () { const c0 = $('carte'), y = modaleOuverte === 'boutique' && c0 ? c0.scrollTop : 0, r = ob0.apply(this, arguments); if (!passIci() || modaleOuverte !== 'boutique') return r; const c = $('carte'), P = c.querySelector('.cc-pepito'); if (!P) return r;
    P.insertAdjacentHTML('afterend', '<div class="vg-onglets bt-onglets">' + ONGLETS_BOUT.map(([k, n]) => '<button type="button" class="' + (BOUT.onglet === k ? 'on' : '') + '" data-bt-onglet="' + k + '">' + n + '</button>').join('') + '</div>'); if (CORPS_BOUT[BOUT.onglet]) { const O = c.querySelector('.bt-onglets'); while (O.nextElementSibling) O.nextElementSibling.remove(); O.insertAdjacentHTML('afterend', CORPS_BOUT[BOUT.onglet]()); } c.classList.add('grange'); c.scrollTop = y; return r; }; }
/* payer Pepito : k kamas ou p pepites d'or */
function payerPepito(k, p, quoi) { const o = ogr(); if (p) { if (o.n < p) { toast('Il te manque ' + (p - o.n) + ' pépites d\'or.', 'alerte'); return false; } o.n -= p; o.journal.unshift({ t: secReel(), n: -p, pourquoi: quoi }); o.journal.length = Math.min(o.journal.length, 20); return true; } if (S_.kamas < k) { toast('Il te manque ' + fmt(k - S_.kamas) + ' kamas.', 'alerte'); return false; } S_.kamas -= k; return true; }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-bt-onglet],[data-bt-deco]'); if (!b || !passIci()) return; e.stopPropagation(); if (b.dataset.btOnglet) { BOUT.onglet = b.dataset.btOnglet; ouvrirBoutique(); $('carte').scrollTop = 0; return; }
  const id = b.dataset.btDeco, I = INT_BOUTIQUE[id]; if (!I || !payerPepito(I[1], I[2], I[0].toLowerCase())) return; if (I[2]) noterAchat('decos', id); (S_.decosInt = S_.decosInt || {})[id] = (S_.decosInt[id] || 0) + 1; son('kamas'); sauver(); rendreHaut(); toast(I[0] + ' : dans ta liste de décos. Touche Décorer pour la poser.', 'or'); ouvrirBoutique(); });
/* LA NUIT SUR LES DECOS DE LA FERME (22/12/2026) : leur rendu garde presque toute sa clarte a l'ombre, elles semblaient s'eclairer toutes seules au milieu de l'herbe sombre. Leur couleur
   descend donc avec la nuit (k, de 0 a 1), vers le bleu ; ce qui eclaire vraiment (pieces « lumiere », sans ombrage) ne bouge pas. Les poses partagent les matieres du modele. */
const NUIT_DECO = { r: 0.6, v: 0.66, b: 0.82, k: -1, n: -1 };
{ const ml0 = majLueursLys; majLueursLys = function (k) {
    const n = Object.keys(MODELES).length; if (Math.abs(k - NUIT_DECO.k) > 0.01 || n !== NUIT_DECO.n) { NUIT_DECO.k = k; NUIT_DECO.n = n; const v = new Set();
      Object.keys(MODELES).forEach((c) => { if (c.startsWith('deco_suc_')) MODELES[c].traverse((m) => { const M = m.isMesh && m.material; if (M && M.map && M.color && !v.has(M)) { v.add(M); M.color.setRGB(1 - (1 - NUIT_DECO.r) * k, 1 - (1 - NUIT_DECO.v) * k, 1 - (1 - NUIT_DECO.b) * k); } }); }); }
    return ml0.apply(this, arguments); }; }
