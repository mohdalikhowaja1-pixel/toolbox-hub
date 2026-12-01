# MyToolX Performance Optimization Handover

Date: 2026-12-01
Working branch: `multilingual-expansion`
Publishing branch: `safe-maintenance-audit`
Production status: unchanged. No live files, publishing branch, or `main` changes were made during this investigation.

## User requirements

- Improve mobile performance before starting Search Console and Bing Webmaster indexing work.
- Preserve the quality and visual appearance of all product images.
- Do not risk the live website, current page design, language switcher, app logic, analytics, or advertising behavior.
- Keep original full-resolution product artwork intact.
- Do not merge or deploy without explicit user approval.

## Performance reports reviewed

### PageSpeed Insights report supplied by the user
Report generated 2026-11-30.

- Desktop Performance: 95/100.
- Mobile Performance: 71/100.
- Desktop FCP: 0.3 s; LCP: 0.3 s; Speed Index: 0.8 s; TBT: 180 ms; CLS: 0.001.
- Mobile FCP: 4.4 s; LCP: 4.4 s; Speed Index: 5.9 s; TBT: 80 ms; CLS: 0.
- Estimated mobile opportunities: image delivery approximately 2,652 KiB; cache lifetimes approximately 2,489 KiB; unused JavaScript approximately 260 KiB; render-blocking requests approximately 150 ms.
- Mobile page transfer reported at approximately 3,285 KiB.
- Field Core Web Vitals data was not supplied in that report.

### OpenSEO audit
Project: MyToolX
Project ID: `a06f3993-de74-440a-865a-0f40f678f61e`
Audit ID: `182f952a-a667-400f-94eb-745b7b90a3b5`
Audit completed 2026-12-01; 50 of 50 configured crawl pages checked.

- Homepage desktop Lighthouse Performance: 99/100.
- Accessibility: 96/100; Best Practices: 100/100; SEO: 100/100.
- Desktop LCP: 833.5 ms; TTFB: 139 ms; CLS: 0.00136.
- Mobile Lighthouse results were unavailable because the audit exhausted its OpenSEO credits. Do not report these as passed.
- Desktop Lighthouse found approximately 277 KiB of unused JavaScript. Main listed sources were AdSense (about 138 KiB wasted), Google Tag Manager/gtag (about 77 KiB), and Funding Choices (about 38 KiB).
- Desktop cache-lifetime opportunity was approximately 28 KiB and included styles.css, lang-switcher.js, and a third-party AdSense script.
- Render-blocking requests included styles.css and lang-switcher.css.
- No slow-response issues were reported in this crawl.
- The crawler reached its 50-page limit; 119 URLs were not crawled.
- Separate non-performance SEO notes: 15 heading-order skips, 11 meta descriptions over the recommended length, and 6 title tags over the recommended length. These should be handled as a separate SEO cleanup batch, not mixed into performance changes.

## Source inspection findings

### Language switcher
- `lang-switcher.js` is approximately 2 KiB.
- It does not perform network availability probes or fetch checks.
- It reads the reciprocal hreflang links and navigates to the matching language path on the current origin.
- Do not rewrite it merely to chase a PageSpeed score. A language change performs a normal page navigation; perceived delay may be destination-page loading rather than switcher execution. Verify on mobile before changing behavior.

### Product images
The four product cover assets used on the homepages and Premium pages were inspected from GitHub on both `multilingual-expansion` and `safe-maintenance-audit`. The blob SHAs match across those branches.

Important binary-format finding: despite their `.webp` filenames, all four checked files begin with the JPEG signature (`FF D8 FF`) and their JPEG SOF headers identify them as JPEG images. This is a byte-level source finding; it is not an HTTP response-header measurement.

| Asset | Bytes | Approx. size | JPEG dimensions |
|---|---:|---:|---:|
| `cv-bundle-cover.webp` | 681,668 | 666 KiB | 1376 × 768 |
| `excel-bundle-cover.webp` | 612,562 | 598 KiB | 1376 × 768 |
| `freelancer-kit-thumbnail.webp` | 626,322 | 612 KiB | 1408 × 768 |
| `ai-vault-cover.webp` | 824,319 | 805 KiB | 1408 × 768 |

Combined source size: 2,744,871 bytes (approximately 2.62 MiB), close to the PageSpeed mobile image-delivery estimate.

