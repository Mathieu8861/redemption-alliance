'use strict';
/* LES CONSEILS DES CHARGEMENTS (29/12/2026, « pendant les chargements au lieu d'une phrase bidon de Pepito donne de vrais conseils, utilises-en plein », Mathieu) :
   de vrais conseils, pris dans les vrais chiffres du jeu (les memes constantes que le carnet de Pepito et les fiches du bestiaire), choisis selon le niveau et la
   classe du joueur, qui tournent toutes les 7 s sur l'ecran de chargement, le voile de voyage et l'ecran de depart d'un groupe.
   Rien de ce qui n'est pas sorti n'y apparait chez un joueur : chaque conseil d'un contenu reserve a sa condition. CONSEILS_LA : sur le compte de Mathieu pour l'instant. */
const CONSEILS_LA = P12_LA;
const CONSEILS = (() => {
  const P = (id) => PAR_ID[id], n = () => { try { return S_ && S_.xp != null ? niveau(S_.xp) : 1; } catch (e) { return 1; } }, d = (id) => dureeLisible(P(id).temps * MIN), pc = (x) => Math.round(x * 100) + ' %';
  const cl = (c) => () => { try { return classeDe() === c; } catch (e) { return false; } }, de = (a, b) => () => n() >= a && n() <= (b || 999), bat = (k) => { try { return niv(k); } catch (e) { return 0; } }, clv = () => !DOIGT;
  /* [titre, texte ou fonction, condition, icone] */
  return [
    /* la ferme */
    ['Arrose tes semis', 'Un semis arrosé pousse deux fois et demie plus vite. L\'arrosoir se remplit au puits.', de(1, 40), 'arrosoir'],
    ['Le puits', 'Améliore le puits en premier : au passage, il remplit ton arrosoir, puis sa citerne arrose toute seule tes nouveaux semis.', de(1, 45), 'puits'],
    ['Pendant ton absence', () => 'Jeu fermé ou en pause, ta ferme continue, ' + Math.round(1 / VITESSE_ABSENCE) + ' fois moins vite. Plante tes cultures les plus longues avant de partir.', null, 'ble'],
    ['Longues ou courtes', () => 'Une culture longue rapporte plus par récolte, une courte s\'enchaîne : le Blé pousse en ' + d('ble') + ', le Houblon en ' + d('houblon') + '.', de(5, 60), 'houblon'],
    ['Vends au bon moment', () => 'Les prix de l\'HDV bougent toutes les ' + dureeLisible(CADENCE_COURS) + ', jusqu\'à 20 % au-dessus ou en dessous. En vert, vends. En rouge, attends.', null, 'etal'],
    ['L\'étal', 'Un étal amélioré vend plus cher tes récoltes et te fait payer les graines moins cher.', de(1, 60), 'etal'],
    ['L\'Engrais d\'Amakna', 'Chaque niveau d\'Engrais fait pousser toutes tes cultures 15 % plus vite, pour toujours.', de(3, 60), null],
    ['La faux affûtée', 'Elle ajoute une récolte sur chaque parcelle : 3 Blés deviennent 4. Plus tu as de champs, plus elle rapporte.', de(9, 60), null],
    ['Planter en grand', 'Tu peux planter ou récolter un champ entier d\'un coup, et replanter la même culture dès la récolte.', de(5), 'ble'],
    ['Les missions du jour', 'Trois défis par jour, en haut à gauche. Les trois réussis ouvrent le coffre du jour.', null, 'coffre'],
    ['Reviens demain', 'Le cadeau de connexion grossit si tu viens tous les jours d\'affilée.', null, 'coffre'],
    ['Déplacer ne coûte rien', 'Avec Aménager, champs, tours et bâtiments changent de place gratuitement. Garde la grange au milieu, loin des bords.', de(3), 'pelle'],
    ['Cultures de nuit', 'La nuit, les cultures poussent deux fois moins vite, sauf sous une lanterne UV fabriquée à l\'atelier.', () => SORTIE_P11 && n() >= 100, 'deco-lanterne_uv'],
    /* les betes */
    ['Les Tofus', 'Un Tofu sur un champ te vole des récoltes tant qu\'il reste. L\'épouvantail en éloigne la moitié dès son niveau 1.', de(1, 50), 'tofu'],
    ['Filet à Tofus', () => 'Un Tofu posé dans l\'herbe se capture ' + pc(CHANCE_SAUVAGE) + ' du temps, contre ' + pc(CHANCE_CAPTURE) + ' sur un champ. Garde tes filets pour lui.', de(3), 'tofu'],
    ['Les Wabbits', 'Ils ne touchent qu\'aux Cawottes et aux Fraises, et l\'épouvantail ne leur fait pas peur. Le leurre les attire loin de tes champs.', de(51), 'wabbit'],
    ['Nourris tes Bouftous', () => 'Un Bouftou qui a faim ne fait plus de laine. La laine noire se vend bien plus cher que la blanche.', de(5), 'bouftou'],
    ['Le Bouftou noir', 'Deux parents noirs font un petit noir une fois sur deux. Garde ta première paire, elle vaut de l\'or.', de(15), 'bouftou'],
    ['Gelée Royale', () => 'Croise deux Gelées de couleurs différentes : ' + pc(CHANCE_ROYALE) + ' de chances de voir naître une Royale. Son pot rend toute ta vie.', de(NIV_GELIERE), 'geliere'],
    ['Ton gardien', () => 'Affamé, il ne défend plus rien. Donne-lui ' + RESERVE_GARDIEN + ' repas d\'avance avant de partir en vacances.', () => n() >= NIV_GARDIEN, null],
    /* se preparer */
    ['Mange avant un boss', () => 'La Cawotte : ' + P('cawotte').mange.txt + '. La Fraise : ' + P('fraise').mange.txt + '. Le repas dure toute la vague.', de(10), 'cawotte'],
    ['Bananagrume', () => 'Mangée avant une vague, ' + P('bananagrume').mange.txt + '. Parfaite si ton sort fait le travail.', de(80), 'bananagrume'],
    ['Courge de pluie', () => 'Son repas : ' + P('courge_pluie').mange.txt + '. À prévoir quand la vague ralentit ou empoisonne.', () => SORTIE_P11 && n() >= 100, 'courge_pluie'],
    ['Ail de cave', () => 'Son repas : ' + P('ail_cave').mange.txt + '. Le meilleur ami de qui descend dans les Sous-sols.', () => P12_LA && n() >= 110, 'ail_cave'],
    ['Ta vie entre deux vagues', 'Elle ne remonte pas d\'un coup : bois un pot avant de lancer la vague suivante, surtout avant un boss.', null, 'pot-petit'],
    ['Pot de Menthe', 'Il continue de te soigner pendant toute la vague : bois-le avant de la lancer, pas après.', de(20), 'pot-petit'],
    ['Pot de Citron', () => 'Tu cours ' + pc(VITESSE_CITRON - 1) + ' plus vite pendant la vague. Le meilleur pot contre les boss à zones.', de(20), 'pot-petit'],
    ['Tout réparer', 'Une tour ou une grange en ruine ne sert plus à rien. Le bouton Tout réparer t\'attend à la fin de chaque vague.', de(4), 'marteau'],
    ['Fais le plein de flèches', 'L\'arbalète, les tours et l\'épouvantail tirent avec la même réserve de flèches. À zéro, toute ta défense se tait.', de(4), null],
    ['Placer ses tours', 'Les monstres sortent de tout le tour de l\'île. Deux tours qui se couvrent valent mieux qu\'une tour seule au bout.', de(4), 'tour'],
    /* se battre */
    ['Une zone rouge au sol', 'Un sort va tomber là. Sors-en avant la fin : la plupart des dégâts des boss s\'évitent en marchant.', null, 'sort'],
    ['La troupe protège le boss', () => 'Chaque monstre près de lui retire ' + pc(PROTEGE_TROUPE) + ' de tes dégâts, jusqu\'à ' + pc(PROTEGE_MAX) + '. Nettoie autour, puis frappe-le.', de(8), 'bouftou-royal'],
    ['La rage', 'Sous 30 % de vie, un boss frappe plus vite. Garde ton ulti et un pot pour ce moment-là.', de(8), 'ulti-zone'],
    ['Vise les soigneurs', 'Un monstre qui soigne ou qui protège rend la vague deux fois plus longue. Cible-le en premier.', de(20), null],
    ['Cache-toi', 'Un boss qui charge s\'écrase sur le premier bâtiment venu. Garde ta grange ou une tour entre vous.', de(10), null],
    ['Bouge toujours', 'Encerclé, tu prends les coups de tout le monde. Recule en cercle : la horde te suit en file et tes zones touchent plus de monde.', null, null],
    ['Quand tu tombes', () => 'Les monstres saccagent tes bâtiments 12 s, puis prennent ton plus beau champ. Si c\'est mal parti, finis au moins les casseurs.', de(3), null],
    ['Revanche', 'Un boss battu se rejoue une fois par jour, à ton niveau. Il a 2 % de chances de lâcher sa pièce légendaire.', de(10), 'bouftou-royal'],
    ['Revanche difficile', () => 'Dès le niveau ' + NIV_REVANCHE_DURE + ', la revanche existe en difficile : le boss est bien plus dur, mais tes chances de pièce légendaire doublent.', de(60), 'bouftou-royal'],
    /* l'equipement */
    ['2, 4, 6 pièces', 'Une panoplie donne un bonus à 2, 4 et 6 pièces. Quatre d\'une et deux d\'une autre valent souvent mieux que six pareilles.', de(8), 'equipement'],
    ['Le jet', 'Deux pièces du même nom n\'ont pas les mêmes chiffres : de 75 % à 125 % de la base. Compare avant de vendre.', de(8), 'equipement'],
    ['Une étoile ★', 'Une pièce rare a 50 % de caractéristiques en plus. Elle bat souvent une pièce normale du palier suivant.', de(5), 'equipement'],
    ['L\'Agilité', 'Elle accélère ton attaque. La Puissance grossit chaque coup : les deux ensemble montent plus vite qu\'une seule.', de(5), null],
    ['La Prospection', 'Elle augmente les chances de butin des monstres et des boss. Elle ne change rien aux coffres.', de(8), null],
    ['Runes de forgemagie', () => 'Une rune ajoute 20 % de jet à la caractéristique de ton choix. Atelier de forgemagie, niveau ' + NIV_FORGE + '.', de(45), 'rune-forge'],
    ['Ne jette pas tes doublons', () => 'Le concasseur broie tes pièces en trop contre des runes : une à coup sûr pour une pièce rare de niveau ' + NIV_CONCASSE + ' ou plus.', () => SORTIE_P11 && n() >= 100, null],
    ['L\'éveil', 'Tu as deux fois le même légendaire ? Au sanctuaire, le doublon fait monter l\'autre de 10 niveaux.', () => SORTIE_P11 && n() >= 100, null],
    ['Dix pareilles', 'Dix pièces identiques se fusionnent en une seule, rare. Garde celles que tu as en nombre.', () => SORTIE_P11 && n() >= 100, null],
    /* les classes */
    ['Iop', 'Sous 50 % de vie, tes coups d\'épée font 50 % de dégâts en plus. Reste au milieu de la barre, pas au bout.', cl('iop'), null],
    ['Iop', 'Ton épée touche aussi les monstres collés à ta cible : attends qu\'ils se regroupent autour de toi.', cl('iop'), null],
    ['Iop', 'Ton Bond te soigne à chaque monstre touché. Saute dans le tas, pas sur un monstre isolé.', cl('iop'), null],
    ['Cra', 'Tu tires à 5 cases et tu cours plus vite que tout le monde : tire, recule, tire. Ne te laisse jamais coller.', cl('cra'), null],
    ['Cra', 'La Flèche perçante traverse toute une ligne. Recule en ligne droite pour aligner la horde, puis lâche-la.', cl('cra'), null],
    ['Cra', 'Chaque flèche te donne un peu d\'Agilité pour tout le combat : tire sans t\'arrêter, même sur un gros.', cl('cra'), null],
    ['Osamodas', 'Tu frappes plus fort pour chaque invocation sur le terrain. Garde ton Bouftou en vie et relance-le dès qu\'il tombe.', cl('osa'), null],
    ['Osamodas', 'Pose ton Bouftou entre toi et les monstres : il prend les coups pendant que tu restes derrière.', cl('osa'), null],
    ['Roublard', 'Tes balles explosent sur les monstres collés à la cible. Vise le milieu du paquet.', cl('roub'), null],
    ['Roublard', 'Toutes les six balles, une mine tombe sous ta cible. Fais passer la horde dessus en reculant.', cl('roub'), null],
    ['Enutrof', 'Tout ce que tu touches ralentit. De près, la pioche fait bien plus mal que le kama lancé.', cl('enu'), null],
    ['Sacrieur', 'Moins il te reste de vie, plus tu cognes et mieux tu encaisses. Tes coups te soignent : ne bois pas trop tôt.', cl('sacri'), null],
    ['Ton ulti', () => 'Il se recharge en ' + rechargeUlti() + ' s. Lance-le tôt dans une longue vague : il reviendra plusieurs fois.', de(5), 'ulti-zone'],
    /* les voleurs, les iles */
    ['Simu VSA', () => 'Dès le niveau ' + NIV_SIMU + ', une simu toutes les ' + dureeLisible(CADENCE_RAID) + '. Ils repartent tous par la case violette : attends-les là.', () => n() >= NIV_SIMU, 'voleur'],
    ['Simu VSA', () => 'Le Iop et le Sacrieur font ' + Math.round((CAC_VSA.degats - 1) * 100) + ' % de dégâts en plus aux voleurs, et les voleurs courent moins vite devant eux.', () => n() >= NIV_SIMU, 'voleur'], /* (31/12/2026, 19-raids.js) */
    ['Le Déménageur', 'Lent, coriace, il emporte quatre fois plus. Commence par lui, les autres peuvent attendre.', de(30), 'voleur'],
    ['Le Saboteur', 'Le bonnet orange file bloquer une tour 10 s. Abats-le avant qu\'il l\'atteigne.', de(70), 'voleur'],
    ['La montgolfière', () => 'Au niveau ' + NIV_MONTGOLFIERE + ', répare-la pour ' + fmt(PRIX_MONTGOLFIERE) + ' kamas : elle t\'emmène sur les îles. Pendant le voyage, personne n\'attaque ta ferme.', de(10, 40), 'ile-casino'],
    ['L\'Arène', () => 'Un boss toutes les 5 vagues, avec son coffre. Plus tu vas loin, plus les monstres lâchent de runes.', () => n() >= NIV_ARENE, 'ile-arene'],
    ['L\'Île des boss', 'Ton meilleur essai compte pour toute l\'alliance. Même un petit score fait monter les paliers et le coffre du samedi.', de(15), 'ile-boss'],
    ['L\'Île des boss', 'Le boss change chaque samedi. Lis sa fiche avant l\'essai : chacun a sa façon de punir.', de(15), 'ile-boss'],
    ['Le Casino', 'La maison gagne toujours un peu, à la longue. Joue ce que tu peux perdre, jamais le prix de ton prochain bâtiment.', () => n() >= NIV_CASINO, 'ile-casino'],
    ['Ensemble au labo', () => 'Reste ' + RELEVER.duree + ' s à côté d\'un coéquipier à terre : il se relève tout de suite, avec ' + pc(RELEVER.vie) + ' de sa vie.', () => SORTIE_P11 && n() >= 100, null],
    ['Les coffres du labo', 'Chaque boss du laboratoire lâche son coffre trois fois par semaine. Au-delà, le combat reste bon pour l\'entraînement.', () => SORTIE_P11 && n() >= 100, 'coffre'],
    /* les commandes */
    ['La caméra', 'Clic droit glissé pour tourner autour de ta ferme, molette pour zoomer. Regarde la vague de haut avant de te lancer.', clv, null],
    ['Au clavier', 'Options, Commandes : tu peux jouer avec Z Q S D, et changer la touche de chaque sort.', clv, null],
    ['À la manette', 'Branche-la, elle est reconnue toute seule. Ses boutons se règlent dans Options, Commandes.', clv, null],
    ['Pause', 'En plein combat, la barre espace met le jeu en pause. Le temps de souffler, ou de répondre au téléphone.', clv, null],
    ['Le jeu rame ?', 'Options, Graphismes : descends d\'un cran. Le combat gagne tout de suite en fluidité.', null, null],
    ['Au téléphone', 'Un appui bref sur un sort le lance tout seul sur les monstres. Garde le doigt dessus pour le viser toi-même.', () => DOIGT, null],
    /* le contenu encore reserve a son compte */
    ['Le Repaire des rats', 'Entre deux salles, les rats arrivent en vagues et n\'arrêtent pas : avance, ne nettoie pas tout.', () => P12_LA && donjonsNeufsIci() && n() >= 110, null],
    ['Le Repaire des rats', 'Dans la salle des lampes, sors du rond de lumière avant qu\'il se ferme sur toi.', () => P12_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'Touche une lanterne quand une flaque d\'ambre se trouve entre elle et le Roi Lucane : il court dessus et reste pris.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'Une carte au choix entre deux îlots. Lis-les bien : celles qui vont avec ton équipement valent double.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'La résine ralentit tout le monde, eux aussi. Attire-les dedans et tourne autour.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'La Reine Piquelance se soigne au miel. Garde un pot pour elle : le prendre au bon moment la laisse sonnée.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'Le Vieux Perce-Sac ne craint presque rien, sauf une lanterne : il y plante sa vrille et ouvre sa carapace.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null],
    ['L\'archipel d\'ambre', 'Quand la Grande Moissonneuse croise ses faux, arrête de frapper et prépare un pas de côté.', () => AMBRE_LA && donjonsNeufsIci() && n() >= 110, null]
  ];
})();
{
  const bas = (h) => { const t = document.createElement('div'); t.innerHTML = h; return t; };
  /* le boss du palier en cours : un de ses sorts, avec les mots de sa fiche du bestiaire (toujours a jour) */
  const conseilsBoss = () => { try { const t = PALIERS_TOUS[palierDe(vagueCourante())].boss, D = MONSTRES[t]; if (!D || echantillonVague(vagueCourante())) return []; /* (le chef des Sous-sols n'est pas encore ouvert) */ return [...bas(ficheMonstre(t)).querySelectorAll('.bx-capa')].map((c) => [D.nom, ((c.querySelector('b') || {}).textContent || '') + ' : ' + ((c.querySelector('p') || {}).textContent || ''), null, null]).filter((x) => x[1].length > 30 && x[1].length < 175); } catch (e) { return []; } };
  let tas = [], vus = '';
  const melanger = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const suivantConseil = window.suivantConseil = () => { for (let tour = 0; tour < 2; tour++) { while (tas.length) { const [t, x, q, i] = tas.pop(); try { if (q && !q()) continue; const txt = typeof x === 'function' ? x() : x; if (!txt || t + txt === vus) continue; vus = t + txt; return { t, txt, i }; } catch (e) { /* (un chiffre pas encore la) */ } }
      const B = melanger(conseilsBoss()).slice(0, 3); tas = melanger(CONSEILS.concat(B)); } return null; };
  const ecrire = (el) => { const c = suivantConseil(); if (!c) return; el.innerHTML = '<b></b> '; el.firstChild.textContent = c.t; el.appendChild(document.createTextNode(c.txt)); el.classList.remove('cs-la'); void el.offsetWidth; el.classList.add('cs-la'); };
  window.poserConseil = (el) => { if (!el) return; ecrire(el); clearInterval(el._cs); el._cs = setInterval(() => { if (!el.isConnected) { clearInterval(el._cs); return; } if (el.offsetParent) ecrire(el); }, 7000); };
  if (CONSEILS_LA) {
    const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '.cs{position:fixed;left:50%;bottom:max(7vh,26px);transform:translateX(-50%);z-index:21;width:min(88vw,560px);padding:12px 18px;border-radius:14px;background:#3b2210;border:2px solid #8a5524;color:#f6e6c8;font:700 .92rem/1.4 var(--f-texte,Nunito,sans-serif);text-align:center;text-wrap:balance;pointer-events:none;opacity:0;transition:opacity .35s}.cs.on{opacity:1}.cs b,#chargement-astuce b,.dgr-conseil b{display:block;color:#ffcf5a;font:400 1.02rem/1.25 var(--f-titre,"Lilita One",sans-serif);letter-spacing:.02em}.cs-la{animation:cs-la .45s ease}@keyframes cs-la{from{opacity:0;transform:translateY(5px)}}#chargement-astuce{display:block;min-height:3.9em;text-wrap:pretty}.dgr-conseil{max-width:min(88vw,620px);margin:14px auto 0;min-height:3.6em;color:#f6e6c8;font:700 .92rem/1.4 var(--f-texte,Nunito,sans-serif);text-align:center;text-wrap:balance}@media (max-height:460px){.cs{bottom:14px;font-size:.82rem;padding:8px 14px}.dgr-conseil{margin-top:4px;min-height:2.6em;font-size:.78rem}.dgr-conseil b{display:inline}}'; document.head.appendChild(st);
    /* le voile des voyages (montgolfiere, chateau, donjons) : le conseil n'apparait que si l'attente dure (0,6 s), pour ne pas clignoter */
    const v = document.getElementById('voile'); if (v) { const el = document.createElement('div'); el.className = 'cs'; el.hidden = true; document.body.appendChild(el); let t = 0;
      new MutationObserver(() => { const on = v.classList.contains('on'); clearTimeout(t); if (on) t = setTimeout(() => { el.hidden = false; window.poserConseil(el); requestAnimationFrame(() => el.classList.add('on')); }, 600); else { el.classList.remove('on'); t = setTimeout(() => { el.hidden = true; clearInterval(el._cs); }, 400); } }).observe(v, { attributes: true, attributeFilter: ['class'] }); }
    /* l'ecran de depart d'un groupe */
    if (typeof ouvrirDepart === 'function') { const o0 = ouvrirDepart; ouvrirDepart = function () { const D = o0.apply(this, arguments); try { const c = document.createElement('p'); c.className = 'dgr-conseil'; D.d.appendChild(c); window.poserConseil(c); } catch (e) { /* rien */ } return D; }; }
  }
}
