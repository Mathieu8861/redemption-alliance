'use strict';
/* LE BOUFTOU ROYAL DE NOEL, BOSS DE L'ILE (17/12/2026, « bouftou royal de Noel ? a la place de la couronne on lui met un chapeau de Noel, on le met en rouge et
   blanc et avec une belle moustache blanche devant », puis au formulaire : « Boules de neige, Tempete de neige », cornes en sucre d'orge, « Mode test, puis tous
   samedi », Mathieu). Sa semaine : celle du samedi 19/12/2026 (cle du vendredi 18/12), a la place du Wa Wabbit de la rotation.
   - Le modele : le Bouftou Royal refait (bouftou.js, OPTIONS_ROYAL_NOEL), laine rouge, bas et queue en fourrure blanche, bonnet de Pere Noel, moustache et
     sourcils blancs, cornes en sucre d'orge, bottes noires a fourrure ; pour tous sur l'ile, meme si le Royal refait n'est pas encore sorti.
   - Renforce sur l'ile comme les colosses (RENFORT_ILE) : un coup toutes les 1,3 s (1,6), armure 40 %, coups +30 %, sa charge toutes les 4 s (5), son coup de
     cornes toutes les 5 s (7), le bond des colosses de loin.
   - SON TROUPEAU (« ce boss faut qu'il arrete d'invoquer des Tofus, mais des Bouftous », puis « il aurait un sort ou il invoque plusieurs Bouftous assez
     souvent, l'idee c'est qu'on se retrouve vite submerge par ses invocations », Mathieu) : 4 Bouftous toutes les 7 s, 14 debout au plus ; chacun ne le
     protege que de 5 % (12 % d'habitude) : le danger est d'etre deborde, pas de ne plus pouvoir le toucher.
   - Deux sorts en plus, sur l'ile seulement (MONSTRES.royal.noel) :
     . les BOULES DE NEIGE : de loin, il en lance 3 a la suite, chacune annoncee par un petit cercle bleu la ou tu es ; touche, tu es ralenti de 30 % pendant 2 s ;
     . la TEMPETE DE NEIGE : toutes les 15 s, la neige tombe fort pendant 5 s, l'ecran blanchit sur les bords et des plaques de glace apparaissent autour de toi
       (dedans, -30 % de vitesse, comme la vase).
   Tous les Bouftous Royaux (vagues, revanches) appellent desormais des Bouftous au lieu des Tofus : sur le compte de Mathieu d'abord (AP_ICI), avec la 1.6 pour tous. */
const NOEL_POUR_TOUS = true; /* (17/12/2026 au soir, « elle part avec le bouftou royal colossal », Mathieu : le Bouftou Royal de Noel, en colosse, et son ile enneigee, pour tous la semaine du samedi 19/12/2026 ; avant le 19, rien ne change, la cle de la semaine en cours n'est pas SEMAINE_NOEL) */
const SEMAINE_NOEL = '2026-12-18';
const NOEL_KIT = { neige: { periode: 3.2, n: 3, ecart: 0.35, vol: 0.75, R: 1.15, x: 0.45, lent: 0.3, lentT: 2, min: 5, portee: 17 },
  tempete: { periode: 15, duree: 5, plaques: 7, R: [1.6, 2.4], dist: 7, tenue: 8 } };
MONSTRES.royal.noel = NOEL_KIT;
/* le Royal de Noel sur la semaine (cle) : sa semaine une fois sorti ; dans le mode test, des qu'on choisit le Bouftou Royal pour l'ile */
const noelCle = (cle) => bossDuJour(cle) === 'royal' && ((typeof MODE_TEST !== 'undefined' && MODE_TEST) || (NOEL_POUR_TOUS && cle === SEMAINE_NOEL));
const noelSemaine = () => { try { return noelCle(semaineIleBoss()); } catch (e) { return false; } };
const noelIle = () => !!(combat && combat.genre === 'ile' && noelSemaine());
const noelIci = (mo) => !!(noelIle() && mo && mo.type === 'royal' && mo.d && mo.d.boss && mo.etat === 'actif' && combat.deroute == null);
/* sa semaine (a la place du boss de la rotation) */
const bossDuJourNoel = bossDuJour; bossDuJour = function (cle) { if (NOEL_POUR_TOUS && !(MODE_TEST && ETAT_TEST.ileBoss) && cle === SEMAINE_NOEL) return 'royal'; return bossDuJourNoel.apply(this, arguments); };
/* son modele sur l'ile */
function construireRoyalNoel() { const b = fusionnerBouftou(creerBouftou(T, mailleVive, Object.assign({}, window.OPTIONS_ROYAL_NOEL))); b.updateMatrixWorld(true); const h = new T.Box3().setFromObject(b).getSize(new T.Vector3()).y || 1; return emballerBouftou(b, 3.2 / h); } /* (3,2 de haut avec le bonnet, contre 2,7 pour le Royal couronne) */
{ const f0 = MONSTRES.royal.fabrique; MONSTRES.royal.fabrique = function () { return noelIle() ? copieGabarit('royalNoel', construireRoyalNoel) : f0.apply(this, arguments); }; }
/* son nom et son portrait sur l'ile (la fenetre de l'ile, l'accueil) pendant sa semaine */
{ const N0 = MONSTRES.royal.nom; Object.defineProperty(MONSTRES.royal, 'nomIle', { get: () => (noelSemaine() ? 'Bouftou Royal de Noël' : N0), enumerable: false, configurable: true });
  Object.defineProperty(MONSTRES.royal, 'iconeIle', { get: () => (noelSemaine() ? 'bouftou-royal-noel' : undefined), enumerable: false, configurable: true }); }