- All four assets are used by the English, Spanish, and French homepage teaser cards.
- The same original assets are also used on the three Premium pages and in their product structured data.
- Homepage teaser image elements use lazy loading and have no responsive `srcset`.
- Original images must not be overwritten, recompressed in place, or replaced with visibly degraded versions.

## Safe optimization plan

1. Preserve the four original product-cover assets and all Premium page references.
2. Produce separate homepage-only responsive derivatives from the original sources. Candidate target: approximately 640 px wide, maintaining each original aspect ratio, with high-quality WebP encoding (start around quality 92–95, then visually and objectively compare).
3. Check the generated derivatives against the originals at actual mobile and desktop card sizes. Reject any version showing visible text, edge, color, or detail degradation. Record dimensions, format, byte savings, and quality comparison.
4. Update only the three homepage files (English root, `es/index.html`, `fr/index.html`) to use the derived thumbnail assets, with appropriate intrinsic dimensions and responsive loading. Keep Premium pages and original structured-data image URLs unchanged.
5. Do not change AdSense, Funding Choices, Google Tag Manager, analytics event timing, or consent behavior solely to improve Lighthouse. Their behavior and revenue/measurement implications must be protected.
6. Keep CSS render-blocking behavior unless a tested critical-CSS strategy proves safe. Do not use asynchronous CSS loading that causes flashes or layout shifts.
7. Test all three homepages on desktop and mobile, including image visual quality, no broken image requests, no layout shift, language switcher, theme toggle, console errors, and network failures.
8. Re-run the same PageSpeed mobile/desktop tests and compare like-for-like results. Do not promise a target score before measurement.
9. Update this handover with exact changed paths, blob/commit SHAs, measured byte savings, test results, and remaining issues.

## Release gate

No performance change has been made yet. The live website, publishing branch, and `main` remain unchanged. Any proposed performance batch must be committed only to `multilingual-expansion`, validated there, and held for explicit user approval before merge or deployment.

After performance work is complete and approved for release, proceed to Google Search Console and Bing Webmaster sitemap submission, crawl inspection, and indexing checks.


## Optimization batch 1 — source and hosting review (2026-12-01)

Branch head was verified before work: `multilingual-expansion` at `1adadc8bd1192d87a44ff42c0b72586c1150c3f3`. No source or production changes were made in this review.

### Homepage image references

The English, Spanish, and French homepage files each reference the same four large cover assets. All twelve image elements currently use `loading="lazy"`, but none declares intrinsic `width`/`height` or a responsive `srcset`.

- Root homepage: `index.html`
- Spanish homepage: `es/index.html`
- French homepage: `fr/index.html`

The image references and language-specific alt text were confirmed in all three files. Premium pages and product structured data also reference the original artwork, so originals must remain intact.

### Caching configuration review

The repository root contains no `_headers`, `_config.yml`, `netlify.toml`, `vercel.json`, Cloudflare configuration, or other recognized static-hosting header configuration. The project is published as a static GitHub Pages site.

Do not add a Netlify-style `_headers` file and assume it will work: GitHub Pages does not apply that file as a cache-header configuration. Cache-Control tuning therefore cannot safely be achieved by a simple repository-only header file. First establish whether an existing CDN/proxy controls the domain and whether its cache rules are user-managed. Do not change DNS, nameservers, CDN settings, or hosting provider as part of this batch without explicit approval.

### Work deliberately not applied

- No homepage image references were changed.
- No image files were overwritten or recompressed.
- No cache/header files were added.
- No CSS, JavaScript, advertising, analytics, language-switcher, or app logic was changed.
- No changes were made to `safe-maintenance-audit`, GitHub Pages publishing configuration, or `main`.

The four original binary image files could not be brought into the working environment in a form that permits a reliable visual quality comparison and generation of verified WebP derivatives during this pass. It would be unsafe to fabricate or substitute assets without that comparison. Image optimization remains pending until the original binaries can be processed and the output visually checked at actual card sizes.

### Next safe actions

1. Determine the active DNS/CDN path and whether a controllable cache policy already exists; do not alter it yet.
2. Obtain the original four image binaries in a processable working environment, create separate responsive WebP derivatives, and compare each visually against its original at mobile and desktop card sizes.
3. Add intrinsic image dimensions and responsive image sources to all three homepages only after the derivative assets pass quality review.
4. Run static validation and browser checks for EN/ES/FR homepages, then repeat mobile and desktop PageSpeed tests.
5. Keep all changes on `multilingual-expansion`; do not merge or deploy without explicit user approval.


