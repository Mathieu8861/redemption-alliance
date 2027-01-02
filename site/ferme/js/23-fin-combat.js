'use strict';
/* LA DEROUTE (12/10/2026, « que la mort soit plus punitive : les monstres ont 10/15 secondes pour attaquer tes batiments, ils repartent et tu dois
   reconstruire », Mathieu) : a 0 PV, le perso tombe ; pendant 12 s, tous les monstres s'en prennent aux batiments (le boss aussi, sans ses sorts), les
   tours et l'arbalete tirent toujours ; puis ils repartent, la vague est perdue (champ saccage et 1 h de repos, comme avant) et il faut reparer */
const DUREE_DEROUTE = 12;
function commencerDeroute() {
  const c = combat; if (!c || c.fin || c.deroute != null) return;
  c.deroute = DUREE_DEROUTE; c.pv = 0; chemin = []; arrivee = null; annulerVisee();
  if (c.invoc) { jeter(c.invoc.m); if (c.invoc.barre) c.invoc.barre.remove(); c.invoc = null; }
  finBouture(c, false); /* (a terre : la Bouture tombe aussi, 09/11/2026) */ finDragonnet(c); /* (et le Dragonnet, 15/11/2026) */
  const u = paysanMesh.userData; u.attaque = null; u.charge = true; paysanMesh.rotation.x = -1.3; /* il tombe a la renverse */
  c.monstres.forEach((o) => { o.casseur = true; o.aggro = false; o.bat = null; o.batT = 0; });
  pouf(paysanMesh.position.x, paysanMesh.position.y, paysanMesh.position.z, 2.4, '#e2413a'); son('touche', null, 5);
  toast('Ton perso est à terre ! Les monstres saccagent ta ferme pendant ' + DUREE_DEROUTE + ' s, puis ils repartent. Tes tours et ton arbalète tirent toujours.', 'alerte');
}
function majCombat(dt, s) {
  if (!combat) { ANNEAU.visible = false; return; }
  const c = combat;
  if (c.fin) return;
  /* (02/12/2026, Mathieu, Cra, à l'Arène : « je suis invincible je sais pas pourquoi, je l'étais pas de base et je le suis devenu ») le temps d'invincibilité n'était
     décompté que pour le Iop (son ulti, juste dessous). Or d'autres choses en donnent à tout le monde : la chute dans le vide des arènes en relief (1,2 s au retour,
     28e-arene-relief.js), la carte Dernier souffle (1,5 s, 28d-cartes-arene.js) : chez un Cra ou un Osamodas, elle ne finissait jamais, jusqu'à la fin de la partie.
     Elle se décompte maintenant pour toutes les classes (le groupe avait déjà son propre décompte, invincibleMulti, 29zs) */
  if (c.invincible > 0 && classeDe() !== 'iop') c.invincible -= dt;
  if (classeDe() === 'iop') { /* le Iop (18-geliere.js) : sa regeneration, son invincibilite, son Berserker */
    if (c.invincible > 0) { c.invincible -= dt; if (c.invincible <= 0) { c.elanIop = DUREE_ELAN_IOP; const p = paysanMesh.position.clone(); p.y += 1.7; chiffre('Vitesse +' + Math.round(ELAN_IOP * 100) + ' %', p, 'soin'); } } /* (l'invincibilite s'arrete : l'elan commence, 11/11/2026) */
    if (c.elanIop > 0) c.elanIop -= dt;
    if (c.sangChaud > 0) { /* Sang chaud (18-geliere.js) : rien ne bouge quand aucun monstre n'est la (entre deux vagues de l'Arene, un entracte, l'arrivee d'une vague) */
      const enCombat = !c.entracte && c.deroute == null && c.pv > 0 && c.monstres.some((o) => o.etat === 'actif');
      if (enCombat) { c.sangChaudT = (c.sangChaudT || 0) + dt; while (c.sangChaudT >= SANG_CHAUD.oubli && c.sangChaud > 0) { c.sangChaud--; c.sangChaudT -= 1; } /* (apres 6 s sans toucher, il en perd un par seconde jusqu'a zero : « peut-etre mieux comme ca », Mathieu, 23/11/2026 ; tout d'un coup avant) */
        if (!c.sangChaud) { c.sangChaudT = 0; c.sangChaudR = 0; } }
      if (enCombat && c.sangChaud > 0 && c.pv < c.pvMax) { c.sangChaudR = (c.sangChaudR || 0) + c.pvMax * sangChaudRegen(c.sangChaud) * dt; c.sangChaudS = (c.sangChaudS || 0) + dt;
        if (c.sangChaudS >= 1) { c.sangChaudS = 0; const n = Math.floor(c.sangChaudR); if (n >= 1) { c.sangChaudR -= n; const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + n); if (c.st) c.st.soins += c.pv - a0; const p = paysanMesh.position.clone(); p.y += 1.7; chiffre('+' + Math.round(c.pv - a0), p, 'soin'); } } } }
    if (REGEN_IOP > 0 && c.deroute == null && c.pv > 0 && !c.entracte && (c.regenIop = (c.regenIop || 0) + dt) >= PAS_REGEN_IOP) { /* (!c.entracte : pas de regeneration pendant la pause entre deux phases d'une vague de boss ou deux vagues de l'Arene, 14/11/2026, « les PV peuvent se regenerer tout seuls si on attend », Mathieu) */ c.regenIop -= PAS_REGEN_IOP;
      if (c.pv < c.pvMax) { const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * REGEN_IOP); if (c.st) c.st.soins += c.pv - a0; const p = paysanMesh.position.clone(); p.y += 1.7; chiffre('+' + Math.round(c.pv - a0), p, 'soin'); } }
    const col = berserkerIop(), p = paysanMesh.position;
    if (col && !c.berserker) { pouf(p.x, p.y, p.z, 2.5, '#e2413a'); if (!c.berserkerVu) { c.berserkerVu = true; toast('Berserker : sous ' + Math.round(SEUIL_BERSERKER_IOP * 100) + ' % de vie, tes coups d\'épée font ' + Math.round((BERSERKER_IOP - 1) * 100) + ' % de dégâts en plus !', 'alerte'); } }
    if (col && (c.berserkerT = (c.berserkerT || 0) + dt) > 0.12) { c.berserkerT = 0; emettre(FX_VIF, 2, { x: p.x, y: p.y + 0.9, z: p.z, r: 0.5, dv: 1.4, vie: [0.35, 0.6], taille: [0.09, 0.02], c: ['#ff5a2a', '#ffb347'], a: 1 }); }
    c.berserker = col;
  }
  if (c.regen && c.deroute == null && c.pv > 0 && !c.entracte) { /* (pas pendant la pause entre deux phases, 14/11/2026) */ const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + c.pvMax * c.regen * dt); if (c.st) { c.st.soins += c.pv - a0; c.st.menthe += c.pv - a0; } } /* le pot de Menthe */
  if (c.deroute != null) { /* a terre : le compte a rebours du saccage */
    c.deroute -= dt;
    /* (07/11/2026, « meme si tu meurs, si tes batiments finissent par tuer les monstres dans le temps imparti avant la fin de la manche, tu gagnes, tu ne perds
       pas », Mathieu) : toute la vague abattue par tes tours et ton arbalete pendant que tu es a terre, c'est gagne (la fin du combat plus bas s'en charge) ;
       sauf s'il reste un temps a jouer (un boss en plusieurs temps) : sans toi debout, la suite est perdue */
    const abattus = !c.file.length && !c.monstres.some((o) => o.etat === 'actif' || o.etat === 'grimpe');
    if (abattus && !(c.phases && c.phases.length) && !c.raid && !c.arene) { if (!c.sauveParDefenses) { c.sauveParDefenses = true; toast('Tes défenses ont abattu les derniers monstres pendant que tu étais à terre : la vague est gagnée !', 'or'); } }
    else if (c.deroute <= 0 || abattus) {
      c.monstres.forEach((o) => { if (o.etat === 'actif' || o.etat === 'grimpe') { pouf(o.x, o.m.position.y, o.z, 1.6, '#d8c8a8'); o.etat = 'mort'; o.t = 0; } }); /* ils repartent */
      finVague(false); return;
    }
  }
  c.attente -= dt; c.duree = (c.duree || 0) + dt;
  if (c.arene && c.file.length && c.attente <= 0) { for (let i = 0; i < 3 && c.file.length; i++) apparaitre(c.file.shift()); c.attente = 2.5; } /* l'Arene : ils sortent des herses trois par trois */
  else if (c.raid && c.file.length && c.attente <= 0) { apparaitre(c.file.shift()); c.attente = 1; } /* la simu VSA : un par seconde, chacun par sa case rouge, tout autour de la ferme (18/10/2026) */
  else if (c.groupe && c.file.length) { if (c.attente > 0 || c.deroute != null) {} else { /* la horde de la Phase 2 (04/11/2026) : un premier groupe, puis HORDE_RENFORT monstres toutes les HORDE_RYTHME s, qu'on les abatte ou non
       (05/11/2026, par Discord : « il faut en tuer pour qu'ils apparaissent ? c'est nul, trop facile de tempo », Mathieu ; avant, les renforts venaient a mesure
       qu'on les abattait) ; plus personne quand le perso est a terre */
    const foret = c.n > 9 * VAGUES_PALIER, nb = !c.horde ? c.groupe : foret ? RENFORT_FORET : HORDE_RENFORT; /* (la foret : ses renforts par 4 toutes les 3 s, 10/11/2026) */
    let sortis = 0; const regle = c.genre === 'vague' && BOSS_QUAND_IL_RESTE[c.n] != null; /* (vagues 95 et 100 : un boss attend dans la file, les autres monstres passent devant lui, bossRetenu ; ailleurs, l'ordre de la file comme avant) */
    for (let i = 0; i < nb && c.file.length; i++) { let k = 0; if (regle) { k = c.file.findIndex((t) => !MONSTRES[t].boss); if (k < 0) k = c.file.findIndex((t) => !bossRetenu(c, t)); if (k < 0) break; } const t = c.file.splice(k, 1)[0]; apparaitre(t); sortis++; if (MONSTRES[t].boss) toast(leNom(MONSTRES[t]) + ' en personne débarque avec sa troupe !', 'alerte'); }
    c.attente = sortis ? (foret ? RYTHME_FORET : HORDE_RYTHME) : 0.4; c.horde = true; } }
  else if (c.file.length && c.attente <= 0) { /* toute la vague tombe d'un coup */ const boss = c.file.find((t) => MONSTRES[t].boss); while (c.file.length) apparaitre(c.file.shift()); if (boss) toast(leNom(MONSTRES[boss]) + ' en personne débarque avec sa troupe !', 'alerte'); }
  c.monstres.forEach((o) => majMonstre(o, dt, s)); if (c.fin) return;
  majFumees(dt, s); majAfflictions(dt); if (combat !== c || c.fin) return;
  c.monstres = c.monstres.filter((o) => !(o.etat === 'mort' && !o.m.parent));
  if (c.deroute == null) { majInvoc(dt); majBouture(dt); majCawotteGeante(dt); majDragonnet(dt); majLegendaire(dt); } if (combat !== c || c.fin) return; if (c.deroute == null) majPerso(dt); if (combat !== c || c.fin) return; majVisee(s);
  const cb = c.cible && c.cible.etat === 'actif' ? c.cible : null; ANNEAU.visible = !!cb;
  if (cb) { ANNEAU.position.set(cb.x, cb.m.position.y + 0.04, cb.z); const rA = cb.d.distance ? Math.max(1, cb.d.ombre * 0.75) * 0.64 : cb.d.portee * (cb.allonge || 1); ANNEAU.scale.setScalar(rA * (1 + Math.sin(s * 4) * 0.02));
    const U = ANNEAU.userData, p = paysanMesh.position, dedans = !cb.d.distance && Math.hypot(p.x - cb.x, p.z - cb.z) <= rA; U.tirets.rotation.y = s * 0.5; U.fleches.rotation.y = -s * 0.3; U.fleches.children.forEach((o, k) => { const a = k / 4 * Math.PI * 2, r = 1.2 + Math.sin(s * 5) * 0.05; o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); });
    if (U.dedans !== dedans) { U.dedans = dedans; U.mats.forEach((m) => m.color.set(dedans ? '#ff5a3c' : '#f2b630')); } } /* (tirets et fleches tournent ; rouge quand tu es a sa portee, 01/11/2026) */
  /* (16/10/2026, « pour moi sa portee de coup au cac, c'etait le cercle jaune » : pour un monstre au corps a corps, le cercle jaune est maintenant sa portee exacte ; entre dedans, il te frappe) */
  majCombatHud();
  if (c.genre === 'ile' && ileBoss) c.monstres.forEach((o) => { if (o.etat !== 'actif' || o.d.vole) return; const q = bornerIle(o.x, o.z, o.d.boss ? 0.9 : 0.3, o.traverseT > 0); o.x = q[0]; o.z = q[1]; }); /* (traverse : un boss qui etait coince passe a travers le decor, il reste sur le sol) */ /* (les monstres aussi restent sur l'ile et butent sur le decor) */
  if (c.arene && lieu === 'arene') bornerMonstresArene(c); /* (le temple de la jungle : les monstres butent sur les statues, 28b-arene-temple.js) */
  if (c.genre === 'ile' && c.arene.infini) c.monstres.forEach((o) => { if (o.infini && o.etat !== 'mort' && o.pv < o.pvMax) o.pv = o.pvMax; }); /* (sa vie sans fin, meme sous un poison ou un sort qui ne passe pas par les coups, 21/11/2026) */
  if (c.genre === 'ile') { c.arene.t += dt; const pas = Math.floor(c.arene.t / ENRAGE_ILE.periode); if (pas > c.arene.pas) { c.arene.pas = pas; const b = c.monstres.find((o) => o.d.boss && o.etat === 'actif');
      const mR = 1 + ENRAGE_ILE.pas * pas; c.monstres.forEach((o) => { if (o.etat === 'mort') return; o.rageM = mR; if (o.deg0 != null && !o.d.boss) o.deg = Math.max(1, Math.round(o.deg0 * mR)); }); /* (sa troupe enrage avec lui) */
      if (b) { b.deg = Math.round(b.deg0 * mR); chiffre('Rage +' + Math.round(ENRAGE_ILE.pas * pas * 100) + ' %', new T.Vector3(b.x, b.m.position.y + b.haut + 0.5, b.z), 'gros'); if (pas === 1) toast(b.d.nom + ' enrage : toutes les ' + ENRAGE_ILE.periode + ' s, lui et sa troupe gagnent ' + Math.round(ENRAGE_ILE.pas * 100) + ' % de dégâts, de vitesse, d\'attaque et de sorts. Tiens bon !', 'alerte'); } } }
  if (!c.file.length && c.monstres.every((o) => o.etat === 'mort') && !c.monstres.some((o) => o.mort && o.mort.t < (o.mort.attente || 1.6))) { /* (un monstre volant qui tombe : on attend qu'il ait touche le sol, 31/10/2026 ; un boss : qu'il soit a terre, 01/11/2026) */
    if (c.genre === 'donjon' || c.genre === 'repaire') return; /* (l'ile-donjon : ses zones sortent au fil du chemin, 29c-ile-wabbits.js) */
    if (c.genre === 'ile') { finIleBoss(false, true); return; } /* (le boss est tombe : toute l'alliance l'a abattu) */
    if (c.dev && c.dev.suite && c.dev.suite.length) { c.victoire += dt; if (c.victoire > 1.2) { c.victoire = 0; const p = c.dev.suite.shift(); c.file = p.f.slice().sort(() => Math.random() - 0.5); c.total += p.f.length; c.attente = 2; toast('Arène dev, temps suivant : ' + p.nom + ' !', 'alerte'); majCombatHud(); } return; } /* (la vague 100 de l'Arene dev : ses temps suivants, 08/11/2026) */
    if (c.dev) { c.victoire += dt; if (c.victoire > 0.8) finDev(false, true); return; } /* (l'Arene dev : tous abattus, le bilan) */
    if (c.arene && !c.entracte) { c.victoire += dt; if (c.victoire > 0.8) { c.victoire = 0; vagueAreneTenue(c); } return; } /* l'Arene : la vague suivante */
    if (c.phases && c.phases.length) { if (!c.entracte) { c.entracte = true; c.repasEntracte = {}; ouvrirEntracte(); } else if (!(typeof AP_ICI !== 'undefined' && AP_ICI)) { if (modaleOuverte !== 'entracte') tempsSuivant(); } /* (les autres joueurs : comme avant, jusqu'a la sortie du 18/12) */ else if (modaleOuverte === null) { if (c.entracteFerme && !(c.arene && c.arene.choix)) tempsSuivant(); else { c.entracteFerme = false; ouvrirEntracte(); } } return; } /* (17/12/2026, « la vague 5 et 6 se sont lancees en meme temps, j'ai du choisir l'augmentation pendant que je me faisais deglinguer », Kazz au telephone : la suite ne part plus quand une autre fenetre a pris la place de l'entracte (fiche du perso, etc.) ni sans la carte choisie ; elle part quand le joueur ferme l'entracte lui-meme ; sinon l'entracte revient) */ /* (l'entracte, puis le temps suivant) */
    c.victoire += dt; if (c.victoire > 0.6) finVague(true); }
}
/* UNE LIGNE DE RECAP DE FIN DE COMBAT, la meme partout (vagues, simu VSA, Arene, ile des boss ; 16/10/2026 : l'Arene et l'ile etaient en gris, les vagues
   en couleur), chaque picto avec sa couleur */
