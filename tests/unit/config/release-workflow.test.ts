import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const source = readFileSync(join(__dirname, '../../../.github/workflows/release.yml'), 'utf8');
const [beforeJobs = '', jobs = ''] = source.split('\njobs:\n');
const publish = jobs.slice(jobs.indexOf('\n  publish:\n'));

// Publishing a release is irreversible from a player's point of view, so every
// guard on it is pinned here.
describe('release workflow', () => {
  it('is started by hand only', () => {
    const on = beforeJobs.slice(beforeJobs.indexOf('\non:\n'), beforeJobs.indexOf('\npermissions:'));
    expect([...on.matchAll(/^ {2}(\w+):/gm)].map(match => match[1])).toEqual(['workflow_dispatch']);
    expect(publish).toContain("if: github.event_name == 'workflow_dispatch'");
  });

  it('publishes only after the build and the Windows launch test pass', () => {
    expect(publish).toContain('needs: [build, smoke]');
    expect(jobs).toContain('runs-on: windows-latest');
    expect(jobs).toContain('node desktop/smoke.cjs');
    expect(publish).not.toContain('always()');
  });

  it('grants write access to the publishing job alone, with the run token', () => {
    expect(beforeJobs).toContain('permissions:\n  contents: read');
    expect(source.match(/contents: write/g)).toHaveLength(1);
    expect(publish).toContain('contents: write');
    expect(source).not.toContain('secrets.');
  });

  it('refuses a version that is already tagged', () => {
    expect(jobs).toContain('git ls-remote --exit-code origin "refs/tags/v$version"');
  });

  it('builds and launch-tests with the resolved version', () => {
    expect(jobs).toContain('node .packaging/desktop/resolve-version.cjs "$INPUT_VERSION"');
    expect(jobs).toContain('VERSION: ${{ steps.meta.outputs.version }}');
    expect(jobs.slice(jobs.indexOf('\n  smoke:\n'), jobs.indexOf('\n  publish:\n')))
      .toContain('VERSION: ${{ needs.build.outputs.version }}');
  });
});
