/* WhatsApp: only the round button shows until it is clicked. Without this script it links straight to WhatsApp. */
(function () {
  const button = document.getElementById('wa-fab');
  const card = document.getElementById('wa-card');
  const close = document.getElementById('wa-close');
  if (!button || !card || !close) return;

  function set(open) {
    card.classList.toggle('show', open);
    button.setAttribute('aria-expanded', String(open));
  }
  button.setAttribute('aria-controls', 'wa-card');
  set(false);
  button.addEventListener('click', e => {
    e.preventDefault();
    set(!card.classList.contains('show'));
  });
  close.addEventListener('click', () => { set(false); button.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && card.classList.contains('show')) { set(false); button.focus(); }
  });
})();
