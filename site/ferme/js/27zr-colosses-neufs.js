'use strict';
/* LES COLOSSES DE L'ILE AVEC LEURS NOUVEAUX MODELES (29/12/2026, « refais aussi les boss colossaux en les ameliorant avec les nouvelles animations et nouveaux designs », Mathieu). Fiche : COLOSSES.md.
   ETEINT PAR DEFAUT (COLOSSES_NEUFS) : Mathieu choisit d'abord sur les planches (maquettes/colosses/). ?colosses=1 l'allume pour un essai. Sur son seul compte (P12_LA) ; rien ne change chez les joueurs.
   Ce fichier ne contient que les colosses dont le nouveau modele existe deja et que l'ile n'utilisait pas : le Dragon Cochon (27zh). Koulosse, Bworker, Crocabulia, Moon et Goulouffre ont deja le leur sur l'ile.
   Rien ne change au combat : meme vie, memes paliers, meme classement, memes degats, memes zones, memes delais, meme vitesse, meme taille, meme distance de frappe. */
/* 29/12/2026, 11 h 59, son choix : « Dragon cochon, scorpion, le mont qui marche et le squelette classique j'aime bien. Tous en 1 ». Les trois derniers ont leur fichier (27zs-colosse-*.js) et s'allument ici, un par un */
const COLOSSES_LA = { dragonCochon: true, scorpal: true, craqueleur: true, chafer: true, crocabulia: true, royal: true, waWabbit: true } /* (les trois derniers, 29/12/2026 au soir : « La Wyverne », « Roi des tempêtes », « Le Shogun », ses choix sur la planche 218) */, COLOSSES_NEUFS = COLOSSES_LA.dragonCochon;
if (P12_LA && window.ELANCES12 && window.DCO_V2 && MONSTRES.dragonCochon && MONSTRES.dragonCochon.titan) {
let colossesLa = COLOSSES_NEUFS || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search);
const { DK, dcV2 } = window.DCO_V2, DKC = MONSTRES.dragonCochon, estColosseDk = (mo) => !!(mo && mo.colosseDk && dcV2(mo));

/* ---------------- LE DRAGON COCHON TITAN, EN ECAILLES DE BOUE GELEE ----------------
   Le modele du 25/12, dans les couleurs du titan validees le 05/12 (peau indigo, ailes bleues qui flambent, yeux rouges) : la palette du modele est refaite une fois, les gestes et la forme ne bougent pas */
const TEINTES_DK = { '1d181f': '0c0a1c', '2e2020': '0f0d24', '46302a': '1b1840', '5b1a22': '1a0f3c', '5b2620': '0e0c22', /* pupille, sabots, gueule, narines */
  '8a5d36': '100f30', '96683d': '161540', 'a87749': '1f1d52', 'b98855': '2a2868', /* les ecailles de l'echine et des pattes : la nuit */
  'ee9c7c': '3b3888', 'c96a4e': '2a2768', 'f7b69c': '5c59b4', 'fbd3b4': '8582dc', /* la peau, ses creux, le groin */
  'd2745a': '2f8cff', 'dd8164': '6cc0ff', /* la peau des ailes */
  'd3bf90': '9fb0f6', 'f6e9c8': 'e8eeff', 'f4bd3c': 'f4bd3c', 'ffb52a': 'ff2a1a', 'fff4d8': 'ffe9e2', 'ffffff': 'ffffff' }, AILES_DK = 1.75; /* (cornes et defenses en ivoire froid, l'anneau d'or garde, l'iris rouge) */
