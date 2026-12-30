'use strict';
/* ---------- se promener sur l'ile (07/11/2026 : le nouveau Casino, le Palais du Chat Dore ; « il faut penser avec une logique humaine de deplacement : pour
   aller dans le casino, aller devant l'entree ; pour la course de Dragodindes, aller devant l'entree », Mathieu) ----------
   Chaque jeu a son endroit : la porte du palais au bout du tapis rouge (la salle de jeux, en attendant le grand hall), le guichet des paris de l'hippodrome
   (avec le tableau des cotes), le ponton de la montgolfiere. Le perso y va par les allees en contournant le decor (cheminCasino, js/26b-casino-decor.js).
   Coordonnees sur l'ile [x, z, et le point qu'il regarde en arrivant] ; le jeu ajoute CASINO. */
const SPOTS = { casino: [0, -14.6, 0, -20], course: [6.7, 10.0, 8.0, 10.0], retour: [-26.2, 0, -29, 0], tribune: [0, 12.4, 0, 14.9] };
function zoneCasino(x, z) { /* le jeu touche, d'apres le point de l'ile (l'export cuit la hierarchie des groupes : le jeu se reconnait a l'endroit touche) */
  if (x < -24.6 && Math.abs(z) < 3.2) return 'retour';
  if (Math.abs(x) < 6.4 && z < -14.9 && z > -27) return 'casino';
  if (x > 7.0 && x < 9.0 && z > 8.8 && z < 11.2) return 'course'; /* le guichet des paris */
  if ((Math.abs(x) < 6.6 && z > 11.1 && z < 13.8) || Math.hypot(Math.max(Math.abs(x - STADE_CASINO.cx) - STADE_CASINO.a, 0), z - STADE_CASINO.cz) < STADE_CASINO.R + 1.6) return 'course'; /* la tribune, la piste */
  if (Math.hypot(x, z) < 4.2) return 'fontaine';
  return null;
}
/* LES CURIOSITES (08/11/2026, « teste tout comme un joueur qui veut prendre du plaisir a jouer », Mathieu) : ce qui ne se joue pas a quand meme quelque chose
   a dire ; on y va, on le regarde, un petit mot. [x, z, rayon, texte], sur l'ile puis dans le hall */
const CURIOSITES = [
  [-14, -12, 3.2, 'Le kiosque à musique du palais. Les soirs de gros gain, on dit qu\'un orchestre de chats y joue jusqu\'à l\'aube.'],
  [-21, -8, 1.5, 'Un kama géant en or massif. Personne n\'a jamais réussi à le soulever... ni à le dépenser.'],
  [-18.2, 8.4, 2.4, 'Des dés et des cartes géants : le Chat Doré y jouait avec les dragons, les soirs de pleine lune.'],
  [-25.6, 4.0, 1.0, 'Les chats d\'or gardent l\'entrée de l\'île. Ils ont l\'œil sur ta bourse.'], [-25.6, -4.0, 1.0, 'Les chats d\'or gardent l\'entrée de l\'île. Ils ont l\'œil sur ta bourse.'],
  [17, 0, 3.6, 'Le bassin des jardins. On dit que ses lotus ne s\'ouvrent que pour les grands gagnants.'],
  [26, 0, 1.6, 'L\'eau du canal se jette dans le vide, sous les nuages. Un kama lancé ici ne revient jamais.'],
  [16, 12, 2.9, 'Les écuries des Dragodindes. On entend Rousse taper du sabot : elle a hâte de courir.'],
  [9.5, -16.9, 1.2, 'Un coffre qui déborde de kamas. Pas touche : les gros bras veillent.'], [-9.5, -16.9, 1.2, 'Un coffre qui déborde de kamas. Pas touche : les gros bras veillent.'], [15.5, -9.4, 1.2, 'Un coffre qui déborde de kamas. Pas touche : les gros bras veillent.'],
  [8.6, -20.5, 2.0, 'Une tour du palais. Tout là-haut, le kama doré sert de girouette.'], [-8.6, -20.5, 2.0, 'Une tour du palais. Tout là-haut, le kama doré sert de girouette.'],
];
const CURIOSITES_SALLE = [
  [-12.9, -1.0, 4.8, 'La grande tapisserie : le Chat Doré lance ses dés face au dragon, et la fortune change de camp.'],
  [-4.4, -9.6, 1.0, 'Doré Ier, le fondateur : un chat de gouttière qui gagna l\'île en un seul lancer de dés.'], /* (sur le pan de mur qui pivote, 10/11/2026 : l'easter egg du million, 29b-casino-patron.js) */
  [-9.2, -9.6, 1.0, 'Doré II, dit le Magnifique : il fit couler la fontaine et creuser le canal.'],
  [-12.9, 6.4, 1.0, 'Doré III, dit l\'Ombre : on raconte qu\'il n\'a jamais perdu à la roulette. Personne ne sait comment.'],
  [10.2, 7.6, 2.0, 'Un petit salon pour souffler entre deux parties. Les coussins sentent la menthe et l\'or.'],
];
const curiosite = (L, x, z) => L.find(([a, b, r]) => Math.hypot(x - a, z - b) < r);
function aller(x, z, lx, lz, fn) { /* marcher jusqu'a (x, z) de l'ile (ou de la salle du palais, ou du bureau du patron), par les allees, puis regarder (lx, lz) et faire fn */
  const O = origineCasino(), px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z, ch = (casinoBureau ? cheminBureau : casinoDedans ? cheminSalle : cheminCasino)(px, pz, x, z) || [[x, z]];
  casinoMarche = { pts: ch, i: 0, vers: lx != null ? { x: O.x + lx, z: O.z + lz } : null, fn, O };
}
function clicCasino(hits) {
  if (course) return; if (casinoBureau) { clicBureau(hits); return; } if (casinoDedans) { clicSalle(hits); return; }
  for (const h of hits) {
    let o = h.object, perso = false, dansIle = false;
    while (o) { if (o === paysanMesh) perso = true; if (o === ileCasino) dansIle = true; o = o.parent; }
    if (perso) continue; if (!dansIle) continue;
    const lx = h.point.x - CASINO.x, lz = h.point.z - CASINO.z, jeu = zoneCasino(lx, lz);
    if (jeu === 'fontaine') { const px = paysanMesh.position.x - CASINO.x, pz = paysanMesh.position.z - CASINO.z, a = Math.atan2(pz, px); aller(Math.cos(a) * 5.7, Math.sin(a) * 5.7, 0, 0, () => ouvrirJeu('fontaine')); return; } /* (au bord, du cote ou l'on arrive) */
    if (jeu) { const [x, z, vx, vz] = SPOTS[jeu]; aller(x, z, vx, vz, () => ouvrirJeu(jeu)); return; }
    const cu = curiosite(CURIOSITES, lx, lz); if (cu) { aller(cu[0], cu[1], cu[0], cu[1], () => toast(cu[3])); return; }
    aller(lx, lz, null, null, null); return;
  }
}
function majCasino(dt) {
  if (casinoAnim && !casinoDedans) casinoAnim.animer(dt, performance.now() / 1000);
  if (casinoBureau) animerBureau(dt); else if (casinoDedans) animerSalle(dt);
  if (porteAnim) animerPorte(dt);
  majCourse(dt);
  const u = paysanMesh.userData, P = paysanMesh.position, sol = (x, z) => (casinoBureau ? BUREAU_CASINO.y : casinoDedans ? SALLE_CASINO.y : CASINO.y + hauteurCasino(x - CASINO.x, z - CASINO.z));
  if (u.angle !== undefined) { let d = u.angle - paysanMesh.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); paysanMesh.rotation.y += d * Math.min(1, dt * 10); }
  if (!casinoMarche && casinoPas && performance.now() - casinoPas.t < 150 && !course) { if (pasCasino(dt)) P.y = sol(P.x, P.z) + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0); else P.y += (sol(P.x, P.z) - P.y) * Math.min(1, dt * 12); return; }   /* (le clavier, plus bas) */
  if (!casinoMarche) { animerPas(u, dt, 0); P.y += (sol(P.x, P.z) - P.y) * Math.min(1, dt * 12); return; }
  const m = casinoMarche, q = m.pts[m.i], tx = m.O.x + q[0], tz = m.O.z + q[1], dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz), v = vitesse() * dt;
  if (d > 0.001) u.angle = Math.atan2(dx, dz);
  if (d <= v) { P.x = tx; P.z = tz; m.i++; if (m.i < m.pts.length) return; casinoMarche = null; if (m.vers) u.angle = Math.atan2(m.vers.x - tx, m.vers.z - tz); if (m.fn) m.fn(); return; }
  P.x += dx / d * v; P.z += dz / d * v; u.pas = (u.pas || 0) + v * 4.6; animerPas(u, dt, 1);
  P.y = sol(P.x, P.z) + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0);
}
function ouvrirJeu(j) {
  if (j === 'course') ouvrirCourse(); else if (j === 'casino') entrerPalais(); /* (la porte du palais : le grand hall, 08/11/2026) */
  else if (j === 'retour') ouvrirModale('montgolfiere', entete('La montgolfière') + '<div class="art">' + ico('kama') + '<div><b>Rentrer à la ferme ?</b><div class="desc">Le ballon te ramène au bord de ta ferme.</div></div><div class="act"><button class="btn kamas" data-montgolfiere="rentrer">Rentrer</button></div></div>');
  else if (j === 'fontaine') toast('La fontaine du Chat Doré. On dit qu\'un kama jeté au fond porte chance au jeu...');
}
/* la porte du palais : la salle de jeux (en attendant le grand hall, qui viendra avec le blackjack) */
function ouvrirSalle() {
  const c = etatCasino(), ligne = (icone, titre, desc, cle, bouton) => '<div class="art">' + ico(icone) + '<div><b>' + titre + '</b><div class="desc">' + desc + '</div></div><div class="act"><button class="btn ' + (cle === 'bilan' ? 'discret' : 'kamas') + '" data-cas="salle:' + cle + '">' + bouton + '</button></div></div>';
  ouvrirModale('salle', entete('Le Palais du Chat Doré') + '<p class="hdv-aide">Bienvenue, voyageur. Le grand hall ouvrira bientôt ses portes ; en attendant, les jeux t\'attendent dans le vestibule.</p>' +
    ligne('jackpot', 'La machine à sous', 'Le jackpot : ' + fmt(c.jackpot) + ' kamas.', 'machine', 'Jouer') + ligne('kama', 'La roulette', 'Rouge ou noir, pair ou impair, ou ton numéro.', 'roulette', 'Jouer') +
    ligne('cadenas', 'Ton bilan et les règles de la maison', 'Ce que tu as misé et gagné, la mise maximale, les pertes du jour.', 'bilan', 'Voir'));
}
/* ---------- LE GRAND HALL DU PALAIS (08/11/2026, « le palais on peut pas rentrer dedans ? », puis « fini-moi ce casino, rends-le viable », Mathieu) ----------
   La porte du palais emmene dans une salle a part (blender/casino.py --salle), posee loin des iles, derriere le voile, comme un voyage : six machines a sous,
   la roulette, la table de blackjack, le bar, l'accueil et le coffre du jackpot ; les gros bras gardent la porte. On y marche comme sur l'ile (cheminSalle). */
