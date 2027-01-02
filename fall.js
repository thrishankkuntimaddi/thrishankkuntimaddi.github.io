/* =========================================================
   The quick jump's fall: one continuous 3D drop through every
   universe, cut to its own music.

   Each universe is a real shaft with a length. The camera falls
   down the middle, speeding up to terminal velocity, and the
   shafts are exactly long enough that every break-through lands
   on a beat. Music and picture come from the same table (PLAN),
   so they cannot drift apart.

   Everything on screen is worked out from the time alone, so a
   slow frame never puts the picture behind the music.
   ========================================================= */
import * as THREE from 'three';
import { PROJECTS } from './tunes.js?v=24';

export const BPM = 138, SPB = 60 / BPM;      // seconds per beat
const END = 28, VOID = 27;                   // the music stops on 27; we hit the page on 28
const R = 12;                                // radius of a shaft
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- Speed: falling, with air resistance ---------- */
const speed = (b) => 15 + 62 * (1 - Math.exp(-b / 7));   // units per beat
const dist = (b) => 15 * b + 62 * (b + 7 * (Math.exp(-b / 7) - 1));

/* ---------- The order: big projects two beats, small ones one, every other universe half a beat ---------- */
function makePlan(projects, worlds, look) {
  const big = projects.filter((p) => p.win != null), small = projects.filter((p) => p.win == null);
  const used = new Set(projects.map((p) => p.world));
  // the rest run from the darkest to the lightest, so the quick part brightens steadily instead of flickering
  const rest = worlds.filter((w) => !used.has(w)).sort((a, b) => look(a).lum - look(b).lum);
  const list = [];
  big.forEach((p) => list.push({ ...p, beats: 8 / big.length, big: true }));
  small.forEach((p) => list.push({ ...p, beats: 8 / small.length }));
  const each = (VOID - 16) / (rest.length + 1);           // half a beat with 21 of them
  rest.forEach((w, i) => list.push({ world: w, ed: 'morning', beats: i ? each : each * 2, quick: true }));
  let b = 0;
  list.forEach((c) => { c.b0 = b; b += c.beats; c.b1 = b; });
  return list;
}

