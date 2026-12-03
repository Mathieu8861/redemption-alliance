'use strict';
/* L'ILE DU LABO, CE QU'ON Y TROUVE (24/11/2026, Mathieu : « pour debloquer la premiere salle du donjon, il faut trouver la cle, la ou t'as mis un wabbit mutant geant,
   au fond de la map : faut se taper beaucoup de combats avant d'y aller ; une fois qu'on a cette cle-la, a chaque salle on recupere la cle de la suivante », puis
   « qu'on puisse recolter des carottes comme si c'etait des champs, recolter certaines ressources, qu'il y ait des petits coffres a certains endroits, avec des
   choses dedans : des potions, des bananagrumes, une rune de forgemagie au bout d'un moment, plus on avance loin dans l'ile ; des coffres aleatoires, en fonction
   de ta chance, 10 % que ce soit ca... »). Version dev : le labo n'existe que dans le mode test.
   - LA CLE DU LABO : le Garou alpha (le mini-boss du sommet de la butte, au fond de l'ile) la lache en tombant ; sans elle, la premiere porte de la tour reste
     fermee (29c-ile-wabbits.js, tickDonjon) ; ensuite chaque salle nettoyee ouvre la grille de la suivante, comme avant.
   - LES RECOLTES : dans les cinq champs, des Cawottes mures (plus grosses, une lueur verte au pied) ; on passe dessus ou on les touche : 3 a 5 Cawottes, plus avec
     la prospection ; elles repoussent au bout de 6 min.
   - LES COFFRES : neuf petits coffres poses dans l'ile, plus riches a mesure qu'on s'eloigne du ponton (commun pres des champs, rare a la lisiere et au marais,
     precieux au fond de la foret, sur la butte et pres de la plage du fond) ; on les ouvre en passant contre ou en les touchant ; ce qu'ils donnent est tire au
     hasard (COFFRES_ILE_LABO), sans la Prospection (LA PROSPECTION N'INFLUE JAMAIS SUR LES COFFRES (26/11/2026, Mathieu : « sur aucun coffre, ceux qu'on a crees jusque-la ou ceux qui arriveront a l'avenir ; jamais »)) ; un par partie. Le modele : les coffres du podium de l'ile des boss (29k), en petit. */
/* (24/11/2026 au soir, « faudrait peut-etre une esthetique de coffre adaptee a l'ile ; la rarete du coffre, c'est en fonction de ta chance, on va pas faire des coffres
   differents sur l'ile », Mathieu) : un seul coffre, celui du labo (une caisse de fer cerclee de cuivre, une fenetre de mutagene qui luit, un cadenas vert ;
   coffreLaboMesh), et son rang se tire a l'ouverture (TIRAGE_COFFRE_LABO : precieux 10 %, rare 30 %, sinon commun ; plus « fois la prospection » depuis le 26/11/2026) */
const RECOLTE_LABO = { parChamp: 4, min: 3, max: 5, repousse: 360, contact: 1.25 };
const COFFRES_ILE_LABO = {
  commun: { look: 'rare', nom: 'Petit coffre', kamas: [3000, 6000], L: [[0.6, 'pot', ['petit', 'grand'], 1, 2], [0.5, 'res', '?', 2, 4], [0.4, 'res', '?', 1, 3], [0.05, 'forge', 1, 1]] },
  rare: { look: 'epique', nom: 'Coffre rare', kamas: [8000, 14000], L: [[0.7, 'pot', ['menthe', 'fraise', 'citron'], 1, 2], [0.5, 'res', '?', 3, 5], [0.6, 'res', '?', 2, 4], [0.25, 'forge', 1, 1], [0.01, 'cristal', 1, 1]] }, /* (cristal : 5 % avant le 26/11/2026) */
  precieux: { look: 'legendaire', nom: 'Coffre précieux', kamas: [18000, 28000], L: [[0.6, 'forge', 1, 1] /* (60 % : une sure avant le 29/11/2026, Mathieu) */, [0.6, 'pot', ['menthe', 'fraise', 'citron'], 2, 2], [0.1, 'pot', ['royale'], 1, 1], [0.03, 'cristal', 1, 1], [0.04, 'parfaite', 1, 1]] } }; /* (cristal : 20 % avant le 26/11/2026) */
