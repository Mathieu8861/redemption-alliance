'use strict';
/* ---------- LA PECHE (11/11/2026) ----------
   « et ensuite quand on peche il se passe quoi ? c'est en automatique ou on doit faire des actions ? », puis, sur la proposition d'une peche active et courte :
   « Go tester ca ouais » ; « il faudrait devoir acheter les appats aussi » (Mathieu). PAS EN LIGNE : la cabane et la peche vont avec la future mise a jour.
   Le deroule, depuis la terrasse de la cabane (14g-cabane.js), une canne en main :
   1. on touche l'eau de la mare (ou le bouton « Pecher ») : le perso va au bout de la terrasse et lance sa ligne ; un appat est consomme ;
   2. le bouchon flotte, fremit deux fois, puis plonge au bout de quelques secondes : on touche l'ecran (ou Espace) dans la seconde pour ferrer ;
   3. la jauge : on garde le poisson dans la zone verte (rester appuye la pousse a droite, relacher la laisse revenir) jusqu'a remplir la barre ;
      un poisson rare tire plus fort et demande plus de temps, une meilleure canne elargit la zone ;
   4. la prise saute dans les mains du perso et rejoint le tonneau a poissons de la cabane (S_.peche.prises). Ce qu'on en fait reste a decider.
   Les appats s'achetent a l'etabli de la cabane ; l'appat choisi decide des chances de chaque rang de poisson. */
const POISSONS = [{ id: 'goujon', nom: 'Goujon', rang: 0, teinte: '#a08a62' }, { id: 'truite', nom: 'Truite', rang: 0, fem: true, teinte: '#7fa05a' }, { id: 'chaton', nom: 'Poisson-Chaton', rang: 0, teinte: '#7b8aa0' },
  { id: 'brochet', nom: 'Brochet', rang: 1, teinte: '#8fa35e' }, { id: 'carpe', nom: 'Carpe', rang: 1, fem: true, teinte: '#c79a3e' }, { id: 'perche', nom: 'Perche', rang: 1, fem: true, teinte: '#8a9a3e' },
  { id: 'bar', nom: 'Bar', rang: 2, teinte: '#9aa7b4' }, { id: 'raie', nom: 'Raie bleue', rang: 2, fem: true, teinte: '#6f8fc0' }, { id: 'lotte', nom: 'Lotte', rang: 2, fem: true, teinte: '#6b4a36' },
  { id: 'chaton-dore', nom: 'Poisson-Chaton doré', rang: 3, teinte: '#f2c53d' }];
/* les rangs : tire (sa vivacite dans la jauge), tenir (les secondes a le garder dans la zone verte) */
const RANGS_PECHE = [{ nom: 'commun', tire: 0.65, tenir: 3.0 }, { nom: 'peu commun', tire: 0.95, tenir: 3.6 }, { nom: 'rare', tire: 1.3, tenir: 4.4 }, { nom: 'légendaire', tire: 1.7, tenir: 5.2 }];
/* les appats : leur prix a l'etabli, les chances de chaque rang (commun, peu commun, rare), et dore : la chance du Poisson-Chaton dore, tiree a part
   (11/11/2026, « mets le taux de chance a 0,5 sur les poissons-chats dores », Mathieu : 0,5 % par lancer a l'appat dore, 2 % au premier jet ; aucune canne ne la change) */
/* (25/11/2026, « pour les appats, ca booste pas les chances de rarete, mais c'est un prerequis pour avoir le droit de pecher certains types de poisson », Mathieu) :
   rangs, ceux qui mordent a cet appat ; les chances de chaque rang viennent de la canne (CANNES_PECHE) */
const APPATS = { ver: { nom: 'Ver de terre', prix: 40, rangs: [0], desc: 'L\'appât de tous les jours : seuls les poissons communs y mordent.' },
  mouche: { nom: 'Mouche de mai', prix: 150, rangs: [0, 1], desc: 'Les poissons communs et peu communs y mordent.' },
  dore: { nom: 'Appât doré', prix: 600, rangs: [0, 1, 2], dore: 0.005, desc: 'Tous les poissons y mordent, les rares compris, et très rarement le Poisson-Chaton doré (0,5 % de chance).' } };
/* les cannes : la largeur de la zone verte (sur 100), les chances de chaque rang (commun, peu commun, rare), la portee du lancer, la longueur du modele.
   (25/11/2026, « chaque canne elargit la zone verte et augmente la chance de poissons peu communs et rares, rends pas tout trop facile », Mathieu : la zone
   verte de 26 a 36 % (44 avant), les peu communs et rares +10 / +20 / +35 / +50 % ; le lancer n'est plus affiche, la mare est a deux pas) */
const CANNES_PECHE = [null, { zone: 26, rangs: [80, 17, 3], portee: 4.5, long: 2.0, bouchon: '#d8402f' }, { zone: 28, rangs: [78, 18, 4], portee: 6.5, long: 2.6, bouchon: '#f4efe2' }, { zone: 30, rangs: [76, 19, 5], portee: 5.0, long: 2.2, bouchon: '#f2c53d' }, { zone: 33, rangs: [73, 21, 6], portee: 5.5, long: 2.3, bouchon: '#f08a2e' }, { zone: 36, rangs: [70, 22, 8], portee: 6.0, long: 2.4, bouchon: '#f2c53d' }];
const RARETE_CANNES = [0, 0, 10, 20, 35, 50];
/* LES CANNES SE FABRIQUENT (25/11/2026, « que la canne a peche ce soit un craft, avec plein de ressources differentes, surtout celles qu'on n'utilise pas trop,
   et qui ont du sens », « fabrication debloquee par especes », « poisson et ressources », Mathieu) : la recette s'ouvre a 3, 5, 7 et 9 especes pechees (CANNE_ESPECES),
   a l'atelier du pecheur ; les ressources viennent de la grange, les poissons du tonneau. */
const RECETTES_CANNES = [ /* (25/11/2026, « triple le nombre de ressources necessaires », Mathieu : les ressources x3, les poissons inchanges) */null, null,
  { res: [['kaliptus', 18], ['poil_wabbit', 24], ['plume', 30]], poissons: [['goujon', 3]] }, /* (le bois souple du Kaliptus, la ligne tressee en poil de Wabbit, les bouchons en plume de Tofu) */
  { res: [['ecaille_drag', 18], ['os_chafer', 30], ['laine_fine', 18, [['laine_ebene', 24]]]], poissons: [['brochet', 3]] }, /* (02/12/2026, « 18 laines fines ou 24 laines ébènes (pour ceux qui n'ont que des bouf noir) », Mathieu : un 3e element = les ressources acceptees a la place, choixResCanne) */ /* (le vernis d'ecaille de Dragoeuf, les anneaux en os de Chafer, la ligne en laine fine) */
  { res: [['dent_bwork', 24], ['ecaille_tortue', 18], ['plume_kanniboul', 24], ['laine_soyeuse', 18, [['laine_ebene', 24]]]], poissons: [['raie', 2]] }, /* (les engrenages du moulinet en dents de Bwork, la poignee en ecaille de Tortue, la mouche en plume de Kanniboul, la ligne en laine soyeuse) */
  { res: [['plume_doree', 24], ['laine_doree', 24, [['laine_ebene', 32]]], ['brassard_vsa', 12]], poissons: [['lotte', 1]] }]; /* (02/12/2026, « Oui, les deux », Mathieu : la Laine d'ebene acceptee aussi pour la Canne a moulinet et la Canne doree, au meme rapport que la vernie, un tiers de plus) */ /* (l'or des plumes et de la laine doree, des brassards de la VSA ; « c'est surtout la doree ou faut augmenter le nombre de ressources », Mathieu, 25/11 : x2 de plus, les autres cannes restent a x3) */