### Live HTTP delivery and browser confirmation (2026-12-01)

A live HTTP-header inspection was completed for the homepage and all four cover images.

- Homepage and all four images returned HTTP/2 200.
- Homepage Content-Type: `text/html; charset=utf-8`; Content-Length: 92,005 bytes.
- Each cover image was delivered with HTTP Content-Type `image/webp`.
- Image Content-Length values: CV 681,668 bytes; Excel 612,562 bytes; Freelancer Kit 626,322 bytes; AI Vault 824,319 bytes.
- All five resources reported `Cache-Control: max-age=600` (10 minutes), `Age: 0`, and `x-cache: MISS` in that inspection.
- Headers identify GitHub Pages (`Server: GitHub.com`) with a Fastly/Varnish edge layer (`Via: 1.1 varnish`, `x-fastly-request-id`, `x-served-by`, `x-cache`).
- The observed cache MISS values are a snapshot of those requests; they do not prove that repeat requests never become cache hits.
- The response-header inspection did not reveal a user-controlled cache configuration. The repository itself has no supported header configuration. Do not add an inert `_headers` file. Any cache policy change would require an approved hosting/CDN capability or a hosting change, which is outside the current authorized scope.

A separate live browser inspection confirmed that all four cover images currently render successfully on the homepage, with no broken-image indicators. Each was displayed at approximately 149 × 138 CSS pixels in the inspected layout. The browser inspection could not expose intrinsic naturalWidth/naturalHeight values.

### Image format evidence note

The earlier repository byte-level inspection reported JPEG magic bytes in files whose names end in `.webp`. The live HTTP response headers, however, declare `Content-Type: image/webp`, and the browser inspection showed all four images rendering. These observations are not yet reconciled by a fresh byte-level inspection of the exact live response bodies. Treat the actual encoded format as requiring re-verification before conversion; do not rename or re-encode based only on the filename or header.

### Updated diagnosis

The live response-header inspection confirms a short 10-minute cache lifetime on both HTML and image assets. This is a real optimization lead, but GitHub Pages controls the response headers in the current hosting arrangement. The four cover images are validly loading in the browser but remain large in transfer size. Responsive, high-quality derivative assets remain the safest repository-level opportunity. No live files or hosting settings were changed.


## Development-only image preview tooling (2026-12-01)

Two files were added to `multilingual-expansion` only. The development branch head is now `9ba9b7b08303fe7e4fe48b95820a0b68b6bb6f2e`.

- `scripts/preview-homepage-image-optimization.cjs` — commit `86841ea6de8d3f177b17aff2935773af1bdf2fd6`.
- `.github/workflows/homepage-image-optimization-preview.yml` — commit `9ba9b7b08303fe7e4fe48b95820a0b68b6bb6f2e`.

The script reads the four original cover files without writing to them, records Sharp-detected source format, dimensions and signature bytes, and creates separate 480 px and 768 px WebP derivatives at quality 94 in a disposable preview folder. It emits a JSON report with byte counts and percentage reductions. The workflow is manual-only, uses read-only repository permissions, checks out the selected ref, installs Sharp in the runner temporary directory, and uploads the preview folder as a seven-day artifact. It has no commit, deploy, merge, or publishing step.

The workflow was verified in the development branch tree and its source was fetched back from GitHub. A browser attempt to dispatch it could not find the workflow in GitHub Actions. The workflow file exists on `multilingual-expansion`, but GitHub's manual workflow dispatch UI/API requires the workflow to be available from the repository's default branch. It was deliberately not copied to the default or publishing branch because that would exceed the development-only scope. No attempt was made to change branch defaults or production configuration.

### Current status and remaining gate

- Preview script and workflow committed on `multilingual-expansion`.
- Workflow dispatch is blocked while the workflow exists only on the non-default development branch.
- No derivative files have yet been generated or visually reviewed.
- No homepage HTML references, CSS, original image assets, Premium pages, structured data, publishing branch, or `main` were changed in this batch.
- The original four images remain unchanged.
- Do not treat the workflow as executed or image optimization as completed.

Safe next route: run the script from a local checkout of `multilingual-expansion` using Node.js and Sharp, or use an explicitly authorized isolated runner that can check out the development branch without modifying the default branch. Review all outputs visually at actual card dimensions and confirm byte signatures before changing any homepage references. Keep the original files intact. Only after review should the three homepage files be updated, tested, and measured. Any later merge/deployment still requires explicit user approval.
