'use strict';
/* LE MONT QUI MARCHE, LE CRAQUELEUR LEGENDAIRE COLOSSAL (29/12/2026, « le mont qui marche [...] Tous en 1 », Mathieu). Une montagne vivante sur ses poings : modele et gestes faits a la main
   (blender/colosses/craq-mont.py, craqueleur-anime*.py), chaque pierre un bloc rigide, la lave dans les jointures.
   SEULEMENT SUR L'ILE DES BOSS : la vague 40 garde son Craqueleur. Eteint tant que COLOSSES_LA.craqueleur (27zr) est a false ; ?colosses=1 l'allume pour un essai. Sur le seul compte de Mathieu (P12_LA).
   Rien ne change au combat : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. L'elan d'un coup se joue PENDANT la fin de sa recharge ; le poing touche a l'instant ou les
   degats tombent. Ici on ne fait que montrer. */
if (P12_LA && window.ELANCES12 && MONSTRES.craqLegendaire && (COLOSSES_LA.craqueleur || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search))) {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_CQM = '20261229a', NOM_CQM = 'colosse-craqueleur';
/* h : 10 de haut sur l'ile (une fois et demie sa taille de fiche) ; h0 : la hauteur du modele. Marche et course : la vitesse du sol sous ses poings. impacts : craqueleur-anime.py */
const CQM = { n: NOM_CQM, modele: NOM_CQM, type: 'craqLegendaire', h: 6.571, h0: 5.632, marche: 1.22, course: 3.0, vif: 1.05, petit: true, cqm: true, teinte: '#ffd9a8',
  lames: [['mainG', [1.80, 0.30, 0.55], [2.70, 0.30, 0.55]], ['mainD', [-1.80, 0.30, 0.55], [-2.70, 0.30, 0.55]]],
  impacts: { coup_1: 0.86, coup_2: 0.80, coup_3: 0.98, coup_4: 0.70, coup_5: 0.86, coup_6: 0.80, seisme_1: 1.5, jet_1: 0.42, faille_1: 1.0, appel_1: 0.72, rugir_1: 0.48 },
  par: { coup_1: [1], coup_2: [0], coup_4: [1], coup_5: [0], coup_6: [1], faille_1: [1], jet_1: [1] },
  sillage: { coup_1: [0.74, 0.88], coup_5: [0.74, 0.88], coup_2: [0.66, 0.90], coup_6: [0.66, 0.90], coup_3: [0.86, 1.0], coup_4: [0.60, 0.72], seisme_1: [1.36, 1.52], faille_1: [0.86, 1.02], jet_1: [-1, 0] } };
const POING_CQM = { coup_1: 'D', coup_2: 'G', coup_3: 'GD', coup_4: 'D', coup_5: 'G', coup_6: 'D', seisme_1: 'GD', faille_1: 'D', appel_1: 'GD' }, AU_SOL_CQM = new Set(['coup_1', 'coup_3', 'coup_5', 'seisme_1', 'faille_1', 'appel_1']);
/* ses appuis dans ses deux allures : l'instant ou chaque poing se pose (part du cycle) */
const PAS_CQM = { marche_1: [[0, 'G'], [0.5, 'D']], course_1: [[0, 'G'], [0.09, 'D']] };
{ const k = CQM.h / CQM.h0; EL_MODELE[NOM_CQM] = CQM; SQUELETTES_A_CHARGER.push([NOM_CQM, 'assets/modeles/jeu/colosse-craqueleur.glb?f=' + VERSION_CQM, CQM.h]); VITESSE_FAMILLE[NOM_CQM] = 1.0; ALLURES[NOM_CQM] = { marche: CQM.marche * k, course: CQM.course * k }; ALLURE_MAX_PAR[NOM_CQM] = 2.2; }
const estCqm = (mo) => !!(mo && mo.d && mo.d.modele === NOM_CQM), animCqm = (mo) => mo.m && mo.m.userData.anim;
const chargerCqm = async () => { const L = [NOM_CQM, 'craqueboule-v2'].filter((n) => !MODELES[n]); if (!L.length) return; await chargerSquelettes(L); prechaufferSquelettes(L); };

/* ---------------- SUR L'ILE SEULEMENT ----------------
   Il est charge avant l'essai, puis pose a la place de l'ancien le temps de son apparition : la fiche du monstre, elle, ne bouge pas */
{ const ap = apparaitre; apparaitre = function (type) { const d = MONSTRES.craqLegendaire; if (type !== 'craqLegendaire' || !combat || combat.genre !== 'ile' || !MODELES[NOM_CQM]) return ap.apply(this, arguments);
    const v = d.modele, n = combat.monstres.length; d.modele = NOM_CQM; try { return ap.apply(this, arguments); } finally { d.modele = v; const mo = combat && combat.monstres[n]; if (mo && mo.type === type) { if (mo.d === d) mo.d = Object.assign({}, d); mo.d.modele = NOM_CQM; mo.allonge = 1; mo.rugiArrivee = mo.rugiRage = true; } } }; /* (allonge : celle de l'ancien, mesuree en jeu ; il s'arrete et frappe a la meme distance) */
  const ilDuJour = () => { try { return bossDuJour(semaineIleBoss()) === 'craqLegendaire'; } catch (e) { return false; } };
  const li = lancerIleBoss; lancerIleBoss = function () { if (combat || lieu !== 'ile' || !ilDuJour()) return li.apply(this, arguments);
    if (!MODELES[NOM_CQM] || !MODELES['craqueboule-v2']) { if (lancerIleBoss.chargeCqm) return; if (!lancerIleBoss.rateCqm) { lancerIleBoss.chargeCqm = true; toast('Le Craqueleur colossal arrive…', 'or'); chargerCqm().catch(() => {}).finally(() => { lancerIleBoss.chargeCqm = false; lancerIleBoss.rateCqm = !MODELES[NOM_CQM]; lancerIleBoss(); }); return; } return li.apply(this, arguments); } /* (fichier absent : l'ancien modele, comme avant) */
    const cle = 'craqLegendaire-v2', faux = !MODELES[cle]; if (faux) MODELES[cle] = MODELES[NOM_CQM]; try { return li.apply(this, arguments); } finally { if (faux) delete MODELES[cle]; } }; } /* (27f chargerait l'ancien modele, 2,5 Mo pour rien : il le croit la, le temps de l'appel) */

/* ---------------- SES EFFETS : la terre et le gravier sous ses poings ---------------- */
const poingCqm = (mo, c) => { const o = mo.m && mo.m.getObjectByName('main' + c), L = (mo.m.userData.lames || [])[c === 'G' ? 0 : 1]; if (!o || !L) return null; o.updateWorldMatrix(true, false); return L[1].clone().add(L[2]).multiplyScalar(0.5).applyMatrix4(o.matrixWorld); };
function chocCqm(mo, nom) { const sol = AU_SOL_CQM.has(nom), gros = nom === 'seisme_1' || nom === 'faille_1'; for (const c of POING_CQM[nom] || '') { const p = poingCqm(mo, c); if (!p) continue; const y = solA(p.x, p.z);
    if (sol) { poussiere(p.x, y, p.z, gros ? 12 : 7, gros ? 1.5 : 1.0, '#cbb8a4'); mottes(p.x, y, p.z, gros ? 7 : 4, 1.1); }
    emettre(FX_VIF, sol ? 6 : 9, { x: p.x, y: sol ? y + 0.2 : p.y, z: p.z, r: 0.5, v: sol ? [0, 1, 0] : [Math.sin(mo.ry) * 2, 1.2, Math.cos(mo.ry) * 2], dv: 3.6, haut: true, vie: [0.3, 0.6], taille: [0.2, 0.06], c: ['#8f8196', '#6a5d70', '#4d4354'], grav: 10 }); }
  secousse(gros ? 0.16 : nom === 'coup_3' ? 0.12 : 0.08, gros ? 0.32 : 0.18); }
/* a l'instant du choc, s'il fait encore ce geste */
function auChocCqm(mo, nom, dans) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && animCqm(mo) && animCqm(mo).cour === nom) chocCqm(mo, nom); return true; }); }

