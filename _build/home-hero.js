// The still and the link to #how work without JS, video support or motion.
(function () {
  const hero = document.querySelector('.lookout');
  const video = hero.querySelector('video');
  const scout = video.parentElement;
  const still = scout.querySelector('img');
  const button = hero.querySelector('button');
  const label = button.querySelector('span');
  const icon = button.querySelector('path');
  const fallback = button.previousElementSibling;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canWebM = video.canPlayType('video/webm; codecs="vp9"');
  const canHEVC = video.canPlayType('video/mp4; codecs="hvc1"');

  const shoe = hero.querySelector('.shoe');
  const rows = hero.querySelectorAll('.mapping-row');
  const route = hero.querySelector('.feed-route');
  const channels = hero.querySelectorAll('.feed-output li');
  const dots = route.querySelectorAll('circle');
  const paths = route.querySelectorAll('g path');
  const narrow = matchMedia('(max-width:699px)');
  const lengths = [];

  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function pulse(t, rise, hold, end) {
    return ease(t / rise) * (1 - ease((t - hold) / (end - hold)));
  }

  function showCard(t) {
    shoe.style.setProperty('--highlight', pulse(t - 3.99, .27, .5, .92));
    rows.forEach((row, i) => {
      const dt = t - 4.51 - i * .49;
      row.style.setProperty('--highlight', pulse(dt, .22, .48, .93));
      row.style.setProperty('--reveal', (1 - ease(dt / .36)) * 100 + '%');
      row.style.setProperty('--tint', pulse(dt - .15, .13, .36, .78) * 100 + '%');
    });
    const progress = ease((t - 5.43) / .64);
    route.style.setProperty('--fill', progress);
    if (!narrow.matches) paths.forEach((path, i) => {
      if (!lengths[i]) lengths[i] = path.getTotalLength();
      const point = path.getPointAtLength(progress * lengths[i]);
      dots[i].setAttribute('cx', point.x);
      dots[i].setAttribute('cy', point.y);
      dots[i].style.opacity = Math.min(1, progress * 12);
    });
    channels.forEach((channel, i) => {
      channel.style.setProperty('--highlight', pulse(t - 5.99 - i * .095, .18, .36, .81));
    });
  }

  function control(text, playing = false) {
    label.textContent = text;
    button.setAttribute('aria-label', text + (['Pause', 'Resume', 'Replay'].includes(text) ? ' Scout' : ''));
    icon.setAttribute('d', playing ? 'M7 6h2v8H7zM11 6h2v8h-2z' : 'M8 5.9v8.2l6-4.1z');
  }

  // A positive codec check doesn't guarantee that the browser decodes alpha.
  function transparent() {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 12;
    const ctx = probe.getContext('2d');
    ctx.drawImage(video, 0, 0, 12, 12);
    const data = ctx.getImageData(0, 0, 12, 12).data;
    return data[3] < 20 && data.some((value, i) => i % 4 === 3 && value > 200);
  }

  // Only used when a native transparent format is unavailable. The H.264
  // frame carries color on the left and its grayscale matte on the right.
  function matteRenderer() {
    const w = video.videoWidth / 2, h = video.videoHeight;
    const buffer = document.createElement('canvas');
    buffer.width = w * 2;
    buffer.height = h;
    const ctx = buffer.getContext('2d', {willReadFrequently:true});
    const output = document.createElement('canvas');
    output.width = w;
    output.height = h;
    output.setAttribute('aria-hidden', 'true');
    const display = output.getContext('2d');
    scout.append(output);
    return () => {
      ctx.drawImage(video, 0, 0);
      const color = ctx.getImageData(0, 0, w, h);
      const mask = ctx.getImageData(w, 0, w, h).data;
      const pixels = color.data;
      for (let i = 3; i < pixels.length; i += 4) pixels[i] = mask[i - 2];
      display.putImageData(color, 0, 0);
    };
  }

  const apple = /Mac|iPhone|iPad|iPod/.test(navigator.platform) && /Apple/.test(navigator.vendor)
    || /iPhone|iPad|iPod/.test(navigator.userAgent);
  const native = apple && canHEVC ? '-apple.mp4' : canWebM ? '.webm' : null;
  const canMP4 = video.canPlayType('video/mp4; codecs="avc1.64001F"');
  if (!native && !canMP4) return;
  video.muted = video.defaultMuted = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;

  let usingMatte = !native, draw, frame, lastFrame = -1;
  let loading, objectURL, visible = false;
  let wantsPlay = !navigator.connection?.saveData && !/(^|-)2g$/.test(navigator.connection?.effectiveType);
  function sync() {
    if (video.paused) return;
    if (!video.videoWidth) {
      frame = requestAnimationFrame(sync);
      return;
    }
    const t = video.currentTime;
    const index = Math.floor(t * 24);
    if (lastFrame !== index) {
      lastFrame = index;
      if (!scout.classList.contains('has-frame')) {
        if (usingMatte) {
          if (!draw) draw = matteRenderer();
          scout.classList.add('with-matte');
        } else {
          let clear = false;
          try { clear = transparent(); } catch { /* Try the compatibility file. */ }
          if (!clear) {
            if (t > .35) return failed();
            frame = requestAnimationFrame(sync);
            return;
          }
        }
        scout.classList.add('has-frame');
      }
      if (draw) draw();
      if (t >= 3.95) showCard(t);
    }
    if (draw || t < 7.1) frame = requestAnimationFrame(sync);
  }

  function restoreStill() {
    cancelAnimationFrame(frame);
    lastFrame = -1;
    scout.classList.remove('has-frame', 'with-matte');
    showCard(8);
  }
  function unload() {
    loading?.abort();
    loading = null;
    restoreStill();
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = draw = null;
    scout.querySelector('canvas')?.remove();
  }
  function failed() {
    unload();
    if (!usingMatte && canMP4) {
      usingMatte = true;
      update();
    } else {
      wantsPlay = false;
      control('Retry animation');
    }
  }

  async function start() {
    if (loading || !video.paused) return;
    if (!video.hasAttribute('src')) {
      control('Loading…');
      const large = scout.clientWidth * devicePixelRatio > 560 && !navigator.connection?.saveData;
      const file = usingMatte ? 'scout-compat.mp4' : 'scout' + (large ? '-hd' : '') + native;
      const url = 'assets/scout/hero/' + file + '?v=3';
      if (file.endsWith('.mp4')) {
        // Pages can return the entire file to a range request. A local blob
        // lets WebKit seek without depending on byte ranges from the host.
        const request = new AbortController();
        loading = request;
        try {
          const res = await fetch(url, {signal:request.signal});
          if (!res.ok) throw new Error('Video unavailable');
          const blob = await res.blob();
          if (request.signal.aborted) return;
          objectURL = URL.createObjectURL(blob);
          video.src = objectURL;
        } catch {
          if (!request.signal.aborted) failed();
          return;
        }
        loading = null;
        if (!wantsPlay || document.hidden || !visible) return;
      } else video.src = url;
    }
    if (video.ended) video.currentTime = 0;
    const src = video.src;
    try {
      await video.play();
    } catch (error) {
      if (video.src !== src || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        wantsPlay = false;
        control('Play Scout');
      } else failed();
    }
  }
  function update() {
    button.hidden = motion.matches;
    fallback.hidden = !motion.matches;
    if (motion.matches) return unload();
    if (!visible || document.hidden || !wantsPlay) {
      video.pause();
      control(video.ended ? 'Replay' : video.currentTime ? 'Resume' : 'Play Scout');
      return;
    }
    start();
  }

  button.addEventListener('click', () => {
    // A tap while buffering should never cancel the user's first play.
    wantsPlay = video.paused || !scout.classList.contains('has-frame');
    if (wantsPlay && !visible) {
      if (scout.getBoundingClientRect().top >= innerHeight) scout.scrollIntoView({block:'center'});
      visible = true;
    }
    update();
  });
  video.addEventListener('playing', () => {
    if (!wantsPlay || motion.matches || document.hidden || !visible) return video.pause();
    control('Pause', true);
    cancelAnimationFrame(frame);
    showCard(video.currentTime);
    sync();
  });
  video.addEventListener('pause', () => {
    cancelAnimationFrame(frame);
    if (video.paused && !video.ended) control(video.currentTime ? 'Resume' : 'Play Scout');
  });
  video.addEventListener('ended', () => {
    wantsPlay = false;
    // Return to the exact opening artwork. Keep the clip ready for Replay.
    restoreStill();
    control('Replay');
  });
  video.addEventListener('error', () => { if (video.error && video.hasAttribute('src')) failed(); });
  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);

  // Let the still paint before requesting one silent clip. Play once per
  // page load, and stop the video clock when the artwork leaves the screen.
  function observe() {
    if (!('IntersectionObserver' in window)) {
      visible = true;
      update();
      return;
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, {rootMargin:'-64px 0px 0px'}).observe(scout);
  }
  function afterPaint() {
    requestAnimationFrame(() => requestAnimationFrame(observe));
  }
  update();
  if (still.decode) still.decode().then(afterPaint, afterPaint);
  else afterPaint();
})();
