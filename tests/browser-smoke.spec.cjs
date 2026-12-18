const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const BASE = 'http://127.0.0.1:4173';
const PAGES = [
  { path: '/', lang: 'en', label: 'English homepage' },
  { path: '/es/', lang: 'es', label: 'Spanish homepage' },
  { path: '/fr/', lang: 'fr', label: 'French homepage' },
  { path: '/cv-maker.html', lang: 'en', label: 'English CV Maker' },
  { path: '/es/cv-maker.html', lang: 'es', label: 'Spanish CV Maker' },
  { path: '/fr/cv-maker.html', lang: 'fr', label: 'French CV Maker' }
];
const WIDTHS = [320, 375, 768, 1024, 1440];

async function openLocalPage(page, path) {
  const response = await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  expect(response, path + ' should return a response').not.toBeNull();
  expect(response.status(), path + ' HTTP status').toBe(200);
  await page.waitForLoadState('load');
  await page.locator('h1').first().waitFor({ state: 'visible' });
}

// These checks protect all GA4-enabled pages, including all three published languages.
test('every GA4-enabled HTML page loads the GA4 script only on production hosts', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const htmlFiles = [];

  function collectHtml(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) collectHtml(fullPath);
      else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(fullPath);
    }
  }

  collectHtml('.');
  const unguardedPages = [];
  const tagManagerLoaderPages = [];
  let ga4PageCount = 0;
  const externalLoader = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-W8KM3G3BYL"></script>';
  const productionHostGate = "hostname !== 'mytoolx.org' && hostname !== 'www.mytoolx.org'";

  for (const file of htmlFiles) {
    const source = fs.readFileSync(file, 'utf8');
    if (source.includes('googletagmanager.com/gtm.js')) tagManagerLoaderPages.push(file);
    if (!source.includes('G-W8KM3G3BYL')) continue;
    ga4PageCount += 1;
    if (source.includes(externalLoader) || !source.includes(productionHostGate)) unguardedPages.push(file);
  }

  expect(ga4PageCount, 'GA4-enabled HTML page inventory').toBeGreaterThan(0);
  expect(unguardedPages, 'GA4 must load only on the two production hostnames').toEqual([]);
  expect(tagManagerLoaderPages, 'no separate unguarded GTM container loader may bypass the GA4 hostname gate').toEqual([]);
});

test('GA4 loads on both production hostnames and remains disabled elsewhere', async () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const source = fs.readFileSync('index.html', 'utf8');
  const gateOffset = source.indexOf("hostname !== 'mytoolx.org'");
  expect(gateOffset, 'production hostname gate exists in homepage source').toBeGreaterThan(-1);
  const scriptStart = source.lastIndexOf('<script>', gateOffset);
  const scriptEnd = source.indexOf('</script>', gateOffset);
  expect(scriptStart, 'host-gated inline script start').toBeGreaterThan(-1);
  expect(scriptEnd, 'host-gated inline script end').toBeGreaterThan(scriptStart);
  const guardedScript = source.slice(scriptStart + '<script>'.length, scriptEnd);

  function simulateHost(hostname) {
    const appendedScripts = [];
    const window = { location: { hostname } };
    const document = {
      createElement: tagName => ({ tagName }),
      head: { appendChild: script => appendedScripts.push(script) }
    };
    vm.runInNewContext(guardedScript, { window, document, Date });
    return { window, appendedScripts };
  }

  for (const hostname of ['mytoolx.org', 'www.mytoolx.org']) {
    const result = simulateHost(hostname);
    expect(result.appendedScripts, hostname + ' should load one GA4 script').toHaveLength(1);
    expect(result.appendedScripts[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=G-W8KM3G3BYL');
    expect(result.appendedScripts[0].async).toBe(true);
    expect(result.window.dataLayer.map(command => [command[0], command[1]])).toEqual([
      ['js', expect.any(Date)],
      ['config', 'G-W8KM3G3BYL']
    ]);
  }

  for (const hostname of ['localhost', '127.0.0.1', 'preview.mytoolx.org']) {
    const result = simulateHost(hostname);
    expect(result.appendedScripts, hostname + ' must not load GA4').toHaveLength(0);
    expect(result.window.dataLayer, hostname + ' must not create a GA4 data layer').toBeUndefined();
  }
});

test('local development pages do not load the GA4 tag or send collection requests', async ({ page }) => {
  const analyticsRequests = [];
  page.on('request', request => {
    const url = request.url();
    if (
      url.includes('googletagmanager.com/gtag/js?id=G-W8KM3G3BYL') ||
      url.includes('google-analytics.com/g/collect') ||
      url.includes('analytics.google.com/g/collect')
    ) analyticsRequests.push(url);
  });

  for (const item of PAGES) {
    await openLocalPage(page, item.path);
    const configuredMeasurementIds = await page.evaluate(() => {
      return (window.dataLayer || [])
        .filter(command => command && command[0] === 'config')
        .map(command => command[1]);
    });
    expect(configuredMeasurementIds, item.path + ' must not configure GA4 on localhost').not.toContain('G-W8KM3G3BYL');
  }

  await page.waitForTimeout(300);
  expect(analyticsRequests, 'localhost must not load GA4 or send collection requests').toEqual([]);
});

test('all primary language and CV pages load with correct metadata and local assets', async ({ page }) => {
  for (const item of PAGES) {
    await openLocalPage(page, item.path);
    expect(await page.locator('html').getAttribute('lang'), item.label + ' lang').toBe(item.lang);
    expect(await page.title(), item.label + ' title').not.toBe('');
    expect(await page.locator('link[rel="canonical"]').count(), item.label + ' canonical').toBe(1);
    expect(await page.locator('link[rel="stylesheet"][href*="styles.css"]').count(), item.label + ' stylesheet').toBe(1);
    expect(await page.locator('link[rel="stylesheet"][href="/lang-switcher.css"]').count(), item.label + ' switcher CSS').toBe(1);
    expect(await page.locator('script[src="/lang-switcher.js"]').count(), item.label + ' switcher JS').toBe(1);
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.locator('footer')).toBeAttached();
    await expect(page.locator('#mtx-lang-switcher .mtx-lang-btn')).toBeVisible();
  }
});

