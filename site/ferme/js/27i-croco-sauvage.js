'use strict';
/* LE KIT DU CROCO SAUVAGE, boss de la vague 110 (18/11/2026, « ok maintenant fais son kit de sorts », Mathieu ; tout le detail dans PALIER11.md).
   L'esprit : « un croco qui te charge, qui est rapide, qui te laisse pas respirer », « a la Warwick un peu, je dis pas qu'il faut reprendre tous ces spells
   mais c'est l'idee » (le chasseur qui traque, se soigne en mordant, va plus vite vers une proie blessee). En avant-premiere dans l'Arene dev (version dev).
   - la traque : la ruee des boss (capCharge, 21-combat.js), souvent et de pres, une bande rouge breve ;
   - l'odeur du sang (passif) : plus tu as perdu de PV, plus il court et frappe vite ; sous la moitie de sa vie, ses coups le soignent ;
   - la Machoire qui retient : il bondit sur toi ; pris dans le cercle, tu es happe et secoue, plusieurs morsures ;
   - la Plongee dans la vase : il s'enfonce, une bosse de boue te suit, puis il jaillit sous toi apres un cercle rouge ;
   - la Crue de la mare : des flaques s'etalent autour de toi, elles te ralentissent et lui donnent de la vitesse ;
   - sous 30 % de sa vie, la Frenesie de sang : a quatre pattes pour de bon, plus rapide, morsures plus frequentes (22c-squelettes.js, choixAllure).
   Chiffres proposes, a valider avec Mathieu. */
const KIT_CROCO = {
  traque: { periode: 4.5, prepa: 0.8, max: 12, vitesse: 24 },
  odeur: { vit: 0.4, cad: 0.6, soin: false, soinPvMax: 0.03, seuilVol: 1 }, /* (09/12/2026, « retirer la regen du boss 110, en iop c'est ingagnable si le boss se regen », Mathieu : soin: false, ses coups ne le soignent plus ; il court et frappe toujours plus vite quand tu es blesse) */ /* (29/11/2026, « chaque coup qu'il nous fait le soigne de 3 % de ses PV max », Mathieu : a chaque coup, quelle que soit sa vie ; avant, 30 % des degats faits, sous la moitie de sa vie) */ /* (vit et cad : en plus, PV du perso a 0 ; vol : la part des degats qui le soigne, sous seuilVol de sa vie) */
  machoire: { periode: 4, min: 0, max: 10, prepa: 0.5, /* (29/11/2026, Mathieu : toutes les 4 s, 0,5 s pour esquiver ; 9 s et 0,85 s avant) */ R: 1.4, tenu: 1.5, morsures: 3, x: 0.8, saut: 2.4 },
  plongee: { periode: 15, tell: 0.15, desc: 0.25, suit: 0.7, vBosse: 16, prepa: 0.5, /* (03/12/2026, « quand il sort de terre, il met trop de temps à sortir », Mathieu, au formulaire « 1,6 s en tout » : il s'enfonce en 0,4 s (1 s avant), la bosse te suit 0,7 s (1,8 s) et court a 16 (7,5) pour te rejoindre quand meme, 0,5 s pour esquiver (0,8 s) ; 3,6 s avant) */ R: 1.8, x: 1.6, assomme: 0.6 },
  crue: { periode: 22, n: 5, R: [1.8, 2.6], duree: 12, vit: 1.35 },
  frenesie: { seuil: 0.3, vit: 1.3, sorts: 0.7 },
};
/* (« pas assez fluide et rapide dans ses mouvements, et il fait aucun degat », Mathieu : ses coups passaient par les poings du Gorille, 57 toutes les 3 s avec un
   cercle a eviter ; ce sont maintenant des coups de griffes directs, a la cadence des boss (autoX : environ 290 par coup), plus vite, et sa ruee court a quatre pattes) */
const MACHEFANGE_PV = 1.8; /* (03/12/2026, « faut rendre le boss plus dur [...] augmenter ses PV de 50 % », Mathieu, Dino l'ayant battu du premier coup en 2 min sans descendre sous 80 % de vie : vie x1,5 (1,2 avant) ; au formulaire « vitesse 5,8 et +20 % de dégâts » : deg 100,8 -> 120,96, vitesse 4,2 -> 5,8 ; « Garde + renforts » : il rappelle 2 Piranhargnes toutes les 16 s, 6 au plus (renforts), et arrive avec sa meute (PHASES_BOSS, 20-monstres.js)) */ /* (29/11/2026, « augmente tout de 20 % », Mathieu : vie et coups +20 %, deg 84 -> 100,8) */ /* (23/11/2026, la nouvelle logique : la vie du boss du palier, x1,3 le 22/11) */
Object.assign(MONSTRES.crocoBoss, { boss: true, element: 'eau', couleurSorts: ['#e2413a', '#ffb3a8', '#8a1c14'], pv: () => Math.round(pvBoss(11) * MACHEFANGE_PV), deg: () => 120.96, renforts: ['piranha', 'Piranhargnes'], /* (22/11/2026, equilibrage : x1,3 de vie, 171 523 PV, et coups de 66 a 84 ; la 110 se finissait avec 3,4 vies du bot contre 7 pour la 109) */ autoX: 2.0, degSort: 1.7, cadence: 1.0, vitesse: 5.8, portee: 3.0, ombre: 4.2, armure: 0.2, gestes: { charge: 'charge' },
  charge: KIT_CROCO.traque.periode, chargePrepa: KIT_CROCO.traque.prepa, chargeMax: KIT_CROCO.traque.max, chargeVitesse: KIT_CROCO.traque.vitesse,
  machoire: KIT_CROCO.machoire, plongeeVase: KIT_CROCO.plongee, crue: KIT_CROCO.crue, odeurSang: KIT_CROCO.odeur, frenesie: KIT_CROCO.frenesie,
  desc: 'le chasseur de la mare, il ne te laisse pas respirer : il fonce sur toi dès que tu t\'éloignes (sors de la bande rouge), plus tu es blessé plus il est rapide. Il bondit pour te happer et te secouer (sors du cercle rouge), plonge dans la vase et jaillit sous toi, fait déborder la mare (les flaques te ralentissent, lui accélèrent), et sous 30 % de vie il passe à quatre pattes : la frénésie de sang' });

