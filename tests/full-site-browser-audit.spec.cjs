const fs = require('node:fs');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const BASE = 'http://127.0.0.1:4173';
const LIVE = 'https://mytoolx.org';
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const PATHS = [...sitemap.matchAll(/<loc>https:\/\/mytoolx\.org([^<]*)<\/loc>/g)].map(m => m[1]).sort();

function languageOf(path) {
  if (path === '/es/' || path.startsWith('/es/')) return 'es';
  if (path === '/fr/' || path.startsWith('/fr/')) return 'fr';
  return 'en';
}
function localizedPath(path, language) {
  const relative = languageOf(path) === 'en' ? path : path.replace(/^\/(?:es|fr)(?=\/)/, '');
  if (language === 'en') return relative || '/';
  return relative === '/' ? '/' + language + '/' : '/' + language + relative;
}

test('complete sitemap browser audit: all 162 pages, responsive layouts, accessibility and safe interactions', async ({ browser }) => {
  test.setTimeout(35 * 60 * 1000);
  const counts = { en: 0, es: 0, fr: 0 };
  const pageFailures = [], runtimeErrors = [], localResourceFailures = [], consoleErrors = [], expectedBlockedConsoleErrors = [];
  const overflowFailures = [], accessibilityFailures = [], actionFailures = [], actionNotFound = [], feedbackFailures = [];
  let actionsTested = 0;
  let feedbackFormsTested = 0;
  const actionsTestedByLanguage = { en: 0, es: 0, fr: 0 };
  expect(PATHS.length, 'published sitemap URL count').toBe(162);
  for (const path of PATHS) counts[languageOf(path)]++;
  expect(counts).toEqual({ en: 54, es: 54, fr: 54 });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  // Public static assets may load. External APIs and form submissions are blocked.
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === BASE) return route.continue();
    if (url.hostname === 'script.google.com') {
      const action = url.searchParams.get('action');
      const payload = request.method() === 'POST'
        ? { status: 'success' }
        : action === 'getStats'
          ? { status: 'success', stats: { totalReviews: 0, avgRating: 0, totalSuggestions: 0, toolsRated: 0, distribution: {} } }
          : { status: 'success', data: [], totalPages: 1 };
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'Content-Type' },
        body: JSON.stringify(payload)
      });
    }
    const staticAsset = ['script', 'stylesheet', 'font', 'image'].includes(request.resourceType());
    if (staticAsset && ['GET', 'HEAD'].includes(request.method())) return route.continue();
    return route.abort();
  });
  let activePath = '';
  page.on('pageerror', error => runtimeErrors.push({ path: activePath, error: error.message }));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    const location = message.location().url || '';
    const detail = { path: activePath, text: message.text(), location };
    if (/failed to fetch|networkerror|network error|net::err_failed/i.test(detail.text)) {
      expectedBlockedConsoleErrors.push(detail);
    } else if (!location || location.startsWith(BASE)) {
      consoleErrors.push(detail);
    }
  });
  page.on('response', response => {
    if (response.url().startsWith(BASE) && response.status() >= 400) localResourceFailures.push({ path: activePath, status: response.status(), url: response.url() });
  });
  page.on('requestfailed', request => {
    if (request.url().startsWith(BASE)) localResourceFailures.push({ path: activePath, url: request.url(), error: request.failure()?.errorText });
  });
  page.on('dialog', dialog => dialog.dismiss().catch(() => {}));

  for (const path of PATHS) {
    activePath = path;
    try {
      const response = await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 20000 });
      if (!response || response.status() !== 200) {
        pageFailures.push({ path, issue: 'Page did not return HTTP 200', status: response?.status() ?? null });
        continue;
      }
      const meta = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        title: document.title.trim(),
        description: document.querySelector('meta[name="description"]')?.content?.trim() || '',
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        h1Count: document.querySelectorAll('h1').length,
        alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(a => ({ lang: a.hreflang, href: a.href }))
      }));
      const lang = languageOf(path);
      if (meta.lang !== lang) pageFailures.push({ path, issue: 'Incorrect html lang', actual: meta.lang });
      if (!meta.title) pageFailures.push({ path, issue: 'Missing title' });
      if (meta.description.length < 30) pageFailures.push({ path, issue: 'Missing or very short description' });
      if (meta.canonical !== LIVE + path) pageFailures.push({ path, issue: 'Canonical mismatch', actual: meta.canonical });
      if (meta.h1Count !== 1) pageFailures.push({ path, issue: 'Expected exactly one H1', actual: meta.h1Count });
      const expected = {
        en: LIVE + localizedPath(path, 'en'),
        es: LIVE + localizedPath(path, 'es'),
        fr: LIVE + localizedPath(path, 'fr'),
        'x-default': LIVE + localizedPath(path, 'en')
      };
      for (const [code, href] of Object.entries(expected)) {
        if (!meta.alternates.some(a => a.lang === code && a.href === href)) pageFailures.push({ path, issue: 'Missing or incorrect hreflang', lang: code, expected: href });
      }
      try {
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 5000 });
        await page.locator('#mtx-lang-switcher .mtx-lang-btn').waitFor({ state: 'visible', timeout: 5000 });
      } catch (error) {
        pageFailures.push({ path, issue: 'Main heading or language switcher not visible', detail: error.message });
      }

      // Exercise feedback modal controls without submitting or transmitting any data.
      const feedbackAvailable = await page.evaluate(() => ({
        modal: !!document.getElementById('feedbackModal'),
        form: !!document.getElementById('communityForm'),
        opener: typeof window.openFeedbackModal === 'function',
        closer: typeof window.closeFeedbackModal === 'function'
      }));
      if (feedbackAvailable.modal || feedbackAvailable.form || feedbackAvailable.opener) {
        try {
          if (!feedbackAvailable.modal || !feedbackAvailable.form || !feedbackAvailable.opener || !feedbackAvailable.closer) {
            throw new Error('Feedback modal, form, opener or closer is missing');
          }
          await page.evaluate(() => window.openFeedbackModal('review'));
          await page.locator('#feedbackModal').waitFor({ state: 'visible', timeout: 3000 });
          await page.locator('#communityForm').waitFor({ state: 'visible', timeout: 3000 });
          await expect(page.locator('#formType')).toHaveValue('review');
          const formOptionText = await page.locator('#targetPageId option, #suggestionCategory option').allTextContents();
          if (formOptionText.some(value => /premium bundles|premium product ideas|paquetes premium|ideas de productos premium|packs premium|idées de produits premium|packs de produits premium/i.test(value))) {
            throw new Error('Discontinued Premium Bundle feedback option remains');
          }
          await page.locator('#formType').selectOption('suggestion');
          await page.locator('#suggestionCategoryGroup').waitFor({ state: 'visible', timeout: 2000 });
          await page.locator('#formType').selectOption('review');
          await page.locator('#targetPageGroup').waitFor({ state: 'visible', timeout: 2000 });
          const submitHandler = await page.locator('#communityForm').getAttribute('onsubmit');
          if (!submitHandler || !submitHandler.includes('submitCommunityFeedback')) {
            throw new Error('Feedback submission handler is missing');
          }
          await page.evaluate(() => window.closeFeedbackModal());
          await page.locator('#feedbackModal').waitFor({ state: 'hidden', timeout: 3000 });
          feedbackFormsTested++;
        } catch (error) {
          feedbackFailures.push({ path, error: error.message });
          await page.evaluate(() => { if (typeof window.closeFeedbackModal === 'function') window.closeFeedbackModal(); }).catch(() => {});
        }
      }

      for (const width of [320, 375, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(35);
        const dims = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
        if (dims.content > dims.viewport + 2) overflowFailures.push({ path, width, ...dims });
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      try {
        const originalTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'light');
        const themes = [originalTheme, originalTheme === 'dark' ? 'light' : 'dark'];
        for (const theme of themes) {
          if (theme !== originalTheme) {
            await page.evaluate(nextTheme => document.documentElement.setAttribute('data-theme', nextTheme), theme);
            await page.waitForTimeout(350);
          }
          const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
          if (axe.violations.length) accessibilityFailures.push({
            path,
            theme,
            violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, description: v.description, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map(n => ({ target: n.target, html: n.html, failureSummary: n.failureSummary })) }))
          });
        }
      } catch (error) { accessibilityFailures.push({ path, issue: 'Axe scan failed', detail: error.message }); }

      // Use synthetic inputs only. Never submit forms or transmit data to external APIs.
      await page.evaluate(() => { window.alert = () => {}; window.confirm = () => true; window.prompt = () => ''; window.print = () => {}; });
      const fields = page.locator('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]), textarea');
      for (let i = 0; i < Math.min(await fields.count(), 8); i++) {
        const field = fields.nth(i);
        if (!await field.isVisible().catch(() => false) || !await field.isEnabled().catch(() => false)) continue;
        const type = (await field.getAttribute('type')) || (await field.evaluate(el => el.tagName.toLowerCase()));
        let value = 'MyToolX QA sample';
        if (type === 'number') value = '1';
        else if (type === 'email') value = 'qa@example.invalid';
        else if (type === 'url') value = 'https://example.invalid';
        else if (type === 'date') value = '2026-12-07';
        else if (type === 'time') value = '12:00';
        else if (type === 'tel') value = '1234567890';
        try { await field.fill(value, { timeout: 700 }); } catch {}
      }
      const selects = page.locator('select');
      for (let i = 0; i < Math.min(await selects.count(), 5); i++) {
        const select = selects.nth(i);
        if (!await select.isVisible().catch(() => false) || !await select.isEnabled().catch(() => false)) continue;
        const value = await select.locator('option:not([disabled])').evaluateAll(nodes => nodes.find(n => n.value !== '')?.value);
        if (value) { try { await select.selectOption(value, { timeout: 700 }); } catch {} }
      }
      const candidate = await page.locator('button, [role="button"]').evaluateAll(nodes => {
        const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
        const include = /\b(?:calculate|calcular|calculer|convert|convertir|generar|generer|generate|compress|comprimir|compresser|encode|codificar|encoder|decode|decodificar|decoder|format|formatear|formater|validate|validar|valider|summarize|resumir|resumer|analyze|analizar|analyser|check|comprobar|verifier|verificar|start|iniciar|demarrer|play|jugar|jouer|test|probar|tester|create|crear|creer|add|agregar|ajouter|search|buscar|rechercher|estimate|estimar|estimer|scan|escanear|scanner|count|contar|compter|sort|ordenar|trier|shorten|acortar|raccourcir|reverse|invertir|inverser|uppercase|mayusculas|majuscules|lowercase|minusculas|resize|redimensionar|redimensionner|rotate|rotar|pivoter|translate|traducir|traduire|rewrite|reescribir|reecrire|proofread|revisar|corriger|grammar|gramatica|grammaire|build|construire|run|ejecutar|lancer|split|dividir|diviser|merge|unir|fusionner|extract|extraer|extraire)\b/;
        const exclude = /\b(?:delete|remove|eliminar|borrar|supprimer|reset|reiniciar|restablecer|reinitialiser|clear|limpiar|effacer|send|enviar|envoyer|submit|pay|pagar|payer|purchase|comprar|acheter|checkout|claim|reclamar|subscribe|suscribirse|sabonner|save|guardar|enregistrer|download|descargar|telecharger|print|imprimir|imprimer|email|correo|share|compartir|partager|logout|salir|deconnexion|cancel|cancelar|annuler|copy|copiar|copier)\b/;
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const label = normalize([node.innerText, node.getAttribute('aria-label'), node.getAttribute('title')].filter(Boolean).join(' ').trim());
          const isNativeButton = node.tagName.toLowerCase() === 'button';
          const isSubmit = isNativeButton && node.closest('form') && (node.getAttribute('type') || 'submit').toLowerCase() !== 'button';
          if (!isSubmit && !node.disabled && node.getClientRects().length && include.test(label) && !exclude.test(label)) return { index: i, label: label.slice(0, 80) };
        }
        return null;
      });
      if (candidate) {
        try {
          await page.locator('button, [role="button"]').nth(candidate.index).click({ timeout: 2000, force: true });
          await page.waitForTimeout(120);
          actionsTested++;
          actionsTestedByLanguage[lang]++;
        } catch (error) { actionFailures.push({ path, label: candidate.label, error: error.message }); }
      } else actionNotFound.push(path);
    } catch (error) { pageFailures.push({ path, issue: 'Browser audit exception', detail: error.message }); }
  }

  const summary = {
    sitemapPages: PATHS.length, languageCounts: counts, pageFailures: pageFailures.length,
    runtimeErrors: runtimeErrors.length, localResourceFailures: localResourceFailures.length,
    responsiveOverflows: overflowFailures.length, accessibilityPagesWithViolations: accessibilityFailures.length,
    safeActionsExecuted: actionsTested, safeActionsByLanguage: actionsTestedByLanguage, pagesWithoutRecognizableSafeAction: actionNotFound.length,
    safeActionClickFailures: actionFailures.length, feedbackFormsTested, feedbackFailures: feedbackFailures.length
  };
  console.log('MYTOOLX_FULL_AUDIT_SUMMARY ' + JSON.stringify(summary));
  if (pageFailures.length) console.log('MYTOOLX_PAGE_FAILURES ' + JSON.stringify(pageFailures.slice(0, 60)));
  if (runtimeErrors.length) console.log('MYTOOLX_RUNTIME_ERRORS ' + JSON.stringify(runtimeErrors.slice(0, 60)));
  if (localResourceFailures.length) console.log('MYTOOLX_LOCAL_RESOURCE_FAILURES ' + JSON.stringify(localResourceFailures.slice(0, 60)));
  if (overflowFailures.length) console.log('MYTOOLX_OVERFLOW_FAILURES ' + JSON.stringify(overflowFailures.slice(0, 60)));
  if (accessibilityFailures.length) console.log('MYTOOLX_ACCESSIBILITY_FAILURES ' + JSON.stringify(accessibilityFailures.slice(0, 40)));
  if (actionFailures.length) console.log('MYTOOLX_ACTION_FAILURES ' + JSON.stringify(actionFailures.slice(0, 60)));
  if (feedbackFailures.length) console.log('MYTOOLX_FEEDBACK_FAILURES ' + JSON.stringify(feedbackFailures.slice(0, 60)));
  if (consoleErrors.length) console.log('MYTOOLX_CONSOLE_ERRORS ' + JSON.stringify(consoleErrors.slice(0, 60)));
  if (expectedBlockedConsoleErrors.length) console.log('MYTOOLX_EXPECTED_BLOCKED_API_ERRORS ' + JSON.stringify(expectedBlockedConsoleErrors.slice(0, 60)));
  console.log('MYTOOLX_NO_SAFE_ACTION_BUTTON ' + JSON.stringify(actionNotFound));
  await context.close();
  expect.soft(pageFailures, 'page, metadata, hreflang, heading and switcher failures').toEqual([]);
  expect.soft(runtimeErrors, 'uncaught JavaScript runtime errors').toEqual([]);
  expect.soft(localResourceFailures, 'failed same-origin resources').toEqual([]);
  expect.soft(overflowFailures, 'horizontal overflow at tested viewport widths').toEqual([]);
  expect.soft(accessibilityFailures, 'automated WCAG 2.1 A/AA violations').toEqual([]);
  expect.soft(actionFailures, 'safe primary action click failures').toEqual([]);
});


test('typing test timer starts correctly in English, Spanish and French', async ({ page }) => {
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  for (const path of ['/typing-test.html', '/es/typing-test.html', '/fr/typing-test.html']) {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.locator('#startOverlay button').click();
    await expect(page.locator('#stopBtnWrap')).toBeVisible();
    await page.waitForFunction(() => document.getElementById('timeDisplay')?.textContent !== '0s', { timeout: 2500 });
    await page.locator('#stopBtnWrap button').click();
  }
  expect(runtimeErrors, 'localized typing test runtime errors').toEqual([]);
});

test('localized typing test pages preserve native JavaScript timer APIs', async () => {
  for (const file of ['es/typing-test.html', 'fr/typing-test.html']) {
    const source = fs.readFileSync(file, 'utf8');
    expect(source, file + ' must not translate JavaScript timer APIs').not.toMatch(/getTiempo|getTemps|setTiempoout|setTempsout/);
    expect(source, file + ' should use native setTimeout').toContain('setTimeout(');
  }
});
