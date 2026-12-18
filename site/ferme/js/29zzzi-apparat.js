'use strict';
/* LES APPARATS (18/12/2026, Mathieu par Discord : « le bonnet de noel qui serait quoi un skin de l'apparat qu'on met par dessus notre item et qui remplace son
   apparence ? », puis « Okey » a la proposition : par-dessus la coiffe, on voit l'apparat, on garde les stats de sa vraie coiffe ; une petite case « Apparat »
   a cote de la coiffe dans la fiche ; d'autres apparats plus tard, capes et armes) :
   - S_.apparats : ceux qu'on a (cle -> 1) ; S_.apparat : ceux qu'on porte (emplacement -> cle) ;
   - premier apparat : le Bonnet de Noel (cle de coiffe « bonnetnoel », ajuste sur chaque perso refait par blender/coiffes-perso.py, fichiers coiffes-<perso>-v5),
     gagne dans un cadeau de l'Arene de Noel (le jackpot, 29zzzg) ; un deuxieme bonnet vaut 250 000 kamas ;
   - le perso refait porte l'apparat a la place du dessin de sa coiffe (coiffes-squelette.js lit window.apparatCoiffe) ; rien ne change aux stats.
   Dans le mode test, tous les apparats sont a disposition. */
const APPARATS = { bonnetnoel: { nom: 'Bonnet de Noël', emp: 'coiffe', ico: 'apparat-bonnet-noel', desc: 'Un bonnet de Père Noël, rouge à revers de fourrure. Il se porte par-dessus ta coiffe : on voit le bonnet, tu gardes les caractéristiques de ta coiffe.' } };
const apparatsDe = () => { const A = Object.assign({}, (S_ && S_.apparats) || {}); if (typeof MODE_TEST !== 'undefined' && MODE_TEST) Object.keys(APPARATS).forEach((k) => { A[k] = A[k] || 1; }); return A; };
const apparatPorte = (emp) => { const k = S_ && S_.apparat && S_.apparat[emp]; return k && APPARATS[k] && apparatsDe()[k] ? k : ''; };
window.apparatCoiffe = () => { try { return apparatPorte('coiffe'); } catch (e) { return ''; } };
function gagnerApparat(k) { if (!APPARATS[k]) return false; S_.apparats = S_.apparats || {}; if (S_.apparats[k]) return false; S_.apparats[k] = 1; sauver(); return true; }
function porterApparat(emp, k) { S_.apparat = S_.apparat || {}; if (k && APPARATS[k] && apparatsDe()[k]) S_.apparat[emp] = k; else delete S_.apparat[emp]; sauver(); }

/* le jackpot des cadeaux de Noel : le Bonnet (0,2 %, pris sur le million jusque-la) */
if (typeof CADEAU_NOEL !== 'undefined') {
  const L = CADEAU_NOEL.find((x) => x[1] === 'legendaire' && x[0] === 6); if (L) L[0] = 4; /* (le million : 0,4 % ; il portait les 0,2 % du bonnet en attendant) */
  CADEAU_NOEL.push([2, 'legendaire', () => { if (gagnerApparat('bonnetnoel')) return { ico: APPARATS.bonnetnoel.ico, t: '✦ BONNET DE NOËL (apparat : dans la fiche du perso, la petite case près de ta coiffe)', brille: true, son: 'niveau' };
    S_.kamas += 250000; return { ico: 'kama', n: 250000, t: 'kamas (tu as déjà le Bonnet de Noël)', son: 'kamas' }; }]);
}

/* la petite case dans la fiche du perso, au coin de la coiffe */
function caseApparat() {
  const carte = document.getElementById('carte'); if (!carte || modaleOuverte !== 'perso' || carte.querySelector('.fp-apparat')) return;
  const co = carte.querySelector('.fp-slot[data-fp-slot="coiffe"]'); if (!co || !co.parentElement) return;
  const A = Object.keys(APPARATS).filter((k) => APPARATS[k].emp === 'coiffe' && apparatsDe()[k]); if (!A.length) return;
  const k = apparatPorte('coiffe') || A[0], I = APPARATS[k], porte = apparatPorte('coiffe') === k;
  const b = document.createElement('button'); b.className = 'fp-apparat' + (porte ? ' porte' : ''); b.dataset.apparat = k;
  b.dataset.info = 'Apparat : ' + I.nom + (porte ? ' (porté : touche pour le retirer)' : ' (touche pour le porter par-dessus ta coiffe)');
  b.innerHTML = '<img src="assets/icones/' + I.ico + '.png?v=' + VERSION_MODELES + '" alt=""><small>Apparat</small>';
  const p = co.parentElement; if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
  b.style.top = (co.offsetTop - 8) + 'px'; b.style.left = (co.offsetLeft + co.offsetWidth - 24) + 'px'; p.appendChild(b);
}
{ const opA = ouvrirPerso; ouvrirPerso = function () { const r = opA.apply(this, arguments); try { caseApparat(); requestAnimationFrame(() => { try { caseApparat(); } catch (e) { /* rien */ } }); } catch (e) { console.warn('apparat', e); } return r; }; }
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-apparat]') : null; if (!b) return; e.stopPropagation(); e.preventDefault();
  if (typeof combat !== 'undefined' && combat) { toast('Change ton apparat hors combat.', 'alerte'); return; }
  const k = b.dataset.apparat, I = APPARATS[k]; if (!I) return; const oui = apparatPorte(I.emp) !== k; porterApparat(I.emp, oui ? k : null);
  toast(oui ? I.nom + ' porté par-dessus ta coiffe.' : I.nom + ' retiré : ta coiffe se voit de nouveau.', 'or'); try { son('clic'); } catch (er) { /* rien */ } ouvrirPerso(); }, true);
{ const st = document.createElement('style'); st.textContent = '.fp-apparat{position:absolute;z-index:3;width:46px;height:46px;padding:3px;border-radius:50%;border:2px solid #8a6a3c;background:#2b2118;cursor:pointer;opacity:.55;box-shadow:0 2px 6px rgba(0,0,0,.45);transition:opacity .15s,transform .15s}'
  + '.fp-apparat img{width:100%;height:100%;object-fit:contain;display:block}.fp-apparat small{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);font:700 .55rem var(--f-texte,sans-serif);color:#ffe7a6;text-shadow:0 1px 2px #000;white-space:nowrap}'
  + '.fp-apparat.porte{opacity:1;border-color:#ffd25a;box-shadow:0 0 10px rgba(255,210,90,.75)}.fp-apparat:hover{opacity:1;transform:scale(1.08)}'; document.head.appendChild(st); }
