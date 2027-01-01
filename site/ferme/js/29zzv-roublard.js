'use strict';
/* LE ROUBLARD (13/12/2026, « fais en sorte que la classe existe », « je veux de la qualité de fou », « fais attention aux triangles », Mathieu) : la 4e classe, un
   raton laveur au gros flingue a barillet, a l'essai en local seulement (TEST : localhost et ?test=1) ; hors local rien de ce fichier ne s'active.
   Kit choisi par Mathieu au formulaire du 13/12/2026 :
   - attaque : 4 cases, chaque balle explose : la cible prend tout, les monstres colles autour 40 % ;
   - sort, TIR EN EVENTAIL : il vide son barillet, 6 balles l'une apres l'autre dans un cone devant lui ;
   - passif, BARILLET VIDE : une fois les 6 balles tirees, il pose une bombe au sol qui explose 4 s plus tard, 1,25 fois ses degats sur 1 case ;
   - ultis : zone, BOMBE A RETARDEMENT (lancee la ou on vise, 2 s de meche, 3 fois les degats) ; gel, GRENADE DE GIVRE ; mono, BALLE INCENDIAIRE (la cible brule).
   Les effets reprennent la boite a outils du jeu (22b-effets.js : particules en un seul appel de dessin, ondes, flash de lumiere, secousse, arret sur image ;
   29w-juice-cra.js : flash du monstre, recul) et la recette des « tirs qui claquent » (IDEES-JUICE.md) : le flingue recule, flash a la bouche sur la meme image
   que le coup, la balle s'etire et laisse une trainee, l'impact flashe, ecrase et repousse, rien ne va tout droit. Aucun maillage lourd : la balle et la bombe
   sont des formes simples, partagees, tout le reste est fait de particules. Le modele du raton et son flingue : traces/perso-v2/essai-raton.js. */
const ROUB = { actif: (typeof TEST !== 'undefined' && !!TEST) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || (typeof AP_ICI !== 'undefined' && AP_ICI),   /* (AP_ICI, 14/12/2026 : sur le compte de Mathieu, hors mode test, on peut creer un perso Roublard, 02-donnees.js) */   /* (13/12 : aussi sans ?test=1 sur le PC, « mets-moi tout en mode test classique », Mathieu ; jamais en ligne) */
  portee: 4 * S, eclat: 1.3, partEclat: 0.4, vol: 0.2, disperse: 0.06,           /* (eclat : le rayon ou les monstres colles a la cible prennent partEclat) */
  son: 'F',   /* (F : les enregistrements CC0, assets/sons/, 13/12/2026 ; A, B, C : les synthetises) */                                                                         /* (le jeu de sons du tir et des explosions : A, B cinema ou C arcade, 15-sons.js) */
  agi: 0.5,                                                                         /* (13/12/2026, Mathieu : « dans son passif un malus sur l'agilite : l'agilite des equipements etc. divisee par deux ; gros degats en zone mais moins souvent ») */
  barillet: 6, bombe: { meche: 3, part: 1.25, rayon: 1 * S, declic: 0.6 * S, arme: 0.1 },   /* (17/12/2026 : une mine sous la cible, elle saute des qu'un monstre marche dessus ou au bout de meche s) */                     /* (le passif : apres 6 balles, la bombe au sol) */
  eventail: { balles: 6, ouv: 0.42, portee: 5 * S, ecart: 0.06, part: 0.75, recharge: 12 },   /* (20/12/2026 : 0,75 fois ses degats par balle, 1 avant, « le sort est vraiment tres fort », Mathieu) */
  ulti: { zone: { meche: 2, rayon: 2.8, part: 2.5 },   /* (20/12/2026, « c'est un peu trop fort que ca colle », Mathieu, au formulaire : « Colle affaiblie » : ralentis de 60 % dans le cercle au lieu de colles, 2,5 fois ses degats au lieu de 3) */ gel: { rayon: 3, part: 1, lent: 5 }, mono: { part: 3, brule: 4, partBrule: 0.5 } } };

function brancherRoublard() {   /* (13/12/2026 : tout le Roublard ; au chargement en local, a l'entree du mode test en ligne sur le compte de Mathieu, plus bas) */
/* ---------- la classe : ses chiffres, ses textes (STATS_CLASSE.roub n'est pas enumerable : la force de reference de l'ile ne la compte pas, 21-combat.js forceRefIle) ---------- */
Object.defineProperty(STATS_CLASSE, 'roub', { value: { pv: (l) => 80 + 16 * l, deg: (l) => Math.round(10 + 2.5 * l), cadence: 0.9, portee: ROUB.portee } /* (13/12/2026 : degats ramenes a 2,5 par niveau apres le malus d'Agilite, Mathieu ; au formulaire, apres le banc des 4 classes ou il etait le plus faible, Mathieu : « degats 10 + 3 par niveau et PV 80 + 16 par niveau » ; 62 + 13 et 8 + 1,9 avant) */, enumerable: false, configurable: true });
Object.defineProperty(ARMES, 'roub', { value: ['flingue', 'Flingue'], enumerable: false, configurable: true });
CLASSES.push({ id: 'roub', nom: 'Roublard', ico: '💣', desc: 'Tire au flingue (4 cases) des balles qui explosent : les monstres collés à sa cible prennent aussi des dégâts. Après six balles, il lance une mine sous sa cible. Son Tir en éventail vide son barillet devant lui.', sort: 'Tir en éventail', tunique: '#d9762e',
  role: 'À distance, en zone', niveau: ['Moyen', 'moyen'], rang: 2, lignes: ['Tire de près et fait exploser les groupes.', 'Une mine sous sa cible tous les six coups.'], sortTxt: 'six balles en éventail, qui vident son barillet.', essai: true });
if (typeof COUL_CLASSE !== 'undefined') COUL_CLASSE.roub = COUL_CLASSE.cra && Array.isArray(COUL_CLASSE.cra) ? ['#c25a1e', '#ffc27a'] : '#d9762e';   /* (13/12 : la 2e couleur, claire comme celle des autres classes, ecrit la classe sur la carte des parties) */
SORTS.roub = [['Flingue', 'À distance (' + Math.round(ROUB.portee / S) + ' cases), une balle qui explose sur le monstre ciblé : les monstres collés à lui prennent ' + Math.round(ROUB.partEclat * 100) + ' % des dégâts.'], ['Tir en éventail', 'Tu vises un cône devant lui : il vide son barillet, ' + ROUB.eventail.balles + ' balles qui touchent chacune le premier monstre sur leur ligne, ' + String(ROUB.eventail.part).replace('.', ',') + ' fois tes dégâts (jusqu\'à ' + Math.round(ROUB.eventail.portee / S) + ' cases). Recharge ' + ROUB.eventail.recharge + ' s.']];   /* (le meme format que les autres classes, 25-interface.js : [attaque, sort]) */
/* (20/12/2026, « le malus de vitesse d'attaque / agilite, on veut toujours pas l'afficher dans le passif ? », Mathieu : le malus dit clairement, avec ce qu'il coute au perso) */
window.gachetteRoub = () => { let txt = 'Gâchette lourde (malus) : son Agilité compte pour moitié (équipement, pots, bonus), et c\'est elle qui fait tirer plus vite : il tire moins souvent, mais de gros dégâts en zone';
  try { const agi = caracs().agilite || 0, brute = Math.round(agi / ROUB.agi), k = typeof AGI_VITESSE === 'number' ? AGI_VITESSE : 1, perte = Math.round((1 - (1 + k * agi / 100) / (1 + k * brute / 100)) * 100);
    if (brute > 0 && perte > 0) txt += '. Toi : ' + brute + ' d\'Agilité, il en compte ' + agi + ', soit ' + perte + ' % de tirs en moins'; } catch (e) { /* rien */ }
  return txt; };
window.enBrefRoub = () => ({ passif: [gachetteRoub(), 'Barillet vide : après ' + ROUB.barillet + ' balles, il lance une mine sous sa cible, qui saute dès qu\'un monstre marche dessus (ou au bout de ' + ROUB.bombe.meche + ' s) : ' + String(ROUB.bombe.part).replace('.', ',') + ' fois ses dégâts à 1 case autour', 'Balles explosives : les monstres collés à sa cible prennent ' + Math.round(ROUB.partEclat * 100) + ' % des dégâts'],
  sort: 'Tir en éventail : ' + ROUB.eventail.balles + ' balles dans un cône devant lui, chacune touche le premier monstre sur sa ligne', passifSort: 'les ' + ROUB.eventail.balles + ' balles vident son barillet : la mine part aussitôt' });
window.bilanRoub = () => { const R = progressionClasse('roub'), C = progressionClasse('cra'); return 'Le Roublard frappe plus fort que le Cra (' + R.degMax + ' contre ' + C.degMax + '), de moins loin (' + Math.round(ROUB.portee / S) + ' cases) et en zone : chaque balle touche à ' + Math.round(ROUB.partEclat * 100) + ' % les monstres collés à sa cible, et toutes les ' + ROUB.barillet + ' balles une bombe au sol explose sur une case autour. En échange, son Agilité compte pour moitié : il tire moins souvent que les autres.'; };   /* (le comparatif des classes a la creation, 21-combat.js) */
window.passifsRoub = () => [['Gâchette lourde (malus)', 'son Agilité compte pour moitié : il tire moins vite'], ['Barillet vide', 'après ' + ROUB.barillet + ' balles, une mine sous sa cible (' + String(ROUB.bombe.part).replace('.', ',') + ' fois ses dégâts, 1 case)'], ['Balles explosives', 'les monstres collés à sa cible prennent ' + Math.round(ROUB.partEclat * 100) + ' %']];
/* (19/12/2026, Mathieu : « fais en sorte qu'on la jette sur l'ennemi le plus proche, et qu'un ennemi reste collé pas directement dans la zone globale mais dans un rayon plus petit » :
   portee, le monstre le plus proche a qui on la lance (sinon a ses pieds) ; colle, le rayon de la glu, plus petit que celui de l'explosion) */
ULTIS.zone.nom.roub = 'Bombe à retardement'; ULTIS.gel.nom.roub = 'Grenade de givre'; ULTIS.mono.nom.roub = 'Balle incendiaire';
window.DESC_ULTIS_ROUB = { zone: 'Il lance une grosse bombe là où tu vises (d\'elle-même, sur le monstre le plus proche) : pendant ses ' + ROUB.ulti.zone.meche + ' s de mèche, les monstres dans son cercle sont ralentis (60 % de vitesse en moins, ils frappent deux fois moins vite), puis elle explose sur tous à ' + String(ROUB.ulti.zone.rayon / S).replace('.', ',') + ' case, ' + String(ROUB.ulti.zone.part).replace('.', ',') + ' fois son attaque.', gel: 'Une grenade de givre là où tu vises : petits dégâts autour, et tous les monstres touchés sont ralentis pendant ' + ROUB.ulti.gel.lent + ' s : ils marchent bien plus lentement et frappent deux fois moins vite.', mono: 'Une balle incendiaire sur un seul monstre : trois fois son attaque à l\'impact, puis il brûle ' + ROUB.ulti.mono.brule + ' s (deux fois son attaque de plus) : de quoi entamer sérieusement un boss.' };
if (typeof NOMS_SORT !== 'undefined') NOMS_SORT.roub = 'Tir en éventail';
/* GACHETTE LOURDE (13/12/2026) : l'Agilite du Roublard (equipement, pots, bonus) compte pour moitie ; elle donne la vitesse d'attaque (statsPerso, 21-combat.js) */
{ const caracsR = caracs; caracs = function () { const t = caracsR.apply(this, arguments); try { if (t && classeDe() === 'roub') t.agilite = Math.round((t.agilite || 0) * ROUB.agi); } catch (e) { /* rien */ } return t; }; }
/* LES ARMES DU ROUBLARD (13/12/2026, « on peut pas changer d'item sur raccon », Mathieu) : un flingue par panoplie, aux chiffres de l'arc du Cra de la meme
   panoplie (meme profil a distance), rares comprises ; les legendaires aussi, au pouvoir de l'arc tant que le Roublard n'a pas les siens. Chaque flingue a son
   modele (blender/roublard-flingues.py) et son icone (assets/icones/arme-flingue-<theme>.png) ; le raton tient celui de l'arme portee (essai-raton.js). */
const LEG_FLINGUE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };   /* (le theme du flingue de chaque legendaire, comme essai-raton.js) */
const iconeFlingue = (id) => { const b = id.replace(/-rare$/, ''); let m = /^arme-flingue-(.+)$/.exec(b); if (m) return 'arme-flingue-' + m[1]; m = /^leg-(.+)-flingue$/.exec(b); return m && LEG_FLINGUE[m[1]] ? 'arme-flingue-' + LEG_FLINGUE[m[1]] : 'arme-flingue'; };   /* (13/12 : une icone par flingue, blender/icone-flingue.py) */
Object.keys(OBJETS).filter((k) => /^arme-arc-/.test(k) || /^leg-.+-arc$/.test(k)).forEach((k) => { const o = OBJETS[k], id = k.replace(/^arme-arc-/, 'arme-flingue-').replace(/-arc$/, '-flingue');
  if (OBJETS[id]) return; OBJETS[id] = Object.assign({}, o, { id, classe: 'roub', type: o.type ? 'flingue' : o.type, icone: iconeFlingue(id), visuel: undefined, cale: undefined, stats: Object.assign({}, o.stats),
    nom: o.nom.replace(/^Arc\b/, 'Flingue').replace(/\bArc\b/, 'Flingue'), base: o.base ? o.base.replace(/^arme-arc-/, 'arme-flingue-').replace(/-arc$/, '-flingue') : o.base }); });
/* les noms de classe des autres fenetres (contacts, signalements, combat a plusieurs) */
if (typeof CLASSES_CONTACT !== 'undefined') CLASSES_CONTACT.roub = 'Roublard';
if (typeof BUGS_CLASSES !== 'undefined') BUGS_CLASSES.roub = 'Roublard';
if (typeof COUL_MULTI !== 'undefined') COUL_MULTI.roub = '#ff8a2e';
/* LE ROUBLARD SUR L'ECRAN DES PARTIES (13/12/2026, « que la classe apparaitra bien en fiche, les icones, sur le launcher », Mathieu) : portraitDePartie dessine
   l'ancien perso (paysan), qui n'a pas de raton. Une partie de Roublard prend la photo du raton faite en jeu (essai-commun.js la garde dans ce navigateur,
   ferme-portraits-refaits, une par coiffe et cape), sinon son portrait a l'echelle des cartes (assets/icones/heros-roub.png, blender/portrait-raton.py) */
const portraitRoub = (e) => { const f = e.perso.sexe === 'f', eq = e.equip || {};
  try { const L = JSON.parse(localStorage.getItem('ferme-portraits-refaits') || '{}'), k = (f ? 'ratonF' : 'raton') + '|' + (eq.coiffe || '') + '|' + (eq.cape || '') + '|'; if (L[k]) return L[k]; } catch (er) { /* rien */ }
  return 'assets/icones/heros-' + (f ? 'feminin-' : '') + 'roub.png'; };
