'use strict';
/* LE JEU AU TELEPHONE (28/12/2026, Mathieu, premiere partie sur son iPhone : « sur telephone le launcher il galere de malade », « j'ai lance une vague, voici l'affichage, c'est dur dur dur » et « ca bouffe une
   energie folle, j'ai perdu 7 % de batterie en quelques minutes »). Ce fichier : 1. la 3D coupee par l'appareil ; 2. la memoire et la batterie ; 3. la page de l'icone de l'ecran d'accueil. L'accueil lui-meme :
   ILE_TARD (08-scene.js, 33-demarrage.js) et lnPersoFixe (05b-lanceur.js). L'affichage du jeu, couche et debout : css/telephone.css (compte de Mathieu d'abord) */
const TEL = DOIGT && Math.min(screen.width || innerWidth, screen.height || innerHeight) < 600; /* un telephone (une tablette garde les reglages de tablette) */
if (TEL) document.documentElement.classList.add('tel');

/* ---------------- 1. LA 3D COUPEE PAR L'APPAREIL ----------------
   Un telephone peut reprendre la carte graphique au jeu (memoire pleine, on est passe sur une autre application) : plus rien ne se dessine, ni l'ile ni les monstres, il ne reste que les barres de vie, et le combat
   continuait a l'aveugle. Maintenant : le jeu se met en pause et le dit ; si l'appareil rend la 3D (three.js renvoie alors tout), il reprend ou il en etait ; sinon « Relancer le jeu » recharge la page et rouvre la
   partie. Une vague coupee n'a pas eu lieu : la ferme repart de l'etat garde a son lancement (repas, potions, fleches et batiments compris) */
const PERTE3D = { la: false, pause: false, depart: null, t: 0, essais: 0 };
function perte3dHtml(texte, bouton) { let e = document.getElementById('perte-3d'); if (!e) { e = document.createElement('div'); e.id = 'perte-3d'; e.innerHTML = '<div class="p3-carte"><b>L’image s’est coupée</b><p></p><button type="button" class="btn kamas" hidden>Relancer le jeu</button></div>'; e.querySelector('button').addEventListener('click', relancer3d); document.body.appendChild(e); }
  e.querySelector('p').textContent = texte; e.querySelector('button').hidden = !bouton; e.hidden = false; }
function relancer3d() {
  try { if (PERTE3D.depart && typeof combat !== 'undefined' && combat && combat.genre === 'vague' && !combat.fin && !MODE_TEST) S_ = JSON.parse(PERTE3D.depart); if (S_ && S_.perso && !MODE_TEST) sauver(); sessionStorage.setItem('ferme-lancer', '1'); sessionStorage.setItem('ferme-3d-coupee', '1');
    if (reglagesGraph.niveau === 'auto' && GRAPH_ORDRE.indexOf(reglagesGraph.auto) < 2) { reglagesGraph.auto = 'bas'; garderGraph(); } } catch (e) { /* rien */ } location.reload(); }
function perdre3d() { if (PERTE3D.la || (typeof enAccueil !== 'undefined' && enAccueil && !(ILE_FOND && ILE_FOND.ok))) return; PERTE3D.la = true; PERTE3D.t = performance.now(); PERTE3D.essais++;
  const groupe = typeof MULTI !== 'undefined' && MULTI.canal && typeof lieu !== 'undefined' && lieu === 'donjon'; /* (a plusieurs, le combat des autres ne s'arrete pas) */
  if (!enAccueil && !enPause && !groupe) { mettrePause(true, true); PERTE3D.pause = enPause; }
  setTimeout(() => { if (PERTE3D.la) perte3dHtml('Ton appareil a repris la carte graphique un instant. Le jeu est en pause, on la redemande.', false); }, 250);
  const t = PERTE3D.t; setTimeout(() => { if (!PERTE3D.la || PERTE3D.t !== t) return; const v = typeof combat !== 'undefined' && combat && combat.genre === 'vague' && PERTE3D.depart; perte3dHtml(v ? 'Ton appareil ne la rend pas. Relance le jeu : ta ferme revient comme juste avant la vague, et tu pourras la relancer.' : 'Ton appareil ne la rend pas. Relance le jeu : ta ferme est enregistrée.', true); }, 4000); }
