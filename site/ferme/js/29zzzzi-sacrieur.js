'use strict';
/* LE SACRIEUR (24/12/2026, Mathieu : « un berserker qui manipule le sang, il a un profil plutôt tank sacrificiel » ; pieds et poings ; « tous ses sorts volent de la vie,
   sauf les sorts de soutien » ; « plus il a peu d'hp plus il cogne fort, et plus il réduit les dégâts aussi » ; « son sort de base, un sort de sang où il vole la vie de ses
   adversaires, une base fixe + un % des hp de la cible » ; « des transformations en fonction de son % de vie, de plus en plus violent et enragé avec son sang »).
   A L'ESSAI : en local, et dans le mode test du compte admin quand SACRI_PRET sera vrai (tant que son modele n'est pas pret, rien n'apparait en ligne). Detail : SACRIEUR.md.
   - passif, le PRIX DU SANG : chaque % de vie qui manque donne 1 % de degats en plus (80 au plus) et 0,4 % de degats subis en moins (30 au plus) ;
   - LA FLAQUE DE SANG : ronde, autour de lui, elle grandit quand sa vie baisse (de 0,8 a 2 cases) et aspire chaque seconde la vie des monstres qui marchent dedans ;
   - attaque : cinq coups de poing et de pied, le cinquieme tourne et touche tout autour ; ils rendent 10 % de leurs degats (1 % de sa vie max par seconde au plus) ;
   - SAIGNEE (sort de base) : le sang des monstres vises revient dans ses poings ; - BOUCHERIE (30) : des chaines les tirent sur lui, puis deux lames de sang ;
   - SACRIFICE (60) : il paie de sa vie, des lances de sang jaillissent ; - TRANSFUSION (90, soutien) : il donne sa vie, un bouclier de sang ;
   - ultis : SANG FIGE (ralentit), MAREE DE SANG (la faux), MISE A MORT (le couperet).
   Payer sa vie ne peut jamais le tuer. Du sang en aplats, facon dessin anime : jamais de plaie ni de chair. */
const SACRI_PRET = true;   /* (allume le 25/12/2026 : la classe apparait dans le mode test de Mathieu, sur son seul compte ; false : nulle part en ligne) */
const SACRI = { actif: (typeof TEST !== 'undefined' && !!TEST) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname),
  portee: 1 * S,
  prix: { deg: 0.8, degMax: 0.6, res: 0.4, resMax: 0.3 },
  etapes: [0.7, 0.5, 0.3], retour: 0.05,                                                   /* (sous 70, 50 et 30 % de vie ; on ne revient en arriere que 5 points au-dessus) */
  flaque: { seuil: 0.9, plein: 0.2, rMin: 0.5 * S, rMax: 1.1 * S, deg: 0.15, rend: 0.003, rendMax: 0.012 },   /* (de 90 a 20 % de vie ; par seconde : part de ses degats a chaque monstre dedans, et sa vie rendue par monstre) */
  coups: { vol: 0.1, parSeconde: 0.01, tour: 5, rayon: 1.5 * S, part: 0.5 },
  saignee: { recharge: 8, portee: 4 * S, rayon: 1.6 * S, base: 1, pct: 0.08, pctMax: 1.2, rend: 0.025, rendMax: 0.1 },
  boucherie: { recharge: 10, rayon: 4 * S, prises: 8, coupe: 1.7 * S, mult: 1.6, tient: 2.5, laisse: 2 * S, lent: 0.8, rend: 0.025, rendMax: 0.1 },
  sacrifice: { recharge: 11, rayon: 2.2 * S, cout: 0.15, mult: 3.4, pctVie: 0.1, rend: 0.03, rendMax: 0.12 },
  transfusion: { recharge: 14, cout: 0.1, bouclier: 0.2, duree: 6, rayon: 5 * S },
  ulti: { gel: { rayon: 3, part: 1, lent: 5, rend: 0.02, rendMax: 0.1 }, zone: { rayon: 3, part: 1, tours: 3, pctVie: 0.06, rend: 0.02, rendMax: 0.12 }, mono: { part: 5, acheve: 7, seuil: 0.3, pctVie: 0.12, rend: 0.1 } } };
window.SACRI = SACRI;
const SANG = '#c1102a', SANG2 = '#ee2b43', SANG3 = '#7d0a1e', SANG4 = '#ff9aa0';

/* le passif, lu par statsPerso (21-combat.js) ; 1 pour toutes les autres classes et hors combat */
function manqueSacri() { try { return combat && !combat.fin && combat.pvMax > 0 && classeDe() === 'sacri' ? Math.max(0, Math.min(1, 1 - combat.pv / combat.pvMax)) : 0; } catch (e) { return 0; } }
function souffranceSacri() { const m = manqueSacri(); return m > 0 ? 1 + Math.min(SACRI.prix.degMax, m * SACRI.prix.deg) : 1; }

function brancherSacrieur() {
const pc = (x) => String(Math.round(x * 1000) / 10).replace('.', ','), c1 = (x) => String(x).replace('.', ','), cases = (u) => c1(Math.round(u / S * 10) / 10) + ' case' + (u / S >= 2 ? 's' : '');
/* ---------- la classe : ses chiffres, ses textes ---------- */
Object.defineProperty(STATS_CLASSE, 'sacri', { value: { pv: (l) => 100 + 19 * l, deg: (l) => Math.round(8 + 1.5 * l), cadence: 0.9, portee: SACRI.portee }, enumerable: false, configurable: true });
Object.defineProperty(ARMES, 'sacri', { value: ['poings', 'Bandages'], enumerable: false, configurable: true });
CLASSES.push({ id: 'sacri', nom: 'Sacrieur', ico: '🩸', desc: 'Il se bat à mains nues et manipule le sang. Moins il lui reste de vie, plus il cogne et mieux il encaisse. Ses coups et ses sorts lui rendent de la vie, et il peut en donner pour frapper ou protéger.', sort: 'Saignée', tunique: '#8e0a20',
  role: 'Tank, au corps à corps', niveau: ['Difficile', 'difficile'], rang: 3, lignes: ['Moins il a de vie, plus il frappe fort et mieux il encaisse.', 'Ses coups et ses sorts lui rendent de la vie.'], sortTxt: 'le sang des monstres visés revient dans ses poings.', essai: true });
document.head.insertAdjacentHTML('beforeend', '<style>.cc2-scene .parts-sacri i,.heros .parts-sacri i{width:5px;height:7px;border-radius:50% 50% 50% 50%/65% 65% 38% 38%;background:#ff6a55;animation-name:heros-braise}</style>'); /* (des gouttes de sang qui montent, sur sa carte) */
setTimeout(() => { if (typeof COUL_CLASSE !== 'undefined') COUL_CLASSE.sacri = ['#7d0c1e', '#ff8a8f'];  if (typeof FORCES_CLASSES !== 'undefined') FORCES_CLASSES.sacri = ['Blessé, il devient terrible : il frappe plus fort, encaisse mieux et se soigne dans le sang des monstres.', 'En pleine forme, il tape moins fort que les autres, et il doit aller au contact. Reste dans la mêlée, mais garde un sort pour te soigner.']; }, 0);
const G0 = SACRI.saignee, P0 = SACRI.prix, A0 = SACRI.coups, Q0 = SACRI.flaque;
SORTS.sacri = [['Poings et pieds', 'Au contact, cinq coups différents. Le ' + A0.tour + 'e est un coup de pied tournant : il touche aussi les monstres autour (' + pc(A0.part) + ' % de ses dégâts). Ses coups lui rendent ' + pc(A0.vol) + ' % de leurs dégâts, ' + pc(A0.parSeconde) + ' % de sa vie max par seconde au plus.'],
  ['Saignée', 'Il vise un point (' + Math.round(G0.portee / S) + ' cases au plus) : le sang des monstres autour (' + cases(G0.rayon) + ') est arraché et revient dans ses poings : ' + (G0.base === 1 ? '' : c1(G0.base) + ' fois ') + 'ses dégâts, plus ' + pc(G0.pct) + ' % de la vie max du monstre (' + c1(G0.pctMax) + ' fois ses dégâts au plus pour cette part). Chaque monstre touché lui rend ' + pc(G0.rend) + ' % de sa vie max, ' + pc(G0.rendMax) + ' % au plus.']];
window.enBrefSacri = () => ({ passif: ['Prix du sang : chaque % de vie qui lui manque donne ' + c1(P0.deg) + ' % de dégâts en plus (' + pc(P0.degMax) + ' % au plus) et ' + c1(P0.res) + ' % de dégâts subis en moins (' + pc(P0.resMax) + ' % au plus)', 'Flaque de sang : sous ' + pc(Q0.seuil) + ' % de vie, une flaque s\'étend autour de lui, de ' + cases(Q0.rMin) + ' à ' + cases(Q0.rMax) + ' selon la vie qui lui manque. Chaque seconde, elle inflige ' + pc(Q0.deg) + ' % de ses dégâts aux monstres dedans et lui rend ' + pc(Q0.rend) + ' % de sa vie max par monstre (' + pc(Q0.rendMax) + ' % au plus)', 'Vol de vie : ses coups lui rendent ' + pc(A0.vol) + ' % de leurs dégâts, ' + pc(A0.parSeconde) + ' % de sa vie max par seconde au plus'],
  sort: 'Saignée : ' + c1(G0.base) + ' fois ses dégâts + ' + pc(G0.pct) + ' % de la vie max du monstre, dans la zone visée, et lui rend ' + pc(G0.rend) + ' % de sa vie max par monstre touché', passifSort: '' });
window.passifsSacri = () => [['Prix du sang', '+' + c1(P0.deg) + ' % de dégâts et -' + c1(P0.res) + ' % de dégâts subis par % de vie qui manque'], ['Flaque de sang', 'elle grandit quand sa vie baisse et aspire celle des monstres dedans'], ['Vol de vie', 'ses coups rendent ' + pc(A0.vol) + ' % de leurs dégâts']];
ULTIS.zone.nom.sacri = 'Marée de sang'; ULTIS.gel.nom.sacri = 'Sang figé'; ULTIS.mono.nom.sacri = 'Mise à mort';
const UZ = SACRI.ulti.zone, UG = SACRI.ulti.gel, UM = SACRI.ulti.mono;
window.DESC_ULTIS_SACRI = { zone: 'Une grande faux de sang tourne ' + UZ.tours + ' fois autour de lui : à chaque tour, son attaque, et au dernier, ' + pc(UZ.pctVie) + ' % de sa vie max en plus.',
  gel: 'Le sang des monstres proches coagule en cristaux : ils prennent son attaque et restent très ralentis pendant ' + UG.lent + ' s.',
  mono: 'Un couperet de sang s\'abat sur un seul monstre : ' + UM.part + ' fois son attaque (' + UM.acheve + ' fois s\'il lui reste moins de ' + pc(UM.seuil) + ' % de vie), plus ' + pc(UM.pctVie) + ' % de sa vie max.' };
/* ses gantelets (25/12/2026, blender/armes-classes, montres par traces/perso-v2/sacrieur-armes.js) : une paire par panoplie, aux chiffres de l'epee du Iop de la meme panoplie (meme profil, au contact) */
Object.keys(OBJETS).filter((k) => /^arme-epee-/.test(k) || /^leg-.+-epee$/.test(k)).forEach((k) => { const o = OBJETS[k], chg = (x) => x.replace(/^arme-epee-/, 'arme-poings-').replace(/-epee$/, '-poings'), id = chg(k), th = id.replace(/^(arme-poings|leg)-/, '').replace(/-poings$/, '').replace(/-rare$/, ''), ic = { couverclard: 'scieur', mechecourte: 'assassin', wa: 'wawabbit' }[th] || th;
  if (OBJETS[id]) return; OBJETS[id] = Object.assign({}, o, { id, classe: 'sacri', type: o.type ? 'poings' : o.type, visuel: undefined, cale: undefined, icone: 'arme-poings-' + ic, stats: Object.assign({}, o.stats), nom: o.nom.replace(/^Épée/, 'Gantelets'), base: o.base ? chg(o.base) : o.base }); });
setTimeout(() => { try { if (typeof CLASSES_CONTACT !== 'undefined') CLASSES_CONTACT.sacri = 'Sacrieur'; if (typeof BUGS_CLASSES !== 'undefined') BUGS_CLASSES.sacri = 'Sacrieur'; if (typeof COUL_MULTI !== 'undefined') COUL_MULTI.sacri = SANG2; } catch (e) { /* rien */ } }, 0);
if (typeof SQ_SB !== 'undefined') SQ_SB.push(() => window.SACRI2);
/* son fichier 3D, une fois pour tout le monde (le perso, l'apercu de la creation, ses couleurs) ; VERSION : a changer a chaque nouveau fichier */
/* (25/12/2026, « commence a travailler sur la sacri femme », Mathieu) l'homme et la femme : un dossier chacun, les memes noms dedans. SACRI_MODELE lui-meme est la fiche de l'homme, SACRI_MODELE.femme la sienne (k : sa taille
   sur celle de l'homme), fiche(femme) rend la bonne ; usages : combien de persos s'en servent, vider() libere le modele quand plus personne ne le porte (un seul des deux reste charge). Les armes de sang et les coiffes sont partagees. */
const SACRI_FICHE = (F) => Object.assign(F, { gl: null, usages: 0,
  charger: () => F.gl || (F.gl = new Promise((ok, ko) => chargeur.load(F.dos + 'sacri-dessin.glb?v=' + F.version, (gl) => { gl.scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { F.gl = null; throw e; })),
  vider: () => { const p = F.gl; F.gl = null; if (typeof COULEURS_PERSO !== 'undefined') COULEURS_PERSO.cache[F.nom] = null; if (p) p.then((gl) => SACRI_MODELE.jeter(gl)).catch(() => {}); } });
const SACRI_MODELE = { nom: 'sacriD', dos: 'assets/modeles/essais/persos/sacri-dessin/', version: '5',
  femme: SACRI_FICHE({ nom: 'sacriF', dos: 'assets/modeles/essais/persos/sacri-dessin-f/', version: '2', k: 0.964324 }), fiche: (f) => (f ? SACRI_MODELE.femme : SACRI_MODELE),
  jeter: (gl) => gl.scene.traverse((x) => { if (!x.isMesh) return; x.geometry.dispose(); const m = x.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }),
  /* une seule matiere : la palette a quatre tons (uv : la colonne de la teinte, et l'ombre des creux ; la rangee : la lumiere, du haut a gauche de l'ecran, comme tout le rendu
     du jeu, RENDU_B). window.SACRI_COULEUR = 'A' a 'D' : les quatre tenues de la planche, l'une sous l'autre dans la palette (A gardee par Mathieu le 24/12/2026) */
  rangee: () => Math.max(0, 'ABCD'.indexOf(window.SACRI_COULEUR || 'A')),
  matiere(map, armes) { map.encoding = T.LinearEncoding; map.generateMipmaps = false; map.minFilter = map.magFilter = T.NearestFilter; map.needsUpdate = true; const uQ = { value: SACRI_MODELE.rangee() };
    const m = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: !armes, side: T.FrontSide }); m.userData.uQ = uQ; m.name = armes ? 'armes' : 'peau';   /* (FrontSide : le trait est une coque retournee) */
    m.onBeforeCompile = (sh) => { sh.uniforms.uDirB = RENDU_B.dir; sh.uniforms.uQ = uQ; sh.fragmentShader = 'uniform vec3 uDirB; uniform float uQ;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
      'float kS = clamp( dot( normalize( vNormal ), uDirB ) * 0.5 + 0.5 - vUv.y, 0.004, 0.996 );\ngl_FragColor = vec4( texture2D( map, vec2( vUv.x, ( uQ + kS ) * 0.25 ) ).rgb + totalEmissiveRadiance, diffuseColor.a );'); };
    m.customProgramCacheKey = () => 'sacri-dessin' + (armes ? '-armes' : ''); return m; } };
