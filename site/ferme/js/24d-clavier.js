'use strict';
/* LE JEU AU CLAVIER (02/12/2026, « refonte du système de jeu au clavier / souris. laisser plusieurs possibilité de gameplay (celui actuel) ou celui avec les
   déplacement au clavier ZQSD + touche des sorts A/E/R/F (ou autre) je sais pas ce qui ce joue le plus en terme de touche. quand on appuie sur un sort il se
   lance comme à la manette / ou à la tablette », Mathieu).
   - Le jeu au clic reste le reglage des persos d'avant le 07/12/2026 ; un nouveau perso demarre au clavier (cmdJeuDefaut, 24c-manette.js). Dans Options > Commandes > Souris et clavier, « Facon de jouer » propose « Au clavier » :
     les quatre touches de gauche (Z Q S D sur un clavier azerty, W A S D sur un qwerty : les memes touches physiques, lues par leur place) font marcher le perso.
   - En combat, c'est le joystick du telephone et de la manette (dgMarcher, 24b-doigt.js) : il va dans la direction des touches, vue de la camera ; lachees, il
     tient sa position et frappe ce qui est a portee. Un clic sur un monstre le vise toujours, un clic au sol y envoie toujours le perso.
   - Les sorts partent a l'appui de leur touche, comme a la manette : un appui court, le jeu vise tout seul (dgPointAuto) ; la touche gardee et la souris bougee,
     le cercle suit la souris et le sort part au lacher, sans malus ; clic droit ou Echap annule. Reglage « Vers la souris » : le sort part tout de suite la ou
     pointe la souris. Les malus sont ceux de la manette (CLAVIER_LENT, CLAVIER_MALUS_AUTO) : la marche et la visee automatique ne doivent pas avantager une
     facon de jouer sur le classement de l'ile.
   - Sur la ferme, c'est la marche de la manette (mnMarcher, 24c-manette.js) : un cadre dore montre la case devant le perso, F y agit comme le clic droit.
     La souris garde tous ses roles. Au Casino et dans la cabane du pecheur, on joue a la souris.
   - La camera : A, E, R, Z et S (les touches du jeu au clic) ne la bougent plus quand elles servent a marcher ou a un sort ; les fleches la tournent et
     l'inclinent, C la remet. Deux jeux de touches au choix pour les sorts (A E R F, ou 1 2 3 4 comme au clic), chaque touche se change ensuite.
   - Les libelles suivent le clavier du joueur : la carte du clavier quand le navigateur la donne, sinon la derniere lettre tapee sur la touche, sinon azerty
     pour un navigateur en francais. */
