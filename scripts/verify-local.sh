#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Refuse nonlocal integration tests in this helper. It creates test data.
export TEST_BASE_URL=http://localhost:4000
mkdir -p .local-logs
curl --fail --silent --show-error "$TEST_BASE_URL/api/health"; echo
npm run test:api 2>&1 | tee .local-logs/api-test.log
printf '\nLocal API integration test passed. This does not verify live AI or browser UI.\n'
