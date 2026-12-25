# Windows desktop build

## Publish a release

GitHub → Actions → **Release (Windows)** → *Run workflow*. It builds the zip,
launches it on a Windows runner, then creates the `v<version>` tag and the
release. Inputs: `version` (empty: `package.json`), `ref` (default `main`),
`prerelease`, `notes`. A version already tagged is refused.

## Build by hand

`npm ci && desktop/build-windows.sh` writes a portable zip under `release/`.
Unzip it and run `BlastSimulator2026.exe`; F11 toggles fullscreen. Saves live in
`%APPDATA%\BlastSimulator2026`. The executable is not code-signed, so Windows
SmartScreen warns on first launch.
