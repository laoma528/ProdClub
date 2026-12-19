"""Check ProdClub destinations and service-click placement markers by default.

python scripts/check-referral-links.py --links-sitemap
    Offline check of docs HTML hrefs, clean routes, literal redirects and
    sitemap coverage/dates. No external requests, JS execution or fragment checks.
"""

from collections import defaultdict
from datetime import date, datetime
import posixpath
from urllib.parse import quote, unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET

from html.parser import HTMLParser
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]

SITE = "https://prodclub.vip"


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonicals = []
        self.noindex = False

    def handle_starttag(self, tag, attrs):
        fields = {key: value or "" for key, value in attrs}
        href = fields.get("href", "").strip()
        if href and not href.startswith("#"):
            self.links.append((self.getpos()[0], href))
        if tag == "link" and "canonical" in fields.get("rel", "").lower().split():
            self.canonicals.append(href)
        if tag == "meta" and fields.get("name", "").lower() in ("robots", "googlebot"):
            tokens = re.split(r"[,\s]+", fields.get("content", "").lower())
            self.noindex |= bool({"none", "noindex"}.intersection(tokens))


def route(path):
    decoded = unquote(path or "/", errors="strict")
    return "/" + posixpath.normpath("/" + decoded.lstrip("/")).lstrip("/")


def valid_date(value):
    try:
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
            date.fromisoformat(value)
        elif re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)", value):
            datetime.fromisoformat(value.replace("Z", "+00:00"))
        else:
            return False
    except ValueError:
        return False
    return True


def check_site():
    sys.stdout.reconfigure(errors="backslashreplace")
    docs = root / "docs"
    files = {"/" + p.relative_to(docs).as_posix() for p in docs.rglob("*") if p.is_file()}
    pages = {}
    for name in sorted(files):
        if not name.endswith(".html") or re.fullmatch(r"/startupranking\d+\.html", name):
            continue
        clean = name[:-5]
        if clean.endswith("/index"):
            clean = clean[:-5].rstrip("/") or "/"
        pages[clean] = name

    redirects = set()
    for line in (docs / "_redirects").read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if parts and parts[0].startswith("/") and (len(parts) == 2 or parts[2].startswith("3")):
            redirects.add(parts[0])

    errors = defaultdict(list)
    expected = set()
    count = 0

    def problem(kind, source, target):
        errors[kind].append(f"{source} → {target}")

    def check_target(path, source, target):
        if path in redirects:
            problem("Redirect", source, target)
        elif path in page_files:
            problem("Noncanonical .html", source, target)
        elif path not in pages and path not in files:
            problem("Broken link", source, target)

    page_files = set(pages.values())
    for clean, name in pages.items():
        page = PageParser()
        page.feed((docs / name[1:]).read_text(encoding="utf-8"))
        page.close()
        base = SITE + quote(clean)
        indexable = name != "/404.html" and not page.noindex
        for line, href in page.links:
            source = f"docs{name}:{line}"
            try:
                url = urlsplit(urljoin(base, href))
                local = url.scheme in ("http", "https") and url.hostname in ("prodclub.vip", "www.prodclub.vip")
                path = route(url.path) if local else None
            except ValueError:
                problem("Invalid URL", source, href)
                continue
            if href in page.canonicals and (path != clean or url.query):
                indexable = False
            if local:
                count += 1
                check_target(path, source, href)
        if indexable:
            expected.add(clean)

    sitemap = "docs/sitemap.xml"
    try:
        entries = ET.parse(root / sitemap).getroot().findall("{*}url")
    except (OSError, ET.ParseError) as exc:
        problem("Invalid sitemap", sitemap, exc)
        entries = []
    seen_paths = set()
    found = set()
    for number, entry in enumerate(entries, 1):
        source = f"{sitemap}#{number}"
        loc = entry.findtext("{*}loc", "").strip()
        dates = entry.findall("{*}lastmod")
        stamp = entry.findtext("{*}lastmod", "").strip()
        if len(dates) != 1 or not valid_date(stamp):
            problem("Invalid lastmod", source, f"{loc} [{stamp or 'missing'}]")
        try:
            url = urlsplit(loc)
            path = route(url.path)
        except ValueError:
            problem("Invalid loc", source, loc)
            continue
        if path in seen_paths:
            problem("Duplicate sitemap URL", source, loc)
        seen_paths.add(path)
        if path.endswith(".html"):
            problem("Noncanonical .html", source, loc)
        elif loc != SITE + quote(path):
            problem("Noncanonical loc", source, loc or "(missing)")
        else:
            found.add(path)
        if path not in pages:
            problem("Missing sitemap target", source, loc)
        elif path not in expected:
            problem("Excluded sitemap page", source, loc)
    for path in sorted(expected - found):
        problem("Missing sitemap entry", "docs" + pages[path], SITE + quote(path))
    for kind, items in errors.items():
        print(f"{kind} ({len(items)})")
        print("\n".join(items))
    print(f"{len(expected)} indexable pages, {count} internal hrefs, {len(entries)} sitemap entries")
    return int(bool(errors))


