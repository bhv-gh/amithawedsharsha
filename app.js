(() => {
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const stage = $('stage'), scenes = [...document.querySelectorAll('.scene')], last = scenes.length - 1, flap2 = $('flap2');
const world = $('world'), layers = scenes.map(s => [[s.querySelector('.view.l0'), 5], [s.querySelector('.view.l2'), 14]].filter(l => l[0]));
scenes.forEach(s => [...s.querySelector('.text').children].forEach((e, i) => e.style.setProperty('--i', i)));
let cam = 0, cur = 0, opened = false, busy = true;

/* pictures load a scene or two ahead of the camera */
const fetchScene = i => scenes[i] && scenes[i].querySelectorAll('[data-src]').forEach(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); });
fetchScene(0);

/* ---- native vertical scroll; the garden rises gently into each scene ---- */
function place() {
  cam = world.scrollTop / world.clientHeight;
  if (opened) scenes.forEach((s, i) => { if (i < cam + .74) s.classList.add('on'); });
  scenes.forEach((s, i) => {
    const d = clamp(i - cam, 0, 1);
    if (i === last) flap2.style.transform = `rotateX(${clamp(d * 1.3 - .1) * 80}deg)`;
    if (!calm) for (const [e, k] of layers[i]) e.style.translate = `0 ${d * k}%`;
  });
}
function settle(i) {
  if (i !== cur && i < last - 1) flock(i > cur ? 1 : -1);
  cur = i; if (opened) scenes.slice(0, i + 1).forEach(s => s.classList.add('on'));
  [i, i + 1, i + 2].forEach(fetchScene); stage.classList.toggle('done', i === last); stage.classList.toggle('begun', i > 0);
}
let queued = false;
world.addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; place(); const i = clamp(Math.round(cam), 0, last); if (i !== cur) settle(i); }); }, { passive: true });
$('next').onclick = () => world.scrollTo({ top: (cur + 1) * world.clientHeight, behavior: calm ? 'auto' : 'smooth' });
world.inert = true;

/* ---- opening: flap lifts, envelope drops, gates swing, camera walks through ---- */
const wait = ms => new Promise(r => setTimeout(r, calm ? 10 : ms));
$('cover').addEventListener('click', async () => {
  if (!busy) return; busy = false; music.start(); $('cover').classList.add('go'); fetchScene(1);
  await wait(1500); flock(1); await wait(700); $('gate').classList.add('ajar'); await wait(900); $('cover').remove();
  const g = $('gatebox'), T = calm ? 1 : 2900; let t0;
  requestAnimationFrame(function f(n) {
    t0 ??= n; const t = clamp((n - t0) / T), z = ease(t); g.style.transform = `scale(${1 + 1.55 * z})`; g.style.opacity = clamp((1 - t) / .22);
    if (t > .6 && !opened) { opened = true; settle(0); }
    if (t < 1) requestAnimationFrame(f); else { g.remove(); stage.classList.add('ready'); world.inert = false; world.focus({ preventScroll: true }); scenes.forEach((_, i) => fetchScene(i)); }
  });
});

/* ---- air: drifting golden dust and white doves ---- */
const air = $('air'), ax = air.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2); let W, H, doves = [];
const size = () => { W = air.width = stage.clientWidth * dpr; H = air.height = stage.clientHeight * dpr; }; size(); addEventListener('resize', size);
const dust = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() ** 3 * 3.2, v: .006 + Math.random() * .014, p: Math.random() * 6 }));
function flock(dir) { if (!calm) doves = Array.from({ length: 3 }, (_, i) => ({ x: dir > 0 ? 1.08 + i * .13 : -.08 - i * .13, y: .6 + Math.random() * .1, v: -dir * (.52 + Math.random() * .12), p: Math.random() * 6, s: .8 + Math.random() * .4 })); }
let was = 0;
function drift(n) {
  const dt = Math.min(.05, (n - was) / 1000); was = n; ax.clearRect(0, 0, W, H);
  for (const d of dust) { d.y -= d.v * dt; d.x += Math.sin(n / 2600 + d.p) * .008 * dt; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } const x = d.x, y = (((d.y - cam * (.12 + d.r * .05)) % 1) + 1) % 1; ax.globalAlpha = (.18 + .2 * Math.sin(n / 900 + d.p)) * (d.r > 2.2 ? .55 : 1.3); ax.fillStyle = '#ffe3b4'; ax.beginPath(); ax.arc(x * W, y * H, d.r * dpr, 0, 7); ax.fill(); }
  for (const b of doves) {
    b.x += b.v * dt; b.y -= .02 * dt; const s = 8.5 * dpr * b.s, f = Math.sin(n / 62 + b.p); ax.save(); ax.globalAlpha = .95; ax.translate(b.x * W, b.y * H + f * s * .18); ax.scale(b.v < 0 ? -1 : 1, 1); ax.shadowColor = '#0006'; ax.shadowBlur = 5 * dpr; ax.fillStyle = '#fffaf0';
    ax.beginPath(); ax.moveTo(1.5 * s, -.1 * s); ax.quadraticCurveTo(.9 * s, -.5 * s, .3 * s, -.25 * s); ax.lineTo(-1.5 * s, -.1 * s); ax.lineTo(-1.35 * s, .22 * s); ax.quadraticCurveTo(.4 * s, .5 * s, 1.5 * s, -.1 * s); ax.fill();
    ax.fillStyle = '#efe3cd'; ax.beginPath(); ax.moveTo(.55 * s, -.1 * s); ax.quadraticCurveTo(.2 * s, -1.5 * s * f, -.95 * s, -1.7 * s * f); ax.quadraticCurveTo(-.6 * s, -.5 * s * f, -.35 * s, .05 * s); ax.fill(); ax.restore();
  }
  doves = doves.filter(b => b.x > -.5 && b.x < 1.5); ax.globalAlpha = 1; requestAnimationFrame(drift);
}
if (!calm) requestAnimationFrame(drift);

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

/* Android opens Google Calendar directly; everything else uses the .ics file */
if (/Android/i.test(navigator.userAgent)) { const s = $('save'); s.target = '_blank'; s.rel = 'noopener'; s.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Amitha & Harsha’s Wedding', dates: '20270211/20270212', location: 'Shibravyi Courtyard, Kanakapura Road, South Bangalore', details: 'Bring your entire family. Timings to be confirmed.\n' + location.href.split(/[?#]/)[0] }); }

/* ---- countdown ---- */
const day = Date.parse('2027-02-11T00:00:00+05:30'), cells = $('count').querySelectorAll('b');
(function tick() {
  const s = Math.max(0, Math.floor((day - Date.now()) / 1000));
  [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => cells[i].textContent = String(Math.floor(v)).padStart(2, '0'));
  setTimeout(tick, 1000 - Date.now() % 1000);
})();
place(); settle(0);
})();
