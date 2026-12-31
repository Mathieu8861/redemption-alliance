'use strict';
/* LE PALIER 12 SUR LA FERME (23/12/2026, « pense a la nouvelle culture et tout ce qui gravite dans le fait de faire une nouvelle vague, les ameliorations », Mathieu) :
   - le Bolet-lanterne (niveau 110) : la recolte du palier, un champignon-lanterne refait le 29/12, une plante de nuit (nuit: true, comme la Noctiflore : a plein la nuit, deux fois moins vite le jour),
     XP 1 866 (le Lotus +20 %, comme le Lotus face a la Noctiflore) ; ses lames et ses pois luisent ;
   - l'Ail de cave (niveau 110) : le repas du palier, mange avant une vague : poisons et brulures -25 % (la suie, la cire et les fioles des rats) ;
   - le puits niveau 7, la roue a aubes (niveau 110, 400 000 kamas) : elle arrose les champs a 2 cases autour (24 cases au lieu de 8) et ils poussent 15 % plus
     vite ; arrosoir de 75, citerne de 70.
   Modeles : blender/cultures7.py, blender/puits7.py. A L'ESSAI, sur le compte de Mathieu et dans le mode test seulement (P12_LA) : pour les joueurs, ce fichier ne
   fait rien. Tous les chiffres sont un depart, a valider. */