/* ---------------- SES COUPS ----------------
   Six coups, jamais deux fois le meme : l'ecrasement (droite ou gauche), le revers, le marteau a deux poings, le direct */
const COUPS_CQM = ['coup_1', 'coup_2', 'coup_3', 'coup_4', 'coup_5', 'coup_6'], choixCqm = (mo, parmi) => { const L = (parmi || COUPS_CQM).filter((n) => n !== mo.dernCq); return L[Math.floor(Math.random() * L.length)]; };
const vifCqm = (mo) => CQM.vif * (mo.enrage ? 1.25 : 1) * vitAnim(mo);
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!estCqm(mo)) return at(mo, fam, frapper); const an = animCqm(mo);
    if (!an || mo.elanCq || (mo.geste && !mo.geste.lacheCq)) { mo.elanCq = null; frapper(); return; } /* (son elan est deja joue : le poing arrive maintenant) */
    const nom = mo.dernCq = choixCqm(mo), a = jouerAnim(an, nom, 0.06), k = vifCqm(mo), D = a.getClip().duration; a.time = Math.max(0, CQM.impacts[nom] - 0.14 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(0.3, (D - a.time) / k - 0.14), coup: true, ti: 0.14, fam: 'coup' }; sillageEl(mo, nom); auChocCqm(mo, nom, 0.14); frapper(); }; } /* (au contact, recharge deja prete : le coup part tout de suite, comme avant) */