const SALLE_CASINO = new T.Vector3(-240, 0, 480); /* (loin de tout, et rien derriere elle dans l'axe de la camera : la ferme se voyait au fond du hall) */
let salleCasino = null, casinoDedans = false, angleAvantSalle = null, barman = null, gardesSalle = [];
const origineCasino = () => (casinoBureau ? BUREAU_CASINO : casinoDedans ? SALLE_CASINO : CASINO);
async function chargerSalle() {
  if (salleCasino) return;
  const sc = await chargerGlb('assets/modeles/jeu/casino-salle.glb?v=' + VERSION_MODELES);
  versToon(sc, { normales: 0.012, souple: SOUPLE_CASINO, sansContour: SC_CASINO });
  const g = new T.Group(); g.position.copy(SALLE_CASINO); g.add(sc); g.updateMatrixWorld(true);
  const piv = ['Barman', 'Barman_tete', 'Barman_bras', 'Barman_queue'].map((n) => sc.getObjectByName(n)).filter(Boolean); /* (le chat barman bouge : ses pivots restent a part, 08/11/2026) */
  const porte = sc.getObjectByName('Porte_fondateur'); if (porte) piv.push(porte); /* (le pan de mur du portrait du fondateur, qui pivote : 29b-casino-patron.js, 10/11/2026) */
  piv.forEach((p) => g.attach(p)); fusionner(sc); piv.forEach((p) => { fusionner(p); p.userData.r0 = p.rotation.clone(); p.userData.p0 = p.position.clone(); }); porteFondateur = porte || null; if (porte) piv.pop();
  barman = piv.length === 4 ? { corps: piv[0], tete: piv[1], bras: piv[2], queue: piv[3], shake: 0, sert: false } : null; if (barman) barman.tete.userData.parole = { nom: 'Minou', genre: 'chat', cle: 'salle_barman' };
  try { await chargerGrosBras(); gardesSalle = []; [['bouboule', -2.2, 'Bouboule'], ['filou', 2.2, 'Filou']].forEach(([n, x, nom]) => { const m = cloner(n); m.position.set(x, 0, 7.4); /* (deux pas dans le hall, de part et d'autre du tapis : contre la porte, le pilier et le rideau les cachaient, 08/11/2026) */ m.rotation.order = 'YXZ'; m.rotation.y = Math.PI; m.userData.garde = n; m.userData.parole = { nom, genre: 'garde', cle: 'salle_' + n }; g.add(m); gardesSalle.push(m); }); } catch (e) { /* (sans eux, la salle reste ouverte) */ }
  g.visible = false; scene.add(g); salleCasino = g; grilleSalle();
}
async function entrerPalais() {
  if (entrerPalais.enCours || VOYAGE.retour || lieu !== 'casino') return; /* (03/12/2026 : pas deux entrees a la fois, ni pendant un retour a la ferme) */
  const ban = (etatCasino().banni || 0) - Date.now(); /* (trop embete les gardes : interdit de palais 30 min, 08/11/2026) */
  if (ban > 0) { const mn = Math.ceil(ban / MIN); toast('Bouboule te barre la porte : « Toi, t\'es interdit. Reviens dans ' + mn + ' minute' + (mn > 1 ? 's' : '') + '. Calmé. »', 'alerte'); return; }
  Object.assign(moquerie, { perte: 0, serie: 0, palier: 0, t: 0 }); appelFait = false;
  $('voile').classList.add('on'); fermerModale();
  const nV = VOYAGE.n; let okS = true; entrerPalais.enCours = true; try { await Promise.all([chargerSalle(), attendreMs(700)]); } catch (e) { okS = false; } finally { entrerPalais.enCours = false; }
  if (voyageRompu(nV)) return; /* (03/12/2026, le perso dans le ciel de HaydenFrost : rentre a la ferme pendant que le hall se chargeait, il y etait repose apres coup, la camera avec lui ; VOYAGE, 28-voyage.js) */
  if (!okS) { $('voile').classList.remove('on'); ouvrirSalle(); return; } /* (le hall n'a pas pu se charger : le vestibule, comme avant) */
  casinoDedans = true; casinoMarche = null; montrerIles(); majBarreCasino();
  const u = paysanMesh.userData, [x, z] = SALLE_PLACES.porte; paysanMesh.position.set(SALLE_CASINO.x + x, SALLE_CASINO.y, SALLE_CASINO.z + z); u.y = SALLE_CASINO.y; u.angle = Math.PI; paysanMesh.rotation.y = u.angle;
  angleAvantSalle = angleCam; angleCam = ANGLE_DEPART; /* (la salle se regarde du sud-est : ses murs hauts sont au nord et a l'ouest) */
  zoom = innerWidth < innerHeight ? 0.6 : 0.8; cadrer(); VISEE.set(SALLE_CASINO.x + 0.6, 0.6, SALLE_CASINO.z + 1.0); /* (sur un telephone tenu droit, un peu plus loin : tout le hall tient dans l'ecran) */ placerCamera(); soleilVers(SALLE_CASINO); rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120); compter('palaisVisites');
  toast('Bienvenue au Palais du Chat Doré ! Touche une machine, une table ou le bar pour y aller.', 'or');
  setTimeout(appelFilou, 2200); /* (le million est fait : Filou t'appelle, 29b-casino-patron.js) */
}
async function sortirPalais() {
  if (VOYAGE.retour || lieu !== 'casino') return; const nV = VOYAGE.n; /* (03/12/2026 : pas pendant un retour a la ferme, ni apres : les gardes qui te jettent dehors arrivent 1,9 s plus tard) */
  $('voile').classList.add('on'); fermerModale(); await attendreMs(600); taireSalle();
  if (voyageRompu(nV)) return;
  casinoDedans = false; casinoMarche = null; montrerIles(); majBarreCasino();
  const u = paysanMesh.userData, [x, z] = SPOTS.casino; paysanMesh.position.set(CASINO.x + x, CASINO.y, CASINO.z + z); u.y = CASINO.y; u.angle = 0; paysanMesh.rotation.y = 0;
  if (angleAvantSalle != null) { angleCam = angleAvantSalle; angleAvantSalle = null; }
  zoom = Math.max(0.6, Math.min(zoom, 1)); cadrer(); VISEE.set(paysanMesh.position.x, 0.6, paysanMesh.position.z + 4); placerCamera(); soleilVers(CASINO); rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120);
}
function clicSalle(hits) {
  for (const h of hits.slice(0, 6)) { let o = h.object; while (o && !(o.userData && o.userData.garde)) o = o.parent; if (o) { parlerGarde(o); return; } } /* (un garde, meme a demi cache par le portail : on lui parle) */
  for (const h of hits) {
    let o = h.object, perso = false, dans = false, garde = null; while (o) { if (o === paysanMesh) perso = true; if (o === salleCasino) dans = true; if (o.userData && o.userData.garde) garde = o; o = o.parent; }
    if (perso || !dans) continue;
    if (garde) { parlerGarde(garde); return; } /* (on leur parle, 08/11/2026 : avant, les toucher faisait sortir du palais) */
    const lx = h.point.x - SALLE_CASINO.x, lz = h.point.z - SALLE_CASINO.z, ly = h.point.y - SALLE_CASINO.y;
    if (porteTouchee(lx, lz, ly)) { allerFondateur(); return; } /* (le portrait du fondateur et son pan de mur : la serrure du patron) */
    if (ly > 2.2) { const cm = curiosite(CURIOSITES_SALLE, lx, lz); if (cm) { aller(cm[0], cm[1], cm[0], cm[1], () => toast(cm[3])); return; } } /* (ce qui est accroche haut au mur passe avant ce qui est au sol dessous : le portrait au-dessus du coffre) */
    const j = zoneSalle(lx, lz);
    if (j && j.startsWith('machine')) { const z = MACHINES_SALLE[+j.slice(7)]; aller(-10.7, z, -11.7, z, () => ouvrirJeuSalle('machine')); return; }
    if (j) { const [x, z, vx, vz] = SALLE_PLACES[j]; aller(x, z, vx, vz, () => ouvrirJeuSalle(j)); return; }
    const cu = curiosite(CURIOSITES_SALLE, lx, lz); if (cu) { aller(cu[0], cu[1], cu[0], cu[1], () => toast(cu[3])); return; }
    aller(lx, lz, null, null, null); return;
  }
}
const LEGENDE_CHAT = 'Il y a bien longtemps, un chat de gouttière nommé Doré gagna une île entière en un seul lancer de dés : un double six, contre un dragon qui misait tout son trésor. Avec l\'or du dragon, il fit bâtir ce palais et jura que chacun y aurait sa chance. Ses descendants tiennent toujours la maison : ce sont eux, sur les portraits du hall. On raconte que le Chat Doré n\'a jamais perdu une partie... sauf contre sa propre queue.';
function ouvrirJeuSalle(j) {
  if (j === 'porte') sortirPalais(); else if (j === 'machine') ouvrirMachine(); else if (j === 'roulette') ouvrirRoulette(); else if (j === 'blackjack') ouvrirBlackjack();
  else if (j === 'bar') ouvrirBar(); else if (j === 'accueil') ouvrirCasinoInfo('L\'accueil du palais');
  else if (j === 'statue') toast('Le Chat Doré, fondateur du palais. On dit qu\'il n\'a jamais perdu une partie... sauf contre sa propre queue.');
  else if (j === 'coffre') toast('Le coffre du jackpot : ' + fmt(etatCasino().jackpot) + ' kamas. Il tombe avec trois Jackpots à la machine à sous.', 'or');
}
/* LE CHAT BARMAN ET LES GARDES (08/11/2026, « en barman, mets un chat en smoking, a qui on peut demander un cocktail, et il repond en mia mia miaou » ;
   « on peut parler aux gardes en cliquant droit dessus, ca fait des petites interactions, les mecs sont glacials, un peu menacants », Mathieu).
   Minou (blender/casino.py, barman) : quatre pivots animes ici ; on commande a la carte, il secoue son shaker, repond en miaou dans sa bulle et pose le
   cocktail sur le comptoir, offert par la maison. Bouboule et Filou se tournent vers toi et repondent sec ; a force d'insister, ils te sortent du palais. */
