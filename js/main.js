// =========================================================
// Avishek Bhagat: two-sided site.
// Edit the lists below; everything else is wiring.
// =========================================================

// Food Asylum reels. Add covers to images/ and paste each reel's link.
const REELS = [
  { img: 'images/reel-1.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-2.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-3.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-4.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-5.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' },
  { img: 'images/reel-6.jpg', title: '[Dish or place]', plays: '[VIEWS] plays', url: 'https://www.instagram.com/foodasylum__/reels/' }
];

// Recent plates for the photo grid.
const PLATES = [
  { img: 'images/food-1.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-2.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-3.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-4.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-5.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-6.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-7.jpg', dish: '[Dish]', place: '[Place, area]' },
  { img: 'images/food-8.jpg', dish: '[Dish]', place: '[Place, area]' }
];

// ---------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const addImg = (box, src, alt) => { const im = new Image(); im.alt = alt; im.loading = 'lazy'; im.decoding = 'async'; im.onload = () => box.appendChild(im); im.src = src; };

// ---------- build reels and plates ----------
const reelRow = $('#reelRow');
REELS.forEach((r, i) => {
  const a = document.createElement('a'); a.className = 'reel'; a.href = r.url; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = `<div class="reel-media"><span class="ph"></span><span class="reel-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></span></div><b></b><span class="pl"></span>`;
  $('.ph', a).textContent = 'Add images/reel-' + (i + 1) + '.jpg';
  addImg($('.reel-media', a), r.img, r.title);
  $('b', a).textContent = r.title; $('.pl', a).textContent = r.plays;
  reelRow.appendChild(a);
});
const plateGrid = $('#plateGrid');
PLATES.forEach((p, i) => {
  const f = document.createElement('figure'); f.className = 'plate'; f.tabIndex = 0;
  f.innerHTML = `<div class="plate-ph"></div><figcaption><b></b><span></span></figcaption>`;
  $('.plate-ph', f).textContent = 'Add images/food-' + (i + 1) + '.jpg';
  addImg(f, p.img, p.dish + ' at ' + p.place);
  $('figcaption b', f).textContent = p.dish; $('figcaption span', f).textContent = p.place;
  plateGrid.appendChild(f);
});

// ---------- 3D tilt on cards and reels ----------
function tilt(el, max = 10) {
  el.addEventListener('pointermove', (e) => {
    if (reduce || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(8px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}
$$('.tilt').forEach((el) => tilt(el, 8));
$$('.reel').forEach((el) => tilt(el, 14));

// ---------- the flip ----------
const flipper = $('#flipper'), front = $('#front'), back = $('#back');
let angle = 0, busy = false, scenes = {};
const onBack = () => Math.round(angle / 180) % 2 === 1;

function setSides() {
  const b = onBack();
  front.inert = b; back.inert = !b;
  document.title = b ? 'Food Asylum by Avishek Bhagat' : 'Avishek Bhagat, data scientist at GE Aerospace';
  $('meta[name="theme-color"]').content = b ? '#F4B63F' : '#08101F';
  scenes.globe?.setActive(!b); scenes.bowl?.setActive(b);
}

function flip(toBack) {
  if (busy || toBack === onBack()) return;
  busy = true;
  scenes.globe?.setActive(true); scenes.bowl?.setActive(true);
  const a0 = angle, a1 = angle + 180;
  const done = () => {
    angle = a1 % 360; flipper.style.transform = `rotateY(${angle}deg)`;
    document.body.classList.remove('flipping'); busy = false; setSides();
    (onBack() ? back : front).focus({ preventScroll: true });
    history.replaceState(null, '', onBack() ? '#food-asylum' : location.pathname);
    if (onBack()) countUp();
  };
  if (reduce) { done(); return; }
  document.body.classList.add('flipping');
  const anim = flipper.animate([
    { transform: `rotateY(${a0}deg) translateZ(0) scale(1)` },
    { transform: `rotateY(${a0 + 90}deg) translateZ(-420px) scale(.86)`, offset: 0.5 },
    { transform: `rotateY(${a1}deg) translateZ(0) scale(1)` }
  ], { duration: 1150, easing: 'cubic-bezier(.7,0,.3,1)' });
  anim.onfinish = done;
}
$$('[data-flip]').forEach((b) => b.addEventListener('click', () => flip(!onBack())));
document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !/input|textarea/i.test(e.target.tagName)) flip(!onBack()); });

// ---------- numbers count up when the food side is shown ----------
let counted = false;
function countUp() {
  if (counted || reduce) return; counted = true;
  const nums = $$('[data-count]'); const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 1400), q = 1 - Math.pow(1 - k, 3);
    nums.forEach((n) => { const v = +n.dataset.count * q, s = n.dataset.suffix || ''; n.textContent = (s ? (k < 1 ? v.toFixed(1) : v.toFixed(0)) : Math.round(v)) + s; });
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- 3D scenes (loaded after first paint) ----------
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
if (webgl) {
  Promise.all([import('./globe.js'), import('./bowl.js')]).then(([g, b]) => {
    scenes.globe = g.createGlobe($('#globe'), { reduce });
    scenes.bowl = b.createBowl($('#bowl'), { reduce });
    if (location.hash === '#food-asylum') { angle = 180; flipper.style.transform = 'rotateY(180deg)'; countUp(); }
    setSides();
  }).catch((err) => console.warn('3D scenes could not start:', err));
} else {
  $('#globe').hidden = true; $('#bowl').hidden = true;
  if (location.hash === '#food-asylum') { angle = 180; flipper.style.transform = 'rotateY(180deg)'; }
  setSides();
}
