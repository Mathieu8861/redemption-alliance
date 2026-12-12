/* JAMBES QUI MARCHENT PENDANT UN GESTE (12/12/2026, Mathieu : « en combat les deplacements se font, mais les jambes bougent plus, c'est comme si on
   volait, sur toutes les classes »). Cause : un coup (ou un tir, une sortie d'arme) prend tout le corps pendant sa duree, alors que le jeu continue de
   deplacer le perso vers sa cible ; il glissait les jambes figees.
   Methode des jeux d'action (haut et bas du corps separes) : le geste reste joue par le melangeur du perso, puis un second melangeur, qui ne connait
   que le bassin et les jambes, joue la marche ou la course et remplace la pose des jambes. Le passage se fait en fondu (environ 0,1 s) : immobile, les
   jambes du geste reviennent (appui, fente).
   window.jambesEnMarche(G, an) -> { maj(dt, nom, vitesse, actif) } : a appeler APRES an.mixer.update(dt) ; nom : le mouvement des jambes (marche_1,
   course_1...), vitesse : sa vitesse de lecture, actif : le perso se deplace pendant un geste. */
window.jambesEnMarche = window.jambesEnMarche || function (G, an) {
  const os = []; G.traverse((o) => { if (o.isBone && /(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)$/.test(o.name)) os.push(o); });
  const noms = new Set(os.map((o) => o.name)), mx = new T.AnimationMixer(G), A = {};
  const sauve = os.map(() => ({ q: new T.Quaternion(), p: new T.Vector3() })), qx = new T.Quaternion();
  let w = 0, cour = null;
  const action = (nom) => {
    if (A[nom]) return A[nom]; const a0 = an.A[nom]; if (!a0) return null; const c = a0.getClip();
    const a = mx.clipAction(new T.AnimationClip(nom + '#jambes', c.duration, c.tracks.filter((t) => noms.has(t.name.split('.')[0]))));
    a.setLoop(T.LoopRepeat, Infinity); a.play(); a.enabled = false; return (A[nom] = a);
  };
  return {
    maj(dt, nom, vitesse, actif) {
      w += ((actif ? 1 : 0) - w) * Math.min(1, dt * 12); if (!actif && w < 0.02) w = 0;
      if (w <= 0 || !nom) return;
      const a = action(nom); if (!a) return;
      if (cour !== nom) { Object.values(A).forEach((x) => { x.enabled = x === a; }); cour = nom; }
      a.timeScale = vitesse || 1;
      os.forEach((o, i) => { sauve[i].q.copy(o.quaternion); sauve[i].p.copy(o.position); });
      mx.update(dt);
      os.forEach((o, i) => { const k = /Hips$/.test(o.name) ? w * 0.5 : w;   /* (le bassin a moitie : la penchee de la course basculait tout le haut du corps, le Cra tirait de travers) */
        if (k < 0.999) { qx.copy(o.quaternion); o.quaternion.copy(sauve[i].q).slerp(qx, k); o.position.lerpVectors(sauve[i].p, o.position, k); } });
    },
    poids: () => w,
    /* a la fin du geste : le mouvement complet reprend la ou en etaient les jambes (pas de saut de pas), puis les jambes rendent la main */
    relais(nom, aComplet) { if (w > 0 && cour === nom && A[nom] && aComplet) aComplet.time = A[nom].time; w = 0; }
  };
};
/* A TERRE (12/12/2026, « quand on meurt on reste debout aussi, on tombe pas », Mathieu) : le jeu couche le perso du jeu (rotation.x a -1,3, 23-fin-combat.js) ;
   le perso a squelette ne prend que son orientation, il restait debout. Il joue maintenant sa chute (mort_1), une fois, et reste au sol jusqu'a ce que
   le jeu le releve. */
window.persoAuSol = (P) => !!P && (P.rotation.x < -0.8 || (typeof combat !== 'undefined' && !!combat && combat.pv != null && combat.pv <= 0));   /* (l'Arene et l'ile ne couchent pas le perso du jeu : leur bilan arrive tout de suite ; une vie a 0 en combat compte aussi) */
