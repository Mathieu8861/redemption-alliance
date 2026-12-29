'use strict';
function lancer(etat) {
  if (ILE_FOND.attend && !ILE_FOND.ok) { attendreIle(() => lancer(etat)); return; } /* (l'ile se charge encore derriere l'accueil : l'ecran de chargement, puis la partie) */
  lancer.t = performance.now(); pDown = null;
  S_ = etat; rendreArmeEssai(true); rendreTenueEssai(true); completerTerrains(); arbresSurCases(); sauver(); /* (une arme a l'essai de l'Arene dev, page fermee en plein combat : rendue) */
  document.getElementById('accueil').hidden = true; document.getElementById('hud').classList.remove('cache');
  enAccueil = false; angleCam = angleSauve(); angleVise = null; placerCamera(); /* (l'angle choisi la derniere fois, 29/10/2026) */
  resynchroniserIle(); construireBatiments(); construireArbres(); appliquerEnclos(); appliquerVoliere(); rendreBouftous(); majFeux(true);
  if (paysanMesh) { const c = paysanMesh.userData.cellule, q = c ? posCase(c) : { x: cx(4), y: 0, z: cz(3) }; scene.remove(paysanMesh); paysanMesh = paysan(q.x, q.y, q.z, S_.perso.classe); paysanMesh.userData.cellule = c; }
  if (S_.equip && (S_.equip.coiffe || S_.equip.cape || S_.equip.arme)) rafraichirTenue(); /* (les modeles des pieces portees arrivent apres) */
  toast('Bienvenue ' + S_.perso.nom + ' ! Pépito t\'attend à la ferme.', 'or');
  if (S_.migreIleRonde && !S_.migreIleRonde.vu) { const m = S_.migreIleRonde; m.vu = 1; sauver(); /* (une seule fois, apres la conversion d'une ancienne ferme) */
    setTimeout(() => toast('Ta ferme a déménagé sur l\'île ronde ! Le départ fait maintenant 92 cases' + (m.terrains ? ', et tes ' + m.terrains + ' terrain' + (m.terrains > 1 ? 's sont devenus les ' + m.terrains + ' premiers' : ' est devenu le premier') + ' terrain' + (m.terrains > 1 ? 's' : '') + ' de l\'île, plus grand' + (m.terrains > 1 ? 's' : '') : '') + (m.replaces ? '. Ce qui était posé dessus a été replacé sur ta ferme' : '') + '. Les suivants se débloquent avec ton niveau, en faisant le tour de l\'île.', 'or'), 3500); }
  if (tutoCoupe()) { if (!S_.tuto) S_.tuto = 'coupe'; if (S_.objCache === undefined) S_.objCache = true; } /* (et les objectifs du debut masques, sauf si on les a rouverts dans les Options) */ /* (le tuto coupe dans les Options : une nouvelle partie demarre sans lui, 06/11/2026) */
  cmdJeuDefaut(); /* (un nouveau perso joue au clavier, 24c-manette.js, 07/12/2026) */
  const tutoAuto = !S_.tuto && niveau(S_.xp) < 5; /* un debutant qui ne l'a jamais vu (ou pas fini) */
  rendreHaut(); rendreObjectif(); setTimeout(placerPanneaux, 50); if (!tutoAuto) setTimeout(astuceClics, 4000); setTimeout(nuageEnvoyer, 1500);
  if (tutoAuto) setTimeout(() => demarrerTuto(S_.tutoEtape || 0), 700); else { if (absence) setTimeout(montrerAbsence, 400); setTimeout(cadeauDuJour, absence ? 2500 : 600); setTimeout(() => { try { annoncerArene30(); } catch (e) { /* rien */ } }, absence ? 6000 : 4000); /* (l'Arene des le niveau 30, 02/12/2026) */ }
}
/* LA FIN DU CHARGEMENT (15/11/2026, « il y a un petit freeze quand le chargement finit, l'arriere-plan derriere la selection des persos freeze une demi-seconde »,
   Mathieu ; mesure : environ 1 s saccadee, des images de 130 a 350 ms, la fin de demarrer puis le dessin des 3 portraits des parties) : l'ecran de chargement reste
   devant tant que les portraits ne sont pas dessines et que la scene ne tourne pas de facon fluide (4 images de suite sous 70 ms), puis s'efface en fondu ;
   6 s au plus, et tout de suite si une partie est lancee (enAccueil) */
