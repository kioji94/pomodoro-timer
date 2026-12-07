// Pure timer state machine: no DOM, no audio. Easy to test.
export const MODES = Object.freeze({
  WORK: 'work',
  SHORT: 'short',
  LONG: 'long',
});

export const MODE_LABELS = Object.freeze({
  work: 'Work',
  short: 'Short Break',
  long: 'Long Break',
});

export const DEFAULT_SETTINGS = Object.freeze({
  work: 25,
  short: 5,
  long: 15,
  sessionsBeforeLong: 4,
});

export class PomodoroTimer {
  /**
   * @param {object} opts
   * @param {object} [opts.settings] minutes per mode
   * @param {() => number} [opts.now] clock in ms (injectable for tests)
   * @param {(state: object) => void} [opts.onChange]
   * @param {(finishedMode: string, nextMode: string) => void} [opts.onSessionEnd]
   */
  constructor({ settings = DEFAULT_SETTINGS, now = Date.now, onChange = () => {}, onSessionEnd = () => {} } = {}) {
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    this.now = now;
    this.onChange = onChange;
    this.onSessionEnd = onSessionEnd;
    this.mode = MODES.WORK;
    this.completedWork = 0;
    this.running = false;
    this.endsAt = null;
    this.remainingMs = this.durationMs(this.mode);
  }

  durationMs(mode) {
    return this.settings[mode] * 60 * 1000;
  }

  get state() {
    return {
      mode: this.mode,
      label: MODE_LABELS[this.mode],
      running: this.running,
      remainingMs: this.remainingMs,
      totalMs: this.durationMs(this.mode),
      completedWork: this.completedWork,
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.endsAt = this.now() + this.remainingMs;
    this.onChange(this.state);
  }

  stop() {
    if (!this.running) return;
    this.tick();
    if (!this.running) return; // session ended during tick
    this.running = false;
    this.endsAt = null;
    this.onChange(this.state);
  }

  toggle() {
    this.running ? this.stop() : this.start();
  }

  reset() {
    this.running = false;
    this.endsAt = null;
    this.remainingMs = this.durationMs(this.mode);
    this.onChange(this.state);
  }

  /** Skip to the next session without counting the current one. */
  skip() {
    this.#advance(false);
  }

  setMode(mode) {
    if (!Object.values(MODES).includes(mode)) throw new RangeError(`Unknown mode: ${mode}`);
    this.mode = mode;
    this.reset();
  }

  updateSettings(next) {
    this.settings = { ...this.settings, ...next };
    if (!this.running) this.remainingMs = this.durationMs(this.mode);
    this.onChange(this.state);
  }

  /** Call regularly. Uses wall clock so background-tab throttling does not drift. */
  tick() {
    if (!this.running) return;
    this.remainingMs = Math.max(0, this.endsAt - this.now());
    if (this.remainingMs === 0) {
      this.#advance(true);
    } else {
      this.onChange(this.state);
    }
  }

  #nextMode(finished) {
    if (finished !== MODES.WORK) return MODES.WORK;
    return this.completedWork > 0 && this.completedWork % this.settings.sessionsBeforeLong === 0 ? MODES.LONG : MODES.SHORT;
  }

  #advance(completed) {
    const finished = this.mode;
    if (completed && finished === MODES.WORK) this.completedWork += 1;
    const next = this.#nextMode(finished);
    this.mode = next;
    this.running = false;
    this.endsAt = null;
    this.remainingMs = this.durationMs(next);
    if (completed) this.onSessionEnd(finished, next);
    this.onChange(this.state);
  }
}

export function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
