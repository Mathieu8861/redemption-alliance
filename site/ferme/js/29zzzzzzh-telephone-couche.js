/* LE TELEPHONE TENU COUCHE (30/12/2026, Mathieu : « je parlais du format horizontal »). Le dessin et la regle commune : css/telephone-couche.css. Ici, le peu de code qu'il faut, avec les outils du
   format debout (29zzzzzze : pdTextes, pdSegs, pdFeuille, pdAides), et seulement quand html.tel-neuf est la (comptes de test) et que le telephone est couche :
   - pcColonnes : une fenetre en une seule pile devient deux colonnes (.pc-col), chacune garde sa hauteur de defilement meme quand la fenetre se redessine ;
   - pcPoser : apres chaque fenetre dessinee, la place du titre (les onglets vont a cote), la page pleine ou la petite carte, le detail pose a cote de la liste.
   Rien ne tourne a chaque image : tout part d'un changement dans la fenetre */
const PC = { mq: matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)'), fen: null, plein: false, vue: {}, feuille: '', monte: false, defil: {} };
const pcIci = () => PC.mq.matches && document.documentElement.classList.contains('tel-neuf');
/* fenetre : ce qui va dans la colonne de droite (le reste va a gauche ; le titre, les onglets et le pied ne bougent pas) */
const PC_COLS = { vagues: '.vg-trois', 'labo-prepa': '.vg-trois', 'ambre-prepa': '.vg-trois', forge: '.fg2-fiche', concasseur: '.fg2-l', enclos: '.enc-bete', geliere: '.gl-ligne', arene: '.hdv-section', ileboss: '.hdv-section',
  /* (le Casino, 30/12/2026 : le jeu a gauche, la mise et le bouton pour jouer a droite, toujours visibles ; a la roulette, le tapis a droite) */
  machine: '.hdv-section, .cas-gains, .cas-mise, .btn', roulette: '.cas-tapis, .cas-jetons, .cas-jetons + div', blackjack: '.hdv-aide, .cas-res, .cas-mise, .btn, .bj-actions, .bj-attente', course: '.cas-mise, .btn', poker: '.pk-score, .pk-dit, .cas-res, .bj-actions, .btn', 'roue-leg': '.hdv-aide, .roue-res, .boutons' };
