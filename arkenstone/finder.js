/* Booking finder: takes over form.finder with its own range calendar and guests stepper. */
(() => {
  const form = document.querySelector('.finder');
  if (!form) return;

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MAX_GUESTS = 8;

  // dates travel as local "yyyy-mm-dd" strings, so they compare as text
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const monthStart = (s, shift = 0) => { const d = parse(s); return iso(new Date(d.getFullYear(), d.getMonth() + shift, 1)); };
  const addMonths = (s, n) => {
    const d = parse(s);
    const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    return iso(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)));
  };
  const long = s => `${parse(s).getDate()} ${MONTHS[parse(s).getMonth()]}`;
  const short = s => `${parse(s).getDate()} ${MONTHS[parse(s).getMonth()].slice(0, 3)}`;
  const full = s => `${DAYS[(parse(s).getDay() + 6) % 7]} ${long(s)} ${parse(s).getFullYear()}`;
  const guestsText = n => `${n} ${n === 1 ? 'guest' : 'guests'}`;

  let today = iso(new Date());
  // the catalogue filters live; the home page hands the choice over to it
  const catalog = form.hasAttribute('data-catalog');
  const query = new URLSearchParams(location.search);
  const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const state = { from: '', to: '', guests: 2 };
  if (catalog) {
    if (isDay(query.get('from')) && isDay(query.get('to')) && query.get('from') >= today && query.get('to') > query.get('from')) {
      state.from = query.get('from');
      state.to = query.get('to');
    }
    const asked = Number(query.get('guests'));
    if (asked >= 1 && asked <= MAX_GUESTS) state.guests = asked;
  }
  let open = null;      // 'from' | 'to' | 'guests' | null
  let view = monthStart(today);
  let cursor = today;   // the one day in the grid that takes Tab
  let hover = '';
  let closeTimer = 0;

  /* a house page hands over its booked nights (data-booked="from,to") and shortest stay (data-min) */
  const booked = form.dataset.booked?.split(',');
  const min = Number(form.dataset.min) || 1;
  const taken = s => !!booked && s >= booked[0] && s < booked[1];
  // no room to arrive: the night is sold, or the shortest stay would run into one that is
  const noArrival = s => taken(s) || (!!booked && s < booked[0] && addDays(s, min) > booked[0]);
  // the booked stay starts in the afternoon, so its first day is still a day to leave on
  const noLeaving = (from, s) => s < addDays(from, min) || (!!booked && from < booked[1] && s > booked[0]);
  const arriving = s => open === 'from' || !state.from || noArrival(state.from) || s <= state.from;
  const off = s => s < today || (arriving(s) ? noArrival(s) : noLeaving(state.from, s));

  const field = (key, label) => `
    <button type="button" class="fdr-field" data-key="${key}" aria-haspopup="dialog" aria-expanded="false" aria-controls="fdr-pop">
      <span class="fdr-label">${label}<span class="fdr-year"></span></span>
      <span class="fdr-value"></span>
    </button>`;

  form.classList.add('fdr');
  form.noValidate = true;
  form.innerHTML = `
    ${field('from', 'Arrive')}
    ${field('to', 'Leave')}
    ${field('guests', 'Guests')}
    <button type="submit" class="fdr-submit">${form.dataset.submit || (catalog ? 'Show houses' : 'Find a house')}</button>
    <input type="hidden" name="from"><input type="hidden" name="to"><input type="hidden" name="guests">
    <p class="finder-msg" role="status"></p>`;

  const msg = form.querySelector('.finder-msg');
  const fields = Object.fromEntries([...form.querySelectorAll('.fdr-field')].map(b => [b.dataset.key, b]));

  const shade = document.createElement('div');
  shade.className = 'fdr-shade';
  shade.setAttribute('data-lenis-prevent', '');

  const pop = document.createElement('div');
  pop.className = 'fdr-pop';
  pop.id = 'fdr-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('data-lenis-prevent', '');
  pop.tabIndex = -1;
  pop.innerHTML = `
    <div class="fdr-cal">
      <button type="button" class="fdr-nav fdr-prev" aria-label="Previous month"><span class="ico ico-left" aria-hidden="true"></span></button>
      <button type="button" class="fdr-nav fdr-next" aria-label="Next month"><span class="ico ico-right" aria-hidden="true"></span></button>
      <div class="fdr-months"></div>
    </div>
    <div class="fdr-guests">
      <span class="fdr-label">Guests</span>
      <div class="fdr-stepper">
        <button type="button" class="fdr-step" data-step="-1" aria-label="Remove a guest"><span class="ico ico-minus" aria-hidden="true"></span></button>
        <output class="fdr-count" aria-live="polite" aria-atomic="true"></output>
        <button type="button" class="fdr-step" data-step="1" aria-label="Add a guest"><span class="ico ico-plus" aria-hidden="true"></span></button>
      </div>
      <p class="fdr-note">Up to ${MAX_GUESTS} in one house.</p>
    </div>
    <div class="fdr-foot">
      <p class="fdr-hint" aria-live="polite"></p>
      <button type="button" class="fdr-text fdr-clear">Clear dates</button>
      <button type="button" class="fdr-text fdr-done">Done</button>
    </div>`;
  document.body.append(shade, pop);

  const $ = s => pop.querySelector(s);
  const months = $('.fdr-months');
  const count = () => (matchMedia('(min-width: 720px)').matches ? 2 : 1);
  const lastMonth = () => monthStart(today, 23);

  function sync() {
    for (const key of ['from', 'to']) {
      const v = state[key], value = fields[key].querySelector('.fdr-value');
      const year = v && parse(v).getFullYear() !== parse(today).getFullYear() ? String(parse(v).getFullYear()) : '';
      value.textContent = v ? long(v) : 'Add date';
      value.classList.toggle('is-empty', !v);
      fields[key].querySelector('.fdr-year').textContent = year && ` ${year}`;
      fields[key].setAttribute('aria-label', `${key === 'from' ? 'Arrive' : 'Leave'}: ${v ? full(v) : 'add date'}`);
      form.elements[key].value = v;
      if (v) delete fields[key].dataset.invalid;
    }
    fields.guests.querySelector('.fdr-value').textContent = guestsText(state.guests);
    fields.guests.setAttribute('aria-label', `Guests: ${state.guests}`);
    form.elements.guests.value = state.guests;
    if (catalog) form.dispatchEvent(new CustomEvent('finder:change', { detail: { ...state } }));
  }

  function monthHTML(first) {
    const d = parse(first), y = d.getFullYear(), m = d.getMonth();
    const lead = (d.getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate();
    let rows = '';
    // always six rows, so the panel keeps its height from month to month
    for (let r = 0; r < 6; r++) {
      rows += '<tr>';
      for (let c = 0; c < 7; c++) {
        const n = r * 7 + c - lead + 1;
        if (n < 1 || n > total) { rows += '<td></td>'; continue; }
        const s = iso(new Date(y, m, n));
        rows += `<td><button type="button" class="fdr-day" data-date="${s}" tabindex="-1">${n}</button></td>`;
      }
      rows += '</tr>';
    }
    const title = `${MONTHS[m]} ${y}`;
    return `<table class="fdr-month" role="grid" aria-label="${title}">
      <caption>${title}</caption>
      <thead><tr>${DAYS.map(n => `<th scope="col" abbr="${n}">${n.slice(0, 2)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  function build() {
    const n = count();
    months.innerHTML = Array.from({ length: n }, (_, i) => monthHTML(monthStart(view, i))).join('');
    $('.fdr-prev').setAttribute('aria-disabled', view <= monthStart(today));
    $('.fdr-next').setAttribute('aria-disabled', view >= lastMonth());
    paint();
  }

  // selection and preview change classes only, so focus stays where it is
  function paint() {
    const end = state.to || (state.from && hover > state.from && !off(hover) ? hover : '');
    months.querySelectorAll('.fdr-day').forEach(b => {
      const s = b.dataset.date, td = b.parentElement;
      const isFrom = s === state.from, isTo = s === state.to;
      td.classList.toggle('is-start', isFrom && !!end);
      td.classList.toggle('is-end', s === end);
      td.classList.toggle('is-mid', !!end && s > state.from && s < end);
      b.classList.toggle('is-picked', isFrom || isTo);
      b.classList.toggle('is-today', s === today);
      td.setAttribute('aria-selected', isFrom || isTo || (!!state.to && s > state.from && s < state.to));
      const shut = off(s) && !isFrom && !isTo, sold = taken(s) && s >= today;
      b.setAttribute('aria-disabled', shut);
      b.classList.toggle('is-booked', sold);
      b.setAttribute('aria-label', full(s) + (isFrom ? ', arrival' : isTo ? ', leaving' : '') + (shut ? (sold ? ', booked' : ', not available') : ''));
      b.tabIndex = s === cursor ? 0 : -1;
    });
    const nights = state.from && state.to ? Math.round((parse(state.to) - parse(state.from)) / 864e5) : 0;
    $('.fdr-hint').textContent = nights ? `${nights} ${nights === 1 ? 'night' : 'nights'}`
      : state.from && open === 'to' ? (min > 1 ? `Choose the day you leave, ${min} nights or more` : 'Now choose the day you leave')
      : booked ? 'Crossed-out days are booked' : 'Choose the day you arrive';
  }

  function paintGuests() {
    $('.fdr-count').textContent = state.guests;
    $('[data-step="-1"]').setAttribute('aria-disabled', state.guests <= 1);
    $('[data-step="1"]').setAttribute('aria-disabled', state.guests >= MAX_GUESTS);
  }

  function focusDay() {
    months.querySelector(`[data-date="${cursor}"]`)?.focus({ preventScroll: true });
  }

  function showMonthOf(date) {
    const m = monthStart(date);
    if (m < view) view = m;
    else if (m > monthStart(view, count() - 1)) view = monthStart(m, 1 - count());
  }

  // below the field if it fits, otherwise above; on phones and short screens a bottom sheet
  function place() {
    if (!open) return;
    const trigger = fields[open];
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    pop.classList.remove('is-sheet', 'is-up');
    pop.style.left = pop.style.top = '';
    const h = pop.offsetHeight, w = pop.offsetWidth;
    const box = form.getBoundingClientRect(), t = trigger.getBoundingClientRect();
    const below = vh - box.bottom - 16, above = box.top - 16;
    const sheet = vw < 640 || (h > below && h > above);
    pop.classList.toggle('is-sheet', sheet);
    shade.classList.toggle('is-open', sheet);
    pop.setAttribute('aria-modal', sheet);
    if (sheet) return;
    const up = h > below;
    pop.classList.toggle('is-up', up);
    const x = open === 'guests' ? t.left : box.left + (box.width - w) / 2;
    pop.style.left = `${Math.max(16, Math.min(x, vw - w - 16))}px`;
    pop.style.top = `${up ? box.top - h - 8 : box.bottom + 8}px`;
  }

  let watch = null; // lets the system back gesture close the panel
  function show(key) {
    clearTimeout(closeTimer);
    const wasOpen = Boolean(open), from = pop.getBoundingClientRect();
    if (!wasOpen && window.CloseWatcher) { watch = new CloseWatcher(); watch.onclose = () => close(); }
    today = iso(new Date());
    open = key;
    hover = '';
    const isGuests = key === 'guests';
    pop.classList.toggle('is-guests', isGuests);
    pop.setAttribute('aria-label', isGuests ? 'Number of guests' : key === 'from' ? 'Choose the day you arrive' : 'Choose the day you leave');
    Object.entries(fields).forEach(([k, b]) => b.setAttribute('aria-expanded', k === key));
    if (isGuests) paintGuests();
    else {
      cursor = (key === 'to' ? state.to || (state.from && addDays(state.from, 1)) : state.from) || today;
      if (cursor < today) cursor = today;
      view = monthStart(today);
      showMonthOf(cursor);
      build();
    }
    place();
    window.motion?.picker(pop, wasOpen, from);
    pop.classList.add('is-open');
    if (isGuests) $(`[data-step="${state.guests < MAX_GUESTS ? 1 : -1}"]`).focus({ preventScroll: true });
    else focusDay();
  }

  function close(refocus = true) {
    if (!open) return;
    clearTimeout(closeTimer);
    const trigger = fields[open];
    open = null;
    watch?.destroy();
    watch = null;
    pop.classList.remove('is-open');
    shade.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (refocus) trigger.focus({ preventScroll: true });
  }

  function pick(date) {
    if (off(date)) return;
    msg.textContent = '';
    cursor = date;
    let done = false;
    if (arriving(date)) {
      state.from = date;
      if (state.to && noLeaving(date, state.to)) state.to = '';
      open = 'to'; // next click is the leaving day
      Object.entries(fields).forEach(([k, b]) => b.setAttribute('aria-expanded', k === open));
    } else {
      state.to = date;
      done = true;
    }
    hover = '';
    sync();
    paint();
    clearTimeout(closeTimer);
    if (done) closeTimer = setTimeout(close, 320);
  }

  form.addEventListener('click', e => {
    const b = e.target.closest('.fdr-field');
    if (!b) return;
    if (open === b.dataset.key) close();
    else show(b.dataset.key);
  });

  pop.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.matches('.fdr-day')) pick(b.dataset.date);
    else if (b.matches('.fdr-nav')) {
      view = monthStart(view, b.matches('.fdr-next') ? 1 : -1);
      cursor = view < today ? today : view;
      build();
      window.motion?.month(months, b.matches('.fdr-next') ? 1 : -1);
    } else if (b.matches('.fdr-step')) {
      state.guests = Math.max(1, Math.min(MAX_GUESTS, state.guests + Number(b.dataset.step)));
      msg.textContent = '';
      sync();
      paintGuests();
    } else if (b.matches('.fdr-clear')) {
      clearTimeout(closeTimer);
      state.from = state.to = '';
      msg.textContent = '';
      open = 'from';
      sync();
      paint();
      focusDay();
    } else if (b.matches('.fdr-done')) close();
  });

  months.addEventListener('pointerover', e => {
    const b = e.target.closest('.fdr-day');
    if (!b || state.to || !state.from) return;
    hover = b.dataset.date;
    paint();
  });

  pop.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      // the panel lives at the end of <body>, so Tab has to stay inside it
      const all = [...pop.querySelectorAll('button')].filter(b => b.tabIndex >= 0 && b.offsetParent);
      const i = all.indexOf(document.activeElement);
      const next = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length;
      e.preventDefault();
      all[next].focus();
      return;
    }
    if (open === 'guests') {
      const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); $(`[data-step="${step}"]`).click(); }
      return;
    }
    if (!e.target.matches('.fdr-day')) return;
    const date = e.target.dataset.date, weekday = (parse(date).getDay() + 6) % 7;
    const moves = {
      ArrowLeft: () => addDays(date, -1), ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7), ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekday), End: () => addDays(date, 6 - weekday),
      PageUp: () => addMonths(date, -1), PageDown: () => addMonths(date, 1),
    };
    if (!moves[e.key]) return;
    e.preventDefault();
    let next = moves[e.key]();
    const max = addDays(monthStart(today, 24), -1);
    cursor = next < today ? today : next > max ? max : next;
    if (state.from && !state.to) hover = cursor;
    const before = view;
    showMonthOf(cursor);
    if (view !== before) { build(); window.motion?.month(months, view > before ? 1 : -1); }
    else paint();
    focusDay();
  });

  addEventListener('popstate', () => close(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) { e.preventDefault(); close(); }
  });
  addEventListener('pointerdown', e => {
    if (open && !pop.contains(e.target) && !form.contains(e.target) && e.target !== shade) close(false);
  });
  shade.addEventListener('click', () => close());
  for (const type of ['wheel', 'touchmove']) shade.addEventListener(type, e => e.preventDefault(), { passive: false });

  let frame = 0;
  const follow = e => {
    if (!open || (e && e.target === pop)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!open) return;
      const r = form.getBoundingClientRect();
      if (!pop.classList.contains('is-sheet') && (r.bottom < 0 || r.top > innerHeight)) close(false);
      else place();
    });
  };
  addEventListener('scroll', follow, { passive: true, capture: true });
  addEventListener('resize', () => {
    if (open && open !== 'guests' && months.children.length !== count()) { showMonthOf(cursor); build(); }
    follow();
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    close(false);
    today = iso(new Date());
    const { from, to, guests } = state;
    delete fields.from.dataset.invalid;
    delete fields.to.dataset.invalid;
    const fail = (keys, text) => {
      keys.forEach(k => { fields[k].dataset.invalid = ''; });
      msg.textContent = text;
      fields[keys[0]].focus({ preventScroll: true });
    };
    if (catalog && ((from && to) || (!from && !to))) {
      msg.textContent = '';
      form.dispatchEvent(new CustomEvent('finder:show'));
    }
    else if (!from && !to) fail(['from', 'to'], 'Add both dates to see which houses are free.');
    else if (!from) fail(['from'], 'Add the day you arrive.');
    else if (!to) fail(['to'], 'Add the day you leave.');
    else if (from < today) fail(['from'], 'The arrival date has passed. Choose a later one.');
    else location.href = `houses.html?${new URLSearchParams({ from, to, guests })}`;
  });

  // the catalogue can set guests or drop the dates (empty results, quick picks)
  form.addEventListener('finder:set', e => {
    if ('guests' in e.detail) state.guests = e.detail.guests;
    if (e.detail.clear) state.from = state.to = '';
    if (e.detail.from) Object.assign(state, { from: e.detail.from, to: e.detail.to });
    msg.textContent = '';
    sync();
  });

  sync();
  form.dispatchEvent(new CustomEvent('finder:ready'));
})();