async function finirChargement() {
  const ch = document.getElementById('chargement'), tx = document.getElementById('chargement-texte'), pct = document.getElementById('chargement-pct');
  if (tx) tx.textContent = 'On prépare tes héros...'; if (pct) pct.textContent = '100 %';
  const t0 = performance.now(), assez = () => !enAccueil || performance.now() - t0 > 6000, image = () => new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 120); });
  let prets = false; Promise.allSettled(PORTRAITS_ACCUEIL).then(() => { prets = true; });
  while (!prets && !assez()) await image();
  let calme = 0, t = performance.now(); while (calme < 4 && !assez()) { await image(); const n = performance.now(); calme = n - t < 70 ? calme + 1 : 0; t = n; }
  ch.classList.add('fini'); setTimeout(() => { ch.hidden = true; }, 700);
}
/* LE LANCEUR D'ABORD, L'ILE DERRIERE (04/12/2026, « c'est normal qu'on ait un chargement en amont ? celui qu'on est cense avoir quand on clique sur Jouer »,
   Mathieu) : avec l'accueil facon lanceur (05b-lanceur.js), l'ecran de chargement ne dure plus que le temps de reconnaitre le compte. L'accueil s'ouvre aussitot,
   sur une image de l'ile (#ln-fond), et l'ile se charge derriere (ILE_FOND) : quand elle est prete, elle apparait en fondu sous l'accueil et les portraits des
   parties sont dessines. « Jouer » avant la fin rouvre l'ecran de chargement la ou il en est, et la partie se lance des que l'ile est prete (lancer, attendreIle).
   Sans le lanceur, le demarrage d'avant, inchange : tout se charge, puis l'accueil. */
/* AU TELEPHONE ET SUR TABLETTE, L'ILE ATTEND « JOUER » (28/12/2026, « sur telephone le launcher il galere de malade, ca lag, les persos chargent pas », Mathieu, sur son iPhone) : mesure
   au processeur d'un telephone, l'accueil gelait par morceaux de 1 a 5 s pendant tout le chargement de l'ile, puis tombait a 2 a 4 images par seconde, l'ile entiere etant redessinee sous
   l'accueil. Maintenant : l'image de l'ile reste sous l'accueil, rien n'est construit ni dessine en 3D avant « Jouer » (la batterie et la memoire aussi) ; en attendant, les fichiers
   de l'ile, releves a la visite precedente, sont seulement telecharges, sans etre ouverts : « Jouer » les trouve dans le cache. ?ilefond=1 : comme avant */
