// The static host returns the whole MP4 even for a byte-range request.
// A local blob lets the media element seek without another network request.
const nearby = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) prepareVideo(entry.target);
  }
}, {rootMargin: '240px 0px'});

async function prepareVideo(video) {
  nearby.unobserve(video);
  const original = video.src;
  const frame = document.createElement('div');
  frame.className = 'video-buffer';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.textContent = '视频加载中…';
  video.before(frame);
  frame.append(video, status);
  video.controls = false;
  try {
    const response = await fetch(original);
    if (!response.ok) throw new Error('Video unavailable');
    const size = Number(response.headers.get('content-length'));
    const parts = [];
    let received = 0;
    const reader = response.body.getReader();
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      parts.push(value);
      received += value.length;
      if (size) status.textContent = '视频加载中 ' + Math.min(100, Math.floor(received * 100 / size)) + '%';
    }
    const local = URL.createObjectURL(new Blob(parts, {type: 'video/mp4'}));
    video.addEventListener('error', () => {
      URL.revokeObjectURL(local);
      video.src = original;
    }, {once:true});
    video.preload = 'metadata';
    video.src = local;
  } catch {
    video.src = original;
  } finally {
    video.controls = true;
    frame.replaceWith(video);
    if (video.closest('dialog[open]')) video.play().catch(() => {});
  }
}

for (const video of document.querySelectorAll('video[src]')) {
  if (video.closest('#reel')) prepareVideo(video);
  else nearby.observe(video);
}
