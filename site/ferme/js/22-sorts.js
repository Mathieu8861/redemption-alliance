'use strict';
/* ---------- l'ulti : en plus de l'attaque et du sort, un des trois au choix, a partir du niveau 5, pour de bon ----------
   gel : petits degats en zone, les monstres touches sont ralentis 5 s (ils marchent et frappent moins vite) ;
   zone : 3 fois les degats a tous les monstres autour de la cible ; coup fatal : 8 fois les degats, sur la cible seule. */
const NIV_ULTI = 5, RECHARGE_ULTI = 20, RECHARGE_ULTI_IOP = 24; /* (06/11/2026 : la Tempete de lames du Iop se recharge en 24 s, « un petit nerf », Mathieu) */
const rechargeUlti = () => (typeof classeDe === 'function' && classeDe() === 'iop' ? RECHARGE_ULTI_IOP : RECHARGE_ULTI);
const ULTIS = {
  gel: { nom: { iop: 'Épée de givre', cra: 'Flèche glacée', osa: 'Fouet de givre' }, genre: 'Gel', teinte: '#5fb4ef', desc: 'Petits dégâts autour de la cible, et tous les monstres touchés sont ralentis pendant 5 s : ils marchent bien plus lentement et frappent deux fois moins vite.', chiffres: (d) => [d + ' dégâts en zone', 'ralentit 5 s'] },
  zone: { nom: { iop: 'Tempête de lames', cra: 'Flèches enflammées', osa: 'Ruée du troupeau' }, genre: 'Zone', teinte: '#ee8a34', desc: 'Frappe tous les monstres autour de la cible, trois fois plus fort que ton attaque.', chiffres: (d) => [3 * d + ' dégâts à chacun', 'tout autour de la cible'] },
  mono: { nom: { iop: 'Colère de Iop', cra: 'Flèche fatale', osa: 'Morsure du Dragoeuf' }, genre: 'Coup fatal', teinte: '#d9443a', get desc() { return 'Un seul monstre, mais ' + (multMonoIci() === 6 ? 'six' : 'cinq') + ' fois ton attaque : de quoi entamer sérieusement un boss.'; }, chiffres: (d) => [multMonoIci() * d + ' dégâts', 'une seule cible'] }
};
const nomUlti = (id) => ULTIS[id].nom[classeDe()], teinteUlti = (id) => (id === 'gel' && classeDe() === 'sacri' ? '#d8384a' : id === 'gel' && classeDe() === 'enu' ? '#d9921a' : ULTIS[id].teinte), genreUlti = (id) => (id === 'gel' && /^(sacri|enu)$/.test(classeDe()) ? 'Ralentit' : ULTIS[id].genre); /* (le Sang fige du Sacrieur n'a rien de glace, 24/12/2026) */
const descUlti = (id) => (classeDe() === 'sacri' && window.DESC_ULTIS_SACRI && DESC_ULTIS_SACRI[id] ? DESC_ULTIS_SACRI[id] /* (le Sacrieur a l'essai, 29zzzzi-sacrieur.js) */ : classeDe() === 'roub' && window.DESC_ULTIS_ROUB && DESC_ULTIS_ROUB[id] ? DESC_ULTIS_ROUB[id] /* (le Roublard a l'essai, 29zzv-roublard.js) */ : classeDe() === 'enu' && window.DESC_ULTIS_ENU && DESC_ULTIS_ENU[id] ? DESC_ULTIS_ENU[id] /* (l'Enutrof a l'essai, 29zzvb-enutrof.js) */ : id === 'gel' && classeDe() === 'iop' ? ((typeof descGivreIopRef === 'function' && descGivreIopRef()) || 'Le sol gèle tout autour de lui dès que tu appuies, sans visée : petits dégâts à tous les monstres à ' + String(RAYON_GIVRE_IOP / S).replace('.', ',') + ' case de lui, ralentis pendant 5 s : ils marchent bien plus lentement et frappent deux fois moins vite.') /* (07/12/2026 : l'Epee de givre en aura, en mode test, 29zzn-glace-classes.js) */ : id === 'zone' && classeDe() === 'iop' ? 'Il tournoie sur place dès que tu appuies, sans visée, ' + DUREE_TEMPETE + ' s épée tendue : ' + COUPS_TEMPETE + ' coups sur tous les monstres autour de lui, trois fois son attaque en tout. Tu peux le déplacer pendant qu\'il tournoie.' : ULTIS[id].desc) +
  (classeDe() === 'iop' ? ' En la lançant, il devient invincible ' + String(INVINCIBLE_IOP).replace('.', ',') + ' s, puis il court ' + Math.round(ELAN_IOP * 100) + ' % plus vite pendant ' + DUREE_ELAN_IOP + ' s.' : ''); /* (l'invincibilite du Iop, 30/10/2026) */ /* (la Tempete de lames du Iop n'est pas l'effet de zone commun) */
/* « faut revoir l'esthetisme des sorts sur Osa et Iop, ca affiche les memes icones que Cra » (Mathieu, 11/10/2026) : chaque classe a ses icones
   (generer-ultis.html) ; celles du Cra gardent leur nom d'origine */
/* les icones 3D des ultis, une par classe, dans le style des sorts (23/10/2026) ; les autres Iop ont les leurs, avec leur tete
   (23/10/2026, « refait les icones des autres iops quand y'a besoin, genre l'ulti », Mathieu) */
const ULTIS_PAR_LOOK = new Set([]); /* (les modeles qui ont leurs icones : 'iop-berserker-a', 'iop-berserker-b', 'iop-berserker-c', 'feminin-iop' une fois faites) */
const srcUlti = (id) => { if (classeDe() === 'enu' || classeDe() === 'sacri') return 'assets/icones/ulti3d-' + id + '-' + classeDe() + '.png?v=' + VERSION_MODELES; if (classeDe() === 'roub') return 'assets/icones/ulti3d-' + id + '-roub.png?v=' + VERSION_MODELES + V_ICONES_3D; /* (le Roublard, a l'essai en local, 29zzv-roublard.js) */ const m = modeleDe(classeDe(), S_.perso.look); return 'assets/icones/ulti3d-' + id + '-' + (ULTIS_PAR_LOOK.has(m) ? m : classeDe()) + '.png?v=' + VERSION_MODELES + V_ICONES_3D; };
/* LES ULTIS AU CHOIX POUR LES TESTS (23/10/2026, « sur mon truc a moi, Rorschach, laisse-moi la possibilite de changer d'ultimate comme je veux, pour faire
   des tests », Mathieu) : le compte de Mathieu change d'ulti quand il veut, sans confirmation ; pour tous les autres, le choix reste definitif */
const TESTEURS_ULTI = ['9a67160a-0234-46dc-aeb3-f52e3d03408b']; /* (son compte de ferme, le meme que l'ancien acces libre de l'ile) */
const compteMoi = () => !!(enLigneSv.compte && TESTEURS_ULTI.includes(enLigneSv.compte)); /* (le compte de Mathieu, lui seul : il peut ouvrir le mode test, estAdmin ; ses cadeaux, « Mon lien ») */
const compteAvant = () => compteMoi() || !!(enLigneSv.compte && COMPTES_AVANT.includes(enLigneSv.compte)); /* (ceux qui essaient avant les autres : les emplacements de perso en plus, 30-boucle.js) */
/* LES DEUX NOUVEAUX DONJONS (31/12/2026, « tu bloques les deux nouveaux dj sauf a moi sur ma partie, tu mets arrive bientot », Mathieu) : le Repaire du Splinterat et l'archipel d'ambre ; leurs cartes
   disent « Arrive bientot », aucun depart (seul, en groupe, reprise), pas de bouche d'egout, pas de rubrique au bestiaire tant qu'on n'y a rien croise. Pour les ouvrir a tous : DONJONS_BIENTOT = false */
const DONJONS_BIENTOT = SORTIE_NEUF, donjonsNeufsIci = () => !DONJONS_BIENTOT || compteMoi() || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST), donjonBientot = () => { if (donjonsNeufsIci()) return false; toast('Ce donjon arrive bientôt.', 'or'); return true; };
const compteTest = () => SORTIE_NEUF || compteAvant(); /* (31/12/2026 : le contenu a l'essai est sorti pour tous, SORTIE_NEUF, 02-donnees.js) */ /* (29/12/2026 : les comptes qui ont le contenu pas encore sorti, Mathieu et Mirabelle, 02-donnees.js) */
const ultiLibre = () => compteTest() && typeof MODE_TEST !== 'undefined' && !!MODE_TEST; /* (23/11/2026, « mets-moi comme les joueurs classiques, juste moi j'ai le mode dev », Mathieu : ulti libre, essais de l'ile sans limite, tests du patron du Casino, seulement dans le mode test ; hors mode test, son compte joue comme les autres) */
/* CHANGER D'ULTI (08/11/2026, « a partir du niveau 90, on peut laisser les gens changer leur ultimate s'ils veulent, en echange de 1 M de kamas ; a cote du bouton
   Voir, changer d'ulti pour 1 M de kamas », Mathieu) : niveau 90 et un ulti deja pris ; on choisit l'un des deux autres, on confirme, 1 000 000 de kamas partent */
/* (09/11/2026, « le 1 M de kamas pour changer de sort : en fait tu peux acheter le sort, et swap apres si t'en as envie », Mathieu) : le million achete l'ulti pour
   toujours (S_.ultisAchetes) ; on passe ensuite gratuitement d'un ulti possede a l'autre, hors combat. Le premier choisi est possede d'office */
/* (24/11/2026, d'abord « donne les 3 sorts aux gens, en vrai osef des 1 M », puis dans l'heure : « non, en gros tu paies 1 M, mais ca debloque les ultis
   manquants, pas seulement un seul, et tu peux en changer quand tu veux ; ca me semble mieux comme ca vu qu'ils ont deja tous paye », Mathieu) : au niveau 90,
   le million debloque les DEUX autres ultis d'un coup (S_.ultisTous) ; on passe ensuite de l'un a l'autre quand on veut, gratuitement, hors combat. Ceux qui
   avaient deja achete un ulti (S_.ultisAchetes, deux ou plus : Madazezette, dinomight-kight, yannick-jadot) ont tout. */
const NIV_CHANGE_ULTI = 90, PRIX_CHANGE_ULTI = 1000000, IDS_ULTI = ['gel', 'zone', 'mono'];
/* (15/12/2026, « on augmente encore un peu ses degats », Mathieu, la Colere de Iop refaite : epeeDuCiel, 29z-juice-sorts.js) : 6 fois l'attaque pour le Iop, sur son compte
   (AP_ICI) ; 5 fois pour les autres classes et pour les joueurs */
const multMono = (classe) => (classe === 'iop' && typeof AP_ICI !== 'undefined' && AP_ICI ? 6 : 5);
const multMonoIci = () => { try { return multMono(classeDe()); } catch (e) { return 5; } };
const idsUlti = () => IDS_ULTI.concat(typeof ultiCriIci === 'function' && ultiCriIci() ? ['cri'] : []); /* (15/12/2026 : le Cri de l'ours, 4e ulti de l'Osamodas avec la refonte des persos, 29zzz-sorts-base.js) */
const ultisTous = () => !!(S_ && (S_.ultisTous || (S_.ultisAchetes || []).length >= 2));
const peutChangerUlti = () => !!S_.ulti && (niveau(S_.xp) >= NIV_CHANGE_ULTI || !!S_.ultisOfferts) && !ultiLibre(); /* (ultisOfferts : les 3 ultis offerts, avant le niveau 90 compris ; Moonsbir, 30/11/2026) */
const ultiPossede = (id) => !!ULTIS[id] && (id === S_.ulti || ultisTous());
function changerUlti(id, confirme) {
  if (!peutChangerUlti() || !ULTIS[id] || id === S_.ulti) return; if (combat) { toast('Pas pendant un combat.'); return; }
  const avant = S_.ulti;
  if (ultiPossede(id)) { S_.ulti = id; sauver(); rendreHaut(); son('niveau'); toast(nomUlti(id) + ' : c\'est ton ulti. Tu en changes de nouveau quand tu veux, gratuitement.', 'or'); ouvrirUlti(true); return; } /* (debloques : gratuit) */
  debloquerUltis(); /* (pas encore debloque : l'achat du lot, jamais d'un seul) */
}
/* LE LOT DES TROIS ULTIS (24/11/2026, « c'est pas tres clair : quand on achete les 3 ultis, on a l'impression qu'on en achete qu'un », Mathieu) : un seul encadre
   en haut de la fenetre, les trois icones cote a cote et « Debloquer les 3 », au lieu d'un bouton d'achat sur chaque ulti ; la confirmation montre les trois */
const iconesLotUltis = (cls) => '<div class="' + cls + '">' + idsUlti().map((x) => '<span style="background:radial-gradient(circle at 50% 40%, #fffaf0, ' + teinteUlti(x) + ')"' + (x === S_.ulti ? ' class="a-toi"' : '') + '><img src="' + srcUlti(x) + '" alt=""></span>').join('') + '</div>';
function blocLotUltis() {
  if (!peutChangerUlti() || ultisTous()) return '';
  const autres = idsUlti().filter((x) => x !== S_.ulti).map((x) => '<b>' + nomUlti(x) + '</b>').join(' et ');
  return '<div class="ulti-lot">' + iconesLotUltis('ulti-lot-ic') + '<div class="ulti-lot-txt"><b>Les 3 ultis pour ' + fmt(PRIX_CHANGE_ULTI) + ' ' + KAMA + '</b><span>Un seul achat : ' + autres + ' s\'ajoutent à ' + nomUlti(S_.ulti) + '. Ensuite, tu passes de l\'un à l\'autre quand tu veux, gratuitement, hors combat.</span></div>' +
    '<button class="btn kamas" data-debloquer-ultis' + (S_.kamas < PRIX_CHANGE_ULTI ? ' disabled' : '') + '>Débloquer les 3</button></div>';
}
function debloquerUltis(confirme) {
  if (!peutChangerUlti() || ultisTous()) return; if (combat) { toast('Pas pendant un combat.'); return; }
  if (S_.kamas < PRIX_CHANGE_ULTI) { toast('Il te faut ' + fmt(PRIX_CHANGE_ULTI) + ' kamas pour débloquer les 3 ultis (tu en as ' + fmt(S_.kamas) + ').'); return; }
  const autres = idsUlti().filter((x) => x !== S_.ulti).map(nomUlti);
  if (!confirme) { ouvrirModale('ulti', entete('Débloquer les 3 ultis ?') + '<div class="confirme">' + iconesLotUltis('ulti-lot-gros') + '<p>Tu paies <b>' + fmt(PRIX_CHANGE_ULTI) + ' ' + KAMA + '</b> une seule fois, et <b>les deux</b> ultis qui te manquent sont à toi pour toujours : <b>' + autres[0] + '</b> et <b>' + autres[1] + '</b>.<br>Tu gardes ' + nomUlti(S_.ulti) + ' pour l\'instant, puis tu passes de l\'un à l\'autre quand tu veux, gratuitement, hors combat (bouton « Prendre »).</p><div class="boutons"><button class="btn discret" data-changer-ulti>Revoir les trois</button><button class="btn kamas" data-confirmer-deblocage>Oui, je débloque les 3</button></div></div>'); return; }
  S_.kamas -= PRIX_CHANGE_ULTI; S_.ultisTous = true; S_.ultisAchetes = IDS_ULTI.slice(); sauver(); rendreHaut(); son('kamas'); if (typeof confettis === 'function') confettis(30);
  toast('Les 3 ultis sont à toi ! Touche « Prendre » pour changer, gratuitement, quand tu veux.', 'or'); ouvrirUlti(true);
}
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-debloquer-ultis], [data-confirmer-deblocage]'); if (!b || b.disabled) return;
  if (b.hasAttribute('data-debloquer-ultis')) debloquerUltis(); else debloquerUltis(true); });
/* UN MILLION POUR MATHIEU (24/11/2026, « pour moi donne-moi 1 M de plus, je vais me le payer stp ») : une seule fois, sur son compte (TESTEURS_ULTI), hors
   mode test, sur la partie qu'il joue (pas une deuxieme fois sur une autre partie du compte) */
setInterval(() => { try { if (!S_ || !S_.perso || enAccueil || (typeof MODE_TEST !== 'undefined' && MODE_TEST) || !compteMoi()) return;
    if ((typeof partiesIle === 'function' ? partiesIle() : [S_]).some((e) => e && e.cadeauUltis)) return;
    S_.cadeauUltis = true; S_.kamas += PRIX_CHANGE_ULTI; sauver(); rendreHaut(); son('kamas'); toast('+' + fmt(PRIX_CHANGE_ULTI) + ' kamas : de quoi débloquer tes ultis (fenêtre de l\'ulti, dans ta fiche).', 'or'); } catch (e) { /* rien */ } }, 4000);
function ouvrirUlti(changer) {
  const l = niveau(S_.xp), d = statsPerso().deg, cl = CLASSES.find((c) => c.id === classeDe());
  const carte = (id) => { const U = ULTIS[id], pris = S_.ulti === id; if (typeof carteUltiBois === 'function' && document.body.classList.contains('da-bois')) return carteUltiBois(id, d, l); /* (26/12/2026, la nouvelle presentation : 29zzzu-da-bois.js, compte de Mathieu) */
    return '<div class="ulti-carte"' + (S_.ulti && !pris ? ' style="opacity:' + (ultiPossede(id) ? '.8' : '.45') + '"' : '') + '><span class="rond" style="background:radial-gradient(circle at 50% 40%, #fffaf0, ' + teinteUlti(id) + ')"><img src="' + srcUlti(id) + '" alt=""></span><div><b>' + nomUlti(id) + '</b><div class="art" style="border:0;padding:0;display:block"><div class="puces"><span class="puce" style="background:' + U.teinte + ';color:#fff">' + U.genre + '</span>' + U.chiffres(d).map((t) => '<span class="puce">' + t + '</span>').join('') + '<span class="puce">recharge ' + rechargeUlti() + ' s</span></div></div><div class="desc">' + descUlti(id) + '</div></div>' +
      (S_.ulti ? (pris ? '<span class="cadenas">✓ Ton ulti</span>' : ultiLibre() ? '<button class="btn discret" data-confirmer-ulti="' + id + '">Prendre (test)</button>' : peutChangerUlti() ? (ultiPossede(id) ? '<button class="btn kamas" data-changer-ulti-pour="' + id + '">Prendre</button>' : '<span class="cadenas">🔒 Dans le lot</span>') : '<span></span>') : '<button class="btn kamas" data-choisir-ulti="' + id + '"' + (l < NIV_ULTI ? ' disabled' : '') + '>Choisir</button>') + '</div>'; };
  changer = changer && peutChangerUlti();
  ouvrirModale('ulti', entete('L\'ulti ' + (/^[AEOUÉ]/.test(cl.nom) ? 'de l\'' : 'du ') + cl.nom) + '<p class="ulti-mot" style="font-size:.8rem;font-weight:600;margin:0 0 4px;text-wrap:pretty">' + (S_.ulti ? (ultiLibre() ? 'Compte de test : tu changes d\'ulti quand tu veux.' : ultisTous() ? 'Les trois ultis sont à toi : tu passes de l\'un à l\'autre quand tu veux, gratuitement, hors combat.' : peutChangerUlti() ? 'Ton ulti : ' + nomUlti(S_.ulti) + '. Les deux autres se débloquent ensemble, en un seul achat (<span style="white-space:nowrap">' + fmt(S_.kamas) + ' ' + KAMA + '</span> en stock).' : 'Ton choix est fait. Au niveau ' + NIV_CHANGE_ULTI + ', tu pourras débloquer les deux autres pour ' + fmt(PRIX_CHANGE_ULTI) + ' ' + KAMA + ', et passer de l\'un à l\'autre quand tu veux.') : l < NIV_ULTI ? 'Il se débloque au niveau ' + NIV_ULTI + ' (tu es niveau ' + l + ').' : 'Il s\'ajoute à ton attaque et à ton sort. Choisis-en un pour commencer : au niveau ' + NIV_CHANGE_ULTI + ', tu pourras débloquer les deux autres pour ' + fmt(PRIX_CHANGE_ULTI) + ' ' + KAMA + ' et en changer quand tu veux.') + (document.body.classList.contains('da-bois') ? ' Les dégâts montent avec ton niveau.</p>' : ' Les dégâts indiqués sont ceux de ton niveau actuel, ils montent avec toi.</p>') + blocLotUltis() + idsUlti().map(carte).join(''));
}
function choisirUlti(id, confirme) {
  if ((S_.ulti && !ultiLibre()) || !ULTIS[id] || niveau(S_.xp) < NIV_ULTI) return;
  if (!confirme) { const U = ULTIS[id]; ouvrirModale('ulti', entete('Prendre ' + nomUlti(id) + ' ?') + '<div class="confirme"><div class="gros" style="background:radial-gradient(circle at 50% 40%, #fffaf0, ' + teinteUlti(id) + ')"><img src="' + srcUlti(id) + '" alt=""></div><b>' + genreUlti(id) + '</b><p>' + descUlti(id) + '<br>Au niveau ' + NIV_CHANGE_ULTI + ', tu pourras débloquer les deux autres pour ' + fmt(PRIX_CHANGE_ULTI) + ' ' + KAMA + ' et en changer quand tu veux.</p><div class="boutons"><button class="btn discret" data-voir-ulti>Revoir les trois</button><button class="btn kamas" data-confirmer-ulti="' + id + '">Oui, je le prends</button></div></div>'); return; }
  S_.ulti = id; sauver(); toast(nomUlti(id) + ' est ton ulti. Il t\'attend pendant les vagues, à côté de ton sort.', 'or'); ouvrirUlti();
  if (combat && $('ulti-rond')) $('ulti-rond').innerHTML = '<img class="trois-d" src="' + srcUlti(id) + '" alt=""><span>' + nomUlti(id) + '</span>'; /* (change en pleine vague, pour les tests : le bouton suit) */
}
/* ---------- viser soi-meme : un cercle sur le sol pour les ultis de zone, la cible sous la souris pour le coup fatal,
   une ligne depuis le perso pour la Fleche percante. On deplace a la souris (ou au doigt), on clique pour lancer, clic droit ou Echap pour annuler ---------- */
