document.documentElement.classList.add('js');
const head = document.querySelector('.head');
const toast = document.querySelector('.toast');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const animate = Boolean(window.gsap && window.ScrollTrigger) && !still;
/* films over stills: silent loops, fetched once the page is in, played only while on screen.
   Created before the motion below, so they drift and zoom together with their pictures */
if (!still && !navigator.connection?.saveData) document.querySelectorAll('[data-video]').forEach(box => {
  const film = document.createElement('video');
  film.muted = film.loop = film.playsInline = true;
  for (const name of ['muted', 'playsinline', 'disableremoteplayback']) film.setAttribute(name, '');
  film.setAttribute('aria-hidden', 'true');
  film.preload = 'none';
  film.addEventListener('playing', () => film.classList.add('on'), { once: true });
  box.querySelector('img').after(film);
  const watch = () => new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return film.pause();
    if (!film.src) film.src = box.dataset.video;
    film.play().catch(() => {}); // autoplay refused (battery saver): the still stays
  }, { rootMargin: '200px' }).observe(box);
  if (document.readyState === 'complete') watch(); else addEventListener('load', watch);
});
let toastTimer;
function say(text) {
  toast.textContent = text;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);
}


let lastY = 0;
function onScroll() {
  const y = scrollY;
  // on the home page the header turns white before the big title can run into it
  const title = document.querySelector('.hero h1');
  head.classList.toggle('solid', title ? title.getBoundingClientRect().top < head.offsetHeight : y > innerHeight * 0.6);
  // the pinned row of houses fills the screen: the header stays out of its way
  const row = document.querySelector('.houses.pinned');
  const box = row && row.getBoundingClientRect();
  const covered = Boolean(box) && box.top < 1 && box.bottom > innerHeight - 1;
  head.classList.toggle('hide', (covered || (y > lastY && y > innerHeight)) && !head.classList.contains('open'));
  lastY = y;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
// the dates bar is already on the first screen: a link to it starts at the top
if (location.hash === '#dates') addEventListener('load', () => scrollTo({ top: 0, behavior: 'instant' }));

// coast: the picture follows the name under the pointer or keyboard focus
const places = document.querySelectorAll('.place');
places.forEach(place => {
  const show = () => places.forEach(p => p.classList.toggle('is-on', p === place));
  place.addEventListener('pointerenter', show);
  place.addEventListener('focusin', show);
});

// no single word on a last line: the last two words travel together
document.querySelectorAll('main p, main h2, main h3').forEach(el => {
  const last = el.lastChild;
  if (last?.nodeType === 3) last.data = last.data.replace(/([^\s–—·-]) +(\S{1,12})\s*$/, '$1\u00a0$2');
});

if (animate) gsap.registerPlugin(ScrollTrigger);

// footer: the sheet slides up and uncovers it, if it fits on one screen
const foot = document.querySelector('.foot');
const spacer = document.querySelector('.foot-spacer');
let footHeight = -1;
let footMotion = [];
function fitFoot() {
  if (!foot) return; // the request form has no footer
  const h = foot.offsetHeight;
  const next = !still && h <= innerHeight ? h : 0;
  if (next === footHeight) return;
  footHeight = next;
  foot.style.visibility = 'hidden';
  requestAnimationFrame(() => { foot.style.visibility = ''; });
  document.body.classList.toggle('reveal', next > 0);
  spacer.style.height = next + 'px';
  if (!animate) return;
  footMotion.forEach(t => { t.scrollTrigger.kill(); t.kill(); });
  footMotion = [];
  gsap.set('.foot-in, .foot-dim', { clearProps: 'all' });
  if (next) {
    const scrollTrigger = () => ({ trigger: spacer, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true });
    footMotion = [
      gsap.fromTo('.foot-in', { y: 200 }, { y: 0, ease: 'none', scrollTrigger: scrollTrigger() }),
      gsap.fromTo('.foot-dim', { opacity: 0.85 }, { opacity: 0, ease: 'none', scrollTrigger: scrollTrigger() })
    ];
  }
  ScrollTrigger.refresh();
}
addEventListener('resize', fitFoot);
if (window.ResizeObserver) new ResizeObserver(fitFoot).observe(foot || document.body);
// keyboard users: a focused footer link must not stay under the sheet
foot?.addEventListener('focusin', e => {
  if (footHeight > 0 && e.target.matches(':focus-visible')) scrollTo(0, document.documentElement.scrollHeight);
});

// motion: everything above works without it
if (animate) {
  if (window.Lenis) {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]:not(.skip)').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      // the dates form sits at the bottom of the first screen, not at its top
      // Lenis ignores scroll-margin, so it is read here: headings must not land under the header
      const offset = id === '#dates' ? -Math.max(0, innerHeight - target.offsetHeight - 24) : -(parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      lenis.scrollTo(id === '#main' ? 0 : target, { offset });
      // the address and the keyboard follow the jump
      if (id !== '#main' && location.hash !== id) history.pushState(history.state, '', id);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }));
  }

  const home = document.querySelector('.hero');
  if (home) homeMotion();
  else sharedMotion();
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
}

