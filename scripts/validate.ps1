$ErrorActionPreference = "Stop"
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npx expo-doctor
exit $LASTEXITCODE
