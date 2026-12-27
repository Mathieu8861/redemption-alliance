'use strict';
/* LA COLONNE DU SAC (27/12/2026, Mathieu, capture de la fiche perso : « l'affichage dans l'ensemble est bon, y'a juste la colonne de droite, notre inventaire d'item est beaucoup trop bas, la lisibilité /
   visibilité est vraiment pas top ») : les coffres, les bons et les runes prenaient 330 px, les filtres et le tri 110 de plus, le sac commençait au bas de l'écran. Ici :
   - trois boutons sur une ligne (Coffres, Bons, Runes : l'icone, le nombre en grand, le nom dessous, comme les cases de la fiche ; « pas tres bien fait ca », Mathieu, 27/12/2026 : la pastille se tassait, « 83 » collait au bord) ; on en touche un, sa liste s'ouvre dessous, les mêmes boutons « Ouvrir », « Activer », « Forger » qu'avant ;
   - le titre du sac sur une ligne avec les rares, les légendaires et le tri (un petit menu) ; les emplacements en une rangée d'images avec leur nombre ;
   - le sac juste dessous, sur toute la hauteur des deux autres colonnes.
   Rien n'est recalculé : ce module remet en place ce que dessinent 25-interface.js, 29zg, 29zzi et 29zzu. Avec la DA bois seulement (le compte de Mathieu, 29zzzu-da-bois.js). */
