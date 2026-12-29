/* =========================================================
   Avishek Bhagat: newsprint to blueprint
   Things you will want to edit live at the top of this file.
   ========================================================= */

// Food photos on the tabletop. Put the images in images/ with these names.
// A missing image just shows its caption until you add it.
const PHOTOS = [
  { img: 'images/food-1.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[9/10]' },
  { img: 'images/food-2.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[8/10]' },
  { img: 'images/food-3.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[9/10]' },
  { img: 'images/food-4.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[7/10]' },
  { img: 'images/food-5.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[10/10]' },
  { img: 'images/food-6.jpg', dish: '[Dish]', place: '[Place]', note: '[One line on what made it good]', score: '[8/10]' }
];

// Reels in the film strip. Paste each reel's link into url.
const REELS = [
  { img: 'images/reel-1.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-2.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-3.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-4.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-5.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-6.jpg', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' }
];

// Ink sets. paper/ink/pink/blue = weekend newsprint, bp/bpline/bpacc = weekday blueprint.
const DEFAULT_INK = 'riso';
const INKS = {
  riso:      { name: 'Riso pink and blue', paper: '#E6E3DA', ink: '#1F2A44', pink: '#FF48B0', blue: '#0078BF', bp: '#163A6B', bpline: '#DCE8F7', bpacc: '#7FC4FF' },
  day:       { name: 'Day to night',       paper: '#F4EEE4', ink: '#17120E', pink: '#C2481C', blue: '#5B8CFF', bp: '#07080B', bpline: '#F2F2EE', bpacc: '#5B8CFF' },
  neon:      { name: 'Neon Tokyo',         paper: '#1A0630', ink: '#FCEBFF', pink: '#FF2E88', blue: '#00E5FF', bp: '#02010A', bpline: '#EAFDFF', bpacc: '#00E5FF' },
  matcha:    { name: 'Matcha lab',         paper: '#EEF2E6', ink: '#13200F', pink: '#3E7D2E', blue: '#3DBF80', bp: '#06140F', bpline: '#E8FFF3', bpacc: '#3DFFA0' },
  sunset:    { name: 'Sunset synth',       paper: '#FFE9DA', ink: '#2A1208', pink: '#D9431F', blue: '#8E5CE6', bp: '#150A26', bpline: '#F6EEFF', bpacc: '#B388FF' },
  mono:      { name: 'Monochrome',         paper: '#FFFFFF', ink: '#0A0A0A', pink: '#0A0A0A', blue: '#8A8A8A', bp: '#000000', bpline: '#FFFFFF', bpacc: '#BDBDBD' },
  saffron:   { name: 'Saffron and steel',  paper: '#FFF4E0', ink: '#2B1A05', pink: '#C27C00', blue: '#4F86B8', bp: '#0E1116', bpline: '#E6EDF3', bpacc: '#7FB2DD' },
  chai:      { name: 'Masala chai',        paper: '#F5E6D3', ink: '#3A2416', pink: '#A0522D', blue: '#C98A1E', bp: '#1B1410', bpline: '#F3E9DF', bpacc: '#E8B04B' },
  mango:     { name: 'Mango midnight',     paper: '#FFF6D6', ink: '#2E2400', pink: '#E07A00', blue: '#1E9E92', bp: '#0B1026', bpline: '#EEF1FF', bpacc: '#2EC4B6' },
  chili:     { name: 'Chili carbon',       paper: '#FDF1EC', ink: '#2A0E08', pink: '#D7261E', blue: '#2A2A2A', bp: '#121212', bpline: '#F5F5F5', bpacc: '#FF5A36' },
  pistachio: { name: 'Pistachio orbit',    paper: '#F1F5E6', ink: '#1E2614', pink: '#5E8A3A', blue: '#7C5CE0', bp: '#0D0F1A', bpline: '#EAF0FF', bpacc: '#9D7CFF' },
  berry:     { name: 'Berry cyber',        paper: '#FCEFF4', ink: '#2B0A18', pink: '#C2185B', blue: '#00A88F', bp: '#0A0A12', bpline: '#F0F0FF', bpacc: '#00F5D4' }
};

/* ================== below here: how it works ================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => x * x * (3 - 2 * x);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
const lum = (h) => { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const addImg = (box, src, alt) => { const im = new Image(); im.alt = alt; im.decoding = 'async'; im.onload = () => box.appendChild(im); im.src = src; };

let inkKey = DEFAULT_INK;
try { const s = localStorage.getItem('fa-ink'); if (s && INKS[s]) inkKey = s; } catch (e) {}
let t = 0; // 0 = newsprint, 1 = blueprint

function paint() {
  const I = INKS[inkKey], r = document.documentElement.style;
  r.setProperty('--paper', I.paper); r.setProperty('--ink', I.ink); r.setProperty('--pink', I.pink); r.setProperty('--blue', I.blue);
  r.setProperty('--bp', I.bp); r.setProperty('--bpline', I.bpline); r.setProperty('--bpacc', I.bpacc);
  r.setProperty('--bg', mix(I.paper, I.bp, t)); r.setProperty('--fg', mix(I.ink, I.bpline, t));
  document.body.classList.toggle('blueprint-mode', t > 0.5);
  const dark = lum(I.paper) < 0.4;
  $$('.riso').forEach((h) => { h.style.mixBlendMode = dark ? 'screen' : 'multiply'; });
  $('.grain').style.opacity = t > 0.5 || dark ? 0.08 : 0.18;
}

/* ---------- hero: riso offset and receipt tilt follow the mouse ---------- */
const receipt = $('#receipt');
window.addEventListener('pointermove', (e) => {
  if (reduce || e.pointerType === 'touch') return;
  const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
  document.documentElement.style.setProperty('--mx', (8 + x * 10).toFixed(1) + 'px');
  document.documentElement.style.setProperty('--my', (6 + y * 8).toFixed(1) + 'px');
  receipt.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg');
  receipt.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg');
}, { passive: true });

/* ---------- tabletop: draggable taped photos that flip ---------- */
const SPOTS = [[4, 6, -6], [24, 30, 4], [44, 4, -3], [62, 34, 7], [80, 8, -5], [10, 52, 3]]; // left %, top %, rotation
const tabletop = $('#tabletop');
let zTop = 10;
PHOTOS.forEach((p, i) => {
  const [lx, ty, rot] = SPOTS[i % SPOTS.length];
  const s = document.createElement('div');
  s.className = 'snap'; s.tabIndex = 0; s.setAttribute('role', 'button');
  s.setAttribute('aria-label', `${p.dish} at ${p.place}. Press to flip for my review.`);
  s.style.left = lx + '%'; s.style.top = ty + '%'; s.style.setProperty('--rot', rot + 'deg'); s.style.transform = `rotate(${rot}deg)`;
  s.innerHTML = `<div class="tape"></div><div class="snap-in"><div class="snap-face"><div class="snap-photo"></div><div class="snap-cap"></div></div><div class="snap-face snap-back"><h3></h3><p class="where"></p><p class="note"></p><div class="score"></div></div></div>`;
  const photo = $('.snap-photo', s); photo.textContent = 'Drop food-' + (i + 1) + '.jpg into images/';
  addImg(photo, p.img, p.dish);
  $('.snap-cap', s).textContent = p.dish + ', ' + p.place;
  $('h3', s).textContent = p.dish; $('.where', s).textContent = p.place; $('.note', s).textContent = p.note; $('.score', s).textContent = p.score;
  tabletop.appendChild(s);

  let sx, sy, ox, oy, moved = false, down = false;
  s.addEventListener('pointerdown', (e) => {
    if (matchMedia('(max-width:860px)').matches) { down = true; moved = false; return; }
    down = true; moved = false; s.setPointerCapture(e.pointerId); s.classList.add('held'); s.style.zIndex = ++zTop;
    sx = e.clientX; sy = e.clientY; ox = s.offsetLeft; oy = s.offsetTop;
  });
  s.addEventListener('pointermove', (e) => {
    if (!down || sx == null || !s.classList.contains('held')) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    const W = tabletop.clientWidth - s.offsetWidth, H = tabletop.clientHeight - s.offsetHeight;
    s.style.left = clamp(ox + dx, -20, W + 20) + 'px'; s.style.top = clamp(oy + dy, -20, H + 20) + 'px';
    s.style.transform = `rotate(${rot + clamp(dx / 40, -8, 8)}deg) scale(1.04)`;
  });
  const end = () => { if (!down) return; down = false; s.classList.remove('held'); s.style.transform = `rotate(${rot}deg)`; if (!moved) s.classList.toggle('flipped'); sx = null; };
  s.addEventListener('pointerup', end); s.addEventListener('pointercancel', () => { down = false; s.classList.remove('held'); });
  s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.classList.toggle('flipped'); } });
});

