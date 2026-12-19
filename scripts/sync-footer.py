#!/usr/bin/env python3
"""以首页 docs/index.html 的页脚为唯一标准，同步到全站所有页面。
改页脚只改首页，然后运行本脚本；--check 只报告不一致的页面，不写入。"""
import glob, re, sys
FOOTER = re.compile(r'<footer class="site-footer">.*?</footer>', re.S)
home = open('docs/index.html').read()
m = FOOTER.search(home)
if not m:
    sys.exit('首页未找到页脚')
standard = m.group(0)
check = '--check' in sys.argv
changed = []
for f in sorted(glob.glob('docs/**/*.html', recursive=True)):
    if f == 'docs/index.html':
        continue
    t = open(f).read()
    if not FOOTER.search(t):
        print('无页脚:', f); continue
    t2 = FOOTER.sub(lambda _: standard, t, count=1)
    if t2 != t:
        changed.append(f)
        if not check:
            open(f, 'w').write(t2)
print(('不一致' if check else '已同步'), len(changed), '页')
for f in changed:
    print(' ', f)