/* SES RENFORTS DE COLOSSE, sur l'ile et sa semaine seulement */
const RENFORT_NOEL = { d: { cadence: 1.3, armure: 0.4, charge: 4, chargePrepa: 1.2, brassard: 5, renforts: ['bouftou', 'Bouftous'], renfortsN: 4, troupeMax: 14, troupeProtege: 0.05, renfortsPremier: 3,
  bondit: 8, bondPrepa: 1.2, bonditR: 3.2, bonditPortee: 18, bonditMin: 7, sortsX: { bond: 1 },
  bonditNom: 'Bond du colosse (île des boss)', bonditTexte: 'De loin, il saute sur toi : un cercle rouge et son ombre qui grandit, sors-en.' }, deg: 1.3, vit: 1.15, rappel: 7 };
let renfortRoyalPose = null; /* (l'onglet Colossal du bestiaire admin pose ses reglages le temps de renforcerIle, puis remet l'ancien : 29zzl-bestiaire-admin.js) */
Object.defineProperty(RENFORT_ILE, 'royal', { get: () => renfortRoyalPose || (noelSemaine() ? RENFORT_NOEL : undefined), set: (v) => { renfortRoyalPose = v === RENFORT_NOEL || v == null ? null : v; }, enumerable: true, configurable: false });
/* LES BOUFTOUS AU LIEU DES TOFUS, pour tous les Bouftous Royaux (sur le compte de Mathieu d'abord, AP_ICI ; avec la 1.6 pour tous) */
if (AP_ICI) { MONSTRES.royal.renforts = ['bouftou', 'Bouftous']; }
{ const D0 = MONSTRES.royal.desc, plus = ' ; sur l\'île des boss, en Bouftou Royal de Noël, il appelle 4 Bouftous toutes les 7 s (14 au plus), te lance des boules de neige qui ralentissent et déclenche des tempêtes de neige qui couvrent le sol de plaques de glace';
  Object.defineProperty(MONSTRES.royal, 'desc', { get: () => (AP_ICI ? D0.replace('des Tofus', 'des Bouftous') : D0) + (noelSemaine() ? plus : ''), enumerable: true, configurable: true }); }

/* ---------------- les boules de neige ---------------- */
let GEO_BOULE = null;
function bouleNeige() { GEO_BOULE = GEO_BOULE || new T.SphereGeometry(0.32, 14, 10); const g = new T.Group(), m = new T.Mesh(GEO_BOULE, new T.MeshToonMaterial({ color: '#ffffff' })), k = new T.Mesh(GEO_BOULE, new T.MeshBasicMaterial({ color: '#6f8fb0', side: T.BackSide }));
  k.scale.setScalar(1.12); g.add(m, k); sansClic(g); return g; }
