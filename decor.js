(() => {
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .65, side: THREE.DoubleSide, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), S = r => new THREE.SphereGeometry(r, 10, 8);
const wood = M(0x8a4b25, { roughness: .45 }), canvasG = M(0x1f6b57, { roughness: .9 }), cream = M(0xf3ead6), gold = M(0xc9a96a, { metalness: .7, roughness: .3 });
const beam = (p, a, b, t, mat) => { // balok dari titik a ke b
  const u = new THREE.Vector3(...a), v = new THREE.Vector3(...b), m = put(B(t, u.distanceTo(v), t), mat, 0, 0, 0, p);
  m.position.copy(u).add(v).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.sub(u).normalize()); return m; };

// Bayangan lembut
const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d');
const rg = sg.createRadialGradient(64, 64, 8, 64, 64, 64); rg.addColorStop(0, 'rgba(0,0,0,.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false });
const shadow = (x, z, w, d) => put(new THREE.PlaneGeometry(w, d), shadowMat, x, .02, z).rotation.x = -Math.PI / 2;

// Ayunan taman berkanopi (menghadap ke jalur)
const swings = [-5.4, 5.4].map(x => {
  const g = new THREE.Group(); g.position.set(x, 0, 23.4); g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(g);
  scene.children.filter(o => o.isGroup && o !== g && Math.abs(o.position.x - x) < 1 && Math.abs(o.position.z - 23.4) < 1.4).forEach(o => scene.remove(o));
  [-1.1, 1.1].forEach(s => { beam(g, [s, 0, .65], [s, 2.25, 0], .09, wood); beam(g, [s, 0, -.65], [s, 2.25, 0], .09, wood); beam(g, [s, .5, .5], [s, .5, -.5], .06, wood); });
  beam(g, [-1.15, 2.22, 0], [1.15, 2.22, 0], .1, wood);
  const roof = put(new THREE.CylinderGeometry(1, 1, 2.6, 20, 1, true, -.8, 1.6), canvasG, 0, 1.6, 0, g); roof.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  for (let i = 0; i <= 16; i++) [-.72, .72].forEach(z => put(S(.075), canvasG, -1.3 + i * .1625, 2.28, z, g).scale.set(1, .8, .2));
  const seat = new THREE.Group(); seat.position.y = 2.18; g.add(seat);
  for (let i = 0; i < 5; i++) put(B(1.8, .035, .09), wood, 0, -1.68, -.22 + i * .11, seat);
  for (let i = 0; i < 15; i++) put(B(.06, .55, .03), wood, -.84 + i * .12, -1.37, -.3, seat).rotation.x = -.14;
  put(B(1.8, .08, .05), wood, 0, -1.08, -.34, seat);
  [-.93, .93].forEach(s => { put(B(.08, .05, .55), wood, s, -1.42, 0, seat); beam(seat, [s, -1.68, .22], [s, 0, 0], .025, gold); beam(seat, [s, -1.68, -.26], [s, 0, 0], .025, gold); });
  shadow(x, 23.4, 2.2, 3.2); solids.push([x, 23.4, .7]); return seat;
});
[-5.8, 5.8].forEach(x => shadow(x, 19, 1.5, 2.6));

// Air mancur bertingkat
const stone = M(0xd9d2c6, { roughness: .85 }), water = M(0x8fd4f0, { transparent: true, opacity: .7, roughness: .05, metalness: .3 });
const lathe = (pts, y) => put(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 48), stone, 0, y, 19);
lathe([[0, 0], [1.02, 0], [1.06, .08], [.92, .14], [.95, .34], [1.05, .4], [.98, .46], [.86, .4], [.84, .16], [0, .14]], 0);
lathe([[.16, .1], [.09, .25], [.13, .45], [.07, .62], [.11, .74]], .1);
lathe([[0, .02], [.18, .03], [.5, .14], [.54, .2], [.47, .19], [.2, .11], [0, .1]], .82);
lathe([[.08, 0], [.05, .2], [.09, .33]], .94);
lathe([[0, 0], [.1, .02], [.27, .09], [.29, .13], [.22, .11], [0, .08]], 1.25);
lathe([[.04, 0], [.02, .12], [.06, .17], [0, .24]], 1.33);
[[.83, .33], [.45, .99], [.22, 1.34]].forEach(([r, y]) => put(new THREE.CircleGeometry(r, 40), water, 0, y, 19).rotation.x = -Math.PI / 2);
const ripples = [0, 1, 2].map(() => put(new THREE.TorusGeometry(.2, .006, 6, 40), water, 0, .34, 19));
ripples.forEach(r => r.rotation.x = Math.PI / 2);
const drops = []; for (let i = 0; i < 220; i++) drops.push(put(S(.013), water, 0, 1, 19));
for (let i = 0; i < 6; i++) { const a = i * 1.05; put(new THREE.CircleGeometry(.08, 12, .4, 5.6), M(0x3f7a45), Math.cos(a) * .66, .336, 19 + Math.sin(a) * .66).rotation.x = -Math.PI / 2; }
const aqua = new THREE.PointLight(0x9fdcff, .6, 4); aqua.position.set(0, .8, 19.6); scene.add(aqua); shadow(0, 19, 3, 3);

