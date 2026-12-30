'use strict';
/* LA MANETTE ET LES TOUCHES DES SORTS (21/11/2026, « tu penses qu'on peut mettre un mode manette Xbox sur le jeu ? », puis « ouais, meme logique que sur tel »,
   et « pour les spells, tu peux mettre sur des boutons qu'on peut parametrer aussi dans les Options en fonction de si on choisit souris / manette », Mathieu).
   - Une manette Xbox (ou toute manette reconnue par le navigateur, en USB ou en Bluetooth, PC comme telephone Android), en combat, comme les commandes au doigt :
     le stick gauche fait marcher le perso (le meme joystick que le telephone : 10 % moins vite, JOYSTICK_LENT ; le Iop va seul au contact quand on le lache) ;
     un bouton de sort appuye puis lache : le sort part tout seul (visee automatique, recharge +15 %, RECHARGE_AUTO_DOIGT) ; garde-le appuye et vise au stick
     droit : le cercle suit le stick, il part au lacher, sans malus ; LT annule la visee ; le stick droit tourne et incline la camera hors visee ; LB et RB font un
     quart de tour ; View remet la camera de depart ; Menu met en pause.
   - Hors combat (21/11/2026, « fais toutes les autres etapes, pas que le boss de l'ile a la manette », Mathieu) : sur la ferme, le stick gauche fait marcher le
     perso (a sa vitesse normale), un cadre dore montre la case devant lui et A y agit comme le clic droit (labourer, planter, recolter, ouvrir un batiment, caresser
     le gardien, chasser le voleur) ; B termine l'amenagement ; Y passe sur les boutons du jeu (la barre du bas, Options, la vitesse...) ; X sort un curseur, pour
     tout le reste (un terrain a acheter, la montgolfiere, le Casino) : le stick gauche le bouge, A agit (clic droit), Y deplace (clic gauche), B le range.
     Dans toutes les fenetres (et l'accueil, la pause, les lecons de Pepito, la simu VSA) : la croix ou le stick gauche passent d'un bouton a l'autre, A clique,
     B ferme, le stick droit fait defiler, LB et RB changent d'onglet.
   - Les touches des quatre sorts (le sort de classe, l'ulti, la 1re et la 2e legendaire) se reglent dans Options > Commandes, au clavier pour « Souris et clavier »
     et aux boutons pour « Manette ». Les touches restent dans ce navigateur.
   - Le passage de l'un a l'autre est automatique (21/11/2026, « ca peut detecter automatiquement quand on a branche une manette ? », puis « ouais fais ca »,
     Mathieu) : un bouton ou un stick de la manette, et le jeu passe a la manette ; un clic, un doigt ou une touche du clavier, et il revient a la souris et au
     clavier (les libelles des sorts suivent). Le navigateur ne montre une manette qu'apres un premier appui sur l'un de ses boutons : c'est cet appui qui la
     fait reconnaitre. Les onglets de la fenetre Commandes ne choisissent plus le mode : ils montrent les touches de l'un ou de l'autre.
   - LT et RT reculent et avancent la camera (21/11/2026, « a la manette, on peut mettre le recul et reavancer la cam avec les gachettes arriere LT RT ? »,
     Mathieu), comme la molette, plus ou moins vite selon l'appui ; en visee, LT annule toujours le sort. Ni l'une ni l'autre ne se donne a un sort. Les touches de la camera et de la pause ne bougent pas. */
const CMD_CLE = 'ferme-commandes';
const CMD_DEFAUT = { mode: 'souris', clavier: { sort: ['Digit1', '1'], ulti: ['Digit2', '2'], leg3: ['Digit3', '3'], leg4: ['Digit4', '4'] }, manette: { sort: 0, ulti: 1, leg3: 2, leg4: 3, potion: 12 }, /* (potion : la potion de soin du labo, la croix vers le haut, 03/12/2026) */
  jeu: 'clic', visee: 'auto', aideContact: false, preset: 'aerf', zqsd: { sort: ['KeyQ', ''], ulti: ['KeyE', ''], leg3: ['KeyR', ''], leg4: ['KeyF', ''] } }; /* (jeu, visee, preset, zqsd : le jeu au clavier, 24d-clavier.js, 02/12/2026 ; un libelle vide se lit sur le clavier du joueur) */
const CMD_ACTIONS = [['sort', 'Le sort de classe'], ['ulti', 'L\'ulti'], ['leg3', 'La 1re légendaire'], ['leg4', 'La 2e légendaire']];
const NOMS_BOUTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Stick G', 'Stick D', '↑', '↓', '←', '→'];
const TOUCHES_RESERVEES = ['KeyQ', 'KeyE', 'KeyR', 'KeyW', 'KeyS', 'KeyP', 'Space', 'Escape', 'Enter', 'Tab'], BOUTONS_RESERVES = [4, 5, 6, 7, 8, 9]; /* (la camera, la pause, l'annulation ; RT avance la camera depuis le 21/11/2026) */
const commandesJeu = (() => { let c = null; try { c = JSON.parse(localStorage.getItem(CMD_CLE) || 'null'); } catch (e) { c = null; }
  const d = JSON.parse(JSON.stringify(CMD_DEFAUT)); if (!c) return Object.assign(d, { choisi: false, jeuChoisi: false });
  return { mode: c.mode === 'manette' ? 'manette' : 'souris', clavier: Object.assign(d.clavier, c.clavier || {}), manette: Object.assign(d.manette, c.manette || {}), choisi: true,
    jeu: c.jeu === 'clavier' ? 'clavier' : 'clic', jeuChoisi: c.jeuChoisi != null ? !!c.jeuChoisi : c.jeu === 'clavier', /* (jeuChoisi : la facon de jouer choisie a la main dans les Options, 07/12/2026 ; un reglage d'avant : « au clavier » etait forcement un choix) */ visee: c.visee === 'souris' ? 'souris' : 'auto', aideContact: c.aideContact === true, /* (le Iop va seul au contact au clavier : une option, eteinte tant qu'on ne l'a pas allumee, 09/12/2026) */ preset: c.preset === 'chiffres' ? 'chiffres' : 'aerf', zqsd: Object.assign(d.zqsd, c.zqsd || {}), touches: c.touches && typeof c.touches === 'object' ? c.touches : {} }; })(); /* (touches : la camera, la pause, la marche, 24e-touches.js, 02/12/2026) */
