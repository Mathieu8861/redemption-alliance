'use strict';
/* LA WYVERNE DE BRAISE, CROCABULIA COLOSSALE (29/12/2026, Mathieu a choisi la version 2). Deux pattes, deux ailes qui lui servent de bras : elle marche sur ses poignets, le cou en S, une masse d'os au bout de la queue.
   Modele et gestes faits a la main : blender/colosses/croca-wyverne.py, croca-wyverne-anime-*.py (python blender/colosses/croca-wyverne-anime-gestes.py ecrire).
   SEULEMENT SUR L'ILE DES BOSS : la vague 50 garde sa Crocabulia. Eteint tant que COLOSSES_LA.crocabulia (27zr) est a false ; ?colosses=1 l'allume pour un essai. Sur le seul compte de Mathieu (P12_LA).
   Rien ne change au combat : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. Ses effets (la boule, le souffle, le sol en feu, la trainee de l'aile) sont ceux d'aujourd'hui
   (29zzzzzb-crocabulia-v3.js) : ils partent de sa gueule a elle. Ce qui change, c'est elle : au sol quand elle se bat, en vol pour rejoindre le perso quand il est loin. */
if (P12_LA && window.ELANCES12 && MONSTRES.crocabulia && typeof COLOSSES_LA !== 'undefined' && (COLOSSES_LA.crocabulia || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search))) {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_WYV = '20261229b', NOM_WYV = 'colosse-crocabulia', HAUT_WYV = 7.2, MC = MONSTRES.crocabulia;
/* h : 7,2 de haut sur l'ile, qui montre ses boss une fois et demie plus grands ; h0 : la hauteur du modele. depart : entre ses machoires, d'ou sortent la boule et la flamme. impacts : l'instant ou chaque geste touche. lames : les griffes gauches, droites, le bout de l'aile droite, la masse */
const WYV = { n: NOM_WYV, modele: NOM_WYV, type: 'crocabulia', h: HAUT_WYV / 1.5, h0: 7.575, vif: 1, petit: true, teinte: '#ffd9a8', depart: ['tete', [-0.773, 3.64, 3.475]],
  lames: [['mainG', [2.85, 0.95, 0.1], [3.13, 0.1, 1.5]], ['mainD', [-2.9, 0.95, 0.6], [-3.19, 0.1, 2.0]], ['doigt1bD', [-3.5, 4.9, -2.6], [-3.84, 7.2, -3.85]], ['queue7', [-4.2, 1.75, -5.75], [-6.3, 3.0, -5.52]]],
  impacts: { mord_1: 0.46, coup_1: 0.46, coup_2: 0.48, pietine_1: 0.52, queue_1: 0.62, tir_1: 0.345, tir_2: 0.345, sort_1: 1.0, aile_1: 1.5, aile_2: 1.5, rugir_1: 0.46, touche_1: 0.1, pose_1: 0.38 },
  par: { coup_1: [0], pietine_1: [0, 1], coup_2: [2], queue_1: [3] }, sillage: { coup_1: [0.36, 0.48], pietine_1: [0.42, 0.54], coup_2: [0.36, 0.60], queue_1: [0.36, 0.78] } };
const K_WYV = WYV.h / WYV.h0 * 1.5, MARCHE_WYV = 2.688 * K_WYV, COURSE_WYV = 5.556 * K_WYV; /* (la vitesse du sol sous ses appuis, a sa taille sur l'ile : ils ne patinent pas) */
EL_MODELE[NOM_WYV] = WYV; SQUELETTES_A_CHARGER.push([NOM_WYV, 'assets/modeles/jeu/colosse-crocabulia.glb?f=' + VERSION_WYV, WYV.h]); VITESSE_FAMILLE[NOM_WYV] = 1 / VIF; ALLURES[NOM_WYV] = { marche: MARCHE_WYV / 1.5, course: COURSE_WYV / 1.5 }; ALLURE_MAX_PAR[NOM_WYV] = 2.2;
const estWyv = (mo) => !!(mo && mo.d && mo.d.modele === NOM_WYV), animWyv = (mo) => mo.m && mo.m.userData.anim, chargerWyv = async () => { if (MODELES[NOM_WYV]) return; await chargerSquelettes([NOM_WYV]); if (MODELES[NOM_WYV]) prechaufferSquelettes([NOM_WYV]); };
/* l'ancienne volait a 1,16 du sol et sa boule partait du milieu de son corps : ces deux hauteurs donnent la duree du vol de la boule, donc l'instant des degats. Elles ne bougent pas */
const VOL_AVANT = 1.164, HAUT_AVANT = 8.775, solWyv = (mo) => hauteurSol(mo.x, mo.z, caseIci(mo.x, mo.z)), wDe = (mo) => mo.wyv || (mo.wyv = { air: null, t: 0, sol: 9, court: 0, dern: '', nom: null, prevu: null, pas: null, ry: mo.ry || 0, vr: 0, v: 0, repT: 4, rep: 'repos_1' });

/* ---------------- SUR L'ILE SEULEMENT ---------------- */
{ const ap = apparaitre; apparaitre = function (type) { if (type !== 'crocabulia' || !combat || combat.genre !== 'ile' || !MODELES[NOM_WYV]) return ap.apply(this, arguments);
    const v = MC.modele, n = combat.monstres.length; MC.modele = NOM_WYV; try { return ap.apply(this, arguments); } finally { MC.modele = v; const mo = combat && combat.monstres[n]; if (mo && mo.type === type) { if (mo.d === MC) mo.d = Object.assign({}, MC); mo.d.modele = NOM_WYV; mo.allonge = 1; mo.haut = HAUT_WYV * (mo.vueK || 1); mo.rugiArrivee = mo.rugiRage = false; wDe(mo).air = 'vol'; } } }; /* (allonge : celle de l'ancienne, mesuree en jeu : elle s'arrete et frappe a la meme distance) */
  const elleDuJour = () => { try { return bossDuJour(semaineIleBoss()) === 'crocabulia'; } catch (e) { return false; } };
  const li = lancerIleBoss; lancerIleBoss = function () { if (combat || lieu !== 'ile' || !elleDuJour()) return li.apply(this, arguments);
    if (!MODELES[NOM_WYV] && !lancerIleBoss.rateWyv) { if (lancerIleBoss.chargeWyv) return; lancerIleBoss.chargeWyv = true; toast('Crocabulia arrive…', 'or'); chargerWyv().catch(() => {}).finally(() => { lancerIleBoss.chargeWyv = false; lancerIleBoss.rateWyv = !MODELES[NOM_WYV]; lancerIleBoss(); }); return; }
    const v = MC.modele; if (MODELES[NOM_WYV]) MC.modele = NOM_WYV; try { return li.apply(this, arguments); } finally { if (MC.modele === NOM_WYV) MC.modele = v; } }; } /* (fichier absent : l'ancien modele, comme avant ; present : l'ancien n'est pas demande pour rien) */

/* ---------------- SES GESTES ----------------
   Un geste est cale sur l'instant ou le coup tombe (dans) ; ensuite il finit a sa vraie vitesse */
function jouerWyv(mo, nom, dans, fondu, t0) { const an = animWyv(mo), W = wDe(mo), Q = an && mo.geste && mo.geste.wyv === 'queue_1' && an.A.queue_1; if (Q && an.cour === 'queue_1' && Q.time > 0.2 && Q.time < 0.84) { Q.timeScale = 2; W.suite = { nom, dans, t: 0 }; return Q; } /* (un sort au milieu du tour complet : elle finit son tour deux fois plus vite, puis le sort, toujours a l'heure ; sans quoi elle repartirait a l'envers d'un coup) */
  if (W.air) { fondu = Math.max(fondu || 0, 0.26); if (W.air !== 'pose' || W.t < 0.38) W.retombe = 0.24; W.air = null; W.sol = 0; } /* (prise en vol, elle se laisse tomber sur ses poignets) */
  const a = an && jouerAnim(an, nom, fondu == null ? 0.12 : fondu); if (!a) return null; const D = a.getClip().duration, imp = WYV.impacts[nom], T0 = t0 || 0, ts = Math.max(0.4, Math.min(2.6, (imp - T0) / Math.max(0.02, dans))), c0 = combat; a.time = T0; a.timeScale = ts;
  const g = mo.geste = { t: 0, d: dans + D - imp - 0.2, ts, wyv: nom, dans }; if (WYV.sillage[nom]) sillageEl(mo, nom); let t = 0; if (nom !== 'touche_1' && nom !== 'tir_1' && nom !== 'tir_2') effets.push((dt) => { t += dt; if (t < dans) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && mo.geste === g) chocWyv(mo, nom); return true; }); return a; }