const TIRAGE_COFFRE_LABO = { precieux: 0.10, rare: 0.30 };
/* UNE RESSOURCE AU HASARD (03/12/2026, Mathieu : « les ressources que l'on drop sont tirées au hasard, ça peut être des poils de wabbit, de la tourbe, soie d'arakne,
   etc. ») : une ligne « res » dont la ressource est '?' en tire une parmi celles des monstres de tous les paliers (RES_PALIER, 21-combat.js). Le tirage passe par
   Math.random : a plusieurs, la graine du coffre donne la meme a tout le groupe (29zt-multi-coffres.js) */
function ressourcesHasardLabo() { return RES_PALIER.reduce((a, L) => a.concat(L), []).filter((id) => PAR_ID[id]); }
function resHasardLabo() { const L = ressourcesHasardLabo(); return L[Math.floor(Math.random() * L.length)] || 'poil_wabbit'; }
function rangCoffreLabo() { const k = 1, u = Math.random(); /* (k = 1 : sans la Prospection, 26/11/2026) */ return u < TIRAGE_COFFRE_LABO.precieux * k ? 'precieux' : u < (TIRAGE_COFFRE_LABO.precieux + TIRAGE_COFFRE_LABO.rare) * k ? 'rare' : 'commun'; }
/* LE COFFRE DU LABO : une caisse de fer sombre cerclee de cuivre, des coins de laiton rivetes, une fenetre de mutagene qui luit devant, un couvercle a charniere
   (ch, il pivote sur l'arete du fond) avec sa poignee et son cadenas vert ; dedans, une lueur verte qu'on voit a l'ouverture */
