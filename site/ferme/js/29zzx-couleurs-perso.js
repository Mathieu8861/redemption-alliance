'use strict';
/* LES COULEURS DU PERSO A LA CREATION (14/12/2026, Mathieu : « une palette RVB de toutes les couleurs, tu sais comme dans les jeux ou t'as un carre de degrade
   de couleur ? une fois selectionnee ca donne le #couleur et on peut le copier coller pour une autre piece », « on peut selectionner la partie qu'on veut
   modifier, par exemple sur le iop : les pieces rouges c'est un ensemble, la partie blanche un ensemble, la couleur de peau puis des cheveux »).
   - Les parties d'un perso refait : une image (un numero de partie par pixel de sa texture) et sa fiche (nom, luminosite moyenne, couleur d'origine),
     assets/modeles/essais/persos/<nom>-zones.png et .json, faites par blender/couleurs/zones-iop.py.
   - Le repeint : dans le programme de la carte graphique de la matiere du perso (teindre), chaque pixel d'une partie choisie prend la couleur voulue, a la
     luminosite du dessin (ombres et reflets gardes). Rien n'est recalcule ni telecharge en plus quand on change de couleur.
   - A la creation : les parties, un carre de degrade et une barre de teinte, le code #couleur (copier, coller sur une autre partie, ou taper), « D'origine »,
     et l'apercu du perso qui tourne. Le choix est garde dans le perso (S_.perso.couleurs = { numero de partie: '#rrggbb' }).
   Sur le compte de Mathieu seulement (AP_ICI) tant que la refonte des persos n'est pas sortie ; pour l'instant le Iop homme (les autres : leurs parties a faire). */
const COULEURS_PERSO = { fiches: ['iop', 'iopF', 'craElfe', 'craElfeF', 'osa', 'osaF', 'raton', 'ratonF'], cache: {}, version: '20261215a' };   /* (version : a changer a chaque nouveau decoupage, sinon le navigateur garde l'ancien ; image des parties : numero x 28) */
const cpNom = (classe, sexe) => ({ iop: ['iop', 'iopF'], cra: ['craElfe', 'craElfeF'], osa: ['osa', 'osaF'], roub: ['raton', 'ratonF'], sacri: ['sacriD', 'sacriF'], enu: window.ENU_DESSIN ? ['enuDH', 'enuDF'] : [] }[classe] || [])[sexe === 'f' ? 1 : 0] || null;
/* LES PERSOS A PALETTE (24/12/2026, « de toute facon apres les gens peuvent modifier leur couleur », Mathieu, sur le Sacrieur ; refait le 26/12/2026, « certaines choses ne changeaient pas de couleur et on
   pouvait pas changer des elements qui restaient a la meme couleur ») : leur image est une petite palette, une colonne par matiere, quatre tons de l'ombre a l'eclat. Une partie = une ou plusieurs familles de
   colonnes, reconnues par leur NOM (ecrit dans le fichier 3D, sinon donne par « noms » d'apres la couleur du ton clair) ; on les repeint dans une copie de la palette, l'ecart entre les tons garde.
   Le contrat (noms des colonnes, parties attendues, inscrire une classe) : COULEURS-PERSOS.md. Chaque classe s'inscrit ici : { charger, apercu, clip, vue, matieres, noms, zones, fixes, suite, deplace }.
   Numeros : 1 a 20 Iop, Cra, Osamodas, Roublard ; 21 a 29 et 51 a 69 Sacrieur ; 31 a 49 Enutrof : jamais ceux d'une autre classe (le mode test change de classe sans changer de partie). */
const CP_MODELES = {};
/* ce qui ne change jamais : l'encre des traits, le blanc des yeux, la bouche, le sang */
const CP_FIXES = ['fixe', 'encre', 'cil', 'couture', 'dent', 'ombre-dent', 'gueule', 'langue', 'bouche', 'sang'];
const cpFamille = (col, nom) => (col === nom || col.startsWith(nom + '-') ? nom.length : 0);   /* (« peau-ombre » est de la famille « peau ») */
const cpHexPx = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
/* une palette lue : ses tons, et le nom de chaque colonne */
const CP_LUES = new WeakMap();
function cpLire(map) { let P = CP_LUES.get(map); if (P) return P; const im = map.image, W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); /* (29/12/2026 : lue par le processeur ; sinon la lecture attendait la carte graphique, une demi-seconde figee au demarrage) */ g.drawImage(im, 0, 0);
  const src = g.getImageData(0, 0, W, H).data, px = (k, y) => { const i = (y * W + k) * 4; return [src[i] / 255, src[i + 1] / 255, src[i + 2] / 255]; }, clair = H <= 4 ? 2 : Math.round(H / 4 * 0.7);   /* (la rangee du ton clair : la couleur choisie, telle quelle) */
  CP_LUES.set(map, P = { W, H, src, px, clair, id: map.uuid, hexs: Array.from({ length: W }, (_, k) => cpHexPx(px(k, clair))) }); return P; }
/* DETACHER UNE PIECE QUI PARTAGEAIT LA COLONNE D'UNE AUTRE (26/12/2026 : la pupille avec les cils, le pantalon avec la tunique, la ceinture avec le tablier), sans refaire le fichier 3D. La piece se reconnait a son
   nombre de triangles ; elle prend une colonne dont ce fichier ne se sert pas, ou l'on recopie ses tons : a l'image rien ne change. L : [{ de, tri, nom, libre }]. A faire une fois le trait retire (sansTrait). */
function cpDetacher(objet, L) {
  const faites = new Map();
  objet.traverse((x) => { const m = x.isMesh && x.material && x.material.map; if (!m || !m.image || m.image.width > 128 || x.name === 'contour') return; if (m.colonnes) return;
    let N = faites.get(m); if (!N) { const P = cpLire(m), noms = P.hexs.slice(), D = new ImageData(new Uint8ClampedArray(P.src), P.W, P.H), c = document.createElement('canvas'); c.width = P.W; c.height = P.H;
      L.forEach((r) => { const de = P.hexs.indexOf(r.de), a = P.hexs.indexOf(r.libre); if (de < 0 || a < 0) return; noms[a] = r.nom; for (let y = 0; y < P.H; y++) for (let q = 0; q < 4; q++) D.data[(y * P.W + a) * 4 + q] = P.src[(y * P.W + de) * 4 + q]; });
      c.getContext('2d').putImageData(D, 0, 0); N = new T.CanvasTexture(c); N.flipY = false; N.generateMipmaps = false; N.minFilter = N.magFilter = T.NearestFilter; N.encoding = T.LinearEncoding; N.wrapS = m.wrapS; N.wrapT = m.wrapT; N.colonnes = noms; N.dOrigine = P; faites.set(m, N); }
    const g = x.geometry, U = g.attributes.uv, X = g.index, A = g.attributes.position, P = N.dOrigine;
    if (U && X && !g.userData.detachee) { g.userData.detachee = true; const plein = U.normalized ? (U.array instanceof Uint8Array ? 255 : 65535) : 1, col = (i) => Math.min(P.W - 1, Math.floor(U.getX(i) / plein * P.W));
      L.forEach((r) => { const de = P.hexs.indexOf(r.de), a = P.hexs.indexOf(r.libre); if (de < 0 || a < 0) return; const T3 = []; for (let i = 0; i < X.count; i += 3) if (col(X.getX(i)) === de && col(X.getX(i + 1)) === de && col(X.getX(i + 2)) === de) T3.push(i); if (!T3.length) return;
        const par = new Map(), pere = (k) => { while (par.get(k) !== k) k = par.get(k); return k; }, cle = (i) => { const k = A.getX(i).toFixed(4) + '|' + A.getY(i).toFixed(4) + '|' + A.getZ(i).toFixed(4); if (!par.has(k)) par.set(k, k); return k; };   /* (les points repetes au meme endroit vont ensemble) */
        T3.forEach((i) => { const p = pere(cle(X.getX(i))); par.set(pere(cle(X.getX(i + 1))), p); par.set(pere(cle(X.getX(i + 2))), p); });
        const M = new Map(); T3.forEach((i) => { const p = pere(cle(X.getX(i))); if (!M.has(p)) M.set(p, []); M.get(p).push(i); });
        M.forEach((v) => { if (v.length === r.tri) v.forEach((i) => { for (let q = 0; q < 3; q++) U.setX(X.getX(i + q), (a + 0.5) / P.W * plein); }); }); }); U.needsUpdate = true; }
    x.material.map = N; }); }
