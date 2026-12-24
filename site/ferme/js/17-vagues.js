'use strict';
/* ===================== LES VAGUES DE MONSTRES =====================
   C'est le joueur qui lance la vague, quand il est pret (la fiche dit qui arrive, le niveau conseille et les gains).
   Palier 1 Amakna : 10 vagues, le Bouftou Royal a la 10e. Les Tofus vont picorer les cultures (1 recolte volee toutes les 5 s),
   les Chafers et le Royal foncent sur le perso. Le perso frappe tout seul le monstre cible (on touche un monstre pour le cibler,
   une case pour se deplacer), son sort de classe se recharge, l'arbalete de la grange tire aussi.
   Gagne : kamas et experience, la vague suivante s'ouvre. Perdu : une culture saccagee et 1 h de repos avant de relancer. */
const VAGUES_PALIER = 10, REPOS_VAGUE = 0, RECHARGE_SORT = 8; /* (REPOS_VAGUE : 3 min de repos apres une vague perdue, retire le 25/11/2026, « retire-le », Mathieu) */
/* LES POTS DE GELEE (13/10/2026, idee de Mathieu) : la vie ne remonte plus d'un coup entre les vagues (S_.pv garde ce qui reste de la precedente ; absent :
   vie pleine). On se soigne avec des pots, achetes a l'HDV (categorie Gelees), bus depuis leur fenetre (le bouton potion a cote de la vie, ou en touchant la vie :
   « j'aime pas que ce soit associe a la grange », Mathieu) ou depuis la fenetre des vagues, jamais en combat. Sans pot, on attend : la vie remonte doucement (REGEN_PV). Le filet de securite : 3 petits pots au depart, et apres une defaite le perso revient a 30 % de vie. Les pots de la Geliere viendront ensuite.
   Prix : un multiple du niveau (24 par niveau pour le petit pot). Triples le 13/10/2026 : « il faut encore augmenter, c'est trop facile de faire des sous ; au pire ca
   les ralentit, ils doivent farmer des kamas avec les recoltes pour repartir en vague, c'est ca l'idee » (Mathieu) : soigner une vague coute environ la moitie de ce qu'elle rapporte. Icones : la fiole carree (assets/icones/pot-*.png) */
const POTS = {
  petit: { nom: 'Petit pot de gelée Bleue', court: 'Petits pots', soin: 0.25, prix: 24, effet: '+25 % de vie', desc: 'Le soin de base, entre deux vagues.' },
  grand: { nom: 'Grand pot de gelée Bleue', court: 'Grands pots', soin: 0.6, prix: 54, effet: '+60 % de vie', desc: 'Pour repartir presque neuf après une vague difficile.' },
  menthe: { nom: 'Pot de gelée Menthe', court: 'Pots de Menthe', soin: 0.25, prix: 42, menthe: true, effet: '+25 % de vie, puis 1 % toutes les 4 s pendant la vague', desc: 'À boire juste avant de lancer la vague : il continue de te soigner pendant le combat.' },
  fraise: { nom: 'Pot de gelée Fraise', court: 'Pots de Fraise', soin: 0.4, effet: '+40 % de vie', desc: 'Fait à ta Gelière par tes Gelées Fraise.', geliere: true },
  citron: { nom: 'Pot de gelée Citron', court: 'Pots de Citron', soin: 0.25, prix: 60, citron: true, effet: '+25 % de vie, et ton perso court 15 % plus vite pendant la vague', desc: 'À boire juste avant de lancer la vague. Ta Gelière en fait aussi, avec une Gelée Citron.', geliere: true }, /* (en vente a l'HDV le 23/11/2026, idee de Yannick, « 60 x niveau », Mathieu : plus cher que le Grand pot, la Geliere reste plus rentable) */
  royale: { nom: 'Pot de gelée Royale', court: 'Pots de Royale', soin: 1, agi: 20, effet: 'Toute ta vie, et +20 % d\'Agilité pendant la vague', desc: 'Le plus rare : seule la Gelée Royale le fait. Toute ta vie, et +20 % de toute ton Agilité (des coups plus rapides), même celle gagnée en combat, pendant la prochaine vague.', geliere: true }
};
const BREF_POT = { petit: '+25 % de vie', grand: '+60 % de vie', menthe: '+25 % de vie, puis 1 % toutes les 4 s en vague', fraise: '+40 % de vie', citron: '+25 % de vie, et tu cours 15 % plus vite', royale: 'toute ta vie, et +20 % d\'Agilité en vague' };
{ const P = POTS.royale; Object.defineProperty(P, 'effet', { get: () => 'Toute ta vie, et ' + royaleTexte() + ' pendant la vague', enumerable: true, configurable: true });
  Object.defineProperty(P, 'desc', { get: () => royaleAp() ? 'Le plus rare : seule la Gelée Royale le fait. Toute ta vie, et +10 % de toute ton Agilité (des coups plus rapides) et de toute ta Puissance (des coups plus forts), même celles gagnées en combat, pendant la prochaine vague.' : 'Le plus rare : seule la Gelée Royale le fait. Toute ta vie, et +20 % de toute ton Agilité (des coups plus rapides), même celle gagnée en combat, pendant la prochaine vague.', enumerable: true, configurable: true });
  Object.defineProperty(BREF_POT, 'royale', { get: () => 'toute ta vie, et ' + royaleTexte() + ' en vague', enumerable: true, configurable: true }); } /* (la Royale du compte de Mathieu, 18-geliere.js) */
