'use strict';
/* TOUTES LES TOUCHES SE REGLENT (02/12/2026, « change la cam si elle est sur A et E et qu'on joue en AERF ; laisse la possibilité aux joueurs de changer les touches
   de la cam aussi », « la touche pause aussi », « les différentes touches du jeu, laisse les gens les changer comme ils veulent ; on peut aussi intégrer les boutons
   de souris ? », Mathieu).
   - Options > Commandes > Souris et clavier : sous les touches des sorts, la marche et « agir » (jeu au clavier), la caméra (tourner à gauche, à droite, monter,
     descendre, vue de départ) et la pause. Deux cases par action : on touche une case, puis une touche du clavier ou un bouton de la souris (clic molette, les deux
     boutons latéraux). Suppr vide la case, Échap annule.
   - Un jeu de touches par façon de jouer (au clic, au clavier) : commandesJeu.touches[profil][action] = [code, code]. Rien de rangé = les touches d'origine
     (TCH_DEFAUT), donc rien ne change pour qui ne touche à rien.
   - Une touche ne fait qu'une chose : la poser sur une action la retire des autres (un message le dit). Les sorts passent d'abord : une touche de sort ne bouge
     jamais la caméra (c'est ce qui laisse A et E à la caméra quand les sorts sont sur 1 2 3 4, et les lui retire sur A E R F). Seule exception, « agir » et un
     sort peuvent partager une touche : l'un sert sur la ferme, l'autre en combat.
   - Les sorts aussi prennent n'importe quelle touche (plus de touche réservée à la caméra) ou un bouton de souris. Échap, Entrée, Tab, Suppr, Retour arrière et
     F1 à F12 gardent leurs rôles. Le clic gauche et le clic droit aussi (aller, viser, agir).
   - Un bouton de souris lié : il passe par le même chemin qu'une touche (toucheBas, 33-demarrage.js ; clvBas et clvHaut, 24d-clavier.js) ; la scène ne le voit
     plus (ni clic, ni glisser de caméra). Les boutons latéraux ne font plus jamais « page précédente » : on ne quitte plus le jeu par erreur. */
const TCH_ACTIONS = [['haut', 'Marcher vers le haut', 'dep'], ['gauche', 'Marcher vers la gauche', 'dep'], ['bas', 'Marcher vers le bas', 'dep'], ['droite', 'Marcher vers la droite', 'dep'], ['agir', 'Agir sur la case devant toi', 'dep'],
  ['camG', 'Tourner la caméra à gauche', 'cam'], ['camD', 'Tourner la caméra à droite', 'cam'], ['camH', 'Monter la caméra', 'cam'], ['camB', 'Descendre la caméra', 'cam'], ['camR', 'Revenir à la vue de départ', 'cam'],
  ['pause', 'Mettre en pause, reprendre', 'pause'], ['potion', 'Boire une potion de soin', 'labo']]; /* (potion : la potion de soin du labo, 03/12/2026, « rajouter dans les paramètres une touche pour pouvoir utiliser les potions de dj », Mathieu) */
const TCH_DEFAUT = { /* (les touches d'avant, telles quelles) */
  clic: { camG: ['KeyQ'], camD: ['KeyE'], camH: ['KeyW'], camB: ['KeyS'], camR: ['KeyR'], pause: ['KeyP', 'Space'], potion: ['KeyG', 'KeyH'] }, /* (potion : G, a cote des sorts ; H, la touche d'avant, marche toujours) */
  clavier: { haut: ['KeyW'], gauche: ['KeyA'], bas: ['KeyS'], droite: ['KeyD'], agir: ['KeyF'], camG: ['ArrowLeft', 'KeyQ'], camD: ['ArrowRight', 'KeyE'], camH: ['ArrowUp'], camB: ['ArrowDown'], camR: ['KeyC', 'KeyR'], pause: ['KeyP', 'Space'], potion: ['KeyG', 'KeyH'] } };
