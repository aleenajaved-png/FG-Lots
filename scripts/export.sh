#!/bin/sh
# Zips the project for handing over, without installed packages, build output or local settings.
set -e
cd "$(dirname "$0")/.."
name=$(basename "$PWD")
out="$name-export.zip"
rm -f "$out"
cd ..
zip -rqX "$name/$out" "$name" \
  -x "$name/node_modules/*" "$name/.next/*" "$name/.git/*" "$name/.env*.local" "$name/*-export.zip" "*.DS_Store" "$name/next-env.d.ts"
echo "Created $out ($(du -h "$name/$out" | cut -f1 | tr -d ' '))"