const lacheWyv = (mo) => !mo.geste || !wDe(mo).suite && mo.geste.t > mo.geste.dans + (mo.geste.wyv === 'sort_1' ? 0.72 : 0.22); /* (apres l'impact, la fin d'un geste laisse la place au suivant ; le souffle, lui, tient le temps du jet) */
/* ce que ses coups soulevent : la poussiere sous ses poings, le sable balaye par la masse */
const boutWyv = (mo, i) => { const L = (mo.m.userData.lames || [])[i], o = L && mo.m.getObjectByName(L[0]); if (!o) return null; o.updateWorldMatrix(true, false); return L[2].clone().applyMatrix4(o.matrixWorld); };
function chocWyv(mo, nom) { const sol = (i, n, r) => { const p = boutWyv(mo, i); if (!p) return; const y = solA(p.x, p.z); poussiere(p.x, y, p.z, n, r, '#d8c6a0'); mottes(p.x, y, p.z, Math.round(n * 0.6), 1.0); };
  if (nom === 'coup_1') { sol(0, 8, 1.0); secousse(0.09, 0.2); } else if (nom === 'pietine_1') { sol(0, 8, 1.1); sol(1, 8, 1.1); secousse(0.14, 0.28); } else if (nom === 'queue_1') { const p = boutWyv(mo, 3); if (p) poussiere(p.x, solA(p.x, p.z), p.z, 6, 0.9, '#d8c6a0'); secousse(0.08, 0.18); }
  else if (nom === 'coup_2') { const p = boutWyv(mo, 1); if (p) rafaleVent(p.x, solA(p.x, p.z), p.z, 1.0); } else if (nom === 'mord_1') secousse(0.05, 0.12); else if (nom === 'rugir_1') secousse(0.1, 0.5); }
