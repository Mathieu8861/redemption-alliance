'use strict';
/* LA NOTE DE DIFFICULTE DE CHAQUE VAGUE (13/12/2026, « donner la possibilite au joueur apres avoir fini une vague de la noter, dans l'historique de fin de
   combat, la personne ne peut pas passer sans avoir note, de 1 a 10 la difficulte, 5 etant une difficulte raisonnable et correcte, avec la possibilite de
   laisser un commentaire, comme pour les tests des vagues 101 », Mathieu).
   - Ou : dans le bilan de fin de vague, juste au-dessus des boutons. Tant que la note n'est pas donnee, « Retour a la ferme » et « Voir les vagues » sont
     grises (un clic dessus secoue le bloc de la note ; pas disabled, sinon le clic ne remonte pas), et le bilan ne se ferme ni d'un clic a cote ni avec Echap.
   - Quelles vagues : les vagues gagnees ou perdues a partir de la 11 (NOTE_VAGUE, choix de Mathieu) ; ni les vagues refaites, ni les revanches, ni les fuites ;
     une seule note par vague et par joueur (S_.nvNotees), et jamais une vague en dessous de celle ou il en est (deja gagnee). Pas la simu VSA, l'Arene, l'ile,
     le labo, ni les essais de la serie 101 (ils ont deja leur note, 29q-essai-101.js).
   - L'envoi : DAMOCLES/sql/100 (ferme_noter_vague) ; les notes arrivent dans l'onglet admin « Ferme d'Incarnam » du site. En mode test, elles partent
     marquees « test » et ne comptent pas dans les moyennes. Hors ligne, ou si l'envoi rate, la note attend dans le navigateur et repart plus tard :
     le joueur n'est jamais bloque par une coupure.
   - Si une autre fenetre remplace le bilan avant la note (un coffre, par exemple), la note est demandee a part des que plus rien n'est ouvert. */
const NOTE_VAGUE = { depuis: 11, fuite: false, revanches: false, refaites: false, attente: null }; /* (choix de Mathieu le 13/12/2026 : les vagues gagnees ou perdues a partir de la 11, apres le tuto ; ni les vagues refaites, ni les revanches, ni les vagues fuies) */
const NV_FILE = 'ferme-notes-vagues-attente';
const NV_TEINTES = [130, 112, 96, 78, 48, 36, 26, 14, 4, 352]; /* (du vert au rouge, le 5 « correcte » en or) */

