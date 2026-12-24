#!/usr/bin/env bash
# Everything that must pass before a merge.
cd "$(dirname "$0")/.."; f=0; run(){ echo "== $*"; "$@" > /tmp/mc-check.$$ 2>&1 && tail -1 /tmp/mc-check.$$ || { f=1; grep -E 'FAIL|ERROR|Error:' /tmp/mc-check.$$ | head -20; echo '-- last lines:'; tail -15 /tmp/mc-check.$$; echo "^^ FAILED"; }; }
[ -x node_modules/.bin/vite ] || { echo "Dev tools are not installed here. Run ./tools/setup.sh first."; exit 1; }
[ "$(git branch --show-current)" = main ] || [ "$GITHUB_REF" = refs/heads/main ] && run node tools/build.mjs --check
run npm test; run npm run test:e2e
run node tools/validate-data.mjs; run node tools/validate-story.mjs; run node tools/validate-bonds.mjs; run node tools/validate-pantheon.mjs; run node tools/check-levels.mjs; run node tools/check-upgrades.mjs; run node tools/audio-e2e.mjs --rates 48000
run node tools/shot.mjs "dist/max-cooking.html?bot=1" /tmp/mc-check.$$.png --wait 3000; rm -f /tmp/mc-check.$$*; [ $f = 0 ] && echo "ALL PASS" || echo "FAILURES"; exit $f