/* elle se pose, ou elle s'arrache du sol */
function poseWyv(mo, fort) { const y = solWyv(mo); for (const i of [0, 1]) { const p = boutWyv(mo, i); if (p) { poussiere(p.x, y, p.z, fort ? 7 : 4, fort ? 1.2 : 0.8, '#d8c6a0'); if (fort) mottes(p.x, y, p.z, 4, 1.0); } } poussiere(mo.x, y, mo.z, fort ? 10 : 6, fort ? 2.0 : 1.4, '#d8c6a0'); secousse(fort ? 0.12 : 0.05, fort ? 0.26 : 0.14); }

/* ---------------- SA BOULE DE FEU ET SES COUPS ----------------
   Le combat ne connait qu'une attaque de base, la boule : elle part toutes les 2,2 s et touche apres son vol (0,3 a 0,9 s). De loin elle la crache ; de pres, elle frappe au lieu de tirer, et son coup arrive a l'instant exact ou la
   boule aurait touche. Cinq coups : la morsure, le poing de l'aile, l'aile qui fauche, les deux poings, la masse au bout d'un tour complet ; jamais deux fois le meme de suite */
const PRES_WYV = ['mord_1', 'coup_1', 'coup_2', 'pietine_1', 'queue_1'], LONGS_WYV = ['mord_1', 'coup_2', 'queue_1'];
const distWyv = (mo) => { const p = paysanMesh.position; return Math.hypot(p.x - mo.x, p.z - mo.z); };
function choixWyv(mo) { const W = wDe(mo), d = distWyv(mo), un = (L, der) => { const R = L.filter((n) => n !== W[der]); return (W[der] = R[Math.floor(Math.random() * R.length)]); }; W.n = (W.n || 0) + 1;
  if (mo.chasse === false) return un(['tir_1', 'tir_2'], 'dernT'); /* (elle vise un batiment, ou tu es a terre : la boule) */ const k = mo.vueK || 1; if (d < 4.7 * k) return un(PRES_WYV, 'dern'); return W.n % 3 === 0 && d < 6.4 * k ? /* (ses griffes ne vont pas plus loin que sa taille : au-dela, la boule de feu) */ un(LONGS_WYV, 'dern') : un(['tir_1', 'tir_2'], 'dernT'); }