const PUITS7 = { cout: 600000 /* (400 000 avant le 31/12/2026) */, niv: 110, eau: 75, citerne: 70, pousse: 1.15 };
const pousseRoue = (p) => (P12_LA && nivBat('nivPuits') >= 7 && irrigue(p) ? PUITS7.pousse : 1);
if (P12_LA) {
  const BOLET = { id: 'bolet_lanterne', nom: 'Bolet-lanterne', niv: 110, nuit: true, graine: 4500, temps: 205, rendement: 9, prix: 985, xp: 1866, couleur: '#e08a3a', tige: '#d9c08e', glb: 'cultures7', p12: true };
  const AIL = { id: 'ail_cave', nom: 'Ail de cave', niv: 110, graine: 5000, temps: 260, rendement: 3, prix: 240, xp: 480, couleur: '#a86bb0', tige: '#5f9a5c', glb: 'cultures7', p12: true, mange: { ail: 0.25, txt: 'poisons et brûlures -25 %' } };
  let prete = null;
  const activer = () => {
    if (prete) return prete;
    if (!CULTURES.includes(BOLET)) { /* (une seule fois, meme si le fichier des modeles doit etre recharge) */
    [BOLET, AIL].forEach((c) => { c.prix = +(c.prix * RENTA_RECOLTES).toFixed(2); PAR_ID[c.id] = c; });
    const i = CULTURES.findIndex((c) => c.id === 'courge_pluie'); CULTURES.splice(i >= 0 ? i + 1 : CULTURES.length, 0, BOLET, AIL); VENDABLES.push(BOLET, AIL);
    if (S_) { S_.cours = S_.cours || {}; [BOLET, AIL].forEach((c) => { if (!S_.cours[c.id]) S_.cours[c.id] = 1; }); }
    if (!BOOSTS_TEST.some((b) => b[0] === 'ail_cave')) BOOSTS_TEST.push(['ail_cave', 'repas', 'Ail de cave', 'poisons et brûlures -25 %']);
    }
    activerPuits7();
    return (prete = chargerGlb('assets/modeles/jeu/cultures7.glb?v=' + VERSION_MODELES).then((sc) => {
      versToon(sc, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT });
      [BOLET, AIL].forEach((c) => [0, 1, 2].forEach((k) => { const src = sc.getObjectByName('parcelle_' + c.id + '_' + k); if (!src) return;
        const g = src.clone(true); g.position.set(0, 0.02, 0); g.rotation.set(0, 0, 0); MODELES[c.id + k] = fusionner(g, { parNom: true }); }));
      if (S_) S_.cases.filter((p) => p.type === 'champ' && (p.c === 'bolet_lanterne' || p.c === 'ail_cave')).forEach((p) => rendreCase(p.id));
    }).catch((e) => { console.error('cultures du palier 12 :', e); prete = null; }));
  };
  /* LA NUIT, LES BOLETS MURS ECLAIRENT (29/12/2026, « il faudrait refaire les bolets », Mathieu) : une lueur chaude par champ (un seul dessin pour tous), et le voile de la nuit se leve un peu autour d'eux, comme pour les Noctiflores */
  let lueurB = null, boletsMurs = [], relu = 0; const lueursP12F = majLueursLys;
  majLueursLys = function (k) { lueursP12F.apply(this, arguments); if (!MODELES.bolet_lanterne2 || !S_) return; const now = performance.now();
    if (now - relu > 1500) { relu = now; const d = duree(BOLET), L = k > 0.01 ? S_.cases.filter((c) => c.type === 'champ' && c.c === BOLET.id && c.pousse >= d) : [], cle = L.map((c) => c.id).join(',');
      if (lueurB ? lueurB.userData.cle !== cle : L.length) { if (lueurB) { scene.remove(lueurB); lueurB.geometry.dispose(); }
        const V = []; boletsMurs = L.map((c) => { const q = posCase(c); V.push(q.x, q.y + 0.5, q.z); return new T.Vector3(q.x, q.y + 0.4, q.z); });
        const map = lueurB ? lueurB.material.map : texCanvas(64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,196,84,0.85)'); r.addColorStop(0.35, 'rgba(255,138,36,0.34)'); r.addColorStop(1, 'rgba(255,110,20,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); lueurB = new T.Points(G, lueurB ? lueurB.material : new T.PointsMaterial({ map, transparent: true, opacity: 0, depthWrite: false, depthTest: false, sizeAttenuation: false, blending: T.AdditiveBlending })); lueurB.userData.cle = cle; lueurB.renderOrder = 6; lueurB.raycast = () => {}; scene.add(lueurB); } }
    if (lueurB) { lueurB.visible = k > 0.01 && boletsMurs.length > 0; lueurB.material.opacity = 0.36 * k; lueurB.material.size = 2.7 * innerHeight * camera.zoom / (camera.top - camera.bottom); } };
  const trousP12F = trousBatiments; trousBatiments = function (N) { const R = trousP12F.apply(this, arguments); if (N !== NUIT_J || !lueurB || !lueurB.visible) return R; const W = innerWidth, H = innerHeight, p = new T.Vector3(), r = 1.6 * H * camera.zoom / (camera.top - camera.bottom);
    boletsMurs.forEach((c) => { p.copy(c).project(camera); const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H; if (p.z > 1 || x < -r || x > W + r || y < -r || y > H + r) return; R.push([x, y, r, 'rgba(0,0,0,.34) 0, rgba(0,0,0,.56) 45%, rgba(0,0,0,.86) 80%, #000 100%']); }); return R; };
  const entrerP12F = entrerModeTest; entrerModeTest = function () { const r = entrerP12F.apply(this, arguments); if (MODE_TEST) activer(); return r; };
  /* l'Ail mange avant la vague, ou pendant l'entracte : la resistance de cette vague */
  const caracsP12F = caracs; caracs = function () { const t = caracsP12F(); try { if (combat && combat.repasActifs && combat.repasActifs.ail_cave) t.resPoison = (t.resPoison || 0) + 100 * AIL.mange.ail; } catch (e) { /* (avant le premier combat) */ } return t; };
  const entracteP12F = mangerEntracte; mangerEntracte = function (id) { const r = entracteP12F.apply(this, arguments); if (id === 'ail_cave' && combat) combat.kPoison = null; return r; };

  /* ---------- LE PUITS NIVEAU 7 ---------- */
  let charge7 = null; const AXE7 = new T.Vector3(1.05, 0.86, 0.46); /* (le centre de la roue dans le modele, blender/puits7.py) */
  const charger7 = () => charge7 || (charge7 = chargerGlb('assets/modeles/jeu/puits7.glb?v=' + VERSION_MODELES).then((sc) => {
    versToon(sc, { normales: 0.01, sansContour: SC_BATI });
    const o = sc.getObjectByName('Puits1').clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), d = b.getSize(new T.Vector3());
    const P = sc.getObjectByName('Puits7'); eauDuPuits6(P);
    const moyeu = new T.Group(); moyeu.name = 'roueAubes'; moyeu.position.copy(AXE7); moyeu.userData.articule = true; moyeu.userData.roue7 = true; /* (articule : la fusion laisse la roue entiere, elle tourne) */
    P.updateMatrixWorld(true); [...P.children].filter((m) => m.isMesh && /^RA/.test(m.name)).forEach((m) => { m.position.sub(AXE7); moyeu.add(m); }); P.add(moyeu); P.name = 'Puits6'; /* (le nom que lit gabaritPuits6) */
    MODELES.puits7 = gabaritPuits6(sc, 1.75 / Math.max(d.x, d.z), b.getCenter(new T.Vector3()));
    if (S_ && nivBat('nivPuits') >= 7) construireBatiments();
  }).catch((e) => { console.error('puits niveau 7 :', e); charge7 = null; }));
  const activerPuits7 = () => {
    const a = AMELIOS.find((x) => x.id === 'nivPuits'); if (!a || a.couts.length !== 5) return;
    a.couts.push(PUITS7.cout); a.nivs.push(PUITS7.niv);
    a.desc += ' Niveau 7 : la roue à aubes, citerne de ' + PUITS7.citerne + ', arrosoir de ' + PUITS7.eau + ', les champs à deux cases du puits toujours arrosés, et ils poussent 15 % plus vite.';
    PALIERS_BAT.nivPuits.push('La roue à aubes : citerne de ' + PUITS7.citerne + ', arrosoir de ' + PUITS7.eau + ', et ses canaux arrosent les champs à deux cases du puits, qui poussent 15 % plus vite.');
    const G = GAINS.nivPuits; G.looks.push('la roue à aubes'); G.stats[0][2].push(PUITS7.eau); G.stats[1][2].push(PUITS7.citerne); G.neufs[6] = [['eau', 'Les champs à deux cases du puits sont toujours arrosés'], ['eau', 'Ces champs poussent 15 % plus vite']];
    charger7();
  };
  const amelio7 = ACTIONS.amelio; ACTIONS.amelio = function (id) { const avant = id === 'nivPuits' ? nivBat('nivPuits') : 0, r = amelio7.apply(this, arguments);
    if (id === 'nivPuits' && avant === 6 && nivBat('nivPuits') === 7) { irriguer(); setTimeout(() => toast('La roue à aubes tourne : ses canaux arrosent les champs à deux cases du puits, et ils poussent 15 % plus vite.', 'or'), 1600); } return r; };
  /* la roue tourne, au rythme de l'eau (arretee quand le puits est en ruine) */
  let ROUES7 = []; const constr7 = construireBatiments; construireBatiments = function () { const r = constr7.apply(this, arguments); ROUES7 = []; if (nivBat('nivPuits') >= 7) scene.traverse((o) => { if (o.userData && o.userData.roue7) ROUES7.push(o); }); return r; };
  const part7 = majParticules; majParticules = function (dt) { const r = part7.apply(this, arguments); if (ROUES7.length && lieu === 'ferme' && !combat && !enRuine('puits')) ROUES7.forEach((o) => { if (o.parent) o.rotation.x += dt * 0.9; }); return r; };
  if (SORTIE_P12) activer(); /* (la sortie : avant le chargement de la partie ; en dernier, le puits niveau 7 se declare plus haut) */
}
