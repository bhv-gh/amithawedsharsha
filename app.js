(() => {
const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const dpr = Math.min(devicePixelRatio || 1, 2);
root.classList.add('js'); document.body.classList.add('locked');
history.scrollRestoration = 'manual'; scrollTo(0, 0);

/* ---- curtains: one cloth texture, gathered row by row towards the tie ---- */
const hero = $('hero'), cv = $('curtain'), cx = cv.getContext('2d');
const load = s => { const i = new Image(); i.src = 'assets/' + s + '.webp'; return i; };
const cloth = load('curtain'), pearl = load('pearl'), tassel = load('tassel');
let openT = 0;
function drape(t) {
  const W = cv.width = Math.round(hero.clientWidth * dpr), H = cv.height = Math.round(hero.clientHeight * dpr);
  if (!cloth.naturalWidth) return;
  const half = W / 2, tie = H * .39, step = Math.max(2, Math.round(1.5 * dpr)), S = cloth.naturalHeight / H;
  const width = y => {
    const k = y < tie ? .105 + .30 * Math.pow(1 - y / tie, 1.35) : .105 + .035 * Math.sin(Math.min(1, (y - tie) / (H * .3)) * 1.57);
    return mix(half, W * k, ease(clamp(t * 1.75 - (Math.hypot(y - tie, H * .035) - H * .035) / H * 1.2)));
  };
  const side = document.createElement('canvas'); side.width = Math.ceil(half + 14 * dpr); side.height = H;
  const c = side.getContext('2d');
  for (let y = 0; y < H; y += step) {
    const w = width(y), g = 1 - w / half;
    if (g > .01) for (let s = 1; s < 5; s++) { c.fillStyle = 'rgba(92,58,24,.055)'; c.fillRect(0, y, w + s * 3 * dpr, step); }
    c.drawImage(cloth, 0, y * S, cloth.naturalWidth, step * S, 0, y, w, step + .5);
    const d = .20 * g * Math.exp(-Math.pow((y - tie) / (H * .05), 2)) + .05 * g;
    if (d > .01) { c.fillStyle = `rgba(110,66,26,${d})`; c.fillRect(0, y, w, step + .5); }
  }
  const r = 4.6 * dpr;
  if (pearl.naturalWidth) for (let y = r, px = width(0); y < H;) {
    c.drawImage(pearl, width(y) - r * 1.35, y - r * 1.25, r * 2.5, r * 2.5);
    const dx = width(y + r) - width(y); y += r * 1.72 * r / Math.hypot(r, dx);
  }
  const a = clamp(t * 2.4 - 1.3);
  if (a > 0 && tassel.naturalWidth) { const w = W * .135; c.globalAlpha = a; c.drawImage(tassel, W * .105 - w * .74, tie - w * .28, w, w * 2.2); }
  cx.drawImage(side, 0, 0); cx.translate(W, 0); cx.scale(-1, 1); cx.drawImage(side, 0, 0); cx.setTransform(1, 0, 0, 1, 0, 0);
}
const redraw = () => drape(openT);
[cloth, pearl, tassel].forEach(i => i.complete ? redraw() : i.addEventListener('load', redraw));
let lastW = 0; addEventListener('resize', () => { if (innerWidth !== lastW || hero.clientHeight * dpr !== cv.height) { lastW = innerWidth; redraw(); } });

/* ---- fountain: droplets and ripples over the painted water ---- */
const fc = $('fountain'), fx = fc.getContext('2d'); let wet = false;
const drops = Array.from({ length: 70 }, () => ({ s: Math.random() * 2 - 1, t: Math.random(), v: .7 + Math.random() * .5 }));
let prev = 0;
function pour(now) {
  if (!wet) return;
  const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now;
  const w = fc.clientWidth * dpr | 0, k = w / 1080;
  if (fc.width !== w) { fc.width = w; fc.height = w * 1180 / 1080 | 0; }
  fx.clearRect(0, 0, fc.width, fc.height); fx.lineCap = 'round';
  for (const d of drops) {
    d.t += dt * d.v; if (d.t > 1.35) { d.t = 0; d.s = Math.random() * 2 - 1; }
    const q = Math.sqrt(1 - d.s * d.s * .98), x = 540 + d.s * 101, y0 = 674 + 15 * q, y1 = 800 + 32 * q;
    if (d.t < 1) { const y = mix(y0, y1, d.t * d.t); fx.strokeStyle = 'rgba(255,255,255,.85)'; fx.lineWidth = 2.6 * k; fx.beginPath(); fx.moveTo(x * k, y * k); fx.lineTo(x * k, (y + 5 + 11 * d.t) * k); fx.stroke(); }
    else { const r = (d.t - 1) / .35; fx.strokeStyle = `rgba(245,255,250,${.6 * (1 - r)})`; fx.lineWidth = 1.6 * k; fx.beginPath(); fx.ellipse(x * k, y1 * k, (4 + 20 * r) * k, (1.5 + 6 * r) * k, 0, 0, 7); fx.stroke(); }
  }
  requestAnimationFrame(pour);
}
if (!calm) new IntersectionObserver(([e]) => { const on = e.isIntersecting; if (on && !wet) { wet = true; requestAnimationFrame(pour); } else if (!on) wet = false; }).observe(hero);

/* ---- opening ---- */
const doors = $('doors'); let opened = false;
doors.addEventListener('click', () => {
  if (opened) return; opened = true; music.start(); doors.classList.add('open');
  const wait = calm ? 0 : 2050, span = calm ? 1 : 2700; let t0;
  setTimeout(() => requestAnimationFrame(function f(n) {
    t0 ??= n; openT = clamp((n - t0) / span); redraw();
    if (openT > .55) hero.classList.add('lit');
    if (openT < 1) requestAnimationFrame(f);
    else document.body.classList.remove('locked');
  }), wait);
  setTimeout(() => doors.classList.add('gone'), calm ? 50 : 2750);
});

/* ---- music: a slow plucked melody in Mohanam (S R G P D), made in the browser ---- */
const music = (() => {
  let ac, out, on = true, timer, next = 0, step = 0;
  const N = { S: 0, R: 2, G: 4, P: 7, D: 9 }, hz = s => 261.63 * 2 ** (s / 12);
  const n = s => N[s[0]] + (s.includes("'") ? 12 : s.includes(',') ? -12 : 0);
  const tune = "G - P - D - S' - D - P - G - - - R - G - P - G - R - S - - - S - R - G - P - D - P - S' - - - R' - S' - D - P - G - R - S - - -".split(' ');
  const bass = [["S,", "P,", "S"], ["S,", "P,", "G"], ["D,", "S", "G"], ["P,", "R", "P"]];
  function pluck(f, t, g, len) {
    [[1, 1], [2, .32], [3, .13], [4.02, .05]].forEach(([m, a]) => {
      const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * m; o.detune.value = (Math.random() - .5) * 5;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + .008); e.gain.exponentialRampToValueAtTime(.0001, t + len / Math.sqrt(m));
      o.connect(e).connect(out); o.start(t); o.stop(t + len + .1);
    });
  }
  function tick() {
    if (ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .08;
    while (next < ac.currentTime + .6) {
      const i = step % tune.length, b = bass[(step >> 4) % 4];
      if (tune[i] !== '-') pluck(hz(n(tune[i]) + 12), next + Math.random() * .012, .11, 2.6);
      if (step % 4 === 0) pluck(hz(n(b[(step >> 2) % 3])), next, .075, 3.2);
      next += .29; step++;
    }
  }
  function start() {
    if (!on) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain();
        const master = ac.createGain(), wet = ac.createGain(), rev = ac.createConvolver(), L = ac.sampleRate * 2.6 | 0, buf = ac.createBuffer(2, L, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3; }
        rev.buffer = buf; wet.gain.value = .35; master.gain.value = .75;
        out.connect(master); out.connect(rev).connect(wet).connect(master); master.connect(ac.destination);
        timer = setInterval(tick, 150);
      }
      ac.resume().then(tick);
    } catch (e) { /* the invitation works fine in silence */ }
  }
  $('sound').addEventListener('click', () => { on = !on; $('sound').setAttribute('aria-pressed', on); on ? opened && start() : ac && ac.suspend(); });
  document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
  return { start };
})();