commandesJeu.mode = 'souris'; /* (au chargement : le navigateur ne montre une manette qu'au premier appui sur l'un de ses boutons, et c'est cet appui qui fait basculer) */
CMD_ACTIONS.forEach(([a]) => { if (BOUTONS_RESERVES.includes(commandesJeu.manette[a])) commandesJeu.manette[a] = CMD_DEFAUT.manette[a]; });
{ const M = commandesJeu.manette, pris = (i) => CMD_ACTIONS.some(([a]) => M[a] === i); if (M.potion == null || BOUTONS_RESERVES.includes(M.potion) || pris(M.potion)) { const libre = [12, 13, 14, 15, 10, 11].find((i) => !pris(i)); M.potion = libre == null ? 12 : libre; } } /* (03/12/2026 : la potion du labo ; si un sort a deja ce bouton, le premier libre de la croix ou des sticks) */
function cmdSauver() { commandesJeu.choisi = true; try { localStorage.setItem(CMD_CLE, JSON.stringify({ mode: commandesJeu.mode, clavier: commandesJeu.clavier, manette: commandesJeu.manette, jeu: commandesJeu.jeu, jeuChoisi: !!commandesJeu.jeuChoisi, visee: commandesJeu.visee, aideContact: !!commandesJeu.aideContact, preset: commandesJeu.preset, zqsd: commandesJeu.zqsd, touches: commandesJeu.touches || {} })); } catch (e) { /* rien */ } majToucheSorts(); }
/* LE CLAVIER PAR DEFAUT POUR UN NOUVEAU JOUEUR (07/12/2026, « on mettrait pas le clavier en mode par défaut plutôt que la souris d'ailleurs ? », puis au formulaire
   « Nouveaux joueurs », Mathieu) : un perso qui debute (tuto jamais vu, niveau < 5) joue au clavier, et le tuto lui explique les touches (32-tuto.js) ; un perso
   deja en route garde le jeu au clic, rien ne bouge chez lui. Le reglage suit le perso (S_.cmdDefaut, range une fois pour toutes dans sa sauvegarde) ; un choix
   fait a la main dans Options > Commandes passe toujours devant (commandesJeu.jeuChoisi, dans ce navigateur). Au doigt, rien ne change. */
