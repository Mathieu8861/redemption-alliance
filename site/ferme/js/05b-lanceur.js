/* L'ACCUEIL FACON LANCEUR ET LES COMPTES DE JEU (04/12/2026, « il faut qu'on retravaille aussi la page d'arrivee quand les gens s'inscrivent : un launcher un peu,
   on y mettrait les differentes maj, les infos, la video », puis « pour ceux qui s'inscrivent hors Discord on leur demande un identifiant et un mot de passe + une
   reponse secrete ; on leur laisse la possibilite de faire mot de passe oublie, mais il faut leur mettre un message comme quoi ils doivent attendre qu'un admin reset
   leur mot de passe », Mathieu ; « fais tout, on voit apres »).
   A L'ESSAI : rien ne change pour les joueurs tant que LANCEUR est eteint. Il s'allume avec ?lanceur=1 dans l'adresse (retenu dans ce navigateur, ?lanceur=0
   l'eteint). Pour le sortir : LANCEUR_POUR_TOUS = true.
   - l'ecran des parties, la creation du perso et le reste de l'accueil sont ceux de 30-boucle.js, inchanges : ce fichier les habille (barre du haut, video,
     dernieres nouveautes, infos de la semaine, gros bouton Jouer) et remplace seulement l'ecran de connexion ;
   - les comptes : sql/096 du site (ferme_inscription, ferme_connexion2, ferme_oubli_*, ferme_compte_*). La reponse secrete part sans accents ni majuscules, le
     serveur la chiffre comme le mot de passe. Pas d'e-mail pendant la beta. */
const LANCEUR_POUR_TOUS = true; /* (04/12/2026 au soir, « ok tu peux le push », Mathieu : la page d arrivee de tous les joueurs) */
const LANCEUR = LANCEUR_POUR_TOUS || (() => { try { const p = new URLSearchParams(location.search).get('lanceur'); if (p === '1') localStorage.setItem('ferme-lanceur', '1'); else if (p === '0') localStorage.removeItem('ferme-lanceur'); return localStorage.getItem('ferme-lanceur') === '1'; } catch (err) { return false; } })();
/* les questions secretes : le serveur garde le NUMERO, ne jamais changer l'ordre ni retirer une ligne (en ajouter a la fin seulement, 20 au plus) */
const LN_QUESTIONS = ['Le nom de ton premier animal ?', 'La ville où tu es né ?', 'Le prénom de ton meilleur ami d’enfance ?', 'Ton plat préféré ?', 'Ton tout premier jeu vidéo ?', 'Le prénom de ta grand-mère ?', 'Ton personnage de fiction préféré ?', 'Le nom de ta première école ?'];
const LN_ERREURS = { ferme: 'Les inscriptions sont fermées pour le moment.', pseudo: 'Ton identifiant : de 3 à 20 lettres ou chiffres (espaces, - et _ permis).', pris: 'Cet identifiant est déjà pris : choisis-en un autre.',
  pseudo_membre: 'Cet identifiant est celui d’un membre de Redemption : connecte-toi avec Discord, ou choisis-en un autre.', mdp_court: 'Le mot de passe : 6 caractères au moins.',
  question: 'Choisis une question secrète.', reponse: 'Ta réponse secrète : 2 caractères au moins.', trop: 'Trop d’essais pour le moment : réessaie dans une heure.', identifiants: 'Identifiant ou mot de passe incorrect.',
  inconnu: 'Aucun compte de jeu à ce nom. Si tu joues avec Discord, connecte-toi avec Discord.', jeton: 'Ta connexion a expiré : recharge la page.' };
const lnPropre = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
const lnVal = (id) => { const e = document.getElementById(id); return e ? e.value : ''; };
const lnOptions = (choisie) => '<option value="">Choisis ta question...</option>' + LN_QUESTIONS.map((q, k) => '<option value="' + (k + 1) + '"' + (+choisie === k + 1 ? ' selected' : '') + '>' + q + '</option>').join('');
/* LE LIEN PERMANENT (27/12/2026, « cree moi un lien que je peux utiliser tout le temps, un lien unique avec mot de passe si tu veux », Mathieu : sur son telephone il n'arrive pas a passer par le bon Discord).
   ?moi=1 ouvre tout de suite la page « adresse et mot de passe » ; la meme page marche sans le lien, depuis « J'ai deja un compte », en tapant une adresse mail (le jeu pose sur l'ecran d'accueil d'un iPhone part toujours
   sans ?moi, et n'a pas la session de Safari). Le mot de passe est celui du compte du site (Supabase) : Mathieu le choisit lui-meme dans ses Options, il ne passe nulle part ailleurs. Le lien seul n'ouvre rien */
const LIEN_MOI = (() => { try { return new URLSearchParams(location.search).has('moi'); } catch (err) { return false; } })();
async function lnEntrerSite(mail, mdp) { if (!sb) return LN_ERREURS.identifiants; const r = await sb.auth.signInWithPassword({ email: mail, password: mdp }), s = r && r.data && r.data.session;
  if (!s) { const c = r && r.error && r.error.status; if (!c || c >= 500) throw new Error('serveur'); return c === 429 ? 'Trop d’essais pour le moment : réessaie dans quelques minutes.' : 'Adresse ou mot de passe incorrect.'; }
  try { localStorage.removeItem(JETON); } catch (err) { /* rien */ } location.reload(); return null; }
function lnEntrer(jeton) { try { localStorage.setItem(JETON, jeton); } catch (err) { /* rien */ } location.reload(); }

