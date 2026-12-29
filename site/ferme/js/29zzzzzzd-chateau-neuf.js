'use strict';
/* LE CHATEAU REFAIT (29/12/2026, « le chateau il fait tache maintenant, il est pas beau », Mathieu, une fois l'ile et le ciel refaits) : la pierre creme du bord de l'ile, les tuiles orange et les colombages de nos maisons, des
   bannieres bleues a l'epi d'or. Meme place, meme porte, memes hauteurs d'armes que l'ancien (Y_DONJON, COIN_CHATEAU, Y_TOURS_CHATEAU, js/11) ; les tours d'angle n'ont plus de tourelle : les grandes arbaletes y tournent librement.
   Modele : blender/skins-chateau/classique.py (couleurs par sommet, aucune image), assets/modeles/jeu/chateau-<cle>.glb. Les chateaux de la boutique suivront le meme chemin : il suffira de changer la cle (chateauVoulu).
   Sur le compte de Mathieu seulement ; ?chateau2=0 : l'ancien. */
const CHATEAU2 = P12_ICI && !/[?&]chateau2=0/.test(location.search), CHATEAUX = { v: '20261229a', charge: {} };
if (CHATEAU2) {
  const chateauVoulu = () => (CHATEAUX.pose ? CHATEAUX.pose() : 'classique'); /* (celui de la boutique, plus bas) */
  CHATEAUX.charger = (cle) => (CHATEAUX.charge[cle] = CHATEAUX.charge[cle] || chargerGlb('assets/modeles/jeu/chateau-' + cle + '.glb?v=' + CHATEAUX.v).then((G) => {
    const g = new T.Group(); G.updateMatrixWorld(true);
    G.traverse((m) => { if (!m.isMesh) return; const luit = /^feu|^eau/.test(m.name), n = m.geometry.attributes.normal;
      if (n && n.isInterleavedBufferAttribute) { const q = n.normalized ? 127 : 1, A = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { A[3 * i] = n.getX(i) / q; A[3 * i + 1] = n.getY(i) / q; A[3 * i + 2] = n.getZ(i) / q; } m.geometry.setAttribute('normal', new T.BufferAttribute(A, 3)); }
      const co = m.geometry.attributes.color, P = co.itemSize, k = co.array instanceof Uint8Array ? 1 : co.array instanceof Uint16Array ? 1 / 257 : 255, C = new Uint8Array(co.count * 3); /* (trois octets par sommet : les lots de la ferme lisent les couleurs ainsi) */
      for (let i = 0; i < co.count; i++) for (let j = 0; j < 3; j++) C[3 * i + j] = Math.round(co.array[P * i + j] * k); m.geometry.setAttribute('color', new T.BufferAttribute(C, 3, true));
      const x = new T.Mesh(m.geometry, luit ? new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true }) : new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, vertexColors: true })); x.name = m.name; x.castShadow = !luit; x.receiveShadow = true; g.add(x); });
    const b = new T.Box3().setFromObject(g); g.userData.hauteur = b.max.y; g.userData.solY = 0; g.userData.cle = cle; return g; }));
  assurerChateau = function () {
    if (MODELES.grange6) return Promise.resolve(); if (chateauCharge) return chateauCharge;
    chateauCharge = CHATEAUX.charger(chateauVoulu()).then((g) => { MODELES.grange6 = g; if (S_ && S_.perso) construireBatiments(); }).catch((e) => { console.warn('Château', e); chateauCharge = null; });
    return chateauCharge; };
}
/* LA GROSSE ARBALETE DU TOIT (29/12/2026, « et l'arbalete liee a la grange / au chateau on la change pas aussi ? », Mathieu) : ses six niveaux redessines, un petit fichier par niveau (blender/arbaletes-chateau/n1.py a n6.py,
   assets/modeles/jeu/arbalete-toit-<n>.glb). construireArbalete (js/12) demande arbaleteToit(n) : le groupe pret a viser, ou null tant que le modele arrive (l'ancienne tient la place, puis on repose). Sans munition, le carreau disparait. */
