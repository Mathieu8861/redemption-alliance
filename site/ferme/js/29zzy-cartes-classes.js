'use strict';
/* LES CARTES DES CLASSES A LA CREATION DU PERSO (14/12/2026, « refaire les cartes descriptives des classes lorsque l'on en choisit une au debut, ou la
   presentation d'une classe (Roublard par exemple) », Mathieu). Avec le Roublard, quatre cartes chargees de texte : la 4e passait a la ligne.
   Retenue au formulaire : la version A, « cartes heros », sur le modele des cartes « Tes parties » : les classes cote a cote (le decor de la classe, le perso
   refait, son role, sa difficulte, sa vie et sa portee en jauges), et la presentation de la classe choisie dessous (ses chiffres, son sort, ses passifs).
   Pas de jauge de degats : l'Osamodas paraitrait le plus fort a cause de son Bouftou. (La version B, onglets et vitrine, ecartee le 14/12.)
   Les persos : les photos de carte des persos refaits (traces/chargement/plans-portraits-refaits-classes.js, sans coiffe ni cape, assets/icones/classe2-*.webp),
   le Roublard garde son image (heros-roub.png) : l'ecran ne telecharge aucun modele 3D. Les bulles de classe de l'ecran (« mets les nouveaux persos dans les
   bulles aussi », Mathieu) prennent aussi le perso refait (classe2-*-ico.webp).
   QUAND : « avec la refonte des persos » (formulaire du 14/12) : sur le compte de Mathieu (AP_ICI, 02-donnees.js) et sur le PC ; pour tout le monde, passer
   CARTES_CLASSES.tous a true le jour de la sortie de la refonte. En local, ?classes=avant remet l'ancien ecran. */