/* ses coups le soignent : la part des degats qu'il vient de te faire, sous la moitie de sa vie (l'odeur du sang) */
const blesserPerso0 = blesserPerso; blesserPerso = function (n, mo) { /* (renvoie le resultat du coup : la malediction du Lemurien ne s'accroche que si le coup touche ; oublie le 18/11/2026, corrige le soir meme) */
  const c = combat, avant = c && c.pv, ok = blesserPerso0(n, mo);
  const O = mo && mo.d && mo.d.odeurSang; if (!O || O.soin === false || !c || avant == null || mo.etat === 'mort' || mo.pv >= mo.pvMax * O.seuilVol) return ok;
  const pris = avant - c.pv; if (pris <= 0) return ok; const h = Math.max(1, Math.round(O.soinPvMax ? mo.pvMax * O.soinPvMax : pris * O.vol)); mo.pv = Math.min(mo.pvMax, mo.pv + h);
  chiffre('+' + h, new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 4) - 0.2, mo.z), 'soin');
  if (!c.volCrocoVu) { c.volCrocoVu = true; toast(leNom(mo.d) + ' se nourrit de tes blessures : chacun de ses coups le soigne !', 'alerte'); }
  return ok;
};
function capOdeurSang(mo, ctx) { /* le passif, et la frenesie sous 30 % */
  const O = mo.d.odeurSang; if (!O || mo.etat !== 'actif' || !combat) return; const c = combat, F = mo.d.frenesie;
  const f = Math.max(0, Math.min(1, 1 - c.pv / Math.max(1, c.pvMax)));
  if (F && !mo.frenesie && mo.pv < mo.pvMax * (c.difficile ? DUR.rage : F.seuil)) {
    mo.frenesie = true; mo.enrage = true; { const d0 = mo.d; mo.d = Object.assign({}, d0, { element: 'sang' }); auraRageCorps(mo); mo.d = d0; } /* (une aura de sang, pas celle de l'eau : en blanc-bleu, il devenait un monstre de glace, 19/11/2026) */ pouf(mo.x, mo.m.position.y, mo.z, 3.5, '#e2413a'); secousse(0.12, 0.4); gesteSort(mo, 'rugir', 0.6); mo.bloqueT = Math.max(mo.bloqueT || 0, 0.9);
    toast('Frénésie de sang ! ' + leNom(mo.d) + ' passe à quatre pattes : plus rapide, il mord bien plus souvent !', 'alerte'); }
  if (mo.vitBase == null) mo.vitBase = mo.vitM || 1;
  mo.vitM = mo.vitBase * (1 + O.vit * f) * (mo.dansCrue ? mo.d.crue.vit : 1) * (mo.frenesie ? F.vit : 1);
  if (mo.cd > 0) mo.cd -= ctx.dt * (O.cad * f + (mo.frenesie ? 0.4 : 0)); /* (il frappe plus vite : sa recharge fond plus vite) */
  if (f > 0.5 && !c.odeurVu) { c.odeurVu = true; toast(leNom(mo.d) + ' sent ton sang : plus tu es blessé, plus il est rapide !', 'alerte'); }
}
/* LA MACHOIRE QUI RETIENT : il bondit sur le cercle rouge ; pris dedans, tu es happe (colle sur place) et il te secoue, plusieurs morsures */
function capMachoire(mo, ctx) {
  const M = mo.d.machoire; if (!M || mo.etat !== 'actif' || mo.plonge || mo.geste) return; const { pp, sortPret } = ctx, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  const per = M.periode * (mo.frenesie ? mo.d.frenesie.sorts : 1);
  if (!sortPret('machoireT', per)) return; if (dP < M.min || dP > M.max || combat.colle > 0) { mo.machoireT = per - 0.4; return; }
  const c0 = combat, x0 = mo.x, z0 = mo.z, cx = pp.x, cz = pp.z, a = Math.atan2(cx - x0, cz - z0), fx = cx - Math.sin(a) * 1.1, fz = cz - Math.cos(a) * 1.1;
  mo.machoireT = 0; mo.ry = a; mo.bloqueT = M.prepa + M.tenu + 0.5; mo.cd = Math.max(mo.cd || 0, M.prepa + M.tenu + 0.3); mo.frappe = 0.3; mo.saute = true;
  gesteSort(mo, gesteDe(mo, 'bond', 'coup'), M.prepa);
  if (!c0.machoireVu) { c0.machoireVu = true; toast(leNom(mo.d) + ' bondit pour te happer : sors du cercle rouge, sinon il te tient et te secoue !', 'alerte'); }
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.hop = 0; mo.saute = false; return true; }
    const k = Math.min(1, t / M.prepa); mo.x = x0 + (fx - x0) * k; mo.z = z0 + (fz - z0) * k; mo.hop = M.saut * 4 * k * (1 - k); if (k >= 1) { mo.hop = 0; mo.saute = false; return true; } return false; });
  zoneDanger({ mo, x: cx, z: cz, r: M.R, duree: M.prepa, effet: (d) => {
    const y = solA(cx, cz); secousse(0.1, 0.25); impactEau(cx, cz, M.R); const p2 = paysanMesh.position;
    if (!dansDanger(d, p2.x, p2.z) || combat !== c0 || c0.fin) { mo.bloqueT = 0.3; return; }
    coller(M.tenu, 'Happé !'); let u = 0, n = 0; const pas = M.tenu / M.morsures;
    effets.push((dt) => { u += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.m.rotation.z = 0; return true; }
      mo.m.rotation.z = Math.sin(u * 28) * 0.14; /* (il secoue la tete) */
      if (u >= pas * (n + 0.5) && n < M.morsures) { n++; blesserPerso(Math.max(1, Math.round(degSort(mo) * M.x)), mo); const q = paysanMesh.position.clone(); q.y += 1.2; pouf(q.x, q.y, q.z, 0.9, '#b3261e'); }
      if (u >= M.tenu) { mo.m.rotation.z = 0; mo.bloqueT = 0.3; return true; } return false; }); } });
}
/* LA PLONGEE DANS LA VASE : il s'enfonce, une bosse de boue te suit sous le sol, puis il jaillit sous toi apres un cercle rouge */
function capPlongeeVase(mo, ctx) {
  const P = mo.d.plongeeVase; if (!P || mo.etat !== 'actif' || mo.plonge || mo.geste) return; const { sortPret } = ctx;
  if (!sortPret('plongeeT', P.periode * (mo.frenesie ? mo.d.frenesie.sorts : 1)) || combat.colle > 0) return;
  const c0 = combat, x0 = mo.x, z0 = mo.z, y0 = solA(x0, z0), H = (mo.haut || 4) * 1.05, TELL = P.tell != null ? P.tell : 0.4, DESC = P.desc != null ? P.desc : 0.6;
  mo.plongeeT = 0; mo.plonge = true; mo.bloqueT = TELL + DESC + P.suit + P.prepa + 1.2;
  if (!c0.plongeeVu) { c0.plongeeVu = true; toast(leNom(mo.d) + ' plonge dans la vase : la bosse de boue te suit, il va jaillir sous toi. Sors du cercle rouge !', 'alerte'); }
  const bosse = new T.Mesh(new T.SphereGeometry(0.95, 14, 8), new T.MeshLambertMaterial({ color: '#5a3d22' })); bosse.scale.set(1, 0.32, 1); bosse.visible = false; scene.add(bosse);
  let t = 0, etape = 0, bx = x0, bz = z0, cx = 0, cz = 0;
  const finir = () => { jeter(bosse); mo.hop = 0; mo.plonge = false; if (mo.etat === 'enfoui') mo.etat = 'actif'; mo.m.visible = true; if (mo.ombreM) mo.ombreM.visible = true; };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat === 'mort') { finir(); return true; }
    if (t < TELL) { if (Math.random() < dt * 20) poussiere(x0 + (Math.random() - 0.5) * 3, y0, z0 + (Math.random() - 0.5) * 3, 1, 0.5, '#5a3d22'); return false; } /* (la vase bouillonne autour de lui) */
    if (t < TELL + DESC) { const k = (t - TELL) / DESC; mo.hop = -H * k * k; if (Math.random() < dt * 25) mottes(x0, y0, z0, 2, 1.4); return false; } /* (il s'enfonce) */
    if (etape === 0) { etape = 1; mo.hop = 0; mo.etat = 'enfoui'; mo.m.visible = false; mo.barre.hidden = true; if (mo.ombreM) mo.ombreM.visible = false; secousse(0.1, 0.25); impactEau(x0, z0, 2.2); bosse.visible = true; }
    const p2 = paysanMesh.position;
    if (t < TELL + DESC + P.suit) { const dx = p2.x - bx, dz = p2.z - bz, L = Math.hypot(dx, dz); if (L > 0.3) { const s = Math.min(L, P.vBosse * dt); bx += dx / L * s; bz += dz / L * s; }
      bosse.position.set(bx, solA(bx, bz) + 0.05, bz); bosse.scale.y = 0.28 + 0.06 * Math.sin(t * 18); if (Math.random() < dt * 22) mottes(bx, solA(bx, bz), bz, 1, 0.6); return false; } /* (la bosse de boue te suit) */
    if (etape === 1) { etape = 2; cx = bx; cz = bz;
      zoneDanger({ mo, x: cx, z: cz, r: P.R, duree: P.prepa, effet: (d) => { const p3 = paysanMesh.position; impactEau(cx, cz, P.R * 1.2); mottes(cx, solA(cx, cz), cz, 12, 2.2); secousse(0.16, 0.35);
        if (dansDanger(d, p3.x, p3.z) && combat === c0 && !c0.fin) { blesserPerso(Math.max(1, Math.round(degSort(mo) * P.x)), mo); c0.assomme = Math.max(c0.assomme || 0, P.assomme); const q = p3.clone(); q.y += 2.1; chiffre('Assommé !', q, 'vol'); } } }); }
    if (t < TELL + DESC + P.suit + P.prepa) { bosse.scale.y = 0.3 + 0.1 * Math.sin(t * 30); return false; }
    jeter(bosse); mo.x = cx; mo.z = cz; mo.y = solA(cx, cz); mo.dep = { x: cx, y: mo.y - H, z: cz, friche: true }; mo.t = 0; mo.etat = 'grimpe'; mo.m.visible = true; if (mo.ombreM) mo.ombreM.visible = true; mo.hop = 0;
    mo.ry = Math.atan2(paysanMesh.position.x - cx, paysanMesh.position.z - cz); mo.m.rotation.y = mo.ry; mo.plonge = false; mo.plongeeT = 0; mo.bloqueT = 0.3; mo.cd = Math.min(mo.cd || 0, 0.5); return true; });
}
/* LA CRUE DE LA MARE : il rugit, des flaques s'etalent autour de toi ; dedans tu es ralenti (comme la vase du Crapaud), lui court plus vite */
function capCrue(mo, ctx) {
  const C = mo.d.crue; if (!C || mo.etat !== 'actif' || mo.plonge || mo.geste) return; const { pp, sortPret } = ctx; mo.dansCrue = false;
  const c0 = combat, fl = (c0.flaquesCrue || []).filter((f) => f.vie > 0);
  if (fl.length) { const dedans = (x, z) => fl.some((f) => Math.hypot(x - f.x, z - f.z) < f.r * f.k); mo.dansCrue = dedans(mo.x, mo.z); if (dedans(pp.x, pp.z)) c0.vase = Math.max(c0.vase || 0, 0.2); return; }
  if (!sortPret('crueT', C.periode * (mo.frenesie ? mo.d.frenesie.sorts : 1))) return;
  mo.crueT = 0; mo.bloqueT = 1.0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); gesteSort(mo, gesteDe(mo, 'crue', 'rugir'), 0.5);
  if (!c0.crueVu) { c0.crueVu = true; toast(leNom(mo.d) + ' fait déborder la mare : dans les flaques, tu es ralenti et lui court plus vite. Restes-en dehors !', 'alerte'); }
  const L = []; for (let k = 0; k < C.n * 3 && L.length < C.n; k++) { const a = Math.random() * 6.28, d = k === 0 ? 0 : 2.5 + Math.random() * 5, q = pointValide(pp.x, pp.z, pp.x + Math.sin(a) * d, pp.z + Math.cos(a) * d);
    if (solSort(q.x, q.z) && !L.some((f) => Math.hypot(f.x - q.x, f.z - q.z) < 2.2)) L.push({ x: q.x, z: q.z, r: C.R[0] + Math.random() * (C.R[1] - C.R[0]), k: 0, vie: C.duree }); }
  L.forEach((f) => { const y = solA(f.x, f.z) + 0.04, g = new T.Group(); g.position.set(f.x, y, f.z);
    const eau = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: '#3d6b6e', transparent: true, opacity: 0.6, depthWrite: false })); eau.rotation.x = -Math.PI / 2; eau.renderOrder = 2;
    const bord = new T.Mesh(new T.RingGeometry(0.9, 1, 40), new T.MeshBasicMaterial({ color: '#8fc4c0', transparent: true, opacity: 0.75, depthWrite: false })); bord.rotation.x = -Math.PI / 2; bord.renderOrder = 3; g.add(eau); g.add(bord); g.scale.setScalar(0.01); scene.add(g); f.g = g; f.eau = eau; impactEau(f.x, f.z, 1.2); });
  c0.flaquesCrue = L; let t = 0;
  effets.push((dt) => { t += dt; const fin = combat !== c0 || c0.fin; L.forEach((f) => { f.vie -= dt; f.k = fin ? 0 : Math.min(1, t / 0.8) * Math.min(1, Math.max(0, f.vie) / 1.0); f.g.scale.setScalar(Math.max(0.01, f.r * f.k));
      f.eau.material.opacity = 0.5 + 0.1 * Math.sin(t * 3 + f.x); if (!fin && f.k > 0.5 && Math.random() < dt * 2.5) onde(f.x + (Math.random() - 0.5) * f.r, solA(f.x, f.z) + 0.06, f.z + (Math.random() - 0.5) * f.r, 0.5, '#bfe6e2', 0.6); });
    if (fin || L.every((f) => f.vie <= 0)) { L.forEach((f) => jeter(f.g)); if (c0.flaquesCrue === L) c0.flaquesCrue = null; return true; } return false; });
}
CAPACITES_AVANT.push(capOdeurSang); CAPACITES.push(capMachoire, capPlongeeVase, capCrue);
/* (18/11/2026, « je garde l'ardoise », Mathieu : sa couleur est cuite dans son modele, gris-bleu sombre et crete rouge ; les essais albinos et ardoise de l'Arene
   dev sont retires) */

