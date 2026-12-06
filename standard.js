/* =========================================================
   The standard universe's live details (standard.css), and
   every Standard option set in the Studio (site/config →
   standard, see lib/site-config.js):
   - accent (the seal colour), heading font and tone;
   - which sections show;
   - the nav's status line, city and local clock;
   - the "Shift universe" button;
   - a soft light on each project plate that follows the pointer.
   Applied on load and again whenever the Studio publishes
   (lib/live.js → 'tk:site'), without a refresh.
   ========================================================= */
const root = document.documentElement;
// The first one is the default; an id not listed here (like the old default "instrument") means it too.
export const FONTS = {
  geist: { name: 'Geist', css: '"Geist", system-ui, sans-serif', w: 400 },
  'instrument-serif': { name: 'Instrument Serif', css: '"Instrument Serif", Georgia, serif', w: 400 },
  fraunces: { name: 'Fraunces', css: '"Fraunces", Georgia, serif', w: 400 },
  newsreader: { name: 'Newsreader', css: '"Newsreader", Georgia, serif', w: 400 },
  cormorant: { name: 'Cormorant Garamond', css: '"Cormorant Garamond", Georgia, serif', w: 500 },
  playfair: { name: 'Playfair Display', css: '"Playfair Display", Georgia, serif', w: 600 },
  grotesk: { name: 'Space Grotesk', css: '"Space Grotesk", system-ui, sans-serif', w: 500 },
  sora: { name: 'Sora', css: '"Sora", system-ui, sans-serif', w: 400 },
  bricolage: { name: 'Bricolage Grotesque', css: '"Bricolage Grotesque", system-ui, sans-serif', w: 700 },
};
const SECTIONS = ['portrait', 'facts', 'ticker', 'poelys', 'more', 'about', 'kind', 'resume', 'quick'];
let cfg = {};

const clock = document.getElementById('stdClock');
// The hero's top line in Standard: status on the left, what I work on in the middle, city and local time on the right.
// Shown only in this universe (standard.css), so the other universes never see it.
const meta = document.createElement('div');
meta.className = 'std-meta';
meta.setAttribute('aria-hidden', 'true');
meta.innerHTML = '<span class="sm-status"><i></i><b></b></span><span class="sm-focus">Backend · Real-time systems · Security</span><span class="sm-time"></span>';
document.querySelector('.hero-copy')?.prepend(meta);
let fmt = null;
function tick() {
  const place = `${cfg.city || ''}${fmt ? ` ${fmt.format(new Date())}` : ''}`.trim();
  meta.querySelector('.sm-status b').textContent = cfg.status || '';
  meta.querySelector('.sm-status').hidden = !cfg.status;
  const zone = fmt && (cfg.tz || 'Asia/Kolkata') === 'Asia/Kolkata' ? ' IST' : '';
  meta.querySelector('.sm-time').textContent = place ? place + zone : '';
  if (!clock) return;
  const bits = [];
  if (place) bits.push(place);
  if (cfg.status) bits.push(cfg.status);
  clock.textContent = bits.join(' · ');
  clock.parentElement.hidden = !bits.length;
}
setInterval(tick, 20000);

