'use strict';
/* LES ARRIVEES SANS IMAGE FIGEE (30/12/2026, « continue de check », « ameliorer les chargements », Mathieu). Pour tout le monde : rien ne change a l'image ni au jeu.
   Ce qui se preparait au premier coup du combat (les dessins des sorts, l'epee geante, les monstres de la premiere vague de l'Arene) se prepare derriere le voile du voyage, par petits lots, avant
   qu'il se leve (leverVoile, 28-voyage.js). Mesures : traces/chargement/plans-gg-chauffe.js et plans-gg-voyages.js. ?arrivees=0 : comme avant */
(() => {
  if (/[?&]arrivees=0/.test(location.search)) return;
  const souffle = () => new Promise((r) => setTimeout(r, 0));
  /* les dessins des sorts de la classe (29zzzzt-effets-dessines.js) : au calme sur la ferme, ou ici si l'on part tout de suite */
  const effets = async (reste) => { if (typeof edPrechauffer !== 'function' || !feuDessineIci() || combat) return; const cle = edPretCle(); if (ED_PRET.cles.has(cle)) return; const L = ED_PRET.L && ED_PRET.pour === cle ? ED_PRET.L : edPretListe();
    while (L.length && reste() && !combat) { edPretDessiner(L.splice(0, 3)); await souffle(); } if (!L.length) { ED_PRET.L = null; ED_PRET.cles.add(cle); } };
  const sorts = async (reste) => { await toutPreparer(60); while (!window.__sansPrechauffage && !combat && reste() && prechaufferJuice()) await souffle(); };
  /* et au calme sur la ferme (ou derriere le lanceur) : ce que la ferme cache encore, puis les cinq grandes pieces des sorts ; jamais pendant un combat, un voyage, une fenetre ou l'onglet cache */
  const calme = () => { let suite = 6000; try { if (!document.hidden && !combat && S_ && paysanMesh && lieu === 'ferme' && !modaleOuverte && !VOYAGE.depart && !VOYAGE.retour) { if (PRECH_JUICE.L.length) { suite = 500; if (!calme.vu) { calme.vu = true; toutPreparer(); } else prechaufferJuice(); } else if (!calme.fini) { calme.fini = true; toutPreparer(); } } } catch (e) { return; } if (!calme.fini) setTimeout(calme, suite === 6000 ? 1000 : suite); };
  setTimeout(calme, 5000);
  /* la premiere vague de l'Arene, tiree des l'arrivee : ses monstres se chargent et se preparent derriere le voile */
  let prete = null; const vague0 = vagueArene; vagueArene = function (k) { const p = prete; if (k === 1 && p && performance.now() - p.t < 60000) { prete = null; return p.p; } return vague0.apply(this, arguments); };
  const vague = async (reste) => { if (combat || lieu !== 'arene' || (typeof noelEnCours !== 'undefined' && noelEnCours)) return; const p = vague0(1), T0 = [...new Set(p.f)].filter((t) => MONSTRES[t]); prete = { p, t: performance.now() };
    const M = [...new Set(T0.filter((t) => !MONSTRES[t].fabrique && !MODELES[MONSTRES[t].modele]).map((t) => MONSTRES[t].modele))]; if (M.length) await Promise.race([chargerSquelettes(M).catch(() => {}), attendreMs(900)]);
    for (const t of T0) { if (!reste() || combat) break; prechaufferVague([t]); await souffle(); } };
  AVANT_LEVER.arene = [sorts, vague]; AVANT_LEVER.ile = AVANT_LEVER.donjon = AVANT_LEVER.repaire = [sorts];
  /* (les dessins des sorts, eux, pendant que le lieu se charge : une seconde de travail si l'on part des l'arrivee sur la ferme, rien sinon ; l'ile des boss le fait deja, 29zzzzt) */
  ['arene', 'donjon', 'repaire'].forEach((n) => { const V = VOYAGES[n]; if (!V) return; const c0 = V.charger; V.charger = async function () { const e = effets(() => !document.hidden).catch((x) => { console.warn('effets prets', x); }), r = await c0.apply(this, arguments); await e; return r; }; });
})();
