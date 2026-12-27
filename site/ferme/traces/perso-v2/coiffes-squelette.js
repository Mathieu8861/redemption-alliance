/* LES COIFFES DES PERSOS REFAITS, A LA FACON DES JEUX (08/12/2026, « on fait comme hier avec les capes mais pour les coiffes », Mathieu)
   Les coiffes sont ajustees une fois dans Blender sur la tete de chaque perso (blender/coiffes-perso.py : crane mesure, bord pose au ras des sourcils, tete
   penchee suivie, visage degage) et sorties dans assets/modeles/essais/persos/coiffes-<perso>.glb + .json. Le jeu :
   - pose la coiffe choisie, rigide, sous l'os de la tete (elle suit la tete dans tous les mouvements, comme un casque dans n'importe quel jeu) ;
   - fait les « cheveux de chapeau » : les cheveux au-dessus du bord rentrent sur le crane, ceux juste dessous se resserrent en douceur ; la peau, les
     oreilles et tout le reste ne bougent pas. La forme d'origine revient quand on retire la coiffe. Chaque perso a sa propre copie de la geometrie.
   Rien n'est branche dans le jeu en ligne : essais locaux seulement (essai-squelette.js, essai-iop.js, plans de banc). */
window.coiffesSquelette = (() => {
  const GLB = {}, DON = {};
  const base = (nom, suf) => 'assets/modeles/essais/persos/coiffes-' + nom + (suf != null ? suf : (window.__COIFFES_SUFFIXE || ''));
  /* LE POIDS DES COIFFES (14/12/2026, « faut verifier le poids des nouveaux items, que l'on alourdisse pas trop le jeu », Mathieu) : avant, les quatre fichiers
     de coiffes (environ 10 Mo) etaient telecharges a chaque perso, et retelecharges a chaque fois (?v=Date.now()). Maintenant : les quatre fiches (JSON,
     0,2 a 0,3 Mo) d'abord, puis seulement le fichier 3D qui contient la coiffe portee ; en ligne, une version fixe (le cache du navigateur sert), en local
     toujours le fichier du disque (les essais de refonte). Les formes ne changent pas. */
  const vEssai = (f) => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? Date.now() : ((typeof VERSIONS_FICHIERS !== 'undefined' && VERSIONS_FICHIERS[f]) || VERSION_MODELES));
  const fic = (nom, suf) => base(nom, suf).split('/').pop();
  const chargerGlb = (nom, suf) => GLB[nom + '|' + suf] || (GLB[nom + '|' + suf] = new Promise((ok, ko) => chargeur.load(base(nom, suf) + '.glb?v=' + vEssai(fic(nom, suf) + '.glb'), (g) => { g.scene.updateMatrixWorld(true); ok(g.scene); }, undefined, ko)).catch(() => null));
  const chargerDon = (nom, suf) => { const k = nom + '|' + suf; return DON['p' + k] || (DON['p' + k] = fetch(base(nom, suf) + '.json?v=' + vEssai(fic(nom, suf) + '.glb')).then((r) => { if (!r.ok) throw new Error('absent'); return r.json(); }).then(async (d) => { DON[k] = preparer(d, nom); if (window.csCoiffe) await csCoiffe(nom, d); /* (les cheveux des persos refaits au style des nouveaux, 29zzzzq, 26/12/2026) */ return d; }).catch(() => null)); };
  const chargerUn = (nom, suf) => Promise.all([chargerGlb(nom, suf), chargerDon(nom, suf)]).then(([sc, d]) => (sc && d ? { sc, d } : null));
  /* (12/12/2026, mode test : les coiffes neuves (-v2) d'abord, puis les anciennes recalees sur le perso refait (-v3), puis le fichier de base ; un plan
     de banc qui fixe window.__COIFFES_SUFFIXE ne charge que ce fichier-la) */
  const SOURCES = ['-v2', '-v3', '-v4', '-v5', '-v6', ''];   /* (-v6, 22/12/2026 : les coiffes d'apparat, cles app..., blender/coiffes-apparats.py) */   /* (-v5, 18/12/2026 : le Bonnet de Noel, premier apparat, blender/bonnet-noel.py) */   /* (-v4, 12/12/2026 : les deux coiffes du labo, viseur du drone et lunettes du Docteur) */
  const NEUVES = { bouftou: 'v2bouftou', bwork: 'v2bwork', craqueleur: 'v2craqueleur', dragoeuf: 'v2dragoeuf', boufcoul: 'v2boufcoul', dragoncochon: 'v2porsalu', chafer: 'chafervisiere', wabbit: 'wabbitoreilles' };   /* (12/12 : le crane a visiere d'os et les oreilles de Wabbit remplacent les anciennes coiffes) */
  const NEUVES_PERSO = { osa: { craqueleur: 'v2craqheaume' } };
  async function trouver(nom, cle) {
    const sufs = window.__COIFFES_SUFFIXE != null ? [window.__COIFFES_SUFFIXE] : (/^p12/.test(cle) ? ['-p12'] : /^app/.test(cle) ? ['-v6'] : SOURCES.filter((x) => x !== '-v6' && (x !== '-v5' || cle === 'bonnetnoel'))),   /* (le fichier du bonnet n'est lu que pour lui) */ dons = await Promise.all(sufs.map((x) => chargerDon(nom, x)));
    const cles = [((NEUVES_PERSO[nom] || {})[cle]) || NEUVES[cle], cle].filter(Boolean);
    for (const k of cles) for (let i = 0; i < sufs.length; i++) { const d = dons[i], C = d && d.coiffes && d.coiffes[k]; if (!C) continue;   /* (le fichier 3D n'est charge que s'il a cette coiffe) */
      const sc = await chargerGlb(nom, sufs[i]), o = sc && sc.getObjectByName('coiffe_' + k); if (o) return { sc, d, src: o, C: corrigee(nom, k, C), k }; }
    return emprunter(nom, cle, dons.find(Boolean));
  }
  /* LE TOUR DE TOUTES LES COIFFES (23/12/2026, « reverifie toutes les capes et coiffes en faisant bien le tour du perso », Mathieu) : les retouches trouvees en
     regardant chaque coiffe de dos et de profil sur les 10 persos (plans-tetes-*.js). Sur la partie de Mathieu seulement pour l'instant.
     nuque : le bord descend d'autant a l'arriere (le couvre-nuque du Croquevase laissait passer des meches) ; serre : les cheveux rentrent plus loin ;
     anneau : les cheveux sont serres sous le bandeau seulement (la couronne de flammes etait noyee dans les cheveux longs). */
  const surSaPartie = () => { try { return compteTest(); } catch (e) { return false; } };
  const CORRIGE = window.CORRIGE_COIFFES || (window.CORRIGE_COIFFES = { 'osa|bonnetnoel': { cacher_cornes: true, serre: 0.88 }, 'osa|croquevase': { nuque: 0.12, serre: 0.92, retire_nuque: true }, 'enuH|croquevase': { nuque: 0.11, serre: 0.92 }, 'iopF|bonnetnoel': { serre: 0.9 },
    'iopF|appflammes': { anneau: 0.075, haut: null }, 'craElfeF|appflammes': { anneau: 0.075, haut: null }, 'osaF|appflammes': { anneau: 0.075, haut: null } });
  /* (24/12/2026, relecture des dix persos : rentre_tout, voir rentrer ; pose : la coiffe deplacee de [cote, haut, avant], en metres) */
  ['kanniboul', 'ecorce', 'tortue', 'arakne', 'crachopaud', 'leg-chafer', 'leg-croc', 'leg-cochon', 'leg-bworker', 'leg-royal', 'labo-viseur', 'bonnetnoel', 'appbob', 'appcouronne', 'apphaut', 'apppepito', 'apppirate', 'appsorcier', 'apptoque'].forEach((k) => { CORRIGE['osa|' + k] = Object.assign({ rentre_tout: 0.85 }, CORRIGE['osa|' + k]); });
  Object.assign(CORRIGE, { 'iop|leg-chafer': { rentre_tout: 0.84 }, 'iopF|chafervisiere': { rentre_tout: 0.8, rentre_arriere: -0.08 }, 'iopF|bonnetnoel': { serre: 0.9, rentre_tout: 0.8 }, 'ratonF|arakne': { pose: [0, 0, 0.012] }, 'craElfeF|croquevase': { nuque: 0.06, serre: 0.9 }, 'craElfe|croquevase': { nuque: 0.11, serre: 0.92 }, 'osa|chafervisiere': { pointe: 0.31 }, 'osa|v2porsalu': { pointe: 0.31 }, 'osa|p12mechd': { pointe: 0.31 }, 'iopF|croquevase': { nuque: 0.11, serre: 0.92 }, 'osaF|croquevase': { nuque: 0.11, serre: 0.92 }, 'raton|wabbitoreilles': { pose: [0, -0.05, 0] }, 'ratonF|wabbitoreilles': { pose: [0, -0.025, 0] } });
  /* (24/12/2026 : sous les chapeaux de skin, l'Osa homme gardait les bords de ses bagues et de ses cornes, des languettes dorees a plat au-dessus des oreilles ; la liste de retrait
     des panoplies (coiffes-osa-v3, Kanniboul) les connait, celle des skins non. Cases de 1 cm « y,z:x », plages « a_b », a retirer en plus) */
  const BAGUES_OSA = '-18,116:21;-17,118:21;-16,118:21;-16,119:22;-16,120:22_23;-15,116:21;-15,117:24_25;-15,118:24;-15,119:22 24;-15,120:21 24;-14,116:21;-14,117:21 24;-14,118:23_24;-14,119:22_23;-14,120:24;-14,125:21;-13,116:22;-13,118:22;-12,118:23;-12,120:22;-12,123:21;-12,124:21;-11,117:23;-11,119:22;-11,122:-21;-11,124:-23 -21;-11,125:-23;-10,119:22;-10,120:22 25 28;-10,121:-23_-22;-10,122:-23;-10,123:-22;-10,125:-22_-21;-10,126:-22_-21 23;-10,127:-24 -22 23;-10,132:-24_-23 25;-10,133:-26;-9,117:23;-9,119:-25 -22 25_27;-9,120:-26 -24 26 30;-9,127:-21 24;-9,128:-21 23_24;-9,129:-24;-9,130:-24;-9,131:-22;-9,132:-22;-9,133:-24 27;-9,134:-27 28;-8,118:-25_-24 -22_-21 22 25_26 30;-8,119:-27 -23 26 29;-8,120:-28 31;-8,128:22;-8,129:23;-8,130:-23 -21;-8,132:24;-8,133:-28 -22 25;-8,134:-25 27;-7,117:-21 21_23;-7,118:-26 26 28;-7,120:-30 33;-7,129:22;-7,130:-22 24;-7,131:22;-7,132:22;-7,133:-28 24;-7,134:-26 25;-7,135:-23;-6,116:-22;-6,117:-24_-22 25_27 29;-6,118:-28_-27 30;-6,119:-29 32;-6,120:33;-6,130:21_22;-6,131:21;-6,132:22;-6,133:-25;-6,134:-24 -21 24;-6,135:25;-5,116:-21 23 26;-5,117:-25 26 30;-5,118:31;-5,119:33;-5,120:-34 -31;-5,132:21;-5,133:22;-5,135:-25 -22_-21;-4,116:-25_-24 23 25;-4,117:-28 -26 -22 29;-4,118:-29 32;-4,119:-30 35 37;-4,120:-32 34;-4,130:21;-4,133:-23 22 26;-4,134:-24 23_24;-4,136:25;-4,137:-28_-27 -24 24 28_29;-4,138:-29 -25 -22 26 28;-4,139:-29 -26 30_31;-4,140:29;-3,116:-22 27 29;-3,117:-26 -23 26 30;-3,118:35;-3,119:-34_-33 -30;-3,120:-35 34 38;-3,133:-22 25;-3,134:-21 26;-3,135:-22 24;-3,136:-25_-24 24 27;-3,137:-30 28;-3,138:-22;-3,139:-31 -23 25_26;-3,140:-28 -26 -24_-23 28 30 32;-3,141:-26_-25 26 28_29;-2,116:-26 -24 22 25_26;-2,117:-28;-2,118:-30 32 36;-2,119:34;-2,132:21;-2,133:-22_-21 24;-2,134:22_23 25;-2,135:-23_-22 26;-2,136:22;-2,137:23;-2,139:-21 23;-2,140:-31 -29 24;-2,141:-24 28 32;-2,142:-28 30;-1,116:-22 21 24 26;-1,117:-27 -24 -22 25 28 30 35;-1,118:-34 -32 -29 31;-1,119:-35 -31 37;-1,132:-21;-1,133:21_22;-1,134:-21 22 24;-1,135:21;-1,136:22;-1,140:-22 24;-1,141:-30 25;-1,142:-27 30;0,117:-32 -27 -25 -23_-22 23_24 26 28_29 34;0,118:-28 31 36;0,119:-34 -30 33 37;0,120:-36 38;0,132:23;0,133:-21 21_22 24;0,134:21;0,136:21;0,138:22;0,139:22;0,140:-33 -23_-22 24_26;0,141:-31_-30 -28_-27 -25 25 27 29 31 33;0,142:-24_-23 28;1,117:-32 -24;1,118:-33 -28 -23_-22 25;1,132:21_23;1,133:21;1,137:21;1,139:-34 23;1,141:-33 22 32_33;2,116:26;2,117:-31_-30 33 35;2,118:-26 -23 26 28 30 36;2,119:-34 -29 32 37;2,120:-35 38;2,131:21;2,132:21;2,138:22;2,140:21;2,141:-32 -30 33;2,142:-29 23;2,143:-23;3,116:-24;3,117:-31 34;3,118:-32 -25 26;3,119:-33 -28 -23 28 31;3,131:21;3,137:21;3,140:-34 -32;3,141:-31;3,144:21 28;3,145:23_24;4,116:28;4,117:-30_-29 -24 32;4,118:30 34;4,119:-32 -24_-23 26 29 36;4,120:-34 -26_-25 -23 25 28 37;4,129:21;4,130:21 23;4,137:39;4,139:38;4,140:-33 35_36;4,141:-32;4,143:31;4,144:21;4,145:-24 -22 23_24 26;4,146:-22_-21 22_23;5,117:-29 28 32;5,118:-31 30 33;5,119:-27 34;5,120:36;5,121:-24 24_25;5,122:-22;5,123:24;5,129:-21 24;5,130:-21 21_22 24;5,131:21;5,139:36_37;5,140:-33;5,142:32;5,143:-28;5,145:-25 28;5,146:-24_-22 24 26;6,116:-26;6,118:-28_-27 30;6,119:-31 -29 -26 26 28 32_33;6,120:-33 -24_-23 26 35;6,121:24;6,127:26;6,128:-22 22 24;6,129:22 24;6,130:-21;6,132:21;6,138:38;6,140:35;6,142:-29 32;6,145:-26 28;6,146:-25 27;6,147:-24;6,148:21 23;6,149:-21;7,116:-26 29;7,117:28;7,118:-25;7,119:-27 28 31;7,120:-32 -28 -24 34;7,121:25;7,122:24;7,123:-28;7,126:-24 26_27;7,127:-23 23;7,128:-21 23 25;7,129:-22 25;7,130:22;7,132:21;7,134:21;7,138:36_37;7,139:-33 36;7,144:-27 30;7,145:-25 28;7,148:26;7,150:24;8,116:-27 30;8,117:29;8,118:-25_-24 27;8,120:-27 -24 24 28;8,121:-27 -25 24;8,122:-24 -22 25_26;8,123:-23;8,124:-27 25;8,125:-27 -25;8,126:-25 -22 24_25;8,127:-24 -22_-21 28;8,128:-24 23_24 26;8,129:-24 -21 21 26;8,130:22;8,132:21;8,134:21;8,137:36 38;8,138:35_36;8,139:-33;8,142:-30 33;8,144:-27;8,145:-26 29;8,147:-25;8,148:27;8,149:-23;8,150:-22 21 23_25;9,116:-27 30;9,117:-26 28;9,118:-24 26;9,120:24;9,122:-28;9,123:-27_-26;9,124:-24_-23 25_26;9,125:-25 -22 25 27;9,126:-23;9,127:-28 -26;9,128:-25;9,129:-21 23;9,133:21_22;9,136:37;9,137:-33;9,138:-33;9,140:-31;9,141:33;9,142:-29;9,144:-28 30;9,145:-26 29;9,147:-25 28;9,148:-25;9,149:-24 26;9,150:-23 22 26;9,151:-21 22_23;10,116:-27 -25_-24 26 28_29;10,118:-23 25;10,123:26;10,124:-23;10,125:25;10,126:24;10,128:-27 -24_-22 22 26;10,129:24;10,130:-21 24;10,132:22;10,133:22_23;10,135:-34 35;10,136:-32 35;10,137:-32;10,138:35;10,140:33;10,142:-29;10,143:30;10,144:-27_-26 29;10,148:-25 27_28;10,150:28;10,151:-24 21 26;10,152:-23 23 25;11,116:-30 32_33;11,119:25;11,120:-23_-22 24_25;11,122:-23 26;11,123:-23;11,127:23;11,128:-26 -24 26_27;11,129:26;11,130:-22 25;11,131:23;11,132:-22 23_24;11,133:-22_-21 24;11,135:-31 36;11,136:-33 -31 34;11,140:-29 32;11,143:-28;11,144:29;11,147:-26;11,149:-26;11,150:-25;11,151:-25 27;11,152:24;11,153:-22;12,117:-24 27;12,118:-23 26;12,119:-22;12,123:26;12,124:25;12,125:-22;12,126:-21 22_23 25;12,128:-26 21;12,129:-26;12,130:-24_-23 26;12,131:-22 25;12,132:-23_-22 25_26;12,133:-28 -26_-25;12,134:-32 -30_-29 33;12,135:-30 33;12,136:21 34;12,139:-29 32;12,142:-27 30;12,143:29;12,144:-26;12,146:-26 28;12,147:28;12,148:-26 29;12,149:-26 28;12,151:-26 28;12,152:21 29;12,153:-26_-24 23 25_26 28;12,154:-24;13,117:-24 26;13,119:-22 24_25;13,120:-23 26;13,121:-24;13,123:-23;13,127:21;13,130:-26;13,131:-26 -24 27;13,132:-26 -23;13,133:-30;13,135:-21 24;13,136:21;13,138:-28;13,141:-27 29;13,143:-26 28;13,144:-26;13,147:28;13,149:29;13,150:-26 29;13,152:-27 30;13,153:-26 23 29;13,154:-24 -22 25_26;14,116:-24;14,117:26;14,118:-21 25;14,119:-22_-21 23_24;14,120:-23;14,123:-24 -21 26;14,125:-21 23_24;14,126:21;14,132:-28;14,135:-22;14,136:-24 24 26;14,137:-25;14,138:-26_-25 28;14,139:28;14,140:-26;14,141:28;14,142:-25;14,143:-25 28;14,145:-25 28;14,146:28;14,147:28;14,148:-26 29;14,149:-26;14,150:-26;14,151:-27 30;14,152:-28_-27 22 30;14,153:-28 32;14,154:-28_-27 -25 -23_-22 25_30;15,116:-23;15,118:-21 24;15,119:21_22;15,120:26;15,121:-24;15,123:-23 26;15,124:-22 25;15,138:-22_-21 25 27;15,139:-24;15,140:-24 26;15,142:-24;15,143:27;15,145:-24 28;15,146:-25;15,148:-26 29;15,150:-27 30;15,152:-29 22 32;15,153:-30 -21 24 32 34;15,154:-22 32_33;15,155:-25 30;16,117:-21;16,118:-21 21;16,119:-23 24_25;16,120:-24 -21 21;16,121:-21 21;16,122:-24;16,123:-23 -21;16,124:-22 22_24;16,139:-21 21_23;16,140:-23 -21 22_23 25;16,142:-23 25_26;16,143:-24;16,144:-24;16,145:-24 26_27;16,147:-25 28;16,148:-26 21 28;16,150:-26 29;16,151:-28 22 31;16,152:-30_-29 -21 24 32;16,153:-22_-21 24 34;16,154:-24_-23 26_27 34;16,155:-26 30_32;17,118:21;17,120:-22 23;17,121:22;17,122:22;17,123:-22 23;17,142:21_22;17,144:24;17,145:-23_-22 21 23_26;17,146:21;17,147:-24_-23 21 27;17,148:22;17,149:-25;17,150:-26 22 28;17,151:-28 -22 23_24 30_31;17,152:-22 24;17,153:-30 -24 27 33_34;17,154:-30_-29 -27_-26 28 30_31 33;17,155:-28;18,118:-21;18,120:-24 -22 25;18,121:-25 -22_-21;18,122:-24 -22;18,123:-21 24;18,146:-21 22 24;18,148:24 26;18,149:-23 -21;18,150:-25_-23 24 26_28;18,151:-26 -23_-22 25;18,152:-28 28;18,153:-28_-27 -25 28 30_32;18,154:29 31;19,120:-24;19,121:-22;19,122:-23';
  const cases = (t) => { const L = []; t.split(';').forEach((l) => { const [a, b] = l.split(':'), [y, z] = a.split(',').map(Number); b.split(' ').forEach((p) => { const [x0, x1] = p.split('_').map(Number); for (let x = x0; x <= (x1 != null ? x1 : x0); x++) L.push(x, y, z); }); }); return L; };
  ['appbob', 'appcouronne', 'appflammes', 'apphaut', 'apppepito', 'apppirate', 'appsorcier', 'apptoque', 'croquevase'].forEach((k) => { CORRIGE['osa|' + k] = Object.assign({}, CORRIGE['osa|' + k], { coupe_plus: BAGUES_OSA }); });
  function corrigee(nom, k, C) { const c = surSaPartie() && CORRIGE[nom + '|' + k]; if (!c) return C; const r = Object.assign({}, C, c); if (c.coupe_plus) r.coupe = (C.coupe || []).concat(cases(c.coupe_plus)); return r; }
  /* LES DEUX COIFFES DU LABO sur le Roublard et l'Enutrof (elles n'existaient que pour les trois premieres classes : la tete restait nue) : celle de la Iop, dont la tete est
     droite, remise a la taille et a la place du crane de ce perso (memes rapports que blender/coiffes-perso.py : largeur sur le crane, assise sur le sourcil). */
  async function emprunter(nom, cle, d) {
    if ((!surSaPartie() && !/^raton/.test(nom)) || !d || !/^(labo-viseur|leg-docteur)$/.test(cle)) return null;   /* (27/12/2026 : le Roublard est sorti pour tous avec la 1.6.0, mais ces deux coiffes le laissaient tete nue chez les joueurs) */ const d0 = await chargerDon('iopF', '-v4'), C0 = d0 && d0.coiffes[cle], sc = C0 && await chargerGlb('iopF', '-v4'), o = sc && sc.getObjectByName('coiffe_' + cle); if (!o) return null;
    const M0 = C0.ajustement.matrice, doc = cle === 'leg-docteur', ap = (await chargerDon(nom, '-v6')), fl = ap && ap.coiffes.appflammes, e = d.crane.r[0] * (doc ? 2.247 : 2.52), ey = e * (doc ? 0.95 : 1) * d.crane.r[1] / d.crane.r[0];
    const siege = doc ? d.sourcil : (fl ? fl.ajustement.siege : d.sourcil) - 0.015, tz = siege - e * (doc ? 0.5756 : 0.27), sx = e / M0[0][0], sy = ey / M0[1][1], sz = e / M0[2][2];
    const adapte = new T.Matrix4().makeScale(sx, sz, sy).setPosition(0, tz - sz * M0[2][3], -(d.crane.c[1] - sy * M0[1][3]));
    return { sc, d, src: o, k: cle, adapte, C: Object.assign({}, C0, { bord: C0.bord.map((z) => z * sz + tz - sz * M0[2][3]), cacher_cornes: !doc && !!(d.cornes && d.cornes.length), coupe: null, dos: null }, d.csEmprunt ? d.csEmprunt(cle, C0.bord.map((z) => z * sz + tz - sz * M0[2][3])) : null) };
  }
  const R0 = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'coiffe-sq', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const cleDe = (x, y, z) => x + ',' + y + ',' + z;
  /* (24/12/2026 : la meche dressee de la Cra femme a ete recollee a ses cheveux, outils/meche-recollee.py : ses 275 points ont bouge en bloc, la liste des cheveux ne les
     reconnaissait plus et la meche traversait tous les chapeaux ; leur nouvelle place s'ajoute a la liste, l'ancienne reste) */
  const MECHE = (d) => { const L = d.cheveux || [], D = [-8.915, 21.874, -30.858], a = (v) => [Math.floor(v), Math.ceil(v)]; for (let i = 0; i < L.length; i += 3) { if (L[i] < -26 || L[i] > 121 || L[i + 1] < -256 || L[i + 1] > -185 || L[i + 2] < 1382 || L[i + 2] > 1535) continue; for (const x of a(L[i] + D[0])) for (const y of a(L[i + 1] + D[1])) for (const z of a(L[i + 2] + D[2])) d.setCheveux.add(cleDe(x, y, z)); } };
  function preparer(d, nom) {
    const ens = (L) => { const s = new Set(); for (let i = 0; i < L.length; i += 3) s.add(cleDe(L[i], L[i + 1], L[i + 2])); return s; };
    d.setCheveux = ens(d.cheveux || []); if (nom === 'craElfeF') MECHE(d); d.fourrure = /^raton/.test(nom);   /* (27/12/2026 : les Roublards n'ont pas de cheveux a rentrer ; leur bandeau et leur fourrure etaient ramenes au meme rayon derriere la tete, le bandeau s'y dechirait) */ d.setProt = ens(d.proteges || []); d.setCornes = ens(d.cornes || []); d.cubesCornes = ens(d.cornes_cubes || []); d.cubesChev = ens(d.cheveux_cubes || []); d.setFrange = ens(d.frange || []);
    const a = (d.penche || 0) * Math.PI / 180; d.cos = Math.cos(a); d.sin = Math.sin(a); return d;
  }
  /* un point du fichier (repere Blender, mm) est-il un cheveu ? (arrondi au mm, les 8 voisins : les flottants ne tombent pas toujours du meme cote) */
  function dans(set, x, y, z) {
    const X = [Math.floor(x), Math.ceil(x)], Y = [Math.floor(y), Math.ceil(y)], Z = [Math.floor(z), Math.ceil(z)];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) if (set.has(cleDe(X[i], Y[j], Z[k]))) return true; return false;
  }
  /* (27/12/2026 : les deux pans du ruban du chapeau de Pepito traversaient le bord et depassaient en rouge au-dessus des oreilles : ces petits morceaux isoles (60 a 90 points,
     derriere le noeud, tout en bas) sont retires, le ruban et son noeud restent) */
  function sansPans(g) {
    if (!g || !g.index || g.userData.sansPans) return; g.userData.sansPans = 1; const P = g.attributes.position, n = P.count, I = g.index.array, par = new Int32Array(n), vu = new Map();
    const r = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }; let bas = 1e9, haut = -1e9, large = 0;
    for (let i = 0; i < n; i++) { const k = P.getX(i).toFixed(4) + ',' + P.getY(i).toFixed(4) + ',' + P.getZ(i).toFixed(4); if (vu.has(k)) par[i] = vu.get(k); else { vu.set(k, i); par[i] = i; } bas = Math.min(bas, P.getY(i)); haut = Math.max(haut, P.getY(i)); large = Math.max(large, P.getX(i)); }
    for (let i = 0; i < I.length; i += 3) { par[r(I[i + 1])] = r(I[i]); par[r(I[i + 2])] = r(I[i]); }
    const C = new Map(); for (let i = 0; i < n; i++) { const k = r(i), c = C.get(k) || { n: 0, x: 1e9, y: 1e9 }; c.n++; c.x = Math.min(c.x, P.getX(i)); c.y = Math.min(c.y, P.getY(i)); C.set(k, c); }
    const J = []; for (let i = 0; i < I.length; i += 3) { const c = C.get(r(I[i])); if (c.n >= 60 && c.n <= 90 && c.x > large * 0.45 && c.y < bas + (haut - bas) * 0.05) continue; J.push(I[i], I[i + 1], I[i + 2]); }
    if (J.length < I.length) g.setIndex(J);
  }
  const corpsDe = (G) => { const L = []; G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && o.name !== 'cape_sq' && !o.userData.estTete && o.geometry.attributes.skinIndex) L.push(o); }); return L; };
  /* la matrice qui amene la geometrie d'un maillage dans le repere du fichier (pose de liaison, y vers le haut) : celle de la liaison, ou rien ; on garde
     celle qui retrouve le plus de points connus */
  function versFichier(o, d) {
    if (o.userData.versFichier) return o.userData.versFichier; const P = o.geometry.attributes.position, v = new T.Vector3(); let mieux = null;
    [o.bindMatrix.clone(), new T.Matrix4()].forEach((M) => { let n = 0, vus = 0; for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i).applyMatrix4(M); vus++;
        if (dans(d.setCheveux, v.x * 1000, -v.z * 1000, v.y * 1000) || dans(d.setProt, v.x * 1000, -v.z * 1000, v.y * 1000)) n++; }
      if (!mieux || n > mieux.n) mieux = { M, n, vus }; });
    return (o.userData.versFichier = mieux);
  }
  /* la geometrie propre a ce perso (les clones du meme modele gardent leurs cheveux) ; les maillages qui la partageaient (contour, pochoir) suivent */
  function geometriePropre(G, o) {
    if (o.userData.geoCoiffe) return; const g0 = o.geometry, p0 = g0.attributes.position, g = g0.clone(); o.geometry = g; o.userData.geoCoiffe = true; o.userData.posOrig = new Float32Array(g.attributes.position.array); o.userData.indexOrig = g.index ? g.index.array.slice() : null;
    G.traverse((x) => { if (x === o || !x.isMesh) return; if (x.geometry === g0) x.geometry = g; else if (x.geometry.attributes.position === p0) x.geometry.setAttribute('position', g.attributes.position); });
  }
  /* les cheveux de chapeau (meme calcul que blender/coiffes-perso.py, fonction rentrer) */
  /* la couleur de la texture sous chaque sommet (11/12/2026 : le perso allege du jeu n'a pas les sommets du fichier ; la frange blanche se reconnait a sa couleur) */
  function blancsDe(o) {
    if (o.userData.blancs !== undefined) return o.userData.blancs; o.userData.blancs = null;
    const map = o.material && o.material.map, img = map && map.image, uv = o.geometry.attributes.uv; if (!img || !uv || !img.width) return null;
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, img.width, img.height).data, out = new Uint8Array(uv.count);
    for (let i = 0; i < uv.count; i++) { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; if (map.flipY) w = 1 - w;
      const k = (Math.min(img.height - 1, Math.floor(w * img.height)) * img.width + Math.min(img.width - 1, Math.floor(u * img.width))) * 4, r = px[k] / 255, g = px[k + 1] / 255, b = px[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      out[i] = (mx > 0.58 && (mx - mn) / Math.max(mx, 1e-4) < 0.17) ? 1 : (mx > 0.8 && (mx - mn) / Math.max(mx, 1e-4) < 0.3 ? 2 : 0); }   /* (2 : clair mais teinte, la criniere beige ; la corne reste sous 0,8) */
    return (o.userData.blancs = out);
  }
  const CRANE = window.CRANE_RENTRE || (window.CRANE_RENTRE = { on: true, r: 0.97, av: -0.15 }), craneRentre = (d) => { try { return CRANE.on && !d.fourrure && compteTest() ? { r: CRANE.r, av: CRANE.av, bas: d.crane.c[2] - d.crane.r[2] * 0.5 } : null; } catch (e) { return null; } };   /* (sur la partie de Mathieu seulement pour l'instant) */
  function rentrer(G, d, C) {
    const cr = d.crane, CY = cr.c[1], CZ = cr.c[2], k = 1 + (C.marge != null ? C.marge : d.marge), RX = cr.r[0] * k, RY = cr.r[1] * k, RZ = cr.r[2] * k, NS = d.secteurs, F = C.fondu != null ? C.fondu : d.fondu, FF = d.force_fondu, piv = d.pivot, c = d.cos, s = d.sin;
    const v = new T.Vector3(); let bouges = 0, cheveux = 0, cornes = 0, frange = 0, peau = 0, diagBL = 'rien'; const CRANE_ = craneRentre(d), rayonC = (z, qy, x, y) => { const sec = Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS, h = Math.max(0, Math.min(1, (z - C.bord[sec] - 0.015) / 0.05)), ar = Math.max(0, Math.min(1, (qy - CRANE_.av) / 0.2)); return 0.85 + (CRANE_.r - 0.85) * (1 - h) * ar; };   /* (le rayon des cheveux plaques : presque a fleur sous le bord du chapeau, plus rentre au-dessus, ou il ne se voit plus) */
    corpsDe(G).forEach((o) => { const vf = versFichier(o, d); if (!vf || vf.n < 20) return; geometriePropre(G, o);
      const P = o.geometry.attributes.position, A = P.array, O = o.userData.posOrig, M = vf.M, Mi = M.clone().invert(); A.set(O); if (o.geometry.index && o.userData.indexOrig) { o.geometry.index.array.set(o.userData.indexOrig); o.geometry.index.needsUpdate = true; } const TETE_RET = ((C.cacher_tete || (C.coupe && C.coupe.length)) && o.geometry.index) ? new Uint8Array(P.count) : null; if (C.coupe && !C.setCoupe) C.setCoupe = (() => { const z = new Set(); for (let q = 0; q < C.coupe.length; q += 3) z.add(cleDe(C.coupe[q], C.coupe[q + 1], C.coupe[q + 2])); return z; })(); const BL = (C.cacher_frange || C.cacher_tete) ? blancsDe(o) : null; const SI = C.cacher_tete ? o.geometry.attributes.skinIndex : null, SW = C.cacher_tete ? o.geometry.attributes.skinWeight : null, OS_T = C.cacher_tete ? o.skeleton.bones.map((b) => /(Head|HeadTop_End)$/.test(b.name)) : null; if (C.cacher_frange) diagBL = BL ? 'texture ' + BL.reduce((a2, b2) => a2 + b2, 0) : ('sans texture ' + !!(o.material && o.material.map) + ' ' + !!(o.material && o.material.map && o.material.map.image)); const cachees = (C.cacher_cornes || (C.cacher_tete && !C.garder_cornes)) ? new Uint8Array(P.count) : null;
      for (let i = 0; i < P.count; i++) { v.set(O[i * 3], O[i * 3 + 1], O[i * 3 + 2]).applyMatrix4(M); const bx = v.x, by = -v.z, bz = v.y;   // (repere Blender : z haut, visage vers -y)
        if (C.cacher_oreilles && d.setOreilles && dans(d.setOreilles, bx * 1000, by * 1000, bz * 1000)) {   /* (27/12/2026 : les oreilles pointues des Cra et des Osamodas percaient le crane du Chafer, la perruque du Dragoeuf et le foulard de Mechecourte : elles se rangent dans la tete) */
          const e = Math.min(1, 0.8 / (Math.sqrt((bx / RX) * (bx / RX) + ((by - CY) / RY) * ((by - CY) / RY) + ((bz - CZ) / RZ) * ((bz - CZ) / RZ)) || 1)); v.set(bx * e, CZ + (bz - CZ) * e, -(CY + (by - CY) * e)).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }
        if (C.pointe && Math.abs(bx) > C.pointe && bz > 1.0 && bz < 1.5 && !dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000) && !dans(d.setCornes, bx * 1000, by * 1000, bz * 1000)) { v.set(Math.sign(bx) * (C.pointe + (Math.abs(bx) - C.pointe) * 0.06), bz, -by).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }   /* (26/12/2026 : le bout des oreilles de l'Osa pointait a travers le tissu de trois coiffes ; il s'aplatit dessous) */
        if (SI) {   /* (12/12/2026, heaume integral de l'Osa homme : « retire les cheveux et les oreilles », Mathieu ; toute la tete (sauf les cornes) est ramassee au centre du crane, sous le heaume) */
          let mx = -1, os = -1; for (let q = 0; q < 4; q++) { const w = SW.array[i * 4 + q]; if (w > mx) { mx = w; os = SI.array[i * 4 + q]; } }
          const corne = C.garder_cornes && !(BL && BL[i]) && (dans(d.setCornes, bx * 1000, by * 1000, bz * 1000) || d.cubesCornes.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))));
          if (corne && C.cornes_echelle && C.cornes_echelle !== 1) {   /* (12/12/2026 : des cornes plus petites sous le heaume, raccourcies vers le crane) */
            const dx = bx, dy2 = by - CY, dz2 = bz - CZ, L = Math.sqrt(dx * dx + dy2 * dy2 + dz2 * dz2) || 1, R0 = cr.r[0], f = C.cornes_echelle;
            const sx = dx / L * R0, sy = CY + dy2 / L * R0, sz = CZ + dz2 / L * R0; v.set(sx + (bx - sx) * f, sz + (bz - sz) * f, -(sy + (by - sy) * f)).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }
          let criniere = false; if (!OS_T[os] && C.criniere_z != null) { const fy = by - piv[1], fz = bz - piv[2], hz = -s * fy + c * fz + piv[2]; criniere = hz > C.criniere_z; }   /* (la criniere du cou qui depasse au-dessus du bas du heaume) */
          if ((OS_T[os] || criniere) && !corne && TETE_RET) { TETE_RET[i] = 1; bouges++; continue; }   /* (12/12/2026 : la tete est retiree par ses triangles, rien ne bouge, plus rien ne s'etire) */
          if ((OS_T[os] || criniere) && !corne) { /* (plaque juste sous le crane, pas au centre : les triangles qui touchent les cornes ne s'etirent plus en eventail) */
            if (C.tete_vers_cou) v.set(0, piv[2] + 0.04, -piv[1]).applyMatrix4(Mi); else { const f = C.tete_echelle != null ? C.tete_echelle : 0; v.set(bx * f, CZ + (bz - CZ) * f, -(CY + (by - CY) * f)).applyMatrix4(Mi); }   /* (tete_vers_cou : ramassee en haut du cou, les triangles du cou restent courts sous le heaume) */ if (cachees) cachees[i] = 1;   /* (tete_echelle : la tete retrecie sur place plutot qu'en un point, les triangles des cornes ne s'etirent pas) */ A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; } if (corne) continue; }
        if (C.cacher_cornes && (dans(d.setCornes, bx * 1000, by * 1000, bz * 1000) || d.cubesCornes.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))))) {   /* (11/12/2026 : sous une coiffe a cornes, les cornes du perso sont ramassees au centre du crane : invisibles) */
          v.set(0, CZ, -CY).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; cachees[i] = 1; bouges++; cornes++; continue; }
        if (C.setCoupe && TETE_RET && C.setCoupe.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100)))) { TETE_RET[i] = 1; bouges++; continue; }   /* (12/12/2026, Mathieu : ce qui ressort a travers la coiffe est retire par ses triangles, la coiffe ne bouge pas) */
        if (d.csFront && !C.anneau && dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000)) {   /* (csFront, 26/12/2026 : la pointe de cheveux du front du nouveau Iop laissait un point ou une tache orange entre les sourcils, sous le bord de la coiffe : devant, elle rentre toute ; ce qui etait le plus loin finit le plus profond : la peau du crane, rentree aussi, reste devant les cheveux) */
          const dy = by - piv[1], dz = bz - piv[2], y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2], qx = bx / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz) * k;   /* (r : par rapport au crane nu, sans la marge de la coiffe, qui change de l'une a l'autre) */
          if (C.front && z < C.front && qy * k < -0.1 && d.setCrane && dans(d.setCrane, bx * 1000, by * 1000, bz * 1000)) continue;   /* (front : une coiffe qui laisse voir le front ; sa peau ne bouge pas, seuls les cheveux rentrent) */
          if (qy * k < (C.front && z > 1.2 ? -0.1 : -0.45) && r > 0.7 && z > C.bord[Math.floor(((Math.atan2(bx, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS] - d.csFront - (Math.abs(bx) < 0.055 ? 0.07 : 0) && (C.haut == null || z < C.haut)) { const e = Math.min(0.8, 0.52 / (r * r * r * r)), ny = CY + qy * e * RY, nz = CZ + qz * e * RZ, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2]; v.set(bx * e, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; } }
        if (C.rentre_tout && !(C.sous_bord && dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000))) {   /* (sous_bord, 27/12/2026 : sous un chapeau a bord large, une meche juste au-dessus du bord ne rentrait qu'a moitie et percait le bord derriere ; les cheveux suivent la regle de la nuque) */ /* (24/12/2026, relecture des coiffes sur les dix persos : des meches que la liste des cheveux ne connaissait pas restaient en place et percaient le devant de la coiffe ; tout ce qui est au-dessus du bord rentre sous elle) */
          const dy = by - piv[1], dz = bz - piv[2], x = bx, y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2], qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz);
          const zb = C.bord[Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS];
          if (z > zb + 0.005 && r < 2.2 && Math.abs(x) < RX * 1.25 && (C.rentre_arriere == null || y > CY + C.rentre_arriere)) { /* (rentre_arriere : l'arriere de la tete seulement, le visage visible par les orbites du Chafer ne bouge pas) */ const f = Math.min(1, (z - zb - 0.005) / 0.03), e = 1 + (Math.min(1, C.rentre_tout / r) - 1) * f, nx = x * e, ny = CY + qy * e * RY, nz = CZ + qz * e * RZ, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2];
            v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; } }
        let estFrange = C.cacher_frange && dans(d.setFrange, bx * 1000, by * 1000, bz * 1000);
        if (!estFrange && BL && BL[i] === 1 && d.yeux != null) { const fy = by - piv[1], fz = bz - piv[2], hz = -s * fy + c * fz + piv[2], hy = c * fy + s * fz + piv[1];
          if (hz > d.yeux + 0.015 && hy < d.crane.c[1] - 0.3 * d.crane.r[1] && Math.abs(bx) < 0.14) estFrange = true; }
        if (estFrange) frange++;
        if (CRANE_ && !estFrange && !dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000)) {   /* (23/12/2026, Mathieu : « cheveux bizarre derriere la tete » ; les cheveux rentres sous le chapeau passaient sous la peau du crane, une bande chauve se voyait sous le bord : la peau de l'arriere du crane rentre avec eux, un peu plus loin ; le visage et les oreilles ne bougent pas) */
          const dy = by - piv[1], dz = bz - piv[2], x = bx, y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2], qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz); if (C.retire_nuque && TETE_RET && qy > 0 && r > 0.8 && Math.abs(x) < RX * 1.15 && z > C.bord[Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS] - C.nuque + 0.02) { TETE_RET[i] = 1; bouges++; continue; }
          const rc = (C.cacher_cheveux ? rayonC(z, qy, x, y) : 0.985) - 0.055; if (z > CRANE_.bas && qy > CRANE_.av && r > rc && r < 1.12) { const e = rc / r, nx = x * e, ny = CY + qy * e * RY, nz = CZ + qz * e * RZ, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2]; v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; peau++; }
          continue; }
        if (!estFrange && !dans(d.setCheveux, bx * 1000, by * 1000, bz * 1000) && !(C.cacher_cheveux && d.cubesChev.has(cleDe(Math.round(bx * 100), Math.round(by * 100), Math.round(bz * 100))))) continue; cheveux++;
        /* repere de la tete (tournee de « penche » autour de x au pivot) */
        const dy = by - piv[1], dz = bz - piv[2], x = bx, y = c * dy + s * dz + piv[1], z = -s * dy + c * dz + piv[2];
        const sec = Math.floor(((Math.atan2(x, -(y - CY)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * NS + 0.5) % NS, zb = C.bord[sec] - (C.nuque && Math.abs(((sec / NS + 0.5) % 1) - 0.5) > 0.27 ? C.nuque : 0), an = C.anneau ? Math.max(0, Math.min(1, (zb + C.anneau + 0.04 - z) / 0.04)) : 1; if (!an) continue; if (C.retire_nuque && TETE_RET && z > zb + 0.02 && y > CY - 0.05) { TETE_RET[i] = 1; bouges++; continue; }
        if (!estFrange && (z <= zb - F || (C.haut != null && z >= C.haut))) continue;
        if (C.cacher_cheveux && C.frange_libre != null && y < CY - C.frange_libre * RY) continue;   /* (11/12/2026 : la frange de l'Osa homme, a moitie rentree, lui tachait le front : elle reste entiere) */
        if (C.cacher_cheveux) {   /* (11/12/2026, Osa homme sous le Craqueleur : sa criniere ne tient pas sous un casque a sa taille ; les cheveux sous le casque sont plaques DANS le crane, au plus pres (pas au centre : les triangles voisins s'etiraient en longues trainees)) */
          const qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.max(1e-4, Math.sqrt(qx * qx + qy * qy + qz * qz)), e = Math.min(1, (C.serre ? Math.min(C.serre, 0.85) : CRANE_ ? rayonC(z, qy, x, y) : 0.85) / r), f = (z > zb || estFrange) ? 1 : Math.pow((z - (zb - F)) / F, 2);
          const nx = x + (qx * e * RX - x) * f, ny = y + (CY + qy * e * RY - y) * f, nz = z + (CZ + qz * e * RZ - z) * f, ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2];
          v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; continue; }
        const qx = x / RX, qy = (y - CY) / RY, qz = (z - CZ) / RZ, r = Math.sqrt(qx * qx + qy * qy + qz * qz); const lim = C.serre || 0.985; if (r <= lim) continue;
        const e = lim / r, f = an * (z > zb ? 1 : FF * Math.pow((z - (zb - F)) / F, 2)), nx = x + (qx * e * RX - x) * f, ny = y + (CY + qy * e * RY - y) * f, nz = z + (CZ + qz * e * RZ - z) * f;
        /* retour : repere du fichier, puis geometrie */
        const ey = ny - piv[1], ez = nz - piv[2], wy = c * ey - s * ez + piv[1], wz = s * ey + c * ez + piv[2];
        v.set(nx, wz, -wy).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; }
      if (TETE_RET) { const ix = o.geometry.index.array; for (let t3 = 0; t3 < ix.length; t3 += 3) if (TETE_RET[ix[t3]] || TETE_RET[ix[t3 + 1]] || TETE_RET[ix[t3 + 2]]) { ix[t3 + 1] = ix[t3]; ix[t3 + 2] = ix[t3]; } o.geometry.index.needsUpdate = true; }
      if (cachees) {   /* (un triangle a moitie ramasse s'etire jusqu'au centre du crane et ressort en paillettes : on le ramasse en entier) */
        const ix = o.geometry.index ? o.geometry.index.array : null, nT = ix ? ix.length : P.count, w = new T.Vector3().set(0, CZ, -CY).applyMatrix4(Mi);
        for (let t3 = 0; t3 < nT; t3 += 3) { const a0 = ix ? ix[t3] : t3, a1 = ix ? ix[t3 + 1] : t3 + 1, a2 = ix ? ix[t3 + 2] : t3 + 2;
          if (!(cachees[a0] === 1 || cachees[a1] === 1 || cachees[a2] === 1)) continue;   /* (13/12/2026 : seulement les triangles qui touchent un sommet cache au depart ; avec « cachees[q] = 2 » compte comme cache, sur un maillage indexe le ramassage gagnait de proche en proche et avalait tout le visage de la ratonne) */ [a0, a1, a2].forEach((q) => { if (cachees[q]) return; A[q * 3] = w.x; A[q * 3 + 1] = w.y; A[q * 3 + 2] = w.z; cachees[q] = 2; }); } }
      P.needsUpdate = true; });
    return { cheveux, bouges, cornes, frange, peau, diagBL, nbCornes: d.setCornes ? d.setCornes.size : -1, cacher: !!C.cacher_cornes };
  }
  /* LES CHEVEUX SOUS LA COIFFE, PERSOS REFAITS (27/12/2026, « la coiffe retire une partie des cheveux devant, sur les cotes, derriere, je veux que ce soit clean », Mathieu).
     L'ancienne regle (rentrer) plaquait les cheveux sur un crane theorique : au ras du bord, les meches passaient sous la peau (Iop chauve sous la laine du Bouftou). Ici on lit la VRAIE coiffe :
     autour du crane, jusqu'ou va sa surface interieure. Le repere est une capsule : au-dessus du centre du crane, la distance au centre par azimut et elevation ; au-dessous, la distance a l'axe
     par azimut et hauteur (sinon une queue de cheval serait tiree vers le haut, sous le casque, au lieu d'etre plaquee). Un cheveu qui depasse rentre juste dessous, un cheveu qui sort sous le bord
     garde sa place, ecarte peu a peu (GARDE.pente en metres par radian, GARDE.pied en metres par metre). Toute l'epaisseur d'une meche se resserre dans l'ordre : rien n'est dechiquete ni sous la peau. */
  const GARDE = window.CHEVEUX_SOUS || (window.CHEVEUX_SOUS = { on: true, na: 128, nh: 32, nb: 45, pas: 0.01, jeu: 0.006, fond: 0.026, serre: 0.012, pente: 1.1, pied: 1, chute: 0.9, tombe: 0.08, dos: 0.055, dome: 0.10, front: 0.028 }), GN = GARDE.nh + GARDE.nb, GT = GARDE.na * GN;
  const V8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], voisine = (i, k) => { const e = Math.floor(i / GARDE.na) + V8[k][1]; return e < 0 || e >= GN ? -1 : e * GARDE.na + (i % GARDE.na + V8[k][0] + GARDE.na) % GARDE.na; };
  const rho = (x, y, z) => Math.sqrt(x * x + y * y + (z > 0 ? z * z : 0)) || 1e-6, ligne = (x, y, z) => GARDE.nb + (z > 0 ? Math.asin(z / rho(x, y, z)) / (Math.PI / 2) * GARDE.nh : z / GARDE.pas), azimut = (x, y) => (Math.atan2(x, -y) / (2 * Math.PI) + 1) * GARDE.na;
  const caseDe = (x, y, z) => (Math.floor(azimut(x, y)) % GARDE.na) + GARDE.na * Math.max(0, Math.min(GN - 1, Math.floor(ligne(x, y, z))));
  const lireCarte = (A, x, y, z) => { const fa = azimut(x, y) - 0.5, fe = Math.max(0, Math.min(GN - 1.001, ligne(x, y, z) - 0.5)), a1 = Math.floor(fa), e1 = Math.floor(fe), u = fa - a1, w = fe - e1, q = (i, j) => A[Math.min(GN - 1, e1 + j) * GARDE.na + ((a1 + i) % GARDE.na + GARDE.na) % GARDE.na]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w; };
  /* la distance du crane dans la meme direction (dessous, il se resserre jusqu'au cou) */
  const auCrane = (cr, x, y, z) => { const q = Math.sqrt((x / cr.r[0]) ** 2 + (y / cr.r[1]) ** 2 + (z > 0 ? (z / cr.r[2]) ** 2 : 0)) || 1e-6; return rho(x, y, z) / q * (z > 0 ? 1 : Math.max(0.5, Math.sqrt(Math.max(0, 1 - (z / cr.r[2]) ** 2)))); };
  function carteCoiffe(d, objet, pre, cle, ferme) {
    const NA = GARDE.na, L = new Float32Array(GT).fill(9), cr = d.crane, CY = cr.c[1], CZ = cr.c[2], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), M = new T.Matrix4(), inv = pre.clone().invert();
    const poser = (x, y, z) => { if (z < -GARDE.nb * GARDE.pas) return; const r = rho(x, y, z); if (r < (ferme ? 0.35 : 0.93) * auCrane(cr, x, y, z) || (z <= 0 && r < (ferme ? 0.35 : 0.6) * cr.r[0])) return; const i = caseDe(x, y, z); if (r < L[i]) L[i] = r; };   /* (un fond de coiffe qui coupe le crane ne compte pas) */
    objet.traverse((k) => { if (!k.isMesh || k.userData.horsCarte) return; const P = k.geometry.attributes.position, I = k.geometry.index ? k.geometry.index.array : null, n = I ? I.length : P.count; M.copy(k.matrix); for (let q = k; q !== objet; q = q.parent) M.premultiply(q.parent.matrix); M.premultiply(inv);
      for (let t = 0; t < n; t += 3) { [a, b, c].forEach((v, q) => { v.fromBufferAttribute(P, I ? I[t + q] : t + q).applyMatrix4(M); v.set(v.x, -v.z - CY, v.y - CZ); });
        const m = Math.max(1, Math.min(40, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.006))); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, w = j / m, o = 1 - u - w; poser(a.x * o + b.x * u + c.x * w, a.y * o + b.y * u + c.y * w, a.z * o + b.z * u + c.z * w); } } });
    const pris = new Uint8Array(GT); for (let i = 0; i < GT; i++) pris[i] = L[i] < 9 ? 1 : 0;
    /* les petits jours de la coiffe se bouchent (entre la fourrure et le metal du casque des Bworks) ; puis, a combien de cases du bord est-on : au fond, les cheveux rentrent plus */
    for (let tour = 0; tour < 4; tour++) { const N = []; for (let i = 0; i < GT; i++) if (!pris[i]) { let n = 0, m = 0, s = 0; for (let k = 0; k < 8; k++) { const j = voisine(i, k); if (j < 0) n++; else if (pris[j]) { n++; s++; m += L[j]; } } if (n >= 5 && s) N.push([i, m / s]); } N.forEach(([i, m]) => { pris[i] = 1; L[i] = m; }); }
    /* une ouverture au milieu de la coiffe (la gueule du casque de Crocabulia, une orbite) : les cheveux y restent a la profondeur de ses bords au lieu d'en sortir */
    for (let x = 0; x < NA; x++) { let av = -1; for (let e = 0; e < GN; e++) { const i = e * NA + x; if (!pris[i]) continue; if (av >= 0) for (let f = av + 1; f < e; f++) { const w = (f - av) / (e - av); pris[f * NA + x] = 2; L[f * NA + x] = L[av * NA + x] * (1 - w) + L[i] * w; } av = e; } }
    const prof = new Float32Array(GT).fill(6); for (let i = 0; i < GT; i++) if (!pris[i]) prof[i] = 0; for (let tour = 1; tour <= 5; tour++) { const N = []; for (let i = 0; i < GT; i++) if (prof[i] === 6) for (let k = 0; k < 8; k++) { const j = voisine(i, k); if (j >= 0 && prof[j] < 6) { N.push(i); break; } } N.forEach((i) => { prof[i] = tour; }); }
    /* la limite s'ouvre en s'eloignant du bord ; au-dessus d'une couronne ouverte elle s'ouvre peu : un dome de cheveux, pas une touffe qui noie les flammes */
    const ouverte = /^(appflammes|leg-craq|apptofu)$/.test(cle), pE = Math.PI / 2 / GARDE.nh, pA = 2 * Math.PI / NA, pasA = (e) => pA * GARDE.pente * (e < GARDE.nb ? 1 : Math.max(0.12, Math.cos((e - GARDE.nb + 0.5) * pE))), pasE = (e) => (e < GARDE.nb ? GARDE.pas * GARDE.pied * (1 + 1.6 * Math.max(0, 1 - (GARDE.nb - e) * GARDE.pas / 0.12)) : pE * GARDE.pente);   /* (sous une coiffe haute, le bord est loin de la nuque : les cheveux reprennent vite leur place) */
    for (let tour = 0; tour < 3; tour++) for (const s of [1, -1]) for (let e0 = 0; e0 < GN; e0++) for (let a0 = 0; a0 < NA * 2; a0++) { const e = s > 0 ? e0 : GN - 1 - e0, x = s > 0 ? a0 % NA : NA - 1 - a0 % NA, i = e * NA + x, h = pasA(e);
      let m = Math.min(L[i], L[e * NA + (x + 1) % NA] + h, L[e * NA + (x + NA - 1) % NA] + h); if (e > 0) m = Math.min(m, L[i - NA] + (ouverte && e >= GARDE.nb ? pE * (d.dome || GARDE.dome) : pasE(e))); if (e < GN - 1) m = Math.min(m, L[i + NA] + pasE(e)); L[i] = m; }
    /* la meme limite, adoucie (la plus petite des voisines, puis une moyenne) : les meches la suivent d'un bloc */
    const LS = new Float32Array(GT); for (let i = 0; i < GT; i++) LS[i] = L[i] - GARDE.jeu - (GARDE.fond - GARDE.jeu) * Math.min(1, Math.max(0, prof[i] - 1) / 4);
    let LD = LS; for (let t = 0; t < 4; t++) { const B = new Float32Array(GT); for (let i = 0; i < GT; i++) { let m = LD[i], n = 1; for (let k = 0; k < 8; k++) { const j = voisine(i, k); if (j < 0) continue; if (!t) m = Math.min(m, LD[j]); else { m += LD[j]; n++; } } B[i] = m / n; } LD = B; }
    const lim = (x, y, z) => { const fa = Math.floor(azimut(x, y) - 0.5), fe = Math.max(0, Math.min(GN - 2, Math.floor(ligne(x, y, z) - 0.5))); let m = 9; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) m = Math.min(m, LS[(fe + j) * NA + ((fa + i) % NA + NA) % NA]); return m; };
    /* le bas de la coiffe au milieu du front (hauteur, repere Blender) */
    let bas = null; for (let e = GARDE.nb - Math.round(0.6 * cr.r[2] / GARDE.pas); e < GN && bas == null; e++) { let n = 0; for (const x of [NA - 3, NA - 2, NA - 1, 0, 1, 2]) n += pris[e * NA + x]; if (n >= 4) bas = CZ + (e < GARDE.nb ? (e + 0.5 - GARDE.nb) * GARDE.pas : Math.sin((e - GARDE.nb + 0.5) * pE) * L[e * NA]); }
    const couvert = (x, y, z) => { const fa = Math.floor(azimut(x, y) - 0.5), fe = Math.max(0, Math.min(GN - 2, Math.floor(ligne(x, y, z) - 0.5))); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (pris[(fe + j) * NA + ((fa + i) % NA + NA) % NA]) return true; return false; };
    return { lim, doux: (x, y, z) => lireCarte(LD, x, y, z), bas, couvert };
  }
  const etaler = (R, max, tours) => { for (let t = 0; t < tours; t++) { const B = R.slice(); for (let i = 0; i < GT; i++) { let m = R[i], n = m > 0 ? 1 : 0; for (let k = 0; k < 8; k++) { const j = voisine(i, k); if (j < 0 || !R[j]) continue; if (t < max) m = Math.max(m, R[j]); else { m += R[j]; n++; } } B[i] = t < max ? m : n ? m / n : 0; } R = B; } return R; };
  /* une meche : ou va ce point, ou null s'il garde sa place (loin : jusqu'ou vont les cheveux ; auPeau : la peau dessous) */
  const allonger = (X, Y, Z, r1, r0) => { const e = r1 / r0; return [X * e, Y * e, Z > 0 ? Z * e : Z]; };
  function meche(carte, loin, auPeau, cr, x, y, z, r) { const poser = allonger;
    const libre = (X, Y, Z, l) => (carte.couvert(X, Y, Z) ? l : Math.max(l, Math.min(auPeau(X, Y, Z), 0.24) + GARDE.dos)), l = libre(x, y, z, carte.doux(x, y, z)), R = Math.max(r, lireCarte(loin, x, y, z)); if (R <= l) return null;
    /* toute l'epaisseur se resserre entre le crane et la coiffe ; ce qui depassait loin derriere tombe d'autant et ressort dessous, a la surface du crane, jamais dedans */
    const b = Math.min(auPeau(x, y, z), l - GARDE.serre), t = r > b ? (r - b) / (R - b) : 0, w = GARDE.chute * Math.max(0, Math.min(1, (y / cr.r[1] + 0.05) / 0.35)) * t * t; let [X, Y, Z] = poser(x, y, z, r > b ? b + t * (l - b) : r, r); const r2 = rho(X, Y, Z), D = Math.min(GARDE.tombe, R - l) * w; if (D > 0.002) { let f = 1; while (f > 0.05 && auPeau(X, Y, Z - D * f) > r2 + 0.004) f -= 0.1; Z -= D * Math.max(0, f); }   /* (elle se pose sur l'epaule au lieu d'y entrer) */
    const r2b = rho(X, Y, Z), l2 = libre(X, Y, Z, carte.doux(X, Y, Z)), m = l2 - 0.012, b2 = Math.min(auPeau(X, Y, Z), l2 - GARDE.serre); let r3 = Math.max(r2b > m ? m + 0.012 * (1 - Math.exp(-(r2b - m) / 0.012)) : r2b, r > b ? b2 + t * Math.min(l2 - b2, 0.035) : 0); if (r3 > r) r3 = Math.max(r2b, r); [X, Y, Z] = poser(X, Y, Z, r3, r2b);
    const l3 = libre(X, Y, Z, carte.lim(X, Y, Z) + 0.003); r3 = rho(X, Y, Z); if (r3 > l3) [X, Y, Z] = poser(X, Y, Z, l3, r3);
    return [X, Y, Z]; }
  function garder(G, d, C, objet, pre, cle) {
    const carte = carteCoiffe(d, objet, pre, cle, !!C.cacher_tete), cr = d.crane, CY = cr.c[1], CZ = cr.c[2], v = new T.Vector3(); let bouges = 0, cheveux = 0, cornes = 0;
    corpsDe(G).forEach((o) => { const vf = versFichier(o, d); if (!vf || vf.n < 20) return; geometriePropre(G, o); const P = o.geometry.attributes.position, A = P.array, O = o.userData.posOrig, M = vf.M, Mi = M.clone().invert(); A.set(O); if (o.geometry.index && o.userData.indexOrig) { o.geometry.index.array.set(o.userData.indexOrig); o.geometry.index.needsUpdate = true; }
      const lire = (i) => v.set(O[i * 3], O[i * 3 + 1], O[i * 3 + 2]).applyMatrix4(M);
      if (!o.userData.sorte) { const S = o.userData.sorte = new Uint8Array(P.count), R0_ = new Float32Array(GT), Q0 = new Float32Array(GT);   /* (1 cheveu, 2 corne, 3 oreille, 4 le reste ; et jusqu'ou vont les cheveux dans chaque direction ; une fois par perso) */
        for (let i = 0; i < P.count; i++) { lire(i); const x = v.x * 1000, y = -v.z * 1000, z = v.y * 1000; S[i] = v.y < CZ - GARDE.nb * GARDE.pas ? 0 : dans(d.setCheveux, x, y, z) ? 1 : dans(d.setCornes, x, y, z) ? 2 : d.setOreilles && dans(d.setOreilles, x, y, z) ? 3 : 4; if (S[i] === 1) { const X = v.x, Y = -v.z - CY, Z = v.y - CZ, k = caseDe(X, Y, Z), r = rho(X, Y, Z); if (r > R0_[k]) R0_[k] = r; } else if (S[i] === 4) { const X = v.x, Y = -v.z - CY, Z = v.y - CZ; if (Z > -0.5 * cr.r[2] && Math.sqrt((X / cr.r[0]) ** 2 + (Y / cr.r[1]) ** 2 + (Z / cr.r[2]) ** 2) > 1.12) continue; const k = caseDe(X, Y, Z), r = rho(X, Y, Z); if (r > Q0[k]) Q0[k] = r; } }
        o.userData.loin = etaler(R0_, 2, 6); o.userData.pres = etaler(Q0, 1, 2); }   /* (pres : la peau, crane, nuque et dos, sous les cheveux) */
      const S = o.userData.sorte, loin = o.userData.loin, pres = o.userData.pres, auPeau = (x, y, z) => { const p = lireCarte(pres, x, y, z); return p > 0.02 ? p + 0.003 : auCrane(cr, x, y, z); }, cachees = C.cacher_cornes || C.cacher_tete ? new Uint8Array(P.count) : null, ecrire = (i, x, y, z) => { v.set(x, z + CZ, -(y + CY)).applyMatrix4(Mi); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; bouges++; };
      const SI = C.cacher_tete && o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight, OS = SI ? o.skeleton.bones.map((b) => /(Head|HeadTop_End)$/.test(b.name)) : null, enTete = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (OS[SI.array[i * SI.itemSize + k]]) w += SW.getComponent ? SW.getComponent(i, k) : SW.array[i * 4 + k] / (SW.normalized ? 255 : 1); return w > 0.5; };
      /* la pointe de cheveux du front : ce qui en reste sous le bord est trop petit pour se lire comme des cheveux (une tache entre les sourcils) : elle rentre toute */
      let pointe = 9; if (carte.bas != null) for (let i = 0; i < P.count; i++) if (S[i] === 1) { lire(i); if (Math.abs(v.x) < 0.03 && -v.z < CY - 0.5 * cr.r[1]) pointe = Math.min(pointe, v.y); } const courte = carte.bas != null && carte.bas - pointe < GARDE.front;
      for (let i = 0; i < P.count; i++) { const s = S[i]; if (!s) continue; lire(i); const x = v.x, y = -v.z - CY, z = v.y - CZ, r = rho(x, y, z);
        if (s !== 1 && SI) { if (enTete(i)) { ecrire(i, 0, 0, 0); cachees[i] = 1; } continue; }   /* (heaume ferme : la tete entiere rentre, les cheveux ressortent dessous) */
        if (s === 2) { if (cachees) { ecrire(i, 0, 0, 0); cachees[i] = 1; cornes++; } continue; }
        if (s === 3) { if (C.cacher_oreilles) { const e = Math.min(1, 0.8 / Math.sqrt((x / cr.r[0]) ** 2 + (y / cr.r[1]) ** 2 + (z / cr.r[2]) ** 2)); ecrire(i, x * e, y * e, z * e); } continue; }
        const poser = allonger;
        if (s === 1) { cheveux++; if (SI && z > 0) { ecrire(i, 0, 0, 0); cachees[i] = 1; continue; }
          if (courte && y < -0.45 * cr.r[1] && Math.abs(x) < 0.045 && r < 1.5 * cr.r[1]) { const e = 0.8 * Math.min(1, cr.r[1] / r); ecrire(i, x * e, y * e, z * e); continue; }
          const q1 = meche(carte, loin, auPeau, cr, x, y, z, r); if (q1) ecrire(i, ...q1); continue; }
        const q = Math.sqrt((x / cr.r[0]) ** 2 + (y / cr.r[1]) ** 2 + (z / cr.r[2]) ** 2); if (q > 1.15 || q < 0.7 || z < -0.5 * cr.r[2]) continue; const R = lireCarte(loin, x, y, z), serres = R > carte.doux(x, y, z) && R > r + 0.01, visage = y < 0.1 * cr.r[1]; if (visage && !(serres && z > 0.45 * cr.r[2])) continue;   /* (le visage ne bouge pas) */
        const l = visage ? 9 : Math.min(carte.lim(x, y, z), carte.doux(x, y, z)) - GARDE.serre - 0.003, k = serres ? Math.min(l, r - 0.007) : l;   /* (sous des cheveux resserres, le crane s'efface de quelques millimetres) */
        if (r > k) ecrire(i, ...poser(x, y, z, k, r)); }
      if (cachees) { const ix = o.geometry.index ? o.geometry.index.array : null, nT = ix ? ix.length : P.count, w = new T.Vector3(0, CZ, -CY).applyMatrix4(Mi); for (let t = 0; t < nT; t += 3) { const T3 = [0, 1, 2].map((q) => (ix ? ix[t + q] : t + q)); if (T3.some((q) => cachees[q] === 1)) T3.forEach((q) => { if (!cachees[q]) { A[q * 3] = w.x; A[q * 3 + 1] = w.y; A[q * 3 + 2] = w.z; cachees[q] = 2; } }); } }
      P.needsUpdate = true; });
    return { cheveux, bouges, cornes, frange: 0, diagBL: '', nbCornes: d.setCornes ? d.setCornes.size : -1, cacher: !!C.cacher_cornes };
  }
  /* UNE CHEVELURE A PART (l'Enutrof, elle et lui : ses cheveux sont une piece rigide sur la tete, que le jeu cachait des qu'une coiffe arrivait : elle devenait chauve). Meme regle, sur la piece :
     cheveux, objet : poses dans l'os de la tete ; pre : l'inverse de liaison de cet os ; peau : le corps en pose de liaison. sousCoiffe(..., null) rend la chevelure entiere. */
  function sousCoiffe(cheveux, peau, crane, objet, pre, cle) {
    const L = []; cheveux.traverse((k) => { if (k.isMesh && k.visible) L.push(k); }); const CY = crane.c[1], CZ = crane.c[2], v = new T.Vector3(), inv = pre.clone().invert(); cheveux.updateMatrix();
    L.forEach((k) => { if (!k.userData.posEntiere) { k.geometry = k.geometry.clone(); k.userData.posEntiere = k.geometry.attributes.position.array.slice(); } k.geometry.attributes.position.array.set(k.userData.posEntiere); k.geometry.attributes.position.needsUpdate = true; }); if (!objet) return 0;
    const U = cheveux.userData, mats = L.map((k) => { const M = k.matrix.clone(); if (k !== cheveux) for (let q = k; q !== cheveux; q = q.parent) M.premultiply(q.parent.matrix); return M.premultiply(inv); });
    if (!U.loin) { const R0 = new Float32Array(GT), Q0 = new Float32Array(GT), P = peau.geometry.attributes.position, dansCarte = (A) => { const X = v.x, Y = -v.z - CY, Z = v.y - CZ; if (Z < -GARDE.nb * GARDE.pas) return; if (A === Q0 && Z > -0.5 * crane.r[2] && Math.sqrt((X / crane.r[0]) ** 2 + (Y / crane.r[1]) ** 2 + (Z / crane.r[2]) ** 2) > 1.12) return; const k = caseDe(X, Y, Z), r = rho(X, Y, Z); if (r > A[k]) A[k] = r; };
      L.forEach((k, n) => { const A = k.userData.posEntiere; for (let i = 0; i < A.length; i += 3) { v.set(A[i], A[i + 1], A[i + 2]).applyMatrix4(mats[n]); dansCarte(R0); } }); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(peau.bindMatrix); dansCarte(Q0); } U.loin = etaler(R0, 2, 6); U.pres = etaler(Q0, 1, 2); }
    objet.updateMatrix(); objet.traverse((k) => k.updateMatrix()); const carte = carteCoiffe({ crane, dome: 0.35 }, objet, pre, cle, false), auPeau = (x, y, z) => { const p = lireCarte(U.pres, x, y, z); return p > 0.02 ? p + 0.003 : auCrane(crane, x, y, z); }; let n = 0;
    L.forEach((k, m) => { const A = k.geometry.attributes.position.array, O = k.userData.posEntiere, Mi = mats[m].clone().invert(); for (let i = 0; i < A.length; i += 3) { v.set(O[i], O[i + 1], O[i + 2]).applyMatrix4(mats[m]); const x = v.x, y = -v.z - CY, z = v.y - CZ, q = meche(carte, U.loin, auPeau, crane, x, y, z, rho(x, y, z)); if (!q) continue; v.set(q[0], q[2] + CZ, -(q[1] + CY)).applyMatrix4(Mi); A[i] = v.x; A[i + 1] = v.y; A[i + 2] = v.z; n++; } });
    return n; }
  /* LES OBJETS DU DOS SOUS LA COIFFE (08/12/2026, la garde et la poignee de l'epee du Iop traversaient l'arriere du crane du Chafer) : comme avec une
     cape, l'objet change de place ; Blender l'a calculee pour chaque coiffe (json, coiffes[cle].dos : une matrice 4 x 4 par objet, dans son repere propre,
     colonnes d'abord), elle s'applique par-dessus sa place du moment (celle d'une cape comprise). La cape retire ce deplacement avant de poser le sien,
     puis le redemande (dosRetirer, dosPoser). */
  function dosRetirer(G) { (G.userData.dosCoiffe || []).forEach(([o, p, q, s]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }); G.userData.dosCoiffe = null; }
  function dosPoser(G) {
    dosRetirer(G); const h = G.userData.coiffeSq; if (!h || !h.dos) return; const L = [];
    Object.keys(h.dos).forEach((nom) => { const o = G.getObjectByName(nom); if (!o || !Array.isArray(h.dos[nom]) || h.dos[nom].length !== 16) return;
      L.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
      const M = new T.Matrix4().compose(o.position, o.quaternion, o.scale).multiply(new T.Matrix4().fromArray(h.dos[nom])); M.decompose(o.position, o.quaternion, o.scale);
      if (surSaPartie() && window.DOS_ECART !== 1) { const q1 = L[L.length - 1], k = window.DOS_ECART || 0.05; o.position.lerpVectors(q1[1], o.position.clone(), k); o.quaternion.copy(q1[2].clone().slerp(o.quaternion.clone(), k)); } });   /* (23/12/2026 : le carquois du Cra sous le Bouftou colore partait trop loin du dos, il avait l'air decroche : la moitie de l'ecart suffit) */
    G.userData.dosCoiffe = L; G.userData.ressorts = null;   /* (les ressorts de la cape relisent la place des objets du dos) */
  }
  /* le modele plein du perso (et de son contour), si la version legere des petits appareils avait pris sa place (24/12/2026, 29zzzx-fluide.js) */
  const plein = (G) => { if (typeof FLUIDE !== 'undefined' && FLUIDE.reprendre) G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'cape_sq' && !o.userData.estTete) FLUIDE.reprendre(o); }); };
  function retirer(G) {
    plein(G);
    dosRetirer(G);
    const h = G.userData.coiffeSq; if (h) { if (h.objet.parent) h.objet.parent.remove(h.objet); G.userData.coiffeSq = null; }
    corpsDe(G).forEach((o) => { if (o.userData.posOrig) { o.geometry.attributes.position.array.set(o.userData.posOrig); o.geometry.attributes.position.needsUpdate = true; } if (o.userData.indexOrig && o.geometry.index) { o.geometry.index.array.set(o.userData.indexOrig); o.geometry.index.needsUpdate = true; } });
  }
  /* LAINE PLUS BLANCHE (12/12/2026, « la coiffe Bouftou, on peut rendre la laine plus blanche ? », Mathieu) : dans la texture de la coiffe, les tons
     beiges peu satures (la laine) glissent vers un blanc creme, l'ombre gardee ; les cornes bleues et les traits sombres ne bougent pas. Une fois par
     texture (elle sert a tous les persos). BLANCHIR[cle] : de 0 (rien) a 1 (blanc). */
  const BLANCHIR = window.BLANCHIR_COIFFES || (window.BLANCHIR_COIFFES = { bouftou: 0.38 });
  function blanchir(map, k) {
    const img = map.image; if (!img || !img.width || (map.userData && map.userData.blanchi === k)) return;
    const src = (map.userData && map.userData.imgOrig) || img; map.userData = map.userData || {}; map.userData.imgOrig = src;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
      if (r < b || sat > 0.45 || mx < 70) continue; /* (les cornes bleues, les couleurs franches et les traits sombres restent) */
      const l = 0.299 * r + 0.587 * g + 0.114 * b, w = Math.min(255, l * 1.12 + 38), f = k * Math.min(1, (mx - 70) / 50);
      d[i] = r + (w - r) * f; d[i + 1] = g + (w - g) * f; d[i + 2] = b + (w * 0.97 - b) * f; }
    x.putImageData(D, 0, 0); map.image = c; map.userData.blanchi = k; map.needsUpdate = true;
  }
  /* CASQUE DU CRAQUELEUR AU GRIS DE SA CAPE (13/12/2026, « le casque Craqueleur il est pas de la bonne couleur, tu peux changer la couleur fonce pour la mettre
     dans la meme couleur que le gris de la cape ? pour voir », Mathieu) : le bleu nuit de la texture (pixels sombres, sous TEINTE.seuil) passe dans le gris
     pierre de la cape Craqueleur (a_craqueleur #9C968E, clair d_craqueleur #BEB8AE), l'ombre et les fissures gardees ; les cristaux turquoise (clairs) ne
     bougent pas ; la calotte unie (#343F48) prend le gris. Une fois par texture. Par modele (le heaume de l'Osa homme, v2craqheaume, n'est pas touche). */
  const TEINTE = window.TEINTE_COIFFES || (window.TEINTE_COIFFES = { v2craqueleur: { gris: '#9c968e', clair: '#beb8ae', seuil: 85 }, v2porsalu: { peau: '#eea17f', de: '#e8cd9b', essai: true } });   /* (v2porsalu : 23/12/2026, « la coiffe du Dragon Cochon a pas la meme couleur rose que sa cape de panoplie », Mathieu : la peau creme passe au rose de la cape (matiere « rose » d'equipements-cochon), le foulard violet, les cornes, le groin et les yeux ne bougent pas ; essai : sur sa partie seulement) */
  function teinter(map, t) {
    const img = map.image; if (!img || !img.width || (map.userData && map.userData.teinte === t)) return;
    const src = (map.userData && map.userData.imgOrig) || img; map.userData = map.userData || {}; map.userData.imgOrig = src;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
    if (t.peau) { const p = new T.Color(t.peau), q = new T.Color(t.de), fr = p.r / q.r, fv = p.g / q.g, fb = p.b / q.b; for (let i = 0; i < d.length; i += 4) { const w = Math.max(0, Math.min(1, (d[i + 1] - d[i + 2] - 14) / 18)); if (!w) continue; d[i] *= 1 + (fr - 1) * w; d[i + 1] *= 1 + (fv - 1) * w; d[i + 2] *= 1 + (fb - 1) * w; } x.putImageData(D, 0, 0); map.image = c; map.userData.teinte = t; map.needsUpdate = true; return; }   /* (la peau : tout ce qui est creme) */
    const g = new T.Color(t.gris), cl = new T.Color(t.clair);
    for (let i = 0; i < d.length; i += 4) { const r = d[i], v = d[i + 1], b = d[i + 2], mx = Math.max(r, v, b);
      if (v - r > 45 && b - v < 12) continue;   /* (le turquoise des cristaux, ombres comprises) */
      if (mx >= t.seuil && !(b - v >= 10 && v < 120 && mx < 140)) continue;   /* (au-dessus du seuil, seuls les reflets bleu nuit passent au gris) */
      const f = 0.55 + 0.9 * Math.min(mx, 110) / t.seuil, h = Math.max(0, f - 1);   /* (f : 0,55 dans les fissures noires, 1 pour le bleu nuit courant, au-dela vers le clair) */
      const base = Math.min(f, 1); d[i] = 255 * (g.r * base + (cl.r - g.r) * h * 2.2); d[i + 1] = 255 * (g.g * base + (cl.g - g.g) * h * 2.2); d[i + 2] = 255 * (g.b * base + (cl.b - g.b) * h * 2.2); }
    x.putImageData(D, 0, 0); map.image = c; map.userData.teinte = t; map.needsUpdate = true;
  }
  async function porter(G, nomPerso, cle, R) {
    retirer(G); if (!cle) return null;
    const tr = await trouver(nomPerso, cle); if (!tr) return { absente: cle }; const { sc, d, src, C } = tr, teinte = TEINTE[tr.k] && (!TEINTE[tr.k].essai || surSaPartie()) ? TEINTE[tr.k] : null;
    const corps = corpsDe(G); if (!corps.length) return { absente: 'corps' };
    const o = corps[0], iT = o.skeleton.bones.findIndex((b) => /Head$/.test(b.name)); if (iT < 0) return { absente: 'os de la tete' };
    const vf = versFichier(o, d); R = R || R0;
    /* la coiffe, rigide sous l'os de la tete : ses points sont dans le repere du fichier (pose de liaison) */
    const objet = new T.Group(); objet.name = 'coiffe_sq'; objet.matrixAutoUpdate = false;
    objet.matrix.copy(o.skeleton.boneInverses[iT]).multiply(o.bindMatrix).multiply(vf.M.clone().invert()); if (C.pose) objet.matrix.multiply(new T.Matrix4().makeTranslation(C.pose[0], C.pose[1], C.pose[2])); if (d.csPlace) objet.matrix.multiply(d.csPlace); if (C.csEch) { const e = C.csEch, h = C.csPied; objet.matrix.multiply(new T.Matrix4().makeTranslation(0, h + (e[3] || 0), -(e[4] || 0))).multiply(new T.Matrix4().makeRotationX((e[5] || 0) * Math.PI / 180)).multiply(new T.Matrix4().makeScale(e[0], e[1], e[2])).multiply(new T.Matrix4().makeTranslation(0, -h, 0)); }   /* (csPlace : la coiffe remise a la taille et a la place d'une tete refaite, csTete, 29zzzzq) */
    src.updateMatrixWorld(true); let morceaux = 0; if (cle === 'apppepito') src.traverse((m) => { if (m.isMesh) sansPans(m.geometry); });
    src.traverse((m) => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
      const faits = mats.map((m0) => { const map = m0.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; if (BLANCHIR[cle]) blanchir(map, BLANCHIR[cle]); if (teinte) teinter(map, teinte); }
        const col = map ? new T.Color('#ffffff') : teinte ? new T.Color(teinte.gris) : (m0.color ? m0.color.clone().convertLinearToSRGB() : new T.Color('#ccc'));
        const mt = new T.MeshToonMaterial({ color: col, map, gradientMap: grad, side: T.DoubleSide, vertexColors: !!m.geometry.attributes.color && !map });
        if (m0.emissive && (m0.emissive.r + m0.emissive.g + m0.emissive.b) > 0.01) { mt.emissive = m0.emissive.clone(); mt.emissiveIntensity = m0.emissiveIntensity != null ? m0.emissiveIntensity : 1; }
        return matiereB(mt, R); });
      const k = new T.Mesh(m.geometry, Array.isArray(m.material) ? faits : faits[0]); k.name = 'coiffe_sq_' + m.name; k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); if (tr.adapte) k.matrix.premultiply(tr.adapte); k.castShadow = false; k.frustumCulled = false; k.raycast = () => {};
      objet.add(k); morceaux++; });
    o.skeleton.bones[iT].add(objet); objet.updateMatrixWorld(true);
    plein(G); const ch = GARDE.on && d.csPlace && !d.fourrure && !/^(wabbitoreilles|appaureole|leg-docteur)$/.test(tr.k || cle) ? garder(G, d, C, objet, o.skeleton.boneInverses[iT].clone().multiply(o.bindMatrix).multiply(vf.M.clone().invert()), tr.k || cle) : rentrer(G, d, C);
    G.userData.coiffeSq = { cle, objet, dos: C.dos || null }; dosPoser(G); return { cle, morceaux, cheveux: ch.cheveux, rentres: ch.bouges, cornes: ch.cornes, frange: ch.frange, diagBL: ch.diagBL, nbCornes: ch.nbCornes, cacher: ch.cacher, retrouves: vf.n + '/' + vf.vus, ajustement: C.ajustement, mesures: C.mesures };
  }
  /* de l'objet porte (« bouftou-coiffe~1 », « leg-bworker ») a la cle du fichier */
  function cleEquip(id) {
    if (!id || typeof obj !== 'function') return ''; const o0 = obj(id), o = o0 && (o0.base ? OBJETS[o0.base] : o0); if (!o || o.emp !== 'coiffe') return '';
    if (o.leg) return 'leg-' + o.leg; if (o.labo) return o.id; const P = PANOS[o.pano], p12 = P && typeof window.lookP12 === 'function' && window.lookP12(P.id, 'coiffe'); return p12 || (P && P.id) || '';   /* (lookP12 : les panoplies du palier 12 et leurs trois dessins, 29zzzzb, 23/12/2026) */   /* (o.labo : le viseur du drone, cle labo-viseur, 12/12/2026) */
  }
  /* (l'icone de la coiffe du Dragon Cochon prend le meme rose, sur sa partie : essai-commun.js pose la « -v2 », celle-ci la suit, 23/12/2026) */
  let iconeRose = false;
  function iconeRosePoser() { if (iconeRose || typeof OBJETS === 'undefined' || !surSaPartie()) return; Object.values(OBJETS).forEach((o) => { if (o.icone === 'obj-dragoncochon-coiffe-v2') { o.icone = 'obj-dragoncochon-coiffe-v3'; iconeRose = true; } }); }
  /* a chaque image : la coiffe portee suit l'equipement (S_.equip.coiffe) */
  function maj(G) {
    if (!G || typeof S_ === 'undefined' || !S_) return; iconeRosePoser(); const cle = (typeof window.apparatCoiffe === 'function' && window.apparatCoiffe()) || cleEquip(S_.equip && S_.equip.coiffe);   /* (l'apparat porte par-dessus la coiffe : on voit lui, la coiffe garde ses stats, 29zzzi, 18/12/2026) */
    if (G.userData.coiffeVoulue === cle) return; G.userData.coiffeVoulue = cle;
    porter(G, G.userData.nomSq, cle).then((r) => { G.userData.coiffeInfo = r; }).catch((e) => console.warn('coiffe', e));
  }
  return { charger, porter, retirer, maj, cleEquip, dosPoser, dosRetirer, trouver, sousCoiffe };   /* (trouver : le prechargement a l'accueil, 29zzw, 16/12/2026) */
})();