const POTS_HDV = ['petit', 'grand', 'menthe', 'citron'], VIE_APRES_DEFAITE = 0.3, POTS_DEPART = 3, REGEN_MENTHE = 0.01 / 4; /* (1 % de la vie toutes les 4 s ; 1 % par seconde avant le 24/10/2026, « les potions Menthe c'est clairement trop broken » : a la vague 70, Moon soignait 22 PV/s pour 19 PV/s recus, il ne descendait presque plus) */
/* LA VIE REMONTE DOUCEMENT (« faudrait faire regagner un PV toutes les x minutes, genre au debut si t'as pas de potion bah tu attends », Mathieu, 13/10/2026) :
   « met pas 1 %, mais 1 PV par minute ; et une vraie minute, sinon les gelees perdent tout leur interet » (Mathieu, 13/10/2026) : 1 PV par VRAIE minute,
   quelle que soit la vitesse du jeu (regenVie recoit du temps reel : avancer divise par la vitesse du curseur). Les pots restent le vrai moyen de se soigner.
   Hors combat seulement. Sans toi (pause, absence), elle remonte au meme rythme, pas ralentie comme les cultures : attendre reste attendre. */
/* (05/12/2026, « fais en sorte que la vie se recharge plus vite aussi, que l'on soit connecte ou non, 1 minute = 2 % hp », Mathieu : 2 % de la vie max par vraie minute, en jeu
   comme absent ; 1 PV par minute avant, des heures pour remonter une vie de plusieurs milliers) */
const REGEN_PV = 1, REGEN_PAS = 60000, REGEN_PCT = 0.02, regenPct = () => REGEN_PCT * (typeof pepiPart === 'function' ? 1 + (PEPI.vie - 1) * pepiPart() : 1); /* (le Pepipass, 29zzzs : deux fois plus vite) */
function regenVie(dtReel) { if (!S_ || S_.pv == null || combat || !S_.perso || !(dtReel > 0)) return; const max = statsPerso().pvMax; S_.pv = Math.min(max, S_.pv + max * regenPct() * dtReel / REGEN_PAS); if (S_.pv >= max) S_.pv = null; }
/* LA VIE SUIT SON POURCENTAGE (26/11/2026, Dinomight par Discord : « les hp et les potions ne sont pas indexes en % : j'ai 1000/10000, ma potion 25 % me met a
   3500/10000, je change de stuff et je passe a 3500 hp max, mes hp sont toujours a 3500 : ma potion 25 % m'a regenere 90 % ») : hors combat, quand la vie max
   change (equipement, ensemble, forgemagie, eveil, niveau...), la vie garde le meme pourcentage. S_.pvMaxVu : la derniere vie max vue ; controle a chaque
   sauvegarde (tout changement d'equipement en fait une), a chaque passage du temps (regenVie) et avant de boire un pot */