/* ---------- Each universe's own colours, read from its stylesheet ---------- */
function lookOf(world, ed = 'morning', dark = false) {
  const el = document.createElement('div');
  el.dataset.world = world; el.dataset.edition = ed; el.toggleAttribute('data-design', true); el.toggleAttribute('data-dark', dark);
  el.style.cssText = 'position:absolute;visibility:hidden'; document.body.append(el);
  const cs = getComputedStyle(el), cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const col = (name, fb) => { cv.fillStyle = fb; cv.fillStyle = cs.getPropertyValue(name).trim() || fb; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
  const o = { paper: col('--paper', '#fff'), tint: col('--tint', '#eee'), ink: col('--ink', '#111'), accent: col('--accent', '#ff7a59'), accent2: col('--accent-2', '#3b9bff'), font: cs.getPropertyValue('--display').trim() || 'sans-serif' };
  el.remove();
  const [r, g, b] = o.paper.match(/\d+/g).map(Number); o.lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  return o;
}

/* ---------- Walls. The 22 loop universes paint their own scene; the light ones get theirs here ---------- */
function paintWall(g, N, id, L, U) {
  g.fillStyle = L.paper; g.fillRect(0, 0, N, N);
  if (U?.[id]) { const S = {}; try { for (let k = 0; k < 3; k++) U[id].draw(g, N, N, 5 + k * 0.04, S, 1, [], 0.4); return; } catch { g.fillStyle = L.paper; g.fillRect(0, 0, N, N); } }
  const r = rng(id.length * 7919 + id.charCodeAt(0)), q = N / 16;
  g.strokeStyle = L.ink; g.lineJoin = 'round';
  const grid = (s, w, a) => { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= N; i += s) { g.moveTo(i, 0); g.lineTo(i, N); g.moveTo(0, i); g.lineTo(N, i); } g.stroke(); g.globalAlpha = 1; };
  if (id === 'pixel') for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = r(); g.fillStyle = v < 0.18 ? L.accent : v < 0.3 ? L.accent2 : (x + y) % 2 ? L.tint : L.paper; g.fillRect(x * q, y * q, q, q); }
  else if (id === 'sketch') { for (let i = 0; i < 260; i++) { const x = r() * N, y = r() * N, l = 30 + r() * 90; g.globalAlpha = 0.1 + r() * 0.4; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - l * 0.3, x + l, y - l * 0.7); g.stroke(); } g.globalAlpha = 1; }
  else if (id === 'blueprint') { g.fillStyle = '#123a7a'; g.fillRect(0, 0, N, N); g.strokeStyle = '#bcd8ff'; grid(q, 1, 0.35); grid(q * 4, 2.5, 0.7); g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(r() * N, r() * N, q * (1 + r() * 2), 0, 7); g.stroke(); } }
  else if (id === 'news') { g.fillStyle = L.ink; for (let c = 0; c < 4; c++) { const x = c * N / 4 + 10, w = N / 4 - 20; g.fillRect(x, 10, w, 26); g.fillRect(x, 44, w * 0.7, 26); g.globalAlpha = 0.55; for (let y = 90; y < N; y += 11) if (y < 180 + c * 40 || y > 300 + c * 40) g.fillRect(x, y, w * (0.8 + r() * 0.2), 4); else g.fillRect(x, y, w, 11); g.globalAlpha = 1; } }
  else if (id === 'manual') { g.lineWidth = 7; for (let i = 0; i < 9; i++) { const x = (i % 3) * N / 3 + 20, y = ((i / 3) | 0) * N / 3 + 20, w = N / 3 - 50; g.fillStyle = i % 4 === 1 ? '#ffd91a' : '#fff'; g.beginPath(); g.rect(x, y, w, w * 0.66); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + w / 2, y + w * 0.66); g.lineTo(x + w / 2, y + w * 0.9); g.moveTo(x + w * 0.25, y + w * 0.9); g.lineTo(x + w * 0.75, y + w * 0.9); g.stroke(); } }
  else if (id === 'liquid') for (let i = 0; i < 16; i++) { const x = r() * N, y = r() * N, s = 50 + r() * 130, gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, 0, x, y, s); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, `hsla(${190 + r() * 130},80%,74%,.5)`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
  else if (id === 'unslop' || id === 'unsloped') { if (id === 'unsloped') { g.fillStyle = '#7A1D1C'; g.fillRect(0, 0, N, N); g.strokeStyle = '#DDB866'; } else g.strokeStyle = L.accent; g.globalAlpha = 0.5; g.lineWidth = 2; for (let y = 0; y < N; y += q) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 4; for (const x of [60, 70]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); } }
  else { // Paper, Standard, Monolith Gloss and anything new: slabs and orbits in its own colours
    grid(q * 2, 1.5, 0.14);
    for (let i = 0; i < 8; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.strokeStyle = i % 2 ? L.accent : L.accent2; g.lineWidth = 3 + r() * 4; const x = r() * N, y = r() * N, s = 30 + r() * 90; g.beginPath(); g.ellipse(x, y, s, s * 0.45, r() * 3, 0, 7); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x + s * 0.6, y, 6 + r() * 12, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
}

/* ---------- A project's panel: its real screen, its name ---------- */
const SHOTS = { SentinelFlight: 'sentinelflight', WillAI: 'willai', 'Expense Tracker': 'expense-home', 'RC Crawlers': 'rc-crawlers', LearnViaNotes: 'learnvianotes', Interstellar: 'interstellar', YorMenu: 'yormenu' };
const image = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); setTimeout(() => ok(null), 2500); i.src = src; });
async function paintPanel(p, L) {
  const W = 1120, H = 760, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = SHOTS[p.name] ? await image(`assets/work/${SHOTS[p.name]}.webp`) : null, top = img ? 530 : 0;
  g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 26); g.fillStyle = L.paper; g.fill(); g.save(); g.clip();
  if (img) { const s = Math.max(W / img.width, top / img.height); g.drawImage(img, (W - img.width * s) / 2, img.height * s > top * 1.5 ? 0 : (top - img.height * s) / 2, img.width * s, img.height * s); g.fillStyle = L.paper; g.fillRect(0, top, W, H); }
  g.fillStyle = L.accent; g.fillRect(0, top || H - 26, W, img ? 8 : 26); g.restore();
  g.lineWidth = 6; g.strokeStyle = L.ink; g.stroke();
  g.fillStyle = L.ink; g.textBaseline = 'alphabetic';
  const fit = (t, px, w, weight) => { do { g.font = `${weight} ${px}px ${L.font}`; px -= 4; } while (g.measureText(t).width > w && px > 20); };
  fit(p.name, img ? 104 : 170, W - 100, 700); g.fillText(p.name, 50, img ? 648 : 370);
  g.globalAlpha = 0.8; g.font = `500 ${img ? 36 : 46}px Inter, system-ui, sans-serif`;
  let line = '', y = img ? 708 : 460;
  for (const w of p.line.split(' ')) { if (g.measureText(line + w).width > W - 100) { g.fillText(line, 50, y); line = ''; y += img ? 42 : 60; if (img) break; } line += `${w} `; }
  if (line && y < H - 20) g.fillText(line, 50, y);
  return c;
}

