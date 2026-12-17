'use strict';
/* L'ARENE DE NOEL (18/12/2026, « la grande arene en multijoueur pour Noel, disponible a partir du niveau 80 », « il faut une arene plus grande que la classique
   en solo », Mathieu ; ARENE-NOEL.md) : la carte, blender/arene-noel.py. Un terrain rond de neige jusqu'a 17 du centre (12,2 au colisee), le grand sapin decore
   et ses cadeaux au milieu (un obstacle de 2,2 de rayon : on tourne autour), quatre portes en bois. Elle ne sort pas au tirage de l'Arene classique : c'est la
   carte de l'Arene de Noel (ARENE_CARTE.force = 'noel'). Etape 1 : la carte seule, visible dans le mode test (bouton « Arene : ... »). */
const NOEL = { sapin: 2.2, ext: 17.0, porteIn: 16.8, porteOut: 19.6, ballon: [21.5, 4.5],
  portes: [{ a: -Math.PI / 2, l: 1.3 }, { a: Math.PI, l: 1.1 }, { a: 0, l: 1.1 }, { a: Math.PI / 2, l: 1.1 }] }; /* (le fond, la gauche, la droite, devant) */
function dansPorteNoel(lx, lz, m) { /* un monstre dans le passage d'une porte (il en sort), jusqu'a 19,6 du centre */
  const r = Math.hypot(lx, lz), a = Math.atan2(lz, lx); if (r <= NOEL.ext - m || r > NOEL.porteOut) return false;
  return NOEL.portes.some((p) => Math.abs(Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a))) * r < p.l);
}
function libreNoel(lx, lz, m, porte) { const r = Math.hypot(lx, lz); if (r < NOEL.sapin + m) return false; return r <= NOEL.ext - m || !!(porte && dansPorteNoel(lx, lz, m)); }
function bornerLocalNoel(lx, lz, m, monstre, sansDecor) { /* hors du sapin (sauf un boss qui traverse le decor), dans le terrain (ou le passage d'une porte, pour un monstre) */
  const r = Math.hypot(lx, lz), ux = r > 1e-3 ? lx / r : 0, uz = r > 1e-3 ? lz / r : 1, rin = NOEL.sapin + m, rout = NOEL.ext - m;
  if (r < rin && !sansDecor) return [ux * rin, uz * rin];
  if (r > rout && !(monstre && dansPorteNoel(lx, lz, m))) return [ux * rout, uz * rout];
  return [lx, lz];
}
/* le decor qui vit : la neige qui tombe sur toute l'arene, l'etoile du sapin qui brille */
function decorNoel(g, reperes) {
  const et = reperes.find((x) => /^repere_etoile/.test(x.nom)); let t = 0;
  if (et) { const h = new T.Mesh(new T.SphereGeometry(0.55, 16, 12), new T.MeshBasicMaterial({ color: '#ffe48a', transparent: true, opacity: 0.35, depthWrite: false })); h.position.copy(et.p); g.add(h); g.userData.halo = h;
    const L = new T.PointLight('#ffd977', 1.6, 9, 1.6); L.position.copy(et.p); g.add(L); }
  const id = setInterval(() => { if (!g.parent) { clearInterval(id); return; } if (!g.visible || enPause || typeof emettre !== 'function') return; t += 0.1; const O = g.position;
    if (g.userData.halo) { const s = 1 + 0.12 * Math.sin(t * 2.2); g.userData.halo.scale.setScalar(s); g.userData.halo.material.opacity = 0.28 + 0.1 * Math.sin(t * 2.2); }
    for (let k = 0; k < 5; k++) { const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 22; /* des flocons qui tombent doucement en tournoyant */
      emettre(FX_LUM, 1, { x: O.x + Math.cos(a) * rr, y: O.y + 7 + Math.random() * 3, z: O.z + Math.sin(a) * rr, v: [0.2, -1.1, 0.1], dv: 0.25, vie: [5, 7], taille: [0.09, 0.07], c: ['#ffffff', '#e8f2ff'], a: 0.85, grav: 0, frein: 0 }); }
  }, 100);
}
CARTES_ARENE.noel = { nom: 'noel', sortie: false, fichier: 'arene-noel.glb', racine: 'AreneNoel', libre: libreNoel, borner: bornerLocalNoel, portes: PORTES_4, depart: [0, 6.5], decor: decorNoel };
/* une carte plus grande : ses portes plus loin, la grille du chemin plus large, la montgolfiere hors du terrain */
{ const portesC = portesDeLaCarte; portesDeLaCarte = function () { portesC.apply(this, arguments); GRILLE_ARENE.R = ARENE_CARTE.ici === 'noel' ? 20 : 16; if (ARENE_CARTE.ici !== 'noel') return;
  const k1 = NOEL.porteIn / 11.9, k2 = NOEL.porteOut / 14.6; PORTES_ARENE.forEach((p) => { const dx = p.x - ARENE.x, dz = p.z - ARENE.z, ex = p.ox - ARENE.x, ez = p.oz - ARENE.z;
    p.x = ARENE.x + dx * k1; p.z = ARENE.z + dz * k1; p.ox = ARENE.x + ex * k2; p.oz = ARENE.z + ez * k2; }); }; }
{ const chargerCarteC = chargerCarteArene; chargerCarteArene = async function (C) { const g = await chargerCarteC.apply(this, arguments);
  if (C === CARTES_ARENE.noel && g && g.userData.montgolfiere) g.userData.montgolfiere.position.set(NOEL.ballon[0], 0, NOEL.ballon[1]); return g; }; }
/* hors du tirage de l'Arene classique (meme dans le mode test) : seulement quand on la demande */
{ const tirerC = tirerCarteArene; tirerCarteArene = function () { tirerC.apply(this, arguments); if (ARENE_CARTE.ici === 'noel' && ARENE_CARTE.force !== 'noel') { ARENE_CARTE.ici = 'colisee'; } }; }