/* L'ECRAN DE CONNEXION : Discord et le compte de jeu au meme niveau ; creer un compte, se connecter, mot de passe oublie */
function ecranConnexion2(carte) {
  let question = 0; /* (la question du compte, pendant un « mot de passe oublie ») */
  const ruban = (t) => '<h2 class="ln-ruban"><span>' + t + '</span></h2>', retour = (vers, txt) => '<button class="retour-parties" data-ln="' + vers + '">← ' + (txt || 'Retour') + '</button>';
  const champ = (id, label, type, auto, max) => '<label for="' + id + '">' + label + '</label><input id="' + id + '"' + (type ? ' type="' + type + '"' : '') + ' autocomplete="' + auto + '" maxlength="' + max + '">';
  const VUES = {
    accueil: () => ruban('Bienvenue, fermier') + '<p class="ln-accroche">Une île dans le ciel d’Incarnam, rien qu’à toi. Fais-la grandir, équipe ton héros et tiens bon quand les monstres débarquent.</p>' +
      '<ul class="ln-atouts"><li>Cultive, élève tes bêtes et vends à l’HDV</li><li>4 classes : Iop, Cra, Osamodas, Roublard</li><li>Des vagues de monstres, des boss, une Arène</li><li>Gratuit, dans ton navigateur : PC, téléphone, manette</li></ul>' +
      '<button class="discord" data-cx-discord>Se connecter avec Discord</button><div class="ln-ou"><span>ou avec un compte de jeu</span></div>' +
      '<div class="ln-deux"><button class="btn" data-ln="entrer">J’ai déjà un compte</button><button class="btn kamas" data-ln="creer">Créer un compte</button></div>',
    entrer: (msg) => retour('accueil') + ruban('Ton compte de jeu') + '<div class="bloc">' + champ('cx-pseudo', LIEN_MOI ? 'Ton adresse mail <small>(celle de ton Discord)</small>' : 'Ton identifiant', '', 'username', 80) + champ('cx-mdp', 'Ton mot de passe', 'password', 'current-password', 72) +
      (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="entrer">Entrer dans la ferme</button></div>' + (LIEN_MOI ? '' : '<button class="lien" data-ln="oubli">Mot de passe oublié ?</button>'),
    creer: (msg) => retour('accueil') + ruban('Créer ton compte') + '<div class="bloc">' + champ('cx-pseudo', 'Ton identifiant <small>(3 à 20 lettres ou chiffres)</small>', '', 'username', 20) +
      '<div class="ln-cote-a-cote"><div>' + champ('cx-mdp', 'Mot de passe <small>(6 au moins)</small>', 'password', 'new-password', 72) + '</div><div>' + champ('cx-mdp2', 'Encore une fois', 'password', 'new-password', 72) + '</div></div>' +
      '<div class="ln-cote-a-cote"><div><label for="cx-question">Ta question secrète</label><select id="cx-question">' + lnOptions(0) + '</select></div><div>' + champ('cx-reponse', 'Ta réponse', '', 'off', 60) + '</div></div>' +
      '<p class="ln-note">Pas d’e-mail pendant la bêta : ta réponse secrète est le seul moyen de retrouver ton compte tout seul si tu oublies ton mot de passe. Note-la bien.</p>' +
      (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="creer">Créer mon compte</button></div>',
    oubli: (msg) => retour('entrer') + ruban('Mot de passe oublié') + '<div class="bloc"><p>Donne ton identifiant : on te pose ta question secrète.</p>' + champ('cx-pseudo', 'Ton identifiant', '', 'username', 30) +
      (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="oubli">Continuer</button></div>',
    oubli2: (msg) => retour('oubli') + ruban('Ta question secrète') + '<div class="bloc"><p class="ln-question">' + (LN_QUESTIONS[question - 1] || 'Ta question secrète') + '</p>' + champ('cx-reponse', 'Ta réponse', '', 'off', 60) +
      '<div class="ln-cote-a-cote"><div>' + champ('cx-mdp', 'Nouveau mot de passe', 'password', 'new-password', 72) + '</div><div>' + champ('cx-mdp2', 'Encore une fois', 'password', 'new-password', 72) + '</div></div>' +
      (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="oubli2">Changer mon mot de passe</button></div><button class="lien" data-ln="demande">Je ne connais plus ma réponse</button>',
    demande: (msg) => retour('oubli') + ruban('Demander à un admin') + '<div class="bloc"><p>' + (question ? '' : 'Ce compte n’a pas de question secrète. ') + 'Un admin devra réinitialiser ton mot de passe à la main : <b>il faudra attendre qu’il s’en occupe</b>, ça peut prendre un moment. Il te donnera un mot de passe provisoire, à changer à ta prochaine connexion.</p>' +
      champ('cx-message', 'Comment te joindre ? <small>(ton pseudo Discord, par exemple)</small>', '', 'off', 200) + (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="demande">Envoyer ma demande</button></div>',
    attente: () => ruban('Demande envoyée') + '<div class="bloc"><p><b>Ta demande est partie.</b> Maintenant il faut attendre qu’un admin réinitialise ton mot de passe : il te contactera avec un mot de passe provisoire. Inutile de refaire une demande, une seule suffit.</p><p>Ta ferme ne bouge pas en attendant, tu la retrouveras telle quelle.</p></div><button class="btn grand" data-ln="accueil">Retour à la connexion</button>',
  };
  let vue = 'accueil', pseudo = '';
  const montrer = (v, msg) => { const garde = {}; carte.querySelectorAll('input, select').forEach((e) => { if (e.type !== 'password') garde[e.id] = e.value; }); if (garde['cx-pseudo']) pseudo = garde['cx-pseudo'];
    vue = v; carte.innerHTML = VUES[v](msg || ''); carte.querySelectorAll('input, select').forEach((e) => { if (v === vue && garde[e.id] && msg) e.value = garde[e.id]; });
    const p = document.getElementById('cx-pseudo'); if (p && !p.value && pseudo) p.value = pseudo; const f = carte.querySelector('input:placeholder-shown, input'); if (v !== 'accueil' && f && !DOIGT_LN) { const vide = [...carte.querySelectorAll('input')].find((e) => !e.value); (vide || f).focus(); }
    lanceurHabiller(); };
  const DOIGT_LN = matchMedia('(pointer: coarse)').matches; /* (au telephone, pas de clavier qui s'ouvre tout seul) */
  const mdpDouble = () => { const m = lnVal('cx-mdp'); if (m.length < 6) return [null, LN_ERREURS.mdp_court]; if (m !== lnVal('cx-mdp2')) return [null, 'Les deux mots de passe ne sont pas les mêmes.']; return [m, '']; };
  const ACTIONS = {
    entrer: async () => { const p = lnVal('cx-pseudo').trim(), m = lnVal('cx-mdp'); if (!p || !m) return LIEN_MOI ? 'Donne ton adresse et ton mot de passe.' : 'Donne ton identifiant et ton mot de passe.'; if (p.includes('@')) return lnEntrerSite(p, m); if (p.length > 30) return LN_ERREURS.identifiants;
      const r = await rpc('ferme_connexion2', { p_pseudo: p, p_mdp: m }); if (!r.ok) return LN_ERREURS[r.erreur] || LN_ERREURS.identifiants; lnEntrer(r.jeton); return null; },
    creer: async () => { const p = lnVal('cx-pseudo').trim(), q = +lnVal('cx-question'), rep = lnPropre(lnVal('cx-reponse')), [m, e] = mdpDouble();
      if (!/^[\p{L}\p{N} _-]{3,20}$/u.test(p)) return LN_ERREURS.pseudo; if (e) return e; if (!q) return LN_ERREURS.question; if (rep.length < 2) return LN_ERREURS.reponse;
      const r = await rpc('ferme_inscription', { p_pseudo: p, p_mdp: m, p_question: q, p_reponse: rep }); if (!r.ok) return LN_ERREURS[r.erreur] || 'L’inscription n’a pas marché, réessaie.'; lnEntrer(r.jeton); return null; },
    oubli: async () => { const p = lnVal('cx-pseudo').trim(); if (!p) return 'Donne ton identifiant.'; pseudo = p;
      const r = await rpc('ferme_oubli_question', { p_pseudo: p }); if (!r.ok) return LN_ERREURS[r.erreur] || LN_ERREURS.inconnu; question = r.question || 0; montrer(question ? 'oubli2' : 'demande'); return null; },
    oubli2: async () => { const rep = lnPropre(lnVal('cx-reponse')), [m, e] = mdpDouble(); if (rep.length < 2) return LN_ERREURS.reponse; if (e) return e;
      const r = await rpc('ferme_oubli_reponse', { p_pseudo: pseudo, p_reponse: rep, p_mdp: m });
      if (!r.ok) return r.erreur === 'reponse' ? 'Ce n’est pas la bonne réponse.' + (r.reste != null ? (r.reste > 0 ? ' Il te reste ' + r.reste + ' essai' + (r.reste > 1 ? 's' : '') + '.' : ' Plus d’essai pour cette heure : demande à un admin, ou réessaie plus tard.') : '') : r.erreur === 'trop' ? 'Trop d’essais : réessaie dans une heure, ou demande à un admin.' : LN_ERREURS[r.erreur] || 'Ça n’a pas marché, réessaie.';
      lnEntrer(r.jeton); return null; },
    demande: async () => { await rpc('ferme_oubli_demande', { p_pseudo: pseudo, p_message: lnVal('cx-message').trim() }); montrer('attente'); return null; },
  };
  montrer(LIEN_MOI ? 'entrer' : 'accueil');
  carte.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.hasAttribute('data-cx-discord')) { b.disabled = true; b.textContent = 'Direction Discord...'; connexionDiscord(); }
    else if (b.dataset.ln) montrer(b.dataset.ln);
    else if (b.dataset.lnOk) { const v = b.dataset.lnOk, txt = b.textContent; b.disabled = true; b.textContent = 'Un instant...';
      let msg; try { msg = await ACTIONS[v](); } catch (err) { msg = 'Pas de connexion au serveur, réessaie dans un moment.'; }
      if (msg) montrer(v, msg); else if (b.isConnected && vue === v) { b.textContent = txt; } }
  };
  carte.onkeydown = (e) => { if (e.key === 'Enter' && e.target.closest('input')) { const b = carte.querySelector('[data-ln-ok]'); if (b) b.click(); } };
}

/* dans ses Options : choisir (ou changer) le mot de passe de ce lien. Sur son seul compte */
const lmIci = () => typeof compteTest === 'function' && compteTest() && !enLigneSv.invite, LM_MINI = 10, lmLien = () => location.origin + location.pathname + '?moi=1';
document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('#b-options, [data-retour-options]')) return; setTimeout(() => { const c = document.getElementById('carte'); if (!lmIci() || modaleOuverte !== 'options' || !c || c.querySelector('#b-lien-moi')) return;
  const b = c.querySelector('#b-parties'), l = b && b.closest('.art'); if (!l) return; const d = document.createElement('div'); d.className = 'art'; d.innerHTML = ico('cadenas') + '<div><b>Jouer sans Discord</b><div class="desc">Ton lien permanent, avec un mot de passe que tu choisis. Pratique sur ton téléphone.</div></div><div class="act"><button class="btn" id="b-lien-moi">Mon lien</button></div>';
  l.after(d); }, 0); });