const NOMS_RES_CANNES = { kaliptus: ['Branche de Kaliptus', 'Branches de Kaliptus'], poil_wabbit: ['Poil de Wabbit', 'Poils de Wabbit'], plume: ['Plume de Tofu', 'Plumes de Tofu'], ecaille_drag: ['Écaille de Dragoeuf', 'Écailles de Dragoeuf'], os_chafer: ['Os de Chafer', 'Os de Chafer'], laine_fine: ['Laine fine', 'Laines fines'], laine_ebene: ['Laine d\'ébène', 'Laines d\'ébène'], dent_bwork: ['Dent de Bwork', 'Dents de Bwork'], ecaille_tortue: ['Écaille de Tortue', 'Écailles de Tortue'], plume_kanniboul: ['Plume de Kanniboul', 'Plumes de Kanniboul'], laine_soyeuse: ['Laine soyeuse', 'Laines soyeuses'], plume_doree: ['Plume dorée', 'Plumes dorées'], laine_doree: ['Laine dorée', 'Laines dorées'], brassard_vsa: ['Brassard VSA', 'Brassards VSA'] };
const choixResCanne = (e, G) => [[e[0], e[1]]].concat(e[2] || []).find(([id, q]) => ((G || {})[id] || 0) >= q) || null; /* (la ressource qui paiera : la premiere que la grange couvre, celle de la recette d'abord) */
const nomResCanne = (id, q) => { const N = NOMS_RES_CANNES[id]; return N ? N[q > 1 ? 1 : 0] : id; };
const nomPoissonCanne = (id, q) => { const p = POISSONS.find((x) => x.id === id); return p ? (q > 1 ? p.nom.replace(/[^\s-]+/g, '$&s') : p.nom) : id; }; /* (5 : la Canne doree, la zone verte la plus large) */
const MARE_Y = -0.05, FENETRE_FERRAGE = 1.0;
let peche = null, pecheHud = null, pecheBouton = null;
const dansMare = (x, z) => codeIle(Math.round(x / S + (COLS - 1) / 2), Math.round(z / S + (ROWS - 1) / 2)) === '~';
const unPoisson = (p) => (p.fem ? 'une ' : 'un ') + p.nom;
function tirerPoisson() {
  const P = etatPeche(), A = APPATS[P.appat], C = CANNES_PECHE[P.main] || CANNES_PECHE[1]; if (Math.random() < (A.dore || 0)) return POISSONS.find((p) => p.rang === 3); /* (le Poisson-Chaton dore : sa chance fixe, d'abord) */
  const W = C.rangs.map((w, i) => (A.rangs.includes(i) ? w : 0)); /* (la canne fait les chances, l'appat dit qui mord) */
  let r = Math.random() * W.reduce((a, b) => a + b, 0), rang = 0; for (let k = 0; k < W.length; k++) { r -= W[k]; if (r <= 0) { rang = k; break; } }
  return hasard(POISSONS.filter((p) => p.rang === rang));
}
/* ----- ce qu'on voit : le bouchon, le fil, le poisson qui saute ----- */
function bouchonPeche(k) {
  const g = new T.Group(), haut = new T.Mesh(new T.SphereGeometry(0.085, 10, 8), new T.MeshLambertMaterial({ color: CANNES_PECHE[k].bouchon })), bas = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), new T.MeshLambertMaterial({ color: '#f5f1e6' })), tige = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.34, 5), new T.MeshLambertMaterial({ color: '#b07a45' }));
  haut.position.y = 0.06; bas.position.y = -0.04; tige.position.y = 0.04; g.add(haut, bas, tige); g.traverse((o) => { o.raycast = () => {}; }); return g;
}
function filPeche() { const l = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(14 * 3), 3)), new T.LineBasicMaterial({ color: '#f5f0e0' })); l.frustumCulled = false; l.raycast = () => {}; return l; }
function eclaboussure(x, z, r) { onde(x, MARE_Y + 0.03, z, r, '#e9f8ff', 0.6, 0.7); pouf(x, MARE_Y + 0.05, z, r * 0.9, '#cfeeff'); }
const pointeCanne = (p) => { const c = paysanMesh.userData.canneObj; if (!c) return paysanMesh.position.clone().setY(paysanMesh.position.y + 1.6); c.updateWorldMatrix(true, false); return c.localToWorld(new T.Vector3(0, CANNES_PECHE[p.canne].long, 0.02)); };
function majFil(p, mou) {
  const a = pointeCanne(p), b = p.bouchon.position, P = p.fil.geometry.attributes.position, n = P.count;
  for (let i = 0; i < n; i++) { const k = i / (n - 1); P.setXYZ(i, a.x + (b.x - a.x) * k, a.y + (b.y + 0.12 - a.y) * k - mou * 4 * k * (1 - k), a.z + (b.z - a.z) * k); } P.needsUpdate = true;
}
/* ----- l'affichage (refait le 22/12/2026, « faut vraiment ameliorer toute la partie peche quand on est en train de pecher », Mathieu) -----
   la colonne d'eau a cote du perso : le poisson monte et descend, on tient le filet dessus (appui : il monte ; relache : il descend) ; a droite, la ligne se remonte ;
   une espece jamais pechee reste une ombre ; la fiche de la prise dit la taille, le record, l'XP, et propose de relancer. Les reglages de difficulte n'ont pas bouge. */
