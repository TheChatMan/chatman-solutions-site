#!/bin/sh
# Fail if a retired form host is committed again.
# Each host name is split so this file does not contain it whole.
set -eu
cd "$(dirname "$0")/.."
old=$(printf '%s%s' 'form' 'submit')
newer=$(printf '%s%s' 'form' 'spree')
hits=$(grep -R -n -i -F -I \
  --exclude-dir=.git \
  --exclude='*.png' \
  --exclude='*.webp' \
  --exclude='*.ico' \
  --exclude='*.jpg' \
  --exclude='*.jpeg' \
  --exclude='*.gif' \
  -e "$old" \
  -e "$newer" \
  . || true)
if [ -n "$hits" ]; then
  printf '%s\n' "$hits" >&2
  echo "Retired form host must not reappear." >&2
  exit 1
fi