function cpPalette(M, gl) {
  let noms = null, map0 = null; const alias = M.noms || {}, mesh = []; gl.scene.traverse((x) => { if (x.userData && x.userData.colonnes) noms = x.userData.colonnes; if (x.isMesh && x.material && x.material.map) { map0 = map0 || x.material.map; mesh.push(x); } }); if (!map0) return null;
  const lum = (c) => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114, NOMS = new WeakMap(), nomsDe = (map) => { let N = NOMS.get(map); if (!N) { const P = cpLire(map); N = (map.colonnes || (noms && noms.length === P.W ? noms : P.hexs)).map((n) => alias[n] || n); NOMS.set(map, N); } return N; };
  const fixes = CP_FIXES.concat(M.fixes || []), suite = M.suite || {}, decoupe = (n) => { const i = n.indexOf('/'); return i < 0 ? ['', n] : [n.slice(0, i), n.slice(i + 1)]; };
  /* la partie d'une colonne, sur une matiere : la famille la plus precise gagne, et « piece/colonne » passe avant tout le reste ; null : aucune ; 0 : une couleur qui ne change pas */
  const partieDe = (mat, col) => { let v = null, s = 0; M.zones.forEach(([id, , cols]) => cols.forEach((c) => { const [p, n] = decoupe(c); if (p && p !== mat) return; const k = cpFamille(col, n); if (k && k + (p ? 1000 : 0) > s) { s = k + (p ? 1000 : 0); v = id; } })); fixes.forEach((n) => { const k = cpFamille(col, n); if (k > s) { s = k; v = 0; } }); return v; };
  /* les colonnes dont le fichier se sert vraiment : une partie sans aucune colonne utile ne s'affiche pas (un nom inscrit d'avance, un modele refait) */
  const N0 = nomsDe(map0), P0 = cpLire(map0), utiles = new Set(); mesh.forEach((x) => { const m = x.material.map, U = x.geometry.attributes.uv, X = x.geometry.index; if (!U || m.image.width > 128) return; const N = nomsDe(m), W = m.image.width, plein = U.normalized ? (U.array instanceof Uint8Array ? 255 : 65535) : 1, n = X ? X.count : U.count, vus = new Uint8Array(W);
    for (let i = 0; i < n; i++) vus[Math.max(0, Math.min(W - 1, Math.floor(U.getX(X ? X.getX(i) : i) / plein * W)))] = 1; vus.forEach((v, k) => { if (v) utiles.add(N[k]); }); });
  const Z = M.zones.map(([id, nom, cols, groupe]) => { const D = cols.map(decoupe), voir = (N, P, f) => D.map(([p, n]) => { const k = N.findIndex((c) => f(c, n) && (p || utiles.has(c))); return k < 0 ? null : P.px(k, P.clair); }).find(Boolean), meme = (c, n) => c === n;
    const ref = voir(N0, P0, meme) || voir(N0, P0, cpFamille) || (map0.dOrigine && voir(map0.dOrigine.hexs.map((h) => alias[h] || h), map0.dOrigine, meme)); if (!ref) return null;   /* (« piece/colonne » : une piece d'un autre fichier, sur parole) */
     return { id, nom: typeof nom === 'function' ? nom(N0.filter((c) => utiles.has(c))) : nom, groupe: groupe || '', ref: Math.max(0.02, lum(ref)), defaut: cpHexPx(ref) }; }).filter(Boolean);
  const FAITES = new Map();   /* (une seule image par choix et par palette, pour toutes les matieres du perso) */
  /* (la palette d'origine se lit sur la texture peinte, peinteDe, et plus dans userData : une matiere copiee la garde) */
  const palette = (nomMat, seules) => { const QUI = new WeakMap(); return (mat, couleurs) => { const u = mat.userData, m0 = mat.map && (mat.map.peinteDe || mat.map); if (!m0 || !m0.image) return; const P = cpLire(m0), N = nomsDe(m0); let qui = QUI.get(m0); if (!qui) QUI.set(m0, qui = N.map((c) => { const id = partieDe(nomMat, c); return id && (!seules || seules.includes(id)) ? Z.find((z) => z.id === id) || null : null; }));
    const L = qui.map((z, k) => (z && couleurs && couleurs[z.id] ? k + couleurs[z.id] + '/' + z.id : '')).filter(Boolean), cle = P.id + L.join();
    u.mapTeinte = !!L.length; if (!L.length) { mat.map = m0; return; } if (FAITES.has(cle)) { mat.map = FAITES.get(cle); return; }
    const { W, H } = P, c = document.createElement('canvas'); c.width = W; c.height = H; const D = new ImageData(new Uint8ClampedArray(P.src), W, H), d = D.data;
    qui.forEach((z, k) => { if (!z || !couleurs || !couleurs[z.id]) return; const v = cpRvb(couleurs[z.id]).toArray(); for (let y = 0; y < H; y++) { const f = lum(P.px(k, y)) / z.ref, r = v.map((q) => q * f), m = Math.max(1, ...r), i = (y * W + k) * 4; for (let q = 0; q < 3; q++) { const w = r[q] / m; d[i + q] = Math.round(255 * (w + (1 - w) * Math.min(0.55, (m - 1) * 0.7))); } } });   /* (un eclat trop clair tire vers le blanc, sans changer de teinte) */
    c.getContext('2d').putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.NearestFilter; t.encoding = T.LinearEncoding; t.wrapS = m0.wrapS; t.wrapT = m0.wrapT; t.repeat.copy(m0.repeat); t.offset.copy(m0.offset); t.peinteDe = m0; mat.map = t;
    if (FAITES.size > 23) { const v = FAITES.keys().next().value; FAITES.get(v).dispose(); FAITES.delete(v); } FAITES.set(cle, t); }; };
  const mats = {}; Object.entries(M.matieres).forEach(([m, seules]) => { mats[m] = { palette: palette(m, seules) }; });
  return { zones: Z.map(({ id, nom, groupe, defaut }) => ({ id, nom, groupe, defaut })), mats, partieDe, nomsDe, orphelines: Array.from(utiles).filter((c) => partieDe('', c) === null && !Object.keys(M.matieres).some((m) => partieDe(m, c) !== null)) };
}
/* les colonnes visibles d'un perso qui n'appartiennent a aucune partie : la liste doit etre vide (a lire dans la console, ou par les bancs) */
window.cpOrphelines = (nom) => cpCharger(nom).then((Z) => (Z ? Z.orphelines || [] : null));
/* UNE SAUVEGARDE D'AVANT LE 26/12/2026 (sans la marque v) garde son allure : une partie decoupee depuis prend la couleur de celle dont elle sort (suite), ou la lui prend (deplace) */
const cpChoix = (nom, couleurs) => { const c = Object.assign({}, couleurs || {}), M = CP_MODELES[nom]; if (!M || c.v) return c; Object.entries(M.suite || {}).forEach(([neuf, vieux]) => { if (c[vieux] && !c[neuf]) c[neuf] = c[vieux]; }); Object.entries(M.deplace || {}).forEach(([neuf, vieux]) => { if (c[vieux] && !c[neuf]) { c[neuf] = c[vieux]; delete c[vieux]; } }); return c; };
const cpActif = () => typeof AP_ICI !== 'undefined' && !!AP_ICI;
function cpCharger(nom) {   /* la fiche d'un perso et l'image des parties de chacune de ses matieres (une fois) : { zones, mats: { nom de matiere: { tex, lum } | { uni } } } */
  if (!COULEURS_PERSO.fiches.includes(nom)) return Promise.resolve(null);
  if (COULEURS_PERSO.cache[nom]) return COULEURS_PERSO.cache[nom];
  if (CP_MODELES[nom]) return (COULEURS_PERSO.cache[nom] = CP_MODELES[nom].charger().then((gl) => cpPalette(CP_MODELES[nom], gl)).catch((e) => { console.warn('couleurs ' + nom, e); COULEURS_PERSO.cache[nom] = null; return null; }));
  const v = COULEURS_PERSO.version, dos = 'assets/modeles/essais/persos/';
  const tex = (f) => new Promise((ok) => new T.TextureLoader().load(dos + f + '?v=' + v, (t) => { t.flipY = false; t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; ok(t); }, undefined, () => ok(null)));
  return (COULEURS_PERSO.cache[nom] = fetch(dos + nom + '-zones.json?v=' + v).then((r) => r.json()).then(async (F) => {
    const mats = {}; for (const [m, x] of Object.entries(F.materiaux || {})) { if (x.uni) mats[m] = { uni: x.uni }; else { const t = await tex(x.image); if (t) mats[m] = { tex: t, lum: x.lum }; } }
    return { zones: F.zones, mats }; }).catch(() => null));
}
/* (27/12/2026, le chargement, Mathieu) : le jeu vient de lire ce corps (chargerSquelette) ; ses parties se lisent dessus, sur une copie de ses noeuds, au lieu de relire et decompresser le fichier entier. ?corpspartage=0 : comme avant */
window.cpDejaLu = (nom, gl) => { const M = CP_MODELES[nom]; if (!M || !M.devant || COULEURS_PERSO.cache[nom] || !COULEURS_PERSO.fiches.includes(nom) || /[?&]corpspartage=0/.test(location.search)) return;
  try { COULEURS_PERSO.cache[nom] = Promise.resolve(cpPalette(M, M.devant({ scene: T.SkeletonUtils.clone(gl.scene), animations: gl.animations }))); } catch (e) { console.warn('couleurs ' + nom, e); COULEURS_PERSO.cache[nom] = null; } };
