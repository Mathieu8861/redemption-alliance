/* L'ENUTROF DU DESSIN (24/12/2026, « ok pour l'enutrof femme, fait la meme en version homme », « tu peux animer les deux », Mathieu) : ce qu'il faut en plus de
   essai-enutrof.js pour le jouer. Charge seulement quand window.ENU_DESSIN est vrai (faux par defaut) : aucun joueur ne telecharge ce fichier ni ses modeles.
   - ses matieres : une petite palette de couleurs franches a quatre tons (ombre forte, ombre, lumiere, eclat) et un trait d'encre deja dans le fichier ;
   - ses pieces (blender/enutrof-dessin/animer.py) : le coffre au dos, TOUJOURS visible (il recule de l'epaisseur du tissu sous une cape), les cheveux (ranges
     sous une coiffe), la pioche, aux couleurs de l'arme portee ;
   - ses tenues (blender/enutrof-dessin/tenues-jeu.py) : un fichier par coiffe et par cape, taille pour lui ou pour elle ; la cape suit six os animes dans
     chaque geste (blender/enutrof-dessin/cape.py), aucun calcul de tissu dans le jeu. */
window.enuDessin = window.enuDessin || (() => {
  const DOS = 'assets/modeles/essais/persos/enu-dessin/';
  /* les tenues faites pour lui et elle ; les autres panoplies : aucune piece montree, ses cheveux restent visibles */
  const FAITES = { coiffe: ['bouftou', 'bwork', 'chafer', 'dragoncochon', 'kanniboul', 'p12couvd', 'tortue', 'arakne', 'crachopaud', 'croquevase', 'leg-croc', 'leg-bworker', 'appcouronne',
    'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'ecorce', 'p12mechd', 'apphaut', 'appflammes', 'bonnetnoel', 'apppirate', 'apptofu', 'leg-chafer', 'leg-cochon', 'leg-craq', 'leg-royal', 'appaureole', 'appbob', 'apppepito', 'appsorcier', 'apptoque', 'leg-docteur', 'labo-viseur', 'lucane', 'moissonneuse', 'lumignon', 'appbandeau'],   /* (les trois dernieres : le donjon de l'Ambre, 29/12/2026) */
    cape: ['bouftou', 'bwork', 'chafer', 'dragoncochon', 'kanniboul', 'p12couvD', 'tortue', 'arakne', 'crachopaud', 'croquevase', 'caperoyale', 'capenuit',
    'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'ecorce', 'p12mechD', 'labo', 'capefeu', 'capegivre', 'capepirate', 'capeplumes', 'lucane', 'moissonneuse', 'lumignon', 'capesoie'] };
  const SORTIE = 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
  /* la lumiere vient du haut a gauche de l'ecran, comme pour tout le rendu du jeu (RENDU_B, 27d) : quatre tons a bords nets */
  const TON = 'float kE = dot(normal, uDirB) * 0.5 + 0.5;\n';
  function finir(m, sortie, cle) { m.onBeforeCompile = (sh) => { sh.uniforms.uDirB = RENDU_B.dir; sh.fragmentShader = 'uniform vec3 uDirB;\n' + sh.fragmentShader.replace(SORTIE, TON + sortie); }; m.customProgramCacheKey = () => cle; m.needsUpdate = true; return m; }
  const net = (t) => { if (t && t.encoding !== T.LinearEncoding) { t.encoding = T.LinearEncoding; t.needsUpdate = true; } return t; };
  function palette(map, peau) { net(map); if (map && map.generateMipmaps) { map.generateMipmaps = false; map.minFilter = map.magFilter = T.NearestFilter; map.needsUpdate = true; }
    return finir(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: !!peau, side: T.DoubleSide }),
      /* (26/12/2026, « un peu trop sur les ombrages / contrastes », Mathieu : les memes ombres douces que les autres classes, js/29zzzzq : l'ombre en fondu et proche du ton clair, l'ombre profonde et l'eclat en simple nuance) */
      'vec3 clE = texture2D( map, vec2( vUv.x, 0.625 ) ).rgb, omE = texture2D( map, vec2( vUv.x, 0.375 ) ).rgb;\nvec3 cE = mix( mix( clE, omE, 0.5 ), clE, smoothstep( 0.34, 0.74, kE ) );\ncE = mix( cE, texture2D( map, vec2( vUv.x, 0.125 ) ).rgb, 0.18 * ( 1.0 - smoothstep( 0.08, 0.34, kE ) ) ); cE = mix( cE, texture2D( map, vec2( vUv.x, 0.875 ) ).rgb, 0.2 * smoothstep( 0.86, 0.99, kE ) );\ngl_FragColor = vec4( cE + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-palette-doux'); }
  function image(map, peau) { return finir(new T.MeshToonMaterial({ color: '#ffffff', map: net(map), gradientMap: grad, skinning: !!peau, side: T.DoubleSide }),
    'vec3 oE = mix( vec3( 0.88, 0.86, 0.865 ), vec3( 1.0 ), smoothstep( 0.34, 0.74, kE ) ) * ( 1.0 - 0.09 * ( 1.0 - smoothstep( 0.08, 0.34, kE ) ) );\ngl_FragColor = vec4( diffuseColor.rgb * oE + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-image-doux'); }
  const ENCRE = {}, encre = (peau) => ENCRE[+!!peau] || (ENCRE[+!!peau] = new T.MeshBasicMaterial({ color: '#1c1310', skinning: !!peau, side: T.FrontSide }));   /* (le trait : une coque deja retournee, dans le fichier) */
  const couleurs = (peau) => finir(new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad, skinning: !!peau, side: T.DoubleSide }), 'vec3 oE = mix( vec3( 0.88, 0.86, 0.865 ), vec3( 1.0 ), smoothstep( 0.34, 0.74, kE ) ) * ( 1.0 - 0.09 * ( 1.0 - smoothstep( 0.08, 0.34, kE ) ) );\ngl_FragColor = vec4( diffuseColor.rgb * oE + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-couleurs-doux');   /* (les coiffes basses : peintes par points, coiffes-squelette.js) */
  const lueur = (peau) => finir(new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad, skinning: !!peau, side: T.DoubleSide }), 'gl_FragColor = vec4( diffuseColor.rgb * mix( 0.96, 1.0, kE ) + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-lueur');   /* (« ailes » et « lueur » : la cape du Lumignon, blender/coiffes-ambre/capes.py) */
  const matiere = (nom, map, peau) => (nom === 'couleurs' ? couleurs(peau) : nom === 'ailes' ? Object.assign(couleurs(peau), { transparent: true, opacity: 0.62, depthWrite: false }) : nom === 'lueur' ? lueur(peau) : nom === 'encre' ? encre(peau) : /^image/.test(nom) ? image(map, peau) : palette(map, peau));
  function habiller(x, nom, map) { x.material = matiere(nom, map, x.isSkinnedMesh); x.userData.matPiece = nom; x.castShadow = nom !== 'encre'; x.receiveShadow = false; x.raycast = () => {}; if (x.isSkinnedMesh) x.frustumCulled = false; }

  /* le corps : appele une fois sur le clone (chargerSquelette a remplace les matieres, son nom d'origine est dans matOrig) */
  function corps(G) { let peau = null; const L = { bretelles: [], barbe: [] }; if (typeof cpDetacher === 'function' && window.ENU_DETACHE) cpDetacher(G, ENU_DETACHE);   /* (26/12/2026 : sa pupille, son pantalon, sa ceinture et son epauliere ont leur propre teinte, 29zzx) */
    G.traverse((x) => { if (!x.isSkinnedMesh) return; if (x.name === 'contour') { x.visible = false; return; }
      const nom = x.userData.matOrig || (x.material.map ? 'peau' : 'encre'), quoi = /^bretelles/.test(x.name) ? 'bretelles' : /^barbe/.test(x.name) ? 'barbe' : ''; habiller(x, nom, x.material.map); if (quoi && nom === 'peau') x.userData.matPiece = quoi; if (quoi) L[quoi].push(x); else if (nom !== 'encre' && !peau) peau = x; });
    const an = G.userData.anim; if (an) { an.peau = []; G.traverse((x) => { if (x.isSkinnedMesh && x.name !== 'contour' && x.material.emissive) an.peau.push(x.material); }); }
    G.userData.dessin = L; return peau; }

  /* les pieces : posees dans la pose du modele, chacune accrochee a son os par l'inverse de liaison */
  const OS_PIECES = { coffre: 'mixamorigSpine2', cheveux: 'mixamorigHead', pelle: 'pioche' }, TAILLE_COFFRE = 0.8;   /* (26/12/2026, « reduire la taille de notre coffre sac dans le dos de 20 % », Mathieu : il rapetisse contre le dos, sans s'en decoller) */
  function pieces(G, peau, gl, recul, P_) { const sk = peau.skeleton;
    for (const [n, b0] of Object.entries(OS_PIECES)) { const src = gl.scene.getObjectByName(n), i = sk.bones.findIndex((b) => b.name === b0); if (!src || i < 0) { console.warn('enutrof du dessin : piece ou os manquant', n); continue; }
      const B = n === 'coffre' ? new T.Box3().setFromObject(src) : null, c = B && new T.Vector3((B.min.x + B.max.x) / 2, B.min.y + (B.max.y - B.min.y) * 0.28, B.max.z);
      const pc = src.clone(true), poser = (z) => { const M = new T.Matrix4().copy(sk.boneInverses[i]).multiply(new T.Matrix4().makeTranslation(0, 0, z)); if (c) M.multiply(new T.Matrix4().makeTranslation(c.x, c.y, c.z)).multiply(new T.Matrix4().makeScale(TAILLE_COFFRE, TAILLE_COFFRE, TAILLE_COFFRE)).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z)); return M.multiply(src.matrixWorld); };
      pc.traverse((x) => { if (x.isMesh) { habiller(x, String(x.material.name || 'peau'), x.material.map); if (n === 'pelle') delete x.userData.matPiece; else if (x.userData.matPiece === 'peau') x.userData.matPiece = n; } });   /* (matPiece : ses couleurs a lui, 29zzx, le coffre et les cheveux a part ; la pioche garde celles de l'arme) */ poser(0).decompose(pc.position, pc.quaternion, pc.scale);
      if (n === 'coffre') { pc.userData.pres = pc.position.clone(); pc.userData.loin = new T.Vector3().setFromMatrixPosition(poser(-recul)); }
      if (n === 'pelle') { /* la pointe de la lame et le bas du manche, dans le repere de la piece (l'os « pioche » : le manche le long de y, la lame du cote des x) */
        const inv = new T.Matrix4().compose(pc.position, pc.quaternion, pc.scale), v = new T.Vector3(); let bout = null, bas = 9;
        pc.traverse((x) => { if (!x.isMesh || x.material === encre(false)) return; const A = x.geometry.attributes.position; for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k); const w = v.clone().applyMatrix4(inv); if (!bout || w.x > bout.d) bout = { d: w.x, p: v.clone() }; bas = Math.min(bas, w.y); } });
        pc.userData.bout = bout.p; pc.userData.bas = bas; pc.userData.homme = bout.d > 0.69; }   /* (la pointe : 0,680 chez elle, 0,704 chez lui) */
      pc.name = 'piece-' + n; sk.bones[i].add(pc); P_[n] = pc; }
    return P_; }

  /* UNE PIOCHE PAR PANOPLIE (25/12/2026, « pense a lui creer ses armes en jeu aussi, et l'Enutrof pareil », Mathieu) : tete et manche faits dans blender/armes-classes/pioches.py,
     dans le repere de l'os « pioche » (le poing a l'origine, le manche le long de y, la pointe du cote des x), aux mesures de la pioche d'origine : les mains, les gestes et
     l'appui au sol ne bougent pas. Un fichier par pioche, charge quand elle est portee ; en attendant (ou si le fichier manque), la pioche d'origine prend sa couleur. */
  const PIOCHES = ['base', 'bouftou', 'chafer', 'bwork', 'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'dragoncochon', 'kanniboul', 'tortue', 'ecorce', 'croquevase', 'crachopaud', 'scieur', 'assassin',
    'leg:wawabbit', 'leg:koulosse', 'leg:moon', 'leg:corail', 'leg:dcochon', 'leg:chene', 'leg:ancestral'], DOS_ARMES = 'assets/modeles/essais/persos/armes-classes/', VERSION_ARMES = '3';
  const K_PIOCHE = { h: 1.0355, f: 1 };   /* (la pioche de l'homme est celle de la femme, un peu plus grande : mesure sur les deux pioches d'origine) */
  const NOM_P12 = { couverclard: 'scieur', mechecourte: 'assassin' };   /* (les deux panoplies du palier 12 : le nom de leurs icones) */
  function pioche(pc, couleur, leg, th) { if (!pc) return; th = NOM_P12[th] || th; const D = pc.userData, tour = D.tour = (D.tour || 0) + 1; teindrePioche(pc, couleur, leg);
    if (!D.deBase) D.deBase = { bout: D.bout, bas: D.bas, enfants: pc.children.slice(), seule: pc.isMesh ? pc.geometry : null };
    const rendre = () => { if (D.forme) pc.remove(D.forme); D.forme = null; D.deBase.enfants.forEach((x) => { x.visible = true; }); D.bout = D.deBase.bout; D.bas = D.deBase.bas; };
    if (!PIOCHES.includes(th)) th = 'base'; /* (26/12/2026 : la pioche de depart a son fichier, la foreuse d'un cote et un vrai pic de mineur de l'autre ; « la lame est fine, on dirait plutot une faux », Mathieu) */
    chargerArme('pioche-' + th.replace('leg:', '')).then((gl) => { if (D.tour !== tour) return; const src = gl.scene.getObjectByName('pioche'); if (!src) return; rendre();
      const k = D.homme ? K_PIOCHE.h : K_PIOCHE.f, o = new T.Group(), f = src.clone(true); f.traverse((x) => { if (x.isMesh) { habiller(x, String(x.material.name || 'peau'), x.material.map); delete x.userData.matPiece; } });
      o.name = 'pioche-forme'; o.add(f); pc.updateMatrix(); const inv = pc.matrix.clone().invert(); inv.clone().multiply(new T.Matrix4().makeScale(k, k, k)).decompose(o.position, o.quaternion, o.scale); pc.add(o); D.forme = o; D.deBase.enfants.forEach((x) => { x.visible = false; });
      let bout = null, bas = 9; const v = new T.Vector3(); f.updateMatrixWorld(true);   /* (la pointe et le bas du manche, dans les memes reperes qu'avant) */
      src.updateMatrixWorld(true); src.traverse((x) => { if (!x.isMesh || x.material.name === 'encre') return; const A = x.geometry.attributes.position, nz = A.normalized ? 1 / 32767 : 1; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).multiplyScalar(nz).applyMatrix4(x.matrixWorld).multiplyScalar(k); if (!bout || v.x > bout.x) bout = v.clone(); bas = Math.min(bas, v.y); } });
      D.bout = bout.applyMatrix4(inv); D.bas = bas; }).catch((e) => console.warn('enutrof du dessin : pioche', th, e)); }
  const ARMES = {}, chargerArme = (n) => ARMES[n] || (ARMES[n] = new Promise((ok, ko) => chargeur.load(DOS_ARMES + n + '.glb?v=' + VERSION_ARMES, (gl) => { sansTrait(gl).scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { ARMES[n] = null; throw e; }));
  /* la pioche d'origine aux couleurs de l'arme portee : le fer de la palette change, ses quatre tons gardent leur ecart ; une arme legendaire a le bois sombre */
  const PAL = {};
  function teindrePioche(pc, couleur, leg) { if (!pc) return; const cle = (couleur || '') + (leg ? '|leg' : '');
    pc.traverse((x) => { if (!x.isMesh || !x.material.map || (pc.userData.forme && x.parent && pc.userData.forme.getObjectById(x.id))) return; const m0 = x.userData.map0 || (x.userData.map0 = x.material.map); if (!cle) { if (x.material.map !== m0) { x.material.map = m0; } return; }
      if (!PAL[cle]) { const im = m0.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height), d = D.data, W = c.width;
        const teindre = (hex, but) => { const h = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)), r = Math.floor(c.height * 0.625), b = new T.Color(but); const but255 = [b.r * 255, b.g * 255, b.b * 255];
          for (let u = 0; u < W; u++) { const o = (r * W + u) * 4; if (Math.abs(d[o] - h[0]) + Math.abs(d[o + 1] - h[1]) + Math.abs(d[o + 2] - h[2]) > 6) continue; const base = [d[o], d[o + 1], d[o + 2]];
            for (let y = 0; y < c.height; y++) { const q = (y * W + u) * 4; for (let k = 0; k < 3; k++) d[q + k] = Math.max(0, Math.min(255, Math.round(but255[k] * d[q + k] / Math.max(1, base[k])))); } } };
        if (couleur) { teindre('#94a3b0', couleur); teindre('#4c5661', '#' + new T.Color(couleur).multiplyScalar(0.55).getHexString()); } if (leg) teindre('#8c4427', '#4a2c1a');
        g.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = false; t.encoding = T.LinearEncoding; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; PAL[cle] = t; }
      x.material.map = PAL[cle]; }); }

  /* les tenues : une coiffe et une cape a la fois, chargees quand elles sont portees */
  const VERSION_ENU = '20261227a'; /* (la version de ses modeles et de ses tenues, a changer quand l'un d'eux est refait : jamais VERSION_MODELES) */ const FICHIERS = {}, charger = (url) => FICHIERS[url] || (FICHIERS[url] = new Promise((ok, ko) => chargeur.load(url + '?v=' + VERSION_ENU, (gl) => { sansTrait(gl).scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { FICHIERS[url] = null; throw e; }));
  const TOUR = { coiffe: 0, cape: 0 };
  /* SES CHEVEUX SOUS UNE COIFFE (27/12/2026, « la coiffe retire une partie des cheveux, je veux que ce soit clean », Mathieu) : sa chevelure etait cachee des qu'une coiffe arrivait, il n'en restait
     qu'un bout taille pour le bob, dans le fichier de la coiffe : elle avait l'air chauve. Ce bout s'en va (les derniers points de l'aplat, tous de la couleur des cheveux) et sa vraie chevelure
     reste, resserree sous la coiffe (sousCoiffe, coiffes-squelette.js). Les oreilles de Wabbit, l'aureole et les lunettes portent deja la chevelure entiere ; lui, sous la laine du Bouftou, le morceau taille pour elle est plus beau. */
  const entiere = (sq, cle) => /^(wabbit|appaureole|leg-docteur)$/.test(cle) || (sq === 'enuDH' && cle === 'bouftou'), CRANES = { enuDF: { c: [0, -0.05, 1.06], r: [0.27, 0.27, 0.25] }, enuDH: { c: [0, -0.06, 1.12], r: [0.28, 0.29, 0.25] } };
  function oterReste(x) { const g = x.geometry, uv = g.attributes.uv, n = uv.count; let k = n; while (k > 0 && Math.abs(uv.getX(k - 1) - uv.getX(n - 1)) < 1e-6) k--; if (n - k < 400) return;
    const I = Array.from(g.index.array), J = []; for (let t = 0; t < I.length; t += 3) if (I[t] < k) J.push(I[t], I[t + 1], I[t + 2]); if (!J.length) { x.visible = false; x.userData.horsCarte = true; return; }
    const h = new T.BufferGeometry(); Object.entries(g.attributes).forEach(([a, b]) => h.setAttribute(a, b)); h.setIndex(J); x.geometry = h; }
  /* (27/12/2026, « la coiffe sur l'enu n'est pas tres adaptee », Mathieu : etroites, hautes et droites, la carapace en oeuf.) Comme sur les huit persos refaits (CS_TETE, CS_LARGE) : un peu plus larges que la tete, enfoncees, penchees vers la nuque.
     [largeur, hauteur, profondeur, montee en metres, avance en metres, bascule vers la nuque en degres], autour du milieu du bord (c) ; « tout » sert a celles qui n'ont pas leur ligne. */
  const POSE_2 = { tout: [1.09, 1.04, 1.07, -0.06, 0, 6], tortue: [1.2, 0.85, 1.18, -0.07, 0.01, 6], craqueleur: [1.06, 1, 1.04, -0.02, 0.03, 3], bwork: [1.1, 1.05, 1.08, -0.048, 0, 6], dragoncochon: [1.1, 1.06, 1.08, -0.046, 0, 6], wabbit: [1, 1, 1, 0, 0, 0], appaureole: [1, 1, 1, 0, 0, 0], 'leg-docteur': [1, 1, 1, 0, 0, 0], 'labo-viseur': [1.06, 0.82, 1.06, -0.045, 0, 6] };   /* (oreilles, aureole, lunettes : a leur place d'avant) */
  const POSE = window.ENU_POSE || (window.ENU_POSE = { enuDF: Object.assign({ c: [0, 1.105, -0.05] }, POSE_2), enuDH: Object.assign({ c: [0, 1.13, -0.06] }, POSE_2) });
  /* LE NID DU TOFU (27/12/2026, « ca lui scalpe le haut de son crane », Mathieu) : pose SUR ses cheveux (sur son crane a lui), plus petit, au lieu d'un disque au ras du front. [taille, hauteur du dessous du nid, avance, bascule], c : le dessous du nid dans son fichier */
  const NID = window.NID_ENU || { enuDF: { q: [0.52, 1.5, 0.02, 4], c: [0, 1.097, 0.02] }, enuDH: { q: [0.52, 1.36, -0.05, 4], c: [0, 1.141, 0.02] } }, surTete = (cle) => cle === 'apptofu';
  const poseCoiffe = (sq, cle) => { if (surTete(cle)) { const { q: [k, y, z, a], c } = NID[sq] || NID.enuDF, M4 = () => new T.Matrix4(); return M4().makeTranslation(0, y, z).multiply(M4().makeRotationX(-a * Math.PI / 180)).multiply(M4().makeScale(k, k, k)).multiply(M4().makeTranslation(-c[0], -c[1], -c[2])); }
    const q = POSE[sq] || POSE.enuDF, [l, h, p, y, z, a] = q[cle] || q.tout, c = q.c, M4 = () => new T.Matrix4(); return M4().makeTranslation(c[0], c[1] + y, c[2] + z).multiply(M4().makeRotationX(-a * Math.PI / 180)).multiply(M4().makeScale(l, h, p)).multiply(M4().makeTranslation(-c[0], -c[1], -c[2])); };
  function ranger(G, peau, sq, P_) { const D = G.userData, c = D.coiffeSq, ch = P_.cheveux; if (!ch || D.rangePour === c || !(window.coiffesSquelette && coiffesSquelette.sousCoiffe)) return; D.rangePour = c;
    const sk = peau.skeleton, i = sk.bones.findIndex((b) => b.name === 'mixamorigHead'), sous = c && !entiere(sq, c.cle), h = sous && HAUSSE[c.cle], o = h && c.objet, garde = o && [o.position.clone(), o.quaternion.clone(), o.scale.clone()];
    if (o) { o.updateMatrix(); new T.Matrix4().copy(sk.boneInverses[i]).multiply(new T.Matrix4().makeTranslation(0, -h, 0)).multiply(sk.boneInverses[i].clone().invert()).multiply(o.matrix).decompose(o.position, o.quaternion, o.scale); }   /* (casque hausse : les cheveux se rangent comme s'il etait a sa place d'origine, sinon une meche a moitie rentree s'etire en triangle noir derriere l'oreille) */
    try { coiffesSquelette.sousCoiffe(ch, peau, CRANES[sq] || CRANES.enuDF, sous && !surTete(c.cle) ? c.objet : null, sk.boneInverses[i], c ? c.cle : ''); } catch (e) { console.warn('enutrof du dessin : cheveux', e); } if (o) { o.position.copy(garde[0]); o.quaternion.copy(garde[1]); o.scale.copy(garde[2]); } D.cheveuxSous = sous; }
  /* (29/12/2026, le chapeau de paille de la Moissonneuse : son bord large passait a cote du coffre de l'Enutrof puis entrait par le flanc ; derriere, il s'arrete a plat contre la face du coffre
     (a 0,58 a 0,66 derriere la tete, mesure par traces/ambre/coiffes/mesure-coffre.py) en remontant un peu ; la calotte, plus etroite que 0,80, ne bouge pas) */
  const RELEVE = { moissonneuse: 0.6 }, RELEVES = new WeakMap(); const HAUSSE = { lucane: 0.09, moissonneuse: 0.06, lumignon: 0.09 };   /* (HAUSSE, en metres : le bord de ces trois coiffes lui cachait les yeux ; au ras des sourcils, les yeux en entier, mesure sur l'homme et la femme) */
  const relever = (x, z0) => { const g0 = x.geometry; let g = RELEVES.get(g0); if (!g) { g = g0.clone(); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), e = -P.getZ(i) - z0, w = Math.min(1, Math.max(0, (Math.hypot(X, P.getZ(i)) - 0.8) / 0.08)); if (e <= 0 || !w || Y > 0.2) continue; P.setXYZ(i, X, Y + w * e * 0.3, -z0 - e * (1 - w * 0.94)); } g.computeBoundingSphere(); RELEVES.set(g0, g); } x.geometry = g; };
  async function porter(G, peau, sq, quoi, cle) { const ch = quoi + 'Sq', D = G.userData, mien = D['tour_' + quoi] = ++TOUR[quoi];
    if (!cle || !FAITES[quoi].includes(cle)) { retirer(G, quoi); D[quoi + 'Info'] = { absente: !!cle, cle: cle || '' }; if (cle && quoi === 'cape') D.capeSq = { pano: cle, absente: true, objets: [] }; return; }
    let gl; const nb = quoi === 'coiffe' && window.coiffesSquelette && coiffesSquelette.basse ? await coiffesSquelette.basse(cle) : null; try { gl = nb ? null : await charger(DOS + sq + '-' + quoi + '-' + cle + '.glb'); } catch (e) { console.warn('enutrof du dessin : tenue', cle, e); D[quoi + 'Info'] = { absente: true, cle }; return; }
    if (D['tour_' + quoi] !== mien) return; retirer(G, quoi); const sk = peau.skeleton, objets = [];
    if (quoi === 'coiffe') { const src = nb || gl.scene.getObjectByName('coiffe'), i = sk.bones.findIndex((b) => b.name === 'mixamorigHead'), o = src.clone(true), seul = !entiere(sq, cle) && window.coiffesSquelette && coiffesSquelette.sousCoiffe; o.traverse((x) => { if (x.isMesh && nb && RELEVE[cle]) relever(x, RELEVE[cle]); if (x.isMesh && seul && x.material.name === 'aplat') oterReste(x); if (x.isMesh) habiller(x, nb ? 'couleurs' : String(x.material.name), x.material.map); });
      new T.Matrix4().copy(sk.boneInverses[i]).multiply(new T.Matrix4().makeTranslation(0, HAUSSE[cle] || 0, 0)).multiply(poseCoiffe(sq, nb ? 'bwork' : cle)).multiply(nb ? coiffesSquelette.placeBasse(sq) : new T.Matrix4()).multiply(src.matrixWorld).decompose(o.position, o.quaternion, o.scale); o.name = 'enu-coiffe'; sk.bones[i].add(o); objets.push(o); D.coiffeSq = { cle, objet: o, objets }; if (cle === 'leg-croc' && window.CROCA_V3) CROCA_V3.suivre(G); }
    else { const parNom = {}; sk.bones.forEach((b) => { parNom[b.name] = b; });
      gl.scene.traverse((x) => { if (!x.isSkinnedMesh) return; const os = x.skeleton.bones.map((b) => parNom[b.name] || parNom['mixamorig' + b.name]); if (os.some((b) => !b)) { console.warn('enutrof du dessin : os de cape manquant', cle); return; }
        const o = new T.SkinnedMesh(x.geometry, x.material); o.name = 'enu-cape'; habiller(o, String(x.material.name), x.material.map); o.bind(new T.Skeleton(os, x.skeleton.boneInverses), x.bindMatrix); peau.parent.add(o); objets.push(o); }); D.capeSq = { pano: cle, objets }; }
    if (D.teindre) D.teindre(); D[quoi + 'Info'] = { cle }; const an = D.anim; if (an) objets.forEach((r) => r.traverse((x) => { if (x.isMesh && x.material.emissive) an.peau.push(x.material); })); }
  function retirer(G, quoi) { const s = G.userData[quoi + 'Sq']; if (s) (s.objets || []).forEach((o) => { if (o.parent) o.parent.remove(o); const an = G.userData.anim; if (an) o.traverse((x) => { if (x.isMesh) an.peau = an.peau.filter((m) => m !== x.material); }); }); G.userData[quoi + 'Sq'] = null; }

  /* a chaque image : la coiffe et la cape suivent l'equipement (ou les habits d'apparat), et chaque piece prend sa place */
  /* un habit d'apparat (skin) pas encore fait pour lui laisse voir la coiffe ou la cape vraiment portee, plutot que rien */
  const COURT = { coiffe: { couverclard: 'p12couvd', mechecourte: 'p12mechd' }, cape: { couverclard: 'p12couvD', mechecourte: 'p12mechD' } };
  const choisir = (quoi, L) => { L = L.filter(Boolean).map((c) => COURT[quoi][c] || c); return L.find((c) => FAITES[quoi].includes(c)) || L[0] || ''; };
  function maj(G, peau, sq, P_) { if (typeof S_ === 'undefined' || !S_) return; const eq = S_.equip || {}, D = G.userData;
    const coiffe = choisir('coiffe', [typeof window.apparatCoiffe === 'function' && window.apparatCoiffe(), window.coiffesSquelette && coiffesSquelette.cleEquip(eq.coiffe)]), p0 = eq.cape ? ((window.lookPiece && window.lookPiece(eq.cape)) || String(eq.cape).replace(/-cape.*$/, '')) : '';
    const cape = choisir('cape', [typeof window.apparatCape === 'function' && window.apparatCape(), p0 && typeof window.lookP12 === 'function' && window.lookP12(p0, 'cape'), p0]);
    /* (le Couverclard : son nom court n'existe que quand le palier 12 est charge) */
    if (D.coiffeVoulue !== coiffe) { D.coiffeVoulue = coiffe; porter(G, peau, sq, 'coiffe', coiffe); }
    if (D.capeVoulue !== cape) { D.capeVoulue = cape; porter(G, peau, sq, 'cape', cape); }
    const aCoiffe = !!D.coiffeSq, aCape = !!(D.capeSq && D.capeSq.objets.length), L = D.dessin;
    ranger(G, peau, sq, P_); if (P_.cheveux) P_.cheveux.visible = !aCoiffe || !!D.cheveuxSous; if (P_.coffre) P_.coffre.position.copy(aCape ? P_.coffre.userData.loin : P_.coffre.userData.pres);
    L.bretelles.forEach((x) => { x.visible = !aCape; }); L.barbe.forEach((x) => { x.visible = !aCape; }); }   /* (sous une cape : les bretelles et la barbe taillees avec elle) */
  /* LA PIOCHE PENDANT UN FONDU (le repos vers la marche, un coup vers le repos) : ses os se melangent un par un, et le manche, au bout de la chaine, partait en grand
     cercle devant le visage. Le temps du fondu, le manche va tout droit de la ou il etait a la ou le nouveau geste le veut, et il se tourne sur lui-meme en meme temps */
  const CHAINE = ['racine', 'mixamorigHips', 'mixamorigSpine', 'mixamorigSpine1', 'mixamorigSpine2', 'mixamorigRightShoulder', 'mixamorigRightArm', 'mixamorigRightForeArm', 'mixamorigRightHand', 'pioche'];
  const HAUT = new T.Vector3(0, 1, 0), Q = () => new T.Quaternion();
  function tenir(G, an) { const D = G.userData, M = D.manche || (D.manche = { cour: null, q: null, q0: null, os: CHAINE.map((n) => G.getObjectByName(n)), voies: {} }), a = an && an.A[an.cour], pi = M.os[M.os.length - 1]; if (!a || !pi || M.os.some((b) => !b)) return;
    if (M.cour !== an.cour) { M.cour = an.cour; M.q0 = M.q && M.q.clone(); }
    const w = a.getEffectiveWeight(), mere = Q(); for (let k = 0; k < M.os.length - 1; k++) mere.multiply(M.os[k].quaternion);
    if (w < 0.999 && M.q0) { const V = M.voies[an.cour] || (M.voies[an.cour] = CHAINE.map((n) => { const t = a.getClip().tracks.find((x) => x.name === n + '.quaternion'); return t ? t.createInterpolant(new Float32Array(4)) : null; }));
      const but = Q(); V.forEach((v, k) => { but.multiply(v ? Q().fromArray(v.evaluate(a.time)).normalize() : M.os[k].quaternion); });
      const d0 = HAUT.clone().applyQuaternion(M.q0), d1 = HAUT.clone().applyQuaternion(but), va = Q().setFromUnitVectors(d0, d1), reste = but.clone().multiply(va.clone().multiply(M.q0).invert());
      let t = 2 * Math.atan2(d1.x * reste.x + d1.y * reste.y + d1.z * reste.z, reste.w); if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI;
      const q = Q().slerp(va, w).multiply(M.q0), d = HAUT.clone().applyQuaternion(q); q.premultiply(Q().setFromAxisAngle(d, t * w)); pi.quaternion.copy(mere.invert().multiply(q)); pi.updateMatrixWorld(true); M.q = q; }
    else { M.q0 = null; M.q = mere.multiply(pi.quaternion); } }
  return { corps, pieces, pioche, porter, ranger, maj, tenir, FAITES, DOS, charger };
})();