async function lmOuvrir(msg, ok) { await jetonSite(); const mail = (JWT_SITE.u && JWT_SITE.u.email) || '', champ = (id, t) => '<label for="' + id + '">' + t + '</label><input id="' + id + '" type="password" autocomplete="new-password" maxlength="72">';
  ouvrirModale('options', entete('Mon lien permanent') + '<form class="lm-page"><p><b>1.</b> Ouvre ce lien sur ton téléphone :</p><div class="lm-lien"><span>' + echapper(lmLien()) + '</span><button type="button" class="btn discret" data-lm-copier>Copier</button></div><p><b>2.</b> Entre ton adresse et ton mot de passe :</p><div class="lm-lien"><span>' + echapper(mail || 'adresse inconnue') + '</span></div>'
    + (ok ? '<p class="lm-ok">' + ok + '</p>' : '<h3>Ton mot de passe</h3><input type="text" autocomplete="username" value="' + echapper(mail) + '" hidden>' + champ('lm-mdp', 'Nouveau mot de passe <small>(' + LM_MINI + ' caractères au moins)</small>') + champ('lm-mdp2', 'Encore une fois') + (msg ? '<p class="lm-non">' + msg + '</p>' : '')) + '<div class="boutons"><button type="button" class="btn discret" data-retour-options>Retour</button>' + (ok ? '' : '<button type="submit" class="btn kamas">Enregistrer</button>') + '</div></form>'); }
async function lmEnregistrer(mdp) { const j = await jetonSite(); if (!j) return 'Ta connexion a expiré : recharge la page.'; /* (droit au serveur, avec le jeton garde : la session de cette page n'est pas touchee) */
  const r = await fetch(SB_URL + '/auth/v1/user', { method: 'PUT', headers: { apikey: SB_CLE, Authorization: 'Bearer ' + j, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: mdp }) }); if (r.ok) return '';
  const e = await r.json().catch(() => ({})), c = String(e.error_code || ''); return c === 'same_password' ? 'C’est déjà ton mot de passe : tu peux t’en servir.' : c === 'weak_password' ? 'Trop simple pour le serveur : allonge-le, ou ajoute un chiffre.' : c === 'reauthentication_needed' ? 'Reconnecte-toi avec Discord sur cet ordinateur, puis recommence.' : 'Ça n’a pas marché (' + r.status + '), réessaie.'; }
document.addEventListener('click', (e) => { const t = e.target.closest ? e.target : null; if (!t) return; if (t.closest('#b-lien-moi')) { e.stopPropagation(); son('clic'); lmOuvrir(); return; }
  const c = t.closest('[data-lm-copier]'); if (c) { e.stopPropagation(); const fait = () => { c.textContent = 'Copié'; }; if (navigator.clipboard) navigator.clipboard.writeText(lmLien()).then(fait, () => {}); } }, true);
