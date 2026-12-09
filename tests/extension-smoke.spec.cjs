const { test, expect, chromium } = require('@playwright/test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const extensionPath = path.resolve('chrome-extensions/mytoolx-qr');

test('MyToolX QR extension generates and scans QR images locally', async () => {
  test.setTimeout(90000);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mytoolx-qr-chrome-'));
  let context;
  try {
    context = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      args: [
        '--no-sandbox',
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`
      ]
    });

    let worker = context.serviceWorkers()[0];
    if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 20000 });
    const extensionId = new URL(worker.url()).host;
    const page = await context.newPage();
    const externalRequests = [];
    page.on('request', request => { const protocol = new URL(request.url()).protocol; if (protocol === 'http:' || protocol === 'https:') externalRequests.push(request.url()); });
    page.on('console', message => console.log('EXTENSION_CONSOLE', message.type(), message.text()));
    page.on('pageerror', error => console.log('EXTENSION_PAGE_ERROR', error.message));
    await page.goto(`chrome-extension://${extensionId}/popup.html`);

    const appBox = await page.locator('.app').boundingBox();
    expect(appBox.width).toBe(380);
    expect(appBox.height).toBe(500);
    expect(await page.locator('html').evaluate(el => el.scrollHeight)).toBeLessThanOrEqual(500);
    expect(await page.locator('body').evaluate(el => el.scrollHeight)).toBeLessThanOrEqual(500);
    const input = page.locator('#qrText');
    await input.fill('https://mytoolx.org/qr-code-generator.html?test=extension');
    const preview = page.locator('#qrPreview img');
    await expect(preview).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#downloadQr')).toBeEnabled();

    fs.mkdirSync('store-assets', { recursive: true });
    await page.screenshot({ path: 'store-assets/mytoolx-qr-popup-capture.png', clip: { x: 0, y: 0, width: 380, height: 500 } });

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#downloadQr').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('mytoolx-qr-code.png');
    const imagePath = await download.path();
    expect(fs.statSync(imagePath).size).toBeGreaterThan(100);

    await page.locator('#scanTab').click();
    await expect(page.locator('#scanPanel')).toBeVisible();
    await expect(page.locator('#dropZone')).toBeVisible();
    await page.locator('#imageFile').setInputFiles({ name: 'mytoolx-qr-code.png', mimeType: 'image/png', buffer: fs.readFileSync(imagePath) });
    await expect(page.locator('#scanStatus')).not.toContainText('Scanning image', { timeout: 15000 });
    console.log('QR_SCAN_STATUS', await page.locator('#scanStatus').textContent());
    await expect(page.locator('#decodedText')).toHaveValue(
      'https://mytoolx.org/qr-code-generator.html?test=extension',
      { timeout: 15000 }
    );
    await expect(page.locator('#openDecoded')).toBeVisible();
    await expect(page.locator('#scanStatus')).toContainText('decoded successfully');
    expect(context.pages()).toHaveLength(2); // The extension must not auto-open the decoded URL.
    expect(externalRequests).toEqual([]); // All QR work and libraries stay local.

    const unicodeText = 'MyToolX QR — café — مرحبا — 🚀';
    await page.locator('#generateTab').click();
    await input.fill(unicodeText);
    await expect(preview).toBeVisible();
    const unicodeDownloadPromise = page.waitForEvent('download');
    await page.locator('#downloadQr').click();
    const unicodeDownload = await unicodeDownloadPromise;
    const unicodeImagePath = await unicodeDownload.path();
    await page.locator('#scanTab').click();
    await page.locator('#imageFile').setInputFiles({ name: 'mytoolx-qr-unicode.png', mimeType: 'image/png', buffer: fs.readFileSync(unicodeImagePath) });
    await expect(page.locator('#decodedText')).toHaveValue(unicodeText, { timeout: 15000 });

    await page.locator('#generateTab').click();
    await page.locator('#qrColor').evaluate((element) => {
      element.value = '#b42318';
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.locator('#colorSwatch')).toHaveCSS('background-color', 'rgb(180, 35, 24)');
    await expect(page.locator('#qrPreview img')).toBeVisible();
    await page.locator('#clearText').click();
    await expect(input).toHaveValue('');
    await expect(page.locator('#downloadQr')).toBeDisabled();
  } finally {
    if (context) await context.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
});