/* ---------- film strip ---------- */
const strip = $('#filmstrip');
REELS.forEach((r, i) => {
  const a = document.createElement('a'); a.className = 'frame-r'; a.href = r.url; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Watch reel ' + (i + 1) + ' on Instagram');
  a.innerHTML = '<div class="shot"></div><span class="plays"></span>';
  const shot = $('.shot', a); shot.textContent = 'reel-' + (i + 1) + '.jpg';
  addImg(shot, r.img, 'Reel ' + (i + 1) + ' cover');
  $('.plays', a).textContent = r.plays;
  strip.appendChild(a);
});

/* ---------- the switch: plate turns into a turbine ---------- */
const sw = $('#switch'), svg = $('.switch-svg'), blades = $('#blades'), rotor = $('#rotor'), foodG = $('#food'), cutlery = $('#cutlery');
for (let i = 0; i < 22; i++) {
  const g = svgEl('g', { transform: `rotate(${(360 / 22) * i})` });
  g.appendChild(svgEl('path', { class: 'blade', pathLength: 1, d: 'M -6 -48 C 10 -90 2 -130 22 -164 L 6 -166 C -8 -130 -4 -90 -18 -48 Z' }));
  blades.appendChild(g);
}
const FOOD = [[-40, -30, 34, 'pink'], [38, -42, 26, 'blue'], [10, 30, 40, 'pink'], [-52, 38, 22, 'blue'], [62, 26, 18, 'pink'], [-8, -70, 16, 'blue'], [0, 0, 20, 'blue']];
const foodEls = FOOD.map(([x, y, r, c]) => { const e = svgEl('circle', { cx: x, cy: y, r, style: `fill:var(--${c});mix-blend-mode:multiply;opacity:.9` }); foodG.appendChild(e); return { e, x, y }; });
const lines = $$('.sw-line');
let q = 0, angle = 0, swVisible = false;

