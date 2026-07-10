const https = require('https');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'cars');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const cars = {
    'Toyota': 'https://logo.clearbit.com/toyota.com',
    'Honda': 'https://logo.clearbit.com/honda.com',
    'BMW': 'https://logo.clearbit.com/bmw.com',
    'Mercedes': 'https://logo.clearbit.com/mercedes-benz.com',
    'Ford': 'https://logo.clearbit.com/ford.com',
    'Audi': 'https://logo.clearbit.com/audi.com'
};

Object.entries(cars).forEach(([name, url]) => {
    https.get(url, (res) => {
        if (res.statusCode === 200 || res.statusCode === 302) {
            let actualUrl = url;
            if (res.statusCode === 302) actualUrl = res.headers.location;
            
            https.get(actualUrl, (res2) => {
                const file = fs.createWriteStream(path.join(dir, `${name.toLowerCase()}.png`));
                res2.pipe(file);
                file.on('finish', () => {
                    file.close();
                    console.log(`Downloaded ${name} logo`);
                });
            });
        }
    }).on('error', (err) => {
        console.error(`Error downloading ${name}:`, err.message);
    });
});
