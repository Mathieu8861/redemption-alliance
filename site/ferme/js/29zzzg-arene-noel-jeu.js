'use strict';
/* L'ARENE DE NOEL, LE JEU (18/12/2026, ARENE-NOEL.md ; par Discord, Mathieu : « on gagne des cadeaux de Noel qui lootent des trucs comme des coffres classiques
   au donjon, parfois des trucs bien, des fois moins bien, full aleatoire, tu peux gagner 1 000 kamas comme une legendaire », « faut vraiment une liste longue de
   trucs qu'on peut drop », « on peut le faire 1 fois par jour ») :
   - l'entree : dans la fenetre de l'Arene, un bloc « Arene de Noel », des le niveau 80, une fois par jour, sans ticket ; la carte enneigee (28g-arene-noel.js) ;
   - les vagues : celles de l'Arene classique (un boss toutes les 5 vagues, une carte de bonus toutes les 5 vagues), sur la grande carte ;
   - les cadeaux : un monstre en lache un 3 fois sur 100, un demi-boss 1 fois sur 4, un boss toujours ; chaque cadeau va dans le sac (Perso, Coffres) et
     s'ouvre quand on veut, avec un seul lot tire dans CADEAU_NOEL (des petits lots aux jackpots).
   Etape 2 : en solo, sur le compte de Mathieu (NOEL_ICI) et dans le mode test. Le jeu a plusieurs vient ensuite (etape 3). */
const NOEL_SORTIE = true; /* (l'interrupteur de la sortie pour tous) */
const NOEL_ICI = NOEL_SORTIE || (() => { try { return AP_COMPTES.includes(localStorage.getItem(AP_CLE)); } catch (e) { return false; } })();
const noelOuvert = () => NOEL_ICI || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST);
const NOEL_JEU = { niv: 80, chance: { monstre: 0.03, demi: 0.25, boss: 1 } };
const etatNoel = () => { S_.areneNoel = S_.areneNoel || { record: 0, parties: 0, cadeaux: 0 }; const j = jourJeu(); if (S_.areneNoel.jour !== j) Object.assign(S_.areneNoel, { jour: j, faite: false, nb: 0, aides: 0 }); return S_.areneNoel; };
const noelFaite = (n) => !!n.faite && !(pepiActif() && (n.nb || 1) < PEPI.entrees); /* (le Pepipass, 29zzzs : deux fois par jour ; nb : combien aujourd'hui) */