/* (14/12/2026, « le jaune de ma tenue est pas le meme que IG », puis « le mieux », Mathieu : l'ombre et la lumiere du jeu rendent une couleur choisie environ 22 % plus
   sombre que sa pastille ; elle est relevee d'autant, et ce qui depasse est ramene sans changer la teinte (un jaune vif reste jaune, il ne tourne plus au citron) */
const CP_GAIN = 1.28;
const cpRvb = (hex) => { const c = new T.Color(hex); return new T.Vector3(c.r, c.g, c.b); };   /* (la texture est lue telle quelle, sans conversion : la couleur aussi) */
/* repeindre une matiere du perso (MeshToonMaterial, deja passee par matiereB ou non) selon sa fiche (E : { tex, lum } ou { uni }) et les couleurs choisies */
function teindre(mat, E, couleurs) {
  if (!mat || !E) return;
  if (E.palette) { E.palette(mat, couleurs); return; }
  if (E.uni) { if (!mat.userData.couleur0) mat.userData.couleur0 = mat.color.clone(); const c = couleurs && couleurs[E.uni]; mat.color.copy(c ? new T.Color(c) : mat.userData.couleur0); return; }
  let U = mat.userData.teinte;
  if (!U) {
    U = mat.userData.teinte = { uZonesP: { value: E.tex }, uCoulP: { value: Array.from({ length: 13 }, () => new T.Vector3()) }, uLumP: { value: new Array(13).fill(1) }, uActP: { value: new Array(13).fill(0) } };
    const prec = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.onBeforeCompile = (sh, r) => { if (prec) prec(sh, r); Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform sampler2D uZonesP;\nuniform vec3 uCoulP[13];\nuniform float uLumP[13];\nuniform float uActP[13];\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'
        + '{ int zP = int(floor(texture2D(uZonesP, vUv).r * 255.0 / 21.0 + 0.5)); float lP = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));\n'
        + '  for (int k = 1; k < 13; k++) { if (k == zP && uActP[k] > 0.5) { vec3 cP = uCoulP[k] * (lP / uLumP[k]) * ' + CP_GAIN.toFixed(3) + '; diffuseColor.rgb = cP / max(1.0, max(cP.r, max(cP.g, cP.b))); } } }'); };
    mat.customProgramCacheKey = () => k0() + '|teinte' + CP_GAIN; mat.needsUpdate = true;
  }
  for (let k = 0; k < 13; k++) U.uActP.value[k] = 0;
  Object.entries(E.lum || {}).forEach(([id, L]) => { const c = couleurs && couleurs[id]; if (!c) return; U.uCoulP.value[+id].copy(cpRvb(c)); U.uLumP.value[+id] = L; U.uActP.value[+id] = 1; });
}
const cpTeindreGroupe = (G, Z, couleurs) => G.traverse((o) => { if ((!o.isSkinnedMesh && !o.userData.matPiece) || o.name === 'contour' || !o.material) return; const E = Z.mats[o.userData.matPiece || o.userData.matOrig || o.material.name];   /* (matPiece : les pieces accrochees a part, queue et touffe du Roublard, 14/12/2026) */ if (E) teindre(o.material, E, couleurs || {}); });
/* le perso refait en jeu (essai-*.js l'appelle une fois son perso habille) : ses couleurs a lui */
const cpMarque = (nom) => (CP_MODELES[nom] ? { v: 2 } : {});   /* (rien de plus dans la sauvegarde d'un perso a image de zones) */
window.couleursPerso = { habiller: async (G, nom, couleurs) => { const Z = await cpCharger(nom); if (Z && G) cpTeindreGroupe(G, Z, cpChoix(nom, couleurs)); } };
/* ---------- l'ecran de creation ---------- */
const CP = { choix: {}, zone: null, presse: '', apercu: null };   /* choix[nom] = { id: '#rrggbb' } ; presse : le code copie */
window.couleursChoisies = (classe, sexe) => { if (!cpActif()) return null; const n = cpNom(classe, sexe); if (!n || !COULEURS_PERSO.fiches.includes(n)) return null; return Object.assign({}, CP.choix[n] || {}, cpMarque(n)); };   /* (un objet, meme vide : le perso a choisi ses couleurs a la creation, elles sont figees) */
const hsv2hex = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
const hex2hsv = (hex) => { const c = new T.Color(hex), r = c.r, g = c.g, b = c.b, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
const hexValide = (t) => { const m = /^#?([0-9a-f]{6})$/i.exec((t || '').trim()); return m ? '#' + m[1].toLowerCase() : null; };
/* LES ENSEMBLES (26/12/2026, « peut etre trop de choix de personnalisation, faut associer des choses entre elles, groupe par ensemble », Mathieu) : l'ecran montre cinq a huit pastilles, pas chaque matiere. Un ensemble =
   [numero de la partie qui le mene, nom, [les parties qui la suivent], groupe]. La sauvegarde ne change pas (une couleur par partie) : choisir la couleur d'un ensemble l'ecrit sur chacune de ses parties, plus claire
   ou plus sombre comme sur le dessin d'origine. Une partie hors de tout ensemble reste seule a l'ecran. */
const cpNuance = (hex, f) => { if (Math.abs(f - 1) < 0.1) return hex; const v = cpRvb(hex).toArray().map((q) => q * Math.max(0.3, Math.min(2, f))), m = Math.max(1, ...v); return cpHexPx(v.map((q) => { const w = q / m; return w + (1 - w) * Math.min(0.55, (m - 1) * 0.7); })); };
const cpClarte = (hex) => { const c = cpRvb(hex); return Math.max(0.02, c.x * 0.299 + c.y * 0.587 + c.z * 0.114); };
function cpEnsembles(nom, zones) { const E = (CP_MODELES[nom] || {}).ensembles; if (!E) return zones.map((z) => ({ id: z.id, nom: z.nom, groupe: z.groupe, defaut: z.defaut, suivent: [] })); const de = (id) => zones.find((z) => z.id === id), pris = new Set(), L = [];
  E.forEach(([id, n, avec, groupe]) => { const force = {}, P = [id, ...(avec || []).map((q) => { if (!Array.isArray(q)) return q; force[q[0]] = q[1]; return q[0]; })].map(de).filter(Boolean); if (!P.length) return; P.forEach((z) => pris.add(z.id)); const c = cpClarte(P[0].defaut); L.push({ id: P[0].id, nom: n, groupe: groupe || '', defaut: P[0].defaut, suivent: P.slice(1).map((z) => ({ id: z.id, k: force[z.id] || cpClarte(z.defaut) / c })) }); });   /* ([partie, clarte] : une partie tres sombre sur le dessin, dont la couleur choisie ne se voyait plus ; les rayures foncees du Roublard, 27/12/2026) */
  zones.forEach((z) => { if (!pris.has(z.id)) L.push({ id: z.id, nom: z.nom, groupe: z.groupe, defaut: z.defaut, suivent: [] }); }); return L; }
function cpBloc(nom, Z) {
  const choix = CP.choix[nom] = CP.choix[nom] || {}, zones = cpEnsembles(nom, Z.zones); if (!CP.zone || !zones.some((z) => z.id === CP.zone)) CP.zone = zones[0].id;
  const cour = () => choix[CP.zone] || zones.find((z) => z.id === CP.zone).defaut;
  const groupes = []; zones.forEach((z) => { const g = groupes.find((x) => x[0] === (z.groupe || '')); if (g) g[1].push(z); else groupes.push([z.groupe || '', [z]]); });   /* (26/12/2026 : « Corps », « Tenue », « Accessoires » quand la classe range ses parties, COULEURS-PERSOS.md) */
  const el = document.createElement('div'); el.className = 'cp-bloc' + (groupes.length > 1 ? ' cp-range' : ''); const RG = window.csRangs ? csRangs(nom, choix) : ''; if (RG) el.classList.add('cs-avec');   /* (sa tete et sa tenue, 29zzzzzj, 27/12/2026) */
  el.innerHTML = '<p class="cp-titre">' + (RG ? 'L\'allure de ton perso' : 'Couleurs de ton perso') + '</p><div class="cp-corps"><div class="cp-apercu"></div><div class="cp-reglages">' + (RG ? '<div class="cs-rangs">' + RG + '</div><p class="cp-titre cs-coul">Ses couleurs</p>' : '') + '<div class="cp-zones">'
    + groupes.map(([g, L]) => '<div class="cp-groupe">' + (g ? '<b>' + g + '</b>' : '') + '<div>' + L.map((z) => '<span class="cp-zone" role="button" tabindex="0" data-cp-zone="' + z.id + '"><i style="background:' + (choix[z.id] || z.defaut) + '"></i>' + z.nom + '</span>').join('') + '</div></div>').join('') + '</div>'
    + '<div class="cp-palette"><div class="cp-carre"><span class="cp-curseur"></span></div><div class="cp-teinte"><span class="cp-curseur-t"></span></div></div>'
    + '<div class="cp-code"><input class="cp-hex" maxlength="7" spellcheck="false"><span class="cp-mini" role="button" tabindex="0" data-cp="copier">Copier</span><span class="cp-mini" role="button" tabindex="0" data-cp="coller">Coller</span><span class="cp-mini" role="button" tabindex="0" data-cp="origine">D\'origine</span></div>'
    + '<p class="cp-aide">Choisis un ensemble, puis sa couleur. Le code # se copie et se colle sur un autre ensemble.' + (/^sacri/.test(nom) ? '<span>Le sang garde toujours sa couleur.</span>' : '') + '</p></div></div>';
  const carre = el.querySelector('.cp-carre'), teinte = el.querySelector('.cp-teinte'), cur = el.querySelector('.cp-curseur'), curT = el.querySelector('.cp-curseur-t'), hex = el.querySelector('.cp-hex');
  let hsv = hex2hsv(cour());
  const montrer = () => { const c = cour(); hsv = hex2hsv(c); carre.style.background = 'linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(' + hsv[0] + ',100%,50%))';
    cur.style.left = (hsv[1] * 100) + '%'; cur.style.top = ((1 - hsv[2]) * 100) + '%'; curT.style.left = (hsv[0] / 360 * 100) + '%'; if (document.activeElement !== hex) hex.value = c;
    el.querySelectorAll('[data-cp-zone]').forEach((b) => { const id = +b.dataset.cpZone; b.classList.toggle('choisie', id === CP.zone); b.setAttribute('aria-pressed', id === CP.zone); b.querySelector('i').style.background = choix[id] || zones.find((z) => z.id === id).defaut; }); };
  const poser = (c) => { choix[CP.zone] = c; zones.find((z) => z.id === CP.zone).suivent.forEach((q) => { choix[q.id] = cpNuance(c, q.k); }); montrer(); cpMajApercu(nom); };
  const glisser = (zoneEl, f) => zoneEl.addEventListener('pointerdown', (e) => { e.preventDefault(); try { zoneEl.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } const bouge = (ev) => { const r = zoneEl.getBoundingClientRect(); f(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); };
    bouge(e); const fin = () => { zoneEl.removeEventListener('pointermove', bouge); zoneEl.removeEventListener('pointerup', fin); }; zoneEl.addEventListener('pointermove', bouge); zoneEl.addEventListener('pointerup', fin); });
  glisser(carre, (x, y) => poser(hsv2hex(hsv[0], x, 1 - y)));
  glisser(teinte, (x) => poser(hsv2hex(x * 360, Math.max(hsv[1], 0.05), Math.max(hsv[2], 0.05))));
  hex.addEventListener('input', () => { const c = hexValide(hex.value); if (c) poser(c); });
  el.addEventListener('click', (e) => { if (RG && csClicRang(el, nom, e.target, choix)) { cpMajApercu(nom); return; } const z = e.target.closest('[data-cp-zone]'); if (z) { CP.zone = +z.dataset.cpZone; montrer(); return; }
    const a = e.target.closest('[data-cp]'); if (!a) return; const k = a.dataset.cp;
    if (k === 'copier') { CP.presse = cour(); try { navigator.clipboard.writeText(CP.presse).catch(() => {}); } catch (er) { /* rien */ } toast('Couleur ' + CP.presse + ' copiée.'); }
    else if (k === 'coller') { const fin = (t) => { const c = hexValide(t) || CP.presse; if (c) poser(c); else toast('Aucune couleur copiée.', 'alerte'); };
      try { navigator.clipboard.readText().then(fin, () => fin(CP.presse)); } catch (er) { fin(CP.presse); } }
    else if (k === 'origine') { delete choix[CP.zone]; zones.find((z) => z.id === CP.zone).suivent.forEach((q) => { delete choix[q.id]; }); montrer(); cpMajApercu(nom); } });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[role="button"]')) e.target.click(); });
  montrer(); return el;
}
/* le rendu du perso en jeu (le R de chaque essai-*.js) : l'ombre douce de matiereB, la meme direction de lumiere ; les lampes de l'apercu ne comptent plus */
const CP_OMBRES = { iop: [1, 1, 1], iopF: [1, 1, 1], craElfe: [0.8, 0.79, 0.82], craElfeF: [0.8, 0.79, 0.82], osa: [0.78, 0.77, 0.83], osaF: [0.78, 0.77, 0.83], raton: [0.78, 0.77, 0.83], ratonF: [0.78, 0.77, 0.83] };
const cpRendu = (nom) => { const o = CP_OMBRES[nom] || [0.8, 0.8, 0.82]; return { ombre: { value: new T.Vector3(o[0], o[1], o[2]) }, dir: RENDU_B.dir, cle: 'cp-' + nom, lisse: [-0.12, 0.32] }; };
/* l'apercu : le perso refait qui tourne doucement, dans son propre petit rendu */
async function cpApercu(nom, hote) {
  const A = CP.apercu = CP.apercu || { canvas: document.createElement('canvas'), nom: null, g: null };
  if (!A.r) { A.canvas.width = 380; A.canvas.height = 480; A.canvas.className = 'cp-canvas'; A.r = new T.WebGLRenderer({ canvas: A.canvas, alpha: true, antialias: true }); A.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); A.r.setSize(380, 480, false);
    if (typeof rendu !== 'undefined') { A.r.outputEncoding = rendu.outputEncoding; A.r.toneMapping = rendu.toneMapping; A.r.toneMappingExposure = rendu.toneMappingExposure; } A.sc = new T.Scene(); A.sc.add(new T.HemisphereLight('#fff8ec', '#9db7cf', 0.8)); const d = new T.DirectionalLight('#fff3dc', 0.9); d.position.set(3, 6, 8); A.sc.add(d);
    A.cam = new T.PerspectiveCamera(26, 380 / 480, 0.05, 50); A.cam.position.set(0, 0.95, 4.3); A.cam.lookAt(0, 0.78, 0); A.clock = new T.Clock();
    const boucle = (t) => { if (!A.canvas.isConnected || !A.vu) { A.vit = false; return; } requestAnimationFrame(boucle); if (t - (A.tI || 0) < 30) return; A.tI = t; const dt = A.clock.getDelta(); if (A.mix) A.mix.update(dt); A.t = (A.t || 0) + dt; if (A.p) A.p.rotation.y = A.libre ? A.angle : Math.sin(A.t * 0.7) * 0.75;   /* (il se balance de face, de trois quarts a trois quarts ; tourne a la main une fois glisse) */ A.r.render(A.sc, A.cam); };
    /* (22/12/2026, « sur tablette ca lag vraiment beaucoup », Mathieu : l'ecran de creation, cache une fois en jeu, continuait a dessiner ce perso a chaque image du navigateur, 120 fois par seconde sur un iPad Pro. Il ne se dessine plus que s'il est a l'ecran, 30 fois par seconde) */
    A.vu = true; try { new IntersectionObserver((L) => { A.vu = L[L.length - 1].isIntersecting; if (A.vu) A.demarrer(); }).observe(A.canvas); } catch (e) { /* (vieux navigateur : il tourne tant qu'il est dans la page) */ }
    A.demarrer = () => { if (A.vit) return; A.vit = true; A.clock.getDelta(); requestAnimationFrame(boucle); }; }
  if (!A.glisse) { A.glisse = true; A.canvas.style.cursor = 'grab'; A.canvas.style.touchAction = 'none';   /* (14/12/2026, « que l'on puisse faire tourner le perso », Mathieu : glisser a gauche ou a droite) */
    A.canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); try { A.canvas.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } let x0 = e.clientX; if (!A.libre) { A.libre = true; A.angle = A.p ? A.p.rotation.y : 0; } A.canvas.style.cursor = 'grabbing';
      const bouge = (ev) => { A.angle += (ev.clientX - x0) * 0.014; x0 = ev.clientX; }, fin = () => { A.canvas.removeEventListener('pointermove', bouge); A.canvas.removeEventListener('pointerup', fin); A.canvas.style.cursor = 'grab'; };
      A.canvas.addEventListener('pointermove', bouge); A.canvas.addEventListener('pointerup', fin); }); }
  hote.appendChild(A.canvas); A.demarrer();
  if (A.nom === nom) { cpMajApercu(nom); return; } A.nom = nom; if (A.p) { A.sc.remove(A.p); A.g = null; A.p = null; A.mix = null; }
  const MP = CP_MODELES[nom] || null; { const [y, d] = (MP && MP.vue) || [0.78, 4.3]; A.cam.position.set(0, y + 0.17, d); A.cam.lookAt(0, y, 0); }   /* (vue : la hauteur du milieu et le recul, pour un perso plus grand que les autres) */
  const [gl, Z] = await Promise.all([MP ? MP.charger().catch(() => null) : new Promise((ok) => chargeur.load('assets/modeles/essais/persos/' + nom + '-anime.glb?v=' + (typeof VERSION_MODELES !== 'undefined' ? VERSION_MODELES : 1), ok, undefined, () => ok(null))), cpCharger(nom)]);
  if (!gl || A.nom !== nom) return; A.Z = Z; const g = MP ? await MP.apercu(gl) : gl.scene; if (A.nom !== nom) return; if (window.csVariante) { await csVariante(nom, g, CP.choix[nom]); if (A.nom !== nom) return; }
  if (!MP) g.traverse((o) => { if (!o.isMesh) return; if (/epee|lame|arc|boucle|manche|fouet|canon|flingue/i.test(o.name)) { o.visible = false; return; } o.userData.matOrig = o.material.name; const map = o.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; }
    o.material = matiereB(new T.MeshToonMaterial({ color: map ? '#ffffff' : o.material.color.clone().convertLinearToSRGB(), map, gradientMap: grad, skinning: !!o.isSkinnedMesh, side: /^iop/.test(nom) ? T.FrontSide : T.DoubleSide }), cpRendu(nom));   /* (les deux faces comme en jeu, sauf le Iop : l'Osa en lambeaux sinon, 14/12/2026) */ o.frustumCulled = false; });   /* (14/12/2026, « l'eclairage est hyper fort sur la previsualisation », Mathieu : le meme rendu que le perso en jeu, essai-*.js) */
  const clip = (MP && MP.clip && gl.animations.find((c) => c.name === MP.clip)) || gl.animations.find((c) => /reposH_1$/.test(c.name)) || gl.animations.find((c) => /repos/.test(c.name)); if (clip) { A.mix = new T.AnimationMixer(g); A.mix.clipAction(clip).play(); }
  const pivot = new T.Group(); pivot.add(g); A.g = g; A.p = pivot; A.sc.add(pivot);   /* (le perso refait est deja debout, centre et a sa taille dans son fichier : environ 1,6 de haut) */
  cpMajApercu(nom);
  if (/^raton/.test(nom)) { try { await cpPiecesRaton(g, nom); } catch (e) { console.warn('apercu : pieces du raton', e); } if (A.nom === nom) cpMajApercu(nom); }
}
/* la queue et la touffe du Roublard dans l'apercu (14/12/2026, « il lui manque pas sa touffe a l'arriere ? », Mathieu) : accrochees comme en jeu
   (traces/perso-v2/essai-raton.js, regDe et accrocher : memes os, positions et tailles), repeintes avec la fourrure */
