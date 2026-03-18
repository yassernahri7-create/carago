const tagMatch = /<(\/?[a-zA-Z][a-zA-Z0-9.\-]*?)(\s[^>]*?)?(\/?)>/g;
const testStr = `
<span style={{
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '2px 8px', borderRadius: 20,
    background: car.count > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
    border: \`1px solid \${car.count > 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}\`,
    fontSize: '0.6rem', fontWeight: 800,
    color: car.count > 0 ? '#4ade80' : '#f87171',
    whiteSpace: 'nowrap'
}}>
    <span style={{
        width: 5, height: 5, borderRadius: '50%',
        background: car.count > 0 ? '#22c55e' : '#ef4444',
        boxShadow: \`0 0 6px \${car.count > 0 ? '#22c55e' : '#ef4444'}\`,
        animation: car.count > 0 ? 'pulse 2s infinite' : 'none'
    }} />
    {car.count > 0 ? t('fleet.stock') : t('fleet.outOfStock')}
</span>
`;

let match;
while ((match = tagMatch.exec(testStr)) !== null) {
    console.log(`Match: "${match[0]}" | Tag: "${match[1]}" | Self: ${match[3]==='/'}`);
}
