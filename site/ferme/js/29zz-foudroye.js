'use strict';
/* ===================== LE MONSTRE FOUDROYE (palier 11, version dev) =====================
   29/11/2026, Mathieu : « et si la foudre touche un monstre pendant un combat, le mob gagne 3 fois ses HP, +1.5 de vitesse de deplacement + taille + 50%, aura de foudre
   autour de lui (un peu comme s'il passe en rage). et si on arrive a gagner la vague et le tuer on drop un item au hasard de son palier. et il donne un bonus, une ligne
   supplementaire qui donne +2% vitesse de deplacements » ; au formulaire : une piece normale, jet libre (1 chance sur 100 d'etre rare, la Prospection compte comme d'habitude).
   Ce fichier ne fait que le monstre foudroye et sa piece :
     - foudroyer(mo) : vie x3, coups +30 %, +1,5 de vitesse, +50 % de taille, aura de foudre (comme celle de la rage) et des arcs electriques autour de lui ;
       pas sur un boss, un demi-boss, un totem, une invocation ni dans l'Arene ou sur l'ile des boss ;
     - eclairSur(mo) : un eclair tombe du ciel sur lui (sans cercle au sol : il ne blesse pas le perso), puis foudroyer(mo) ;
     - tue, puis le combat gagne : une piece de la panoplie de son palier, avec la ligne « +2 % de vitesse de deplacement » (S_.foudres[cle] = 2, ajoutee a ses stats par obj) ;
       combat perdu ou fui : rien.
   La meteo des vagues et les eclairs de l'orage en combat (1 eclair sur 4 tombe sur un monstre, au formulaire) sont dans les fichiers de la pluie (14j-pluie.js,
   29zw-pluie-averses.js) : ils appellent eclairSur ou foudroyer. Le mode test a un bouton « Foudroyer un monstre » pendant une vague. */
const FOUDRE_MO = { pv: 3, deg: 1.3, vit: 1.5, taille: 1.5, vitDep: 2 }; /* (deg : +30 % de coups, « degat +30% », Mathieu, 29/11/2026) */
AURAS.foudre = { ext: '#f5d330', int: '#fffbe0', halo: '#ffe46a', c: ['#ffffff', '#fff1a0', '#f5c518'], v: 1.8, t: 0.12, lum: true };
const foudroyable = (mo) => !!(mo && mo.d && combat && !combat.fin && mo.etat !== 'mort' && !mo.foudroye && !mo.d.boss && !mo.d.demi && !mo.d.totem && !mo.invoque && !mo.renfort && !combat.arene && combat.genre === 'vague' && mo.m);
/* les arcs autour de lui : un petit zigzag blanc-jaune qui claque de temps en temps, et des etincelles */
function arcsFoudre(mo) {
  const c0 = combat; let t = 0;
  effets.push((dt) => { if (combat !== c0 || !mo.m || mo.etat === 'mort') return true; if ((t -= dt) > 0) return; t = 0.18 + Math.random() * 0.25;
    const H = mo.haut || 2, y0 = mo.m.position.y, a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 0.6, g = new T.Group(), p = [];
    for (let i = 0; i < 4; i++) p.push(new T.Vector3(mo.x + Math.sin(a) * r + (Math.random() - 0.5) * 0.5, y0 + H * (0.15 + 0.22 * i) + (Math.random() - 0.5) * 0.2, mo.z + Math.cos(a) * r + (Math.random() - 0.5) * 0.5));
    for (let i = 0; i < 3; i++) traitEclair(g, p[i], p[i + 1], 0.05);
    fxVie(g, 0.12, (k, m) => { m.visible = k < 0.45 || k > 0.7; });
    emettre(FX_VIF, 3, { x: p[3].x, y: p[3].y, z: p[3].z, r: 0.2, dv: 3, vie: [0.15, 0.3], taille: [0.09, 0.02], c: ['#ffffff', '#fff1a0', '#f5c518'], grav: 3, frein: 2 }); });
}
function foudroyer(mo) {
  if (!foudroyable(mo)) return false;
  mo.foudroye = true; mo.foudroyeOk = true; /* (foudroyeOk : vraiment foudroye ici ; la foudre de 14j-pluie.js marque sa cible foudroye meme si elle est refusee, une invocation par exemple) */ mo.pvMax = Math.round(mo.pvMax * FOUDRE_MO.pv); mo.pv = Math.round(mo.pv * FOUDRE_MO.pv); mo.deg = Math.max(1, Math.round(mo.deg * FOUDRE_MO.deg)); if (mo.deg0 != null) mo.deg0 = Math.max(1, Math.round(mo.deg0 * FOUDRE_MO.deg));
  { const vb = vitesseMonstre(mo.d) * (mo.vitM || 1); if (vb > 0) mo.vitM = (mo.vitM || 1) * (vb + FOUDRE_MO.vit) / vb; }
  mo.m.scale.multiplyScalar(FOUDRE_MO.taille); mo.echelle = (mo.echelle || 1) * FOUDRE_MO.taille; mo.haut = (mo.haut || 2) * FOUDRE_MO.taille;
  if (!mo.aura) { const d0 = mo.d; mo.d = Object.assign({}, d0, { element: 'foudre' }); try { auraRageCorps(mo); } finally { mo.d = d0; } }
  arcsFoudre(mo);
  const y = mo.m.position.y; onde(mo.x, y + 0.1, mo.z, 2.6, '#fff6b0', 0.5, 1); flashLumiere(mo.x, y + 2, mo.z, '#fff0a0', 3, 9, 0.3);
  emettre(FX_VIF, 26, { x: mo.x, y: y + 1.2, z: mo.z, r: 0.8, dv: 6, vie: [0.3, 0.7], taille: [0.12, 0.03], c: ['#ffffff', '#fff1a0', '#f5c518'], grav: 4, frein: 1.5, etire: 0.03 });
  toast('⚡ La foudre frappe ' + leNom(mo.d, true) + ' : 3 fois plus de vie, 30 % de coups en plus, plus grand et plus rapide ! Abats-le et gagne le combat pour une pièce bonus.', 'alerte');
  return true;
}
/* l'eclair qui tombe sur lui : le trait brise de la pluie (14j-pluie.js), sans le cercle d'annonce */
function eclairSur(mo) {
  if (!foudroyable(mo)) return false;
  const x = mo.x, z = mo.z, y = mo.m.position.y, g = new T.Group(), haut = 19, pts = [new T.Vector3(x, y + (mo.haut || 2) * 0.6, z)];
  for (let i = 1; i <= 9; i++) pts.push(new T.Vector3(x + (Math.random() - 0.5) * 1.5 + i * 0.22, y + haut * i / 9, z + (Math.random() - 0.5) * 1.5 - i * 0.12));
  for (let i = 0; i < 9; i++) traitEclair(g, pts[i], pts[i + 1], 0.2 - i * 0.008);
  fxVie(g, 0.26, (k, m) => { m.visible = k < 0.32 || (k > 0.5 && k < 0.85); });
  secousse(0.14, 0.28);
  return foudroyer(mo);
}
/* SA PIECE : tue, il est note ; combat gagne, la piece tombe (avec le reste du butin, sur la carte de fin) */
{ const butinFoudre = butin; butin = function (mo) { const r = butinFoudre.apply(this, arguments); try { if (mo && mo.foudroyeOk && !mo.invoque && !mo.renfort && combat && !combat.fin) (combat.foudroyesTues = combat.foudroyesTues || []).push(mo.type); } catch (e) { /* rien */ } return r; }; }
{ const finFoudre = finVague; finVague = function (gagne) {
    try { const c = combat; if (gagne && c && !c.fin && c.foudroyesTues && c.foudroyesTues.length && panoExiste(palierDe(c.n))) { const L = c.loot || (c.loot = { res: {}, objets: [] }), pros = 1 + caracs().prospection / 100;
      c.foudroyesTues.forEach((t) => { const id = tirerPiece(panoMonstre(t, palierDe(c.n)), pros), k = donnerObjet(id); (S_.foudres = S_.foudres || {})[k] = FOUDRE_MO.vitDep; L.objets.push(k); compter('foudroyes');
        toast('⚡ Pièce foudroyée : ' + OBJETS[id].nom + ', avec +' + FOUDRE_MO.vitDep + ' % de vitesse de déplacement en plus !', 'or'); }); c.foudroyesTues = []; } } catch (e) { console.error(e); }
    return finFoudre.apply(this, arguments); }; }
