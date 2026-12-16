const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const B = document.body, I = IMAN_DATA;
const C = { blue: '#3F8FC0', purple: '#7F56C8', coral: '#D0603F', green: '#4C9150', amber: '#B8741A' };

/* ---------- state: kept for this tab only, so a refresh mid-programme loses nothing ---------- */
const KEY = 'impian-saya-v1';
let S = { view: 'home', slot: 0, page: 1, iman: false, mute: false, main: false, notes: null };
let T = { total: SLOTS[0].min * 6e4, left: SLOTS[0].min * 6e4, endAt: null, ring: false };
let U = { stars: {} };
try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o) { S = { ...S, ...o.S }; T = { ...T, ...o.T }; U = { ...U, ...o.U }; } } catch {}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ S, T, U })); } catch {} };
const mine = p => U[p] ??= {};
let back = S.view === 'timer' ? 'session' : S.view, sel = null, ink = '#1F3F57';

/* ---------- drawings ---------- */
const STAR = 'M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z';
const svg = (inner, box = '0 0 100 100', cls = '') => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`;
const line = (d, w = 2.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const solid = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  play: solid('M7 4.500v15a1.500 1.500 0 0 0 2.300 1.300l11.500-7.500a1.500 1.500 0 0 0 0-2.600L9.300 3.200A1.500 1.500 0 0 0 7 4.500z'),
  pause: solid('M6 4h4.500v16H6zM13.500 4H18v16h-4.500z'), stop: solid('M5 5h14v14H5z'),
  reset: line('M4 12a8 8 0 1 0 2.600-5.900M4 4v5h5'), left: line('M15 5l-7 7 7 7', 3.2), right: line('M9 5l7 7-7 7', 3.2), x: line('M6 6l12 12M18 6L6 18', 3.2),
  big: line('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), book: line('M12 6c-2-1.600-5-2-8-2v14c3 0 6 .4 8 2 2-1.600 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14'),
  note: line('M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 17h4'), on: line('M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', 2.4), off: line('M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l4.500 5M21.500 9.500l-4.500 5', 2.4),
  tick: line('M5 12.500l4.500 4.500L19 7.500', 4)
};
const HEAD = {
  sun: svg('<circle cx="50" cy="50" r="20" fill="#fff"/><g stroke="#fff" stroke-width="7" stroke-linecap="round">' + [...Array(8)].map((_, i) => `<path d="M50 20V8" transform="rotate(${i * 45} 50 50)"/>`).join('') + '</g>', undefined, 'ic'),
  heart: svg('<path fill="#fff" d="M50 88C18 64 10 48 10 34a21 21 0 0 1 40-9 21 21 0 0 1 40 9c0 14-8 30-40 54z"/>', undefined, 'ic'),
  star: svg(`<path fill="#fff" d="${STAR}"/>`, undefined, 'ic'),
  pen: svg('<path fill="#fff" d="M30 62L72 14l18 16-42 48z"/><path fill="#F9D45C" d="M30 62l18 16-30 10z"/>', undefined, 'ic'),
  chat: svg('<path fill="#fff" opacity=".7" d="M50 44h42v30H84v16L68 74H50z"/><path fill="#fff" d="M8 12h58v42H34L18 70V54H8z"/>', undefined, 'ic'),
  card: svg('<rect x="8" y="18" width="84" height="64" rx="12" fill="#fff"/><path stroke="#D0603F" stroke-width="7" stroke-linecap="round" d="M22 36h40M22 50h54M22 64h30"/>', undefined, 'ic'),
  feet: ''
};
const foot = (c, x, y, o = 1) => `<g fill="${c}" opacity="${o}" transform="translate(${x} ${y})"><ellipse cx="14" cy="28" rx="12" ry="17"/><circle cx="2" cy="8" r="4.500"/><circle cx="12" cy="4" r="5"/><circle cx="22" cy="5" r="4.500"/><circle cx="30" cy="10" r="4"/></g>`;
const feet = c => svg(foot(c, 8, 42) + foot(c, 52, 8, .6));
HEAD.feet = feet('#fff').replace('class=""', 'class="ic"');

const HEADP = '<path fill="#3A2A22" d="M24 30C22 4 78 2 78 32l-4 6-8-12c-12 4-28 4-36-2l-2 14z"/>';
const eyes = '<g class="blink"><circle cx="42" cy="43" r="3.400" fill="#2B211C"/><circle cx="60" cy="43" r="3.400" fill="#2B211C"/></g>';
const face = `<circle cx="51" cy="40" r="25" fill="#B8835C"/><circle cx="26" cy="42" r="5" fill="#B8835C"/><circle cx="76" cy="42" r="5" fill="#B8835C"/>${eyes}<path d="M42 52q9 9 18 0" fill="none" stroke="#2B211C" stroke-width="3" stroke-linecap="round"/><circle cx="35" cy="51" r="4" fill="#D97B5B" opacity=".6"/><circle cx="67" cy="51" r="4" fill="#D97B5B" opacity=".6"/>${HEADP}`;
const AVA = svg(`<path fill="#3F7F78" d="M20 104V84c0-14 12-20 31-20s31 6 31 20v20z"/>${face}`);
const cat = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="tail" d="M64 60q22-6 14-34" fill="none" stroke="#EE9A3D" stroke-width="9" stroke-linecap="round"/><ellipse cx="42" cy="62" rx="27" ry="20" fill="#EE9A3D"/><path d="M40 43v10M50 43v10M60 47v8" stroke="#C9742A" stroke-width="4" stroke-linecap="round"/><path fill="#EE9A3D" d="M2 10l12 9a26 26 0 0 1 14 0l12-9v20a20 18 0 0 1-38 0z"/><g class="blink"><circle cx="14" cy="30" r="3" fill="#2B211C"/><circle cx="28" cy="30" r="3" fill="#2B211C"/></g><path d="M18 36h6l-3 3z" fill="#B44E35"/><path d="M15 41q3 3 6 0 3 3 6 0" fill="none" stroke="#2B211C" stroke-width="2" stroke-linecap="round"/><path d="M26 76v6M36 80v4M50 80v4M60 76v6" stroke="#C9742A" stroke-width="8" stroke-linecap="round"/></g>`;
const boy = `<g><path d="M41 128v32M61 128v32" stroke="#2F4A66" stroke-width="15" stroke-linecap="round"/><path d="M36 164h10M58 164h10" stroke="#7A3B2A" stroke-width="10" stroke-linecap="round"/><path d="M28 92l-10 30" stroke="#B8835C" stroke-width="10" stroke-linecap="round"/><g class="wave"><path d="M74 94l22-24" stroke="#B8835C" stroke-width="10" stroke-linecap="round"/></g><path fill="#3F7F78" d="M26 132V88c0-14 10-22 25-22s25 8 25 22v44z"/>${face}</g>`;
const WALKERS = svg(`<g class="bob">${boy}</g>${cat(104, 82)}`, '0 0 190 170');
const VET = `<svg viewBox="0 0 420 300" class="pic" role="img" aria-label="Iman sebagai doktor haiwan bersama kucing"><circle cx="210" cy="150" r="140" fill="#FBDFA6"/><g transform="translate(95 48) scale(1.25)">${boy}<path fill="#fff" d="M24 132V90c0-12 8-20 18-23l9 22 9-22c10 3 18 11 18 23v42z"/><path d="M40 74q0 30 11 30t11-30" fill="none" stroke="#4A6072" stroke-width="4"/><circle cx="51" cy="106" r="6" fill="#D0603F"/></g><g>${cat(238, 138, 1.35)}</g><path fill="#D0603F" d="M330 70c-18-13-22-20-22-28a11 11 0 0 1 22-4 11 11 0 0 1 22 4c0 8-4 15-22 28z" class="aPulse"/></svg>`;
const hills = cls => svg(`<path class="h1" fill="#8DCB75" d="M0 150C300 10 560 50 860 130s520 70 740-50v340H0z"/><path class="h2" fill="#66AE60" d="M0 250c360-90 660-110 980-30 250 60 440 50 620 0v200H0z"/><path fill="#FBE5B4" d="M820 420c10-90 130-120 110-190-6-22 40-24 52-14 20 60-70 110-60 204z"/>`, '0 0 1600 420', cls).replace('viewBox', 'preserveAspectRatio="none" viewBox');

