/* CE QUE LES PAGES D'ESSAI DES PERSOS REFAITS ONT EN PLUS (12/12/2026, Mathieu : « je voulais tester mais tu m'as pas importe tous les items, tu peux
   me rajouter un zoom supplementaire aussi que je vois bien les persos de pres »). Charge par 30-boucle.js avec ?iop2, ?osa2 ou ?cra2, en local seulement.
   - Le zoom va deux fois plus pres (ZOOM_MAX, 08-scene.js : 2,2 dans le jeu, 4,5 ici).
   - Une fois la partie lancee, toutes les coiffes, capes et armes qui manquent (normales, rares et legendaires) arrivent dans le sac, une seule fois
     par page, pour essayer chaque piece sur chaque classe.
   - (12/12/2026, « met niveau 100 nos persos, retire les simu et les tuto aussi », Mathieu) : le perso passe niveau 100, pas de simu VSA (ni
     proposee ni annoncee), pas de tuto ni de lecons de Pepito, et le mode immortel du mode test est coupe. En local seulement : la cle
     « ferme-tuto-off » ne touche que le jeu sur localhost. */
(() => {
  if (!/[?&](iop2|osa2|cra2|rat2)=/i.test(location.search)) return;   /* (13/12/2026, « mets-moi tout en mode test classique », Mathieu : le Roublard du mode test charge ce fichier pour ses portraits ; le niveau 100, le sac plein et le reste ne valent que sur les pages d'essai) */
  ZOOM_MAX = 4.5;
  try { localStorage.setItem('ferme-tuto-off', '1'); } catch (e) { /* rien */ }
  try { proposerSimu = function () {}; annoncerRaid = function () {}; } catch (e) { /* rien */ }
  const regler = () => {
    if (typeof enAccueil !== 'undefined' && enAccueil) return false;
    if (typeof S_ === 'undefined' || !S_ || !S_.perso) return false;
    if (typeof seuil === 'function' && (S_.xp || 0) < seuil(100)) { S_.xp = seuil(100); try { rendreHaut(); } catch (e) { /* rien */ } }
    S_.leconsOff = true; try { if (typeof lecon !== 'undefined' && lecon.ouverte) fermerLecon(); } catch (e) { /* rien */ }
    try { if (typeof tuto !== 'undefined' && tuto.actif) finirTuto('passe'); } catch (e) { /* rien */ }
    try { if (typeof ETAT_TEST !== 'undefined') ETAT_TEST.immortel = false; } catch (e) { /* rien */ }
    return true;
  };
  setInterval(regler, 2000);
  const base = (k) => String(k).split('~')[0];
  const donner = () => {
    if (typeof enAccueil !== 'undefined' && enAccueil) return false;
    if (typeof S_ === 'undefined' || !S_ || !S_.perso || !S_.sac || typeof donnerObjet !== 'function' || typeof OBJETS === 'undefined') return false;
    const a = new Set(Object.keys(S_.sac).filter((k) => S_.sac[k] > 0).map(base).concat(Object.values(S_.equip || {}).filter(Boolean).map(base)));
    const L = Object.keys(OBJETS).filter((k) => ['coiffe', 'cape', 'arme'].includes(OBJETS[k].emp) && !a.has(k));
    L.forEach((k) => { try { donnerObjet(k); } catch (e) { /* rien */ } });
    if (L.length) { try { if (typeof sauver === 'function') sauver(); } catch (e) { /* rien */ } try { toast('Essai : ' + L.length + ' pièces ajoutées au sac (toutes les coiffes, capes et armes).'); } catch (e) { /* rien */ } }
    return true;
  };
  const t = setInterval(() => { if (donner()) clearInterval(t); }, 1500);
})();
/* LES ICONES DES COIFFES REFAITES (13/12/2026, « on peut refaire les icones des items qu'on a refait aussi stp ? », « pour le mode test », Mathieu) : les
   8 coiffes neuves des persos refaits (coiffes-squelette.js, NEUVES) ont leur icone photographiee en jeu (traces/perso-v2/plans-icones-coiffes.js,
   assets/icones/obj-<panoplie>-coiffe-v2.png) ; ici seulement, la piece normale et la rare (★) la prennent. Le jeu en ligne garde les anciennes. */