let visee = null;
const VISEUR = new T.Group(); VISEUR.visible = false; VISEUR.renderOrder = 3; scene.add(VISEUR);
const viseurDisque = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, depthTest: false, side: T.DoubleSide }));
const viseurBord = new T.Mesh(new T.RingGeometry(0.93, 1, 56), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, side: T.DoubleSide }));
[viseurDisque, viseurBord].forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 3; VISEUR.add(m); });
const geoLigne = new T.BoxGeometry(1, 0.02, 1); geoLigne.translate(0, 0, 0.5);
const VISEE_LIGNE = new T.Mesh(geoLigne, new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.4, depthWrite: false, depthTest: false })); VISEE_LIGNE.visible = false; VISEE_LIGNE.renderOrder = 3; scene.add(VISEE_LIGNE);
const VISEE_CONE = new T.Group(); function construireCone(ouv) { VISEE_CONE.children.slice().forEach((o) => VISEE_CONE.remove(o)); VISEE_CONE.userData.ouv = ouv; /* (la demi-ouverture du cone : 0,55 pour le Iop, plus etroit pour le Cra, 15/11/2026) */ const m = new T.Mesh(new T.CircleGeometry(1, 40, -Math.PI / 2 - ouv, 2 * ouv), new T.MeshBasicMaterial({ color: '#ff7a1e', transparent: true, opacity: 0.35, depthWrite: false, depthTest: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; VISEE_CONE.add(m);
  const bord = new T.Mesh(new T.RingGeometry(0.95, 1, 40, 1, -Math.PI / 2 - ouv, 2 * ouv), new T.MeshBasicMaterial({ color: '#ff5a10', transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, side: T.DoubleSide })); bord.rotation.x = -Math.PI / 2; bord.renderOrder = 4; VISEE_CONE.add(bord);
  for (const t0 of [-Math.PI / 2 - ouv, -Math.PI / 2 + ouv]) { const l = new T.Mesh(new T.CircleGeometry(1, 1, t0 - 0.014, 0.028), bord.material); l.rotation.x = -Math.PI / 2; l.renderOrder = 4; VISEE_CONE.add(l); } } construireCone(0.55); /* (les deux cotes : de fines parts, du perso au bord) */ VISEE_CONE.visible = false; /* (un bord net : l'arc et les deux cotes) */ scene.add(VISEE_CONE); /* (le cone du Souffle de feu, vers +z, mis a l'echelle de sa portee) */
const PORTEE_PERCANTE = 16, LARGEUR_PERCANTE = 0.5; /* (06/11/2026, « la bande plus fine mais plus longue, qu'on puisse toucher de plus loin », Mathieu : 8 cases et une demi-case de large ; avant, 10 et 0,9) */
const solPlan = new T.Plane(new T.Vector3(0, 1, 0), 0);
function pointSol(ev) { /* le point du sol sous la souris : la case touchee, sinon le plan du sol */
  souris.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1); ray.setFromCamera(souris, camera);
  const h = ray.intersectObjects(Object.values(casesMesh), false)[0]; if (h) return h.point.clone();
  const q = new T.Vector3(); return ray.ray.intersectPlane(solPlan, q) ? q : null;
}
function viser(v) {
  const pp = paysanMesh.position, c = (combat.cible && combat.cible.etat === 'actif' && !invul(combat.cible)) ? combat.cible : plusProcheMonstre(pp); /* (pas sur un monstre invulnerable s'il y en a un autre, 26/11/2026) */
  visee = Object.assign(v, { point: c ? new T.Vector3(c.x, c.m.position.y, c.z) : pp.clone().add(new T.Vector3(Math.sin(paysanMesh.rotation.y) * 3, 0, Math.cos(paysanMesh.rotation.y) * 3)) });
  toast(v.cone ? (v.texte || 'Vise : le souffle part vers la souris.') + ' Clique pour lancer (clic droit pour annuler).' : v.ligne ? (v.cle === 'royal' ? (classeDe() === 'cra' ? 'Vise : tu files en ligne droite vers la souris. Clique pour le dash (clic droit pour annuler).' : 'Vise : tu fonces en ligne droite vers la souris. Clique pour charger (clic droit pour annuler).') : v.cle === 'chafer' ? 'Vise : la lance part en ligne droite vers la souris. Clique pour la jeter (clic droit pour annuler).' : v.cle === 'craq' ? 'Vise : la faille part en ligne droite vers la souris. Clique pour fendre le sol (clic droit pour annuler).' : 'Vise : la flèche part en ligne droite vers la souris. Clique pour tirer (clic droit pour annuler).') : v.rayon < 1 ? 'Vise un monstre et clique (clic droit pour annuler).' : 'Place le cercle avec la souris, clique pour lancer (clic droit pour annuler).', 'or');
}
/* le marqueur du coup fatal (07/11/2026, « vu que c'est a cible unique, quand tu cliques sur le sort ca te met un marqueur avec les crocs sur le monstre que tu
   cibles avec ta souris, et tu cliques ou relaches », Mathieu) : l'icone du sort de ta classe (les crocs de la Morsure pour l'Osamodas) flotte au-dessus du
   monstre vise ; rouge s'il est hors de portee */
let marqueMono = null;
function marqueurMono() { /* (une icone de l'interface, posee au-dessus du monstre comme sa barre de vie : nette a tous les zooms) */
  const cl = classeDe(), ic = cl === 'cra' ? 'ulti-mono' : 'ulti-mono-' + cl;
  if (!marqueMono || marqueMono.dataset.ic !== ic) { if (marqueMono) marqueMono.remove(); const e = document.createElement('div'); e.className = 'marque-mono'; e.dataset.ic = ic; e.innerHTML = '<img src="assets/icones/' + ic + '.png?v=' + VERSION_MODELES + '" alt="">'; e.style.display = 'none'; marqueMono = e; }
  const z = $('combat-zone'); if (z && marqueMono.parentNode !== z) z.appendChild(marqueMono); return marqueMono;
}
function annulerVisee() { if (marqueMono) marqueMono.style.display = 'none'; visee = null; VISEUR.visible = false; VISEE_LIGNE.visible = false; VISEE_CONE.visible = false; if (typeof PORTEE_VUE !== 'undefined') PORTEE_VUE.visible = false; }
/* le point ou un sort vise tombe vraiment : a portee du perso, et sur une case ou l'on marche (sinon la plus proche autour du point vise).
   « malgre le ciblage, le Bouftou de l'Osa ne tombe pas a l'endroit cible » (testeurs, 12/10/2026) : au-dela de la portee, le cercle restait sous
   la souris et le Bouftou tombait plus pres ; le cercle de visee utilise maintenant ce meme point */
/* le sol ou un sort peut tomber (24/10/2026, « en Arene et ile du boss, le Bouftou, peu importe ou tu mets le sort, il spawn sur toi » : seules les cases
   de la ferme comptaient ; l'Arene et l'ile n'en ont pas, le point reculait jusqu'au perso. Le bond du Iop y retombait aussi sur place) */
const solSort = (a, b) => lieu === 'repaire' ? solRp(a, b) /* (29zzzzl) */ : lieu === 'donjon' && typeof dansDonjon === 'function' ? dansDonjon(a, b) : lieu === 'arene' ? dansArene(a, b) /* (la carte du jour : 27-arene.js, 28b-arene-temple.js) */ : lieu === 'ile' && ileBoss ? dansIle(a, b) : (() => { const c = caseIci(a, b); return !!c && !!praticable(c); })();
function pointSort(pt, portee) {
  const pp = paysanMesh.position; let x = pt.x, z = pt.z; const L = Math.hypot(x - pp.x, z - pp.z);
  if (portee && L > portee) { x = pp.x + (x - pp.x) * portee / L; z = pp.z + (z - pp.z) * portee / L; }
  const ok = (a, b) => solSort(a, b) && (!portee || Math.hypot(a - pp.x, b - pp.z) <= portee + 0.01);
  if (ok(x, z)) return { x, z };
  for (let r = 0.5; r <= 3; r += 0.5) { let best = null, bd = Infinity; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (ok(X, Z)) { const d = Math.hypot(X - pt.x, Z - pt.z); if (d < bd) { bd = d; best = { x: X, z: Z }; } } } if (best) return best; }
  const x0 = x, z0 = z; let k = 1; while (k > 0 && !ok(pp.x + (x0 - pp.x) * k, pp.z + (z0 - pp.z) * k)) k -= 0.05; k = Math.max(0, k); return { x: pp.x + (x0 - pp.x) * k, z: pp.z + (z0 - pp.z) * k };
}
function pointLibre(pt, portee) { const pp = paysanMesh.position, L = Math.hypot(pt.x - pp.x, pt.z - pp.z); return L > portee ? { x: pp.x + (pt.x - pp.x) * portee / L, z: pp.z + (pt.z - pp.z) * portee / L } : { x: pt.x, z: pt.z }; } /* (un sort legendaire tombe partout a portee) */
function monstreVise(pt, rayon) { let best = null, bd = rayon || 1.4; /* (rayon : 2,2 pour le coup fatal, plus facile a accrocher, 07/11/2026) */ if (combat) combat.monstres.forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - pt.x, o.z - pt.z); if (d < bd) { bd = d; best = o; } }); return best; }
function majVisee(s) {
  if (!visee || !combat) { if (visee) annulerVisee(); return; }
  const pp = paysanMesh.position, pt = visee.point;
  if (visee.cone) { if (VISEE_CONE.userData.ouv !== (visee.ouv || 0.55)) construireCone(visee.ouv || 0.55); VISEUR.visible = false; VISEE_LIGNE.visible = false; PORTEE_VUE.visible = false; VISEE_CONE.visible = true; VISEE_CONE.position.set(pp.x, pp.y + 0.08, pp.z); VISEE_CONE.rotation.y = Math.atan2(pt.x - pp.x, pt.z - pp.z); VISEE_CONE.scale.setScalar(visee.portee); VISEE_CONE.children[0].material.opacity = 0.42 + Math.sin(s * 6) * 0.06; return; }
  VISEE_CONE.visible = false;
  if (visee.ligne) {
    VISEUR.visible = false; VISEE_LIGNE.visible = true; VISEE_LIGNE.position.set(pp.x, pp.y + 0.08, pp.z); VISEE_LIGNE.rotation.y = Math.atan2(pt.x - pp.x, pt.z - pp.z);
    VISEE_LIGNE.scale.set((visee.largeur || LARGEUR_PERCANTE) * 2, 1, visee.portee || PORTEE_PERCANTE); VISEE_LIGNE.material.color.set(visee.teinte || '#ffe08a'); VISEE_LIGNE.material.opacity = 0.5 + Math.sin(s * 6) * 0.1; return;
  }
  VISEE_LIGNE.visible = false; VISEUR.visible = true;
  let x = pt.x, z = pt.z, y = pt.y; const m = visee.rayon < 1 && monstreVise(pt, 2.2); if (m) { x = m.x; z = m.z; y = m.m.position.y; } /* le coup fatal s'accroche au monstre le plus proche */
  if (visee.portee) { if (!m) { const q = visee.libre ? pointLibre(pt, visee.portee) : pointSort(pt, visee.portee); x = q.x; z = q.z; } /* (07/11/2026 : accroche a un monstre, le cercle reste sur lui ; avant, la portee le ramenait au bord : « bizarre a placer », Mathieu) */ PORTEE_VUE.visible = true; PORTEE_VUE.position.set(pp.x, pp.y + 0.08, pp.z); PORTEE_VUE.scale.setScalar(visee.portee); } /* (la ou il tombera vraiment, et jusqu'ou il porte) */
  const c = caseIci(x, z); VISEUR.position.set(x, (c ? posCase(c).y : y) + 0.09, z); VISEUR.scale.setScalar(visee.rayon * (m ? Math.max(1, m.d.ombre * 0.8) : 1) * (1 + Math.sin(s * 6) * 0.03));
  const hors = m && visee.portee && Math.hypot(m.x - pp.x, m.z - pp.z) > visee.portee; /* (le monstre vise est trop loin : le cercle passe au rouge, 07/11/2026) */
  if (visee.quoi === 'ulti' && visee.id === 'mono') { const mk = marqueurMono(); mk.style.display = m ? '' : 'none'; if (m) { versEcran(new T.Vector3(m.x, m.m.position.y + (m.haut || 1.5) + 0.9, m.z), mk); mk.classList.toggle('hors', !!hors); } } else if (marqueMono) marqueMono.style.display = 'none'; /* (les crocs au-dessus du monstre vise) */
  const t = new T.Color(hors ? '#ff4a3a' : visee.teinte); viseurDisque.material.color.copy(t); viseurBord.material.color.copy(t); viseurDisque.material.opacity = visee.rayon < 1 && !m ? 0.1 : 0.25;
}
/* (« l'animation de Tempete de lames, c'est la meme que fleche de feu du Cra : il faudrait que le personnage tourne sur lui-meme pendant quelques secondes »,
   Mathieu, 12/10/2026) : il file au centre du cercle vise, tournoie 2 s epee tendue, et frappe tout autour a chaque demi-seconde (4 fois 0,75 de ses degats,
   les 3 fois de l'ulti, en tout) */
const DUREE_TEMPETE = 2, COUPS_TEMPETE = 4;
function tempeteDeLames(pt) {
  const st = statsPerso(), u = paysanMesh.userData, pp = paysanMesh.position, R = 2.8, de = pp.clone(), m = u.membres || [], bras = m[3] || m[2];
  let x = pt.x, z = pt.z; const ok = (a, b) => { const q = caseIci(a, b); return q && praticable(q); };
  if (!ok(x, z)) { const x0 = x, z0 = z; let k = 1; while (k > 0 && !ok(pp.x + (x0 - pp.x) * k, pp.z + (z0 - pp.z) * k)) k -= 0.05; x = pp.x + (x0 - pp.x) * Math.max(0, k); z = pp.z + (z0 - pp.z) * Math.max(0, k); }
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; u.charge = true; u.tempete = true; toast(nomUlti('zone') + ' !', 'or');
  /* l'animation (23/10/2026) : un tourbillon autour de lui, trois lames qui tournent a hauteur d'epee, des rubans de vent a plusieurs hauteurs, l'anneau
     orange de la zone au sol, de la poussiere soulevee sur le bord ; a chaque coup, une onde et un eclat sur chaque monstre touche */
  const dash = Math.min(0.4, Math.hypot(x - pp.x, z - pp.z) / 18), fx = new T.Group(), lames = new T.Group(); scene.add(fx); fx.add(lames); lames.position.y = 0.78;
  for (let i = 0; i < 3; i++) { const bras3 = new T.Group(); bras3.rotation.y = i * Math.PI * 2 / 3; lames.add(bras3); [['#ffffff', '#ffe9a8', 0.95, 1.45, true], ['#ffd27a', '#ff7a1e', 0.6, 1.6, false]].forEach(([c, b, o, s, plein]) => { const l = new T.Mesh(GEO_RUBAN, matRuban(c, b, o, plein)); l.material.uniforms.uP.value = 1; l.material.uniforms.uQ.value = 0.95; l.userData.o = o; l.rotation.x = Math.PI / 2; l.scale.set(-s, s, 1); bras3.add(l); }); } /* (des lames de lumiere dont la queue s'efface, 22b-effets.js) */
  const vents = [[0.25, 1.9, 14], [0.6, 2.3, -10], [1.0, 2.0, 12], [1.4, 1.5, 17]].map(([h, r, v], i) => { const g = new T.Mesh(new T.RingGeometry(r - 0.07, r, 40, 1, i, 1.7), fxMat('#ffffff', 0.45)); g.material.blending = T.AdditiveBlending; g.rotation.x = -Math.PI / 2; g.position.y = h; g.userData.v = v; fx.add(g); return g; });
  const sol = new T.Mesh(new T.RingGeometry(R - 0.14, R, 56), fxMat('#ee8a34', 0.55)); sol.rotation.x = -Math.PI / 2; sol.position.y = 0.05; fx.add(sol);
  let fant = dash > 0.05 ? fantomes(paysanMesh, 3, '#ffd27a', 1.4) : null; /* (des silhouettes pendant l'elan, 22b-effets.js) */
  let t = 0, coups = 0, tour = u.angle || 0, souffle = 0, trace = 0; /* (son propre angle : la marche reecrit u.angle a chaque image, il ne tournait plus en marchant) */
  effets.push((dt) => {
    t += dt; const p = paysanMesh.position;
    if (t < dash) { const k = t / dash; p.x = de.x + (x - de.x) * k; p.z = de.z + (z - de.z) * k; trace += dt; if (trace > 0.02) { trace = 0; lueur(new T.Vector3(p.x, p.y + 0.8, p.z), '#ffd24a', 1.2, 0.25); } }
    else { tour += dt * 17; paysanMesh.rotation.y = tour; if (bras) { bras.rotation.x = -0.25; bras.rotation.z = -1.25; } /* (le bras tendu sur le cote, la lame a plat qui balaie autour de lui) ; il tournoie, epee tendue ; et il se deplace ou on le guide (« bloque a faire la toupie, c'est naze », Mathieu, 22/10/2026) : les coups frappent autour de lui, la ou il est */
      while (combat && !combat.fin && coups < COUPS_TEMPETE && t - dash >= coups * (DUREE_TEMPETE / COUPS_TEMPETE)) { coups++; onde(p.x, p.y, p.z, R, '#fff3c4', 0.3, 0.7); flashLumiere(p.x, p.y + 1, p.z, '#ffd27a', 2, 6, 0.2); combat.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - p.x, o.z - p.z) <= R) { etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 0.7); blesser(o, Math.round(st.deg * 3 / COUPS_TEMPETE), true); } }); }
      souffle += dt; if (souffle > 0.07) { souffle = 0; const b = tour * 0.7; poussiere(p.x + Math.sin(b) * R * 0.8, p.y, p.z + Math.cos(b) * R * 0.8, 1, 0.6); }
      for (let w = 0; w < 4; w++) { const th = tour * 0.6 + w * 1.57 + t * 3, rr = 1.1 + ((w * 0.37 + t * 1.7) % 1.5), h = 0.2 + ((w * 0.41 + t * 2.3) % 1.3); /* le vent du tourbillon : des filets qui tournent autour de lui */
        emettre(FX_LUM, 1, { x: p.x + Math.sin(th) * rr, y: p.y + h, z: p.z + Math.cos(th) * rr, v: [Math.cos(th) * 9, 0.6, -Math.sin(th) * 9], vie: [0.16, 0.24], taille: [0.07, 0.03], c: ['#ffffff', '#fff1c0'], a: 0.55, etire: 0.045 }); } }
    const cel = caseIci(p.x, p.z); u.y = hauteurSol(p.x, p.z, cel); p.y = u.y; fx.position.set(p.x, p.y, p.z);
    if (fant) { if (t < dash + 0.12) fant.maj(dt, Math.min(1, (dash + 0.12 - t) / 0.12)); else { fant.fin(); fant = null; } }
    const f = Math.min(1, t / 0.15, (dash + DUREE_TEMPETE - t) / 0.2); /* (le tourbillon se forme puis se defait) */
    lames.rotation.y = tour + 0.3; lames.scale.setScalar(0.6 + 0.4 * f); vents.forEach((g) => { g.rotation.z += dt * g.userData.v; g.material.opacity = 0.45 * f; }); sol.material.opacity = (0.35 + 0.2 * Math.sin(t * 12)) * f;
    lames.children.forEach((b3) => b3.children.forEach((l) => { l.material.uniforms.uA.value = l.userData.o * f; }));
    if (t >= dash + DUREE_TEMPETE || !combat) { jeter(fx); if (fant) { fant.fin(); fant = null; } u.charge = false; u.tempete = false; if (bras) { bras.rotation.x = 0; bras.rotation.z = 0; } if (cel && praticable(cel)) u.cellule = cel; onde(p.x, p.y, p.z, R + 0.6, '#ffffff', 0.4, 0.8); poussiere(p.x, p.y, p.z, 12, R * 0.7); flashLumiere(p.x, p.y + 1, p.z, '#ffd27a', 2.5, 7, 0.3); return true; }
  });
}
/* L'EPEE DE GIVRE DU IOP, SUR PLACE (02/12/2026, « le sort de givre du Iop, il faudrait qu'il fonctionne comme la coiffe Croca (sort autour de lui, à activation
   directe) », Mathieu) : elle part a l'appui, sans viser, tout autour de lui (le meme rayon que l'ulti de givre des deux autres classes, RAYON_GIVRE_IOP) ; memes
   degats, meme ralentissement de 5 s. Les degats tombent a l'appui (le geste, un tour sur lui-meme, ne retarde rien) et le corps des monstres compte, comme pour
   le Cercle de feu : un boss qu'il frappe au contact est touche, meme si son centre est plus loin. */
const RAYON_GIVRE_IOP = 3;
function givreIop() {
  const st = statsPerso(), u = paysanMesh.userData, pp = paysanMesh.position, x = pp.x, z = pp.z, cel = caseIci(x, z), y = cel ? posCase(cel).y : pp.y, r = RAYON_GIVRE_IOP;
  combat.cdUlti = rechargeUlti(); toast(nomUlti('gel') + ' !', 'or');
  if (!u.charge) u.attaque = { t: 0, classe: 'iop', base: u.angle, tour: true, surFrappe: () => {} }; /* (le geste seul) */
  explosionGel(x, y, z, r, true);
  combat.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) > r + 0.3 * (o.d.ombre || 1)) return; o.lent = 5; blesser(o, st.deg); });
}
function executerUlti(id, c, pt) {
  if (classeDe() === 'iop' && combat) { combat.invincible = INVINCIBLE_IOP; bulleInvincible(INVINCIBLE_IOP); } /* l'ulti du Iop le rend invincible (18-geliere.js) */
  if (id === 'zone' && classeDe() === 'iop' && !c && pt) { tempeteDeLames(pt); return; } /* le Iop tournoie au lieu de lancer l'effet de zone commun */
  if (id === 'gel' && classeDe() === 'iop' && !c) { givreIop(); return; } /* (02/12/2026 : l'Epee de givre part autour de lui, sans viser) */
  if (id === 'gel' && classeDe() !== 'iop' && typeof glaceDeClasse === 'function' && glaceDeClasse(c, pt)) return; /* (07/12/2026 : le Mur de givre du Cra, le Bouftou des neiges de l'Osamodas, a l'essai, 29zzn-glace-classes.js) */
  const st = statsPerso(), classe = classeDe(), u = paysanMesh.userData, pp = paysanMesh.position, cx0 = c ? c.x : pt.x, cz0 = c ? c.z : pt.z;
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; u.angle = Math.atan2(cx0 - pp.x, cz0 - pp.z); paysanMesh.rotation.y = u.angle;
  toast(nomUlti(id) + ' !', 'or');
  const sol = caseIci(cx0, cz0), y0 = c ? c.m.position.y : sol ? posCase(sol).y : 0, point = new T.Vector3(cx0, y0 + (c ? c.haut * 0.5 : 0.3), cz0);
  /* chaque ulti a son ton (« faut que ça reste en cohérence avec le type de sort », Mathieu, 23/10/2026) : le givre gele sans trembler ; Iop : colonne de lumiere ;
     Cra : fleche de feu puis pluie de fleches enflammees, fleche fatale rouge ; Osamodas : ruee de Bouftous, morsure du Dragoeuf (22b-effets.js) */
  const style = id === 'gel' ? 'gel' : id === 'mono' ? 'fatal' : classe === 'cra' ? 'feu' : '';
  u.attaque = { t: 0, classe, base: u.angle, tour: false, surFrappe: () => effetFrappe(classe, point, () => {
    if (!combat) return;
    if (id === 'mono') { const p = new T.Vector3(c.x, c.m.position.y + c.haut * 0.5, c.z); (classe === 'cra' ? impactFatal : classe === 'osa' ? morsure : coupFatal)(p); blesser(c, st.deg * multMono(classe), true); return; }
    const r = id === 'zone' ? 2.8 : 3;
    if (id === 'gel') explosionGel(cx0, y0, cz0, r); else if (classe === 'cra') pluieFlechesFeu(cx0, y0, cz0, r); else if (classe === 'osa') rueeTroupeau(cx0, y0, cz0, r); else explosionZone(cx0, y0, cz0, r, ULTIS[id].teinte);
    combat.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - cx0, o.z - cz0) > r) return; if (id === 'gel') { o.lent = 5; blesser(o, st.deg); } else blesser(o, st.deg * 3, true); });
  }, style) };
}
/* la Ruee du troupeau de l'Osamodas : quatre Bouftous chargent a travers la zone, depuis l'Osamodas, dans un nuage de poussiere, puis disparaissent (pour l'oeil seulement) */
const modeleBouftouInvoque = () => copieGabarit('bouftouInvoque', () => { const g = fusionnerBouftou(creerBouftou(T, mailleVive)); ombrePieds(g, 2.4); return g; });
function rueeTroupeau(x, y, z, r) {
  const pp = paysanMesh.position, L = Math.hypot(x - pp.x, z - pp.z) || 1, dx = (x - pp.x) / L, dz = (z - pp.z) / L, cx = -dz, cz = dx; secousse(0.08, 0.8);
  for (let i = 0; i < 4; i++) {
    const m = modeleBouftouInvoque(), lat = (i - 1.5) * r * 0.45, de = { x: x - dx * (r + 1.8) + cx * lat, z: z - dz * (r + 1.8) + cz * lat }, vers = { x: x + dx * (r + 1.2) + cx * lat, z: z + dz * (r + 1.2) + cz * lat }, retard = (i % 2) * 0.08 + i * 0.03;
    m.scale.setScalar(0.001); poser(m, de.x, solA(de.x, de.z), de.z, Math.atan2(dx, dz)); m.traverse((o) => { o.raycast = () => {}; });
    let t = -retard, poudre = 0;
    effets.push((dt) => { t += dt; if (t < 0) return false; const k = Math.min(1, t / 0.75), X = de.x + (vers.x - de.x) * k, Z = de.z + (vers.z - de.z) * k;
      m.position.set(X, solA(X, Z) + Math.abs(Math.sin(t * 18)) * 0.18, Z); m.rotation.x = Math.sin(t * 18) * 0.12; m.scale.setScalar(0.42 * Math.min(1, t / 0.08, (1 - k) / 0.12 + 0.001)); if (m.userData.pattes) animerPattes(m, t * 36, 1); /* (02/12/2026 : leurs pattes galopent, au rythme de leurs bonds) */
      poudre += dt; if (poudre > 0.09) { poudre = 0; emettre(FX_FUM, 1, { x: X - dx * 0.5, y: solA(X, Z) + 0.2, z: Z - dz * 0.5, v: [-dx * 0.6, fxEntre(0.3, 0.8), -dz * 0.6], vie: [0.4, 0.7], taille: [0.3, 0.9], c: ['#e9dcc0', '#e9dcc0'], a: 0.4, frein: 3, vrot: 1.5, entree: 0.1 }); } /* (peu de poussiere, vite retombee : elle noyait toute la zone une seconde apres le passage) */
      if (k >= 1) { jeter(m); return true; } return false; });
  }
  onde(x, y, z, r + 0.3, '#e9dcc0', 0.6, 0.6, true);
}
/* le Bond du Iop : il saute vers le point vise (jusqu'a PORTEE_BOND cases), retombe et frappe tout autour : 3 fois ses degats sur le monstre le plus
   proche du point d'impact, 1,5 fois sur les autres, et chaque monstre touche lui rend 3 % de sa vie */
const RAYON_BOND = 2.1, PORTEE_BOND = 7;
function bondIop(pt) {
  const st = statsPerso(), pp = paysanMesh.position, u = paysanMesh.userData;
  const q0 = pointSort(pt, PORTEE_BOND); let x = q0.x, z = q0.z; /* (la ou le cercle de visee l'a montre) */
  combat.cdSort = RECHARGE_SORT; son('sort'); chemin = []; arrivee = null; combat.ordre = false; if (Math.hypot(x - pp.x, z - pp.z) > 0.05) u.angle = Math.atan2(x - pp.x, z - pp.z); paysanMesh.rotation.y = u.angle;
  const de = pp.clone(), fin = new T.Vector3(x, 0, z), cible = combat.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < RAYON_BOND).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
  /* l'animation (23/10/2026, « des trucs stylés », Mathieu) : il prend son elan dans la poussiere, fait un salto epee levee en laissant une trainee, et retombe
     en plantant l'epee : la camera tremble, deux ondes de choc, le sol se fend, des mottes de terre volent, des croix vertes montent s'il se soigne.
     Le saut dure toujours 0,3 s et frappe au meme instant qu'avant */
  const a = u.angle, H = 0.55, m = u.membres || [], bras = m[3] || m[2];
  const roue = new T.Group(); roue.rotation.order = 'YXZ'; roue.rotation.y = a; scene.add(roue); /* (la trainee de l'epee qui suit le salto) */
  const lames = [['#ffffff', '#ffe9a8', 1, 1.0, true], ['#ffd27a', '#ff7a1e', 0.6, 1.12, false]].map(([c, b, o, s, plein]) => { const l = new T.Mesh(GEO_RUBAN, matRuban(c, b, o, plein)); l.material.uniforms.uP.value = 1; l.material.uniforms.uQ.value = 0.95; l.rotation.y = Math.PI / 2; l.scale.setScalar(s * 0.95); roue.add(l); return l; });
  /* (le salto est porte par le modele seul, tourne autour du milieu du corps : la position du perso, que lisent les monstres, suit exactement le meme saut qu'avant) */
  const corps = paysanMesh.children.filter((c) => !(c.isMesh && !c.name)).map((c) => ({ c, p: c.position.clone(), q: c.quaternion.clone() })), R = new T.Quaternion(), CENTRE = new T.Vector3(0, H, 0), AXE = new T.Vector3(1, 0, 0);
  const salto = (phi, dy) => { R.setFromAxisAngle(AXE, phi); corps.forEach(({ c, p, q }) => { c.position.copy(p).sub(CENTRE).applyQuaternion(R).add(CENTRE); c.position.y += dy; c.quaternion.copy(R).multiply(q); }); };
  const fant = fantomes(paysanMesh, 3, '#ffd27a', 1.6); /* (des silhouettes dorees suivent le saut, 22b-effets.js) */
  let t = 0, trace = 0; u.charge = true; u.enVol = true; /* (en l'air : rien ne l'atteint, 07/11/2026) */ poussiere(de.x, de.y, de.z, 6, 0.9); onde(de.x, de.y, de.z, 1.4, '#fff3c4', 0.3, 0.7);
  effets.push((dt) => {
    t += dt / 0.3; const k = Math.min(1, t), x0 = de.x + (fin.x - de.x) * k, z0 = de.z + (fin.z - de.z) * k;
    const cel = caseIci(x0, z0); u.y = hauteurSol(x0, z0, cel); const yv = u.y + Math.sin(k * Math.PI) * 1.5, vole = combat && !combat.fin;
    paysanMesh.position.set(x0, u.y + Math.sin(k * Math.PI) * 0.9, z0); /* (le saut que lit le jeu, inchange) */
    const phi = vole ? Math.PI * 2 * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) : 0; /* le salto, autour du milieu du corps */
    salto(phi, Math.sin(k * Math.PI) * 0.6); /* (pour l'oeil : plus haut, et le salto) */
    if (bras && vole) bras.rotation.x = k < 0.85 ? -2.7 : -2.7 + (k - 0.85) / 0.15 * 2.1; /* l'epee levee, puis abattue */
    roue.position.set(x0, yv + H, z0); roue.rotation.x = phi - 0.9; lames.forEach((l, i) => { l.material.uniforms.uA.value = (i ? 0.55 : 1) * Math.sin(k * Math.PI); });
    trace += dt; if (trace > 0.02) { trace = 0; lueur(new T.Vector3(x0, yv + H, z0), k % 0.1 < 0.05 ? '#ffffff' : '#ffd24a', 1.3, 0.28); }
    fant.maj(dt, Math.sin(k * Math.PI));
    if (t >= 1) {
      jeter(roue); fant.fin(); corps.forEach(({ c, p, q }) => { c.position.copy(p); c.quaternion.copy(q); }); if (!combat || !combat.fin) { if (bras) bras.rotation.x = 0; }
      u.charge = false; u.enVol = false; if (cel && praticable(cel)) u.cellule = cel; flashLumiere(fin.x, u.y + 1, fin.z, '#ffd27a', 3.5, 7, 0.35);
      emettre(FX_VIF, 30, { x: fin.x, y: u.y + 0.2, z: fin.z, r: 0.5, plat: true, dv: 7, haut: true, vie: [0.25, 0.55], taille: [0.1, 0.02], c: ['#ffffff', '#ffd27a', '#ff8a2e'], grav: 9, frein: 1.5, etire: 0.04 });
      secousse(0.22, 0.32); onde(fin.x, u.y, fin.z, RAYON_BOND + 0.4, '#ffffff', 0.3, 0.95); onde(fin.x, u.y, fin.z, RAYON_BOND + 1.1, '#ffc24a', 0.55, 0.75);
      solFendu(fin.x, u.y, fin.z, RAYON_BOND); mottes(fin.x, u.y, fin.z, 12, 1.1); poussiere(fin.x, u.y, fin.z, 14, RAYON_BOND);
      let k = 0; if (combat) combat.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - fin.x, o.z - fin.z) < RAYON_BOND) { k++; etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), o === cible ? 1.1 : 0.8); blesser(o, Math.round(st.deg * (o === cible ? 3 : 1.5)), true); } });
      if (combat && !combat.fin && k) { const h = Math.round(Math.min(combat.pvMax - combat.pv, st.pvMax * soinBond(k))); /* (arrondi apres le min : « des fois ca met un chiffre enorme, 199909… », Mathieu, 07/11/2026 ; les PV a virgule donnaient +19,990909…) */ if (h > 0) { combat.pv += h; if (combat.st) combat.st.soins += h; chiffre('+' + h, new T.Vector3(fin.x, u.y + 1.7, fin.z), 'soin'); croixSoin(fin.x, u.y, fin.z, Math.min(4, k)); } } /* chaque monstre touche lui rend 3 % de sa vie (4 au plus) */
      return true;
    }
  });
}
/* cra : une fleche doree qui part vers le point vise et traverse tous les monstres sur sa ligne */
/* (02/12/2026, « la fleche percante du cra, il faut attendre que l'animation se finisse + un petit temps apres qu'il ait fini de toucher les monstres pour pouvoir
   relancer une fleche (auto) », Mathieu) : le geste du sort gardait les 0,55 s de l'ancien temps a bander l'arc (retire le 06/11) puis 0,5 s de geste, soit 1,05 s
   sans aucun tir, alors que la fleche a fini de toucher apres 0,3 a 0,7 s ; pire, l'arc se retendait a vide. Le geste dure maintenant GESTE_PERCANTE, le plus court
   des gestes de tir (dureeGeste, 21-combat.js) : les fleches reprennent 0,2 s apres le sort ; le recul de l'arc (u.tirPercant) se joue par-dessus */