const CLE_FICHIERS_ILE = 'ferme-fichiers-ile';
const ILE_FOND = { attend: false, partir: null, pret: null, resoudre: null, p: null, charge: false, ok: false, suite: null, erreur: false };
async function chargerIle(nuageP) {
  try { await chargerModeles(); } catch (err) { document.getElementById('chargement-texte').textContent = 'Le chargement de l’île a échoué, recharge la page.'; window.__erreur = String(err); ILE_FOND.erreur = true; throw err; }
  if (nuageP) { const n = await nuageP; if (n) choisirVersion(n); } /* le compte et sa ferme en ligne, si elle est plus recente */
}
function construireIle() {
  appliquerGraphismes(); /* les reglages graphiques du joueur, ou le niveau trouve par « Auto » a une visite precedente (08-scene.js) */
  if (typeof lampesTot === 'function') lampesTot(); /* (il fait nuit : les lampes de la ferme avant la premiere image, 14k-lumieres.js, 27/12/2026) */
  arbresSurCases(); construireStatique(); poserMontgolfiere(); /* la montgolfiere du Casino, au bord de la ferme */
  S_.cases.forEach((p) => construireCase(p));
  bullesFixes();
  /* la pause : plus de rattrapage du temps passe dehors, la ferme reprend ou elle en etait (voir reprendreTemps) */
  rendreHaut(); rendreGrange(); rendreBouftous(); rendreSauvage(); rendreCasesBulles();
  $('commis').innerHTML = '<b>Pépito :</b> « ' + PEPITO[0] + ' »';
  setInterval(tick, 500);
  addEventListener('resize', () => { cadrer(); placerBulles(); placerPanneaux(); });
  cadrer(); rendu.shadowMap.needsUpdate = true; rendu.render(scene, camera); placerBulles();
  placerCamera();
}
function attendreIle(suite) { /* « Jouer » avant que l'ile soit prete : l'ecran de chargement revient, et la partie part des qu'elle l'est (la derniere demande compte) */
  const ch = document.getElementById('chargement'); ILE_FOND.suite = suite; ch.hidden = false; ch.classList.remove('fini'); /* (le texte et le pourcentage sont ceux du chargement en cours, ou son erreur) */
  if (ILE_FOND.partir) requestAnimationFrame(() => setTimeout(ILE_FOND.partir, 0)); /* (telephone : c'est « Jouer » qui lance le chargement, une fois l'ecran de chargement affiche) */
}
function imagesAccueil(max) { /* les images de l'accueil (balises et fonds), max millisecondes au plus */
  if (!max) return Promise.resolve(); const U = new Set(), A = document.getElementById('accueil'), f = document.getElementById('ln-fond');
  if (A) A.querySelectorAll('img').forEach((i) => { if (i.src) U.add(i.src); });
  [A, f].concat(A ? [...A.querySelectorAll('*')] : []).forEach((e) => { if (!e) return; const b = getComputedStyle(e).backgroundImage || ''; for (const m of b.matchAll(/url\("?(.*?)"?\)/g)) U.add(m[1]); });
  const une = (u) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = u; });
  return Promise.race([new Promise((r) => setTimeout(r, max)), Promise.all([...U].map(une))]);
}
function releverFichiersIle() { try { const L = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin) && /\/assets\/modeles\/.*\.glb/.test(u)).map((u) => u.slice(location.origin.length)); localStorage.setItem(CLE_FICHIERS_ILE, JSON.stringify({ v: VERSION_MODELES, L: [...new Set(L)].slice(0, 90) })); } catch (e) { /* rien */ } }
async function telechargerFichiersIle() { /* deux fichiers a la fois, sans rien garder en memoire ; s'arrete a « Jouer » */
  let L = []; try { const d = JSON.parse(localStorage.getItem(CLE_FICHIERS_ILE) || 'null'); if (d && d.v === VERSION_MODELES) L = d.L; } catch (e) { return; }
  const c = navigator.connection; if (!L.length || (c && c.saveData)) return;
  const suite = async () => { while (L.length && !ILE_FOND.p) { try { const r = await fetch(L.shift(), { priority: 'low' }); if (r.body && r.body.getReader) { const b = r.body.getReader(); while (!(await b.read()).done); } else await r.arrayBuffer(); } catch (e) { return; } } }; suite(); suite();
}
function cacherChargement() { const ch = document.getElementById('chargement'); ch.classList.add('fini'); setTimeout(() => { if (ch.classList.contains('fini')) ch.hidden = true; }, 700); }
async function demarrer() {
  { const a = document.getElementById('chargement-astuce'); if (a && typeof CONSEILS_LA !== 'undefined' && CONSEILS_LA) window.poserConseil(a); else if (a) a.textContent = 'Pépito : « ' + hasard(PEPITO) + ' »'; } /* (sur le compte de Mathieu : de vrais conseils, 29zzzzzx-conseils.js) */
  S_ = charger() || etatInitial(); completerTerrains(); const nuageP = identifier();
  if (LANCEUR) {
    ILE_FOND.attend = true; ILE_FOND.pret = new Promise((r) => { ILE_FOND.resoudre = r; }); document.body.insertAdjacentHTML('afterbegin', '<div id="ln-fond" aria-hidden="true"></div>'); document.body.classList.add('ile-attente'); /* (l'image de l'ile, sous l'accueil, en attendant la vraie) */
    /* (« le launcher a-t-il vraiment besoin d'un chargement ? », Mathieu : non. Il s'ouvre tout de suite, barre, video, nouveautes et semaine ; seul le panneau
       attend le compte, une fraction de seconde, car c'est lui qui dit quoi montrer : la connexion ou les parties. L'ecran de chargement ne reste que si une
       partie choisie juste avant le rechargement repart aussitot) */
    let repart = false; try { repart = sessionStorage.getItem('ferme-lancer') === '1'; } catch (err) { /* rien */ }
    if (!repart) { document.getElementById('accueil-carte').innerHTML = '<div class="ln-attente"><span></span><span></span><span></span></div>'; lanceurHabiller(); cacherChargement(); }
    const compte = (async () => { const n = await nuageP; if (n) choisirVersion(n); })(); /* (la ferme du compte, si elle est plus recente : avant de construire l'ile) */
    const chargerDerriere = () => (ILE_FOND.p = ILE_FOND.p || (async () => {
      await chargerIle(null); ILE_FOND.charge = true; { const tx = document.getElementById('chargement-texte'); if (tx) tx.textContent = 'On prépare ta ferme...'; }
      await new Promise((r) => setTimeout(r, 30)); /* (une image de l'accueil passe entre le chargement et la construction) */
      construireIle(); ILE_FOND.ok = true; ILE_FOND.resoudre(); window.__pret = true; requestAnimationFrame(boucle); setTimeout(prechargerIcones, 4000); setTimeout(releverFichiersIle, 25000);
      requestAnimationFrame(() => requestAnimationFrame(() => { document.body.classList.remove('ile-attente'); setTimeout(() => { const f = document.getElementById('ln-fond'); if (f) f.remove(); }, 1500); })); /* (l'ile apparait en fondu sous l'accueil) */
      const suite = ILE_FOND.suite; ILE_FOND.suite = null; if (suite) { suite(); requestAnimationFrame(() => requestAnimationFrame(cacherChargement)); }
    })());
    if (ILE_TARD) ILE_FOND.partir = () => { GLB_ATTENTE.ouvrir(); return chargerDerriere().catch(() => { /* (le message est sur l'ecran de chargement) */ }); };
    await compte; ouvrirAccueil(); if (repart && !ILE_FOND.suite) cacherChargement(); /* (la partie est deja partie, ou il n'y en avait pas : l'ecran s'en va ; sinon il attend l'ile) */
    if (ILE_TARD) { await imagesAccueil(2500); if (!ILE_FOND.p) setTimeout(telechargerFichiersIle, 1500); return; }
    await imagesAccueil(ILE_FOND.suite ? 0 : 2500); /* (les images de l'accueil d'abord, 2,5 s au plus : l'ile prendrait tout le debit, et l'accueil resterait vide sur une connexion lente) */
    chargerDerriere();
    ILE_FOND.p.catch(() => { /* (le message est sur l'ecran de chargement, qui revient a « Jouer ») */ });
    return;
  }
  await chargerIle(nuageP);
  construireIle();
  ouvrirAccueil();
  window.__pret = true; requestAnimationFrame(boucle); finirChargement(); setTimeout(prechargerIcones, 4000); /* (les icones de la grange, en fond, 07/11/2026) */
}
window.addEventListener('error', (e) => { window.__erreur = e.message; });

