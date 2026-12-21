// All four examples are in the page. Only turn them into tabs when the controls work.
(function () {
  const tour = document.querySelector('#how .tour');
  if (!tour) return;
  const list = tour.querySelector('.tour-steps');
  const tabs = [...list.querySelectorAll('button')];
  const poses = tour.querySelectorAll('.tour-pose');
  const stories = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const next = tour.querySelector('.tour-next');
  const status = tour.querySelector('.tour-status');
  let current = 0;

  function select(index) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const selected = i === current;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      stories[i].classList.toggle('is-current', selected);
      poses[i].classList.toggle('is-current', selected);
    });
    list.style.setProperty('--progress', current / (tabs.length - 1));
    const last = current === tabs.length - 1;
    next.classList.toggle('tour-repeat', last);
    next.querySelector('span').textContent = last ? 'Start again' : 'Next step';

    // On phones, keep the new pose and its example together if they fit.
    if (tour.classList.contains('tour-ready') && innerWidth < 768) {
      const top = tour.querySelector('.tour-scout').getBoundingClientRect().top;
      const bottom = tour.getBoundingClientRect().bottom;
      if (bottom - top <= innerHeight - 80) {
        const shift = Math.min(0, top - 72) || Math.max(0, bottom - innerHeight + 8);
        if (Math.abs(shift) > 1) window.scrollBy({top:shift, behavior:'instant'});
      }
    }
  }

  tabs.forEach((tab, i) => {
    stories[i].setAttribute('role', 'tabpanel');
    stories[i].setAttribute('aria-labelledby', tab.id);
    stories[i].tabIndex = 0;
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      const index = {ArrowRight:i + 1, ArrowLeft:i - 1, Home:0, End:tabs.length - 1}[e.key];
      if (index === undefined) return;
      e.preventDefault();
      select(index);
      tabs[current].focus({preventScroll:true});
    });
  });
  next.addEventListener('click', () => {
    select(current + 1);
    // Keep focus on Next for repeated steps. Announce what changed behind it.
    const story = stories[current];
    status.textContent = story.querySelector('h3').textContent + '. ' + story.querySelector('p').textContent;
  });
  select(0);
  tour.classList.add('tour-ready');
  next.hidden = list.hidden = false;

  // Scout comes into view before the example on phones. Start each entrance once.
  if ('IntersectionObserver' in window) {
    const entry = new IntersectionObserver(items => {
      for (const item of items) {
        if (!item.isIntersecting) continue;
        entry.unobserve(item.target);
        item.target.classList.add('tour-visible');
      }
    });
    entry.observe(tour.querySelector('.tour-scout'));
    entry.observe(tour.querySelector('.tour-stories'));
  }
})();
