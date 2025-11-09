# Auto-fix script for Expo version mismatches
Write-Host "=== FIXING EXPO VERSION MISMATCHES ===" -ForegroundColor Yellow

Write-Host "`n1. Stopping any running processes..." -ForegroundColor Cyan
Get-Process | Where-Object {$_.ProcessName -like "*node*" -or $_.ProcessName -like "*expo*"} | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "`n2. Deleting cache and node_modules..." -ForegroundColor Cyan
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue

Write-Host "`n3. Clearing npm cache..." -ForegroundColor Cyan
npm cache clean --force

Write-Host "`n4. Installing packages with Expo fix..." -ForegroundColor Cyan
npx expo install --fix

Write-Host "`n5. Done! Now run: npm run start:clear" -ForegroundColor Green