/* ---- scratch heart ---- */
const heart = $('heart'), sc = $('scratch'), sx = sc.getContext('2d', { willReadFrequently: true }); let done = false, last = null;
function foil() {
  const w = sc.width = heart.clientWidth * dpr | 0, h = sc.height = heart.clientHeight * dpr | 0, k = w / 100;
  sx.save(); sx.scale(k, k); sx.clip(new Path2D('M50 92C18 68 2 50 2 29 2 13 13 2 27 2c11 0 19 7 23 17C54 9 62 2 73 2c14 0 25 11 25 27 0 21-16 39-48 63z'));
  const g = sx.createRadialGradient(44, 36, 3, 50, 42, 62); g.addColorStop(0, '#c3cba6'); g.addColorStop(.45, '#7e9163'); g.addColorStop(1, '#40582f');
  sx.fillStyle = g; sx.fillRect(0, 0, 100, 94);
  for (let i = 0; i < 1500; i++) { sx.fillStyle = `rgba(${Math.random() < .5 ? '255,252,228' : '35,54,24'},${Math.random() * .65})`; const r = Math.random() ** 3 * .55 + .1; sx.beginPath(); sx.arc(Math.random() * 100, Math.random() * 94, r, 0, 7); sx.fill(); }
  sx.restore(); foil.total = solid();
}
function solid() { const d = sx.getImageData(0, 0, sc.width, sc.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 90) n++; return n; }
function reveal() {
  if (done) return; done = true; heart.classList.add('done'); sc.tabIndex = -1; sc.setAttribute('aria-hidden', 'true');
  $('scratchTitle').textContent = 'Our forever begins'; confetti();
}
const at = e => { const r = sc.getBoundingClientRect(); return [(e.clientX - r.left) * sc.width / r.width, (e.clientY - r.top) * sc.height / r.height]; };
function rub(e) {
  const p = at(e); sx.globalCompositeOperation = 'destination-out'; sx.lineWidth = sc.width * .17; sx.lineCap = sx.lineJoin = 'round';
  sx.beginPath(); sx.moveTo(...(last || p)); sx.lineTo(p[0] + .01, p[1]); sx.stroke(); last = p;
}
sc.addEventListener('pointerdown', e => { if (done) return; sc.setPointerCapture(e.pointerId); last = null; rub(e); });
sc.addEventListener('pointermove', e => { if (last && !done) rub(e); });
['pointerup', 'pointercancel'].forEach(n => sc.addEventListener(n, () => { last = null; if (!done && solid() < foil.total * .55) reveal(); }));
sc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
foil(); let fw = innerWidth; addEventListener('resize', () => { if (!done && innerWidth !== fw) { fw = innerWidth; foil(); } });