/* L'IPHONE PEUT TOUT REPRENDRE D'UN COUP (28/12/2026, capture de Mathieu au chateau : meme le ciel, un dessin a part, etait efface) : les images que le jeu a redessinees lui-meme (reduites, dorees, repeintes) sont alors
   vides, et la 3D rendue afficherait des choses noires ou transparentes. Un petit dessin temoin le dit : s'il est vide au retour, le jeu se relance tout seul (deux fois par dix minutes au plus, sinon le bouton) */
const TEMOIN3D = document.createElement('canvas'); TEMOIN3D.width = TEMOIN3D.height = 300; { const x = TEMOIN3D.getContext('2d'); if (x) { x.fillStyle = '#ff8800'; x.fillRect(0, 0, 300, 300); } }
function dessinsPerdus() { try { const x = document.createElement('canvas'); x.width = x.height = 4; const c = x.getContext('2d', { willReadFrequently: true }); c.drawImage(TEMOIN3D, 100, 100, 4, 4, 0, 0, 4, 4); return c.getImageData(1, 1, 1, 1).data[3] < 128; } catch (e) { return false; } }
function relancerSeul() { let L = []; try { L = JSON.parse(sessionStorage.getItem('ferme-3d-relances') || '[]').filter((t) => vraiTemps3d() - t < 600000); } catch (e) { L = []; } const seul = L.length < 2 && !(typeof combat !== 'undefined' && combat && combat.genre === 'donjon');
  perte3dHtml(seul ? 'Ton appareil a repris la carte graphique. Je relance le jeu, ta ferme est enregistrée.' : 'Ton appareil a repris la carte graphique. Relance le jeu : ta ferme est enregistrée.', !seul); if (!seul) return;
  L.push(vraiTemps3d()); try { sessionStorage.setItem('ferme-3d-relances', JSON.stringify(L)); } catch (e) { /* rien */ } setTimeout(relancer3d, 1500); }
const vraiTemps3d = () => performance.timeOrigin + performance.now(); /* (Date.now suit la vitesse du jeu) */
function retrouver3d() { if (!PERTE3D.la) return; requestAnimationFrame(() => requestAnimationFrame(() => { if (rendu.getContext().isContextLost()) return; if (dessinsPerdus()) { relancerSeul(); return; } PERTE3D.la = false; dessinerCiel.sig = null; suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true; const e = document.getElementById('perte-3d'); if (e) e.hidden = true;
  if (PERTE3D.pause) { PERTE3D.pause = false; mettrePause(false); } if (typeof cadrer === 'function') cadrer(); })); }
rendu.domElement.addEventListener('webglcontextlost', perdre3d); rendu.domElement.addEventListener('webglcontextrestored', retrouver3d);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; setTimeout(() => { try { if (rendu.getContext().isContextLost()) perdre3d(); else retrouver3d(); } catch (e) { /* rien */ } }, 600); }); /* (de retour d'une autre application) */
{ const lv = lancerVague; lancerVague = function () { let p = null; if (DOIGT && !combat && !MODE_TEST) try { p = JSON.stringify(S_); } catch (e) { p = null; } const c0 = combat, r = lv.apply(this, arguments); if (combat && combat !== c0 && p) PERTE3D.depart = p; return r; }; }
setInterval(() => { if (PERTE3D.depart && !combat) PERTE3D.depart = null; }, 3000);
try { if (sessionStorage.getItem('ferme-3d-coupee')) { sessionStorage.removeItem('ferme-3d-coupee'); const i = setInterval(() => { if (enAccueil) return; clearInterval(i); setTimeout(() => toast('L’image s’était coupée : le jeu est relancé, en qualité plus légère.', 'or'), 2500); }, 500); } } catch (e) { /* rien */ }
{ const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '#perte-3d{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:18px;background:rgba(20,12,5,.72)}#perte-3d[hidden]{display:none}#perte-3d .p3-carte{width:min(340px,100%);padding:18px 18px 16px;border:4px solid #2a1a0c;border-radius:20px;background:linear-gradient(180deg,#7a4f2a,#55361b);color:#fff3d6;text-align:center;box-shadow:0 7px 0 #2a1a0c}#perte-3d b{display:block;font:400 1.35rem/1.1 var(--f-titre);color:#ffd23f;text-shadow:0 2px 0 #2a1a0c}#perte-3d p{margin:10px 0 0;font:700 .95rem/1.35 var(--f-texte);text-wrap:pretty}#perte-3d .btn{margin-top:14px;width:100%}'; document.head.appendChild(st); }

