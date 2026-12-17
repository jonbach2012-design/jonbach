#!/usr/bin/env bash
# Kører hele testpakken mod den aktuelle checkout. Kræver: node, python3, Pillow, playwright-browser.
set -euo pipefail
cd "$(dirname "$0")"
REPO="$(cd .. && pwd)"
[ -d node_modules ] || npm install --no-audit --no-fund
mkdir -p .demo out
ln -sfn "$REPO/assets" .demo/assets; ln -sfn "$REPO/nav.js" .demo/nav.js; ln -sfn "$REPO/footer.js" .demo/footer.js
mkdir -p .demo/test-audio
python3 - <<'PY'
import wave,math,struct
w=wave.open('.demo/test-audio/test.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
w.writeframes(b''.join(struct.pack('<h',int(8000*math.sin(2*math.pi*440*i/8000))) for i in range(8000*20))); w.close()
PY
python3 "$REPO/tools/build-pages.py" --check
python3 "$REPO/tools/check-links.py"
python3 -m http.server 8123 --directory "$REPO" >/dev/null 2>&1 & S1=$!
python3 -m http.server 8124 --directory .demo >/dev/null 2>&1 & S2=$!
trap 'kill $S1 $S2 2>/dev/null' EXIT
sleep 1
node mkdemo.js
export NODE_PATH="$PWD/node_modules"
rc=0
for s in suite1 suite2 suite3 suite5 suite6; do echo "== $s"; node $s.js || rc=1; done
exit $rc
