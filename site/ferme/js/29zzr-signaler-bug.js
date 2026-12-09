'use strict';
/* SIGNALER UN BUG (09/12/2026, « rajouter un endroit visible sur l'ecran PC et mobile ou on peut signaler un bug, les gens ecrivent et ca nous est
   remonte direct », puis « "signaler un bug" un petit bouton visible sur l'ecran », Mathieu).
   - Le bouton : une pastille a cote de la pause et des options, en haut de l'ecran, sur PC comme au telephone, combats compris.
   - La fenetre : le genre (bug, affichage, lenteur, autre), le message, et une capture de l'ecran prise a l'ouverture (le joueur peut la retirer).
     Le jeu joint tout seul ce qui aide a retrouver le bug : version, lieu, vague, niveau, appareil, qualite graphique, dernieres erreurs.
   - L'envoi : DAMOCLES/sql/098 (ferme_signaler) ; les signalements arrivent dans l'onglet admin « Ferme d'Incarnam » du site. Ils partent aussi en
     mode test (marques « mode test »), mais jamais hors ligne.
   - En combat solo, le jeu se fige le temps d'ecrire (sans l'ecran de pause) ; a plusieurs au labo, il continue. */
const BUG = { genre: 'bug', texte: '', capture: null, joindre: true, envoi: false, figeParMoi: false, erreurs: [] };
const BUG_GENRES = [['bug', 'Un bug'], ['affichage', 'Affichage'], ['lenteur', 'Lenteur ou plantage'], ['autre', 'Autre']];
const BUG_LIEUX = { ferme: 'la ferme', arene: 'l’Arène', ile: 'l’île des boss', casino: 'le Casino', cabane: 'la cabane du pêcheur', donjon: 'le laboratoire' };
const BUG_ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6.2 7.4 4.2M15 6.2l1.6-2"/><path d="M6.4 11H3.6M17.6 11h2.8M6.6 15.4l-2.5 1.4M17.4 15.4l2.5 1.4M7.2 8.2 4.8 6.8M16.8 8.2l2.4-1.4"/></g><path d="M12 5.4c-2 0-3.4 1.2-3.8 2.8h7.6C15.4 6.6 14 5.4 12 5.4z" fill="currentColor"/><path d="M7.6 9.4h8.8c.4.9.6 1.9.6 3 0 3.9-2.2 6.8-5 6.8s-5-2.9-5-6.8c0-1.1.2-2.1.6-3z" fill="currentColor"/><path d="M12 10.2v8.4" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/></svg>';

/* les dernieres erreurs de la page (celles de la boucle sont deja gardees dans __erreursBoucle, 30-boucle.js) */
function bugNoterErreur(m) { m = String(m || '').slice(0, 300); if (!m || BUG.erreurs.includes(m)) return; BUG.erreurs.push(m); if (BUG.erreurs.length > 8) BUG.erreurs.shift(); }
addEventListener('error', (e) => { if (e && e.message) bugNoterErreur(e.message + (e.filename ? ' (' + String(e.filename).split('/').pop().split('?')[0] + ':' + e.lineno + ')' : '')); });
addEventListener('unhandledrejection', (e) => { const r = e && e.reason; bugNoterErreur('promesse : ' + ((r && (r.message || r)) || '?')); });

