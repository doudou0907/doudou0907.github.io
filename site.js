const viewer = document.querySelector('.image-viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('figcaption');

for (const link of document.querySelectorAll('.image-link')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof viewer.showModal !== 'function') {
      return;
    }
    event.preventDefault();
    const thumbnail = link.querySelector('img');
    viewerImage.src = link.href;
    viewerImage.alt = thumbnail.alt;
    viewerCaption.textContent = thumbnail.alt;
    viewer.showModal();
  });
}

const beforeCanvas = document.querySelector('#pose-before');
const afterCanvas = document.querySelector('#pose-after');
const poseFrame = document.querySelector('#pose-frame');
const poseProgress = document.querySelector('#pose-progress');
const beforePose = beforeCanvas ? beforeCanvas.getContext('2d') : null;
const afterPose = afterCanvas ? afterCanvas.getContext('2d') : null;

function drawPose(context, phase, repaired) {
  const {width, height} = context.canvas;
  const lift = Math.sin(Math.PI * phase);
  const elbow = repaired ? [198, 148 - 19 * lift] : [194 - 45 * lift, 150 - 17 * lift];
  const wrist = repaired ? [229 - 31 * lift, 169 - 58 * lift] : [223 - 108 * lift, 177 - 53 * lift];
  const accent = repaired ? '#97e9bf' : '#ff8053';
  const shoulder = [177, 111];

  function line(points, color, thickness) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.lineWidth = thickness;
    context.strokeStyle = color;
    context.stroke();
  }

  function node(x, y, radius, color) {
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fillStyle = color;
    context.fill();
  }

  const background = context.createRadialGradient(145, 115, 16, 145, 145, 230);
  background.addColorStop(0, '#333638');
  background.addColorStop(1, '#151718');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  for (let x = 10; x < width; x += 20) line([[x, 0], [x, height]], '#393b3b', 1);
  for (let y = 10; y < height; y += 20) line([[0, y], [width, y]], '#393b3b', 1);
  line([[34, 285], [266, 285]], '#69718b', 1);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  node(148, 67, 22, '#5d688a');
  node(148, 67, 18, '#283133');
  line([[148, 88], [148, 107]], '#7c89a9', 7);
  line([[123, 178], [107, 229], [83, 280]], '#939da0', 13);
  line([[168, 177], [180, 222], [213, 280]], '#939da0', 13);
  line([[119, 112], [96, 150], [75, 178]], '#939da0', 11);

  const torso = [[119,106],[177,106],[167,178],[126,178]];
  context.beginPath();
  context.moveTo(...torso[0]);
  for (const point of torso.slice(1)) context.lineTo(...point);
  context.closePath();
  context.fillStyle = '#40494b';
  context.fill();
  context.strokeStyle = '#818ead';
  context.lineWidth = 2;
  context.stroke();
  line([[121, 122], [175, 122]], '#697896', 1);
  line([[124, 151], [171, 151]], '#697896', 1);
  line([[148, 109], [148, 173]], '#91a0c3', 2);
  if (!repaired && lift > .45) node(elbow[0], elbow[1], 17, '#ff805358');
  line([shoulder, elbow, wrist], '#171a27', 14);
  line([shoulder, elbow, wrist], accent, 7);
  for (const [x, y] of [shoulder, elbow, wrist]) {
    node(x, y, 6, accent);
    node(x, y, 2.5, '#252b37');
  }
}

if (beforePose && afterPose) {
  const updatePose = () => {
    const progress = Number(poseFrame.value);
    poseProgress.value = progress + '%';
    drawPose(beforePose, progress / 100, false);
    drawPose(afterPose, progress / 100, true);
  };
  poseFrame.addEventListener('input', updatePose);
  updatePose();
  poseFrame.closest('.pose-timeline').hidden = false;
}

const toggle = document.querySelector('#toggle');
let animation;
function pausePose() {
  cancelAnimationFrame(animation);
  if (toggle) toggle.textContent = '播放';
}
if (toggle && poseFrame) {
  toggle.addEventListener('click', () => {
    if (toggle.textContent === '暂停') return pausePose();
    toggle.textContent = '暂停';
    const start = performance.now() - Number(poseFrame.value) * 40;
    function advance(now) {
      poseFrame.value = ((now - start) / 40) % 100;
      poseFrame.dispatchEvent(new Event('input'));
      animation = requestAnimationFrame(advance);
    }
    animation = requestAnimationFrame(advance);
  });
  poseFrame.addEventListener('pointerdown', pausePose);
  poseFrame.addEventListener('keydown', pausePose);
}
const reel = document.querySelector('#reel');
const playBtn = document.querySelector('.play');
if (reel && playBtn) {
  const film = reel.querySelector('video');
  playBtn.addEventListener('click', event => {
    if (!reel.showModal || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    pausePose();
    reel.showModal();
    if (film.controls) film.play().catch(() => {});
  });
  reel.addEventListener('close', () => film.pause());
}
const projects = [...document.querySelectorAll('.project-index a')];
function syncIndex() {
  const active = projects.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .37).pop();
  const past = document.querySelector('#about').getBoundingClientRect().bottom < innerHeight * .37;
  for (const link of projects) {
    if (!past && link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', syncIndex, {passive:true});
window.addEventListener('resize', syncIndex);
syncIndex();
