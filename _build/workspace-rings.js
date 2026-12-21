// One pass when the mockup enters view, with a still fallback.
(() => {
  const rings = document.querySelector('.workspace-rings');
  if (!rings || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const threshold = .2;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < threshold) return;
    rings.classList.add('is-lit');
    observer.disconnect();
  }, {threshold});
  observer.observe(rings);
})();
