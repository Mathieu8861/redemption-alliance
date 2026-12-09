'use strict';
/* LE KOULOSSE COLOSSAL, BOSS DE L'ILE (05/12/2026, « le boss colossal de la semaine pro c'est qui ? » ; « ouais on peut commencer a le faire, il me semble qu'on avait
   deja fait une version, juste elle serait peut-etre trop facile aujourd'hui », Mathieu). Sa semaine : celle du samedi 12/12/2026 (cle du vendredi 11/12), dans la
   rotation (ROTATION_ILE_BOSS, 27-arene.js). Il avait ouvert l'ile la semaine du 16/10/2026, dans sa version de vague agrandie : les renforts de l'ile n'existaient
   pas encore (07/11, le Craqueleur). Aujourd'hui il marchait a 2,2 (4,5 pour Moon et le Dragon Cochon titans, 4,8 pour Scorpal) et n'avait que deux sorts.
   Au formulaire, Mathieu : « Ruee des Boufcouls » et « Calumet des le debut », les chiffres « comme les titans », la fumee verte gardee.
   - Renforce sur l'ile comme les titans (RENFORT_ILE) : fumee toutes les 5 s au lieu de 10 (9 nuages au lieu de 7), attraction toutes les 7 s au lieu de 13, un
     coup toutes les 1,6 s (2,3), armure 45 % (35), coups +30 %, Boufcouls toutes les 12 s (16), 4,5 de vitesse sur l'ile.
   - Deux choses en plus, sur l'ile seulement :
     . la RUEE DES BOUFCOULS (MONSTRES.koulosse.titan.boufcouls) : il siffle, cinq Boufcouls traversent l'ile en ligne droite, en bandes paralleles centrees pres de
       toi, chacune annoncee par une bande jaune ; il faut se glisser entre deux bandes ;
     . le CALUMET DES LE DEBUT : sur l'ile, sa vie ne baisse jamais (les paliers de l'alliance), son calumet (sous 30 % de vie) ne se lancait donc jamais. Il y fume
       des son arrivee : un nuage le suit, ses coups +25 % (le meme calumet qu'en vague).
   D'abord a l'essai dans le mode test (RENFORT_ILE_ESSAI, VITESSE_ILE_ESSAI) ; KOUL_TITAN_POUR_TOUS le sortira pour tous. Ses chiffres se reglent aussi dans le
   bestiaire admin, onglet Colossal (29zzl). */
const KOUL_TITAN_POUR_TOUS = false;
const KOUL_TITAN = { boufcouls: { periode: 9, n: 5, prepa: 1.2, larg: 1.8, ecart: 3.5, vitesse: 20, x: 0.9, portee: 26, decale: 0.12 } }; /* (decale : chaque bande part 0,12 s apres la precedente) */
MONSTRES.koulosse.titan = KOUL_TITAN;
{ const R = { d: { cadence: 1.6, armure: 0.45, fumee: 5, fumeeN: 9, appel: 7 }, deg: 1.3, vit: 1.15, rappel: 12 };
  (KOUL_TITAN_POUR_TOUS ? RENFORT_ILE : RENFORT_ILE_ESSAI).koulosse = R;
  (KOUL_TITAN_POUR_TOUS ? VITESSE_ILE : VITESSE_ILE_ESSAI).koulosse = 4.5 / (vitesseMonstre(MONSTRES.koulosse) * R.vit); } /* (4,5 de vitesse sur l'ile ; sa marche de base est sous le plancher des monstres, vitesseMonstre le compte) */
/* le titan se voit (fiche, description) la ou il joue : pour tous une fois sorti, sinon dans le mode test */
const titanKoulVisible = () => KOUL_TITAN_POUR_TOUS || (typeof MODE_TEST !== 'undefined' && MODE_TEST);
{ const D0 = MONSTRES.koulosse.desc, plus = ' ; sur l\'île des boss, en colosse, il fume son calumet dès son arrivée et siffle ses Boufcouls : cinq bandes jaunes traversent l\'île, glisse-toi entre deux avant qu\'ils chargent';
  Object.defineProperty(MONSTRES.koulosse, 'desc', { get: () => D0 + (titanKoulVisible() ? plus : ''), enumerable: true, configurable: true }); }
const titanKoulIci = (mo) => !!(combat && combat.genre === 'ile' && mo && mo.type === 'koulosse' && mo.d.titan && renfortIle('koulosse') && mo.etat === 'actif' && combat.deroute == null);

