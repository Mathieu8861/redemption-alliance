'use strict';
/* LE ROI DES OS, LE CHAFER CUIRASSE COLOSSAL (29/12/2026, « le squelette classique j'aime bien. Tous en 1 », Mathieu). Un squelette royal geant, casque a cornes, cape rouge et longue lance : modele et
   gestes faits a la main (blender/colosses/chafer-roi.py, chafer-anime*.py), chaque os une piece rigide, la cape et les pagnes souples.
   LE PETIT, celui de la vague 20 et de l'Arene (31/12/2026, « refait le boss squelette aussi, celui de base ») : le meme guerrier en soldat trapu, cuirasse fermee, bottes noires (blender/chafer-cuirasse/), memes gestes,
   meme code : tout ce qui depend du corps se lit dans sa fiche (cf). ?chaferneuf=0 : l'ancien.
   LE GEANT, SEULEMENT SUR L'ILE DES BOSS. Eteint tant que COLOSSES_LA.chafer (27zr) est a false ; ?colosses=1 l'allume pour un essai. Sur le seul compte de Mathieu (P12_LA).
   Rien ne change au combat : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. L'elan d'un coup se joue PENDANT la fin de sa recharge : la lance touche a l'instant ou
   les degats tombent. Ici on ne fait que montrer. */