/* small moving picture for each session */
const ART = {
  list: '<rect x="26" y="16" width="68" height="90" rx="10" fill="#F9D45C"/><rect x="34" y="28" width="52" height="70" rx="5" fill="#fff"/><rect x="44" y="8" width="32" height="18" rx="8" fill="#1F3F57"/><g stroke="#4C9150" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M41 46l4 4 8-8M41 66l4 4 8-8M41 86l4 4 8-8" class="aPulse"/><path stroke="#C9D3E6" d="M60 46h18M60 66h18M60 86h18"/></g>',
  box: '<g class="aUp"><path fill="#D0603F" d="M42 14h18v26H42z"/><circle cx="76" cy="26" r="12" fill="#7F56C8"/></g><path fill="#E3A63E" d="M16 48h88v58H16z"/><path fill="#F9D45C" d="M8 42h104v16H8z"/><rect x="50" y="58" width="20" height="16" fill="#fff"/>',
  tag: '<g class="aSwing"><path d="M60 4v26" stroke="#7F56C8" stroke-width="6"/><rect x="16" y="28" width="88" height="66" rx="12" fill="#3F8FC0"/><rect x="24" y="48" width="72" height="36" rx="6" fill="#fff"/><path d="M34 68q8-12 14 0t14 0 14 0 10-4" stroke="#1F3F57" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="38" r="5" fill="#fff"/></g>',
  bowl: '<g class="aUp" stroke="#B9C6D8" stroke-width="5" fill="none" stroke-linecap="round"><path d="M44 36q-8-9 0-18M62 36q-8-9 0-18M80 36q-8-9 0-18"/></g><path d="M22 56q10-18 20-6t18-2 18 2 20 6z" fill="#F0B84B"/><path fill="#D0603F" d="M12 56h96c0 30-18 46-48 46S12 86 12 56z"/><path fill="#A9452A" d="M40 100h40v8H40z"/>',
  mic: '<g class="aPulse"><rect x="42" y="12" width="36" height="56" rx="18" fill="#7F56C8"/><path d="M46 30h28M46 42h28" stroke="#fff" stroke-width="4"/></g><path d="M30 50c0 40 60 40 60 0M60 82v24M42 108h36" fill="none" stroke="#1F3F57" stroke-width="7" stroke-linecap="round"/>',
  clap: `<g class="aL"><path fill="#B8835C" d="M22 104V58c0-8 10-8 10 0V34c0-8 10-8 10 0v-6c0-8 10-8 10 0v76z"/><path fill="#3F7F78" d="M18 92h38v18H18z"/></g><g class="aR"><path fill="#E0AE86" d="M98 104V58c0-8-10-8-10 0V34c0-8-10-8-10 0v-6c0-8-10-8-10 0v76z"/><path fill="#D0603F" d="M64 92h38v18H64z"/></g><path class="aPulse" d="M60 4v12M38 8l6 11M82 8l-6 11" stroke="#F0B32E" stroke-width="5" stroke-linecap="round"/>`,
  poster: `<rect x="12" y="12" width="96" height="96" rx="10" fill="#3F8FC0"/><rect x="20" y="20" width="80" height="80" rx="5" fill="#fff"/><g class="aPulse"><path fill="#F9D45C" transform="translate(38 36) scale(.46)" d="${STAR}"/></g><rect x="26" y="26" width="18" height="18" rx="4" fill="#D0603F"/><circle cx="86" cy="36" r="9" fill="#7F56C8"/><circle cx="35" cy="84" r="9" fill="#4C9150"/><rect x="77" y="76" width="18" height="18" rx="4" fill="#E3A63E"/>`,
  heart: '<g class="aPulse"><path fill="#D0603F" d="M60 106C20 76 12 56 12 40a24 24 0 0 1 48-8 24 24 0 0 1 48 8c0 16-8 36-48 66z"/><path d="M28 42c0-8 5-13 11-14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></g>',
  cup: '<path d="M60 6v34l20-28" fill="none" stroke="#D0603F" stroke-width="6" stroke-linecap="round"/><path fill="#E4F1FA" d="M24 34h72l-9 74H33z"/><path class="aPulse" fill="#58AEDC" d="M28 56q16-8 32 0t32 0l-6 48H34z"/>',
  chat: '<g class="aPulse"><path fill="#D0603F" d="M8 14h68v46H40L24 76V60H8z"/><path d="M22 30h40M22 43h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g><path fill="#3F8FC0" d="M48 70h62v32h-8v12L88 102H48z"/><g fill="#fff"><circle cx="66" cy="86" r="4"/><circle cx="79" cy="86" r="4"/><circle cx="92" cy="86" r="4"/></g>',
  steps: `<path fill="#3F8FC0" d="M8 86h26v22H8z"/><path fill="#7F56C8" d="M34 68h26v40H34z"/><path fill="#D0603F" d="M60 50h26v58H60z"/><path fill="#E3A63E" d="M86 34h26v74H86z"/><path class="aPulse" fill="#F0B32E" transform="translate(82 2) scale(.32)" d="${STAR}"/>`,
  card: '<g class="aSwing"><rect x="18" y="20" width="84" height="84" rx="12" fill="#FFF3D6" stroke="#D0603F" stroke-width="6"/><path d="M32 54h56M32 70h56M32 86h32" stroke="#C9A765" stroke-width="5" stroke-linecap="round"/><path d="M32 38h34" stroke="#D0603F" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="16" r="8" fill="#7F56C8"/></g>',
  star: `<path class="aPulse" fill="#F5C53B" transform="translate(5 5) scale(1.1)" d="${STAR}"/>`,
  camera: '<rect x="8" y="34" width="104" height="68" rx="14" fill="#1F3F57"/><path fill="#1F3F57" d="M40 34l8-14h24l8 14z"/><circle cx="60" cy="68" r="25" fill="#fff"/><circle class="aPulse" cx="60" cy="68" r="17" fill="#58AEDC"/><circle cx="95" cy="48" r="5" fill="#F9D45C"/>',
  gift: '<path fill="#7F56C8" d="M18 56h84v50H18z"/><path fill="#9B77DB" d="M10 40h100v20H10z"/><path fill="#F9D45C" d="M52 40h16v66H52z"/><g class="aPulse" fill="none" stroke="#F0B32E" stroke-width="8"><path d="M60 38c-30 0-30-28-12-26 8 1 12 12 12 26zM60 38c30 0 30-28 12-26-8 1-12 12-12 26z"/></g>',
  bell: '<g class="aSwing"><circle cx="60" cy="14" r="8" fill="#B8741A"/><path fill="#F0B32E" d="M24 88c10-10 8-24 10-40 4-34 48-34 52 0 2 16 0 30 10 40z"/><circle cx="60" cy="96" r="10" fill="#B8741A"/></g>'
};
const ARTOF = ' list box tag bowl mic mic clap mic poster poster box poster heart camera mic clap cup mic chat chat steps card card list bell mic clap star gift camera bowl'.split(' ');

