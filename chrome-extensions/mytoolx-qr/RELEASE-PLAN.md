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

Development is in progress on `chrome-extension-qr-mvp-2026-12`.

- Manifest V3 and JavaScript syntax validation: passed in GitHub Actions.
- Playwright extension smoke test: passed on the current Chromium-based test runtime in workflow run `48255656642`.
- The test generated a QR PNG, scanned it back to the exact original URL, round-tripped multilingual text including an emoji, verified the decoded link was not opened automatically, and confirmed the extension made no external HTTP(S) requests during QR work.
- ZIP packaging: passed. The archive has the extension manifest at its root.
- Tested package artifact: `mytoolx-qr-extension`, 82,956 bytes, available from the workflow run page until 23 December 2026.
- The development-branch privacy policy source includes a draft extension disclosure. The production branch's live privacy policy does not yet include this disclosure; it must be updated and verified before store submission, with separate approval for the production edit.
- Chrome Web Store screenshot: generated from the real extension popup at 1280 × 800 and uploaded as `mytoolx-qr-store-screenshot` in workflow run `48256556528` (available until 23 December 2026).
- Latest tested extension ZIP: `mytoolx-qr-extension`, 83,052 bytes, SHA-256 `94b37855fa3980c6b2ed16403b1d0b37a96f027761988f03d8783144717d89b8`, available from the same run until 23 December 2026.
- Remaining before release: manual loading in the user's installed stable Chrome, final permission/privacy and store asset review, production privacy-policy disclosure update after approval, user-controlled developer registration/payment and store submission, and separate approval for live website promotion.

No production files have been changed. No merge, deployment, store registration, payment or publication has occurred.
