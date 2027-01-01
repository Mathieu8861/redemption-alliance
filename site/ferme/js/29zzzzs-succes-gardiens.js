'use strict';
/* LES SUCCES DES GARDIENS (26/12/2026, « les deux nouveaux gardiens qu'on peut choisir, on les gagne d'une certaine manière ou pas ? Ce serait bien que ce soit des succès liés au gardien », Mathieu).
   Une liste de plus dans l'onglet Succès (29zzzl) : 118 donne Coquillon, 119 Taupinet, 120 et 121 un titre et un lot. Sur son compte seulement, comme les succès et les gardiens qui grandissent (29zzzzo).
   - les voleurs : chacun compte une fois, dès que le gardien (Newton, Masdog ou un gardien qui grandit) l'a mordu ou touché avec son pouvoir, dans une simu comme à la ferme ; pas
     besoin du dernier coup (tes flèches et tes tours le lui prenaient presque toujours : 1 à 4 voleurs sur 23 par simu, mesuré) ;
   - les caresses : une par jour, avec le gardien de garde ;
   - la boutique de Pépito ne les vend plus depuis le 01/01/2027 ; déjà à toi quand tu réclames : il prend SG.points points à la place. Les chiffres : GARDIENS.md. */
if (P12_ICI && window.GARDEVO && typeof SUC_PAR !== 'undefined') {
const SG = { voleurs: 100, jours: 10, points: 200, L: [118, 119, 120, 121], donne: { 118: 'oeuf', 119: 'taupe' } }, GVS = window.GARDEVO, iSG = SUCCES_LISTES.length;
SUCCES_LISTES.push({ nom: 'Gardiens', coul: '#ffb35c', sous: 'ton gardien, ses crocs et ses caresses', kamas: 15000, xp: 3, lots: [[4, '1 coffre légendaire']], L: [
  [118, 'Crocs de service', 'Ton gardien mord ' + SG.voleurs + ' voleurs de VSA', 'Un gardien : Coquillon', 0],
  [119, 'Aux petits soins', 'Caresse ton gardien ' + SG.jours + ' jours différents', 'Un gardien : Taupinet', 0],
  [120, 'Bien élevé', 'Amène un gardien au stade adulte', '1 rune parfaite', 0],
  [121, 'Au grand complet', 'Aie les cinq gardiens qui grandissent', '1 jeton légendaire', 0]] });
SUCCES_LISTES[iSG].L.forEach(([n, nom, quoi, deco]) => { SUC_PAR[n] = { n, nom, quoi, deco, dehors: false, liste: iSG }; });
TITRES[120] = 'Le Dresseur'; TITRES[121] = 'Chef de meute';
const fichesSG = () => Object.values(GVS.gevLu().L || {});
SUC_MES[118] = () => [sN('gardVoleurs'), SG.voleurs]; SUC_MES[119] = () => [sN('gardJours'), SG.jours];
SUC_MES[120] = () => [Math.max(1, S_.gardien && S_.gardien.grandi ? S_.gardien.s || 1 : 1, ...fichesSG().map((F) => F.s || 1)) - 1, 2]; /* (Newton ou Masdog compte aussi, s'il a vraiment grandi ici : ceux d'avant sont arrivés adultes) */ const cinqSG = () => Object.keys(GVS.LIGNEES).filter((l) => !GVS.LIGNEES[l].debout); /* (ceux de la boutique ne comptent pas : ce succès ne s'achète pas) */ SUC_MES[121] = () => [cinqSG().filter((l) => GVS.gevFiche(l)).length, cinqSG().length];

/* ---------- compter ---------- */
GVS.mordu = (v) => { if (!v || v.mordGard) return; v.mordGard = 1; noteSucces('gardVoleurs'); }; /* (appelé aussi par gevFrappe, 29zzzzo) */
{ const f0 = mordre; mordre = function (c) { const v = c && (c.mo || voleur); if (v && v.pv > 0 && (!c.mo || c.mo.etat === 'actif')) GVS.mordu(v); return f0.apply(this, arguments); }; } /* (Newton et Masdog) */
{ const f0 = compter; compter = function (cle) { const r = f0.apply(this, arguments); try { if (cle === 'caresses' && sucGagne()) { const s = succ().s, j = cleJour(); if (s.gardJour !== j) { s.gardJour = j; s.gardJours = (s.gardJours || 0) + 1; } } } catch (e) { console.warn('succes gardiens', e); } return r; }; }
{ const f0 = regarderSucces; regarderSucces = function () { const r = f0.apply(this, arguments); if (!sucGagne() || enAccueil || !GVS.gevIci()) return r; const s = succ(); SG.L.forEach((n) => { if (s.f[n]) return; const [a, b] = mesureSucces(n); if (!(b > 0 && a >= b)) return; s.f[n] = Math.round(secReel()); sauver(); majPastilleSucces(); toast('🏆 Succès : ' + SUC_PAR[n].nom + ' ! Tes gains t\'attendent dans Perso, onglet Succès.', 'or'); son('quete'); if (!combat) confettis(40); }); return r; }; }

/* ---------- donner : un gardien (il se présente dès que tu es à la ferme, fenêtres fermées), une rune ou un jeton ---------- */
const ARRIVEES = [];
{ const f0 = majGardien; majGardien = function () { if (ARRIVEES.length && !GVS.GEVP.aVoir) GVS.GEVP.aVoir = ARRIVEES.shift(); return f0.apply(this, arguments); }; }
{ const f0 = prendreSucces; prendreSucces = function (n, muet) {
    if (!SG.L.includes(n)) return f0.apply(this, arguments); const s = succ(), C = SUCCES_LISTES[iSG], l = SG.donne[n]; if (!sucGagne() || !s.f[n] || s.p[n]) return false; s.p[n] = 1; S_.kamas += C.kamas; gagnerXp(xpDeNiveau(C.xp), true); let mot;
    if (l) { const nom = GVS.LIGNEES[l].noms[0], F = GVS.gevFiche(l); if (F) { if (F.s < 3) F.xp += SG.points; mot = F.s < 3 ? SG.points + ' points pour ' + (F.nom || GVS.LIGNEES[l].noms[F.s - 1]) : ''; } else { GVS.gevRecevoir(l, 'succes'); ARRIVEES.push(l); mot = nom + ', un nouveau gardien'; } }
    else if (n === 120) { const R = runes(); R.parfaite = (R.parfaite || 0) + 1; mot = '1 rune parfaite'; } else { S_.jetonsLeg = (S_.jetonsLeg || 0) + 1; mot = '1 jeton légendaire'; }
    if (!muet || ARRIVEES.length) { son('kamas'); toast('+' + fmt(C.kamas) + ' kamas, de l\'XP' + (mot ? ' et ' + mot : '') + ' !', 'or'); } return true; }; }

/* ---------- montrer : l'onglet Succès, la fenêtre des gardiens, la boutique ---------- */
const icoSG = { 118: ['oeuf', 1], 119: ['taupe', 1], 120: ['loup', 3], 121: ['bois', 3] }, VSG = '20261226d';
{ const f0 = blocSuccesOnglet; blocSuccesOnglet = function () { const s = succ(), t = Object.keys(SUC_PAR).length, f = Object.keys(s.f).filter((n) => SUC_PAR[n]).length; let h = f0.apply(this, arguments).replace(/sur \d+ succès/, 'sur ' + t + ' succès').replace(/(<div class="suc-barre"><i style="width:)[\d.]+%/, '$1' + (100 * f / t).toFixed(1) + '%');
    if (sucListe === iSG) { SG.L.forEach((n) => { h = h.replace(new RegExp('assets/icones/suc-' + n + '\\.webp\\?v=[^"]*'), 'assets/icones/gardien-' + icoSG[n].join('') + '.webp?v=' + VSG); }); h = h.replace('Chaque succès de cette liste : sa déco, ', 'Chaque succès de cette liste : son gain, '); } return h; }; }
GVS.succesDe = (l) => { const n = +Object.keys(SG.donne).find((k) => SG.donne[k] === l); if (!n) return null; const s = succ(), fait = !!s.f[n], [a, b] = mesureSucces(n); return { n, I: SUC_PAR[n], fait, pris: !!s.p[n], a: fait ? b : a, b }; };
GVS.voirSucces = () => { sucListe = iSG; ouvrirPerso(); persoOnglet = 'succes'; ouvrirPerso(); };
window.SUCCES_GARDIENS = SG;
}
