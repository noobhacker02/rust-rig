#!/usr/bin/env python3
"""glbinfo.py [-s] [-b] FILES...   reads the JSON of .glb/.gltf only. -s = one line per file, -b = print bone names. Run with python3 -I"""
import sys, json, struct, os
def load(p):
    b=open(p,'rb').read()
    if b[:4]==b'glTF':
        n=struct.unpack('<I',b[12:16])[0]
        return json.loads(b[20:20+n]), len(b)
    return json.loads(b.decode('utf8')), len(b)
def info(p):
    j,size=load(p)
    acc=j.get('accessors',[])
    tris=0; verts=0
    for m in j.get('meshes',[]):
        for pr in m['primitives']:
            pos=pr['attributes'].get('POSITION')
            v=acc[pos]['count'] if pos is not None else 0
            verts+=v
            n=acc[pr['indices']]['count'] if 'indices' in pr else v
            if pr.get('mode',4)==4: tris+=n//3
    anims=[]
    for a in j.get('animations',[]):
        t=0
        for s in a['samplers']:
            mx=acc[s['input']].get('max'); 
            if mx: t=max(t,mx[0])
        keys=max((acc[s['input']]['count'] for s in a['samplers']),default=0)
        anims.append((a.get('name','?'),round(t,2),len(a['channels']),keys))
    skins=j.get('skins',[])
    nodes=j.get('nodes',[])
    return dict(file=p,size=size,gen=j['asset'].get('generator'),copy=j['asset'].get('copyright'),extras=j['asset'].get('extras'),meshes=len(j.get('meshes',[])),tris=tris,verts=verts,mats=[m.get('name') for m in j.get('materials',[])],
      images=[(i.get('name') or i.get('uri') or '')[:40]+':'+(i.get('mimeType') or '') for i in j.get('images',[])],skins=[len(s['joints']) for s in skins],bones=[nodes[x].get('name') for x in skins[0]['joints']] if skins else [n.get('name') for n in nodes],
      anims=anims,ext=j.get('extensionsUsed',[]),req=j.get('extensionsRequired',[]))
if __name__=='__main__':
    a=sys.argv[1:]; short='-s' in a; bones='-b' in a
    for p in [x for x in a if x not in('-s','-b')]:
        try: r=info(p)
        except Exception as e: print('ERR',p,e); continue
        if short:
            print(f"{os.path.basename(p)[:52]:52} {r['size']/1024:8.0f}KB tris {r['tris']:7} bones {r['skins'] or 0} anims {len(r['anims'])}: "+', '.join(f"{n} {t}s" for n,t,c,k in r['anims'][:6]))
        else:
            print('=='*3,p,f"{r['size']/1024:.0f}KB"); print(' generator:',r['gen'],'| copyright:',r['copy'],'| extras:',r['extras'],'| ext:',r['ext'],'required:',r['req'])
            print(' meshes',r['meshes'],'tris',r['tris'],'verts',r['verts'],'materials',r['mats'][:12],'images',r['images'][:12],'skins',r['skins'])
            print(' anims',len(r['anims'])); 
            for n,t,c,k in r['anims']: print(f'   {n}  {t}s  channels {c} keys {k}')
        if bones: print('  bones:',' '.join(str(x) for x in r['bones']))
