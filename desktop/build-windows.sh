#!/usr/bin/env bash
# Builds release/BlastSimulator2026-v<version>-win-x64.zip (run `npm ci` first).
# Works from Linux, macOS or Git Bash; needs Node 22+ and `zip`.
set -euo pipefail
cd "$(dirname "$0")/.."

ELECTRON_VERSION=45.8.2
PACKAGER_VERSION=20.3.1
NAME=BlastSimulator2026
# Exported so the Vite build shows the same version in the game.
export VERSION=${VERSION:-$(node -p "require('./package.json').version")}
OUT=$PWD/release
ARCHIVE=$NAME-v$VERSION-win-x64.zip

rm -rf "$OUT"
mkdir -p "$OUT/app"
npx vite build --outDir "$OUT/app/dist" --emptyOutDir
cp desktop/main.cjs "$OUT/app/"
printf '{"name":"blastsimulator2026","productName":"%s","version":"%s","author":"%s","main":"main.cjs"}\n' \
  "$NAME" "$VERSION" "$NAME" > "$OUT/app/package.json"

npx --yes "@electron/packager@$PACKAGER_VERSION" "$OUT/app" "$NAME" \
  --platform=win32 --arch=x64 --electron-version="$ELECTRON_VERSION" \
  --app-version="$VERSION" --icon=desktop/icon.ico --asar --out="$OUT"

(cd "$OUT" && mv "$NAME-win32-x64" "$NAME" && zip -qr9 "$ARCHIVE" "$NAME")
echo "$OUT/$ARCHIVE"
