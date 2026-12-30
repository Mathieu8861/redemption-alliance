'use strict';
/* LE ROI DES TEMPETES, LE BOUFTOU ROYAL COLOSSAL (29/12/2026, choix de Mathieu : le dessin 1). Le soir meme, « fait les plus ressemblant au boss de base » : il a retrouve la boule de laine, les grands yeux et les cornes enroulees
   du Bouftou Royal (blender/colosses/royal-fidele.py, royal-fidele-anime-modele.py ; ses gestes : royal-tempete-anime*.py), la laine suit son corps avec un peu de retard.
   SEULEMENT SUR L'ILE DES BOSS : les vagues gardent leur Bouftou Royal. Eteint tant que COLOSSES_LA.royal (27zr) est a false ; ?colosses=1 l'allume pour un essai. Sur le seul compte de Mathieu (P12_LA).
   Rien ne change au combat : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. L'ancien n'avait pas de squelette, et le jeu traite autrement un monstre a squelette (sa charge
   ne repousse plus, son bond est plus bas, un coup recu l'arrete) : ces endroits-la le voient toujours sans squelette. Ici on ne fait que montrer. */
if (P12_LA && window.ELANCES12 && MONSTRES.royal && (COLOSSES_LA.royal || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search))) {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_RT = '20261230a', NOM_RT = 'colosse-royal';
/* h : 6,2 de haut sur l'ile (une fois et demie sa taille de fiche) ; h0 : la hauteur du modele. Marche et course : la vitesse du sol sous ses sabots. impacts : royal-tempete-anime.py */
const RT = { n: NOM_RT, modele: NOM_RT, type: 'royal', h: 4.133, h0: 4.05, marche: 1.6, course: 4.0, vif: 1.0, petit: true, teinte: '#cfdcff', ile: 1.5,
  lames: [['tete', [1.88, 1.30, -0.10], [1.84, 1.72, 0.62]], ['tete', [-1.88, 1.30, -0.10], [-1.84, 1.72, 0.62]]], /* (le devant de chaque corne : gauche, droite) */
  impacts: { coup_1: 0.72, coup_2: 0.70, coup_3: 0.70, coup_4: 0.90, coup_5: 0.96, coup_6: 0.76, charge_1: 1.0, frein_1: 0.10, brassard_1: 1.5, appel_1: 0.72, bond_1: 1.10, neige_1: 0.30, tempete_1: 1.35, rugir_1: 0.50, touche_1: 0.10, touche_2: 0.10 },
  par: { coup_2: [0], coup_3: [1], brassard_1: [0] },
  sillage: { coup_1: [0.56, 0.82], coup_2: [0.54, 0.84], coup_3: [0.54, 0.84], coup_6: [0.60, 0.80], brassard_1: [1.32, 1.66], coup_4: [-1, 0], coup_5: [-1, 0], charge_1: [-1, 0], frein_1: [-1, 0], appel_1: [-1, 0], bond_1: [-1, 0], tempete_1: [-1, 0], rugir_1: [-1, 0] } };
/* ce qui frappe le sol a l'instant du choc : ses sabots, ou la pointe de ses cornes (c) */
const FRAPPE_RT = { coup_4: ['avG3', 'avD3'], coup_5: ['avG3', 'avD3', 'arG3', 'arD3'], coup_6: ['cG', 'cD'], appel_1: ['avG3', 'avD3'], coup_1: ['cG', 'cD'], coup_2: ['cG'], coup_3: ['cD'], brassard_1: ['cG'] }, AU_SOL_RT = new Set(['coup_4', 'coup_5', 'coup_6', 'appel_1']);
/* ses appuis : l'instant ou chaque sabot se pose (part du cycle) */
const GALOP_RT = [[0, 'arG3'], [0.11, 'arD3'], [0.46, 'avG3'], [0.57, 'avD3']], PAS_RT = { marche_1: [[0, 'avG3'], [0.27, 'arD3'], [0.5, 'avD3'], [0.77, 'arG3']], course_1: GALOP_RT, ruee_1: GALOP_RT };
{ const k = RT.h / RT.h0; EL_MODELE[NOM_RT] = RT; SQUELETTES_A_CHARGER.push([NOM_RT, 'assets/modeles/jeu/colosse-royal.glb?f=' + VERSION_RT, RT.h]); VITESSE_FAMILLE[NOM_RT] = 1.0; ALLURES[NOM_RT] = { marche: RT.marche * k * RT.ile, course: RT.course * k * RT.ile }; ALLURE_MAX_PAR[NOM_RT] = 2.2; } /* (ile : il y est une fois et demie plus grand, ses sabots vont d'autant plus vite) */
const estRt = (mo) => !!(mo && mo.d && mo.d.modele === NOM_RT), animRt = (mo) => mo.m && (mo.m.userData.anim || mo.animRt), noelRt = () => typeof noelIle === 'function' && noelIle();
const chargerRt = async () => { if (MODELES[NOM_RT]) return; await chargerSquelettes([NOM_RT]); prechaufferSquelettes([NOM_RT]); };

/* ---------------- SUR L'ILE SEULEMENT ----------------
   Il est charge avant l'essai, puis pose a la place de l'ancien le temps de son apparition : la fiche du monstre, elle, ne bouge pas */
{ const ap = apparaitre; apparaitre = function (type) { const d = MONSTRES.royal; if (type !== 'royal' || !combat || combat.genre !== 'ile' || !MODELES[NOM_RT]) return ap.apply(this, arguments);
    const f = d.fabrique, aV = Object.prototype.hasOwnProperty.call(d, 'modele'), v = d.modele, n = combat.monstres.length; d.fabrique = () => cloner(NOM_RT); d.modele = NOM_RT;
    try { return ap.apply(this, arguments); } finally { d.fabrique = f; if (aV) d.modele = v; else delete d.modele; const mo = combat && combat.monstres[n];
      if (mo && mo.type === type) { if (mo.d === d) mo.d = Object.assign({}, d); mo.d.modele = NOM_RT; mo.allonge = noelRt() ? 1.614 : 1.521; mo.rugiArrivee = mo.rugiRage = true; mo.animRt = mo.m.userData.anim; /* (allonge : celle de l'ancien. Elle venait de sa boite, donc du sens tire au hasard ou il apparaissait : 1,34 a 1,60, a Noel 1,40 a 1,72 ; ici la moyenne, toujours la meme) */
        let h = 0; Object.defineProperty(mo, 'hop', { get: () => h, set: (x) => { h = x > 0 ? x : 0; }, enumerable: true, configurable: true }); } } }; /* (hop : le jeu enfoncait l'ancien dans le sol pour le tasser ; ses pattes a lui se plient) */
  const ilDuJour = () => { try { return bossDuJour(semaineIleBoss()) === 'royal'; } catch (e) { return false; } };
  const li = lancerIleBoss; lancerIleBoss = function () { if (combat || lieu !== 'ile' || MODELES[NOM_RT] || lancerIleBoss.rateRt || !ilDuJour()) return li.apply(this, arguments); if (lancerIleBoss.chargeRt) return;
    lancerIleBoss.chargeRt = true; toast('Le Bouftou Royal colossal arrive…', 'or'); chargerRt().catch(() => {}).finally(() => { lancerIleBoss.chargeRt = false; lancerIleBoss.rateRt = !MODELES[NOM_RT]; lancerIleBoss(); }); }; } /* (fichier absent : l'ancien modele, comme avant) */

/* ---------------- LA TERRE SOUS SES SABOTS ET SES CORNES ---------------- */
const ptRt = (mo, n) => { const c = n[0] === 'c', L = c && (mo.m.userData.lames || [])[n === 'cG' ? 0 : 1], o = mo.m && mo.m.getObjectByName(c ? 'tete' : n); if (!o || (c && !L)) return null; o.updateWorldMatrix(true, false); return c ? L[2].clone().applyMatrix4(o.matrixWorld) : new T.Vector3().setFromMatrixPosition(o.matrixWorld); };
function chocRt(mo, nom) { const sol = AU_SOL_RT.has(nom), gros = nom === 'coup_5'; for (const c of FRAPPE_RT[nom] || []) { const p = ptRt(mo, c); if (!p) continue; const y = solA(p.x, p.z);
    if (sol) { poussiere(p.x, y, p.z, gros ? 7 : 6, 1.0, '#d8c6a0'); mottes(p.x, y, p.z, 3, 0.9); } else emettre(FX_VIF, 6, { x: p.x, y: p.y, z: p.z, r: 0.35, v: [Math.sin(mo.ry) * 2, 1.4, Math.cos(mo.ry) * 2], dv: 3, haut: true, vie: [0.25, 0.5], taille: [0.16, 0.05], c: ['#ffffff', '#dfe6ff', '#c9b28a'], grav: 9 }); }
  secousse(gros ? 0.15 : sol ? 0.11 : 0.07, gros ? 0.3 : 0.18); }
/* a l'instant du choc, s'il fait encore ce geste */
function auChocRt(mo, nom, dans) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && animRt(mo) && animRt(mo).cour === nom) chocRt(mo, nom); return true; }); }