const ARB_TOIT = { v: '20261229a', src: {}, charge: {}, rate: {}, ech: [0.56, 0.58, 0.6, 0.62, 0.66, 0.68] };
function arbaleteToit(n) {
  if (!CHATEAU2 || !n) return null; n = Math.max(1, Math.min(6, n)); const s = ARB_TOIT.src[n];
  if (!s) { if (!ARB_TOIT.rate[n] && !ARB_TOIT.charge[n]) ARB_TOIT.charge[n] = chargerGlb('assets/modeles/jeu/arbalete-toit-' + n + '.glb?v=' + ARB_TOIT.v).then((G) => {
      habillerButin(G); const b = new T.Box3().setFromObject(G); ARB_TOIT.src[n] = { G, z: b.max.z };
      Object.keys(ARB_TOIT.src).forEach((k) => { if (+k === n) return; ARB_TOIT.src[k].G.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); delete ARB_TOIT.src[k]; delete ARB_TOIT.charge[k]; }); /* (apres une amelioration, l'ancien niveau ne sert plus) */
      if (S_ && niv('arbalete')) { if (arbalete) { scene.remove(arbalete); arbalete = null; } construireArbalete(); }
    }).catch((e) => { ARB_TOIT.rate[n] = true; console.warn('Arbalète du toit', e); }); return null; }
  const k = aChateau() ? 0.7 : ARB_TOIT.ech[n - 1], g = new T.Group(), t = new T.Group(), c = s.G.clone(true), pt = new T.Object3D(); c.scale.setScalar(k); /* (en grand sur la terrasse du chateau, sans toucher les toits voisins ; plus petite sur le toit de la grange) */ t.add(c); g.add(t); pt.position.set(0, k * (n === 6 ? 1.15 : 0.95), k * s.z); t.add(pt);
  let fl = null; c.traverse((o) => { if (!fl && /^pan/i.test(o.name || '') && nomPan(o.name) === 'carreau') fl = o; });
  g.userData.tete = t; g.userData.pointe = pt; g.userData.fleche = fl || new T.Group(); return g;
}
if (CHATEAU2 && typeof CN_IMAGES !== 'undefined') CN_IMAGES.add('arbalete'); /* (son image partout : assets/icones/cn/arbalete.png, 29zzzzzl-coffres-neufs.js) */
/* LES CHATEAUX DE LA BOUTIQUE (29/12/2026, « ce serait bien de pouvoir acheter en boutique des skins de chateau », puis « les 6, et rajoute 2 skins en mode juste des versions differentes de chateaux », Mathieu) : une allure,
   aucun bonus ; meme place, meme porte, memes tours. S_.chateaux : ceux qu'on a (cle -> 1) ; S_.chateauSkin : celui qui est pose. Un fichier par chateau, charge quand on le regarde ou quand il est pose, rendu a la memoire ensuite.
   Le rayon de l'echoppe (29zzzr, ECH_PLUS) : la scene montre le chateau avec nos arbaletes, un achat se confirme par un deuxieme clic, on change quand on veut. */
const CH_PRIX = 500, CH_SKINS = { classique: ['Château de la ferme', 'Pierre de l\'île, tuiles orange. On ne s\'en lasse pas.'], bworks: ['Forteresse des Bworks', 'Le crâne est d\'époque. Ne demande pas laquelle.'], arbre: ['Arbre du Chêne Mou', 'Il a poussé en une nuit. Je n\'ai rien arrosé.'],
  moon: ['Temple de Moon', 'La cascade est fournie. Le singe, non.'], glace: ['Château de glace', 'Garanti sans fonte, même près de la forge.'], ambre: ['Château d\'ambre et de miel', 'Ça colle un peu aux doigts. Surtout aux miens.'], cochon: ['Repaire du Dragon Cochon', 'On entre par la gueule. Essuie tes pieds.'],
  fees: ['Château de conte de fées', 'Il était une fois un robot qui vendait des châteaux…'], japon: ['Château japonais', 'Le cerisier fleurit toute l\'année. Enfin, chez moi.'] };