window.portraitRoub = portraitRoub;   /* (lu par portraitDePartie, 30-boucle.js, et lnPortraitGarde, 05b-lanceur.js : l'accueil s'ouvre avant que ce fichier puisse les envelopper) */

/* (les sons du Roublard, flingue, boum, meche : dans le moteur des sons, 15-sons.js, ses briques y sont privees) */
/* ---------- la boite a outils du Roublard ---------- */
const sol = (x, z) => { const c = caseIci(x, z); return c ? posCase(c).y : solA(x, z); };
/* LE RATON DU PERSO QUI AGIT (14/12/2026, le labo a plusieurs) : le sien, ou, pendant le rejeu d'un coequipier Roublard (29zs), celui de son avatar (paysanMesh est
   alors l'avatar) ; essai-raton.js le range dans userData.raton du perso qu'il suit */
const ratonIci = () => { const P = typeof paysanMesh !== 'undefined' && paysanMesh; return (P && P.userData && P.userData.raton) || null; };
const canonIci = () => { const R = ratonIci(); return R && R.P_ ? R.P_.canon : null; };
const bouche = () => { const R = ratonIci(), c = canonIci(); if (c && c.visible && c.userData.bouche) { if (R.G) { if (R.local && window.__suivi) window.__suivi(R.G, paysanMesh); R.G.updateMatrixWorld(true); } return c.localToWorld(c.userData.bouche.clone()); }   /* (13/12, « les balles partent pas toujours du canon », Mathieu : le raton et ses os remis a jour avant de lire la bouche, sinon une image de retard) */
  const p = paysanMesh.position, a = paysanMesh.rotation.y; return new T.Vector3(p.x + Math.sin(a) * 0.55 + Math.cos(a) * 0.2, p.y + 0.95, p.z + Math.cos(a) * 0.55 - Math.sin(a) * 0.2); };
const axeCanon = (de, vers) => { const c = canonIci(); if (c && c.visible) return new T.Vector3(0, 0, 1).transformDirection(c.matrixWorld); return vers.clone().sub(de).normalize(); };
/* (26/12/2026, « Oui, le Roublard », Mathieu) ses effets dessines : 29zzzzz-roub-dessine.js range ses dessins dans ROUB_DESSIN ; sans lui (ou hors du compte de Mathieu), les effets d'ici. Rien d'autre ne change */
const dessin = (n) => (typeof feuDessineIci === 'function' && window.ROUB_DESSIN && feuDessineIci() && ROUB_DESSIN[n]) || null;
/* la balle : une cartouche rouge au coeur orange, deux maillages partages (jamais recrees) */
const GEO_BALLE = new T.SphereGeometry(1, 10, 6), MAT_BALLE = new T.MeshBasicMaterial({ color: '#c8321e' }), MAT_LUEUR = new T.MeshBasicMaterial({ color: '#ffb14a', transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending });
partager(GEO_BALLE, MAT_BALLE, MAT_LUEUR);
function balleMesh(gros) { const g = new T.Group(), c = new T.Mesh(GEO_BALLE, MAT_BALLE), l = new T.Mesh(GEO_BALLE, MAT_LUEUR); c.scale.set(0.075, 0.075, 0.15); l.scale.set(0.13, 0.13, 0.24);   /* (13/12 : vue de la hauteur du jeu, 0,055 ne se voyait pas) */ g.add(l, c); if (gros) g.scale.setScalar(1.6); g.traverse((o) => { o.raycast = () => {}; }); return g; }
/* le depart du coup : flash a la bouche (en etoile, tourne vers la camera), gerbe d'etincelles vers l'avant, anneau d'air, petite fumee, lumiere, recul du flingue */
function departCoup(de, dir, o) {
  const fort = !!(o && o.fort), feu = o && o.feu, gel = o && o.gel, c1 = gel ? '#bfe6ff' : feu ? '#ffcf3e' : '#ffe9a8', c2 = gel ? '#5fb4ef' : '#ff8a2e';
  { const D = dessin('depart'); if (D) { D(de, dir, o || {}); flashLumiere(de.x, de.y, de.z, gel ? '#9fd8ff' : '#ffb24a', fort ? 0.8 : 0.45, 4, 0.12); reculFlingue(fort ? 1.6 : 1); return; } }
  emettre(FX_LUM, 1, { x: de.x, y: de.y, z: de.z, vie: [0.06, 0.07], taille: [fort ? 1.3 : 0.85, fort ? 1.8 : 1.2], c: ['#ffffff', c1], a: 1, entree: 0.01 });
  emettre(FX_LUM, 3, { x: de.x + dir.x * 0.12, y: de.y + dir.y * 0.12, z: de.z + dir.z * 0.12, v: [dir.x * 6, dir.y * 6, dir.z * 6], dv: 0.8, vie: [0.05, 0.08], taille: [fort ? 0.7 : 0.45, 0.1], c: [c1, c2], a: 0.95, frein: 8, etire: 0.03 });
  emettre(FX_VIF, fort ? 9 : 5, { x: de.x, y: de.y, z: de.z, v: [dir.x * 7, dir.y * 7 + 0.6, dir.z * 7], dv: 2.5, disperse: 0.3, vie: [0.1, 0.22], taille: [0.06, 0.015], c: ['#ffffff', c1, c2], grav: 6, frein: 4, etire: 0.05 });
  emettre(FX_FUM, fort ? 4 : 2, { x: de.x + dir.x * 0.15, y: de.y, z: de.z + dir.z * 0.15, v: [dir.x * 1.2, 0.5, dir.z * 1.2], dv: 0.3, vie: [0.4, 0.7], taille: [0.14, fort ? 0.6 : 0.42], c: ['#cfc6bc', '#8f8780'], a: 0.42, frein: 2, vrot: 1.2, entree: 0.1 });
  if (typeof anneauSouffle === 'function') anneauSouffle(de.clone().addScaledVector(dir, 0.18), dir, 0.04, fort ? 0.4 : 0.28, 0.12, '#fff1c0', 0.7);
  flashLumiere(de.x, de.y, de.z, gel ? '#9fd8ff' : '#ffb24a', fort ? 2.5 : 1.4, 4, 0.12);
  reculFlingue(fort ? 1.6 : 1);
}
window.reculFlingueEssai = (f) => reculFlingue(f);
function reculFlingue(f) { const c = canonIci(); if (!c || !c.userData.q0) return; const q0 = c.userData.q0.clone(), p0 = (c.userData.p0 || (c.userData.p0 = c.position.clone())).clone(); let t = 0;   /* (14/12/2026, « plus on utilise notre arme plus elle se decale », Mathieu : la place de depart etait prise au debut de chaque recul, donc deja reculee quand deux tirs se suivaient ; c'est maintenant sa place dans la main, gardee une fois) */
  effets.push((dt) => { t += dt / 0.16; const k = Math.min(1, t), a = (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8) * f; c.quaternion.copy(q0); c.rotateX(-0.35 * a); c.position.copy(p0).add(new T.Vector3(0, 0, -0.18 * a)); if (k >= 1) { c.quaternion.copy(q0); c.position.copy(p0); return true; } }); }
/* l'eclat de la balle a l'impact : flash, etoile, une petite boule de feu, des etincelles en arcs dans le sens du tir, l'onde au sol, une brulure */
function eclatBalle(p, dir, o) {
  const gros = !!(o && o.gros), ys = sol(p.x, p.z);
  { const D = dessin('eclat'); if (D) { D(p, dir, o || {}, ys); flashLumiere(p.x, p.y + 0.3, p.z, '#ff8a2e', gros ? 0.5 : 0.3, 4, 0.16); return; } }
  etoileImpact(p, gros ? 0.95 : 0.62, '#ff8a2e');
  emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.1, 0.12], taille: [gros ? 1.6 : 1.1, gros ? 2.4 : 1.6], c: ['#fff6d0', '#ff9a2e'], a: 0.85, entree: 0.01 });
  emettre(FX_VIF, gros ? 16 : 10, { x: p.x, y: p.y, z: p.z, r: 0.1, dv: 1.6, haut: true, vie: [0.25, 0.42], taille: [gros ? 0.34 : 0.24, 0.08], c: ['#fff6c8', '#ffb02e', '#e8541e', '#5a2a16'], a: 0.95, frein: 3.5, grav: -1.5 });
  emettre(FX_VIF, gros ? 14 : 9, { x: p.x, y: p.y, z: p.z, v: [dir.x * 4.5, 2.2, dir.z * 4.5], dv: 3.5, disperse: 0.4, vie: [0.25, 0.5], taille: [0.07, 0.02], c: ['#ffffff', '#ffd36a', '#ff7a1e'], grav: 11, frein: 1.5, etire: 0.04, sol: ys + 0.03, rebond: 0.35 });
  emettre(FX_FUM, gros ? 4 : 2, { x: p.x, y: p.y + 0.1, z: p.z, r: 0.15, v: [0, 0.9, 0], dv: 0.4, vie: [0.6, 1], taille: [0.3, gros ? 0.9 : 0.65], c: ['#5a4a40', '#9a908a'], a: 0.45, frein: 1.5, vrot: 1, entree: 0.15 });
  onde(p.x, ys, p.z, gros ? 1.8 : 1.25, '#ff8a2e', 0.3, 0.8); flashLumiere(p.x, p.y + 0.3, p.z, '#ff8a2e', gros ? 1.6 : 1, 4, 0.16);
  if (gros && typeof brulure === 'function') brulure(p.x, ys, p.z, 0.6);
}
/* une explosion de bombe, en couches, dans l'ordre : eclair blanc tres court, coeur jaune qui gonfle, boule de feu orange puis rouge, deux ondes au sol, debris
   et mottes en arcs, etincelles, poussiere, champignon de fumee qui reste ; secousse et arret sur image a la taille de la bombe. f : la taille (1 : la bombe du passif) */
function explosion(x, y, z, f) {
  { const D = dessin('explosion'); if (D) { D(x, y, z, f); flashLumiere(x, y + 1, z, '#ff9a3a', 0.45 + 0.2 * f, 5 + 2 * f, 0.35); secousse(0.06 + 0.1 * f, 0.18 + 0.16 * f); if (typeof arretImage === 'function') arretImage(0.03 + 0.025 * f); son('boum', f > 1.3 ? 'gros' : undefined, 0, typeof hasardCents === 'function' ? hasardCents(60) : 0); return; } }
  emettre(FX_LUM, 1, { x, y: y + 0.5 * f, z, vie: [0.05, 0.06], taille: [2.2 * f, 3 * f], c: ['#fff6d0', '#ffb02e'], a: 0.75, entree: 0.005 });   /* (13/12 : 4,5 f en blanc pur, l'arene claire virait au blanc) */
  bouleFeu(x, y + 0.45 * f, z, 1.05 * f);
  emettre(FX_VIF, Math.round(14 * f), { x, y: y + 0.35 * f, z, r: 0.35 * f, dv: 3 * f, haut: true, vie: [0.3, 0.55], taille: [0.55 * f, 0.15 * f], c: ['#ffd04a', '#ff6a1e', '#c22a10', '#3a1206'], a: 1, frein: 3.2, grav: -1 });   /* (des flammes en couleur pleine : elles restent orange sur un sol clair) */
  emettre(FX_VIF, Math.round(10 * f), { x, y: y + 0.4 * f, z, r: 0.5 * f, dv: 2.2 * f, haut: true, vie: [0.45, 0.8], taille: [0.75 * f, 0.25 * f], c: ['#fff6c8', '#ffb02e', '#e8541e', '#3a1e14'], a: 0.95, frein: 3, grav: -1.8 });
  onde(x, y, z, 1.4 * f + 0.4, '#ffc24a', 0.25, 0.7); onde(x, y, z, 2.2 * f + 0.6, '#ff6a1e', 0.5, 0.7);
  emettre(FX_VIF, Math.round(18 * f), { x, y: y + 0.3, z, r: 0.3, dv: 7 * f, haut: true, vie: [0.4, 0.9], taille: [0.08, 0.02], c: ['#ffffff', '#ffd36a', '#ff7a1e'], grav: 10, frein: 1.2, etire: 0.035, sol: y + 0.03, rebond: 0.3 });
  if (typeof mottes === 'function') mottes(x, y, z, Math.round(6 * f), 0.9 * f + 0.3);
  if (typeof poussiere === 'function') poussiere(x, y, z, Math.round(8 * f), 1.1 * f, '#b8a68a');
  emettre(FX_FUM, Math.round(7 * f), { x, y: y + 0.9 * f, z, r: 0.4 * f, v: [0, 1.6 * f, 0], dv: 0.6, vie: [1.4, 2.2], taille: [0.8 * f, 2.2 * f], c: ['#2a201c', '#4a403a', '#7a706a'], a: 0.72, frein: 1.2, vrot: 0.8, entree: 0.12 });
  if (typeof solFendu === 'function') solFendu(x, y, z, 1.1 * f, true); if (typeof brulure === 'function') brulure(x, y, z, 0.9 * f);
  flashLumiere(x, y + 1, z, '#ff9a3a', 1.4 + 0.7 * f, 5 + 2 * f, 0.35);
  secousse(0.06 + 0.1 * f, 0.18 + 0.16 * f); if (typeof arretImage === 'function') arretImage(0.03 + 0.025 * f);
  son('boum', f > 1.3 ? 'gros' : undefined, 0, typeof hasardCents === 'function' ? hasardCents(60) : 0);
}
/* la boule de feu du Roublard (la boule du jeu, 22b-effets.js, pose un grand halo blanc additif : sur le sable clair de l'Arene, tout virait au blanc) :
   un petit coeur lumineux, des flammes pleines qui gonflent et virent du jaune au rouge sombre, des braises, de la fumee sombre */
function bouleFeu(x, y, z, r) {
  emettre(FX_LUM, 1, { x, y, z, vie: [0.1, 0.12], taille: [1.1 * r, 1.6 * r], c: ['#fff1c0', '#ff9a2e'], a: 0.55, entree: 0.01 });
  emettre(FX_VIF, Math.round(24 * r), { x, y, z, r: 0.25 * r, dv: 3 * r, haut: true, vie: [0.35, 0.65], taille: [0.62 * r, 0.18 * r], c: ['#ffe07a', '#ff8a1e', '#d8340e', '#5a1406', '#2a1a14'], a: 1, frein: 3.4, grav: -1.3 });
  emettre(FX_VIF, Math.round(16 * r), { x, y, z, r: 0.2, dv: 7 * r, haut: true, vie: [0.4, 0.9], taille: [0.08, 0.02], c: ['#fff1a8', '#ff8a1e'], grav: 7, frein: 1.4, etire: 0.03 });
  emettre(FX_FUM, Math.round(8 * r), { x, y: y + 0.3, z, r: 0.4 * r, v: [0, 1.3, 0], dv: 1.1 * r, vie: [1, 1.6], taille: [0.6 * r, 2 * r], c: ['#3a2a22', '#5a504a', '#8a807a'], a: 0.65, frein: 1.5, vrot: 1, entree: 0.2 });
}
/* LA GROSSE BOMBE DE L'ULTI (13/12/2026, « quand elle pete la grosse bombe fait une belle explosion de zone », Mathieu) : toute la zone saute, pas seulement
   le centre. Dans l'ordre : l'explosion du centre ; un anneau de choc net qui file jusqu'au bord de la zone ; des explosions secondaires semees dans le
   cercle, l'une apres l'autre (0 a 0,2 s) ; un rouleau de poussiere qui part du bord vers l'exterieur ; le sol fendu et brule sur toute la zone ; un
   champignon de fumee qui monte et reste ; grosse secousse, arret sur image plus long. Les memes particules partagees : rien de lourd. */