(() => {
  const V2 = ['bouftou', 'chafer', 'bwork', 'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'dragoncochon'];
  if (typeof OBJETS === 'undefined' || typeof PANOS === 'undefined') return;
  Object.values(OBJETS).forEach((o) => { if (o.emp !== 'coiffe' || o.leg || o.labo) return; const P = PANOS[o.pano]; if (P && V2.includes(P.id)) o.icone = 'obj-' + P.id + '-coiffe-v2'; });
  /* (et les 15 capes refaites, 13/12/2026, « refais aussi les icones des capes refaites », Mathieu : traces/perso-v2/plans-icones-capes.js, obj-<panoplie>-cape-v2.png) */
  const CAPES_V2 = ['arakne', 'boufcoul', 'bouftou', 'bwork', 'chafer', 'crachopaud', 'craqueleur', 'croquevase', 'dragoeuf', 'dragoncochon', 'ecorce', 'kanniboul', 'labo', 'tortue', 'wabbit'];
  Object.values(OBJETS).forEach((o) => { if (o.emp !== 'cape' || o.leg) return; const P = PANOS[o.pano]; if (P && CAPES_V2.includes(P.id)) o.icone = 'obj-' + P.id + '-cape-v2'; });
  ['labo-cape', 'labo-cape-rare'].forEach((k) => { if (OBJETS[k]) OBJETS[k].icone = 'obj-labo-cape-v2'; });   /* (la Cape du vampire n'a pas de panoplie) */
})();
/* LE PERSO REFAIT DANS LES IMAGES DU PERSO (12/12/2026, « commence a regarder comment importer nos nouveaux persos dans ses fiches, un peu partout ou on
   renvoie l'image de notre personnage avec nos items », puis « c'est coupe et pas centre » et « je veux bien voir pour les classes ici ce que ca donne »,
   Mathieu). Toutes les images du perso passent par portraitPerso (fiche Equipement, onglet Ta classe, apercu envoye en ligne) ou portraitDePartie
   (cartes « Tes parties », tetes des Contacts), qui dessinent l'ancien perso (paysan). Ici, sur les pages d'essai seulement :
   - la fiche : le perso refait photographie tel qu'il est en jeu (coiffe et cape portees), rendu large puis recadre sur ses pixels, centre, jamais coupe ;
   - les cartes « Tes parties » : meme echelle que les anciens portraits (le corps fait 56 % de 460 px), recadrees comme eux (pieds en bas, milieu du corps
     au milieu). Le perso refait n'existe qu'une fois la partie lancee : sa photo est gardee dans ce navigateur (ferme-portraits-refaits) et la carte la
     montre a la visite suivante. Le cache des portraits du jeu (ferme-portraits) n'est pas touche. */
(() => {
  if (typeof portraitPerso !== 'function') return;
  const CLE_REF = 'ferme-portraits-refaits', NOMS = { iop: ['iop', 'iopF'], osa: ['osa', 'osaF'], cra: ['craElfe', 'craElfeF'], roub: ['raton', 'ratonF'], sacri: PORTRAITS_DESSIN.sacri, enu: PORTRAITS_DESSIN.enu };   /* (roub : le Roublard, 13/12/2026) */
  /* (14/12/2026 : lus a chaque fois, pas au chargement ; sur le compte de Mathieu, ce fichier arrive des l'accueil et window.ESSAI_Q n'est pose qu'au lancement de la partie, 29zzw) */
  const mU = () => (window.ESSAI_Q || location.search).match(/[?&](iop2|osa2|cra2)=(1|f)/i), clU0 = () => { const m = mU(); return m ? m[1].toLowerCase().slice(0, 3) : null; }, nomU0 = () => { const m = mU(); return m ? NOMS[clU0()][m[2].toLowerCase() === 'f' ? 1 : 0] : null; };
  const apIci0 = () => typeof AP_ICI !== 'undefined' && !!AP_ICI, clS = () => (typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.classe) || null;
  const clActuel = () => { const c = clS(); if (apIci0() && c && NOMS[c]) return c; return clU0() || (c === 'roub' ? 'roub' : null); },
    nomActuel = () => { const c = clActuel(); if (!c) return null; if (!apIci0() && c === clU0()) return nomU0(); return NOMS[c][S_.perso.sexe === 'f' ? 1 : 0]; };   /* (le Roublard du mode test ; sur le compte de Mathieu (AP_ICI, 14/12/2026), la classe et le sexe du moment : plusieurs persos refaits peuvent etre charges) */
  const nomDe = (e) => { const c = e && e.perso && e.perso.classe; if (!NOMS[c]) return null; return c === clU0() ? nomU0() : NOMS[c][e.perso.sexe === 'f' ? 1 : 0]; };
  const cleSkin = (e) => { const a = e && e.apparat; return a && (a.coiffe || a.cape) ? '|s:' + (a.coiffe || '') + ':' + (a.cape || '') : ''; }, cleVar = (e) => { const c = window.csChoix && e && e.perso && e.perso.couleurs; return c && (c.tete || c.tenue) ? '|v:' + (c.tete || '') + ':' + (c.tenue || '') : ''; }, cleDe = (nom, eq, e) => nom + '|' + ((eq && eq.coiffe) || '') + '|' + ((eq && eq.cape) || '') + '|' + ((window.POSES_PHOTO || {})[nom] || []).join(':') + (/^(sacri|enu)/i.test(nom) ? '|' + ((eq && eq.arme) || '') : '') + cleSkin(e) + cleVar(e); /* (la tete et la tenue choisies, 27/12/2026) (les skins portes, 27/12/2026) (l'arme du Sacrieur et de l'Enutrof : une par panoplie, 25/12/2026) (la pose aussi : une carte par pose essayee) */
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE_REF) || '{}') || {}; } catch (e) { return {}; } };
  /* LA PHOTO DIT DE QUEL MODELE ELLE VIENT (26/12/2026, « c'est les nouvelles versions des perso que j'ai la ? », Mathieu, devant ses cartes : c'etaient les photos d'avant la refonte de la nuit, une tenue deja
     photographiee ne l'etait plus jamais). Un perso refait change de version (CS_VERSION_PHOTO, 29zzzzq-classes-style.js) : sa photo est reprise */
  const CLE_V = 'ferme-portraits-refaits-v', verPhoto = () => window.CS_VERSION_PHOTO || '', lireV = () => { try { return JSON.parse(localStorage.getItem(CLE_V) || '{}') || {}; } catch (e) { return {}; } }, fraiche = (k) => !!lire()[k] && (lireV()[k] || '') === verPhoto();
  const garder = (k, src) => { try { const L = lire(); delete L[k]; L[k] = src; const ks = Object.keys(L); while (ks.length > 16) delete L[ks.shift()]; localStorage.setItem(CLE_REF, JSON.stringify(L)); const V = lireV(); Object.keys(V).forEach((x) => { if (!L[x]) delete V[x]; }); V[k] = verPhoto(); localStorage.setItem(CLE_V, JSON.stringify(V)); } catch (e) { /* plus de place : tant pis */ } };
  /* LA PHOTO DE CHAQUE PARTIE (21/12/2026, « quand je modifie un item dans la fiche perso d'un de mes persos, ca le modifie aussi sur l'autre : la coiffe cochon
     mise sur le Iop, je l'ai aussi sur le Cra, et la cape », Mathieu) : sa sauvegarde n'avait pas change, c'etait la carte. Sans photo de sa tenue du moment, la
     carte prenait la derniere photo du meme perso, n'importe laquelle (une Cra prise en mode test dans la partie du Iop, avec ses pieces du Dragon Cochon).
     Maintenant : la photo de sa tenue ; sinon la derniere prise dans CETTE partie (ferme-portraits-refaits-p) ; sinon, du meme perso, celle qui a le plus de
     pieces en commun avec sa tenue (coiffe d'abord) ; aucune en commun : vide plutot qu'une tenue qui n'est pas la sienne */
  const CLE_P = 'ferme-portraits-refaits-p', clePartie = (e) => e.perso.classe + '|' + e.perso.nom;
  const lireP = () => { try { return JSON.parse(localStorage.getItem(CLE_P) || '{}') || {}; } catch (e) { return {}; } };
  const baseId = (id) => String(id || '').replace(/~.*$/, '').replace(/-rare$/, '');
  const refaitDe = (e) => { const n = nomDe(e); if (!n) return null; const L = lire(), s = L[cleDe(n, e.equip, e)]; if (s || !apIci()) return s || null;
    const kp = lireP()[clePartie(e)]; if (kp && L[kp] && kp.split('|')[0] === n) return L[kp];
    const eq = e.equip || {}; let best = null, sc0 = 0;
    Object.keys(L).forEach((k) => { const x = k.split('|'); if (x[0] !== n) return; const sc = (eq.coiffe && baseId(x[1]) === baseId(eq.coiffe) ? 2 : !eq.coiffe && !x[1] ? 2 : 0) + (eq.cape && baseId(x[2]) === baseId(eq.cape) ? 1 : !eq.cape && !x[2] ? 1 : 0);
      if (sc > 0 && sc >= sc0) { sc0 = sc; best = k; } });
    return best ? L[best] : portraitDessin(e); };   /* (le Sacrieur et l'Enutrof sans aucune photo : le portrait de leur classe, 25/12/2026) */
  const ancienPP = portraitPerso, faits = {}; let R = null;
  const persoSq = () => { let G = null, V = null; try { scene.traverse((o) => { if (o.userData && o.userData.nomSq && o.userData.anim && !o.userData.coequipier) { if (!G) G = o; if (!V && o.visible) V = o; } }); } catch (e) { /* rien */ } return V || G; };   /* (14/12/2026 : plusieurs persos refaits charges dans le mode test du compte de Mathieu, 29zzw : celui qui se voit) */
  /* (14/12/2026, « les anciens faudra plus les voir nulle part du tout, peu importe la raison », Mathieu) : sur son compte (AP_ICI), jamais l'ancien perso en
     image ; tant que le perso refait n'est pas pret, une image vide ; sur les cartes « Tes parties », la derniere photo refaite du meme perso, sinon vide */
  const AP_VIDE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', apIci = () => typeof AP_ICI !== 'undefined' && !!AP_ICI;
  const ancienOuVide = (f, self, args) => (apIci() ? AP_VIDE : f.apply(self, args));
  const pret = (G) => { const eq = (S_ && S_.equip) || {}, ci = G.userData.coiffeInfo; return !((eq.coiffe && !G.userData.coiffeSq && !(ci && ci.absente)) || (eq.cape && !G.userData.capeSq)); }; /* (ci.absente : une coiffe pas encore faite pour ce perso, 13/12/2026 : la fiche ne retombe plus sur l'ancien perso) */ /* (coiffe ou cape en chargement : pas encore) */
  /* Photo du perso G, de trois quarts ; cadre(t) : { W, H, fov, dist, h } (h : hauteur du regard au-dessus du centre). Rend un canvas recadre sur ses pixels,
     autant de vide coupe a gauche qu'a droite (le milieu du corps reste au milieu). */
  /* La pose de la photo (12/12/2026, « le Cra, on peut pas l'avoir sous une autre pose ? », Mathieu) : POSES_PHOTO[nom] = [animation, moment de 0 a 1] ;
     le perso prend cette image le temps de la photo, puis ses os reviennent ou ils etaient. Sans entree : la pose du moment. */
  const POSES_CRA = { 11: ['tir_1', 0.1], 8: ['ranger_1', 0.7] }, pCra = POSES_CRA[(location.search.match(/[?&]posecra=(\d+)/i) || [])[1]] || POSES_CRA[11];
  const POSES_PHOTO = window.POSES_PHOTO || (window.POSES_PHOTO = { craElfe: /[?&]posecra=/i.test(location.search) ? pCra : ['reposH_1', 0.3], craElfeF: /[?&]posecra=/i.test(location.search) ? pCra : ['reposH_1', 0.3], raton: ['reposH_1', 0.15], ratonF: ['reposH_1', 0.15] });
  ['iop', 'iopF', 'osa', 'osaF', 'enuH', 'enuF', 'enuDH', 'enuDF'].forEach((n) => { POSES_PHOTO[n] = POSES_PHOTO[n] || ['reposH_1', 0.3]; }); ['sacriD', 'sacriF'].forEach((n) => { POSES_PHOTO[n] = POSES_PHOTO[n] || ['repos', 0.3]; });   /* (27/12/2026, « ca prend le moment ou le perso est quand on clique sur perso ... toujours la meme pose tu vois ? », Mathieu, son Osamodas accroupi dans sa fiche : une pose pour tous, plus jamais celle du moment) */   /* (13/12/2026, « la pose qu'il a, il est de travers bras tendu dans la fiche perso », Mathieu : le Roublard pose a l'attente, sans son flingue) */ /* (12/12 : le Cra au debut de son tir, pose 11 de la planche ; &posecra=8 : debout, arc range ; les deux a l'essai, Mathieu) */
  /* LE PERSO FIGE POUR SES IMAGES (27/12/2026, Mathieu : « que fiche perso ou la carte dans le launcher soit identique ... toujours la meme pose ») : la fiche, la carte de l'accueil, le rond du haut et la vue qu'on fait tourner
     (29zzx) passent toutes par la. Rien de l'instant n'y reste : la pose de POSES_PHOTO, la cape retombee, l'arme rangee (l'epee au dos, le fouet a la hanche, pas de flingue), la gueule du heaume de Crocabulia fermee, et
     ce que chaque perso range lui-meme (G.userData.pourPhoto : le Sacrieur sans sa rage ni ses armes de sang). Rend la fonction qui remet tout comme avant. La pose calculee est gardee avec le perso tant que sa tenue ne change pas */
  const RANGES = { 'epee-iop': false, 'epee-iop-dos': true, 'fouet-osa': false, 'fouet-osa-hanche': true, 'fouet-osaF': false, 'fouet-osaF-hanche': true, 'piece-canon': false };
  const figer = (G, pz) => { const U = G.userData, P0 = pz !== undefined ? pz : POSES_PHOTO[U.nomSq], clip = P0 && (U.clips || []).find((c) => c.name.replace(/.*\//, '') === P0[0]), os = [], vus = [];
    G.traverse((o) => { if (o.isBone) os.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); const v = RANGES[o.name]; if (v !== undefined && o.visible !== v) { vus.push([o, o.visible]); o.visible = v; } if (o.name === 'piece-queue' && o.userData.q0) { os.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); o.quaternion.copy(o.userData.q0); } });
    const canne = typeof paysanMesh !== 'undefined' && paysanMesh && paysanMesh.userData.canneObj; for (let p = canne; p; p = p.parent) if (p === G) { if (canne.visible) { vus.push([canne, true]); canne.visible = false; } break; }   /* (30/12/2026 : la canne a peche prise au ratelier restait sur la photo, noire et loin de la main ; la carte montre coiffe, cape et arme) */
    const rend = U.pourPhoto ? U.pourPhoto() : null, H = U.coiffeSq && U.coiffeSq.crocaH, h0 = H && H.haut ? [H.haut.rotation.x, H.braise && H.braise.visible, H.yeux && H.yeux.material.emissive.getHex()] : null;
    if (h0) { H.haut.rotation.x = 0; if (H.yeux) { H.yeux.rotation.x = 0; H.yeux.material.emissive.setHex(0); } if (H.braise) H.braise.visible = false; }
    const remettre = () => { os.forEach(([o, p, q, k]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(k); }); vus.forEach(([o, v]) => { o.visible = v; }); if (rend) rend(); if (h0) { H.haut.rotation.x = h0[0]; if (H.yeux) { H.yeux.rotation.x = h0[0]; H.yeux.material.emissive.setHex(h0[2]); } if (H.braise) H.braise.visible = h0[1]; } };
    if (!clip) return remettre;
    const cle = P0.join(':') + '|' + os.length, C = U.photoPose; if (C && C.cle === cle && C.cape === U.capeSq) { C.os.forEach(([o, p, q, k]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(k); }); return remettre; }
    try { const M0 = typeof MODELES !== 'undefined' && MODELES[U.nomSq], suivis = new Set(clip.tracks.map((k) => k.name.replace(/\.\w+$/, ''))); if (M0) os.forEach(([o]) => { if (!o.isBone || suivis.has(o.name) || /^cape_/.test(o.name)) return; const b = M0.getObjectByName(o.name); if (b && b.isBone) { o.position.copy(b.position); o.quaternion.copy(b.quaternion); o.scale.copy(b.scale); } });   /* (les os que la pose ne dit pas, les orteils : comme dans le fichier du perso, sinon ils gardaient l'angle de la derniere foulee) */
      const mx = new T.AnimationMixer(G), ac = mx.clipAction(clip); ac.play(); mx.setTime(Math.min(0.999, Math.max(0, P0[1])) * clip.duration); const S = window.capesSquelette && U.capeSq && !U.capeSq.absente && U.osCape ? U : null;
      if (S) { const R0 = U.ressorts, av = R0 && R0.joints.map((J) => [J.bout && J.bout.clone(), J.avant && J.avant.clone(), J.local && J.local.clone()]), acc = R0 && R0.acc; capesSquelette.poser(G, 1.6);   /* (le tissu retombe sur la pose, puis reprend son mouvement ou il en etait) */
        if (av) { R0.joints.forEach((J, i) => { [J.bout, J.avant, J.local] = av[i]; }); R0.acc = acc; } else if (U.ressorts) { U.ressorts.joints.forEach((J) => { J.bout = J.avant = J.local = null; }); U.ressorts.acc = 0; } }
      U.photoPose = { cle, cape: U.capeSq, os: os.map(([o]) => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]) }; const L = U.photoPose.os; ac.stop(); mx.uncacheRoot(G); L.forEach(([o, p, q, k]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(k); });
    } catch (e) { console.warn('pose de la photo', e); }
    return remettre; };
  window.figerPersoPhoto = figer;   /* (la vue qu'on fait tourner dans la fiche, js/29zzx-couleurs-perso.js) */
  /* LA PHOTO PRISE AVEC LE RENDU DU JEU (27/12/2026, « check si on peut pas optimiser le chargement / lag », Mathieu : un coup de 350 a 390 ms douze secondes apres l'arrivee, puis a chaque portrait) : un second
     rendu recompilait tous les programmes du perso et renvoyait toutes ses images et ses points a la carte graphique. Le rendu du jeu les a deja. La photo se fait sur un calque a part (jamais sur l'ecran), dans une scene
     vide, comme avant : les lumieres qu'on y met ont la meme forme que celles du jeu (memes programmes, rien a recompiler) mais eclairent zero, donc la photo sans lumiere reste la meme, au pixel pres.
     window.PORTRAIT_JEU = false ou ?portraitjeu=0 : le second rendu, comme avant. */
  const parLeJeu = () => window.PORTRAIT_JEU !== false && !/[?&]portraitjeu=0/.test(location.search) && typeof rendu !== 'undefined' && !!rendu.rendreBrut && rendu.capabilities.isWebGL2 && !!T.WebGLMultisampleRenderTarget && !rendu.getContext().isContextLost();
  const LUMS = [], eteindre = (sc) => { let n = 0; scene.traverse((o) => { if (!o.isLight) return; let L = LUMS[n]; if (!L || L.type !== o.type) { L = LUMS[n] = new T[o.type](0x000000, 0); L.position.set(0, 1e4, 0); if (L.target) L.target.position.set(0, 0, 0); } L.castShadow = o.castShadow; L.visible = o.visible; if (!o.visible) return; for (let p = o.parent; p; p = p.parent) if (!p.visible) return; n++; sc.add(L); });
    if (scene.fog) { const F = sc.fog = scene.fog.clone(); if (F.isFog) { F.near = 1e7; F.far = 2e7; } else F.density = 0; } };
  const photoJeu = (sc, cam, W, H) => { const gl = rendu.getContext(), rt0 = rendu.getRenderTarget(), coul = rendu.getClearColor(new T.Color()), al = rendu.getClearAlpha(), au = rendu.shadowMap.autoUpdate, nu = rendu.shadowMap.needsUpdate, ac = rendu.autoClear; let rt = null;
    const px = new Uint8Array(W * H * 4);
    try { eteindre(sc); rendu.setRenderTarget(null); rt = new T.WebGLMultisampleRenderTarget(W, H, { stencilBuffer: true, depthBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); rt.samples = Math.max(1, gl.getParameter(gl.SAMPLES) || 4); rt.texture.encoding = rendu.outputEncoding;
      rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = false; rendu.setClearColor(0x000000, 0); rendu.autoClear = true; rendu.setRenderTarget(rt); rendu.rendreBrut(sc, cam); rendu.readRenderTargetPixels(rt, 0, 0, W, H, px);
    } finally { rendu.setRenderTarget(rt0); rendu.setClearColor(coul, al); rendu.autoClear = ac; rendu.shadowMap.autoUpdate = au; rendu.shadowMap.needsUpdate = nu; if (rt) rt.dispose(); LUMS.forEach((L) => { if (L.parent) L.parent.remove(L); }); sc.fog = null; }
    const a = document.createElement('canvas'); a.width = W; a.height = H; const x = a.getContext('2d'), im = x.createImageData(W, H), d = im.data;   /* (la carte graphique rend les couleurs multipliees par leur transparence, de bas en haut) */
    for (let y = 0; y < H; y++) for (let i = (H - 1 - y) * W * 4, j = y * W * 4, f = i + W * 4; i < f; i += 4, j += 4) { const A = px[i + 3]; if (!A) continue; if (A === 255) { d[j] = px[i]; d[j + 1] = px[i + 1]; d[j + 2] = px[i + 2]; } else { d[j] = Math.round(px[i] * 255 / A); d[j + 1] = Math.round(px[i + 1] * 255 / A); d[j + 2] = Math.round(px[i + 2] * 255 / A); } d[j + 3] = A; }
    x.putImageData(im, 0, 0); a.px = d; return a; };
  const photo = (G, cadre, pz) => {
    const par = G.parent, pos = G.position.clone(), ry = G.rotation.y, sc = new T.Scene();
    const remettre = figer(G, pz);
    sc.add(G); G.position.set(0, 0, 0); G.rotation.y = 0; G.updateMatrixWorld(true);
    let a, q;
    try {
      const os = []; G.traverse((o) => { if (o.isBone) os.push(o.getWorldPosition(new T.Vector3())); });
      const bb = new T.Box3().setFromPoints(os), t = bb.getSize(new T.Vector3()); q = cadre(t, G); const c = q.c || bb.getCenter(new T.Vector3());   /* (q.c : un autre centre, la tete pour le rond de la fiche) */
      const cam = new T.PerspectiveCamera(q.fov, q.W / q.H, 0.05, 80); cam.position.copy(c).add(new T.Vector3(Math.sin(q.ang != null ? q.ang : window.__photoAngle != null ? window.__photoAngle : 0.4), q.h, Math.cos(q.ang != null ? q.ang : window.__photoAngle != null ? window.__photoAngle : 0.4)).normalize().multiplyScalar(q.dist)); cam.lookAt(c);
      if (parLeJeu()) try { a = photoJeu(sc, cam, q.W, q.H); } catch (e) { console.warn('photo par le rendu du jeu', e); a = null; }
      if (!a) { if (!R) { R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, stencil: true }); R.setPixelRatio(1); R.setClearColor(0x000000, 0); R.outputEncoding = rendu.outputEncoding; }
        R.setSize(q.W, q.H, false); R.render(sc, cam);
        a = document.createElement('canvas'); a.width = q.W; a.height = q.H; a.getContext('2d').drawImage(R.domElement, 0, 0); }
    } finally { sc.remove(G); if (par) par.add(G); G.position.copy(pos); G.rotation.y = ry; remettre(); G.updateMatrixWorld(true); }
    if (q.brut) return a;   /* (sans recadrage) */
    const W = a.width, H = a.height, px = a.px || a.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const coupe = y0 <= 0 || y1 >= H - 1 || x0 <= 0 || x1 >= W - 1, mg = Math.min(x0, W - 1 - x1); x0 = mg; x1 = W - 1 - mg;
    const r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext('2d').drawImage(a, x0, y0, r.width, r.height, 0, 0, r.width, r.height); r.coupe = coupe; return r;
  };
  const RECUL_CARTE = 1 / (0.56 * 0.8) / (2 * Math.tan(12 * Math.PI / 180));   /* (27/12/2026 : la fiche est prise d'exactement le meme endroit que la carte de l'accueil, photoCarte : meme angle, meme hauteur, meme recul) */
  const ficheDe = (G, pz) => { const fin = (window.devicePixelRatio || 1) > 1.2 ? 2 : 1; let r = null; for (const recul of [RECUL_CARTE, 6.6, 8.4, 11]) { r = photo(G, (t) => ({ W: 660 * fin, H: 836 * fin, fov: 24, dist: t.y * recul, h: 0.12 }), pz); if (!r || !r.coupe) break; } if (!r) return null;   /* (25/12/2026 : une coiffe ou une arme plus haute que l'image, les cornes de l'Enutrof : on recule et on reprend la photo) */
    const LS = 300 * fin, HS = 360 * fin, M = 0.06,   /* (27/12/2026 : deux fois plus fine sur les ecrans qui ont plus d'un point par pixel, elle y etait floue) */
      k = Math.min(LS * (1 - 2 * M) / r.width, HS * (1 - 2 * M) / r.height);
    const s = document.createElement('canvas'); s.width = LS; s.height = HS; const cs = s.getContext('2d'); cs.imageSmoothingQuality = 'high';
    cs.drawImage(r, (LS - r.width * k) / 2, (HS - r.height * k) / 2, r.width * k, r.height * k); return s.toDataURL('image/png'); };
  window.photoPersoRefait = (G) => ficheDe(G);   /* (la photo d'un coequipier, sur l'ecran de depart a plusieurs, js/29zzzq, 22/12/2026) */
  window.ficheRefaiteEssai = (pz) => { const G = persoSq(); return G ? ficheDe(G, pz) : null; }; /* (pour les planches de poses) */
  /* Le rond en haut de la fiche (14/12/2026, « que notre image du perso dans le rond en haut soit mieux cadree, pour tous les persos », Mathieu) :
     la tete du perso refait vue de face, coiffe comprise, 256 x 256 */
  const tetes = {};
  window.teteRefaiteEssai = () => { const G = persoSq(); if (!G || !pret(G)) return null; const co = G.userData.coiffeSq;
    const cle = G.userData.nomSq + '|' + (co ? co.cle : '') + '|' + JSON.stringify((S_ && S_.perso && S_.perso.couleurs) || {}); if (tetes[cle]) return tetes[cle];
    try { const a = photo(G, (t, g) => { const tt = g.getObjectByName('mixamorigHead') || g.getObjectByName('mixamorig:Head'), p = tt ? tt.getWorldPosition(new T.Vector3()) : new T.Vector3(0, t.y * 0.8, 0);
        return { W: 256, H: 256, fov: 22, dist: t.y * 1.55, h: 0.08, ang: 0.25, brut: true, c: p.add(new T.Vector3(0, t.y * (co ? 0.13 : 0.08), 0)) }; });
      return a ? (tetes[cle] = a.toDataURL('image/png')) : null; } catch (e) { console.warn('tete refaite', e); return null; } };
  /* La fiche : 300 x 360, le perso entier au milieu avec 6 % de marge */
  portraitPerso = function () {
    const G = persoSq(); if (!G || !pret(G)) return ancienOuVide(ancienPP, this, arguments);
    const co = G.userData.coiffeSq, ca = G.userData.capeSq, cle = G.userData.nomSq + '|' + (co ? co.cle : '') + '|' + (ca ? ca.pano : '') + '|' + (/^(sacri|enu)/i.test(G.userData.nomSq) ? (S_.equip && S_.equip.arme) || '' : '') + '|' + JSON.stringify((S_ && S_.perso && S_.perso.couleurs) || {});   /* (les couleurs aussi : la fiche se refait apres un changement, 14/12/2026) */
    if (faits[cle]) return faits[cle];
    try {
      const src = ficheDe(G); if (!src) return ancienOuVide(ancienPP, this, arguments);
      return (faits[cle] = src);
    } catch (e) { console.warn('portrait refait', e); return ancienOuVide(ancienPP, this, arguments); }
  };
  /* La carte « Tes parties » : a l'echelle des anciens portraits (PORTRAIT_HEROS, 30-boucle.js), dans une image deux fois plus grande pour que les
     coiffes hautes ne soient jamais coupees */
  const TAILLE_CARTE = 0.8; /* (12/12/2026, « reduire un peu la taille de nos personnages dedans », Mathieu : le perso refait a 80 % de l'ancienne echelle) */
  const photoCarte = (G) => { const P = typeof PORTRAIT_HEROS !== 'undefined' ? PORTRAIT_HEROS : { w: 360, h: 460, corps: 0.56 }, tg = Math.tan(12 * Math.PI / 180);
    const r = photo(G, (t) => ({ W: P.w * 2, H: P.h * 2, fov: 2 * Math.atan(2 * tg) * 180 / Math.PI, dist: Math.max(0.1, t.y) / (P.corps * TAILLE_CARTE) / (2 * tg), h: 0.12 }));
    return r && r.height > P.h * P.corps * TAILLE_CARTE * 0.85 && r.height < P.h * P.corps * TAILLE_CARTE * (/^enu/.test(G.userData.nomSq) ? 3 : 1.8) && r.width < r.height * 1.4 ? r.toDataURL('image/png') : null; }; /* (l'Enutrof est petit et sa pioche bien plus haute que lui) */ /* (une photo prise trop tot, perso pas encore a sa taille, sort a la mauvaise echelle : jetee, on reessaie) */
  let vuDepuis = 0, attendre = 0; const rates = {};   /* (une tenue dont la photo est refusee : on reessaie apres 10, 30 puis 90 s, et on n'y revient plus. 29/12/2026 : c'etait dix essais de suite, toutes les 2,5 s, un a-coup d'un dixieme de seconde a chaque fois sur une tablette) */
  setInterval(() => {   /* en jeu : la carte du perso refait, gardee pour l'accueil (le perso en place depuis 6 s au moins, hors combat) */
    if ((typeof enAccueil !== 'undefined' && enAccueil) || typeof S_ === 'undefined' || !S_ || !S_.perso || (typeof combat !== 'undefined' && combat)) { vuDepuis = 0; return; }
    const G = persoSq(); if (!G || !pret(G) || (window.CROCA_V3 && !CROCA_V3.pret(G)) || G.userData.nomSq !== nomActuel()) { vuDepuis = 0; return; }
    if (!vuDepuis) vuDepuis = performance.now(); if (performance.now() - vuDepuis < 6000) return;
    const k = cleDe(G.userData.nomSq, S_.equip, S_); if (rates[k] > 3 || (rates[k] && performance.now() < attendre) || fraiche(k)) return;
    try { const src = photoCarte(G); if (src) { garder(k, src); if (!(typeof MODE_TEST !== 'undefined' && MODE_TEST) && G.userData.nomSq === nomDe(S_)) { const P = lireP(); P[clePartie(S_)] = k; localStorage.setItem(CLE_P, JSON.stringify(P)); } } else { rates[k] = (rates[k] || 0) + 1; attendre = performance.now() + 10000 * Math.pow(3, rates[k] - 1); } } catch (e) { console.warn('carte refaite', e); }   /* (la photo de cette partie, hors mode test : pas une tenue d'essai) */
  }, 2500);
  if (typeof portraitDePartie === 'function') { const ancienPdp = portraitDePartie; portraitDePartie = async function (e) { const s = refaitDe(e); if (s) return s; if (e && e.perso && e.perso.classe === clActuel() && persoSq()) return null; return apIci() && nomDe(e) ? (typeof lnPersoFixe === 'function' && lnPersoFixe(e)) || AP_VIDE : ancienPdp.apply(this, arguments); }; } /* (la classe de la page deja en jeu : son ancien modele est retouche par l'essai, le redessiner donne un perso coupe ; on garde l'ancien portrait enregistre) */
  if (typeof lnPortraitGarde === 'function') { const ancienG = lnPortraitGarde; lnPortraitGarde = (e) => { const s = refaitDe(e); return s ? { src: s, exact: true } : apIci() && nomDe(e) ? { src: (typeof lnPersoFixe === 'function' && lnPersoFixe(e)) || AP_VIDE, exact: true } : ancienG(e); }; } /* (pas encore de photo refaite : l'ancien portrait garde) */
  if (typeof lnGarderPortrait === 'function') lnGarderPortrait = () => {}; /* (sur les pages d'essai, le cache des portraits du jeu n'est pas touche) */
  /* L'accueil deja ouvert quand ce fichier arrive : ses cartes prennent tout de suite le perso refait */
  const rafraichir = () => { try { document.querySelectorAll('#accueil-carte img[data-portrait]').forEach((im) => {
    const sv = charger(), k = +im.dataset.portrait, act = (sv && sv.emplacement) || 1, e = k === act ? sv : sv && sv.parties && sv.parties[k]; const src = e && e.perso && refaitDe(e); if (!src) return;
    const n = new Image(); n.onload = () => { if (!im.isConnected) return; im.style.width = (n.naturalWidth * ECHELLE_HEROS).toFixed(1) + 'px'; if (typeof LANCEUR !== 'undefined' && LANCEUR && typeof lnTaillePortrait === 'function') { im.src = src; lnTaillePortrait(im, n.naturalHeight * ECHELLE_HEROS); } im.src = src; im.classList.add('rendu'); }; n.src = src; }); } catch (e) { /* rien */ } }; rafraichir();
  window.PHOTOS_CARTES = { est: (src) => !!src && Object.values(lire()).includes(src), nomDe, cleDe, fraiche, photoCarte, rafraichir, garder(e, k, src) { garder(k, src); try { const P = lireP(); P[clePartie(e)] = k; localStorage.setItem(CLE_P, JSON.stringify(P)); } catch (er) { /* rien */ } } };   /* (29zzzzq : les photos perimees reprises des l'accueil) */
})();
