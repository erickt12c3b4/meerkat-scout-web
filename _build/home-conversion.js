// Each answer follows its product in the DOM, including when CSS puts it in the side panel.
// Without JS all answers remain readable and the native evidence disclosures still work.
(function () {
  const queue = document.getElementById('opportunity-queue');
  if (!queue) return;
  const intro = queue.querySelector('.queue-intro');
  const reveal = queue.querySelector('.queue-reveal');
  const reset = queue.querySelector('.queue-reset');
  const status = queue.querySelector('.queue-announcement');
  const choices = [...queue.querySelectorAll('.queue-choice')];
  const first = queue.querySelector('#pick-shoe');
  const panel = choice => document.getElementById(choice.getAttribute('aria-controls'));
  const stacked = matchMedia('(max-width:767px)');

  function show(selected) {
    queue.classList.remove('queue-arrived');
    for (const choice of choices) {
      const chosen = selected === choice;
      choice.setAttribute('aria-expanded', String(chosen));
      panel(choice).hidden = !chosen;
      if (!chosen) panel(choice).querySelector('details').open = false;
    }
    intro.hidden = !!selected;
    reset.hidden = !selected;
    status.textContent = selected
      ? panel(selected).querySelector('h4').textContent + '. ' + panel(selected).querySelector('.queue-reason').textContent
      : '';
  }

  function choose(choice) {
    show(choice);
    choice.focus({preventScroll:true});
    // Opening another row can collapse a tall answer above the tapped product.
    const start = stacked.matches ? choice : queue;
    const top = start.getBoundingClientRect().top;
    const bottom = panel(choice).getBoundingClientRect().bottom;
    if (top < 80 || bottom > innerHeight) start.scrollIntoView({block:'start', behavior:'instant'});
  }

  function restart() {
    show(null);
    reveal.focus({preventScroll:true});
    if (queue.getBoundingClientRect().top < 80) queue.scrollIntoView({block:'start', behavior:'instant'});
  }

  show(null);
  queue.classList.add('queue-ready');
  choices.forEach(choice => {
    choice.disabled = false;
    choice.addEventListener('click', () => panel(choice).hidden ? choose(choice) : restart());
    const evidence = panel(choice).querySelector('details');
    evidence.addEventListener('toggle', () => {
      if (evidence.open) {
        panel(choice).scrollIntoView({block:'nearest', behavior:'instant'});
      }
    });
  });
  reveal.addEventListener('click', () => choose(first));
  reset.addEventListener('click', restart);

  if ('IntersectionObserver' in window) {
    const entry = new IntersectionObserver(([item]) => {
      if (!item.isIntersecting) return;
      entry.disconnect();
      if (!intro.hidden) queue.classList.add('queue-arrived');
    }, {threshold:.35});
    entry.observe(queue.querySelector('.queue-body'));
  }
})();