const TAILLES_POISSON = { goujon: [8, 16], truite: [22, 58], chaton: [28, 64], brochet: [45, 112], carpe: [30, 84], perche: [16, 46], bar: [34, 86], raie: [48, 140], lotte: [40, 124], 'chaton-dore': [60, 96] };
const COUL_RANG = ['#9fd8ef', '#7fe08a', '#c79bff', '#ffd34d'], NOM_RANG = ['Commun', 'Peu commun', 'Rare', 'Légendaire'];
const icoPeche = (n) => 'assets/icones/' + n + '.png?v=' + VERSION_MODELES;
const appatsPeche = () => { const P = etatPeche(); return '<div class="pf-appats">' + Object.entries(APPATS).map(([k, A]) => '<button type="button" class="' + (P.appat === k ? 'on' : '') + (P.appats[k] > 0 ? '' : ' vide') + '" data-pf="appat:' + k + '" aria-label="' + A.nom + '" title="' + A.nom + '"><img src="' + icoPeche('appat-' + k) + '" alt=""><b>' + fmt(P.appats[k] || 0) + '</b></button>').join('') + '</div>'; };
function hudPeche() {
  if (pecheHud) return pecheHud;
  const d = document.createElement('div'); d.id = 'peche-hud'; d.hidden = true;
  d.innerHTML = '<div id="peche-saisie"></div><div class="pf-mot" hidden></div><div class="pf-alerte" hidden>!</div>' +
    '<div class="pf-duel" hidden><div class="pf-eau"><i class="pf-reflets"></i>' + [12, 34, 58, 79, 46].map((x, k) => '<i class="pf-bulle" style="left:' + x + '%;animation-delay:' + -k * 0.7 + 's"></i>').join('') + '<i class="pf-herbe"></i><div class="pf-nage"><i class="pf-filet"></i><img class="pf-poisson" alt=""></div></div><div class="pf-ligne"><i></i></div></div>' +
    '<div class="pf-carte" hidden></div><button type="button" class="pf-remonter" data-pf="fin">Remonter la ligne</button>';
  document.body.appendChild(d);
  const s = d.querySelector('#peche-saisie'); s.addEventListener('pointerdown', (e) => { e.preventDefault(); appuiPeche(true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => s.addEventListener(n, () => appuiPeche(false)));
  const q = (c) => d.querySelector(c);
  pecheHud = { d, msg: q('.pf-mot'), alerte: q('.pf-alerte'), duel: q('.pf-duel'), eau: q('.pf-eau'), zone: q('.pf-filet'), poisson: q('.pf-poisson'), barre: q('.pf-ligne i'), carte: q('.pf-carte'), fin: q('.pf-remonter') };
  return pecheHud;
}
function direPeche(txt, fort) { const H = hudPeche(); H.msg.hidden = !txt; H.msg.textContent = txt || ''; H.msg.classList.toggle('fort', !!fort); }
function placerDuel(el) { /* a droite du perso (a gauche si la place manque) ; au telephone, contre le bord droit */
  const p = mnEcran(paysanMesh.position.x, paysanMesh.position.y + 0.8, paysanMesh.position.z), l = el.offsetWidth, h = el.offsetHeight, W = innerWidth, H = innerHeight; let x = p.x + Math.min(150, W * 0.1); if (x + l > W - 12) x = Math.max(12, W < 700 ? W - 14 - l : p.x - Math.min(150, W * 0.1) - l);
  if (W < 700 && el === pecheHud.carte) { el.style.left = Math.round((W - l) / 2) + 'px'; el.style.top = Math.round(H - h - 34) + 'px'; return; } /* (au telephone : la fiche en bas, on le voit montrer sa prise) */
  el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(Math.max(70, Math.min(H - h - 26, p.y - h * 0.55))) + 'px';
}
/* l'appui : pendant la touche, il ferre ; pendant le duel, tenir fait monter le filet */
function appuiPeche(on) {
  const p = peche; if (!p) return; p.tenu = !!on; if (!on) return;
  if (p.etat === 'touche') { const H = hudPeche(), Z = CANNES_PECHE[p.canne].zone, P = etatPeche(), F = p.poisson, vif = p.t < 0.4, connu = !!P.vues[F.id];
    p.etat = 'combat'; p.t = 0; p.g = 50 - Z / 2; p.gv = 0; p.f = 50; p.fc = 50; p.ft = 0.4; p.p = vif ? 0.45 : 0.35; p.dehors = 0;
    H.alerte.hidden = true; H.duel.hidden = false; H.duel.className = 'pf-duel r' + F.rang; H.poisson.src = icoPeche('poisson-' + F.id); H.poisson.classList.toggle('ombre', !connu); H.zone.style.height = Z + '%'; placerDuel(H.duel); son('touche'); eclaboussure(p.cx, p.cz, 1.1);
    direPeche(vif ? 'Bien ferré !' : (P.total || 0) < 3 ? 'Reste appuyé pour monter le filet, relâche pour le descendre' : ''); p.mot = vif ? 1.2 : 5; }
  else if (p.etat === 'attente' && performance.now() - (appuiPeche.t || 0) > 2500) { appuiPeche.t = performance.now(); direPeche('Pas encore, attends qu\'il plonge'); }
  else if (p.etat === 'prise' && p.t > 0.7) finPeche(null);
}
document.addEventListener('keydown', (e) => { if (!peche || peche.etat === 'marche') return; if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (peche.etat === 'prise') { if (peche.t > 0.7) relancerPeche(); } else appuiPeche(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finPeche(null); } }, true);
document.addEventListener('keyup', (e) => { if (peche && e.code === 'Space') { e.preventDefault(); e.stopPropagation(); appuiPeche(false); } }, true);
function manettePeche(appui, lache) { /* A : ferrer, monter le filet, relancer ; B : ranger la canne (24c-manette.js) */
  if (!peche || peche.etat === 'marche') return false; if (appui(0)) { if (peche.etat === 'prise') { if (peche.t > 0.7) relancerPeche(); } else appuiPeche(true); } if (lache(0)) appuiPeche(false); if (appui(1)) finPeche(null); return true;
}
function relancerPeche() { const p = peche; if (!p || p.etat !== 'prise') return; const P = etatPeche(); if (!(P.appats[P.appat] > 0)) { toast('Plus de ' + APPATS[P.appat].nom + ' : choisis un autre appât, ou achètes-en à l\'établi de la cabane.', 'alerte'); return; } finPeche(null); demarrerPeche({ x: p.cx, z: p.cz }); }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-pf]') : null; if (!b) return; e.stopPropagation(); const [a, k] = b.dataset.pf.split(':');
  if (a === 'fin') finPeche(null); else if (a === 'relancer') relancerPeche(); else if (a === 'lancer') demarrerPeche(null);
  else if (a === 'appat' && APPATS[k]) { etatPeche().appat = k; son('clic'); sauver(); majBoutonPeche.cle = null; const c = b.closest('.pf-appats'); if (c) c.outerHTML = appatsPeche(); if (peche && peche.etat === 'prise') majRelancer(); } });
function majRelancer() { const b = pecheHud && pecheHud.carte.querySelector('[data-pf="relancer"]'), P = etatPeche(); if (b) b.classList.toggle('vide', !(P.appats[P.appat] > 0)); }
function majBoutonPeche() { /* sur la terrasse, une canne en main : les appats, et « Pecher » */
  const pp = paysanMesh && paysanMesh.position, P = S_ && S_.peche, vu = !!pp && !peche && pontonActif && lieu === 'ferme' && !combat && !mode && !!P && !!P.main && !modaleOuverte && hauteurPonton(pp.x, pp.z) > 0.2, cle = vu ? JSON.stringify(etatPeche().appats) + etatPeche().appat : 'n';
  if (majBoutonPeche.cle === cle) return; majBoutonPeche.cle = cle;
  if (!pecheBouton) { if (!vu) return; pecheBouton = document.createElement('div'); pecheBouton.id = 'peche-bouton'; document.body.appendChild(pecheBouton); }
  pecheBouton.hidden = !vu; if (vu) pecheBouton.innerHTML = appatsPeche() + '<button type="button" class="pf-go" data-pf="lancer"><img src="' + icoPeche('canne-' + P.main) + '" alt="">Pêcher</button>';
}
/* ----- l'ombre du poisson sous l'eau, et la prise qui saute ----- */
let geoOmbre = null;
function ombrePoisson(rang) {
  if (!geoOmbre) { const s = new T.Shape(); s.moveTo(0.5, 0); s.bezierCurveTo(0.42, 0.17, 0.05, 0.2, -0.28, 0.035); s.lineTo(-0.5, 0.17); s.quadraticCurveTo(-0.42, 0, -0.5, -0.17); s.lineTo(-0.28, -0.035); s.bezierCurveTo(0.05, -0.2, 0.42, -0.17, 0.5, 0); geoOmbre = new T.ShapeGeometry(s, 8); geoOmbre.rotateX(-Math.PI / 2); }
  const m = new T.Mesh(geoOmbre, new T.MeshBasicMaterial({ color: '#0b2733', transparent: true, opacity: 0, depthWrite: false })); m.scale.setScalar([0.75, 1.0, 1.35, 1.2][rang]); m.renderOrder = 3; m.raycast = () => {}; return m;
}
function nagerOmbre(p, dt) { /* il tourne autour du bouchon, se rapproche, le touche du nez ; pendant le duel, il tire la ligne */
  const o = p.ombre; if (!o) return; let x, z, al = 0.42;
  if (p.etat === 'combat' || p.etat === 'touche') { x = p.bouchon.position.x; z = p.bouchon.position.z; al = 0.55; }
  else if (p.etat === 'attente') { const r = 0.35 + 1.5 * Math.min(1, Math.max(0, (p.touche - p.t - 0.3) / 2.6)), a = p.ph + p.t * 0.9; x = p.cx + Math.cos(a) * r; z = p.cz + Math.sin(a) * r; if (!dansMare(x, z)) { x = p.cx + Math.cos(a) * 0.4; z = p.cz + Math.sin(a) * 0.4; } al = 0.42 * Math.min(1, p.t); }
  else { o.material.opacity = 0; return; }
  const dx = x - o.position.x, dz = z - o.position.z, k = Math.min(1, dt * 5); if (!o.userData.la) { o.position.set(x, 0, z); o.userData.la = 1; } else { o.position.x += dx * k; o.position.z += dz * k; if (Math.hypot(dx, dz) > 0.02) { let e = Math.atan2(-dz, dx) - o.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); o.rotation.y += e * Math.min(1, dt * 7); } }
  o.position.y = MARE_Y + 0.035; o.material.opacity += (al - o.material.opacity) * Math.min(1, dt * 4); o.scale.z = o.scale.x * (1 + Math.sin(p.t * (p.etat === 'combat' ? 24 : 9)) * 0.12);
}
function prisePoisson(p) { const M = typeof AQ_POISSONS !== 'undefined' && AQ_POISSONS[p.poisson.id]; if (!M || p.prise) return; const m = M.clone(true); const lg = [0.8, 1.0, 1.3, 1.25][p.poisson.rang]; m.scale.setScalar(lg / M.userData.long); m.position.copy(p.de); p.prise = m; p.demi = lg * 0.24; p.ik = 0; scene.add(m); }
/* LES PERSOS REFAITS (22/12/2026) : le perso du jeu travaille invisible, donc sa canne ne se voyait plus. Elle passe dans la main droite du squelette ; en pechant, les deux
   bras vont a la canne (deux os et un coude, calcules a chaque image apres l'animation), et la prise se montre a deux mains devant lui, face a la camera. */
