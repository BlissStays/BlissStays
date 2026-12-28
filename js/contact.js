/* The short message form on the FAQ and Privacy pages. */
(function(){
    const form   = document.getElementById('cm-form');
    const status = document.getElementById('cm-status');
    if (!form) return;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.textContent = 'Sending…'; status.className = 'cm-status';
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
        if (res.ok) { form.reset(); status.textContent = "Thanks! We'll get back to you shortly."; status.className = 'cm-status ok'; }
        else         { status.textContent = "Something went wrong. Please try again."; status.className = 'cm-status err'; }
      } catch { status.textContent = "Network error. Please try again."; status.className = 'cm-status err'; }
    });
  })();
