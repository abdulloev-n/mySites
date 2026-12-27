/* Scripted motion in one place. Everything works without it: callers use window.motion?. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.22,.61,.36,1)';
  const run = (el, frames, duration = 400, delay = 0) => !still && el.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
  const rise = (els, step = 60) => [].concat(els).forEach((el, i) => run(el, [{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], 420, i * step));

  /* photo viewer: the old picture dissolves into the new one */
  function crossfade(img, change) {
    if (still) return change();
    img.parentNode.querySelector('.ghost')?.remove();
    const ghost = img.cloneNode();
    ghost.className = 'ghost';
    ghost.alt = '';
    img.after(ghost);
    change();
    img.decode().catch(() => {}).then(() => {
      run(img, [{ opacity: 0 }, { opacity: 1 }], 350);
      const out = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: ease, fill: 'forwards' });
      out.onfinish = () => ghost.remove();
    });
  }

  /* date picker: opens from its resting place, glides between fields */
  function picker(pop, wasOpen, from) {
    if (still) return;
    if (!wasOpen) {
      // the sheet and upward states must settle before the opening transition starts
      pop.style.transition = 'none';
      void pop.offsetHeight;
      pop.style.transition = '';
      return;
    }
    const to = pop.getBoundingClientRect();
    if (!pop.classList.contains('is-sheet')) run(pop, [{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: '0 0' }], 350);
    run(pop.querySelector(pop.classList.contains('is-guests') ? '.fdr-guests' : '.fdr-cal'), [{ opacity: 0 }, { opacity: 1 }], 350);
  }
  const month = (el, dir) => run(el, [{ opacity: 0, translate: `${dir * 24}px 0` }, { opacity: 1, translate: '0 0' }], 320);

  /* catalogue: snapshot before a redraw, then animate the difference */
  function catalogue() {
    const q = s => document.querySelector(s);
    const list = q('.homes'), atlas = q('.atlas'), none = q('.none'), taken = q('.taken'), results = q('.results');
    const homes = [...list.querySelectorAll('.home')];
    const shown = el => !el.hidden;
    const was = { list: shown(list), atlas: shown(atlas), none: shown(none), taken: shown(taken) && taken.textContent };
    const rects = new Map(was.list ? homes.filter(shown).map(h => [h, h.getBoundingClientRect()]) : []);
    return () => {
      if (still) return;
      results.querySelectorAll(':scope > .ghost').forEach(g => g.remove());
      if (shown(list)) {
        if (!was.list) rise(homes.filter(shown));
        else {
          const base = results.getBoundingClientRect();
          homes.forEach(h => {
            const old = rects.get(h);
            if (shown(h) && !old) rise(h);
            else if (shown(h)) {
              const now = h.getBoundingClientRect();
              if (old.left !== now.left || old.top !== now.top) run(h, [{ translate: `${old.left - now.left}px ${old.top - now.top}px` }, { translate: '0 0' }], 450);
            } else if (old) {
              const ghost = h.cloneNode(true);
              ghost.hidden = false;
              ghost.inert = true;
              ghost.classList.add('ghost');
              ghost.setAttribute('aria-hidden', 'true');
              Object.assign(ghost.style, { left: `${old.left - base.left}px`, top: `${old.top - base.top}px`, width: `${old.width}px` });
              results.append(ghost);
              ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: ease, fill: 'forwards' }).onfinish = () => ghost.remove();
            }
          });
        }
      }
      if (shown(atlas) && !was.atlas) {
        rise(atlas.querySelector('.map'));
        rise([...atlas.querySelectorAll('.rows li')]);
        rise([...atlas.querySelectorAll('.pin b')]);
      }
      if (shown(none) && !was.none) rise(none);
      if (shown(taken) && taken.textContent !== was.taken) rise(taken);
    };
  }

  window.motion = { crossfade, picker, month, catalogue };

  /* texts that get rewritten (quote, prices, counts, field values) fade up when the words change */
  const swaps = '.quote,.finder-msg,.fdr-value,.fdr-count,.fdr-hint,.count,.home-price,.viewer-nav p,.err';
  addEventListener('DOMContentLoaded', () => {
    const seen = new WeakMap();
    document.querySelectorAll(swaps).forEach(el => seen.set(el, el.textContent));
    new MutationObserver(records => new Set(records.map(r => r.target.closest?.(swaps))).forEach(el => {
      if (!el || seen.get(el) === el.textContent) return;
      seen.set(el, el.textContent);
      if (el.textContent) run(el, [{ opacity: 0, translate: '0 4px' }, { opacity: 1, translate: '0 0' }], 300);
    })).observe(document.body, { childList: true, subtree: true });
  });

  /* browsers without cross-page view transitions: fade out before leaving */
  if (still || 'onpagereveal' in window) return;
  let leaving;
  const stay = () => { leaving?.cancel(); leaving = null; };
  addEventListener('pageshow', stay);
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.hash && a.pathname === location.pathname && a.search === location.search) return;
    e.preventDefault();
    stay();
    leaving = document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: ease, fill: 'forwards' });
    setTimeout(() => { location.href = a.href; }, 220);
    // if the page is still here (cancelled or failed load), show it again
    setTimeout(stay, 2000);
  });
})();
