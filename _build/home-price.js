// The price chart can be a full screen above Scout. Cue each when it comes into view.
(function () {
  const section = document.getElementById('price-intelligence');
  if (!section || !('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const range = section.querySelector('.market-comparison');
  const history = section.querySelector('.price-history');
  const advice = section.querySelector('.price-advice');
  const portrait = advice.querySelector('.price-scout');
  const video = portrait.querySelector('video');
  const limited = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType);
  let autoplay = !limited && !!video.canPlayType('video/mp4; codecs="avc1.64001F"');
  let visible = false, wanted = false, loading, clip;
  video.muted = true;
  video.disablePictureInPicture = true;

  function reset() {
    wanted = false;
    advice.classList.remove('greeting');
    loading?.abort();
    loading = null;
    video.pause();
    if (clip) {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(clip);
      clip = null;
    }
  }
  async function update() {
    if (motion.matches) return reset();
    if (!visible || document.hidden || !wanted) return video.pause();
    if (loading || !video.paused) return;
    if (!clip) {
      // Use a local URL so playback needs no range requests.
      const request = new AbortController();
      loading = request;
      try {
        const res = await fetch('assets/scout/price-greeting.mp4?v=2', {signal:request.signal});
        if (!res.ok) throw new Error('Greeting unavailable');
        const blob = await res.blob();
        if (request.signal.aborted) return;
        clip = URL.createObjectURL(blob);
        video.src = clip;
      } catch {
        if (!request.signal.aborted) reset();
        return;
      }
      loading = null;
      if (!visible || document.hidden || !wanted) return;
    }
    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'AbortError' && clip) reset();
    }
  }

  video.addEventListener('playing', () => {
    if (motion.matches || !visible || document.hidden || !wanted) return video.pause();
    advice.classList.add('greeting');
  });
  onScoutFinish(video, () => {
    wanted = false;
    advice.classList.remove('greeting');
  });
  video.addEventListener('error', () => { if (clip && video.error) reset(); });
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);

  function onVisibility(entries, observer) {
    for (const {target, intersectionRatio} of entries) {
      if (target === portrait) {
        // Wait for room to expand, then allow play until Scout leaves the screen.
        visible = intersectionRatio > 0;
        if (autoplay && intersectionRatio >= .9) {
          autoplay = false;
          wanted = true;
        }
        update();
      } else if (intersectionRatio >= .35) {
        observer.unobserve(target);
        if (motion.matches) continue;
        if (target === range) {
          // Follow the real market positions, ending on the merchant's price.
          range.querySelectorAll('circle').forEach(dot => {
            dot.style.setProperty('--beat', (dot.cx.baseVal.value * 1.8) + 'ms');
          });
        }
        target.classList.add('in-view');
      }
    }
  }
  // Reserve space for the sticky header and the enlarged portrait. A phone
  // rotated to landscape can have less than 360px of total vertical room.
  const short = matchMedia('(max-height:359px)');
  let observer;
  function observe() {
    observer?.disconnect();
    const rootMargin = short.matches ? '-116px 0px -50px' : '-156px 0px -80px';
    observer = new IntersectionObserver(onVisibility, {threshold:[0,.35,.9], rootMargin});
    [range, history, portrait].forEach(el => observer.observe(el));
  }
  short.addEventListener('change', observe);
  observe();
})();
