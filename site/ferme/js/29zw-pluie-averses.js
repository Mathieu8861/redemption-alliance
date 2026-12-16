'use strict';
/* ===================== LA PLUIE DES JOUEURS (palier 11) =====================
   29/11/2026, Mathieu, sur la page des nouveautes du palier 11 : « 1+2 ouais ». Jusque-la, la pluie (14j-pluie.js) n'existait que dans son mode test et sur les
   essais de la 101 ; le Lotus des marais (30 % plus vite sous la pluie) n'en aurait jamais profite. Les regles retenues :
     1. il pleut pendant toutes les vagues 101 a 110, et c'est la maree haute (plus sombre, l'eau sur toute l'herbe libre) sur leurs combats « maree montante » ;
     2. 3 ou 4 averses par jour sur la ferme, de 20 a 30 min, des le niveau 100 et la sortie du palier 11 (p11Ouvert : tout de suite dans le mode test).
        Les heures sont tirees de la date francaise : les memes pour tous les joueurs, sans rien demander au serveur.
   Rien ne change dans le jeu : la pluie reste une ambiance (rien ne ralentit ni ne blesse) ; elle arrose les cultures (14j) et fait pousser le Lotus plus vite,
   meme pendant une absence (la part de l'absence passee sous une averse). Le mode test peut toujours la forcer ou la couper (ETAT_TEST.pluie, 27b-arene-dev.js). */