const COCKTAILS = [['Le Chat Doré', 'Lait doré, crème fouettée et paillettes d\'or.', '#f2c14e'], ['Le Double Six', 'Sirop de fraise et deux glaçons en forme de dés.', '#e2413a'],
  ['Le Jackpot', 'Jus de Cawotte et trois cerises bien alignées.', '#ff9a2e'], ['La Queue du Dragon', 'Menthe givrée. Ça fume un peu, c\'est normal.', '#5cb85a']];
const MIAOU = ['Mia mia miaou !', 'Miaou ? Mia-miaou.', 'Mrrrr... mia mia !', 'Miaou miaou, mia miaou.', 'Mia ! Miaouuu.', 'Mia mia... mrrraou.', 'Miaou-mia, mia !'];
const REPLIQUES_GARDES = {
  bouboule: ['...', 'Circule.', 'On se connaît ?', 'Joue. Ou sors.', 'Le patron n\'aime pas qu\'on traîne devant la porte.', 'J\'ai une très bonne mémoire des visages.', 'T\'as perdu quelque chose ? Pas ici.', 'Je suis pas payé pour causer.'],
  filou: ['Tu cherches quoi, exactement ?', '...', 'Pas de gestes brusques.', 'Les mains là où je peux les voir.', 'On a l\'œil sur toi.', 'La sortie est derrière moi. Et j\'aime pas bouger.', 'Tu me fais perdre mon temps.', 'Souris. Tant que tu peux.'] };
const gardesAgaces = { n: 0, t: 0 };
function direSalle(m, texte, duree) { /* une replique dans une bulle au-dessus de lui (le point suit sa tete, animerSalle) */
  const P = m && m.userData.parole; if (!P) return; let b = P.bulle;
  if (!b) { b = P.bulle = document.createElement('div'); b.className = 'bulle parole ' + P.genre; b.dataset.ancre = P.cle; zoneBulles.appendChild(b); }
  b.innerHTML = '<small>' + P.nom + '</small>' + texte; P.fin = performance.now() + (duree || 2800); ancres[P.cle] = ancres[P.cle] || new T.Vector3(); P.dit = texte;
}
function taireSalle() { [barman && barman.tete].concat(gardesSalle).forEach((m) => { const P = m && m.userData.parole; if (P) { P.fin = 0; delete ancres[P.cle]; } }); }
function autreLigne(L, avant) { const r = L.filter((x) => x !== avant); return hasard(r.length ? r : L); }
function parlerGarde(m) {
  if (parlerGardePatron(m)) return; /* (la cle du patron, et ce qu'ils en disent : ca ne compte pas pour les agacer) */
  const t = performance.now(), A = gardesAgaces, n = m.userData.garde, autre = gardesSalle.find((x) => x !== m); if (t - A.t > 25000) A.n = 0; A.t = t; A.n++;
  m.userData.regard = t + 4500; m.userData.penche = t;
  if (A.n >= 6) { A.n = 0; etatCasino().banni = Date.now() + 30 * MIN; sauver(); /* (« si on les harcele trop, ils nous sortent et on ne peut plus rentrer pendant 30 minutes », Mathieu) */
    direSalle(m, 'Dehors.', 1800); if (autre) { autre.userData.regard = t + 3000; setTimeout(() => direSalle(autre, 'Et pas avant une demi-heure.', 2200), 700); }
    setTimeout(() => { if (lieu === 'casino' && casinoDedans) { toast('Bouboule et Filou te jettent dehors : interdit de palais pendant 30 minutes.', 'alerte'); sortirPalais(); } }, 1900); return; }
  if (A.n >= 4) { direSalle(m, A.n === 4 ? 'Encore une fois, et tu prends l\'air.' : 'Dernier avertissement. Après, c\'est dehors pour une demi-heure.', 2800); return; }
  direSalle(m, autreLigne(REPLIQUES_GARDES[n], m.userData.parole.dit), 2600);
  if (autre && Math.random() < 0.3) setTimeout(() => { autre.userData.regard = performance.now() + 2500; direSalle(autre, n === 'bouboule' ? 'Il t\'embête, Bouboule ?' : 'Laisse, Filou. Il allait partir.', 2400); }, 1300);
}
/* LES MOQUERIES DE LOIN (08/11/2026, « si dans le casino on ne fait que perdre, il se moque de nous de loin, en fonction des sommes perdues », Mathieu) :
   payer() donne le gain net de chaque manche du hall ; a la 3e perte d'affilee (puis une sur deux) ou quand la perte de la visite passe un palier
   (10, 30, 60 % du plafond du jour), un garde lance une pique depuis la porte, de plus en plus dure (parfois Minou ricane derriere son comptoir).
   Une modale ouverte cache la porte : la pique passe aussi en message. {p} : la perte de la visite, {n} : les pertes d'affilee */
const MOQUERIES = [
  ['Hé hé. Ça commence.', 'La machine t\'aime pas, on dirait.', 'Encore un petit don pour le patron ?', '{p} kamas. C\'est un échauffement, ça.', '{n} de suite. Tu fais exprès ?'],
  ['{p} kamas envolés. Le patron te dit merci.', 'Tu veux qu\'on t\'appelle un Tofu pour pleurer ?', 'T\'as une technique, ou tu donnes juste ?', '{n} perdues de suite. C\'est presque un record.'],
  ['{p} kamas... Ta grange doit être bien vide.', 'Continue comme ça, on va accrocher ton portrait dans le hall.', 'Hé, regarde-moi le généreux, là-bas.', 'À ce rythme, tu dors à la belle étoile ce soir.'],
  ['{p} kamas ! Même le Chat Doré a pitié.', 'On va finir par te passer l\'ardoise autour du cou.', 'Rentre chez toi, paysan. Tes Bouftous t\'attendent.', 'Le patron veut t\'offrir une statue. En carton.', '{n} d\'affilée. On parie combien sur la prochaine ?']];