/* SES ATTAQUES ET SA RUEE (18/11/2026, « les autos il ne bouge meme pas ses bras ; 4 types d'auto : coup de griffe violent bras gauche avec elan, coup de griffe
   de haut en bas qui tape vite, coup de queue a 360 degres, et une morsure. Quand il fonce en ligne, il glisse sur le sol : fais-le courir tres vite, ou sauter
   en ligne depuis ses deux pattes et atterrir sur 4 pattes, avec mouvements de tete, de corps et de queue », puis « n'hesite pas sur les petits effets de vent,
   de sol qui se fend sous ses sauts », Mathieu). Ses gestes sont dans son modele (blender/monstre-anime.py, crocoBoss2) : coup_1 la griffe avec elan, coup_2 la
   griffe de haut en bas (bras gauche), coup_3 la morsure, queue (sa pose basse pour tourner), ruee (accroupi, bond, atterrissage a quatre pattes), secoue, plonge.
   - ses autos : le jeu tire l'un des trois coups ; chacun a son effet (vent de la griffe, sol fendu sous la frappe d'en haut, il se jette en avant pour mordre) ;
   - le coup de queue : de pres, un cercle bleu autour de lui, il arme puis tourne sur lui-meme, sa queue fauche tout le cercle et te repousse ;
   - la ruee remplace la charge des boss : une bande rouge, il s'accroupit, bondit le long de la bande et retombe a quatre pattes, le sol se fend ; sur son
     passage, tu es touche et repousse */
