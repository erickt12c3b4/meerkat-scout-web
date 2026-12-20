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
  const button = portrait.querySelector('button');
  const path = button.querySelector('path');
  const icons = {
    Play:'M6 4v12l10-6z',
    Pause:'M5 4h4v12H5zM11 4h4v12h-4z',
    Replay:'M5.3 5.7A6.5 6.5 0 1 1 3.5 11H6a4 4 0 1 0 1-3.6L10 10H3V3.5z'
  };
  const manual = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType);
  const supported = video.canPlayType('video/mp4; codecs="avc1.64001F"');
  let visible = false, autoplay = !manual, wanted = false, loading, clip;
  video.muted = true;
  video.disablePictureInPicture = true;

  function control(action, show = false) {
    button.setAttribute('aria-label', action + ' Scout’s greeting');
    button.toggleAttribute('data-show', show);
    path.setAttribute('d', icons[action]);
  }
  function reset() {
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
  function retry() {
    wanted = false;
    reset();
    control('Play', true);
  }

  async function update() {
    button.hidden = motion.matches || !supported;
    if (motion.matches) return reset();
    if (!visible || document.hidden || !wanted || !supported) {
      video.pause();
      return;
    }
    if (loading || !video.paused) return;
    if (!clip) {
      // One small MP4. Use a local URL so playback and replay need no range requests.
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
        if (!request.signal.aborted) retry();
        return;
      }
      loading = null;
      if (!visible || document.hidden || !wanted) return;
    }
    if (video.ended) video.currentTime = 0;
    try {
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError' || !clip) return;
      if (error.name !== 'NotAllowedError') return retry();
      wanted = false;
      control('Play', true);
    }
  }

  button.addEventListener('click', () => {
    autoplay = false;
    wanted = video.paused;
    if (wanted && !visible) portrait.scrollIntoView({block:'center'});
    if (!wanted) control('Play', true);
    update();
  });
  video.addEventListener('playing', () => {
    if (motion.matches || !visible || document.hidden || !wanted) return video.pause();
    advice.classList.add('greeting');
    control('Pause');
  });
  video.addEventListener('ended', () => {
    wanted = false;
    advice.classList.remove('greeting');
    control('Replay');
  });
  video.addEventListener('error', () => { if (clip && video.error) retry(); });
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
  control('Play', manual);
  update();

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
