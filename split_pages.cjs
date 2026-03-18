const fs = require('fs');

const SECTIONS = [
  'HERO', 'FLEET', 'CARS FOR SALE', 'WHY US', 'SERVICES', 
  'REVIEWS', 'PROCESS', 'FAQ', 'CTA BAND', 'LATEST BLOG POSTS', 
  'CONTACT + MAP', 'FOOTER', 'FLOATING SOCIAL BUTTONS', 
  'PROMO MODAL', 'CATALOG / GALLERY MODAL', 'BOOKING MODAL', 
  'CAR FOR SALE DETAIL MODAL', 'CSS KEYFRAMES & FONTS'
];

function processFile(filePath, keepSections, newName = null) {
  let content = fs.readFileSync(filePath, 'utf-8');
  
  if (newName) {
    let startIdx = content.indexOf('export default function NourCoches');
    if (startIdx !== -1) {
        let endIdx = content.indexOf('{', startIdx);
        let orig = content.substring(startIdx, endIdx);
        content = content.replace(orig, 'export default function ' + newName + '({ carSlug }: { carSlug?: string }) ');
    }
  }

  let result = '';
  
  // Keep everything before the first section (HERO)
  const firstSectionIdx = content.indexOf('{/* ═══════════════════ HERO ═══════════════════ */}');
  if (firstSectionIdx !== -1) {
      result += content.substring(0, firstSectionIdx);
  } else {
      console.log('HERO not found in ' + filePath);
      return;
  }

  // Go through all sections and keep the ones we want
  for (let i = 0; i < SECTIONS.length; i++) {
    const sectionName = SECTIONS[i];
    const marker = '{/* ═══════════════════ ' + sectionName + ' ═══════════════════ */}';
    
    // Find where THIS section starts
    const startIdx = content.indexOf(marker);
    if (startIdx === -1) continue;
    
    // Find where the NEXT section starts (or end of file)
    let endIdx = -1;
    for (let j = i + 1; j < SECTIONS.length; j++) {
        const nextMarker = '{/* ═══════════════════ ' + SECTIONS[j] + ' ═══════════════════ */}';
        const nextIdx = content.indexOf(nextMarker);
        if (nextIdx !== -1) {
            endIdx = nextIdx;
            break;
        }
    }
    
    if (endIdx === -1) {
        endIdx = content.lastIndexOf('</div >');
        if (endIdx === -1) endIdx = content.length;
    }
    
    if (keepSections.includes(sectionName)) {
        result += content.substring(startIdx, endIdx);
    }
  }

  // Add the closing braces
  result += '\\n</div >\\n    );\\n}\\n';

  fs.writeFileSync(filePath, result);
  console.log('✅ Processed ' + filePath);
}

processFile('src/FleetPage.tsx', [
  'FLEET', 'CARS FOR SALE', 'FOOTER', 'FLOATING SOCIAL BUTTONS', 
  'PROMO MODAL', 'CATALOG / GALLERY MODAL', 'BOOKING MODAL', 
  'CAR FOR SALE DETAIL MODAL', 'CSS KEYFRAMES & FONTS'
], 'FleetPage');

processFile('src/ContactPage.tsx', [
  'CONTACT + MAP', 'FOOTER', 'FLOATING SOCIAL BUTTONS', 
  'CSS KEYFRAMES & FONTS'
], 'ContactPage');

processFile('src/NourCoches.tsx', [
  'HERO', 'WHY US', 'SERVICES', 'REVIEWS', 'PROCESS', 'FAQ', 
  'CTA BAND', 'LATEST BLOG POSTS', 'FOOTER', 'FLOATING SOCIAL BUTTONS', 
  'PROMO MODAL', 'BOOKING MODAL', 'CSS KEYFRAMES & FONTS' 
]);
