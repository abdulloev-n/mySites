/* One template for the three places: place.html?p=cove|hills|cape. Runs before main.js. */
(() => {
  const places = {
    cove: {
      name: 'The Cove', img: 'coast-cove', alt: 'Clear water in a small rocky cove', line: 'Swim before breakfast',
      mood: 'A small bay, flat warm rocks and water you can see the bottom of. It stays quiet until the afternoon.',
      near: [['The beach', '15 minutes on foot'], ['Porto Vela, bread and fish', '10 minutes by car'], ['A taverna on the rocks', '20 minutes on foot']],
      post: ['journal-path', 'A narrow path along the coast', 'The path between the Cove and the Cape'],
    },
    hills: {
      name: 'The Hills', img: 'coast-hills', alt: 'Olive terraces on the hills above the sea', line: 'Shade, bells and long lunches',
      mood: 'Olive terraces above the village. The nights are cooler, the days slower, and the sea is always in view.',
      near: [['The sea', '10 minutes by car'], ['Porto Vela, the morning market', '12 minutes by car'], ['An olive press you can visit', '5 minutes by car']],
      post: ['journal-market', 'Fruit crates at a morning market', 'A market morning, from the first crate to the last fig'],
    },
    cape: {
      name: 'The Cape', img: 'coast-cape', alt: 'Cliffs of the cape in evening light', line: 'The last light on the coast',
      mood: 'A narrow headland with the sea on both sides. Wind, stone steps and very little else.',
      near: [['Swimming off the rocks', 'at the door'], ['Porto Vela, for supplies', '15 minutes by car'], ['The lighthouse walk', '30 minutes on foot']],
      post: ['journal-plaster', 'Hand-applied lime plaster on a wall', 'Why the walls stay cool in August'],
    },
  };
  const asked = new URLSearchParams(location.search).get('p');
  const key = Object.hasOwn(places, asked) ? asked : 'cove';
  const place = places[key];
  const $ = s => document.querySelector(s);
  const lower = name => name.replace('The', 'the');
  const houses = Object.entries(HOUSES).filter(([, h]) => h.place === place.name);

  document.title = `${place.name} — Arkenstone`;
  document.querySelectorAll('[data-name]').forEach(el => { el.textContent = place.name; });
  $('[data-cover]').src = `img/${place.img}.jpg`;
  $('[data-cover]').alt = place.alt;
  $('[data-line]').textContent = place.line;
  $('[data-mood]').textContent = place.mood;
  $('[data-here-title]').textContent = `${houses.length === 1 ? 'The house' : 'Houses'} ${key === 'cape' ? 'on' : 'in'} ${lower(place.name)}`;
  $('[data-houses]').innerHTML = houses.map(([k, h]) => `
    <li><a href="house.html?h=${k}"><div class="media"><img src="img/${h.img}.jpg" alt="${h.alt}" loading="lazy"></div><h3>${h.name}</h3><p>${h.sleeps} guests · from €${h.price} a night</p></a></li>`).join('');
  $('[data-near]').innerHTML = place.near.map(([what, far]) => `<li><span>${what}</span><span>${far}</span></li>`).join('');
  const [img, alt, title] = place.post;
  $('[data-post-img]').src = `img/${img}.jpg`;
  $('[data-post-img]').alt = alt;
  $('[data-post-link]').href = `article.html?a=${img.replace('journal-', '')}`;
  $('[data-post-title]').textContent = title;
  $('[data-others]').innerHTML = Object.entries(places).filter(([k]) => k !== key).map(([k, p]) => `
    <li><a href="place.html?p=${k}"><div class="media"><img src="img/${p.img}.jpg" alt="${p.alt}" loading="lazy"></div><h3>${p.name}</h3></a></li>`).join('');
})();
