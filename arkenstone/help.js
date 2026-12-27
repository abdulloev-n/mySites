/* Questions: answers unfold smoothly, and the form checks itself. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.22,.61,.36,1)';
  const refit = () => window.ScrollTrigger?.refresh();

  document.querySelectorAll('.faq details').forEach(d => {
    const summary = d.querySelector('summary'), body = d.querySelector('.answer');
    let run;
    summary.addEventListener('click', e => {
      e.preventDefault();
      const opening = !d.classList.contains('is-open');
      const from = d.open ? body.offsetHeight : 0;
      run?.cancel();
      d.classList.toggle('is-open', opening);
      if (still) { d.open = opening; refit(); return; }
      d.open = true;
      run = body.animate([{ height: `${from}px` }, { height: `${opening ? body.scrollHeight : 0}px` }], { duration: 350, easing: ease });
      run.onfinish = () => { d.open = opening; refit(); };
    });
  });

  const form = document.querySelector('.ask-form'), done = document.querySelector('.ask-done');
  const inputs = [...form.querySelectorAll('input, textarea')];
  const messages = { name: 'Tell us your name.', email: 'Add an email so we can answer.', question: 'Write your question.' };
  function check(input) {
    const v = input.value.trim();
    let text = '';
    if (!v) text = messages[input.name];
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) text = 'This email looks unfinished.';
    input.setAttribute('aria-invalid', Boolean(text));
    input.parentElement.querySelector('.err').textContent = text;
    return !text;
  }
  const appear = el => { if (!still) el.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: ease }); };

  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = inputs.filter(i => !check(i));
    if (bad.length) {
      bad[0].focus({ preventScroll: true });
      return bad[0].parentElement.scrollIntoView({ block: 'nearest' }); // scroll margin keeps it below the header
    }
    const { name, email } = Object.fromEntries(new FormData(form));
    done.textContent = `Thank you, ${name.trim()}. A host answers at ${email.trim()} within a day.`; // typed text stays text
    const again = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Ask another question' });
    again.addEventListener('click', () => {
      done.hidden = true;
      form.hidden = false;
      form.elements.question.value = '';
      appear(form);
      form.elements.question.focus();
      refit();
    });
    done.append(again);
    form.hidden = true;
    done.hidden = false;
    appear(done);
    done.focus({ preventScroll: true });
    refit();
  });
})();
