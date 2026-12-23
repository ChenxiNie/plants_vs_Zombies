#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm --prefix desktop ci --ignore-scripts --no-audit --no-fund
npm --prefix desktop run build
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R dist/web "$work/SquashInvasion"
cp LICENSE "$work/SquashInvasion/"
(cd "$work" && zip -qr game.zip SquashInvasion && unzip -qt game.zip)
mv "$work/game.zip" dist/SquashInvasion-offline.zip