const GESTE_PERCANTE = 0.2;
function flechePercante(pt) {
  const st = statsPerso(), pp = paysanMesh.position, u = paysanMesh.userData;
  const dir = new T.Vector3(pt.x - pp.x, 0, pt.z - pp.z); if (dir.lengthSq() < 0.01) dir.set(Math.sin(paysanMesh.rotation.y), 0, Math.cos(paysanMesh.rotation.y)); dir.normalize();
  combat.cdSort = rechargeSort(); chemin = []; arrivee = null; combat.ordre = false; u.angle = Math.atan2(dir.x, dir.z); paysanMesh.rotation.y = u.angle; /* (sa recharge : 20 s) */
  u.attaque = { t: 0, d: GESTE_PERCANTE, classe: 'cra', base: u.angle, tour: false, frappe: true, surFrappe: () => {} }; u.charge = true; /* (le geste du sort : pas d'autre tir pendant GESTE_PERCANTE) */
  /* (04/11/2026, « j'ai envie de le voir prendre son arc, tendre son arc, la fleche part et ca desintegre tout », Mathieu) : il bande l'arc 0,42 s, la lumiere
     se concentre sur la pointe de la fleche encochee, puis il lache : tout le reste part de l'arc (pointeArc, 12-perso.js) */
  const P = (u.tirPercant = { tension: 0, recul: 0 }), c0 = combat, BANDER = 0; /* (plus de temps a bander l'arc depuis le 06/11/2026, « le temps de chargement retire-le », Mathieu ; avant, 0,42 s) */ let tb = 0; voileEcran(0.5, 0.95); son('arc');
  effets.push((dt) => { if (combat !== c0 || !paysanMesh) { u.tirPercant = null; u.charge = false; return true; } tb += dt; paysanMesh.rotation.y = u.angle;
    const k = Math.min(1, tb / BANDER); P.tension = k < 0.2 ? 0.15 * k / 0.2 : 0.15 + 0.85 * Math.pow((k - 0.2) / 0.8, 0.7); const q = pointeArc(paysanMesh);
    for (let i = 0; i < 2; i++) { const a2 = fxAlea() * Math.PI * 2, b2 = fxAlea() * Math.PI, r = 0.7 + 0.5 * fxAlea(), x = q.x + Math.sin(b2) * Math.cos(a2) * r, y = q.y + Math.cos(b2) * r * 0.7, z = q.z + Math.sin(b2) * Math.sin(a2) * r;
      emettre(FX_VIF, 1, { x, y, z, v: [(q.x - x) * 4.5, (q.y - y) * 4.5, (q.z - z) * 4.5], vie: [0.18, 0.22], taille: [0.08, 0.02], c: ['#fff1c0', '#ffb347'], a: 1, etire: 0.05 }); } /* (des filets de lumiere aspires par la pointe) */
    emettre(FX_LUM, 1, { x: q.x, y: q.y, z: q.z, vie: [0.06, 0.08], taille: [0.4 + 1.1 * k, 0.3], c: ['#ffffff', '#ffc24a'], a: 0.95, entree: 0.01 });
    if (tb < BANDER) return false;
    u.charge = false; tirer(); let tr = 0; effets.push((d2) => { tr += d2; P.tension = Math.max(0, 1 - tr / 0.06); P.recul = Math.sin(Math.min(1, tr / 0.35) * Math.PI); if (tr >= 0.35) { if (u.tirPercant === P) u.tirPercant = null; return true; } }); return true; });
  const ox = pp.x, oz = pp.z; /* (l'origine de la ligne de visee : le perso ; la fleche, elle, part de l'arc, tenu sur le cote) */
  const tirer = () => {
  const de = pointeArc(paysanMesh), fin = de.clone().addScaledVector(dir, PORTEE_PERCANTE), avance = (de.x - ox) * dir.x + (de.z - oz) * dir.z; if (typeof penteTraitLabo === 'function') penteTraitLabo(de, fin); /* (03/12/2026 : sur la colline du labo, le trait suit la pente, 29zzi) */
  const fl = boite(0.07, 0.07, 0.9, '#ffe08a'); scene.add(fl); fl.position.copy(de); fl.lookAt(fin); const touches = new Set(); let t = 0, temps = 0, brume = 0, anneaux = 0, sol = 0;
  /* l'animation (refaite le 04/11/2026, d'apres une video d'effets de jeu, 22b-effets.js) : l'ecran s'assombrit, un eclat et un anneau de souffle a l'arc,
     un faisceau blanc et orange qui suit la fleche comme une comete, des anneaux le long du trait, des etincelles, une brume violette, un trait de braise
     au sol ; sur chaque monstre transperce, un eclat, un anneau et une gerbe ; au premier, l'image se fige un instant et la camera tremble */
  decocher(de, fin); flashLumiere(de.x, de.y, de.z, '#ffd27a', 3, 7, 0.3); secousse(0.05, 0.12);
  { const p0 = de.clone().addScaledVector(dir, 0.6); anneauSouffle(p0, dir, 0.3, 2.4, 0.4, '#fff6dc', 0.95); anneauSouffle(p0, dir, 0.2, 1.5, 0.32, '#ff9a2e', 0.85); }
  const F = faisceau(de, fin, [['#fffaf0', '#ff6a14', 0.6, false], ['#ffffff', '#ffd27a', 0.28, true]]), L = PORTEE_PERCANTE, aSol = Math.atan2(dir.x, dir.z), PAS_SOL = 0.7;
  effets.push((dt) => {
    t += dt / (0.45 * L / 10); temps += dt; /* (la meme vitesse de fleche qu'avant, sur une ligne plus longue) */ const k = Math.min(1, t); fl.position.lerpVectors(de, fin, k); F.maj(k, 1, temps); const p = fl.position;
    emettre(FX_VIF, 3, { x: p.x, y: p.y, z: p.z, r: 0.08, v: [-dir.x * 4, 0.8, -dir.z * 4], dv: 3.2, vie: [0.18, 0.34], taille: [0.12, 0.03], c: ['#ffffff', '#ffd36a', '#ff6a1e'], grav: 6, frein: 2, etire: 0.06 });
    emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, vie: [0.1, 0.14], taille: [1.5, 0.4], c: ['#ffffff', '#ffb347'], a: 0.95, entree: 0.01 }); /* (la tete de la comete) */
    for (let i = 0; i < 2; i++) { const r = Math.min(k * L, 3) * fxAlea(), h = p.clone().addScaledVector(dir, -r); emettre(FX_LUM, 1, { x: h.x, y: h.y, z: h.z, vie: [0.16, 0.26], taille: [0.9, 0.2], c: ['#ffe9b0', '#ff8a2e'], a: 0.55, entree: 0.02 }); } /* (le halo du faisceau, a la place d'un vrai flou lumineux, trop lourd) */
    brume += dt; if (brume > 0.03) { brume = 0; emettre(FX_FUM, 1, { x: p.x, y: p.y - 0.1, z: p.z, r: 0.15, v: [-dir.x * 0.6, 0.25, -dir.z * 0.6], vie: [0.35, 0.6], taille: [0.35, 1.1], c: ['#d2b8ff', '#7a5ab8'], a: 0.22, frein: 2, entree: 0.05 }); }
    const parcouru = k * L; while (anneaux + 1.6 <= parcouru) { anneaux += 1.6; anneauSouffle(de.clone().lerp(fin, anneaux / L), dir, 0.2, 1.0, 0.3, '#ffe3a0', 0.8); }
    while (sol + PAS_SOL <= parcouru) { const x = de.x + dir.x * (sol + PAS_SOL / 2), z = de.z + dir.z * (sol + PAS_SOL / 2); sol += PAS_SOL; if (lieu !== 'ferme' || caseIci(x, z)) braiseSol(x, z, aSol, PAS_SOL, 1.1 + sol / L * 0.3); }
    if (combat) combat.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || touches.has(o)) return; const vx = o.x - ox, vz = o.z - oz, sl = vx * dir.x + vz * dir.z - avance, marge = Math.min(0.5, (o.d.ombre || 1) * 0.12); /* (07/11/2026, « j'aligne bien ma fleche mais ca touche pas », Mathieu : la bande se mesurait depuis l'arc, decale de la ligne de visee) */ /* (dans la bande : la distance a la ligne, plus le gabarit du monstre ; jusqu'a la pointe de la fleche) */
      if (sl >= -marge && sl <= parcouru + marge && Math.abs(vx * dir.z - vz * dir.x) < LARGEUR_PERCANTE + marge) {
      const q = new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z); if (!touches.size) { arretImage(0.07); secousse(0.1, 0.18); }
      touches.add(o); etoileImpact(q, 1.4, '#ffb347'); anneauSouffle(q, dir, 0.3, 1.6, 0.26, '#fff1c8', 0.95); flashLumiere(q.x, q.y, q.z, '#ffb347', 3, 6, 0.25);
      emettre(FX_VIF, 14, { x: q.x, y: q.y, z: q.z, r: 0.1, v: [dir.x * 7, 1, dir.z * 7], dv: 6, vie: [0.18, 0.34], taille: [0.09, 0.02], c: ['#ffffff', '#ffd36a', '#ff6a1e'], grav: 8, frein: 2.5, etire: 0.05 });
      blesser(o, Math.round(st.deg * 3), true); if (o.etat === 'mort' && !o.d.boss && !o.d.demi) desintegrer(o); } });
    if (t >= 1) { jeter(fl); let f = 0; effets.push((d2) => { f += d2 / 0.28; temps += d2; F.maj(1 + f * 0.25, Math.max(0, 1 - f), temps); if (f >= 1) { jeter(F.g); return true; } }); return true; }
  });
  };
}
function invoquer(pt) {
  const pp = paysanMesh.position, st = statsPerso(), u = paysanMesh.userData; if (combat.invoc) { jeter(combat.invoc.m); if (combat.invoc.barre) combat.invoc.barre.remove(); }
  const q0 = pointSort(pt || { x: pp.x + 0.9, z: pp.z + 0.3 }, PORTEE_INVOC), x = q0.x, z = q0.z; /* (la ou le cercle de visee l'a montre) */
  const y = hauteurSol(x, z, caseIci(x, z)); u.angle = Math.atan2(x - pp.x, z - pp.z); paysanMesh.rotation.y = u.angle;
  const m = copieGabarit('bouftouInvoque', () => { const g = fusionnerBouftou(creerBouftou(T, mailleVive)); ombrePieds(g, 2.4); return g; }); m.scale.setScalar(0.45); poser(m, x, y, z, 0); /* (fabrique une fois, copie ensuite) */
  /* « mieux reperer le Bouftou allie, et voir le temps avant qu'il disparaisse » (testeurs, 12/10/2026) : un anneau vert a ses pieds, une barre verte
     au-dessus de lui qui se vide en 12 s ; il reste pose 0,6 s la ou il est tombe avant de foncer sur un monstre */
  const anneauA = new T.Mesh(new T.RingGeometry(1.35, 1.65, 36), new T.MeshBasicMaterial({ color: '#56d27a', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneauA.rotation.x = -Math.PI / 2; anneauA.position.y = 0.08; m.add(anneauA);
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre);
  if (!u.attaque) u.attaque = { t: 0.08, classe: 'osa', base: u.angle, tour: false, surFrappe: () => { if (combat) coupDeFouet(mainDe(paysanMesh), new T.Vector3(x, y + 0.5, z), paysanMesh, ''); } }; /* (04/11/2026 : il fait claquer son fouet la ou tombe le Bouftou) */
  combat.invoc = { m, x, z, ry: u.angle, vie: DUREE_INVOC, cd: 0.4, pas: 0, frappe: 0, pose: 0.6, barre, chute: CHUTE_INVOC }; pouf(x, y, z, 3.2, '#d9c2ff'); cercleInvocation(x, y, z); /* (il tombe du ciel dans un cercle magique, 22b-effets.js) */
  combat.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < RAYON_INVOC) blesser(o, Math.round(st.deg * 2), true); }); /* il retombe en frappant tout autour */
  toast('Un Bouftou retombe sur les monstres et se bat pendant ' + DUREE_INVOC + ' s.', 'or');
}
/* les pouvoirs des coiffes legendaires qui agissent seuls pendant les vagues : le seisme du Craqueleur, le souffle de Crocabulia */
/* LES SORTS LEGENDAIRES (16/10/2026) : la coiffe (touche 3) et l'arme (touche 4) ; on les lance sur sa cible (ou le monstre le plus proche a portee) */
const PORTEE_CHARGE = 10, PORTEE_LANCE_OS = 12; /* (5 et 6 cases) */
function porteeLance() { return PORTEE_LANCE_OS; } /* (la portee et la force de la Lance d'os, qu'une classe peut changer : le Cra, 29zzz-sorts-base.js) */
function multLance(cases) { return Math.min(3, 1.5 + 0.25 * cases); }
const SORTS_LEG = {
  royal: { nom: 'Charge', teinte: '#e8b84a', recharge: 12, portee: PORTEE_CHARGE, ligne: true, largeur: 1.0 }, /* (02/11/2026 : les sorts des coiffes du Royal et du Chafer, leur attaque de boss) */
  chafer: { nom: 'Lance d\'os', teinte: '#e8dcc0', recharge: 12, portee: PORTEE_LANCE_OS, ligne: true, largeur: 0.8 },
  bworker: { nom: 'Hache lancée', teinte: '#c08a4a', recharge: 12, portee: 10, zone: 2.2 }, /* (« go bworker ouais », Mathieu, 02/11/2026) */
  moon: { nom: 'Bond de Moon', teinte: '#c98a52', recharge: 13, portee: 10, zone: 2.6 }, /* (l'arme de Moon, 02/11/2026) */
  craq: { nom: 'Séisme', teinte: '#a08a6a', recharge: 12, portee: 10, zone: 3 },
  croc: { nom: 'Souffle de feu', teinte: '#ff7a1e', recharge: 12, portee: 10, parClasse: { /* (un sort par classe, 15/11/2026 : mult, les degats a l'impact ; ouv, la demi-ouverture du cone) */
    iop: { nom: 'Cercle de feu', recharge: 12, portee: 6, mult: 2.4, instant: true, cercle: true }, /* (18/11/2026, « un cercle de feu autour de lui, environ la portée qu'il a actuellement, mais tout autour de lui », Mathieu : il part à l'appui, 3 cases tout autour) */ cra: { nom: 'Souffle de feu', recharge: 12, portee: 14, ouv: 0.26, mult: 2.4 }, /* (« 1,8 fois les degats Iop et 2 fois les degats Cra », Mathieu, 15/11/2026 ; puis 2,4 pour les deux le 16/11/2026, « met a 2,4 au lieu de 1,8 et 2 pour les degats en Cra et Iop », Mathieu) */
    osa: { nom: 'Dragonnet', recharge: 16, portee: 10, zone: 1.2 } } }, /* (10/11/2026, « le cone un peu plus grand : c'est un sort limite au corps a corps, alors que Crocabulia tape de loin ; pas aussi loin qu'elle, mais plus que maintenant », Mathieu : 5 cases au lieu de 3,5 ; Crocabulia : 7) */
  wa: { nom: 'Pluie de cawottes', teinte: '#f08a24', recharge: 13, portee: 10, zone: 2.4, parClasse: { /* (un sort par classe, 16/11/2026, « en Cra a semi-distance elle me saoule », Mathieu, au formulaire : Cra cawottes chercheuses, Iop pluie autour de lui, Osa sa Cawotte geante) */
    iop: { nom: 'Pluie de cawottes', recharge: 13, portee: 5, instant: true }, /* (15/12/2026 : la Cawotte geante qui soigne, cawotteSoinIop, remplace cette entree sur le compte de Mathieu, 29zzz-sorts-base.js) */ cra: { nom: 'Cawottes chercheuses', recharge: 13, portee: 16, instant: true },
    osa: { nom: 'Cawotte géante', recharge: 15, portee: 10, zone: 6 } } },
  koulosse: { nom: 'Fumée', teinte: '#79b54a', recharge: 13, portee: 10, zone: 3 },
  cochon: { nom: 'Bain de boue', teinte: '#8e6640', recharge: 12, portee: 10, zone: 3 },
  dcochon: { nom: 'Bain de boue', teinte: '#8e6640', recharge: 12, portee: 10, zone: 3 }, /* (les armes du Dragon Cochon, 13/11/2026 : « Bain de boue pour les 3 », Mathieu, le sort du Heaume) */
  corail: { nom: 'Corail', teinte: '#3aa6e0', recharge: 15, portee: 12, zone: 3, parClasse: { /* (les armes de la Tortue Corail, 05/11/2026 : un sort par classe ; instant : il part au clic, sans viser) */
    iop: { nom: 'Carapace de corail', teinte: '#f0604a', recharge: 16, instant: true }, cra: { nom: 'Geyser', teinte: '#3aa6e0', recharge: 12, portee: 12, zone: 3 }, osa: { nom: 'Galvanisation', teinte: '#5ccbf0', recharge: 15, instant: true } } },
  chene: { nom: 'Chêne Mou', teinte: '#86b84a', recharge: 16, portee: 10, zone: 1.4, parClasse: { /* (les armes du Chene Mou, 09/11/2026 : un sort par classe ; l'Osa d'abord, « Osa j'aime bien », Mathieu ; le Iop et le Cra a revoir) */
    iop: { nom: 'Étreinte du Chêne', teinte: '#86b84a', recharge: 13, instant: true }, cra: { nom: 'Tempête de feuilles', teinte: '#a8c24a', recharge: 14, portee: 12, zone: 2.2 }, /* (« ouais ok c'est bon », Mathieu, 09/11/2026) */
    osa: { nom: 'Bouture', teinte: '#86b84a', recharge: 16, portee: 10, zone: 1.4 } } },
  ancestral: { nom: 'Ancestral', teinte: '#a64dff', recharge: 13, portee: 10, zone: 3, parClasse: { /* (les armes de l'Ancestral maudit, 09/11/2026 : « pour les sorts je valide », Mathieu) */
    iop: { nom: 'Enfouissement', teinte: '#a64dff', recharge: 13, portee: 10, zone: 3 }, cra: { nom: 'Flèche maudite', teinte: '#a64dff', recharge: 12, portee: 14, zone: 1.2 }, osa: { nom: 'Têtes de l\'Ancestral', teinte: '#a64dff', recharge: 15, instant: true } } },
};
function mxc() { return (typeof MX_EN_COURS !== 'undefined' && MX_EN_COURS.v) || (typeof MULT_SRC !== 'undefined' && typeof SRC_DEG === 'string' && MULT_SRC[SRC_DEG]) || 1; } /* (le multiplicateur des cristaux du sort legendaire en cours, ou de la source des degats d'un effet differe ; 1 hors des sorts legendaires, 29zn-cristaux-barres.js) */
const sortLeg = (cle) => { const S = SORTS_LEG[cle]; return S && S.parClasse ? Object.assign({}, S, S.parClasse[classeDe()]) : S; }; /* (le sort d'une piece legendaire, pour ta classe) */
const legDe = (emp) => { const k = S_ && S_.equip && S_.equip[emp], o = k && obj(k), S = o && o.leg && SORTS_LEG[o.leg]; return S && !(S.parClasse && !S.parClasse[classeDe()]) ? o.leg : null; }; /* (un sort par classe pas encore fait : pas de bouton, 09/11/2026) */
const cdLeg = (emp) => emp === 'coiffe' ? 'cdLegC' : 'cdLegA';
function cibleLeg(portee) { const c = combat, pp = paysanMesh.position, d = (o) => Math.hypot(o.x - pp.x, o.z - pp.z);
  if (c.cible && c.cible.etat === 'actif' && d(c.cible) <= portee) return c.cible;
  return c.monstres.filter((o) => o.etat === 'actif' && d(o) <= portee).sort((a, b) => d(a) - d(b))[0] || null; }
