const USERNAME_KEY = 'vidshare_username';

function getUsername() {
  return localStorage.getItem(USERNAME_KEY);
}

function setUsername(username) {
  const trimmed = String(username).trim();
  if (!trimmed) return false;
  localStorage.setItem(USERNAME_KEY, trimmed);
  return true;
}

function showUsernameModal() {
  const overlay = document.getElementById('username-modal');
  if (!overlay) return;
  overlay.classList.remove('hidden');
}

function hideUsernameModal() {
  const overlay = document.getElementById('username-modal');
  if (!overlay) return;
  overlay.classList.add('hidden');
}

function initUsernameModal() {
  const overlay = document.getElementById('username-modal');
  const input = document.getElementById('username-input');
  const form = document.getElementById('username-form');

  if (!overlay || !form || !input) return;

  if (getUsername()) {
    hideUsernameModal();
    updateUsernameDisplay();
    return;
  }

  showUsernameModal();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return;
    setUsername(name);
    hideUsernameModal();
    updateUsernameDisplay();
  });
}

function updateUsernameDisplay() {
  const el = document.getElementById('current-username');
  const username = getUsername();
  if (el) {
    el.textContent = username ? `@${username}` : '';
  }
}
