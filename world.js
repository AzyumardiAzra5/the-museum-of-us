// Dunia tersambung: pintu, tabrakan, tangan pemain
const openW = new THREE.MeshStandardMaterial({ color: 0x5a3a44, roughness: .85 });
const nightW = new THREE.MeshStandardMaterial({ color: 0x1c2242, roughness: .9 });
const glassW = new THREE.MeshStandardMaterial({ color: 0xcfe6e4, roughness: .2, transparent: true, opacity: .45 });
const woodW = new THREE.MeshStandardMaterial({ color: 0x8a5a44, roughness: .5 });
const goldW = new THREE.MeshStandardMaterial({ color: 0xc9a96a, roughness: .3, metalness: .6 });
function block(w, h, d, mat, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m;
}
scene.remove(leftWall, rightWall, backWall);
// Dinding lorong dengan lubang pintu
[-3.6, 3.6].forEach(x => {
  block(.2, 5.2, 10.4, wallMat, x, 2.6, -7.8);
  block(.2, 5.2, 15.4, wallMat, x, 2.6, 7.3);
  block(.2, 2.2, 2.2, wallMat, x, 4.1, -1.5);
});
[-2.35, 2.35].forEach(x => block(2.5, 5.2, .2, wallMat, x, 2.6, 15));
block(2.2, 2.2, .2, wallMat, 0, 4.1, 15);

// Lantai dan dinding ruang samping
[[-8.6, openW], [8.6, nightW]].forEach(([cx, m]) => {
  block(10, .1, 10, woodW, cx, -.06, -1.5);
  block(10, 5.2, .2, m, cx, 2.6, -6.5); block(10, 5.2, .2, m, cx, 2.6, 3.5);
  block(.2, 5.2, 10, m, cx + Math.sign(cx) * 5, 2.6, -1.5);
});
// Taman
block(14, .1, 12, new THREE.MeshStandardMaterial({ color: 0x6f8a58 }), 0, -.06, 21);
block(14, 3, .1, glassW, 0, 1.5, 27); [-7, 7].forEach(x => block(.1, 3, 12, glassW, x, 1.5, 21));
const sun = new THREE.PointLight(0xffdca0, 1, 18); sun.position.set(0, 4.5, 21); scene.add(sun);

// Pintu berengsel, terbuka saat didekati
const doors = [[-3.6, -1.5, Math.PI / 2], [3.6, -1.5, Math.PI / 2], [0, 15, 0]].map(([x, z, r]) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
  const hinge = new THREE.Group(); hinge.position.x = -1.1; g.add(hinge);
  block(2.2, 3, .1, woodW, 1.1, 1.5, 0, hinge);
  block(.08, .08, .26, goldW, 1.95, 1.3, 0, hinge);
  [-1.16, 1.16].forEach(dx => block(.12, 3.1, .4, goldW, dx, 1.55, 0, g));
  block(2.44, .12, .4, goldW, 0, 3.06, 0, g);
  return { x, z, hinge, sign: x > 0 ? -1 : 1 };
});

// Area yang bisa dilewati: [x1, x2, z1, z2]
const areas = [[-3.2, 3.2, -11.9, 14.6], [-.9, .9, -13.6, -11.6], [-5.6, 5.6, -25.8, -13.3],
  [-4, -3, -2.3, -.7], [-13.2, -4, -6.1, 3.1], [3, 4, -2.3, -.7], [4, 13.2, -6.1, 3.1],
  [-.8, .8, 14.4, 15.6], [-6.6, 6.6, 15.4, 26.6]];
const solids = [[-1.9, -3, .75], [1.9, 2, .75], [0, -10.3, .8], [-8.6, -2.5, .85]];
[7.5, 1.5, -4.5].forEach(z => [-2.45, 2.45].forEach(x => solids.push([x, z - .85, .3], [x, z + .85, .3])));
const canStand = (x, z) => (state.boxOpened || z > -8.5) &&
  areas.some(a => x >= a[0] && x <= a[1] && z >= a[2] && z <= a[3]) &&
  !solids.some(s => Math.hypot(x - s[0], z - s[1]) < s[2]);

// Tangan
scene.add(camera);
const skin = new THREE.MeshStandardMaterial({ color: 0xd9a07c, roughness: .7 });
const sleeve = new THREE.MeshStandardMaterial({ color: 0xf08fb0, roughness: .8 });
const hands = [-1, 1].map(k => {
  const h = new THREE.Group(); camera.add(h);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.022, .034, .16, 14), sleeve);
  arm.rotation.x = -1.25; arm.position.set(0, -.02, .07); h.add(arm);
  const part = (r, x, y, z, sx, sy, sz) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), skin); m.position.set(x, y, z); m.scale.set(sx, sy, sz); h.add(m);
  };
  part(.028, 0, 0, -.025, 1, .6, 1.2);
  [-.018, -.006, .006, .018].forEach(x => part(.007, x, 0, -.065, 1, 1, 2.6));
  part(.009, -.03 * k, 0, -.035, 1, 1, 2);
  h.userData.k = k; return h;
});