function explosionDeZone(x, y, z, r) {
  { const D = dessin('explosionZone'); if (D) { D(x, y, z, r); flashLumiere(x, y + 1.5, z, '#ff8a2e', 0.8, 10, 0.5); secousse(0.34, 0.55); if (typeof arretImage === 'function') arretImage(0.08); son('boum', 'gros', 0, typeof hasardCents === 'function' ? hasardCents(60) : 0); son('boum', 'gros', 3); return; } }
  explosion(x, y, z, 1.4); secousse(0.34, 0.55); if (typeof arretImage === 'function') arretImage(0.08);
  onde(x, y, z, r + 0.2, '#ffe08a', 0.32, 0.95); onde(x, y, z, r + 0.9, '#ff6a1e', 0.65, 0.8); onde(x, y, z, r * 0.55, '#ffd27a', 0.18, 0.75);
  const n = 7, t0 = performance.now(); let k = 0; const semis = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + fxAlea() * 0.6, d = r * (0.42 + 0.42 * fxAlea()); return { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, t: 0.03 + 0.2 * (i / n) + 0.03 * fxAlea() }; });
  let t = 0; effets.push((dt) => { t += dt; while (k < semis.length && t >= semis[k].t) { const q = semis[k++], yq = sol(q.x, q.z);
      bouleFeu(q.x, yq + 0.3, q.z, 0.75 + 0.25 * fxAlea());   /* (plus gros : le feu doit se voir partout dans la zone, pas que la fumee) */ emettre(FX_VIF, 6, { x: q.x, y: yq + 0.3, z: q.z, r: 0.1, dv: 5, haut: true, vie: [0.3, 0.6], taille: [0.07, 0.02], c: ['#ffffff', '#ffd36a', '#ff7a1e'], grav: 9, frein: 1.3, etire: 0.035, sol: yq + 0.03, rebond: 0.3 });
      if (typeof mottes === 'function') mottes(q.x, yq, q.z, 3, 0.8); }
    return k >= semis.length; });
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, cx = x + Math.cos(a) * r * 0.92, cz = z + Math.sin(a) * r * 0.92;   /* le rouleau de poussiere au bord */
    emettre(FX_FUM, 1, { x: cx, y: y + 0.15, z: cz, v: [Math.cos(a) * 2.6, 0.35, Math.sin(a) * 2.6], dv: 0.4, vie: [0.8, 1.3], taille: [0.5, 1.5], c: ['#c8b496', '#9a8a74'], a: 0.55, frein: 2.2, vrot: 0.8, entree: 0.15 }); }
  emettre(FX_FUM, 10, { x, y: y + 1.2, z, r: 0.5, v: [0, 3, 0], dv: 0.5, vie: [1.8, 2.6], taille: [1.1, 3.2], c: ['#2a201c', '#3e3430', '#6a605a'], a: 0.75, frein: 1.1, vrot: 0.6, entree: 0.1 });   /* le champignon */
  if (typeof solFendu === 'function') solFendu(x, y, z, r * 0.95, true); if (typeof brulure === 'function') brulure(x, y, z, r * 0.85);
  flashLumiere(x, y + 1.5, z, '#ff8a2e', 2.4, 10, 0.5); son('boum', 'gros', 3);
}
/* les monstres a portee d'un point */
const autour = (x, z, r, sauf) => (combat ? combat.monstres.filter((o) => o.etat === 'actif' && o !== sauf && Math.hypot(o.x - x, o.z - z) <= r + 0.3 * ((o.d && o.d.ombre) || 1)) : []);
function blesserAvecJuice(mo, n, gros) { if (typeof JUICE_CRA === 'undefined') { blesser(mo, n, gros); return; } const C = JUICE_CRA.coup = { style: gros ? 'feu' : '' }; try { blesser(mo, n, gros); } finally { JUICE_CRA.coup = null; } if (typeof reactionJuicy === 'function') reactionJuicy(mo, gros); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); return C; }

/* ---------- une balle : du flingue au point ; elle s'etire en vol, se disperse un peu, laisse une trainee ; quand elle arrive : auImpact ---------- */
function tirerBalle(pv, auImpact, o) {
  o = o || {}; const de = bouche(), dir0 = axeCanon(de, pv), d = pv.clone().sub(de), L = Math.max(0.3, d.length());
  const fin = pv.clone(); if (!o.droit) { fin.x += (fxAlea() - 0.5) * L * ROUB.disperse; fin.y += (fxAlea() - 0.5) * L * ROUB.disperse * 0.5; fin.z += (fxAlea() - 0.5) * L * ROUB.disperse; }
  departCoup(de, dir0, o); son('flingue', undefined, o.fort ? 2 : 0, typeof hasardCents === 'function' ? hasardCents(40) : 0);   /* (14/12/2026 : le tir enregistre de Mathieu, arme de western, a peine desaccorde) */
  const b = balleMesh(o.fort), T0 = o.taille || 1, prec = de.clone(), vol = (o.vol || ROUB.vol) * Math.min(1.4, Math.max(0.6, L / 6)); scene.add(b); b.position.copy(de); b.scale.setScalar(T0); b.lookAt(fin); let t = 0; const trait = dessin('balle'); if (trait) { b.visible = false; trait(de, fin, vol, o); }   /* (taille : une balle plus grosse, la balle incendiaire, 14/12/2026) */
  effets.push((dt) => {
    t += dt / vol; const k = Math.min(1, t); prec.copy(b.position); b.position.lerpVectors(de, fin, k); b.position.y += Math.sin(k * Math.PI) * L * 0.025; b.lookAt(fin); b.scale.z = T0 * (1 + 0.8 * Math.sin(k * Math.PI));
    if (trait) { if (k < 1) return; jeter(b); auImpact(fin, fin.clone().sub(prec).normalize()); return true; }
    const c = o.gel ? ['#ffffff', '#bfe6ff'] : o.feu ? ['#ffffff', '#ff9a2e'] : ['#fff6d0', '#ffb14a'];
    for (let j = 1; j <= 3; j++) { const q = prec.clone().lerp(b.position, j / 3); emettre(FX_LUM, 1, { x: q.x, y: q.y, z: q.z, vie: [0.1, 0.16], taille: [(o.fort ? 0.5 : 0.34) * T0, 0.05], c, a: 0.9 }); }   /* (trois points par image : un trait continu) */
    { const v = b.position.clone().sub(prec).multiplyScalar(-1 / Math.max(dt, 0.008)); emettre(FX_VIF, 1, { x: b.position.x, y: b.position.y, z: b.position.z, v: [v.x * 0.15, v.y * 0.15, v.z * 0.15], vie: [0.07, 0.09], taille: [(o.fort ? 0.16 : 0.11) * T0, 0.04], c: [c[0], c[1]], a: 0.95, etire: 0.06 }); }   /* (un trait de lumiere etire derriere la balle) */
    if (o.feu) emettre(FX_VIF, T0 > 1 ? 3 : 1, { x: b.position.x, y: b.position.y, z: b.position.z, dv: 0.5 * T0, vie: [0.15, 0.3 * T0], taille: [0.12 * T0, 0.04], c: ['#fff1a8', '#ff6a1e', '#5a1a06'], a: 0.9, grav: -2, frein: 2 });
    if (k < 1) return;
    jeter(b); const dir = fin.clone().sub(prec).normalize(); auImpact(fin, dir); return true;
  });
}

/* ---------- l'attaque : effetFrappe('roub') ; l'eclat sur les monstres colles a la cible ; le barillet compte les balles (le passif) ---------- */
{ const effetFrappeR = effetFrappe; effetFrappe = function (classe, pv, auImpact, feu) {
  if (classe !== 'roub') return effetFrappeR.apply(this, arguments);
  const style = feu === true ? 'feu' : (feu || '');
  if (style === 'gel' || style === 'fatal') { tirerBalle(pv, (p) => { (style === 'gel' ? eclatGel : eclatBalle)(p, new T.Vector3(0, 0, 1), { gros: true }); auImpact(); }, { fort: true, gel: style === 'gel', feu: style === 'fatal', droit: true }); return; }
  const c0 = combat; tirerBalle(pv, (p, dir) => {
    eclatBalle(p, dir, { gros: style === 'feu', eclat: style === '' });
    let C = null; if (typeof JUICE_CRA !== 'undefined') { C = JUICE_CRA.coup = { style }; } try { auImpact(); } finally { if (C) JUICE_CRA.coup = null; }
    const mo = C && C.mo; if (mo) { if (typeof reactionJuicy === 'function') reactionJuicy(mo, false); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); }
    if (combat === c0 && c0 && !c0.fin && style === '') { const st = statsPerso(), n = Math.max(1, Math.round(st.deg * ROUB.partEclat)); autour(p.x, p.z, ROUB.eclat, mo).forEach((o) => blesser(o, n)); }
  }, { feu: style === 'feu' });
  if (style === '') compterBalle(1);
}; }
/* le barillet : 6 balles, puis la bombe (le passif) ; l'eventail compte ses 6 balles */
function compterBalle(n) { if (!combat || classeDe() !== 'roub') return; combat.barillet = (combat.barillet || 0) + n; majBarillet(); if (combat.barillet >= ROUB.barillet) { combat.barillet = 0; setTimeout(() => { if (combat && !combat.fin) poserBombe(); majBarillet(); }, 220); } }

/* ---------- le passif : la bombe au sol (une sphere noire, son goulot, la meche qui crepite, un cercle rouge qui se remplit, un tic-tac qui accelere) ---------- */
const GEO_BOMBE = new T.SphereGeometry(1, 14, 10), GEO_GOULOT = new T.CylinderGeometry(0.35, 0.4, 0.5, 10), MAT_BOMBE = new T.MeshToonMaterial({ color: '#2a2a30' }), MAT_GOULOT = new T.MeshToonMaterial({ color: '#4a4a52' });
partager(GEO_BOMBE, GEO_GOULOT, MAT_BOMBE, MAT_GOULOT);
/* LA BOMBE DU DOS (13/12/2026, « la bombe qu'on jette, il faut qu'elle soit identique a celle qu'on a dans le dos », Mathieu) : une copie du modele porte par le
   raton (pieces-raton/bombe-raton.glb, RATON_PIECES.bombe ; geometries et matieres partagees, rien de recharge), mise a la taille voulue (diametre 2 x r0) et
   centree ; sans raton charge, l'ancienne sphere et son goulot. Rend { g, corps } : corps est la sphere de secours (elle seule rougeoie). */
let TAILLE_BOMBE = null;
function bombeModele(r0) { const R = ratonIci(), src = (R && R.P_ && R.P_.bombe) || (window.RATON_PIECES && RATON_PIECES.bombe);
  { const D = src && dessin('bombe'), q = D && D(r0, src); if (q) return q; }   /* (28/12/2026 : la boule seule, sans la planche du dos, 29zzzzz) */
  if (!src) { const g = new T.Group(), corps = new T.Mesh(GEO_BOMBE, MAT_BOMBE), goulot = new T.Mesh(GEO_GOULOT, MAT_GOULOT); g.add(corps, goulot); corps.scale.setScalar(r0); goulot.scale.setScalar(r0); goulot.position.y = r0 * 1.05; return { g, corps }; }
  const m = src.clone(true); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.setScalar(1); m.updateMatrixWorld(true);
  if (!TAILLE_BOMBE) { const bb = new T.Box3().setFromObject(m), t = bb.getSize(new T.Vector3()); TAILLE_BOMBE = { d: Math.max(t.x, t.z, 1e-3), c: bb.getCenter(new T.Vector3()), h: t.y }; }
  const k = 2 * r0 / TAILLE_BOMBE.d; m.scale.setScalar(k); m.position.copy(TAILLE_BOMBE.c).multiplyScalar(-k); m.traverse((o) => { o.raycast = () => {}; o.castShadow = false; });
  const g = new T.Group(); g.add(m); return { g, corps: null }; }
