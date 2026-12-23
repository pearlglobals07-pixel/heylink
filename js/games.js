// Games page: cards, details, and a small playable arcade teaser.
const GAMES = {
  overdrive: { t: 'Cyber Helynx: Overdrive', img: 'game-overdrive.jpg', pos: '85% 20%', c: '#9dff2e', e: '#ff4df0', tags: ['Sci-fi', 'Action'], s: 'High-performance sci-fi action title', d: 'Enter the cybernetic warzone. Lead an armoured strike unit through neon streets where every machine has been turned against you.' },
  neon: { t: 'Neon Ascent', img: 'game-neon.jpg', pos: '35% 15%', c: '#9dff2e', e: '#c94dff', tags: ['Cyber', 'Action'], s: 'Cyber-themed action game', d: 'Fight upward through a vertical neon city, one district at a time, and take back the tower at the top.' },
  quantum: { t: 'Quantum Forge', img: 'game-quantum.jpg', pos: '50% 20%', c: '#5df0ff', e: '#ffb13d', tags: ['Sci-fi', 'Strategy'], s: 'Sci-fi strategy game', d: 'Plan around the war table, build your crew of synthetics and choose which fights are worth having.' },
  helix: { t: 'Helix Hunter', img: 'game-helix.jpg', pos: '55% 20%', c: '#7dffce', e: '#ff5a36', tags: ['Cyber', 'Shooter'], s: 'Fast-paced shooter game', d: 'Quick rounds, heavy fire and no time to stand still. Track the helix units before they track you.' }
};

{
  $('#games').innerHTML = ['neon', 'quantum', 'helix'].map(k => { const g = GAMES[k]; return `<article class="card game rv">
    <div class="shot"><img src="assets/${g.img}" alt="${g.t} artwork" style="object-position:${g.pos}"><div class="tags">${g.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></div>
    <div class="tx"><h3>${g.t}</h3><p>${g.s}</p><div class="row"><button class="btn go pill" data-play="${k}">Play Now</button><button class="btn pill" data-info="${k}">View Details</button></div></div></article>`; }).join('');
  reveal($('#games'));

  document.addEventListener('click', e => {
    const p = e.target.closest('[data-play]'), i = e.target.closest('[data-info]');
    if (p) play(GAMES[p.dataset.play]);
    if (i) {
      const k = i.dataset.info, g = GAMES[k];
      openDialog(`<div class="dl"><div class="shot"><img src="assets/${g.img}" alt="" style="object-position:${g.pos}"></div><div><h2 class="chrome">${g.t}</h2><p>${g.d}</p><div class="tags">${g.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div><div class="row"><button class="btn go pill" data-play="${k}">Play Now</button></div></div></div>`, g.t);
    }
  });

  // hero art follows the pointer
  const bg = $('.ghero .bg');
  if (!CALM) $('.ghero').addEventListener('pointermove', e => {
    bg.style.transition = 'transform .5s ease-out';
    bg.style.transform = `translate(${(e.clientX / innerWidth - .5) * -26}px,${(e.clientY / innerHeight) * -18}px)`;
  });
}