function suivreVieMax() { try { if (!S_ || !S_.perso || combat) return; const max = statsPerso().pvMax; if (!(max > 0)) return; const vu = S_.pvMaxVu;
    if (vu > 0 && vu !== max && S_.pv != null) S_.pv = Math.max(0, Math.min(max, Math.round(S_.pv * max / vu)));
    S_.pvMaxVu = max; } catch (e) { /* (au chargement, avant 21-combat.js : rien) */ } }
{ const regenVieP = regenVie; regenVie = function () { suivreVieMax(); return regenVieP.apply(this, arguments); }; }
{ const sauverP = sauver; sauver = function () { suivreVieMax(); return sauverP.apply(this, arguments); }; }
{ const boirePotP = boirePot; boirePot = function () { suivreVieMax(); return boirePotP.apply(this, arguments); }; }
const totalPots = () => Object.keys(POTS).reduce((t, k) => t + ((S_.pots && S_.pots[k]) || 0), 0);
const citronPret = () => { const r = !!S_.citron; S_.citron = false; return r; };
const royalePrete = () => { const r = S_.royale || 0; S_.royale = 0; return r; }; /* (la Royale bue avant la vague : +20 % d'Agilite pendant celle-ci, ROYALE_AGI) */ /* (le Citron bu avant la vague : le perso court plus vite pendant celle-ci) */
const prixPot = (t) => Math.max(10, POTS[t].prix * niveau(S_.xp));
const vieActuelle = () => { const max = statsPerso().pvMax; return S_.pv == null ? max : Math.max(0, Math.min(max, S_.pv)); };
const menthePrete = () => { const r = S_.menthe ? REGEN_MENTHE : 0; S_.menthe = false; return r; }; /* (la Menthe bue avant la vague : elle soigne pendant celle-ci) */
/* PLUSIEURS POTS DE MENTHE OU DE CITRON (14/11/2026, « avoir la possibilite d'utiliser plusieurs potions Menthe et Citron, bonus non cumulable, ca rajoute juste
   les PV en plus de ce soin », Mathieu) : une fois la Menthe (ou le Citron) bue pour la prochaine vague, un autre pot de la meme couleur ne fait que soigner
   (+25 % de vie), son bonus ne s'ajoute pas ; il ne se boit donc que si la vie n'est pas pleine. La Royale reste a un pot (elle rend deja toute la vie). */
