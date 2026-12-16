/* LA TOUR METEO (16/12/2026, « ok on enchaine sur la tour meteo », Mathieu, d'apres son message Discord du 07/12 : « nouveau batiment : la tour meteo (par a
   tonnerre), peut faire tomber la pluie ou booster les cultures »). Sur son compte d'abord (AP_ICI), comme l'atelier des tours.
   - le paratonnerre : il stocke l'electricite sous la pluie (une averse ou la pluie d'un ballon), 1 point par minute, meme pendant une absence ; la reserve
     alimentera le chateau niveau 7 (a venir) ;
   - le ballon nuageux : il fait pleuvoir 30 min sur la ferme (la pluie arrose les cultures, le Lotus pousse plus vite) ;
   - le ballon soleil : il chasse la pluie, beau temps pendant 30 min (une averse qui tombe pendant ce temps ne mouille rien) ;
   - le ballon d'engrais : 10 Os de Chafer (« 10 os de chafer pour le ballon d'engrais », Mathieu, 16/12 au soir), poisson et avoine, toutes les cultures poussent 50 % plus vite pendant 30 min (la poudre d'os d'un champ ne s'y ajoute pas).
   Les ballons se fabriquent et se lancent dans la tour. Un ballon nuageux arrete le soleil, et l'inverse. Les durees sont en vraies minutes. */
const METEO_T = {
  bati: { kamas: 1500000, niv: 100, res: [['tourbe', 20], ['plume_kanniboul', 10], ['ecaille_tortue', 10], ['ecorce_abraknyde', 10], ['soie_arakne', 10]] },
  duree: 30 * 60000, energieMax: 1000, parMin: 1, engrais: 1.5,
  ballons: [
    { id: 'pluie', nom: 'Ballon nuageux', picto: 'eau', couleur: '#8fb8e8', kamas: 25000, il: [['g', 'tourbe', 5], ['g', 'plume', 20]], desc: 'Il fait pleuvoir 30 min sur ta ferme : la pluie arrose tes cultures et ton Lotus pousse plus vite.' },
    { id: 'soleil', nom: 'Ballon soleil', picto: 'etoile', couleur: '#f2c53d', kamas: 25000, il: [['g', 'tourbe', 5], ['g', 'ecaille_drag', 10]], desc: 'Il chasse la pluie : beau temps pendant 30 min, même si une averse arrive.' },
    { id: 'engrais', nom: 'Ballon d\'engrais', picto: 'pousse', couleur: '#9bc45a', kamas: 15000, il: [['g', 'os_chafer', 10], ['f', 'poisson', 2], ['g', 'avoine', 20]], desc: 'Os de Chafer moulus, poisson et avoine : toutes tes cultures poussent 50 % plus vite pendant 30 min.' }]
};
const meteoIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso; } catch (e) { return false; } };
const tourMeteoBatie = () => meteoIci() && (MODE_TEST || niv('tourMeteo') > 0);
const etatMeteo = () => { const M = S_.meteo || (S_.meteo = {}); M.b = M.b || { pluie: 0, soleil: 0, engrais: 0 }; M.ev = M.ev || []; M.energie = M.energie || 0; return M; };
/* les effets en cours : [mode, debut, fin] en heure vraie (heureVraie, 14i-nuit.js) */
const meteoEnCours = (mode, t) => { if (!meteoIci() || !S_.meteo) return null; t = t || heureVraie(); return (S_.meteo.ev || []).find((e) => e[0] === mode && t >= e[1] && t < e[2]) || null; };
const meteoForcee = () => (meteoEnCours('soleil') ? 'soleil' : meteoEnCours('pluie') ? 'pluie' : null);
function partMeteoForcee(a, b, mode) { /* la part de [a, b] (heure vraie) sous l'effet */
  if (!(b > a) || !meteoIci() || !S_.meteo) return 0; let tot = 0;
  (S_.meteo.ev || []).forEach((e) => { if (e[0] === mode) tot += Math.max(0, Math.min(b, e[2]) - Math.max(a, e[1])); });
  return Math.min(1, tot / (b - a));
}
/* la pluie du jeu (29zw-pluie-averses.js) : le ballon nuageux la fait tomber, le ballon soleil la chasse */
{ const pluieNatAvant = pluieNaturelle; pluieNaturelle = function () {
    const m = meteoForcee(); if (!m) return pluieNatAvant.apply(this, arguments);
    const maree = enVaguePluies() && typeof combatCMde === 'function' && (combatCMde(combat) || {}).id === 'maree'; if (maree) return 'maree';
    if (m === 'soleil') return null;
    const enCombat = typeof combat !== 'undefined' && !!combat && !combat.fin;
    if (enCombat && combat.genre === 'vague' && !combat.arene) return nuitSurLaFerme() ? 'petite' : 'orage';
    return 'pluie'; }; }
