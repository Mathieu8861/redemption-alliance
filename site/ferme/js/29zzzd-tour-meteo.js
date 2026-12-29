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
    { id: 'engrais', nom: 'Ballon d\'engrais', picto: 'pousse', couleur: '#9bc45a', kamas: 15000, il: [['g', 'os_chafer', 10], ['f', 'poisson', 2], ['g', 'avoine', CULT_DIX ? 16 : 20]], desc: 'Os de Chafer moulus, poisson et avoine : toutes tes cultures poussent 50 % plus vite pendant 30 min.' }]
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
/* ---------- le batiment : son modele (blender/tour-meteo.py, « faire graphiquement un truc propre pour la meteo », Mathieu, 16/12/2026) : une base ronde de pierre,
   une salle de bois a huit pans, un balcon cercle de cuivre et son mortier a ballons, un dome de cuivre, le paratonnerre et sa bobine, la girouette ; a part,
   l'anemometre qui tourne, les trois ballons attaches au balcon qui se balancent et les jarres d'energie qui luisent selon la reserve. Il ne se charge que si
   la tour est construite. ---------- */
const K_TOUR_METEO = ECH_TOUR * 1.3;
let chargeTourMeteo = null;
function assurerTourMeteo() {
  if (chargeTourMeteo) return chargeTourMeteo;
  chargeTourMeteo = chargerGlb('assets/modeles/jeu/tour-meteo.glb?v=' + VERSION_MODELES).then((G) => { versToon(G, { normales: 0.012, sansContour: SC_BATI }); const k = K_TOUR_METEO;
    const base = gabaritEchelle(G, 'TourMeteo', k, new T.Vector3(0, 0, 0)), sol = base.userData.solY || 0;
    const part = (nom, axe, cle) => { const n = G.getObjectByName(nom); if (!n) return; const y0 = new T.Box3().setFromObject(n).min.y, c = gabaritEchelle(G, nom, k, axe), w = new T.Group(); w.name = cle;
      w.position.set(axe.x * k, (y0 - sol) * k, axe.z * k); w.add(c); base.add(w); };
    part('TourMeteoAnemo', new T.Vector3(-0.5, 0, -0.5), 'anemoTM'); part('TourMeteoBallons', new T.Vector3(0.9, 0, -0.3), 'ballonsTM'); part('TourMeteoJarre', new T.Vector3(0, 0, 0), 'jarreTM');
    MODELES.tourMeteo = base; construireBatiments(); }).catch((e) => { console.warn('tour meteo', e); chargeTourMeteo = null; });
  return chargeTourMeteo;
}
function poserTourMeteoBati(pose) { /* (construireBatiments, 11-ferme-3d.js) */
  const b = blocBati('tourMeteo'); poserTourMeteoBati.m = null; if (!b) { delete ancres.tourMeteo; return; }
  if (!MODELES.tourMeteo) { assurerTourMeteo(); return; }
  const m = pose('tourMeteo', b.x, b.y, b.z, b.c0.id, rotDe('tourMeteo')); poserTourMeteoBati.m = m; ancres.tourMeteo = new T.Vector3(b.x, b.y + (MODELES.tourMeteo.userData.hauteur || 4.4) * 0.7, b.z);
  const j = m.getObjectByName('jarreTM'); if (j) j.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); /* (sa propre lueur) */
}
effets.push((dt) => { const m = poserTourMeteoBati.m; if (!m || !m.parent) return false; const U = m.userData;
  if (!U.an) { U.an = m.getObjectByName('anemoTM'); U.bal = m.getObjectByName('ballonsTM'); U.bal0 = U.bal ? U.bal.position.y : 0; U.ja = []; const j = m.getObjectByName('jarreTM'); if (j) j.traverse((o) => { if (o.isMesh) U.ja.push(o); }); U.t = 0; }
  U.t += dt; const pleut = typeof PLUIE_J !== 'undefined' && PLUIE_J.k > 0.3;
  if (GRAPH.decor !== false) { if (U.an) U.an.rotation.y -= dt * (pleut ? 7 : 2.4); if (U.bal) { U.bal.rotation.z = Math.sin(U.t * 0.9) * 0.04; U.bal.rotation.x = Math.sin(U.t * 0.7 + 1) * 0.035; U.bal.position.y = U.bal0 + Math.sin(U.t * 1.3) * 0.06; } }
  if (U.ja.length && S_ && S_.meteo) { const k = Math.min(1, (S_.meteo.energie || 0) / METEO_T.energieMax), p = 0.85 + 0.15 * Math.sin(U.t * 4);
    U.ja.forEach((o) => { const c = o.material.color; if (c) c.setRGB(0.16 + 0.25 * k * p, 0.32 + 0.5 * k * p, 0.5 + 0.5 * k * p); if (o.material.emissive) o.material.emissive.setRGB(0.05 * k, 0.25 * k * p, 0.45 * k * p); }); }
  return false; });
