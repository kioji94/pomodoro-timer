import test from 'node:test';
import assert from 'node:assert/strict';
import { PomodoroTimer, formatTime, MODES } from '../src/js/timer.js';
import { sanitize } from '../src/js/settings.js';

function make(settings) {
  let t = 0;
  const ended = [];
  const timer = new PomodoroTimer({ settings, now: () => t, onSessionEnd: (a, b) => ended.push([a, b]) });
  return { timer, ended, advance: (min) => { t += min * 60000; timer.tick(); } };
}

test('defaults are 25/5/15', () => {
  const { timer } = make();
  assert.equal(timer.settings.work, 25);
  assert.equal(timer.settings.short, 5);
  assert.equal(timer.settings.long, 15);
  assert.equal(timer.state.remainingMs, 25 * 60000);
});

test('start, stop and resume keep remaining time', () => {
  const { timer, advance } = make();
  timer.start();
  advance(10);
  timer.stop();
  assert.equal(timer.state.remainingMs, 15 * 60000);
  advance(30); // time passes while stopped
  assert.equal(timer.state.remainingMs, 15 * 60000);
  timer.start();
  advance(5);
  assert.equal(timer.state.remainingMs, 10 * 60000);
});

test('work ends -> short break and counter increments', () => {
  const { timer, ended, advance } = make();
  timer.start();
  advance(25);
  assert.equal(timer.mode, MODES.SHORT);
  assert.equal(timer.completedWork, 1);
  assert.deepEqual(ended[0], ['work', 'short']);
  assert.equal(timer.running, false);
});

test('long break after 4 work sessions', () => {
  const { timer, advance } = make();
  for (let i = 1; i <= 4; i++) {
    timer.start(); advance(25);
    if (i < 4) { assert.equal(timer.mode, MODES.SHORT); timer.start(); advance(5); }
  }
  assert.equal(timer.mode, MODES.LONG);
  assert.equal(timer.completedWork, 4);
  assert.equal(timer.state.remainingMs, 15 * 60000);
});

test('skip does not count a session', () => {
  const { timer } = make();
  timer.skip();
  assert.equal(timer.completedWork, 0);
  assert.equal(timer.mode, MODES.SHORT);
});

test('custom settings apply', () => {
  const { timer } = make({ work: 1, short: 2, long: 3, sessionsBeforeLong: 2 });
  assert.equal(timer.state.remainingMs, 60000);
  timer.updateSettings({ work: 50 });
  assert.equal(timer.state.remainingMs, 50 * 60000);
});

test('formatTime', () => {
  assert.equal(formatTime(25 * 60000), '25:00');
  assert.equal(formatTime(61000), '01:01');
  assert.equal(formatTime(0), '00:00');
});

test('sanitize rejects bad values', () => {
  const s = sanitize({ work: -5, short: 'abc', long: 20, sessionsBeforeLong: 3 });
  assert.equal(s.work, 25);
  assert.equal(s.short, 5);
  assert.equal(s.long, 20);
  assert.equal(s.sessionsBeforeLong, 3);
});
