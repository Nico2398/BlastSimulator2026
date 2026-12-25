# Windows desktop build

## Publish a release

GitHub → Actions → **Release (Windows)** → *Run workflow*. It builds the zip,
launches it on a Windows runner, then creates the `v<version>` tag and the
release. Inputs: `version`, `ref` (default `main`), `prerelease`, `notes`. A
version already tagged is refused. An empty `version` publishes the ref's
`package.json` version when it is ahead of every `vX.Y.Z` tag, otherwise the next
patch after the highest one.

The version is injected into the game at build time (`VERSION`, falling back to
`package.json`), so no file needs editing. The launch test fails if the menu does
not show it, which also refuses a `ref` older than this mechanism.

## Build by hand

`npm ci && desktop/build-windows.sh` writes a portable zip under `release/`.
Unzip it and run `BlastSimulator2026.exe`; F11 toggles fullscreen. Saves live in
`%APPDATA%\BlastSimulator2026`. The executable is not code-signed, so Windows
SmartScreen warns on first launch.
