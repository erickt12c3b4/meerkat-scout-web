// Match Scout's gaze to the example. The same still is visible before and after playback.
(function () {
  const scene = document.querySelector('.diagnostic-scene');
  if (!scene) return;
  const land = scene.querySelector('.diagnostic-land');
  const still = land.querySelector('img');
  const film = land.querySelector('video');
  const button = scene.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !film.canPlayType('video/mp4; codecs="avc1.64001F"')) return;
  const manual = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType);
  const icons = {
    Play:'M6 4v16l13-8z', Pause:'M8 5v14M16 5v14',
    Replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7'
  };
  let visible = false, ready = false, wantsPlay = !manual, loading, clip, frame;
  film.muted = true;

  function control(action) {
    button.title = action + ' Scout';
    button.setAttribute('aria-label', button.title);
    button.querySelector('path').setAttribute('d', icons[action] || icons.Play);
    button.hidden = !ready || motion.matches;
  }
  function sync() {
    if (film.paused) return;
    const t = film.currentTime;
    const cue = t < .4 || t >= 5.2 ? '' : t < 1.5 ? 'error' : t < 3.1 ? 'issue' : 'field';
    if (cue !== scene.dataset.cue) scene.dataset.cue = cue;
    const trace = Math.max(0, Math.min(1, (t - 3.1) / .55, (5.2 - t) / .35));
    if (trace > 0) scene.style.setProperty('--trace', trace);
    else scene.style.removeProperty('--trace');
    frame = requestAnimationFrame(sync);
  }
  function pause() {
    cancelAnimationFrame(frame);
    film.pause();
  }
  function reset(action) {
    wantsPlay = false;
    loading?.abort();
    loading = null;
    pause();
    scene.classList.remove('has-film');
    scene.removeAttribute('data-cue');
    scene.style.removeProperty('--trace');
    control(action);
  }
  function release() {
    if (!clip) return;
    film.removeAttribute('src');
    film.load();
    URL.revokeObjectURL(clip);
    clip = null;
  }
  function retry() {
    reset('Retry');
    release();
  }
  async function update() {
    if (!ready || motion.matches) return;
    if (!visible || document.hidden || !wantsPlay) return pause();
    if (loading || !film.paused) return;
    if (!clip) {
      // One small local blob lets WebKit replay even if the host ignores range requests.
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
        if (!request.signal.aborted) retry();
        return;
      }
      loading = null;
      return update();
    }
    try {
      await film.play();
    } catch (error) {
      if (error.name === 'AbortError' || !wantsPlay) return;
      if (error.name === 'NotAllowedError') reset('Play');
      else retry();
    }
  }
  button.addEventListener('click', () => {
    if (!film.paused) {
      wantsPlay = false;
      pause();
      control('Resume');
      return;
    }
    if (film.ended) film.currentTime = 0;
    wantsPlay = true;
    if (!visible) land.scrollIntoView({block:'center', behavior:'instant'});
    update();
  });
  film.addEventListener('playing', () => {
    if (motion.matches || !visible || !wantsPlay || document.hidden) return pause();
    scene.classList.add('has-film');
    control('Pause');
    cancelAnimationFrame(frame);
    sync();
  });
  film.addEventListener('ended', () => reset('Replay'));
  film.addEventListener('error', () => { if (film.error && clip) retry(); });
  motion.addEventListener('change', () => {
    reset('Play');
    release();
  });
  document.addEventListener('visibilitychange', update);
  function observe() {
    ready = true;
    control('Play');
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .35;
      update();
    }, {rootMargin:'-64px 0px 0px',threshold:.35}).observe(land);
  }
  if (still.complete) observe();
  else still.addEventListener('load', observe, {once:true});
})();