/* le bouton, pose a cote de la pause (le style suit la barre du haut, classique ou « B2 ») */
function bugPoserBouton() {
  if (document.getElementById('b-bug')) return;
  const pause = document.getElementById('b-pause'); if (!pause) return;
  const b = document.createElement('button'); b.className = 'pastille bug b2b'; b.id = 'b-bug'; b.type = 'button';
  b.setAttribute('aria-label', 'Signaler un bug'); b.dataset.info = 'Signaler un bug : ton message arrive directement chez nous';
  b.innerHTML = BUG_ICONE + '<span class="lib-bug">Signaler un bug</span>';
  pause.parentNode.insertBefore(b, pause);
  b.addEventListener('click', (e) => { e.stopPropagation(); ouvrirSignalement(); });
  const st = document.createElement('style'); st.id = 'style-bug';
  st.textContent =
    '.pastille.bug{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;font:800 .78rem var(--f-texte);color:var(--encre)} .pastille.bug svg{width:16px;height:16px;flex:none;color:#c8402c}'
    + 'body.ui-b2 .haut #b-bug{padding:0 6px} body.ui-b2 .haut #b-bug svg{width:17px;height:17px;color:#ff8a6e;filter:drop-shadow(0 1px 0 #1b1a2b)} body.ui-b2 .haut #b-bug .lib-bug{font:400 .86rem/1 var(--f-titre)}'
    + '@media (max-width:1100px){#b-bug .lib-bug{display:none} .pastille.bug{padding:4px 9px} body.ui-b2 .haut #b-bug{padding:0 3px} body.ui-b2 .haut #b-bug svg{width:19px;height:19px}}'
    + '@media (max-width:720px){.haut #b-bug{position:absolute;top:0;right:0;margin:0} #hud.en-combat .haut #b-bug{position:static} body.ui-b2 .haut #b-bug{width:40px;min-width:0;border-width:9px 10px;border-image-width:9px 10px;padding:0}}' /* (au telephone, la barre du haut est deja pleine (avec beaucoup de kamas, la roue passe a la ligne) : le bouton se pose dans le coin en haut a droite, sur la premiere ligne, hors du rang des autres) */
    + '#hud.hud.en-combat .haut > #b-bug.pastille.bug{display:inline-flex !important}' /* (en combat, la barre du haut ne garde que la pause et les options : le bouton reste) */
    + '.bug-f{display:grid;gap:10px} .bug-f p{margin:0} .bug-genres{display:flex;flex-wrap:wrap;gap:6px}'
    + '.bug-genres button{border:2px solid var(--bord);background:rgba(255,255,255,.06);border-radius:99px;padding:5px 12px;font:800 .8rem var(--f-texte);color:inherit;cursor:pointer}'
    + '.bug-genres button[aria-pressed="true"]{background:#f2b630;border-color:#f2b630;color:#2a1c08;box-shadow:0 2px 0 #8a6214}'
    + '.bug-f label{font:800 .84rem var(--f-texte)} .bug-f textarea{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;padding:9px 11px;border-radius:12px;border:3px solid var(--bord);background:#1d1e22;color:#fff;font:600 .92rem/1.35 var(--f-texte)}' + '.bug-f textarea::placeholder{color:rgba(232,234,237,.5)}'
    + '.bug-f textarea:focus{outline:none;border-color:#f2b630;box-shadow:0 0 0 3px rgba(242,182,48,.35)} .bug-compte{font:700 .72rem var(--f-texte);opacity:.7;text-align:right;margin-top:-6px}'
    + '.bug-cap{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:rgba(255,255,255,.05)} .bug-cap img{width:132px;height:74px;object-fit:cover;border-radius:8px;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.12)}'
    + '.bug-cap.non img{filter:grayscale(1);opacity:.35} .bug-cap label{display:flex;align-items:center;gap:7px;font:700 .82rem/1.25 var(--f-texte);cursor:pointer} .bug-cap input{width:18px;height:18px;flex:none}'
    + '.bug-note{font:600 .74rem/1.35 var(--f-texte);opacity:.75} .bug-f .erreur{color:#ff8a7a;font:800 .84rem var(--f-texte)} .bug-f .boutons{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}'
    + '.bug-merci{text-align:center;display:grid;gap:10px;justify-items:center} .bug-merci svg{width:54px;height:54px;color:#3fae5a}'
    + '@media (max-width:720px){.bug-f textarea{min-height:96px;font-size:16px} .bug-cap img{width:104px;height:58px}}'; /* (16 px au telephone : sinon le navigateur zoome sur le champ) */
  document.head.appendChild(st);
}

/* la capture : le ciel peint et la scene, comme a l'ecran a l'ouverture (la scene est redessinee puis lue dans la foulee : rien ne bouge) */
function bugCapture() {
  try {
    if (typeof rendu === 'undefined' || typeof scene === 'undefined' || typeof camera === 'undefined') return null;
    const el = rendu.domElement, W = el.width, H = el.height; if (!W || !H) return null;
    const k = Math.min(1, 960 / W), out = document.createElement('canvas'); out.width = Math.round(W * k); out.height = Math.round(H * k);
    const g = out.getContext('2d');
    if (typeof cielCanvas !== 'undefined' && cielCanvas && cielCanvas.width) g.drawImage(cielCanvas, 0, 0, out.width, out.height);
    rendu.render(scene, camera); g.drawImage(el, 0, 0, out.width, out.height);
    const u = out.toDataURL('image/jpeg', 0.72); return u.length < 650000 ? u : out.toDataURL('image/jpeg', 0.5);
  } catch (err) { return null; }
}

