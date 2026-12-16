/* L'ATELIER DES TOURS (16/12/2026, PROPOSITIONS-2026-12-16.md section 3, « ok on enchaine », Mathieu) : apres le niveau 5, les tours ne progressaient plus
   (le chateau du niveau 80 les passe au niveau 6, et c'est tout). Chaque tour a maintenant ses rangs, sur 4 lignes : Degats, Cadence, Portee, Solidite.
   Ils sont ranges par emplacement (S_.atTours[0 a 3], la case de la tour porte son numero : c.slot) : une tour qu'on deplace ou qu'on demonte les garde,
   et les 4 tours du chateau reprennent les emplacements 0 a 3. Au rang 5 d'une ligne, une specialisation au choix (perforante, givre, incendiaire, tueuse de
   geants, eclats), payee puis changeable contre des kamas. Sur le compte de Mathieu seulement (AP_ICI), comme les autres nouveautes.
   (Chiffres du plan valide le 16/12/2026, PLAN-ATELIER-TOURS.md, « oui, regle-le », Mathieu, apres « moins fort » et « le cout doit etre eleve » :
   +8 % de degats, +3 % de tirs, +10 % de PV par rang au lieu de 12, 5 et 15 ; specialisation au niveau 70, 300 000 kamas et 20 Couennes, 200 000 pour en changer) */
