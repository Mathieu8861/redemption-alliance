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
  souffle: { periode: 7, R: 11, ouv: 0.55, sol: 3 }, /* (ouv : la demi-ouverture du cone, en radians, 0,5 et 7 de long chez Crocabulia) */
  geysers: { periode: 9, n: 5, ecart: 0.5, prepa: 1.0, R: 2.1, x: 0.8, flaque: 3, portee: 24 },
};
MONSTRES.dragonCochon.titan = DC_TITAN;
{ const R = { d: { cadence: 1.2, armure: 0.45, boue: 4, boueR: 2.6, boueN: 4, boueEcart: 6.5, charge: 4.5, chargeMax: 14, chargePrepa: 1.4, bondit: 4.5, bondPrepa: 1.6, bonditR: 3.0, bonditPortee: 15,
    seisme: 6.5, seismeR: 4.4, seismeDuree: 1.2, bain: Object.assign({}, MONSTRES.dragonCochon.bain, { repos: 7, R: 11, n: 12 }),
    sortsX: { charge: 1.2, seisme: 0.9, boue: 0.7 }, souffle: DC_TITAN.souffle.periode, souffleR: DC_TITAN.souffle.R, souffleOuv: DC_TITAN.souffle.ouv, souffleSol: DC_TITAN.souffle.sol, souffleFeu: FEU_BLEU },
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
      zoneDanger({ mo, x: q.x, z: q.z, r: K.R, duree: K.prepa, couleur: '#a0602a', effet: (d) => {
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