const pV = Array.from({ length: 9 }, () => new T.Vector3()), pQ = Array.from({ length: 3 }, () => new T.Quaternion());
const osPeche = (G, n) => { const C = G.userData.osPeche || (G.userData.osPeche = {}); return C[n] || (C[n] = G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n)); };
function viserOs(os, enfant, but, w) { /* tourne un os pour que son enfant regarde le but */
  const o = os.getWorldPosition(pV[0]), c = enfant.getWorldPosition(pV[1]).sub(o).normalize(), v = pV[2].copy(but).sub(o).normalize(); pQ[0].setFromUnitVectors(c, v).multiply(os.getWorldQuaternion(pQ[1])); os.parent.getWorldQuaternion(pQ[2]).invert(); os.quaternion.slerp(pQ[2].multiply(pQ[0]), w); os.updateMatrixWorld(true);
}
function brasVers(G, cote, but, w, dehors) {
  const A = osPeche(G, cote + 'Arm'), B = osPeche(G, cote + 'ForeArm'), C = osPeche(G, cote + 'Hand'); if (!A || !B || !C) return; const a = A.getWorldPosition(new T.Vector3()), b = B.getWorldPosition(new T.Vector3()), c = C.getWorldPosition(new T.Vector3()), la = a.distanceTo(b), lb = b.distanceTo(c);
  const d = but.clone().sub(a), l = Math.max(Math.abs(la - lb) + 0.01, Math.min(la + lb - 0.01, d.length())); d.normalize(); const x = (la * la - lb * lb + l * l) / (2 * l), h = Math.sqrt(Math.max(0, la * la - x * x)), pole = dehors.clone().multiplyScalar(0.7).add(new T.Vector3(0, -1, 0)); pole.addScaledVector(d, -pole.dot(d)).normalize();
  viserOs(A, B, a.clone().addScaledVector(d, x).addScaledVector(pole, h), w); viserOs(B, C, a.clone().addScaledVector(d, l), w);
}
function canneRefaite(p, dt) { /* vrai si un perso refait tient la canne */
  const u = paysanMesh.userData, c = u.canneObj, G = c && typeof persoRefaitLa === 'function' ? persoRefaitLa() : null, main = G && osPeche(G, 'RightHand'), A = G && osPeche(G, 'RightArm'), A2 = G && osPeche(G, 'LeftArm'), F = G && osPeche(G, 'RightForeArm'); if (!main || !A || !A2 || !F) return false;
  if (c.parent !== main) main.add(c); G.rotation.y = paysanMesh.rotation.y; G.updateMatrixWorld(true);
  const r = G.rotation.y, av = new T.Vector3(Math.sin(r), 0, Math.cos(r)), dr = new T.Vector3(-Math.cos(r), 0, Math.sin(r)), sd = A.getWorldPosition(new T.Vector3()), sg = A2.getWorldPosition(new T.Vector3()), mil = sd.clone().add(sg).multiplyScalar(0.5), f0 = F.getWorldPosition(new T.Vector3()), L = sd.distanceTo(f0) + f0.distanceTo(main.getWorldPosition(new T.Vector3()));
  const peches = !!p && p.etat !== 'marche', th = peches ? p.theta : 0.12, dir = new T.Vector3(0, Math.cos(th), 0).addScaledVector(av, Math.sin(th)); if (p) p.ik = Math.min(1, (p.ik || 0) + dt * 4);
  if (peches) {
    if (p.prise) { p.mains = mil.clone().addScaledVector(av, L * 0.78).add(new T.Vector3(0, -L * 0.12, 0)); const e = p.demi || 0.3; brasVers(G, 'Right', p.mains.clone().addScaledVector(dr, e).add(new T.Vector3(0, -0.1, 0)), p.ik, dr); brasVers(G, 'Left', p.mains.clone().addScaledVector(dr, -e).add(new T.Vector3(0, -0.1, 0)), p.ik, dr.clone().negate()); }
    else if (!p.rate) { const t1 = mil.clone().addScaledVector(av, L * 0.72).addScaledVector(dr, L * 0.22).add(new T.Vector3(0, -L * 0.3, 0)); brasVers(G, 'Right', t1, p.ik, dr); brasVers(G, 'Left', t1.clone().addScaledVector(dir, L * 0.36), p.ik, dr.clone().negate()); }
  }
  c.visible = !(p && p.prise); const m = main.getWorldPosition(new T.Vector3()), e = main.getWorldScale(new T.Vector3()).x || 1, k = TAILLE_CANNE; m.addScaledVector(m.clone().sub(F.getWorldPosition(new T.Vector3())).normalize(), L * 0.14).addScaledVector(dir, -0.2 * k); /* (la poignee au creux de la main) */
  c.position.copy(main.worldToLocal(m)); c.scale.set(k * GROS_CANNE / e, k / e, k * GROS_CANNE / e); c.quaternion.copy(main.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromEuler(new T.Euler(th, r, 0, 'YXZ'))); c.updateMatrixWorld(true); return true;
}
/* la camera vient sur la terrasse le temps de la peche, puis rend la vue d'avant (le cadre seul est recalcule : cadrer() referait toute l'image a chaque pas) */
let pecheCam = null;
function cameraPeche(dt) {
  const p = peche, la = !!p && p.etat !== 'marche'; document.body.classList.toggle('en-peche', la || (!!p && !!pecheCam)); /* (l'interface de la ferme s'efface, jeu.css) */
  if (la && !pecheCam) pecheCam = { x: VISEE.x, z: VISEE.z, zoom, t: 0 }; const K = pecheCam; if (!K) return;
  if (p) K.fin = 0; else if (!K.fin) { K.fin = 1; K.t = 0; } if (p && K.t > 1.4) return; K.t += dt; /* (une fois arrivee, la molette et les doigts reprennent la main) */
  const pp = paysanMesh.position, e = Math.min(1, dt * 5), Z = p ? Math.max(K.zoom, innerWidth < innerHeight ? 1.5 : 2.2) : K.zoom, X = p ? (la ? pp.x * 0.6 + p.cx * 0.4 : VISEE.x) : K.x, Y = p ? (la ? pp.z * 0.6 + p.cz * 0.4 : VISEE.z) : K.z;
  VISEE.x += (X - VISEE.x) * e; VISEE.z += (Y - VISEE.z) * e; zoom += (Z - zoom) * e; const fini = K.fin && K.t > 0.9; if (fini) { VISEE.x = X; VISEE.z = Y; zoom = Z; pecheCam = null; }
  if (fini || (p && K.t > 1.4)) cadrer(); else { const a = innerWidth / innerHeight, d = (a < 1 ? 9.6 / a : 11.2) / zoom; camera.left = -d * a; camera.right = d * a; camera.top = d; camera.bottom = -d; camera.updateProjectionMatrix(); }
  placerCamera();
}
/* ----- le deroule ----- */
function demarrerPeche(pt) {
  if (peche || combat || lieu !== 'ferme' || !pontonActif || mode) return;
  const P = etatPeche();
  if (!P.main) { toast('Il te faut une canne : prends-en une au râtelier, dans la cabane.'); return; }
  if (!(P.appats[P.appat] > 0)) { toast('Plus d\'appât sur ta ligne (' + APPATS[P.appat].nom + ') : achètes-en à l\'établi de la cabane.', 'alerte'); return; }
  const C = CANNES_PECHE[P.main], pp = paysanMesh.position, x = CABANE_X + Math.max(-1.3, Math.min(1.3, (pt ? pt.x : pp.x) - CABANE_X)), z = CABANE_Z + 2.62;
  let cx = x, cz = z + 2.6; /* ou tombe le bouchon : le point touche, ramene a la portee de la canne ; sinon droit devant */
  if (pt) { const dx = pt.x - x, dz = pt.z - (z + 0.3), d = Math.hypot(dx, dz) || 1, k = Math.max(1.8, Math.min(C.portee, d)) / d; cx = x + dx * k; cz = z + 0.3 + dz * k; }
  if (!dansMare(cx, cz) || cz < CABANE_Z + 3.4) { cx = x; cz = z + 2.6; }
  peche = { etat: 'marche', t: 0, x, z, cx, cz, canne: P.main, theta: 0.1, bras: null };
  clicCabaneDehors({ x, y: PONTON_Y, z }, false); /* (il va au bout de la terrasse) */
}
function lancerLigne(p) {
  const P = etatPeche(); if (!(P.appats[P.appat] > 0)) { peche = null; return; }
  P.appats[P.appat]--; p.appat = P.appat; p.poisson = tirerPoisson(); p.etat = 'lance'; p.t = 0; p.touche = 2.6 + Math.random() * 4.4; p.tenu = false;
  p.bouchon = bouchonPeche(p.canne); p.bouchon.visible = false; scene.add(p.bouchon); p.fil = filPeche(); p.fil.visible = false; scene.add(p.fil); p.ph = Math.random() * 6.28; p.ombre = ombrePoisson(p.poisson.rang); scene.add(p.ombre); if (typeof chargerPoissonAq === 'function') chargerPoissonAq(p.poisson.id).catch(() => {}); /* (son modele, pret pour la prise) */
  tenirCanne(); /* (la canne sans son fil enroule : il est a l'eau) */
  const H = hudPeche(); H.d.hidden = false; H.duel.hidden = H.carte.hidden = H.alerte.hidden = true; H.fin.hidden = false; direPeche('');
}
function finPeche(msg, muet) {
  const p = peche; peche = null; if (!p) return;
  [p.bouchon, p.fil, p.prise, p.ombre].forEach((o) => { if (o && o.parent) o.parent.remove(o); }); if (p.ombre) p.ombre.material.dispose();
  if (pecheHud) pecheHud.d.hidden = true; majBoutonPeche.cle = null; if (paysanMesh) tenirCanne();
  if (msg && !muet) toast(msg); if (p.etat !== 'marche') sauver();
}
function jaugePeche(p, dt, R, C) {
  const Z = C.zone, H = hudPeche();
  p.gv += (p.tenu ? 300 : -240) * dt; p.gv *= Math.pow(0.9, dt * 60); p.g += p.gv * dt;
  if (p.g < 0) { p.g = 0; p.gv = 0; } if (p.g > 100 - Z) { p.g = 100 - Z; p.gv = 0; }
  p.ft -= dt; if (p.ft <= 0) { p.ft = (0.35 + Math.random() * 0.8) / R.tire; p.fc = Math.max(5, Math.min(95, p.f + (Math.random() - 0.5) * 2 * (22 + 26 * R.tire))); } /* (il change de cap, d'autant plus souvent et plus loin qu'il est rare) */
  const v = (25 + 40 * R.tire) * dt, e = p.fc - p.f; p.f += Math.abs(e) <= v ? e : Math.sign(e) * v;
  p.dedans = p.f >= p.g && p.f <= p.g + Z; p.p += p.dedans ? dt / R.tenir : -dt / (3.2 / R.tire);
  if (!p.dedans) p.dehors += dt;
  H.zone.style.bottom = p.g + '%'; H.poisson.style.bottom = p.f + '%'; const pente = Math.max(-28, Math.min(28, -(p.fc - p.f) * 1.4)); H.poisson.style.setProperty('--pente', pente.toFixed(0) + 'deg'); H.barre.style.height = Math.max(0, Math.min(100, p.p * 100)) + '%'; H.barre.style.setProperty('--c', p.p < 0.25 ? '#ff6a4d' : p.p < 0.6 ? '#ffc73d' : '#7fe06a'); H.duel.classList.toggle('dedans', p.dedans); H.duel.classList.toggle('danger', p.p < 0.22);
  if (p.mot > 0 && (p.mot -= dt) <= 0) direPeche('');
  if (p.p >= 1) prendrePoisson(p); else if (p.p <= 0) raterPoisson(p, 'Il s\'est décroché');
}
/* la fiche : la prise, ou le poisson manque ; elle reste jusqu'a ce qu'on relance ou qu'on range la canne */
function fichePeche(p, html, cl) {
  const H = hudPeche(); H.duel.hidden = H.alerte.hidden = H.fin.hidden = true; direPeche(''); H.carte.className = 'pf-carte ' + cl;
  H.carte.innerHTML = html + appatsPeche() + '<div class="pf-boutons"><button type="button" class="pf-go" data-pf="relancer">Relancer</button><button type="button" class="pf-ranger" data-pf="fin">Ranger la canne</button></div>'; H.carte.hidden = false; placerDuel(H.carte); majRelancer(); sauver();
}
function raterPoisson(p, mot) {
  p.etat = 'prise'; p.rate = true; p.t = 0; p.bouchon.visible = p.fil.visible = false; eclaboussure(p.cx, p.cz, 0.7); const connu = !!etatPeche().vues[p.poisson.id];
  fichePeche(p, '<div class="pf-image"><img class="ombre" src="' + icoPeche('poisson-' + p.poisson.id) + '" alt=""></div><b class="pf-nom">' + mot + '</b><p class="pf-infos"><span>' + (connu ? 'C\'était ' + unPoisson(p.poisson) : 'Un poisson que tu n\'as jamais pêché…') + '</span></p>', 'rate');
}
function prendrePoisson(p) {
  const P = etatPeche(), F = p.poisson, neuf = !P.vues[F.id]; P.vues[F.id] = 1; P.prises[F.id] = (P.prises[F.id] || 0) + 1; /* (vues : les especes deja pechees, meme une fois vendues ou mises a l'aquarium) */ P.total = (P.total || 0) + 1;
  p.etat = 'prise'; p.t = 0; p.de = p.bouchon.position.clone(); p.bouchon.visible = false; p.fil.visible = false; prisePoisson(p);
  eclaboussure(p.de.x, p.de.z, 1.3); son(F.rang >= 2 || neuf ? 'quete' : 'plouf');
  const parfait = p.dehors < 0.35, [a, b] = TAILLES_POISSON[F.id], r = Math.pow(Math.random(), 1.6), cm = Math.round(a + (b - a) * Math.min(1, r + (parfait ? 0.12 : 0))), T_ = P.tailles = P.tailles || {}, record = !neuf && cm > (T_[F.id] || 0) && T_[F.id]; if (cm > (T_[F.id] || 0)) T_[F.id] = cm; /* (la taille : pour le plaisir du record, elle ne change ni le prix ni l'XP) */
  gagnerXp(XP_POISSON[F.rang]); const xpPrise = gagnerXp.dernier || 0;
  if (neuf) setTimeout(majSuccesPeche, 1400);
  setTimeout(() => { if (peche !== p) return; fichePeche(p, '<i class="pf-rayons"></i><span class="pf-ruban">' + (neuf ? 'Nouvelle espèce' : NOM_RANG[F.rang]) + '</span><div class="pf-image"><img src="' + icoPeche('poisson-' + F.id) + '" alt="">' + (parfait ? '<em class="pf-tampon">Parfait</em>' : '') + '</div><b class="pf-nom">' + F.nom + '</b><p class="pf-infos"><span class="' + (record ? 'record' : '') + '">' + cm + ' cm' + (record ? ', record battu' : '') + '</span>' + (xpPrise ? '<span>+' + fmt(xpPrise) + ' XP</span>' : '') + '<span>' + fmt(P.prises[F.id]) + ' au tonneau</span></p>', 'r' + F.rang); }, 650);
}
function majPeche(dt) {
  if (!paysanMesh || !S_) return; majBoutonPeche(); if (pecheCam && !peche && (combat || lieu !== 'ferme')) { zoom = pecheCam.zoom; cadrer(); pecheCam = null; document.body.classList.remove('en-peche'); } else if (peche || pecheCam) cameraPeche(dt);
  const p = peche; if (!p || p.etat === 'marche') { if (paysanMesh.userData.canneObj) canneRefaite(null, dt); if (!p) return; }
  if (combat || lieu !== 'ferme' || !(S_.peche && S_.peche.main)) { finPeche(null, true); return; }
  p.t += dt; const u = paysanMesh.userData, pp = paysanMesh.position;
  if (p.etat === 'marche') { /* il va au bout de la terrasse ; s'il part ailleurs, on laisse tomber */
    if (Math.hypot(pp.x - p.x, pp.z - p.z) < 0.25 && !chemin.length) lancerLigne(p);
    else if ((!chemin.length && !arrivee && p.t > 0.6) || p.t > 14) peche = null;
    return;
  }
  chemin = []; arrivee = null; u.angle = Math.atan2(p.cx - pp.x, p.cz - pp.z);
  const R = RANGS_PECHE[p.poisson.rang], C = CANNES_PECHE[p.canne], b = p.bouchon; let cible = 0.9, mou = 0.22; p.bras = -0.7;
  if (p.etat === 'lance') { /* la canne part en arriere, puis fouette vers l'avant : le bouchon s'envole en cloche jusqu'a l'eau */
    cible = p.t < 0.4 ? -0.7 : p.t < 0.7 ? 1.35 : 0.9; mou = 0;
    if (p.t >= 0.5) { const a = Math.min(1, (p.t - 0.5) / 0.55), de = pointeCanne(p); b.visible = true; p.fil.visible = true; b.position.set(de.x + (p.cx - de.x) * a, de.y + (MARE_Y - de.y) * a + Math.sin(a * Math.PI) * 1.1, de.z + (p.cz - de.z) * a); }
    if (p.t >= 1.05) { p.etat = 'attente'; p.t = 0; eclaboussure(p.cx, p.cz, 0.6); son('plouf'); direPeche((etatPeche().total || 0) < 3 ? 'Attends que le bouchon plonge' : ''); }
  } else if (p.etat === 'attente') {
    const reste = p.touche - p.t; let y = MARE_Y + Math.sin(p.t * 2.4) * 0.018; if ((reste < 0.95 && reste > 0.8) || (reste < 0.5 && reste > 0.35)) y -= 0.06; /* (deux petites touches avant la vraie) */
    b.position.set(p.cx, y, p.cz); const nb = reste < 0.95 ? (reste < 0.5 ? 2 : 1) : 0; if (nb > (p.nb || 0)) { p.nb = nb; onde(p.cx, MARE_Y + 0.03, p.cz, 0.45, '#e9f8ff', 0.6, 0.5); }
    if (p.t >= p.touche) { p.etat = 'touche'; p.t = 0; eclaboussure(p.cx, p.cz, 0.9); son('plouf'); direPeche('Ferre !', true); const H = hudPeche(), e = mnEcran(pp.x, pp.y + 2.1, pp.z); H.alerte.hidden = false; H.alerte.style.left = e.x + 'px'; H.alerte.style.top = e.y + 'px'; try { if (navigator.vibrate) navigator.vibrate(60); } catch (er) { /* rien */ } }
  } else if (p.etat === 'touche') {
    b.position.set(p.cx, MARE_Y - 0.2 + Math.sin(p.t * 34) * 0.02, p.cz); cible = 1.1; mou = 0;
    if (p.t > FENETRE_FERRAGE) { raterPoisson(p, 'Trop tard'); return; }
  } else if (p.etat === 'combat') {
    jaugePeche(p, dt, R, C); if (peche !== p) return; if (p.etat !== 'combat') return;
    const k = (p.f - 50) / 50; b.position.set(p.cx + k * 0.9, MARE_Y - 0.12 + Math.sin(p.t * 20) * 0.03, p.cz + Math.sin(p.t * 3) * 0.2); cible = p.dedans ? 0.55 : 0.95; mou = 0;
    if (Math.floor(p.t * 2.5) !== Math.floor((p.t - dt) * 2.5)) onde(b.position.x, MARE_Y + 0.03, b.position.z, 0.5, '#e9f8ff', 0.5, 0.5);
  } else if (p.etat === 'prise') { /* la prise saute hors de l'eau et vient dans sa main ; il la montre tant que la fiche est ouverte */
    cible = 0.2; p.bras = -0.9; if (!p.rate && !p.prise) prisePoisson(p);
    if (p.prise) { if (typeof AQ_T !== 'undefined') AQ_T.value += dt; const k = Math.min(1, p.t / 0.6), e = k * k * (3 - 2 * k), m = p.prise, M_ = p.mains || new T.Vector3(pp.x, pp.y + 2.05, pp.z), face = Math.PI / 2 - angleCam; m.position.set(p.de.x + (M_.x - p.de.x) * e, p.de.y + (M_.y - p.de.y) * e + Math.sin(k * Math.PI) * 1.1, p.de.z + (M_.z - p.de.z) * e); m.rotation.set(0, face + (1 - e) * 9, k < 1 ? Math.sin(k * 14) * 0.5 : Math.sin(p.t * 9) * 0.05); u.angle = Math.atan2(Math.cos(angleCam), Math.sin(angleCam)); } /* (face a la camera, sa prise en travers) */
  }
  nagerOmbre(p, dt);
  p.theta += (cible - p.theta) * Math.min(1, dt * 12);
  if (!canneRefaite(p, dt) && u.canneObj) u.canneObj.rotation.x = p.theta - p.bras; /* (l'inclinaison de la canne dans le monde : celle du bras, plus la sienne) */
  if (p.fil && p.fil.visible) majFil(p, mou);
}
/* ----- l'etabli de la cabane : les appats et les cannes ; le tonneau : les prises ----- */
function acheterAppat(k, n) {
  const A = APPATS[k], P = etatPeche(); if (!A || !(n > 0)) return; const prix = prixLot(A.prix, n); /* (la remise des lots, 04-etat.js) */
  if (S_.kamas < prix) { toast('Il te manque ' + fmt(prix - S_.kamas) + ' kamas.', 'alerte'); return; }
  S_.kamas -= prix; P.appats[k] = (P.appats[k] || 0) + n; if (!(P.appats[P.appat] > 0)) P.appat = k; son('kamas'); rendreHaut(); sauver(); ouvrirEtabliPecheur();
}
/* (11/11/2026, « a ameliorer ca », Mathieu, sur la premiere fenetre : des lignes sans image, des boutons « 1 : 40 ») : en cartes. Un appat : son image, ce qu'il en
   reste, ses chances en barre (communs, peu communs, rares), deux boutons d'achat avec leur prix, et « Mettre sur ma ligne » ; celui de la ligne est borde d'or.
   Une canne : son image, ou elle est, sa zone verte et sa rarete ; pas encore a toi : sa recette et « Fabriquer », ou les especes qu'il reste a pecher. */
