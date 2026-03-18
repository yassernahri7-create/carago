$content = Get-Content src/NourCoches.tsx
$fixed = foreach ($line in $content) {
    if ($line -match '\?\.en\);') {
        $line -replace '\?\.en\);.*', '?.en);'
    } else {
        $line
    }
}
$fixed | Set-Content src/NourCoches.tsx -Encoding UTF8
