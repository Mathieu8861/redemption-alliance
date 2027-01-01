'use strict';
const tempsPousse = (ms) => ms / (typeof pepiActif === 'function' && pepiActif() ? PEPI.pousse : 1); /* (les durees affichees : le Pepipass, 29zzzs, fait pousser 20 % plus vite) */
/* ===================== LOGIQUE TEMPS REEL ===================== */
let tempsVoliere = (dt) => [dt, dt]; /* (le temps qui compte pour les plumes des Tofus et des Tofus dores ; la mangeoire a graines le change, 29zzzze, 24/12/2026) */
function avancer(maintenant, enDirect) {
  const dt = borne(maintenant - S_.vu, 0, 10 * 3600e3); /* la ferme vit 10 h sans toi, puis s'arrete */
  /* « y'a plus de Tofu qui apparaissent, meme en x40 » (Mathieu, 11/10/2026) : ce qui arrive en direct (Tofus, voleurs, raids, crises) exigeait
     moins de 5 s de jeu depuis le dernier passage ; avec le temps accelere, chaque passage en fait bien plus (x40 : 20 s), donc plus rien ne venait */
  const direct = enDirect && dt < 5000 * horlogeJeu.vitesse();
  S_.vu = maintenant; S_.vuReel = Math.round(horlogeJeu.reel() / 1000); /* (vuReel : la vraie heure de ce passage, en secondes pour que les recalages de dates, qui ne touchent que les millisecondes, la laissent tranquille ; 30-boucle.js, reprendreTemps) */ if (!combat) regenVie(dt / horlogeJeu.vitesse()); /* (la vie : en temps reel) */
  const ch = new Set(), pn = partNuit(maintenant - dt, maintenant), uv = pn > 0 ? champsUV() : null; /* (le jour et la nuit du palier 10 : la part de nuit de cet intervalle, les champs sous une lanterne UV ; 14i-nuit.js) */
  const xPousse = typeof pepiPart === 'function' ? 1 + (PEPI.pousse - 1) * pepiPart() : 1; /* (le Pepipass, 29zzzs) */
  S_.cases.forEach((p) => {
    if (p.type !== 'champ' || !p.c) return;
    const c = PAR_ID[p.c], d = duree(c);
    if (p.pousse < d) {
      const avant = etape(p);
      p.pousse = Math.min(d, p.pousse + dt * xPousse * (p.arrose ? 1 : 0.4) * pousseNuit(c, pn, !!uv && uv(p)) * (typeof pousseRoue === 'function' ? pousseRoue(p) : 1) /* (la roue a aubes, le puits niveau 7 : 29zzzzc-palier12-ferme.js) */ * (p.poudre ? (typeof POUDRE_OS !== 'undefined' ? POUDRE_OS.bonus : 1.5) : typeof ENGRAIS_POUSSE !== 'undefined' && ENGRAIS_POUSSE.part ? 1 + (METEO_T.engrais - 1) * ENGRAIS_POUSSE.part : 1)); /* (le ballon d'engrais de la tour meteo, 29zzzd-tour-meteo.js, 16/12/2026 : +50 % sans s'ajouter a la poudre d'os) */ /* (la poudre d'os : +50 % tant que la culture pousse, 29e-combustible.js) */
      if (p.pousse >= d) p.pretDepuis = maintenant;
      if (etape(p) !== avant) ch.add(p.id);
    }
    if (direct && lieu === 'ferme') { /* (08/11/2026 : rien n'arrive dans les champs pendant un voyage, on ne peut pas les chasser) les nuisibles des champs : les Tofus, et apres la vague 50 les Wabbits sur les Cawottes et les Fraises (02-donnees.js, WABBIT_MANGE) */
      if (!p.tofu) {
        const lapin = mangeWabbit(p.c), pret = recolte(p) > 1 && maintenant - (p.tofuParti || 0) > ACCALMIE_TOFU;
        if (pret && lapin && wabbitsDehors() < WABBITS_MAX && Math.random() < dt / RYTHME_WABBIT) arriveeWabbit(p, maintenant, ch); /* (l'epouvantail ne leur fait pas peur ; le leurre les attire peut-etre : 14b-leurre.js) */
        else if (pret && !lapin && tofusDehors() < TOFUS_MAX && Math.random() < (dt / RYTHME_TOFU) * [1, 0.5, 0.33, 0.33, 0.33, 0.33][Math.min(5, niv('epouvantail'))] * (enRuine('epouvantail') ? 1.8 : 1) * freinTofus()) {
          p.tofu = maintenant; p.nuisible = 'tofu'; ch.add(p.id); toast('Un Tofu picore ton ' + c.nom + ' ! Chasse-le dans les ' + dureeLisible(DUREE_PICORAGE * (niv('cloche') ? 2 : 1)) + ', sinon il te vole une récolte.', 'alerte');
        }
      } else if (maintenant - p.tofu > DUREE_PICORAGE * (niv('cloche') ? 2 : 1)) {
        p.tofu = 0; p.tofuParti = maintenant; p.vole = (p.vole || 0) + 1; ch.add(p.id);
        toast('Trop tard : le ' + (p.nuisible === 'wabbit' ? 'Wabbit file' : 'Tofu s\'envole') + ' avec 1 ' + c.nom + '. Il en restera ' + recolte(p) + ' à récolter.', 'alerte');
      }
    }
  });
  if (S_.leurreWabbit && niv('leurre') < 2 && maintenant - S_.leurreWabbit.depuis > DUREE_PICORAGE) { /* la fausse Cawotte en bois : le Wabbit se lasse et repart, sans rien voler */
    S_.leurreWabbit = null; majLeurre(); rendreCasesBulles(); if (direct) toast('Le Wabbit en a assez de ronger du bois : il repart sur son île, sans rien t\'avoir volé.');
  }
  let encl = false, hdv = false;
  S_.bouftous.forEach((b) => {
    if (niv('mangeoire') && maintenant >= b.rassasie && (S_.grange.ble || 0) >= repasDe(b)) { S_.grange.ble -= repasDe(b); b.rassasie = maintenant + dureeRepasDe(b); encl = true; hdv = true; }
    if (b.ne && !adulte(b)) {
      if (b.grandi == null) b.grandi = Math.max(0, maintenant - dt - b.ne);
      b.grandi += Math.max(0, Math.min(maintenant, b.rassasie) - (maintenant - dt));
      if (adulte(b)) { encl = true; toast(b.nom + ' est devenu adulte : il fera de la laine.', 'or'); }
    }
    if (b.laine < laineMax() && adulte(b)) {
      const nourri = Math.max(0, Math.min(maintenant, b.rassasie) - (maintenant - dt));
      if (nourri > 0) { b.accu += nourri * (legPorte('royal') ? 1 + 0.25 * mxLegPorte('royal') : 1); /* Couronne du Bouftou Royal : 25 % de laine en plus */ while (b.accu >= CADENCE_LAINE && b.laine < laineMax()) { b.laine++; b.accu -= CADENCE_LAINE; encl = true; } if (b.laine >= laineMax()) b.accu = 0; }
    }
    const affame = maintenant >= b.rassasie;
    if (affame !== !!b.affame) { b.affame = affame; encl = true; }
  });
  S_.bouftous.filter((b) => b.gestation && maintenant >= b.gestation.fin).forEach((m) => { naissance(m); encl = true; hdv = true; }); /* les naissances (15/10/2026) */
  let sauv = false;
  if (S_.tofus > 0 && !enRuine('voliere')) { /* la voliere : chaque Tofu donne une plume toutes les 90 min, deux en attente au plus par Tofu */
    const nD = Math.min(S_.tofusDores || 0, S_.tofus), nN = S_.tofus - nD, max = nN * plumesParTofu(), v = S_.voliere, [dtN, dtD] = tempsVoliere(dt); /* (les Tofus dores donnent des Plumes dorees, a part, 07/11/2026) */
    if (nD > 0) { const maxD = nD * plumesParTofu(); if ((v.plumesD || 0) < maxD) { v.accuD = (v.accuD || 0) + dtD * nD; while (v.accuD >= CADENCE_PLUME && v.plumesD < maxD) { v.plumesD = (v.plumesD || 0) + 1; v.accuD -= CADENCE_PLUME; sauv = true; } if (v.plumesD >= maxD) v.accuD = 0; } }
    if (v.plumes < max) { v.accu += dtN * nN; while (v.accu >= CADENCE_PLUME && v.plumes < max) { v.plumes++; v.accu -= CADENCE_PLUME; sauv = true; } if (v.plumes >= max) v.accu = 0; } /* (« bug sur le spawn de plume », testeurs, 12/10/2026 : l'horloge avancait au meme pas avec 1 ou 6 Tofus) */
  }
  if (direct && lieu === 'ferme') { /* de temps en temps un Tofu sauvage se pose dans l'herbe libre : on l'attrape au filet (pas pendant un voyage, 08/11/2026) */
    if (S_.sauvage && maintenant >= S_.sauvage.fin) { S_.sauvage = null; sauv = true; }
    else if (!S_.sauvage && Math.random() < (dt / MIN) / 2.25 * freinTofus()) {
      const libres = S_.cases.filter((c) => c.type === 'libre');
      if (libres.length) { const dore = false; /* (le Tofu dore ne sort plus au hasard d'un Tofu sauvage : sa minuterie de jeu, majTofuDore, 14f-tofus.js, 07/11/2026) */ S_.sauvage = { id: hasard(libres).id, fin: maintenant + DUREE_SAUVAGE, dore }; sauv = true; /* (le Tofu dore, 1 sur 100, des le niveau 1 : NIV_TOFU_DORE, 07/11/2026) */
        toast(dore ? 'Un TOFU DORÉ se pose dans l\'herbe ! Il est très rare : sors vite ton filet.' : 'Un Tofu sauvage se pose dans l\'herbe.' + (S_.filets ? ' Sors ton filet !' : ' Avec un filet de capture, tu pourrais l\'attraper.'), 'or'); }
    }
  }
  if (maintenant >= S_.prochainCours) {
    S_.coursAvant = Object.assign({}, S_.cours);
    VENDABLES.forEach((v) => { if (v.nuit && !nuitDebloquee()) return; /* (la plante de nuit : pas de cours tant qu'elle n'existe pas pour cette ferme ; son tirage en plus decalait tous les autres, vu au banc le 11/11/2026) */ const c0 = S_.cours[v.id] || 1; S_.cours[v.id] = borne(c0 + (1 - c0) * RETOUR_COURS + (Math.random() - 0.5) * 0.14, 0.8, 1.2); }); /* (14/11/2026, « retour au prix normal » choisi par Mathieu : 15 % de l'ecart rattrape a chaque changement, plus le hasard de +/-7 % ; un prix tres bas remonte en 15 min environ au lieu de 50, et il est bas ou haut 15 % du temps chacun au lieu de 32) */
    S_.prochainCours = maintenant + CADENCE_COURS; hdv = true;
  }
  if (S_.crise) { S_.crise = null; hdv = true; } /* (la chute des bots de VSA a l'HDV est retiree le 14/11/2026 : « retirez tout simplement, on trouvera une autre mecanique », Mathieu ; une chute en cours dans une vieille sauvegarde s'arrete) */
  let voleur = false;
  if (direct && maintenant >= S_.prochainVoleur) {
    S_.prochainVoleur = maintenant + CADENCE_VOLEUR * (0.6 + Math.random() * 0.8);
    if (valeurGrange() >= 100 * VAUT_EQUI && joueurPresent() && !bouclierActif(maintenant)) voleur = true; /* (le bouclier anti-VSA : pas de voleur, 07/11/2026) */
  }
  if (S_.vague.prepa > maintenant + PREPA_VAGUE * MIN) S_.vague.prepa = maintenant + PREPA_VAGUE * MIN; /* (jamais plus d'1 min d'attente : une attente plus longue d'avant le 18/10/2026, meme decalee par une absence, retombe a 1 min) */
  let raid = false; /* la simu VSA : un groupe de voleurs, annonce 30 s avant (des le niveau 20) */
  if (enDirect) verifierRecouvreurs(maintenant); /* l'ardoise du Casino (meme en temps accelere) */
  if (niveau(S_.xp) < NIV_SIMU) S_.prochainRaid = Math.max(S_.prochainRaid || 0, maintenant + ecartSimu()); /* (avant le niveau 20, pas de simu ; la premiere, 30 min apres) */
  else if (direct && !raidAnnonce && maintenant >= S_.prochainRaid && joueurPresent() && !MODE_TEST) { /* absent : le raid attend son retour */ /* (!MODE_TEST, 23/11/2026, « en mode dev, retire-moi les simus de base, si je veux une simu je la declenche moi-meme », Mathieu : le bouton « Lancer une simu VSA » du mode test) */
    S_.prochainRaid = maintenant + ecartSimu();
    if (valeurGrange() >= 150 * VAUT_EQUI && !bouclierActif(maintenant)) { raid = true; S_.simuDue = true; } /* (le bouclier anti-VSA : pas de simu, 07/11/2026) */
  }
  return { cases: ch, enclos: encl, hdv, sauvage: sauv, voleur, raid };
}
const valeurGrange = () => VENDABLES.reduce((t, v) => t + (S_.grange[v.id] || 0) * prix(v.id), 0);
function etape(p) { if (!p.c) return 'vide'; const d = duree(PAR_ID[p.c]); const r = p.pousse / d; return r >= 1 ? 'mur' : r >= 0.45 ? 'pousse' : 'graine'; }
/* LE RATTRAPAGE DES PERSOS SUIVANTS (21/12/2026, « quand tu crees un 2e personnage, que tu aies une facilite a le monter », Mathieu, +50 % retenu) : un perso qui a
   au moins RATTRAPAGE.ecart niveaux de moins que le meilleur autre perso du compte gagne RATTRAPAGE.bonus d'XP de plus, partout (combats et ferme) ; ca s'arrete tout seul. « tout ca tu le push que sur ma partie pour le moment, pas sur les autres » (Mathieu, 21/12) : sur son seul compte (compteTest) */