function coffreLaboMesh() {
  const g = new T.Group(), ch = new T.Group(), fer = mat('#3c4047'), ferF = mat('#2b2e33'), cu = mat('#b8743a'), cuF = mat('#8a521f'), la = mat('#c9a24a'), lum = new T.MeshBasicMaterial({ color: '#8dff6a' }), lumF = new T.MeshBasicMaterial({ color: '#4fd14a' });
  const B = (w, h, d, m, x, y, z, par) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (par || g).add(o); return o; };
  const riv = (x, y, z, par) => { const o = new T.Mesh(new T.SphereGeometry(0.022, 6, 5), la); o.position.set(x, y, z); (par || g).add(o); };
  B(1.06, 0.06, 0.72, ferF, 0, 0.03, 0); B(1.0, 0.5, 0.66, fer, 0, 0.3, 0); /* (le socle, la caisse) */
  [-0.3, 0.3].forEach((x) => { B(0.1, 0.52, 0.69, cu, x, 0.3, 0); [0.12, 0.3, 0.48].forEach((y) => { riv(x, y, 0.35); riv(x, y, -0.35); }); }); /* (deux cercles de cuivre rivetes) */
  [[-0.49, -0.32], [0.49, -0.32], [-0.49, 0.32], [0.49, 0.32]].forEach(([x, z]) => B(0.07, 0.54, 0.07, la, x, 0.3, z)); /* (les coins de laiton) */
  B(0.38, 0.25, 0.03, cuF, 0, 0.3, 0.335); B(0.3, 0.17, 0.02, lum, 0, 0.3, 0.348); B(0.3, 0.03, 0.025, lumF, 0, 0.245, 0.349); /* (la fenetre de mutagene, son niveau plus sombre en bas) */
  [-0.12, 0.12].forEach((x) => [0.205, 0.395].forEach((y) => riv(x * 1.45, y, 0.355)));
  B(0.9, 0.02, 0.58, lumF, 0, 0.552, 0); /* (la lueur dedans) */
  ch.position.set(0, 0.55, -0.33); g.add(ch); /* (le couvercle : sa charniere sur l'arete du fond) */
  B(1.02, 0.14, 0.68, fer, 0, 0.07, 0.33, ch); B(0.94, 0.05, 0.6, ferF, 0, 0.16, 0.33, ch);
  [-0.3, 0.3].forEach((x) => { B(0.1, 0.16, 0.71, cu, x, 0.07, 0.33, ch); riv(x, 0.155, 0.12, ch); riv(x, 0.155, 0.55, ch); });
  [[-0.5, 0], [0.5, 0], [-0.5, 0.66], [0.5, 0.66]].forEach(([x, z]) => B(0.06, 0.16, 0.06, la, x, 0.07, z, ch));
  { const an = new T.Mesh(new T.TorusGeometry(0.11, 0.022, 6, 14, Math.PI), la); an.position.set(0, 0.19, 0.33); ch.add(an); } /* (la poignee) */
  B(0.14, 0.16, 0.06, la, 0, -0.02, 0.69, ch); B(0.06, 0.06, 0.02, lum, 0, -0.02, 0.725, ch); /* (le cadenas, son voyant vert) */
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ch.userData.articule = true; fusionner(g); fusionner(ch); /* (une quarantaine de pieces : soudees par matiere, le corps d'un cote, le couvercle de l'autre ; sinon les 9 coffres doublaient les dessins de l'ile, le lag du 24/11/2026) */
  return { g, ch };
}
/* leurs places (en coordonnees de l'ile) : la premiere libre autour de chaque point ; le rang suit l'eloignement du ponton */
const PLACES_COFFRES_LABO = [['commun', () => leLongDuChemin(41, 10.5)], /* (03/12/2026, « on réduit à 5 le nombre de coffres sur l'île au lieu de 9 », Mathieu ; retires : le 2e du chemin, polL(0.15, 38), polL(1.35, 25), polL(2.8, 44)) */
  ['rare', () => polL(2.0, 33)], ['rare', () => polL(5.6, 26)],
  ['precieux', () => polL(4.15, 37)], ['precieux', () => polL(3.45, 46.5)]];
const butinLabo = { recoltes: [], coffres: [] };
/* ---------- 1. LA CLE ---------- */
{ const butinCle = butin; butin = function (mo) { const r = butinCle.apply(this, arguments);
    try { const E = donjonEtat; if (E && combat && combat.genre === 'donjon' && mo.chef && mo.type === 'wabGarou' && !E.cleLabo) { E.cleLabo = true;
        if (typeof chiffre === 'function') chiffre('🔑 Clé du labo', new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + (mo.haut || 3) + 0.8, mo.z), 'gros');
        toast('🔑 Le Garou alpha lâche la clé du labo ! La première porte de la tour s\'ouvrira pour toi.', 'or'); son('quete'); confettis(30); majCombatHud(); } } catch (e) { /* rien */ }
    return r; }; }
{ const majHudCle = majCombatHud; majCombatHud = function () { const r = majHudCle.apply(this, arguments);
    try { if (combat && combat.genre === 'donjon' && donjonEtat && donjonEtat.cleLabo) { const t = $('combat-titre'); if (t && t.textContent.indexOf('🔑') < 0) t.textContent += innerWidth < 600 ? ' · 🔑' : ' · 🔑 clé du labo'; } } catch (e) { /* rien */ }
    return r; }; }
/* ---------- 2. LA POSE : recoltes et coffres, une fois l'ile construite (avant la grille des chemins : les coffres sont des obstacles) ---------- */
{ const construireButin = construireIleWabbits; construireIleWabbits = async function () { const g = await construireButin.apply(this, arguments);
    try { await poserButinLabo(g); } catch (e) { console.warn('butin du labo', e); } delete GRILLES_CH.sol; delete GRILLES_CH.solG; grilleCh('sol'); grilleCh('solG'); return g; }; }
