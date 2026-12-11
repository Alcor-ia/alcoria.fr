#!/bin/sh
# lot.sh <plans...> : rend les plans donnés, deux à la fois
cd "$(dirname "$0")"
echo "$@" | tr ' ' '\n' | xargs -P 2 -I{} sh -c 'FILS=2 /opt/bl/bin/python v5.py {} apercu > out5/log{}.txt 2>&1 || echo "ECHEC {}"'