SACRI_FICHE(SACRI_MODELE); window.SACRI_MODELE = SACRI_MODELE;
if (typeof CP_MODELES !== 'undefined') [SACRI_MODELE, SACRI_MODELE.femme].forEach((F) => { COULEURS_PERSO.fiches.push(F.nom);
  CP_MODELES[F.nom] = { charger: F.charger, matieres: { peau: null }, clip: 'repos', vue: [0.93, 4.9], zones: [[21, 'Peau', ['peau', 'peauf', 'encrep', 'levref']], [22, 'Cheveux', ['cheveux', 'cheveux2']], [23, 'Tissu', ['vert', 'vertf', 'vertm']], [24, 'Motifs', ['motif']], [25, 'Pantalon', ['noir']], [26, 'Jupe', ['olive']], [27, 'Ceinture', ['sangle']], [28, 'Boucle', ['acier']], [29, 'Bandages', ['lin', 'lin2']]],
    apercu(gl) { const g = T.SkeletonUtils.clone(gl.scene), la = ['corps', 'avbras', 'tatouage', 'e1', 'mainD', 'mainG']; let mat = null; g.traverse((x) => { if (!x.isMesh) return; mat = mat || SACRI_MODELE.matiere(x.material.map); x.visible = la.includes(x.name); x.material = mat; x.frustumCulled = false; }); return g; } }; });   /* (le sang ne se change pas : il va avec sa flaque et ses armes) */
