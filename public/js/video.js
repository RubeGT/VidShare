const API_BASE = '';

function getVideoIdFromPath() {
  const match = window.location.pathname.match(/\/v\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

async function loadVideo() {
  const videoId = getVideoIdFromPath();
  const container = document.getElementById('video-container');
  const notFound = document.getElementById('not-found');

  if (!videoId) {
    container.classList.add('hidden');
    notFound.classList.remove('hidden');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/videos/${videoId}`);
    if (!res.ok) {
      container.classList.add('hidden');
      notFound.classList.remove('hidden');
      return;
    }

    const video = await res.json();

    document.title = `${escapeHtml(video.title)} - VidShare`;

    const player = document.getElementById('video-player');
    const src = document.getElementById('video-src');

    const ext = video.file_url.split('.').pop() || 'mp4';
    const mime = ext === 'webm' ? 'video/webm' : ext === 'ogg' ? 'video/ogg' : 'video/mp4';
    src.src = video.file_url;
    src.type = mime;
    player.load();

    document.getElementById('video-title').textContent = video.title;
    document.getElementById('video-meta').textContent = `${escapeHtml(video.username)} • ${formatDate(video.upload_date)}`;
    document.getElementById('video-description').textContent = video.description || '';
  } catch (err) {
    container.classList.add('hidden');
    notFound.classList.remove('hidden');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateUsernameDisplay();
  loadVideo();
});
