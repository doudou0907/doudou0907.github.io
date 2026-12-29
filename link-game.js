(() => {
  const section = document.getElementById('link-game');
  if (!section) return;

  // Keep the active tab in view on a narrow, horizontally scrolling project strip.
  const index = document.querySelector('.project-index');
  if (index) {
    const revealActive = () => {
      const tab = index.querySelector('[aria-current]');
      if (!tab || index.scrollWidth <= index.clientWidth) return;
      const bar = index.getBoundingClientRect();
      const label = tab.getBoundingClientRect();
      if (label.left < bar.left || label.right > bar.right) {
        index.scrollLeft += label.left - bar.left - (bar.width - label.width) / 2;
      }
    };
    new MutationObserver(revealActive).observe(index, {
      subtree: true, attributes: true, attributeFilter: ['aria-current']
    });
    revealActive();
  }

  // Nested <source> elements keep these large files out of seek.js's eager blob loader.
  const films = section.querySelectorAll('video');
  const full = section.querySelector('#link-game-full video');
  const chapters = section.querySelector('.lg-chapters');
  const jumps = [...chapters.querySelectorAll('button')];

  for (const film of films) {
    const trigger = film.nextElementSibling;
    trigger.hidden = false;
    film.controls = false;
    const revealControls = () => {
      trigger.hidden = true;
      film.controls = true;
    };
    trigger.addEventListener('click', () => {
      revealControls();
      film.play().catch(() => {});
      film.focus({preventScroll: true});
    });
    film.addEventListener('play', () => {
      revealControls();
      for (const other of films) if (other !== film) other.pause();
    });
    film.addEventListener('error', revealControls);
  }

  chapters.hidden = false;
  let pendingTime = null;
  function seekIfReady() {
    if (pendingTime === null || !full.readyState) return;
    full.currentTime = pendingTime;
    pendingTime = null;
  }
  full.addEventListener('loadedmetadata', seekIfReady);
  for (const jump of jumps) {
    jump.addEventListener('click', () => {
      pendingTime = Number(jump.dataset.at);
      seekIfReady();
      full.play().catch(() => {});
      const box = full.getBoundingClientRect();
      if (box.top < 65 || box.bottom > innerHeight) {
        full.scrollIntoView({block: 'center'});
      }
    });
  }
  full.addEventListener('timeupdate', () => {
    const selected = jumps.filter(btn => Number(btn.dataset.at) <= full.currentTime).pop();
    for (const btn of jumps) {
      if (btn === selected) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    }
  });
})();
