// =========================================================
// Avishek Bhagat: two-sided site.
// Edit the lists below; everything else is wiring.
// =========================================================
import Lenis from 'lenis';

// Reels on the Food Asylum side, newest first. Covers live in images/ as reel-<id>.jpg.
// Numbers copied from Instagram on 30 Dec 2026; update them whenever you like.
const IG = (id) => 'https://www.instagram.com/reel/' + id + '/';
const REELS = [
  { id: 'DhkFKpNRYBN', title: 'Kalyani Oota, Chikkaballapura', stats: 'Just posted' },
  { id: 'DhU6yn8SSgF', title: "Wendy's, Koramangala", stats: '67.7K views, 282 likes, 3 comments' },
  { id: 'DhSh-huSWB0', title: 'The Founders Brewery', stats: '99.8K views, 282 likes, 4 comments' },
  { id: 'DhQPfRKyq_X', title: 'Candles Brewhouse, Hebbal', stats: '116K views, 426 likes' },
  { id: 'Dg_6jusShn5', title: 'Chocoblast waffle cones', stats: '93.6K views, 329 likes, 9 comments' },
  { id: 'Dgz6FMvSCvz', title: "Empire's grilled chicken on Ownly", stats: '92.2K views, 370 likes, 6 comments' }
];
// "Most watched" rail: the six reels with the most views.
const PLATES = [
  { id: 'DZPhxi4ygxH', dish: 'Zaatar: ₹499 unlimited non-veg platter', place: '490K views, 6,102 likes, 43 comments' },
  { id: 'DY5Sx3eS_nD', dish: 'KFC: buy one bucket, get one free', place: '461K views, 3,118 likes' },
  { id: 'DZyFx5MyohR', dish: 'Pizza Hut: free surprise gifts', place: '444K views, 1,345 likes, 6 comments' },
  { id: 'DfQGuxLysTR', dish: "Kebshack's Nashville chicken shawarma", place: '424K views, 2,400 likes, 16 comments' },
  { id: 'Daj3vN-yNLa', dish: 'Fresh Catch seafood, Hennur', place: '319K views, 1,448 likes, 17 comments' },
  { id: 'DcpyMTGyCBn', dish: 'BLR Brewing Co., Yelahanka', place: '295K views, 944 likes, 18 comments' }
];

// ---------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => 1 - Math.pow(1 - x, 3);
const range = (p, a, b) => clamp((p - a) / (b - a));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- lazy images: load only on the side you're viewing, a little before they scroll into view ----------
const lazyPending = new Set();
const lazyWatch = (face) => new IntersectionObserver((entries, io) => entries.forEach((e) => {
  if (!e.isIntersecting || face.classList.contains('off')) return;
  io.unobserve(e.target); lazyPending.delete(e.target); e.target._load();
}), { root: face, rootMargin: '120% 0px' });
const lazyIO = { front: lazyWatch(document.getElementById('front')), back: lazyWatch(document.getElementById('back')) };
const ioFor = (el) => (el.closest('#back') ? lazyIO.back : lazyIO.front);
function lazy(el, load) { el._load = load; lazyPending.add(el); ioFor(el).observe(el); }
function recheckLazy() { lazyPending.forEach((el) => { const io = ioFor(el); io.unobserve(el); io.observe(el); }); }
function loadInto(ph) {
  const src = ph.dataset.img; if (!src || ph._load) return;
  lazy(ph, () => {
    const im = new Image(); im.alt = ''; im.decoding = 'async';
    im.onload = () => { ph.appendChild(im); ph.classList.add('has-img'); };
    im.src = src;
  });
}

