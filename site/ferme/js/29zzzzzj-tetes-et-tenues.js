'use strict';
/* LES TETES ET LES TENUES AU CHOIX A LA CREATION DU PERSO (27/12/2026, « propose toutes ses tetes la a la creation du personnage, et les tenues que tu proposais aussi au debut », Mathieu).
   Chaque perso refait a plusieurs tetes et plusieurs tenues : la premiere de chaque liste est celle de <nom>-dessin.glb, les autres sont des moities de corps dans persos/variantes/ (blender/classes-style/variantes.py),
   lues seulement quand un joueur les porte. csVariante colle la tete choisie sur la tenue choisie : un seul maillage, comme avant, la meme palette, les memes couleurs a choisir.
   Le choix voyage avec les couleurs du perso (S_.perso.couleurs.tete et .tenue) : sauvegarde, cartes, fiche, coequipiers. SUR LE SEUL COMPTE DE MATHIEU, comme les persos refaits (CLASSES_STYLE_ICI). Detail : TENUES-CREATION.md */
const CS_CHOIX = {
  craElfe: { tete: [['2', 'Le chasseur'], ['1', 'Le jeune'], ['3', 'La barbe courte'], ['4', 'Le bouc'], ['5', 'Le vétéran'], ['6', 'Le guerrier'], ['7', 'L\'ancien'], ['8', 'Le pisteur']],
    tenue: [['C1', 'La sentinelle'], ['C2', 'Le laçage'], ['C3', 'Le médaillon'], ['A', 'Le forestier'], ['B', 'Le tireur d\'élite']] },
  craElfeF: { tete: [['0', 'La rebelle'], ['1', 'La queue longue'], ['2', 'Les deux nattes'], ['3', 'Les feuilles'], ['4', 'La balafrée'], ['5', 'La flèche']], tenue: [['B', 'La chasseresse'], ['A', 'L\'éclaireuse'], ['C', 'La sentinelle']] },
  iop: { tete: [['0', 'Le chevalier'], ['1', 'Le jeune'], ['2', 'Le mal rasé'], ['3', 'Le cogneur'], ['4', 'Le balafré'], ['5', 'La crête'], ['6', 'Le bandeau rouge'], ['7', 'Le lion']], tenue: [['B', 'Le chevalier'], ['A', 'Le costaud'], ['C', 'L\'athlète']] },
  iopF: { tete: [['0', 'La duelliste'], ['1', 'La guerrière'], ['2', 'Les macarons'], ['3', 'Le carré'], ['4', 'La balafrée'], ['5', 'La natte']], tenue: [['B', 'La duelliste'], ['A', 'La chevalière'], ['C', 'La capitaine']] },
  osa: { tete: [['0', 'Le fauve'], ['1', 'Le jeune'], ['2', 'Le vieux mâle'], ['3', 'La natte'], ['4', 'La crinière'], ['5', 'Le mal rasé']], tenue: [['A', 'Le dompteur'], ['B', 'Le chaman'], ['C', 'Le chef de meute']] },
  osaF: { tete: [['0', 'La fauve'], ['1', 'La queue haute'], ['2', 'Les deux nattes'], ['3', 'Les longs'], ['4', 'La balafrée'], ['5', 'La couronne']], tenue: [['C', 'La cheffe de meute'], ['A', 'La dompteuse'], ['B', 'La chamane']] },
  raton: { tete: [['0', 'Le masqué'], ['1', 'Le borgne'], ['2', 'Le balafré'], ['3', 'Le vieux filou'], ['4', 'La crête'], ['5', 'Le sauvage']], tenue: [['A', 'Le filou'], ['B', "L'artificier"], ['C', 'Le flibustier']] },
  ratonF: { tete: [['0', 'La masquée'], ['1', 'La borgne'], ['2', 'La balafrée'], ['3', 'Au naturel'], ['4', 'La frange'], ['5', 'Les deux tresses']], tenue: [['A', 'La filoute'], ['B', "L'artificière"], ['C', 'La flibustière']] },
  enuDH: { enu: true, tete: [['0', 'La barbe pleine'], ['1', 'La barbe tressée'], ['2', 'Le bouc'], ['3', 'Les longs cheveux'], ['4', 'Les moustaches'], ['5', 'Les favoris']], tenue: [['A', 'Le prospecteur'], ['B', 'Le mineur'], ['C', 'Le notable']], yeux: [['0', 'Vifs'], ['4', 'À lunettes'], ['5', 'Rieurs']] },   /* (enu : ses pieces a lui, teter et vetir dans traces/perso-v2/enutrof-dessin.js) */
  enuDF: { enu: true, tete: [['0', 'Le rouleau'], ['1', 'Le chignon'], ['2', 'La couronne tressée'], ['3', 'Les bouclettes'], ['4', 'Les macarons'], ['5', 'Le foulard']], tenue: [['A', 'La prospectrice'], ['B', 'La mineuse'], ['C', 'La notable']], yeux: [['0', 'Doux'], ['4', 'À lunettes'], ['5', 'Rieurs']] },
  sacriD: { sacri: true, tete: [['0', 'Le bandana'], ['1', 'La crête'], ['2', 'Les dreadlocks'], ['3', 'Le chignon'], ['4', 'Les cheveux courts'], ['5', 'La longue natte']], tenue: [['A', 'Le berserker'], ['B', "L'ascète"], ['C', 'Le gladiateur']] },   /* (sacri : ses cheveux et ses tenues, sacriTetes dans traces/perso-v2/sacrieur-dessin.js) */
  sacriF: { sacri: true, tete: [['0', 'La queue de cheval'], ['1', 'Les deux nattes'], ['2', 'Les dreadlocks'], ['3', 'Le carré'], ['4', 'Le côté rasé'], ['5', 'Le chignon haut']], tenue: [['A', 'La flibustière'], ['B', 'La gladiatrice'], ['C', 'La comtesse']] },
};
const CS_VAR_VERSION = '7';   /* (a changer quand un fichier de variantes/ change) */
if (typeof CLASSES_STYLE_ICI !== 'undefined' && CLASSES_STYLE_ICI) {
  const DOS = 'assets/modeles/essais/persos/variantes/', LOCAL = CLASSES_STYLE_LOCAL, PARTS = new Map(), GEOS = new Map(), DONS = new Map(), v = () => (LOCAL ? CS_VAR_VERSION + '-' + (window.__csVarV = window.__csVarV || Date.now()) : CS_VAR_VERSION);
  const BITS = ['cheveux', 'crane', 'cornes', 'oreilles', 'frange', 'proteges'];   /* (les memes, dans le meme ordre, que ORDRE de variantes.py) */
  const part = (f) => { if (!PARTS.has(f)) PARTS.set(f, new Promise((ok, ko) => chargeur.load(DOS + f + '.glb?v=' + v(), ok, undefined, ko)).then((gl) => { const M = {}; gl.scene.traverse((o) => { if (o.isMesh) M[o.name] = o.geometry; }); return M; }).catch((e) => { PARTS.delete(f); throw e; })); return PARTS.get(f); };
  /* deux moities, un maillage : memes attributs, dans le format du fichier du jeu */
  function raccorder(L) {
    const n = L.reduce((s, g) => s + g.attributes.position.count, 0), G = new T.BufferGeometry(), lit = ['getX', 'getY', 'getZ', 'getW'];
    const ranger = (nom, Type, k, normal, f) => { const A = new Type(n * k); let o = 0; L.forEach((g) => { const a = g.attributes[nom], c = f && a.normalized ? f : 1; for (let i = 0; i < a.count; i++) for (let q = 0; q < k; q++) A[o++] = a[lit[q]](i) * c; }); G.setAttribute(nom, new T.BufferAttribute(A, k, normal)); };
    ranger('position', Float32Array, 3, false); ranger('normal', Float32Array, 3, false, 1 / 127); ranger('uv', Uint16Array, 2, true); ranger('skinIndex', Uint8Array, 4, false); ranger('skinWeight', Uint8Array, 4, true);
    const nt = L.reduce((s, g) => s + g.index.count, 0), I = n < 65536 ? new Uint16Array(nt) : new Uint32Array(nt); let o = 0, b = 0; L.forEach((g) => { const X = g.index.array; for (let i = 0; i < X.length; i++) I[o++] = X[i] + b; b += g.attributes.position.count; }); G.setIndex(new T.BufferAttribute(I, 1));
    G.userData.csDessin = true; return G;
  }
  /* ce que les coiffes ont besoin de savoir de cette tete : ou sont les cheveux, les oreilles, la peau (coiffes-squelette.js, les memes listes que <nom>-dessin.json) */
  function listes(L) {
    const S = {}; BITS.forEach((b) => { S[b] = new Set(); });
    L.forEach((g) => { const P = g.attributes.position, C = g.attributes._sorte; for (let i = 0; i < P.count; i++) { const c = C.getX(i); if (!c) continue; const k = Math.round(P.getX(i) * 1000) + ',' + Math.round(-P.getZ(i) * 1000) + ',' + Math.round(P.getY(i) * 1000); BITS.forEach((b, q) => { if (c >> q & 1) S[b].add(k); }); } });
    return S;
  }
  const choix = (nom, c) => { const C = CS_CHOIX[nom]; if (!C) return null; const de = (s) => { const L = C[s] || [], x = c && L.find((q) => q[0] === c[s]); return x ? x[0] : L.length ? L[0][0] : null; }; return { tete: de('tete'), tenue: de('tenue'), yeux: de('yeux') }; };
  window.csChoix = choix;
  function geos(nom, t, u) {
    const k = nom + '|' + t + '|' + u; if (!GEOS.has(k)) GEOS.set(k, Promise.all([part(nom + '-tete-' + t), part(nom + '-tenue-' + u)]).then(([A, B]) => { const c = nom + '_corps', M = Object.assign({}, A, B); M[c] = raccorder([B[c], A[c]]); Object.keys(M).forEach((n) => { if (n !== c) M[n] = raccorder([M[n]]); }); return { cle: k, M, L: listes([B[c], A[c]]) }; }).catch((e) => { GEOS.delete(k); throw e; }));
    return GEOS.get(k);
  }
  /* habiller un perso (le sien, un coequipier, l'apercu, une photo) : a appeler juste apres clonerSquelette ; si le fichier manque, il garde le corps du jeu */
  window.csVariante = async (nom, G, couleurs) => {
    const q = choix(nom, couleurs); if (!q || !G) return false; const C = CS_CHOIX[nom]; if (C.sacri && !window.sacriTetes && (q.tete !== '0' || (q.tenue && q.tenue !== 'A'))) await (window.__csSacriJs = window.__csSacriJs || new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/sacrieur-dessin.js?v=' + Date.now(); s.onload = s.onerror = ok; document.head.appendChild(s); })); /* (a la creation d'un Sacrieur depuis un autre perso, son module n'est pas encore la) */ if (C.sacri) { if (!window.sacriTetes) return false; const r = await Promise.all([sacriTetes.poser(G, nom, q.tete), sacriTetes.habiller ? sacriTetes.habiller(G, nom, q.tenue, couleurs) : false]); return r.some(Boolean); } if (C.enu) { if (!window.enuDessin || !enuDessin.teter) return false; const r = await Promise.all([enuDessin.teter(G, nom, q.tete), enuDessin.vetir(G, nom, q.tenue), enuDessin.regarder(G, nom, q.yeux)]); return r.some(Boolean); } const base = (!C.tete || q.tete === C.tete[0][0]) && (!C.tenue || q.tenue === C.tenue[0][0]), k = base ? '' : nom + '|' + q.tete + '|' + q.tenue; G.userData.csVarVoulue = k; if ((G.userData.csVar ? G.userData.csVar.cle : '') === k) return false;
    let E = null; if (!base) { try { E = await geos(nom, q.tete, q.tenue); } catch (e) { console.warn('tete et tenue', k, e); return false; } if (G.userData.csVarVoulue !== k) return false; }   /* (un autre choix est passe devant pendant la lecture) */
    G.traverse((o) => { if (!o.isMesh || o.name === 'contour') return; const g = E ? E.M[o.name] : o.userData.csGeo0; if (!g) return; if (!o.userData.csGeo0) o.userData.csGeo0 = o.geometry; o.geometry = g; if (o.isSkinnedMesh) ['geoCoiffe', 'posOrig', 'indexOrig', 'versFichier', 'sorte', 'meches', 'loin', 'pres'].forEach((x) => { delete o.userData[x]; }); });
    G.userData.csVar = E ? { cle: k, L: E.L } : null; return true;
  };
  /* (le perso deja en jeu : sa coiffe s'enleve d'abord, elle se remet toute seule sur la nouvelle tete) */
  window.csChanger = async (nom, G, couleurs) => { const q = choix(nom, couleurs); if (!q) return false; if (CS_CHOIX[nom].enu || CS_CHOIX[nom].sacri) return csVariante(nom, G, couleurs); if (window.coiffesSquelette) coiffesSquelette.retirer(G); const f = await csVariante(nom, G, couleurs); G.userData.coiffeVoulue = undefined; return f; };
  /* les coiffes : la fiche du perso, avec les listes de cette tete-la a la place de celles du corps du jeu */
  window.csDon = (d, G) => { const V = G && G.userData.csVar; if (!V || !d) return d; let D = DONS.get(d); if (!D) DONS.set(d, D = new Map()); if (!D.has(V.cle)) { const L = V.L, n = Object.assign({}, d, { setCheveux: new Set([...L.cheveux, ...L.frange]), setCrane: L.crane, setCornes: L.cornes, setFrange: L.frange, setProt: L.proteges }); if (d.setOreilles) n.setOreilles = L.oreilles; D.set(V.cle, n); } return D.get(V.cle); };
  /* ---------- l'ecran de creation et celui des couleurs (29zzx) : deux rangs de vignettes, la tete et la tenue ---------- */
  const RANGS = [['tete', 'Tête'], ['yeux', 'Yeux'], ['tenue', 'Tenue']];
  window.csRangs = (nom, c) => { const C = CS_CHOIX[nom], q = choix(nom, c); if (!C) return ''; return RANGS.map(([s, titre]) => { const L = C[s] || []; if (L.length < 2) return ''; const n = L.find((x) => x[0] === q[s]);
    return '<div class="cs-rang cs-' + s + '"><b>' + titre + '<small data-cs-nom="' + s + '">' + n[1] + '</small></b><div>' + L.map(([id, t]) => '<span class="cs-vig' + (id === q[s] ? ' choisie' : '') + '" role="button" tabindex="0" aria-pressed="' + (id === q[s]) + '" aria-label="' + titre + ' : ' + t.replace(/"/g, '') + '" data-cs-choix="' + s + ':' + id + '"><img src="' + DOS + nom + '-' + s + '-' + id + '.webp?v=' + v() + '" alt="" draggable="false"></span>').join('') + '</div></div>'; }).join(''); };
  window.csClicRang = (el, nom, cible, c) => { const b = cible.closest('[data-cs-choix]'); if (!b) return false; const [s, id] = b.dataset.csChoix.split(':'), L = CS_CHOIX[nom][s]; if (id === L[0][0]) delete c[s]; else c[s] = id;
    el.querySelectorAll('.cs-' + s + ' .cs-vig').forEach((x) => { const o = x === b; x.classList.toggle('choisie', o); x.setAttribute('aria-pressed', o); }); const t = el.querySelector('[data-cs-nom="' + s + '"]'); if (t) t.textContent = L.find((x) => x[0] === id)[1]; return true; };
  /* (27/12/2026, « met moi la 5eme en partant de la gauche », Mathieu : la tete du veteran sur son Cra, une seule fois, son compte seulement ; s'il en a deja choisi une autre, on n'y touche pas) */
  const donTete = setInterval(() => { try { if (enAccueil || !compteMoi() || !S_ || !S_.perso || combat) return; const p = S_.perso; if (p.classe !== 'cra' || p.sexe === 'f' || p.donTete) { if (p.donTete) clearInterval(donTete); return; } clearInterval(donTete); p.donTete = 1; if (p.couleurs && p.couleurs.tete) { sauver(); return; }
    const nom = 'craElfe', c = p.couleurs = Object.assign({}, p.couleurs, { tete: '5' }); sauver();
    scene.children.forEach((o) => { if (o.userData && o.userData.nomSq === nom && o.userData.anim) csChanger(nom, o, c).then(() => window.couleursPerso && couleursPerso.habiller(o, nom, c)); }); } catch (e) { /* (au prochain tour) */ } }, 2000);
  document.head.insertAdjacentHTML('beforeend', '<style id="style-tetes-tenues">'
    + '.cs-rangs{display:grid;gap:10px;margin-bottom:12px} .cs-rang{display:flex;gap:10px;align-items:center} .cs-rang>b{flex:0 0 84px;font:800 .82rem/1.2 var(--f-titre);color:#f6d58e} .cs-rang>b small{display:block;margin-top:3px;font:700 .72rem/1.2 var(--f-texte);color:#f1dcb6;text-wrap:balance} .cs-rang>div{display:flex;flex-wrap:wrap;gap:8px;flex:1;min-width:0}'
    + '.cs-vig{box-sizing:border-box;width:76px;height:76px;border-radius:14px;border:3px solid rgba(217,185,138,.35);background:radial-gradient(circle at 50% 42%,#4f7196,#1c2d46 82%);overflow:hidden;cursor:pointer;display:block} .cs-tenue .cs-vig{height:102px} .cs-vig img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none} .cs-vig:hover{border-color:#e9cf9c} .cs-vig.choisie{border-color:#f6b73c;box-shadow:0 0 0 2px rgba(246,183,60,.4)}'
    + '.cs-avec .cp-apercu{position:sticky;top:10px;align-self:start}'   /* (28/12/2026 : le perso reste a cote quand on descend aux couleurs ; couche au telephone, on choisissait a l'aveugle) */
    + '.cp-titre.cs-coul{margin:2px 0 8px;padding-top:10px;border-top:2px solid rgba(217,185,138,.22)}'
    + '.cp-calque .cp-ici:has(.cs-avec)+.cp-boutons{position:sticky;bottom:-16px;z-index:6;margin:0 -18px -16px;padding:10px 18px 14px;background:#3a2615}'
    + '@media (max-width:600px){.cp-calque .cp-ici:has(.cs-avec)+.cp-boutons{bottom:-14px;margin:0 -10px -14px;padding:8px 10px 12px}.cp-bloc.cs-avec .cp-corps{grid-template-columns:124px minmax(0,1fr)} .cs-avec .cp-apercu,.cs-avec .cp-canvas{width:124px;height:196px} .cs-avec .cp-apercu{position:sticky;top:10px} .cs-avec .cp-reglages{display:block;min-width:0} .cs-avec :is(.cp-palette,.cp-code,.cp-zones){margin-top:10px} .cs-avec .cp-code{display:flex;flex-wrap:wrap;gap:6px} .cs-avec .cp-code>*{margin:0}'
    + '.cs-rang{display:block} .cs-rang>b{display:block;margin-bottom:5px} .cs-rang>b small{display:inline;margin-left:8px} .cs-rang>div{gap:6px} .cs-vig{width:calc((100% - 12px) / 3);height:auto;aspect-ratio:1;border-radius:11px} .cs-tenue .cs-vig{height:auto;aspect-ratio:3/4}}'
    + '</style>');
}