function cmdJeuDefaut() {
  if (!S_) return;
  if (S_.cmdDefaut !== 'clavier' && S_.cmdDefaut !== 'clic') S_.cmdDefaut = !S_.tuto && !S_.tutoEtape && niveau(S_.xp) < 5 ? 'clavier' : 'clic';
  if (commandesJeu.jeuChoisi) return;
  const v = S_.cmdDefaut === 'clavier' && !matchMedia('(pointer: coarse)').matches ? 'clavier' : 'clic';
  if (v !== commandesJeu.jeu) { commandesJeu.jeu = v; majToucheSorts(); }
}
const mnPad = () => { let L = []; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { L = []; } for (const p of L || []) if (p && p.connected) return p; return null; };
const manetteEnJeu = () => commandesJeu.mode === 'manette' && !!mnPad();
/* les libelles des touches, sur les boutons de sort (data-touche, css : le petit rond) */
const cmdClavier = () => (commandesJeu.jeu === 'clavier' && typeof clvPermis === 'function' && clvPermis() ? commandesJeu.zqsd : commandesJeu.clavier); /* (les touches des sorts : celles du jeu au clic, ou celles du jeu au clavier, 24d-clavier.js) */
const libelleTouche = (a, m) => { if ((m || commandesJeu.mode) === 'manette') return NOMS_BOUTONS[commandesJeu.manette[a]] || '?'; const k = cmdClavier()[a] || []; return k[1] || (k[0] && typeof libelleCode === 'function' ? libelleCode(k[0]) : '') || '?'; };
function majToucheSorts() {
  const co = !!(typeof combat !== 'undefined' && combat && legDe('coiffe')), r = (id) => document.getElementById(id), lt = (a) => { const t = libelleTouche(a); return typeof tchCourt === 'function' ? tchCourt(t) : t; }; /* (un bouton de souris : son nom court, 24e-touches.js) */
  if (r('sort-rond')) r('sort-rond').dataset.touche = lt('sort'); if (r('ulti-rond')) r('ulti-rond').dataset.touche = lt('ulti');
  if (r('leg-coiffe-rond')) r('leg-coiffe-rond').dataset.touche = lt('leg3'); if (r('leg-arme-rond')) r('leg-arme-rond').dataset.touche = lt(co ? 'leg4' : 'leg3');
  CMD_ACTIONS.forEach(([a]) => { const m = /^b(\d+)$/.exec(a); if (m && r('base' + m[1] + '-rond')) r('base' + m[1] + '-rond').dataset.touche = lt(a); }); /* (les sorts de base) */
  document.body.classList.toggle('mode-manette', commandesJeu.mode === 'manette');
}
/* le clavier : la touche reglee (et son double du pave numerique pour les chiffres) */
const LANCER_ACTION = { sort: () => lancerSort(), ulti: () => lancerUlti(), leg3: () => legTouche(3), leg4: () => legTouche(4), b30: () => armerSort('b30'), b60: () => armerSort('b60'), b90: () => armerSort('b90') }; /* (b30, b60, b90 : les sorts de base, actions ajoutees a CMD_ACTIONS avec la refonte des persos, 29zzz-sorts-base.js) */
function actionTouche(code) { /* (dans les deux modes : le clavier reste branche avec la manette) */
  const clav = typeof clvOn === 'function' && clvOn(), K = cmdClavier();
  for (const [a] of CMD_ACTIONS) { const k = (K[a] || [])[0]; if (k && (k === code || (/^Digit\d$/.test(k) && code === 'Numpad' + k.slice(5)))) return clav ? () => clvAppui(a) : LANCER_ACTION[a]; } /* (au clavier : le sort part a l'appui, comme a la manette) */
  return null;
}
/* ---------- la manette en combat ---------- */
const mnEtat = { avant: [], vise: null, t: performance.now(), annonce: false };
const cleAction = (a) => (a === 'sort' ? 'sort' : a === 'ulti' ? 'ulti' : /^b\d+$/.test(a) ? a /* (les sorts de base, 29zzz-sorts-base.js) */ : typeof empTouche === 'function' ? empTouche(a === 'leg3' ? 3 : 4) : null);
function cmdBascule(m) { /* le mode suit la derniere chose touchee : la manette, ou la souris et le clavier */
  if (commandesJeu.mode === m) return; commandesJeu.mode = m; cmdSauver();
  if (m !== 'manette') { mnHorsJeu(); if (mnEtat.vise) mnLacherVisee(true); if (dg.joy && dg.joy.id === 'manette') dg.joy = null; }
  if (typeof modaleOuverte !== 'undefined' && modaleOuverte === 'options') cmdOptions(); /* (la ligne Commandes des Options suit) */
}
function mnHorsJeu() { if (!(typeof clvOn === 'function' && clvOn())) { if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); } /* (au clavier, la marche et le cadre dore sont tenus par 24d-clavier.js) */ mnCurseur(false); mnFocus(null); mnEtat.hud = false; mnEtat.couche = null; }
function mnLacherVisee(sansTir) { /* le bouton du sort lache : le cercle vise au stick droit part tel quel ; sinon, visee automatique (+15 % de recharge) */
  const V = mnEtat.vise; mnEtat.vise = null; if (!V || sansTir || !visee || visee.bouton !== V.cle) return;
  if (V.max >= 0.25 && visee.point) { tirerVisee(visee.point); return; }
  const p = dgPointAuto(visee); if (!p) { annulerVisee(); return; } visee.point = p; const B = BOUTONS_SORT[V.cle], c = combat, avant = c && B ? c[B.cd] || 0 : 0; tirerVisee(p);
  if (c && B && (c[B.cd] || 0) > avant) { c[B.cd] *= RECHARGE_AUTO_DOIGT; (c.cdMaxDoigt = c.cdMaxDoigt || {})[B.cd] = c[B.cd]; }
}
function mnMaj(dt) {
  const p = mnPad(); if (!p) { if (mnEtat.vise) mnEtat.vise = null; mnHorsJeu(); return; }
  const B = p.buttons.map((b) => !!(b && (b.pressed || b.value > 0.5))), prec = mnEtat.avant, appui = (i) => B[i] && !prec[i], lache = (i) => !B[i] && prec[i]; mnEtat.avant = B; /* (l'etat d'avant, garde a part : sinon aucun appui n'etait vu) */
  const Ax = p.axes.map((v) => v || 0), Ax0 = mnEtat.axesAvant || Ax; mnEtat.axesAvant = Ax;
  if (mnEtat.capture && mnEtat.capture.manette) { const i = B.findIndex((b, k) => b && !mnEtat.capture.avant[k]); mnEtat.capture.avant = B; if (i >= 0) cmdCapturer(i); return; } /* (Options > Commandes : un bouton a regler) */
  /* la bascule automatique : un bouton qu'on enfonce, ou un stick qu'on pousse (un stick qui part du centre, pas un axe qui reste penche au repos sur certaines manettes) */
  const touche = B.some((b, i) => b && !prec[i]) || Ax.some((v, i) => Math.abs(v) > 0.5 && Math.abs(Ax0[i] || 0) < 0.5);
  if (commandesJeu.mode !== 'manette') { if (!touche || mnEtat.capture) { mnHorsJeu(); return; } cmdBascule('manette'); }
  if (!mnEtat.annonce) { mnEtat.annonce = true; if (typeof toast === 'function') toast('Manette : stick gauche pour marcher, A pour agir sur la case devant toi, Y pour les boutons du jeu, X pour le curseur ; en combat, ' + ['sort', 'ulti', 'leg3', 'leg4'].map((a) => libelleTouche(a)).join(', ') + ' pour les sorts. Un clic ou le clavier te remet à la souris. Options > Commandes pour régler.'); }
  if (appui(9) && typeof mettrePause === 'function' && !(typeof lecon !== 'undefined' && lecon.ouverte)) mettrePause(!enPause);
  const ax = (i) => { const v = p.axes[i] || 0; return Math.abs(v) < 0.12 ? 0 : v; }, lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3);
  const gach = (i) => { const b = p.buttons[i], v = b ? (b.value || (b.pressed ? 1 : 0)) : 0; return v < 0.1 ? 0 : v; }; mnEtat.gach = [gach(6), gach(7)]; /* (LT, RT : la camera recule, avance) */
  /* hors combat, le cadre et le bouton entoure ne se montrent que si la manette a servi depuis 90 s (un joueur a la souris, manette branchee, ne les voit pas) ;
     la premiere pression apres un repos ne fait que les reveiller */
  const tm = performance.now(), dormait = tm - (mnEtat.actif == null ? -1e9 : mnEtat.actif) > 90000; if (B.some(Boolean) || p.axes.some((v) => Math.abs(v || 0) > 0.3)) mnEtat.actif = tm;
  const couche = mnCouche();
  if (couche) { if (dg.joy && dg.joy.id === 'manette') dg.joy = null; if (mnEtat.vise) mnLacherVisee(true); mnStopMarche(); mnCurseur(false); mnCadreVu(false); if (dormait) { mnFocus(null); mnEtat.couche = null; return; } mnFenetre(couche, B, appui, lx, ly, ry, dt); return; }
  mnFocus(null); mnEtat.couche = null;
  if (typeof manettePeche === 'function' && manettePeche(appui, lache)) { mnStopMarche(); mnCurseur(false); mnCadreVu(false); return; } /* (la peche a la manette, 14h-peche.js) */
  const enCombat = !!(combat && !combat.fin && paysanMesh && lieu !== 'casino' && lieu !== 'cabane' && lieu !== 'dedans' && !enPause && !enAccueil);
  if (!enCombat) { if (dg.joy && dg.joy.id === 'manette') dg.joy = null; if (mnEtat.vise) mnLacherVisee(true); if (dormait) { mnStopMarche(); mnCurseur(false); mnCadreVu(false); mnEtat.hud = false; return; } mnFerme(dt, B, appui, lx, ly, rx, ry); return; }
  mnStopMarche(); mnCurseur(false); mnCadreVu(false); mnEtat.hud = false;
  /* marcher : le joystick du telephone */
  const n = Math.min(1, Math.hypot(lx, ly));
  if (n >= 0.22) dg.joy = { id: 'manette', ox: 0, oy: 0, vx: lx / (n || 1), vy: ly / (n || 1), n }; else if (dg.joy && dg.joy.id === 'manette') dg.joy = null;
  if (!dg.on) dgMarcher(); /* (au telephone, dgMaj le fait deja) */
  /* les sorts */
  CMD_ACTIONS.forEach(([a]) => { const i = commandesJeu.manette[a]; if (i == null) return;
    if (appui(i) && !mnEtat.vise) { const cle = cleAction(a); if (!cle) return; const v = dgArmer(cle); if (v && v !== 'instant') mnEtat.vise = { cle, action: a, max: 0 }; }
    else if (lache(i) && mnEtat.vise && mnEtat.vise.action === a) mnLacherVisee(false); });
  { const iP = commandesJeu.manette.potion; if (iP != null && appui(iP) && !mnEtat.vise && combat.genre === 'donjon' && typeof boirePotionLabo === 'function') boirePotionLabo(); else if (iP != null && appui(iP) && !mnEtat.vise && combat.genre === 'repaire') boirePotionRp(); } /* (la potion de soin du labo, 03/12/2026) */
  if (mnEtat.vise) {
    if (appui(6)) { mnLacherVisee(true); annulerVisee(); return; } /* (LT : annuler) */
    if (!visee) { mnEtat.vise = null; return; }
    const nr = Math.min(1, Math.hypot(rx, ry)); mnEtat.vise.max = Math.max(mnEtat.vise.max, nr); const q = nr >= 0.25 ? dgPointGlisse(visee, rx, ry) : dgPointAuto(visee); if (q) visee.point = q;
    return; }
  mnCamera(dt, rx, ry, appui);
}
function mnCamera(dt, rx, ry, appui) { /* la camera : le stick droit, LB et RB, View */
  if (Math.abs(rx) > 0.25) tournerCamera(rx * dt * 2.4);
  if (Math.abs(ry) > 0.35) inclinerCamera(-ry * dt * 0.9);
  const base = angleVise != null ? angleVise : angleCam;
  if (appui(4)) tournerCameraVers(base - Math.PI / 2); else if (appui(5)) tournerCameraVers(base + Math.PI / 2);
  if (appui(8)) { tournerCameraVers(ANGLE_DEPART + Math.round((angleCam - ANGLE_DEPART) / (2 * Math.PI)) * 2 * Math.PI); inclinerCameraVers(ELEV_DEPART); }
  const [lt, rt] = mnEtat.gach || [0, 0]; /* LT recule, RT avance (comme la molette : environ trois crans par seconde, appui a fond) */
  if (lt || rt) { zoom = borne(zoom * Math.exp((rt - lt) * dt * 1.1), lieu === 'casino' ? 0.42 : ZOOM_MIN, ZOOM_MAX); cadrer(); }
}
/* ---------- la manette hors combat : la ferme ---------- */
function mnStopMarche() { if (!mnEtat.marche) return; mnEtat.marche = false; if (!combat) { chemin = []; arrivee = null; } if (paysanMesh && mnEtat.dir != null) paysanMesh.userData.angle = mnEtat.dir; }
const mnAngle = () => (mnEtat.dir != null ? mnEtat.dir : paysanMesh.userData.angle != null ? paysanMesh.userData.angle : paysanMesh.rotation.y);
function mnLibre(x0, z0, x, z) { /* sur la ferme : jusqu'ou il marche en ligne droite, a 0,3 d'un champ ou d'un batiment (il peut longer un champ) ; ailleurs, le sol du lieu */
  return lieu !== 'ferme' || combat ? dgLibre(x0, z0, x, z) : fermeLibre(x0, z0, x, z);
}
function fermeLibre(x0, z0, x, z) { /* (la meme regle en vague, au joystick, au clavier et a la manette : dgLibre, 24b-doigt.js) */
  const L = Math.hypot(x - x0, z - z0); if (L < 0.01) return { x: x0, z: z0 }; const ux = (x - x0) / L, uz = (z - z0) / L; let ok = 0, prec = caseSous(x0, z0), dehors = !!(prec && praticable(prec));
  for (let t = 0.2; t < L + 0.1; t += 0.2) { const tt = Math.min(t, L), qx = x0 + ux * tt, qz = z0 + uz * tt, c = caseSous(qx, qz), d = caseSous(qx + ux * 0.3, qz + uz * 0.3);
    if (!dehors) { if (!c) break; if (praticable(c)) dehors = true; prec = c; ok = tt; continue; } /* (02/12/2026 : au chargement, le perso se tient sur la case du chateau, ou l'on ne marche pas : il en sort tout droit, au stick comme au clavier ; avant, il restait bloque jusqu'au premier clic) */
    const pq = surPonton(qx, qz), pd = surPonton(qx + ux * 0.3, qz + uz * 0.3); /* (09/12/2026, « fais en sorte qu'on puisse aller au bout du ponton », Mathieu : les planches de la cabane du pecheur debordent sur une case de la mare ; on y marche jusqu'a leur bord) */
    if (!pq && (!c || !praticable(c))) break; if (!pd && !pq && (!d || !praticable(d))) break; /* (sur les planches, la marge de 0,3 est deja dans leur bord) */ if (!pq && prec && c !== prec && !voisins(prec).includes(c) && !coinLibre(prec, c)) break; prec = c; ok = tt; }
  return { x: x0 + ux * ok, z: z0 + uz * ok };
}
function mnMarcher(lx, ly) { /* le stick gauche, comme le joystick du telephone en combat, mais a la vitesse normale et sans glisser loin : pousse vers un champ, il s'arrete et le regarde */
  const n = Math.min(1, Math.hypot(lx, ly)), P = paysanMesh.position, u = paysanMesh.userData;
  if (n < 0.22) { mnStopMarche(); return; }
  const a = angleCam, drx = Math.sin(a), drz = -Math.cos(a), avx = -Math.cos(a), avz = -Math.sin(a), vx = lx / n, vy = ly / n, wx = drx * vx - avx * vy, wz = drz * vx - avz * vy, L = 1.6;
  mnEtat.dir = Math.atan2(wx, wz);
  if (!mnEtat.marche) { arrivee = null; fileActions.length = 0; document.querySelectorAll('.bulle.file').forEach((e) => e.classList.remove('file')); u.chasse = null; } /* (le joueur reprend la main : la file d'actions s'arrete) */
  let best = null;
  for (const r of [0, 0.4, -0.4]) { const cs = Math.cos(r), sn = Math.sin(r), dx = wx * cs - wz * sn, dz = wx * sn + wz * cs, f = mnLibre(P.x, P.z, P.x + dx * L, P.z + dz * L), g = Math.hypot(f.x - P.x, f.z - P.z) * Math.cos(r);
    if (!best || g > best.g) best = { x: f.x, z: f.z, g }; if (r === 0 && g > L * 0.6) break; }
  if (!best || best.g < 0.25) { if (mnEtat.marche) { mnEtat.marche = false; chemin = []; } u.angle = mnEtat.dir; return; } /* (bloque : il se tourne vers la ou l'on pousse, la case devant lui est visee) */
  const ici = caseSous(P.x, P.z); if (ici && praticable(ici)) u.cellule = ici;
  chemin = [{ c: caseIci(best.x, best.z) || u.cellule, x: best.x, z: best.z }]; mnEtat.marche = true;
}
function mnCaseVisee() { /* la case devant le perso (pas celle ou il se tient) */
  if (!paysanMesh || !S_ || lieu !== 'ferme') return null; const P = paysanMesh.position, a = mnAngle(), ici = caseSous(P.x, P.z);
  for (const d of [S * 0.7, S * 1.1]) { const c = caseSous(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d); if (c && c !== ici) return c; }
  return null;
}
let mnCadre = null;
function mnCadreVu(c) { /* le cadre dore sur la case visee (le batiment entier s'il en fait plusieurs) */
  if (!c) { if (mnCadre) mnCadre.visible = false; return; }
  if (!mnCadre) { mnCadre = new T.Group(); const mat = new T.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false });
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.renderOrder = 998; m.raycast = () => {}; mnCadre.add(m); } /* (jamais touche par un clic) */
    mnCadre.userData.mat = mat; scene.add(mnCadre); }
  const L = blocDe(c).map(posCase), x0 = Math.min(...L.map((q) => q.x)) - S / 2 + 0.12, x1 = Math.max(...L.map((q) => q.x)) + S / 2 - 0.12, z0 = Math.min(...L.map((q) => q.z)) - S / 2 + 0.12, z1 = Math.max(...L.map((q) => q.z)) + S / 2 - 0.12, e = 0.1, W = x1 - x0, H = z1 - z0;
  const [a, b, g, d] = mnCadre.children; a.scale.set(W, e, 1); a.position.set(0, 0, -H / 2); b.scale.set(W, e, 1); b.position.set(0, 0, H / 2); g.scale.set(e, H, 1); g.position.set(-W / 2, 0, 0); d.scale.set(e, H, 1); d.position.set(W / 2, 0, 0);
  mnCadre.position.set((x0 + x1) / 2, 0.06, (z0 + z1) / 2); mnCadre.userData.mat.opacity = 0.65 + 0.3 * Math.sin(performance.now() / 160); mnCadre.visible = true;
}
function mnEcran(x, y, z) { const v = new T.Vector3(x, y, z).project(camera), r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
function mnClic(x, y, bouton) { /* un vrai clic (droit : agir ; gauche : se deplacer) a l'endroit du curseur, avec tout ce que fait la souris */
  const el = document.elementFromPoint(x, y); if (!el) return;
  if (el !== canvas) { const c = el.closest('button, a[href], [data-cible], .bulle, [role="button"]') || el; if (bouton === 2 && c.closest('#bulles')) { c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y })); return; } c.click(); return; }
  const o = { clientX: x, clientY: y, button: bouton, buttons: bouton === 2 ? 2 : 1, pointerType: 'mouse', isPrimary: true, pointerId: 1, bubbles: true, cancelable: true };
  canvas.dispatchEvent(new PointerEvent('pointerdown', o)); canvas.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, o, { buttons: 0 })));
}
function mnAgir() { /* A sur la ferme : comme un clic droit sur la case devant le perso */
  const P = paysanMesh.position, u = paysanMesh.userData, a = mnAngle(), ax = P.x + Math.sin(a) * S * 0.8, az = P.z + Math.cos(a) * S * 0.8; u.chasse = null;
  if (!mode) {
    if (typeof voleurCiblable === 'function' && voleurCiblable() && voleur.m && Math.hypot(voleur.m.position.x - P.x, voleur.m.position.z - P.z) < 4) { attaquerVoleur(); return; }
    if (typeof gard !== 'undefined' && gard && gard.x != null && Math.hypot(gard.x - ax, gard.z - az) < 1.3) { caresserGardien(); return; }
  }
  const c = mnCaseVisee();
  if (c && !mode) { S_.clicsDroits = (S_.clicsDroits || 0) + 1; ACTIONS.toucherCase(c.id); sauver(); return; }
  /* sans case (un terrain a acheter, une friche, la montgolfiere) ou en amenageant : le clic droit la ou il regarde */
  const q = c ? posCase(c) : { x: P.x + Math.sin(a) * S * 1.2, z: P.z + Math.cos(a) * S * 1.2 }, e = mnEcran(q.x, 0.3, q.z); mnClic(e.x, e.y, 2);
}
function mnCurseur(oui) { /* X : le curseur, pour tout ce que la case devant le perso ne touche pas */
  let el = document.getElementById('mn-curseur');
  if (!oui) { if (mnEtat.cur) { mnEtat.cur = null; if (el) el.hidden = true; } return; }
  if (!el) { el = document.createElement('div'); el.id = 'mn-curseur'; el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5l15 9.2-6.6 1.3 3.9 7.4-2.7 1.4-3.9-7.4L4 19.2z" fill="#ffd24a" stroke="#1d1e22" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(el); }
  if (!mnEtat.cur) { const q = paysanMesh ? mnEcran(paysanMesh.position.x, 1, paysanMesh.position.z) : { x: innerWidth / 2, y: innerHeight / 2 }; mnEtat.cur = { x: Math.max(10, Math.min(innerWidth - 10, q.x)), y: Math.max(10, Math.min(innerHeight - 10, q.y)), t: 0 }; }
  el.hidden = false; el.style.transform = 'translate(' + Math.round(mnEtat.cur.x) + 'px,' + Math.round(mnEtat.cur.y) + 'px)';
}
function mnFerme(dt, B, appui, lx, ly, rx, ry) {
  const ok = !!(paysanMesh && S_ && S_.perso && !enAccueil && !enPause && !(typeof peche !== 'undefined' && peche && peche.etat !== 'marche'));
  if (!ok) { mnStopMarche(); mnCurseur(false); mnCadreVu(false); return; }
  const libre = lieu === 'cabane', clicG = libre || lieu === 'casino'; /* (la cabane du pecheur se joue au curseur : elle a ses propres chemins ; le Casino se joue au stick depuis le 19/12/2026, son curseur (X) clique comme la souris) */
  if (appui(2) && !libre) { if (mnEtat.cur) mnCurseur(false); else { mnStopMarche(); mnCurseur(true); if ((mnEtat.aideCur = (mnEtat.aideCur || 0) + 1) <= 2) toast('Curseur : stick gauche pour le bouger, A pour agir, Y pour te déplacer, B pour le ranger.'); } }
  if (mnEtat.cur || libre) { /* le curseur */
    mnStopMarche(); mnCadreVu(false); if (!mnEtat.cur) mnCurseur(true);
    const n = Math.min(1, Math.hypot(lx, ly)), C = mnEtat.cur, v = 950 * n * n * dt, d = (i) => (B[i] ? 1 : 0);
    if (n >= 0.15) { C.x += lx / (n || 1) * v; C.y += ly / (n || 1) * v; }
    if (appui(12) || appui(13) || appui(14) || appui(15)) { C.x += (d(15) - d(14)) * 12; C.y += (d(13) - d(12)) * 12; }
    C.x = Math.max(4, Math.min(innerWidth - 4, C.x)); C.y = Math.max(4, Math.min(innerHeight - 4, C.y)); mnCurseur(true);
    if ((n >= 0.15 || C.bouge) && performance.now() - C.t > 50) { C.t = performance.now(); C.bouge = n >= 0.15; canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: C.x, clientY: C.y, pointerType: 'mouse', isPrimary: true, pointerId: 1, buttons: 0, bubbles: true })); } /* (le survol : la portee d'une lanterne, l'emplacement d'un batiment) */
    if (appui(0)) mnClic(C.x, C.y, clicG ? 0 : 2); else if (appui(3)) mnClic(C.x, C.y, 0);
    if (appui(1) && !libre) mnCurseur(false);
    mnCamera(dt, rx, ry, appui); return;
  }
  if (lieu === 'dedans' && typeof dedansClavier === 'function') { mnStopMarche(); mnCadreVu(false); dedansClavier(Math.hypot(lx, ly) >= 0.22 ? { x: lx, y: ly } : null); if (appui(0)) agirDedans(); if (appui(3)) { mnEtat.hud = true; mnEtat.hudDepuis = performance.now(); } /* (Y : les boutons du bas, dont Sortir, comme au Casino, 29/12/2026) */ mnCamera(dt, rx, ry, appui); return; } /* (l'interieur de la grange, comme le Casino, 21/12/2026) */
  if (lieu === 'casino' && typeof casinoClavier === 'function') { /* (19/12/2026, « fais pareil pour la manette au casino », Mathieu : le stick gauche fait marcher, A ouvre le jeu ou la porte le plus proche, X le curseur, 29-casino-jeux.js) */
    mnStopMarche(); mnCadreVu(false); casinoClavier(Math.hypot(lx, ly) >= 0.22 ? { x: lx, y: ly } : null); if (appui(0)) agirCasino();
    if (appui(3)) { mnEtat.hud = true; mnEtat.hudDepuis = performance.now(); } mnCamera(dt, rx, ry, appui); return; }
  /* la marche, la case visee, A */
  mnMarcher(lx, ly);
  const c = mnCaseVisee(); mnCadreVu(c);
  if (appui(0)) mnAgir();
  if (appui(1) && mode) { const t = document.getElementById('b-terminer'); if (t && !t.closest('[hidden]')) t.click(); }
  if (appui(3)) { mnStopMarche(); mnEtat.hud = true; mnEtat.hudDepuis = performance.now(); if ((mnEtat.aideHud = (mnEtat.aideHud || 0) + 1) <= 2) toast('Boutons du jeu : la croix pour choisir, A pour ouvrir, B pour revenir à la ferme.'); }
  mnCamera(dt, rx, ry, appui);
}
addEventListener('pointerdown', (e) => { if (!e.isTrusted) return; if (e.pointerType === 'mouse') { mnEtat.dir = null; mnEtat.actif = null; } cmdBascule('souris'); }, true); /* (un vrai clic ou un doigt : retour a la souris, le perso ne vise plus la ou pointait le stick, et le cadre se range) */
addEventListener('keydown', (e) => { if (e.isTrusted && !mnEtat.capture) cmdBascule('souris'); }, true); /* (une touche du clavier : retour au clavier) */ /* (un vrai clic de souris : le perso ne vise plus la ou pointait le stick) */
/* ---------- les fenetres : la croix passe d'un bouton a l'autre ---------- */
const mnVu = (el) => !!(el && !el.hidden && !el.closest('[hidden]') && el.getClientRects().length);
function mnCouche() { /* la fenetre au premier plan, ou rien (la ferme) */
  const $$ = (id) => document.getElementById(id);
  if (mnVu($$('ouv-mobile'))) return { el: [$$('ouv-mobile')], genre: 'coffre-mobile' }; /* (l'ouverture des coffres facon jeux mobiles, 29m) */
  if (mnVu($$('roue3d-ui')) && !(typeof modaleOuverte !== 'undefined' && modaleOuverte)) return { el: [$$('roue3d-ui')], genre: 'roue3d' }; /* (la roue legendaire du hall, 29o) */
  if (mnVu($$('simu-pop'))) return { el: [$$('simu-pop')], genre: 'simu' };
  if (typeof lecon !== 'undefined' && lecon.ouverte && mnVu(lecon.el)) return { el: [lecon.el], genre: 'lecon' };
  const m = $$('modale'); if (m && m.classList.contains('ouverte')) return { el: [$$('carte')], genre: 'modale:' + (modaleOuverte || '') };
  if (enPause && mnVu($$('ecran-pause'))) return { el: [$$('ecran-pause')], genre: 'pause' };
  if (enAccueil && mnVu($$('accueil'))) return { el: [$$('accueil')], genre: 'accueil' };
  if (mnEtat.hud && !combat) return { el: [$$('hud'), $$('tuto')].filter(Boolean), genre: 'hud', exclus: '#bulles, #combat-zone, #bats-pv, #info-survol, #combat, #ecran-pause, #simu-pop' };
  return null;
}
const MN_SEL = 'button, a[href], input, select, summary, [role="button"], [tabindex]:not([tabindex="-1"])';
function mnCibles(C) { /* les elements cliquables visibles de la fenetre (boutons, et tout ce qui montre la main a la souris) */
  const L = [];
  C.el.forEach((r) => r && r.querySelectorAll('*').forEach((el) => {
    if (C.exclus && el.closest(C.exclus)) return; if (el.disabled || el.id === 'mn-curseur') return;
    const cs = getComputedStyle(el);
    if (!el.matches(MN_SEL)) { if (cs.cursor !== 'pointer') return; const pa = el.parentElement; if (pa && getComputedStyle(pa).cursor === 'pointer') return; }
    if (cs.pointerEvents === 'none' || cs.visibility === 'hidden') return; if (el.matches('input[type="hidden"]')) return;
    const R = el.getBoundingClientRect(); if (R.width < 6 || R.height < 6 || !mnVu(el)) return; L.push(el); }));
  return L;
}
const mnSig = (el) => el.tagName + '|' + el.id + '|' + [...el.attributes].filter((a) => a.name.startsWith('data-') || a.name === 'name').map((a) => a.name + '=' + a.value).join(',') + '|' + (el.textContent || '').trim().slice(0, 40);
/* LE BOUTON CHOISI RESTE A SA PLACE (21/11/2026, « quand je clique sur un bouton comme Manger, ca me renvoie a la selection d'un bouton plus haut, plutot que de
   me laisser sur celui ou je suis », Mathieu) : une fenetre qui se redessine apres un clic reprend le meme bouton ; s'il a disparu (« Manger » devenu « Prete »),
   le bouton le plus proche de l'endroit ou l'on etait (dans la fenetre, defilement compris), et plus jamais le premier de la fenetre */
