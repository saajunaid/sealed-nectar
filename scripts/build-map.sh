#!/usr/bin/env bash
# Builds the self-hosted map (spec §3.3): a Protomaps (OpenStreetMap) vector extract of the Hijaz + glyphs + sprites.
# Requires: go-pmtiles (`go install github.com/protomaps/go-pmtiles@latest`).
# Size measured with --dry-run on build 20261128: z11 5.3 MB · z12 12 MB · z13 24 MB · z14 46 MB. We use z13 and
# overzoom inside the cities (our own markers carry the detail) to keep the offline download small.
# Measured with the region layer added (z0–5 Middle East): ~26 MB total.
set -euo pipefail
cd "$(dirname "$0")/.."
PMTILES=${PMTILES:-$(command -v pmtiles || command -v go-pmtiles || echo "$HOME/go/bin/go-pmtiles")}
BUILD=${BUILD:-20261128}
BBOX=36.3,20.8,41.0,28.7   # Tabuk (NW) → Ta'if/Makkah (SE), incl. the Red Sea coast of the Hijrah route
MAXZOOM=${MAXZOOM:-13}
OUT=public/map
mkdir -p "$OUT/style/fonts" "$OUT/style/sprites"

# Two disjoint layers merged into one file: low-detail Middle East context (z0–5, ~2 MB) so overview maps
# (letters to kings, the Abyssinia migration) are not blank, plus full Hijaz detail (z6–13).
TMP=$(mktemp -d)
"$PMTILES" extract "https://build.protomaps.com/$BUILD.pmtiles" "$TMP/region.pmtiles" --bbox=24,8,62,42 --maxzoom=5
"$PMTILES" extract "https://build.protomaps.com/$BUILD.pmtiles" "$TMP/hijaz.pmtiles" --bbox="$BBOX" --minzoom=6 --maxzoom="$MAXZOOM"
rm -f "$OUT/hijaz.pmtiles"
"$PMTILES" merge "$TMP/region.pmtiles" "$TMP/hijaz.pmtiles" "$OUT/hijaz.pmtiles"
"$PMTILES" verify "$OUT/hijaz.pmtiles"
rm -rf "$TMP"
ls -l "$OUT/hijaz.pmtiles"
SIZE=$(stat -c %s "$OUT/hijaz.pmtiles")
[ "$SIZE" -lt $((50 * 1024 * 1024)) ] || { echo "hijaz.pmtiles is over 50 MB"; exit 1; }

# Glyphs (only the ranges the basemap needs for Latin + Arabic labels) and sprites, from protomaps/basemaps-assets.
ASSETS=https://raw.githubusercontent.com/protomaps/basemaps-assets/main
for FONT in "Noto Sans Regular" "Noto Sans Medium" "Noto Sans Italic"; do
  mkdir -p "$OUT/style/fonts/$FONT"
  for R in 0-255 256-511 512-767 768-1023 1024-1279 1280-1535 1536-1791 1792-2047 8192-8447 64256-64511 64512-64767 65024-65279 65280-65535; do
    curl -fsS "$ASSETS/fonts/${FONT// /%20}/$R.pbf" -o "$OUT/style/fonts/$FONT/$R.pbf" || echo "missing $FONT $R"
  done
done
for F in light.json light.png light@2x.json light@2x.png dark.json dark.png dark@2x.json dark@2x.png; do
  curl -fsS "$ASSETS/sprites/v4/$F" -o "$OUT/style/sprites/$F"
done
du -sh "$OUT"
