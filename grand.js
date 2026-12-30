(() => {
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const Cy = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), S = r => new THREE.SphereGeometry(r, 16, 12);
const ivory = M(0xf6efe2, { roughness: .35 }), gold = M(0xc9a96a, { metalness: .8, roughness: .28 });

// Pilar ivory beralas emas di lorong masuk
[13.8, 4.5, -7.6, -11].forEach(z => [-3.33, 3.33].forEach(x => {
  put(Cy(.14, .16, 4.7), ivory, x, 2.6, z);
  for (let i = 0; i < 10; i++) put(Cy(.014, .014, 4.4, 6), ivory, x + Math.cos(i * .628) * .15, 2.6, z + Math.sin(i * .628) * .15);
  [.12, 5.03].forEach(y => put(new THREE.BoxGeometry(.44, .24, .44), gold, x, y, z));
  [.3, 4.86].forEach(y => put(new THREE.TorusGeometry(.17, .03, 8, 28), gold, x, y, z).rotation.x = Math.PI / 2);
  solids.push([x, z, .3]);
}));

// Lampu sorot di atas foto Gallery of Us
const beam = new THREE.MeshBasicMaterial({ color: 0xffedc4, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide });
[7.5, 1.5, -4.5].forEach(z => [-1, 1].forEach(k => {
  put(Cy(.06, .11, .16), gold, k * 3.05, 4.05, z).rotation.z = -k * .5;
  put(new THREE.ConeGeometry(.75, 2.2, 24, 1, true), beam, k * 3.2, 3, z).rotation.z = -k * .12;
}));

// The Eternal Gesture: pita satin, alas emas, sorot khusus
const satin = M(0xc9808f, { metalness: .3, roughness: .28 });
put(new THREE.TorusGeometry(.15, .025, 10, 32), satin, 0, .59, 0, teddy).rotation.x = Math.PI / 2;
[-1, 1].forEach(k => {
  const loop = put(new THREE.TorusGeometry(.055, .018, 8, 24), satin, k * .065, .59, .18, teddy); loop.scale.set(1.3, .75, 1); loop.rotation.z = k * .35;
  put(new THREE.BoxGeometry(.035, .15, .008), satin, k * .045, .5, .2, teddy).rotation.z = k * .4;
});
put(S(.028), satin, 0, .59, .19, teddy);
put(new THREE.TorusGeometry(.43, .028, 10, 48), gold, -1.9, .85, -3).rotation.x = Math.PI / 2;
const spot = new THREE.SpotLight(0xfff1dc, 1.1, 8, .42, .6); spot.position.set(-1.2, 5, -2.2); spot.target.position.set(-1.9, 1.2, -3); scene.add(spot, spot.target);

})();