/* son modele (traces/perso-v2/sacrieur-dessin.js) : charge des que le perso est un Sacrieur ; en attendant, personne plutot que l'ancien perso */
setInterval(() => { if (typeof classeDe !== 'function' || classeDe() !== 'sacri' || window.SACRI2 || window.__sacriCharge) return; window.__sacriCharge = true;
  if (!window.__essaiCommun) { window.__essaiCommun = true; const s2 = document.createElement('script'); s2.src = 'traces/perso-v2/essai-commun.js?v=' + Date.now(); document.head.appendChild(s2); }   /* (sa photo dans la fiche du perso et le rond du haut, comme les autres persos refaits) */
 
  ['sacrieur-dessin.js', 'sacrieur-armes.js'].forEach((f) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/' + f + '?v=' + Date.now(); document.head.appendChild(s); }); }, 200);   /* (sacrieur-armes : ses gantelets ; il attend le perso tout seul) */
{ const cacher = () => { requestAnimationFrame(cacher); if (window.SACRI2 || typeof paysanMesh === 'undefined' || !paysanMesh || typeof classeDe !== 'function') return; const la = classeDe() === 'sacri'; if (la && paysanMesh.visible) { paysanMesh.visible = false; cacher.fait = true; } else if (!la && cacher.fait) { paysanMesh.visible = true; cacher.fait = false; } }; requestAnimationFrame(cacher); }

/* ---------- la boite a outils ---------- */
const ici = () => paysanMesh.position, solM = (x, z) => (typeof solA === 'function' ? solA(x, z) : ici().y);
const I_ = () => window.SACRI_I || null;
const tenue = (nom) => { const I = I_(); return !!(I && I.tient && I.tient(nom)); }; /* (l'arme de sang est dans ses mains : pas besoin d'en faire voler une a cote) */
const gesteS = (nom, duree) => { const I = I_(); if (I && I.jouerGeste && I.jouerGeste(nom, duree)) return true; return false; };
const vivant = () => combat && !combat.fin && combat.deroute == null && combat.pv > 0;
const autour = (x, z, r) => monstresActifs().filter((o) => Math.hypot(o.x - x, o.z - z) <= r + 0.3 * ((o.d && o.d.ombre) || 1));
const lourd = (o) => !!(o.ancre || o.d.boss || o.d.demi || o.d.plante || o.d.totem || o.d.oeuf);
const debut = (x, z) => { chemin = []; arrivee = null; combat.ordre = false; if (x != null) tournerBase(x, z); };
const poitrine = (o) => new T.Vector3(o.x, (o.m ? o.m.position.y : solM(o.x, o.z)) + (o.haut || 1.2) * 0.55, o.z);
const mains = (cote) => { const v = typeof osSB === 'function' && osSB((cote || 'Right') + 'Hand'); if (v) return v.getWorldPosition(new T.Vector3()); const p = ici(), a = paysanMesh.rotation.y, s = cote === 'Left' ? 1 : -1; return new T.Vector3(p.x + Math.sin(a) * 0.5 + Math.cos(a) * 0.28 * s, p.y + 0.95, p.z + Math.cos(a) * 0.5 - Math.sin(a) * 0.28 * s); };
/* un coup de sort : ses degats portent le nom du sort dans le bilan */
const sous = (nom, f) => { const p = SRC_DEG; SRC_DEG = nom; try { return f(); } finally { SRC_DEG = p; } };
const frappe = (o, n, gros, dir) => { if (o.etat !== 'actif') return; blesser(o, Math.max(1, Math.round(n)), !!gros); if (typeof reactionJuicy === 'function') reactionJuicy(o, !!gros); if (typeof flashSansSquelette === 'function') flashSansSquelette(o); if (dir) eclab(poitrine(o), dir, gros ? 1 : 0.6); };
/* rendre de la vie : k = la part de sa vie max */
function rendre(k, quoi) { const c = combat; if (!vivant() || !(k > 0)) return 0; const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * k); const n = c.pv - a0; if (c.st) c.st.soins = (c.st.soins || 0) + n; if (n >= 1 && quoi !== false) { const p = ici(); chiffre('+' + Math.round(n), new T.Vector3(p.x, p.y + 1.75, p.z), 'soin'); } return n; }
/* payer de sa vie : jamais mortel (1 % reste toujours) */
function payerSang(k) { const c = combat, n = Math.max(0, Math.min(c.pv - c.pvMax * 0.01, c.pv * k)); if (n < 1) return 0; c.pv -= n; const p = ici(); chiffre('-' + Math.round(n), new T.Vector3(p.x, p.y + 1.75, p.z), 'perso'); return n; }

/* ---------- le sang : des gouttes, des filets, des taches plates au sol ---------- */
const COUL = [SANG4, SANG2, SANG], COUL_S = [SANG2, SANG, SANG3];
function eclab(p, dir, f) { emettre(FX_VIF, fxLeger() ? 4 : Math.round(9 * f) + 3, { x: p.x, y: p.y, z: p.z, r: 0.1, v: [dir.x * 4.5 * f, 1.6, dir.z * 4.5 * f], dv: 2.4, vie: [0.22, 0.42], taille: [0.14, 0.04], c: COUL_S, grav: 11, etire: 0.045, sol: solM(p.x, p.z) + 0.05, rebond: 0.05 }); }
const GEO_TACHE = (() => { const F_ = [], rond = (cx, cz, R) => { const P = []; for (let i = 0; i < 14; i++) { const u = i / 14 * 6.283; P.push(new T.Vector2(cx + Math.sin(u) * R, cz + Math.cos(u) * R)); } F_.push(new T.Shape(P)); };
  const BRAS = [[0.2, 0.34, 0.2], [1.15, 0.14, 0.3], [1.95, 0.46, 0.16], [3.0, 0.2, 0.34], [4.05, 0.38, 0.18], [4.75, 0.12, 0.26], [5.6, 0.26, 0.22]] /* (angle, longueur, largeur : inegaux, sinon elle fait etoile) */, P = [];
  for (let i = 0; i < 72; i++) { const u = i / 72 * 6.283; let q = 0.48 + 0.03 * Math.sin(u * 3 + 1); BRAS.forEach(([a, l, w]) => { let d = Math.abs(u - a); d = Math.min(d, 6.283 - d); if (d < w * 1.8) q += l * Math.pow(0.5 + 0.5 * Math.cos(d / (w * 1.8) * Math.PI), 1.5); }); P.push(new T.Vector2(Math.sin(u) * q, Math.cos(u) * q)); }
  F_.push(new T.Shape(P)); rond(1.02, -0.4, 0.09); rond(0.92, 0.42, 0.05); rond(-0.8, -0.72, 0.07); rond(-0.66, 0.68, 0.1); rond(0.18, 0.98, 0.055); return new T.ShapeGeometry(F_, 6); })(); partager(GEO_TACHE); /* (une tache ronde a cinq bras courts, et quatre gouttes a cote) */
function tache(x, z, r, duree) { const m = new T.Mesh(GEO_TACHE, fxMat(SOL_S.c, 0.95)); m.rotation.set(-Math.PI / 2, 0, fxAlea() * 6.28); m.renderOrder = 2; m.position.set(x, solM(x, z) + 0.045, z); fxVie(m, duree || 2.2, (k) => { const e = Math.min(1, k / 0.06); m.scale.setScalar(Math.max(0.01, r * (0.4 + 0.6 * e))); m.material.opacity = 0.95 * (k < 0.7 ? 1 : (1 - k) / 0.3); }); }
/* plusieurs taches jetees dans une zone, plutot qu'une seule enorme */
function taches(x, z, R, n, duree) { const N = fxLeger() ? Math.ceil(n / 2) : n; for (let i = 0; i < N; i++) { const a = i * 2.4 + fxAlea(), d = R * Math.sqrt((i + 0.4) / N) * 0.92; tache(x + Math.sin(a) * d, z + Math.cos(a) * d, fxEntre(0.28, 0.6), duree); } }
/* les gouttes qui rentrent chez lui : elles partent du monstre et visent son torse, ou qu'il soit */
const GEO_GOUTTE = (() => { const g = new T.SphereGeometry(0.075, 10, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (z < 0) { const k = 1 + z / 0.075; P.setXYZ(i, P.getX(i) * (0.35 + 0.65 * k), P.getY(i) * (0.35 + 0.65 * k), z * 2.6); } } g.computeVertexNormals(); return g; })() /* (une vraie goutte : ronde devant, effilee derriere) */, MAT_GOUTTE = new T.MeshToonMaterial({ color: SANG, emissive: SANG3, emissiveIntensity: 0.35, gradientMap: grad }); partager(GEO_GOUTTE, MAT_GOUTTE);
function gouttes(de, n, taille) { for (let i = 0; i < n; i++) { const m = new T.Mesh(GEO_GOUTTE, MAT_GOUTTE), a = de.clone(), t0 = -i * 0.035, haut = fxEntre(0.5, 1.2), cote = fxEntre(-0.8, 0.8), d = fxEntre(0.26, 0.36), s = (taille || 1) * fxEntre(0.8, 1.3); let t = t0; m.visible = false; m.raycast = () => {}; scene.add(m);
    vieFxSB((dt) => { t += dt; if (t < 0) return false; m.visible = true; const k = Math.min(1, t / d), p = ici(), e = k * k, w = Math.sin(k * Math.PI); m.position.set(a.x + (p.x - a.x) * e + cote * w * 0.6, a.y + (p.y + 0.95 - a.y) * e + haut * w * 0.55, a.z + (p.z - a.z) * e - cote * w * 0.6); m.scale.set(s, s, s * (1 + 0.9 * k)); m.lookAt(p.x, p.y + 0.95, p.z); return k >= 1; }, () => { jeter(m); if (i === 0 && vivant()) { const p = ici(); emettre(FX_LUM, 3, { x: p.x, y: p.y + 0.95, z: p.z, r: 0.25, dv: 1, vie: [0.15, 0.3], taille: [0.3, 0.05], c: [SANG4, SANG2], a: 0.8 }); } }); } }
/* un filet de sang tendu d'un monstre a ses mains */
function filet(o, cote, duree, larg) { const L = lienSB(SANG2, SANG3, larg || 0.24, 16); let t = 0; const fin = poitrine(o); vieFxSB((dt) => { t += dt; const k = t / duree; if (o.etat === 'actif' && o.m) fin.copy(poitrine(o)); if (k >= 1) return true; const b = fin.clone(); if (k > 0.55) b.lerp(mains(cote), (k - 0.55) / 0.45); L.maj(mains(cote), b, 0.35 * (1 - k), 0.12, t, k < 0.12 ? k / 0.12 : 1); return false; }, () => L.fin()); }

/* ---------- les armes de sang : des formes simples ; les pieces de l'atelier (window.SACRI_ARMES, un modele par nom) les remplacent des qu'elles sont chargees ---------- */
const MAT_SANG = new T.MeshToonMaterial({ color: '#b80f27', emissive: SANG3, emissiveIntensity: 0.3, gradientMap: grad }), MAT_TRANCHE = new T.MeshToonMaterial({ color: '#f0485a', emissive: SANG, emissiveIntensity: 0.3, gradientMap: grad }), MAT_BORD = new T.MeshBasicMaterial({ color: '#4a0412', side: T.BackSide }); partager(MAT_SANG, MAT_TRANCHE, MAT_BORD);
const extr = (pts, prof) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), { depth: prof, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -prof / 2); partager(g); return g; };
const FORMES = {
  lame: [[extr([[-0.04, 0], [0.06, 0], [0.3, 0.25], [0.34, 0.7], [0.2, 1.15], [0.12, 0.8], [0, 0.45]], 0.05), MAT_SANG], [extr([[0.2, 0.3], [0.34, 0.45], [0.36, 0.72], [0.21, 1.16], [0.26, 0.7]], 0.07), MAT_TRANCHE]],
  faux: [[extr([[-0.035, 0], [0.035, 0], [0.035, 1.9], [-0.035, 1.9]], 0.05), MAT_SANG], [extr([[-0.05, 1.75], [0.5, 1.98], [1.05, 1.8], [1.5, 1.35], [1.0, 1.55], [0.45, 1.6], [-0.05, 1.5]], 0.06), MAT_TRANCHE]],
  couperet: [[extr([[-0.05, -0.55], [0.05, -0.55], [0.05, 0], [-0.05, 0]], 0.08), MAT_SANG], [extr([[-0.1, 0], [0.62, 0.02], [0.7, 0.2], [0.68, 1.1], [0.55, 1.25], [-0.1, 1.2]], 0.07), MAT_SANG], [extr([[0.56, 0.02], [0.74, 0.2], [0.72, 1.1], [0.56, 1.25]], 0.05), MAT_TRANCHE]],
  lance: [[extr([[-0.1, 0], [0.1, 0], [0.13, 0.55], [0.05, 0.85], [0, 1.5], [-0.06, 0.8], [-0.12, 0.5]], 0.14), MAT_SANG], [extr([[-0.02, 0.45], [0.05, 0.5], [0.02, 1.2]], 0.2), MAT_TRANCHE]] };
function arme(nom) { const A = window.SACRI_ARMES && window.SACRI_ARMES[nom], g = new T.Group(); if (A) g.add(A.clone(true)); else (FORMES[nom] || []).forEach(([geo, mt], i) => { const m = new T.Mesh(geo, mt); if (i === 0 || nom === 'couperet' || nom === 'faux') { const b = new T.Mesh(geo, MAT_BORD); b.scale.set(1.06, 1.03, 1.7); m.add(b); } g.add(m); }); g.traverse((x) => { x.raycast = () => {}; }); return g; }
/* une entaille de sang : un croissant fin, borde de sombre, un fil clair sur son tranchant */
const GEO_FINE = geoLame(1.2, 0.2), GEO_FIL = geoLame(1.05, 0.055); partager(GEO_FINE, GEO_FIL);
function entaille(x, y, z, a, R, sens, duree, incl) { [[SANG3, 1.03, 0.95], [SANG2, 0.985, 1], [SANG4, 0.99, 1]].forEach(([c, k, o], i) => { const g = new T.Group(), m = new T.Mesh(i === 2 ? GEO_FIL : GEO_FINE, fxMat(c, o)); m.rotation.x = -Math.PI / 2; m.renderOrder = 6 + i; g.add(m); g.position.set(x, y + 0.01 * i, z); g.rotation.set(0, a + Math.PI, 0); g.rotateZ(incl || 0);
    fxVie(g, duree || 0.28, (q) => { const e = 1 - Math.pow(1 - q, 3), s = R / 1.15 * k * (0.75 + 0.25 * e) * (i === 2 ? 1 - 0.25 * q : 1); m.scale.set(s * sens, s, 1); g.rotation.y = a + Math.PI + sens * (0.9 - 1.5 * e); m.material.opacity = o * (q < 0.5 ? 1 : (1 - q) / 0.5); }); }); }

/* ---------- le passif : il encaisse mieux (les degats en plus sont dans statsPerso) ; son bouclier de sang prend les coups d'abord ---------- */
{ const bpS = blesserPerso; blesserPerso = function (n, mo) { const c = combat, moi = classeDe() === 'sacri'; if (!c || c.fin || (!moi && !(c.sangB > 0))) return bpS.apply(this, arguments); /* (le bouclier de sang protege aussi un allie d'une autre classe) */
  const m = moi ? manqueSacri() : 0; if (m > 0 && n > 0) n = Math.max(1, Math.round(n * (1 - Math.min(SACRI.prix.resMax, m * SACRI.prix.res))));
  const B = c.sangB > 0 ? c.sangB : 0, toucheS = (k) => { if (moi && k >= c.pvMax * 0.01) { const I = I_(); if (I && I.toucher) I.toucher(); } }; /* (il encaisse : le haut de son corps recule, sans jamais couper sa marche ni ses gestes) */ if (!B) { const a0 = c.pv, r0 = bpS.call(this, n, mo); if (combat === c) toucheS(a0 - c.pv); return r0; }
  const avant = c.pv; c.pv = avant + B; const r = bpS.call(this, n, mo); if (combat !== c) return r; const perdu = Math.max(0, avant + B - c.pv); /* (le coup est calcule avec toutes ses reductions, puis pris sur le bouclier) */
  c.sangB = Math.max(0, B - perdu); toucheS(perdu); c.pv = Math.max(perdu > B ? 0 : avant, avant - Math.max(0, perdu - B)); if (c.sangB <= 0) brisBouclier(); return r; }; }
/* ---------- l'attaque : elle rend une part de ses degats ---------- */
{ const blS = blesser; blesser = function (mo, n, gros, src) { const c = combat, k = !!(c && !c.fin && mo && src == null && SRC_DEG === 'Coups automatiques' && classeDe() === 'sacri'), p0 = k ? mo.pv : 0, r = blS.apply(this, arguments);
  if (k && combat === c && c.pv > 0) { const fait = Math.max(0, p0 - Math.max(0, mo.pv)), n2 = Math.min(fait * SACRI.coups.vol, c.sangR == null ? c.pvMax * SACRI.coups.parSeconde : c.sangR); if (n2 > 0) { c.sangR = Math.max(0, (c.sangR == null ? c.pvMax * SACRI.coups.parSeconde : c.sangR) - n2); c.sangVu = (c.sangVu || 0) + rendre(n2 / c.pvMax, false); } }
  return r; }; }

