#!/usr/bin/env bash
# Builds dist/Sheet-Omega.dmg: a native Swift/WebKit app for Apple Silicon and Intel. Needs only Xcode or its command line tools.
#   SIGN_ID="Developer ID Application: …"  sign with a real certificate (default: ad-hoc)
set -euo pipefail
[[ "$(uname -s)" == "Darwin" ]] || { echo "Error: Sheet-Omega.dmg must be built on macOS (or with .github/workflows/build-mac-dmg.yml)." >&2; exit 1; }

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MAC="$ROOT/desktop/mac"
DIST="$ROOT/dist"
VERSION="$(tr -d '[:space:]' < "$ROOT/VERSION")"
WORK="$(mktemp -d)"
MOUNT=""
cleanup() { [[ -n "$MOUNT" ]] && hdiutil detach "$MOUNT" -force >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT
mkdir -p "$DIST" "$WORK/stage/.background" "$WORK/AppIcon.iconset"

APP="$WORK/stage/Sheet Omega.app"
RES="$APP/Contents/Resources"
mkdir -p "$APP/Contents/MacOS" "$RES/web"

echo "Compiling (arm64, x86_64)…"
for arch in arm64 x86_64; do
  swiftc -O -swift-version 5 -target "$arch-apple-macos12.0" "$MAC/main.swift" -o "$WORK/app-$arch" & pids+=($!)
done
swiftc -swift-version 5 "$MAC/art.swift" -o "$WORK/art" & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
lipo -create "$WORK/app-arm64" "$WORK/app-x86_64" -output "$APP/Contents/MacOS/Sheet Omega"

echo "Assembling app…"
cp "$ROOT/index.html" "$RES/web/"
cp -R "$ROOT/assets" "$ROOT/css" "$ROOT/js" "$RES/web/"
mkdir -p "$RES/mcp"
sed "s/OMEGA_VERSION || \"[0-9.]*\"/OMEGA_VERSION || \"$VERSION\"/" "$ROOT/desktop/mcp/sheet-omega-mcp.mjs" > "$RES/mcp/sheet-omega-mcp.mjs"
sed "s/VERSION/$VERSION/g" "$MAC/Info.plist" > "$APP/Contents/Info.plist"
printf 'APPL????' > "$APP/Contents/PkgInfo"
"$WORK/art" icon "$ROOT/assets/apple-touch-icon.png" "$WORK/icon.png"
for s in 16 32 128 256 512; do
  sips -z $s $s "$WORK/icon.png" --out "$WORK/AppIcon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z $((s * 2)) $((s * 2)) "$WORK/icon.png" --out "$WORK/AppIcon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$WORK/AppIcon.iconset" -o "$RES/AppIcon.icns"
find "$APP" -name .DS_Store -delete
xattr -cr "$APP"
if [[ -n "${SIGN_ID:-}" ]]; then codesign --force --options runtime --timestamp --sign "$SIGN_ID" "$APP"
else codesign --force --sign - "$APP"; fi
codesign --verify --deep --strict "$APP"

echo "Packing disk image…"
"$WORK/art" dmg "$WORK/bg1.png" 1; "$WORK/art" dmg "$WORK/bg2.png" 2
tiffutil -cathidpicheck "$WORK/bg1.png" "$WORK/bg2.png" -out "$WORK/stage/.background/bg.tiff" 2>/dev/null
ln -s /Applications "$WORK/stage/Applications"
hdiutil create -quiet -volname "Sheet Omega" -srcfolder "$WORK/stage" -fs HFS+ -format UDRW -ov "$WORK/rw.dmg"
MOUNT="$(hdiutil attach -readwrite -noverify -noautoopen "$WORK/rw.dmg" | sed -n 's|.*\(/Volumes/.*\)|\1|p' | head -1)"
# Window layout needs Finder; without a desktop session (CI) the image is still valid, just unstyled.
osascript >/dev/null 2>&1 <<OSA || echo "Finder layout skipped."
with timeout of 20 seconds
tell application "Finder" to tell disk "$(basename "$MOUNT")"
  open
  set w to container window
  set current view of w to icon view
  set toolbar visible of w to false
  set statusbar visible of w to false
  set bounds of w to {200, 120, 840, 548}
  set o to icon view options of w
  set arrangement of o to not arranged
  set icon size of o to 112
  set background picture of o to file ".background:bg.tiff"
  set position of item "Sheet Omega.app" to {175, 186}
  set position of item "Applications" to {465, 186}
  update without registering applications
  delay 1
  close
end tell
end timeout
OSA
sync
for _ in 1 2 3 4 5; do hdiutil detach "$MOUNT" -quiet && { MOUNT=""; break; } || sleep 1; done
hdiutil convert -quiet "$WORK/rw.dmg" -format UDZO -imagekey zlib-level=9 -ov -o "$DIST/Sheet-Omega.dmg"
[[ -n "${SIGN_ID:-}" ]] && codesign --force --timestamp --sign "$SIGN_ID" "$DIST/Sheet-Omega.dmg"
hdiutil verify -quiet "$DIST/Sheet-Omega.dmg"
echo "Built $DIST/Sheet-Omega.dmg ($(du -h "$DIST/Sheet-Omega.dmg" | cut -f1 | tr -d ' '), v$VERSION)"