function elanCqm(mo, an, dt) {
  const vite = mo.cdCq != null && mo.cdCq > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdCq - mo.cd) / dt)) : 1; mo.cdCq = mo.cd;
  const G = mo.geste; if (G && ((G.coup && G.t > G.ti + 0.2) || G.fam === 'touche')) G.lacheCq = true; /* (la fin d'un coup ou un sursaut laisse la place au coup suivant) */
  if (mo.elanCq) { mo.elanCq.t -= dt; if (!mo.arrete || mo.bloqueT > 0.36 || mo.elanCq.t < -0.3) { if (G && G === mo.elanCq.g) mo.geste = null; mo.elanCq = null; } return; }
  const bl = mo.bloqueT > 0 ? mo.bloqueT : 0; if ((G && !G.lacheCq) || mo.etat !== 'actif' || !mo.arrete || !(mo.cd > 0 || bl) || !combat || combat.fin) return;
  if (bl && (bl > 0.34 || !(G && G.lacheCq) || mo.cd > bl || Math.hypot(paysanMesh.position.x - mo.x, paysanMesh.position.z - mo.z) > mo.d.portee * (mo.allonge || 1))) return; /* (la fin d'un sort, recharge prete : le combat frappe des qu'il est libre, il enchaine d'un revers de bras) */
  const reste = bl || mo.cd / vite, k = vifCqm(mo), nom = mo.nomCq && !bl ? mo.nomCq : (mo.nomCq = choixCqm(mo, bl ? ['coup_2', 'coup_6'] : null)), ti = CQM.impacts[nom] / k; if (reste > ti || reste < 0.05) return;
  mo.nomCq = null; mo.dernCq = nom; const a = jouerAnim(an, nom, 0.14); if (!a) return; a.time = Math.max(0, (ti - reste) * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(reste + 0.2, (a.getClip().duration - a.time) / k - 0.14), coup: true, ti: reste, fam: 'coup' }; mo.elanCq = { t: reste, g: mo.geste }; sillageEl(mo, nom); auChocCqm(mo, nom, reste); }

/* ---------------- SES SORTS ----------------
   Le combat ne sait pas les distinguer (« sort » pour le seisme et le rocher, rien pour la faille) : on note lequel il lance, le temps de l'appel */