/* ---------- The music: written for this fall, in D minor, landing in D major ---------- */
export function playScore(ctx, plan, at) {
  const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(); out.gain.value = 0.5;
  comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.16; const lim = ctx.createWaveShaper(), trim = ctx.createGain(); trim.gain.value = 0.72; // rounds off peaks instead of distorting
  lim.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.36 * Math.tanh((a - 0.6) / 0.36)); });
  out.connect(comp).connect(trim).connect(lim).connect(ctx.destination);
  const buf = (sec, f) => { const b = ctx.createBuffer(2, ctx.sampleRate * sec, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * f(i / d.length); } return b; };
  const noiseB = buf(1.5, () => 1), hall = ctx.createConvolver(), wet = ctx.createGain(); hall.buffer = buf(3.6, (x) => (1 - x) ** 3); wet.gain.value = 0.42; hall.connect(wet).connect(comp);
  const T = (b) => at + b * SPB, hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const env = (t, peak, a, d, to = out, send = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s).connect(hall); } return g; };
  const osc = (type, f, t, len, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + len); return o; };
  const noise = (t, len, type, f, q, to) => { const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(); n.buffer = noiseB; n.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; n.connect(fl).connect(to); n.start(t, Math.random()); n.stop(t + len); return fl; };
  const kick = (b, v = 1) => { const t = T(b), o = osc('sine', 165, t, 0.4, env(t, 0.95 * v, 0.002, 0.3)); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); noise(t, 0.03, 'highpass', 2500, 0.5, env(t, 0.18 * v, 0.001, 0.015)); };
  const snare = (b, v = 1) => { const t = T(b); noise(t, 0.25, 'bandpass', 1900, 0.6, env(t, 0.5 * v, 0.001, 0.15, out, 0.3)); osc('triangle', 190, t, 0.15, env(t, 0.3 * v, 0.001, 0.09)).frequency.exponentialRampToValueAtTime(120, t + 0.1); };
  // the big voices: low brass, war drums, a choir singing "ah", and air sucked in before a hit
  const bite = ctx.createWaveShaper(); bite.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 3.2)); bite.connect(out); { const s = ctx.createGain(); s.gain.value = 0.55; bite.connect(s).connect(hall); }
  const brass = (b, notes, beats, v = 1) => { const t = T(b), len = beats * SPB, lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.Q.value = 1.5; lp.frequency.setValueAtTime(160, t); lp.frequency.exponentialRampToValueAtTime(700 + 1900 * v, t + 0.09); lp.frequency.exponentialRampToValueAtTime(190, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * v, t + 0.035); g.gain.setValueAtTime(0.2 * v, t + len * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + len); lp.connect(g).connect(bite); for (const n of notes) for (const d of [-13, 0, 12]) { const o = osc('sawtooth', hz(n) * 0.97, t, len + 0.02, lp, d); o.frequency.exponentialRampToValueAtTime(hz(n), t + 0.07); } };
  const drum = (b, v = 1) => { const t = T(b), o = osc('sine', 118, t, 0.8, env(t, 0.75 * v, 0.003, 0.6, out, 0.45)); o.frequency.exponentialRampToValueAtTime(46, t + 0.16); noise(t, 0.2, 'lowpass', 620, 0.8, env(t, 0.5 * v, 0.001, 0.11, out, 0.5)); };
  const choir = (b, notes, beats, v) => { const t = T(b), len = beats * SPB, g = ctx.createGain(), s = ctx.createGain(), lfo = ctx.createOscillator(), wob = ctx.createGain(); lfo.frequency.value = 5.2; wob.gain.value = 9; lfo.connect(wob); lfo.start(t); lfo.stop(t + len + 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.14); g.gain.setValueAtTime(v, t + len - 0.06); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.24); s.gain.value = 1.1; g.connect(out); g.connect(s).connect(hall); for (const [fq, q, a] of [[730, 5, 1], [1150, 7, 0.55], [2700, 9, 0.22]]) { const bp = ctx.createBiquadFilter(), ga = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; ga.gain.value = a; bp.connect(ga).connect(g); for (const n of notes) for (const d of [-8, 7]) wob.connect(osc('sawtooth', hz(n), t, len + 0.3, bp, d).detune); } };
  const gasp = (b, beats, v) => { const t = T(b - beats), len = beats * SPB, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len - 0.02); g.gain.linearRampToValueAtTime(0, t + len); g.connect(out); noise(t, len, 'bandpass', 500, 0.8, g).frequency.exponentialRampToValueAtTime(5200, t + len); };
  const hat = (b, v) => { const t = T(b); noise(t, 0.05, 'highpass', 8200, 0.7, env(t, v, 0.001, 0.03)); };
  // two beats a chord: Dm Bb F C | Dm Bb Gm A | Dm Bb F C | Gm A, then the silence
  const CH = [[38, 3], [34, 4], [41, 4], [36, 4], [38, 3], [34, 4], [31, 3], [33, 4], [38, 3], [34, 4], [41, 4], [36, 4], [31, 3], [33, 4]];
  const chord = (b) => CH[Math.min(CH.length - 1, Math.floor(b / 2))];
  for (let k = 0; k < CH.length; k++) { // strings, opening up as we speed up
    const [root, third] = CH[k], t = T(k * 2), len = (k === CH.length - 1 ? 1 : 2) * SPB, lp = ctx.createBiquadFilter(), g = ctx.createGain(), s = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(500 + k * 190, t); lp.frequency.linearRampToValueAtTime(900 + k * 260, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.06); g.gain.setValueAtTime(0.05, t + len - 0.05); g.gain.linearRampToValueAtTime(0.0001, t + len); s.gain.value = 0.7; lp.connect(g).connect(out); g.connect(s).connect(hall);
    for (const n of [root + 12, root + 19, root + 24 + third, root + 24]) for (const d of [-9, 8]) osc('sawtooth', hz(n), t, len + 0.02, lp, d);
  }
  for (let k = 0; k < CH.length; k++) { // the choir joins on the third big project, and climbs an octave after the drop
    const [root, third] = CH[k], b = k * 2, up = b >= 16 ? 12 : 0;
    if (b >= 4 && b !== 14) choir(b, [root + 24 + up, root + 24 + third + up, root + 31 + up], k === CH.length - 1 ? 1 : 2, 0.05 + 0.13 * smooth(4, 26, b));
    if (b < 8 || b === 16 || b === 20 || b === 24) brass(b, [root - (root > 36 ? 12 : 0), root, root + 7, root + 12], 2, b < 8 ? 0.8 : 1);
  }
  choir(14, [57, 61, 64], 2, 0.1);                         // one held chord while the drums drop out...
  brass(26, [33, 45, 52, 57], 1, 1); gasp(16, 2, 0.34);     // ...and a breath in, before everything comes back
  for (const b of [2, 4, 6]) gasp(b, 0.75, 0.16);
  for (let b = 0; b < VOID; b += 0.5) { if (b >= 14 && b < 16) continue; const q = b % 2; if (q === 0 || q === 0.5 || q === 1.5 || b >= 20) drum(b, (q === 0 ? 1 : 0.5) * (b < 8 ? 0.8 : 1)); }
  for (let b = 25; b < VOID; b += 0.25) drum(b, 0.3 + (b - 25) * 0.3);
  for (let s = 0; s < VOID * 4; s++) {
    const b = s / 4, [root, third] = chord(b), t = T(b), push = smooth(0, 24, b);
    if (s % 2 === 0 && !(b >= 14 && b < 16)) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(260 + push * 1500, t); lp.frequency.exponentialRampToValueAtTime(140, t + SPB * 0.45); lp.connect(env(t, 0.34, 0.004, SPB * 0.42)); osc('sawtooth', hz(root + (s % 8 === 6 ? 12 : 0)), t, SPB * 0.5, lp); osc('sine', hz(root - (root > 36 ? 12 : 0)), t, SPB * 0.5, lp); }
    // the lead: each project plays its own tune, pulled into the chord we are on
    const c = plan.find((x) => b >= x.b0 - 1e-6 && b < x.b1 - 1e-6), tune = PROJECTS[c?.name]?.n || [0, 7, 12, 15, 19, 24];
    const tones = [0, third, 7, 12, 12 + third, 19, 24, 24 + third], want = tune[s % tune.length], note = tones.reduce((m, x) => (Math.abs(x - want) < Math.abs(m - want) ? x : m));
    if (b >= 2) osc(b < 16 ? 'triangle' : 'square', hz(root + 24 + note + (b >= 20 ? 12 : 0)), t, 0.3, env(t, b < 16 ? 0.08 : 0.024 + push * 0.016, 0.003, 0.16, out, 0.5));
    if (b >= 8) hat(b, s % 4 === 2 ? 0.14 : 0.06);
    const still = b >= 14 && b < 16;                       // the breath before the drop: no drums, no bass
    { const o = [0, 0, third, 0, 7, 0, third, 0][s % 8]; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900 + push * 2400; lp.connect(env(t, (s % 4 ? 0.05 : 0.09) + push * 0.04, 0.004, 0.1, out, 0.3)); for (const d of [-7, 7]) osc('sawtooth', hz(root + 12 + o), t, 0.13, lp, d); } // bowed strings, digging in
    if (still) continue;
    if (s % 4 === 0 || (b >= 16 && s % 2 === 0)) kick(b, s % 4 ? 0.6 : 1);
    if (b < 24 ? s % 8 === 4 : true) snare(b, b < 24 ? 1 : 0.25 + (b - 24) * 0.24);
  }
  plan.forEach((c) => { const t = T(c.b0), v = c.big ? 1 : c.quick ? 0.3 : 0.6; noise(t, 0.6, 'highpass', 3600, 0.6, env(t, 0.24 * v, 0.001, 0.32, out, 0.5)); if (c.big) for (let i = 0; i < 9; i++) { const q = t + Math.random() * 0.5; osc('sine', 2400 + Math.random() * 5200, q, 0.3, env(q, 0.03, 0.001, 0.16, out, 0.6)); } });
  { const t = T(18), len = (VOID - 18) * SPB, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + len); g.gain.setValueAtTime(0, t + len + 0.01); g.connect(out); noise(t, len + 0.02, 'bandpass', 400, 1.6, g).frequency.exponentialRampToValueAtTime(7500, t + len); }
  // the held breath, then the ground
  { const t = T(VOID); osc('sine', hz(86), t, SPB * 1.1, env(t, 0.03, SPB * 0.7, SPB * 0.3, out, 1)); }
  { const t = T(END); for (const [fq, v] of [[130, 1], [62, 0.7]]) osc('sine', fq, t, 2.6, env(t, v, 0.003, 2.3)).frequency.exponentialRampToValueAtTime(27, t + 0.8); noise(t, 0.9, 'lowpass', 1100, 0.5, env(t, 0.95, 0.002, 0.6, out, 0.8)); noise(t, 1.5, 'highpass', 4200, 0.5, env(t, 0.26, 0.002, 1.4, out, 0.7)); }
  drum(END, 1); brass(END, [26, 38, 45, 50, 54], 5, 1); choir(END, [62, 66, 69, 74], 4.5, 0.2);
  for (const [n, a] of [[50, 0.2], [62, 0.16], [69.2, 0.08], [77.6, 0.05], [84.1, 0.03]]) osc('sine', hz(n), T(END), 4.4, env(T(END), a, 0.004, 4, out, 0.8)); // a great bell
  // loudness: starts held back, grows, sinks before the drop, and saves the most for the ground
  for (const [b, v] of [[0, 0.3], [7.9, 0.4], [14, 0.34], [15.95, 0.3], [16, 0.46], [26.9, 0.56], [27.9, 0.56], [28, 0.72]]) b ? out.gain.linearRampToValueAtTime(v, T(b)) : out.gain.setValueAtTime(v, T(0));
  return { stop(sec = 0.2) { const t = ctx.currentTime; for (const g of [out, wet]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + sec); } setTimeout(() => comp.disconnect(), sec * 1000 + 100); } };
}