/* ---------- les cinq coups ---------- */
const COUPS = [['direct', 'Right', 0.9], ['crochet', 'Left', 1], ['genou', null, 1], ['uppercut', 'Right', 1.1], ['tournant', null, 1.6]]; let nCoup = 0;
function coupSacri(pv, auImpact) {
  const c = combat, p = ici(), i = nCoup++ % COUPS.length, [nom, cote, f] = COUPS[i], y = solM(pv.x, pv.z), dir = new T.Vector3(pv.x - p.x, 0, pv.z - p.z).normalize(), a = Math.atan2(dir.x, dir.z), e = c ? c.sacriE || 1 : 1, tour = i === COUPS.length - 1 || !!(c && c.pacteT > 0); /* (le Pacte maudit : chaque coup touche tout autour) */
  auImpact(); const fort = f + 0.12 * (e - 1);
  etoileImpact(pv, 0.75 * fort, e >= 3 ? SANG2 : '#ffe2d8'); eclab(pv, dir, 0.55 * fort); if (typeof anneauChoc === 'function') anneauChoc(pv.clone().addScaledVector(dir, -0.1), dir, 0.1, 0.55 * fort, 0.16, e >= 2 ? SANG4 : '#fff3ec');
  if (e >= 4) for (let k = -1; k <= 1; k++) entaille(p.x + dir.x * 0.3, p.y + 0.95 + 0.17 * k, p.z + dir.z * 0.3, a, 1.55 + 0.1 * k, i % 2 ? 1 : -1, 0.24, 0.35 * (i % 2 ? 1 : -1)); /* (la Bete : trois griffures) */
  if (tour && c) { const st = statsPerso(), A = SACRI.coups; let n = 0; monstresActifs().forEach((o) => { if (o === c.cible || Math.hypot(o.x - p.x, o.z - p.z) > A.rayon + 0.3 * (o.d.ombre || 1)) return; frappe(o, st.deg * A.part, false, new T.Vector3(o.x - p.x, 0, o.z - p.z).normalize()); n++; });
    entaille(p.x, p.y + 0.8, p.z, a, A.rayon * 0.92, 1, 0.3); entaille(p.x, p.y + 0.8, p.z, a + Math.PI, A.rayon * 0.92, 1, 0.3); onde(p.x, solM(p.x, p.z), p.z, A.rayon, SANG2, 0.3, 0.7, true); poussiere(p.x, solM(p.x, p.z), p.z, 5, 0.9); }
  if (fxAlea() < 0.35) tache(pv.x + dir.x * 0.5, pv.z + dir.z * 0.5, fxEntre(0.18, 0.3), 1.6);
  secousse(0.07 * fort + 0.02 * e, 0.12); if (typeof arretImage === 'function') arretImage(tour ? 0.045 : 0.025);
}
{ const efS = effetFrappe; effetFrappe = function (classe, pv, auImpact) { if (classe !== 'sacri') return efS.apply(this, arguments); coupSacri(pv, auImpact); }; }
{ const sonS = son; son = function (nom) { if (nom === 'epee' && combat && classeDe() === 'sacri') return sonS.call(this, 'coupPoing', undefined, 1, (fxAlea() - 0.5) * 220); return sonS.apply(this, arguments); }; }
if (typeof SONS !== 'undefined' && !SONS.coupPoing) SONS.coupPoing = function (t) { /* (un coup de poing : un choc sourd, et la gifle du contact) */
  { const g = G(0, busSons), o = osc('sine', 170, t, 0.16, g); o.frequency.exponentialRampToValueAtTime(52, t + 0.12); env(g, t, 0.001, 0, 0.14, 1.5); }
  { const g = G(0, busSons), bp = F('bandpass', 1300, 0.9, g); bruit(t, 0.06, bp); env(g, t, 0.0008, 0, 0.05, 1.1); } };
{ const acS = aideContact; aideContact = function (p, classe) { return acS.call(this, p, classe === 'sacri' ? 'iop' : classe); }; } /* (au contact comme le Iop : la meme aide au doigt et a la manette) */

/* ---------- LES ETAPES DE SA RAGE : 1 lucide, 2 le sang monte, 3 enrage, 4 la Bete de sang ---------- */
const NOMS_E = ['', 'Lucide', 'Le sang monte', 'Enragé', 'La Bête de sang'];
function etapeVoulue(c) { if (c.pacteT > 0) return 4; /* (le Pacte maudit, 29zzzzj) */ const v = c.pv / c.pvMax, E = SACRI.etapes, avant = c.sacriE || 1; let e = 1; E.forEach((s, i) => { if (v < s) e = i + 2; }); if (e < avant) { e = avant; while (e > 1 && v >= E[e - 2] + SACRI.retour) e--; } return e; }
function changerEtape(c, e, avant) { c.sacriE = e; const I = I_(), p = ici(), y = solM(p.x, p.z); if (I && I.etape) I.etape(e);
  if (e <= avant) { if (avant === 4) emettre(FX_VIF, 14, { x: p.x, y: p.y + 0.9, z: p.z, r: 0.5, dv: 2.4, vie: [0.3, 0.6], taille: [0.16, 0.04], c: COUL_S, grav: 9 }); return; }
  onde(p.x, y, p.z, 1.2 + 0.45 * e, SANG2, 0.4, 0.95, true); emettre(FX_VIF, 6 * e, { x: p.x, y: p.y + 0.9, z: p.z, r: 0.4, dv: 2 + e, haut: true, vie: [0.3, 0.6], taille: [0.18, 0.04], c: COUL_S, grav: 9, etire: 0.03 }); flashLumiere(p.x, p.y + 1.2, p.z, SANG2, 1 + 0.6 * e, 5, 0.35);
  if (e >= 3) { voileSB('rgba(150,8,24,0.75)', e === 4 ? 0.8 : 0.45, 0.9); secousse(0.08 * e, 0.3); son('sort'); }
  chiffre(NOMS_E[e], new T.Vector3(p.x, p.y + 2.2, p.z), 'butin'); }
/* ce qui se voit en continu : des gouttes qui montent de ses poings, de plus en plus ; a la derniere etape, une brume rouge autour de lui */
/* ses armes, ses cristaux et ses autres etapes dessines une fois hors de l'ecran, au debut du combat : aucun a-coup au premier sort ni a la premiere transformation (comme prechaufferVague, 29r-perf.js) */
const chaudS = new Set(); function chaufferSacri() { const A = window.SACRI_ARMES, I = I_(), cle = lieu + (A ? 'a' : '') + (I ? 'i' : ''); if (chaudS.has(cle) || !rendu || !camera) return; chaudS.add(cle); const g = new T.Group(), dir = new T.Vector3(), rt = new T.WebGLRenderTarget(96, 96), avant = rendu.getRenderTarget(), V = [];
  if (A) Object.values(A).forEach((a) => g.add(a.clone(true))); [[GEO_CRISTAL, MAT_CRISTAL], [GEO_CRISTAL_B, MAT_CRISTAL_B], [GEO_CROUTE, MAT_CRISTAL]].forEach(([q, m]) => { const x = new T.InstancedMesh(q, m, 1); x.setMatrixAt(0, new T.Matrix4()); x.frustumCulled = false; g.add(x); }); g.add(new T.Mesh(GEO_GOUTTE, MAT_GOUTTE)); { const f = new T.Mesh(GEO_FLAQ, TEMOIN_FLAQ); f.receiveShadow = true; g.add(f); } /* (la flaque : son dessin prenait 220 ms a sa premiere apparition, mesure du 24/12/2026) */
  camera.getWorldDirection(dir); g.position.copy(camera.position).addScaledVector(dir, 10); g.traverse((x) => { x.frustumCulled = false; }); scene.add(g); if (I && I.mailles) Object.values(I.mailles).forEach((x) => { V.push([x, x.visible]); x.visible = true; });
  try { rendu.setRenderTarget(rt); rendu.render(scene, camera); } catch (e) { /* rien */ } finally { rendu.setRenderTarget(avant); V.forEach(([x, v]) => { x.visible = v; }); scene.remove(g); g.children.forEach((x) => { if (x.isInstancedMesh) x.dispose(); }); rt.dispose(); } }
function majSacri(dt) { const c = combat; if (!c || c.fin || classeDe() !== 'sacri') { const I = I_(); if (I && I.etape && I.e !== 1 && classeDe() === 'sacri') I.etape(1); return; }
  if (!c.sacriChaud) { c.sacriChaud = true; chaufferSacri(); }
  if (c.deroute == null && c.pv > 0) { const e = etapeVoulue(c), avant = c.sacriE || 1; if (e !== avant) changerEtape(c, e, avant); else if (!c.sacriE) { c.sacriE = 1; const I = I_(); if (I && I.etape) I.etape(1); } }
  const max = c.pvMax * SACRI.coups.parSeconde * 1.5; c.sangR = Math.min(max, (c.sangR == null ? max : c.sangR) + c.pvMax * SACRI.coups.parSeconde * dt); /* (la reserve du vol de vie de ses coups : 1 % de sa vie max par seconde) */
  c.sangVuT = (c.sangVuT || 0) + dt; if (c.sangVuT >= 1) { c.sangVuT = 0; if (c.sangVu >= 1) { const p = ici(); chiffre('+' + Math.round(c.sangVu), new T.Vector3(p.x, p.y + 1.7, p.z), 'soin'); } c.sangVu = 0; }
  const e = c.sacriE || 1; if (e < 2 || !vivant() || paysanMesh.userData.enVol) return; c.sangFx = (c.sangFx || 0) + dt; const pas = [0, 0, 0.3, 0.14, 0.07][e] * (fxLeger() ? 2 : 1); if (c.sangFx < pas) return; c.sangFx = 0; const p = ici();
  ['Left', 'Right'].forEach((s) => { const q = mains(s); emettre(FX_VIF, 1, { x: q.x, y: q.y, z: q.z, r: 0.12, v: [0, e >= 3 ? 1.3 : -0.4, 0], dv: 0.5, vie: [0.3, 0.55], taille: [0.1 + 0.02 * e, 0.03], c: COUL_S, grav: e >= 3 ? -1 : 8, sol: solM(p.x, p.z) + 0.04 }); });
  if (e === 4) emettre(FX_FUM, 1, { x: p.x, y: solM(p.x, p.z) + 0.2, z: p.z, r: 0.5, v: [0, 0.9, 0], dv: 0.3, vie: [0.5, 0.8], taille: [0.35, 0.8], c: [SANG, SANG3], a: 0.4, frein: 1 }); }
/* LE SANG AU SOL (24/12/2026, « il a du sang au sol autour de lui ou pas ? », Mathieu) : en marchant, il seme des gouttes, puis de vraies trainees quand il est enrage. */
const SOL_S = { c: '#86101c', trace: [0, 0, 1.7, 1.15, 0.85], taille: [0, 0, 0.14, 0.24, 0.32] };
/* LA FLAQUE (24/12/2026, « fais une flaque ronde autour, qui grandit et aspire la vie des ennemis qui rentrent dedans », Mathieu) : ronde, elle le suit et s'elargit a mesure que sa
   vie baisse. Un battement par seconde : elle se contracte, chaque monstre dedans perd un peu de vie et des gouttes en partent vers lui. Plus petite depuis le
   retour de 22 h (0,5 a 1,1 case, contre 0,8 a 2). Les zones de danger, vives, ressortent par-dessus (renderOrder 3, et plus fortes tant qu'elle est la : flaqueSang, 21-combat.js). */
const U_FLAQ = () => ({ uFT: { value: 0 }, uFA: { value: 0 }, uFR: { value: 1 }, uFE: { value: 1 }, uFB: { value: 0 }, uFW: { value: new T.Vector2() } });
/* du vrai sang (24/12/2026, « ca fait pas tres flaque de sang, c'est transparent, en vortex et un contour noir », Mathieu) : plein, un bord bombe qui prend la lumiere d'un cote, des reflets
   mouilles, des gouttes autour. Son contour est lu dans le monde, pas dans son repere : quand il marche, le sang avance sur le sol au lieu de glisser comme un tapis. Eclaire comme le sol (ombres, nuit). */
