#!/usr/bin/env bash
# Seal & Sign - Neon PostgreSQL Setup Script (macOS / Linux)
# Project: mute-dawn-03480800 | Organization: org-fragrant-moon-33905632

set -euo pipefail

PROJECT_ID="mute-dawn-03480800"
ORG_ID="org-fragrant-moon-33905632"

echo "Fetching Neon connection strings for project $PROJECT_ID (org $ORG_ID)..."
POOLED=$(npx --yes neonctl connection-string --project-id "$PROJECT_ID" --org-id "$ORG_ID" --pooled | tr -d '\r\n')
DIRECT=$(npx --yes neonctl connection-string --project-id "$PROJECT_ID" --org-id "$ORG_ID" | tr -d '\r\n')

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$SCRIPT_DIR/../backend/.env"
EXAMPLE_FILE="$SCRIPT_DIR/../backend/.env.example"

if [ ! -f "$ENV_FILE" ]; then
  cp "$EXAMPLE_FILE" "$ENV_FILE"
fi

node -e "
const fs = require('fs');
let c = fs.readFileSync(process.argv[1], 'utf8');
c = c.replace(/^DATABASE_URL=.*$/m, 'DATABASE_URL=' + process.argv[2]);
c = c.replace(/^DIRECT_URL=.*$/m, 'DIRECT_URL=' + process.argv[3]);
fs.writeFileSync(process.argv[1], c);
" "$ENV_FILE" "$POOLED" "$DIRECT"

echo "Updated backend/.env successfully."
echo "Next steps: cd backend && pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev"