/* ---------- ce qu'il y a dans un cadeau : [poids sur 1000, rang, le lot] ---------- */
const CULTURES_NOEL = ['ble', 'orge', 'avoine', 'lin', 'seigle', 'riz', 'malt', 'chanvre', 'mais', 'millet', 'houblon', 'quisnoa'].filter((id) => !PAR_ID[id].retire);
const RARES_NOEL = ['plume_doree', 'soie_arakne', 'ecorce_abraknyde', 'dent_bwork', 'os_chafer', 'ecaille_drag', 'ecaille_tortue', 'eclat_craq', 'couenne', 'plume_kanniboul', 'poil_wabbit', 'kaliptus'];
const POTS_NOEL = ['grand', 'menthe', 'fraise', 'citron', 'royale'];
const hasardN = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), unDe = (L) => L[Math.floor(Math.random() * L.length)];
const kamasN = (n) => { S_.kamas += n; return { ico: 'kama', n, t: 'kamas', son: 'kamas' }; };
const resN = (L, a, b) => { const G = S_.grange = S_.grange || {}, id = unDe(L.filter((x) => PAR_ID[x])), n = hasardN(a, b); G[id] = (G[id] || 0) + n; return { ico: id, n, t: nomRessources(id, n) }; };
const CADEAU_NOEL = [
  /* les petits lots (58 %) */
  [150, 'normal', () => kamasN(hasardN(10, 50) * 100)],
  [80, 'normal', () => kamasN(hasardN(10, 25) * 1000)],
  [80, 'normal', () => resN(CULTURES_NOEL, 10, 20)],
  [90, 'normal', () => resN(RARES_NOEL, 3, 8)],
  [70, 'normal', () => { const t = unDe(POTS_NOEL.filter((x) => POTS[x])), n = hasardN(3, 5); S_.pots = S_.pots || {}; S_.pots[t] = (S_.pots[t] || 0) + n; return { ico: 'pot-' + t, n, t: (n > 1 ? POTS[t].court : POTS[t].nom).toLowerCase() }; }],
  [50, 'normal', () => { const d = hasardN(0, 2); if (d === 0) { S_.pieges = (S_.pieges || 0) + 3; return { ico: 'deco-piege_dents', n: 3, t: 'pièges à dents' }; }
    if (d === 1 && !sansAcier()) { S_.acier = (S_.acier || 0) + 20; return { ico: 'carreaux-acier', n: 20, t: 'carreaux d\'acier' }; } S_.boucliers = (S_.boucliers || 0) + 1; return { ico: 'bouclier-ecailles', n: 1, t: 'bouclier de carapace' }; }],
  [30, 'normal', () => { if (Math.random() < 0.5) { S_.charbon = (S_.charbon || 0) + 10; return { ico: 'charbon-bois', n: 10, t: 'charbons de bois' }; } S_.poudreOs = (S_.poudreOs || 0) + 10; return { ico: 'poudre-os', n: 10, t: 'poudres d\'os' }; }],
  [30, 'normal', () => resN(['brassard_vsa'], 1, 1)],
  /* les lots moyens (32 %) */
  [60, 'rare', () => kamasN(hasardN(50, 100) * 1000)],
  [70, 'rare', () => { const n = hasardN(1, 3); runes().forge = (runes().forge || 0) + n; return { ico: 'rune-forge', n, t: n > 1 ? 'runes de forgemagie' : 'rune de forgemagie', son: 'quete' }; }],
  [40, 'rare', () => { runes().cristal = (runes().cristal || 0) + 1; return { ico: 'rune-cristal', n: 1, t: 'cristal runique', son: 'quete' }; }],
  [30, 'rare', () => { rangerCoffre('bon', { k: 'xp', pct: 50 }, true); return { ico: 'bon-xp', n: 1, t: 'bon +50 % d\'XP (24\u00a0h), dans ton sac' }; }],
  [30, 'rare', () => { rangerCoffre('bon', { k: 'pros', pct: 50 }, true); return { ico: 'bon-prospection', n: 1, t: 'bon +50 % de Prospection (24\u00a0h), dans ton sac' }; }],
  [50, 'rare', () => { const id = tirerPiece(panoAuHasard(palierCourant()), 1), k = donnerObjet(id); return { ico: iconeObjet(k), t: OBJETS[id].nom }; }],
  [40, 'rare', () => resN(RARES_NOEL, 15, 25)],
  /* les gros lots (9 %) */
  [25, 'epique', () => kamasN(250000)],
  [20, 'epique', () => { runes().parfaite = (runes().parfaite || 0) + 1; return { ico: 'rune-parfaite', n: 1, t: 'RUNE PARFAITE', brille: true, son: 'niveau' }; }],
  [25, 'epique', () => calPieceRare()],
  [10, 'epique', () => { const c = Object.keys(SPHERES_RUNIQUES || {}).filter((x) => !reliquesDe().includes(x)); if (!c.length) { S_.jetonsLeg = jetonsLeg() + 1; return { ico: 'jeton-legendaire', n: 1, t: 'jeton légendaire (la roue du Casino)', brille: true }; }
    const s = unDe(c); S_.reliques = reliquesDe().concat(s); return { ico: 'relique-' + s, t: '✦ ' + SPHERES_RUNIQUES[s].nom, brille: true, son: 'niveau' }; }],
  [10, 'epique', () => { S_.jetonsLeg = jetonsLeg() + 1; return { ico: 'jeton-legendaire', n: 1, t: 'jeton légendaire (la roue du Casino)', brille: true }; }],
  /* les jackpots (1 %) */
  [6, 'legendaire', () => kamasN(1000000)],
  [4, 'legendaire', () => { const L = legendairesRoue(); if (!L.length) return kamasN(1000000); const id = unDe(L), k = donnerObjet(id); compter('legendaires'); return { ico: iconeObjet(k), t: '✦ ' + OBJETS[id].nom, brille: true, son: 'niveau' }; }]]; /* (le Bonnet de Noel, a venir : ses 0,2 % sont dans le million pour le moment) */
function tirerCadeauNoel() { const tot = CADEAU_NOEL.reduce((s, x) => s + x[0], 0); let r = Math.random() * tot; for (const L of CADEAU_NOEL) { r -= L[0]; if (r < 0) return L; } return CADEAU_NOEL[0]; }
COFFRES_SAC.noel = { titre: () => 'Cadeau de l\'Arène', rar: () => 'epique', image: () => 'cadeau-noel',
  ouvrir: (d, fin) => { const L = tirerCadeauNoel(); let carte; try { carte = L[2](); } catch (e) { console.warn('cadeau', e); carte = kamasN(5000); }
    const n = etatNoel(); n.ouverts = (n.ouverts || 0) + 1; sauver(); rendreHaut(); try { rendreGrange(); } catch (e) { /* rien */ }
    montrerPaquetNoel(L[1] === 'normal' ? 'rare' : L[1], [carte], fin); } }; /* (le lot ne s'annonce pas avant l'ouverture : la surprise) */

