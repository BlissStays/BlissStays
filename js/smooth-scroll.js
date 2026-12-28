/*
 * Smooth scrolling for every page, using Lenis (lib/lenis/).
 * If Lenis is missing or fails, nothing here runs and the browser scrolls as normal.
 */
(function () {
  if (typeof window.Lenis !== 'function') return;

  let lenis;
  try {
    lenis = new window.Lenis({
      autoRaf: true,
      anchors: true, // also respects scroll-padding-top and scroll-margin-top
      allowNestedScroll: true,
      stopInertiaOnNavigate: true
      // syncTouch stays off (phones keep their own scrolling) and
      // respectReducedMotion stays on: both are Lenis defaults.
    });
  } catch (error) {
    return;
  }

  const html = document.documentElement;
  const body = document.body;

  // The pages set "scroll-behavior: smooth", which would fight with Lenis.
  // Switched off here only, so it still applies when Lenis isn't running.
  html.style.scrollBehavior = 'auto';

  // Lenis can miss a single jump, such as the Back button after a section link,
  // and then overshoot on the next one. Make it re-read the position first.
  document.addEventListener('click', e => {
    if (e.target.closest?.('a[href*="#"]')) lenis.resize();
  }, true);
  window.addEventListener('popstate', () => lenis.reset());

  // Stop while a menu, pop-up or photo viewer is open. Most lock the page by
  // setting overflow on body, which Lenis can't see, and some don't lock it at all.
  const popups = document.querySelectorAll('.mnav-sheet, .lightbox, .lb');
  // Long menus scroll by themselves. Without this, Lenis can block them for
  // up to two seconds after a phone is rotated, because it remembers old sizes.
  document.querySelectorAll('.mnav-body').forEach(el => el.setAttribute('data-lenis-prevent', ''));

  const isOpen = () =>
    Array.from(popups).some(el => el.classList.contains('open')) ||
    body.style.overflow === 'hidden' ||
    html.style.overflow === 'hidden';
  const update = () => (isOpen() ? lenis.stop() : lenis.start());

  const observer = new MutationObserver(update);
  popups.forEach(el => observer.observe(el, { attributes: true, attributeFilter: ['class'] }));
  [html, body].forEach(el => observer.observe(el, { attributes: true, attributeFilter: ['style'] }));
  update();
})();
