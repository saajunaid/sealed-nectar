#!/usr/bin/env bash
# OCR the scanned reference book into source/text/ (gitignored). Reference only — never commit output.
set -euo pipefail
cd "$(dirname "$0")/.."
PDF=source/sealed-nectar.pdf
OUT=source/text
TMP=$(mktemp -d)
mkdir -p "$OUT"
PAGES=$(pdfinfo "$PDF" | awk '/^Pages:/{print $2}')
JOBS=${JOBS:-$(nproc)}
export OMP_THREAD_LIMIT=1  # one thread per tesseract; parallelism comes from xargs
ocr_page() {
  local p=$1 pdf=$2 out=$3 tmp=$4
  local n; n=$(printf '%03d' "$p")
  [ -s "$out/p-$n.txt" ] && return 0
  pdftoppm -r 300 -gray -f "$p" -l "$p" -png "$pdf" "$tmp/p-$n"
  tesseract "$tmp"/p-"$n"*.png "$out/p-$n" -l eng --psm 6 >/dev/null 2>&1
  rm -f "$tmp"/p-"$n"*.png
}
export -f ocr_page
seq 1 "$PAGES" | xargs -P "$JOBS" -I{} bash -c 'ocr_page "$@"' _ {} "$PDF" "$OUT" "$TMP"
rmdir "$TMP" 2>/dev/null || true
echo "OCR done: $(ls "$OUT" | wc -l) pages in $OUT"