document.addEventListener('submit', async (e) => { if (!e.target.classList || !e.target.classList.contains('lm-page')) return; e.preventDefault(); const a = lnVal('lm-mdp'), b = lnVal('lm-mdp2'), k = e.target.querySelector('[type="submit"]'); if (!k || k.disabled) return;
  if (a.length < LM_MINI) { lmOuvrir('Ton mot de passe : ' + LM_MINI + ' caractères au moins.'); return; } if (a !== b) { lmOuvrir('Les deux mots de passe ne sont pas les mêmes.'); return; }
  k.disabled = true; k.textContent = 'Un instant...'; let m; try { m = await lmEnregistrer(a); } catch (err) { m = 'Pas de connexion au serveur, réessaie dans un moment.'; } if (m) lmOuvrir(m); else lmOuvrir('', 'C’est enregistré. Tes autres appareils connectés à ce compte te redemanderont de te connecter.'); });
document.head.insertAdjacentHTML('beforeend', '<style id="style-lien-moi">.lm-page{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;padding:0 2px;max-width:460px;margin:0 auto}.lm-page p{margin:4px 0 0;font-size:.92rem;font-weight:700;line-height:1.4}.lm-page h3{margin:10px 0 0;font-size:1rem}.lm-page label{font-size:.8rem;font-weight:800}.lm-page input{width:100%;box-sizing:border-box;padding:10px 12px;font-size:16px;font-weight:700;border-radius:10px;border:2.5px solid #1d1006;background:#3a2210;color:#fff}.lm-page input:focus{outline:2px solid #ffc93a;outline-offset:1px}.lm-lien{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.28)}.lm-lien span{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:800;font-size:.86rem;user-select:all}.lm-page .lm-non{color:#ffb3a0}.lm-page .lm-ok{color:#a5e368}.lm-page .boutons{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}</style>');

/* LE COMPTE DE JEU DEJA CONNECTE : un mot de passe provisoire (donne par un admin) se change tout de suite ; un compte d'avant sans question secrete en choisit une */
const lnCompte = { vu: false, plusTard: false };
async function lnVerifierCompte(carte) {
  if (!ENLIGNE || !enLigneSv.compte || !enLigneSv.invite || lnCompte.vu) return; lnCompte.vu = true;
  let r = null; try { r = await rpc('ferme_compte_etat', { p_jeton: jetonInvite() }); } catch (err) { lnCompte.vu = false; return; }
  if (!r || !r.ok || !enAccueil || !carte.isConnected) return;
  try { lnCompte.plusTard = sessionStorage.getItem('ferme-secret-plus-tard') === '1'; } catch (err) { /* rien */ }
  if (r.provisoire) lnEcranCompte(carte, 'mdp', !!r.sans_secret); else if (r.sans_secret && !lnCompte.plusTard) lnEcranCompte(carte, 'secret', false);
}
function lnEcranCompte(carte, vue, puisSecret) {
  const ruban = (t) => '<h2 class="ln-ruban"><span>' + t + '</span></h2>', champ = (id, label, type, auto, max) => '<label for="' + id + '">' + label + '</label><input id="' + id + '"' + (type ? ' type="' + type + '"' : '') + ' autocomplete="' + auto + '" maxlength="' + max + '">';
  const montrer = (msg) => { const q = lnVal('cx-question'), rep = lnVal('cx-reponse'); carte.classList.remove('nuit');
    carte.innerHTML = vue === 'mdp'
      ? ruban('Nouveau mot de passe') + '<div class="bloc"><p>Un admin a réinitialisé ton mot de passe. Celui qu’il t’a donné est <b>provisoire</b> : choisis le tien maintenant.</p>' + champ('cx-ancien', 'Le mot de passe provisoire', 'password', 'current-password', 72) +
        '<div class="ln-cote-a-cote"><div>' + champ('cx-mdp', 'Ton nouveau mot de passe', 'password', 'new-password', 72) + '</div><div>' + champ('cx-mdp2', 'Encore une fois', 'password', 'new-password', 72) + '</div></div>' + (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="mdp">Enregistrer</button></div>'
      : ruban('Protège ton compte') + '<div class="bloc"><p>Choisis une question secrète : si tu oublies ton mot de passe, ta réponse te permettra d’en choisir un nouveau tout seul, sans attendre un admin.</p><label for="cx-question">Ta question secrète</label><select id="cx-question">' + lnOptions(q) + '</select>' +
        champ('cx-reponse', 'Ta réponse', '', 'off', 60) + champ('cx-ancien', 'Ton mot de passe <small>(pour confirmer que c’est bien toi)</small>', 'password', 'current-password', 72) + (msg ? '<p class="erreur">' + msg + '</p>' : '') + '<button class="btn grand kamas" data-ln-ok="secret">Enregistrer</button></div><button class="lien" data-ln-plus-tard>Plus tard</button>';
    if (vue === 'secret' && rep) document.getElementById('cx-reponse').value = rep; lanceurHabiller(); };
  const fini = () => { if (vue === 'mdp' && puisSecret) { vue = 'secret'; puisSecret = false; montrer(''); } else ouvrirAccueil(); };
  montrer('');
  carte.onkeydown = (e) => { if (e.key === 'Enter' && e.target.closest('input')) { const b = carte.querySelector('[data-ln-ok]'); if (b) b.click(); } };
  carte.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.hasAttribute('data-ln-plus-tard')) { try { sessionStorage.setItem('ferme-secret-plus-tard', '1'); } catch (err) { /* rien */ } lnCompte.plusTard = true; ouvrirAccueil(); return; }
    if (!b.dataset.lnOk) return; b.disabled = true; let msg = '';
    try {
      if (vue === 'mdp') { const m = lnVal('cx-mdp'); if (m.length < 6) msg = LN_ERREURS.mdp_court; else if (m !== lnVal('cx-mdp2')) msg = 'Les deux mots de passe ne sont pas les mêmes.';
        else { const r = await rpc('ferme_compte_mdp', { p_jeton: jetonInvite(), p_ancien: lnVal('cx-ancien'), p_mdp: m }); if (!r.ok) msg = r.erreur === 'identifiants' ? 'Le mot de passe provisoire n’est pas le bon.' : LN_ERREURS[r.erreur] || 'Ça n’a pas marché, réessaie.'; } }
      else { const q = +lnVal('cx-question'), rep = lnPropre(lnVal('cx-reponse')); if (!q) msg = LN_ERREURS.question; else if (rep.length < 2) msg = LN_ERREURS.reponse;
        else { const r = await rpc('ferme_compte_secret', { p_jeton: jetonInvite(), p_mdp: lnVal('cx-ancien'), p_question: q, p_reponse: rep }); if (!r.ok) msg = r.erreur === 'identifiants' ? 'Ce n’est pas ton mot de passe.' : LN_ERREURS[r.erreur] || 'Ça n’a pas marché, réessaie.'; } }
    } catch (err) { msg = 'Pas de connexion au serveur, réessaie dans un moment.'; }
    if (msg) montrer(msg); else { if (typeof toast === 'function') toast(vue === 'mdp' ? 'Mot de passe changé.' : 'Question secrète enregistrée : ton compte est protégé.', 'or'); fini(); }
  };
}