// ---------- build rails ----------
// ---------- Instagram content: data/instagram.json (updated daily), with the lists above as a fallback ----------
const short = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n);
const statLine = (r) => !r.views || r.views < 1000 ? 'Just posted' : [short(r.views) + ' views', r.likes ? (r.likes >= 10000 ? short(r.likes) : r.likes.toLocaleString('en-IN')) + ' likes' : '', r.comments ? r.comments + (r.comments === 1 ? ' comment' : ' comments') : ''].filter(Boolean).join(', ');
// ---------- Latest reels: three flat phones in front, the rest bend away round a cylinder to the page edges ----------
const cylinder = (() => {
  const wrap = $('#cylWrap'), ring = $('#reelRail');
  // pos = which reel sits in the centre (in reel units, fractional while moving)
  let items = [], n = 1, pos = 0, target = 0, vel = 0, drag = null, moved = 0, visible = false, last = 0, idle = 0;
  let cw = 260, pitch = 290, half = 1, R = 400, arcStep = 0.5;
  function measure() {
    const W = wrap.clientWidth, narrow = W < 760;
    half = narrow ? 0 : 1;                                   // 3 flat on desktop, 1 on phones
    const flat = half * 2 + 1;
    cw = narrow ? Math.min(220, W * 0.56) : Math.max(190, Math.min(300, W * 0.17));
    const gap = Math.round(cw * 0.12);
    pitch = cw + gap;
    const edge = half * pitch;                               // centre x of the outermost flat phone
    // first side phone sits just clear of the flat ones, the second reaches the page edge
    const D = W / 2 - edge - cw * 0.15, ca = Math.max(0.2, Math.min(0.95, D / (1.8 * pitch)));
    arcStep = Math.acos(ca); R = (0.9 * pitch) / Math.sin(arcStep);
    wrap.style.setProperty('--cw', cw + 'px');
    wrap.style.height = Math.round(cw * 16 / 9 + 120) + 'px';
    wrap.dataset.flat = flat;
  }
  function layout() {
    items = $$('.reel', ring); n = Math.max(items.length, 1);
    items.forEach((el, i) => {
      el.setAttribute('role', 'listitem');
      if (el.dataset.bound) return; el.dataset.bound = 1;
      el.addEventListener('click', (e) => {
        if (moved > 6) { e.preventDefault(); return; }
        if (!el.classList.contains('front')) { e.preventDefault(); spinTo(i); }
      });
    });
    measure(); paint();
  }
  const scrollTurn = () => {
    if (reduce) return 0;
    const r = wrap.getBoundingClientRect(), vh = innerHeight;
    return ((vh - r.top) / (vh + r.height)) * 3;           // about three reels as the section scrolls past
  };
  const wrapP = (p) => ((p % n) + n * 1.5) % n - n / 2;      // signed distance, wrapped round the ring
  function paint() {
    const base = pos + scrollTurn();
    items.forEach((el, i) => {
      const p = wrapP(i - base), ap = Math.abs(p), sg = p < 0 ? -1 : 1;
      let x, z = 0, ry = 0, op = 1;
      if (ap <= half) {
        x = p * pitch;                                       // flat, facing straight out
      } else {
        const s = ap - half, th = Math.min(s * arcStep, Math.PI * 0.95);
        x = sg * (half * pitch + R * Math.sin(th));
        z = -R * (1 - Math.cos(th));
        ry = sg * th * 180 / Math.PI;
        op = Math.max(0, 1 - Math.max(0, th - 0.35) / 1.5);
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.opacity = op.toFixed(3);
      el.style.zIndex = Math.round(200 - ap * 10);
      el.style.visibility = op < 0.02 ? 'hidden' : '';
      const front = ap <= half + 0.5;
      el.classList.toggle('front', front); el.tabIndex = front ? 0 : -1;
    });
  }
  function spinTo(i) { const base = scrollTurn(); target = pos + wrapP(i - (pos + base)); idle = 0; }
  const nearest = () => { const base = scrollTurn(); target = Math.round(pos + base) - base; };
  $('#cylPrev').addEventListener('click', () => { nearest(); target -= 1; idle = 0; });
  $('#cylNext').addEventListener('click', () => { nearest(); target += 1; idle = 0; });
  wrap.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, pos }; moved = 0; vel = 0; wrap.classList.add('dragging'); wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); const np = drag.pos - dx / pitch; vel = np - pos; pos = target = np; idle = 0; });
  const up = () => { if (!drag) return; drag = null; wrap.classList.remove('dragging'); const base = scrollTurn(); target = Math.round(pos + vel * 8 + base) - base; };
  wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
  wrap.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); pos = target = pos + e.deltaX / pitch * 0.6; idle = 0; } }, { passive: false });
  wrap.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { $('#cylNext').click(); e.preventDefault(); } if (e.key === 'ArrowLeft') { $('#cylPrev').click(); e.preventDefault(); } });
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.05 }).observe(wrap);
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (visible && items.length) {
      idle += dt;
      if (!drag) {
        if (!reduce && idle > 4) target += dt * 0.18;        // slow drift after 4 s without input
        pos += (target - pos) * Math.min(1, dt * 6);
      }
      paint();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  addEventListener('resize', () => { measure(); paint(); });
  return { layout };
})();