test('language switcher exposes correct same-origin destinations on home and CV pages', async ({ page }) => {
  for (const path of ['/', '/es/', '/fr/', '/cv-maker.html', '/es/cv-maker.html', '/fr/cv-maker.html']) {
    await openLocalPage(page, path);
    await page.locator('#mtx-lang-switcher .mtx-lang-btn').click();
    const links = page.locator('#mtx-lang-switcher .mtx-lang-menu a');
    await expect(links).toHaveCount(3);
    const hrefs = await links.evaluateAll(nodes => Object.fromEntries(nodes.map(a => { const href = a.getAttribute('href'); const key = new URL(href).pathname.startsWith('/es/') || new URL(href).pathname === '/es/' ? 'Español' : new URL(href).pathname.startsWith('/fr/') || new URL(href).pathname === '/fr/' ? 'Français' : 'English'; return [key, href]; })));
    const pageName = path.split('/').pop();
    const suffix = pageName && pageName !== 'index.html' ? pageName : '';
    const expected = {
      English: BASE + (suffix ? '/' + suffix : '/'),
      Español: BASE + (suffix ? '/es/' + suffix : '/es/'),
      Français: BASE + (suffix ? '/fr/' + suffix : '/fr/')
    };
    for (const [language, url] of Object.entries(expected)) {
      expect(hrefs[language], path + ' ' + language + ' destination').toBe(url);
    }
  }
});

test('CV Maker fields update preview, repeatable sections add, and PDF control invokes print', async ({ page }) => {
  for (const path of ['/cv-maker.html', '/es/cv-maker.html', '/fr/cv-maker.html']) {
    await openLocalPage(page, path);
    await page.locator('#inpName').fill('MyToolX Browser Test');
    await expect(page.locator('#cvPreview')).toContainText('MyToolX Browser Test');
    const experienceButton = page.getByRole('button', { name: /add experience|añadir experiencia laboral|ajouter une expérience professionnelle/i });
    const experienceCountBefore = await page.locator('.exp-title').count();
    await experienceButton.click();
    await expect(page.locator('.exp-title')).toHaveCount(experienceCountBefore + 1);
    const educationButton = page.getByRole('button', { name: /add education|añadir formación académica|ajouter une formation/i });
    const educationCountBefore = await page.locator('.edu-degree').count();
    await educationButton.click();
    await expect(page.locator('.edu-degree')).toHaveCount(educationCountBefore + 1);

    await page.evaluate(() => { window.__mytoolxPrintCalled = false; window.print = () => { window.__mytoolxPrintCalled = true; }; });
    await page.locator('button[onclick="printCV()"]').last().click();
    expect(await page.evaluate(() => window.__mytoolxPrintCalled), path + ' PDF print handler').toBe(true);
    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf();
    expect(pdf.length, path + ' printable PDF output').toBeGreaterThan(1000);
    await page.emulateMedia({ media: 'screen' });
  }
});

