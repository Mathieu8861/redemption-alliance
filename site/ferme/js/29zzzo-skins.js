'use strict';
/* LES SKINS DE COIFFE ET DE CAPE (22/12/2026, Mathieu par Discord : « cree des skins de coiffe et cape qu'on peut placer par-dessus ses items, ce serait des recompenses de
   palier ou de succes tres rare, ou achetables en boutique », « fais les adapter aux classes ») : la suite des apparats (29zzzi), sur sa partie seulement.
   - dix coiffes (blender/coiffes-apparats.py, fichiers coiffes-<perso>-v6) et six capes (blender/capes-apparats.py, capes-<perso>-app), ajustees une fois sur chaque perso ;
   - une case « Skin » au coin de la coiffe et de la cape dans la fiche : elle ouvre le choix, avec ce qu'on a et comment avoir le reste ;
   - S_.apparats : ceux qu'on a ; S_.apparat : ceux qu'on porte. Rien ne change aux stats. */
const SKINS = {   /* cle : [nom, emplacement, kamas, pepites, 'lot de succes'] */
  appflammes: ['Couronne de flammes', 'coiffe', 0, 0, 4], apppepito: ['Chapeau de Pépito', 'coiffe', 0, 0, 5], appbob: ['Bob de pêcheur', 'coiffe', 0, 0, 7], appaureole: ['Auréole', 'coiffe', 0, 0, 10],
  apptoque: ['Toque du chef', 'coiffe', 150000, 0], apptofu: ['Nid de Tofu', 'coiffe', 250000, 0], apppirate: ['Tricorne de pirate', 'coiffe', 0, 120], apphaut: ['Haut-de-forme', 'coiffe', 0, 120], appsorcier: ['Chapeau de sorcier', 'coiffe', 0, 150], appcouronne: ['Couronne d\'or', 'coiffe', 0, 250],
  capefeu: ['Cape de feu', 'cape', 0, 0, 11], capeplumes: ['Cape de plumes', 'cape', 200000, 0], capepirate: ['Pavillon noir', 'cape', 250000, 0], capegivre: ['Cape de givre', 'cape', 0, 120], capenuit: ['Cape étoilée', 'cape', 0, 150], caperoyale: ['Cape royale', 'cape', 0, 250] };
Object.entries(SKINS).forEach(([k, [nom, emp]]) => { APPARATS[k] = { nom, emp, ico: 'skin-' + k, webp: true, neuf: true, desc: 'Il se porte par-dessus ta ' + emp + ' : tu gardes ses caractéristiques.' }; });
const skinsIci = () => { try { return !!passIci(); } catch (e) { return false; } };
const skinIcone = (k) => 'assets/icones/' + APPARATS[k].ico + (APPARATS[k].webp ? '.webp' : '.png') + '?v=20261222b'; /* (leur propre version : icones refaites le 22/12) */
window.apparatCape = () => { try { return apparatPorte('cape'); } catch (e) { return ''; } };
/* d'ou il vient, en clair */
const skinSource = (k) => { const s = SKINS[k]; if (!s) return 'Un cadeau rare de l\'Arène de Noël'; if (s[4] != null) return 'Liste de succès « ' + SUCCES_LISTES[s[4]].nom + ' » complète'; return (s[3] ? s[3] + ' ' + PEPITE : fmt(s[2]) + ' ' + KAMA) + ' chez Pépito'; };
/* les lots « Apparat » des listes de succes (S_.lotsSuc) deviennent les vrais skins */
function skinsDesLots() { if (!S_ || !S_.lotsSuc || !skinsIci()) return; Object.entries(SKINS).forEach(([k, s]) => { if (s[4] != null && S_.lotsSuc['a' + s[4]] && !(S_.apparats || {})[k] && gagnerApparat(k)) toast(s[0] + ' : un skin de plus. Il se met dans ta fiche, au coin de ta ' + s[1] + '.', 'or'); }); }
setInterval(() => { try { skinsDesLots(); } catch (e) { /* rien */ } }, 3000);

