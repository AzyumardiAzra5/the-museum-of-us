// A Thousand Little Reasons (x = 70) dan The Unopened Letter
(() => {
  const room = new THREE.Group(); room.position.x = 70; scene.add(room);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 20), new THREE.MeshBasicMaterial({ color: 0x141a33, side: THREE.BackSide }));
  room.add(sky);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ color: 0x252a48, roughness: .3 }));
  floor.rotation.x = -Math.PI / 2; room.add(floor);

  const geo = new THREE.OctahedronGeometry(.16);
  const stars = REASONS.map((text, i) => {
    const star = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe3a3 }));
    const a = i * 2.39996, d = 1.2 + (i % 6) * .7;
    star.position.set(Math.cos(a) * d, 1.3 + (i % 5) * .35, Math.sin(a) * d);
    star.userData.info = ['Alasan ke-' + (i + 1), 'A Thousand Little Reasons', text];
    room.add(star); exhibits.push(star); return star;
  });

  const ref = document.querySelector('.tp-btn');
  const btn = document.createElement('button');
  btn.className = ref.className; btn.textContent = 'A Thousand Little Reasons';
  btn.onclick = () => {
    document.getElementById('map-modal').classList.add('hidden');
    document.getElementById('photo-modal').classList.add('hidden');
    if (state.isSeated) standUpCinema();
    camera.position.set(70, 1.75, 4.8); state.yaw = 0; state.pitch = 0;
    showToast('Ketuk bintang untuk membaca alasannya');
  };
  ref.parentNode.appendChild(btn);

  // Surat: baru muncul setelah semua ruangan dikunjungi
  const letter = new THREE.Group(); letter.position.set(0, 1.3, 5);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(.7, .45, .04), new THREE.MeshBasicMaterial({ color: 0xf6ead8 }));
  const seal = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), new THREE.MeshBasicMaterial({ color: 0xa8455a }));
  seal.position.z = .04; letter.add(paper, seal);
  letter.userData.info = ['The Unopened Letter', 'To My Moon, From Your Bumi', LETTER];

  const seen = new Set();
  let unlocked = false;
  (function tick(t) {
    requestAnimationFrame(tick);
    const x = camera.position.x;
    if (x > 55) seen.add('stars'); else if (x > 20) seen.add('eva');
    if (state.isSeated) seen.add('cinema');
    stars.forEach((s, i) => { s.rotation.y = (t || 0) * .001 + i; });
    letter.rotation.y = Math.sin((t || 0) * .001) * .4;
    if (!unlocked && state.boxOpened && seen.size === 3 && !state.isSeated) {
      unlocked = true; scene.add(letter); exhibits.push(letter);
      showBanner('Ada surat yang menunggumu di lorong museum', 7000);
    }
  })();
})();
