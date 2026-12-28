'use strict';
/* ===================== LA VIE DES TOFUS (22/10/2026) =====================
   « Il fait des 360 sur lui-meme, il sautille sur place, il bouge sur les cotes, c'est limite. Un coup il picore, un coup il regarde a gauche,
   un coup a droite, ou il se deplace un petit peu sur la case » (Mathieu).
   Chaque Tofu (sur un champ, dans l'herbe, dans la voliere) enchaine de petits gestes tranquilles : il picore (deux a quatre coups de bec), regarde
   d'un cote puis de l'autre, fait quelques petits sauts jusqu'a un point voisin, s'ebroue, ou reste un moment a respirer. Le corps bascule sur ses
   pattes (l'origine du modele est a ses pieds). Ses tirages sont les siens, une suite fixe par Tofu (jamais Math.random : rien ne change dans la partie). */
function aleaTofu(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const graineDe = (txt) => { let h = 2166136261; for (const c of String(txt)) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); } return h >>> 0; };
/* rayon : jusqu'ou il s'eloigne de sa place ; saut : la hauteur d'un petit saut ; gestes : le poids de chacun (le Tofu d'un champ picore surtout) */
const VIE_CHAMP = { rayon: 0.3, saut: 0.07, gestes: [['picore', 5], ['regarde', 3], ['pause', 2], ['marche', 2], ['ebroue', 1]] };
const VIE_SAUVAGE = { rayon: 0.5, saut: 0.09, gestes: [['picore', 3], ['regarde', 3], ['pause', 2], ['marche', 3], ['ebroue', 1]] };
const VIE_VOLIERE = { rayon: 0.12, saut: 0.04, gestes: [['picore', 3], ['regarde', 3], ['pause', 3], ['marche', 2], ['ebroue', 1]] };
const lisse = (u) => u * u * (3 - 2 * u);
function gesteSuivant(v, regle) {
  const A = v.alea, total = regle.gestes.reduce((t, g) => t + g[1], 0); let r = A() * total, g = regle.gestes[0][0];
  for (const [nom, p] of regle.gestes) { if (r < p) { g = nom; break; } r -= p; }
  if (g === v.geste && g !== 'picore') g = 'pause'; /* (pas deux fois de suite le meme, sauf picorer) */
  v.geste = g; v.t = 0; v.ry1 = v.ry;
  if (g === 'pause') v.d = 0.7 + A() * 1.5;
  else if (g === 'picore') { v.n = 2 + Math.floor(A() * 3); v.d = v.n * 0.42 + 0.15; }
  else if (g === 'regarde') { v.cote = A() < 0.5 ? -1 : 1; v.deux = A() < 0.55; v.d = v.deux ? 2.3 : 1.4; }
  else if (g === 'ebroue') v.d = 0.55;
  else { /* marche : un point voisin de sa place, quelques petits sauts pour y aller */
    const a = A() * Math.PI * 2, r2 = regle.rayon * (0.35 + 0.65 * A()); v.bx = v.x0 + Math.cos(a) * r2; v.bz = v.z0 + Math.sin(a) * r2; v.ax = v.x; v.az = v.z;
    const d = Math.hypot(v.bx - v.ax, v.bz - v.az); v.cap = Math.atan2(v.bx - v.ax, v.bz - v.az); v.sauts = Math.max(2, Math.round(d / (regle.rayon * 0.28))); v.d = 0.25 + v.sauts * 0.26;
  }
}
function vieTofu(o, dt, regle) {
  let v = o.userData.vie;
  if (!v) { v = o.userData.vie = { x0: o.position.x, y0: o.position.y, z0: o.position.z, ry0: o.rotation.y, sy: o.scale.y, x: o.position.x, z: o.position.z, ry: o.rotation.y, geste: 'pause', t: 0, d: 0.3, alea: aleaTofu(graineDe(o.uuid)) }; }
  v.t += dt; if (v.t >= v.d) { if (v.geste === 'marche') { v.x = v.bx; v.z = v.bz; } gesteSuivant(v, regle); }
  const u = Math.min(1, v.t / v.d); let y = 0, pench = 0, roul = 0, souffle = 0;
  if (v.geste === 'pause') { souffle = Math.sin(v.t * 4) * 0.02; v.ry += (v.ry0 - v.ry) * Math.min(1, dt * 1.5); } /* il respire, et se retourne doucement vers sa place */
  else if (v.geste === 'picore') { const p = (v.t % 0.42) / 0.42; pench = v.t < v.n * 0.42 ? (p < 0.3 ? lisse(p / 0.3) : 1 - lisse((p - 0.3) / 0.7)) * 0.6 : 0; } /* vite en bas, plus lentement en haut */
  else if (v.geste === 'regarde') { /* la tete d'un cote (le corps pivote), un temps, l'autre cote, un temps, puis de face */
    const t = v.t, c = v.cote * 0.75; let k;
    if (!v.deux) k = t < 0.25 ? lisse(t / 0.25) * c : t < 1.1 ? c : c * (1 - lisse((t - 1.1) / 0.3));
    else k = t < 0.25 ? lisse(t / 0.25) * c : t < 0.95 ? c : t < 1.3 ? c - lisse((t - 0.95) / 0.35) * 2 * c : t < 2.0 ? -c : -c * (1 - lisse((t - 2.0) / 0.3));
    v.ry = v.ry1 + k; pench = -0.05;
  } else if (v.geste === 'ebroue') { roul = Math.sin(v.t * 42) * 0.16 * (1 - u); souffle = Math.sin(v.t * 30) * 0.05 * (1 - u); }
  else { /* marche : il se tourne vers le point, puis y va en petits sauts, penche en avant */
    if (v.t < 0.25) { const da = Math.atan2(Math.sin(v.cap - v.ry1), Math.cos(v.cap - v.ry1)); v.ry = v.ry1 + da * lisse(v.t / 0.25); }
    else { const w = Math.min(1, (v.t - 0.25) / (v.d - 0.25)), ph = w * v.sauts; v.x = v.ax + (v.bx - v.ax) * w; v.z = v.az + (v.bz - v.az) * w; y = Math.abs(Math.sin(ph * Math.PI)) * regle.saut; pench = 0.18; }
  }
  o.position.set(v.x, v.y0 + y, v.z); o.rotation.set(pench, v.ry, roul, 'YXZ'); o.scale.y = v.sy * (1 + souffle);
}

