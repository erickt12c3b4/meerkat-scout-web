// Escape takes the same path as natural completion, without seeking or replaying.
function onScoutFinish(video, finish) {
  video.addEventListener('ended', finish);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || video.paused || document.querySelector('#ms-menu:not([hidden])')) return;
    video.pause();
    finish();
  }, {capture:true});
}
