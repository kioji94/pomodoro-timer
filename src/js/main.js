import { PomodoroTimer, MODE_LABELS } from './timer.js';
import { loadSettings, saveSettings, sanitize } from './settings.js';
import { playChime, unlockAudio } from './sound.js';
import { createUI } from './ui.js';

const ui = createUI();
const { els } = ui;
let soundOn = localStorage.getItem('pomodoro-sound') !== 'off';
els.sound.checked = soundOn;

const timer = new PomodoroTimer({
  settings: loadSettings(),
  onChange: (s) => ui.render(s),
  onSessionEnd: (finished, next) => {
    if (soundOn) playChime();
    ui.announce(`${MODE_LABELS[finished]} finished. Next: ${MODE_LABELS[next]}.`);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`${MODE_LABELS[finished]} finished`, { body: `Next: ${MODE_LABELS[next]}` });
    }
  },
});

ui.render(timer.state);
setInterval(() => timer.tick(), 250);

els.toggle.addEventListener('click', () => {
  unlockAudio();
  timer.toggle();
  ui.announce(timer.running ? `${MODE_LABELS[timer.mode]} started` : 'Timer stopped');
});
els.reset.addEventListener('click', () => timer.reset());
els.skip.addEventListener('click', () => timer.skip());
els.tabs.forEach((tab) => tab.addEventListener('click', () => timer.setMode(tab.dataset.mode)));
els.sound.addEventListener('change', () => {
  soundOn = els.sound.checked;
  localStorage.setItem('pomodoro-sound', soundOn ? 'on' : 'off');
  if (soundOn) playChime();
});

els.openSettings.addEventListener('click', () => {
  ui.fillForm(timer.settings);
  els.dialog.showModal();
});
els.cancelSettings.addEventListener('click', () => els.dialog.close());
els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const next = sanitize(ui.readForm());
  saveSettings(next);
  timer.updateSettings(next);
  els.dialog.close();
  ui.announce('Settings saved');
});

document.addEventListener('keydown', (e) => {
  if (els.dialog.open || e.target.matches('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault();
    els.toggle.click();
  } else if (e.key === 'r') els.reset.click();
  else if (e.key === 's') els.skip.click();
});

if ('Notification' in window && Notification.permission === 'default') {
  els.toggle.addEventListener('click', () => Notification.requestPermission(), { once: true });
}
