import sys,os
from PIL import Image, ImageChops
a,b=sys.argv[1:3]; bad=0
for n in sorted(os.listdir(a)):
    if not n.endswith('.png'): continue
    A=Image.open(f'{a}/{n}').convert('RGB');B=Image.open(f'{b}/{n}').convert('RGB')
    if A.size!=B.size: print('SIZE',n,A.size,B.size); bad+=1; continue
    D=ImageChops.difference(A,B).convert('L'); c=sum(1 for p in D.tobytes() if p>24)
    if c: print('DIFF',n,c); bad+=1
print('files',len([x for x in os.listdir(a) if x.endswith('.png')]),'differing',bad)