function eclatNeige(x, y, z, r) { emettre(FX_VIF, 12, { x, y: y + 0.2, z, r: 0.3, v: [0, 3.2, 0], dv: 2.4, vie: [0.35, 0.6], taille: [0.2, 0.06], c: ['#ffffff', '#dff1ff'], grav: 9 }); pouf(x, y + 0.2, z, r, '#eaf6ff'); }
function capNoelNeige(mo, ctx) {
  if (!noelIci(mo)) return; const K = mo.d.noel && mo.d.noel.neige; if (!K) return; const { pp, sortPret } = ctx, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  if (dP < K.min || dP > K.portee || !sortPret('nNeigeT', K.periode)) return;
  const c0 = combat; mo.nNeigeT = 0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); mo.frappe = 0.3; mo.cd = Math.max(mo.cd || 0, 0.5);
  if (!c0.nNeigeVu) { c0.nNeigeVu = true; toast(leNom(mo.d) + ' te lance des boules de neige : bouge, chaque cercle bleu marque où elle tombe. Touché, tu es ralenti !', 'alerte'); }
  for (let i = 0; i < K.n; i++) { let t = -i * K.ecart, parti = false, cible = null, de = null, b = null;
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { if (b) jeter(b); return true; } if (t < 0) return false;
      if (!parti) { parti = true; if (mo.etat !== 'actif') return true; const p = paysanMesh.position; cible = { x: p.x, z: p.z }; de = new T.Vector3(mo.x + Math.sin(mo.ry) * 1.2, mo.m.position.y + (mo.haut || 3) * 0.55, mo.z + Math.cos(mo.ry) * 1.2);
        b = bouleNeige(); b.position.copy(de); scene.add(b); zoneDanger({ mo, x: cible.x, z: cible.z, r: K.R, duree: K.vol, couleur: '#5aa8e6', effet: () => {} /* (le repère seul : le coup part à l'arrivée de la boule, plus bas ; sans elle, une erreur par boule) */ }); }
      const u = Math.min(1, t / K.vol), y1 = solA(cible.x, cible.z) + 0.3; b.position.set(de.x + (cible.x - de.x) * u, de.y + (y1 - de.y) * u + Math.sin(u * Math.PI) * 2.4, de.z + (cible.z - de.z) * u); b.rotation.x += dt * 9;
      if (u < 1) return false; jeter(b); eclatNeige(cible.x, y1 - 0.3, cible.z, K.R);
      const p = paysanMesh.position; if (Math.hypot(p.x - cible.x, p.z - cible.z) < K.R + 0.25) { blesserPerso(Math.max(1, Math.round(degSort(mo) * K.x)), mo); c0.lenteur = Math.max(c0.lenteur || 0, K.lentT); c0.lenteurK = Math.max(c0.lenteurK || 0, K.lent); const q = p.clone(); q.y += 2.1; chiffre('Gelé !', q, 'vol'); }
      return true; }); }
}
CAPACITES.push(capNoelNeige);

/* ---------------- la tempete de neige ---------------- */
function voileNeige(on) { let v = document.getElementById('voile-neige');
  if (!v) { v = document.createElement('div'); v.id = 'voile-neige'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at center,rgba(255,255,255,0) 45%,rgba(232,244,255,.55) 85%,rgba(245,250,255,.8) 100%)'; document.body.appendChild(v); }
  v.style.opacity = on ? '1' : '0'; }
