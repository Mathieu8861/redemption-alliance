'use strict';
/* LES CARTES DES CLASSES, TOUTES DE LA MEME MAIN (26/12/2026, « a minima refaire aussi juste les cartes des persos pour qu'elles soient toutes dans la meme DA » et « les trucs
   en IA generes je peux plus me les voir », Mathieu). Six decors modeles par nous dans Blender (blender/cartes-classes/decors.py) et les douze persos photographies depuis leurs
   vrais modeles, chacun dans sa pose (blender/cartes-classes/refaire-heros.sh) : assets/icones/carte-fond-<classe>.webp et carte-<classe>-<m|f>.webp ont le meme cadre, l'un pose
   sur l'autre tombe juste. Ce fichier habille l'ecran de creation (29zzy-cartes-classes.js garde ses textes et ses chiffres), et met les memes images partout ou la classe est montree.
   SUR LE SEUL COMPTE DE MATHIEU (CLASSES_DESSIN_ICI, 02-donnees.js) ; pour tout le monde : CARTES_DESSIN.tous = true. En local, ?cartes=avant remet les anciennes.
   V : change tout seul quand on refait les images (installer-heros.py, refaire-fonds.sh), le cache des navigateurs suit. */
const CARTES_DESSIN = { tous: false, V: '2a0d707f', avant: (() => { try { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('cartes') === 'avant'; } catch (e) { return false; } })() };
const cdIci = () => !CARTES_DESSIN.avant && (CARTES_DESSIN.tous || (typeof CLASSES_DESSIN_ICI !== 'undefined' && !!CLASSES_DESSIN_ICI));
const CD_CLASSES = ['iop', 'cra', 'osa', 'roub', 'enu', 'sacri'];
const CD_COUL = { iop: ['#b3301f', '#ffb878'], cra: ['#3f7f2a', '#cdea7c'], osa: ['#1f7683', '#8fe6d6'], roub: ['#66417f', '#ffb765'], enu: ['#9a6416', '#ffd45e'], sacri: ['#8f1730', '#ff8a86'] };   /* (la couleur de chaque classe : la plaque du nom, puis la lueur) */
const cdUrl = (n, petit) => 'assets/icones/carte-' + n + (petit ? '-p' : '') + '.webp?v=' + CARTES_DESSIN.V;
const cdNom = (id, sexe) => id + '-' + (sexe === 'f' ? 'f' : 'm');
const cdJeu = (n) => 'src="' + cdUrl(n, 1) + '" srcset="' + cdUrl(n, 1) + ' 320w, ' + cdUrl(n) + ' 480w" sizes="(max-width:480px) 215px, 165px"';   /* (320 x 480 sur ordinateur, le double de la taille affichee : des bords lisses ; 480 x 720 sur un telephone) */
const cdRond = (id, sexe) => 'assets/icones/carte-' + id + '-' + (sexe === 'f' ? 'f' : 'm') + '-ico.webp?v=' + CARTES_DESSIN.V;
if (cdIci()) (() => {
  /* le portrait d'une classe (cartes, potion de classe) */
  const portrait0 = cc2Portrait; cc2Portrait = function (id, sexe) { return CD_CLASSES.includes(id) ? cdUrl(cdNom(id, sexe), 1) : portrait0(id, sexe); };
  /* la scene d'une carte : le decor et le perso dans le meme cadre */
  const scene0 = cc2Scene; cc2Scene = function (c, sexe) { if (!CD_CLASSES.includes(c.id)) return scene0(c, sexe); const k = CD_COUL[c.id];
    return '<span class="cc2-scene" style="--c1:' + k[0] + ';--c2:' + k[1] + '"><img class="cd-fond" ' + cdJeu('fond-' + c.id) + ' alt="">' + PARTICULES_HEROS(c.id) + '<img class="cd-perso" ' + cdJeu(cdNom(c.id, sexe)) + ' alt="' + c.nom + '"></span>'; };
  /* l'ecran de creation : les memes cartes (textes, jauges, ordre), avec la couleur de la classe et son rond dans la presentation */
  const choix0 = htmlChoixClasses; htmlChoixClasses = function (classe, sexe, look) { const h = choix0(classe, sexe, look); if (!h) return h; const id = CD_CLASSES.includes(classe) ? classe : 'cra', k = CD_COUL[id]; prevoir(sexe);
    return h.replace('class="classes cc2 cc2-a" style="', 'class="classes cc2 cc2-a cd" style="--c1:' + k[0] + ';--c2:' + k[1] + ';').replace(/<button class="cc2-carte" data-classe="(\w+)"/g, (m, c) => m + ' style="--c1:' + (CD_COUL[c] || k)[0] + ';--c2:' + (CD_COUL[c] || k)[1] + '"')
      .replace('<div class="cc2-pres-tete">', '<div class="cc2-pres-tete"><img class="cd-rond" src="' + cdRond(id, sexe) + '" alt="">'); };
  /* l'autre sexe est charge en avance, une fois l'ecran ouvert : pas de carte vide quand on passe de l'un a l'autre */
  let prevu = false; const prevoir = (sexe) => { if (prevu) return; prevu = true; setTimeout(() => { const d = document.createElement('div'); d.innerHTML = CD_CLASSES.map((c) => '<img ' + cdJeu(cdNom(c, sexe === 'f' ? 'm' : 'f')) + ' alt="">').join(''); }, 900); };
  /* les ronds : toute icone de classe du jeu (iop.png, feminin-enu.png, classe2-cra-m-ico.webp...) prend la tete de sa carte */
  const ROND = /assets\/icones\/(?:(feminin-)?(iop|cra|osa|roub|enu|sacri|iop-look-[a-z]+)\.png|classe2-(iop|cra|osa)-(m|f)-ico\.webp)(\?[^"')\s]*)?$/;
  cc2Icone = function (im) { const s = im.getAttribute && im.getAttribute('src'), m = s && ROND.exec(s); if (!m) return; im.setAttribute('src', cdRond(m[3] || m[2].replace(/-look.*/, ''), (m[1] || m[4] === 'f') ? 'f' : 'm')); };
  cc2Bulles = function (el) { if (el && el.querySelectorAll) el.querySelectorAll('img[src*="assets/icones/"]').forEach(cc2Icone); };
  /* les decors : l'accueil (Mes parties), la fiche du perso et le depart de groupe gardent leur mise en page, seul le decor change. Le nom de l'ancien fichier reste a la fin de
     l'adresse : 05c-carte-b.js y lit la classe de la carte */
  const ANCIEN = /assets\/icones\/fond-heros-(iop|cra|osa|roub|enu|sacri)\.jpg/;
  const decor = (e) => { const m = ANCIEN.exec(e.style.backgroundImage || ''); if (!m) return; e.style.backgroundImage = 'url("' + cdUrl('fond-' + m[1]) + '#fond-heros-' + m[1] + '")'; e.classList.add('cd-decor'); };
  /* (le depart de groupe : en attendant la vraie photo du joueur, sa classe, avec la meme image que sa carte ; la photo garde sa mise en page) */
  const ATTENTE = /assets\/icones\/(?:classe2-(iop|cra|osa)-(m|f)\.webp|heros-(feminin-)?(roub|enu|sacri)\.png)/, attente = (im) => { const m = ATTENTE.exec(im.getAttribute('src') || ''); if (!m) return; im.src = cdUrl(cdNom(m[1] || m[4], m[2] || (m[3] ? 'f' : 'm'))); im.classList.add('cd-attente'); };
  const decors = (n) => { if (n.nodeType !== 1) return; if (n.matches('[style*="fond-heros-"]')) decor(n); n.querySelectorAll('[style*="fond-heros-"]').forEach(decor); n.querySelectorAll('.dgr-perso').forEach(attente); };
  /* au telephone les cartes defilent : la carte choisie reste sous les yeux quand l'ecran se redessine */
  const recadrer = (n) => { const r = n.nodeType === 1 && (n.matches('.cd .cc2-rang') ? n : n.querySelector('.cd .cc2-rang')); if (!r) return; const c = r.querySelector('.cc2-carte[aria-pressed="true"]'); if (c && r.scrollWidth > r.clientWidth + 4) r.scrollLeft = c.offsetLeft - r.offsetLeft - (r.clientWidth - c.offsetWidth) / 2; };
  /* (la comparaison : jamais une ligne qui commence par « % », « ; » ou « : », ni un nombre separe de son unite ; les mots ne changent pas) */
  const tenir = (n) => { if (n.nodeType !== 1) return; const C = n.matches('.fc-calque,.fc') ? [n] : [...n.querySelectorAll('.fc-calque')]; C.forEach((c) => { const W = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let t; while ((t = W.nextNode())) { const v = t.nodeValue.replace(/ (?=[%;:!?])/g, '\u00a0').replace(/(\d) (?=(?:s|cases?|fois|PV)\b)/g, '$1\u00a0').replace(/([+(]) (?=\d)/g, '$1\u00a0'); if (v !== t.nodeValue) t.nodeValue = v; } }); };
  const go = () => { decors(document.body); cc2Bulles(document.body); new MutationObserver((L) => L.forEach((r) => r.addedNodes.forEach((n) => { decors(n); recadrer(n); tenir(n); }))).observe(document.body, { subtree: true, childList: true }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  const cadre = 'object-fit:cover;object-position:50% 85%';
  document.head.insertAdjacentHTML('beforeend', '<style id="style-cartes-dessin">'
    /* la carte : un cadre de bois a biseau, la scene dans son cadre, la plaque du nom a la couleur de la classe */
    + '.cd.cc2 .cc2-rang{gap:12px;padding:8px 0 6px}'
    + '.cd .cc2-carte{--bh:#a86c38;--bm:#7d4a25;--bb:#5a341a;position:relative;gap:0;padding:9px 9px 11px;border:0;border-radius:18px;overflow:visible;color:#fff3d6;background:linear-gradient(180deg,var(--bh),var(--bm) 30%,var(--bb));box-shadow:0 0 0 3px #2a1a0c,inset 0 2px 0 rgba(255,214,150,.45),inset 0 -3px 0 rgba(30,16,6,.35),0 8px 0 #1d1006,0 14px 20px rgba(20,10,4,.35);transition:transform .22s cubic-bezier(.3,1.5,.5,1),box-shadow .2s}'
    + '.cd .cc2-carte .cc2-scene{height:auto;aspect-ratio:3/4;border-radius:10px;background:var(--c1);box-shadow:0 0 0 2px #2a1a0c;transform:translateZ(0)} .cd .cc2-scene::after{z-index:1;height:34%;background:linear-gradient(transparent,rgba(30,14,4,.5))}'
    + '.cd .cd-fond,.cd .cd-perso{position:absolute;inset:0;width:100%;height:100%;' + cadre + ';transition:transform .35s cubic-bezier(.25,1.2,.4,1),filter .25s} .cd .cd-fond{z-index:0} .cd .cd-perso{z-index:2;transform-origin:50% 84%}'
    + '.cd .cc2-scene .parts{opacity:0;transition:opacity .3s} .cd .cc2-carte:hover .parts,.cd .cc2-carte[aria-pressed="true"] .parts{opacity:1}'
    + '.cd .cc2-carte .cc2-nom{align-self:stretch;margin:-20px -3px 0;padding:6px 6px 7px;text-align:center;border:0;border-radius:9px;background:linear-gradient(rgba(255,255,255,.2),rgba(255,255,255,0) 55%),var(--c1);box-shadow:0 0 0 2.5px #2a1a0c,0 4px 0 2px #2a1a0c;color:#fff;font:400 1.22rem/1.05 var(--f-titre);text-shadow:0 2px 0 rgba(30,14,4,.6);white-space:nowrap}'
    + '.cd .cc2-carte .cc2-etiq{margin:13px 0 0;justify-content:center} .cd .cc2-etiq i{padding:4px 9px;background:rgba(34,18,7,.5);color:#ffe6b4;font:800 .7rem/1.1 var(--f-texte);font-style:normal;text-align:center;text-wrap:balance}'
    + '.cd .cc2-carte .cc2-accroche{margin:7px 3px 8px;min-height:0;color:#fff3d6;font:700 .78rem/1.3 var(--f-texte);text-wrap:balance;flex:1 0 auto}'
    + '.cd .cc2-carte .cc2-jauges{align-self:stretch;width:auto;max-width:none;margin:0 1px;padding:7px 8px;border-radius:9px;background:rgba(34,18,7,.5);box-shadow:inset 0 2px 3px rgba(20,10,4,.45)} .cd .cc2-crans i{background:rgba(255,236,200,.18)} .cd .cc2-crans i.on{background:linear-gradient(#ffe27a,#f2b630);box-shadow:none} .cd .cc2-crans i.demi{background:linear-gradient(90deg,#f2b630 50%,rgba(255,236,200,.16) 50%)}'
    /* survol : la carte se leve, le decor recule, le perso avance ; choisie : le cadre devient dore, le perso grandit */
    + '@media (hover:hover){.cd .cc2-carte:hover{transform:translateY(-5px)} .cd .cc2-carte:hover .cd-fond{transform:scale(1.06)} .cd .cc2-carte:hover .cd-perso{transform:scale(1.05)}}'
    + '.cd .cc2-carte[aria-pressed="true"]{--bh:#ffe08a;--bm:#f0ae34;--bb:#c9781a;transform:translateY(-6px);box-shadow:0 0 0 3px #2a1a0c,inset 0 2px 0 rgba(255,250,220,.8),inset 0 -3px 0 rgba(120,60,6,.4),0 8px 0 #1d1006,0 0 0 6px rgba(255,190,60,.35),0 16px 26px rgba(20,10,4,.4)} .cd .cc2-carte[aria-pressed="true"] .cd-perso{transform:scale(1.06)}'
    + '.cd .cc2-carte[aria-pressed="true"] .cc2-accroche{color:#3a1e08} .cd .cc2-carte[aria-pressed="true"] :is(.cc2-etiq i,.cc2-jauges){background:rgba(74,38,10,.82)}'
    + '.cd .cc2-carte:focus-visible{outline:3px solid #fff3d6;outline-offset:5px}'
    + '.cd .cc2-carte .cc2-coche{top:-9px;right:-8px;width:34px;height:34px;border:3px solid #2a1a0c;background:linear-gradient(180deg,#ffab3d,#e06d0c);color:#fff;text-shadow:0 1px 0 #6b2a02;font-size:1.05rem}'
    /* la presentation de la classe choisie : le meme bois, un bandeau a la couleur de la classe avec son rond */
    + '.cd .cc2-pres{margin-top:20px;padding:9px;border-radius:18px;background:linear-gradient(180deg,#a86c38,#7d4a25 60px,#5a341a);box-shadow:0 0 0 3px #2a1a0c,inset 0 2px 0 rgba(255,214,150,.45),0 6px 0 2px #1d1006}'
    + '.cd .cc2-pres-tete{align-items:center;gap:2px 12px;margin:0 0 9px;padding:7px 14px 7px 8px;border-radius:11px;background:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,0) 55%),var(--c1);box-shadow:0 0 0 2px #2a1a0c;flex-wrap:nowrap} .cd .cd-rond{flex:none;width:46px;height:46px;border-radius:50%;box-shadow:0 0 0 2.5px #ffd76a,0 0 0 4.5px #2a1a0c;margin:2px 4px 2px 3px}'
    + '.cd .cc2-pres-tete b{color:#fff;font-size:1.4rem;text-shadow:0 2px 0 rgba(30,14,4,.55)} .cd .cc2-pres-tete span{opacity:1;color:#fff3d6;font-size:.86rem;text-wrap:pretty}'
    + '.cd .cc2-pres-corps{gap:8px} .cd :is(.cc2-chiffres>span,.cc2-bloc){background:rgba(34,18,7,.55);color:#fff3d6} .cd .cc2-ff>span{color:#fff3d6;text-wrap:pretty} .cd .cc2-force{background:#33501f;box-shadow:inset 0 0 0 2px #6da843} .cd .cc2-force small{color:#c8ee9a;opacity:1} .cd .cc2-faib{background:#6b2418;box-shadow:inset 0 0 0 2px #d8604a} .cd .cc2-faib small{color:#ffc2b0;opacity:1}'
    + '.cd :is(.cc2-chiffres small,.cc2-bloc small){opacity:1;color:#e6c795} .cd .cc2-bloc em{color:#ffd76a} .cd :is(.cc2-bloc span,.cc2-puce){text-wrap:pretty}'
    /* l'accueil : le socle de la carte est dessine par 05c-carte-b.js, celui du decor sort par le bas ; nos decors sont calmes, on les laisse plus clairs */
    + '#accueil-carte .carte-b .heros .fond.cd-decor{background-size:auto 124%;background-position:50% 0;filter:brightness(.6)}'
    /* le reste de l'ecran, au meme bois : un seul bouton « Comparer » orange */
    + '.accueil .carte:has(.cd) .kc-choix span{text-wrap:pretty}'
    + '.kc-choix:has(+ .cd) button,.accueil .carte:has(.cd) [data-comparer]{border:0;border-radius:11px;padding:8px 14px 9px;background:linear-gradient(180deg,#ffab3d,#e06d0c);box-shadow:0 0 0 2.5px #2a1a0c,0 4px 0 2px #2a1a0c;color:#fff;font:400 .95rem/1 var(--f-titre);text-shadow:0 1px 0 #6b2a02;cursor:pointer}'
    /* « Comparer en detail » : une croix rouge, les phrases d'un seul tenant (les mots se separaient en colonnes a six classes), le role sous le nom */
    + '.fc-calque .fp-fermer{border:0;border-radius:11px;width:40px;height:40px;background:linear-gradient(180deg,#ea5a48,#b8281d);color:#fff;box-shadow:0 0 0 2.5px #2a1a0c,0 4px 0 2px #2a1a0c;margin:2px 4px 4px 0}'
    + '.fc-calque .fc-carte>span:not(.eb){display:block;padding-left:20px;text-indent:-20px;line-height:1.3;text-wrap:pretty} .fc-calque .fc-carte>span:not(.eb)>:is(.pc,svg){display:inline-block;vertical-align:-2px;margin-right:6px;text-indent:0}'
    + '.fc-calque .fc-nom{display:grid;grid-template-columns:40px minmax(0,1fr);gap:2px 8px;margin-bottom:3px} .fc-calque .fc-nom img{width:40px;height:40px;grid-row:span 2} .fc-calque .fc-nom b{align-self:end} .fc-calque .fc-nom i{justify-self:start;align-self:start;background:none;padding:0;font-size:.68rem;line-height:1.15;text-wrap:balance} .fc-calque .fc-carte{gap:5px;padding:10px 12px} .fc-calque .fc-carte>span:not(.eb){font-size:.8rem} .fc-calque .fc-carte .eb{font-size:.78rem;line-height:1.38} .fc-calque .fc-grille{gap:10px}'
    + '@media (min-width:700px){.fc-calque .fc-grille:has(>.fc-carte:nth-child(6):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}}'
    + ' .fc-calque .fc-carte{min-width:0} .fc-calque :is(li,.eb){text-wrap:pretty}'
    /* partout ailleurs, une image de carte porte son decor avec elle */
    + CD_CLASSES.map((c) => ':is(.pp-classe,.pp-passage) img[src*="/carte-' + c + '-"]{background:url(' + cdUrl('fond-' + c, 1) + ') 50% 85%/cover;' + cadre + '}').join('')
    + '.dgr-fond.cd-decor{background-size:cover;background-position:50% 0;inset:-8px -8px 18%;filter:brightness(.72)} .dgr-perso.cd-attente:not(.vrai){left:-8px;bottom:18%;width:calc(100% + 16px);height:calc(82% + 8px);max-width:none;transform:none;object-fit:cover;object-position:50% 0;filter:none}'
    + '#carte.fiche-a .fa-fond.cd-decor{background-size:auto 128%;background-position:50% 0;background-repeat:no-repeat;filter:brightness(.62)} @media (max-width:760px){#carte.fiche-a .fa-fond.cd-decor{background-size:100% auto;background-position:50% 34%}}'
    + '.pp-classes:has(>.pp-classe:nth-child(6):last-child){grid-template-columns:repeat(6,minmax(0,1fr));gap:6px} .pp-classe[data-pp-classe]{padding-left:3px;padding-right:3px;padding-top:3px} .pp-classe[data-pp-classe] span{border-radius:10px 10px 0 0} .pp-classe[data-pp-classe] small{text-wrap:balance;padding:0;font-size:.7rem} .pp-classes:has(>.pp-classe:nth-child(6):last-child){width:calc(100% + 20px);margin-left:-10px;margin-right:-10px} @media (max-width:640px){.pp-classes:has(>.pp-classe:nth-child(6):last-child){grid-template-columns:repeat(3,minmax(0,1fr));width:100%;margin-left:0;margin-right:0}}'
    + '.pp-classe[data-pp-classe] span{aspect-ratio:3/4} .pp-passage img[src*="/carte-"]{width:120px;height:160px;border-radius:12px;box-shadow:0 0 0 3px #2a1a0c,0 0 0 7px #8a5529,0 0 0 9px #2a1a0c}'
    + '@media (max-width:900px){.cd .cc2-rang{gap:9px}.cd .cc2-carte .cc2-scene{height:auto}.cd .cc2-carte .cc2-nom{font-size:1.05rem;margin:-17px -3px 0;padding:5px 3px 6px}.cd .cc2-carte .cc2-jauges{width:auto;padding:6px}}'
    + '@media (min-width:481px) and (max-width:759px){.cd .cc2-rang{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:18px}.cd .cc2-carte .cc2-scene{height:auto}}'
    + '@media (max-width:480px){.cd.cc2 .cc2-rang{gap:14px;padding:14px 12px 16px;margin:0 -6px;scroll-padding:0 12px;scrollbar-width:none}.cd .cc2-rang::-webkit-scrollbar{display:none}.cd .cc2-carte .cc2-nom{font-size:1.25rem;padding:6px 6px 7px}.cd .cc2-carte .cc2-accroche{font-size:.84rem}.cd .cc2-pres-tete b{font-size:1.25rem}.cd .cc2-pres-tete{flex-wrap:wrap}.cd .cc2-pres-tete span{flex:1 0 100%;padding-left:4px}}'
    + '@media (prefers-reduced-motion:reduce){.cd :is(.cc2-carte,.cd-fond,.cd-perso){transition:none}}'
    + '</style>');
})();