async function poserButinLabo(g) {
  const P0 = g.userData.protos || {};
  /* les Cawottes mures, dans les rangs des champs */
  CHAMPS_LABO.forEach((F) => { const c = Math.cos(F.a), s = Math.sin(F.a), en = (u, v) => ({ x: F.x + c * u - s * v, z: F.z + s * u + c * v });
    for (let k = 0; k < RECOLTE_LABO.parChamp; k++) { let q = en(-2.6 + k * 1.75, k % 2 ? 1.0 : -1.0); if (!P0.cawotte) break;
      if (!libreSolLabo(q.x, q.z, 0.35)) { let ok = null; for (let n = 1; n < 30 && !ok; n++) { const b = n * 2.4, d = n * 0.2, x = q.x + Math.cos(b) * d, z = q.z + Math.sin(b) * d; if (libreSolLabo(x, z, 0.35)) ok = { x, z }; } if (!ok) continue; q = ok; } /* (24/11/2026 : deux cawottes mures tombaient dans un obstacle, impossibles a recolter) */
      const grp = new T.Group(), m = new T.Group(), f = P0.cawotte.clone(true); f.position.set(0, 0.05, 0); f.rotation.set(0, 0, 0); f.scale.setScalar(2.1); m.add(f); fusionner(m); grp.add(m); /* (soudee : 14 dessins par cawotte, 280 pour les 20 de l'ile, la moitie du lag du 24/11/2026) */ /* (les fanes sur la racine ; la piece garde sinon sa place dans le fichier) */
      const lueur = new T.Mesh(new T.RingGeometry(0.28, 0.45, 20), new T.MeshBasicMaterial({ color: '#b6ff7a', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide })); lueur.rotation.x = -Math.PI / 2; lueur.position.y = 0.05; lueur.raycast = () => {}; grp.add(lueur);
      grp.position.set(q.x, hTerrainLabo(q.x, q.z) + 0.04, q.z); grp.rotation.y = k * 1.3; g.add(grp); butinLabo.recoltes.push({ x: q.x, z: q.z, grp, m, lueur, ph: k * 0.9 }); } });
  /* les coffres */
  PLACES_COFFRES_LABO.forEach(([rang, f], k) => { let q = f(), ok = null;
    for (let i = 0; i < 40 && !ok; i++) { const a = i * 2.4, d = i * 0.35, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (libreSolLabo(x, z, 1.1) && hTerrainLabo(x, z) > -0.2) ok = { x, z }; }
    if (!ok) return; const C = coffreLaboMesh(); void rang;
    const grp = C.g; grp.scale.setScalar(1.05); grp.position.set(ok.x, hTerrainLabo(ok.x, ok.z), ok.z); grp.rotation.y = Math.atan2(-ok.x, -ok.z); g.add(grp);
    const ob = ajouterBlocLabo(ok.x, ok.z, 0.55); butinLabo.coffres.push({ rang: null, x: ok.x, z: ok.z, grp, ch: C.ch, ouvert: false, ob }); }); /* (ob : son obstacle, retire quand l'ile est videe, 29zm-memoire.js) */ /* (rang : tire a l'ouverture) */
}
/* une nouvelle partie : ce que ce joueur n'a pas encore pris depuis sa derniere victoire est plein, le reste reste vide (29/11/2026 : avant, tout repoussait et
   les coffres se refermaient a chaque entree ; UNE FOIS PAR VICTOIRE, appliquerEtatIleLabo, 29zu-labo-potions-relever.js) */
{ const partirButin = partirDonjon; partirDonjon = async function () { let I = null; try { I = appliquerEtatIleLabo(); } catch (e) { /* rien */ }
    return partirButin.apply(this, arguments); }; }