let palDk = null;
function paletteDk(map) { if (palDk) return palDk; const I = map.image, c = document.createElement('canvas'), W = c.width = I.width, H = c.height = I.height, x = c.getContext('2d'); x.drawImage(I, 0, 0); const D = x.getImageData(0, 0, W, H), P = D.data, L = Object.entries(TEINTES_DK).map(([a, b]) => [parseInt(a, 16), parseInt(b, 16)].map((n) => [n >> 16, (n >> 8) & 255, n & 255]));
  const vu = {}; for (let i = 0; i < P.length; i += 4) { const k = (P[i] << 16) | (P[i + 1] << 8) | P[i + 2]; let q = vu[k]; if (!q) { let m = 1e9; for (const [a, b] of L) { const d = (a[0] - P[i]) ** 2 + (a[1] - P[i + 1]) ** 2 + (a[2] - P[i + 2]) ** 2; if (d < m) { m = d; q = b; } } vu[k] = q; } P[i] = q[0]; P[i + 1] = q[1]; P[i + 2] = q[2]; }
  x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); ['flipY', 'encoding', 'wrapS', 'wrapT'].forEach((k) => { t[k] = map[k]; }); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; palDk = partager(t) || t; return palDk; }
/* les bouts des ailes, dans le repere de leur os : les flammes en partent */
function boutsAiles(o) { const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, B = o.skeleton.bones, R = {}, v = new T.Vector3(); ['aileG', 'aileD'].forEach((n) => { const k = B.findIndex((b) => b.name === n); if (k < 0) return; const L = []; for (let i = 0; i < P.count; i += 3) { let w = 0; for (let j = 0; j < 4; j++) if (SI.array[i * SI.itemSize + j] === k) w = SW.array[i * SW.itemSize + j]; if (w < 0.6) continue; v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[k]); L.push([v.length(), v.clone()]); }
    L.sort((a, b) => b[0] - a[0]); R[n] = [B[k], L.slice(0, Math.max(6, Math.round(L.length * 0.16))).map((q) => q[1])]; }); return R; }