const estTirWyv = (n) => n === 'tir_1' || n === 'tir_2', departAvant = (mo) => new T.Vector3(mo.x, solWyv(mo) + VOL_AVANT + HAUT_AVANT * 0.6, mo.z);
const volWyv = (mo) => { const v = paysanMesh.position; return Math.min(0.9, Math.max(0.3, departAvant(mo).distanceTo(new T.Vector3(v.x, v.y + 0.9, v.z)) / TIRS.feu.v)); };
/* (sa cadence est connue d'avance : elle arme avant ; un saut de cadence, un tir ou un gel, n'est pas un rythme) */
function bientotWyv(mo, dt) { const e = mo.cdAvW != null ? mo.cdAvW - mo.cd : dt, r = dt > 0 && e > -0.001 && e < dt * 6 ? e / dt : 1; mo.cdAvW = mo.cd; return r > 0.05 ? Math.max(0, mo.cd) / r : Infinity; }
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!estWyv(mo)) return at.apply(this, arguments); const W = wDe(mo), nom = W.nom || choixWyv(mo); W.nom = null; W.coup = estTirWyv(nom) ? null : nom;
    if (W.arme && mo.geste && mo.geste.wyv === nom) { W.arme = false; frapper(); return; } W.arme = false;
    if (estTirWyv(nom)) { if (lacheWyv(mo)) { jouerWyv(mo, nom, 0.07, 0.07, WYV.impacts[nom] - 0.09); animWyv(mo).mixer.update(0.0001); mo.m.updateMatrixWorld(true); } } /* (prise de court : la boule part tout de suite, le geste juste avant elle) */
    else if (lacheWyv(mo)) { const vol = volWyv(mo), e = WYV.impacts[nom] / 1.05; W.prevu = { nom, t: vol - e, vol, T: 0 }; } frapper(); }; } /* (le coup part maintenant, il touchera dans vol secondes : l'elan est lance pour que le poing arrive la) */
{ const tm = tirMonstre; tirMonstre = function (mo, bat, caw) { if (!estWyv(mo)) return tm.apply(this, arguments); const F = TIRS.feu, v0 = F.v, W = wDe(mo), b = bat || caw, q = mainSquelette(mo), c = b ? new T.Vector3(b.x, (bat ? b.y : solA(b.x, b.z)) + 1.0, b.z) : paysanMesh.position.clone().add(new T.Vector3(0, 0.9, 0)), pf = pouf;
    mo.mordT = !b && !!W.coup; W.coup = null; if (mo.mordT) pouf = () => {}; if (q) F.v = v0 * Math.max(0.05, q.distanceTo(c) / Math.max(0.1, departAvant(mo).distanceTo(c))); try { return tm.apply(this, arguments); } finally { F.v = v0; pouf = pf; } }; } /* (meme duree de vol qu'avant, d'ou qu'elle parte ; mordT : le coup de pres, sans boule) */
/* ses effets d'aujourd'hui ne servent que l'ancien modele (userData.cr3) : on le lui prete le temps de l'appel */
const emprunt = (mo, f) => { const u = mo.m.userData, v = u.cr3; u.cr3 = true; try { return f(); } finally { u.cr3 = v; } };
{ const pm = projectileMonstre; projectileMonstre = function (type, mo) { return estWyv(mo) ? emprunt(mo, () => pm.apply(this, arguments)) : pm.apply(this, arguments); };
  const tt = traineeTir; traineeTir = function (type, p, mo) { return estWyv(mo) ? emprunt(mo, () => tt.apply(this, arguments)) : tt.apply(this, arguments); };
  const it = impactTir; impactTir = function (type, p, mo) { return estWyv(mo) ? emprunt(mo, () => it.apply(this, arguments)) : it.apply(this, arguments); };
  const se = solEnFeu; solEnFeu = function (mo) { return estWyv(mo) ? emprunt(mo, () => se.apply(this, arguments)) : se.apply(this, arguments); };
  const ta = traineeAile; traineeAile = function (mo) { if (!estWyv(mo)) return ta.apply(this, arguments); const p = mo.m.position, y = p.y; p.y = solWyv(mo) + VOL_AVANT; try { return emprunt(mo, () => ta.apply(this, arguments)); } finally { p.y = y; } }; /* (la trainee de feu, a la meme hauteur qu'avant) */
  const ca = coupDAile; coupDAile = function (mo) { const r = ca.apply(this, arguments); if (estWyv(mo)) mo.tourne = mo.hop = mo.penche = 0; return r; }; } /* (tout le mouvement est dans son geste : ses appuis restent plantes) */
/* le souffle : le jet dessine, parti de sa gueule */
if (window.CROCA_V3 && CROCA_V3.boss) { const b0 = CROCA_V3.boss; CROCA_V3.boss = (de) => b0(de) || (combat && combat.monstres && combat.monstres.find((mo) => estWyv(mo) && Math.abs(mo.x - de.x) + Math.abs(mo.z - de.z) < 0.02)) || null; }

