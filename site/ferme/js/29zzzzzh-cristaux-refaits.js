'use strict';
/* LES CRISTAUX SUR LES SORTS LEGENDAIRES REFAITS EN DECEMBRE (27/12/2026, trouve en refaisant la fiche d'une piece : la fiche annoncait un effet, le sort n'en avait aucun).
   Mesure au banc (plans-cristaux-sorts.js, 10 barres, donc le double attendu) : la Hache boomerang, la Fleche fendoir, la Volee empoisonnee, la Contagion, le Bourbier,
   les sorts du Roublard, ceux de l'Osamodas... ne montaient pas. La cause : leur enveloppe d'executerLeg rend la main sans appeler celles d'avant, donc ni les cristaux
   (29zn-cristaux-barres.js) ni la source des degats (23-fin-combat.js) n'etaient poses, et leurs coups tombaient dans « Autres » au bilan.
   Ici, tout dehors, une derniere enveloppe pose les deux pour TOUS les sorts legendaires. Un nouveau sort refait est donc couvert sans rien faire : garder ce fichier apres eux.
   Pour tous les joueurs (c'est un defaut du jeu en ligne, pas une nouveaute). */
Object.assign(INVOC_LEG, { chafer: { osa: 'Rappel' }, bworker: { osa: 'Bwork de garde' }, dcochon: { osa: 'Porcelets de boue' } }); /* (leurs coups ont leur propre source) */
{ const DEDANS_ROUB = new Set(['royal', 'craq', 'croc', 'wa', 'corail', 'chene', 'ancestral']); /* (LEG_ROUB_FX, 29zzv-roublard.js) */
  const exCx2 = executerLeg; executerLeg = function (emp) { let S = null, m = 1;
    try { const cle = legDe(emp); S = cle && sortLeg(cle); if (S) { const nom = 'Sort légendaire : ' + S.nom, cl = classeDe(), I = INVOC_LEG[cle], inv = I && (I[cl] || I.tous); m = multEffetsEmp(emp); MULT_SRC[nom] = m; if (inv) MULT_SRC[inv] = m;
      MULT_DEDANS[nom] = cl === 'roub' && DEDANS_ROUB.has(cle); } } catch (e) { S = null; } /* (les sorts du Roublard comptent deja mxc() dans leurs degats : pas deux fois) */
    if (!S) return exCx2.apply(this, arguments);
    const p = MX_EN_COURS.v; MX_EN_COURS.v = m > 1 ? m : 0; try { return window.avecSourceDeg('Sort légendaire : ' + S.nom, exCx2).apply(this, arguments); } finally { MX_EN_COURS.v = p; } }; }

