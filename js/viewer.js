/* Photo viewer. Works for every [data-photos] set on the page. */
(function () {
  const viewer = document.getElementById('bd-lb');
  if (!viewer) return;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('.lb-stage', viewer), counter = $('.lb-count', viewer), SLIDE_MS = 400;
  let photos = [], slides = [], count = 1, pos = 0, target = 0, raf = 0, drag = null, opener = null;
  const mod = n => ((n % count) + count) % count;

  // pos is the photo on show; the counter is always worked out from it
  function render() {
    slides.forEach(({ slide, img }, i) => {
      const away = mod(i - pos + count / 2) - count / 2;
      slide.style.visibility = Math.abs(away) < 1 ? 'visible' : 'hidden';
      slide.style.transform = `translate3d(${away * 100}%, 0, 0)`;
      if (Math.abs(away) <= 1 && !img.src) img.src = photos[i].src; // this one and its neighbours
    });
    counter.textContent = `${mod(Math.round(pos)) + 1} / ${count}`;
  }
  function slideTo(to) {
    cancelAnimationFrame(raf);
    target = to;
    if (reduce.matches || pos === to) { pos = to; render(); return; }
    const from = pos, start = performance.now();
    (function frame(now) {
      const t = Math.min(1, Math.max(0, (now - start) / SLIDE_MS));
      pos = t === 1 ? to : from + (to - from) * (1 - Math.pow(1 - t, 3));
      render();
      if (t < 1) raf = requestAnimationFrame(frame);
    })(start);
  }
  function open(set, src) {
    opener = document.activeElement;
    cancelAnimationFrame(raf);
    photos = Array.from($('[data-list]', set).querySelectorAll('a'), a => ({ src: a.getAttribute('href'), alt: a.textContent }));
    count = photos.length;
    stage.replaceChildren();
    slides = photos.map(photo => {
      const slide = document.createElement('div'), img = new Image();
      slide.className = 'lb-slide';
      img.alt = photo.alt;
      img.draggable = false;
      slide.append(img);
      stage.append(slide);
      return { slide, img };
    });
    pos = target = Math.max(0, photos.findIndex(p => p.src === src));
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render();
    $('#lb-close').focus({ preventScroll: true });
  }
  function close() {
    cancelAnimationFrame(raf);
    drag = null;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    opener?.focus?.({ preventScroll: true });
  }

  document.querySelectorAll('[data-photos]').forEach(set => {
    set.querySelectorAll('a.photo').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(set, a.getAttribute('href')); }));
    $('.view', set).addEventListener('click', () => open(set));
  });
  $('#lb-close').addEventListener('click', close);
  $('#lb-prev').addEventListener('click', () => slideTo(target - 1));
  $('#lb-next').addEventListener('click', () => slideTo(target + 1));
  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') slideTo(target - 1);
    if (e.key === 'ArrowRight') slideTo(target + 1);
    if (e.key === 'Tab') { // stay inside the viewer
      const buttons = Array.from(viewer.querySelectorAll('button')), at = buttons.indexOf(document.activeElement);
      e.preventDefault();
      buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
  });

  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(raf);
    drag = { id: e.pointerId, x: e.clientX, pos, from: Math.round(pos) };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    pos = drag.pos - (e.clientX - drag.x) / stage.clientWidth;
    render();
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { from } = drag, moved = pos - from;
    drag = null;
    stage.classList.remove('is-dragging');
    let to = Math.round(pos);
    if (to === from && e.type === 'pointerup' && Math.abs(moved) * stage.clientWidth > 40) to += Math.sign(moved);
    slideTo(to);
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
})();