/* L'HABILLAGE : la barre du haut, la video, les dernieres nouveautes, les infos de la semaine, le gros bouton Jouer. Pose une fois dans #accueil, autour de la carte. */
const lnMaintenant = () => new Date(typeof tempsReel === 'function' ? tempsReel() : (typeof horlogeJeu !== 'undefined' && horlogeJeu.reel ? horlogeJeu.reel() : new Date().getTime()));
/* le compte a rebours de l'ile des boss (05/12/2026) : l'instant exact ou la semaine de l'ile change, cherche avec la regle du jeu elle-meme (semaineIleBoss), a la seconde pres */
function lnFinSemaineIle(t0) {
  const ici = semaineIleBoss(t0); let lo = t0, hi = t0 + 8 * 86400000; if (semaineIleBoss(hi) === ici) return 0;
  while (hi - lo > 1000) { const m = Math.floor((lo + hi) / 2); if (semaineIleBoss(m) === ici) lo = m; else hi = m; }
  return hi;
}
function lnRebours(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), j = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, mi = Math.floor(s / 60) % 60, se = s % 60, z = (n) => String(n).padStart(2, '0');
  return (j ? j + ' j ' : '') + z(h) + ':' + z(mi) + ':' + z(se);
}
let lnReboursT = 0;
function lnLancerRebours() {
  if (lnReboursT) return;
  lnReboursT = setInterval(() => {
    const E = document.querySelectorAll('.ln-rebours'); if (!E.length) { clearInterval(lnReboursT); lnReboursT = 0; return; }
    const now = lnMaintenant().getTime(); let fini = false;
    E.forEach((e) => { const r = +e.dataset.fin - now; if (r <= 0) fini = true; else e.textContent = lnRebours(r); });
    if (fini) { const z = document.querySelector('.ln-semaine .ln-tuiles'); if (z) z.innerHTML = lnTuilesSemaine(); } /* (le boss change : la tuile passe au suivant) */
  }, 1000);
}
function lnTuilesSemaine() {
  const v = '?v=' + VERSION_MODELES, d = lnMaintenant(), T = [];
  { let sous = 'Un boss colossal chaque semaine, pour toute l’alliance';
    try { const fin = lnFinSemaineIle(d.getTime()); if (fin) { sous = 'Prochain boss dans <b class="ln-rebours" data-fin="' + fin + '">' + lnRebours(fin - d.getTime()) + '</b>'; lnLancerRebours(); } } catch (err) { /* le texte general */ }
    /* (05/12/2026, « mets un timer au lieu de dire 7 jours », Mathieu : un compte a rebours a la seconde jusqu'au prochain boss ; avant, « Encore 7 jours pour le boss de la semaine ») */
    /* (05/12/2026, « sur le launcher ce serait bien qu'on voie le boss de la semaine aussi », Mathieu : son portrait et son nom, a la place de l'image de l'ile) */
    let ico = 'ile-boss', titre = 'Île des boss'; try { const t = bossDuJour(semaineIleBoss(d.getTime())), B = MONSTRES[t]; if (B) { ico = B.iconeIle || B.icone || ico; titre = 'Île des boss : ' + (B.nomIle || B.nom); } } catch (err) { /* l'ile */ }
    T.push([ico, titre, sous, 'boss']); }
  if (d.getMonth() === 11 && d.getDate() <= 24) T.push(['calendrier-avent', 'Calendrier de l’Avent', 'La case ' + d.getDate() + ' est à ouvrir aujourd’hui']);
  else T.push(['ile-arene', 'L’Arène', 'Une entrée par jour : jusqu’où tiendras-tu ?']);
  return T.map(([ico, titre, sous, genre]) => '<div class="ln-tuile' + (genre ? ' ' + genre : '') + '"><img src="assets/icones/' + ico + '.png' + v + '" alt="" onerror="this.remove()"><span>' + titre + '<small>' + sous + '</small></span></div>').join('');
}
async function lnChargerActus(zone) {
  try {
    const r = await fetch('maj/dernieres.json?t=' + Math.floor(lnMaintenant().getTime() / 600000)); if (!r.ok) throw new Error('HTTP ' + r.status); const L = await r.json();
    if (!Array.isArray(L) || !L.length) throw new Error('vide');
    zone.querySelector('.ln-cartes').innerHTML = L.slice(0, 3).map((a) => '<a class="ln-actu" href="maj/#' + encodeURIComponent(a.cle) + '" data-ln-nav="maj"><span class="img"' + (a.image ? ' style="background-image:url(' + encodeURI(a.image) + ')"' : '') + '></span><span class="txt"><span class="date">' + echapper(a.date) + '</span><b>' + echapper(a.titre) + '</b><span class="res">' + echapper(a.resume) + '</span></span></a>').join('');
    zone.hidden = false;
  } catch (err) { zone.hidden = true; }
}
function lnOuvrirVideo() {
  if (document.querySelector('.ln-plein')) return; const k = document.createElement('div'); k.className = 'ln-plein';
  k.innerHTML = '<div class="ln-plein-boite"><button class="fp-fermer" data-ln-fermer aria-label="Fermer">✕</button><video controls autoplay playsinline poster="assets/icones/video-affiche.jpg?v=' + VERSION_MODELES + '"><source src="video/presentation.mp4" type="video/mp4"></video></div>';
  const muet = !!(window.Howler && window.Howler._muted); if (window.Howler) window.Howler.mute(true); /* (la musique du jeu se tait pendant la video) */
  const fermer = () => { const vd = k.querySelector('video'); if (vd) vd.pause(); k.remove(); if (window.Howler) window.Howler.mute(muet); removeEventListener('keydown', touche, true); };
  const touche = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
  k.addEventListener('click', (e) => { if (e.target === k || e.target.closest('[data-ln-fermer]')) fermer(); }); addEventListener('keydown', touche, true);
  document.getElementById('accueil').appendChild(k);
}
/* LES NOUVEAUTES SUR PLACE (04/12/2026, « quand on clique sur Nouveautes, que ca nous laisse sur la page, que ca n'en ouvre pas une autre, comme pour la video »,
   Mathieu) : la page des nouveautes s'ouvre dans une grande fenetre par-dessus l'accueil (la carte d'une mise a jour l'ouvre a sa date) ; la croix, un clic
   a cote ou Echap la ferment. Dans cette fenetre, la page cache son bouton « Jouer a la ferme » (outils/page_maj.py) */
