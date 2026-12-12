#!/usr/bin/env bash
# One-time dev setup for the Linux container (the game itself needs nothing). Safe to re-run.
set -e
command -v chromium >/dev/null && command -v node >/dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq chromium nodejs npm fonts-noto-color-emoji; }
D="$HOME/.cache/max-cooking/pw"; mkdir -p "$D"
[ -d "$D/node_modules/playwright-core" ] || (cd "$D" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i playwright-core)
echo "setup ok"
