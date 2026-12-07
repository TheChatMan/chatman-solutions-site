#!/bin/sh
# Fail if a retired Google booking id is committed again.
# The ids are split so this file does not contain either one whole.
set -eu
cd "$(dirname "$0")/.."
old_call=$(printf '%s%s' 'UEFJMVky' 'GpmaKuzX7')
old_half=$(printf '%s%s' 'Ge2s1sw4fZCL6' 'ZB9A')
hits=$(grep -R -n -F -I \
  --exclude-dir=.git \
  --exclude='*.png' \
  --exclude='*.webp' \
  --exclude='*.ico' \
  --exclude='*.jpg' \
  --exclude='*.jpeg' \
  --exclude='*.gif' \
  -e "$old_call" \
  -e "$old_half" \
  . || true)
if [ -n "$hits" ]; then
  printf '%s\n' "$hits" >&2
  echo "Retired booking ids must not reappear." >&2
  exit 1
fi
