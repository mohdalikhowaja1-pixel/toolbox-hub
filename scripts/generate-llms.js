#!/usr/bin/env node
'use strict';

// Generate the root llms.txt from the existing EN, ES and FR tool pages.
// No dependencies are required. Run from any working directory:
//   node scripts/generate-llms.js

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SITE_ORIGIN = 'https://mytoolx.org';
const LOCALES = [
  { code: 'en', prefix: '', label: 'English tools' },
  { code: 'es', prefix: 'es/', label: 'Herramientas en español' },
  { code: 'fr', prefix: 'fr/', label: 'Outils en français' },
];

const TOOL_PAGES = [
  'cv-maker.html',
  'typing-test.html',
  'reaction-time-test.html',
  'word-scramble.html',
  'image-compressor.html',
  'grammar-checker.html',
  'prompt-studio.html',
  'ai-bio-generator.html',
  'article-outline.html',
  'text-suite.html',
  'love-calculator.html',
  'math-sprint.html',
  'wordstorm.html',
  'fee-calculator.html',
  'sip-calculator.html',
  'loan-emi.html',
  'json-formatter.html',
  'base64-tool.html',
  'color-converter.html',
  'qr-code-generator.html',
  'password-generator.html',
  'unit-converter.html',
  'text-summarizer.html',
];

function decodeEntities(value) {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function parseAttributes(tag) {
  const attrs = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match;
  while ((match = pattern.exec(tag))) {
    attrs[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attrs;
}

function extractPage(html, relativePath) {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1].replace(/<[^>]*>/g, '').trim()) : '';

  let description = '';
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    if ((attrs.name || '').toLowerCase() === 'description') {
      description = (attrs.content || '').trim();
      break;
    }
  }

  let canonical = '';
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    const rel = (attrs.rel || '').toLowerCase().split(/\s+/);
    if (rel.includes('canonical')) {
      canonical = (attrs.href || '').trim();
      break;
    }
  }

  const expectedCanonical = SITE_ORIGIN + '/' + relativePath.replace(/\\/g, '/');
  return { title, description, canonical, expectedCanonical, relativePath };
}

function main() {
  const pages = [];
  const errors = [];
  const seenCanonicals = new Map();

  for (const locale of LOCALES) {
    for (const page of TOOL_PAGES) {
      const relativePath = locale.prefix + page;
      const absolutePath = path.join(ROOT, ...relativePath.split('/'));
      let html;

      try {
        html = fs.readFileSync(absolutePath, 'utf8');
      } catch (error) {
        errors.push(`[MISSING FILE] ${relativePath}: ${error.message}`);
        continue;
      }

      const data = extractPage(html, relativePath);
      if (!data.title) errors.push(`[MISSING TITLE] ${relativePath}`);
      if (!data.description) errors.push(`[MISSING META DESCRIPTION] ${relativePath}`);
      if (!data.canonical) errors.push(`[MISSING CANONICAL URL] ${relativePath}`);
      if (data.canonical && data.canonical !== data.expectedCanonical) {
        errors.push(`[CANONICAL MISMATCH] ${relativePath}: expected ${data.expectedCanonical}, found ${data.canonical}`);
      }
      if (data.canonical) {
        if (seenCanonicals.has(data.canonical)) {
          errors.push(`[DUPLICATE CANONICAL] ${data.canonical} appears in ${seenCanonicals.get(data.canonical)} and ${relativePath}`);
        } else {
          seenCanonicals.set(data.canonical, relativePath);
        }
      }
      pages.push({ ...data, locale: locale.code });
    }
  }

  const expectedCount = LOCALES.length * TOOL_PAGES.length;
  if (pages.length !== expectedCount) {
    errors.push(`[INVENTORY MISMATCH] Expected ${expectedCount} pages, inspected ${pages.length}`);
  }

  if (errors.length) {
    console.error('\nllms.txt generation failed. No output file was written.');
    for (const error of errors) console.error(' - ' + error);
    console.error(`\nChecked ${pages.length}/${expectedCount} expected pages; found ${errors.length} issue(s).`);
    process.exitCode = 1;
    return;
  }

  const sections = [
    '# MyToolX',
    '',
    '> Free online tools for writing, productivity, finance, images, text and everyday tasks. Tool pages describe their own processing method and any external services used.',
    '',
    '> Google Search does not use llms.txt; this file serves AI assistants.',
    '',
    '## Website',
    '',
    '- [MyToolX homepage](https://mytoolx.org/): Browse the collection of free online tools.',
    '- [About MyToolX](https://mytoolx.org/about.html)',
    '- [Contact](https://mytoolx.org/contact.html)',
    '',
  ];

  for (const locale of LOCALES) {
    sections.push(`## ${locale.label}`, '');
    for (const page of pages.filter(item => item.locale === locale.code)) {
      sections.push(`- [${page.title}](${page.canonical}): ${page.description}`);
    }
    sections.push('');
  }

  const output = sections.join('\n').trimEnd() + '\n';
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), output, 'utf8');
  console.log(`Generated llms.txt with ${pages.length} validated tool pages across ${LOCALES.length} locales.`);
}

main();
