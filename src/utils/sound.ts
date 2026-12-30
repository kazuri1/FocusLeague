const BELL_URL = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';
const BELL_MS = 5000;

export function playBell() {
  const audio = new Audio(BELL_URL);
  audio.loop = true;
  // Browsers block sound until the page was clicked, and the toast shows either way.
  audio.play().catch(() => {});
  setTimeout(() => audio.pause(), BELL_MS);
}
