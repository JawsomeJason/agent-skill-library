import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { runNode, scriptPath, tempDir } from './helpers.mjs';

for (const script of ['fetch-reviews.mjs', 'questions.mjs', 'cluster.mjs', 'prune.mjs']) {
  test(`${script} --help prints usage and exits 0`, () => {
    const r = runNode(script, ['--help'], tempDir());
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, new RegExp(`^usage: ${script.replace('.', '\\.')} `));
    assert.equal(r.stderr, '');
  });

  test(`${script} runs when its skill folder is installed as a symlink`, () => {
    const link = join(tempDir(), 'scripts');
    symlinkSync(dirname(scriptPath(script)), link);
    const r = spawnSync(process.execPath, [join(link, script), '--help'], { encoding: 'utf8' });
    assert.match(r.stdout, /^usage: /);
  });
}
