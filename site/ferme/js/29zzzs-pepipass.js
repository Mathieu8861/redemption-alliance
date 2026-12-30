'use strict';
/* LES POTIONS, LE PEPIPASS ET LES PEPITES (22/12/2026, « dans la boutique ajoute une potion de changement de couleur, potion de changement de classe et de nom, et le pass
   qu'on appellera Pepipass : des boosts de base, droit de refaire 2 fois par jour l'arene et les boss d'evenement, recharge ta vie 2 fois plus vite, pousse des cultures 20 %
   plus rapide et +50 de prospection et de sagesse, a renouveler tous les mois », puis « on peut acheter des pepites en euros, pour le moment ce sera fake », Mathieu).
   - le Pepipass : l'ancien pass de 30 jours (29zzzj, il garde le coffre commun), avec les boosts de PEPI ;
   - les potions : au compte (S_.ogr.potions), bues par le perso en cours ;
   - les packs en euros : FAUX ACHAT, rien n'est debite, aucun paiement n'est branche : le bouton donne les pepites tout de suite, sur le compte de Mathieu.
   Tout est sous passIci() : son compte seulement. */
const PEPI = { entrees: 2, vie: 2, pousse: 1.2, stat: 50, part: null }; /* (part : la part d'une absence couverte par le pass, le temps du rattrapage) */
const pepiActif = () => passIci() && passActif();
const pepiPart = () => (PEPI.part != null ? PEPI.part : pepiActif() ? 1 : 0);
{ const fsP = fermeSansToi; fermeSansToi = function () { /* l'absence : seule la part ou le pass courait pousse plus vite (le pass a pu finir pendant ce temps) */
    try { const a = S_.vuReel || 0, b = secReel(); PEPI.part = !passIci() || !S_.ogr ? 0 : a && b > a ? Math.max(0, Math.min(1, ((S_.ogr.fin || 0) - a) / (b - a))) : passActif() ? 1 : 0; } catch (e) { PEPI.part = null; }
    try { return fsP.apply(this, arguments); } finally { PEPI.part = null; } }; }
{ const caracsP = caracs; caracs = function () { const t = caracsP.apply(this, arguments); try { if (t && pepiActif()) { t.sagesse += PEPI.stat; t.prospection += PEPI.stat; } } catch (e) { /* rien */ } return t; }; }

/* ---------- les potions ---------- */
const POTIONS_PP = {
  couleur: { nom: 'Potion de couleur', pep: 60, quoi: 'Change les couleurs de ton perso', mot: 'Cheveux verts, tunique rose… je ne juge pas. Je vends.' },
  nom: { nom: 'Potion de nom', pep: 100, quoi: 'Donne un nouveau nom à ton perso', mot: 'Un nouveau nom, et plus aucune dette au Casino. Enfin, presque.' },
  classe: { nom: 'Potion de classe', pep: 300, quoi: 'Change la classe de ton perso', mot: 'Tu t\'endors Cra, tu te réveilles Iop. Le mal de tête est compris.' } };
