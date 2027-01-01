'use strict';
/* L'ECHOPPE DE PEPITO (22/12/2026, « ameliore visuellement la boutique de pepito, la c'est vraiment affreux, faut un truc cool qui donne envie d'acheter », Mathieu) : la boutique
   (29zzzj, 29zzzn, 29zzzo) refaite en vraie echoppe, memes prix, memes achats. Sur sa partie seulement (passIci), comme le reste de la boutique.
   - l'auvent raye, l'enseigne, Pepito qui commente ce qu'on regarde, la bourse (kamas et pepites) ;
   - a gauche, la scene : ton perso ESSAIE le skin choisi en 3D (la cape de dos), la deco tourne sur son socle, ou Pepito et ses pepites ; dessous, le prix et le bouton ;
   - a droite, les etageres : le coup de coeur du jour, les articles par rayon avec ce qu'on a deja, puis ce qui se gagne avec les succes. */
const ECH = { sel: { skins: null, decos: null }, essai: null, vu: null, fete: 0, y: {} };
BOUT.onglet = 'skins'; ONGLETS_BOUT.splice(0, ONGLETS_BOUT.length, ['skins', 'Skins'], ['decos', 'Décos'], ['pepites', 'Pépites']);
const ECH_ICO = { skins: 'assets/icones/skin-appcouronne.webp', decos: 'assets/icones/int-tresor.webp', pepites: 'assets/icones/pepite.webp' }; /* (les potions, les passes et les packs : 29zzzs, ECH_PLUS) */
const ECH_RAYONS = [['Tapis', ['tapis_rond', 'tapis_orange', 'tapis_bleu', 'tapis_rouge']], ['Meubles', ['chaise', 'chaise_bleue', 'table', 'fauteuil', 'table_carte', 'table_banquet']], ['Sur les murs et dans les coins', ['banniere_orange', 'banniere_bleue', 'banniere_verte', 'lanterne_mur', 'plante', 'tonneau_deco', 'foin_deco', 'colonne']], ['La réserve de Pépito', ['candelabre', 'vasque', 'lustre', 'armure', 'tresor']]];
/* ce que Pepito en dit */
const ECH_MOTS = { apptoque: 'Avec ça, même tes Fraises t\'appelleront chef.', apptofu: 'Il est vivant ? Je préfère ne pas répondre.', apppirate: 'Parfait pour réclamer ses kamas en criant.', apphaut: 'La grande classe, même les pieds dans la boue.', appsorcier: 'Il ne donne aucun pouvoir. Mais personne n\'est obligé de le savoir.', appcouronne: 'De l\'or, des pierres… je ne la vends qu\'à regret.',
  capeplumes: 'Aucun Tofu n\'a été maltraité. Enfin, je crois.', capepirate: 'Hisse-la, et les Wabbits rendront les Cawottes.', capegivre: 'Elle ne fond pas, je l\'ai testée près de ma visière.', capenuit: 'J\'ai compté les étoiles : il y en a pour ton argent.', caperoyale: 'Avec la couronne, on te fera la révérence.', appbandeau: 'De la soie, du fil d\'or, et tes cheveux respirent.', capesoie: 'Elle traîne presque par terre. C\'est fait exprès, paraît-il.',
  appflammes: 'Celle-là, je ne peux pas la vendre. Elle se mérite.', apppepito: 'Mon chapeau ! Trouve tous les secrets et il est à toi.', appbob: 'Les poissons adorent. Les autres, moins.', appaureole: 'Réservée à ceux qui tombent et se relèvent.', capefeu: 'Elle chauffe un peu. C\'est normal.',
  tresor: 'Ma table préférée. Regarde comme ça brille.', armure: 'Elle monte la garde sans jamais demander de salaire.', lustre: 'Attention à la tête.', vasque: 'Garantie sans incendie. Presque.', candelabre: 'Pour dîner aux chandelles avec ton gardien.', table_banquet: 'Il ne manque que les invités, et le repas.', fauteuil: 'Après une vague, tu me diras merci.', foin_deco: 'Deux mille kamas pour du foin. J\'adore ce métier.' };
const ECH_HASARD = ['Celui-là part vite, je dis ça, je dis rien.', 'Très bon choix. Tous mes choix sont très bons.', 'Ta grange va faire des jaloux.', 'Touche avec les yeux… ou achète.'];