function habillerColosseDk(mo) { mo.colosseDk = true; let sq = null; mo.m.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour' || !o.material || !o.material.map) return; sq = sq || o; o.material.map = paletteDk(o.material.map); }); if (!sq) return; mo.ailesDk = boutsAiles(sq); (window.COLOSSES.ailesDessinees || flammesDk)(mo); }
/* de petites flammes bleues au bout de ses ailes, comme sur l'ancien titan (« juste autour des extremites de ses ailes », Mathieu, 05/12) */
function flammesDk(mo) { const c0 = combat, VIF = FEU_BLEU.vif.slice(1).concat('#0f2a80'), v = new T.Vector3(), k = Math.max(1, (mo.haut || 6) / 4.4); let acc = 0; effets.push((dt) => { if (combat !== c0 || (c0 && c0.fin) || mo.etat === 'mort' || !mo.m.parent) return true; if (!mo.m.visible || (acc += dt) < 0.045) return false; acc = 0;
    for (const n of ['aileG', 'aileD']) { const A = mo.ailesDk[n]; if (!A || !A[1].length) continue; v.copy(A[1][Math.floor(fxAlea() * A[1].length)]).applyMatrix4(A[0].matrixWorld); emettre(FX_VIF, 1, { x: v.x, y: v.y, z: v.z, r: 0.10 * k, v: [0, 1.6 * k, 0], dv: 0.3, vie: [0.26, 0.44], taille: [0.50 * k, 0.04], c: VIF, a: 1, grav: -2, frein: 1.2, vrot: 4, entree: 0.03 }); }
    return false; }); }
{ const rb = regleIleBoss; regleIleBoss = function (o) { rb.apply(this, arguments); if (colossesLa && o && o.type === 'dragonCochon' && dcV2(o) && renfortIle('dragonCochon')) { try { habillerColosseDk(o); } catch (e) { console.warn('colosse', e); } } }; }
/* LEUR TAILLE (29/12/2026, « ils sont juste tous un peu trop grand pour le coup », Mathieu) : les nouveaux modeles etaient bien plus grands que les anciens (Craqueleur 10,4 au lieu de 8, Scorpal 10,1 au lieu de 5,6, Chafer 7,4 au lieu de 5).
   Seul le dessin change : la distance a laquelle ils s'arretent et frappent, leurs zones et leur vitesse restent les memes */
/* 29/12/2026 au soir, sur le film des trois derniers : « faut revoir la taille des monstres mais ouais, faut pas abuser sur la taille ». Les sept ensemble : environ deux fois et demie le perso.
   On reduit ce qu'il y a DANS le monstre, jamais mo.echelle : les zones du dard, des pinces, du bond et du marteau se calculent sur elle (reduite l'apres-midi, elle avait retreci celles du Scorpal). vueK : ce facteur, pour les gestes qui visent */
{ const TAILLES = { dragonCochon: 0.72, craqLegendaire: 0.55, scorpal: 0.53, cuirasse: 0.63, crocabulia: 0.70, royal: 0.70, waWabbit: 0.72 }, NEUF = { craqLegendaire: 'colosse-craqueleur', scorpal: 'colosse-scorpal', cuirasse: 'colosse-chafer', crocabulia: 'colosse-crocabulia', royal: 'colosse-royal', waWabbit: 'colosse-wawabbit' };
  const rb = regleIleBoss; regleIleBoss = function (o) { rb.apply(this, arguments); const k = o && o.d && o.d.boss && TAILLES[o.type]; if (!k || !colossesLa || o.vueK) return; if (o.type === 'dragonCochon' ? !estColosseDk(o) : o.d.modele !== NEUF[o.type] && MONSTRES[o.type].modele !== NEUF[o.type]) return;
    o.m.children.forEach((c) => { c.scale.multiplyScalar(k); c.position.multiplyScalar(k); }); o.haut *= k; o.vueK = k; };
  window.COLOSSES_TAILLES = TAILLES; }
/* l'ile remettait l'ancien modele le temps du combat (27w) : plus maintenant, quand les colosses neufs sont allumes */
{ const li = lancerIleBoss; lancerIleBoss = function () { if (!colossesLa || !('modeleV1' in DKC) || DKC.modele !== DK.modele || bossDuJour(semaineIleBoss()) !== 'dragonCochon') return li.apply(this, arguments); const v = DKC.modeleV1; delete DKC.modeleV1; try { return li.apply(this, arguments); } finally { DKC.modeleV1 = v; } }; }

/* ---------------- SES DEUX SORTS DE TITAN ----------------
   Le souffle et les geysers n'existent que sur l'ile : ils n'avaient pas de geste a eux sur le nouveau modele. Un geste cale sur l'instant ou le sort tombe, la fin a sa vraie vitesse */
function jouerColosseDk(mo, nom, dans, fondu) { const an = mo.m && mo.m.userData.anim, a = an && jouerAnim(an, nom, fondu || 0.12); if (!a) return null; const D = a.getClip().duration, t1 = DK.impacts[nom], ts = Math.max(0.35, Math.min(2.4, t1 / Math.max(0.05, dans))), c0 = combat; a.time = 0; a.timeScale = ts;
  const g = mo.geste = { t: 0, d: dans + Math.max(0.1, (D - t1) / 1.1 - 0.1), ts, sortDk: true }; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; if (t < dans) return false; a.timeScale = nom === 'sort_1' && mo.souffleDk > 0 ? 0.3 : 1.1; if (a.timeScale < 1) { g.d += dt * 0.7; mo.souffleDk -= dt; return false; } return true; }); return a; }