/* ---------- le paquet cadeau en 3D (18/12/2026, « faut faire l'apparence du cadeau », Mathieu) ----------
   papier rouge a pois dores, ruban dore en croix, gros noeud et etiquette (blender/paquet-noel.py) ; il remplace le coffre a l'ouverture (le couvercle saute au
   lieu de pivoter, le fond garde la couleur du rang du lot) et dans le sac (assets/icones/cadeau-noel.png) ; un petit paquet saute du monstre qui en lache un. */
const PAQUET_NOEL = { p: null, src: null, V: '20261218a', mats: null };
function chargerPaquetNoel() { if (!PAQUET_NOEL.p) PAQUET_NOEL.p = chargerGlb('assets/modeles/jeu/paquet-noel.glb?v=' + PAQUET_NOEL.V).then((sc) => (PAQUET_NOEL.src = sc)).catch((e) => { PAQUET_NOEL.p = null; throw e; }); return PAQUET_NOEL.p; }
function paquetNoelMesh() { /* -> une copie du paquet, en toon, aux couleurs du dessin ; null tant qu'il n'est pas charge */
  const src = PAQUET_NOEL.src; if (!src) return null;
  if (!PAQUET_NOEL.mats) { const C = { papier: '#d42a3c', papier_fonce: '#a81b2c', ruban: '#ffcf4a', ruban_fonce: '#e0a420', etiquette: '#f6ecd2', ficelle: '#3d8a3a' }; PAQUET_NOEL.mats = {}; Object.keys(C).forEach((k) => { PAQUET_NOEL.mats[k] = mat(C[k]); }); }
  const s = src.clone(true); s.traverse((m) => { if (!m.isMesh) return; const n = String(m.material && m.material.name || '').replace(/\.\d+$/, ''); m.material = PAQUET_NOEL.mats[n] || PAQUET_NOEL.mats.papier; m.castShadow = true; });
  return s; }