const PC_DES = ['arene', 'ileboss'];   /* (ici, tout ce qui suit passe aussi a droite) */
/* fenetres deja faites de deux colonnes : [ce qui les contient, les colonnes] */
const PC_DEJA = { perso: ['.fp-corps', '.fp-bloc'], bestiaire: ['.bx-corps', '.bx-gauche, .bx-droite'], grange: ['.gr-corps', '.gr-gauche, .gr-droite'], 'coffre-commun': ['.cc-deux', '.cc-col'], eveil: ['.ev-autel', '.ev-autel > div'], 'fusion-pieces': ['.ev-autel', '.ev-autel > div'] };
const PC_VUES = { vagues: ['.vg-trois', '.vg-col'], 'labo-prepa': ['.vg-trois', '.vg-col'], 'ambre-prepa': ['.vg-trois', '.vg-col'] };
const PC_AIDES = { vagues: [['.vie-alerte.empile > small', '.vie-alerte.empile b'], ['.cm-carte > .cm-aide', '.cm-t > b'], ['.vg-rv > .vg-aide', '.vg-rv-reste']], 'coffre-commun': [['.cc-aide', '.cc-intro']], forge: [['.fg2-aide', '.forge-stock > .puce']] };
const PC_FEUILLES = ['perso', 'grange'];   /* (le detail vient de PD_FEUILLES ; ailleurs, il a deja sa colonne) */
const PC_FIXES = 'h2, .vg-onglets, .hdv-tete, .vg-pied, .act-bas, .pc-cols';
function pcColonnes(C, fen) {
  const q = PC_COLS[fen], D = q && [...C.children].find((e) => e.matches(q)); if (D && !C.querySelector(':scope > .pc-cols')) {
    const B = document.createElement('div'), G = document.createElement('div'), R = document.createElement('div'); B.className = 'pc-cols'; G.className = 'pc-col'; R.className = 'pc-col'; const L = [...C.children].filter((e) => !e.matches(PC_FIXES)), V = new Set(L.filter((e) => e.matches(q + ', .pd-segs')));
    D.before(B); let suite = false; L.forEach((e) => { if (e === D && PC_DES.includes(fen)) suite = true; (suite || V.has(e) || (e.matches('.hdv-section') && e.nextElementSibling === B) ? R : G).append(e); }); B.append(G, R); }
  const J = PC_DEJA[fen], deux = !!(C.querySelector(':scope > .pc-cols') || (J && C.querySelector(':scope > ' + J[0]))); if (C.classList.contains('pc-deux') !== deux) C.classList.toggle('pc-deux', deux);
  { const i = fen === 'coffre-commun' && C.querySelector(':scope > .cc-intro'), c = i && C.querySelectorAll('.cc-col')[1]; if (c) { i.dataset.pcVient = ''; c.append(i); } }   /* (la règle du coffre se lit dans le coffre : deux lignes de moins au-dessus des pièces) */
  if (!deux) return; const cols = [...C.querySelectorAll(J ? J[1] : '.pc-col')]; cols.forEach((c, i) => { if (c.dataset.pcCol) return; const k = fen + i; c.dataset.pcCol = k; if (PC.defil[k]) c.scrollTop = PC.defil[k]; c.addEventListener('scroll', () => { PC.defil[k] = c.scrollTop; }, { passive: true }); });
}
function pcTitre(C) {   /* (la largeur du titre et celle des boutons de droite : les onglets se mettent entre les deux) */
  const h = C.firstElementChild; if (!h || !h.matches('h2, .fp-tete')) return; const g = h.getBoundingClientRect(), r = document.createRange(); let x = g.left, y = g.right;
  if (h.matches('h2')) { for (const n of h.childNodes) { if (n.nodeType === 3 ? !n.nodeValue.trim() : n.matches('button')) continue; r.selectNodeContents(n); x = Math.max(x, r.getBoundingClientRect().right); } }
  for (const b of h.querySelectorAll(':scope > button, :scope > .fp-kamas')) y = Math.min(y, b.getBoundingClientRect().left);
  const d = parseFloat(getComputedStyle(h).paddingRight) || 0, T = { '--pc-titre': Math.ceil(x - g.left + 14) + 'px', '--pc-boutons': Math.ceil(g.right - y - d + 9) + 'px' }; for (const k in T) if (C.style.getPropertyValue(k) !== T[k]) C.style.setProperty(k, T[k]);
}
function pcPoser() {
  const M = $('modale'), C = $('carte'); if (!pcIci() || !M.classList.contains('ouverte')) { if (PC.fen !== null) pcRanger(C); return; }
  pdTextes(); const fen = modaleOuverte; if (PC.fen !== fen) { PC.fen = fen; PC.plein = false; PC.defil = {}; PC.vue[fen] = 0; C.classList.remove('pc-plein', 'pc-deux'); if (PC.feuille !== fen) PC.feuille = ''; }
  pcColonnes(C, fen); if (C.classList.contains('pc-deux')) PC.plein = true; pdSegs(C, fen, PC_VUES, PC.vue); if (PC_FEUILLES.includes(fen)) pdFeuille(C, fen, PC); pdAides(C, fen, PC_AIDES);
  if (!PC.plein && C.scrollHeight > M.clientHeight * .8) PC.plein = true; if (C.classList.contains('pc-plein') !== PC.plein) C.classList.toggle('pc-plein', PC.plein);
  pcTitre(C);
}
function pcRanger(C) { PC.fen = null; PC.feuille = ''; C.classList.remove('pc-plein', 'pc-deux'); C.style.removeProperty('--pc-titre'); C.style.removeProperty('--pc-boutons'); C.querySelectorAll(':scope > .pc-cols').forEach((B) => { B.querySelectorAll(':scope > .pc-col').forEach((c) => B.before(...c.childNodes)); B.remove(); }); { const i = C.querySelector('[data-pc-vient]'), h = C.querySelector(':scope > h2'); if (i && h) { delete i.dataset.pcVient; h.after(i); } } C.querySelectorAll('[data-pc-col]').forEach((e) => delete e.dataset.pcCol); pdRanger(C); }
if (TEL) {
  const M = $('modale'), C = $('carte'), poser = () => { try { pcPoser(); } catch (e) { if (!PC.dit) { PC.dit = 1; console.warn('telephone couche', e); } } };
  new MutationObserver(poser).observe(C, { childList: true, subtree: true }); new MutationObserver(poser).observe(M, { attributes: true, attributeFilter: ['class'] }); PC.mq.addEventListener('change', poser);
  { const t0 = telNeuf; telNeuf = function () { const r = t0.apply(this, arguments); if (!PC.pret && pcIci()) { PC.pret = true; pdTextes(); } return r; }; }
  window.addEventListener('click', (e) => { const x = e.target && e.target.closest ? e.target : null; if (!x || !pcIci()) return;
    const v = x.closest('[data-pd-vue]'); if (v && v.closest('.pd-segs')) { e.stopImmediatePropagation(); PC.vue[PC.fen] = +v.dataset.pdVue; son('clic'); poser(); const c = v.closest('.pc-col'); if (c) c.scrollTop = 0; return; }
    if (x.closest('.pd-voile, .pd-croix')) { e.stopImmediatePropagation(); PC.feuille = ''; son('clic'); poser(); return; }
    for (const f of PC_FEUILLES) if (x.closest(PD_FEUILLES[f][1]) && x.closest('#carte')) { PC.monte = PC.feuille !== f; PC.feuille = f; setTimeout(poser, 0); return; }
    if (x.closest('[data-equiper], [data-retirer], [data-fp-onglet], [data-fp-filtre]')) PC.feuille = '';
    if (x.closest('#carte :is(.fp-onglets, .vg-onglets, .hdv-tete) button, #carte .hdv-cats button')) { PC.defil = {}; setTimeout(() => { C.scrollTop = 0; }, 0); }
  }, true);
}