const CLAVIER_POUR_TOUS = true; /* (02/12/2026, au formulaire : « Tous les joueurs », « A E R F » par defaut, « Oui, les memes » malus qu'a la manette, Mathieu ; d'abord a l'essai sur son compte le matin meme) */
const CLAVIER_LENT = JOYSTICK_LENT, CLAVIER_MALUS_AUTO = false; /* (09/12/2026, « on retire le up / nerf qu’il peut y avoir à jouer manette, pc, mobile etc », Mathieu : plus aucun bonus ni malus selon la façon de jouer) */ /* (les regles du joystick : en combat 10 % moins vite qu'au clic, +15 % de recharge sur un sort vise tout seul) */
const CLV_DEP = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }, CLV_AGIR = 'KeyF', CLV_CADRE = 20000; /* (le cadre dore reste 20 s apres le dernier pas au clavier ; un clic de souris le range) */
const CLV_RESERVEES = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyC', 'KeyP', 'Space', 'Escape', 'Enter', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const CLV_PRESETS = { aerf: ['KeyQ', 'KeyE', 'KeyR', 'KeyF'], chiffres: ['Digit1', 'Digit2', 'Digit3', 'Digit4'] };
const clv = { k: {}, kc: {}, vise: null, sx: null, sy: null, cadreT: -1e9, on: null, t: performance.now(), carte: null, vus: {}, dernier: '' };
const clvPermis = () => CLAVIER_POUR_TOUS || (typeof estAdmin === 'function' && estAdmin()) || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST);
const clvOn = () => commandesJeu.jeu === 'clavier' && commandesJeu.mode !== 'manette' && !dg.on && clvPermis();
/* ---------- les libelles des touches ---------- */
const CLV_AZERTY = { KeyQ: 'A', KeyW: 'Z', KeyA: 'Q', KeyZ: 'W', KeyM: ',', Semicolon: 'M' }, CLV_NOMS = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espace', ShiftLeft: 'Maj', ShiftRight: 'Maj', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt Gr', Mouse1: 'Clic molette', Mouse3: 'Souris 4', Mouse4: 'Souris 5', CapsLock: 'Verr. maj' }; /* (les boutons de la souris, 24e-touches.js) */
function libelleCode(code) {
  if (/^Digit\d$/.test(code)) return code.slice(5); if (/^Numpad\d$/.test(code)) return code.slice(6);
  if (clv.vus[code]) return clv.vus[code];
  const m = clv.carte && clv.carte.get(code); if (m && m.length === 1 && m !== ' ') return m.toUpperCase();
  if (CLV_NOMS[code]) return CLV_NOMS[code];
  if (!clv.carte && /^fr/i.test(navigator.language || '') && CLV_AZERTY[code]) return CLV_AZERTY[code];
  return code.replace(/^Key/, '');
}
try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then((m) => { clv.carte = m; majToucheSorts(); }).catch(() => { /* rien */ }); } catch (e) { /* rien */ }
const clvDepTxt = (sep) => ['haut', 'gauche', 'bas', 'droite'].map((a) => tchLib(a, 'clavier')).join(sep == null ? ' ' : sep); /* (les touches de marche reglees, 24e-touches.js) */
function clvPreset(p) { const L = CLV_PRESETS[p] || CLV_PRESETS.aerf; commandesJeu.preset = CLV_PRESETS[p] ? p : 'aerf'; CMD_ACTIONS.forEach(([a], i) => { commandesJeu.zqsd[a] = [L[i], '']; }); }
const clvPresetActif = (p) => CMD_ACTIONS.every(([a], i) => (commandesJeu.zqsd[a] || [])[0] === CLV_PRESETS[p][i]);
/* cette touche peut-elle bouger la camera ? Au clic : A, E, R, Z, S comme toujours, pas les fleches. Au clavier : les fleches et C, et les anciennes touches
   tant qu'elles ne servent ni a marcher ni a un sort */
