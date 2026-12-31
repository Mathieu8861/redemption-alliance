'use strict';
/* LE SHOGUN, LE WA WABBIT COLOSSAL (29/12/2026, le premier des deux dessins, choisi par Mathieu). Le soir meme, « fait les plus ressemblant au boss de base » : plus d'armure ni d'oreilles, il a retrouve
   l'immense ombrelle, le corps en galet, la barbe en eventail et la tunique bleue du Wa Wabbit ; il garde un sabre-cawotte dans chaque main. Modele et gestes faits a la main (blender/colosses/wabbit-fidele*.py, sur les gestes de
   wabbit-shogun-anime-gestes.py) ; la tunique, la barbe et la queue suivent avec un leger retard.
   LE PETIT, celui de la vague 60 et de l'Arene (31/12/2026, « refaire un petit peu le boss au gout du jour sans trop le changer et refaire ses animations », Mathieu) : le meme roi, aux proportions de l'ancien (chapeau en champignon, bas et
   epais ; blender/wa-wabbit/), memes gestes, meme code : ce qui depend du corps se lit dans sa fiche (fw). Pour tous depuis le 31/12/2026 au soir (« ok si tu veux », Mathieu) ; ?waneuf=0 : l'ancien.
   LE GEANT, SEULEMENT SUR L'ILE DES BOSS. Eteint tant que COLOSSES_LA.waWabbit (27zr) est a false ; ?colosses=1 l'allume pour un essai. Sur le seul compte de Mathieu (P12_LA).
   Rien ne change au combat : meme vie, memes degats, memes zones, memes delais, meme vitesse, meme distance de frappe. L'elan d'un coup se joue PENDANT la fin de sa recharge : la lame touche a l'instant ou
   les degats tombent. Ici on ne fait que montrer. */
