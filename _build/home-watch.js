// Only a visitor's selection changes the guide link and live region.
// The binoculars, viewfinder and row highlight follow one video clock.
(function () {
  const section = document.getElementById('channels');
  if (!section) return;
  const photo = section.querySelector('.watch-land img');
  const video = section.querySelector('.watch-land video');
  const sight = section.querySelector('.watch-sight');
  const lenses = section.querySelectorAll('.watch-lens');
  const target = sight.querySelector('.watch-focus');
  const caption = sight.querySelector('.watch-caption');
  const replay = section.querySelector('.watch-replay');
  const detail = section.querySelector('.watch-detail');
  const link = detail.querySelector('a');
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const manual = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType);
  const supported = 'IntersectionObserver' in window && video.canPlayType('video/mp4; codecs="avc1.64001F"');
  const channels = [...section.querySelectorAll('.watch-channel')].map(anchor => {
    // With JS off these are plain links to the ten destination guides.
    const button = document.createElement('button');
    button.type = 'button';
    button.className = anchor.className;
    button.dataset.state = anchor.dataset.state;
    button.append(...anchor.childNodes);
    anchor.replaceWith(button);
    const name = button.querySelector('.watch-name').textContent;
    const state = button.querySelector('.watch-state').textContent;
    button.setAttribute('aria-label', name + ', ' + state);
    return {
      button, name, state, href:anchor.getAttribute('href'), method:anchor.dataset.method,
      mark:button.querySelector('.watch-mark')
    };
  });
  let selected = channels[0];
  let lit, frame, loading, clip;
  let visible = false, ready = false;
  const controls = {
    idle:['Play scan', 'M6 4v16l13-8z'],
    running:['Pause scan', 'M8 5v14M16 5v14'],
    paused:['Resume scan', 'M6 4v16l13-8z'],
    done:['Replay scan', 'M3 11a9 9 0 1 1 2 7M3 4v7h7']
  };
  video.muted = true;

  function state(value) {
    section.dataset.scan = value;
    replay.hidden = motion.matches || !supported || !ready || value === 'waiting';
    const [label, path] = controls[value] || controls.done;
    replay.querySelector('span').textContent = label;
    replay.querySelector('path').setAttribute('d', path);
  }
  function aim(channel) {
    if (lit === channel) return;
    lit?.button.classList.remove('is-scanning');
    lit = channel;
    if (section.dataset.scan === 'running') lit.button.classList.add('is-scanning');
    target.replaceChildren(channel.mark.cloneNode(true));
    caption.textContent = channel.name;
  }
  function pause() {
    video.pause();
    if (frame == null) return;
    if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frame);
    else cancelAnimationFrame(frame);
    frame = null;
  }
  function stop(value = 'done') {
    pause();
    loading?.abort();
    loading = null;
    section.classList.remove('watch-film');
    lit?.button.classList.remove('is-scanning');
    state(value);
    aim(selected);
  }
  // A touch can land on the controls with Scout above the sticky header.
  // Bring the viewfinder back only on a deliberate action, never on entry.
  function showScene(withDetails) {
    const compact = innerWidth < 768 && innerHeight < 800;
    const headroom = sight.getBoundingClientRect().top - (compact ? 84 : 112);
    const below = detail.getBoundingClientRect().bottom + (compact ? 8 : 22) - innerHeight;
    const shift = Math.min(headroom, withDetails ? Math.max(0, below) : 0);
    if (Math.abs(shift) > 1) window.scrollBy({top:shift, behavior:'instant'});
  }
  function select(channel) {
    selected = channel;
    channels.forEach(c => c.button.setAttribute('aria-pressed', String(c === selected)));
    stop();
    // The fixed lenses are only used for a deliberate selection on the still.
    lenses.forEach(lens => lens.replaceChildren(channel.mark.cloneNode(true)));
    detail.dataset.state = channel.button.dataset.state;
    detail.querySelector('strong').textContent = channel.name;
    detail.querySelector('.watch-choice span').textContent =
      channel.state === 'Connected' ? 'Healthy' : channel.state;
    detail.querySelector('p').textContent = channel.method;
    link.setAttribute('href', channel.href);
    link.setAttribute('aria-label', 'View channel guide for ' + channel.name);
    if (innerWidth < 768 && innerHeight >= 600) showScene(true);
  }

  // The reflected marks are tracked into the film, 18 frames each at 24 fps.
  function sync(_, metadata) {
    frame = null;
    if (video.paused || section.dataset.scan !== 'running') return;
    const time = metadata?.mediaTime ?? video.currentTime;
    const index = Math.floor((time + .0001) / .75);
    aim(channels[Math.min(index, channels.length - 1)]);
    frame = video.requestVideoFrameCallback?.(sync) ?? requestAnimationFrame(sync);
  }
  function retry() {
    if (clip) {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(clip);
      clip = null;
    }
    stop('idle');
  }
  async function update() {
    if (motion.matches || !supported) return stop();
    const inView = visible && !document.hidden && ready;
    section.classList.toggle('watch-away', !inView);
    if (!inView) return pause();
    if (section.dataset.scan === 'waiting') {
      section.classList.add('watch-open');
      if (manual) return stop('idle');
      state('running');
    }
    if (section.dataset.scan !== 'running' || loading || !video.paused) return;
    if (!clip) {
      // A single small download also works on servers without range support.
      const request = new AbortController();
      loading = request;
      try {
        const response = await fetch(video.dataset.src, {signal:request.signal});
        if (!response.ok) throw new Error('Scan unavailable');
        const blob = await response.blob();
        if (request.signal.aborted) return;
        clip = URL.createObjectURL(blob);
        video.src = clip;
      } catch {
        if (!request.signal.aborted) retry();
        return;
      }
      loading = null;
      return update();
    }
    try {
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError' || section.dataset.scan !== 'running') return;
      if (error.name === 'NotAllowedError') stop('idle');
      else retry();
    }
  }
  video.addEventListener('playing', () => {
    if (!visible || document.hidden || motion.matches || section.dataset.scan !== 'running') return pause();
    section.classList.add('watch-film');
    if (frame == null) sync();
  });
  video.addEventListener('ended', () => stop());
  video.addEventListener('error', retry);
  replay.addEventListener('click', () => {
    if (section.dataset.scan === 'running') {
      state('paused');
      return pause();
    }
    showScene(false);
    if (section.dataset.scan !== 'paused') {
      if (clip) video.currentTime = 0;
      lit = null;
    }
    state('running');
    update();
  });
  channels.forEach(channel => {
    channel.button.addEventListener('click', () => select(channel));
    channel.button.setAttribute('aria-pressed', String(channel === selected));
  });
  section.classList.add('watch-ready');
  state('waiting');
  if (!supported) return stop();
  function loaded() {
    ready = photo.naturalWidth > 0;
    if (!ready) return stop();
    state(section.dataset.scan);
    update();
  }
  if (photo.complete) loaded();
  else {
    photo.addEventListener('load', loaded, {once:true});
    photo.addEventListener('error', () => stop(), {once:true});
  }
  motion.addEventListener('change', () => stop());
  document.addEventListener('visibilitychange', update);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .45;
    update();
  }, {rootMargin:'-65px 0px -8% 0px', threshold:.45});
  observer.observe(sight);
})();
