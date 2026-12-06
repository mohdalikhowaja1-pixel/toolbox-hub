# MyToolX Visual SEO V2 Comparison

## Purpose
This is an isolated visual redesign experiment. It is intended to be compared with the existing MyToolX experience and the earlier visual-seo-experiment branch. It is not approved for production.

## Branch and base
- Branch: visual-seo-v2
- Base branch: visual-seo-experiment
- Base commit: 0c3e8ec916f2638c0cffdc02c0279c8ffdee5e37
- Scope: English, Spanish and French homepages only

## Design guidance applied
- Impeccable: stronger hierarchy, clearer visual focus, intentional contrast and refined component treatment.
- Taste Skill: cohesive art direction, layered surfaces, stronger hero composition and a consistent visual system.
- Emil Kowalski skills: responsive interaction feedback, restrained transitions and reduced-motion support.
- Microsoft Playwright: retained as the project's browser QA approach. No workflow was triggered for this experiment.

These repositories provide design and engineering guidance rather than a ready-made theme. Their guidance has been translated into MyToolX-specific CSS rather than copied wholesale.

## Visible changes
- Multi-layer light and dark page backgrounds with subtle atmospheric gradients and a restrained dot texture.
- A larger, more dimensional homepage hero with layered surfaces and clearer depth.
- Stronger heading hierarchy and restrained 3D-style text shadows.
- More tactile search input and category controls.
- Raised buttons with visible hover and pressed states.
- Tool cards with deeper elevation, gradient surfaces, hover lift and a soft accent detail.
- Improved focus-visible treatment and mobile sizing.
- Reduced-motion overrides.
- No remote fonts, external image dependencies, new JavaScript, paid APIs or third-party runtime dependencies.

## Protected functionality
No tool links, app logic, calculators, games, event handlers, search/filter functions, language switcher behavior, analytics, ads, structured data, canonical URLs, hreflang values or page copy were intentionally changed by the visual stylesheet. The only HTML changes are the additional stylesheet reference on the three homepage files.

## Validation status
- Branch created from the recorded visual experiment commit.
- The V2 stylesheet is linked from EN, ES and FR homepages.
- Static source checks are required before review.
- No GitHub Actions workflow was run.
- No real-browser or mobile-device visual test has yet been run.
- No merge, production deployment, publishing-branch change or main-branch change was made.

## Local preview
Download or check out the `visual-seo-v2` branch and run the site through a local HTTP server from the repository root. Compare the EN, ES and FR homepage in both light and dark themes, desktop and mobile widths, and with reduced motion enabled.

## Release rule
Keep this branch isolated until the user has compared it with the current site and explicitly selected the best elements. Do not merge or deploy without explicit permission.