function confetti() {
  if (calm) return;
  const c = $('confetti'), x = c.getContext('2d'), W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, b = heart.getBoundingClientRect();
  const col = ['#40582f', '#7e9163', '#b9c39a', '#d8b36c', '#dc9c8c', '#f0cdb8'], ox = (b.left + b.width / 2) * dpr, oy = (b.top + b.height * .4) * dpr;
  const P = Array.from({ length: 130 }, (_, i) => { const a = Math.random() * 6.28, v = (140 + Math.random() * 520) * dpr; return { x: ox, y: oy, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v - 260 * dpr, r: (3 + Math.random() * 4) * dpr, a, w: 2 + Math.random() * 6, c: col[i % 6] }; });
  let p0, t = 0;
  requestAnimationFrame(function f(n) {
    const dt = Math.min(.04, (n - (p0 ?? n)) / 1000); p0 = n; t += dt; x.clearRect(0, 0, W, H);
    if (t > 4.5) return;
    x.globalAlpha = clamp((4.5 - t) / 1.2);
    for (const q of P) { q.vx *= 1 - 1.5 * dt; q.vy = q.vy * (1 - 1.5 * dt) + 420 * dpr * dt; q.x += q.vx * dt + Math.sin(t * q.w) * dpr * .6; q.y += q.vy * dt; q.a += q.w * dt; x.fillStyle = q.c; x.beginPath(); x.ellipse(q.x, q.y, q.r, q.r * (.25 + .6 * Math.abs(Math.cos(q.a))), q.a, 0, 7); x.fill(); }
    requestAnimationFrame(f);
  });
}

/* Android opens Google Calendar directly; everything else uses the .ics file */
if (/Android/i.test(navigator.userAgent)) { const s = $('save'); s.target = '_blank'; s.rel = 'noopener'; s.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Amitha & Harsha’s Wedding', dates: '20270211/20270212', location: 'Shibravyi Courtyard, Kanakapura Road, South Bangalore', details: 'Bring your entire family. Timings to be confirmed.\n' + location.href.split(/[?#]/)[0] }); }

/* ---- carousel ---- */
const reel = $('reel'), figs = [...reel.children], dots = $('dots'); let cur = 0, auto = !calm, seen = false;
const go = i => reel.scrollTo({ left: figs[i].offsetLeft - figs[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
figs.forEach((f, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', f.querySelector('h3').textContent); b.onclick = () => { auto = false; go(i); }; dots.append(b); });
const mark = () => { cur = clamp(Math.round(reel.scrollLeft / (figs[1].offsetLeft - figs[0].offsetLeft)), 0, figs.length - 1); [...dots.children].forEach((b, i) => b.setAttribute('aria-current', i === cur)); };
reel.addEventListener('scroll', mark, { passive: true }); mark();
['pointerdown', 'wheel', 'keydown'].forEach(n => reel.addEventListener(n, () => auto = false, { passive: true }));
new IntersectionObserver(([e]) => seen = e.isIntersecting, { threshold: .6 }).observe(reel);
setInterval(() => { if (auto && seen && !document.hidden) go((cur + 1) % figs.length); }, 3800);

/* ---- countdown ---- */
const day = Date.parse('2027-02-11T00:00:00+05:30'), cells = $('count').querySelectorAll('b');
(function tick() {
  const s = Math.max(0, Math.floor((day - Date.now()) / 1000));
  [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => cells[i].textContent = String(Math.floor(v)).padStart(2, '0'));
  setTimeout(tick, 1000 - Date.now() % 1000);
})();

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rise').forEach(e => io.observe(e));
})();
