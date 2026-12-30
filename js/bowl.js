// Back side: a 3D bowl of ramen that steams, follows the mouse and tosses its toppings when tapped.
import * as THREE from 'three';

export function createBowl(canvas, { reduce }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3.0, 6.8); camera.lookAt(0, 0.7, 0);

  scene.add(new THREE.HemisphereLight(0xfff4e2, 0xc98a1e, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd9a0, 1.2); rim.position.set(-4, 3, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const bowlG = new THREE.Group(); world.add(bowlG);

  // bowl: chili-red outside, cream glaze inside
  const outer = [[0, 0], [0.55, 0], [0.6, 0.04], [0.62, 0.14], [0.98, 0.42], [1.3, 0.82], [1.5, 1.14], [1.54, 1.2]].map(([x, y]) => new THREE.Vector2(x, y));
  const inner = [[1.5, 1.2], [1.44, 1.12], [1.24, 0.82], [0.92, 0.5], [0.5, 0.3], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
  bowlG.add(new THREE.Mesh(new THREE.LatheGeometry(outer, 96), new THREE.MeshStandardMaterial({ color: 0xd8392b, roughness: 0.32, side: THREE.DoubleSide })));
  bowlG.add(new THREE.Mesh(new THREE.LatheGeometry(inner, 96), new THREE.MeshStandardMaterial({ color: 0xfff4e2, roughness: 0.3, side: THREE.DoubleSide })));
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 12, 96), new THREE.MeshStandardMaterial({ color: 0xfff4e2, roughness: 0.3 }));
  lip.rotation.x = Math.PI / 2; lip.position.y = 1.2; bowlG.add(lip);

  // broth
  const broth = new THREE.Mesh(new THREE.CircleGeometry(1.36, 96), new THREE.MeshStandardMaterial({ color: 0xe9a23b, roughness: 0.18, metalness: 0.05 }));
  broth.rotation.x = -Math.PI / 2; broth.position.y = 1.0; bowlG.add(broth);

  // noodles
  const noodleMat = new THREE.MeshStandardMaterial({ color: 0xf7d98a, roughness: 0.55 });
  for (let n = 0; n < 9; n++) {
    const pts = []; const a0 = Math.random() * Math.PI * 2;
    for (let k = 0; k < 9; k++) { const a = a0 + k * 0.55, r = 0.25 + Math.random() * 0.85; pts.push(new THREE.Vector3(Math.cos(a) * r, 1.0 + Math.random() * 0.05, Math.sin(a) * r)); }
    bowlG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.035, 6, false), noodleMat));
  }

  // toppings (these jump when you tap)
  const toppings = [];
  const addTop = (mesh, x, z, ry = 0) => { mesh.position.set(x, 1.05, z); mesh.rotation.y = ry; bowlG.add(mesh); toppings.push({ m: mesh, y0: mesh.position.y, vy: 0, rx0: mesh.rotation.x, rz0: mesh.rotation.z, spin: 0 }); };

  const egg = new THREE.Group();
  const white = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.35 }));
  white.scale.set(1, 0.75, 1.25);
  const yolk = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ color: 0xf29e1f, roughness: 0.25 }));
  yolk.rotation.x = -Math.PI / 2; yolk.position.y = 0.006; yolk.position.z = 0.03;
  const eggCut = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.4 }));
  eggCut.rotation.x = -Math.PI / 2; eggCut.scale.set(1, 1.25, 1); eggCut.position.y = 0.003;
  egg.add(white, eggCut, yolk); egg.rotation.x = 0.22;
  addTop(egg, 0.5, 0.35, 0.6);
  const egg2 = egg.clone(); addTop(egg2, 0.05, 0.75, -0.3);

  const chashu = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40), new THREE.MeshStandardMaterial({ color: 0xb7754a, roughness: 0.6 }));
  const fat = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 40), new THREE.MeshStandardMaterial({ color: 0xf3d9b8, roughness: 0.5 }));
  fat.rotation.x = Math.PI / 2; chashu.add(fat); chashu.rotation.x = 0.18;
  addTop(chashu, -0.55, 0.2);

  const naruto = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 32, Math.PI * 1.6), new THREE.MeshStandardMaterial({ color: 0xff6f91 }));
  swirl.rotation.x = Math.PI / 2; swirl.position.y = 0.032; naruto.add(swirl);
  addTop(naruto, -0.15, -0.55);

  const nori = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.012), new THREE.MeshStandardMaterial({ color: 0x1f2a1a, roughness: 0.8 }));
  nori.position.set(0.55, 1.35, -0.85); nori.rotation.set(-0.35, -0.5, 0.08); bowlG.add(nori);

  const onionMat = new THREE.MeshStandardMaterial({ color: 0x6dba3c, roughness: 0.5 });
  for (let i = 0; i < 26; i++) {
    const o = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 6, 12), onionMat);
    const a = Math.random() * Math.PI * 2, r = 0.2 + Math.random() * 0.95;
    o.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    addTop(o, Math.cos(a) * r, Math.sin(a) * r);
  }

  // chopsticks resting on the rim
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.5 });
  const sticks = new THREE.Group();
  [-0.07, 0.07].forEach((dz, i) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 3.6, 12), stickMat);
    s.rotation.z = Math.PI / 2 - 0.12; s.rotation.y = 0.04 * (i ? 1 : -1); s.position.set(0.35, 1.32, dz - 0.2); sticks.add(s);
  });
  sticks.rotation.y = 0.55; bowlG.add(sticks);

  // steam
  const N = 90, sp = new Float32Array(N * 3), seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) { sp[i * 3] = (Math.random() - 0.5) * 1.6; sp[i * 3 + 1] = 1.1 + Math.random() * 2; sp[i * 3 + 2] = (Math.random() - 0.5) * 1.6; seeds[i] = Math.random(); }
  const steamGeo = new THREE.BufferGeometry(); steamGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); steamGeo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const steamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `uniform float uT; uniform float uPx; attribute float seed; varying float vA;
      void main(){ float k = fract(seed + uT*.12); vec3 p = position; p.y = 1.15 + k*2.6; p.x += sin(uT*.8+seed*20.)*.25*k; p.z += cos(uT*.6+seed*13.)*.2*k;
        vA = sin(k*3.14159)*.55; vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = (90.+160.*k)*uPx/ -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(1.,.98,.94, vA*smoothstep(.5,0.,d)*.5); }`
  });
  bowlG.add(new THREE.Points(steamGeo, steamMat));

  // tap to toss
  const toss = () => { toppings.forEach((tp, i) => { tp.vy = 2.2 + Math.random() * 2.4 - (i > 3 ? 0.4 : 0); tp.spin = (Math.random() - 0.5) * 14; }); kick(); };
  canvas.addEventListener('click', toss);
  canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toss(); } });
  canvas.tabIndex = 0;

  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const far = w / h < 0.9 ? 1.6 : 1; camera.position.set(0, 3.0 * far, 6.8 * far); camera.lookAt(0, 0.7, 0);
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let active = false, visible = true, raf = 0, scrollT = 0, sct = 0; const clock = new THREE.Clock(); let last = 0;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(canvas);
  function frame() {
    raf = 0; if (!active || !visible) return;
    const t = clock.getElapsedTime(), dt = Math.min(0.05, t - last); last = t;
    if (!reduce) bowlG.rotation.y += dt * 0.25;
    world.rotation.x += ((my * 0.25) - world.rotation.x) * 0.06;
    world.rotation.z += ((-mx * 0.18) - world.rotation.z) * 0.06;
    sct += (scrollT - sct) * 0.08; world.position.y = Math.sin(t * 1.2) * 0.04 + sct * 0.9; bowlG.rotation.y += sct * dt * 0.6;
    steamMat.uniforms.uT.value = t;
    toppings.forEach((tp) => {
      if (tp.vy !== 0 || tp.m.position.y > tp.y0) {
        tp.vy -= 9.8 * dt; tp.m.position.y += tp.vy * dt; tp.m.rotation.x += tp.spin * dt;
        if (tp.m.position.y <= tp.y0) { tp.m.position.y = tp.y0; tp.vy = Math.abs(tp.vy) > 1 ? -tp.vy * 0.3 : 0; tp.spin *= 0.4; if (tp.vy === 0) { tp.m.rotation.x = tp.rx0; } }
      }
    });
    renderer.render(scene, camera);
    if (!reduce) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && active && visible) raf = requestAnimationFrame(frame); }
  return { setActive(v) { active = v; if (v) { clock.getDelta(); kick(); } }, setScroll(p) { scrollT = p; } };
}
