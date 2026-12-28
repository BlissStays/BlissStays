/* Homepage: benefits and reviews. */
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