Object.assign(KIT_CROCO, {
  ruee: { periode: 4.5, prepa: 0.8, max: 12, vitesse: 17, decolle: 0.55, atterrit: 1.25, x: 1.2, repousse: 1.6, haut: 0.25, suite: 2, suiteFrenesie: 3, suitePrepa: 0.6 }, /* (03/12/2026, « augmenter son nombre de dash d'affilée », Mathieu, au formulaire « 2, puis 3 en frénésie » : a peine retombe, il repart sur toi, la bande revisee, 0,6 s pour en sortir) */
  queue: { periode: 6, R: 3.8, prepa: 0.7, tour: 0.85, x: 1.1, repousse: 1.4 }, /* (tour : 0,45 s avant, illisible en 4 images, « analyse ta propre video », Mathieu) */
});
Object.assign(MONSTRES.crocoBoss, { charge: 0, ruee: KIT_CROCO.ruee, queue360: KIT_CROCO.queue, portee: 3.8, elanCoup: 0.75, coupDuree: 1.05, corps: 2.9, /* (portee : il se tenait au-dessus du perso ; elanCoup : son elan durait une ou deux images, 18/11/2026) */
  desc: 'le chasseur de la mare, il ne te laisse pas respirer : griffes, morsures, et de près il fauche tout autour de lui avec sa queue (sors du cercle bleu). Dès que tu t\'éloignes, il bondit sur toi le long d\'une bande rouge, deux fois de suite. Il arrive avec sa meute et rappelle des Piranhargnes. Plus tu es blessé plus il est rapide, et chacun de ses coups le soigne. Il bondit pour te happer et te secouer (sors du cercle rouge), plonge dans la vase et jaillit sous toi, fait déborder la mare (les flaques te ralentissent, lui accélèrent), et sous 30 % de vie il passe à quatre pattes : la frénésie de sang' });
GROUPES_DEV.crocoBoss.nom = 'Le boss de la 110 : le Croco sauvage';
const devant = (mo, d) => ({ x: mo.x + Math.sin(mo.ry) * d, z: mo.z + Math.cos(mo.ry) * d });
/* le vent d'une griffe : un croissant blanc qui balaie devant lui et s'efface (a plat pour la griffe de cote, debout pour celle d'en haut) */
function griffeVent(mo, debout) {
  const H = mo.haut || 4.6, g = new T.Group(), mats = [];
  for (const [r, l, op] of [[2.2, 0.5, 0.75], [1.75, 0.3, 0.5]]) { const m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
    const a = new T.Mesh(new T.RingGeometry(r - l * 0.5, r, 28, 1, -1.2, 2.4), m); mats.push(m); g.add(a); }
  if (debout) { g.rotation.set(0, mo.ry + Math.PI / 2, 0); g.children.forEach((a) => { a.rotation.z = Math.PI / 2; }); g.position.set(mo.x + Math.sin(mo.ry) * 1.2, mo.m.position.y + H * 0.4, mo.z + Math.cos(mo.ry) * 1.2); }
  else { g.children.forEach((a) => { a.rotation.x = -Math.PI / 2; }); g.rotation.y = mo.ry + Math.PI / 2; g.position.set(mo.x, mo.m.position.y + H * 0.42, mo.z); }
  sansClic(g); scene.add(g); let t = 0;
  effets.push((dt) => { t += dt; const k = t / 0.28; g.scale.setScalar(0.8 + 0.5 * k); g.rotation.y += dt * (debout ? 0 : -7); mats.forEach((m, i) => { m.opacity = (i ? 0.5 : 0.75) * Math.max(0, 1 - k); }); if (k >= 1) { jeter(g); return true; } return false; });
  const p = devant(mo, 1.8); emettre(FX_VIF, 10, { x: p.x, y: mo.m.position.y + H * 0.4, z: p.z, r: 0.6, dv: 6, vie: [0.15, 0.3], taille: [0.09, 0.03], c: ['#ffffff', '#e8f4ff'], a: 0.9, etire: 0.05 });
}
/* chaque auto a son effet, a l'instant ou elle touche (le coup joue est celui du squelette a cet instant) */
const blesserPersoCroco = blesserPerso; blesserPerso = function (n, mo) {
  const an = mo && mo.d && mo.d.queue360 && mo.m && mo.m.userData.anim, cour = an ? String(an.cour || '') : '', ok = blesserPersoCroco(n, mo);
  if (!an || !cour.startsWith('coup_') || !combat) return ok; const p = paysanMesh.position;
  if (cour === 'coup_1') { griffeVent(mo, false); if (ok) pouf(p.x, p.y + 1.3, p.z, 0.8, '#b3261e'); }
  else if (cour === 'coup_2') { griffeVent(mo, true); const q = devant(mo, 2.1), yq = solA(q.x, q.z); solFendu(q.x, yq, q.z, 1.3, false); poussiere(q.x, yq, q.z, 5, 0.7, '#9a8a70'); mottes(q.x, yq, q.z, 3, 0.9); } /* (sans secousse de l'ecran : a chaque coup, ca faisait trembler l'image, 18/11/2026) */
  else if (cour === 'coup_3') { /* (il se jette en avant, gueule la premiere : voir allongeCroco) */
    if (ok) { pouf(p.x, p.y + 1.1, p.z, 1.0, '#b3261e'); emettre(FX_VIF, 8, { x: p.x, y: p.y + 1.1, z: p.z, r: 0.3, dv: 3, vie: [0.2, 0.35], taille: [0.1, 0.04], c: ['#ffffff', '#ff6a5a'], a: 0.9 }); } }
  return ok;
};
/* le coup de queue a 360 degres */
function capQueue(mo, ctx) {
  const Q = mo.d.queue360; if (!Q || mo.etat !== 'actif' || mo.plonge || mo.geste || mo.rueeOn) return; const { pp, sortPret } = ctx;
  if (Q.avance && (ctx.bloque || mo.bloqueT > 0)) { mo.queueT = (mo.queueT == null ? Q.periode - 3 : mo.queueT) + ctx.dt; return; } /* (sa recharge court aussi pendant ses autres sorts : sinon il ne partait qu'une fois par combat, 27/12/2026) */
  if (!sortPret('queueT', Q.periode * (mo.frenesie ? mo.d.frenesie.sorts : 1)) || Math.hypot(pp.x - mo.x, pp.z - mo.z) > Q.R - 0.3) return; /* (pret, il attend que tu sois tout pres) */
  const an = mo.m.userData.anim, c0 = combat, x0 = mo.x, z0 = mo.z; mo.queueT = 0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z);
  mo.bloqueT = Q.prepa + Q.tour + 0.3; mo.cd = Math.max(mo.cd || 0, Q.prepa + Q.tour + 0.2);
  if (an && an.F.queue) { jouerAnim(an, an.F.queue[0], 0.12); mo.geste = { t: 0, d: Q.prepa + Q.tour + 0.2 }; }
  if (!c0.queueVu) { c0.queueVu = true; toast(leNom(mo.d) + ' arme sa queue pour tout faucher autour de lui : sors du cercle bleu !', 'alerte'); }
  let t = 0; const T0 = Q.prepa - (Q.avance ? Q.tour * 0.5 : 0), fin = () => { mo.tourne = 0; mo.hop = 0; return true; }; /* (avance, 27/12/2026 : le tour part plus tot, sa queue passe sur toi a l'instant ou le cercle frappe ; le cercle, lui, ne change pas) */
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return fin();
    if (t < T0) { const a = Math.min(1, t / T0), e = a * a * (3 - 2 * a); mo.tourne = -1.2 * e; return false; } /* (il arme, le corps tourne en arriere) */
    const u = Math.min(1, (t - T0) / Q.tour), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; mo.tourne = -1.2 + e * (Math.PI * 2 + 1.2); mo.hop = 0.3 * Math.sin(u * Math.PI); /* (il accelere puis freine : un vrai tour, lisible) */
    const b = mo.ry + mo.tourne + Math.PI, r = Q.R * 0.85, q = { x: mo.x + Math.sin(b) * r, z: mo.z + Math.cos(b) * r }, yq = solA(q.x, q.z); /* (le bout de la queue rase le sol) */
    if (Math.random() < dt * 40) poussiere(q.x, yq, q.z, 2, 0.6, '#b8a888');
    emettre(FX_VIF, 2, { x: q.x, y: yq + 0.6, z: q.z, r: 0.3, v: [Math.cos(b) * 7, 0.5, -Math.sin(b) * 7], vie: [0.15, 0.3], taille: [0.08, 0.03], c: ['#ffffff', '#dfefff'], a: 0.8, etire: 0.05 });
    if (u >= 1) return fin(); return false; });
  zoneDanger({ mo, x: x0, z: z0, r: Q.R, duree: Q.prepa, couleur: COULEUR_CAC, effet: (d) => { const y = solA(x0, z0);
    onde(x0, y + 0.05, z0, Q.R, '#ffffff', 0.4, 0.8); onde(x0, y + 0.05, z0, Q.R * 0.8, COULEUR_CAC, 0.45, 0.5, true); secousse(0.08, 0.2);
    const p = paysanMesh.position; if (dansDanger(d, p.x, p.z) && combat === c0 && !c0.fin) { blesserPerso(Math.max(1, Math.round(degSort(mo) * Q.x)), mo); repousserPerso(mo, Q.repousse); } } });
}
/* la ruee : accroupi pendant la bande, il bondit le long de la bande et retombe a quatre pattes ; son geste suit la ruee (decollage a la fin de la bande,
   atterrissage au bout) */
