#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R "$root/backend" "$tmp/backend"
cd "$tmp/backend"
mvn --batch-mode --no-transfer-progress -Dtest=RecipeApiTest,RecipeStorageFailureTest,RecipePersistenceTest,RecipeSecurityGateTest test
test -f target/surefire-reports/TEST-it.ricette.backend.RecipeApiTest.xml
test -f target/surefire-reports/TEST-it.ricette.backend.RecipeStorageFailureTest.xml
test -f target/surefire-reports/TEST-it.ricette.backend.RecipePersistenceTest.xml
test -f target/surefire-reports/TEST-it.ricette.backend.RecipeSecurityGateTest.xml
echo "BACKEND_RECIPES_TESTS_PASSED"
