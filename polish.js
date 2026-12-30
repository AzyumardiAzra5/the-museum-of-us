(() => {
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), S = r => new THREE.SphereGeometry(r, 14, 10);
const C = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16);
const click = (obj, title, sub, text, run) => { obj.userData = { info: [title, sub, text], run }; exhibits.push(obj); };

// Tulip: enam kelopak runcing membentuk cawan, batang dan daun
const petalGeo = new THREE.SphereGeometry(.06, 12, 10), pp = petalGeo.attributes.position;
for (let i = 0; i < pp.count; i++) {
  const t = (pp.getY(i) + .06) / .12, w = 1 - Math.pow(t, 3) * .85;
  pp.setXYZ(i, pp.getX(i) * w, pp.getY(i) * 1.6 + .09, pp.getZ(i) * .35 * w + t * t * .022);
}
petalGeo.computeVertexNormals();
const green = M(0x3f7a45), colors = [0xe8809c, 0xfff1e8, 0xd8485a].map(c => M(c, { side: THREE.DoubleSide }));
const stem = C(.012, .016, .42);
for (let i = 0; i < 110; i++) {
  const g = new THREE.Group(), x = (i % 2 ? 1 : -1) * (2.3 + Math.random() * 4.3);
  g.position.set(x, 0, 15.8 + Math.random() * 10.6); scene.add(g);
  put(stem, green, 0, .21, 0, g);
  [-1, 1].forEach(k => { const l = put(S(.05), green, k * .05, .14, 0, g); l.scale.set(.5, 2.8, .18); l.rotation.z = -k * .45; });
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3, pt = put(petalGeo, colors[i % 3], Math.sin(a) * .032, .4, Math.cos(a) * .032, g);
    pt.rotation.y = a;
  }
}
// Batu jalan setapak dan batu hias
const stone = new THREE.DodecahedronGeometry(.2), grey = M(0xb9b2a8, { flatShading: true });
for (let i = 0; i < 60; i++) {
  const edge = i < 40, x = edge ? (i % 2 ? 1.9 : -1.9) + Math.random() * .2 : (Math.random() - .5) * 2.4;
  const s = put(stone, grey, x, edge ? .08 : .01, edge ? 15.6 + (i >> 1) * .55 : 15.8 + (i - 40) * .25);
  s.scale.set(1, edge ? .6 : .12, 1); s.rotation.y = i;
}

// Kado pink
giftBoxGroup.traverse(o => { if (o.material && o.material.color.getHex() === 0xc9354d) o.material.color.set(0xf49ab5); });
giftHeart.material.color.set(0xe0467a); giftHeart.material.emissive.set(0x8a2f52);

// Lantai marmer lorong
const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
g.fillStyle = '#efe7da'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(150,130,120,.35)';
for (let i = 0; i < 14; i++) { g.beginPath(); let x = Math.random() * 512, y = 0; g.moveTo(x, y); while (y < 512) g.lineTo(x += Math.random() * 80 - 40, y += 40); g.stroke(); }
g.strokeRect(0, 0, 512, 512);
const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 12);
put(new THREE.PlaneGeometry(7.2, 28), M(0xffffff, { map: tex, roughness: .2 }), 0, .004, 1).rotation.x = -Math.PI / 2;
// Chandelier
const gold = M(0xc9a96a, { metalness: .7, roughness: .3 }), glow = new THREE.MeshBasicMaterial({ color: 0xffedc2 });
[9, 1, -8].forEach(z => {
  put(C(.02, .02, .7), gold, 0, 4.85, z);
  put(new THREE.TorusGeometry(.55, .03, 8, 40), gold, 0, 4.5, z).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) put(S(.07), glow, Math.cos(i * .785) * .55, 4.6, z + Math.sin(i * .785) * .55);
});
// Bioskop: neon, panel akustik, kursi beludru
const neon = new THREE.MeshBasicMaterial({ color: 0xff6fa5 }), panel = M(0x3d2230, { roughness: 1 }), velvet = M(0x8e2440, { roughness: .95 });
[-6.9, 6.9].forEach(x => {
  [.5, 4.6].forEach(y => put(B(.05, .06, 14), neon, x, y, -20.5));
  for (let z = -26; z <= -15; z += 2.75) put(B(.12, 3.2, 1.8), panel, x, 2.5, z);
});
// Kursi teater merah, dua blok dengan lorong tengah
scene.children.filter(o => o.isMesh && ((o.geometry.parameters.radiusTop === .62) || (o.geometry.type === 'RingGeometry' && o.position.z === -20.2))).forEach(o => scene.remove(o));
scene.remove(seatMesh);
seatMesh = new THREE.Group(); scene.add(seatMesh);
const plush = M(0xc1121f, { roughness: .95 }), rib = M(0x8f0c17, { roughness: 1 }), frame = M(0x17151a, { roughness: .4, metalness: .5 }), tag = M(0xf1e2b8);
const rounded = (w, h, r, d) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .035, bevelThickness: .04, bevelSegments: 4 }).center();
};
const back = rounded(.76, .88, .24, .12), cushion = rounded(.72, .6, .12, .12), arm = new THREE.CylinderGeometry(.075, .075, .62, 12);
[-16.6, -18.6, -20.6, -22.6].forEach(z => [-4.8, -3.8, -2.8, -1.8, 1.8, 2.8, 3.8, 4.8].forEach(x => {
  const chair = new THREE.Group(); chair.position.set(x, 0, z); seatMesh.add(chair);
  put(back, plush, 0, .86, .34, chair).rotation.x = .12;
  [.64, .73, .82, .91].forEach(y => put(B(.6, .018, .02), rib, 0, y, .22 + (y - .86) * .12, chair));
  put(cushion, plush, 0, .47, -.02, chair).rotation.x = -Math.PI / 2;
  [-.43, .43].forEach(d => { put(arm, plush, d, .68, .02, chair).rotation.x = Math.PI / 2; put(B(.09, .6, .5), frame, d, .32, .04, chair); put(new THREE.CylinderGeometry(.05, .05, .02, 12), frame, d, .76, -.24, chair); });
  put(B(.14, .2, .012), tag, 0, 1.08, .25, chair);
  solids.push([x, z, .5]);
}));
put(B(2.1, .012, 14), M(0x3a3036, { roughness: 1 }), 0, .012, -20);
for (let z = -13.8; z > -26.8; z -= .7) [-1.06, 1.06].forEach(x => put(B(.05, .03, .14), new THREE.MeshBasicMaterial({ color: 0xffd34d }), x, .025, z));