const GEO_CERCLE = new T.RingGeometry(0.92, 1, 48), GEO_REMPLI = new T.CircleGeometry(1, 48); GEO_CERCLE.rotateX(-Math.PI / 2); GEO_REMPLI.rotateX(-Math.PI / 2); partager(GEO_CERCLE, GEO_REMPLI);
function bombeAuSol(x, z, meche, rayon, f, auBoum, gonfle, boum, declic) {   /* (declic : une mine, elle saute des qu'un monstre passe a moins de declic, 17/12/2026) */   /* (boum : l'explosion a jouer, explosion(f) sinon) */   /* (gonfle : la bombe grossit pendant sa meche jusqu'a gonfle fois sa taille, l'ulti, 13/12/2026, Mathieu) */
  const y = sol(x, z), r0 = 0.22 * f, { g, corps, vit } = bombeModele(r0); g.position.set(x, y + r0 * 0.95, z); g.rotation.y = fxAlea() * 6.28;
  const cercle = new T.Mesh(GEO_CERCLE, fxMat('#ff3b2e', 0.75)), rempli = new T.Mesh(GEO_REMPLI, fxMat('#ff3b2e', 0.18)); cercle.renderOrder = rempli.renderOrder = 3; cercle.scale.setScalar(rayon); cercle.position.set(x, y + 0.06, z); rempli.position.set(x, y + 0.055, z);
  const c0 = combat; let tic = 0, fini = false; scene.add(cercle, rempli); const D = dessin('meche'), cordon = D ? D(x, y, z, meche, rayon) : null; if (D) cercle.visible = rempli.visible = false;
  fxVie(g, meche, (k, m) => {
    if (fini) return; const t = k * meche, battement = 0.5 + 0.5 * Math.sin(t * (6 + 22 * k * k));
    if (vit) vit(k, t, battement, gonfle, y, m); else m.scale.setScalar((1 + ((gonfle || 1) - 1) * k * k * k) * (1 + (gonfle ? 0.12 : 0.07) * battement * (0.5 + k))); if (corps) { MAT_BOMBE.emissive = MAT_BOMBE.emissive || new T.Color(); corps.material = corps.userData.m || (corps.userData.m = MAT_BOMBE.clone()); corps.material.emissive.set('#ff2a1a').multiplyScalar(battement * k * 0.9); } else if (!D && fxAlea() < 0.5 * k) emettre(FX_LUM, 1, { x, y: g.position.y, z, vie: [0.08, 0.12], taille: [r0 * 3.2 * m.scale.x, r0 * 2.4 * m.scale.x], c: ['#ff5a2a', '#ff2a1a'], a: 0.35 * battement * k });   /* (le modele du dos : une lueur rouge qui bat autour d'elle) */
    rempli.scale.setScalar(Math.max(0.01, rayon * k)); cercle.material.opacity = 0.45 + 0.4 * battement;
    const bout = new T.Vector3(x, g.position.y + r0 * 1.45, z); if (!D) emettre(FX_VIF, 1, { x: bout.x, y: bout.y, z: bout.z, dv: 1.6, haut: true, vie: [0.15, 0.3], taille: [0.05, 0.01], c: ['#ffffff', '#ffd36a', '#ff6a1e'], grav: 5, frein: 1, etire: 0.03 });
    if (!D && fxAlea() < 0.3) emettre(FX_LUM, 1, { x: bout.x, y: bout.y, z: bout.z, vie: [0.06, 0.1], taille: [0.3, 0.1], c: ['#fff1a8', '#ff8a2e'], a: 0.9 });
    tic -= 1 / 60; if (t > meche - 0.05) return; const pas = 0.55 - 0.42 * k; if ((t % pas) < 0.02 && tic <= 0) { tic = 0.05; son('meche'); }
    if (k >= 0.999) return;
  });
  effets.push(function att(dt) { att.t = (att.t || 0) + dt; if (att.t < meche && !(declic && att.t > ROUB.bombe.arme && combat === c0 && autour(x, z, declic).length)) return; fini = true; g.visible = false; jeter(cercle, rempli); if (cordon) cordon();
    if (corps && corps.userData.m) corps.userData.m.dispose(); if (boum) boum(x, y, z); else explosion(x, y, z, f); if (combat === c0 && c0 && !c0.fin) auBoum(c0); return true; });
}
function poserBombe() { const pp = paysanMesh.position, st = statsPerso(), B = ROUB.bombe, n = Math.max(1, Math.round(st.deg * B.part)), c0 = combat;
  /* (17/12/2026, « c'est hyper dur de reussir a placer des monstres dans les bombes », Mathieu, au formulaire : « Mine sous la cible ») : la bombe ne tombe plus a ses
     pieds (il tire de 4 cases, les monstres n'y venaient jamais) : il la lance sous sa cible (sinon le monstre le plus proche) ; elle saute des qu'un monstre marche
     dessus, ou au bout de B.meche s. Sa place est figee a la pose (14/12 : les degats tombent la ou est la bombe) */
  const ok = (o) => o && o.etat === 'actif', cib = ok(c0 && c0.cible) ? c0.cible : (typeof plusProcheMonstre === 'function' ? plusProcheMonstre(pp) : null);
  const x = ok(cib) ? cib.x : pp.x, z = ok(cib) ? cib.z : pp.z, y = sol(x, z), boum = () => autour(x, z, B.rayon).forEach((o) => blesser(o, n, true));
  toast('Barillet vide : mine lancée !', 'or');
  if (!ok(cib)) { bombeAuSol(x, z, B.meche, B.rayon, 1, boum, 0, null, B.declic); return; }
  lancerCloche(bouche(), new T.Vector3(x, y + 0.2, z), 0.35, 1, '#ffd36a', () => { if (combat !== c0 || !c0 || c0.fin) return; bombeAuSol(x, z, B.meche, B.rayon, 1, boum, 0, null, B.declic); }); }
window.majBarilletEssai = (b) => { majBarillet(); };   /* (pour le banc) */
/* la jauge du barillet : six pastilles sous le bouton de sort (la sixieme rougit), mises a jour a chaque balle */
setInterval(() => { const el = document.getElementById('roub-barillet'); if (el && (!combat || combat.fin || classeDe() !== 'roub')) el.remove(); }, 400);   /* (14/12/2026, « les tirs restent affiches a la ferme par-dessus ma barre de vie », Mathieu : la jauge part avec le combat) */
function majBarillet() { if (typeof REJEU !== 'undefined' && REJEU.actif) return;   /* (le rejeu d'un coequipier ne touche pas a ma jauge) */
  let el = document.getElementById('roub-barillet'); const pr = document.getElementById('btn-sort') || document.querySelector('[data-sort="sort"]');
  if (!combat || classeDe() !== 'roub') { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'roub-barillet'; el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);display:flex;gap:6px;z-index:40;pointer-events:none';
    for (let i = 0; i < ROUB.barillet; i++) { const p = document.createElement('i'); p.style.cssText = 'width:13px;height:13px;border-radius:50%;border:2px solid #3a2416;background:#f4e3c2;box-shadow:0 1px 2px #0006;transition:transform .12s'; el.appendChild(p); }
    document.body.appendChild(el); }
  const bv = document.getElementById('b-vie'), rv = bv && bv.getBoundingClientRect(); if (rv && rv.height) el.style.bottom = Math.round(innerHeight - rv.top + 8) + 'px';   /* (juste au-dessus de la barre de vie, 14/12/2026 : elle passait dessus) */
  const n = combat.barillet || 0; [...el.children].forEach((p, i) => { const vide = i < n; p.style.background = vide ? '#3a2a24' : (i === ROUB.barillet - 1 ? '#ff6a3a' : '#f4e3c2'); p.style.transform = vide ? 'scale(.8)' : 'scale(1)'; });
}

/* ---------- le sort : TIR EN EVENTAIL, six balles dans un cone, chacune jusqu'au premier monstre sur sa ligne ---------- */
function premierSurLigne(de, dx, dz, portee) { let best = null, bd = portee; if (!combat) return null;
  combat.monstres.forEach((o) => { if (o.etat !== 'actif') return; const rx = o.x - de.x, rz = o.z - de.z, p = rx * dx + rz * dz; if (p <= 0 || p > bd) return; const l = Math.abs(rx * dz - rz * dx); if (l < 0.45 + 0.3 * ((o.d && o.d.ombre) || 1)) { bd = p; best = o; } });
  return best; }
function tirEventail(pt) {
  const E = ROUB.eventail, pp = paysanMesh.position, u = paysanMesh.userData, st = statsPerso(), c0 = combat, a0 = Math.atan2(pt.x - pp.x, pt.z - pp.z);
  combat.cdSort = E.recharge; chemin = []; arrivee = null; combat.ordre = false; u.angle = a0; paysanMesh.rotation.y = a0;
  toast('Tir en éventail !', 'or'); { const R = ratonIci(); if (R) R.rafale(E.balles, E.ecart); }
  for (let i = 0; i < E.balles; i++) setTimeout(() => {
    if (combat !== c0 || !c0 || c0.fin) return; const a = a0 + (i / (E.balles - 1) - 0.5) * 2 * E.ouv + (fxAlea() - 0.5) * 0.05, dx = Math.sin(a), dz = Math.cos(a), p0 = paysanMesh.position;
    const cib = premierSurLigne(p0, dx, dz, E.portee), dist = cib ? Math.hypot(cib.x - p0.x, cib.z - p0.z) : E.portee, x = p0.x + dx * dist, z = p0.z + dz * dist;
    const pv = new T.Vector3(x, cib ? cib.m.position.y + cib.haut * 0.5 : dessin('balle') ? bouche().y : sol(x, z) + 0.4, z);
    tirerBalle(pv, (p, dir) => { if (cib || !dessin('balle')) eclatBalle(p, dir, {}); /* (dessine : une balle perdue file a hauteur du flingue et s'efface, rien ne marque le sol ; « je comprend pas pourquoi on marque le sol avec des balles », Mathieu, 26/12/2026) */ if (cib && cib.etat === 'actif' && combat === c0) blesserAvecJuice(cib, Math.max(1, Math.round(st.deg * E.part)), false); }, { droit: true, vol: 0.16, salve: true });
  }, i * E.ecart * 1000);
  setTimeout(() => compterBalle(E.balles), E.balles * E.ecart * 1000);
}

/* ---------- les ultis ---------- */
/* un objet lance en cloche du flingue au point (la bombe, la grenade) ; il tourne sur lui-meme et laisse des etincelles */
function lancerCloche(de, pa, duree, f, couleurMeche, arrive, autre) { const r0 = 0.22 * f, { g } = autre ? autre(r0) : bombeModele(r0); const H = Math.max(1.2, de.distanceTo(pa) * 0.35), D = dessin('cloche'); if (D) D(de, pa, duree, H, r0, couleurMeche === '#bfe6ff');
  fxVie(g, duree, (k, m) => { m.position.lerpVectors(de, pa, k); m.position.y += Math.sin(k * Math.PI) * H; m.rotation.x = k * 9; m.rotation.z = k * 4;
    if (!D) emettre(FX_VIF, 1, { x: m.position.x, y: m.position.y + r0, z: m.position.z, dv: 1.2, vie: [0.15, 0.3], taille: [0.06, 0.01], c: ['#ffffff', couleurMeche, '#ff6a1e'], grav: 4, etire: 0.03 });
    if (k >= 1) arrive(); }); }
/* LES VISUELS PROPRES AUX ULTIS DU ROUBLARD (14/12/2026, « bof, les animations ca change pas des autres trucs qu'on a deja », puis « il faut que la bombe ait
   un skin glace aussi », Mathieu ; pistes par defaut : givre C, sol gele et monstres pris dans la glace ; balle A, meche collee qui finit en petard).
   Tout est visuel : les degats partent a l'impact comme avant. */
const GEO_GLACON = new T.IcosahedronGeometry(1, 1), GEO_CRISTAL = new T.ConeGeometry(1, 1, 5), GEO_MECHE = new T.CylinderGeometry(1, 1, 1, 6); GEO_CRISTAL.translate(0, 0.5, 0); GEO_MECHE.translate(0, 0.5, 0);
partager(GEO_GLACON, GEO_CRISTAL, GEO_MECHE);
const matGlaceRoub = (c, a) => new T.MeshPhongMaterial({ color: c, emissive: '#2a6e9e', emissiveIntensity: 0.35, specular: '#ffffff', shininess: 90, transparent: true, opacity: a, flatShading: true, depthWrite: a > 0.8 });
/* la bombe du Roublard prise dans la glace : la meme forme, repeinte en glace (le sombre en bleu profond, le clair en blanc de givre), avec des cristaux qui en sortent */
function bombeGlace(r0) { const { g, etincelle } = bombeModele(r0); if (etincelle) g.remove(etincelle);
  g.traverse((o) => { if (!o.isMesh) return; const c0 = (o.material && o.material.color) ? o.material.color : new T.Color('#333'), l = c0.r * 0.3 + c0.g * 0.59 + c0.b * 0.11;
    o.material = matGlaceRoub(new T.Color('#5fa9dc').lerp(new T.Color('#eaf8ff'), Math.min(1, l * 1.6)), 0.92); });
  for (let i = 0; i < 6; i++) { const k = new T.Mesh(GEO_CRISTAL, matGlaceRoub('#d8f2ff', 0.85)), a = i / 6 * Math.PI * 2 + 0.4, e = 0.3 + (i % 3) * 0.35;
    k.scale.set(r0 * 0.22, r0 * (0.7 + (i % 2) * 0.4), r0 * 0.22); k.position.set(Math.cos(a) * Math.cos(e) * r0 * 0.8, Math.sin(e) * r0 * 0.8, Math.sin(a) * Math.cos(e) * r0 * 0.8);
    k.lookAt(k.position.clone().multiplyScalar(3)); k.rotateX(Math.PI / 2); g.add(k); }
  return { g }; }