function onScroll() {
  const r = sw.getBoundingClientRect();
  q = clamp(-r.top / (r.height - innerHeight));
  const a = ease(clamp(q / 0.3)), b = ease(clamp((q - 0.28) / 0.4)), c = clamp((q - 0.62) / 0.38);
  svg.style.setProperty('--tilt', (58 * (1 - a)).toFixed(1) + 'deg');
  cutlery.style.opacity = 1 - b;
  $('#fork').setAttribute('transform', `translate(${-225 - b * 120},0)`);
  $('#knife').setAttribute('transform', `translate(${225 + b * 120},0)`);
  foodEls.forEach(({ e, x, y }) => { const k = 1 + b * 5; e.setAttribute('transform', `translate(${x * (k - 1)},${y * (k - 1)})`); e.style.opacity = (0.9 * (1 - b)).toFixed(2); });
  $$('.blade', blades).forEach((p, i) => { p.style.strokeDashoffset = clamp(1 - (b * 1.6 - i * 0.025)).toFixed(3); });
  $('.rim.fillp', svg).style.opacity = (1 - c).toFixed(2);
  const step = q < 0.3 ? 0 : q < 0.66 ? 1 : 2;
  lines.forEach((l, i) => l.classList.toggle('on', i === step));
  const nt = ease(clamp((q - 0.55) / 0.35));
  const after = r.bottom < innerHeight;
  const newT = after ? 1 : r.top > 0 ? 0 : nt;
  if (Math.abs(newT - t) > 0.004) { t = newT; paint(); }
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
new IntersectionObserver((en) => { swVisible = en[0].isIntersecting; }).observe(sw);
(function loop() {
  if (swVisible && !reduce) { const speed = clamp((q - 0.6) / 0.4) * 14; angle = (angle + speed) % 360; rotor.setAttribute('transform', `rotate(${angle.toFixed(2)})`); }
  requestAnimationFrame(loop);
})();

/* ---------- blueprint: exploded engine ---------- */
const stack = $('#engStack');
const LAYERS = [
  (g) => { g.append(svgEl('circle', { r: 180 }), svgEl('circle', { r: 32 })); const s = svgEl('g', { class: 'spin' }); for (let i = 0; i < 18; i++) s.appendChild(svgEl('path', { d: 'M -5 -34 C 12 -80 4 -130 24 -176 L 8 -178 C -6 -130 -4 -80 -17 -34 Z', transform: `rotate(${i * 20})` })); g.appendChild(s); },
  (g) => { g.append(svgEl('circle', { r: 150 }), svgEl('circle', { r: 118 })); for (let i = 0; i < 40; i++) g.appendChild(svgEl('line', { x1: 0, y1: -120, x2: 0, y2: -148, transform: `rotate(${i * 9})` })); },
  (g) => { g.append(svgEl('circle', { r: 140 }), svgEl('circle', { r: 98 })); for (let i = 0; i < 12; i++) g.appendChild(svgEl('circle', { cx: 0, cy: -119, r: 11, transform: `rotate(${i * 30})` })); },
  (g) => { g.appendChild(svgEl('circle', { r: 128 })); const s = svgEl('g', { class: 'spin' }); for (let i = 0; i < 30; i++) s.appendChild(svgEl('line', { x1: 0, y1: -40, x2: 0, y2: -126, transform: `rotate(${i * 12})` })); s.appendChild(svgEl('circle', { r: 40 })); g.appendChild(s); },
  (g) => { g.append(svgEl('circle', { r: 108 }), svgEl('circle', { r: 72 }), svgEl('circle', { r: 38 }), svgEl('circle', { r: 12 })); }
];
const layerEls = LAYERS.map((build, i) => {
  const d = document.createElement('div'); d.className = 'layer';
  const s = svgEl('svg', { viewBox: '-210 -210 420 420' }); const g = svgEl('g'); build(g);
  g.append(svgEl('line', { x1: 150, y1: -110, x2: 196, y2: -170 }), svgEl('circle', { cx: 206, cy: -184, r: 16 }));
  const lbl = svgEl('text', { x: 206, y: -178, 'text-anchor': 'middle', class: 'lbl' }); lbl.textContent = i + 1; g.appendChild(lbl);
  s.appendChild(g); d.appendChild(s); stack.appendChild(d); return d;
});
let exploded = false;
function placeLayers() { layerEls.forEach((d, i) => { d.style.transform = `translateZ(${(2 - i) * (exploded ? 92 : 20)}px)`; }); }
placeLayers();
const engine = $('#engine');
engine.addEventListener('click', () => {
  exploded = !exploded; placeLayers(); engine.classList.toggle('exploded', exploded);
  engine.setAttribute('aria-pressed', exploded); $('#engCap').textContent = exploded ? 'Tap to put it back together' : 'Tap to pull it apart';
});
$('.engine-col').addEventListener('pointermove', (e) => {
  if (reduce || e.pointerType === 'touch') return;
  const r = engine.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  stack.style.setProperty('--erz', (-32 + x * 40).toFixed(1) + 'deg'); stack.style.setProperty('--erx', (58 - y * 30).toFixed(1) + 'deg');
});
$$('#bom tbody tr').forEach((tr) => {
  const L = layerEls[+tr.dataset.layer];
  tr.addEventListener('pointerenter', () => { L.classList.add('hot'); tr.classList.add('hot'); });
  tr.addEventListener('pointerleave', () => { L.classList.remove('hot'); tr.classList.remove('hot'); });
});
const frame = $('.frame'), readout = $('#readout');
frame.addEventListener('pointermove', (e) => { const r = frame.getBoundingClientRect(); readout.textContent = `x ${((e.clientX - r.left) * 0.2646).toFixed(1).padStart(5, '0')}  y ${((e.clientY - r.top) * 0.2646).toFixed(1).padStart(5, '0')} mm`; });

/* ---------- stamps where you click ---------- */
const FOOD_STAMPS = ['Tasted', 'Worth it', 'Again', 'Approved'], BP_STAMPS = ['Checked', 'Passed', 'Signed off'];
$('#root').addEventListener('click', (e) => {
  if (reduce) return;
  const root = $('#root').getBoundingClientRect();
  const bp = !!e.target.closest('.drawing, .pass-sec') || t > 0.5;
  const list = bp ? BP_STAMPS : FOOD_STAMPS;
  const st = document.createElement('div'); st.className = 'stamp'; st.setAttribute('aria-hidden', 'true');
  st.textContent = list[Math.floor(Math.random() * list.length)];
  st.style.left = e.clientX - root.left + 'px'; st.style.top = e.clientY - root.top + 'px'; st.style.setProperty('--r', (Math.random() * 40 - 20).toFixed(0) + 'deg');
  if (bp) document.body.classList.add('blueprint-mode');
  $('#root').appendChild(st); setTimeout(() => st.remove(), 1200);
});

/* ---------- ink drawer ---------- */
const tab = $('#inkTab'), drawer = $('#inkDrawer'), chips = $('#chips');
Object.entries(INKS).forEach(([k, I]) => {
  const b = document.createElement('button'); b.className = 'chip'; b.dataset.k = k; b.setAttribute('aria-pressed', k === inkKey);
  b.innerHTML = `<span class="chip-sw"><span style="background:${I.paper}"></span><span style="background:${I.pink}"></span><span style="background:${I.blue}"></span><span style="background:${I.bp}"></span></span><span class="chip-name"></span><span class="chip-hex">${I.pink} / ${I.bp}</span>`;
  $('.chip-name', b).textContent = I.name;
  b.addEventListener('click', () => {
    inkKey = k; try { localStorage.setItem('fa-ink', k); } catch (e) {}
    $$('.chip', chips).forEach((c) => c.setAttribute('aria-pressed', c.dataset.k === k));
    document.body.classList.remove('misprint'); void document.body.offsetWidth; document.body.classList.add('misprint');
    paint();
  });
  chips.appendChild(b);
});
const setDrawer = (open) => { drawer.hidden = !open; tab.setAttribute('aria-expanded', open); if (open) $('.chip[aria-pressed="true"]', chips)?.focus(); };
tab.addEventListener('click', () => setDrawer(drawer.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { setDrawer(false); tab.focus(); } });
document.addEventListener('pointerdown', (e) => { if (!drawer.hidden && !drawer.contains(e.target) && e.target !== tab) setDrawer(false); });

paint(); onScroll();
