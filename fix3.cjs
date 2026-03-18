const fs = require('fs');
let text = fs.readFileSync('src/NourCoches.tsx', 'utf8');

// Also fix the double comma issue
text = text.replace(/,\s*,/g, ',');

fs.writeFileSync('src/NourCoches.tsx', text, 'utf8');

// Try building directly to see if it works
const cp=require('child_process'); 
try { 
    cp.execSync('npm run build', {stdio: 'pipe'}); 
    console.log('✅ BUILD SUCCESS'); 
} catch(e) { 
    console.log('❌ BUILD FAILED'); 
    require('fs').writeFileSync('build_result_error.log', e.stderr ? e.stderr.toString() : e.stdout.toString(), 'utf8'); 
}
