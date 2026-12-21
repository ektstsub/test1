#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R "$root/backend" "$tmp/backend"
cd "$tmp/backend"
mvn --batch-mode --no-transfer-progress -Dtest=AuthenticationIntegrationTest,AdminConfigurationTest,RecipeSecurityGateTest test
test -f target/surefire-reports/TEST-it.ricette.backend.AuthenticationIntegrationTest.xml
test -f target/surefire-reports/TEST-it.ricette.backend.AdminConfigurationTest.xml
test -f target/surefire-reports/TEST-it.ricette.backend.RecipeSecurityGateTest.xml
echo "BACKEND_SECURITY_TESTS_PASSED"