// Gerbang bunga: dari lantai melengkung di atas tulisan
const pinks = [0xe8809c, 0xfff1e8, 0xd8627a, 0xf5b6c6].map(c => M(c)), leaf = M(0x3f7a45), petal = S(.055);
const tulip = new THREE.SphereGeometry(.06, 12, 10), tv = tulip.attributes.position;
for (let i = 0; i < tv.count; i++) { const t = (tv.getY(i) + .06) / .12, w = 1 - t * t * t * .85; tv.setXYZ(i, tv.getX(i) * w, tv.getY(i) * 1.6 + .09, tv.getZ(i) * .35 * w + t * t * .022); }
tulip.computeVertexNormals();
const path = []; for (let y = .1; y < 3.2; y += .13) path.push([-1.9, y]);
for (let i = 0; i <= 44; i++) { const a = Math.PI - i / 44 * Math.PI; path.push([Math.cos(a) * 1.9, 3.2 + Math.sin(a) * 1.75]); }
for (let y = 3.07; y > .1; y -= .13) path.push([1.9, y]);
path.forEach(([x, y], i) => {
  const l = put(S(.09), leaf, x + Math.sin(i * 7) * .1, y + Math.cos(i * 5) * .08, -12.5); l.scale.set(1.5, .55, .2); l.rotation.z = i * 2.1;
  const f = new THREE.Group(); f.position.set(x + Math.sin(i * 3) * .05, y, -12.4 + (i % 3) * .025); scene.add(f);
  f.rotation.z = -Math.atan2(x, Math.max(.01, y - 3.2)) * .8; f.rotation.x = .35; f.scale.setScalar(1.45);
  put(new THREE.CylinderGeometry(.008, .011, .14), leaf, 0, -.06, 0, f);
  for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; put(tulip, pinks[i % 4], Math.sin(a) * .032, 0, Math.cos(a) * .032, f).rotation.y = a; }
});

// Plafon bioskop sama dengan ruangan lain
put(B(13.9, .06, 14.7), M(0xf4ecdf), 0, 5.19, -20.5);
[[11.8, 12.6], [9.4, 10.2]].forEach(([w, d]) => [-1, 1].forEach(k => { put(B(w, .06, .1), gold, 0, 5.13, -20.25 + k * d / 2); put(B(.1, .06, d), gold, k * w / 2, 5.13, -20.25); }));

// Tulisan ruangan: putih bergaris tepi pink kemerahan, tanpa latar
const names = { '-3.47': 'Ruang Seni Eva', '3.47': 'A Thousand Little Reasons', '0.00': 'Taman Tulip' };
function label(text, w, h) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  let size = 130; do { g.font = 'bold ' + size + 'px "Playfair Display", serif'; size -= 4; } while (g.measureText(text).width > 980);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#d6335f'; g.strokeText(text, 512, c.height / 2);
  g.fillStyle = '#fff'; g.fillText(text, 512, c.height / 2);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
}
scene.traverse(o => { const q = o.geometry && o.geometry.parameters; if (!q || q.width !== 2.6) return;
  if (q.height === .41) o.material = label(names[o.position.x.toFixed(2)] || 'Taman Tulip', 2.6, .41);
  if (q.height === .65) o.material = label('Cerita Kita', 2.6, .65); });

let prev = 0;
(function loop(ms) {
  requestAnimationFrame(loop); const t = (ms || 0) / 1000; if (t - prev < .016) return; prev = t;
  swings.forEach((s, i) => s.rotation.x = Math.sin(t * 1.3 + i * 2) * .07);
  drops.forEach((d, i) => {
    const k = (t * .9 + i * .618) % 1, a = i * 2.4, top = i % 2 === 0;
    const r = top ? .04 + k * .36 : .5 + k * .24, y = top ? 1.56 + k * .5 - k * k * 1.05 : 1.0 - k * k * .66;
    d.position.set(Math.cos(a) * r, y, 19 + Math.sin(a) * r);
  });
  ripples.forEach((r, i) => r.scale.setScalar(1 + ((t * .5 + i / 3) % 1) * 3));
})();
})();