if (P12_LA && window.ELANCES12 && MONSTRES.cuirasse && (COLOSSES_LA.chafer || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search))) {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_ROS = '20261229a', NOM_ROS = 'colosse-chafer';
/* h : 6,9 au casque sur l'ile (une fois et demie sa taille de fiche), 7,9 aux cornes ; k : l'echelle du modele. Marche et course : la vitesse du sol sous ses bottes. impacts : chafer-anime-gestes.py.
   lames : la lame, puis le talon de la lance, dans la pose de liaison (la lance y est couchee vers l'avant) */
const ROS = { n: NOM_ROS, modele: NOM_ROS, type: 'cuirasse', h: 4.6, h0: 5.227, marche: 1.64, course: 4.10, vif: 1.05, petit: false, /* (petit : il n'aurait pas son cri d'arrivee, 27zb) */ teinte: '#f4ead2',
  lames: [['armeG', [1.12, 1.70, 2.96], [1.12, 1.70, 4.31]], ['armeG', [1.12, 1.70, -1.96], [1.12, 1.70, -2.72]]],
  impacts: { coup_1: 0.62, coup_2: 0.60, coup_3: 0.66, coup_4: 0.48, tir_1: 0.56, sort_1: 1.0, rugir_2: 0.80 },
  par: { coup_1: [0], coup_2: [0], coup_3: [0], coup_4: [1] }, sillage: { coup_1: [0.52, 0.66], coup_2: [0.44, 0.80], coup_3: [0.50, 0.68], coup_4: [0.38, 0.52] } };
/* le petit : 3,0 au casque, 3,35 aux cornes (l'ancien : 3,0 aux cornes) ; lance : sa lance est plus courte (0,78 fois celle du geant) */
const CHB = Object.assign({}, ROS, { n: 'chafer-cuirasse-neuf', modele: 'chafer-cuirasse-neuf', h: 3.0, h0: 5.037, marche: 1.21, course: 3.03, lance: 0.78, r: 0.62, pres: 2.3, bulle: (3.0 + 0.35) * 3.0 / 2.14,
  lames: [['armeG', [1.189, 1.042, 2.32], [1.189, 1.042, 3.37]], ['armeG', [1.189, 1.042, -1.55], [1.189, 1.042, -2.14]]] });
Object.assign(ROS, { lance: 1, r: 1, pres: 3.3, bulle: (3.0 + 0.35) * 3.0 / 2.14 * 1.5 }); /* (bulle : la hauteur de l'ancien modele, conteneur compris, pour que la carapace garde sa taille) */
const FICHES_CH = { [NOM_ROS]: ROS, [CHB.n]: CHB }, VERSION_CHB = '20261231a', PETIT_CH = !/[?&]chaferneuf=0/.test((window.ESSAI_Q || '') + location.search), cf = (mo) => FICHES_CH[mo.d.modele] || ROS;
const K_ROS = ROS.h / ROS.h0, PAS_ROS = { marche_1: [[0, 'G'], [0.5, 'D']], course_1: [[0, 'G'], [0.5, 'D']] };
EL_MODELE[NOM_ROS] = ROS; SQUELETTES_A_CHARGER.push([NOM_ROS, 'assets/modeles/jeu/colosse-chafer.glb?f=' + VERSION_ROS, ROS.h]); VITESSE_FAMILLE[NOM_ROS] = 1.0; ALLURES[NOM_ROS] = { marche: ROS.marche * K_ROS, course: ROS.course * K_ROS }; ALLURE_MAX_PAR[NOM_ROS] = 2.2;
if (PETIT_CH) { EL_MODELE[CHB.n] = CHB; SQUELETTES_A_CHARGER.push([CHB.n, 'assets/modeles/jeu/chafer-cuirasse-neuf.glb?f=' + VERSION_CHB, CHB.h]); VITESSE_FAMILLE[CHB.n] = 1.0; { const k = CHB.h / CHB.h0; ALLURES[CHB.n] = { marche: CHB.marche * k, course: CHB.course * k }; } ALLURE_MAX_PAR[CHB.n] = 2.2; MONSTRES.cuirasse.modele = CHB.n; PALIERS.forEach((P) => { if (P.icone === 'chafer-cuirasse') P.icone = 'chafer-cuirasse-neuf'; }); }
const estRos = (mo) => !!(mo && mo.d && FICHES_CH[mo.d.modele]), animRos = (mo) => mo.m && mo.m.userData.anim;
const chargerRos = async () => { if (MODELES[NOM_ROS]) return; await chargerSquelettes([NOM_ROS]); prechaufferSquelettes([NOM_ROS]); };
/* un point de sa lance, en unites du modele depuis le poing (la lame : 3 a 4,4 ; le talon : -2,7) */
const pointLance = (mo, u) => { const o = mo.m.getObjectByName('armeG'); if (!o) return null; o.updateWorldMatrix(true, false); return new T.Vector3(0, 0, u * cf(mo).lance).applyMatrix4(o.matrixWorld); };
const poserPoing = (mo) => { const o = mo.m.getObjectByName('armeG'); if (o && !o.getObjectByName('bras_lance')) { const b = new T.Object3D(); b.name = 'bras_lance'; b.userData.main = new T.Vector3(); o.add(b); } }; /* (la lance jetee part de son poing : 21-combat.js le cherche) */

/* ---------------- SUR L'ILE SEULEMENT ----------------
   Il est charge avant l'essai, puis pose a la place de l'ancien le temps de son apparition : la fiche du monstre, elle, ne bouge pas */
const ALLONGE_AV = 1; /* (la portee de son coup ne change pas : celle de l'ancien modele en vague) */
{ const ap = apparaitre; apparaitre = function (type) { const d = MONSTRES.cuirasse; if (type !== 'cuirasse' || !combat || combat.genre !== 'ile' || !MODELES[NOM_ROS]) { const n0 = combat ? combat.monstres.length : 0, r = ap.apply(this, arguments), mo = type === 'cuirasse' && combat && combat.monstres[n0]; if (mo && mo.type === type && mo.d.modele === CHB.n) { mo.allonge = ALLONGE_AV; poserPoing(mo); } return r; }
    const v = d.modele, n = combat.monstres.length; d.modele = NOM_ROS; try { return ap.apply(this, arguments); } finally { d.modele = v; const mo = combat && combat.monstres[n]; if (mo && mo.type === type) { if (mo.d === d) mo.d = Object.assign({}, d); mo.d.modele = NOM_ROS; mo.allonge = 1;
      poserPoing(mo); } } }; /* (allonge : celle de l'ancien, mesuree en jeu) */
  const ilDuJour = () => { try { return bossDuJour(semaineIleBoss()) === 'cuirasse'; } catch (e) { return false; } };
  const li = lancerIleBoss; lancerIleBoss = function () { if (combat || lieu !== 'ile' || !ilDuJour() || MODELES[NOM_ROS] || lancerIleBoss.rateRos) return li.apply(this, arguments); if (lancerIleBoss.chargeRos) return;
    lancerIleBoss.chargeRos = true; toast('Le Chafer colossal arrive…', 'or'); chargerRos().catch(() => {}).finally(() => { lancerIleBoss.chargeRos = false; lancerIleBoss.rateRos = !MODELES[NOM_ROS]; lancerIleBoss(); }); }; } /* (fichier absent : l'ancien modele, comme avant) */

/* ---------------- CE QUE SA LANCE SOULEVE ---------------- */
function chocRos(mo, nom) { const p = pointLance(mo, nom === 'coup_4' || nom === 'sort_1' ? -2.6 : 3.9); if (!p) return; const y = solA(p.x, p.z), F = cf(mo).r, sx = Math.sin(mo.ry), sz = Math.cos(mo.ry);
  if (nom === 'sort_1') { onde(p.x, y, p.z, 2.6 * F, '#e8dfc6', 0.4, 0.8); poussiere(p.x, y, p.z, Math.round(9 * F), 1.2 * F, '#d8c6a0'); mottes(p.x, y, p.z, Math.round(5 * F), F); secousse(0.1 * F, 0.22); return; }
  emettre(FX_VIF, Math.round(8 * F), { x: p.x, y: Math.max(p.y, y + 0.25), z: p.z, r: 0.25 * F, v: [sx * 2, 1.4, sz * 2], dv: 3.2, haut: true, vie: [0.22, 0.45], taille: [0.16 * F, 0.04], c: ['#ffffff', '#efe0b8', '#d9c79a'], grav: 9 });
  if (nom === 'coup_3') { poussiere(p.x, y, p.z, Math.round(9 * F), 1.1 * F, '#d8c6a0'); mottes(p.x, y, p.z, Math.round(5 * F), F); solFendu(p.x, y, p.z, 1.1 * F, false); } else if (nom !== 'coup_2') poussiere(p.x, y, p.z, Math.round(5 * F), 0.8 * F, '#d8c6a0');
  secousse((nom === 'coup_3' ? 0.12 : 0.07) * F, 0.18); }
function auChocRos(mo, nom, dans, quoi) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && animRos(mo) && animRos(mo).cour === nom) chocRos(mo, quoi || nom); return true; }); }