test('primary pages have no horizontal overflow at common viewport widths', async ({ page }) => {
  for (const item of PAGES) {
    await openLocalPage(page, item.path);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(100);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
      }));
      expect(
        dimensions.content,
        item.path + ' horizontal overflow at ' + width + 'px (' + dimensions.content + ' > ' + dimensions.viewport + ')'
      ).toBeLessThanOrEqual(dimensions.viewport + 2);
    }
  }
});

test('primary pages have no uncaught JavaScript errors or failed local assets', async ({ page }) => {
  const runtimeErrors = [];
  const localFailures = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  page.on('requestfailed', request => {
    if (new URL(request.url()).origin === BASE) localFailures.push(request.url() + ' (' + request.failure()?.errorText + ')');
  });
  page.on('response', response => {
    if (new URL(response.url()).origin === BASE && response.status() >= 400) {
      localFailures.push(response.status() + ' ' + response.url());
    }
  });

  for (const item of PAGES) await openLocalPage(page, item.path);
  expect(runtimeErrors, 'uncaught browser JavaScript errors').toEqual([]);
  expect(localFailures, 'failed or missing local resources').toEqual([]);
});

test('theme toggle changes the active theme and preserves the choice after reload', async ({ page }) => {
  for (const item of PAGES) {
    await openLocalPage(page, item.path);
    const before = await page.locator('html').getAttribute('data-theme');
    await page.locator('#themeToggle').click();
    const after = await page.locator('html').getAttribute('data-theme');
    expect(after, item.path + ' theme should change').not.toBe(before);
    await page.reload({ waitUntil: 'load' });
    expect(await page.locator('html').getAttribute('data-theme'), item.path + ' theme should persist').toBe(after);
  }
  expect(true).toBe(true);
});

test('primary pages are scanned for WCAG 2.1 A and AA accessibility issues', async ({ page }) => {
  const allViolations = [];
  for (const item of PAGES) {
    await openLocalPage(page, item.path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const violations = results.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodeCount: v.nodes.length,
      nodes: v.nodes.slice(0, 5).map(n => ({ target: n.target, summary: n.failureSummary }))
    }));
    if (violations.length) allViolations.push({ path: item.path, violations });
    console.log('AXE_REPORT ' + JSON.stringify({ path: item.path, violations }));
  }
  expect(allViolations, 'WCAG 2.1 A/AA accessibility violations across primary pages').toEqual([]);
});

test('all Spanish page headings avoid the unwanted inverted opening question mark', async () => {
  const fs = require('node:fs');
  const files = fs.readdirSync('es').filter(file => file.endsWith('.html')).sort();
  expect(files.length, 'Spanish HTML page inventory').toBe(56);
  const flagged = [];
  for (const file of files) {
    const source = fs.readFileSync('es/' + file, 'utf8');
    const headings = [...source.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)];
    for (const heading of headings) {
      const text = heading[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').trim();
      if (text.startsWith('¿')) flagged.push(file + ': ' + text);
    }
  }
  expect(flagged, 'Spanish headings beginning with ¿').toEqual([]);
});

test('localized CV Maker structured data contains no known English feature remnants', async () => {
  const fs = require('node:fs');
  const knownEnglish = [
    'Built-in quick proofreading for grammar and spelling',
    'No sign-up required',
    'Two-column layout; ATS parsing may vary by platform'
  ];
  for (const file of ['es/cv-maker.html', 'fr/cv-maker.html']) {
    const source = fs.readFileSync(file, 'utf8');
    for (const phrase of knownEnglish) expect(source, file + ' residual phrase: ' + phrase).not.toContain(phrase);
  }
});


