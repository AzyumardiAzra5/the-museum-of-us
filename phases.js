(() => {
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 16, open) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const S = r => new THREE.SphereGeometry(r, 10, 8), ring = (r, t) => new THREE.TorusGeometry(r, t, 8, 40);
const rnd = Math.random, ticks = [];
const gold = M(0xc9a96a, { metalness: .7, roughness: .3 }), ivory = M(0xf4ecdf), green = M(0x3f7a45), wicker = M(0xb07c45, { roughness: .9 }), red = M(0xd9213c, { roughness: .3 });
const pinks = [0xf29ab5, 0xfff0ea, 0xd8627a].map(c => M(c)), petalG = new THREE.CircleGeometry(.05, 10);
function flower(x, y, z, i, p = scene) {
  const f = new THREE.Group(); f.position.set(x, y, z); p.add(f);
  for (let j = 0; j < 5; j++) { const a = j * 1.2566, m = put(petalG, pinks[i % 3], Math.cos(a) * .045, .008 * (j % 2), Math.sin(a) * .045, f); m.rotation.x = -Math.PI / 2 + Math.sin(a) * .35; m.rotation.y = -Math.cos(a) * .35; }
  put(S(.022), gold, 0, .012, 0, f); return f;
}

// Lilin dengan api berkedip dan lelehan
const flames = [];
for (let i = 0; i < 12; i++) {
  const a = i * Math.PI / 6, x = Math.cos(a) * 1.15, z = -10.3 + Math.sin(a) * 1.15, h = .16 + (i % 3) * .07;
  put(Cy(.045, .05, h), ivory, x, h / 2, z); put(Cy(.07, .08, .012), ivory, x, .012, z); put(S(.016), ivory, x + .043, h - .03, z);
  put(Cy(.004, .004, .03, 5), M(0x222222), x, h + .015, z);
  flames.push(put(new THREE.ConeGeometry(.022, .085, 8), new THREE.MeshBasicMaterial({ color: 0xffb347 }), x, h + .065, z));
}
const fire = new THREE.PointLight(0xff9d45, .6, 4); fire.position.set(0, .6, -9.6); scene.add(fire);

// Bunga jatuh membentuk hati mengelilingi kotak
const fall = [];
for (let i = 0; i < 56; i++) {
  const t = i / 56 * Math.PI * 2, x = Math.pow(Math.sin(t), 3) * 1.8, z = -10.3 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .11;
  fall.push({ f: flower(x, 5, z, i), x, z, delay: (i % 14) * .5 + rnd() });
}

// Plafon dengan lis emas dan lampu tanam
[[-8.6, 10], [8.6, 10], [17.6, 8]].forEach(([x, w]) => {
  put(B(w, .08, w), ivory, x, 5.17, -1.5);
  [w - 1.2, w - 3].forEach(s => [-1, 1].forEach(k => { put(B(s, .06, .1), gold, x, 5.1, -1.5 + k * s / 2); put(B(.1, .06, s), gold, x + k * s / 2, 5.1, -1.5); }));
  [-2, 2].forEach(a => [-2, 2].forEach(b => put(Cy(.14, .14, .03), new THREE.MeshBasicMaterial({ color: 0xfff0cf }), x + a, 5.11, -1.5 + b)));
});
// Taman terbuka: langit dan pagar tanaman rendah
if (!scene.background || !scene.background.isColor) scene.background = new THREE.Color();
scene.background.set(0xbfdcee);
scene.children.filter(o => o.isMesh && o.material === glassW && o.position.z > 15.5).forEach(o => { const h = o.geometry.parameters.height; o.scale.y = 1.8 / h; o.position.y = .9; });
glassW.color.set(0x55764a);

// Keranjang rotan berisi stroberi
const fruit = new THREE.ConeGeometry(.075, .14, 12);
[[-3.6, 17], [3.6, 21], [-4.2, 25.5]].forEach(([x, z]) => {
  put(Cy(.34, .25, .3, 20, true), wicker, x, .16, z); put(Cy(.25, .25, .02), wicker, x, .02, z);
  [[.27, .07], [.3, .17], [.34, .31]].forEach(([r, y]) => put(ring(r, .022), wicker, x, y, z).rotation.x = Math.PI / 2);
  put(new THREE.TorusGeometry(.33, .025, 8, 30, Math.PI), wicker, x, .31, z);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = Math.sqrt(i) * .065, s = .75 + rnd() * .45, g = new THREE.Group();
    g.position.set(x + Math.cos(a) * r, .33 - r * .3, z + Math.sin(a) * r); g.scale.setScalar(s); g.rotation.set(rnd() - .5, a, rnd() - .5); scene.add(g);
    put(fruit, red, 0, 0, 0, g).rotation.x = Math.PI; put(S(.075), red, 0, .065, 0, g).scale.y = .6; put(S(.05), green, 0, .11, 0, g).scale.y = .25;
  }
  solids.push([x, z, .45]);
});
// Kursi taman bisa diduduki
let seat = null;
const standBtn = document.createElement('button');
standBtn.textContent = 'Berdiri'; standBtn.style.cssText = 'display:none;position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:40;background:#3a1e28;color:#fff;border-radius:99px;padding:12px 28px';
standBtn.onclick = () => { camera.position.set(seat.x - Math.sign(seat.x) * 1.1, 1.7, seat.z); seat = null; standBtn.style.display = 'none'; };
document.body.appendChild(standBtn);
const walkMove = movePlayer;
movePlayer = () => { if (!seat) return walkMove(); camera.position.lerp(new THREE.Vector3(seat.x, 1.15, seat.z), .08); };
[[-5.8, 19], [5.8, 19], [-5.4, 23.4], [5.4, 23.4]].forEach(([x, z]) => {
  const hit = put(B(.8, 1, 1.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), x, .6, z);
  hit.userData = { info: ['Kursi taman'], run: () => { seat = { x, z }; state.yaw = x > 0 ? Math.PI / 2 : -Math.PI / 2; state.pitch = 0; standBtn.style.display = 'block'; } };
  exhibits.push(hit);
});