/* ---------- 3. RECOLTER ET OUVRIR : au contact, ou en les touchant (le perso y va) ---------- */
const prosLabo = () => 1 + (caracs().prospection || 0) / 100;
function recolterLabo(R) {
  const E = donjonEtat; if (!E || R.pret > E.t) return; R.pret = E.t + RECOLTE_LABO.repousse; const n = Math.round((RECOLTE_LABO.min + Math.random() * (RECOLTE_LABO.max - RECOLTE_LABO.min)) * Math.min(2, prosLabo()));
  const G = S_.grange = S_.grange || {}; G.cawotte = (G.cawotte || 0) + n; const y = hTerrainLabo(R.x, R.z);
  if (typeof chiffre === 'function') chiffre('+' + n + ' ' + nomRessources('cawotte', n), new T.Vector3(DONJON.x + R.x, y + 1.6, DONJON.z + R.z), 'butin');
  mottes(DONJON.x + R.x, y, DONJON.z + R.z, 6, 0.5); son('fauchage'); rendreGrange();
  let t = 0; effets.push((dt) => { t += dt; const k = Math.min(1, t / 0.35); R.m.position.y = k * 0.9; R.m.scale.setScalar(1 - k); if (k < 1) return false; R.grp.visible = false; R.m.position.y = 0; return true; }); /* (elle saute hors de terre, puis disparait) */
}
function tirerCoffreLabo(rang) {
  const T0 = COFFRES_ILE_LABO[rang], pros = 1, G = S_.grange = S_.grange || {}, txt = [], hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const kamas = kamasGagnes(hasard(T0.kamas[0], T0.kamas[1])); S_.kamas += kamas; txt.push(fmt(kamas) + ' kamas');
  T0.L.forEach(([p, type, a, b, c]) => { if (Math.random() >= Math.min(1, p * pros)) return;
    if (type === 'pot') { const t = a[Math.floor(Math.random() * a.length)], n = hasard(b, c); S_.pots[t] = (S_.pots[t] || 0) + n; txt.push(n + ' ' + (n > 1 ? POTS[t].court : POTS[t].nom).toLowerCase()); }
    else if (type === 'res') { const id = a === '?' ? resHasardLabo() : a, n = hasard(b, c); G[id] = (G[id] || 0) + n; txt.push(n + ' ' + nomRessources(id, n)); }
    else if (type === 'forge') { runes().forge = (runes().forge || 0) + a; txt.push(a + ' rune de forgemagie'); }
    else if (type === 'parfaite') { runes().parfaite = (runes().parfaite || 0) + a; txt.push('une rune parfaite !'); }
    else if (type === 'cristal' && typeof gagnerCristaux === 'function') { gagnerCristaux(a); txt.push(a + ' cristal runique'); } });
  return txt;
}
function ouvrirCoffreLabo(C) {
  if (C.ouvert) return; C.ouvert = true; C.rang = rangCoffreLabo(); const T0 = COFFRES_ILE_LABO[C.rang], txt = tirerCoffreLabo(C.rang), y = hTerrainLabo(C.x, C.z);
  son(C.rang === 'precieux' ? 'niveau' : 'quete'); confettis(C.rang === 'precieux' ? 30 : 12); rendreHaut(); rendreGrange(); sauver();
  if (typeof chiffre === 'function') chiffre('✦ ' + T0.nom, new T.Vector3(DONJON.x + C.x, y + 1.8, DONJON.z + C.z), 'butin');
  emettre(FX_VIF, 18, { x: DONJON.x + C.x, y: y + 0.6, z: DONJON.z + C.z, r: 0.3, dv: 3, haut: true, vie: [0.4, 0.8], taille: [0.14, 0.05], c: ['#fff3c4', '#ffd27a', '#ffffff'], grav: 6 });
  toast('✦ ' + T0.nom + ' : ' + txt.join(', ') + '.', 'or');
  if (C.rang !== 'commun') { const col = C.rang === 'precieux' ? '#c27dff' : '#5fd4ff'; emettre(FX_LUM, 26, { x: DONJON.x + C.x, y: y + 0.7, z: DONJON.z + C.z, r: 0.35, v: [0, 2.6, 0], dv: 1.2, vie: [0.6, 1.0], taille: [0.22, 0.04], c: ['#ffffff', col], a: 0.95, frein: 0.4 }); } /* (un rare jaillit en bleu, un precieux en violet) */
  let t = 0; effets.push((dt) => { t += dt; if (C.ch) C.ch.rotation.x = -1.9 * Math.min(1, t / 0.45); return t >= 0.45; }); /* (le couvercle s'ouvre) */
}
/* un clic pres d'une recolte ou d'un coffre : le perso y va (on ouvre a l'arrivee, au contact) */
{ const cheminButin = cheminDonjon; cheminDonjon = function (p) { const E = donjonEtat; if (E && E.perso && E.perso.mode === 'sol') {
      const lx = p.x - DONJON.x, lz = p.z - DONJON.z, pres = (o, r) => Math.hypot(o.x - lx, o.z - lz) < r;
      const C = butinLabo.coffres.find((o) => !o.ouvert && pres(o, 1.6)), R = !C && butinLabo.recoltes.find((o) => o.grp.visible && pres(o, 0.9));
      const o = C || R; if (o) { const d = Math.hypot(o.x, o.z) || 1; return cheminButin.call(this, { x: DONJON.x + o.x * (1 - 1.0 / d), y: p.y, z: DONJON.z + o.z * (1 - 1.0 / d) }); } }
    return cheminButin.apply(this, arguments); }; }
{ const tickButin = tickDonjon; tickDonjon = function (dt) { const r = tickButin.apply(this, arguments);
    try { const E = donjonEtat; if (!E || lieu !== 'donjon' || E.arrivee || !E.perso || E.perso.mode !== 'sol') return r; const p = paysanMesh.position, lx = p.x - DONJON.x, lz = p.z - DONJON.z, t = E.t;
      butinLabo.recoltes.forEach((R) => { if (!R.grp.visible && !(R.pret > t)) { R.grp.visible = true; R.m.scale.setScalar(1); } /* (repousse) */
        if (R.grp.visible && Math.random() < dt * 1.5 && Math.abs(R.x - lx) + Math.abs(R.z - lz) < 30) emettre(FX_LUM, 1, { x: DONJON.x + R.x + (Math.random() - 0.5) * 0.5, y: hTerrainLabo(R.x, R.z) + 0.4, z: DONJON.z + R.z + (Math.random() - 0.5) * 0.5, r: 0.05, v: [0, 0.9, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.12, 0.03], c: ['#fff3a0', '#b6ff7a'], a: 0.9, frein: 0.5 }); /* (des etincelles : elle est mure) */
        if (R.grp.visible) { R.lueur.material.opacity = 0.35 + 0.25 * Math.sin(t * 3 + R.ph); if (Math.hypot(R.x - lx, R.z - lz) < RECOLTE_LABO.contact && !(R.pret > t)) recolterLabo(R); } });
      butinLabo.coffres.forEach((C) => { if (!C.ouvert && Math.hypot(C.x - lx, C.z - lz) < 1.55) ouvrirCoffreLabo(C); }); } catch (e) { /* rien */ }
    return r; }; }