function lnOuvrirMaj(url) {
  if (document.querySelector('.ln-plein')) return; const k = document.createElement('div'); k.className = 'ln-plein ln-maj';
  k.innerHTML = '<div class="ln-maj-boite"><button class="fp-fermer" data-ln-fermer aria-label="Fermer">✕</button><iframe src="' + echapper(url || 'maj/') + '" title="Les nouveautés"></iframe></div>';
  const fermer = () => { k.remove(); removeEventListener('keydown', touche, true); }, touche = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
  k.addEventListener('click', (e) => { if (e.target === k || e.target.closest('[data-ln-fermer]')) fermer(); }); addEventListener('keydown', touche, true);
  document.getElementById('accueil').appendChild(k); const f = k.querySelector('iframe'); f.addEventListener('load', () => { try { f.contentWindow.addEventListener('keydown', touche, true); } catch (err) { /* rien */ } }); /* (Echap marche aussi quand la page a la main) */
}
function lanceurHabiller() {
  if (!LANCEUR) return; const A = document.getElementById('accueil'), carte = document.getElementById('accueil-carte'); if (!A || !carte) return;
  A.classList.add('lanceur');
  if (!A.querySelector('.ln-barre')) {
    const v = '?v=' + VERSION_MODELES;
    A.insertAdjacentHTML('afterbegin', '<header class="ln-barre"><b class="ln-titre">Ferme d’Incarnam</b><span class="ln-beta">BÊTA</span><nav><a class="ici" href="#" data-ln-nav="jouer">Jouer</a><a href="maj/" data-ln-nav="maj">Nouveautés</a><a href="#" data-ln-nav="video">Vidéo</a>' + (typeof lnLienBugs === 'function' ? lnLienBugs() : '') + lnMenuAdmin() + '</nav><div class="ln-compte" hidden></div></header>');
    /* (04/12 au soir : la video, la semaine et les nouveautes sont chacune a leur place dans la grille de l'accueil ; plus de barre en bas, « inutile », Mathieu) */
    A.insertAdjacentHTML('beforeend', '<button class="ln-video" data-ln-nav="video" style="background-image:url(assets/icones/video-affiche.jpg' + v + ')"><span class="duree">1 min 16</span><span class="lire"></span><span class="legende"><b>Découvre le jeu en vidéo</b><span>La ferme, les trois classes, les boss, l’Arène et le laboratoire</span></span></button>' +
      '<section class="ln-semaine"><h2 class="ln-ruban bleu"><span>Cette semaine</span></h2><div class="ln-tuiles">' + lnTuilesSemaine() + '</div></section>' +
      '<section class="ln-actus" hidden><h2 class="ln-ruban vert"><span>Dernières nouveautés</span><a href="maj/" data-ln-nav="maj">Toutes les mises à jour →</a></h2><div class="ln-cartes"></div></section>');
    lnChargerActus(A.querySelector('.ln-actus'));
    A.addEventListener('click', (e) => {
      const n = e.target.closest('[data-ln-nav]'); if (n) { e.preventDefault(); if (n.dataset.lnNav === 'video') lnOuvrirVideo(); else if (n.dataset.lnNav === 'maj') lnOuvrirMaj(n.getAttribute('href')); else if (n.dataset.lnNav === 'bugs' && typeof ouvrirBugsAccueil === 'function') ouvrirBugsAccueil(); return; }
      const ad = e.target.closest('[data-ln-admin]'), menu = A.querySelector('.ln-admin-menu'); if (ad) { e.preventDefault(); if (ad.dataset.lnAdmin === 'menu') { if (menu) menu.hidden = !menu.hidden; } else { if (menu) menu.hidden = true; lnAdmin(ad.dataset.lnAdmin); } return; }
      if (menu && !menu.hidden && !e.target.closest('.ln-admin-zone')) menu.hidden = true; /* (un clic ailleurs referme le menu admin) */
      if (e.target.closest('.ln-compte [data-deconnexion]')) { deconnecter(); return; }
      if (e.target.closest('[data-ln-jouer]')) { const j = carte.querySelector('.heros.choisie [data-jouer]') || carte.querySelector('.heros [data-jouer]'); if (j) j.click(); return; }
      if (e.target.closest('.heros')) lnMajJouer(carte);
    });
  }
  { const z = A.querySelector('.ln-admin-zone'); if (z) { z.hidden = !(typeof estAdmin === 'function' && estAdmin()); if (z.hidden) z.querySelector('.ln-admin-menu').hidden = true; } } /* (le menu admin : le compte de Mathieu seulement) */
  { const b = A.querySelector('.ln-bugs'); if (b) { b.hidden = !(typeof bugsAdminOk === 'function' && bugsAdminOk()); if (!b.hidden) { bugsPastilles(); bugsAdminCompter(); } } } /* (les bugs signales, l'admin seulement : 29zzr-signaler-bug.js, 09/12/2026) */
  { const c = A.querySelector('.ln-compte'), ok = ENLIGNE && !!enLigneSv.compte; c.hidden = !ok; /* (le compte, dans la barre : il remplace le bandeau de la carte) */
    if (ok) c.innerHTML = '<span class="av">' + echapper((enLigneSv.pseudo || '?').charAt(0).toUpperCase()) + imgAvatar() + '</span><span class="qui">' + echapper(enLigneSv.pseudo) + '<small>' + (enLigneSv.invite ? 'Compte de jeu' : 'Connecté avec Discord') + '</small></span><button data-deconnexion>Changer</button>'; }
  if (carte.querySelector('.heros-grille') && !carte.querySelector('.ln-gros')) carte.insertAdjacentHTML('beforeend', '<button class="ln-gros" data-ln-jouer>Jouer</button><p class="ln-sous"></p>');
  lnDefiler(carte); lnMajJouer(carte); lnVerifierCompte(carte);
}
/* LES PERSOS DEFILENT DE GAUCHE A DROITE (25/12/2026, « qu'on puisse faire defiler les personnages de gauche a droite sans devoir modifier la taille de l'encart »,
   Mathieu) : au-dela de quatre cartes, la grille garde ses cartes a la meme taille, dans le meme cadre, et defile : deux fleches sur les bords, la souris qu'on
   glisse, le doigt, les fleches du clavier. L'ecran s'ouvre sur la partie en cours. Quatre cartes ou moins : rien ne change */
