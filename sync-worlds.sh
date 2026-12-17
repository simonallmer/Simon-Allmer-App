#!/bin/bash
# Copies the full (not demo) build of every World from its own project folder into public/worlds/.
# Keep developing each game where it lives; run this before testing or deploying the app.
#   ./sync-worlds.sh                 # all worlds
#   ./sync-worlds.sh seven-wonders   # just one
# Only the files a world needs to run are copied: demos, archives, design files, marketing and git stay behind.
set -e
cd "$(dirname "$0")"
SRC="${SA_SOURCE:-../Antigravity/Simon Allmer App}"
DEST="public/worlds"
[ -d "$SRC" ] || { echo "Source not found: $SRC  (set SA_SOURCE=/path/to/Simon Allmer App)"; exit 1; }
mkdir -p "$DEST"

COMMON=(--exclude '.git' --exclude '.gitignore' --exclude '.claude' --exclude '.DS_Store' --exclude '.nojekyll'
        --exclude '.vscode' --exclude '*.md' --exclude '*.command' --exclude '*.sh' --exclude '*.py'
        --exclude '*Demo*' --exclude '*demo*' --exclude 'Archive' --exclude 'archive')

sync() {  # id, source folder, extra excludes...
  local id="$1" from="$SRC/$2"; shift 2
  [ -n "$ONLY" ] && [ "$ONLY" != "$id" ] && return 0
  echo "→ $id"
  rsync -a --delete "${COMMON[@]}" "$@" "$from/" "$DEST/$id/"
}
ONLY="$1"

sync seven-wonders "Allmer Games/Seven Wonders" \
  --exclude 'instagram' --exclude 'marketing' --exclude 'rules' --exclude 'titles' --exclude 'test-rules.mjs'

sync futory "Allmer Games/Futory Cards" \
  --exclude 'FUTORY_PLAN.*' --exclude 'Typeface'

# Casino Camino is bundled into one file by its own build.py (run ./deploy.sh or python3 build.py there first)
if [ -z "$ONLY" ] || [ "$ONLY" = casino-camino ]; then
  echo "→ casino-camino"; mkdir -p "$DEST/casino-camino"
  rsync -a "$SRC/Allmer Games/Casino Camino/index.html" "$DEST/casino-camino/index.html"
fi

sync believe "Allmer Games/Believe" \
  --exclude 'Believe Box' --exclude 'Believe Legacy V1' --exclude 'Believe Translations' --exclude 'Believe Symbols' \
  --exclude 'Physical Reference V2' --exclude 'Simon Allmer Logo' --exclude 'GT-Sectra' --exclude 'Azonix.otf' --exclude 'tools'

sync crosslink "Allmer Games/Crosslink" --exclude 'Crosslink Design Documents' --exclude 'tools' --exclude 'cursors-src'

sync elements "Allmer Games/Elements" --exclude 'Rules'

sync chronicle "Allmer Journals/Chronicle" --exclude '_source' --exclude 'tools'

sync cosmographia "Allmer Journals/Cosmographia" \
  --exclude 'Cosmographia Database' --exclude 'Logo' --exclude 'compass_rose.png' --exclude 'continents_map.png' \
  --exclude 'cosmograph_illustration*.png'

du -sh "$DEST"/* | sed 's/^/   /'