if (P12_LA && window.ELANCES12 && MONSTRES.waWabbit && (COLOSSES_LA.waWabbit || /[?&]colosses=1/.test((window.ESSAI_Q || '') + location.search))) {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_SHO = '20261230a', NOM_SHO = 'colosse-wawabbit';
/* h : 6,3 sur l'ile, pointe de l'ombrelle comprise (une fois et demie sa taille de fiche), avant TAILLES (27zr) ; h0 : la hauteur du modele dans sa pose de liaison. Marche et course : la vitesse du sol sous ses pattes. impacts : wabbit-shogun-anime-gestes.py.
   lames : le sabre gauche, puis le droit, dans la pose de liaison (couches, l'un vers l'avant, l'autre, tenu a l'envers, vers l'arriere) */
const SHO = { n: NOM_SHO, modele: NOM_SHO, type: 'waWabbit', h: 4.18, h0: 5.862, marche: 1.722, course: 4.95, vif: 1.05, petit: false, /* (petit : il n'aurait pas son cri d'arrivee, 27zb) */ teinte: '#ffd9a0',
  lames: [['armeG', [1.97, 0.39, 1.55], [1.97, 0.09, 3.16]], ['armeD', [-1.97, 0.39, -1.05], [-1.97, 0.09, -2.38]]],
  impacts: { coup_1: 0.58, coup_2: 0.60, coup_3: 0.60, coup_4: 0.60, coup_5: 0.56, coup_6: 0.62, tir_1: 0.30, pluie_1: 1.40, royale_1: 1.70, rugir_2: 0.72 },
  par: { coup_1: [0], coup_2: [0, 1], coup_3: [0], coup_4: [1], coup_5: [0], coup_6: [1], pluie_1: [0], royale_1: [0, 1] }, sillage: { coup_1: [0.46, 0.68], coup_2: [0.46, 0.72], coup_3: [0.46, 0.76], coup_4: [0.46, 0.76], coup_5: [0.46, 0.60], coup_6: [0.50, 0.66], pluie_1: [1.28, 1.48], royale_1: [1.56, 1.76] } };
/* le petit : l'ancien ne mesurait en jeu que 1,58 (la fiche disait 2,7), plus petit que son garde, le Gwand : 1,95, pointe comprise, il reste plus petit que le geant de l'ile (2,26) ; lame : ses sabres sont plus courts (0,905 fois ceux du geant) */
const WAP = Object.assign({}, SHO, { n: 'wa-wabbit-neuf', modele: 'wa-wabbit-neuf', h: 1.95, h0: 5.794, lame: 0.905, impacts: Object.assign({}, SHO.impacts), par: Object.assign({}, SHO.par), sillage: Object.assign({}, SHO.sillage),
  lames: [['armeG', [1.97, 0.39, 1.45], [1.97, 0.10, 2.90]], ['armeD', [-1.97, 0.39, -0.98], [-1.97, 0.10, -2.16]]] }); SHO.lame = 1;
const FICHES_W = { [NOM_SHO]: SHO, [WAP.n]: WAP }, VERSION_WAP = '20261231b', PETIT_W = P12_ICI && !/[?&]waneuf=0/.test((window.ESSAI_Q || '') + location.search), fw = (mo) => FICHES_W[mo.d.modele] || SHO;
const K_SHO = SHO.h / SHO.h0, PAS_SHO = { marche_1: [[0, 'G'], [0.5, 'D']], course_1: [[0, 'G'], [0.5, 'D']] };
EL_MODELE[NOM_SHO] = SHO; SQUELETTES_A_CHARGER.push([NOM_SHO, 'assets/modeles/jeu/colosse-wawabbit.glb?f=' + VERSION_SHO, SHO.h]); VITESSE_FAMILLE[NOM_SHO] = 1.0; ALLURES[NOM_SHO] = { marche: SHO.marche * K_SHO, course: SHO.course * K_SHO }; ALLURE_MAX_PAR[NOM_SHO] = 2.2;
if (PETIT_W) { EL_MODELE[WAP.n] = WAP; SQUELETTES_A_CHARGER.push([WAP.n, 'assets/modeles/jeu/wa-wabbit-neuf.glb?f=' + VERSION_WAP, WAP.h]); VITESSE_FAMILLE[WAP.n] = 1.0; PALIERS.forEach((P) => { if (P.icone === 'wa-wabbit') P.icone = 'wa-wabbit-neuf'; }); { const k = WAP.h / WAP.h0; ALLURES[WAP.n] = { marche: WAP.marche * k, course: WAP.course * k }; } ALLURE_MAX_PAR[WAP.n] = 2.2;
  const poser = () => { if (VERSION_WAB3 === 'nouvelle' && !WAP.rate) MONSTRES.waWabbit.modele = WAP.n; }, av = appliquerWabV3; appliquerWabV3 = function () { av(); poser(); }; poser();
  const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { if (nom !== WAP.n) return ch(nom, url, h); try { await ch(nom, url, h); } catch (e) { /* (voir plus bas) */ } if (MODELES[nom]) { lancesEnCourant(nom); return; }
    WAP.rate = true; MONSTRES.waWabbit.modele = 'wa-wabbit-v3'; await chargerSquelettes(['wa-wabbit-v3']); }; } /* (fichier absent : l'ancien Wa Wabbit) */
const estSho = (mo) => !!(mo && mo.d && FICHES_W[mo.d.modele]), animSho = (mo) => mo.m && mo.m.userData.anim;
const chargerSho = async () => { if (MODELES[NOM_SHO]) return; await chargerSquelettes([NOM_SHO]); lancesEnCourant(NOM_SHO); prechaufferSquelettes([NOM_SHO]); };

/* ---------------- SES SORTS EN COURANT ----------------
   Le tir, la pluie et la Cawotte royale ne l'arretent pas (comme avant) : pour qu'il ne glisse pas, chacun a son double ou le haut du corps fait le geste et ou les jambes, la jupe et la queue courent.
   Les doubles sont assembles ici, au chargement, a partir des deux gestes : rien de plus dans le fichier */
const BAS_SHO = /^(bassin|cuisse|jambe|pied|orteil|pan\d|queue)/, EN_COURANT = { tir_1: 'tirC_1', pluie_1: 'pluieC_1', royale_1: 'royaleC_1' };
function lancesEnCourant(nom) { const M = MODELES[nom], L = M && M.userData.clips, co = L && L.find((c) => c.name === 'course_1'); if (!co || L.some((c) => c.name === 'tirC_1')) return; const D = co.duration;
  for (const [n, nc] of Object.entries(EN_COURANT)) { const g = L.find((c) => c.name === n); if (!g) continue; const T_ = g.tracks.filter((t) => !BAS_SHO.test(t.name)).map((t) => t.clone());
    co.tracks.forEach((t) => { if (!BAS_SHO.test(t.name)) return; const s = t.getValueSize(), X = [], V = []; for (let q = 0; q * D < g.duration; q++) for (let i = 0; i < t.times.length; i++) { const x = q * D + t.times[i]; if (x > g.duration + D * 0.2) break; if (X.length && x <= X[X.length - 1] + 1e-4) continue; X.push(x); for (let k = 0; k < s; k++) V.push(t.values[i * s + k]); } T_.push(new t.constructor(t.name, X, V)); });
    L.push(new T.AnimationClip(nc, g.duration, T_)); } }

/* ---------------- SUR L'ILE SEULEMENT ----------------
   Il est charge avant l'essai, puis pose a la place de l'ancien le temps de son apparition : la fiche du monstre, elle, ne bouge pas */
{ const ap = apparaitre; apparaitre = function (type) { const d = MONSTRES.waWabbit; if (type !== 'waWabbit' || !combat || combat.genre !== 'ile' || !MODELES[NOM_SHO]) { const n0 = combat ? combat.monstres.length : 0, r = ap.apply(this, arguments), mo = type === 'waWabbit' && combat && combat.monstres[n0]; if (mo && mo.type === type && mo.d.modele === WAP.n) mo.allonge = 1; return r; }
    const v = d.modele, n = combat.monstres.length; d.modele = NOM_SHO; try { return ap.apply(this, arguments); } finally { d.modele = v; const mo = combat && combat.monstres[n]; if (mo && mo.type === type) { if (mo.d === d) mo.d = Object.assign({}, d); mo.d.modele = NOM_SHO; mo.allonge = 1; } } }; /* (allonge : celle de l'ancien, mesuree en jeu) */
  const ilDuJour = () => { try { return bossDuJour(semaineIleBoss()) === 'waWabbit'; } catch (e) { return false; } };
  const li = lancerIleBoss; lancerIleBoss = function () { if (combat || lieu !== 'ile' || !ilDuJour() || MODELES[NOM_SHO] || lancerIleBoss.rateSho) return li.apply(this, arguments); if (lancerIleBoss.chargeSho) return;
    lancerIleBoss.chargeSho = true; toast('Le Wa Wabbit colossal arrive…', 'or'); chargerSho().catch(() => {}).finally(() => { lancerIleBoss.chargeSho = false; lancerIleBoss.rateSho = !MODELES[NOM_SHO]; lancerIleBoss(); }); }; } /* (fichier absent : l'ancien modele, comme avant) */

/* ---------------- CE QUE SES LAMES SOULEVENT ---------------- */
const boutLame = (mo, c, u) => { const o = mo.m.getObjectByName('arme' + c); if (!o) return null; o.updateWorldMatrix(true, false); u *= fw(mo).lame; return new T.Vector3(0, -0.12 * u, c === 'G' ? u : -u).applyMatrix4(o.matrixWorld); }; /* (un point de la lame, a u du poing) */
function chocSho(mo, nom) { const sx = Math.sin(mo.ry), sz = Math.cos(mo.ry), fort = nom === 'royale_1' || nom === 'pluie_1';
  (nom === 'coup_2' || nom === 'royale_1' ? ['G', 'D'] : [nom === 'coup_4' || nom === 'coup_6' ? 'D' : 'G']).forEach((c) => { const p = boutLame(mo, c, c === 'G' ? 2.5 : 2.3); if (!p) return; const y = solA(p.x, p.z);
    emettre(FX_VIF, fort ? 5 : 8, { x: p.x, y: Math.max(p.y, y + 0.25), z: p.z, r: 0.25, v: [sx * 2, 1.4, sz * 2], dv: 3.2, haut: true, vie: [0.2, 0.42], taille: [0.16, 0.04], c: ['#ffffff', '#ffe0a0', '#ff9a3a'], grav: 9 });
    if (nom === 'coup_6' || fort) { poussiere(p.x, y, p.z, 7, 1.0, '#d8c6a0'); mottes(p.x, y, p.z, 4, 0.9); } else if (nom !== 'coup_5') poussiere(p.x, y, p.z, 4, 0.7, '#d8c6a0'); });
  secousse(fort || nom === 'coup_6' ? 0.1 : 0.07, 0.18); }
const estGeste = (cour, nom) => cour === nom || cour === EN_COURANT[nom];
function auChocSho(mo, nom, dans, g) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; if (combat === c0 && c0 && !c0.fin && mo.etat === 'actif' && mo.geste === g && animSho(mo) && estGeste(animSho(mo).cour, nom)) chocSho(mo, nom); return true; }); }

