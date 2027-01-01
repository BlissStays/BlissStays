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

  // The figures roll into place like a counter, once. Each digit is a strip of numbers
  // placed exactly where the real digit sits, and the real text comes back at the end.
  function prepare(b) {
    const text = b.textContent, size = parseFloat(getComputedStyle(b).fontSize), box = b.getBoundingClientRect(), node = b.firstChild;
    const places = Array.from(text, (char, i) => {
      const r = document.createRange();
      r.setStart(node, i);
      r.setEnd(node, i + 1);
      const at = r.getBoundingClientRect();
      return { char, left: (at.left - box.left) / size, width: at.width / size };
    });
    b.innerHTML = `<i class="vh">${text}</i>`;
    b.classList.add('rolling');
    let n = 0;
    places.forEach(({ char, left, width }) => {
      const cell = document.createElement('i');
      cell.className = 'cell';
      cell.setAttribute('aria-hidden', 'true');
      cell.style.cssText = `left:${left}em;width:${width}em`;
      if (/\d/.test(char)) {
        n += 1;
        const steps = Math.min(n, 3) * 10 + Number(char);
        cell.innerHTML = `<i class="strip" style="--steps:${steps};--time:${1500 + n * 220}ms">${Array.from({ length: steps + 1 }, (_, k) => `<i>${k % 10}</i>`).join('')}</i>`;
      } else cell.textContent = char;
      b.append(cell);
    });
    return () => {
      b.classList.add('go');
      setTimeout(() => { b.textContent = text; b.classList.remove('rolling', 'go'); }, 1600 + n * 220);
    };
  }
  const figures = document.querySelector('.figures');
  if (figures.getBoundingClientRect().top > window.innerHeight) document.fonts.ready.then(() => {
    const starts = Array.from(figures.querySelectorAll('b'), prepare);
    const seen = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      seen.disconnect();
      starts.forEach(start => start());
    }, { threshold: .6 });
    seen.observe(figures);
  });
})();