const gueuleDk = (mo) => { const p = mo.m.userData.depart, o = p && mo.m.getObjectByName(p[0]); return o ? o.localToWorld(p[1].clone()) : new T.Vector3(mo.x, mo.m.position.y + mo.haut * 0.5, mo.z); };
/* la flamme part de sa gueule (l'os de la tete est dans sa nuque) */
{ const sf = souffleDeFeu; souffleDeFeu = function (de, a, portee, o, ouvPerso) { const mo = o && combat && combat.monstres && combat.monstres.find((q) => estColosseDk(q) && Math.hypot(q.x - de.x, q.z - de.z) < 0.05); return sf.call(this, de, a, portee, mo ? Object.assign({}, o, { src: () => gueuleDk(mo) }) : o, ouvPerso); }; }
/* les geysers : il se cabre et retombe de tout son poids (0,6 s), les sabots font trembler le sol au moment ou ils touchent ; le code, lui, soulevait tout le corps */
{ const i = CAPACITES.indexOf(capDcGeysers); if (i >= 0) CAPACITES[i] = function (mo, ctx) { if (!estColosseDk(mo)) return capDcGeysers(mo, ctx); const n = effets.length, vu = mo.dcGeyserT; capDcGeysers(mo, ctx); if (mo.dcGeyserT !== 0 || vu === 0 || effets.length <= n) return; effets.splice(n, 1); const c0 = combat; jouerColosseDk(mo, 'coup_2', 0.6); let t = 0;
      effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return true; if (t < 0.6) return false; const r = (mo.d.ombre || 2) * 0.6, x = mo.x + Math.sin(mo.ry) * r, z = mo.z + Math.cos(mo.ry) * r, y = solA(x, z); secousse(0.16, 0.3); onde(x, y, z, 3.6, '#8e6640', 0.5, 0.8); mottes(x, y, z, 10, 1.1); return true; }); }; }
/* chaque image : les ailes plus grandes (comme l'ancien titan), sa distance de frappe d'avant, et le souffle qui se voit venir */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estColosseDk(mo)) return mj.apply(this, arguments); if (!mo.allongeDk) { mo.allongeDk = true; mo.allonge = 1.58; } /* (celle de l'ancien titan, mesuree en jeu : il s'arrete et frappe a la meme distance) */
    if (mo.vise && mo.vise !== mo.viseDk) { mo.viseDk = mo.vise; mo.souffleDk = 0.75; jouerColosseDk(mo, 'sort_1', Math.max(0.2, (mo.d.soufflePrepa || 1.0) - mo.vise.t), 0.16); }
    const r = mj.apply(this, arguments); for (const n of ['aileG', 'aileD']) { const A = mo.ailesDk && mo.ailesDk[n]; if (A) A[0].scale.setScalar(AILES_DK); } return r; }; }

/* son portrait de l'ile suit le nouveau modele (outils/bestiaire/cadrer.py dragonCochonTitan) */
{ const d = Object.getOwnPropertyDescriptor(DKC, 'iconeIle') || { value: DKC.iconeIle }; Object.defineProperty(DKC, 'iconeIle', { get: () => (colossesLa ? 'bx/dragonCochonTitan-b' : d.get ? d.get.call(DKC) : d.value), set: () => {}, enumerable: true, configurable: true }); }
window.COLOSSES = { paletteDk, AILES_DK, allume: () => colossesLa, allumer: (v) => { colossesLa = !!v; if (v) chargerSquelettes([DK.modele]); return colossesLa; }, estColosseDk, gueuleDk, TEINTES_DK, refaire: () => { palDk = null; } };
}
/* les portraits des trois autres (fenetre de l'ile, accueil) : outils/bestiaire/cadrer.py craqLegendaireColosse scorpalColosse cuirasseColosse crocabuliaColosse royalColosse waWabbitColosse ; en vague, chacun garde sa carte de toujours */
if (P12_LA) [['scorpal', 'scorpal'], ['craqueleur', 'craqLegendaire'], ['chafer', 'cuirasse'], ['crocabulia', 'crocabulia'], ['royal', 'royal'], ['waWabbit', 'waWabbit']].forEach(([k, t]) => { if (COLOSSES_LA[k] && MONSTRES[t]) Object.defineProperty(MONSTRES[t], 'iconeIle', { get: () => 'bx/' + t + 'Colosse', set: () => {}, enumerable: true, configurable: true }); });
