// Each recommendation follows its product in the DOM. Without JS all three stay readable.
(function () {
  const queue = document.getElementById('opportunity-queue');
  if (!queue) return;
  const status = queue.querySelector('.queue-announcement');
  const choices = [...queue.querySelectorAll('.queue-choice')];
  const panel = choice => document.getElementById(choice.getAttribute('aria-controls'));
  const stacked = matchMedia('(max-width:767px)');
  let selected = choices[0];

  // On wide screens the side panel always has a product. On phones each row can close.
  function render() {
    if (!stacked.matches && !selected) selected = choices[0];
    for (const choice of choices) {
      const chosen = selected === choice;
      choice.setAttribute('aria-expanded', String(chosen));
      choice.setAttribute('aria-disabled', String(chosen && !stacked.matches));
      const answer = panel(choice);
      answer.hidden = !chosen;
      if (!chosen) answer.querySelector('details').open = false;
    }
  }

  function choose(choice) {
    if (selected === choice && !stacked.matches) return;
    selected = selected === choice ? null : choice;
    render();
    choice.focus({preventScroll:true});
    const answer = panel(choice);
    status.textContent = selected
      ? answer.querySelector('h4').textContent + '. ' + answer.querySelector('.queue-reason').textContent
      : '';
    if (!selected) return;
    // Opening another row can collapse a tall answer above the tapped product.
    const start = stacked.matches ? choice : queue;
    if (start.getBoundingClientRect().top < 80 || answer.getBoundingClientRect().bottom > innerHeight) {
      start.scrollIntoView({block:'start', behavior:'instant'});
    }
  }

  render();
  queue.classList.add('queue-ready');
  stacked.addEventListener('change', render);
  choices.forEach(choice => {
    choice.disabled = false;
    choice.addEventListener('click', () => choose(choice));
    const evidence = panel(choice).querySelector('details');
    evidence.addEventListener('toggle', () => {
      if (evidence.open) panel(choice).scrollIntoView({block:'nearest', behavior:'instant'});
    });
  });

  if ('IntersectionObserver' in window) {
    const entry = new IntersectionObserver(([item]) => {
      if (!item.isIntersecting) return;
      entry.disconnect();
      queue.classList.add('queue-arrived');
    }, {threshold:.35});
    entry.observe(queue.querySelector('.queue-body'));
  }
})();
