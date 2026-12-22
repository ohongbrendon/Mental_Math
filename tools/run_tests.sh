#!/usr/bin/env bash
# Menjalankan tests/test.html di Chrome headless dan mencetak hasilnya.
DIR="$(cd "$(dirname "$0")/.." && pwd -W 2>/dev/null || pwd)"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
OUT=$("$CHROME" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=5000 --dump-dom "file:///$DIR/tests/test.html" 2>/dev/null)
echo "$OUT" | sed -n '/<pre id="out">/,/<\/pre>/p' | sed 's/<[^>]*>//g'
echo "$OUT" | grep -q 'PASS [0-9]*/[0-9]*' && exit 0 || exit 1