/* le sol gele : une plaque de glace brillante qui reste le temps du ralentissement, une brume froide au ras du sol, des eclats qui scintillent */
function solGeleRoub(x, y, z, R, duree) {
  const plaque = new T.Mesh(new T.CircleGeometry(R, 40), new T.MeshPhongMaterial({ color: '#cfefff', emissive: '#4f9fd6', emissiveIntensity: 0.3, specular: '#ffffff', shininess: 120, transparent: true, opacity: 0, depthWrite: false }));
  plaque.rotation.x = -Math.PI / 2; plaque.position.set(x, y + 0.04, z); plaque.renderOrder = 1;
  const bord = new T.Mesh(new T.RingGeometry(R * 0.93, R, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); bord.rotation.x = -Math.PI / 2; bord.position.set(x, y + 0.05, z);
  const g = new T.Group(); g.add(plaque, bord); let br = 0;
  fxVie(g, duree, (k) => { const a = k < 0.06 ? k / 0.06 : k > 0.85 ? (1 - k) / 0.15 : 1; plaque.material.opacity = 0.55 * a; bord.material.opacity = 0.7 * a;
    if ((br += 1) % 4 === 0 && k < 0.9) { const t = Math.random() * 6.28, d = Math.sqrt(Math.random()) * R;
      emettre(FX_FUM, 1, { x: x + Math.cos(t) * d, y: y + 0.12, z: z + Math.sin(t) * d, r: 0.2, plat: true, dv: 0.3, vie: [0.8, 1.4], taille: [0.5, 1.1], c: ['#eaf8ff', '#bfe3ff'], a: 0.35, frein: 2 });
      emettre(FX_LUM, 1, { x: x + Math.cos(t + 2) * d, y: y + 0.08, z: z + Math.sin(t + 2) * d, vie: [0.2, 0.35], taille: [0.25, 0.02], c: ['#ffffff', '#9fd8ff'], a: 0.9 }); } });
}
/* un monstre pris dans la glace : un bloc translucide autour de lui, qui le suit tant qu'il est ralenti, se fissure, puis eclate */
function blocGlace(o, duree) { if (!o || !o.m) return; { const D = dessin('bloc'); if (D) { D(o, duree); return; } } const r = 0.55 * ((o.d && o.d.ombre) || 1), h = Math.max(0.6, (o.haut || 1) * 1.05);
  const g = new T.Group(), bloc = new T.Mesh(GEO_GLACON, matGlaceRoub('#9fd6ff', 0.62)); bloc.scale.set(r * 1.15, h * 0.62, r * 1.15); bloc.position.y = h * 0.5; g.add(bloc);
  for (let i = 0; i < 4; i++) { const k = new T.Mesh(GEO_CRISTAL, matGlaceRoub('#e6f7ff', 0.8)), a = i * 1.7; k.scale.set(r * 0.18, h * (0.35 + 0.15 * (i % 2)), r * 0.18); k.position.set(Math.cos(a) * r * 0.75, h * 0.15, Math.sin(a) * r * 0.75); k.rotation.z = Math.cos(a) * 0.5; k.rotation.x = -Math.sin(a) * 0.5; g.add(k); }
  const d = Math.max(0.5, duree); let fin = false;
  fxVie(g, d, (k) => { if (fin) return; g.position.set(o.x, o.m.position.y, o.z); const e = k < 0.08 ? k / 0.08 : 1; g.scale.setScalar(0.6 + 0.4 * e);
    if (k > 0.75) bloc.rotation.y = Math.sin(k * 90) * 0.03 * (k - 0.75) * 8;   /* (il tremble avant d'eclater) */
    if (k >= 1 || o.etat !== 'actif') { fin = true; const p = new T.Vector3(o.x, o.m.position.y + h * 0.5, o.z); eclatGel(p, null, { gros: true });
      emettre(FX_VIF, 16, { x: p.x, y: p.y, z: p.z, r: r * 0.6, dv: 4.5, vie: [0.4, 0.8], taille: [0.16, 0.05], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 12, frein: 1, sol: true }); if (typeof son === 'function') son('glace'); } }); }
/* la meche collee : la balle plante une meche allumee dans le monstre ; elle gresille pendant la brulure, puis tout part en gerbe de feu, comme un petard */
/* l'impact de la balle incendiaire (14/12/2026, « plus violente l'explosion », Mathieu) : une grosse boule de feu, deux ondes, des debris et des braises, la camera qui tremble */
function impactIncendiaire(p) { const y = sol(p.x, p.z); if (dessin('incendie')) { secousse(0.32, 0.35); son('boum', 'gros'); return; } bouleFeu(p.x, p.y, p.z, 1.3); setTimeout(() => bouleFeu(p.x, p.y + 0.4, p.z, 0.9), 70);
  onde(p.x, y, p.z, 2.8, '#ff5a1e', 0.45, 0.9); onde(p.x, y, p.z, 1.6, '#ffd36a', 0.3, 0.9); secousse(0.32, 0.35); flashLumiere(p.x, p.y + 0.4, p.z, '#ff7a2a', 6, 10, 0.4);
  emettre(FX_VIF, 34, { x: p.x, y: p.y, z: p.z, r: 0.2, dv: 8, vie: [0.4, 0.9], taille: [0.2, 0.03], c: ['#ffffff', '#ffd36a', '#ff5a1e'], grav: 9, frein: 1, etire: 0.06, sol: true });
  emettre(FX_FUM, 10, { x: p.x, y: p.y + 0.3, z: p.z, r: 0.4, dv: 1.6, vie: [0.7, 1.2], taille: [0.6, 1.6], c: ['#5a3a2a', '#2a2420'], a: 0.6, grav: -1.5, frein: 2 });
  if (typeof son === 'function') son('boum', 'gros'); }
function mecheCollee(o, duree) { if (!o || !o.m) return; const h = Math.max(0.6, o.haut || 1), r = 0.55 * ((o.d && o.d.ombre) || 1);
  /* (un baton de dynamite rouge plante dans le flanc du monstre, du cote de l'ecran, sa meche noire allumee au bout) */
  const g = new T.Group(), baton = new T.Mesh(GEO_MECHE, new T.MeshToonMaterial({ color: '#d8342a' })), bague = new T.Mesh(GEO_MECHE, new T.MeshToonMaterial({ color: '#f2e4c4' })), fil = new T.Mesh(GEO_MECHE, new T.MeshToonMaterial({ color: '#2a2420' }));
  baton.scale.set(0.11, 0.46, 0.11); bague.scale.set(0.115, 0.06, 0.115); bague.position.y = 0.3; fil.scale.set(0.025, 0.2, 0.025); fil.position.y = 0.46; g.add(baton, bague, fil);
  let n = 0, fin = false, a = 0; const D = dessin('petard'), et = D ? D.etincelle(g) : null;
  fxVie(g, Math.max(0.5, duree), (k) => { if (fin) return; a = Math.atan2(camera.position.x - o.x, camera.position.z - o.z) + 0.5;   /* (du cote de l'ecran, un peu de biais : toujours visible) */ const rq = D ? r * 0.72 : r; g.position.set(o.x + Math.sin(a) * rq, o.m.position.y + h * (D ? 0.66 : 0.5), o.z + Math.cos(a) * rq); g.rotation.set(0, 0, 0); g.rotateY(a); g.rotateX(D ? 0.7 : 0.95);   /* (penche vers l'exterieur) */
    fil.scale.y = 0.2 * (1 - 0.85 * k); g.updateMatrixWorld(true); const p = new T.Vector3(0, 0.46 + fil.scale.y, 0).applyMatrix4(g.matrixWorld); if (D) { et(0.46 + fil.scale.y, k); if (k >= 1 || o.etat !== 'actif') { fin = true; D.bouquet(o.x, o.m.position.y + h * 0.6, o.z); son('boum'); } return; }
    emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.05, 0.08], taille: [0.32, 0.15], c: ['#fff3c0', '#ffb14a'], a: 0.9 });
    if ((n += 1) % 2 === 0) emettre(FX_VIF, 3, { x: p.x, y: p.y, z: p.z, dv: 3, vie: [0.2, 0.4], taille: [0.1, 0.02], c: ['#ffffff', '#ffd36a', '#ff6a1e'], grav: 5, etire: 0.03 });
    if (k >= 1 || o.etat !== 'actif') { fin = true; const q = new T.Vector3(o.x, o.m.position.y + h * 0.6, o.z);
      for (let i = 0; i < 4; i++) setTimeout(() => { const c = ['#ff3a2a', '#ffd23a', '#3ad1ff', '#b45cff'][i]; emettre(FX_VIF, 26, { x: q.x, y: q.y + i * 0.2, z: q.z, dv: 7, vie: [0.4, 0.8], taille: [0.2, 0.03], c: ['#ffffff', c], grav: 6, frein: 1.2, etire: 0.06 }); emettre(FX_LUM, 1, { x: q.x, y: q.y + i * 0.2, z: q.z, vie: [0.12, 0.16], taille: [1.6, 2.4], c: ['#ffffff', c], a: 0.9 });
        flashLumiere(q.x, q.y, q.z, c, 2.2, 5, 0.12); if (typeof son === 'function' && i % 2 === 0) son('boum'); }, i * 90);
      bouleFeu(q.x, q.y, q.z, 0.45); } }); }
/* la zone de la Bombe a retardement : une flaque ambree dans le cercle de l'explosion ; un monstre qui y passe est ralenti (17/12/2026 : colle, bloqueT ;
   20/12/2026 : ralenti seulement, la colle etait trop forte, Mathieu) */
function collerZoneRoub(x, z, R, duree, c0) { const y = sol(x, z), pris = new Set(); let t = 0;   /* (20/12/2026 : plus de glu, un ralenti tant qu'il est dans le cercle : o.lent, -60 % de vitesse et coups deux fois moins vite, 21-combat.js ; il s'arrete 0,2 s apres la sortie) */
  if (typeof tacheSol === 'function' && !dessin('meche')) tacheSol(x, y, z, R, '#6a4a1e', 0.45, duree, '#c98a2e');
  effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || t >= duree) return true;
    autour(x, z, R).forEach((o) => { o.lent = Math.max(o.lent || 0, Math.min(0.2, duree - t + 0.05));
      if (!pris.has(o)) { pris.add(o); if (typeof chiffre === 'function') { const q = o.m.position.clone(); q.y += (o.haut || 1.2) + 0.4; chiffre('Ralenti !', q, 'vol'); } } });
    return false; }); }
const ULTIS_ROUB = {
  zone(pt) { /* (17/12/2026, « pour placer la bombe c'est chaud, et pour que des monstres restent dedans tendu de fou », Mathieu, au formulaire : « elle tombe au sol
       et colle les monstres qui passent dans la zone d'explosion pendant les 2 s, puis explose » ; « ca la pose pile a l'endroit ou est notre personnage, on va tester ») :
       19/12 : lancee sur le monstre le plus proche ; 20/12 : les monstres du cercle sont ralentis au lieu d'etre colles (collerZoneRoub), 2,5 fois ses degats */
    const U = ROUB.ulti.zone, st = statsPerso(), pp = paysanMesh.position, x = pt ? pt.x : pp.x, z = pt ? pt.z : pp.z, de = bouche(), y = sol(x, z), n = Math.max(1, Math.round(st.deg * U.part)), c0 = combat;
    son('flingue', undefined, 2, -300); const vol = Math.min(0.55, 0.3 + 0.025 * Math.hypot(x - pp.x, z - pp.z));   /* (19/12/2026 : lancee sur le monstre le plus proche, executerUlti plus bas) */
    lancerCloche(de, new T.Vector3(x, y + 0.3, z), vol, 1.7, '#ffd36a', () => { if (combat !== c0 || !c0 || c0.fin) return; if (!dessin('meche')) emettre(FX_FUM, 6, { x, y: y + 0.1, z, r: 0.3, plat: true, dv: 1.6, vie: [0.4, 0.7], taille: [0.3, 0.9], c: ['#b8a68a', '#8a7a66'], a: 0.5, frein: 3 });
      bombeAuSol(x, z, U.meche, U.rayon, 1.7, () => autour(x, z, U.rayon).forEach((o) => blesserAvecJuice(o, n, true)), 2.1, (bx, by, bz) => explosionDeZone(bx, by, bz, U.rayon));
      collerZoneRoub(x, z, U.rayon, U.meche, c0); }); },
  gel(pt, c) { const U = ROUB.ulti.gel, st = statsPerso(), q = c ? { x: c.x, z: c.z } : pt, de = bouche(), y = sol(q.x, q.z), c0 = combat;
    departCoup(de, axeCanon(de, new T.Vector3(q.x, y, q.z)), { fort: true, gel: true }); son('flingue', undefined, 1, 200);
    lancerCloche(de, new T.Vector3(q.x, y + 0.25, q.z), 0.5, 1.1, '#bfe6ff', () => { if (combat !== c0 || !c0 || c0.fin) return; const D = dessin('gel'); if (D) { D(q.x, y, q.z, U.rayon, U.lent); arretImage(JS_GEL.arret); flashLumiere(q.x, y + 1, q.z, '#9fd8ff', 0.9, U.rayon * 3, 0.5); son('glace'); } else solGeleRoub(q.x, y, q.z, U.rayon, U.lent);
      if (D) { /* (dessine) */ } else if (typeof explosionGelJuicy === 'function') explosionGelJuicy(q.x, y, q.z, U.rayon); else explosionGel(q.x, y, q.z, U.rayon); son('glace');
      if (!D) eclatGel(new T.Vector3(q.x, y + 0.4, q.z), null, { gros: true });
      autour(q.x, q.z, U.rayon).forEach((o) => { o.lent = U.lent; blesser(o, Math.max(1, Math.round(st.deg * U.part))); if (o.etat === 'actif') blocGlace(o, U.lent); }); }, bombeGlace); },
  mono(pt, c) { const U = ROUB.ulti.mono, st = statsPerso(), c0 = combat; if (!c) return; const pv = new T.Vector3(c.x, c.m.position.y + c.haut * 0.5, c.z);
    tirerBalle(pv, (p, dir) => { if (combat !== c0 || !c0 || c0.fin) return; eclatFeu(p, dir); impactIncendiaire(p); blesserAvecJuice(c, Math.max(1, Math.round(st.deg * U.part)), true);
      if (c.etat === 'actif') { c.brule = Math.max(c.brule || 0, U.brule); c.bruleDeg = Math.max(c.bruleDeg || 0, Math.max(1, Math.round(st.deg * U.partBrule / 2))); flammesSur(c, U.brule); mecheCollee(c, U.brule); } }, { fort: true, feu: true, droit: true, vol: 0.24, taille: 2.2 }); }
};
function eclatGel(p, dir, o) { { const D = dessin('eclatGel'); if (D) { D(p); flashLumiere(p.x, p.y, p.z, '#9fd8ff', 0.8, 6, 0.3); return; } } if (typeof givre === 'function') givre(p); emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.1, 0.12], taille: [1.4, 2.2], c: ['#ffffff', '#9fd8ff'], a: 0.9, entree: 0.01 });
  emettre(FX_VIF, 14, { x: p.x, y: p.y, z: p.z, r: 0.1, dv: 4, vie: [0.3, 0.6], taille: [0.1, 0.03], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 8, frein: 1.5, etire: 0.03 }); flashLumiere(p.x, p.y, p.z, '#9fd8ff', 2.5, 6, 0.3); }
function eclatFeu(p, dir) { { const D = dessin('incendie'); if (D) { D(p, dir, sol(p.x, p.z)); secousse(0.14, 0.25); if (typeof arretImage === 'function') arretImage(0.05); flashLumiere(p.x, p.y + 0.3, p.z, '#ff6a1e', 1.1, 7, 0.35); son('boum'); return; } } etoileImpact(p, 1.2, '#ff5a1e'); bouleFeu(p.x, p.y, p.z, 0.75); onde(p.x, sol(p.x, p.z), p.z, 1.6, '#ff5a1e', 0.35, 0.85);
  secousse(0.14, 0.25); if (typeof arretImage === 'function') arretImage(0.05); flashLumiere(p.x, p.y + 0.3, p.z, '#ff6a1e', 3.5, 7, 0.35); son('boum'); }
/* la cible brule : des flammes qui lechent le monstre, des braises qui montent, tant qu'il brule */
function flammesSur(mo, duree) { { const D = dessin('brule'); if (D) { D(mo, duree); return; } } let t = 0; effets.push((dt) => { t += dt; if (t > duree || mo.etat !== 'actif' || !(mo.brule > 0)) return true; const p = mo.m.position, h = mo.haut || 1;
  emettre(FX_VIF, 4, { x: p.x, y: p.y + h * 0.3, z: p.z, r: 0.3 * ((mo.d && mo.d.ombre) || 1), plat: true, v: [0, 2.4, 0], dv: 0.7, vie: [0.3, 0.55], taille: [0.42, 0.08], c: ['#fff1a8', '#ffb02e', '#e8541e', '#5a1a06'], a: 0.95, frein: 1.5, grav: -1 });
  if (fxAlea() < 0.4) emettre(FX_FUM, 1, { x: p.x, y: p.y + h * 0.8, z: p.z, r: 0.2, v: [0, 1.2, 0], vie: [0.6, 1], taille: [0.25, 0.7], c: ['#3a2e28', '#7a706a'], a: 0.35, frein: 1, vrot: 1, entree: 0.2 }); }); }

/* ---------- LES SORTS DES ARMES LEGENDAIRES (13/12/2026, propositions validees par Discord, Mathieu : « 1 ok, recharge 20 s ; 2. les monstres tombent dans un trou
   piege qui explose, 2 fois les degats, et immobilise les monstres 2 s dans le trou ; 3 ok ; 4. balle maudite, marque la cible d'une tete de mort 4 s, elle prend
   degats x2, recharge 22 s » ; puis « wabbit met 15s et balle maudite 16s ») : Koulosse, Moon et Dragon Cochon gardent leur sort commun a toutes les classes ---------- */
const LEG_ROUB = { wa: { nom: 'Pluie de cawottes piégées', recharge: 15, portee: 10, zone: 2 * S, mines: 8, duree: 8, declic: 0.6 * S, souffle: 0.9 * S, mult: 1.2 }, /* (15/12/2026, Mathieu : des cawottes-mines, LEG_ROUB_FX.wa) */ corail: { nom: 'Trou piégé', recharge: 12, portee: 10, zone: 1.5 * S },
  chene: { nom: 'Balle de sève', recharge: 14, portee: 10, zone: 1 * S }, ancestral: { nom: 'Balle maudite', recharge: 16, portee: 12, zone: 0.6 * S } };
