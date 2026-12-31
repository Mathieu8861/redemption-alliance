'use strict';
/* ---------- le voyage ---------- */
async function chargerCasino() {
  if (ileCasino) return;
  /* LE NOUVEAU CASINO, le Palais du Chat Dore (07/11/2026) : l'ile (blender/iles.py version 10) et son decor (blender/casino.py --jeu2), charges au premier
     voyage ; les plantes bercees par le vent chacune a son rythme, l'eau, les nappes, les jets, la cascade et les drapeaux animes (js/26b-casino-decor.js) */
  const [cases, decor, drag] = await Promise.all([chargerGlb('assets/modeles/jeu/ile-casino2-cases.glb?v=' + VERSION_MODELES), chargerGlb('assets/modeles/jeu/casino2-jeu.glb?v=' + VERSION_MODELES), chargerGlb('assets/modeles/jeu/dragodindes.glb?v=' + VERSION_MODELES)]);
  versToon(cases, { echelle: 0.012, souple: SOUPLE_ILE, sansContour: SC_CASINO_SOL, douce: true, centre: true });
  const g = new T.Group(); g.position.copy(CASINO); const sol = fusionner(cases.getObjectByName('IleCasinoCases') || cases, {}); sol.traverse((m) => { if (m.isMesh) m.castShadow = false; }); g.add(sol); /* (08/11/2026, « ca full lag » : le sol ne fait pas d'ombre, il est plat ; il la recoit) */
  versToon(decor, { normales: 0.012, souple: SOUPLE_CASINO, sansContour: SC_CASINO }); g.add(decor); g.updateMatrixWorld(true);
  const nomBase = (m) => m.name.replace(/\.?\d+$/, '').replace(/_\d+$/, '');
  fusionner(decor, { garder: (m) => ['eau', 'eau_canal', 'drapeau'].includes(nomBase(m)) }); casinoAnim = casinoVivant(T, decor);
  grilleCasino(); /* (les chemins du perso : la grille se calcule une fois) */
  versToon(drag, { normales: 0.01, sansContour: SC_MONSTRES });
  DRAGOS.forEach((d) => { MODELES['course_' + d.id] = gabarit(drag, d.id, 2.1, 'y'); }); /* (a leur vraie taille, 08/11/2026 : 1,25 avant, « elles sont toutes petites », Mathieu) */
  scene.add(g); ileCasino = g; scene.add(soleil.target);
}
function soleilVers(c) { soleil.position.set(c.x - 16, 28, c.z + 12); soleil.target.position.set(c.x, 0, c.z); soleil.target.updateMatrixWorld(); }
/* L'ILE RONDE est grande (60 cases de large au niveau 200) : la boite des ombres suit ce qu'on regarde, a la taille du zoom, au lieu de couvrir toute l'ile */
function suivreOmbres() {
  const c = suivreOmbres.c || (suivreOmbres.c = new T.Vector3(1e9, 0, 0)), r = Math.round(Math.max(22, Math.max(camera.right, camera.top) * 1.7));
  if (Math.abs(c.x - VISEE.x) + Math.abs(c.z - VISEE.z) < 0.5 && suivreOmbres.r === r) return;
  c.set(VISEE.x, 0, VISEE.z); suivreOmbres.r = r; if (!soleil.target.parent) scene.add(soleil.target); soleilVers(c);
  Object.assign(soleil.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: 140 }); soleil.shadow.camera.updateProjectionMatrix(); rendu.shadowMap.needsUpdate = true;
}
/* LES ILES DE LA MONTGOLFIERE (refonte du 16/10/2026) : le Casino, l'Arene et l'ile des boss se rejoignent par le meme voyage (allerSur), et on en
   revient par le meme retour (rentrerFerme). lieu dit ou est le perso : 'ferme', 'casino', 'arene' ou 'ile' (avant : trois drapeaux, auCasino, enArene
   et enIleBoss). Seule l'ile ou l'on est est dessinee : le Casino et l'ile des boss, au meme endroit, pouvaient se superposer. */
let lieu = 'ferme';
/* UN SEUL VOYAGE A LA FOIS (03/12/2026, « petit bug en prenant la montgolfière en repartant », Mathieu ; capture de HaydenFrost : son perso dans le ciel, plus
   d'ile sous lui, le HUD de la ferme). Un voyage attend (le voile, un chargement) puis pose le perso et la camera : il le faisait sans regarder si l'on etait
   toujours la. Rentrer a la ferme pendant que le hall du palais se chargeait, et le perso etait repose dans le hall (cache) une fois rentre. Reproduit au banc
   (traces/chargement/plans-voyages-croises.js), avec deux cousins : repartir dans la seconde qui suit un retour (l'ile, videe de la memoire pendant le decollage,
   29zm-memoire.js) et deux departs coup sur coup (deux iles du Casino dans la scene, dont une jamais rangee). Les regles :
   - VOYAGE.depart (un decollage) et VOYAGE.retour (un retour) : tant que l'un est en cours, aucun autre voyage ne commence et aucun lieu n'est vide de la memoire ;
   - VOYAGE.n compte les changements de lieu : apres son attente, une piece du Casino (le hall, le bureau du patron) s'arrete la si l'on a change de lieu
     entre-temps, ou si l'on est en train d'en changer (voyageRompu) ;
   - apres son attente, un depart ou un retour s'arrete si un combat a commence, ou si l'on n'est plus la d'ou il partait. */
