/* One template for the three stories: article.html?a=market|plaster|path. Runs before main.js. */
(() => {
  const stories = {
    market: {
      topic: 'The table', title: 'A market morning, from the first crate to the last fig',
      lead: 'What to buy in Porto Vela, and when to arrive.',
      alt: 'Fruit crates at a morning market',
      first: ['The market sets up on the harbour street before the shutters open. By eight the fishermen have laid out what came in, and by ten the best of it is gone.', 'Go with a bag and no list. Buy what looks good today: figs in late summer, small lemons all year, tomatoes that smell of the leaf.'],
      inset: ['article-market', 'Figs, lemons and tomatoes on a stall by the harbour', 'The first crates are by the boats.'],
      second: ['Bread comes from the second door on the left. Ask for the round loaf, it keeps for two days.', 'Lunch then makes itself: oil, salt, the loaf and whatever you carried home.'],
      house: 'olive',
    },
    plaster: {
      topic: 'The houses', title: 'Why the walls stay cool in August',
      lead: 'Lime, thick stone and small windows.',
      alt: 'Hand-applied lime plaster on a wall',
      first: ['The walls of these houses are as deep as an arm. Stone takes the heat of the day slowly and gives it back at night, when you want it.', 'Lime plaster lets the wall breathe. Damp leaves, and the rooms smell of nothing at all.'],
      inset: ['article-plaster', 'A deep window in a freshly plastered wall', 'Stone this deep keeps the heat outside.'],
      second: ['Close the shutters at noon and open everything after sunset. It is the whole method.', 'When something cracks, it is repaired with the same lime, by the same family of plasterers.'],
      house: 'tower',
    },
    path: {
      topic: 'On foot', title: 'The path between the Cove and the Cape',
      lead: 'Two hours, one swim and no road.',
      alt: 'A narrow path along the coast',
      first: ['The path starts behind the last boat shed and climbs through pines. It is narrow, stony and easy to follow.', 'After an hour the trees stop and the whole headland is in front of you. Take water: there is nowhere to buy it.'],
      inset: ['article-path', 'The path leaving the pines above the sea', 'Where the pines stop, the headland opens.'],
      second: ['Wear shoes with grip. The last descent to the Cape is loose in places.', 'Start early or late. In the middle of a summer day there is no shade.'],
      house: 'cliff',
    },
  };
  const asked = new URLSearchParams(location.search).get('a');
  const key = Object.hasOwn(stories, asked) ? asked : 'market';
  const story = stories[key];
  const house = HOUSES[story.house];
  const $ = s => document.querySelector(s);
  const paragraphs = list => list.map(t => `<p>${t}</p>`).join('');

  document.title = `${story.title} — Arkenstone`;
  $('[data-topic]').textContent = story.topic;
  $('[data-title]').textContent = story.title;
  $('[data-lead]').textContent = story.lead;
  document.querySelector('meta[name=description]').content = story.lead;
  $('[data-cover]').src = `img/journal-${key}.jpg`;
  $('[data-cover]').alt = story.alt;
  $('[data-first]').innerHTML = paragraphs(story.first);
  const [img, alt, caption] = story.inset;
  $('[data-inset]').src = `img/${img}.jpg`;
  $('[data-inset]').alt = alt;
  $('[data-caption]').textContent = caption;
  $('[data-second]').innerHTML = paragraphs(story.second);
  $('[data-house]').href = `house.html?h=${story.house}`;
  $('[data-house]').innerHTML = `<div class="media"><img src="img/${house.img}.jpg" alt="${house.alt}" loading="lazy"></div><h3>${house.name}</h3><p>${house.place} · ${house.sleeps} guests · from €${house.price} a night</p>`;
  $('[data-more]').innerHTML = Object.entries(stories).filter(([k]) => k !== key).map(([k, s]) => `
    <li><a href="article.html?a=${k}"><div class="media"><img src="img/journal-${k}.jpg" alt="${s.alt}" loading="lazy"></div><h3>${s.title}</h3></a></li>`).join('');
})();