const CARTES_CLASSES = { tous: false, avant: (() => { try { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('classes') === 'avant'; } catch (e) { return false; } })() };
const cc2Actif = () => !CARTES_CLASSES.avant && (CARTES_CLASSES.tous || (typeof AP_ICI !== 'undefined' && !!AP_ICI) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
/* (14/12/2026, « retire les skins pour la future maj et sur ma partie du coup, on n'en aura plus pour le moment des skins », Mathieu) : les apparences du Iop
   (Classique, Viking, Berserker, Sauvage) disparaissent des Options, de la creation du perso et des cartes des parties avec la refonte des persos : meme
   interrupteur que ces cartes (son compte et le PC maintenant, tout le monde avec CARTES_CLASSES.tous) */
const looksIopVisibles = () => !cc2Actif();
/* LES ICONES DE CLASSE DU JEU (14/12/2026, « faut refaire les icones perso en fonction des classes aussi, la c'est les anciens », puis « ici aussi » (Options,
   Mes parties) et « faudra aussi que ca mette a jour ici aussi » (le classement de l'ile des boss), Mathieu) : au meme interrupteur, toute image d'une icone
   de classe (iop.png, feminin-cra.png, iop-look-*.png...) prend le perso refait de la classe et du sexe (classe2-*-ico.webp), ou qu'elle soit : le bouton
   Perso, le combat, les fenetres, les classements, les contacts. Le Roublard garde la sienne (deja refait). */
const CC2_ICO = /assets\/icones\/(feminin-)?(iop|cra|osa|iop-look-[a-z]+)\.png(\?[^"')\s]*)?$/;
function cc2Icone(im) { const s = im.getAttribute && im.getAttribute('src'), m = s && CC2_ICO.exec(s); if (!m) return;
  im.setAttribute('src', 'assets/icones/classe2-' + (m[2].indexOf('iop') === 0 ? 'iop' : m[2]) + '-' + (m[1] ? 'f' : 'm') + '-ico.webp?v=' + VERSION_MODELES); }
if (cc2Actif()) { const tout = (n) => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') cc2Icone(n); else if (n.querySelectorAll) n.querySelectorAll('img').forEach(cc2Icone); };
  const go = () => { tout(document.body); new MutationObserver((L) => L.forEach((r) => { if (r.type === 'attributes') cc2Icone(r.target); else r.addedNodes.forEach(tout); })).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go); }
/* LES PIECES PLUS TOT DANS LEUR PALIER (15/12/2026, « les items, qu'on puisse les equiper plus vite ; par exemple la pano du palier 71 a 80, au moins 4 pieces entre
   le niveau 71 et 74 ; pareil pour les autres », puis au formulaire : « 71 a 76 », « avance les armes classiques, pas les legendaires, les legendaires se droppent sur
   les boss de fin de palier », Mathieu ; avec la refonte des persos, sur son compte d'abord) : les 6 pieces d'une panoplie du 1er au 6e niveau de leur palier (bottes,
   coiffe, anneau, cape, ceinture, amulette ; du 2e au 7e avant, DECALAGE), et l'arme de classe au 6e (au 10e avant). Les legendaires ne bougent pas. */
const DECALAGE_REFONTE = { bottes: 0, coiffe: 1, anneau: 2, cape: 3, ceinture: 4, amulette: 5 }, ARME_REFONTE = 5;
if (cc2Actif()) Object.values(OBJETS).forEach((o) => { const P = o && !o.leg && !o.labo && o.pano != null ? PANOS[o.pano] : null; if (!P) return;
  if (o.arme && o.niv === P.niv + 9) o.niv = P.niv + ARME_REFONTE; else if (!o.arme && DECALAGE_REFONTE[o.emp] != null && o.niv === P.niv + DECALAGE[o.emp]) o.niv = P.niv + DECALAGE_REFONTE[o.emp]; });
function cc2Portrait(id, sexe) {
  if (id === 'roub') return 'assets/icones/' + (sexe === 'f' ? 'heros-feminin-roub' : 'heros-roub') + '.png?v=' + VERSION_MODELES;
  if (id === 'enu') return 'assets/icones/' + (sexe === 'f' ? 'heros-feminin-enu' : 'heros-enu') + '.png?v=' + VERSION_MODELES;   /* (l'Enutrof ; l'homme le 22/12/2026) */
  if (id === 'sacri') return 'assets/icones/' + (sexe === 'f' ? 'heros-feminin-sacri' : 'heros-sacri') + '.png?v=' + VERSION_MODELES;   /* (le Sacrieur, 24/12/2026 ; la femme le 25) */
  return 'assets/icones/classe2-' + id + '-' + (sexe === 'f' ? 'f' : 'm') + '.webp?v=' + VERSION_MODELES;
}
/* les jauges : la vie a 5 crans (de 70 % de la plus haute a la plus haute), la portee en cases (5 au plus) */
function cc2Jauges(c) {
  const P = progressionClasse(c.id), hauts = CLASSES.map((x) => progressionClasse(x.id).pvMax), hi = Math.max(...hauts), lo = hi * 0.7;
  const vie = Math.max(1, Math.min(5, 1 + Math.round(4 * (P.pvMax - lo) / Math.max(1, hi - lo)))), po = Math.max(1, Math.min(5, P.portee));
  const crans = (n) => '<span class="cc2-crans">' + [1, 2, 3, 4, 5].map((k) => '<i' + (k <= n ? ' class="on"' : k - 0.5 <= n ? ' class="demi"' : '') + '></i>').join('') + '</span>';   /* (demi : un cran a moitie, la portee de 3,5 cases de l'Osamodas, 14/12/2026) */
  return '<span class="cc2-jauges"><span class="cc2-j">' + picto('vita') + '<b>Vie</b>' + crans(vie) + '</span><span class="cc2-j">' + picto('portee') + '<b>Portée</b>' + crans(po) + '</span></span>';
}
/* sans « Facile / Moyen / Difficile » (14/12/2026, « on va retirer les mentions facile et difficile sur les classes, a la limite rajouter un peu les forces et
   faiblesses dans la description de la classe », Mathieu) : le role seul sur la carte, et la force et la faiblesse de la classe dans sa presentation
   (ses mots, reformules) */
const cc2Etiquettes = (c) => '<span class="cc2-etiq"><i>' + c.role + '</i></span>';
const FORCES_CLASSES = {
  cra: ['Il tape de très loin : les monstres ont du mal à l’atteindre.', 'Fragile : il ne se régénère pas, et chaque coup reçu fait très mal. Garde tes distances.'],
  osa: ['Polyvalent : bon presque partout, il se bat avec ses invocations.', 'Un jeu parfois plus lent : il faut le temps de poser ses invocations.'],
  iop: ['Le plus solide, et il se soigne en frappant.', 'Il doit aller au contact (ou passer par ses sorts) pour taper et se soigner : il encaisse beaucoup, même les tirs de loin. Soigne tes déplacements et tes sorts, et sers-toi de tes bâtiments, surtout au début : plus tu montes, plus ça devient facile.'],
  enu: ['Ralentit tout monstre touché : ils n\'arrivent jamais en même temps.', 'Tu marches lentement : reste au milieu, frappe de près à la pioche, lance tes kamas de loin.'],
  roub: ['De gros dégâts en zone : ses balles explosent sur les groupes.', 'Ses tirs sont lents : place bien ses sorts et ses tirs, ne tire jamais au hasard.'] };
const cc2Forces = (c) => { const F = FORCES_CLASSES[c.id]; return F ? '<span class="cc2-ff"><span class="cc2-force"><small>Sa force</small>' + F[0] + '</span><span class="cc2-faib"><small>Sa faiblesse</small>' + F[1] + '</span></span>' : ''; };
function cc2Scene(c, sexe) {
  const co = COUL_CLASSE[c.id] || COUL_CLASSE.iop, cc = Array.isArray(co) ? co : [co, co];
  return '<span class="cc2-scene" style="--c1:' + cc[0] + ';--c2:' + cc[1] + '"><span class="cc2-fond" style="background-image:url(assets/icones/fond-heros-' + c.id + '.jpg?v=' + VERSION_MODELES + ')"></span>' +
    PARTICULES_HEROS(c.id) + '<span class="cc2-ombre"></span><img class="cc2-perso" src="' + cc2Portrait(c.id, sexe) + '" alt="' + c.nom + '"></span>';
}
/* ce que la classe choisie fait : ses chiffres, son sort, ses passifs */
function cc2Presentation(c, sexe, look) {
  const P = progressionClasse(c.id), m = modeleIcones(c.id, look, sexe), grande = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const pic = (n) => '<span class="cc2-pic">' + (ICONES_3D.has(n) ? '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + V_ICONES_3D + '" alt="">' : picto('etoile')) + '</span>';
  return cc2Forces(c) + '<span class="cc2-chiffres"><span>' + picto('vita') + '<b>' + P.pv1 + ' PV</b><small>+' + P.pvN + ' par niveau</small></span><span>' + picto('degats') + '<b>' + P.deg1 + ' dégâts</b><small>+' + virgule(P.degN) + ' par niveau</small></span><span>' + picto('portee') + '<b>' + String(P.portee).replace('.', ',') + (P.portee > 1 ? ' cases' : ' case') + '</b><small>de portée</small></span></span>' +
    '<span class="cc2-bloc">' + pic('sort3d-' + m + '-sort') + '<span><small>Son sort</small><em>' + c.sort + '</em><span>' + grande(c.sortTxt) + '</span></span></span>' +
    '<span class="cc2-bloc">' + pic('passif-' + m) + '<span><small>Toujours actifs</small><em>Ses passifs</em>' + passifsCourts(c.id).map(([n, x]) => '<span class="cc2-puce">' + (n ? '<u>' + n + '</u> : ' : '') + x + '</span>').join('') + '</span></span>';
}
function htmlChoixClasses(classe, sexe, look) {
  if (!cc2Actif()) return '';
  const L = CLASSES.slice().sort((x, y) => x.rang - y.rang), c = L.find((x) => x.id === classe) || L[0];
  return '<div class="classes cc2 cc2-a" style="--n:' + L.length + '"><div class="cc2-rang">' + L.map((x) => '<button class="cc2-carte" data-classe="' + x.id + '" aria-pressed="' + (x.id === c.id) + '">' + cc2Scene(x, sexe) +
      '<span class="cc2-nom">' + x.nom + '</span>' + cc2Etiquettes(x) + '<span class="cc2-accroche">' + x.lignes[0] + '</span>' + cc2Jauges(x) + '<span class="cc2-coche" aria-hidden="true">✓</span></button>').join('') + '</div>' +
    '<div class="cc2-pres"><div class="cc2-pres-tete"><b>' + c.nom + '</b><span>' + c.lignes[0] + '</span></div><div class="cc2-pres-corps">' + cc2Presentation(c, sexe, look) + '</div></div></div>';
}
/* les bulles de classe de l'ecran d'accueil (les anciennes cartes, « Comparer en detail », la tete d'une partie le temps de son portrait) : le perso refait */
const CC2_BULLE = /assets\/icones\/(feminin-)?(iop|cra|osa)\.png(\?[^"')\s]*)?/;
function cc2Bulles(el) {
  if (!cc2Actif() || !el || !el.querySelectorAll) return;
  el.querySelectorAll('img[src*="assets/icones/"]').forEach((im) => { const s = im.getAttribute('src'), m = s && CC2_BULLE.exec(s); if (m) im.setAttribute('src', 'assets/icones/classe2-' + m[2] + '-' + (m[1] ? 'f' : 'm') + '-ico.webp?v=' + VERSION_MODELES); });
}
document.addEventListener('DOMContentLoaded', () => { const a = document.getElementById('accueil'); if (!a || !cc2Actif()) return; cc2Bulles(a);
  new MutationObserver((L) => L.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.tagName === 'IMG') cc2Bulles(n.parentNode); else cc2Bulles(n); } }))).observe(a, { childList: true, subtree: true }); });
document.head.insertAdjacentHTML('beforeend', '<style id="style-cartes-classes">'
  /* commun : la scene de la classe, comme les cartes de parties */
  + '.accueil .classes.cc2,.accueil.lanceur .classes.cc2{display:block;margin:8px 0 10px} .cc2 button{font:inherit;color:inherit;text-align:left}' /* (la classe classes garde la mise en page de l ecran de creation, :has(.classes) dans css/jeu.css ; sa grille est neutralisee) */
  + '.cc2-scene{position:relative;display:block;height:190px;overflow:hidden;isolation:isolate;background:radial-gradient(circle at 50% 62%,var(--c2),var(--c1) 60%,#15183a 100%)}'
  + '.cc2-fond{position:absolute;inset:-4%;z-index:-1;background-size:cover;background-position:center;animation:heros-decor 22s ease-in-out infinite alternate}'
  + '.cc2-scene::after{content:"";position:absolute;left:0;right:0;bottom:0;height:40%;z-index:-1;background:linear-gradient(transparent,rgba(0,0,0,.25))}'
  + '.cc2-scene .parts{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden} .cc2-scene .parts i{position:absolute;bottom:-10px;display:block;animation-timing-function:linear;animation-iteration-count:infinite}'
  + '.cc2-scene .parts-iop i{width:5px;height:5px;border-radius:50%;background:#ffb347;box-shadow:0 0 6px 2px rgba(255,140,40,.8);animation-name:heros-braise}'
  + '.cc2-scene .parts-cra i{top:-12px;bottom:auto;width:9px;height:6px;border-radius:0 100% 0 100%;background:linear-gradient(135deg,#b6ec74,#4e9a2e);animation-name:heros-feuille}'
  + '.cc2-scene .parts-osa i{width:4px;height:4px;border-radius:50%;background:#c8fff4;box-shadow:0 0 8px 3px rgba(120,255,230,.8);animation-name:heros-magie}'
  + '.cc2-scene .parts-roub i{width:4px;height:4px;border-radius:50%;background:#ffd27a;box-shadow:0 0 7px 2px rgba(255,120,30,.85);animation-name:heros-braise}' /* (le Roublard : des etincelles de poudre) */
  + '.cc2-ombre{position:absolute;z-index:2;left:50%;bottom:18px;width:84px;height:18px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(10,20,5,.55),rgba(10,20,5,0) 70%)}'
  + '.cc2-perso{position:absolute;z-index:3;left:0;right:0;margin:0 auto;bottom:24px;height:150px;width:auto;transform-origin:50% 100%;animation:heros-respire 3.4s ease-in-out infinite}'
  + '.cc2-etiq{display:flex;flex-wrap:wrap;gap:5px} .cc2-etiq i{font:800 .7rem/1 var(--f-texte);font-style:normal;padding:4px 8px;border-radius:99px;background:rgba(255,255,255,.1);color:#e8dcc4}'
  + '.cc2-etiq i.facile{background:#2f7d32;color:#fff} .cc2-etiq i.moyen{background:#b07a14;color:#fff} .cc2-etiq i.difficile{background:#a8322a;color:#fff}'
  + '.cc2-jauges{display:grid;gap:5px;min-width:0} .cc2-j{display:grid;grid-template-columns:18px auto minmax(0,1fr);align-items:center;gap:6px;min-width:0;font:800 .74rem var(--f-texte)} .cc2-j svg{width:16px;height:16px} .cc2-j small{opacity:.7;font-weight:700}'
  + '.cc2-crans{display:flex;gap:3px;min-width:0;justify-content:flex-end} .cc2-crans i{flex:0 1 14px;min-width:5px;height:8px;border-radius:3px;background:rgba(255,255,255,.14)} .cc2-crans i.on{background:linear-gradient(#ffe27a,#f2b630);box-shadow:0 0 6px rgba(242,182,48,.5)} .cc2-crans i.demi{background:linear-gradient(90deg,#f2b630 50%,rgba(255,255,255,.14) 50%)}'
  + '.cc2-chiffres{display:grid;grid-template-columns:repeat(3,1fr);gap:8px} .cc2-chiffres>span{display:grid;grid-template-columns:20px 1fr;column-gap:6px;align-items:center;padding:7px 9px;border-radius:12px;background:rgba(0,0,0,.25)}'
  + '.cc2-chiffres svg{width:18px;height:18px;grid-row:span 2} .cc2-chiffres b{font:800 .86rem var(--f-texte)} .cc2-chiffres small{font:700 .68rem var(--f-texte);opacity:.7}'
  + '.cc2-bloc{display:grid;grid-template-columns:46px 1fr;gap:10px;align-items:start;padding:9px 10px;border-radius:12px;background:rgba(0,0,0,.22)} .cc2-pic img{width:46px;height:46px;border-radius:10px} .cc2-pic svg{width:30px;height:30px}'
  + '.cc2-bloc small{display:block;font:800 .62rem var(--f-texte);letter-spacing:.06em;text-transform:uppercase;opacity:.6} .cc2-bloc em{display:block;font:400 1rem/1.1 var(--f-titre);font-style:normal;color:#ffd86a;margin:1px 0 3px}'
  + '.cc2-bloc span>span:not(.cc2-puce){font:700 .8rem/1.35 var(--f-texte)} .cc2-puce{display:block;font:700 .78rem/1.35 var(--f-texte);padding-left:12px;position:relative;margin-top:2px} .cc2-puce::before{content:"";position:absolute;left:0;top:.55em;width:5px;height:5px;border-radius:50%;background:#f2b630} .cc2-puce u{text-decoration:none;color:#ffd86a}'
  /* les cartes heros, cote a cote, et la presentation dessous */
  + '.cc2-rang{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px} .cc2-carte{min-width:0}'
  + '.cc2-carte{position:relative;display:flex;flex-direction:column;gap:7px;padding:0 0 12px;border:3px solid #11142a;border-radius:18px;overflow:hidden;cursor:pointer;background:linear-gradient(#2a2f5a,#22264a);box-shadow:0 6px 0 #11142a;transition:transform .2s cubic-bezier(.3,1.6,.5,1),border-color .2s}'
  + '.cc2-carte:hover{transform:translateY(-4px)} .cc2-carte[aria-pressed="true"]{border-color:#ffcf4a;box-shadow:0 6px 0 #11142a,0 0 18px rgba(255,207,74,.55)}'
  + '.cc2-carte .cc2-scene{height:170px} .cc2-carte .cc2-perso{height:132px}'
  + '.cc2-carte .cc2-nom{align-self:center;margin-top:-22px;position:relative;z-index:4;padding:3px 14px 4px;border:3px solid #11142a;border-radius:12px;background:#3a2414;color:#fff;font:400 1.2rem/1.1 var(--f-titre);box-shadow:0 3px 0 #11142a}'
  + '.cc2-carte .cc2-etiq{justify-content:center} .cc2-accroche{display:block;text-align:center;font:700 .78rem/1.3 var(--f-texte);color:#e8dcc4;margin:0 10px;min-height:2.6em} .cc2-carte .cc2-jauges{align-self:center;width:calc(100% - 24px);max-width:190px;margin:0}'
  + '.cc2-coche{position:absolute;z-index:5;top:8px;right:8px;width:28px;height:28px;border-radius:50%;display:none;place-items:center;background:#f2b630;color:#2a1c08;font:900 .95rem var(--f-texte);border:2px solid #11142a} .cc2-carte[aria-pressed="true"] .cc2-coche{display:grid}'
  + '.cc2-pres{margin-top:14px;padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.22);box-shadow:inset 0 0 0 2px rgba(255,207,74,.25)} .cc2-pres-tete{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-bottom:10px}'
  + '.cc2-pres-tete b{font:400 1.3rem var(--f-titre);color:#ffd86a} .cc2-pres-tete span{font:700 .82rem var(--f-texte);opacity:.85} .cc2-pres-corps{display:grid;grid-template-columns:1fr 1fr;gap:10px} .cc2-pres-corps .cc2-chiffres,.cc2-pres-corps .cc2-ff{grid-column:1/-1}'
  + '.cc2-ff{display:grid;grid-template-columns:1fr 1fr;gap:8px} .cc2-ff>span{padding:8px 11px;border-radius:12px;font:700 .8rem/1.35 var(--f-texte)} .cc2-ff small{display:block;font:800 .62rem var(--f-texte);letter-spacing:.06em;text-transform:uppercase;margin-bottom:2px}'
  + '.cc2-force{background:rgba(63,174,90,.16);box-shadow:inset 0 0 0 2px rgba(63,174,90,.35)} .cc2-force small{color:#8fe0a0} .cc2-faib{background:rgba(224,83,58,.14);box-shadow:inset 0 0 0 2px rgba(224,83,58,.32)} .cc2-faib small{color:#ff9a86}'
  + '.kc .kc-etiq i.facile,.kc .kc-etiq i.moyen,.kc .kc-etiq i.difficile{display:none}' /* (les cartes actuelles des joueurs : sans la difficulte non plus) */
  /* (17/12/2026, « verifie le responsive en fonction des tailles d'ecran », Mathieu : de 760 a 900 px les jauges sortaient des cartes ; colonnes en minmax(0,1fr)
     pour qu'aucune carte ne deborde du panneau, jauges qui se resserrent, cartes plus compactes sous 900 px, et deux par ligne de 481 a 759 px) */
  + '@media (max-width:900px){.cc2-rang{gap:9px}.cc2-carte .cc2-scene{height:150px}.cc2-carte .cc2-perso{height:118px}.cc2-carte .cc2-nom{font-size:1.05rem;padding:3px 10px 4px}.cc2-accroche{margin:0 7px;font-size:.74rem}.cc2-carte .cc2-jauges{width:calc(100% - 16px)}.cc2-j{gap:4px;font-size:.7rem}.cc2-j svg{width:14px;height:14px}.cc2-j{grid-template-columns:14px auto minmax(0,1fr)}}'
  + '@media (min-width:481px) and (max-width:759px){.cc2-rang{grid-template-columns:repeat(2,minmax(0,1fr))}.cc2-carte .cc2-scene{height:160px}.cc2-carte .cc2-perso{height:126px}}'
  /* au telephone : les cartes defilent au doigt, la presentation suit dessous */
  + '@media (max-width:480px){.cc2-rang{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(62%,230px);overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px}.cc2-carte{scroll-snap-align:center}}'
  + '@media (max-width:720px){'
  + '.cc2-pres-corps{grid-template-columns:1fr}.cc2-ff{grid-template-columns:1fr}.cc2-chiffres{grid-template-columns:1fr 1fr 1fr;gap:5px}.cc2-chiffres>span{padding:6px;grid-template-columns:1fr}.cc2-chiffres svg{display:none}}'
  + '</style>');
