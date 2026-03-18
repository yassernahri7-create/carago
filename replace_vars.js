const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'NourCoches.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Colors
content = content.replace(/#0055FF/g, 'var(--brand-primary)');
content = content.replace(/#0033A0/g, 'var(--brand-primary-dark)');
content = content.replace(/#4D88FF/g, 'var(--brand-secondary)');

// Brand Names
content = content.replace(/'سعدكوشيس' \? 'سعدكوشيس' \: 'Saadcoches'/g, "lang === 'ar' ? config.brandNameAr : config.brandName");
content = content.replace(/'سعدكوشيس' \: 'Saadcoches'/g, 'config.brandNameAr : config.brandName');
content = content.replace(/Luxury Car Rental - Tanger/g, '{config.brandTagline}');
content = content.replace(/alt=\"Saadcoches Logo\"/g, 'alt={`${config.brandName} Logo`}');
content = content.replace(/alt=\"Saadcoches\"/g, 'alt={config.brandName}');
content = content.replace(/'SAADCOCHES'/g, 'config.brandName.toUpperCase()');
content = content.replace(/'طنجة، المغرب' \: 'Tangier, Morocco'/g, 'config.city : config.city');

// Whatsapp messages
content = content.replace(/\`مرحباً سعدكوشيس! أود حجز سيارة. ما هي المواعيد المتاحة؟\`/g, '\`مرحباً ${config.brandNameAr}! أود حجز سيارة. ما هي المواعيد المتاحة؟\`');
content = content.replace(/\`Bonjour Saadcoches ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?\`/g, '\`Bonjour ${config.brandName} ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?\`');
content = content.replace(/\"مرحباً سعدكوشيس! أود حجز سيارة. ما هي المواعيد المتاحة؟\"/g, '\`مرحباً ${config.brandNameAr}! أود حجز سيارة. ما هي المواعيد المتاحة؟\`');
content = content.replace(/\"Bonjour Saadcoches ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?\"/g, '\`Bonjour ${config.brandName} ! Je souhaite réserver une voiture. Quelles sont vos disponibilités ?\`');


// Also translation strings
content = content.replace(/desc\: \'في سعدكوشيس، استمتع بأفضل السيارات بأفضل الأسعار\. جودة استثنائية وخدمة عملاء مصممة خصيصاً لراحتك أثناء إقامتك في طنجة\.\'/g, 
  "desc: \`في \${config.brandNameAr}، استمتع بأفضل السيارات بأفضل الأسعار. جودة استثنائية وخدمة عملاء مصممة خصيصاً لراحتك أثناء إقامتك في \${config.city.split(',')[0]}.\`");

content = content.replace(/desc\: \'في سعدكوشيس، نقدم لك مزيجاً متكاملاً من السيارات الاستثنائية، الأسعار التنافسية، وخدمة العملاء المبتكرة\. كل مركبة في أسطولنا تعكس التزامنا بأعلى معايير الجودة لضمان تجربة لا مثيل لها\.\'/g,
  "desc: \`في \${config.brandNameAr}، نقدم لك مزيجاً متكاملاً من السيارات الاستثنائية، الأسعار التنافسية، وخدمة العملاء المبتكرة. كل مركبة في أسطولنا تعكس التزامنا بأعلى معايير الجودة لضمان تجربة لا مثيل لها.\`");

content = content.replace(/about\: \'سعدكوشيس الرائدة في تأجير السيارات الفاخرة والاقتصادية في طنجة\. نلتزم بتقديم أفضل تجربة لعملائنا منذ عام 2019\.\'/g,
  "about: \`\${config.brandNameAr} الرائدة في تأجير السيارات الفاخرة والاقتصادية في \${config.city.split(',')[0]}. نلتزم بتقديم أفضل تجربة لعملائنا منذ عام 2019.\`");

content = content.replace(/desc\: \'Chez Saadcoches, profitez des meilleures voitures au meilleur prix\. Une qualité exceptionnelle et un service client sur-mesure pour votre séjour à Tanger\.\'/g,
  "desc: \`Chez \${config.brandName}, profitez des meilleures voitures au meilleur prix. Une qualité exceptionnelle et un service client sur-mesure pour votre séjour à \${config.city.split(',')[0]}.\`");

content = content.replace(/desc\: \'Chez Saadcoches, nous redéfinissons la location de voitures avec des véhicules d\\\'exception à des prix imbattables\. Notre service innovant et notre exigence de qualité supérieure vous garantissent une expérience mémorable\.\'/g,
  "desc: \`Chez \${config.brandName}, nous redéfinissons la location de voitures avec des véhicules d'exception à des prix imbattables. Notre service innovant et notre exigence de qualité supérieure vous garantissent une expérience mémorable.\`");

content = content.replace(/about\: \'Saadcoches, leader de la location de voitures à Tanger\. Engagement qualité et innovation depuis 2019\.\'/g,
  "about: \`\${config.brandName}, leader de la location de voitures à \${config.city.split(',')[0]}. Engagement qualité et innovation depuis 2019.\`");

content = content.replace(/whatsapp\: \"Bonjour Saadcoches !\\n\\nJe souhaite réserver \: \{car\}\\nNom \: \{name\}\\nTéléphone \: \{phone\}\\nDate de départ \: \{startDate\}\\nDate de retour \: \{endDate\}\\nDurée \: \{days\} jours\\nTotal \: \{price\} DH\\n\\nEn attente de confirmation\.\"/g,
  "whatsapp: \`Bonjour \${config.brandName} !\\n\\nJe souhaite réserver : {car}\\nNom : {name}\\nTéléphone : {phone}\\nDate de départ : {startDate}\\nDate de retour : {endDate}\\nDurée : {days} jours\\nTotal : {price} DH\\n\\nEn attente de confirmation.\`");


content = content.replace(/desc\: \'At Saadcoches, experience the best cars at the best rates\. Exceptional quality and tailored customer service for your stay in Tangier\.\'/g,
  "desc: \`At \${config.brandName}, experience the best cars at the best rates. Exceptional quality and tailored customer service for your stay in \${config.city.split(',')[0]}.\`");

content = content.replace(/desc\: \'At Saadcoches, we deliver outstanding cars at unbeatable prices, backed by innovative customer service and top-tier quality standards to ensure your journey is perfect\.\'/g,
  "desc: \`At \${config.brandName}, we deliver outstanding cars at unbeatable prices, backed by innovative customer service and top-tier quality standards to ensure your journey is perfect.\`");

content = content.replace(/about\: \'Saadcoches, the leading premium and economy car rental agency in Tangier\. Committed to excellence and innovation since 2019\.\'/g,
  "about: \`\${config.brandName}, the leading premium and economy car rental agency in \${config.city.split(',')[0]}. Committed to excellence and innovation since 2019.\`");

content = content.replace(/whatsapp\: \"Hello Saadcoches!\\n\\nI want to book\: \{car\}\\nFull name\: \{name\}\\nPhone\: \{phone\}\\nStart Date\: \{startDate\}\\nEnd Date\: \{endDate\}\\nDuration\: \{days\} days\\nTotal\: \{price\} DH\\n\\nWaiting for confirmation\.\"/g,
  "whatsapp: \`Hello \${config.brandName}!\\n\\nI want to book: {car}\\nFull name: {name}\\nPhone: {phone}\\nStart Date: {startDate}\\nEnd Date: {endDate}\\nDuration: {days} days\\nTotal: {price} DH\\n\\nWaiting for confirmation.\`");


fs.writeFileSync(filePath, content, 'utf8');
console.log('Replacements completed.');
