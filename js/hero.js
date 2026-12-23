// Home hero: a small 3D scene (network, cube, metal parts) drawn on a 2D canvas.
{
  const cv = $('#scene'), g = cv.getContext('2d');
  let W = 0, H = 0, S = 1, mx = 0, my = 0, tx = 0, ty = 0, visible = true;
  const { sin, cos, PI, hypot, max, min } = Math;

  new ResizeObserver(() => {
    const d = min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    S = min(W / 4.3, H / 4.1);
    if (CALM) frame(2600);
  }).observe(cv);
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });

  const rot = ([x, y, z], [a, b, c]) => {           // rotate around x, y, then z
    let t = y * cos(a) - z * sin(a); z = y * sin(a) + z * cos(a); y = t;
    t = x * cos(b) + z * sin(b); z = -x * sin(b) + z * cos(b); x = t;
    return [x * cos(c) - y * sin(c), x * sin(c) + y * cos(c), z];
  };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
  let cam = [0, 0, 0];
  const view = p => rot(p, cam);
  const proj = p => { const k = 6 / (6 + p[2]); return [W / 2 + p[0] * S * k, H * .47 + p[1] * S * k, k]; };

  // --- network ---
  const hex = (r, z) => Array.from({ length: 6 }, (_, i) => [r * sin(i * PI / 3), -r * cos(i * PI / 3), typeof z === 'function' ? z(i) : z]);
  const nodes = [...hex(1.62, 0), ...hex(.95, i => i % 2 ? .45 : -.45), [0, 0, 0]];
  const edges = [];
  for (let i = 0; i < 6; i++) {
    const n = (i + 1) % 6;
    edges.push([i, n, 2], [6 + i, 6 + n, 1], [i, 6 + i, 1], [12, 6 + i, 2], [i, 6 + n, .5], [6 + i, 6 + (i + 2) % 6, .5]);
  }
  const packets = Array.from({ length: 14 }, (_, i) => ({ e: edges[(i * 7) % edges.length], o: i / 14, v: .25 + (i % 4) * .08 }));
  const cloud = Array.from({ length: 170 }, () => {  // dotted sphere shell
    const u = Math.random() * 2 - 1, a = Math.random() * 2 * PI, r = 1.25 + Math.random() * .12, q = Math.sqrt(1 - u * u);
    return [r * q * cos(a), r * u, r * q * sin(a)];
  });

  // --- solid parts: a flat outline pushed to a depth ---
  const sq = r => [[-r, -r], [r, -r], [r, r], [-r, r]];
  const chev = [[-.42, -.2], [0, .04], [.42, -.2], [.42, .02], [0, .26], [-.42, .02]];
  const faces = [];
  const solid = (poly, d, pos, r, lime) => {
    const at = (p, z) => view(add(rot([p[0], p[1], z], r), pos));
    const f = poly.map(p => at(p, -d / 2)), b = poly.map(p => at(p, d / 2));
    faces.push([f, lime], [[...b].reverse(), lime]);
    poly.forEach((_, i) => { const n = (i + 1) % poly.length; faces.push([[f[i], b[i], b[n], f[n]], lime]); });
  };
  const L = [-.45, -.75, -.5];
  const paint = ([p, lime]) => {
    const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], v = [p[2][0] - p[1][0], p[2][1] - p[1][1], p[2][2] - p[1][2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const q = hypot(...n) || 1; n = n.map(a => a / q);
    if (n[2] > 0.02) n = n.map(a => -a);
    const s = max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), P = p.map(proj);
    const xs = P.map(a => a[0]), ys = P.map(a => a[1]);
    const gr = g.createLinearGradient(min(...xs), min(...ys), max(...xs), max(...ys));
    const c = k => lime ? `rgb(${50 + 130 * k},${120 + 135 * k},${10 + 50 * k})` : `rgb(${22 + 218 * k},${30 + 215 * k},${38 + 212 * k})`;
    gr.addColorStop(0, c(min(1, s + .22))); gr.addColorStop(.55, c(s * .72)); gr.addColorStop(1, c(min(1, s * .9 + .08)));
    path(P); g.fillStyle = gr; g.fill();
    g.strokeStyle = lime ? '#dcff9a' : '#e8f0f690'; g.lineWidth = .8; g.stroke();
  };
  const path = P => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const line = (a, b, w, c, o) => { g.globalAlpha = o; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const glow = (p, r, c, o = 1) => {
    const k = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    k.addColorStop(0, c); k.addColorStop(1, 'transparent');
    g.globalAlpha = o; g.fillStyle = k; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill();
  };

  function frame(ms) {
    const t = ms / 1000, intro = CALM ? 1 : min(1, t / 2.2), open = 1 - (1 - intro) ** 3;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    g.clearRect(0, 0, W, H);

    // floor grid
    cam = [-.1 - my * .15, mx * .4, 0];
    for (let i = -7; i <= 7; i++) {
      const z = ((i + (t * .35) % 1) * .5), f = 1 - Math.abs(i) / 7.5;
      const a = proj(view([-3.2, 1.95, z])), b = proj(view([3.2, 1.95, z]));
      const gr = g.createLinearGradient(a[0], 0, b[0], 0);
      gr.addColorStop(0, 'transparent'); gr.addColorStop(.5, '#66c22c'); gr.addColorStop(1, 'transparent');
      line(a, b, 1, gr, .5 * f);
      line(proj(view([i * .45, 1.95, -3])), proj(view([i * .45, 1.95, 3])), 1, '#5fae30', .22 * f);
    }

    cam = [.08 - my * .6, sin(t * .35) * .55 + mx * 1.1, 0];
    const c = view([0, 0, 0]);
    glow(proj(c), S * 1.7, '#4fbf2044', .9);

    const V = nodes.map(n => view(n.map(a => a * open))), P = V.map(proj);

    const a = t * .25;
    for (const q of cloud) {
      const p = view(rot(q.map(k => k * open), [0, a, .3]));
      const s = proj(p); g.globalAlpha = p[2] < 0 ? .75 : .25; g.fillStyle = '#b9f0c8'; g.fillRect(s[0], s[1], 1.5, 1.5);
    }
    for (const [i, j, w] of edges) {
      const depth = .55 - (V[i][2] + V[j][2]) * .25;
      line(P[i], P[j], w * .8, w === 2 ? '#8df51a' : '#c9e8d0', min(1, max(.12, depth * (w === 2 ? 1.3 : .75))));
      if (w === 2) line(P[i], P[j], 6, '#8df51a', .1);
    }
    // data moving along the links
    for (const k of packets) {
      const f = (t * k.v + k.o) % 1, [i, j] = k.e;
      const p = [P[i][0] + (P[j][0] - P[i][0]) * f, P[i][1] + (P[j][1] - P[i][1]) * f];
      glow(p, 9, '#c9ff66', .9); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(p[0] - 1.2, p[1] - 1.2, 2.4, 2.4);
    }
    // glass spheres
    V.forEach((v, i) => {
      const [x, y, k] = P[i];
      if (i < 6) { glow([x, y], 14, '#a8ff3a', .8); g.globalAlpha = 1; g.fillStyle = '#d8ff9c'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
      else if (i < 12) {
        const r = S * .125 * k, gr = g.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, '#a9bdb8'); gr.addColorStop(.8, '#2d4a3f'); gr.addColorStop(1, '#a5e58a');
        g.globalAlpha = .95; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    });

    // metal parts fly in, then hover
    faces.length = 0;
    const far = (1 - open) * 3, h = i => sin(t * 1.1 + i) * .05;
    for (let i = 0; i < 4; i++) solid(sq(.34 + (i % 2) * .05), .05, [1.28 + i * .13 + far, -1.12 - i * .07 + h(0), .3 - i * .2 * (1 + .25 * sin(t))], [.15, -.6, 0], i === 2);
    solid(sq(.13), .16, [1.7 + far, -1.36 + h(0), -.55], [.15, -.6, 0], true);
    solid(chev, .34, [0, 1.62 + far + h(2), -.1], [-.5, 0, 0], false);
    solid(chev, .34, [0, 1.84 + far + h(2), -.1], [-.5, 0, 0], true);
    solid(chev, .3, [1.38 + far, .98 + h(4), 0], [-.35, -.5, 0], false);
    solid(chev, .3, [1.38 + far, 1.2 + h(4), 0], [-.35, -.5, 0], true);
    g.globalAlpha = 1; g.lineJoin = 'round';
    faces.map(f => [f[0].reduce((s, p) => s + p[2], 0) / f[0].length, f]).sort((x, y) => y[0] - x[0]).forEach(f => paint(f[1]));

    // glass cube at the centre
    faces.length = 0;
    solid(sq(.25 * open), .5 * open, [0, 0, 0], [t * .5, t * .7, 0], false);
    faces.sort((x, y) => y[0].reduce((s, p) => s + p[2], 0) - x[0].reduce((s, p) => s + p[2], 0));
    glow(P[12], S * .75, '#b6ffb0', .5 + .15 * sin(t * 2));
    g.globalAlpha = .62; faces.forEach(paint);
    g.globalAlpha = 1;

    if (!CALM) visible ? requestAnimationFrame(frame) : (paused = true);
  }
  let paused = false;
  const watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && paused) { paused = false; requestAnimationFrame(frame); } });
  watcher.observe(cv);
  if (!CALM) requestAnimationFrame(frame);

  // typing code windows
  const src = [
`const core = new Engine({
  mode: 'realtime',
  nodes: 12
})

core.link(systems)
core.on('data', d => {
  render(d.stream)
})

await core.start()`,
`export function build(app) {
  const plan = design(app)
  const code = write(plan)

  test(code)
  if (code.ok) {
    ship(code)
  }
  return monitor(app)
}`];
  $$('.code').forEach((el, i) => {
    if (CALM) { el.textContent = src[i]; return; }
    let n = 0;
    setInterval(() => { if (!visible) return; n = (n + 1) % (src[i].length + 90); el.textContent = src[i].slice(0, n) + (n % 12 < 7 ? '▌' : ''); }, 42 + i * 9);
  });
}
