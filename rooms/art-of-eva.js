// Room 03: The Art of Dede (ruang terpisah di x = 40)
(() => {
  const room = new THREE.Group(); room.position.set(-8.6, 0, -1.5); scene.add(room);
  const std = (color, roughness = .8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const gold = std(0xc9a96a, .35, .6), ivory = std(0xf1e8dc, .3);
  function add(geo, mat, x, y, z, ry = 0, parent = room) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  }
  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g);
    return [new THREE.CanvasTexture(c), g];
  }
  const slots = [];
  [-3, 0, 3].forEach(v => slots.push([v, -4.85, 0]));
  [-3, 0, 3].forEach(v => slots.push([-4.85, v, Math.PI / 2]));
  [-3, 0, 3].forEach(v => slots.push([v, 4.85, Math.PI]));
  EVA_PHOTOS.slice(0, slots.length).forEach((p, i) => {
    const [x, z, r] = slots[i];
    const frame = new THREE.Group(); frame.position.set(x, 2.1, z); frame.rotation.y = r;
    frame.userData.info = [p.title, p.date, p.message];
    room.add(frame); exhibits.push(frame);
    add(new THREE.BoxGeometry(1.6, 2, .08), gold, 0, 0, 0, 0, frame);
    const [tex, g] = canvasTexture(512, 640, g => {
      g.fillStyle = '#efe3d8'; g.fillRect(0, 0, 512, 640);
      g.fillStyle = '#8a5d68'; g.font = '40px serif'; g.textAlign = 'center'; g.fillText(p.title, 256, 330);
    });
    add(new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshBasicMaterial({ map: tex }), 0, 0, .05, 0, frame);
    if (p.url) {
      const img = new Image();
      img.onload = () => {
        const k = Math.max(512 / img.width, 640 / img.height), w = img.width * k, h = img.height * k;
        g.drawImage(img, (512 - w) / 2, (640 - h) / 2, w, h); tex.needsUpdate = true;
      };
      img.src = p.url;
    }
  });

  const [quote] = canvasTexture(1600, 160, g => {
    g.fillStyle = '#f3e3c8'; g.font = 'italic 44px "Playfair Display", serif'; g.textAlign = 'center';
    g.fillText('An extraordinary woman, seen through the eyes of someone who loves her.', 800, 95);
  });
  add(new THREE.PlaneGeometry(8, .8), new THREE.MeshBasicMaterial({ map: quote, transparent: true }), -4.85, 4, 0).rotation.y = Math.PI / 2;

  // Pedestal marmer dan buket tulip pink-putih
  add(new THREE.CylinderGeometry(.45, .55, .9, 32), ivory, 0, .45, -1);
  const pink = std(0xd99aa6, .5), white = std(0xfbf5ee, .5), leaf = std(0x6f8a68);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = .06 + i * .022, x = Math.cos(a) * d, z = -1 + Math.sin(a) * d;
    add(new THREE.CylinderGeometry(.012, .012, .5), leaf, x, 1.15, z);
    add(new THREE.SphereGeometry(.07, 16, 12), i % 2 ? white : pink, x, 1.43, z).scale.y = 1.35;
  }
  [-2.5, 2.5].forEach(x => { const l = new THREE.PointLight(0xffe6c8, .8, 11); l.position.set(x, 4, -2); room.add(l); });

})();