function renderRails(latest, top) {
  $('#reelRail').innerHTML = latest.map((r) => `<a class="reel" href="${r.url || IG(r.id)}" target="_blank" rel="noopener"><div class="phone-card"><div class="screen"><div class="ph" data-img="images/reel-${r.code || r.id}.jpg"></div></div></div><b></b><span class="pl"></span></a>`).join('');
  $$('#reelRail .reel').forEach((a, i) => { const r = latest[i]; $('b', a).textContent = r.title; $('.pl', a).textContent = r.stats || statLine(r); $('.ph', a).textContent = r.title; a.setAttribute('aria-label', 'Watch on Instagram: ' + r.title); });
  $('#plateRail').innerHTML = top.map((p, i) => `<a class="plate" href="${p.url || IG(p.id)}" target="_blank" rel="noopener"><span class="rank" aria-hidden="true">${i + 1}</span><span class="stack"><span class="phone-card"><span class="screen"><span class="ph" data-img="images/reel-${p.code || p.id}.jpg"></span></span></span><span class="cap"><b></b><span></span></span></span></a>`).join('');
  $$('#plateRail .plate').forEach((f, i) => { const p = top[i]; const t = p.title || p.dish; $('b', f).textContent = t; $('.cap span', f).textContent = p.place || statLine(p); $('.ph', f).textContent = t; f.setAttribute('aria-label', 'Watch on Instagram: ' + t); });
  $$('#reelRail .ph[data-img], #plateRail .ph[data-img]').forEach(loadInto);
  cylinder.layout();
}
function setNum(i, value, label) {
  const el = $$('#b-numbers .num')[i]; if (!el || value == null) return;
  const b = $('b', el), s = short(value), m = s.match(/^([\d.]+)([KM]?)$/);
  if (m) { b.dataset.count = m[1]; b.dataset.suffix = m[2]; b.dataset.dec = (m[1].split('.')[1] || '').length; } else b.textContent = s;
  if (label) $('span', el).textContent = label;
}
renderRails(REELS, PLATES);
$$('.ph[data-img]').forEach(loadInto);
fetch('data/instagram.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : null).then((d) => {
  if (!d || !d.latest?.length) return;
  renderRails(d.latest, d.top?.length ? d.top : PLATES);
  setNum(0, d.followers, 'followers');
  setNum(1, d.totalViews, `views across ${d.reels} reels`);
  setNum(2, d.avgViews, 'average views per reel');
  if (d.reach30) setNum(3, d.reach30, 'accounts reached in the last 30 days'); else setNum(3, d.topViews, 'views on the most-watched reel');
  const chips = $$('.pfloat .chip b'); if (chips[0]) chips[0].textContent = short(d.followers); if (chips[1]) chips[1].textContent = short(d.totalViews);
}).catch(() => {});

