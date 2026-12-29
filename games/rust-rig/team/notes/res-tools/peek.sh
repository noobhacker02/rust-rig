#!/bin/bash
# peek.sh owner/repo  -> blobless shallow clone into ext-res/<owner>__<repo>, prints size per folder and licence-like files. Nothing in it is run.
R=$1; D=/tmp/claude-0/s/931595994763/scratchpad/ext-res/$(echo "$R" | tr '/' '__' | sed 's#/#__#')
D=/tmp/claude-0/s/931595994763/scratchpad/ext-res/$(echo "$R" | sed 's#/#__#')
export GIT_TERMINAL_PROMPT=0 GIT_LFS_SKIP_SMUDGE=1
if [ ! -d "$D" ]; then
  timeout 170 git -c core.hooksPath=/dev/null clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/$R.git" "$D" 2>&1 | head -3
fi
[ -d "$D/.git" ] || { echo "NO REPO $R"; exit 1; }
cd / && git -C "$D" log -1 --format='%H %ad' --date=short
echo "files: $(git -C "$D" ls-tree -r HEAD --name-only | wc -l)"
echo "licence-like:"; git -C "$D" ls-tree -r HEAD --name-only | grep -i -E '(licen[sc]e|copying|credits|attribution|readme|notice)' | head -${2:-25}
echo "types:"; git -C "$D" ls-tree -r HEAD --name-only | sed -n 's/.*\.\([A-Za-z0-9]*\)$/\1/p' | tr 'A-Z' 'a-z' | sort | uniq -c | sort -rn | head -14 | tr '\n' ' '; echo
