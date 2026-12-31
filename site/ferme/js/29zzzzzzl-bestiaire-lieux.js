'use strict';
/* LES DONJONS DANS LE BESTIAIRE (30/12/2026, « les mobs sont dans le bestiaire ? », Mathieu, apres son archipel d'ambre) : ils y etaient, mais tout en bas, dans « Ailleurs », au milieu d'une trentaine de
   monstres. Chaque donjon a maintenant sa rubrique, a sa place dans les niveaux (le labo apres les vagues 91 a 100, l'archipel apres 101 a 110, le Repaire apres 111 a 120), avec les betes pas encore
   croisees en ombre, comme les paliers. L'ile des boss et la simu VSA sont rangees a part ; « Ailleurs » ne garde que le reste, sans les outils d'essai (Poutch, Docteurs simules).
   Comptes de test seulement (AMBRE_LA) : le bestiaire des joueurs ne change pas. */
if (typeof AMBRE_LA !== 'undefined' && AMBRE_LA) (() => {
  let palier = null; const desPaliers = () => { if (!palier) { palier = new Set(); for (let n = 1; n <= PALIERS_TOUS.length * VAGUES_PALIER; n++) try { compoTotale(n).forEach(([t]) => palier.add(t)); } catch (e) { /* rien */ } } return palier; };
  const DONJONS = [
    { nom: 'Donjon : le labo de Wabbenstein', niv: 100, f: (t) => t === 'wabbenstein' || /^wab[A-Z]/.test(t) },
    { neuf: true, nom: 'Donjon : l’archipel d’ambre', niv: NIV_AMBRE, f: (t, d) => !!d.ambre },
    { neuf: true, nom: 'Donjon : le Repaire du Splinterat', niv: REPAIRE_NIV, f: (t, d) => !!d.repaire && !d.ambre && !d.cacheRp }];
  const LIEUX = [{ nom: 'L’île des boss', f: (t, d) => d.boss && !!d.vagueIle }, { nom: 'La simu VSA', f: (t) => RM_VSA.has(t) }];
  const pv = (t) => { try { return +MONSTRES[t].pv(MONSTRES[t].ambre ? NIV_AMBRE : REPAIRE_NIV) || 0; } catch (e) { return 0; } }, ordre = (a, b) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b].boss ? 1 : 0) || (MONSTRES[a].boss ? pv(a) - pv(b) : 0); /* (les mini-boss, puis le maitre du donjon) */
  function kase(t, choix) { const M = MONSTRES[t], b = bestiaire()[t], vu = !!b; return '<button class="bx-case' + (M.boss ? ' boss' : '') + (vu ? '' : ' inconnu') + (t === choix ? ' choisie' : '') + '"' + (vu ? ' data-fiche-monstre="' + t + '" data-info="' + M.nom + '"' : ' disabled data-info="Pas encore rencontré"') + '><img src="assets/icones/' + M.icone + '.png?v=' + VERSION_MODELES + '" alt="">' + (vu && b.tues ? '<i>×' + fmt(b.tues) + '</i>' : '') + '</button>'; }
  const titre = (nom, sous) => '<h3 class="bx-titre">' + nom + '<small>' + sous + '</small></h3>';
  function ranger() {
    const g = document.querySelector('#modale .bx-gauche'); if (!g) return; const T0 = [...g.querySelectorAll('.bx-titre')], B = bestiaire(), P0 = desPaliers(), pris = new Set(), choix = (g.querySelector('.bx-case.choisie') || { dataset: {} }).dataset.ficheMonstre;
    const autres = T0.find((x) => x.firstChild && x.firstChild.nodeValue === 'Ailleurs'), nP = T0.length - (autres ? 1 : 0); let vus = 0, total = 0;
    const libres = Object.keys(MONSTRES).filter((t) => !P0.has(t) && !RM_HORS.has(t) && typeof MONSTRES[t].pv === 'function');
    DONJONS.forEach((D) => { const L = libres.filter((t) => D.f(t, MONSTRES[t])).sort(ordre); if (!L.length) return; L.forEach((t) => pris.add(t)); const nv = L.filter((t) => B[t]).length; if (D.neuf && !nv && !donjonsNeufsIci()) return; /* (pas encore ouvert, 31/12/2026) */ vus += nv; total += L.length;
      const h = titre(D.nom, 'niveau ' + D.niv + ' · ' + nv + '/' + L.length) + (nv ? '<div class="bx-grille">' + L.map((t) => kase(t, choix)).join('') + '</div>' : '<p class="bx-verrou">' + picto('cadenas') + 'Pars dans ce donjon (niveau ' + D.niv + ') pour croiser ses premiers monstres.</p>');
      const k = D.niv / VAGUES_PALIER, apres = k < nP ? T0[k] : autres; if (apres) apres.insertAdjacentHTML('beforebegin', h); else g.insertAdjacentHTML('beforeend', h); });
    if (autres) { const R = Object.keys(B).filter((t) => MONSTRES[t] && !P0.has(t) && !pris.has(t) && !RM_HORS.has(t)); let h = '';
      LIEUX.forEach((D) => { const L = R.filter((t) => !pris.has(t) && D.f(t, MONSTRES[t])).sort(ordre); L.forEach((t) => pris.add(t)); if (L.length) h += titre(D.nom, String(L.length)) + '<div class="bx-grille">' + L.map((t) => kase(t, choix)).join('') + '</div>'; });
      const F = R.filter((t) => !pris.has(t)); if (F.length) h += titre('Ailleurs', String(F.length)) + '<div class="bx-grille">' + F.map((t) => kase(t, choix)).join('') + '</div>';
      autres.nextElementSibling.remove(); autres.insertAdjacentHTML('beforebegin', h); autres.remove(); }
    const c = document.querySelector('#modale .bx-compte'), m = c && /(\d+)\D+(\d+)\s*$/.exec(c.textContent.replace(/[\s\u202f\u00a0](?=\d{3}\b)/g, '')); if (m) c.innerHTML = '<b>' + (+m[1] + vus) + '</b> monstres rencontrés sur ' + (+m[2] + total);
  }
  const ob = ouvrirBestiaire; ouvrirBestiaire = function () { const r = ob.apply(this, arguments); try { if (modaleOuverte === 'bestiaire') ranger(); } catch (e) { console.warn('bestiaire : donjons', e); } return r; };
})();