let last = camera.position.clone(), walk = 0, reach = 0, bumpAt = 0;
container.addEventListener('pointerup', () => reach = 1);
function movePlayer() {
  const p = camera.position;
  if (p.distanceTo(last) > 2) last.copy(p); // posisi diatur kursi bioskop
  let { x, z } = p;
  if (!canStand(x, z)) {
    if (canStand(x, last.z)) z = last.z; else if (canStand(last.x, z)) x = last.x; else { x = last.x; z = last.z; }
    if (performance.now() - bumpAt > 500) { bumpAt = performance.now(); if (navigator.vibrate) navigator.vibrate(40); }
  }
  walk += Math.hypot(x - last.x, z - last.z) * 4.5;
  const shake = Math.max(0, 1 - (performance.now() - bumpAt) / 180) * .025;
  p.set(x, 1.7 + Math.sin(walk) * .035 - shake, z);
  last.copy(p);
}
function updateWorld() {
  doors.forEach(d => {
    const near = !d.locked && d.open;
    d.hinge.rotation.y += ((near ? d.sign * 1.6 : 0) - d.hinge.rotation.y) * .08;
  });
  reach *= .9;
  const bumping = performance.now() - bumpAt < 180;
  hands.forEach(h => {
    const k = h.userData.k, r = k > 0 ? reach : 0;
    h.visible = !state.isSeated;
    h.position.set(k * (.11 - r * .05), -.13 + Math.sin(walk + (k > 0 ? Math.PI : 0)) * .012 + r * .06 + (bumping ? .04 : 0), -.27 - r * .06);
  });
}
document.getElementById('btn-map').style.display = 'none';

// Papan nama di atas pintu
[['Ruang Seni Eva', -3.47, -1.5, Math.PI / 2], ['A Thousand Little Reasons', 3.47, -1.5, -Math.PI / 2], ['Taman Tulip', 0, 14.87, Math.PI]]
  .forEach(([name, x, z, r]) => {
    const tex = createTextTexture(name, '', { w: 1024, h: 160, font: 'bold 64px "Playfair Display", serif' });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .41), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(x, 3.5, z); sign.rotation.y = r; scene.add(sign);
  });

// Denah (hanya untuk dilihat, tidak memindahkan pemain)
(() => {
  const box = (x, y, w, h, name) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a2f3a" stroke="#d9b676" stroke-width=".25"/><text x="${x + w / 2}" y="${y + h / 2}" fill="#fbe6c0" font-size="1.25" text-anchor="middle">${name}</text>`;
  const view = document.createElement('div');
  view.style.cssText = 'display:none;position:fixed;inset:0;z-index:90;background:rgba(30,18,22,.94);flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fbe6c0';
  view.innerHTML = `<svg viewBox="-15 -28 30 57" style="height:80vh;max-width:94vw">
    ${box(-5.6, -26, 11.2, 13, 'Bioskop')}${box(-3.6, -13, 7.2, 28, 'Museum')}${box(-13.6, -6.5, 10, 10, 'Ruang Eva')}
    ${box(3.6, -6.5, 10, 10, 'Ruang Bintang')}${box(-7, 15, 14, 12, 'Taman Tulip')}
    <circle r=".6" fill="#ff8fa8" stroke="#fff" stroke-width=".2"/></svg>
    <span>Titik merah muda adalah posisimu</span><button style="border:1px solid #d9b676;border-radius:99px;padding:8px 24px">Tutup denah</button>`;
  document.body.appendChild(view);
  view.querySelector('button').onclick = () => view.style.display = 'none';
  const old = document.getElementById('btn-map');
  const btn = document.createElement('button');
  btn.className = old.className; btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>';
  btn.setAttribute('aria-label', 'Denah museum');
  btn.style.width = 'auto'; btn.style.padding = '0 14px';
  btn.onclick = () => {
    const dot = view.querySelector('circle');
    dot.setAttribute('cx', camera.position.x); dot.setAttribute('cy', camera.position.z);
    view.style.display = 'flex';
  };
  old.parentNode.insertBefore(btn, old);
})();

// Petunjuk saat menatap benda yang bisa diklik
const gaze = new THREE.Raycaster(), center = new THREE.Vector2();
const tip = document.createElement('div');
tip.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;pointer-events:none;color:#fff;text-shadow:0 1px 4px #000;font-size:13px;text-align:center';
document.body.appendChild(tip);
setInterval(() => {
  gaze.setFromCamera(center, camera);
  const hit = gaze.intersectObjects([...exhibits, ...clickablePhotos], true)[0];
  tip.textContent = hit && hit.distance < 4.5 && !state.isSeated && !window.promptOn ? 'Klik benda ini untuk membaca' : '';
}, 200);
