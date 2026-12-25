# Windows desktop build

`npm ci && desktop/build-windows.sh` wraps the Vite build in Electron and writes a
portable zip under `release/`. Unzip it and run `BlastSimulator2026.exe`; F11
toggles fullscreen. Saves live in `%APPDATA%\BlastSimulator2026`. The executable
is not code-signed, so Windows SmartScreen warns on first launch.