Object.keys(LEG_ROUB).forEach((k) => { const L = SORTS_LEG[k]; if (L && L.parClasse) L.parClasse.roub = Object.assign({ teinte: L.teinte }, LEG_ROUB[k]); });
const TEXTES_LEG_ROUB = {
  wa: 'Sort Pluie de cawottes piégées (touche 4) : 8 cawottes explosives tombent du ciel sur 2 cases autour de là où tu vises (jusqu\'à 5 cases de toi) et restent plantées 8 s ; un monstre qui marche dessus la fait sauter : 1,2 fois tes dégâts autour d\'elle. Celles qui restent explosent toutes seules à la fin. Recharge 15 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.',
  corail: 'Sort Trou piégé (touche 4) : un trou piégé là où tu vises (jusqu\'à 5 cases de toi). Le premier monstre qui marche dessus le fait sauter (ou au bout de 6 s) : 2 fois tes dégâts sur 1,5 case, et les monstres touchés restent coincés dans le trou 2 s (1 s pour un boss). Recharge 12 s.',
  chene: 'Sort Balle de sève (touche 4) : une balle qui fait germer un gland sur le monstre visé : il est enraciné 1,5 s (0,75 s pour un boss), et ses ronces piquent 0,6 fois tes dégâts à 1 case autour, toutes les 0,5 s pendant 4 s. Recharge 14 s.',
  ancestral: 'Sort Balle maudite (touche 4) : elle marque le monstre visé d\'une tête de mort pendant 4 s : il prend deux fois plus de dégâts, de toi et de tes alliés. Recharge 16 s.' };
Object.keys(TEXTES_LEG_ROUB).forEach((k) => { ['', '-rare'].forEach((r) => { const o = OBJETS['leg-' + k + '-flingue' + r]; if (o) o.pouvoir = TEXTES_LEG_ROUB[k]; }); });
/* la cawotte-bombe : un cone orange, ses fanes vertes (formes partagees) */
const GEO_CAROTTE = new T.ConeGeometry(0.5, 1.6, 10), GEO_FANE = new T.ConeGeometry(0.18, 0.7, 5), MAT_CAROTTE = new T.MeshToonMaterial({ color: '#f07a1e' }), MAT_FANE = new T.MeshToonMaterial({ color: '#4fa83a' });
GEO_CAROTTE.rotateX(Math.PI); partager(GEO_CAROTTE, GEO_FANE, MAT_CAROTTE, MAT_FANE);
function carotteModele(r0) { const g = new T.Group(), c = new T.Mesh(GEO_CAROTTE, MAT_CAROTTE); c.scale.setScalar(r0); g.add(c);
  for (let k = 0; k < 3; k++) { const f = new T.Mesh(GEO_FANE, MAT_FANE); f.scale.setScalar(r0); f.position.y = r0 * 1.0; f.rotation.z = (k - 1) * 0.5; g.add(f); } return { g, corps: null }; }
const cibleProche = (pt, r) => { if (!combat) return null; const L = combat.monstres.filter((o) => o.etat === 'actif').sort((a, b) => Math.hypot(a.x - pt.x, a.z - pt.z) - Math.hypot(b.x - pt.x, b.z - pt.z)); return L[0] && Math.hypot(L[0].x - pt.x, L[0].z - pt.z) <= r ? L[0] : (typeof cibleLeg === 'function' ? cibleLeg(12) : null); };
/* la tete de mort de la Balle maudite : une image dessinee une fois, au-dessus du monstre */
let TEX_CRANE = null;
function texCrane() { if (TEX_CRANE) return TEX_CRANE; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.shadowColor = '#b46cff'; x.shadowBlur = 18; x.fillStyle = '#f4ecff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 92px sans-serif'; x.fillText('☠', 64, 70);
  TEX_CRANE = new T.CanvasTexture(cv); return TEX_CRANE; }
const LEG_ROUB_FX = {
  wa(pt, st, c0) { /* LA PLUIE DE CAWOTTES PIEGEES (15/12/2026, « je pensais aussi au sort wabbit roublard : plein de cawottes explosives qui tombent du ciel, et si un monstre passe
       dessus ça explose », Mathieu) : il tire en l'air ; 8 cawottes retombent l'une apres l'autre sur 2 cases autour du point vise et se plantent, pointe en bas, une lueur
       rouge qui bat a leur pied ; un monstre qui passe a moins d'un tiers de case la fait sauter (1,2 fois tes degats a pres d'une case autour d'elle) ; 8 s plus tard,
       celles qui restent sautent toutes seules, l'une apres l'autre */
    const W = LEG_ROUB.wa, de = bouche(), x = pt.x, z = pt.z, y = sol(x, z), n = Math.max(1, Math.round(st.deg * W.mult * mxc())), haut = new T.Vector3(de.x, de.y + 6, de.z);
    departCoup(de, axeCanon(de, haut), { fort: true }); son('flingue', undefined, 2, -200); emettre(FX_VIF, 14, { x: de.x, y: de.y, z: de.z, r: 0.05, v: [0, 9, 0], dv: 1.2, vie: [0.3, 0.5], taille: [0.12, 0.03], c: ['#ffffff', '#ffe08a', '#f08a24'], a: 1, etire: 0.04 }); /* (le tir en l'air) */
    const pts = []; for (let k = 0; k < W.mines && pts.length < W.mines; k++) { let p = null; for (let e = 0; e < 12 && !p; e++) { const a = fxAlea() * Math.PI * 2, d = Math.sqrt(fxAlea()) * W.zone, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (solSort(X, Z) && pts.every((q) => Math.hypot(q.x - X, q.z - Z) > 0.7 * S)) p = { x: X, z: Z }; } if (p) pts.push(p); }
    const sauter = (M, fin) => { if (M.parti) return; M.parti = true; const Y = sol(M.x, M.z); jeter(M.g, M.lueur); if (combat !== c0 || c0.fin) return;
      explosion(M.x, Y + 0.1, M.z, fin ? 0.6 : 0.75); if (typeof flammesCrocaSB === 'function') flammesCrocaSB(M.x, Y, M.z, W.souffle * 0.8); autour(M.x, M.z, W.souffle).forEach((o) => blesserAvecJuice(o, n, true)); };
    const mines = [], attente = []; pts.forEach((q, k) => { const ciel = new T.Vector3(q.x + (fxAlea() - 0.5) * 2, sol(q.x, q.z) + 9, q.z + (fxAlea() - 0.5) * 2), Y = sol(q.x, q.z);
      attente.push({ t: 0.12 + k * 0.11, f: () => lancerCloche(ciel, new T.Vector3(q.x, Y + 0.2, q.z), 0.45, 0.9, '#f08a24', () => { if (combat !== c0 || c0.fin) return;
        const g = new T.Group(), r0 = 0.26, c = new T.Mesh(GEO_CAROTTE, MAT_CAROTTE); c.scale.setScalar(r0); c.rotation.x = Math.PI; g.add(c);
        for (let f = 0; f < 3; f++) { const fa = new T.Mesh(GEO_FANE, MAT_FANE); fa.scale.setScalar(r0); fa.position.y = r0 * 1.05; fa.rotation.z = (f - 1) * 0.5; g.add(fa); }
        g.position.set(q.x, Y + 0.18, q.z); g.rotation.set((fxAlea() - 0.5) * 0.5, fxAlea() * 6, (fxAlea() - 0.5) * 0.5); g.traverse((o) => { o.raycast = () => {}; }); scene.add(g); /* (plantee pointe en bas, un peu penchee) */
        const lueur = new T.Mesh(GEO_DISQUE, fxMat('#ff3b2e', 0.5)); lueur.rotation.x = -Math.PI / 2; lueur.position.set(q.x, Y + 0.04, q.z); lueur.renderOrder = 3; lueur.raycast = () => {}; scene.add(lueur);
        mottes(q.x, Y, q.z, 4, 0.5); poussiere(q.x, Y, q.z, 3, 0.5, '#8a6a48'); son('impactFleche', undefined, 2, -300);
        mines.push({ x: q.x, z: q.z, g, lueur, t: 0, parti: false }); }, (r0) => { const g = new T.Group(), c = new T.Mesh(GEO_CAROTTE, MAT_CAROTTE); c.scale.setScalar(r0); c.rotation.x = Math.PI; g.add(c); return { g, corps: null }; }) }); }); /* (au temps du jeu : la pause les retient) */
    let t = 0, fin = false; const sautes = []; effets.push((dt) => { if (combat !== c0 || c0.fin) { mines.forEach((M) => { if (!M.parti) { M.parti = true; jeter(M.g, M.lueur); } }); return true; } t += dt;
      for (let i = attente.length - 1; i >= 0; i--) if (t >= attente[i].t) { attente[i].f(); attente.splice(i, 1); }
      for (let i = sautes.length - 1; i >= 0; i--) if (t >= sautes[i].t) { sauter(sautes[i].M, true); sautes.splice(i, 1); }
      mines.forEach((M) => { if (M.parti) return; M.t += dt; const b = 0.5 + 0.5 * Math.sin(M.t * (6 + 10 * Math.min(1, t / W.duree))); M.lueur.scale.setScalar(0.45 * (0.8 + 0.4 * b)); M.lueur.material.opacity = 0.25 + 0.45 * b; /* (la lueur bat de plus en plus vite) */
        if (autour(M.x, M.z, W.declic).length) sauter(M, false); });
      if (t >= W.duree + 1.2 && !fin) { fin = true; mines.filter((M) => !M.parti).forEach((M, k) => sautes.push({ t: t + k * 0.09, M })); } /* (a la fin, celles qui restent sautent l'une apres l'autre) */
      return fin && !sautes.length && mines.every((M) => M.parti); }); },
  corail(pt, st, c0) { const x = pt.x, z = pt.z, y = sol(x, z), R = LEG_ROUB.corail.zone, n = Math.max(1, Math.round(st.deg * 2 * mxc())), rTrou = 0.75 * S;
    tirerBalle(new T.Vector3(x, y + 0.1, z), () => { if (combat !== c0 || c0.fin) return;
      const trou = new T.Mesh(new T.CircleGeometry(rTrou, 28), new T.MeshBasicMaterial({ color: '#1a1410', transparent: true, opacity: 0.85, depthWrite: false })), bord = new T.Mesh(new T.RingGeometry(rTrou * 0.92, rTrou * 1.12, 32), fxMat('#3aa6e0', 0.7));
      trou.rotation.x = bord.rotation.x = -Math.PI / 2; trou.position.set(x, y + 0.05, z); bord.position.set(x, y + 0.06, z); trou.renderOrder = 2; bord.renderOrder = 3; scene.add(trou, bord);
      poussiere(x, y, z, 6, rTrou, '#9a8a6a'); onde(x, y, z, rTrou * 1.4, '#3aa6e0', 0.35, 0.6);
      let t = 0, saute = -1; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(trou, bord); return true; }
        if (saute < 0) { bord.material.opacity = 0.45 + 0.35 * Math.sin(t * 6);
          if (t >= 6 || autour(x, z, rTrou * 0.8).length) { saute = t; explosion(x, y + 0.1, z, 1.3); onde(x, y, z, R + 0.6, '#3aa6e0', 0.4, 0.9);
            autour(x, z, R).forEach((o) => { blesserAvecJuice(o, n, true); if (o.etat === 'actif') { const D = (o.d.boss ? 1 : 2) * mxc(); o.bloqueT = Math.max(o.bloqueT || 0, D); tomberTrouRoub(o, x, z, rTrou, D, c0); } }); }
          return; }
        const k = (t - saute) / (2 * mxc() + 0.3); bord.material.opacity = 0.8 * (1 - k); trou.material.opacity = 0.85 * (1 - k); if (k >= 1) { jeter(trou, bord); trou.geometry.dispose(); bord.geometry.dispose(); return true; } }); }, { fort: true, droit: true }); },
  chene(pt, st, c0) { const cib = cibleProche(pt, 1.5 * S); if (!cib) return; const pv = new T.Vector3(cib.x, cib.m.position.y + cib.haut * 0.5, cib.z), n = Math.max(1, Math.round(st.deg * 0.6 * mxc()));
    tirerBalle(pv, (p, dir) => { if (combat !== c0 || c0.fin || cib.etat !== 'actif') return; eclatBalle(p, dir, {}); cib.bloqueT = Math.max(cib.bloqueT || 0, (cib.d.boss ? 0.75 : 1.5) * mxc());
      onde(cib.x, sol(cib.x, cib.z), cib.z, 1.2 * S, '#86b84a', 0.4, 0.8); let t = 0, pique = 0;
      effets.push((dt) => { t += dt; pique += dt; if (combat !== c0 || c0.fin || t >= 4) return true; const q = cib.etat === 'actif' ? cib : null, X = q ? q.x : pv.x, Z = q ? q.z : pv.z, Y = sol(X, Z);
        emettre(FX_VIF, 2, { x: X, y: Y + 0.15, z: Z, r: 0.6 * S, plat: true, v: [0, 1.6, 0], dv: 0.6, vie: [0.3, 0.5], taille: [0.12, 0.03], c: ['#9ad84a', '#4f8a2a', '#2e5a1a'], grav: 2, frein: 1.5 });
        if (pique >= 0.5) { pique = 0; autour(X, Z, 1 * S).forEach((o) => blesser(o, n, false)); onde(X, Y, Z, 0.9 * S, '#4f8a2a', 0.25, 0.4); } }); }, { droit: true, vol: 0.2 }); },
  ancestral(pt, st, c0) { const cib = cibleProche(pt, 1.5 * S); if (!cib) return; const pv = new T.Vector3(cib.x, cib.m.position.y + cib.haut * 0.5, cib.z), D = 4 * mxc();
    tirerBalle(pv, (p, dir) => { if (combat !== c0 || c0.fin || cib.etat !== 'actif') return; eclatBalle(p, dir, {}); onde(cib.x, sol(cib.x, cib.z), cib.z, 0.8 * S, '#a64dff', 0.35, 0.7);
      marquerRoub(cib, D); }, { fort: true, droit: true }); } };
/* (15/12/2026, « oui ajoute de vrais rochers », Mathieu) la Balle de roc : des pics de roche qui jaillissent en couronne autour du monstre (les pics de la Couronne
   du Craqueleur, 29zzh) et des cailloux projetes tout autour, en plus du seisme */