const CP_PIECES_RATON = { queue: { f: 'queue-raton.glb', os: 'Hips', pos: [0, -0.05, -0.065], taille: 0.4 }, houppe: { f: 'houppe-ratonF.glb', os: 'Head', pos: [0, 0.17, -0.1], taille: 0.3, incl: -0.55, femme: true } };
async function cpPiecesRaton(g, nom) {
  const A = CP.apercu; if (A.mix) A.mix.update(0); g.updateMatrixWorld(true);
  const ob = (n) => g.getObjectByName('mixamorig' + n) || g.getObjectByName('mixamorig:' + n); if (!ob('Head') || !ob('LeftToeBase')) return;
  const H = (ob('Head').getWorldPosition(new T.Vector3()).y - ob('LeftToeBase').getWorldPosition(new T.Vector3()).y) / 0.66, v = typeof VERSION_MODELES !== 'undefined' ? VERSION_MODELES : 1;
  for (const [cle, r] of Object.entries(CP_PIECES_RATON)) {
    if (r.femme && nom !== 'ratonF') continue; const os = ob(r.os); if (!os) continue;
    const gl = await new Promise((ok) => chargeur.load('assets/modeles/essais/persos/pieces-raton/' + r.f + '?v=' + v, ok, undefined, () => ok(null))); if (!gl || A.g !== g) return;
    const piece = gl.scene;
    piece.traverse((x) => { if (!x.isMesh) return; const map = x.material.map || null; x.userData.matPiece = cle + (map ? '' : '-' + x.material.name); if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; }
      x.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : (x.material.color || new T.Color('#888')), map, gradientMap: grad, side: T.DoubleSide }), cpRendu(nom)); x.frustumCulled = false; });
    g.updateMatrixWorld(true); const w = os.getWorldPosition(new T.Vector3()), qG = g.getWorldQuaternion(new T.Quaternion());
    piece.position.copy(w).add(new T.Vector3(r.pos[0], r.pos[1], r.pos[2]).multiplyScalar(H).applyQuaternion(qG)); piece.quaternion.copy(qG); if (r.incl) piece.rotateX(r.incl); piece.scale.setScalar(r.taille * H); piece.updateMatrixWorld(true);
    os.attach(piece);
  }
}
function cpMajApercu(nom) { const A = CP.apercu; if (!A || !A.g || A.nom !== nom || !A.Z) return; if (window.csVariante) Promise.resolve(csVariante(nom, A.g, CP.choix[nom])).then((f) => { if (f && CP.apercu === A && A.nom === nom) cpTeindreGroupe(A.g, A.Z, CP.choix[nom] || {}); }); cpTeindreGroupe(A.g, A.Z, CP.choix[nom] || {}); }
/* a chaque rendu de l'ecran de creation (30-boucle.js le refait a chaque clic) : le bloc des couleurs a la place des anciennes apparences */
async function cpHabillerCreation() {
  if (!cpActif()) return; const carte = document.getElementById('accueil-carte'); if (!carte) return; const bas = carte.querySelector('.kc-bas'); if (!bas || bas.querySelector('.cp-bloc')) return;
  const clEl = carte.querySelector('[data-classe][aria-pressed="true"]'), sxEl = carte.querySelector('.sexe[aria-pressed="true"]'); if (!clEl) return;
  const nom = cpNom(clEl.dataset.classe, sxEl ? sxEl.dataset.sexe : 'm'); if (!nom || !COULEURS_PERSO.fiches.includes(nom)) return;
  bas.dataset.cpAttente = nom; const Z = await cpCharger(nom); if (!Z || !bas.isConnected || bas.querySelector('.cp-bloc') || bas.dataset.cpAttente !== nom) return;
  const looks = bas.querySelector('.looks'); if (looks) looks.hidden = true;   /* (les anciennes apparences ne vont pas aux persos refaits) */
  const bloc = cpBloc(nom, Z); bas.insertBefore(bloc, bas.querySelector('[data-commencer]')); cpApercu(nom, bloc.querySelector('.cp-apercu'));
}
/* ---------- LA VITRINE DE LA PAGE PERSO TOURNE (14/12/2026, « fais en sorte que l'on puisse faire faire des rotations du perso dans la page perso », Mathieu) ----------
   La photo de la fiche reste ; au premier glisser, un petit rendu prend sa place et montre le perso refait tel qu'il est en jeu (tenue, coiffe, cape, couleurs),
   tourne selon le glisser. Le perso est sorti de la scene le temps de chaque image, puis remis a sa place (comme la photo de la fiche, essai-commun.js). */
