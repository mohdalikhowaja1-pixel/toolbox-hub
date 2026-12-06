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
    await page.locator('button[onclick="printCV()"][aria-label*="PDF"]').last().click();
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
    console.log('AXE_REPORT ' + JSON.stringify({ path: item.path, violations }));
    expect(violations, item.path + ' WCAG 2.1 A/AA accessibility violations').toEqual([]);
  }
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

test('localized CV Maker social and structured-data URLs match each page canonical', async () => {
  const fs = require('node:fs');
  for (const [file, lang] of [
    ['cv-maker.html', 'en'],
    ['es/cv-maker.html', 'es'],
    ['fr/cv-maker.html', 'fr']
  ]) {
    const source = fs.readFileSync(file, 'utf8');
    const canonical = 'https://mytoolx.org/' + (lang === 'en' ? '' : lang + '/') + 'cv-maker.html';
    expect(source, file + ' canonical URL').toContain('<link rel="canonical" href="' + canonical + '">');
    expect(source, file + ' Open Graph URL').toContain('<meta property="og:url" content="' + canonical + '">');
    expect(source, file + ' Twitter URL').toContain('<meta name="twitter:url" content="' + canonical + '">');

    const jsonLd = [...source.matchAll(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/g)]
      .map(match => JSON.parse(match[1]));
    const application = jsonLd.find(item => item['@type'] === 'WebApplication');
    const breadcrumbs = jsonLd.find(item => item['@type'] === 'BreadcrumbList');
    expect(application, file + ' WebApplication schema').toBeDefined();
    expect(application.url, file + ' WebApplication URL').toBe(canonical);
    expect(breadcrumbs, file + ' BreadcrumbList schema').toBeDefined();
    const currentPage = breadcrumbs.itemListElement[breadcrumbs.itemListElement.length - 1];
    expect(currentPage.item, file + ' current breadcrumb URL').toBe(canonical);
  }
});
