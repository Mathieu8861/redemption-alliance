/* Bouftou valide par Mathieu le 09/10/2026 : version A (cornes courtes a pointe fine) avec la queue de la version B (tige et houppette).
   Depuis le 09/11/2026 : l'adulte retouche (sans la tige ni la touffe du dos, queue ronde, oreilles, sabots ronds) et un vrai bebe (o.bebe).
   Modele propre a Regen, inspire de l'allure du jeu, rendu toon avec contours.
   Usage : const b = creerBouftou(THREE, maille, options) ; maille(geo, couleur, epaisseurContour) doit renvoyer un Object3D (maillage + contour). */
(function () {
  'use strict';
  /* LE BEBE BOUFTOU (09/11/2026, valide par Mathieu : « je valide les bebes comme ca », le blanc au museau rose leger, le noir tel quel) : le Bouftou
     classique en petit. Corps rond, laine plus claire, tete relevee et en avant, visage plus clair, yeux grands ouverts a paupiere fine, petites oreilles
     tombantes, toutes petites cornes qui depassent de la frange, pattes courtes et trapues. Le blanc a un petit museau creme rose (narines en fentes :
     un mouton, pas un groin) ; le noir (o.peau donne) garde le museau de sa couleur */
  function bebe(T, maille, o) {
    const teinte = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
    const L = o.laine || '#f5efd0', CO = o.cornes || '#3f5f7c', CT = o.corneTip || '#6d90ad', SAB = '#34506a', PAT = '#7a6e45';
    const PEAU = teinte(o.peau || '#8f7f4d', 0.16), PEAU2 = teinte(o.peau ? teinte(o.peau, -0.15) : '#746538', 0.14), PAUP = teinte(o.peau || '#8f7f4d', -0.12), SCL = '#efe4b8', NOIR = '#2f2816';
    const MUSEAU = o.peau ? null : '#efd4c4';
    const sph = (r, c, e) => maille(new T.SphereGeometry(r, r >= 0.9 ? 18 : r >= 0.3 ? 14 : r >= 0.12 ? 10 : 7, r >= 0.9 ? 13 : r >= 0.3 ? 10 : r >= 0.12 ? 7 : 5), c, e);
    const cyl = (rh, rb, h, c, e) => maille(new T.CylinderGeometry(rh, rb, h, 14), c, e);
    const pose = (m, x, y, z, sx, sy, sz, parent) => { m.position.set(x, y, z); if (sx) m.scale.set(sx, sy || sx, sz || sx); parent.add(m); return m; };
    const g = new T.Group();
    const R = 1.0, LP = 0.72, CY = 0.4 + R * 0.92, TT = MUSEAU ? 0.94 : 1.0, kR = R / 1.2;

    /* la laine, ronde */
    pose(sph(R, L, 0.04), 0, CY, -0.1 * kR, 1.08, 0.94, 1.08, g);
    [[8, 0.0, 0.44, 0.5], [6, 0.62, 0.42, 0], [3, 1.12, 0.36, 0.3]].forEach(([n, lat, r, dec]) => {
      for (let i = 0; i < n; i++) {
        const a = (i + dec) / n * Math.PI * 2;
        const x = Math.cos(a) * Math.cos(lat) * R, z = Math.sin(a) * Math.cos(lat) * R * 1.03 - 0.1 * kR, y = CY + Math.sin(lat) * R * 0.87;
        if (z > 0.5 * R && y < CY + 0.45 * R && Math.abs(x) < 0.7 * R) continue; /* la place de la tete */
        pose(sph(r, L, 0.05), x, y, z, 1, 1, 1, g);
      }
    });
    pose(sph(0.24, L, 0.05), 0, CY + 0.1, -R * 1.12 - 0.08, 0.9, 1, 0.85, g); /* la petite queue ronde */

    /* la tete */
    const tete = new T.Group();
    pose(sph(0.58, PEAU, 0.05), 0, 0, 0, 1.0, 0.96, 0.92, tete);
    if (MUSEAU) {
      pose(sph(0.25, MUSEAU, 0.05), 0, -0.22, 0.45, 0.9, 0.66, 0.6, tete);
      [-1, 1].forEach((s) => { const n = pose(sph(0.03, NOIR, 0), s * 0.06, -0.15, 0.585, 1.6, 0.5, 0.6, tete); n.rotation.z = s * 0.45; });
      const bouche = new T.Mesh(new T.TorusGeometry(0.06, 0.022, 8, 20, Math.PI), new T.MeshBasicMaterial({ color: NOIR }));
      bouche.position.set(0, -0.3, 0.585); bouche.rotation.z = Math.PI; tete.add(bouche);
    } else {
      pose(sph(0.3, PEAU2, 0.05), 0, -0.22, 0.4, 0.92, 0.66, 0.72, tete);
      [-1, 1].forEach((s) => pose(sph(0.035, NOIR, 0), s * 0.08, -0.17, 0.61, 1, 0.7, 1, tete));
      const bouche = new T.Mesh(new T.TorusGeometry(0.075, 0.024, 8, 20, Math.PI), new T.MeshBasicMaterial({ color: NOIR }));
      bouche.position.set(0, -0.31, 0.6); bouche.rotation.z = Math.PI; tete.add(bouche);
    }
    [-1, 1].forEach((s) => { /* les yeux */
      const oe = new T.Group();
      pose(sph(0.27, SCL, 0.05), 0, 0, 0, 0.95, 1.08, 0.45, oe);
      pose(sph(0.18, '#3a2d18', 0), 0.01, -0.04, 0.09, 0.95, 1.05, 0.45, oe);
      pose(sph(0.09, '#120e08', 0), 0.01, -0.04, 0.14, 1, 1, 0.5, oe);
      pose(sph(0.05, '#fffbe8', 0), 0.08, 0.04, 0.15, 1, 1, 1, oe);
      pose(sph(0.29, PAUP, 0.05), 0, 0.27, -0.05, 1, 0.42, 0.5, oe);
      oe.position.set(s * 0.33, 0.07, 0.37); oe.rotation.y = s * 0.42; if (s < 0) oe.scale.x = -1; tete.add(oe);
    });
    [-1, 1].forEach((s) => { /* les oreilles */
      const or = new T.Group();
      pose(sph(0.15, PEAU, 0.05), 0.15, 0, 0, 1.45, 0.5, 0.85, or);
      or.position.set(s * 0.5, 0.05, -0.12); or.rotation.z = -0.65; or.rotation.y = -0.3; if (s < 0) { or.scale.x = -1; or.rotation.y = 0.3; } tete.add(or);
    });
    [-1, 1].forEach((s) => { /* les toutes petites cornes, en haut et en avant de la tete : devant la frange */
      const k = new T.Group();
      pose(sph(0.1, CO, 0.05), 0, 0, 0, 1.1, 0.9, 0.9, k);
      const geo = new T.ConeGeometry(0.085, 0.3, 12); geo.translate(0, 0.15, 0);
      const c = maille(geo, CO, 0.05); c.rotation.z = -0.7; k.add(c);
      pose(sph(0.035, CT, 0), 0.19, 0.23, 0, 1, 1, 1, k);
      k.position.set(s * 0.44, 0.4, 0.16); k.rotation.y = s * 0.2; k.rotation.x = 0.35; if (s < 0) k.scale.x = -1; tete.add(k);
    });
    tete.scale.setScalar(TT);
    tete.position.set(0, CY - 0.02, R * 0.92); tete.rotation.x = -0.08; g.add(tete);
    /* la petite frange de laine entre les cornes */
    pose(sph(0.24, L, 0.05), -0.18 * TT, tete.position.y + 0.52 * TT, tete.position.z - 0.2 * TT, 1, 0.85, 1, g);
    pose(sph(0.24, L, 0.05), 0.18 * TT, tete.position.y + 0.52 * TT, tete.position.z - 0.2 * TT, 1, 0.85, 1, g);
    pose(sph(0.22, L, 0.05), 0, tete.position.y + 0.58 * TT, tete.position.z - 0.06 * TT, 1, 0.85, 1, g);

    /* les pattes, courtes et trapues, sabots ronds (memes articulations que l'adulte) */
    g.userData.pattes = [];
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => {
      const hanche = new T.Group(); hanche.name = 'hanche'; hanche.userData.articule = true; hanche.position.set(a * 0.5 * R, 0.62 * LP, b * 0.42 * R); g.add(hanche);
      pose(cyl(0.17, 0.15, 0.42 * LP, PAT, 0.08), 0, -0.06 * LP, 0, 1, 1, 1, hanche);
      const genou = new T.Group(); genou.name = 'genou'; genou.userData.articule = true; genou.position.set(0, -0.27 * LP, 0); hanche.add(genou);
      pose(sph(0.155, PAT, 0.08), 0, 0, 0, 1, 0.95, 1, genou);
      const ys = -(0.35 * LP - 0.09); /* (le dessous du sabot au sol) */
      pose(cyl(0.17, 0.2, 0.18, SAB, 0.07), 0, ys, 0.01, 1, 1, 1.05, genou);
      pose(sph(0.17, SAB, 0.07), 0, ys + 0.08, 0.01, 1, 0.45, 1.05, genou);
      g.userData.pattes.push({ hanche, genou });
    });
    g.userData.tete = tete;
    return g;
  }
  /* LE BOUFTOU RETOUCHE (09/11/2026, « les Bouftous retouches sont un peu mieux », Mathieu, apres les bouclettes) : le Bouftou d'avant, meme laine, meme
     tete, memes yeux, memes cornes, sans la tige a pompon ni la touffe du dos (« l'espece de bitonio qu'ils ont au-dessus ») ; une petite queue ronde a
     l'arriere, deux oreilles tombantes, des sabots ronds a liseret. Memes articulations des pattes (hanche et genou) que le jeu anime */
  function retouche(T, maille, o) {
    const L = o.laine || '#efe8b3', CO = o.cornes || '#3f5f7c', CT = o.corneTip || '#6d90ad', SAB = '#34506a', PAT = '#7a6e45';
    const PEAU = o.peau || '#8f7f4d', PEAU2 = '#746538', PAUP = '#5f5233', SCL = '#e6d7a0';
    const sph = (r, c, e) => maille(new T.SphereGeometry(r, r >= 0.9 ? 18 : r >= 0.3 ? 14 : r >= 0.12 ? 10 : 7, r >= 0.9 ? 13 : r >= 0.3 ? 10 : r >= 0.12 ? 7 : 5), c, e);
    const cyl = (rh, rb, h, c, e) => maille(new T.CylinderGeometry(rh, rb, h, 14), c, e);
    const pose = (m, x, y, z, sx, sy, sz, parent) => { m.position.set(x, y, z); if (sx) m.scale.set(sx, sy || sx, sz || sx); parent.add(m); return m; };
    const g = new T.Group();
    const R = 1.2, CY = 1.55;

    /* la laine : noyau plus large que haut, trois couronnes de festons */
    pose(sph(R, L, 0.04), 0, CY, -0.1, 1.08, 0.92, 1.08, g);
    [[9, 0.0, 0.5, 0.5], [7, 0.6, 0.47, 0], [3, 1.1, 0.4, 0.3]].forEach(([n, lat, r, dec]) => {
      for (let i = 0; i < n; i++) {
        const a = (i + dec) / n * Math.PI * 2;
        const x = Math.cos(a) * Math.cos(lat) * R, z = Math.sin(a) * Math.cos(lat) * R * 1.02 - 0.1, y = CY + Math.sin(lat) * R * 0.85;
        if (z > 0.55 && y < CY + 0.35) continue; /* on laisse la place a la tete */
        pose(sph(r, L, 0.05), x, y, z, 1, 1, 1, g);
      }
    });
    pose(sph(0.3, L, 0.05), 0, CY + 0.12, -R * 1.12 - 0.1, 0.9, 1, 0.85, g); /* la petite queue ronde, a l'arriere */

    /* la tete : museau, narines, petit sourire, yeux sur les cotes a paupiere lourde */
    const tete = new T.Group();
    pose(sph(0.58, PEAU, 0.05), 0, 0, 0, 1.0, 0.95, 0.9, tete);
    pose(sph(0.34, PEAU2, 0.06), 0, -0.2, 0.42, 0.9, 0.65, 0.75, tete);
    [-1, 1].forEach((s) => pose(sph(0.04, '#2f2816', 0), s * 0.09, -0.16, 0.66, 1, 0.7, 1, tete));
    const bouche = new T.Mesh(new T.TorusGeometry(0.09, 0.028, 8, 24, Math.PI), new T.MeshBasicMaterial({ color: '#2f2816' }));
    bouche.position.set(0, -0.33, 0.66); bouche.rotation.z = Math.PI; tete.add(bouche);
    [-1, 1].forEach((s) => {
      const oe = new T.Group();
      pose(sph(0.3, SCL, 0.05), 0, 0, 0, 0.95, 1.1, 0.45, oe);
      pose(sph(0.18, '#3a2d18', 0), 0.02, -0.06, 0.1, 0.95, 1.05, 0.45, oe);
      pose(sph(0.08, '#120e08', 0), 0.02, -0.06, 0.16, 1, 1, 0.5, oe);
      pose(sph(0.05, '#fffbe8', 0), 0.1, 0.02, 0.14, 1, 1, 1, oe);
      const pp = pose(sph(0.32, PAUP, 0.05), 0, 0.22, -0.04, 1, 0.62, 0.55, oe); pp.rotation.z = -0.2;
      oe.position.set(s * 0.38, 0.08, 0.3); oe.rotation.y = s * 0.55; if (s < 0) oe.scale.x = -1; tete.add(oe);
    });
    /* deux oreilles tombantes, de la couleur de la tete, sous les cornes */
    [-1, 1].forEach((s) => {
      const or = new T.Group();
      pose(sph(0.17, PEAU, 0.05), 0.17, 0, 0, 1.45, 0.48, 0.85, or);
      or.position.set(s * 0.5, 0.12, -0.12); or.rotation.z = -0.7; or.rotation.y = -0.3; if (s < 0) { or.scale.x = -1; or.rotation.y = 0.3; } tete.add(or);
    });
    /* cornes version A */
    [-1, 1].forEach((s) => {
      const k = new T.Group();
      pose(sph(0.24, CO, 0.06), 0, 0, 0, 1.1, 1.0, 0.8, k);
      const geo = new T.ConeGeometry(0.2, 0.62, 16); geo.translate(0, 0.31, 0);
      const c = maille(geo, CO, 0.06); c.rotation.z = -0.95; k.add(c);
      pose(sph(0.07, CT, 0), 0.38, 0.36, 0.1, 1, 1, 1, k);
      k.position.set(s * 0.6, 0.55, 0.0); k.rotation.y = s * 0.3; if (s < 0) k.scale.x = -1; tete.add(k);
    });
    tete.position.set(0, 1.12, 0.98); tete.rotation.x = 0.15; g.add(tete);
    /* capuche de laine au-dessus de la tete */
    pose(sph(0.4, L, 0.05), -0.45, 2.1, 0.7, 1, 1, 1, g); pose(sph(0.4, L, 0.05), 0.45, 2.1, 0.7, 1, 1, 1, g); pose(sph(0.42, L, 0.05), 0, 2.1, 0.95, 1, 1, 1, g);

    /* pattes : cuisse, genou, canon, sabot rond a liseret (ordre : avant gauche, avant droite, arriere gauche, arriere droite) */
    g.userData.pattes = [];
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => {
      const hanche = new T.Group(); hanche.name = 'hanche'; hanche.userData.articule = true; hanche.position.set(a * 0.55, 0.62, b * 0.48); g.add(hanche);
      pose(cyl(0.18, 0.15, 0.42, PAT, 0.08), 0, -0.08, 0, 1, 1, 1, hanche);
      const genou = new T.Group(); genou.name = 'genou'; genou.userData.articule = true; genou.position.set(0, -0.27, 0); hanche.add(genou);
      pose(sph(0.16, PAT, 0.08), 0, 0, 0.01, 1, 0.95, 1.05, genou);
      pose(cyl(0.14, 0.155, 0.13, PAT, 0.08), 0, -0.075, 0, 1, 1, 1, genou);
      pose(cyl(0.18, 0.22, 0.2, SAB, 0.07), 0, -0.25, 0.015, 1, 1, 1.05, genou); /* (le dessous du sabot au sol) */
      pose(sph(0.18, SAB, 0.07), 0, -0.16, 0.015, 1, 0.45, 1.05, genou);
      g.userData.pattes.push({ hanche, genou });
    });
    g.userData.tete = tete;
    return g;
  }
  /* LE BOUFTOU DE BASE DEPUIS LE 14/12/2026 (« pour l'osa on peut refaire son bouftou ? qu'il ressemble a ca », puis « beaucoup mieux la, ca va devenir le
     bouftou de base, meme ceux dans l'enclos ou les monstres ; les bouftous noirs, juste le teinter », Mathieu, d'apres son dessin) : une boule de laine
     creme en nuage avec ses boucles dessinees, une grosse touffe de queue en haut a l'arriere, deux cornes bleues qui sortent sur le cote de la tete,
     derriere les yeux, et montent en s'enroulant, un grand oeil de chaque cote pose dans la laine (pas de museau), quatre pattes courtes grises a bande
     bleue. Contours a la couleur de chaque piece, comme sur le dessin. Memes articulations (hanche et genou) que l'ancien : l'allure commune l'anime.
     Le bebe est le meme en petit. Options : o.laine (le Bouftou noir : la laine teintee, boucles et contours suivent), o.cornes, o.bande (les sabots).
     o.ancien : l'ancien modele (le Boufcoul du Koulosse le repeint d'apres ses couleurs). */
  function nuage(T, maille, o) {
    const teinte = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
    const L = o.laine || '#efe6d0', clair = new T.Color(L).getHSL({}).l > 0.4, CO = o.cornes || '#7f99d4', BA = o.bande || '#7590cf';
    const COUL = { laine: L, laineOmbre: clair ? teinte(L, -0.1) : teinte(L, 0.2), laineTrait: clair ? teinte(L, -0.17) : teinte(L, -0.45), corne: CO, corneTrait: teinte(CO, -0.4), corneReflet: teinte(CO, 0.45),
      patte: o.patte || '#55524f', patteTrait: o.patte ? teinte(o.patte, -0.4) : '#353331', bande: BA, blanc: '#ffffff', pupille: '#1d1d21', reflet: '#efe6cf', oeilTrait: '#1d1d21' };
    /* la laine par bandes (le Boufcoul du Koulosse, 14/12/2026 : rouge a l'arriere, jaune au milieu, vert sur la tete) : o.bandes = [arriere, milieu, avant] */
    const BLANC_N = '#f8f5ee'; /* (le Bouftou Royal de Noel, 17/12/2026 : rouge, le bas de la laine et la queue en fourrure blanche, comme un habit de Pere Noel) */
    const lain = (p) => o.noel ? COUL.laine : !o.bandes ? COUL.laine : (p.z > 0.62 || (p.z > 0.3 && p.y > CY + 0.55)) ? o.bandes[2] : p.z > -0.5 ? o.bandes[1] : o.bandes[0];
    const traitL = (c) => o.noel ? COUL.laineTrait : !o.bandes ? COUL.laineTrait : teinte(c, -0.4), ombreL = (c) => o.noel ? COUL.laineOmbre : !o.bandes ? COUL.laineOmbre : teinte(c, -0.16);
    const grad = new T.DataTexture(new Uint8Array([150, 150, 150, 200, 200, 200, 240, 240, 240]), 3, 1, T.RGBFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
    const mats = {}, matDe = (c) => mats[c] || (mats[c] = new T.MeshToonMaterial({ color: c, gradientMap: grad }));
    const traits = {}, traitDe = (c) => traits[c] || (traits[c] = new T.MeshBasicMaterial({ color: c, side: T.BackSide }));
    /* une piece et son contour (frere de la piece, comme maille() du jeu, pour que la fusion les regroupe) */
    const piece = (geo, c, trait, ep) => { const g = new T.Group(), m = new T.Mesh(geo, matDe(c)); m.castShadow = true; g.add(m); if (trait) { const k = new T.Mesh(geo, traitDe(trait)); k.scale.setScalar(1 + (ep == null ? 0.045 : ep)); g.add(k); } return g; };
    const sph = (r, c, trait, ep) => piece(new T.SphereGeometry(r, r >= 0.8 ? 22 : r >= 0.3 ? 16 : 10, r >= 0.8 ? 16 : r >= 0.3 ? 12 : 8), c, trait, ep);
    const cyl = (rh, rb, h, c, trait, ep) => piece(new T.CylinderGeometry(rh, rb, h, 18), c, trait, ep);
    const pose = (m, x, y, z, sx, sy, sz, parent) => { m.position.set(x, y, z); if (sx) m.scale.set(sx, sy || sx, sz || sx); parent.add(m); return m; };
    const g = new T.Group();
    const R = 1.05, CY = 1.38, C = new T.Vector3(0, CY, 0);

    /* la laine : un gros noyau et des festons tout autour (le nuage du dessin) ; les yeux gardent leur place */
    pose(sph(R, lain(C), traitL(lain(C)), 0.035), 0, CY, 0, 1.08, 0.94, 1.12, g);
    const OEIL = (s) => new T.Vector3(s * 0.64, 0.1, 0.76).normalize(); /* (14/12, « un peu plus vers l'avant, la ils sont trop sur les cotes », Mathieu) */ /* (la direction de l'oeil depuis le centre) */
    const festons = [];
    [[10, -0.42, 0.44, 0.5], [11, 0.12, 0.5, 0], [9, 0.66, 0.46, 0.5], [4, 1.18, 0.42, 0.25]].forEach(([n, lat, r, dec]) => {
      for (let i = 0; i < n; i++) {
        const a = (i + dec) / n * Math.PI * 2, d = new T.Vector3(Math.sin(a) * Math.cos(lat), Math.sin(lat), Math.cos(a) * Math.cos(lat));
        if ([-1, 1].some((s) => d.angleTo(OEIL(s)) < 0.42)) continue; /* (la place de l'oeil) */
        const p = new T.Vector3(d.x * R * 1.0, d.y * R * 0.88, d.z * R * 1.04).add(C);
        festons.push({ p, d, r }); pose(sph(r, lain(p), traitL(lain(p)), 0.05), p.x, p.y, p.z, 1, 1, 1, g);
      }
    });
    /* la grosse touffe de queue, en haut a l'arriere (on la voit par-dessus la tete de face, en grand de dos) */
    const Q = new T.Vector3(0, CY + 0.62, -R * 0.98);
    [[0, 0, 0, 0.56], [0.36, -0.12, -0.08, 0.38], [-0.36, -0.1, -0.06, 0.38], [0.18, 0.36, 0.06, 0.36], [-0.2, 0.34, 0.04, 0.34], [0, 0.1, -0.36, 0.38], [0, 0.5, -0.12, 0.3]].forEach(([x, y, z, r]) => {
      const p = Q.clone().add(new T.Vector3(x, y, z)), cq = lain(p); festons.push({ p, d: p.clone().sub(Q.clone().add(new T.Vector3(0, -0.1, 0.25))).normalize(), r, c: cq }); pose(sph(r, cq, traitL(cq), 0.05), p.x, p.y, p.z, 1, 1, 1, g);
    });
    /* les boucles dessinees sur la laine (les petits traits en croissant du dessin), posees a plat sur la surface d'un feston sur deux */
    const arc = new T.TorusGeometry(0.15, 0.024, 6, 18, Math.PI * 1.05);
    festons.forEach((f, i) => {
      if (i % 2 || f.d.y < -0.55) return; const m = new T.Mesh(arc, matDe(ombreL(f.c || lain(f.p)))); const n = f.d.clone().normalize();
      m.position.copy(f.p).addScaledVector(n, f.r * 0.93); m.lookAt(m.position.clone().add(n)); m.rotateZ(Math.PI * 0.15 + (i % 5) * 0.5); g.add(m);
    });

    /* les yeux : un grand oeil de chaque cote, en symetrie, poses dans la laine, une meche au-dessus */
    [-1, 1].forEach((s) => {
      const d = OEIL(s), p = d.clone().multiplyScalar(R * 1.3).add(C);
      const oe = new T.Group(); oe.position.copy(p); oe.lookAt(p.clone().add(d)); oe.scale.setScalar(1.2); g.add(oe); if (o.royal) oe.userData.sourcil = true; /* (un grand oeil, comme sur le dessin) */
      /* (14/12, « le rond autour des yeux on en veut pas, juste l'oeil dans la laine », Mathieu : plus de creux) */
      pose(sph(0.28, COUL.blanc, COUL.oeilTrait, 0.09), 0, 0, 0, 0.82, 1.08, 0.42, oe); /* (le blanc, a gros contour noir) */
      const pu = pose(sph(0.2, COUL.pupille, null), 0, -0.035, 0.06, 0.78, 1.0, 0.42, oe); /* (la pupille) */
      const rf = pose(sph(0.045, COUL.reflet, null), 0.02, 0.06, 0.14, 1, 1, 0.5, oe); /* (le reflet) */
      /* (la pupille regarde vers l'avant : dans le repere de l'oeil, l'avant de la bete est a +x pour l'oeil gauche, -x pour le droit) */
      const avant = new T.Vector3(0, 0, 1).applyQuaternion(oe.quaternion.clone().invert()); pu.position.x = avant.x * 0.11; pu.position.y = -0.035 + avant.y * 0.11; rf.position.x = pu.position.x + 0.03; rf.position.y = pu.position.y + 0.08;
      /* la meche de laine qui deborde au-dessus de l'oeil, et la joue en dessous */
      const haut = p.clone().add(new T.Vector3(-s * 0.04, 0.6, 0.04)).addScaledVector(d, -0.22); pose(sph(0.34, lain(haut), traitL(lain(haut)), 0.05), haut.x, haut.y, haut.z, 1.05, 0.8, 1, g);
      const bas = p.clone().add(new T.Vector3(-s * 0.02, -0.58, 0.16)).addScaledVector(d, -0.22); pose(sph(0.36, lain(bas), traitL(lain(bas)), 0.05), bas.x, bas.y, bas.z, 1.05, 0.85, 1, g);
    });

    /* les cornes : epaisses, elles sortent des cotes devant les yeux, partent en dehors, montent et se recourbent vers l'arriere, pointe arrondie */
    const corne = (s) => {
      const k = new T.Group(), pts = (o.royal ? [[0, 0, 0], [0.22, 0.26, -0.04], [0.42, 0.5, -0.28], [0.54, 0.46, -0.64], [0.6, 0.12, -0.82], [0.64, -0.24, -0.66], [0.66, -0.38, -0.3], [0.64, -0.22, 0.02], [0.6, 0.02, -0.06]] : [[0, 0, 0], [0.3, 0.02, 0], [0.52, 0.14, 0], [0.62, 0.38, -0.02], [0.58, 0.62, -0.05], [0.44, 0.76, -0.07], [0.3, 0.74, -0.06]]).map(([x, y, z]) => new T.Vector3(x, y, z));
      const courbe = new T.CatmullRomCurve3(pts), NS = 40, NR = 14, geo = new T.TubeGeometry(courbe, NS, 1, NR, false), P = geo.attributes.position, c0 = new T.Vector3(), v = new T.Vector3();
      const ray = o.royal ? (t) => 0.34 - 0.24 * Math.pow(t, 1.1) : (t) => 0.27 - 0.16 * Math.pow(t, 1.3); /* (de 0,27 a la base a 0,11 au bout) */
      for (let i = 0; i <= NS; i++) { const t = i / NS; courbe.getPointAt(t, c0); for (let j = 0; j <= NR; j++) { const q = i * (NR + 1) + j; v.fromBufferAttribute(P, q).sub(c0).multiplyScalar(ray(t)).add(c0); P.setXYZ(q, v.x, v.y, v.z); } }
      geo.computeVertexNormals();
      k.add(piece(geo, COUL.corne, COUL.corneTrait, 0)); /* (le contour d'un tube effile : une copie un peu plus epaisse, plus bas) */
      const geoT = geo.clone(), PT = geoT.attributes.position, N = geo.attributes.normal; for (let q = 0; q < PT.count; q++) PT.setXYZ(q, PT.getX(q) + N.getX(q) * 0.035, PT.getY(q) + N.getY(q) * 0.035, PT.getZ(q) + N.getZ(q) * 0.035);
      k.add(new T.Mesh(geoT, traitDe(COUL.corneTrait)));
      const bout = courbe.getPointAt(1); pose(sph(0.11, COUL.corne, COUL.corneTrait, 0.3), bout.x, bout.y, bout.z, 1, 1, 1, k); /* (le bout arrondi) */
      /* le reflet clair le long du dessus de la corne */
      const rp = [0.35, 0.5, 0.62, 0.74].map((t) => courbe.getPointAt(t).add(new T.Vector3(0, 0, 0.14 - 0.1 * t)));
      const ref = new T.TubeGeometry(new T.CatmullRomCurve3(rp), 12, 0.03, 6, false); k.add(new T.Mesh(ref, matDe(COUL.corneReflet)));
      if (o.royal) for (let t = 0.12; t < 0.9; t += 0.11) { if ([0.23, 0.45, 0.67].some((u) => Math.abs(t - u) < 0.05)) continue; const q = courbe.getPointAt(t), tg = courbe.getTangentAt(t), an = new T.Mesh(new T.TorusGeometry(ray(t) * (o.noel ? 1.0 : 1.02), o.noel ? 0.06 : 0.028, 6, 18), matDe(o.noel ? '#d42a2c' : COUL.corneTrait)); an.position.copy(q); an.lookAt(q.clone().add(tg)); if (o.noel) an.scale.z = 1.6; k.add(an); } /* (les stries du Royal ; rouges et larges en sucre d'orge sur le Royal de Noel) */
      if (o.royal) [0.23, 0.45, 0.67].forEach((t) => { const q = courbe.getPointAt(t), tg = courbe.getTangentAt(t), r0 = ray(t) * 1.1, b = piece(new T.CylinderGeometry(r0, r0, 0.11, 22), '#c38a1a', '#5e3f0a', 0.05);
        b.position.copy(q); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tg); k.add(b);
        [-1, 1].forEach((e) => { const l = new T.Mesh(new T.TorusGeometry(r0 * 1.02, 0.018, 6, 22), matDe('#e9b23a')); l.position.copy(q).addScaledVector(tg, e * 0.05); l.lookAt(l.position.clone().add(tg)); k.add(l); }); }); /* (14/12/2026, « des bagues en metal dore autour des cornes, un peu comme notre osa et comme la bordure de ses sabots », puis « plus fonce, dorees », Mathieu) */
      const d = o.royal ? new T.Vector3(s * 0.8, 0.5, 0.2).normalize() : new T.Vector3(s * 0.92, 0.24, 0.22).normalize(), base = d.clone().multiplyScalar(R * 1.12).add(C); /* (14/12, « c'est des cornes pas des defenses », Mathieu : sur le cote de la tete, derriere l'oeil, elles montent) */
      k.position.copy(base); k.rotation.y = s > 0 ? -0.25 : Math.PI + 0.25; if (s < 0) k.scale.z = -1; g.add(k);
    };
    /* LE BONNET DE PERE NOEL (17/12/2026, « a la place de la couronne on lui met un chapeau de Noel », Mathieu) : un cone de feutre rouge qui retombe en arriere
       sur le cote, une bordure de fourrure blanche et un pompon au bout, a la place de la couronne */
    /* un tube a rayon variable le long d'une courbe, avec son trait (le bonnet, la moustache du Royal de Noel) ; ry : aplati en hauteur */
    function tubeVar(pts, ray, c, trait, ep, parent, ry, bouts, opt) {
      const courbe = new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))), NS = 48, NR = 16, geo = new T.TubeGeometry(courbe, NS, 1, NR, false), P = geo.attributes.position, c0 = new T.Vector3(), v = new T.Vector3();
      for (let i = 0; i <= NS; i++) { const t = i / NS; courbe.getPointAt(t, c0); for (let j = 0; j <= NR; j++) { const q = i * (NR + 1) + j; v.fromBufferAttribute(P, q).sub(c0).multiplyScalar(ray(t) * (opt && opt.cotes ? 1 + opt.cotes[1] * Math.cos(j / NR * Math.PI * 2 * opt.cotes[0]) : 1)); v.y *= ry || 1; v.add(c0); P.setXYZ(q, v.x, v.y, v.z); } }
      geo.computeVertexNormals(); const m = new T.Mesh(geo, opt && opt.map ? new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, map: opt.map }) : matDe(c)); parent.add(m);
      if (trait) { const gt = geo.clone(), PT = gt.attributes.position, N = geo.attributes.normal; for (let q = 0; q < PT.count; q++) PT.setXYZ(q, PT.getX(q) + N.getX(q) * ep, PT.getY(q) + N.getY(q) * ep, PT.getZ(q) + N.getZ(q) * ep); parent.add(new T.Mesh(gt, traitDe(trait))); }
      (bouts || [0, 1]).forEach((t) => { const r = ray(t); if (r < 0.004) return; const b = sph(r, c, trait, ep / Math.max(r, 0.02)); courbe.getPointAt(t, c0); pose(b, c0.x, c0.y, c0.z, 1, ry || 1, 1, parent); }); /* (les deux bouts fermes) */
      return courbe;
    }
    /* LE BONNET DE PERE NOEL (17/12/2026, refait le meme jour, « refait mieux son bonnet », Mathieu) : un bonnet souple qui monte, se plie et retombe sur le cote,
       deux plis sombres dans le creux, un reflet sur le dessus, un revers de fourrure en bosses comme la laine et un gros pompon touffu au bout */
    /* la laine tricotee du bonnet (17/12/2026) : des mailles en V en colonnes, un peu plus claires sur le fond, de petites irregularites ; une image repetee */
    function tricotNoel(c) {
      const cle = '__tricot2' + c; if (window[cle]) return window[cle];
      const W = 64, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d'), base = new T.Color(c);
      x.fillStyle = '#' + base.clone().multiplyScalar(0.78).getHexString(); x.fillRect(0, 0, W, W);
      const cl = (k) => '#' + base.clone().lerp(new T.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
      for (let col = 0; col < 2; col++) for (let row = 0; row < 4; row++) { const cy = col * 32 + 16, cx = row * 16 + 8, k = ((col * 3 + row * 5) % 4) * 0.025; /* (x : le long du bonnet, y : autour ; les V montent en colonnes) */
        [-1, 1].forEach((s2) => { x.save(); x.translate(cx, cy + s2 * 6); x.rotate(-s2 * 0.55); x.fillStyle = cl(0.05 + k); x.beginPath(); x.ellipse(0, 0, 9.5, 6.5, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = cl(0.16 + k); x.beginPath(); x.ellipse(-2.5, -1.2, 5, 2.6, 0, 0, Math.PI * 2); x.fill(); x.restore(); }); }
      const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(6, 8); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; return (window[cle] = tx);
    }
    function bonnetNoel() {
      const RO = '#d42a2c', ROT = '#5a0f12', b = new T.Group(); b.position.set(0, CY + R * 1.1 + 0.1, 0.02); b.rotation.x = -0.1; b.rotation.z = 0.06; g.add(b);
      const pts = [[0, 0, 0], [0.0, 0.32, -0.02], [0.04, 0.62, -0.06], [0.16, 0.86, -0.12], [0.36, 0.98, -0.16], [0.58, 0.92, -0.2], [0.74, 0.72, -0.22], [0.82, 0.48, -0.2]];
      const ray = (t) => 0.64 * Math.pow(1 - t, 1.05) * (1 + 0.1 * Math.sin(Math.min(1, t * 2.2) * Math.PI)) + 0.05;
      const courbe = tubeVar(pts, ray, RO, ROT, 0.04, b, 1, [1], { map: tricotNoel(RO), cotes: [16, 0.025] }); /* (pas de bout ferme a la base : le revers la cache ; en tricot, « il fait un peu plastique », Mathieu : mailles et cotes, plus de reflet brillant) */
      const fur = piece(new T.TorusGeometry(0.62, 0.17, 12, 32), BLANC_N, '#a9a399', 0.06); fur.rotation.x = Math.PI / 2; fur.position.y = 0.04; b.add(fur); /* (le revers de fourrure) */
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, k = 0.9 + 0.25 * ((i * 7) % 5) / 4; pose(sph(0.15 * k, BLANC_N, '#a9a399', 0.12), Math.sin(a) * 0.66, 0.02 + (i % 3) * 0.04, Math.cos(a) * 0.66, 1, 0.85, 1, b); } /* (les bosses du revers, comme la laine) */
      const bout = courbe.getPointAt(1), pom = new T.Group(); pom.position.set(bout.x + 0.02, bout.y - 0.14, bout.z); b.add(pom);
      pose(sph(0.2, BLANC_N, '#a9a399', 0.1), 0, 0, 0, 1, 1, 1, pom);
      [[0.13, 0.06, 0.06], [-0.12, 0.05, 0.08], [0.02, -0.13, 0.08], [0.06, 0.12, -0.1], [-0.08, -0.06, -0.12], [0.12, -0.07, -0.06]].forEach(([x, y, z]) => pose(sph(0.12, BLANC_N, '#a9a399', 0.14), x, y, z, 1, 1, 1, pom)); /* (le pompon touffu) */
    }
    /* LA MOUSTACHE TOUFFUE (17/12/2026, refaite le meme jour sur la photo de Mathieu, « celle-ci meme pour etre precis, la couleur a voir ») : deux gros lobes
       epais qui tombent de part et d'autre du milieu, puis remontent en pointes larges recourbees vers le haut ; des meches claires et sombres dessus ;
       pas de museau sur ce Bouftou, elle est posee sur la laine ; o.moustache pour essayer une autre couleur */
    function moustacheNoel() {
      const BL = o.moustache || '#ffffff', BLT = teinte(BL, -0.5), m = new T.Group(); m.position.set(0, CY - 0.36, R * 1.5); m.scale.setScalar(1.08); g.add(m);
      const ray = (t) => 0.045 + 0.17 * (t < 0.3 ? 0.85 + 0.15 * t / 0.3 : Math.pow(1 - (t - 0.3) / 0.7, 1.15));
      [-1, 1].forEach((s) => {
        const P = [[0, 0.02, 0.07], [0.13, -0.06, 0.06], [0.28, -0.1, 0.02], [0.42, -0.07, -0.05], [0.53, 0.02, -0.11], [0.6, 0.15, -0.16], [0.6, 0.27, -0.19], [0.55, 0.34, -0.2]].map(([x, y, z]) => [s * x, y, z]);
        const courbe = tubeVar(P, ray, BL, BLT, 0.025, m, 0.95);
        [-0.55, -0.3, -0.05, 0.2, 0.45, 0.65].forEach((dy, k) => { const q = [0.03, 0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.84].map((t) => { const c = courbe.getPointAt(t), r = ray(t); return c.add(new T.Vector3(0, dy * r * 0.95, r * 0.9 * Math.sqrt(1 - dy * dy * 0.5))); });
          m.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 18, 0.013, 5, false), matDe(teinte(BL, k % 2 ? -0.24 : -0.12)))); }); /* (les meches) */
      });
    }
    corne(1); corne(-1);
    if (o.royal) {
      /* LE BOUFTOU ROYAL (14/12/2026, « faudra refaire le bouftou royal apres aussi », Mathieu) : le nouveau Bouftou avec ce qui faisait le Royal, ses grandes
         cornes de belier enroulees et striees, ses sourcils fronces, sa couronne rouge et or posee sur une guirlande de feuilles */
      g.children.filter((x) => x.userData.sourcil).forEach((oe) => {
        const avant = new T.Vector3(0, 0, 1).applyQuaternion(oe.quaternion.clone().invert()); const sc = o.noel ? cyl(0.075, 0.075, 0.48, '#f8f5ee', '#8f897f', 0.08) : cyl(0.07, 0.07, 0.5, '#5e4630', '#3a2b1f', 0.06);
        sc.position.set(0, 0.36, 0.08); sc.rotation.z = Math.PI / 2 + (avant.x > 0 ? -0.45 : 0.45); oe.add(sc); });
      /* la couronne (14/12/2026, « faut travailler un peu plus la couronne », Mathieu) : un bandeau d'or a deux bourrelets, serti de pierres rouges et bleues
         (une grosse devant), six fleurons d'or a gemme rouge et perle au bout, des perles entre eux, une calotte de velours rouge et un globe a croix au sommet,
         le tout sur une guirlande de feuilles a deux verts */
      if (o.noel) bonnetNoel(); else {
      const OR = '#f2bd3a', ORC = '#ffe08a', ORT = '#8a5f16', ROUGE = '#c8302a', ROUGET = '#5e1410', BLEU = '#2f6fd0', PERLE = '#fff6e0', cour = new T.Group();
      cour.position.set(0, CY + R * 1.12 + 0.2, 0.1); cour.scale.setScalar(1.2); cour.rotation.x = -0.12; cour.rotation.z = 0.08; g.add(cour);
      const RB = 0.45, bande = new T.CylinderGeometry(RB, RB * 0.94, 0.26, 32, 1, true); cour.add(new T.Mesh(bande, new T.MeshToonMaterial({ color: OR, side: T.DoubleSide }))); const tb = new T.Mesh(bande, traitDe(ORT)); tb.scale.set(1.05, 1.08, 1.05); cour.add(tb);
      [[0.13, RB, 0.045], [-0.13, RB * 0.94, 0.05]].forEach(([y, r, e]) => { const b = piece(new T.TorusGeometry(r, e, 8, 36), ORC, ORT, 0.08); b.rotation.x = Math.PI / 2; b.position.y = y; cour.add(b); }); /* (les bourrelets) */
      const velours = pose(sph(RB * 0.93, ROUGE, ROUGET, 0.03), 0, 0.02, 0, 1, 0.78, 1, cour); /* (la calotte de velours) */
      pose(sph(0.09, OR, ORT, 0.1), 0, RB * 0.78 + 0.1, 0, 1, 1, 1, cour); const cx1 = piece(new T.BoxGeometry(0.035, 0.18, 0.035), OR, ORT, 0.2), cx2 = piece(new T.BoxGeometry(0.12, 0.035, 0.035), OR, ORT, 0.2);
      cx1.position.set(0, RB * 0.78 + 0.25, 0); cx2.position.set(0, RB * 0.78 + 0.27, 0); cour.add(cx1, cx2); /* (le globe et sa croix) */
      for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); /* (les fleurons de part et d'autre de la grosse pierre, devant) */
        const f = new T.Group(); f.position.set(x * RB * 1.0, 0.13, z * RB * 1.0); f.rotation.y = a; cour.add(f);
        pose(piece(new T.ConeGeometry(0.13, 0.36, 4), OR, ORT, 0.06), 0, 0.17, 0, 1, 1, 0.35, f).rotation.y = Math.PI / 4; /* (le fleuron, une pointe plate) */
        pose(sph(0.05, ROUGE, ROUGET, 0.12), 0, 0.11, 0.05, 1, 1.2, 0.55, f); /* (sa gemme) */
        pose(sph(0.055, PERLE, '#b9a77a', 0.12), 0, 0.38, 0, 1, 1, 1, f); /* (la perle au bout) */
        const pb = new T.Group(); pb.position.set(Math.sin(a - Math.PI / 6) * RB, 0.17, Math.cos(a - Math.PI / 6) * RB); cour.add(pb); pose(sph(0.04, PERLE, '#b9a77a', 0.14), 0, 0, 0, 1, 1, 1, pb); /* (les perles entre les fleurons) */
        const gp = new T.Group(); gp.position.set(Math.sin(a - Math.PI / 6) * RB * 0.985, -0.005, Math.cos(a - Math.PI / 6) * RB * 0.985); gp.rotation.y = a - Math.PI / 6; cour.add(gp);
        const gros = i === 0, rg = gros ? 0.075 : 0.05; pose(piece(new T.TorusGeometry(rg * 1.05, 0.016, 6, 16), ORC, ORT, 0.1), 0, 0, 0.012, 1, 1, 1, gp);
        pose(sph(rg, i % 2 ? BLEU : ROUGE, i % 2 ? '#123a78' : ROUGET, 0.1), 0, 0, 0.012, 1, 1.15, 0.5, gp); } /* (les pierres serties du bandeau, une grosse rouge devant) */
      for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2, f = pose(sph(0.13, i % 2 ? '#7cc243' : '#5aa233', '#3f6e1e', 0.06), Math.sin(a) * 0.52, -0.15, Math.cos(a) * 0.52, 1.6, 0.4, 0.75, cour); f.rotation.y = a; f.rotation.x = 0.35; } /* (la guirlande) */
      velours.renderOrder = 0; }
      if (o.noel) moustacheNoel();
    }

    /* les pattes : courtes et larges, grises, une bande bleue en bas (ordre : avant gauche, avant droite, arriere gauche, arriere droite) */
    g.userData.pattes = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => {
      const hanche = new T.Group(); hanche.name = 'hanche'; hanche.userData.articule = true; hanche.position.set(a * 0.52, 0.62, b * 0.5); g.add(hanche);
      pose(cyl(0.22, 0.22, 0.4, COUL.patte, COUL.patteTrait, 0.06), 0, -0.1, 0, 1, 1, 1, hanche);
      const genou = new T.Group(); genou.name = 'genou'; genou.userData.articule = true; genou.position.set(0, -0.27, 0); hanche.add(genou);
      pose(cyl(0.225, 0.225, 0.16, COUL.patte, COUL.patteTrait, 0.06), 0, -0.07, 0, 1, 1, 1, genou);
      pose(cyl(0.235, 0.235, 0.13, COUL.bande, COUL.patteTrait, 0.06), 0, -0.2, 0, 1, 1, 1, genou);
      pose(cyl(0.235, 0.22, 0.07, COUL.patte, COUL.patteTrait, 0.06), 0, -0.3, 0, 1, 1, 1, genou); /* (la semelle sombre au sol) */
      g.userData.pattes.push({ hanche, genou });
    });
    return g;
  }
  /* (14/12/2026, « mets-moi ca sur ma partie et a personne d'autre, on en parle pas pour le moment », Mathieu) : en avant-premiere sur son compte seulement
     (AP_ICI, 02-donnees.js) ; les autres joueurs gardent l'ancien. A la sortie : window.BOUFTOU_NUAGE_TOUS = true, ou retirer la condition. */
  const nuageIci = () => window.BOUFTOU_NUAGE_TOUS === true || (typeof AP_ICI !== 'undefined' && !!AP_ICI);
  window.bouftouNuageIci = nuageIci;
  window.OPTIONS_BOUFCOUL = { bandes: ['#e0322c', '#f6c62e', '#8fd34a'], cornes: '#9a6a3a', patte: '#5c4049', bande: '#3e2a36' }; /* (le Boufcoul du Koulosse, 14/12/2026 : ses couleurs d'avant) */
  window.OPTIONS_ROYAL = { royal: true, laine: '#f3e4bf', cornes: '#8e9cb8', bande: '#c38a1a' }; /* (la bande des sabots de l'or des bagues, « de la meme couleur aussi », Mathieu) */ /* (le Bouftou Royal, 14/12/2026) */
  window.OPTIONS_ROYAL_NOEL = { royal: true, noel: true, laine: '#f3e4bf', cornes: '#f6f1e8', bande: '#f8f5ee', patte: '#c8282a' }; /* (le Bouftou Royal de Noel, boss de l'ile de la semaine du 19/12/2026 : bottes noires a fourrure blanche ; laine remise en blanc comme le Royal, « le rouge est mal proportionne », Mathieu, 17/12 ; bottes rouges a revers blanc, « les traits noirs de ses sabots mets-les en rouge ») */
  window.creerBouftou = function (T, maille, o) { o = o || {}; return !o.ancien && (o.noel || nuageIci()) ? nuage(T, maille, o) : o.bebe ? bebe(T, maille, o) : retouche(T, maille, o); };
})();
