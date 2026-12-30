'use strict';
/* « VIDER LA MEMOIRE » DANS LE MENU (30/12/2026, Mathieu, sur telephone : « Rajoute aussi dans le menu de quoi Refresh la memoire au cas ou »).
   Le bouton « Liberer » des Reglages (29zm-memoire.js) rend ce qui ne sert plus, mais un telephone garde quand meme ce que la page a pris en route : la seule remise a zero complete, c'est la page neuve.
   Une question, puis : la partie est enregistree, la carte graphique est rendue tout de suite (sinon Safari garde l'ancienne image le temps d'ouvrir la nouvelle), la page se recharge et rouvre
   la ferme directement, sans repasser par l'accueil. Pas pendant un combat : il serait perdu. Compte de Mathieu et de Mirabelle d'abord (le menu en bois est chez eux) */
const VM = { svg: '<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20.4 2.6v5.2h-5.2z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>', enCours: false };
const vmIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
function demanderVider() {
  if (VM.enCours) return; if (combat || (typeof course !== 'undefined' && course)) { toast('Finis d’abord ce que tu as commencé : le jeu se recharge pour vider la mémoire.'); return; }
  ouvrirModale('vider-memoire', entete('Vider la mémoire ?') + '<p class="hdv-aide vm-mot">Si le jeu rame, il repart tout neuf : il se recharge et te ramène à ta ferme. Ta partie est enregistrée.</p><div class="entree-on"><button class="btn discret" data-fermer>Pas maintenant</button><button class="btn kamas" data-vider-oui>Vider</button></div>');
}
function viderToutLeJeu() {
  if (VM.enCours) return; VM.enCours = true; fermerModale();
  try { if (S_ && S_.perso && !MODE_TEST) sauver(); sessionStorage.setItem('ferme-lancer', '1'); } catch (e) { /* rien */ }
  toast('Je vide la mémoire, ta ferme revient tout de suite.', 'or');
  setTimeout(() => { try { if (typeof PERTE3D !== 'undefined') PERTE3D.la = true; viderLieux(); rendu.forceContextLoss(); } catch (e) { /* rien */ } location.reload(); }, 450); /* (le temps que le mot s'affiche) */
}
document.addEventListener('click', (e) => { const c = (s) => e.target.closest && e.target.closest(s); if (c('#b-vider')) demanderVider(); else if (c('[data-vider-oui]')) viderToutLeJeu(); });
/* sa ligne dans le menu, sous les Reglages : elle clique le bouton cache #b-vider, comme les autres lignes (29zzzu-da-bois.js) */
{ const daHautVM = daHaut; daHaut = function () { const r = daHautVM.apply(this, arguments);
    try { const L = document.querySelector('.hd-menu .hd-liste'), o = L && L.querySelector('[data-hd="b-options"]'); if (!o) return r; let l = L.querySelector('[data-hd="b-vider"]');
      if (!l) { if (!vmIci()) return r; if (!$('b-vider')) { const b = document.createElement('button'); b.id = 'b-vider'; b.type = 'button'; b.hidden = true; document.body.appendChild(b); }
        l = document.createElement('button'); l.type = 'button'; l.dataset.hd = 'b-vider'; l.innerHTML = '<i style="--c1:#b9f0e4;--c2:#1f8f86">' + VM.svg + '</i><span>Vider la mémoire</span><u></u>'; o.after(l); }
      const h = !vmIci(); if (l.hidden !== h) l.hidden = h; } catch (e) { /* rien */ } return r; }; }
