C=http://127.0.0.1:${PORT:-8931}
E(){ curl -s -m 580 $C/eval --data-binary "$1"; }
S(){ curl -s -m 580 "$C/shot?f=$1" >/dev/null; echo "shot $1"; }