/* la pousse (06-temps.js lit ENGRAIS_POUSSE.part) et le paratonnerre : on regarde chaque passage du temps, absences comprises */
const ENGRAIS_POUSSE = { part: 0 };
{ const avancerMeteo = avancer; avancer = function (maintenant, enDirect) {
    let dt = 0;
    try { dt = borne(maintenant - S_.vu, 0, 10 * 3600e3); const b = maintenant - avanceJeu(), a = b - dt, direct = !!enDirect || (typeof combat !== 'undefined' && !!combat && !combat.fin);
      ENGRAIS_POUSSE.part = !meteoIci() ? 0 : direct ? (meteoEnCours('engrais') ? 1 : 0) : partMeteoForcee(a, b, 'engrais'); } catch (e) { ENGRAIS_POUSSE.part = 0; }
    const r = avancerMeteo.apply(this, arguments);
    try { if (tourMeteoBatie() && dt > 0 && PLUIE_POUSSE.part > 0) { const M = etatMeteo(); M.energie = Math.min(METEO_T.energieMax, M.energie + dt / 60000 * METEO_T.parMin * PLUIE_POUSSE.part); } } catch (e) { /* rien */ }
    return r; }; }
/* ---------- le batiment : son modele, fait a la main (une tour de bois sur un socle de pierre, une plateforme et son lance-ballon, le paratonnerre,
   l'anemometre qui tourne, la girouette, et la jarre d'energie qui luit en bleu) ---------- */