test('QR generator actions are disabled until content is ready in all languages', async ({ page }) => {
  for (const path of ['/qr-code-generator.html', '/es/qr-code-generator.html', '/fr/qr-code-generator.html']) {
    await openLocalPage(page, path);
    const downloadButton = page.locator('#downloadBtn');
    const shareButton = page.locator('#shareBtn');
    await expect(downloadButton, path + ' download disabled before content').toBeDisabled();
    await expect(shareButton, path + ' share disabled before content').toBeDisabled();

    await page.locator('#qrInput').fill('https://mytoolx.org/');
    await expect(downloadButton, path + ' download enabled after QR generation').toBeEnabled();
    await expect(shareButton, path + ' share enabled after QR generation').toBeEnabled();

    await page.locator('#qrInput').fill('');
    await expect(downloadButton, path + ' download disabled after clearing content').toBeDisabled();
    await expect(shareButton, path + ' share disabled after clearing content').toBeDisabled();
  }
});


test('Spanish Word Scramble and Loan EMI social metadata is localized and preserves primary SEO metadata', async ({ page }) => {
  const cases = [
    {
      path: '/es/word-scramble.html',
      title: 'Juego gratuito de palabras desordenadas online | MyToolX',
      description: 'Juega gratis a ordenar palabras mezcladas contra el reloj. Pon a prueba tu vocabulario, supera tu puntuación y desafíate.',
      socialTitle: 'Palabras desordenadas: juego de palabras de 60 segundos | MyToolX',
      socialDescription: 'Tienes 60 segundos para resolver tantas palabras desordenadas como puedas. Sin registro y compatible con cualquier móvil. Supera tu mejor puntuación y reta a un amigo.'
    },
    {
      path: '/es/loan-emi.html',
      title: 'Calculadora de cuotas de préstamos | MyToolX',
      description: 'Calcula cuotas mensuales, intereses y coste total de préstamos personales, de coche y vivienda.',
      socialTitle: 'Calculadora de cuotas de préstamos: pago mensual 🏦 | MyToolX',
      socialDescription: 'Calcula las cuotas mensuales, los intereses totales y el coste total de cualquier préstamo. Gratis y directamente en tu navegador.'
    }
  ];

  for (const item of cases) {
    await openLocalPage(page, item.path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(item.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', item.description);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', item.socialTitle);
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', item.socialTitle);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', item.socialDescription);
    await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', item.path.includes('word-scramble') 
      ? 'Resuelve tantas palabras desordenadas como puedas en 60 segundos. Sin registro y compatible con cualquier móvil.'
      : item.socialDescription);
    const social = await page.locator('meta[property^="og:"], meta[name^="twitter:"]').evaluateAll(nodes => nodes.map(node => node.content).join(' '));
    expect(social).not.toMatch(/You get 60 seconds|Solve as many scrambled words|Calculate monthly installments|Free Calculadora de cuotas/i);
  }
});

test('Spanish Math Sprint title stays within OpenSEO title-length guidance', async ({ page }) => {
  await openLocalPage(page, '/es/math-sprint.html');
  await expect(page).toHaveTitle('Juego de cálculo mental online | MyToolX');
  const title = await page.title();
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect([...title].length).toBeLessThanOrEqual(60);
  expect([...description].length).toBeLessThanOrEqual(160);
});

test('fee calculator keeps payment fees in USD and exposes currency only for contract calculations in all languages', async ({ page }) => {
  for (const prefix of ['', '/es', '/fr']) {
    await openLocalPage(page, prefix + '/fee-calculator.html');
    const currency = page.locator('#feeCurr');
    await expect(currency).toBeDisabled();
    await expect(currency).toHaveValue('$');
    await page.locator('#feeAmount').fill('100');
    await expect(page.locator('#outTotalFee')).toHaveText('$3.20');
    await page.locator('#tabContractBtn').click();
    await expect(currency).toBeEnabled();
    await page.locator('#tabFeeBtn').click();
    await expect(currency).toBeDisabled();
    await expect(currency).toHaveValue('$');
  }
});

test('Loan EMI and SIP calculations produce non-zero results in all three languages', async ({ page }) => {
  for (const prefix of ['', '/es', '/fr']) {
    await openLocalPage(page, prefix + '/loan-emi.html');
    await page.locator('#loanAmount').fill('100000');
    await page.locator('#loanRate').fill('8');
    await page.locator('#loanTenureType').selectOption('years');
    await page.locator('#loanTenureVal').fill('5');
    await expect(page.locator('#outEmi')).not.toHaveText(/0\.00/);
    await expect(page.locator('#outInterest')).not.toHaveText(/0\.00/);

    await openLocalPage(page, prefix + '/sip-calculator.html');
    await page.locator('#sipMonthly').fill('5000');
    await page.locator('#sipRate').fill('12');
    await page.locator('#sipYears').fill('10');
    await expect(page.locator('#outMaturity')).not.toHaveText(/0\.00/);
    await expect(page.locator('#outInvested')).not.toHaveText(/0\.00/);
  }
});

