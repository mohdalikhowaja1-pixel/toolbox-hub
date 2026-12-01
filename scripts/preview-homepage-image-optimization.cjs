'use strict';

const fs = require('node:fs');
const path = require('node:path');
const sharp = require(process.env.SHARP_MODULE_PATH || 'sharp');

const root = process.cwd();
const outputDir = path.join(root, 'image-optimization-preview');
const assets = [
  'cv-bundle-cover.webp',
  'excel-bundle-cover.webp',
  'freelancer-kit-thumbnail.webp',
  'ai-vault-cover.webp'
];
const widths = [480, 768];

function bytes(file) {
  return fs.statSync(file).size;
}

async function main() {
  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(outputDir, { recursive: true });

  const report = {
    generatedAt: new Date().toISOString(),
    branchPurpose: 'Development-only preview. Original files are read-only and are never overwritten.',
    encoding: { format: 'webp', quality: 94, effort: 6, smartSubsample: true },
    targetWidths: widths,
    assets: []
  };

  for (const name of assets) {
    const input = path.join(root, name);
    if (!fs.existsSync(input)) throw new Error('Missing source image: ' + name);

    const source = await sharp(input, { failOn: 'error' }).metadata();
    if (!source.width || !source.height) throw new Error('Could not read image dimensions: ' + name);

    const entry = {
      source: name,
      sourceBytes: bytes(input),
      sourceFormatDetectedFromBinary: source.format,
      sourceDimensions: { width: source.width, height: source.height },
      sourceSignatureHex: fs.readFileSync(input).subarray(0, 12).toString('hex'),
      derivatives: []
    };

    for (const width of widths) {
      if (width >= source.width) continue;
      const outputName = name.replace(/\\.webp$/i, '') + '-' + width + '.webp';
      const output = path.join(outputDir, outputName);
      await sharp(input, { failOn: 'error' })
        .rotate()
        .resize({ width, withoutEnlargement: true, fit: 'inside' })
        .webp({ quality: 94, effort: 6, smartSubsample: true })
        .toFile(output);
      const result = await sharp(output).metadata();
      entry.derivatives.push({
        file: outputName,
        bytes: bytes(output),
        dimensions: { width: result.width, height: result.height },
        format: result.format,
        reductionPercent: Number((100 * (1 - bytes(output) / bytes(input))).toFixed(2))
      });
    }

    report.assets.push(entry);
  }

  const sourceTotal = report.assets.reduce((sum, item) => sum + item.sourceBytes, 0);
  const derivativeTotal = report.assets.reduce((sum, item) =>
    sum + item.derivatives.reduce((subtotal, derivative) => subtotal + derivative.bytes, 0), 0);
  report.summary = {
    originalTotalBytes: sourceTotal,
    allDerivativeVariantsTotalBytes: derivativeTotal,
    note: 'Derivative total includes both responsive widths. Compare one appropriate width per rendered image; do not add both variants to one page transfer.'
  };

  fs.writeFileSync(path.join(outputDir, 'optimization-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
