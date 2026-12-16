/* LES AVANT-PREMIERES SUR LE COMPTE DE MATHIEU (14/12/2026, « tu peux tout me push la future maj sur ma partie a moi ? », puis « je veux juste pouvoir tester
   en jouant mes persos en mode normal avant de tester sur de vraies parties, dans plusieurs contextes », Mathieu ; choix au formulaire : persos refaits, icones
   toon des sorts, carte B ; le Roublard reste au mode test pour Rorschach, mais on peut creer un perso Roublard).
   AP_ICI (02-donnees.js) : le compte de Mathieu, retenu dans ce navigateur ; tout ici est sans effet pour les autres joueurs. Sur sa vraie partie, enregistree,
   hors mode test :
   - le perso refait de sa classe (Cra elfe, Iop, Osamodas ; homme ou femme) avec ses coiffes et capes refaites, charge au lancement de la partie
     (traces/perso-v2/essai-*.js, comme les pages d'essai, sans le niveau 100 ni le sac plein : ils ne valent qu'avec ?cra2=... dans l'adresse) ;
     changer de partie recharge la page (ecrirePartie, 30-boucle.js), donc la classe est toujours la bonne ; si elle change dans le mode test, le perso
     refait se cache et l'ancien revient ;
   - les icones toon des sorts, passifs, ultis et fonds de heros : en ligne, le site garde les anciennes sous leur nom pour les joueurs, et les nouvelles sont
     dans assets/icones/toon/ (outils/copier_vers_site.py lit la liste AP_ICONES ci-dessous) ; ici, chaque image qui en demande une prend la nouvelle ;
   - la carte B des parties : deja la, 05c-carte-b.js (estAdmin) ; le Roublard a la creation d'un perso : 29zzv-roublard.js (ROUB.actif).
   Ce qui part chez les autres (l'apercu de la ferme et du perso, 05-nuage.js) montre toujours l'ancien perso. */
