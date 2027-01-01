/* Shared by every page: header, menus, photos that reveal once, newsletter. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const header = $('#site-header');
  // Only a bar that follows the page changes colour. On touch screens it scrolls away.
  const follows = getComputedStyle(header).position === 'fixed';
  const onScroll = () => header.classList.toggle('scrolled', follows && window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = $('#mnav'), menuBtn = $('#mnavBtn'), menuClose = $('#mnavClose');
  let opener = menuBtn;
  function setMenu(open) {
    if (menu.classList.contains('open') === open) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    (open ? menuClose : opener).focus({ preventScroll: true });
  }
  menuBtn.addEventListener('click', () => { opener = menuBtn; setMenu(true); });

  // On touch screens the bar scrolls away, so a floating button opens the same menu.
  if (!follows) {
    const float = document.createElement('button');
    float.type = 'button';
    float.className = 'mnav-float';
    float.setAttribute('aria-label', 'Open menu');
    float.innerHTML = '<svg class="icon icon-24" aria-hidden="true"><use href="icons/material/sprite.svg#menu"></use></svg>';
    float.addEventListener('click', () => { opener = float; setMenu(true); });
    header.after(float);
    const showFloat = () => float.classList.toggle('show', window.scrollY > header.offsetHeight);
    window.addEventListener('scroll', showFloat, { passive: true });
    showFloat();
  }
  [menuClose, $('.mnav-backdrop', menu), ...$$('a', menu)].forEach(el => el.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const closePanels = except => $$('.drop-panel.open').forEach(p => { if (p !== except) p.classList.remove('open'); });
  $$('.main-nav .has-dropdown > a').forEach(link => link.addEventListener('click', e => {
    e.preventDefault();
    const panel = link.parentElement.querySelector('.drop-panel');
    closePanels(panel);
    panel.classList.toggle('open');
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.main-nav')) closePanels(); });

  // Photos fade in once as they come into view. Text and buttons never wait.
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      e.target.classList.add('shown');
      e.target.classList.remove('wait');
      setTimeout(() => e.target.classList.remove('shown'), 900);
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('wait');
      seen.observe(el);
    });
  }

  const form = $('#newsletterForm'), status = $('#nlStatus');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const [first, last, mail] = ['firstName', 'surname', 'email'].map(name => form.elements[name].value.trim());
    if (!first || !last || !mail) { status.textContent = 'Please fill in all fields.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { status.textContent = 'Please enter a valid email address.'; return; }
    status.textContent = 'Signing you up…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (res.ok) form.reset();
      status.textContent = res.ok ? "Thanks! You're on the list." : 'Something went wrong. Please try again.';
    } catch { status.textContent = 'Network error. Please try again.'; }
  });
})();