/* ---------------- SES COUPS ----------------
   Six coups, jamais deux fois le meme : la tete de bas en haut, la corne gauche, la corne droite, il se dresse et pietine, il bondit et retombe de tout son poids, le belier d'en haut */
const COUPS_RT = ['coup_1', 'coup_2', 'coup_3', 'coup_4', 'coup_5', 'coup_6'], VIFS_RT = ['coup_1', 'coup_2', 'coup_3'], choixRt = (mo, parmi) => { const L = (parmi || COUPS_RT).filter((n) => n !== mo.dernRt); return L[Math.floor(Math.random() * L.length)]; };
const vifRt = (mo) => RT.vif * (mo.enrage ? 1.25 : 1) * vitAnim(mo);
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!estRt(mo)) return at(mo, fam, frapper); const an = animRt(mo);
    if (!an || mo.elanRt || (mo.geste && !mo.geste.lacheRt)) { mo.elanRt = null; frapper(); return; } /* (son elan est deja joue : la corne arrive maintenant) */
    const nom = mo.dernRt = choixRt(mo, VIFS_RT), a = jouerAnim(an, nom, 0.08), k = vifRt(mo), D = a.getClip().duration; a.time = Math.max(0, RT.impacts[nom] - 0.14 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(0.3, (D - a.time) / k - 0.14), coup: true, ti: 0.14, fam: 'coup' }; sillageEl(mo, nom); auChocRt(mo, nom, 0.14); frapper(); }; } /* (au contact, recharge deja prete : le coup part tout de suite, comme avant) */