const GLSL_FLAQ = `uniform float uFT, uFA, uFR, uFE, uFB; uniform vec2 uFW; varying vec2 vFP; varying float vFV;
  float hF(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float nF(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hF(i), hF(i + vec2(1.0, 0.0)), f.x), mix(hF(i + vec2(0.0, 1.0)), hF(i + vec2(1.0, 1.0)), f.x), f.y); }
  float mareF(vec2 l, vec2 w) { return uFR - length(l) + ((nF(mat2(0.6, 0.8, -0.8, 0.6) * w * 1.05) - 0.5) * 0.34 + (nF(mat2(0.8, -0.6, 0.6, 0.8) * w * 2.3 + 9.0) - 0.5) * 0.15) * min(1.0, 0.35 + uFR * 0.3) + 0.02 * sin(uFT * 1.4 + w.x * 2.0 + w.y); }`;
const CORPS_FLAQ = `vec2 lF = vFP * uFE, wF = lF + uFW; float fF = mareF(lF, wF), gF = 0.0; vec2 cF = floor(wF / 0.46);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 q = cF + vec2(float(i), float(j)); float h = hF(q + 3.0); if (h < 0.5) continue; vec2 o = (q + 0.5 + 0.5 * (vec2(hF(q + 11.0), hF(q + 27.0)) - 0.5)) * 0.46; float d = length(o - uFW) - uFR, k = smoothstep(0.42, 0.2, d) * smoothstep(-0.1, 0.06, d), b = (0.03 + 0.1 * (h - 0.5) * 2.0) * k - length(wF - o); if (b > fF) { fF = b; gF = 1.0; } }
  if (fF < 0.0 || uFA < 0.01 || vFV > 0.5) discard;
  float lum = gF > 0.5 ? 0.0 : mareF(lF + vec2(-0.05, -0.07), wF + vec2(-0.05, -0.07)) - fF; vec3 sF = vec3(0.47, 0.020, 0.060);
  if (fF > 0.34) sF = vec3(0.40, 0.012, 0.048);
  if (fF < 0.085) sF = lum < -0.02 ? vec3(0.66, 0.06, 0.105) : lum > 0.03 ? vec3(0.29, 0.008, 0.036) : vec3(0.43, 0.018, 0.055);
  float rF = uFR * uFB, eF = abs(length(lF) - rF); if (uFB > 0.02 && uFB < 0.98 && eF < 0.045 && fF > 0.1) sF = vec3(0.62, 0.05, 0.095);
  float m1 = nF(wF * vec2(1.5, 2.4) + vec2(uFT * 0.05, 4.0)); vec3 brF = vec3(0.0);
  if (fF > 0.16 && m1 > 0.72) sF = vec3(0.54, 0.035, 0.08); if (fF > 0.2 && m1 > 0.87) brF = vec3(0.40, 0.32, 0.32);
  if (gF < 0.5 && fF > 0.115 && fF < 0.175 && lum < -0.045 && nF(wF * 1.9 + 40.0) > 0.42) brF = vec3(0.42, 0.36, 0.36);
  diffuseColor = vec4(sF, uFA * 0.97);`;