const SC = { tiroir: null, menu: false };
const scIci = () => !SC.coupe && typeof DA !== 'undefined' && DA.on && document.body.classList.contains('da-bois');
const scIco = (n) => 'assets/icones/' + n + '.png?v=' + VERSION_MODELES;
const scIcoEmp = (e) => scIco(e === 'arme' ? (S_.equip && S_.equip.arme && obj(S_.equip.arme) ? iconeObjet(S_.equip.arme) : 'arme-epee-bouftou') : 'obj-bouftou-' + e + (e === 'coiffe' || e === 'cape' ? '-v2' : ''));
function sacColonne() {
  const carte = $('carte'); if (!scIci() || modaleOuverte !== 'perso' || !carte || !carte.classList.contains('fiche-a')) return;
  const bl = carte.querySelectorAll('.fp-corps > .fp-bloc'), d = bl[bl.length - 1], fil = d && d.querySelector('.fp-filtres'), sac = d && d.querySelector('.fp-sac'); if (!fil || !sac || d.dataset.sc) return;
  d.dataset.sc = '1'; d.classList.add('sc-col'); const h3 = [...d.children].find((x) => x.tagName === 'H3'), tri = d.querySelector('.fa-tri'), L = listeCoffresSac(), nb = (f) => L.filter(f).length, r = runes();
  /* les trois boutons et leurs tiroirs */
  const blocs = { coffres: d.querySelector('.fp-coffres:not(.fp-bons)'), bons: d.querySelector('.fp-bons'), runes: d.querySelector('.fp-runes') }, noms = { coffres: ['Coffre', nb((c) => c.type !== 'bon')], bons: ['Bon', nb((c) => c.type === 'bon')], runes: ['Rune', (r.forge || 0) + (r.parfaite || 0)] };
  const la = Object.keys(blocs).filter((k) => blocs[k]); if (!la.includes(SC.tiroir)) SC.tiroir = null;
  if (la.length) { const acc = document.createElement('div'); acc.className = 'sc-acces';
    acc.innerHTML = la.map((k) => { const im = blocs[k].querySelector('img'), n = noms[k][1]; return '<button type="button" data-sc="' + k + '" class="sc-' + k + '" aria-expanded="false">' + (im ? '<img src="' + im.getAttribute('src') + '" alt="">' : '') + '<b' + (n ? '' : ' class="nul"') + '>' + fmt(n) + '</b><span>' + noms[k][0] + (n > 1 || !n ? 's' : '') + '</span></button>'; }).join('');
    d.prepend(acc); let ap = acc; la.forEach((k) => { blocs[k].classList.add('sc-tiroir'); blocs[k].dataset.scT = k; ap.after(blocs[k]); ap = blocs[k]; }); }
  /* le titre : le sac, les rares et les legendaires, le tri */
  const tete = document.createElement('div'); tete.className = 'sc-tete'; h3.replaceWith(tete); tete.appendChild(h3); const total = Object.keys(S_.sac).filter((k) => S_.sac[k] > 0 && obj(k)).length;
  const nomF = persoFiltre === 'tout' ? 'Sac' : persoFiltre === 'rare' ? 'Rares' : persoFiltre === 'leg' ? 'Légendaires' : PLURIELS_EMP[persoFiltre] || 'Sac', cour = fil.querySelector('[aria-pressed="true"] small'), n = cour ? +cour.textContent : total;
  h3.innerHTML = nomF + ' <small>' + n + ' pièce' + (n > 1 ? 's' : '') + '</small>';
  const dr = document.createElement('div'); dr.className = 'sc-dr'; tete.appendChild(dr);
  fil.querySelectorAll('.rare, .leg').forEach((b) => { const x = b.querySelector('small'); b.innerHTML = (b.classList.contains('leg') ? '✦' : '★') + ' <small>' + (x ? x.textContent : '') + '</small>'; const t = b.classList.contains('leg') ? 'Les légendaires' : 'Les rares'; b.title = t; b.setAttribute('aria-label', t); b.classList.add('sc-puce'); dr.appendChild(b); });
  if (tri) { const t = triSacLire(), nomT = (TRI_SAC.find(([k]) => k === t.m) || TRI_SAC[0])[1], g = document.createElement('div'); g.className = 'sc-tri'; g.innerHTML = '<button type="button" data-sc-menu aria-expanded="false" title="Trier le sac"><small>Tri</small> <span>' + nomT + '</span></button><button type="button" data-sc-sens title="Inverser l’ordre" aria-label="Inverser l’ordre">' + (t.inv ? '↑' : '↓') + '</button>'; dr.appendChild(g); g.appendChild(tri); tri.classList.add('sc-menu');
    tri.addEventListener('click', (e) => { if (!e.target.closest('[data-fa-tri]')) return; g.querySelector('[data-sc-menu] span').textContent = (TRI_SAC.find(([k]) => k === triSacLire().m) || TRI_SAC[0])[1]; SC.menu = false; scMontrer(d); }); }
  sac.classList.toggle('sc-un', !['tout', 'rare', 'leg'].includes(persoFiltre));
  /* les emplacements en images */
  fil.classList.add('sc-emp'); fil.querySelectorAll('button').forEach((b) => { const f = b.dataset.fpFiltre, x = b.querySelector('small'), nom = f === 'tout' ? 'Tout le sac' : PLURIELS_EMP[f] || f; b.title = nom; b.setAttribute('aria-label', nom + ' : ' + (x ? x.textContent : '')); b.innerHTML = (f === 'tout' ? '<span>Tout</span>' : '<img src="' + scIcoEmp(f) + '" alt="">') + '<small>' + (x ? x.textContent : '') + '</small>'; });
  const lg = d.querySelector('.fp-legende'); if (lg) lg.innerHTML = '<span><i class="case-jet excellent">92%</i>son jet (100 % : le maximum)</span><span><i class="fa-fl">↑</i>mieux que la tienne</span>';
  scMontrer(d); scHauteur(d);
}
function scMontrer(d) { d = d || document.querySelector('#carte .sc-col'); if (!d) return;
  d.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.sc === SC.tiroir))); d.querySelectorAll('.sc-tiroir').forEach((b) => { b.hidden = b.dataset.scT !== SC.tiroir; });
  const m = d.querySelector('[data-sc-menu]'), l = d.querySelector('.sc-menu'); if (m) m.setAttribute('aria-expanded', String(SC.menu)); if (l) l.hidden = !SC.menu; }