function homeMotion() {
  // intro, timed to start as the preloader lifts; skipped if scripts arrived late
  const lift = document.querySelector('.preload')?.getAnimations().find(a => /^pre-(out|veil)$/.test(a.animationName));
  const lifted = lift ? lift.currentTime : Infinity;
  const opens = lift ? lift.effect.getTiming().delay : 0;
  if (lifted < opens + 150 && scrollY < 10) {
    const delay = Math.max(0, (opens + 100 - lifted) / 1000);
    gsap.from('.line>span', { yPercent: 108, duration: 1.4, ease: 'power4.out', stagger: 0.16, delay });
    gsap.from('.hero-media img, .hero-media video', { scale: 1.15, duration: 2.2, ease: 'power3.out', delay });
    gsap.from('.head', { opacity: 0, duration: 0.9, delay: delay + 0.4, clearProps: 'opacity' });
    gsap.from('.hero-note, .finder', { opacity: 0, y: 32, duration: 1, ease: 'power3.out', stagger: 0.12, delay: delay + 0.5, clearProps: 'opacity,transform' });
  }

  // hero: picture lags behind the page, headline runs ahead of it
  const heroScroll = () => ({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true });
  gsap.fromTo('.hero-media', { yPercent: 0, scale: 1 }, { yPercent: 28, scale: 1.12, ease: 'none', scrollTrigger: heroScroll() });
  gsap.to('.hero h1', { y: () => -innerHeight * 0.18, ease: 'none', scrollTrigger: heroScroll() });

  // houses
  const houses = document.querySelector('.houses');
  const track = document.querySelector('.track');
  const wrap = document.querySelector('.track-wrap');
  const cards = gsap.utils.toArray('.card');
  const shut = { up: 'inset(100% 0% 0% 0%)', side: 'inset(0% 0% 0% 100%)', open: 'inset(0% 0% 0% 0%)' };
  const unveil = (el, from, scrollTrigger) => gsap.fromTo(el, { clipPath: from }, { clipPath: shut.open, duration: 1.3, ease: 'power4.inOut', scrollTrigger });

  const mm = gsap.matchMedia();
  // a mouse on a wide screen: vertical scroll moves the row sideways, pictures drift inside their frames
  mm.add('(min-width: 600px) and (min-height: 480px) and (pointer: fine)', () => {
    const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    houses.classList.add('pinned');
    wrap.scrollLeft = 0;
    // refreshPriority: measured before the triggers below it, even when rebuilt on resize
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: houses, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: 1 } });
    const leftOf = card => card.getBoundingClientRect().left - track.getBoundingClientRect().left;
    cards.forEach(card => {
      const media = card.querySelector('.media');
      gsap.fromTo(media.querySelector('img'), { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      if (leftOf(card) < innerWidth * 0.9) unveil(media, shut.up, { trigger: houses, start: 'top 70%' });
      else unveil(media, shut.side, { trigger: card, containerAnimation: tween, start: 'left 92%' });
    });
    // keyboard focus brings the card into view
    const onFocus = e => {
      if (!e.target.matches(':focus-visible')) return;
      const st = tween.scrollTrigger;
      scrollTo(0, st.start + Math.min(dist(), Math.max(0, leftOf(e.target.closest('.card')) - 40)));
    };
    track.addEventListener('focusin', onFocus);
    return () => { houses.classList.remove('pinned'); track.removeEventListener('focusin', onFocus); };
  });
  // fingers and small screens: swipe row, pictures drift with the page
  mm.add('(max-width: 599px), (max-height: 479px), (pointer: coarse)', () => {
    cards.forEach(card => {
      const media = card.querySelector('.media');
      gsap.fromTo(media.querySelector('img'), { scale: 1.16, yPercent: -7 }, { scale: 1.16, yPercent: 7, ease: 'none', scrollTrigger: { trigger: houses, start: 'top bottom', end: 'bottom top', scrub: true } });
      unveil(media, shut.up, { trigger: houses, start: 'top 75%' });
    });
  });

  // statement lights up word by word
  const p = document.querySelector('[data-words]');
  p.setAttribute('aria-label', p.textContent);
  p.innerHTML = p.textContent.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join(' ');
  gsap.fromTo(p.children, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 45%', scrub: true } });

  // headings rise line by line
  gsap.utils.toArray('.stay-title .ln, .band h2>span, .post h3, .final h2').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/ +/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    const words = el.querySelectorAll('.w>span');
    gsap.set(words, { yPercent: 115 });
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => {
        // lines are read at the moment of entry, so any width works
        const tops = [...new Set([...words].map(w => w.parentNode.offsetTop))];
        gsap.to(words, { yPercent: 0, duration: 1.2, ease: 'power4.out', delay: i => tops.indexOf(words[i].parentNode.offsetTop) * 0.12 });
      }
    });
  });

  // pictures open from the bottom edge and drift inside their frames
  gsap.utils.toArray('.stay .media, .post .media').forEach(el => unveil(el, shut.up, { trigger: el, start: 'top 85%' }));
  gsap.utils.toArray('.px').forEach(el => {
    gsap.fromTo(el.querySelectorAll('img, video'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.stay-detail', { y: 64 }, { y: -64, ease: 'none', scrollTrigger: { trigger: '.stay-grid', start: 'top bottom', end: 'bottom top', scrub: true } });

  // hairlines draw in
  gsap.utils.toArray('.times li').forEach(li => {
    const scrollTrigger = { trigger: li, start: 'top 88%' };
    gsap.from(li.querySelector('.rule'), { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger });
    gsap.from(li.querySelectorAll('.time, div'), { y: 32, opacity: 0, duration: 1, delay: 0.3, stagger: 0.1, ease: 'power3.out', scrollTrigger: { ...scrollTrigger } });
  });

  gsap.utils.toArray('.coast-label, .houses-more, .band .label, .band-note, .journal .label, .posts-side .arrow, .stay-copy>.arrow').forEach(el => {
    gsap.from(el, { y: 32, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
  });

  gsap.fromTo('.band-media', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.final-media img, .final-media video', { scale: 1.2, yPercent: -8 }, { scale: 1.2, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.utils.toArray('.final-body > :not(h2)').forEach(el => {
    gsap.from(el, { y: 32, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
}

/* inner pages: the first screen settles in on load, the rest arrives as it is scrolled to */
function sharedMotion() {
  const all = s => gsap.utils.toArray(s);
  const done = { clearProps: 'opacity,transform' };

  // the first screen enters by CSS (motion.css); scripts only hide what is still below it
  const below = el => el.getBoundingClientRect().top > innerHeight;

  // pictures open from the bottom edge
  all('.spot .media, .shot .media, .others .media, .home .media, .recap .media, .reads .media, .wall .media, .entry .media, .art-inset .media, .mentioned .media, .more .media, .near .media, .here .media, .story-link .media, .elsewhere .media, .chart-map, .where-map, .way-map').filter(below).forEach(el => {
    const scrollTrigger = { trigger: el, start: 'top 90%', once: true };
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger });
  });

  // headings and blocks rise, one after another when they arrive together
  const blocks = all('main h2:not(dialog h2):not(.step h2), .spot h3, .spot p, .spot .where-to, .reach dl div, .season-rows li, .seasons-note, .seasons-more, .story>p, .story>ul, .rooms dl div, .rooms [data-plan], .book>p, .book .finder, .where p, .where .arrow, .others h3, .near h2, .near li p, .reads h3, .next li, .recap dl div, .req .steps, .req .sum, .faq details, .rules li, .entry>p, .prose>p, .art-inset figcaption, .mentioned h3, .more h3, .hosts-more, .ask-form, .ask-reach, .mood p, .here h3, .here li p, .near-rows li, .story-link h2, .story-link .label, .elsewhere h3, .legal-text p, .toc, .home-price, .home-facts, .mentioned .label, .mentioned p, .others li p, .gallery-more, .way p, .way .arrow, .reads-more, .ask-note, .ask-reach, .ask-next, .near-more').filter(below);
  addEventListener('focusin', e => blocks.filter(b => b.contains(e.target)).forEach(b => { gsap.killTweensOf(b); gsap.set(b, { clearProps: 'opacity,transform' }); }));
  if (blocks.length) {
    gsap.set(blocks, { y: 40, opacity: 0 });
    ScrollTrigger.batch(blocks, { start: 'top 95%', once: true, onEnter: els => gsap.to(els, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.09, ...done }) });
  }

  all('.px').forEach(el => {
    gsap.fromTo(el.querySelectorAll('img, video'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}
fitFoot();
