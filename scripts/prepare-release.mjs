import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
const resume = process.argv[3] === '--resume';
const stable = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
if (!stable.test(version ?? '')) throw new Error('Enter a stable version such as 0.3.25 (without v).');

const manifest = readFileSync('package.json', 'utf8');
const current = JSON.parse(manifest).version;
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const released = changelog.split(/\r?\n/).some(line => line.startsWith(`## [${version}] - `));
if (resume) {
  if (current !== version || !released) throw new Error('Existing release tag does not match the version and changelog.');
  process.exit(0);
}

const nextParts = version.split('.').map(BigInt);
const currentParts = current.split(/[+-]/, 1)[0].split('.').map(BigInt);
const difference = nextParts.findIndex((part, index) => part !== currentParts[index]);
if (difference < 0 ? stable.test(current) : nextParts[difference] < currentParts[difference]) {
  throw new Error(`Release version ${version} must be newer than ${current}.`);
}
if (released) throw new Error(`CHANGELOG.md already has a section for ${version}.`);

const lines = changelog.split(/\r?\n/);
const start = lines.indexOf('## [Unreleased]');
if (start < 0) throw new Error('CHANGELOG.md is missing ## [Unreleased].');
const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
const notes = lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
if (!notes) throw new Error('Add release notes under ## [Unreleased] before running this workflow.');

const versionLine = /^(\s*"version": )"[^"\r\n]+"(,?)(?=\r?$)/m;
if (!versionLine.test(manifest)) throw new Error('Cannot locate the package.json version field.');
lines.splice(start + 1, 0, '', `## [${version}] - ${new Date().toISOString().slice(0, 10)}`);
writeFileSync('package.json', manifest.replace(versionLine, `$1"${version}"$2`));
writeFileSync('CHANGELOG.md', lines.join(changelog.includes('\r\n') ? '\r\n' : '\n'));
