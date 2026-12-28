/* Booking page: dates, location order, WhatsApp link, sending the form. */
function startBooking() {
  // ─── Flatpickr date pickers
  const fpConfig = {
    prevArrow: '<svg class="icon" aria-hidden="true"><use href="icons/material/sprite.svg#chevron_left"></use></svg>',
    nextArrow: '<svg class="icon" aria-hidden="true"><use href="icons/material/sprite.svg#chevron_right"></use></svg>',
    dateFormat: 'd M Y',
    minDate: 'today',
    disableMobile: false,
  };
  flatpickr('#check_in', {
    ...fpConfig,
    onClose(dates) {
      if (dates[0]) {
        checkOutFp.set('minDate', dates[0]);
      }
    }
  });
  const checkOutFp = flatpickr('#check_out', fpConfig);

  // ─── Location chips priority selector
  (function () {
    const chipsWrap    = document.getElementById('locOptions');
    const selectedList = document.getElementById('locSelected');
    const hidden       = document.getElementById('locationsPriority');
    const selected     = [];

    function render() {
      chipsWrap.querySelectorAll('.loc-chip').forEach(chip => {
        const name = chip.dataset.name;
        const idx  = selected.indexOf(name);
        chip.classList.toggle('active', idx !== -1);
        chip.querySelector('.badge').textContent = idx !== -1 ? idx + 1 : '';
      });
      selectedList.innerHTML = '';
      selected.forEach((name, i) => {
        const li = document.createElement('li');
        li.className = 'loc-item';
        li.innerHTML = `
          <span class="rank">${i + 1}.</span>
          <span class="name">${name}</span>
          <span class="loc-actions">
            <button type="button" class="loc-btn up" aria-label="Move up"><svg class="icon icon-20" aria-hidden="true"><use href="icons/material/sprite.svg#keyboard_arrow_up"></use></svg></button>
            <button type="button" class="loc-btn down" aria-label="Move down"><svg class="icon icon-20" aria-hidden="true"><use href="icons/material/sprite.svg#keyboard_arrow_down"></use></svg></button>
            <button type="button" class="loc-btn rm" aria-label="Remove"><svg class="icon icon-20" aria-hidden="true"><use href="icons/material/sprite.svg#close"></use></svg></button>
          </span>`;
        li.querySelector('.up').onclick  = () => { if (i > 0) { swap(i, i - 1); } };
        li.querySelector('.down').onclick = () => { if (i < selected.length - 1) { swap(i, i + 1); } };
        li.querySelector('.rm').onclick  = () => { selected.splice(selected.indexOf(name), 1); render(); };
        selectedList.appendChild(li);
      });
      hidden.value = selected.join(', ');
    }
    function swap(a, b) {
      [selected[a], selected[b]] = [selected[b], selected[a]];
      render();
    }
    chipsWrap.addEventListener('click', (e) => {
      const chip = e.target.closest('.loc-chip');
      if (!chip) return;
      const name = chip.dataset.name;
      const idx  = selected.indexOf(name);
      if (idx === -1) { selected.push(name); } else { selected.splice(idx, 1); }
      render();
    });
    render();
  })();

  // ─── WhatsApp link – update from form fields
  function buildWaLink() {
    const name  = (document.getElementById('full_name')?.value || '').trim();
    const topic = (document.getElementById('topic')?.value || '').trim();
    const msg   = (document.getElementById('message')?.value || '').trim();
    const text  = `Hi Bliss Living, my name is ${name || '—'}. Topic: ${topic || '—'}. ${msg}`.trim();
    const waBtn = document.getElementById('waBtn');
    if (waBtn) waBtn.href = 'https://wa.me/447365208676?text=' + encodeURIComponent(text);
  }
  ['full_name', 'topic', 'message'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', buildWaLink, { passive: true });
  });
  buildWaLink();

  // ─── Form submission (ajax)
  const form    = document.getElementById('contactForm');
  const msgOk   = form?.querySelector('.form-msg.ok');
  const msgErr  = form?.querySelector('.form-msg.err');
  const consent = document.getElementById('consent');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgOk.hidden = true;
    msgErr.hidden = true;

    if (!consent?.checked) {
      msgErr.textContent = 'Please tick the consent box to proceed.';
      msgErr.hidden = false;
      consent.focus();
      return;
    }

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (res.ok) {
        msgOk.hidden = false;
        form.reset();
        buildWaLink();
        msgOk.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        msgErr.textContent = 'Something went wrong. Please try again or email us directly.';
        msgErr.hidden = false;
      }
    } catch (_) {
      msgErr.textContent = 'Network error. Please check your connection and try again.';
      msgErr.hidden = false;
    }
  });
}
if (window.flatpickr) startBooking(); else document.getElementById('flatpickr-js').addEventListener('load', startBooking);
