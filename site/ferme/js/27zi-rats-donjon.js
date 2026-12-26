'use strict';
/* LES RATS DU REPAIRE (26/12/2026) : les modeles faits a la main dans Blender pour le donjon « Le Repaire du Splinterat » (sources blender/rat-<nom>.py et gestes-<nom>.py,
   planches dans traces/donjon-rats/exports/). Meme rendu et meme moteur de gestes que les rats elances (27zb-style-dessin.js, 27zc-rats-elances.js).
   Charge seulement la ou le Repaire est ouvert (P12_LA) ; un modele n'est telecharge qu'a l'entree du Repaire, et rendu a la sortie (29zzzzl-donjon-rats.js).
   POUR BRANCHER UN MODELE DE PLUS : poser assets/modeles/jeu/rat-<n>-anime.glb, puis ajouter UNE ligne ci-dessous sous sa cle (djFiloucheur, djBourrelier, djRatoutou,
   djVidange, djVapozerat, djRouagerat, djRouageratNu). Tant que sa ligne manque, le jeu garde le rat provisoire a sa place (SECOURS_RP, 29zzzzn-donjon-rats-kits.js).
   n : le fichier ; h : hauteur en jeu ; h0 : hauteur dans le fichier (y max) ; marche, course : vitesses du log d'export ; impacts : l'instant de chaque frappe ;
   lames : [os, pied, pointe] dans le repere du fichier ; par : quelles lames laissent une trainee a ce geste (aucune : []) ; depart : d'ou part son tir ; icone : son portrait existe (assets/icones/rat-dj-<n>.png, fait par traces/repaire/modeles/rendus.js puis rendus.py) ; cadre : demi-largeur du portrait, en part de sa hauteur */
