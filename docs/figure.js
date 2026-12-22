// Draws one person the way they were measured: wrapped in strips of gummed manila paper, with wax on the hands.
// Height is to scale. Build comes from weight and height. Nobody's face or photograph is copied.
(function (root) {
  const TAPE = ['#dcc193', '#d5b783', '#e2cba0', '#cfae78', '#e7d4ae', '#d9bd8c'], WAX = '#f6efdc', EDGE = '#5a3b33';
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  // Turns a few [x, y, half-width] stops into a smooth tube.
  function tube(stops, n = 60) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n * (stops.length - 1), k = Math.min(stops.length - 2, u | 0), t = u - k, w = ease(t), a = stops[k], b = stops[k + 1];
      out.push([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], w)]);
    }
    return out.map((q, i) => { const a = out[Math.max(0, i - 3)], b = out[Math.min(n, i + 3)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [...q, -(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  }
  function parts(p) {                                   // centimetres, feet at 0, centre line at 0
    const H = p.cm, g = Math.sqrt(p.kg * 1000 / H), f = Math.sqrt(p.kg / (H / 100) ** 2 / 23), kid = p.heads < 5, small = p.heads < 6.5;
    const head = H / p.heads, chin = H - head, sh = chin - head * .3, cr = H * (kid ? .37 : small ? .42 : .47), kn = cr * .55;
    const sx = Math.max(H * .104, g * .82) * (kid ? .9 : 1), waist = g * .66 * f ** 1.15, hip = Math.max(g * .75 * f ** .6, waist * .98);
    const th = g * .39 * f ** .5, ca = g * .25, ar = g * .215 * f ** .5, lx = Math.max(hip * .52, th * .97), ax = Math.max(sx, waist * 1.02) + ar * .75;
    const el = sh - H * .175, wr = el - H * .15, M = mix(sh, cr, .52);
    const torso = tube([[0, chin + head * .12, head * .2], [0, sh + H * .012, head * .24], [0, sh - H * .012, sx * .86], [0, sh - H * .05, sx * .99], [0, mix(sh, M, .62), mix(sx, waist, .55)], [0, M, waist], [0, mix(M, cr, .6), hip * .98], [0, cr + th * .2, hip * 1.02], [0, cr - th * .25, hip * .9]], 90);
    const side = s => ({
      leg: tube([[s * hip * .46, cr + th * .7, th * 1.02], [s * lx, cr - H * .02, th], [s * (lx + .3), mix(cr, kn, .6), th * .84], [s * (lx + .6), kn, ca * .98], [s * (lx + .9), kn * .72, ca * 1.08], [s * (lx + 1), kn * .4, ca * .74], [s * (lx + 1.1), H * .028, ca * .58]]),
      arm: tube([[s * sx * .74, sh - ar * .55, ar * .35], [s * sx * .9, sh - ar * 1.05, ar * .95], [s * (sx + ar * .22), sh - H * .055, ar * 1.12], [s * mix(sx, ax, .75), mix(sh, el, .65), ar * .98], [s * ax, el, ar * .84], [s * (ax + ar * .35), mix(el, wr, .4), ar * .88], [s * (ax + ar * .75), wr, ar * .54]]),
      foot: [s * (lx + 1.1 + ca * .28), H * .02, ca * .8, H * .021, s * -.12],
      hand: [s * (ax + ar * .92), wr - H * .036, ar * .6, H * .05, s * .13] });
    return { torso, L: side(-1), R: side(1), head: [0, chin + head / 2, head * .37, head / 2, 0], headH: head };
  }
  function draw(cv, p, px, state) {
    const dpr = Math.min(3, root.devicePixelRatio || 1), W = cv.clientWidth, h = cv.clientHeight, r = rng(p.area), b = parts(p), out = state === 'out';
    const layer = () => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(h * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(W / 2, h - 3); x.scale(px, -px); return x; };
    const trace = (c, t) => { c.beginPath(); t.forEach(([x, y, w, nx, ny], i) => c[i ? 'lineTo' : 'moveTo'](x + nx * w, y + ny * w)); [...t].reverse().forEach(([x, y, w, nx, ny]) => c.lineTo(x - nx * w, y - ny * w)); c.closePath(); };
    const oval = (c, [x, y, a, d, t]) => { c.beginPath(); c.ellipse(x, y, a, d, t, 0, 7); };
    const mask = layer(), art = layer(), step = Math.max(3.8, 5 / px);   // the paper was an inch and a half wide
    function strip(c, a, d, e, f) {
      c.beginPath(); c.moveTo(...a); c.lineTo(...d); c.lineTo(...f); c.lineTo(...e); c.closePath(); c.fillStyle = TAPE[r() * TAPE.length | 0]; c.fill();
      c.beginPath(); c.moveTo(...a); c.lineTo(...d); c.lineWidth = .8 / px; c.strokeStyle = 'rgba(96,62,34,.34)'; c.stroke();
    }
    function wrap(t, over, slant = 0) {                 // lay strips across a tube, each overlapping the last
      trace(mask, t); mask.fill();
      art.save(); trace(art, t); art.clip();
      const len = t.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - t[i][0], q[1] - t[i][1]), 0), n = Math.max(4, Math.round(len / step)), at = u => t[Math.max(0, Math.min(t.length - 1, Math.round(u * (t.length - 1))))];
      for (let i = 0; i < n; i++) {
        const j = (r() - .5) * step * .55 + slant * (i % 2 ? 1 : -1), q = at(i / n), e = at((i + 1.6) / n), w = q[2] + 3, v = e[2] + 3, dx = q[4], dy = -q[3];
        strip(art, [q[0] + q[3] * w + dx * j, q[1] + q[4] * w + dy * j], [q[0] - q[3] * w - dx * j, q[1] - q[4] * w - dy * j], [e[0] + e[3] * v, e[1] + e[4] * v], [e[0] - e[3] * v, e[1] - e[4] * v]);
      }
      if (over) over(); art.restore();
      if (!out && t !== b.torso) { trace(art, t); art.lineWidth = .9 / px; art.strokeStyle = 'rgba(90,59,51,.5)'; art.stroke(); }
    }
    const pasteOval = (o, wax) => { oval(mask, o); mask.fill(); art.save(); oval(art, o); art.clip();
      if (wax) { art.fillStyle = WAX; art.fillRect(-200, -9, 400, 300); } else for (let y = o[1] + o[3] + 1; y > o[1] - o[3]; y -= step * .8) { const j = (r() - .5) * 2.4; strip(art, [o[0] - o[2] - 2, y + j], [o[0] + o[2] + 2, y - j], [o[0] - o[2] - 2, y - step * 1.5], [o[0] + o[2] + 2, y - step * 1.5]); }
      art.restore(); };
    for (const s of ['L', 'R']) { pasteOval(b[s].foot); pasteOval(b[s].hand, true); }
    wrap(b.L.leg); wrap(b.R.leg); wrap(b.L.arm); wrap(b.R.arm);
    wrap(b.torso, () => {                               // a few longer strips crossing the chest and over the shoulders
      const [, sy] = b.torso[22], w = b.torso[36][2];
      for (const s of [-1, 1, -1]) { const y = sy - r() * 5; strip(art, [-s * w * 1.1, y], [s * w * 1.2, y - p.cm * .15], [-s * w * 1.1, y - step], [s * w * 1.2, y - p.cm * .15 - step]); }
    });
    pasteOval(b.head);
    const c = cv.getContext('2d'); cv.width = mask.canvas.width; cv.height = mask.canvas.height;
    const ink = document.createElement('canvas'); ink.width = cv.width; ink.height = cv.height; const k = ink.getContext('2d');
    k.drawImage(mask.canvas, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = out ? '#8a7683' : EDGE; k.fillRect(0, 0, ink.width, ink.height);
    const e = dpr * (out ? 1 : 1.25); for (let a = 0; a < 16; a++) c.drawImage(ink, Math.cos(a / 8 * Math.PI) * e, Math.sin(a / 8 * Math.PI) * e);
    if (out) { k.globalCompositeOperation = 'source-in'; k.fillStyle = '#f1eff3'; k.fillRect(0, 0, ink.width, ink.height); c.drawImage(ink, 0, 0); return; }
    c.drawImage(art.canvas, 0, 0);
    c.setTransform(dpr * px, 0, 0, -dpr * px, dpr * W / 2, dpr * (h - 3)); c.fillStyle = '#35202e';
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * b.headH * .045, b.head[1] - b.headH * .07, Math.max(b.headH * .02, .8 / px), 0, 7); c.fill(); }   // two holes to breathe through
  }
  root.drawPerson = draw;
})(this);
