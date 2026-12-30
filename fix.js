(() => {
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const all = test => { const out = []; scene.traverse(o => o.isMesh && test(o) && out.push(o)); return out; };

// Kepala tulip enam kelopak
const petal = new THREE.SphereGeometry(.06, 12, 10), v = petal.attributes.position;
for (let i = 0; i < v.count; i++) {
  const t = (v.getY(i) + .06) / .12, w = 1 - Math.pow(t, 3) * .85;
  v.setXYZ(i, v.getX(i) * w, v.getY(i) * 1.6 + .09, v.getZ(i) * .35 * w + t * t * .022);
}
petal.computeVertexNormals();
const tones = [0xe8809c, 0xfff1e8, 0xd8485a].map(c => M(c, { side: THREE.DoubleSide })), green = M(0x3f7a45);
function head(parent, x, y, z, mat, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; put(petal, mat, Math.sin(a) * .032, 0, Math.cos(a) * .032, g).rotation.y = a; }
  return g;
}

// Ruang Eva: tulip baru di dalam vas
const eva = scene.children.find(o => o.isGroup && Math.abs(o.position.x + 8.6) < .01);
eva.children.filter(o => o.isMesh && (o.geometry.parameters.radiusTop === .012 || o.geometry.parameters.radius === .07)).forEach(o => eva.remove(o));
put(new THREE.CylinderGeometry(.2, .13, .4, 24), M(0xc9a96a, { metalness: .6, roughness: .3 }), 0, 1.1, -1, eva);
for (let i = 0; i < 11; i++) {
  const a = i * 2.4, d = .03 + i * .018, stem = new THREE.Group();
  stem.position.set(Math.cos(a) * .05, 1.2, -1 + Math.sin(a) * .05);
  stem.rotation.set(Math.sin(a) * d * 1.8, 0, -Math.cos(a) * d * 1.8); eva.add(stem);
  put(new THREE.CylinderGeometry(.01, .012, .5), green, 0, .25, 0, stem);
  const leaf = put(new THREE.SphereGeometry(.05, 10, 8), green, .035, .24, 0, stem); leaf.scale.set(.45, 2.6, .15); leaf.rotation.z = -.35;
  head(stem, 0, .48, 0, tones[i % 2]);
}

// Lengkungan bunga pintu bioskop, papan nama di depan bunga
all(o => o.geometry.type === 'DodecahedronGeometry' && o.parent !== scene && o.parent !== bouquet3D && o.geometry.parameters.radius >= .13 && o.geometry.parameters.radius <= .23).forEach((o, i) => {
  o.parent.remove(o);
});
all(o => o.geometry.parameters && o.geometry.parameters.width === 2.6 && o.geometry.parameters.height === .65)
  .forEach(o => { o.position.set(0, 4.05, .4); });

// Warna tembok konsisten: tiap ruang memakai satu material di semua sisi
function liner(x, z, len, mat, rotate) { // tembok dengan bukaan pintu di tengah
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotate; scene.add(g);
  [-1, 1].forEach(k => put(B((len - 2.3) / 2, 5.2, .06), mat, k * (len + 2.3) / 4, 2.6, 0, g));
  put(B(2.3, 2.1, .06), mat, 0, 4.15, 0, g);
}
liner(-3.74, -1.5, 9.9, openW, Math.PI / 2);
liner(3.74, -1.5, 9.9, nightW, Math.PI / 2);
all(o => o.material.color && o.parent === scene && Math.abs(o.position.z + 13.15) < .01).forEach(o => o.material = cinemaWallMat);
// Taman: tembok sewarna di keempat sisi
glassW.color.set(0xa9bfa4); glassW.opacity = 1; glassW.transparent = false; glassW.needsUpdate = true;
[-1, 1].forEach(k => {
  put(B(12.7, 5.2, .1), glassW, k * 7.55, 2.6, 15.14);
  put(B(.1, 5.2, 12), glassW, k * 7.06, 2.6, 21);
});
put(B(2.5, 5.2, .06), glassW, -2.35, 2.6, 15.14); put(B(2.5, 5.2, .06), glassW, 2.35, 2.6, 15.14);
put(B(2.2, 2.05, .06), glassW, 0, 4.18, 15.14); put(B(14.2, 5.2, .1), glassW, 0, 2.6, 27.06);

// Pintu rahasia menyatu dengan tembok biru
const secret = doors.find(d => d.x === 13.6);
if (secret) secret.hinge.children[0].material = nightW;

// Hiasan ruang alasan: bulan sabit dan rasi bintang di tiga sisi
const sky = (moon) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#131a3d'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#d9b676'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 376);
  g.fillStyle = '#fbe6c0';
  if (moon) {
    g.shadowColor = '#fbe6c0'; g.shadowBlur = 30; g.beginPath();
    g.arc(256, 165, 105, Math.PI * .28, Math.PI * 1.57);
    g.bezierCurveTo(175, 90, 195, 250, 329, 240); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#fbe6c0'; g.font = 'italic 36px serif'; g.textAlign = 'center'; g.fillText('My Moon', 256, 340);
  } else {
    const pts = [[70, 270], [140, 150], [230, 200], [300, 90], [390, 160], [450, 80]];
    g.lineWidth = 2; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke();
    pts.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); });
  }
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
};
const moonFrame = put(new THREE.PlaneGeometry(2.4, 1.8), sky(true), 13.47, 2.4, -4.6);
moonFrame.rotation.y = -Math.PI / 2;
moonFrame.userData.info = ['My Moon', 'Bulanku', 'Bulan nggak selalu bulat penuh, tapi tetap aku cari tiap malam. Kamu juga gitu: lagi ceria atau lagi capek, tetap kamu yang aku cari.'];
exhibits.push(moonFrame);