const AVERSES = { parJour: [3, 4], duree: [20, 30], niveau: 100 };
const PLUIE_POUSSE = { part: 0 }; /* la part de l'intervalle passee sous la pluie, lue par pousseNuit (14i-nuit.js) */
const aversesOuvertes = () => { try { return p11Ouvert() && !!S_ && niveau(S_.xp) >= AVERSES.niveau && !(MODE_TEST && ETAT_TEST.pluie === 'non'); } catch (e) { return false; } };
/* les averses d'un jour (n : le numero du jour, heure francaise) : [debut, fin] en millisecondes depuis minuit ; une par tranche du jour, a un moment tire au sort */
const AVERSES_J = new Map();
function aversesDuJour(n) {
  if (AVERSES_J.has(n)) return AVERSES_J.get(n);
  let s = (Math.imul(n, 2654435761) ^ 0x5bd1e995) >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const k = r() < 0.5 ? AVERSES.parJour[0] : AVERSES.parJour[1], tranche = JOURNEE_MS / k, L = [];
  for (let i = 0; i < k; i++) { const d = (AVERSES.duree[0] + r() * (AVERSES.duree[1] - AVERSES.duree[0])) * 60000, debut = Math.round(i * tranche + r() * (tranche - d)); L.push([debut, Math.round(debut + d)]); }
  if (AVERSES_J.size > 6) AVERSES_J.clear(); AVERSES_J.set(n, L); return L;
}
/* t : l'heure vraie ; la fin de l'averse en cours (heure vraie), 0 s'il ne pleut pas */
function averseA(t) {
  const L = t + decalageParis(t), n = Math.floor(L / JOURNEE_MS), r = L - n * JOURNEE_MS, a = aversesDuJour(n).find(([d, f]) => r >= d && r < f);
  return a ? t + (a[1] - r) : 0;
}
/* la prochaine averse apres t : [debut, fin] en heure vraie */
function prochaineAverse(t) {
  const L = t + decalageParis(t), n = Math.floor(L / JOURNEE_MS), r = L - n * JOURNEE_MS;
  for (let j = 0; j < 3; j++) { const a = aversesDuJour(n + j).find(([d]) => d + j * JOURNEE_MS > r); if (a) return [t + a[0] + j * JOURNEE_MS - r, t + a[1] + j * JOURNEE_MS - r]; }
  return null;
}
/* la part de [a, b] (heure vraie) passee sous une averse */
function partAverses(a, b) {
  if (!(b > a)) return 0; const dec = decalageParis(a), LA = a + dec, LB = b + dec; let tot = 0;
  for (let n = Math.floor(LA / JOURNEE_MS); n <= Math.floor(LB / JOURNEE_MS); n++) aversesDuJour(n).forEach(([d, f]) => { tot += Math.max(0, Math.min(LB, n * JOURNEE_MS + f) - Math.max(LA, n * JOURNEE_MS + d)); });
  return Math.min(1, tot / (b - a));
}
const heureLisible = (t) => { const r = heureLocale(t), h = Math.floor(r / HEURE_MS), m = Math.floor((r % HEURE_MS) / 60000); return h + ' h ' + String(m).padStart(2, '0'); };
/* pour le mode test : ou en sont les averses */
function texteAverses() {
  try { const t = heureVraie(), fin = averseA(t), p = prochaineAverse(t);
    const s = fin ? 'Averse en cours jusqu\'à ' + heureLisible(fin) + '.' : p ? 'Prochaine averse : ' + heureLisible(p[0]) + ', pendant ' + Math.round((p[1] - p[0]) / 60000) + ' min.' : '';
    return s + (S_ && niveau(S_.xp) < AVERSES.niveau ? ' (Pas pour ce perso : niveau 100 requis.)' : ''); } catch (e) { return ''; }
}
/* les vagues de la saison des pluies (101 a 110), y compris leurs 5 combats et les essais de la 101 */
/* il pleut sur la ferme, la, maintenant (une averse) : la pluie de la ferme tombe avec sa foudre, c'est « l'orage » du joueur */
const pluieSurLaFerme = () => { try { return aversesOuvertes() && !!averseA(heureVraie()); } catch (e) { return false; } };
const enVaguePluies = () => typeof combat !== 'undefined' && !!combat && !combat.fin && (!!combat.essai101 || (combat.genre === 'vague' && combat.n > 10 * VAGUES_PALIER)); /* (a partir du palier 11, sans fin : les paliers suivants aussi, 29/11/2026) */
function pluieNaturelle() {
  /* (01/12/2026, « Vague sèche aussi », Mathieu, apres « la vague doit avoir le meme environnement que celui de ta ferme de base ») : plus de meteo tiree au
     sort ni de pluie d'office sur les vagues 101 a 110. Une vague a le temps de la ferme, en direct : sous une averse, l'orage (la nuit, la petite pluie) ;
     ferme au sec, vague seche. Seuls les combats « maree montante » gardent leur maree : c'est le combat lui-meme, pas la meteo. Avant la 101, memes regles,
     mais les eclairs tombent a cote (foudreEnCombat de 14j-pluie.js ne frappe un monstre qu'a partir de la 101) */
  const enCombat = typeof combat !== 'undefined' && !!combat && !combat.fin;
  if (enVaguePluies()) { const cm = typeof combatCMde === 'function' ? combatCMde(combat) : null; if (cm && cm.id === 'maree') return 'maree'; return meteoVague(); }
  if (!pluieSurLaFerme()) return null;
  if (enCombat && combat.genre === 'vague' && !combat.arene) return nuitSurLaFerme() ? 'petite' : 'orage';
  return 'pluie';
}
/* la pousse : la part de pluie de chaque passage du temps (avancer, 06-temps.js) ; au retour d'une absence sous une averse, les cultures sont arrosees */
{ const avancerPluie = avancer; avancer = function (maintenant, enDirect) {
    let absence = false;
    try { const dt = borne(maintenant - S_.vu, 0, 10 * 3600e3), b = maintenant - avanceJeu(), a = b - dt, direct = !!enDirect || (typeof combat !== 'undefined' && !!combat && !combat.fin); /* (enDirect faux hors combat : le rattrapage d'une absence, fermeSansToi de 30-boucle.js, pas a pas) */
      let part = aversesOuvertes() ? partAverses(a, b) : 0; if (typeof partMeteoForcee === 'function') { part = Math.max(part, partMeteoForcee(a, b, 'pluie')) * (1 - partMeteoForcee(a, b, 'soleil')); } if (direct && pluieVoulue()) part = 1; /* (les ballons de la tour meteo, 29zzzd-tour-meteo.js, 16/12/2026) */
      PLUIE_POUSSE.part = part; absence = !direct && part > 0; } catch (e) { PLUIE_POUSSE.part = 0; }
    const r = avancerPluie.apply(this, arguments);
    if (absence) { try { let n = 0; S_.cases.forEach((p) => { if (p.type === 'champ' && p.c && !p.arrose) { p.arrose = true; n++; try { rendreCase(p.id); } catch (e) { /* (la ferme n'est pas encore dessinee) */ } } });
        if (n) AVERSES_J.arroseAbsence = n; } catch (e) { /* rien */ } }
    return r; }; }
/* le debut d'une averse, sur la ferme : un mot au joueur (une fois par averse) */
const AVERSE_J = { on: false, t: 0, dit: 0 };
{ const majPluieAverse = majPluie; majPluie = function (dt) { const r = majPluieAverse.apply(this, arguments);
    try { if ((AVERSE_J.t -= dt) <= 0) { AVERSE_J.t = 1;
        const t = heureVraie(), fin = aversesOuvertes() ? averseA(t) : 0;
        if (fin && !AVERSE_J.on && AVERSE_J.dit !== fin && lieu === 'ferme' && !enAccueil && !(MODE_TEST && ETAT_TEST.pluie) && !(typeof meteoForcee === 'function' && meteoForcee() === 'soleil')) { AVERSE_J.dit = fin;
          const min = Math.max(1, Math.round((fin - t) / 60000)), lotus = S_.cases.some((p) => p.type === 'champ' && p.c && PAR_ID[p.c] && PAR_ID[p.c].pluie);
          toast('Une averse tombe sur la ferme (encore ' + min + ' min) : elle arrose tes cultures' + (lotus ? ' et ton Lotus pousse 30 % plus vite' : '') + '.', 'or');
          if (typeof PLUIE_ARROSE !== 'undefined') PLUIE_ARROSE.vu = true; }
        else if (AVERSES_J.arroseAbsence && lieu === 'ferme' && !enAccueil) { toast('Il a plu pendant ton absence : tes cultures sont arrosées.', 'or'); AVERSES_J.arroseAbsence = 0; }
        AVERSE_J.on = !!fin; } } catch (e) { /* rien */ }
    return r; }; }

