// Makes the pictures of the inventory page out of the models of the game: node tools/icons.cjs  ->  assets/icons.webp, src/icons.json
const L = require('../test/lib.cjs'),
 fs = require('fs'),
 {execFileSync} = require('child_process');
const S = 96;
L.run(async b => {
 L.build();
 const p = await L.page(b, 400, 300);
 const r = await p.evaluate(S => {
  const {V, ren, gunCopy, WPN} = rig;
  rig.OPT.intro = 0;
  rig.join(['p0']);
  rig.start(0);
  rig.tick(1 / 60, [rig.none()]);
  const K2 = S * 2,
   goods = ['scrap', 'cloth', 'wire', 'powder', 'chem', 'part', 'shells', 'bullets', 'rifle', 'bolts', 'flares', 'bandage', 'medkit', 'antidote', 'food', 'molotov', 'pipebomb', 'sack'],
   guns = Object.keys(WPN).filter(k => !WPN[k].mnt),
   sc = new V.Scene(),
   cam = new V.OrthographicCamera(-1, 1, 1, -1, 0.01, 10),
   rt = new V.WebGLRenderTarget(K2, K2, {samples: 4, colorSpace: V.SRGBColorSpace}),
   out = [];
  const li = (c, i, x, y, z) => {
   const l = new V.DirectionalLight(c, i);
   l.position.set(x, y, z);
   sc.add(l);
  };
  sc.add(new V.HemisphereLight('#dfe6ee', '#5a4a3a', 2.1));
  li('#fff1d8', 4.2, -1, 2, 1.4);
  li('#9fc0ff', 2.2, 1.6, 0.6, -1);
  // as text: a list of numbers for every picture is too much at once
  const b64 = a => {
   let s = '';
   for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
   return btoa(s);
  };
  const px = () => {
   const a = new Uint8Array(K2 * K2 * 4);
   ren.readRenderTargetPixels(rt, 0, 0, K2, K2, a);
   return a;
  };
  for (const [k, isGun] of [...goods.map(k => [k, false]), ...guns.map(k => [k, true])]) {
   let m;
   try {
    if (isGun || k === 'molotov' || k === 'pipebomb') m = gunCopy(k, 1);
    else {
     const it = rig.addItem(k, 0, 0, {temp: true});
     m = it.g;
     m.removeFromParent();
     rig.items.pop();
    }
   } catch (e) {
    out.push([k, String(e)]);
    continue;
   }
   const g = new V.Group();
   m.position.set(0, 0, 0);
   m.rotation.set(0, 0, 0);
   g.add(m);
   // guns from the side, other things a little from above
   if (isGun) g.rotation.set(0, Math.PI / 2, 0);
   else g.rotation.set(0.5, 0.6, 0, 'XYZ');
   const w = new V.Group();
   w.add(g);
   if (isGun) w.rotation.z = 0.5;
   sc.add(w);
   w.updateMatrixWorld(true);
   const bb = new V.Box3().setFromObject(w, true),
    c = bb.getCenter(new V.Vector3()),
    s = bb.getSize(new V.Vector3()),
    h = (Math.max(s.x, s.y) / 2) * 1.06;
   Object.assign(cam, {left: -h, right: h, top: h, bottom: -h});
   cam.position.set(c.x, c.y, c.z + 4);
   cam.updateProjectionMatrix();
   cam.updateMatrixWorld(true);
   const im = [];
   for (const bg of [0x000000, 0xffffff]) {
    sc.background = new V.Color(bg);
    ren.setRenderTarget(rt);
    ren.clear();
    ren.render(sc, cam);
    im.push(px());
   }
   ren.setRenderTarget(null);
   sc.remove(w);
   out.push([isGun ? 'gun ' + k : k, b64(im[0]), b64(im[1])]);
  }
  return out;
 }, S);
 const dir = L.OUT + 'icons/';
 fs.mkdirSync(dir, {recursive: true});
 const names = [];
 for (const [k, a, c] of r) {
  if (!c) {
   L.fail(k + ': ' + a);
   continue;
  }
  fs.writeFileSync(dir + names.length + '_0.raw', Buffer.from(a, 'base64'));
  fs.writeFileSync(dir + names.length + '_1.raw', Buffer.from(c, 'base64'));
  names.push(k);
 }
 // black and white behind it give the shape
 const py = `
import sys
from PIL import Image, ImageChops, ImageFilter
S=${S}; n=${names.length}; C=8
sh=Image.new('RGBA',(C*S,((n+C-1)//C)*S))
for i in range(n):
    a,b=[Image.frombytes('RGBA',(S*2,S*2),open(sys.argv[1]+f'{i}_{j}.raw','rb').read()).transpose(Image.FLIP_TOP_BOTTOM).convert('RGB') for j in (0,1)]
    d=ImageChops.subtract(b,a).convert('L')
    al=d.point(lambda v:255-v if v<250 else 0)
    im=a.convert('RGBA'); im.putalpha(al)
    im=im.resize((S,S),Image.LANCZOS)
    sh.paste(im,((i%C)*S,(i//C)*S))
sh.save('assets/icons.webp',quality=82,method=6)
sh.save(sys.argv[1]+'sheet.png')
`;
 execFileSync('python3', ['-c', py, dir], {cwd: __dirname + '/..'});
 fs.writeFileSync(__dirname + '/../src/icons.json', JSON.stringify(names) + '\n');
 console.log(names.length + ' pictures, ' + fs.statSync(__dirname + '/../assets/icons.webp').size + ' bytes');
});