const TCH_DIR = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }, TCH_SOURIS = [1, 3, 4]; /* (clic molette, bouton latéral arrière, bouton latéral avant) */
const tchProfil = () => (cmdClavier() === commandesJeu.zqsd ? 'clavier' : 'clic');
const tchSortsDe = (P) => (P === 'clavier' ? commandesJeu.zqsd : commandesJeu.clavier);
function tchCodesSorts(P) { /* les touches des sorts de ce profil, avec leur double du pavé numérique */
  const L = []; CMD_ACTIONS.forEach(([a]) => { const k = (tchSortsDe(P)[a] || [])[0]; if (!k) return; L.push(k); if (/^Digit\d$/.test(k)) L.push('Numpad' + k.slice(5)); }); return L;
}
function tchBruts(a, P) { /* les deux cases d'une action, telles que rangées (ou celles d'origine) */
  const T = (commandesJeu.touches || {})[P], L = T && Array.isArray(T[a]) ? T[a] : (TCH_DEFAUT[P] || {})[a] || []; return [L[0] || '', L[1] || ''];
}
function tchCases(a, P) { P = P || tchProfil(); if (!(TCH_DEFAUT[P] || {})[a]) return ['', '']; const pris = a === 'agir' ? [] : tchCodesSorts(P);
  if (a === 'potion' && !(((commandesJeu.touches || {})[P] || {}).potion)) TCH_ACTIONS.forEach(([b]) => { if (b !== 'potion' && (TCH_DEFAUT[P] || {})[b]) tchBruts(b, P).forEach((c) => { if (c) pris.push(c); }); }); /* (03/12/2026 : la potion arrive apres coup ; tant qu'on ne l'a pas reglee, ses touches d'origine s'effacent devant une touche deja donnee a autre chose) */
  return tchBruts(a, P).map((c) => (c && pris.includes(c) ? '' : c)); }
const tchListe = (a, P) => tchCases(a, P).filter(Boolean);
const tchEst = (a, code, P) => !!code && tchCases(a, P).includes(code);
const tchDep = (code) => { for (const a in TCH_DIR) if (tchEst(a, code, 'clavier')) return a; return null; }; /* (la marche du jeu au clavier) */
function tchSourisLiee(b) { const code = 'Mouse' + b, P = tchProfil(); return tchCodesSorts(P).includes(code) || TCH_ACTIONS.some(([a]) => tchEst(a, code, P)); }
/* ---------- les libellés ---------- */
const tchLib = (a, P) => { const L = tchListe(a, P); return L.length ? libelleCode(L[0]) : '?'; }; /* (la première touche d'une action) */
const tchCourt = (t) => ({ 'Clic molette': 'Mol.', 'Souris 4': 'S4', 'Souris 5': 'S5', Espace: 'Esp.' }[t] || t); /* (sur la pastille d'un bouton de sort) */
const tchB = (c) => '<b>' + libelleCode(c) + '</b>';
function tchPaire(a, b, P, tous, un, deux) { /* « ← → ou A E : un quart de tour » ; une seule des deux actions a une touche : sa phrase à elle */
  const A = tchCases(a, P), B = tchCases(b, P), L = [];
  for (let i = 0; i < 2; i++) if (A[i] && B[i]) L.push(tchB(A[i]) + ' ' + tchB(B[i]));
  if (L.length && tchListe(a, P).length === L.length && tchListe(b, P).length === L.length) return L.join(' ou ') + ' : ' + tous + '.';
  const x = tchListe(a, P).map(tchB).join(' ou '), y = tchListe(b, P).map(tchB).join(' ou '); if (!x && !y) return '';
  return (x ? x + ' : ' + un + '. ' : '') + (y ? y + ' : ' + deux + '.' : '');
}
function tchTxtCamera(P) { P = P || tchProfil(); const r = tchListe('camR', P).map(tchB).join(' ou ');
  const t = [tchPaire('camG', 'camD', P, 'un quart de tour', 'un quart de tour à gauche', 'un quart de tour à droite'), tchPaire('camH', 'camB', P, 'la caméra monte ou descend', 'la caméra monte', 'la caméra descend'), r ? r + ' : la vue de départ.' : ''].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return t || 'Aucune touche ne bouge la caméra (réglable ci-dessous).';
}
function tchTxtPause(P) { const L = tchListe('pause', P || tchProfil()).map(tchB); return L.length ? L.join(' ou ') + ' : pause.' : 'Pause : le bouton en haut de l\'écran.'; }
/* ---------- régler ---------- */
function tchReservee(code) {
  if (['Escape', 'Enter', 'NumpadEnter', 'Tab'].includes(code)) return 'Échap, Entrée et Tab gardent leurs rôles : choisis une autre touche.';
  if (code === 'Delete' || code === 'Backspace') return 'Suppr et Retour arrière servent à vider une case : choisis une autre touche.';
  if (/^F\d+$/.test(code) || /^(Meta|OS|ContextMenu|PrintScreen)/.test(code)) return 'Cette touche est celle du navigateur ou de Windows : choisis-en une autre.';
  return '';
}
function tchPoser(a, P, i, code) { const T = (commandesJeu.touches = commandesJeu.touches || {}), Tp = (T[P] = T[P] || {}), L = tchBruts(a, P); if (code) { if (L[1 - i] === code) L[1 - i] = ''; } L[i] = code || ''; Tp[a] = L; }
function tchLiberer(code, P, sauf) { /* la touche quitte les autres actions (les sorts : cmdCapturer s'en charge) ; rend la phrase qui le dit */
  const sort = CMD_ACTIONS.some(([s]) => s === sauf), noms = [];
  TCH_ACTIONS.forEach(([b, nom]) => { if (b === sauf || !(TCH_DEFAUT[P] || {})[b] || (b === 'agir' && sort)) return; const L = tchBruts(b, P); if (!L.includes(code)) return;
    const vue = tchCases(b, P).includes(code); (commandesJeu.touches = commandesJeu.touches || {}); (commandesJeu.touches[P] = commandesJeu.touches[P] || {})[b] = L.map((c) => (c === code ? '' : c)); if (vue) noms.push(nom.charAt(0).toLowerCase() + nom.slice(1)); });
  return noms.length ? libelleCode(code) + ' servait à « ' + noms.join(' », « ') + ' » : elle n\'y sert plus.' : '';
}
function tchSortSur(code, P) { const K = tchSortsDe(P), s = CMD_ACTIONS.find(([a]) => { const k = (K[a] || [])[0]; return k && (k === code || (/^Digit\d$/.test(k) && code === 'Numpad' + k.slice(5))); }); return s ? s[1] : ''; }
{ const capturer0 = cmdCapturer; cmdCapturer = function (x) { const C = mnEtat.capture;
    if (!C || C.manette || !/^tch:/.test(String(C.action))) return capturer0.apply(this, arguments);
    const a = C.action.slice(4), P = tchProfil(), code = x[0]; let msg = '';
    if (code === 'Delete' || code === 'Backspace') tchPoser(a, P, C.slot, '');
    else { const sort = a === 'agir' ? '' : tchSortSur(code, P); msg = tchReservee(code) || (sort ? libelleCode(code) + ' lance déjà « ' + sort.charAt(0).toLowerCase() + sort.slice(1) + ' » : change d\'abord la touche de ce sort.' : '');
      if (!msg) { msg = tchLiberer(code, P, a); tchPoser(a, P, C.slot, code); } }
    mnEtat.capture = null; cmdSauver(); ouvrirCommandes(msg); }; }