if (P12_LA && window.ELANCES12) {
const VERSION_RDJ = '20261226f', { EL_MODELE } = window.ELANCES12;
const RATS_DJ = {
  splinterat: { n: 'splinterat', gros: true, icone: true, cadre: 0.4, h: 3.6, h0: 1.96, marche: 0.929, course: 2.52, vif: 1.2, teinte: '#9dffb8', lames: [['mainD', [-0.81, 0.98, 0.42], [-1.15, 1.348, 1.146]], ['mainG', [0.6, 1.0, 0.5], [0.41, 0.935, 0.871]]],
    impacts: { coup_1: 0.4, coup_2: 0.35, coup_3: 0.5, coup_4: 0.35, coup_5: 0.4, sort_1: 1.0, sort_2: 0.5, sort_3: 0.5, sort_4: 0.9, bond_1: 0.7, rugir_1: 0.7 }, par: { coup_1: [0], coup_2: [0], coup_3: [], coup_4: [1], coup_5: [0], sort_1: [], sort_2: [], sort_3: [], sort_4: [], bond_1: [0], rugir_1: [] }, sillage: { coup_4: [0.24, 0.66], bond_1: [0.5, 0.74] } },
  djVidange: { n: 'vidange', gros: true, icone: true, cadre: 0.4, h: 3.4, h0: 1.885, marche: 0.895, course: 2.016, vif: 1.1, teinte: '#c9f2b4', lames: [['arme', [-0.582, 1.139, 0.636], [-1.471, 1.633, 0.512]]],
    impacts: { coup_1: 0.69, coup_2: 0.58, coup_3: 0.58, coup_4: 0.52, sort_1: 0.9, sort_2: 0.8, toupie_1: 0.7, rugir_1: 0.55 }, par: { coup_1: [0], coup_2: [0], coup_3: [0], coup_4: [], sort_1: [], sort_2: [], toupie_1: [0], rugir_1: [] } },
  djVapozerat: { n: 'vapozerat', gros: true, icone: true, h: 3.9, h0: 2.87, marche: 1.082, course: 3.156, vif: 1.15, teinte: '#d9f7c8', lames: [['mainD', [-0.66, 1.35, 0.55], [-1.014, 1.8, 1.652]]],   /* (h compte ses ballons : lui mesure 2,8) */
    impacts: { coup_1: 0.49, coup_2: 0.48, coup_3: 0.47, tir_1: 0.6, sort_1: 1.1, sort_2: 0.6, bond_1: 0.5, rugir_1: 0.7 }, par: { coup_1: [0], coup_2: [0], coup_3: [0], tir_1: [], sort_1: [], sort_2: [], bond_1: [], rugir_1: [] }, depart: ['gueule', [-1.014, 1.8, 1.652]] },
  djGuetteur: { n: 'guetteur', icone: true, cadre: 0.2, h: 1.7, h0: 2.41, marche: 1.214, course: 3.791, vif: 1.1, teinte: '#ffe2a0', lames: [['cornet', [-0.6, 1.0, 0.45], [-1.006, 1.562, 0.881]]], impacts: { coup_1: 0.4, coup_2: 0.4, sort_1: 0.9, sort_2: 0.8, rugir_1: 0.55 }, par: { sort_1: [], sort_2: [], rugir_1: [] }, depart: ['lunette', [0.64, 1.35, 0.98]] },
  djFiloucheur: { n: 'filoucheur', icone: true, h: 1.7, h0: 1.92, marche: 1.137, course: 3.583, vif: 1.15, teinte: '#ffd9a0', lames: [['mainD', [-0.503, 0.855, 0.309], [-0.855, 0.858, 1.115]], ['mainG', [0.349, 1.0, 0.425], [0.705, 1.819, 0.949]]], impacts: { coup_1: 0.34, coup_2: 0.34, coup_3: 0.34, sort_1: 0.53, bond_1: 0.64, rugir_1: 0.58 }, par: { coup_1: [0], coup_2: [1], coup_3: [0, 1], sort_1: [], bond_1: [0, 1], rugir_1: [] } },
  djRatapulte: { n: 'ratapulte', icone: true, cadre: 0.34, h: 1.6, h0: 1.72, marche: 0.641, course: 1.933, vif: 1.1, teinte: '#b8f08a', lames: [['fronde', [0.6, 0.75, 0.62], [0.371, 1.832, 0.75]]], impacts: { tir_1: 0.6, sort_1: 1.0, coup_1: 0.4, rugir_1: 0.55 }, par: { tir_1: [], sort_1: [], rugir_1: [] }, depart: ['obus', [0.65, 1.23, 0.5]] },
  djCouinelle: { n: 'couinelle', icone: true, cadre: 0.4, h: 1.1, h0: 1.75, marche: 0.718, course: 2.232, vif: 1.1, max: 2.9, teinte: '#ffd9a0', lames: [], impacts: { tir_1: 0.4, sort_1: 0.7, coup_1: 0.3, rugir_1: 0.55 }, depart: ['gueule', [-0.45, 0.86, 0.72]] },
};
Object.entries(RATS_DJ).forEach(([t, E]) => { const k = E.h / E.h0; E.type = t; E.petit = !E.gros; E.modele = 'rdj-' + E.n; EL_MODELE[E.modele] = E;
  SQUELETTES_A_CHARGER.push([E.modele, 'assets/modeles/jeu/rat-' + E.n + '-anime.glb?f=' + VERSION_RDJ, E.h]); VITESSE_FAMILLE[E.modele] = 1.0; ALLURES[E.modele] = { marche: E.marche * k, course: E.course * k }; ALLURE_MAX_PAR[E.modele] = E.max || 2.2; });
/* les trois verres du Splinterat : une matiere a eux, qui luit (vert, puis rouge en rage). L'eclat d'un coup recu remet l'emission a zero : ils n'y sont pas */
{ const M_SP = RATS_DJ.splinterat.modele, verres = (g) => { let v = null; g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && (!v || o.geometry.attributes.position.count < v.geometry.attributes.position.count)) v = o; }); return v; };
  const ch = chargerSquelette; chargerSquelette = async function (nom) { const r = await ch.apply(this, arguments), M = nom === M_SP && MODELES[nom]; if (M && !M.userData.verresRp) { const v = verres(M); if (v) { v.material.name = 'lunettes'; v.material.color.set('#000000'); v.material.emissive.set('#5dff8a'); M.userData.verresRp = true; } } return r; };
  const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl.apply(this, arguments); if (nom === M_SP) { const an = g.userData.anim; an.peau = an.peau.filter((m) => m.name !== 'lunettes'); } return g; }; }
window.RATS_DJ = RATS_DJ;
}
