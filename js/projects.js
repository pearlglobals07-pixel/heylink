// Project data, animated thumbnails and filters. Edit PROJECTS to change the cards.
const PROJECTS = [
  { t: 'Insight Dashboard', c: ['web', 'ai'], tags: ['React', 'AI'], art: ['dash', 0], d: 'Live reporting for software and operations teams.', more: 'Brings order, usage and team activity into one screen, with alerts when a number moves outside its normal range.' },
  { t: 'CRM Dashboard', c: ['web', 'ai'], tags: ['AI', 'Cloud'], art: ['dash', 1], d: 'Customer pipeline and decision support in one place.', more: 'Tracks each customer from first contact to renewal and suggests which conversations need attention next.' },
  { t: 'Cloud Architecture', c: ['cloud'], tags: ['Cloud'], art: ['cloud', 0], d: 'Visualised, scalable cloud infrastructure.', more: 'A map of services, databases and devices that shows how traffic moves and where capacity is needed.' },
  { t: 'AI Interface', c: ['ai'], tags: ['Python'], art: ['ai', 0], d: 'A clean chat interface for working with AI models.', more: 'Conversation history, saved prompts and model settings, laid out so that non-technical staff can use them.', cs: 1 },
  { t: 'AI Dashboard', c: ['ai'], tags: ['Python', 'React'], art: ['dash', 2], d: 'Model performance and data quality at a glance.', more: 'Shows accuracy, speed and data freshness for every model in use, with a full history behind each figure.' },
  { t: 'Cloud Connect', c: ['cloud'], tags: ['Cloud', 'API'], art: ['cloud', 1], d: 'Links apps, devices and data across cloud services.', more: 'One secure layer that connects separate systems, so data is entered once and is available everywhere.' },
  { t: 'AI Assistant Console', c: ['ai', 'web'], tags: ['AI', 'Web'], art: ['ai', 1], d: 'Build, test and manage AI assistants in one console.', more: 'Write instructions, try them against real questions and publish a new version when it is ready.' },
  { t: 'Experience Analytics', c: ['web'], tags: ['React'], art: ['dash', 3], d: 'See how people use a product, screen by screen.', more: 'Usage trends, journeys and drop-off points that show product teams what to improve first.' },
  { t: 'Cyber Helynx: Overdrive', c: ['game'], tags: ['Game', 'Sci-fi'], art: ['img', 'game-overdrive.jpg', '88% 20%'], d: 'High-performance sci-fi action title.', more: 'Our latest action game, set in a cybernetic warzone.', game: 1 },
  { t: 'Neon Ascent', c: ['game'], tags: ['Game', 'Cyber'], art: ['img', 'game-neon.jpg', '35% 20%'], d: 'Cyber-themed action game.', more: 'Climb a neon city one district at a time.', game: 1 },
  { t: 'Quantum Forge', c: ['game'], tags: ['Game', 'Strategy'], art: ['img', 'game-quantum.jpg', '50% 20%'], d: 'Sci-fi strategy game.', more: 'Command a crew of synthetics from the war table.', game: 1 },
  { t: 'Helix Hunter', c: ['game'], tags: ['Game', 'Shooter'], art: ['img', 'game-helix.jpg', '55% 20%'], d: 'Fast-paced shooter game.', more: 'Quick rounds, heavy fire and no time to stand still.', game: 1 }
];

