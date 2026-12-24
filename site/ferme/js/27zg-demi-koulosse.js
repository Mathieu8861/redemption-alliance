'use strict';
/* LE TONKOALAK, LE TAMBOUR DE GUERRE DU KOULOSSE (24/12/2026, « on lui ferait pas un demi-boss a lui aussi ? », Mathieu, a propos du Koulosse). Une seule idee : il
   porte un tambour enorme et donne le rythme a la troupe. Il ouvre la vague 70 avec les cavaliers, comme la Gorgouille a la 80 et la Tortue Corail a la 90.
   Modele et gestes faits a la main dans Blender (blender/demi-koalak/), avec le rendu des rats elances (27zc) ; ses sorts passent par leur moteur (27z-rats-p12.js).
   Charge seulement sur le compte de Mathieu (P12_LA) : pour un joueur, ce fichier ne fait rien, ni monstre, ni vague, ni fiche. */
if (P12_LA && window.ELANCES12 && window.RATS12) {
const { EL_MODELE } = window.ELANCES12, VERSION_TK = '20261224b', CLE_TK = 'el-tonkoalak', K_TK = 3.6 / 2.338; /* (2,338 : sa hauteur dans le fichier, oreilles comprises) */
const TK = { type: 'tonkoalak', petit: false, modele: CLE_TK, n: 'tonkoalak', h: 3.6, h0: 2.338, vif: 1.3, teinte: '#ffd27a', lames: [['mainG', [0.36, 0.72, 0.42], [0.04, 0.72, 0.42]], ['mainD', [-0.36, 0.72, 0.42], [-0.04, 0.72, 0.42]]],
  impacts: { coup_1: 0.5, coup_2: 0.48, coup_3: 0.6, coup_4: 0.42, coup_5: 0.5, sort_1: 1.15, sort_2: 1.0, tir_1: 0.52, tir_2: 0.52, tir_3: 0.6, charge_1: 1.02, rugir_1: 0.7 },
  par: { coup_1: [1], coup_2: [0], coup_4: [], sort_1: [0, 1], sort_2: [0, 1], tir_1: [1], tir_2: [0], charge_1: [] }, depart: ['tambour', [0, 1.02, 0.7]] };
const tonk = (mo) => !!(mo && mo.type === 'tonkoalak');
EL_MODELE[CLE_TK] = TK; SQUELETTES_A_CHARGER.push([CLE_TK, 'assets/modeles/jeu/tonkoalak-elance.glb?f=' + VERSION_TK, TK.h]); VITESSE_FAMILLE[CLE_TK] = 1.0; ALLURE_MAX_PAR[CLE_TK] = 2.0;
ALLURES[CLE_TK] = { marche: 0.88 * K_TK, course: 2.32 * K_TK }; /* (la vitesse de ses appuis, blender/demi-koalak/gestes.py : ils ne glissent pas) */

/* ---------------- LE SON QU'ON VOIT ---------------- */
const OR_TK = '#ffc23a', CLAIR_TK = '#fff0b8';
const peauTambour = (mo) => mainSquelette(mo) || new T.Vector3(mo.x, mo.m.position.y + 1.6, mo.z);
/* la peau du tambour claque : un anneau d'or a sa hauteur, un eclat */
function claquerTk(mo, k) { const p = peauTambour(mo); onde(p.x, p.y, p.z, 1.5 * k, OR_TK, 0.3, 0.9); emettre(FX_VIF, Math.round(5 * k), { x: p.x, y: p.y, z: p.z, r: 0.25 * k, dv: 2.6 * k, haut: true, vie: [0.18, 0.36], taille: [0.14, 0.03], c: ['#ffffff', CLAIR_TK, OR_TK], grav: 5, frein: 1.4 }); secousse(0.05 * k, 0.12); }
/* l'onde du roulement : un bourrelet de terre qui file de R0 a R au ras du sol */
const GEO_VAGUE_TK = (() => { const g = new T.TorusGeometry(1, 0.055, 6, 64); g.rotateX(Math.PI / 2); try { partager(g); } catch (e) { /* rien */ } return g; })();
function ondeSol(x, z, R0, R) { const c0 = combat, y = solA(x, z), A = [[OR_TK, 1, 0.95], [CLAIR_TK, 0.94, 0.8]].map(([c, k, o]) => { const m = new T.Mesh(GEO_VAGUE_TK, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.userData = { k, o }; m.raycast = () => {}; m.renderOrder = 4; m.position.set(x, y + 0.12, z); scene.add(m); return m; }), D = 0.34; let t = 0, tic = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || t >= D) { jeter(...A); return true; } const u = 1 - Math.pow(1 - t / D, 2), r = Math.max(0.4, R0 + (R - R0) * u); A.forEach((m) => { m.scale.set(r * m.userData.k, 3 * (1 - 0.6 * u), r * m.userData.k); m.material.opacity = m.userData.o * (1 - u * u); });
    if ((tic += dt) > 0.045) { tic = 0; for (let i = 0; i < 6; i++) { const b = Math.random() * 6.283; poussiere(x + Math.sin(b) * r, y, z + Math.cos(b) * r, 1, 0.3, '#d8c6a0'); } } return false; }); }