function paquetNoelBase(rar) { /* -> { g, ch, lum, L, P, H, R, couleur, niv, anim, ia } comme les coffres (29zg) */
  const s = paquetNoelMesh(); if (!s) return null; const g = new T.Group();
  const b0 = new T.Box3().setFromObject(s), t0 = b0.getSize(new T.Vector3()), k = 0.92 / t0.x; s.scale.setScalar(k); s.position.set(-(b0.min.x + b0.max.x) / 2 * k, -b0.min.y * k, -(b0.min.z + b0.max.z) / 2 * k); g.add(s); g.updateMatrixWorld(true);
  const ch = s.getObjectByName('couvercle'); if (!ch) return null;
  const H = ch.getWorldPosition(new T.Vector3()).y, L = t0.x * k, P = t0.z * k, couleur = new T.Color('#ffd25a'), y0 = ch.position.y, z0 = ch.position.z;
  const lum = new T.PointLight(couleur, 0.2, 2); lum.position.set(0, H + 0.2, 0.1); g.add(lum);
  let tA = 0; const anim = (dt) => { tA += dt; /* l'animation des coffres fait pivoter le couvercle ; le paquet, lui, le fait sauter (un peu de bascule et de vrille) */
    const a = Math.min(0, ch.rotation.x), q = Math.min(1, -a / 1.9), dz = a > -0.4 ? -a * 0.4 : 0.16 + q * 0.5;
    ch.rotation.set(-0.55 * q, 0, 0.35 * q * Math.sin(tA * 1.3)); ch.position.y = y0 + (a > -0.4 ? -a * 0.5 : 0.2 + q * 1.35); ch.position.z = z0 + dz; };
  return { g, ch, lum, L, P, H, R: 0.1, couleur, niv: { legendaire: 3, epique: 2 }[rar] || 1, anim, ia: true, paquet: true };
}
function montrerPaquetNoel(rar, cartes, fin) {
  const go = () => { const base = paquetNoelBase(rar), ok = base && typeof ouvertureMobile === 'function' && ouvertureMobile({ rar, base, titre: 'Cadeau de l\'Arène', sousTitre: 'Grande Arène', cartes, fin: () => { if (fin) fin(); } });
    if (!ok) montrerCoffre(rar, 'Cadeau de l\'Arène', 'Grande Arène', cartes, fin); };
  if (PAQUET_NOEL.src) go(); else apresChargement(chargerPaquetNoel(), go);
}
{ const oiN = omIndice; omIndice = function () { const r = oiN.apply(this, arguments); try { if (OM.etat && OM.etat.B && OM.etat.B.paquet) { const el = OM.el.querySelector('.om-indice'); if (el) el.innerHTML = el.innerHTML.replace('le coffre', 'le cadeau'); } } catch (e) { /* rien */ } return r; }; } /* (« Clique sur le cadeau ») */
{ const pcN = prechargerCoffres; prechargerCoffres = function (L) { try { if (L && L.some((c) => c.type === 'noel')) chargerPaquetNoel().catch(() => {}); } catch (e) { /* rien */ } return pcN.apply(this, arguments); }; }
function paquetSaute(x, y, z) { /* un petit paquet jaillit du monstre, tourne, rebondit et file vers le sac */
  const m = paquetNoelMesh(); if (!m || typeof scene === 'undefined') return; const k = 0.42; m.scale.setScalar(k); m.position.set(x, y, z); scene.add(m);
  const t0 = performance.now(), vx = (Math.random() - 0.5) * 1.2, vz = (Math.random() - 0.5) * 1.2;
  const pas = () => { const t = (performance.now() - t0) / 1000; if (t > 1.4 || !m.parent) { if (m.parent) m.parent.remove(m); return; }
    const h = t < 0.9 ? 2.6 * t - 2.9 * t * t : 0; m.position.set(x + vx * Math.min(t, 0.9), y + Math.max(0, h) + (t > 0.9 ? (t - 0.9) * 6 : 0), z + vz * Math.min(t, 0.9));
    m.rotation.y = t * 7; m.scale.setScalar(k * (t < 0.12 ? t / 0.12 : t > 0.9 ? Math.max(0.01, 1 - (t - 0.9) / 0.5) : 1 + 0.08 * Math.sin(t * 20))); requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}

/* ---------- les cadeaux qui tombent des monstres, dans l'Arene de Noel ---------- */
{ const butinNoel = butin; butin = function (mo) { const r = butinNoel.apply(this, arguments);
  try { const c = combat; if (c && c.arene && c.arene.noel && mo && !mo.invoque && !mo.renfort) { const ch = mo.d.boss ? NOEL_JEU.chance.boss : mo.d.demi ? NOEL_JEU.chance.demi : NOEL_JEU.chance.monstre;
    if (Math.random() < ch) { rangerCoffre('noel', {}, true); c.arene.cadeaux = (c.arene.cadeaux || 0) + 1; etatNoel().cadeaux++; chiffre('🎁 Cadeau !', new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1) + 0.6, mo.z), 'butin'); try { paquetSaute(mo.x, mo.m.position.y + (mo.haut || 1) * 0.6, mo.z); } catch (e) { /* rien */ } try { son('quete'); } catch (e) { /* rien */ } } } } catch (e) { console.warn('cadeau de Noël', e); }
  return r; }; }