/* ---------- la scene en 3D ---------- */
const VERSION_BOUTIQUE = '20261222c';
const EC3 = { r: null, sc: null, cam: null, can: null, a: 0, t: 0, libre: false, quoi: '', g: null, cadre: null };
function ec3Pret() {
  if (EC3.r) return; const can = EC3.can = document.createElement('canvas'); can.className = 'ec-canvas'; EC3.r = new T.WebGLRenderer({ canvas: can, alpha: true, antialias: true }); EC3.r.setClearColor(0x000000, 0); EC3.r.outputEncoding = rendu.outputEncoding; EC3.r.toneMapping = rendu.toneMapping; EC3.r.toneMappingExposure = rendu.toneMappingExposure;
  EC3.sc = new T.Scene(); EC3.sc.add(new T.HemisphereLight('#fff6e0', '#8aa6c0', 0.5)); const d = new T.DirectionalLight('#ffe9c4', 0.75); d.position.set(-6, 9, 9); EC3.sc.add(d); /* (les lumieres de la ferme, 08-scene.js) */ EC3.cam = new T.PerspectiveCamera(24, 1, 0.05, 200);
  const S = EC3.socle = new T.Group(), rond = (r1, r2, h, y, c) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 40), new T.MeshToonMaterial({ color: c, gradientMap: grad })); m.position.y = y; const k = new T.Mesh(geoContour(m.geometry), contourMat(0.012)); m.add(k); S.add(m); };
  rond(1, 1.04, 0.1, -0.05, '#b3362c'); rond(1.08, 1.12, 0.07, -0.135, '#e0a02c'); rond(1.04, 1.16, 0.16, -0.25, '#7a4421'); EC3.sc.add(S);
  can.addEventListener('pointerdown', (e) => { e.preventDefault(); try { can.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } let x0 = e.clientX; EC3.libre = true; const b = (ev) => { EC3.a += (ev.clientX - x0) * 0.014; x0 = ev.clientX; }, f = () => { can.removeEventListener('pointermove', b); can.removeEventListener('pointerup', f); can.removeEventListener('pointercancel', f); }; can.addEventListener('pointermove', b); can.addEventListener('pointerup', f); can.addEventListener('pointercancel', f); });
}
function ec3Fermer() { ECH.essai = null; if (!EC3.r) return; if (EC3.g) EC3.sc.remove(EC3.g); EC3.r.dispose(); EC3.r.forceContextLoss(); EC3.can.remove(); Object.assign(EC3, { r: null, sc: null, cam: null, can: null, socle: null, g: null, cadre: null, quoi: '', marchand: null, feu: null, vit: false }); }
/* l'encombrement : les os pour un perso (la boite d'une peau animee ne veut rien dire), la boite pour le reste */
function ec3Cadre(G, perso) {
  let y0 = 1e9, y1 = -1e9, rx = 0; const v = new T.Vector3();
  if (perso) { G.traverse((o) => { if (o.isBone) { o.getWorldPosition(v); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); rx = Math.max(rx, Math.hypot(v.x, v.z)); } }); const h = y1 - y0; y1 += h * 0.17; return { y0, y1, rx: rx + h * 0.12, pied: h * 0.42 }; } /* (la place d'une grande coiffe, toujours la meme : le perso ne change pas de taille d'un skin a l'autre) */
  const b = new T.Box3().setFromObject(G); y0 = b.min.y; y1 = b.max.y; rx = Math.hypot(Math.max(-b.min.x, b.max.x), Math.max(-b.min.z, b.max.z)); return { y0, y1, rx, pied: rx * 0.95 };
}
function ec3Montrer(quoi) { /* 'perso', 'pepito' ou 'deco:<id>' */
  if (EC3.quoi === quoi) return; if (EC3.g) EC3.sc.remove(EC3.g); Object.assign(EC3, { quoi, g: null, cadre: null, marchand: null, feu: null, libre: false, t: 0 }); if (quoi === 'perso') return;
  if (quoi === 'pepito') { assurerPepito('marchand').then(() => { if (EC3.quoi !== quoi || !EC3.sc) return; const s = new T.Group(), garde = pepitoBout; try { construirePepito(s, [0, 0, 0]); EC3.marchand = pepitoBout; } finally { pepitoBout = garde; } EC3.g = s; EC3.sc.add(s); s.updateMatrixWorld(true); if (EC3.marchand.leve) EC3.marchand.brasD.rotation.x = EC3.marchand.leve; EC3.cadre = ec3Cadre(s); }); return; }
  const obj = quoi.startsWith('obj:'), id = obj ? quoi.slice(4) : quoi.slice(5); (obj ? chargerObjBoutique(id) : chargerDeco2(id)).then((M) => { if (EC3.quoi !== quoi || !EC3.sc) return; const g = new T.Group(), m = M.clone(true); g.add(m); m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m); m.position.x -= (b.min.x + b.max.x) / 2; m.position.z -= (b.min.z + b.max.z) / 2; g.updateMatrixWorld(true); EC3.cadre = ec3Cadre(g); EC3.genre = obj ? 'sol' : intGenre(id);
    const lu = !obj && INT_LUEUR[id], fe = !obj && INT_FEU[id]; if (lu) { const s = new T.Sprite(new T.SpriteMaterial({ map: texLueurInt(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.7 })); s.position.y = lu[0]; s.scale.setScalar(lu[1]); s.renderOrder = 6; g.add(s); }
    if (fe) { const f = EC3.feu = new T.Mesh(GEO_PLAN, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uS: { value: 1.7 } }, vertexShader: FEU_VS, fragmentShader: FEU_FS, transparent: true, depthWrite: false, side: T.DoubleSide })); f.scale.set(fe[1] * 0.85, fe[1], 1); f.position.y = fe[0] + fe[1] * 0.42; f.renderOrder = 6; g.add(f); EC3.cadre.y1 = Math.max(EC3.cadre.y1, fe[0] + fe[1] * 0.85); }
    EC3.g = g; EC3.sc.add(g); }).catch(() => {});
}
function ec3Image(dt) {
  const can = EC3.can, W = can.clientWidth, H = can.clientHeight; if (!W || !H) return; const pr = Math.min(2, window.devicePixelRatio || 1); if (EC3.w !== W || EC3.h !== H || !EC3.pose) { EC3.w = W; EC3.h = H; EC3.pose = true; EC3.r.setPixelRatio(pr); EC3.r.setSize(W, H, false); EC3.cam.aspect = W / H; EC3.cam.updateProjectionMatrix(); }
  const perso = EC3.quoi === 'perso', G = perso ? cpPersoEnJeu() : EC3.g; EC3.t += dt; if (!G) { EC3.socle.visible = false; EC3.r.render(EC3.sc, EC3.cam); return; }
  const mur = EC3.quoi.startsWith('deco:') && (EC3.genre === 'mur' || EC3.genre === 'plafond'), plat = EC3.quoi.startsWith('deco:') && EC3.genre === 'tapis', dos = ECH.essai && ECH.essai.cape;
  if (!EC3.libre) EC3.a = EC3.quoi === 'pepito' ? 0.25 + Math.sin(EC3.t * 0.6) * 0.3 : mur && EC3.genre === 'mur' ? Math.sin(EC3.t * 0.8) * 0.6 : plat ? 0.5 + EC3.t * 0.35 : perso ? (dos ? Math.PI * 0.86 : 0.1) + Math.sin(EC3.t * 0.75) * 0.75 : EC3.quoi.startsWith('obj:') ? 0.15 + Math.sin(EC3.t * 0.7) * 0.7 : EC3.t * 0.55;
  const tour = ECH.fete > 0 ? (1 - Math.pow(ECH.fete, 2)) * Math.PI * 2 : 0; ECH.fete = Math.max(0, ECH.fete - dt * 1.1);
  const par = G.parent, pos = G.position.clone(), ry = G.rotation.y, caches = []; if (perso) { if (dos) G.traverse((o) => { if (o.visible && /(epee|arc|fouet|arme|pelle).*dos|piece-canon/i.test(o.name || '')) { o.visible = false; caches.push(o); } }); /* (l'arme rangee dans le dos cacherait la cape qu'on essaie) */ EC3.sc.add(G); G.position.set(0, 0, 0); G.rotation.y = 0; G.updateMatrixWorld(true); if (!EC3.cadre || EC3.cadre.g !== G) { EC3.cadre = ec3Cadre(G, true); EC3.cadre.g = G; } }
  try { const K = EC3.cadre; G.rotation.y = EC3.a + tour; if (EC3.feu) { EC3.feu.rotation.y = -G.rotation.y; EC3.feu.material.uniforms.uT.value = EC3.t; } G.updateMatrixWorld(true);
    if (EC3.marchand) { const garde = pepitoBout; pepitoBout = EC3.marchand; try { animerPepito(dt); } finally { pepitoBout = garde; } }
    const S = EC3.socle, p = K.pied; S.visible = !mur; S.scale.set(p, Math.max(p, (K.y1 - K.y0) * 0.35), p); S.position.y = K.y0;
    const bas = mur ? K.y0 : K.y0 - 0.34 * S.scale.y, h = (K.y1 - bas) * 1.1, inc = plat ? 0.95 : 0.16, t12 = Math.tan(12 * Math.PI / 180), f = Math.min(0.92, (H - (H > 300 ? 92 : 56)) / H), /* (la bulle de Pepito garde sa place en haut) */ c = new T.Vector3(0, 0, 0), l = Math.max(K.rx, mur ? 0 : p * 1.16), hv = (h * Math.cos(inc) + 2 * l * Math.sin(inc)) / f, d = Math.max(hv / (2 * t12), 2 * l * 1.08 / (2 * t12 * EC3.cam.aspect)) + l * 0.4;
    c.y = (K.y1 + bas) / 2 + (1 - f) / 2 * 2 * t12 * d * 0.98 / Math.cos(inc); if (plat) c.y = (K.y1 + bas) / 2 + (1 - f) * t12 * d * 0.6;
    EC3.cam.position.copy(c).add(new T.Vector3(0, Math.sin(inc), Math.cos(inc)).multiplyScalar(d)); EC3.cam.lookAt(c); EC3.r.render(EC3.sc, EC3.cam);
  } finally { caches.forEach((o) => { o.visible = true; }); if (perso) { EC3.sc.remove(G); if (par) par.add(G); G.position.copy(pos); G.rotation.y = ry; G.updateMatrixWorld(true); } }
}
function ec3Tourner() { if (EC3.vit) return; EC3.vit = true; let t0 = performance.now(); const tic = (t) => { if (!EC3.r || !EC3.can.isConnected || modaleOuverte !== 'boutique') { EC3.vit = false; if (modaleOuverte !== 'boutique') ec3Fermer(); return; } requestAnimationFrame(tic); if (t - t0 < 30) return; /* (30 images par seconde suffisent) */ const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; try { ec3Image(dt); } catch (e) { if (!EC3.dit) { EC3.dit = 1; console.warn('echoppe', e); } } }; requestAnimationFrame(tic); }
/* l'essayage : le perso porte le skin choisi tant que la boutique est ouverte (rien n'est enregistre, les autres joueurs ne le voient pas) */
['Coiffe', 'Cape'].forEach((n) => { const f0 = window['apparat' + n], emp = n.toLowerCase(); window['apparat' + n] = function () { return (ECH.essai && modaleOuverte === 'boutique' && ECH.essai[emp]) || (f0 ? f0.apply(this, arguments) : ''); }; });