function modeleTourMeteo() {
  const g = new T.Group(), BO = '#8a5a34', BOc = '#b07a48', PI = '#9a958c', FE = '#4c535b', CU = '#c07a3a';
  const pl = (geo, c, p, r, par) => { const m = maille(geo, c); if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]); (par || g).add(m); return m; };
  pl(new T.CylinderGeometry(0.72, 0.8, 0.3, 8), PI, [0, 0.15, 0]); /* le socle de pierre */
  pl(new T.CylinderGeometry(0.42, 0.55, 2.4, 8), BOc, [0, 1.5, 0]); /* le fut de bois */
  [0.75, 1.5, 2.25].forEach((y) => pl(new T.CylinderGeometry(0.5 - y * 0.035, 0.5 - y * 0.035, 0.08, 8), BO, [0, y, 0])); /* les cerclages */
  pl(new T.BoxGeometry(0.22, 0.4, 0.05), '#5a3a22', [0, 0.55, 0.53]); /* la porte */
  pl(new T.CylinderGeometry(0.78, 0.78, 0.1, 10), BO, [0, 2.75, 0]); /* la plateforme */
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pl(new T.BoxGeometry(0.05, 0.3, 0.05), BO, [Math.cos(a) * 0.72, 2.92, Math.sin(a) * 0.72]); }
  pl(new T.TorusGeometry(0.72, 0.025, 4, 24), BO, [0, 3.06, 0], [Math.PI / 2, 0, 0]); /* la rambarde */
  /* le lance-ballon : un mortier de cuivre penche, un ballon pret dedans */
  pl(new T.CylinderGeometry(0.16, 0.12, 0.34, 10, 1, true), CU, [0.38, 2.98, 0.1], [0, 0, -0.35]); pl(new T.SphereGeometry(0.15, 12, 10), '#e8eef6', [0.42, 3.18, 0.1]);
  /* le mat, le paratonnerre et sa boule de cuivre */
  pl(new T.CylinderGeometry(0.06, 0.08, 1.5, 6), FE, [0, 3.55, 0]); pl(new T.ConeGeometry(0.035, 0.55, 6), FE, [0, 4.55, 0]); pl(new T.SphereGeometry(0.1, 10, 8), CU, [0, 4.25, 0]);
  /* l'anemometre : trois coupelles qui tournent */
  const an = new T.Group(); an.name = 'anemoTM'; an.position.set(0, 3.95, 0); g.add(an);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, bras = maille(new T.BoxGeometry(0.42, 0.025, 0.025), FE); bras.position.set(Math.cos(a) * 0.21, 0, Math.sin(a) * 0.21); bras.rotation.y = -a; an.add(bras);
    const c = maille(new T.SphereGeometry(0.07, 8, 6, 0, Math.PI), CU); c.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); c.rotation.y = -a; an.add(c); }
  /* la girouette : un coq de fer plat */
  const gi = new T.Group(); gi.name = 'girouetteTM'; gi.position.set(0, 3.55, 0); g.add(gi); { const coq = maille(new T.BoxGeometry(0.34, 0.18, 0.02), FE); coq.position.y = 0.1; gi.add(coq); const qu = maille(new T.ConeGeometry(0.06, 0.16, 4), FE); qu.position.set(-0.2, 0.12, 0); qu.rotation.z = Math.PI / 2; gi.add(qu); }
  /* la jarre d'energie, au pied de la tour, reliee au mat par un cable */
  const jarre = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.42, 12), new T.MeshBasicMaterial({ color: '#2b4a6a', transparent: true, opacity: 0.85 })); jarre.name = 'jarreTM'; jarre.position.set(0.62, 0.51, 0.45); g.add(jarre);
  pl(new T.CylinderGeometry(0.18, 0.18, 0.06, 12), CU, [0.62, 0.74, 0.45]); pl(new T.CylinderGeometry(0.18, 0.18, 0.06, 12), CU, [0.62, 0.3, 0.45]);
  pl(new T.CylinderGeometry(0.015, 0.015, 2.5, 4), FE, [0.33, 2.0, 0.24], [0.08, 0, 0.12]);
  g.userData.hauteur = 4.8; return g;
}
function poserTourMeteoBati(pose) { /* (construireBatiments, 11-ferme-3d.js) */
  const b = blocBati('tourMeteo'); poserTourMeteoBati.m = null; if (!b) { delete ancres.tourMeteo; return; }
  if (!MODELES.tourMeteo) MODELES.tourMeteo = modeleTourMeteo();
  const m = pose('tourMeteo', b.x, b.y, b.z, b.c0.id, rotDe('tourMeteo')); poserTourMeteoBati.m = m; ancres.tourMeteo = new T.Vector3(b.x, b.y + 5.2, b.z);
}
effets.push((dt) => { const m = poserTourMeteoBati.m; if (!m || !m.parent) return false; const U = m.userData;
  if (!U.an) { U.an = m.getObjectByName('anemoTM'); U.gi = m.getObjectByName('girouetteTM'); U.ja = m.getObjectByName('jarreTM'); U.t = 0; }
  U.t += dt; const pleut = typeof PLUIE_J !== 'undefined' && PLUIE_J.k > 0.3;
  if (GRAPH.decor !== false) { if (U.an) U.an.rotation.y += dt * (pleut ? 6 : 2.2); if (U.gi) U.gi.rotation.y = Math.sin(U.t * 0.4) * 0.5 + (pleut ? Math.sin(U.t * 3) * 0.15 : 0); }
  if (U.ja && S_ && S_.meteo) { const k = Math.min(1, (S_.meteo.energie || 0) / METEO_T.energieMax); U.ja.material.color.setRGB(0.17 + 0.3 * k, 0.29 + 0.55 * k, 0.42 + 0.58 * k * (0.85 + 0.15 * Math.sin(U.t * 4))); }
  return false; });