function matiereFlaque(u) { const m = new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, transparent: true, depthWrite: false, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFP; attribute float aFV; varying float vFV;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vFP = uv * 2.0 - 1.0; vFV = aFV;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_FLAQ).replace('#include <color_fragment>', '#include <color_fragment>\n' + CORPS_FLAQ).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += brF;'); }; return m; }
const TEMOIN_FLAQ = matiereFlaque(U_FLAQ()); partager(TEMOIN_FLAQ); /* (jamais jetee : son programme reste pret, la flaque nait sans a-coup) */
const GEO_FLAQ = (() => { const P = [0, 0, 0], U = [0.5, 0.5], I = [], N = 36; [0.17, 0.34, 0.5, 0.67, 0.84, 1].forEach((k, j) => { for (let i = 0; i < N; i++) { const a = i / N * 6.28318; P.push(Math.cos(a) * k, 0, Math.sin(a) * k); U.push(0.5 + Math.cos(a) * k / 2, 0.5 + Math.sin(a) * k / 2); const q = (i + 1) % N, b = 1 + j * N; if (!j) I.push(0, b + q, b + i); else { const d = b - N; I.push(d + i, d + q, b + i, d + q, b + q, b + i); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aFV', new T.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); /* (1 : au-dessus du vide, rien a dessiner) */ g.setIndex(I); return g; })(); /* (six anneaux : sur un sol en relief, ses points epousent le terrain) */
let flaqueS = null; const col = (c) => new T.Color(c);
function rayonFlaque(c) { if (c.sangBout > 0) return c.sangBoutR || 3; /* (le Sang bouillant, 29zzzzj) */ const F = SACRI.flaque, v = c.pv / c.pvMax; return v >= F.seuil ? 0 : F.rMin + (F.rMax - F.rMin) * Math.min(1, (F.seuil - v) / (F.seuil - F.plein)); }
function finFlaque() { const Q = flaqueS; flaqueS = null; if (!Q) return; const a = Q.u.uFA.value, r = Q.u.uFR.value; fxVie(Q.m, 0.6, (k) => { Q.u.uFA.value = a * Math.min(1, 2 * (1 - k)); Q.u.uFR.value = r * (1 - 0.6 * k); }); }
function battement(c, Q) { const F = SACRI.flaque, p = ici(), R = Q.r, deg = statsPerso().deg * F.deg; let n = 0;
  monstresActifs().forEach((o) => { if (Math.hypot(o.x - p.x, o.z - p.z) > R + 0.25 * ((o.d && o.d.ombre) || 1) || Math.abs(solM(o.x, o.z) - p.y) > 1.6 || o.faible || o.ancre || o.esquive > 0 || o.wabInvuln || o.d.fumigene || o.d.parCoups) return; n++;
    if (n <= (fxLeger() ? 3 : 7)) { gouttes(new T.Vector3(o.x, solM(o.x, o.z) + 0.3, o.z), fxLeger() ? 1 : 2, 0.9); } sous('Flaque de sang', () => blesser(o, Math.max(1, Math.round(deg)), false, 'sang')); }); /* (src « sang » : ni venin ni coup compte sur une tete de l'Ancestral) */
  if (n && combat === c && !c.fin) c.sangVu = (c.sangVu || 0) + rendre(Math.min(F.rendMax, F.rend * n), false); return n; }
function majFlaque(dt) { const c = combat, k = c && !c.fin && classeDe() === 'sacri' && vivant() && c.deroute == null ? rayonFlaque(c) : 0; if (!(k > 0)) { if (c) c.flaqueSang = false; if (flaqueS) finFlaque(); return; } const p = ici();
  c.flaqueSang = true; if (!flaqueS) { const u = U_FLAQ(), m = new T.Mesh(GEO_FLAQ.clone(), matiereFlaque(u)); m.receiveShadow = true; m.renderOrder = 2; m.raycast = () => {}; m.frustumCulled = false; scene.add(m); flaqueS = { m, u, r: 0.3, tic: 0, bat: 0, x: p.x, z: p.z }; }
  const Q = flaqueS, l = Math.min(1, dt * 14); if (Math.hypot(p.x - Q.x, p.z - Q.z) > 5) { Q.x = p.x; Q.z = p.z; Q.r = 0.4; } Q.x += (p.x - Q.x) * l; Q.z += (p.z - Q.z) * l; /* (elle glisse un rien derriere lui ; apres un bond, elle renait) */
  Q.r += (k - Q.r) * Math.min(1, dt * 1.6); Q.u.uFA.value = Math.min(1, Q.u.uFA.value + dt * 4); Q.tic += dt; if (Q.tic >= 1) { Q.tic -= 1; Q.n = battement(c, Q); Q.bat = 1; if (combat !== c || c.fin || !flaqueS) return; }
  Q.bat = Math.max(0, Q.bat - dt * 2.4); Q.u.uFT.value += dt; Q.u.uFB.value = Q.n ? Q.bat : 0; const rb = Q.r * (1 - 0.07 * Math.sin(Q.bat * Math.PI) * (Q.n ? 1 : 0.3)), e = rb + 0.55, y0 = solM(Q.x, Q.z); Q.u.uFR.value = rb; Q.u.uFE.value = e; Q.u.uFW.value.set(Q.x, Q.z); /* (au battement, une ride va du bord vers ses pieds) */ Q.m.scale.set(e, 1, e); Q.m.position.set(Q.x, y0 + 0.05, Q.z);
  const relief = lieu === 'donjon' || (lieu === 'arene' && typeof reliefIci === 'function' && reliefIci()), P = Q.m.geometry.attributes.position; if (relief || Q.plie) { Q.rl = (Q.rl || 0) + dt; if (Q.rl < 0.05) return; Q.rl = 0; const V = Q.m.geometry.attributes.aFV; for (let i = 1; i < P.count; i++) { let h = 0; V.setX(i, 0); if (relief) { if (relief.G) { const q = versLocalArene(Q.x + P.getX(i) * e, Q.z + P.getZ(i) * e); if (tuileR(relief, q[0], q[1]) === '_') V.setX(i, 1); } const v = solM(Q.x + P.getX(i) * e, Q.z + P.getZ(i) * e); h = v - y0; if (Math.abs(h) > 1.2) h = 0; if (relief.H && v > 0.02 && v < relief.H - 0.02) h += 0.13; } /* (une volee de marches : elles depassent un peu de la pente) */ P.setY(i, h); } P.needsUpdate = V.needsUpdate = true; Q.plie = relief; } }
function trainee(x, z, a, r, long, duree) { if (Math.abs(solM(x, z) - ici().y) > 0.45) return; /* (au bord d'une passerelle ou contre un mur : rien) */ const m = new T.Mesh(GEO_TACHE, fxMat(SOL_S.c, 0.95)); m.rotation.set(-Math.PI / 2, 0, a); m.renderOrder = 2; m.position.set(x, solM(x, z) + 0.045, z); fxVie(m, duree, (k) => { const s = r * (0.5 + 0.5 * Math.min(1, k / 0.08)); m.scale.set(s, s * long, 1); m.material.opacity = 0.95 * (k < 0.5 ? 1 : (1 - k) / 0.5); }); }
function sangAuSol(dt) { const c = combat, e = c && !c.fin && classeDe() === 'sacri' && vivant() ? c.sacriE || 1 : 0; if (e < 2) return;
  const p = ici(), D = c.sangPas || (c.sangPas = { x: p.x, z: p.z, n: 0 }), l = Math.hypot(p.x - D.x, p.z - D.z), pas = SOL_S.trace[e] * (fxLeger() ? 2 : 1);
  if (paysanMesh.userData.enVol || l > 6) { D.x = p.x; D.z = p.z; return; } /* (un bond ou un transport : rien au sol) */
  if (l >= pas) { const a = Math.atan2(p.x - D.x, p.z - D.z), cote = D.n++ % 2 ? 0.2 : -0.2, r = SOL_S.taille[e] * fxEntre(0.8, 1.25); trainee(p.x + Math.cos(a) * cote, p.z - Math.sin(a) * cote, a, r, e >= 3 ? 1.7 : 1.1, e >= 3 ? 2.4 : 1.8); D.x = p.x; D.z = p.z; } }
{ const mcS = majCombat; majCombat = function (dt) { const r = mcS.apply(this, arguments); try { majSacri(dt); sangAuSol(dt); majFlaque(dt); } catch (e) { console.warn('sacrieur', e); } return r; }; }
/* la pastille de son passif, a cote de sa vie */
{ const eeS = effetsEnCours; effetsEnCours = function () { const L = eeS.apply(this, arguments), c = combat; if (c && classeDe() === 'sacri') { const m = manqueSacri(), d = Math.round(100 * Math.min(P0.degMax, m * P0.deg)); if (d >= 1) L.push(['passif-sacri', 'Prix du sang (passif du Sacrieur) : moins il a de vie, plus il frappe fort (' + pc(P0.degMax) + ' % au plus) et mieux il encaisse (' + pc(P0.resMax) + ' % au plus)', d + '\u202f%']); if (c.sangB > 0) L.push(['sortbase-sacri-90', 'Transfusion : un bouclier de sang prend les coups à sa place', Math.ceil(c.sangB)]); } return L; }; }

/* ---------- SAIGNEE : le sort de base ---------- */
function saignee(pt) {
  const E = SACRI.saignee, p = ici(), c = combat; let x = pt.x, z = pt.z; { const d = Math.hypot(x - p.x, z - p.z); if (d > E.portee) { x = p.x + (x - p.x) / d * E.portee; z = p.z + (z - p.z) / d * E.portee; } }
  c.cdSort = E.recharge; debut(x, z); son('sort'); gesteS('saignee', 0.55); const st = statsPerso(), L = autour(x, z, E.rayon), y = solM(x, z);
  sous('Saignée', () => L.forEach((o) => { const dir = new T.Vector3(p.x - o.x, 0, p.z - o.z).normalize(); frappe(o, st.deg * E.base + Math.min(st.deg * E.pctMax, o.pvMax * E.pct), true, dir); }));
  L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, fxLeger() ? 5 : 9).forEach((o, i) => { filet(o, i % 2 ? 'Left' : 'Right', 0.42 + 0.02 * i, 0.26); gouttes(poitrine(o), fxLeger() ? 2 : 4, 1.1); tache(o.x, o.z, 0.42 * ((o.d && o.d.ombre) || 1), 2.4); });
  onde(x, y, z, E.rayon, SANG, 0.4, 1, true); anneauSolSB(x, y, z, E.rayon, 0.25, SANG2, 0.38, 0.95, 0.09); if (!L.length) return true;
  rendre(Math.min(E.rendMax, E.rend * L.length)); plusTardSB(0.3, () => { if (!vivant()) return; const q = ici(); onde(q.x, solM(q.x, q.z), q.z, 1.5, SANG2, 0.35, 0.9, true); flashLumiere(q.x, q.y + 1.1, q.z, SANG2, 2.2, 5, 0.25); });
  secousse(0.12, 0.2); if (typeof arretImage === 'function') arretImage(0.04); return true; }
{ const tS = BOUTONS_SORT.sort.tirer; BOUTONS_SORT.sort.tirer = function (v, pt) { if (classeDe() !== 'sacri' || sortChoisi()) return tS.apply(this, arguments); annulerVisee(); if (combat.st) combat.st.sorts++; saignee(pt); if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'sort', x: q2M(pt.x), z: q2M(pt.z) }); } catch (e) { /* rien */ } }; }
{ const vS = BOUTONS_SORT.sort.visee; BOUTONS_SORT.sort.visee = function () { if (classeDe() !== 'sacri' || sortChoisi()) return vS.apply(this, arguments); /* (un sort 30, 60 ou 90 pris a sa place : le bouton le lance, avec sa recharge) */ return { quoi: 'sort', id: 'saignee', rayon: SACRI.saignee.rayon, portee: SACRI.saignee.portee, teinte: SANG2, texte: 'Vise : le sang des monstres touchés te revient.' }; }; }

/* ---------- BOUCHERIE (30) : les chaines tirent, les deux lames coupent ---------- */
function boucherie() {
  const E = SACRI.boucherie, p = ici(), c0 = combat, L = monstresActifs().map((o) => [o, Math.hypot(o.x - p.x, o.z - p.z)]).filter(([, d]) => d <= E.rayon).sort((a, b) => a[1] - b[1]); if (!L.length) { toast('Aucun monstre à portée de tes chaînes (' + Math.round(E.rayon / S) + ' cases).'); return false; }
  debut(L[0][0].x, L[0][0].z); gesteS('boucherie', 0.75); onde(p.x, solM(p.x, p.z), p.z, E.rayon, SANG, 0.3, 0.6, true); let k = 0;
  L.forEach(([o, d], i) => { if (i >= E.prises && !lourd(o)) return; const g = lourd(o); if (i < (fxLeger() ? 6 : 10)) filet(o, i % 2 ? 'Left' : 'Right', 0.34, 0.2); if (g) { o.orV = o.orT > 0 ? Math.min(o.orV || 1, E.lent) : E.lent; o.orT = Math.max(o.orT || 0, E.tient); return; }
    const a = Math.atan2(o.x - p.x, o.z - p.z), r = 1.05 * S * 0.75 + 0.25 * (k++ % 3); if (d > r + 0.3) glisserMonstre(o, p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, 0.2); retenir(o, E); });
  plusTardSB(0.24, () => { if (combat !== c0 || !vivant()) return; const q = ici(), a = paysanMesh.userData.angle || 0, st = statsPerso(), T_ = autour(q.x, q.z, E.coupe);
    sous('Boucherie', () => T_.forEach((o) => frappe(o, st.deg * E.mult, true, new T.Vector3(o.x - q.x, 0, o.z - q.z).normalize()))); if (T_.length) { rendre(Math.min(E.rendMax, E.rend * T_.length)); T_.slice(0, 6).forEach((o) => gouttes(poitrine(o), 2, 1)); }
    deuxLames(q, a, E.coupe); secousse(0.16, 0.22); if (typeof arretImage === 'function') arretImage(0.05); son('epee'); });
  return true; }
function deuxLames(q, a, R) { const y = q.y + 0.85; [1, -1].forEach((s) => { entaille(q.x, y, q.z, a, R, s, 0.32, 0.42 * s); const g = new T.Group(), m = arme('lame'); m.scale.setScalar(1.45); m.position.z = 0.45; m.rotation.set(Math.PI / 2, 0, s > 0 ? 0 : Math.PI); g.add(m); g.position.set(q.x, y, q.z);
    if (!tenue('boucherie')) fxVie(g, 0.34, (k) => { const e = 1 - Math.pow(1 - Math.min(1, k / 0.6), 3); g.rotation.set(0, a + s * (1.7 - 3.1 * e), 0); g.scale.setScalar(Math.max(0.01, k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1)); }); }); entaille(q.x, y, q.z, a + Math.PI, R * 0.9, 1, 0.3); onde(q.x, solM(q.x, q.z), q.z, R, SANG2, 0.35, 0.85, true); }
/* retenu : pendant quelques secondes, il ne s'eloigne pas a plus de deux cases (il frappe toujours) */
function retenir(o, E) { const c0 = combat; o.chaineS = E.tient; if (o.chaineSFx) return; o.chaineSFx = true; const lien = lienSB(SANG2, SANG3, 0.11, 12); let t = 0;
  vieFxSB((dt) => { t += dt; o.chaineS -= dt; if (o.etat !== 'actif' || !(o.chaineS > 0) || !vivant()) return true; const p = ici(), dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > E.laisse && !o.porte) { const k = E.laisse / d, X = p.x + dx * k, Z = p.z + dz * k; if (solSort(X, Z)) { o.x = X; o.z = Z; } }
    const b = p.clone(); b.y += 0.85; lien.maj(b, poitrine(o), -0.12, 0.05, t, Math.min(1, o.chaineS / 0.3) * 0.9); return combat !== c0; }, () => { o.chaineSFx = false; lien.fin(); }); }

/* ---------- SACRIFICE (60) : il paie, les lances jaillissent ---------- */
function lance(x, z, h, a, incl, retard, duree) { const g = arme('lance'), y = solM(x, z), D = (duree || 0.75) + retard; g.position.set(x, y, z); g.rotation.set(Math.cos(a) * incl, a, -Math.sin(a) * incl); g.scale.setScalar(0.001);
  fxVie(g, D, (k) => { const t = k * D - retard; if (t < 0) return; const m = Math.min(1, t / 0.08), f = t > D - retard - 0.22 ? Math.max(0.001, (D - retard - t) / 0.22) : 1, e = m < 1 ? m * (1.5 - 0.5 * m) : 1; g.scale.set(h * 0.85 * Math.max(0.3, f), h * e * f, h * 0.85 * Math.max(0.3, f)); g.position.y = y - 0.15 * (1 - f); }); }
function sacrifice() {
  const E = SACRI.sacrifice, p = ici(), c = combat; if (payerSang(E.cout) < 1) { toast('Plus assez de vie à sacrifier.'); return false; } debut(); gesteS('sacrifice', 0.7); const st = statsPerso(), y = solM(p.x, p.z), L = autour(p.x, p.z, E.rayon), n0 = st.deg * E.mult + c.pvMax * E.pctVie * souffranceSacri();
  sous('Sacrifice', () => L.forEach((o) => frappe(o, n0, true, new T.Vector3(o.x - p.x, 0, o.z - p.z).normalize()))); if (L.length) { rendre(Math.min(E.rendMax, E.rend * L.length)); L.slice(0, 6).forEach((o) => gouttes(poitrine(o), 3, 1.1)); }
  L.slice(0, 8).forEach((o) => { const r = 0.32 * (o.d.ombre || 1); for (let i = 0; i < 2; i++) { const a = fxAlea() * 6.28; lance(o.x + Math.sin(a) * r, o.z + Math.cos(a) * r, fxEntre(1, 1.35) * Math.min(1.6, 0.6 + 0.35 * (o.haut || 1.2)), a, 0.28, 0.01, 0.7); } });
  [[0.42, 6, 0.85, 0], [0.7, 10, 1.05, 0.05], [0.96, 14, 1.2, 0.1]].forEach(([k, n, h, r]) => { const N = fxLeger() ? Math.ceil(n / 2) : n; for (let i = 0; i < N; i++) { const a = (i + 0.5 * (n % 4 ? 1 : 0)) / N * 6.283 + fxAlea() * 0.2; lance(p.x + Math.sin(a) * E.rayon * k, p.z + Math.cos(a) * E.rayon * k, h * fxEntre(0.8, 1.15), a, 0.42, r, 0.65); } });
  taches(p.x, p.z, E.rayon, 9, 2.4); onde(p.x, y, p.z, E.rayon * 1.05, SANG2, 0.45, 1, true); murOndeSB(p.x, y, p.z, 0.6, E.rayon, 1.5, 0.4, SANG, SANG4, 0.4, 0.75); flashLumiere(p.x, y + 1.2, p.z, SANG2, 3.2, 8, 0.35); voileSB('rgba(150,8,24,0.75)', 0.6, 0.6); mottes(p.x, y, p.z, 7, 1.2); secousse(0.26, 0.35); if (typeof arretImage === 'function') arretImage(0.06); son('boum'); return true; }

/* ---------- TRANSFUSION (90, soutien) : il donne sa vie, un bouclier de sang tourne autour de lui et de chaque allie proche (laboratoire a plusieurs) ---------- */
let BULLE = null;
function brisBouclier() { const c = combat; if (c) c.sangB = 0; const p = ici(); emettre(FX_VIF, 16, { x: p.x, y: p.y + 1, z: p.z, r: 0.8, dv: 3, vie: [0.25, 0.5], taille: [0.16, 0.04], c: COUL_S, grav: 9 }); }
function poserBouclier(part, duree) { const c = combat, p = ici(); if (!c || c.fin) return false; c.sangB = Math.max(c.sangB || 0, Math.round(c.pvMax * part)); let t = 0; /* (deux boucliers ne s'ajoutent pas : le plus gros reste) */
  onde(p.x, solM(p.x, p.z), p.z, 2, SANG2, 0.45, 0.95, true); flashLumiere(p.x, p.y + 1.2, p.z, SANG2, 2.4, 6, 0.35); if (BULLE) BULLE.fini = true; const B = BULLE = { fini: false }, g = new T.Group(), P = [];
  for (let i = 0; i < 6; i++) { const m = window.SACRI_ARMES && window.SACRI_ARMES.pavois ? window.SACRI_ARMES.pavois.clone(true) : (() => { const x = new T.Mesh(GEO_PAVOIS, MAT_PAVOIS), b = new T.Mesh(GEO_PAVOIS, MAT_BORD); b.scale.set(1.1, 1.08, 1.6); x.add(b); return x; })(); g.add(m); P.push(m); } scene.add(g);
  vieFxSB((dt) => { t += dt; if (B.fini || combat !== c || c.fin || !(c.sangB > 0)) return true; if (t >= duree) { c.sangB = 0; return true; } const q = ici(), f = Math.min(1, t / 0.18) * Math.min(1, (duree - t) / 0.3); g.position.set(q.x, q.y + 0.9, q.z); g.rotation.y = t * 1.7;
    P.forEach((m, i) => { const a = i / 6 * 6.283; m.position.set(Math.sin(a) * 1.02, 0.07 * Math.sin(t * 4 + i * 2), Math.cos(a) * 1.02); m.rotation.y = a; m.scale.setScalar(Math.max(0.001, f)); }); return false; }, () => jeter(g)); return true; }
/* les allies debout a portee : un filet de sang part vers eux, leur jeu pose leur bouclier (une part de LEUR vie max) */
function couvrirAllies(E, p) { if (typeof multiCombat !== 'function' || !multiCombat() || !MULTI.avatars) return 0; let n = 0; MULTI.avatars.forEach((A, id) => { try { if (MULTI_C.terre[id] || !A || !A.W) return; const q = A.W.position; if (Math.hypot(q.x - p.x, q.z - p.z) > E.rayon) return; n++; envoyerMulti('sang', { a: id, j: MULTI.moi });
  const L = lienSB(SANG2, SANG3, 0.24, 16), d0 = mains(0).clone(); let t = 0; vieFxSB((dt) => { t += dt; const k = t / 0.45; if (k >= 1) return true; const f = new T.Vector3(q.x, q.y + 1.1, q.z); L.maj(k < 0.5 ? d0 : d0.clone().lerp(f, (k - 0.5) * 2), k < 0.4 ? d0.clone().lerp(f, k / 0.4) : f, 0.3, 0.1, t, 1); return false; }, () => L.fin()); } catch (e) { /* rien */ } }); return n; }
function recevoirSang(P) { if (!P || P.a !== MULTI.moi || !multiCombat() || !combat || combat.fin || !(combat.pv > 0)) return; const E = SACRI.transfusion; if (poserBouclier(E.bouclier, E.duree)) toast(echapper((MULTI.presents[P.j] || {}).pseudo || 'Un allié') + ' te couvre d\'un bouclier de sang.', 'or'); }
if (typeof brancherCombatMulti === 'function') { const bS = brancherCombatMulti; brancherCombatMulti = function (ch) { bS.apply(this, arguments); ch.on('broadcast', { event: 'sang' }, ({ payload }) => { try { recevoirSang(payload); } catch (e) { /* rien */ } }); }; }
function transfusion() { const E = SACRI.transfusion, p = ici(); if (payerSang(E.cout) < 1) { toast('Plus assez de vie à donner.'); return false; } debut(); gesteS('transfusion', 0.6); son('sort'); poserBouclier(E.bouclier, E.duree); couvrirAllies(E, p); return true; }
const GEO_PAVOIS = extr([[-0.24, -0.34], [0, -0.5], [0.24, -0.34], [0.28, 0.3], [0, 0.42], [-0.28, 0.3]], 0.05), MAT_PAVOIS = new T.MeshToonMaterial({ color: '#b80f27', emissive: SANG3, emissiveIntensity: 0.3, gradientMap: grad, transparent: true, opacity: 0.88 }); partager(MAT_PAVOIS);

/* ---------- SANG FIGE : le sang coagule en cristaux (24/12/2026, « pas de cote givre, juste un cote coagulant, du sang cristallin », Mathieu) : grenat, a facettes, opaques et eclaires comme le reste.
   Deux dessins en tout (les cristaux, leur bord sombre), quel que soit le nombre de monstres ; ils tiennent aux monstres tant qu'ils sont ralentis, puis se brisent. ---------- */
const GEO_CRISTAL = (() => { const P = [], C = [], n = 6, A = [0.1, 1.2, 2.05, 3.25, 4.2, 5.3], EP = [0.6, 0.72, 0.66, 0.56, 0.7, 0.62], som = [0.05, 1, -0.03], TC = ['#4a0710', '#7f0d1e', '#b5182c', '#e2384a', '#ffa79c'].map((c) => new T.Color(c)), pt = (r, y, i) => [Math.sin(A[i]) * r, y, Math.cos(A[i]) * r];
  const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(TC[k].r, TC[k].g, TC[k].b); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, b0 = pt(0.13, -0.12, i), b1 = pt(0.13, -0.12, j), h0 = pt(0.17, EP[i], i), h1 = pt(0.17, EP[j], j), k = [2, 0, 1, 2, 1, 0][i]; tri(b0, b1, h1, k); tri(b0, h1, h0, k); tri(h0, h1, som, [4, 2, 3, 4, 3, 2][i]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; })();
const GEO_CRISTAL_B = (() => { const g = GEO_CRISTAL.clone(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z) || 1, e = d > 0.1 ? 0.028 : 0; P.setXYZ(i, x + x / d * e, P.getY(i) + (P.getY(i) > 0.9 ? 0.05 : 0), z + z / d * e); } return g; })();
const MAT_CRISTAL = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, emissive: '#3a050c', emissiveIntensity: 0.5, gradientMap: grad }), MAT_CRISTAL_B = new T.MeshBasicMaterial({ color: '#2c040b', side: T.BackSide }); partager(GEO_CRISTAL, GEO_CRISTAL_B, MAT_CRISTAL, MAT_CRISTAL_B);
/* la croute : une plaque de sang coagule, cassee en pans, sous chaque monstre pris */
const GEO_CROUTE = (() => { const P = [], C = [], n = 11, R = [1, 0.82, 1.08, 0.9, 1.05, 0.78, 1, 0.92, 1.1, 0.84, 0.96], TC = ['#5c0a16', '#76101f', '#8e1626'].map((c) => new T.Color(c)), pt = (i, k, y) => { const a = i / n * 6.283; return [Math.sin(a) * R[i % n] * k, y, Math.cos(a) * R[i % n] * k]; }, tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(TC[k].r, TC[k].g, TC[k].b); };
  for (let i = 0; i < n; i++) { const a = pt(i, 1, 0), b = pt(i + 1, 1, 0), c = pt(i, 0.86, 0.07), d = pt(i + 1, 0.86, 0.07); tri(a, b, d, 0); tri(a, d, c, 0); tri(c, d, [0.08, 0.1, -0.05], [1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1][i]); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; })(); partager(GEO_CROUTE);