const THUMB = {
  img: (f, pos) => `<img src="assets/${f}" alt="" loading="lazy" style="aspect-ratio:16/9;object-fit:cover;object-position:${pos}">`,
  frame: (title, body) => `<svg class="thumb" viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#0a1220"/>
    <rect width="62" height="180" fill="#0d1726"/><rect x="8" y="9" width="9" height="9" rx="2" fill="#8df51a"/><rect x="21" y="11" width="30" height="5" rx="2" fill="#dbe4ea"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="6" y="${28 + i * 16}" width="50" height="12" rx="3" fill="${i ? 'none' : '#1f3a22'}"/><rect x="11" y="${32 + i * 16}" width="4" height="4" rx="1" fill="${i ? '#5b6c7e' : '#8df51a'}"/><rect x="20" y="${32 + i * 16}" width="${20 + i * 7 % 12}" height="4" rx="2" fill="#5b6c7e"/>`).join('')}
    <rect x="70" y="8" width="90" height="10" rx="5" fill="#15202f"/><circle cx="306" cy="13" r="5" fill="#c4d0da"/><circle cx="293" cy="13" r="3" fill="#33445a"/>
    <text x="70" y="33">${title}</text>${body}</svg>`,
  dash: v => {
    const rnd = i => (Math.sin((i + 1) * 12.9 + v * 7.7) * 43758.5) % 1, r = i => Math.abs(rnd(i));
    const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#111c2c" stroke="#24344a" stroke-width=".7"/>`;
    const bars = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => { const k = h * (.35 + .65 * r(i)); return `<rect class="up" style="animation-delay:${i * .05}s" x="${x + i * w / n}" y="${y + h - k}" width="${w / n * .45}" height="${k}" rx="1" fill="${i % 3 ? '#39d98a' : '#8df51a'}"/>`; }).join('');
    const curve = (x, y, w, h, c) => { const p = Array.from({ length: 9 }, (_, i) => [x + i * w / 8, y + h * (.85 - .7 * r(i + 20) * (.4 + i / 13))]); const s = p.map(q => q.map(k => k.toFixed(1)).join()).join(' '); return `<polygon points="${x},${y + h} ${s} ${x + w},${y + h}" fill="${c}" opacity=".18"/><polyline class="draw" pathLength="1" points="${s}" fill="none" stroke="${c}" stroke-width="1.6"/>`; };
    const ring = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#24344a" stroke-width="5"/><g transform="rotate(-90 ${x} ${y})"><circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#35c8f0" stroke-width="5" pathLength="100" stroke-dasharray="${f} 100"/><circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#8df51a" stroke-width="5" pathLength="100" stroke-dasharray="${f * .55} 100"/></g><text x="${x}" y="${y + 3}" text-anchor="middle">${f}%</text>`;
    const list = (x, y, w, n) => Array.from({ length: n }, (_, i) => `<circle cx="${x + 4}" cy="${y + i * 11}" r="2.6" fill="#40566f"/><rect x="${x + 11}" y="${y - 2 + i * 11}" width="${w * .3}" height="3.5" rx="1.7" fill="#7f91a3"/><rect x="${x + w * .55}" y="${y - 2 + i * 11}" width="${w * (.15 + .25 * r(i + 40))}" height="3.5" rx="1.7" fill="${i % 2 ? '#39d98a' : '#40566f'}"/>`).join('');
    const L = [
      box(70, 40, 160, 70) + bars(78, 50, 148, 52, 14) + box(238, 40, 74, 70) + ring(275, 75, 20, 68) + box(70, 118, 160, 54) + list(76, 128, 145, 4) + box(238, 118, 74, 54) + list(243, 128, 62, 4),
      box(70, 40, 74, 44) + curve(76, 50, 62, 28, '#39d98a') + box(150, 40, 80, 44) + curve(156, 50, 68, 28, '#35c8f0') + box(238, 40, 74, 44) + ring(275, 62, 14, 81) + box(70, 92, 160, 80) + curve(76, 100, 148, 64, '#35d0c0') + box(238, 92, 74, 80) + list(243, 103, 62, 6),
      box(70, 40, 110, 62) + curve(76, 50, 98, 46, '#8df51a') + box(188, 40, 124, 62) + bars(195, 50, 114, 44, 12) + box(70, 110, 160, 62) + list(76, 121, 145, 5) + box(238, 110, 74, 62) + ring(275, 141, 18, 74),
      box(70, 40, 74, 56) + curve(76, 50, 62, 40, '#7aa7ff') + box(150, 40, 80, 56) + curve(156, 50, 68, 40, '#39d98a') + box(238, 40, 74, 56) + list(243, 51, 62, 4) + box(70, 104, 160, 68) + bars(78, 112, 148, 52, 16) + box(238, 104, 74, 68) + ring(275, 138, 20, 56)];
    return THUMB.frame(['Dashboard', 'Customers', 'Models', 'Overview'][v], L[v]);
  },
  ai: v => THUMB.frame(v ? 'Assistants' : 'AI Interface', `<rect x="70" y="40" width="164" height="132" rx="5" fill="#0f1928" stroke="#24344a" stroke-width=".7"/>
    <g class="spin" fill="none" stroke="#dfe8ee" stroke-width="1.3">${[0, 60, 120].map(a => `<ellipse cx="152" cy="68" rx="14" ry="6" transform="rotate(${a + v * 20} 152 68)"/>`).join('')}</g><circle cx="152" cy="68" r="2.5" fill="#8df51a"/>
    <text x="152" y="96" text-anchor="middle">How can I help?</text>
    ${[0, 1].map(i => `<rect x="80" y="${104 + i * 20}" width="144" height="16" rx="4" fill="#17243a"/><rect x="87" y="${110 + i * 20}" width="${90 - i * 22}" height="4" rx="2" fill="#8497aa"/>`).join('')}
    <rect x="80" y="148" width="144" height="16" rx="8" fill="none" stroke="#5b9a34"/><rect class="draw" x="88" y="154" width="50" height="4" rx="2" fill="#5b6c7e"/><circle cx="215" cy="156" r="5" fill="#8df51a"/>
    <rect x="242" y="40" width="70" height="132" rx="5" fill="#111c2c" stroke="#24344a" stroke-width=".7"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="249" y="${50 + i * 17}" width="${30 + i * 5 % 14}" height="4" rx="2" fill="#7f91a3"/><rect x="292" y="${48 + i * 17}" width="14" height="8" rx="4" fill="${(i + v) % 3 ? '#2b3c52' : '#5cc21c'}"/><circle cx="${(i + v) % 3 ? 296 : 302}" cy="${52 + i * 17}" r="2.8" fill="#fff"/>`).join('')}`),
  cloud: v => {
    const iso = (x, y, s, h, c) => `<path d="M${x} ${y - s / 2}l${s} ${s / 2}l${-s} ${s / 2}l${-s} ${-s / 2}z" fill="${c[0]}"/><path d="M${x - s} ${y}l${s} ${s / 2}v${h}l${-s} ${-s / 2}z" fill="${c[1]}"/><path d="M${x + s} ${y}l${-s} ${s / 2}v${h}l${s} ${-s / 2}z" fill="${c[2]}"/>`;
    const B = ['#6db6ff', '#1c4f9c', '#2a6fd0'], D = ['#2b3d55', '#16222f', '#1d2c3e'], ends = [[56, 78], [92, 48], [262, 46], [274, 92], [254, 140], [66, 132]];
    return `<svg class="thumb" viewBox="0 0 320 180" aria-hidden="true"><defs><radialGradient id="cg${v}"><stop stop-color="#1d3f74"/><stop offset="1" stop-color="#0a1220"/></radialGradient><linearGradient id="cl${v}" x2="0" y2="1"><stop stop-color="#c9ecff"/><stop offset="1" stop-color="#2f7fe0"/></linearGradient></defs>
      <rect width="320" height="180" fill="#0a1220"/><ellipse cx="160" cy="90" rx="150" ry="85" fill="url(#cg${v})" opacity=".7"/>
      ${ends.map(([x, y]) => `<path class="flow" d="M160 112L${x} ${y}" stroke="#8df51a" stroke-width="1" opacity=".8"/>`).join('')}
      ${[150, 160, 170].map(x => `<path class="flow" d="M${x} 120V66" stroke="#8fd0ff" stroke-width="1.6"/>`).join('')}
      ${iso(160, 138, 52, 7, D)}${[[160, 122], [140, 131], [180, 131], [160, 140], [120, 139], [200, 139], [140, 149], [180, 149]].map(([x, y]) => iso(x, y, 9, 8, B)).join('')}
      ${ends.map(([x, y], i) => `<g class="bob" style="animation-delay:${-i * .7}s">${iso(x, y, i % 2 ? 11 : 14, i % 2 ? 22 : 5, i % 2 ? B : D)}${i % 2 ? '' : `<path d="M${x - 13} ${y - 2}l13 -7v-14l-13 7z" fill="#4e9bf0"/>`}</g>`).join('')}
      <g class="bob"><path d="M128 66a14 14 0 0 1 2-28a22 22 0 0 1 41-9a17 17 0 0 1 22 16a11 11 0 0 1-2 21z" fill="url(#cl${v})"/><path d="M134 42a18 18 0 0 1 30-14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g></svg>`;
  }
};

