$content = Get-Content src/NourCoches.tsx
$fixed = $content | ForEach-Object {
    $_ -replace '\?\.en\);e\?\.en === car\.name.*', '?.en);'
}
$fixed | Set-Content src/NourCoches.tsx -Encoding UTF8