function rochersRoub(x, y, z, R) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + fxAlea() * 0.35, r = R * (0.8 + 0.2 * fxAlea()), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    picDePierre(px, sol(px, pz), pz, i, 0.85 + 0.4 * fxAlea(), 1.4); }
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(GEO_CAILLOU_CQ, MAT_PIERRE_CQ[i % 3]), a = fxAlea() * Math.PI * 2, r0 = fxAlea() * R * 0.4, r1 = R * (0.9 + fxAlea() * 0.7), s = 0.6 + fxAlea() * 0.7;
    const x0 = x + Math.sin(a) * r0, z0 = z + Math.cos(a) * r0, x1 = x + Math.sin(a) * r1, z1 = z + Math.cos(a) * r1, H = 1.2 + fxAlea() * 1.6, D = 0.55 + fxAlea() * 0.25; m.scale.setScalar(s);
    fxVie(m, D + 0.4, (k) => { const u = Math.min(1, k * (D + 0.4) / D); m.position.set(x0 + (x1 - x0) * u, y + 0.1 + Math.sin(u * Math.PI) * H, z0 + (z1 - z0) * u); m.rotation.set(k * 9, k * 7, 0);
      m.scale.setScalar(s * (k > 0.85 ? Math.max(0.01, (1 - k) / 0.15) : 1)); if (u >= 1 && !m.userData.pose) { m.userData.pose = true; poussiere(x1, y, z1, 2, 0.4, '#cdb89a'); } }); }
}
/* (15/12/2026, « l'arme corail, il tombe pas dans un trou les monstres si jamais il reste a la surface », Mathieu) le Trou piege : les monstres touches glissent
   dans le trou (un boss ou un monstre ancre reste ou il est) et s'y enfoncent jusqu'a la taille tant qu'ils sont coinces (un boss un peu seulement), puis en
   ressortent. L'enfoncement passe par mo.hop (le decalage en hauteur du monstre, 21-combat) */
function tomberTrouRoub(o, x, z, rTrou, D, c0) {
  const boss = !!(o.d.boss || o.d.demi), h = o.haut || 1.2, x0 = o.x, z0 = o.z, a = Math.atan2(x0 - x, z0 - z), dF = Math.min(Math.hypot(x0 - x, z0 - z), rTrou * 0.4);
  const xF = x + Math.sin(a) * dF, zF = z + Math.cos(a) * dF, bas = -(boss ? 0.25 : 0.55) * h, tire = !boss && !o.ancre; let t = 0, tombe = false;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || o.etat !== 'actif') { o.hop = 0; return true; }
    const g = Math.min(1, t / 0.25), e = g * g; if (tire && t <= 0.3) { o.x = x0 + (xF - x0) * e; o.z = z0 + (zF - z0) * e; }
    if (g >= 1 && !tombe) { tombe = true; poussiere(o.x, sol(o.x, o.z), o.z, 5, 0.5, '#9a8a6a'); }
    o.hop = bas * (t < 0.25 ? e : t < D ? 1 : Math.max(0, 1 - (t - D) / 0.3));
    if (t < D + 0.3) return false; o.hop = 0; return true; });
}
/* la marque : la tete de mort au-dessus du monstre, D secondes (le chef la pose aussi sur son vrai monstre quand un invite marque son reflet, 29zs) */
function marquerRoub(cib, D) { const c0 = combat; cib.marqueRoub = Math.max(cib.marqueRoub || 0, D); if (cib.__crane) return; cib.__crane = true;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: texCrane(), transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 9; scene.add(sp);
  effets.push((dt) => { if (!cib.refletM) cib.marqueRoub = Math.max(0, (cib.marqueRoub || 0) - dt);   /* (sur un reflet, c'est majReflet qui decompte, 29zs) */
    if (combat !== c0 || c0.fin || cib.etat !== 'actif' || !(cib.marqueRoub > 0)) { cib.marqueRoub = 0; cib.__crane = false; jeter(sp); return true; }
    const h = (cib.haut || 1.2) + 0.55, k = 0.75 + 0.08 * Math.sin(performance.now() / 120); sp.position.set(cib.x, cib.m.position.y + h, cib.z); sp.scale.setScalar(k); }); }
/* les degats doubles sur la cible marquee (tous les degats, de toi comme de tes allies) */
{ const blesserR = blesser; blesser = function (mo, n, gros, src) { if (mo && mo.marqueRoub > 0 && !mo.refletM) n = Math.round(n * 2); return blesserR.call(this, mo, n, gros, src); }; }   /* (chez un invite, le coup part au chef tel quel : c'est le chef, dont le vrai monstre porte la marque, qui le double) */
{ const exL = executerLeg; executerLeg = function (emp, pt, compter, tire) { const c = combat, cle = legDe(emp);
  if (!c || c.fin || classeDe() !== 'roub' || !LEG_ROUB_FX[cle] || !pt) return exL.apply(this, arguments);
  const S2 = sortLeg(cle), st = statsPerso(), pp = paysanMesh.position, u = paysanMesh.userData;
  c[cdLeg(emp)] = S2.recharge; if (compter && c.st) c.st.sorts++; if (Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05) { u.angle = Math.atan2(pt.x - pp.x, pt.z - pp.z); paysanMesh.rotation.y = u.angle; } chemin = []; arrivee = null; c.ordre = false; /* (un sort sans visee part de la ou il est : il ne se retourne pas) */
  { const R = ratonIci(); if (R) R.tir(); } toast(S2.nom + ' !', 'or');
  if (!tire && typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'leg', e: emp, o: (S_.equip && S_.equip[emp]) || null, x: q2M(pt.x), z: q2M(pt.z) }); } catch (e) { /* rien */ }   /* (les autres le voient, 29zs : son sort rejoue sur son avatar) */
  setTimeout(() => { if (combat === c && !c.fin) (window.roubLegDessin || ((k, f) => f()))(cle, () => LEG_ROUB_FX[cle](pt, st, c), pt, st, c); }, 120); }; }   /* (roubLegDessin : ses dessins, 29zzzzze-roub.js) */
window.legRoubEssai = (cle, pt, st) => LEG_ROUB_FX[cle](pt, st, combat);   /* (pour le banc) */

/* ---------- LES SORTS DES COIFFES LEGENDAIRES (13/12/2026, propositions validees par Discord, Mathieu : « Ok faisons ca ») : les trois coiffes qui ont un sort
   par classe (la Couronne du Bouftou Royal, celle du Craqueleur, le Heaume de Crocabulia) ; la Lance d'os du Chafer et la Hache du Bworker sont communes a
   toutes les classes. Recharges : celles des autres classes (10 et 12 s) ---------- */
const COIFFES_ROUB = {
  royal: { nom: 'Recul explosif', recharge: 10, portee: 6 * S, instant: true, recul: 3 * S, duree: 0.32, meche: 0.9, rayon: 1 * S, part: 1 },
  craq: { nom: 'Balle de roc', recharge: 12, portee: 10, zone: 1 * S, part: 1.5, fige: 1.5 },
  croc: { nom: 'Lance-flammes', recharge: 12, portee: 9, ouv: 0.5, duree: 4, parSec: 0.8, tic: 0.25 } };
Object.keys(COIFFES_ROUB).forEach((k) => { const L = SORTS_LEG[k], pc = L && L.parClasse; if (pc) pc.roub = Object.assign({ teinte: L.teinte }, COIFFES_ROUB[k]); });
const TEXTES_COIFFES_ROUB = {
  royal: 'Sort Recul explosif (touche 3) : dès que tu appuies, tu tires au sol et tu recules d\'un bond de 3 cases, à l\'opposé du monstre le plus proche, intouchable pendant le saut ; une petite bombe reste là où tu étais et saute aussitôt : 1 fois tes dégâts sur 1 case. Recharge 10 s. Et tes Bouftous donnent 25 % de laine en plus.',
  craq: 'Sort Balle de roc (touche 3) : une balle de pierre sur le monstre visé : il est pétrifié 1,5 s (0,75 s pour un boss), et des rochers jaillissent à 1 case autour : 1,5 fois tes dégâts. Recharge 12 s.',
  croc: 'Sort Lance-flammes (touche 3) : ton flingue crache des flammes en cône devant toi pendant 4 s (4,5 cases), qui suivent tes déplacements : chaque monstre dans le feu prend 0,8 fois tes dégâts par seconde tant qu\'il y reste, et il brûle 2 s (0,2 fois tes dégâts toutes les demi-secondes). Recharge 12 s.' };
Object.keys(TEXTES_COIFFES_ROUB).forEach((k) => { const o = OBJETS['leg-' + k]; if (!o) return; const d = Object.getOwnPropertyDescriptor(o, 'pouvoir'), lire = d && d.get ? d.get : () => d && d.value;
  Object.defineProperty(o, 'pouvoir', { get: () => (typeof S_ !== 'undefined' && S_ && S_.perso && classeDe() === 'roub' ? TEXTES_COIFFES_ROUB[k] : lire.call(o)), enumerable: true, configurable: true }); });
Object.assign(LEG_ROUB_FX, {
  royal(pt, st, c0) { const C = COIFFES_ROUB.royal, pp = paysanMesh.position, u = paysanMesh.userData, de = pp.clone(), n = Math.max(1, Math.round(st.deg * C.part * mxc()));
    const pres = autour(pp.x, pp.z, C.portee).sort((a, b) => Math.hypot(a.x - pp.x, a.z - pp.z) - Math.hypot(b.x - pp.x, b.z - pp.z))[0];
    const vers = pres ? Math.atan2(pres.x - pp.x, pres.z - pp.z) : paysanMesh.rotation.y, a = vers + Math.PI, dx = Math.sin(a), dz = Math.cos(a); /* (il garde le monstre en face et saute en arriere) */
    let L = 0; while (L < C.recul && solCouronne(de.x + dx * (L + 0.25), de.z + dz * (L + 0.25))) L += 0.25;
    const fin = { x: de.x + dx * L, z: de.z + dz * L }, duree = Math.max(0.1, C.duree * L / C.recul);
    u.angle = vers; paysanMesh.rotation.y = vers; u.enVol = true; son('flingue', undefined, 2, -300);
    explosion(de.x, sol(de.x, de.z) + 0.15, de.z, 0.6); poussiere(de.x, sol(de.x, de.z), de.z, 8, 0.8, '#c9b48e');
    bombeAuSol(de.x, de.z, C.meche, C.rayon, 0.8, () => autour(de.x, de.z, C.rayon).forEach((o) => blesserAvecJuice(o, n, true)));
    let t = 0; effets.push((dt) => { t += dt; if (combat !== c0) { u.enVol = false; return true; }
      const k = Math.min(1, t / duree), e = 1 - (1 - k) * (1 - k), x = de.x + (fin.x - de.x) * e, z = de.z + (fin.z - de.z) * e, cel = caseIci(x, z);
      u.y = hauteurSol(x, z, cel); paysanMesh.position.set(x, u.y + Math.sin(k * Math.PI) * 0.6, z); paysanMesh.rotation.y = vers;
      if (fxAlea() < 0.5) emettre(FX_FUM, 1, { x, y: u.y + 0.3, z, r: 0.2, v: [0, 0.6, 0], vie: [0.4, 0.7], taille: [0.3, 0.9], c: ['#6a5a4a', '#a89a88'], a: 0.4, frein: 1.2 });
      if (k < 1) return false; paysanMesh.position.y = u.y; if (cel && praticable(cel)) u.cellule = cel; u.enVol = false; poussiere(x, u.y, z, 5, 0.6, '#c9b48e'); return true; }); },
  craq(pt, st, c0) { const C = COIFFES_ROUB.craq, cib = cibleProche(pt, 1.5 * S); if (!cib) return; const pv = new T.Vector3(cib.x, cib.m.position.y + cib.haut * 0.5, cib.z), n = Math.max(1, Math.round(st.deg * C.part * mxc()));
    tirerBalle(pv, (p, dir) => { if (combat !== c0 || c0.fin) return; eclatBalle(p, dir, {}); const x = cib.x, z = cib.z, y = sol(x, z);
      seisme(x, y, z, C.zone * 0.8); rochersRoub(x, y, z, C.zone); autour(x, z, C.zone).forEach((o) => blesserAvecJuice(o, n, true));
      if (cib.etat !== 'actif') return; const D = (cib.d.boss ? C.fige / 2 : C.fige) * mxc(); cib.bloqueT = Math.max(cib.bloqueT || 0, D);
      const gangue = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshToonMaterial({ color: '#9a8f80', transparent: true, opacity: 0.55, flatShading: true })); scene.add(gangue); /* (une gangue de pierre autour du monstre, qui s'effrite a la fin) */
      let t = 0; effets.push((dt) => { t += dt; const fini = combat !== c0 || c0.fin || cib.etat !== 'actif' || t >= D;
        if (fini) { poussiere(cib.x, sol(cib.x, cib.z), cib.z, 8, 0.7, '#9a8f80'); jeter(gangue); gangue.geometry.dispose(); gangue.material.dispose(); return true; }
        const h = cib.haut || 1.2, r = Math.max(0.6, 0.45 * h + 0.3 * ((cib.d && cib.d.ombre) || 1)); gangue.position.set(cib.x, cib.m.position.y + h * 0.5, cib.z); gangue.scale.set(r, h * 0.62, r); }); }, { fort: true, droit: true }); },
  croc(pt, st, c0) { /* (13/12/2026, « ca crache des flammes en cone devant nous, 0,8 fois les degats par seconde pendant 4 secondes ; il faut continuer de toucher
       la cible pour continuer les degats ; plus la brulure classique », Mathieu) : un jet continu de 4 s, qui suit le perso (« c'est un lance-flammes, donc ca se dirige en fonction du deplacement de notre personnage », Mathieu) ; toutes les
       0,25 s, chaque monstre dans le cone prend le quart de 0,8 fois tes degats, et il brule (la brulure de Crocabulia) */
    const C = COIFFES_ROUB.croc, pp = paysanMesh.position, u = paysanMesh.userData, P = FEU_ORANGE, n = Math.max(1, Math.round(st.deg * C.parSec * C.tic * mxc()));
    let a = Math.atan2(pt.x - pp.x, pt.z - pp.z), t = 0, tic = 0, son0 = 0;
    son('flamme'); flashLumiere(pp.x + Math.sin(a), pp.y + 1, pp.z + Math.cos(a), P.flash, 3, 6, 0.5);   /* (le souffle enregistre dure tout le sort, 14/12/2026) */
    effets.push((dt) => { t += dt; tic += dt; son0 += dt;
      if (combat !== c0 || c0.fin || t >= C.duree) return true;
      a = paysanMesh.rotation.y; /* (le jet part toujours devant lui : il tourne quand il marche) */
      const dx = Math.sin(a), dz = Math.cos(a), b = bouche(); b.x += dx * 0.2; b.z += dz * 0.2; const v = C.portee * 1.85, nb = Math.max(2, Math.round(dt * 90));
      for (let i = 0; i < nb; i++) { const e = (fxAlea() - 0.5) * C.ouv * 1.7, ve = (fxAlea() - 0.45) * 0.2, ca = Math.cos(e), sa = Math.sin(e), vx = (dx * ca - dz * sa) * v * fxEntre(0.85, 1.1), vz = (dz * ca + dx * sa) * v * fxEntre(0.85, 1.1);
        emettre(FX_VIF, 1, { x: b.x, y: b.y, z: b.z, v: [vx, ve * v - 0.4, vz], vie: [0.42, 0.58], taille: [0.08, 0.95], c: P.vif, a: 0.9, frein: 0.9, grav: -1.4, vrot: 3, entree: 0.03 });
        if (i % 3 === 0) emettre(FX_LUM, 1, { x: b.x, y: b.y, z: b.z, v: [vx * 0.92, ve * v - 0.3, vz * 0.92], vie: [0.35, 0.5], taille: [0.12, 1.4], c: P.lum, a: 0.35, frein: 0.9, grav: -1.4 }); }
      if (fxAlea() < 0.35) emettre(FX_FUM, 1, { x: b.x + dx * C.portee * 0.75, y: b.y, z: b.z + dz * C.portee * 0.75, r: 0.6, v: [dx * 2, 1.6, dz * 2], vie: [0.9, 1.4], taille: [0.7, 2.2], c: ['#3a2e28', '#7a706a'], a: 0.4, frein: 1.2, vrot: 1, entree: 0.25 });
      if (tic >= C.tic) { tic -= C.tic; c0.monstres.forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - pp.x, o.z - pp.z); let e = Math.atan2(o.x - pp.x, o.z - pp.z) - a; e = Math.atan2(Math.sin(e), Math.cos(e));
        if (d < C.portee && Math.abs(e) < C.ouv + Math.atan2(0.3 * (o.d.ombre || 1), Math.max(0.5, d))) { blesser(o, n, false); brulerCroc(o, st); } }); }
      return false; }); } });

