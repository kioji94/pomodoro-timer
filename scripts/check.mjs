// Lightweight static checks: JS syntax of every file and key accessibility markers in index.html.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

let failed = false;
const fail = (m) => { console.error('FAIL:', m); failed = true; };

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
for (const f of [...walk('src'), ...walk('scripts'), ...walk('tests')].filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))) {
  const r = spawnSync(process.execPath, ['--check', f]);
  if (r.status !== 0) fail(`syntax error in ${f}\n${r.stderr}`);
}

const html = readFileSync('index.html', 'utf8');
for (const [needle, msg] of [
  ['<html lang=', 'html lang attribute'],
  ['name="viewport"', 'viewport meta'],
  ['aria-live', 'aria-live region'],
  ['role="timer"', 'timer role'],
  ['role="tablist"', 'tablist role'],
  ['skip-link', 'skip link'],
]) if (!html.includes(needle)) fail(`index.html missing ${msg}`);

if (failed) process.exit(1);
console.log('All checks passed');
