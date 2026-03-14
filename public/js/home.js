const API_BASE = '';

async function fetchVideos() {
  const res = await fetch(`${API_BASE}/api/videos`);
  if (!res.ok) throw new Error('Failed to load videos');
  return res.json();
}

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
  return d.toLocaleDateString();
}

function renderVideoCard(video) {
  const thumb = video.thumbnail_url || '/img/placeholder-thumb.svg';
  const title = document.createElement('a');
  title.href = `/v/${video.video_id}`;
  title.className = 'video-card';
  title.innerHTML = `
    <div class="thumbnail">
      <img src="${thumb}" alt="${video.title}" loading="lazy">
    </div>
    <div class="info">
      <div class="title">${escapeHtml(video.title)}</div>
      <div class="meta">${escapeHtml(video.username)} • ${formatDate(video.upload_date)}</div>
    </div>
  `;
  return title;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function loadHome() {
  const grid = document.getElementById('video-grid');
  const emptyState = document.getElementById('empty-state');
  const loading = document.getElementById('loading');

  try {
    const videos = await fetchVideos();
    loading.classList.add('hidden');

    if (videos.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    grid.innerHTML = '';
    videos.forEach(v => {
      grid.appendChild(renderVideoCard(v));
    });
  } catch (err) {
    loading.textContent = 'Failed to load videos. Please refresh.';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initUsernameModal();
  loadHome();
});