/* ce que le jeu joint tout seul */
function bugInfos() {
  const i = {};
  try {
    const m = document.querySelector('meta[name="version-jeu"]'); i.version = m ? m.content : '?';
    const L = typeof lieu !== 'undefined' ? lieu : '?'; i.lieu = L;
    let t = BUG_LIEUX[L] || L;
    if (typeof combat !== 'undefined' && combat) {
      i.combat = combat.genre || 'combat'; if (combat.n != null) i.vague = combat.n; if (combat.dev) i.dev = true;
      if (combat.genre === 'vague' && combat.n != null) t = 'vague ' + combat.n + (combat.rejoueBoss != null ? ' (revanche' + (combat.difficile ? ' difficile' : '') + ')' : '');
      else if (combat.genre === 'donjon') t = 'le laboratoire, en combat'; else t += ', en combat';
    }
    if (typeof MULTI !== 'undefined' && MULTI && MULTI.groupe) { i.groupe = true; t += ', en groupe'; }
    i.lieuTexte = t;
    if (typeof S_ !== 'undefined' && S_ && S_.perso) { i.classe = S_.perso.classe; i.perso = S_.perso.nom; i.niveau = typeof niveau === 'function' ? niveau(S_.xp) : null; }
    if (typeof valeurCompteur === 'function') i.vagueMax = valeurCompteur('vagueMax') || 0;
    const tel = typeof DOIGT !== 'undefined' && DOIGT, ua = navigator.userAgent || '';
    const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'autre';
    const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '?';
    i.appareil = (tel ? 'téléphone ou tablette' : 'ordinateur') + ', ' + os + ', ' + nav;
    i.ecran = innerWidth + ' x ' + innerHeight + (devicePixelRatio && devicePixelRatio !== 1 ? ' (x' + Math.round(devicePixelRatio * 100) / 100 + ')' : '');
    if (typeof reglagesGraph !== 'undefined' && reglagesGraph) i.qualite = reglagesGraph.niveau === 'auto' ? 'auto (' + reglagesGraph.auto + ')' : reglagesGraph.niveau;
    if (typeof mnEtat !== 'undefined' && mnEtat && mnEtat.mode) i.commandes = mnEtat.mode;
    i.ua = ua.slice(0, 220);
    const E = BUG.erreurs.concat((window.__erreursBoucle || []).map((s) => 'boucle : ' + String(s).split('\n')[0]));
    if (E.length) i.erreurs = E.slice(-8).map((s) => String(s).slice(0, 300));
    if (typeof MODE_TEST !== 'undefined' && MODE_TEST) i.test = true;
  } catch (err) { i.panne = String(err).slice(0, 200); }
  return i;
}

function htmlSignalement(msg) {
  const g = BUG_GENRES.map(([k, n]) => '<button type="button" data-bug-genre="' + k + '" aria-pressed="' + (BUG.genre === k) + '">' + n + '</button>').join('');
  const cap = BUG.capture ? '<div class="bug-cap' + (BUG.joindre ? '' : ' non') + '"><img src="' + BUG.capture + '" alt="Capture de ton écran"><label><input type="checkbox" id="bug-joindre"' + (BUG.joindre ? ' checked' : '') + '> Joindre cette capture de l’écran</label></div>' : '';
  return entete('Signaler un bug') + '<div class="bug-f">'
    + '<p>Un souci dans le jeu ? Explique ce qui s’est passé : ton message arrive directement chez nous.</p>'
    + '<div class="bug-genres" role="group" aria-label="Le genre de souci">' + g + '</div>'
    + '<label for="bug-texte">Ce qui s’est passé</label>'
    + '<textarea id="bug-texte" maxlength="1500" placeholder="Ce que tu faisais, ce qui s’est passé, ce que tu attendais à la place…">' + echapper(BUG.texte) + '</textarea>'
    + '<div class="bug-compte" id="bug-compte">' + BUG.texte.length + ' / 1500</div>' + cap
    + '<div class="bug-note">On joint aussi la version du jeu, ton appareil et l’endroit où tu es, pour retrouver le bug plus vite.</div>'
    + (msg ? '<p class="erreur">' + msg + '</p>' : '')
    + '<div class="boutons"><button class="btn discret" data-fermer>Annuler</button><button class="btn kamas" id="b-bug-envoyer"' + (BUG.envoi ? ' disabled' : '') + '>' + (BUG.envoi ? 'Envoi…' : 'Envoyer') + '</button></div></div>';
}

