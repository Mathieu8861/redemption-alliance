'use strict';
/* LE DRAGON COCHON EN TITAN, BOSS DE L'ILE (05/12/2026, « faut faire le boss de l'ile, la on a mis le Dragon Cochon, mais comme chaque boss de l'ile il faut le
   refaire dans sa version hardcore », puis « Moon aussi etait pas trop mal, Moon peut-etre un poil plus simple que Scorpal mais l'idee c'est ca : beaucoup de vie,
   plusieurs types de sorts differents, des delais de recuperation et d'envoi assez faibles, et la rage qui booste tout de 5 % », Mathieu). Sa semaine : celle du
   samedi 05/12/2026 (cle du vendredi 04/12), deja dans la rotation (ROTATION_ILE_BOSS, 27-arene.js).
   - Sa vie est sans fin sur l'ile (les paliers de l'alliance), et la rage de l'ile le renforce deja de 5 % de tout toutes les 15 s (ENRAGE_ILE) : rien a changer la.
   - Renforce sur l'ile comme Moon le Titan (RENFORT_ILE) : tous ses sorts plus souvent et plus vite lances (crachat 4 s au lieu de 6, charge 4,5 au lieu de 6,5 avec
     1,4 s pour esquiver au lieu de 1,7, envol 4,5 au lieu de 5,5 avec 1,6 s au lieu de 2, ecrasement 6,5 au lieu de 9 et plus large, bain de boue 7 s apres le
     precedent au lieu de 10, plus grand), un coup toutes les 1,2 s (1,5), armure 45 % (35), coups +30 %, Cochons de Farle toutes les 12 s (16), 4,5 de vitesse sur
     l'ile (contre le kite, comme Moon et Scorpal).
   - Deux sorts en plus, sur l'ile seulement (MONSTRES.dragonCochon.titan) :
     . le SOUFFLE DE FLAMMES : le dragon qu'il cache se reveille ; il crache un large cone de feu vers toi (capSouffle, le meme feu que Crocabulia, plus large),
       et le sol brule derriere 3 s, en flammes BLEUES depuis le 05/12 au soir (« fais-lui des flammes bleues », Mathieu : FEU_BLEU, 22b-effets.js). Au corps a corps, passe dans son dos ; de loin, sors du cone par le cote ;
     . les GEYSERS DE FANGE : il se cabre et frappe le sol ; cinq geysers de boue jaillissent l'un apres l'autre sous tes pieds, chacun la ou tu es quand il
       s'annonce : il faut bouger sans arret. Chacun laisse une petite flaque qui ralentit 3 s.
   - Retouches du 05/12 au soir (Mathieu) : son crachat de boue part en QUATRE boules d'un coup, une sur toi et trois autour, a 6,5 a 8, avec un passage entre deux
     cercles (boueN, boueEcart, capBoue) ; ses geysers de fange en colonne pleine et opaque (« trop transparent, pour de l'eau ca passe, pour de la boue pas trop » : geyserEau, opt.epais).
   D'abord a l'essai dans le mode test (RENFORT_ILE_ESSAI, VITESSE_ILE_ESSAI), puis SORTI POUR TOUS le 05/12/2026 (DC_TITAN_POUR_TOUS : RENFORT_ILE, VITESSE_ILE). */
