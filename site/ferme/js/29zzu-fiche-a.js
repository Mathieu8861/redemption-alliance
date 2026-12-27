/* LA FICHE PERSO, PISTE A (13/12/2026, maquettes/fiche-perso/refonte.html, « Go A », Mathieu, apres « on est pas tres bien centre ; une petite refonte globale de
   cette fiche ? c'est pas tres propre / clair ») : l'onglet Equipement en trois colonnes remises d'aplomb.
   - a gauche, le perso centre dans sa vitrine (le decor de sa classe, le socle de pierre et le cercle de la carte B, 05c-carte-b.js), ses 8 cases alignees,
     4 a gauche (coiffe, cape, amulette, anneau) et 4 a droite (ceinture, bottes, arme, relique), les caracteristiques dessous en pastilles ;
   - au milieu, la piece choisie : une seule liste, ce qu'elle donne et l'ecart avec la piece portee sur la meme ligne ;
   - a droite, le sac : le jet de chaque piece sur sa case (22/12/2026 ; avant, un point orange et une fleche verte que Mathieu ne comprenait pas).
   La fiche est dessinee par ouvrirPerso (25-interface.js) ; ce module la remet en place juste apres. A L'ESSAI : le compte de Mathieu et le jeu sur son PC
   seulement (estAdmin), comme la carte B ; les joueurs gardent la fiche d'avant. */