const RIRES_MINOU = ['Mia... hi hi hi !', 'Mrrr hé hé... miaou.', 'Miaou-ha ha ha !', 'Pfff... mia mia.'], CHANCE = ['Tiens, la chance tourne. Profite, ça va pas durer.', 'Hm. Coup de bol.', 'Le patron va pas aimer ça.'];
const moquerie = { perte: 0, serie: 0, palier: 0, t: 0 };
function moquer(L, sansChat) {
  const M = moquerie, chat = !sansChat && barman && Math.random() < 0.25, m = chat ? barman.tete : hasard(gardesSalle); if (!m) return;
  const ok = L.filter((x) => !x.includes('{n}') || M.serie >= 3), t = chat ? hasard(RIRES_MINOU) : hasard(ok.length ? ok : L).replace('{p}', fmt(Math.round(Math.max(0, M.perte)))).replace('{n}', M.serie);
  if (!chat) m.userData.regard = performance.now() + 3500; direSalle(m, t, 3600);
  if (modaleOuverte) toast(m.userData.parole.nom + (chat ? ', derrière son comptoir' : ', depuis la porte') + ' : « ' + t + ' »');
}
function apresManche(net) {
  if (lieu === 'casino' && casinoDedans && !appelFait && cleAttendue()) setTimeout(appelFilou, 1500); /* (le million vient de tomber) */
  if (lieu !== 'casino' || !casinoDedans || !net) return; const M = moquerie, now = performance.now();
  if (net > 0) { const s = M.serie; M.serie = 0; M.perte -= net; if (s >= 3 && Math.random() < 0.5 && now - M.t > 8000) { M.t = now; moquer(CHANCE, true); } return; }
  M.perte -= net; M.serie++; const r = M.perte / Math.max(1, plafondPertes()), palier = r >= 0.6 ? 3 : r >= 0.3 ? 2 : r >= 0.1 ? 1 : 0, nouveau = palier > M.palier; if (nouveau) M.palier = palier;
  if (now - M.t < 10000 || !(nouveau || (M.serie >= 3 && M.serie % 2 === 1))) return; M.t = now; moquer(MOQUERIES[palier]);
}
function commanderCocktail(i) {
  const C = COCKTAILS[i]; if (!C) return; fermerModale();
  if (!barman) { toast('Minou te sert « ' + C[0] + ' ». Offert par la maison !', 'or'); return; }
  if (barman.sert) return; barman.sert = true; barman.shake = 1.5; direSalle(barman.tete, hasard(MIAOU), 2000);
  setTimeout(() => { barman.sert = false; if (lieu !== 'casino' || !casinoDedans) return; poserCocktail(C[2]); direSalle(barman.tete, autreLigne(MIAOU, barman.tete.userData.parole.dit), 2600);
    toast('Minou pose devant toi « ' + C[0] + ' ». Tu n\'as pas compris un mot de ce qu\'il a dit, mais c\'est délicieux.', 'or'); compter('cocktails'); if (typeof noteSucces === 'function') noteSucces('cocktails', i); }, 1600);
}
function poserCocktail(coul) { /* la coupe glisse sur le comptoir devant toi, puis disparait au bout d'un moment */
  if (!salleCasino) return; const v = new T.Group(), a = (o, y, x) => { o.position.set(x || 0, y, 0); v.add(o); return o; }, verre = '#d8ecff';
  a(maille(new T.CylinderGeometry(0.06, 0.06, 0.014, 10), verre), 0.007); a(maille(new T.CylinderGeometry(0.011, 0.011, 0.1, 6), verre), 0.06);
  a(maille(new T.CylinderGeometry(0.092, 0.013, 0.11, 12), verre), 0.165); a(maille(new T.CylinderGeometry(0.08, 0.022, 0.065, 12), coul), 0.18); a(maille(new T.SphereGeometry(0.026, 8, 6), '#c8323e'), 0.232, 0.03);
  const x0 = 6.9, x1 = 6.35, z = -7.82; v.position.set(x0, 1.16, z); salleCasino.add(v); let t = 0;
  effets.push((dt) => { t += dt; const k = Math.min(1, t / 0.5); v.position.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (t > 12) v.scale.setScalar(Math.max(0.001, 1 - (t - 12) * 3));
    if (t > 12.33 || !casinoDedans) { salleCasino.remove(v); return true; } });
}
function animerSalle(dt) { /* le barman respire, remue la queue, tourne la tete vers toi, secoue son shaker ; les gardes te fixent quand tu leur parles */
  const t = performance.now() / 1000, now = performance.now(), pp = paysanMesh.position, O = SALLE_CASINO;
  if (barman) {
    const B = barman, r = (p) => p.userData.r0, q = (p) => p.userData.p0, sh = B.shake > 0, souffle = Math.sin(t * 1.5) * 0.01; if (sh) B.shake -= dt;
    [B.corps, B.tete, B.bras, B.queue].forEach((p) => { p.position.y = q(p).y + souffle; });
    const dx = pp.x - (O.x + q(B.tete).x), dz = pp.z - (O.z + q(B.tete).z), proche = Math.hypot(dx, dz) < 5.5, vise = proche ? Math.max(-0.7, Math.min(0.7, Math.atan2(dx, dz))) : Math.sin(t * 0.35) * 0.25;
    B.tete.rotation.y += (r(B.tete).y + vise - B.tete.rotation.y) * Math.min(1, dt * 4); B.tete.rotation.z = r(B.tete).z + Math.sin(t * 0.9) * 0.06; B.tete.rotation.x = r(B.tete).x + (sh ? Math.sin(t * 22) * 0.05 : Math.sin(t * 0.6) * 0.03);
    B.queue.rotation.y = r(B.queue).y + Math.sin(t * 1.7) * 0.35; B.queue.rotation.z = r(B.queue).z + Math.sin(t * 1.1) * 0.12;
    if (sh) { B.bras.rotation.x = r(B.bras).x - 0.45 + Math.sin(t * 26) * 0.45; B.bras.position.y = q(B.bras).y + souffle + Math.sin(t * 26) * 0.05; }
    else B.bras.rotation.x += (r(B.bras).x + Math.sin(t * 1.3) * 0.05 - B.bras.rotation.x) * Math.min(1, dt * 8);
  }
  gardesSalle.forEach((m) => { const u = m.userData, actif = u.regard && now < u.regard, cible = actif ? Math.atan2(pp.x - (O.x + m.position.x), pp.z - (O.z + m.position.z)) : Math.PI;
    let e = cible - m.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); m.rotation.y += e * Math.min(1, dt * 5);
    const k = u.penche ? (now - u.penche) / 1000 : 9; m.rotation.x = k < 1.2 ? Math.sin(Math.min(1, k / 1.2) * Math.PI) * 0.09 : 0; }); /* (il se penche vers toi, puis se redresse) */
  [barman && barman.tete].concat(gardesSalle).forEach((m) => { const P = m && m.userData.parole; if (!P || !P.bulle) return; if (now > P.fin) { delete ancres[P.cle]; return; }
    const a = ancres[P.cle] || (ancres[P.cle] = new T.Vector3()); m.getWorldPosition(a); a.y += P.genre === 'chat' ? 0.75 : 2.45; });
}
function ouvrirBar() {
  if (barman && !barman.sert) direSalle(barman.tete, 'Mia ?', 1600);
  ouvrirModale('bar', entete('Le bar du Chat Doré') + '<div class="art">' + ico('kama') + '<div><b>Minou, le barman</b><div class="desc">Un chat roux en smoking, nœud papillon rouge, l\'air blasé. Il essuie un verre et attend ta commande. Les cocktails sont offerts par la maison.</div></div><div></div></div>' +
    '<div class="hdv-section">La carte</div>' + COCKTAILS.map(([n, d, c], i) => '<div class="art"><span class="pic" style="background:#26272b"><i style="display:block;width:20px;height:20px;border-radius:50% 50% 45% 45%;background:' + c + ';box-shadow:inset 0 -4px 0 rgba(0,0,0,.2),0 0 0 3px #d8ecff"></i></span><div><b>' + n + '</b><div class="desc">' + d + '</div></div><div class="act"><button class="btn kamas" data-cas="bar:c' + i + '">Commander</button></div></div>').join('') +
    '<div class="hdv-section">La légende du Chat Doré</div><p class="hdv-aide" style="font-size:.84rem;line-height:1.45">' + LEGENDE_CHAT + '</p>');
}

/* ---------- LE BLACKJACK (le plan du 07/11/2026, valide : le croupier tire jusqu'a 17, gagne : deux fois la mise, blackjack d'entree : deux fois et demie,
   egalite : la mise rendue ; Tirer, Rester, Doubler ; la meme mise maximale et le meme plafond de pertes que les autres jeux) ---------- */
const BJ_RANGS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], BJ_COULEURS = ['♠', '♥', '♦', '♣'];
let bj = null; /* la main en cours : { mains: [{ c: cartes, mise, double, as }], i: la main jouee, croupier, fini, anime, assurance, agi, neuve } */
/* LE BLACKJACK DES CASINOS FRANCAIS (13/11/2026, « le croupier distribue toutes les cartes direct alors que normalement c'est pas comme ca, renseigne-toi a fond »,
   Mathieu, apres des retours de joueurs). Le reglement du Casino de Monte-Carlo, a l'europeenne, sans carte cachee :
   - la donne : une carte au joueur, une au croupier (visible), une deuxieme au joueur ; le croupier n'a qu'UNE carte tant que le joueur joue ;
   - quand le joueur reste, le croupier tire ses cartes une a une : il tire a 16 ou moins, il reste a 17 ou plus (tous les 17) ;
   - blackjack = 21 avec les deux premieres cartes, paye 3 pour 2 (deux fois et demie la mise rendue), sauf blackjack du croupier (coup nul) ;
   - blackjack du croupier : toutes les mises perdues (doubles et separations comprises, pas de carte cachee), sauf contre un blackjack ;
   - doubler sur les deux premieres cartes : une seule carte de plus ; separer deux cartes de meme valeur : jusqu'a trois mains ; deux As separes : une
     carte chacun, sans autre separation, et un 10 sur un As separe fait 21, pas blackjack ;
   - assurance quand la premiere carte du croupier est un As : au plus la moitie de la mise, payee 2 pour 1 s'il fait blackjack.
   Les cartes arrivent l'une apres l'autre (BJ_PAS), sans bouton pendant la donne ; fenetre fermee pendant la donne : tout se joue d'un coup. */