const CPV = { r: null, cam: null, sc: null };
function cpPersoEnJeu() { let G = null; if (typeof scene === 'undefined') return null; scene.children.forEach((o) => { if (!G && o.visible && o.userData && o.userData.nomSq && o.userData.anim && !o.userData.coequipier) G = o; }); return G; }
function cpVitrineImage(G, can, angle) {
  if (!CPV.r) { CPV.r = new T.WebGLRenderer({ canvas: can, alpha: true, antialias: true }); CPV.r.setClearColor(0x000000, 0); if (typeof rendu !== 'undefined') { CPV.r.outputEncoding = rendu.outputEncoding; CPV.r.toneMapping = rendu.toneMapping; CPV.r.toneMappingExposure = rendu.toneMappingExposure; } CPV.sc = new T.Scene(); CPV.cam = new T.PerspectiveCamera(24, 1, 0.05, 80); }
  const W = can.clientWidth || 300, H = can.clientHeight || 360, dp = window.devicePixelRatio || 1, pr = Math.min(4, dp * (can._k || 1) * (dp >= 2 ? 1 : 2)); CPV.r.setPixelRatio(pr);   /* (27/12/2026, « pourquoi c'est flou a chaque fois ? », Mathieu : la vue etait dessinee en 197 x 236 points puis agrandie de 24 % pour tenir la place de la photo ; elle est dessinee a sa taille a l'ecran, deux fois plus fine) */
  CPV.r.setSize(W, H, false); CPV.cam.aspect = W / H; CPV.cam.updateProjectionMatrix();
  const par = G.parent, pos = G.position.clone(), ry = G.rotation.y; CPV.sc.add(G); const remettre = window.figerPersoPhoto ? figerPersoPhoto(G) : null; G.position.set(0, 0, 0); G.rotation.y = 0; G.updateMatrixWorld(true);   /* (la meme pose que sa photo, 27/12/2026) */
  try { const co = G.userData.coiffeSq, cleC = (co ? co.cle : '') + '|' + W + 'x' + H;
    if (!CPV.cadre || CPV.cadre.g !== G || CPV.cadre.k !== cleC) {   /* (14/12/2026, « ma coiffe depasse un cadre invisible qui coupe l'image », Mathieu : le haut et le bas comptent la coiffe et les pieces, pas seulement les os ; le perso tourne sur lui-meme sans sortir du cadre) */
      let y0 = 1e9, y1 = -1e9, rx = 0; const v = new T.Vector3(); G.traverse((o) => { if (o.isBone) { o.getWorldPosition(v); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); rx = Math.max(rx, Math.hypot(v.x, v.z)); } });
      const hO = y1 - y0; y1 += hO * 0.07;   /* (le haut du crane et les cheveux depassent le dernier os) */
      G.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.visible || o.name === 'contour' || /^lueur_/.test(o.name) || !o.geometry) return; let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); y1 = Math.max(y1, b.max.y); y0 = Math.min(y0, b.min.y); });
      CPV.cadre = { g: G, k: cleC, y0, y1, rx: rx + hO * 0.12 }; }
    G.rotation.y = angle; G.updateMatrixWorld(true); const K = CPV.cadre, t12 = Math.tan(12 * Math.PI / 180), haut = (K.y1 - K.y0) * 1.12, c = new T.Vector3(0, (K.y0 + K.y1) / 2, 0);
    const d = Math.max(haut / (2 * t12), (2 * K.rx * 1.04) / (2 * t12 * CPV.cam.aspect)) + K.rx * 0.3;
    CPV.cam.position.copy(c).add(new T.Vector3(0, 0.12, 1).normalize().multiplyScalar(d)); CPV.cam.lookAt(c); CPV.r.render(CPV.sc, CPV.cam);
  } finally { CPV.sc.remove(G); if (par) par.add(G); G.position.copy(pos); G.rotation.y = ry; if (remettre) remettre(); G.updateMatrixWorld(true); }
}
/* la vue qui tourne prend exactement la place de la photo (27/12/2026 : le perso rapetissait et descendait des qu'on le touchait) : meme hauteur, memes pieds, a l'angle de la photo */
function cpCalerVitrine(can, img) {
  const cadre = (el, H) => { const c = document.createElement('canvas'); c.width = 90; c.height = 216; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(el, 0, 0, 90, 216); const d = x.getImageData(0, 0, 90, 216).data; let a = 216, b = -1; for (let y = 0; y < 216; y++) for (let i = 0; i < 90; i++) if (d[(y * 90 + i) * 4 + 3] > 60) { if (y < a) a = y; b = y; break; } return b < 0 ? null : [a * H / 216, (b + 1) * H / 216]; };
  const H = can.clientHeight, P = img.complete && img.naturalWidth && cadre(img, H), C = cadre(can, H); if (!P || !C || !H) return; const k = Math.max(0.8, Math.min(1.3, (P[1] - P[0]) / (C[1] - C[0]))), m = H / 2;
  can.style.transform = 'translateY(' + (P[1] - (m + (C[1] - m) * k)).toFixed(1) + 'px) scale(' + k.toFixed(3) + ')'; can._k = k; }
