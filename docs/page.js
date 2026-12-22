const $ = s => document.querySelector(s), INK = '#35202e', SOFT = '#6d5867', PRINT = '#7b4a61';
const pct = v => Math.abs(v) < .05 ? '0%' : `${Math.abs(v).toFixed(1)}%`;
const dpr = Math.min(3, devicePixelRatio || 1);
function sheet(cv) { const w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, w, h]; }
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* the line-up */
const gone = new Set(); let now = 'efdb', body = { cm: 168, kg: 64 };
const pxPerCm = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--px'));
const row = $('#row');
for (const p of PEOPLE) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.id = p.id;
  b.innerHTML = `<canvas></canvas><b>${p.name}</b><small>Age ${p.who}<br>${Math.round(p.cm)} cm, ${p.kg < 10 ? p.kg.toFixed(1) : Math.round(p.kg)} kg</small>`;
  b.onclick = () => { if (now === p.id || gone.has(p.id)) toggle(p); now = p.id; lineup(); };
  row.append(b);
}
function toggle(p) { if (gone.has(p.id)) gone.delete(p.id); else if (PEOPLE.length - gone.size > 1) gone.add(p.id); }
function figures() { const px = pxPerCm(); for (const b of row.children) { const p = PEOPLE.find(q => q.id === b.dataset.id), c = b.firstChild; c.style.height = p.cm * px + 14 + 'px'; const s = gone.has(p.id) ? 'out' : 'in'; if (c.dataset.s !== s + px + c.clientWidth) { c.dataset.s = s + px + c.clientWidth; drawPerson(c, p, px, s); } } }
const formula = (C, x, y) => `skin = ${C.toFixed(2)} × weight<sup>${x.toFixed(3)}</sup> × height<sup>${y.toFixed(3)}</sup>`;
function lineup() {
  for (const b of row.children) { const out = gone.has(b.dataset.id); b.setAttribute('aria-pressed', out); b.classList.toggle('now', b.dataset.id === now); }
  figures();
  const p = PEOPLE.find(q => q.id === now), out = gone.has(now), left = PEOPLE.filter(q => !gone.has(q.id)), f = F.fit(left);
  $('#story').innerHTML = `<h2>${p.name}</h2><p>${p.note}</p><button type="button">${out ? `Put ${p.name} back` : `Take ${p.name} out`}</button>`;
  $('#story button').onclick = () => { toggle(p); lineup(); $('#story button').focus(); };
  const old = F.dubois(70, 170), big = F.dubois(120, 175); let h = `<p class="k">The formula, as published</p><p class="formula f">${formula(71.84, .425, .725)}</p>`;
  if (!gone.size) h += `<p class="say">Weight is in kilograms, height in centimeters and skin in square centimeters. It misses these nine by 1.7% on average.</p><p class="say">Take someone out and the same 1916 method runs again on whoever is left.</p>`;
  else if (!f) h += `<p class="say">One person is left. Any powers at all will fit one person, so there is no formula to find.</p>`;
  else {
    const a = (F.area(f, 70, 170) / old - 1) * 100, b = (F.area(f, 120, 175) / big - 1) * 100, way = v => pct(v) === '0%' ? 'no change' : `${pct(v)} ${v > 0 ? 'more' : 'less'}`;
    h += `<p class="k">The same method with ${left.length} people</p><p class="formula new f">${formula(f.C, f.x, f.y)}</p>`;
    h += left.length === 2 ? `<p class="say">With two people the miss drops to ${pct(f.miss)}. That looks perfect, and it’s the worst formula here: you can bend it to fit almost any two people.</p>` : `<p class="say">It now misses the people left by ${pct(f.miss)} on average.</p>`;
    h += `<p class="say">Skin for a 70 kg adult: <b>${way(a)}</b>. For a 120 kg adult: <b>${way(b)}</b>.</p><button type="button" class="plain" id="all">Bring everyone back</button>`;
  }
  $('#sum').innerHTML = h; if ($('#all')) $('#all').onclick = () => { gone.clear(); lineup(); };
}

