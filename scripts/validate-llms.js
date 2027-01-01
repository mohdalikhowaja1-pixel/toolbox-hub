#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {ROOT,SITE_ORIGIN,LOCALES,SITE_PAGES,TOOL_PAGES,OPTIONAL_TOOL_PAGES,GUIDE_PAGES,decodeEntities,escapeMetadata,escapeMarkdownLabel,buildInventory,render}=require('./generate-llms');

function validateMetadataSafety(){
  assert.equal(decodeEntities('&amp;lt;script&amp;gt;'), '&lt;script&gt;',
    'nested entities must be decoded only once');
  assert.equal(decodeEntities('&#x3C;script&#x3E;'), '<script>',
    'numeric entities must decode correctly');
  assert.equal(escapeMetadata('<script>alert(1)</script>\n- injected'),
    '‹script›alert(1)‹/script› - injected',
    'metadata must replace HTML delimiters and neutralize line breaks');
  assert.equal(escapeMarkdownLabel('name] [other]'),
    'name\\] \\[other\\]',
    'Markdown link labels must escape square brackets');
}

function fail(errors,message){errors.push(message);}
function validateClaims(inventory,errors){
  const byPath=new Map();
  for(const p of inventory.primary.concat(inventory.optional)) byPath.set(p.relativePath,p.html);
  const feeChecks=[
    ['fee-calculator.html',/(US domestic|United States)/i,/\bUSD\b/i],
    ['es/fee-calculator.html',/(Estados Unidos|EE\. UU\.)/i,/\bUSD\b/i],
    ['fr/fee-calculator.html',/(États-Unis|Etats-Unis)/i,/\bUSD\b/i]
  ];
  for(const item of feeChecks){
    const html=byPath.get(item[0])||'';
    if(!item[1].test(html)) fail(errors,'[FEE CLAIM] '+item[0]+' must visibly identify US domestic pricing.');
    if(!item[2].test(html)) fail(errors,'[FEE CLAIM] '+item[0]+' must visibly identify USD pricing.');
  }
  const privacyChecks=[
    ['privacy.html',/Many tools process data in your browser/i,/Some features send|selected features use external services/i],
    ['es/privacy.html',/Muchas herramientas.*procesan.*en tu navegador/i,/Algunas.*servicio externo|algunas funciones utilizan servicios externos/i],
    ['fr/privacy.html',/De nombreux outils.*traitent.*dans votre navigateur/i,/Certaines.*service externe|certaines fonctionnalités utilisent des services externes/i]
  ];
  for(const item of privacyChecks){
    let html='';
    try{html=fs.readFileSync(path.join(ROOT,item[0]),'utf8');}
    catch(e){fail(errors,'[MISSING PRIVACY FILE] '+item[0]+': '+e.message);continue;}
    if(!item[1].test(html)) fail(errors,'[PRIVACY CLAIM] '+item[0]+' is missing the qualified local-processing statement.');
    if(!item[2].test(html)) fail(errors,'[PRIVACY CLAIM] '+item[0]+' is missing the external-service exception.');
  }
}
function main(){
  const errors=[],inventory=buildInventory(errors);
  const file=path.join(ROOT,'llms.txt');
  let actual='';
  try{actual=fs.readFileSync(file,'utf8');}
  catch(e){fail(errors,'[MISSING OUTPUT] llms.txt: '+e.message);}
  const expected=render(inventory);
  if(actual!==expected) fail(errors,'[OUTPUT MISMATCH] llms.txt does not exactly match validated repository metadata. Run node scripts/generate-llms.js.');
  const linkCount=(actual.match(/^\- \[[^\]]+\]\(https:\/\/mytoolx\.org\//gm)||[]).length;
  if(linkCount!==78) fail(errors,'[URL COUNT] Expected exactly 78 listed URLs, found '+linkCount+'.');
  if((actual.match(/^>/gm)||[]).length!==1) fail(errors,'[SUMMARY BLOCKQUOTE] Expected exactly one top summary blockquote.');
  if(/^\- \[[^\]]+\s+\|\s+MyToolX\]/m.test(actual)) fail(errors,'[LINK TITLE] Redundant "| MyToolX" suffix remains in a link title.');
  validateMetadataSafety();
  validateClaims(inventory,errors);
  if(errors.length){
    console.error('llms.txt validation FAILED');
    for(const e of errors) console.error(' - '+e);
    console.error('Checked '+inventory.inspected+'/'+inventory.expected+' repository URLs; '+errors.length+' issue(s).');
    process.exitCode=1;return;
  }
  console.log('PASS: '+inventory.inspected+'/'+inventory.expected+' repository URLs exist and have title, meta description and matching canonical URL.');
  console.log('PASS: llms.txt contains exactly 78 unique links, one summary blockquote and no redundant brand suffixes.');
  console.log('PASS: EN, ES and FR fee pages visibly disclose US domestic pricing and USD.');
  console.log('PASS: EN, ES and FR privacy pages qualify local processing and disclose external-service exceptions.');
  console.log('PASS: metadata entity decoding is single-pass and hostile HTML/Markdown metadata is neutralized.');
  console.log('PASS: optional lower-priority tool section is supported by scripts/generate-llms.js.');
}
if(require.main===module) main();