const X = window.EXT_RATS12, L12 = window.RATS12.LANCES12, TR12 = window.RATS12.LANCE_TRAINEE;
X.fx.roulement = () => {}; /* (ses ondes sont jouees sur ses battements, gesteSort plus bas) */
X.fx.chargeTk = (x, z, r) => { const y = solA(x, z); poussiere(x, y, z, 5, r * 0.6, '#d8c6a0'); mottes(x, y, z, 3, 0.55); };
X.ligne.chargeTk = (x, z, a, L) => { const xx = x + Math.sin(a) * L * 0.92, zz = z + Math.cos(a) * L * 0.92; onde(xx, solA(xx, zz) + 0.08, zz, 2.2, OR_TK, 0.35, 0.8); secousse(0.16, 0.25); };
/* l'echo : l'anneau de son se referme sur toi, puis claque au sol */
X.fx.echo = (x, z, r) => { const y = solA(x, z); onde(x, y + 0.08, z, r, OR_TK, 0.4, 0.95); onde(x, y + 0.9, z, r * 0.55, CLAIR_TK, 0.32, 0.7); poussiere(x, y, z, 6, r * 0.55, '#d8c6a0'); secousse(0.08, 0.16); };
L12.anneauSon = () => { const g = new T.Group(), A = (R, e, c, z) => { const m = new T.Mesh(new T.TorusGeometry(R, e, 7, 30), new T.MeshBasicMaterial({ color: c })); m.position.z = z; g.add(m); }; A(0.62, 0.075, OR_TK, 0); A(0.44, 0.05, CLAIR_TK, 0.16); A(0.44, 0.04, '#d9821e', -0.2); return g; }; L12.anneauSon.long = true; TR12.anneauSon = [CLAIR_TK, OR_TK];

/* ---------------- SA FICHE ----------------
   Vie et coups juste sous ceux de la Gorgouille (80) : voir AUTO_DEMI, 21-combat.js */