/* ---------------- SES COUPS ----------------
   L'estoc a deux mains, le grand balayage, la lance qui s'abat, le talon de la lance de pres : jamais deux fois le meme */
const vifRos = (mo) => ROS.vif * (mo.enrage ? 1.25 : 1) * vitAnim(mo);
const choisirRos = (mo, an) => { const p = paysanMesh.position, pres = Math.hypot(p.x - mo.x, p.z - mo.z) < cf(mo).pres, L = (pres ? ['coup_4', 'coup_2', 'coup_3'] : ['coup_1', 'coup_2', 'coup_3', 'coup_1', 'coup_4']).filter((n) => n !== an.dernier.coup); return (an.dernier.coup = L[Math.floor(Math.random() * L.length)]); };
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!estRos(mo)) return at(mo, fam, frapper); const an = animRos(mo);
    if (!an || mo.elanR || (mo.geste && !mo.geste.lacheR && !/carapace|rugir/.test(mo.geste.fam))) { mo.elanR = null; frapper(); return; } /* (son elan est deja joue : la lance arrive maintenant) */
    const nom = mo.nomR || choisirRos(mo, an), a = jouerAnim(an, nom, 0.06), k = vifRos(mo), D = a.getClip().duration; mo.nomR = null; a.time = Math.max(0, ROS.impacts[nom] - 0.14 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(0.3, (D - a.time) / k - 0.14), coup: true, ti: 0.14, fam: 'coup' }; sillageEl(mo, nom); auChocRos(mo, nom, 0.14); frapper(); }; } /* (au contact, recharge deja prete : le coup part tout de suite, comme avant) */
