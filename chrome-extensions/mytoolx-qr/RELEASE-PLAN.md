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

- [x] Automated QA workflow passes.
- [ ] Manual stable-Chrome install and functional test by the publisher.
- [ ] Final security and permission review.
- [ ] Final third-party library licence review.
- [ ] Final accessibility and popup UX review.
- [ ] Chrome Web Store listing assets and declarations completed.
- [ ] Google Payments / developer account verification completed.
- [ ] Publisher submits the item for Chrome Web Store review.
- [ ] Chrome Web Store review is approved.
- [ ] User explicitly approves site-wide live-page promotion before any production edit.

## Current status (updated 9 December 2026)

Version 2.0.0 is prepared on development branch `chrome-extension-qr-mvp-2026-12`.

### Source and automated QA

- The 128 × 128 PNG extension icon had been found truncated/corrupt after the Chrome Web Store package validation error. It was rebuilt from the surviving 48 × 48 source icon. The icon-only repair was committed as `8b1efe312b1dd4f45e5a1382d17bce5d672da480`.
- The repair was pushed to `chrome-extension-qr-mvp-2026-12`.
- GitHub Actions workflow run #47, ID `48292174677`, for commit `8b1efe312b1dd4f45e5a1382d17bce5d672da480`, completed with conclusion `success`.
- The QA job passed Manifest V3 and JavaScript syntax validation, Playwright browser smoke testing, store screenshot composition, ZIP packaging, and artifact upload.
- Extension ZIP artifact: `mytoolx-qr-extension`, artifact ID `16277162423`, 86,569 bytes, SHA-256 `28f866e188702ab835793c3d92370d15cf20be6aed87eb427f5164aa25c913ba`. GitHub artifact expiry: 23 December 2026.
- Store screenshot artifact: `mytoolx-qr-store-screenshot`, artifact ID `16277776832`, 193,219 bytes, SHA-256 `c43a48ad75de9849ee34c98139ed780a1463494ea8ade9f758ad8865f9a5d65b`. GitHub artifact expiry: 23 December 2026.
- Automated QA passing does not replace the publisher's manual install and test in their own stable Chrome browser.

### Product and privacy position

- The extension remains permanently free: no subscriptions, paid features, premium tier, in-extension advertising, or extension usage tracking.
- QR generation and image scanning are performed locally. The extension does not upload QR content or selected images to MyToolX servers.
- Current-page URL access occurs only after the user invokes the extension and chooses the Current Page action, using the limited `activeTab` permission.
- Sharing is user initiated through the browser/device native sharing interface. Decoded website links are opened only after the user explicitly chooses to open them.
- Do not expand permissions or add analytics/telemetry without a separate review and explicit approval.
- Website Privacy Policy and Terms source files were previously amended on `safe-maintenance-audit` to describe the extension. Production deployment of those policy changes has not been independently verified; do not claim that the live policy pages contain the updates until checked.

### Chrome Web Store listing progress

The publisher has opened the Chrome Web Store Developer Dashboard and is preparing the listing in Draft.

Fields visible as populated in the publisher's 9 December 2026 dashboard update:
- Title: `MyToolX QR Code Generator & Scanner`.
- Summary: `Create, customize, share and scan QR codes locally in your browser.`.
- Category currently selected in the dashboard: `Tools` (earlier recommendation was Productivity; do not change without reviewing the available category choices with the publisher).
- Language: English (United States).
- Homepage URL: `https://mytoolx.org/`.
- Support URL: `https://mytoolx.org/contact.html`.
- Official URL field displays `https://mytoolx.org/`. Ownership/verification selection status has not been independently confirmed.
- The description field showed only 67 characters at the time of the dashboard screenshot. A complete expanded description was subsequently provided to the publisher in chat; whether it has been pasted and saved in the dashboard is not yet confirmed.
- The Store icon upload and Screenshot 1 upload areas appeared empty in the latest dashboard details. Upload status must be checked.
- Small promo tile (440 × 280) has no explicit optional label in the shown dashboard; do not assume it is optional until the dashboard accepts the listing without it.
- Marquee promo tile (1400 × 560) is explicitly marked optional and may be left blank.
- Promo video is optional and may be left blank.
- Mature-content choice and Item support toggle state have not been confirmed as saved.
- The user was advised to keep Email and Web notifications enabled for review completion, support issues, staged items, and publication events; actual toggle state has not been confirmed.
- The publisher reports that Google Payments / developer account verification is still pending. The listing remains Draft; preview and submission are currently unavailable to the publisher.
- No Chrome Web Store submission, review, approval, or publication has occurred.

### Next actions

1. Wait for Google Payments / developer account verification to complete. The publisher must handle any Google account verification directly in their own authenticated dashboard.
2. While waiting, finish and save the full listing description; confirm the store icon and at least one screenshot are uploaded. Use the latest QA screenshot artifact, not an unverified local copy.
3. Confirm the small promo tile requirement in the dashboard. Leave the explicitly optional marquee tile and promo video blank.
4. Confirm Mature content = No, review the Item support setting (account-wide impact), and verify notification preferences.
5. Perform a manual install and functional test in stable Chrome.
6. After verification, preview the listing, review every field and privacy declaration, and have the publisher personally submit it for review only after explicit approval.
7. Do not merge this development branch, publish the extension, change the production website, or add a website promotion component without the user's explicit approval.

The Chrome Web Store submission must be made from the publisher's authenticated Developer Dashboard. Do not request or share the user's Google password or 2-Step Verification codes.