test('browser-only utilities process synthetic text, JSON, color and unit inputs', async ({ page }) => {
  await openLocalPage(page, '/json-formatter.html');
  await page.locator('#jsonInput').fill('{"name":"MyToolX","active":true}');
  await expect(page.locator('#jsonOutput')).toContainText('"name": "MyToolX"');

  await openLocalPage(page, '/password-generator.html');
  await page.locator('button[onclick="generatePass()"]').click();
  await expect.poll(() => page.locator('#passOutput').evaluate(el => el.textContent.trim().length)).toBe(16);

  await openLocalPage(page, '/unit-converter.html');
  await page.locator('#unitMode').selectOption('km_mi');
  await page.locator('#unitInput').fill('100');
  await expect(page.locator('#unitOutput')).toContainText('mi');
  await expect(page.locator('#unitOutput')).not.toHaveText('0.00');

  await openLocalPage(page, '/base64-tool.html');
  await page.locator('#b64Mode').selectOption('encode');
  await page.locator('#b64Input').fill('MyToolX');
  await expect(page.locator('#b64Output')).toHaveText('TXlUb29sWA==');

  await openLocalPage(page, '/text-suite.html');
  await page.locator('#suiteInput').fill('Hello world. This is MyToolX.');
  await expect(page.locator('#statWords')).toHaveText('5');

  await openLocalPage(page, '/color-converter.html');
  await page.locator('#colorInput').fill('#ff0000');
  await expect(page.locator('#hexOut')).toHaveText('#FF0000');
  await expect(page.locator('#rgbOut')).toHaveText('rgb(255, 0, 0)');
});

test('AI Prompts feedback modal remains single and interactive in all languages', async ({ page }) => {
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));

  for (const item of [
    { path: '/blog-ai-prompts.html', button: /Leave Feedback/ },
    { path: '/es/blog-ai-prompts.html', button: /Dejar comentarios/ },
    { path: '/fr/blog-ai-prompts.html', button: /Donner votre avis/ }
  ]) {
    await openLocalPage(page, item.path);
    await expect(page.locator('#feedbackModal')).toHaveCount(1);
    await expect(page.locator('#communityForm')).toHaveCount(1);
    await expect(page.locator('#commentText')).toHaveCount(1);
    await expect(page.locator('#starRatingContainer .star-click')).toHaveCount(5);

    await page.getByRole('button', { name: item.button }).click();
    await expect(page.locator('#feedbackModal')).toBeVisible();
    await expect(page.locator('#modalTitle')).toBeVisible();
    await page.locator('#starRatingContainer .star-click').nth(2).click();
    await expect(page.locator('#starRating')).toHaveValue('3');

    await page.locator('#feedbackModal .mtx-modal-close').click();
    await expect(page.locator('#feedbackModal')).toBeHidden();
  }

  expect(runtimeErrors, 'AI Prompts feedback modal runtime errors').toEqual([]);
});

test('Community review and suggestion modals work without submitting external data', async ({ page }) => {
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  await page.route('https://script.google.com/**', route => route.abort());

  await openLocalPage(page, '/community.html');
  await expect(page.locator('#feedbackModal')).toHaveCount(1);
  await expect(page.locator('#communityForm')).toHaveCount(1);

  await page.getByRole('button', { name: /Write a Review/ }).click();
  await expect(page.locator('#feedbackModal')).toBeVisible();
  await expect(page.locator('#formType')).toHaveValue('review');
  await expect(page.locator('#ratingGroup')).toBeVisible();
  await expect(page.locator('#suggestionCategoryGroup')).toBeHidden();
  await page.locator('#starRatingContainer .star-click').nth(1).click();
  await expect(page.locator('#starRating')).toHaveValue('2');

  await page.locator('#feedbackModal .mtx-modal-close').click();
  await expect(page.locator('#feedbackModal')).toBeHidden();

  await page.getByRole('button', { name: /Suggest an Idea/ }).click();
  await expect(page.locator('#feedbackModal')).toBeVisible();
  await expect(page.locator('#formType')).toHaveValue('suggestion');
  await expect(page.locator('#suggestionCategoryGroup')).toBeVisible();
  await expect(page.locator('#titleGroup')).toBeVisible();
  await expect(page.locator('#ratingGroup')).toBeHidden();

  await page.locator('#feedbackModal .mtx-modal-close').click();
  await expect(page.locator('#feedbackModal')).toBeHidden();
  expect(runtimeErrors, 'Community modal runtime errors').toEqual([]);
});