/** Renders the score to a buffer. assets/fall.mp3 was made with this (it is too heavy to play live on a phone): after
    changing the music, or the number of universes, render it again. Without the file, the score is played live. */
export const renderScore = async (plan, small) => { try { const rate = small ? 32000 : 44100, off = new OfflineAudioContext(2, Math.ceil(rate * (END * SPB + 4.6)), rate); playScore(off, plan, 0); return await off.startRendering(); } catch { return null; } };
async function loadTrack() {
  try {
    const res = await fetch('assets/fall.mp3?v=1'); if (!res.ok) return null;
    const buf = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await res.arrayBuffer()), d = buf.getChannelData(0);
    let i = 0; while (i < d.length && Math.abs(d[i]) < 0.02) i++;   // mp3 decoders add a little silence: find the first hit, so the cuts stay on it
    return { buf, from: Math.max(0, i / buf.sampleRate - 0.001) };
  } catch { return null; }
}
function playTrack(ctx, track, at) {
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = track.buf; src.connect(g).connect(ctx.destination); src.start(at, track.from);
  return { stop(sec = 0.2) { const t = ctx.currentTime; g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + sec); src.stop(t + sec + 0.05); } };
}

/* ---------- The picture ---------- */
const POST = {
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D tex; uniform vec2 centre; uniform float blur, split, bright;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = v - centre; float r = length(d), j = h(gl_FragCoord.xy); vec3 c = vec3(0.);
      for (int i = 0; i < 9; i++) { float k = (float(i) + j) / 9.; vec2 p = v - d * k * blur * smoothstep(.05, .75, r); vec2 s = d * split * r;
        c += vec3(texture2D(tex, p + s).r, texture2D(tex, p).g, texture2D(tex, p - s).b); }
      c /= 9.; c *= bright * (1. - .5 * smoothstep(.45, .95, r)); gl_FragColor = vec4(c, 1.); }`,
};

/** Build everything ahead of time. Returns { plan, run(), dispose() }. */
export async function prepare({ projects, worlds, isDark, U, land, small = false }) {
  const loading = loadTrack(), looks = new Map(), look = (w, ed) => { const k = `${w}|${ed || ''}`; if (!looks.has(k)) looks.set(k, lookOf(w, ed || 'morning', isDark(w))); return looks.get(k); };
  const plan = makePlan(projects, worlds, look), rand = rng(4242), breathe = () => new Promise((r) => setTimeout(r, 0));
  const canvas = document.createElement('canvas'); canvas.className = 'fall-gl';
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false;   // colours go through untouched
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1, 0.1, 420), front = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(60, 1, 0.1, 300);
  scene.fog = new THREE.Fog('#000', 30, 330);
  scene.add(new THREE.AmbientLight('#fff', 1.4)); const sun = new THREE.DirectionalLight('#fff', 3.2); sun.position.set(0.5, 1, 0.8); scene.add(sun);
  const N = small ? 256 : 512, tex = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 4; return t; };
  const mats = [];
  for (const [i, c] of plan.entries()) {
    c.look = look(c.world, c.ed);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; paintWall(cv.getContext('2d'), N, c.world, c.look, U); c.tex = tex(cv);
    const z0 = dist(c.b0), z1 = dist(c.b1), L = z1 - z0, sides = { box: 4, brick: 4, pixel: 4, blueprint: 4, robots: 8, ice: 6, city: 4, monolith: 4, manual: 4 }[c.world] || 40, start = i ? 0 : 40;
    const geo = new THREE.CylinderGeometry(R, R, L + start, sides, 1, true); geo.rotateX(Math.PI / 2);
    const t = c.tex.clone(); t.repeat.set(sides === 4 ? 4 : 2, Math.max(0.5, (L + start) / (sides === 4 ? 17 : 36)));
    c.mat = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide }); mats.push(c.mat);
    c.tube = new THREE.Mesh(geo, c.mat); c.tube.position.z = -(z0 - start + (L + start) / 2); c.twist = rand() * 6.3; c.spin = (rand() - 0.5) * 0.5; scene.add(c.tube);
    c.z0 = z0; c.z1 = z1;
    if (i % 3 === 2) await breathe();
  }
  // where two universes meet: a broken wall with a hole torn through it, lit along the edge by what is behind
  plan.forEach((c, i) => {
    const next = plan[i + 1]; if (!next) return;
    const n = c.quick ? 18 : 26, hole = Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.2832 + (rand() - 0.5) * 0.12, r = R * (c.quick ? 0.74 : k % 2 ? 0.66 : 0.46) * (0.88 + rand() * 0.28); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
    const shape = new THREE.Shape(); shape.absarc(0, 0, R * 1.42, 0, 6.2832); shape.holes.push(new THREE.Path(hole));
    const g = new THREE.ShapeGeometry(shape, 24), uv = g.attributes.uv, ps = g.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, ps.getX(k) / R / 1.6 + 0.5, ps.getY(k) / R / 1.6 + 0.5);
    const wall = new THREE.Group(); wall.position.z = -c.z1;
    wall.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: c.tex, color: '#a9a9b4', side: THREE.DoubleSide })));
    for (const [w, a] of [[1.035, 0.95], [1.2, 0.26]]) { const v = [], ix = []; hole.forEach((p, k) => { v.push(p.x, p.y, 0.06, p.x * w, p.y * w, 0.06); const q = (k + 1) % n; ix.push(k * 2, q * 2, k * 2 + 1, q * 2, q * 2 + 1, k * 2 + 1); }); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); e.setIndex(ix); wall.add(new THREE.Mesh(e, new THREE.MeshBasicMaterial({ color: new THREE.Color(next.look.accent).lerp(new THREE.Color('#fff'), 0.35), transparent: true, opacity: a, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))); }
    c.wall = wall; scene.add(wall);
  });
  // the last stretch: pale, empty and quiet
  const pale = new THREE.Color(look(land.world, land.ed).paper), zV = dist(VOID), last = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 400, 40, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: pale, side: THREE.BackSide, fog: false })); last.position.z = -(zV + 200); scene.add(last);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R * 1.1, 40), last.material); cap.position.z = -(zV + 260); scene.add(cap);
  // glass thrown out at every break. Each piece knows when it was born, so its place follows from the time.
  const bits = []; plan.forEach((c, i) => { const k = c.big ? 34 : c.quick ? 9 : 22; for (let q = 0; q < k; q++) { const a = rand() * 6.2832, r = R * (0.25 + rand() * 0.5); bits.push({ b: c.b0, z: c.z0, x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(a) * (2 + rand() * 9), vy: Math.sin(a) * (2 + rand() * 9), vz: speed(c.b0) * (0.72 + rand() * 0.62), s: (c.big ? 0.5 : 0.35) + rand() * (c.big ? 1.2 : 0.7), rx: rand() * 9 - 4.5, ry: rand() * 9 - 4.5, col: i ? plan[i - 1].look.accent : '#fff' }); } });
  const glass = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshPhongMaterial({ color: '#fff', specular: '#fff', shininess: 90, flatShading: true, transparent: true, opacity: 0.72 }), bits.length); glass.frustumCulled = false;
  bits.forEach((s, i) => glass.setColorAt(i, new THREE.Color(s.col).lerp(new THREE.Color('#fff'), 0.6))); scene.add(glass);
  // air rushing past
  const air = Array.from({ length: small ? 70 : 150 }, () => { const a = rand() * 6.2832, r = 2.6 + rand() * 8; return [Math.cos(a) * r, Math.sin(a) * r, rand() * 110]; });
  const wind = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.025, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.4, depthWrite: false, fog: false }), air.length); wind.frustumCulled = false; scene.add(wind);
  for (const c of plan) if (c.name) { const t = new THREE.CanvasTexture(await paintPanel(c, c.look)); t.anisotropy = 8; c.panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 760 / 1120), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); c.panel.visible = false; front.add(c.panel); }
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: small ? 0 : 2 }), post = new THREE.ShaderMaterial({ ...POST, uniforms: { tex: { value: rt.texture }, centre: { value: new THREE.Vector2(0.5, 0.5) }, blur: { value: 0 }, split: { value: 0 }, bright: { value: 1 } }, depthTest: false });
  const quadS = new THREE.Scene(), quadC = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; quadS.add(quad);
  let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5); gl.setPixelRatio(d); gl.setSize(W, H, false); rt.setSize(W * d * 0.85, H * d * 0.85); cam.aspect = cam2.aspect = W / H; cam2.updateProjectionMatrix(); };
  size();
  for (const c of plan) gl.initTexture(c.mat.map); // on the graphics card before the fall, so nothing stutters in it
  await gl.compileAsync?.(scene, cam);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), fogC = new THREE.Color();
  const at = (b) => plan.find((c) => b < c.b1) || null;
  /** Draw the fall at beat b. Returns where things are, for Pip. */
  function draw(b) {
    const d = dist(b), sec = b * SPB, c = at(b), v = (speed(b) - 15) / 62, held = smooth(VOID - 0.1, VOID + 0.3, b), kick = Math.exp(-(mod(b, 1)) * 5) * (1 - held);
    let jolt = 0; for (const x of plan) if (b >= x.b0) jolt = Math.max(jolt, (x.big ? 1 : x.quick ? 0.25 : 0.6) * Math.exp(-(b - x.b0) * 5));
    const calm = 1 - held, sway = 1.7 * calm;
    cam.position.set(Math.sin(sec * 1.1) * sway + Math.sin(sec * 61) * jolt * 0.22, Math.cos(sec * 0.83) * sway + Math.cos(sec * 53) * jolt * 0.22, -d);
    cam.rotation.set(Math.sin(sec * 0.9) * 0.07 * calm, Math.cos(sec * 0.7) * 0.07 * calm, Math.sin(sec * 0.55) * 0.5 * calm + jolt * 0.06);
    cam.fov = 70 + v * 28 + kick * 3 - held * 18; cam.updateProjectionMatrix();
    for (const x of plan) { const near = x.z1 > d - 5 && x.z0 < d + 360; x.tube.visible = near; if (x.wall) { x.wall.visible = near && x.z1 > d; x.wall.rotation.z = x.twist + sec * x.spin; } if (near) { x.tube.rotation.z = x.twist + sec * x.spin; x.mat.color.setScalar(0.92 + kick * 0.16); } }
    fogC.set(c ? c.look.paper : pale).multiplyScalar(c ? 0.3 + 0.7 * smooth(20, VOID, b) : 1); scene.fog.color.lerp(fogC, 0.25); gl.setClearColor(scene.fog.color, 1);
    bits.forEach((s, i) => { const t = b - s.b; if (t < 0 || t > 3.2) { m.makeScale(0, 0, 0); } else { e.set(s.rx * t, s.ry * t, t); q.setFromEuler(e); p3.set(s.x + s.vx * t, s.y + s.vy * t, -(s.z + 2 + s.vz * t)); s3.set(s.s, s.s, s.s * 0.12); m.compose(p3, q, s3); } glass.setMatrixAt(i, m); }); glass.instanceMatrix.needsUpdate = true;
    const len = (1 + v * 9) * calm; q.identity(); air.forEach((a, i) => { m.compose(p3.set(a[0], a[1], -d - mod(a[2] - d * 1.25, 110)), q, s3.set(1, 1, len)); wind.setMatrixAt(i, m); }); wind.instanceMatrix.needsUpdate = true;
    post.uniforms.blur.value = (0.05 + v * 0.15 + jolt * 0.1) * calm; post.uniforms.split.value = (0.004 + jolt * 0.022) * calm; post.uniforms.bright.value = 1 + 0.06 * kick + held * 0.1;
    // the project's screen: swings up beside us, falls with us, then is torn away as we break through
    const wide = W / H > 1; let side = 0;
    for (const x of plan) if (x.panel) {
      const u = (b - x.b0) / x.beats, on = u > 0 && u < 1; x.panel.visible = on; if (!on) continue;
      const k = plan.indexOf(x) % 2 ? 1 : -1, come = 1 - (1 - clamp(u / 0.3)) ** 4, go = clamp((u - 0.8) / 0.2) ** 2.4, z = -12.5 - 90 * (1 - come) + 1.4 * u + 10.4 * go, hh = Math.tan(Math.PI / 6) * 12.5, hw = hh * W / H, w = wide ? Math.min(hw * 0.76, hh * 1.9) : hw * 1.5;
      side = k; x.panel.scale.setScalar(w); x.panel.position.set(wide ? k * hw * 0.4 + k * go * 3 : 0, (wide ? 0.4 : hh * 0.36) + Math.sin(sec * 2.3) * 0.22 + (wide ? 0 : go * 4), z);
      x.panel.rotation.set(Math.sin(sec * 1.7) * 0.05, -k * (wide ? 0.34 : 0.1) * (1 + go), k * (0.05 - 0.35 * (1 - come)) + Math.sin(sec * 1.3) * 0.03); x.panel.material.opacity = clamp(u * 9) * (1 - go * 0.6);
    }
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(null); gl.clear(); gl.render(quadS, quadC); gl.clearDepth(); gl.render(front, cam2);
    return { c, jolt, kick, held, side, v, sec };
  }

  function dispose() {
    for (const s of [scene, front, quadS]) s.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
    plan.forEach((c) => c.tex.dispose()); glass.dispose(); wind.dispose(); rt.dispose(); gl.dispose(); gl.forceContextLoss(); canvas.remove();
  }

  /** Fall. `host` is the full-screen layer, `pip` the tumbling guide, `onWorld` is told about every new universe. */
  async function run({ host, pip, ctx, onWorld, onLand }) {
    size(); draw(0); host.prepend(canvas); addEventListener('resize', size);
    for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); // on screen first, then the downbeat
    return new Promise((done) => {
      const begin = performance.now() + 60; let skip = 0, seen = null, landed = false;
      const music = ctx ? (track ? playTrack(ctx, track, ctx.currentTime + 0.06) : playScore(ctx, plan, ctx.currentTime + 0.06)) : null, late = ctx ? Math.min(0.2, ctx.outputLatency || 0) : 0;
      const beatNow = () => (performance.now() - begin) / 1000 / SPB - late / SPB + skip;
      const quit = (ev) => { if (ev.type === 'keydown' && ev.key !== 'Escape') return; const b = beatNow(); if (b > 1 && b < VOID - 0.5) { skip += VOID + 0.3 - b; music?.stop(0.25); } };
      host.addEventListener('click', quit); addEventListener('keydown', quit);
      // the last hole opens onto the real page
      const teeth = Array.from({ length: 22 }, (_, k) => [(k / 22) * 6.2832 + (rand() - 0.5) * 0.14, (k % 2 ? 1 : 0.72) * (0.88 + rand() * 0.24)]);
      const open = (x) => { const s = Math.hypot(W, H) * 0.95 * x; host.style.clipPath = `path(evenodd,"M-9 -9H${W + 9}V${H + 9}H-9Z M${teeth.map(([a, r]) => `${(W / 2 + Math.cos(a) * r * s).toFixed(1)} ${(H / 2 + Math.sin(a) * r * s).toFixed(1)}`).join('L')}Z")`; };
      let raf = 0;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        const b = Math.max(0, beatNow()), s = draw(Math.min(b, END + 1));
        if (s.c !== seen) { seen = s.c; onWorld?.(s.c); }
        // Pip has weight: thrown by every break, turning slowly in between, steady in the silence
        const wide = W > 760, x = (wide ? (s.side ? -s.side * 0.23 : Math.sin(s.sec * 1.9) * 0.13) : Math.sin(s.sec * 1.7) * 0.12) * W * (1 - s.held), y = ((wide ? 0.02 : 0.22) + Math.sin(s.sec * 2.7) * 0.035) * H * (1 - s.held) - s.jolt * 26;
        run.x = (run.x ?? x) + (x - (run.x ?? x)) * 0.1; run.y = (run.y ?? y) + (y - (run.y ?? y)) * 0.16;
        const turn = b * 46 + Math.sin(b * 1.2) * 55, settle = Math.round(turn / 360) * 360;
        pip.style.transform = `translate(${run.x.toFixed(1)}px,${run.y.toFixed(1)}px) perspective(700px) rotateX(${(Math.sin(s.sec * 2.1) * 24 * (1 - s.held)).toFixed(1)}deg) rotateY(${(Math.cos(s.sec * 1.6) * 30 * (1 - s.held)).toFixed(1)}deg) rotate(${(turn + (settle - turn) * s.held).toFixed(1)}deg) scale(${(1 + s.kick * 0.06 + s.jolt * 0.12).toFixed(3)})`;
        if (b >= END - 0.06) { const o = clamp((b - END + 0.06) / 1.15); open(o < 1 ? 1 - (1 - o) ** 2.6 : 1.5); pip.style.opacity = String(1 - clamp(o * 2.2)); if (!landed) { landed = true; onLand?.(); } if (o >= 1) { cancelAnimationFrame(raf); host.removeEventListener('click', quit); removeEventListener('keydown', quit); removeEventListener('resize', size); host.style.clipPath = ''; pip.style.transform = pip.style.opacity = ''; run.x = run.y = undefined; dispose(); done(); } }
      };
      frame();
    });
  }
  // one hidden frame in every stretch, so nothing is loaded or compiled once the music is running
  for (const c of plan) if (c.panel) gl.initTexture(c.panel.material.map);
  for (const b of [0.9, 5, 11.5, 18, 23, 26.9, 27.6]) { draw(b); await breathe(); }
  gl.getContext().finish();
  const track = await loading;
  return { plan, canvas, draw, run, dispose, size };
}
