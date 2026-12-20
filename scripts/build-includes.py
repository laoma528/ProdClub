#!/usr/bin/env python3
"""构建时注入：把 docs/ 页面中的页脚/头部占位符展开为 partials/ 源文件内容。

占位符写法：
  <!-- @include footer -->
  <!-- @include header -->                    子页头部（默认）
  <!-- @include header variant="home" -->     首页头部（无 subpage-header 类）
  <!-- @include header variant="tutorials" --> 教程页头部（教程导航高亮）

改页脚/头部只改 partials/footer.html、partials/header.html 一处，
Cloudflare Pages 构建时运行本脚本原地展开 docs/**/*.html 后再发布。
本地预览前先运行本脚本；注意它会改写工作区文件，预览后用 git 还原 docs/。
"""
import glob
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INCLUDE = re.compile(r'<!-- @include (footer|header)(?: variant="(home|tutorials)")? -->')

footer = (ROOT / "partials/footer.html").read_text(encoding="utf-8").rstrip("\n")
header = (ROOT / "partials/header.html").read_text(encoding="utf-8").rstrip("\n")


def expand(match: re.Match) -> str:
    kind, variant = match.group(1), match.group(2)
    if kind == "footer":
        return footer
    if variant == "home":
        cls, current = "site-header", ""
    elif variant == "tutorials":
        cls, current = "site-header subpage-header", ' aria-current="page"'
    else:
        cls, current = "site-header subpage-header", ""
    return header.replace("__HEADER_CLASS__", cls).replace("__CURRENT_TUTORIALS__", current)


def main() -> int:
    changed = 0
    for path in sorted(glob.glob(str(ROOT / "docs/**/*.html"), recursive=True)):
        text = Path(path).read_text(encoding="utf-8")
        expanded = INCLUDE.sub(expand, text)
        if expanded != text:
            Path(path).write_text(expanded, encoding="utf-8")
            changed += 1
    print(f"build-includes: expanded placeholders in {changed} page(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