// Posisi simetris di dinding kiri (z = -6.36) dan kanan (z = 3.36)
[[6.6, -6.36, 0], [10.6, -6.36, 0], [10.6, 3.36, Math.PI], [6.6, 3.36, Math.PI]].forEach(([x, z, r], i) => {
  const p = SKETCHES[i], f = new THREE.Group(); f.position.set(x, 2.2, z); f.rotation.y = r; scene.add(f);
  f.userData.info = [p.title, 'Sketsa buatan tanganku', p.message]; exhibits.push(f);
  put(B(1.5, 1.95, .06), goldW, 0, 0, 0, f);
  const tex = new THREE.TextureLoader().load(p.url);
  put(new THREE.PlaneGeometry(1.35, 1.8), new THREE.MeshBasicMaterial({ map: tex }), 0, 0, .035, f);
});

// Vas lobi: ganti bola dengan tulip bertangkai
all(o => o.parent === scene && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius === .065).forEach(o => scene.remove(o));
all(o => o.parent === scene && o.geometry.parameters.radiusTop === .1 && o.geometry.parameters.radiusBottom === .07).forEach(vase => {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, tilt = .06 + i * .045, stem = new THREE.Group();
    stem.position.set(vase.position.x, 1.02, vase.position.z); stem.rotation.set(Math.sin(a) * tilt, 0, Math.cos(a) * tilt); scene.add(stem);
    put(new THREE.CylinderGeometry(.008, .008, .34), green, 0, .17, 0, stem);
    const leaf = put(new THREE.SphereGeometry(.04, 10, 8), green, .025, .15, 0, stem); leaf.scale.set(.4, 2.4, .15); leaf.rotation.z = -.35;
    head(stem, 0, .32, 0, tones[i % 3], .9);
  }
});

// Hati di lobi jadi pink
heart.material.color.set(0xf06a9b); heart.material.metalness = .35; heart.material.roughness = .3;

// Buket penutup: selalu terlihat di depan kursi, dan menunggu di dekat layar setelah berdiri
let got = false, wasSeated = false;
(function follow() {
  requestAnimationFrame(follow);
  if (state.chapter === 3 && state.isSeated) got = true;
  if (got) {
    bouquet3D.visible = true;
    bouquet3D.position.x = 0; bouquet3D.position.z = -23.5;
    if (wasSeated && !state.isSeated) showBanner('Buketmu menunggu di dekat layar. Ketuk untuk membukanya.', 5000);
  }
  wasSeated = state.isSeated;
})();