/* le batiment dans les listes du jeu (sur le compte de Mathieu seulement) */
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  AMELIOS.push({ id: 'tourMeteo', nom: 'La tour météo', desc: 'Son paratonnerre stocke l\'électricité sous la pluie, pour le château niveau 7. Tu y fabriques et lances des ballons : nuageux (il pleut 30 min), soleil (beau temps 30 min) et d\'engrais (tes cultures poussent 50 % plus vite pendant 30 min). Elle prend une case d\'herbe libre.', couts: [METEO_T.bati.kamas], niv: METEO_T.bati.niv });
  BATIS_CASE.push('tourMeteo'); BATIS.tourMeteo = 'la tour météo'; NOM_BAT.tourMeteo = 'la tour météo'; ICO_BAT.tourMeteo = 'hud-soleil'; PERTE_RUINE.tourMeteo = 'Plus de ballons ni d\'électricité.'; BATS_PV_V2.push('tourMeteo');
  ICONES.tourMeteo = 'hud-soleil'; CONSTRUCTIONS.push('tourMeteo'); { const C = CATS_AMELIO.find((x) => x[0] === 'ferme'); if (C) C[4].push('tourMeteo'); }
}
const manqueResTM = (res) => res.filter(([id, q]) => !MODE_TEST && ((S_.grange || {})[id] || 0) < q);
const ligneResTM = (res) => res.map(([id, q]) => '<span style="' + (manqueResTM([[id, q]]).length ? 'color:var(--rouge)' : '') + '">' + fmt(q) + ' ' + nomRessources(id, q) + ' (' + fmt((S_.grange || {})[id] || 0) + ')</span>').join(' · ');
{ const etatAv = etatAmelio; etatAmelio = function (id) { if (id === 'tourMeteo' && niv(id) === 0 && niveau(S_.xp) < METEO_T.bati.niv && !MODE_TEST) return { e: 'bloque' }; const r = etatAv.apply(this, arguments); if (id === 'tourMeteo' && r.e === 'dispo' && manqueResTM(METEO_T.bati.res).length) r.ok = false; return r; }; }
{ const artAv = artAmelio; artAmelio = function (a) { let h = artAv.apply(this, arguments); if (a.id !== 'tourMeteo' || niv(a.id)) return h;
  if (manqueResTM(METEO_T.bati.res).length) h = h.replace(/(<button class="btn kamas" data-amelio="tourMeteo")/, '$1 disabled');
  return h.replace('<div class="a-achat">', '<p class="a-desc">Il te faut aussi : ' + ligneResTM(METEO_T.bati.res) + '.</p><div class="a-achat">'); }; }
{ const amAv = ACTIONS.amelio; ACTIONS.amelio = function (id) { if (id !== 'tourMeteo') return amAv.apply(this, arguments);
  if (niv(id) === 0 && !MODE_TEST && manqueResTM(METEO_T.bati.res).length) { toast('Il te manque des ressources dans ta grange.', 'alerte'); return; }
  const n0 = niv(id), r = amAv.apply(this, arguments); if (n0 === 0 && niv(id) > 0 && !MODE_TEST) { METEO_T.bati.res.forEach(([rid, q]) => { S_.grange[rid] -= q; }); rendreGrange(); sauver(); } return r; }; }
