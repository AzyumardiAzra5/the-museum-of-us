(() => {
const KEY = 'museum-of-us';
let save = { box: false, eva: [], stars: [], cine: [], berry: false, lock: false, end: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, ...o });
const put = (geo, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const el = (tag, css, text = '') => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; return e; };

// Dinding belakang bioskop
const cine = M(0xc88a9c);
[-4.2, 4.2].forEach(x => put(B(5.9, 7, .1), cine, x, 3.5, -13.15));
put(B(2.5, 3.8, .1), cine, 0, 5.1, -13.15);

// Taman: lampu, bangku, pagar, kebun stroberi, kelopak
const wood = M(0x9a6648), iron = M(0x3b3036), cream = M(0xf5eee2), red = M(0xd92f4a), leaf = M(0x3f7a45);
const lamps = [];
const black = M(0x17151a, { metalness: .7, roughness: .35 }), shine = new THREE.MeshBasicMaterial({ color: 0xffe9b0 });
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
[17, 21, 25].forEach(z => [-2.2, 2.2].forEach(x => {
  put(cyl(.1, .17, .4), black, x, .2, z); put(cyl(.035, .055, 2.4), black, x, 1.6, z);
  [.42, 1.3, 2.3].forEach(y => put(cyl(.08, .08, .05), black, x, y, z));
  put(new THREE.SphereGeometry(.06, 10, 8), black, x, 2.86, z);
  const glow = new THREE.Group(); glow.position.set(x, 2.5, z); scene.add(glow); lamps.push(glow);
  [-1, 1].forEach(k => {
    const curve = new THREE.CatmullRomCurve3([[0, 2.7], [.16, 2.9], [.36, 2.92], [.46, 2.76]].map(p => new THREE.Vector3(x + k * p[0], p[1], z)));
    put(new THREE.TubeGeometry(curve, 24, .018, 8), black, 0, 0, 0);
    put(new THREE.TorusGeometry(.07, .012, 8, 20, 4.7), black, x + k * .14, 2.78, z);
    const lx = x + k * .46;
    put(cyl(.04, .19, .14, 6), black, lx, 2.69, z); put(cyl(.15, .09, .3, 6), black, lx, 2.47, z).material = new THREE.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: .35 });
    put(cyl(.1, .03, .1, 6), black, lx, 2.27, z); put(cyl(.008, .008, .1), black, lx, 2.18, z);
    put(new THREE.SphereGeometry(.06, 10, 8), shine, k * .46, -.03, 0, glow);
  });
  solids.push([x, z, .25]);
}));
[[-5.8, 19], [5.8, 19]].forEach(([x, z]) => {
  const k = Math.sign(x);
  put(B(.6, .1, 1.8), wood, x, .48, z); put(B(.1, .6, 1.8), wood, x + k * .3, .85, z);
  [-.75, .75].forEach(d => put(B(.5, .45, .1), iron, x, .22, z + d));
  solids.push([x, z - .5, .6], [x, z + .5, .6]);
});
for (let x = -6.8; x <= 6.8; x += .45) put(B(.09, .8, .06), cream, x, .4, 26.8);
for (let z = 15.6; z <= 26.6; z += .45) [-6.8, 6.8].forEach(x => put(B(.06, .8, .09), cream, x, .4, z));
const bush = new THREE.SphereGeometry(.28, 10, 8), fruit = new THREE.SphereGeometry(.07, 8, 6);
[-1, 1].forEach(k => { for (let i = 0; i < 8; i++) {
  const x = k * (3 + (i % 2) * .9), z = 24.4 + Math.floor(i / 2) * .6;
  put(bush, leaf, x, .12, z).scale.y = .55;
  [-.15, .1].forEach(d => put(fruit, red, x + d, .24, z + d).scale.y = 1.25);
}});
const petals = [], petalMat = M(0xf6a5ba, { side: THREE.DoubleSide });
for (let i = 0; i < 60; i++) petals.push(put(new THREE.CircleGeometry(.05, 6), petalMat, Math.random() * 12 - 6, Math.random() * 4, 16 + Math.random() * 10));

// Suara langkah dan pintu (Web Audio)
let ac;
addEventListener('pointerdown', () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); });
addEventListener('keydown', () => ac && ac.resume());
function tone(freq, dur, vol, type = 'sine') {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
  o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}

