'use strict';
/* SEUL : REPRENDRE LE LABORATOIRE OU L'ARCHIPEL D'AMBRE APRES UN RECHARGEMENT DE LA PAGE (30/12/2026). Au telephone, une page peut se recharger toute seule en pleine partie : tout etait perdu.
   Le Repaire le permettait deja (29zzzzzs), le labo a plusieurs aussi (29zzp). MEMES REGLES PARTOUT : dix minutes pour revenir, deux fois par partie au plus, toute la vie rendue ; ce qui est
   fini le reste, la salle ou l'ilot en cours repart du debut, un coffre deja pris ne revient pas, un coffre pose et pas ramasse va dans le sac. L'avancee est notee dans le navigateur, effacee a
   la fin de la partie ; jamais en mode test ni a plusieurs. Comptes de test (compteTest). */
const REPRISES_SEUL = { age: 600000, max: 2, L: [], carte: null, enCours: false };
{
  const R = REPRISES_SEUL, qui = () => (S_ && S_.perso ? S_.perso.nom + '|' + S_.perso.classe : ''), ouvert = () => typeof compteTest === 'function' && compteTest() && !MODE_TEST;
  const effacer = (o) => { try { localStorage.removeItem(o.cle); } catch (e) { /* rien */ } };
  const lire = (o) => { try { const m = JSON.parse(localStorage.getItem(o.cle) || 'null'); return m && m.qui === qui() && o.valide(m) ? m : null; } catch (e) { return null; } };
  const noter = () => { try { if (!ouvert() || R.enCours) return; R.L.forEach((o) => { if (o.dedans()) localStorage.setItem(o.cle, JSON.stringify(Object.assign(o.photo(), { qui: qui(), h: horlogeJeu.reel(), n: o.n }))); }); } catch (e) { /* rien */ } };
  setInterval(noter, 2000); window.addEventListener('pagehide', noter);
  /* ce qu'on ne reprend plus (abandon, trop tard, deja fini) : les coffres laisses au sol vont dans le sac */
  const clore = (o, m, dit) => { effacer(o); let n = 0; try { n = o.ranger(m); } catch (e) { /* rien */ } if (n) toast((dit ? dit + ' ' : '') + (n > 1 ? 'Tes coffres sont' : 'Ton coffre est') + ' dans ton sac (Perso).', 'or'); else if (dit) toast(dit); };
  const cacher = () => { if (R.carte) { R.carte.remove(); R.carte = null; } };
  const possible = () => ouvert() && !enAccueil && !modaleOuverte && !combat && lieu === 'ferme' && !VOYAGE.depart && !VOYAGE.retour && !R.enCours && !(typeof MULTI !== 'undefined' && MULTI.role) && !document.querySelector('.invit-groupe:not(#reprise-seul)');
  setInterval(() => { try { if (!possible()) { cacher(); return; }
    for (const o of R.L) { const m = lire(o); if (!m) continue; if (o.finie(m)) { clore(o, m, o.motFini); continue; } if (horlogeJeu.reel() - (+m.h || 0) > R.age) { clore(o, m, ''); continue; } if ((m.n || 0) >= R.max) { clore(o, m, 'Partie déjà reprise ' + R.max + ' fois : elle s’arrête là.'); continue; }
      if (R.carte && R.carte.dataset.de === o.cle) return; cacher(); const el = R.carte = document.createElement('div'); el.className = 'invit-groupe'; el.id = 'reprise-seul'; el.dataset.de = o.cle;
      el.innerHTML = '<div class="ig-txt"><b>' + o.titre + '</b><small>' + o.texte(m) + '</small></div><div class="ct-act"><button class="btn discret" data-reprise-seul="0">Abandonner</button><button class="btn kamas" data-reprise-seul="1">Reprendre</button></div>';
      document.body.appendChild(el); son('quete'); return; }
    cacher(); } catch (e) { /* rien */ } }, 1000);
  { const st = document.createElement('style'); st.textContent = '#reprise-seul{width:min(400px, calc(100% - 24px))}#reprise-seul .ct-act{flex:1 0 100%;justify-content:flex-end}'; document.head.appendChild(st); }
  document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-reprise-seul]') : null; if (!b || !R.carte) return; ev.stopPropagation();
    const o = R.L.find((q) => q.cle === R.carte.dataset.de), m = o && lire(o); cacher(); if (!m) return; if (b.dataset.repriseSeul !== '1') { clore(o, m, 'Partie abandonnée.'); return; }
    try { fermerModale(); } catch (e) { /* rien */ } R.enCours = true; o.reprendre(m).then((ok) => { if (ok) o.n = (m.n || 0) + 1; }).catch((e) => console.warn('reprise', e)).then(() => { R.enCours = false; }); }, true);
  const jusqua = async (f, n) => { for (let k = 0; k < n && !f(); k++) await attendreMs(100); return !!f(); }, pluriel = (n, u, p) => n + ' ' + (n > 1 ? p : u);

  /* ---------- le laboratoire ---------- */
  const L = { cle: 'ferme-labo-seul', n: 0, titre: 'Ton labo t’attend', motFini: 'Le Docteur est tombé !',
    valide: (m) => Array.isArray(m.salles), finie: (m) => !!(m.salles[4] && m.salles[4][1]), ranger: (m) => rangerSolReprise(m),
    dedans: () => laboSeulSuivi() && !REPRISE_C.enCours && !donjonEtat.arrivee && donjonEtat.gagne == null && !!donjonEtat.butinPret,
    photo: () => Object.assign(photoRepriseLabo(), { B: BILAN_L && BILAN_L.E === donjonEtat ? { depart: BILAN_L.depart, coffres: BILAN_L.coffres } : null }),
    texte: (m) => { const n = m.salles.filter((s) => s && s[1]).length; return (n ? pluriel(n, 'salle finie', 'salles finies') + ' sur 5' : 'Tu repars de là où tu étais') + (m.cle && !n ? ', la clé en poche' : '') + ', toute ta vie rendue.'; },
    reprendre: async (m) => { if (laboFermePourMoi()) { toast('Le laboratoire est fermé pour le moment.', 'alerte'); return false; }
      const Q = REPRISE_C.enCours = { m: Object.assign({}, m, { rep: m.n || 0 }), t0: performance.now(), pose: false, seul: true }; REPRISE_C.camps = new Set(m.camps || []); REPRISE_C.chefs = new Set(m.chefs || []); REPRISE_C.specs = new Set(m.specs || []); REPRISE_C.campsVus = {}; RETOUR.coffres = new Set();
      await partirDonjon(); if (!(await jusqua(() => REPRISE_C.enCours !== Q, 200))) { REPRISE_C.enCours = null; return false; } if (!laboSeulSuivi()) return false; effacer(L);
      try { if (m.B && BILAN_L && BILAN_L.E === donjonEtat) { if (m.B.depart) BILAN_L.depart = m.B.depart; Object.entries(m.B.coffres || {}).forEach(([k, q]) => { BILAN_L.coffres[k] = (BILAN_L.coffres[k] || 0) + q; }); } } catch (e) { /* rien */ } return true; } };
  R.L.push(L);
  { const f0 = finDonjon; finDonjon = function () { const s = laboSeulSuivi(), r = f0.apply(this, arguments); if (s && !partieLabo()) { effacer(L); L.n = 0; } return r; }; }

  /* ---------- l'archipel d'ambre ---------- */
  if (typeof AMBRE_LA !== 'undefined' && AMBRE_LA && window.OUTILS_AMB) { const O = window.OUTILS_AMB, moiAmb = () => !!(RP.E && RP.E.ambre && combat && combat.ambre && !combat.fin && !groupeRp());
    const A = { cle: 'ferme-ambre-seul', n: 0, titre: 'Ton voyage dans l’archipel t’attend', motFini: 'Le Roi Lucane est tombé !',
      valide: (m) => m.i >= 1 && m.i <= 6 && Array.isArray(m.tir), finie: (m) => m.ph === 'fini',
      ranger: (m) => { let n = 0; if (m.ph === 'fini') { O.etat().victoires++; if (!m.pris && !(m.coffres || []).includes('ambRoi')) m.coffres = (m.coffres || []).concat('ambRoi'); } (m.coffres || []).forEach((k) => { const C = COFFRES_RP[k]; if (!C || epuiseLabo(idCoffreRp(k))) return; compterPrisLabo(idCoffreRp(k)); rangerCoffre(C.rang === 'fin' ? 'finRp' : 'bossRp', { k }, true); n++; }); try { sauver(); } catch (e) { /* rien */ } return n; },
      dedans: () => moiAmb() && !RP.E.arrivee && RP.E.phase !== 'reprise',
      photo: () => { const E = RP.E, c = combat; return { i: E.i, ph: E.phase, tir: E.tir, finis: E.finis, cartes: E.cartes, choix: E.choix || null, passe: E.passe || 0, t: E.t, potions: E.potions, releves: E.releves, tombe: E.tombe, gagnes: E.gagnes, depart: E.depart, pris: E.gagnes[COFFRES_RP.ambRoi.nom] ? 1 : 0,
        coffres: E.coffres.filter((K) => !K.pris).map((K) => K.k), miel: O.AMB.pots.filter((P) => P.pris).map((P) => P.k), st: c.st, b: { regen: c.regen || 0, citron: c.citron ? 1 : 0, agi: c.agi || 0, deg: c.boostDeg || 0, pros: c.boostPros || 0, recharge: c.boostRecharge || 0, repas: Object.keys(c.repasActifs || {}) } }; },
      texte: (m) => (m.finis ? pluriel(m.finis, 'îlot nettoyé', 'îlots nettoyés') + ' sur 6' : 'Tu repars du premier îlot') + (m.cartes && m.cartes.length ? ', ' + pluriel(m.cartes.length, 'carte gardée', 'cartes gardées') : '') + ', toute ta vie rendue.',
      reprendre: async (m) => { await partirAmbre(m); const E = RP.E, c = combat; if (!moiAmb() || E.phase !== 'reprise') return false; effacer(A);
        Object.assign(E, { t: +m.t || 0, finis: +m.finis || 0, passe: +m.passe || 0, potions: Math.max(0, +m.potions || 0), releves: Math.max(0, +m.releves || 0), tombe: +m.tombe || 0, gagnes: m.gagnes || {}, depart: m.depart || E.depart }); Object.assign(c.st, m.st || {});
        const b = m.b || {}; c.regen = c.regen || +b.regen || 0; c.citron = c.citron || !!b.citron; c.agi = Math.max(c.agi || 0, +b.agi || 0); c.boostDeg = Math.max(c.boostDeg || 0, +b.deg || 0); c.boostPros = Math.max(c.boostPros || 0, +b.pros || 0); c.boostRecharge = Math.max(c.boostRecharge || 0, +b.recharge || 0); (b.repas || []).forEach((id) => { if (PAR_ID[id] && PAR_ID[id].mange) (c.repasActifs = c.repasActifs || {})[id] = true; });
        (m.cartes || []).filter((id) => BONUS_ARENE[id]).forEach(O.poserCarte); majPotionRp(); majCombatHud(); if (!(await jusqua(() => RP.E !== E || combat !== c || !E.arrivee, 150)) || RP.E !== E || combat !== c) return false;
        await passageRp(async () => { O.AMB.pots.forEach((P) => { if ((m.miel || []).includes(P.k)) { P.pris = true; P.lu.forEach((o) => { o.visible = false; }); } }); E.phase = m.ph === 'carte' ? 'carte' : 'combat'; O.reprendreIlot(E); const p = paysanMesh.position, a = paysanMesh.rotation.y; (m.coffres || []).forEach((k, q) => { if (COFFRES_RP[k]) poserCoffreRp(E, k, p.x + Math.cos(a) * (2.4 + q * 2), p.z - Math.sin(a) * (2.4 + q * 2)); }); await attendreMs(400); });
        if (RP.E !== E || combat !== c || c.fin) return false; c.pv = c.pvMax; c.invincible = 3; if (E.phase === 'carte') { E.tP = 0; E.pris = {}; E.choix = (m.choix || []).length && m.choix.every((id) => BONUS_ARENE[id]) ? m.choix : O.tirerCartes(); setTimeout(() => { if (RP.E === E && E.choix && !modaleOuverte) O.ouvrirCartes(E); }, 700); }
        majPotionRp(); majCombatHud(); toast('Voyage repris (' + ((m.n || 0) + 1) + ' sur ' + R.max + ')' + (TEL_RP() ? '.' : ' : les îlots nettoyés le restent.'), 'or'); return true; } };
    R.L.push(A);
    { const f0 = finRepaire; finRepaire = function () { const s = moiAmb(), r = f0.apply(this, arguments); if (s && !moiAmb()) { effacer(A); A.n = 0; } return r; }; }
  }
}