function sangCristal(L, p, rayon, duree) { const leger = fxLeger(), X = [], Q = (a, th) => new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.cos(a), 0, -Math.sin(a)), th).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), fxAlea() * 6.28));
  /* sur les monstres : une couronne au pied, penchee vers l'exterieur, et deux eclats plus hauts */
  const M_ = L.filter((o) => o.etat === 'actif' && o.m).slice(0, 24).map((o) => { const om = o.d.ombre || 1, h = o.haut || 1.3, r = 0.4 * om, n = leger ? 4 : 6, a0 = fxAlea() * 6.28, S_a = o.m.rotation.y; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + fxEntre(-0.2, 0.2), g = i % 2 ? 0.72 : 1; X.push({ o, a: a - S_a, r: r * fxEntre(0.9, 1.1), y: 0, h: Math.min(1.7, 0.34 + 0.34 * h) * g * fxEntre(0.9, 1.1), s: Math.min(2, 0.75 + 0.45 * om) * g, q: Q(a, fxEntre(0.3, 0.5)), t0: 0.012 * i, fin: duree - 0.05 * (i % 3) }); }
    return o; });
  /* au sol : le sang prend de son pied jusqu'au bord, rangee apres rangee, puis se brise vite */
  [[0.34, 5], [0.62, 8], [0.92, 12]].forEach(([k, n], c) => { const N = leger ? Math.ceil(n / 2) : n; for (let i = 0; i < N; i++) { const a = (i + 0.5 * (c % 2)) / N * 6.283 + fxEntre(-0.15, 0.15), x = p.x + Math.sin(a) * rayon * k, z = p.z + Math.cos(a) * rayon * k; X.push({ x, z, y: solM(x, z), h: fxEntre(0.4, 0.7) + 0.12 * c, s: fxEntre(0.75, 1.1), q: Q(a, fxEntre(0.25, 0.5)), t0: 0.03 + 0.05 * c, fin: 0.75 + 0.08 * c }); } });
  if (!X.length) return; const im = new T.InstancedMesh(GEO_CRISTAL, MAT_CRISTAL, X.length), ib = new T.InstancedMesh(GEO_CRISTAL_B, MAT_CRISTAL_B, X.length), cr = M_.length ? new T.InstancedMesh(GEO_CROUTE, MAT_CRISTAL, M_.length) : null, g = new T.Group(), mx = new T.Matrix4(), v = new T.Vector3(), sc = new T.Vector3(), I_ = new T.Quaternion(), T_ = new T.Quaternion(), HAUT = new T.Vector3(0, 1, 0); [im, ib, cr].forEach((m) => { if (!m) return; m.frustumCulled = false; m.raycast = () => {}; g.add(m); }); scene.add(g); let t = 0;
  const casse = (x, y, z, s) => emettre(FX_VIF, leger ? 2 : 4, { x, y: y + 0.25 * s, z, r: 0.12 * s, dv: 2.6, haut: true, vie: [0.3, 0.55], taille: [0.13 * s, 0.05], c: ['#ffa79c', '#e2384a', '#7f0d1e'], grav: 10, frein: 1, etire: 0.02, sol: y + 0.04, rebond: 0.3 });
  const pris = (o) => o.etat === 'actif' && o.m && o.lent > 0, pose = () => { X.forEach((q, i) => { let u = t - q.t0, k = u <= 0 ? 0 : u < 0.08 ? u / 0.08 * 1.16 : 1.16 - 0.16 * Math.min(1, (u - 0.08) / 0.07); if (q.casse) k = 0;
      if (q.o) { const b = q.o.m, a = q.a + (b ? b.rotation.y : 0); if (b) { v.set(q.o.x + Math.sin(a) * q.r, b.position.y + q.y, q.o.z + Math.cos(a) * q.r); T_.setFromAxisAngle(HAUT, b.rotation.y - (q.r0 == null ? (q.r0 = b.rotation.y) : q.r0)).multiply(q.q); q.v = v.clone(); } else if (q.v) v.copy(q.v); } else { v.set(q.x, q.y, q.z); T_.copy(q.q); }
      if (!q.casse && u > 0.1 && (t >= q.fin || (q.o && !pris(q.o)))) { q.casse = true; k = 0; casse(v.x, v.y, v.z, q.s); }
      const e = Math.max(1e-4, k); sc.set(q.s * e, q.h * e, q.s * e); mx.compose(v, T_, sc); im.setMatrixAt(i, mx); ib.setMatrixAt(i, mx); });
    if (cr) M_.forEach((o, i) => { const e = o.m && t < duree && (t < 0.1 || pris(o)) ? Math.min(1, t / 0.12) * Math.min(1, (duree - t) / 0.2) : 1e-4, R = 0.62 * (o.d.ombre || 1) * Math.max(1e-4, e); v.set(o.x, solM(o.x, o.z) + 0.03, o.z); sc.set(R, Math.max(1e-4, e), R); mx.compose(v, I_, sc); cr.setMatrixAt(i, mx); });
    [im, ib, cr].forEach((m) => { if (m) m.instanceMatrix.needsUpdate = true; }); };
  /* leur peau rougit et s'assombrit tant que le sang est pris */
  const teinte = (o, f) => { const an = o.m && o.m.userData.anim; if (!an || !an.peau || an.eclat > 0 || o.flashB > 0) return; an.peau.forEach((m) => { if (!m.emissive) return; const b0 = m.emissiveMap ? 1 : 0; m.emissive.setRGB(b0 + 0.2 * f, b0 * (1 - 0.4 * f), b0 * (1 - 0.35 * f)); }); };
  const nette = (o) => { const an = o.m && o.m.userData.anim; if (an) an.eclat = Math.max(an.eclat || 0, 1e-4); if (o.givre) o.givre.material.color.set('#9fd8ff'); }; pose(); /* (l'anneau bleu des monstres ralentis, 21-combat.js, passe au sang seche le temps du sort) */
  vieFxSB((dt) => { t += dt; pose(); M_.forEach((o) => { if (o._sangP === false) return; if (o.givre) o.givre.material.color.set('#8e1626'); if (t > 0.16 && pris(o) && t < duree) teinte(o, Math.min(1, (duree - t) / 0.4)); else if (t > 0.16) { nette(o); o._sangP = false; } }); return t >= duree + 0.05; }, () => { M_.forEach((o) => { if (o._sangP !== false) nette(o); delete o._sangP; }); scene.remove(g); [im, ib, cr].forEach((m) => { if (m) m.dispose(); }); }); }