function elanRos(mo, an, dt) {
  const vite = mo.cdR != null && mo.cdR > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdR - mo.cd) / dt)) : 1; mo.cdR = mo.cd;
  const G = mo.geste; if (G && ((G.coup && G.t > G.ti + 0.2) || G.fam === 'touche')) G.lacheR = true; /* (la fin d'un coup ou un sursaut laisse la place au coup suivant) */
  mo.elanceR = mo.arrete ? 0 : (mo.elanceR || 0) + dt; if (mo.elanR) { mo.elanR.t -= dt; if (mo.elanceR > 0.14 || mo.bloqueT > 0.36 || mo.elanR.t < -0.3) { if (G && G === mo.elanR.g) mo.geste = null; mo.elanR = null; } return; }
  if ((G && !G.lacheR) || mo.etat !== 'actif' || mo.carapace > 0 || !mo.arrete || mo.bloqueT > 0 || !(mo.cd > 0) || !combat || combat.fin) return;
  const reste = mo.cd / vite, k = vifRos(mo), nom = mo.nomR || (mo.nomR = choisirRos(mo, an)), ti = ROS.impacts[nom] / k; if (reste > ti || reste < 0.05) return;
  mo.nomR = null; const a = jouerAnim(an, nom, 0.14); if (!a) return; a.time = Math.max(0, (ti - reste) * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(reste + 0.2, (a.getClip().duration - a.time) / k - 0.14), coup: true, ti: reste, fam: 'coup' }; mo.elanR = { t: reste, g: mo.geste }; sillageEl(mo, nom); auChocRos(mo, nom, reste); }

/* ---------------- SES SORTS ----------------
   `t1` : l'instant du geste qui doit tomber a `dans` ; depuis : le geste commence plus loin (deja arme) ; la fin garde sa vraie vitesse et s'efface des qu'il repart (jamais de glissade) */
function jouerRos(mo, nom, dans, o) { const an = animRos(mo), a = an && jouerAnim(an, nom, (o && o.fondu) || 0.14); if (!a) return null; mo.elanR = null; const D = a.getClip().duration, t1 = ROS.impacts[nom], max = (o && o.max) || 1.6, ts = Math.max(0.6, Math.min(max, t1 / Math.max(0.05, dans))), va = 1.05, c0 = combat; a.time = Math.max(0, t1 - dans * ts); a.timeScale = ts;
  const g = mo.geste = { t: 0, d: dans + Math.max(0.15, (D - t1) / va - 0.14), ts, sortR: true, fam: nom.slice(0, -2) }; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; if (t < dans) return false; a.timeScale = va; return true; }); return a; }
const CAPS_ROS = {}; let lanceRos = false; /* (pendant l'appel de la lance : son geste est cale apres, quand on sait d'ou elle part) */
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!estRos(mo)) return gs(mo, fam, dans); mo.geste = null; mo.elanR = null; /* (un sort passe devant un coup encore a son elan) */
    if (lanceRos) return; if (fam === 'rugir') { jouerRos(mo, 'rugir_2', 0.72); return; } /* (l'appel de ses Fantassins : le poing sur le plastron, puis la main tendue quand ils sortent de terre) */
    if (fam === 'sort') { jouerRos(mo, 'sort_1', dans || 1.0); auChocRos(mo, 'sort_1', (dans || 1.0) * 0.6); return; } /* (la reincarnation : le talon de la lance frappe la terre, la main tire les morts du sol) */
    gs(mo, fam, dans); };
  /* son cri d'arrivee, et sa rage : le meme temps d'arret que l'ancien modele (son geste durait 1,13 s) */
  const gg = geste; geste = function (mo, fam, bloque, choisi, tsMax) { if (!estRos(mo) || fam !== 'rugir') return gg(mo, fam, bloque, choisi, tsMax); const a = jouerAnim(animRos(mo), 'rugir_1', 0.15); if (!a) return 0; const D = a.getClip().duration, ts = 1.35, d = D / ts; a.timeScale = ts; mo.elanR = null; mo.geste = { t: 0, d: d - 0.14, ts, fam }; if (bloque) mo.bloqueT = Math.max(mo.bloqueT || 0, 1.133 / vif(mo) - 0.25); return d; }; }

