import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lint } from './lint.mjs';

const fixture = (name) => fileURLToPath(new URL(`./lint-fixtures/${name}`, import.meta.url));

const expected = {
  'absolute-date': 'absolute-date',
  'body-tokens': 'body-tokens',
  'compatibility-length': 'compatibility-length',
  'description-length': 'description-length',
  'description-length-multiline': 'description-length',
  'description-missing': 'description-missing',
  'dependency-undeclared': 'dependency-undeclared',
  'doc-scope': 'time-word',
  'fence-length': 'fence-length',
  'generated-time-word': 'time-word',
  'extension-key-unlisted': 'frontmatter-key',
  'entry-guard': 'entry-guard',
  'frontmatter-key': 'frontmatter-key',
  'frontmatter-missing': 'frontmatter-missing',
  'harness-tool': 'harness-tool',
  'link-broken': 'link-broken',
  'link-escape': 'link-escape',
  'link-space': 'link-broken',
  'lockfile': 'package-file',
  'marketplace-plugins': 'marketplace-plugins',
  'marketplace-source-object': 'marketplace-plugins',
  'model-name': 'model-name',
  'name-dir': 'name-dir',
  'name-format': 'name-format',
  'name-length': 'name-length',
  'name-missing': 'name-missing',
  'no-skills': 'no-skills',
  'node-modules': 'package-file',
  'identity': 'identity',
  'package-file': 'package-file',
  'private-ip': 'identity',
  'script-schema': 'script-schema',
  'time-word': 'time-word',
  'url-allowlist': 'url-allowlist',
  'vendor-name': 'vendor-name',
  'skill-code-url': 'url-allowlist',
  'tracked-identity': 'identity',
  'doc-history': 'history-word',
  'workflow-pin': 'workflow-pin',
  'manifest-sync': 'manifest-sync',
  'generated-section': 'generated-section',
};

const passing = ['clean', 'dependency-declared', 'doc-allow', 'extension-key-allowed', 'generated-quote-allowed', 'generated-vendor-allowed', 'link-placeholder', 'fence-nested', 'generated-section-complete'];

test('every fixture directory has an expectation', () => {
  const dirs = readdirSync(fileURLToPath(new URL('./lint-fixtures', import.meta.url))).filter((d) => !passing.includes(d));
  assert.deepEqual(dirs.sort(), Object.keys(expected).sort());
});

test('clean fixture passes', () => {
  assert.deepEqual(lint(fixture('clean')), []);
});

test('generated standards may name the services their repo runs on', () => {
  assert.deepEqual(lint(fixture('generated-vendor-allowed')), []);
});

test('generated standards may quote a reviewer\'s time word in a blockquote', () => {
  assert.deepEqual(lint(fixture('generated-quote-allowed')), []);
});

test('a time word outside a quote in generated standards still fails, on its own line', () => {
  assert.deepEqual(lint(fixture('generated-time-word')).map((e) => [e.line, e.rule]), [[10, 'time-word']]);
});

test('a link target with a space is checked, and only a {{ }} placeholder is skipped', () => {
  assert.deepEqual(lint(fixture('link-placeholder')), []);
  assert.deepEqual(lint(fixture('link-space')).map((e) => e.message), ['"references/no such file.md" does not resolve']);
});

test('an allowlisted extension key passes', () => {
  assert.deepEqual(lint(fixture('extension-key-allowed')), []);
});

for (const [name, rule] of Object.entries(expected)) {
  test(`${name} fails only ${rule}`, () => {
    const rules = [...new Set(lint(fixture(name)).map((e) => e.rule))];
    assert.deepEqual(rules, [rule]);
  });
}

test('cli prints file:line rule message and exits non-zero', () => {
  const cli = fileURLToPath(new URL('./lint.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [cli, fixture('time-word')], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^\S*time-word[\\/]demo[\\/]SKILL\.md:6 time-word "currently" /m);
});

test('cli exits zero on a clean folder', () => {
  const cli = fileURLToPath(new URL('./lint.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [cli, fixture('clean')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout);
  assert.equal(run.stdout, '');
});

test('a ``` line inside a ```` fence stays code, so a time word there passes', () => {
  assert.deepEqual(lint(fixture('fence-nested')), []);
});

test('a skill that ships a dependency manifest passes only with a compatibility field, and the manifest needs no output schema', () => {
  assert.deepEqual(lint(fixture('dependency-declared')), []);
  assert.deepEqual(lint(fixture('dependency-undeclared')).map((e) => [e.file.split('/').slice(-2).join('/'), e.rule]), [['scripts/requirements.txt', 'dependency-undeclared']]);
  assert.match(lint(fixture('dependency-undeclared'))[0].message, /non-empty compatibility/);
});

test('a skill that ships a lockfile fails even with a compatibility field', () => {
  assert.deepEqual(lint(fixture('lockfile')).map((e) => [e.file.split('/').slice(-2).join('/'), e.rule]), [['scripts/uv.lock', 'package-file']]);
});

test('a skill script is scanned, and only a schema\'s top-level $schema URL is exempt', () => {
  assert.deepEqual(lint(fixture('skill-code-url')).map((e) => `${e.file.split('/').slice(-2).join('/')}:${e.line}`), ['scripts/fetch.mjs:1', 'scripts/pull.py:1']);
});

test('every shipped file is scanned for identity, except LICENSE and the manifests\' author objects', () => {
  assert.deepEqual(lint(fixture('tracked-identity')).map((e) => [e.file.split('/').pop(), e.line, e.rule]), [['plan.txt', 1, 'identity']]);
});

test('both unresolved entry guards fail', () => {
  assert.deepEqual(lint(fixture('entry-guard')).map((e) => e.line), [1, 2]);
});

test('workflows pin every action by SHA and the runner image', () => {
  assert.deepEqual(lint(fixture('workflow-pin')).map((e) => e.line), [4, 6]);
});

test('a generated § file that follows the template passes the section check', () => {
  assert.deepEqual(lint(fixture('generated-section-complete')), []);
});

test('cli runs through a symlinked path instead of exiting 0 unchecked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-link-'));
  try {
    symlinkSync(fileURLToPath(new URL('.', import.meta.url)), join(dir, 'scripts'));
    const run = spawnSync(process.execPath, [join(dir, 'scripts', 'lint.mjs'), fixture('time-word')], { encoding: 'utf8' });
    assert.equal(run.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--help prints usage and exits 0', () => {
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./lint.mjs', import.meta.url)), '--help'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /^usage: /);
});