/* ---------- les articles ---------- */
const echPlus = (o) => (typeof ECH_PLUS !== 'undefined' && ECH_PLUS[o]) || null;
const echArt = (o, k) => { if (echPlus(o)) return echPlus(o).art(k); if (o === 'skins') { const s = SKINS[k]; return { k, nom: s[0], ico: skinIcone(k), kamas: s[2], pep: s[3], suc: s[4], a: (S_.apparats || {})[k] ? 1 : 0, emp: s[1], quoi: 'Skin de ' + s[1] }; }
  const I = INT_BOUTIQUE[k]; return { k, nom: I[0], ico: intIcone(k), kamas: I[1], pep: I[2], a: (S_.decosInt || {})[k] || 0, quoi: { mur: 'Déco de mur', plafond: 'Déco de plafond', tapis: 'Déco de sol', sol: 'Déco à poser' }[intGenre(k)] }; };
const echPrix = (A) => (A.eur ? A.eur : A.pep ? A.pep + ' ' + PEPITE : fmt(A.kamas) + ' ' + KAMA), echRang = (A) => (A.suc != null ? 'succes' : A.pep >= 250 || A.k === 'tresor' ? 'royal' : A.pep ? 'pepite' : 'kamas');
const echCoeur = (o) => { const L = o === 'skins' ? Object.keys(SKINS).filter((k) => SKINS[k][4] == null) : Object.keys(INT_BOUTIQUE).filter((k) => INT_BOUTIQUE[k][2] || INT_BOUTIQUE[k][1] >= 15000), j = Math.floor(secReel() / 86400) * 7;
  for (let i = 0; i < L.length; i++) { const k = L[(j + i) % L.length]; if (o !== 'skins' || !(S_.apparats || {})[k]) return k; } return null; }; /* (le meme toute la journee ; deja a toi : le suivant) */
