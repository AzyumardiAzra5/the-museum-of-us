(() => {
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, side: THREE.DoubleSide, ...o });
const put = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };

// Buket: tulip bertangkai lengkung, kertas berlipat, pita satin
bouquet3D.children.slice().forEach(o => bouquet3D.remove(o));
const inner = new THREE.Group(); inner.position.y = -2; bouquet3D.add(inner);
const petal = new THREE.SphereGeometry(.06, 12, 10), v = petal.attributes.position;
for (let i = 0; i < v.count; i++) { const t = (v.getY(i) + .06) / .12, w = 1 - t * t * t * .85; v.setXYZ(i, v.getX(i) * w, v.getY(i) * 1.6 + .09, v.getZ(i) * .35 * w + t * t * .022); }
petal.computeVertexNormals();
const tones = [0xe8809c, 0xfff1e8, 0xf3a9bb, 0xd8627a].map(c => M(c)), green = M(0x3f7a45);
for (let i = 0; i < 15; i++) {
  const a = i * 2.4, r = .08 + Math.sqrt(i) * .085, x = Math.cos(a) * r, z = Math.sin(a) * r * .6, y = .5 - r * .35 + (i % 3) * .05;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -.35, 0), new THREE.Vector3(x * .25, .15, z * .25), new THREE.Vector3(x, y, z));
  put(new THREE.TubeGeometry(curve, 12, .012, 6), green, 0, 0, 0, inner);
  const h = new THREE.Group(); h.position.set(x, y - .03, z); h.rotation.set(z * .7, a, -x * .7); h.scale.setScalar(1.25 + (i % 3) * .12); inner.add(h);
  for (let j = 0; j < 6; j++) { const b = j * Math.PI / 3, k = j % 2 ? .026 : .034; put(petal, tones[i % 4], Math.sin(b) * k, 0, Math.cos(b) * k, h).rotation.y = b; }
  if (i > 8) { const l = put(new THREE.SphereGeometry(.07, 10, 8), green, x * 1.15, y - .2, z * 1.1, inner); l.scale.set(.45, 2.4, .12); l.rotation.z = -x * 1.8; }
}
[[0xf6e3d3, .48, 0], [0xf2b6c4, .42, .2]].forEach(([c, r, off]) => {
  const geo = new THREE.CylinderGeometry(r, .09, .72, 48, 4, true), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), top = (p.getY(i) + .36) / .72, f = 1 + Math.sin(a * 11 + off * 9) * .08 * top;
    p.setXYZ(i, p.getX(i) * f, p.getY(i) + Math.sin(a * 5 + off * 7) * .07 * top, p.getZ(i) * f * .75); }
  geo.computeVertexNormals(); put(geo, M(c), 0, -.12 - off * .2, 0, inner);
});
const satin = M(0xc9718a, { roughness: .3, metalness: .25 });
put(new THREE.TorusGeometry(.14, .03, 10, 32), satin, 0, -.36, 0, inner).rotation.x = Math.PI / 2;
[-1, 1].forEach(k => {
  const loop = put(new THREE.TorusGeometry(.09, .026, 10, 28), satin, k * .09, -.36, .14, inner); loop.scale.set(1.3, .7, 1); loop.rotation.z = k * .3;
  const tail = put(new THREE.BoxGeometry(.055, .3, .008), satin, k * .08, -.52, .14, inner); tail.rotation.z = k * .35;
});
put(new THREE.SphereGeometry(.04, 12, 10), satin, 0, -.36, .16, inner);
const glow = new THREE.PointLight(0xffd9c2, 0, 4); glow.position.set(0, .3, .8); bouquet3D.add(glow);

// Muncul perlahan di tempat tetap
let shown = 0, prev = performance.now();
(function rise(now) {
  requestAnimationFrame(rise);
  const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now;
  shown = bouquet3D.visible ? Math.min(1, shown + dt / 2.5) : 0;
  const e = 1 - Math.pow(1 - shown, 3);
  inner.position.y = -2 * (1 - e); glow.intensity = e * .9;
  inner.rotation.y = -bouquet3D.rotation.y + Math.sin(now * .0006) * .25;
})(prev);

// Surat buket: terbuka lalu diketik (ketuk untuk menyelesaikan)
const style = document.createElement('style');
style.textContent = '@keyframes unfold{from{opacity:0;transform:perspective(900px) translateY(60px) rotateX(-85deg)}to{opacity:1;transform:none}}#bouquet-modal>*{animation:unfold 1.2s cubic-bezier(.2,.8,.2,1);transform-origin:top}';
document.head.appendChild(style);
let typing = 0;
const lines = [...document.querySelectorAll('#bouquet-modal p')].map(el => [el, el.textContent.trim()]);
const open = openBouquetModal;
openBouquetModal = () => {
  open(); clearInterval(typing);
  lines.forEach(([el]) => el.textContent = '');
  let i = 0, n = 0;
  typing = setInterval(() => {
    if (!lines[i]) return clearInterval(typing);
    lines[i][0].textContent = lines[i][1].slice(0, ++n);
    if (n >= lines[i][1].length) { i++; n = 0; }
  }, 35);
};
document.getElementById('bouquet-modal').addEventListener('click', () => { clearInterval(typing); lines.forEach(([el, t]) => el.textContent = t); });

