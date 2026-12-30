/* LA CARTE B DES PARTIES (13/12/2026, maquettes/cartes-parties/refontes.html, « Oui, branche-les », Mathieu) : la carte « Tes parties » en grand decor, le nom,
   la classe et le niveau en haut, le perso debout sur un socle de pierre grise (cote en pierres du chateau, dessus en dalles) dont le cercle eclaire porte
   la marque de sa classe (Cra : une cible et des fleches ; Iop : une couronne de flammes et des epees ; Osamodas : des empreintes et des griffures), la
   vague et les kamas en bas. A L'ESSAI : le compte de Mathieu et le jeu sur son PC seulement (estAdmin) ; les joueurs gardent la carte d'avant.
   « fais en sorte qu'ils aient tous la meme taille en hauteur » (13/12) : chaque portrait est mis a la meme hauteur, coiffe comprise, quelle que soit la classe.
   Les pieds sont poses au milieu du cercle, le perso devant le socle (« il manque les jambes », 13/12 : dans la maquette le socle les cachait). */
const CARTE_B = { corps: 1.1, hauteur: 200, pieds: 96, decalage: { osa: -6 }, echelle: { cra: 1.12 } }; /* (echelle, 14/12/2026 : « augmenter un peu la taille du Cra dans sa carte, les autres sont plus grands que lui », Mathieu) */
const carteBOk = () => SORTIE_160 || (typeof estAdmin === 'function' && estAdmin()); /* (SORTIE_160 : pour tous a la 1.6.0, 02-donnees.js) */
function socleCarteB(classe, c2) {
  const gris = ['#a29b91', '#8b857c', '#b3aca1', '#958f86'];
  let g = 3; const rnd = () => { g = (g * 16807) % 2147483647; return (g - 1) / 2147483646; };
  const W = 160, cx = 80, rx = 75, ry = 19, top = 22, haut = 14, k = ry / rx, f = (n) => n.toFixed(1);
  const pt = (phi, dy) => f(cx - rx * Math.cos(phi)) + ',' + f(top + ry * Math.sin(phi) + dy);
  let cote = '', phi = 0;   /* la tranche : chaque pierre suit le cylindre */
  while (phi < Math.PI - 0.01) { const d = Math.min(Math.PI - phi, 0.32 + rnd() * 0.22), a0 = phi + 0.025, a1 = phi + d - 0.025, n = 6, h = [], b = [], hl = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; h.push(pt(a, 1.6)); b.unshift(pt(a, haut - 1.6)); hl.push(pt(a0 + (a1 - a0) * (0.15 + 0.5 * i / n), 3.2)); }
    cote += '<polygon points="' + h.concat(b).join(' ') + '" fill="' + gris[Math.floor(rnd() * 4)] + '" stroke="#3a332d" stroke-width="1.4" stroke-linejoin="round"/><polyline points="' + hl.join(' ') + '" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.6" stroke-linecap="round"/>';
    phi += d; }
  let dalles = '';   /* le dessus : huit dalles en couronne et une pierre ronde au milieu */
  for (let i = 0; i < 8; i++) { const a0 = (i / 8) * Math.PI * 2 + 0.2, a1 = ((i + 1) / 8) * Math.PI * 2 + 0.2, p = (a, s) => f(cx + Math.cos(a) * rx * s) + ',' + f(top + Math.sin(a) * ry * s), arc = [], arcIn = [];
    for (let j = 0; j <= 4; j++) { arc.push(p(a0 + (a1 - a0) * j / 4, 1.02)); arcIn.unshift(p(a0 + (a1 - a0) * j / 4, 0.5)); }
    dalles += '<polygon points="' + arc.concat(arcIn).join(' ') + '" fill="' + gris[(i * 3) % 4] + '" stroke="#3a332d" stroke-width="1.3" stroke-linejoin="round"/>'; }
  dalles += '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx * 0.5 + '" ry="' + ry * 0.5 + '" fill="#a39d94" stroke="#3a332d" stroke-width="1.3"/>';
  /* le cercle de la classe, dessine a plat sur le dessus */
  const surf = (x, y) => [cx + x, top + y * k], lum = 'style="filter:drop-shadow(0 0 2px ' + c2 + ') drop-shadow(0 0 5px ' + c2 + ')"';
  const ell = (r, w, coul, plus) => '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + f(r) + '" ry="' + f(r * k) + '" fill="none" stroke="' + coul + '" stroke-width="' + w + '" ' + (plus || '') + '/>';
  let o = ell(rx * 0.84, 6, c2, 'opacity=".35" style="filter:blur(3px)"');
  if (classe === 'cra') {
    o += ell(rx * 0.84, 2.2, '#fff', lum) + ell(rx * 0.6, 1.8, '#fff', lum) + ell(rx * 0.34, 1.6, c2, lum);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3, ax = Math.cos(a), ay = Math.sin(a), r1 = rx * 0.82, r2 = rx * 0.62;
      const [x1, y1] = surf(ax * r1, ay * r1), [x2, y2] = surf(ax * r2, ay * r2), [p1x, p1y] = surf(ax * r2 + ax * 6 - ay * 4, ay * r2 + ay * 6 + ax * 4), [p2x, p2y] = surf(ax * r2 + ax * 6 + ay * 4, ay * r2 + ay * 6 - ax * 4);
      o += '<path d="M' + f(x1) + ',' + f(y1) + ' L' + f(x2) + ',' + f(y2) + ' M' + f(p1x) + ',' + f(p1y) + ' L' + f(x2) + ',' + f(y2) + ' L' + f(p2x) + ',' + f(p2y) + '" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" ' + lum + '/>'; }
  } else if (classe === 'iop') {
    o += ell(rx * 0.7, 2, '#fff', lum);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r0 = rx * 0.72, h = 9 + (i % 2) * 5, [bx, by] = surf(Math.cos(a) * r0, Math.sin(a) * r0), lx = Math.cos(a + 1.57) * 4, ly = Math.sin(a + 1.57) * 4 * k;
      o += '<path d="M' + f(bx - lx) + ',' + f(by - ly) + ' Q' + f(bx + Math.cos(a) * 3) + ',' + f(by - h * 0.6) + ' ' + f(bx) + ',' + f(by - h) + ' Q' + f(bx - Math.cos(a) * 2) + ',' + f(by - h * 0.4) + ' ' + f(bx + lx) + ',' + f(by + ly) + ' Z" fill="' + (i % 2 ? '#ffd27a' : c2) + '" opacity=".95" ' + lum + '/>'; }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, r0 = rx * 0.42, [x, y] = surf(Math.cos(a) * r0, Math.sin(a) * r0), d = Math.cos(a) * 7, e = Math.sin(a) * 7 * k;
      o += '<path d="M' + f(x - d) + ',' + f(y - e) + ' L' + f(x + d) + ',' + f(y + e) + ' M' + f(x - e * 0.6) + ',' + f(y + d * 0.35 * k) + ' L' + f(x + e * 0.6) + ',' + f(y - d * 0.35 * k) + '" stroke="#fff" stroke-width="1.8" stroke-linecap="round" ' + lum + '/>'; }
  } else if (classe === 'roub') {   /* (le Roublard a l'essai, 13/12/2026 : un viseur et six balles du barillet en couronne, une petite bombe au milieu) */
    o += ell(rx * 0.84, 2.2, '#fff', lum) + ell(rx * 0.5, 1.8, c2, lum);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, [x1, y1] = surf(Math.cos(a) * rx * 0.36, Math.sin(a) * rx * 0.36), [x2, y2] = surf(Math.cos(a) * rx * 0.64, Math.sin(a) * rx * 0.64);
      o += '<path d="M' + f(x1) + ',' + f(y1) + ' L' + f(x2) + ',' + f(y2) + '" stroke="#fff" stroke-width="1.8" stroke-linecap="round" ' + lum + '/>'; }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, [x, y] = surf(Math.cos(a) * rx * 0.7, Math.sin(a) * rx * 0.7); o += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="3.4" ry="' + f(3.4 * k + 0.9) + '" fill="#fff" ' + lum + '/>'; }
    const [bx, by] = surf(0, 0); o += '<ellipse cx="' + f(bx) + '" cy="' + f(by) + '" rx="5.5" ry="' + f(5.5 * k + 1.5) + '" fill="#2a1a0c" stroke="#fff" stroke-width="1.3" ' + lum + '/><path d="M' + f(bx + 3) + ',' + f(by - 2) + ' q4,-5 7,-3" stroke="' + c2 + '" stroke-width="1.5" fill="none" ' + lum + '/>';
  } else {
    o += ell(rx * 0.84, 2.2, '#fff', lum);
    const patte = (x, y, rot) => { const c = Math.cos(rot), s = Math.sin(rot), q = (u, v) => surf(x + u * c - v * s, y + u * s + v * c), [x0, y0] = q(0, 0);
      let p = '<ellipse cx="' + f(x0) + '" cy="' + f(y0) + '" rx="4.6" ry="' + f(3.8 * k + 1.2) + '" fill="#fff" ' + lum + '/>';
      [[-5, -5], [-1.7, -7.2], [1.7, -7.2], [5, -5]].forEach(([u, v]) => { const [dx, dy] = q(u, v); p += '<ellipse cx="' + f(dx) + '" cy="' + f(dy) + '" rx="1.8" ry="' + f(1.8 * k + 0.6) + '" fill="#fff" ' + lum + '/>'; }); return p; };
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5, r0 = rx * 0.6; o += patte(Math.cos(a) * r0, Math.sin(a) * r0, a + Math.PI / 2); }
    for (let i = 0; i < 2; i++) { const a = i * Math.PI + 0.1; for (let j = 0; j < 3; j++) { const [x1, y1] = surf(Math.cos(a) * rx * 0.25 + (j - 1) * 5, Math.sin(a) * rx * 0.25 - 6), [x2, y2] = surf(Math.cos(a) * rx * 0.25 + (j - 1) * 5 + 4, Math.sin(a) * rx * 0.25 + 6);
      o += '<path d="M' + f(x1) + ',' + f(y1) + ' L' + f(x2) + ',' + f(y2) + '" stroke="' + c2 + '" stroke-width="1.6" stroke-linecap="round" ' + lum + '/>'; } }
  }
  const H = top + ry + haut + 8, id = 'cb' + classe;
  return '<svg class="socle-b" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '"/></clipPath></defs>' +
    '<ellipse cx="' + cx + '" cy="' + (top + haut + 4) + '" rx="' + (rx + 3) + '" ry="' + ry + '" fill="rgba(0,0,0,.35)"/>' +
    '<path d="M' + (cx - rx) + ',' + top + ' A' + rx + ',' + ry + ' 0 0 0 ' + (cx + rx) + ',' + top + ' L' + (cx + rx) + ',' + (top + haut) + ' A' + rx + ',' + ry + ' 0 0 1 ' + (cx - rx) + ',' + (top + haut) + ' Z" fill="#3a332d"/>' + cote +
    '<path d="M' + (cx - rx) + ',' + top + ' L' + (cx - rx) + ',' + (top + haut) + ' A' + rx + ',' + ry + ' 0 0 0 ' + (cx + rx) + ',' + (top + haut) + ' L' + (cx + rx) + ',' + top + '" fill="none" stroke="#2a1a0c" stroke-width="2.6"/>' +
    '<g clip-path="url(#' + id + ')"><ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '" fill="#3a332d"/>' + dalles + '</g>' +
    '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#2a1a0c" stroke-width="2.6"/>' + o + '</svg>';
}
/* le portrait a la hauteur commune (appele a chaque portrait pose, par lnTaillePortrait) */
function carteBTaille(im, h) {
  const he = im.closest('.heros'), cl = he && he.dataset.cl, sc = im.closest('.scene'); if (!h || !sc) return; im.dataset.cbH = h; /* (gardee pour le recalcul quand la fenetre change de taille, plus bas) */
  /* (14/12/2026 : la carte plus basse sur PC, css) : la place se lit sur la carte, entre le bas du niveau et la ligne des pieds, au lieu de chiffres fixes */
  const niv = he && he.querySelector('.niv'), pieds = parseFloat(getComputedStyle(im).bottom) || CARTE_B.pieds, enBas = !!niv && niv.offsetTop > sc.clientHeight / 2, nomCl = enBas && he.querySelector('.cl'), hautLib = nomCl ? nomCl.offsetTop + nomCl.offsetHeight + 32 : niv && niv.offsetHeight ? niv.offsetTop + niv.offsetHeight + 6 : 116;   /* (enBas, 27/12/2026 : le niveau en plaque sur le socle ; le perso garde sa taille, sa coiffe monte dans la place liberee) */
  const dispo = sc.clientHeight - pieds - hautLib, cible = Math.min(CARTE_B.hauteur, dispo > 60 ? dispo : CARTE_B.hauteur);
  /* (27/12/2026, « le Cra il est tout petit dans sa carte mdr », Mathieu, sous le casque de Crocabulia : la hauteur commune comptait les cornes, le corps rapetissait. Pour les persos
     photographies en jeu, tous a la meme echelle, c'est le corps qui a la hauteur commune ; une coiffe tres haute monte derriere le niveau, d'un quart de la hauteur au plus) */
  const corpsB = typeof PORTRAIT_HEROS !== 'undefined' && /^(iop|cra|osa|roub)$/.test(cl) && lnPhotoRefaite(im.src) ? PORTRAIT_HEROS.h * PORTRAIT_HEROS.corps * 0.8 * ECHELLE_HEROS * CARTE_B.corps : 0;
  if (corpsB) { im.style.scale = (cible / Math.max(Math.min(h, corpsB), h * 0.72) * (typeof CLASSES_STYLE_ICI !== 'undefined' && CLASSES_STYLE_ICI ? 1 : CARTE_B.echelle[cl] || 1)).toFixed(3); im.style.translate = ((CARTE_B.decalage[cl] || 0)) + 'px 0'; return; }
  im.style.scale = (cible / h * (CARTE_B.echelle[cl] || 1)).toFixed(3); im.style.translate = ((CARTE_B.decalage[cl] || 0)) + 'px 0';
}
/* (17/12/2026, « verifie la carte B en responsive », Mathieu) : la carte change de hauteur avec la fenetre (410 px, 320 px sur un portable) ; sans recalcul, une
   fenetre agrandie ou un ecran tourne laissait le perso a son ancienne taille, la tete sous le nom et le niveau. On le remet a la place libre apres chaque changement. */
{ let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { document.querySelectorAll('#accueil-carte .carte-b .perso[data-cb-h]').forEach((im) => { try { carteBTaille(im, +im.dataset.cbH); } catch (e) { /* rien */ } }); }, 150); }); }
function carteBHabiller() {
  const carte = document.getElementById('accueil-carte'), grille = carte && carte.querySelector('.heros-grille'); if (!grille || !carteBOk()) return;
  grille.classList.add('carte-b');
  grille.querySelectorAll('.heros:not(.vide)').forEach((he) => {
    if (he.dataset.carteB) return; he.dataset.carteB = '1';
    const fond = he.querySelector('.scene .fond'), m = fond && /fond-heros-(iop|cra|osa|roub|enu|sacri)/.exec(fond.style.backgroundImage || ''), cl = m ? m[1] : 'iop';
    he.dataset.cl = cl; const c2 = (COUL_CLASSE[cl] || COUL_CLASSE.iop)[1], sc = he.querySelector('.scene');
    sc.insertAdjacentHTML('beforeend', '<span class="halo-b"></span>' + socleCarteB(cl, c2));
    const niv = he.querySelector('.niv'); if (niv) { const n = (niv.textContent || '').replace(/\D+/g, ''); niv.innerHTML = 'NIVEAU ' + n; }
    he.querySelectorAll('.stats .pil').forEach((p) => { const t = (p.textContent || '').trim(), v = /^Vague\s+(.+)$/i.exec(t), k = /^(.+?)\s+kamas$/i.exec(t);
      if (v) p.innerHTML = '<b>' + echapper(v[1]) + '</b>vague'; else if (k) p.innerHTML = '<b>' + echapper(k[1]) + '</b>kamas'; });
    const im = he.querySelector('img.perso.rendu'); if (im && im.naturalHeight) carteBTaille(im, im.naturalHeight * ECHELLE_HEROS);
  });
}
/* LES PERSOS QUI GAGNENT PLUS D'XP (30/12/2026, « pense a mettre sur le launcher les perso qui ont xp x2 quelque part faut que ce soit visible », Mathieu) : le rattrapage
   (RATTRAPAGE, 06-temps.js) se lit sur la carte, en vert comme la barre d'XP du jeu, collee a la plaque du niveau. data-retard (30-boucle.js) : les niveaux de retard sur le meilleur perso du compte */