/* LA LANCE JETEE : la sienne, en vraie grandeur. Elle quitte son poing (celle qu'il tenait disparait au meme instant, une autre repousse dans sa main) ; les deux autres de l'eventail se detachent d'elle */
const VOLE_CH = {};
function lanceVolanteRos(mo) { const nom = mo.d.modele; let voleRos = VOLE_CH[nom]; if (!voleRos) { let sq = null; MODELES[nom].traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') sq = sq || o; }); if (!sq) return null; const g = sq.geometry, B = sq.skeleton.bones, ia = B.findIndex((b) => b.name === 'armeG'), ok = new Set(B.map((b, i) => (b.name === 'armeG' || /^ruban/.test(b.name) ? i : -1)).filter((i) => i >= 0)), P = g.attributes.position, U = g.attributes.uv, J = g.attributes.skinIndex, I = g.index, M = sq.skeleton.boneInverses[ia].clone().multiply(sq.bindMatrix), neuf = new Map(), X = [], V = [], F = [], v = new T.Vector3(), kU = U.normalized ? 65535 : 1;
    for (let i = 0; i < I.count; i += 3) { if (!ok.has(J.array[I.getX(i) * J.itemSize])) continue; for (let q = 0; q < 3; q++) { const s = I.getX(i + q); let n = neuf.get(s); if (n == null) { n = X.length / 3; neuf.set(s, n); v.fromBufferAttribute(P, s).applyMatrix4(M); X.push(v.x, v.y, v.z); V.push(U.getX(s) / kU, U.getY(s) / kU); } F.push(n); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(X, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); G.setIndex(F); G.computeVertexNormals(); const m = sq.material.clone(); m.skinning = false; m.emissive && m.emissive.set('#000000'); partager(G); partager(m); voleRos = VOLE_CH[nom] = [G, m]; }
  const o = new T.Mesh(voleRos[0], voleRos[1]); o.castShadow = true; o.raycast = () => {}; return o; }
function jeterRos(mo, L, Z) { const c0 = combat, PL = reglageBoss(mo, 'lancePrepa') || 1.0, C_ = cf(mo), k = C_ === ROS ? K_ROS * (mo.echelle || 1.5) * (mo.vueK || 1) : C_.h / C_.h0 * (mo.echelle || 1), part = Z.map((z) => PL - Math.max(0.3, Math.min(0.6, Math.hypot(z.x2 - mo.x, z.z2 - mo.z) / 18))), a = jouerRos(mo, 'tir_1', Math.max(0.1, part[0]), { max: 1.5, fondu: 0.09 }); if (!a) return;
  L.forEach((os, i) => { const lance = lanceVolanteRos(mo); if (!lance) return; os.children.slice().forEach((q) => os.remove(q)); os.add(lance); lance.scale.setScalar(k); os.visible = false; let t = 0, pose = 0;
    effets.push((dt) => { t += dt; if (combat !== c0 || !os.parent) return true; if (t < part[i]) { if (i > 0) { const p = pointLance(mo, 0); if (p) os.position.copy(p); } return false; } /* (elles partent toutes les trois de son poing) */
      const u = Math.min(1, (t - part[i]) / Math.max(0.05, PL - part[i])); lance.position.z = (0.15 - 4.05 * C_.lance * u) * k; if (u < 1) return false; /* (sa pointe se plante au bout de la bande, a la fin de l'alerte) */
      pose += dt; if (pose > 0.6) { const q = Math.max(0.001, 1 - (pose - 0.6) / 0.35); lance.scale.set(k * q, k * q, k); if (q < 0.95 && Math.random() < dt * 30) { const p = os.localToWorld(new T.Vector3(0, 0, -Math.random() * 7)); emettre(FX_FUM, 1, { x: p.x, y: p.y, z: p.z, r: 0.2, v: [0, 0.3, 0], vie: [0.3, 0.6], taille: [0.2, 0.5], c: ['#efe6cf', '#d8cfb8'], a: 0.5 }); } } return false; }); }); } /* (puis elle tombe en poussiere d'os) */
{ const i = CAPACITES.indexOf(capLance); if (i >= 0) { const f = CAPACITES[i]; CAPS_ROS.lance = CAPACITES[i] = function (mo, ctx) { if (!estRos(mo)) return f.apply(this, arguments); const L = [], Z = [], propre = Object.prototype.hasOwnProperty.call(scene, 'add'), ad = scene.add, zd = zoneDanger; let attend = true;
      scene.add = function (o) { if (attend && o && o.isGroup) { attend = false; L.push(o); } return ad.apply(scene, arguments); }; zoneDanger = function (o) { attend = false; const r = zd.apply(this, arguments); Z.push(o); attend = true; return r; }; lanceRos = true; /* (chaque lance est ajoutee a la scene juste avant sa bande rouge) */
      try { f.apply(this, arguments); } finally { if (propre) scene.add = ad; else delete scene.add; zoneDanger = zd; lanceRos = false; } if (Z.length && L.length === Z.length) jeterRos(mo, L, Z); }; } }

/* LA CARAPACE : il se tasse derriere sa lance plantee, l'avant-bras a pointes leve devant lui comme un bouclier, le temps que dure la bulle ; a la fin il s'ouvre d'un coup. La bulle garde la taille d'avant (l'ancien modele etait agrandi 3 / 2,14 fois par son conteneur) */
{ const i = CAPACITES.indexOf(capCarapace); if (i >= 0) { const f = CAPACITES[i]; CAPS_ROS.carapace = CAPACITES[i] = function (mo, ctx) { if (!estRos(mo)) return f.apply(this, arguments); const n = mo.carapaceN || 0, h = mo.haut; mo.haut = cf(mo).bulle; try { f.apply(this, arguments); } finally { mo.haut = h; } if ((mo.carapaceN || 0) !== n && mo.carapace > 0) carapaceRos(mo); }; } }
function carapaceRos(mo) { const an = animRos(mo), a = an && jouerAnim(an, 'carapace_1', 0.14); if (!a) return; mo.elanR = null; const c0 = combat, D = a.getClip().duration, S = mo.carapace, g = mo.geste = { t: 0, d: S + D - 3.5 - 0.14, ts: 1, fam: 'carapace' }; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== 'carapace_1') return true; a.timeScale = t < 0.45 || a.time > 3.3 ? 1 : 2.85 / Math.max(0.2, S - 0.65); if (t > S) g.sortR = true; return t > g.d; }); }

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estRos(mo)) return mj(mo, v, dt); const an = animRos(mo); if (v > 0.05) { mo.vR = v; mo.vRT = 0.14; } else if ((mo.vRT = (mo.vRT || 0) - dt) > 0 && !(mo.bloqueT > 0)) v = mo.vR; /* (quand tu recules au bord de sa portee, il s'arrete et repart d'une image a l'autre : sa course ne recommence pas a chaque fois) */ if (mo.geste && mo.geste.sortR && !(mo.bloqueT > 0) && (mo.vReel || 0) > 0.6) mo.geste = null; if (an) elanRos(mo, an, dt); const r = mj(mo, v, dt); if (!an) return r;
    const P = PAS_ROS[an.cour], a = P && an.A[an.cour]; if (P && a && combat && mo.etat === 'actif') { const u = (a.time / a.getClip().duration) % 1, u0 = mo.pasR; mo.pasR = u; if (u0 != null && Math.abs(u - u0) > 1e-5) for (const [q, c] of P) if (u >= u0 ? u0 < q && q <= u : q > u0 || q <= u) { const o = mo.m.getObjectByName('pied' + c); if (o) { const p = o.getWorldPosition(new T.Vector3()); poussiere(p.x, solA(p.x, p.z), p.z, 2, 0.6, '#d8c6a0'); secousse(0.02, 0.09); } } } else mo.pasR = null; /* (chacun de ses pas pese) */
    return r; }; }
window.COLO_CHAFER = { ROS, CHB, charger: chargerRos, est: estRos, jouer: jouerRos, pointLance, caps: CAPS_ROS };
}