const BJ_PAS = 450;
const bjCarte = () => ({ r: BJ_RANGS[Math.floor(Math.random() * 13)], c: BJ_COULEURS[Math.floor(Math.random() * 4)] }); /* (un sabot sans fin : chaque carte au hasard) */
function bjTotal(main) { let t = 0, as = 0; main.forEach((k) => { if (k.r === 'A') { t += 11; as++; } else t += ['10', 'V', 'D', 'R'].includes(k.r) ? 10 : +k.r; }); while (t > 21 && as) { t -= 10; as--; } return t; }
const bjNaturel = (main) => main.length === 2 && bjTotal(main) === 21;
const bjCarteHtml = (k, cachee) => (cachee ? '<span class="bj-carte dos"></span>' : '<span class="bj-carte' + ('♥♦'.includes(k.c) ? ' rouge' : '') + '"><b>' + k.r + '</b><i>' + k.c + '</i></span>');
function ouvrirBlackjack(res) {
  const b = bj || { mains: [], croupier: [] }, enCours = !!(bj && !bj.fini), plus = b.mains.length > 1, h = enCours ? b.mains[b.i] : null;
  const main = (titre, cartes, cls) => '<div class="bj-main' + (cls || '') + '"><div class="bj-titre">' + titre + (cartes.length ? ' <b>' + bjTotal(cartes) + '</b>' : '') + '</div><div class="bj-cartes">' +
    (cartes.length ? cartes.map((k, i) => bjCarteHtml(k, false).replace('class="bj-carte', 'class="bj-carte' + (cartes === b.neuve && i === cartes.length - 1 ? ' neuve' : ''))).join('') : '<span class="bj-vide">pas encore de carte</span>') + '</div></div>';
  const joueur = b.mains.length ? b.mains.map((m, k) => main((plus ? 'Main ' + (k + 1) : 'Toi') + ' (mise ' + fmt(m.mise) + ')' + (enCours && plus && k === b.i ? ' <small>à toi de jouer</small>' : ''), m.c, enCours && plus ? (k === b.i ? ' active' : ' attend') : '')).join('') : main('Toi', []);
  const assurable = enCours && !b.anime && !b.agi && !b.assurance && b.croupier.length === 1 && b.croupier[0].r === 'A' && b.mains.length === 1 && Math.floor(b.mains[0].mise / 2) > 0;
  const actions = !enCours ? piedMise() + '<button class="btn kamas grand" data-cas="bj:donner" style="width:100%;margin-top:8px">' + (casinoMise > S_.kamas ? 'Distribuer à crédit' : 'Distribuer') + '</button>'
    : b.anime ? '<div class="bj-actions"><span class="bj-attente">' + (b.croupier.length >= 2 || h.c.length >= 2 ? 'Le croupier tire…' : 'Le croupier distribue…') + '</span></div>'
    : '<div class="bj-actions"><button class="btn kamas" data-cas="bj:tirer">Tirer</button><button class="btn" data-cas="bj:rester">Rester</button>' + (h.c.length === 2 && !h.double && !h.as ? '<button class="btn discret" data-cas="bj:doubler">Doubler</button>' : '') + (peutSeparer() ? '<button class="btn discret" data-cas="bj:separer">Séparer</button>' : '') + '</div>' +
      (assurable ? '<button class="btn discret" data-cas="bj:assurer" style="width:100%;margin-top:6px">Assurance : ' + fmt(Math.floor(b.mains[0].mise / 2)) + ' kamas (payée 2 pour 1 si le croupier fait blackjack)</button>' : '') + (b.assurance ? '<div class="bj-attente" style="margin-top:6px">Assuré pour ' + fmt(b.assurance) + ' kamas.</div>' : '');
  ouvrirModale('blackjack', entete('Le blackjack du Chat Doré') + '<p class="hdv-aide">Tu reçois deux cartes, le croupier une seule. Approche-toi de 21 sans le dépasser ; quand tu restes, il tire jusqu\'à 16 et s\'arrête à 17. Blackjack (21 en deux cartes) : payé 3 pour 2. Gagné : deux fois ta mise. Égalité : ta mise est rendue. Doubler : une seule carte de plus. Une paire se sépare, jusqu\'à 3 mains (deux As : une carte chacun). As du croupier : assurance possible.</p>' +
    main('Le croupier', b.croupier) + joueur + '<div class="cas-res' + (res && res.gain ? ' gagne' : '') + '">' + (res ? res.html : '') + '</div>' + actions);
}
const bjPoser = (L) => { L.push(bjCarte()); bj.neuve = L; };
const bjVite = () => modaleOuverte !== 'blackjack' || document.hidden; /* (fenetre fermee ou onglet cache : plus d'attente entre les cartes) */
function bjAnimer(etapes, fin) { /* une carte par etape, l'une apres l'autre, sans bouton pendant ce temps */
  const b = bj; b.anime = true; let k = 0;
  const pas = () => { if (bj !== b) return; if (k < etapes.length) { etapes[k++](); if (modaleOuverte === 'blackjack') ouvrirBlackjack(); setTimeout(pas, bjVite() ? 0 : BJ_PAS); return; } b.anime = false; b.neuve = null; fin(); };
  pas();
}
function bjDonner() {
  if (bj && !bj.fini) return; const m = casinoMise; if (!peutMiser(m)) return; miser(m);
  bj = { mains: [{ c: [], mise: m, double: false }], i: 0, croupier: [], fini: false, anime: true, assurance: 0, agi: false, neuve: null }; compter('blackjack');
  const J = bj.mains[0];
  bjAnimer([() => bjPoser(J.c), () => bjPoser(bj.croupier), () => bjPoser(J.c)], () => { if (bjNaturel(J.c)) bjFin(); else ouvrirBlackjack(); }); /* (ton blackjack d'entree : le croupier tire sa deuxieme carte pour voir s'il en fait un aussi) */
}
const bjValeur = (k) => (['10', 'V', 'D', 'R'].includes(k.r) ? '10' : k.r);
const peutSeparer = () => { if (!bj || bj.fini || bj.anime || bj.mains.length >= 3) return false; const h = bj.mains[bj.i]; return h.c.length === 2 && !h.as && !h.double && bjValeur(h.c[0]) === bjValeur(h.c[1]); };
const bjAgit = () => !!(bj && !bj.fini && !bj.anime);
function bjSuivante() { /* la main jouee est finie : la suivante apres une separation (elle recoit sa deuxieme carte), sinon le croupier joue */
  if (bj.i < bj.mains.length - 1) { bj.i++; const h = bj.mains[bj.i];
    const apres = () => { if (h.as || bjTotal(h.c) >= 21) bjSuivante(); else ouvrirBlackjack(); };
    if (h.c.length < 2) bjAnimer([() => bjPoser(h.c)], apres); else apres(); return; }
  bjFin();
}
function bjTirer() { if (!bjAgit()) return; const h = bj.mains[bj.i]; if (h.as) return; bj.agi = true; bjAnimer([() => bjPoser(h.c)], () => { if (bjTotal(h.c) >= 21) bjSuivante(); else ouvrirBlackjack(); }); }
function bjRester() { if (!bjAgit()) return; bj.agi = true; bjSuivante(); }
function bjDoubler() { if (!bjAgit()) return; const h = bj.mains[bj.i]; if (h.c.length !== 2 || h.double || h.as || !peutMiser(h.mise)) return; bj.agi = true; miser(h.mise); h.mise *= 2; h.double = true; bjAnimer([() => bjPoser(h.c)], bjSuivante); }
function bjSeparer() {
  if (!peutSeparer()) return; const h = bj.mains[bj.i]; if (!peutMiser(h.mise)) return; bj.agi = true; miser(h.mise); const as = h.c[0].r === 'A';
  const a = { c: [h.c[0]], mise: h.mise, double: false, as }, z = { c: [h.c[1]], mise: h.mise, double: false, as }; bj.mains.splice(bj.i, 1, a, z);
  bjAnimer([() => bjPoser(a.c)], () => { if (as || bjTotal(a.c) >= 21) bjSuivante(); else ouvrirBlackjack(); });
}
function bjAssurer() {
  if (!bjAgit() || bj.agi || bj.assurance || bj.croupier[0].r !== 'A' || bj.mains.length !== 1) return; const a = Math.floor(bj.mains[0].mise / 2); if (!a || !peutMiser(a)) return;
  miser(a); bj.assurance = a; ouvrirBlackjack();
}
function bjFin() { /* le croupier joue : ses cartes une a une, puis le reglement */
  const b = bj; b.fini = true; b.anime = true; const seul = b.mains.length === 1, natJ = (m) => seul && bjNaturel(m.c);
  const vivantes = b.mains.some((m) => bjTotal(m.c) <= 21 && !natJ(m)), dixOuAs = ['A', '10', 'V', 'D', 'R'].includes(b.croupier[0].r);
  const doitTirer = () => (vivantes ? bjTotal(b.croupier) < 17 : b.croupier.length < 2 && ((natJ(b.mains[0]) && dixOuAs) || b.assurance > 0)); /* (tout le monde a saute : il ne tire que pour l'assurance ; contre ton blackjack, une carte s'il peut en faire un) */
  const pas = () => { if (bj !== b) return; if (doitTirer()) { bjPoser(b.croupier); if (modaleOuverte === 'blackjack') ouvrirBlackjack(); setTimeout(pas, bjVite() ? 0 : BJ_PAS + 150); return; } b.anime = false; b.neuve = null; bjRegler(); };
  if (modaleOuverte === 'blackjack') ouvrirBlackjack(); setTimeout(pas, bjVite() ? 0 : BJ_PAS);
}
function bjRegler() {
  const b = bj, seul = b.mains.length === 1, natC = bjNaturel(b.croupier), natJ = (m) => seul && bjNaturel(m.c), c = bjTotal(b.croupier); let gain = 0, mises = b.assurance; const L = [];
  b.mains.forEach((m) => { const j = bjTotal(m.c), nat = natJ(m); let g = 0, t; mises += m.mise;
    if (j > 21) t = 'tu dépasses 21 (' + j + ')';
    else if (nat && !natC) { g = Math.round(m.mise * 2.5); t = 'blackjack d\'entrée, payé 3 pour 2'; }
    else if (nat && natC) { g = m.mise; t = 'deux blackjacks, coup nul'; }
    else if (natC) t = 'blackjack du croupier';
    else if (c > 21 || j > c) { g = m.mise * 2; t = j + (c > 21 ? ', le croupier saute (' + c + ')' : ' contre ' + c); }
    else if (j === c) { g = m.mise; t = j + ' partout, coup nul'; }
    else t = j + ' contre ' + c;
    gain += g; L.push([g > m.mise ? 'gagnée' : g === m.mise ? 'nulle' : 'perdue', t]); });
  if (b.assurance) gain += natC ? b.assurance * 3 : 0;
  const net = gain - mises, titre = net > 0 ? (seul && natJ(b.mains[0]) && !natC ? 'Blackjack !' : 'Gagné !') : net === 0 ? 'Égalité' : 'Perdu...';
  const detail = (seul ? Maj(L[0][1]) : L.map(([r, t], k) => 'Main ' + (k + 1) + ' ' + r + ' (' + t + ')').join(' · ')) + (b.assurance ? (natC ? ' · Assurance payée 2 pour 1' : ' · Assurance perdue') : '');
  const html = titre + '<small>' + detail + (net > 0 ? ' : +' + fmt(net) + ' kamas (' + fmt(gain) + ' rendus)' : net < 0 && gain > 0 ? ' : ' + fmt(gain) + ' kamas rendus' : '') + '.</small>';
  payer(gain); if (gain > mises && typeof noteSucces === 'function') noteSucces('jeux', 'blackjack'); if (modaleOuverte === 'blackjack') ouvrirBlackjack({ gain: gain > mises ? gain : 0, html }); else toast('Blackjack : ' + titre.replace('...', '') + (net ? ' (' + (net > 0 ? '+' : '') + fmt(net) + ' kamas)' : '') + '.', net > 0 ? 'or' : '');
}