/* ---------- world ---------- */
const cloud = '<path fill="#fff" d="M60 100a34 34 0 0 1 4-68 56 56 0 0 1 102-6 42 42 0 0 1 60 34 22 22 0 0 1-6 40z"/>';
$('#world').innerHTML = `<div class="sky day"></div><div class="sky dusk"></div><div class="sky night"></div>` +
  [['', 130], ['b', 330], ['c', 60]].map(([c, y]) => svg(cloud, '0 0 270 110', 'cloud ' + c).replace('<svg', `<svg style="top:${y}px"`)).join('') +
  [[760, 90, 84, '#F58CA5'], [930, 500, 62, '#A07AEA'], [60, 60, 54, '#FBC93A'], [1490, 480, 88, '#FBC93A'], [800, 560, 44, '#F58CA5'], [1450, 70, 60, '#A07AEA']].map(([x, y, w, c]) => `<div class="star" style="left:${x}px;top:${y}px;width:${w}px">${svg(`<path fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round" d="${STAR}"/>`)}</div>`).join('') +
  hills('').replace('<svg', '<svg id="hills"');
$('#sun').innerHTML = svg(`<g id="rays">${[...Array(24)].map((_, i) => `<rect x="${i % 2 ? 253 : 251}" y="${i % 2 ? 18 : 2}" width="${i % 2 ? 14 : 18}" height="${i % 2 ? 30 : 46}" rx="9" style="rotate:${i * 15}deg"/>`).join('')}</g><circle id="disc" cx="260" cy="260" r="196"/><g id="face" fill="none" stroke="#1F3F57" stroke-width="13" stroke-linecap="round"><path d="M186 240q16-20 32 0M302 240q16-20 32 0M206 296q54 58 108 0"/><g fill="#F59A4A" stroke="none" opacity=".7"><circle cx="164" cy="290" r="21"/><circle cx="356" cy="290" r="21"/></g></g>`, '0 0 520 520') + '<span id="digits"><b></b><small></small></span>';
$('#walkers').innerHTML = WALKERS;

/* ---------- sound ---------- */
let ac;
const audio = () => { ac ??= window.AudioContext || window.webkitAudioContext ? new (window.AudioContext || window.webkitAudioContext)() : null; if (ac?.state === 'suspended') ac.resume(); return ac; };
function tone(f, at, len, vol, type = 'sine') {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .02);
}
const SND = { tap: [[520, 0]], pop: [[440, 0], [660, .06]], star: [[784, 0], [988, .08], [1319, .16]], page: [[330, 0], [392, .05]], win: [[523, 0], [659, .12], [784, .24], [1047, .36], [1319, .5]], tick: [[880, 0]] };
const play = n => { if (!S.mute) SND[n].forEach(([f, t]) => tone(f, t, .22, .09, 'triangle')); };
function bell() { for (const [off, n] of [[.02, 9], [.84, 10]]) for (let s = 0; s < n; s++) [1567.98, 2349.32, 3135.96, 4186.01, 5274].forEach((f, i) => tone(f, off + s * .068, .36, .22 / (i + 1), i % 2 ? 'triangle' : 'sine')); }

/* ---------- confetti ---------- */
const fx = $('#fx'), g2 = fx.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let bits = [], raf = 0;
function burst(n, x, y, spread = 1) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (3 + Math.random() * 9) * spread; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6, w: 10 + Math.random() * 12, c: ['#F9D45C', '#D0603F', '#7F56C8', '#3F8FC0', '#4C9150', '#F58CA5'][i % 6], s: i % 3 === 0, life: 110 }); }
  if (!raf) raf = requestAnimationFrame(fly);
}
const starPath = new Path2D(STAR);
function fly() {
  g2.clearRect(0, 0, 1600, 900);
  bits = bits.filter(b => b.life-- > 0 && b.y < 950);
  for (const b of bits) {
    b.vy += .32; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += .1;
    g2.save(); g2.globalAlpha = Math.min(1, b.life / 25); g2.translate(b.x, b.y); g2.rotate(b.r); g2.fillStyle = b.c;
    if (b.s) { g2.scale(b.w / 45, b.w / 45); g2.translate(-50, -50); g2.fill(starPath); } else g2.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2);
    g2.restore();
  }
  raf = bits.length ? requestAnimationFrame(fly) : 0;
}
const burstAt = (el, n, s) => { if (!el) return; const r = el.getBoundingClientRect(), f = fx.getBoundingClientRect(); burst(n, (r.left + r.width / 2 - f.left) / f.width * 1600, (r.top + r.height / 2 - f.top) / f.height * 900, s); };

/* ---------- timer: runs against the real clock, so it never drifts ---------- */
let ringer = 0, lastSec = -1;
const fmt = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const ctl = full => `${full ? `<button class="round" data-act="prev" aria-label="Slot sebelumnya">${ICON.left}</button>` : ''}
  <button class="round" data-act="add" data-n="-1" aria-label="Kurang 1 minit">−1</button>
  <button class="round" data-act="reset" aria-label="Set semula pemasa">${ICON.reset}</button>
  <button class="round play" data-act="toggle"></button>
  <button class="round" data-act="${full ? 'bell' : 'big'}" aria-label="${full ? 'Uji loceng' : 'Buka pemasa besar'}">${full ? $('#bar [data-act=bell]').innerHTML : ICON.big}</button>
  <button class="round" data-act="add" data-n="1" aria-label="Tambah 1 minit">+1</button>
  ${full ? `<button class="round" data-act="next" aria-label="Slot seterusnya">${ICON.right}</button>` : ''}`;
function paintTimer() {
  const run = !!T.endAt, pct = T.total ? T.left / T.total : 0, sec = Math.ceil(T.left / 1000);
  B.classList.toggle('run', run); B.classList.toggle('ring', T.ring);
  B.classList.toggle('warn', !T.ring && sec > 0 && sec <= 60 && (run || T.left < T.total));
  B.classList.toggle('last', run && sec <= 10);
  const txt = T.ring ? 'Tamat!' : fmt(T.left);
  $('#digits b').textContent = txt; $('#digits small').textContent = T.ring ? 'Masa tamat' : run ? 'masa berjalan' : T.left < T.total ? 'dijeda' : `${SLOTS[S.slot].min} minit`;
  $$('#rays rect').forEach((r, i) => r.classList.toggle('off', i < 24 - Math.ceil(pct * 24)));
  $('#pill b').textContent = T.ring ? '00:00' : txt; $('#pill span').textContent = SLOTS[S.slot].title; $('#pill i').style.setProperty('--left', pct);
  const ic = T.ring ? 'stop' : run ? 'pause' : 'play', lab = { stop: 'Hentikan loceng', pause: 'Jeda', play: 'Mula pemasa' }[ic];
  $$('[data-act=toggle]').forEach(b => { if (b.dataset.ic !== ic) { b.dataset.ic = ic; b.innerHTML = ICON[ic]; b.title = lab; b.setAttribute('aria-label', lab); } });
}
function hush() { clearInterval(ringer); T.ring = false; }
function alarm() {
  T.endAt = null; T.left = 0; T.ring = true; bell(); let n = 0; clearInterval(ringer);
  ringer = setInterval(() => { if (++n >= 3 || !T.ring) return clearInterval(ringer); bell(); }, 2200);
  burst(120, 800, 360, 1.5); save();
}
function tick() {
  if (!T.endAt) return;
  T.left = Math.max(0, T.endAt - Date.now());
  const s = Math.ceil(T.left / 1000);
  if (s !== lastSec) { lastSec = s; if (s > 0 && s <= 5) play('tick'); if (!s) alarm(); paintTimer(); }
}
setInterval(tick, 150);
document.addEventListener('visibilitychange', tick);
function toggle() {
  audio();
  if (T.ring) { hush(); T.left = T.total; }
  else if (T.endAt) { T.left = Math.max(0, T.endAt - Date.now()); T.endAt = null; }
  else { if (T.left <= 0) T.left = T.total; T.endAt = Date.now() + T.left; lastSec = -1; }
  paintTimer(); save();
}
function reset() { hush(); T.total = T.left = SLOTS[S.slot].min * 6e4; T.endAt = null; paintTimer(); save(); }
function add(min) {
  if (T.ring) hush();
  T.left = Math.max(0, (T.endAt ? T.endAt - Date.now() : T.left) + min * 6e4);
  if (T.endAt) T.endAt = Date.now() + T.left;
  T.total = Math.max(T.total, T.left); lastSec = -1; paintTimer(); tick(); save();
}