// ---------- split headings into words ----------
$$('[data-split]').forEach((el) => {
  let i = 0;
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span style="--i:${i++}">${w}</span></span>`).join(' ');
  el.setAttribute('aria-label', el.textContent);
});

// ---------- drag-to-scroll rails ----------
$$('[data-rail]').forEach((rail) => {
  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('dragging'); });
  addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); rail.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; rail.classList.remove('dragging'); });
  rail.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  rail.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
});

// ---------- one controller per side ----------
let navJump = 0;  // set when a nav link scrolls, so the photo-scene soft stop lets it pass
function makeSide(face) {
  const content = $('.face-in', face);
  const lenis = reduce ? null : new Lenis({ wrapper: face, content, lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: face, threshold: 0.18 });
  $$('[data-reveal],[data-split]', face).forEach((el) => io.observe(el));
  $$('a[href^="#"]', face).forEach((a) => a.addEventListener('click', (e) => {
    const t = $(a.getAttribute('href'), face); if (!t) return; e.preventDefault();
    navJump = performance.now();
    lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));
  const themed = $$('[data-theme]', face);
  return {
    face, lenis,
    scrollY: () => face.scrollTop,
    start() { lenis?.start(); }, stop() { lenis?.stop(); },
    theme() {
      const mid = innerHeight * 0.55; let cls = '';
      themed.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cls = 't-' + s.dataset.theme; });
      face.classList.toggle('t-light', cls === 't-light'); face.classList.toggle('t-dark', cls === 't-dark');
    }
  };
}
const front = makeSide($('#front')), back = makeSide($('#back'));
back.stop();
let scenes = {};

// ---------- scroll-driven scenes ----------
const sceneProg = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
const fHero = $('#fHeroCopy'), bHero = $('#bHeroCopy');
const lines = $$('#f-story .story-line'), flA = $('.fl-a'), flB = $('.fl-b'), flC = $('.fl-c');
const plateFrame = $('#plateFrame'), plateShade = $('.plate-shade'), plateLine = $('.plate-line');
const pfPhone = $('.pf-phone'), pfA = $('.pf-a'), pfB = $('.pf-b'), pfC = $('.pf-c'), pfD = $('.pf-d'), pfE = $('.pf-e');
const platePh = $('#plateFrame > .ph');
let plateT0 = 0, plateGate = false, plateHold = 0, lastBackY = 0;
const smooth = (x) => x * x * (3 - 2 * x);  // gentle in and out

function frontFrame() {
  const hp = clamp(front.scrollY() / innerHeight);
  fHero.style.transform = `translateY(${-hp * 120}px) scale(${1 - hp * 0.06})`; fHero.style.opacity = 1 - hp * 1.3;
  scenes.globe?.setScroll(hp);
  // story: 4 lines in sequence, cards drift through depth
  const p = sceneProg($('#f-story')), n = lines.length;
  if (!reduce) lines.forEach((l, i) => {
    const a = i / n, b = (i + 1) / n, inP = ease(range(p, a - 0.02, a + 0.08)), outP = i === n - 1 ? 0 : ease(range(p, b - 0.06, b + 0.02));
    const y = (1 - inP) * 60 - outP * 60;
    l.style.opacity = (inP * (1 - outP)).toFixed(3); l.style.transform = `translateY(${y}px)`; l.style.filter = `blur(${((1 - inP) + outP) * 12}px)`;
  });
  flA.style.transform = `translate3d(${p * 30}px, ${(0.5 - p) * 260}px, ${-200 + p * 260}px) rotateY(${18 - p * 30}deg) rotateX(${6 - p * 8}deg)`;
  flB.style.transform = `translate3d(${-p * 40}px, ${(0.5 - p) * 420}px, ${-60 + p * 120}px) rotateY(${-22 + p * 34}deg)`;
  flC.style.transform = `translate3d(0, ${(0.6 - p) * 340}px, ${-320 + p * 380}px) rotateY(${12 - p * 20}deg) rotateX(${-8 + p * 12}deg)`;
  const fade = range(p, 0, 0.08) * (1 - range(p, 0.94, 1));
  [flA, flB, flC].forEach((f) => { f.style.opacity = fade.toFixed(3); });
  front.theme();
}
function backFrame() {
  const hp = clamp(back.scrollY() / innerHeight);
  bHero.style.transform = `translateY(${-hp * 120}px)`; bHero.style.opacity = 1 - hp * 1.3;
  scenes.bowl?.setScroll(hp);
  const p = sceneProg($('#b-plate'));
  // focus pull, played on time: one scroll into the scene starts it, then it eases into focus by itself
  // (about 2.6 s for the whole sequence), so it never needs a second scroll. Replays if you scroll back above it.
  const rect = $('#b-plate').getBoundingClientRect(), now = performance.now();
  // soft stop: a hard flick from the hero lands on the photo scene and holds while it comes into focus,
  // then normal scrolling resumes. Re-arms once you scroll back up to the hero.
  const sy = back.scrollY(), gate = sy + rect.top;
  if (sy < gate - innerHeight * 0.6) plateGate = false;
  if (!plateGate && sy >= gate - 1 && performance.now() - navJump < 2000) plateGate = true;
  if (!plateGate && back.lenis && sy > lastBackY && sy >= gate - 1) {
    plateGate = true;
    back.lenis.scrollTo(gate, { immediate: true, force: true });
    back.lenis.stop();
    clearTimeout(plateHold); plateHold = setTimeout(() => { if (onBack()) back.lenis.start(); }, 1700);
  }
  lastBackY = sy;
  if (rect.top > innerHeight * 0.9) plateT0 = 0;
  else if (!plateT0 && rect.top < innerHeight * 0.5) plateT0 = now;
  const t = reduce ? 1 : plateT0 ? clamp((now - plateT0) / 2600) : 0;
  const g = smooth(range(t, 0, 0.6));
  plateFrame.style.clipPath = 'none'; plateFrame.style.webkitMaskImage = plateFrame.style.maskImage = 'none';
  if (platePh) {
    const blur = (1 - g) * 22;
    platePh.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px) brightness(${(0.85 + 0.15 * g).toFixed(3)})` : 'none';
    platePh.style.transform = `scale(${(1.08 - g * 0.08).toFixed(4)})`;
  }
  $('#back').classList.toggle('over-photo', rect.top < 70 && rect.bottom > 70);
  plateShade.style.opacity = smooth(range(t, 0.55, 0.85)).toFixed(3);
  const lp = smooth(range(t, 0.68, 1)); plateLine.style.opacity = lp.toFixed(3); plateLine.style.transform = `translateY(${(1 - lp) * 24}px)`;
  // numbers fade up one after another, then drift gently with the scroll
  const drift = (k) => (0.5 - p) * k;
  const items = [[pfPhone, 200], [pfA, 160], [pfC, 120], [pfD, 150], [pfB, 100], [pfE, 130]];
  items.forEach(([f, k], i) => {
    const a = 0.42 + i * 0.07, o = smooth(range(t, a, a + 0.2)) * (1 - smooth(range(p, 0.92, 1)));
    f.style.opacity = o.toFixed(3);
    f.style.transform = `translate3d(0, ${(drift(k) + (1 - o) * 18).toFixed(1)}px, 0)` + (f === pfPhone ? ` rotate(${(2 - p * 4).toFixed(2)}deg)` : '');
  });
  back.theme();
}