if (CHATEAU2) {
  const CH = CHATEAUX, aLui = (k) => k === 'classique' || !!(S_.chateaux || {})[k];
  CH.pose = () => { const k = S_ && S_.chateauSkin; return k && CH_SKINS[k] && aLui(k) ? k : 'classique'; };
  CH.jeter = (sauf) => Object.keys(CH.charge).forEach((k) => { if (sauf.includes(k)) return; const p = CH.charge[k]; delete CH.charge[k]; p.then((g) => g.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } })).catch(() => {}); });
  CH.installer = (k) => { if (!CH_SKINS[k] || !aLui(k)) return; if (k === 'classique') delete S_.chateauSkin; else S_.chateauSkin = k; sauver(); if (!aChateau()) return;
    CH.charger(k).then((g) => { if (CH.pose() !== k) return; MODELES.grange6 = g; chateauCharge = Promise.resolve(); construireBatiments(); }).catch((e) => { delete CH.charge[k]; console.warn('Château', e); toast('Ce château n\'a pas pu se charger. Réessaie dans un instant.', 'alerte'); }); };
  /* la vitrine : le chateau et nos arbaletes */
  CH.vitrine = (k) => CH.charger(k).then((g) => { const v = new T.Group(); v.add(g.clone(true)); try { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => { const c = aChateau() && toursMesh[i] && tsDe({ slot: i }), p = c ? Math.min(12, tsPalier(c.nt)) : 0, a = p && TOURS_P.ac && TOURS_P.ac.src[p] && TOURS_P.ac.arme(p); if (!a) return; a.position.set(COIN_CHATEAU * x, Y_TOURS_CHATEAU, COIN_CHATEAU * z); a.rotation.y = Math.atan2(x, z); v.add(a); });
      const t = aChateau() && ARB_TOIT.src[niv('arbalete')] && arbaleteToit(niv('arbalete')); if (t) { t.scale.setScalar(1.55); t.position.set(0, Y_DONJON, 0.15); v.add(t); } } catch (e) { /* sans armes */ } return v; });
  Object.keys(CH_SKINS).forEach((k) => Object.defineProperty(OBJ3, k, { get: () => CH.vitrine(k), set() { /* toujours la vitrine */ }, configurable: true }));
  { const f0 = ec3Fermer; ec3Fermer = function () { const r = f0.apply(this, arguments); CH.jeter([CH.pose()]); return r; }; }
  ECH_PLUS.chateaux = { defaut: 'bworks', art: (k) => ({ k, nom: CH_SKINS[k][0], ico: 'assets/icones/chateau-' + k + '.webp?v=' + CH.v, pep: CH_PRIX, a: aLui(k) ? 1 : 0, quoi: 'Skin de château' }), mot: (k) => CH_SKINS[k][1],
    etageres: () => { const L = Object.keys(CH_SKINS), n = L.filter(aLui).length; return '<h3 class="ec-planche"><span>Châteaux</span><small>' + n + ' sur ' + L.length + ' à toi</small></h3><div class="ec-grille ch-grille">' + L.map((k) => { const A = ECH_PLUS.chateaux.art(k), s = ECH.sel.chateaux === k; return '<button type="button" class="ec-art ' + (A.a ? 'kamas eu' : 'royal') + (s ? ' choisi' : '') + '" data-ec="' + k + '" aria-pressed="' + s + '"><span class="ec-plateau"><img src="' + A.ico + '" alt="" loading="lazy"></span><b>' + A.nom + '</b>' + (CH.pose() === k ? '<span class="ec-prix eu">posé</span>' : A.a ? '<span class="ec-prix eu">à toi</span>' : '<span class="ec-prix">' + CH_PRIX + ' ' + PEPITE + '</span>') + '</button>'; }).join('') + '</div><ul class="pp-liste pp-regles"><li>Une allure seulement : aucun bonus, tes tours et ta vie ne changent pas.</li><li>Payé une fois : tous tes persos l’ont, chacun pose celui qu’il veut.</li></ul>'; },
    action: (k) => { const t = '<b class="ec-nom">' + CH_SKINS[k][0] + '</b><small>Skin de château, aucun bonus</small>'; if (aLui(k)) return t + (CH.pose() === k ? '<div class="ec-manque"><span>C\'est celui de ta ferme.</span></div>' : '<button type="button" class="ec-acheter porter" data-pp="chateau-' + k + '">Le poser sur ma ferme</button>');
      return t + (aChateau() ? '' : '<div class="ec-manque"><span>Il se posera quand ta grange deviendra un château, au niveau 80.</span></div>') + ppAcheter('chateau-' + k, 'Acheter', CH_PRIX); } };
  ONGLETS_BOUT.splice(2, 0, ['chateaux', 'Châteaux']); ECH_ICO.chateaux = 'assets/icones/chateau-classique.webp?v=' + CH.v;
  { const f0 = ppClic; ppClic = function (a) { const k = /^chateau-(\w+)$/.exec(a || ''); if (!k) return f0.apply(this, arguments); const c = k[1]; if (!CH_SKINS[c]) return;
    if (!aLui(c)) { if (!payerPepito(0, CH_PRIX, CH_SKINS[c][0].toLowerCase())) return; noterAchat('chateaux', c); (S_.chateaux = S_.chateaux || {})[c] = 1; sauver(); son('kamas'); toast(CH_SKINS[c][0] + ' : à toi.', 'or'); } else son('clic');
    if (typeof combat !== 'undefined' && combat) { toast('Tu pourras le poser après ton combat.', 'alerte'); } else { CH.installer(c); if (aChateau()) toast(CH_SKINS[c][0] + ' : posé sur ta ferme.', 'or'); } ouvrirBoutique(); }; }
  /* sept onglets : le nom sous l'image, sinon « Châteaux » et « Gardiens » etaient coupes ; et de grandes cartes, un chateau se regarde */
  { const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '@media (min-width:1001px){.ec-droite .ec-onglets button{flex-direction:column;gap:1px;padding:5px 3px 6px;font-size:.88rem}.ec-droite .ec-onglets img{width:28px;height:28px}}' +
    '.ec-etageres[data-o=chateaux] .ec-grille{grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.ec-etageres[data-o=chateaux] .ec-plateau{aspect-ratio:1.12}.ec-etageres[data-o=chateaux] .ec-plateau>img:first-child{width:92%;height:94%}.ec-etageres[data-o=chateaux] .ec-art>b{font-size:.84rem}' +
    '@media (max-width:1199px){.ec-etageres[data-o=chateaux] .ec-grille{grid-template-columns:repeat(4,minmax(0,1fr))}}@media (max-width:760px){.ec-etageres[data-o=chateaux] .ec-grille{grid-template-columns:repeat(2,minmax(0,1fr))}.ec-droite .ec-onglets button{padding-left:1px;padding-right:1px;font-size:.66rem;letter-spacing:-.01em}}'; document.head.appendChild(st); }
  /* un achat se confirme : deuxieme clic dans les quatre secondes */
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('.ec-acheter[data-pp^="chateau-"]:not(.porter)') : null; if (!b || modaleOuverte !== 'boutique' || b.dataset.sur) return; e.stopImmediatePropagation(); e.preventDefault();
    const t = b.firstChild, av = t.nodeValue; b.dataset.sur = '1'; t.nodeValue = 'Tu confirmes ?'; b.classList.add('sur'); son('clic'); setTimeout(() => { if (!b.isConnected) return; delete b.dataset.sur; t.nodeValue = av; b.classList.remove('sur'); }, 4000); }, true);
}