/* ---------------- SES SORTS ---------------- */
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!estWyv(mo)) return gs.apply(this, arguments); if (mo.etat !== 'actif' || mo.vise) return; const W = wDe(mo);
    if (mo.coupAile && mo.coupAile.t === 0) { W.prevu = null; W.arme = false; jouerWyv(mo, mo.coupAile.cote > 0 ? 'aile_1' : 'aile_2', dans || 1.5, 0.18); return; } /* (l'aile qui balaie est celle du cote de la trainee de feu) */
    if (lacheWyv(mo) && !W.prevu) jouerWyv(mo, 'rugir_1', dans ? Math.min(dans, 0.8) : 0.46, 0.16); }; } /* (elle appelle ses petits : elle rugit) */
{ const rs = reactionSquelette; reactionSquelette = function (mo) { if (!estWyv(mo)) return rs.apply(this, arguments); const W = wDe(mo); if (mo.geste || mo.reactT > 0 || mo.etat !== 'actif' || mo.vise || W.air || W.prevu || W.v > 0.35) return; mo.reactT = 6; jouerWyv(mo, 'touche_1', 0.1, 0.06); }; } /* (un sursaut toutes les 6 s au plus, qui ne l'arrete pas) */

/* ---------------- CHAQUE IMAGE ----------------
   Elle se bat au sol. Pour rejoindre un perso loin d'elle, elle s'envole (decolle, vole, se pose) ; pour un petit ecart, elle court sur ses poignets ; quand elle pivote sur place, elle fait de petits pas */
const LOIN_WYV = 3.2, PAS_WYV = [[0, 0], [0.5, 1]]; /* (les poignets se posent a 0 et a la moitie du cycle, dans la marche comme dans la course) */
function deplacerWyv(mo, an, v, dt) { const W = wDe(mo), reste = Math.max(0, distWyv(mo) - mo.d.portee), a = an.A[an.cour]; W.t += dt; W.sol += dt;
  if (W.air === 'decolle') { if (W.t > 0.46) { W.air = 'vol'; W.t = 0; jouerAnim(an, 'vol_1', 0.12); } return; }
  if (W.air === 'vol') { if (an.cour !== 'vol_1') jouerAnim(an, 'vol_1', 0.14); if (v < 0.9 || (mo.chasse !== false && reste < v * 0.30)) { W.air = 'pose'; W.t = 0; const p = jouerAnim(an, 'pose_1', 0.16); if (p) p.timeScale = 1.1; W.choc = 0.34; } return; }
  if (W.air === 'pose') { if (W.choc > 0 && (W.choc -= dt) <= 0) poseWyv(mo, true); if (W.t < 0.52 && !(W.t > 0.40 && v > 1.5)) return; W.air = null; W.sol = 0; }
  if (v > 0.35) { W.court += dt; if (v > 2.4 && W.sol > 0.5 && ((mo.chasse !== false && reste > LOIN_WYV) || (W.court > 1.1 && reste > 1.6))) { W.air = 'decolle'; W.t = 0; W.court = 0; jouerAnim(an, 'decolle_1', 0.12); poseWyv(mo, false); return; }
    const nom = v > (an.cour === 'course_1' ? 3.0 : 3.6) ? 'course_1' : 'marche_1', nv = (nom === 'course_1' ? COURSE_WYV : MARCHE_WYV) * (mo.vueK || 1); if (an.cour !== nom) jouerAnim(an, nom, 0.2); an.A[nom].timeScale = Math.max(0.55, Math.min(1.6, v / nv)); }
  else { W.court = 0; const pivot = Math.abs(W.vr) > (an.cour === 'marche_1' ? 0.35 : 0.8); if (pivot) { if (an.cour !== 'marche_1') jouerAnim(an, 'marche_1', 0.22); an.A.marche_1.timeScale = Math.max(0.7, Math.min(1.5, Math.abs(W.vr) * 0.55)); }
    else { if ((W.repT -= dt) <= 0) { W.repT = 6 + Math.random() * 5; W.rep = W.rep === 'repos_1' ? 'repos_2' : 'repos_1'; } if (an.cour !== W.rep) { const r = jouerAnim(an, W.rep, 0.34); if (r) r.timeScale = 1; } } }
  if ((an.cour === 'course_1' || an.cour === 'marche_1') && a === an.A[an.cour] && v > 0.8) { const u = (a.time / a.getClip().duration) % 1, u0 = W.pas; W.pas = u; if (u0 != null) for (const [q, i] of PAS_WYV) if (u >= u0 ? u0 < q && q <= u : q > u0 || q <= u) { const p = boutWyv(mo, i); if (p) { poussiere(p.x, solA(p.x, p.z), p.z, 3, 0.7, '#d8c6a0'); secousse(0.025, 0.1); } } } else W.pas = null; } /* (chacun de ses poignets pese) */