function lnDefiler(carte) {
  const g = carte.querySelector('.heros-grille'); if (!g || g.children.length < 5 || g.closest('.ln-defile')) return;
  const z = document.createElement('div'), svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; z.className = 'ln-defile'; g.before(z); z.append(g);
  z.insertAdjacentHTML('beforeend', '<button type="button" class="ln-fleche g" aria-label="Voir les personnages à gauche">' + svg('M15 4 7 12l8 8') + '</button><button type="button" class="ln-fleche d" aria-label="Voir les personnages à droite">' + svg('m9 4 8 8-8 8') + '</button>');
  const [fg, fd] = z.querySelectorAll('.ln-fleche'), doux = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const maj = () => { const m = g.scrollWidth - g.clientWidth; fg.hidden = g.scrollLeft < 4; fd.hidden = g.scrollLeft > m - 4; };
  const montrer = (h, b) => { const r = h.getBoundingClientRect(), q = g.getBoundingClientRect(), bord = 8, dx = r.left < q.left + bord ? r.left - q.left - bord : r.right > q.right - bord ? r.right - q.right + bord : 0; if (Math.abs(dx) > 1) g.scrollBy({ left: dx, behavior: b }); };
  g.addEventListener('scroll', maj, { passive: true }); if (window.ResizeObserver) new ResizeObserver(maj).observe(g);
  [[fg, -1], [fd, 1]].forEach(([f, s]) => f.addEventListener('click', (e) => { e.stopPropagation(); g.scrollBy({ left: s * g.clientWidth, behavior: doux }); }));
  /* la souris qui glisse (le doigt, lui, defile tout seul) ; un vrai glissement n'est pas un clic sur la carte */
  let x0 = null, s0 = 0, glisse = false;
  g.addEventListener('pointerdown', (e) => { glisse = false; if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return; x0 = e.clientX; s0 = g.scrollLeft; });
  g.addEventListener('pointermove', (e) => { if (x0 == null) return; const d = e.clientX - x0; if (!glisse && Math.abs(d) > 7) { glisse = true; g.classList.add('glisse'); try { g.setPointerCapture(e.pointerId); } catch (err) { /* rien */ } } if (glisse) g.scrollLeft = s0 - d; });
  const lacher = () => { x0 = null; g.classList.remove('glisse'); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => g.addEventListener(n, lacher));
  g.addEventListener('pointerleave', () => { if (!glisse) x0 = null; });
  g.addEventListener('click', (e) => { if (glisse) { glisse = false; e.stopPropagation(); e.preventDefault(); return; } const h = e.target.closest('.heros'); if (h) montrer(h, doux); }, true);
  g.addEventListener('dragstart', (e) => e.preventDefault());
  g.addEventListener('keydown', (e) => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!s) return; const L = [...g.children], h = L[L.indexOf(e.target.closest('.heros')) + s]; if (!h) return; e.preventDefault(); const c = h.matches('.vide') ? h.querySelector('button') : h; if (c) c.focus({ preventScroll: true }); if (h.dataset.carte) h.click(); else montrer(h, doux); });
  const a = g.querySelector('.heros.choisie'); if (a) montrer(a, 'auto'); maj();
}
/* LE MENU ADMIN DE LA BARRE (05/12/2026, « mets-moi le mode admin dans la barre header, visible que par mon profil », Mathieu) : visible seulement pour le compte
   de Mathieu (estAdmin : compteTest, 22-sorts.js ; ou le jeu lance sur son PC). Chaque outil lance la partie choisie, puis s'ouvre une fois la ferme prete ; un
   changement de partie recharge la page (ecrirePartie) : l'outil demande est garde le temps du rechargement (sessionStorage) */
const LN_ADMIN = [['bestiaire', 'livre', 'Bestiaire admin', 'Régler la vie, les coups et les sorts des monstres'], ['vagues', 'renfort', 'Vagues', 'Ajouter ou retirer des monstres d’une vague'], ['test', 'etoile', 'Mode test', 'N’importe quelle vague, rien n’est enregistré'], ['arene', 'degats', 'Arène dev', 'Les boss et leurs sorts en avant-première']];
function lnMenuAdmin() {
  return '<span class="ln-admin-zone" hidden><a href="#" class="ln-admin" data-ln-admin="menu">' + picto('couronne') + 'Admin<i>▾</i></a><span class="ln-admin-menu" hidden>' +
    LN_ADMIN.map(([k, p, t, d]) => '<button type="button" data-ln-admin="' + k + '"><span class="ic">' + picto(p) + '</span><span><b>' + t + '</b><small>' + d + '</small></span></button>').join('') +
    '<em>Ouvre ta partie choisie, puis l’outil.</em></span></span>';
}
function lnAdmin(quoi) {
  if (!(typeof estAdmin === 'function' && estAdmin())) return; const carte = document.getElementById('accueil-carte'), j = carte && (carte.querySelector('.heros.choisie [data-jouer]') || carte.querySelector('.heros [data-jouer]'));
  if (!j) { toast('Choisis d’abord une partie.', 'alerte'); return; }
  try { sessionStorage.setItem('ferme-admin-apres', quoi); } catch (e) { /* rien */ } lnAdminAttendre(quoi); j.click();
}
function lnAdminAttendre(quoi) { /* la ferme prete (pas l'accueil, ni un combat, ni une fenetre, deux fois de suite), puis l'outil */
  let n = 0, pret = 0; clearInterval(lnAdminAttendre.t);
  lnAdminAttendre.t = setInterval(() => { if (++n > 1200) { clearInterval(lnAdminAttendre.t); return; }
    const libre = typeof S_ !== 'undefined' && S_ && S_.perso && !enAccueil && !(typeof combat !== 'undefined' && combat) && !modaleOuverte && !(typeof tuto !== 'undefined' && tuto && tuto.actif);
    pret = libre ? pret + 1 : 0; if (pret < 2) return; clearInterval(lnAdminAttendre.t); try { sessionStorage.removeItem('ferme-admin-apres'); } catch (e) { /* rien */ }
    if (!estAdmin()) return; if (quoi === 'bestiaire' || quoi === 'vagues') { if (typeof RM !== 'undefined') RM.vue = quoi === 'vagues' ? 'vagues' : 'monstres'; ouvrirBestiaireAdmin(); } else if (quoi === 'test') ouvrirModeTest(); else if (quoi === 'arene') ouvrirAreneDev(); }, 700);
}
try { const q = sessionStorage.getItem('ferme-admin-apres'); if (q) lnAdminAttendre(q); } catch (e) { /* rien */ }
/* LA TAILLE DES PERSOS SUR LES CARTES (04/12/2026, « que nos personnages ne depassent pas des cases, qu'il y ait un peu d'espace, surtout en haut », puis « trop
   petit la, trouve le bon dosage », Mathieu) : chacun a sa taille normale, et un perso trop grand (un chapeau haut, une coiffe) est reduit juste assez pour garder
   14 px en haut (avec les 2,5 % de la respiration) ; les pieds ne bougent pas, sur le sol du decor */
