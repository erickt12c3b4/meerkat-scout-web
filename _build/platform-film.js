// One silent play over the opening still. Cue the example from the clip clock, including after pauses.
(function () {
  const scene = document.querySelector('.diagnostic-scene, .feed-scene, .conversion-scene');
  if (!scene) return;
  const cueAt = scene.classList.contains('feed-scene') ? feedCue
    : scene.classList.contains('conversion-scene') ? conversionCue : diagnosticsCue;
  const withCard = cueAt !== diagnosticsCue;
  const stacked = matchMedia('(max-width:1151px)');
  const film = scene.querySelector('video');
  const land = film.parentElement;
  const still = land.querySelector('img');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !film.canPlayType('video/mp4; codecs="avc1.64001F"')) return;
  if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType)) return;
  let visible = false, finished = false, loading, clip, frame;
  film.muted = true;

  function diagnosticsCue(t) {
    const trace = Math.max(0, Math.min(1, (t - 3.1) / .55, (5.2 - t) / .35));
    if (trace > 0) scene.style.setProperty('--trace', trace);
    else scene.style.removeProperty('--trace');
    return t < .4 || t >= 5.2 ? '' : t < 1.5 ? 'error' : t < 3.1 ? 'issue' : 'field';
  }
  function feedCue(t) {
    // The paw dips to the live feeds, then holds on the paused schedule.
    return t < 1.6 || t >= 4.97 ? '' : t < 2.48 ? 'shopping' : t < 3.02 ? 'meta' : 'amazon';
  }
  function conversionCue(t) {
    // Scout looks down at the store activity, then meets the viewer's eye.
    return t < .45 || t >= 5.05 ? '' : t < 1.78 ? 'issue' : t < 3.78 ? 'activity' : 'review';
  }
  function sync() {
    if (film.paused) return;
    const cue = cueAt(film.currentTime);
    if (cue !== scene.dataset.cue) scene.dataset.cue = cue;
    frame = requestAnimationFrame(sync);
  }
  function pause() {
    cancelAnimationFrame(frame);
    film.pause();
  }
  function finish(holdEnd = false) {
    finished = true;
    loading?.abort();
    loading = null;
    pause();
    scene.classList.toggle('has-film', holdEnd);
    scene.removeAttribute('data-cue');
    scene.style.removeProperty('--trace');
  }
  function fallback() {
    finish();
    if (!clip) return;
    film.removeAttribute('src');
    film.load();
    URL.revokeObjectURL(clip);
    clip = null;
  }
  async function update() {
    if (finished || motion.matches) return;
    if (!visible || document.hidden) return pause();
    if (loading || !film.paused) return;
    if (!clip) {
      // A local blob lets WebKit play even if the host ignores range requests.
      const request = new AbortController();
      loading = request;
      try {
        const response = await fetch(film.dataset.src, {signal:request.signal});
        if (!response.ok) throw new Error('Clip unavailable');
        const blob = await response.blob();
        if (request.signal.aborted) return;
        clip = URL.createObjectURL(blob);
        film.src = clip;
      } catch {
        if (!request.signal.aborted) fallback();
        return;
      }
      loading = null;
      return update();
    }
    try {
      await film.play();
    } catch (error) {
      if (error.name !== 'AbortError' && !finished) fallback();
    }
  }
  film.addEventListener('playing', () => {
    if (motion.matches || !visible || finished || document.hidden) return pause();
    scene.classList.add('has-film');
    cancelAnimationFrame(frame);
    sync();
  });
  // WebKit can discard the final video frame offscreen. Load a matching still
  // only after playback begins, leaving the opening poster intact on slow links.
  const ending = still.dataset.ending;
  if (ending) {
    film.addEventListener('playing', () => {
      const portrait = new Image(film.width, film.height);
      portrait.alt = '';
      portrait.onload = () => {
        still.replaceWith(portrait);
        if (finished) scene.classList.remove('has-film');
      };
      portrait.src = ending;
    }, {once:true});
  }
  onScoutFinish(film, () => finish(film.ended && ending && still.isConnected));
  film.addEventListener('error', () => { if (film.error && clip) fallback(); });
  motion.addEventListener('change', () => {
    if (motion.matches) fallback();
    else update();
  });
  document.addEventListener('visibilitychange', update);
  function observe() {
    // Wait for the card on stacked layouts so the first highlight is in view.
    const threshold = withCard ? Array.from({length:51}, (_, i) => i / 50) : .35;
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      const start = stacked.matches ? .97 : .8;
      const height = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height || innerHeight);
      const enough = withCard
        ? entry.intersectionRect.height >= Math.min(height * (visible ? .4 : start), height - 20)
        : entry.intersectionRatio >= .35;
      visible = entry.isIntersecting && enough;
      update();
    }, {rootMargin:'-64px 0px 0px',threshold}).observe(withCard ? scene : land);
  }
  if (still.complete) observe();
  else still.addEventListener('load', observe, {once:true});
})();
