'use strict';
/* LA MARCHANDE DE L'HDV (23/12/2026, Mathieu : « fait en sorte que le pnj on puisse lui parler et tous les jours on peut lui vendre certaines ressources / cultures, meme celles a bas
   niveaux, a de tres tres bon prix ; et aussi qu'elle fasse des offres pour acheter certains trucs, tout et n'importe quoi sauf des runes, coffres, cristaux, items legendaires » ;
   « elle peut vendre un lot de fleches, des potions, ressources ou autre »). SUR SA PARTIE SEULEMENT pour l'instant (mchIci).
   - Chaque jour (minuit, heure vraie) : quatre commandes (une petite culture, une moyenne, une des meilleures, une ressource ou laine) et trois offres (combat, ferme, ressources).
     Tirage fixe par jour et par joueur, garde dans S_.marchande : recharger la page ou monter de niveau ne change rien a la journee.
   - LES PRIX partent d'un etalon, R : ce que rapporte une parcelle de la meilleure culture du joueur. Une petite commande vaut 3 R en tout, quelle que soit la culture : l'Orge
     d'un niveau 90 se paie donc tres bien. Les quantites sont limitees, ca ne remplace pas une recolte. prix() compte deja la baisse generale (NERF_KAMAS).
   - PAS DE COMBINE : elle n'achete pas le Ble (l'HDV en vend) ni ce qu'elle propose le meme jour. */
const mchIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
const MCH = { dit: '', portrait: null, tete: null, img: 0 }, MCH_CALQUE = 29;
const mchAlea = (txt) => { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const mchRond = (n) => { if (n < 20) return Math.max(1, Math.round(n)); const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
const mchEtalon = () => Math.max(...CULTURES.filter((c) => !c.arbre && debloquee(c)).map((c) => c.rendement * prix(c.id)), 6);
/* les ressources des monstres deja a la portee du joueur (palier en cours compris), sans le Brassard VSA */
const mchRessources = () => { const p = Math.min(RES_PALIER.length - 1, Math.floor((Math.max(1, S_.vague.num) - 1) / 10)); return RES_PALIER.slice(0, p + 1).reduce((a, L) => a.concat(L), []).filter((id) => PAR_ID[id] && id !== 'brassard_vsa' && id !== 'laine_noire' && id !== 'plume_doree'); };
function mchTirage(date) {
  const al = mchAlea(date + '|' + ((S_.perso && S_.perso.nom) || '') + '|' + classeDe()), pris = new Set(), un = (L) => { const M = L.filter((x) => !pris.has(x.id || x)); if (!M.length) return null; const x = M[Math.floor(al() * M.length)]; pris.add(x.id || x); return x; };
  for (let k = 0; k < 3; k++) al(); const R = mchEtalon(), C = CULTURES.filter((c) => !c.arbre && c.id !== 'ble' && debloquee(c)).sort((a, b) => a.niv - b.niv), n = C.length, achats = [];
  const com = (id, qte, total, mult, rang) => { const p0 = prix(id); achats.push({ id, qte, reste: qte, p0, pu: mchRond(Math.max(mult * p0, total / qte)), rang }); };
  const cult = (L, parcelles, total, mult, rang) => { const c = un(L); if (c) com(c.id, Math.max(5, Math.round(parcelles * c.rendement / 5) * 5), total * R, mult, rang); };
  if (!n) { pris.add('ble'); com('ble', 20, 4 * R, 4, 0); }   /* (avant l'Orge, il n'y a que le Ble) */
  cult(C.slice(0, Math.ceil(n / 3)), 4, 3, 4, 0); cult(C.slice(Math.ceil(n / 3), Math.max(Math.ceil(n / 3) + 1, n - 3)), 3, 3, 3, 1); cult(C.slice(Math.max(0, n - 3)), 2, 0, 2.5, 2);
  { const L = mchRessources().filter((id) => id !== 'laine' || S_.bouftous.length); if (S_.tofus) L.push('plume'); const id = un(L.map((x) => PAR_ID[x])); if (id) com(id.id, id.id === 'plume' || id.id === 'laine' ? 10 : 5, 2 * R, 3, 3); }
  /* ce qu'elle propose : une offre par famille */
  const O = [], art = (genre, id, qte, nom, ico, normal, part, note) => ({ genre, id, qte, nom, ico, normal: Math.round(normal), cout: mchRond(normal * part), note, pris: false });
  const coutIl = (r) => r.il.reduce((t, [x, q]) => t + q * prix(x), 0), rec = (id) => RECETTES_ATELIER.find((r) => r.id === id);
  const combat_ = [() => art('fleches', '', 100, 'flèches d\'arbalète', 'fleches', PRIX_FLECHE * 100, 0.6), () => art('filets', '', 10, 'filets de capture', 'filet', PRIX_FILET * 10, 0.6)];
  POTS_HDV.forEach((t) => combat_.push(() => art('pots', t, 5, POTS[t].court.replace(/^./, (x) => x.toLowerCase()), 'pot-' + t, prixPot(t) * 5, 0.65)));
  if (niv('arbalete') >= 6 && rec('acier')) for (let k = 0; k < 2; k++) combat_.push(() => art('acier', '', rec('acier').donne * 2, 'carreaux d\'acier', 'carreaux-acier', coutIl(rec('acier')) * 2, 1, 'au prix des ressources, déjà fabriqués'));
  if (niv('atelier') && rec('bouclier')) combat_.push(() => art('boucliers', '', 1, 'bouclier de carapace', 'bouclier-ecailles', coutIl(rec('bouclier')), 1, 'au prix des ressources, déjà fabriqué'));
  O.push(combat_[Math.floor(al() * combat_.length)]());
  const ferme_ = C.slice(-5).map((c) => () => art('graines', c.id, 10, 'graines ' + de(c.nom), c.id, prixGraine(c) * 10, 0.65)); ferme_.push(() => art('grange', 'ble', 60, 'Blé pour tes Bouftous', 'ble', prixAchatBle() * 60, 0.6));
  C.filter((c) => c.mange && !pris.has(c.id)).forEach((c) => ferme_.push(() => art('grange', c.id, 10, PAR_ID[c.id].nom + 's à manger', c.id, prix(c.id) * 10, 1.4, 'à manger avant une vague'))); if (niveau(S_.xp) >= 80) ferme_.push(() => art('grange', 'bananagrume', 2, 'Bananagrumes', 'bananagrume', prix('bananagrume') * 2, 1.6, 'à manger avant une vague'));
  O.push(ferme_[Math.floor(al() * ferme_.length)]());
  { const r = un(mchRessources().map((x) => PAR_ID[x])) || (pris.has('plume') ? null : PLUME); if (r) O.push(art('grange', r.id, r.id === 'laine' || r.id === 'plume' ? 10 : 6, r.nom, r.id, prix(r.id) * (r.id === 'laine' || r.id === 'plume' ? 10 : 6), 2, 'sans aller les chercher en vague')); }
  return { date, achats, offres: O, vu: false };
}
function mchJour() { const auj = jourDe(tempsReel()); if (!S_.marchande || S_.marchande.date !== auj) { S_.marchande = mchTirage(auj); MCH.dit = ''; } return S_.marchande; }
const mchPret = () => mchJour().achats.filter((a) => a.reste > 0 && (S_.grange[a.id] || 0) > 0).length;

/* ---------- ce qu'elle dit ---------- */
const MCH_MOTS = {
  bonjour: ['Approche, approche. J\'ai de l\'or plein les poches et une liste longue comme ma barbe. Enfin, si j\'en avais une.', 'Ah, te voilà ! Montre un peu ce que tu as dans ta grange.', 'Je paie bien, mais je paie une fois par jour. Mon médecin dit que ça me fait du mal de dépenser.', 'Tu sens ça ? C\'est l\'odeur des bonnes affaires. Ou de mes bottes.',
    'Même tes petites récoltes m\'intéressent. J\'ai un client qui ne jure que par ça.', 'Chut. Le voisin croit que j\'achète au prix de l\'étal.', 'Un Enutrof qui donne de l\'or, ça se voit une fois par siècle. Profites-en.'],
  vente: ['Marché conclu ! Compte tes pièces, moi j\'ai déjà compté.', 'Oh, la belle marchandise. Ça me fend le cœur de payer autant.', 'Voilà ton or. Je lui ai dit au revoir, à chaque pièce.', 'Parfait. Mon client va pleurer de joie, et moi de tristesse.'],
  achat: ['Bon choix. À ce prix-là, je perds de l\'argent. Enfin, presque.', 'Emballé ! Ni repris, ni échangé, ni remboursé.', 'Tu as l\'œil. Je gardais ça pour moi.'],
  fini: ['Ma liste est vide et ma bourse aussi. Reviens demain !', 'C\'est tout pour aujourd\'hui. J\'ai besoin de m\'asseoir sur mon coffre.'],
};
const mchDit = (cle) => { const L = MCH_MOTS[cle].filter((x) => x !== MCH.dit); MCH.dit = L[Math.floor(Math.random() * L.length)]; };

/* ---------- son portrait : elle-meme, avec sa tenue du moment, photographiee dans le jeu sur un calque a part ---------- */
function mchPortrait() {
  const E = window.ENUTROF_HDV; if (!E || !E.G) return null; if (MCH.portrait && performance.now() - MCH.img < 600000) return MCH.portrait;
  if (performance.now() < (MCH.apres || 0)) return MCH.portrait || null; /* (23/12/2026, « rien dans la bulle blanche ? », Mathieu : photo prise avant qu'elle soit dessinee, vide, et gardee toute la partie ; une photo vide ne compte plus, on reessaie, et une image toute prete la remplace en attendant) */
  const G = E.G, W = 520, H = 640, rt = new T.WebGLRenderTarget(W, H), L = [], vis = G.visible, ry = G.rotation.y, fond = scene.background, coul = rendu.getClearColor(new T.Color()), al = rendu.getClearAlpha(), ombre = rendu.shadowMap.autoUpdate, brume = scene.fog;
  try {
    rt.texture.encoding = rendu.outputEncoding; G.visible = true; G.rotation.y = 0.35; G.updateMatrixWorld(true); G.traverse((o) => { o.layers.enable(MCH_CALQUE); L.push(o); }); scene.traverse((o) => { if (o.isLight) { o.layers.enable(MCH_CALQUE); L.push(o); } });
    const s = G.scale.y, c = G.position, q = E.photo || { y: 1.02, z: 3.35, vers: 0.84 }, cam = new T.PerspectiveCamera(22, W / H, 0.1, 50); cam.position.set(c.x, c.y + q.y * s, c.z + q.z * s); cam.lookAt(c.x, c.y + q.vers * s, c.z); /* (photo : le cadre de la nouvelle Enutrof, 29zzzf) */ cam.layers.set(MCH_CALQUE); cam.updateMatrixWorld();
    scene.background = null; scene.fog = null; rendu.shadowMap.autoUpdate = false; rendu.setRenderTarget(rt); rendu.setClearColor(0x000000, 0); rendu.clear(); rendu.render(scene, cam); const px = new Uint8Array(W * H * 4); rendu.readRenderTargetPixels(rt, 0, 0, W, H, px); let plein = 0, lus = 0; for (let k = 3; k < px.length; k += 388) { lus++; if (px[k] > 128) plein++; } if (plein < lus * 0.08) throw new Error('photo vide');
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); x.putImageData(im, 0, 0); MCH.portrait = cv.toDataURL('image/png'); const c2 = document.createElement('canvas'); c2.width = c2.height = 96; const [tx, ty, tc] = q.tete || [0.17, 0.02, 0.66]; c2.getContext('2d').drawImage(cv, W * tx, H * ty, W * tc, W * tc, 0, 0, 96, 96); /* (tete : son visage en entier, 29/12/2026) */ MCH.tete = c2.toDataURL('image/png'); MCH.img = performance.now();
  } catch (e) { MCH.rates = (MCH.rates || 0) + 1; MCH.apres = performance.now() + (MCH.rates < 8 ? 3000 : 120000); if (e.message !== 'photo vide') console.warn('marchande : portrait', e); } finally { L.forEach((o) => o.layers.disable(MCH_CALQUE)); G.visible = vis; G.rotation.y = ry; scene.background = fond; scene.fog = brume; rendu.shadowMap.autoUpdate = ombre; rendu.setRenderTarget(null); rendu.setClearColor(coul, al); rt.dispose(); }
  return MCH.portrait;
}

/* ---------- la fenetre ---------- */
{ const om0 = ouvrirModale; ouvrirModale = function (nom) { const r = om0.apply(this, arguments); const c = document.getElementById('carte'); if (c) c.classList.toggle('marchande', nom === 'marchande'); return r; }; }
const mchNeuve = () => (window.ENUTROF_HDV && ENUTROF_HDV.neuve ? '-b' : '');   /* (la nouvelle Enutrof de l'etal, 29/12/2026 : ses images de secours) */
const mchTete = () => { if (!MCH.tete) mchPortrait(); return MCH.tete ? '<img src="' + MCH.tete + '" alt="">' : icoB('marchande-petite' + mchNeuve()); };   /* (son visage, pour sa bulle et le bandeau de l'HDV) */
const mchIcone = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="">';
function ouvrirMarchande() {
  if (!mchIci() || combat) return; if (enRuine('hdv')) { toast('L\'hôtel de vente est en ruine : la marchande attend qu\'il soit réparé.', 'alerte'); return; }
  const J = mchJour(), fini = J.achats.every((a) => a.reste <= 0); J.vu = true; if (!MCH.dit) mchDit(fini ? 'fini' : 'bonjour'); const y = (document.querySelector('.mch-droite') || {}).scrollTop || 0;
  const p = mchPortrait(), com = J.achats.map((a, k) => { const v = PAR_ID[a.id], st = S_.grange[a.id] || 0, q = Math.min(st, a.reste), fait = a.reste <= 0;
    return '<div class="mch-com' + (fait ? ' fait' : '') + '"><span class="mch-ico">' + mchIcone(a.id) + '</span><div class="mch-txt"><b>' + v.nom + '</b><span class="mch-pu">' + fmt(a.pu) + ' ' + KAMA + ' pièce <s>' + fmt(a.p0) + ' à l\'étal</s></span><i class="mch-jauge"><u style="width:' + Math.round(100 * (a.qte - a.reste) / a.qte) + '%"></u><em>' + (a.qte - a.reste) + ' sur ' + a.qte + '</em></i></div>'
      + (fait ? '<span class="mch-ok">Livré</span>' : '<button type="button" class="mch-vendre" data-mch-vendre="' + k + '"' + (q ? '' : ' disabled') + '>' + (q ? '<b>Vendre ' + q + '</b><span>+' + fmt(q * a.pu) + ' ' + KAMA + '</span>' : '<b>Rien en stock</b><span>jusqu\'à ' + fmt(a.reste * a.pu) + ' ' + KAMA + '</span>') + '</button>') + '</div>'; }).join('');
  const off = J.offres.map((o, k) => { const rem = Math.round(100 * (1 - o.cout / o.normal)), peu = S_.kamas < o.cout; return '<div class="mch-off' + (o.pris ? ' fait' : '') + '">' + (rem >= 10 ? '<em class="mch-rem">-' + rem + ' %</em>' : '') + '<span class="mch-plateau">' + mchIcone(o.ico) + '<i>×' + o.qte + '</i></span><b>' + o.nom.replace(/^./, (x) => x.toUpperCase()) + '</b><small>' + (o.note || (rem >= 10 ? '<s>' + fmt(o.normal) + ' ' + KAMA + ' à l\'étal</s>' : '')) + '</small>'
      + (o.pris ? '<span class="mch-ok">À toi</span>' : '<button type="button" class="mch-acheter" data-mch-acheter="' + k + '"' + (peu ? ' disabled' : '') + '>' + fmt(o.cout) + ' ' + KAMA + '</button>') + '</div>'; }).join('');
  const m = new Date(tempsReel()), reste = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 1) - m, h = Math.floor(reste / 3600000);
  ouvrirModale('marchande', '<div class="mch"><button type="button" class="ec-fermer" data-fermer aria-label="Fermer">✕</button><div class="mch-gauche"><i class="mch-auvent"></i>' + '<img class="mch-portrait" src="' + (p || 'assets/icones/marchande-portrait' + mchNeuve() + '.png?v=' + VERSION_MODELES) + '" alt="">' + '<p class="mch-bulle">' + MCH.dit + '</p></div>'
    + '<div class="mch-droite"><h2>La marchande</h2><div class="mch-bourse">' + fmt(S_.kamas) + ' ' + KAMA + '</div><div class="mch-titre">Ce que je t\'achète aujourd\'hui</div>' + com + '<div class="mch-titre">Ce que je te propose</div><div class="mch-offres">' + off + '</div><p class="mch-pied">Nouvelle liste dans ' + (h ? h + ' h' : Math.max(1, Math.round(reste / 60000)) + ' min') + ', à minuit.</p></div></div>');
  const d = document.querySelector('.mch-droite'); if (d) d.scrollTop = y; mchBulle();
}
function mchVendre(k) {
  const J = mchJour(), a = J.achats[k]; if (!a || combat) return; const q = Math.min(S_.grange[a.id] || 0, a.reste); if (q <= 0) return; const gain = q * a.pu;
  S_.grange[a.id] -= q; a.reste -= q; S_.kamas += gain; compter('ventes'); compter('kamasVentes', gain); son('kamas'); mchDit(J.achats.every((x) => x.reste <= 0) ? 'fini' : 'vente'); toast('Vendu à la marchande : ' + q + ' ' + nomRessources(a.id, q) + ', +' + fmt(gain) + ' kamas.', 'or');
  rendreHaut(); rendreGrange(); sauver(); ouvrirMarchande();
}
function mchAcheter(k) {
  const o = mchJour().offres[k]; if (!o || o.pris || combat) return; if (S_.kamas < o.cout) { toast('Il te manque ' + fmt(o.cout - S_.kamas) + ' kamas.'); return; }
  S_.kamas -= o.cout; o.pris = true; if (o.genre === 'fleches' || o.genre === 'filets' || o.genre === 'acier' || o.genre === 'boucliers') S_[o.genre] = (S_[o.genre] || 0) + o.qte; else { S_[o.genre] = S_[o.genre] || {}; S_[o.genre][o.id] = (S_[o.genre][o.id] || 0) + o.qte; }
  son('kamas'); mchDit('achat'); toast('+' + o.qte + ' ' + o.nom + '.', 'or'); rendreHaut(); rendreGrange(); if (typeof rendreArbaleteBulle === 'function') rendreArbaleteBulle(); sauver(); ouvrirMarchande();
}
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-mch-vendre],[data-mch-acheter],[data-mch-ouvrir]') : null; if (!b || b.disabled) return; e.stopPropagation(); e.preventDefault();
  if (b.dataset.mchVendre != null) mchVendre(+b.dataset.mchVendre); else if (b.dataset.mchAcheter != null) mchAcheter(+b.dataset.mchAcheter); else ouvrirMarchande(); }, true);