// Timeline (tambahkan baris sendiri)
const timeline = ['Sekitar sebelas bulan sebelumnya: perjalanan mengenal kamu dimulai.', '09 September 2026: hari kamu bilang iya.', 'Selanjutnya: cerita yang masih akan kita tulis.'];
const board = put(B(.08, 1, 2.4), new THREE.MeshBasicMaterial({ map: createTextTexture('Our Timeline', 'Klik untuk membaca', { w: 512, h: 200 }) }), 3.45, 1.9, 11);
click(board, 'Our Timeline', 'Perjalanan kita', timeline.join('\n\n'));

// Strawberry Room rahasia (timur ruang bintang)
scene.children.filter(o => o.isMesh && Math.abs(o.position.x - 13.6) < .01).forEach(o => scene.remove(o));
const night = M(0x1c2242), rosy = M(0xd98ba0);
put(B(.2, 2.2, 2.2), night, 13.6, 4.1, -1.5);
put(B(.2, 5.2, 3.9), night, 13.6, 2.6, -4.55); put(B(.2, 5.2, 3.9), night, 13.6, 2.6, 1.55);
put(B(8, .1, 8), M(0xf3c9d3), 17.6, -.06, -1.5);
[[17.6, -5.5, 8, .2], [17.6, 2.5, 8, .2], [21.6, -1.5, .2, 8]].forEach(([x, z, w, d]) => put(B(w, 5.2, d), rosy, x, 2.6, z));
function berry(x, y, z, s) {
  const b = new THREE.Group(); b.position.set(x, y, z); b.scale.setScalar(s); scene.add(b);
  put(S(.2), M(0xd92f4a, { roughness: .25 }), 0, 0, 0, b).scale.set(1, .9, 1);
  put(new THREE.ConeGeometry(.19, .24, 16), M(0xd92f4a, { roughness: .25 }), 0, -.18, 0, b).rotation.x = Math.PI;
  put(new THREE.ConeGeometry(.14, .08, 6), green, 0, .2, 0, b); return b;
}
[[20.5, -4.5], [20.5, 1.5], [15, -4.5], [15, 1.5]].forEach(([x, z]) => berry(x, .9, z, 2));
const lamp = new THREE.PointLight(0xffa8bd, .9, 12); lamp.position.set(17.6, 4, -1.5); scene.add(lamp);
click(berry(19, 1.2, -1.5, 3), 'The Strawberry Room', 'Rahasia', 'I hope life will always be as sweet as the little moments I spend with you.');
const door = { x: 13.6, z: -1.5, sign: 1, locked: true };
const dg = new THREE.Group(); dg.position.set(13.6, 0, -1.5); dg.rotation.y = Math.PI / 2; scene.add(dg);
door.hinge = new THREE.Group(); door.hinge.position.x = -1.1; dg.add(door.hinge);
put(B(2.2, 3, .1), M(0xb8405c), 1.1, 1.5, 0, door.hinge); doors.push(door);
const key = berry(-2.9, .25, 13.8, .8);
click(key, '', '', '', () => {
  door.locked = false; scene.remove(key);
  areas.push([13, 14.2, -2.3, -.7], [14, 21.2, -5.1, 2.1]);
  showBanner('Kamu menemukan stroberi rahasia. Ada pintu yang terbuka di ruang bintang.', 6000);
});

// Layar pemuatan dan tutorial
const load = document.createElement('div');
load.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;background:#2b171f;color:#f3e3c8;font:italic 28px "Playfair Display",serif;transition:opacity 1s';
load.textContent = 'The Museum of Us'; document.body.appendChild(load);
setTimeout(() => { load.style.opacity = 0; setTimeout(() => load.remove(), 1000); }, 1500);
document.getElementById('btn-enter').addEventListener('click', () => setTimeout(() => showBanner('Berjalanlah mendekati pintu, klik benda untuk membaca, dan cari stroberi tersembunyi.', 7000), 600));

// Kado lorong: tutup naik di atas hati
(function fix() { requestAnimationFrame(fix); if (state.boxOpened) { giftLid.position.y = 1.7; giftHeart.position.y = Math.min(giftHeart.position.y, .95); } })();
})();
