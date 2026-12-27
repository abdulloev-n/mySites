/* "Request sent": the days come from the address, the name and email from this tab's storage. */
(() => {
  const query = new URLSearchParams(location.search);
  const house = Object.hasOwn(HOUSES, query.get('h')) ? HOUSES[query.get('h')] : null;
  const from = query.get('from'), to = query.get('to');
  const $ = s => document.querySelector(s);
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const nights = isDay(from) && isDay(to) ? Math.round((parse(to) - parse(from)) / 864e5) : 0;

  /* opened without a request: say so and point to the houses */
  if (!house || nights < 1) {
    document.title = 'No request yet — Arkenstone';
    $('[data-title]').textContent = 'No request yet';
    $('[data-lead]').innerHTML = 'Choose a house and your days first. <a href="houses.html">See the houses</a>';
    $('[data-asked]').hidden = true;
    $('#reads-title').textContent = 'From the journal';
    return;
  }

  let you = {};
  try { you = JSON.parse(sessionStorage.getItem('request') || '{}'); } catch { /* storage off: a plain greeting */ }
  const name = (you.name || '').trim(), email = (you.email || '').trim();
  $('[data-lead]').textContent = `Thank you${name ? `, ${name}` : ''}. A host answers ${email ? `at ${email} ` : ''}within a day.`;

  const long = s => parse(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  $('[data-img]').src = `img/${house.img}.jpg`;
  $('[data-img]').alt = house.alt;
  $('[data-house]').textContent = house.name;
  $('[data-from]').textContent = long(from);
  $('[data-to]').textContent = long(to);
  $('[data-guests]').textContent = Math.max(1, Math.min(house.sleeps, Number(query.get('guests')) || 2));
  $('[data-nights]').textContent = `${nights} ${nights === 1 ? 'night' : 'nights'}`;
  $('[data-total]').textContent = `€${(nights * house.price).toLocaleString('en-GB')}`;
  $('[data-place-link]').href = `place.html?p=${house.place.replace('The ', '').toLowerCase()}`;
  $('[data-pin]').style.cssText = `left:${house.pin[0]}%;top:${house.pin[1]}%`;
  $('[data-way]').textContent = `${house.name} is ${house.place === 'The Cape' ? 'on' : 'in'} ${house.place.replace(/^The/, 'the')}, 50 minutes from the airport by car. Your host meets you at the door.`;
})();