$('b-pause').addEventListener('click', (e) => { e.stopPropagation(); mettrePause(true); });
$('b-reprendre').addEventListener('click', (e) => { e.stopPropagation(); mettrePause(false); });
$('b-simu').addEventListener('click', (e) => { e.stopPropagation(); accepterSimu(); });
/* LE CLAVIER (un seul ecouteur depuis la refonte du 16/10/2026) : Echap annule une visee ; 1 a 4 lancent le sort, l'ulti et les sorts legendaires
   pendant un combat (touches du haut du clavier ou pave numerique, AZERTY comme QWERTY) ; P met en pause et reprend, Echap reprend aussi.
   Rien quand on ecrit dans un champ (sauf Echap sur une visee), et pendant une lecon de Pepito, c'est elle qui tient la pause. */
const TOUCHES_SORT = { Digit1: () => lancerSort(), Numpad1: () => lancerSort(), Digit2: () => lancerUlti(), Numpad2: () => lancerUlti(),
  Digit3: () => legTouche(3), Numpad3: () => legTouche(3), Digit4: () => legTouche(4), Numpad4: () => legTouche(4) };
addEventListener('keyup', (e) => { if (e.code === 'Space' && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) e.preventDefault(); }); /* (un bouton qui a le focus ne se reclique pas a la barre espace) */
function toucheBas(e) { /* (une touche du clavier, ou un bouton de souris lie a une action : 24e-touches.js, 02/12/2026) */
  if (e.key === 'Escape' && visee) annulerVisee();
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === 'Escape' && !visee && !enPause && modaleOuverte && !lecon.ouverte && !$('modale').dataset.aLire) { fermerModale(); return; } /* (Echap ferme la fenetre ouverte, comme un clic a cote, 07/11/2026) */
  const sort = typeof actionTouche === 'function' ? actionTouche(e.code) : TOUCHES_SORT[e.code]; if (sort && combat && !combat.fin && !enPause && !e.repeat) { e.preventDefault(); sort(); } /* (les touches reglees dans Options > Commandes, 24c-manette.js) */
  if (lecon.ouverte) return;
  if (tchEst('pause', e.code) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.code === 'Space') e.preventDefault(); mettrePause(!enPause); } else if (e.key === 'Escape' && enPause) mettrePause(false); /* (la barre espace met en pause aussi, combats compris, 20/11/2026, « mettre un raccourci sur la barre espace », Mathieu ; la peche garde la sienne, 14h-peche.js) */
  /* tourner la camera (29/10/2026) : A et E sur un clavier azerty (Q et E en qwerty : la meme place), R pour revenir a la vue de depart */
  /* (02/12/2026, le jeu au clavier, 24d-clavier.js : une touche qui sert a marcher ou a un sort ne bouge plus la camera ; les fleches et C la bougent alors) */
  /* (02/12/2026 : toutes ces touches se reglent dans Options > Commandes, 24e-touches.js ; une fleche ne bouge pas la camera quand une fenetre est ouverte) */
  const fleche = /^Arrow/.test(e.code), cam = (a) => tchEst(a, e.code) && !(fleche && modaleOuverte), monte = cam('camH'), descend = cam('camB');
  if (!enAccueil && !e.ctrlKey && !e.metaKey && !e.altKey && (monte || descend)) { if (e.code.startsWith('Arrow')) e.preventDefault(); const b = elevVise != null ? elevVise : elevCam; inclinerCameraVers(Math.min(ELEV_MAX, Math.max(ELEV_MIN, b + (monte ? 0.16 : -0.16)))); } /* (Z et S en azerty, W et S en qwerty : la camera monte, ou descend ; maintenus, elle continue, 09/11/2026) */
  if (!enAccueil && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { const base = angleVise != null ? angleVise : angleCam;
    if (cam('camG')) tournerCameraVers(base - Math.PI / 2); else if (cam('camD')) tournerCameraVers(base + Math.PI / 2); else if (cam('camR')) { tournerCameraVers(ANGLE_DEPART + Math.round((angleCam - ANGLE_DEPART) / (2 * Math.PI)) * 2 * Math.PI); inclinerCameraVers(ELEV_DEPART); } }
}
addEventListener('keydown', toucheBas);
demarrer();