const AP_ICONES = new Set([
  'bouftou.png', 'bouftou-noir.png', 'bouftou-royal.png', 'boufcoul.png', /* (14/12/2026 : les icones des Bouftous refaits, avec le nouveau Bouftou) */
  'btn-sort-cra.png', 'btn-sort-feminin-cra.png', 'btn-sort-feminin-iop.png', 'btn-sort-feminin-osa.png', 'btn-sort-iop-berserker-a.png', 'btn-sort-iop-berserker-b.png',
  'btn-sort-iop-berserker-c.png', 'btn-sort-iop3.png', 'btn-sort-osa.png', 'fond-heros-cra.jpg', 'fond-heros-iop.jpg', 'fond-heros-osa.jpg',
  'passif-cra.png', 'passif-feminin-cra.png', 'passif-feminin-iop.png', 'passif-feminin-osa.png', 'passif-iop-berserker-a.png', 'passif-iop-berserker-b.png',
  'passif-iop-berserker-c.png', 'passif-iop3.png', 'passif-osa.png',
  'sort-cra-attaque.png', 'sort-cra-sort.png', 'sort-feminin-cra-attaque.png', 'sort-feminin-cra-sort.png', 'sort-feminin-iop-attaque.png', 'sort-feminin-iop-sort.png',
  'sort-feminin-osa-attaque.png', 'sort-feminin-osa-sort.png', 'sort-iop-berserker-a-attaque.png', 'sort-iop-berserker-a-sort.png', 'sort-iop-berserker-b-attaque.png',
  'sort-iop-berserker-b-sort.png', 'sort-iop-berserker-c-attaque.png', 'sort-iop-berserker-c-sort.png', 'sort-iop3-attaque.png', 'sort-iop3-sort.png',
  'sort-osa-attaque.png', 'sort-osa-sort.png',
  'sort3d-cra-attaque.png', 'sort3d-cra-sort.png', 'sort3d-feminin-cra-attaque.png', 'sort3d-feminin-cra-sort.png', 'sort3d-feminin-iop-attaque.png',
  'sort3d-feminin-iop-sort.png', 'sort3d-feminin-osa-attaque.png', 'sort3d-feminin-osa-sort.png', 'sort3d-iop-berserker-a-attaque.png', 'sort3d-iop-berserker-a-sort.png',
  'sort3d-iop-berserker-b-attaque.png', 'sort3d-iop-berserker-b-sort.png', 'sort3d-iop-berserker-c-attaque.png', 'sort3d-iop-berserker-c-sort.png',
  'sort3d-iop3-attaque.png', 'sort3d-iop3-sort.png', 'sort3d-osa-attaque.png', 'sort3d-osa-sort.png',
  'ulti-gel-iop.png', 'ulti-gel-osa.png', 'ulti-gel.png', 'ulti-mono-iop.png', 'ulti-mono-osa.png', 'ulti-mono.png', 'ulti-zone-iop.png', 'ulti-zone-osa.png', 'ulti-zone.png',
  'ulti3d-gel-cra.png', 'ulti3d-gel-iop.png', 'ulti3d-gel-osa.png', 'ulti3d-mono-cra.png', 'ulti3d-mono-iop.png', 'ulti3d-mono-osa.png',
  'ulti3d-zone-cra.png', 'ulti3d-zone-iop.png', 'ulti3d-zone-osa.png']);
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  document.documentElement.classList.add('ap-ici'); /* (14/12/2026, l'accueil en une page sur PC, « que pour moi », Mathieu : css/jeu.css, html.ap-ici) */
  /* ---------- les chiffres des classes de la refonte (14/12/2026, Mathieu : « l'osa de base 73 PV -> 80, +13 -> 15 par niveau, 8 degats -> 10, +1,8 -> 2,
     portee 3 cases -> 3,5 ; Roublard PV 96 -> 92, +16 -> +15 ; Cra 73 -> 70, 12 par niveau au lieu de 13 ; Iop 97 -> 105 PV, degats 12 -> 14 », puis « tu push
     rien pour les autres car on fera la maj en meme temps ») ; au niveau 1 : pv(1), deg(1). Les jauges des cartes des classes suivent (29zzy). ---------- */
  Object.assign(STATS_CLASSE.iop, { pv: (l) => 88 + 17 * l, deg: (l) => Math.round(12 + 2 * l) });
  Object.assign(STATS_CLASSE.cra, { pv: (l) => 58 + 12 * l });
  Object.assign(STATS_CLASSE.osa, { pv: (l) => 65 + 15 * l, deg: (l) => Math.round(8 + 2 * l), portee: 3.5 * S });
  if (STATS_CLASSE.roub) STATS_CLASSE.roub.pv = (l) => 77 + 15 * l;   /* (STATS_CLASSE.roub : pose par 29zzv-roublard.js, avant ce fichier) */
  /* ---------- les icones toon (en ligne seulement : sur le PC, assets/icones/ a deja les nouvelles) ---------- */
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    const vers = (u) => (!u || u.indexOf('assets/icones/') < 0 ? u : u.replace(/assets\/icones\/([\w-]+\.(?:png|jpg))/g, (m, f) => (AP_ICONES.has(f) ? 'assets/icones/toon/' + f : m)));
    const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');   /* (img.src = ... : la bonne image des le depart) */
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get() { return d.get.call(this); }, set(v) { d.set.call(this, vers(String(v))); } });
    const un = (e) => { if (e.tagName === 'IMG') { const s = e.getAttribute('src'), n = vers(s); if (n !== s) e.setAttribute('src', n); }
      const st = e.getAttribute('style'); if (st && st.indexOf('assets/icones/') >= 0) { const n = vers(st); if (n !== st) e.setAttribute('style', n); } };
    const fixer = (el) => { if (!el || el.nodeType !== 1) return; un(el); el.querySelectorAll('img[src*="assets/icones/"],[style*="assets/icones/"]').forEach(un); };   /* (le HTML ecrit en texte, innerHTML) */
    new MutationObserver((L) => L.forEach((m) => { if (m.type === 'attributes') { if (m.target.nodeType === 1) un(m.target); } else m.addedNodes.forEach(fixer); }))
      .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] });
    fixer(document.documentElement);
  }
  /* ---------- le perso refait de sa classe ---------- */
  const FICH = { cra: ['essai-squelette.js', 'cra2', ['craElfe', 'craElfeF']], iop: ['essai-iop.js', 'iop2', ['iop', 'iopF']], osa: ['essai-osa.js', 'osa2', ['osa', 'osaF']] };
  const js = (f) => new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/' + f + '?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  let charge = null, G = null;
  if (!/[?&](iop2|osa2|cra2|rat2)=/i.test(location.search)) {   /* (avec ces reglages dans l'adresse, 30-boucle.js charge deja les pages d'essai) */
    /* (14/12/2026, « j'ai pas l'affichage des nouveaux persos sur les cartes launcher », Mathieu) : essai-commun.js arrive des l'accueil, ses cartes « Tes parties »
       montrent le perso refait de chaque partie deja jouee avec lui (sa photo est prise apres 6 s sur la ferme, gardee dans ce navigateur, ferme-portraits-refaits) */
    if (!window.__essaiCommun) { window.__essaiCommun = true; js('essai-commun.js'); }
    /* LE PRECHARGEMENT A L'ACCUEIL (16/12/2026, « Temps de chargement », Mathieu) : pendant l'ecran des parties, le perso refait de la partie en cours, sa coiffe
       et sa cape portees sont deja telecharges (la partie choisie est S_ des l'accueil, en changer recharge la page) ; a « Jouer », le navigateur les a deja. Memes
       adresses que le chargement du perso (essai-*.js, capesSquelette, coiffesSquelette), donc en ligne le cache sert ; en local les capes et coiffes gardent
       une adresse neuve a chaque fois (les essais de refonte), seul le modele du perso profite du prechargement. */
    let pre = '';
    const prechargerAP = async () => {
      if (typeof enAccueil === 'undefined' || !enAccueil || typeof S_ === 'undefined' || !S_ || !S_.perso || typeof classeDe !== 'function') return;
      const cl = classeDe(), f = typeof sexeDe === 'function' && sexeDe() === 'f', eq = S_.equip || {};
      const nom = cl === 'roub' ? (f ? 'ratonF' : 'raton') : (FICH[cl] ? FICH[cl][2][f ? 1 : 0] : null); if (!nom) return;
      const k = nom + '|' + (eq.coiffe || '') + '|' + (eq.cape || ''); if (k === pre) return; pre = k; lireNormalesGardees();
      fetch('assets/modeles/essais/persos/' + nom + '-anime.glb?v=' + VERSION_MODELES, { priority: 'low' }).then((r) => r.arrayBuffer()).catch(() => {});
      if (cl === 'roub') return;   /* (le raton : ses pieces viennent avec lui, essai-raton.js) */
      if (eq.cape) { if (!window.capesSquelette) await js('capes-squelette.js'); try { if (window.capesSquelette) capesSquelette.charger(nom).catch(() => {}); } catch (e) { /* rien */ } }
      if (eq.coiffe) { if (!window.coiffesSquelette) await js('coiffes-squelette.js');
        try { const C = window.coiffesSquelette, c = C && C.cleEquip(eq.coiffe); if (c && C.trouver) C.trouver(nom, c).catch(() => {}); } catch (e) { /* rien */ } }
    };
    /* (16/12/2026) le lissage des normales du perso refait, garde par le navigateur d'une entree a l'autre (traces/perso-v2/normales-lissees.js), relu ici
     pendant l'accueil : l'entree en partie n'a plus a le recalculer (3 s sur un telephone) */
  let normalesLues = false; const lireNormalesGardees = () => { if (normalesLues) return; normalesLues = true;
    try { const rq = indexedDB.open('ferme-normales', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('n');
      rq.onsuccess = () => { try { const db = rq.result, C = (window.__normalesCache = window.__normalesCache || new Map()), cur = db.transaction('n', 'readonly').objectStore('n').openCursor();
        cur.onsuccess = () => { const c = cur.result; if (!c) { db.close(); return; } if (!C.has(c.key)) C.set(c.key, c.value); c.continue(); }; } catch (e) { /* rien */ } }; } catch (e) { /* rien */ } };
  const tPre = setInterval(() => { if (typeof enAccueil !== 'undefined' && !enAccueil) { clearInterval(tPre); return; } prechargerAP().catch(() => {}); }, 1500);
    const t = setInterval(() => {
      if (typeof enAccueil === 'undefined' || enAccueil || typeof S_ === 'undefined' || !S_ || !S_.perso || typeof classeDe !== 'function') return;
      clearInterval(t); const cl = classeDe(); charge = cl; if (!FICH[cl]) return;   /* (le Roublard : son raton vient de 29zzv-roublard.js ; charge pose quand meme : la garde de la vue tourne) */
      chargerRefait(cl, typeof sexeDe === 'function' && sexeDe() === 'f');
    }, 400);
  }
  /* ---------- L'ANCIEN PERSO, PLUS JAMAIS (14/12/2026, « les anciens faudra plus les voir nulle part du tout, peu importe la raison », Mathieu) ----------
     A chaque image dessinee (rendu.render), sur son compte : l'ancien perso (paysanMesh, qui continue de travailler) est cache, seul le perso refait de la
     classe et du sexe du moment se montre, et le raton seulement en Roublard. Pas encore charge : personne plutot que l'ancien (l'ecran de chargement tient a
     l'arrivee, plus bas). Dans le mode test, changer de classe ou de sexe charge le perso refait voulu (chaque essai-*.js remettait sa classe : le choix du
     bouton passe avant, apVoulu). Seul l'apercu envoye aux autres joueurs (imageFerme) garde l'ancien perso, eux ne voient pas la refonte. */
  const charges = new Set();
  function chargerRefait(cl, f) { if (!FICH[cl]) return; const nom = FICH[cl][2][f ? 1 : 0]; if (charges.has(nom)) return; charges.add(nom);
    window.ESSAI_Q = '?' + FICH[cl][1] + '=' + (f ? 'f' : '1'); js(FICH[cl][0]); }
  const nomVoulu = () => { const cl = classeDe(); return FICH[cl] ? FICH[cl][2][typeof sexeDe === 'function' && sexeDe() === 'f' ? 1 : 0] : null; };
  const persoRefait = () => { if (G && G.parent && G.userData.nomSq === nomVoulu()) return G; G = null; if (!charge || typeof scene === 'undefined') return null;
    const n = nomVoulu(); if (!n) return null; scene.children.forEach((o) => { if (!G && o.userData && o.userData.nomSq === n && o.userData.anim && !o.userData.raton) G = o; }); return G; };
  const garderVue = () => { if (typeof enAccueil !== 'undefined' && enAccueil) return; if (window.__apApercu || !charge || typeof classeDe !== 'function') return;
    if (typeof paysanMesh !== 'undefined' && paysanMesh && paysanMesh.visible) paysanMesh.visible = false;
    const n = nomVoulu(); if (n && !charges.has(n)) chargerRefait(classeDe(), typeof sexeDe === 'function' && sexeDe() === 'f');
    if (typeof scene !== 'undefined') scene.children.forEach((o) => { const u = o.userData; if (!u || !u.nomSq || !u.anim || u.raton || o === window.RATON2) return; const v = u.nomSq === n; if (o.visible !== v) o.visible = v; });
    if (window.RATON2) { const v = classeDe() === 'roub'; if (window.RATON2.visible !== v) window.RATON2.visible = v; } };
  requestAnimationFrame(function garde() { requestAnimationFrame(garde); try { garderVue(); } catch (e) { /* rien */ }
    if (typeof rendu !== 'undefined' && rendu && !rendu.__apVue) { const r0 = rendu.render.bind(rendu); rendu.__apVue = true; rendu.render = function (s_, c_) { try { garderVue(); } catch (e) { /* rien */ }
      if (apTient && !apDessin) { const t = performance.now(); if (t - apDernier < 700) return; apDernier = t; } return r0(s_, c_); }; } });   /* (16/12/2026, le temps de chargement sur un petit appareil : tant que l'ecran « On habille ton heros », opaque, cache la ferme, une image toutes les 0,7 s au lieu de 60 ; 3,5 s gagnees sur 11 au processeur d'un telephone. Les dernieres 0,4 s, toutes les images, pour que la tenue posee soit dessinee avant que l'ecran s'efface) */
  let apVoulu = null;   /* (la classe choisie au bouton du mode test : les essai-*.js ne la remettent plus a la leur) */
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-test-classe]'); if (b) apVoulu = b.dataset.testClasse; }, true);
  { const ct = () => { if (typeof changerClasseTest !== 'function' || changerClasseTest.__ap) return; const c0 = changerClasseTest;
      changerClasseTest = function (cl) { if (apVoulu && cl !== apVoulu) return; return c0.apply(this, arguments); }; changerClasseTest.__ap = true; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ct); else ct(); }
  /* ce qui part chez les autres joueurs (l'apercu de la ferme et du perso) : toujours l'ancien perso, rien des avant-premieres */
  if (typeof imageFerme === 'function') { const iF0 = imageFerme; imageFerme = function () {
    const caches = []; try { if (typeof scene !== 'undefined') scene.traverse((o) => { if (o.userData && o.userData.nomSq && o.visible) { o.visible = false; caches.push(o); } }); } catch (e) { /* rien */ }
    const pv = typeof paysanMesh !== 'undefined' && paysanMesh ? paysanMesh.visible : null; if (caches.length && pv === false) paysanMesh.visible = true; if (typeof bouftousMesh !== 'undefined' && window.bouftouNuageIci && window.bouftouNuageIci()) bouftousMesh.forEach((m) => { if (m && m.visible) { m.visible = false; caches.push(m); } }); /* (14/12/2026 : le nouveau Bouftou ne part pas chez les autres, l'enclos est vide sur l'apercu) */
    window.__apApercu = true; try { return iF0.apply(this, arguments); } finally { window.__apApercu = false; caches.forEach((o) => { o.visible = true; }); if (pv !== null) paysanMesh.visible = pv; } }; }
  if (typeof imagePerso === 'function' && typeof portraitPerso === 'function') { const ip0 = imagePerso, ppAvant = portraitPerso; imagePerso = function () {
    const pp = portraitPerso; portraitPerso = ppAvant; try { return ip0.apply(this, arguments); } finally { portraitPerso = pp; } }; }   /* (portraitPerso est lu avant la premiere attente) */
  /* ---------- L'ECRAN DE CHARGEMENT TIENT JUSQU'AU PERSO REFAIT (14/12/2026, « quand on arrive, des fois ca montre encore les anciens skin, les chargements
     semblent lents, a la limite on augmente le temps de chargement pour rentrer dans la game pour que ca charge tout bien proprement », Mathieu) : le perso
     refait (et le raton du Roublard) ne se charge qu'une fois la partie lancee ; l'ancien perso se voyait le temps d'arriver, puis sa coiffe et sa cape.
     Desormais « Jouer » garde l'ecran de chargement devant jusqu'a ce que le perso refait soit pose, coiffe et cape comprises (ou signalees absentes pour lui),
     25 s au plus. Sur son compte seulement (AP_ICI). ---------- */
  const tenueApPrete = (g) => { const eq = (S_ && S_.equip) || {}, u = g.userData || {};
    return (!eq.coiffe || !!u.coiffeSq || !!u.coiffeInfo) && (!eq.cape || !!u.capeSq || !!u.capeInfo); };
  const persoApPret = () => { const cl = classeDe(); if (cl === 'roub') return !!window.RATON2 && tenueApPrete(window.RATON2); const g = persoRefait(); return !!g && tenueApPrete(g); };
  let apTient = false, apDessin = false, apDernier = 0, cacherAP = null;   /* (pendant qu'il tient, le cacherChargement de la fin de l'ile, 33-demarrage.js, attend) */
  async function tenirChargementAP() {
    if (apTient) return; apTient = true; const ch = document.getElementById('chargement'), tx = document.getElementById('chargement-texte'), pct = document.getElementById('chargement-pct'); if (!ch) return;
    ch.hidden = false; ch.classList.remove('fini'); if (tx) tx.textContent = 'On habille ton héros...'; if (pct) pct.textContent = '';
    const t0 = performance.now(), att = (ms) => new Promise((r) => setTimeout(r, ms));
    while (performance.now() - t0 < 25000) { try { if (persoApPret()) break; } catch (e) { /* rien */ } await att(200); }
    apDessin = true; await att(400); apDessin = false; /* (deux ou trois images de plus : la tenue posee est dessinee avant que l'ecran s'efface) */
    apTient = false; if (cacherAP) cacherAP(); else { ch.classList.add('fini'); setTimeout(() => { ch.hidden = true; }, 700); }
  }
  const brancherLancerAP = () => { if (typeof lancer !== 'function' || lancer.__ap) return; const lancerAP = lancer;   /* (lancer vient de 33-demarrage.js, charge apres ce fichier) */
    lancer = function () { const r = lancerAP.apply(this, arguments);
      try { if (typeof enAccueil !== 'undefined' && !enAccueil && S_ && S_.perso && (FICH[classeDe()] || classeDe() === 'roub') && !persoApPret()) tenirChargementAP(); } catch (e) { /* rien */ }
      return r; }; lancer.__ap = true;
    if (typeof cacherChargement === 'function') { cacherAP = cacherChargement; cacherChargement = function () { if (apTient) return; return cacherAP.apply(this, arguments); }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancherLancerAP); else brancherLancerAP();
}
