#!/bin/bash
# Every test that GitHub runs, two at a time, on one build. For the moment before something goes into main or into the game link.
#   bash test/all.sh            builds, runs, one line for each test in test/out/all.txt, ends with ALL GREEN or NOT ALL GREEN
#   NB=1 bash test/all.sh       takes the build that is there (test/out/game.html)
#   bash test/all.sh camp       only the runs that begin with "camp", once more on the same build. Their lines are replaced
# The build must stay the same while it runs: work in a copy of the folder meanwhile.
cd "$(dirname "$0")/.." || exit 1
out=test/out/all.txt; mkdir -p test/out
[ -n "$NB$1" ] || node build.mjs test/out/game.html || exit 1
sum=$(md5sum < test/out/game.html | cut -c1-32)
if [ -n "$1" ]; then
 [ "$(head -1 "$out")" = "build $sum" ] || { echo "the last full run was on another build: run them all"; exit 1; }
 k=$(mktemp); grep -v "s | $1" "$out" > "$k"; mv "$k" "$out"
else echo "build $sum" > "$out"; fi
one(){ f=$(mktemp); s=$(date +%s); NB=1 timeout 900 bash -c "$1" > "$f" 2>&1; c=$?
 # a run that was stopped leaves tests behind that go on: they must not write into the list of the next one (30 Dec: 56 results for 54 tests)
 [ "$(head -1 "$2")" = "build $3" ] || { rm -f "$f"; return 0; }
 echo "$([ $c = 0 ] && echo GREEN || echo RED) | $(( $(date +%s)-s ))s | ${1#node test/} | $(grep -m4 FAIL "$f" | cut -c1-200 | tr '\n' ';')" >> "$2"
 # what a red run said stays, or nobody can look into it later
 [ $c = 0 ] || cp "$f" "test/out/red-$(echo "${1#node test/}" | tr -c 'a-zA-Z0-9\n' '-').txt"; rm -f "$f"; }
export -f one
grep -oP 'run: \Knode test/.*' ../../.github/workflows/rust-rig.yml | sed 's/ && /\n/g' | grep "^node test/$1" | tr '\n' '\0' | xargs -0 -P 2 -I{} bash -c 'one "$1" "$2" "$3"' _ {} "$out" "$sum"
[ "$sum" = "$(md5sum < test/out/game.html | cut -c1-32)" ] || echo "RED | the build changed while the tests ran" >> "$out"
if grep -q '^RED' "$out"; then echo "NOT ALL GREEN"; grep '^RED' "$out"; exit 1; fi
echo "ALL GREEN: $(grep -c '^GREEN' "$out") runs"