/* ---------------- SES COUPS ----------------
   La taille de haut en bas, les deux lames croisees, le revers de chaque cote, l'estoc, le sabre plante : jamais deux fois le meme */
const vifSho = (mo) => SHO.vif * (mo.enrage ? 1.25 : 1) * vitAnim(mo);
const choisirSho = (mo, an) => { const L = ['coup_1', 'coup_2', 'coup_3', 'coup_4', 'coup_5', 'coup_6'].filter((n) => n !== an.dernier.coup && n !== mo.avantW); mo.avantW = an.dernier.coup; return (an.dernier.coup = L[Math.floor(Math.random() * L.length)]); };
const libreSho = (G) => !G || G.lacheW || G.mob; /* (un sort lance en marchant laisse passer un coup ; il reprend ensuite) */
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!estSho(mo)) return at(mo, fam, frapper); const an = animSho(mo);
    if (!an || mo.elanW || !libreSho(mo.geste) || (mo.geste && mo.geste.mob && Math.abs(mo.geste.reste || 9) < 0.3)) { mo.elanW = null; frapper(); return; } /* (son elan est deja joue : la lame arrive maintenant ; ou bien c'est la pluie qui s'abat au meme instant) */
    const nom = mo.nomW || choisirSho(mo, an), a = jouerAnim(an, nom, 0.06), k = vifSho(mo), D = a.getClip().duration; mo.nomW = null; a.time = Math.max(0, SHO.impacts[nom] - 0.14 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(0.3, (D - a.time) / k - 0.14), coup: true, ti: 0.14, fam: 'coup' }; sillageEl(mo, nom); auChocSho(mo, nom, 0.14, mo.geste); frapper(); }; } /* (au contact, recharge deja prete : le coup part tout de suite, comme avant) */