const DC_TITAN_POUR_TOUS = true; /* (05/12/2026 : « Oui, sors-le pour tous », Mathieu, au formulaire, sur la planche des captures en jeu) */
/* (et son essai de la semaine contre le Dragon Cochon normal, 84 329 avec Rorschach-cra, le seul joue avant la sortie du titan : remis a zero, « Le remettre a zero », Mathieu ; CORRECTIONS_ILE, 27-arene.js, une seule fois) */
CORRECTIONS_ILE.push({ nom: 'Rorschach-cra', cle: '2026-12-04', si: 84329 });
const DC_TITAN = {
  souffle: { periode: 7, R: 13, ouv: 0.55, sol: 4, prepa: 1.1, solX: 0.2 }, /* (05/12/2026 au soir, Mathieu : cone de 13 au lieu de 11, 1,1 s pour esquiver au lieu de 1, sol en feu 4 s au lieu de 3 et deux fois plus brulant, 244 toutes les 0,5 s) */ /* (ouv : la demi-ouverture du cone, en radians, 0,5 et 7 de long chez Crocabulia) */
  geysers: { periode: 9, n: 5, ecart: 0.5, prepa: 1.2 /* (1,2 s pour esquiver depuis le 05/12/2026 tard, Mathieu ; 0,9 juste avant, 1,0 a l'origine) */, R: 2.1, x: 0.8, flaque: 3, portee: 24 },
};
MONSTRES.dragonCochon.titan = DC_TITAN;
MONSTRES.dragonCochon.iconeIle = 'dragon-cochon-titan'; /* (son portrait de titan sur l'ile et sur l'accueil, 05/12/2026, « change l'image du boss dans l'ile du boss », Mathieu : rendu du modele en jeu, teinte Indigo, halo bleu pour se lire sur les fonds sombres) */
{ const R = { d: { cadence: 1.2, armure: 0.45, boue: 4, boueR: 2.6, boueN: 4, boueEcart: 6.5, charge: 4.5, chargeMax: 28, chargePrepa: 1.2 /* (1,2 s pour esquiver depuis le 05/12/2026 tard, Mathieu ; 1,0 juste avant) */, chargeLarg: 2.28, bondit: 4.5, bondPrepa: 1.2, /* (05/12/2026 au soir, Mathieu : charge 1 s pour esquiver au lieu de 1,4, portee doublee (28 au lieu de 14), bande 20 % plus large (2,28 au lieu de 1,9) ; envol 1,2 s au lieu de 1,6) */ bonditR: 3.0, bonditPortee: 15,
    seisme: 6.5, seismeR: 4.4, seismeDuree: 1.2, bain: Object.assign({}, MONSTRES.dragonCochon.bain, { repos: 9, R: 11, n: 12, v: 1.5 }) /* (05/12/2026 tard, Mathieu : de nouveau 9 s apres la fin de la boue au lieu de 7, et x1,5 de vitesse dans la boue au lieu de x1,6, il y courait trop vite) */,
    sortsX: { charge: 1.2, seisme: 0.9, boue: 0.7 }, souffle: DC_TITAN.souffle.periode, souffleR: DC_TITAN.souffle.R, souffleOuv: DC_TITAN.souffle.ouv, souffleSol: DC_TITAN.souffle.sol, soufflePrepa: DC_TITAN.souffle.prepa, souffleSolX: DC_TITAN.souffle.solX, souffleFeu: FEU_BLEU },
    deg: 1.3, vit: 1.15, rappel: 12 };
  (DC_TITAN_POUR_TOUS ? RENFORT_ILE : RENFORT_ILE_ESSAI).dragonCochon = R;
  (DC_TITAN_POUR_TOUS ? VITESSE_ILE : VITESSE_ILE_ESSAI).dragonCochon = 4.5 / ((MONSTRES.dragonCochon.vitesse + VITESSE_PLUS_MONSTRES) * R.vit); } /* (4,5 de vitesse sur l'ile) */
/* le titan se voit (fiche, description) la ou il joue : pour tous une fois sorti, sinon dans le mode test */
const titanDCVisible = () => DC_TITAN_POUR_TOUS || (typeof MODE_TEST !== 'undefined' && MODE_TEST);
{ const D0 = MONSTRES.dragonCochon.desc, plus = ' ; sur l\'île des boss, en titan, il crache quatre boules de boue d\'un coup (une sur toi, trois autour), un large souffle de flammes bleues (passe dans son dos ou sors du cône par le côté) et fait jaillir des geysers de boue sous tes pieds, l\'un après l\'autre : ne t\'arrête pas';
  Object.defineProperty(MONSTRES.dragonCochon, 'desc', { get: () => D0 + (titanDCVisible() ? plus : ''), enumerable: true, configurable: true }); }
