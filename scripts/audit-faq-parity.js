const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();
const BASE = 'https://mytoolx.org';
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const errors = [];
const records = new Map();

function langOf(pathname) {
  return pathname === '/es/' || pathname.startsWith('/es/') ? 'es'
    : pathname === '/fr/' || pathname.startsWith('/fr/') ? 'fr' : 'en';
}
function fileOf(pathname) {
  if (pathname === '/') return 'index.html';
  if (pathname === '/es/' || pathname === '/fr/') return pathname.slice(1) + 'index.html';
  return pathname.replace(/^\\//, '');
}
function relativeOf(pathname) {
  if (pathname === '/' || pathname === '/es/' || pathname === '/fr/') return 'index.html';
  return pathname.replace(/^\\/(?:es|fr)\\//, '');
}
function typesOf(node) {
  const value = node && node['@type'];
  return Array.isArray(value) ? value : value ? [value] : [];
}
function walk(node, visit) {
  if (Array.isArray(node)) return node.forEach(item => walk(item, visit));
  if (!node || typeof node !== 'object') return;
  visit(node);
  Object.values(node).forEach(value => walk(value, visit));
}
function normalized(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ').replace(/\\s+/g, ' ').trim().toLocaleLowerCase();
}

const urls = [...sitemap.matchAll(/<loc>([^<]+)<\\/loc>/g)].map(match => match[1].trim());
for (const url of urls) {
  let parsed;
  try { parsed = new URL(url); } catch { errors.push('Invalid sitemap URL: ' + url); continue; }
  if (parsed.origin !== BASE) { errors.push('Unexpected sitemap origin: ' + url); continue; }
  const file = fileOf(parsed.pathname);
  const language = langOf(parsed.pathname);
  const relative = relativeOf(parsed.pathname);
  const fullPath = path.join(ROOT, file);
  if (!fs.existsSync(fullPath)) { errors.push('Missing sitemap file: ' + file); continue; }
  const source = fs.readFileSync(fullPath, 'utf8');
  const blocks = [...source.matchAll(/<script\\b[^>]*type=["']application\\/ld\\+json["'][^>]*>([\\s\\S]*?)<\\/script>/gi)];
  const faqNodes = [];
  for (let i = 0; i < blocks.length; i++) {
    try {
      walk(JSON.parse(blocks[i][1]), node => {
        if (typesOf(node).includes('FAQPage')) faqNodes.push({ node, block: i });
      });
    } catch (error) {
      errors.push(file + ': invalid JSON-LD while checking FAQ parity: ' + error.message);
    }
  }
  const questions = [];
  for (const { node, block } of faqNodes) {
    if (!Array.isArray(node.mainEntity) || !node.mainEntity.length) {
      errors.push(file + ': FAQPage block ' + block + ' must contain a non-empty mainEntity array');
      continue;
    }
    for (const question of node.mainEntity) {
      if (!typesOf(question).includes('Question') || !String(question.name || '').trim()) {
        errors.push(file + ': FAQPage block ' + block + ' contains an invalid Question or missing question name');
        continue;
      }
      const answer = question.acceptedAnswer;
      if (!answer || !typesOf(answer).includes('Answer') || !String(answer.text || '').trim()) {
        errors.push(file + ': FAQ question "' + question.name + '" has no valid acceptedAnswer text');
        continue;
      }
      questions.push(normalized(question.name));
    }
  }
  const unique = new Set(questions);
  if (unique.size !== questions.length) errors.push(file + ': duplicate FAQ question names in structured data');
  records.set(language + '|' + relative, { file, language, relative, faqBlocks: faqNodes.length, questionCount: questions.length });
}

const triplets = new Map();
for (const record of records.values()) {
  if (!triplets.has(record.relative)) triplets.set(record.relative, {});
  triplets.get(record.relative)[record.language] = record;
}
const parity = [];
for (const [relative, group] of triplets) {
  if (!group.en || !group.es || !group.fr) {
    errors.push(relative + ': missing one or more language versions during FAQ parity audit');
    continue;
  }
  const counts = ['en', 'es', 'fr'].map(lang => group[lang].questionCount);
  if (new Set(counts).size > 1) {
    errors.push(relative + ': FAQ question count differs across EN/ES/FR (' + counts.join('/') + ')');
  }
  if (counts.some(Boolean)) parity.push({
    page: relative,
    en: counts[0],
    es: counts[1],
    fr: counts[2]
  });
}
const schemaPages = [...records.values()].filter(record => record.questionCount > 0).length;
console.log('MYTOOLX_FAQ_AUDIT ' + JSON.stringify({
  sitemapPages: records.size,
  triplets: triplets.size,
  pagesWithFaqSchema: schemaPages,
  localizedFaqTriplets: parity.length,
  faqParity: parity,
  errors: errors.length
}, null, 2));
if (errors.length) {
  console.error('MYTOOLX_FAQ_AUDIT_FAILED ' + JSON.stringify(errors, null, 2));
  process.exit(1);
}
console.log('MYTOOLX_FAQ_AUDIT_PASSED');