/* ---------------- la ruee des Boufcouls ---------------- */
function capKoulBoufcouls(mo, ctx) {
  if (!titanKoulIci(mo) || !mo.d.titan.boufcouls) return; const K = mo.d.titan.boufcouls, { pp, sortPret } = ctx;
  if (Math.hypot(pp.x - mo.x, pp.z - mo.z) > K.portee || !sortPret('kRueeT', K.periode)) return;
  const c0 = combat; mo.kRueeT = 0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); mo.bloqueT = Math.max(mo.bloqueT || 0, 0.8); mo.cd = Math.max(mo.cd || 0, 0.8); mo.frappe = 0;
  if (!c0.kRueeVu) { c0.kRueeVu = true; toast(leNom(mo.d) + ' siffle ses Boufcouls : ils vont traverser l\'île le long des bandes jaunes. Glisse-toi entre deux !', 'alerte'); }
  /* il se redresse, deux doigts a la bouche, et siffle : un petit souffle vert monte de sa tete */
  { let t = 0; const k = Math.max(1, (mo.haut || 4) / 4); effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.penche = 0; return true; }
      if (t < 0.35) mo.penche = -0.25 * (t / 0.35); else if (t < 0.8) { mo.penche = -0.25; if (Math.random() < 0.5) emettre(FX_FUM, 1, { x: mo.x, y: mo.m.position.y + (mo.haut || 4) * 0.95, z: mo.z, r: 0.2 * k, v: [0, 1.6 * k, 0], dv: 0.4, vie: [0.4, 0.7], taille: [0.4 * k, 0.9 * k], c: ['#cfeeb0', '#8fcf5a'], a: 0.6, frein: 1 }); }
      else { const a = Math.min(1, (t - 0.8) / 0.3); mo.penche = -0.25 * (1 - a); if (a >= 1) return true; } return false; }); }
  /* les bandes : paralleles, en travers de la ligne entre le Koulosse et toi, centrees pres de toi (un peu decalees au hasard : la bonne place change a chaque fois) */
  const a = Math.atan2(pp.x - mo.x, pp.z - mo.z) + Math.PI / 2 + (Math.random() - 0.5) * 0.6, dx = Math.sin(a), dz = Math.cos(a), nx = dz, nz = -dx, L = K.portee, dec = (Math.random() - 0.5) * K.ecart * 0.6;
  for (let i = 0; i < K.n; i++) {
    const o = (i - (K.n - 1) / 2) * K.ecart + dec, cx = pp.x + nx * o, cz = pp.z + nz * o, sens = Math.random() < 0.5 ? 1 : -1;
    const p0 = pointValide(cx, cz, cx - dx * sens * L / 2, cz - dz * sens * L / 2), p1 = pointValide(cx, cz, cx + dx * sens * L / 2, cz + dz * sens * L / 2);
    if (Math.hypot(p1.x - p0.x, p1.z - p0.z) < 2) continue;
    zoneDanger({ mo, x: p0.x, z: p0.z, x2: p1.x, z2: p1.z, larg: K.larg, duree: K.prepa + i * K.decale, couleur: '#ffc928', fort: 0.9, bord: true, /* (jaune, la laine de ses Boufcouls : une bande verte se perdait dans sa fumee, essai du 05/12/2026) */ effet: () => { if (combat === c0 && !c0.fin) courseBoufcoul(mo, p0, p1, K, c0); } });
  }
}
function courseBoufcoul(mo, p0, p1, K, c0) { /* un Boufcoul file d'un bout a l'autre de sa bande ; il touche une fois celui qu'il croise */
  let m; try { m = fabriquerBoufcoul(); } catch (e) { return; } const L = Math.hypot(p1.x - p0.x, p1.z - p0.z), dx = (p1.x - p0.x) / L, dz = (p1.z - p0.z) / L, ry = Math.atan2(dx, dz);
  m.traverse((o) => { o.raycast = () => {}; }); m.rotation.y = ry; m.position.set(p0.x, solA(p0.x, p0.z), p0.z); scene.add(m); pouf(p0.x, solA(p0.x, p0.z) + 0.3, p0.z, 1.1, '#8fcf5a');
  let d = 0, touche = false, poussiere = 0;
  effets.push((dt) => {
    if (combat !== c0 || c0.fin) { jeter(m); return true; }
    d += K.vitesse * dt; const k = Math.min(1, d / L), x = p0.x + dx * L * k, z = p0.z + dz * L * k;
    m.position.set(x, solA(x, z) + Math.abs(Math.sin(d * 1.6)) * 0.28, z); m.rotation.x = -0.12 + Math.sin(d * 3.2) * 0.05;
    if ((poussiere -= dt) <= 0) { poussiere = 0.06; emettre(FX_FUM, 1, { x: x - dx * 0.5, y: solA(x, z) + 0.15, z: z - dz * 0.5, r: 0.25, v: [0, 0.6, 0], dv: 0.5, vie: [0.3, 0.5], taille: [0.3, 0.8], c: ['#c8b28a', '#9e8a66'], a: 0.5, frein: 2 }); }
    const p = paysanMesh.position; if (!touche && Math.hypot(p.x - x, p.z - z) < Math.max(0.9, K.larg * 0.55)) { touche = true; blesserPerso(Math.max(1, Math.round(degSort(mo) * K.x)), mo); secousse(0.12, 0.2); pouf(p.x, p.y + 0.6, p.z, 1.2, '#8fcf5a'); }
    if (k >= 1) { pouf(x, solA(x, z) + 0.3, z, 1.1, '#8fcf5a'); jeter(m); return true; }
    return false; });
}
CAPACITES.push(capKoulBoufcouls);

/* ---------------- le calumet des son arrivee ---------------- */
const regleIleBossKoul = regleIleBoss; regleIleBoss = function (o) { regleIleBossKoul.apply(this, arguments);
  if (!(o && o.type === 'koulosse' && o.d && o.d.boss && renfortIle('koulosse') && o.d.calumet)) return; const c0 = combat; o.d.calumet = false; /* (o.d : la copie de l'ile, renforcerIle ; le calumet ne repart pas en rage) */
  effets.push(() => { if (combat !== c0 || c0.fin || o.etat === 'mort') return true; if (o.etat !== 'actif') return false;
    o.deg = Math.round(o.deg * 1.25); if (o.deg0 != null) o.deg0 = Math.round(o.deg0 * 1.25); poserFumee(o.x, o.z, 2.8, 0, o); o.kCalumet = true; /* (sur l'ile, la rage repart de deg0 : le calumet y reste) */
    toast('Le Koulosse colossal tire sur ' + pipeKoul(o.d) + ' : il s\'entoure de fumée et frappe plus fort. Ne reste pas collé à lui !', 'alerte'); return true; });
};
