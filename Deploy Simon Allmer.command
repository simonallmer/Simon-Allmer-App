#!/bin/bash
# Double-click to publish the Simon Allmer app to https://simon-allmer.web.app
# 1. copies the latest full version of every World in from Antigravity
# 2. publishes the account rules and the app to the Firebase project simon-allmer
cd "$(dirname "$0")"
set -e
echo "── Simon Allmer · deploy"
# use an installed firebase if there is one, otherwise run it through npx (no install, no admin rights needed)
if command -v firebase >/dev/null 2>&1; then FB="firebase"; else FB="npx -y firebase-tools@latest"; fi
if ! $FB projects:list >/dev/null 2>&1; then
  echo "Signing in to Firebase (a browser window opens)…"
  $FB login
fi
echo "── Copying the Worlds"
./sync-worlds.sh
echo "── Publishing rules + app to simon-allmer"
$FB deploy --only firestore:rules,hosting --project simon-allmer
echo
echo "Done → https://simon-allmer.web.app"
read -n 1 -s -r -p "Press any key to close."