/* ---------- Options > Commandes ---------- */
(() => { const st = document.createElement('style'); st.textContent = '.tch-l{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:5px 2px;border-bottom:1px solid rgba(128,128,128,.22)}.tch-l b{font-size:.86rem}.tch-c{display:flex;gap:6px}.tch-c .btn{min-width:64px;padding:5px 9px;font-size:.8rem}.tch-c .btn.vide{opacity:.55}';
  document.head.appendChild(st); })();
function tchLignesHtml() {
  const P = tchProfil(), C = mnEtat.capture, cap = C && !C.manette && /^tch:/.test(String(C.action)) ? C : null;
  const ligne = ([a, nom]) => { const L = tchCases(a, P);
    return '<div class="tch-l"><b>' + nom + '</b><div class="tch-c">' + [0, 1].map((i) => { const ici = cap && cap.action === 'tch:' + a && cap.slot === i;
      return '<button class="btn ' + (ici ? 'kamas' : 'discret' + (L[i] ? '' : ' vide')) + '" data-tch-changer="' + a + '" data-tch-case="' + i + '" data-info="' + (L[i] ? 'Changer cette touche' : 'Ajouter une deuxième touche') + '">' + (ici ? 'Appuie…' : L[i] ? libelleCode(L[i]) : '+') + '</button>'; }).join('') + '</div></div>'; };
  const bloc = (g, titre) => { const A = TCH_ACTIONS.filter(([a, , x]) => x === g && (TCH_DEFAUT[P] || {})[a]); return A.length ? '<div class="hdv-section">' + titre + '</div>' + A.map(ligne).join('') : ''; };
  return '<p class="hdv-aide" style="margin-top:10px">Toutes les touches se changent : touche une case, puis appuie sur une touche du clavier ou sur un bouton de la souris (clic molette, boutons latéraux). Deux cases par action. <b>Suppr</b> vide la case, <b>Échap</b> annule. Le clic gauche et le clic droit gardent leurs rôles.</p>' +
    bloc('dep', 'Se déplacer') + bloc('cam', 'La caméra') + bloc('pause', 'La pause') + bloc('labo', 'Le laboratoire');
}
{ const ouvrir0 = ouvrirCommandes; ouvrirCommandes = function () { /* la fenêtre redessinée garde sa place (les touches de la caméra sont en bas) */
    const el = () => { const c = document.getElementById('carte'); if (!c) return null; let x = c; while (x && x !== document.body) { if (x.scrollHeight > x.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return x; x = x.parentElement; } return c; };
    const deja = typeof modaleOuverte !== 'undefined' && modaleOuverte === 'commandes', e0 = deja ? el() : null, y = e0 ? e0.scrollTop : 0, r = ouvrir0.apply(this, arguments);
    if (deja && y) { const e1 = el(); if (e1) e1.scrollTop = y; }
    if (arguments[0] && typeof toast === 'function') toast(String(arguments[0])); /* (le message est aussi en bas de la fenêtre : on le voit où qu'on soit) */
    return r; }; }
window.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-tch-changer]') : null; if (!b) return;
  const a = b.dataset.tchChanger, i = +b.dataset.tchCase || 0, C = mnEtat.capture;
  mnEtat.capture = C && C.action === 'tch:' + a && C.slot === i ? null : { action: 'tch:' + a, slot: i, manette: false, avant: [] }; ouvrirCommandes(); }); /* (retoucher la case annule) */
