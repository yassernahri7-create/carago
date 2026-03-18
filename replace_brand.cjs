const fs = require('fs');
const path = require('path');

const tsxFiles = [
    path.join(__dirname, 'src', 'NourCoches.tsx'),
    path.join(__dirname, 'src', 'Admin.tsx'),
    path.join(__dirname, 'src', 'Blog.tsx')
];

tsxFiles.forEach(file => {
    if (!fs.existsSync(file)) return;
    
    let content = fs.readFileSync(file, 'utf8');

    // Make sure we import config if not already imported
    if (!content.includes('import { config } from')) {
        content = content.replace(/(import .* from 'react';?)/, "$1\nimport { config } from './config';");
    }

    // Replace Saadcoches in strings
    // Convert single-quoted strings containing Saadcoches to template literals
    content = content.replace(/'([^']*)Saadcoches([^']*)'/g, "`$1${config.brandName}$2`");
    content = content.replace(/"([^"]*)Saadcoches([^"]*)"/g, "`$1${config.brandName}$2`");
    
    // Replace Arabic brand name
    content = content.replace(/'([^']*)سعدكوشيس([^']*)'/g, "`$1${config.brandNameAr}$2`");
    content = content.replace(/"([^"]*)سعدكوشيس([^"]*)"/g, "`$1${config.brandNameAr}$2`");

    // Replace JSX text Saadcoches
    content = content.replace(/>Saadcoches</g, ">{config.brandName}<");
    content = content.replace(/>سعدكوشيس</g, ">{config.brandNameAr}<");
    
    // Replace lang === 'ar' ? 'سعدكوشيس' : 'Saadcoches' pattern
    content = content.replace(/lang === 'ar' \? 'سعدكوشيس' : 'Saadcoches'/g, "lang === 'ar' ? config.brandNameAr : config.brandName");
    content = content.replace(/lang === 'ar' \? `سعدكوشيس` : `Saadcoches`/g, "lang === 'ar' ? config.brandNameAr : config.brandName");
    content = content.replace(/lang === 'ar' \? '\$\{config.brandNameAr\}' : '\$\{config.brandName\}'/g, "lang === 'ar' ? config.brandNameAr : config.brandName");

    // Tagline replacements
    content = content.replace(/'Luxury Car Rental - Tanger'/g, "config.brandTagline");
    content = content.replace(/Luxury Car Rental - Tanger/g, "{config.brandTagline}");
    content = content.replace(/>\{config.brandTagline\}</g, ">{config.brandTagline}<"); // cleanup

    // Admin.tsx has a specific title replacement needed
    content = content.replace(/Saadcoches Admin/g, "${config.brandName} Admin");
    
    // Fix colors inside component styles
    content = content.replace(/color: '#0055FF'/g, "color: 'var(--brand-primary)'");
    content = content.replace(/background: '#0055FF'/g, "background: 'var(--brand-primary)'");

    fs.writeFileSync(file, content);
    console.log(`Updated ${path.basename(file)}`);
});