function vieWyv(mo, v, dt) { const an = animWyv(mo), W = wDe(mo), p = paysanMesh.position, g = mo.geste; W.v = v; if (g) { g.t += dt; const a = an.A[g.wyv]; if (a && g.t >= g.dans && !W.suite) a.timeScale = 1; if (g.t >= g.d && !W.suite) mo.geste = null; }
  if (W.suite) { const S = W.suite, a = an.A.queue_1; S.t += dt; if (an.cour !== 'queue_1' || a.time >= 0.86) { W.suite = null; const reste = Math.max(0.06, S.dans - S.t); mo.geste = null; jouerWyv(mo, S.nom, reste, 0.16, Math.max(0, WYV.impacts[S.nom] - reste * 1.5)); } }
  if (mo.reactT > 0) mo.reactT -= dt; if (mo.esquive > 0) mo.esquive -= dt; if (mo.recent > 0) mo.recent -= dt; if (W.retombe > 0 && (W.retombe -= dt) <= 0) poseWyv(mo, true);
  { const e = (mo.ry || 0) - W.ry, w = dt > 0 ? Math.atan2(Math.sin(e), Math.cos(e)) / dt : 0; W.ry = mo.ry || 0; W.vr += (Math.max(-8, Math.min(8, w)) - W.vr) * Math.min(1, dt * 7); } /* (a quelle vitesse elle pivote) */
  const bientot = bientotWyv(mo, dt), bl = Math.max(0, mo.bloqueT || 0);
  if (!mo.rugiArrivee) { if (W.air === null) { mo.rugiArrivee = true; mo.ry = Math.atan2(p.x - mo.x, p.z - mo.z); if (!mo.geste && !W.prevu) jouerWyv(mo, 'rugir_1', 0.46, 0.18); } } else if (mo.enrage && !mo.rugiRage && lacheWyv(mo) && !W.prevu && !mo.vise) { mo.rugiRage = true; jouerWyv(mo, 'rugir_1', 0.46, 0.16); }
  if (mo.vise && mo.vise !== W.vise) { W.vise = mo.vise; W.arme = false; W.prevu = null; jouerWyv(mo, 'sort_1', Math.max(0.1, (mo.d.soufflePrepa || 1.0) - mo.vise.t), 0.16); } /* (le cone s'affiche : elle prend son souffle, la flamme sort quand il se ferme) */
  if (W.prevu) { const q = W.prevu; q.t -= dt; q.T += dt; if (q.t <= 0) { W.prevu = null; const reste = Math.max(0.05, q.vol - q.T); if (lacheWyv(mo)) jouerWyv(mo, q.nom, reste, 0.12, Math.max(0, WYV.impacts[q.nom] - reste * 1.6)); } }
  else if (!mo.vise && mo.arrete && !W.arme && lacheWyv(mo) && W.air !== 'decolle' && W.air !== 'vol' && distWyv(mo) <= mo.d.portee + 1) { const reste = Math.max(bientot, bl); /* (la fin d'un sort, recharge prete : elle arme avant d'etre libre) */
    if (reste < 0.75 && !W.nom) W.nom = choixWyv(mo); if (W.nom) { const tir = estTirWyv(W.nom), total = reste + (tir ? 0 : volWyv(mo)), elan = tir ? 0.33 : WYV.impacts[W.nom] / 0.95; if (total <= elan && reste > 0.02) { W.arme = true; jouerWyv(mo, W.nom, total, 0.12); } } }
  if (W.arme) { if (!mo.geste || !W.nom || mo.geste.wyv !== W.nom || mo.geste.t > mo.geste.dans + 0.3) { W.arme = false; } else if (!mo.arrete) { W.arme = false; W.nom = null; mo.geste = null; } } /* (tu t'es eloigne avant le tir : rien ne part, elle te suit) */
  if (mo.geste && !W.suite && v > 0.6 && lacheWyv(mo) && mo.geste.t < mo.geste.d) mo.geste = null; /* (le coup est porte et elle repart : sa course reprend, elle ne glisse pas) */
  if (!mo.geste) deplacerWyv(mo, an, v, dt);
  const rage = mo.enrage && mo.d.auraRage && mo.etat === 'actif'; if (rage) auraRage(mo, an, dt); eclatPeau(mo, an, dt, rage); an.mixer.update(dt); }
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estWyv(mo) || !animWyv(mo)) return mj.apply(this, arguments); return vieWyv(mo, v, dt); }; }
/* le combat la porte a 1,16 du sol et la fait monter et descendre, comme l'ancienne qui volait toujours : sa hauteur est maintenant dans ses gestes. Elle arrive du ciel */
{ const mm = majMonstre; majMonstre = function (mo, dt) { if (!estWyv(mo)) return mm.apply(this, arguments); const m = mo.m, e0 = mo.etat, r = mm.apply(this, arguments); if (!m || !m.parent) return r;
    if (mo.etat === 'grimpe') { const k = Math.max(0, Math.min(1, mo.t)), an = animWyv(mo); m.position.y = (mo.y || 0) + 6.5 * (1 - k) * (1 - k * 0.4); m.rotation.x = 0; m.rotation.y = Math.atan2(paysanMesh.position.x - m.position.x, paysanMesh.position.z - m.position.z); if (an) { if (an.cour !== 'vol_1') jouerAnim(an, 'vol_1', 0); an.mixer.update(dt || 0); } return r; }
    if (mo.etat !== 'actif' || !combat || combat.fin) return r; if (e0 === 'grimpe') { mo.ry = m.rotation.y; m.rotation.x = 0; return r; }
    m.position.y = solWyv(mo) + (mo.hop || 0); m.rotation.x = m.rotation.z = 0; if (mo.ombreM) { mo.ombreM.position.y = 0.03; mo.ombreM.scale.setScalar(mo.d.ombre * (wDe(mo).air ? 0.85 : 1)); } return r; }; }