const RATTRAPAGE = { ecart: 5, bonus: 0.5 };
const meilleurAutrePerso = () => { try { return typeof partiesIle === 'function' && S_ ? Math.max(0, ...partiesIle().filter((e) => e !== S_).map((e) => niveau(e.xp || 0))) : 0; } catch (e) { return 0; } };
const enRattrapage = () => !!S_ && typeof compteTest === 'function' && compteTest() && meilleurAutrePerso() - niveau(S_.xp || 0) >= RATTRAPAGE.ecart;
const multRattrapage = () => (enRattrapage() ? 1 + RATTRAPAGE.bonus : 1);
const xpReel = (n, sag) => n > 0 ? Math.max(1, Math.round(n * NERF_XP * multRattrapage() * (1 + (sag ? caracs().sagesse : 0) / 100))) : n; /* (sag : un gain de combat. 23/11/2026, « il faudrait que la Sagesse n'influe pas sur la ferme, que ce soit que sur les combats », Mathieu : vagues, revanches, simus VSA, Arene et ile des boss ; plus sur les recoltes, l'elevage, les Tofus, les defis ni la peche) */ /* ce que rapporte vraiment n points, la baisse de 10 % et la Sagesse comprises (le chiffre a afficher) */
function xpParRecolte(c) { return c.xp * NERF_XP * multRattrapage(); } /* l'XP d'une recolte : celle de la culture, fixe (16/10/2026 : plus de baisse selon le niveau ni de plafond) */
const xpRecolteReel = (c) => { /* ce que rapporte vraiment une recolte, Sagesse comprise ; la fraction se tire au sort (1,4 XP : 2 quatre fois sur dix, 1 sinon) */
  const x = xpParRecolte(c); return Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0); };