const VOYAGE = { depart: null, retour: false, n: 0 };
const voyageRompu = (n) => VOYAGE.n !== n || VOYAGE.retour || !!VOYAGE.depart;
const VOYAGES = {
  casino: { centre: CASINO, charger: () => chargerCasino(), zoom: () => Math.max(zoom, 0.6) },
  arene: { centre: ARENE, charger: () => chargerArene(), zoom: () => 0.6 }, /* (0,72 avant l'agrandissement du 30/10/2026) */
  ile: { centre: ILE_BOSS, charger: () => chargerIleBoss(), zoom: () => 0.72 },
};
function montrerIles() { if (cabaneSalle) cabaneSalle.visible = lieu === 'cabane'; if (typeof dedansSalle !== 'undefined' && dedansSalle) dedansSalle.visible = lieu === 'dedans'; /* (la piece de la cabane du pecheur, 14g-cabane.js) */ if (ileCasino) ileCasino.visible = lieu === 'casino' && !casinoDedans; if (salleCasino) salleCasino.visible = lieu === 'casino' && casinoDedans && !casinoBureau; if (bureauCasino) bureauCasino.visible = lieu === 'casino' && casinoBureau; /* (le bureau du patron, 10/11/2026) */ /* (le grand hall du palais, 08/11/2026) */ if (ileArene) ileArene.visible = lieu === 'arene'; if (ileBoss) ileBoss.visible = lieu === 'ile'; }
function peutPartir(nom) { /* ce qui empeche tout voyage : une attaque en cours, ou etre deja sur une autre ile */
  if (nom === 'repaire' && donjonBientot()) return false; /* (le Repaire et l'archipel : la meme porte, 31/12/2026) */
  if (VOYAGE.depart || VOYAGE.retour) { toast('Le ballon est déjà en route.'); return false; } /* (un seul voyage a la fois, 03/12/2026) */
  if (combat || raidAnnonce || voleur || simuEnAttente || S_.simuDue) { toast('Impossible de partir pendant une attaque.'); return false; }
  if (lieu !== 'ferme' && lieu !== nom) { toast('Rentre d\'abord à la ferme.'); return false; }
  return true;
}
/* LE VOILE SE LEVE SUR UNE IMAGE QUI BOUGE (30/12/2026) : il se levait 0,12 s apres l'arrivee, sur des images encore figees (0,2 a 0,4 s au laboratoire), et les effets du combat de l'Arene se preparaient ensuite,
   voile leve (1,3 s d'image figee quand on part tout de suite). Ce que le lieu prepare (AVANT_LEVER, 29zzzzzzk-arrivees.js) passe derriere, par petits lots, puis on attend deux images de suite sans a-coup.
   Jamais plus de 1,5 s : au-dela, il se leve quand meme */
