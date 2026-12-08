#!/usr/bin/env python3
"""Gate the MyToolX GA4 loader so it runs only on production hostnames."""

from pathlib import Path
import re
import sys

MEASUREMENT_ID = "G-W8KM3G3BYL"
PRODUCTION_GATE = "hostname !== 'mytoolx.org' && hostname !== 'www.mytoolx.org'"

LOADER_RE = re.compile(
    r"""<script\b(?=[^>]*\bsrc\s*=\s*["']https://www\.googletagmanager\.com/gtag/js\?id="""
    + re.escape(MEASUREMENT_ID)
    + r"""["'])[^>]*>\s*</script\s*>""",
    re.IGNORECASE,
)
INLINE_SCRIPT_RE = re.compile(
    r"""<script\b(?![^>]*\bsrc\s*=)[^>]*>.*?</script\s*>""",
    re.IGNORECASE | re.DOTALL,
)
CONFIG_RE = re.compile(
    r"""gtag\s*\(\s*['"]config['"]\s*,\s*['"]"""
    + re.escape(MEASUREMENT_ID)
    + r"""['"]""",
    re.IGNORECASE,
)

REPLACEMENT = f"""<script>
(function () {{
  var hostname = (window.location.hostname || '').toLowerCase();
  if ({PRODUCTION_GATE}) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() {{ window.dataLayer.push(arguments); }}
  window.gtag = gtag;

  var googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id={MEASUREMENT_ID}';
  googleTag.onload = function () {{
    gtag('js', new Date());
    gtag('config', '{MEASUREMENT_ID}');
  }};
  document.head.appendChild(googleTag);
}})();
</script>"""


def migrate_file(path: Path) -> str:
    raw = path.read_bytes()
    original = raw.decode("utf-8")
    if MEASUREMENT_ID not in original:
        return "not-applicable"

    if PRODUCTION_GATE in original and "document.createElement('script')" in original:
        if LOADER_RE.search(original):
            raise RuntimeError(f"{path}: guarded code still contains a parser-loaded GA4 script")
        return "already-guarded"

    loaders = list(LOADER_RE.finditer(original))
    if len(loaders) != 1:
        raise RuntimeError(f"{path}: expected exactly one GA4 loader, found {len(loaders)}")

    loader = loaders[0]
    inline_config = None
    for candidate in INLINE_SCRIPT_RE.finditer(original, loader.end()):
        if CONFIG_RE.search(candidate.group(0)):
            inline_config = candidate
            break

    if inline_config is None:
        raise RuntimeError(f"{path}: could not find the matching inline GA4 config script")

    updated = (
        original[:loader.start()]
        + original[loader.end():inline_config.start()]
        + REPLACEMENT
        + original[inline_config.end():]
    )

    if LOADER_RE.search(updated) or PRODUCTION_GATE not in updated:
        raise RuntimeError(f"{path}: post-migration verification failed")

    local_newline_match = re.search(r"\r\n|\n|\r", original[loader.start():inline_config.end()])
    local_newline = local_newline_match.group(0) if local_newline_match else "\n"
    replacement = REPLACEMENT.replace("\n", local_newline)
    updated = (
        original[:loader.start()]
        + original[loader.end():inline_config.start()]
        + replacement
        + original[inline_config.end():]
    )
    path.write_bytes(updated.encode("utf-8"))
    return "updated"


def main() -> int:
    html_files = sorted(
        path for path in Path(".").rglob("*.html")
        if ".git" not in path.parts and "node_modules" not in path.parts
    )
    updated = 0
    already_guarded = 0
    for path in html_files:
        result = migrate_file(path)
        if result == "updated":
            updated += 1
        elif result == "already-guarded":
            already_guarded += 1

    if updated == 0 and already_guarded == 0:
        print("ERROR: no GA4-enabled HTML pages were found.", file=sys.stderr)
        return 1

    print(
        f"GA4 host gate complete: {updated} pages updated, "
        f"{already_guarded} already guarded, {len(html_files)} HTML files scanned."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
