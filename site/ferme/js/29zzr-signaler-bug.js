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
    + '.bug-gain{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:rgba(255,190,60,.14);font:700 .84rem/1.35 var(--f-texte)} .bug-gain img{width:28px;height:28px;object-fit:contain;flex:none} .bug-gain b{color:#ffcf5a}'
    + '.bug-cadeau{text-align:center;display:grid;gap:12px;justify-items:center} .bug-cadeau p{margin:0;max-width:34ch;text-wrap:balance} .bug-cadeau q{quotes:"«\\a0" "\\a0»";opacity:.75;font-size:.84rem;max-width:42ch;text-wrap:pretty} .bug-cadeau-art{position:relative;width:132px;height:112px;display:grid;place-items:center} .bug-cadeau-art img{width:104px;height:104px;object-fit:contain;animation:bug-pepite .6s cubic-bezier(.3,1.6,.5,1) both} .bug-cadeau-art b{position:absolute;right:0;bottom:0;padding:2px 11px;border-radius:99px;background:#e5970f;color:#fff;font:400 1.3rem var(--f-titre)} @keyframes bug-pepite{from{transform:scale(.3) rotate(-18deg);opacity:0}}'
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
    + (bugsGainIci() ? '<div class="bug-gain"><img src="assets/icones/pepite.webp" alt=""><span>Si c’est bien un bug, tu reçois <b>' + BUG_GAIN + ' pépites</b>.</span></div>' : '')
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
  if (modaleOuverte === 'bug') ouvrirModale('bug', entete('Merci !') + '<div class="bug-merci"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m6.8 12.4 3.4 3.4 7-7.2" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b>Ton message est bien arrivé.</b> On le lit et on s’en occupe au plus vite.' + (bugsGainIci() ? ' Si c’est bien un bug, <b>' + BUG_GAIN + ' pépites</b> t’attendront ici.' : '') + '</p><button class="btn kamas" data-fermer>Reprendre</button></div>');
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

/* 50 PEPITES POUR UN BUG CONFIRME (31/12/2026, « il faudrait que l'on offre 50 pepites aux gens qui relevent un bug ; j'appuie sur un bouton pour confirmer que c'est
   un bug ou non, et apres validation les pepites partent a l'utilisateur, avec une petite notif / pop-up et le petit cadeau », Mathieu) : l'admin confirme (plus bas,
   ou sur le board), le jeu du joueur demande ses signalements confirmes (DAMOCLES/sql/105) en entrant sur sa ferme puis toutes les 3 minutes. Sur ordinateur : un
   cadeau a ouvrir, quand rien d'autre n'est a l'ecran. Au telephone, jamais de fenetre qui s'ouvre toute seule (regle du 22/12) : les pepites arrivent, avec le
   message. Une seule fois par signalement et pour tout le compte (la cle « bug:<id> » de gagnerOgrines). */
