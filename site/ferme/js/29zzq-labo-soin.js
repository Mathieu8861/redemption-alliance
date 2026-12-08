/* =====================================================================================================================
   LE LABO : LE SOIN A RAMASSER A LA FIN D'UNE SALLE (08/12/2026)
   « Aussi quand on fini une salle, est-ce qu'on peut nous remettre full automatiquement ? », puis « à la limite on peut mettre un heal qui spawn
   quand on fini la salle, comme quand on tue le spécimen avec le coffre qui apparait tu vois ? » (Mathieu, 08/12/2026 ; formulaire : « Un soin à ramasser »).
   Avant : une salle finie rendait 25 % de vie, sans rien montrer.
   Maintenant : une fiole de soin apparait au MILIEU de la salle finie (le premier endroit libre en partant du centre : pres de l'entree, le mur de devant la
   cachait, vu au banc). On marche dessus : TOUTE la vie.
   - seul comme a plusieurs : chacun a la sienne (rien ne passe par le reseau), pour ceux qui etaient dans la salle quand elle a ete finie ;
   - elle n'est jamais perdue : sorti de la salle sans la prendre, elle soigne quand meme (comme le coffre du specimen qui suit son joueur) ;
   - a terre : on ne la prend qu'une fois releve ;
   - pas dans le labo du Docteur (la salle 5 finie, c'est la victoire).
   Les 25 % automatiques sont retires (29c-ile-wabbits.js tickDonjon, 29zs-multi-combat.js salleFinieInvite).
   ===================================================================================================================== */
const SOIN_SALLE = { soin: 1, contact: 1.6, haut: 1.05, taille: 1.75, teinte: '#7dff8a' }; /* (taille et anneau regles sur une capture du banc : a 1,45 et un anneau a 0,6 d'opacite, elle se voyait peu sur le sol brun) */
const SOINS_SOL = [];

/* LA CROIX BLANCHE (08/12/2026, « le + blanc là il est pas mal positionné ? » puis « vue du dessus, pourquoi la croix reste pas au même endroit sur la potion ? »,
   Mathieu) : deux croix en relief collees sur les cotes tournaient avec la fiole et pendaient en bas a gauche ; puis une image toujours tournee vers la camera, qui
   glissait sur la fiole quand la camera montait (de face sur le ventre, du dessus sur le bouchon). La croix est maintenant PEINTE SUR LE VERRE, sur l’epaule de la
   fiole (un morceau de sphere, 45 degres au-dessus du milieu : lisible de trois quarts comme du dessus) : elle ne bouge plus sur la potion. La fiole ne tourne plus sur
   elle-meme : elle garde sa croix du cote de la camera (orienterCroixSoin, a chaque image) et flotte, sans balancement (il faisait pencher la croix). */
let TEX_CROIX_SOIN = null; const V_SOIN = new T.Vector3();
function textureCroixSoin() { if (TEX_CROIX_SOIN) return TEX_CROIX_SOIN; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  const trace = () => { x.beginPath(); x.moveTo(48, 20); x.lineTo(48, 76); x.moveTo(20, 48); x.lineTo(76, 48); x.stroke(); };
  x.lineCap = 'round'; x.strokeStyle = '#1c8a3b'; x.lineWidth = 27; trace(); x.strokeStyle = '#ffffff'; x.lineWidth = 17; trace();
  TEX_CROIX_SOIN = new T.CanvasTexture(c); return TEX_CROIX_SOIN; }