function elanSho(mo, an, dt) {
  const vite = mo.cdW != null && mo.cdW > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdW - mo.cd) / dt)) : 1; mo.cdW = mo.cd;
  const G = mo.geste; if (G && ((G.coup && G.t > G.ti + 0.2) || G.fam === 'touche')) G.lacheW = true; /* (la fin d'un coup ou un sursaut laisse la place a la suite) */
  mo.elanceW = mo.arrete ? 0 : (mo.elanceW || 0) + dt; if (mo.elanW) { mo.elanW.t -= dt; if (mo.elanceW > 0.14 || mo.bloqueT > 0.36 || mo.elanW.t < -0.3) { if (G && G === mo.elanW.g) mo.geste = null; mo.elanW = null; } return true; }
  if (!libreSho(G) || mo.etat !== 'actif' || !mo.arrete || mo.bloqueT > 0 || !(mo.cd > 0) || !combat || combat.fin) return false;
  const reste = mo.cd / vite, k = vifSho(mo), nom = mo.nomW || (mo.nomW = choisirSho(mo, an)), ti = SHO.impacts[nom] / k; if (reste > ti || reste < 0.05) return false;
  if (G && G.mob && G.reste != null && G.reste > -0.05 && G.reste < reste + 0.25) return true; /* (ses lames s'abattent deja sur toi avec la pluie : ce geste-la sert de coup) */
  mo.nomW = null; const a = jouerAnim(an, nom, 0.14); if (!a) return false; a.time = Math.max(0, (ti - reste) * k); a.timeScale = k; mo.geste = { t: 0, d: Math.max(reste + 0.2, (a.getClip().duration - a.time) / k - 0.14), coup: true, ti: reste, fam: 'coup' }; mo.elanW = { t: reste, g: mo.geste }; sillageEl(mo, nom); auChocSho(mo, nom, reste, mo.geste); return true; }

/* ---------------- SES SORTS ----------------
   `dans` : quand l'instant fort du geste doit tomber. mob : il peut courir pendant ce geste (les jambes passent d'un double a l'autre, a la meme image). Un sort interrompu par un coup reprend ou il devrait en etre */
