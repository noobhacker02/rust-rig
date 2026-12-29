#!/usr/bin/env python3
"""mirrorget.py [-n] [-m REGEX] FOLDER...   gets assets of the CC0 mirror zuujis-cc0 by folder name (see ext-res/_catalog/index.json), checks SHA-256 of the mirror's MANIFEST.tsv.
-n only lists sizes. -m only files matching REGEX. Saves to ext-res/zuujis/REPO/FOLDER. Run with python3 -I"""
import sys,os,re,json,csv,io,hashlib,urllib.request,urllib.parse,concurrent.futures as cf
a=sys.argv[1:]; dry='-n' in a; a=[x for x in a if x!='-n']; rx=None
if '-m' in a: i=a.index('-m'); rx=re.compile(a[i+1],re.I); a=a[:i]+a[i+2:]
base='/tmp/claude-0/s/931595994763/scratchpad/ext-res/'
I=json.load(open(base+'_catalog/index.json')); where={}
for r,f,t in I: where.setdefault(urllib.parse.unquote(f),r); where.setdefault(urllib.parse.unquote(f).split('/')[-1],r)
def get(u):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=120) as r: return r.read()
        except Exception as e: err=e
    raise err
man={}
def manifest(r):
    p=base+'_catalog/manifest/'+r+'.tsv'
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(get(f'https://raw.githubusercontent.com/zuujis-cc0/{r}/main/MANIFEST.tsv'))
    return [l.split('\t') for l in open(p,encoding='utf8').read().split('\n')[1:] if l]
jobs=[]
for f in a:
    r=where.get(f)
    if not r: print('NOT IN INDEX',f); continue
    man.setdefault(r,None)
    if man[r] is None: man[r]=manifest(r)
    rows=[l for l in man[r] if (l[0].startswith(f+'/') or ('/'+f+'/') in l[0]) and not l[0].startswith('previews/') and (not rx or rx.search(l[0]))]
    print(f"{r}/{f}: {len(rows)} files {sum(int(l[1]) for l in rows)/1e6:.1f} MB source {rows[0][4][:90] if rows else '-'}")
    jobs+=[(r,l) for l in rows]
if dry: sys.exit()
def one(j):
    r,l=j; out=os.path.normpath(base+'zuujis/'+r+'/'+l[0])
    if not out.startswith(base+'zuujis/'): return 'bad',0
    if os.path.exists(out): return 'have',os.path.getsize(out)
    b=get(f'https://raw.githubusercontent.com/zuujis-cc0/{r}/main/'+urllib.parse.quote(l[0]))
    if b[:40].startswith(b'version https://git-lfs'): b=get(f'https://media.githubusercontent.com/media/zuujis-cc0/{r}/main/'+urllib.parse.quote(l[0]))
    ok=hashlib.sha256(b).hexdigest()==l[2]
    os.makedirs(os.path.dirname(out),exist_ok=True); open(out,'wb').write(b)
    return ('ok' if ok else 'HASH WRONG'),len(b)
c={};t=0;bad=[]
with cf.ThreadPoolExecutor(6) as ex:
    for f in cf.as_completed([ex.submit(one,j) for j in jobs]):
        try: s,n=f.result(); c[s]=c.get(s,0)+1; t+=n
        except Exception as e: bad.append(str(e)[:80])
print('total',round(t/1e6,1),'MB',c,'errors',len(bad),bad[:2])