const ppStock = (k) => (ogr().potions || {})[k] || 0;
const ppMultiple = () => typeof MULTI !== 'undefined' && !!MULTI.role;
function ppPeutBoire() {
  if (typeof combat !== 'undefined' && combat) { toast('Finis ton combat avant de boire une potion.', 'alerte'); return false; }
  if (ppMultiple() || !(lieu === 'ferme' || lieu === 'dedans')) { toast('Bois ta potion sur ta ferme.', 'alerte'); return false; } return true;
}
function ppBue(k) { const P = (ogr().potions = ogr().potions || {}); P[k] = Math.max(0, (P[k] || 0) - 1); if (!P[k]) delete P[k]; }
function ppBoire(k) {
  if (!passIci() || !ppStock(k) || !ppPeutBoire()) return;
  if (k === 'couleur') { if (!COULEURS_PERSO.fiches.includes(cpNom(S_.perso.classe, S_.perso.sexe))) { toast('Les couleurs de cette classe ne se changent pas encore : garde ta potion.', 'alerte'); return; } CP.potion = true; cpOuvrirChangement(); return; }
  PP_CHOIX.nom = ''; PP_CHOIX.classe = null; PP_CHOIX.sexe = sexeDe(); PP_CHOIX.sur = false; if (k === 'nom') ppFenetreNom(); else ppFenetreClasse();
}
const PP_CHOIX = { nom: '', classe: null, sexe: 'm', sur: false };
const ppTete = (t) => '<header class="ec-haut"><h2 class="ec-enseigne">' + t + '</h2><button type="button" class="ec-fermer" data-pp="boutique" aria-label="Retour à la boutique">✕</button></header>';
function ppOuvrir(nom, html) { ouvrirModale(nom, '<div class="ec-auvent" aria-hidden="true"></div>' + html); const c = $('carte'); c.classList.remove('grange', 'large'); c.classList.add('echoppe', 'pp-carte'); }
const ppNomPropre = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
function ppFenetreNom() {
  const vieux = S_.perso.nom || 'ton perso', n = ppNomPropre(PP_CHOIX.nom);
  ppOuvrir('potion-nom', ppTete('Potion de nom') + '<div class="pp-corps"><img class="pp-fiole" src="assets/icones/potion-nom.webp" alt="">' + (PP_CHOIX.sur
    ? '<p class="pp-question"><b>' + echapper(vieux) + '</b> devient <b>' + echapper(n) + '</b> ?</p><p class="pp-note">La potion sera bue. Pour changer encore, il en faudra une autre.</p><div class="pp-boutons"><button type="button" class="ec-acheter" data-pp="nom-oui">Oui, je bois</button><button type="button" class="pp-non" data-pp="nom-retour">Non, attends</button></div>'
    : '<label class="pp-question" for="pp-nom">Le nouveau nom de ' + echapper(vieux) + '</label><input id="pp-nom" class="pp-champ" maxlength="16" autocomplete="off" spellcheck="false" value="' + echapper(PP_CHOIX.nom) + '" placeholder="2 à 16 lettres"><p class="pp-note">Ton niveau, ta ferme et tes pièces ne changent pas.</p><div class="pp-boutons"><button type="button" class="ec-acheter" data-pp="nom">Choisir ce nom</button></div>') + '</div>');
  const i = document.getElementById('pp-nom'); if (i) { i.addEventListener('input', () => { PP_CHOIX.nom = i.value; }); i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') ppClic('nom'); }); if (!matchMedia('(pointer: coarse)').matches) i.focus(); }
}
function ppRenommer(n) { /* les pieces rangees au coffre commun par ce perso restent a lui */
  const vieux = S_.perso.nom || ''; ogr().coffre.objets.forEach((it) => { if (it.par === empCoffre() && it.de === vieux) it.de = n; }); S_.perso.nom = n; }

/* ---------- changer de classe : l'arme suit, avec son jet, son eveil et ses cristaux ---------- */
const ppClasses = () => CLASSES.filter((c) => !c.essai || CLASSES_DESSIN_ICI || c.id === classeDe());
function ppCleArme(k, de, vers) { /* « arme-arc-moon-rare~4f » -> « arme-epee-moon-rare~4f », « leg-wa-arc » -> « leg-wa-epee » ; null si ce n'est pas une arme de cette classe */
  const m = /^(arme-)([a-z]+)(-.+)$/.exec(k) || /^(leg-[^~]+?-)([a-z]+)((?:-rare)?(?:~.*)?)$/.exec(k); if (!m || m[2] !== de) return null; const n = m[1] + vers + m[3]; return OBJETS[baseObjet(n)] ? n : null; }
function ppConvertirArmes(de, vers) { /* partout dans la partie (sac, tenue, ensembles, jets, eveils, cristaux...), sauf les autres parties et ce qui est au compte */
  const marche = (o) => { Object.keys(o).forEach((k) => { if (o === S_ && (k === 'parties' || k === 'ogr' || k === 'boostT')) return; let v = o[k];
    if (typeof v === 'string') { const n = ppCleArme(v, de, vers); if (n) o[k] = n; } else if (v && typeof v === 'object') marche(v);
    if (!Array.isArray(o)) { const n = ppCleArme(k, de, vers); if (n) { v = o[k]; delete o[k]; o[n] = typeof v === 'number' && typeof o[n] === 'number' ? o[n] + v : v; } } }); };
  marche(S_); }
function ppChangerClasse(cl, sexe) {
  const avant = classeDe(), C = CLASSES.find((c) => c.id === cl); if (!C || !ARMES[cl] || !ARMES[avant]) return false; const vie = statsPerso().pvMax, pv = S_.pv;
  if (cl !== avant) ppConvertirArmes(ARMES[avant][0], ARMES[cl][0]);
  if (window.apVouloir) apVouloir(cl); /* (avant tout : le perso refait de l'ancienne classe ne reprend pas la main, 29zzw) */
  S_.perso.classe = cl; if (sexe === 'f') S_.perso.sexe = 'f'; else delete S_.perso.sexe; if (cl === 'iop' && sexe !== 'f') S_.perso.look = 'classique'; else delete S_.perso.look;
  delete S_.perso.couleurs; delete S_.perso.couleursFaites; /* (une autre silhouette : ses couleurs se choisissent de nouveau, sans potion) */
  if (pv != null) { const m = statsPerso().pvMax; S_.pv = Math.max(1, Math.min(m, Math.round(pv * m / vie))); S_.pvMaxVu = m; } persoSel = null; return true;
}
function ppFenetreClasse() {
  const s = PP_CHOIX.sexe, ici = classeDe(), cl = PP_CHOIX.classe, C = cl && CLASSES.find((c) => c.id === cl), nom = S_.perso.nom || 'Ton perso';
  if (PP_CHOIX.sur && C) { ppOuvrir('potion-classe', ppTete('Potion de classe') + '<div class="pp-corps"><div class="pp-passage"><img src="' + cc2Portrait(ici, sexeDe()) + '" alt=""><i>➜</i><img src="' + cc2Portrait(cl, s) + '" alt=""></div><p class="pp-question"><b>' + echapper(nom) + '</b> devient <b>' + C.nom + '</b> ?</p>' +
      '<ul class="pp-liste"><li>Il garde son niveau, sa ferme, ses pièces et leurs jets.</li><li>' + (cl === ici ? 'Son arme ne change pas.' : 'Ses armes deviennent celles de la classe : ' + ARMES[cl][1].toLowerCase() + '.') + '</li><li>Ses couleurs se choisissent de nouveau, sans potion.</li></ul><div class="pp-boutons"><button type="button" class="ec-acheter" data-pp="classe-oui">Oui, je bois</button><button type="button" class="pp-non" data-pp="classe-retour">Non, attends</button></div></div>'); return; }
  ppOuvrir('potion-classe', ppTete('Potion de classe') + '<div class="pp-corps"><div class="pp-sexes" role="group" aria-label="Version de ton perso">' + [['m', 'Masculin'], ['f', 'Féminin']].map(([k, t]) => '<button type="button" data-pp-sexe="' + k + '" aria-pressed="' + (s === k) + '">' + t + '</button>').join('') + '</div><div class="pp-classes">' +
    ppClasses().map((c) => { const la = c.id === ici && s === sexeDe(); return '<button type="button" class="pp-classe' + (cl === c.id ? ' choisi' : '') + '" data-pp-classe="' + c.id + '" aria-pressed="' + (cl === c.id) + '"' + (la ? ' disabled' : '') + '><span><img src="' + cc2Portrait(c.id, s) + '" alt=""></span><b>' + c.nom + '</b><small>' + (la ? 'ta classe actuelle' : (c.lignes || [''])[0]) + '</small></button>'; }).join('') +
    '</div><div class="pp-boutons"><button type="button" class="ec-acheter" data-pp="classe"' + (C && !(cl === ici && s === sexeDe()) ? '' : ' disabled') + '>' + (C ? 'Devenir ' + C.nom : 'Choisis une classe') + '</button></div></div>');
}

/* ---------- les packs de pepites (FAUX ACHAT : aucun paiement) ---------- */
const PP_PACKS = { bourse: { nom: 'Bourse de pépites', n: 200, eur: '1,99 €', mot: 'De quoi goûter. On revient toujours.' }, seau: { nom: 'Seau de pépites', n: 550, eur: '4,99 €', mot: 'Je les ai comptées deux fois. Pour le plaisir.' },
  coffre: { nom: 'Coffre de pépites', n: 1200, eur: '9,99 €', mot: 'Regarde comme elles brillent… Prends-les avant que je change d\'avis.' }, chariot: { nom: 'Chariot de pépites', n: 2600, eur: '19,99 €', mot: 'Tout un chariot ! Je leur dis au revoir une par une.' } };
/* PAS ENCORE EN VENTE (30/12/2026, « n'importe qui peut cliquer sur acheter des pepites et les recupere direct ... pour le moment bloque », Mathieu) : l'achat d'essai donnait les pepites sans rien payer, et la boutique
   n'est plus sur son seul compte. PP_ACHAT reste a false tant qu'un vrai paiement, verifie par le serveur, n'est pas branche : jamais de credit decide par la page */
const PP_ACHAT = false;
/* « Retire-les » (30/12/2026, Mathieu, a « je retire a dinomight-kight ses 2 600 pepites gratuites ? ») : les packs pris sans payer sont repris, sur son compte seulement ; o.packs est efface, donc jamais deux fois, et le solde ne passe pas sous zero */
function retirerPacksEssai() {
  if (PP_ACHAT || !S_ || !S_.ogr || !S_.ogr.packs) return; const o = ogr(), t = Object.keys(o.packs).reduce((s, k) => s + (PP_PACKS[k] ? PP_PACKS[k].n * (o.packs[k] || 0) : 0), 0), n = Math.min(o.n, t); delete o.packs; if (!(n > 0)) { sauver(); return; }
  o.n -= n; o.journal.unshift({ t: secReel(), n: -n, pourquoi: 'packs d\'essai repris' }); o.journal.length = Math.min(o.journal.length, 20); sauver(); toast('Les packs de pépites pris à l\'essai ont été repris : -' + fmt(n) + ' pépites.', 'alerte'); if (modaleOuverte === 'boutique') ouvrirBoutique();
}
function ppPack(k) { const P = PP_PACKS[k], o = ogr(); if (!P || !passIci()) return; if (!PP_ACHAT) { toast('Les packs de pépites ne sont pas encore en vente.', 'alerte'); return; } o.n += P.n; (o.packs = o.packs || {})[k] = (o.packs[k] || 0) + 1; o.journal.unshift({ t: secReel(), n: P.n, pourquoi: P.nom.toLowerCase() + ' (essai)' }); o.journal.length = Math.min(o.journal.length, 20); sauver(); son('kamas'); toast('+' + fmt(P.n) + ' pépites d\'or. Achat d\'essai : rien n\'est débité.', 'or'); ouvrirBoutique(); }

/* ---------- les trois nouveaux rayons de l'echoppe (29zzzr) ---------- */
const ppManque = (n) => '<div class="ec-manque"><span>Il te manque <b>' + fmt(n - ogr().n) + '</b> ' + PEPITE + '</span><i><u style="width:' + Math.max(3, Math.min(100, ogr().n / n * 100)) + '%"></u></i><button type="button" class="ec-lien" data-bt-onglet="pepites">Comment en gagner ?</button></div>';
const ppAcheter = (cle, mot, prix) => (ogr().n >= prix ? '<button type="button" class="ec-acheter" data-pp="' + cle + '">' + mot + '<span>' + prix + ' ' + PEPITE + '</span></button>' : ppManque(prix));
const ppJusque = () => new Date(ogr().fin * 1000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');
const PEPI_LISTE = [['ile-arene.png', '2 par jour', 'Arène et Arène de Noël'], ['pot-petit.png', 'Vie ×2', 'elle remonte deux fois plus vite'], ['ble.png', '+20 %', 'de vitesse de pousse'], ['bon-xp.png', '+50 Sagesse', 'plus d\'XP en combat'], ['bon-prospection.png', '+50 Prosp.', 'plus de butin'], ['coffre-legendaire.png', 'Coffre commun', 'à tous tes persos']];
const ECH_PLUS = {
  potions: { defaut: 'couleur', art: (k) => { const P = POTIONS_PP[k]; return { k, nom: P.nom, ico: 'assets/icones/potion-' + k + '.webp', pep: P.pep, a: ppStock(k), quoi: P.quoi }; }, mot: (k) => POTIONS_PP[k].mot,
    etageres: () => echRayon('potions', 'Potions de Pépito', Object.keys(POTIONS_PP), 'une gorgée suffit') + '<ul class="pp-liste pp-regles"><li>Une potion achetée attend dans ta réserve : tu la bois quand tu veux, avec le perso de ton choix.</li><li>Elle est bue seulement quand tu valides ton choix. Tu changes d\'avis ? Tu la gardes.</li></ul>',
    action: (k) => { const P = POTIONS_PP[k], n = ppStock(k); return '<b class="ec-nom">' + P.nom + '</b><small>' + P.quoi + (n ? ', tu en as ' + n : '') + '</small>' + (n ? '<button type="button" class="ec-acheter porter" data-pp="boire-' + k + '">La boire</button>' + (ogr().n >= P.pep ? '<button type="button" class="ec-lien" data-pp="potion-' + k + '">En acheter une autre : ' + P.pep + ' ' + PEPITE + '</button>' : '') : ppAcheter('potion-' + k, 'Acheter', P.pep)); } },
  passes: { defaut: 'pepipass', art: (k) => (k === 'pepipass' ? { k, nom: 'Pépipass', ico: 'assets/icones/pepipass.webp', pep: PASS.prix, a: passActif() ? ogr().fin : 0 } : { k, nom: 'Passe de combat', ico: 'assets/icones/passe-combat.webp', pep: PDC.prix, a: pdcEtat() && pdcEtat().prem ? 1 : 0 }),
    mot: (k) => (k === 'pepipass' ? 'Mon pass à moi. Avec mon nom dessus. Je suis très fier.' : 'Une liste de choses à faire, des récompenses au bout. Au travail !'),
    etageres: () => { const s = ECH.sel.passes, on = passActif(), E = pdcEtat(), N = E ? pdcNiveau(E) : 0;
      return '<button type="button" class="pp-ticket' + (s === 'pepipass' ? ' choisi' : '') + '" data-ec="pepipass" aria-pressed="' + (s === 'pepipass') + '"><span class="pp-t-haut"><img src="assets/icones/pepipass.webp" alt=""><span><b>Pépipass</b><small>' + (on ? 'Actif jusqu\'au ' + ppJusque() : 'Un mois de boosts pour tous tes persos') + '</small></span><span class="ec-prix">' + (on ? 'actif' : PASS.prix + ' ' + PEPITE) + '</span></span><span class="pp-boosts">' + PEPI_LISTE.map(([i, a, b]) => '<span><img src="assets/icones/' + i + '" alt=""><b>' + a + '</b><small>' + b + '</small></span>').join('') + '</span></button>' +
        '<button type="button" class="pp-ticket rouge' + (s === 'combat' ? ' choisi' : '') + '" data-ec="combat" aria-pressed="' + (s === 'combat') + '"><span class="pp-t-haut"><img src="assets/icones/passe-combat.webp" alt=""><span><b>Passe de combat</b><small>' + (E ? pdcTheme(E).nom + ' : niveau ' + N + ' sur ' + PDC.niveaux : '') + '</small></span><span class="ec-prix">' + (E && E.prem ? 'premium' : PDC.prix + ' ' + PEPITE) + '</span></span><span class="pp-t-barre"><i style="width:' + (E ? Math.min(100, E.pts / (PDC.niveaux * PDC.pas) * 100) : 0) + '%"></i></span><span class="pp-boosts">' + [['pepite.webp', '+' + PDC_PREMIUM.reduce((t, R) => t + (R[0] === 'pep' ? R[1] : 0), 0) + ' pépites', 'rendues par la ligne premium'], [pdcCoffre('epique') + '.png', '3 coffres épiques', 'sur la ligne premium'], [pdcCoffre('legendaire') + '.png', 'Coffre légendaire', 'premium, au niveau ' + PDC.niveaux]].map(([i, a, b]) => '<span><img src="assets/icones/' + i + '" alt=""><b>' + a + '</b><small>' + b + '</small></span>').join('') + '</span><span class="pp-t-note">Des missions chaque jour et chaque semaine, des points, ' + PDC.niveaux + ' niveaux de récompenses. La ligne gratuite est pour tout le monde, la ligne premium s\'achète pour la semaine.</span></button>'; },
    action: (k) => { if (k === 'pepipass') { const on = passActif(); return '<b class="ec-nom">Pépipass</b><small>' + (on ? 'Actif jusqu\'au ' + ppJusque() : PASS.jours + ' jours, pour tous tes persos') + '</small>' + (ogr().n >= PASS.prix ? '<button type="button" class="ec-acheter" data-cc-pass>' + (on ? 'Prolonger' : 'Acheter') + '<span>' + PASS.prix + ' ' + PEPITE + '</span></button>' : ppManque(PASS.prix)); }
      const E = pdcEtat(); return '<b class="ec-nom">Passe de combat</b><small>' + (E && E.prem ? 'Premium actif jusqu\'à vendredi soir' : 'La ligne premium, jusqu\'à vendredi soir') + '</small>' + (E && E.prem ? '<button type="button" class="ec-acheter porter" data-pp="passe">Ouvrir le passe</button>' : ppAcheter('premium', 'Acheter', PDC.prix) + '<button type="button" class="ec-lien" data-pp="passe">Voir le passe</button>'); } },
  pepites: { defaut: 'seau', art: (k) => { const P = PP_PACKS[k]; return { k, nom: fmt(P.n) + ' pépites', ico: 'assets/icones/pack-' + k + '.webp', eur: P.eur, a: 0, achats: (ogr().packs || {})[k] || 0 }; }, mot: (k) => (PP_ACHAT ? PP_PACKS[k].mot : 'Celles-là, je ne les vends pas encore. Tu peux en gagner en jouant !'),
    etageres: () => { const G = PASS.gains, J = ogr().journal, E = pdcEtat(), T2 = [['passe-combat.webp', E ? '+' + E.S.reduce((t, m) => t + (m.o || 0), 0) : '', 'La liste de la semaine', 'passe de combat, gratuit'], ['opt-objectifs.png', '+' + G.defis, 'Les 3 défis du jour', 'chaque jour'], ['ile-labo.png', '+' + G.labo, 'Le Docteur battu', G.laboMax + ' fois par semaine'], ['ile-boss.png', '+' + G.ilePalier[0] + ' à ' + G.ilePalier[G.ilePalier.length - 1], 'Un palier de l\'alliance', 'île des boss, chaque semaine'], ['coffre-epique.png', '+' + G.podium.join(', '), 'Une place sur le podium', 'île des boss'], ['hud-niveau.png', '+' + G.succes[50], 'Un perso au niveau 50, 80, 100', 'à chaque fois']];
      return echRayon('pepites', 'Packs de pépites', Object.keys(PP_PACKS), PP_ACHAT ? 'achat d\'essai, rien n\'est débité' : 'pas encore en vente') + '<h3 class="ec-planche"><span>En gagner en jouant</span></h3><div class="ec-gains trois">' + T2.map(([i, n, a, b]) => '<' + (i.startsWith('passe') ? 'button type="button" data-pp="passe"' : 'div') + ' class="ec-gain"><img src="assets/icones/' + i + '" alt=""><b>' + n + ' ' + PEPITE + '</b><span>' + a + '</span><small>' + b + '</small></' + (i.startsWith('passe') ? 'button' : 'div') + '>').join('') + '</div>' +
        (J.length ? '<h3 class="ec-planche"><span>Derniers mouvements</span></h3><ul class="ec-journal">' + J.slice(0, 6).map((j) => '<li><span>' + j.pourquoi.charAt(0).toUpperCase() + j.pourquoi.slice(1) + '</span><b class="' + (j.n > 0 ? 'plus' : 'moins') + '">' + (j.n > 0 ? '+' : '') + fmt(j.n) + ' ' + PEPITE + '</b></li>').join('') + '</ul>' : ''); },
    action: (k) => { const P = PP_PACKS[k]; return '<b class="ec-nom">' + P.nom + '</b><small>' + fmt(P.n) + ' pépites d\'or. ' + (PP_ACHAT ? 'Achat d\'essai : rien n\'est débité.' : 'Pas encore en vente.') + '</small><button type="button" class="ec-acheter" data-pp="pack-' + k + '"' + (PP_ACHAT ? '' : ' disabled') + '>' + (PP_ACHAT ? 'Acheter' : 'Bientôt') + '<span>' + P.eur + '</span></button>'; } } };
ONGLETS_BOUT.splice(0, ONGLETS_BOUT.length, ['skins', 'Skins'], ['decos', 'Décos'], ['potions', 'Potions'], ['passes', 'Passes'], ['pepites', 'Pépites']);
Object.assign(ECH_ICO, { potions: 'assets/icones/potion-classe.webp', passes: 'assets/icones/passe-combat.webp', pepites: 'assets/icones/pepite.webp' });

/* ---------- les clics ---------- */
function ppClic(a) {
  const [q, k] = a.split('-');
  if (q === 'boutique') { ouvrirBoutique(); return; }
  if (q === 'potion') { const P = POTIONS_PP[k]; if (!P || !payerPepito(0, P.pep, P.nom.toLowerCase())) return; (ogr().potions = ogr().potions || {})[k] = ppStock(k) + 1; sauver(); son('kamas'); toast(P.nom + ' : dans ta réserve. Bois-la quand tu veux.', 'or'); ouvrirBoutique(); return; }
  if (q === 'boire') { ppBoire(k); return; }
  if (q === 'pack') { ppPack(k); return; }
  if (q === 'premium') { pdcPremium(); return; }
  if (q === 'passe') { ouvrirPasseCombat(); return; }
  if (q === 'nom') { if (k === 'retour') { PP_CHOIX.sur = false; ppFenetreNom(); return; } const n = ppNomPropre(PP_CHOIX.nom); if (n.length < 2) { toast('Il faut un nom de 2 lettres au moins.', 'alerte'); const i = document.getElementById('pp-nom'); if (i) i.focus(); return; } if (n === S_.perso.nom) { toast('C\'est déjà son nom.', 'alerte'); return; }
    if (k !== 'oui') { PP_CHOIX.sur = true; ppFenetreNom(); return; } if (!ppStock('nom') || !ppPeutBoire()) return; ppRenommer(n); ppBue('nom'); sauver(); rendreHaut(); son('niveau'); confettis(40); toast('Ton perso s\'appelle maintenant ' + n + '.', 'or'); ouvrirBoutique(); return; }
  if (q === 'classe') { if (k === 'retour') { PP_CHOIX.sur = false; ppFenetreClasse(); return; } if (!PP_CHOIX.classe) return; if (k !== 'oui') { PP_CHOIX.sur = true; ppFenetreClasse(); return; } if (!ppStock('classe') || !ppPeutBoire()) return;
    if (!ppChangerClasse(PP_CHOIX.classe, PP_CHOIX.sexe)) return; ppBue('classe'); sauver(); rafraichirTenue(); rendreHaut(); son('niveau'); confettis(60); toast((S_.perso.nom || 'Ton perso') + ' est maintenant ' + CLASSES.find((c) => c.id === classeDe()).nom + '. Ses touches et ses sorts sont dans ta fiche.', 'or'); ouvrirBoutique(); }
}
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-pp],[data-pp-sexe],[data-pp-classe]') : null; if (!b || b.disabled || !passIci()) return; e.stopPropagation(); son('clic');
  if (b.dataset.ppSexe) { PP_CHOIX.sexe = b.dataset.ppSexe; if (PP_CHOIX.classe === classeDe() && PP_CHOIX.sexe === sexeDe()) PP_CHOIX.classe = null; ppFenetreClasse(); return; } if (b.dataset.ppClasse) { PP_CHOIX.classe = b.dataset.ppClasse; ppFenetreClasse(); return; } ppClic(b.dataset.pp); });
{ const om = ouvrirModale; ouvrirModale = function (nom) { if (nom !== 'potion-nom' && nom !== 'potion-classe') $('carte').classList.remove('pp-carte'); return om.apply(this, arguments); }; }
{ const fm = fermerModale; fermerModale = function () { $('carte').classList.remove('pp-carte'); return fm.apply(this, arguments); }; }