const mnSigC = (el) => { const d = [...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.name + '=' + a.value).join(','); return el.id || d ? el.tagName + '|' + el.id + '|' + d : null; }; /* (sans le texte, seulement si le bouton a de quoi le reconnaitre) */
const mnDefil = (el) => { let x = el && el.parentElement; while (x && x !== document.body) { if (x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return x; x = x.parentElement; } return null; };
const mnPos = (el) => { const r = el.getBoundingClientRect(), sc = mnDefil(el); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + (sc ? sc.scrollTop : 0) }; };
function mnPres(L) { const P = mnEtat.pos; if (!P) return null; let best = null, bs = Infinity;
  for (const el of L) { if (el.hasAttribute('data-fermer')) continue; const q = mnPos(el), dy = q.y - P.y, d = Math.hypot((q.x - P.x) * 0.5, dy * (dy < 0 ? 1.25 : 1)); if (d < bs) { bs = d; best = el; } } /* (a egalite, plutot en dessous : la suite de la fenetre) */
  return best; }
function mnFocus(el) {
  const a = mnEtat.focus; if (a === el) return; if (a) a.classList.remove('mn-focus'); mnEtat.focus = el || null;
  if (el) { el.classList.add('mn-focus'); mnEtat.sig = mnSig(el); mnEtat.sigC = mnSigC(el); try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* rien */ } mnEtat.pos = mnPos(el); }
}
function mnDepart(C, L) { /* le premier bouton d'une fenetre : pas la croix qui la ferme */
  if (C.genre === 'hud') return document.getElementById('b-graine') && L.includes(document.getElementById('b-graine')) ? document.getElementById('b-graine') : L[0];
  return L.find((el) => !el.hasAttribute('data-fermer')) || L[0];
}
function mnBouger(L, dx, dy) { /* le bouton le plus proche dans la direction poussee */
  const f = mnEtat.focus; if (!f || !L.includes(f)) { mnFocus(L[0]); return; }
  const a = f.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2; let best = null, bs = Infinity;
  for (const el of L) { if (el === f) continue; const r = el.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2;
    const prim = dx ? (ex - cx) * dx : (ey - cy) * dy; if (prim <= 3) continue;
    const recouvre = dx ? Math.max(r.top, a.top) < Math.min(r.bottom, a.bottom) : Math.max(r.left, a.left) < Math.min(r.right, a.right);
    const sec = recouvre ? 0 : dx ? Math.abs(ey - cy) : Math.abs(ex - cx), sc = prim + sec * 2.2; if (sc < bs) { bs = sc; best = el; } }
  if (best) mnFocus(best);
}
function mnOnglet(L, sens) { /* LB et RB : l'onglet d'a cote (le premier groupe d'onglets de la fenetre) */
  const tab = (el) => el.hasAttribute('aria-pressed') || el.matches('[role="tab"]') || (el.parentElement && el.parentElement.matches('.vg-onglets, .dev-onglets, .fp-onglets, .hdv-cats, .seg'));
  const groupe = L.filter(tab), p0 = groupe[0] && groupe[0].parentElement; if (!p0) return; const G = groupe.filter((el) => el.parentElement === p0); if (G.length < 2) return;
  const i = G.findIndex((el) => el.getAttribute('aria-pressed') === 'true' || el.classList.contains('on') || el.classList.contains('actif')), j = ((i < 0 ? 0 : i + sens) + G.length) % G.length;
  const sg = mnSig(G[j]); mnFocus(null); G[j].click(); mnEtat.sig = sg;
}
function mnFermer(C) { /* B */
  if (C.genre === 'coffre-mobile') { if (typeof omPasser === 'function') omPasser(); return; }
  if (C.genre === 'roue3d') { if (typeof roue3dQuitter === 'function') roue3dQuitter(); return; }
  if (C.genre.startsWith('modale')) { const x = document.querySelector('#carte [data-fermer]'); if (x && mnVu(x)) x.click(); else if (!document.getElementById('modale').dataset.aLire) fermerModale(); return; }
  if (C.genre === 'pause') { mettrePause(false); return; }
  if (C.genre === 'hud') { mnEtat.hud = false; return; }
  if (C.genre === 'accueil') { const r = document.querySelector('#accueil .retour-parties'); if (r && mnVu(r)) r.click(); }
}
function mnFenetre(C, B, appui, lx, ly, ry, dt) {
  const t = performance.now(), neuve = mnEtat.couche !== C.genre; mnEtat.couche = C.genre;
  let L = null; const cibles = () => L || (L = mnCibles(C));
  if (neuve) { mnFocus(null); mnEtat.sig = null; mnEtat.sigC = null; mnEtat.pos = null; mnEtat.essai = 0; }
  if (!mnEtat.focus || !mnEtat.focus.isConnected || !mnVu(mnEtat.focus)) { /* la fenetre vient de s'ouvrir, ou s'est redessinee : le meme bouton qu'avant, sinon le premier */
    if (t - (mnEtat.essai || 0) > 200 || neuve) { mnEtat.essai = t; const l = cibles(); if (l.length) { const m = (mnEtat.sig && l.find((el) => mnSig(el) === mnEtat.sig)) || (mnEtat.sigC && l.find((el) => mnSigC(el) === mnEtat.sigC)) || mnPres(l); mnEtat.focus = null; mnFocus(m || mnDepart(C, l)); } } }
  /* la croix ou le stick gauche : un pas, puis ca defile si on tient */
  const s = Math.abs(lx) > Math.abs(ly) ? [Math.abs(lx) > 0.6 ? Math.sign(lx) : 0, 0] : [0, Math.abs(ly) > 0.6 ? Math.sign(ly) : 0];
  const dir = B[12] ? [0, -1] : B[13] ? [0, 1] : B[14] ? [-1, 0] : B[15] ? [1, 0] : s, cle = dir.join(',');
  if (cle === '0,0') mnEtat.dirF = null;
  else if (mnEtat.dirF !== cle || t > mnEtat.rep) { const premier = mnEtat.dirF !== cle; mnEtat.dirF = cle; mnEtat.rep = t + (premier ? 380 : 110); const f = mnEtat.focus;
    if (f && f.matches('input[type="range"]') && dir[0]) { const st = parseFloat(f.step) || 1; f.value = Math.max(parseFloat(f.min) || 0, Math.min(parseFloat(f.max) || 100, (parseFloat(f.value) || 0) + st * dir[0])); f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); }
    else { const l = cibles(); if (l.length) mnBouger(l, dir[0], dir[1]); } }
  if (appui(0) && mnEtat.focus && mnEtat.focus.isConnected) { const f = mnEtat.focus; mnEtat.pos = mnPos(f); if (f.matches('input[type="text"], input:not([type]), textarea')) f.focus(); else f.click(); }
  if (appui(1)) mnFermer(C);
  if (appui(4) || appui(5)) { const l = cibles(); if (l.length) mnOnglet(l, appui(5) ? 1 : -1); }
  if (Math.abs(ry) > 0.2) { let sc = mnEtat.focus; while (sc && !C.el.includes(sc) && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc || C.el.includes(sc)) sc = C.el.find((r) => r.scrollHeight > r.clientHeight + 4) || C.el[0]; if (sc) sc.scrollTop += ry * dt * 1100; }
  if (C.genre === 'hud' && appui(3) && t - (mnEtat.hudDepuis || 0) > 150) mnEtat.hud = false; /* (Y ressort aussi de la barre) */
}
function mnBoucle(t) { const dt = Math.min(0.05, Math.max(0, (t - mnEtat.t) / 1000)); mnEtat.t = t; try { mnMaj(dt); } catch (e) { console.error(e); } requestAnimationFrame(mnBoucle); }
addEventListener('gamepadconnected', () => { mnEtat.annonce = false; });
/* ---------- Options > Commandes ---------- */
const cmdResume = () => 'Automatique, en ce moment : ' + (commandesJeu.mode === 'manette' ? 'manette' : 'souris et clavier') + ' · sorts : ' + CMD_ACTIONS.map(([a]) => libelleTouche(a)).join(', ');
/* LES COMMANDES DANS LES OPTIONS (21/11/2026, « fais sur la meme ligne 3 icones, une avec telephone, l'autre avec une manette et l'autre avec une souris, et tu
   cliques sur celui qui te concerne », Mathieu) : une seule section Commandes, trois tuiles ; le telephone ouvre les commandes au doigt (24b-doigt.js), la manette
   et la souris ouvrent chacune leurs touches. La tuile de ce qu'on utilise en ce moment est entouree d'or. */