function ouvrirEtabliPecheur() {
  const P = etatPeche(), E = cannesEues(), img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">', RANG = ['Communs', 'Peu communs', 'Rares'];
  const appat = ([k, A]) => { const n = P.appats[k] || 0, sur = P.appat === k;
    return '<div class="pe-carte' + (sur ? ' choisi' : '') + '">' + img('appat-' + k) + '<b class="pe-nom">' + A.nom + '</b><span class="puce' + (n ? ' bonne' : '') + '">' + fmt(n) + ' en réserve</span>' +
      '<div class="pe-legende"><span>Mordent à cet appât :</span>' + A.rangs.map((i) => '<span class="r' + i + '">' + RANG[i] + '</span>').join('') + (A.dore ? '<span class="r3">' + String(A.dore * 100).replace('.', ',') + ' % Poisson-Chaton doré</span>' : '') + '</div>' +
      '<div class="pe-achats"><button class="btn kamas mini" data-peche="acheter:' + k + ':1"' + (S_.kamas >= A.prix ? '' : ' disabled') + '>Acheter ' + fmt(A.prix) + ' ' + KAMA + '</button><button class="btn kamas mini" data-peche="acheter:' + k + ':10"' + (S_.kamas >= prixLot(A.prix, 10) ? '' : ' disabled') + '>×10 : ' + fmt(prixLot(A.prix, 10)) + ' ' + KAMA + txtRemise(10) + '</button></div>' + /* (comme a l'HDV : « Acheter 40 » et « ×10 : 400 », la piece a cote ; « le 1 - 40 c'est pas tres explicite », Mathieu, 11/11/2026) */
      (sur ? '<span class="pe-ligne">✓ Sur ta ligne</span>' : '<button class="btn discret mini" data-peche="appat:' + k + '">Mettre sur ma ligne</button>') + '</div>'; };
  const G = S_.grange || {}, canne = (k) => { const a = E.includes(k), main = P.main === k, C = CANNES_PECHE[k], R = RECETTES_CANNES[k];
    let bas = '';
    if (a) bas = '<span class="puce' + (main ? ' or' : ' bonne') + '">' + (main ? 'dans ta main' : 'sur le râtelier') + '</span>';
    else if (!recetteCanneOuverte(k)) bas = '<span class="puce">Recette à ' + CANNE_ESPECES[k] + ' espèces pêchées</span>';
    else if (!canneAvantLa(k)) bas = '<span class="puce">Fabrique d\'abord la ' + CANNES[k - 1].nom + '</span>';
    else { const ok = (q, n) => MODE_TEST || n >= q;
      bas = '<div class="pe-legende pe-recette">' + R.res.map((e) => '<span' + (MODE_TEST || choixResCanne(e, G) ? '' : ' class="manque"') + '>' + [[e[0], e[1]]].concat(e[2] || []).map(([id, q]) => q + ' ' + nomResCanne(id, q) + ' (' + fmt(G[id] || 0) + ')').join('<br>ou ') + '</span>').join('') +
        R.poissons.map(([id, q]) => '<span' + (ok(q, P.prises[id] || 0) ? '' : ' class="manque"') + '>' + q + ' ' + nomPoissonCanne(id, q) + ' (' + fmt(P.prises[id] || 0) + ')</span>').join('') + '</div>' +
        '<button class="btn kamas mini" data-peche="fabriquer:' + k + '"' + (peutFabriquerCanne(k) ? '' : ' disabled') + '>Fabriquer</button>'; }
    return '<div class="pe-carte pe-canne' + (main ? ' choisi' : a ? '' : ' absent') + '">' + img('canne-' + k) + '<b class="pe-nom">' + CANNES[k].nom + '</b>' + bas +
      '<div class="pe-legende"><span>Zone verte : ' + C.zone + ' %</span><span>' + (RARETE_CANNES[k] ? 'Rareté +' + RARETE_CANNES[k] + ' %' : 'Rareté de base') + '</span></div></div>'; };
  ouvrirModale('pecheur', entete('L\'atelier du pêcheur') + '<p class="hdv-aide">Chaque lancer prend un appât. Choisis celui de ta ligne, puis va pêcher au bout de la terrasse, une canne en main.</p>' +
    '<div class="hdv-section">Les appâts</div><div class="pe-grille">' + Object.entries(APPATS).map(appat).join('') + '</div>' +
    '<div class="hdv-section">Tes cannes</div><p class="hdv-aide">La canne fait les chances (plus de poissons peu communs et rares) ; sa zone verte, c\'est la bande de la jauge où garder le poisson : plus elle est large, plus c\'est facile. L\'appât dit quels poissons mordent. Les cannes se fabriquent ici, l\'une après l\'autre ; chaque recette s\'ouvre à 3, 5, 7 et 9 espèces pêchées. Au râtelier du fond, touche une canne pour la prendre.' + (MODE_TEST ? ' Mode test : toutes les recettes sont ouvertes et se fabriquent sans rien payer.' : '') + '</p><div class="pe-grille cinq">' + [1, 2, 3, 4, 5].map(canne).join('') + '</div>');
}
/* LES SUCCES DE LA PECHE (11/11/2026, par Discord : « et si on peche tous les poissons ca fait un succes ? On gagne une recompense ? », « des kamas c'est bien mais
   bof », « B ? Et un bonus de dps de +5 % sur les monstres de type eau ? », « on fait comme ca », Mathieu). Les neuf especes courantes comptent (le Poisson-Chaton
   dore a part : son trophee est accroche au mur de la cabane, 14g-cabane.js) :
     3 especes : la recette de la Longue perche ; 5 : celle de la Canne vernie ; 7 : celle de la Canne a moulinet ; 9 : celle de la Canne doree et « Pecheur
     accompli », +5 % de degats du perso contre les monstres d'eau (les Tortues, et tout monstre d'element eau ; pas les defenses), affiche dans la fiche du perso
     sous les panoplies (25-interface.js). (25/11/2026 : les cannes ne se donnent plus, elles se fabriquent ; « Pecheur accompli » tient aux 9 especes.) */