/* la ligne en plus : ajoutee aux stats de la piece (la fiche, la comparaison, caracs) ; la forgemagie et la qualite du jet lisent objBrut, sans elle */
{ const objFoudre = obj; obj = function (k) { const o = objFoudre(k), v = o && S_ && S_.foudres && S_.foudres[k]; return v ? Object.assign({}, o, { foudre: v, stats: Object.assign({}, o.stats, { vitDep: (o.stats.vitDep || 0) + v }) }) : o; }; }
/* LE MODE TEST : un bouton pendant une vague, pour foudroyer le monstre le plus proche du perso */
const BOUTON_FOUDRE = document.createElement('button'); BOUTON_FOUDRE.className = 'btn mini kamas'; BOUTON_FOUDRE.textContent = '⚡ Foudroyer un monstre';
Object.assign(BOUTON_FOUDRE.style, { position: 'fixed', right: '14px', bottom: '150px', zIndex: 60, display: 'none', pointerEvents: 'auto' });
BOUTON_FOUDRE.addEventListener('click', (e) => { e.stopPropagation(); if (!combat) return; const p = paysanMesh.position, L = combat.monstres.filter(foudroyable).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  if (L.length) eclairSur(L[0]); else toast('Aucun monstre à foudroyer (pas les boss, les invocations ni les totems).', 'alerte'); });
document.body.appendChild(BOUTON_FOUDRE);
setInterval(() => { const voir = typeof MODE_TEST !== 'undefined' && MODE_TEST && !!combat && !combat.fin && combat.genre === 'vague'; BOUTON_FOUDRE.style.display = voir ? '' : 'none'; }, 500);
/* UN PASSIF UNIQUE (29/11/2026, Mathieu : « le bonus en vitesse de deplacement, il est non cumulable, c'est un passif unique qu'on ne peut pas cumuler avec plusieurs
   items de la meme pano frappes par la foudre ») : avec plusieurs pieces foudroyees portees, seule la plus forte compte (+2 % une fois). La fiche de chaque piece
   garde sa ligne ; c'est le total du perso (caracs) qui retire les autres */
{ const caracsFoudre = caracs; caracs = function () { const t = caracsFoudre.apply(this, arguments);
    try { const V = Object.values((S_ && S_.equip) || {}).map((k) => (k && S_.foudres && S_.foudres[k]) || 0).filter((v) => v > 0); if (V.length > 1) t.vitDep -= V.reduce((a, v) => a + v, 0) - Math.max(...V); } catch (e) { /* rien */ }
    return t; }; }