let sortCqm = null;
/* l'elan est etire pour que le choc tombe a `dans`, la frappe garde sa vraie vitesse, la fin tient dans le temps ou il est deja immobile (`apres`) */
function jouerCqm(mo, nom, dans, apres) { const an = animCqm(mo), a = an && jouerAnim(an, nom, 0.14); if (!a) return; mo.elanCq = null; const D = a.getClip().duration, t1 = CQM.impacts[nom], v = Math.min(0.24, t1 * 0.4, dans * 0.4), lent = (t1 - v) / Math.max(0.05, dans - v), va = Math.max(0.9, Math.min(1.7, (D - t1) / Math.max(0.3, apres + 0.12))), c0 = combat; a.time = 0; a.timeScale = lent;
  const g = mo.geste = { t: 0, d: dans + apres, ts: lent, fam: nom.slice(0, -2) }; sillageEl(mo, nom); auChocCqm(mo, nom, dans); let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; a.timeScale = t < dans - v ? lent : t < dans ? 1 : va; if (t > dans + 0.02) g.lacheCq = true; return t > dans + 0.1; }); }
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!estCqm(mo)) return gs(mo, fam, dans); mo.geste = null; mo.elanCq = null; const s = sortCqm; /* (un sort passe devant un coup encore a son elan) */
    if (s === 'seisme') jouerCqm(mo, 'seisme_1', dans || 1.6, 0.36); else if (s === 'appel') jouerCqm(mo, 'appel_1', 0.72, 0.56); else if (s !== 'jet' && s !== 'faille') { if (fam === 'rugir') gs(mo, fam, dans); else jouerCqm(mo, 'appel_1', dans || 0.6, 0.5); } }; }
const pendantCqm = (nom, f) => function (mo, ctx) { if (!estCqm(mo)) return f.apply(this, arguments); sortCqm = nom; try { return f.apply(this, arguments); } finally { sortCqm = null; } };
const CAPS_CQM = {}, iJet = CAPACITES.indexOf(capJet), iFaille = CAPACITES.indexOf(capFaille) >= 0 ? CAPACITES.indexOf(capFaille) : CAPACITES[iJet + 2] === capCarapace ? iJet + 1 : -1; /* (27zp a pu envelopper la faille : elle suit toujours le rocher) */
{ const mettre = (i, nom, neuf) => { if (i >= 0) CAPS_CQM[nom] = CAPACITES[i] = neuf(pendantCqm(nom, CAPACITES[i])); };
  mettre(Math.max(CAPACITES.indexOf(capSeisme), CAPACITES.indexOf(((window.COLOSSES.sorts || {}).CAPS || {}).capSeisme)), 'seisme', (f) => f); /* (27zt a pu envelopper le seisme avant lui : son geste ne partait plus) */ mettre(CAPACITES.indexOf(capTroupe), 'appel', (f) => f);
  mettre(iJet, 'jet', (f) => function (mo, ctx) { const av = mo.jetT, n = effets.length; f(mo, ctx); if (estCqm(mo) && mo.jetT === 0 && av !== 0) rocherCqm(mo, n); });
  mettre(iFaille, 'faille', (f) => function (mo, ctx) { const av = mo.failleT; f(mo, ctx); if (estCqm(mo) && mo.failleT === 0 && av !== 0) jouerCqm(mo, 'faille_1', 1.0, 0.5); }); }
