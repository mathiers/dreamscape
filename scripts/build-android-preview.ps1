$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
npx eas-cli build --platform android --profile preview
exit $LASTEXITCODE