function toucheCamera(code) { return ['camG', 'camD', 'camH', 'camB', 'camR'].some((a) => tchEst(a, code)); } /* (02/12/2026 : les touches de la camera se reglent, 24e-touches.js) */
/* ---------- les sorts : a l'appui ---------- */
function clvAppui(a) {
  const cle = cleAction(a); if (!cle || !combat) return;
  if (clv.vise) clvRelache(); /* (une autre touche de sort encore tenue : son sort part d'abord) */
  const v = dgArmer(cle); if (!v || v === 'instant') return;
  if (commandesJeu.visee === 'souris' && clv.sx != null) { const pt = pointSol({ clientX: clv.sx, clientY: clv.sy }); if (pt) { visee.point = pt; tirerVisee(pt); return; } } /* (« Vers la souris » : il part tout de suite) */
  const p = dgPointAuto(visee); if (p) visee.point = p;
  clv.vise = { cle, action: a, code: clv.dernier, x: clv.sx, y: clv.sy, bouge: false };
}
function clvRelache() { /* la touche lachee : le cercle place a la souris part tel quel ; sinon la visee automatique (+15 % de recharge, comme au doigt et a la manette) */
  const V = clv.vise; clv.vise = null; if (!V || !visee || visee.bouton !== V.cle) return;
  if (V.bouge && visee.point) { tirerVisee(visee.point); return; }
  const p = dgPointAuto(visee); if (!p) { annulerVisee(); return; } visee.point = p; const B = BOUTONS_SORT[V.cle], c = combat, avant = c && B ? c[B.cd] || 0 : 0; tirerVisee(p);
  if (CLAVIER_MALUS_AUTO && c && B && (c[B.cd] || 0) > avant) { c[B.cd] *= RECHARGE_AUTO_DOIGT; (c.cdMaxDoigt = c.cdMaxDoigt || {})[B.cd] = c[B.cd]; }
}
/* ---------- la marche ---------- */
function clvToutLacher() { /* (la fenetre perd le clavier, ou le mode s'eteint : plus aucune touche tenue, une visee tenue est annulee) */
  clv.k = {}; clv.kc = {}; if (clv.vise) { const V = clv.vise; clv.vise = null; if (visee && visee.bouton === V.cle) annulerVisee(); }
  if (dg.joy && dg.joy.id === 'clavier') { dg.joy = null; if (!dg.on && dg.marche) dgArreter(); }
}
const clvDir = () => { const k = clv.k, x = (k.droite ? 1 : 0) - (k.gauche ? 1 : 0), y = (k.bas ? 1 : 0) - (k.haut ? 1 : 0), n = Math.hypot(x, y); return n ? { x: x / n, y: y / n } : null; };
function clvMaj() {
  const on = clvOn();
  if (on !== clv.on) { clv.on = on; document.body.classList.toggle('mode-clavier', on); majToucheSorts(); if (!on) { clvToutLacher(); if (commandesJeu.mode !== 'manette') { if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); } } }
  if (!on) return;
  if (!paysanMesh || !S_ || !S_.perso || enAccueil) { if (clv.vise || (dg.joy && dg.joy.id === 'clavier')) clvToutLacher(); if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); return; }
  let d = clvDir(); if (d && (enPause || mnCouche())) d = null; /* (une fenetre devant, la pause : on ne marche pas) */
  if (combat && !combat.fin && lieu !== 'casino' && lieu !== 'cabane' && lieu !== 'dedans') { /* en combat : le joystick */
    mnEtat.marche = false; mnCadreVu(false);
    if (d) dg.joy = { id: 'clavier', ox: 0, oy: 0, vx: d.x, vy: d.y, n: 1 }; else if (dg.joy && dg.joy.id === 'clavier') dg.joy = null;
    if (d || (dg.marche && !dg.joy)) dgMarcher();
    const V = clv.vise; if (V) { if (!visee || visee.bouton !== V.cle) clv.vise = null; /* (deja parti d'un clic, ou annule) */ else if (!V.bouge) { const p = dgPointAuto(visee); if (p) visee.point = p; } } /* (le cercle suit les monstres tant qu'on ne vise pas soi-meme) */
    return;
  }
  clv.vise = null; if (dg.joy && dg.joy.id === 'clavier') dg.joy = null;
  if (lieu === 'casino' && typeof casinoClavier === 'function') { if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); casinoClavier(d); return; }
  if (lieu === 'dedans' && typeof dedansClavier === 'function') { if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); dedansClavier(d); return; }   /* (l'interieur de la grange, 14l-grange-dedans.js, 21/12/2026) */   /* (19/12/2026 : le Casino au clavier, 29-casino-jeux.js) */
  if (lieu === 'casino' || lieu === 'cabane' || (typeof peche !== 'undefined' && peche && peche.etat !== 'marche')) { if (mnEtat.marche) mnStopMarche(); mnCadreVu(false); return; }
  if (d) { mnMarcher(d.x, d.y); clv.cadreT = performance.now(); } else if (mnEtat.marche) mnStopMarche();
  mnCadreVu(performance.now() - clv.cadreT < CLV_CADRE ? mnCaseVisee() : null);
}
function clvBoucle() { try { clvMaj(); } catch (e) { console.error(e); } requestAnimationFrame(clvBoucle); }
/* ---------- les touches ---------- */
const clvDansChamp = (e) => !!(e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable));
addEventListener('keydown', (e) => {
  if (e.key && e.key.length === 1 && /^Key[A-Z]$/.test(e.code) && !e.ctrlKey && !e.altKey && !e.metaKey) { const L = e.key.toUpperCase(); if (clv.vus[e.code] !== L) { clv.vus[e.code] = L; if (clv.on) majToucheSorts(); } } /* (la lettre vraiment ecrite sur cette touche) */
  clvBas(e.code, e);
});
function clvBas(code, e) { /* une touche enfoncee, ou un bouton de souris lie (24e-touches.js) : la marche et « agir » */
  clv.dernier = code;
  if (!clvOn() || e.ctrlKey || e.metaKey || e.altKey || clvDansChamp(e) || mnEtat.capture) return;
  { const d = tchDep(code); if (d) { clv.k[d] = true; clv.kc[code] = d; return; } }
  if (tchEst('agir', code, 'clavier') && !e.repeat) { /* F, hors combat : agir sur la case devant le perso (le premier appui montre le cadre) */
    if (lieu === 'casino' && !enPause && !enAccueil && !mnCouche() && typeof agirCasino === 'function') { agirCasino(); return; }
    if (lieu === 'dedans' && !enPause && !enAccueil && !mnCouche() && typeof agirDedans === 'function') { agirDedans(); return; }   /* (19/12/2026 : ouvrir le jeu le plus proche) */
    if ((combat && !combat.fin) || enPause || enAccueil || !paysanMesh || !S_ || !S_.perso || lieu === 'casino' || lieu === 'cabane' || lieu === 'dedans' || (typeof peche !== 'undefined' && peche && peche.etat !== 'marche') || mnCouche()) return;
    const vu = performance.now() - clv.cadreT < CLV_CADRE; clv.cadreT = performance.now(); if (vu) mnAgir();
  }
}
function clvHaut(code) { const d = clv.kc[code]; if (d) { delete clv.kc[code]; clv.k[d] = Object.values(clv.kc).includes(d); } const V = clv.vise; if (V && (V.code === code || !V.code)) clvRelache(); } /* (la deuxieme touche de la meme direction peut encore etre tenue) */
addEventListener('keyup', (e) => clvHaut(e.code));
addEventListener('blur', clvToutLacher); document.addEventListener('visibilitychange', () => { if (document.hidden) clvToutLacher(); });
addEventListener('pointermove', (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; clv.sx = e.clientX; clv.sy = e.clientY;
  const V = clv.vise; if (!V) return; if (V.x == null) { V.x = e.clientX; V.y = e.clientY; return; }
  if (!V.bouge && Math.hypot(e.clientX - V.x, e.clientY - V.y) > 12) V.bouge = true; /* (la souris a vraiment bouge : on vise soi-meme) */
  if (V.bouge && visee && visee.bouton === V.cle) { const pt = pointSol(e); if (pt) visee.point = pt; } }, true);