/* le sac va jusqu'au bas des deux autres colonnes (jamais moins de quatre rangees) ; il defile dans son cadre, comme avant. Au telephone et en deux colonnes : la regle de css/jeu-bois.css */
function scHauteur(d) { d = d || document.querySelector('#carte .sc-col'); const sac = d && d.querySelector('.fp-sac'), co = d && d.closest('.fp-corps'); if (!sac) return; sac.style.maxHeight = ''; if (innerWidth < 1100) return;
  d.style.display = 'none'; const h = co.clientHeight, s = getComputedStyle(co), dedans = h - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom); d.style.display = '';
  const lg = d.querySelector('.fp-legende'), a = d.getBoundingClientRect(), y = sac.getBoundingClientRect(), k = co.offsetHeight / (co.getBoundingClientRect().height || 1) || 1; /* (k : la fenetre peut etre en train de s'ouvrir, agrandie) */
  const bas = (lg ? lg.offsetHeight + 12 : 0) + 14, carte = $('carte'), cr = carte.getBoundingClientRect(), vu = carte.clientHeight - ((y.top - cr.top) * k + carte.scrollTop) - bas - 16; /* (vu : sans avoir a faire defiler la fenetre) */
  const reste = Math.min(dedans - (y.top - a.top) * k - bas, vu), ca = sac.querySelector('.fp-case'), r = ca ? ca.offsetHeight + 9 : 76; sac.style.maxHeight = Math.max(r * 4 + 4, reste) + 'px'; }
{ const ouvrirPersoSC = ouvrirPerso; ouvrirPerso = function () { if (modaleOuverte !== 'perso') { SC.tiroir = null; SC.menu = false; } const y0 = (document.querySelector('#carte .fp-sac') || {}).scrollTop || 0, f0 = SC.filtre; const r = ouvrirPersoSC.apply(this, arguments);
    try { sacColonne(); const s = document.querySelector('#carte .sc-col .fp-sac'); if (s && y0 && f0 === persoFiltre) s.scrollTop = y0; SC.filtre = persoFiltre; } catch (e) { console.warn('colonne du sac', e); } return r; }; }
document.addEventListener('click', (e) => { if (!e.target.closest) return; const b = e.target.closest('[data-sc], [data-sc-menu], [data-sc-sens]');
  if (!b) { if (SC.menu && !e.target.closest('.sc-menu')) { SC.menu = false; scMontrer(); } return; }
  e.stopPropagation(); son('clic'); if (b.dataset.sc) SC.tiroir = SC.tiroir === b.dataset.sc ? null : b.dataset.sc; else if (b.hasAttribute('data-sc-menu')) SC.menu = !SC.menu; else { const s = document.querySelector('#carte .sc-menu .fa-sens'); if (s) { s.click(); b.textContent = triSacLire().inv ? '↑' : '↓'; } }
  if (b.dataset.sc) SC.menu = false; scMontrer(); scHauteur(); });
