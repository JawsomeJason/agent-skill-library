import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { run, skip, tempDir } from './helpers.mjs';

test('the example in the README prints what the README shows', { skip }, () => {
  const readme = readFileSync(new URL('../../../README.md', import.meta.url), 'utf8');
  const shown = /```text\n(# timing: [\s\S]*?)```/.exec(readme)[1];
  const r = run('timing.py', ['--csv', fileURLToPath(new URL('../examples/sheet-open.csv', import.meta.url))], tempDir());
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.startsWith(shown), r.stdout);
});
