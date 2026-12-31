'use strict';
/* « M'AVERTIR QUAND UN AMI SE CONNECTE » (28/12/2026, par Discord : « rajouter un bouton quelque part "m'avertir qu'un ami est connecté" », Mathieu). Dans Contacts, onglet Amis : un interrupteur, gardé
   sur l'appareil, éteint au départ. Allumé : une petite carte en haut de l'écran (sa tête, sa classe, son niveau) et un son quand un ami passe en ligne ; toucher la carte ouvre Contacts. Au lancement du
   jeu, une seule carte pour ceux qui sont déjà là. Jamais pendant un combat (la liste n'y est pas relue : la carte vient à la fin), un simple message au laboratoire et au Repaire. Le même ami pas deux fois
   en 10 minutes. Jeu dans un autre onglet : la liste est relue une fois par minute, le son part et le titre de l'onglet le dit. Sur le compte de Mathieu seulement pour l'instant (almIci) */
const ALM = { cle: 'ferme-avertir-amis', la: null, dit: {}, carte: null, titre: null, pile: [] };
const almIci = () => { try { return typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
const almOn = () => { try { return almIci() && localStorage.getItem(ALM.cle) === '1'; } catch (e) { return false; } };
{
  const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '.ct-alerte{display:flex;align-items:center;gap:10px;margin:2px 0 8px;padding:8px 12px;border-radius:12px;background:rgba(28,14,4,.38);font:800 .84rem/1.25 var(--f-texte);color:#fdf0d8;cursor:pointer;text-wrap:balance}.ct-alerte img{width:28px;height:28px;object-fit:contain;flex:none}.ct-alerte span{flex:1;min-width:0}.ct-alerte .inter{flex:none}'
    + '.invit-groupe.ami-co{cursor:pointer;width:max-content;max-width:min(380px, calc(100% - 24px));flex-wrap:nowrap;padding-right:16px}html.tel-neuf .invit-groupe.ami-co{top:calc(88px + env(safe-area-inset-top, 0px))}'
    /* au lanceur (31/12/2026, « la connexion d'un ami dans le launcher qui se superpose, pas fan », Mathieu) : un ruban vert sur le bord du cadre, en face de « Tes parties », ou il n'y a rien dessous */
    + '.alm-ruban{position:absolute;z-index:2;box-sizing:border-box;display:flex;align-items:center;gap:7px;padding:0 13px 0 5px;border:3px solid #3b2a1a;border-radius:12px;box-shadow:0 4px 0 #3b2a1a;background:#58a824;color:#fff;font:400 .98rem/1.1 var(--f-titre);text-shadow:0 2px 0 rgba(0,0,0,.32);rotate:1.5deg;white-space:nowrap;cursor:pointer;animation:alm-ruban .28s ease-out}.alm-ruban>.nom{min-width:0;overflow:hidden;text-overflow:ellipsis;padding:3px 0 2px}.alm-ruban>.pic{flex:none;width:26px;height:26px;border-radius:50%;overflow:hidden;background:var(--c1)}.alm-ruban>.pic img{display:block;width:100%;height:100%;object-fit:cover}.alm-ruban>i{display:none;flex:none;width:9px;height:9px;border-radius:50%;background:#e6ff9e;border:2px solid #2f5e10}.alm-ruban.court em{display:none}.alm-ruban.court>i{display:block}.alm-ruban em{font-style:normal}@keyframes alm-ruban{from{opacity:0;translate:0 8px}}'; document.head.appendChild(st);
  const vc0 = vueContacts; vueContacts = function () { const h = vc0.apply(this, arguments), D = CONTACTS.data; if (!almIci() || CONTACTS.onglet !== 'amis' || !D || !D.ok || !(D.amis || []).length) return h; const on = almOn();
    const l = '<div class="ct-alerte" data-alm><img src="assets/icones/barre-contacts.png?v=' + VERSION_MODELES + '" alt=""><span>M’avertir quand un ami se connecte</span><button class="inter' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="M’avertir quand un ami se connecte"></button></div>';
    const i = h.indexOf('<div class="ct-ligne">'); return i < 0 ? h : h.slice(0, i) + l + h.slice(i); };
  document.addEventListener('click', (ev) => { const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    if (t.closest('[data-alm]') && modaleOuverte === 'contacts') { const v = !almOn(); try { localStorage.setItem(ALM.cle, v ? '1' : '0'); } catch (e) { /* rien */ } if (v) { ALM.la = new Set(enLigneAlm().map((j) => j.id)); try { son('quete'); } catch (e) { /* sans le son */ } } redessinerContacts(); return; }
    if (ALM.carte && t.closest('.alm-ruban')) { rangerCarteAlm(); return; } /* (au lanceur, Contacts s'ouvrirait derriere l'ecran) */
    if (ALM.carte && t.closest('.ami-co')) { rangerCarteAlm(); CONTACTS.msg = ''; ouvrirContacts('amis'); } });
  const enLigneAlm = () => ((CONTACTS.data && CONTACTS.data.ok && CONTACTS.data.amis) || []).filter((j) => j.en_ligne);
  const rangerCarteAlm = () => { if (ALM.carte) { ALM.carte.remove(); ALM.carte = null; } };
  const quoiAlm = (L) => (L.length === 1 ? '<b>' + echapper(L[0].pseudo) + '</b> est en ligne<small>' + [CLASSES_CONTACT[L[0].classe], L[0].niveau ? 'niveau ' + L[0].niveau : ''].filter(Boolean).join(', ') + '</small>' : '<b>' + L.length + ' amis</b> sont en ligne<small>' + L.slice(0, 3).map((j) => echapper(j.pseudo)).join(', ') + (L.length > 3 ? '…' : '') + '</small>');
  /* le ruban du lanceur : a la hauteur du titre « Tes parties », jamais plus large que la place qui reste a sa droite ; ailleurs dans le lanceur (connexion, creation, nouveautes) : le son seulement */
  const poserRubanAlm = (el) => { const T = [...document.querySelectorAll('#accueil-carte .parties-titre')].find((e) => e.offsetParent), P = T && T.offsetParent; if (!P) return false; if (el.parentNode !== P) P.appendChild(el);
    el.style.top = T.offsetTop + 'px'; el.style.height = T.offsetHeight + 'px'; el.style.right = '16px'; const w = Math.max(90, P.clientWidth - T.offsetLeft - T.offsetWidth - 34) + 'px'; if (el.dataset.w !== w) { el.dataset.w = w; el.style.maxWidth = w; el.classList.remove('court'); const n = el.querySelector('.nom'); el.classList.toggle('court', n.scrollWidth > n.clientWidth + 1); } return true; }; /* (trop etroit, au telephone : le nom et un point lumineux, sans « en ligne ») */
  function rubanAlm(L) { const el = document.createElement('div'); el.className = 'alm-ruban'; el.innerHTML = picJoueur(L[0]) + '<span class="nom">' + (L.length === 1 ? echapper(L[0].pseudo) : L.length + ' amis') + '<em> en ligne</em></span><i></i>'; if (!poserRubanAlm(el)) return; ALM.carte = el;
    let reste = 15000, t0 = performance.now(); const f = () => { if (ALM.carte !== el) return; const t = performance.now(); if (!document.hidden) reste -= Math.min(500, t - t0); t0 = t; if (reste <= 0 || !enAccueil || !poserRubanAlm(el)) { rangerCarteAlm(); return; } setTimeout(f, 250); }; f(); } /* (le lanceur redessine ses cartes : le ruban se remet) */
  function avertirAlm(L) {
    try { son('quete'); } catch (e) { /* sans le son */ }
    if (document.hidden) { if (ALM.titre == null) ALM.titre = document.title; document.title = '● ' + (L.length === 1 ? L[0].pseudo + ' est en ligne' : L.length + ' amis sont en ligne'); }
    if (typeof lieu !== 'undefined' && lieu === 'donjon') { toast(L.length === 1 ? echapper(L[0].pseudo) + ' est en ligne.' : L.length + ' amis sont en ligne.', 'or'); return; }
    rangerCarteAlm(); if (typeof enAccueil !== 'undefined' && enAccueil) { rubanAlm(L); return; }
    const el = document.createElement('div'); el.className = 'invit-groupe ami-co'; el.innerHTML = picJoueur(L[0]) + '<div class="ig-txt">' + quoiAlm(L) + '</div>'; document.body.appendChild(el); ALM.carte = el;
    let reste = 8000, t0 = performance.now(); const f = () => { if (ALM.carte !== el) return; const t = performance.now(); if (!document.hidden) reste -= Math.min(500, t - t0); t0 = t; if (reste <= 0 || (typeof combat !== 'undefined' && combat)) { rangerCarteAlm(); return; } setTimeout(f, 250); }; f(); /* (le temps ne passe que si l'on regarde le jeu) */
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ALM.titre != null) { document.title = ALM.titre; ALM.titre = null; } });
  function comparerAlm() {
    if (!CONTACTS.data || !CONTACTS.data.ok) return; const L = enLigneAlm(), la = ALM.la; ALM.la = new Set(L.map((j) => j.id)); if (!almOn()) return;
    const t = tempsReel(), neufs = L.filter((j) => (!la || !la.has(j.id)) && !(t - (ALM.dit[j.id] || 0) < 600000)); if (!neufs.length) return;
    neufs.forEach((j) => { ALM.dit[j.id] = t; }); avertirAlm(neufs); }
  const ch0 = chargerContacts; chargerContacts = function () { return ch0.apply(this, arguments).then((r) => { try { comparerAlm(); } catch (e) { console.warn('amis connectes', e); } return r; }); };
  setInterval(() => { try { if (!document.hidden || !almOn() || !ENLIGNE || combat || !contactsVisibles()) return; const m = horlogeJeu.reel(); if (m - (CONTACTS.tPoll || 0) < 55000) return; CONTACTS.tPoll = m; chargerContacts(); } catch (e) { /* avant la ferme */ } }, 20000); /* (l'onglet caché : la liste n'était plus relue) */
}