const thumb = p => THUMB[p.art[0]](...p.art.slice(1));
const projectCard = (p, i) => `<article class="card rv${(i + (i >> 2)) % 2 ? '' : ' hot'}" data-i="${PROJECTS.indexOf(p)}">
  <div class="shot">${thumb(p)}</div>
  <div class="tx"><h3>${p.t}</h3><p>${p.d}</p>
    <div class="foot"><div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
    <button class="link" aria-label="${p.cs ? 'Case study' : 'View project'}: ${p.t}">${p.cs ? 'Case Study' : 'View Project'}</button></div></div></article>`;

{
  const list = $('#projects'), few = $('#featured');
  if (few) { few.innerHTML = [0, 2, 3].map((n, i) => projectCard(PROJECTS[n], i)).join(''); reveal(few); }
  if (list) {
    const show = cat => { list.innerHTML = PROJECTS.filter(p => cat === 'all' || p.c.includes(cat)).map(projectCard).join(''); reveal(list); };
    const want = new URLSearchParams(location.search).get('type');
    const btns = $$('.filters button');
    const pick = b => { btns.forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.c); };
    btns.forEach(b => b.addEventListener('click', () => pick(b)));
    pick(btns.find(b => b.dataset.c === want) || btns[0]);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.link');
    const c = b && b.closest('[data-i]');
    if (!c) return;
    const p = PROJECTS[c.dataset.i];
    openDialog(`<div class="dl"><div class="shot">${thumb(p)}</div><div><h2 class="chrome">${p.t}</h2><p>${p.d} ${p.more}</p>
      <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="row"><a class="btn go" href="${p.game ? 'games.html' : 'contact.html'}">${p.game ? 'See our games' : 'Discuss a project like this'}</a></div></div></div>`, p.t);
  });
}
