#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R "$root/frontend" "$tmp/frontend"
cd "$tmp/frontend"
npm run build
npm test -- --watch=false --include='**/admin-panel.spec.ts'
echo "FRONTEND_ADMIN_TESTS_PASSED"