/* le batiment dans les listes du jeu (sur le compte de Mathieu seulement) */
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  AMELIOS.push({ id: 'tourMeteo', nom: 'La tour météo', desc: 'Son paratonnerre stocke l\'électricité sous la pluie, pour le château niveau 7. Tu y fabriques et lances des ballons : nuageux (il pleut 30 min), soleil (beau temps 30 min) et d\'engrais (tes cultures poussent 50 % plus vite pendant 30 min). Elle prend une case d\'herbe libre.', couts: [METEO_T.bati.kamas], niv: METEO_T.bati.niv });
  BATIS_CASE.push('tourMeteo'); BATIS.tourMeteo = 'la tour météo'; NOM_BAT.tourMeteo = 'la tour météo'; ICO_BAT.tourMeteo = 'tour-meteo'; PERTE_RUINE.tourMeteo = 'Plus de ballons ni d\'électricité.'; BATS_PV_V2.push('tourMeteo');
  ICONES.tourMeteo = 'tour-meteo'; CONSTRUCTIONS.push('tourMeteo'); { const C = CATS_AMELIO.find((x) => x[0] === 'ferme'); if (C) C[4].push('tourMeteo'); }
}
const manqueResTM = (res) => res.filter(([id, q]) => !MODE_TEST && ((S_.grange || {})[id] || 0) < q);
const ligneResTM = (res) => res.map(([id, q]) => '<span style="' + (manqueResTM([[id, q]]).length ? 'color:var(--rouge)' : '') + '">' + fmt(q) + ' ' + nomRessources(id, q) + ' (' + fmt((S_.grange || {})[id] || 0) + ')</span>').join(' · ');
{ const etatAv = etatAmelio; etatAmelio = function (id) { if (id === 'tourMeteo' && niv(id) === 0 && niveau(S_.xp) < METEO_T.bati.niv && !MODE_TEST) return { e: 'bloque' }; const r = etatAv.apply(this, arguments); if (id === 'tourMeteo' && r.e === 'dispo' && manqueResTM(METEO_T.bati.res).length) r.ok = false; return r; }; }
{ const artAv = artAmelio; artAmelio = function (a) { let h = artAv.apply(this, arguments); if (a.id !== 'tourMeteo' || niv(a.id)) return h;
  if (manqueResTM(METEO_T.bati.res).length) h = h.replace(/(<button class="btn kamas" data-amelio="tourMeteo")/, '$1 disabled');
  return h.replace('<div class="a-achat">', '<p class="a-desc">Et des ressources des paliers 9 à 11. ' + (manqueResTM(METEO_T.bati.res).length ? 'Il te manque : <span style="color:var(--rouge)">' + manqueResTM(METEO_T.bati.res).map(([id, q]) => { const r = q - ((S_.grange || {})[id] || 0); return fmt(r) + ' ' + nomRessources(id, r); }).join(', ') + '</span>' : 'Tes ressources sont dans ta grange ✓') + '</p><div class="a-achat">'); }; }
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
  /* (17/12/2026, « faut les faire dans le nouveau comme l'atelier », Mathieu : les cartes de l'atelier, carteFab, 29zzzb ; un cout de la grange, de la poudre
     d'os ou du tonneau a poissons est une case avec son image et le stock) */
  const energie = carteFab({ pic: '<span style="display:grid;place-items:center;transform:scale(2.4)">' + picto('charge', '#ffd84a') + '</span>', nom: 'Le paratonnerre', reserve: fmt(Math.floor(M.energie)) + ' / ' + fmt(METEO_T.energieMax) + ' d\'énergie',
    desc: 'Il stocke l\'électricité sous la pluie (averses et ballons nuageux), même quand tu n\'es pas là. Elle alimentera le château niveau 7, bientôt.',
    milieu: '<div style="margin-top:10px;height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden"><div style="height:100%;width:' + Math.round(k * 100) + '%;background:linear-gradient(90deg,#4aa8ff,#9fe0ff)"></div></div>' });
  const icoTM = (it) => (it[0] === 'g' ? it[1] : it[0] === 'p' ? 'poudre-os' : 'poisson-goujon');
  const caseTM = (it, etat) => caseFab(icoTM(it), it[2], nomTM(it), stockTM(it), etat != null ? etat : !MODE_TEST && stockTM(it) < it[2] ? 'manque' : '');
  const ballons = METEO_T.ballons.map((B) => carteFab({ ico: 'ballon-' + B.id + '-v2', nom: B.nom, reserve: fmt(M.b[B.id]) + ' en réserve', desc: B.desc,
    cases: [caseKamasFab(B.kamas)].concat(B.il.filter((it) => !it[3]).map((it) => caseTM(it))),
    choix: B.il.filter((it) => it[3]).map((it) => { const a = stockTM(it) >= it[2], b = stockTM(it[3]) >= it[3][2], et = (ok) => (MODE_TEST || ok ? '' : a || b ? 'terne' : 'manque'); return [caseTM(it, et(a)), caseTM(it[3], et(b))]; }),
    boutons: '<button class="btn discret" data-tm-lancer="' + B.id + '"' + (MODE_TEST || M.b[B.id] > 0 ? '' : ' disabled') + '>Lancer</button><button class="btn kamas" data-tm-fab="' + B.id + '"' + (peutBallon(B) ? '' : ' disabled') + '>Fabriquer</button>' })).join('');
  ouvrirModale('tour-meteo', entete('La tour météo') + '<p class="hdv-aide">' + (encours.length ? 'En ce moment : ' + encours.join(', ') + '.' : 'Aucun ballon en cours.') + ' Un ballon dure 30 min ; un deuxième du même genre ajoute 30 min. Le nuageux arrête le soleil, et l\'inverse.' + (MODE_TEST ? ' Mode test : tout est libre.' : '') + '</p>' +
    energie + '<div class="hdv-section">Les ballons</div>' + ballons);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-tm-fab],[data-tm-lancer]'); if (!b || !meteoIci()) return;
  if (b.dataset.tmFab) fabriquerBallon(b.dataset.tmFab); else { const id = b.dataset.tmLancer; fermerModale(); lancerBallon(id); rendreHaut(); return; }
  rendreHaut(); sauver(); ouvrirTourMeteo(); });
