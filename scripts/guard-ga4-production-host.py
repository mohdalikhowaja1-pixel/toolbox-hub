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
  gtag('js', new Date());
  gtag('config', '{MEASUREMENT_ID}');

  var googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id={MEASUREMENT_ID}';
  document.head.appendChild(googleTag);
}})();
</script>"""


def replace_script_block(original: str, start: int, end: int) -> str:
    newline_match = re.search(r"\r\n|\n|\r", original[start:end])
    local_newline = newline_match.group(0) if newline_match else "\n"
    replacement = REPLACEMENT.replace("\n", local_newline)
    return original[:start] + replacement + original[end:]


def migrate_file(path: Path) -> str:
    original = path.read_bytes().decode("utf-8")
    if MEASUREMENT_ID not in original:
        return "not-applicable"

    if PRODUCTION_GATE in original and "document.createElement('script')" in original:
        guarded_blocks = [
            candidate for candidate in INLINE_SCRIPT_RE.finditer(original)
            if PRODUCTION_GATE in candidate.group(0)
            and "document.createElement('script')" in candidate.group(0)
        ]
        if len(guarded_blocks) != 1:
            raise RuntimeError(f"{path}: expected one guarded GA4 script, found {len(guarded_blocks)}")
        guarded = guarded_blocks[0]
        if "googleTag.onload" not in guarded.group(0):
            return "already-guarded"
        updated = replace_script_block(original, guarded.start(), guarded.end())
        path.write_bytes(updated.encode("utf-8"))
        return "updated"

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
        + replace_script_block(original, inline_config.start(), inline_config.end())[inline_config.start():]
    )
    if LOADER_RE.search(updated) or PRODUCTION_GATE not in updated:
        raise RuntimeError(f"{path}: post-migration verification failed")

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
