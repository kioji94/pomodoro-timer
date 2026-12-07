import { formatTime } from './timer.js';

const $ = (id) => document.getElementById(id);

export function createUI() {
  const els = {
    app: document.body,
    time: $('time'),
    label: $('session-label'),
    count: $('session-count'),
    toggle: $('btn-toggle'),
    reset: $('btn-reset'),
    skip: $('btn-skip'),
    ring: $('ring-progress'),
    live: $('live-region'),
    tabs: [...document.querySelectorAll('button[data-mode]')],
    dialog: $('settings-dialog'),
    form: $('settings-form'),
    openSettings: $('btn-settings'),
    cancelSettings: $('btn-cancel'),
    sound: $('opt-sound'),
  };
  const RADIUS = 108;
  const CIRC = 2 * Math.PI * RADIUS;
  els.ring.style.strokeDasharray = String(CIRC);

  return {
    els,
    render(state) {
      const t = formatTime(state.remainingMs);
      els.time.textContent = t;
      els.label.textContent = state.label;
      els.count.textContent = String(state.completedWork);
      els.toggle.textContent = state.running ? 'Stop' : state.remainingMs < state.totalMs ? 'Resume' : 'Start';
      els.toggle.setAttribute('aria-pressed', String(state.running));
      els.app.dataset.mode = state.mode;
      const progress = 1 - state.remainingMs / state.totalMs;
      els.ring.style.strokeDashoffset = String(CIRC * (1 - progress));
      els.tabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.mode === state.mode)));
      document.title = `${t} - ${state.label} | Pomodoro`;
    },
    announce(message) {
      els.live.textContent = '';
      requestAnimationFrame(() => (els.live.textContent = message));
    },
    fillForm(settings) {
      for (const [k, v] of Object.entries(settings)) {
        if (els.form.elements[k]) els.form.elements[k].value = v;
      }
    },
    readForm() {
      return Object.fromEntries(
        ['work', 'short', 'long', 'sessionsBeforeLong'].map((k) => [k, els.form.elements[k].value]),
      );
    },
  };
}