/* le pied commun des jeux : la mise, la mise maximale, la jauge des pertes du jour */
function piedMise(sansMise) {
  const max = miseMax(), p = perteJour(), pl = plafondPertes(); casinoMise = Math.max(10, Math.min(casinoMise, max));
  return '<div class="cas-mise">' + (sansMise ? '<span>mise max ' + fmt(max) + ' ' + KAMA + '</span>' : '<div class="m"><button class="btn discret" data-cas="moins">−</button><b>' + fmt(casinoMise) + ' ' + KAMA + '</b><button class="btn discret" data-cas="plus">+</button></div><span>max ' + fmt(max) + '</span>') +
    '<span title="Tout ce que tu as misé aujourd\'hui, moins tout ce que les jeux t\'ont rendu">Pertes du jour<span class="cas-dt"> (mises moins gains)</span> : ' + fmt(p) + ' / ' + fmt(pl) + '<div class="cas-jauge"><i style="width:' + Math.min(100, 100 * p / pl).toFixed(0) + '%"></i></div></span></div>';
}
/* les mises proposees par − et + (12/11/2026, la mise maximale a 50 000 : des paliers ronds, au lieu d'un pas fixe d'un dixieme) */
const MISES = [10, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 30000, 40000, 50000];
const miseVoisine = (m, plus) => { const L = MISES.filter((v) => v <= miseMax()); return plus ? (L.find((v) => v > m) || L[L.length - 1]) : (L.slice().reverse().find((v) => v < m) || L[0]); };

/* ---------- la machine a sous du Bouftou ---------- */
const SYMBOLES = [['couronne', 'jackpot', 1, 'Jackpots'], /* (05/11/2026 : une machine a sous doree a la place de la Couronne du Bouftou Royal, « j'ai cru qu'il avait gagne la coiffe Bouf legendaire », Mathieu ; l'id reste « couronne ») */ ['dragoeuf', 'drag-dore', 3, 'Dragoeufs'], ['kama', 'kama', 5, 'Kamas'], ['bouftou', 'bouftou', 7, 'Bouftous'], ['tofu', 'tofu', 9, 'Tofus']];
const PAIE = { dragoeuf: 20, kama: 8, bouftou: 5, tofu: 3 }; /* trois identiques ; deux identiques : la mise est rendue ; trois couronnes : le jackpot */
const tirerSymbole = () => { let r = Math.random() * 25; for (const s of SYMBOLES) { r -= s[2]; if (r < 0) return s[0]; } return 'tofu'; };
const icoSym = (id) => 'assets/icones/' + SYMBOLES.find((s) => s[0] === id)[1] + '.png?v=' + VERSION_MODELES;
function ouvrirMachine(res) {
  const c = etatCasino(), der = c.rouleaux || ['kama', 'bouftou', 'tofu'];
  ouvrirModale('machine', entete('La machine à sous du Bouftou') + '<div class="cas-borne"><div class="cas-bandeau">JACKPOT ' + fmt(c.jackpot) + ' ' + KAMA + '</div><div class="cas-rouleaux">' +
    der.map((id, i) => '<div class="cas-rouleau" id="rouleau' + i + '"><img src="' + icoSym(id) + '" alt=""></div>').join('') + '<div class="cas-ligne"></div></div><div class="cas-levier"></div></div>' +
    '<div class="cas-res' + (res && res.gain ? ' gagne' : '') + '" id="cas-res">' + (res ? res.html : '') + '</div>' +
    '<div class="hdv-section">Ce que ça rapporte (fois la mise)</div><div class="cas-gains">' + SYMBOLES.map(([id, ic, , nom]) => '<div><img src="' + icoSym(id) + '" alt="">×3 ' + nom + ' <b>' + (id === 'couronne' ? 'jackpot' : '×' + PAIE[id]) + '</b></div>').join('') + '<div>2 identiques <b>mise rendue</b></div></div>' +
    piedMise() + '<button class="btn kamas grand" data-cas="tirer" style="width:100%;margin-top:8px"' + (casinoTourne ? ' disabled' : '') + '>' + (casinoMise > S_.kamas ? 'Tirer le levier à crédit' : 'Tirer le levier') + '</button>');
}
function tirerMachine() {
  if (casinoTourne) return; const m = casinoMise; if (!peutMiser(m)) return;
  miser(m); const c = etatCasino(); c.jackpot += Math.round(m * 0.05);
  const r = [tirerSymbole(), tirerSymbole(), tirerSymbole()], n = {}; r.forEach((x) => { n[x] = (n[x] || 0) + 1; });
  let gain = 0, html;
  if (n.couronne === 3) { if (typeof noteSucces === 'function') noteSucces('x63'); gain = Math.max(m * 50, Math.round(c.jackpot * Math.min(1, m / miseMax()))); c.jackpot = Math.max(5000, c.jackpot - gain); html = 'JACKPOT !<small>3 Jackpots : +' + fmt(gain - m) + ' kamas (' + fmt(gain) + ' rendus)</small>'; }
  else { const t = Object.keys(n).find((k) => n[k] === 3), d = Object.keys(n).find((k) => n[k] === 2);
    if (t) { gain = m * PAIE[t]; html = 'Gagné !<small>3 ' + SYMBOLES.find((s) => s[0] === t)[3] + ' : +' + fmt(gain - m) + ' kamas (' + fmt(gain) + ' rendus)</small>'; }
    else if (d) { gain = m; html = 'Presque...<small>2 identiques : ta mise est rendue</small>'; }
    else html = 'Perdu<small>Retente ta chance !</small>'; }
  c.rouleaux = r; casinoTourne = true; ouvrirMachine();
  const els = [0, 1, 2].map((i) => $('rouleau' + i)), defile = setInterval(() => els.forEach((e, i) => { if (e && e.classList.contains('tourne')) e.firstChild.src = icoSym(SYMBOLES[Math.floor(Math.random() * 5)][0]); }), 80);
  els.forEach((e) => e && e.classList.add('tourne')); son('plouf');
  r.forEach((x, i) => setTimeout(() => { const e = $('rouleau' + i); if (e) { e.classList.remove('tourne'); e.firstChild.src = icoSym(x); } }, 650 + i * 380));
  setTimeout(() => { clearInterval(defile); casinoTourne = false; payer(gain); if (modaleOuverte === 'machine') ouvrirMachine({ gain, html }); else if (gain) toast('Machine à sous : +' + fmt(gain) + ' kamas', 'or'); }, 650 + 2 * 380 + 250);
}

