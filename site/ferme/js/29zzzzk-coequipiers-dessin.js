/* LE SACRIEUR ET L'ENUTROF CHEZ LES AUTRES (25/12/2026) : au labo a plusieurs, un coequipier de ces deux classes a son vrai modele, sa tenue, ses gestes et ses sorts.
   Avant, il apparaissait en Iop et son sort partait en fleche de Cra. Meme principe que le Roublard (29zzv) et les persos refaits (29zzw) : son avatar de base
   (29zr) reste cache et porte sa place et ses gestes, le modele du dessin le suit ; ses sorts annonces sont rejoues sur lui (29zs, rejouer), pour l'oeil seulement :
   ni degats, ni soin, ni vie payee chez celui qui regarde. La rage du Sacrieur suit la vie que son jeu annonce (pasAllie, 29zzzzi).
   Ces classes n'existent que la ou elles sont branchees (SACRI.actif, ENU.actif) : ailleurs, ce fichier ne fait rien. */
{
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  const js = (f, fabrique) => new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/' + f + '?v=' + Date.now(); if (fabrique) s.dataset.fabrique = '1'; s.onload = s.onerror = ok; document.head.appendChild(s); });
  const pretes = {}, active = { sacri: () => typeof SACRI !== 'undefined' && SACRI.actif, enu: () => typeof ENU !== 'undefined' && ENU.actif };
  const FABRIQUE = {
    /* sacrieur-armes.js pose ses gantelets en enveloppant la fabrique : on attend l'enveloppe, sinon le coequipier irait les mains nues */
    sacri: async () => { if (!window.coiffesSquelette) await js('coiffes-squelette.js'); /* (27/12/2026 : sans ce module, charge seulement par les Iop, Cra, Osamodas et Roublard refaits, il arrivait tete nue) */ if (!window.creerSacri) await js('sacrieur-dessin.js', true); if (!window.creerSacri) return null; if (window.creerSacri.armes) window.creerSacri.armes(); if (!window.sacriArmes) await js('sacrieur-armes.js'); for (let k = 0; k < 20 && !window.creerSacri.gantelets; k++) await att(100); return (o) => window.creerSacri(o); },
    enu: async () => { if (!window.creerEnutrof) await js('essai-enutrof.js', true); return window.creerEnutrof ? (o) => window.creerEnutrof(o) : null; } }; window.FABRIQUE_DESSIN = FABRIQUE;   /* (les photos des cartes « Tes parties », 29zzzzq) */
  const tenue = (A) => { const t = (typeof TENUES !== 'undefined' && TENUES.de[A.id]) || {};
    return Object.assign({ perso: { classe: A.classe, sexe: t.sexe === 'f' ? 'f' : 'm', look: t.look || '', couleurs: typeof couleursCoeq === 'function' ? couleursCoeq(A.id, t) : t.couleurs || null }, equip: { coiffe: t.coiffe || null, cape: t.cape || null, arme: t.arme || null }, jets: {}, eveils: {} }, typeof skinsCoeq === 'function' ? skinsCoeq(A.id) : {}); };
  async function dessiner(A) {
    if (A.dessin || A.dessinEnCours) return; A.dessinEnCours = true; const la = () => MULTI.avatars.get(A.id) === A;
    try { const fab = await (pretes[A.classe] || (pretes[A.classe] = FABRIQUE[A.classe]())); if (!fab) { delete pretes[A.classe]; throw new Error('fabrique ' + A.classe); } if (!la()) return;
      for (let k = 0; k < 15 && !(typeof TENUES !== 'undefined' && TENUES.de[A.id]); k++) await att(200);   /* (sa tenue dit homme ou femme) */
      const femme = tenue(A).perso.sexe === 'f', I = await fab({ local: false, femme, cible: () => A.g, etat: () => tenue(A), sacri: () => true, enu: () => true,
        enCombat: () => !!(typeof combat !== 'undefined' && combat && !combat.fin && typeof lieu !== 'undefined' && lieu === 'donjon'), aTerre: () => !!(A.cible && A.cible.tr),
        combat: () => (A.ctx ? A.ctx.fc : null), cibleCombat: () => (A.ctx ? A.ctx.fc.cible : null), etape: () => (A.ctx && A.ctx.fc.sacriE) || 1 });
      if (!la()) { I.fin(); return; } A.dessin = I;
    } catch (e) { console.warn('coequipier du dessin', e); if (A.g) A.g.visible = true; } finally { A.dessinEnCours = false; } }   /* (il ne vient pas : son avatar de base plutot que personne) */
  const concerne = (A) => !!(A && active[A.classe] && active[A.classe]());
  { const ca0 = creerAvatar; creerAvatar = function () { const A = ca0.apply(this, arguments); if (concerne(A)) { A.g.visible = false; dessiner(A); } return A; }; }
  { const ha0 = habillerAvatar; habillerAvatar = async function (A) { const r = await ha0.apply(this, arguments); if (concerne(A) && A.g && (A.dessin || A.dessinEnCours)) A.g.visible = false; return r; }; }
  { const ra0 = retirerAvatar; retirerAvatar = function (id) { const A = MULTI.avatars.get(id), r = ra0.apply(this, arguments); try { if (A && A.dessin) { A.dessin.fin(); A.dessin = null; } } catch (e) { /* rien */ } return r; }; }
  /* a terre : ce qui tournait autour de lui s'arrete (bouclier de sang, pacte, sang bouillant, Ruee vers l'or) */
  const tomber = (c) => { if (c.bulleSang) { c.bulleSang.fini = true; c.bulleSang = null; } ['sangB', 'pacteT', 'sangBout', 'rueeOr'].forEach((k) => { if (c[k] > 0) c[k] = 0; }); };
  /* sa rage, ses gouttes et sa flaque, a chaque image de son combat fantome */
  { const pr0 = pasRejeuAvatar; pasRejeuAvatar = function (A, dt) { const r = pr0.apply(this, arguments); if (A.cible && A.cible.tr && A.ctx && concerne(A)) tomber(A.ctx.fc);
    if (A.classe === 'sacri' && A.dessin && A.ctx && !A.ctx.fini && concerne(A)) { const c = A.cible || {}; dansRejeu(A.ctx, () => { if (window.SACRI_FX && SACRI_FX.pasAllie) SACRI_FX.pasAllie(A, c.tr ? 0 : c.v, dt); }); } return r; }; }
  { const fr0 = finRejeuAvatar; finRejeuAvatar = function (A) { try { if (A.flaqueS && window.SACRI_FX && SACRI_FX.finAllie) SACRI_FX.finAllie(A); } catch (e) { /* rien */ } return fr0.apply(this, arguments); }; }
  /* son sort : la Saignee ou la Veine d'or, a la place de la fleche percante */
  { const rj0 = rejouer; rejouer = function (A, P) { if (!P || P.k !== 'sort' || !concerne(A)) return rj0.apply(this, arguments);
    const ctx = ctxAvatar(A); if (!ctx || ctx.fini) return false; majProxies(ctx); REJEU.n++;
    dansRejeu(ctx, () => { ctx.fc.cdSort = 0; const q = { x: P.x, z: P.z }; if (A.classe === 'sacri') SACRI_FX.saignee(q); else MINEUR.veine(q); }); return true; }; }
  /* CE QU'ILS POSENT, QUAND ILS SONT INVITES (chez le chef, qui tient les vrais monstres) : le Poids de l'or (orT, et sa force orV) et la provocation du Sacrieur (provocT)
     partent avec les autres entraves (CHAMPS_ALLIE, 29zs) */
  ['orT', 'provocT'].forEach((f) => { if (!CHAMPS_ALLIE.includes(f)) CHAMPS_ALLIE.push(f); });
  { const aa0 = appliquerAllie; appliquerAllie = function (P) { const r = aa0.apply(this, arguments);
    try { ((P && P.st) || []).forEach(([u, f, v, M]) => { if ((f !== 'orT' && f !== 'provocT') || !(v > 0)) return; const mo = monstreUid(u); if (!mo || mo.etat !== 'actif') return;
      if (f === 'provocT') { mo.provocM = { id: P.i, jusque: performance.now() + v * 1000 }; mo.aggro = true; return; }
      const k = Math.max(0.2, Math.min(1, M || 1)); if (!(mo.orT > 0) || k <= (mo.orV || 1)) mo.orV = k; mo.orT = Math.max(mo.orT || 0, v); }); } catch (e) { /* rien */ }
    return r; }; }
  /* la provocation : le monstre vise le Sacrieur, meme si un autre joueur est plus pres ou vient de le frapper */
  window.provoquerMulti = (o, duree) => { if (!o || (typeof REJEU !== 'undefined' && REJEU.actif)) return; if (inviteMulti()) o.provocT = Math.max(o.provocT || 0, duree); else if (chefMulti()) o.provocM = { id: MULTI.moi, jusque: performance.now() + duree * 1000 }; };
  { const cd0 = cibleDe; cibleDe = function (mo) { const P = mo && mo.provocM; if (P) { if (performance.now() < P.jusque && joueursDebout().some((j) => j.id === P.id)) return P.id; mo.provocM = null; } return cd0.apply(this, arguments); }; }
}