/* ---------- les couts des ballons : la grange (g), la poudre d'os (p, avec un repli en os de Chafer) et les poissons du tonneau (f, les moins rares d'abord) ---------- */
const poissonsDispo = () => { const P = (S_.peche && S_.peche.prises) || {}; return POISSONS.filter((x) => x.rang < 3).reduce((n, x) => n + (P[x.id] || 0), 0); };
const stockTM = (it) => it[0] === 'g' ? (S_.grange || {})[it[1]] || 0 : it[0] === 'p' ? S_[it[1]] || 0 : poissonsDispo();
const nomTM = (it) => it[0] === 'g' ? nomRessources(it[1], it[2]) : it[0] === 'p' ? (it[2] > 1 ? 'poudres d\'os' : 'poudre d\'os') : (it[2] > 1 ? 'poissons' : 'poisson');
const choixTM = (it) => stockTM(it) >= it[2] ? it : it[3] && stockTM(it[3]) >= it[3][2] ? it[3] : null;
function retirerTM(it) { if (it[0] === 'g') S_.grange[it[1]] -= it[2]; else if (it[0] === 'p') S_[it[1]] -= it[2];
  else { let n = it[2]; const P = S_.peche.prises; POISSONS.filter((x) => x.rang < 3).sort((a, b) => a.rang - b.rang).forEach((x) => { const k = Math.min(n, P[x.id] || 0); if (k) { P[x.id] -= k; n -= k; } }); } }
const peutBallon = (B) => MODE_TEST || (S_.kamas >= B.kamas && B.il.every((it) => choixTM(it)));
function fabriquerBallon(id) { const B = METEO_T.ballons.find((x) => x.id === id); if (!B) return;
  if (!MODE_TEST) { if (S_.kamas < B.kamas) { toast('Il manque ' + fmt(B.kamas - S_.kamas) + ' kamas.'); return; } const ch = B.il.map(choixTM); if (ch.some((x) => !x)) { toast('Il te manque de quoi le fabriquer.'); return; } S_.kamas -= B.kamas; ch.forEach(retirerTM); }
  etatMeteo().b[id]++; son('niveau'); toast('+1 ' + B.nom.toLowerCase() + '.', 'or'); }
function lancerBallon(id) {
  const B = METEO_T.ballons.find((x) => x.id === id), M = etatMeteo(); if (!B) return; if (!MODE_TEST && !(M.b[id] > 0)) { toast('Fabrique d\'abord un ' + B.nom.toLowerCase() + '.'); return; }
  if (lieu !== 'ferme') return; const t = heureVraie();
  if (id !== 'engrais') M.ev.forEach((e) => { if (e[0] === (id === 'pluie' ? 'soleil' : 'pluie') && e[2] > t) e[2] = t; }); /* (la pluie arrete le soleil, et l'inverse) */
  const en = meteoEnCours(id, t); if (en) en[2] += METEO_T.duree; else M.ev.push([id, t, t + METEO_T.duree]); /* (un deuxieme ballon du meme genre rallonge de 30 min) */
  M.ev = M.ev.filter((e) => e[2] > t - 24 * 3600e3); if (!MODE_TEST) M.b[id]--; sauver(); son('quete');
  animerBallon(B); const fin = meteoEnCours(id, t)[2];
  toast(B.nom + ' lancé : ' + (id === 'pluie' ? 'il pleut' : id === 'soleil' ? 'beau temps' : 'tes cultures poussent 50 % plus vite') + ' jusqu\'à ' + heureLisible(fin) + '.', 'or');
}
function animerBallon(B) { /* le ballon monte de la plateforme et eclate dans le ciel */
  const a = ancres.tourMeteo; if (!a) return; const bal = new T.Mesh(new T.SphereGeometry(0.32, 14, 12), new T.MeshLambertMaterial({ color: B.couleur })); bal.position.set(a.x, a.y - 1.9, a.z); scene.add(bal);
  const fil = boite(0.01, 0.5, 0.01, '#d9c08a'); scene.add(fil); let t = 0;
  effets.push((dt) => { t += dt; const k = Math.min(1, t / 2.4); bal.position.y = a.y - 1.9 + 11 * k * k; bal.position.x = a.x + Math.sin(t * 2) * 0.25; fil.position.set(bal.position.x, bal.position.y - 0.55, bal.position.z);
    if (k >= 1) { jeter(bal); jeter(fil); for (let i = 0; i < 4; i++) pouf(bal.position.x + (Math.random() - 0.5) * 2, bal.position.y, bal.position.z + (Math.random() - 0.5) * 2, 4, B.couleur);
      if (B.id === 'engrais') S_.cases.filter((p) => p.type === 'champ' && p.c).slice(0, 60).forEach((p, i) => setTimeout(() => { try { const q = posCase(p); pouf(q.x, (q.y || 0) + 0.3, q.z, 1, '#9bc45a'); } catch (e) { /* rien */ } }, 300 + i * 25));
      return true; } }); }
