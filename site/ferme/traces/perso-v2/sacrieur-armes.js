/* LES GANTELETS DU SACRIEUR (25/12/2026, « pense a lui creer ses armes en jeu aussi, et l'Enutrof pareil », Mathieu) : une paire par panoplie, faite dans blender/armes-classes/.
   - deux pieces rigides par main : l'une sur l'os de l'avant-bras, l'autre sur l'os de la main ; le modele est la main droite, la gauche est son miroir ;
   - un fichier par paire (gantelets-<theme>.glb, 30 a 50 Ko), charge seulement quand elle est portee ;
   - la rage : a l'etape 3, le sang fige avale la piece de l'avant-bras, celle de la main depasse ; a l'etape 4, la Bete n'a plus que ses griffes ; tout revient quand le sang retombe ;
   - tout seul, ce fichier attend le perso (window.SACRI_I, celui du joueur, et ceux des coequipiers, window.creerSacri), suit l'arme portee et se retire proprement :
     window.sacriArmes.arreter(). Il ne touche a rien d'autre dans le modele. */
window.sacriArmes = window.sacriArmes || (() => {
  const DOS = 'assets/modeles/essais/persos/armes-classes/', VERSION = '4';   /* (la version des fichiers : a changer quand un modele est refait) */
  const THEMES = ['bouftou', 'chafer', 'bwork', 'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'dragoncochon', 'kanniboul', 'tortue', 'ecorce', 'croquevase', 'crachopaud', 'scieur', 'assassin'];
  const P12 = { couverclard: 'scieur', mechecourte: 'assassin' };   /* (les deux panoplies du palier 12 : le nom de leurs icones) */
  const LEG = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
  /* LE CALAGE, par sexe et par os : k = la taille [en travers (dos de la main), le long du bras, en largeur], p = le decalage dans les memes axes (x : vers le dos de la main, y : vers les doigts, z : vers le pouce).
     Essai en direct : sacriArmes.CALAGE.f.main.k = [0.9, 0.95, 0.88]; sacriArmes.recaler(); */
  const CALAGE = { h: { avant: { k: [1.04, 0.84, 1.04], p: [0, 0, 0] }, main: { k: [1.18, 1.18, 1.18], p: [0, 0, 0] } }, f: { avant: { k: [0.92, 0.985, 0.92], p: [0, 0, 0] }, main: { k: [0.9, 0.865, 0.855], p: [0.002, 0, 0] } } };   /* (f : mesure sur ses mains et ses brassards (version 4), puis regarde de pres sur les 23 paires) */
  const OS = { avant: 'ForeArm', main: 'Hand' }, COTES = { Right: 1, Left: -1 }, CACHEE = { avant: 3, main: 4 };   /* (CACHEE : la premiere etape ou le sang avale la piece) */
  const R = { sansArme: false };   /* (sansArme : true montre les bandages renforces, « base », quand aucune arme n'est portee ; sinon ses mains restent nues) */
  function theme(arme) { const b = String(arme || '').split('~')[0].replace(/-rare$/, ''); let m = /^arme-poings-(.+)$/.exec(b); if (m) { const t = P12[m[1]] || m[1]; return THEMES.includes(t) ? t : 'base'; } m = /^leg-(.+)-poings$/.exec(b); if (m) return LEG[m[1]] || 'base'; return b || !R.sansArme ? '' : 'base'; }
  /* les icones : une par paire, la meme pour la version rare ; et leur nom (celles qui venaient de l'epee du Iop s'appelaient encore « Épée ») */
  function icones() { if (typeof OBJETS === 'undefined') return 0; let n = 0; Object.keys(OBJETS).forEach((id) => { if (!/^arme-poings-|^leg-.+-poings/.test(id)) return; const t = theme(id); if (/^arme-/.test(id) && /^Épée/.test(OBJETS[id].nom || '')) OBJETS[id].nom = OBJETS[id].nom.replace(/^Épée/, 'Gantelets'); if (t && t !== 'base' && OBJETS[id].icone === 'arme-poings-base') { OBJETS[id].icone = 'arme-poings-' + t; n++; } }); return n; }
  const FICHIERS = {}, MATS = {};
  const charger = (t) => FICHIERS[t] || (FICHIERS[t] = new Promise((ok, ko) => chargeur.load(DOS + 'gantelets-' + t + '.glb?v=' + VERSION, (gl) => { sansTrait(gl).scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { FICHIERS[t] = null; throw e; }));
  const matiere = (t, map) => MATS[t] || (MATS[t] = SACRI_MODELE.matiere(map, true));   /* (la matiere du Sacrieur : quatre tons a bords nets, le trait dans le maillage) */
  const femme = (I) => (I.femme != null ? !!I.femme : I.sexe ? I.sexe === 'f' : /-f\/?$/.test(String((window.SACRI_MODELE && SACRI_MODELE.dos) || '')));
  const SUIVIS = [];   /* les persos suivis : { I, etat(), theme, tour, L (les pieces), vu } */
  /* (27/12/2026 : sa main a lui a ete reduite ; la piece de la main suit sa taille, lue sur le modele : du poignet a la base des doigts, 0,1914 pour lui, 0,1482 pour elle, quand le calage a ete fait) */
  const tailleMain = (q, f) => { const d = q.quoi === 'main' && q.o.parent && q.o.parent.children.find((x) => /HandIndex1$/.test(x.name)); return d ? d.position.length() / (f ? 0.14824 : 0.1914) : 1; };
  function caler(s) { const f = femme(s.I), C = CALAGE[f ? 'f' : 'h']; s.L.forEach((q) => { const c = C[q.quoi], r = tailleMain(q, f); q.o.scale.set(c.k[0] * q.c * r, c.k[1] * r, c.k[2] * r); q.o.position.set(c.p[0] * q.c, c.p[1], c.p[2]); q.o.updateMatrix(); }); }
  function retirer(s) { const an = s.I.G && s.I.G.userData.anim; if (an && s.mat && an.peau) an.peau = an.peau.filter((m) => m !== s.mat); s.L.forEach((q) => { if (q.o.parent) q.o.parent.remove(q.o); }); s.L = []; s.mat = null; if (s.I.G) s.I.G.userData.armeSq = ''; }
  async function porter(s, t) { const tour = ++s.tour; s.theme = t; if (!t) { retirer(s); return; }
    let gl; try { gl = await charger(t); } catch (e) { console.warn('gantelets : fichier absent', t, e); if (s.tour === tour) retirer(s); return; }
    if (s.tour !== tour || !s.I.G) return; retirer(s); const sk = s.I.mailles.corps.skeleton;
    Object.entries(COTES).forEach(([cote, c]) => Object.entries(OS).forEach(([quoi, os]) => { const src = gl.scene.getObjectByName('gant-' + quoi + (c < 0 ? '-g' : '')) || gl.scene.getObjectByName('gant-' + quoi), b = sk.bones.find((x) => x.name === 'mixamorig' + cote + os); if (!src || !b) { console.warn('gantelets : piece ou os manquant', quoi, cote); return; }
      const m = new T.Mesh(src.geometry, matiere(t, src.material.map)); m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale); m.castShadow = true; m.raycast = () => {}; s.mat = m.material;
      const o = new T.Group(); o.name = 'gantelet-' + quoi; o.add(m); b.add(o); s.L.push({ o, quoi, c }); }));   /* (la main gauche : une echelle negative en x, three retourne les faces tout seul) */
    const an = s.I.G.userData.anim; if (an && an.peau && s.mat && !an.peau.includes(s.mat)) an.peau.push(s.mat);   /* (l'eclat blanc quand il est touche) */
    caler(s); s.vu = null; montrer(s); s.I.G.userData.armeSq = t; }   /* (armeSq : l'arme montree, pour la photo de la fiche) */
  function montrer(s) { const e = s.I.e || 1; if (e === s.vu) return; s.vu = e; s.L.forEach((q) => { q.o.visible = e < CACHEE[q.quoi]; }); }
  function suivre(I, etat, local) { if (!I || !I.G || (I === window.SACRI_I && !I.G.parent) || !I.mailles || SUIVIS.some((s) => s.I === I)) return; SUIVIS.push({ I, etat, local, theme: null, tour: 0, L: [], mat: null, vu: null }); if ('finGants' in I) return; const fin0 = I.finGants = I.fin; I.fin = () => { oublier(I); if (fin0) fin0(); }; }
  function oublier(I) { const k = SUIVIS.findIndex((s) => s.I === I); if (k < 0) return; const s = SUIVIS[k]; s.tour++; retirer(s); SUIVIS.splice(k, 1); }
  /* les coequipiers : leur perso est cree par window.creerSacri, avec sa propre partie (o.etat) */
  function guetter() { const f0 = window.creerSacri; if (!f0 || f0.gantelets) return; const f = async (o) => { const I = await f0(o); if (I && o && !o.local) suivre(I, o.etat); return I; }; f.gantelets = true; f.dorigine = f0; window.creerSacri = f; }
  let fini = false, dernier = 0, vus = false;
  function image() { if (fini) return; requestAnimationFrame(image); SUIVIS.forEach(montrer); const t = performance.now(); if (t - dernier < 150) return; dernier = t;
    if (!vus && typeof OBJETS !== 'undefined' && OBJETS['arme-poings-bouftou']) { vus = true; icones(); }
    guetter(); if (window.SACRI_I && window.SACRI_I.G) suivre(window.SACRI_I, () => (typeof S_ !== 'undefined' ? S_ : null), true);
    SUIVIS.slice().forEach((s) => { if (!s.local) return; s.hors = s.I.G && s.I.G.parent ? 0 : (s.hors || 0) + 1; if (s.hors > 12) oublier(s.I); });   /* (un perso sorti de la scene : on a change de classe) */
    SUIVIS.forEach((s) => { const e = s.etat && s.etat(), th = theme(e && e.equip && e.equip.arme); if (th !== s.theme) porter(s, th); }); }
  function arreter() { fini = true; SUIVIS.slice().forEach((s) => { oublier(s.I); if ('finGants' in s.I) { s.I.fin = s.I.finGants; delete s.I.finGants; } }); if (window.creerSacri && window.creerSacri.dorigine) window.creerSacri = window.creerSacri.dorigine; delete window.sacriArmes; }
  image();
  return { theme, icones, charger, CALAGE, recaler: () => SUIVIS.forEach(caler), montrer: () => SUIVIS.forEach(montrer), SUIVIS, THEMES, LEG, R, arreter };
})();