const bonusBu = (t) => !!((POTS[t].menthe && S_.menthe) || (POTS[t].citron && S_.citron) || (POTS[t].agi && S_.royale));
const reboire = (t) => !!(POTS[t].menthe || POTS[t].citron) && bonusBu(t) && (S_.pots[t] || 0) > 0 && vieActuelle() < statsPerso().pvMax;
function boirePot(t) {
  const P = POTS[t]; S_.pots = S_.pots || {}; if (!P || !(S_.pots[t] > 0) || combat) return;
  const max = statsPerso().pvMax, avant = vieActuelle();
  const deja = bonusBu(t) && !P.agi; /* (une Menthe ou un Citron de plus : le soin seul) */
  if (deja && avant >= max) { toast('Ta vie est déjà pleine, et ' + (P.menthe ? 'la Menthe' : 'le Citron') + ' est déjà bu' + (P.menthe ? 'e' : '') + ' pour la prochaine vague.'); return; }
  if (P.agi && S_.royale) { toast('Tu as déjà bu un pot de Royale pour la prochaine vague.'); return; }
  if (avant >= max && !P.menthe && !P.citron && !P.agi) { toast('Ta vie est déjà pleine.'); return; }
  S_.pots[t]--; son('boire'); S_.pv = Math.min(max, Math.round(avant + max * P.soin)); if (P.menthe) S_.menthe = true; if (P.citron) S_.citron = true; if (P.agi) S_.royale = P.agi; compter('pots');
  const quand = modaleOuverte === 'arene' ? 'la partie' : modaleOuverte === 'ileboss' ? 'l\'essai' : 'la vague'; /* (07/11/2026 : sur l'ile, « pendant la vague » etait faux) */
  toast('Glou glou : ' + Math.round(100 * avant / max) + ' % de vie, puis ' + Math.round(100 * S_.pv / max) + ' %' + (deja ? '. ' + (P.menthe ? 'La Menthe était déjà bue' : 'Le Citron était déjà bu') + ' : son bonus ne se cumule pas, ce pot te soigne seulement.' : P.menthe ? '. La Menthe te soignera pendant ' + quand + '.' : P.citron ? '. Le Citron te fera courir plus vite pendant ' + quand + '.' : P.agi ? '. La Royale te donnera +' + Math.round(ROYALE_AGI * 100) + ' % d\'Agilité pendant ' + quand + '.' : '.'), 'or');
  rendreGrange(); rendreHaut(); sauver();
  rafraichirAvantCombat();
}
/* la fenetre ouverte se redessine apres un pot ou un repas (07/11/2026, « quand on clique sur les potions la barre de vie bouge pas », Mathieu, a l'entree de l'Arene) :
   les vagues, l'Arene et l'ile des boss (seulement leur fiche d'entree, pas le coffre ni le bilan), les pots, l'HDV */
function rafraichirAvantCombat() {
  if (modaleOuverte === 'vagues') ouvrirVagues(); else if (modaleOuverte === 'arene' && $('arene-classement')) ouvrirArene(); else if (modaleOuverte === 'ileboss' && $('ileboss-classement')) ouvrirIleBoss();
  else if (modaleOuverte === 'pots') ouvrirPots(); else if (modaleOuverte === 'hdv') ouvrirHdv('acheter');
}
/* LES POTS A BONUS AVANT L'ILE DES BOSS (07/11/2026, « qu'on puisse aussi selectionner les autres boosts comme pour les vagues, pareil pour le boss de l'ile », Mathieu) :
   l'essai part toujours vie pleine, seuls la Menthe, le Citron et la Royale y servent ; ils valent pour l'essai qui suit (potsDeVague, 27-arene.js) */
function sectionPotsBonus(quand) {
  S_.pots = S_.pots || {}; const bu = bonusBu;
  const L = Object.keys(POTS).filter((t) => (POTS[t].menthe || POTS[t].citron || POTS[t].agi) && ((S_.pots[t] || 0) > 0 || bu(t))); if (!L.length) return '';
  const effet = (t) => POTS[t].menthe ? 'te soigne de 1 % toutes les 4 s' : POTS[t].citron ? 'tu cours ' + Math.round((VITESSE_CITRON - 1) * 100) + ' % plus vite' : royaleTexte();
  return '<div class="hdv-section">Avant ' + quand + ' : boire</div>' + L.map((t) => { const n = S_.pots[t] || 0, b = bu(t);
    return '<div class="art">' + ico('pot-' + t) + '<div><b>' + POTS[t].nom + (b ? ' : bu !' : '') + '</b><div class="puces"><span class="puce ' + (b ? 'bonne' : '') + '">' + effet(t) + ' pendant ' + quand + '</span><span class="puce">' + n + ' en grange</span></div></div><div class="act">' +
      (b ? '<span class="cadenas">✓ Bu</span>' + (reboire(t) ? '<button class="btn mini" data-boire="' + t + '" data-info="Son bonus ne se cumule pas : juste +' + Math.round(POTS[t].soin * 100) + ' % de vie">+' + Math.round(POTS[t].soin * 100) + ' % de vie</button>' : '') : '<button class="btn mini" data-boire="' + t + '"' + (n > 0 ? '' : ' disabled') + '>Boire</button>') + '</div></div>'; }).join('');
}
/* l'alerte de la fenetre des vagues (« ok », Mathieu) : avec combien de vie tu pars, et tes pots */
/* la pastille de vie du haut, toujours visible (« il faudrait la voir en tout temps », Mathieu, 13/10/2026) ; en combat, elle suit la vie du combat */
/* LES EFFETS EN COURS (06/11/2026, « quand on prend une potion qui a des buffs, il faudrait qu'il s'affiche a cote de la barre, avec la potion ou la Cawotte », Mathieu) :
   en combat, les repas et les pots de la vague (dans l'encadre du perso) ; hors combat, ce qui est bu ou mange pour la prochaine vague (a cote de la barre de vie du bas) */