/* the map */
const map = $('#map'), M = { l: 44, r: 8, t: 10, b: 40, cm: [45, 205], kg: [2, 180] };
const X = (cm, w) => M.l + (cm - M.cm[0]) / (M.cm[1] - M.cm[0]) * (w - M.l - M.r);
const S = v => Math.sqrt(v), Y = (kg, h) => h - M.b - (S(kg) - S(M.kg[0])) / (S(M.kg[1]) - S(M.kg[0])) * (h - M.t - M.b);
const cmAt = (x, w) => M.cm[0] + (x - M.l) / (w - M.l - M.r) * (M.cm[1] - M.cm[0]);
const kgAt = (y, h) => (S(M.kg[0]) + (h - M.b - y) / (h - M.t - M.b) * (S(M.kg[1]) - S(M.kg[0]))) ** 2;
const possible = (cm, kg) => { const b = kg / (cm / 100) ** 2; return b > 9.5 && b < 62; };
let back; const shade = k => `rgb(${Math.round(255 - 132 * k)},${Math.round(253 - 179 * k)},${Math.round(255 - 158 * k)})`;
$('#key').innerHTML = `<span>Agree</span>${[0, 1, 2, 3, 4, 5, 6].map(i => `<i style="background:${shade(i / 6)}"></i>`).join('')}<span>12% or more apart</span>`;
function drawBack(w, h) {
  back = document.createElement('canvas'); back.width = w * dpr; back.height = h * dpr; const c = back.getContext('2d'); c.scale(dpr, dpr);
  c.save(); c.beginPath();                              // keep to shapes a person can be
  const side = (b, from, to) => { for (let i = 0; i <= 200; i++) { const cm = from + (to - from) * i / 200; c.lineTo(X(cm, w), Math.max(M.t, Y(Math.max(2, b * (cm / 100) ** 2), h))); } };
  side(9.5, 45, 205); side(62, 205, 45); c.closePath(); c.clip();
  for (let x = M.l; x < w - M.r; x += 3) for (let y = M.t; y < h - M.b; y += 3) {
    const cm = cmAt(x + 1.5, w), kg = kgAt(y + 1.5, h);
    const d = Math.min(1, Math.abs(F.haycock(kg, cm) / F.dubois(kg, cm) - 1) / .12), k = Math.floor(d * 6) / 6;
    c.fillStyle = shade(k); c.fillRect(x, y, 3.1, 3.1);
  }
  c.restore();
  c.fillStyle = SOFT; c.font = '13.5px Franklin, Arial'; c.textAlign = 'center';
  for (const v of w < 420 ? [60, 100, 140, 180] : [60, 80, 100, 120, 140, 160, 180, 200]) c.fillText(v === 60 ? '60 cm' : v, X(v, w), h - 18);
  c.textAlign = 'right'; for (const v of [5, 10, 20, 40, 70, 100, 150]) c.fillText(v === 150 ? '150 kg' : v, M.l - 5 + (v === 150 ? 6 : 0), Y(v, h) + 5);
}
function drawMap() {
  const [c, w, h] = sheet(map); if (!back || back.width !== Math.floor(w * dpr)) drawBack(w, h); c.drawImage(back, 0, 0, w, h);
  c.font = '15px Goudy, Georgia'; c.lineJoin = 'round';
  for (const p of PEOPLE) {
    const x = X(p.cm, w), y = Y(p.kg, h); c.fillStyle = '#dcc193'; c.strokeStyle = '#5a3b33'; c.lineWidth = 1.3;
    c.beginPath(); c.arc(x, y - 8.5, 3.8, 0, 7); c.moveTo(x - 5, y + 9); c.lineTo(x - 5.5, y - 1); c.quadraticCurveTo(x, y - 6, x + 5.5, y - 1); c.lineTo(x + 5, y + 9); c.closePath(); c.fill(); c.stroke();
    const crowd = w < 520 && !['mck', 'benny', 'anna'].includes(p.id); if (crowd && p.id !== 'gerald') continue;
    const at = { morris: [-11, 2, 'right'], rhh: [0, 25, 'center'], rhs: [12, 6, 'left'], emma: [-11, 9, 'right'], efdb: [0, -19, 'center'] }[p.id] || [11, 5, 'left'], name = crowd ? 'the other six' : p.name; if (crowd) { at[0] = 0; at[1] = 27; at[2] = 'center'; }
    c.textAlign = at[2]; c.strokeStyle = 'rgba(255,253,255,.9)'; c.lineWidth = 3.5; c.strokeText(name, x + at[0], y + at[1]); c.fillStyle = INK; c.fillText(name, x + at[0], y + at[1]);
  }
  const x = X(body.cm, w), y = Y(body.kg, h); c.strokeStyle = INK; c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(x, y); c.lineTo(x, h - M.b); c.moveTo(x, y); c.lineTo(M.l, y); c.stroke(); c.setLineDash([]);
  c.fillStyle = INK; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
}
const imperial = cm => { const i = Math.round(cm / 2.54); return `${i / 12 | 0} ft ${i % 12} in`; };
function you() {
  const { cm, kg } = body; $('#cm').value = cm; $('#kg').value = kg;
  $('#cmOut').textContent = `${Math.round(cm)} cm, ${imperial(cm)}`; $('#kgOut').textContent = `${kg < 10 ? kg.toFixed(1) : Math.round(kg)} kg, ${Math.round(kg * 2.2046)} lb`;
  const a = F.dubois(kg, cm), b = F.haycock(kg, cm), d = (b / a - 1) * 100, [lo, hi] = F.spread(PEOPLE, kg, cm);
  if (!possible(cm, kg)) $('#answer').innerHTML = `<p class="big">Nobody is that shape</p><p>Pick a point on the shaded part of the map.</p>`;
  else $('#answer').innerHTML = `<p class="big">${a.toFixed(2)} m² of skin</p><p>That’s a square of paper ${Math.round(Math.sqrt(a) * 100)} cm on each side. The 1978 formula says ${b.toFixed(2)} m², ${pct(d) === '0%' ? 'the same' : `${pct(d)} ${d > 0 ? 'more' : 'less'}`}.</p><p>${lo.toFixed(2) === hi.toFixed(2) ? `Leave out any one of the nine and it stays at ${lo.toFixed(2)}.` : `Leave out one of the nine, and depending on who it is, you get anything from ${lo.toFixed(2)} to ${hi.toFixed(2)}.`}</p>`;
  drawMap();
}
$('#cm').oninput = e => { body.cm = +e.target.value; you(); }; $('#kg').oninput = e => { body.kg = +e.target.value; you(); };
const drag = e => { const r = map.getBoundingClientRect(); body = { cm: Math.max(45, Math.min(205, cmAt(e.clientX - r.left, r.width))), kg: Math.max(2, Math.min(180, kgAt(Math.min(r.height - M.b, Math.max(M.t, e.clientY - r.top)), r.height))) }; you(); };
map.onpointerdown = e => { map.setPointerCapture(e.pointerId); drag(e); }; map.onpointermove = e => { if (e.buttons) drag(e); };
for (const [t, cm, kg] of [['A newborn', 50, 3.4], ['An 8-year-old', 128, 26], ['An average adult', 170, 70], ['A 150 kg adult', 175, 150]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { body = { cm, kg }; you(); }; $('#presets').append(b); }

/* the four steps */
const PIECES = [[.13, .3, .1, .2, 0], [.36, .25, .13, .19, .1], [.6, .27, .09, .22, -.2], [.84, .27, .1, .16, .3], [.14, .72, .07, .2, .15], [.33, .74, .1, .17, -.1], [.55, .74, .08, .19, .1], [.73, .72, .06, .2, -.1], [.89, .73, .07, .15, .2]];
function piece(c, [x, y, a, b, t], w, h, i) { const r = seeded(77 + i * 31), n = 9; c.save(); c.translate(x * w, y * h); c.rotate(t); c.beginPath(); for (let k = 0; k <= n; k++) { const q = k % n / n * 6.283, m = [.94, 1.08, .86, 1.05, .9, 1.1, .85, 1, .97][(k % n + i * 2) % n]; c[k ? 'lineTo' : 'moveTo'](Math.cos(q) * a * w * m, Math.sin(q) * b * h * m); } c.closePath(); c.restore(); return r; }
function steps() {
  for (const cv of document.querySelectorAll('#how canvas')) {
    const [c, w, h] = sheet(cv), s = cv.dataset.step, r = seeded(9); c.lineJoin = 'round';
    if (s === '1') { drawPerson(cv, PEOPLE[3], (h * 1.55) / 179.2, 'in'); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const k = t.getContext('2d'), px = h / 78; const q = document.createElement('canvas'); q.style.cssText = `position:absolute;visibility:hidden;width:${w}px;height:${179.2 * px + 10}px`; cv.parentNode.append(q); drawPerson(q, PEOPLE[3], px, 'in'); k.drawImage(q, 0, 0); q.remove(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(t, 0, 0); }
    if (s === '2') PIECES.forEach((p, i) => { piece(c, p, w, h, i); c.save(); c.clip(); for (let y = 0; y < h; y += 13) { c.fillStyle = ['#dcc193', '#d5b783', '#e2cba0', '#cfae78', '#e7d4ae'][r() * 5 | 0]; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 9 * (r() - .5) * 3); c.lineTo(w, y + 26); c.lineTo(0, y + 26); c.fill(); c.strokeStyle = 'rgba(96,62,34,.3)'; c.lineWidth = .8; c.stroke(); } c.restore(); piece(c, p, w, h, i); c.strokeStyle = '#5a3b33'; c.lineWidth = 1.3; c.stroke(); });
    if (s === '3') { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#87546a'); g.addColorStop(1, '#64394f'); c.fillStyle = g; c.fillRect(0, 0, w, h); PIECES.forEach((p, i) => { piece(c, p, w, h, i); c.shadowColor = '#f7f0ee'; c.shadowBlur = 5; c.fillStyle = '#f7f0ee'; c.fill(); c.shadowBlur = 0; }); }
    if (s === '4') {                                     // a balance: patterns on one side, weights on the other
      const m = w / 2, y = h * .2, L = w * .33, tilt = .05; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(m, y); c.lineTo(m, h * .93); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(m - w * .16, h * .95); c.lineTo(m + w * .16, h * .95); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(m - L, y + L * tilt); c.lineTo(m + L, y - L * tilt); c.stroke(); c.beginPath(); c.arc(m, y, 5, 0, 7); c.fillStyle = INK; c.fill();
      for (const k of [-1, 1]) { const x = m + k * L, y0 = y - k * L * tilt, yb = y0 + h * .46, a = w * .15; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x - a, yb); c.moveTo(x, y0); c.lineTo(x + a, yb); c.stroke();
        if (k < 0) for (let i = 0; i < 5; i++) { c.save(); c.translate(x - 4 + i * 2.5, yb - 6 - i * 7); c.rotate((i - 2) * .12); c.scale(.26, .15); c.translate(-w * .5, -h * .5); piece(c, [.5, .5, .42, .34, 0], w, h, i); c.restore(); c.fillStyle = '#f7f0ee'; c.fill(); c.lineWidth = 1; c.strokeStyle = PRINT; c.stroke(); c.strokeStyle = INK; }
        else for (const [u, z] of [[-.075, 34], [.012, 24], [.08, 15]]) { c.fillStyle = '#b08a45'; c.strokeStyle = '#5a3b33'; c.lineWidth = 1.1; const q = z * .55; c.beginPath(); c.rect(x + u * w - q / 2, yb - z, q, z); c.rect(x + u * w - q / 5, yb - z - 5, q / 2.5, 5); c.fill(); c.stroke(); c.strokeStyle = INK; }
        c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - a, yb); c.quadraticCurveTo(x, yb + 15, x + a, yb); c.stroke(); }
    }
  }
}