/* ===================== LA METEO DES VAGUES =====================
   29/11/2026, Mathieu (par la session Equilibrage) : « il faudrait que lorsque l'on lance une vague la meteo soit aleatoire, c'est tire au hasard (a partir du
   palier 11). Il peut y avoir soleil et pluie, juste pluie, orage, et apres la nuit + pluie aussi mais petite pluie la nuit, car nuit + orage complique mdr ».
   A chaque combat d'une vague a partir de la 101 (et la serie d'essais 101.x), un temps tire au sort, une chance sur trois chacun : 'soleil' (une pluie fine sous
   le soleil, voile clair), 'pluie' (la pluie de toujours), 'orage' (plus de gouttes, ciel plus sombre, et la foudre en combat, 14j-pluie.js : un monstre touche
   devient foudroye, foudroyer de la session Equilibrage). La nuit (le cycle de 18 h a 7 h, ou une nuit forcee), une chance sur deux de 'petite' (une petite pluie), sinon 'sec' (pas de pluie), jamais d'orage. Les combats
   de la maree gardent la maree. Le mode test peut forcer chaque temps (Combat, La pluie). */
const METEO = { combat: null, temps: null, deLaFerme: false, dit: false, textesFerme: { orage: 'L’orage de ta ferme gronde aussi sur la vague : la foudre peut frapper un monstre et le rendre bien plus fort, mais aussi plus riche.', petite: 'La pluie de ta ferme continue sur la vague, en petite pluie de nuit.' }, textes: { soleil: 'Soleil et pluie sur la vague.', pluie: 'Il pleut sur la vague.', orage: 'Orage sur la vague : la foudre peut frapper un monstre et le rendre bien plus fort, mais aussi plus riche.', petite: 'Une petite pluie de nuit sur la vague.', sec: 'Nuit sèche sur la vague : pas une goutte.' } };
const nuitSurLaFerme = () => Math.max(typeof NUIT_J !== 'undefined' && NUIT_J ? NUIT_J.k || 0 : 0, (typeof NUIT_F !== 'undefined' && NUIT_F && NUIT_F.actif) || (typeof NUIT !== 'undefined' && NUIT && NUIT.actif) ? 1 : 0) > 0.5;
const meteoOuverte = () => (typeof MODE_TEST !== 'undefined' && !!MODE_TEST) || (typeof SORTIE_P11 !== 'undefined' && !!SORTIE_P11); /* (version dev : le mode test, puis tout le monde avec la sortie du palier 11 ; d'ici la, la serie d'essais 101.x garde sa pluie) */
/* (01/12/2026, Mathieu : « la j'ai l'orage sur ma ferme, mais quand je lance une vague 102 ou autre ca passe en pluie legere sans foudre ; quand on lance une vague,
   la vague doit avoir le meme environnement que celui de ta ferme de base », puis « Vague sèche aussi ») : le tirage au sort du 29/11 (soleil et pluie, pluie, orage)
   est parti. Le temps d'une vague est celui de la ferme, relu a chaque image : sous une averse, l'orage (la pluie et la foudre, qui en combat peut frapper un
   monstre) ; la nuit, la petite pluie (jamais d'orage la nuit, 29/11) ; ferme au sec, 'sec'. Une averse qui commence ou finit pendant le combat arrive ou s'en va
   sur la vague aussi. Le mode test peut toujours forcer chaque temps (Combat, La pluie). METEO.deLaFerme : le temps du combat est celui de la ferme. */
const tirerMeteo = () => { METEO.deLaFerme = pluieSurLaFerme(); return METEO.deLaFerme ? (nuitSurLaFerme() ? 'petite' : 'orage') : 'sec'; };
/* le temps du combat en cours est-il celui de la ferme (une vague sous une averse) ? Pas quand le mode test force un temps */
const meteoDeLaFerme = () => { try { if (typeof MODE_TEST !== 'undefined' && MODE_TEST && ETAT_TEST.pluie) return false; if (typeof combat === 'undefined' || !combat || combat.fin) return false;
    return enVaguePluies() ? METEO.combat === combat && !!METEO.deLaFerme && pluieVoulue() !== 'maree' : pluieSurLaFerme(); } catch (e) { return false; } };
function meteoVague() {
  if (typeof combat === 'undefined' || !combat || combat.fin) return null;
  if (METEO.combat !== combat) { METEO.combat = combat; METEO.dit = false; }
  const t = METEO.temps = tirerMeteo();
  if (t !== 'sec' && !METEO.dit) { METEO.dit = true; try { toast(METEO.textesFerme[t] || METEO.textes[t], t === 'orage' ? 'or' : ''); } catch (e) { /* rien */ } } /* (un mot par combat, quand l'orage est la) */
  return t === 'sec' ? null : t;
}
