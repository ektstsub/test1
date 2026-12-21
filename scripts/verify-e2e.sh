#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R "$root/backend" "$tmp/backend"
cp -R "$root/frontend" "$tmp/frontend"
rm -rf "$tmp/frontend/node_modules" "$tmp/frontend/.angular" "$tmp/frontend/test-results" "$tmp/frontend/playwright-report"
cd "$tmp/backend"
mvn --batch-mode --no-transfer-progress -DskipTests package
cd "$tmp/frontend"
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npx playwright test --reporter=list
echo "E2E_TESTS_PASSED"
