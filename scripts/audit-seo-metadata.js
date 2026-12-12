const fs = require('node:fs');

const ORIGIN = 'https://mytoolx.org';
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => {
  const block = match[1];
  const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1]?.trim();
  return { loc, block };
}).filter(entry => entry.loc);

function decodeEntities(value) {
  return value
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}
function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    result[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return result;
}
function tags(source, name) {
  return [...source.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(match => ({
    raw: match[0],
    attrs: attributes(match[0])
  }));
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
function clean(value) {
  return decodeEntities(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function normalize(value) {
  return clean(value).toLocaleLowerCase().replace(/[|–—-]/g, ' ').replace(/\s+/g, ' ').trim();
}

const errors = [];
const warnings = [];
const records = [];
const seenLocs = new Set();

for (const entry of entries) {
  if (seenLocs.has(entry.loc)) errors.push('Duplicate sitemap URL: ' + entry.loc);
  seenLocs.add(entry.loc);
  let url;
  try { url = new URL(entry.loc); } catch { errors.push('Invalid sitemap URL: ' + entry.loc); continue; }
  if (url.origin !== ORIGIN || url.protocol !== 'https:') {
    errors.push('Non-production or non-HTTPS sitemap URL: ' + entry.loc);
    continue;
  }
  const pathname = url.pathname;
  const language = langOf(pathname);
  const relative = relativeOf(pathname);
  const file = fileOf(pathname);
  if (!fs.existsSync(file)) {
    errors.push('Missing sitemap file: ' + file);
    continue;
  }
  const source = fs.readFileSync(file, 'utf8');
  const titleMatches = [...source.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const descriptionTags = tags(source, 'meta').filter(tag => (tag.attrs.name || '').toLowerCase() === 'description');
  const linkTags = tags(source, 'link');
  const canonical = linkTags.find(tag => (tag.attrs.rel || '').toLowerCase() === 'canonical')?.attrs.href || '';
  const alternates = linkTags.filter(tag => (tag.attrs.rel || '').toLowerCase() === 'alternate' && tag.attrs.hreflang);
  const ogUrl = tags(source, 'meta').find(tag => (tag.attrs.property || '').toLowerCase() === 'og:url')?.attrs.content || '';
  const twitterUrl = tags(source, 'meta').find(tag => (tag.attrs.name || '').toLowerCase() === 'twitter:url')?.attrs.content || '';
  const title = titleMatches.length === 1 ? clean(titleMatches[0][1]) : '';
  const description = descriptionTags.length === 1 ? clean(descriptionTags[0].attrs.content || '') : '';

  if (titleMatches.length !== 1 || !title) errors.push(file + ': expected exactly one non-empty title');
  if (descriptionTags.length !== 1 || !description) errors.push(file + ': expected exactly one non-empty description');
  if (canonical !== entry.loc) errors.push(file + ': canonical does not match sitemap URL');
  if (ogUrl !== entry.loc) errors.push(file + ': og:url does not match canonical');
  if (twitterUrl !== entry.loc) errors.push(file + ': twitter:url does not match canonical');
  if (alternates.length !== 4) errors.push(file + ': expected exactly four hreflang alternates');

  const expected = {
    en: ORIGIN + localizedPath(relative, 'en'),
    es: ORIGIN + localizedPath(relative, 'es'),
    fr: ORIGIN + localizedPath(relative, 'fr'),
    'x-default': ORIGIN + localizedPath(relative, 'en')
  };
  for (const [code, href] of Object.entries(expected)) {
    if (!alternates.some(item => item.attrs.hreflang === code && item.attrs.href === href)) {
      errors.push(file + ': incorrect or missing hreflang ' + code);
    }
    if (!seenLocs.has(href) && !entries.some(item => item.loc === href)) {
      errors.push(file + ': hreflang destination is not in sitemap: ' + href);
    }
  }
  const htmlTag = source.match(/<html\b[^>]*>/i);
  if (!htmlTag || attributes(htmlTag[0]).lang !== language) errors.push(file + ': incorrect html lang');
  if (title.length > 70) errors.push(file + ': title exceeds 70 characters (' + title.length + ')');
  if (description.length > 170) errors.push(file + ': description exceeds 170 characters (' + description.length + ')');
  if (title.length > 60) warnings.push({ file, type: 'title-over-60-editorial-review', length: title.length, value: title });
  if (description.length > 160) warnings.push({ file, type: 'description-over-160-editorial-review', length: description.length, value: description });

  records.push({ file, language, title, titleLength: title.length, description, descriptionLength: description.length });
}

const counts = Object.fromEntries(['en', 'es', 'fr'].map(language => [language, records.filter(record => record.language === language).length]));
if (entries.length !== 168 || counts.en !== 56 || counts.es !== 56 || counts.fr !== 56) {
  errors.push('Expected 168 sitemap pages (56 per language); found ' + JSON.stringify(counts));
}

const duplicates = { titles: [], descriptions: [] };
for (const field of ['title', 'description']) {
  const groups = new Map();
  for (const record of records) {
    const key = record.language + '|' + normalize(record[field]);
    if (!normalize(record[field])) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record.file);
  }
  for (const [key, files] of groups) {
    if (files.length > 1) duplicates[field === 'title' ? 'titles' : 'descriptions'].push({ value: key.split('|').slice(1).join('|'), language: key.split('|')[0], files });
  }
}
for (const item of duplicates.titles) errors.push('Duplicate title in ' + item.language + ': ' + item.files.join(', ') + ' (' + item.value + ')');
for (const item of duplicates.descriptions) errors.push('Duplicate description in ' + item.language + ': ' + item.files.join(', ') + ' (' + item.value + ')');

console.log('MYTOOLX_SEO_METADATA_AUDIT ' + JSON.stringify({
  pages: records.length,
  languageCounts: counts,
  duplicateTitleGroups: duplicates.titles.length,
  duplicateDescriptionGroups: duplicates.descriptions.length,
  editorialReviewItems: warnings.filter(item => /over-/.test(item.type)).length,
  errors: errors.length,
  duplicates,
  editorialWarnings: warnings.filter(item => /over-/.test(item.type))
}, null, 2));
if (warnings.length) console.log('MYTOOLX_SEO_WARNINGS ' + JSON.stringify(warnings, null, 2));
if (errors.length) {
  console.error('MYTOOLX_SEO_AUDIT_FAILED ' + JSON.stringify(errors, null, 2));
  process.exit(1);
}
console.log('MYTOOLX_SEO_METADATA_AUDIT_PASSED');