function effetsEnCours() {
  const L = [], c = combat, vite = Math.round((VITESSE_CITRON - 1) * 100), suite = c ? '' : ', pour la prochaine vague';
  Object.keys((c ? c.repasActifs : S_.mange) || {}).forEach((id) => { const cu = PAR_ID[id]; if (cu && cu.mange && (c || S_.mange[id])) L.push([id, cu.nom + ' : ' + cu.mange.txt + suite]); });
  if (c ? c.regen : S_.menthe) L.push(['pot-menthe', 'Pot de Menthe : il te soigne pendant la vague' + (c ? '' : ' (la prochaine)')]);
  if (c ? c.citron : S_.citron) L.push(['pot-citron', 'Pot de Citron : tu cours ' + vite + ' % plus vite' + suite]);
  const agi = c ? c.agi : S_.royale; if (agi) L.push(['pot-royale', 'Pot de Royale : ' + royaleTexte() + suite]);
  if (c && classeDe() === 'osa' && nbInvocsMeute(c)) L.push(['passif-' + modeleDe('osa', ''), 'Force du nombre (passif de l’Osamodas) : +' + Math.round(NOMBRE_OSA.pas * 100) + ' % de dégâts pour toi et tes invocations par invocation sur le terrain, ' + NOMBRE_OSA.max + ' au plus', Math.round(NOMBRE_OSA.pas * 100 * Math.min(NOMBRE_OSA.max, nbInvocsMeute(c))) + '\u202f%']); /* (espace fine insecable : la pastille reste sur une ligne, 09/12/2026) */ /* (08/12/2026 : le nombre d'invocations comptees en pastille) */
  if (c && classeDe() === 'enu' && c.cible && c.cible.filonN) L.push(['passif-enu-filon', 'Filon (passif de l’Enutrof) : ' + c.cible.filonN + ' coup' + (c.cible.filonN > 1 ? 's' : '') + ' de pioche sur ce monstre, le ' + ENU.filon.n + 'e fait double dégâts', c.cible.filonN]); /* (24/12/2026) */
  if (c && c.rafale) L.push(['passif-' + modeleDe('cra', ''), 'Rafale (passif du Cra) : +' + RAFALE_CRA.pas + ' Agilité par flèche tirée, jusqu’à +' + RAFALE_CRA.max + ', gardée jusqu’à la fin du combat', c.rafale]); /* (17/11/2026 : le chiffre en pastille, mis a jour sans redessiner les icones) */
  if (c && c.sangChaud) { const m = 'passif-' + modeleDe('iop', S_.perso.look), ic = ICONES_3D.has(m) ? m : sexeDe() === 'f' ? 'passif-feminin-iop' : 'passif-iop3'; /* (Sang chaud du Iop, 23/11/2026 : le nombre de cumuls en pastille) */
    L.push([ic, 'Sang chaud (passif du Iop) : par cumul, +' + pcSang(SANG_CHAUD.vitesse) + ' % de vitesse (' + pcSang(SANG_CHAUD.vitesseMax) + ' % au plus) et ' + pcSang(SANG_CHAUD.regen) + ' % de vie par seconde (' + pcSang(SANG_CHAUD.regenMax) + ' % au plus) ; après ' + SANG_CHAUD.oubli + ' s sans toucher, un de perdu par seconde', c.sangChaud]); } /* (le texte ne bouge pas : seul le chiffre de la pastille change, sans redessiner les icones) */
  if (!c && bouclierActif()) L.push(['bouclier-vsa', 'Bouclier anti-VSA : ta grange est protégée encore ' + dureeLisible(S_.bouclierVsa - Date.now()) + ', aucune simu ni voleur de VSA']); /* (07/11/2026) */
  return L;
}
function majIconesEffets() { /* (renommee le 06/11/2026 : sous le nom majEffets, elle remplacait la boucle des effets animes de 12-perso.js, et plus rien ne s'animait) */
  const e = $(combat ? 'combat-buffs' : 'buffs-attente'), autre = $(combat ? 'buffs-attente' : 'combat-buffs'); if (!e) return; if (autre && autre._h) { autre.innerHTML = ''; autre._h = ''; }
  const L = combat && combat.raid ? [] : effetsEnCours(), h = L.length ? '<div class="buffs-titre">Vos boosts actifs</div><div class="buffs-liste">' + L.map(([ic, t, n]) => '<span class="buff" data-info="' + t + '"><img src="assets/icones/' + ic + '.png?v=' + VERSION_MODELES + '" alt="' + t + '">' + (n != null ? '<b class="buff-n"></b>' : '') + '</span>').join('') + '</div>' : ''; /* (dans un encart « Vos boosts actifs », 06/11/2026, Mathieu) */
  if (e._h !== h) { e._h = h; e.innerHTML = h; e._t = 0; }
  if (h) { const B = e.querySelectorAll('.buff'); L.forEach(([ic, t, n], i) => { const b = n != null && B[i] && B[i].querySelector('.buff-n'); if (b && b.textContent !== '+' + n) b.textContent = '+' + n; }); }
  if (e.id === 'buffs-attente' && h) { const now = performance.now(); if (!(e._t > now)) { e._t = now + 1000; e.classList.remove('au-dessus'); /* (07/11/2026 : a droite du pot, il cachait « Tes betes » ; s'il touche un panneau ou le bord, il passe au-dessus du pot) */
    const r = e.getBoundingClientRect(), touche = (p) => { if (!p || p.hidden || !p.offsetParent) return false; const q = p.getBoundingClientRect(); return r.right > q.left && r.left < q.right && r.bottom > q.top && r.top < q.bottom; };
    if (r.right > innerWidth - 6 || touche($('panneau-elevage')) || touche($('panneau-grange'))) e.classList.add('au-dessus'); } }
}
function majVieHaut() {
  const b = $('b-vie'); if (!b || !S_ || !S_.perso) return; const max = combat ? combat.pvMax : statsPerso().pvMax, pv = combat ? Math.max(0, combat.pv) : vieActuelle(), pc = Math.round(100 * pv / max);
  if (!b._pret) { b.querySelector('.coeur').innerHTML = picto('vita'); b._pret = true; }
  const w = pc + '%'; if (b._w !== w) { b._w = w; $('vie').style.width = w; }
  const t = Math.ceil(pv) + ' / ' + max + ' PV'; if (b._t !== t) { b._t = t; $('vie-txt').textContent = t; }
  b.classList.toggle('moyen', pc < 60 && pc >= 40); b.classList.toggle('bas', pc < 40);
  majIconesEffets(); const bp = $('b-pots'), np = totalPots(), cle = np + '|' + (pc < 40 && !combat); if (bp && bp._c !== cle) { bp._c = cle; $('pots-nb').textContent = np; bp.classList.toggle('vide', !np); bp.classList.toggle('appel', np > 0 && pc < 40 && !combat); }
}
function blocVie(sansPots) { /* (sansPots : la fenetre des vagues, ou les pots ont leur colonne, 09/11/2026) */
  const max = statsPerso().pvMax, pv = vieActuelle(); S_.pots = S_.pots || {}; const dispo = Object.keys(POTS).filter((t) => S_.pots[t] > 0); if (pv >= max && !S_.menthe && (sansPots || !dispo.length)) return '';
  /* (05/12/2026, « interface arene quand on clique sur une potion, les autres disparaissent de l'interface », Mathieu : un pot qui remplissait la vie faisait partir tout le bloc ;
     il reste la tant qu'il y a des pots, ceux qui ne servent plus a rien sont grises : vie pleine, ou bonus deja bu) */
  const inutile = (t) => { const P = POTS[t]; if (P.agi && S_.royale) return 'La Royale est déjà bue'; if (pv < max) return ''; return (P.menthe && !S_.menthe) || (P.citron && !S_.citron) || (P.agi && !S_.royale) ? '' : 'Ta vie est déjà pleine'; };
  const pc = Math.round(100 * pv / max);
  const boutons = dispo.length ? dispo.map((t) => '<button class="btn mini-pot" data-boire="' + t + '" data-info="' + POTS[t].nom + ' : ' + POTS[t].effet + (inutile(t) ? ' (' + inutile(t) + ')' : '') + '"' + (inutile(t) ? ' disabled' : '') + '><img src="assets/icones/pot-' + t + '.png?v=' + VERSION_MODELES + '" alt="' + POTS[t].nom + '"><span>' + S_.pots[t] + '</span></button>').join('')
    : '<button class="btn kamas" data-hdv-cat="gelees">Acheter des pots</button>';
  /* (06/11/2026, « le message n'est pas tres beau », Mathieu : en colonne, le titre et les PV en tete, la barre sur toute la largeur, puis les pots) */
  return '<div class="vie-alerte empile' + (pc < 40 ? ' bas' : '') + '"><div class="va-tete"><b>' + (pv >= max ? 'Ta vie est pleine' : 'Tu pars avec ' + pc + ' % de vie') + '</b><span>' + fmt(Math.round(pv)) + ' / ' + fmt(max) + ' PV</span></div><div class="pvb"><i style="width:' + pc + '%"></i></div>' +
    '<small>' + (pv >= max ? '' : 'Elle remonte doucement toute seule, un pot va plus vite.') + (S_.menthe ? ' La Menthe te soignera pendant la vague.' : '') + (S_.citron ? ' Le Citron est bu.' : '') + (S_.royale ? ' La Royale est bue.' : '') + '</small>' +
    (sansPots ? '' : '<div class="va-pots"><span class="va-lib">' + (dispo.length ? 'Bois un pot :' : 'Tu n\'as plus de pot.') + '</span>' + boutons + '</div>') + '</div>';
}
/* LA FENETRE DES POTS : la vie, le temps qu'il faut pour qu'elle remonte seule, et chaque pot (a boire, ou a acheter s'il n'y en a plus) */
const PRIX_FUSION_POTS = 100; /* (05/11/2026, Mathieu : deux petits pots Bleus (+25 % chacun) se fondent en un grand (+60 %) pour 100 kamas) */
function fusionnerPetitsPots() {
  S_.pots = S_.pots || {}; if ((S_.pots.petit || 0) < 2) { toast('Il faut 2 petits pots de gelée Bleue.'); return; } if (S_.kamas < PRIX_FUSION_POTS) { toast('Il te manque ' + fmt(PRIX_FUSION_POTS - S_.kamas) + ' kamas.'); return; }
  S_.pots.petit -= 2; S_.pots.grand = (S_.pots.grand || 0) + 1; S_.kamas -= PRIX_FUSION_POTS; son('boire'); toast('Deux petits pots fondus en un grand pot de gelée Bleue (+60 % de vie).', 'or'); rendreHaut(); sauver(); if (modaleOuverte === 'pots') ouvrirPots();
}
function ouvrirPots() {
  const max = statsPerso().pvMax, pv = vieActuelle(), pc = Math.round(100 * pv / max), plein = pv >= max; S_.pots = S_.pots || {};
  const seule = plein ? 'Ta vie est pleine.' : 'Elle remonte toute seule, même quand tu n\'es pas là : ' + Math.round(regenPct() * 100) + ' % de ta vie par minute (' + fmt(Math.max(1, Math.round(max * regenPct()))) + ' PV), pleine dans ' + dureeLisible((max - pv) / Math.max(1e-6, max * regenPct()) * REGEN_PAS) + '. Un pot fait gagner ce temps.';
  const tete = '<div class="vie-alerte' + (pc < 40 ? ' bas' : '') + '"><div><b>' + (plein ? 'Ta vie est pleine' : 'Ta vie : ' + pc + ' %') + '</b><div class="pvb"><i style="width:' + pc + '%"></i></div><small>' + Math.floor(pv) + ' / ' + max + ' PV. ' + seule + (S_.menthe ? ' La Menthe est bue : elle te soignera pendant la prochaine vague.' : '') + (S_.royale ? ' La Royale est bue : ' + royaleTexte() + ' pendant la prochaine vague.' : '') + (S_.citron ? ' Le Citron est bu : tu courras plus vite pendant la prochaine vague.' : '') + '</small></div></div>';
  const types = POTS_HDV.concat(Object.keys(POTS).filter((t) => POTS[t].geliere && !POTS_HDV.includes(t) && ((S_.pots[t] || 0) > 0 || niv('geliere')))); /* (le Citron, aussi a l'HDV depuis le 23/11/2026 : une seule ligne) */
  const lignes = types.map((t) => { const n = S_.pots[t] || 0, non = (plein && !POTS[t].menthe && !POTS[t].citron && !POTS[t].agi) || (POTS[t].agi && S_.royale) || (bonusBu(t) && plein); /* (une Menthe ou un Citron deja bu : un autre ne fait que soigner, 14/11/2026) */
    return '<div class="art' + (n ? '' : ' pas-eu') + '">' + ico('pot-' + t) + '<div><b>' + POTS[t].nom + ' ×' + n + '</b><div class="puces"><span class="puce bonne">' + BREF_POT[t] + '</span></div><div class="desc">' + POTS[t].desc + '</div></div><div class="act">' +
      (n ? '<button class="btn kamas" data-boire="' + t + '"' + (non ? ' disabled' : '') + '>Boire</button>' : POTS[t].geliere && !POTS_HDV.includes(t) ? '<button class="btn discret" data-geliere>Gelière</button>' : '<button class="btn discret" data-hdv-cat="gelees">Acheter</button>') +
      (t === 'grand' ? '<button class="btn discret mini" data-pots-fusion title="Deux petits pots Bleus (+25 %) fondus en un grand (+60 %)"' + ((S_.pots.petit || 0) >= 2 && S_.kamas >= PRIX_FUSION_POTS ? '' : ' disabled') + '>2 petits + ' + PRIX_FUSION_POTS + ' ' + KAMA + ' = 1 grand</button>' : '') + '</div></div>'; }).join('');
  ouvrirModale('pots', entete('Pots de gelée') + tete + lignes + '<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:10px">' + (niv('geliere') ? '<button class="btn discret" data-geliere>Ta Gelière</button>' : '') + '<button class="btn kamas" data-hdv-cat="gelees">Acheter des pots à l\'HDV</button></div>');
}
