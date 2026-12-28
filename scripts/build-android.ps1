param([ValidateSet('Debug', 'Release')][string]$Variant = 'Debug')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
Push-Location $projectRoot
try {
    if (Test-Path "$env:USERPROFILE/.jdks/jbr-21.0.11/bin/java.exe") {
        $env:JAVA_HOME = "$env:USERPROFILE/.jdks/jbr-21.0.11"
    }
    npm run typecheck
    if ($LASTEXITCODE -ne 0) { throw 'Falha na verificação TypeScript.' }
    npm run android:sync
    if ($LASTEXITCODE -ne 0) { throw 'Falha na preparação Android.' }
    Push-Location android
    try {
        if ($Variant -eq 'Release') { ./gradlew.bat :app:assembleRelease :app:bundleRelease --console=plain }
        else { ./gradlew.bat :app:assembleDebug --console=plain }
        if ($LASTEXITCODE -ne 0) { throw 'Falha na compilação Android.' }
    } finally { Pop-Location }
    New-Item -ItemType Directory -Force artifacts | Out-Null
    if ($Variant -eq 'Release') {
        Copy-Item android/app/build/outputs/apk/release/app-release.apk artifacts/Master-Blend-Burger.apk
        Copy-Item android/app/build/outputs/bundle/release/app-release.aab artifacts/Master-Blend-Burger.aab
    } else {
        Copy-Item android/app/build/outputs/apk/debug/app-debug.apk artifacts/Master-Blend-Burger-debug.apk
    }
} finally { Pop-Location }