function capRuee(mo, ctx) {
  const R = mo.d.ruee; if (!R || mo.etat !== 'actif' || mo.plonge || mo.geste || mo.rueeOn) return; const { pp, sortPret } = ctx;
  const per = R.periode * (mo.frenesie ? mo.d.frenesie.sorts : 1), dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  if (!sortPret('rueeT', per)) return; if (dP < 3.2 || dP > R.max || combat.colle > 0) { mo.rueeT = per - 0.3; return; }
  partirRuee(mo, pp, ((mo.frenesie && R.suiteFrenesie) || R.suite || 1) - 1, false);
}
/* une ruee : la premiere (capRuee), ou la suivante de la serie, lancee a l'instant ou il retombe (reste : celles qui suivront ; suite : pas la premiere) */
function partirRuee(mo, pp, reste, suite) {
  const R = mo.d.ruee, PREPA = suite ? (R.suitePrepa || R.prepa) : R.prepa, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  const c0 = combat, x0 = mo.x, z0 = mo.z, a = Math.atan2(pp.x - x0, pp.z - z0), L = Math.min(R.max + 2, dP + Math.max(2.5, (mo.d.corps || 0) + 0.3)), f = pointValide /* (il retombe au-dela de son corps : 2,5 apres toi, il etait aussitot repousse de 1,5, 12/12/2026) */(x0, z0, x0 + Math.sin(a) * L, z0 + Math.cos(a) * L);
  const D = Math.max(0.45, Math.hypot(f.x - x0, f.z - z0) / R.vitesse), an = mo.m.userData.anim, nom = an && an.F.ruee && an.F.ruee[0];
  mo.rueeT = 0; mo.rueeOn = true; mo.ry = a; mo.bloqueT = PREPA + D + 0.45; mo.cd = Math.max(mo.cd || 0, PREPA + D + 0.3);
  const ac = nom ? jouerAnim(an, nom, 0.12) : null; if (ac) { ac.timeScale = R.decolle / PREPA; mo.geste = { t: 0, d: PREPA + D + 0.4 }; }
  if (suite && !c0.rueeSuiteVu) { c0.rueeSuiteVu = true; toast(leNom(mo.d) + ' enchaîne les ruées : à peine retombé, il repart sur toi. Sors de la nouvelle bande rouge !', 'alerte'); }
  if (!c0.rueeVu) { c0.rueeVu = true; toast(leNom(mo.d) + ' s\'accroupit pour bondir sur toi : sors de la bande rouge !', 'alerte'); }
  let t = 0, touche = false, parti = false; const fin = () => { mo.rueeOn = false; mo.hop = 0; return true; };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.piegeT > 0) return fin(); /* (piegeT : pris dans un piege a dents, sa ruee s'arrete net, 29i-piege-dents.js) */ const y = solA(mo.x, mo.z);
    if (t < PREPA) { mo.ry = a; if (Math.random() < dt * 12) poussiere(x0 - Math.sin(a) * 1.2, y, z0 - Math.cos(a) * 1.2, 1, 0.5, '#9a8a70'); return false; } /* (il gratte le sol, ramasse) */
    if (!parti) { parti = true; if (ac) ac.timeScale = (R.atterrit - R.decolle) / D; poussiere(x0, y, z0, 8, 1.0, '#9a8a70'); mottes(x0, y, z0, 4, 1.2); secousse(0.05, 0.12); } /* (il decolle) */
    const k = Math.min(1, (t - PREPA) / D); mo.x = x0 + (f.x - x0) * k; mo.z = z0 + (f.z - z0) * k; mo.hop = R.haut * Math.sin(k * Math.PI);
    for (const sgn of [-1, 1]) emettre(FX_VIF, 1, { x: mo.x + Math.cos(a) * 1.4 * sgn, y: y + 1 + Math.random() * 2, z: mo.z - Math.sin(a) * 1.4 * sgn, v: [-Math.sin(a) * 11, 0, -Math.cos(a) * 11], vie: [0.15, 0.25], taille: [0.08, 0.03], c: ['#ffffff', '#e4f0ff'], a: 0.85, etire: 0.05 }); /* (le vent de sa course) */
    const p2 = paysanMesh.position; if (!touche && Math.hypot(p2.x - mo.x, p2.z - mo.z) < 1.9) { touche = true; blesserPerso(Math.max(1, Math.round(degSort(mo) * R.x)), mo); repousserPerso(mo, R.repousse); }
    if (k >= 1) { const yf = solA(f.x, f.z); solFendu(f.x, yf, f.z, 2.4, false); poussiere(f.x, yf, f.z, 12, 1.4, '#9a8a70'); mottes(f.x, yf, f.z, 8, 1.6); onde(f.x, yf + 0.05, f.z, 2.6, '#ffffff', 0.35, 0.5); secousse(0.14, 0.3); /* (il retombe a quatre pattes : le sol se fend) */
      if (ac) ac.timeScale = 1.6; if (mo.geste) mo.geste.d = mo.geste.t + 0.25; mo.bloqueT = Math.min(mo.bloqueT, 0.3); fin(); /* (il ne reste plus a plat : il se releve et repart tout de suite, 18/11/2026) */
      if (reste > 0 && !(c0.colle > 0) && c0.deroute == null && paysanMesh) partirRuee(mo, paysanMesh.position, reste - 1, true); /* (la ruee suivante de la serie, 03/12/2026) */
      return true; }
    return false; });
  zoneDanger({ mo, x: x0, z: z0, x2: f.x, z2: f.z, larg: 2.0, duree: PREPA, effet: () => {} });
}
CAPACITES.unshift(capQueue, capRuee); /* (avec les sorts, apres la rage : leurs minuteurs viennent de ctx.sortPret) */
/* la Machoire : il retombe sur toi, le sol se fend ; pendant qu'il te tient, il te secoue (son geste « secoue ») ; la Plongee : il plonge, buste en avant */
const capMachoire0 = capMachoire; capMachoire = function (mo, ctx) { const avant = mo.machoireT; capMachoire0(mo, ctx); if (mo.machoireT !== 0 || avant === 0 || !mo.d.machoire) return;
  const c0 = combat, M = mo.d.machoire, an = mo.m.userData.anim; let t = 0, tenu = false;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return true;
    if (t >= M.prepa && !tenu) { tenu = true; if (!(c0.colle > 0)) { mo.cd = Math.min(mo.cd || 0, 0.25); mo.bloqueT = Math.min(mo.bloqueT || 0, 0.25); } /* (rate : il repart tout de suite, pas de temps mort) */ const q = devant(mo, 1.1), y = solA(q.x, q.z); solFendu(q.x, y, q.z, 1.8, false); mottes(q.x, y, q.z, 5, 1.3); poussiere(q.x, y, q.z, 6, 0.9, '#9a8a70');
      if (c0.colle > 0 && an && an.F.secoue) { mo.geste = null; const a2 = jouerAnim(an, an.F.secoue[0], 0.1); if (a2) { a2.timeScale = a2.getClip().duration / M.tenu; mo.geste = { t: 0, d: M.tenu }; } } return false; }
    if (tenu && t < M.prepa + M.tenu) { const u = t - M.prepa; mo.elanB = 0.6 * Math.sin(u * 22); if (an && an.F.secoue && an.cour !== an.F.secoue[0] && c0.colle > 0) { const a2 = jouerAnim(an, an.F.secoue[0], 0.08); if (a2) { a2.time = u * a2.getClip().duration / M.tenu; a2.timeScale = a2.getClip().duration / M.tenu; } mo.geste = { t: 0, d: M.prepa + M.tenu - t }; } return false; } /* (il te secoue toute la prise, le corps qui tire d'avant en arriere) */
    if (tenu) { mo.elanB = 0; mo.cd = Math.min(mo.cd || 0, 0.15); mo.bloqueT = Math.min(mo.bloqueT || 0, 0.15); return true; } return false; }); }; /* (la prise finie, il enchaine aussitot : « a partir de la seconde 9 il freeze sur nous », Mathieu) */
{ const i = CAPACITES.indexOf(capMachoire0); if (i >= 0) CAPACITES[i] = capMachoire; }
const capPlongeeVase0 = capPlongeeVase; capPlongeeVase = function (mo, ctx) { const avant = mo.plonge; capPlongeeVase0(mo, ctx); if (avant || !mo.plonge) return;
  const an = mo.m.userData.anim; const PV = mo.d.plongeeVase, dPl = PV && PV.tell != null && PV.desc != null ? PV.tell + PV.desc : 1.0; /* (son geste de plongee dure le temps qu'il met a s'enfoncer, 03/12/2026) */
  if (an && an.F.plonge) { const a2 = jouerAnim(an, an.F.plonge[0], 0.08); if (a2) { a2.timeScale = a2.getClip().duration / dPl; mo.geste = { t: 0, d: dPl }; } }
  const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true; if (mo.etat === 'grimpe') { jaillir(mo); return true; } return t > 8; }); };
