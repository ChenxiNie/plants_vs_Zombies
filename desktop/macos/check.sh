#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
dmg=dist/SquashInvasion-macOS-universal.dmg
hdiutil verify "$dmg"
work=$(mktemp -d)
hdiutil attach -readonly -nobrowse -mountpoint "$work/volume" "$dmg"
trap 'hdiutil detach "$work/volume"; rm -rf "$work"' EXIT
test "$(readlink "$work/volume/Applications")" = /Applications
app="$work/倭瓜来袭！.app"
ditto "$work/volume/倭瓜来袭！.app" "$app"
codesign --verify --deep --strict --verbose=2 "$app"
bin="$app/Contents/MacOS/SquashInvasion"
lipo -verify_arch x86_64 arm64 "$bin"
uname -m
"$bin" --smoke-test