function orienterCroixSoin(B, t) { if (!B || !B.f) return; camera.getWorldDirection(V_SOIN); B.f.rotation.y = Math.atan2(-V_SOIN.x, -V_SOIN.z) + (B.tour || 0); }
function fioleSoinLabo() { /* une fiole ronde au liquide vert, bouchon de liege, une croix blanche sur le devant */
  const g = new T.Group(), f = new T.Group(); g.add(f);
  const verre = new T.MeshStandardMaterial({ color: '#e6fff0', transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0, depthWrite: false });
  const jus = new T.MeshStandardMaterial({ color: '#46d968', emissive: '#27b84a', emissiveIntensity: 0.85, roughness: 0.35 });
  const liege = new T.MeshStandardMaterial({ color: '#9a6a3a', roughness: 0.9 });
  const liquide = new T.Mesh(new T.SphereGeometry(0.28, 18, 14), jus); liquide.scale.y = 0.82; liquide.position.y = -0.045; f.add(liquide);
  const corps = new T.Mesh(new T.SphereGeometry(0.34, 20, 16), verre); corps.renderOrder = 3; f.add(corps);
  const col = new T.Mesh(new T.CylinderGeometry(0.105, 0.14, 0.3, 14), verre); col.position.y = 0.43; col.renderOrder = 3; f.add(col);
  const bord = new T.Mesh(new T.TorusGeometry(0.115, 0.03, 8, 16), verre); bord.rotation.x = Math.PI / 2; bord.position.y = 0.58; bord.renderOrder = 3; f.add(bord);
  const bouchon = new T.Mesh(new T.CylinderGeometry(0.1, 0.082, 0.15, 12), liege); bouchon.position.y = 0.64; f.add(bouchon);
  const ouv = 0.54, croix = new T.Mesh(new T.SphereGeometry(0.348, 14, 14, Math.PI / 2 - ouv, 2 * ouv, Math.PI / 2 - ouv, 2 * ouv), new T.MeshBasicMaterial({ map: textureCroixSoin(), transparent: true, depthWrite: false })); croix.rotation.x = -0.785; croix.renderOrder = 4; const droit = new T.Group(); droit.rotation.z = -0.16; droit.add(croix); f.add(droit); /* (« droit » annule le penche de la fiole : la croix reste bien droite) */
  f.rotation.z = 0.16; g.traverse((q) => { q.raycast = () => {}; if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } });
  const B = { g, f, croix }; orienterCroixSoin(B, 0); return B;
}
function lacherSoinSalle(i) {
  const E = donjonEtat, S = SALLES_LABO[i]; if (!E || !S || i >= 4) return;
  const Bl = S.blocs || [], libre = (ax, az) => Math.hypot(ax, az) <= S.R - 4.5 && !Bl.some((o) => distObsLabo(o, ax, az) < 1.0); let sx = 0, sz = 0; /* (le milieu de la salle, ou le premier endroit libre autour) */
  if (!libre(0, 0)) { for (let n = 1; n < 80; n++) { const b = n * 2.4, d = n * 0.25, ax = Math.cos(b) * d, az = Math.sin(b) * d; if (libre(ax, az)) { sx = ax; sz = az; break; } } }
  const x = DONJON.x + S.x + sx, z = DONJON.z + S.z + sz, B = fioleSoinLabo();
  const K = { g: B.g, f: B.f, croix: B.croix, x, y: Y_SALLE, z, salle: i, t: 0, pris: false, calme: false, E, anneau: null };
  K.g.position.set(x, K.y + SOIN_SALLE.haut, z); K.g.scale.setScalar(0.01);
  K.anneau = new T.Mesh(new T.RingGeometry(0.78, 1.12, 32), new T.MeshBasicMaterial({ color: SOIN_SALLE.teinte, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })); K.anneau.rotation.x = -Math.PI / 2; K.anneau.position.set(x, K.y + 0.06, z); K.anneau.renderOrder = 2; K.anneau.raycast = () => {};
  scene.add(K.g); scene.add(K.anneau); SOINS_SOL.push(K);
  try { if (typeof chiffre === 'function') chiffre('💚 Soin', new T.Vector3(x, K.y + 2.4, z), 'soin'); emettre(FX_VIF, 16, { x, y: K.y + 0.8, z, r: 0.4, dv: 3, haut: true, vie: [0.4, 0.8], taille: [0.14, 0.05], c: ['#ffffff', SOIN_SALLE.teinte, '#d8ffe0'], grav: 6 }); } catch (e) { /* rien */ }
}
function retirerSoinSol(K) { if (K.g) jeter(K.g); if (K.anneau) jeter(K.anneau); K.g = K.anneau = null; }
function prendreSoinSol(K, calme) {
  if (K.pris) return; K.pris = true; K.calme = !!calme; K.t = 0; const c = combat; if (!c || c.fin) return;
  const avant = c.pv; c.pv = Math.max(c.pv, Math.round(c.pvMax * SOIN_SALLE.soin)); const gain = Math.round(c.pv - avant); if (c.st && gain > 0) c.st.soins += gain; majCombatHud();
  const p = paysanMesh.position;
  try { if (gain > 0 && typeof chiffre === 'function') chiffre('+' + gain, new T.Vector3(p.x, p.y + 2.2, p.z), 'soin'); son('boire');
    emettre(FX_LUM, 26, { x: p.x, y: p.y + 0.4, z: p.z, r: 0.6, v: [0, 2.2, 0], dv: 0.5, vie: [0.5, 0.9], taille: [0.2, 0.04], c: ['#ffffff', '#8dff6a', '#3fd14a'], a: 0.9, frein: 0.4 }); } catch (e) { /* rien */ }
  toast(calme ? '💚 Le soin resté dans la salle te suit : ta vie est pleine.' : '💚 Soin ramassé : ta vie est pleine.', 'or');
}
function tickSoinsSol(dt) {
  if (!SOINS_SOL.length) return; const E = donjonEtat, p = paysanMesh.position;
  for (let i = SOINS_SOL.length - 1; i >= 0; i--) { const K = SOINS_SOL[i]; if (K.E !== E || !K.g) { retirerSoinSol(K); SOINS_SOL.splice(i, 1); continue; }
    K.t += dt; orienterCroixSoin(K, K.t);
    if (K.pris) { /* elle file vers le perso en tournant, puis disparait (sortie sans la prendre : elle s'efface sur place) */
      const u = Math.min(1, K.t / 0.45), a = u * u; if (K.anneau) { K.anneau.material.opacity = 0.9 * (1 - u); K.anneau.scale.setScalar(1 + 1.3 * u); }
      if (!K.calme) { const by = K.y + SOIN_SALLE.haut, cy = p.y + 1.2; K.g.position.set(K.x + (p.x - K.x) * a, by + (cy - by) * a + Math.sin(u * Math.PI) * 0.6, K.z + (p.z - K.z) * a); K.tour = (K.tour || 0) + dt * 9; }
      K.g.scale.setScalar(SOIN_SALLE.taille * Math.max(0.05, 1 - 0.85 * a)); if (u >= 1) { retirerSoinSol(K); SOINS_SOL.splice(i, 1); } continue; }
    const k = Math.min(1, K.t / 0.45), e = 1 - Math.pow(1 - k, 3), rebond = k < 1 ? Math.sin(k * Math.PI) * 0.6 : 0; /* (elle jaillit, retombe, puis flotte) */
    K.g.scale.setScalar(SOIN_SALLE.taille * Math.max(0.01, e)); K.g.position.y = K.y + SOIN_SALLE.haut + rebond + 0.12 * Math.sin(K.t * 2.4);
    K.anneau.material.opacity = 0.72 + 0.22 * Math.sin(K.t * 4); K.anneau.scale.setScalar(1 + 0.08 * Math.sin(K.t * 4));
    if (Math.random() < dt * 5) { try { emettre(FX_LUM, 1, { x: K.x + (Math.random() - 0.5) * 0.9, y: K.y + 0.4, z: K.z + (Math.random() - 0.5) * 0.9, r: 0.05, v: [0, 1.1, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.14, 0.03], c: ['#ffffff', '#8dff6a'], a: 0.9, frein: 0.5 }); } catch (e2) { /* rien */ } }
    if (K.t < 0.6 || !E || E.arrivee || !combat || combat.fin) continue;
    if (typeof MULTI_C !== 'undefined' && typeof MULTI !== 'undefined' && MULTI_C.terre && MULTI_C.terre[MULTI.moi]) continue; /* (a terre : une fois releve) */
    const P = E.perso, dedans = !!(P && P.mode === 'salle' && P.i === K.salle);
    if (dedans && Math.hypot(p.x - K.x, p.z - K.z) < SOIN_SALLE.contact) { prendreSoinSol(K); continue; }
    if (!dedans && K.t > 1) prendreSoinSol(K, true); /* (sorti sans la prendre : elle n'est pas perdue) */
  }
}
/* la salle vient d'etre finie (chez le chef, seul, ou chez un invite : s.fini) : une fiole pour celui qui est dedans */
{ const tdSoin = tickDonjon; tickDonjon = function (dt) { const r = tdSoin.apply(this, arguments);
    try { const E = donjonEtat; if (E && typeof lieu !== 'undefined' && lieu === 'donjon' && combat && !combat.fin) { E.soinDit = E.soinDit || {};
        E.salles.forEach((s, i) => { if (!s || !s.fini || E.soinDit[i] || i >= 4) return; E.soinDit[i] = true; const P = E.perso; if (P && P.mode === 'salle' && P.i === i) lacherSoinSalle(i); });
        tickSoinsSol(dt || 0); }
      else if (SOINS_SOL.length) { SOINS_SOL.forEach(retirerSoinSol); SOINS_SOL.length = 0; } } catch (e) { console.warn('soin de salle', e); }
    return r; }; }
/* la partie finit : plus de fiole dans la scene */
{ const fdSoin = finDonjon; finDonjon = function () { try { SOINS_SOL.forEach(retirerSoinSol); SOINS_SOL.length = 0; } catch (e) { /* rien */ } return fdSoin.apply(this, arguments); }; }
