const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

async function main() {
  const input = path.resolve('store-assets/mytoolx-qr-popup-capture.png');
  const output = path.resolve('store-assets/mytoolx-qr-store-screenshot-1.png');
  if (!fs.existsSync(input)) throw new Error('Real popup screenshot was not captured by the browser test.');

  const popup = await sharp(input)
    .resize({ width: 500, height: 720, fit: 'contain', background: '#ffffff' })
    .png()
    .toBuffer();

  const background = Buffer.from(`<svg width="1280" height="800" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f7f8ff"/>
        <stop offset="1" stop-color="#eef2ff"/>
      </linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#4f46e5"/>
        <stop offset="1" stop-color="#6366f1"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#bg)"/>
    <circle cx="1120" cy="90" r="210" fill="#6366f1" opacity=".07"/>
    <circle cx="80" cy="760" r="250" fill="#10b981" opacity=".06"/>
    <rect x="78" y="92" width="58" height="8" rx="4" fill="url(#accent)"/>
    <text x="78" y="170" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#4f46e5">MYTOOLX</text>
    <text x="78" y="270" font-family="Arial, sans-serif" font-size="54" font-weight="700" fill="#172033">Create &amp; scan</text>
    <text x="78" y="332" font-family="Arial, sans-serif" font-size="54" font-weight="700" fill="#172033">QR codes</text>
    <text x="78" y="390" font-family="Arial, sans-serif" font-size="25" fill="#536078">Right in your browser.</text>
    <text x="78" y="485" font-family="Arial, sans-serif" font-size="21" fill="#344054">Generate QR codes from text or links.</text>
    <text x="78" y="525" font-family="Arial, sans-serif" font-size="21" fill="#344054">Scan an image and copy the result.</text>
    <text x="78" y="565" font-family="Arial, sans-serif" font-size="21" fill="#344054">Your content stays on your device.</text>
    <rect x="78" y="635" width="300" height="58" rx="14" fill="#4f46e5"/>
    <text x="108" y="672" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff">Free • Private • Local</text>
  </svg>`);

  await sharp(background)
    .composite([{ input: popup, left: 700, top: 40 }])
    .png()
    .toFile(output);

  const metadata = await sharp(output).metadata();
  if (metadata.width !== 1280 || metadata.height !== 800) {
    throw new Error('Chrome Web Store screenshot must be 1280 × 800.');
  }
  console.log('Created', output, metadata.width + 'x' + metadata.height);
}

main().catch(error => { console.error(error); process.exit(1); });