function play(G) {
  let run = true;
  const keys = new Set(), MOVE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' ', 'Enter'];
  const key = e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!MOVE.includes(k) || e.target.closest?.('.x')) return;
    e.preventDefault();
    if (e.type === 'keydown') { if (!e.repeat && (k === ' ' || k === 'Enter') && mode !== 'on') start(); keys.add(k); aim = null; } else keys.delete(k);
  };
  let mode = 'ready', aim = null;
  openDialog(`<div class="play"><h2>${G.t}</h2><canvas width="800" height="450" tabindex="0" aria-label="Arcade teaser game"></canvas>
    <p>Browser teaser. Move with the arrow keys, WASD, mouse or finger. Your ship fires by itself.</p></div>`, G.t,
    () => { run = false; removeEventListener('keydown', key); removeEventListener('keyup', key); });
  addEventListener('keydown', key); addEventListener('keyup', key);

  const cv = $('canvas', dlg), g = cv.getContext('2d'), W = 800, H = 450, art = new Image();
  art.src = 'assets/' + G.img;
  cv.focus({ preventScroll: true });
  let me, shots, foes, bits, score, lives, time, fire, spawn, hurt, best = 0;
  try { best = +localStorage['best ' + G.t] || 0; } catch (e) {}
  const reset = () => { me = { x: 130, y: H / 2, tilt: 0 }; shots = []; foes = []; bits = []; score = 0; lives = 3; time = 0; fire = 0; spawn = 0; hurt = 0; };
  const start = () => { reset(); mode = 'on'; };
  reset();
  const at = e => { const r = cv.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => { at(e); if (mode !== 'on') start(); });
  cv.addEventListener('pointermove', at);

  const burst = (x, y, c, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 220; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .7, c }); } };
  const poly = (p, f, s) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 1.5; g.stroke(); } };
  const text = (s, x, y, z, c = '#fff', a = 'center') => { g.font = `700 ${z}px Anybody, Arial Black, sans-serif`; g.textAlign = a; g.fillStyle = c; g.fillText(s, x, y); };

  const step = d => {
    time += d; hurt -= d;
    let dx = (keys.has('ArrowRight') || keys.has('d')) - (keys.has('ArrowLeft') || keys.has('a'));
    let dy = (keys.has('ArrowDown') || keys.has('s')) - (keys.has('ArrowUp') || keys.has('w'));
    const oy = me.y;
    if (aim) { me.x += (aim[0] - me.x) * Math.min(1, d * 9); me.y += (aim[1] - me.y) * Math.min(1, d * 9); }
    else { me.x += dx * 340 * d; me.y += dy * 340 * d; }
    me.x = Math.max(40, Math.min(W * .7, me.x)); me.y = Math.max(50, Math.min(H - 30, me.y));
    me.tilt += (Math.max(-1, Math.min(1, (me.y - oy) / d / 300)) - me.tilt) * Math.min(1, d * 10);
    if ((fire -= d) < 0) { fire = .15; shots.push({ x: me.x + 34, y: me.y }); }
    if ((spawn -= d) < 0) {
      spawn = Math.max(.3, .95 - time * .012);
      const big = Math.random() < Math.min(.3, time / 120);
      foes.push({ x: W + 40, y: 60 + Math.random() * (H - 110), r: big ? 30 : 17, hp: big ? 6 : 2, v: (big ? 90 : 150) + Math.random() * 90 + time * 2, p: Math.random() * 6, a: Math.random() * 70 });
    }
    shots.forEach(s => s.x += 760 * d);
    foes.forEach(f => {
      f.x -= f.v * d; f.y += Math.sin(time * 2.4 + f.p) * f.a * d;
      for (const s of shots) if (!s.dead && Math.hypot(s.x - f.x, s.y - f.y) < f.r + 6) { s.dead = 1; f.hp--; burst(s.x, s.y, '#fff', 3); }
      if (f.hp <= 0) { f.dead = 1; score += f.r > 20 ? 50 : 10; burst(f.x, f.y, G.e, 22); }
      else if (hurt < 0 && Math.hypot(me.x - f.x, me.y - f.y) < f.r + 15) {
        f.dead = 1; lives--; hurt = 1.4; burst(me.x, me.y, G.c, 34);
        if (!lives) { mode = 'over'; if (score > best) { best = score; try { localStorage['best ' + G.t] = best; } catch (e) {} } }
      }
    });
    shots = shots.filter(s => !s.dead && s.x < W + 20); foes = foes.filter(f => !f.dead && f.x > -50);
  };

  const draw = (t, d) => {
    g.fillStyle = '#050a13'; g.fillRect(0, 0, W, H);
    if (art.naturalWidth) {
      const k = Math.max(W * 1.15 / art.naturalWidth, H * 1.15 / art.naturalHeight), w = art.naturalWidth * k, h = art.naturalHeight * k;
      g.globalAlpha = mode === 'on' ? .22 : .5; g.drawImage(art, (W - w) * (G === GAMES.overdrive ? .85 : .5) + Math.sin(t / 4000) * 20, (H - h) / 2, w, h); g.globalAlpha = 1;
    }
    g.lineWidth = 2;
    for (let i = 0; i < 46; i++) { // speed lines
      const z = 1 + i % 3, x = W - ((t * .12 * z * (mode === 'on' ? 2 : 1) + i * 97) % (W + 60)), y = (i * 71) % H;
      g.globalAlpha = .12 * z; g.strokeStyle = i % 4 ? '#cfe6ff' : G.c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12 * z, y); g.stroke();
    }
    g.globalAlpha = 1;
    for (const s of shots) { g.fillStyle = G.c + '55'; g.fillRect(s.x - 22, s.y - 4, 30, 8); g.fillStyle = '#fff'; g.fillRect(s.x - 8, s.y - 1.5, 16, 3); }
    for (const f of foes) { // drones: armour plates around one eye
      g.save(); g.translate(f.x, f.y); const r = f.r;
      g.save(); g.rotate(Math.sin(t / 300 + f.p) * .25);
      poly([[-r * 1.1, 0], [-r * .3, -r], [r * .9, -r * .8], [r * .5, 0]], '#8894a3', '#e4ebf2'); poly([[-r * 1.1, 0], [-r * .3, r], [r * .9, r * .8], [r * .5, 0]], '#3c4756', '#98a5b3');
      g.restore();
      g.fillStyle = G.e + '55'; g.beginPath(); g.arc(-r * .2, 0, r * .6, 0, 7); g.fill(); g.fillStyle = G.e; g.beginPath(); g.arc(-r * .2, 0, r * .34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * .3, -r * .08, r * .12, 0, 7); g.fill();
      g.restore();
    }
    if (mode !== 'over' && (hurt < 0 || t % 160 < 90)) { // ship in the logo's silver and green
      g.save(); g.translate(me.x, me.y); g.rotate(me.tilt * .35);
      const fl = 18 + Math.random() * 16; poly([[-22, -5], [-22 - fl, 0], [-22, 5]], G.c + 'aa'); poly([[-22, -2.5], [-22 - fl * .5, 0], [-22, 2.5]], '#fff');
      poly([[-26, -22], [-6, -22], [16, -4], [-18, -4]], '#dfe6ec', '#fff'); poly([[-26, 22], [-6, 22], [16, 4], [-18, 4]], '#66727f', '#aab6c2');
      poly([[-22, -7], [12, -7], [36, 0], [12, 7], [-22, 7]], '#aeb9c4', '#fff'); poly([[-8, -4], [10, -4], [20, 0], [4, 4], [-14, 4]], G.c);
      g.restore();
    }
    bits = bits.filter(b => (b.l -= d) > 0);
    for (const b of bits) { b.x += b.vx * d; b.y += b.vy * d; g.globalAlpha = b.l / .7; g.fillStyle = b.c; g.fillRect(b.x - 2, b.y - 2, 4, 4); }
    g.globalAlpha = 1;
    if (mode === 'on') {
      text('Score ' + score, 20, 32, 20, '#fff', 'left'); text('Best ' + Math.max(best, score), W - 20, 32, 20, '#b9c5cf', 'right');
      for (let i = 0; i < 3; i++) poly([[374 + i * 24, 18], [390 + i * 24, 18], [382 + i * 24, 34], [366 + i * 24, 34]], i < lives ? G.c : '#39444f');
    } else {
      g.fillStyle = '#050a1399'; g.fillRect(0, 0, W, H);
      text(mode === 'over' ? 'Ship down' : 'Ready, pilot?', W / 2, 200, 46);
      text(mode === 'over' ? `Score ${score}   Best ${best}` : 'Destroy the drones. You have three lives.', W / 2, 244, 20, '#d5dee6');
      text('Click, tap or press Enter to ' + (mode === 'over' ? 'retry' : 'start'), W / 2, 296, 20, G.c);
    }
  };

  let last = performance.now();
  const loop = t => {
    if (!run) return;
    const d = Math.min(.04, Math.max(.001, (t - last) / 1000)); last = t;
    if (mode === 'on') step(d);
    draw(t, d);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