addEventListener('pointerdown', (e) => { if (e.isTrusted && e.pointerType === 'mouse') clv.cadreT = -1e9; }, true); /* (un clic de souris : le cadre dore se range) */
/* ---------- Options > Commandes ---------- */
function clvChoixHtml() { /* la facon de jouer, et les reglages du jeu au clavier */
  if (!clvPermis()) return ''; const J = commandesJeu, b = (attr, v, t, on) => '<button class="sexe" ' + attr + '="' + v + '" aria-pressed="' + !!on + '">' + t + '</button>', l = (titre, h) => '<div class="dg-opt-l"><b>' + titre + '</b><div class="musiques-opt">' + h + '</div></div>';
  let h = l('Façon de jouer', b('data-clv-jeu', 'clic', 'Au clic', J.jeu !== 'clavier') + b('data-clv-jeu', 'clavier', 'Au clavier (' + clvDepTxt() + ')', J.jeu === 'clavier'));
  if (J.jeu === 'clavier') h += l('Touches des sorts', b('data-clv-preset', 'aerf', CLV_PRESETS.aerf.map(libelleCode).join(' '), clvPresetActif('aerf')) + b('data-clv-preset', 'chiffres', '1 2 3 4', clvPresetActif('chiffres'))) +
    l('Visée des sorts', b('data-clv-visee', 'auto', 'Automatique', J.visee !== 'souris') + b('data-clv-visee', 'souris', 'Vers la souris', J.visee === 'souris')) +
    (clvIop() ? l('Iop : aller au contact', b('data-clv-aide', 'non', 'Non, il tient sa position', !J.aideContact) + b('data-clv-aide', 'oui', 'Oui, tout seul', !!J.aideContact)) : ''); /* (09/12/2026, une option eteinte au depart : touches lachees et rien a portee, le Iop va frapper le monstre le plus proche, comme a la manette et au telephone ; aideContact, 21-combat.js) */
  return '<div class="dg-opt" style="margin:8px 0">' + h + '</div>';
}
const clvIop = () => { try { return !!S_ && classeDe() === 'iop'; } catch (e) { return false; } };
const clvCameraTxt = () => tchTxtCamera('clavier'); /* les touches de la camera, telles que reglees (24e-touches.js) */
function clvAideHtml() {
  const dep = '<b>' + clvDepTxt() + '</b>', auto = commandesJeu.visee !== 'souris';
  return '<p class="hdv-aide">Sur la ferme : ' + dep + ' pour marcher ; un cadre doré montre la case devant toi, <b>' + tchLib('agir', 'clavier') + '</b> y agit comme le clic droit (labourer, planter, récolter, ouvrir un bâtiment). La souris garde ses rôles : clic gauche pour aller quelque part, clic droit pour agir.</p>' +
    '<p class="hdv-aide">En combat : ' + dep + ' pour marcher' + (CLAVIER_LENT < 1 ? ' (' + Math.round((1 - CLAVIER_LENT) * 100) + ' % moins vite qu\'au clic, comme au joystick)' : '') + ' ; lâche les touches, ton paysan tient sa position et frappe ce qui est à portée' + (commandesJeu.aideContact && clvIop() ? ' ; si rien n’est à portée, ton Iop va frapper le monstre le plus proche' : '') + '. Clique un monstre pour le viser. ' +
    (auto ? 'Appuie sur la touche d\'un sort : il part tout seul' + (CLAVIER_MALUS_AUTO ? ' (recharge +' + Math.round((RECHARGE_AUTO_DOIGT - 1) * 100) + ' %)' : '') + '. Garde la touche appuyée et bouge la souris : tu places le sort toi-même, il part quand tu lâches. Clic droit ou Échap annule.' : 'Appuie sur la touche d\'un sort : il part tout de suite, là où pointe ta souris.') +
    '</p><p class="hdv-aide">Caméra : ' + clvCameraTxt() + ' <b>Ctrl + clic droit</b> en glissant la tourne aussi. ' + tchTxtPause('clavier') + '</p>';
}
const CLV_SVG = () => { const c = (a) => { const l = tchLib(a, 'clavier'); return l.length > 2 ? '·' : l; }, t = (x, y, c) => '<rect x="' + x + '" y="' + y + '" width="13" height="13" rx="3" fill="#fffdf6" stroke="#3b2a1a" stroke-width="2"/><text x="' + (x + 6.5) + '" y="' + (y + 10) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#3b2a1a">' + c + '</text>';
  return '<svg class="tuto-souris" viewBox="0 0 46 62" aria-hidden="true">' + t(16.5, 17, c('haut')) + t(2, 32, c('gauche')) + t(16.5, 32, c('bas')) + t(31, 32, c('droite')) + '</svg>'; };
