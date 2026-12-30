'use strict';
/* LE SAUT ET LE DOUBLE COUP DE DAGUE DU WA WABBIT GEANT (30/12/2026). « pour le wabbit je sais pas si il a des sorts speciaux en colossal » : il n'en avait aucun ; « je vois bien un saut avec un double coup de dague » (Mathieu).
   Un cercle rouge se pose la ou tu es. Il se ramasse, bondit les deux lames au-dessus de la tete, fend de la gauche en retombant, puis de la droite : deux coups separes, un X taille dans le sol.
   Sors du cercle avant qu'il retombe ; si le premier coup te touche, tu peux encore eviter le second. Ensuite il souffle un instant : c'est le moment de le taper.
   SEULEMENT le Wa Wabbit geant de l'ile des boss (27zs-colosse-wawabbit.js), donc seulement sur les comptes d'essai : la vague et les joueurs gardent leur Wa Wabbit, avec ses sorts de toujours. */
if (window.COLO_WABBIT && window.COLOSSES && window.COLOSSES.sorts3) {
const W = window.COLO_WABBIT, F2 = window.COLOSSES.sorts3.formes, { SHO, est } = W;
/* periode : entre deux sauts ; prepa : du cercle au premier coup ; second : du premier au second coup (la cadence du geste) ; R : le rayon du cercle ; x : chaque coup, en part de ses sorts ; portee : d'ou il peut sauter ;
   pres : il retombe a cette distance de toi, ses lames portent jusqu'au milieu du cercle ; H : la hauteur du saut ; souffle : son repos apres le second coup */
const DAGUES = { periode: 9, prepa: 1.5, second: 0.34, R: 2.4, x: 0.6, portee: 12, pres: 1.15, H: 3.4, souffle: 0.9 }, NOM = 'Saut aux deux dagues';
SHO.impacts.saut_1 = 1.30; SHO.par.saut_1 = [0, 1]; SHO.sillage.saut_1 = [1.16, 1.78];

/* un trait du X : l'eclair de la lame, l'entaille au sol, quelques eclats de cawotte */
const trait = (mo, x, z, k) => { const y = solA(x, z), a = mo.ry + (k ? -1 : 1) * Math.PI / 4, g = a * 1 - 0.25 * Math.sin(a), c = k ? 'D' : 'G', p = W.boutLame(mo, c, 2.2);
  edSans(() => { F2.lame(x, y + 1.0, z, 2.1, k ? 0.8 : 2.35, 1); F2.entaille(x, z, DAGUES.R * 0.98, k ? 1.1 : 1.1 + DAGUES.second, 1, g); });
  emettre(FX_VIF, 9, { x: p ? p.x : x, y: Math.max(p ? p.y : y, y + 0.3), z: p ? p.z : z, r: 0.3, dv: 4, haut: true, vie: [0.25, 0.5], taille: [0.17, 0.05], c: ['#ffffff', '#ffe0a0', '#ff9a3a'], grav: 10 });
  poussiere(x, y, z, 6, 1.1, '#d8c6a0'); mottes(x, y, z, k ? 6 : 4, 1); secousse(k ? 0.24 : 0.17, 0.24); };
const blesse = (mo, d) => { const p = paysanMesh.position; if (dansDanger(d, p.x, p.z)) blesserPerso(Math.max(1, Math.round(degSort(mo) * DAGUES.x)), mo); };

function sauter(mo, cx, cz) {
  const c0 = combat, x0 = mo.x, z0 = mo.z, D = Math.hypot(cx - x0, cz - z0), k0 = D > 0.01 ? Math.max(0, D - DAGUES.pres) / D : 0, x1 = x0 + (cx - x0) * k0, z1 = z0 + (cz - z0) * k0, E = DAGUES.prepa;
  if (D > 0.05) mo.ry = Math.atan2(cx - x0, cz - z0); mo.bloqueT = E + DAGUES.second + DAGUES.souffle;
  W.jouer(mo, 'saut_1', E, { fondu: 0.12 }); const vol = 0.72 / (SHO.impacts.saut_1 / E), part = E - vol - 0.04; /* (en l'air du depart a l'instant ou la premiere lame touche) */
  if (!c0.daguesVu) { c0.daguesVu = true; toast('Le Wa Wabbit te saute dessus : sors du cercle rouge !', 'alerte'); }
  let t = 0, parti = false; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.hop = 0; return true; } if (t < part) return false;
    if (!parti) { parti = true; const y = solA(x0, z0); poussiere(x0, y, z0, 12, 1.2, '#d8c6a0'); mottes(x0, y, z0, 5, 0.9); secousse(0.08, 0.16); }
    const k = Math.min(1, (t - part) / vol), u = k * k * (3 - 2 * k), h = k < 0.55 ? Math.sin(k / 0.55 * Math.PI / 2) : Math.cos((k - 0.55) / 0.45 * Math.PI / 2); /* (il monte, se suspend, puis tombe plus vite) */
    mo.x = x0 + (x1 - x0) * u; mo.z = z0 + (z1 - z0) * u; mo.hop = Math.max(0, h) * DAGUES.H; if (k < 1) return false; mo.hop = 0; return true; });
  zoneDanger({ mo, x: cx, z: cz, r: DAGUES.R, duree: E, effet: (d) => { if (mo.etat !== 'actif') return; mo.frappe = 0.4; trait(mo, cx, cz, 0); blesse(mo, d); if (combat !== c0 || c0.fin) return;
    zoneDanger({ mo, x: cx, z: cz, r: DAGUES.R, duree: DAGUES.second, effet: (d2) => { if (mo.etat !== 'actif') return; trait(mo, cx, cz, 1); blesse(mo, d2); } }); } });
}
/* jamais en meme temps que ses autres sorts : il attend que la pluie soit tombee et que la Cawotte royale ait frappe */
const occupe = (mo) => !!mo.royVise || (mo.sortsW || []).length > 0 || (combat.dangers || []).length > 0;
CAPACITES.push(function capDeuxDagues(mo, ctx) { if (!est(mo) || !combat || combat.genre !== 'ile') return; const pret = ctx.sortPret('daguesT', DAGUES.periode); if (!pret || occupe(mo)) return; const p = ctx.pp, D = Math.hypot(p.x - mo.x, p.z - mo.z); if (D > DAGUES.portee) return; mo.daguesT = 0; sauter(mo, p.x, p.z); });
window.COLOSSES.sorts3.FAITS.push('dagues'); W.dagues = DAGUES; W.nomDagues = NOM;
/* sa fiche du bestiaire (21-combat.js, ficheMonstre) */
W.fiche = (d, met, num, dSort) => met('kDagues', 'saut', NOM + ' (île des boss)', 'Un cercle rouge se pose sous toi, il bondit : un coup de lame en retombant, puis un second. Touché par le premier, tu peux encore éviter le second. Ensuite il souffle un instant : c’est le moment de le taper.', num('2 coups de ' + fmt(Math.max(1, Math.round(dSort * DAGUES.x))) + ' dégâts', 'rouge') + num(secondes(DAGUES.prepa) + ' pour esquiver') + num('toutes les ' + secFiche(DAGUES.periode) + ' s'), 'rouge');
}