/* ---------- le choix, dans la fiche ---------- */
function ouvrirSkins(emp) {
  fermerSkins(); const A = apparatsDe(), porte = apparatPorte(emp), L = Object.keys(APPARATS).filter((k) => APPARATS[k].emp === emp).sort((a, b) => (A[b] ? 1 : 0) - (A[a] ? 1 : 0));
  const v = document.createElement('div'); v.id = 'choix-skins'; v.innerHTML = '<div class="sk-boite"><button type="button" class="sk-fermer" data-skin-fermer aria-label="Fermer">×</button><b class="sk-titre">Skins de ' + emp + '</b><p>On voit le skin, tu gardes les stats de ta ' + emp + '.</p><div class="sk-grille"><button type="button" class="sk-carte' + (porte ? '' : ' on') + '" data-skin="" data-skin-emp="' + emp + '"><span class="sk-rien"></span><b>Aucun</b><small>ta vraie ' + emp + '</small></button>'
    + L.map((k) => '<button type="button" class="sk-carte' + (porte === k ? ' on' : '') + (A[k] ? '' : ' verrou') + '" data-skin="' + k + '" data-skin-emp="' + emp + '"><img src="' + skinIcone(k) + '" alt=""><b>' + APPARATS[k].nom + '</b><small>' + (porte === k ? 'porté' : A[k] ? 'à toi' : skinSource(k)) + '</small></button>').join('') + '</div></div>'; if (typeof daInsecables === 'function') v.innerHTML = daInsecables(v.innerHTML); document.body.appendChild(v);
}
function fermerSkins() { const v = document.getElementById('choix-skins'); if (v) v.remove(); }
{ const ca0 = caseApparat; caseApparat = function () { if (!skinsIci()) return ca0.apply(this, arguments); const carte = document.getElementById('carte'); if (!carte || modaleOuverte !== 'perso' || carte.querySelector('.fp-apparat')) return;
    for (const emp of ['coiffe', 'cape']) { const co = carte.querySelector('.fp-slot[data-fp-slot="' + emp + '"]'); if (!co || !co.parentElement) continue; const k = apparatPorte(emp), b = document.createElement('button'); let p = co.parentElement; while (getComputedStyle(p).display === 'contents' && p.parentElement) p = p.parentElement; /* (26/12/2026 : au telephone la colonne n'a pas de boite, le rond s'accrochait a la fenetre et restait sur place quand on defilait) */ b.type = 'button'; b.className = 'fp-apparat sk-case' + (k ? ' porte' : ''); b.dataset.skinOuvrir = emp; b.dataset.info = k ? 'Skin : ' + APPARATS[k].nom : 'Mettre un skin par-dessus ta ' + emp;
      b.innerHTML = (k ? '<img src="' + skinIcone(k) + '" alt="">' : '<i>+</i>') + '<small>Skin</small>'; if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; const place = () => { b.style.top = (co.offsetTop - 7) + 'px'; b.style.left = (co.offsetLeft + co.offsetWidth - 19) + 'px'; }; /* (26/12/2026 : au telephone la vitrine change de hauteur apres coup, et les ronds restaient sur la ceinture et les bottes : ils suivent leur case) */ /* (23/12/2026, « reduis la taille des ronds des skins », Mathieu : 26 px, dans le coin, ils couvraient la piece) */ p.appendChild(b); place(); if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(place); [co, co.closest('.fp-poupee'), co.closest('.fp-corps')].forEach((e) => e && ro.observe(e)); } } }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-skin-ouvrir],[data-skin],[data-skin-fermer],[data-bt-skin]') : null;
  if (!b) { if (e.target && e.target.id === 'choix-skins') { e.stopPropagation(); fermerSkins(); } return; } e.stopPropagation(); e.preventDefault();
  if (b.dataset.skinOuvrir) return ouvrirSkins(b.dataset.skinOuvrir); if (b.dataset.skinFermer != null) return fermerSkins(); if (b.dataset.btSkin) return acheterSkin(b.dataset.btSkin);
  if (typeof combat !== 'undefined' && combat) { toast('Change ton skin hors combat.', 'alerte'); return; } const emp = b.dataset.skinEmp, k = b.dataset.skin;
  if (k && !apparatsDe()[k]) { toast(APPARATS[k].nom + ' : ' + (SKINS[k] && SKINS[k][4] == null ? 'il s\'achète chez Pépito, onglet Skins.' : skinSource(k).toLowerCase() + '.'), 'alerte'); return; }
  porterApparat(emp, k || null); try { son('clic'); } catch (er) { /* rien */ } fermerSkins(); ouvrirPerso(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('choix-skins')) { e.stopPropagation(); fermerSkins(); } }, true);
{ const fm = fermerModale; fermerModale = function () { fermerSkins(); return fm.apply(this, arguments); }; }

/* ---------- l'onglet Skins de Pepito ---------- */
ONGLETS_BOUT.push(['skins', 'Skins']);
CORPS_BOUT.skins = () => { const A = S_.apparats || {}, carte = (k) => { const s = SKINS[k], ok = s[3] ? ogr().n >= s[3] : S_.kamas >= s[2], de = s[4] != null; return '<div class="bt-carte' + (de && !A[k] ? ' bt-succes' : '') + '"><img src="' + skinIcone(k) + '" alt=""><b>' + s[0] + '</b><small>' + (de ? 'succès « ' + SUCCES_LISTES[s[4]].nom + ' »' : 'skin de ' + s[1]) + '</small>' + (A[k] ? '<span class="bt-a-toi">à toi</span>' : de ? '<span class="bt-a-toi non">à gagner</span>' : '<button class="btn kamas mini" data-bt-skin="' + k + '"' + (ok ? '' : ' disabled') + '>' + (s[3] ? s[3] + ' ' + PEPITE : fmt(s[2]) + ' ' + KAMA) + '</button>') + '</div>'; }, K = Object.keys(SKINS);
  return '<p class="hdv-aide">Un skin se porte par-dessus ta coiffe ou ta cape : on voit le skin, tu gardes les stats. Il se met dans ta fiche.</p><div class="bt-grille">' + K.filter((k) => SKINS[k][4] == null).concat(K.filter((k) => SKINS[k][4] != null)).map(carte).join('') + '</div>'; };
function acheterSkin(k) { const s = SKINS[k]; if (!s || s[4] != null || !skinsIci() || (S_.apparats || {})[k]) return; if (!payerPepito(s[2], s[3], 'skin ' + s[0].toLowerCase())) return; noterAchat('skins', k); gagnerApparat(k); son('kamas'); sauver(); rendreHaut(); toast(s[0] + ' : à toi. Il se met dans ta fiche, au coin de ta ' + s[1] + '.', 'or'); ouvrirBoutique(); }
