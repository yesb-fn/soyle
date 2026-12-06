#!/usr/bin/env bash
# Copies the web app (with the ISSAI voices) into www/ so the Android app works fully offline.
set -euo pipefail
rm -rf www && mkdir -p www/voices
cp index.html grammar.js manifest.webmanifest icon-180.png icon-192.png icon-512.png www/
cp voices/*.json voices/*.mp3 www/voices/
echo "www ready: $(du -sh www | cut -f1)"