function cpVitrineTournante() {
  if (!cpActif()) return; document.querySelectorAll('.fp-perso').forEach((v) => { if (v.dataset.cpTourne) return; const img = v.querySelector('img'); if (!img) return; v.dataset.cpTourne = '1';
    v.style.touchAction = 'pan-y'; v.style.cursor = 'grab'; const aide = document.createElement('span'); aide.className = 'cp-aide-tourne'; aide.textContent = '↔ glisse pour tourner'; v.appendChild(aide);
    let can = null, angle = -0.4;   /* (la vue de la photo de la fiche : de trois quarts) */
    v.addEventListener('pointerdown', (e) => { if (e.target.closest('.cp-btn-fiche')) return; const G = cpPersoEnJeu(); if (!G) return; e.preventDefault(); try { v.setPointerCapture(e.pointerId); } catch (er) { /* rien */ }
      if (!can) { can = document.createElement('canvas'); can.className = 'cp-vitrine'; can._angle = angle; const r = img.getBoundingClientRect(), rv = v.getBoundingClientRect(); can.style.left = (r.left - rv.left) + 'px'; can.style.top = (r.top - rv.top) + 'px'; can.style.width = r.width + 'px'; can.style.height = r.height + 'px'; v.appendChild(can); img.style.visibility = 'hidden'; if (CPV.r) { CPV.r.dispose(); CPV.r.forceContextLoss(); } CPV.r = null; }   /* (un seul petit rendu a la fois : l'ancien est libere) */
      let x0 = e.clientX, attend = false; v.style.cursor = 'grabbing'; aide.remove();
      const dessiner = () => { attend = false; const g = cpPersoEnJeu(); if (g && can.isConnected) cpVitrineImage(g, can, angle); };
      const bouge = (ev) => { angle += (ev.clientX - x0) * 0.014; can._angle = angle; x0 = ev.clientX; if (!attend) { attend = true; requestAnimationFrame(dessiner); } };
      const fin = () => { v.removeEventListener('pointermove', bouge); v.removeEventListener('pointerup', fin); v.style.cursor = 'grab'; };
      v.addEventListener('pointermove', bouge); v.addEventListener('pointerup', fin); dessiner(); if (!can._cale) { can._cale = true; try { cpCalerVitrine(can, img); dessiner(); } catch (er) { console.warn('vitrine calee', er); } } }); }); }
/* les images de la fiche apres un changement de couleur : la photo, la vitrine tournante si elle est ouverte, le rond du haut */
function cpRafraichirFiche() {
  document.querySelectorAll('.fp-perso img').forEach((im) => { try { const src = portraitPerso(); if (src) im.src = src; } catch (e) { /* rien */ } });
  const g = cpPersoEnJeu(); document.querySelectorAll('canvas.cp-vitrine').forEach((can) => { if (g && can.isConnected) cpVitrineImage(g, can, can._angle != null ? can._angle : -0.4); });
  cpTeteFiche(true); if (CLASSES_DESSIN_ICI) cpTeteBouton();
}
/* le rond en haut de la fiche : la tete du perso refait, cadree pour le rond (essai-commun.js, teteRefaiteEssai) */
function cpTeteFiche(force) {
  if (!cpActif() || typeof window.teteRefaiteEssai !== 'function') return; const im = document.querySelector('.fp-tete .fp-mini img'); if (!im) return;
  if (im.dataset.cpTete && !force && im.src === im.dataset.cpTete) return; const src = window.teteRefaiteEssai(); if (!src) return;
  im.src = src; im.dataset.cpTete = src; im.parentElement.classList.add('visage', 'cp-tete');
}
/* sa vignette pendant un combat (26/12/2026 ; sur le compte de Mathieu, CLASSES_DESSIN_ICI ; pour tous le jour ou il le dit : cpActif()) : un perso repeint y montre sa tete a lui, la meme que le rond de la fiche, et plus l'image de sa classe aux couleurs d'origine. La photo se prend une fois, quand le jeu a
   un moment ; pas pendant la rage du Sacrieur (elle est gardee, et le rond de la fiche la reprend) */