function plaqueGlace(x, z, r, tenue, c0) {
  const f = flaqueBoue(x, z, r); f.mB.color.set('#e6f6ff'); f.mF.color.set('#9fd4f5'); let t = 0, eclat = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(f.g); return true; }
    const k = Math.min(1, t / 0.5), fin = Math.min(1, (tenue - t) / 0.8); f.g.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - k, 3))); f.mF.opacity = 0.75 * Math.max(0, fin); f.mB.opacity = 0.6 * Math.max(0, fin);
    if ((eclat -= dt) <= 0 && fin > 0.3) { eclat = 0.25; const a = Math.random() * 6.28, d = Math.random() * r * 0.8; emettre(FX_LUM, 1, { x: x + Math.cos(a) * d, y: f.y + 0.1, z: z + Math.sin(a) * d, r: 0.05, vie: [0.3, 0.5], taille: [0.14, 0.02], c: ['#ffffff', '#cfeeff'], a: 0.9 }); }
    const p = paysanMesh.position; if (fin > 0.3 && Math.hypot(p.x - x, p.z - z) < r * 0.95) { if (!(c0.vase > 0) && !c0.glaceVu) { c0.glaceVu = true; const q = p.clone(); q.y += 2.1; chiffre('Glissant !', q, 'vol'); } c0.vase = Math.max(c0.vase || 0, 0.15); }
    if (t >= tenue) { jeter(f.g); return true; } return false; });
}
function capNoelTempete(mo, ctx) {
  if (!noelIci(mo)) return; const K = mo.d.noel && mo.d.noel.tempete; if (!K) return; const { sortPret } = ctx;
  if (combat.nTempete || !sortPret('nTempeteT', K.periode)) return;
  const c0 = combat; mo.nTempeteT = 0; c0.nTempete = true; mo.bloqueT = Math.max(mo.bloqueT || 0, 0.8); mo.frappe = 0.4; secousse(0.08, 0.3);
  toast(leNom(mo.d) + ' déchaîne une tempête de neige : la glace couvre le sol autour de toi, elle te ralentit !', c0.nTempeteVu ? 'info' : 'alerte'); c0.nTempeteVu = true;
  onde(mo.x, solA(mo.x, mo.z) + 0.2, mo.z, 6, '#dff1ff', 0.6); voileNeige(true);
  { const fin = () => { if (combat !== c0 || c0.fin) voileNeige(false); else setTimeout(fin, 500); }; setTimeout(fin, (K.duree + 0.5) * 1000); } /* (le voile part aussi si le combat s'arrete sans finir ses effets) */
  let t = 0, flocon = 0, pose = 0, n = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { voileNeige(false); c0.nTempete = false; return true; }
    const p = paysanMesh.position;
    if ((flocon -= dt) <= 0) { flocon = 0.03; emettre(FX_VIF, 4, { x: p.x + (Math.random() - 0.5) * 22, y: p.y + 9, z: p.z + (Math.random() - 0.5) * 22, r: 1.5, v: [-2.5, -6, 0.8], dv: 1.2, vie: [1.2, 1.8], taille: [0.16, 0.1], c: ['#ffffff', '#e8f4ff'], grav: 0 }); }
    if (n < K.plaques && (pose -= dt) <= 0) { pose = K.duree * 0.8 / K.plaques; const a = Math.random() * Math.PI * 2, d = n === 0 ? 0 : 1.5 + Math.random() * K.dist, q = pointValide(p.x, p.z, p.x + Math.cos(a) * d, p.z + Math.sin(a) * d);
      plaqueGlace(q.x, q.z, K.R[0] + Math.random() * (K.R[1] - K.R[0]), K.tenue, c0); n++; } /* (la premiere sous toi : la tempete se sent tout de suite) */
    if (t >= K.duree) { voileNeige(false); c0.nTempete = false; return true; } return false; });
}
CAPACITES.push(capNoelTempete);

/* SA FICHE AU BESTIAIRE (les sorts de l'ile, quand c'est sa semaine ou dans le mode test) */
function ficheRoyalNoel(d, met, num, dSort) {
  if (!noelSemaine()) return; const K = NOEL_KIT, R = RENFORT_NOEL.d;
  met('nTroupeau', 'renfort', 'Troupeau de Noël (île des boss)', 'Sur l’île, il appelle ' + R.renfortsN + ' Bouftous toutes les ' + RENFORT_NOEL.rappel + ' s, jusqu’à ' + R.troupeMax + ' debout : ne te laisse pas déborder, dégage-les vite.', num(R.renfortsN + ' Bouftous') + num('toutes les ' + RENFORT_NOEL.rappel + ' s'), 'violet');
  met('nNeige', 'lenteur', 'Boules de neige (île des boss)', 'De loin, il te lance ' + K.neige.n + ' boules de neige à la suite, chacune annoncée par un cercle bleu là où tu es. Touché, tu es ralenti.', num(fmt(Math.round(dSort * K.neige.x)) + ' dégâts', 'rouge') + num('-' + Math.round(K.neige.lent * 100) + ' % de vitesse pendant ' + K.neige.lentT + ' s', 'bleu') + num('toutes les ' + String(K.neige.periode).replace('.', ',') + ' s'), 'bleu');
  met('nTempete', 'lenteur', 'Tempête de neige (île des boss)', 'Toutes les ' + K.tempete.periode + ' s, la neige tombe fort pendant ' + K.tempete.duree + ' s : des plaques de glace apparaissent autour de toi, dedans tu es ralenti.', num(K.tempete.plaques + ' plaques de glace') + num('-30 % de vitesse dedans', 'bleu') + num('toutes les ' + K.tempete.periode + ' s'), 'bleu');
}
/* son nom dans le combat de l'ile (la barre du haut, les messages) : la copie de sa fiche, faite par renforcerIle */
const regleIleBossNoel = regleIleBoss; regleIleBoss = function (o) { regleIleBossNoel.apply(this, arguments); if (o && o.type === 'royal' && o.d && o.d.boss && o.d !== MONSTRES.royal && noelIle()) o.d.nom = 'Bouftou Royal de Noël'; };