/* sa sortie de terre (18/11/2026, « quand il sort de terre, on dirait juste qu'il prend l'ascenseur », Mathieu) : il jaillit de la vase d'un coup, monte
   au-dessus du sol, bras leves (le haut de son saut), et retombe a quatre pattes en fendant le sol ; la terre et l'eau explosent autour */
function jaillir(mo) {
  const c0 = combat, H = (mo.haut || 4.6) * 1.05, x = mo.x, z = mo.z, y = solA(x, z), an = mo.m.userData.anim, nom = an && an.F.ruee && an.F.ruee[0], R = mo.d.ruee, MONTE = 0.28, VOL = 0.45, HAUT = 0.9; /* (son saut de ruee, decollage a l'atterrissage : le saut d'attaque montait si haut qu'il sortait de l'ecran) */
  mo.etat = 'actif'; mo.dep = null; mo.m.visible = true; if (mo.barre) mo.barre.hidden = false; if (mo.ombreM) mo.ombreM.visible = true; mo.hop = -H; mo.bloqueT = MONTE + VOL + 0.5; mo.cd = Math.max(mo.cd || 0, MONTE + VOL + 0.3);
  const ac = nom ? jouerAnim(an, nom, 0.04) : null; if (ac) { ac.time = R.decolle; ac.timeScale = (R.atterrit - R.decolle) / (MONTE + VOL); mo.geste = { t: 0, d: MONTE + VOL + 0.3 }; }
  impactEau(x, z, 2.8); mottes(x, y, z, 16, 2.6); poussiere(x, y, z, 14, 1.6, '#7a6448'); solFendu(x, y, z, 2.2, false); secousse(0.2, 0.35);
  emettre(FX_VIF, 18, { x, y: y + 0.4, z, r: 0.8, dv: 7, haut: true, vie: [0.35, 0.6], taille: [0.14, 0.05], c: ['#cfe8ff', '#8fb8d8', '#6a5038'], a: 0.9, grav: 12, frein: 1 });
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.etat !== 'actif') { mo.hop = 0; return true; }
    if (t < MONTE) { const k = t / MONTE, e = 1 - Math.pow(1 - k, 3); mo.hop = -H + (H + HAUT) * e; return false; } /* (il jaillit, tres vite) */
    const u = Math.min(1, (t - MONTE) / VOL); mo.hop = HAUT * (1 - u * u); if (u < 1) return false; /* (il retombe) */
    mo.hop = 0; const y2 = solA(mo.x, mo.z); solFendu(mo.x, y2, mo.z, 2.6, false); mottes(mo.x, y2, mo.z, 8, 1.6); poussiere(mo.x, y2, mo.z, 12, 1.4, '#9a8a70'); onde(mo.x, y2 + 0.05, mo.z, 3, '#ffffff', 0.35, 0.5); secousse(0.12, 0.25); if (ac) ac.timeScale = 1.6; return true; });
}
{ const i = CAPACITES.indexOf(capPlongeeVase0); if (i >= 0) CAPACITES[i] = capPlongeeVase; }
/* (19/11/2026) ses sorts coupent ses coups : depuis que ses coups s'enchainent (coupDuree), il etait toujours « en geste » et aucun sort ne partait plus au
   corps a corps (la Machoire forcee ne se declenchait jamais). Un sort peut interrompre un coup ; s'il ne part pas, le coup reprend ou il en etait */