const COULEURS_RECAP = { soin: '#3f9a4a', vitesse: '#3d8fd6', cadence: '#3d8fd6', tofu: '#d9443a', renfort: '#d9443a', rage: '#d9443a', vita: '#d9443a', degats: '#e07c0a', carreaux: '#2f9a8a', puissance: '#e0a10a', etoile: '#7a4fc9', casse: '#9a6a3a', kama: '#e0a31e', couronne: '#e0a10a' };
const ligneRecap = (e, t, v) => '<div class="rc-l' + (String(v).replace(/<[^>]*>/g, '').length > 22 ? ' large' : '') + '">' + picto(e, COULEURS_RECAP[e]) + '<span>' + t + '</span><b>' + v + '</b></div>';
/* le recap de la vague : sa duree, les monstres abattus, les degats donnes (toi, ta defense, ton Bouftou) et recus, le plus gros coup, les sorts lances */
function recapCombat(c) {
  const st = c.st; if (!st) return '';
  const d = Math.round(c.duree || 0), duree = d >= 60 ? Math.floor(d / 60) + ' min ' + String(d % 60).padStart(2, '0') + ' s' : d + ' s', pv = Math.max(0, Math.round(100 * c.pv / c.pvMax)), bats = Object.values(c.bats || {}).reduce((a, b) => a + b, 0);
  const l = ligneRecap, def = Math.round(st.def || 0);
  return '<div class="hdv-section">Le combat</div><div class="recap-combat">' + l('vitesse', 'Durée', duree) + l('tofu', 'Monstres abattus', st.tues + ' sur ' + c.total) +
    l('degats', 'Tes dégâts', fmt(Math.max(0, Math.round(st.inflige) - def))) + l('carreaux', 'Dégâts de tes défenses', fmt(def)) + l('puissance', 'Ton plus gros coup', fmt(Math.round(st.max))) +
    l('vita', 'Dégâts reçus', fmt(Math.round(st.recus))) + /* (24/12/2026, « attention aux textes qui sont coupés », Mathieu : un seul chiffre par ligne, plus de parenthèse derrière) */ l('vita', 'Vie à la fin', pv + ' %') + l('soin', 'Soins reçus', fmt(Math.round(st.soins || 0))) + (st.menthe >= 1 ? l('soin', 'Dont Menthe', fmt(Math.round(st.menthe))) : '') + l('etoile', 'Sorts et ultis lancés', st.sorts) + (bats ? l('casse', 'Dégâts sur tes bâtiments', fmt(Math.round(bats))) : '') + '</div>' + detailCombat(c);
}
/* LA MOITIE DU BUTIN PERDUE (12/11/2026 au soir, « quand on perd une vague, on peut reduire le drop ? genre le diviser par deux ? », puis « je te laisse gerer »,
   Mathieu) : le butin tombe pendant le combat ; vague perdue OU fuie (sinon on fuirait juste avant de tomber pour tout garder), on n'en garde que la moitie :
   ressources (la moitie, et pile ou face pour l'impaire) et pieces de panoplie, rares comprises (la moitie, tirees au hasard). Les legendaires et les armes
   des boss restent acquises (un boss abattu). Une piece deja sortie du sac (equipee entre-temps) est gardee. Pas la simu VSA, ni l'Arene ni l'ile (sans butin). */