const AVANT_LEVER = {};
async function leverVoile(nom) {
  let fin = 0; const reste = () => performance.now() < fin - 250;
  try { await attendreMs(120); fin = performance.now() + 1500; /* (compte apres la premiere image du lieu, qui peut durer 2 s a elle seule) */ for (const f of AVANT_LEVER[nom] || []) if (reste()) await f(reste); let n = 0, t = performance.now(); while (n < 2 && performance.now() < fin && !document.hidden) { await new Promise((r) => { let vu = false; const ok = () => { if (!vu) { vu = true; r(); } }; requestAnimationFrame(ok); setTimeout(ok, 300); }); const u = performance.now(); n = u - t < 90 ? n + 1 : 0; t = u; } } catch (e) { console.warn('voile', e); }
  if (!VOYAGE.depart && !VOYAGE.retour) $('voile').classList.remove('on'); /* (reparti entre-temps : le voyage suivant le levera) */
}
async function allerSur(nom) { /* le ballon decolle : le voile, l'ile chargee, puis la camera et les ombres sur elle (une boite fixe de 32) ; false si le chargement a rate */
  if (VOYAGE.depart || VOYAGE.retour) return false; /* (un voyage deja en cours, 03/12/2026) */
  const I = VOYAGES[nom], de = lieu; let ok = true; chemin = []; arrivee = null; fileActions.length = 0; $('voile').classList.add('on');
  VOYAGE.depart = nom; try { await Promise.all([I.charger(), attendreMs(750)]); } catch (e) { ok = false; } finally { VOYAGE.depart = null; }
  if (!ok || lieu !== de || combat) { $('voile').classList.remove('on'); return false; } /* (le chargement a rate ; ou, pendant qu'il durait, une attaque a commence, ou l'on est entre ailleurs) */
  lieu = nom; VOYAGE.n++; montrerIles();
  zoom = I.zoom(); VISEE.set(I.centre.x + 0.6, 0.6, I.centre.z + 0.6); placerCamera(); cadrer(); soleilVers(I.centre);
  Object.assign(soleil.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, far: 100 }); soleil.shadow.camera.updateProjectionMatrix(); suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true;
  leverVoile(nom);
  return true;
}
async function partirCasino() {
  if (!peutPartir('casino')) return;
  if (!S_.montgolfiere) return;
  if (!MODE_TEST && niveau(S_.xp) < NIV_CASINO) { toast('Le Casino ouvre au niveau ' + NIV_CASINO + '.', 'alerte'); return; } /* (05/12/2026, Mathieu) */
  if (casinoEnTravaux()) { toast('Le Casino est fermé pour cause de travaux : il rouvre bientôt, plus grand et plus beau !', 'alerte'); return; }
  casinoDedans = false; casinoBureau = false;
  if (dette()) { toast('Le Casino t\'est fermé tant que ton ardoise n\'est pas réglée.', 'alerte'); return; }
  fermerModale();
  if (!(await allerSur('casino'))) { toast('Le ballon n\'a pas pu décoller (chargement de l\'île), réessaie.', 'alerte'); return; }
  const u = paysanMesh.userData; paysanMesh.position.set(CASINO.x + SPOTS.retour[0] + 0.4, CASINO.y, CASINO.z + SPOTS.retour[1]); u.y = CASINO.y; u.angle = Math.PI / 2; paysanMesh.rotation.y = u.angle; casinoMarche = null; /* (on descend du ballon au ponton, a l'ouest, face a l'allee des Kamas) */
  VISEE.set(paysanMesh.position.x + 6, 0.6, paysanMesh.position.z); placerCamera();
  etatCasino(); majBarreCasino(); $('casino-barre').hidden = false; $('hud').classList.add('au-casino'); compter('casinoVisites');
  toast('Bienvenue au Palais du Chat Doré ! Le palais au nord, l\'hippodrome au sud, les jardins à l\'est : touche un endroit pour y aller.', 'or'); sauver();
}
async function rentrerFerme() {
  if (lieu === 'ferme') return; if (combat) return;
  if (course) { toast('Attends la fin de la course.'); return; }
  if (VOYAGE.retour || VOYAGE.depart) return; /* (deja en route, 03/12/2026) */
  VOYAGE.retour = true; try { fermerModale(); $('voile').classList.add('on'); await attendreMs(700); } finally { VOYAGE.retour = false; }
  if (lieu === 'ferme' || combat) { $('voile').classList.remove('on'); return; } /* (un combat a commence pendant l'attente : on reste) */
  S_.cases.forEach((c) => { if (c.tofu) c.tofu = Date.now(); }); /* (un nuisible deja la au depart : son delai repart a zero au retour, on n'a pas pu le chasser) */
  lieu = 'ferme'; VOYAGE.n++; casinoDedans = false; casinoBureau = false; assombrir(false); if (angleAvantSalle != null) { angleCam = angleAvantSalle; angleAvantSalle = null; } montrerIles(); /* (les iles ne sont plus dessinees ni animees une fois rentre) */ casinoMarche = null; $('casino-barre').hidden = true; $('hud').classList.remove('au-casino'); if (modaleOuverte) { areneSuite = true; fermerModale(); areneSuite = false; }
  const libres = S_.cases.filter((c) => PASSABLE[c.type]).map((c) => [c, posCase(c)]).sort((a, b) => Math.hypot(a[1].x - POS_MONTGOLFIERE.x, a[1].z - POS_MONTGOLFIERE.z) - Math.hypot(b[1].x - POS_MONTGOLFIERE.x, b[1].z - POS_MONTGOLFIERE.z));
  if (libres[0]) { const [c, q] = libres[0], u = paysanMesh.userData; u.cellule = c; u.y = hauteurSol(q.x, q.z, c); paysanMesh.position.set(q.x, u.y, q.z); u.angle = Math.atan2(POS_MONTGOLFIERE.x - q.x, POS_MONTGOLFIERE.z - q.z); }
  VISEE.set(0.6, 0.6, 0.6); placerCamera(); cadrer(); soleilVers(new T.Vector3(0, 0, 0));
  leverVoile('ferme'); toast('De retour à la ferme.'); sauver();
}