test('Premium Studio pages load in all languages with working enquiry destinations and language switching', async ({ page }) => {
  const pages = [
    { path: '/premium.html', lang: 'en' },
    { path: '/es/premium.html', lang: 'es' },
    { path: '/fr/premium.html', lang: 'fr' }
  ];

  for (const item of pages) {
    await openLocalPage(page, item.path);
    await expect(page.locator('html')).toHaveAttribute('lang', item.lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('#mtx-lang-switcher .mtx-lang-btn')).toBeVisible();

    const enquiryLinks = page.locator('a.ps-btn-amber[href^="mailto:mytoolx0@gmail.com"]');
    const destinations = await enquiryLinks.evaluateAll(nodes => nodes.map(node => {
      const url = new URL(node.href);
      return {
        recipient: url.pathname,
        subject: url.searchParams.get('subject') || '',
        body: url.searchParams.get('body') || ''
      };
    }).filter(item => /personalization|personalización|personnalisation/i.test(item.subject)));
    expect(destinations.length).toBeGreaterThan(20);
    for (const destination of destinations) {
      expect(destination.recipient).toBe('mytoolx0@gmail.com');
      expect(destination.subject.trim().length).toBeGreaterThan(5);
      expect(destination.body).toContain('mytoolx.org');
    }

    await page.locator('#mtx-lang-switcher .mtx-lang-btn').click();
    const languageLinks = page.locator('#mtx-lang-switcher .mtx-lang-menu a');
    await expect(languageLinks).toHaveCount(3);
    const hrefs = await languageLinks.evaluateAll(nodes => nodes.map(node => node.href));
    expect(hrefs).toContain(BASE + '/premium.html');
    expect(hrefs).toContain(BASE + '/es/premium.html');
    expect(hrefs).toContain(BASE + '/fr/premium.html');

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(100);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
      }));
      expect(dimensions.content, item.path + ' horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewport + 2);
    }

    const accessibility = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(accessibility.violations.map(v => ({ id: v.id, impact: v.impact })), item.path + ' WCAG 2.1 A/AA scan').toEqual([]);
  }
});

test('Premium feedback modal opens, switches form modes and retains no discontinued bundle choices', async ({ page }) => {
  for (const path of ['/premium.html', '/es/premium.html', '/fr/premium.html']) {
    await openLocalPage(page, path);
    await page.evaluate(() => window.openFeedbackModal('review'));
    await expect(page.locator('#feedbackModal')).toBeVisible();
    await expect(page.locator('#communityForm')).toBeVisible();
    await expect(page.locator('#targetPageId')).toHaveValue('premium');

    const options = await page.locator('#targetPageId option, #suggestionCategory option').allTextContents();
    expect(options.join(' ')).not.toMatch(/premium bundles|premium product ideas|paquetes premium|ideas de productos premium|packs premium|idées de produits premium/i);

    await page.locator('#formType').selectOption('suggestion');
    await expect(page.locator('#suggestionCategoryGroup')).toBeVisible();
    await page.locator('#formType').selectOption('review');
    await expect(page.locator('#targetPageGroup')).toBeVisible();

    const submitHandler = await page.locator('#communityForm').getAttribute('onsubmit');
    expect(submitHandler).toContain('submitCommunityFeedback');
    await page.evaluate(() => window.closeFeedbackModal());
    await expect(page.locator('#feedbackModal')).toBeHidden();
  }
});