function perdreMoitieButin(c) {
  const L = c.loot, P = { res: [], objets: [] }; if (!L) return P; const moitie = (n) => Math.floor(n / 2) + (n % 2 && Math.random() < 0.5 ? 1 : 0);
  Object.keys(L.res).forEach((r) => { const n = L.res[r], x = Math.min(moitie(n), S_.grange[r] || 0); if (x <= 0) return; S_.grange[r] -= x; L.res[r] = n - x; if (!L.res[r]) delete L.res[r]; P.res.push([r, x]); });
  const T0 = L.objets.filter((k) => obj(k) && !obj(k).leg && !/^arme-/.test(baseObjet(k)) && (S_.sac[k] || 0) > 0).sort(() => Math.random() - 0.5), x = moitie(T0.length);
  T0.slice(0, x).forEach((k) => { S_.sac[k]--; if (!S_.sac[k]) delete S_.sac[k]; if (S_.neufs && S_.neufs[k]) { S_.neufs[k]--; if (!S_.neufs[k]) delete S_.neufs[k]; S_.nouveaux = Math.max(0, (S_.nouveaux || 0) - 1); } const i = L.objets.indexOf(k); if (i >= 0) L.objets.splice(i, 1); P.objets.push(k); });
  if (P.objets.length) rendreHaut(); return P;
}
/* ce que les voleurs de VSA avaient sur eux (15/11/2026) : les pieces, puis les ressources et les Brassards, comme le butin d'une vague */
function trouveSurEux(L) {
  if (!L || (!(L.objets || []).length && !Object.keys(L.res || {}).length)) return '';
  return '<div class="hdv-section">Trouvé sur eux</div>' + lignesButin(L.objets || [], true, true) +
    Object.entries(L.res || {}).map(([r, n]) => '<div class="art">' + ico(r) + '<div><b>' + n + ' ' + nomRessources(r, n) + '</b><div class="desc">À la grange, se vend à l\'HDV (' + fmt(Math.round(prix(r))) + ' ' + KAMA + ' pièce).</div></div>' +
      ((S_.grange[r] || 0) > 0 ? '<div class="act"><button class="btn discret" data-vendre-res="' + r + '" data-n="' + Math.min(n, S_.grange[r]) + '">Vendre ' + fmt(Math.round(Math.min(n, S_.grange[r]) * prix(r))) + ' ' + KAMA + '</button></div>' : '<div></div>') + '</div>').join('');
}
function finVague(gagne, fuite) {
  if (!combat || combat.fin) return; if (combat.arene) { finArene(true); return; }
  const c = combat; if (!fuite) son(gagne ? 'victoire' : 'defaite'); const n = c.n, rejoue = S_.vague.num > vaguesOuvertes() || c.rejoueBoss != null || !!c.essai101 || c.rejoueVague != null; /* (un essai de la vague 101 ne fait pas avancer, 22/11/2026) */
  nettoyerCombat(c, c.deroute != null); /* (le perso ne se releve que s'il etait a terre ; en pleine charge, sa charge finit d'elle-meme) */
  if (c.raid) { S_.simuDue = false; partirOmeho((c.butin || []).length > 0); } /* (Omeho s'en va avec sa troupe : ravi s'ils ont vole quelque chose, vexe sinon) */
  if (c.raid) { /* le Raid VSA : une prime par voleur abattu ; si on fuit, chaque voleur encore la emporte sa part */
    if (fuite) c.monstres.forEach((o) => { if (o.etat === 'mort') return; if (o.porte) c.butin.push(o.porte); else if (!o.fuite) { const r = volerRaid(o.d.vole); if (r) c.butin.push(r); } }); /* tu fuis : ceux qui sont encore la repartent avec leur part */
    const f = forceVoleur(), prime = kamasGagnes(c.tues * (15 + 5 * f)); S_.kamas += prime; /* la prime d'un raid entier : environ la moitie des kamas d'une vague du meme moment */ if (c.tues) gagnerXp(c.tues * 10 * XP_COMBAT, false, true);
    /* « c'est pas tres clair, on sait pas si y'a vraiment des voleurs qui ont reussi a s'echapper et avec combien de butin » (Mathieu, 12/10/2026) :
       le bilan dit maintenant combien se sont enfuis, ce qui est perdu pour de bon (et ce que ca vaut), et ce qui a ete repris sur les voleurs abattus */
    const somme = (L) => { const t = {}; L.forEach((r) => { (t[r.id] = t[r.id] || { nom: r.nom, n: 0 }).n += r.n; }); return Object.entries(t); };
    const liste = (E) => E.map(([, r]) => r.n + ' ' + r.nom).join(', '), valeur = (E) => E.reduce((v, [id, r]) => v + r.n * prix(id), 0);
    const perdu = somme(c.butin), enfuis = Math.max(0, (c.total || c.tues) - c.tues), vPerdu = valeur(perdu);
    /* « faut trop lire pour voir ce que l'on a gagne / perdu » (Mathieu, 13/10/2026) : la proposition C, en vignettes. Les tetes des voleurs (barrees : abattus,
       fleche : enfuis), puis une vignette par gain (vert), par recolte reprise (blanc) et par recolte volee (rouge), gros chiffres et presque pas de texte */
    const tetes = Math.min(c.tues + enfuis, 27), abattus = Math.max(0, tetes - enfuis); /* (15/11/2026, « j'ai tout tue apparemment mais j'ai quand meme perdu des ressources », Mathieu : 14 tetes au plus, remplies d'abord par les abattus, et les enfuis n'apparaissaient plus des 14 voleurs abattus ; toutes les tetes, sur trois rangees, les enfuis toujours visibles) */
    const vol = '<div class="bv-vol">' + Array.from({ length: tetes }, (_, k) => '<span class="' + (k < abattus ? 'abattu' : 'enfui') + '"><img src="assets/icones/voleur.png?v=' + VERSION_MODELES + '" alt=""></span>').join('') + '</div><div class="bv-leg">' + c.tues + ' abattu' + (c.tues > 1 ? 's' : '') + ', ' + (enfuis ? enfuis + ' enfui' + (enfuis > 1 ? 's' : '') : 'aucun enfui') + '</div>';
    const vignette = (cls, icone, chiffre, texte) => '<div class="bv-t ' + cls + '"><img src="assets/icones/' + icone + '.png?v=' + VERSION_MODELES + '" alt=""><b>' + chiffre + '</b><span>' + texte + '</span></div>';
    const V = [];
    if (prime) V.push(vignette('g', 'kama', '+' + fmt(prime), 'prime'));
    if (c.lootV && c.lootV.kamas) V.push(vignette('g', 'kama', '+' + fmt(c.lootV.kamas), 'trouvés sur eux'));
    /* « on comprend pas si j'ai perdu 12 fraises de ma grange ou si perdu + repris » (Mathieu, 16/10/2026) : une vignette par recolte prise. En gros, ce qui
       manque vraiment dans la grange (0 : tout repris sur les voleurs abattus), en dessous ce qu'ils avaient pris et ce que tu as repris */
    const pris = {}; [[c.recup || [], 'repris'], [c.butin, 'perdu']].forEach(([L, k]) => L.forEach((r) => { const o = pris[r.id] = pris[r.id] || { nom: r.nom, repris: 0, perdu: 0 }; o[k] += r.n; }));
    Object.entries(pris).sort(([a, x], [b, y]) => y.perdu * prix(b) - x.perdu * prix(a) || y.repris - x.repris).forEach(([id, r]) =>
      V.push(vignette(r.perdu ? 'p' : 'g', id, r.perdu ? '−' + fmt(r.perdu) : '0', r.nom + ' en moins<small>pris ' + fmt(r.perdu + r.repris) + ' · repris ' + fmt(r.repris) + '</small>' + (r.perdu && prix(id) ? '<small>≈ ' + fmt(r.perdu * prix(id)) + ' kamas</small>' : ''))));
    if (!Object.keys(pris).length) V.push(vignette('g', 'grange', '0', 'rien de volé'));
    /* « il faudrait aussi indiquer combien on a gagne / perdu au total sur cette attaque » (Mathieu, 13/10/2026) : la prime et les kamas trouves, moins la valeur
       des recoltes volees au prix de l'HDV (les recoltes reprises reviennent dans la grange : elles ne comptent pas) */
    const bilan = prime + ((c.lootV && c.lootV.kamas) || 0) - vPerdu;
    const pied = '<div class="bv-pied"><div class="bv-bilan ' + (bilan >= 0 ? 'plus' : 'moins') + '"><img src="assets/icones/kama.png?v=' + VERSION_MODELES + '" alt=""><div class="bv-txt"><span>Bilan de l\'attaque</span>' + (vPerdu ? '<small>récoltes perdues au prix de l\'HDV</small>' : '') + '</div><b>' + (bilan >= 0 ? '+' : '−') + fmt(Math.abs(bilan)) + ' kamas</b></div><button class="btn kamas" data-fermer>Retour à la ferme</button></div>';
    ouvrirModale('vague-fin', entete(perdu.length ? 'Simu VSA terminée' : 'Simu VSA repoussée !') + vol + '<div class="bv-tuiles" style="--n:' + (V.length < 5 ? V.length : V.length < 7 || V.length === 9 ? 3 : 4) + '">' + V.join('') + '</div>' + trouveSurEux(c.lootV) + recapCombat(c) + pied); /* (le recap du combat, comme apres une vague, 16/10/2026) */ memoriserCombat();
    rendreHaut(); rendreGrange(); sauver(); return;
  }
  { const max = statsPerso().pvMax, reste = Math.max(0, Math.min(max, Math.round(c.pv))); S_.pv = gagne || fuite ? Math.max(c.deroute != null ? Math.round(max * VIE_APRES_DEFAITE) : 1, reste) : Math.max(Math.round(max * VIE_APRES_DEFAITE), reste); } /* (gagnee a terre, 07/11/2026 : il se releve avec autant de vie qu'apres une defaite) */
  if (!gagne && !c.raid) { compter(fuite ? 'fuites' : 'defaites'); const D = S_.defaitesVague || (S_.defaitesVague = {}), k = c.rejoueBoss != null ? (c.difficile ? 'dur' : 'rejoue') + (c.rejoueBoss + 1) : c.rejoueVague != null ? 'refait' + n : String(n); D[k] = (D[k] || 0) + 1; } /* (ou les joueurs perdent, vague par vague : pour regler la difficulte sur de vrais joueurs, 15/10/2026) */ /* la vie qui reste ; perdu : il revient a 30 % au moins */
  let corps;
  if (gagne) {
    const g = c.rejoueBoss != null ? gainsBoss(c.rejoueBoss) : c.rejoueVague != null ? { kamas: 0, xp: 0 } : gainsVague(n, rejoue); /* (une vague refaite : le butin des monstres seul, 27/11/2026) */ if (c.rejoueBoss != null) { S_.bossFois = S_.bossFois || {}; S_.bossFois[c.rejoueBoss] = (S_.bossFois[c.rejoueBoss] || 0) + 1; } S_.kamas += g.kamas; compter('vagues'); if (!rejoue) { S_.vague.num = n + 1; if (n < VAGUES_TOTAL) S_.vague.prepa = Date.now() + PREPA_VAGUE * MIN; } gagnerXp(g.xp, false, true); g.xpVrai = gagnerXp.dernier; /* « 12 xp a la vague 33, mouais » (Mathieu, 12/10/2026) : le frein ne touche plus les vagues gagnees */
    const P = palierDe(n), finPalier = !rejoue && n % VAGUES_PALIER === 0;
    const suite = S_.vague.num > vaguesOuvertes() ? '<p style="font-size:.82rem;font-weight:600">' + leNom(MONSTRES[PALIERS_TOUS[P].boss]) + ' est tombé' + ac(MONSTRES[PALIERS_TOUS[P].boss]) + ' : tous les paliers sont terminés. La suite arrive bientôt.</p>'
      : '<p style="font-size:.82rem;font-weight:600">' + (finPalier ? leNom(MONSTRES[PALIERS_TOUS[P].boss]) + ' est tombé' + ac(MONSTRES[PALIERS_TOUS[P].boss]) + ' ! ' + (P === 4 ? '<b>Phase 1 terminée.</b> Place à la <b>Phase 2</b> : ' + PALIERS_TOUS[P + 1].nom + ', et ton niveau maximum passe à 60. ' : 'Place ' + (P + 1 < 5 ? 'au ' : 'à la ') + nomPalier(P + 1).toLowerCase() + ' : ' + PALIERS_TOUS[P + 1].nom + ', et ton niveau maximum passe à ' + Math.min(capHaut(), 50 + 10 * (P - 3)) + '. ') : '') + 'La vague ' + S_.vague.num + ' t\'attend : ' + compoVague(S_.vague.num).map(([t, k]) => k + ' ' + (k > 1 ? pluriel(MONSTRES[t].nom) : MONSTRES[t].nom)).join(', ') + '.</p>';
    corps = entete(c.rejoueBoss != null ? (c.difficile ? 'Revanche DIFFICILE gagnée : ' : 'Revanche gagnée : ') + MONSTRES[PALIERS_TOUS[c.rejoueBoss].boss].nom + ' !' : 'Vague ' + n + ' gagnée !') + '<div class="art">' + ico('kama') + '<div><b>+' + fmt(g.kamas) + ' ' + KAMA + ' et +' + fmt(g.xpVrai != null ? g.xpVrai : g.xp) + ' points d\'expérience</b><div class="desc">Il te restait ' + Math.ceil(c.pv) + ' PV sur ' + c.pvMax + '.' + '</div></div><div></div></div>' + suite;
  } else {
    const champs = S_.cases.filter((x) => x.type === 'champ' && x.c).sort((a, b) => recolte(b) * prix(b.c) - recolte(a) * prix(a.c));
    const epargne = typeof rvGratuit === 'function' && !!rvGratuit(c); /* (02/12/2026, « Oui, champs épargnés », Mathieu : une vague refaite ne coute rien a la ferme) */
    let perte = epargne ? (typeof combatCMde === 'function' && combatCMde(c) ? 'Combat refait' : 'Vague refaite') + ' : tes champs sont épargnés.' : 'Ils n\'ont trouvé aucune culture à saccager.';
    if (champs.length && !epargne) { const p = champs[0], nom = PAR_ID[p.c].nom; c.saccage = { c: p.c, n: recolte(p) }; Object.assign(p, champVide()); rendreCase(p.id); perte = 'Ils ont saccagé ton champ ' + de(nom) + ' en repartant.'; }
    S_.vague.repos = 0; /* (plus de repos apres une vague perdue, 25/11/2026) */
    if (c.deroute != null) { const touches = Object.keys(c.bats || {}).filter((k) => c.bats[k] > 0); perte += touches.length ? ' Pendant que tu étais à terre, ils ont frappé ' + touches.map((k) => nomBat(k) + (enRuine(k) ? ' (en ruine)' : '')).join(', ') + ' : répare avant la prochaine vague.' : ' Pendant que tu étais à terre, ta défense les a tenus loin de tes bâtiments.'; }
    corps = entete(fuite ? 'Tu as fui la vague ' + n : 'Vague ' + n + ' perdue') + '<div class="art">' + ico(classeDe()) + '<div><b>' + perte + '</b><div class="desc">' + (fuite ? 'Tu peux relancer quand tu veux.' : 'Tu peux relancer tout de suite ; ton perso revient à ' + Math.round(VIE_APRES_DEFAITE * 100) + ' % de vie au moins : bois un pot de gelée pour repartir plus fort. Monte de niveau en cultivant, ou équipe la grange d\'une arbalète.') + '</div></div><div></div></div>';
  }
  corps += recapCombat(c); /* « recap fin de combat » (testeurs, 12/10/2026) */
  const perduB = !gagne && !c.raid ? perdreMoitieButin(c) : null; /* (la moitie du butin, vague perdue ou fuie, 12/11/2026) */
  const relH = typeof htmlReliquesTombees === 'function' ? htmlReliquesTombees(c) : ''; /* (13/12/2026, « il faudrait qu'elle apparaisse comme les autres legendes tout en haut, pas en bas de tous les items », Mathieu : la relique ouvre le butin) */
  if (relH && !(c.loot && (Object.keys(c.loot.res).length || c.loot.objets.length))) corps += '<div class="hdv-section">Butin</div>' + relH;
  if (c.loot && (Object.keys(c.loot.res).length || c.loot.objets.length)) corps += '<div class="hdv-section">Butin</div>' + relH + /* une ligne par objet et par ressource, chacun avec son icone (demande de Mathieu, 11/10/2026) */
    lignesButin(c.loot.objets, true, true) + /* (l'etoile seulement sur les pieces rares : avant, toutes en avaient une, « c'est trompeur », Mathieu, 23/10/2026 ; le jet, le tri par rarete et la ligne doree : lignesButin, 03/11/2026) */
    Object.entries(c.loot.res).map(([r, n]) => '<div class="art">' + ico(r) + '<div><b>' + n + ' ' + PAR_ID[r].nom + '</b><div class="desc">À la grange, se vend à l’HDV (' + fmt(Math.round(prix(r))) + ' ' + KAMA + ' pièce).</div></div>' +
      ((S_.grange[r] || 0) > 0 ? '<div class="act"><button class="btn discret" data-vendre-res="' + r + '" data-n="' + Math.min(n, S_.grange[r]) + '">Vendre ' + fmt(Math.round(Math.min(n, S_.grange[r]) * prix(r))) + ' ' + KAMA + '</button></div>' : '<div></div>') + '</div>').join(''); /* (vendre sur place ce qu'on vient de ramasser, 04/11/2026) */
  if (perduB && (perduB.res.length || perduB.objets.length)) corps += '<div class="hdv-section">Butin perdu avec la vague</div><p style="font-size:.8rem;font-weight:600;margin:0 0 6px">' + (fuite ? 'Tu as fui' : 'Vague perdue') + ' : tu ne gardes que la moitié de ce qui est tombé (les légendaires et les armes de boss restent à toi).</p>' +
    perduB.objets.map((k) => '<div class="art">' + icoObjet(k) + '<div><b>' + (obj(k).rare ? '<span class="badge-butin rare">★ Rare</span>' : '') + obj(k).nom.replace(/ ★$/, '') + '</b><div class="desc">Perdue avec la vague.</div></div><div></div></div>').join('') +
    perduB.res.map(([r, n]) => '<div class="art">' + ico(r) + '<div><b>-' + n + ' ' + PAR_ID[r].nom + '</b><div class="desc">Perdu' + (n > 1 ? 's' : '') + ' avec la vague.</div></div><div></div></div>').join('');
  if (perduB) perduB.objets.forEach((k) => { if (S_.jets && !(S_.sac[k] > 0) && !Object.values(S_.equip || {}).includes(k)) delete S_.jets[k]; }); /* (le jet de la piece perdue, une fois affichee) */
  { const V = Object.entries(c.cultures || {}); if (V.length || c.saccage) corps += '<div class="hdv-section">Cultures perdues</div>' + /* une ligne par culture, comme les batiments (19/10/2026) */
    V.map(([id, v]) => '<div class="art">' + ico(id) + '<div><b>' + PAR_ID[id].nom + ' : -' + v.n + ' récolte' + (v.n > 1 ? 's' : '') + '</b><div class="desc">' + (v.par.every((t) => t === 'tofu') ? 'Picorée' : 'Grignotée') + (v.n > 1 ? 's' : '') + ' par ' + v.par.map((t) => 'les ' + pluriel(MONSTRES[t].nom)).join(' et ') + ', soit environ ' + fmt(Math.round(v.n * prix(id))) + ' ' + KAMA + ' à l\'HDV.</div></div><div></div></div>').join('') +
    (c.saccage ? '<div class="art">' + ico(c.saccage.c) + '<div><b>Champ ' + de(PAR_ID[c.saccage.c].nom) + ' saccagé : -' + c.saccage.n + ' récolte' + (c.saccage.n > 1 ? 's' : '') + '</b><div class="desc">Tout le champ, en repartant après ta défaite, soit environ ' + fmt(Math.round(c.saccage.n * prix(c.saccage.c))) + ' ' + KAMA + ' à l\'HDV.</div></div><div></div></div>' : ''); }
  if (c.bats) { const L = Object.entries(c.bats); if (L.length) corps += '<div class="hdv-section">Bâtiments touchés</div>' + L.map(([k, n]) => '<div class="art">' + ico(ICO_BAT[typeCle(k)]) + '<div><b>' + Maj(nomBat(k)) + (enRuine(k) ? ' : en ruine' : ' : -' + fmt(n) + ' PV') + '</b><div class="desc">' + (enRuine(k) ? PERTE_RUINE[typeCle(k)] : 'Il lui reste ' + fmt(pvBat(k)) + ' PV sur ' + fmt(pvMaxBat(k)) + '.') + '</div></div><div class="act"><button class="btn kamas" ' + (enRuine(k) ? 'data-reconstruire="' + k + '">Reconstruire ' + fmt(coutReconstruire(k)) : 'data-reparer="' + k + '">Réparer ' + fmt(coutReparer(k))) + ' ' + KAMA + '</button></div></div>').join('');
    const aFaire = L.map(([k]) => k).filter((k) => degatsBat(k) || enRuine(k)), total = aFaire.reduce((t, k) => t + (enRuine(k) ? coutReconstruire(k) : coutReparer(k)), 0);
    if (aFaire.length >= 2) corps += '<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn kamas" data-tout-reparer="' + aFaire.join(',') + '">Tout réparer ' + fmt(total) + ' ' + KAMA + '</button></div>'; }
  ouvrirModale('vague-fin', corps + '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn discret" data-fermer>Retour à la ferme</button>' + (gagne && !S_.ulti && niveau(S_.xp) >= NIV_ULTI ? '<button class="btn kamas" data-voir-ulti>Choisir mon ulti</button>' : '') + '<button class="btn kamas" data-voir-vagues>Voir les vagues</button></div>'); memoriserCombat();
  rendreHaut(); rendreGrange(); rendreCasesBulles(); sauver();
}


