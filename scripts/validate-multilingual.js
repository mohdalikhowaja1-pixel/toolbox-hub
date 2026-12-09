const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = process.cwd();
const BASE = 'https://mytoolx.org';
const errors = [];
const stats = { urls: 0, en: 0, es: 0, fr: 0, blogArticles: 0, identifierTriplets: 0, structureTriplets: 0, jsonLdBlocks: 0, schemaTypes: 0, shortTitles: 0, shortDescriptions: 0 };
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const fail = message => errors.push(message);
function attr(tag, name) {
  const match = tag.match(new RegExp('(?:^|\\s)' + name + '=["\\x27]([^"\\x27]*)["\\x27]', 'i'));
  return match ? match[1] : null;
}
function langOf(p) { return p === '/es' || p.startsWith('/es/') ? 'es' : p === '/fr' || p.startsWith('/fr/') ? 'fr' : 'en'; }
function relativeOf(p) { const lang = langOf(p); return p === '/' || p === '/es/' || p === '/fr/' ? '' : lang === 'en' ? p.slice(1) : p.replace(/^\/(es|fr)\//, ''); }
function localized(relative, lang) { return BASE + (!relative ? (lang === 'en' ? '/' : '/' + lang + '/') : (lang === 'en' ? '/' + relative : '/' + lang + '/' + relative)); }
function htmlFile(p) { return p === '/' ? 'index.html' : p === '/es/' || p === '/fr/' ? p.slice(1) + 'index.html' : p.slice(1); }
function sequence(s, re) { return [...s.matchAll(re)].map(m => m[1]); }
function walkJson(v, visit) {
  if (Array.isArray(v)) return v.forEach(x => walkJson(x, visit));
  if (!v || typeof v !== 'object') return;
  visit(v); Object.values(v).forEach(x => walkJson(x, visit));
}

function schemaTypesOf(object) {
  const value = object && object['@type'];
  return Array.isArray(value) ? value : value ? [value] : [];
}
function plainText(value) {
  return value.replace(/<[^>]*>/g, ' ')
    .replace(/&(?:amp|#38);/gi, '&').replace(/&(?:quot|#34);/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'").replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/\s+/g, ' ').trim();
}
function validateSchemaDocument(document, file, blockIndex) {
  const context = document && document['@context'];
  const contextValues = Array.isArray(context) ? context : [context];
  if (!contextValues.some(value => typeof value === 'string' && /schema\.org\/?$/i.test(value))) fail(file + ': JSON-LD block ' + blockIndex + ' missing Schema.org @context');
  const nodes = [];
  walkJson(document, object => {
    const types = schemaTypesOf(object);
    if (types.length) { stats.schemaTypes += types.length; nodes.push({ object, types }); }
  });
  if (!nodes.length) fail(file + ': JSON-LD block ' + blockIndex + ' contains no typed schema nodes');
  const language = file.startsWith('es/') ? 'es' : file.startsWith('fr/') ? 'fr' : 'en';
  const expectedPageUrl = BASE + (file === 'index.html' ? '/' : file.endsWith('/index.html') ? '/' + file.slice(0, -'index.html'.length) : '/' + file);
  for (const { object, types } of nodes) {
    if (types.includes('Article') || types.includes('BlogPosting')) {
      const pageUrl = object.url || object.mainEntityOfPage?.['@id'] || object.mainEntityOfPage;
      if (!object.headline || !object.author || !object.datePublished || !object.dateModified || pageUrl !== expectedPageUrl || object.inLanguage !== language) fail(file + ': Article/BlogPosting schema missing headline, author, dates, canonical page URL or correct inLanguage');
    }
    if (types.includes('BreadcrumbList')) {
      const items = object.itemListElement;
      if (!Array.isArray(items) || items.length < 2 || items.some(item => !schemaTypesOf(item).includes('ListItem') || !item.name || !(item.item || item.url) || !Number.isFinite(Number(item.position)))) {
        fail(file + ': BreadcrumbList must contain at least two complete, positioned ListItem entries');
      } else {
        const first = items.find(item => Number(item.position) === 1) || items[0];
        const last = items[items.length - 1];
        const target = item => {
          const value = item && (item.item || item.url);
          return typeof value === 'string' ? value : value && (value['@id'] || value.url);
        };
        const expectedHome = BASE + (language === 'en' ? '/' : '/' + language + '/');
        if (target(first) !== expectedHome) fail(file + ': BreadcrumbList home target does not match the page language');
        if (target(last) !== expectedPageUrl) fail(file + ': BreadcrumbList final target does not match the page canonical URL');
        for (const item of items) {
          const url = target(item);
          if (!url || !url.startsWith(BASE + '/')) continue;
          const pathname = new URL(url).pathname;
          if (language === 'en' && /^\/(?:es|fr)(?:\/|$)/.test(pathname)) fail(file + ': BreadcrumbList contains a cross-language target ' + url);
          if (language !== 'en' && !pathname.startsWith('/' + language + '/')) fail(file + ': BreadcrumbList contains a cross-language target ' + url);
        }
      }
    }
    if (types.includes('WebApplication') || types.includes('SoftwareApplication')) {
      if (object.url !== expectedPageUrl) fail(file + ': WebApplication/SoftwareApplication URL does not match the page canonical');
    }
    if (types.includes('CollectionPage')) {
      const list = object.mainEntity, items = list && list.itemListElement;
      if (!object.name || object.url !== expectedPageUrl || object.inLanguage !== language || !list || !schemaTypesOf(list).includes('ItemList') || !Array.isArray(items) || !items.length) fail(file + ': CollectionPage requires name, canonical URL, correct language and a non-empty ItemList mainEntity');
      if (file === 'premium.html' || file === 'es/premium.html' || file === 'fr/premium.html') {
        if (nodes.some(node => node.types.includes('Product') || node.types.includes('Offer'))) fail(file + ': Premium enquiry showcase must not use Product or Offer types');
        if (items && items.some(item => !schemaTypesOf(item).includes('ListItem') || !item.item || !schemaTypesOf(item.item).includes('Thing') || !item.item.name || !item.item.description)) fail(file + ': Premium ItemList entries must describe named Things with descriptions');
      }
    }
    if (types.includes('AboutPage')) {
      if (!object.name || object.url !== expectedPageUrl || object.inLanguage !== language) fail(file + ': AboutPage schema missing name, canonical URL or correct inLanguage');
    }
    if (types.includes('WebPage')) {
      // A WebPage used only as mainEntityOfPage may be a valid reference node
      // containing @id only. Validate its target without requiring descriptive fields.
      const pageReference = object.url || object['@id'];
      const referenceUrl = typeof pageReference === 'string' ? pageReference.split('#')[0] : null;
      if (referenceUrl !== expectedPageUrl) fail(file + ': WebPage schema has an incorrect page reference');
      if (object.url && (!object.name || object.inLanguage !== language)) fail(file + ': full WebPage schema missing name or correct inLanguage');
    }
    if (types.includes('ItemList')) {
      const entries = object.itemListElement;
      const positions = Array.isArray(entries) ? entries.map(item => Number(item.position)) : [];
      if (!Array.isArray(entries) || !entries.length || entries.some(item => !schemaTypesOf(item).includes('ListItem') || !(item.item || item.url)) || new Set(positions).size !== positions.length || positions.some((position, index) => !Number.isInteger(position) || position !== index + 1)) fail(file + ': ItemList must contain ordered, uniquely positioned ListItem entries with item or URL targets');
      if (object.numberOfItems !== undefined && object.numberOfItems !== entries.length) fail(file + ': ItemList numberOfItems does not match its entries');
    }
    if (types.includes('WebSite') && (!object.name || !object.url)) fail(file + ': WebSite schema missing name or URL');
    if (types.includes('Organization') && !object.name) fail(file + ': Organization schema missing name');
  }
}
function checkLocalTargets(source, file) {
  const baseUrl = new URL(file, BASE + '/');
  const refs = [...source.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)];
  for (const match of refs) {
    const value = match[1].trim();
    if (!value || /^(?:#|mailto:|tel:|javascript:|data:|blob:)/i.test(value)) continue;
    let target;
    try { target = new URL(value, baseUrl); } catch (error) { fail(file + ': invalid local reference ' + value); continue; }
    if (target.hostname !== new URL(BASE).hostname) continue;
    let pathname;
    try { pathname = decodeURIComponent(target.pathname); } catch (error) { fail(file + ': invalid encoded path ' + value); continue; }
    if (pathname === '/es' || pathname === '/fr') pathname += '/';
    if (pathname.endsWith('/')) pathname += 'index.html';
    let local = path.resolve(ROOT, '.' + pathname);
    if (local !== ROOT && !local.startsWith(ROOT + path.sep)) { fail(file + ': target escapes repository root ' + value); continue; }
    if (fs.existsSync(local) && fs.statSync(local).isDirectory()) local = path.join(local, 'index.html');
    if (!fs.existsSync(local)) fail(file + ': missing local target ' + value);
  }
}

function compareTriplet(relative) {
  const files = [relative, 'es/' + relative, 'fr/' + relative];
  const sources = files.map(read);
  const checks = [
    ['id', /\bid=["\x27]([^"\x27]+)["\x27]/g],
    ['function', /\bfunction\s*\*?\s+([\p{ID_Start}_$][\p{ID_Continue}$]*)\s*\(/gu],
    ['handler', /\b(on(?:click|input|change|submit|keyup|keydown|load|error))=/gi]
  ];
  for (const [label, re] of checks) {
    const base = sequence(sources[0], re);
    for (let i = 1; i < 3; i++) if (JSON.stringify(base) !== JSON.stringify(sequence(sources[i], re))) fail(files[i] + ': ' + label + ' sequence differs from English');
  }
  const namedControls = source => [...source.matchAll(/<(?:form|input|select|textarea|button|fieldset|output)\b[^>]*>/gi)]
    .map(match => attr(match[0], 'name')).filter(Boolean);
  const baseNames = namedControls(sources[0]);
  for (let i = 1; i < 3; i++) if (JSON.stringify(baseNames) !== JSON.stringify(namedControls(sources[i]))) fail(files[i] + ': form-control name sequence differs from English');

  // Compare visible content structure as well as code hooks. This catches missing,
  // duplicated or reordered headings and content blocks without requiring translated
  // heading or paragraph text to be identical.
  const contentRoot = source => {
    const visible = source
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[\s\S]*?<\/style>/gi, '');
    const main = visible.match(/<main\b[\s\S]*?<\/main>/i);
    return main ? main[0] : visible;
  };
  const structure = source => {
    const root = contentRoot(source);
    const count = re => [...root.matchAll(re)].length;
    return {
      headingLevels: sequence(root, /<h([1-6])\b[^>]*>/gi).join(','),
      blockOrder: [...root.matchAll(/<(h[1-6]|p|ul|ol|table|tr|section|article|form|input|select|textarea|button)\b/gi)].map(match => match[1].toLowerCase()).join(','),
      paragraphs: count(/<p\b/gi),
      unorderedLists: count(/<ul\b/gi),
      orderedLists: count(/<ol\b/gi),
      listItems: count(/<li\b/gi),
      tables: count(/<table\b/gi),
      tableRows: count(/<tr\b/gi),
      sections: count(/<section\b/gi),
      articles: count(/<article\b/gi),
      forms: count(/<form\b/gi),
      inputs: count(/<input\b/gi),
      selects: count(/<select\b/gi),
      textareas: count(/<textarea\b/gi),
      buttons: count(/<button\b/gi)
    };
  };
  const baseStructure = structure(sources[0]);
  for (let i = 1; i < 3; i++) {
    const localizedStructure = structure(sources[i]);
    for (const key of Object.keys(baseStructure)) {
      if (baseStructure[key] !== localizedStructure[key]) {
        fail(files[i] + ': visible content structure ' + key + ' differs from English (' +
          localizedStructure[key] + ' vs ' + baseStructure[key] + ')');
      }
    }
  }
  stats.identifierTriplets++;
  stats.structureTriplets++;
}
const sitemap = read('sitemap.xml');
const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
const locs = [];
const pageRows = [];
for (const m of blocks) {
  const block = m[1], lm = block.match(/<loc>([^<]+)<\/loc>/);
  if (!lm) { fail('Sitemap URL block missing loc'); continue; }
  const loc = lm[1].trim(), u = new URL(loc), p = u.pathname, lang = langOf(p), relative = relativeOf(p), file = htmlFile(p);
  locs.push(loc); stats[lang]++;
  if (!fs.existsSync(path.join(ROOT, file))) fail('Missing sitemap page ' + file);
  const alts = [...block.matchAll(/<xhtml:link\b([^>]*)\/?\s*>/g)].map(x => ({lang: attr(x[1], 'hreflang'), href: attr(x[1], 'href')}));
  const expected = { en: localized(relative, 'en'), es: localized(relative, 'es'), fr: localized(relative, 'fr'), 'x-default': localized(relative, 'en') };
  if (alts.length !== 4) fail(loc + ': expected 4 sitemap hreflang links');
  for (const code of Object.keys(expected)) if (!alts.some(a => a.lang === code && a.href === expected[code])) fail(loc + ': incorrect sitemap hreflang ' + code);
  pageRows.push({loc, file, lang, relative});
}
stats.urls = locs.length;
if (new Set(locs).size !== locs.length) fail('Duplicate sitemap loc URL');
if (stats.urls !== 168 || stats.en !== 56 || stats.es !== 56 || stats.fr !== 56) fail('Sitemap must contain 56 URLs per language (168 total)');

// Ensure the sitemap covers the complete public English page inventory and its
// Spanish/French counterparts, rather than merely containing 56 URLs per locale.
const sitemapSet = new Set(locs);
for (const loc of locs) {
  const url = new URL(loc);
  if (url.protocol !== 'https:' || url.hostname !== new URL(BASE).hostname) {
    fail('Sitemap URL must use the production HTTPS origin: ' + loc);
  }
  if (url.pathname === '/es' || url.pathname === '/fr') fail('Localized sitemap URL must end with a slash: ' + loc);
}
const expectedSitemap = new Set();
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = entry.name;
  const source = read(file);
  const head = source.match(/<head\b[\s\S]*?<\/head>/i);
  const headSource = head ? head[0] : source.slice(0, 5000);
  if (/name=["\x27]robots["\x27][^>]*content=["\x27][^"\x27]*noindex/i.test(headSource) ||
      /content=["\x27][^"\x27]*noindex[^"\x27]*["\x27][^>]*name=["\x27]robots["\x27]/i.test(headSource)) continue;
  const canonicalTag = [...source.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).find(tag => attr(tag, 'rel') === 'canonical');
  if (!canonicalTag) continue; // e.g. the Google site-verification file
  const canonical = attr(canonicalTag, 'href');
  if (!canonical) continue;
  const relative = file === 'index.html' ? '' : file;
  for (const lang of ['en', 'es', 'fr']) {
    const localizedFile = lang === 'en' ? file : lang + '/' + file;
    if (!fs.existsSync(path.join(ROOT, localizedFile))) fail('Missing public language counterpart ' + localizedFile);
    expectedSitemap.add(localized(relative, lang));
  }
}
for (const expectedUrl of expectedSitemap) if (!sitemapSet.has(expectedUrl)) fail('Public page missing from sitemap: ' + expectedUrl);
for (const actualUrl of sitemapSet) if (!expectedSitemap.has(actualUrl)) fail('Unexpected or non-public URL in sitemap: ' + actualUrl);
for (const row of pageRows) {
  if (!fs.existsSync(path.join(ROOT, row.file))) continue;
  const source = read(row.file);
  checkLocalTargets(source, row.file);
  const scriptTags = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  scriptTags.forEach((match, index) => {
    const tag = '<script ' + match[1] + '>';
    const type = (attr(tag, 'type') || '').toLowerCase();
    const src = attr(tag, 'src');
    if (type === 'module' || /json|template/.test(type)) return;
    if (type && !/(java|ecma)script/.test(type)) return;
    if (!src) {
      try { new vm.Script(match[2], { filename: row.file + ':inline-' + index }); }
      catch (error) { fail(row.file + ': inline JavaScript syntax error: ' + error.message); }
    } else if (!/^https?:|^\/\//i.test(src)) {
      const local = src.startsWith('/') ? src.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(row.file), src));
      if (fs.existsSync(path.join(ROOT, local))) {
        try { new vm.Script(read(local), { filename: local }); }
        catch (error) { fail(local + ': JavaScript syntax error: ' + error.message); }
      }
    }
  });
  const jsonLdBlocks = [...source.matchAll(/<script\b[^>]*type=["\x27]application\/ld\+json["\x27][^>]*>([\s\S]*?)<\/script>/gi)];
  jsonLdBlocks.forEach((block, index) => {
    try {
      const document = JSON.parse(block[1]);
      stats.jsonLdBlocks++;
      validateSchemaDocument(document, row.file, index);
    } catch (error) {
      fail(row.file + ': invalid JSON-LD block ' + index + ': ' + error.message);
    }
  });
  const html = source.match(/<html\b[^>]*>/i);
  if (!html || attr(html[0], 'lang') !== row.lang) fail(row.file + ': wrong html lang');
  const links = [...source.matchAll(/<link\b[^>]*>/gi)].map(x => x[0]);
  const canonical = links.find(x => attr(x, 'rel') === 'canonical');
  if (!canonical || attr(canonical, 'href') !== row.loc) fail(row.file + ': canonical mismatch');
  const metaTags = [...source.matchAll(/<meta\b[^>]*>/gi)].map(match => match[0]);
  for (const tag of metaTags) {
    if ((tag.match(/"/g) || []).length % 2 !== 0 || /<meta\b/i.test(tag.slice(5))) {
      fail(row.file + ': malformed meta tag or unclosed attribute quote');
    }
  }
  const ogUrl = metaTags.find(tag => (attr(tag, 'property') || '').toLowerCase() === 'og:url');
  const twitterUrl = metaTags.find(tag => (attr(tag, 'name') || '').toLowerCase() === 'twitter:url');
  if (!ogUrl || attr(ogUrl, 'content') !== row.loc) fail(row.file + ': Open Graph URL does not match canonical');
  if (!twitterUrl || attr(twitterUrl, 'content') !== row.loc) fail(row.file + ': Twitter URL does not match canonical');
  const titles = [...source.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length !== 1 || !titles[0][1].trim()) fail(row.file + ': expected exactly one non-empty title element');
  else {
    const titleLength = plainText(titles[0][1]).length;
    if (titleLength > 70) fail(row.file + ': title exceeds 70 characters (' + titleLength + ')');
    if (titleLength > 0 && titleLength < 25) stats.shortTitles++;
  }
  const descriptions = [...source.matchAll(/<meta\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => (attr(tag, 'name') || '').toLowerCase() === 'description');
  if (descriptions.length !== 1 || !attr(descriptions[0], 'content')?.trim()) fail(row.file + ': expected exactly one non-empty meta description');
  else {
    const descriptionLength = plainText(attr(descriptions[0], 'content')).length;
    if (descriptionLength > 170) fail(row.file + ': meta description exceeds 170 characters (' + descriptionLength + ')');
    if (descriptionLength > 0 && descriptionLength < 70) stats.shortDescriptions++;
  }
  const h1Count = [...source.matchAll(/<h1\b[^>]*>/gi)].length;
  if (h1Count !== 1) fail(row.file + ': expected exactly one H1, found ' + h1Count);
  if ((source.match(/href=["\x27]\/lang-switcher\.css["\x27]/g) || []).length !== 1) fail(row.file + ': switcher CSS must be linked exactly once');
  if ((source.match(/src=["\x27]\/lang-switcher\.js["\x27]/g) || []).length !== 1) fail(row.file + ': switcher JS must be linked exactly once');
  const header = source.match(/<header\b[\s\S]*?<\/header>/i);
  if (!header) fail(row.file + ': header element required for language switcher placement');
  else if (!/\bid=["']themeToggle["']/i.test(header[0])) fail(row.file + ': themeToggle anchor missing from header; language switcher cannot be inserted beside it');
  const alternates = links.filter(x => attr(x, 'rel') === 'alternate' && attr(x, 'hreflang'));
  if (alternates.length !== 4) fail(row.file + ': expected 4 HTML hreflang links');
  const expected = { en: localized(row.relative, 'en'), es: localized(row.relative, 'es'), fr: localized(row.relative, 'fr'), 'x-default': localized(row.relative, 'en') };
  for (const code of Object.keys(expected)) if (!alternates.some(x => attr(x, 'hreflang') === code && attr(x, 'href') === expected[code])) fail(row.file + ': incorrect HTML hreflang ' + code);
}
const blogPages = fs.readdirSync(ROOT).filter(x => /^blog-[^/]+\.html$/.test(x)).sort();
stats.blogArticles = blogPages.length;
if (blogPages.length !== 24) fail('Expected 24 blog article pages');
for (const relative of blogPages) {
  for (const lang of ['en', 'es', 'fr']) {
    const file = lang === 'en' ? relative : lang + '/' + relative, source = read(file);
    const links = [...source.matchAll(/<link\b[^>]*>/gi)].map(x => x[0]);
    const canonicalTag = links.find(x => attr(x, 'rel') === 'canonical');
    const canonical = canonicalTag && attr(canonicalTag, 'href');
    let article = false, breadcrumb = false;
    const jsonBlocks = [...source.matchAll(/<script\b[^>]*type=["\x27]application\/ld\+json["\x27][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const block of jsonBlocks) {
      try {
        walkJson(JSON.parse(block[1]), object => {
          const types = Array.isArray(object['@type']) ? object['@type'] : [object['@type']];
          if (types.includes('Article') || types.includes('BlogPosting')) article = object.url === canonical && object.inLanguage === lang;
          if (types.includes('BreadcrumbList')) breadcrumb = true;
        });
      } catch (e) { fail(file + ': invalid JSON-LD ' + e.message); }
    }
    if (!article) fail(file + ': Article schema url/inLanguage mismatch');
    if (!breadcrumb) fail(file + ': BreadcrumbList missing');
  }
}
for (const row of pageRows) if (row.lang === 'en') compareTriplet(row.relative || 'index.html');
if (errors.length) {
  console.error('FAILED: ' + errors.length + ' issue(s)');
  errors.forEach(x => console.error(' - ' + x));
  process.exit(1);
}
console.log('PASSED: multilingual static validation');
console.log(JSON.stringify(stats, null, 2));
if (stats.shortTitles || stats.shortDescriptions) console.warn('REVIEW: short metadata values are listed for editorial review; they do not fail validation.');