function ouvrirSignalement() {
  if (modaleOuverte === 'bug') return;
  BUG.capture = bugCapture(); BUG.joindre = !!BUG.capture; BUG.infos = bugInfos();
  const solo = !(typeof MULTI !== 'undefined' && MULTI && MULTI.groupe);
  if (combat && solo && !enPause) { mettrePause(true, true); BUG.figeParMoi = enPause; }
  ouvrirModale('bug', htmlSignalement());
  const ta = document.getElementById('bug-texte'); if (ta && !DOIGT) setTimeout(() => ta.focus(), 30);
  bugSuivreFermeture();
}
/* la fenetre refermee (Annuler, la croix, un clic a cote) : le combat fige repart */
function bugSuivreFermeture() {
  clearInterval(bugSuivreFermeture.t);
  bugSuivreFermeture.t = setInterval(() => {
    if (modaleOuverte === 'bug') return;
    clearInterval(bugSuivreFermeture.t);
    if (BUG.figeParMoi) { BUG.figeParMoi = false; if (enPause && $('ecran-pause').hidden) mettrePause(false); }
  }, 200);
}

async function envoyerSignalement() {
  if (BUG.envoi) return;
  const ta = document.getElementById('bug-texte'); BUG.texte = ta ? ta.value : BUG.texte;
  const m = BUG.texte.trim();
  if (m.length < 5) { ouvrirModale('bug', htmlSignalement('Écris quelques mots sur ce qui s’est passé.')); return; }
  if (!ENLIGNE) { ouvrirModale('bug', htmlSignalement('Le signalement part seulement quand tu joues en ligne.')); return; }
  BUG.envoi = true; ouvrirModale('bug', htmlSignalement());
  let r = null, msg = '';
  try {
    const jeton = jetonInvite(), jwt = jeton ? null : await jetonSite();
    const corps = JSON.stringify({ p_jeton: jeton, p_message: m, p_genre: BUG.genre, p_infos: BUG.infos || bugInfos(), p_capture: BUG.joindre ? BUG.capture : null });
    const h = { apikey: SB_CLE, 'Content-Type': 'application/json' }; if (jwt) h.Authorization = 'Bearer ' + jwt;
    const rep = await fetch(NUAGE_URL + 'ferme_signaler', { method: 'POST', headers: h, body: corps }); /* (pas rpc() : il refuse tout en mode test, et un signalement doit pouvoir partir de la) */
    if (!rep.ok) throw new Error('HTTP ' + rep.status); r = await rep.json();
  } catch (err) { msg = 'Ton message n’est pas parti (pas de connexion ?). Réessaie dans un moment : ton texte est gardé.'; }
  BUG.envoi = false;
  if (r && !r.ok) msg = r.erreur === 'trop' ? 'Tu as déjà envoyé plusieurs signalements cette heure-ci : réessaie un peu plus tard.' : r.erreur === 'court' ? 'Écris quelques mots sur ce qui s’est passé.' : 'Ton message n’est pas parti, réessaie.';
  if (msg) { if (modaleOuverte === 'bug') ouvrirModale('bug', htmlSignalement(msg)); return; }
  BUG.texte = ''; BUG.genre = 'bug'; BUG.capture = null;
  if (modaleOuverte === 'bug') ouvrirModale('bug', entete('Merci !') + '<div class="bug-merci"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m6.8 12.4 3.4 3.4 7-7.2" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b>Ton message est bien arrivé.</b> On le lit et on s’en occupe au plus vite.</p><button class="btn kamas" data-fermer>Reprendre</button></div>');
}

document.addEventListener('click', (e) => {
  if (modaleOuverte !== 'bug') return;
  const g = e.target.closest('[data-bug-genre]');
  if (g) { BUG.genre = g.dataset.bugGenre; document.querySelectorAll('#carte [data-bug-genre]').forEach((b) => b.setAttribute('aria-pressed', String(b === g))); return; }
  if (e.target.closest('#b-bug-envoyer')) { envoyerSignalement(); return; }
});
document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'bug-texte') { BUG.texte = e.target.value; const c = document.getElementById('bug-compte'); if (c) c.textContent = BUG.texte.length + ' / 1500'; }
});
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'bug-joindre') { BUG.joindre = e.target.checked; const c = e.target.closest('.bug-cap'); if (c) c.classList.toggle('non', !BUG.joindre); }
});

bugPoserBouton();