/* ---------- les branchements dans le jeu ---------- */
{ const sortT = BOUTONS_SORT.sort.tirer; BOUTONS_SORT.sort.tirer = function (v, pt) { if (classeDe() !== 'roub') return sortT.apply(this, arguments); annulerVisee(); if (combat.st) combat.st.sorts++; tirEventail(pt); if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'sort', x: q2M(pt.x), z: q2M(pt.z) }); } catch (e) { /* rien */ } }; }
{ const viseeU = BOUTONS_SORT.ulti.visee; BOUTONS_SORT.ulti.visee = function () { if (classeDe() === 'roub' && S_.ulti === 'zone') return { quoi: 'ulti', id: 'zone', rayon: ROUB.ulti.zone.rayon, teinte: '#ffb24a', proche: true }; return viseeU.apply(this, arguments); }; }   /* (31/12/2026, « sa bombe ulti, on voit plus ou on la lance [...] j'aime bien rester appuyer sur la touche du sorts pour voir ou ca part », Mathieu : sa vraie zone se montre tant que la touche est tenue, d'elle-meme sur le monstre le plus proche (proche, dgPointAuto, 24b-doigt.js), et elle part au lacher ; du 17/12 au 31/12 elle partait a l'appui, sans visee) */
{ const viseeR = BOUTONS_SORT.sort.visee; BOUTONS_SORT.sort.visee = function () { if (classeDe() !== 'roub') return viseeR.apply(this, arguments); return { quoi: 'sort', cone: true, texte: 'Vise : les six balles partent vers la souris.', ouv: ROUB.eventail.ouv, rayon: ROUB.eventail.portee, portee: ROUB.eventail.portee, teinte: '#ffb24a', libre: true }; }; }
/* (la recharge du sort et les icones des ultis : branches 'roub' dans rechargeSort, 18-geliere.js, et srcUlti, 22-sorts.js, deux constantes) */
{ const exU = executerUlti; executerUlti = function (id, c, pt) {
  if (classeDe() !== 'roub' || !combat) return exU.apply(this, arguments);
  if (id === 'zone' && pt && !(typeof ULTI_EN_ECHO !== 'undefined' && ULTI_EN_ECHO)) c = null;   /* (31/12/2026 : la ou l'on vise ; chez un allie aussi, au point annonce) */
  else if (id === 'zone') { const cz = plusProcheMonstre(paysanMesh.position);   /* (20/12/2026, « qu'on la jette sur l'ennemi le plus proche de nous tout simplement », Mathieu : sans limite de distance, 5 cases avant) */ c = cz || null; pt = cz ? { x: cz.x, z: cz.z } : { x: paysanMesh.position.x, z: paysanMesh.position.z }; }   /* (19/12/2026 : la Bombe a retardement part sur le monstre le plus proche, sinon a ses pieds) */
  const pp = paysanMesh.position, u = paysanMesh.userData, q = c ? { x: c.x, z: c.z } : pt; if (!q) return;
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; if (Math.hypot(q.x - pp.x, q.z - pp.z) > 0.1) { u.angle = Math.atan2(q.x - pp.x, q.z - pp.z); paysanMesh.rotation.y = u.angle; }   /* (la bombe a ses pieds : il garde son cap) */
  toast(nomUlti(id) + ' !', 'or'); { const R = ratonIci(); if (R) R.tir(); }
  if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'ulti', id, u: c ? uidDeM(c) : 0, x: q2M(q.x), z: q2M(q.z) }); } catch (e) { /* rien */ }
  setTimeout(() => { if (combat) sourceUlti(id, () => ULTIS_ROUB[id](q, c)); }, 180); }; }
/* le son du geste d'attaque : la balle joue le sien au depart du coup (sinon le Roublard ferait le bruit d'une epee) */
{ const sonR = son; son = function (nom) { if (nom === 'epee' && combat && classeDe() === 'roub') return; if ((nom === 'flingue' || nom === 'boum') && ROUB.son && ROUB.son !== 'A') { const a = [...arguments]; a[0] = nom + ROUB.son; return sonR.apply(this, a); } return sonR.apply(this, arguments); }; }   /* (ROUB.son : A, B ou C, les trois facons du tir et de l'explosion, 15-sons.js, au choix de Mathieu) */
/* le modele : le raton (traces/perso-v2/essai-raton.js) se charge des que le perso est un Roublard */
let ESSAI_RATON = null;
const chargerEssaiRaton = () => ESSAI_RATON || (ESSAI_RATON = new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/essai-raton.js?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
setInterval(() => { if (typeof classeDe !== 'function' || classeDe() !== 'roub' || window.RATON2 || window.__ratonCharge) return; window.__ratonCharge = true;
  chargerEssaiRaton();
  if (!/[?&](iop2|osa2|cra2)=/i.test(location.search) && !window.__essaiCommun) { window.__essaiCommun = true; const s2 = document.createElement('script'); s2.src = 'traces/perso-v2/essai-commun.js?v=' + Date.now(); document.head.appendChild(s2); } }, 200);
/* (13/12, « quand t'arrives c'est un Iop », Mathieu : tant que le raton charge, l'ancien perso reste cache, on ne voit personne plutot qu'un Iop) */
{ const cacher = () => { requestAnimationFrame(cacher); if (window.RATON2 || typeof paysanMesh === 'undefined' || !paysanMesh || typeof classeDe !== 'function') return; try { if (classeDe() === 'roub') { if (paysanMesh.visible) { paysanMesh.visible = false; cacher.fait = true; } } else if (cacher.fait) { paysanMesh.visible = true; cacher.fait = false; } } catch (e) { /* rien */ } }; requestAnimationFrame(cacher); }   /* (essai-commun.js : le portrait de la fiche pris sur le raton, les objets d'essai, comme les autres persos refaits) */
/* ?roub=1 (ou =f) : la page d'essai ouvre le mode test et passe la ferme en Roublard (essai-classes.html) */
if (/[?&]roub=(1|f)/i.test(location.search)) (async () => { const att = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let k = 0; k < 400 && !(typeof paysanMesh !== 'undefined' && paysanMesh && typeof entrerModeTest === 'function' && typeof S_ !== 'undefined' && S_.perso); k++) await att(250);
  await att(1500); try { if (!MODE_TEST) entrerModeTest(); await att(400); if (/[?&]roub=f/i.test(location.search)) S_.perso.sexe = 'f'; changerClasseTest('roub'); try { fermerModale(); } catch (e) {} toast('Roublard en mode test : rien n\'est enregistré.', 'or'); } catch (e) { console.warn('roublard', e); } })();
/* ---------- LE ROUBLARD AU LABO A PLUSIEURS (14/12/2026, « pour le labo vas-y, mets tout ce qu'il faut faire, et verifie qu'on aura pas de bugs bizarres », Mathieu) ----------
   - chez les autres, un coequipier Roublard est un raton (essai-raton.js, creerRaton) qui suit son avatar (29zr), avec sa tenue (coiffe, cape, flingue de son arme) ;
     son avatar de base (le perso du jeu) reste cache, il sert seulement a porter sa place et ses gestes ;
   - ses attaques, son Tir en eventail, ses ultis et ses sorts legendaires sont annonces (plus haut) et rejoues sur son raton (29zs, rejouer), pour l'oeil seulement ;
   - ses entraves (trou piege, balle de seve, balle de roc, givre) et sa brulure passaient deja au chef (29zs) ; la tete de mort de la Balle maudite y passe aussi :
     le chef la pose sur son vrai monstre, qui prend alors deux fois les degats de tout le monde. */
if (typeof rejouer === 'function') { const rj0 = rejouer; rejouer = function (A, P) {
  if (!A || A.classe !== 'roub' || !P || P.k !== 'sort') return rj0.apply(this, arguments);
  const ctx = ctxAvatar(A); if (!ctx || ctx.fini) return false; majProxies(ctx); REJEU.n++;
  dansRejeu(ctx, () => { ctx.fc.cdSort = 0; tirEventail({ x: P.x, z: P.z }); }); return true; }; }
if (typeof CHAMPS_ALLIE !== 'undefined' && !CHAMPS_ALLIE.includes('marqueRoub')) CHAMPS_ALLIE.push('marqueRoub');
if (typeof appliquerAllie === 'function') { const aa0 = appliquerAllie; appliquerAllie = function (P) { const r = aa0.apply(this, arguments);
  try { (P && P.st || []).forEach(([u, f, v]) => { if (f !== 'marqueRoub' || !(v > 0)) return; const mo = monstreUid(u); if (mo && mo.etat === 'actif') marquerRoub(mo, v); }); } catch (e) { /* rien */ }
  return r; }; }
/* le raton d'un coequipier : cree avec son avatar, retire avec lui */
const tenueDe = (A) => { const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || {}; return Object.assign({ perso: { classe: 'roub', sexe: t.sexe === 'f' ? 'f' : 'm', look: t.look || '' }, equip: { coiffe: t.coiffe || null, cape: t.cape || null, arme: t.arme || null }, jets: {}, eveils: {} }, typeof skinsCoeq === 'function' ? skinsCoeq(A.id) : {}); };
async function ratonAvatar(A) {
  if (A.raton || A.ratonEnCours) return; A.ratonEnCours = true;
  try { await chargerEssaiRaton(); if (!window.creerRaton || !MULTI.avatars.has(A.id) || MULTI.avatars.get(A.id) !== A) return;
    for (let k = 0; k < 15 && !(typeof TENUES !== 'undefined' && TENUES.de[A.id]); k++) await new Promise((r) => setTimeout(r, 200));   /* (sa tenue dit si c'est un raton ou une ratonne) */
    const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || null;
    A.raton = await creerRaton({ local: false, femme: !!(t && t.sexe === 'f'), cible: () => A.g, etat: () => tenueDe(A), roub: () => true,
      enCombat: () => !!(typeof combat !== 'undefined' && combat && !combat.fin && typeof lieu !== 'undefined' && lieu === 'donjon'),
      aTerre: () => !!(A.cible && A.cible.tr), cibleCombat: () => null });
    if (MULTI.avatars.get(A.id) !== A) { A.raton.fin(); A.raton = null; }
  } catch (e) { console.warn('raton coequipier', e); } finally { A.ratonEnCours = false; } }
if (typeof creerAvatar === 'function') { const ca0 = creerAvatar; creerAvatar = function (P) { const A = ca0.apply(this, arguments);
  if (A && A.classe === 'roub') { A.g.visible = false; ratonAvatar(A); } return A; }; }   /* (son perso de base reste cache : on voit le raton des qu'il est charge, jamais un autre perso) */
if (typeof retirerAvatar === 'function') { const ra0 = retirerAvatar; retirerAvatar = function (id) { const A = MULTI.avatars.get(id); try { if (A && A.raton) { A.raton.fin(); A.raton = null; } } catch (e) { /* rien */ } return ra0.apply(this, arguments); }; }
window.ROUB = ROUB; window.LEG_ROUB_FX = LEG_ROUB_FX; window.ROUB_FX = { tirerBalle, eclatBalle, explosion, bombeAuSol, poserBombe, tirEventail, ULTIS_ROUB, departCoup, blesserAvecJuice, premierSurLigne, compterBalle, mecheCollee }; /* (les quatre derniers : les sorts de base du Roublard, 29zzz-sorts-base.js, 15/12/2026) */
}
if (ROUB.actif) brancherRoublard();
/* EN LIGNE, DANS LE MODE TEST DE MATHIEU SEULEMENT (13/12/2026, « dans le mode test met moi le roublard avec tout de connecte », puis au formulaire
   « En ligne, mode test », Mathieu) : hors local, rien du Roublard n'existe au chargement (ni classe, ni flingues, ni sons) ; il se branche en entier quand
   le compte admin (estAdmin : compteTest) entre dans le mode test, ou rien n'est enregistre. « Quitter le mode test » recharge la page : il disparait.
   Le raton et ses pieces viennent de traces/perso-v2/ et assets/modeles/essais/persos/, copies sur le site pour lui. Les joueurs n'y ont jamais acces. */
else if (typeof entrerModeTest === 'function') { const emtRoub = entrerModeTest; entrerModeTest = function () { const r = emtRoub.apply(this, arguments);
  try { if (MODE_TEST && !ROUB.actif && typeof estAdmin === 'function' && estAdmin()) { ROUB.actif = true; brancherRoublard(); if (modaleOuverte === 'mode-test' && typeof ouvrirModeTest === 'function') ouvrirModeTest(); } } catch (e) { console.warn('roublard', e); }
  return r; }; }
/* LA VISEE DES BOMBES DU ROUBLARD (14/12/2026, « la bombe elle va generalement sur des monstres moins [proches], il faudrait qu'elle aille sur le monstre le plus
   proche de nous par defaut », Mathieu) : les ultis lances (la bombe, la grenade) partent vises sur le monstre le plus proche du perso, plus sur la cible du moment */
{ const viserRoubR = viser; viser = function (v) { viserRoubR.apply(this, arguments);
  if (classeDe() !== 'roub' || !visee || visee !== v || v.quoi !== 'ulti' || v.id === 'mono' || !combat) return;
  const pp = paysanMesh.position, ok = combat.monstres.filter((o) => o.etat === 'actif' && !invul(o)), L = ok.length ? ok : combat.monstres.filter((o) => o.etat === 'actif');
  let m = null, d = Infinity; L.forEach((o) => { const e = Math.hypot(o.x - pp.x, o.z - pp.z); if (e < d) { d = e; m = o; } });
  if (m) visee.point = new T.Vector3(m.x, m.m.position.y, m.z); }; }