const sortCoupe = (fn) => function (mo, ctx) { const g = mo.geste; if (!g || !g.coup || !mo.d.coupDuree) return fn(mo, ctx); mo.geste = null; const r = fn(mo, ctx); if (!mo.geste && !mo.plonge && !mo.rueeOn) mo.geste = g; return r; };
for (const f of [capQueue, capRuee, capMachoire, capPlongeeVase, capCrue]) { const i = CAPACITES.indexOf(f); if (i >= 0) CAPACITES[i] = sortCoupe(f); }
/* LA DISTANCE (19/11/2026, « je suis entre ses bras, il est trop pres par rapport a la reelle distance », Mathieu). Mesure dans le jeu, os par os : au repos
   ses mains sont 2,0 a 3,1 devant son centre, ecartees de 2,3 de chaque cote, et sa tete a 1,6 seulement. Arrete a 3,8, le perso etait entre ses mains.
   Il s'arrete maintenant a 4,6 (le perso devant ses mains) et ne peut plus etre colle a moins de 4. Chaque coup le porte en avant juste assez pour que sa
   main ou sa gueule arrive sur le perso a l'instant de l'impact, puis il revient : il prend son elan, frappe, se replace */
const ATTEINTE_CROCO = { coup_1: 3.3, coup_2: 3.4, coup_3: 1.7 }; /* (jusqu'ou porte la partie qui frappe, sans elan : main gauche, main gauche, tete) */
Object.assign(MONSTRES.crocoBoss, { portee: 4.6, corps: 4.0 });
function allongeCroco(mo, nom, a) {
  const R = ATTEINTE_CROCO[nom]; if (!R || !a) return; const p = paysanMesh.position, dist = Math.hypot(p.x - mo.x, p.z - mo.z), L = Math.max(0, Math.min(2.9, dist - 0.45 - R));
  const D = a.getClip().duration, ti = Math.min(D * 0.8, (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: D * 0.45 }).t), an = mo.m.userData.anim, c0 = combat, id = (mo.allongeId = (mo.allongeId || 0) + 1);
  const e0 = mo.elanB || 0; let tb = 0; /* (12/12/2026, « des fois il se met des TP du futur, il est pas du tout fluide », Yannick : un coup qui s'enchainait sur le precedent
     remettait son elan a zero d'une image a l'autre, il reculait de 2 cases d'un coup ; le nouveau coup part maintenant de l'elan en cours, en 0,15 s) */
  effets.push((dt) => { tb += dt || 0; if (combat !== c0 || mo.etat !== 'actif' || mo.allongeId !== id || an.cour !== nom) { if (mo.allongeId === id) relacherElan(mo, c0); return true; }
    const T = a.time, ar = ti * 0.3, tient = ti + D * 0.12; /* (il se ramasse un peu, part, touche, reste une fraction de seconde, revient) */
    const v = T < ar ? -0.12 * L * lisse(T / ar) : T < ti ? L * (-0.12 + 1.12 * Math.pow((T - ar) / (ti - ar), 1.6)) : T < tient ? L : L * (1 - lisse(Math.min(1, (T - tient) / Math.max(0.05, D * 0.92 - tient))));
    const w = Math.max(0, 1 - tb / 0.15); mo.elanB = v * (1 - w) + e0 * w; return false; });
}
/* son geste coupe (ruee, ronde, autre geste) : l'elan revient en douceur, a 18 cases par seconde, au lieu de disparaitre d'une image a l'autre (12/12/2026) */
function relacherElan(mo, c0) { const id = (mo.allongeId = (mo.allongeId || 0) + 1);
  effets.push((dt) => { if (combat !== c0 || mo.allongeId !== id || mo.etat !== 'actif') { if (mo.allongeId === id) mo.elanB = 0; return true; } const e = mo.elanB || 0, pas = 18 * (dt || 0.016);
    mo.elanB = Math.abs(e) <= pas ? 0 : e - Math.sign(e) * pas; return mo.elanB === 0; }); }
/* (le coup suivant : la morsure forcee apres sa ronde, voir capRode) */
const attaqueSquelette4 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  const an = mo && mo.d && mo.d.queue360 && mo.m && mo.m.userData.anim; if (!an) return attaqueSquelette4(mo, fam, frapper);
  const L = an.F.coup, avant = an.cour, ga = mo.geste; if (mo.forceCoup && L && L.includes(mo.forceCoup)) an.F.coup = [mo.forceCoup]; mo.forceCoup = null;
  try { attaqueSquelette4(mo, fam, frapper); } finally { an.F.coup = L; }
  if (an.cour !== avant || mo.geste !== ga) allongeCroco(mo, an.cour, an.A[an.cour]);
};
/* l'impact se sent : son geste se fige un vingtieme de seconde, des griffures restent au sol, la morsure te fait reculer */
function griffures(x, y, z, a, n) {
  const g = new T.Group(), mf = fxMat('#3d2a1b', 0.85); g.position.set(x, y + 0.05, z); g.rotation.y = a; const F = [];
  for (let i = 0; i < n; i++) { const f = new T.Mesh(GEO_FENTE, mf); f.position.set(-0.75, 0, (i - (n - 1) / 2) * 0.24); f.scale.set(0.001, 1, 1.6); f.userData.L = 1.5 - Math.abs(i - (n - 1) / 2) * 0.2; g.add(f); F.push(f); }
  fxVie(g, 2.6, (k) => { const pousse = Math.min(1, k / 0.04); F.forEach((f) => f.scale.set(Math.max(0.001, f.userData.L * pousse), 1, 1.6)); mf.opacity = 0.85 * (k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35); });
}
const blesserPersoImpact = blesserPerso; blesserPerso = function (n, mo) {
  const an = mo && mo.d && mo.d.queue360 && mo.m && mo.m.userData.anim, cour = an ? String(an.cour || '') : '', ok = blesserPersoImpact(n, mo);
  if (!an || !/^coup_/.test(cour) || !combat) return ok; const a = an.A[cour], p = paysanMesh.position, c0 = combat;
  if (a) { const ts = a.timeScale; a.timeScale = ts * 0.06; let t = 0; effets.push((dt) => { t += dt; if (t < 0.07 && combat === c0) return false; if (a.timeScale < ts) a.timeScale = ts; return true; }); }
  if (cour !== 'coup_3') { const sens = cour === 'coup_1' ? mo.ry + Math.PI / 2 + 0.5 : mo.ry - Math.PI / 2; griffures(p.x, solA(p.x, p.z), p.z, sens, cour === 'coup_1' ? 3 : 4); }
  else if (ok) repousserPerso(mo, 0.7);
  return ok;
};
/* SON COMPORTEMENT DE PREDATEUR (19/11/2026 ; il restait plante devant toi a balancer les bras) : apres quelques coups, il recule d'un bond, te tourne
   autour a quatre pattes en te fixant, puis fonce sur toi et mord */