function jouerSho(mo, nom, dans, o) { const an = animSho(mo), mob = !!(o && o.mob), court = mob && (mo.vRW || 0) > 0.6, a = an && jouerAnim(an, court ? EN_COURANT[nom] : nom, (o && o.fondu) || 0.14); if (!a) return null; mo.elanW = null; const D = a.getClip().duration, t1 = SHO.impacts[nom], ts = Math.max(0.6, Math.min((o && o.max) || 1.6, t1 / Math.max(0.05, dans))), va = 1.05;
  a.time = Math.max(0, t1 - dans * ts); a.timeScale = ts; mo.geste = { t: 0, d: dans + Math.max(0.15, (D - t1) / va - 0.14), ts, fam: nom.slice(0, -2), nomW: nom, mob, sortW: !mob, reste: dans, va, court }; if (nom !== 'tir_1' && SHO.sillage[nom]) sillageEl(mo, nom); if (nom === 'pluie_1' || nom === 'royale_1') auChocSho(mo, nom, dans, mo.geste); return a; }
function suivreSho(mo, an, dt) { const L = mo.sortsW || (mo.sortsW = []); for (let i = L.length - 1; i >= 0; i--) if ((L[i].t -= dt) < 0) L.splice(i, 1);
  const g = mo.geste; if (g && g.mob) { g.reste -= dt; let a = an.A[an.cour]; const c = (mo.vRW || 0) > 0.6; if (c !== g.court && estGeste(an.cour, g.nomW) && (g.bascT = (g.bascT || 0) + dt) > 0.05) { g.court = c; g.bascT = 0; const t = a.time, s = a.timeScale; a = jouerAnim(an, c ? EN_COURANT[g.nomW] : g.nomW, 0.16); a.time = t; a.timeScale = s; } else if (c === g.court) g.bascT = 0; if (g.reste <= 0 && a && estGeste(an.cour, g.nomW)) a.timeScale = g.va; }
  else if (g && g.sortW && !g.apres && g.t >= g.reste) { g.apres = true; if (an.cour === g.nomW) an.A[an.cour].timeScale = g.va; } }
