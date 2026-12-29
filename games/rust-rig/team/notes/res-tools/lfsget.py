#!/usr/bin/env python3
"""lfsget.py OWNER/REPO REF DEST PATTERN...   gets files of a public GitHub repo (LFS or not) whose path matches a regex.
List comes from the blobless clone in ext-res/OWNER__REPO. LFS files come from media.githubusercontent.com and are checked against the sha256 in the pointer.
Run with python3 -I. Never runs anything from the download."""
import sys,os,re,subprocess,hashlib,urllib.request,urllib.parse,concurrent.futures as cf,ssl
repo,ref,dest=sys.argv[1:4]; pats=[re.compile(p) for p in sys.argv[4:]]
base='/tmp/claude-0/s/931595994763/scratchpad/ext-res/'
g=base+repo.replace('/','__')
env=dict(os.environ,GIT_TERMINAL_PROMPT='0',GIT_LFS_SKIP_SMUDGE='1')
paths=[p for p in subprocess.run(['git','-C',g,'-c','core.quotepath=off','ls-tree','-r','HEAD','--name-only','-z'],capture_output=True,env=env,cwd='/').stdout.decode('utf8','replace').split('\0') if p and any(q.search(p) for q in pats)]
sha=subprocess.run(['git','-C',g,'rev-parse','HEAD'],capture_output=True,text=True,cwd='/').stdout.strip() if ref=='HEAD' else ref
def get(u):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90) as r: return r.read()
        except Exception as e: err=e
    raise err
def one(p):
    out=os.path.normpath(os.path.join(base,dest,p))
    if not out.startswith(base+dest): return (p,'BAD PATH',0)
    if os.path.exists(out): return (p,'have',os.path.getsize(out))
    q=urllib.parse.quote(p)
    b=get(f'https://raw.githubusercontent.com/{repo}/{sha}/{q}'); st='raw'
    if b[:40].startswith(b'version https://git-lfs'):
        oid=re.search(rb'sha256:([0-9a-f]{64})',b).group(1).decode()
        b=get(f'https://media.githubusercontent.com/media/{repo}/{sha}/{q}'); st='lfs ok' if hashlib.sha256(b).hexdigest()==oid else 'HASH WRONG'
    os.makedirs(os.path.dirname(out),exist_ok=True); open(out,'wb').write(b)
    return (p,st,len(b))
tot=0;bad=[];cnt={}
with cf.ThreadPoolExecutor(6) as ex:
    for f in cf.as_completed([ex.submit(one,p) for p in paths]):
        try: p,st,n=f.result(); tot+=n; cnt[st]=cnt.get(st,0)+1
        except Exception as e: bad.append(str(e)[:100])
print(repo,'files',len(paths),'MB',round(tot/1e6,1),cnt,'errors',len(bad),bad[:3])