function echCarte(o, k) { const A = echArt(o, k), sel = ECH.sel[o] === k; return '<button type="button" class="ec-art ' + echRang(A) + (sel ? ' choisi' : '') + (A.a ? ' eu' : '') + '" data-ec="' + k + '" aria-pressed="' + sel + '"><span class="ec-plateau"><img src="' + A.ico + '" alt="" loading="lazy">' + (A.suc != null && !A.a ? '<img class="ec-cadenas" src="assets/icones/cadenas.png" alt="">' : '') + (A.a && o !== 'skins' ? '<i class="ec-nb">×' + A.a + '</i>' : '') + '</span><b>' + A.nom + '</b>' +
  (A.a && o === 'skins' ? '<span class="ec-prix eu">à toi</span>' : A.paye && !A.a ? '<span class="ec-prix eu">déjà payé</span>' : A.suc != null ? '<span class="ec-prix suc">' + SUCCES_LISTES[A.suc].nom + '</span>' : '<span class="ec-prix">' + echPrix(A) + '</span>') + '</button>'; }
const echRayon = (o, nom, L, note) => '<h3 class="ec-planche"><span>' + nom + '</span>' + (note ? '<small>' + note + '</small>' : '') + '</h3><div class="ec-grille">' + L.map((k) => echCarte(o, k)).join('') + '</div>';
function echAlaUne(o) { const k = echCoeur(o); if (!k) return ''; const A = echArt(o, k), sel = ECH.sel[o] === k; return '<button type="button" class="ec-une' + (sel ? ' choisi' : '') + '" data-ec="' + k + '" aria-pressed="' + sel + '"><i class="ec-rayons-soleil"></i><img src="' + A.ico + '" alt=""><span><small>Coup de cœur de Pépito</small><b>' + A.nom + '</b><em>' + A.quoi + '</em></span><span class="ec-prix">' + echPrix(A) + '</span></button>'; }
function echEtageres(o) {
  if (echPlus(o)) return echPlus(o).etageres();
  if (o === 'skins') { const K = Object.keys(SKINS), A = S_.apparats || {}, V = (emp) => K.filter((k) => SKINS[k][4] == null && SKINS[k][1] === emp), S = K.filter((k) => SKINS[k][4] != null), n = (L) => L.filter((k) => A[k]).length + ' sur ' + L.length + ' à toi'; return echAlaUne(o) + echRayon(o, 'Coiffes', V('coiffe'), n(V('coiffe'))) + echRayon(o, 'Capes', V('cape'), n(V('cape'))) + echRayon(o, 'À gagner avec les succès', S, n(S)); }
  return echAlaUne(o) + ECH_RAYONS.map(([n, L]) => echRayon(o, n, L)).join('');
}
/* sous la scene : le nom, et ce qu'on peut faire */
function echAction(o) {
  if (echPlus(o)) return echPlus(o).action(ECH.sel[o]);
  const manque = (a, b, ico, pep) => '<div class="ec-manque"><span>Il te manque <b>' + fmt(b - a) + '</b> ' + ico + '</span><i><u style="width:' + Math.max(3, Math.min(100, a / b * 100)) + '%"></u></i>' + (pep ? '<button type="button" class="ec-lien" data-bt-onglet="pepites">Comment en gagner ?</button>' : '') + '</div>';
  const A = echArt(o, ECH.sel[o]), t = '<b class="ec-nom">' + A.nom + '</b><small>' + (o === 'skins' ? A.quoi + (A.pep ? ', pour tous tes persos' : ' : tu gardes tes stats') : A.quoi + (A.a ? ', tu en as ' + A.a : A.pep ? ', pour tous tes persos' : '')) + '</small>';
  if (o === 'skins' && A.a) { const p = apparatPorte(A.emp) === A.k; return t + '<button type="button" class="ec-acheter porter" data-ec-porter="' + A.k + '">' + (p ? 'Le retirer' : 'Le porter') + '</button>'; }
  if (A.suc != null) return t + '<div class="ec-manque"><span>Termine la liste de succès « <b>' + SUCCES_LISTES[A.suc].nom + '</b> » pour le gagner.</span></div>';
  const ai = A.pep ? ogr().n : S_.kamas, px = A.pep || A.kamas; return t + (ai >= px ? '<button type="button" class="ec-acheter" data-bt-' + (o === 'skins' ? 'skin' : 'deco') + '="' + A.k + '">Acheter<span>' + echPrix(A) + '</span></button>' : manque(ai, px, A.pep ? PEPITE : KAMA, !!A.pep));
}
const echMot = (o) => { const k = ECH.sel[o]; if (echPlus(o)) return echPlus(o).mot(k); return ECH_MOTS[k] || ECH_HASARD[[...String(k)].reduce((a, c) => a + c.charCodeAt(0), 0) % ECH_HASARD.length]; };
const echBourse = () => '<span class="ec-solde">' + KAMA + '<b>' + fmt(S_.kamas) + '</b></span><button type="button" class="ec-solde pep" data-bt-onglet="pepites" aria-label="Gagner des pépites d\'or">' + PEPITE + '<b>' + fmt(ogr().n) + '</b></button>';