// Misi dan potongan surat
const missions = [
  ['Buka kotak kenangan', 'Dekati kado pink di lorong', () => save.box ? 1 : 0, 1],
  ['Kenali Dede', 'Baca 9 foto di Ruang Seni (pintu kiri)', () => save.eva.length, 9],
  ['Kumpulkan alasan', 'Baca bintang di ruang kanan', () => save.stars.length, 10],
  ['Nonton kenangan kita', 'Duduk di bioskop sampai bab tiga', () => save.cine.length, 3]];
const done = m => m[2]() >= m[3];
const parts = LETTER.split('\n\n'), size = Math.ceil(parts.length / missions.length);
const piece = i => parts.slice(i * size, (i + 1) * size).join('\n\n');

function panel(title, lines) {
  const v = el('div', 'position:fixed;inset:0;z-index:95;background:rgba(30,18,22,.96);color:#fbe6c0;overflow:auto;padding:24px;white-space:pre-line;line-height:1.6');
  v.appendChild(el('h2', 'font:28px "Playfair Display",serif', title));
  lines.forEach(t => v.appendChild(el('p', 'margin:12px 0;max-width:640px', t)));
  const close = el('button', 'border:1px solid #d9b676;border-radius:99px;padding:8px 24px', 'Tutup');
  close.onclick = () => v.remove(); v.appendChild(close); document.body.appendChild(v); return v;
}
const album = () => panel('Album Kenangan', [
  ...missions.map((m, i) => done(m) ? 'Potongan surat ' + (i + 1) + '\n' + piece(i) : 'Potongan ' + (i + 1) + ' belum ditemukan'),
  ...EVA_PHOTOS.filter(p => save.eva.includes(p.title)).map(p => p.title + ': ' + p.message),
  ...save.stars.map(n => 'Alasan ke-' + n + ': ' + REASONS[n - 1])]);
const pin = document.querySelector('[aria-label="Denah museum"]');
const btn = el('button', 'width:auto;padding:0 14px');
btn.className = pin.className; btn.setAttribute('aria-label', 'Misi');
btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 21V4h13l-3 4 3 4H5"/></svg>';
btn.onclick = () => {
  const v = panel('Misi Dede', [...missions.map(m => (done(m) ? 'Selesai: ' : '') + m[0] + ' (' + Math.min(m[2](), m[3]) + '/' + m[3] + ')\n' + m[1]),
    'Rahasia: ada yang merah dan manis bersembunyi dekat pintu taman.']);
  const a = el('button', 'margin-left:12px;text-decoration:underline', 'Buka album'); a.onclick = () => { v.remove(); album(); }; v.appendChild(a);
};
pin.parentNode.insertBefore(btn, pin);

// Pintu terkunci bertahap
const locks = [[0, () => done(missions[0])], [1, () => done(missions[1]) && save.lock], [2, () => done(missions[2]) && done(missions[3])]]
  .map(([i, ok]) => { const d = doors[i], solid = [d.x, d.z, 1.15]; d.locked = true; solids.push(solid); return { d, solid, ok }; });

// Kunci memori di pintu bintang
let asking = false;
function ask() {
  asking = true;
  const v = panel('Kunci Memori', ['Aku memanggilmu apa?']);
  const input = el('input', 'color:#222;padding:8px;border-radius:8px;margin-right:12px'), hint = el('p', '');
  const ok = el('button', 'text-decoration:underline', 'Jawab');
  ok.onclick = () => {
    if (/dede|bulan/i.test(input.value)) { save.lock = true; persist(); v.remove(); }
    else hint.textContent = 'Hehe, coba ingat lagi. Dia bersinar di malam hari.';
  };
  v.append(input, ok, hint);
}

// Surat di taman dan akhir cerita
const letter = new THREE.Group(); letter.position.set(0, 1.45, 24);
put(B(.7, .45, .04), new THREE.MeshBasicMaterial({ color: 0xf6ead8 }), 0, 0, 0, letter);
put(new THREE.SphereGeometry(.07, 16, 12), red, 0, 0, .04, letter); put(B(.015, 1.8, .015), iron, 0, 1.1, 0, letter);
put(B(1.6, .08, .08), wood, 0, 3.45, 24); [-.8, .8].forEach(x => put(B(.08, 3.45, .08), wood, x, 1.72, 24));
let reading = false, ending = false;
letter.userData = { info: ['Surat Terakhir', 'To My Moon, From Your Bumi', LETTER], run: () => {
  document.getElementById('photo-modal-title').textContent = 'Surat Terakhir';
  document.getElementById('photo-modal-date').textContent = 'To My Moon, From Your Bumi';
  document.getElementById('photo-modal-desc').textContent = LETTER;
  document.getElementById('photo-modal').classList.remove('hidden'); reading = true;
}};
function finale() {
  ending = true; save.end = true; persist(); if (window.fireworks) window.fireworks();
}

