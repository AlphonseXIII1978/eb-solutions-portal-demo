#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/employee-portal-ai"

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is not installed."
  exit 1
fi

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies..."
  npm install
fi

echo ""
echo "Starting EB Solutions Employee Portal..."
echo "Open in Chrome: http://127.0.0.1:5173/"
echo "Press Ctrl+C to stop."
echo ""

npm run start