/* ---------------- 2. LA MEMOIRE ET LA BATTERIE ---------------- */
if (DOIGT) {
  if (TEL) MEMOIRE.texMax = 512; /* (les images des monstres : quatre fois moins de memoire ; un monstre fait 60 a 120 points de haut sur l'ecran d'un telephone) */
  /* LES GRANDES IMAGES (28/12/2026, « sur telephone le chateau, je suis reste bloque ») : le chateau demandait 130 Mo de plus a la carte graphique d'un coup, dont 65 pour ses trois images de 2 048 points. Au telephone,
     aucun modele ne depasse 1 024 (les persos gardent les leurs : on les voit de pres sur l'accueil), et une deco de l'interieur 256 : elle fait 40 a 100 points a l'ecran */
  /* (et la tablette, le meme jour, « verifie que c'est optimise sur tablette aussi » : le chateau y prenait 157 Mo ; une deco y garde 512, elle s'y voit plus grande) */
  { const plafond = (l1) => function (u, ok, ...r) { const max = /\/decos\//.test(u) ? (TEL ? 256 : 512) : /\/essais\/persos\//.test(u) ? 0 : 1024;
      return l1.call(this, u, ok && max ? (g) => { try { plafonnerTextures(g.scene, max); } catch (e) { console.warn('images', e); } return ok(g); } : ok, ...r); };
    T.GLTFLoader.prototype.load = plafond(T.GLTFLoader.prototype.load); chargeur.load = plafond(chargeur.load); } /* (le chargeur du jeu a sa propre fonction, 09-modeles.js) */
  /* et la salle part a la carte graphique image par image, derriere l'ecran noir, au lieu d'un seul bloc a la premiere vue */
  { const ad = assurerDedans; assurerDedans = async function (nom) { const r = await ad.apply(this, arguments), vues = new Set(), G = [MODELES['dedans-' + nom]].concat(decosVoulues().map((id) => PRETS_INT[id])).filter(Boolean);
    for (const g of G) { const L = []; g.traverse((m) => (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((M) => Object.values(M).forEach((v) => { if (v && v.isTexture && v.image && !vues.has(v)) { vues.add(v); L.push(v); } })));
      for (const t of L) { if (rendu.getContext().isContextLost()) return r; try { rendu.initTexture(t); } catch (e) { /* rien */ } await new Promise((f) => setTimeout(f, 30)); } } return r; }; }
  GRAPH_NIVEAUX.moyen.contours = false; appliquerGraphismes(); /* (le reglage de depart au doigt : sans les contours, 900 000 triangles de moins par image) */
}
/* LES IMAGES PAR SECONDE, EN « AUTO » AU DOIGT : 30 a la ferme, dans les lieux et dans les fenetres (rien n'y va vite, et c'est ce qui vide la batterie), 60 en combat, a la course et a la peche ; un appareil qui ne tient
   pas les 60 en combat passe a 30 bien regulieres jusqu'a la fin de la partie. Un reglage choisi a la main reste tel quel */
const CADENCE = { lent: false, n: 0, somme: 0 };
if (DOIGT) {
  const vif = () => (typeof combat !== 'undefined' && combat && !combat.fin) || (typeof course !== 'undefined' && !!course) || document.body.classList.contains('en-peche');
  const regler = () => { if (reglagesGraph.niveau !== 'auto' || (typeof FLUIDE !== 'undefined' && FLUIDE.essai)) return; const v = GRAPH_NIVEAUX[reglagesGraph.auto].ips === 30 || CADENCE.lent || !vif() || modaleOuverte || enPause ? 30 : 60; if (GRAPH.ips !== v) { GRAPH.ips = v; CADENCE.n = CADENCE.somme = 0; } };
  setInterval(regler, 400);
  const sf = surveillerFluidite; surveillerFluidite = function (dt) { if (reglagesGraph.niveau === 'auto' && GRAPH.ips === 60 && dt > 0 && dt < 0.25 && vif()) { CADENCE.n++; CADENCE.somme += dt; if (CADENCE.somme > 5) { if (CADENCE.somme / CADENCE.n > 1 / 45) CADENCE.lent = true; CADENCE.n = CADENCE.somme = 0; } } return sf.apply(this, arguments); };
  /* LA QUALITE AUTOMATIQUE se jugeait pendant que les fichiers de la ferme s'ouvraient encore : elle tombait a « Minimale » en vingt secondes et n'en revenait jamais. Elle ne mesure plus pendant les 25 premieres secondes
     de la ferme ni les 5 premieres d'un combat, et repart une fois de « Moyenne » avec cette version allegee */
  let tF = 0, tC = 0; { const sa = surveillerFluidite; surveillerFluidite = function () { const t = performance.now(); if (enAccueil) tF = 0; else if (!tF) tF = t; if (!combat) tC = 0; else if (!tC) tC = t; if ((tF && t - tF < 25000) || (tC && t - tC < 5000)) { AUTO_G.n = 0; AUTO_G.somme = 0; } return sa.apply(this, arguments); }; }
  try { if (!localStorage.getItem('ferme-graph-doigt')) { localStorage.setItem('ferme-graph-doigt', '1'); if (reglagesGraph.niveau === 'auto' && GRAPH_ORDRE.indexOf(reglagesGraph.auto) > 1) { reglagesGraph.auto = 'moyen'; garderGraph(); appliquerGraphismes(); } } } catch (e) { /* rien */ }
  /* LE CIEL : un dessin plein ecran, refait a chaque image alors que les nuages avancent a peine. Il se refait quand la vue bouge, sinon dix fois par seconde */
  const dc = dessinerCiel; let vue = '', quand = 0; dessinerCiel = function (s) { const t = performance.now(), v = angleCam.toFixed(3) + elevCam.toFixed(3) + zoom.toFixed(3) + VISEE.x.toFixed(2) + VISEE.z.toFixed(2) + innerWidth + innerHeight + lieu; if (v === vue && t - quand < 100) return; if (v !== vue && t - quand < 30) return; vue = v; quand = t; return dc.apply(this, arguments); };
}

/* ---------------- 4. L'AFFICHAGE DU JEU, COUCHE ET DEBOUT (compte de Mathieu, interface en bois ; dessin : css/telephone.css) ----------------
   La vie, les pots, l'eau, les fleches et les messages montent dans la bande du haut ; debout, la barre du bas garde quatre grands boutons et « Plus » ouvre les autres */
const TEL_NEUF = { fait: false, tiroir: ['b-amelio', 'b-grange', 'b-amenager', 'b-bestiaire', 'b-contacts'] };
function telNeuf() {
  if (!TEL || enAccueil || typeof DA === 'undefined' || !DA.on || !document.body.classList.contains('da-bois') || !compteTest()) return; const hud = $('hud'), nav = hud.querySelector('.actions'), haut = hud.querySelector('.haut'); if (!nav || !haut || !haut.querySelector('.hd-cpt')) return;
  if (!TEL_NEUF.fait) { TEL_NEUF.fait = true; document.documentElement.classList.add('tel-neuf');
    const e = document.createElement('div'); e.className = 'tel-etat'; haut.querySelector('.hd-cpt').after(e); [nav.querySelector('.vie-ligne'), nav.querySelector('.stocks'), $('b-journal')].forEach((x) => { if (x) e.appendChild(x); });
    const b = document.createElement('button'); b.className = 'action'; b.id = 'b-plus'; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<span class="tuile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/></svg></span>Plus'; nav.appendChild(b); }
  TEL_NEUF.tiroir.forEach((id) => { const x = $(id); if (x && !x.classList.contains('tel-tiroir')) x.classList.add('tel-tiroir'); });
  const sig = TEL_NEUF.tiroir.some((id) => { const x = $(id), n = x && !x.hidden && x.querySelector('.tuile b'); return n && !n.hidden && n.textContent.trim() && n.textContent.trim() !== '0'; }); $('b-plus').classList.toggle('signal', !!sig);
  if ($('tuto') && $('tuto').offsetParent) telPlus(true); /* (le tuto montre du doigt des boutons du tiroir) */
}
/* le panneau du mode test, replie en pastille (css/telephone.css) : son titre l'ouvre et le ferme, toucher un de ses boutons le referme */
document.addEventListener('click', (e) => { const p = e.target && e.target.closest && e.target.closest('#bandeau-test'); if (!p || !document.documentElement.classList.contains('tel-neuf')) return; if (!p.classList.contains('ouvert')) p.classList.add('ouvert'); else if (e.target.closest('button') || e.target.closest('b')) setTimeout(() => p.classList.remove('ouvert'), 60); });
/* l'annonce d'une simu VSA, en une barre (css/telephone.css) : toucher son titre ouvre ou ferme le detail */
document.addEventListener('click', (e) => { const t = e.target && e.target.closest && e.target.closest('#raid-annonce .ra-tete'); if (t && document.documentElement.classList.contains('tel-neuf')) t.parentNode.classList.toggle('ouvert'); });
/* « FUIR » EN DEUX TOUCHERS (28/12/2026) : il est a un doigt des reglages, et la vague partait au premier toucher ; le bouton demande « Sûr ? » pendant 2,5 s. La souris et le clavier gardent un seul clic */
window.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('#b-fuir'); if (!b || !combat || combat.fin || !document.documentElement.classList.contains('tel-neuf') || b.dataset.sur) return; e.preventDefault(); e.stopImmediatePropagation();
  const t = b.textContent; b.dataset.sur = '1'; b.textContent = 'Sûr ?'; setTimeout(() => { delete b.dataset.sur; if (b.textContent === 'Sûr ?') b.textContent = t; }, 2500); }, true);
