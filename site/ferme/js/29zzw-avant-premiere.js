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
  Object.assign(STATS_CLASSE.iop, { pv: (l) => 88 + 19 * l, deg: (l) => Math.round(12 + 2 * l) });   /* (26/12/2026, « PV par niveau du Iop met 19, et Sacri 25 », Mathieu : 17 par niveau avant) */
  Object.assign(STATS_CLASSE.cra, { pv: (l) => 58 + 12 * l });
  Object.assign(STATS_CLASSE.osa, { pv: (l) => 65 + 15 * l, deg: (l) => Math.round(8 + 2 * l), portee: 3.5 * S });
  if (STATS_CLASSE.roub) STATS_CLASSE.roub.pv = (l) => 77 + 15 * l;   /* (STATS_CLASSE.roub : pose par 29zzv-roublard.js, avant ce fichier) */
  /* ---------- les icones toon (en ligne seulement : sur le PC, assets/icones/ a deja les nouvelles) ---------- */
  if (!SORTIE_160 && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {   /* (a la sortie de la 1.6.0, les nouvelles sont a la place des anciennes sur le site, outils/copier_vers_site.py : plus d'echange, 16/12/2026) */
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
  /* LES COEQUIPIERS DU LABO EN PERSO REFAIT (16/12/2026, « a la sortie tout devra etre comme sur ma partie admin », Mathieu) : a la sortie de la 1.6.0, un
     coequipier Iop, Cra ou Osamodas est un perso refait (FABRIQUES_REFAITS, traces/perso-v2/essai-*.js), comme le Roublard est un raton (29zzv) : il suit son
     avatar (29zr), qui reste cache et porte sa place et ses gestes rejoues (29zs) ; sa coiffe et sa cape sont celles de sa tenue (TENUES), ses couleurs aussi
     quand ferme_tenues les donne. Charge en meme temps que l'avatar ; s'il ne vient pas, l'ancien avatar se remontre plutot que personne. */
  if (SORTIE_160 && typeof creerAvatar === 'function' && typeof retirerAvatar === 'function') {
    const FAB = {}, fabriqueDe = (cl) => FAB[cl] || (FAB[cl] = (window.FABRIQUES_REFAITS && window.FABRIQUES_REFAITS[cl]) ? Promise.resolve(window.FABRIQUES_REFAITS[cl])
      : new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/' + FICH[cl][0] + '?v=' + Date.now(); s.dataset.fabrique = '1'; s.onload = s.onerror = () => ok((window.FABRIQUES_REFAITS || {})[cl] || null); document.head.appendChild(s); }));
    const tenueCoeq = (A) => { const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || {};
      return Object.assign({ perso: { classe: A.classe, sexe: t.sexe === 'f' ? 'f' : 'm', look: t.look || '', couleurs: typeof couleursCoeq === 'function' ? couleursCoeq(A.id, t) : t.couleurs || null }, equip: { coiffe: t.coiffe || null, cape: t.cape || null, arme: t.arme || null }, jets: {}, eveils: {} }, typeof skinsCoeq === 'function' ? skinsCoeq(A.id) : {}); }; /* (skinsCoeq : ses skins, 29zzzq, 22/12/2026) */
    const refaitAvatar = async (A) => { if (A.refait || A.refaitEnCours) return; A.refaitEnCours = true;
      try { const fab = await fabriqueDe(A.classe); if (!fab) throw new Error('fabrique ' + A.classe); if (MULTI.avatars.get(A.id) !== A) return;
        for (let k = 0; k < 15 && !(typeof TENUES !== 'undefined' && TENUES.de[A.id]); k++) await new Promise((r) => setTimeout(r, 200));   /* (sa tenue dit homme ou femme) */
        const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || null;
        const I = await fab({ local: false, femme: !!(t && t.sexe === 'f'), cible: () => A.g, etat: () => tenueCoeq(A), couleurs: () => (typeof couleursCoeq === 'function' ? couleursCoeq(A.id, t) : (t && t.couleurs) || null),
          enCombat: () => !!(typeof combat !== 'undefined' && combat && !combat.fin && typeof lieu !== 'undefined' && lieu === 'donjon'), aTerre: () => !!(A.cible && A.cible.tr) });
        if (MULTI.avatars.get(A.id) !== A) { I.fin(); return; } A.refait = I;
      } catch (e) { console.warn('coequipier refait', e); if (A.g) A.g.visible = true; } finally { A.refaitEnCours = false; } };
    const ca0 = creerAvatar; creerAvatar = function (P) { const A = ca0.apply(this, arguments); if (A && FICH[A.classe]) { A.g.visible = false; refaitAvatar(A); } return A; };
    const ra0 = retirerAvatar; retirerAvatar = function (id) { const A = MULTI.avatars.get(id); try { if (A && A.refait) { A.refait.fin(); A.refait = null; } } catch (e) { /* rien */ } return ra0.apply(this, arguments); };
    if (typeof habillerAvatar === 'function') { const ha0 = habillerAvatar; habillerAvatar = async function (A) { const r = await ha0.apply(this, arguments); if (A && FICH[A.classe] && A.g && (A.refait || A.refaitEnCours)) A.g.visible = false; return r; }; }   /* (sa tenue habillee a l'ancienne arrive apres : elle reste cachee) */
  }
  if (!/[?&](iop2|osa2|cra2|rat2)=/i.test(location.search)) {   /* (avec ces reglages dans l'adresse, 30-boucle.js charge deja les pages d'essai) */
    /* (14/12/2026, « j'ai pas l'affichage des nouveaux persos sur les cartes launcher », Mathieu) : essai-commun.js arrive des l'accueil, ses cartes « Tes parties »
       montrent le perso refait de chaque partie deja jouee avec lui (sa photo est prise apres 6 s sur la ferme, gardee dans ce navigateur, ferme-portraits-refaits) */
    if (!window.__essaiCommun) { window.__essaiCommun = true; js('essai-commun.js'); }
    /* LE PRECHARGEMENT A L'ACCUEIL (16/12/2026, « Temps de chargement », Mathieu) : pendant l'ecran des parties, le perso refait de la partie en cours, sa coiffe
       et sa cape portees sont deja telecharges (la partie choisie est S_ des l'accueil, en changer recharge la page) ; a « Jouer », le navigateur les a deja. Memes
       adresses que le chargement du perso (essai-*.js, capesSquelette, coiffesSquelette), donc en ligne le cache sert ; en local les capes et coiffes gardent
       une adresse neuve a chaque fois (les essais de refonte), seul le modele du perso profite du prechargement. */
    let pre = '';
    const unJs = (f) => { const L = window.persoJs || (window.persoJs = {}); return L[f] || (L[f] = js(f)); }; window.persoJsPris = async (f) => { const L = window.persoJs || {}, p = L[f]; if (!p) return false; delete L[f]; try { await p; } catch (e) { return false; } return true; };   /* (27/12/2026 : essai-*.js attend ces scripts-la au lieu de les relancer ; charges deux fois, ils relisaient la coiffe entiere) */
    const prechargerAP = async () => {
      if (typeof enAccueil === 'undefined' || !enAccueil || typeof S_ === 'undefined' || !S_ || !S_.perso || typeof classeDe !== 'function') return;
      const cl = classeDe(), f = typeof sexeDe === 'function' && sexeDe() === 'f', eq = S_.equip || {};
      const nom = cl === 'roub' ? (f ? 'ratonF' : 'raton') : (FICH[cl] ? FICH[cl][2][f ? 1 : 0] : null); if (!nom) return;
      /* (27/12/2026, le chargement, Mathieu : l'ancien prechargement demandait le corps sous une autre version que le jeu, et le fichier de capes de base meme avec une cape d'apparat ou des Sous-sols. Tout le monde
         telechargeait 2 a 4 Mo de corps et 5,7 Mo de capes pour rien. Il demande maintenant les memes adresses que le jeu, ?prechargeold=1 : comme avant) */
      const avant = /[?&]prechargeold=1/.test(location.search), coi = (!avant && typeof window.apparatCoiffe === 'function' && window.apparatCoiffe()) || '', pano = avant ? '' : (typeof window.apparatCape === 'function' && window.apparatCape()) || ((x) => (typeof window.lookP12 === 'function' && window.lookP12(x, 'cape')) || x)(eq.cape ? (window.lookPiece && window.lookPiece(eq.cape)) || String(eq.cape).replace(/-cape.*$/, '') : '');
      const k = nom + '|' + (eq.coiffe || '') + '|' + (eq.cape || '') + '|' + coi + '|' + pano; if (k === pre) return; pre = k; lireNormalesGardees();
      const corps = nom + (!avant && typeof CLASSES_STYLE_ICI !== 'undefined' && CLASSES_STYLE_ICI && CLASSES_STYLE.prets.includes(nom) ? '-dessin.glb' : '-anime.glb');
      fetch('assets/modeles/essais/persos/' + corps + '?v=' + ((!avant && VERSIONS_FICHIERS[corps]) || VERSION_MODELES), { priority: 'low' }).then((r) => r.arrayBuffer()).catch(() => {});
      if (cl === 'roub') return;   /* (le raton : ses pieces viennent avec lui, essai-raton.js) */
      if (avant ? eq.cape : pano) { if (!window.capesSquelette) await unJs('capes-squelette.js'); try { if (window.capesSquelette) capesSquelette.charger(nom + (/^p12/.test(pano) ? '-p12' : /^cape[a-z]/.test(pano) ? '-app' : '')).catch(() => {}); } catch (e) { /* rien */ } }   /* (le meme fichier que poserCape, capes-squelette.js) */
      if (eq.coiffe || coi) { if (!window.coiffesSquelette) await unJs('coiffes-squelette.js');
        try { const C = window.coiffesSquelette, c = C && (coi || C.cleEquip(eq.coiffe)); if (c && C.trouver) C.trouver(nom, c).catch(() => {}); } catch (e) { /* rien */ } }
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
  requestAnimationFrame(function garde() { if (typeof rendu !== 'undefined' && rendu && rendu.__apVue) return; /* (28/12/2026 : ensuite, chaque dessin du jeu s'en charge) */ requestAnimationFrame(garde); try { garderVue(); } catch (e) { /* rien */ }
    if (typeof rendu !== 'undefined' && rendu && !rendu.__apVue) { const r0 = rendu.render.bind(rendu); rendu.__apVue = true; rendu.render = function (s_, c_) { try { garderVue(); } catch (e) { /* rien */ }
      if (apTient && !apDessin) { const t = performance.now(); if (t - apDernier < 700) return; apDernier = t; } return r0(s_, c_); }; } });   /* (16/12/2026, le temps de chargement sur un petit appareil : tant que l'ecran « On habille ton heros », opaque, cache la ferme, une image toutes les 0,7 s au lieu de 60 ; 3,5 s gagnees sur 11 au processeur d'un telephone. Les dernieres 0,4 s, toutes les images, pour que la tenue posee soit dessinee avant que l'ecran s'efface) */
  window.apVouloir = (cl) => { apVoulu = cl; };   /* (la Potion de classe, 29zzzs, 22/12/2026 : sans elle, le script du perso d'avant remettait sa classe dans la vraie partie, et l'arme y perdait son jet) */
  let apVoulu = null;   /* (la classe choisie au bouton du mode test : les essai-*.js ne la remettent plus a la leur) */
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-test-classe]'); if (b) apVoulu = b.dataset.testClasse; }, true);
  { const ct = () => { if (typeof changerClasseTest !== 'function' || changerClasseTest.__ap) return; const c0 = changerClasseTest;
      changerClasseTest = function (cl) { if (apVoulu && cl !== apVoulu) return; return c0.apply(this, arguments); }; changerClasseTest.__ap = true; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ct); else ct(); }
  /* ce qui part chez les autres joueurs (l'apercu de la ferme et du perso) : toujours l'ancien perso, rien des avant-premieres ; a la sortie de la 1.6.0
     (SORTIE_160, 16/12/2026), le perso refait, le nouveau Bouftou et le portrait refait partent tels quels */
  if (!SORTIE_160 && typeof imageFerme === 'function') { const iF0 = imageFerme; imageFerme = function () {
    const caches = []; try { if (typeof scene !== 'undefined') scene.traverse((o) => { if (o.userData && o.userData.nomSq && o.visible) { o.visible = false; caches.push(o); } }); } catch (e) { /* rien */ }
    const pv = typeof paysanMesh !== 'undefined' && paysanMesh ? paysanMesh.visible : null; if (caches.length && pv === false) paysanMesh.visible = true; if (typeof bouftousMesh !== 'undefined' && window.bouftouNuageIci && window.bouftouNuageIci()) bouftousMesh.forEach((m) => { if (m && m.visible) { m.visible = false; caches.push(m); } }); /* (14/12/2026 : le nouveau Bouftou ne part pas chez les autres, l'enclos est vide sur l'apercu) */
    window.__apApercu = true; try { return iF0.apply(this, arguments); } finally { window.__apApercu = false; caches.forEach((o) => { o.visible = true; }); if (pv !== null) paysanMesh.visible = pv; } }; }
  if (!SORTIE_160 && typeof imagePerso === 'function' && typeof portraitPerso === 'function') { const ip0 = imagePerso, ppAvant = portraitPerso; imagePerso = function () {
    const pp = portraitPerso; portraitPerso = ppAvant; try { return ip0.apply(this, arguments); } finally { portraitPerso = pp; } }; }   /* (portraitPerso est lu avant la premiere attente) */
  /* LA TETE REFAITE CHEZ LES AMIS ET LE GROUPE (16/12/2026, « a la sortie tout devra etre comme sur ma partie admin », Mathieu) : la petite tete des contacts
     (29zq) est dessinee par le jeu de celui qui regarde, avec l'ancien perso. Le perso refait ne se dessine pas comme ca (3 a 4 Mo de modele par joueur) :
     chacun envoie la photo de sa propre tete refaite (teteRefaiteEssai, 96 px) avec l'apercu des 10 minutes, et la cle de sa tenue (DAMOCLES/sql/100,
     ferme_apercu_tete) ; ferme_tenues la renvoie a ses amis. Envoyee des maintenant depuis le compte de Mathieu, affichee a tous a la sortie (SORTIE_160) ;
     avant, rien ne change. Tenue changee depuis la photo, ou pas encore de photo : l'icone de la classe, jamais l'ancien perso. */
  const tete96 = (src) => new Promise((ok) => { if (!src) { ok(null); return; } const im = new Image(); im.onerror = () => ok(null);
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(im, 0, 0, 96, 96); const w = c.toDataURL('image/webp', 0.82); ok(/^data:image\/webp/.test(w) ? w : c.toDataURL('image/png')); }; im.src = src; });
  const cleTenueMoi = () => { if (typeof cleTenue !== 'function' || typeof S_ === 'undefined' || !S_ || !S_.perso) return null; const q = S_.equip || {};
    return cleTenue({ classe: S_.perso.classe, sexe: S_.perso.sexe, look: S_.perso.look, coiffe: q.coiffe, cape: q.cape, arme: q.arme }); };
  const teteSv = { cle: '', coupe: false };
  const envoyerTeteRefaite = async () => { if (!AP_ICI || teteSv.coupe || typeof window.teteRefaiteEssai !== 'function') return; const cle = cleTenueMoi(); if (!cle || cle === teteSv.cle) return;
    const src = await tete96(window.teteRefaiteEssai()); if (!src) return;
    try { const jeton = jetonInvite(), jwt = jeton ? null : await jetonSite(), r = await rpc('ferme_apercu_tete', { p_jeton: jeton, p_tete: src, p_cle: cle }, jwt);
      if (r && r.ok && r.pris) teteSv.cle = cle; else if (r && r.erreur === 'image') teteSv.coupe = true; } catch (e) { if (/HTTP 404/.test(String(e))) teteSv.coupe = true; } }; /* (404 : sql/100 pas encore passe, plus d'essai jusqu'au prochain chargement) */
  if (typeof envoyerApercu === 'function') { const ea0 = envoyerApercu; envoyerApercu = async function () { const r = await ea0.apply(this, arguments); try { await envoyerTeteRefaite(); } catch (e) { /* rien */ } return r; }; }
  /* lu par dessinerTetes (29zq) : undefined = comme avant (l'ancien perso dessine) ; sinon la tete a montrer, ou null pour l'icone de la classe */
  window.teteRefaitePour = async (t, k) => { if (!SORTIE_160 || !t) return undefined;
    if (t.tete && t.tete_cle === k) return t.tete;
    if (!('tete' in t) && k === cleTenueMoi() && typeof window.teteRefaiteEssai === 'function') return tete96(window.teteRefaiteEssai());   /* (la sienne : prise sur place) */
    return null; };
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