test('Community and Premium feedback review and suggestion submissions use the expected payload without external transmission', async ({ page }) => {
  test.setTimeout(120000);
  const pages = [
    { path: '/community.html', lang: 'en' },
    { path: '/es/community.html', lang: 'es' },
    { path: '/fr/community.html', lang: 'fr' },
    { path: '/premium.html', lang: 'en' },
    { path: '/es/premium.html', lang: 'es' },
    { path: '/fr/premium.html', lang: 'fr' }
  ];

  await page.addInitScript(() => {
    window.__qaFeedbackRequests = [];
    window.fetch = async (url, options = {}) => {
      const method = (options.method || 'GET').toUpperCase();
      if (method === 'POST') {
        window.__qaFeedbackRequests.push({
          url: String(url),
          method,
          payload: JSON.parse(options.body || '{}')
        });
        return { ok: true, status: 200, json: async () => ({ status: 'success' }) };
      }
      const address = String(url);
      if (address.includes('getStats')) {
        return { ok: true, status: 200, json: async () => ({ status: 'success', stats: { totalReviews: 0, avgRating: 0, totalSuggestions: 0, toolsRated: 0, distribution: {} } }) };
      }
      if (address.includes('getApproved') || address.includes('getTopFeatures')) {
        return { ok: true, status: 200, json: async () => ({ status: 'success', data: [], totalPages: 1 }) };
      }
      return { ok: true, status: 200, json: async () => ({ status: 'success', data: [], stats: {} }) };
    };
    const nativeSetTimeout = window.setTimeout.bind(window);
    window.setTimeout = (callback, delay, ...args) => {
      if (delay === 3000) { window.__qaFeedbackClose = callback; return 1; }
      return nativeSetTimeout(callback, delay, ...args);
    };
  });

  for (const item of pages) {
    await openLocalPage(page, item.path);
    await page.evaluate(() => { window.__qaFeedbackRequests = []; });
    await page.evaluate(() => window.openFeedbackModal('review'));
    await page.locator('#commentText').fill('Browser QA review only. No real feedback is being sent.');
    await page.locator('#submitModalBtn').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#formSuccess')).toBeVisible();
    const reviewPayload = await page.evaluate(() => window.__qaFeedbackRequests[0]);
    expect(reviewPayload.method).toBe('POST');
    expect(reviewPayload.payload.formType).toBe('review');
    expect(reviewPayload.payload.language).toBe(item.lang);
    expect(reviewPayload.payload.commentText).toContain('Browser QA review');
    expect(reviewPayload.url).toContain('script.google.com');

    await page.evaluate(() => {
      if (typeof window.__qaFeedbackClose !== 'function') throw new Error('Feedback success timer was not scheduled');
      window.__qaFeedbackClose();
    });
    await page.evaluate(() => window.openFeedbackModal('suggestion'));
    await page.locator('#formType').selectOption('suggestion');
    await page.locator('#suggestionTitle').fill('Browser QA suggestion');
    await page.locator('#commentText').fill('Browser QA suggestion only. No real feedback is being sent.');
    await page.locator('#submitModalBtn').click();
    await expect(page.locator('#formSuccess')).toBeVisible();
    const suggestionPayload = await page.evaluate(() => window.__qaFeedbackRequests[1]);
    expect(suggestionPayload.method).toBe('POST');
    expect(suggestionPayload.payload.formType).toBe('suggestion');
    expect(suggestionPayload.payload.language).toBe(item.lang);
    expect(suggestionPayload.payload.suggestionTitle).toBe('Browser QA suggestion');
    expect(suggestionPayload.payload.commentText).toContain('Browser QA suggestion');
    expect(suggestionPayload.url).toContain('script.google.com');
    await page.evaluate(() => {
      if (typeof window.__qaFeedbackClose !== 'function') throw new Error('Suggestion success timer was not scheduled');
      window.__qaFeedbackClose();
    });
  }
});


test('theme, language switcher and feedback dialog controls work with keyboard input', async ({ page }) => {
  const pages = ['/community.html', '/es/community.html', '/fr/community.html'];
  for (const path of pages) {
    await openLocalPage(page, path);

    const themeBefore = await page.locator('html').getAttribute('data-theme');
    await page.locator('#themeToggle').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', themeBefore);

    await page.locator('#mtx-lang-switcher .mtx-lang-btn').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mtx-lang-switcher .mtx-lang-menu')).toBeVisible();

    await page.evaluate(() => window.openFeedbackModal('review'));
    await expect(page.locator('#feedbackModal')).toBeVisible();
    await page.locator('#feedbackModal .mtx-modal-close').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#feedbackModal')).toBeHidden();
  }
});
