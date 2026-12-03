/* (03/12/2026) LA FICHE DU PERSO EN COMBAT : « quand on clique sur notre image en bas à gauche, il faudrait que l’on puisse ouvrir notre fiche perso
   pour voir notre stuff et inventaire (ça met pas le jeu en pause) », Mathieu.
   Un clic sur le portrait ou le nom du cadre de combat ouvre la fiche (un second clic la referme). Le combat continue derrière : rien n’est mis en pause.
   En combat on REGARDE. Équiper, retirer, vendre, forger, ouvrir un coffre, changer d’ensemble : après le combat. L’équipement d’un combat est celui du départ
   (la tenue reconstruite et les stats recalculées en plein combat n’ont jamais existé : ni dans les vagues, ni sur l’île des boss classée, ni au labo à plusieurs).
   Tout bouton de la fiche qui n’est pas de la navigation est donc refusé avec un mot, et les actions elles-mêmes refusent aussi (le glisser-déposer, la manette). */
const FICHE_COMBAT = { navig: ['data-fermer', 'data-fp-onglet', 'data-fp-filtre', 'data-fp-sel', 'data-fp-slot', 'data-fp-carac', 'data-fp-pano', 'data-fp-pano-n', 'data-perso-sel', 'data-perso-slot', 'data-slot', 'data-ma-ferme'],
  tenue: ['equiper', 'retirer'], ventes: ['revendreObjet', 'vendre'], dit: 0, refus: 0 };
const combatAffiche = () => { try { return !!(typeof combat !== 'undefined' && combat && document.getElementById('hud').classList.contains('en-combat')); } catch (e) { return false; } }; /* (l’écran de combat est là : la barre du bas, et son bouton Perso, sont cachés) */
const ficheEnCombat = () => combatAffiche() && typeof modaleOuverte !== 'undefined' && modaleOuverte === 'perso';
function refusFicheCombat() { FICHE_COMBAT.refus++; const t = Date.now(); if (t - FICHE_COMBAT.dit < 1500) return; FICHE_COMBAT.dit = t; toast('En plein combat, tu peux seulement regarder ta fiche. Changer d’équipement, vendre, ouvrir un coffre, le Bestiaire : après le combat.', 'alerte'); }
/* le portrait et le nom du cadre de combat : un clic ouvre la fiche, un second la referme (le bouton de la potion et les boosts gardent leur clic) */
document.addEventListener('click', (e) => {
  const cadre = e.target.closest && e.target.closest('#combat .combat-perso'); if (!cadre || e.target.closest('.pot-labo, .buffs')) return;
  if (!combatAffiche() || !S_ || !S_.perso) return;
  e.stopPropagation(); if (modaleOuverte === 'perso' && document.getElementById('modale').classList.contains('ouverte')) fermerModale(); else if (!document.getElementById('modale').dataset.aLire) ouvrirPerso();
});
/* dans la fiche ouverte en combat : seuls les boutons de navigation passent. Sur window et en capture : avant tous les autres écouteurs (celui des coffres du sac est sur document, en capture lui aussi) */
window.addEventListener('click', (e) => {
  if (!ficheEnCombat()) return; const carte = document.getElementById('carte'); if (!carte || !e.target.closest || !carte.contains(e.target)) return;
  const b = e.target.closest('button, a, input, select'); if (!b || !carte.contains(b)) return;
  if (FICHE_COMBAT.navig.some((a) => b.hasAttribute(a))) return;
  e.stopImmediatePropagation(); e.preventDefault(); refusFicheCombat();
}, true);
/* les actions elles-mêmes : par le glisser-déposer du sac, la manette ou tout autre chemin, rien ne change en combat */
FICHE_COMBAT.tenue.concat(FICHE_COMBAT.ventes).forEach((k) => { const f0 = ACTIONS[k], tenue = FICHE_COMBAT.tenue.includes(k); if (typeof f0 !== 'function') return;
  ACTIONS[k] = function () { if (tenue ? combatAffiche() : ficheEnCombat()) { refusFicheCombat(); return; } return f0.apply(this, arguments); }; }); /* (la tenue : jamais tant que l’écran de combat est là ; les ventes : pas depuis la fiche ouverte en combat, le bilan d’une vague garde les siennes) */
/* un bandeau en haut de la fiche ouverte en combat, pour le dire d’entrée */
{ const opF = ouvrirPerso; ouvrirPerso = function () { const r = opF.apply(this, arguments);
    try { if (ficheEnCombat()) { const c = document.getElementById('carte'), h = c && c.querySelector('.fp-corps, .fp-sorts'); if (h && !c.querySelector('.fiche-combat')) h.insertAdjacentHTML('beforebegin', '<p class="hdv-aide fiche-combat">⚔️ Combat en cours : tu peux tout regarder, le combat continue derrière. Pour changer d’équipement, vendre ou ouvrir un coffre, attends la fin.</p>');
        c.querySelectorAll('button').forEach((b) => { if (!FICHE_COMBAT.navig.some((a) => b.hasAttribute(a))) b.classList.add('fc-non'); }); } } catch (e) { /* rien */ }
    return r; }; }
{ const st = document.createElement('style'); st.textContent = '.combat-perso > img, .combat-perso > div:not(.buffs) { pointer-events: auto; cursor: pointer; } .combat-perso > img { transition: box-shadow .12s, transform .12s; } .combat-perso:hover > img { box-shadow: 0 0 0 2px var(--or); transform: scale(1.04); }'
  + ' #carte .fc-non { opacity: .45; filter: grayscale(.7); cursor: not-allowed; } .fiche-combat { margin: 8px 14px 0; padding: 6px 10px; border: 2px solid var(--bord); border-radius: 10px; background: rgba(255, 190, 70, .14); }'; document.head.appendChild(st); }