/* ---------- les boutons de la souris ---------- */
const tch = { avale: {} };
const tchFaux = (code, e) => ({ code, key: '', repeat: false, target: e.target, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, isTrusted: e.isTrusted, souris: true, preventDefault() { /* rien */ }, stopPropagation() { /* rien */ } });
addEventListener('mousedown', (e) => { if (!TCH_SOURIS.includes(e.button)) return; const code = 'Mouse' + e.button; if (e.button !== 1) e.preventDefault(); /* (les boutons latéraux : jamais « page précédente », quel que soit le navigateur) */
  if (mnEtat.capture && !mnEtat.capture.manette) { e.preventDefault(); e.stopImmediatePropagation(); tch.avale[e.button] = true; cmdCapturer([code, '']); return; } /* (on règle une touche : ce bouton) */
  if (!tchSourisLiee(e.button)) return; e.preventDefault(); tch.avale[e.button] = true;
  if (typeof enAccueil !== 'undefined' && enAccueil) return; const f = tchFaux(code, e);
  try { if (typeof clvBas === 'function') clvBas(code, f); if (typeof toucheBas === 'function') toucheBas(f);
    if (tchEst('potion', code) && typeof combat !== 'undefined' && combat && combat.genre === 'repaire') boirePotionRp();
    if (tchEst('potion', code) && typeof boirePotionLabo === 'function' && typeof combat !== 'undefined' && combat && combat.genre === 'donjon') boirePotionLabo(); /* (un bouton de souris pour la potion du labo, 03/12/2026) */
  } catch (err) { console.error(err); } }, true);
addEventListener('mouseup', (e) => { if (!TCH_SOURIS.includes(e.button)) return; if (e.button !== 1) e.preventDefault(); /* (les boutons latéraux : jamais « page précédente ») */
  if (!tch.avale[e.button]) return; tch.avale[e.button] = false; e.preventDefault(); try { if (typeof clvHaut === 'function') clvHaut('Mouse' + e.button); } catch (err) { console.error(err); } }, true);
addEventListener('auxclick', (e) => { if (e.button === 3 || e.button === 4 || (e.button === 1 && tchSourisLiee(1))) e.preventDefault(); }, true);
/* la scène ne voit pas un bouton lié (ni clic, ni glisser de caméra) ; pendant un réglage non plus */
const tchCacher = (e) => { if (e.pointerType === 'mouse' && TCH_SOURIS.includes(e.button) && (tch.avale[e.button] || tchSourisLiee(e.button) || (mnEtat.capture && !mnEtat.capture.manette))) e.stopImmediatePropagation(); };
addEventListener('pointerdown', tchCacher, true); addEventListener('pointerup', tchCacher, true);
majToucheSorts();
