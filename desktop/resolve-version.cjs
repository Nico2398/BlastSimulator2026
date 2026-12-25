// Prints the version a release run publishes. An explicit input wins (a leading
// "v" is dropped). Empty input: package.json's version when it is ahead of every
// stable vX.Y.Z tag, otherwise the next patch after the highest such tag.
// Usage, from the checkout being released: node resolve-version.cjs [input]
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');

const core = version => version.split('-')[0].split('.').map(Number);
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

function resolveVersion(input, packageVersion, refs) {
  if (input) return input.replace(/^v/, '');
  const released = [...refs.matchAll(/refs\/tags\/v(\d+)\.(\d+)\.(\d+)$/gm)]
    .map(match => match.slice(1).map(Number))
    .sort(compare);
  const latest = released.at(-1);
  if (!latest || compare(core(packageVersion), latest) > 0) return packageVersion;
  return `${latest[0]}.${latest[1]}.${latest[2] + 1}`;
}

module.exports = { resolveVersion };

if (require.main === module) {
  const refs = execFileSync('git', ['ls-remote', '--tags', 'origin'], { encoding: 'utf8' });
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  console.log(resolveVersion(process.argv[2] ?? '', version, refs));
}
