/* Request page: dates, then guests and contacts, then review. Runs before finder.js. */
(() => {
  const query = new URLSearchParams(location.search);
  const key = Object.hasOwn(HOUSES, query.get('h')) ? query.get('h') : 'olive';
  const house = HOUSES[key];
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const show = (s, opts) => parse(s).toLocaleDateString('en-GB', opts);
  const short = s => show(s, { day: 'numeric', month: 'short' });
  const long = s => show(s, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const euro = n => `€${n.toLocaleString('en-GB')}`;
  history.scrollRestoration = 'manual'; // the steps place the page themselves
  const booked = house.booked.map(n => add(iso(new Date()), n));

  const form = $('#dates'), you = $('.you'), quote = $('.quote');
  let state = { from: '', to: '', guests: 2 };
  form.dataset.booked = booked.join();
  form.dataset.min = house.min;
  let guests = Math.max(1, Number(query.get('guests')) || 2);
  const asked = guests;
  guests = Math.min(guests, house.sleeps);
  let step = 1;

  const nights = () => (state.from && state.to ? Math.round((parse(state.to) - parse(state.from)) / 864e5) : 0);
  function problem() {
    const { from, to } = state;
    if (!from || !to) return '';
    if (from < booked[1] && to > booked[0]) return `Booked on those days. Free again from ${short(booked[1])}. <a href="houses.html?${new URLSearchParams({ from, to, guests })}">Houses free on your days</a>`;
    if (nights() < house.min) return `Stays here are ${house.min} nights or more.`;
    return '';
  }
  const datesOk = () => nights() > 0 && !problem();

  /* contacts survive a detour to another house */
  try {
    const kept = JSON.parse(sessionStorage.getItem('request') || '{}');
    for (const [name, value] of Object.entries(kept)) if (you.elements[name]) you.elements[name].value = value;
  } catch { /* storage off: fields start empty */ }
  const keep = () => {
    try { sessionStorage.setItem('request', JSON.stringify(Object.fromEntries(new FormData(you)))); } catch { /* same */ }
  };

  const messages = { name: 'Tell us your name.', email: 'Add an email so the host can answer.' };
  function check(input) {
    const v = input.value.trim();
    let text = '';
    if (input.required && !v) text = messages[input.name];
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) text = 'This email looks unfinished.';
    input.setAttribute('aria-invalid', Boolean(text));
    input.parentElement.querySelector('.err').textContent = text;
    return !text;
  }
  const required = () => [...you.querySelectorAll('input')];
  const youOk = () => required().every(i => (i.required ? i.value.trim() : true)) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(you.elements.email.value.trim());

  function address() {
    const q = new URLSearchParams({ h: key });
    if (nights()) { q.set('from', state.from); q.set('to', state.to); }
    q.set('guests', guests);
    return `?${q}`;
  }

  function summary() {
    const n = nights();
    $('[data-sum-days]').textContent = n ? `${short(state.from)} to ${short(state.to)}` : 'Not chosen yet';
    $('[data-sum-guests]').textContent = guests;
    $('[data-sum-label]').textContent = n ? `${n} ${n === 1 ? 'night' : 'nights'}` : 'A night';
    $('[data-sum-total]').textContent = euro((n || 1) * house.price);
    const q = new URLSearchParams(address());
    q.delete('h');
    $('[data-change]').href = `houses.html?${q}`;
    $('[data-count]').textContent = guests;
    $('[data-guests="-1"]').setAttribute('aria-disabled', guests <= 1);
    $('[data-guests="1"]').setAttribute('aria-disabled', guests >= house.sleeps);
    const more = asked > house.sleeps ? asked : house.sleeps + 1;
    $('[data-capacity]').innerHTML = guests < house.sleeps ? ''
      : `This house sleeps ${house.sleeps}.${more <= 8 ? ` <a href="houses.html?guests=${more}">See bigger houses</a>` : ''}`;
    for (const b of all('.steps button')) {
      const to = Number(b.dataset.go);
      b.disabled = (to > 1 && !datesOk()) || (to > 2 && !youOk());
      b.classList.toggle('done', to < step);
      if (to === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    }
  }

  function review() {
    const box = $('[data-review]');
    box.innerHTML = [['Your days', 1], ['Guests', 2], ['Your contacts', 2]]
      .map(([t, to]) => `<section><h3>${t}</h3><button type="button" class="back" data-go="${to}" aria-label="Edit ${t.toLowerCase()}">Edit</button><p></p></section>`).join('');
    const f = you.elements;
    const texts = [
      `Arrive ${long(state.from)}, from 16:00\nLeave ${long(state.to)}, by 11:00`,
      `${guests} ${guests === 1 ? 'guest' : 'guests'}`,
      [f.name.value, f.email.value, f.phone.value, f.message.value].map(v => v.trim()).filter(Boolean).join('\n'),
    ];
    box.querySelectorAll('p').forEach((p, i) => { p.textContent = texts[i]; }); // typed text stays text
    const n = nights();
    box.insertAdjacentHTML('beforeend', `<section><h3>Price</h3><p>${n} ${n === 1 ? 'night' : 'nights'}, ${euro(n * house.price)}</p></section>`);
  }

  /* one step on screen; never past the first unfinished one */
  function go(to, push) {
    to = !datesOk() ? 1 : !youOk() ? Math.min(to, 2) : to;
    const moved = to !== step;
    step = to;
    all('.step').forEach(s => { s.hidden = Number(s.dataset.step) !== to; });
    if (to === 3) review();
    summary();
    if (push && moved) history.pushState({ step }, '', address());
    else history.replaceState({ step }, '', address());
    if (!moved) return;
    const section = $(`.step[data-step="${to}"]`);
    section.querySelector('h2').focus({ preventScroll: true });
    $('.steps').scrollIntoView({ block: 'start' });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.22,.61,.36,1)' });
    }
  }

  document.title = `Request ${house.name} — Arkenstone`;
  $('[data-sum-img]').src = `img/${house.img}.jpg`;
  $('[data-sum-img]').alt = house.alt;
  $('[data-sum-name]').textContent = house.name;
  $('[data-sum-place]').textContent = `${house.place} · from ${euro(house.price)} a night`;
  $('[data-rule]').textContent = `Stays here are ${house.min} nights or more.`;

  let ready = false;
  form.addEventListener('finder:change', e => {
    state = e.detail;
    quote.innerHTML = problem();
    if (!ready) return;
    history.replaceState(history.state, '', address());
    summary();
  });
  form.addEventListener('finder:show', () => {
    if (datesOk()) go(2, true);
    else {
      quote.innerHTML = problem() || 'Add your dates first.';
      quote.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  you.addEventListener('submit', e => {
    e.preventDefault();
    const bad = required().filter(i => !check(i));
    if (bad.length) return bad[0].focus();
    keep();
    go(3, true);
  });
  you.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
    keep();
    summary();
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) go(Number(b.dataset.go), true);
    else if (b.dataset.guests && b.getAttribute('aria-disabled') !== 'true') {
      guests = Math.max(1, Math.min(house.sleeps, guests + Number(b.dataset.guests)));
      history.replaceState(history.state, '', address());
      summary();
    }
    else if (b.hasAttribute('data-send')) location.href = `sent.html${address()}`; // contacts stay out of the address
  });
  addEventListener('popstate', e => go(e.state?.step || 1, false));

  // finder.js fills the form after this script; then pick the step to open on
  form.addEventListener('finder:ready', () => {
    ready = true;
    if (datesOk()) { step = 2; all('.step').forEach(s => { s.hidden = s.dataset.step !== '2'; }); }
    summary();
    history.replaceState({ step }, '', address());
  });
})();
