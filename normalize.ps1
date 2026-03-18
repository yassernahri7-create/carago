$files = Get-ChildItem -Path src -Filter *.tsx -Recurse
foreach ($f in $files) {
    Write-Host "Normalizing $($f.FullName)..."
    $c = Get-Content -Path $f.FullName
    $c | Set-Content -Path $f.FullName -Encoding UTF8
}
