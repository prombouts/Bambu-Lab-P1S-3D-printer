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
    const reads = new Map();
    movers.forEach((m) => { if (!reads.has(m.anchor)) reads.set(m.anchor, m.anchor.getBoundingClientRect()); });
    const progressReads = progressEls.map((el) => el.getBoundingClientRect());

    movers.forEach((m) => {
      const r = reads.get(m.anchor);
      if (r.bottom < -200 || r.top > vh + 200) return;
      const offset = r.top + r.height / 2 - vh / 2;
      m.el.style.transform = `translate3d(0, ${(-offset * m.speed * amplitude).toFixed(1)}px, 0)`;
    });

    header.classList.toggle('is-scrolled', scrollY > 24);
    progressEls.forEach((el, i) => {
      const r = progressReads[i];
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
      el.style.setProperty('--p', p.toFixed(3));
    });
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  request();

  // E-mail address: kept out of the HTML, decoded only when a visitor asks for it.
  const mail = document.querySelector('[data-mail]');
  if (mail) {
    const toggle = mail.querySelector('[data-mail-toggle]');
    const reveal = mail.querySelector('[data-mail-reveal]');
    const plate = mail.querySelector('[data-mail-plate]');
    const out = mail.querySelector('[data-mail-address]');
    const link = mail.querySelector('[data-mail-link]');
    const copy = mail.querySelector('[data-mail-copy]');
    const key = parseInt(mail.dataset.k, 16);
    const decode = (hex) => hex.match(/../g).map((h) => String.fromCharCode(parseInt(h, 16) ^ key)).reverse().join('');
    let address = '';

    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      address = decode(mail.dataset.u) + String.fromCharCode(64) + decode(mail.dataset.d);
      out.textContent = '';
      [...address].forEach((ch, i) => {
        const span = document.createElement('span');
        span.className = 'mail-char';
        span.style.setProperty('--i', i);
        span.textContent = ch;
        out.append(span);
      });
      plate.style.setProperty('--run', `${address.length * 60}ms`);
      link.href = ['mai', 'lto:'].join('') + address;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.hidden = true;
      reveal.hidden = false;
      link.focus({ preventScroll: true });
    }, { once: true });

    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address);
        copy.textContent = 'Gekopieerd';
      } catch {
        getSelection().selectAllChildren(out);
        copy.textContent = 'Geselecteerd, kopieer met Ctrl+C';
      }
      copy.classList.add('is-done');
      setTimeout(() => { copy.textContent = 'Kopieer adres'; copy.classList.remove('is-done'); }, 2500);
    });

    if (!reduceMotion) {
      const setTilt = (x, y) => {
        plate.style.setProperty('--mx', x.toFixed(3));
        plate.style.setProperty('--my', y.toFixed(3));
      };
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        plate.addEventListener('pointermove', (e) => {
          const r = plate.getBoundingClientRect();
          setTilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
        });
        plate.addEventListener('pointerleave', () => setTilt(0, 0));
      } else {
        // Touch screens: tilt the plate layers as it scrolls through the viewport.
        addEventListener('scroll', () => {
          if (reveal.hidden) return;
          requestAnimationFrame(() => {
            const r = plate.getBoundingClientRect();
            const y = (r.top + r.height / 2) / innerHeight - 0.5;
            setTilt(0, Math.max(-0.6, Math.min(0.6, y)));
          });
        }, { passive: true });
      }
    }
  }
})();