/* LE TOFU DORE FILE AU FILET RATE (07/11/2026, « 35 % de chance par capture, mais si tu rates une fois il court jusqu'a une autre case ou tu peux retenter ta chance,
   et il recourt etc. jusqu'a ce que la minute soit passee depuis son apparition », Mathieu) : une case d'herbe libre a 1 a 3 cases de la, et il y court en sautillant */
function caseFuiteDore(id) {
  /* (07/11/2026 au soir, « qu'il parte au plus loin possible de la map a chaque fois que tu dois retry », Mathieu : une des 3 cases d'herbe libres les plus loin de toi ; 1 a 3 cases avant) */
  const ici = S_.cases.find((c) => c.id === id); if (!ici) return null; const q = paysanMesh ? paysanMesh.position : posCase(ici);
  const d = (c) => { const r = posCase(c); return Math.hypot(r.x - q.x, r.z - q.z); };
  const L = S_.cases.filter((c) => c.type === 'libre' && c.id !== id).sort((a, b) => d(b) - d(a)); return L.length ? hasard(L.slice(0, 3)) : null;
}
function courirDore(m, depart) {
  const ax = depart.x, az = depart.z, bx = m.position.x, bz = m.position.z, dist = Math.hypot(bx - ax, bz - az); if (dist < 0.1) return;
  const cap = Math.atan2(bx - ax, bz - az), sauts = Math.max(3, Math.round(dist / 0.55));
  m.position.x = ax; m.position.z = az; m.rotation.y = cap;
  m.userData.vie = { x0: bx, y0: m.position.y, z0: bz, ry0: cap, sy: m.scale.y, x: ax, z: az, ry: cap, ry1: cap, geste: 'marche', t: 0.25, d: 0.25 + Math.min(dist / 5.5, Math.max(1.2, dist / 9)), /* (loin : il file plus vite, 4 s au plus a travers la ferme) */ ax, az, bx, bz, cap, sauts, alea: aleaTofu(graineDe(m.uuid)) };
}

/* LA MINUTERIE DU TOFU DORE (07/11/2026 au soir) : un Tofu dore toutes les 1 h 30 environ de vrai jeu (DORE_TOUTES, tire au hasard a chaque fois). Ne comptent ni
   la deconnexion, ni la pause, ni la page cachee, ni l'absence (aucune action depuis 3 min) ; le temps compte partout (ferme, Arene, Casino...), mais il ne se pose
   que sur la ferme, hors vague, quand aucun Tofu sauvage n'y est deja. Vrai temps (performance.now), pas l'horloge du jeu qui va jusqu'a x2. */