addEventListener('resize', () => { if (modaleOuverte === 'perso' && scIci()) scHauteur(); });
{ const st = document.createElement('style'); st.textContent = `
#carte.fiche-a .sc-col [hidden] { display: none !important; }
.sc-acces { display: flex; gap: 7px; margin: 0 0 10px; }
.sc-acces button { flex: 1 1 0; min-width: 0; display: grid; grid-template-columns: 32px minmax(0, 1fr); align-items: center; align-content: center; gap: 2px 7px; height: 50px; padding: 0 7px; border: 2.5px solid #1d1006; border-radius: 12px; background: #6b4422; box-shadow: inset 0 2px 0 rgba(255, 226, 170, .16), 0 2px 0 #1d1006; color: #fff; text-align: left; cursor: pointer; }
.sc-acces button:hover { filter: brightness(1.12); }
.sc-acces img { grid-row: 1 / 3; width: 32px; height: 32px; object-fit: contain; }
.sc-acces b { font: 400 1.12rem/1 var(--f-titre); white-space: nowrap; } .sc-acces b.nul { color: #b79c78; } .sc-acces span { font: 800 .74rem/1.05 var(--f-texte); color: #e1c7a0; }
.sc-acces button[aria-expanded="true"] { background: #e27a14; } .sc-acces button[aria-expanded="true"] span { color: #fff3dc; }
/* (« presente 4 items sur une meme ligne et plus 5, ca devient vite illisible », Mathieu, 27/12/2026) : des cases plus grandes ; et le cadre bleu « meme emplacement » se tait quand tout le sac montre est du meme emplacement */
#carte.fiche-a .sc-col .fp-sac { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
#carte.fiche-a .sc-col .fp-sac.sc-un .fp-case.plein.meme:not(.rare):not(.leg) { border-color: #1d1006; border-width: 2.5px; }
#carte.fiche-a .sc-tiroir { margin: 0 0 11px; max-height: 260px; overflow-y: auto; scrollbar-width: thin; } #carte.fiche-a .sc-tiroir > h3 { display: none; }
.sc-tete { display: flex; align-items: center; gap: 6px; margin: 0 0 8px; min-height: 28px; }
.sc-tete h3 { margin: 0 auto 0 1px !important; white-space: nowrap; min-width: 0; font-size: 1.02rem; line-height: 1; } .sc-tete h3 small { display: block; margin-top: 3px; font-size: .66rem; }
.sc-dr { display: flex; align-items: center; gap: 5px; }
.sc-dr .sc-puce { border: 2px solid var(--or); background: #4a2e18; border-radius: 9px; height: 28px; padding: 0 7px; font: 900 .76rem/1 var(--f-texte); color: #ffd257; cursor: pointer; } .sc-dr .sc-puce small { color: #fff; font-weight: 800; }
.sc-dr .sc-puce.leg { border-color: #9b6cff; color: #c3adff; } .sc-dr .sc-puce.rare[aria-pressed="true"] { background: #d99a12; color: #fff; } .sc-dr .sc-puce.leg[aria-pressed="true"] { background: #7c4be0; color: #fff; }
.sc-tri { position: relative; display: flex; border: 2px solid #2b1809; border-radius: 9px; background: #4a2e18; height: 28px; } .sc-tri > button { border: 0; background: none; color: #ffe9b8; font: 800 .74rem/1 var(--f-texte); cursor: pointer; padding: 0 7px; white-space: nowrap; } .sc-tri > button:hover { color: #fff; }
.sc-tri > button small { color: #d8b98c; font-weight: 800; margin-right: 1px; } .sc-tri > button[data-sc-menu]::after { content: ''; display: inline-block; margin: 0 0 2px 5px; border: 4px solid transparent; border-top-color: currentColor; border-bottom: 0; } .sc-tri > button[data-sc-sens] { border-left: 2px solid #2b1809; color: #ffc93a; font-size: .9rem; padding: 0 8px; }
#carte.fiche-a .fa-tri.sc-menu { position: absolute; z-index: 9; right: -2px; top: calc(100% + 6px); display: grid; gap: 2px; width: 132px; margin: 0; padding: 6px; overflow: visible; border: 2.5px solid #1d1006; border-radius: 12px; background: #6a4425; box-shadow: 0 6px 16px rgba(0, 0, 0, .45); }
#carte.fiche-a .sc-menu > span, #carte.fiche-a .sc-menu .fa-sens { display: none; } #carte.fiche-a .fa-tri.sc-menu button { padding: 8px 10px; font-size: .8rem; text-align: left; border-radius: 8px; } #carte.fiche-a .fa-tri.sc-menu button[aria-pressed="true"] { background: linear-gradient(180deg, #ffa63d, #d9660a); }
#carte.fiche-a .fp-filtres.sc-emp { display: flex; flex-wrap: nowrap; gap: 4px; margin: 0 0 10px; padding: 0; overflow: visible; }
#carte.fiche-a .sc-emp button { flex: 1 1 0; min-width: 0; height: 46px; padding: 2px 0 3px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; border: 2px solid #3a2210; border-radius: 10px; background: #4a2e18; color: #f0d6a8; }
#carte.fiche-a .sc-emp button:hover { background: #644022; } #carte.fiche-a .sc-emp img { width: 27px; height: 27px; object-fit: contain; } #carte.fiche-a .sc-emp span { font: 900 .74rem/27px var(--f-texte); color: #fff3d6; } #carte.fiche-a .sc-emp small { font: 800 .7rem/1 var(--f-texte); color: inherit; }
#carte.fiche-a .sc-emp button[aria-pressed="true"] { background: linear-gradient(180deg, #ffa63d, #d9660a); border-color: #1d1006; color: #fff; }
#carte.fiche-a .sc-col .fp-legende { margin-top: 8px; gap: 3px 10px; } #carte.fiche-a .sc-col .fp-legende .case-jet { width: auto; height: auto; padding: 2px 4px; margin-right: 5px; line-height: 1; font-size: .6rem; }
@media (min-width: 600px) and (max-width: 1099px) { #carte.fiche-a .sc-col .fp-sac { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); } } /* (tablette : la colonne est deux fois plus large, des cases d'environ 100 px) */
@media (max-width: 860px) { #carte.fiche-a .fp-corps > .fp-bloc.sc-col:last-child { order: 5; } .sc-acces button { height: 54px; } .sc-acces span { font-size: .82rem; } #carte.fiche-a .sc-emp button { height: 50px; } .sc-dr .sc-puce, .sc-tri { height: 34px; } .sc-tri > button { padding: 0 9px; } }
@media (pointer: coarse) { #carte.fiche-a .sc-col :is(.sc-emp, .sc-dr) button::after { inset: -5px -2px; } }
`; document.head.appendChild(st); }