/* the crowds */
function crowds() {
  for (const cv of document.querySelectorAll('#crowds canvas')) {
    const [c, w, h] = sheet(cv), n = +cv.dataset.n, r = seeded(5);
    if (!n) { c.strokeStyle = SOFT; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(w / 2, h / 2, Math.min(w * .3, 150), h * .3, 0, 0, 7); c.stroke(); c.fillStyle = SOFT; c.font = '19px Goudy, Georgia'; c.textAlign = 'center'; c.fillText('nobody', w / 2, h / 2 + 6); continue; }
    const step = Math.sqrt(document.querySelector('#crowds .tall canvas').clientWidth * document.querySelector('#crowds .tall canvas').clientHeight / 25000), rad = step * .36; c.fillStyle = PRINT;
    if (n > 1000) { const cols = Math.floor(w / step), rows = Math.ceil(n / cols), sy = h / rows; for (let i = 0; i < n; i++) { c.beginPath(); c.arc((i % cols + .5) * w / cols + (r() - .5) * step * .35, ((i / cols | 0) + .5) * sy + (r() - .5) * sy * .35, rad, 0, 7); c.fill(); } }
    else for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt(i + .5) * step * .72; c.beginPath(); c.arc(w / 2 + Math.cos(a) * d + (r() - .5) * step * .3, h / 2 + Math.sin(a) * d + (r() - .5) * step * .3, rad, 0, 7); c.fill(); }
  }
}
function heart() {
  const b = +$('#bpm').value, qt = Math.round(400 * Math.cbrt(60 / b) / 5) * 5, z = Math.round(F.bazett(qt, b)), f = Math.round(F.fridericia(qt, b)); $('#bpmOut').textContent = `${b} beats a minute`;
  $('#qtOut').textContent = z === f ? `A measured QT of ${qt} milliseconds becomes ${z} with either formula.` : `A measured QT of ${qt} milliseconds becomes ${z} with Bazett and ${f} with Fridericia, ${Math.abs(z - f)} apart.`;
  const a = +$('#age').value, o = F.old220(a), t = Math.round(F.tanaka(a)); $('#ageOut').textContent = a; $('#hrOut').textContent = `220 minus age says ${o}. The pooled studies say ${t}${a < 18 ? ', though they only covered adults' : ''}.`;
}
$('#bpm').oninput = $('#age').oninput = heart;

function all() { back = null; lineup(); you(); steps(); crowds(); heart(); }
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; all(); } });
all(); if (document.fonts) document.fonts.load('15px Goudy').then(() => document.fonts.load('14px Franklin')).then(() => { back = null; drawMap(); crowds(); });
