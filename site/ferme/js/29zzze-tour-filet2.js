/* LA TOUR A FILETS NIVEAU 2 (16/12/2026, « tour a filet niveau 2 », Mathieu, d'apres son message Discord du 07/12 : « permet de tirer des filets sur les
   monstres, craft x1 filet : 4 laines de wabbit + 2 ecorce abra, x5 filets : 18 laines de wabbit + 8 ecorce abra »). Sur son compte d'abord (AP_ICI).
   - le niveau 2 s'achete a l'HDV (Ameliorer) : 900 000 kamas, niveau 105 ;
   - pendant une vague, toutes les 6 s, la tour lance un filet leste sur le monstre le plus proche de la grange a sa portee (ni boss ni demi-boss) : il reste
     pris 2 s, presque immobile (il peut encore frapper ce qui le touche). Chaque tir coute un filet leste, pas de feu ;
   - les filets lestes se fabriquent dans la fenetre de la tour : 1 filet = 4 Poils de Wabbit et 2 Ecorces d'Abraknyde, 5 filets = 18 Poils et 8 Ecorces.
   Les simus VSA ne changent pas (le feu, le voleur le plus charge). */
const FILET2 = { kamas: 900000, niv: 105, cadence: 6, pris: 2, lent: 0.03, recettes: [{ n: 1, il: [['poil_wabbit', 4], ['ecorce_abraknyde', 2]] }, { n: 5, il: [['poil_wabbit', 18], ['ecorce_abraknyde', 8]] }] };
const filet2Ici = () => { try { return typeof AP_ICI !== 'undefined' && AP_ICI && !!S_ && !!S_.perso; } catch (e) { return false; } };
const filet2Actif = () => filet2Ici() && niv('tourFilet') >= 2;
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  const a = AMELIOS.find((x) => x.id === 'tourFilet');
  if (a && a.couts.length < 2) { a.couts.push(FILET2.kamas); a.nivs = [a.niv, FILET2.niv]; a.desc += ' Niveau 2 : pendant les vagues, elle lance aussi des filets lestés sur les monstres (ni boss ni demi-boss) : pris 2 s. Un filet lesté se fabrique dans la tour (4 Poils de Wabbit et 2 Écorces d\'Abraknyde).'; }
  if (typeof PALIERS_BAT !== 'undefined' && PALIERS_BAT.tourFilet) PALIERS_BAT.tourFilet.push('Les filets lestés : elle tire aussi sur les monstres des vagues.');
}
/* ---------- le tir en vague ---------- */
function filetSurMonstre(mo) { /* le filet part du haut de la tour, en cloche, et se referme sur le monstre */
  const T0 = tourFiletEssai, a = new T.Vector3(T0.x, T0.y + T0.haut, T0.z), c0 = combat, D = 0.55; let t = 0;
  const filet = new T.Mesh(new T.SphereGeometry(0.35, 8, 6), new T.MeshBasicMaterial({ color: '#e2cf9c', wireframe: true })); sansClic(filet); scene.add(filet);
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { jeter(filet); return true; }
    const k = Math.min(1, t / D), b = new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + 0.8, mo.z); filet.position.lerpVectors(a, b, k); filet.position.y += Math.sin(Math.PI * k) * 2.2; filet.rotation.y += dt * 9; filet.scale.setScalar(0.6 + k * 1.2);
    if (k < 1) return false; jeter(filet); prendreMonstre(mo); return true; });
}
function prendreMonstre(mo) {
  mo.mucusV = FILET2.lent; mo.mucus = Math.max(mo.mucus || 0, FILET2.pris); const c0 = combat, h = (mo.haut || 2) * 0.55 + 0.6;
  const f = new T.Mesh(new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#e2cf9c', wireframe: true, transparent: true, opacity: 0.95 })); sansClic(f); scene.add(f); let t = 0;
  effets.push((dt) => { t += dt; const y = mo.m ? mo.m.position.y : 0; f.position.set(mo.x, y + 0.05, mo.z); f.scale.set(h, h * 1.3, h); f.material.opacity = t > FILET2.pris - 0.3 ? Math.max(0, (FILET2.pris - t) / 0.3) : 0.95;
    if (t >= FILET2.pris || combat !== c0 || mo.etat !== 'actif') { jeter(f); return true; } return false; });
  chiffre('Pris au filet !', new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + (mo.haut || 2) + 0.4, mo.z), 'butin');
}
const FILET2_J = { cd: 2, combat: null, vide: false };
effets.push((dt) => {
  const T0 = typeof tourFiletEssai !== 'undefined' ? tourFiletEssai : null; if (!T0 || !filet2Actif() || !combat || combat.fin || combat.raid || combat.arene || lieu !== 'ferme' || enRuine('tourFilet')) return false;
  if (FILET2_J.combat !== combat) { FILET2_J.combat = combat; FILET2_J.cd = 2; FILET2_J.vide = false; }
  if ((FILET2_J.cd -= dt) > 0) return false;
  if (!((S_.filetsLestes || 0) > 0) && !MODE_TEST) { if (!FILET2_J.vide) { FILET2_J.vide = true; toast('La tour à filets n\'a plus de filets lestés : fabrique-les dans la tour.', 'alerte'); } FILET2_J.cd = 1; return false; }
  const G = blocBati('grange') || T0, L = combat.monstres.filter((o) => o.etat === 'actif' && o.m && !o.d.boss && !o.d.demi && !(o.mucus > 0 && (o.mucusV || 1) <= FILET2.lent) && Math.hypot(o.x - T0.x, o.z - T0.z) <= TOUR_FILET.portee);
  if (!L.length) { FILET2_J.cd = 0.3; return false; }
  const cible = L.reduce((a, b) => (Math.hypot(b.x - G.x, b.z - G.z) < Math.hypot(a.x - G.x, a.z - G.z) ? b : a));
  FILET2_J.cd = FILET2.cadence; if (!MODE_TEST) S_.filetsLestes--; filetSurMonstre(cible); return false;
});
/* ---------- la fenetre de la tour : la fabrication des filets lestes ---------- */
{ const feuAvant = ouvrirFeuTour; ouvrirFeuTour = function () {
    const r = feuAvant.apply(this, arguments); if (!filet2Ici() || modaleOuverte !== 'feu-tour') return r;
    const G = S_.grange || {}, peut = (R) => MODE_TEST || R.il.every(([id, q]) => (G[id] || 0) >= q);
    const bloc = niv('tourFilet') >= 2
      ? '<div class="hdv-section">Les filets lestés (niveau 2)</div><p class="hdv-aide">Pendant une vague, toutes les ' + FILET2.cadence + ' s, elle lance un filet lesté sur le monstre le plus proche de ta grange (ni boss ni demi-boss) : il reste pris ' + FILET2.pris + ' s. Chaque tir coûte un filet lesté. En réserve : <b>' + fmt(S_.filetsLestes || 0) + '</b>.</p>' +
        FILET2.recettes.map((R) => carteFab({ ico: 'filet-leste-v2', nom: R.n + ' filet' + (R.n > 1 ? 's' : '') + ' lesté' + (R.n > 1 ? 's' : ''), reserve: R.n === 1 ? fmt(S_.filetsLestes || 0) + ' en réserve' : null, desc: R.n === 1 ? 'Chaque tir de la tour pendant une vague coûte un filet lesté.' : 'Le lot de cinq, un peu moins cher qu\'un par un.', cases: R.il.map(([id, q]) => caseResFab(id, q)),   /* (17/12/2026 : les cartes de l'atelier, carteFab, 29zzzb) */
          boutons: '<button class="btn kamas" data-filet2="' + R.n + '"' + (peut(R) ? '' : ' disabled') + '>Fabriquer</button>' })).join('')
      : '<div class="hdv-section">Niveau 2</div><p class="hdv-aide">Au niveau 2 (HDV, Améliorer : ' + fmt(FILET2.kamas) + ' kamas, niveau ' + FILET2.niv + '), elle tire aussi sur les monstres des vagues, avec des filets lestés.</p>';
    const c = $('carte'); if (c) c.insertAdjacentHTML('beforeend', bloc); return r; }; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-filet2]'); if (!b || !filet2Actif()) return; const R = FILET2.recettes.find((x) => x.n === +b.dataset.filet2); if (!R) return;
  if (!MODE_TEST) { if (R.il.some(([id, q]) => ((S_.grange || {})[id] || 0) < q)) { toast('Il te manque des ressources dans ta grange.'); return; } R.il.forEach(([id, q]) => { S_.grange[id] -= q; }); }
  S_.filetsLestes = (S_.filetsLestes || 0) + R.n; son('niveau'); toast('+' + R.n + ' filet' + (R.n > 1 ? 's' : '') + ' lesté' + (R.n > 1 ? 's' : '') + ' : ' + fmt(S_.filetsLestes) + ' en réserve.', 'or'); rendreGrange(); sauver(); ouvrirFeuTour(); });