function cpTeteCombat() {
  const im = document.getElementById('combat-ico'), P = typeof S_ !== 'undefined' && S_ && S_.perso; if (!im || !CLASSES_DESSIN_ICI || !P || typeof window.teteRefaiteEssai !== 'function' || !Object.keys(P.couleurs || {}).some((k) => k !== 'v')) return;
  if (typeof combat !== 'undefined' && combat && combat.sacriE > 1) return; const src = window.teteRefaiteEssai(); if (src && im.src !== src) im.src = src;
}
document.addEventListener('DOMContentLoaded', () => { const im = document.getElementById('combat-ico'); if (!im || !CLASSES_DESSIN_ICI) return; let t = 0;
  new MutationObserver(() => { if (t || /^data:/.test(im.src)) return; t = (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => { t = 0; try { cpTeteCombat(); } catch (e) { console.warn('vignette de combat', e); } }, { timeout: 1500 }); }).observe(im, { attributes: true, attributeFilter: ['src'] }); });
/* le bouton « Perso » de la barre du bas (26/12/2026 ; sur le compte de Mathieu, CLASSES_DESSIN_ICI) : sa tete a lui, avec sa coiffe et ses couleurs, la meme photo que le rond de la fiche et la vignette de combat.
   js/25-interface.js demande l'image a chaque rafraichissement : ici on rend celle qui est deja prise. Une nouvelle photo seulement quand la classe, la coiffe ou les couleurs changent, une fois le modele
   tranquille depuis 1,2 s (coiffe et couleurs posees), hors combat ; en attendant, l'ancienne tete reste, donc rien ne clignote. */
const CPB = { cle: '', src: null, t: 0 };
const cpCleTete = () => { const P = typeof S_ !== 'undefined' && S_ && S_.perso, G = P && cpPersoEnJeu(); if (!G || G.userData.nomSq !== cpNom(P.classe, P.sexe)) return ''; const co = G.userData.coiffeSq; if (((S_.equip || {}).coiffe) && !co && !(G.userData.coiffeInfo || {}).absente) return ''; return G.userData.nomSq + '|' + (co ? co.cle : '') + '|' + JSON.stringify(P.couleurs || {}); };
function cpTeteBouton() {
  const im = document.getElementById('perso-ico'), P = typeof S_ !== 'undefined' && S_ && S_.perso; if (!im || !P || typeof window.teteRefaiteEssai !== 'function') return null;
  const enCombat = typeof combat !== 'undefined' && !!combat, cle = enCombat ? '' : cpCleTete(); if (CPB.src && CPB.cle.split('|')[0] !== cpNom(P.classe, P.sexe)) CPB.src = null;   /* (une autre classe, dans le mode test : jamais la tete d'un autre) */
  if (cle && cle !== CPB.cle && !CPB.t) CPB.t = setTimeout(() => { (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => { CPB.t = 0; if (typeof combat !== 'undefined' && combat) return; const k = cpCleTete(); if (k === cle) { const src = window.teteRefaiteEssai(); if (src) { CPB.src = src; CPB.cle = k; } else return; } rendreHaut(); }, { timeout: 2000 }); }, 1200);
  im.classList.toggle('tete', !!CPB.src); return CPB.src;
}
/* ---------- UN CHANGEMENT GRATUIT POUR LES PERSOS DEJA CREES (14/12/2026, « pour ceux qui ont deja un perso comme moi ; on a le droit de changer la couleur
   une fois pour ceux qui ont deja cree, et apres avoir choisi la couleur a la creation on ne peut plus la changer ; plus tard une boutique », Mathieu) ----------
   Un bouton dans la vitrine de la fiche du perso, tant que S_.perso.couleursFaites n'est pas pose (pose a la creation ou a ce changement). Hors mode test. */
const CP_FAIT = 2; /* (31/12/2026 : le bouton gratuit etait reste sans limite pour tous, a cote de la potion a 60 pepites. Une seule fois par perso, comme prevu ; 2 et non 1 : ceux d'avant la 1.7.0 ont tous une fois offerte, pour les nouvelles tetes et tenues) */
const CP_ILLIMITE = () => compteMoi();   /* (14/12/2026, « remets-moi le fait de pouvoir modifier ma couleur comme je veux », Mathieu : sans limite sur son compte, pour ses essais ; a la sortie pour les joueurs, false : une seule fois) */
const cpPeutChanger = () => cpActif() && typeof S_ !== 'undefined' && S_ && S_.perso && (CP.potion || CP_ILLIMITE() || (S_.perso.couleursFaites || 0) < CP_FAIT) && (!(typeof MODE_TEST !== 'undefined' && MODE_TEST) || CP_MODELES[cpNom(S_.perso.classe, S_.perso.sexe)]) && COULEURS_PERSO.fiches.includes(cpNom(S_.perso.classe, S_.perso.sexe));   /* (les classes nouvelles s'essaient en mode test, ou rien n'est garde) */
function cpBoutonFiche() { if (!cpPeutChanger()) return; document.querySelectorAll('.fp-perso').forEach((v) => { if (v.querySelector('.cp-btn-fiche')) return;
  const b = document.createElement('span'); b.className = 'cp-btn-fiche'; b.setAttribute('role', 'button'); const quoi = window.csRangs && csRangs(cpNom(S_.perso.classe, S_.perso.sexe), null) ? 'Changer l\'allure' : 'Changer les couleurs'; b.textContent = quoi + (CP_ILLIMITE() ? '' : ' (une fois)');
  b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); cpOuvrirChangement(); }); v.appendChild(b); }); }
async function cpOuvrirChangement() {
  if (!cpPeutChanger() || document.querySelector('.cp-calque')) return; const potion = !!CP.potion; CP.potion = false; /* (une Potion de couleur, 29zzzs : bue seulement a la validation) */ const nom = cpNom(S_.perso.classe, S_.perso.sexe), Z = await cpCharger(nom); if (!Z) return;
  CP.choix[nom] = cpChoix(nom, S_.perso.couleurs); CP.zone = null; const allure = !!(window.csRangs && csRangs(nom, null)), valider = allure ? 'Valider' : 'Valider mes couleurs';   /* (sa tete et sa tenue aussi, 29zzzzzj) */
  const k = document.createElement('div'); k.className = 'cp-calque';
  k.innerHTML = '<div class="cp-boite"><p class="cp-gros">' + (allure ? 'L\'allure de ' : 'Les couleurs de ') + echapper(S_.perso.nom || 'ton perso') + '</p><p class="cp-note">' + (potion ? 'La potion est bue seulement quand tu valides.' : CP_ILLIMITE() ? 'Compte admin : tu peux les changer autant que tu veux.' : 'Gratuit une seule fois. Ensuite, il faudra une Potion de couleur (boutique de Pépito).') + '</p><div class="cp-ici"></div><div class="cp-boutons"><span class="cp-mini cp-ok" role="button" data-cp-v="ok">' + valider + '</span><span class="cp-mini" role="button" data-cp-v="non">Annuler</span></div></div>';
  document.body.appendChild(k); const bloc = cpBloc(nom, Z); const t = bloc.querySelector('.cp-titre'); if (t) t.remove(); k.querySelector('.cp-ici').appendChild(bloc); cpApercu(nom, bloc.querySelector('.cp-apercu'));
  k.addEventListener('click', (e) => { const a = e.target.closest('[data-cp-v]'); if (!a) { if (e.target === k) k.remove(); return; } const v = a.dataset.cpV, bas = k.querySelector('.cp-boutons');
    if (v === 'non') { k.remove(); return; }
    if (v === 'ok' && (potion || !CP_ILLIMITE())) { bas.innerHTML = '<span class="cp-note">' + (potion ? 'Sûr ? La potion sera bue.' : 'Sûr ? Ensuite, il faudra une potion.') + '</span><span class="cp-mini cp-ok" role="button" data-cp-v="oui">Oui, je valide</span><span class="cp-mini" role="button" data-cp-v="retour">Non</span>'; return; }
    if (v === 'retour') { bas.innerHTML = '<span class="cp-mini cp-ok" role="button" data-cp-v="ok">' + valider + '</span><span class="cp-mini" role="button" data-cp-v="non">Annuler</span>'; return; }
    if (v === 'oui' || (v === 'ok' && CP_ILLIMITE())) {   /* (sans limite : pas de question) */
      if (potion) { if (!ppStock('couleur')) { k.remove(); return; } ppBue('couleur'); }
      const c = Object.assign({}, CP.choix[nom] || {}, cpMarque(nom)); S_.perso.couleurs = c; S_.perso.couleursFaites = CP_FAIT; sauver();
      try { const L = JSON.parse(localStorage.getItem('ferme-portraits-refaits') || '{}') || {}; Object.keys(L).forEach((x) => { if (x.split('|')[0] === nom) delete L[x]; }); localStorage.setItem('ferme-portraits-refaits', JSON.stringify(L)); } catch (er) { /* rien */ }   /* (les cartes « Tes parties » reprennent une photo) */
      const ps = []; if (typeof scene !== 'undefined') scene.children.forEach((o) => { if (o.userData && o.userData.nomSq === nom && o.userData.anim) ps.push(Promise.resolve(window.csChanger && csChanger(nom, o, c)).then(() => couleursPerso.habiller(o, nom, c))); });
      Promise.all(ps).then(() => setTimeout(cpRafraichirFiche, 60));   /* (14/12/2026, « quand on change la couleur il faudrait que ca mette a jour l'image du perso dans la fiche », Mathieu) */
      k.remove(); if (potion && modaleOuverte === 'boutique') ouvrirBoutique(); if (!CP_ILLIMITE()) document.querySelectorAll('.cp-btn-fiche').forEach((b) => b.remove()); toast(allure ? 'C\'est enregistré.' : 'Couleurs enregistrées.', 'or'); } });
}
document.addEventListener('DOMContentLoaded', () => { const a = document.getElementById('accueil'); if (!a || !cpActif()) return;
  new MutationObserver(() => { cpHabillerCreation(); }).observe(a, { childList: true, subtree: true }); cpHabillerCreation(); });