/* ---------- lui parler : la toucher, sa bulle au-dessus de la tete, ou le bandeau en haut de l'HDV (clavier et manette) ---------- */
const mchA = new T.Vector3(), mchB = new T.Vector3(), mchP = new T.Vector3();
/* le rayon de la souris passe-t-il par elle ? (ses maillages ne se touchent pas, on prend une colonne ; ce qui est nettement devant la cache) */
function mchTouchee(rayon, hits) { const E = window.ENUTROF_HDV; if (!mchIci() || !E || !E.G || !E.G.visible) return false; mchA.copy(E.G.position); mchB.copy(mchA); mchA.y += 0.15; mchB.y += 1.4 * E.G.scale.y; const d2 = rayon.ray.distanceSqToSegment(mchA, mchB, mchP); if (d2 > 0.1) return false; const t = mchP.distanceTo(rayon.ray.origin); return !(hits[0] && hits[0].distance < t - 1.6); }
/* SA BULLE, A LA PREMIERE CONNEXION DU JOUR SEULEMENT (28/12/2026, « la notif de la vendeuse, on l'a a la premiere connexion du jour, apres elle disparait, c'est chiant qu'elle reste », Mathieu) :
   elle annonce la nouvelle liste une minute, le temps de la voir (une fenetre ouverte ou la pause ne comptent pas), puis s'en va jusqu'au lendemain ; lui parler la retire tout de suite. Avant, elle restait tant
   qu'on avait en grange de quoi remplir une commande. S_.marchande.bulle : deja montree aujourd'hui, dans cette partie ; le bandeau en haut de l'HDV, lui, dit toujours ce qu'elle achete */
