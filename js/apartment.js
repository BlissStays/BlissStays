/* Shared by the 12 apartment pages. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── Header, menus and WhatsApp card ── */
  const header = $('#site-header');
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 40), { passive: true });

  const menu = $('#mnav'), menuBtn = $('#mnavBtn');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', () => setMenu(true));
  [$('#mnavClose'), $('.mnav-backdrop', menu), ...$$('a', menu)].forEach(el => el.addEventListener('click', () => setMenu(false)));

  const closePanels = except => $$('.main-nav .drop-panel.open').forEach(p => { if (p !== except) p.classList.remove('open'); });
  $$('.main-nav .has-dropdown > a').forEach(link => link.addEventListener('click', e => {
    e.preventDefault();
    const panel = link.parentElement.querySelector('.drop-panel');
    closePanels(panel);
    panel.classList.toggle('open');
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.main-nav')) closePanels(); });

  const card = $('#wa-card'), KEY = 'waTeaserDismissedUntil'; // once a day
  if (Date.now() > Number(localStorage.getItem(KEY) || 0)) setTimeout(() => card.classList.add('show'), 800);
  $('#wa-close').addEventListener('click', () => {
    localStorage.setItem(KEY, String(Date.now() + 86400000));
    card.remove();
  });

  /* ── "Read more" and "View all" ── */
  function fold(box, button, openText, shutText) {
    let shut = true, timer = 0;
    button.hidden = false;
    box.classList.add('is-shut');
    const label = () => {
      button.textContent = shut ? openText : shutText;
      button.setAttribute('aria-expanded', String(!shut));
    };
    button.addEventListener('click', () => {
      clearTimeout(timer);
      const from = box.offsetHeight;
      shut = !shut;
      label();
      box.classList.remove('is-moving');
      box.style.height = '';
      box.classList.toggle('is-shut', shut);
      const to = box.offsetHeight;
      const section = box.closest('.apt-section');
      if (shut && section.getBoundingClientRect().top < 0) section.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
      if (reduce.matches) return;
      if (shut) box.classList.remove('is-shut'); // keep the content visible until it has closed
      box.style.height = from + 'px';
      box.offsetHeight; // apply the starting height first
      box.classList.add('is-moving');
      box.style.height = to + 'px';
      timer = setTimeout(() => {
        box.classList.remove('is-moving');
        box.classList.toggle('is-shut', shut);
        box.style.height = '';
      }, 420);
    });
    label();
  }
  fold($('#about-wrap'), $('#about-toggle'), 'Read more', 'Read less');
  fold($('#amen-wrap'), $('#amen-toggle'), `View all ${$$('.amen-list li').length} amenities`, 'View fewer amenities');

  /* ── "Book your stay" button on phones: hidden once the form is reached ── */
  const jump = $('.book-jump'), form = $('#book');
  const checkJump = () => jump.classList.toggle('is-hidden', form.getBoundingClientRect().top < window.innerHeight - 90);
  window.addEventListener('scroll', checkJump, { passive: true });
  window.addEventListener('resize', checkJump);
  checkJump();

  /* ── Date picker ── */
  function dates() {
    window.flatpickr('#q-dates', {
      mode: 'range', dateFormat: 'd M Y', ariaDateFormat: 'F j, Y', minDate: 'today',
      showMonths: window.innerWidth < 700 ? 1 : 2, disableMobile: true,
      onClose(picked, text, self) {
        if (picked.length !== 2) return;
        const nights = Math.round((picked[1] - picked[0]) / 86400000);
        self.input.value = `${self.formatDate(picked[0], 'd M')} – ${self.formatDate(picked[1], 'd M')} (${nights} night${nights > 1 ? 's' : ''})`;
      }
    });
  }
  if (window.flatpickr) dates(); else $('#flatpickr-js').addEventListener('load', dates);

  /* ── Photo viewer ── */
  const viewer = $('#bd-lb'), stage = $('.lb-stage', viewer), counter = $('.lb-count', viewer);
  const photos = $$('#bd-photos a').map(a => ({ src: a.getAttribute('href'), alt: a.textContent }));
  const count = photos.length, SLIDE_MS = 400;
  const mod = n => ((n % count) + count) % count;
  const slides = photos.map(photo => {
    const slide = document.createElement('div');
    slide.className = 'lb-slide';
    const img = new Image();
    img.alt = photo.alt;
    img.draggable = false;
    slide.append(img);
    stage.append(slide);
    return { slide, img };
  });
  let pos = 0, target = 0, raf = 0, drag = null, opener = null;

  // pos is the photo on show; the counter is always worked out from it
  function render() {
    slides.forEach(({ slide, img }, i) => {
      const away = mod(i - pos + count / 2) - count / 2;
      const near = Math.abs(away) < 1;
      slide.style.visibility = near ? 'visible' : 'hidden';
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
  function openViewer(i) {
    opener = document.activeElement;
    cancelAnimationFrame(raf);
    pos = target = i;
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    render();
    $('#lb-close').focus({ preventScroll: true });
  }
  function closeViewer() {
    cancelAnimationFrame(raf);
    drag = null;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    opener?.focus?.({ preventScroll: true });
  }

  $('#bd-gallery').addEventListener('click', e => {
    const tile = e.target.closest('a');
    if (!tile) return;
    e.preventDefault();
    openViewer(Math.max(0, photos.findIndex(p => p.src === tile.getAttribute('href'))));
  });
  $('#bd-view').addEventListener('click', () => openViewer(0));
  $('#lb-close').addEventListener('click', closeViewer);
  $('#lb-prev').addEventListener('click', () => slideTo(target - 1));
  $('#lb-next').addEventListener('click', () => slideTo(target + 1));
  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('open')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') slideTo(target - 1);
    if (e.key === 'ArrowRight') slideTo(target + 1);
    if (e.key === 'Tab') { // stay inside the viewer
      const buttons = $$('button', viewer), at = buttons.indexOf(document.activeElement);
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