document.addEventListener('DOMContentLoaded', () => { if (!cpActif()) return; let t = 0; new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; cpBoutonFiche(); cpVitrineTournante(); cpTeteFiche(); if (CLASSES_DESSIN_ICI) cpTeteBouton(); }, 120); }).observe(document.body, { childList: true, subtree: true }); });
if (cpActif()) document.documentElement.classList.add('ap-ici');   /* (les retouches d'ecran reservees au compte de Mathieu) */
document.head.insertAdjacentHTML('beforeend', '<style id="style-couleurs-perso">'
  + '.cp-bloc{flex:1 1 100%;margin:4px 0 12px;padding:12px 14px;border-radius:16px;background:rgba(20,12,6,.45);border:2px solid rgba(217,185,138,.35)} .cp-titre{margin:0 0 8px;font:800 .95rem var(--f-titre);color:#f6d58e}'
  + '.cp-corps{display:flex;gap:14px;align-items:flex-start} .cp-apercu{flex:none;width:190px;height:240px;border-radius:12px;background:radial-gradient(circle at 50% 60%,#3d5a7a,#16243a 75%);overflow:hidden} .cp-canvas{width:190px;height:240px;display:block}'
  + '.cp-reglages{flex:1;min-width:0} .cp-zones{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px} .cp-zone{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:2px solid transparent;cursor:pointer;font:700 .8rem var(--f-texte);color:#f1dcb6}'
  + '.cp-zone i{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.7);display:inline-block} .cp-zone.choisie{border-color:#f6b73c;background:rgba(246,183,60,.18)}'
  + '.cp-palette{display:grid;gap:8px;max-width:440px} .cp-carre{position:relative;height:120px;border-radius:10px;cursor:crosshair;touch-action:none} .cp-teinte{position:relative;height:16px;border-radius:8px;cursor:pointer;touch-action:none;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}'
  + '.cp-curseur{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #000;pointer-events:none} .cp-curseur-t{position:absolute;top:-3px;width:8px;height:22px;margin-left:-4px;border-radius:4px;background:#fff;box-shadow:0 0 0 1px #000;pointer-events:none}'
  + '.cp-code{display:flex;gap:6px;align-items:center;margin-top:10px} .cp-hex{flex:0 0 104px!important;width:104px!important;min-width:0!important;padding:6px 8px;border-radius:8px;border:2px solid rgba(217,185,138,.5);background:#1d140c;color:#fff;font:700 .9rem monospace}'
  + '.cp-mini{padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.1);cursor:pointer;font:700 .78rem var(--f-texte);color:#f1dcb6} .cp-mini:hover,.cp-zone:hover{background:rgba(255,255,255,.18)}'
  + '.cp-aide{margin:8px 0 0;font:600 .74rem var(--f-texte);color:#d9c39b;opacity:.85}'
  + '.cp-vitrine{position:absolute;z-index:3;pointer-events:none} .cp-aide-tourne{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:4;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;font:700 .66rem var(--f-texte);pointer-events:none;white-space:nowrap}'
  + '#carte .fp-mini.cp-tete img, #carte.fiche-a .fp-mini.visage.cp-tete img{width:100%;height:100%;object-fit:cover;object-position:50% 50%;align-self:center}'
  + 'html.ap-ici #modale .carte:has([data-relique-retour]) .act-bas{position:static;margin-top:10px;padding:0;border:0;background:none} html.ap-ici [data-relique-retour]{padding:6px 14px!important;font-size:.8rem!important;min-height:0!important}'   /* (14/12/2026, « reduis la taille du bouton pour que ca ne depasse pas », Mathieu : fenetre de la relique, sur son compte) */
  + '.fp-perso{position:relative} .cp-btn-fiche{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:5;white-space:nowrap;padding:5px 12px;border-radius:999px;background:linear-gradient(#ffd56a,#f2a72c);color:#3a2306;font:800 .74rem var(--f-texte);cursor:pointer;box-shadow:0 2px 0 #9a5d12}'
  + '.cp-calque{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(8,6,4,.62)} .cp-boite{width:min(760px,94vw);max-height:92vh;overflow:auto;padding:16px 18px;border-radius:18px;background:#3a2615;border:3px solid #d9b98a;box-shadow:0 12px 40px rgba(0,0,0,.5)}'
  + '.cp-gros{margin:0 0 4px;font:800 1.15rem var(--f-titre);color:#f6d58e} .cp-note{margin:0 0 8px;font:700 .8rem var(--f-texte);color:#f1dcb6} .cp-boutons{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap} .cp-ok{background:linear-gradient(#ffd56a,#f2a72c);color:#3a2306}'
  /* (26/12/2026) les parties rangees par groupe ; au telephone, le perso et la palette cote a cote, les parties dessous : on voit la couleur changer sans remonter */
  + '.cp-groupe>div{display:flex;flex-wrap:wrap;gap:6px} .cp-range .cp-zones{display:grid;gap:8px} .cp-range .cp-groupe{display:flex;gap:10px;align-items:flex-start} .cp-range .cp-groupe>div{flex:1;min-width:0;display:block;text-wrap:balance;margin-bottom:-6px} .cp-range .cp-zone{margin:0 6px 6px 0} .cp-boite:has(.cp-range){width:min(880px,94vw)} .cp-range .cp-palette{max-width:none} .cp-range .cp-groupe>b{flex:0 0 84px;font:800 .82rem/29px var(--f-titre);color:#f6d58e} .cp-zone{white-space:nowrap} .cp-aide{text-wrap:pretty} .cp-aide span{display:block}'
  + '.cp-range .cp-apercu,.cp-range .cp-canvas{width:236px;height:298px}'
  + '@media (max-width:600px){.cp-corps{flex-direction:column;align-items:center} .cp-bloc.cp-range{padding:10px} .cp-range .cp-corps{display:grid;grid-template-columns:128px minmax(0,1fr);gap:10px;align-items:start} .cp-range .cp-reglages{display:contents} .cp-range .cp-apercu,.cp-range .cp-canvas{width:128px;height:162px}'
  + '.cp-range .cp-palette{grid-column:2;grid-row:1;align-content:space-between;height:162px} .cp-range .cp-carre{height:132px} .cp-range .cp-code{grid-column:1/-1;grid-row:2;margin:0} .cp-range .cp-zones{grid-column:1/-1;grid-row:3;margin:0} .cp-range .cp-aide{grid-column:1/-1;margin:0} .cp-range .cp-groupe{display:block} .cp-range .cp-groupe>b{display:block;line-height:1.3;margin-bottom:5px} .cp-range .cp-zone{padding:5px 9px}'
  + '.cp-calque .cp-boite{padding:14px 10px} .cp-calque .cp-boutons{justify-content:center}}'
  + '</style>');
