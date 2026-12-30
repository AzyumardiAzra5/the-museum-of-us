(() => {
(window.tables || []).forEach(t => solids.push(t));
// Lantai vinyl kayu lobi (karpet tetap di atasnya)
const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
for (let row = 0; row < 8; row++) for (let s = -1; s < 2; s++) {
  const x = s * 320 + (row * 137) % 320, y = row * 64;
  g.fillStyle = `hsl(26,42%,${36 + ((row * 7 + s * 5 + 20) % 12)}%)`; g.fillRect(x, y, 320, 64);
  g.strokeStyle = 'rgba(60,32,16,.28)'; for (let k = 8; k < 64; k += 9) { g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x + 100, y + k + 5, x + 210, y + k - 5, x + 320, y + k); g.stroke(); }
  g.strokeStyle = 'rgba(35,18,8,.6)'; g.strokeRect(x, y, 320, 64);
}
const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 9.3); t.anisotropy = 4;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 28), new THREE.MeshStandardMaterial({ map: t, roughness: .55 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, .008, 1); scene.add(floor);

// Yang berjatuhan: bunga lima kelopak merah muda dan merah
const s = new THREE.Shape();
for (let i = 0; i < 5; i++) {
  const a = i * 1.2566, p = (d, r) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
  if (!i) s.moveTo(0, 0);
  s.bezierCurveTo(...p(-.6, .09), ...p(-.3, .11), ...p(0, .085)); s.bezierCurveTo(...p(.3, .11), ...p(.6, .09), 0, 0);
}
const flower = new THREE.ShapeGeometry(s, 8);
const mats = [0xd62848, 0xef5b7a, 0xf48aa4].map(color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
const hex = []; scene.traverse(o => o.isMesh && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.segments === 6 && hex.push(o));
[...petals, ...hex].forEach((m, i) => { m.geometry = flower; m.material = mats[i % 3]; m.scale.setScalar(1); });
})();
