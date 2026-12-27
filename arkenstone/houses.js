/* Catalogue: shows which of the four houses are free; dates, guests and view live in the address. */
(() => {
  const form = document.querySelector('.finder');
  const homes = [...document.querySelectorAll('.home')];
  const list = document.querySelector('.homes');
  const atlas = document.querySelector('.atlas');
  const none = document.querySelector('.none');
  const taken = document.querySelector('.taken');
  const count = document.querySelector('.count');
  const views = [...document.querySelectorAll('[data-view]')];
  const query = new URLSearchParams(location.search);
  const state = {
    from: '', to: '', guests: 2,
    view: query.get('view') === 'map' ? 'map' : 'list',
  };
  /* guests narrow the list only once the visitor has chosen a number */
  let guestsChosen = query.has('guests');

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const nightsBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const short = s => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).replace(' ', '\u00a0');

  /* bookings are counted from today */
  const today = iso(new Date());
  const booked = Object.fromEntries(Object.entries(HOUSES).map(([k, h]) => [k, h.booked.map(n => add(today, n))]));
  const busy = key => state.from && state.to && state.from < booked[key][1] && state.to > booked[key][0];

  const fits = (h, s) => !guestsChosen || Number(h.dataset.sleeps) >= s.guests;

  let drawn = false;
  function render() {
    const animate = drawn && window.motion?.catalogue();
    drawn = true;
    const nights = state.from && state.to ? nightsBetween(state.from, state.to) : 0;
    const matching = homes.filter(h => fits(h, state));
    const short_ = h => nights > 0 && nights < Number(h.dataset.min);
    const free = matching.filter(h => !busy(h.dataset.key) && !short_(h));
    const gone = matching.filter(h => !free.includes(h));

    homes.forEach(h => {
      h.hidden = !free.includes(h);
      const price = h.querySelector('.home-price');
      const total = `€${(nights * h.dataset.price).toLocaleString('en-GB')}`;
      price.innerHTML = !nights ? `€${h.dataset.price} <span>a night</span>`
        : `${total} <span>for ${nights} nights</span>`;
    });
    atlas.querySelectorAll('[data-key]').forEach(el => {
      const out = !free.some(h => h.dataset.key === el.dataset.key);
      el.classList.toggle('is-out', out);
    });

    count.textContent = `${free.length || 'No'} ${free.length === 1 ? 'house' : 'houses'}${nights ? ` free, ${short(state.from)} to ${short(state.to)}` : ''}`;
    list.hidden = state.view !== 'list' || !free.length;
    atlas.hidden = state.view !== 'map' || !free.length;

    taken.hidden = !gone.length;
    taken.querySelector('ul').innerHTML = gone.map(h => {
      const key = h.dataset.key, min = Number(h.dataset.min), len = Math.max(nights, min);
      // the nearest stay that works: long enough and clear of the booked nights
      const clash = state.from < booked[key][1] && add(state.from, len) > booked[key][0];
      const from = clash ? booked[key][1] : state.from, to = add(from, len);
      const name = h.querySelector('h2').textContent;
      const why = busy(key) ? `is free again from ${short(booked[key][1])}.` : `takes stays of ${min} nights or more.`;
      return `<li><span><b>${name}</b> ${why}</span>
        <button type="button" data-from="${from}" data-to="${to}">Try ${short(from)} to ${short(to)}</button></li>`;
    }).join('');

    none.hidden = Boolean(free.length);
    if (!free.length) {
      const fix = [];
      if (nights) fix.push(['dates', 'Clear the dates']);
      if (guestsChosen && matching.length < homes.length) fix.push(['guests', 'Any number of guests']);
      none.querySelector('.none-fix').innerHTML = fix.map(([k, t]) => `<button type="button" data-fix="${k}">${t}</button>`).join('');
    }

    views.forEach(v => v.setAttribute('aria-pressed', v.dataset.view === state.view));

    const q = new URLSearchParams();
    if (nights) { q.set('from', state.from); q.set('to', state.to); }
    if (guestsChosen) q.set('guests', state.guests);
    if (state.view === 'map') q.set('view', 'map');
    document.querySelectorAll('.homes a, .atlas a').forEach(a => {
      const next = new URLSearchParams(q);
      next.delete('view');
      next.set('h', a.closest('[data-key]').dataset.key);
      a.setAttribute('href', `house.html?${next}`);
    });
    history.replaceState(null, '', q.toString() ? `?${q}` : location.pathname);
    window.ScrollTrigger?.refresh();
    if (animate) animate();
  }

  const setFinder = detail => form.dispatchEvent(new CustomEvent('finder:set', { detail }));
  let first = true;
  form.addEventListener('finder:change', e => {
    const { from, to, guests } = e.detail;
    if (!first && guests !== state.guests) guestsChosen = true;
    first = false;
    Object.assign(state, { from, to, guests });
    render();
  });
  const toResults = () => count.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  form.addEventListener('finder:show', () => { guestsChosen = true; render(); toResults(); });

  views.forEach(v => v.addEventListener('click', () => { state.view = v.dataset.view; render(); }));

  none.addEventListener('click', e => {
    const k = e.target.dataset.fix;
    if (!k) return;
    // the field goes back to two as well; its change event would mark guests as chosen, so the flag comes after
    if (k === 'guests') { setFinder({ guests: 2 }); guestsChosen = false; }
    if (k === 'dates') setFinder({ clear: true });
    render();
  });

  taken.addEventListener('click', e => {
    const { from, to } = e.target.dataset;
    if (!from) return;
    setFinder({ from, to });
    toResults();
  });

  /* map and list point at each other */
  const light = key => atlas.querySelectorAll('[data-key]').forEach(el => el.classList.toggle('is-on', el.dataset.key === key));
  for (const type of ['pointerover', 'focusin']) atlas.addEventListener(type, e => {
    if (e.pointerType === 'touch') return; // a finger goes straight to the house
    const item = e.target.closest('[data-key]');
    if (item) light(item.dataset.key);
  });
  atlas.addEventListener('pointerleave', () => light(''));
  addEventListener('pageshow', () => light(''));

  /* finder.js ran first, so ask it to say what it holds */
  setFinder({});
})();
