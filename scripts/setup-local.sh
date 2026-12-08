#!/usr/bin/env bash
# Interactive local setup. Secrets are entered locally, not printed or logged.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v node >/dev/null && command -v npm >/dev/null || { echo 'Install Node.js 22 LTS from https://nodejs.org/en/download first.'; exit 1; }
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); if(major<22 || (major===22 && minor<13)) { console.error("Node 22.13 or newer is required"); process.exit(1); }'
if [ ! -f .env ]; then
  echo 'Enter the DIRECT connection string for your DEVELOPMENT PostgreSQL database.'
  read -r -s -p 'DATABASE_URL (hidden): ' db; echo
  if [[ "$db" != postgresql://* && "$db" != postgres://* ]]; then echo 'Invalid PostgreSQL URL; no .env created.'; exit 1; fi
  read -r -s -p 'ANTHROPIC_API_KEY (hidden; Enter to skip AI for now): ' ai; echo
  jwt="$(node -e 'console.log(require("node:crypto").randomBytes(48).toString("hex"))')"
  (umask 077; printf 'DATABASE_URL="%s"\nJWT_SECRET=%s\nANTHROPIC_API_KEY="%s"\nANTHROPIC_MODEL=claude-opus-5-5\nPORT=4000\nNODE_ENV=development\n' "$db" "$jwt" "$ai" > .env)
  unset db ai jwt
else
  echo 'Existing .env kept unchanged. Verify it points to your DEVELOPMENT database.'
fi
node -e 'require("node:fs").mkdirSync(".local-logs",{recursive:true})'
run() { local name="$1"; shift; echo "==> $*"; "$@" 2>&1 | tee ".local-logs/$name.log"; }
run install npm install
run prisma-generate npm run db:generate
run migrate npm run db:deploy
run unit npm test
run build npm run build
printf '\nSetup commands completed. Inspect .local-logs locally; redact before sharing.\n'
printf 'Starting application. Open http://localhost:5173 and keep this terminal open.\n'
npm run dev