/* L'ECHANTILLON DE LA 111 (31/12/2026, « tu laisses en echantillon la vague 111.1 .2 .3 .4 .5 pour que les gens nous donnent leur note », Mathieu) : la, une note par COMBAT, pas une par vague */
const nvCle = (n, num) => (num && typeof echantillonVague === 'function' && echantillonVague(n) ? String(num) : n);
function nvConcerne(c, gagne, fuite) {
  if (!c || c.fin || c.arene || c.raid || c.genre !== 'vague') return false;
  if (typeof es101 === 'function' && es101(c)) return false;
  if (!(c.n >= NOTE_VAGUE.depuis)) return false;
  if (S_.vague && c.n < S_.vague.num) return false; /* (13/12/2026, « le repropose jamais sur une meme vague qui a deja ete gagnee par un joueur », Mathieu : une vague deja passee) */
  { const cm = typeof combatCMde === 'function' ? combatCMde(c) : null; if ((S_.nvNotees || []).includes(nvCle(c.n, cm && cm.num))) return false; } /* (13/12/2026, « histoire de pas demander de noter a chaque vague, meme celle ou on a deja vote et qu'on a fini par gagner », Mathieu : une seule note par vague, perdue ou gagnee ; les 5 combats des vagues 101 a 110 aussi) */
  if (fuite && !NOTE_VAGUE.fuite) return false;
  if (c.rejoueBoss != null && !NOTE_VAGUE.revanches) return false;
  if (c.rejoueVague != null && !NOTE_VAGUE.refaites) return false;
  return true;
}
function nvInfos(c, gagne, fuite) {
  const J = S_.journalVagues, e = Array.isArray(J) ? J[J.length - 1] : null, cm = typeof combatCMde === 'function' ? combatCMde(c) : null;
  const i = { cl: classeDe(), niv: niveau(S_.xp), test: !!MODE_TEST };
  if (e && e.n === c.n) { i.duree = e.duree; i.vie = e.pvMax ? Math.round(100 * e.pvFin / e.pvMax) : null; }
  if (c.rejoueBoss != null) i.revanche = c.difficile ? 'difficile' : 'normale';
  if (c.rejoueVague != null) i.refaite = true;
  if (cm && cm.num) i.combat = cm.num;
  try { i.version = (document.querySelector('meta[name="version-jeu"]') || {}).content || ''; } catch (err) { /* rien */ }
  return { n: c.n, issue: gagne ? 'gagne' : fuite ? 'fuite' : 'perdu', infos: i, journal: e && e.n === c.n ? e : null, note: 0, com: '' };
}
function nvQuoi(a) {
  const i = a.infos; return i.revanche ? 'cette revanche' : i.combat ? 'ce combat' : 'cette vague';
}
function nvBloc(a) {
  const btns = Array.from({ length: 10 }, (x, k) => { const n = k + 1, h = NV_TEINTES[k];
    return '<button class="nv-n' + (a.note === n ? ' choisi' : '') + '" data-nv-note="' + n + '" style="--h:' + h + '" aria-pressed="' + (a.note === n) + '">' + n + '</button>'; }).join('');
  return '<div class="nv-bloc" id="nv-bloc"><div class="nv-titre"><b>Note la difficulté de ' + nvQuoi(a) + '</b><span>pour continuer</span></div>' +
    '<div class="nv-notes">' + btns + '</div>' +
    '<div class="nv-echelle"><span>1 · trop facile</span><span>5 · correcte</span><span>10 · impossible</span></div>' +
    '<textarea id="nv-com" maxlength="600" rows="2" placeholder="Un commentaire ? (facultatif) : un monstre trop fort, un moment injuste, une idée…">' + (a.com || '').replace(/</g, '&lt;') + '</textarea>' +
    '<div class="nv-pied"><small id="nv-msg"></small><button class="btn kamas" data-nv-valider' + (a.note ? '' : ' disabled') + '>Valider ma note</button></div></div>';
}
function nvVerrou(on) {
  const carte = $('carte'); if (!carte) return;
  carte.querySelectorAll('[data-fermer], [data-voir-vagues], [data-voir-ulti]').forEach((b) => { b.classList.toggle('nv-grise', on); b.setAttribute('aria-disabled', String(on)); if (on) b.title = 'Note d’abord la difficulté'; else b.removeAttribute('title'); });
  if (on) $('modale').dataset.aLire = '1'; else delete $('modale').dataset.aLire;
}
function nvPoser(a) { /* le bloc, au-dessus des boutons du bilan */
  const carte = $('carte'); if (!carte || modaleOuverte !== 'vague-fin') return false;
  const pied = carte.querySelector('[data-voir-vagues]'), ligne = pied && pied.parentElement;
  if (ligne && ligne.parentElement === carte) ligne.insertAdjacentHTML('beforebegin', nvBloc(a)); else carte.insertAdjacentHTML('beforeend', nvBloc(a));
  nvVerrou(true); return true;
}
function nvSeul(a) { /* la note demandee a part (le bilan a ete remplace par une autre fenetre) */
  ouvrirModale('note-vague', entete((a.infos.revanche ? 'Revanche' : a.infos.combat ? 'Combat ' + a.infos.combat : 'Vague ' + a.n) + (a.issue === 'gagne' ? ' gagnée' : a.issue === 'fuite' ? ' abandonnée' : ' perdue')) + nvBloc(a));
  nvVerrou(true);
}