function telPlus(oui) { const h = $('hud'), b = $('b-plus'); if (!b) return; h.classList.toggle('plus-ouvert', oui); b.setAttribute('aria-expanded', String(!!oui)); }
if (TEL) { setInterval(() => { try { telNeuf(); } catch (e) { if (!TEL_NEUF.dit) { TEL_NEUF.dit = 1; console.warn('telephone', e); } } }, 700);
  document.addEventListener('click', (e) => { const t = e.target.closest ? e.target : null; if (!t || !TEL_NEUF.fait) return; if (t.closest('#b-plus')) { son('clic'); telPlus(!$('hud').classList.contains('plus-ouvert')); } else if (!t.closest('#b-amenager')) telPlus(false); }); }

/* ---------------- 3. L'ICONE DE L'ECRAN D'ACCUEIL (iPhone) ----------------
   Une icone posee avec l'ancienne page (barre du haut transparente) donne une page plus courte que l'ecran, de la hauteur de l'heure : une bande vide restait en bas. La page reprend cette hauteur. Une icone
   posee depuis le 28/12/2026 (barre noire) n'en a pas besoin */
if (typeof navigator !== 'undefined' && navigator.standalone === true) {
  const sonde = document.createElement('div'); sonde.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none'; document.body.appendChild(sonde);
  const vraie = Object.getOwnPropertyDescriptor(window, 'innerHeight'), brute = () => (vraie && vraie.get ? vraie.get.call(window) : document.documentElement.clientHeight); let manque = 0;
  const mesurer = () => { const h = sonde.offsetHeight, m = innerWidth < brute() ? Math.max(screen.width, screen.height) - brute() : 0, v = h > 10 && Math.abs(m - h) <= 3 ? m : 0; if (v === manque) return; manque = v; document.documentElement.style.setProperty('--manque', v + 'px'); document.documentElement.classList.toggle('app-courte', v > 0); dispatchEvent(new Event('resize')); };
  try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => brute() + manque }); } catch (e) { /* rien */ }
  const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '@media (orientation:portrait){html{min-height:calc(100% + env(safe-area-inset-top,0px));overflow:hidden}}html.app-courte :is(.hud,.modale,.accueil,.chargement,.ecran-pause,#ln-fond,#perte-3d,.ln-plein){bottom:calc(-1 * var(--manque))}html.app-courte #ciel{height:calc(100% + var(--manque))}html.app-courte body{height:calc(100% + var(--manque))}html.app-courte.tel-neuf{--tb:calc(var(--manque) + 2px)}'; /* (la hauteur en plus sur la page suffit souvent a iOS pour rendre la bande ; sinon les ecrans fixes descendent d'autant, et la barre du bas reste au-dessus, par prudence) */ document.head.appendChild(st);
  addEventListener('scroll', () => { const e = document.scrollingElement; if (e && e.scrollTop && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) e.scrollTop = 0; }); /* (la page ne glisse jamais ; le clavier, lui, la remonte le temps d'ecrire) */
  mesurer(); addEventListener('orientationchange', () => setTimeout(mesurer, 350)); addEventListener('resize', () => setTimeout(mesurer, 50)); setTimeout(mesurer, 1500);
}

