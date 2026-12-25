// The version the game shows, fixed at build time. `VERSION` (set by the release
// workflow through desktop/build-windows.sh) wins over package.json.

import pkg from '../../package.json' with { type: 'json' };

export function appVersion(env: Record<string, string | undefined> = process.env): string {
  return env['VERSION'] || pkg.version;
}
