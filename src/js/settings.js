// Settings persistence with validation.
import { DEFAULT_SETTINGS } from './timer.js';

const KEY = 'pomodoro-settings-v1';
const LIMITS = { work: [1, 180], short: [1, 60], long: [1, 120], sessionsBeforeLong: [2, 12] };

export function sanitize(input) {
  const out = { ...DEFAULT_SETTINGS };
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    const n = Math.round(Number(input?.[key]));
    if (Number.isFinite(n) && n >= min && n <= max) out[key] = n;
  }
  return out;
}

export function loadSettings(storage = globalThis.localStorage) {
  try {
    return sanitize(JSON.parse(storage.getItem(KEY)));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* storage unavailable: ignore */
  }
}

export { LIMITS };