/* ---------- 4. LES POTIONS DE SOIN DU LABO (24/11/2026 au soir, « on fait comment pour finir tout le donjon ? on ne peut pas se soigner une seule fois ? est-ce qu'on met
   une limite, genre le droit a X potions de soin ? », puis « Potions limitees », Mathieu, formulaire) : 3 par partie, 40 % de la vie chacune, 10 s entre deux ;
   un bouton dans le bandeau du combat (« 🧪 Potion »), la touche H ; elles sont offertes avec la partie, elles ne viennent pas de ton stock ---------- */
const POTIONS_LABO = { n: 3, soin: 0.4, recharge: 10, touche: 'h' };
function potionsLabo() { const E = donjonEtat; if (!E) return 0; if (E.potions == null) E.potions = POTIONS_LABO.n; return E.potions; }
function boirePotionLabo() {
  const c = combat, E = donjonEtat; if (!c || c.genre !== 'donjon' || c.fin || !E || E.arrivee) return;
  if (potionsLabo() <= 0) { toast('Plus de potion de soin pour cette partie du labo.', 'alerte'); return; }
  const reste = POTIONS_LABO.recharge - (E.t - (E.potionT == null ? -1e9 : E.potionT)); if (reste > 0) { toast('Ta potion agit encore : attends ' + Math.ceil(reste) + ' s.'); return; }
  if (c.pv >= c.pvMax) { toast('Ta vie est déjà pleine.'); return; }
  const avant = c.pv; E.potions--; E.potionT = E.t; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * POTIONS_LABO.soin); if (c.st) c.st.soins += c.pv - avant; son('boire');
  const p = paysanMesh.position; if (typeof chiffre === 'function') chiffre('+' + Math.round(c.pv - avant), new T.Vector3(p.x, p.y + 2.2, p.z), 'soin');
  emettre(FX_LUM, 22, { x: p.x, y: p.y + 0.4, z: p.z, r: 0.6, v: [0, 2.2, 0], dv: 0.5, vie: [0.5, 0.9], taille: [0.2, 0.04], c: ['#ffffff', '#8dff6a', '#3fd14a'], a: 0.9, frein: 0.4 });
  toast('🧪 Potion de soin : +' + Math.round(POTIONS_LABO.soin * 100) + ' % de vie. Il t\'en reste ' + E.potions + '.', 'or'); majCombatHud();
}
function majBoutonPotionLabo() {
  const haut = document.querySelector('#hud .combat-haut') || document.querySelector('.combat-haut'); if (!haut) return; let b = document.getElementById('b-potion-labo');
  const ici = !!(combat && combat.genre === 'donjon' && donjonEtat && !combat.fin);
  if (!ici) { if (b) b.hidden = true; return; }
  if (!b) { const f = document.getElementById('b-fuir'); f.insertAdjacentHTML('beforebegin', '<button class="btn discret" id="b-potion-labo" style="position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%); grid-row: auto; grid-column: auto" data-info="Une potion de soin du labo : +40 % de vie (touche H)"></button>'); b = document.getElementById('b-potion-labo'); b.addEventListener('click', (e) => { e.stopPropagation(); boirePotionLabo(); }); }
  const n = potionsLabo(); b.hidden = false; b.disabled = n <= 0; b.textContent = '🧪 ' + n;
}
{ const majHudPotion = majCombatHud; majCombatHud = function () { const r = majHudPotion.apply(this, arguments); try { majBoutonPotionLabo(); } catch (e) { /* rien */ } return r; }; }
document.addEventListener('keydown', (e) => { if (e.repeat || !(combat && combat.genre === 'donjon')) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
  if (typeof mnEtat !== 'undefined' && mnEtat.capture) return; /* (on regle une touche dans les Options) */
  if (typeof tchEst === 'function' ? tchEst('potion', e.code) : (e.key || '').toLowerCase() === POTIONS_LABO.touche) { e.preventDefault(); boirePotionLabo(); } }); /* (03/12/2026 : la touche se regle, Options > Commandes ; G ou H d'origine, 24e-touches.js) */
{ const st = document.createElement('style'); st.textContent = '@media (max-width: 720px) { #b-potion-labo { left: auto !important; right: 0 !important; top: calc(100% + 6px) !important; transform: none !important; } }'; document.head.appendChild(st); } /* (au telephone, le bandeau prend toute la largeur : le bouton passe dessous, a droite) */
