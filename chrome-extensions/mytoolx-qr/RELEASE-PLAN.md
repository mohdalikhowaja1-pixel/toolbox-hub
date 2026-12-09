# MyToolX QR Extension Release Plan

## Product

MyToolX QR Code Generator & Scanner is a focused Manifest V3 Chrome extension. It generates QR codes from text or the active webpage and scans QR codes from user-selected images.

## Safety and architecture decisions

- Keep the extension isolated under `chrome-extensions/mytoolx-qr/`.
- Keep the website's root `manifest.json` unchanged; it is the existing PWA manifest.
- Use only the `activeTab` permission, granted after the user invokes the extension.
- Do not request all-sites access, browsing history, camera, storage, or network permissions.
- Bundle the QR generation and decoding libraries locally. No remote code or CDN dependency.
- Process QR content and selected images locally. Do not transmit content to MyToolX.
- Never auto-open decoded links; require an explicit user click.
- Preserve third-party library licence notices.

## MVP features

1. Generate a QR code from entered text or a URL.
2. Read the current webpage URL after the user clicks the extension and chooses the current-page action.
3. Preview and download a high-resolution PNG.
4. Copy the QR image where the browser clipboard API permits.
5. Scan QR codes from a selected or dropped image.
6. Copy decoded text.
7. Offer a separate, explicit action to open decoded HTTP/HTTPS links.
8. Support UTF-8 content, including supplementary Unicode characters and emoji.

## Test plan

- Manifest V3 and manifest JSON validation.
- JavaScript syntax validation for app code and bundled libraries.
- Chrome extension load test.
- QR generation from URL and plain text.
- High-resolution PNG download.
- Scan generated QR image and compare decoded content byte-for-byte.
- Multilingual and emoji round-trip test.
- Invalid image and unreadable QR handling.
- Large image rejection.
- Verify decoded links are not opened automatically.
- Verify no network requests are made by the extension.
- Check keyboard navigation, accessible labels, responsive popup layout and console errors.
- Manual test in current stable Chrome before release.

The branch contains a GitHub Actions workflow at `.github/workflows/mytoolx-qr-qa.yml` and a Playwright smoke test at `tests/extension-smoke.spec.cjs`. A green workflow and a successful manual Chrome test are required before packaging.

## Website promotion plan (not yet implemented)

After the extension is approved for store publication and a stable Chrome Web Store listing URL exists, prepare one localized site-wide promotion component for English, Spanish and French pages.

Recommended behaviour:
- A small, dismissible banner or footer promotion, not a blocking modal on every page load.
- Show a clear **Add to Chrome** link that opens the official Chrome Web Store listing.
- Explain the extension's purpose and local-processing privacy in one short sentence.
- Keep the promotion lightweight and accessible, with a visible close control.
- Do not claim the extension is installed; browser-side installation detection is not reliable enough to gate the message.
- Measure clicks only if the site's analytics policy and user disclosures permit it.

This site-wide production integration is intentionally deferred. It requires a separate explicit approval after extension testing and store publication.

## Release gates

- [ ] Automated QA workflow passes.
- [ ] Manual stable-Chrome test passes.
- [ ] Security and permission review passes.
- [ ] Library licence review passes.
- [ ] Accessibility and popup UX review passes.
- [ ] Chrome Web Store description, screenshots, icon and privacy disclosures are ready.
- [ ] User completes the one-time developer registration payment.
- [ ] User explicitly authorizes store submission.
- [ ] Chrome Web Store review is approved.
- [ ] User explicitly approves site-wide live-page promotion before any production edit.

## Current status

Version 2.0.0 is prepared on development branch `chrome-extension-qr-mvp-2026-12`.

- Automated QA passed in workflow run [48276064695](https://github.com/mohdalikhowaja1-pixel/toolbox-hub/actions/runs/48276064695), commit `0ab52856abfcfdf2f64237f54a125bd9d89114df`. Manifest V3 validation, JavaScript syntax checks, Playwright browser smoke test, screenshot composition, and ZIP packaging all passed.
- Latest extension ZIP artifact: [mytoolx-qr-extension](https://github.com/mohdalikhowaja1-pixel/toolbox-hub/actions/runs/48276064695), 86,572 bytes, SHA-256 `d278c4c6fad43c79e02b83faee11cdfc92c2d9c1bed1381454a2ea370af3c8cf`. Artifact expires 23 December 2026.
- Latest store screenshot artifact: [mytoolx-qr-store-screenshot](https://github.com/mohdalikhowaja1-pixel/toolbox-hub/actions/runs/48276064695). Artifact expires 23 December 2026.
- Website Privacy Policy and Terms of Service source files were amended on `safe-maintenance-audit` to describe the free extension, local processing, activeTab use, user-directed sharing, manual link opening, and absence of extension analytics or QR-content uploads. Production deployment of those policy changes has not yet been independently verified.
- README and Chrome Web Store listing draft now describe version 2.0.0 and the permanent free model. The native share-sheet handoff is disclosed accurately.
- The extension remains free permanently: no subscriptions, paid features, in-extension ads, or extension usage tracking.
- Remaining release gates: user completes a manual install and test in stable Chrome; publisher confirms their Chrome Web Store developer account and 2-Step Verification; user completes the Chrome Web Store dashboard privacy declarations, listing details, and submission. Google must review and approve the item before it can become public.
- No Chrome Web Store submission or publication has occurred. No extension merge, website promotion component, or extension deployment to the website has been performed.

The Chrome Web Store submission must be made from the publisher's authenticated Developer Dashboard. Do not request or share the user's Google password or 2-Step Verification codes. The publisher should review the final privacy declarations and click Submit for Review personally.