function gagnerXp(n, exact, sag) { /* toute l'XP du jeu passe par ici (exact : deja calcule, une recolte) */
  if (n > 0 && !exact) n = xpReel(n, sag);
  const avant = niveau(S_.xp), x0 = S_.xp; S_.xp = Math.min(S_.xp + n, Math.max(S_.xp, seuil(capNiveau()))); const apres = niveau(S_.xp); gagnerXp.dernier = S_.xp - x0; /* plus rien a gagner au niveau maximum (de la phase) */
  if (apres > avant) { if (!combat && !enAccueil) feterNiveau(apres, nouveautesNiveau(avant, apres), avant); else toast('Niveau ' + apres + ' !', 'or'); rendreObjectif(); }
  { const t = prochainTerrain(); if (t && avant < t.niv && apres >= t.niv) { const k = TERRAINS.indexOf(t), b = document.querySelector('[data-vente="' + k + '"]'); if (b) b.remove(); bulleVente(t, k); toast('Un nouveau terrain est à vendre : ' + t.cases.length + ' cases de plus pour ta ferme !', 'or'); } }
  if (avant < NIV_ULTI && apres >= NIV_ULTI && !S_.ulti) { toast('Niveau ' + NIV_ULTI + ' : ton ulti se débloque ! Choisis-le dans ta fiche (Perso, onglet Classe et sorts).', 'or'); if (!combat && !modaleOuverte) ouvrirUlti(); }
  if (avant < NIV_GARDIEN && apres >= NIV_GARDIEN && !S_.gardien) { toast('Niveau ' + NIV_GARDIEN + ' : un gardien pour ta ferme ! Newton le chat ou Masdog le chien (HDV, onglet Construire).', 'or'); if (!combat && !modaleOuverte) ouvrirChoixGardien(); }
  rendreHaut();
}