/* LE CLIC FANTOME (28/12/2026, tous) : au doigt, un toucher sur l'ile est suivi d'un clic au meme endroit. Si le toucher vient d'ouvrir une fenetre, ce clic tombait sur elle :
   sur « Non » pour le chateau (la question se refermait seule), sur un bouton d'achat ailleurs. Un clic plus vieux que l'ouverture de la fenetre n'est pas pour elle.
   (e.timeStamp est l'heure du doigt : un vrai toucher sur la fenetre est toujours plus recent, meme si l'appareil rame) */
{ const om = ouvrirModale; let t = -1; ouvrirModale = function () { if (!$('modale').classList.contains('ouverte')) t = performance.now(); return om.apply(this, arguments); };
  window.addEventListener('click', (e) => { if (!e.isTrusted || e.timeStamp > t || !(e.target.closest && e.target.closest('#modale'))) return; e.preventDefault(); e.stopImmediatePropagation(); ouvrirModale.fantomes = (ouvrirModale.fantomes || 0) + 1; }, true); }
/* LES PANNEAUX SUIVENT LA BARRE DU HAUT (28/12/2026, la tablette) : ils se placaient au moment ou l'on tournait l'appareil, et la barre changeait encore de hauteur juste apres (une
   ligne de plus, l'encoche) : les defis et la grange passaient sous elle jusqu'au message suivant */
{ const placer = () => { try { if (S_ && !enAccueil) placerPanneaux(); } catch (e) { /* (avant le jeu) */ } }, h = document.querySelector('.haut');
  if (h && 'ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(placer)).observe(h);
  addEventListener('resize', () => { setTimeout(placer, 120); setTimeout(placer, 600); }); }