function xpCartes() {
  if (typeof RATTRAPAGE === 'undefined' || typeof compteTest !== 'function') return; const la = compteTest(), b = RATTRAPAGE.bonus, m = String(1 + b).replace('.', ',');
  document.querySelectorAll('#accueil-carte .heros[data-retard]').forEach((he) => { const veut = la && +he.dataset.retard >= RATTRAPAGE.ecart, a = he.querySelector('.xp-plus'); if (!veut) { if (a) a.remove(); return; } if (a) return;
    const z = (he.closest('.carte-b') && he.querySelector('.niv')) || he.querySelector('.stats'); if (!z) return; const s = document.createElement('span'); s.className = 'xp-plus'; s.textContent = b % 1 ? 'XP +' + Math.round(b * 100) + '\u00a0%' : 'XP ×' + m;
    s.title = 'Ce perso gagne ' + (b % 1 ? Math.round(b * 100) + ' % d’XP en plus' : m + ' fois plus d’XP') + ', tant qu’il a ' + RATTRAPAGE.ecart + ' niveaux de moins que ton meilleur perso.'; z.appendChild(s); });
}
/* branche sur l'habillage de l'accueil et sur la taille des portraits (05b-lanceur.js) ; le compte se reconnait parfois apres l'accueil : on repasse */
(() => {
  const habiller0 = lanceurHabiller; lanceurHabiller = function () { const r = habiller0.apply(this, arguments); try { carteBHabiller(); xpCartes(); } catch (e) { console.warn('carte B', e); } return r; };
  const taille0 = lnTaillePortrait; lnTaillePortrait = function (im, h) { if (im && im.closest('.carte-b')) { carteBTaille(im, h); return; } return taille0.apply(this, arguments); };
  setInterval(() => { try { if (typeof enAccueil === 'undefined' || enAccueil) { carteBHabiller(); xpCartes(); } } catch (e) { /* rien */ } }, 1500);
})();