function elanRt(mo, an, dt) {
  const vite = mo.cdRt != null && mo.cdRt > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdRt - mo.cd) / dt)) : 1; mo.cdRt = mo.cd;
  const G = mo.geste; if (G && G.coup && G.t > G.ti + 0.2) G.lacheRt = true; /* (la fin d'un coup laisse la place au suivant) */
  if (mo.elanRt) { mo.elanRt.t -= dt; if (!mo.arrete || mo.bloqueT > 0.36 || mo.elanRt.t < -0.3) { if (G && G === mo.elanRt.g) mo.geste = null; mo.elanRt = null; } return; }
  const bl = mo.bloqueT > 0 ? mo.bloqueT : 0; if ((G && !G.lacheRt) || mo.etat !== 'actif' || !mo.arrete || !(mo.cd > 0 || bl) || !combat || combat.fin) return;
  if (bl && (bl > 0.34 || !(G && G.lacheRt) || mo.cd > bl || Math.hypot(paysanMesh.position.x - mo.x, paysanMesh.position.z - mo.z) > mo.d.portee * (mo.allonge || 1))) return; /* (la fin d'un sort, recharge prete : le combat frappe des qu'il est libre, il enchaine d'un coup de corne) */
  const reste = bl || mo.cd / vite, k = vifRt(mo), nom = mo.nomRt && !bl ? mo.nomRt : (mo.nomRt = choixRt(mo, bl ? VIFS_RT : null)), ti = RT.impacts[nom] / k; if (reste > ti || reste < 0.05) return;
  mo.nomRt = null; mo.dernRt = nom; const a = jouerAnim(an, nom, 0.14); if (!a) return; a.time = Math.max(0, (ti - reste) * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(reste + 0.2, (a.getClip().duration - a.time) / k - 0.14), coup: true, ti: reste, fam: 'coup' }; mo.elanRt = { t: reste, g: mo.geste }; sillageEl(mo, nom); auChocRt(mo, nom, reste); }