/* la faille : le corps n'est plus etire ni penche, c'est son poing qui frappe ; la terre tremble la ou il va tomber */
{ const ps = prepaSeisme; prepaSeisme = function (mo, x0, z0, R, duree) { if (!estCqm(mo)) return ps.apply(this, arguments); const muet = new Proxy(mo, { set: (o, c, v) => { if (c !== 'penche' && c !== 'hop' && c !== 'dresse') o[c] = v; return true; } }), r = sortCqm === 'faille' ? 2.1 : 0; return ps.call(this, muet, x0 + Math.sin(mo.ry) * r, z0 + Math.cos(mo.ry) * r, r ? 1.3 : R, duree); }; }
/* le rocher : de sa pierre a lui, arrache du sol par sa main droite, il y reste jusqu'au lacher */
const PRISE_CQM = new T.Vector3(-2.24, -0.42, 0.62); let priseCqm = null;
function pierreCqm(k) { const g = new T.Group(), bloc = (r, c, x, y, z, i) => { const G = new T.DodecahedronGeometry(r * k, 0), P = G.attributes.position; for (let j = 0; j < P.count; j++) { const a = P.getX(j), b = P.getY(j), d = P.getZ(j), q = 1 + 0.13 * Math.sin(a * 2.7 / k + i * 4 + b * 3.9 / k + d * 1.9 / k); P.setXYZ(j, a * q, b * q * 0.88, d * q); } G.computeVertexNormals(); const m = new T.Mesh(G, mat(c)); m.position.set(x * k, y * k, z * k); m.castShadow = true; g.add(m); };
  bloc(0.75, '#6a5d70', 0, 0, 0, 1); bloc(0.42, '#4d4354', 0.46, 0.26, 0.2, 2); bloc(0.36, '#5a4f61', -0.42, -0.24, 0.32, 3); bloc(0.26, '#8a6a48', -0.1, -0.56, -0.2, 4); return g; } /* (une motte de terre encore collee dessous) */
{ const aj = armeJet; armeJet = function (type, k) { if (sortCqm !== 'jet') return aj(type, k); armeJet.rocherCqm = pierreCqm((k || 1) * 0.78); return armeJet.rocherCqm; }; } /* (0,78 : la meme taille que le rocher d'avant, il est calcule sur la hauteur du lanceur) */
function rocherCqm(mo, rang) { const arme = armeJet.rocherCqm, an = animCqm(mo), J = mo.d.jet, main = mo.m.getObjectByName('mainD'); armeJet.rocherCqm = null; if (!arme || !an || !main) return; const pp = paysanMesh.position, c0 = combat, tl = J.prepa - Math.max(0.45, Math.min(0.75, Math.hypot(pp.x - mo.x, pp.z - mo.z) / 16));
  if (!priseCqm) { const M = MODELES[NOM_CQM], o = M.getObjectByName('mainD'); M.updateMatrixWorld(true); priseCqm = o.worldToLocal(M.localToWorld(PRISE_CQM.clone().add(new T.Vector3(0, 0, -0.35)).multiplyScalar(CQM.h / CQM.h0))); }
  const t1 = CQM.impacts.jet_1, ts = Math.max(1, Math.min(1.6, t1 / Math.max(0.05, tl))), a = jouerAnim(an, 'jet_1', 0.08); if (!a) return; mo.elanCq = null; a.time = Math.max(0, t1 - tl * ts); a.timeScale = ts; const g = mo.geste = { t: 0, d: J.prepa + 0.34, ts, fam: 'jet' }; /* (de tres loin, il doit lacher vite : le geste commence le rocher deja leve) */
  if (a.time < 0.12) { const p = poingCqm(mo, 'D'); if (p) { const y = solA(p.x, p.z); poussiere(p.x, y, p.z, 8, 1.2, '#cbb8a4'); mottes(p.x, y, p.z, 8, 1.2); } }
  let t = 0; const Q = new T.Quaternion(), tenir = () => { main.updateWorldMatrix(true, false); arme.position.copy(priseCqm).applyMatrix4(main.matrixWorld); main.getWorldQuaternion(Q); arme.quaternion.copy(Q); }; tenir();
  effets.splice(Math.min(rang, effets.length), 0, (dt) => { t += dt; if (combat !== c0 || mo.geste !== g || !arme.parent) return true; mo.penche = 0; if (t < tl) { tenir(); return false; } a.timeScale = 1.05; if (t > J.prepa) g.lacheCq = true; if (!arme.lacheCq) { arme.lacheCq = true; secousse(0.05, 0.12); } return false; }); } /* (les effets se jouent du dernier au premier : range AVANT celui du rocher, il passe apres lui, et c'est sa main qui decide d'ou il part ; penche : son geste suffit, le corps entier ne bascule pas) */

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estCqm(mo)) return mj(mo, v, dt); const an = animCqm(mo); if (an) elanCqm(mo, an, dt); const r = mj(mo, v, dt); if (!an) return r;
    const P = PAS_CQM[an.cour], a = P && an.A[an.cour]; if (P && a && combat && mo.etat === 'actif') { const u = (a.time / a.getClip().duration) % 1, u0 = mo.pasCq; mo.pasCq = u; if (u0 != null && Math.abs(u - u0) > 1e-5) for (const [q, c] of P) if (u >= u0 ? u0 < q && q <= u : q > u0 || q <= u) { const p = poingCqm(mo, c); if (p) { poussiere(p.x, solA(p.x, p.z), p.z, 3, 0.7, '#cbb8a4'); secousse(0.025, 0.1); } } } else mo.pasCq = null; /* (chaque appui de ses poings pese) */
    return r; }; }
window.COLO_CRAQ = { CQM, charger: chargerCqm, est: estCqm, caps: CAPS_CQM, poing: poingCqm, jouer: jouerCqm };
}