// Game selalu mulai dengan kotak tertutup; progres lama hanya dipulihkan jika dipilih
document.getElementById('btn-enter').addEventListener('click', () => {
  if (!save.box) return;
  const v = el('div', 'position:fixed;inset:0;z-index:150;display:flex;gap:16px;align-items:center;justify-content:center;background:rgba(30,18,22,.96);color:#fbe6c0');
  [['Lanjutkan', () => { openMemoryBox(); if (save.berry) { const k = exhibits.find(e => e.userData.run && e !== letter); if (k) k.userData.run(); } v.remove(); }],
   ['Mulai dari awal', () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }]].forEach(([text, run]) => {
    const b = el('button', 'border:1px solid #d9b676;border-radius:99px;padding:10px 24px', text); b.onclick = run; v.appendChild(b);
  });
  document.body.appendChild(v);
}, { once: true });

// Pintu bioskop
const cineDoor = { x: 0, z: -13.2, sign: 1, locked: true };
const cineFrame = new THREE.Group(); cineFrame.position.set(0, 0, -13.2); scene.add(cineFrame);
cineDoor.hinge = new THREE.Group(); cineDoor.hinge.position.x = -1.25; cineFrame.add(cineDoor.hinge);
put(B(2.5, 3.2, .1), wood, 1.25, 1.6, 0, cineDoor.hinge); put(B(.08, .08, .26), red, 2.2, 1.4, 0, cineDoor.hinge);
doors.push(cineDoor);

let letterOn = false, stepAt = 0, count = -1, doorWas = [];
(function tick(t) {
  requestAnimationFrame(tick);
  cineFrame.visible = state.boxOpened; cineDoor.locked = !state.boxOpened;
  const p = camera.position, modal = !document.getElementById('photo-modal').classList.contains('hidden');
  if (modal) {
    const title = document.getElementById('photo-modal-title').textContent;
    const n = +(title.match(/mencintaimu ke-(\d+)/) || [])[1];
    if (n && !save.stars.includes(n)) { save.stars.push(n); persist(); }
    if (EVA_PHOTOS.some(e => e.title === title) && !save.eva.includes(title)) { save.eva.push(title); persist(); }
  } else if (reading && !ending) finale();
  if (state.boxOpened && !save.box) { save.box = true; persist(); }
  if (state.isSeated && state.chapter < 3 && !save.cine.includes(state.chapter)) { save.cine.push(state.chapter); persist(); }
  if (!save.berry && doors.some(d => d.x === 13.6 && !d.locked)) { save.berry = true; persist(); }
  locks.forEach(l => { if (l.d.locked && l.ok()) { l.d.locked = false; solids.splice(solids.indexOf(l.solid), 1); } });
  if (!asking && done(missions[1]) && !save.lock && Math.hypot(p.x - 3.6, p.z + 1.5) < 2) ask();
  if (asking && Math.hypot(p.x - 3.6, p.z + 1.5) > 3) asking = false;
  const c = missions.filter(done).length;
  if (c > count && count >= 0) showBanner('Misi selesai. Potongan surat ' + c + ' masuk ke album.', 5000);
  count = c;
  if (!letterOn && c === missions.length) { letterOn = true; scene.add(letter); exhibits.push(letter); showBanner('Semua potongan menyatu. Suratnya menunggumu di taman.', 7000); }
  if (Math.floor(walk / Math.PI) !== stepAt) { stepAt = Math.floor(walk / Math.PI); tone(90, .09, .12, 'triangle'); }
  doors.forEach((d, i) => { const open = Math.abs(d.hinge.rotation.y) > .15; if (open && !doorWas[i]) tone(180, .45, .06, 'sawtooth'); doorWas[i] = open; });
  petals.forEach((q, i) => { q.position.y -= .006; q.position.x += Math.sin((t || 0) * .001 + i) * .003; q.rotation.x += .02; if (q.position.y < 0) q.position.y = 4; });
  const art = teddy.parent, dx = p.x - art.position.x, dz = p.z - art.position.z;
  teddy.rotation.y += ((Math.hypot(dx, dz) < 4 ? Math.atan2(dx, dz) - art.rotation.y : 0) - teddy.rotation.y) * .05;
})();
})();
