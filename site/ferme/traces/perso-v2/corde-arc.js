/* LA CORDE QUI SUIT LA MAIN ET LA FLECHE ENCOCHEE du Cra a squelette (06/12/2026, « fais la corde et la fleche encochee », Mathieu).
   La corde de l'arc (une piece fine et longue sous l'os de la main gauche) est cachee quand la main droite la tire : deux brins vont alors des bouts de
   l'arc aux doigts, et une fleche part des doigts en passant par la poignee. La corde est tiree quand la main est derriere elle (du cote oppose a la
   poignee), entre ses deux bouts, et pas trop loin ; sinon elle reste droite et la fleche encochee disparait (le lacher). */
window.cordeArc = {
  preparer(G, sc) {
    const os = (n) => G.getObjectByName(n), MG = os('mixamorigLeftHand'), D1 = os('mixamorigRightHandIndex1'), D2 = os('mixamorigRightHandIndex2') || D1;
    if (!MG || !D1) return null;
    G.updateMatrixWorld(true);
    let corde = null, best = 1e9;
    MG.traverse((o) => { if (!o.isMesh || o.name === 'contour-b') return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()), v = [s.x, s.y, s.z].sort((x, y) => y - x);
      if (v[0] > 0.05 && v[1] / v[0] < best) { best = v[1] / v[0]; corde = o; } });
    if (!corde) return null;
    const g = corde.geometry, P = g.attributes.position, bb = g.boundingBox, s = bb.getSize(new T.Vector3()), ax = s.x >= s.y && s.x >= s.z ? 'x' : s.y >= s.z ? 'y' : 'z';
    const a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3(), lo = bb.min[ax], hi = bb.max[ax], m = (hi - lo) * 0.02; let na = 0, nb = 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (v[ax] < lo + m) { a.add(v); na++; } else if (v[ax] > hi - m) { b.add(v); nb++; } }
    a.divideScalar(Math.max(1, na)); b.divideScalar(Math.max(1, nb));
    const ws = corde.getWorldScale(new T.Vector3()).x, epais = [s.x, s.y, s.z].sort((x, y) => y - x)[1] * 0.5 * ws, long = corde.localToWorld(a.clone()).distanceTo(corde.localToWorld(b.clone()));
    const cyl = new T.CylinderGeometry(1, 1, 1, 6); cyl.translate(0, 0.5, 0);
    const mc = new T.MeshBasicMaterial({ color: '#f3ead2' }), brin = () => { const k = new T.Mesh(cyl, mc); k.visible = false; k.frustumCulled = false; sc.add(k); return k; };
    /* la fleche encochee, a la taille de l'arc : fut de bois clair, pointe de fer, trois plumes rouge et blanche pres de l'encoche */
    const L = long * 0.9, r = Math.max(0.006, epais * 1.6), F = new T.Group();
    const fut = new T.Mesh(new T.CylinderGeometry(r, r, L, 6).translate(0, L / 2, 0), new T.MeshBasicMaterial({ color: '#d9b37a' })); F.add(fut);
    const pointe = new T.Mesh(new T.ConeGeometry(r * 2.6, L * 0.09, 6).translate(0, L * 1.045, 0), new T.MeshBasicMaterial({ color: '#9aa3ad' })); F.add(pointe);
    [['#d9443a', 0], ['#f3eee3', 2.09], ['#d9443a', 4.19]].forEach(([c, ang]) => { const pl = new T.Mesh(new T.PlaneGeometry(r * 5, L * 0.16).translate(r * 2.5, L * 0.1, 0), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); pl.rotation.y = ang; F.add(pl); });
    F.visible = false; F.traverse((o) => { o.frustumCulled = false; o.raycast = () => {}; }); sc.add(F);
    const C = { corde, a, b, D1, D2, brins: [brin(), brin()], F, epais: Math.max(0.004, epais), long };
    G.userData.corde = C; return C;
  },
  maj(G, actif) {
    const C = G.userData.corde; if (!C) return; actif = actif && G.visible && !!G.parent;   /* (24/12/2026 : le Cra cache, apres un changement de classe, laissait sa corde et sa fleche plantees dans le nouveau perso) */
    const A = C.corde.localToWorld(C.a.clone()), B = C.corde.localToWorld(C.b.clone()), prise = C.corde.localToWorld(new T.Vector3());
    const H = C.D1.getWorldPosition(new T.Vector3()).lerp(C.D2.getWorldPosition(new T.Vector3()), 0.5);
    const AB = B.clone().sub(A), t = H.clone().sub(A).dot(AB) / AB.lengthSq(), Pp = A.clone().addScaledVector(AB, t), ecart = H.clone().sub(Pp), d = ecart.length();
    const tiree = actif && t > 0.12 && t < 0.88 && d > C.long * 0.04 && d < C.long * 0.8 && ecart.dot(Pp.clone().sub(prise)) > 0;
    C.corde.visible = !tiree; C.brins.forEach((k) => { k.visible = tiree; }); C.F.visible = tiree;
    if (!tiree) return;
    const Y = new T.Vector3(0, 1, 0), poser = (k, p, q) => { const dd = q.clone().sub(p), l = dd.length(); k.position.copy(p); k.scale.set(C.epais, l, C.epais); k.quaternion.setFromUnitVectors(Y, dd.normalize()); };
    poser(C.brins[0], A, H); poser(C.brins[1], H, B);
    const dir = prise.clone().sub(H).normalize(); C.F.position.copy(H).addScaledVector(dir, -C.long * 0.02); C.F.quaternion.setFromUnitVectors(Y, dir);
  },
};