/* ---------------- LA TETE SEULE, PAR-DESSUS SES PAS ----------------
   Un sursaut ou un lancer de neige ne l'arrete jamais : sa tete joue son geste, ses pattes continuent de courir */
const TETE_RT = {}, clipTeteRt = (an, nom) => TETE_RT[nom] || (TETE_RT[nom] = (() => { const c = an.A[nom].getClip(); return new T.AnimationClip(nom + '_tete', c.duration, c.tracks.filter((k) => /^(tete|machoire|meche|criG|criD)\./.test(k.name))); })());
function teteRt(mo, nom, de, fin) { const an = animRt(mo); if (!an || !an.A[nom] || !mo.m.parent) return; const c0 = combat, a = an.mixer.clipAction(clipTeteRt(an, nom)), t0 = de || 0; if (mo.teteJ) mo.teteJ.finir(); a.reset(); a.setLoop(T.LoopOnce); a.clampWhenFinished = true; a.time = t0; a.setEffectiveWeight(0.001); a.play();
  let t = 0, w = 0, vif = true; const J = mo.teteJ = { nom, finir: () => { vif = false; } }; effets.push((dt) => { t += dt; const dedans = vif && t0 + t < fin - 0.18 && !mo.geste && combat === c0 && mo.etat === 'actif'; w = dedans ? Math.min(1, w + dt / 0.10) : Math.max(0, w - dt / 0.18); a.setEffectiveWeight(Math.max(0.001, 7 * w * w * (3 - 2 * w)));
    if (!dedans && w <= 0) { a.stop(); if (mo.teteJ === J) mo.teteJ = null; return true; } return false; }); return J; }
{ const rs = reactionSquelette; reactionSquelette = function (mo) { if (!estRt(mo)) return rs.apply(this, arguments); if (mo.geste || mo.teteJ || mo.reactT > 0 || mo.etat !== 'actif' || mo.vise) return; mo.reactT = 6; teteRt(mo, Math.random() < 0.5 ? 'touche_1' : 'touche_2', 0, 0.62); }; }

/* ---------------- SES SORTS ----------------
   Le combat ne sait pas les distinguer : on note lequel il lance, le temps de l'appel */
let sortRt = null;
/* l'elan est etire pour que le choc tombe a `dans`, la frappe garde sa vraie vitesse, la fin tient dans le temps ou il est deja immobile (`apres`) */
function jouerRt(mo, nom, dans, apres) { const an = animRt(mo), a = an && jouerAnim(an, nom, 0.14); if (!a) return; mo.elanRt = null; const D = a.getClip().duration, t1 = RT.impacts[nom], v = Math.min(0.24, t1 * 0.4, dans * 0.4), lent = (t1 - v) / Math.max(0.05, dans - v), va = Math.max(0.9, Math.min(1.7, (D - t1) / Math.max(0.3, apres + 0.12))), c0 = combat; a.time = 0; a.timeScale = lent;
  const g = mo.geste = { t: 0, d: dans + apres, ts: lent, fam: nom.slice(0, -2) }; sillageEl(mo, nom); auChocRt(mo, nom, dans); let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; a.timeScale = t < dans - v ? lent : t < dans ? 1 : va; if (t > dans + 0.02) g.lacheRt = true; return t > dans + 0.1; }); return g; }
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!estRt(mo)) return gs(mo, fam, dans); if (sortRt === 'charge' || sortRt === 'bond') return; mo.geste = null; mo.elanRt = null; /* (un sort passe devant un coup encore a son elan ; la charge et le bond : ci-dessous) */
    if (sortRt === 'brassard') jouerRt(mo, 'brassard_1', dans || 1.5, 0.45); else if (sortRt === 'appel') jouerRt(mo, 'appel_1', 0.72, 0.56); else jouerRt(mo, 'rugir_1', dans || 0.6, 0.6); }; }
