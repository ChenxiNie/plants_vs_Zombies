#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
work=$(mktemp -d)
trap 'if [[ -d "$work/volume" ]]; then hdiutil detach "$work/volume" || exit 1; fi; rm -rf "$work"' EXIT
mode=${1:-native}
case "$mode" in
  native)
    dmg=dist/SquashInvasion-macOS-universal.dmg
    name='倭瓜来袭！.app'
    ;;
  v1.0.0)
    # This release used the cross-compiled Objective-C launcher. Verify the
    # actual public download independently of the current Swift build.
    dmg="$work/download.dmg"
    name='Squash Invasion.app'
    curl -fsSL --retry 3 -o "$dmg" https://github.com/ChenxiNie/plants_vs_Zombies/releases/download/v1.0.0/SquashInvasion-macOS-universal.dmg
    echo "0da73311f1e1d5ae45a6fab570fc5127ebab6c6dd24988be1b02c2f37060a830  $dmg" | shasum -a 256 -c -
    ;;
  *) exit 2 ;;
esac
hdiutil verify "$dmg"
hdiutil attach -readonly -nobrowse -mountpoint "$work/volume" "$dmg"
test "$(readlink "$work/volume/Applications")" = /Applications
app="$work/$name"
ditto "$work/volume/$name" "$app"
codesign --verify --deep --strict --verbose=2 "$app"
bin="$app/Contents/MacOS/SquashInvasion"
lipo "$bin" -verify_arch x86_64 arm64
uname -m
# A valid ad hoc signature is not a Developer ID. Report Gatekeeper's
# distribution decision separately from the launch test on a CI machine.
spctl --assess --type execute --verbose=4 "$app" || echo "Gatekeeper assessment exited with $?"
if [[ "$mode" == native ]]; then
  "$bin" --smoke-test
else
  swift desktop/macos/check-window.swift "$bin"
fi