// ---------- the flip ----------
const flipper = $('#flipper'), label = $('#flipLabel');
let angle = 0, busy = false;
const onBack = () => Math.round(angle / 180) % 2 === 1;
function setSide(b) {
  $('#front').inert = b; $('#back').inert = !b;
  // iPhone Safari can ignore backface-visibility inside scrolling faces and show the hidden side mirrored,
  // so the side you're not on is fully hidden, not just turned away.
  $('#front').classList.toggle('off', b); $('#back').classList.toggle('off', !b);
  recheckLazy();
  document.body.classList.toggle('on-back', b);
  document.title = b ? 'Food Asylum by Avishek Bhagat' : 'Avishek Bhagat, Data Science Specialist at GE Aerospace';
  $('meta[name="theme-color"]').content = b ? '#F3EFE8' : '#000000';
  (b ? back : front).start(); (b ? front : back).stop();
  scenes.globe?.setActive(!b); scenes.bowl?.setActive(b);
  if (b) countUp();
}
function swapLabel(b) {
  label.classList.add('swap');
  setTimeout(() => { label.textContent = b ? 'Back to data science' : 'Off the clock: Food Asylum'; label.classList.remove('swap'); }, 300);
}
function flip() {
  if (busy) return; busy = true;
  const b = !onBack(), a0 = angle, a1 = angle + 180;
  scenes.globe?.setActive(true); scenes.bowl?.setActive(true);
  swapLabel(b);
  $('#front').classList.remove('off'); $('#back').classList.remove('off');
  recheckLazy();
  const outgoing = b ? $('#front') : $('#back');
  if (!reduce) setTimeout(() => outgoing.classList.add('off'), 800);  // edge-on at the halfway point
  const done = () => {
    angle = a1 % 360; flipper.style.transform = `rotateY(${angle}deg)`; busy = false; setSide(b);
    history.replaceState(null, '', b ? '#food-asylum' : location.pathname);
    (b ? $('#back') : $('#front')).focus({ preventScroll: true });
  };
  if (reduce) return done();
  flipper.animate([
    { transform: `rotateY(${a0}deg) translateZ(0) scale(1)` },
    { transform: `rotateY(${a0 + 30}deg) translateZ(-260px) scale(.9)`, offset: 0.25 },
    { transform: `rotateY(${a1 - 30}deg) translateZ(-260px) scale(.9)`, offset: 0.75 },
    { transform: `rotateY(${a1}deg) translateZ(0) scale(1)` }
  ], { duration: 1600, easing: 'cubic-bezier(.76,0,.24,1)' }).onfinish = done;
}
$('#flipBtn').addEventListener('click', flip);
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !/input|textarea/i.test(e.target.tagName)) flip(); });