const titanDCIci = (mo) => !!(combat && combat.genre === 'ile' && mo && mo.type === 'dragonCochon' && mo.d.titan && renfortIle('dragonCochon') && mo.etat === 'actif' && combat.deroute == null);
/* ---------------- les geysers de fange ---------------- */
function capDcGeysers(mo, ctx) {
  if (!titanDCIci(mo) || !mo.d.titan.geysers) return; const K = mo.d.titan.geysers, { pp, sortPret } = ctx, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  if (dP > K.portee || !sortPret('dcGeyserT', K.periode)) return;
  const c0 = combat, dure = K.prepa + (K.n - 1) * K.ecart; mo.dcGeyserT = 0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); mo.bloqueT = Math.max(mo.bloqueT || 0, 0.9); mo.cd = Math.max(mo.cd || 0, 1.0); mo.frappe = 0;
  if (!c0.dcGeyserVu) { c0.dcGeyserVu = true; toast(leNom(mo.d) + ' frappe le sol : des geysers de boue vont jaillir sous tes pieds, l\'un après l\'autre. Ne t\'arrête pas !', 'alerte'); }
  /* il se cabre et retombe des pattes avant (le geste de son pietinement), la terre tremble */
  mo.dcTape = false; { let t = 0; const k = Math.max(1, (mo.haut || 3) / 3.2); effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.penche = 0; mo.hop = 0; mo.teteB = 0; return true; }
      if (t < 0.5) { const a = Math.sin(Math.min(1, t / 0.5) * Math.PI / 2); mo.penche = -0.4 * a; mo.hop = 0.8 * k * a; mo.teteB = -0.3 * a; }
      else if (t < 0.6) { const a = (t - 0.5) / 0.1; mo.penche = -0.4 + 0.6 * a; mo.hop = 0.8 * k * (1 - a) - 0.2 * a; mo.teteB = -0.3 + 0.55 * a; if (!mo.dcTape) { mo.dcTape = true; const y = solA(mo.x, mo.z); secousse(0.16, 0.3); onde(mo.x, y, mo.z, 3.6, '#8e6640', 0.5, 0.8); mottes(mo.x, y, mo.z, 10, 1.1); } }
      else { const a = Math.min(1, (t - 0.6) / 0.3); mo.penche = 0.2 * (1 - a); mo.hop = -0.2 * (1 - a); mo.teteB = 0.25 * (1 - a); if (a >= 1) { mo.dcTape = false; return true; } } return false; }); }
  /* les geysers : chacun s'annonce la ou tu es a ce moment-la, puis jaillit K.prepa plus tard */
  const C = ['#6a4524', '#a8865a', '#3e2814']; /* (la boue : le coeur, le clair, le fonce ; l'ecume #b89464 au lieu du blanc de l'eau) */
  for (let i = 0; i < K.n; i++) {
    let t = 0; const depart = i * K.ecart;
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true; if (t < depart) return false; if (mo.etat !== 'actif') return true;
      const p = paysanMesh.position, q = pointValide(mo.x, mo.z, p.x, p.z);
      zoneDanger({ mo, x: q.x, z: q.z, r: K.R, duree: K.prepa, effet: (d) => { /* (rouge comme ses autres sorts : le cercle marron se voyait mal, « mets le rond en rouge », Mathieu, 05/12/2026) */
        const y = solA(q.x, q.z); geyserEau(q.x, y, q.z, K.R, C, true, { ecume: '#b89464', epais: true }); mottes(q.x, y, q.z, 6, 0.9); secousse(0.06, 0.12);
        const p2 = paysanMesh.position; if (combat === c0 && !c0.fin && dansDanger(d, p2.x, p2.z)) blesserPerso(Math.max(1, Math.round(degSort(mo) * K.x)), mo);
        if (K.flaque > 0 && combat === c0 && !c0.fin) { /* la petite flaque qu'il laisse : dedans, ralenti */
          const f = flaqueBoue(q.x, q.z, K.R * 0.85); let u = 0;
          effets.push((d3) => { u += d3; if (combat !== c0 || c0.fin || u >= K.flaque + 0.6) { jeter(f.g); return true; }
            const k = Math.min(1, u / 0.25), fin = Math.max(0, Math.min(1, (K.flaque + 0.6 - u) / 0.6)); f.g.scale.setScalar(Math.max(0.01, k)); f.mF.opacity = 0.85 * fin; f.mB.opacity = 0.55 * fin;
            const pp3 = paysanMesh.position; if (u < K.flaque && Math.hypot(pp3.x - f.x, pp3.z - f.z) < f.r * 0.95) c0.lenteur = Math.max(c0.lenteur || 0, 0.15); return false; }); } } });
      return true; });
  }
  mo.dcFin = dure; /* (pour le banc) */
}
CAPACITES.push(capDcGeysers);
/* ---------------- ses couleurs de titan (05/12/2026, « pour la version hardcore change les couleurs du Dragon Cochon, agrandis un peu ses ailes et fais-les bleues
   comme la couleur du feu qu'il crache, et sa couleur de peau fais-la sombre, un bleu / violet sombre, et les yeux rouges ; fais-moi 3 versions de test avant de
   changer », Mathieu) : trois teintes a essayer (DC_TEINTES), posees sur une COPIE de ses matieres et de son corps (le Dragon Cochon des vagues ne change pas).
   Le corps fusionne porte ses couleurs par sommet (peau rose, ventre, plaques creme) : on les classe par teinte (creme = plaques, rose = peau, rose clair = ventre)
   et on garde leur clair-obscur ; les autres morceaux sont classes par leur couleur d'origine. DC_TEINTE_CHOIX : celle qui sera posee sur l'ile (null : aucune) */