/* L'HISTORIQUE DES DEGATS (15/11/2026, « ce serait bien d'avoir un historique aussi, que tu puisses cliquer pour voir le detail des degats recus (par qui, etc.) et des degats
   qu'on a infliges (auto-attaque, sorts, etc.) », Mathieu) : sous « Le combat » de chaque bilan, un bloc qui s'ouvre d'un clic (un <details> : il marche aussi dans un bilan
   relu depuis les messages). Chaque coup est range selon ce qui l'a lance : SRC_DEG, pose par les fonctions du perso, de ses invocations et de ses defenses (plus bas), et
   transmis aux effets differes (effets, setTimeout) ; le venin et la fumee par leur src ; les coups recus, par monstre */
let SRC_DEG = null;
function noterDegats(src, n, nom) {
  const c = combat; if (!c || !(n > 0)) return; const H = c.histo || (c.histo = { infl: {}, recu: {} });
  const k = nom || (src === 'venin' ? 'Venin' : src === 'fumee' ? 'Poison du Koulosse' : SRC_DEG || (src === 'def' ? 'Tes d\u00e9fenses' : 'Autres')), h = H.infl[k] || (H.infl[k] = { n: 0, coups: 0, max: 0 });
  h.n += n; h.coups++; if (n > h.max) h.max = n;
}
function noterRecu(mo, n) {
  const c = combat; if (!c || !(n > 0)) return; const H = c.histo || (c.histo = { infl: {}, recu: {} });
  const k = (mo && mo.d && mo.d.nom) || 'Autre', h = H.recu[k] || (H.recu[k] = { n: 0, coups: 0, max: 0 }); h.n += n; h.coups++; if (n > h.max) h.max = n;
}
function detailCombat(c) {
  const H = c && c.histo, EQ = H && H.equipe && Object.keys(H.equipe).length ? H.equipe : null; if (!H || (!Object.keys(H.infl).length && !Object.keys(H.recu).length && !EQ)) return '';
  const tab = (O, titre, col) => { const L = Object.entries(O).sort((a, b) => b[1].n - a[1].n), T = L.reduce((t, [, h]) => t + h.n, 0); if (!L.length) return '';
    return '<div class="dc-titre">' + titre + ' : ' + fmt(Math.round(T)) + '</div><table class="dc-table"><tr><th>' + col + '</th><th>D\u00e9g\u00e2ts</th><th>Part</th><th>Coups</th><th>Plus gros</th></tr>' +
      L.map(([k, h]) => '<tr><td>' + echapper(k) + '</td><td>' + fmt(Math.round(h.n)) + '</td><td>' + Math.round(100 * h.n / (T || 1)) + ' %</td><td>' + fmt(h.coups) + '</td><td>' + fmt(Math.round(h.max)) + '</td></tr>').join('') + '</table>'; };
  let equipe = ''; if (EQ) { const moi = Object.values(H.infl).reduce((t, h) => ({ n: t.n + h.n, coups: t.coups + h.coups, max: Math.max(t.max, h.max) }), { n: 0, coups: 0, max: 0 }), O = { Toi: moi }; Object.keys(EQ).forEach((k) => { O[k] = EQ[k]; }); equipe = tab(O, 'D\u00e9g\u00e2ts de l\u2019\u00e9quipe', 'Joueur'); } /* (01/12/2026 : le labo a plusieurs, les coups des allies a part, 29zs) */
  return '<details class="detail-combat"><summary>Voir le d\u00e9tail des d\u00e9g\u00e2ts</summary>' + equipe + tab(H.infl, EQ ? 'Tes d\u00e9g\u00e2ts inflig\u00e9s' : 'D\u00e9g\u00e2ts inflig\u00e9s', 'Source') + tab(H.recu, 'D\u00e9g\u00e2ts re\u00e7us', 'Monstre') + '</details>';
}
{ /* la source suit les effets differes : une fleche en vol, une boule de feu, un coup qui part au bout de l'elan */
  const avecSource = (nom, f) => function (...a) { const p = SRC_DEG, s1 = SRC_DEG = typeof nom === 'function' ? nom.apply(this, a) : nom, e1 = !!window.SOURCE_DEBUT && window.SOURCE_DEBUT(s1); try { return f.apply(this, a); } finally { SRC_DEG = p; if (e1) window.SOURCE_FIN(); /* (le Stratège du Iop : ses sorts de zone le touchent aussi, 29zzzzzzv-sort120-iop.js) */
    const A = typeof paysanMesh !== 'undefined' && paysanMesh && paysanMesh.userData.attaque; if (s1 && A && A.surFrappe && !A.surFrappe.srcDeg) { const g = avecSource(s1, A.surFrappe); g.srcDeg = s1; A.surFrappe = g; } } }; /* (le coup part au bout de l'elan, plus tard : sa source le suit) */
  const push0 = effets.push; effets.push = function (...fs) { const s0 = SRC_DEG; return push0.apply(this, s0 ? fs.map((f) => (typeof f === 'function' ? avecSource(s0, f) : f)) : fs); };
  const st0 = window.setTimeout; window.setTimeout = function (f, ...r) { const s0 = SRC_DEG; return st0.call(window, s0 && typeof f === 'function' ? avecSource(s0, f) : f, ...r); };
  const NOMS_SORT = { cra: 'Fl\u00e8che per\u00e7ante', iop: 'Bond du Iop', osa: 'Invocation du Bouftou', enu: 'Veine d\'or', roub: 'Tir en \u00e9ventail', sacri: 'Saign\u00e9e' };
  majPerso = avecSource('Coups automatiques', majPerso);
  BOUTONS_SORT.sort.tirer = avecSource(() => NOMS_SORT[classeDe()] || 'Sort de classe', BOUTONS_SORT.sort.tirer);
  [30, 60, 90, 120].forEach((n) => { const B = BOUTONS_SORT['b' + n]; if (B) B.tirer = avecSource(() => { const S = sortBase(n); return S ? S.nom : 'Sort de base'; }, B.tirer); }); /* (24/12/2026 : un sort 30, 60 ou 90 porte son nom dans le bilan, il tombait dans « Autres ») */
  window.sourceUlti = (id, f) => avecSource('Ulti : ' + nomUlti(id), f)(); /* (les ultis du Roublard et de l'Enutrof, lances par leur propre fichier : ils tombaient dans « Autres ») */
  window.avecSourceDeg = avecSource; /* (pour l'enveloppe commune de tous les sorts legendaires, 29zzzzzh-cristaux-refaits.js) */
  window.sourceSortClasse = (f) => avecSource(() => NOMS_SORT[classeDe()] || 'Sort de classe', f); /* (le Roublard et l'Enutrof posent leur sort par-dessus, plus tard : 29zzz-sorts-base.js le remet) */
  executerUlti = avecSource((id) => 'Ulti : ' + (ULTIS[id] ? nomUlti(id) : id), executerUlti);
  executerLeg = avecSource((emp) => { const cle = legDe(emp), S = cle && sortLeg(cle); return 'Sort l\u00e9gendaire : ' + (S ? S.nom : emp); }, executerLeg);
  majInvoc = avecSource('Bouftou invoqu\u00e9', majInvoc); majBouture = avecSource('Bouture', majBouture); majDragonnet = avecSource('Dragonnet', majDragonnet);
  majTours = avecSource('Tours de d\u00e9fense', majTours); viserArbalete = avecSource('Arbal\u00e8te', viserArbalete); majEpouvantail = avecSource('P\u00e9pito-Tron', majEpouvantail);
  if (typeof majGardien === 'function') majGardien = avecSource('Gardien', majGardien);
}