// Ending: kamera ke langit, kembang api, HAPPY NEW YEAR
window.fireworks = () => {
  const bursts = [], colors = [0xffd98a, 0xff9fc0, 0xfff6e6, 0xc9a6ff];
  let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  const boom = () => {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, ac.currentTime); o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + .6);
    g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .7); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .7);
  };
  const launch = () => {
    const n = 140, pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { const d = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(2 + Math.random() * 1.6); vel.push(d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: colors[bursts.length % 4], size: .14, transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.position.set(Math.random() * 12 - 6, 14 + Math.random() * 4, 31 + Math.random() * 3); pts.frustumCulled = false;
    scene.add(pts); bursts.push({ pts, vel, age: 0 }); boom();
  };
  const show = setInterval(launch, 900); setTimeout(() => clearInterval(show), 30000);
  let last = performance.now(), age = 0;
  (function run(now) {
    requestAnimationFrame(run);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; age += dt;
    if (age < 4) { state.yaw += (Math.PI - state.yaw) * dt * 1.5; state.pitch += (.75 - state.pitch) * dt * 1.5; }
    bursts.forEach(b => {
      if (!b.pts.parent) return;
      b.age += dt; const a = b.pts.geometry.attributes.position, drag = (1 - Math.exp(-1.8 * b.age)) / 1.8;
      b.vel.forEach((d, i) => a.setXYZ(i, d.x * drag, d.y * drag - .25 * b.age * b.age, d.z * drag));
      a.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - b.age / 2.4);
      if (b.age > 2.4) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); }
    });
  })(last);
  setTimeout(() => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;right:0;top:18%;z-index:60;text-align:center;color:#ffe7ad;font:600 clamp(36px,9vw,88px) "Playfair Display",serif;text-shadow:0 0 24px #ff8fb4;opacity:0;transform:scale(.8);transition:opacity 2s,transform 2s';
    box.textContent = 'HAPPY NEW YEAR';
    const wish = document.createElement('p');
    wish.textContent = '“Semoga di tahun yang baru ini, semakin banyak bahagia yang kita bagi, semakin banyak cerita yang kita ukir, dan semakin kuat kita dalam menjaga satu sama lain.”';
    wish.style.cssText = 'font:italic 17px/1.7 "Playfair Display",serif;max-width:600px;margin:18px auto;padding:0 20px;color:#fff3e0';
    const who = document.createElement('div'); who.textContent = 'KAKA & DEDE'; who.style.cssText = 'font:13px Inter,sans-serif;letter-spacing:.35em';
    box.append(wish, who);
    const back = document.createElement('button');
    back.textContent = 'Kembali menjelajah'; back.style.cssText = 'display:block;margin:28px auto 0;font:14px Inter,sans-serif;border:1px solid #ffe7ad;border-radius:99px;padding:8px 22px;text-shadow:none';
    back.onclick = () => box.remove(); box.appendChild(back); document.body.appendChild(box);
    requestAnimationFrame(() => { box.style.opacity = 1; box.style.transform = 'none'; });
  }, 3500);
};

// Tulisan tanpa papan
scene.traverse(o => { const img = o.material && o.material.map && o.material.map.image; if (img && img.dataset && img.dataset.lettering) { o.material.transparent = true; o.material.needsUpdate = true; if (o.geometry.type === 'BoxGeometry') { o.geometry = new THREE.PlaneGeometry(2.4, 1); o.rotation.y = -Math.PI / 2; } } });

// Lantai vinyl kayu untuk ruang dalam
const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
for (let row = 0; row < 8; row++) for (let s = -1; s < 2; s++) {
  const x = s * 320 + (row * 137) % 320, y = row * 64;
  g.fillStyle = `hsl(27,38%,${46 + ((row * 7 + s * 5 + 20) % 12)}%)`; g.fillRect(x, y, 320, 64);
  g.strokeStyle = 'rgba(70,40,20,.22)'; for (let k = 8; k < 64; k += 9) { g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x + 100, y + k + 5, x + 210, y + k - 5, x + 320, y + k); g.stroke(); }
  g.strokeStyle = 'rgba(45,25,12,.55)'; g.strokeRect(x, y, 320, 64);
}
[[0, -20.5, 13.8, 14.6], [-8.6, -1.5, 10, 10], [8.6, -1.5, 10, 10], [17.6, -1.5, 8, 8]].forEach(([x, z, w, d]) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 3, d / 3);
  put(new THREE.PlaneGeometry(w, d), M(0xffffff, { map: t, roughness: .45 }), x, .007, z, scene).rotation.x = -Math.PI / 2;
});
})();
