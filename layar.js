// Bioskop (satu layar + gorden), foto lobi, tombol Keluar, peredam musik
(() => {
  // ===== Layar: satu bidang seukuran video (848x480) =====
  const W = 8.4, H = W * 480 / 848, Y = 2.75, Z = -28.2;
  const screen = cinemaScreenMesh, mat = screen.material, slides = mat.map;
  screen.geometry.dispose(); screen.geometry = new THREE.PlaneGeometry(W, H); screen.position.set(0, Y, Z);
  const wc = document.createElement('canvas'); wc.width = wc.height = 4;
  const wg = wc.getContext('2d'); wg.fillStyle = '#fff'; wg.fillRect(0, 0, 4, 4);
  const white = new THREE.CanvasTexture(wc); mat.fog = false; mat.toneMapped = false;

  // ===== Gorden beludru =====
  const velvet = new THREE.MeshStandardMaterial({ color: 0x8e1230, emissive: 0x2a040c, roughness: .92, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4af62, emissive: 0x3a2a0c, metalness: .6, roughness: .35 });
  const put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };
  function drape(width, height, folds, shape) {
    const g = new THREE.PlaneGeometry(width, height, folds * 12, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / width + .5, v = p.getY(i) / height + .5;
      const [x, y, depth] = shape(u, v, p.getX(i), p.getY(i));
      p.setXYZ(i, x, y, Math.sin(u * folds * Math.PI * 2) * depth + Math.sin(u * folds * Math.PI * 5) * depth * .18);
    }
    g.computeVertexNormals(); return g;
  }
  [-1, 1].forEach(side => {
    // diikat di ketinggian 35%: pinggang menyempit ke arah luar
    put(drape(1.5, 5.1, 6, (u, v, x, y) => {
      const pinch = 1 - .5 * Math.exp(-Math.pow((v - .35) / .14, 2)), outer = side * .75;
      return [outer + (x - outer) * pinch, y, .06 + .07 * (1 - v * .5)];
    }), velvet, side * (W / 2 + .7), 2.55, Z + .25);
    const tie = put(new THREE.TorusGeometry(.4, .045, 10, 32), gold, side * (W / 2 + 1.07), 1.79, Z + .25);
    tie.rotation.x = Math.PI / 2; tie.scale.set(1, .45, 1);
    put(new THREE.CylinderGeometry(.02, .09, .3, 12), gold, side * (W / 2 + .72), 1.6, Z + .42);
  });
  // Lambrequin bergelombang di atas + rumbai emas
  const top = W + 3, wave = u => .14 * Math.abs(Math.sin(u * Math.PI * 7));
  put(drape(top, .5, 28, (u, v, x, y) => [x, y - wave(u) * (1 - v), .06]), velvet, 0, 5.0, Z + .45);
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    put(new THREE.CylinderGeometry(.012, .022, .14, 6), gold, (u - .5) * top, 4.69 - wave(u), Z + .48);
  }

  // ===== Video ditempel pas di bidang layar (perspektif, aman di file://) =====
  const video = document.querySelector('video'), VW = 848, VH = 480;
  Object.assign(video.style, { left: '0', top: '0', width: VW + 'px', height: VH + 'px', objectFit: 'fill', transformOrigin: '0 0', background: 'transparent', zIndex: 5 });
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]], v3 = new THREE.Vector3();
  function fit() {
    let behind = false;
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners.map(([a, b]) => {
      v3.set(a * W / 2, Y + b * H / 2, Z).project(camera); if (v3.z > 1) behind = true;
      return [(v3.x + 1) * innerWidth / 2, (1 - v3.y) * innerHeight / 2];
    });
    video.style.visibility = behind ? 'hidden' : 'visible';
    const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    video.style.transform = `matrix3d(${(x1 - x0 + g * x1) / VW},${(y1 - y0 + g * y1) / VW},0,${g / VW},${(x3 - x0 + h * x3) / VH},${(y3 - y0 + h * y3) / VH},0,${h / VH},0,0,1,0,${x0},${y0},0,1)`;
  }
  (function loop() {
    requestAnimationFrame(loop);
    mat.map = state.isSeated ? slides : white;
    const playing = video.style.display !== 'none';
    if (playing) fit();
    bgm.volume = playing && !video.paused ? 0 : .45;
  })();

  // ===== Foto lobi =====
  const meshes = []; scene.traverse(o => { if (o.userData.memoryIndex !== undefined) meshes[o.userData.memoryIndex] = o; });
  LOBBY.forEach((p, i) => {
    Object.assign(MEMORIES[i], { title: p.title, date: p.date, desc: p.message });
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 608; c.height = 760;
      const k = Math.max(608 / img.width, 760 / img.height), w = img.width * k, h = img.height * k;
      c.getContext('2d').drawImage(img, (608 - w) / 2, (760 - h) / 2, w, h);
      meshes[i].material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0xeeeeee });
    };
    img.src = p.url;
  });

  // ===== Tombol Keluar =====
  const share = document.getElementById('btn-share'), out = document.createElement('button');
  out.className = share.className; out.textContent = 'Keluar';
  out.style.cssText = 'position:fixed;z-index:40';
  share.after(out);
  const place = () => { const r = share.getBoundingClientRect(); out.style.left = r.left + 'px'; out.style.top = r.bottom + 8 + 'px'; out.style.display = r.width ? '' : 'none'; };
  place(); addEventListener('resize', place); setInterval(place, 500);
  out.onclick = () => {
    const wasPlaying = !video.paused; video.pause();
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:200;display:flex;flex-wrap:wrap;gap:16px;align-content:center;justify-content:center;background:rgba(30,18,22,.92);color:#fbe6c0';
    box.innerHTML = '<p style="width:100%;text-align:center;margin:0">Mau keluar dulu?</p>';
    [['Lanjutkan game', () => { box.remove(); if (wasPlaying) video.play(); }],
     ['Mulai dari awal', () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }]].forEach(([t, run]) => {
      const b = document.createElement('button'); b.textContent = t; b.onclick = run;
      b.style.cssText = 'border:1px solid #d9b676;border-radius:99px;padding:10px 24px'; box.appendChild(b);
    });
    document.body.appendChild(box);
  };
})();
