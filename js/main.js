// Behaviour shared by every page.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- header: menu, sliding indicator, scroll state ----
{
  const hdr = $('.hdr'), nav = $('.nav'), ind = $('.ind'), burger = $('.burger'), bar = $('.bar');
  const links = $$('.nav a:not(.btn)');
  const cur = links.find(a => a.hasAttribute('aria-current'));
  const move = a => {
    if (!a) { ind.style.width = 0; return; }
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  links.forEach(a => a.addEventListener('pointerenter', () => move(a)));
  nav.addEventListener('pointerleave', () => move(cur));
  new ResizeObserver(() => move(cur)).observe(nav);
  document.fonts.ready.then(() => move(cur));

  const setMenu = on => { hdr.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
  burger.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const promo = $('.promo > img');
  const onScroll = () => {
    hdr.classList.toggle('small', scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (promo && !CALM) {
      const r = promo.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      promo.style.transform = `translateY(${Math.max(-1, Math.min(1, p)) * -6}%)`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---- reveal on scroll ----
const revealer = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); }
}), { threshold: .12 });
function reveal(root = document) {
  $$('.rv, .steps', root).forEach(el => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--d', Math.min(i % 4, 3) * .09 + 's');
    revealer.observe(el);
  });
}
reveal();

// ---- card tilt and light ----
if (!CALM && matchMedia('(hover: hover)').matches) {
  document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.card');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--ry', (x - .5) * 9 + 'deg');
    c.style.setProperty('--rx', (.5 - y) * 9 + 'deg');
    c.style.setProperty('--mx', x * 100 + '%');
    c.style.setProperty('--my', y * 100 + '%');
    if (!c.dataset.t) {
      c.dataset.t = 1;
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    }
  });
}

// ---- dialog ----
let onDialogClose = null;
const dlg = document.createElement('dialog');
document.body.append(dlg);
function openDialog(html, label, onClose) {
  dlg.innerHTML = `<button class="x" aria-label="Close">✕</button>${html}`;
  dlg.setAttribute('aria-label', label);
  onDialogClose = onClose || null;
  if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
dlg.addEventListener('close', () => { onDialogClose?.(); onDialogClose = null; dlg.innerHTML = ''; });

// ---- drifting green sparks behind the page ----
{
  const cv = document.createElement('canvas');
  cv.id = 'dust';
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  let W, H, P = [];
  const size = () => {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    P = Array.from({ length: Math.min(60, W / 22) }, () => ({
      x: Math.random() * W, y: Math.random() * H, s: .3 + Math.random() * 1.1, l: 2 + Math.random() * 7, p: Math.random() * 6
    }));
  };
  const draw = t => {
    g.clearRect(0, 0, W, H);
    g.lineCap = 'round';
    for (const p of P) {
      p.y -= p.s * .45; p.x += Math.sin(t / 1800 + p.p) * .25;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      // brighter near the sides, so text stays clean
      const side = Math.abs(p.x / W - .5) * 2;
      g.globalAlpha = (.12 + .75 * side * side) * (.55 + .45 * Math.sin(t / 500 + p.p));
      g.strokeStyle = p.s > 1 ? '#d2ff8a' : '#7fe02a';
      g.lineWidth = p.s * 1.7;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.l * .5, p.y + p.l); g.stroke();
    }
    if (!CALM) requestAnimationFrame(draw);
  };
  addEventListener('resize', size);
  size(); requestAnimationFrame(draw);
}

// ---- contact form ----
{
  const f = $('#contact');
  f?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f), note = $('#note');
    if (!SITE.email) { note.textContent = 'This form is not connected to an inbox yet, so nothing was sent.'; return; }
    const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`;
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Website enquiry: ' + d.get('topic'))}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app is opening with the message ready to send.';
  });
}
