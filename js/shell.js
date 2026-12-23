// Shared header and footer. Runs right after <body> opens, so there is no flash.
const SITE = {
  // Put the company email here to switch the contact form on.
  email: '',
  pages: [['index.html', 'Home'], ['projects.html', 'Projects'], ['games.html', 'Games'], ['about.html', 'About Us']]
};
{
  const here = location.pathname.split('/').pop() || 'index.html';
  const links = SITE.pages.map(([u, t]) => `<a href="${u}"${u === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const home = document.body.classList.contains('home');
  document.documentElement.classList.add('js');

  document.currentScript.insertAdjacentHTML('afterend', `
    <div class="bar"></div>
    <header class="hdr"><div class="wrap in">
      <a class="logo" href="index.html" aria-label="Helynx home">
        <img class="m" src="assets/logo-mark.png" width="320" height="300" alt=""><img class="w" src="assets/logo-word.png" width="762" height="158" alt="HELYNX PVT (LTD)">
      </a>
      <button class="burger" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg></button>
      <nav class="nav" aria-label="Main"><span class="ind"></span>${links}<a class="btn" href="contact.html">${home ? 'Get Started' : 'Contact'}</a></nav>
    </div></header>`);

  // The logo intro plays once per visit, on the home page only.
  let seen = true;
  try { seen = sessionStorage.introSeen; sessionStorage.introSeen = 1; } catch (e) {}
  if (home && !seen) document.documentElement.classList.add('intro-on');

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('main').insertAdjacentHTML('afterend', `
      <footer class="ftr"><div class="wrap">
        <span>HELYNX PVT (LTD) — Technology<i>|</i>Systems<i>|</i>Solutions</span>
        <nav aria-label="Footer">${links}<a href="contact.html">Contact</a></nav>
        <span>© ${new Date().getFullYear()} Helynx</span>
      </div></footer>`);
  });
}