/* ---------- les ultis ---------- */
const ULTIS_SACRI = {
  gel: () => { const U = SACRI.ulti.gel, p = ici(), y = solM(p.x, p.z), st = statsPerso(), L = autour(p.x, p.z, U.rayon); gesteS('fige', 0.6);
    L.forEach((o) => { o.lent = Math.max(o.lent || 0, U.lent); frappe(o, st.deg * U.part, false, new T.Vector3(o.x - p.x, 0, o.z - p.z).normalize()); }); sangCristal(L, p, U.rayon, U.lent);
    if (L.length) rendre(Math.min(U.rendMax, U.rend * L.length)); taches(p.x, p.z, U.rayon, 9, 3); onde(p.x, y, p.z, U.rayon * 1.05, SANG2, 0.4, 1, true); flashLumiere(p.x, y + 1.2, p.z, SANG2, 3, 9, 0.35); secousse(0.2, 0.3); },
  zone: () => { const U = SACRI.ulti.zone, c0 = combat, p0 = ici(); gesteS('maree', 0.95); const g = new T.Group(), m = arme('faux'); m.rotation.x = Math.PI / 2; m.scale.setScalar(1.45); if (!tenue('maree')) g.add(m); let t = 0, n = 0, rendu_ = 0; const D = 0.9; scene.add(g); taches(p0.x, p0.z, U.rayon, 9, 2.4);
    vieFxSB((dt) => { t += dt; const p = ici(), k = Math.min(1, t / D), a = (paysanMesh.userData.angle || 0) + k * U.tours * 6.283; g.position.set(p.x, p.y + 0.85, p.z); g.rotation.y = a; g.scale.setScalar(Math.max(0.01, Math.min(1, t / 0.1, (D + 0.12 - t) / 0.12)));
      while (n < U.tours && t >= D * (n + 0.5) / U.tours) { n++; const st = statsPerso(), der = n === U.tours, L = autour(p.x, p.z, U.rayon); L.forEach((o) => frappe(o, st.deg * U.part + (der ? c0.pvMax * U.pctVie * souffranceSacri() : 0), der, new T.Vector3(o.x - p.x, 0, o.z - p.z).normalize()));
        if (L.length && rendu_ < U.rendMax) { const r = Math.min(U.rendMax - rendu_, U.rend * L.length); rendu_ += r; rendre(r); } entaille(p.x, p.y + 0.85, p.z, a, U.rayon, 1, 0.3); entaille(p.x, p.y + 0.85, p.z, a + Math.PI, U.rayon, 1, 0.3); onde(p.x, solM(p.x, p.z), p.z, U.rayon, SANG2, 0.35, 0.85, true); secousse(0.12 + 0.06 * n, 0.2); son('epee'); }
      return t >= D + 0.12; }, () => jeter(g)); },
  mono: (q, cib) => { const U = SACRI.ulti.mono, c0 = combat, c = cib; if (!c) return; gesteS('couperet', 0.8); const g = arme('couperet'), a0 = paysanMesh.rotation.y; let t = 0; g.scale.setScalar(1.95); if (tenue('couperet')) g.visible = false; scene.add(g); let tombe = false, tf = 0; const p0 = ici(), av = Math.max(1.5, Math.hypot(c.x - p0.x, c.z - p0.z) - 1.35); /* (le manche s'arrete devant ses mains : la lame ne le traverse jamais) */
    vieFxSB((dt) => { t += dt; const y = solM(c.x, c.z); if (!tombe) { const k = Math.min(1, t / 0.2); g.position.set(p0.x + Math.sin(a0) * av, y + 3.2 - 2 * k * k, p0.z + Math.cos(a0) * av); g.rotation.set(0, a0 - Math.PI / 2, 0); g.rotateZ(0.25 - 1.85 * k * k); if (k < 1) return false; tombe = true; tf = t;
        if (c.etat === 'actif' && !c0.fin) { const bas = c.pv < c.pvMax * U.seuil, st = statsPerso(); frappe(c, st.deg * (bas ? U.acheve : U.part) + c0.pvMax * U.pctVie * souffranceSacri(), true, new T.Vector3(Math.sin(a0), 0, Math.cos(a0))); rendre(U.rend); gouttes(poitrine(c), 9, 1.4); if (bas) chiffre('Mise à mort !', new T.Vector3(c.x, y + (c.haut || 1.4) + 0.6, c.z), 'butin'); }
        entaille(c.x, y + 0.6, c.z, a0, 2.2, 1, 0.35); onde(c.x, y, c.z, 2.4, SANG2, 0.45, 1, true); tache(c.x, c.z, 1.15, 3); taches(c.x, c.z, 2, 5, 2.6); mottes(c.x, y, c.z, 9, 1.4); flashLumiere(c.x, y + 1, c.z, SANG2, 3.6, 8, 0.35); secousse(0.34, 0.4); if (typeof arretImage === 'function') arretImage(0.08); son('boum', 'gros'); return false; }
      const k = (t - tf) / 0.55; if (k > 0.45) g.position.y -= dt * 4; return k >= 1; }, () => jeter(g)); } };
{ const exS = executerUlti; executerUlti = function (id, c, pt) { if (classeDe() !== 'sacri' || !combat || !ULTIS_SACRI[id]) return exS.apply(this, arguments);
  const p = ici(), q = c ? { x: c.x, z: c.z } : pt || { x: p.x, z: p.z }; combat.cdUlti = rechargeUlti(); debut(q.x, q.z); toast(nomUlti(id) + ' !', 'or'); if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'ulti', id, u: c ? uidDeM(c) : 0, x: q2M(q.x), z: q2M(q.z) }); } catch (e) { /* rien */ }
  sous('Ulti : ' + nomUlti(id), () => ULTIS_SACRI[id](q, c)); }; }
{ const vuS = BOUTONS_SORT.ulti.visee; BOUTONS_SORT.ulti.visee = function () { if (classeDe() === 'sacri' && (S_.ulti === 'gel' || S_.ulti === 'zone')) return { quoi: 'ulti', id: S_.ulti, instant: true }; return vuS.apply(this, arguments); }; } /* (autour de lui, sans visee) */

/* ---------- la table des sorts 30, 60 et 90 ---------- */
{ const B = SACRI.boucherie, F_ = SACRI.sacrifice, R = SACRI.transfusion; Object.defineProperty(SORTS_BASE, 'sacri', { enumerable: false, configurable: true, value: {
  30: { icone: 'sortbase-sacri-30', nom: 'Boucherie', niv: 30, recharge: B.recharge, teinte: SANG2, desc: 'Des chaînes de sang tirent sur lui les monstres à ' + Math.round(B.rayon / S) + ' cases (' + B.prises + ' au plus), puis deux lames de sang tranchent tout autour : ' + c1(B.mult) + ' fois ses dégâts. Ils restent enchaînés ' + c1(B.tient) + ' s, à ' + Math.round(B.laisse / S) + ' cases de lui au plus. Les boss et demi-boss ne sont pas tirés, seulement ralentis. Chaque monstre touché lui rend ' + pc(B.rend) + ' % de sa vie max, ' + pc(B.rendMax) + ' % au plus.', lancer: () => boucherie() },
  60: { icone: 'sortbase-sacri-60', nom: 'Sacrifice', niv: 60, recharge: F_.recharge, teinte: SANG, desc: 'Il donne ' + pc(F_.cout) + ' % de la vie qui lui reste (jamais de quoi mourir) et des lances de sang jaillissent autour de lui (' + cases(F_.rayon) + ') : ' + c1(F_.mult) + ' fois ses dégâts, plus ' + pc(F_.pctVie) + ' % de sa vie max. Chaque monstre touché lui rend ' + pc(F_.rend) + ' % de sa vie max, ' + pc(F_.rendMax) + ' % au plus.', lancer: () => sacrifice() },
  90: { icone: 'sortbase-sacri-90', nom: 'Transfusion', niv: 90, recharge: R.recharge, teinte: SANG4, desc: 'Soutien : il donne ' + pc(R.cout) + ' % de la vie qui lui reste, et un bouclier de sang prend les coups pendant ' + R.duree + ' s (' + pc(R.bouclier) + ' % de la vie max). Au laboratoire, ses alliés à ' + R.rayon / S + ' cases en reçoivent un aussi.', lancer: () => transfusion() } } }); }
window.SACRI_FX = { prochainCoup: () => COUPS[nCoup % COUPS.length][0], poserBouclier, recevoirSang, coupSacri, saignee, boucherie, sacrifice, transfusion, ULTIS_SACRI, rendre, payerSang, arme, lance, entaille, gouttes, filet, tache, etapeVoulue, changerEtape, rayonFlaque, flaque: () => flaqueS,
  taches, eclab, GEO_CRISTAL, GEO_CRISTAL_B, MAT_CRISTAL, MAT_CRISTAL_B }; /* (pour ses sorts legendaires, 29zzzzj) */
}
if (SACRI.actif) brancherSacrieur();
/* EN LIGNE, DANS LE MODE TEST DE MATHIEU SEULEMENT (et seulement quand SACRI_PRET est vrai) */
if (!SACRI.actif && SACRI_PRET && typeof entrerModeTest === 'function') { const emtS = entrerModeTest; entrerModeTest = function () { const r = emtS.apply(this, arguments);
  try { if (MODE_TEST && !SACRI.actif && typeof estAdmin === 'function' && estAdmin()) { SACRI.actif = true; brancherSacrieur(); if (modaleOuverte === 'mode-test' && typeof ouvrirModeTest === 'function') ouvrirModeTest(); } } catch (e) { console.warn('sacrieur', e); } return r; }; }