function lancerLegAuto(emp) { /* (les bots de test : sur la cible, sans viser) */
  const c = combat; if (!c || c.fin || c.deroute != null) return; const cle = legDe(emp); if (!cle || (c[cdLeg(emp)] || 0) > 0) return;
  const cib = cibleLeg(sortLeg(cle).portee); if (cib) executerLeg(emp, { x: cib.x, z: cib.z }, true);
}
function executerLeg(emp, pt, compter, tire) {
  const c = combat; if (!c || c.fin) return; const cle = legDe(emp); if (!cle) return;
  if (cle === 'wa' && !tire && classeDe() === 'cra') { const L = ciblesCawottes(sortLeg('wa').portee); /* (les cawottes chercheuses : il tire vers le premier monstre, rien a portee et rien ne part) */
    if (!L.length) { const q = paysanMesh.position.clone(); q.y += 2.1; chiffre('Aucun monstre à portée', q, 'vol'); return; } pt = { x: L[0].x, z: L[0].z }; }
  const S = sortLeg(cle), pp = paysanMesh.position, st = statsPerso(), actifs = c.monstres.filter((o) => o.etat === 'actif'), x = pt.x, z = pt.z, y = solA(x, z);
  if (!tire) c[cdLeg(emp)] = S.recharge; if (compter && c.st) c.st.sorts++; if (Math.hypot(x - pp.x, z - pp.z) > 0.05) paysanMesh.userData.angle = Math.atan2(x - pp.x, z - pp.z); /* (un sort sur soi, au point du perso : il garde son cap, 16/11/2026) */
  { const r = typeof window.lancerLegSE === 'function' ? window.lancerLegSE(cle, pt, st, S) : null; if (r) { if (r === 'rate') c[cdLeg(emp)] = 0.5; majCombatHud(); return; } } /* (25/12/2026 : ceux du Sacrieur et de l'Enutrof, 29zzzzj-legendaires-sacri-enu.js) */
  if (emp === 'arme' && !tire && ((cle === 'wa' && classeDe() !== 'iop') || cle === 'koulosse' || cle === 'dcochon' || ((cle === 'corail' || cle === 'chene') && classeDe() !== 'iop') || (cle === 'ancestral' && classeDe() === 'cra'))) { /* (la Corail : la fleche du Cra vers le geyser, le fouet de l'Osa vers son Bouftou) */ /* (04/11/2026, « il se sert de son arc aussi pour les autres sorts ? sauf la coiffe », puis « et pour les autres classes ? », Mathieu) :
      l'arme d'abord, le sort ensuite. Le Cra decoche (vers le ciel pour la pluie de cawottes, sur le point vise pour la fumee) et le sort part a l'arrivee de la fleche ;
      l'Iop tranche vers le point vise, l'Osamodas y fait claquer son fouet, et le sort part au coup */
    const u = paysanMesh.userData, a = u.angle, cl = classeDe(); chemin = []; arrivee = null; c.ordre = false; paysanMesh.rotation.y = a; son(cl === 'cra' ? 'arc' : cl === 'osa' ? 'fouet' : 'epee');
    const iv = cle === 'corail' && cl === 'osa' && c.invoc, vers = cl === 'cra' && cle === 'wa' ? new T.Vector3(pp.x + Math.sin(a) * 2.5, pp.y + 9, pp.z + Math.cos(a) * 2.5) : iv ? new T.Vector3(iv.x, iv.m.position.y + 0.5, iv.z) : new T.Vector3(x, y + 0.3, z);
    if (iv) { u.angle = Math.atan2(iv.x - pp.x, iv.z - pp.z); paysanMesh.rotation.y = u.angle; }
    u.attaque = { t: 0, classe: cl, base: iv ? u.angle : a, tour: false, surFrappe: () => effetFrappe(cl, vers, () => { if (combat === c && !c.fin) executerLeg(emp, pt, false, true); }) }; return; }
  son('sort');
  if (cle === 'lucane') { if (window.couleeLucane) window.couleeLucane(pt, st, S); } /* (30/12/2026 : la Coulee d'ambre, 29zzzzzw-ambre-objets.js) */
  else if (cle === 'craq' && typeof couronneCraq === 'function' && osaRefonte()) couronneCraq(pt, st, S); /* (02/12/2026 : un sort par classe, a l'essai, 29zzh-couronne-craq.js) */
  else if (cle === 'craq') { /* le seisme : la terre s'ouvre la ou tu vises */
    seisme(x, y, z, S.zone);
    actifs.forEach((o) => { if (Math.hypot(o.x - x, o.z - z) < S.zone) blesser(o, Math.round(st.deg * 2), true); });
  } else if (cle === 'croc') { /* le Heaume de Crocabulia, un sort par classe (15/11/2026) : le souffle de feu en cone (court pour le Iop, etroit et long pour le Cra), le Dragonnet pour l'Osamodas */
    if (classeDe() === 'osa') dragonnet(pt, st);
    if (typeof cc2Actif === 'function' && cc2Actif()) son('souffleCroca');   /* (15/12/2026 : le souffle de dragon que Mathieu a choisi, sur son compte seulement (« Oui, sur mon compte », 15/12) ; le souffle du Roublard (flammeCourte) n'est plus joue ici ; « le dragonnet tu peux lui mettre le bruit aussi », Mathieu : a l'invocation du Dragonnet aussi, pas a chaque boule de feu) */
    if (classeDe() === 'osa') { /* (rien de plus) */ }
    else if (S.cercle) { cercleDeFeu(pp.clone(), S.portee); /* (le Iop : tout autour de lui, le corps des monstres compte) */
      actifs.forEach((o) => { if (Math.hypot(o.x - pp.x, o.z - pp.z) < S.portee + 0.3 * (o.d.ombre || 1)) { blesser(o, Math.round(st.deg * (S.mult || 2)), true); brulerCroc(o, st); } }); }
    else { const a = Math.atan2(x - pp.x, z - pp.z), ouv = S.ouv || 0.55;
      souffleDeFeu(pp, a, S.portee, null, ouv); /* (« pourquoi c'est des cercles au sol ? Faut que ce soit un souffle de feu, comme s'il crachait du feu de sa bouche », Mathieu : un jet de flammes, 22b-effets.js) */
      actifs.forEach((o) => { const d = Math.hypot(o.x - pp.x, o.z - pp.z); let e = Math.atan2(o.x - pp.x, o.z - pp.z) - a; e = Math.atan2(Math.sin(e), Math.cos(e));
        if (d < S.portee && Math.abs(e) < ouv + Math.atan2(0.3 * (o.d.ombre || 1), Math.max(0.5, d))) { blesser(o, Math.round(st.deg * (S.mult || 2)), true); brulerCroc(o, st); } }); } /* (le corps du monstre compte : un gros monstre au bord du jet est touche) */
  } else if (cle === 'wa') { /* LA PLUIE DE CAWOTTES, un sort par classe (16/11/2026) : le Cra, quatre cawottes chercheuses, chacune sur un monstre different a 8 cases (elles se
       partagent ceux qui sont la s'il y en a moins) ; le Iop, six cawottes en cercle autour de lui ; l'Osamodas, sa Cawotte geante (cawotteGeante). 2 fois tes degats par cawotte */
    const cl = classeDe();
    if (cl === 'osa') { if (osaRefonte()) lapinoOsa(pt, st, S); else cawotteGeante(pt, st, S); } /* (02/12/2026 : le Lapino remplace la Cawotte geante, a l'essai, 29zzg-osa-refonte.js) */
    else if (cl === 'iop' && typeof cc2Actif === 'function' && cc2Actif()) cawotteSoinIop(pt, S); /* (sur le compte de Mathieu seulement, 15/12/2026) */
    else { const L = cl === 'cra' ? ciblesCawottes(S.portee) : [], N = cl === 'cra' ? Math.min(cawottesCra(), L.length * CAWOTTES_PAR_CIBLE) : 6, c0 = c, dg = Math.round(st.deg * 2), DC = cl === 'cra' && L.length && typeof legDessine === 'function' && legDessine('cawottes') ? [] : null; /* (DC : leur dessin refait, 29zzzzze-leg-dessine.js) */
      if (cl === 'iop') { onde(pp.x, solA(pp.x, pp.z) + 0.05, pp.z, 2.6, '#f08a24', 0.4, 0.7); chiffre('Pluie de cawottes', new T.Vector3(pp.x, pp.y + 2.4, pp.z), 'gros'); }
      for (let k = 0; k < N && (cl !== 'cra' || L.length); k++) { const o = cl === 'cra' ? L[k % L.length] : null, a = k / N * Math.PI * 2 + Math.random() * 0.5, ret = k * (cl === 'cra' ? 0.12 : 0.07);
        const X = o ? o.x : pp.x + Math.sin(a) * 2.2, Z = o ? o.z : pp.z + Math.cos(a) * 2.2; if (DC) DC.push({ o, X, Z, d: ret + 0.2 }); else pluieCawotte(X, solA(X, Z), Z, ret);
        setTimeout(() => { if (combat !== c0 || c0.fin) return; const R = 1.4; /* (chacune frappe autour de son point de chute ; la chercheuse touche toujours son monstre) */
          c0.monstres.forEach((m) => { if (m.etat === 'actif' && (m === o || Math.hypot(m.x - X, m.z - Z) < R + 0.2 * (m.d.ombre || 1))) blesser(m, dg, true); }); }, (ret + 0.2) * 1000); }
      if (DC && DC.length) LEG_DESSIN.cawottes(new T.Vector3(pp.x + Math.sin(paysanMesh.userData.angle) * 2.5, pp.y + 9, pp.z + Math.cos(paysanMesh.userData.angle) * 2.5), DC); } /* (elles naissent la ou la fleche eclate) */
  } else if (cle === 'koulosse') nuageLeg(x, z); /* la fumee : un nuage la ou tu vises */
  else if (cle === 'cochon' || cle === 'dcochon') boueLeg(x, z, S.zone, st); /* le bain de boue : une flaque la ou tu vises, les monstres dedans restent colles */
  else if (cle === 'royal') chargeRoyale(pt, st); /* la charge : tete baissee vers ou tu vises */
  else if (cle === 'chafer') lanceOsPerso(pt, st); /* la lance d'os : en ligne droite, plus forte de loin */
  else if (cle === 'bworker') hacheLancee(x, z, S.zone, st); /* la hache lancee : elle retombe la ou tu vises */
  else if (cle === 'moon') bondMoon(x, z, S.zone, st); /* le bond de Moon : le marteau abattu la ou tu vises */
  else if (cle === 'corail') sortCorail(x, y, z, S, st); /* les armes de la Corail : un sort par classe */
  else if (cle === 'chene') { const cl = classeDe(); if (cl === 'osa') boutureOsa(pt, st); else if (cl === 'cra') tempeteFeuilles(x, z, st); else etreinteChene(st); } /* les armes du Chene Mou : un sort par classe */
  else if (cle === 'ancestral') { const cl = classeDe(); if (cl === 'osa') tetesOsa(st); else if (cl === 'cra') flecheMaudite(x, z, st); else enfouissementIop(pt, st); } /* les armes de l'Ancestral maudit */
  majCombatHud();
}
/* LES SORTS DES COIFFES DU BOUFTOU ROYAL ET DU CHAFER CUIRASSE (02/11/2026, « faut rajouter un sort sur la coiffe du Chafer et du Bouftou, les sorts ultimes
   des boss quoi », Mathieu) : leur attaque de boss, a la main du perso, en ligne droite vers ou tu vises. Leurs pouvoirs d'avant restent en plus.
   La Charge : tete baissee comme le Bouftou Royal, jusqu'au premier obstacle (5 cases au plus) ; chaque monstre sur ton passage prend 2 fois tes degats,
   est bouscule sur le cote et reste sonne 1 s (0,5 s un boss, qui ne bouge pas) ; l'air claque devant toi, la poussiere derriere ; au bout, le choc */
function chargeRoyale(pt, st) {
  const pp = paysanMesh.position, u = paysanMesh.userData, de = pp.clone(), c0 = combat, a = Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? Math.atan2(pt.x - pp.x, pt.z - pp.z) : paysanMesh.rotation.y, dx = Math.sin(a), dz = Math.cos(a);
  let L = 0; while (L < PORTEE_CHARGE && solSort(de.x + dx * (L + 0.25), de.z + dz * (L + 0.25))) L += 0.25; /* (jusqu'au premier obstacle) */
  const fin = { x: de.x + dx * L, z: de.z + dz * L }, duree = Math.max(0.15, L / 26), touches = new Set(), dir = new T.Vector3(dx, 0, dz);
  chemin = []; arrivee = null; combat.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.charge = true;
  const fant = fantomes(paysanMesh, 4, '#f0c96a', 1.4); secousse(0.08, 0.2); poussiere(de.x, de.y, de.z, 8, 0.8, '#d8c6a0'); onde(de.x, de.y, de.z, 1.3, '#f4e2b0', 0.3, 0.7);
  let t = 0, poudre = 0, choc = 0;
  effets.push((dt) => { t += dt; const k = Math.min(1, t / duree), x = de.x + (fin.x - de.x) * k, z = de.z + (fin.z - de.z) * k, cel = caseIci(x, z);
    u.y = hauteurSol(x, z, cel); paysanMesh.position.set(x, u.y, z); paysanMesh.rotation.y = a; fant.maj(dt, 1 - 0.5 * k);
    if ((poudre += dt) > 0.025) { poudre = 0; emettre(FX_FUM, 1, { x: x - dx * 0.5, y: u.y + 0.2, z: z - dz * 0.5, v: [-dx * 1.5, fxEntre(0.4, 0.9), -dz * 1.5], vie: [0.4, 0.7], taille: [0.4, 1.0], c: ['#e6d6b2', '#cdb98f'], a: 0.5, frein: 2.5 }); }
    if ((choc += dt) > 0.07) { choc = 0; anneauChoc(new T.Vector3(x + dx * 0.8, u.y + 0.8, z + dz * 0.8), dir, 0.3, 1.0, 0.22, '#f6e2a8'); } /* (l'air qui claque devant lui) */
    if (combat === c0 && !c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || touches.has(o) || Math.hypot(o.x - x, o.z - z) > 1.0 + 0.3 * (o.d.ombre || 1)) return; touches.add(o);
      etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 1.0, '#f6d27a'); secousse(0.1, 0.12); blesser(o, Math.round(st.deg * 2), true); if (o.etat !== 'actif') return;
      o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? 0.5 : 1) * mxc()); if (!o.d.boss) bousculer(o, a, x, z); });
    if (k < 1) return false;
    fant.fin(); u.charge = false; if (cel && praticable(cel)) u.cellule = cel;
    secousse(0.16, 0.25); onde(fin.x, u.y, fin.z, 1.8, '#ffffff', 0.3, 0.9); onde(fin.x, u.y, fin.z, 2.4, '#f0c96a', 0.5, 0.7); poussiere(fin.x, u.y, fin.z, 12, 1.4, '#d8c6a0'); mottes(fin.x, u.y, fin.z, 8, 0.9); return true; });
}
function bousculer(o, a, x, z) { /* le monstre est projete sur le cote de la charge, 1,6 plus loin en 0,2 s, s'il y a du sol */
  if (o.ancre) return; /* (le Chene Mou enracine, 08/11/2026) */
  const s = Math.sign(Math.cos(a) * (o.x - x) - Math.sin(a) * (o.z - z)) || 1, X = o.x + Math.cos(a) * s * 1.6, Z = o.z - Math.sin(a) * s * 1.6; if (!solSort(X, Z)) return;
  const x0 = o.x, z0 = o.z, c0 = combat; let t = 0; deplacerMonstreMulti(o, X, Z, 0.2);
  effets.push((dt) => { t += dt / 0.2; if (combat !== c0 || o.etat !== 'actif') return true; const k = Math.min(1, t), e = 1 - (1 - k) * (1 - k); o.x = x0 + (X - x0) * e; o.z = z0 + (Z - z0) * e; return k >= 1; });
}
function deplacerMonstreMulti() { /* (01/12/2026) rien en solo : au labo a plusieurs, chez un invite, le monstre bouscule ou tire par son sort est deplace aussi chez le chef (29zs) */ }
/* La Lance d'os : comme le Chafer Cuirasse, tu la jettes en ligne droite (6 cases) ; elle transperce tous les monstres sur son passage, plus forte a chaque
   case parcourue (1,5 fois tes degats, plus 0,25 par case : 3 fois au bout), dans un sillage a l'esprit (son element), et se plante au bout */
function lanceOsPerso(pt, st) {
  const pp = paysanMesh.position, u = paysanMesh.userData, c0 = combat, a = Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? Math.atan2(pt.x - pp.x, pt.z - pp.z) : paysanMesh.rotation.y, dir = new T.Vector3(Math.sin(a), 0, Math.cos(a));
  chemin = []; arrivee = null; combat.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.attaque = { t: 0, classe: classeDe(), base: a, tour: false, surFrappe: () => {} }; /* (le geste de lancer) */
  const p0 = pp.clone(), de = pp.clone().addScaledVector(dir, 0.5), fin = pp.clone().addScaledVector(dir, porteeLance()); de.y += 1.15; fin.y = solA(fin.x, fin.z) + 0.3;
  const os = lanceOs(), touches = new Set(), C = (AURAS.esprit || {}).c || ['#ffffff', '#cfe7ff'], vol = 0.45, avant = new T.Vector3(); os.scale.setScalar(0.55); os.position.copy(de); os.lookAt(fin); scene.add(os);
  secousse(0.05, 0.12); flashLumiere(de.x, de.y, de.z, '#e8f2ff', 1.5, 5, 0.2);
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0) { jeter(os); return true; } const k = Math.min(1, t / vol); avant.copy(os.position); os.position.lerpVectors(de, fin, k); os.position.y += Math.sin(k * Math.PI) * 0.35;
    if (os.position.distanceToSquared(avant) > 1e-6) os.lookAt(os.position.clone().multiplyScalar(2).sub(avant));
    traineeFleche(os.position); emettre(FX_LUM, 2, { x: os.position.x, y: os.position.y, z: os.position.z, r: 0.2, v: [0, 0.5, 0], vie: [0.35, 0.6], taille: [0.14, 0.02], c: C });
    if (Math.random() < 0.5) emettre(FX_FUM, 1, { x: os.position.x, y: os.position.y, z: os.position.z, vie: [0.25, 0.4], taille: [0.2, 0.45], c: ['#efe6cf', '#d8cfb8'], a: 0.5 });
    if (!c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || touches.has(o) || Math.hypot(o.x - os.position.x, o.z - os.position.z) > 0.7 + 0.25 * (o.d.ombre || 1)) return; touches.add(o);
      const f = multLance(Math.hypot(o.x - p0.x, o.z - p0.z) / 2); etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 0.9, '#efe6cf'); blesser(o, Math.round(st.deg * f), true);
      if (f >= 2) chiffre('De loin ×' + String(Math.round(f * 10) / 10).replace('.', ','), new T.Vector3(o.x, o.m.position.y + o.haut + 0.6, o.z), 'gros'); });
    if (k < 1) return false;
    impactElement('esprit', fin.x, fin.z, 1.2); const y0 = os.position.y; let s2 = 0;
    effets.push((d3) => { s2 += d3; if (combat !== c0) { jeter(os); return true; } if (s2 > 1.0) os.position.y = y0 - (s2 - 1.0) * 1.5; if (s2 > 1.6) { jeter(os); return true; } return false; }); /* (plantee au sol, puis elle s'enfonce) */
    return true; });
}
/* La Hache lancee (Casque du Bworker, 02/11/2026, « go bworker ouais », Mathieu) : comme le Bworker, tu lances ta grande hache en cloche la ou tu vises
   (5 cases au plus) ; elle tournoie, retombe et fend le sol (la terre, son element) : 2,5 fois tes degats sur 1 case autour ; elle reste plantee un instant */
function hacheLancee(x, z, R, st) {
  const pp = paysanMesh.position, u = paysanMesh.userData, c0 = combat, a = Math.atan2(x - pp.x, z - pp.z), d = Math.hypot(x - pp.x, z - pp.z), vol = Math.max(0.35, Math.min(0.6, d / 16));
  chemin = []; arrivee = null; combat.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.attaque = { t: 0, classe: classeDe(), base: a, tour: false, surFrappe: () => {} }; /* (le geste de lancer) */
  /* (17/11/2026 : la hache courte du nouveau Bworker, js/27d-bworks-v2.js ; sinon l'ancienne. Visible des le lancer : armeJet, quand les nouveaux Bworks
     sont charges, rend la hache du Bworker cachee jusqu'a son geste, et celle du joueur restait invisible) */
  const arme = (typeof hacheJoueurBw === 'function' && hacheJoueurBw()) || armeJet('hache', 0.6); arme.visible = true; if (armeJet.derniere === arme) armeJet.derniere = null;
  const de = new T.Vector3(pp.x + Math.sin(a) * 0.4, pp.y + 1.5, pp.z + Math.cos(a) * 0.4), y = solA(x, z), vers = new T.Vector3(x, y + 0.4, z), H = 1.6 + d * 0.12;
  arme.position.copy(de); scene.add(arme); secousse(0.05, 0.12);
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0) { jeter(arme); return true; } const k = Math.min(1, t / vol);
    arme.position.lerpVectors(de, vers, k); arme.position.y += Math.sin(k * Math.PI) * H; arme.rotation.set(-1.2 - k * Math.PI * 4, a, 0); traineeFleche(arme.position); /* (elle tournoie en cloche) */
    if (k < 1) return false;
    arme.rotation.set(-2.3, a, 0); arme.position.y = y + 0.2; impactElement('terre', x, z, R * 1.1); secousse(0.16, 0.28);
    if (!c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < R + 0.25 * (o.d.ombre || 1)) { etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 0.9, '#ffd27a'); blesser(o, Math.round(st.deg * 2.5), true); } });
    let s2 = 0; effets.push((d3) => { s2 += d3; if (combat !== c0) { jeter(arme); return true; } if (s2 > 1.0) arme.position.y -= d3 * 2; if (s2 > 1.5) { pouf(x, y, z, 1.2, '#9aa3ad'); jeter(arme); return true; } return false; }); /* (plantee, puis elle s'enfonce) */
    return true; });
}
/* LE BOND DE MOON (l'arme legendaire de Moon, 02/11/2026, « fais l'item legendaire du Moon, c'est son marteau ; le sort c'est le saut avec le coup de
   marteau », Mathieu) : comme Moon qui bondit de loin pour ecraser l'endroit ou tu es, tu sautes tres haut vers ou tu vises (5 cases au plus), son
   marteau-caisse leve au-dessus de la tete, et tu l'abats en retombant : sa caisse s'ecrase au centre du cercle vise (tu retombes juste avant), 3 fois tes
   degats autour, les monstres touches sonnes 1 s (0,5 s un boss). Le marteau : celui du Iop (equipements-moon), en grand, pour les trois classes */
const PORTEE_BOND_MOON = 10;
/* (25/11/2026, « le marteau de Moon, accelere un peu le saut, on a l'impression de faire un saut au ralenti », Mathieu) : 0,45 s au lieu de 0,65, et il ne monte
   plus en arc regulier (un sinus) : il monte vite, plane a peine au sommet (aux 42 % du saut) et retombe en accelerant sur son marteau */
const BOND_MOON = { duree: 0.45, haut: 2.4, sommet: 0.42 };
const hauteurBondMoon = (k) => { const a = BOND_MOON.sommet; if (a === 0.5) return Math.sin(k * Math.PI); const u = k < a ? (a - k) / a : (k - a) / (1 - a); return 1 - u * u; }; /* (sommet 0,5 : l'ancien saut, pour comparer) */
function bondMoon(x0, z0, R, st) {
  const pp = paysanMesh.position, u = paysanMesh.userData, c0 = combat, cible = pointSort({ x: x0, z: z0 }, PORTEE_BOND_MOON), de = pp.clone(), D = BOND_MOON.duree;
  const L0 = Math.hypot(cible.x - de.x, cible.z - de.z), a = L0 > 0.05 ? Math.atan2(cible.x - de.x, cible.z - de.z) : paysanMesh.rotation.y, dx = Math.sin(a), dz = Math.cos(a), recul = Math.min(2.0, L0);
  const x = cible.x - dx * recul, z = cible.z - dz * recul, y = solA(cible.x, cible.z); /* (il retombe un peu avant : c'est la caisse du marteau qui tombe au centre) */
  chemin = []; arrivee = null; combat.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.charge = true; u.enVol = true; /* (en l'air : rien ne l'atteint, 07/11/2026) */
  const DM = typeof legDessine === 'function' && legDessine('moon') ? LEG_DESSIN.moon : null; /* (27/12/2026 : son dessin refait, 29zzzzze-leg-dessine.js ; memes degats, meme saut) */
  const V = VISUELS['equipements-moon'] && VISUELS['equipements-moon'].getObjectByName('Arme_epee_moon'), propre = !V, mart = V ? (DM ? DM.marteau(V) : V.clone(true)) : armeJet('hache', 1.1);
  const ranger = () => { if (propre) jeter(mart); else scene.remove(mart); }; /* (le clone partage les maillages du modele charge : on ne les libere pas) */
  mart.rotation.order = 'YXZ'; mart.scale.setScalar(V ? 1.9 : 1); mart.traverse((o) => { o.raycast = () => {}; }); scene.add(mart);
  const abat = (k) => k < 0.72 ? -0.45 - 0.25 * Math.sin(k / 0.72 * Math.PI) : -0.45 + 2.2 * Math.min(1, (k - 0.72) / 0.28) ** 2; let lance = false;
  if (DM) DM.envol(de); else { poussiere(de.x, de.y, de.z, 8, 0.9, '#d8c6a0'); onde(de.x, de.y, de.z, 1.4, '#f4e2b0', 0.3, 0.7); } secousse(0.06, 0.15);
  let t = 0, frappe = false, trace = 0;
  effets.push((dt) => { t += dt; if (combat !== c0) { ranger(); u.charge = false; u.enVol = false; return true; }
    const k = Math.min(1, t / D), X = de.x + (x - de.x) * k, Z = de.z + (z - de.z) * k, cel = caseIci(X, Z); u.y = hauteurSol(X, Z, cel);
    if (!frappe) { paysanMesh.position.set(X, u.y + hauteurBondMoon(k) * BOND_MOON.haut, Z); paysanMesh.rotation.y = a; }
    const sw = abat(k); /* (leve au-dessus de la tete, un peu en arriere, puis abattu vers l'avant) */
    const P = paysanMesh.position; mart.position.set(P.x + dx * 0.25, P.y + 1.0, P.z + dz * 0.25); mart.rotation.set(Math.min(1.75, sw), a, 0);
    if (DM && !lance && k >= DM.T0) { lance = true; const m1 = V ? 1.17 * 1.9 : 1.17, yF = solA(x, z); DM.croissant(D, (q) => { const px = de.x + (x - de.x) * q + dx * 0.25, pz = de.z + (z - de.z) * q + dz * 0.25, py = yF + hauteurBondMoon(q) * BOND_MOON.haut + 1, w = Math.min(1.75, abat(q)), h = Math.sin(w) * m1; return [new T.Vector3(px + dx * h, py + Math.cos(w) * m1, pz + dz * h), new T.Vector3(px, py, pz)]; }); } /* (le chemin de la caisse, du haut jusqu'au sol) */
    if (!DM && (trace += dt) > 0.03 && k > 0.72 && !frappe) { trace = 0; lueur(mart.localToWorld(new T.Vector3(0, 1.17, 0)), '#ffd27a', 1.2, 0.25); }
    if (k < 1) return false;
    if (!frappe) { frappe = true; u.charge = false; u.enVol = false; if (cel && praticable(cel)) u.cellule = cel; P.y = u.y;
      let colle = 0; if (!DM) { impactMarteau(cible.x, y, cible.z); solFendu(cible.x, y, cible.z, R); mottes(cible.x, y, cible.z, 12, 1.2); poussiere(cible.x, y, cible.z, 14, R, '#d8c6a0'); }
      if (!c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - cible.x, o.z - cible.z) > R + 0.25 * (o.d.ombre || 1)) return;
        if (!DM) etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 1.1, '#ffd27a'); blesser(o, Math.round(st.deg * 3), true); if (o.etat === 'actif') { const cb = (o.d.boss ? 0.5 : 1) * mxc(); o.bloqueT = Math.max(o.bloqueT || 0, cb); colle = Math.max(colle, cb); } }); if (DM) DM.impact(cible.x, y, cible.z, R, colle || 0.5); } /* (les cailloux flottent le temps de l'etourdissement) */
    const r = t - D; if (DM) { if (!DM.ranger(mart, r, V ? 1.9 : 1)) return false; ranger(); return true; } if (r > 0.35) mart.scale.multiplyScalar(Math.max(0, 1 - dt * 8)); /* (le marteau reste un instant, puis disparait) */
    if (r > 0.6) { ranger(); return true; } return false; });
}
function majLegendaire(dt) { /* la recharge des deux sorts legendaires */
  const c = combat; if (!c || c.fin) return; if (c.carapace > 0) c.carapace -= dt; /* (la Carapace de corail court) */
  const r = dt * (1 + 0.15 * nbBonus('recharge') + (c.boostRecharge || 0)); c.cdLegC = Math.max(0, (c.cdLegC || 0) - r); c.cdLegA = Math.max(0, (c.cdLegA || 0) - r);
  RANGS_BASE.forEach((n) => { const k = 'cdB' + n; if (c[k] > 0) c[k] = Math.max(0, c[k] - r); }); /* (les sorts de base des niveaux 30, 60 et 90, 29zzz-sorts-base.js) */
}
function majEtatSort(id, cd) { /* sous un bouton : « prêt », ou « prêt dans 12 s » (« 12 s » au doigt) ; reecrit seulement quand ca change */
  const t = cd > 0 ? '<span class="long">prêt dans </span>' + Math.ceil(cd) + ' s' : 'prêt', el = $(id); if (el._t !== t) { el._t = t; el.innerHTML = t; }
}
/* LES TOUCHES DES LEGENDAIRES A LA SUITE (08/11/2026, « j'ai que l'arme, elle est sur mon bouton 4 : j'ai 1, 2 et 4, pas le 3 ; ou alors automatiquement, quand
   t'as une seule legendaire c'est le 3, quand t'en as deux ca fait 3, 4 », Mathieu) : une seule (coiffe ou arme) prend le 3 ; les deux : la coiffe en 3, l'arme en 4.
   Le numero affiche sur le bouton suit (data-touche) */