function lnTaillePortrait(im, h) { const sc = im.closest('.scene'), pieds = 30, dispo = sc ? sc.clientHeight - pieds - 14 : 0; im.style.scale = dispo > 0 ? String(Math.min(1, dispo / (h * 1.025)).toFixed(3)) : ''; }
/* LES PORTRAITS GARDES (04/12/2026, « pourquoi ca m'affiche ca quand j'arrive ? et ensuite ca me met le bon ; je veux le bon direct », Mathieu) : le portrait d'un
   perso est un rendu 3D qui attend que l'ile soit chargee ; en attendant, l'accueil montrait l'icone de la classe (chapeau de paille). Chaque portrait dessine est
   donc garde dans ce navigateur (en webp, quelques dizaines de Ko), sous une signature de son apparence (classe, look, sexe, coiffe, cape, arme, version des
   modeles) : a l'arrivee suivante il s'affiche aussitot, sans rien redessiner. Si l'apparence a change depuis (une nouvelle coiffe), l'ancien portrait de la
   meme partie sert le temps que le nouveau soit dessine. Plus d'icone d'attente : la scene reste vide jusqu'au premier portrait (l'icone revient au bout de 10 s
   si l'ile ne se charge pas, css). 8 portraits au plus. */
const LN_PORTRAITS = 'ferme-portraits';
const lnSigPortrait = (e) => { const q = e.equip || {}; return [VERSION_MODELES, e.perso.classe, e.perso.look || '', e.perso.sexe || '', q.coiffe || '', q.cape || '', q.arme || ''].join('|'); };
const lnClePartie = (e) => e.perso.classe + '|' + e.perso.nom;
const lnLirePortraits = () => { try { const L = JSON.parse(localStorage.getItem(LN_PORTRAITS) || 'null'); return L && L.s ? L : { s: {}, p: {}, o: [] }; } catch (err) { return { s: {}, p: {}, o: [] }; } };
/* LE SACRIEUR ET L'ENUTROF SUR LES CARTES (25/12/2026) : leur modele n'est pas celui de l'ancien perso (paysan), que ces portraits dessinent (un Sacrieur coiffe avait la tete du
   Iop). Leur photo faite en jeu (essai-commun.js : cette tenue, sinon la derniere de cette partie), sinon le portrait de leur classe */
const PORTRAITS_DESSIN = { sacri: ['sacriD', 'sacriF'], enu: ['enuDH', 'enuDF'] };
const portraitDessin = (e) => { const c = e && e.perso && e.perso.classe, f = !!c && e.perso.sexe === 'f', N = PORTRAITS_DESSIN[c] && PORTRAITS_DESSIN[c][f ? 1 : 0], q = (e && e.equip) || {}; if (!N) return null;
  try { const L = JSON.parse(localStorage.getItem('ferme-portraits-refaits') || '{}') || {}, P = JSON.parse(localStorage.getItem('ferme-portraits-refaits-p') || '{}') || {}, a = e.apparat, fin = '|' + (q.arme || '') + (a && (a.coiffe || a.cape) ? '|s:' + (a.coiffe || '') + ':' + (a.cape || '') : ''), deb = [N, q.coiffe || '', q.cape || '', ''].join('|'), k = Object.keys(L).filter((x) => x.startsWith(deb) && x.endsWith(fin)).pop(), kp = P[c + '|' + e.perso.nom];
    if (k && L[k]) return L[k]; if (kp && L[kp] && kp.split('|')[0] === N) return L[kp]; } catch (err) { /* rien */ }
  return 'assets/icones/heros-' + (f ? 'feminin-' : '') + c + '.png'; };
function lnPortraitGarde(e) { /* { src, exact } : le portrait de cette apparence, sinon le dernier de cette partie */
  if (e && e.perso && e.perso.classe === 'roub' && window.portraitRoub) return { src: window.portraitRoub(e), exact: true }; /* (le Roublard a l'essai en local, 29zzv-roublard.js) */
  { const d = portraitDessin(e); if (d) return { src: d, exact: true }; }
  const L = lnLirePortraits(), sig = lnSigPortrait(e); if (L.s[sig]) return { src: L.s[sig], exact: true };
  const v = L.p[lnClePartie(e)]; return v && L.s[v] ? { src: L.s[v], exact: false } : null;
}
function lnGarderPortrait(e, src) {
  const im = new Image(); im.onload = () => { try {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
    let d = c.toDataURL('image/webp', 0.9); if (!d.startsWith('data:image/webp')) d = src; /* (un navigateur sans webp : le png tel quel) */
    const L = lnLirePortraits(), sig = lnSigPortrait(e); L.s[sig] = d; L.p[lnClePartie(e)] = sig; L.o = L.o.filter((x) => x !== sig).concat(sig);
    while (L.o.length > 8) { const x = L.o.shift(); delete L.s[x]; Object.keys(L.p).forEach((k) => { if (L.p[k] === x) delete L.p[k]; }); }
    try { localStorage.setItem(LN_PORTRAITS, JSON.stringify(L)); } catch (err) { try { localStorage.removeItem(LN_PORTRAITS); } catch (e2) { /* rien */ } } /* (plus de place : on ne garde rien, la sauvegarde passe avant) */
  } catch (err) { /* rien : le portrait sera redessine la prochaine fois */ } }; im.src = src;
}
function lnMajJouer(carte) { /* sous le gros bouton : la partie choisie */
  const s = carte.querySelector('.ln-sous'); if (!s) return; const h = carte.querySelector('.heros.choisie') || carte.querySelector('.heros[data-carte]'), n = h && h.querySelector('.nom');
  s.textContent = n ? 'La ferme de ' + n.textContent + (h.classList.contains('actif') ? ', là où tu l’as laissée' : '') : '';
}
