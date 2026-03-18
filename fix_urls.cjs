const fs = require('fs');

function fixFile(file, isFleet) {
    let text = fs.readFileSync(file, 'utf8');
    
    // 1. Fixing the deep linking useEffect to handle setDetailsCar instead of setBookingCar
    if (isFleet) {
        text = text.replace(
            `                    setBookingCar(car);`,
            `                    setDetailsCar(car);`
        );

        // 2. Fix syncCarUrl
        text = text.replace(
            `window.history.pushState(null, '', '/');`,
            `window.history.pushState(null, '', '/fleet');`
        );

        // 3. adding syncCarUrl to setDetailsCar(bCar);
        text = text.replace(
            `                                                        setDetailsCar(bCar);\n                                                    }}`,
            `                                                        setDetailsCar(bCar);\n                                                        syncCarUrl(bCar);\n                                                    }}`
        );

        // 4. Modal close triggers
        text = text.replace(
            `}} onClick={() => setDetailsCar(null)}>`,
            `}} onClick={() => { setDetailsCar(null); syncCarUrl(null); }}>`
        );

        text = text.replace(
            `<button onClick={() => setDetailsCar(null)} style={{`,
            `<button onClick={() => { setDetailsCar(null); syncCarUrl(null); }} style={{`
        );
        
        text = text.replace(
            `<div style={{ width: '100%', height: 260, borderRadius: 16, overflow: 'hidden', background: '#0a0a0a', cursor: 'pointer' }} onClick={() => { openGallery(detailsCar, 0); setDetailsCar(null); }}>`,
            `<div style={{ width: '100%', height: 260, borderRadius: 16, overflow: 'hidden', background: '#0a0a0a', cursor: 'pointer' }} onClick={() => { openGallery(detailsCar, 0); setDetailsCar(null); syncCarUrl(null); }}>`
        );

        text = text.replace(
            `<button onClick={() => { openGallery(detailsCar, 0); setDetailsCar(null); }} style={{ width: '100%', marginTop: '1rem', background: '#222', color: '#fff', border: 'none', padding: '0.7rem', borderRadius: 8, cursor: 'pointer' }}>📷 {lang === 'ar' ? 'عرض الصور' : 'Voir Photos'}</button>`,
            `<button onClick={() => { openGallery(detailsCar, 0); setDetailsCar(null); syncCarUrl(null); }} style={{ width: '100%', marginTop: '1rem', background: '#222', color: '#fff', border: 'none', padding: '0.7rem', borderRadius: 8, cursor: 'pointer' }}>📷 {lang === 'ar' ? 'عرض الصور' : 'Voir Photos'}</button>`
        );

        // Gallery close
        text = text.replace(
            `}} onClick={() => setGalleryCar(null)}>`,
            `}} onClick={() => { setGalleryCar(null); syncCarUrl(null); }}>`
        );
        
        text = text.replace(
            `<button onClick={() => setGalleryCar(null)} style={{`,
            `<button onClick={() => { setGalleryCar(null); syncCarUrl(null); }} style={{`
        );

        // DetailsCar to BookingCar
        text = text.replace(
            `onClick={() => {\n                                                    setBookingCar(detailsCar);\n                                                    setDetailsCar(null);\n                                                }}`,
            `onClick={() => {\n                                                    setBookingCar(detailsCar);\n                                                    setDetailsCar(null);\n                                                    // we don't clear url for booking because it's still the same car\n                                                }}`
        );
    } else {
        // NourCoches.tsx
        // 1. syncCarUrl on setBookingCar
        text = text.replace(
            `                    setBookingCar(car);\n                }\n            }`,
            `                    setBookingCar(car);\n                    syncCarUrl(car);\n                }\n            }`
        );
        
        // Let's add syncCarUrl where setBookingCar is set normally
        // setBookingCar({ name: t('booking.generic'), ... }) - doesn't have slug, handled.
        
        // Fleet card
        text = text.replace(
            `                                                    setBookingCar(car);\n                                                }}`,
            `                                                    setBookingCar(car);\n                                                    syncCarUrl(car);\n                                                }}`
        );

        // Gallery
        text = text.replace(
            `}} onClick={() => setGalleryCar(null)}>`,
            `}} onClick={() => { setGalleryCar(null); syncCarUrl(null); }}>`
        );
        
        text = text.replace(
            `<button onClick={() => setGalleryCar(null)} style={{`,
            `<button onClick={() => { setGalleryCar(null); syncCarUrl(null); }} style={{`
        );
        
        // Close booking car
        text = text.replace(
            `                                        setBookingCar(null);`,
            `                                        setBookingCar(null);\n                                        syncCarUrl(null);`
        );
    }

    fs.writeFileSync(file, text, 'utf8');
}

fixFile('src/FleetPage.tsx', true);
fixFile('src/NourCoches.tsx', false);
console.log('Fixed URLs');