/* (07/11/2026 au soir, « a chaque Tofu dore capture, le prochain c'est 2 fois plus long », Mathieu : l'attente double a chaque capture, 1 h 30, 3 h, 6 h, 12 h...
   On compte les captures de la partie (stats.tofusDores) ; si ce compte change (une capture, ou une ferme d'avant la regle), l'attente est retiree, le temps deja joue reste) */
/* LA FIN DU TOFU DORE (11/11/2026, annonce Discord de Mathieu : « ils ont jusqu'a ce soir minuit pour trouver et capturer le monstre, apres il sera trop tard » ;
   « oui tu coupes a ce soir, ceux captures restent dans les fermes des gens ») : le 12/11/2026 a 0 h, heure de Paris */
const FIN_TOFU_DORE = Date.parse('2026-11-12T00:00:00+01:00');
/* LE RETOUR DU TOFU DORE LE WEEK-END (25/11/2026, au formulaire, pour les Plumes dorees de la Canne doree, 14h-peche.js : « Tofu dore le week-end », Mathieu) :
   le samedi et le dimanche, heure de Paris, aux memes conditions qu'avant (1 h 20 a 1 h 40 de vrai jeu, attente doublee a chaque capture, filet obligatoire) ;
   son temps de jeu ne compte que le week-end, et repart de zero a son retour (il avait continue de compter apres la fin du 11/11). */
const TOFU_WE = { force: null }; /* (true / false pour les essais) */
const weekEndParis = () => { if (TOFU_WE.force != null) return TOFU_WE.force; const t = performance.now(); if (TOFU_WE.t == null || t - TOFU_WE.t > 20000) { TOFU_WE.t = t; const j = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })).getDay(); TOFU_WE.oui = j === 0 || j === 6; } return TOFU_WE.oui; }; /* (relu toutes les 20 s, 28/12/2026 : calcule a chaque image, il coutait autant que tous les monstres) */
const doresPris = () => (S_.stats && S_.stats.tofusDores) || 0;
const seuilDore = () => (DORE_TOUTES[0] + Math.random() * (DORE_TOUTES[1] - DORE_TOUTES[0])) * 60000 * Math.pow(2, doresPris());
function majTofuDore() {
  const t = performance.now(), d = Math.min(5000, Math.max(0, t - (majTofuDore.t || t))); majTofuDore.t = t;
  if (S_ && S_.cadeauDoreVu === false && S_.perso && !enAccueil && !modaleOuverte) { S_.cadeauDoreVu = true; appliquerVoliere(); rendreHaut(); son('niveau'); toast('Cadeau : un TOFU DORÉ rejoint ta volière ! Il te donnera des Plumes dorées.', 'or'); sauver(); } /* (le cadeau du 08/11/2026, cadeauDoreMathieu) */
  if (!S_ || !S_.perso || enAccueil || enPause || MODE_TEST || document.hidden || Date.now() - derniereAction > 180000 || niveau(S_.xp) < NIV_TOFU_DORE) return;
  if (!weekEndParis()) return; /* (11/11/2026 : plus aucun Tofu dore apres minuit ; 25/11/2026 : il revient chaque week-end, et seul le temps du week-end compte) */
  if (!S_.doreRetour) { S_.doreRetour = 1; S_.doreJeu = 0; S_.doreSeuil = 0; } /* (son temps repart de zero a son retour) */
  if (!(S_.doreSeuil > 0) || S_.doreN !== doresPris()) { S_.doreSeuil = seuilDore(); S_.doreN = doresPris(); } S_.doreJeu = (S_.doreJeu || 0) + d;
  if (S_.doreJeu < S_.doreSeuil || S_.sauvage || combat || lieu !== 'ferme') return;
  const libres = S_.cases.filter((c) => c.type === 'libre'); if (!libres.length) return;
  S_.sauvage = { id: hasard(libres).id, fin: Date.now() + DUREE_SAUVAGE, dore: true }; S_.doreJeu = 0; S_.doreSeuil = seuilDore(); S_.doreN = doresPris(); rendreSauvage(); son('niveau');
  toast('Un TOFU DORÉ se pose dans l\'herbe ! Il est très rare : sors vite ton filet.', 'or'); sauver();
}