MONSTRES.tonkoalak = { chute: 'arriere', element: 'terre', propre: true, demi: true, boss: true, rage: true, stable: true, nom: 'Tonkoalak', modele: CLE_TK, icone: 'tonkoalak', res: 'kaliptus',
  desc: 'le tambour de guerre du Koulosse, le plus musclé des Koalaks, armure (-25 %) : il donne le rythme à la troupe, tant qu’il bat la mesure ses alliés vont plus vite ; son roulement part en trois ondes (sors, puis reviens entre deux battements), il charge derrière son tambour (sors de la bande), et si tu restes loin, il t’envoie l’écho de ses coups ; enragé sous 30 % de vie',
  pv: () => Math.round(pvBoss(7) * 0.62), deg: () => 31, degSort: 8.2, cadence: 1.55, vitesse: 3.0, portee: 3.0, corps: 1.75, ombre: 3.4, armure: 0.25, troupeMax: 4, couleurSorts: [OR_TK, CLAIR_TK, '#8a5414'],
  mesureTk: { periode: 13, prepa: 1.05, R: 10, duree: 5, vit: 1.35, coups: 1.25 },
  sortsR: [{ nom: 'Le roulement', pic: 'assomme', texte: 'Trois battements, trois ondes : tout près de lui, plus loin, puis plus loin encore. Sors du cercle, puis reviens entre deux battements.', forme: 'autour', R: 2.9, puis: [{ R0: 2.9, R: 5.2, dans: 0.55 }, { R0: 5.2, R: 7.6, dans: 0.55 }], periode: 9.5, prepa: 1.05, apres: 1, max: 7.4, x: 0.95, geste: 'sort_1', fx: 'roulement' },
    { nom: 'La charge du tambour', pic: 'casse', texte: 'Il se tasse derrière son tambour et fonce droit devant lui, les défenses en avant. Écarte-toi de la bande.', forme: 'ligne', L: 10, larg: 2.0, periode: 7.5, prepa: 0.95, min: 2.8, max: 9, x: 1.25, saut: 0.05, repousse: 2.0, geste: 'charge_1', fx: 'chargeTk' },
    { nom: 'L’écho', pic: 'carreaux', texte: 'De loin, il frappe trois fois : à chaque coup, un anneau de son file vers toi et claque là où tu es. Ne t’arrête pas de bouger.', forme: 'cercle', R: 2.0, periode: 6.5, prepa: 0.95, min: 4.8, max: 18, x: 0.8, part: 0.45, geste: 'tir_1', fx: 'echo', lance: 'anneauSon', grosseur: 1.25, etapes: [{}, { prepa: 0.78, geste: 'tir_2', pause: 0.12 }, { prepa: 0.85, geste: 'tir_3', R: 2.4, x: 0.95 }] }] };
AUTO_DEMI.tonkoalak = 4.6; KITS_BOSS.tonkoalak = { ultime: 'r0', sort: 'r1' };
{ const sf = window.RATS12.sortsFicheRats; window.RATS12.sortsFicheRats = function (d, dSort, num, met) { sf.call(this, d, dSort, num, met); const M = d.mesureTk; if (!M) return;
    met('mesureTk', 'galvanise', 'La cadence', 'Deux coups secs, un grand coup : il bat la mesure, et les alliés autour de lui courent et frappent plus vite. Un anneau d’or bat sous leurs pieds tant que ça dure.', num('+' + Math.round((M.vit - 1) * 100) + ' % de vitesse', 'or') + num('coups +' + Math.round((M.coups - 1) * 100) + ' % plus rapides', 'or') + num(String(casesDe(M.R)).replace('.', ',') + ' cases') + num(secondes(M.duree)) + num('toutes les ' + M.periode + ' s'), 'or'); }; }

/* ---------------- LA CADENCE ----------------
   Seulement si un allie est a portee ; l'effet part sur le grand coup, et s'arrete s'il meurt avant */
function capMesureTk(mo, ctx) { const M = mo.d.mesureTk; if (!M || mo.etat !== 'actif' || !combat || combat.fin || !ctx.sortPret('mesTk', M.periode) || mo.geste) return; const c0 = combat, allies = () => c0.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - mo.x, o.z - mo.z) < M.R);
  if (!allies().length) { mo.mesTk = M.periode - 1.5; return; } mo.mesTk = 0; mo.frappe = 0.3; mo.cd = Math.max(mo.cd || 0, M.prepa + 0.3); gesteSort(mo, 'sort_2', M.prepa);
  if (!c0.mesTkVu) { c0.mesTkVu = true; toast(leNom(mo.d) + ' bat la mesure : ses alliés courent et frappent plus vite ' + secondes(M.duree) + ' !', 'alerte'); }
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return true; if (t < M.prepa) return false;
    const y = mo.m.position.y; claquerTk(mo, 1.5); onde(mo.x, y + 0.1, mo.z, M.R * 0.75, OR_TK, 0.6, 0.85); onde(mo.x, y + 0.1, mo.z, M.R * 0.4, CLAIR_TK, 0.45, 0.7);
    allies().forEach((o) => { o.galva = M.duree; o.galvaVit = M.vit; o.galvaCoups = M.coups; o.galvaC = OR_TK; flechesBonus(o.x, o.m.position.y + (o.haut || 1.4) * 0.55, o.z, OR_TK); battre(mo, o, c0, M.duree); }); return true; }); }
