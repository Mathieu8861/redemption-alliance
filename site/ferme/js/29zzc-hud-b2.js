'use strict';
/* LA BARRE DU HAUT, PISTE « B2 » (30/11/2026, Mathieu : B2, couleurs douces, plus d'animations sur les compteurs, icones toon contrastees
   « voila niquel ») : les compteurs sur des barres peintes aux couleurs douces avec leur icone, les boutons sur un bouton peint bleu nuit,
   le bouton du calendrier sans rond ni chiffre (une lueur douce tant que la case du jour n'est pas ouverte), les defis du jour sur une carte fine.
   Reserve a SORTIE_P11 (« tout ce qu'on fait la, tu le push uniquement sur la partie de Rorschach », « tu le push a la maj palier 11 ») :
   la partie de Rorschach maintenant, tout le monde quand SORTIE_P11_TOUS s'allume. Pieces : assets/icones/hud-*.png
   (maquettes/interface-haut/, outils/icones_toon.py). Rien ne bouge sur les compteurs : seuls le calendrier et « Reclamer » s'eclairent doucement. */
const hudB2Actif = () => typeof SORTIE_P11 !== 'undefined' && !!SORTIE_P11;
function hudB2() {
  if (!hudB2Actif() || document.getElementById('style-hud-b2')) return;
  document.body.classList.add('ui-b2');
  const I = (n) => 'url(assets/icones/hud-' + n + '.png?v=' + VERSION_MODELES + ')';
  const barre = (n) => 'border-style:solid;border-width:13px 21px;border-image:url(assets/icones/hud-barre-' + n + '.png?v=' + VERSION_MODELES + '-unie) 30 48 30 48 fill / 13px 21px stretch;'; /* (-unie : les barres en couleur unie du 30/11 au soir, une autre adresse que les peintes) */
  const st = document.createElement('style'); st.id = 'style-hud-b2';
  st.textContent =
    /* le texte : blanc, contour sombre fin et net (30/11/2026 au soir, « les textes et l'ombrage interne de la pastille, ca rend moins lisible », Mathieu :
       plus de gros contour baveux ni d'ombre portee haute, et les barres sont en couleur unie, outils/hud_barres_unies.py) */
    'body.ui-b2 .haut .pastille{font:400 1.02rem/1 var(--f-titre);color:#fff;letter-spacing:.4px;text-shadow:1px 0 0 #1b1a2b,-1px 0 0 #1b1a2b,0 1px 0 #1b1a2b,0 -1px 0 #1b1a2b,.7px .7px 0 #1b1a2b,-.7px .7px 0 #1b1a2b,.7px -.7px 0 #1b1a2b,-.7px -.7px 0 #1b1a2b,0 1.6px 0 #1b1a2b}'
    + 'body.ui-b2 .haut .pastille *{color:inherit}'
    /* les compteurs : barre peinte, icone qui deborde a gauche */
    + 'body.ui-b2 .haut .pastille.b2c{position:relative;background:none;box-shadow:none;border-radius:0;height:40px;padding:0 4px 0 16px;margin-left:20px;gap:6px}'
    + 'body.ui-b2 .haut .pastille.b2c::before{content:"";position:absolute;left:-38px;top:50%;width:42px;height:42px;transform:translateY(-50%);background:center/contain no-repeat;filter:drop-shadow(0 2px 0 rgba(20,18,30,.5))}'
    + 'body.ui-b2 .haut .pastille.b2-or{' + barre('or') + '} body.ui-b2 .haut .pastille.b2-or::before{display:none}'
    + 'body.ui-b2 .haut .pastille.b2-or img.kama{position:absolute;left:-38px;top:50%;width:42px;height:42px;transform:translateY(-50%);background:none;filter:drop-shadow(0 2px 0 rgba(20,18,30,.5))}' /* (background:none, 30/11/2026 au soir, « le rond du kama en noir est beaucoup plus prononce que pour la parcelle, le bouclier, le soleil », Mathieu : derriere l'image, le petit kama de secours de .kama (un rond cerne de brun) depassait tout autour) */ + ''
    + 'body.ui-b2 .haut .pastille.b2-vert{' + barre('vert') + '} body.ui-b2 .haut .pastille.b2-vert::before{background-image:' + I('parcelle') + '}'
    + 'body.ui-b2 .haut .pastille.b2-violet{' + barre('violet') + '} body.ui-b2 .haut .pastille.b2-violet::before{background-image:' + I('niveau') + '}'
    + 'body.ui-b2 .haut #b-nuit.b2c{' + barre('bleu') + 'color:#fff} body.ui-b2 .haut #b-nuit.b2c:not(.nuit)::before{background-image:' + I('soleil') + '} body.ui-b2 .haut #b-nuit.b2c:not(.nuit) .astre{display:none}'
    + 'body.ui-b2 .haut #b-nuit.b2c.nuit{' + barre('nuit') + 'background:none;box-shadow:none} body.ui-b2 .haut #b-nuit.b2c.nuit::before{background-image:' + I('lune') + '} body.ui-b2 .haut #b-nuit.b2c.nuit .astre{display:none} body.ui-b2 .haut #b-nuit .lib{font:900 .72rem var(--f-texte);opacity:.95}' /* (la nuit : la lune peinte a gauche comme le soleil le jour, et une barre bleu nuit, 30/11/2026 au soir : la petite lune d'origine restait dans la barre, Mathieu) */
    + 'body.ui-b2 .haut .xp{width:66px;height:15px;border:0;background:rgba(10,10,25,.55);box-shadow:none} body.ui-b2 .haut .xp i{background:#f2c23a}'
    + 'body.ui-b2 .haut .xp em{display:block;inset:0;font:800 9px/15px var(--f-texte);text-align:center;letter-spacing:0;text-shadow:0 0 2px #15161a,0 0 2px #15161a}' /* (le pourcentage centre a la hauteur exacte de la jauge : la grille et l'interligne 1 le posaient trop bas) */
    /* les boutons : bouton peint bleu nuit */
    + 'body.ui-b2 .haut button.pastille.b2b{background:none;box-shadow:none;border-radius:0;height:40px;min-width:40px;padding:0 3px;border-style:solid;border-width:11px 12px;border-image:' + I('bouton') + ' 35 fill / 11px 12px stretch;justify-content:center}'
    + 'body.ui-b2 #b-vitesse::before{content:"";width:24px;height:24px;margin:-6px 2px -6px -4px;background:' + I('sablier') + ' center/contain no-repeat;flex:none} body.ui-b2 #b-vitesse .lib{display:none}'
    + 'body.ui-b2 #b-pause svg{width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 0 #1b1a2b)}'
    + 'body.ui-b2 .haut #b-options{width:44px;height:44px;min-width:0;padding:0;border:0;background:' + I('engrenage') + ' center/contain no-repeat;box-shadow:none;font-size:0;color:transparent;text-shadow:none;filter:drop-shadow(0 2px 0 rgba(20,18,30,.5))}'
    /* le calendrier : sans rond ni chiffre, une lueur douce et deux etoiles tant que la case du jour attend */
    + 'body.ui-b2 .haut #b-calendrier{background:none;border:0;box-shadow:none;padding:0;width:48px;height:48px;min-width:0;margin:-4px 0;animation:none}'
    + 'body.ui-b2 #b-calendrier .cal-btn-ico{width:48px;height:48px;content:' + I('calendrier') + ';filter:drop-shadow(0 2px 0 rgba(20,18,30,.5))} body.ui-b2 #b-calendrier .cal-btn-jour{display:none}'
    + 'body.ui-b2 #b-calendrier.dispo{animation:none} body.ui-b2 #b-calendrier.dispo::before,body.ui-b2 #b-calendrier.dispo::after{content:"";position:absolute;pointer-events:none}'
    + 'body.ui-b2 #b-calendrier.dispo::before{inset:-12px;border-radius:50%;z-index:-1;left:-12px;bottom:-12px;color:transparent;background:radial-gradient(circle,rgba(255,226,120,.75),rgba(255,200,80,.25) 42%,transparent 68%);animation:hudSouffle 2.4s ease-in-out infinite;text-shadow:none}'
    + 'body.ui-b2 #b-calendrier.dispo::after{top:-3px;right:-2px;width:11px;height:11px;background:#fff;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);filter:drop-shadow(0 0 4px #ffe27a);animation:hudScint 2.4s ease-in-out infinite;color:transparent;font-size:0}'
    + '@keyframes hudSouffle{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.04)}} @keyframes hudScint{0%,70%,100%{transform:scale(.2);opacity:0}35%{transform:scale(1) rotate(45deg);opacity:1}}'
    /* les defis du jour : une carte fine, comme les panneaux de la grange */
    + 'body.ui-b2 .objectif{background:linear-gradient(rgba(38,34,52,.94),rgba(26,23,36,.94));border:0;border-radius:16px;box-shadow:0 0 0 2px #c99a36,0 0 0 4px rgba(27,26,43,.85),0 5px 0 4px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.12);color:#eee8da}'
    + 'body.ui-b2 .objectif .tete{color:#ffd86a} body.ui-b2 .objectif .txt{color:#eee8da}'
    + 'body.ui-b2 .objectif .defis2{position:relative;display:block;padding:4px 0 2px 58px;margin-top:4px;min-height:58px}'
    + 'body.ui-b2 .objectif .tete + .defis2,body.ui-b2 .objectif .defis2:first-child{margin-top:0}'
    + 'body.ui-b2 .objectif .txt ~ .defis2,body.ui-b2 .objectif small ~ .defis2{border-top:2px dashed rgba(255,255,255,.12);padding-top:9px;margin-top:8px}'
    + 'body.ui-b2 .defis2 .coffre{position:absolute;left:0;top:50%;transform:translateY(-50%);width:52px;height:52px;filter:drop-shadow(0 3px 0 rgba(20,18,30,.5))}'
    + 'body.ui-b2 .defis2 .badge{position:absolute;left:38px;top:2px;width:19px;height:19px;border-radius:50%;display:grid;place-items:center;font:400 .72rem var(--f-titre);color:#fff;background:radial-gradient(circle at 35% 30%,#ff8a7a,#d8281c 65%);box-shadow:0 0 0 2px #1b1a2b}'
    + 'body.ui-b2 .defis2 .t{display:flex;align-items:baseline;justify-content:space-between;font:400 1rem var(--f-titre);color:#fff} body.ui-b2 .defis2 .t span{font-size:.86rem;color:#ffd86a}'
    + 'body.ui-b2 .defis2 .pistes{display:flex;gap:5px;margin:6px 0 7px} body.ui-b2 .defis2 .pistes i{flex:1;height:7px;border-radius:99px;background:rgba(255,255,255,.12)}'
    + 'body.ui-b2 .defis2 .pistes i.fait{background:linear-gradient(#a8e060,#4f9a24)} body.ui-b2 .defis2 .pistes i.pret{background:linear-gradient(#ffe890,#f2b630)}'
    + 'body.ui-b2 .defis2 .bas{display:flex;align-items:center;justify-content:space-between;gap:6px;font:800 .72rem var(--f-texte);color:#d9d4c4}'
    + 'body.ui-b2 .defis2 button{height:30px;min-width:88px;padding:0 4px;border-style:solid;border-width:9px 11px;border-image:' + I('bouton') + ' 35 fill / 9px 11px stretch;background:none;font:400 .86rem/1 var(--f-titre);color:#fff;cursor:pointer;text-shadow:0 1px 0 #1b1a2b,0 0 2px #1b1a2b}'
    + 'body.ui-b2 .objectif:has(.defis2.mini):not(:has(.txt)){width:auto;padding:6px 8px 6px 10px} body.ui-b2 .objectif .tete:has(+ .defis2.mini){display:none}'
    + 'body.ui-b2 .objectif .defis2.mini{display:flex;align-items:center;gap:8px;min-height:0;padding:0 0 0 38px}'
    + 'body.ui-b2 .defis2.mini .coffre{width:34px;height:34px} body.ui-b2 .defis2.mini .t{flex-direction:column;align-items:flex-start;gap:1px;font-size:.86rem;line-height:1.05} body.ui-b2 .defis2.mini .t span{font:800 .66rem var(--f-texte);color:#a8e060}'
    + 'body.ui-b2 .defis2 button.reussi{height:26px;min-width:0;padding:0 2px;font-size:.76rem;border-image:' + I('bouton-vert') + ' 35 fill / 9px 11px stretch;filter:saturate(.8)}'
    + 'body.ui-b2 .defis2 button.pret{border-image:' + I('bouton-vert') + ' 35 fill / 9px 11px stretch;animation:hudInvite 2.4s ease-in-out infinite} @keyframes hudInvite{0%,100%{filter:brightness(1)}50%{filter:brightness(1.15)}}'
    /* (14/12/2026, « ici c'est venu agrandir en largeur la fiche, je sais pas pourquoi », Mathieu : la largeur libre de la carte mini des defis ne vaut que si elle est seule ;
       avec un objectif de Pepito au-dessus (.txt), le panneau garde sa largeur et le texte revient a la ligne) */
    /* au telephone : un peu plus petit */
    + '@media (max-width:720px){body.ui-b2 .haut .pastille{font-size:.86rem} body.ui-b2 .haut .pastille.b2c{height:34px;margin-left:16px;border-width:11px 17px;border-image-width:11px 17px} body.ui-b2 .haut .pastille.b2c::before,body.ui-b2 .haut .pastille.b2-or img.kama{width:34px;height:34px;left:-30px}'
    + ' body.ui-b2 .haut #cases,body.ui-b2 .haut .pastille.b2-violet{font-size:0;gap:5px} body.ui-b2 .haut #cases b,body.ui-b2 .haut #niv{font-size:.86rem}' /* (au doigt : l'icone suffit, « Parcelles » et « niv. » tombent) */
    + ' body.ui-b2 .haut .xp{width:52px}'
    + ' body.ui-b2 .haut button.pastille.b2b{height:34px;min-width:34px} body.ui-b2 .haut #b-options{width:36px;height:36px} body.ui-b2 .haut #b-calendrier,body.ui-b2 #b-calendrier .cal-btn-ico{width:40px;height:40px}}';
  document.head.appendChild(st);
  hudB2Marquer();
}
/* les pastilles a habiller (certaines n'existent qu'apres coup : le jour et la nuit, le calendrier) */
function hudB2Marquer() {
  if (!document.body.classList.contains('ui-b2')) return;
  const haut = document.querySelector('.haut'); if (!haut) return;
  haut.querySelectorAll('.pastille').forEach((p) => {
    if (p.querySelector('img.kama')) p.classList.add('b2c', 'b2-or');
    else if (p.id === 'cases') p.classList.add('b2c', 'b2-vert');
    else if (p.querySelector('#niv')) p.classList.add('b2c', 'b2-violet');
    else if (p.id === 'b-nuit') p.classList.add('b2c');
    else if (p.id === 'b-vitesse' || p.id === 'b-pause' || p.id === 'b-plein') p.classList.add('b2b');
  });
}
/* la carte des defis du jour, a la place de la ligne « Defis du jour : 1/3 [Voir] » (16-progression.js) */
function hudB2Defis(J) {
  const faits = J.defis.filter((d) => d.reclame).length, prets = J.defis.filter((d) => d.fait >= d.but && !d.reclame).length;
  const pistes = J.defis.map((d) => '<i class="' + (d.reclame ? 'fait' : d.fait >= d.but ? 'pret' : '') + '"></i>').join('');
  /* (01/12/2026, Mathieu : « une fois qu'on a complete le 3/3 et recupere le coffre, la fenetre devrait etre toute petite, et le bouton ne plus marquer Voir mais Reussi ») */
  if (faits >= 3 && J.coffre) return '<div class="defis2 mini" data-info="Les trois défis sont réussis et le coffre du jour est ouvert : de nouveaux défis demain."><img class="coffre" src="assets/icones/coffre-ouvert.png?v=' + VERSION_MODELES + '" alt="">'
    + '<div class="t">Défis du jour<span>Reviens demain</span></div><button class="reussi" data-voir-defis>✓ Réussis</button></div>';
  return '<div class="defis2"><img class="coffre" src="assets/icones/coffre-rare.png?v=' + VERSION_MODELES + '" alt="">' + (prets ? '<span class="badge">' + prets + '</span>' : '')
    + '<div class="t">Défis du jour<span>' + faits + ' / 3</span></div><div class="pistes">' + pistes + '</div>'
    + '<div class="bas"><span>' + (prets ? prets + ' à réclamer' : faits >= 3 ? 'Ton coffre t’attend !' : 'Encore ' + (3 - faits)) + '</span><button class="' + (prets || faits >= 3 ? 'pret' : '') + '" data-voir-defis>' + (prets ? 'Réclamer' : faits >= 3 ? 'Le coffre' : 'Voir') + '</button></div></div>';
}
setInterval(hudB2Marquer, 2000); /* (la pastille du jour et de la nuit, le calendrier : creees plus tard) */
hudB2();
/* (30/11/2026, « le rectangle noir, il faut le retirer », Mathieu : la nuit, l'ancien fond bleu nuit de la pastille (#b-nuit.nuit, css/jeu.css) restait sous la barre peinte ; retire ci-dessus) */
