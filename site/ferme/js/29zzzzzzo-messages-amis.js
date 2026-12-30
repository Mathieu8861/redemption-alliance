'use strict';
/* LES MESSAGES ENTRE AMIS (30/12/2026, « fait en sorte qu'on puisse envoyer un message à un ami aussi stp, qui s'affiche en bas à gauche », Mathieu).
   - Contacts, onglet Amis : une bulle orange à côté de « Retirer » ouvre la conversation en bas à gauche, prête à écrire.
   - En bas à gauche : le message d'un ami apparaît avec les autres textes du jeu (bleu, 15 s), un clic dessus pour répondre ; un chiffre rouge sur « Messages » tant qu'il n'est pas lu.
     Au téléphone, rien ne s'ouvre tout seul (règle du 22/12) : le chiffre et un petit son.
   - Le panneau « Messages » a deux onglets, Tout et Amis, et une ligne pour écrire (Entrée envoie, Échap referme).
   Serveur : DAMOCLES/sql/104-ferme-messages.sql (ferme_message_envoyer, ferme_messages) ; seulement entre amis, 200 caractères, gardés 30 jours. Le jeu demande s'il y a du neuf toutes les
   10 s, toutes les 4 s quand on discute, toutes les 30 s onglet caché. outils/faux-nuage.mjs fait pareil en local.
   MSG_TOUS : ouvert à tous les joueurs le 30/12/2026 au soir (« Oui, pour tous », Mathieu) ; à false, seulement entre les comptes de test. */