/* ---------- l'ecran ---------- */
ouvrirBoutique = function () {
  if (!passIci()) return; const o = BOUT.onglet, c0 = $('carte'), ici = modaleOuverte === 'boutique' && c0.querySelector('.ec-etageres'), y = ici && ECH.vu === o ? ici.scrollTop : 0; ECH.vu = o;
  if (!ECH.sel[o]) ECH.sel[o] = echPlus(o) ? echPlus(o).defaut : echCoeur(o) || Object.keys(o === 'skins' ? SKINS : INT_BOUTIQUE)[0];
  const A = echArt(o, ECH.sel[o]), cle = o + ':' + A.k, n = A.achats != null ? A.achats : A.a, achete = ici && ECH.cle === cle && n > ECH.n; ECH.cle = cle; ECH.n = n;
  if (EC3.can) EC3.can.remove(); /* (gardee d'un affichage a l'autre) */
  ouvrirModale('boutique', '<div class="ec-auvent" aria-hidden="true"></div><header class="ec-haut"><h2 class="ec-enseigne">Boutique de Pépito</h2><div class="ec-bourse">' + echBourse() + '</div><button type="button" class="ec-fermer" data-fermer aria-label="Fermer">✕</button></header>' +
    '<div class="ec-corps"><section class="ec-gauche"><div class="ec-scene"><div class="ec-parole"><img src="assets/icones/pepito-marchand.webp?v=20261222" alt=""><p></p></div><span class="ec-tourne">↔ glisse pour tourner</span></div><div class="ec-action">' + echAction(o) + '</div></section>' +
    '<section class="ec-droite"><nav class="ec-onglets">' + ONGLETS_BOUT.map(([k, nom]) => '<button type="button" class="' + (k === o ? 'on' : '') + '" data-bt-onglet="' + k + '" aria-pressed="' + (k === o) + '"><img src="' + ECH_ICO[k] + '" alt="">' + nom + '</button>').join('') + '</nav><div class="ec-etageres" data-o="' + o + '">' + echEtageres(o) + '</div></section></div>');
  const c = $('carte'); c.classList.add('echoppe'); c.classList.remove('grange'); c.querySelector('.ec-etageres').scrollTop = y; c.querySelector('.ec-parole p').textContent = echMot(o); echScene(); if (achete) echFete();
};
/* les objets de la boutique, modeles dans Blender (blender/boutique) : un petit fichier par objet, charge quand on le regarde */
const A3 = (o, k) => (o === 'potions' ? 'potion-' + k : o === 'pepites' ? 'pack-' + k : k === 'combat' ? 'passe-combat' : k), OBJ3 = {};
const chargerObjBoutique = (n) => (OBJ3[n] = OBJ3[n] || chargerGlb('assets/modeles/jeu/boutique/' + n + '.glb?v=' + VERSION_BOUTIQUE).then((G) => { habillerDeco2(G); G.traverse((m) => { if (m.isMesh && /^verre/.test(m.name)) m.material.opacity = 0.34; }); return G; }).catch((e) => { delete OBJ3[n]; throw e; }));
function echScene() { /* ce que la scene montre */
  const o = BOUT.onglet, h = $('carte').querySelector('.ec-scene'); if (!h) return; ec3Pret(); h.insertBefore(EC3.can, h.firstChild); EC3.pose = false; const k = ECH.sel[o], av = JSON.stringify(ECH.essai);
  ECH.essai = o === 'skins' ? { [SKINS[k][1]]: k } : null; if (JSON.stringify(ECH.essai) !== av) { EC3.libre = false; EC3.t = 0; } h.dataset.quoi = o; ec3Montrer(o === 'skins' ? 'perso' : o === 'decos' ? 'deco:' + k : 'obj:' + A3(o, k)); ec3Tourner();
}
/* on touche un article : la scene, le mot de Pepito et le prix changent, les etageres ne bougent pas */
function echChoisir(k) { const o = BOUT.onglet, c = $('carte'); ECH.sel[o] = k; const A = echArt(o, k); ECH.cle = o + ':' + k; ECH.n = A.achats != null ? A.achats : A.a; c.querySelectorAll('[data-ec]').forEach((b) => { const s = b.dataset.ec === k; b.classList.toggle('choisi', s); b.setAttribute('aria-pressed', s); }); c.querySelector('.ec-action').innerHTML = echAction(o); const p = c.querySelector('.ec-parole p'); p.textContent = echMot(o); p.parentElement.classList.remove('dit'); void p.offsetWidth; p.parentElement.classList.add('dit'); echScene(); }
/* achete : un tour sur le socle, une pluie de pepites, le tampon */
function echFete() { ECH.fete = 1; const h = $('carte').querySelector('.ec-scene'); if (!h) return; const f = document.createElement('div'); f.className = 'ec-fete'; f.innerHTML = '<strong>À toi !</strong>' + Array.from({ length: 16 }, (_, i) => '<img src="assets/icones/pepite.webp" alt="" style="left:' + (4 + (i * 37) % 92) + '%;animation-delay:' + (i % 6) * 0.08 + 's;width:' + (16 + (i * 7) % 14) + 'px">').join(''); h.appendChild(f); setTimeout(() => f.remove(), 1900); }
/* un achat se confirme (29/12/2026 : 200 000 kamas partaient au premier clic) : le bouton demande « Tu confirmes ? » pendant quatre secondes, le deuxieme clic achete */
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('.ec-acheter[data-bt-skin],.ec-acheter[data-bt-deco],.ec-acheter[data-gev^="acheter-"]:not(.porter)') : null; if (!b || modaleOuverte !== 'boutique' || b.dataset.sur) return; e.stopImmediatePropagation(); e.preventDefault();
  const t = b.firstChild, av = t.nodeValue; b.dataset.sur = '1'; t.nodeValue = 'Tu confirmes ?'; b.classList.add('sur'); son('clic'); setTimeout(() => { if (!b.isConnected) return; delete b.dataset.sur; t.nodeValue = av; b.classList.remove('sur'); }, 4000); }, true);
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-ec],[data-ec-porter]') : null; if (!b || modaleOuverte !== 'boutique') return; e.stopPropagation();
  if (b.dataset.ec) { if (ECH.sel[BOUT.onglet] !== b.dataset.ec) { son('clic'); echChoisir(b.dataset.ec); } return; }
  if (typeof combat !== 'undefined' && combat) { toast('Change ton skin hors combat.', 'alerte'); return; } const k = b.dataset.ecPorter, emp = SKINS[k][1], p = apparatPorte(emp) === k; porterApparat(emp, p ? null : k); son('clic'); toast(p ? SKINS[k][0] + ' : retiré.' : SKINS[k][0] + ' : porté. Il se change aussi dans ta fiche.', 'or'); ouvrirBoutique(); });
{ const om = ouvrirModale; ouvrirModale = function (nom) { if (nom !== 'boutique') { $('carte').classList.remove('echoppe'); ECH.essai = null; } return om.apply(this, arguments); }; }
{ const fm = fermerModale; fermerModale = function () { ECH.essai = null; $('carte').classList.remove('echoppe'); return fm.apply(this, arguments); }; }