const DC_TEINTES = {
  1: { nom: 'Indigo', corps: '#2c2a62', ventre: '#45438a', plaque: '#a9b8ff', corne: '#e6ecff', sabot: '#100e24', fente: '#0e0c22', groin: '#3a3878', aile: ['#2f8cff', '#9fe0ff'], aileLueur: 0.55, ailesX: 1.35, iris: '#ff2a1a', sclere: null, oeilLueur: 0.8, contour: '#0d0b20' },
  2: { nom: 'Violet nuit', corps: '#3b1f55', ventre: '#5a3478', plaque: '#d8c4ff', corne: '#f2e8ff', sabot: '#140a1e', fente: '#12081c', groin: '#4c2a6a', aile: ['#4aa8ff', '#bfe6ff'], aileLueur: 0.75, ailesX: 1.55, iris: '#ff1a1a', sclere: '#2a0808', oeilLueur: 1.0, contour: '#120818' },
  3: { nom: 'Abysse', corps: '#161b40', ventre: '#262f63', plaque: '#3e5bd6', corne: '#cfe0ff', sabot: '#07081a', fente: '#06071a', groin: '#202a5a', aile: ['#1e6bff', '#7fd0ff'], aileLueur: 1.0, ailesX: 1.75, iris: '#ff2200', sclere: '#ff3b1a', oeilLueur: 1.2, contour: '#05061a' },
};
let DC_TEINTE_CHOIX = 1; /* (05/12/2026 : « 1 · Indigo », Mathieu, au formulaire, sur la planche des trois versions capturees en jeu) */
function teinterDC(mo, V) {
  const P = DC_TEINTES[V]; if (!P || !mo || !mo.m) return; const m = mo.m, col = (h) => new T.Color(h), hex = (o) => '#' + o.material.color.getHexString();
  const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, teinte = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx === mn) return 0; let h = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn); h *= 60; return h < 0 ? h + 360 : h; };
  const PIECES = { '#eda17e': 'corps', '#f0a989': 'groin', '#592517': 'fente', '#482c1a': 'sabot', '#d9c89d': 'plaque', '#f3e6c5': 'plaque', '#fbf3dc': 'corne', '#f0e2bd': 'corne', '#7a481c': 'fente', '#fbf8f0': 'aile0', '#d9d7dc': 'aile1', '#371e0c': 'iris', '#fef6e0': 'sclere' };
  m.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    if (o.material.type === 'MeshBasicMaterial') { const h0 = o.userData.dcContour || (o.material.color ? hex(o) : ''); if (h0 === '#3a2b1f') { o.userData.dcContour = h0; o.material = o.material.clone(); o.material.color.set(P.contour); } return; } /* (le contour seulement : ni son ombre ni son aura) */
    if (o.material.type !== 'MeshToonMaterial') return;
    const g = o.geometry; if (g && g.attributes.color && !o.name) { /* le corps fusionne : ses couleurs par sommet */
      if (!o.userData.dcGeo0) o.userData.dcGeo0 = g; const g2 = o.userData.dcGeo0.clone(), A = g2.attributes.color, k = A.array.some((v) => v > 1.5) ? 255 : 1;
      const cP = col(P.plaque), cC = col(P.corps), cV = col(P.ventre), lRef = lum(238 / 255, 161 / 255, 127 / 255);
      for (let i = 0; i < A.count; i++) { const r = A.getX(i) / k, gg = A.getY(i) / k, b = A.getZ(i) / k, h = teinte(r, gg, b), L = lum(r, gg, b);
        const c = h > 32 ? cP.clone().multiplyScalar(Math.min(1.25, L / 0.85)) : L > 0.78 ? cV.clone() : cC.clone().multiplyScalar(Math.min(1.3, Math.max(0.6, L / lRef)));
        const f = (v) => Math.max(0, Math.min(1, v)) * k; A.setXYZ(i, f(c.r), f(c.g), f(c.b)); } /* (borne a 1 : un octet qui depasse 255 repart de zero, des plaques sortaient jaunes) */
      A.needsUpdate = true; o.geometry = g2; return; }
    const piece = PIECES[hex(o)] || (o.userData.dcPiece); if (!piece) return; o.userData.dcPiece = piece; o.material = o.material.clone();
    if (piece === 'aile0' || piece === 'aile1') { o.material.color.set(P.aile[piece === 'aile0' ? 0 : 1]); o.material.emissive = col(P.aile[0]); o.material.emissiveIntensity = P.aileLueur; }
    else if (piece === 'iris') { o.material.color.set(P.iris); o.material.emissive = col(P.iris); o.material.emissiveIntensity = P.oeilLueur; }
    else if (piece === 'sclere') { if (P.sclere) { o.material.color.set(P.sclere); if (V === 3) { o.material.emissive = col(P.sclere); o.material.emissiveIntensity = 0.6; } } }
    else o.material.color.set(P[piece]);
  });
  m.traverse((o) => { if (/^aile_[GD]$/.test(o.name || '')) o.scale.setScalar(P.ailesX); }); /* (les ailes, plus grandes, depuis l'epaule) */
  mo.dcTeinte = V;
}
/* LES AILES EN FLAMMES (05/12/2026, « mets un cote flamme a ses ailes, au niveau de son dos », puis « ameliore esthetiquement les flammes au niveau de ses ailes, on a
   l'impression que les flammes sont partout ; faut juste que ce soit leger, mais juste autour des extremites de ses ailes », Mathieu) : de petites flammes bleues
   (celles de son souffle, sans le blanc) leches au bout de chaque plume, la ou elle s'eloigne le plus de l'epaule ; elles suivent ses ailes quand elles battent */