const BUG_GAIN = 50, BUGS_GAIN = { L: [], en: false, vu: false };
const bugsGainIci = () => ENLIGNE && !MODE_TEST && !!enLigneSv.compte && typeof gagnerOgrines === 'function' && typeof gainsOgrIci === 'function' && gainsOgrIci();
const bugsGainAFaire = () => (bugsGainIci() && S_ && S_.perso ? BUGS_GAIN.L.filter((b) => !ogr().recus['bug:' + b.id]) : []);
async function bugsGainDemander() {
  if (BUGS_GAIN.en || document.hidden || !bugsGainIci()) return; BUGS_GAIN.en = true;
  try { const j = jetonInvite(), r = await rpc('ferme_bugs_confirmes', { p_jeton: j }, j ? null : await jetonSite()); if (r && r.ok) BUGS_GAIN.L = r.bugs || []; } catch (err) { /* (hors ligne : au prochain tour) */ } finally { BUGS_GAIN.en = false; }
}
function bugsGainPrendre() { let n = 0; bugsGainAFaire().forEach((b) => { if (gagnerOgrines(BUG_GAIN, 'ton bug est confirmé, merci', 'bug:' + b.id)) n++; }); return n; }
function htmlCadeauBug(L) {
  const n = L.length, un = n === 1, m = un ? String(L[0].message || '').trim() : '';
  return entete('Bien vu !') + '<div class="bug-cadeau"><div class="bug-cadeau-art"><img src="assets/icones/pepite.webp" alt=""><b>+' + fmt(n * BUG_GAIN) + '</b></div>'
    + '<p>' + (un ? 'Le bug que tu nous as signalé est confirmé. Merci, le jeu avance grâce à toi !' : 'Les ' + n + ' bugs que tu nous as signalés sont confirmés. Merci, le jeu avance grâce à toi !') + '</p>'
    + (m ? '<q>' + echapper(m.length > 110 ? m.slice(0, 108).trim() + '…' : m) + '</q>' : '')
    + '<button class="btn kamas" data-bug-cadeau>Prendre mes ' + fmt(n * BUG_GAIN) + ' pépites</button></div>';
}
setInterval(() => { try {
  if (enAccueil || !paysanMesh || combat || lieu !== 'ferme' || document.hidden) return; const L = bugsGainAFaire(); if (!L.length) return;
  if (DOIGT || (BUGS_GAIN.vu && modaleOuverte !== 'bug-cadeau')) { bugsGainPrendre(); BUGS_GAIN.vu = false; return; } /* (la fenetre fermee par la croix : les pepites arrivent quand meme, elle ne revient pas) */
  if (modaleOuverte || enPause || $('modale').classList.contains('ouverte')) return; ouvrirModale('bug-cadeau', htmlCadeauBug(L)); BUGS_GAIN.vu = true; son('niveau');
} catch (err) { /* rien */ } }, 2500);
setTimeout(bugsGainDemander, 12000); setInterval(bugsGainDemander, 180000);
document.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('[data-bug-cadeau]')) { bugsGainPrendre(); BUGS_GAIN.vu = false; fermerModale(); } });

/* LES BUGS SIGNALES, COTE ADMIN (09/12/2026, « mets-le que en admin dans le jeu, mais rajoute-moi un endroit ou je peux voir ca avec un raccourci sur le launcher
   avec une notification quand y'a un message », Mathieu ; pas de salon Discord).
   - Ou les lire : le lien « Bugs » de la barre de l'accueil (05b-lanceur.js), et Options > Espace admin > « Bugs signales » en jeu. Meme fenetre : le message,
     le joueur, le lieu, l'appareil, les erreurs, la capture a la demande, « Regle » et « Classer » (DAMOCLES/sql/098).
   - La notification : toutes les 2 minutes, le jeu de l'admin compte les signalements en attente (sql/099) : pastille rouge sur le lien de l'accueil et sur
     la roue des options, et un message en jeu a chaque nouveau signalement. Seulement pour l'admin (estAdmin), en ligne, avec la session du site. */
