#!/bin/sh
# Fail if the retired form host is committed again.
# The host name is split so this file does not contain it whole.
set -eu
cd "$(dirname "$0")/.."
host=$(printf '%s%s' 'form' 'submit')
hits=$(grep -R -n -i -F -I \
  --exclude-dir=.git \
  --exclude='*.png' \
  --exclude='*.webp' \
  --exclude='*.ico' \
  --exclude='*.jpg' \
  --exclude='*.jpeg' \
  --exclude='*.gif' \
  -e "$host" \
  . || true)
if [ -n "$hits" ]; then
  printf '%s\n' "$hits" >&2
  echo "Retired form host must not reappear." >&2
  exit 1
fi