function flammesAilesDC(mo) {
  const c0 = combat, P = FEU_BLEU, VIF = ['#bfeaff', '#4aa8ff', '#1f63ff', '#1a2f9e'], plumes = []; mo.m.traverse((o) => { if (o.isMesh && /^aile/.test(o.userData.dcPiece || '')) plumes.push(o); });
  if (!plumes.length) return; plumes.forEach((o) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); });
  const epaule = (o) => { let x = o.parent; while (x && !/^aile_[GD]$/.test(x.name || '')) x = x.parent; return x; };
  const v = new T.Vector3(), e = new T.Vector3(), k = Math.max(1, (mo.haut || 4) / 4.4); let acc = 0;
  effets.push((dt) => { if (combat !== c0 || c0.fin || mo.etat === 'mort') return true; if (!mo.m.visible) return false; acc += dt; if (acc < 0.05) return false; acc = 0;
    for (let i = 0; i < 3; i++) { const o = plumes[Math.floor(fxAlea() * plumes.length)], S = o.geometry.boundingSphere, ep = epaule(o); v.copy(S.center).applyMatrix4(o.matrixWorld);
      const r = S.radius * o.matrixWorld.getMaxScaleOnAxis(); if (ep) { ep.getWorldPosition(e); e.subVectors(v, e).normalize(); v.addScaledVector(e, r * (0.55 + 0.35 * fxAlea())); } /* (le bout de la plume : plus loin de l'epaule que son milieu) */
      emettre(FX_VIF, 1, { x: v.x, y: v.y, z: v.z, r: 0.08 * k, v: [0, 1.5 * k, 0], dv: 0.3, vie: [0.25, 0.42], taille: [0.52 * k, 0.04], c: VIF, a: 0.9, grav: -2, frein: 1.2, vrot: 4, entree: 0.03 });
      if (fxAlea() < 0.35) emettre(FX_LUM, 1, { x: v.x, y: v.y, z: v.z, r: 0.05, v: [0, 1.0 * k, 0], vie: [0.2, 0.3], taille: [0.6 * k, 0.1], c: P.lum, a: 0.4, frein: 1 }); }
    return false; });
}
/* sur l'ile, des son apparition (regleIleBoss, apparaitre) : le Dragon Cochon titan prend sa teinte et ses ailes s'embrasent */
const regleIleBossDC = regleIleBoss; regleIleBoss = function (o) { regleIleBossDC.apply(this, arguments);
  if (DC_TEINTE_CHOIX && o && o.type === 'dragonCochon' && o.m && renfortIle('dragonCochon')) { try { teinterDC(o, DC_TEINTE_CHOIX); flammesAilesDC(o); } catch (err) { /* ses couleurs d'origine */ } } };
