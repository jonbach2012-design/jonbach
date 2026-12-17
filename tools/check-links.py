"""check-links.py — kontrollerer at alle interne href/src i de HTML-sider der findes i repoet peger på filer, der findes.
Kør fra repoets rod: python3 tools/check-links.py   (exit 1 ved fejl)"""
import os, re, sys
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
pages=[]
for d,_,fs in os.walk(ROOT):
    if '/.git' in d or '/node_modules' in d or '/tests' in d: continue
    for f in fs:
        if f.endswith('.html'): pages.append(os.path.join(d,f))
bad=[]; n=0
for p in sorted(pages):
    h=open(p,encoding='utf-8').read()
    for m in re.finditer(r'(?:href|src)="([^"]+)"',h):
        u=m.group(1)
        if re.match(r'(https?:|mailto:|tel:|#|data:|javascript:)',u): continue
        path=u.split('#')[0].split('?')[0]
        if not path: continue
        n+=1
        t=os.path.join(ROOT,path.lstrip('/')) if path.startswith('/') else os.path.join(os.path.dirname(p),path)
        if os.path.isdir(t): t=os.path.join(t,'index.html')
        if not os.path.exists(t): bad.append((os.path.relpath(p,ROOT),u))
print(f'{len(pages)} sider, {n} interne referencer, {len(bad)} ødelagte')
for b in bad: print('  ✗',*b)
sys.exit(1 if bad else 0)