function clvGuide() { /* « Comment jouer », au clavier (25-interface.js) */
  const S = CMD_ACTIONS.map(([a]) => '<b>' + libelleTouche(a, 'souris') + '</b>'), auto = commandesJeu.visee !== 'souris';
  return { touches: CLV_SVG(), titre: clvDepTxt(), marche: 'Ton paysan marche. Touche ' + tchLib('agir', 'clavier') + ' : il agit sur la case devant lui (le cadre doré).',
    souris: 'Clic gauche : aller quelque part, ou viser un monstre. Clic droit : agir sur la case.',
    vue: 'Glisse pour déplacer la vue, molette pour zoomer.<br><b>Ctrl + clic droit</b> ou <b>clic molette</b> en glissant : tourner et incliner la caméra. ' + clvCameraTxt() + '<br>' + tchTxtPause('clavier') + ' <b>Échap</b> : fermer une fenêtre, annuler une visée ou quitter la pause.',
    combat: clvDepTxt() + ' pour te déplacer ; lâche les touches, ton paysan frappe ce qui est à portée (clique un monstre pour le viser). ' + S[0] + ' : ton sort, ' + S[1] + ' : ton ulti, ' + S[2] + ' et ' + S[3] + ' : tes légendaires. ' +
      (auto ? 'Un appui, le sort part tout seul ; garde la touche et bouge la souris pour le placer toi-même, il part quand tu lâches (clic droit ou Échap pour annuler).' : 'Le sort part tout de suite, là où pointe ta souris.') };
}
window.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-clv-jeu],[data-clv-preset],[data-clv-visee],[data-clv-aide]') : null; if (!b || !clvPermis()) return;
  if (b.dataset.clvJeu) { const v = b.dataset.clvJeu === 'clavier' ? 'clavier' : 'clic'; commandesJeu.jeuChoisi = true; /* (choisi a la main : le reglage du perso ne passe plus devant, 07/12/2026) */ if (v !== commandesJeu.jeu) { commandesJeu.jeu = v;
    if (v === 'clavier') toast('Jeu au clavier : ' + clvDepTxt() + ' pour marcher, ' + tchLib('agir', 'clavier') + ' pour agir sur la case devant toi ; en combat, ' + CMD_ACTIONS.map(([a]) => libelleTouche(a, 'souris')).join(', ') + ' lancent tes sorts. La souris marche toujours.', 'or'); } }
  else if (b.dataset.clvPreset) clvPreset(b.dataset.clvPreset);
  else if (b.dataset.clvVisee) commandesJeu.visee = b.dataset.clvVisee === 'souris' ? 'souris' : 'auto';
  else if (b.dataset.clvAide) commandesJeu.aideContact = b.dataset.clvAide === 'oui';
  mnEtat.capture = null; cmdSauver(); ouvrirCommandes(); });
majToucheSorts(); requestAnimationFrame(clvBoucle);