/* l'envoi, et la file des notes qui n'ont pas pu partir */
function nvFile() { try { return JSON.parse(localStorage.getItem(NV_FILE) || '[]') || []; } catch (err) { return []; } }
function nvFileEcrire(L) { try { if (L.length) localStorage.setItem(NV_FILE, JSON.stringify(L.slice(-30))); else localStorage.removeItem(NV_FILE); } catch (err) { /* rien */ } }
async function nvEnvoyerUne(x) {
  const jeton = jetonInvite(), jwt = jeton ? null : await jetonSite();
  const h = { apikey: SB_CLE, 'Content-Type': 'application/json' }; if (jwt && !/^membre/.test(jwt)) h.Authorization = 'Bearer ' + jwt;
  const rep = await fetch(NUAGE_URL + 'ferme_noter_vague', { method: 'POST', headers: h, body: JSON.stringify({ p_jeton: jeton, p_vague: x.n, p_issue: x.issue, p_note: x.note, p_commentaire: x.com || null, p_infos: x.infos }) });
  if (!rep.ok) throw new Error('HTTP ' + rep.status); const r = await rep.json(); if (r && r.ok === false && r.erreur === 'trop') return true; /* (trop de notes cette heure-ci : on n'insiste pas) */
  return !!(r && r.ok !== false);
}
async function nvVider() {
  if (!ENLIGNE || nvVider.en) return; nvVider.en = true;
  try { let L = nvFile(); while (L.length) { if (!(await nvEnvoyerUne(L[0]))) break; L = nvFile(); L.shift(); nvFileEcrire(L); } } catch (err) { /* (on reessaie plus tard) */ } finally { nvVider.en = false; }
}
async function nvValider() {
  const a = NOTE_VAGUE.attente; if (!a || !a.note || nvValider.en) return; nvValider.en = true;
  const ta = document.getElementById('nv-com'); a.com = ta ? ta.value.trim().slice(0, 600) : a.com;
  const x = { n: a.n, issue: a.issue, note: a.note, com: a.com, infos: a.infos };
  if (a.journal) { a.journal.noteD = a.note; if (a.com) a.journal.comD = a.com; try { sauver(); } catch (err) { /* rien */ } } /* (dans le journal des vagues aussi) */
  const b = document.querySelector('[data-nv-valider]'); if (b) { b.disabled = true; b.textContent = 'Envoi…'; }
  let parti = false; if (ENLIGNE) { try { parti = await nvEnvoyerUne(x); } catch (err) { parti = false; } }
  if (!parti && ENLIGNE) { const L = nvFile(); L.push(x); nvFileEcrire(L); }
  { const G = Array.isArray(S_.nvNotees) ? S_.nvNotees : (S_.nvNotees = []); const cle = nvCle(x.n, x.infos && x.infos.combat); if (!G.includes(cle)) { G.push(cle); try { sauver(); } catch (err) { /* rien */ } } } /* (une seule note par vague) */
  nvValider.en = false; NOTE_VAGUE.attente = null;
  const bloc = document.getElementById('nv-bloc');
  if (modaleOuverte === 'note-vague') { fermerModale(); toast('Merci pour ta note : ' + x.note + ' sur 10 !'); return; }
  if (bloc) bloc.outerHTML = '<div class="nv-bloc fait"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m6.8 12.4 3.4 3.4 7-7.2" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Merci, noté ' + x.note + ' sur 10 !</b>' + (x.com ? ' Ton commentaire est bien reçu.' : '') + '</span></div>';
  nvVerrou(false);
}

/* le bilan de fin de vague */
{ const finVagueNV = finVague; finVague = function (gagne, fuite) {
    const c = combat; let a = null; try { if (nvConcerne(c, gagne, fuite)) a = nvInfos(c, !!gagne, !!fuite); } catch (err) { a = null; }
    const r = finVagueNV.apply(this, arguments);
    if (a) { try { NOTE_VAGUE.attente = a; if (!nvPoser(a)) setTimeout(nvRedemander, 400); } catch (err) { NOTE_VAGUE.attente = null; } }
    return r; }; }
function nvRedemander() { /* une note en attente et plus rien d'ouvert : on la demande a part */
  const a = NOTE_VAGUE.attente; if (!a || combat || modaleOuverte || (typeof enAccueil !== 'undefined' && enAccueil)) return;
  nvSeul(a);
}
{ const fermerNV = fermerModale; fermerModale = function () { const r = fermerNV.apply(this, arguments); if (NOTE_VAGUE.attente) setTimeout(nvRedemander, 350); return r; }; }

document.addEventListener('click', (e) => {
  if (!NOTE_VAGUE.attente) return;
  const n = e.target.closest('[data-nv-note]');
  if (n) { const a = NOTE_VAGUE.attente; a.note = +n.dataset.nvNote; document.querySelectorAll('#carte [data-nv-note]').forEach((b) => { const ok = b === n; b.classList.toggle('choisi', ok); b.setAttribute('aria-pressed', String(ok)); });
    const v = document.querySelector('[data-nv-valider]'); if (v) v.disabled = false; const m = document.getElementById('nv-msg'); if (m) m.textContent = ''; return; }
  if (e.target.closest('[data-nv-valider]')) { nvValider(); return; }
  const g = e.target.closest('.nv-grise'); if (g) { e.preventDefault(); e.stopImmediatePropagation(); const m = document.getElementById('nv-msg'), bloc = document.getElementById('nv-bloc'); if (m) m.textContent = 'Choisis une note de 1 à 10 pour continuer.'; if (bloc) { bloc.classList.remove('secoue'); void bloc.offsetWidth; bloc.classList.add('secoue'); bloc.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
}, true);
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'nv-com' && NOTE_VAGUE.attente) NOTE_VAGUE.attente.com = e.target.value; });

setTimeout(nvVider, 8000); /* (les notes restees en attente d'une partie precedente) */