/* ---------- l'entree ---------- */
let noelEnCours = false;
function raisonNoel() { const n = etatNoel(); return niveau(S_.xp) < NOEL_JEU.niv ? 'Il faut le niveau ' + NOEL_JEU.niv + '.' : noelFaite(n) && !MODE_TEST ? 'Déjà faite aujourd\'hui : reviens demain.' : ''; }
async function partirAreneNoel() { try { chargerPaquetNoel().catch(() => {}); } catch (e) { /* rien */ }
  if (!noelOuvert()) return; const raison = raisonNoel(); if (raison) { toast(raison, 'alerte'); return; }
  if (!peutPartir('arene')) return;
  const n = etatNoel(); n.nb = (n.nb || (n.faite ? 1 : 0)) + 1; n.faite = true; sauver();
  ARENE_CARTE.force = 'noel'; ARENE_CARTE.ici = 'noel'; noelEnCours = true;
  areneSuite = true; fermerModale(); areneSuite = false;
  if (lieu !== 'arene') { if (!(await allerSur('arene'))) { n.nb = Math.max(0, n.nb - 1); n.faite = n.nb > 0; noelEnCours = false; ARENE_CARTE.force = null; sauver(); toast('Le ballon n\'a pas pu décoller, réessaie : ton entrée du jour t\'est rendue.', 'alerte'); return; } }
  else { await chargerArene(); montrerIles(); }
  portesDeLaCarte(); placerDepartArene();
  toast('Bienvenue dans la Grande Arène ! Tiens le plus longtemps possible : les monstres lâchent des cadeaux.', 'or');
  setTimeout(() => { if (lieu === 'arene' && !combat && !VOYAGE.retour) lancerArene(); }, 1600);
}
{ const lancerAreneN = lancerArene; lancerArene = function () { const r = lancerAreneN.apply(this, arguments); if (noelEnCours && combat && combat.arene) { combat.arene.noel = true; combat.arene.cadeaux = 0; const n = etatNoel(); combat.arene.record = n.record || 0; combat.arene.recordSem = 0; } noelEnCours = false; return r; }; }
/* la fin : le record de Noel a part de celui de l'Arene classique, la carte du jour rendue au tirage, les cadeaux dans le bilan */
{ const finAreneN = finArene; finArene = function (abandon) { const c = combat, noel = !!(c && c.arene && c.arene.noel && !c.fin), A = noel ? c.arene : null, a = noel ? etatArene() : null, sauve = a ? { record: a.record, sem: Object.assign({}, a.semaines), parties: a.parties } : null;
  const r = finAreneN.apply(this, arguments);
  if (noel) { const n = etatNoel(); n.parties = (n.parties || 0) + 1; if (A.tenues > (n.record || 0)) n.record = A.tenues; Object.assign(a, { record: sauve.record, semaines: sauve.sem, parties: sauve.parties }); ARENE_CARTE.force = null; sauver(); /* (le record de l'Arene classique reste a lui) */
    const bil = document.querySelector('#carte .arene-bilan'); if (bil) bil.insertAdjacentHTML('afterend', '<div class="noel-bilan">🎁 <b>' + (A.cadeaux || 0) + ' cadeau' + ((A.cadeaux || 0) > 1 ? 'x' : '') + '</b> dans ton sac (Perso, Coffres) : ouvre-les quand tu veux.</div>');
    const rej = document.querySelector('#carte [data-montgolfiere="arene"]'); if (rej) rej.remove(); }
  return r; }; }
/* le bloc dans la fenetre de l'Arene */
{ const ouvrirAreneN = ouvrirArene; ouvrirArene = function () { const r = ouvrirAreneN.apply(this, arguments); try { if (!noelOuvert() || modaleOuverte !== 'arene') return r; const n = etatNoel(), raison = raisonNoel(), tete = document.querySelector('#carte .arene-tete'); if (!tete) return r;
  tete.insertAdjacentHTML('beforebegin', '<div class="noel-bloc"><div class="noel-haut"><b>La Grande Arène</b><p>' + (GRANDE_ARENE ? 'Les gradins, les bannières et beaucoup de place' : 'La grande arène sous la neige') + ', dès le niveau ' + NOEL_JEU.niv + ', ' + (pepiActif() ? 'deux fois par jour avec ton Pépipass' : 'une fois par jour') + ', sans ticket. Les monstres lâchent des cadeaux : de 1 000 kamas à une pièce légendaire.' + (n.record ? ' Ton record : vague ' + n.record + '.' : '') + '</p></div>' +
    '<div class="noel-choix"><div class="noel-voie"><b>Seul</b><p>Tu entres tout de suite.</p>' + (raison ? '<small>' + raison + '</small>' : '') + '<button class="btn kamas" data-noel-partir' + (raison ? ' disabled' : '') + '>Entrer seul</button></div>' +
    '<div class="noel-voie noel-multi"><b>À plusieurs (2 à 5)</b><p>Forme un groupe dans Contacts : le chef lance pour tout le monde.</p></div></div></div>'); } catch (e) { console.warn('Grande Arène', e); } return r; }; }
document.addEventListener('click', (e) => { if (e.target.closest('[data-noel-partir]')) partirAreneNoel(); });
{ const st = document.createElement('style'); st.textContent = '.noel-bloc{margin:0 0 12px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(194,48,58,.28),rgba(47,138,78,.28));border:2px solid #e8b84a}.noel-bloc p{margin:4px 0 0;font-size:.92em;opacity:.92}.noel-bloc small{display:block;margin-top:4px;color:#ffd27a}.noel-choix{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.noel-voie{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.22);border:1px solid rgba(232,184,74,.45)}.noel-voie>b{color:#ffe08a}.noel-voie .btn{margin-top:8px;align-self:flex-start}@media (max-width:560px){.noel-choix{grid-template-columns:1fr}}.noel-bilan{margin:8px 0;padding:10px 12px;border-radius:12px;background:rgba(232,184,74,.16);border:1px solid #e8b84a;text-align:center}'; document.head.appendChild(st); }
