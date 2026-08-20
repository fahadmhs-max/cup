#!/bin/bash
# Capture an App Store screenshot from the iPhone 17 Pro Max simulator.
# Native resolution = 1320 x 2868 = exact App Store "6.9-inch display" spec (no resize).
#
# Usage:  ./capture.sh home            -> saves iphone-6.9/01-home.png
#         ./capture.sh restaurant      -> saves iphone-6.9/02-restaurant.png
#
# The number is auto-incremented and reflects the App Store display order.

set -euo pipefail

# iPhone 17 Pro Max UDID (6.9" -> 1320x2868). Change if you use a different sim.
UDID="B0AB54DE-F86D-4EF3-81BD-903D3D5B9911"
EXP_W=1320
EXP_H=2868

DIR="$(cd "$(dirname "$0")" && pwd)/iphone-6.9"
mkdir -p "$DIR"

NAME="${1:-screen}"
COUNT=$(find "$DIR" -maxdepth 1 -name '*.png' | wc -l | tr -d ' ')
NUM=$(printf "%02d" $((COUNT + 1)))
OUT="$DIR/${NUM}-${NAME}.png"

xcrun simctl io "$UDID" screenshot "$OUT" >/dev/null 2>&1

W=$(sips -g pixelWidth  "$OUT" | awk '/pixelWidth/{print $2}')
H=$(sips -g pixelHeight "$OUT" | awk '/pixelHeight/{print $2}')

if [ "$W" = "$EXP_W" ] && [ "$H" = "$EXP_H" ]; then
  echo "OK   $OUT  (${W}x${H}) — App Store 6.9\" ready ✅"
else
  echo "WARN $OUT is ${W}x${H}, expected ${EXP_W}x${EXP_H}."
  echo "     -> Make sure the app is running on 'iPhone 17 Pro Max', not another sim."
fi
