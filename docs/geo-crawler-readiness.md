# MyToolX crawler and AI discovery readiness

## Scope

This work adds a root-level `llms.txt` file generated from the existing 23 tool pages in English, Spanish and French. It does not add or rename HTML URLs, alter the sitemap, change robots.txt, or modify tool execution logic.

## Crawler access

The existing `robots.txt` is intentionally unchanged:

```
User-agent: *
Allow: /

Sitemap: https://mytoolx.org/sitemap.xml
```

This broad rule permits both OAI-SearchBot and GPTBot. They are separate crawlers: OAI-SearchBot is used for ChatGPT search discovery, while GPTBot is associated with OpenAI crawling that may be used for model improvement. The current policy permits both. Any future decision to restrict GPTBot should be made separately and explicitly.

A robots.txt allow rule is not proof that a crawler can reach the site. Hosting, CDN and WAF access logs are the operational source of truth for actual requests, status codes, rate limits and blocks. Review those logs where the hosting provider exposes them. Do not infer crawler access from robots.txt alone.

## llms.txt expectations

Google Search does not use llms.txt; this file serves AI assistants. It is a discovery aid and does not guarantee crawling, indexing, ranking, citations or traffic.

## Generator validation

Run:

```sh
node scripts/generate-llms.js
```

The dependency-free generator checks all 69 expected tool pages. It reports missing files, titles, meta descriptions, missing canonical URLs, canonical mismatches and duplicate canonical URLs. Any issue causes a non-zero exit status, and the script does not overwrite llms.txt when validation fails.

## Protected items

- Existing robots.txt rules
- Existing sitemap.xml and all indexed HTML URLs
- Canonical and hreflang tags
- Header, footer, styling and theme
- Tool functionality, forms, API payloads and integrations
- Existing structured data, except for separately approved future corrections

## Verification still required before production

- Run the generator from a clean checkout and confirm exactly 69 pages validate.
- Confirm llms.txt contains 23 entries for each language.
- Run existing site SEO and multilingual validators.
- Verify the preview deployment and inspect hosting/WAF logs if available.
- Do not merge or deploy without owner approval.

## Automated verification

The GitHub Actions workflow `.github/workflows/ai-crawler-validation.yml` runs on pushes to the feature branch and pull requests targeting the maintenance branch. It checks generator syntax, validates all 69 page metadata records, regenerates `llms.txt` from the actual HTML metadata, runs the existing multilingual and SEO validators, checks sitemap XML, and confirms the robots.txt policy is unchanged. If generated `llms.txt` differs, the workflow commits the exact generated file back to the feature branch. This keeps the published discovery file synchronized with the page metadata.

The CI commit step rebases against the latest feature-branch head before pushing the generated file, so simultaneous documentation or workflow commits do not cause a non-fast-forward failure.

The CI also performs negative tests by temporarily removing a title, meta description and canonical tag from a disposable runner copy. Each case must fail with the matching diagnostic, and the existing llms.txt must remain unchanged.
