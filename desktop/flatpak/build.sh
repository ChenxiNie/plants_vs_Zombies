#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
id=io.github.chenxinie.plants_vs_Zombies
src=dist/flatpak-src
npm --prefix desktop ci --ignore-scripts --no-audit --no-fund
npm --prefix desktop run build
rm -rf "$src"
mkdir -p "$src"
cp -R dist/web desktop/smoke.js LICENSE desktop/flatpak/{squash-invasion,GardenSC.otf,OFL.txt,"$id.desktop","$id.metainfo.xml"} "$src/"
convert desktop/icon.png -resize 512x512 "$src/icon.png"
desktop-file-validate "$src/$id.desktop"
appstreamcli validate --no-net "$src/$id.metainfo.xml"
flatpak-builder --disable-rofiles-fuse --force-clean --repo=dist/repo --default-branch=stable \
  dist/flatpak-build "desktop/flatpak/$id.yml"
flatpak build-bundle --runtime-repo=https://dl.flathub.org/repo/flathub.flatpakrepo \
  dist/repo "dist/SquashInvasion-linux-$(flatpak --default-arch).flatpak" "$id" stable
