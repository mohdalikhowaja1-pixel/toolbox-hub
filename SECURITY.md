# Security Policy

## Scope

This policy applies to the MyToolX website and the public source repository.

## Reporting a vulnerability

Please do not publish exploit details, personal data, credentials, or live user submissions in a public issue. Report suspected vulnerabilities privately through the repository owner's GitHub contact channel. Include the affected page or endpoint, the impact, and safe reproduction steps. Do not access, modify, or download other people's data while testing.

## Current security boundaries

MyToolX is a static GitHub Pages website. Browser-side validation and hidden form fields are not security boundaries. The Google Apps Script community endpoint is intentionally public so visitors can submit feedback and read approved community content. It must validate all submitted data server-side, limit abuse, and expose only approved public fields. Administrative spreadsheet access must remain private.

The public source repository may contain identifiers and endpoint URLs required by browser code. These are not credentials. Private keys, passwords, API tokens, spreadsheet edit links, and administrator credentials must never be committed to the repository or placed in frontend code.

## Release requirements

Before a security-related change is deployed:

1. Preserve a known-good backup and work on a review branch.
2. Review the complete frontend request and response contract before changing the Apps Script backend.
3. Test normal submissions, invalid inputs, oversized inputs, formula-like spreadsheet values, repeated submissions, approved-review reads, statistics, and top-feature reads.
4. Run the existing multilingual and browser regression checks.
5. Deploy only after the owner approves the verified release.

## Known limitations

A successful static code scan does not prove the website is secure. GitHub Pages does not provide arbitrary custom response headers through repository files alone. Strong edge rate limiting and response-header policies require a separately configured edge service. The public Apps Script endpoint also requires its own server-side hardening and deployment verification.

## Community backend hardening status

A hardened Apps Script replacement candidate is maintained at `security/Code.gs`. It adds strict server-side field validation, bounded public query parameters, canonical tool URLs, spreadsheet formula-injection protection, serialized sheet writes, and a short duplicate-submission window. It preserves the existing 16-column sheet layout and public response actions.

This candidate is not the live Apps Script deployment. It must be tested in the owner's Apps Script project and deployed as a new version only after the owner confirms the live sheet and API behavior. Keep the previous Apps Script deployment available for rollback.

Apps Script web-app requests do not provide a dependable visitor IP address to this handler. The duplicate-submission window therefore helps stop identical retries but is not a per-visitor rate limiter and cannot stop a determined sender who varies their payload. Strong per-IP throttling or CAPTCHA protection requires a separately configured edge proxy or verification service.
