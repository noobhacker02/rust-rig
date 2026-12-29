#!/bin/bash
# Saves one step and sends it to GitHub. Stops at the first thing that is wrong, so nothing goes out half.
#   bash tools/ship.sh message.txt         to the work branch
#   bash tools/ship.sh message.txt main    to the work branch and to main: only when every test was green on exactly this build
# (Twice something went out that should not have: tests that were red, and a push after a commit that the key scanner had stopped.)
set -euo pipefail
cd "$(dirname "$0")/.."
msg=$(realpath "$1"); to=${2:-}; branch=claude/intelligent-curie-gffrrs; out=test/out/all.txt
stop(){ echo "STOPPED, nothing was sent: $*"; exit 1; }
[ -s "$msg" ] || stop "no message"
if [ "$to" = main ]; then
 node build.mjs > /dev/null
 cmp -s index.html test/out/game.html || stop "index.html is not the build that was tested"
 [ "$(head -1 "$out")" = "build $(md5sum < index.html | cut -c1-32)" ] || stop "the tests ran on another build"
 ! grep -q '^RED' "$out" || stop "a test is red: $(grep -m1 '^RED' "$out")"
 n=$(grep -c '^GREEN' "$out"); all=$(grep -oP 'run: \Knode test/.*' ../../.github/workflows/rust-rig.yml | sed 's/ && /\n/g' | grep -c '^node test/')
 [ "$n" = "$all" ] || stop "$n of $all tests ran"
 echo "$n of $all tests green on this build"
fi
git add -A ../..
git diff --cached --quiet || git commit -q -F "$msg" || stop "the commit did not go through"
[ -z "$(git status --porcelain)" ] || stop "something is not saved"
git fetch -q origin main
git merge-base --is-ancestor origin/main HEAD || stop "main has something new: merge it first"
if [ "$to" = main ]; then git push -q origin HEAD:main HEAD:"$branch"; else git push -q origin HEAD:"$branch"; fi
git fetch -q origin main "$branch"
[ "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$branch")" ] || stop "the branch on GitHub is not what is here"
echo "sent $(git log --oneline -1) to $branch${to:+ and $to}"