function majBoutonsBase(c) { /* UN SEUL SORT EQUIPE, COMME L'ULTI (15/12/2026, « Un seul sort équipé », Mathieu) : les trois boutons en plus restent caches ; le bouton du sort
   prend l'icone et le nom du sort choisi dans la fiche du perso (sortChoisi, 29zzz-sorts-base.js), sa recharge est suivie plus haut */
  RANGS_BASE.forEach((n) => { const b = $('b-base' + n); if (b) b.hidden = true; }); document.body.classList.remove('sorts-base');
  const n = c && typeof sortChoisi === 'function' ? sortChoisi() : null, r = $('sort-rond'); if (!n || !r) return; const S = sortBase(n);
  if (!r.querySelector('img[data-sb="' + n + '"]')) r.innerHTML = '<img class="trois-d" data-sb="' + n + '" src="assets/icones/' + S.icone + '.png?v=' + VERSION_MODELES + '" alt=""><span>' + S.nom + '</span>';
}
const empTouche = (k) => { const co = !!(combat && legDe('coiffe')), ar = !!(combat && legDe('arme')); return k === 3 ? (co ? 'coiffe' : ar ? 'arme' : null) : (co && ar ? 'arme' : null); };
const legTouche = (k) => { const e = empTouche(k); if (e) lancerLeg(e); };
function majBoutonsLeg() { /* les boutons 3 et 4 : seulement si on porte une coiffe ou une arme legendaire a sort */
  const c = combat; majBoutonsBase(c); if (typeof majToucheSorts === 'function') majToucheSorts(); else { const co = !!(c && legDe('coiffe')); $('leg-coiffe-rond').dataset.touche = '3'; $('leg-arme-rond').dataset.touche = co ? '4' : '3'; } /* (les touches reglees dans Options > Commandes) */ [['coiffe', 'cdLegC'], ['arme', 'cdLegA']].forEach(([emp, cd]) => { const b = $('b-leg-' + emp), cle = c && legDe(emp); b.hidden = !cle; if (!cle) return;
    const S = sortLeg(cle), r = $('leg-' + emp + '-rond'), k = S_.equip[emp];
    if (r.dataset.cle !== k + classeDe() + S.nom) { r.dataset.cle = k + classeDe() + S.nom; r.innerHTML = '<img src="assets/icones/' + iconeObjet(k) + '.png?v=' + VERSION_MODELES + '" alt=""><span>' + S.nom + '</span>'; r.style.setProperty('--teinte', S.teinte); }
    r.style.setProperty('--cd', (100 * (c[cd] || 0) / S.recharge).toFixed(1) + '%'); b.classList.toggle('pret', !(c[cd] > 0)); majEtatSort('leg-' + emp + '-etat', c[cd] || 0); });
}
/* LES QUATRE BOUTONS DE SORT (refonte du 16/10/2026) : 1 le sort de classe, 2 l'ulti, 3 et 4 les sorts des coiffes et armes legendaires.
   Une seule regle pour les armer (armerSort) : retoucher le bouton annule la visee ; rien tant que la recharge court ; rien sans monstre a viser.
   Chaque bouton dit ce qu'on vise (visee) et ce qui part au clic (tirer). Un nouveau sort : une entree ici et sa fonction d'effet. */
const viseeClasse = () => ({ osa: { id: 'invoc', rayon: RAYON_INVOC, teinte: '#b48cff', portee: PORTEE_INVOC }, cra: { ligne: true, teinte: '#ffe08a' },
  iop: { id: 'bond', rayon: RAYON_BOND, teinte: '#ffe08a', portee: PORTEE_BOND } })[classeDe()]; /* (iop : on vise ou sauter, « qu'on puisse nous-meme cibler ou on saute », Mathieu, 12/10/2026) */
const boutonLeg = (emp) => ({ cd: cdLeg(emp), dispo: () => !!legDe(emp),
  refus: () => (legDe(emp) !== 'corail' || classeDe() !== 'osa' ? '' : osaRefonte() ? (invocsOsa(combat).length ? '' : 'Invoque d\'abord : la Galvanisation renforce tes invocations.') : combat && combat.invoc ? '' : 'Invoque d\'abord ton Bouftou : la Galvanisation le renforce.'),
  visee: () => { const cle = legDe(emp), S = sortLeg(cle); return { quoi: 'leg', emp, cle, rayon: S.zone || 1, portee: S.portee, teinte: S.teinte, cone: !!S.ouv && !S.instant, ouv: S.ouv, ligne: !!S.ligne, largeur: S.largeur, libre: true, instant: !!S.instant }; }, /* (la zone au sol, la portee autour du perso ; ligne : la bande de la charge ou de la lance) */
  tirer: (v, pt) => { annulerVisee(); executerLeg(v.emp, v.instant ? { x: paysanMesh.position.x, z: paysanMesh.position.z } : v.cone || v.ligne ? { x: pt.x, z: pt.z } : pointLibre(pt, v.portee), true); } });
/* la portee du coup fatal (Colere de Iop, Fleche fatale, Morsure du Dragoeuf) : celle de l'attaque de ta classe (06/11/2026, « on ne voit pas la portee, et ca te fait
   avancer vers la cible si tu n'as pas la PO », Mathieu : un cercle pendant la visee, et hors de portee le sort ne part pas au lieu de faire marcher le perso) */
/* LES SORTS DE BASE DES NIVEAUX 30, 60 ET 90 (15/12/2026, « on a plusieurs ultis, mais toujours le meme sort de base ; on ferait pas des nouveaux sorts ? », puis
   « go les 3, niveau 30 / 60 / 90 » et « 3 sorts par classe », Mathieu) : trois boutons de plus, un par sort, qui apparaissent au niveau du sort. Les sorts eux-memes,
   classe par classe, sont dans 29zzz-sorts-base.js (SORTS_BASE) ; ils sortent avec la refonte des persos (sortsBaseActifs). Un sort : { nom, niv, recharge, teinte,
   visee() : ce qu'on vise (comme boutonLeg), lancer(pt, v) : son effet (false : refuse, la recharge ne part pas) } */
const RANGS_BASE = typeof AVANT_ICI !== 'undefined' && AVANT_ICI ? [30, 60, 90, 120] : [30, 60, 90]; /* (120 : 01/01/2027, « pense à faire les sorts niveaux 120 de toutes les classes », Mathieu ; a l'essai, un sort par classe pose par poserSort120, 29zzzzzzu-sorts-120.js) */
/* (le niveau demande ; le sort 120 s'essaie a tout niveau sur le compte de Mathieu, sauf la ou il y a un classement : l'ile des boss et l'Arene ; l'Arene dev reste ouverte) */
const nivSortOk = (n) => (NIV_ESSAI || niveau(S_.xp)) >= n || (n === 120 && compteMoi() && !(combat && (combat.genre === 'ile' || (combat.genre === 'arene' && !combat.dev))));
const sortBase = (n) => { const L = typeof SORTS_BASE !== 'undefined' && typeof sortsBaseActifs === 'function' && sortsBaseActifs() ? SORTS_BASE[classeDe()] : null, S = L && L[n]; return S && nivSortOk(n) ? S : null; };
const boutonBase = (n) => ({ cd: 'cdB' + n, dispo: () => !!sortBase(n), refus: () => { const S = sortBase(n); return S && S.refus ? S.refus() : ''; },
  visee: () => { const S = sortBase(n), v = S.visee ? S.visee() : { instant: true }; return Object.assign({ quoi: 'base', n, teinte: S.teinte }, v); },
  tirer: (v, pt) => { annulerVisee(); const S = sortBase(n), c = combat; if (!S || !c || c.fin) return; const q = v.instant ? { x: paysanMesh.position.x, z: paysanMesh.position.z } : pt;
    if (S.lancer(q, v) === false) return false; c['cdB' + n] = S.recharge; if (c.st) c.st.sorts++; if (typeof annoncerMulti === 'function') annoncerMulti({ k: 'base', n, x: q ? q.x : 0, z: q ? q.z : 0 }); } });
const porteeMono = () => ((STATS_CLASSE[classeDe()] || {}).portee || S) + S + (classeDe() === 'osa' ? 2 * S : 0); /* (une case de plus que l'attaque, 07/11/2026 : « augmente aussi un peu la portee », Mathieu ; la Morsure du Dragoeuf de l'Osamodas, deux cases de plus encore, 6 en tout : « augmente la portee stp », Mathieu, 07/11/2026 au soir) */
const BOUTONS_SORT = {
  sort: { cd: 'cdSort', visee: () => Object.assign({ quoi: 'sort' }, viseeClasse()),
    tirer: (v, pt) => { annulerVisee(); if (combat.st) combat.st.sorts++; son('sort'); if (v.id === 'invoc') { invoquer(pt); combat.cdSort = RECHARGE_INVOC; } else if (v.id === 'bond') bondIop(pt); else flechePercante(pt); } },
  ulti: { cd: 'cdUlti', refus: () => S_.ulti ? '' : niveau(S_.xp) >= NIV_ULTI ? 'Choisis ton ulti dans ta fiche (Perso, onglet Classe et sorts), après ce combat.' : 'L\'ulti se débloque au niveau ' + NIV_ULTI + '.',
    visee: () => { const id = S_.ulti; if ((id === 'zone' || id === 'gel') && classeDe() === 'iop') return { quoi: 'ulti', id, instant: true }; /* (02/12/2026 : l'Epee de givre aussi, givreIop) */ /* (17/11/2026, « il veut plus avoir à cibler, quand il appuie sur la touche ça s'enclenche direct, sans que ça le déplace », Mathieu : la Tempête de lames part sur place) */ return { quoi: 'ulti', id, rayon: id === 'mono' ? 0.75 : id === 'zone' ? 2.8 : 3, teinte: ULTIS[id].teinte, portee: id === 'mono' ? porteeMono() : undefined }; }, /* (le coup fatal montre sa portee, 06/11/2026) */
    tirer: (v, pt) => { if (v.id === 'mono') { const m = monstreVise(pt, 2.2); if (!m) { toast('Vise un monstre.'); annulerVisee(); return false; }
        { const pp = paysanMesh.position; if (Math.hypot(m.x - pp.x, m.z - pp.z) > porteeMono()) { toast('Trop loin : ' + nomUlti('mono') + ' porte à ' + String(Math.round(porteeMono() / S * 2) / 2).replace('.', ',') + ' case' + (porteeMono() > S ? 's' : '') + '. Rapproche-toi.'); annulerVisee(); return false; } } /* (refuse : la visee s'annule et le clic deplace le perso, « des fois je peux pas bouger », Mathieu, 07/11/2026 ; avant, chaque clic retentait le sort) */ /* (avant : le perso marchait vers la cible, 06/11/2026) */
        annulerVisee(); if (combat.st) combat.st.sorts++; executerUlti('mono', m); return; } /* (le coup fatal : un monstre) */
      annulerVisee(); if (combat.st) combat.st.sorts++; son('sort'); executerUlti(v.id, null, pt || (v.instant ? paysanMesh.position.clone() : pt)); } }, /* (instant : sur place, la ou il est) */
  coiffe: boutonLeg('coiffe'), arme: boutonLeg('arme'),
  b30: boutonBase(30), b60: boutonBase(60), b90: boutonBase(90), b120: boutonBase(120), /* (les sorts de base des niveaux 30, 60 et 90 : ici pour que les enveloppes posees au chargement les voient, 29zu) */
};
function armerSort(bouton) {
  const c = combat; if (!c || c.fin || c.deroute != null) return; /* (a terre : plus de sort) */ const B = BOUTONS_SORT[bouton];
  if (B.dispo && !B.dispo()) return;
  if (visee && visee.bouton === bouton) { annulerVisee(); return; } /* retoucher le bouton annule */
  if (B.refus) { const r = B.refus(); if (r) { toast(r); return; } }
  if ((c[B.cd] || 0) > 0) return;
  if (!c.monstres.some((o) => o.etat === 'actif')) { toast('Aucun monstre à viser pour l\'instant.'); return; }
  const v = Object.assign({ bouton }, B.visee()); if (v.instant) { B.tirer(v, null); return; } /* (un sort sur soi, la Carapace de corail, la Galvanisation : il part au clic) */
  viser(v);
}
function tirerVisee(pt) { const v = visee; if (!v || !combat || combat.fin) { annulerVisee(); return; } return BOUTONS_SORT[v.bouton].tirer(v, pt); } /* (false : le sort a ete refuse, le clic sert a autre chose) */
function lancerSort() { armerSort('sort'); }
function lancerUlti() { armerSort('ulti'); }
function lancerLeg(emp) { armerSort(emp); }
const VEC_INVOC = new T.Vector3();
const CHUTE_INVOC = 0.22;
/* LES INVOCATIONS DE L'OSAMODAS VONT AUSSI VITE QUE LUI (02/12/2026, « il faudrait également que toutes les invocations de l'osa ai au minimum la vitesse de déplacement
   de leur porteur, ou au moins 80% », puis au formulaire « 100 % de la tienne », Mathieu) : le Bouftou (3,5 avant), le Tronknyde (2,6), le Dragonnet (3,2) et le Lapino
   marchent a la vitesse de leur porteur, bottes, equipement, pot de Citron et Meute compris (5,3 de base, 5,83 avec la Meute) ; jamais moins que leur vitesse d'avant.
   Les ralentissements que subit l'Osamodas (vase, serum) ne les touchent pas. */
/* LA REFONTE DES INVOCATIONS DE L'OSAMODAS EST A L'ESSAI (02/12/2026, « les modifications push rien pour le moment si jamais on fera tous nos test avant », puis au
   formulaire « Mon mode test en ligne », Mathieu) : la vitesse des invocations, le Dragonnet a 35 %, la Galvanisation pour toutes, l'entrave du Tronknyde, les Tetes a
   5 cases et le Lapino ne valent que dans le mode test. Hors mode test, tout marche comme avant le 02/12/2026. A LA SORTIE POUR TOUS : OSA_REFONTE.tous = true
   (et les anciens chemins pourront partir). En groupe, celui qui lance dit a ses coequipiers s'il joue la refonte (P.r, 29zs-multi-combat.js) : son sort est rejoue
   chez eux comme chez lui, quel que soit leur propre reglage. OSA_REFONTE.essai : pour le banc. */
const OSA_REFONTE = { tous: true, essai: false }; /* (SORTIE POUR TOUS le 02/12/2026 au soir : « ok tout est good », puis « Oui, sortie pour tous » au formulaire, Mathieu) */
const osaRefonte = () => { if (typeof REJEU !== 'undefined' && REJEU.actif) return !!REJEU.actif.osaRef; return OSA_REFONTE.tous || OSA_REFONTE.essai || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST); };
const vitessePorteurOsa = () => VITESSE * VITESSE_OSA * (niv('bottes') ? 1 + BOTTES : 1) * (typeof vitDepEquip === 'function' ? 1 + vitDepEquip() / 100 : 1) * (combat && combat.citron ? VITESSE_CITRON : 1) * (meuteActive() ? 1 + MEUTE : 1);
const vitInvocOsa = (base) => (osaRefonte() ? Math.max(base, vitessePorteurOsa()) : base);
/* LA GALVANISATION VAUT POUR TOUTES LES INVOCATIONS (02/12/2026, « Fouet tortue, le boost concerne uniquement le bouftou je crois, il faudrait que ça boost toutes ses
   invocations », Mathieu) : le sort pose son effet sur le combat (galvaT, le temps qu'il reste ; galvaM, les cristaux). Le Bouftou garde son habit d'eau (iv.galva),
   pose aussi sur un Bouftou invoque pendant l'effet ; le Dragonnet, le Tronknyde, les Tetes, le Lapino et la Tourelle a cawottes lisent galvaDegOsa (+30 % de degats
   ou de soins) et galvaCadOsa (+15 % de cadence) ; ceux qui sont la au lancer restent 30 % plus longtemps, comme le Bouftou. */
const galvaOsa = () => { const c = combat; return osaRefonte() && c && c.galvaT > 0 ? c.galvaM || 1 : 0; }, galvaDegOsa = () => { const g = galvaOsa(); return g ? 1 + (CORAIL_LEG.galvaDeg - 1) * g : 1; }, galvaCadOsa = () => { const g = galvaOsa(); return g ? 1 + (CORAIL_LEG.galvaVit - 1) * g : 1; };
const invocsOsa = (c) => { const L = []; if (!c) return L; if (c.invoc && c.invoc.m) L.push({ x: c.invoc.x, z: c.invoc.z, y: c.invoc.m.position.y + 0.5, bouftou: true }); if (c.dragonnet && c.dragonnet.m) L.push({ x: c.dragonnet.x, z: c.dragonnet.z, y: c.dragonnet.m.position.y });
  if (c.bouture && c.bouture.m) L.push({ x: c.bouture.x, z: c.bouture.z, y: c.bouture.m.position.y + 0.9 }); if (c.lapino && c.lapino.m) L.push({ x: c.lapino.x, z: c.lapino.z, y: c.lapino.m.position.y + 0.5 }); if (c.craqboule && c.craqboule.m) L.push({ x: c.craqboule.x, z: c.craqboule.z, y: c.craqboule.m.position.y + 0.7 }); if (c.tourelleDoc && c.tourelleDoc.M) L.push({ x: c.tourelleDoc.x, z: c.tourelleDoc.z, y: c.tourelleDoc.M.g.position.y + 0.9 });
  (c.tetesOsa || []).forEach((i) => { if (i.m) L.push({ x: i.x, z: i.z, y: i.y0 + 1.6 }); }); return L; };
function eclatGalva(x, y, z) { onde(x, solA(x, z) + 0.05, z, 1.4, '#5ccbf0', 0.4, 0.8); flechesBonus(x, y + 0.5, z, '#3aa6e0'); emettre(FX_VIF, 16, { x, y, z, r: 0.35, dv: 3, haut: true, vie: [0.35, 0.7], taille: [0.15, 0.05], c: ['#ffffff', '#9fe4ff', '#3aa6e0'], grav: 7, etire: 0.02 }); }
function majInvoc(dt) {
  if (combat.galvaT > 0) { combat.galvaT -= dt; if (Math.random() < dt * 9) invocsOsa(combat).forEach((q) => { if (!q.bouftou) emettre(FX_VIF, 1, { x: q.x + (Math.random() - 0.5) * 0.8, y: q.y - 0.3, z: q.z + (Math.random() - 0.5) * 0.8, r: 0.04, v: [0, 1.5, 0], dv: 0.2, vie: [0.45, 0.8], taille: [0.1, 0.03], c: ['#ffffff', '#9fe4ff'] }); }); } /* (des bulles montent des invocations galvanisees) */
  const iv = combat.invoc; if (!iv) return;
  if (combat.galvaT > 0.3 && !(iv.galva > 0) && iv.pose <= 0) { iv.galva = combat.galvaT; iv.galva0 = combat.galvaT0 || combat.galvaT; iv.galvaM = combat.galvaM || 1; eauBouftou(iv, true); if (!iv.aura) { const r = new T.Mesh(new T.TorusGeometry(0.75, 0.06, 6, 24), new T.MeshBasicMaterial({ color: '#5ccbf0' })); r.rotation.x = Math.PI / 2; r.position.y = 0.1; iv.m.add(r); iv.aura = r; } } /* (un Bouftou invoque pendant la Galvanisation en profite) */
  iv.vie -= dt; if (iv.galva > 0) { iv.galva -= dt; const g0 = iv.galva0 || 8, gros = iv.galva > g0 - 0.45 ? 1 : iv.galva > g0 - 0.75 ? 1 + 0.3 * (g0 - 0.45 - iv.galva) / 0.3 : /* (il grossit a l'arrivee du jet) */ iv.galva < 0.3 ? 1 + 0.3 * Math.max(0, iv.galva / 0.3) : 1.3 + 0.03 * Math.sin(iv.galva * 9);
    iv.gros = gros; if (iv.aura) { iv.aura.rotation.z += dt * 3; iv.aura.scale.setScalar(1 + 0.1 * Math.sin(iv.galva * 8)); }
    if (Math.random() < dt * 12) emettre(FX_VIF, 1, { x: iv.x + (Math.random() - 0.5) * 1.0, y: iv.m.position.y + 0.15, z: iv.z + (Math.random() - 0.5) * 1.0, r: 0.04, v: [0, 1.6, 0], dv: 0.2, vie: [0.5, 0.9], taille: [0.11, 0.03], c: ['#ffffff', '#9fe4ff'] }); /* (des bulles qui montent, visibles en plein jour) */
    if (Math.random() < dt * 8) emettre(FX_VIF, 1, { x: iv.x + (Math.random() - 0.5) * 0.9, y: iv.m.position.y + 0.9, z: iv.z + (Math.random() - 0.5) * 0.9, r: 0.05, dv: 0.3, vie: [0.4, 0.6], taille: [0.12, 0.04], c: ['#9fe4ff', '#3aa6e0'], grav: 9 }); /* (des gouttes qui tombent de lui) */
    if (iv.galva <= 0) { iv.gros = 1; eauBouftou(iv, false); if (iv.aura) { jeter(iv.aura); iv.aura = null; } onde(iv.x, iv.m.position.y + 0.05, iv.z, 1.2, '#9fe4ff', 0.3, 0.6); emettre(FX_VIF, 18, { x: iv.x, y: iv.m.position.y + 0.6, z: iv.z, r: 0.5, dv: 2.4, vie: [0.3, 0.6], taille: [0.14, 0.04], c: ['#ffffff', '#9fe4ff'], grav: 7 }); } }
  if (iv.vie <= 0) { if (iv.aura) { jeter(iv.aura); iv.aura = null; } pouf(iv.x, iv.m.position.y, iv.z, 2, '#d9c2ff'); jeter(iv.m); if (iv.barre) iv.barre.remove(); combat.invoc = null; return; }
  if (iv.barre) { iv.barre.firstChild.style.width = Math.min(100, 100 * iv.vie / DUREE_INVOC).toFixed(0) + '%'; versEcran(VEC_INVOC.set(iv.x, iv.m.position.y + 1.25, iv.z), iv.barre); }
  if (iv.pose > 0) iv.pose -= dt; /* il se pose la ou il est tombe */
  let haut = 0; if (iv.chute > 0) { iv.chute -= dt; haut = Math.pow(Math.max(0, iv.chute) / CHUTE_INVOC, 2) * 4; if (iv.chute <= 0) atterrirBouftou(iv.x, hauteurSol(iv.x, iv.z, caseIci(iv.x, iv.z)), iv.z); } /* (la chute du ciel, en 0,22 s : pour l'oeil seulement) */
  iv.cd -= dt; const c = iv.pose > 0 ? null : plusProcheMonstre(iv); let v = 0;
  if (c) {
    const d = Math.hypot(c.x - iv.x, c.z - iv.z);
    if (d > 1.0) { const w = ligneLibre({ x: iv.x, z: iv.z }, { x: c.x, z: c.z }) ? { x: c.x, z: c.z } : prochainPas(iv, c.x, c.z, dt), /* (en ligne droite quand rien ne bloque, 09/11/2026 : il passait par le centre des cases) */ dx = w.x - iv.x, dz = w.z - iv.z, L = Math.hypot(dx, dz) || 1; v = vitInvocOsa(VITESSE_BOUFTOU) * (iv.royal > 0 ? iv.royalV || 1 : 1) /* (le Bouftou Royal de la Couronne, 29zo-couronne-royal.js) */; iv.x += dx / L * Math.min(L, v * dt); iv.z += dz / L * Math.min(L, v * dt); tourner(iv, Math.atan2(dx, dz), dt); }
    else { tourner(iv, Math.atan2(c.x - iv.x, c.z - iv.z), dt); if (iv.cd <= 0) { iv.cd = cadenceBouftou() / (iv.galva > 0 ? 1 + (CORAIL_LEG.galvaVit - 1) * (iv.galvaM || 1) : 1); iv.frappe = 0.25; blesser(c, Math.round(degBouftou(statsPerso().niveau) * (iv.galva > 0 ? 1 + (CORAIL_LEG.galvaDeg - 1) * (iv.galvaM || 1) : 1) * (iv.royal > 0 ? iv.royalD || 1 : 1))); if (iv.galva > 0) { onde(c.x, c.m.position.y + 0.05, c.z, 0.9, '#9fe4ff', 0.25, 0.7); emettre(FX_VIF, 10, { x: c.x, y: c.m.position.y + 0.5, z: c.z, r: 0.3, dv: 2.6, haut: true, vie: [0.3, 0.5], taille: [0.13, 0.04], c: ['#ffffff', '#9fe4ff', '#3aa6e0'], grav: 7 }); } } } /* (la Galvanisation : +30 % de vitesse, +50 % de degats, chaque coup eclabousse) */
  }
  iv.pas += v * dt * 6; let elan = 0; if (iv.frappe > 0) { iv.frappe -= dt; elan = Math.sin((1 - Math.max(0, iv.frappe) / 0.25) * Math.PI) * 0.4; }
  iv.m.position.set(iv.x + Math.sin(iv.ry) * elan, hauteurSol(iv.x, iv.z, caseIci(iv.x, iv.z)) + (1 - Math.cos(iv.pas * 2)) * 0.03 + haut, iv.z + Math.cos(iv.ry) * elan);
  iv.m.rotation.y = iv.ry; iv.m.rotation.z = Math.sin(iv.pas) * 0.05; iv.m.scale.setScalar(0.45 * (iv.gros || 1) * Math.min(1, iv.vie / 0.3)); /* (gros : la Galvanisation, x1,3) */
}
/* LA BOUTURE (le Fouet de l'Automne, arme legendaire du Chene Mou, 09/11/2026, « Osa j'aime bien », Mathieu) : un Tronknyde allie pousse la ou tu vises
   (5 cases au plus), dans un jaillissement de racines et de feuilles. Pendant 10 s il marche au monstre le plus proche et le frappe (0,8 fois tes degats, un coup
   par seconde) ; les monstres au contact a moins de 3 cases de lui le prennent pour cible au lieu de toi (pas les boss ni les demi-boss, pas les tireurs).
   Il a tes PV max et n'encaisse que la moitie des coups (son ecorce) ; un anneau vert a ses pieds, une barre verte au-dessus : ses PV. Abattu ou a la fin, il
   se fend en copeaux et en feuilles */
const DUREE_BOUTURE = 10, RAYON_BOUTURE = 6, PORTEE_BOUTURE = 10, VEC_BOUTURE = new T.Vector3();
/* LE DRAGONNET (le Heaume de Crocabulia, Osamodas, 15/11/2026, « Dragonnet », Mathieu au formulaire, et « on va pas faire un dragonnet qui tape 2,5 fois les degats » : des degats
   etales dans le temps, le style de l'invocateur) : un petit Crocabulia (son modele, a 30 %) vole 8 s la ou tu vises, les ailes battantes ; chaque seconde il crache une boule
   de feu sur le monstre le plus proche (4 cases autour de lui) : 0,35 fois tes degats a lui et a ceux a moins d'une demi-case, et ils brulent 1 s. Il s'approche s'il n'y a rien a portee */