/* ---------- la roulette rouge et noir ---------- */
const ORDRE_ROUE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const coulNum = (n) => (n === 0 ? '#2fae5a' : ROUGES.has(n) ? '#c8323e' : '#2a2630');
const fondRoue = 'conic-gradient(' + ORDRE_ROUE.map((n, i) => coulNum(n) + ' ' + (i * 360 / 37).toFixed(2) + 'deg ' + ((i + 1) * 360 / 37).toFixed(2) + 'deg').join(', ') + ')';
const totalParis = () => Object.values(casinoParis).reduce((a, b) => a + b, 0);
function ouvrirRoulette(res) {
  const jet = (k) => (casinoParis[k] ? '<span class="cas-jeton">' + (casinoParis[k] >= 1000 ? String(Math.round(casinoParis[k] / 100) / 10).replace('.', ',') + 'k' : casinoParis[k]) + '</span>' : ''); /* (30/12/2026 : « 1k » comme sur les jetons, « 1 000 » cachait la case d'a cote) */
  const nums = [3, 2, 1].map((r) => Array.from({ length: 12 }, (_, c) => { const n = c * 3 + r; return '<button data-cas="pari:n' + n + '" style="background:' + coulNum(n) + '">' + n + jet('n' + n) + '</button>'; }).join('')).join('');
  ouvrirModale('roulette', entete('La roulette') + '<div class="cas-roue-zone"><div style="position:relative"><div class="cas-roue" id="cas-roue" style="background:' + fondRoue + ';transform:rotate(' + casinoRoue + 'deg)"></div><div style="position:absolute;left:50%;top:-6px;margin-left:-7px;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid var(--bord)"></div></div>' +
    '<div style="flex:1"><div class="cas-res' + (res && res.gain ? ' gagne' : '') + '">' + (res ? res.html : 'Faites vos jeux !<small>Pose tes jetons puis lance la bille.</small>') + '</div><div style="font-size:.72rem;margin-top:6px">Mise posée : <span style="white-space:nowrap"><b>' + fmt(totalParis()) + '</b> / ' + fmt(miseMax()) + ' ' + KAMA + '</span></div></div></div>' +
    '<div class="cas-tapis"><div class="cas-paris"><button class="cas-pari r" data-cas="pari:rouge">Rouge<small>×2</small>' + jet('rouge') + '</button><button class="cas-pari n" data-cas="pari:noir">Noir<small>×2</small>' + jet('noir') + '</button><button class="cas-pari c" data-cas="pari:pair">Pair<small>×2</small>' + jet('pair') + '</button><button class="cas-pari c" data-cas="pari:impair">Impair<small>×2</small>' + jet('impair') + '</button></div>' +
    '<div class="cas-numeros"><button class="z" data-cas="pari:n0" style="background:#2fae5a">0' + jet('n0') + '</button>' + nums + '</div></div>' +
    '<div class="cas-jetons">' + [[10, '#5aa02c'], [50, '#3a95d1'], [100, '#c8323e'], [500, '#2a2630'], [1000, '#7a4fc9'], [5000, '#c9781f'], [10000, '#a8872a']].filter(([v]) => v <= miseMax()).map(([v, c]) => '<button data-cas="jeton:' + v + '" class="' + (casinoJeton === v ? 'sel' : '') + '" style="background:' + c + '">' + (v >= 1000 ? v / 1000 + 'k' : v) + '</button>').join('') + '<button class="btn discret" data-cas="effacer">Effacer</button></div>' +
    '<div class="cas-note" style="font-size:.7rem;text-align:center;margin-top:6px">Un numéro paie ×36. Sur le 0, la maison gagne les chances simples</div>' +
    piedMise(true) + '<button class="btn kamas grand" data-cas="bille" style="width:100%;margin-top:8px"' + (casinoTourne ? ' disabled' : '') + '>Lancer la bille</button>');
}
function lancerBille() {
  if (casinoTourne) return; const tot = totalParis(); if (!peutMiser(tot)) return;
  miser(tot); const n = Math.floor(Math.random() * 37), paris = casinoParis; casinoParis = {};
  let gain = 0; Object.entries(paris).forEach(([k, v]) => {
    if (k === 'rouge' && ROUGES.has(n)) gain += v * 2; else if (k === 'noir' && n && !ROUGES.has(n)) gain += v * 2;
    else if (k === 'pair' && n && n % 2 === 0) gain += v * 2; else if (k === 'impair' && n % 2 === 1) gain += v * 2; else if (k === 'n' + n) gain += v * 36; });
  const i = ORDRE_ROUE.indexOf(n), cible = -(i + 0.5) * 360 / 37; casinoRoue = casinoRoue - (casinoRoue % 360) - 360 * 5 + cible; casinoTourne = true;
  const html = '<span class="cas-numero" style="background:' + coulNum(n) + '">' + n + '</span><small>' + (n === 0 ? 'Le zéro vert' : (ROUGES.has(n) ? 'Rouge' : 'Noir') + ', ' + (n % 2 ? 'impair' : 'pair')) + (gain ? ' : ' + fmt(gain) + ' kamas rendus pour ' + fmt(tot) + ' misés, ' + (gain > tot ? '+' + fmt(gain - tot) + ' !' : gain === tot ? 'ni gagné ni perdu' : '−' + fmt(tot - gain)) : ' : perdu') + '</small>';
  ouvrirRoulette({ gain: 0, html: 'La bille roule...<small>&nbsp;</small>' }); son('plouf');
  const roue = $('cas-roue'); if (roue) { roue.style.transform = 'rotate(' + (casinoRoue + 360 * 5) + 'deg)'; requestAnimationFrame(() => { roue.style.transform = 'rotate(' + casinoRoue + 'deg)'; }); }
  setTimeout(() => { casinoTourne = false; payer(gain); if (gain > tot && typeof noteSucces === 'function') noteSucces('jeux', 'roulette'); if (modaleOuverte === 'roulette') ouvrirRoulette({ gain, html }); else toast('Roulette : ' + n + (gain ? ', ' + (gain >= tot ? '+' : '−') + fmt(Math.abs(gain - tot)) + ' kamas' : ', perdu'), gain > tot ? 'or' : ''); }, 3400);
}

/* ---------- la course de Dragodindes ---------- */
const DRAGOS = [{ id: 'DragoRousse', nom: 'Rousse', coul: '#c8642e', cote: 2.5, trait: 'rapide au départ' }, { id: 'DragoIndigo', nom: 'Indigo', coul: '#4a5aa8', cote: 3, trait: 'régulière' },
  { id: 'DragoEbene', nom: 'Ébène', coul: '#3a3440', cote: 4, trait: 'finit fort' }, { id: 'DragoDoree', nom: 'Dorée', coul: '#e8b84a', cote: 7.5, trait: 'imprévisible' }];
function ouvrirCourse(res) {
  ouvrirModale('course', entete('La course de Dragodindes') + (res ? '<div class="cas-res' + (res.gain ? ' gagne' : '') + '">' + res.html + '</div>' : '<p style="font-size:.78rem;font-weight:600;margin:0 0 6px">Choisis ta Dragodinde et ta mise : elles font un tour de la grande piste, et tu regardes l\'arrivée depuis la tribune.</p>') +
    DRAGOS.map((d, i) => '<div class="cas-coureur' + (casinoDrago === i ? ' sel' : '') + '"><span class="pastille" style="background:' + d.coul + '"></span><div><b>' + d.nom + '</b><br><span class="puce">' + d.trait + '</span></div><span class="cas-cote">×' + String(d.cote).replace('.', ',') + '</span><button class="btn ' + (casinoDrago === i ? '' : 'discret') + '" data-cas="drago:' + i + '">' + (casinoDrago === i ? '✓ Choisie' : 'Choisir') + '</button></div>').join('') +
    piedMise() + '<button class="btn kamas grand" data-cas="course" style="width:100%;margin-top:8px"' + (course ? ' disabled' : '') + '>Lancer la course</button>');
}
/* LA COURSE SUR LA GRANDE PISTE (07/11/2026 : « un vrai hippodrome, plus grand, et une course un peu plus longue », Mathieu) : un tour complet du stade,
   depart et arrivee sous le portique d'or, devant la tribune ; le gagnant boucle le tour en COURSE_TOUR s, chacun dans son couloir ; le perso regarde
   depuis le passage de la tribune, la camera cadre toute la piste */
