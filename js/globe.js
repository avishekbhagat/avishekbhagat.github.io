// Front side: a calm monochrome globe rising like a horizon, with flight routes out of Bengaluru.
import * as THREE from 'three';
import { LAND_B64 } from './land.js';

const HOME = { name: 'Bengaluru', lat: 12.97, lon: 77.59 };
const CITIES = [
  { name: 'Cincinnati', lat: 39.10, lon: -84.51 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Dubai', lat: 25.20, lon: 55.27 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Frankfurt', lat: 50.11, lon: 8.68 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Paris', lat: 48.86, lon: 2.35 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Seattle', lat: 47.61, lon: -122.33 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82 }
];

const toVec = (lat, lon, r = 1) => {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

export function createGlobe(canvas, { reduce }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 4.4);

  const tiltG = new THREE.Group(); scene.add(tiltG);
  const spin = new THREE.Group(); tiltG.add(spin);

  // dark core hides the far side
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 64), new THREE.MeshBasicMaterial({ color: 0x000000 })));

  // land dots
  const raw = Uint8Array.from(atob(LAND_B64), (c) => c.charCodeAt(0));
  const ll = new Int16Array(raw.buffer);
  const pos = new Float32Array((ll.length / 2) * 3);
  for (let i = 0, j = 0; i < ll.length; i += 2, j += 3) { const v = toVec(ll[i] / 100, ll[i + 1] / 100, 1.0); pos[j] = v.x; pos[j + 1] = v.y; pos[j + 2] = v.z; }
  const landGeo = new THREE.BufferGeometry(); landGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const landMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uSize: { value: 2.6 * renderer.getPixelRatio() } },
    vertexShader: `uniform float uSize; varying float vFace;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(mat3(modelViewMatrix)*position);
        vFace = clamp(dot(n, normalize(-mv.xyz)),0.,1.); gl_PointSize = uSize*(0.55+0.6*vFace); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vFace; void main(){ vec2 c = gl_PointCoord-.5; if(length(c)>.5) discard;
        vec3 col = mix(vec3(.18), vec3(.92), vFace); gl_FragColor = vec4(col, .25+.75*vFace); }`
  });
  spin.add(new THREE.Points(landGeo, landMat));

  // atmosphere rim
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.,0.,1.)), 4.); gl_FragColor = vec4(1.,1.,1., 1.)*i*0.22; }`
  }));
  tiltG.add(atm);

  // routes
  const home = toVec(HOME.lat, HOME.lon, 1.0);
  const routeMat = (offset) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uO: { value: offset } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT; uniform float uO; varying vec2 vUv;
      void main(){ float h = fract(uT*.18+uO); float d = vUv.x - h; float pulse = smoothstep(.22,0.,abs(d)) * step(d, 0.) + smoothstep(.02,0.,abs(d));
        vec3 c = vec3(1.);
        gl_FragColor = vec4(c, .07 + .85*pulse); }`
  });
  const routes = [], planes = [];
  const planeGeo = new THREE.SphereGeometry(0.014, 12, 12), planeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cityGeo = new THREE.SphereGeometry(0.011, 10, 10), cityMat = new THREE.MeshBasicMaterial({ color: 0x9a9a9a });
  CITIES.forEach((c, i) => {
    const end = toVec(c.lat, c.lon, 1.0);
    const lift = 1 + home.distanceTo(end) * 0.32;
    const mid = home.clone().add(end).normalize().multiplyScalar(lift);
    const curve = new THREE.QuadraticBezierCurve3(home.clone().multiplyScalar(1.002), mid, end.clone().multiplyScalar(1.002));
    const mat = routeMat(i / CITIES.length);
    spin.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0032, 6, false), mat));
    const dot = new THREE.Mesh(cityGeo, cityMat); dot.position.copy(end); spin.add(dot);
    const p = new THREE.Mesh(planeGeo, planeMat); spin.add(p);
    routes.push(mat); planes.push({ p, curve, o: i / CITIES.length });
  });
  const homeDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), planeMat); homeDot.position.copy(home); spin.add(homeDot);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.038, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide }));
  ring.position.copy(home.clone().multiplyScalar(1.003)); ring.lookAt(home.clone().multiplyScalar(2)); spin.add(ring);

  // face India toward the viewer, slightly tilted
  const baseY = -Math.atan2(home.x, home.z) - 0.35;
  spin.rotation.y = baseY; tiltG.rotation.x = 0.42; tiltG.rotation.z = -0.08; tiltG.position.y = -1.18;

  // drag to spin with inertia
  let dragging = false, lastX = 0, lastY = 0, vy = 0, vx = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grabbing'); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    vy = dx * 0.005; vx = dy * 0.003; spin.rotation.y += vy; tiltG.rotation.x = Math.max(-0.6, Math.min(0.9, tiltG.rotation.x + vx));
  });
  const up = () => { dragging = false; canvas.classList.remove('grabbing'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    camera.position.z = w / h < 0.9 ? 3.6 : 2.9;
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let active = true, visible = true, raf = 0, scrollT = 0, sp = 0; const clock = new THREE.Clock();
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(canvas);
  function frame() {
    raf = 0; if (!active || !visible) return;
    const t = clock.getElapsedTime();
    if (!dragging && !reduce) { vy *= 0.95; vx *= 0.9; spin.rotation.y += 0.0007 + vy; }
    camera.position.x += (mx * 0.12 - camera.position.x) * 0.04; camera.position.y += (-my * 0.08 - camera.position.y) * 0.04;
    sp += (scrollT - sp) * 0.08; tiltG.position.y = -1.18 + ease(sp) * 0.75; tiltG.scale.setScalar(1 + ease(sp) * 0.18); camera.lookAt(0, 0, 0);
    routes.forEach((m) => { m.uniforms.uT.value = t; });
    planes.forEach(({ p, curve, o }) => { p.position.copy(curve.getPoint(((t * 0.18 + o) % 1 + 1) % 1)); });
    const s = 1 + ((t * 0.8) % 1) * 1.8; ring.scale.setScalar(s); ring.material.opacity = 1 - ((t * 0.8) % 1);
    renderer.render(scene, camera);
    if (!reduce) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && active && visible) raf = requestAnimationFrame(frame); }
  kick();
  return { setActive(v) { active = v; kick(); }, setScroll(p) { scrollT = p; } };
}
