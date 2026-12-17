const screening = document.querySelector('[data-screening]');
const menu = screening.querySelector('.screening-index');
const buttons = [...menu.querySelectorAll('[data-clip]')];
const clips = [...screening.querySelectorAll('.clip')];

function showClip(selected) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const clip of clips) {
    const active = clip.id === selected.dataset.clip;
    if (!active) clip.querySelector('video')?.pause();
    clip.hidden = !active;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => showClip(button));
}

showClip(buttons[0]);
menu.hidden = false;

function showLinkedClip(hash) {
  const target = document.getElementById(hash.slice(1));
  const clip = target?.closest('.clip');
  const button = buttons.find(item => item.dataset.clip === clip?.id);
  if (!button || !clip.hidden) return;
  showClip(button);
  target.scrollIntoView();
}

for (const link of document.querySelectorAll('[data-open-clip]')) {
  link.addEventListener('click', () => showLinkedClip('#' + link.dataset.openClip));
}
window.addEventListener('hashchange', () => showLinkedClip(location.hash));
showLinkedClip(location.hash);

const gallery = document.querySelector('.gallery-viewer');
const galleryImage = gallery.querySelector('img');
const galleryCaption = gallery.querySelector('figcaption');
const galleryCount = gallery.querySelector('.viewer-count');
const galleryNav = gallery.querySelectorAll('[data-viewer-step]');
const archive = document.querySelector('.image-archive');
const controls = archive.querySelector('[data-gallery-controls]');
const filters = [...controls.querySelectorAll('[data-filter]')];
const archiveCount = controls.querySelector('.archive-count');
const grid = archive.querySelector('.archive-grid');
const more = archive.querySelector('.archive-more');
const shots = [...grid.querySelectorAll('.reference-shot')];
const initialLimit = 15;
let filter = 'all';
let expanded = false;
let matchingShots = shots;
let currentShot = 0;

function renderArchive() {
  matchingShots = shots.filter(shot => filter === 'all' || shot.dataset.category.split(' ').includes(filter));
  const visible = new Set(expanded ? matchingShots : matchingShots.slice(0, initialLimit));
  for (const shot of shots) shot.hidden = !visible.has(shot);
  grid.classList.toggle('archive-featured', filter === 'all');
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  archiveCount.textContent = visible.size === matchingShots.length
    ? `${matchingShots.length} 张`
    : `已显示 ${visible.size} / ${matchingShots.length} 张`;
  more.hidden = visible.size === matchingShots.length;
  more.textContent = `查看其余 ${matchingShots.length - visible.size} 张`;
}

function renderShot() {
  const shot = matchingShots[currentShot];
  galleryImage.src = shot.querySelector('a').href;
  galleryImage.alt = shot.querySelector('img').alt;
  galleryCaption.replaceChildren(...Array.from(
    shot.querySelectorAll('figcaption strong, figcaption span'), label => label.cloneNode(true)
  ));
  galleryCount.textContent = `${currentShot + 1} / ${matchingShots.length}`;
  for (const button of galleryNav) button.disabled = matchingShots.length < 2;
}

function moveShot(step) {
  currentShot = (currentShot + step + matchingShots.length) % matchingShots.length;
  renderShot();
}

for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    expanded = false;
    renderArchive();
  });
}

more.addEventListener('click', () => {
  const nextShot = matchingShots[initialLimit];
  expanded = true;
  renderArchive();
  nextShot.querySelector('a').focus({ preventScroll: true });
});

for (const button of galleryNav) {
  button.addEventListener('click', () => moveShot(Number(button.dataset.viewerStep)));
}

gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveShot(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

for (const shot of shots) {
  const link = shot.querySelector('a');
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof gallery.showModal !== 'function') {
      return;
    }
    event.preventDefault();
    currentShot = matchingShots.indexOf(shot);
    renderShot();
    gallery.showModal();
  });
}

controls.hidden = false;
renderArchive();
