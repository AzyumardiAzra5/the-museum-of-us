// A Thousand Little Reasons (x = 70) dan The Unopened Letter
(() => {
  const room = new THREE.Group(); room.position.set(8.6, 0, -1.5); scene.add(room);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0x141a33 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = 5.2; room.add(ceiling);
  const geo = new THREE.OctahedronGeometry(.16);
  const stars = REASONS.map((text, i) => {
    const star = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe3a3 }));
    const a = i * 2.39996, d = 1 + (i % 6) * .6;
    star.position.set(Math.cos(a) * d, 1.3 + (i % 5) * .35, Math.sin(a) * d);
    star.userData.info = ['Alasan aku mencintaimu ke-' + (i + 1), 'A Thousand Little Reasons', text];
    const len = 5.2 - star.position.y;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, len), new THREE.MeshBasicMaterial({ color: 0xc9a96a }));
    string.position.y = len / 2; star.add(string);
    room.add(star); exhibits.push(star); return star;
  });


  (function spin(t) {
    requestAnimationFrame(spin);
    stars.forEach((s, i) => { s.rotation.y = (t || 0) * .001 + i; });
  })();
})();