function commandesOptionsHtml() {
  const doigt = (typeof dg !== 'undefined' && dg.on) || matchMedia('(pointer: coarse)').matches, actif = doigt && commandesJeu.mode !== 'manette' ? 'doigt' : commandesJeu.mode;
  const t = (cle, attr, img, nom) => '<button class="cmd-tuile" ' + attr + ' aria-pressed="' + (actif === cle) + '"><img src="assets/icones/' + img + '.png" alt=""><b>' + nom + '</b><small>' + (actif === cle ? 'en ce moment' : 'régler') + '</small></button>';
  return '<div id="dg-opt"><div class="hdv-section">Commandes</div><div class="cmd-tuiles">' + t('doigt', 'data-dg-ouvrir', 'opt-telephone', DOIGT && !TEL ? 'Tablette' : 'Téléphone') + t('manette', 'data-cmd-ouvrir="manette"', 'opt-manette', 'Manette') + t('souris', 'data-cmd-ouvrir="souris"', 'opt-souris', 'Souris et clavier') + '</div>' +
    '<p class="hdv-aide" style="margin:6px 2px 0">Touche ce avec quoi tu joues pour régler tes commandes. Le jeu passe tout seul de la souris à la manette.</p></div>';
}
function cmdOptionsHtml() { return '<div id="cmd-opt"><div class="hdv-section">Commandes</div><div class="art">' + ico('opt-doigt') + '<div><b>Souris et clavier, ou manette</b><div class="desc">' + cmdResume() + '</div></div><div class="act"><button class="btn discret" data-cmd-ouvrir>Régler</button></div></div></div>'; }
function cmdOptions() { if (typeof modaleOuverte === 'undefined' || modaleOuverte !== 'options') return; const carte = document.getElementById('carte'); if (!carte) return;
  if (typeof commandesOptionsHtml === 'function') { const v = document.getElementById('cmd-opt'); if (v) v.remove(); if (typeof dgOptions === 'function') dgOptions(); return; } /* (21/11/2026 : la ligne des trois tuiles) */
  const ancien = document.getElementById('cmd-opt'); if (ancien) { ancien.outerHTML = cmdOptionsHtml(); return; }
  const dgo = document.getElementById('dg-opt'); if (dgo) { dgo.insertAdjacentHTML('afterend', cmdOptionsHtml()); return; } const s = carte.querySelector('.hdv-section'); if (s) s.insertAdjacentHTML('beforebegin', cmdOptionsHtml()); }