const CANNE_ESPECES = [0, 0, 3, 5, 7, 9], BONUS_EAU = 0.05, MONSTRES_EAU = new Set(['tortueBleue', 'tortueJaune', 'tortueRouge', 'tortueVerte', 'tortueCorail']);
const especesPechees = () => { const P = etatPeche(); return POISSONS.filter((q) => q.rang < 3 && P.vues[q.id]).length; };
const pecheurAccompli = () => !!S_ && !!S_.peche && especesPechees() >= 9;
const monstreDEau = (mo) => !!mo && (MONSTRES_EAU.has(mo.type) || !!(mo.d && mo.d.element === 'eau'));
function majSuccesPeche() { /* donne ce qui est du (sans risque de doublon) : a chaque nouvelle espece, et a l'ouverture du tonneau */
  if (!S_ || !S_.peche) return; const P = etatPeche(), n = especesPechees(); let neuf = 0; P.recettes = P.recettes || [];
  for (let k = 2; k <= 5; k++) if (n >= CANNE_ESPECES[k] && !P.recettes.includes(k)) { P.recettes.push(k); if (P.cannes.includes(k)) continue; neuf = k;
    toast(k === 5 ? 'Succès : Pêcheur accompli ! Les 9 espèces sont pêchées : tu frappes 5 % plus fort les monstres d\'eau, et la recette de la Canne dorée est à l\'atelier du pêcheur.' : n + ' espèces pêchées : la recette de la ' + CANNES[k].nom + ' est à l\'atelier du pêcheur.', 'or'); }
  if (neuf) { son('quete'); sauver(); }
}
const suiteSuccesPeche = () => { const n = especesPechees(), k = [2, 3, 4, 5].find((q) => n < CANNE_ESPECES[q]); return k ? ' À ' + CANNE_ESPECES[k] + ' espèces : la recette de la ' + CANNES[k].nom + '.' : ' Pêcheur accompli : les 9 espèces sont pêchées.'; };
const recetteCanneOuverte = (k) => (typeof MODE_TEST !== 'undefined' && MODE_TEST) || especesPechees() >= CANNE_ESPECES[k];
const canneAvantLa = (k) => k <= 2 || etatPeche().cannes.includes(k - 1); /* (25/11/2026, « pour debloquer une canne superieure il faut avoir debloque celle d'avant », Mathieu : meme en mode test) */
function peutFabriquerCanne(k) { const P = etatPeche(), R = RECETTES_CANNES[k], G = S_.grange || {}; if (!R || P.cannes.includes(k) || !recetteCanneOuverte(k) || !canneAvantLa(k)) return false; if (MODE_TEST) return true;
  return R.res.every((e) => choixResCanne(e, G)) && R.poissons.every(([id, q]) => (P.prises[id] || 0) >= q); }