// Tulip di pelukan teddy
tulips.children.slice().forEach(o => tulips.remove(o));
[-1, 0, 1].forEach((k, i) => {
  const stem = new THREE.Group(); stem.rotation.z = -k * .38; tulips.add(stem);
  put(new THREE.CylinderGeometry(.008, .01, .22), green, 0, .09, 0, stem);
  const leaf = put(new THREE.SphereGeometry(.035, 10, 8), green, .02, .08, .01, stem); leaf.scale.set(.4, 2.6, .15); leaf.rotation.z = -.4;
  head(stem, 0, .2, 0, tones[i === 1 ? 2 : 0], 1.1);
});

// Stroberi: badan meruncing, biji, dan daun mahkota
const profile = [[0, -.27], [.07, -.23], [.15, -.11], [.205, .04], [.2, .13], [.13, .19], [0, .17]].map(p => new THREE.Vector2(...p));
const body = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(30), 32);
const skin = M(0xd9213c, { roughness: .28, side: THREE.DoubleSide }), seed = M(0xf5d76e), sep = new THREE.SphereGeometry(.05, 8, 6);
function berry(g) {
  put(body, skin, 0, 0, 0, g);
  [[-.17, .12], [-.09, .17], [0, .2], [.08, .207]].forEach(([y, r], row) => {
    for (let i = 0; i < 10; i++) { const a = (i + row / 2) * Math.PI / 5; put(new THREE.SphereGeometry(.009, 6, 5), seed, Math.sin(a) * r, y, Math.cos(a) * r, g); }
  });
  for (let i = 0; i < 7; i++) {
    const a = i * .9, l = put(sep, green, Math.sin(a) * .09, .19, Math.cos(a) * .09, g);
    l.scale.set(.6, .18, 2.3); l.rotation.set(.3, a, 0);
  }
  put(new THREE.CylinderGeometry(.012, .018, .09), green, 0, .23, 0, g);
}
scene.children.filter(o => o.isGroup && o.children[0] && o.children[0].geometry && o.children[0].geometry.parameters.radius === .2)
  .forEach(g => { g.children.slice().forEach(c => g.remove(c)); berry(g); });

// Rumput: tekstur tanah dan ribuan helai
const c = document.createElement('canvas'); c.width = c.height = 256; const x2 = c.getContext('2d');
x2.fillStyle = '#4f7a35'; x2.fillRect(0, 0, 256, 256);
for (let i = 0; i < 4000; i++) { x2.fillStyle = ['#3f6a2b', '#628f42', '#76a04e'][i % 3]; x2.fillRect(Math.random() * 256, Math.random() * 256, 2, 5); }
const soil = new THREE.CanvasTexture(c); soil.wrapS = soil.wrapT = THREE.RepeatWrapping; soil.repeat.set(5, 4);
const ground = put(new THREE.PlaneGeometry(14, 12), M(0xffffff, { map: soil, roughness: 1 }), 0, .003, 21); ground.rotation.x = -Math.PI / 2;
const blade = new THREE.ConeGeometry(.014, .13, 3); blade.translate(0, .065, 0);
const grass = new THREE.InstancedMesh(blade, M(0xffffff, { roughness: 1 }), 5000), d = new THREE.Object3D(), col = new THREE.Color();
for (let i = 0; i < 5000; i++) {
  const gx = (i % 2 ? 1 : -1) * (2 + Math.random() * 4.9);
  d.position.set(gx, 0, 15.3 + Math.random() * 11.4); d.rotation.set(Math.random() * .5 - .25, Math.random() * 6, Math.random() * .5 - .25);
  d.scale.setScalar(.6 + Math.random() * .8); d.updateMatrix(); grass.setMatrixAt(i, d.matrix);
  grass.setColorAt(i, col.set([0x4e8a34, 0x6ea544, 0x8bb85a][i % 3]));
}
scene.add(grass);
})();
