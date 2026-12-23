#!/bin/bash
# Linux fallback when a Mac build host is unavailable. Only links system
# frameworks. No copy of Apple's SDK is needed or redistributed.
set -euo pipefail
cd "$(dirname "$0")/../../.."
npm --prefix desktop ci --ignore-scripts --no-audit --no-fund
npm --prefix desktop run build
root=$PWD
src=$root/desktop/macos/cross
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
python3 "$src/stubs.py"
for arch in aarch64 x86_64; do
  zig cc -target "$arch-macos.13.0" -O2 -DZIG_CROSS "$src/main.m" \
    -Wl,-headerpad,0x1000 -L. -lobjc -lCoreFoundation -lFoundation -lAppKit -lWebKit -o "$arch"
done

contents="Squash Invasion.app/Contents"
mkdir -p "vol/$contents/MacOS" "vol/$contents/Resources"
cp "$root/desktop/macos/Info.plist" "vol/$contents/"
cp -R "$root/dist/web" "$root/LICENSE" "vol/$contents/Resources/"
for size in 128 256 512; do
  convert "$root/desktop/icon.png" -resize "${size}x$size" "$size.png"
done
python3 - "$root/desktop/icon.png" "vol/$contents/Resources/Game.icns" <<'PY'
import sys,struct
from pathlib import Path
out=b''
for kind,p in [(b'ic07','128.png'),(b'ic08','256.png'),(b'ic09','512.png'),(b'ic10',sys.argv[1])]:
    b=Path(p).read_bytes()
    out+=kind+struct.pack('>I',len(b)+8)+b
Path(sys.argv[2]).write_bytes(b'icns'+struct.pack('>I',len(out)+8)+out)
PY
rcodesign macho-universal-create aarch64 x86_64 -o "vol/$contents/MacOS/SquashInvasion"
chmod 755 "vol/$contents/MacOS/SquashInvasion"
rcodesign sign "vol/Squash Invasion.app"

truncate -s32M image.hfs
mkfs.hfsplus -v 'Squash Invasion' image.hfs
hfsplus image.hfs addall vol /
hfsplus image.hfs chmod 755 "/$contents/MacOS/SquashInvasion"
hfsplus image.hfs symlink /Applications /Applications
fsck.hfsplus -fn image.hfs
dmg build image.hfs cross.dmg
7z t cross.dmg
7z x -overify cross.dmg
test -x "verify/Squash Invasion/$contents/MacOS/SquashInvasion"
test "$(7z x -so cross.dmg 'Squash Invasion/Applications')" = /Applications
diff -rq "vol/$contents" "verify/Squash Invasion/$contents"
cp cross.dmg "$root/dist/SquashInvasion-macOS-universal.dmg"
