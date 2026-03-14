const API_BASE = '';
const MAX_SIZE = 500 * 1024 * 1024; // 500MB

function captureThumbnail(videoFile) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      video.currentTime = Math.min(1, video.duration / 2);
    };

    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      video.src = '';
      resolve(dataUrl);
    };

    video.onerror = () => reject(new Error('Could not generate thumbnail'));

    video.src = URL.createObjectURL(videoFile);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initUsernameModal();

  const form = document.getElementById('upload-form');
  const titleInput = document.getElementById('title');
  const descriptionInput = document.getElementById('description');
  const fileInput = document.getElementById('video-file');
  const fileZone = document.getElementById('file-zone');
  const filePrompt = document.getElementById('file-prompt');
  const fileName = document.getElementById('file-name');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');
  const errorMsg = document.getElementById('error-msg');
  const submitBtn = document.getElementById('submit-btn');

  let selectedFile = null;

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove('hidden');
  }

  function hideError() {
    errorMsg.classList.add('hidden');
  }

  fileZone.addEventListener('click', () => fileInput.click());

  fileZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileZone.classList.add('dragover');
  });

  fileZone.addEventListener('dragleave', () => {
    fileZone.classList.remove('dragover');
  });

  fileZone.addEventListener('drop', (e) => {
    e.preventDefault();
    fileZone.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  });

  function handleFileSelect(file) {
    if (!file.type.startsWith('video/')) {
      showError('Please select a video file (MP4, WebM, OGG).');
      return;
    }
    if (file.size > MAX_SIZE) {
      showError('File too large. Maximum size is 500MB.');
      return;
    }
    hideError();
    selectedFile = file;
    fileZone.classList.add('has-file');
    filePrompt.classList.add('hidden');
    fileName.textContent = file.name;
    fileName.classList.remove('hidden');
    submitBtn.disabled = false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = localStorage.getItem('vidshare_username');
    if (!username) {
      showError('Please set a username first.');
      return;
    }
    if (!selectedFile) {
      showError('Please select a video file.');
      return;
    }

    submitBtn.disabled = true;
    progressBar.classList.remove('hidden');
    progressFill.style.width = '0%';
    hideError();

    let thumbnailData = '';
    try {
      thumbnailData = await captureThumbnail(selectedFile);
    } catch (err) {
      console.warn('Thumbnail capture failed, using placeholder');
    }

    const formData = new FormData();
    formData.append('video', selectedFile);
    formData.append('title', titleInput.value.trim());
    formData.append('description', descriptionInput.value.trim());
    formData.append('username', username);
    formData.append('thumbnailData', thumbnailData);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const pct = (e.loaded / e.total) * 100;
        progressFill.style.width = pct + '%';
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (data.success && data.url) {
          window.location.href = data.url;
          return;
        }
        showError(data.error || 'Upload failed');
      } catch {
        showError('Upload failed. Please try again.');
      }
      submitBtn.disabled = false;
    });

    xhr.addEventListener('error', () => {
      showError('Network error. Please try again.');
      submitBtn.disabled = false;
    });

    xhr.open('POST', `${API_BASE}/api/upload`);
    xhr.send(formData);
  });
});