// ---------- count up ----------
let counted = false;
function countUp() {
  if (counted) return; counted = true;
  const nums = $$('[data-count]'), t0 = performance.now() + 500;
  const step = (now) => {
    const k = clamp((now - t0) / 1800), q = ease(k);
    nums.forEach((n) => { const v = +n.dataset.count * q, s = n.dataset.suffix || '', dec = +(n.dataset.dec || 0); n.textContent = (s ? (k < 1 ? v.toFixed(1) : v.toFixed(dec)) : Math.round(v)) + s; });
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- main loop ----------
function loop(t) {
  front.lenis?.raf(t); back.lenis?.raf(t);
  if (!onBack() || busy) frontFrame();
  if (onBack() || busy) backFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---------- 3D, then reveal the page ----------
const startOnBack = location.hash === '#food-asylum';
if (startOnBack) { angle = 180; flipper.style.transform = 'rotateY(180deg)'; label.textContent = 'Back to data science'; }
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const ready = () => {
  setSide(onBack());
  document.body.classList.add('ready');
  const face = onBack() ? $('#back') : $('#front');
  setTimeout(() => $$('.hero [data-split], .hero [data-reveal]', face).forEach((el, i) => setTimeout(() => el.classList.add('in'), i * 120)), 250);
};
if (webgl) {
  Promise.all([import('./globe.js?v=20261231a'), import('./bowl.js?v=20261231a')])
    .then(([g, b]) => { scenes.globe = g.createGlobe($('#globe'), { reduce }); scenes.bowl = b.createBowl($('#bowl'), { reduce }); })
    .catch((err) => console.warn('3D scenes could not start:', err))
    .finally(ready);
} else { $('#globe').hidden = true; $('#bowl').hidden = true; ready(); }

// ---------- Recommendations guide, top brands and the faint cover wall (data/guide.json) ----------
const GUIDE_TYPES = ['All', 'Cafés and desserts', 'Breweries and bars', 'Indian and biryani', 'Global flavours', 'Quick bites and deals'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
fetch('data/guide.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : null).then((g) => {
  if (!g) return;
  // top brands
  const brands = (g.brands || []).slice(0, 20);
  $('#brandList').innerHTML = brands.map((b, i) => `<li><button class="brand-btn" type="button" data-i="${i}" aria-haspopup="dialog">${esc(b.name)}<span class="brand-views">${esc(b.views)}</span></button></li>`).join('');
  $('#brandList').addEventListener('click', (e) => { const btn = e.target.closest('.brand-btn'); if (btn) openBrand(brands[+btn.dataset.i], +btn.dataset.i, btn); });
  // faint wall of covers: 7 columns, each doubled so the drift loops seamlessly
  const thumbs = (g.places || []).filter((p) => p.thumb).slice(0, 49).map((p) => p.thumb);
  if (thumbs.length >= 14) {
    const cols = Array.from({ length: 7 }, (_, c) => thumbs.filter((_, i) => i % 7 === c));
    $('#coverWall').innerHTML = cols.map((col) => `<div class="col">${[...col, ...col].map((t) => `<img data-src="${esc(t)}" alt="" decoding="async">`).join('')}</div>`).join('');
    $$('#coverWall img').forEach((img) => lazy(img, () => { img.src = img.dataset.src; }));
  }
  // guide
  const when = (p) => Date.parse(p.date) || 0;
  const places = (g.places || []).slice().sort((a, b) => when(b) - when(a)), grid = $('#guideGrid'), more = $('#guideMore'), count = $('#guideCount'), search = $('#guideSearch');
  let type = 'All', q = '', shown = 12;
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: $('#back'), threshold: 0.1 });
  $('#guideChips').innerHTML = GUIDE_TYPES.map((t) => `<button type="button" class="chip-f" aria-pressed="${t === 'All'}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  $$('#guideChips .chip-f').forEach((b) => b.addEventListener('click', () => { type = b.dataset.t; shown = 12; $$('#guideChips .chip-f').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }));
  search.addEventListener('input', () => { q = search.value.trim().toLowerCase(); shown = 12; draw(); });
  more.addEventListener('click', () => { shown += 12; draw(true); });
  function draw(keep) {
    const list = places.filter((p) => (type === 'All' || p.type === type) && (!q || [p.name, p.area, p.take, p.tip, p.type].join(' ').toLowerCase().includes(q)));
    count.textContent = list.length ? `${list.length} place${list.length === 1 ? '' : 's'}` : 'No places match that. Try another dish or area, or clear the search.';
    const from = keep ? grid.children.length : 0;
    if (!keep) grid.innerHTML = '';
    grid.insertAdjacentHTML('beforeend', list.slice(from, shown).map((p) => `
      <article class="place">
        <a class="thumb" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Watch the reel about ${esc(p.name)}">${p.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy" decoding="async">` : ''}</a>
        <div>
          <h3>${esc(p.name)}</h3>
          <p class="meta">${esc([p.area, p.type].filter(Boolean).join(', '))}${p.date ? ` <span class="when">${esc(p.date.replace(/ \d+,/, ''))}</span>` : ''}</p>
          <p class="take">${esc(p.take)}</p>
          ${p.tip ? `<p class="tip">${esc(p.tip)}</p>` : ''}
          <a class="watch" href="${esc(p.url)}" target="_blank" rel="noopener">Watch the reel${p.views ? `, ${esc(p.views)} views` : ''}</a>
        </div>
      </article>`).join(''));
    $$('.place:not(.in)', grid).forEach((el) => io.observe(el));
    more.parentElement.hidden = shown >= list.length;
  }
  draw();
}).catch(() => {});

