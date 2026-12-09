#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
mkdir -p "$ROOT_DIR/extension/shared" "$ROOT_DIR/extension/assets"

cp "$ROOT_DIR/shared/tax-math.js" "$ROOT_DIR/extension/shared/tax-math.js"
cp "$ROOT_DIR/shared/dad-data.js" "$ROOT_DIR/extension/shared/dad-data.js"
cp "$ROOT_DIR/shared/dad-ai.js" "$ROOT_DIR/extension/shared/dad-ai.js"
cp "$ROOT_DIR/shared/dad-widget.js" "$ROOT_DIR/extension/shared/dad-widget.js"
cp "$ROOT_DIR/shared/dad-widget.css" "$ROOT_DIR/extension/shared/dad-widget.css"
cp "$ROOT_DIR/assets/dad-avatar.png" "$ROOT_DIR/extension/assets/dad-avatar.png"

echo "Synced shared/ and assets/dad-avatar.png into extension/."
