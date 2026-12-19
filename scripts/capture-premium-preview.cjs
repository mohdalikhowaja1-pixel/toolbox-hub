const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const output = path.join(process.cwd(), 'premium-preview');
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const pages = [
    { path: '/premium.html', name: 'premium-en' },
    { path: '/es/premium.html', name: 'premium-es' },
    { path: '/fr/premium.html', name: 'premium-fr' }
  ];
  try {
    for (const viewport of [
      { width: 1440, height: 1000, suffix: 'desktop' },
      { width: 390, height: 844, suffix: 'mobile' }
    ]) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
      for (const item of pages) {
        const response = await page.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
        if (!response || !response.ok()) throw new Error(item.path + ' returned ' + (response && response.status()));
        await page.screenshot({ path: path.join(output, item.name + '-' + viewport.suffix + '.png'), fullPage: true });
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log('Captured six Premium preview screenshots (EN/ES/FR, desktop/mobile).');
})().catch(error => { console.error(error); process.exit(1); });
