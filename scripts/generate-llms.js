#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const SITE_ORIGIN = 'https://mytoolx.org';
const LOCALES = [
  { code: 'en', prefix: '', label: 'English tools' },
  { code: 'es', prefix: 'es/', label: 'Herramientas en español' },
  { code: 'fr', prefix: 'fr/', label: 'Outils en français' }
];
const SITE_PAGES = [
  { path: 'index.html', url: SITE_ORIGIN + '/', label: 'MyToolX homepage' },
  { path: 'about.html', url: SITE_ORIGIN + '/about.html', label: 'About MyToolX' },
  { path: 'contact.html', url: SITE_ORIGIN + '/contact.html', label: 'Contact MyToolX' }
];
const TOOL_PAGES = [
  'cv-maker.html','typing-test.html','reaction-time-test.html','word-scramble.html',
  'image-compressor.html','grammar-checker.html','prompt-studio.html','ai-bio-generator.html',
  'article-outline.html','text-suite.html','love-calculator.html','math-sprint.html',
  'wordstorm.html','fee-calculator.html','sip-calculator.html','loan-emi.html',
  'json-formatter.html','base64-tool.html','color-converter.html','qr-code-generator.html',
  'password-generator.html','unit-converter.html','text-summarizer.html'
];
// Reserve for lower-priority tools as the catalogue grows. These are validated
// exactly like primary tools and rendered under an optional section.
const OPTIONAL_TOOL_PAGES = [];

function decodeEntities(value) {
  return value.replace(/&amp;/gi,'&').replace(/&quot;/gi,'"')
    .replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')
    .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));
}
function parseAttributes(tag) {
  const attrs = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match;
  while ((match=pattern.exec(tag))) attrs[match[1].toLowerCase()]=decodeEntities(match[2]??match[3]??match[4]??'');
  return attrs;
}
function extractPage(html, relativePath) {
  const tm=html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  const title=tm?decodeEntities(tm[1].replace(/<[^>]*>/g,'').trim()).replace(/\s*\|\s*MyToolX\s*$/i,'').trim():'';
  let description='',canonical='';
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a=parseAttributes(m[0]);
    if ((a.name||'').toLowerCase()==='description') { description=(a.content||'').trim(); break; }
  }
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const a=parseAttributes(m[0]);
    if ((a.rel||'').toLowerCase().split(/\s+/).includes('canonical')) { canonical=(a.href||'').trim(); break; }
  }
  const normalized=relativePath.replace(/\\/g,'/');
  const expectedCanonical=normalized==='index.html'?SITE_ORIGIN+'/':SITE_ORIGIN+'/'+normalized;
  return {title,description,canonical,expectedCanonical,relativePath:normalized};
}
function readAndValidate(relativePath,errors,seen) {
  const absolute=path.join(ROOT,...relativePath.split('/'));
  let html;
  try { html=fs.readFileSync(absolute,'utf8'); }
  catch(e) { errors.push('[MISSING FILE] '+relativePath+': '+e.message); return null; }
  const d=extractPage(html,relativePath);
  if (!d.title) errors.push('[MISSING TITLE] '+relativePath);
  if (!d.description) errors.push('[MISSING META DESCRIPTION] '+relativePath);
  if (!d.canonical) errors.push('[MISSING CANONICAL URL] '+relativePath);
  if (d.canonical && d.canonical!==d.expectedCanonical) errors.push('[CANONICAL MISMATCH] '+relativePath+': expected '+d.expectedCanonical+', found '+d.canonical);
  if (d.canonical) {
    if (seen.has(d.canonical)) errors.push('[DUPLICATE CANONICAL] '+d.canonical+' appears in '+seen.get(d.canonical)+' and '+relativePath);
    else seen.set(d.canonical,relativePath);
  }
  return Object.assign({},d,{html});
}
function buildInventory(errors) {
  const seen=new Map();
  const site=SITE_PAGES.map(p=>Object.assign({},p,readAndValidate(p.path,errors,seen)));
  const primary=[],optional=[];
  for (const locale of LOCALES) {
    for (const page of TOOL_PAGES) {
      const rel=locale.prefix+page, data=readAndValidate(rel,errors,seen);
      if (data) primary.push(Object.assign({},data,{locale:locale.code}));
    }
    for (const page of OPTIONAL_TOOL_PAGES) {
      const rel=locale.prefix+page, data=readAndValidate(rel,errors,seen);
      if (data) optional.push(Object.assign({},data,{locale:locale.code}));
    }
  }
  const expected=SITE_PAGES.length+LOCALES.length*(TOOL_PAGES.length+OPTIONAL_TOOL_PAGES.length);
  const inspected=site.filter(Boolean).length+primary.length+optional.length;
  if (inspected!==expected) errors.push('[INVENTORY MISMATCH] Expected '+expected+' pages, inspected '+inspected);
  return {site,primary,optional,expected,inspected};
}
function render(inv) {
  const out=[
    '# MyToolX','',
    '> Free online tools for writing, productivity, finance, images, text and everyday tasks. Processing methods and external services are explained on each tool page. Google Search does not use llms.txt; this file is an optional discovery aid for AI assistants, with no guaranteed ranking or citation lift.',
    '','## Website',''
  ];
  for (const p of inv.site) out.push('- ['+p.label+']('+p.url+')');
  out.push('');
  for (const locale of LOCALES) {
    out.push('## '+locale.label,'');
    for (const p of inv.primary.filter(x=>x.locale===locale.code)) out.push('- ['+p.title+']('+p.canonical+'): '+p.description);
    out.push('');
  }
  if (inv.optional.length) {
    out.push('## Optional','');
    for (const locale of LOCALES) for (const p of inv.optional.filter(x=>x.locale===locale.code))
      out.push('- ['+p.title+']('+p.canonical+'): '+p.description);
    out.push('');
  }
  return out.join('\n').trimEnd()+'\n';
}
function main() {
  const errors=[],inv=buildInventory(errors);
  if (errors.length) {
    console.error('\nllms.txt generation failed. No output file was written.');
    for (const e of errors) console.error(' - '+e);
    console.error('\nChecked '+inv.inspected+'/'+inv.expected+' expected URLs; found '+errors.length+' issue(s).');
    process.exitCode=1; return;
  }
  fs.writeFileSync(path.join(ROOT,'llms.txt'),render(inv),'utf8');
  console.log('Generated llms.txt: '+inv.inspected+'/'+inv.expected+' URLs validated (3 website pages, '+inv.primary.length+' primary tool pages'+(inv.optional.length?', '+inv.optional.length+' optional tool pages':'')+').');
}
if (require.main===module) main();
module.exports={ROOT,SITE_ORIGIN,LOCALES,SITE_PAGES,TOOL_PAGES,OPTIONAL_TOOL_PAGES,extractPage,buildInventory,render};
