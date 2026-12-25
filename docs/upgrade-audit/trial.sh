#!/usr/bin/env bash
# Trial an upgrade in a throwaway copy of the last commit; your working tree is not changed.
# usage: PREP="<command run before npm ci>" bash docs/upgrade-audit/trial.sh out.txt <label> <pkg@version ...| update>
repo=$(git rev-parse --show-toplevel); out=$(realpath "$1"); name=$2; shift 2
d=$(mktemp -d)
git -C "$repo" archive HEAD | tar -x -C "$d"; cd "$d" || exit 1
{
  echo "# $name"; echo "packages: $*"
  if [ -n "$PREP" ]; then echo "prep: $PREP"; eval "$PREP" >p.log 2>&1; echo "prep exit: $?"; fi
  npm ci --no-audit --no-fund >/dev/null 2>&1
  if [ "$1" = update ]; then npm update --no-audit --no-fund >i.log 2>&1; else npm install "$@" --no-audit --no-fund >i.log 2>&1; fi; i=$?
  echo "install exit: $i"; grep -E 'ERESOLVE|peer |Could not resolve' i.log | head -8
  if [ $i = 0 ]; then
    npx tsc -b --force --pretty false >t.log 2>&1; echo "tsc exit: $?, errors: $(grep -c 'error TS' t.log)"; grep 'error TS' t.log | head -15 | cut -c1-200
    npx vite build >b.log 2>&1; echo "vite build exit: $?"; grep -E 'assets/index-.*[0-9]{3}\.[0-9]+ kB' b.log
    npx eslint . >l.log 2>&1; echo "eslint exit: $?  $(grep '✖' l.log)"; grep -vE '^\s*(at |$)' l.log | head -12
  fi
} | sed "s#$d/##g; s#$d#<trial>#g" >"$out"
cd /; rm -rf "$d"
