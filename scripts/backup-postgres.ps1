# Backs up the Postgres database (pg_dump, custom format) and prunes old dumps.
#
# Usage:
#   .\scripts\backup-postgres.ps1
#   .\scripts\backup-postgres.ps1 -Keep 30 -OutDir D:\backups
#
# Uses pg_dump when it is on PATH; otherwise dumps through the running
# action-crm-postgres Docker container. Restore with:
#   pg_restore --clean --if-exists -d <database> <file.dump>
param(
  [string]$DatabaseUrl = ($env:DATABASE_URL ?? "postgres://postgres:postgres@localhost:55432/action_crm"),
  [string]$OutDir = (Join-Path $PSScriptRoot "..\backups"),
  [int]$Keep = 14
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = Join-Path $OutDir "action_crm-$stamp.dump"

$pgDump = Get-Command pg_dump -ErrorAction SilentlyContinue
if ($pgDump) {
  & pg_dump --format=custom --no-owner --dbname=$DatabaseUrl --file=$file
  if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE" }
} else {
  $docker = Get-Command docker -ErrorAction SilentlyContinue
  if (-not $docker) { throw "Neither pg_dump nor docker is available." }
  $container = "action-crm-postgres"
  $running = (docker ps --filter "name=$container" --format "{{.Names}}")
  if (-not $running) { throw "pg_dump is not installed and container '$container' is not running." }
  docker exec $container pg_dump -U postgres -d action_crm -Fc -f /tmp/backup.dump
  if ($LASTEXITCODE -ne 0) { throw "docker pg_dump failed with exit code $LASTEXITCODE" }
  docker cp "${container}:/tmp/backup.dump" $file
  if ($LASTEXITCODE -ne 0) { throw "docker cp failed with exit code $LASTEXITCODE" }
  docker exec $container rm -f /tmp/backup.dump | Out-Null
}

$sizeMb = [math]::Round((Get-Item $file).Length / 1MB, 2)
Write-Output "backup written: $file ($sizeMb MB)"

$old = Get-ChildItem $OutDir -Filter "action_crm-*.dump" | Sort-Object LastWriteTime -Descending | Select-Object -Skip $Keep
foreach ($item in $old) {
  Remove-Item $item.FullName -Force
  Write-Output "pruned: $($item.Name)"
}