const DRAGONNET = { duree: 8, cadence: 1, portee: 8, part: 0.2, partRefonte: 0.35 /* (02/12/2026, « Crocabulia (dragonnet) voir pour up les dégât », puis au formulaire « 35 %, comme le Bouftou », Mathieu : 731 toutes les 0,61 s chez un Osamodas de niveau 103, 518 toutes les 0,73 s avant ; a l'essai, voir osaRefonte) */, zone: 1.1, vitesse: 3.2, echelle: 0.3, haut: 1.3 }, /* (part, 15/11/2026 : « le dragonnet, la meme formule que le Bouftou, juste peut-etre pas 35 % s'il tape en zone », Mathieu, au formulaire 20 % : le coup du Bouftou (degInvoc, Meute) avec 20 % de ta Puissance, et sa cadence avec 20 % de ton Agilite) */ BRULURE_CROC = { t: 2, part: 0.2 };
function brulerCroc(o, st, t, tic) { if (o.etat !== 'actif') return; const M = mxc(); o.brule = Math.max(o.brule || 0, (t || BRULURE_CROC.t) * M); o.bruleDeg = Math.max(o.bruleDeg && o.brule > 0 ? o.bruleDeg : 0, Math.max(1, Math.round((tic || st.deg * BRULURE_CROC.part) * M))); } /* (tic : les degats d'une demi-seconde de brulure, le Dragonnet : 20 % de sa boule) */
const partDragonnet = () => (osaRefonte() ? DRAGONNET.partRefonte : DRAGONNET.part), coupDragonnet = () => Math.round(degInvoc(niveau(S_.xp)) * (1 + partDragonnet() * caracs().puissance / 100) * (1 + BOOST_INVOC) * forceNombre()), cadenceDragonnet = () => DRAGONNET.cadence / (1 + partDragonnet() * caracs().agilite / 100);
function finDragonnet(c) { const dr = c && c.dragonnet; if (!dr) return; c.dragonnet = null; if (dr.m) { const p = dr.m.position; pouf(p.x, solA(p.x, p.z), p.z, 1.6, '#ff8a2e'); emettre(FX_FUM, 8, { x: p.x, y: p.y, z: p.z, r: 0.4, v: [0, 0.8, 0], vie: [0.7, 1.1], taille: [0.4, 1.4], c: ['#5a4a42', '#9a8a80'], a: 0.5, frein: 1.2, entree: 0.1 }); jeter(dr.m); } }
function dragonnet(pt, st) {
  const c0 = combat; finDragonnet(c0); if (!MODELES.crocabulia) { if (typeof chargerFamille === 'function') chargerFamille('dragoeufs').then(() => { if (combat === c0 && !c0.fin && MODELES.crocabulia) dragonnet(pt, st); }).catch(() => {}); return; } /* (Crocabulia se charge au besoin, 27/11/2026) */
  const q = pointSort(pt, PORTEE_BOUTURE), x = q.x, z = q.z, y = solA(x, z), pp = paysanMesh.position;
  const m = cloner('crocabulia'); m.traverse((o) => { o.raycast = () => {}; }); const echelle = m.scale.x * DRAGONNET.echelle; m.scale.setScalar(echelle * 0.2);
  const ry = Math.atan2(pp.x - x, pp.z - z); poser(m, x, y + DRAGONNET.haut, z, ry); m.rotation.order = 'YXZ';
  c0.dragonnet = { x, z, ry, vie: DRAGONNET.duree * mxc(), cd: 0.5, m, echelle, nait: 0, ph: 0, ailes: [m.getObjectByName('aile_pivot_G'), m.getObjectByName('aile_pivot_D')] };
  flashLumiere(x, y + 1, z, '#ff8a2e', 3, 6, 0.5); onde(x, y + 0.05, z, 1.6, '#ff7a1e', 0.45, 0.85); emettre(FX_LUM, 18, { x, y: y + 1, z, r: 0.5, v: [0, 1.6, 0], dv: 1.4, vie: [0.4, 0.8], taille: [0.12, 0.02], c: ['#fff1a8', '#ff7a1e'], grav: 2, etire: 0.03 });
  chiffre('Dragonnet', new T.Vector3(x, y + 2.4, z), 'gros');
}
function bouleDragonnet(dr, cib, st) {
  const c0 = combat, de = new T.Vector3(dr.x + Math.sin(dr.ry) * 0.5, dr.m.position.y + 0.15, dr.z + Math.cos(dr.ry) * 0.5), vers = new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1) * 0.5, cib.z);
  const b = new T.Mesh(GEO_BOULE_DRAG, MAT_BOULE_DRAG); b.position.copy(de); scene.add(b); let u = 0; const D = Math.max(1, de.distanceTo(vers)), duree = Math.min(0.45, D / 16);
  effets.push((dt) => { if (combat !== c0) { jeter(b); return true; } u += dt / duree; b.position.lerpVectors(de, vers, Math.min(1, u)); b.position.y += Math.sin(Math.min(1, u) * Math.PI) * 0.4;
    emettre(FX_LUM, 1, { x: b.position.x, y: b.position.y, z: b.position.z, v: [0, 0.3, 0], vie: [0.2, 0.32], taille: [0.35, 0.05], c: ['#ffd04a', '#ff5a1e'], a: 0.8 });
    if (u < 1) return false; jeter(b); const X = vers.x, Z = vers.z, Y = solA(X, Z);
    lueur(vers, '#ff7a1e', 1.2, 0.25); brulure(X, Y, Z, 0.5); emettre(FX_VIF, 8, { x: X, y: vers.y, z: Z, r: 0.2, v: [0, 1.4, 0], dv: 2, vie: [0.25, 0.45], taille: [0.25, 0.05], c: ['#fff1a8', '#ff8a1e', '#a02a08'], grav: 3, a: 0.9 });
    const dg = Math.round(coupDragonnet() * galvaDegOsa()); c0.monstres.forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - X, o.z - Z) < DRAGONNET.zone + 0.2 * (o.d.ombre || 1)) { blesser(o, dg); brulerCroc(o, st, 1, dg * 0.2); } });
    return true; });
}
const GEO_BOULE_DRAG = new T.SphereGeometry(0.17, 12, 8), MAT_BOULE_DRAG = new T.MeshBasicMaterial({ color: '#ff9a3a' }); partager(GEO_BOULE_DRAG); partager(MAT_BOULE_DRAG);
function majDragonnet(dt, s) {
  const c = combat, dr = c && c.dragonnet; if (!dr) return;
  dr.vie -= dt; if (dr.vie <= 0) { finDragonnet(c); return; }
  const m = dr.m, st = statsPerso(); dr.nait = Math.min(1, dr.nait + dt / 0.4); dr.ph += dt * 1.6 * Math.PI * 2;
  const cib = plusProcheMonstre(dr), d = cib ? Math.hypot(cib.x - dr.x, cib.z - dr.z) : Infinity;
  if (cib && d > DRAGONNET.portee * 0.85) { const dx = cib.x - dr.x, dz = cib.z - dr.z, L = d || 1, pas = Math.min(L - DRAGONNET.portee * 0.7, vitInvocOsa(DRAGONNET.vitesse) * dt); dr.x += dx / L * pas; dr.z += dz / L * pas; }
  if (cib) tourner(dr, Math.atan2(cib.x - dr.x, cib.z - dr.z), dt);
  dr.cd -= dt; if (cib && d <= DRAGONNET.portee && dr.cd <= 0 && dr.nait >= 1) { dr.cd = cadenceDragonnet() / galvaCadOsa(); bouleDragonnet(dr, cib, st); }
  const th = 0.12 + 0.55 * Math.sin(dr.ph), av = 0.12 * Math.cos(dr.ph); if (dr.ailes[0]) dr.ailes[0].rotation.set(0, -av, -th); if (dr.ailes[1]) dr.ailes[1].rotation.set(0, av, th);
  const fin = Math.min(1, dr.vie / 0.35), k = (0.2 + 0.8 * (1 - Math.pow(1 - dr.nait, 3))) * fin;
  m.scale.setScalar(dr.echelle * k); m.position.set(dr.x, solA(dr.x, dr.z) + DRAGONNET.haut - 0.12 * Math.sin(dr.ph), dr.z); m.rotation.y = dr.ry; m.rotation.z = Math.sin(dr.ph * 0.5) * 0.04;
}
/* L'ENTRAVE DU TRONKNYDE (02/12/2026, « lorsque le tronknyde meurt / disparait il entrave à 2 cases les monstres autour de lui 1,5 secondes et 0,75s un boss »,
   Mathieu) : abattu, arrive au bout de ses 10 s ou remplace par un autre, ses racines jaillissent et tiennent sur place les monstres a moins de 2 cases de lui.
   bloqueT, comme l'Etreinte du Chene : il part aussi chez le chef d'un groupe quand c'est un invite qui le pose (CHAMPS_ALLIE, 29zs-multi-combat.js). */
const ENTRAVE_BOUTURE = { rayon: 4, duree: 1.5, boss: 0.75 };
function entraveBouture(c, bo) {
  const x = bo.x, z = bo.z, y = bo.m.position.y, M = bo.mult || 1; let n = 0;
  c.monstres.forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) > ENTRAVE_BOUTURE.rayon + 0.3 * (o.d.ombre || 1) || Math.abs((o.m ? o.m.position.y : y) - y) > 3.5) return;
    o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? ENTRAVE_BOUTURE.boss : ENTRAVE_BOUTURE.duree) * M); racineJaillit(o.x, solA(o.x, o.z), o.z, n++); feuillesVolantes(o.x, solA(o.x, o.z) + 0.4, o.z, 0.5, 4, false); });
  onde(x, solA(x, z) + 0.05, z, ENTRAVE_BOUTURE.rayon, '#86b84a', 0.5, 0.85); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; racineJaillit(x + Math.sin(a) * 2.2, solA(x, z), z + Math.cos(a) * 2.2, i); }
  if (n) chiffre('Enraciné' + (n > 1 ? 's' : '') + ' !', new T.Vector3(x, y + 2.2, z), 'gros');
}
function finBouture(c, abattu) {
  const bo = c && c.bouture; if (!bo) return; c.bouture = null; if (bo.barre) bo.barre.remove();
  if (bo.m && !c.fin && osaRefonte()) { try { entraveBouture(c, bo); } catch (e) { /* rien */ } }
  if (bo.m) { const p = bo.m.position; pouf(p.x, p.y, p.z, 2, abattu ? '#6b4528' : '#86b84a'); feuillesVolantes(p.x, p.y + 0.6, p.z, 0.9, 10, false); mottes(p.x, p.y, p.z, 6, 0.7); jeter(bo.m); }
}
function boutureOsa(pt, st) {
  const c0 = combat; finBouture(c0, false);
  const q = pointSort(pt, PORTEE_BOUTURE), x = q.x, z = q.z, y = hauteurSol(x, z, caseIci(x, z)), pp = paysanMesh.position;
  const bo = c0.bouture = { x, z, ry: Math.atan2(pp.x - x, pp.z - z), vie: DUREE_BOUTURE * mxc(), mult: mxc(), pv: Math.round(st.pvMax * mxc()), pvMax: Math.round(st.pvMax * mxc()), cd: 0.8, pousse: 0, m: null, frappe: 0, eclat: 0 };
  onde(x, y + 0.05, z, 1.8, '#86b84a', 0.45, 0.85); onde(x, y + 0.05, z, 1.1, '#f7c843', 0.35, 0.7); secousse(0.08, 0.2); mottes(x, y, z, 10, 1.0); poussiere(x, y, z, 8, 1.0, '#8a6a48');
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; racineJaillit(x + Math.sin(a) * 1.0, y, z + Math.cos(a) * 1.0, i); }
  feuillesVolantes(x, y + 0.6, z, 1.1, 16, true);
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre); bo.barre = barre;
  const pousser = () => { if (combat !== c0 || c0.bouture !== bo || !MODELES.tronknyde) return;
    const m = cloner('tronknyde'); m.traverse((o) => { o.raycast = () => {}; });
    const anneau = new T.Mesh(new T.RingGeometry(0.75, 0.95, 32), new T.MeshBasicMaterial({ color: '#56d27a', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; m.add(anneau);
    bo.echelle = m.scale.x; m.scale.setScalar(bo.echelle * 0.2); poser(m, x, y - 0.5, z, bo.ry); bo.m = m; };
  if (MODELES.tronknyde) pousser(); else chargerSquelettes(['tronknyde']).then(pousser);
  toast('Un Tronknyde allié pousse et attire les coups des monstres autour de lui pendant ' + DUREE_BOUTURE + ' s.' + (osaRefonte() ? ' Quand il tombe ou s\'en va, ses racines retiennent les monstres à 2 cases.' : ''), 'or');
}
/* LES CAWOTTES CHERCHEUSES (le Cra, 16/11/2026) : les monstres a portee, du plus proche au plus loin, sans ceux caches dans une fumee */
const CAWOTTES_CRA_V2 = 4, CAWOTTES_PAR_CIBLE = 2, cawottesCra = () => (typeof cc2Actif === 'function' && cc2Actif() ? CAWOTTES_CRA_V2 : 2); /* (4 sur le compte de Mathieu seulement, « Oui, sur mon compte », 15/12/2026 ; 2 pour les autres) */ /* (23/11/2026 : 2 au lieu de 4 ; 15/12/2026, « faudra réajuster la légende wabbit aussi sur cra, on est passé d'un sort broken à un sort nul », puis « remets à 4 mais maximum 2 sur une cible unique », Mathieu : 4 cawottes, 2 au plus sur un meme monstre ; seul, il en prend 2) */
function ciblesCawottes(portee) { const pp = paysanMesh.position, d = (o) => Math.hypot(o.x - pp.x, o.z - pp.z);
  return combat ? combat.monstres.filter((o) => o.etat === 'actif' && !(o.fume > 0) && d(o) <= portee).sort((a, b) => d(a) - d(b)).slice(0, cawottesCra()) : []; }
/* LA CAWOTTE GEANTE (l'Osamodas, 16/11/2026, « tu cibles un endroit ou ca invoque une cawotte qui attire les monstres dans un certain rayon ; la cawotte a x % de tes PV,
   et chaque monstre qui tape dessus se prend ses degats renvoyes x2 », Mathieu) : elle sort de terre la ou tu vises (5 cases au plus) ; pendant 8 s, les monstres a moins de
   3 cases d'elle la frappent au lieu de toi (tout le monde : boss, demi-boss et tireurs compris, ses sorts visent toujours le perso) et chacun se prend 2 fois les degats de son coup.
   Elle a tes PV max ; un anneau orange montre jusqu'ou elle attire, une barre ses PV */
const CAWOTTE_GEANTE = { duree: 8, rayon: 6, pv: 0.7, renvoi: 1.35, max: 4, bossMax: 3 }, VEC_CAWG = new T.Vector3(); /* (NERF du 20/11/2026, Mathieu : les 4 monstres les plus proches seulement (max), un boss ou demi-boss 3 s au plus (bossMax), 70 % de tes PV au lieu de 100, le coup renvoye x1,35 au lieu de x2, recharge 15 s au lieu de 13) */ /* (au formulaire du 16/11/2026 : 100 % de tes PV au lieu de 50, « tout le monde » : boss, demi-boss et tireurs compris ; en essai, 6 monstres de la 91 la cassaient en moins de 4 s a 50 %) */
function fabriquerCawotteGeante() {
  const g = new T.Group(), plat = (geo, c) => maille(geo, c, { flatShading: true });
  /* (une vraie carotte : epaule arrondie, effilee vers la pointe enfoncee dans une butte de terre retournee, quelques stries courtes, de longues fanes ; un peu penchee) */
  const butte = sphere(0.62, '#7a5232', 2); butte.scale.set(1, 0.28, 1); butte.position.y = 0.02; g.add(butte);
  [[0.55, 0.2, 0.13], [-0.45, 0.4, 0.11], [0.15, -0.6, 0.12], [-0.5, -0.35, 0.1], [0.62, -0.3, 0.09]].forEach(([x, z, r], k) => { const m = sphere(r, k % 2 ? '#8e6640' : '#5e3d22', 1); m.scale.set(1, 0.6, 1); m.position.set(x, 0.06, z); g.add(m); }); /* (les mottes) */
  const tige = new T.Group(); tige.rotation.z = 0.1; tige.rotation.x = -0.06; g.add(tige);
  const prof = [[0.0, -0.45], [0.07, -0.3], [0.17, 0.05], [0.27, 0.45], [0.36, 0.85], [0.41, 1.1], [0.4, 1.22], [0.31, 1.31], [0.14, 1.35], [0.0, 1.36]].map(([x, y]) => new T.Vector2(x, y));
  const corps = plat(new T.LatheGeometry(prof, 12), '#f08a24'); tige.add(corps);
  const rr = (y) => { for (let k = 1; k < prof.length; k++) if (prof[k].y >= y) { const a = prof[k - 1], b = prof[k], u = (y - a.y) / (b.y - a.y); return a.x + (b.x - a.x) * u; } return 0.4; };
  [[0.25, 0.4], [0.5, 2.3], [0.72, 4.1], [0.95, 1.2], [0.6, 5.4], [0.35, 3.0]].forEach(([y, a]) => { const b = new T.Mesh(new T.TorusGeometry(rr(y) * 1.0, 0.02, 4, 10, 1.1), mat('#c95d14')); b.rotation.set(Math.PI / 2, 0, a); b.position.y = y; tige.add(b); }); /* (des stries courtes, pas des anneaux) */
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, L = 0.75 + (i % 3) * 0.18, geo = new T.ConeGeometry(0.075, L, 5); geo.translate(0, L / 2, 0);
    const f = new T.Mesh(geo, mat(i % 2 ? '#5fae3a' : '#4f9a2e')); f.position.set(Math.sin(a) * 0.08, 1.32, Math.cos(a) * 0.08); f.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42); tige.add(f); } /* (les fanes) */
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; o.raycast = () => {}; });
  const anneau = new T.Mesh(new T.RingGeometry(CAWOTTE_GEANTE.rayon - 0.12, CAWOTTE_GEANTE.rayon, 56), new T.MeshBasicMaterial({ color: '#f08a24', transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
  anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; anneau.renderOrder = 2; g.add(anneau); g.userData.anneau = anneau; /* (jusqu'ou elle attire) */
  return g;
}
function finCawotteGeante(c, abattue) {
  const ca = c && c.cawotteG; if (!ca) return; c.cawotteG = null; if (ca.barre) ca.barre.remove();
  if (ca.m) { const p = ca.m.position; pouf(p.x, p.y + 0.4, p.z, 2, abattue ? '#c95d14' : '#f08a24'); mottes(p.x, p.y, p.z, 8, 0.8); jeter(ca.m); }
}
/* LA CAWOTTE GEANTE DU IOP (15/12/2026, « t'as une autre proposition pour le sort du iop ? », puis « moi je vois bien une cawotte géante à moitié enterrée, tant qu'on reste
   dans sa zone on se regen », Mathieu) : elle sort de terre la ou tu vises (5 cases au plus), penchee et a moitie enterree, et reste 8 s ; dans sa zone (2 cases), chacun
   reprend 2 % de sa vie max par seconde, toi et tes allies du labo (le soin des flaques du Lapino, FLAQUES_LAPINO, 29zzg-osa-refonte.js : chacun se soigne chez lui) */
const CAWOTTE_SOIN_IOP = { duree: 8, rayon: 2 * S, taille: 3 }, /* (taille : 3 fois la Cawotte geante de l'Osamodas, 15/12/2026, « la cawotte est trop petite, je la voyais au moins 3 fois plus grande (Wabbit legendaire) », Mathieu) */ GEO_ZONE_CAWI = new T.CircleGeometry(2 * S, 48), GEO_BORD_CAWI = new T.RingGeometry(2 * S - 0.12, 2 * S, 64); partager(GEO_ZONE_CAWI, GEO_BORD_CAWI); /* (la zone, faite une fois) */
function cawotteSoinIop(pt, S0) {
  const c0 = combat, C = CAWOTTE_SOIN_IOP, q = pointSort(pt, S0.portee), x = q.x, z = q.z, y = hauteurSol(x, z, caseIci(x, z)), R = C.rayon, pp = paysanMesh.position, D = C.duree * mxc();
  const K = C.taille, m = fabriquerCawotteGeante(); m.scale.setScalar(0.2 * K); m.position.set(x, y - 1.2 * K, z); m.rotation.set(0.28, Math.atan2(pp.x - x, pp.z - z), -0.18); m.traverse((o) => { o.raycast = () => {}; }); scene.add(m);
  const axe = new T.Vector3(0, 1, 0).applyQuaternion(m.quaternion.clone().multiply((m.children.find((o) => o.isGroup) || m).quaternion)), centrer = () => { const h = y - m.position.y; m.position.x = x - h * axe.x / axe.y; m.position.z = z - h * axe.z / axe.y; }; centrer(); /* (15/12/2026, « la cawotte n'est pas centree au milieu de la zone verte », Mathieu : penchee et enterree, elle sortait du sol a cote du centre ; on la recale pour que sa tige sorte de terre pile au milieu) */
  const zone = new T.Group(), disque = new T.Mesh(GEO_ZONE_CAWI, fxMat('#5fd08a', 0)), bord = new T.Mesh(GEO_BORD_CAWI, fxMat('#9ff5b4', 0));
  [disque, bord].forEach((o) => { o.rotation.x = -Math.PI / 2; o.renderOrder = 3; zone.add(o); }); bord.position.y = 0.01; zone.position.set(x, y + 0.06, z); scene.add(zone);
  const F = { x, y, z, r: R, t: D, mult: 1, g: zone }; if (typeof FLAQUES_LAPINO !== 'undefined') FLAQUES_LAPINO.push(F);
  onde(x, y + 0.05, z, R, '#5fd08a', 0.45, 0.85); secousse(0.08, 0.2); mottes(x, y, z, 12, 1.0); poussiere(x, y, z, 8, 1.0, '#8a6a48'); chiffre('Cawotte géante', new T.Vector3(x, y + 2.4 * K, z), 'gros');
  let t = 0; effets.push((dt) => { t += dt; F.t = D - t; const fin = combat !== c0 || !combat || combat.fin || F.t <= 0;
    if (fin) { if (typeof FLAQUES_LAPINO !== 'undefined') { const k = FLAQUES_LAPINO.indexOf(F); if (k >= 0) FLAQUES_LAPINO.splice(k, 1); } F.t = 0; jeter(zone); const p0 = m.position.clone();
      mottes(x, y, z, 6, 0.8); fxVie(m, 0.4, (k) => { m.position.y = p0.y - 1.4 * K * k; centrer(); }); return true; } /* (elle rentre sous terre) */
    const e = 1 - Math.pow(1 - Math.min(1, t / 0.45), 3), sortie = Math.min(1, F.t / 0.4), ph = t;
    m.position.y = y - (0.55 + 0.65 * (1 - e)) * K; centrer(); m.scale.setScalar(K * (0.2 + 0.8 * e) * (1 + 0.03 * Math.sin(ph * 4))); /* (a moitie enterree, elle respire doucement) */
    if (m.userData.anneau) m.userData.anneau.material.opacity = 0.2 * sortie;
    disque.material.opacity = 0.16 * e * sortie; bord.material.opacity = 0.85 * e * sortie * (F.t < 2 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 7)) : 1); /* (le bord clignote les 2 dernieres secondes) */
    if (fxAlea() < dt * 16) { const a = fxAlea() * Math.PI * 2, d = Math.sqrt(fxAlea()) * R * 0.92; emettre(FX_LUM, 1, { x: x + Math.cos(a) * d, y: y + 0.15, z: z + Math.sin(a) * d, v: [0, 1.1, 0], dv: 0.15, vie: [0.7, 1.2], taille: [0.16, 0.03], c: ['#effff2', '#7fe39a'], a: 0.9 }); } /* (des lueurs vertes montent dans sa zone) */
    return false; });
}
function cawotteGeante(pt, st, S) {
  const c0 = combat; finCawotteGeante(c0, false);
  const q = pointSort(pt, S.portee), x = q.x, z = q.z, y = hauteurSol(x, z, caseIci(x, z)), pp = paysanMesh.position, pv = Math.round(st.pvMax * CAWOTTE_GEANTE.pv * mxc());
  const m = fabriquerCawotteGeante(); m.scale.setScalar(0.2); m.position.set(x, y - 0.6, z); m.rotation.y = Math.atan2(pp.x - x, pp.z - z); scene.add(m);
  const ca = c0.cawotteG = { x, z, vie: CAWOTTE_GEANTE.duree * mxc(), mult: mxc(), pv, pvMax: pv, m, pousse: 0, eclat: 0, ph: 0 };
  onde(x, y + 0.05, z, 1.8, '#f08a24', 0.45, 0.85); onde(x, y + 0.05, z, CAWOTTE_GEANTE.rayon, '#f08a24', 0.35, 0.9); secousse(0.08, 0.2); mottes(x, y, z, 12, 1.0); poussiere(x, y, z, 8, 1.0, '#8a6a48');
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre); ca.barre = barre;
  chiffre('Cawotte géante', new T.Vector3(x, y + 2.6, z), 'gros');
  if (!c0.cawotteGVu) { c0.cawotteGVu = true; toast('La Cawotte géante attire les ' + CAWOTTE_GEANTE.max + ' monstres les plus proches pendant ' + CAWOTTE_GEANTE.duree + ' s (un boss ' + CAWOTTE_GEANTE.bossMax + ' s au plus) : qui la frappe se prend 1,35 fois ses dégâts.', 'or'); }
}
function blesserCawotteGeante(ca, dg, mo) {
  if (!ca || ca.pv <= 0) return; const n = Math.max(1, Math.round(dg)); ca.pv -= n; ca.eclat = 0.16;
  if (ca.m) chiffre('-' + fmt(n), new T.Vector3(ca.x, ca.m.position.y + 1.8, ca.z));
  if (mo && mo.etat === 'actif') { blesser(mo, Math.round(n * CAWOTTE_GEANTE.renvoi * (ca.mult || 1))); etoileImpact(new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1) * 0.5, mo.z), 0.7, '#f08a24'); } /* (le renvoi : 1,35 fois son coup) */
  if (ca.pv <= 0) finCawotteGeante(combat, true);
}
function majCawotteGeante(dt) {
  const c = combat, ca = c && c.cawotteG; if (!ca) return;
  ca.vie -= dt; if (ca.vie <= 0) { finCawotteGeante(c, false); return; }
  { const C = CAWOTTE_GEANTE, T0 = ca.tenus || (ca.tenus = {}), dist = (o) => Math.hypot(o.x - ca.x, o.z - ca.z), chef = (o) => o.d.boss || o.d.demi; /* qui elle attire : les 4 plus proches dans son anneau ; un boss, 3 s au plus (21-combat.js, surCa) */
    const L = c.monstres.filter((o) => o.etat === 'actif' && dist(o) < C.rayon && !(chef(o) && (T0[o.id] || 0) >= C.bossMax * (ca.mult || 1))).sort((a, b) => dist(a) - dist(b)).slice(0, C.max);
    ca.attires = new Set(L.map((o) => o.id)); L.forEach((o) => { if (chef(o)) T0[o.id] = (T0[o.id] || 0) + dt; }); }
  const m = ca.m; ca.pousse = Math.min(1, ca.pousse + dt / 0.45); ca.ph += dt; const e = 1 - Math.pow(1 - ca.pousse, 3), choc = Math.max(0, ca.eclat) / 0.16; ca.eclat = Math.max(0, ca.eclat - dt);
  const y = hauteurSol(ca.x, ca.z, caseIci(ca.x, ca.z)); m.position.set(ca.x, y - 0.6 * (1 - e), ca.z); m.scale.setScalar((0.2 + 0.8 * e) * (1 + 0.04 * Math.sin(ca.ph * 5) - 0.08 * choc) * Math.min(1, ca.vie / 0.3 + 0.0001));
  m.rotation.z = 0.06 * choc * Math.sin(ca.ph * 40); m.userData.anneau.material.opacity = 0.22 + 0.13 * Math.sin(ca.ph * 4);
  if (ca.barre) { ca.barre.firstChild.style.width = Math.max(0, Math.min(100, 100 * ca.pv / ca.pvMax)).toFixed(0) + '%'; versEcran(VEC_CAWG.set(ca.x, m.position.y + 2.1, ca.z), ca.barre); }
  if (Math.random() < dt * 6) emettre(FX_LUM, 1, { x: ca.x + (Math.random() - 0.5) * 0.8, y: m.position.y + 1.2, z: ca.z + (Math.random() - 0.5) * 0.8, v: [0, 0.7, 0], vie: [0.6, 1.0], taille: [0.22, 0.05], c: ['#ffd08a', '#f08a24'], a: 0.6 }); /* (son odeur sucree) */
}
function blesserBouture(bo, dg) {
  if (!bo || bo.pv <= 0) return; const n = Math.max(1, Math.round(dg * 0.5)); bo.pv -= n; bo.eclat = 0.16;
  if (bo.m) chiffre('-' + fmt(n), new T.Vector3(bo.x, bo.m.position.y + 1.5, bo.z));
  if (bo.pv <= 0) finBouture(combat, true);
}
function majBouture(dt) {
  const c = combat, bo = c && c.bouture; if (!bo) return;
  bo.vie -= dt; if (bo.vie <= 0) { finBouture(c, false); return; }
  if (!bo.m) return; const m = bo.m, an = m.userData.anim, st = statsPerso();
  bo.pousse = Math.min(1, bo.pousse + dt / 0.6); const e = 1 - Math.pow(1 - bo.pousse, 3); /* (il sort de terre en 0,6 s) */
  if (bo.barre) { bo.barre.firstChild.style.width = Math.max(0, Math.min(100, 100 * bo.pv / bo.pvMax)).toFixed(0) + '%'; versEcran(VEC_BOUTURE.set(bo.x, m.position.y + 1.7, bo.z), bo.barre); }
  bo.cd -= dt; if (bo.frappe > 0) bo.frappe -= dt; let v = 0;
  const cib = bo.pousse < 1 ? null : plusProcheMonstre(bo);
  if (cib) { const d = Math.hypot(cib.x - bo.x, cib.z - bo.z);
    if (d > 1.3 + 0.2 * (cib.d.ombre || 1)) { const w = prochainPas(bo, cib.x, cib.z, dt), dx = w.x - bo.x, dz = w.z - bo.z, L = Math.hypot(dx, dz) || 1; v = vitInvocOsa(2.6); bo.x += dx / L * Math.min(L, v * dt); bo.z += dz / L * Math.min(L, v * dt); tourner(bo, Math.atan2(dx, dz), dt); }
    else { tourner(bo, Math.atan2(cib.x - bo.x, cib.z - bo.z), dt); if (bo.cd <= 0) { bo.cd = 1 / galvaCadOsa(); bo.frappe = 0.4; if (an) { const a = jouerAnim(an, piocher(an, 'coup'), 0.1); if (a) a.timeScale = 1.4; }
      const c0 = c; setTimeout(() => { if (combat !== c0 || c0.bouture !== bo || cib.etat !== 'actif') return; blesser(cib, Math.round(st.deg * 0.8 * galvaDegOsa())); etoileImpact(new T.Vector3(cib.x, cib.m.position.y + cib.haut * 0.5, cib.z), 0.8, '#86b84a'); feuillesVolantes(cib.x, cib.m.position.y + 0.6, cib.z, 0.5, 4, false); }, 250); } } }
  if (an) { if (!(bo.frappe > 0)) { const fam = v > 0.1 ? 'marche' : 'repos'; if (an.fam !== fam) jouerAnim(an, piocher(an, fam), 0.25); if (fam === 'marche' && an.A[an.cour]) an.A[an.cour].timeScale = Math.min(2.6, 1.2 * v / 2.6); }
    an.peau.forEach((p) => { const b0 = p.emissiveMap ? 1 : 0, k = Math.max(0, bo.eclat) / 0.16; p.emissive.setRGB(b0 + 0.3 * k, b0 + 0.05 * k, b0); }); bo.eclat = Math.max(0, bo.eclat - dt); an.mixer.update(dt); }
  m.position.set(bo.x, hauteurSol(bo.x, bo.z, caseIci(bo.x, bo.z)) - 0.5 * (1 - e), bo.z); m.rotation.y = bo.ry; m.scale.setScalar(bo.echelle * (0.2 + 0.8 * e) * Math.min(1, bo.vie / 0.3 + 0.0001));
}
/* L'ETREINTE DU CHENE (la Lame d'Ambre, Iop, 09/11/2026 : « Iop c'est une classe cac, donc bof » pour une ligne de racines a distance, puis « ouais ok c'est bon »,
   Mathieu) : il part au clic. Le Iop tourne sur lui-meme, des racines jaillissent tout autour de lui (1,5 case) ; chaque monstre dedans prend 2,5 fois ses degats,
   est ramene colle a lui en 0,25 s (pas les boss, ni les demi-boss, ni ce qui est plante) et reste enracine 1,5 s (0,75 s un boss) : tout le monde groupe pour taper dedans */
