/* One template for the four houses: house.html?h=olive|cliff|tower|farm. Runs before main.js and finder.js. */
(() => {
  const query = new URLSearchParams(location.search);
  const key = Object.hasOwn(HOUSES, query.get('h')) ? query.get('h') : 'olive';
  const house = HOUSES[key];
  const $ = s => document.querySelector(s);
  const each = (s, fn) => document.querySelectorAll(s).forEach(fn);

  document.title = `${house.name} — Arkenstone`;
  each('[data-name]', el => { el.textContent = house.name; });
  each('[data-place]', el => { el.textContent = house.place; });
  // a house with a film opens on its first frame; main.js puts the video over it
  $('[data-cover]').src = `img/${house.film?.still || house.img}.jpg`;
  if (house.film) $('[data-cover]').parentElement.dataset.video = `video/${house.film.video}.mp4`;
  $('[data-cover]').alt = house.alt;
  $('[data-facts]').textContent = `${house.place} · ${house.sleeps} guests · ${house.beds} ${house.beds === 1 ? 'bedroom' : 'bedrooms'}`;
  $('[data-price]').textContent = `from €${house.price} a night`;
  $('[data-story]').textContent = house.story;
  $('[data-notes]').innerHTML = house.notes.map(n => `<li>${n}</li>`).join('');
  $('[data-rooms]').innerHTML = house.rooms.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('');
  $('[data-place-link]').href = `place.html?p=${house.place.replace('The ', '').toLowerCase()}`;
  $('[data-pin]').style.cssText = `left:${house.pin[0]}%;top:${house.pin[1]}%`;

  const photos = [[house.img, house.alt], ...house.gallery];
  $('[data-gallery]').innerHTML = house.gallery.map(([g, name, crop], i) => `
    <button type="button" class="shot" data-open="${i + 1}" aria-label="Open photo: ${name}"><span class="media px"><img src="img/${g}.jpg" alt="${name}" loading="lazy"${crop ? ` style="object-position:${crop}"` : ''}></span></button>`).join('');

  $('[data-others]').innerHTML = Object.entries(HOUSES).filter(([k]) => k !== key).map(([k, h]) => `
    <li><a href="house.html?h=${k}"><div class="media"><img src="img/${h.img}.jpg" alt="${h.alt}" loading="lazy"></div><h3>${h.name}</h3><p>${h.place} · ${h.sleeps} guests</p></a></li>`).join('');

  $('[data-plan-sheet]').innerHTML = PLANS[key];

  /* overlays: close button, Esc and the browser's back button all return to the same spot */
  const viewer = $('.viewer'), plan = $('.plan');
  let at = 0;
  function show(i) {
    at = (i + photos.length) % photos.length;
    const img = viewer.querySelector('img');
    const change = () => { img.src = `img/${photos[at][0]}.jpg`; img.alt = photos[at][1]; };
    if (viewer.open && window.motion) motion.crossfade(img, change);
    else change();
    viewer.querySelector('.viewer-nav p').textContent = `${at + 1} / ${photos.length}`;
  }
  function open(dialog) {
    dialog.showModal();
    history.pushState({ layer: true }, '');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.open !== undefined) { show(Number(b.dataset.open)); open(viewer); }
    else if (b.hasAttribute('data-plan')) open(plan);
    else if (b.hasAttribute('data-close')) b.closest('dialog').close();
    else if (b.dataset.step && b.closest('.viewer')) show(at + Number(b.dataset.step));
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  // a finger swipe turns the photo
  const figure = viewer.querySelector('figure');
  let start = null;
  figure.addEventListener('touchstart', e => { start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  figure.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start[0], dy = e.changedTouches[0].clientY - start[1];
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  plan.addEventListener('click', e => {
    const r = plan.getBoundingClientRect();
    if (e.target === plan && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) plan.close();
  });
  for (const d of [viewer, plan]) d.addEventListener('close', () => { if (history.state?.layer) history.back(); });
  addEventListener('popstate', () => { for (const d of [viewer, plan]) if (d.open) d.close(); });

  /* share */
  $('[data-share]').addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ title: document.title, url: location.href }); } catch { /* sheet dismissed */ }
      return;
    }
    try { await navigator.clipboard.writeText(location.href); say('Link copied.'); }
    catch { say('Copy the address from the bar to share it.'); }
  });

  /* dates: price, clashes and capacity */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const short = s => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const booked = house.booked.map(n => add(iso(new Date()), n));
  const form = $('.finder'), quote = $('.quote');
  form.dataset.booked = booked.join();
  form.dataset.min = house.min;
  let state = {};

  function problem() {
    const { from, to, guests } = state;
    if (guests > house.sleeps) return `This house sleeps ${house.sleeps}. <a href="houses.html?${new URLSearchParams(from && to ? { from, to, guests } : { guests })}">See houses for ${guests}</a>`;
    if (!from || !to) return '';
    const nights = Math.round((parse(to) - parse(from)) / 864e5);
    if (from < booked[1] && to > booked[0]) return `Booked on those days. Free again from ${short(booked[1])}. <a href="houses.html?${new URLSearchParams({ from, to, guests })}">Houses free on your days</a>`;
    if (nights < house.min) return `Stays here are ${house.min} nights or more.`;
    return '';
  }
  form.addEventListener('finder:change', e => {
    state = e.detail;
    const { from, to } = state;
    const nights = from && to ? Math.round((parse(to) - parse(from)) / 864e5) : 0;
    quote.innerHTML = problem() || (nights ? `${nights} nights, €${(nights * house.price).toLocaleString('en-GB')}` : '');
    const q = new URLSearchParams({ h: key });
    if (nights) { q.set('from', from); q.set('to', to); }
    if (state.guests !== 2) q.set('guests', state.guests);
    history.replaceState(history.state, '', `?${q}`);
  });
  form.addEventListener('finder:show', () => {
    if (problem()) quote.innerHTML = problem();
    else if (!state.from) quote.textContent = 'Add your dates first.';
    else location.href = `request.html?${new URLSearchParams({ h: key, from: state.from, to: state.to, guests: state.guests })}`;
  });
})();