const AT_TOURS = {
  lignes: [
    { k: 'deg', nom: 'Dégâts', picto: 'degats', max: 10, pas: 0.08, desc: 'Chaque rang : +8 % de dégâts par flèche.' },
    { k: 'cad', nom: 'Cadence', picto: 'cadence', max: 8, pas: 0.03, desc: 'Chaque rang : 3 % de tirs en plus.' },
    { k: 'por', nom: 'Portée', picto: 'portee', max: 4, pas: 0.25 * S, desc: 'Chaque rang : +0,25 case de portée.' },
    { k: 'pv', nom: 'Solidité', picto: 'vita', max: 10, pas: 0.10, desc: 'Chaque rang : +10 % de points de vie.' }],
  prix: (r) => Math.floor(10000 * Math.pow(1.6, r - 1) / 1000) * 1000, /* rang 1 : 10 000, rang 5 : 65 000, rang 10 : 687 000 */
  niv: (r) => 30 + 7 * (r - 1), /* rang 1 au niveau 30, puis un rang tous les 7 niveaux (rang 10 au 93) */
  res: { 6: [['kaliptus', 8]], 7: [['couenne', 10]], 8: [['couenne', 15]], 9: [['plume_kanniboul', 10], ['ecaille_tortue', 10]], 10: [['ecorce_abraknyde', 10], ['soie_arakne', 10]] },
  speRang: 5, speNiv: 70, speKamas: 300000, speRes: [['couenne', 20]], speChange: 200000,
  spes: [
    { id: 'perce', nom: 'Perforante', picto: 'portee', couleur: '#d9c08a', desc: 'La flèche traverse : un 2e monstre, juste derrière la cible, prend les mêmes dégâts.' },
    { id: 'givre', nom: 'Givre', picto: 'lenteur', couleur: '#8fd8ff', desc: 'Le monstre touché est ralenti de 20 % pendant 1 s.' },
    { id: 'feu', nom: 'Incendiaire', picto: 'rage', couleur: '#ff7a1e', desc: 'Le monstre touché brûle : 30 % des dégâts de la flèche en plus, sur 3 s.' },
    { id: 'geants', nom: 'Tueuse de géants', picto: 'couronne', couleur: '#f2b630', desc: '+30 % de dégâts sur les boss et les demi-boss.' },
    { id: 'eclats', nom: 'Éclats', picto: 'etoile', couleur: '#c9b6ff', desc: 'La flèche éclate : 40 % de ses dégâts aux monstres à 1 case de la cible.' }]
};
const atToursIci = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso; } catch (e) { return false; } };
const etatAtTour = (s) => { S_.atTours = S_.atTours || {}; return S_.atTours[s] || (S_.atTours[s] = { deg: 0, cad: 0, por: 0, pv: 0, spe: null }); };
/* les emplacements : chaque case de tour a son numero, unique, de 0 a 3 ; une case sans numero prend le premier libre */
function rangerSlotsTours() {
  if (!S_ || !S_.cases) return; const L = S_.cases.filter((c) => c.type === 'tour'), pris = new Set();
  L.forEach((c) => { if (c.slot == null || c.slot < 0 || c.slot > 3 || pris.has(c.slot)) c.slot = null; else pris.add(c.slot); });
  L.forEach((c) => { if (c.slot != null) return; for (let s = 0; s < TOURS_MAX; s++) if (!pris.has(s)) { c.slot = s; pris.add(s); return; } });
}
const slotDe = (c) => { if (!c) return null; if (c.type !== 'tour') return c.slot != null ? c.slot : null; if (c.slot == null) rangerSlotsTours(); return c.slot != null ? c.slot : null; };
/* le crochet des stats (02-donnees.js : degatsTour, cadenceTour, porteeTour ; 13-batiments-pv.js : pvMaxBat) */
bonusTour = (c, k) => {
  const neutre = k === 'por' ? 0 : 1; if (!atToursIci()) return neutre; const s = slotDe(c); if (s == null) return neutre;
  const r = (S_.atTours && S_.atTours[s] && S_.atTours[s][k]) || 0, L = AT_TOURS.lignes.find((x) => x.k === k); if (!r || !L) return neutre;
  return k === 'por' ? r * L.pas : 1 + r * L.pas;
};
const speDe = (c) => { if (!atToursIci()) return null; const s = slotDe(c); return s == null || !S_.atTours || !S_.atTours[s] ? null : S_.atTours[s].spe || null; };
/* le coup d'une tour (12-perso.js, majTours) : ses degats, puis sa specialisation */
function toucheTour(mo, ct) {
  const sp = speDe(ct); let n = degatsTour(ct); if (sp === 'geants' && mo.d && mo.d.boss) n = Math.round(n * 1.3);
  blesser(mo, n, false, 'def'); if (!sp || !combat || combat.fin) return;
  const coul = (AT_TOURS.spes.find((x) => x.id === sp) || {}).couleur, autres = (r) => combat.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - mo.x, o.z - mo.z) < r);
  if (sp === 'givre' && mo.etat === 'actif') { if (!(mo.mucus > 0) || (mo.mucusV || 1) > 0.8) mo.mucusV = 0.8; mo.mucus = Math.max(mo.mucus || 0, 1); pouf(mo.x, mo.m.position.y + 0.4, mo.z, 1, coul); }
  else if (sp === 'feu' && mo.etat === 'actif') { const b = Math.max(1, Math.round(n * 0.3 / 6)); mo.bruleDeg = mo.brule > 0 ? Math.max(mo.bruleDeg || 0, b) : b; mo.brule = Math.max(mo.brule || 0, 3); }
  else if (sp === 'perce') { const L = autres(1.5 * S).sort((a, b) => Math.hypot(a.x - mo.x, a.z - mo.z) - Math.hypot(b.x - mo.x, b.z - mo.z)); if (L[0]) { blesser(L[0], n, false, 'def'); pouf(L[0].x, L[0].m.position.y + 0.4, L[0].z, 1, coul); } }
  else if (sp === 'eclats') { const k = Math.max(1, Math.round(n * 0.4)); autres(S).forEach((o) => blesser(o, k, false, 'def')); pouf(mo.x, mo.m.position.y + 0.4, mo.z, 2, coul); }
}
/* la fenetre de l'atelier */
const toursAtelier = () => aChateau() ? [0, 1, 2, 3] : S_.cases.filter((c) => c.type === 'tour').map(slotDe).filter((s) => s != null).sort();
const coutRangTour = (r) => ({ kamas: AT_TOURS.prix(r), niv: AT_TOURS.niv(r), res: AT_TOURS.res[r] || [] });
const manqueRes = (res) => res.filter(([id, q]) => !MODE_TEST && ((S_.grange || {})[id] || 0) < q);
function ouvrirAtelierTours(slot) {
  if (!atToursIci()) return; rangerSlotsTours(); const L = toursAtelier();
  if (!L.length) { ouvrirModale('atelier-tours', entete('Atelier des tours') + '<p class="hdv-aide">Construis d\'abord une tour de défense.</p>'); return; }
  if (slot == null || !L.includes(slot)) slot = L.includes(ouvrirAtelierTours.slot) ? ouvrirAtelierTours.slot : L[0]; ouvrirAtelierTours.slot = slot;
  const E = etatAtTour(slot), nv = niveau(S_.xp), G = S_.grange || {}, chat = aChateau(), ct = chat ? { niv: 6, slot } : S_.cases.find((c) => c.type === 'tour' && c.slot === slot);
  const onglets = '<div class="act-bas" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin:0 0 10px">' + L.map((s) => '<button class="btn' + (s === slot ? ' kamas' : ' discret') + '" data-at-onglet="' + s + '">Tour ' + (s + 1) + '</button>').join('') + '</div>';
  const valeur = (k, r) => { const Lg = AT_TOURS.lignes.find((x) => x.k === k), b = k === 'por' ? r * Lg.pas : 1 + r * Lg.pas, nt = nivTour(ct);
    if (k === 'deg') return fmt(Math.round(NIV_TOURS.deg[nt] * b)) + ' dégâts'; if (k === 'cad') return 'un tir toutes les ' + virgule(Math.round(NIV_TOURS.cadence[nt] / b * 100) / 100) + ' s';
    if (k === 'por') return enCases(NIV_TOURS.portee[nt] + b) + ' cases'; return fmt(Math.round(NIV_TOURS.pv[nt] * b)) + ' PV'; };
  const ligne = (Lg) => {
    const r = E[Lg.k] || 0, fini = r >= Lg.max, sansEffet = Lg.k === 'pv' && chat, C = fini ? null : coutRangTour(r + 1), bloque = C && nv < C.niv && !MODE_TEST, mq = C ? manqueRes(C.res) : [];
    const resTxt = C && C.res.length ? '<div class="desc">' + C.res.map(([id, q]) => '<span style="' + (mq.some((m) => m[0] === id) ? 'color:var(--rouge)' : '') + '">' + q + ' ' + nomRessources(id, q) + ' (' + fmt(G[id] || 0) + ')</span>').join(' · ') + '</div>' : '';
    const act = sansEffet ? '<span class="gr-aide">Sans effet</span>' : fini ? '<span class="gr-aide">Rang max</span>' : bloque ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + 'Niveau ' + C.niv + '</span>'
      : '<button class="btn kamas" data-at-rang="' + slot + '|' + Lg.k + '"' + ((!MODE_TEST && S_.kamas < C.kamas) || mq.length ? ' disabled' : '') + '>Rang ' + (r + 1) + ' · ' + fmt(C.kamas) + ' ' + KAMA + '</button>';
    const effet = sansEffet ? 'Les tours du château tombent avec lui : leur solidité ne joue plus.' : Lg.desc + ' ' + (fini ? 'Maintenant : <b>' + valeur(Lg.k, r) + '</b>.' : (r ? '<s>' + valeur(Lg.k, r) + '</s> → ' : 'Au rang 1 : ') + '<b>' + valeur(Lg.k, r + 1) + '</b>.');
    return '<div class="art">' + '<span class="pic">' + picto(Lg.picto) + '</span><div><b>' + Lg.nom + '</b> ' + crans(r, Lg.max, 'rang ' + r + ' sur ' + Lg.max) + '<div class="desc">' + effet + '</div>' + resTxt + '</div><div class="act">' + act + '</div></div>'; };
  const rangOk = AT_TOURS.lignes.some((Lg) => (E[Lg.k] || 0) >= AT_TOURS.speRang) || MODE_TEST, nivOk = nv >= AT_TOURS.speNiv || MODE_TEST, peutSpe = rangOk && nivOk, mqS = E.spe ? [] : manqueRes(AT_TOURS.speRes);
  const spes = AT_TOURS.spes.map((x) => { const sienne = E.spe === x.id, cout = MODE_TEST ? 0 : E.spe ? AT_TOURS.speChange : AT_TOURS.speKamas;
    return '<div class="art"><span class="pic">' + picto(x.picto, x.couleur) + '</span><div><b>' + x.nom + '</b><div class="desc">' + x.desc + '</div></div><div class="act">' +
      (sienne ? '<span class="gr-aide">✓ Choisie</span>' : !peutSpe ? '<span class="gr-aide">' + picto('cadenas', GRIS_PICTO) + (nivOk ? 'Rang ' + AT_TOURS.speRang : 'Niveau ' + AT_TOURS.speNiv) + '</span>' : '<button class="btn' + (cout ? ' kamas' : '') + '" data-at-spe="' + slot + '|' + x.id + '"' + (S_.kamas < cout || mqS.length ? ' disabled' : '') + '>' + (cout ? (E.spe ? 'Changer · ' : 'Choisir · ') + fmt(cout) + ' ' + KAMA : 'Choisir') + '</button>') + '</div></div>'; }).join('');
  ouvrirModale('atelier-tours', entete('Atelier des tours') +
    '<p class="hdv-aide">Chaque tour s\'améliore à part, rang par rang. Ses rangs restent à son emplacement : ils la suivent si tu la déplaces, ' + (chat ? 'et ils sont passés aux tours de ton château.' : 'et passeront aux tours de ton château.') + (MODE_TEST ? ' Mode test : tout est libre.' : '') + '</p>' + onglets +
    '<div class="hdv-section">Tour ' + (slot + 1) + ' · niveau ' + (nivTour(ct) + 1) + (chat ? ' (château)' : '') + '</div>' + AT_TOURS.lignes.map(ligne).join('') +
    '<div class="hdv-section">Spécialisation</div><p class="hdv-aide">Dès le niveau ' + AT_TOURS.speNiv + ', au rang ' + AT_TOURS.speRang + ' d\'une ligne, choisis ce que font ses flèches. La première coûte ' + fmt(AT_TOURS.speKamas) + ' kamas et ' + AT_TOURS.speRes.map(([id, q]) => q + ' ' + nomRessources(id, q) + ' (' + fmt(G[id] || 0) + ')').join(' et ') + ', la changer ' + fmt(AT_TOURS.speChange) + ' kamas.</p>' + spes);
}
function acheterRangTour(slot, k) {
  if (!atToursIci()) return; const Lg = AT_TOURS.lignes.find((x) => x.k === k), E = etatAtTour(slot), r = E[k] || 0; if (!Lg || r >= Lg.max) return;
  const C = coutRangTour(r + 1);
  if (!MODE_TEST) { if (niveau(S_.xp) < C.niv) { toast('Il faut le niveau ' + C.niv + '.'); return; } if (S_.kamas < C.kamas) { toast('Il manque ' + fmt(C.kamas - S_.kamas) + ' kamas.'); return; }
    if (manqueRes(C.res).length) { toast('Il te manque des ressources dans ta grange.'); return; }
    S_.kamas -= C.kamas; C.res.forEach(([id, q]) => { S_.grange[id] -= q; }); }
  E[k] = r + 1; son('quete'); toast('Tour ' + (slot + 1) + ' : ' + Lg.nom.toLowerCase() + ' rang ' + E[k] + '.', 'or');
  if (k === 'pv') majBarresBat(); rendreHaut(); sauver(); ouvrirAtelierTours(slot);
}
function choisirSpeTour(slot, id) {
  if (!atToursIci() || !AT_TOURS.spes.some((x) => x.id === id)) return; const E = etatAtTour(slot); if (E.spe === id) return;
  if (!MODE_TEST && (!AT_TOURS.lignes.some((Lg) => (E[Lg.k] || 0) >= AT_TOURS.speRang) || niveau(S_.xp) < AT_TOURS.speNiv)) return;
  const cout = MODE_TEST ? 0 : E.spe ? AT_TOURS.speChange : AT_TOURS.speKamas, res = MODE_TEST || E.spe ? [] : AT_TOURS.speRes; if (S_.kamas < cout) { toast('Il manque ' + fmt(cout - S_.kamas) + ' kamas.'); return; }
  if (manqueRes(res).length) { toast('Il te manque des ressources dans ta grange.'); return; }
  S_.kamas -= cout; res.forEach(([r2, q]) => { S_.grange[r2] -= q; }); E.spe = id; son('quete'); toast('Tour ' + (slot + 1) + ' : ' + AT_TOURS.spes.find((x) => x.id === id).nom.toLowerCase() + '.', 'or'); rendreHaut(); sauver(); ouvrirAtelierTours(slot);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-at-onglet],[data-at-rang],[data-at-spe],[data-at-ouvrir]'); if (!b) return;
  if (b.hasAttribute('data-at-ouvrir')) { const v = b.dataset.atOuvrir; ouvrirAtelierTours(v === '' ? null : +v); return; }
  if (b.hasAttribute('data-at-onglet')) { ouvrirAtelierTours(+b.dataset.atOnglet); return; }
  if (b.hasAttribute('data-at-rang')) { const [s, k] = b.dataset.atRang.split('|'); acheterRangTour(+s, k); return; }
  const [s, id] = b.dataset.atSpe.split('|'); choisirSpeTour(+s, id);
});
/* les entrees : la fenetre d'une tour, et la grange (avec le chateau, les tours n'ont plus de fenetre a elles) */
const ouvrirTourAvantAt = ouvrirTour;
ouvrirTour = function (p) {
  ouvrirTourAvantAt(p); if (!atToursIci() || modaleOuverte !== 'tour') return; const s = slotDe(p), E = s != null && S_.atTours && S_.atTours[s];
  const aRangs = E && (AT_TOURS.lignes.some((Lg) => E[Lg.k]) || E.spe), resume = aRangs ? fmt(degatsTour(p)) + ' dégâts, un tir toutes les ' + virgule(Math.round(cadenceTour(p) * 100) / 100) + ' s, ' + enCases(porteeTour(p)) + ' cases, ' + fmt(pvMaxBat('tour:' + p.id)) + ' PV' + (E.spe ? ', ' + AT_TOURS.spes.find((x) => x.id === E.spe).nom.toLowerCase() : '') : '';
  const d = document.createElement('div'); d.className = 'art'; d.innerHTML = ico('tour') + '<div><b>Atelier des tours</b><div class="desc">' + (resume ? 'Avec ses rangs : ' + resume + '.' : 'Dégâts, cadence, portée et solidité, rang par rang, et une spécialisation au rang ' + AT_TOURS.speRang + '.') + (niveau(S_.xp) < AT_TOURS.niv(1) && !MODE_TEST ? ' Dès le niveau ' + AT_TOURS.niv(1) + '.' : '') + '</div></div><div class="act"><button class="btn kamas" data-at-ouvrir="' + (s == null ? '' : s) + '">Ouvrir</button></div>';
  const c = $('carte'), dem = c.querySelector('[data-demonter-tour]'), ligne = dem && dem.closest('.art'); if (ligne) c.insertBefore(d, ligne); else c.appendChild(d);
};
const ouvrirGrangeAvantAt = ouvrirGrange;
ouvrirGrange = function () {
  const r = ouvrirGrangeAvantAt.apply(this, arguments); if (!atToursIci() || modaleOuverte !== 'grange' || !nbTours()) return r;
  const img = $('carte').querySelector('.gr-amel img[src*="icones/tour.png"]'), l = img && img.closest('.gr-amel'); if (!l || l.querySelector('[data-at-ouvrir]')) return r;
  const b = document.createElement('button'); b.className = 'btn discret'; b.dataset.atOuvrir = ''; b.textContent = 'Atelier'; l.appendChild(b); return r;
};