const BUGS_ADM = { liste: [], captures: {}, attente: 0, dernier: undefined, details: {}, charge: false, err: '', vu: '' };
try { BUGS_ADM.vu = localStorage.getItem('ferme-bugs-vu') || ''; } catch (err) { /* rien */ }
const BUGS_GENRES_ADM = { bug: ['Bug', '#e0533a'], affichage: ['Affichage', '#3f8fd8'], lenteur: ['Lenteur ou plantage', '#9b59d0'], autre: ['Autre', '#7a8088'] };
const BUGS_CLASSES = { iop: 'Iop', cra: 'Cra', osa: 'Osamodas' };
const bugsAdminOk = () => typeof ENLIGNE !== 'undefined' && ENLIGNE && typeof estAdmin === 'function' && estAdmin();
const bugsMaintenant = () => (typeof horlogeJeu !== 'undefined' && horlogeJeu.reel ? horlogeJeu.reel() : performance.timeOrigin + performance.now()); /* (Date.now est l'horloge du jeu, en avance) */
function bugsIlYa(d) { const m = Math.max(0, (bugsMaintenant() - Date.parse(d)) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? 'il y a ' + Math.round(m) + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : 'il y a ' + Math.round(m / 1440) + ' j'; }
async function bugsRpc(nom, args) { /* (la session du site : les fonctions admin verifient profiles.is_admin ; pas rpc(), qui refuse tout en mode test) */
  const jwt = await jetonSite(); if (!jwt) throw new Error('session');
  const r = await fetch(NUAGE_URL + nom, { method: 'POST', headers: { apikey: SB_CLE, 'Content-Type': 'application/json', Authorization: 'Bearer ' + jwt }, body: JSON.stringify(args || {}) });
  if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
}
/* la pastille et la notification */
function bugsPastilles() {
  const n = BUGS_ADM.attente || 0, t = n > 99 ? '99+' : String(n);
  const acc = document.getElementById('accueil'); /* (au telephone, la barre de l'accueil cache ses liens : un bouton rond en bas a droite, l'admin seulement) */
  if (acc && bugsAdminOk() && !acc.querySelector('.ln-bugs-tel')) acc.insertAdjacentHTML('beforeend', '<button class="ln-bugs-tel" data-ln-nav="bugs" aria-label="Bugs signalés">' + BUG_ICONE + '<i class="ln-bugs-nb" hidden></i></button>');
  document.querySelectorAll('.ln-bugs-nb').forEach((e) => { e.textContent = t; e.hidden = !n; });
  const o = document.getElementById('b-options');
  if (o) { let p = o.querySelector('.bugs-pastille'); if (!p) { p = document.createElement('i'); p.className = 'bugs-pastille'; o.appendChild(p); } p.textContent = t; p.hidden = !(n && bugsAdminOk()); }
}
async function bugsAdminCompter() {
  if (!bugsAdminOk() || bugsAdminCompter.en) return; bugsAdminCompter.en = true;
  try {
    const r = await bugsRpc('ferme_admin_signalements_nb');
    if (r && r.ok) {
      const premier = BUGS_ADM.dernier === undefined, nouveau = r.dernier_le && r.dernier_le !== BUGS_ADM.dernier && (!BUGS_ADM.vu || Date.parse(r.dernier_le) > Date.parse(BUGS_ADM.vu));
      BUGS_ADM.attente = r.attente || 0; BUGS_ADM.dernier = r.dernier_le || null; bugsPastilles();
      const enJeu = typeof enAccueil === 'undefined' || !enAccueil;
      if (nouveau && enJeu && typeof toast === 'function') toast(premier && BUGS_ADM.attente > 1 ? '🐞 ' + BUGS_ADM.attente + ' bugs signalés t’attendent (Options, Bugs signalés).' : '🐞 Nouveau bug signalé par ' + (r.dernier_pseudo || 'un joueur sans compte') + ' : « ' + (r.dernier_message || '') + ' » (Options, Bugs signalés).');
    }
  } catch (err) { /* (hors ligne : on reessaie au prochain tour) */ } finally { bugsAdminCompter.en = false; }
}
setInterval(() => { if (!document.hidden) bugsAdminCompter(); }, 120000);
setTimeout(bugsAdminCompter, 8000);
async function bugsAdminCharger() {
  BUGS_ADM.charge = true; BUGS_ADM.err = ''; bugsAdminRendre();
  try { const r = await bugsRpc('ferme_admin_signalements'); if (r && r.ok) BUGS_ADM.liste = r.signalements || []; else BUGS_ADM.err = r && r.erreur === 'admin' ? 'Il faut être connecté avec ton compte Discord admin.' : 'La liste n’a pas pu être lue.'; }
  catch (err) { BUGS_ADM.err = err.message === 'session' ? 'Il faut être connecté avec ton compte Discord admin.' : 'Pas de connexion : la liste n’a pas pu être lue.'; }
  BUGS_ADM.charge = false;
  const att = BUGS_ADM.liste.filter((s) => !s.traite_le); BUGS_ADM.attente = att.length; bugsPastilles();
  const plusRecent = BUGS_ADM.liste.map((s) => s.cree_le).sort().pop(); if (plusRecent) { BUGS_ADM.vu = plusRecent; try { localStorage.setItem('ferme-bugs-vu', plusRecent); } catch (err) { /* rien */ } }
  bugsAdminRendre();
}
function htmlBugsAdmin() {
  if (BUGS_ADM.err) return '<p class="bgs-vide">' + BUGS_ADM.err + '</p>';
  if (BUGS_ADM.charge && !BUGS_ADM.liste.length) return '<p class="bgs-vide">Chargement…</p>';
  const att = BUGS_ADM.liste.filter((s) => !s.traite_le), faits = BUGS_ADM.liste.filter((s) => s.traite_le).slice(0, 8);
  let h = '<div class="bgs-haut"><b>' + (att.length ? att.length + ' en attente' : 'Rien en attente') + '</b><button class="btn discret" data-bgs-rafraichir>' + (BUGS_ADM.charge ? 'Chargement…' : 'Rafraîchir') + '</button></div>';
  if (!att.length) h += '<p class="bgs-vide">Aucun bug à lire pour l’instant. Les joueurs les envoient avec le bouton « Signaler un bug » en haut de l’écran.</p>';
  att.forEach((s) => {
    const g = BUGS_GENRES_ADM[s.genre] || [s.genre || 'Signalement', '#7a8088'], i = s.infos || {};
    const qui = s.pseudo ? '<b>' + echapper(s.pseudo) + '</b>' + (s.nom_fermier ? ' <small>' + echapper(s.nom_fermier) + ', ' + echapper(BUGS_CLASSES[s.classe] || s.classe || '?') + ' niveau ' + echapper(s.niveau) + (s.invite ? ', compte de jeu' : ', Discord') + '</small>' : '') : '<b>Joueur sans compte</b>';
    const ou = [i.lieuTexte || i.lieu, i.appareil, i.ecran, i.qualite ? 'qualité ' + i.qualite : '', i.version ? 'version ' + i.version : ''].filter(Boolean).map(echapper).join(' · ');
    const err = (i.erreurs || []).length ? '<details data-bgs-details="' + echapper(s.id) + '"' + (BUGS_ADM.details[s.id] ? ' open' : '') + '><summary>' + i.erreurs.length + ' erreur' + (i.erreurs.length > 1 ? 's' : '') + ' du jeu juste avant</summary><pre>' + i.erreurs.map(echapper).join('\n') + '</pre></details>' : '';
    const cap = BUGS_ADM.captures[s.id] ? '<a href="#" class="bgs-cap" data-bgs-grand="' + echapper(s.id) + '" title="Ouvrir en grand"><img src="' + BUGS_ADM.captures[s.id] + '" alt="Capture de l’écran du joueur"></a>' : '';
    h += '<div class="bgs-it"><div class="bgs-tete"><span class="bgs-genre" style="background:' + g[1] + '">' + echapper(g[0]) + '</span>' + qui + '<small>· ' + bugsIlYa(s.cree_le) + (i.test ? ' · mode test' : '') + '</small></div>'
      + '<p class="bgs-msg">' + echapper(s.message) + '</p><small class="bgs-infos">' + ou + '</small>' + err + cap
      + '<div class="bgs-act">' + (s.a_capture && !BUGS_ADM.captures[s.id] ? '<button class="btn discret" data-bgs-cap="' + echapper(s.id) + '">Voir la capture</button>' : '')
      + '<button class="btn kamas" data-bgs-fermer="' + echapper(s.id) + '" data-bgs-suite="confirmé">C’est un bug' + (s.pseudo ? ' : lui offrir ' + BUG_GAIN + ' pépites' : '') + '</button><button class="btn discret" data-bgs-fermer="' + echapper(s.id) + '" data-bgs-suite="pas un bug">Pas un bug</button></div></div>'; /* (31/12/2026 : « j'appuie sur un bouton pour bien confirmer que c'est un bug ou non, et apres validation les pepites partent », Mathieu ; avant : Regle et Classer) */
  });
  if (faits.length) h += '<div class="bgs-faits"><b>Derniers traités</b>' + faits.map((s) => '<div>' + echapper(s.pseudo || 'sans compte') + ' : « ' + echapper(String(s.message).slice(0, 70)) + (String(s.message).length > 70 ? '…' : '') + ' » <small>(' + echapper(s.suite || 'traité') + ', ' + bugsIlYa(s.traite_le) + ')</small> <a href="#" data-bgs-rouvrir="' + echapper(s.id) + '">remettre en attente</a></div>').join('') + '</div>';
  return h;
}
function bugsAdminRendre() { document.querySelectorAll('.bgs-corps').forEach((c) => { c.innerHTML = htmlBugsAdmin(); }); }
/* en jeu : Options > Espace admin */
function htmlLigneBugsAdmin() {
  if (!bugsAdminOk()) return '';
  return '<div class="art"><span class="pic img bgs-pic">' + BUG_ICONE + '</span><div><b>Bugs signalés</b><div class="desc">Ce que les joueurs envoient avec le bouton « Signaler un bug ».' + (BUGS_ADM.attente ? ' <b class="bgs-rouge">' + BUGS_ADM.attente + ' en attente.</b>' : '') + ' Visible seulement par toi.</div></div><div class="act"><button class="btn" data-bugs-admin>Voir</button></div></div>';
}
function ouvrirBugsAdmin() { if (!bugsAdminOk()) return; ouvrirModale('bugs-admin', entete('Bugs signalés') + '<div class="bgs bgs-corps"></div>'); bugsAdminCharger(); }
/* sur l'accueil : le lien de la barre (05b-lanceur.js) et sa fenetre */
const lnLienBugs = () => '<a href="#" class="ln-bugs" data-ln-nav="bugs" hidden>' + BUG_ICONE + 'Bugs<i class="ln-bugs-nb" hidden></i></a>';
function ouvrirBugsAccueil() {
  if (!bugsAdminOk() || document.querySelector('.bgs-plein')) return;
  const k = document.createElement('div'); k.className = 'bgs-plein';
  k.innerHTML = '<div class="bgs-boite"><button class="fp-fermer" data-bgs-quitter aria-label="Fermer">✕</button><h2>Bugs signalés</h2><div class="bgs bgs-corps"></div></div>';
  const fermer = () => { k.remove(); removeEventListener('keydown', touche, true); }, touche = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
  k.addEventListener('click', (e) => { if (e.target === k || e.target.closest('[data-bgs-quitter]')) fermer(); }); addEventListener('keydown', touche, true);
  (document.getElementById('accueil') || document.body).appendChild(k); bugsAdminCharger();
}
document.addEventListener('click', async (e) => {
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('[data-bugs-admin]')) { ouvrirBugsAdmin(); return; }
  if (t.closest('[data-bgs-rafraichir]')) { bugsAdminCharger(); return; }
  const c = t.closest('[data-bgs-cap]');
  if (c) { const id = c.dataset.bgsCap; c.disabled = true; c.textContent = 'Chargement…';
    try { const r = await bugsRpc('ferme_admin_signalement_capture', { p_id: id }); if (r && r.ok) BUGS_ADM.captures[id] = r.capture; } catch (err) { /* rien */ }
    if (!BUGS_ADM.captures[id]) { c.disabled = false; c.textContent = 'Capture illisible, réessayer'; return; } bugsAdminRendre(); return; }
  const g = t.closest('[data-bgs-grand]');
  if (g) { e.preventDefault(); const src = BUGS_ADM.captures[g.dataset.bgsGrand]; const w = src && window.open('', '_blank'); if (w) { w.document.title = 'Capture du joueur'; const im = w.document.createElement('img'); im.src = src; im.style.maxWidth = '100%'; w.document.body.style.cssText = 'margin:0;background:#111'; w.document.body.appendChild(im); } return; }
  const f = t.closest('[data-bgs-fermer]'), ro = t.closest('[data-bgs-rouvrir]');
  if (f || ro) { if (ro) e.preventDefault(); const b = f || ro; if (f) f.disabled = true;
    try { const r = await bugsRpc('ferme_admin_signalement_fermer', { p_id: f ? f.dataset.bgsFermer : ro.dataset.bgsRouvrir, p_suite: f ? f.dataset.bgsSuite : null }); if (!r || !r.ok) throw new Error('refus'); }
    catch (err) { if (f) f.disabled = false; if (typeof toast === 'function') toast('Ça n’est pas passé, réessaie.', 'alerte'); return; }
    void b; bugsAdminCharger(); }
});
document.addEventListener('toggle', (e) => { const d = e.target; if (d && d.dataset && d.dataset.bgsDetails) BUGS_ADM.details[d.dataset.bgsDetails] = d.open; }, true);
{ const st = document.createElement('style'); st.id = 'style-bugs-admin';
  st.textContent = '#b-options{position:relative} .bugs-pastille{position:absolute;top:-4px;right:-6px;min-width:18px;height:18px;padding:0 4px;border-radius:99px;background:#e0332a;color:#fff;font:800 11px/18px var(--f-texte);font-style:normal;text-align:center;box-shadow:0 0 0 2px #1b1a2b;pointer-events:none;text-shadow:none;letter-spacing:0}'
    + '.ln-bugs{display:inline-flex;align-items:center;gap:5px;position:relative} .ln-bugs svg{width:17px;height:17px;color:#ff8a6e} .ln-bugs-nb{min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#e0332a;color:#fff;font:800 11px/18px var(--f-texte);font-style:normal;text-align:center}'
    + '.ln-bugs-tel{display:none} @media (max-width:720px){.ln-bugs-tel{display:grid;place-items:center;position:fixed !important;right:14px;bottom:16px;z-index:35;width:52px;height:52px;border-radius:50%;border:3px solid #2a1a0c;background:#2b2d31;box-shadow:0 6px 16px rgba(0,0,0,.5);cursor:pointer} .ln-bugs-tel svg{width:26px;height:26px;color:#ff8a6e} .ln-bugs-tel .ln-bugs-nb{position:absolute;top:-6px;right:-6px}}'
    + '.bgs-pic svg{width:30px;height:30px;color:#ff8a6e} .bgs-rouge{color:#ff8a7a}'
    + '.bgs{display:grid;gap:10px} .bgs-haut{display:flex;align-items:center;justify-content:space-between;gap:10px} .bgs-vide{opacity:.75;margin:4px 0}'
    + '.bgs-it{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);display:grid;gap:5px}'
    + '.bgs-tete{display:flex;flex-wrap:wrap;align-items:center;gap:6px} .bgs-tete small{opacity:.7;font-weight:600} .bgs-genre{padding:2px 9px;border-radius:99px;color:#fff;font:800 .72rem var(--f-texte)}'
    + '.bgs-msg{margin:0;white-space:pre-wrap;line-height:1.4} .bgs-infos{opacity:.65;font-size:.74rem} .bgs-it details{font-size:.76rem} .bgs-it summary{cursor:pointer;color:#ff8a7a}'
    + '.bgs-it pre{white-space:pre-wrap;margin:4px 0 0;padding:8px;border-radius:8px;background:rgba(0,0,0,.35);font-size:.72rem} .bgs-cap img{display:block;max-width:100%;width:420px;border-radius:10px;box-shadow:0 0 0 2px rgba(255,255,255,.15)}'
    + '.bgs-act{display:flex;flex-wrap:wrap;gap:8px} .bgs-act .btn{padding:6px 12px;font-size:.8rem} .bgs-faits{display:grid;gap:4px;font-size:.78rem;opacity:.85;padding-top:6px;border-top:1px solid rgba(255,255,255,.1)} .bgs-faits a{color:inherit}'
    + '.bgs-plein{position:fixed !important;inset:0;z-index:40;display:grid;place-items:center;padding:18px;background:rgba(12,8,3,.86)} .bgs-boite{position:relative;width:min(820px,100%);max-height:88vh;overflow:auto;padding:18px 20px;border-radius:18px;background:#1f2024;color:#e8eaed;border:4px solid #2a1a0c;box-shadow:0 18px 50px rgba(0,0,0,.6)}'
    + '.bgs-boite h2{margin:0 0 12px;font:400 1.4rem var(--f-titre);color:#ffd86a} .bgs-boite .fp-fermer{position:absolute;top:10px;right:10px}';
  document.head.appendChild(st); }
