import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json' with { type: 'json' };
import { appVersion } from '../../../scripts/lib/app-version.js';
import { resolveVersion } from '../../../desktop/resolve-version.cjs';

const refs = (...tags: string[]) => tags.map(tag => `abc123\trefs/tags/${tag}`).join('\n') + '\n';

describe('appVersion', () => {
  it('takes VERSION over package.json', () => {
    expect(appVersion({ VERSION: '9.8.7' })).toBe('9.8.7');
  });

  it('falls back to package.json when VERSION is unset or empty', () => {
    expect(appVersion({})).toBe(pkg.version);
    expect(appVersion({ VERSION: '' })).toBe(pkg.version);
  });
});

describe('resolveVersion', () => {
  it('keeps an explicit input, without its leading v', () => {
    expect(resolveVersion('v2.3.4', '0.1.0', refs('v9.0.0'))).toBe('2.3.4');
  });

  it('takes the next patch when package.json is already released or behind', () => {
    expect(resolveVersion('', '0.1.0', refs('v0.1.0', 'v0.1.1'))).toBe('0.1.2');
    expect(resolveVersion('', '0.1.1', refs('v0.1.1'))).toBe('0.1.2');
  });

  it('takes package.json when it is ahead of every tag', () => {
    expect(resolveVersion('', '0.2.0', refs('v0.1.1'))).toBe('0.2.0');
    expect(resolveVersion('', '0.1.0', '')).toBe('0.1.0');
  });

  it('orders tags numerically and ignores pre-release and peeled refs', () => {
    const tags = refs('v0.1.9', 'v0.1.10', 'v0.1.10^{}', 'v0.3.0-rc.1');
    expect(resolveVersion('', '0.1.0', tags)).toBe('0.1.11');
  });
});