// ---------- brand engagement card: opens from the top-20 list on the Food Asylum side ----------
const card = document.getElementById('brandCard');
let cardFrom = null;
const fmt = (n) => (n >= 1e4 ? short(n) : Number(n || 0).toLocaleString('en-IN'));
const monthYear = (d) => { const t = new Date(d); return isNaN(t) ? d : t.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); };
function openBrand(b, i, from) {
  const s = b.stats; if (!s) { window.open(b.url, '_blank', 'noopener'); return; }
  cardFrom = from;
  const n = s.reels, list = s.list || [];
  const first = list.length ? monthYear(list[list.length - 1].date) : '', last = list.length ? monthYear(list[0].date) : '';
  $('#bcRank').textContent = `#${i + 1} of the top 20`;
  $('#bcName').textContent = b.name;
  $('#bcSub').textContent = n === 1 ? `1 reel, ${last}` : `${n} reels, ${first === last ? last : `${first} to ${last}`}`;
  const stat = (v, l) => `<div><dt>${l}</dt><dd class="serif">${v}</dd></div>`;
  const er = s.likesHidden || !s.views ? '' : (((s.likes + s.comments) / s.views) * 100).toFixed(1) + '%';
  $('#bcStats').innerHTML = stat(fmt(s.views), 'views') + stat(s.likesHidden ? 'Hidden' : fmt(s.likes), 'likes') + stat(fmt(s.comments), s.comments === 1 ? 'comment' : 'comments') +
    (n > 1 ? stat(fmt(Math.round(s.views / n)), 'average per reel') : er ? stat(er, 'engagement (likes and comments per view)') : '');
  $('#bcReels').innerHTML = n > 1 ? list.map((r) => `<li><a href="https://www.instagram.com/reel/${esc(r.id)}/" target="_blank" rel="noopener"><span class="d">${esc(monthYear(r.date))}</span><span class="v">${fmt(r.views)} views</span><span class="e">${fmt(r.likes)} likes, ${r.comments} ${r.comments === 1 ? 'comment' : 'comments'}</span></a></li>`).join('') : '';
  const top = `https://www.instagram.com/reel/${s.top.id}/`;
  const profile = /instagram\.com\/(?!reel\/)[^/]+\/?$/.test(b.url) ? b.url : '';
  $('#bcBtns').innerHTML = `<a class="btn char" href="${esc(top)}" target="_blank" rel="noopener">${n > 1 ? 'Watch the top reel' : 'Watch the reel'}</a>` + (profile ? `<a class="btn line" href="${esc(profile)}" target="_blank" rel="noopener">${esc(b.name)} on Instagram</a>` : '');
  card.showModal();
  card.querySelector('.bc-close').focus();
}
card.querySelector('.bc-close').addEventListener('click', () => card.close());
card.addEventListener('click', (e) => { if (e.target === card) card.close(); });   // click outside the panel
card.addEventListener('close', () => { if (cardFrom) cardFrom.focus(); });