function fabriquerCanne(k) {
  if (!canneAvantLa(k)) { toast('Fabrique d\'abord la ' + CANNES[k - 1].nom + '.'); return; }
  if (!peutFabriquerCanne(k)) { toast('Il te manque des ressources ou des poissons.'); return; }
  const P = etatPeche(), R = RECETTES_CANNES[k], G = S_.grange || (S_.grange = {});
  if (!MODE_TEST) { R.res.forEach((e) => { const c = choixResCanne(e, G); if (c) G[c[0]] -= c[1]; }); R.poissons.forEach(([id, q]) => { P.prises[id] -= q; }); }
  P.cannes.push(k); son('niveau'); toast('Tu as fabriqué la ' + CANNES[k].nom + ' : elle t\'attend sur le râtelier.', 'or');
  if (typeof majRatelier === 'function' && cabaneSalle) majRatelier(); sauver(); ouvrirEtabliPecheur();
}
function blocSuccesPeche() { /* la ligne « Succes » de la fiche du perso */
  if (!S_ || !cabaneLa()) return ''; const n = especesPechees(), ok = pecheurAccompli();
  return '<h4>Succès</h4><div class="pano-bonus"><b>' + (ok ? '✓ Pêcheur accompli' : 'Pêcheur accompli : ' + n + '/9 espèces pêchées') + '</b><div class="paliers"><span class="' + (ok ? 'actif' : '') + '">' + (ok ? '✓ ' : '') + 'Dégâts contre les monstres d\'eau +' + Math.round(BONUS_EAU * 100) + ' % (les Tortues)</span></div></div>';
}
/* LA VENTE DES POISSONS (11/11/2026, par Discord : « on peut les vendre ouais », puis « ouais nickel » sur les prix) : au tonneau, un bouton par espece.
   Ce qui est affiche est ce qui est paye, la baisse de 10 % comprise (kamasGagnes) : 600, 1 400, 2 500, et 100 000 pour le Poisson-Chaton dore
   (« les poissons prix de vente : 600 / 1400 / 2500 », Mathieu, 11/11/2026 au soir ; d'abord 150, 500, 2 000). */