/* chaque allie entraine a son anneau, qui bat au rythme du tambour */
function battre(mo, o, c0, duree) { let t = 0, tic = 0.3; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || o.etat !== 'actif' || !o.m || t >= duree || !(o.galva > 0)) return true; if ((tic += dt) >= 0.55) { tic = 0; onde(o.x, o.m.position.y + 0.06, o.z, 0.7 + 0.45 * (o.d.ombre || 1.3), OR_TK, 0.38, 0.8); } return false; }); }
CAPACITES.push(capMesureTk);

/* ---------------- SES GESTES, ET CE QU'ILS SOULEVENT ---------------- */
function apresTk(mo, nom, dans, quoi) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || mo.etat !== 'actif' || !mo.m) return true; const an = mo.m.userData.anim; if (!an || an.cour !== nom) return true; if (t < dans) return false; quoi(); return true; }); }
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { const r = gs(mo, fam, dans); if (!tonk(mo) || !dans || !mo.m || !mo.m.userData.anim || mo.m.userData.anim.cour !== fam) return r;
    if (fam === 'sort_1') { const x = mo.x, z = mo.z, P = mo.d.sortsR[0]; [[0, 0, P.R]].concat(P.puis.map((q, i) => [P.puis.slice(0, i + 1).reduce((s, w) => s + w.dans, 0), q.R0, q.R])).forEach(([d, R0, R]) => apresTk(mo, fam, dans + d, () => { claquerTk(mo, 1.3); ondeSol(x, z, R0, R); })); }
    else if (fam === 'sort_2') { const k = dans / TK.impacts.sort_2; [0.42, 0.7].forEach((t) => apresTk(mo, fam, t * k, () => claquerTk(mo, 0.7))); }
    else if (/^tir_/.test(fam)) apresTk(mo, fam, dans - 0.01, () => claquerTk(mo, 1.1));
    else if (fam === 'charge_1') { const c0 = combat; let t = 0, tic = 0; effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || mo.etat !== 'actif' || t > dans) return true; if (t > dans - 0.42 && (tic += dt) > 0.04) { tic = 0; poussiere(mo.x, solA(mo.x, mo.z), mo.z, 3, 0.7, '#d8c6a0'); } return false; }); }
    return r; };
  const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!tonk(mo)) return at(mo, fam, frapper); return at(mo, fam, () => { const an = mo.m && mo.m.userData.anim, nom = an && an.cour, sx = Math.sin(mo.ry), sz = Math.cos(mo.ry); frapper(); if (!nom || !mo.m) return;
      const d = { coup_1: [2.0, -0.6], coup_3: [2.05, 0] }[nom]; if (d) { const x = mo.x + sx * d[0] - sz * d[1], z = mo.z + sz * d[0] + sx * d[1], y = solA(x, z); poussiere(x, y, z, 7, 0.6, '#d8c6a0'); mottes(x, y, z, 3, 0.5); secousse(0.08, 0.15); } else if (nom === 'coup_4') { claquerTk(mo, 0.9); } else secousse(0.05, 0.12); }); }; }

/* ---------------- OU ON LE RENCONTRE ----------------
   Vague 70, premier temps : il prend la place d'un Chevaucheur et du Maitre Koalak (dont il fait le metier, en grand). Arene dev : la liste des boss le trouve seul */
{ const P = PHASES_BOSS[70] && PHASES_BOSS[70][0]; if (P && !P.L.some(([t]) => t === 'tonkoalak')) { P.nom = 'le Tonkoalak et les cavaliers'; P.L = [['tonkoalak', 1]].concat(P.L.filter(([t]) => t !== 'maitreKoalak').map(([t, k]) => [t, t === 'chevaucheurKoalak' ? Math.max(1, k - 1) : k])); } }
AVANT_PREMIERE.unshift('tonkoalak');
{ const G0 = Object.assign({}, GROUPES_DEV); Object.keys(GROUPES_DEV).forEach((k) => delete GROUPES_DEV[k]); Object.assign(GROUPES_DEV, { tonkoalakSeul: { nom: 'Le Tonkoalak (70)', liste: { tonkoalak: 1 } }, tonkoalakTroupe: { nom: 'Le Tonkoalak et les cavaliers', liste: { tonkoalak: 1, drakoalak: 2, chevaucheurKoalak: 1, koalakIndigo: 1, koalakCoco: 1 } } }, G0); }
window.TONKOALAK = { TK, tonk };
}