Object.assign(KIT_CROCO, { rode: { apres: 4, pause: 8, recul: 2.6, tRecul: 0.5, tour: [1.3, 2.0], R: 6.4, vTour: 0.95, vAssaut: 13 } });
MONSTRES.crocoBoss.rode = KIT_CROCO.rode;
const blesserPersoRode = blesserPerso; blesserPerso = function (n, mo) { const r = blesserPersoRode(n, mo); if (mo && mo.d && mo.d.rode && mo.m && /^coup_/.test(String(mo.m.userData.anim && mo.m.userData.anim.cour))) mo.serie = (mo.serie || 0) + 1; return r; };
function capRode(mo, ctx) {
  const R = mo.d.rode; if (!R) return; mo.rodePause = Math.max(0, (mo.rodePause || 0) - ctx.dt); /* (pas trop souvent : entre 4 et 6 coups, et 8 s au moins entre deux rondes) */
  if (mo.etat !== 'actif' || mo.plonge || mo.rueeOn || mo.rodeOn || mo.rodePause > 0 || (mo.serie || 0) < (mo.rodeSeuil || R.apres) || combat.colle > 0) return;
  if (mo.geste && !(mo.geste.coup && mo.geste.t > mo.geste.d * 0.85)) return; const { pp } = ctx; if (Math.hypot(pp.x - mo.x, pp.z - mo.z) > 7.5) { mo.serie = 0; return; }
  const c0 = combat, an = mo.m.userData.anim, sens = Math.random() < 0.5 ? -1 : 1, T1 = R.tRecul, T2 = R.tour[0] + Math.random() * (R.tour[1] - R.tour[0]);
  mo.serie = 0; mo.rodeSeuil = R.apres + Math.floor(Math.random() * 3); mo.rodePause = R.pause; mo.rodeOn = true; mo.bloqueT = 99; mo.cd = 99; mo.geste = { t: 0, d: 99 };
  const a0 = Math.atan2(pp.x - mo.x, pp.z - mo.z), x0 = mo.x, z0 = mo.z, fb = pointValide(x0, z0, x0 - Math.sin(a0) * R.recul, z0 - Math.cos(a0) * R.recul);
  const ru = an && an.F.ruee && an.F.ruee[0], A = ru ? jouerAnim(an, ru, 0.12) : null, RU = mo.d.ruee; if (A && RU) { A.time = RU.decolle; A.timeScale = (RU.atterrit - RU.decolle) / T1; }
  let t = 0, phase = 0, th = 0, r0 = 0;
  const fin = (mord) => { mo.rodeOn = false; mo.hop = 0; mo.geste = null; mo.bloqueT = 0; mo.cd = mord ? 0 : 0.3; if (mord) mo.forceCoup = 'coup_3'; return true; };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.plonge) return fin(false); const p = paysanMesh.position;
    if (t < T1) { const k = t / T1; mo.x = x0 + (fb.x - x0) * lisse(k); mo.z = z0 + (fb.z - z0) * lisse(k); mo.hop = 0.8 * Math.sin(Math.PI * k); mo.ry = Math.atan2(p.x - mo.x, p.z - mo.z); /* (il recule d'un bond en te fixant) */
      if (Math.random() < dt * 10) poussiere(mo.x, solA(mo.x, mo.z), mo.z, 1, 0.5, '#9a8a70'); return false; }
    if (phase === 0) { phase = 1; mo.hop = 0; const y = solA(mo.x, mo.z); poussiere(mo.x, y, mo.z, 6, 0.9, '#9a8a70'); solFendu(mo.x, y, mo.z, 1.4, false); th = Math.atan2(mo.x - p.x, mo.z - p.z); r0 = Math.hypot(mo.x - p.x, mo.z - p.z);
      const mq = an && an.F.marche && (an.F.marche[1] || an.F.marche[0]), a2 = mq ? jouerAnim(an, mq, 0.3) : null; if (a2) a2.timeScale = 1.3;
      if (!c0.rodeVu) { c0.rodeVu = true; toast(leNom(mo.d) + ' te tourne autour... puis se jette sur toi !', 'alerte'); } }
    if (phase === 1 && t < T1 + T2) { const u = (t - T1) / T2; th += sens * R.vTour * dt; const r = r0 + (R.R - r0) * Math.min(1, u * 2.5); let gx = p.x + Math.sin(th) * r, gz = p.z + Math.cos(th) * r; { const ex = gx - mo.x, ez = gz - mo.z, el = Math.hypot(ex, ez), mx = R.vAssaut * dt; if (el > mx) { gx = mo.x + ex / el * mx; gz = mo.z + ez / el * mx; } } /* (il te suit a sa vitesse d'assaut : un bond du perso le faisait sauter avec lui d'une image a l'autre, 12/12/2026) */ const q = pointValide(mo.x, mo.z, gx, gz); mo.x = q.x; mo.z = q.z;
      mo.ry = Math.atan2(p.x - mo.x, p.z - mo.z); /* (il te tourne autour en te fixant) */ return false; }
    if (phase === 1) { phase = 2; const co = an && an.F.course && (an.F.course[1] || an.F.course[0]), a3 = co ? jouerAnim(an, co, 0.15) : null; if (a3) a3.timeScale = mo.d.galop ? R.vAssaut / mo.d.galop : 1.6; }
    const d = Math.hypot(p.x - mo.x, p.z - mo.z), arret = (mo.d.portee || 4.6) - 0.2; mo.ry = Math.atan2(p.x - mo.x, p.z - mo.z); /* (il fonce sur toi) */
    if (d > arret && t < T1 + T2 + 1.2) { const pas = Math.min(d - arret, R.vAssaut * dt), q = pointValide(mo.x, mo.z, mo.x + Math.sin(mo.ry) * pas, mo.z + Math.cos(mo.ry) * pas); mo.x = q.x; mo.z = q.z;
      if (Math.random() < dt * 14) poussiere(mo.x, solA(mo.x, mo.z), mo.z, 1, 0.6, '#9a8a70'); return false; }
    return fin(d <= arret + 0.5); });
}
CAPACITES.unshift(sortCoupe(capRode));
/* l'aura de la Frenesie de sang (19/11/2026) : rouge sombre, braises rouges, comme le sang que les Piranhas font couler */
AURAS.sang = { ext: '#8a0f0a', int: '#ff4a3a', halo: '#c41e14', op: 0.4, c: ['#ff6a5a', '#c41e14', '#5a0806'], v: 1.6, t: 0.18 };
KITS_BOSS.crocoBoss = { ultime: 'crue', sort: 'machoire' }; /* (sa fiche, 23/11/2026 : la Crue en ultime, la Machoire en petit sort ; la Frenesie de sang a la place de la rage, 21-combat.js) */
