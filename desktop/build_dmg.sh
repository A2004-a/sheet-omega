#!/usr/bin/env bash
set -euo pipefail

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Error: Sheet-Omega.dmg must be built on macOS (run this script on a Mac or use .github/workflows/build-mac-dmg.yml)." >&2
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DESK="$ROOT/desktop"
TAURI="$DESK/src-tauri"
DIST="$ROOT/dist"
TMP_WORK="$(mktemp -d)"
mkdir -p "$DIST"

cleanup() {
  rm -rf "$DESK/web-dist" "$TMP_WORK"
}
trap cleanup EXIT

# 1. Stage clean web bundle
rm -rf "$DESK/web-dist"
mkdir -p "$DESK/web-dist"
cp "$ROOT/index.html" "$DESK/web-dist/index.html"
cp -R "$ROOT/assets" "$ROOT/css" "$ROOT/js" "$DESK/web-dist/"

# 2. Build native Apple .icns and Retina PNG icons using macOS sips + iconutil
SRC_PNG="$ROOT/assets/apple-touch-icon.png"
ICONS_DIR="$TAURI/icons"
ICONSET="$TMP_WORK/AppIcon.iconset"
mkdir -p "$ICONS_DIR" "$ICONSET"

sips -z 32 32     "$SRC_PNG" --out "$ICONS_DIR/32x32.png" >/dev/null
sips -z 128 128   "$SRC_PNG" --out "$ICONS_DIR/128x128.png" >/dev/null
sips -z 256 256   "$SRC_PNG" --out "$ICONS_DIR/128x128@2x.png" >/dev/null
cp "$SRC_PNG" "$ICONS_DIR/icon.png"

sips -z 16 16     "$SRC_PNG" --out "$ICONSET/icon_16x16.png" >/dev/null
sips -z 32 32     "$SRC_PNG" --out "$ICONSET/icon_16x16@2x.png" >/dev/null
sips -z 32 32     "$SRC_PNG" --out "$ICONSET/icon_32x32.png" >/dev/null
sips -z 64 64     "$SRC_PNG" --out "$ICONSET/icon_32x32@2x.png" >/dev/null
sips -z 128 128   "$SRC_PNG" --out "$ICONSET/icon_128x128.png" >/dev/null
sips -z 256 256   "$SRC_PNG" --out "$ICONSET/icon_128x128@2x.png" >/dev/null
sips -z 256 256   "$SRC_PNG" --out "$ICONSET/icon_256x256.png" >/dev/null
sips -z 512 512   "$SRC_PNG" --out "$ICONSET/icon_256x256@2x.png" >/dev/null
sips -z 512 512   "$SRC_PNG" --out "$ICONSET/icon_512x512.png" >/dev/null
sips -z 1024 1024 "$SRC_PNG" --out "$ICONSET/icon_512x512@2x.png" >/dev/null
iconutil -c icns "$ICONSET" -o "$ICONS_DIR/icon.icns"

# 3. Ensure Apple Silicon + Intel Rust targets are installed
rustup target add aarch64-apple-darwin x86_64-apple-darwin

# 4. Build Universal macOS .app + .dmg via Tauri v2 CLI (skip Finder UI script in headless/CI mode)
export CI="${CI:-true}"
cd "$DESK"
run_tauri() {
  if command -v cargo-tauri >/dev/null 2>&1; then
    cargo tauri "$@"
  else
    npx --yes @tauri-apps/cli@2 "$@"
  fi
}

if ! run_tauri build --bundles dmg --target universal-apple-darwin; then
  echo "DMG bundler returned non-zero; building .app and packaging via hdiutil fallback..." >&2
  run_tauri build --bundles app --target universal-apple-darwin
fi

# 5. Locate or assemble clean .dmg and verify integrity with hdiutil
DMG_SRC="$(find "$TAURI/target" -path '*/bundle/dmg/*.dmg' | head -n 1 || true)"
if [[ -n "${DMG_SRC:-}" && -f "$DMG_SRC" ]]; then
  cp -f "$DMG_SRC" "$DIST/Sheet-Omega.dmg"
else
  APP_SRC="$(find "$TAURI/target" -path '*/bundle/macos/*.app' -maxdepth 5 | head -n 1 || true)"
  if [[ -z "${APP_SRC:-}" || ! -d "$APP_SRC" ]]; then
    echo "Error: Failed to locate generated .app or .dmg bundle" >&2
    exit 1
  fi
  DMG_STAGE="$TMP_WORK/dmg_stage"
  mkdir -p "$DMG_STAGE"
  cp -R "$APP_SRC" "$DMG_STAGE/"
  ln -s /Applications "$DMG_STAGE/Applications"
  hdiutil create -volname "Sheet Omega" -srcfolder "$DMG_STAGE" -ov -format UDZO "$DIST/Sheet-Omega.dmg"
fi

hdiutil verify "$DIST/Sheet-Omega.dmg"
echo "Built & verified macOS DMG: $DIST/Sheet-Omega.dmg"