function ouvrirCommandes(msg) {
  const m = mnEtat.onglet || commandesJeu.mode, tab = (v, t) => '<button class="sexe" data-cmd-mode="' + v + '" aria-pressed="' + (m === v) + '">' + t + '</button>';
  const ligneCmd = ([a, nom]) => '<div class="art" style="grid-template-columns:1fr auto"><div><b>' + nom + '</b><div class="desc">' + (mnEtat.capture && mnEtat.capture.action === a ? (m === 'manette' ? 'Appuie sur un bouton de la manette…' : 'Appuie sur une touche ou un bouton de la souris…') : (m === 'manette' ? 'Bouton' : 'Touche') + ' : <span class="puce" style="font-weight:800">' + libelleTouche(a, m) + '</span>') + '</div></div><div class="act"><button class="btn discret" data-cmd-changer="' + a + '">Changer</button></div></div>',
    lignes = CMD_ACTIONS.map(ligneCmd).join('') + (m === 'manette' ? '<div class="hdv-section">Le laboratoire</div>' + ligneCmd(['potion', 'Boire une potion de soin']) : ''); /* (03/12/2026 : la potion du labo a son bouton, reglable comme les sorts) */
  const aide = m === 'manette' ? '<p class="hdv-aide">Sur la ferme : <b>stick gauche</b> pour marcher ; un cadre doré montre la case devant toi, <b>A</b> y agit (labourer, planter, récolter, ouvrir un bâtiment). <b>Y</b> passe sur les boutons du jeu (la barre du bas, Options), <b>X</b> sort un curseur pour tout le reste (A agit, Y déplace, B le range), <b>B</b> termine l\'aménagement. Le stick droit tourne la caméra, <b>LT</b> et <b>RT</b> la reculent et l\'avancent. Dans les fenêtres : la croix pour choisir, <b>A</b> pour cliquer, <b>B</b> pour fermer, le stick droit pour défiler, <b>LB</b> et <b>RB</b> pour changer d\'onglet.</p><p class="hdv-aide">En combat : <b>stick gauche</b> pour marcher. Appuie puis lâche un bouton de sort : il vise tout seul. Garde-le appuyé et vise au <b>stick droit</b> : il part au lâcher. <b>LT</b> annule. Hors visée, le stick droit tourne la caméra, <b>LT</b> et <b>RT</b> la reculent et l\'avancent, <b>LB</b> et <b>RB</b> font un quart de tour, <b>View</b> la remet, <b>Menu</b> met en pause.' + (mnPad() ? '' : ' <b>Aucune manette détectée</b> : branche-la et appuie sur un bouton.') + '</p>'
    : (typeof clvChoixHtml === 'function' ? clvChoixHtml() : '') + (typeof clvOn === 'function' && cmdClavier() === commandesJeu.zqsd ? clvAideHtml() : '<p class="hdv-aide">En combat : clique pour marcher et viser, et lance les sorts avec ces touches (les chiffres marchent aussi au pavé numérique). Caméra : ' + (typeof tchTxtCamera === 'function' ? tchTxtCamera('clic') + ' ' + tchTxtPause('clic') : '') + '</p>');
  ouvrirModale('commandes', entete(m === 'manette' ? 'Commandes à la manette' : 'Commandes à la souris et au clavier') + '<p class="hdv-aide">Le jeu passe tout seul de l\'un à l\'autre : touche la manette, il se joue à la manette ; clique ou tape au clavier, il revient à la souris et au clavier.</p>' + aide +
    '<div class="hdv-section">Les touches des sorts</div>' + lignes + (m !== 'manette' && typeof tchLignesHtml === 'function' ? tchLignesHtml() : '') + (msg ? '<p class="hdv-aide" style="color:var(--rouge)">' + msg + '</p>' : '') +
    '<div class="boutons" style="margin-top:12px"><button class="btn discret" data-cmd-defaut>Touches par défaut</button><button class="btn discret" data-retour-options>Retour aux Options</button></div>');
}
function cmdCapturer(x) { /* x : le code d'une touche [code, libelle], ou l'indice d'un bouton de manette */
  const C = mnEtat.capture; if (!C) return; const a = C.action, m = C.manette ? 'manette' : 'souris'; let msg = '';
  if (m === 'manette') { if (BOUTONS_RESERVES.includes(x)) msg = NOMS_BOUTONS[x] + ' sert déjà à la caméra, à annuler ou à la pause : choisis un autre bouton.';
    else { const M = commandesJeu.manette, autre = CMD_ACTIONS.map(([b]) => b).concat('potion').find((b) => b !== a && M[b] === x); if (autre) M[autre] = M[a]; M[a] = x; } } /* (deja pris : les deux echangent ; la potion du labo comprise, 03/12/2026) */
  else { const K = cmdClavier(), zq = K === commandesJeu.zqsd; /* (02/12/2026 : plus de touche reservee a la camera, a la marche ou a la pause : la touche prise par un sort quitte l'autre action, 24e-touches.js) */
    msg = typeof tchReservee === 'function' ? tchReservee(x[0]) : '';
    if (!msg) { const autre = CMD_ACTIONS.find(([b]) => b !== a && (K[b] || [])[0] === x[0]); if (typeof tchLiberer === 'function') msg = tchLiberer(x[0], zq ? 'clavier' : 'clic', a); if (autre) K[autre[0]] = K[a]; K[a] = x; } }
  mnEtat.capture = null; cmdSauver(); ouvrirCommandes(msg);
}
addEventListener('keydown', (e) => { if (!mnEtat.capture || mnEtat.capture.manette) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape') { mnEtat.capture = null; ouvrirCommandes(); return; }
  const lib = /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^Numpad\d$/.test(e.code) ? e.code.slice(6) : e.key && e.key.length === 1 ? e.key.toUpperCase() : e.code.replace(/^Key/, ''); cmdCapturer([e.code, lib]); }, true);
