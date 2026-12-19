// Mobile menu and current-section highlighting. No other scripts run on this site.
{
  const menu = document.getElementById('menu');
  const nav = document.getElementById('nav');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  });

  const links = [...nav.querySelectorAll('a')];
  const map = { research: 'experience', certifications: 'skills', simulator: 'projects' };
  const watch = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const id = map[en.target.id] || en.target.id;
      for (const a of links) a.classList.toggle('on', a.getAttribute('href') === '#' + id);
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => watch.observe(s));

  document.getElementById('year').textContent = new Date().getFullYear();
}