const MCH_BULLE = { duree: 60, pas: 1.5 };
function mchAnnonce(J) {
  if (J.vu) return false; const cle = J.date + '|' + S_.perso.nom + '|' + S_.perso.classe;
  if (MCH.bulleDe !== cle) { if (J.bulle) return false; MCH.bulleDe = cle; MCH.bulleT = 0; }
  J.bulle = 1; if (!modaleOuverte && !enPause && !document.hidden) MCH.bulleT += MCH_BULLE.pas; return MCH.bulleT <= MCH_BULLE.duree;
}
function mchBulle() { const E = window.ENUTROF_HDV; if (typeof retirerBulle !== 'function') return; if (!mchIci() || combat || enAccueil || !E || !E.G || !E.G.visible || lieu !== 'ferme' || enRuine('hdv')) { retirerBulle('marchande'); return; }
  if (!mchAnnonce(mchJour())) { retirerBulle('marchande'); return; } const g = E.G.position; bulle('marchande', mchTete(), 'or', [g.x, g.y + 1.95 * E.G.scale.y, g.z], 'marchande:1', '', 'La marchande a une nouvelle liste : va lui parler'); }
setInterval(() => { try { mchBulle(); } catch (e) { /* rien */ } }, MCH_BULLE.pas * 1000);
{ const oh0 = ouvrirHdv0; ouvrirHdv0 = function () { const r = oh0.apply(this, arguments); try { if (mchIci() && !enRuine('hdv') && modaleOuverte === 'hdv') { const t = document.querySelector('#carte .hdv-tete'), n = mchPret(); if (t) t.insertAdjacentHTML('afterend', '<button type="button" class="mch-bandeau" data-mch-ouvrir>' + mchTete() + '<span><b>Parler à la marchande</b><small>' + (n ? 'Elle t\'achète ' + n + ' chose' + (n > 1 ? 's' : '') + ' de ta grange, à prix d\'or' : 'Ses commandes et ses offres du jour') + '</small></span><i>›</i></button>'); } } catch (e) { console.warn('marchande', e); } return r; }; }
window.MARCHANDE = { ouvrir: ouvrirMarchande, touchee: mchTouchee, tirage: mchTirage };
