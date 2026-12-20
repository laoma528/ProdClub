#!/usr/bin/env python3
"""已退役：页脚/头部改为构建时注入。

改页脚请直接编辑 partials/footer.html，改头部编辑 partials/header.html，
部署时 scripts/build-includes.py 会把占位符展开到全站页面，无需再同步副本。
"""
import sys

print(__doc__.strip())
sys.exit(0)