/* un corps que le jeu ne penche, n'etire et ne souleve plus lui-meme : ses gestes le font */
const muetRt = (mo) => new Proxy(mo, { set: (o, c, v) => { if (c !== 'penche' && c !== 'hop' && c !== 'dresse' && c !== 'teteB') o[c] = v; return true; } });
{ const pc = prepaCharge; prepaCharge = function (mo, a, prepa) { return estRt(mo) ? pc.call(this, muetRt(mo), a, prepa) : pc.apply(this, arguments); }; }
const CAPS_RT = {};
/* `sans` : le jeu le voit sans squelette, comme l'ancien (sa charge repousse, laboure et recule ; son bond monte aussi haut).
   `place` : sa troupe, sa charge et son bond sont deja enveloppes par 27o, 27zt, 27zs et 27zu : on les retrouve par leur place dans la liste de 21-combat.js, comptee depuis un voisin que personne n'enveloppe.
   CE FICHIER SE CHARGE DONC APRES 27zu-colosses-sorts.js : avant lui, il lui cacherait la troupe du Chafer */
const DEBUT_RT = [[capInvoque, 3], [capGeyser, 4], [capGeyserRage, 5], [capEnfouit, 8]].map(([f, k]) => (CAPACITES.indexOf(f) >= 0 ? CAPACITES.indexOf(f) - k : -1)).find((x) => x >= 0);
const mettreRt = (cap, nom, cle, sans, apres, place) => { let i = CAPACITES.indexOf(cap); if (i < 0 && place != null && DEBUT_RT != null) i = DEBUT_RT + place; if (!(i >= 0) || !CAPACITES[i]) { console.warn('colosse royal : sort introuvable', nom); return; } const f = CAPACITES[i];
  CAPS_RT[nom] = CAPACITES[i] = function (mo, ctx) { if (!estRt(mo)) return f.apply(this, arguments); const U = mo.m.userData, an = U.anim, av = mo[cle]; sortRt = nom; if (sans) U.anim = undefined; try { return f.apply(this, arguments); } finally { sortRt = null; U.anim = an; if (apres && mo[cle] === 0 && av !== 0 && combat) apres(mo); } }; };
/* la charge : il gratte, baisse la tete, se ramasse ; il part quand son corps part, au galop, et il freine quand elle finit */
function chargeRt(mo) { const an = animRt(mo), c0 = combat, prepa = mo.d.chargePrepa || ESQUIVE.grandeCharge; mo.geste = null; const g = jouerRt(mo, 'charge_1', prepa, 0.7); if (!g) return; const K = prepa / RT.impacts.charge_1; let t = 0, x = mo.x, z = mo.z, ruee = null, gr = 0; mo.rueeRt = null;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { if (ruee && mo.geste === ruee) mo.geste = null; return true; } const pas = Math.hypot(mo.x - x, mo.z - z); x = mo.x; z = mo.z;
    if (!ruee) { if (t < prepa) [0.27, 0.53].forEach((q, i) => { if (gr === i && t >= q * K) { gr++; const p = ptRt(mo, 'avD3'); if (p) { const y = solA(p.x, p.z); poussiere(p.x, y, p.z, 5, 0.8, '#d8c6a0'); mottes(p.x, y, p.z, 4, 0.8); } } });
      if (t > prepa - 0.08 && dt > 0 && pas / dt > 9) { const a = jouerAnim(an, 'ruee_1', 0.08); if (a) { a.setLoop(T.LoopRepeat, Infinity); a.timeScale = 2.1; } ruee = mo.geste = { t: 0, d: 1.4, ts: 2.1, fam: 'ruee' }; mo.rueeRt = ruee; } else if (t > prepa + 0.7) return true; return false; }
    return mo.rueeRt !== ruee || t > prepa + 1.6; }); }
{ const fc = finCharge; finCharge = function (mo, a, mur) { const r = fc.apply(this, arguments); if (estRt(mo)) { const an = animRt(mo), q = an && jouerAnim(an, 'frein_1', 0.07); mo.rueeRt = null; mo.elanRt = null; if (q) { q.timeScale = 1.1; const g = mo.geste = { t: 0, d: 0.9, fam: 'frein' }; let t = 0, k = 0, x = mo.x, z = mo.z; const c0 = combat; effets.push((dt) => { t += dt; if (combat !== c0 || an.cour !== 'frein_1' || mo.geste !== g) return true; const pas = Math.hypot(mo.x - x, mo.z - z); x = mo.x; z = mo.z; if (t > 0.10) g.lacheRt = true; /* (au contact, il enchaine d'un coup de corne) */ if (t > 0.28 && dt > 0 && pas / dt > 0.8) { mo.geste = null; return true; } /* (il repart : sa course reprend) */ if (t < 0.4 && t > k * 0.09) { k++; const p = ptRt(mo, k % 2 ? 'avG3' : 'avD3'); if (p) poussiere(p.x, solA(p.x, p.z), p.z, 3, 0.8, '#d8c6a0'); } return false; }); } } return r; }; }
mettreRt(capCharge, 'charge', 'chargeT', true, chargeRt, 6);
mettreRt(capBrassard, 'brassard', 'brassardT');
mettreRt(capTroupe, 'appel', 'renfortT', false, null, 2);
/* le bond (quand il est le Bouftou de Noel) : ramasse, en l'air, il retombe pile a la fin du cercle ; le jeu le porte */
mettreRt(capBond, 'bond', 'bonditT', true, (mo) => { mo.geste = null; jouerRt(mo, 'bond_1', mo.d.bondPrepa || ESQUIVE.bond, 0.5); }, 7);
/* ses deux sorts de Noel : trois coups de tete, une boule a chacun, sans cesser de courir ; la tempete, il ebroue toute sa laine et leve la gueule */
if (typeof capNoelNeige === 'function') { mettreRt(capNoelNeige, 'neige', 'nNeigeT', false, (mo) => { if (mo.teteJ && mo.teteJ.nom === 'neige_1') { mo.teteJ.lancee = true; return; } const J = teteRt(mo, 'neige_1', 0.12, 1.6); if (J) J.lancee = true; });
  mettreRt(capNoelTempete, 'tempete', 'nTempeteT', false, (mo) => { const an = animRt(mo), a = an && jouerAnim(an, 'tempete_1', 0.14); if (!a) return; mo.elanRt = null; a.time = 0.35; a.timeScale = 1.25; mo.geste = { t: 0, d: 1.45, coup: true, ti: 0.8, fam: 'tempete' }; }); }
