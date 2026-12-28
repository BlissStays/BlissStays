/* Apartment pages: read more and dates. Menus are in site.js, photos in viewer.js. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  /* ── "Enquire" button on phones: hidden once the form is reached ── */
  const jump = $('.book-jump'), form = $('#book');
  const checkJump = () => jump.classList.toggle('is-hidden', form.getBoundingClientRect().top < window.innerHeight - 90);
  window.addEventListener('scroll', checkJump, { passive: true });
  window.addEventListener('resize', checkJump);
  checkJump();

  /* ── Date picker ── */
  function dates() {
    window.flatpickr('#q-dates', {
      prevArrow: '<svg class="icon" aria-hidden="true"><use href="icons/material/sprite.svg#chevron_left"></use></svg>',
      nextArrow: '<svg class="icon" aria-hidden="true"><use href="icons/material/sprite.svg#chevron_right"></use></svg>',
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
})();
