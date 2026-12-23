#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
npm --prefix desktop ci --ignore-scripts --no-audit --no-fund
npm --prefix desktop run build
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
contents="$work/volume/倭瓜来袭！.app/Contents"
res="$contents/Resources"
mkdir -p "$res" "$contents/MacOS" "$work/Game.iconset"
cp desktop/macos/Info.plist "$contents"
cp -R dist/web desktop/smoke.js LICENSE "$res"
for size in 16 32 128 256 512; do
  sips -Z "$size" desktop/icon.png --out "$work/Game.iconset/icon_${size}x${size}.png" >/dev/null
  sips -Z "$((size*2))" desktop/icon.png --out "$work/Game.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$work/Game.iconset" -o "$res/Game.icns"
for arch in arm64 x86_64; do
  xcrun swiftc -O -target "$arch-apple-macosx13.0" desktop/macos/main.swift -o "$work/$arch"
done
lipo -create "$work/arm64" "$work/x86_64" -output "$contents/MacOS/SquashInvasion"
codesign --force --sign - --timestamp=none "$(dirname "$contents")"
ln -s /Applications "$work/volume/Applications"
hdiutil create -ov -format UDZO -fs HFS+ -volname '倭瓜来袭！' -srcfolder "$work/volume" dist/SquashInvasion-macOS-universal.dmg