/* la neige : son premier coup de tete part 0,3 s avant la premiere boule, elle s'envole a la pointe du geste */
function guetNeigeRt(mo) { const K = typeof noelIci === 'function' && noelIci(mo) && mo.d.noel && mo.d.noel.neige; if (!K || mo.geste || mo.bloqueT > 0 || mo.nNeigeT == null) return; const J = mo.teteJ; if (J) { if (J.nom === 'neige_1' && !J.lancee && (J.t = (J.t || 0) + 1) > 40) J.finir(); return; }
  const reste = K.periode - mo.nNeigeT; if (reste > 0.30 || reste < 0.05) return; const p = paysanMesh.position, d = Math.hypot(p.x - mo.x, p.z - mo.z); if (d < K.min || d > K.portee) return; teteRt(mo, 'neige_1', 0.30 - reste, 1.6); }

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estRt(mo)) return mj(mo, v, dt); const an = animRt(mo); if (an) { elanRt(mo, an, dt); guetNeigeRt(mo); } const r = mj(mo, v, dt); if (!an) return r;
    const L = PAS_RT[an.cour], a = L && an.A[an.cour]; if (L && a && combat && mo.etat === 'actif') { const u = (a.time / a.getClip().duration) % 1, u0 = mo.pasRt; mo.pasRt = u; if (u0 != null && Math.abs(u - u0) > 1e-5) for (const [q, c] of L) if (u >= u0 ? u0 < q && q <= u : q > u0 || q <= u) { const p = ptRt(mo, c); if (p) { poussiere(p.x, solA(p.x, p.z), p.z, 2, 0.55, '#d8c6a0'); if (an.cour !== 'marche_1' && c === 'avG3') secousse(0.02, 0.1); } } } else mo.pasRt = null; /* (chaque sabot souleve un peu de terre) */
    return r; }; }
window.COLO_ROYAL = { RT, charger: chargerRt, est: estRt, caps: CAPS_RT, point: ptRt, jouer: jouerRt, tete: teteRt };
}