/* ---------------- SA MORT ----------------
   Ses poignets cedent, le cou s'abat, elle s'ecrase sur le flanc et reste a terre ; prise en plein vol, elle tombe d'abord */
{ const mt = mortSquelette; mortSquelette = function (mo, dt) { if (!estWyv(mo)) return mt.apply(this, arguments); const m = mo.m, an = animWyv(mo), W = wDe(mo); let C = W.mort; if (!C) { const b = m.getObjectByName('bassin'); m.updateMatrixWorld(true); C = W.mort = { sol: solWyv(mo), h: b && W.air ? Math.max(0, b.getWorldPosition(new T.Vector3()).y - solWyv(mo) - 1.95 * K_WYV) : 0 }; mo.tourne = mo.hop = mo.penche = 0; W.prevu = null; } eclatPeau(mo, an, dt, false);
    mt.apply(this, arguments); if (!m.parent || !mo.chute) return; const t = mo.chute.t, T1 = 0.5, a = an.A.mort_1; if (C.h > 0.05) { const w = Math.min(1, t / 0.15); m.position.y = C.sol + Math.max(0, C.h * Math.max(0, 1 - (t / T1) * (t / T1)) - C.h * (1 - w)); } else if (t < 0.6) m.position.y = C.sol; m.rotation.x = m.rotation.z = 0;
    if (!C.choc && a && a.time >= 0.96) { C.choc = true; mo.chute.choc = true; if (mo.mort) mo.mort.attente = t + 1.2; if (mo.ombreM) mo.ombreM.visible = false; secousse(0.28, 0.4); poussiere(mo.x, C.sol, mo.z, 22, HAUT_WYV * 0.5, '#d8c6a0'); mottes(mo.x, C.sol, mo.z, 10, 1.6);
      emettre(FX_VIF, 24, { x: mo.x, y: C.sol + 0.5, z: mo.z, r: 1.6, dv: 5, haut: true, vie: [0.4, 0.9], taille: [0.12, 0.03], c: ['#fff1a8', '#ff8a1e', '#c8302e'], grav: 6, frein: 1.4, etire: 0.03 }); } }; }
window.COLO_CROCA = { WYV, est: estWyv, charger: chargerWyv, jouer: jouerWyv, etat: wDe, vol: volWyv, bout: boutWyv };
}
