import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('./prepare-release.mjs', import.meta.url));
const manifest = '{\n  "name": "dsh-hjsj-mcp",\n  "version": "0.3.24"\n}\n';
const changelog = '# Changelog\n\n## [Unreleased]\n\n### Fixed\n\n- Example\n\n## [0.3.24] - 2026-12-05\n';
function fixture(run, notes = changelog) {
  const cwd = mkdtempSync(join(tmpdir(), 'prepare-release-'));
  try {
    writeFileSync(join(cwd, 'package.json'), manifest);
    writeFileSync(join(cwd, 'CHANGELOG.md'), notes);
    const invoke = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
    const read = file => readFileSync(join(cwd, file), 'utf8');
    run(invoke, read);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test('prepares a stable version and resumes without edits', () => fixture((invoke, read) => {
  assert.equal(invoke('0.3.25').status, 0);
  assert.equal(JSON.parse(read('package.json')).version, '0.3.25');
  const notes = read('CHANGELOG.md');
  assert.match(notes, /## \[Unreleased\]\n\n## \[0\.3\.25\] - \d{4}-\d{2}-\d{2}\n\n### Fixed\n\n- Example/);
  assert.equal(invoke('0.3.25', '--resume').status, 0);
  assert.equal(read('CHANGELOG.md'), notes);
}));

test('rejects invalid or non-increasing versions without edits', () => fixture((invoke, read) => {
  for (const version of ['v0.3.25', '0.3.025', '0.3.25-rc.1', '0.3.24', '0.3.23']) {
    assert.notEqual(invoke(version).status, 0);
    assert.equal(read('package.json'), manifest);
    assert.equal(read('CHANGELOG.md'), changelog);
  }
  assert.notEqual(invoke('0.3.25', '--resume').status, 0);
}));

test('rejects empty release notes without edits', () => {
  const notes = changelog.replace('### Fixed\n\n- Example\n\n', '');
  fixture((invoke, read) => {
    assert.notEqual(invoke('0.3.25').status, 0);
    assert.equal(read('package.json'), manifest);
    assert.equal(read('CHANGELOG.md'), notes);
  }, notes);
});
