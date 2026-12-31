# MyToolX crawler and AI discovery readiness

## Priority order

AI discovery work is prioritized in this order:

1. Confirm that important crawlers can actually reach the website. The public robots.txt policy is only one part of this check; hosting, CDN and WAF rules must also permit requests.
2. Make each tool page useful immediately. Put a concise, accurate answer near the top that explains what the tool does, its main limitation and any external service involved.
3. Preserve and maintain existing structured data. Keep WebApplication descriptions aligned with visible functionality and keep FAQPage answers aligned with visible FAQs. Do not add FAQ markup solely to pursue FAQ rich results or assume Google will display them.
4. Keep llms.txt as low-priority supporting metadata. It is optional discovery context for AI assistants, not a ranking mechanism and not a guarantee of crawling, indexing, citations or traffic.

## Scope

The root llms.txt is generated from 69 tool pages in English, Spanish and French, plus the homepage, About page and Contact page. The expected inventory is 72 URLs. No HTML URLs are added or renamed by this implementation.

## Crawler access

The existing robots.txt is intentionally unchanged:

```
User-agent: *
Allow: /

Sitemap: https://mytoolx.org/sitemap.xml
```

The wildcard allow rule permits OAI-SearchBot and Bingbot at the robots.txt layer. OAI-SearchBot is used for ChatGPT search discovery. GPTBot is a separate crawler associated with OpenAI model improvement and is not a substitute for OAI-SearchBot. Bingbot is Microsoft's search crawler.

A robots.txt allow rule is not proof that a crawler can reach the site. Hosting, CDN and WAF access logs are the operational source of truth for actual requests, status codes, rate limits and blocks. Review those logs where the hosting provider exposes them. No claim of successful OAI-SearchBot or Bingbot access should be made without those logs or equivalent request evidence. Do not weaken security controls simply to permit a crawler; allow only verified crawler traffic and retain normal abuse protection.

## Answer-first page content and structured data

For each tool page, review the first visible explanatory content below the heading and tool interface. It should quickly answer what the tool does, what input it accepts, what result it provides, and any material limitation. Keep this copy consistent with the actual UI and behavior. Do not insert generic AI-oriented text or claim capabilities that the tool does not provide.

Keep existing WebApplication and FAQPage JSON-LD where it accurately describes visible content. Check names, descriptions, free-use claims, processing behavior, currency or regional limitations and FAQ answer parity. Correct only demonstrable mismatches. FAQPage markup is not a promise of a Google FAQ rich result.

## llms.txt expectations

Google Search does not use llms.txt. This file is an optional discovery aid for AI assistants. It has no guaranteed ranking, citation or traffic lift. The file uses one top summary blockquote, concise link labels without repeated brand suffixes, and unchanged destination URLs. The generator supports an optional section for lower-priority tools if the catalogue grows.

## Generator and validator

Run:

```sh
node scripts/generate-llms.js
node scripts/validate-llms.js
```

The generator checks all 72 expected repository URLs: the homepage, About and Contact pages, plus 23 tool pages in each of three locales. It fails loudly for missing files, titles, meta descriptions, missing or mismatched canonicals, and duplicate canonicals. It does not overwrite llms.txt when inventory validation fails.

The validator confirms the exact 72-link inventory, generated-file parity, a single summary blockquote, clean link titles, US/USD fee disclosures on EN/ES/FR fee pages, and qualified local-processing statements plus external-service exceptions on EN/ES/FR privacy pages.

## Protected items

- Existing robots.txt rules
- Existing sitemap.xml and all indexed HTML URLs
- Canonical and hreflang tags
- Header, footer, CSS, styling and theme
- Tool functionality, forms, API payloads and integrations
- Existing structured data, except for separately approved future corrections

## Verification

The GitHub Actions workflow runs on pushes to the feature branch and pull requests targeting the maintenance branch. It checks both scripts, generates and validates llms.txt, runs negative tests for missing title, description and canonical metadata, validates sitemap XML, runs the existing multilingual and SEO validators, checks FAQ parity and internal links, and confirms robots.txt remains unchanged. The workflow has read-only repository permission and does not push generated changes, merge a pull request or deploy the website.

Before any production decision, inspect hosting/WAF logs for OAI-SearchBot and Bingbot where available. If such logs are unavailable, report that limitation rather than treating the robots.txt wildcard rule as proof of access.

Do not merge or deploy without explicit owner approval.