// Layar bioskop diketik huruf demi huruf (ketuk untuk menyelesaikan)
let budget = 0, used = 0, chapter = -1;
const fill = cinemaCtx.fillText.bind(cinemaCtx), render = renderCinemaSlide;
cinemaCtx.fillText = (t, x, y) => { fill(String(t).slice(0, Math.max(0, budget - used)), x, y); used += String(t).length + 10; };
renderCinemaSlide = i => { used = 0; if (i !== chapter) { chapter = i; budget = 0; } render(i); };
setInterval(() => { if (state.isSeated && budget < used) { budget++; renderCinemaSlide(state.chapter); } }, 60);
addEventListener('pointerup', () => { if (state.isSeated) { budget = 999; renderCinemaSlide(state.chapter); } });

// Kamera mendekat sebelum surat buket terbuka
const openLetter = openBouquetModal; let zoom = null;
openBouquetModal = () => { if (zoom !== null) return; zoom = camera.fov; setTimeout(() => { openLetter(); camera.fov = zoom; camera.updateProjectionMatrix(); zoom = null; }, 1200); };

// Lampu per ruangan menyala halus, musik opsional dengan crossfade
const zones = [['lobby', -3.6, 3.6, -13.2, 15], ['cinema', -7, 7, -28.5, -13.2], ['art', -13.6, -3.6, -6.5, 3.5], ['stars', 3.6, 13.6, -6.5, 3.5], ['strawberry', 13.6, 21.6, -5.5, 2.5], ['garden', -7, 7, 15, 27]];
const inZone = (z, p, m) => p.x >= z[1] - m && p.x <= z[2] + m && p.z >= z[3] - m && p.z <= z[4] + m;
const lights = []; scene.traverse(o => { if (o.isPointLight) { const p = o.getWorldPosition(new THREE.Vector3()), z = zones.find(q => inZone(q, p, 0)); if (z) lights.push([o, z, o.intensity]); } });
// Isi path file di sini, mis. 'audio/garden.mp3'
const files = { lobby: '', cinema: '', art: '', stars: '', strawberry: '', garden: '' };
const tracks = {}; let here = zones[0], started = false;
addEventListener('pointerdown', () => { if (started) return; started = true;
  Object.entries(files).forEach(([k, src]) => { if (!src) return; const a = new Audio(src); a.loop = true; a.volume = 0; a.play().catch(() => {}); tracks[k] = a; }); });

let prev = performance.now(), age = 0;
ticks.push((dt, t) => {
  flames.forEach((f, i) => { const k = 1 + Math.sin(t * 11 + i * 5) * .15 + rnd() * .15; f.scale.set(1, k, 1); f.rotation.z = Math.sin(t * 4 + i) * .15; });
  fire.intensity = .55 + Math.sin(t * 9) * .06 + rnd() * .08;
  if (state.boxOpened) { age += dt; fall.forEach((o, i) => { const k = Math.min(1, Math.max(0, (age - o.delay) / 4)); o.f.visible = k > 0; o.f.position.set(o.x + Math.sin(k * 9 + i) * .25 * (1 - k), .03 + 4.8 * (1 - k), o.z); o.f.rotation.set((1 - k) * 3, i + k * 4, 0); }); }
  else fall.forEach(o => o.f.visible = false);
  if (!inZone(here, camera.position, .5)) here = zones.find(z => inZone(z, camera.position, 0)) || here;
  lights.forEach(([l, z, base]) => l.intensity += (base * (z === here ? 1 : .12) - l.intensity) * Math.min(1, dt * 2));
  const on = document.body.innerText.includes('Musik: nyala');
  Object.entries(tracks).forEach(([k, a]) => a.volume += ((on && k === here[0] ? .5 : 0) - a.volume) * Math.min(1, dt));
});
(function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; ticks.forEach(f => f(dt, now / 1000)); })(prev);
})();