/* le sort qui attend son tour (il frappait quand la pluie a commence) : il prend le geste en route s'il reste le temps de le voir */
function reprendreSho(mo) { const G = mo.geste; if (G && !G.lacheW && !(G.mob && G.nomW === 'tir_1' && G.reste < -0.05)) return; const L = (mo.sortsW || []).filter((q) => q.t > 0.4).sort((a, b) => a.t - b.t)[0]; if (L && mo.etat === 'actif' && !(mo.bloqueT > 0.4)) jouerSho(mo, L.nom, L.t, { mob: true, max: 1.5, fondu: 0.18 }); }
const demander = (mo, nom, dans) => { (mo.sortsW = mo.sortsW || []).push({ nom, t: dans }); reprendreSho(mo); };
const CAPS_SHO = {}, masque = (mo, f) => { const g = mo.geste, cache = g && (g.mob || (g.coup && g.t > 0.5)); if (cache) mo.geste = null; try { return f(); } finally { if (cache && !mo.geste) mo.geste = g; } }; /* (l'ancien n'avait pas de geste pendant ces sorts, et ses coups duraient une demi-seconde : sa cadence de tir ne change pas) */
{ const envelopper = (cle, cap, f2) => { const i = CAPACITES.indexOf(cap); if (i < 0) return; const f = CAPACITES[i]; CAPS_SHO[cle] = CAPACITES[i] = function (mo, ctx) { if (!estSho(mo)) return f.apply(this, arguments); return f2(mo, ctx, () => f.apply(this, arguments)); }; };
  envelopper('tir', capTirLoin, (mo, ctx, f) => { const T0 = mo.d.tirLoin, an = animSho(mo), g = mo.geste, k = 1.1; masque(mo, f);
    if (g && g.nomW === 'tir_1' && !g.parti && g.reste > 0.1 && (mo.tirLoinT || 0) < T0.cadence * 0.6 && mo.geste === g) { mo.geste = null; return; } /* (tu es revenu au contact : il ne lance plus) */
    if (an && !mo.geste && mo.tirLoinT > T0.cadence - SHO.impacts.tir_1 / k && mo.tirLoinT < T0.cadence && mo.etat === 'actif') jouerSho(mo, 'tir_1', Math.max(0.05, T0.cadence - mo.tirLoinT), { mob: true, max: 1.8, fondu: 0.1 }); }); /* (l'elan part avant : la cawotte quitte sa lame a l'instant ou elle partait) */
  envelopper('pluie', capPluie, (mo, ctx, f) => { const c = combat, n = (c.dangers || []).length; mo.pluieT0 = mo.pluieT; f(); if (mo.pluieT === 0 && (c.dangers || []).length > n) demander(mo, 'pluie_1', ESQUIVE.pluie || 1.39); });
  envelopper('royale', capCawotteRoyale, (mo, ctx, f) => { const v = mo.royVise; f(); if (mo.royVise && mo.royVise !== v) demander(mo, 'royale_1', 1.69); }); }
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!estSho(mo)) return gs(mo, fam, dans); if (fam !== 'rugir') return; /* (la pluie : son geste est cale par sa capacite, juste au-dessus) */ mo.geste = null; mo.elanW = null; jouerSho(mo, 'rugir_2', 0.72); }; /* (l'appel de ses Wabbits : la lame au ciel, puis pointee devant lui quand ils sortent de terre) */
  /* son cri d'arrivee, et sa rage : le meme temps d'arret que l'ancien modele (1,3 s) */
  const gg = geste; geste = function (mo, fam, bloque, choisi, tsMax) { if (!estSho(mo) || fam !== 'rugir') return gg(mo, fam, bloque, choisi, tsMax); const a = jouerAnim(animSho(mo), 'rugir_1', 0.15); if (!a) return 0; const D = a.getClip().duration, ts = 1.15, d = D / ts; a.timeScale = ts; mo.elanW = null; mo.geste = { t: 0, d: d - 0.14, ts, fam, sortW: true, reste: 9, va: ts }; if (bloque) mo.bloqueT = Math.max(mo.bloqueT || 0, 1.3 / vif(mo)); return d; };
  /* un coup recu : pendant un sort il le finit sans sursaut visible, avec le meme petit arret qu'avant */
  const rs = reactionSquelette; reactionSquelette = function (mo) { const g = mo && mo.geste; if (!estSho(mo) || !g || !(g.mob || (g.coup && g.t > 0.5))) return rs(mo); if (mo.reactT > 0 || mo.etat !== 'actif') return; mo.reactT = 6; mo.bloqueT = Math.max(mo.bloqueT || 0, 0.35); };
  const ms = mainSquelette; mainSquelette = function (mo) { return estSho(mo) ? boutLame(mo, 'G', 0.6) || ms(mo) : ms(mo); }; } /* (la cawotte part de son sabre gauche) */

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (!estSho(mo)) return mj(mo, v, dt); const an = animSho(mo), px = mo.xW == null ? mo.x : mo.xW, pz = mo.zW == null ? mo.z : mo.zW; if (dt > 0) mo.vRW = Math.min(12, (mo.vRW || 0) * 0.6 + Math.hypot(mo.x - px, mo.z - pz) / dt * 0.4); mo.xW = mo.x; mo.zW = mo.z; /* (vRW : sa vraie vitesse au sol, mesuree) */ if (v > 0.05) { mo.vW = v; mo.vWT = 0.14; } else if ((mo.vWT = (mo.vWT || 0) - dt) > 0 && !(mo.bloqueT > 0)) v = mo.vW; /* (quand tu recules au bord de sa portee, il s'arrete et repart d'une image a l'autre : sa course ne recommence pas a chaque fois) */
    if (mo.geste && mo.geste.sortW && !(mo.bloqueT > 0) && (mo.vRW || 0) > 0.6) mo.geste = null; if (an) { suivreSho(mo, an, dt); if (!elanSho(mo, an, dt)) reprendreSho(mo); } const r = mj(mo, v, dt); if (!an) return r;
    const P = PAS_SHO[an.cour], a = P && an.A[an.cour]; if (P && a && combat && mo.etat === 'actif') { const u = (a.time / a.getClip().duration) % 1, u0 = mo.pasW; mo.pasW = u; if (u0 != null && Math.abs(u - u0) > 1e-5) for (const [q, c] of P) if (u >= u0 ? u0 < q && q <= u : q > u0 || q <= u) { const o = mo.m.getObjectByName('pied' + c); if (o) { const p = o.getWorldPosition(new T.Vector3()); poussiere(p.x, solA(p.x, p.z), p.z, 2, fw(mo) === WAP ? 0.35 : 0.6, '#d8c6a0'); if (fw(mo) !== WAP) secousse(0.02, 0.09); } } } else mo.pasW = null; /* (chacun de ses pas pese) */
    return r; }; }
window.COLO_WABBIT = { SHO, WAP, petit: (mo) => estSho(mo) && fw(mo) === WAP, charger: chargerSho, est: estSho, jouer: jouerSho, boutLame, caps: CAPS_SHO };
}
