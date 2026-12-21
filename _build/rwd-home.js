// Homepage responsive runtime — inlined by responsive.mjs. Fit the 1440px design to smaller desktops,
// scale [data-fit] mockups on mobile, control the mobile menu and cue the platform examples.
(function () {
  var doc = document, root = doc.documentElement, fits = [].slice.call(doc.querySelectorAll('[data-fit]')), raf = 0;
  function num(v) { return parseFloat(v) || 0; }
  function apply() {
    raf = 0;
    var w = window.innerWidth;
    root.style.setProperty('--z', (w >= 1152 && w < 1440) ? (w / 1440).toFixed(4) : '1');
    fits.forEach(function (el) {
      if (w >= 1152) { el.style.zoom = ''; return; }
      el.style.zoom = '1';
      var nat = num(el.getAttribute('data-fit')), p = el.parentElement, ps = getComputedStyle(p), es = getComputedStyle(el);
      var avail = p.clientWidth - num(ps.paddingLeft) - num(ps.paddingRight) - Math.max(0, num(es.marginLeft)) - Math.max(0, num(es.marginRight));
      el.style.zoom = Math.min(1, Math.max(.2, avail / nat)).toFixed(4);
      // Let the recommendation below the price charts keep its native text size.
      if (el.dataset.r === 'price-mock') el.style.setProperty('--chart-zoom', el.style.zoom);
    });
  }
  function queue() { if (!raf) raf = requestAnimationFrame(apply); }
  window.addEventListener('resize', queue);
  apply();

  var btn = doc.querySelector('[data-r=burger]'), menu = doc.getElementById('ms-menu');
  if (!btn || !menu) return;
  function set(open) {
    if (open) { menu.hidden = false; menu.setAttribute('data-open', ''); } else { menu.removeAttribute('data-open'); menu.hidden = true; }
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { set(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); }
  });
  doc.addEventListener('focusin', function (e) {
    if (!menu.hidden && e.target !== btn && !menu.contains(e.target)) set(false);
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1152) set(false); });
})();

// Play each platform example once as it comes into view. Links and previews work without JavaScript.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const previews = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .55) continue;
      const link = entry.target;
      previews.unobserve(link);
      link.classList.add('part-enter');
      link.addEventListener('animationend', () => link.classList.remove('part-enter'), {once:true});
    }
  }, {threshold:.55});
  document.querySelectorAll('#platform .parts a').forEach(link => previews.observe(link));
}