/* ---------- moving between sessions ---------- */
let toastT = 0, undo = null;
function toast(msg, label, fn) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span><button data-act="undo">${esc(label)}</button>`; t.hidden = false; undo = fn; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 9000); }
function pick(i) {
  if (i === S.slot) return;
  const was = { slot: S.slot, T: { ...T } }, busy = T.endAt || (T.left < T.total && !T.ring);
  S.slot = i; S.notes = null; reset(); drawSession(true); drawMap(); play('tap'); $('#toast').hidden = true;
  if (busy) toast(`Pemasa Slot ${was.slot + 1} belum tamat.`, `Kembali ke Slot ${was.slot + 1}`, () => {
    S.slot = was.slot; S.notes = null; T = was.T; if (T.endAt) T.left = Math.max(0, T.endAt - Date.now()); lastSec = -1; drawSession(true); drawMap(); paintTimer(); tick(); save();
  });
}
function step(d) {
  const ok = SLOTS.map((s, i) => i).filter(i => !S.main || SLOTS[i].mainStage);
  const n = d > 0 ? ok.find(i => i > S.slot) ?? ok[0] : ok.findLast(i => i < S.slot) ?? ok.at(-1);
  pick(n);
}
const stone = i => [120 + i * 45.3, 826 + Math.sin(i * .62) * 13];
function placeWalkers() {
  const [x, y] = S.view === 'home' ? [735, 800] : stone(S.slot), w = $('#walkers'), k = S.view === 'home' ? 1.25 : .8;
  const pos = `translate(${x - 95}px, ${y - 168 - 10}px) scale(${k})`; w.style.transformOrigin = '50% 100%';
  if (w.style.transform !== pos) { w.style.transform = pos; w.classList.add('go'); clearTimeout(w._t); w._t = setTimeout(() => w.classList.remove('go'), 1500); }
}
function prompt(t) {
  const m = [...t.matchAll(/(\d)\) (.*?)(?= · \d\)|(?<=[.!?]) (?=[A-Z][^)]*$)|(?= \d\) )|$)/g)];
  if (m.length < 2) return `<p>${esc(t)}</p>`;
  const head = t.slice(0, m[0].index).trim(), tail = t.slice(m.at(-1).index + m.at(-1)[0].length).trim();
  return `<div>${head ? `<p>${esc(head)}</p>` : ''}<ol>${m.map(a => `<li><i>${a[1]}</i><span>${esc(a[2].trim())}</span></li>`).join('')}</ol>${tail ? `<p>${esc(tail)}</p>` : ''}</div>`;
}
function drawSession(anim) {
  const s = SLOTS[S.slot], notes = S.notes ?? !s.mainStage;
  $('#session').innerHTML = `<div id="say" class="${anim ? 'in' : ''}" style="--c:${s.color === '#F0A21A' ? C.amber : s.color}">
    <div class="when"><b>Slot ${s.id}</b><span>${s.time}</span><span>${esc(s.team)}</span></div>
    <h2 class="${s.title.length > 44 ? 'long' : ''}">${esc(s.title).replace(/(Anak|M\.S\.) (\d)/g, '$1\u00a0$2')}</h2>
    <div class="talk">${svg(ART[ARTOF[s.id]], '0 0 120 120', 'art')}${prompt(s.prompt)}</div>
    <div class="acts">${s.pages.map(p => `<button class="btn" data-act="page" data-p="${p}">${ICON.book}${s.pages.length > 2 ? 'M.S.' : 'Muka surat'} ${p}</button>`).join('')}<button class="btn white" data-act="notes" aria-expanded="${notes}">${ICON.note}${notes ? 'Tutup nota' : 'Nota fasilitator'}</button></div>
    ${notes ? `<div id="notes"><div><b>Pegawai bertugas</b>${esc(s.pic)}</div><div><b>Keperluan dan bahan</b>${esc(s.materials)}</div></div>` : ''}
  </div><div class="ctl">${ctl(false)}</div>
  <div id="trail">${SLOTS.map((x, i) => { const [a, b] = stone(i); return `<button data-act="slot" data-i="${i}" style="left:${a}px;top:${b}px" class="${x.mainStage ? '' : 'back'} ${i < S.slot ? 'done' : ''} ${i === S.slot ? 'on' : ''}" ${i === S.slot ? 'aria-current="step"' : ''} title="Slot ${x.id}: ${esc(x.title)}" aria-label="Slot ${x.id}: ${esc(x.title)}">${x.id}</button>`; }).join('')}</div>
  <button class="round step prev" data-act="prev" aria-label="Slot sebelumnya">${ICON.left}</button><button class="round step next" data-act="next" aria-label="Slot seterusnya">${ICON.right}</button>`;
  $('#timer').innerHTML = `<h2>${esc(s.title)}</h2><button class="round x" data-act="close" aria-label="Tutup pemasa besar">${ICON.x}</button><div class="ctl">${ctl(true)}</div>`;
  paintTimer(); placeWalkers();
}
function drawMap() {
  const at = i => { const r = Math.floor(i / 8), c = i % 8; return [128 + (r % 2 ? 7 - c : c) * 192, 240 + r * 172]; };
  const d = SLOTS.map((_, i) => { const [x, y] = at(i); if (!i) return `M${x} ${y}`; const [px, py] = at(i - 1); if (py === y) return `L${x} ${y}`; const b = x > 800 ? 100 : -100; return `C${x + b} ${py} ${x + b} ${y} ${x} ${y}`; }).join('');
  $('#map').className = 'view' + (S.main ? ' main' : '');
  $('#map').innerHTML = `<svg id="road" viewBox="0 0 1600 900" aria-hidden="true"><path d="${d}" fill="none" stroke="#FBE5B4" stroke-width="34" stroke-linecap="round"/></svg>
    <div class="top"><h2>Peta perjalanan hari ini</h2><button class="btn white" data-act="main" aria-pressed="${S.main}">Pentas utama sahaja</button></div>
    <div id="stops">${SLOTS.map((s, i) => { const [x, y] = at(i), c = s.mainStage ? '' : 'back'; return `<button class="stop ${c} ${i === S.slot ? 'on' : ''}" data-act="go" data-i="${i}" style="left:${x - 88}px;top:${y - 26}px;--c:${s.color === '#F0A21A' ? C.amber : s.color}"><i>${s.id}</i><b>${esc(s.title)}</b><span>${s.time}</span></button>${s.pages.length ? `<div class="pg ${c}" style="left:${x - 88}px;top:${y - 60}px">${s.pages.map((p, j) => `<button data-act="page" data-p="${p}" aria-label="Buka muka surat ${p}">${j ? '' : 'ms '}${p}</button>`).join('')}</div>` : ''}`; }).join('')}</div>`;
}

/* ---------- the activity book ---------- */
const stepTxt = I.p10Steps.map(t => t.replace(/^(Langkah \d|Impian saya!): | \(minggu ini\)/g, ''));
const IM = { 1: { name: I.p1Name, age: I.p1Age }, 7: { dream: I.p7DreamText }, 9: { a4: I.p9Answer4, a5: I.p9Answer5 }, 11: { step: I.p11StepText, cel: I.p11Celebrate }, 19: I.p19Card, 6: { name: I.p6Name }, 3: {}, 4: {}, 8: {}, 10: {} };
I.p3Fields.forEach((v, i) => IM[3]['f' + i] = v); I.p4Answers.forEach((v, i) => IM[4]['q' + i] = v); I.p8Answers.forEach((v, i) => IM[8]['a' + i] = v); stepTxt.forEach((v, i) => IM[10]['s' + i] = v); I.p6Captions.forEach((v, i) => IM[6]['c' + i] = v);
I.dailyLogs.forEach((l, i) => IM[12 + i] = { what: l.what, who: l.who }); Object.assign(IM[18], { proud: I.p18Proud, next: I.p18NextWeek });
let nth = 0;
const val = k => S.iman ? IM[S.page]?.[k] : mine(S.page)[k];
const W = (k, label, ph = 'Tulis di sini', area) => { const a = `class="w ${S.iman ? 'im' : ''}" style="--n:${nth++}" id="w-${S.page}-${k}" data-k="${k}" aria-label="${esc(label)}" placeholder="${S.iman ? '' : esc(ph)}" autocomplete="off" ${S.iman ? 'readonly' : ''}`; return area ? `<textarea ${a}>${esc(val(k))}</textarea>` : `<input ${a} value="${esc(val(k))}">`; };
const lb = (t, en) => `<div class="lb">${t}${en ? ` <em>${en}</em>` : ''}</div>`;
const slotBtn = p => { const s = SLOTS[S.slot].pages.includes(p) ? SLOTS[S.slot] : SLOTS.find(s => s.pages.includes(p)); return s ? `<button class="slot" data-act="pageslot" data-i="${s.id - 1}">Ke Slot ${s.id}</button>` : ''; };
const head = (t, en, ic, p) => `<header><div><h2>${t}</h2><em>${en}</em></div>${slotBtn(p)}${HEAD[ic]}</header>`;
const star = (i, on) => `<button class="starb" data-act="star" data-n="${i}" data-id="star${i}" aria-pressed="${!!on}" aria-label="Warnakan bintang hari ${i + 1}">${svg(`<path d="${STAR}"/>`)}</button>`;
const starOn = i => S.iman ? I.p11Stars[i] : U.stars[i];
const moods = (list, cur) => `<div class="moods">${list.map(([e, a, b], i) => `<button class="mood" data-act="mood" data-n="${i}" data-id="mood${i}" aria-pressed="${cur === i}"><i>${e}</i>${a}<em>${b}</em></button>`).join('')}</div>`;
const draw = () => S.iman ? `<div class="draw">${VET}</div>` : `<div class="draw"><canvas id="draw" aria-label="Ruang melukis"></canvas><div class="inks">${['#1F3F57', '#D0603F', '#E3A63E', '#4C9150', '#3F8FC0', '#7F56C8'].map((c, i) => `<button class="c" style="--k:${c}" data-act="ink" data-c="${c}" aria-pressed="${ink === c}" aria-label="Warna ${['biru tua', 'merah bata', 'kuning', 'hijau', 'biru', 'ungu'][i]}"></button>`).join('')}<button class="t" data-act="unstroke">Undur</button><button class="t" data-act="wipe">Padam</button></div></div>`;
const tray = (items, used) => S.iman ? '' : `<div class="tray">${items.map((t, i) => `<button class="chip ${sel === i ? 'sel' : ''} ${used(i) ? 'used' : ''}" data-chip="${i}" aria-pressed="${sel === i}">${t}</button>`).join('')}</div>`;
const imanBox = (t, en) => `<div class="iman">${AVA}<div>${t}<em>${en}</em></div></div>`;
const DAYS = [['Jumaat', 'Fri', 18, 'Friday'], ['Sabtu', 'Sat', 19, 'Saturday'], ['Ahad', 'Sun', 20, 'Sunday'], ['Isnin', 'Mon', 21, 'Monday'], ['Selasa', 'Tue', 22, 'Tuesday'], ['Rabu', 'Wed', 23, 'Wednesday'], ['Khamis', 'Thu', 24, 'Thursday']];
const PC = [0, 'blue', 'blue', 'purple', 'coral', 'blue', 'blue', 'purple', 'coral', 'coral', 'green', 'amber', 'blue', 'purple', 'coral', 'green', 'amber', 'blue', 'purple', 'coral', 'blue'].map(c => C[c]);

const PAGE = {
  1: () => `<div class="cover"><div class="s"></div>${hills('land')}<span class="slot ed" style="line-height:44px">Edisi Junior</span>${slotBtn(1)}<h2>Impian Saya</h2><div class="my">My Dream</div><div class="bk">Buku Aktiviti Poster Impian<em>Vision Board Activity Book</em></div>
    <div class="ask"><label>${lb('Nama saya', 'My name')}${W('name', 'Nama saya', 'Nama panggilan')}</label><label>${lb('Umur', 'Age')}${W('age', 'Umur', '10 tahun')}</label></div></div>`,
  2: () => head('Hai, pengejar impian!', 'Hi, dream chaser!', 'sun', 2) + `<div class="pg-in"><p class="lead">Buku ini untuk anda. Hari ini, kita akan membayangkan impian yang besar dan mencari langkah pertama ke arah impian itu.</p>
    ${lb('Apa kita buat hari ini', 'What we do today')}<div class="todo">${[['Buat poster impian', 'Make a dream poster', 'blue'], ['Pilih satu impian', 'Choose one dream', 'purple'], ['Berbual dengan jurulatih', 'Talk with your coach', 'coral'], ['Isi Kad Impian', 'Fill in your Dream Card', 'amber']].map(([a, b, c], i) => `<div class="card" style="--c:${C[c]}"><span class="num">${i + 1}</span><b>${a}<em>${b}</em></b></div>`).join('')}</div>
    <div class="keep">${[['Tiada jawapan salah.', 'There are no wrong answers.'], ['Kongsi apa yang anda selesa sahaja.', 'Only share what you are comfortable sharing.'], ['Boleh tulis dalam BM atau English.', 'Write in Malay or English.'], ['Boleh lukis juga!', 'You can draw too!']].map(([a, b]) => `<div>${a}<em>${b}</em></div>`).join('')}</div>
    <div>${lb('Hari ini saya rasa…', 'Today I feel… Bulatkan satu')}<div style="height:10px"></div>${moods([['😄', 'Gembira', 'Happy'], ['🤩', 'Teruja', 'Excited'], ['🙂', 'Tenang', 'Calm'], ['😴', 'Mengantuk', 'Sleepy'], ['😬', 'Malu', 'Shy']], S.iman ? I.p2Mood : mine(2).mood)}</div></div>`,
  3: () => head('Tentang Saya', 'All about me', 'heart', 3) + `<div class="pg-in two"><div class="card dash" style="--c:${C.purple}">${lb('Lukis diri anda', 'Draw yourself')}${draw()}</div><div style="display:grid;gap:12px">${[['Saya pandai…', 'I am good at…'], ['Saya suka…', 'I like…'], ['Makanan kegemaran saya', 'My favourite food'], ['Warna kegemaran saya', 'My favourite colour'], ['Tiga perkataan tentang saya', 'Three words about me']].map(([a, b], i) => `<div class="card" style="gap:0;padding:9px 22px;justify-content:center">${lb(a, b)}${W('f' + i, a)}</div>`).join('')}</div></div>`,
  4: () => head('Bayangkan…!', 'Imagine…!', 'pen', 4) + `<div class="pg-in"><p class="lead">Tulis jawapan pertama yang muncul dalam fikiran. <em>${S.iman ? 'Write the first answer that pops into your head.' : 'Atau seret contoh jawapan Iman ke soalan yang padan.'}</em></p>
    ${tray(I.p4Answers.map(esc), i => Object.values(mine(4)).includes(I.p4Answers[i]))}
    <div class="two" style="gap:12px 18px">${[['Bila besar nanti, saya mahu…', 'When I grow up, I want to…'], ['Saya suka belajar tentang…', 'I like learning about…'], ['Satu tempat yang saya mahu pergi…', 'A place I want to go…'], ['Seseorang yang saya kagumi ialah… kerana…', 'Someone I look up to…'], ['Saya rasa paling gembira bila…', 'I feel happiest when…'], ['Kalau tiada apa yang menghalang, saya akan…', 'If nothing could stop me…']].map(([a, b], i) => `<div class="card" data-drop="${i}" style="padding:8px 20px;gap:0;justify-content:center">${lb(a, b)}${W('q' + i, a)}</div>`).join('')}</div></div>`,
  5: () => { const t = S.iman ? I.p5Checks : mine(5).t || [], n = t.filter(Boolean).length; return head('Poster Impian Saya', 'My dream poster', 'star', 5) + `<div class="pg-in two"><div style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center">${lb('Tandakan 3 hingga 5 perkara', 'Tick 3 to 5 things')}<span class="count ${n >= 3 ? 'ok' : ''}" aria-live="polite">${n} dipilih</span></div><div class="ticks">${[['📚', 'Belajar', 'Learning'], ['💼', 'Kerjaya', 'Future job'], ['🤝', 'Kawan &amp; orang tersayang', 'Friends &amp; people I love'], ['⚽', 'Sihat &amp; sukan', 'Health &amp; sport'], ['🎨', 'Hobi &amp; bakat', 'Hobbies &amp; talents'], ['💛', 'Bantu orang lain', 'Helping others'], ['✈️', 'Melancong', 'Travel'], ['🌱', 'Nilai baik', 'Good values']].map(([e, a, b], i) => `<button class="tick" data-act="tick" data-n="${i}" data-id="tick${i}" aria-pressed="${!!t[i]}"><i style="color:#fff">${ICON.tick}</i><u>${e}</u><span>${a}<em>${b}</em></span></button>`).join('')}</div></div>
    <div style="display:flex;flex-direction:column;gap:12px">${lb('Cara membuat poster', 'How to make your poster')}<ol class="how" style="--c:${C.blue}">${[['Pilih gambar yang anda suka.', 'Choose pictures you like.'], ['Letak gambar paling penting di tengah.', 'Put the most important picture in the middle.'], ['Susun dulu, kemudian tampal.', 'Arrange first, then glue.'], ['Tulis satu ayat pada setiap gambar: "Saya…"', 'Write one line for each picture: "I…"'], ['Tulis nama anda di belakang.', 'Write your name on the back.']].map(([a, b], i) => `<li><span class="num">${i + 1}</span><span>${a}<em>${b}</em></span></li>`).join('')}</ol></div></div>`; },
  6: () => { const pins = S.iman ? [I.p6Center, ...I.p6Surround] : mine(6).pins || []; const pin = i => { const x = pins[i], mid = !i; return `<div class="pin ${mid ? 'mid' : ''} ${x ? 'full' : ''}" data-drop="${i}">${x ? `<i>${x.icon}</i><span>${esc(x.title)}</span>${S.iman ? '' : `<button class="rm" data-act="unpin" data-n="${i}" aria-label="Buang ${esc(x.title)}">×</button>`}` : mid ? '<span>Gambar paling penting<br><em>Most important picture</em></span>' : '<span style="grid-column:1/-1;text-align:center;color:#5A6680">Letak gambar di sini</span>'}${W('c' + i, 'Ayat gambar', 'Saya…')}</div>`; };
    return head('Tampal Gambar Di Sini', 'Paste your pictures here', 'star', 6) + `<div class="pg-in" style="grid-template-rows:auto ${S.iman ? '' : 'auto '}1fr;gap:14px"><div style="display:flex;gap:30px;align-items:center;flex-wrap:wrap"><p class="lead" style="flex:1 1 300px">Susun gambar dulu. Bila sudah suka, baru tampal. <em>Arrange your pictures first. When you like it, then glue.</em></p><label style="display:flex;align-items:baseline;gap:12px;width:330px">${lb('Nama')}${W('name', 'Nama')}</label></div>
    ${tray(P6_STICKERS.map(s => `${s.icon} ${esc(s.title)}`), i => pins.some(p => p?.title === P6_STICKERS[i].title))}<div class="poster">${pin(1)}${pin(0)}${pin(2)}${pin(3)}${pin(4)}</div></div>`; },
  7: () => head('Pilih Satu Impian', 'Choose one dream', 'heart', 7) + `<div class="pg-in" style="grid-template-rows:auto minmax(0,1fr)"><p class="lead">Lihat poster anda. Gambar mana yang paling anda sayang? <em>Look at your poster. Which picture do you love most?</em></p><div class="two"><div class="card dash" style="--c:${C.purple}">${lb('Lukis impian anda di sini', 'Draw your dream here')}${draw()}</div><div style="display:flex;flex-direction:column;gap:18px"><div class="card" style="flex:1">${lb('Impian saya ialah…', 'My dream is…')}${W('dream', 'Impian saya ialah', 'Tulis satu impian', 1)}</div>${imanBox('<b>Kenali Iman, 10 tahun.</b> Iman suka kucing dan mahu menjadi doktor haiwan. Lihat jawapan Iman sebagai contoh.', 'Meet Iman, 10. Iman loves cats and wants to be a vet.')}</div></div></div>`,
  8: () => head('Berbual dengan Jurulatih', 'Talk with your coach', 'chat', 8) + `<div class="pg-in" style="grid-template-rows:auto 1fr"><p class="lead">Jurulatih anda akan bertanya soalan ini satu demi satu. Tulis atau lukis jawapan anda. <em>Your coach will ask these questions one at a time.</em></p><div class="three">${[['Apakah impian saya?', 'What is my dream?', 'coral'], ['Kenapa saya mahukannya?', 'Why do I want it?', 'purple'], ['Siapa yang boleh bantu saya?', 'Who can help me?', 'blue']].map(([a, b, c], i) => `<div class="card q" style="--c:${C[c]}"><div class="h"><span class="num">${i + 1}</span><span>${a}<em>${b}</em></span></div>${W('a' + i, a, 'Tulis di sini', 1)}</div>`).join('')}</div></div>`,
  9: () => head('Berbual dengan Jurulatih', 'Talk with your coach', 'chat', 9) + `<div class="pg-in" style="grid-template-rows:1fr auto"><div class="two"><div class="card q" style="--c:${C.amber}"><div class="h"><span class="num">4</span><span>Apakah langkah kecil pertama saya?<em>What is my first small step?</em></span></div>${W('a4', 'Langkah kecil pertama', 'Minggu ini, saya akan…', 1)}</div><div class="card q" style="--c:${C.green}"><div class="h"><span class="num">5</span><span>Bila impian saya jadi kenyataan, apa yang saya lihat, dengar dan rasa?<em>When my dream comes true, what do I see, hear and feel?</em></span></div><div class="senses">${[['👀', 'Lihat', 'See'], ['👂', 'Dengar', 'Hear'], ['💗', 'Rasa', 'Feel']].map(([e, a, b], i) => `<button class="sense" data-act="sense" data-n="${i}" data-id="sense${i}" aria-pressed="${S.iman || !!mine(9).s?.[i]}">${e} ${a} <em>${b}</em></button>`).join('')}</div>${W('a5', 'Lihat, dengar dan rasa', 'Saya lihat… Saya dengar… Saya rasa…', 1)}</div></div><div class="own">Jurulatih bertanya, anda yang menjawab. Impian ini milik anda! <em>Your coach asks, you answer. This dream belongs to you!</em></div></div>`,
  10: () => head('Jejak Impian Saya', 'My dream steps', 'feet', 10) + `<div class="pg-in" style="grid-template-rows:auto ${S.iman ? '' : 'auto '}1fr;gap:14px"><p class="lead">Impian besar dicapai dengan langkah kecil. Tulis langkah anda, dari bawah ke atas. <em>Write your steps from the bottom to the top.</em></p>${tray(stepTxt.map(esc), i => Object.values(mine(10)).includes(stepTxt[i]))}<div class="steps">${[[3, 'Impian saya!', 'My dream!', 'amber'], [2, 'Langkah 3', 'Step 3', 'coral'], [1, 'Langkah 2', 'Step 2', 'purple'], [0, 'Langkah 1 (minggu ini)', 'Step 1 (this week)', 'blue']].map(([s, a, b, c]) => `<div class="stair" style="--s:${s};--t:${C[c]}">${feet(C[c])}<div class="card" data-drop="${s}" style="--c:${C[c]}">${lb(a, b)}${W('s' + s, a, 'Tulis atau seret langkah')}</div></div>`).join('')}</div></div>`,
  11: () => head('Carta Bintang 7 Hari', 'My 7-day star chart', 'star', 11) + `<div class="pg-in"><div class="two"><div class="card">${lb('Langkah kecil saya minggu ini:', 'My small step this week:')}${W('step', 'Langkah kecil saya minggu ini')}</div><div class="card dash" style="--c:${C.amber}">${lb('Bila saya dapat 7 bintang, saya akan raikan dengan…')}${W('cel', 'Cara meraikan')}</div></div><p class="lead">Mulakan esok selepas program! <em>Start the day after the programme!</em></p><ol class="how three" style="--c:${C.blue};gap:14px">${[['Buat langkah kecil anda hari itu.', 'Take your small step that day.'], ['Buka halaman hari itu dan isi.', 'Open that day\'s page and fill it in.'], ['Warnakan bintang hari itu di bawah juga.', 'Colour that day\'s star below too.']].map(([a, b], i) => `<li><span class="num">${i + 1}</span><span>${a}<em>${b}</em></span></li>`).join('')}</ol><div class="week" style="--c:#E3A63E">${DAYS.map(([a, b, d], i) => `<div class="day">${a}<em>${b}, ${d} Dis</em>${star(i, starOn(i))}</div>`).join('')}</div></div>`,
  19: () => head('Kad Impian Saya', 'My Dream Card', 'card', 19) + `<div class="pg-in" style="grid-template-rows:auto 1fr auto"><p class="lead">Jurulatih anda akan beri anda sekeping <b>Kad Impian</b>. Tulis jawapan anda di sini dulu. Kemudian salin dengan kemas ke dalam kad itu.</p><div class="card kad">${[['dream', 'Impian saya ialah…', 'My dream is…'], ['because', 'Kerana…', 'Because…'], ['step', 'Langkah pertama saya…', 'My first step…'], ['feel', 'Bila impian saya tercapai, saya akan rasa…', 'I will feel…']].map(([k, a, b]) => `<div class="f">${lb(a, b)}${W(k, a, 'Tulis di sini', 1)}</div>`).join('')}<label class="sig">${lb('Nama')}${W('name', 'Nama')}</label><label class="sig">${lb('Tarikh')}${W('date', 'Tarikh', '17 Disember 2026')}</label></div><div class="own">Halaman ini kekal dalam buku. Kad anda pula, tampal di tempat anda nampak setiap hari, seperti di dinding atau di sisi katil.</div></div>`,
  20: () => `<div class="backc"><div><h2>Impian besar bermula dengan langkah kecil.</h2><em>Big dreams start with small steps.</em><p>Buku ini disediakan untuk program Vision Board pada 17 Disember 2026, dikendalikan oleh pelajar kursus LMCR1102 Kesukarelawanan dan Khidmat Bakti, Universiti Kebangsaan Malaysia. Iman ialah watak rekaan.</p></div><div class="sup">${slotBtn(20)}<div style="height:60px"></div>Dengan sokongan<img alt="Yayasan Taqwa MAIWP" src="/*LOGO*/"></div><small>© 2026 Wan Nur’ashiqin Wan Mohamad dan Universiti Kebangsaan Malaysia. Hak cipta terpelihara. Untuk peserta dan penaja program sahaja. Tiada bahagian boleh disalin, dikongsi atau diubah suai untuk tujuan lain tanpa kebenaran bertulis pemegang hak cipta.</small></div>`
};
const daily = p => { const i = p - 12, d = DAYS[i], n = [...Array(7)].filter((_, k) => starOn(k)).length; return head(`Hari ${i + 1} · ${d[0]}`, `Day ${i + 1} · ${d[3]}, ${d[2]} December`, 'star', p) + `<div class="pg-in daily">
  <div><div class="card bigstar" style="--c:${PC[p]}">${star(i, starOn(i))}<b>Saya buat langkah kecil saya hari ini!</b><span>Warnakan bintang ini. Belum lagi? Tak apa, cuba lagi esok! <em>Not yet? That's okay, try again tomorrow!</em></span></div>${p === 18 ? `<div class="card" style="--c:${C.amber};flex-direction:row;align-items:center;gap:14px;background:#FFF8E6">${lb('Bintang saya minggu ini:')}<b style="font:700 44px var(--display);white-space:nowrap">${n} / 7</b></div>` : ''}</div>
  <div><div class="card" style="flex:${p === 18 ? 1 : .6}">${lb('Apa yang saya buat hari ini?', 'What did I do today?')}${W('what', 'Apa yang saya buat hari ini', 'Tulis di sini', 1)}</div>${p === 18 ? `<div class="card" style="flex:1">${lb('Minggu ini, saya bangga kerana…', 'I\'m proud because…')}${W('proud', 'Saya bangga kerana', 'Tulis di sini', 1)}</div>` : `<div class="card dash" style="--c:${PC[p]};flex:1">${lb('Lukis atau tulis tentang hari ini', 'Draw or write')}${draw()}</div>`}</div>
  <div><div>${lb('Hari ini saya rasa…', 'Today I feel…')}<div style="height:8px"></div>${moods([['😄', 'Gembira', 'Happy'], ['😎', 'Bangga', 'Proud'], ['🙂', 'Tenang', 'Calm'], ['😩', 'Penat', 'Tired'], ['😟', 'Risau', 'Worried']], S.iman ? I.dailyLogs[i].mood : mine(p).mood)}</div>${p === 18 ? `<div class="card" style="flex:1">${lb('Minggu depan, saya akan cuba…', 'Next week, I will try…')}${W('next', 'Minggu depan saya akan cuba', 'Tulis di sini', 1)}</div><div class="own">Satu bintang pun sudah satu langkah ke arah impian anda!</div>` : `<div class="card" style="flex:1">${lb('Siapa yang bantu atau sokong saya hari ini?')}${W('who', 'Siapa yang bantu saya', 'Ibu, ayah, cikgu, kawan…', 1)}</div>`}</div></div>`; };

function drawBook(dir, hit) {
  nth = 0; const sh = $('#sheet'), p = S.page, had = document.activeElement?.dataset?.id;
  sh.className = dir ? '' : 'still'; sh.style.setProperty('--c', PC[p]); sh.dataset.p = p;
  sh.innerHTML = p >= 12 && p <= 18 ? daily(p) : PAGE[p]();
  if (dir) { void sh.offsetWidth; sh.className = dir > 0 ? 'next' : 'prev'; }
  const el = hit && $(`[data-id="${hit}"]`, sh); if (el) { el.classList.add('hit'); if (had === hit) el.focus({ preventScroll: true }); }
  $('#foot').innerHTML = `<button class="round" data-act="pg" data-d="-1" aria-label="Halaman sebelumnya" ${p === 1 ? 'disabled style="opacity:.4"' : ''}>${ICON.left}</button><div id="pages">${[...Array(20)].map((_, i) => `<button data-act="page" data-p="${i + 1}" style="--c:${PC[i + 1]}" ${i + 1 === p ? 'aria-current="true"' : ''} aria-label="Muka surat ${i + 1}">${i + 1}</button>`).join('')}</div><button class="round" data-act="pg" data-d="1" aria-label="Halaman seterusnya" ${p === 20 ? 'disabled style="opacity:.4"' : ''}>${ICON.right}</button><button id="askI" data-act="iman" aria-pressed="${S.iman}">${AVA}${S.iman ? 'Tutup jawapan Iman' : 'Lihat jawapan Iman'}</button>`;
  initDraw(); save();
}
function goPage(p) { if (p < 1 || p > 20) return; const d = p - S.page; S.page = p; sel = null; if (S.view !== 'book') { view('book'); drawBook(1); } else if (d) drawBook(d); play('page'); if (B.classList.contains('flow')) scrollTo(0, 0); }

/* drawing: finger, pen or mouse; strokes are kept when you leave the page */
function initDraw() {
  const c = $('#draw'); if (!c) return;
  const g = c.getContext('2d'), st = mine(S.page).draw ??= [], w = c.width = c.offsetWidth * 2, h = c.height = c.offsetHeight * 2; let cur = null;
  const seg = s => { g.strokeStyle = g.fillStyle = s.c; g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; g.beginPath(); s.p.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); if (s.p.length < 2) g.lineTo(s.p[0][0] * w + .1, s.p[0][1] * h); g.stroke(); };
  const at = e => { const r = c.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4)]; };
  st.forEach(seg);
  c.onpointerdown = e => { e.preventDefault(); document.activeElement?.blur?.(); c.setPointerCapture(e.pointerId); cur = { c: ink, p: [at(e)] }; st.push(cur); seg(cur); };
  c.onpointermove = e => { if (!cur) return; cur.p.push(at(e)); seg({ c: cur.c, p: cur.p.slice(-2) }); };
  c.onpointerup = c.onpointercancel = () => { if (cur) { cur = null; save(); } };
}

/* stickers and answers: drag them, or tap one and tap where it goes */
let drag = null, dragged = false;
function drop(i, n) {
  const u = mine(S.page);
  if (S.page === 4) u['q' + n] = I.p4Answers[i];
  if (S.page === 10) u['s' + n] = stepTxt[i];
  if (S.page === 6) (u.pins ??= [])[n] = P6_STICKERS[i];
  sel = null; drawBook(); const el = $(`[data-drop="${n}"]`); el.classList.add('popin'); play('pop'); burstAt(el, 14, .7);
  if (S.page === 10 && [0, 1, 2, 3].every(k => u['s' + k] === stepTxt[k])) { play('win'); burst(140, 800, 300, 1.5); }
}
document.addEventListener('pointerdown', e => { const c = e.target.closest('[data-chip]'); dragged = false; if (c) drag = { i: +c.dataset.chip, x: e.clientX, y: e.clientY, t: c.textContent, id: e.pointerId }; });
const over = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.g = Object.assign(document.createElement('div'), { className: 'ghost', textContent: drag.t }); B.append(drag.g); $('#sheet').classList.add('ready'); dragged = true; }
  drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
  const o = over(e); $$('.over').forEach(x => x !== o && x.classList.remove('over')); o?.classList.add('over');
});
const endDrag = e => { if (!drag) return; const d = drag; drag = null; if (!d.g) return; setTimeout(() => dragged = false, 0); d.g.remove(); $('#sheet').classList.remove('ready'); $$('.over').forEach(x => x.classList.remove('over')); const o = e.type === 'pointerup' && over(e); if (o) drop(d.i, +o.dataset.drop); };
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ---------- actions ---------- */
function view(v) {
  if (v === 'timer' && S.view !== 'timer') back = S.view; if (v === 'timer') audio();
  if (v !== S.view) bits = [];
  S.view = B.dataset.view = v; $('#toast').hidden = true;
  $$('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v));
  if (v === 'home') $('#home .coral span').textContent = S.slot ? `Sambung Slot ${S.slot + 1}` : 'Mula';
  if (v === 'map') drawMap();
  if (v === 'book') initDraw();
  placeWalkers(); save(); if (B.classList.contains('flow')) scrollTo(0, 0);
}
const full = () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {}); } catch {} };
const ACT = {
  home: () => view('home'), view: d => { view(d.v); play('tap'); }, sun: () => view(S.view === 'timer' ? back : S.view === 'home' ? 'session' : 'timer'), big: () => view('timer'), close: () => view(back),
  toggle, reset, add: d => add(+d.n), bell, full, prev: () => step(-1), next: () => step(1), slot: d => pick(+d.i),
  go: d => { view('session'); pick(+d.i); }, pageslot: d => { view('session'); pick(+d.i); }, undo: () => { undo?.(); $('#toast').hidden = true; },
  main: () => { S.main = !S.main; drawMap(); save(); }, mute: () => { S.mute = !S.mute; paintMute(); play('pop'); save(); },
  notes: () => { S.notes = !(S.notes ?? !SLOTS[S.slot].mainStage); drawSession(); save(); },
  page: d => goPage(+d.p), pg: d => goPage(S.page + +d.d), iman: () => { S.iman = !S.iman; sel = null; drawBook(); $('#sheet').className = ''; play('pop'); },
  mood: (d, el) => { const u = mine(S.page); u.mood = u.mood === +d.n ? null : +d.n; drawBook(0, el.dataset.id); play('pop'); },
  star: (d, el) => { const i = +d.n; U.stars[i] = !U.stars[i]; drawBook(0, el.dataset.id); if (!U.stars[i]) return play('tap'); play('star'); burstAt($(`[data-id="star${i}"]`), 26); if ([0, 1, 2, 3, 4, 5, 6].every(k => U.stars[k])) { play('win'); burst(200, 800, 280, 1.7); } },
  tick: (d, el) => { const t = mine(5).t ??= []; if (!t[d.n] && t.filter(Boolean).length >= 5) return play('tap'); t[d.n] = !t[d.n]; drawBook(0, el.dataset.id); play(t[d.n] ? 'pop' : 'tap'); },
  sense: (d, el) => { const s = mine(9).s ??= []; s[d.n] = !s[d.n]; drawBook(0, el.dataset.id); play('pop'); },
  unpin: d => { mine(6).pins[d.n] = null; drawBook(); play('tap'); },
  ink: d => { ink = d.c; $$('.inks .c').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === ink)); play('tap'); },
  unstroke: () => { mine(S.page).draw.pop(); initDraw(); save(); }, wipe: () => { mine(S.page).draw = []; initDraw(); save(); }
};
const READONLY = new Set(['mood', 'star', 'tick', 'sense']);
document.addEventListener('click', e => {
  if (dragged) { dragged = false; return; }
  const chip = e.target.closest('[data-chip]'), a = e.target.closest('[data-act]'), z = e.target.closest('[data-drop]');
  if (chip) { const i = +chip.dataset.chip; sel = sel === i ? null : i; $$('[data-chip]').forEach(c => { const on = +c.dataset.chip === sel; c.classList.toggle('sel', on); c.setAttribute('aria-pressed', on); }); $('#sheet').classList.toggle('ready', sel !== null); return play('tap'); }
  if (a) { if (S.iman && READONLY.has(a.dataset.act)) return; return ACT[a.dataset.act](a.dataset, a); }
  if (z && sel !== null) drop(sel, +z.dataset.drop);
});
document.addEventListener('input', e => { const k = e.target.dataset?.k; if (k && !S.iman) { mine(S.page)[k] = e.target.value; save(); } });
document.addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName, typing = /INPUT|TEXTAREA/.test(tag);
  if (e.key === 'Escape') { if (typing) document.activeElement.blur(); else if (S.view === 'timer') view(back); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (d) { e.preventDefault(); if (S.view === 'book') goPage(S.page + d); else if (S.view === 'home') { if (d > 0) view('session'); } else if (S.view !== 'map') step(d); }
  else if (e.key === ' ' && tag !== 'BUTTON' && (S.view === 'session' || S.view === 'timer')) { e.preventDefault(); toggle(); }
});
const paintMute = () => { const m = $('#mute'); m.innerHTML = S.mute ? ICON.off : ICON.on; m.title = S.mute ? 'Hidupkan bunyi kesan' : 'Senyapkan bunyi kesan'; m.setAttribute('aria-label', m.title); };

/* ---------- fit any projector; scroll on phones ---------- */
function fit() {
  const { clientWidth: w, clientHeight: h } = document.documentElement, flow = w < 640 || (w < 900 && h > w * .72), k = Math.min(w / 1600, h / 900);
  B.classList.toggle('flow', flow); $('#stage').style.transform = flow ? '' : `translate(${-800 * k}px, ${-450 * k}px) scale(${k})`;
}
let fitT; addEventListener('resize', () => { fit(); clearTimeout(fitT); fitT = setTimeout(initDraw, 200); });

$('#home').innerHTML = `<h1 aria-label="Impian Saya">${['Impian', 'Saya'].map((w, j) => [...w].map((c, i) => `<span aria-hidden="true" style="--i:${j * 6 + i}">${c}</span>`).join('')).join('<br>')}</h1>
  <p class="sub">Buku Aktiviti Poster Impian, Edisi Junior<em>Impian besar bermula dengan langkah kecil.</em></p>
  <div class="go"><button class="btn coral" data-act="view" data-v="session">${ICON.play}<span></span></button><button class="btn white" data-act="page" data-p="1">${ICON.book}Buka buku</button></div>`;
fit(); if (T.endAt && T.endAt <= Date.now()) { T.endAt = null; T.left = 0; T.ring = true; }
$('#walkers').style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => $('#walkers').style.transition = ''));
paintMute(); drawSession(); drawMap(); drawBook(); view(S.view); paintTimer();
document.fonts?.ready.then(() => initDraw());