const MSG_TOUS = true;
const MSGA = { L: [], dernier: 0, lu: 0, a: null, onglet: 'tout', liste: false, charge: false, envoie: false, coupe: false, premier: true, t: 0, vif: 0, compte: null };
{
  const st = document.createElement('style'); st.dataset.da = '1'; st.textContent = '.ma-ong{display:flex;gap:6px;margin:0 0 6px}.ma-ong button{flex:1;min-height:28px;padding:4px 8px;border:2px solid rgba(20,9,2,.7);border-radius:9px;background:rgba(20,9,2,.38);color:#ecd3aa;font:800 .76rem/1 var(--f-texte);cursor:pointer}.ma-ong button[aria-pressed=true]{background:#e8871e;border-color:#ffd27a;color:#fff}'
    + '#chat .journal li.ami{background:#1d5560;border-color:#2f8494;color:#f1fbff}#chat .journal li.ami b{color:#8fe6f2}#chat .journal li.ami.moi{background:#4d3216;border-color:#8a5c2c;color:#fdf0d8}#chat .journal li.ami.moi b{color:#ffcf86}#chat .journal li.ami time{color:#c5e4e9}#chat .journal li.ami.moi time{color:#dcc09a}#chat .journal li.ami span{overflow-wrap:anywhere}#chat .journal li.ami b[data-ma-nom]{cursor:pointer}#chat.ma-amis .journal li{grid-template-columns:auto 1fr}'
    + '.ma-form{position:relative;display:grid;gap:5px;margin:7px 0 2px}.ma-l{display:flex;gap:6px;align-items:center}.ma-qui{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 9px;border:0;border-radius:99px;background:rgba(20,9,2,.38);color:#fdf0d8;font:800 .74rem/1.2 var(--f-texte);cursor:pointer}.ma-qui span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ma-qui i{font-style:normal;color:#ffb23e}'
    + '.ma-form input{flex:1;min-width:0;height:36px;padding:0 10px;border:2px solid rgba(20,9,2,.8);border-radius:10px;background:#2a1a0c;color:#fff3da;font:700 .84rem/1 var(--f-texte);outline:none;user-select:text;-webkit-user-select:text}.ma-form input:focus{border-color:#ffb23e}.ma-form input::placeholder{color:#b79a72}.ma-env{flex:none;width:40px;height:36px;min-width:0!important;padding:0!important;display:grid!important;place-items:center}.ma-env svg{width:18px;height:18px;margin:0}'
    + '.ma-liste{position:absolute;left:0;bottom:calc(100% + 2px);z-index:2;width:100%;max-height:190px;overflow-y:auto;display:grid;gap:3px;padding:6px;border:2px solid rgba(20,9,2,.9);border-radius:12px;background:#3a2210;box-shadow:0 4px 0 rgba(20,9,2,.6)}.ma-liste[hidden]{display:none}.ma-liste button{display:flex;align-items:center;gap:7px;min-height:32px;padding:4px 8px;border:0;border-radius:8px;background:none;color:#fdf0d8;font:800 .8rem/1.2 var(--f-texte);text-align:left;cursor:pointer}.ma-liste button:hover,.ma-liste button[aria-pressed=true]{background:rgba(232,135,30,.35)}.ma-liste .ct-point{margin:0;flex:none}'
    + '.ma-err{margin:0;font:700 .74rem/1.3 var(--f-texte);color:#ffb59c;text-wrap:balance}.ma-err[hidden]{display:none}'
    + '.toast.ami.or{background:#1d5560;background-image:none;border-color:#0d333b;color:#f1fbff;pointer-events:auto;cursor:pointer;overflow-wrap:anywhere}.toast.ami.or b:not(.fois){color:#8fe6f2}.hud.en-combat #toasts>.toast.ami{pointer-events:none;font-size:.7rem;max-width:260px;opacity:1}'
    + 'body .b-journal[data-ma]{position:relative}body #fil .b-journal[data-ma]::after,html body .b-journal.b-journal[data-ma]::after{content:attr(data-ma);position:absolute;right:-9px;top:-9px;left:auto;bottom:auto;width:auto;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border:2px solid #2a1a0c;border-radius:99px;background:#e2413a;color:#fff;font:800 11px/14px var(--f-texte);text-align:center}'
    + '.ct-act .ma-ecrire{width:40px;min-width:40px;padding-left:0;padding-right:0;display:inline-grid;place-items:center}.ct-act .ma-ecrire svg{width:18px;height:18px;margin:0}@media(pointer:coarse){.ma-form input{font-size:16px;height:40px}.ma-env{width:44px;height:40px}.ma-ong button,.ma-qui{min-height:34px}}html.tel-neuf body .tel-etat .b-journal.b-journal[data-ma]::after{right:-5px;top:-8px}'
    + '@media (min-width:721px) and (min-height:481px){.hud #fil #chat:has(.ma-form) .journal{max-height:clamp(110px,calc(100vh - 640px),340px)}body:has(#fil.ouvert .ma-form) .cadre-groupe{display:none}}@media (max-height:480px){.hud #fil #chat:has(.ma-form) .journal{max-height:clamp(70px,calc(100vh - 285px),200px)}}#fil.ma-clav{z-index:9}#fil.ma-clav .journal{max-height:min(20vh,130px)}'; document.head.appendChild(st);
  const ici = () => { try { return typeof contactsVisibles === 'function' && contactsVisibles() && (MSG_TOUS || compteTest()); } catch (e) { return false; } };
  const peut = (id) => MSG_TOUS || COMPTES_AVANT.includes(id) || TESTEURS_ULTI.includes(id);
  const amis = () => ((CONTACTS.data && CONTACTS.data.ok && CONTACTS.data.amis) || []).filter((j) => peut(j.id));
  const cible = () => { const L = amis(); return L.find((j) => j.id === MSGA.a) || L.find((j) => j.en_ligne) || L[0] || null; };
  const ouvert = () => !$('chat').hidden && !document.hidden, nonLus = () => MSGA.L.filter((m) => !m.moi && !m.lu).length;
  const FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 20.4 21.5 12 3 3.6l.1 6.5L15 12 3.1 13.9z"/></svg>';
  const ERR = { vide: 'Écris quelque chose d’abord.', trop_long: '200 caractères au plus.', plus_ami: 'Vous n’êtes plus amis : tu ne peux plus lui écrire.', trop_messages: 'Doucement : attends une minute avant d’écrire encore.', deconnecte: 'Connecte-toi pour écrire à tes amis.' };
  const quand = (le) => { const d = new Date(le), n = new Date(tempsReel()), j = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); return j <= 0 ? h : j === 1 ? 'hier ' + h : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + h; };
  const badge = () => { const b = $('b-journal'), n = ici() ? nonLus() : 0; if (n) b.dataset.ma = n > 9 ? '9+' : n; else delete b.dataset.ma; };

  /* ---------- lire et recevoir ---------- */
  const lus = () => { const L = MSGA.L.filter((m) => !m.moi && !m.lu); if (!L.length) return; L.forEach((m) => { m.lu = true; MSGA.lu = Math.max(MSGA.lu, m.id); }); MSGA.t = 0; badge(); }; /* (le serveur le sait à la lecture suivante, tout de suite) */
  const ranger = (L) => { const la = new Set(MSGA.L.map((m) => m.id)), neufs = L.filter((m) => !la.has(m.id)); if (neufs.length) { MSGA.L = MSGA.L.concat(neufs).sort((a, b) => a.id - b.id).slice(-80); } return neufs; };
  const marquer = (txt, m) => { const j = JOURNAL[JOURNAL.length - 1]; if (j && j.msg === txt) { j.ma = m.ami; j.nom = m.moi ? 'Toi à ' + m.pseudo : m.pseudo; if (!$('chat').hidden) remplirChat(); } };
  function bulle(m, plus) { /* le message, dans la pile en bas à gauche */
    const txt = m.pseudo + ' : ' + m.texte; if (ouvert()) { noterJournal(txt, 'ami'); marquer(txt, m); return; }
    toast(txt, 'ami or'); marquer(txt, m); const el = [...$('toasts').children].find((e) => e.dataset.msg === txt); if (!el) return;
    el.dataset.maAmi = m.ami; el.innerHTML = '<b>' + echapper(m.pseudo) + ' :</b> ' + echapper(m.texte).replace(/ (?=[!?:;»])/g, '\u00a0') + (plus ? ' <b>(+' + plus + ')</b>' : ''); clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 15000);
  }
  function recevoir(L) {
    const neufs = ranger(L), R = neufs.filter((m) => !m.moi && !m.lu), premier = MSGA.premier; L.forEach((m) => { MSGA.dernier = Math.max(MSGA.dernier, m.id); }); MSGA.premier = false;
    if (R.length) {
      if (premier) { const par = new Map(); R.forEach((m) => { par.set(m.ami, (par.get(m.ami) || []).concat(m)); }); par.forEach((Q) => bulle(Q[Q.length - 1], Q.length - 1)); } else R.slice(-3).forEach((m) => bulle(m)); /* (au lancement : un seul texte par ami, le dernier) */
      if (!cible() || !document.activeElement || document.activeElement.id !== 'ma-texte') MSGA.a = R[R.length - 1].ami; /* (répondre à celui qui vient d'écrire, sauf si l'on est en train d'écrire à un autre) */
      MSGA.vif = horlogeJeu.reel() + 120000; try { son('message'); } catch (e) { /* sans le son */ }
      if (document.hidden) { if (ALM.titre == null) ALM.titre = document.title; document.title = '● ' + R[R.length - 1].pseudo + ' t’a écrit'; } else if (ouvert()) lus();
    }
    badge(); if (neufs.length && !$('chat').hidden) { remplirChat(); forme(); }
  }
  async function lire() {
    if (MSGA.charge || MSGA.coupe) return; MSGA.charge = true; MSGA.t = horlogeJeu.reel(); const lu = MSGA.lu, qui = enLigneSv.compte;
    try { const r = await appelContacts('ferme_messages', { p_depuis: MSGA.dernier, p_lu: lu }); if (!r || !r.ok || qui !== enLigneSv.compte) return; if (MSGA.lu === lu) MSGA.lu = 0; recevoir(r.messages || []); }
    catch (e) { if (/HTTP 404/.test(String(e))) MSGA.coupe = true; } finally { MSGA.charge = false; }
  }
  setInterval(() => { try { if (!ici() || !ENLIGNE || !enLigneSv.compte || (typeof enAccueil !== 'undefined' && enAccueil)) return;
    if (MSGA.compte !== enLigneSv.compte) { Object.assign(MSGA, { compte: enLigneSv.compte, L: [], dernier: 0, lu: 0, a: null, premier: true, t: 0 }); badge(); } /* (un autre compte sur le même appareil) */
    const m = horlogeJeu.reel(), pas = document.hidden ? 30000 : m < MSGA.vif || !$('chat').hidden ? 4000 : CONTACTS.data && CONTACTS.data.ok && !amis().length ? 60000 : 10000; /* (sans ami : une fois par minute) */ if (!MSGA.t || m - MSGA.t >= pas) lire(); } catch (e) { /* avant la ferme */ } }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ici() && !$('chat').hidden) lus(); });

  /* ---------- le panneau : deux onglets et la ligne pour écrire ---------- */
  function monter() {
    const c = $('chat'); let o = c.querySelector('.ma-ong'); if (!ici()) { if (o) { o.remove(); c.querySelector('.ma-form').remove(); c.classList.remove('ma-amis'); } return false; } if (o) return true;
    c.querySelector('.chat-tete').insertAdjacentHTML('afterend', '<div class="ma-ong"><button type="button" data-ma-ong="tout">Tout</button><button type="button" data-ma-ong="amis">Amis</button></div>');
    c.insertAdjacentHTML('beforeend', '<form class="ma-form" autocomplete="off"><div class="ma-l"><button type="button" class="ma-qui" data-ma-qui aria-haspopup="true"><span></span><i>▾</i></button></div><div class="ma-liste" hidden></div><div class="ma-l"><input id="ma-texte" type="text" maxlength="200" enterkeyhint="send" aria-label="Ton message" placeholder="Ton message"><button class="btn kamas ma-env" aria-label="Envoyer">' + FLECHE + '</button></div><p class="ma-err" hidden></p></form>');
    c.querySelector('.ma-form').addEventListener('submit', (e) => { e.preventDefault(); envoyer(); }); c.querySelector('.ma-env').addEventListener('pointerdown', (e) => e.preventDefault()); /* (le clavier du téléphone reste ouvert) */
    const i = $('ma-texte'); i.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); i.blur(); basculerChat(false); } }); i.addEventListener('focus', () => { dire(''); caler(); }); i.addEventListener('blur', () => setTimeout(caler, 60)); return true;
  }
  const dire = (t) => { const p = $('chat').querySelector('.ma-err'); if (p) { p.hidden = !t; p.textContent = t; } };
  function forme() {
    if (!monter()) return; const c = $('chat'), L = amis(), a = cible(); c.classList.toggle('ma-amis', MSGA.onglet === 'amis'); c.querySelectorAll('[data-ma-ong]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.maOng === MSGA.onglet)));
    c.querySelector('.ma-qui span').textContent = a ? 'À ' + a.pseudo : 'Aucun ami à qui écrire'; c.querySelector('.ma-qui i').hidden = L.length < 2; $('ma-texte').disabled = c.querySelector('.ma-env').disabled = !a;
    const l = c.querySelector('.ma-liste'); l.hidden = !(MSGA.liste && L.length > 1); if (!l.hidden) l.innerHTML = L.map((j) => '<button type="button" data-ma-choix="' + echapper(j.id) + '" aria-pressed="' + (a && a.id === j.id) + '"><span class="ct-point' + (j.en_ligne ? ' on' : '') + '"></span>' + echapper(j.pseudo) + '</button>').join('');
  }
  { const rc = remplirChat; remplirChat = function () { const l = $('chat-liste');
      if (!ici() || MSGA.onglet !== 'amis') { const r = rc.apply(this, arguments); if (ici()) [...l.children].forEach((li, i) => { const m = JOURNAL[i]; if (!m || !m.ma) return; const s = li.querySelector('span'); li.classList.toggle('moi', /^Toi à /.test(m.nom)); s.innerHTML = '<b data-ma-nom="' + echapper(m.ma) + '">' + echapper(m.nom) + ' :</b> ' + echapper(m.msg.slice(m.nom.length + 3)) + (m.n > 1 ? ' <b class="fois">×' + m.n + '</b>' : ''); }); return r; }
      const bas = l.scrollHeight - l.scrollTop - l.clientHeight < 30; l.innerHTML = MSGA.L.length ? MSGA.L.map((m) => '<li class="ami' + (m.moi ? ' moi' : '') + '"><time>' + quand(m.le) + '</time><span><b data-ma-nom="' + echapper(m.ami) + '">' + (m.moi ? 'Toi à ' : '') + echapper(m.pseudo) + ' :</b> ' + echapper(m.texte) + '</span></li>').join('') : '<li><time></time><span>Pas encore de message. Écris à un ami juste en dessous.</span></li>';
      if (bas || !l._vu) { l.scrollTop = l.scrollHeight; l._vu = true; } }; }
  { const bc = basculerChat; basculerChat = function () { const c = $('chat'), a = arguments[0] === undefined ? c.hidden : arguments[0]; if (a) { MSGA.liste = false; forme(); } const r = bc.apply(this, arguments); if (!c.hidden) { if (ici()) { if (!CONTACTS.data) chargerContacts().then(forme); lus(); } } else caler(); return r; }; }
  function ecrireA(id) { if (!ici()) return; if (id) MSGA.a = id; MSGA.onglet = 'amis'; basculerChat(true); $('chat-liste')._vu = false; remplirChat(); const i = $('ma-texte'); if (i && !i.disabled) i.focus({ preventScroll: true }); }
  async function envoyer() {
    const i = $('ma-texte'), t = i.value.trim(), a = cible(), b = $('chat').querySelector('.ma-env'); if (!a || MSGA.envoie) return; if (!t) { dire(ERR.vide); return; } MSGA.envoie = true; MSGA.a = a.id; b.disabled = true; dire('');
    try { const r = await appelContacts('ferme_message_envoyer', { p_id: a.id, p_texte: t });
      if (r && r.ok && r.message) { i.value = ''; const m = r.message, txt = 'Toi à ' + m.pseudo + ' : ' + m.texte; ranger([m]); noterJournal(txt, 'ami'); marquer(txt, m); $('chat-liste')._vu = false; remplirChat(); MSGA.vif = horlogeJeu.reel() + 120000; } else dire(ERR[r && r.erreur] || 'Ça n’est pas parti, réessaie.'); }
    catch (e) { dire(String(e.message) === 'hors ligne' ? 'Il faut être en ligne pour écrire.' : 'Le serveur ne répond pas : réessaie dans un instant.'); } finally { MSGA.envoie = false; b.disabled = false; }
  }
  /* le clavier du téléphone : le panneau remonte juste au-dessus de lui */
  function caler() { const f = $('fil'), v = window.visualViewport, i = $('ma-texte'), la = !!(v && i && document.activeElement === i && innerHeight - v.height > 120); f.style.transform = ''; f.classList.toggle('ma-clav', la); if (!la) return; const r = $('chat').getBoundingClientRect(), d = r.bottom + 6 - (v.offsetTop + v.height); if (d > 0) f.style.transform = 'translateY(' + -Math.round(d) + 'px)'; }
  if (window.visualViewport) { visualViewport.addEventListener('resize', caler); visualViewport.addEventListener('scroll', caler); }

  /* ---------- les clics ---------- */
  document.addEventListener('pointerdown', (e) => { const i = document.activeElement; if (i && i.id === 'ma-texte' && !(e.target.closest && e.target.closest('#fil'))) i.blur(); }, true); /* (toucher la ferme rend les touches au perso) */
  document.addEventListener('click', (ev) => { const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return; let b;
    if ((b = t.closest('[data-ma-ecrire]'))) { fermerModale(); ecrireA(b.dataset.maEcrire); return; }
    if ((b = t.closest('.toast.ami'))) { const id = b.dataset.maAmi; clearTimeout(b._t); b.remove(); ecrireA(id); return; }
    if ((b = t.closest('[data-ma-ong]'))) { MSGA.onglet = b.dataset.maOng; forme(); $('chat-liste')._vu = false; remplirChat(); return; }
    if (t.closest('[data-ma-qui]')) { MSGA.liste = !MSGA.liste; forme(); return; }
    if ((b = t.closest('[data-ma-choix]')) || (b = t.closest('[data-ma-nom]'))) { MSGA.a = b.dataset.maChoix || b.dataset.maNom; MSGA.liste = false; forme(); $('ma-texte').focus({ preventScroll: true }); return; }
    if (MSGA.liste) { MSGA.liste = false; forme(); } });
  /* la bulle orange dans la liste d'amis */
  { const bi = boutonInviter; boutonInviter = function (j) { return (ici() && peut(j.id) ? '<button class="btn kamas ma-ecrire" data-ma-ecrire="' + echapper(j.id) + '" aria-label="Écrire à ' + echapper(j.pseudo) + '" title="Écrire à ' + echapper(j.pseudo) + '">' + picto('message', '#fff') + '</button>' : '') + bi.apply(this, arguments); }; }
}
