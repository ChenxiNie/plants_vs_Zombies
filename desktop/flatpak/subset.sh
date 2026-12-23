#!/bin/bash
# Optional refresh of the bundled Simplified Chinese font subset after text changes.
set -euo pipefail
cd "$(dirname "$0")/../.."
text=$(mktemp)
trap 'rm -f "$text"' EXIT
cat index.html battle.js game.js levels.js render.js scenery.js campaign.js zombies.js > "$text"
pyftsubset /usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc \
  --font-number=2 --text-file="$text" --name-IDs='*' --output-file=desktop/flatpak/GardenSC.otf