if __name__ == "__main__" and sys.argv[1:] == ["--links-sitemap"]:
    sys.exit(check_site())


allowed = "https://prodclub.ai/r/NJJU47?src=pcvip"
plan_urls = {
    "plan-plus": "https://prodclub.ai/offers/chatgpt-plus-1m?pc=NJJU47&src=pcvip",
    "plan-pro100": "https://prodclub.ai/offers/chatgpt-pro-10x-1m?pc=NJJU47&src=pcvip",
    "plan-pro200": "https://prodclub.ai/offers/chatgpt-pro-20x-1m?pc=NJJU47&src=pcvip",
}
index = root / "docs" / "index.html"
seen = []
# This download article needs the exact download endpoints and source citation.
download_article_urls = {
    "https://prodclub.xyz/download/codex",
    "https://prodclub.xyz/api/v1/downloads/codex-windows",
    "https://prodclub.xyz/api/v1/downloads/codex-windows?arch=arm64",
}
url_pattern = re.compile(r"(?:https?:)?//(?:www\.)?prodclub\.(?:xyz|ai)(?![a-z0-9.-])[^\s\"'<>)]*", re.I)
public_files = [root / "README.md", *sorted((root / "docs").glob("*.html"))]
public_files += sorted((root / "docs" / "assets").glob("*.js"))
violations = []


class ServiceLinkParser(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path

    def handle_starttag(self, tag, attrs):
        if tag != "a":
            return
        attrs = dict(attrs)
        placement = attrs.get("data-service-placement")
        href = attrs.get("href")
        if self.path == index and placement in plan_urls:
            seen.append(placement)
            if href != plan_urls[placement]:
                violations.append(f"Incorrect destination for {placement}")
            return
        if href in plan_urls.values():
            violations.append(f"Unexpected plan link in {self.path.name}: {placement}")
        if href != allowed:
            return
        if not (attrs.get("data-service-placement") or "").strip():
            line, _ = self.getpos()
            violations.append(
                f"{self.path.relative_to(root)}:{line}: "
                "service link is missing a non-empty data-service-placement"
            )


for path in public_files:
    content = path.read_text(encoding="utf-8")
    if path.parent == root / "docs" and path.suffix == ".html":
        ServiceLinkParser(path).feed(content)
    for number, line in enumerate(content.splitlines(), 1):
        for url in url_pattern.findall(line):
            if path == root / "docs" / "codex-windows.html" and url in download_article_urls:
                continue
            if path == index and url in plan_urls.values():
                continue
            if path == index and url == "https://prodclub.ai/check?pc=NJJU47":
                continue
            if url.rstrip("。，；、") != allowed:
                violations.append(f"{path.relative_to(root)}:{number}: {url}")

if sorted(seen) != sorted(plan_urls):
    violations.append("Expected one homepage link per plan")
if violations:
    print("ProdClub destination or service-click tracking checks failed:")
    print("\n".join(violations))
    sys.exit(1)

print(f"ProdClub link check passed ({len(public_files)} public files).")
