#!/bin/bash
# Every test that GitHub runs, two at a time, on one build. For the moment before something goes into main or into the game link.
#   bash test/all.sh            builds, runs, one line for each test in test/out/all.txt, ends with ALL GREEN or NOT ALL GREEN
#   NB=1 bash test/all.sh       takes the build that is there (test/out/game.html)
# The build must stay the same while it runs: work in a copy of the folder meanwhile.
cd "$(dirname "$0")/.." || exit 1
out=test/out/all.txt; mkdir -p test/out; : > "$out"
[ -n "$NB" ] || node build.mjs test/out/game.html || exit 1
sum=$(md5sum < test/out/game.html)
one(){ f=$(mktemp); s=$(date +%s); NB=1 timeout 900 bash -c "$1" > "$f" 2>&1; c=$?
 echo "$([ $c = 0 ] && echo GREEN || echo RED) | $(( $(date +%s)-s ))s | ${1#node test/} | $(grep -m4 FAIL "$f" | cut -c1-200 | tr '\n' ';')" >> "$2"; rm -f "$f"; }
export -f one
grep -oP 'run: \Knode test/.*' ../../.github/workflows/rust-rig.yml | sed 's/ && /\n/g' | grep '^node test/' | tr '\n' '\0' | xargs -0 -P 2 -I{} bash -c 'one "$1" "$2"' _ {} "$out"
[ "$sum" = "$(md5sum < test/out/game.html)" ] || echo "RED | the build changed while the tests ran" >> "$out"
if grep -q '^RED' "$out"; then echo "NOT ALL GREEN"; grep '^RED' "$out"; exit 1; fi
echo "ALL GREEN: $(grep -c '^GREEN' "$out") runs"
