'use strict';
/* DES COLOSSES QUI BOUGENT SANS A-COUPS (29/12/2026, « les mouvements sont pas tres fluide », Mathieu, sur le titan). Mesure en combat libre (plans-gg-colo-acoups.js) : a la bascule d'un geste a l'autre, une patte sautait jusqu'a 85 degres en une seule
   image, et le corps pivotait d'un bloc des que le perso changeait de cote. Ici, rien que pour l'oeil (les zones, les delais et les degats lisent mo.ry, qui ne change pas) :
   - le corps tourne avec son poids : il prend de l'elan, il ralentit avant d'arriver, jamais plus vite que VIRE ;
   - un os ne va jamais plus vite que ce qu'un vrai muscle permet : un saut d'une image devient un mouvement d'un dixieme de seconde. Un geste normal, meme vif, n'est pas touche (aucun retard) */
if (window.COLOSSES) {
const VIRE = 6.5, SOUPLE = 13, PATTE = 13, BRAS = 22, CORPS = 26, est = (mo) => window.COLOSSES.estColosseDk(mo) || !!(window.COLOSSE_SCORPAL && window.COLOSSE_SCORPAL.estSc(mo)) || !!(window.COLO_CRAQ && window.COLO_CRAQ.est(mo)) || !!(window.COLO_CHAFER && window.COLO_CHAFER.est(mo)) || ['COLO_CROCA', 'COLO_ROYAL', 'COLO_WABBIT'].some((n) => window[n] && window[n].est(mo)); let actif = true;
const ecart = (a) => Math.atan2(Math.sin(a), Math.cos(a));
{ const mm = majMonstre; majMonstre = function (mo, dt) { const r = mm.apply(this, arguments); if (!actif || !mo || !mo.m || !mo.d || !mo.d.boss || mo.etat !== 'actif' || !est(mo)) { if (mo && mo.flu) mo.flu = null; return r; }
    const F = mo.flu || (mo.flu = { a: mo.m.rotation.y - (mo.tourne || 0), v: 0 }), d = ecart(mo.ry - F.a), h = Math.min(0.05, dt || 0); if (h > 0) { const n = Math.max(1, Math.ceil(h / 0.012)); for (let i = 0; i < n; i++) { const q = h / n, e = ecart(mo.ry - F.a); F.v += (SOUPLE * SOUPLE * e - 2 * SOUPLE * F.v) * q; F.v = Math.max(-VIRE, Math.min(VIRE, F.v)); F.a += F.v * q; } } if (Math.abs(d) < 0.002 && Math.abs(F.v) < 0.02) { F.a = mo.ry; F.v = 0; }
    mo.m.rotation.y = F.a + (mo.tourne || 0); return r; }; }
/* les os : la pose du geste est la cible ; l'os affiche la rejoint d'un coup si le mouvement est normal, a sa vitesse maximale si c'est un saut. (le moteur d'animation ne reecrit un os que si sa valeur change : on garde donc la cible a part) */
const LIBRES = /queue|arme|aile|racine|root|hanches|bassin/i, JAMBE = /^(av[GD]|ar[GD]|jambe|cuisse|tibia|pied|patte|oreille)/i, MANCHE = /^(main|bras|avantbras|epaule|pince|doigt)/i; /* (les bras frappent : on leur laisse leur vitesse, on n'arrete que les vrais sauts) */
/* leurs pas suivent leur taille (29/12/2026 au soir) : plus petits, ils font des pas plus courts, donc plus nombreux, et leurs pieds ne patinent pas. ILE : leur allure est notee sans l'agrandissement de l'ile (1,5) */
const ILE = { dragonCochon: 1.5, craqLegendaire: 1.5, cuirasse: 1.5, waWabbit: 1.5, royal: 1, scorpal: 1 }, pas = (mo) => (mo && mo.vueK && ILE[mo.type] ? 1 / (ILE[mo.type] * mo.vueK) : 1);
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const r = mj.call(this, mo, v * pas(mo), dt); if (!actif || !mo || !mo.d || !mo.d.boss || !est(mo)) return r; let L = mo.fluOs; if (!L || L.m !== mo.m) { L = mo.fluOs = []; L.m = mo.m; mo.m.traverse((o) => { if (o.isBone && !LIBRES.test(o.name)) L.push({ o, c: o.quaternion.clone(), p: o.quaternion.clone(), k: JAMBE.test(o.name) ? PATTE : MANCHE.test(o.name) ? BRAS : CORPS }); }); }
    const h = Math.min(0.05, dt || 0); for (const s of L) { const q = s.o.quaternion; if (!q.equals(s.p)) s.c.copy(q); if (h > 0) { const a = s.p.angleTo(s.c); if (a > Math.max(s.k, a * 10) * h) { s.p.rotateTowards(s.c, Math.max(s.k, a * 10) * h); q.copy(s.p); continue; } } s.p.copy(s.c); q.copy(s.c); } return r; }; }
window.COLOSSES.fluides = { est, regler: (v) => { actif = !!v; } };
}
