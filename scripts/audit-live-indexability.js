import { readFile } from 'node:fs/promises';

const ORIGIN = 'https://mytoolx.org';
const TIMEOUT_MS = 20000;
const CONCURRENCY = 5;
const errors = [];
const results = [];
let liveJsonLdBlocks = 0;
let liveSchemaNodes = 0;
let duplicateJsonProperties = 0;

function decodeEntities(value) {
  return (value || '').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
}
function tags(html, name) {
  return [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => attrs(m[0]));
}
function walkJson(value, visit) {
  if (Array.isArray(value)) return value.forEach(item => walkJson(item, visit));
  if (!value || typeof value !== 'object') return;
  visit(value);
  Object.values(value).forEach(item => walkJson(item, visit));
}
function duplicateJsonKeys(source) {
  const duplicates = [];
  const stack = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    if (source.charCodeAt(index) <= 32 || char === ',' || char === ':') { index++; continue; }
    if (char === '{') { stack.push({ type: 'object', keys: new Set() }); index++; continue; }
    if (char === '[') { stack.push({ type: 'array' }); index++; continue; }
    if (char === '}' || char === ']') { stack.pop(); index++; continue; }
    if (char === '"') {
      const start = index++;
      while (index < source.length) {
        if (source.charCodeAt(index) === 92) { index += 2; continue; }
        if (source[index] === '"') { index++; break; }
        index++;
      }
      let value;
      try { value = JSON.parse(source.slice(start, index)); } catch { continue; }
      let next = index;
      while (next < source.length && source.charCodeAt(next) <= 32) next++;
      const frame = stack[stack.length - 1];
      if (source[next] === ':' && frame && frame.type === 'object') {
        if (frame.keys.has(value)) duplicates.push(value);
        else frame.keys.add(value);
      }
      continue;
    }
    index++;
  }
  return duplicates;
}
function language(path) {
  return path === '/es/' || path.startsWith('/es/') ? 'es'
    : path === '/fr/' || path.startsWith('/fr/') ? 'fr' : 'en';
}
function relative(path) {
  if (path === '/' || path === '/es/' || path === '/fr/') return '';
  return path.replace(/^\/(?:es|fr)\//, '').replace(/^\//, '');
}
function localized(rel, lang) {
  if (!rel) return lang === 'en' ? '/' : '/' + lang + '/';
  return lang === 'en' ? '/' + rel : '/' + lang + '/' + rel;
}
async function get(url) {
  return fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'user-agent': 'MyToolX-ReadOnly-QA/1.0 (+https://mytoolx.org)' }
  });
}
const repositorySitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
const expectedUrls = [...repositorySitemap.matchAll(/<loc>(https:\/\/mytoolx\.org[^<]*)<\/loc>/g)].map(m => m[1].trim());
const expectedUrlSet = new Set(expectedUrls);
if (!expectedUrls.length || expectedUrlSet.size !== expectedUrls.length) {
  errors.push('Repository sitemap must contain a non-empty set of unique URLs; found ' + expectedUrls.length + ' entries and ' + expectedUrlSet.size + ' unique URLs');
}

const sitemapResponse = await get(ORIGIN + '/sitemap.xml');
if (sitemapResponse.status !== 200) {
  console.error('Live sitemap request failed: HTTP ' + sitemapResponse.status);
  process.exit(1);
}
const liveSitemap = await sitemapResponse.text();
const liveUrls = [...liveSitemap.matchAll(/<loc>(https:\/\/mytoolx\.org[^<]*)<\/loc>/g)].map(m => m[1].trim());
const liveUrlSet = new Set(liveUrls);
const missingLiveUrls = expectedUrls.filter(url => !liveUrlSet.has(url));
const unexpectedLiveUrls = liveUrls.filter(url => !expectedUrlSet.has(url));
if (liveUrls.length !== expectedUrls.length || liveUrlSet.size !== expectedUrlSet.size ||
    missingLiveUrls.length || unexpectedLiveUrls.length) {
  errors.push('Live sitemap must match the repository sitemap exactly: expected ' +
    expectedUrlSet.size + ' unique URLs, found ' + liveUrlSet.size +
    '; missing ' + missingLiveUrls.length + '; unexpected ' + unexpectedLiveUrls.length);
}
let robotsStatus = 'not checked';
try {
  const robots = await get(ORIGIN + '/robots.txt');
  robotsStatus = robots.status;
  if (robots.status === 200) {
    const text = await robots.text();
    if (/User-agent:\s*\*[\s\S]*?Disallow:\s*\/(?:\s|$)/i.test(text)) errors.push('robots.txt appears to disallow the entire site for all crawlers');
  } else if (robots.status !== 404) {
    errors.push('robots.txt returned unexpected HTTP ' + robots.status);
  }
} catch (error) {
  robotsStatus = 'request failed: ' + error.message;
}

const retiredGiveawayPaths = ['/giveaway.html', '/es/giveaway.html', '/fr/giveaway.html'];
const retiredGiveawayStatuses = {};
for (const path of retiredGiveawayPaths) {
  try {
    const response = await get(ORIGIN + path);
    retiredGiveawayStatuses[path] = response.status;
    if (response.status !== 404) errors.push(ORIGIN + path + ': retired Giveaway URL must return HTTP 404, received ' + response.status);
  } catch (error) {
    retiredGiveawayStatuses[path] = 'request failed: ' + error.message;
    errors.push(ORIGIN + path + ': retired Giveaway URL check failed: ' + error.message);
  }
}

