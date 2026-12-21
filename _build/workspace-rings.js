// Pause in place so coming back to the example never restarts the orbit.
(() => {
  const rings = document.querySelector('.workspace-rings');
  if (!rings || !('IntersectionObserver' in window)) return;
  let visible = false, stopped = false;
  const update = () => rings.classList.toggle('is-lit', visible && !document.hidden && !stopped);
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(rings);
  document.addEventListener('visibilitychange', update);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !visible || document.querySelector('#ms-menu:not([hidden])')) return;
    stopped = true;
    update();
  }, {capture:true});
})();
