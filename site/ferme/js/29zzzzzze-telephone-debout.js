/* LE TELEPHONE TENU DEBOUT (30/12/2026, « Ameliore aussi le format vertical sur mobile, surtout quand on ouvre des choses comme la fiche perso, vagues etc. », Mathieu). Le dessin et la regle commune :
   css/telephone-debout.css. Ici, le peu de code qu'il faut, et seulement quand html.tel-neuf est la (comptes de test) et que le telephone est debout :
   - pdTextes : les tailles de texte des feuilles de style ont un plancher (14 px pour ce qui se lit), qui ne joue que dans les fenetres, debout ; ailleurs, le calcul rend la taille d'origine ;
   - pdPoser : apres chaque fenetre dessinee, la page prend la hauteur qu'il faut, les colonnes deviennent des onglets (PD_VUES), le detail devient une feuille qui monte du bas (PD_FEUILLES).
   Rien ne tourne a chaque image : tout part d'un changement dans la fenetre, et rien n'est ecrit si rien n'a change */
const PD = { mq: matchMedia('(orientation: portrait) and (max-width: 599px)'), lues: new WeakSet(), fen: null, vue: {}, feuille: '', monte: false };
const pdIci = () => PD.mq.matches && document.documentElement.classList.contains('tel-neuf');
/* fenetre : [ou poser les onglets (juste avant), les colonnes, leurs noms] ; sans noms, le titre de chaque colonne */
const PD_VUES = {
  vagues: ['.vg-mons, .vg-trois', '.vg-mons, .vg-col'], 'labo-prepa': ['.vg-trois', '.vg-col'], 'ambre-prepa': ['.vg-trois', '.vg-col'],
  grange: ['.gr-corps', '.gr-gauche, .gr-droite', ['Ce que tu as', 'La grange']], 'coffre-commun': ['.cc-deux', '.cc-col', ['Ton sac', 'Le coffre']],
  perso: ['.fp-detail', null, ['Sac', 'Caractéristiques', 'Ensembles']],
};
/* fenetre : [le detail, ce qui l'ouvre] */
const PD_FEUILLES = {
  perso: ['.fp-detail', '[data-fp-sel], [data-fp-slot], [data-fp-pano]'], bestiaire: ['.bx-droite', '[data-fiche-monstre]'], grange: ['.gr-detail', '[data-grange-case]'], forge: ['.fg2-fiche', '[data-fg2-sel]'],
};
/* fenetre : [la longue explication, le titre a cote duquel elle se replie derriere un « ? »] */
const PD_AIDES = { vagues: [['.vie-alerte.empile > small', '.vie-alerte.empile b'], ['.cm-carte > .cm-aide', '.cm-t > b'], ['.vg-rv > .vg-aide', '.vg-rv-reste']], 'coffre-commun': [['.cc-aide', '.cc-intro']], forge: [['.fg2-aide', '.forge-stock > .puce']] };
/* ---------------- LES TEXTES ---------------- */
const pdTaille = (v) => { const m = /^([^(]*?)(\d*\.?\d+)(rem|px)(?=[\s/]|$)/.exec(v); if (!m) return ''; const t = m[2] + m[3], px = +m[2] * (m[3] === 'rem' ? 14 : 1); if (px >= 14 || px < 6) return ''; return m[1] + 'max(' + t + ', var(' + (px >= 8.6 ? '--pd-t' : '--pd-p') + ', 0px))' + v.slice(m[0].length); };
function pdRegles(L) { for (const r of L) { if (r.cssRules && r.cssRules.length && !r.selectorText) { pdRegles(r.cssRules); continue; } const s = r.style; if (!s || !r.selectorText) continue;
  for (const p of ['font-size', 'font']) { const v = s.getPropertyValue(p); if (!v) continue; const n = pdTaille(v.trim()); if (n) s.setProperty(p, n, s.getPropertyPriority(p)); if (p === 'font-size') break; } } }
function pdTextes() { for (const f of document.styleSheets) { if (PD.lues.has(f)) continue; if (/telephone-debout/.test(f.href || '')) { PD.lues.add(f); continue; }   /* (ses tailles sont deja choisies) */
  let L = null; try { L = f.cssRules; } catch (e) { /* une feuille d'ailleurs */ } if (L) pdRegles(L); PD.lues.add(f); } }
/* ---------------- LES FENETRES ---------------- */
function pdSegs(C, fen, VUES = PD_VUES, vue = PD.vue) {   /* (VUES et vue : le telephone couche, 29zzzzzzh, a les siens) */
  const V = VUES[fen]; if (!V) return; const ici = C.querySelector(V[0]); if (!ici) return; const cols = V[1] ? [...C.querySelectorAll(V[1])].filter((e) => e.offsetParent || e.hasAttribute('data-pd-cache')) : null; if (cols && cols.length < 2) return;
  const noms = V[2] || cols.map((c) => { const h = c.querySelector('h3, h4'), t = h && h.firstChild ? h.firstChild.textContent.trim() : ''; return c.matches('.vg-mons') ? 'Monstres' : (t || '?') + (c.querySelector('.vg-ok') ? '\u00a0✓' : ''); }), k = Math.min(vue[fen] || 0, noms.length - 1);
  let s = ici.previousElementSibling; if (!s || !s.classList.contains('pd-segs')) { s = document.createElement('div'); s.className = 'pd-segs'; s.innerHTML = noms.map((n, i) => '<button type="button" data-pd-vue="' + i + '">' + n + '</button>').join(''); ici.before(s); }
  [...s.children].forEach((b, i) => { if (b.textContent !== noms[i]) b.textContent = noms[i]; const v = String(i === k); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); if (cols) cols.forEach((c, i) => c.toggleAttribute('data-pd-cache', i !== k)); if (C.dataset.pdVue !== String(k)) C.dataset.pdVue = k;
}
function pdFeuille(C, fen, P = PD) {
  const F = PD_FEUILLES[fen], d = F && C.querySelector(F[0]); if (!d) return; d.classList.add('pd-detail'); const oui = P.feuille === fen; if (d.classList.contains('pd-feuille') === oui) return;
  d.classList.toggle('pd-feuille', oui); if (oui) { const v = document.createElement('div'), x = document.createElement('button'); v.className = 'pd-voile'; x.className = 'pd-croix'; x.type = 'button'; x.setAttribute('aria-label', 'Fermer la fiche'); d.before(v); d.prepend(x); if (P.monte) { d.classList.add('pd-monte'); P.monte = false; } d.scrollTop = 0; }
  else C.querySelectorAll('.pd-voile, .pd-croix').forEach((e) => e.remove());
}
function pdAides(C, fen, A = PD_AIDES) { (A[fen] || []).forEach(([q, ou]) => { const p = C.querySelector(q), t = C.querySelector(ou); if (!p || !t || p.hasAttribute('data-pd-cache')) return; p.setAttribute('data-pd-cache', ''); t.insertAdjacentHTML('beforeend', aideQ(p.textContent.trim())); t.lastElementChild.classList.add('pd-q'); }); }
function pdPoser() {
  const M = $('modale'), C = $('carte'); if (!pdIci() || !M.classList.contains('ouverte')) { if (PD.fen !== null) pdRanger(C); return; }
  pdTextes(); const fen = modaleOuverte, neuve = PD.fen !== fen; if (neuve) { PD.fen = fen; PD.vue[fen] = 0; delete C.dataset.pdVue; C.classList.remove('pd-plein'); if (PD.feuille !== fen) PD.feuille = ''; }
  pdSegs(C, fen); pdFeuille(C, fen); pdAides(C, fen);
  const t = C.firstElementChild; if (t && C.querySelector(':scope > :is(.vg-onglets, .fp-onglets, .hdv-tete)')) { const h = t.offsetHeight + 'px'; if (C.style.getPropertyValue('--pd-tete') !== h) C.style.setProperty('--pd-tete', h); }
  if (!C.classList.contains('pd-plein') && C.scrollHeight > M.clientHeight * .74) C.classList.add('pd-plein');
}
/* une autre vue : si ses onglets etaient colles en haut, le contenu repart juste sous eux ; s'il tombe sous le bas de la fenetre, on descend jusqu'a lui */
function pdRemonter(C, s) {
  const y = C.scrollTop, a = s.getBoundingClientRect().top; C.scrollTop = 0; const n = s.getBoundingClientRect().top; if (getComputedStyle(s).position === 'sticky') { C.scrollTop = Math.min(y, Math.max(0, n - a)); return; } C.scrollTop = y;
  const pied = C.querySelector(':scope > .vg-pied, :scope > .act-bas'), bas = pied ? pied.getBoundingClientRect().top : C.getBoundingClientRect().bottom, col = [...C.querySelectorAll('.vg-mons, .vg-col, .cc-col')].find((e) => e.offsetParent), h = col ? Math.min(col.offsetHeight, 300) : 0, manque = s.getBoundingClientRect().bottom + 10 + h - bas;
  if (manque > 0) { const t = C.querySelector(':scope > .vg-onglets') || C.firstElementChild; C.scrollBy({ top: Math.min(manque, s.getBoundingClientRect().top - t.getBoundingClientRect().bottom - 8), behavior: 'smooth' }); }
}
function pdRanger(C) { PD.fen = null; PD.feuille = ''; C.classList.remove('pd-plein'); delete C.dataset.pdVue; C.style.removeProperty('--pd-tete'); C.querySelectorAll('.pd-segs, .pd-voile, .pd-croix, .pd-q').forEach((e) => e.remove()); C.querySelectorAll('[data-pd-cache]').forEach((e) => e.removeAttribute('data-pd-cache')); C.querySelectorAll('.pd-detail').forEach((e) => e.classList.remove('pd-detail', 'pd-feuille', 'pd-monte')); }
if (TEL) {
  const M = $('modale'), C = $('carte'), poser = () => { try { pdPoser(); } catch (e) { if (!PD.dit) { PD.dit = 1; console.warn('telephone debout', e); } } };
  new MutationObserver(poser).observe(C, { childList: true, subtree: true }); new MutationObserver(poser).observe(M, { attributes: true, attributeFilter: ['class'] }); PD.mq.addEventListener('change', poser);
  { const t0 = telNeuf; telNeuf = function () { const r = t0.apply(this, arguments); if (!PD.pret && pdIci()) { PD.pret = true; pdTextes(); } return r; }; }   /* (les textes sont prets avant la premiere fenetre) */
  window.addEventListener('click', (e) => { const x = e.target && e.target.closest ? e.target : null; if (!x || !pdIci()) return;
    const v = x.closest('[data-pd-vue]'); if (v && v.closest('.pd-segs')) { e.stopImmediatePropagation(); PD.vue[PD.fen] = +v.dataset.pdVue; son('clic'); poser(); pdRemonter(C, v.closest('.pd-segs')); return; }
    if (x.closest('.pd-voile, .pd-croix')) { e.stopImmediatePropagation(); PD.feuille = ''; son('clic'); const r = PD.retour && modaleOuverte === 'bestiaire' && C.querySelector('[data-retour-vagues]'); PD.retour = false; if (r) r.click(); else poser(); return; }   /* (la fiche ouverte depuis la vague : on revient a la vague) */
    PD.retour = !!x.closest('.vg-mon');
    for (const f in PD_FEUILLES) if (x.closest(PD_FEUILLES[f][1]) && x.closest('#carte')) { PD.monte = PD.feuille !== f; PD.feuille = f; setTimeout(poser, 0); return; }
    if (x.closest('[data-equiper], [data-retirer], [data-fp-onglet], [data-fp-filtre]')) PD.feuille = '';
    if (x.closest('#carte :is(.fp-onglets, .vg-onglets, .hdv-tete) button, #carte .hdv-cats button')) setTimeout(() => { C.scrollTop = 0; }, 0);
  }, true);
}
