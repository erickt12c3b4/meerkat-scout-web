// One silent play over the opening still. Cue the example from the clip clock, including after pauses.
(function () {
  const scene = document.querySelector('.diagnostic-scene, .feed-scene, .conversion-scene');
  if (!scene) return;
  const cueAt = scene.classList.contains('feed-scene') ? feedCue
    : scene.classList.contains('conversion-scene') ? conversionCue : diagnosticsCue;
  const withCard = cueAt !== diagnosticsCue;
  const phone = matchMedia('(max-width:767px)');
  const stacked = matchMedia('(max-width:1151px)');
  const film = scene.querySelector('video');
  const land = film.parentElement;
  const still = land.querySelector('img');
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
  function reset(action, holdEnd = false) {
    wantsPlay = false;
    loading?.abort();
    loading = null;
    pause();
    scene.classList.toggle('has-film', holdEnd);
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
    if (!visible) {
      (withCard ? scene : land).scrollIntoView({block:withCard && phone.matches ? 'start' : 'center', behavior:'instant'});
    }
    update();
  });
  film.addEventListener('playing', () => {
    if (motion.matches || !visible || !wantsPlay || document.hidden) return pause();
    scene.classList.add('has-film');
    control('Pause');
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
        if (film.ended) scene.classList.remove('has-film');
      };
      portrait.src = ending;
    }, {once:true});
  }
  film.addEventListener('ended', () => reset('Replay', ending && still.isConnected));
  film.addEventListener('error', () => { if (film.error && clip) retry(); });
  motion.addEventListener('change', () => {
    reset('Play');
    release();
  });
  document.addEventListener('visibilitychange', update);
  function observe() {
    ready = true;
    control('Play');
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