window.addEventListener('click', (e) => { const t = e.target && e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('#b-options') || t.closest('[data-retour-options]')) { mnEtat.capture = null; setTimeout(cmdOptions, 0); return; }
  const b = t.closest('[data-cmd-ouvrir],[data-cmd-mode],[data-cmd-changer],[data-cmd-defaut]'); if (!b) return;
  if (b.hasAttribute('data-cmd-ouvrir')) { mnEtat.onglet = b.dataset.cmdOuvrir || commandesJeu.mode; ouvrirCommandes(); return; }
  if (b.dataset.cmdMode) { mnEtat.onglet = b.dataset.cmdMode; mnEtat.capture = null; ouvrirCommandes(); return; }
  if (b.dataset.cmdChanger) { mnEtat.capture = { action: b.dataset.cmdChanger, manette: (mnEtat.onglet || commandesJeu.mode) === 'manette', avant: (mnPad() || { buttons: [] }).buttons.map((x) => !!(x && x.pressed)) }; ouvrirCommandes(); return; }
  if (b.hasAttribute('data-cmd-defaut')) { const d = JSON.parse(JSON.stringify(CMD_DEFAUT)); if (cmdClavier() === commandesJeu.zqsd && (mnEtat.onglet || commandesJeu.mode) !== 'manette') clvPreset(commandesJeu.preset); else { commandesJeu.clavier = d.clavier; commandesJeu.manette = d.manette; } if ((mnEtat.onglet || commandesJeu.mode) !== 'manette' && commandesJeu.touches && typeof tchProfil === 'function') delete commandesJeu.touches[tchProfil()]; /* (la camera, la pause, la marche : celles d'origine aussi) */ mnEtat.capture = null; cmdSauver(); ouvrirCommandes(); }
});
majToucheSorts(); requestAnimationFrame(mnBoucle);
