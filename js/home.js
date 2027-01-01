/* Homepage: opening light, figures, benefits and reviews. */
(function () {
  const list = document.querySelector('.benefits'), all = document.getElementById('wayAll');
  list.classList.add('few');
  all.hidden = false;
  all.addEventListener('click', () => {
    const few = list.classList.toggle('few');
    all.textContent = few ? `View all ${list.children.length}` : 'View less';
    all.setAttribute('aria-expanded', String(!few));
  });

  const quotes = Array.from(document.querySelectorAll('.quotes li')), count = document.getElementById('quoteCount'), box = document.querySelector('.quotes');
  let now = 0;
  function show(i) {
    now = (i + quotes.length) % quotes.length;
    quotes.forEach((q, n) => q.classList.toggle('on', n === now));
    count.textContent = `${now + 1} / ${quotes.length}`;
  }
  document.documentElement.classList.remove('no-js');
  document.getElementById('quotePrev').addEventListener('click', () => show(now - 1));
  document.getElementById('quoteNext').addEventListener('click', () => show(now + 1));
  let x = null;
  box.addEventListener('pointerdown', e => { x = e.clientX; });
  window.addEventListener('pointerup', e => {
    if (x !== null && Math.abs(e.clientX - x) > 45) show(now + (e.clientX < x ? 1 : -1));
    x = null;
  });
  window.addEventListener('pointercancel', () => { x = null; });
  show(0);
})();
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // A soft light follows the mouse across the opening photo.
  const hero = document.querySelector('.hero');
  if (window.matchMedia('(hover: hover)').matches) {
    let frame = 0;
    hero.addEventListener('pointermove', e => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        hero.style.setProperty('--x', `${e.clientX - box.left}px`);
        hero.style.setProperty('--y', `${e.clientY - box.top}px`);
        hero.classList.add('lit');
      });
    });
    hero.addEventListener('pointerleave', () => { cancelAnimationFrame(frame); hero.classList.remove('lit'); });
  }

  // The figures count up once. The real numbers are in the page, so nothing is lost without this.
  const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    const text = target.textContent, end = parseInt(text.replace(/\D/g, ''), 10), start = performance.now();
    (function step(t) {
      const p = Math.min(Math.max((t - start) / 800, 0), 1);
      target.textContent = p < 1 ? Math.round(end * (1 - (1 - p) ** 3)).toLocaleString('en-GB') + '+' : text;
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }), { threshold: .6 });
  document.querySelectorAll('.figures b').forEach(b => seen.observe(b));
})();
