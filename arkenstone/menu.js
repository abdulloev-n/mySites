/* The phone menu. Loaded before the animation libraries, so it works while they are still on the way. */
(() => {
  const head = document.querySelector('.head');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const burger = document.querySelector('.burger');
  const isOpen = () => burger?.getAttribute('aria-expanded') === 'true';
  let menuMotion = [];
  let menuTimer;
  let menuWatch;
  function menu(open) {
    if (open === isOpen()) return;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    head.toggleAttribute('data-lenis-prevent', open);
    // the system back gesture closes the menu where the browser supports it
    menuWatch?.destroy();
    menuWatch = null;
    if (open && window.CloseWatcher) { menuWatch = new CloseWatcher(); menuWatch.onclose = () => menu(false); }
    clearTimeout(menuTimer);
    menuMotion.forEach(a => a.cancel());
    menuMotion = [];
    // only the phone menu moves; on wide screens there is nothing to unfold
    const move = !still && burger.offsetParent !== null;
    if (open) head.classList.add('open');
    else if (!move) head.classList.remove('open');
    if (!move) return;
    const nav = head.querySelector('.nav');
    const easing = 'cubic-bezier(.22,.61,.36,1)';
    const whole = 'inset(0 0 0px 0)';
    const bar = `inset(0 0 ${Math.max(0, head.offsetHeight - burger.offsetTop - burger.offsetHeight - 16)}px 0)`;
    if (open) {
      menuMotion = [head.animate([{ clipPath: bar }, { clipPath: whole }], { duration: 420, easing }),
        ...[...nav.children].map((a, i) => a.animate([{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }], { duration: 350, delay: 80 + i * 45, easing, fill: 'backwards' }))];
    } else {
      const fold = head.animate([{ clipPath: whole }, { clipPath: bar }], { duration: 320, easing, fill: 'forwards' });
      const fade = nav.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing, fill: 'forwards' });
      menuMotion = [fold, fade];
      // a timer, not onfinish: the menu has to close even if the browser is not painting
      menuTimer = setTimeout(() => { head.classList.remove('open'); fold.cancel(); fade.cancel(); }, 320);
    }
  }
  burger?.addEventListener('click', () => menu(!isOpen()));
  addEventListener('pageshow', e => { if (e.persisted) menu(false); });
  document.querySelector('.nav')?.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
})();
