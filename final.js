(() => {
const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

// Taman selalu malam: langit, bintang, lampu menyala
scene.background = new THREE.Color(0x0b1030); if (scene.fog) scene.fog.color.set(0x0b1030);
const pos = [];
for (let i = 0; i < 700; i++) pos.push(Math.random() * 90 - 45, 8 + Math.random() * 30, Math.random() * 70 - 5);
const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff3d6, size: .12, fog: false })));
[18, 24].forEach(z => { const l = new THREE.PointLight(0xffd59a, .7, 9); l.position.set(0, 2.8, z); scene.add(l); });

// Our Timeline: tipografi di dinding, lima titik bercahaya
function text(lines, w, h, size) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#e0436f'; g.fillStyle = '#140a0e';
  lines.forEach((t, i) => { g.font = (i ? size * .8 : size) + 'px "Playfair Display", serif'; g.strokeText(t, w / 2, size * (1.2 + i * 1.3)); g.fillText(t, w / 2, size * (1.2 + i * 1.3)); });
  return basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
}
const wallText = (lines, w, h, size, y, z, pw, ph) => { const m = put(new THREE.PlaneGeometry(pw, ph), text(lines, w, h, size), 3.47, y, z); m.rotation.y = -Math.PI / 2; return m; };
const old = exhibits.findIndex(e => e.userData.info && e.userData.info[0] === 'Our Timeline');
if (old > -1) scene.remove(exhibits.splice(old, 1)[0]);
wallText(['Our Timeline'], 1024, 160, 90, 3.75, 11.1, 2.4, .375);
const gold = new THREE.MeshStandardMaterial({ color: 0xc9a96a, metalness: .7, roughness: .3 });
put(new THREE.BoxGeometry(.03, .015, 4.5), gold, 3.47, 2.5, 11.1);
[2.15, 4.1].forEach(y => put(new THREE.BoxGeometry(.05, .04, 4.8), gold, 3.47, y, 11.1));
[['Oktober 2025', 'Awal Pertemuan', 'Aku mengenalmu sebagai teman satu kelas, tanpa pernah menyangka kamu akan menjadi seseorang yang begitu berarti.'],
 ['November 2025', 'Mulai Mendekat', 'Percakapan sederhana perlahan membuka jalan, membuat dua hati semakin ingin mengenal.'],
 ['Januari 2026', 'Rasa yang Tumbuh', 'Tanpa banyak kata, ada rasa yang mulai hadir dan diam-diam semakin menetap.'],
 ['Agustus 2026', 'Sebuah Keberanian', 'Akhirnya kusampaikan perasaan yang selama ini kusimpan, bersama harapan tentang kita.'],
 ['09 September 2026', 'Harapan Menjadi Nyata', 'Kamu menjawab perasaanku, dan sejak hari itu, aku tak lagi berjalan dengan harapan seorang diri.']]
.forEach(([date, title, story], i) => {
  const z = 9.2 + i * .95;
  wallText([date, title], 384, 128, 38, i % 2 ? 2.85 : 3.25, z, .84, .28);
  const dot = put(new THREE.SphereGeometry(.07, 16, 12), basic(0xffd9a0), 3.43, 2.5, z);
  dot.userData = { info: [title, date, story], run: () => {
    ['title', 'date', 'desc'].forEach((k, j) => document.getElementById('photo-modal-' + k).textContent = [title, date, story][j]);
    const m = document.getElementById('photo-modal'); m.classList.remove('hidden'); m.animate([{ opacity: 0 }, { opacity: 1 }], 700);
  } };
  exhibits.push(dot);
});

// Bioskop: empat lampu plafon, redup saat film diputar
const cine = [[-3, -17], [3, -17], [-3, -23.5], [3, -23.5]].map(([x, z]) => {
  put(new THREE.TorusGeometry(.28, .035, 8, 28), gold, x, 5.1, z).rotation.x = Math.PI / 2;
  const disc = put(new THREE.CircleGeometry(.26, 24), basic(0xfff0cf), x, 5.11, z); disc.rotation.x = Math.PI / 2;
  const l = new THREE.PointLight(0xffdcb0, 0, 8); l.position.set(x, 4.7, z); scene.add(l); return { l, disc };
});

// Pintu manual, ajakan duduk, satu notifikasi aktif
const btn = document.createElement('button');
btn.style.cssText = 'display:none;position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:45;background:#3a1e28;color:#fbe6c0;border:1px solid #d9b676;border-radius:99px;padding:12px 26px';
document.body.appendChild(btn);
let act = null; btn.onclick = () => act && act();
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'e' && act) act(); });
const blockers = new Map();
let room = '';
setInterval(() => {
  const p = camera.position; let label = ''; act = null;
  doors.forEach(d => {
    const dist = Math.hypot(p.x - d.x, p.z - d.z);
    if (d.open && dist > 2.6) d.open = false;
    if (!blockers.has(d)) blockers.set(d, [d.x, d.z, 1]);
    const s = blockers.get(d), i = solids.indexOf(s);
    if (d.open && i > -1) solids.splice(i, 1);
    if (!d.open && i < 0 && !d.locked && dist > 1.05) solids.push(s);
    if (!d.open && !d.locked && dist < 2.2 && !state.isSeated) { label = 'Klik untuk membuka pintu'; act = () => d.open = true; }
  });
  exhibits.forEach(e => {
    if (e.userData.info[0] === 'Kursi taman' && Math.hypot(p.x - e.position.x, p.z - e.position.z) < 2 && p.y > 1.4) { label = 'Klik untuk duduk'; act = e.userData.run; }
  });
  btn.textContent = label; btn.style.display = label ? 'block' : 'none'; window.promptOn = !!label;
  const now = p.z < -13.2 ? 'cinema' : p.z > 15 ? 'garden' : p.x < -3.6 ? 'art' : p.x > 13.6 ? 'berry' : p.x > 3.6 ? 'stars' : 'lobby';
  if (room && now !== room) showBanner('', 1);
  room = now;
  const film = state.isSeated && state.cinemaPlaying && state.chapter < 3;
  cine.forEach(c => { c.l.intensity += ((now === 'cinema' ? (film ? 0 : .5) : 0) - c.l.intensity) * .12; c.disc.material.color.setScalar(.15 + c.l.intensity * 1.7); });
}, 80);
})();
