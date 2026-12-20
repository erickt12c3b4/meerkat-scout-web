// The still and the link to #how work without JS, video support or motion.
(function () {
  const hero = document.querySelector('.lookout');
  const video = hero.querySelector('video');
  const scout = video.parentElement;
  const caption = hero.querySelector('figcaption');
  const button = hero.querySelector('button');
  const label = button.querySelector('span');
  const icon = button.querySelector('path');
  const fallback = button.previousElementSibling;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canWebM = video.canPlayType('video/webm; codecs="vp9"');
  const canHEVC = video.canPlayType('video/mp4; codecs="hvc1"');
  if (!canWebM && !canHEVC) return;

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

  let frame = 0;
  function sync() {
    const t = video.currentTime;
    if (t >= 3.95) showCard(t);
    if (!video.paused && t < 7.1) frame = requestAnimationFrame(sync);
  }
  function control(text, playing) {
    label.textContent = text;
    icon.setAttribute('d', playing ? 'M7 6h2v8H7zM11 6h2v8h-2z' : 'M8 5.9v8.2l6-4.1z');
  }

  // Some browsers decode the color layer but discard alpha. Keep the still
  // until we see both a clear corner and an opaque pixel on Scout's vest.
  function transparent() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 20;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, 20, 20);
    return ctx.getImageData(0, 0, 1, 1).data[3] < 16 &&
      ctx.getImageData(10, 10, 1, 1).data[3] > 235;
  }

  // Only reveal a decoded frame. A browser may fire "playing" before its
  // first frame is readable, or only support the other transparent format.
  let checkTimer, checkFrame;
  function cancelCheck() {
    clearTimeout(checkTimer);
    if (checkFrame != null) video.cancelVideoFrameCallback(checkFrame);
    checkFrame = null;
  }
  function verifyFrame(final) {
    if (video.paused || button.hidden) return;
    try {
      if (transparent()) {
        cancelCheck();
        scout.classList.add('has-frame');
        return;
      }
    } catch { /* Keep the still visible until the last check. */ }
    if (final) unavailable();
  }

  const formats = [];
  if (canWebM) formats.push('.webm');
  if (canHEVC) formats.push('-apple.mp4');
  if (/Apple/.test(navigator.vendor) || /iPad|iPhone|iPod/.test(navigator.userAgent)) formats.reverse();
  let format = 0;
  let clip;
  function setMode() {
    const still = motion.matches || format >= formats.length;
    button.hidden = still;
    fallback.hidden = !still;
    if (!still) return;
    cancelCheck();
    scout.classList.remove('has-frame');
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    cancelAnimationFrame(frame);
    showCard(8);
    control('See how it works', false);
  }
  function unavailable() {
    if (!video.hasAttribute('src')) return;
    cancelCheck();
    scout.classList.remove('has-frame');
    if (++format < formats.length) playClip();
    else setMode();
  }
  function playClip() {
    // Keep the same resolution on resume, even after a screen rotation.
    if (!video.hasAttribute('src')) {
      const large = scout.clientWidth * devicePixelRatio > 560 && !navigator.connection?.saveData;
      clip = 'assets/scout/hero/scout' + (large ? '-hd' : '');
    }
    const src = clip + formats[format];
    if (video.getAttribute('src') !== src) video.src = src;
    if (video.ended) video.currentTime = 0;
    video.play().catch(error => {
      if (video.getAttribute('src') !== src || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') control('Play', false);
      else unavailable();
    });
  }

  button.addEventListener('click', () => {
    if (!video.paused) {
      video.pause();
      return;
    }
    // When the demo stacks below its controls, reveal the channels without
    // scrolling the Pause button behind the sticky header.
    if (button.getBoundingClientRect().top < scout.getBoundingClientRect().top) {
      const space = button.getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom - 12;
      const delta = Math.min(space, caption.getBoundingClientRect().bottom + 12 - innerHeight);
      if (delta > 0) window.scrollBy({top:delta, behavior:'smooth'});
    }
    playClip();
  });
  video.addEventListener('play', () => control('Pause', true));
  video.addEventListener('playing', () => {
    if (button.hidden) return;
    if (!scout.classList.contains('has-frame')) {
      cancelCheck();
      checkTimer = setTimeout(() => verifyFrame(true), 350);
      if (video.requestVideoFrameCallback) checkFrame = video.requestVideoFrameCallback(() => verifyFrame(false));
      else verifyFrame(false);
    }
    cancelAnimationFrame(frame);
    showCard(video.currentTime);
    sync();
  });
  video.addEventListener('pause', () => {
    cancelCheck();
    cancelAnimationFrame(frame);
    if (!button.hidden) control(video.ended ? 'Replay' : 'Resume', false);
  });
  video.addEventListener('ended', () => {
    control('Replay', false);
    showCard(8);
  });
  video.addEventListener('error', unavailable);
  motion.addEventListener('change', setMode);
  setMode();
})();
