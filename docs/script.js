(() => {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-toggle-label').textContent = open ? 'Sluiten' : 'Menu';
    menu.classList.toggle('is-open', open);
    header.classList.toggle('menu-active', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 821px)').addEventListener('change', () => setMenu(false));

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each moving element is measured against its section, so its own transform never feeds back.
  const movers = reduceMotion ? [] : [...document.querySelectorAll('[data-speed]')].map((el) => ({
    el,
    speed: parseFloat(el.dataset.speed) || 0,
    anchor: el.closest('section') || el.parentElement,
  }));
  const progressEls = reduceMotion ? [] : [...document.querySelectorAll('[data-progress]')];

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    const amplitude = innerWidth < 820 ? 0.5 : 1;
    header.classList.toggle('is-scrolled', scrollY > 24);

    const reads = movers.map((m) => m.anchor.getBoundingClientRect());
    movers.forEach((m, i) => {
      const r = reads[i];
      if (r.bottom < -200 || r.top > vh + 200) return;
      const offset = r.top + r.height / 2 - vh / 2;
      m.el.style.transform = `translate3d(0, ${(-offset * m.speed * amplitude).toFixed(1)}px, 0)`;
    });

    progressEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
      el.style.setProperty('--p', p.toFixed(3));
    });
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  update();
})();