const COURSE_TOUR = 14, COULOIRS = [-1.2, -0.4, 0.4, 1.2]; /* (14 s et non 22, quatre couloirs sur la piste de 3,4 m, 08/11/2026) */
function lancerCourse() {
  if (course || !ileCasino) return; const m = casinoMise; if (!peutMiser(m)) return;
  miser(m); fermerModale();
  const poids = DRAGOS.map((d) => 0.9 / d.cote), tot = poids.reduce((a, b) => a + b, 0); let r = Math.random() * tot, gagnant = 0; for (let i = 0; i < 4; i++) { r -= poids[i]; if (r < 0) { gagnant = i; break; } }
  const autres = [0, 1, 2, 3].filter((i) => i !== gagnant).sort(() => Math.random() - 0.5), temps = []; temps[gagnant] = COURSE_TOUR;
  autres.forEach((i, k) => { temps[i] = COURSE_TOUR + 0.6 + k * (0.7 + Math.random() * 1.1); });
  const meshes = DRAGOS.map((d) => { const g = cloner('course_' + d.id); scene.add(g); return g; });
  course = { t: -1.5, temps, gagnant, choix: casinoDrago, mise: m, meshes, fin: Math.max(...temps) + 1, alea: DRAGOS.map(() => Math.random() * 6) };
  course.zoom = zoom; zoom = 0.95; cadrer(); VISEE.set(CASINO.x + STADE_CASINO.cx, 0.6, CASINO.z + STADE_CASINO.cz - 0.5); placerCamera(); /* la camera cadre toute la piste */
  const [x, z, vx, vz] = SPOTS.tribune; aller(x, z, vx, vz, null);
  toast('À vos marques... Partez !', 'or'); majCourse(0);
}
function majCourse(dt) {
  if (!course) return; const c = course; c.t += dt;
  const S = STADE_CASINO, tour = 4 * S.a + 2 * Math.PI * S.R;
  c.meshes.forEach((g, i) => {
    const T_ = c.temps[i], t = Math.max(0, c.t), u = Math.min(1, t / T_);
    const f = u >= 1 ? 1 : Math.min(0.998, u + 0.03 * Math.sin(t * 0.9 + c.alea[i]) * u * (1 - u) * 4); /* (des remontees et des coups de mou, sans changer l'arrivee) */
    const p = stadePoint(S.a + f * tour), o = COULOIRS[i];
    g.position.set(CASINO.x + p.x + p.nx * o, CASINO.y + (u < 1 && c.t > 0 ? Math.abs(Math.sin(c.t * 13 + i)) * 0.18 : 0), CASINO.z + p.z + p.nz * o);
    g.rotation.y = Math.atan2(p.tx, p.tz);
  });
  if (c.t >= c.fin) {
    const d = DRAGOS[c.gagnant], gagne = c.choix === c.gagnant, gain = gagne ? Math.round(c.mise * DRAGOS[c.choix].cote) : 0;
    c.meshes.forEach((g) => scene.remove(g)); course = null; payer(gain); compter('courses'); if (gagne && typeof noteSucces === 'function') { noteSucces('courses'); noteSucces('jeux', 'course'); }
    zoom = c.zoom || 1; cadrer(); VISEE.set(paysanMesh.position.x, 0.6, paysanMesh.position.z); placerCamera();
    ouvrirCourse({ gain, html: (gagne ? 'Gagné !' : 'Perdu...') + '<small>' + d.nom + ' gagne la course' + (gagne ? ' : +' + fmt(gain - c.mise) + ' kamas (' + fmt(gain) + ' rendus)' : ', ta ' + DRAGOS[c.choix].nom + ' n\'a pas suffi') + '</small>' });
  }
}

/* ---------- le casino lui-meme : le bilan ---------- */
function ouvrirCasinoInfo(titre) {
  const c = etatCasino(), st = S_.stats || {};
  ouvrirModale('casino', entete(titre || 'Le Casino') + '<div class="art">' + ico('kama') + '<div><b>Ton bilan</b><div class="puces"><span class="puce">misé en tout : ' + fmt(st.casinoMises || 0) + '</span><span class="puce">gagné en tout : ' + fmt(st.casinoGains || 0) + '</span><span class="puce">courses : ' + (st.courses || 0) + '</span></div></div><div></div></div>' +
    '<div class="art">' + ico('jackpot') + '<div><b>Le jackpot : ' + fmt(c.jackpot) + ' kamas</b><div class="desc">Il grossit de 5 % de chaque mise à la machine à sous, et tombe avec 3 Jackpots.</div></div><div></div></div>' +
    '<div class="art">' + ico('cadenas') + '<div><b>Les règles de la maison</b><div class="desc">Mise maximale ' + fmt(miseMax()) + ' kamas. Pertes plafonnées à ' + fmt(plafondPertes()) + ' kamas par jour : aujourd\'hui ' + fmt(perteJour()) + '. Comme dans un vrai casino, la maison garde un petit avantage.</div></div><div></div></div>' + testsPatron());
}
function actionCasino(b) {
  const a = b.dataset.cas;
  if (a === 'moins' || a === 'plus') { casinoMise = miseVoisine(casinoMise, a === 'plus'); ({ machine: ouvrirMachine, course: ouvrirCourse, blackjack: ouvrirBlackjack })[modaleOuverte] && ({ machine: ouvrirMachine, course: ouvrirCourse, blackjack: ouvrirBlackjack })[modaleOuverte](); }
  else if (a === 'tirer') tirerMachine();
  else if (a.startsWith('jeton:')) { casinoJeton = +a.slice(6); ouvrirRoulette(); }
  else if (a.startsWith('pari:')) { if (casinoTourne) return; const k = a.slice(5); if (totalParis() + casinoJeton > miseMax()) { toast('Mise maximale : ' + fmt(miseMax()) + ' kamas par lancer.'); return; } casinoParis[k] = (casinoParis[k] || 0) + casinoJeton; ouvrirRoulette(); }
  else if (a === 'effacer') { if (casinoTourne) return; casinoParis = {}; ouvrirRoulette(); }
  else if (a === 'bille') lancerBille();
  else if (a.startsWith('drago:')) { casinoDrago = +a.slice(6); ouvrirCourse(); }
  else if (a === 'bj:donner') bjDonner(); else if (a === 'bj:tirer') bjTirer(); else if (a === 'bj:rester') bjRester(); else if (a === 'bj:doubler') bjDoubler(); else if (a === 'bj:separer') bjSeparer(); else if (a === 'bj:assurer') bjAssurer();
  else if (a.startsWith('bar:c')) commanderCocktail(+a.slice(5));
  else if (a.startsWith('salle:')) { const j = a.slice(6); if (j === 'machine') ouvrirMachine(); else if (j === 'roulette') ouvrirRoulette(); else ouvrirCasinoInfo(); }
  else if (a === 'course') lancerCourse();
  else if (a.startsWith('pk:')) actionPoker(a.slice(3)); else if (a.startsWith('patron:')) actionPatron(a.slice(7)); /* (le poker et la porte du patron, 29b-casino-patron.js) */
}


/* LE CASINO AU CLAVIER (19/12/2026, « sur l'ile du casino on peut pas se deplacer avec les deplacements que la personne a, comme le ZQSD », puis « Gladiios doit faire
   les deplacements a la souris alors qu'il est en ZQSD », Mathieu) : sur l'ile, dans le palais et dans le bureau du patron, les touches de marche du joueur
   (24d-clavier.js) le font marcher droit devant, avec les memes obstacles que les clics (libreCasino, libreSalle, libreBureau) ; il glisse le long d'un
   obstacle plutot que de s'arreter net. La touche « agir » ouvre le jeu, le comptoir ou la porte le plus proche (a 2,2 de lui au plus). La souris marche toujours. */
let casinoPas = null;
function casinoClavier(d) { if (!d) { casinoPas = null; return; }
  const a = angleCam, drx = Math.sin(a), drz = -Math.cos(a), avx = -Math.cos(a), avz = -Math.sin(a), n = Math.hypot(d.x, d.y) || 1, vx = d.x / n, vy = d.y / n;
  casinoPas = { x: drx * vx - avx * vy, z: drz * vx - avz * vy, t: performance.now() }; if (casinoMarche) casinoMarche = null; }
const libreLieuCasino = (x, z) => (casinoBureau ? libreBureau(x, z) : casinoDedans ? libreSalle(x, z) : libreCasino(x, z));
function pasCasino(dt) { const u = paysanMesh.userData, P = paysanMesh.position, O = origineCasino(), v = vitesse() * dt, ici = libreLieuCasino(P.x - O.x, P.z - O.z);
  u.angle = Math.atan2(casinoPas.x, casinoPas.z);
  for (const r of [0, 0.6, -0.6, 1.1, -1.1]) { const cs = Math.cos(r), sn = Math.sin(r), dx = casinoPas.x * cs - casinoPas.z * sn, dz = casinoPas.x * sn + casinoPas.z * cs, k = r === 0 ? 1 : Math.cos(r), nx = P.x + dx * v * k, nz = P.z + dz * v * k;
    if (libreLieuCasino(nx - O.x, nz - O.z) || !ici) { P.x = nx; P.z = nz; u.pas = (u.pas || 0) + v * k * 4.6; animerPas(u, dt, 1); return true; } }   /* (!ici : coince dans le decor, il peut en sortir) */
  animerPas(u, dt, 0); return false; }
function agirCasino() { if (course || casinoBureau) return false; const O = origineCasino(), px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z, L = [];
  if (casinoDedans) { Object.entries(SALLE_PLACES).forEach(([j, q]) => L.push([q[0], q[1], () => { const u = paysanMesh.userData; u.angle = Math.atan2(q[2] - q[0], q[3] - q[1]); ouvrirJeuSalle(j); }])); MACHINES_SALLE.forEach((z) => L.push([-10.7, z, () => { paysanMesh.userData.angle = -Math.PI / 2; ouvrirJeuSalle('machine'); }])); }
  else { Object.entries(SPOTS).forEach(([j, q]) => { if (j !== 'tribune') L.push([q[0], q[1], () => { paysanMesh.userData.angle = Math.atan2(q[2] - q[0], q[3] - q[1]); ouvrirJeu(j); }]); }); if (Math.hypot(px, pz) < 7.2) L.push([px, pz, () => ouvrirJeu('fontaine')]); }
  let b = null, bd = 2.2; L.forEach((e) => { const d = Math.hypot(e[0] - px, e[1] - pz); if (d < bd) { bd = d; b = e; } }); if (!b) return false; casinoPas = null; casinoMarche = null; b[2](); return true; }