let cursor = 0;
async function worker() {
  while (cursor < liveUrls.length) {
    const index = cursor++;
    const url = liveUrls[index];
    try {
      const response = await get(url);
      const result = { url, status: response.status, finalUrl: response.url || url };
      if (response.status !== 200) {
        errors.push(url + ': expected HTTP 200, received ' + response.status);
        results.push(result);
        continue;
      }
      const type = response.headers.get('content-type') || '';
      if (!/text\/html/i.test(type)) errors.push(url + ': unexpected content-type ' + type);
      if (response.url && response.url !== url) errors.push(url + ': redirected to ' + response.url);
      const html = await response.text();
      const jsonLdBlocks = [...html.matchAll(/<script\b[^>]*type=["\x27]application\/ld\+json["\x27][^>]*>([\s\S]*?)<\/script>/gi)];
      if (!jsonLdBlocks.length) errors.push(url + ': missing live JSON-LD structured data');
      jsonLdBlocks.forEach((block, blockIndex) => {
        const duplicateKeys = duplicateJsonKeys(block[1]);
        if (duplicateKeys.length) {
          duplicateJsonProperties += duplicateKeys.length;
          errors.push(url + ': JSON-LD block ' + blockIndex + ' contains duplicate property keys: ' + [...new Set(duplicateKeys)].join(', '));
        }
        try {
          const document = JSON.parse(block[1]);
          liveJsonLdBlocks++;
          const context = document && document['@context'];
          const contexts = Array.isArray(context) ? context : [context];
          if (!contexts.some(value => typeof value === 'string' && /schema\.org\/?$/i.test(value))) {
            errors.push(url + ': JSON-LD block ' + blockIndex + ' missing Schema.org @context');
          }
          let typedNodes = 0;
          walkJson(document, node => {
            if (node['@type']) typedNodes++;
          });
          liveSchemaNodes += typedNodes;
          if (!typedNodes) errors.push(url + ': JSON-LD block ' + blockIndex + ' contains no typed schema nodes');
        } catch (error) {
          errors.push(url + ': invalid live JSON-LD block ' + blockIndex + ': ' + error.message);
        }
      });
      const path = new URL(url).pathname;
      const lang = language(path);
      const title = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
      const meta = tags(html, 'meta');
      const desc = meta.filter(m => (m.name || '').toLowerCase() === 'description');
      const links = tags(html, 'link');
      const canonical = links.find(m => (m.rel || '').toLowerCase() === 'canonical')?.href || '';
      const alternates = links.filter(m => (m.rel || '').toLowerCase() === 'alternate' && m.hreflang);
      const htmlTag = html.match(/<html\b[^>]*>/i);
      if (title.length !== 1 || !title[0][1].trim()) errors.push(url + ': missing or duplicate title');
      if (desc.length !== 1 || !desc[0].content?.trim()) errors.push(url + ': missing or duplicate meta description');
      if (canonical !== url) errors.push(url + ': live canonical mismatch (' + canonical + ')');
      if (!htmlTag || attrs(htmlTag[0]).lang !== lang) errors.push(url + ': live html lang mismatch');
      if (meta.some(m => (m.name || '').toLowerCase() === 'robots' && /noindex/i.test(m.content || ''))) errors.push(url + ': live page contains noindex');
      const rel = relative(path);
      const expected = {
        en: ORIGIN + localized(rel, 'en'),
        es: ORIGIN + localized(rel, 'es'),
        fr: ORIGIN + localized(rel, 'fr'),
        'x-default': ORIGIN + localized(rel, 'en')
      };
      if (alternates.length !== 4) errors.push(url + ': expected four live hreflang links');
      for (const [code, href] of Object.entries(expected)) {
        if (!alternates.some(item => item.hreflang === code && item.href === href)) errors.push(url + ': live hreflang mismatch for ' + code);
      }
      results.push(result);
    } catch (error) {
      errors.push(url + ': request failed: ' + error.message);
      results.push({ url, status: 'request failed', error: error.message });
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, liveUrls.length) }, () => worker()));
const statusCounts = {};
for (const result of results) statusCounts[result.status] = (statusCounts[result.status] || 0) + 1;
console.log('MYTOOLX_LIVE_AUDIT ' + JSON.stringify({
  sitemapHttpStatus: sitemapResponse.status,
  repositorySitemapUrls: expectedUrls.length,
  liveSitemapUrls: liveUrls.length,
  uniqueLiveSitemapUrls: liveUrlSet.size,
  missingLiveSitemapUrls: missingLiveUrls.length,
  unexpectedLiveSitemapUrls: unexpectedLiveUrls.length,
  pagesChecked: results.length,
  statusCounts,
  robotsHttpStatus: robotsStatus,
  liveJsonLdBlocks,
  liveSchemaNodes,
  duplicateJsonProperties,
  retiredGiveawayStatuses,
  errors: errors.length
}, null, 2));
if (errors.length) {
  console.error('MYTOOLX_LIVE_AUDIT_ERRORS ' + JSON.stringify(errors, null, 2));
  process.exit(1);
}
console.log('MYTOOLX_LIVE_AUDIT_PASSED');