const R_ETREINTE = 3;
function etreinteChene(st) {
  const c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, y0 = pp.y, x0 = pp.x, z0 = pp.z;
  u.attaque = { t: 0, classe: 'iop', base: u.angle, tour: true, surFrappe: () => {} }; /* (le geste : un tour sur lui-meme) */
  son('sort'); secousse(0.16, 0.3); onde(x0, y0 + 0.05, z0, R_ETREINTE, '#86b84a', 0.45, 0.9); onde(x0, y0 + 0.05, z0, R_ETREINTE * 0.6, '#f7c843', 0.35, 0.7); mottes(x0, y0, z0, 14, R_ETREINTE * 0.5); poussiere(x0, y0, z0, 10, R_ETREINTE * 0.8, '#8a6a48');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = R_ETREINTE * (i % 2 ? 0.95 : 0.6); racineJaillit(x0 + Math.sin(a) * r, y0, z0 + Math.cos(a) * r, i); }
  feuillesVolantes(x0, y0 + 0.4, z0, R_ETREINTE * 0.6, 12, true); chiffre('Étreinte du Chêne', new T.Vector3(x0, y0 + 2.6, z0), 'gros');
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - x0, o.z - z0); if (d > R_ETREINTE + 0.25 * (o.d.ombre || 1)) return;
    blesser(o, Math.round(st.deg * 2.5), true); if (o.etat !== 'actif') return; const tenu = (o.d.boss ? 0.75 : 1.5) * mxc(); o.bloqueT = Math.max(o.bloqueT || 0, tenu + 0.25);
    const tire = !o.d.boss && !o.d.demi && !o.ancre && !o.d.totem && !o.d.plante && d > 1.3;
    if (tire) { const a = Math.atan2(o.x - x0, o.z - z0), dm = 0.95 + 0.3 * (o.d.ombre || 1), X = x0 + Math.sin(a) * dm, Z = z0 + Math.cos(a) * dm, xa = o.x, za = o.z; let t = 0; deplacerMonstreMulti(o, X, Z, 0.25);
      effets.push((dt) => { t += dt / 0.25; if (combat !== c0 || o.etat !== 'actif') return true; const k = Math.min(1, t), e = 1 - (1 - k) * (1 - k); o.x = xa + (X - xa) * e; o.z = za + (Z - za) * e; return k >= 1; }); }
    setTimeout(() => { if (combat === c0 && !c0.fin && o.etat === 'actif') racinesQuiSaisissent(o.x, solA(o.x, o.z), o.z, true, tenu, Math.max(1, 1.6 * (o.d.ombre || 1))); }, tire ? 260 : 60); });
}
/* LA TEMPETE DE FEUILLES (l'Arc de Seve, Cra, 09/11/2026) : la fleche part vers le point vise (6 cases au plus) ; a son arrivee, une tornade de feuilles s'y leve
   et tourne 4 s dans un cercle vert (1 case autour). Toutes les 0,5 s, chaque monstre dedans prend 0,8 fois tes degats et avance 30 % moins vite (6,4 fois en tout
   s'il y reste) : une zone a poser sur le passage des monstres */
const DUREE_TEMPETE_CRA = 4, R_TEMPETE_CRA = 2.2, COULEURS_TEMPETE = { coeur1: '#2f5a1c', coeur2: '#a8c24a', voile1: '#4f8a2a', voile2: '#dceab0', jupe1: '#6b4528', jupe2: '#c8d890', sol1: '#4a6a2a', sol2: '#d8e8b0' };
/* (24/11/2026, « la tornade, comme on joue au telephone ou a la manette, elle se place pas au bon endroit ; sur les boss elle est vraiment inutile : sur un boss,
   400 000 de degats, la tempete de feuilles 17 000 en tout », Mathieu) : la tornade s'accroche a un monstre et le suit pendant 4 s (VITESSE_TEMPETE) : celui qui
   est pres du point vise, sinon ta cible, sinon le plus proche a 12 cases ; s'il tombe, elle passe au plus proche d'elle. Toujours 0,8 fois tes degats toutes les
   0,5 s a tout ce qui est dedans : 6,4 fois sur un boss qu'elle suit du debut a la fin (avant, il en sortait des qu'il bougeait) */
const VITESSE_TEMPETE = 9;
function tempeteFeuilles(x, z, st) {
  const c0 = combat, R = R_TEMPETE_CRA, D = DUREE_TEMPETE_CRA * mxc(), vise = (o) => o && o.etat === 'actif' && !o.d.totem && !o.d.plante, pres = (o, X, Z) => Math.hypot(o.x - X, o.z - Z);
  let cib = c0.monstres.filter(vise).sort((a, b) => pres(a, x, z) - pres(b, x, z))[0]; if (cib && pres(cib, x, z) > 3 + 0.3 * (cib.d.ombre || 1)) cib = null;
  if (!cib && vise(c0.cible)) cib = c0.cible; if (!cib) { const o = cibleLeg(12); if (vise(o)) cib = o; }
  let px = cib ? cib.x : x, pz = cib ? cib.z : z; const y0 = solA(px, pz), ds = typeof legDessine === 'function' && legDessine('tempete') ? LEG_DESSIN.tempete(px, y0, pz, R, D) : null, g = ds ? null : tornadeVent(R * 0.6, 3.4, COULEURS_TEMPETE); if (g) { g.position.set(px, y0, pz); g.scale.set(0.5, 0.01, 0.5); scene.add(g); } /* (ds : son dessin refait, 29zzzzze-leg-dessine.js) */
  const anneau = ds ? null : sansClic(new T.Mesh(new T.RingGeometry(R - 0.12, R, 40), new T.MeshBasicMaterial({ color: '#a8c24a', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }))); if (anneau) { anneau.rotation.x = -Math.PI / 2; anneau.position.set(px, y0 + 0.07, pz); scene.add(anneau); }
  son('sort'); if (!ds) { onde(px, y0 + 0.05, pz, R, '#86b84a', 0.45, 0.85); feuillesVolantes(px, y0 + 0.5, pz, R * 0.6, 14, true); } secousse(0.06, 0.15);
  let t = 0, tic = 0.5, fe = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || t >= D) { if (ds) ds.fin(); else jeter(g, anneau); return true; }
    if (!vise(cib)) { const L = c0.monstres.filter(vise).filter((o) => pres(o, px, pz) < 5).sort((a, b) => pres(a, px, pz) - pres(b, px, pz)); cib = L[0] || null; } /* (sa proie tombee : la plus proche d'elle) */
    if (cib) { const dx = cib.x - px, dz = cib.z - pz, d = Math.hypot(dx, dz), pas = Math.min(d, VITESSE_TEMPETE * dt); if (d > 0.01) { px += dx / d * pas; pz += dz / d * pas; } }
    const y = solA(px, pz); if (ds) ds.maj(px, y, pz, dt, t); else { g.position.set(px, y, pz); anneau.position.set(px, y + 0.07, pz);
    const k = Math.min(1, t / 0.45), f = Math.min(1, (D - t) / 0.5), s2 = 0.5 + 0.5 * Math.min(k, f); g.scale.set(s2, Math.max(0.01, k * (0.6 + 0.4 * f)), s2); g.userData.maj(dt, Math.min(k, f)); anneau.material.opacity = 0.7 * Math.min(k, f);
    if ((fe += dt) > 0.1) { fe = 0; feuillesVolantes(px, y + 0.3, pz, R * 0.7, 2, true); } }
    if ((tic += dt) >= 0.5) { tic -= 0.5; if (ds) ds.tic(); c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - px, o.z - pz) > R + 0.25 * (o.d.ombre || 1)) return; o.ventT = 0.6; o.ventM = mxc(); blesser(o, Math.round(st.deg * 0.8), true); }); }
    return false; });
}
/* LES SORTS DE L'ANCESTRAL MAUDIT (09/11/2026, « pour les sorts je valide », Mathieu) */
/* L'ENFOUISSEMENT (la Lame Maudite, Iop) : comme l'Ancestral qui s'enfonce et ressurgit ailleurs, le Iop plonge sous terre (0,25 s), file sous le sol jusqu'au point
   vise (5 cases au plus) en soulevant une trainee de terre et de lueurs violettes, et ressurgit d'un bond : 2,5 fois ses degats sur 1,5 case, les monstres projetes
   de cote (pas les boss ni ce qui est plante) ; intouchable de la plongee au bond (0,8 s) */
function enfouissementIop(pt, st) {
  const c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, de = pp.clone(), fin = pointSort(pt, 10), R = 3, a = Math.atan2(fin.x - de.x, fin.z - de.z);
  chemin = []; arrivee = null; c0.ordre = false; u.angle = a; paysanMesh.rotation.y = a; u.charge = true; u.enVol = true;
  son('sort'); mottes(de.x, de.y, de.z, 10, 1.0); poussiere(de.x, de.y, de.z, 10, 1.1, '#8a6a48'); onde(de.x, de.y + 0.05, de.z, 1.4, '#a64dff', 0.35, 0.8); secousse(0.08, 0.2);
  const PLONGE = 0.25, FILE = Math.max(0.3, Math.min(0.55, Math.hypot(fin.x - de.x, fin.z - de.z) / 18)), SORT = 0.2; let t = 0, trace = 0, frappe = false;
  const finir = () => { u.charge = false; u.enVol = false; paysanMesh.visible = true; };
  effets.push((dt) => { t += dt; if (combat !== c0) { finir(); return true; }
    if (t < PLONGE) { const k = t / PLONGE; paysanMesh.position.set(de.x, de.y - 1.8 * k * k, de.z); paysanMesh.rotation.y = a; return false; } /* (il plonge) */
    if (t < PLONGE + FILE) { paysanMesh.visible = false; const k = (t - PLONGE) / FILE, x = de.x + (fin.x - de.x) * k, z = de.z + (fin.z - de.z) * k, y = solA(x, z); paysanMesh.position.set(x, y - 1.8, z);
      if ((trace += dt) > 0.04) { trace = 0; mottes(x, y, z, 2, 0.5); emettre(FX_VIF, 3, { x, y: y + 0.1, z, r: 0.3, dv: 1.6, haut: true, vie: [0.3, 0.5], taille: [0.12, 0.04], c: ['#e3bcff', '#a64dff', '#4a1f73'], grav: 6 }); } /* (la trainee de terre et de lueurs) */
      return false; }
    const k = Math.min(1, (t - PLONGE - FILE) / SORT), y = solA(fin.x, fin.z); paysanMesh.visible = true; paysanMesh.position.set(fin.x, y - 1.8 * (1 - k) + Math.sin(k * Math.PI) * 0.9, fin.z); paysanMesh.rotation.y = a;
    if (!frappe) { frappe = true; u.attaque = { t: 0, classe: 'iop', base: a, tour: true, surFrappe: () => {} };
      secousse(0.18, 0.3); mottes(fin.x, y, fin.z, 16, 1.4); poussiere(fin.x, y, fin.z, 14, R, '#8a6a48'); onde(fin.x, y + 0.05, fin.z, R, '#a64dff', 0.45, 0.9); onde(fin.x, y + 0.05, fin.z, R * 0.6, '#e3bcff', 0.35, 0.7); solFendu(fin.x, y, fin.z, R * 0.8);
      emettre(FX_VIF, 24, { x: fin.x, y: y + 0.3, z: fin.z, r: 0.6, dv: 4, haut: true, vie: [0.4, 0.7], taille: [0.16, 0.05], c: ['#e3bcff', '#a64dff', '#4a1f73'], grav: 7 });
      if (!c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - fin.x, o.z - fin.z) > R + 0.25 * (o.d.ombre || 1)) return;
        etoileImpact(new T.Vector3(o.x, o.m.position.y + o.haut * 0.5, o.z), 1.0, '#c77dff'); blesser(o, Math.round(st.deg * 2.5), true); if (o.etat !== 'actif') return;
        o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? 0.3 : 0.6) * mxc()); if (!o.d.boss && !o.d.demi && !o.d.plante && !o.d.totem) bousculer(o, Math.atan2(o.x - fin.x, o.z - fin.z) + Math.PI / 2, fin.x, fin.z); }); }
    if (k < 1) return false; const cel = caseIci(fin.x, fin.z); u.y = y; paysanMesh.position.y = y; if (cel && praticable(cel)) u.cellule = cel; finir(); return true; });
}
/* LA FLECHE MAUDITE (l'Arc des Tetes Maudites, Cra) : la fleche part vers le point vise ; le monstre le plus proche de son arrivee (1,2 case) prend 1 fois tes degats et
   reste maudit 9 s (6 avant le 02/12/2026) : il prend 25 % de degats en plus, de toutes les sources (blesser) ; s'il meurt maudit, la malediction saute sur les 2 monstres les plus proches (4 cases) */
const DUREE_MAUDIT = 9; /* (02/12/2026, Mathieu : « arc à tête maudite, marque pendant 9 secondes, il prend 25 % de dégâts en plus (de la part de nous et de toutes nos formes de dégâts, et les alliés aussi profitent de ce bonus) » : 9 s au lieu de 6 ; le +25 % vaut pour tout ce qui passe par blesser, la Fumée du Koulosse comprise depuis ce jour (21-combat.js) ; en groupe la marque part au chef, qui la pose sur le vrai monstre : les coups de tous les joueurs y gagnent, 29zs) */
function maudire(o, M0) {
  const M = M0 || mxc(), deja = o.maudit > 0; o.maudit = DUREE_MAUDIT * M; o.mauditM = Math.max(deja ? o.mauditM || 1 : 1, M); if (deja) return; /* (M : les cristaux de l'arc, la duree et les degats en plus ; la malediction qui saute garde ceux du monstre mort) */ const c0 = combat;
  if (typeof legDessine === 'function' && legDessine('maudite')) { LEG_DESSIN.maudite.serrer(o); chiffre('Maudit !', new T.Vector3(o.x, o.m.position.y + o.haut + 0.4, o.z), 'butin'); return; } /* (son dessin refait, 29zzzzze-leg-dessine.js) */
  const R = 0.45 * (o.d.ombre || 1) + 0.3, an = sansClic(new T.Mesh(new T.RingGeometry(R * 0.8, R, 32), new T.MeshBasicMaterial({ color: '#a64dff', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }))); an.rotation.x = -Math.PI / 2; scene.add(an);
  chiffre('Maudit !', new T.Vector3(o.x, o.m.position.y + o.haut + 0.4, o.z), 'butin'); onde(o.x, o.m.position.y + 0.05, o.z, R * 1.6, '#a64dff', 0.35, 0.8);
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || o.etat !== 'actif' || !(o.maudit > 0)) { jeter(an); return true; }
    an.position.set(o.x, o.m.position.y + 0.07, o.z); an.rotation.z = t * 2; an.material.opacity = 0.6 + 0.25 * Math.sin(t * 6);
    if (Math.random() < dt * 14) emettre(FX_VIF, 1, { x: o.x + (Math.random() - 0.5) * R * 1.6, y: o.m.position.y + 0.2, z: o.z + (Math.random() - 0.5) * R * 1.6, r: 0.05, v: [0, 1.4, 0], dv: 0.2, vie: [0.5, 0.9], taille: [0.13, 0.03], c: ['#e3bcff', '#a64dff'] });
    return false; });
}
function propagerMalediction(mo) {
  const c = combat; if (!c || c.fin) return; const L = c.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - mo.x, o.z - mo.z) < 8).sort((a, b) => Math.hypot(a.x - mo.x, a.z - mo.z) - Math.hypot(b.x - mo.x, b.z - mo.z)).slice(0, 2);
  L.forEach((o) => { const de = new T.Vector3(mo.x, mo.m.position.y + mo.haut * 0.6, mo.z), vers = new T.Vector3(o.x, o.m.position.y + o.haut * 0.6, o.z), g = sansClic(new T.Mesh(new T.SphereGeometry(0.18, 8, 6), new T.MeshBasicMaterial({ color: '#c77dff' }))); scene.add(g); const DM = typeof legDessine === 'function' && legDessine('maudite'); if (DM) { g.visible = false; LEG_DESSIN.maudite.vol(de, vers, 0.35, 1.2); }
    let t = 0; effets.push((dt) => { t += dt / 0.35; if (combat !== c) { jeter(g); return true; } const k = Math.min(1, t); g.position.lerpVectors(de, vers, k); g.position.y += Math.sin(k * Math.PI) * 1.2; if (!DM) emettre(FX_VIF, 1, { x: g.position.x, y: g.position.y, z: g.position.z, r: 0.05, vie: [0.25, 0.4], taille: [0.12, 0.03], c: ['#e3bcff', '#a64dff'] });
      if (k < 1) return false; jeter(g); if (o.etat === 'actif') maudire(o, mo.mauditM || 1); return true; }); });
}
function flecheMaudite(x, z, st) {
  const c = combat, cib = c.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < 2.4 + 0.25 * (o.d.ombre || 1)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
  if (!(typeof legDessine === 'function' && legDessine('maudite'))) { const y = solA(x, z); onde(x, y + 0.05, z, 1.2, '#a64dff', 0.35, 0.7); emettre(FX_VIF, 10, { x, y: y + 0.3, z, r: 0.3, dv: 2.5, haut: true, vie: [0.3, 0.5], taille: [0.12, 0.04], c: ['#e3bcff', '#a64dff'], grav: 6 }); }
  if (!cib) return; blesser(cib, Math.round(st.deg), true); if (cib.etat === 'actif') maudire(cib);
}
/* LES TETES DE L'ANCESTRAL (le Fouet de l'Orbe Maudit, Osa) : il part au clic. Deux tetes de l'Ancestral (son modele, teintees de violet) surgissent du sol de part et
   d'autre de l'Osa ; chacune frappe une fois par seconde, 0,8 fois tes degats.
   (02/12/2026, « les totem tape pas actuellement fin que au corps à corps, il faudrait qu'il ai 5 de Portées, qu'ils reste plus longtemps et au niveaux du focus,
   qu'ils focus la cible la plus proche du porteur (l'osa) et si ils peuvent pas cibler cette personne, la cible la plus faible en HP », puis au formulaire « 8 s »,
   Mathieu) : elles portent a 5 cases (1,3 avant) et restent 8 s (6 avant). Leur cible : le monstre le plus proche de l'Osamodas ; s'il est hors de leur portee,
   celui qui a le moins de vie parmi ceux qu'elles atteignent. De pres (1,3 case) elles mordent comme avant ; de loin elles crachent un orbe maudit, qui arrive en
   0,3 s au plus. */