/* LA FICHE : ce qui monte avec les barres, pour les sorts refaits, lu dans leurs reglages (la table EFFETS_LEG avait garde les anciens sorts).
   (hors : le texte du sort n'en parle pas, la fiche le montre quand meme) */
{ const hors = (e) => Object.assign(e, { hors: true }), pc = (nom, v, s) => cxE(nom, v, ' %', s || ''), recus = () => [pc('Dégâts reçus', -10), pc('Coups renvoyés', 10)], rage = () => pc('Rage : attaques plus rapides', 30, '+'), laine = () => pc('Laine des Bouftous', 25, '+');
  const poison = () => [cxE('Poison', 3, ' % des PV par seconde'), cxE('Poison, au moins', 200, ' par seconde'), cxE('Poison, au plus', 550, ' par seconde')], tourelle = () => [cxE('Dégâts par cawotte', Math.round((typeof tourelleNeuveIci === 'function' && tourelleNeuveIci() ? TOURELLE_DOC.partNeuve : TOURELLE_DOC.part) * 100), ' % de tes dégâts'), cxSec('Durée de la tourelle', TOURELLE_DOC.duree), pc('Tes invocations', Math.round(TOURELLE_DOC.invoc * 100), '+')];
  const si = (f, L) => (typeof f === 'function' && f() ? L() : null), REFAITS = {
    iop: { chafer: () => si(resuIopIci, () => [pc('Vie rendue', Math.round(RESU_IOP.vie * 100)), ...recus()]), bworker: () => si(hacheBoomIci, () => [cxDg(HACHE_BOOM.aller, 'Dégâts, à l\'aller'), cxDg(HACHE_BOOM.retour, 'Dégâts, au retour'), rage()]), wa: () => (typeof cc2Actif === 'function' && cc2Actif() ? [cxSec('Durée', CAWOTTE_SOIN_IOP.duree)] : null),
      koulosse: () => si(contagionIci, () => [cxDg(CONTAGION.mult), ...poison(), cxSec('Durée du poison', CONTAGION.duree)]), dcochon: () => si(bourbierIci, () => [cxDg(BOURBIER.mult), cxSec('Collé', BOURBIER.colle)]),
      docteur: () => si(serumIci, () => [cxDg(SERUM_MUTA.eclab, 'Éclaboussure'), pc('Vitesse de frappe', Math.round(SERUM_MUTA.cadence * 100), '+'), pc('Vitesse de course', Math.round(SERUM_MUTA.vitesse * 100), '+')]) },
    cra: { chafer: () => [cxDg(2, 'Dégâts, première case'), cxDg(4, 'Dégâts, dernière case'), ...recus()], bworker: () => si(fendoirIci, () => [cxDg(FENDOIR.mult), cxSec('Ralenti', FENDOIR.lent), rage()]), koulosse: () => si(voleeIci, () => [cxDg(VOLEE_POISON.mult), cxSec('Marque', VOLEE_POISON.marque)]),
      ancestral: () => [cxDg(1), cxE('Dégâts reçus par le maudit', 25, ' %', '+'), cxSec('Malédiction', DUREE_MAUDIT)], docteur: () => si(viseeIci, () => [cxE('Mutagène, par seconde', Math.round(VISEE_MUTA.part * 100), ' % de tes dégâts'), pc('Flèches en plus', Math.round((VISEE_MUTA.cadence - 1) * 100), '+')]) },
    osa: { koulosse: () => si(osaLegIci, () => [cxSec('Durée des crocs', CROCS_VENIN.duree), ...poison(), hors(cxSec('Durée du poison', 4))]), dcochon: () => si(osaLegIci, () => [cxDg(PORCELETS.part, 'Dégâts par porcelet'), cxSec('Ralenti', PORCELETS.lent)]),
      chafer: () => si(rappelOsaIci, () => [hors(pc('Dégâts de la copie', 100)), ...recus()]), bworker: () => si(osaLegIci, () => [cxDg(BWORK_GARDE.part, 'Coups du Bwork'), pc('Vie du Bwork', Math.round(BWORK_GARDE.pv * 100)), cxSec('Durée', BWORK_GARDE.duree), rage()]), croc: () => [cxSec('Durée du Dragonnet', DRAGONNET.duree), hors(pc('Dégâts du Dragonnet', 100))], docteur: tourelle },
    roub: { royal: () => [cxDg(sortLeg('royal').part), laine()], craq: () => [cxDg(sortLeg('craq').part), cxSec('Pétrifié', sortLeg('craq').fige)], croc: () => [cxDg(sortLeg('croc').parSec, 'Flammes, par seconde'), cxDg(0.2, 'Brûlure, par demi-seconde'), cxSec('Brûlure', 2)], wa: () => [cxDg(sortLeg('wa').mult, 'Dégâts par cawotte')],
      corail: () => [cxDg(2), cxSec('Au fond du trou', 2)], chene: () => [cxDg(0.6, 'Dégâts par demi-seconde'), cxSec('Enraciné', 1.5)], ancestral: () => [cxSec('Marque', 4)], docteur: tourelle },
    enu: { docteur: tourelle }, sacri: { docteur: tourelle } };
  const edp = effetsDeLaPiece; effetsDeLaPiece = function (k) { const L = edp.apply(this, arguments), o = obj(k); if (!o || !o.leg) return L; const cl = o.classe || classeDe(); if (o.classe && cl !== classeDe()) return L.filter((e) => e.fixe); /* (l'arme d'une autre classe : son texte suffit) */
    let R = null; try { const f = REFAITS[cl] && REFAITS[cl][o.leg]; R = f ? f() : null; } catch (e) { R = null; } return R ? R.concat(L.filter((e) => e.fixe)) : L; }; }

/* LES LUNETTES DU DOCTEUR : « tes invocations », celles de ta classe (01/01/2027, « pense a bien reecrire les competences des sorts aussi », Mathieu : tout le monde lisait celles de l'Osamodas) */
{ const DE = { osa: '(Bouftou, Dragonnet, Bwork de garde, Craqueboule, Porcelets, Bouture, tourelle)' }, autres = '(la tourelle en est une)'; Object.keys(OBJETS).filter((k) => OBJETS[k].leg === 'docteur').forEach((k) => { const o = OBJETS[k], d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { enumerable: true, configurable: true, get: () => { const t = lire.call(o); return typeof t === 'string' && typeof S_ !== 'undefined' && S_ && S_.perso ? t.replace(/(Et tes invocations )\([^)]*\)/, (x, a) => a + (DE[classeDe()] || autres)) : t; } }); }); }