function apply(site) {
  const s = (site && site.standard) || {};
  cfg = { status: 'Open to work', city: 'Bengaluru', tz: 'Asia/Kolkata', clock: true, ...s, show: { ...(s.show || {}) } };
  // look
  if (/^#[0-9a-f]{6}$/i.test(cfg.accent || '')) root.style.setProperty('--std-seal', cfg.accent); else root.style.removeProperty('--std-seal');
  const f = FONTS[cfg.font] || FONTS.geist;
  if (f !== FONTS.geist) { root.style.setProperty('--std-display', f.css); root.style.setProperty('--std-display-w', String(f.w)); }
  else { root.style.removeProperty('--std-display'); root.style.removeProperty('--std-display-w'); }
  // tone, live (the first paint already used it, in index.html)
  if (!/[?&]tone=/.test(location.search)) {
    window.TK_STD_TONE = cfg.tone === 'light' || cfg.tone === 'dark' ? cfg.tone : 'auto';
    if (root.dataset.world === 'standard') {
      const h = new Date().getHours();
      root.toggleAttribute('data-dark', window.TK_STD_TONE === 'auto' ? h >= 18 || h < 6 : window.TK_STD_TONE === 'dark');
    }
  }
  // sections and buttons that are switched off
  const hide = SECTIONS.filter((k) => cfg.show[k] === false);
  if (cfg.clock === false) hide.push('clock');
  if (cfg.shift === false) hide.push('shift');
  if (hide.length) root.dataset.stdHide = hide.join(' '); else delete root.dataset.stdHide;
  // the nav line
  try { fmt = cfg.clock === false ? null : new Intl.DateTimeFormat('en-GB', { timeZone: cfg.tz || 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }); }
  catch { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }); }
  tick();
}
if (window.TK_SITE) apply(window.TK_SITE);
addEventListener('tk:std', (e) => apply(e.detail));
addEventListener('tk:site', (e) => apply(e.detail));

// A draft preview from the Studio says so, and can be closed.
if (root.hasAttribute('data-preview')) {
  const bar = document.createElement('div');
  bar.className = 'std-preview';
  bar.innerHTML = '<span><b>Preview</b> · your unpublished draft from the Studio. Visitors don’t see this.</span><a href="./">Leave preview</a>';
  document.body.prepend(bar);
}

// The soft light that follows the pointer on project plates.
if (matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.project').forEach((p) => {
    const win = p.querySelector('.window');
    if (!win) return;
    p.addEventListener('pointermove', (e) => {
      if (root.dataset.world !== 'standard') return;
      const r = win.getBoundingClientRect();
      win.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      win.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    }, { passive: true });
  });
}

// The nav reads light on the dark hero and turns into the frosted bar once the hero has scrolled away.
const nav = document.querySelector('.nav');
const hero = document.getElementById('hero');
if (nav && hero) {
  const stage = () => nav.classList.toggle('on-stage', root.dataset.world === 'standard' && hero.getBoundingClientRect().bottom > nav.offsetHeight);
  addEventListener('scroll', stage, { passive: true });
  addEventListener('resize', stage);
  new MutationObserver(stage).observe(root, { attributes: true, attributeFilter: ['data-world'] });
  stage();
}

// Poelys orbit: spread the products over two rings, evenly, offset so neighbours never collide.
// Runs again when the Studio's content rebuilds the list (lib/content-live.js).
const orbit = document.querySelector('#poelys .worlds ul');
function placeOrbit() {
  if (!orbit) return;
  const lis = [...orbit.children];
  const inner = lis.filter((_, i) => i % 2 === 0), outer = lis.filter((_, i) => i % 2 === 1);
  [[inner, '1', -90], [outer, '2', -90 + 180 / Math.max(outer.length, 1)]].forEach(([ring, r, start]) => {
    ring.forEach((li, i) => { li.dataset.ring = r; li.style.setProperty('--a', `${start + (360 / ring.length) * i}deg`); });
  });
}
placeOrbit();
if (orbit) new MutationObserver(placeOrbit).observe(orbit, { childList: true });

// The hero numbers count up once, the first time Standard is shown (not with reduced motion).
function countUp() {
  if (root.dataset.world !== 'standard' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.hero .facts b').forEach((b) => {
    const m = /^([\d,.]+)(.*)$/.exec(b.textContent.trim());
    if (!m) return;
    const end = parseFloat(m[1].replace(/,/g, '')), comma = m[1].includes(','), dec = (m[1].split('.')[1] || '').length, tail = m[2];
    const fmt = (v) => (comma ? v.toLocaleString('en-US', { maximumFractionDigits: dec, minimumFractionDigits: dec }) : v.toFixed(dec)) + tail;
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; b.textContent = fmt(end * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
setTimeout(countUp, 500);