const TETES_OSA = { duree: 6, portee: 2.6, refonte: { duree: 8, portee: 10 } }, MORSURE_TETE_OSA = 2.6, dureeTetesOsa = () => (osaRefonte() ? TETES_OSA.refonte.duree : TETES_OSA.duree), porteeTeteOsa = () => (osaRefonte() ? TETES_OSA.refonte.portee : TETES_OSA.portee); /* (a l'essai, voir osaRefonte : hors mode test, 6 s et 1,3 case, la cible la plus proche de la tete) */
const GEO_ORBE_TETE = new T.SphereGeometry(0.2, 12, 8), MAT_ORBE_TETE = new T.MeshBasicMaterial({ color: '#c77dff' }); partager(GEO_ORBE_TETE); partager(MAT_ORBE_TETE);
function cibleTeteOsa(c0, info) {
  if (!osaRefonte()) return c0.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - info.x, o.z - info.z) < TETES_OSA.portee + 0.3 * (o.d.ombre || 1)).sort((p1, p2) => Math.hypot(p1.x - info.x, p1.z - info.z) - Math.hypot(p2.x - info.x, p2.z - info.z))[0]; /* (la regle d'avant) */
  const pp = paysanMesh.position, aP = (o) => o.etat === 'actif' && !(o.fume > 0) && Math.hypot(o.x - info.x, o.z - info.z) < porteeTeteOsa() + 0.3 * (o.d.ombre || 1) && (typeof memeEtageLabo !== 'function' || memeEtageLabo(o));
  const pr = plusProcheMonstre(pp); if (pr && aP(pr) && !invul(pr)) return pr; /* (le plus proche du porteur) */
  const L = c0.monstres.filter(aP); if (!L.length) return null; const V = L.filter((o) => !invul(o)); /* (un monstre invulnerable passe apres les autres) */
  return (V.length ? V : L).sort((a, b) => a.pv - b.pv)[0]; /* (sinon le plus faible a portee) */
}
function orbeTeteOsa(info, cib, dg, c1) { /* l'orbe maudit : de la gueule de la tete au monstre */
  const de = info.m ? info.m.position.clone() : new T.Vector3(info.x, info.y0 + 1.7, info.z), b = new T.Mesh(GEO_ORBE_TETE, MAT_ORBE_TETE); b.position.copy(de); scene.add(b);
  const vers = new T.Vector3(cib.x, cib.m.position.y + (cib.haut || 1) * 0.5, cib.z), duree = Math.min(0.3, Math.max(0.12, de.distanceTo(vers) / 34)); let u = 0;
  effets.push((dt) => { if (combat !== c1 || c1.fin) { jeter(b); return true; } u += dt / duree; if (cib.etat === 'actif' && cib.m) vers.set(cib.x, cib.m.position.y + (cib.haut || 1) * 0.5, cib.z);
    b.position.lerpVectors(de, vers, Math.min(1, u)); emettre(FX_LUM, 1, { x: b.position.x, y: b.position.y, z: b.position.z, v: [0, 0.2, 0], vie: [0.18, 0.3], taille: [0.32, 0.05], c: ['#e3bcff', '#a64dff'], a: 0.8 });
    if (u < 1) return false; jeter(b); if (cib.etat === 'actif') { blesser(cib, dg, true); etoileImpact(vers, 0.8, '#c77dff'); emettre(FX_VIF, 8, { x: vers.x, y: vers.y, z: vers.z, r: 0.2, dv: 2.6, vie: [0.25, 0.45], taille: [0.13, 0.04], c: ['#ffffff', '#e3bcff', '#a64dff'], grav: 5 }); } return true; });
}
function tetesOsa(st) {
  const c0 = combat, pp = paysanMesh.position, u = paysanMesh.userData, a = u.angle || 0; u.attaque = { t: 0.08, classe: 'osa', base: a, tour: false, surFrappe: () => {} };
  son('sort'); onde(pp.x, pp.y + 0.05, pp.z, 2.2, '#a64dff', 0.4, 0.8); chiffre('Têtes de l\'Ancestral', new T.Vector3(pp.x, pp.y + 2.6, pp.z), 'gros');
  c0.tetesOsa = [];
  [-1, 1].forEach((s, n) => { const q = pointValide(pp.x, pp.z, pp.x + Math.cos(a) * s * 1.5, pp.z - Math.sin(a) * s * 1.5), y0 = solA(q.x, q.z), info = { x: q.x, z: q.z, y0, cd: 0.5 + n * 0.5, mord: 0, m: null, cible: null, dto: dureeTetesOsa() * mxc() }; c0.tetesOsa.push(info);
    mottes(q.x, y0, q.z, 8, 1.0); poussiere(q.x, y0, q.z, 8, 1.1, '#8a6a48');
    const faire = () => { if (combat !== c0 || c0.fin) return; const T0 = tetesAncestral(); if (!T0 || !T0[n * 2 + 1] || !T0[n * 2 + 1].tri) return; let src = null; MODELES.ancestral.traverse((o) => { if (!src && o.isSkinnedMesh && o.name !== 'contour') src = o.material; });
      const mat = new T.MeshToonMaterial({ map: src && src.map, emissiveMap: src && src.emissiveMap, emissive: new T.Color('#c77dff'), emissiveIntensity: 2.2, color: new T.Color('#d9c2ff'), gradientMap: grad, side: T.DoubleSide }); /* (les yeux luisent en violet : maudites) */
      const h = new T.Mesh(T0[n * 2 + 1].geo, mat); h.scale.setScalar(1.7); h.castShadow = true; sansClic(h); scene.add(h); info.m = h; info.mat = mat; info.cou = couAncestral(1); }; /* (09/11/2026 : sa branche qui sort de terre, voir couAncestral) */
    if (MODELES.ancestral) faire(); else chargerSquelettes(['ancestral']).then(faire);
    let t = 0; effets.push((dt) => { t += dt; const DTO = info.dto, fin = combat !== c0 || c0.fin || t >= DTO + 0.4;
      if (fin) { if (c0.tetesOsa) { const k = c0.tetesOsa.indexOf(info); if (k >= 0) c0.tetesOsa.splice(k, 1); } if (info.m) { scene.remove(info.m); info.mat.dispose(); info.cou.jeter(); mottes(info.x, info.y0, info.z, 6, 0.8); } return true; }
      const monte = Math.min(1, t / 0.4), desc = t > DTO ? Math.max(0, 1 - (t - DTO) / 0.4) : 1, k = Math.min(monte, desc), e = k * (2 - k);
      info.cd -= dt; if (info.mord > 0) info.mord -= dt;
      const cib = cibleTeteOsa(c0, info);
      if (cib && info.cd <= 0 && monte >= 1 && t < DTO) { info.cd = 1 / galvaCadOsa(); info.cible = cib; const c1 = c0, dg = Math.round(st.deg * 0.8 * galvaDegOsa());
        if (Math.hypot(cib.x - info.x, cib.z - info.z) < MORSURE_TETE_OSA + 0.3 * (cib.d.ombre || 1)) { info.mord = 0.3; setTimeout(() => { if (combat !== c1 || cib.etat !== 'actif') return; blesser(cib, dg, true); etoileImpact(new T.Vector3(cib.x, cib.m.position.y + cib.haut * 0.5, cib.z), 0.8, '#c77dff'); }, 150); } /* (de pres : la morsure) */
        else { info.crache = 0.22; orbeTeteOsa(info, cib, dg, c1); } } /* (de loin : l'orbe maudit) */
      if (info.crache > 0) info.crache -= dt;
      if (info.m) { const vise = info.cible && info.cible.etat === 'actif' ? info.cible : cib, ang = vise ? Math.atan2(vise.x - info.x, vise.z - info.z) : Math.atan2(paysanMesh.position.x - info.x, paysanMesh.position.z - info.z) + Math.PI;
        const l = info.mord > 0 ? Math.sin((1 - info.mord / 0.3) * Math.PI) * 0.9 : info.crache > 0 ? -Math.sin((1 - info.crache / 0.22) * Math.PI) * 0.3 : 0; /* (elle se detend vers sa proie ; elle recule un peu en crachant) */
        info.m.position.set(info.x + Math.sin(ang) * l, info.y0 - 0.9 + 2.65 * e - l * 0.45 + Math.sin(t * 3 + n) * 0.06, info.z + Math.cos(ang) * l); info.m.rotation.y = ang + Math.sin(t * 9 + n) * 0.05; /* (la tete au bout de sa branche, 1,75 au-dessus du sol ; elle plonge un peu en mordant) */
        info.cou.poser(info.x, info.y0, info.z, info.m.position, ang, e); }
      if (Math.random() < dt * 6) emettre(FX_VIF, 1, { x: info.x + (Math.random() - 0.5) * 0.8, y: info.y0 + 0.1, z: info.z + (Math.random() - 0.5) * 0.8, r: 0.05, v: [0, 1.2, 0], dv: 0.2, vie: [0.5, 0.8], taille: [0.12, 0.03], c: ['#e3bcff', '#a64dff'] });
      return false; }); });
}
function majBarreBoss(mo) {
  const el = $('boss-barre'); if (!el) return;
  if (mo.etat === 'mort') { if (el._mo === mo) el.hidden = true; return; } /* (01/11/2026 : son corps reste jusqu'a la fin du combat ; il ne cache plus la barre d'un autre boss encore debout) */
  if (el.hidden || el._mo !== mo) { el.hidden = false; el._mo = mo; el._w = el._e = el._t = el._n = null; $('boss-nom').textContent = mo.d.nom; el.classList.toggle('paliers', !!mo.infini); } /* (un nouveau boss : tout se redessine) */
  if (mo.infini && combat && combat.arene && typeof PALIERS_ILE !== 'undefined') { /* LE BOSS DE L'ILE A LA VIE SANS FIN (21/11/2026) : sa barre suit les paliers de l'alliance, le total d'avant ton essai plus ton essai s'il bat ton meilleur */
    const A = combat.arene, tot = (A.avant || 0) + Math.max(A.meilleur0 || 0, Math.round(A.deg)), n = palierIleAtteint(tot), bas = n ? PALIERS_ILE[n - 1].seuil : 0, P = PALIERS_ILE[n];
    const court = $('hud').classList.contains('doigt'), nomP = court ? 'Alliance' : 'Paliers de l’alliance'; if (el._n !== nomP) { el._n = nomP; $('boss-nom').textContent = nomP; } /* (03/12/2026, « sa vie descend quand même ; là le boss il a 500k pv », Mathieu : cette jauge est celle des dégâts de l’alliance, pas la vie du boss ; elle porte son nom, celui du boss et son état passent dans le titre, à côté de la barre rouge toujours pleine) */
    const w = (P ? 100 * (tot - bas) / (P.seuil - bas) : 100).toFixed(1) + '%', txt = (P ? 'Palier ' + (n + 1) + ' : ' + fmt(tot) + ' / ' + fmt(P.seuil) : 'Tous les paliers : ' + fmt(tot)) + (court ? '' : ' dégâts');
    if (el._w !== w || el._t !== txt) { el._w = w; el._t = txt; $('boss-pv').style.width = w; $('boss-pv-txt').textContent = txt; }
    if (A.palierVu == null) A.palierVu = n; else if (n > A.palierVu) { A.palierVu = n; son('niveau'); toast('Palier ' + n + ' de l\'alliance atteint : ' + fmt(PALIERS_ILE[n - 1].seuil) + ' dégâts !', 'or'); chiffre('Palier ' + n + ' !', new T.Vector3(mo.x, mo.m.position.y + mo.haut + 0.6, mo.z), 'gros'); }
  } else { const pv = Math.max(0, Math.ceil(mo.pv)), w = (100 * pv / mo.pvMax).toFixed(1) + '%';
  if (el._w !== w || el._m !== mo.pvMax) { el._w = w; el._m = mo.pvMax; $('boss-pv').style.width = w; $('boss-pv-txt').textContent = fmt(pv) + ' / ' + fmt(mo.pvMax) + ' PV'; } } /* (02/12/2026 : aussi quand sa vie max change, barre pleine ; le Docteur affichait son ancienne vie jusqu'au premier coup recu) */
  const inf = !!mo.infini; el.classList.toggle('rage', !inf && !!mo.enrage); el.classList.toggle('carapace', !inf && mo.carapace > 0); el.classList.toggle('protege', !inf && mo.protege > 0); /* (la jauge des paliers ne prend pas les couleurs de l’état du boss, 03/12/2026) */
  const etat = mo.faible ? 'affaibli, invulnérable' : mo.carapace > 0 ? 'sous sa carapace' : mo.pierre > 0 ? 'en pierre' : mo.protege > 0 ? 'protégé' + ac(mo.d) + ' à ' + Math.round(100 * mo.protege) + ' %' : mo.enrage ? 'en rage' : mo.infini ? 'vie sans fin' : ''; /* (« protégée » pour la Gorgouille, et sa peau de pierre, 20/10/2026) */
  if (el._e !== etat) { el._e = etat; $('boss-etat').textContent = inf ? '' : etat; if (inf) majCombatHud(); } /* (l’île : son état s’écrit dans le titre, titreIle) */
}
/* le titre d’un essai sur l’île des boss ; à la vie sans fin (les paliers de l’alliance) : le nom du boss, puis son état (« vie sans fin », « protégé à 24 % », « sous sa carapace ») */
function titreIle(c) { const B = MONSTRES[c.arene.boss], nom = (B.nomIle || B.nom) + ' colossal' + (B.fem ? 'e' : ''); if (!c.arene.infini) return 'Île des boss : ' + nom;
  const el = $('boss-barre'), e = el && el._mo && el._mo.infini && el._e ? el._e : 'vie sans fin'; return (innerWidth < 600 ? '' : 'Île des boss : ') + nom + ' · ' + e; }
function majCombatHud() {
  const c = combat; if (!c) return;
  const rest = c.file.length + c.monstres.filter((o) => o.etat !== 'mort').length;
  const ecrire = (id, txt) => { const el = $(id); if (el && el.textContent !== txt) el.textContent = txt; } /* (compare au texte affiche : le titre recoit des ajouts apres, 29u et 29zu) */, largeur = (el, w) => { if (el._w !== w) { el._w = w; el.style.width = w; } }; /* (rien n'est reecrit s'il n'a pas change : le labo a 5 au telephone, 30/11/2026) */
  ecrire('combat-titre', c.genre === 'repaire' ? titreRp(c) : c.genre === 'donjon' ? (innerWidth < 600 ? 'Labo : ' + rest + ' monstre' + (rest > 1 ? 's' : '') : 'Labo de Wabbenstein : ' + rest + ' monstre' + (rest > 1 ? 's' : '') + ' en vue') : /* (30/11/2026 : plus de « (essai) » depuis la sortie ; au telephone, court, sinon le bandeau etait coupe) */ c.deroute != null ? 'À terre : ils saccagent ta ferme, ' + Math.max(0, Math.ceil(c.deroute)) + ' s' : c.raid ? 'Simu VSA : ' + rest + ' voleur' + (rest > 1 ? 's' : '') : c.arene ? (c.genre === 'ile' ? titreIle(c) : c.entrainement ? 'Entraînement au Poutch' : c.dev ? 'Arène dev, vague ' + c.n + ' : ' + rest + ' monstre' + (rest > 1 ? 's' : '') : 'Arène, vague ' + c.arene.k + ' : ' + rest + ' monstre' + (rest > 1 ? 's' : '')) : 'Vague ' + c.n + ' : ' + rest + ' monstre' + (rest > 1 ? 's' : '') + ' restant' + (rest > 1 ? 's' : ''));
  largeur($('combat-barre'), (c.genre === 'ile' && c.arene.infini ? 100 : 100 * rest / c.total).toFixed(0) + '%'); /* (03/12/2026 : sur l’île, la barre rouge du titre est la vie du boss, sans fin : toujours pleine ; avant elle comptait les monstres restants et baissait avec sa troupe) */ $('b-fuir').hidden = c.deroute != null; /* (a terre, on ne fuit plus) */
  const f = c.pv / c.pvMax; largeur($('combat-pv'), (100 * f).toFixed(1) + '%'); { const fond = f < 0.3 ? 'var(--rouge)' : ''; if ($('combat-pv')._fond !== fond) { $('combat-pv')._fond = fond; $('combat-pv').style.background = fond; } }
  ecrire('combat-pv-txt', Math.ceil(c.pv) + ' / ' + c.pvMax + ' PV'); majVieHaut();
  const maxD = (k, r) => { const M = c.cdMaxDoigt; if (M && M[k] && c[k] <= 0) M[k] = 0; return Math.max(r, (M && M[k]) || 0); }; /* (la recharge allongee de la visee automatique au doigt, 24b-doigt.js) */
  if (!S_.ulti) { $('ulti-rond').style.setProperty('--cd', '100%'); $('ulti-etat').textContent = niveau(S_.xp) >= NIV_ULTI ? 'à choisir' : 'niveau ' + NIV_ULTI; $('ulti-etat')._t = null; }
  else { $('ulti-rond').style.setProperty('--cd', (100 * c.cdUlti / maxD('cdUlti', rechargeUlti())).toFixed(1) + '%'); majEtatSort('ulti-etat', c.cdUlti); }
  { const nb = typeof sortChoisi === 'function' ? sortChoisi() : null, k = nb ? 'cdB' + nb : 'cdSort', cdS = c[k] || 0; /* (nb : le sort du niveau 30, 60 ou 90 pris a la place du sort de classe, 29zzz-sorts-base.js) */
    $('sort-rond').style.setProperty('--cd', (100 * Math.min(1, cdS / maxD(k, nb ? sortBase(nb).recharge : rechargeSort()))).toFixed(1) + '%'); majEtatSort('sort-etat', cdS); $('b-sort').classList.toggle('pret', cdS <= 0); }
  $('b-ulti').classList.toggle('pret', !!S_.ulti && c.cdUlti <= 0); /* (le liseré dore : pret) */
  majBoutonsLeg();
  { let b = majCombatHud.barrePerso; /* la barre de vie au-dessus de la tete du perso, comme celles des monstres */
    if (!b || !b.isConnected) { b = majCombatHud.barrePerso = document.createElement('div'); b.className = 'pv-monstre pv-perso'; b.innerHTML = '<i></i>'; $('combat-zone').appendChild(b); }
    largeur(b.firstChild, (100 * Math.max(0, f)).toFixed(1) + '%'); b.classList.toggle('bas', f < 0.3);
    if (paysanMesh) versEcran(new T.Vector3(paysanMesh.position.x, paysanMesh.position.y + 2.1, paysanMesh.position.z), b); }
  c.monstres.forEach((o) => {
    if (o.etat !== 'actif') { if (!o.barre.hidden) o.barre.hidden = true; return; }
    if (o.barre.hidden) o.barre.hidden = false; o.barre.classList.toggle('cible', o === c.cible); largeur(o.barre.firstChild, (100 * Math.max(0, o.pv) / o.pvMax).toFixed(0) + '%');
    versEcran(new T.Vector3(o.x, o.m.position.y + o.haut, o.z), o.barre);
  });
}

/* LES SORTS DES ARMES DE LA TORTUE CORAIL (05/11/2026, « sur l'Osamodas tu peux booster ton invocation, sur le Iop un bonus de renforcement, et sur le Cra
   un geyser a distance », Mathieu) : la Carapace de corail (Iop), le Geyser (Cra), la Galvanisation (Osamodas) */
function sortCorail(x, y, z, S, st) {
  const c = combat, cl = classeDe(), pp = paysanMesh.position;
  if (cl === 'iop') { /* la carapace : 3 s, -30 % recus, +20 % donnes (CORAIL_LEG ; 6 s, -40 % et +30 % avant le 24/11/2026). L'eau monte en spirale autour de lui, une bulle de carapace a facettes se forme
       (bleu lagon, aretes de corail), enfle et tourne, des ecailles en orbite ; a la fin elle eclate en eclats (05/11/2026, « tres leger », Mathieu) */
    c.carapace = CORAIL_LEG.duree * mxc(); c.carapaceM = mxc(); const c0 = c, u = paysanMesh.userData; u.attaque = { t: 0, classe: 'iop', base: u.angle, tour: true, surFrappe: () => {} }; /* (le geste seul : un tour sur lui-meme, sans coup) */
    son('sort'); secousse(0.06, 0.2); onde(pp.x, pp.y + 0.06, pp.z, 2.2, '#5cc8f0', 0.45, 0.85); onde(pp.x, pp.y + 0.06, pp.z, 1.4, '#ffffff', 0.3, 0.7);
    chiffre('Carapace de corail', new T.Vector3(pp.x, pp.y + 2.6, pp.z), 'gros');
    let ts = 0; effets.push((dt) => { ts += dt; if (combat !== c0) return true; const P = paysanMesh.position; /* la spirale d'eau qui monte (0,6 s) */
      for (let k = 0; k < 3; k++) { const a = ts * 11 + k * 2.094, r = 1.15 - ts * 0.5;
        emettre(FX_LUM, 2, { x: P.x + Math.sin(a) * r, y: P.y + 0.1 + ts * 3.2, z: P.z + Math.cos(a) * r, r: 0.05, v: [0, 1.2, 0], dv: 0.3, vie: [0.35, 0.6], taille: [0.24, 0.05], c: ['#ffffff', '#9fe4ff', '#3aa6e0'], a: 0.95 }); }
      return ts > 0.6; });
    const g = new T.Group(), plein = new T.Mesh(GEO_BOUCLIER, fxMat('#4ab8e0', 0.24)), fil = new T.Mesh(GEO_BOUCLIER, new T.MeshBasicMaterial({ color: '#ff9a78', wireframe: true, transparent: true, opacity: 0.9, depthWrite: false })); g.add(plein, fil);
    const ec = new T.Group(); for (let k = 0; k < 8; k++) { const e = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 6), new T.MeshToonMaterial({ color: k % 2 ? '#f0604a' : '#4a9ab4', gradientMap: grad })); e.rotation.x = Math.PI / 2; const h = new T.Group(); h.add(e); h.userData.a = k / 8 * Math.PI * 2; ec.add(h); }
    g.traverse((o) => { o.raycast = () => {}; }); ec.traverse((o) => { o.raycast = () => {}; }); scene.add(g); scene.add(ec); let t = 0, eclate = false;
    effets.push((dt) => { t += dt; const P = paysanMesh.position, fin = combat !== c0 || !(c0.carapace > 0);
      if (fin && !eclate) { eclate = true; t = 0; onde(P.x, P.y + 0.06, P.z, 1.6, '#9fe4ff', 0.3, 0.6); /* la bulle eclate */
        emettre(FX_LUM, 26, { x: P.x, y: P.y + 0.9, z: P.z, r: 0.9, dv: 3.2, vie: [0.35, 0.7], taille: [0.16, 0.03], c: ['#ffffff', '#9fe4ff', '#ff9a78'], a: 1, grav: 5, etire: 0.03 }); jeter(ec); }
      if (eclate) { g.position.set(P.x, P.y + 0.85, P.z); g.scale.setScalar(1.25 + t * 1.6); plein.material.opacity = Math.max(0, 0.24 * (1 - t / 0.25)); fil.material.opacity = Math.max(0, 0.9 * (1 - t / 0.25)); if (t > 0.25) { jeter(g); return true; } return false; }
      const f = Math.min(1, t / 0.35), boing = f < 1 ? 0.3 + 0.95 * f + 0.15 * Math.sin(f * Math.PI) : 1.2 + 0.04 * Math.sin(t * 7); /* elle enfle, deborde un peu, puis respire */
      g.position.set(P.x, P.y + 0.85, P.z); g.scale.setScalar(boing); g.rotation.y = t * 0.9; g.rotation.x = 0.15 * Math.sin(t * 1.3);
      plein.material.opacity = 0.2 + 0.06 * Math.sin(t * 5); fil.material.opacity = 0.75 + 0.2 * Math.sin(t * 5);
      ec.position.set(P.x, P.y, P.z); ec.children.forEach((h, k) => { const a = h.userData.a + t * 2.2, r = 1.25 * Math.min(1, t / 0.4); h.position.set(Math.sin(a) * r, 0.5 + 0.55 * Math.sin(t * 2.5 + k), Math.cos(a) * r); h.rotation.y = a; });
      if (Math.random() < dt * 10) emettre(FX_LUM, 1, { x: P.x + (Math.random() - 0.5) * 1.6, y: P.y + 0.2, z: P.z + (Math.random() - 0.5) * 1.6, r: 0.05, v: [0, 1.4, 0], dv: 0.2, vie: [0.5, 0.9], taille: [0.12, 0.03], c: ['#ffffff', '#9fe4ff'], a: 0.85 }); /* des bulles qui montent */
      return false; });
  } else if (cl === 'cra') { /* le geyser : le cercle bleu, 0,6 s, puis le jet ; les monstres touches projetes et sonnes */
    const c0 = c, DG = typeof legDessine === 'function' && legDessine('geyser'); if (DG) LEG_DESSIN.geyser.lancer(x, y, z, S.zone); else onde(x, y + 0.05, z, S.zone, '#5cc8f0', 0.6, 0.5); let t = 0, parti = false; /* (DG : son dessin refait, 29zzzzze-leg-dessine.js) */
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true; if (t < 0.6) return false;
      if (!parti) { parti = true; if (!DG) geyserEau(x, y, z, S.zone * 0.55, ['#2aa8e0', '#bdf0ff', '#16608f']); secousse(0.08, 0.2); son('sort');
        c0.monstres.forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < S.zone) { blesser(o, Math.round(st.deg * 2.5), true); if (o.etat === 'actif') { o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? 0.5 : 1) * mxc()); } } }); }
      return true; });
  } else if (cl === 'osa') { /* la galvanisation : un filet d'eau file en arc de sa main vers son Bouftou, qui grossit, chevrons de bonus, bulles autour
       tant que ca dure, chaque coup eclabousse ; plus fort et plus vif 8 s, et il reste plus longtemps (05/11/2026, etoffee : « tres leger », Mathieu) */
    const gm = mxc(); if (osaRefonte()) { const autres = invocsOsa(c).filter((q) => !q.bouftou); if (!c.invoc && !autres.length) return;
    c.galvaT = c.galvaT0 = 8 * gm; c.galvaM = gm; /* (02/12/2026 : pour toutes les invocations, voir galvaOsa ; celles qui sont la restent 30 % plus longtemps) */
    if (c.dragonnet) c.dragonnet.vie = Math.min(DRAGONNET.duree * (1 + 0.3 * gm), c.dragonnet.vie + DRAGONNET.duree * 0.3 * gm); if (c.bouture) c.bouture.vie = Math.min(DUREE_BOUTURE * (1 + 0.3 * gm), c.bouture.vie + DUREE_BOUTURE * 0.3 * gm);
    if (c.lapino && typeof LAPINO !== 'undefined') c.lapino.vie = Math.min(LAPINO.duree * (1 + 0.3 * gm), c.lapino.vie + LAPINO.duree * 0.3 * gm); if (c.craqboule && typeof COURONNE_CRAQ !== 'undefined') c.craqboule.vie = Math.min(COURONNE_CRAQ.osa.duree * (1 + 0.3 * gm), c.craqboule.vie + COURONNE_CRAQ.osa.duree * 0.3 * gm); if (c.tourelleDoc) c.tourelleDoc.vie += 0.3 * gm * (typeof TOURELLE_DOC !== 'undefined' ? TOURELLE_DOC.duree : 8); (c.tetesOsa || []).forEach((i) => { i.dto += dureeTetesOsa() * 0.3 * gm; });
    autres.forEach((q) => eclatGalva(q.x, q.y, q.z)); if (autres.length && !c.invoc) chiffre('Galvanisé !', new T.Vector3(autres[0].x, autres[0].y + 1.2, autres[0].z), 'gros'); }
    const iv = c.invoc; if (!iv) return; iv.galva = iv.galva0 = 8 * gm; iv.galvaM = gm; iv.vie = Math.min(DUREE_INVOC * (1 + 0.3 * gm), iv.vie + DUREE_INVOC * 0.3 * gm); 
    /* (galvaniser, l'effet de la Tortue Corail, attend un monstre a squelette : appele avec le perso, il plantait et coupait la suite, 05/11/2026) */
    const de = mainDe(paysanMesh) || new T.Vector3(pp.x, pp.y + 1.2, pp.z), c0 = c; let tj = 0; /* le jet d'eau : de vraies gouttes bleues qui filent en arc de sa main a son Bouftou */
    effets.push((dt) => { tj += dt; if (combat !== c0 || !combat.invoc) return true; const k = Math.min(1, tj / 0.42), oy = iv.m.position.y + 0.5;
      for (let j = 0; j < 3; j++) { const q = Math.max(0, k - j * 0.05), X = de.x + (iv.x - de.x) * q, Y = de.y + (oy - de.y) * q + Math.sin(q * Math.PI) * 0.9, Z = de.z + (iv.z - de.z) * q;
        emettre(FX_VIF, 3, { x: X, y: Y, z: Z, r: 0.1, dv: 0.5, vie: [0.3, 0.5], taille: [0.24, 0.07], c: j ? ['#3aa6e0', '#1f7fbf'] : ['#ffffff', '#9fe4ff'], grav: 3 }); }
      return k >= 1; });
    let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || !combat.invoc) return true; if (t < 0.45) return false; /* (a l'arrivee du jet) */
      emettre(FX_VIF, 22, { x: iv.x, y: iv.m.position.y + 0.4, z: iv.z, r: 0.4, dv: 3.4, haut: true, vie: [0.4, 0.75], taille: [0.16, 0.05], c: ['#ffffff', '#9fe4ff', '#3aa6e0'], grav: 7, etire: 0.02 }); flechesBonus(iv.x, iv.m.position.y + 1.0, iv.z, '#3aa6e0'); eauBouftou(iv, true); /* (a l'arrivee du jet, il devient un Bouftou d'eau : « que le Bouftou devienne un Bouftou d'eau, ca le boost », Mathieu, 05/11/2026) */
      const y = iv.m.position.y; onde(iv.x, y + 0.05, iv.z, 1.8, '#5ccbf0', 0.4, 0.8); onde(iv.x, y + 0.05, iv.z, 1.1, '#ffffff', 0.3, 0.6); secousse(0.05, 0.15);
      emettre(FX_LUM, 24, { x: iv.x, y: y + 0.4, z: iv.z, r: 0.5, dv: 3, haut: true, vie: [0.35, 0.7], taille: [0.16, 0.03], c: ['#ffffff', '#9fe4ff', '#3aa6e0'], a: 1, grav: 5, etire: 0.03 });
      chiffre('Galvanisé !', new T.Vector3(iv.x, y + 1.7, iv.z), 'gros'); return true; });
    if (!iv.aura) { const r = new T.Mesh(new T.TorusGeometry(0.75, 0.06, 6, 24), new T.MeshBasicMaterial({ color: '#5ccbf0' })); r.rotation.x = Math.PI / 2; r.position.y = 0.1; iv.m.add(r); iv.aura = r; }
  }
}

function eauBouftou(iv, oui) { /* le Bouftou d'eau : chaque couleur du Bouftou invoque devient un bleu d'eau selon sa clarte (laine claire, peau plus profonde) ; non : ses couleurs reviennent.
  Ses materiaux sont copies d'abord (le modele est partage avec les Bouftous des vagues) */
  if (oui && !iv.couleurs0) { iv.couleurs0 = [];
    iv.m.traverse((o) => { if (!o.isMesh || !o.material || !o.material.color || o.material.side === T.BackSide) return; o.material = o.material.clone(); const h = {}; o.material.color.getHSL(h); iv.couleurs0.push([o, o.material.color.clone()]);
      o.material.color.set('#1f7fbf').lerp(new T.Color('#c8f4ff'), Math.min(1, Math.max(0, (h.l - 0.15) / 0.75))); }); }
  else if (!oui && iv.couleurs0) { iv.couleurs0.forEach(([o, c0]) => o.material.color.copy(c0)); iv.couleurs0 = null; }
}
