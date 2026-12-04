#!/bin/bash
# Usage: tools/lh.sh <url> <name> [desktop]   → lh/<name>.json + summary
CP=$(ls -d ~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/* | sort -r | head -1)
PRESET=""; [ "$3" = "desktop" ] && PRESET="--preset=desktop"
mkdir -p lh
CHROME_PATH="$CP" npx -y lighthouse@12 "$1" --quiet $PRESET --chrome-flags="--headless=new" --output=json --output=html --output-path="lh/$2" >/dev/null 2>&1
python3 - "$2" <<'PY'
import json,sys
d=json.load(open(f'lh/{sys.argv[1]}.report.json'))
print(sys.argv[1], {k:round(v['score']*100) for k,v in d['categories'].items()}, '| LCP', d['audits']['largest-contentful-paint']['displayValue'], '| TBT', d['audits']['total-blocking-time']['displayValue'], '| CLS', d['audits']['cumulative-layout-shift']['displayValue'], '| FCP', d['audits']['first-contentful-paint']['displayValue'])
for k,a in d['audits'].items():
  if a.get('score') is not None and a['score']<0.9 and a.get('scoreDisplayMode') in ('binary','numeric','metricSavings'): print('  -',k,a.get('displayValue',''))
PY