const ficheAOk = () => SORTIE_160 || (typeof estAdmin === 'function' && estAdmin()); /* (SORTIE_160 : pour tous a la 1.6.0, 02-donnees.js) */
function ficheAPoser() {
  const carte = document.getElementById('carte'); if (!carte) return;
  const ok = ficheAOk() && modaleOuverte === 'perso' && persoOnglet === 'equip' && !!carte.querySelector('.fp-corps');
  carte.classList.toggle('fiche-a', ok); if (!ok) { ficheAPoser.sel = undefined; return; }
  const cl = typeof classeDe === 'function' ? classeDe() : 'iop', c2 = (COUL_CLASSE[cl] || COUL_CLASSE.iop)[1];
  /* la tete : le visage du perso dans le rond, a la place de l'icone de la classe */
  const mini = carte.querySelector('.fp-mini img'), photo = carte.querySelector('.fp-perso img');
  if (mini && photo && photo.src) { mini.src = photo.src; mini.parentElement.classList.add('visage'); }
  const qui = carte.querySelector('.fp-tete > div small'); if (qui && !qui.dataset.a) { qui.dataset.a = '1'; qui.textContent = qui.textContent.replace(/ niveau /, ' · niveau '); }
  /* la poupee : 4 cases a gauche, la vitrine, 4 cases a droite */
  const pou = carte.querySelector('.fp-poupee'); if (pou && !pou.dataset.a) { pou.dataset.a = '1';
    const caseDe = (e) => { const b = pou.querySelector('[data-fp-slot="' + e + '"]'); return b; }, rel = pou.querySelector('.fp-relique .fp-slot') || null;
    const g = document.createElement('div'), d = document.createElement('div'); g.className = 'fa-col'; d.className = 'fa-col';
    ['coiffe', 'cape', 'amulette', 'anneau'].forEach((e) => { const b = caseDe(e); if (b) g.appendChild(b); });
    ['ceinture', 'bottes', 'arme'].forEach((e) => { const b = caseDe(e); if (b) d.appendChild(b); });
    if (rel) d.appendChild(rel); else { const v = document.createElement('span'); v.className = 'fp-slot vide fa-place'; d.appendChild(v); }
    const vit = pou.querySelector('.fp-perso'); pou.innerHTML = ''; pou.append(g, vit || document.createElement('div'), d);
    if (vit) { vit.classList.add('fa-vitrine'); vit.insertAdjacentHTML('afterbegin', '<span class="fa-fond" style="background-image:url(assets/icones/fond-heros-' + (COUL_CLASSE[cl] ? cl : 'iop') + '.jpg?v=' + VERSION_MODELES + ')"></span><span class="fa-halo" style="--c2:' + c2 + '"></span>' + socleCarteB(cl, c2)); } }
  /* la piece choisie : les deux tableaux (ce qu'elle donne, ce qui change) en un seul */
  const det = carte.querySelector('.fp-detail'), T = det ? det.querySelectorAll('.fp-compare.seule') : [];
  if (T.length === 2 && !det.dataset.a) { det.dataset.a = '1';
    const nomDe = (sp) => { const x = sp.cloneNode(true); x.querySelectorAll('small, .aide-q').forEach((n) => n.remove()); return x.textContent.trim(); };
    const ecarts = new Map(); T[1].querySelectorAll('.fp-ligne:not(.th)').forEach((l) => { const s = l.children; if (s.length > 1 && s[1].className) ecarts.set(nomDe(s[0]), s[1]); });
    const n = document.createElement('div'); n.className = 'fp-compare fa-compare';
    n.innerHTML = '<div class="fp-ligne th"><span>Ce qu’elle donne</span><span>Écart avec la tienne</span></div>';
    T[0].querySelectorAll('.fp-ligne:not(.th)').forEach((l) => { const s = l.children, nom = nomDe(s[0]), e = ecarts.get(nom); ecarts.delete(nom);
      const r = document.createElement('div'); r.className = 'fp-ligne'; r.append(s[0].cloneNode(true), s[1].cloneNode(true)); const z = document.createElement('span'); z.className = e ? e.className : 'fa-egal'; z.textContent = e ? e.textContent : '='; r.appendChild(z); n.appendChild(r); });
    ecarts.forEach((e, nom) => { const r = document.createElement('div'); r.className = 'fp-ligne'; r.innerHTML = '<span></span><span class="fa-rien">rien</span>'; r.firstChild.textContent = nom; const z = document.createElement('span'); z.className = e.className; z.textContent = e.textContent; r.appendChild(z); n.appendChild(r); });
    T[1].querySelectorAll('.fp-ligne:not(.th)').forEach((l) => { if (/pouvoir/i.test(l.textContent)) n.appendChild(l.cloneNode(true)); });
    T[0].replaceWith(n); T[1].remove(); }
  /* au telephone, une piece touchee (dans le sac ou sur une case) : sa fiche remonte a l'ecran, elle est sous le perso, loin du sac */
  if (matchMedia('(max-width: 860px)').matches && det && ficheAPoser.sel !== undefined && ficheAPoser.sel !== persoSel) requestAnimationFrame(() => det.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  ficheAPoser.sel = persoSel;
  ficheATrier(carte);
  /* la legende du sac, aux nouvelles marques */
  const lg = carte.querySelector('.fp-legende'); if (lg && !lg.dataset.a) { lg.dataset.a = '1'; lg.innerHTML = '<span><i class="case-jet excellent">92%</i>le jet : 100 % = le maximum de la pièce</span><span><i class="fa-fl">↑</i>tu as mieux dans ton sac</span><span class="r">rare ★</span><span class="l">légendaire ✦</span>'; }
}
/* LE TRI DU SAC (13/12/2026, « rajoute une cellule de tri pour les items aussi, dans la fiche perso, qu'on puisse trier comme on veut », Mathieu) : une rangee
   sous les filtres, sept facons de trier et le sens (fleche) ; le choix est garde dans ce navigateur. « Conseille » garde l'ordre du jeu (nouvelles pieces,
   puis celles qui sont mieux que les tiennes, puis le niveau). Les objets de quete restent en tete, les cases vides au bout. */
const TRI_SAC = [['conseil', 'Conseillé'], ['niveau', 'Niveau'], ['prix', 'Prix'], ['nom', 'A à Z'], ['rarete', 'Rareté'], ['jet', 'Jet'], ['type', 'Type']]; /* (« par niveau, prix, A a Z etc », Mathieu ; Prix : ce que rapporte la revente) */
/* PAR NIVEAU, PUIS PAR JET, SANS RIEN TOUCHER (27/12/2026, « de base, fais en sorte que ce soit automatique, le niveau et le jet qui fassent remonter un item dans l'inventaire, et ensuite on trie par type d'item, sa rarete etc », Mathieu) :
   le tri de depart n'est plus l'ordre du jeu ; les autres tris gardent cet ordre a l'interieur de chaque groupe. Avec la DA bois (son compte) ; chez les joueurs, « Conseille » comme avant. */
const triAuto = () => { const ici = typeof DA !== 'undefined' && !!DA.on; if (ici && TRI_SAC[0][1] === 'Conseillé') TRI_SAC.splice(0, TRI_SAC.length, ['conseil', 'Niveau et jet'], ['type', 'Type'], ['rarete', 'Rareté'], ['jet', 'Jet'], ['prix', 'Prix'], ['nom', 'A à Z']); return ici; };
const triJet = (k) => Math.round(qualiteJet(k) * 100) + Math.round((typeof cristauxDe === 'function' ? cristauxDe(k).p : 0) || 0);
const triSacLire = () => { triAuto(); try { const t = JSON.parse(localStorage.getItem('ferme-tri-sac') || '{}'); return { m: TRI_SAC.some(([k]) => k === t.m) ? t.m : 'conseil', inv: !!t.inv }; } catch (e) { return { m: 'conseil', inv: false }; } };
function ficheATrier(carte) {
  const sac = carte.querySelector('.fp-sac'), filtres = carte.querySelector('.fp-filtres'); if (!sac || !filtres) return;
  const t = triSacLire();
  if (!carte.querySelector('.fa-tri')) {
    filtres.insertAdjacentHTML('afterend', '<div class="fa-tri"><span>Tri</span>' + TRI_SAC.map(([k, n]) => '<button type="button" data-fa-tri="' + k + '" aria-pressed="' + (t.m === k) + '">' + n + '</button>').join('') +
      '<button type="button" class="fa-sens" data-fa-sens aria-label="Inverser l’ordre" title="Inverser l’ordre">' + (t.inv ? '↑' : '↓') + '</button></div>');
    carte.querySelector('.fa-tri').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const x = triSacLire();
      if (b.dataset.faTri) { x.m = b.dataset.faTri; } else x.inv = !x.inv;
      try { localStorage.setItem('ferme-tri-sac', JSON.stringify(x)); } catch (err) { /* rien */ }
      carte.querySelectorAll('.fa-tri [data-fa-tri]').forEach((y) => y.setAttribute('aria-pressed', String(y.dataset.faTri === x.m))); b.closest('.fa-tri').querySelector('.fa-sens').textContent = x.inv ? '↑' : '↓';
      ficheARanger(sac); });
  }
  ficheARanger(sac);
}
function ficheARanger(sac) {
  const t = triSacLire(), pleines = [...sac.querySelectorAll('.fp-case.plein')], quete = pleines.filter((c) => (c.dataset.fpSel || '').startsWith('q:')), pieces = pleines.filter((c) => !quete.includes(c));
  pieces.forEach((c, i) => { if (c.dataset.rang === undefined) c.dataset.rang = i; }); /* (l'ordre du jeu, pour « Conseille ») */
  const auto = triAuto(), EMP = EMPLACEMENTS_PERSO.map(([e]) => e), rar = (o) => (o.leg ? 2 : o.rare ? 1 : 0);
  const cle = { conseil: () => 0, nom: () => 0, niveau: (o) => o.niv, rarete: (o) => rar(o) * 1000 + o.niv, jet: (o, k) => (auto ? triJet(k) : qualiteJet(k)), type: (o) => -EMP.indexOf(o.emp) * 1000 + o.niv, prix: (o, k) => reventeObjet(k) }[t.m];
  pieces.sort((a, b) => { const ka = a.dataset.fpSel, kb = b.dataset.fpSel, oa = obj(ka), ob = obj(kb); let d = 0;
    if (t.m === 'nom' && oa && ob) d = String(oa.nom).localeCompare(String(ob.nom), 'fr', { sensitivity: 'base' }); else if (t.m !== 'conseil' && oa && ob) d = cle(ob, kb) - cle(oa, ka); if (!d && auto && oa && ob) d = ob.niv - oa.niv || triJet(kb) - triJet(ka) || rar(ob) - rar(oa) || EMP.indexOf(oa.emp) - EMP.indexOf(ob.emp); if (!d) d = (+a.dataset.rang) - (+b.dataset.rang); return t.inv ? -d : d; });
  const vides = [...sac.querySelectorAll('.fp-case:not(.plein)')]; sac.append(...quete, ...pieces, ...vides);
}
(() => {
  const ouvrir0 = ouvrirPerso; ouvrirPerso = function () { if (modaleOuverte !== 'perso') ficheAPoser.sel = undefined; /* (la fiche qui s'ouvre : elle part du haut) */ const r = ouvrir0.apply(this, arguments); try { ficheAPoser(); } catch (e) { console.warn('fiche A', e); } return r; };
})();
/* (13/12/2026, « pourquoi on a elargi ? j'ai pas fait cette demande », Mathieu, sur une capture du bilan d'une revanche en 1 120 px : la classe fiche-a
   restait sur #carte quand une autre fenetre s'ouvrait apres la fiche) : toute fenetre autre que la fiche la retire */
{ const ouvrirModaleFA = ouvrirModale; ouvrirModale = function (nom) { if (nom !== 'perso') { const c = document.getElementById('carte'); if (c) c.classList.remove('fiche-a'); } return ouvrirModaleFA.apply(this, arguments); }; }