/* ---------- la fenetre de la tour ---------- */
function ouvrirTourMeteo() {
  if (!meteoIci()) return; if (!tourMeteoBatie()) { toast('Construis d\'abord la tour météo (HDV, Construire, niveau ' + METEO_T.bati.niv + ').'); return; }
  const M = etatMeteo(), t = heureVraie(), k = Math.min(1, M.energie / METEO_T.energieMax);
  const encours = ['pluie', 'soleil', 'engrais'].map((m) => { const e = meteoEnCours(m, t); return e ? (m === 'pluie' ? 'il pleut' : m === 'soleil' ? 'beau temps' : 'engrais') + ' jusqu\'à ' + heureLisible(e[2]) : null; }).filter(Boolean);
  const energie = '<div class="art"><span class="pic">' + picto('charge', '#ffd84a') + '</span><div><b>Le paratonnerre</b><div class="desc">Il stocke l\'électricité sous la pluie (averses et ballons nuageux), même quand tu n\'es pas là. Elle alimentera le château niveau 7, bientôt.</div>' +
    '<div style="margin-top:6px;height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden"><div style="height:100%;width:' + Math.round(k * 100) + '%;background:linear-gradient(90deg,#4aa8ff,#9fe0ff)"></div></div>' +
    '<div class="desc">' + fmt(Math.floor(M.energie)) + ' / ' + fmt(METEO_T.energieMax) + ' d\'énergie</div></div></div>';
  const ballons = METEO_T.ballons.map((B) => { const cout = fmt(B.kamas) + ' kamas, ' + B.il.map((it) => fmt(it[2]) + ' ' + nomTM(it) + ' (' + fmt(stockTM(it)) + ')' + (it[3] ? ' ou ' + fmt(it[3][2]) + ' ' + nomTM(it[3]) + ' (' + fmt(stockTM(it[3])) + ')' : '')).join(', ');
    return '<div class="art"><span class="pic">' + picto(B.picto, B.couleur) + '</span><div><b>' + B.nom + '</b> <span class="gr-aide">' + fmt(M.b[B.id]) + ' en réserve</span><div class="desc">' + B.desc + ' Fabrication : ' + cout + '.</div></div><div class="act">' +
      '<button class="btn" data-tm-fab="' + B.id + '"' + (peutBallon(B) ? '' : ' disabled') + '>Fabriquer</button><button class="btn kamas" data-tm-lancer="' + B.id + '"' + (MODE_TEST || M.b[B.id] > 0 ? '' : ' disabled') + '>Lancer</button></div></div>'; }).join('');
  ouvrirModale('tour-meteo', entete('La tour météo') + '<p class="hdv-aide">' + (encours.length ? 'En ce moment : ' + encours.join(', ') + '.' : 'Aucun ballon en cours.') + ' Un ballon dure 30 min ; un deuxième du même genre ajoute 30 min. Le nuageux arrête le soleil, et l\'inverse.' + (MODE_TEST ? ' Mode test : tout est libre.' : '') + '</p>' +
    energie + '<div class="hdv-section">Les ballons</div>' + ballons);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-tm-fab],[data-tm-lancer]'); if (!b || !meteoIci()) return;
  if (b.dataset.tmFab) fabriquerBallon(b.dataset.tmFab); else { const id = b.dataset.tmLancer; fermerModale(); lancerBallon(id); rendreHaut(); return; }
  rendreHaut(); sauver(); ouvrirTourMeteo(); });
