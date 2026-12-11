const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();
const BASE = 'https://mytoolx.org';
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].trim());
const urlByPath = new Map(urls.map(value => [new URL(value).pathname, value]));
const errors = [];
const warnings = [];
const incoming = new Map(urls.map(value => [value, 0]));
let internalLinks = 0;

function attr(tag, name) {
  const match = tag.match(new RegExp('(?:^|\\s)' + name + '=["\\x27]([^"\\x27]*)["\\x27]', 'i'));
  return match ? match[1] : null;
}
function langOf(pathname) {
  return pathname === '/es/' || pathname.startsWith('/es/') ? 'es'
    : pathname === '/fr/' || pathname.startsWith('/fr/') ? 'fr' : 'en';
}
function relativeOf(pathname) {
  if (pathname === '/' || pathname === '/es/' || pathname === '/fr/') return '';
  return pathname.replace(/^\/(?:es|fr)\//, '').replace(/^\//, '');
}
function localizedPath(relative, language) {
  if (!relative) return language === 'en' ? '/' : '/' + language + '/';
  return language === 'en' ? '/' + relative : '/' + language + '/' + relative;
}
function fileOf(pathname) {
  if (pathname === '/') return 'index.html';
  if (pathname === '/es/' || pathname === '/fr/') return pathname.slice(1) + 'index.html';
  return pathname.replace(/^\//, '');
}
function textOf(value) {
  return value.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ').trim();
}

for (const pageUrl of urls) {
  const page = new URL(pageUrl);
  const file = fileOf(page.pathname);
  const fullPath = path.join(ROOT, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(file + ': missing sitemap HTML file during internal-link audit');
    continue;
  }
  const source = fs.readFileSync(fullPath, 'utf8');
  const sourceLang = langOf(page.pathname);
  const anchors = [...source.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  for (const match of anchors) {
    const tag = '<a ' + match[1] + '>';
    const href = attr(tag, 'href');
    if (!href || /^(?:#|mailto:|tel:|javascript:|data:|blob:)/i.test(href.trim())) continue;
    let target;
    try { target = new URL(href, pageUrl); } catch { continue; }
    if (target.hostname !== new URL(BASE).hostname) continue;
    if (target.search || target.hash) {
      // The path may still be a valid HTML destination; ignore its fragment/query for language mapping.
    }
    const targetPath = target.pathname === '/es' || target.pathname === '/fr' ? target.pathname + '/' : target.pathname;
    const targetUrl = urlByPath.get(targetPath);
    if (!targetUrl) continue;
    internalLinks++;
    incoming.set(targetUrl, (incoming.get(targetUrl) || 0) + 1);
    const targetLang = langOf(targetPath);
    if (targetLang !== sourceLang) {
      const relative = relativeOf(targetPath);
      const expected = BASE + localizedPath(relative, sourceLang);
      if (urlByPath.has(new URL(expected).pathname)) {
        errors.push(file + ': internal link crosses from ' + sourceLang + ' to ' + targetLang + ' although a same-language target exists: ' + href + ' (expected ' + expected + ')');
      }
    }
    const visible = textOf(match[2]);
    const imageAlt = [...match[2].matchAll(/<img\b[^>]*>/gi)].map(image => attr(image[0], 'alt') || '').join(' ').trim();
    const label = visible || attr(tag, 'aria-label') || attr(tag, 'title') || imageAlt;
    if (!label) warnings.push(file + ': link has no discernible text or accessible label: ' + href);
  }
}
const orphanUrls = [...incoming.entries()].filter(([, count]) => count === 0).map(([url]) => url);
console.log('MYTOOLX_INTERNAL_LINK_AUDIT ' + JSON.stringify({
  sitemapPages: urls.length,
  internalLinks,
  crossLanguageErrors: errors.length,
  linksWithoutDiscernibleText: warnings.length,
  orphanUrls: orphanUrls.length,
  orphanUrlList: orphanUrls,
  warnings: warnings.slice(0, 100)
}, null, 2));
if (errors.length) {
  console.error('MYTOOLX_INTERNAL_LINK_AUDIT_FAILED ' + JSON.stringify(errors.slice(0, 200), null, 2));
  process.exit(1);
}
console.log('MYTOOLX_INTERNAL_LINK_AUDIT_PASSED');