const VENTE_POISSON = [1333, 3111, 5556, 222222]; /* (03/12/2026, « double le prix de revente des poissons », Mathieu : 1 200, 2 800, 5 000 et 200 000 payés ; 667, 1556, 2778, 111111 avant, soit 600, 1 400, 2 500 et 100 000) */
/* L'XP D'UNE PRISE (« et faut que ca xp un peu aussi », Mathieu, 11/11/2026 au soir) : un peu, selon le rang ; elle passe par gagnerXp (la baisse de 10 % et la
   Sagesse comprises). Triplee le soir meme (« triple l'xp gagnee des poissons », apres 20, 45, 100 et 1 500) : au ver de terre, a peu pres 78 par lancer avant Sagesse. */
const XP_POISSON = [60, 135, 300, 4500];
const prixPoisson = (p) => kamasGagnes(VENTE_POISSON[p.rang]);
function vendrePoisson(id, n) {
  const P = etatPeche(), p = POISSONS.find((q) => q.id === id), a = P.prises[id] || 0; if (!p || !(a > 0)) return; n = Math.max(1, Math.min(n, a));
  P.prises[id] = a - n; S_.kamas += prixPoisson(p) * n; compter('kamasVentes', prixPoisson(p) * n); son('kamas'); toast('Vendu : ' + (n > 1 ? n + ' × ' : '') + p.nom + ', +' + fmt(prixPoisson(p) * n) + ' kamas.'); rendreHaut(); sauver(); ouvrirPrises();
}
function ouvrirPrises() {
  majSuccesPeche(); const P = etatPeche(), total = POISSONS.reduce((t, p) => t + (P.prises[p.id] || 0), 0), especes = POISSONS.filter((p) => P.vues[p.id]).length;
  ouvrirModale('prises', entete('Le tonneau à poissons') + '<p class="hdv-aide">' + (especes ? total + ' poisson' + (total > 1 ? 's' : '') + ' au tonneau, ' + especes + ' espèce' + (especes > 1 ? 's' : '') + ' pêchée' + (especes > 1 ? 's' : '') + ' sur ' + POISSONS.length + '. Vends-les ici, ou garde tes plus beaux dans le grand aquarium du château.' + suiteSuccesPeche() : 'Encore vide : prends une canne au râtelier et va pêcher au bout de la terrasse.') + '</p>' +
    POISSONS.map((p) => { const n = P.prises[p.id] || 0, vu = !!P.vues[p.id], px = prixPoisson(p);
      return '<div class="art">' + (vu ? ico('poisson-' + p.id) : '<span class="pic img" style="filter:grayscale(1) brightness(.4) contrast(1.3)"><img src="assets/icones/poisson-' + p.id + '.png?v=' + VERSION_MODELES + '" alt=""></span>') + '<div><b>' + (vu ? p.nom : '???') + '</b><div class="desc">' + RANGS_PECHE[p.rang].nom + (vu ? ' · ' + fmt(px) + ' kamas pièce' : '') + '</div></div><div class="act">' +
        (n ? '<span class="puce bonne">× ' + n + '</span><button class="btn kamas mini" data-peche="vendre:' + p.id + ':1">Vendre ' + fmt(px) + ' ' + KAMA + '</button>' + (n > 1 ? '<button class="btn discret mini" data-peche="vendre:' + p.id + ':' + n + '">Tout : ' + fmt(px * n) + ' ' + KAMA + '</button>' : '') : '<span class="puce">' + (vu ? 'plus aucun' : 'pas encore pêché') + '</span>') + '</div></div>'; }).join(''));
}
/* LA FENETRE DE L'AQUARIUM : ses poissons (« Remettre au tonneau »), ceux du tonneau (« Mettre dans l'aquarium », tant qu'il reste une place), et l'agrandir */
function ouvrirAquarium() {
  const P = etatPeche(), A = etatAquarium(), cap = AQUARIUM.places[A.niv - 1], suiv = AQUARIUM.places[A.niv], prix = AQUARIUM.prix[A.niv], plein = A.poissons.length >= cap;
  const ligne = (p, desc, bouton) => '<div class="art">' + ico('poisson-' + p.id) + '<div><b>' + p.nom + '</b><div class="desc">' + desc + '</div></div><div class="act">' + bouton + '</div></div>';
  const dedans = A.poissons.map((id, i) => { const p = POISSONS.find((q) => q.id === id); return p ? ligne(p, RANGS_PECHE[p.rang].nom, '<button class="btn discret mini" data-peche="sortir:' + i + '">Remettre au tonneau</button>') : ''; }).join('');
  const tonneau = POISSONS.filter((p) => P.prises[p.id] > 0).map((p) => ligne(p, RANGS_PECHE[p.rang].nom + ' · × ' + P.prises[p.id] + ' au tonneau', '<button class="btn kamas mini" data-peche="entrer:' + p.id + '"' + (plein ? ' disabled' : '') + '>Mettre dans l\'aquarium</button>')).join('');
  ouvrirModale('aquarium', entete('L\'aquarium') + '<p class="hdv-aide">' + A.poissons.length + ' poisson' + (A.poissons.length > 1 ? 's' : '') + ' sur ' + cap + ' places. Garde ici tes plus belles prises : elles nagent dans le bac.</p>' +
    (suiv ? '<div class="act" style="margin:0 0 10px"><button class="btn kamas" data-peche="agrandir"' + (S_.kamas >= prix ? '' : ' disabled') + '>Agrandir à ' + suiv + ' places · ' + fmt(prix) + ' ' + KAMA + '</button></div>' : '<p class="hdv-aide">L\'aquarium est à sa plus grande taille.</p>') +
    '<div class="hdv-section">Dans l\'aquarium</div>' + (dedans || '<p class="hdv-aide">Encore vide.</p>') +
    '<div class="hdv-section">Dans le tonneau</div>' + (tonneau || '<p class="hdv-aide">Rien au tonneau : va pêcher au bout de la terrasse.</p>'));
}
function actionAquarium(a, k) {
  const P = etatPeche(), A = etatAquarium();
  if (a === 'entrer') { if (!(P.prises[k] > 0) || A.poissons.length >= AQUARIUM.places[A.niv - 1]) return; P.prises[k]--; A.poissons.push(k); son('plouf'); }
  else if (a === 'sortir') { const i = A.poissons.lastIndexOf(k), id = A.poissons[i]; if (!id) return; A.poissons.splice(i, 1); P.prises[id] = (P.prises[id] || 0) + 1; }
  else if (a === 'agrandir') { const prix = AQUARIUM.prix[A.niv]; if (!AQUARIUM.places[A.niv] || S_.kamas < prix) return; S_.kamas -= prix; A.niv++; son('kamas'); rendreHaut(); toast('L\'aquarium est agrandi : ' + AQUARIUM.places[A.niv - 1] + ' places.', 'or'); }
  sauver(); if (lieu === 'dedans') montrerInt(); ouvrirAquarium();
}
document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest ? e.target.closest('[data-peche]') : null; if (!b) return; const [a, k, n] = b.dataset.peche.split(':');
  if (a === 'acheter') acheterAppat(k, +n); else if (a === 'appat' && APPATS[k]) { etatPeche().appat = k; sauver(); ouvrirEtabliPecheur(); } else if (a === 'fabriquer') fabriquerCanne(+k);
  else if (a === 'vendre') vendrePoisson(k, +n); else if (a === 'entrer' || a === 'sortir' || a === 'agrandir') actionAquarium(a, k);
});
