# Seal & Sign - Neon PostgreSQL Setup Script (Windows PowerShell)
# Project: mute-dawn-03480800 | Organization: org-fragrant-moon-33905632

$ErrorActionPreference = "Stop"

$PROJECT_ID = "mute-dawn-03480800"
$ORG_ID     = "org-fragrant-moon-33905632"

Write-Host "Fetching Neon connection strings for project $PROJECT_ID (org $ORG_ID)..." -ForegroundColor Cyan
Write-Host "If prompted, complete Neon CLI login in your browser." -ForegroundColor Yellow

$pooled = (npx --yes neonctl connection-string --project-id $PROJECT_ID --org-id $ORG_ID --pooled).Trim()
$direct = (npx --yes neonctl connection-string --project-id $PROJECT_ID --org-id $ORG_ID).Trim()

if (-not $pooled -or -not $direct) {
  Write-Error "Could not retrieve Neon connection strings. Run 'npx neonctl auth' first and retry."
  exit 1
}

$envPath = Join-Path $PSScriptRoot "..\backend\.env"
$examplePath = Join-Path $PSScriptRoot "..\backend\.env.example"

if (-not (Test-Path $envPath)) {
  Copy-Item $examplePath $envPath
}

$content = Get-Content $envPath -Raw
$content = [regex]::Replace($content, '(?m)^DATABASE_URL=.*$', "DATABASE_URL=$pooled")
$content = [regex]::Replace($content, '(?m)^DIRECT_URL=.*$', "DIRECT_URL=$direct")
Set-Content -Path $envPath -Value $content -NoNewline

Write-Host "Updated backend/.env with pooled DATABASE_URL and direct DIRECT_URL." -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  cd backend && pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev"
