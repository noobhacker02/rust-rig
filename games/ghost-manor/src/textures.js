// Every surface is drawn here, nothing is loaded.
import * as T from 'three';
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const R = (a, b) => a + rnd() * (b - a);
const tex = (w, h, draw, srgb = true) => {
 const c = document.createElement('canvas');
 c.width = w; c.height = h;
 const g = c.getContext('2d');
 draw(g, w, h);
 const t = new T.CanvasTexture(c);
 t.wrapS = t.wrapT = T.RepeatWrapping;
 t.anisotropy = 8;
 if (srgb) t.colorSpace = T.SRGBColorSpace;
 return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const grain = (g, x, y, w, h, hue, sat, li, along, n = 14) => {
 g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
 g.fillStyle = hsl(hue, sat, li); g.fillRect(x, y, w, h);
 for (let i = 0; i < n; i++) {
  g.strokeStyle = hsl(hue, sat, li + R(-6, 5), R(0.2, 0.6)); g.lineWidth = R(0.6, 2.4); g.beginPath();
  if (along) { const v = R(y, y + h); g.moveTo(x, v); g.bezierCurveTo(x + w * 0.3, v + R(-4, 4), x + w * 0.7, v + R(-4, 4), x + w, v); }
  else { const v = R(x, x + w); g.moveTo(v, y); g.bezierCurveTo(v + R(-4, 4), y + h * 0.3, v + R(-4, 4), y + h * 0.7, v, y + h); }
  g.stroke();
 }
 g.restore();
};
/** herringbone: planks of 1 by 4 */
const parquet = flat => tex(1024, 1024, (g, W) => {
 const n = 4, N = 8, reps = 1, u = W / (N * reps);
 for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const d = (((x - y) % N) + N) % N;
  if (d !== 0 && d !== n) continue;
  const hor = d === 0, w = hor ? n : 1, h = hor ? 1 : n, x0 = x, y0 = hor ? y : y - 0, hue = R(20, 28), li = R(27, 38), s0 = seed;
  for (const ox of [-N, 0]) for (const oy of [-N, 0, N]) {
   seed = s0;
   const X = (x0 + ox) * u, Y = (y0 + (hor ? 0 : 1 - n) + oy) * u;
   if (flat) { g.fillStyle = '#ccc'; g.fillRect(X, Y, w * u, h * u); g.strokeStyle = '#000'; g.lineWidth = 5; g.strokeRect(X, Y, w * u, h * u); }
   else { grain(g, X, Y, w * u, h * u, hue, 40, li, hor, 22); g.strokeStyle = 'rgba(12,5,2,.85)'; g.lineWidth = 3; g.strokeRect(X, Y, w * u, h * u); }
  }
 }
}, !flat);
const petal = (g, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -l * 0.3, w, -l * 0.8, 0, -l); g.bezierCurveTo(-w, -l * 0.8, -w, -l * 0.3, 0, 0); g.fill(); g.restore(); };
const damask = (bg, ink) => tex(256, 384, (g, W, H) => {
 g.fillStyle = bg; g.fillRect(0, 0, W, H);
 for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${R(0, 0.06)})`; g.fillRect(R(0, W), 0, 1, H); }
 g.fillStyle = ink; g.strokeStyle = ink;
 for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H], [W / 2, H / 2]]) {
  g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy - H * 0.46); g.bezierCurveTo(cx + W * 0.2, cy - H * 0.2, cx + W * 0.42, cy - H * 0.15, cx + W * 0.46, cy); g.bezierCurveTo(cx + W * 0.42, cy + H * 0.15, cx + W * 0.2, cy + H * 0.2, cx, cy + H * 0.46); g.bezierCurveTo(cx - W * 0.2, cy + H * 0.2, cx - W * 0.42, cy + H * 0.15, cx - W * 0.46, cy); g.bezierCurveTo(cx - W * 0.42, cy - H * 0.15, cx - W * 0.2, cy - H * 0.2, cx, cy - H * 0.46); g.stroke();
  for (let i = -3; i <= 3; i++) petal(g, cx, cy + 26, i * 0.42, 92 - Math.abs(i) * 11, 17);
  for (let i = -2; i <= 2; i++) petal(g, cx, cy + 22, Math.PI + i * 0.5, 56 - Math.abs(i) * 9, 13);
  g.beginPath(); g.arc(cx, cy - 86, 9, 0, 7); g.fill();
 }
});
/** one panel of the wainscot, 4 by 7 studs */
const panel = flat => tex(256, 448, (g, W, H) => {
 if (!flat) grain(g, 0, 0, W, H, 13, 44, 26, false, 90);
 else { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); }
 for (const [x, y, w, h] of [[26, 34, W - 52, 118], [26, 186, W - 52, 200]]) for (let i = 0; i < 5; i++) {
  const o = i * 5, up = [1, 1, 0, 0, 1][i], v = flat ? 1 : 0.32;
  g.lineWidth = 5;
  g.strokeStyle = flat ? (up ? '#fff' : '#222') : `rgba(255,190,140,${v * (up ? 0.5 : 0)})`; g.beginPath(); g.moveTo(x + o, y + h - o); g.lineTo(x + o, y + o); g.lineTo(x + w - o, y + o); g.stroke();
  g.strokeStyle = flat ? (up ? '#fff' : '#222') : `rgba(8,2,0,${up ? 0.55 : 0.3})`; g.beginPath(); g.moveTo(x + w - o, y + o); g.lineTo(x + w - o, y + h - o); g.lineTo(x + o, y + h - o); g.stroke();
 }
}, !flat);
const rug = (a, b, c) => tex(768, 768, (g, W) => {
 g.fillStyle = a; g.fillRect(0, 0, W, W);
 const box = (o, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(o, o, W - 2 * o, W - 2 * o); };
 box(10, c, 8); box(62, b, 78); box(108, c, 6); box(20, '#1a0b0a', 6);
 const flower = (x, y, r, p, q) => { g.fillStyle = p; for (let i = 0; i < 8; i++) petal(g, x, y, (i * Math.PI) / 4, r, r * 0.3); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill(); };
 for (let i = 0; i < 13; i++) { const u = 62 + (i * (W - 124)) / 12; for (const [x, y] of [[u, 62], [u, W - 62], [62, u], [W - 62, u]]) flower(x, y, 25, i % 2 ? c : a, b); }
 for (let i = 0; i < 420; i++) { const x = R(130, W / 2), y = R(130, W / 2), r = R(4, 9), p = [b, c, '#c9a56a', '#5b1a18'][(rnd() * 4) | 0]; for (const [X, Y] of [[x, y], [W - x, y], [x, W - y], [W - x, W - y]]) flower(X, Y, r, p, c); }
 for (let k = 5; k > 0; k--) { g.fillStyle = [b, a, c, '#3a1210', b][k - 1]; g.beginPath(); for (let i = 0; i <= 64; i++) { const t = (i / 64) * Math.PI * 2, r = k * 32 + Math.cos(t * 8) * k * 5; g.lineTo(W / 2 + Math.cos(t) * r, W / 2 + Math.sin(t) * r * 1.15); } g.fill(); }
 flower(W / 2, W / 2, 56, c, a);
 for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${R(0, 0.22)})`; g.fillRect(R(0, W), R(0, W), R(1, 5), 1); }
});
const art = i => tex(256, 176, (g, W, H) => {
 const s = g.createLinearGradient(0, 0, 0, H), P = [['#5c4a2c', '#b08a4a', '#3b2f1c'], ['#2c3a44', '#a5967a', '#26301f'], ['#432420', '#a65b34', '#1d1512']][i];
 s.addColorStop(0, P[0]); s.addColorStop(0.55, P[1]); s.addColorStop(1, P[2]); g.fillStyle = s; g.fillRect(0, 0, W, H);
 for (let k = 0; k < 4; k++) { g.fillStyle = hsl(28 + i * 12, 26, 34 - k * 8, 0.85); g.beginPath(); g.moveTo(0, H); let y = 62 + k * 24; for (let x = 0; x <= W; x += 14) g.lineTo(x, (y += R(-9, 9))); g.lineTo(W, H); g.fill(); }
 for (let k = 0; k < 14; k++) { const x = R(0, W), y = R(100, 160); g.fillStyle = hsl(50, 30, R(8, 18), 0.9); g.beginPath(); g.ellipse(x, y - 20, R(6, 14), R(14, 26), 0, 0, 7); g.fill(); g.fillRect(x - 1, y - 6, 3, 16); }
});
const books = tex(512, 512, (g, W, H) => {
 g.fillStyle = '#140a06'; g.fillRect(0, 0, W, H);
 for (let r = 0; r < 4; r++) for (let x = 2; x < W - 6; ) {
  const w = R(9, 21), h = R(84, 122), y = (r + 1) * 128 - h, hue = [4, 14, 28, 140, 210, 350][(rnd() * 6) | 0];
  if (rnd() < 0.05) { x += R(10, 30); continue; }
  g.fillStyle = hsl(hue, R(25, 55), R(14, 32)); g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + w - 2, y, 2, h);
  g.fillStyle = 'rgba(214,170,90,.65)'; for (const t of [0.14, 0.2, 0.78]) g.fillRect(x + 1, y + h * t, w - 3, 2);
  x += w + 0.6;
 }
});
const clock = tex(128, 128, (g, W) => {
 g.fillStyle = '#2a120a'; g.fillRect(0, 0, W, W); g.fillStyle = '#d9c8a0'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = '#8b6424'; g.lineWidth = 5; g.stroke();
 g.strokeStyle = '#20120a'; g.lineWidth = 4;
 for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.stroke(); }
 g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 22); g.moveTo(64, 64); g.lineTo(38, 44); g.stroke();
});
const night = tex(256, 384, (g, W, H) => {
 const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#0c1424'); s.addColorStop(0.7, '#27374e'); s.addColorStop(1, '#141a24'); g.fillStyle = s; g.fillRect(0, 0, W, H);
 const m = g.createRadialGradient(180, 90, 6, 180, 90, 120); m.addColorStop(0, 'rgba(220,232,255,.9)'); m.addColorStop(0.16, 'rgba(180,205,240,.45)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, W, H);
 g.strokeStyle = '#070a10'; const tree = (x, y, a, l, w) => { if (l < 9) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); tree(X, Y, a - R(0.2, 0.6), l * R(0.65, 0.8), w * 0.65); tree(X, Y, a + R(0.2, 0.6), l * R(0.65, 0.8), w * 0.65); };
 tree(60, H, -1.5, 90, 12); tree(220, H, -1.7, 60, 8);
});
const rough = tex(256, 256, (g, W) => { const d = g.createImageData(W, W); for (let i = 0; i < W * W; i++) { const v = 200 + R(-34, 34); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(60,60,60,${R(0.1, 0.35)})`; g.beginPath(); let x = R(0, W), y = R(0, W); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo((x += R(-30, 30)), (y += R(-30, 30))); g.stroke(); } });
const wood = (hue, sat, li) => tex(256, 256, (g, W) => grain(g, 0, 0, W, W, hue, sat, li, true, 130));
const dot = tex(128, 128, (g, W) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(0.14, 'rgba(255,255,255,.55)'); s.addColorStop(0.45, 'rgba(255,255,255,.12)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, W, W); });
const M = (o, size) => Object.assign(new T.MeshStandardMaterial({roughness: 0.7, ...o}), {userData: {size: size || 4}});
/** surface name -> material. userData.size: how many studs one picture covers */
export const makeMaterials = () => ({
 floor: M({map: parquet(), bumpMap: parquet(true), bumpScale: 1.5, roughness: 0.42}, 11),
 ceiling: M({map: wood(13, 44, 21), roughness: 0.55}, 9),
 wood: M({map: wood(14, 46, 24), roughness: 0.5}, 5),
 trim: M({map: wood(12, 48, 21), roughness: 0.36}, 4),
 polish: M({map: wood(13, 52, 27), roughness: 0.24}, 6),
 panel: M({map: panel(), bumpMap: panel(true), bumpScale: 3, roughness: 0.42}, [4, 7]),
 paperRed: M({map: damask('#a8958a', '#7d2e2b'), roughness: 0.85}, [3, 4.5]),
 paperGold: M({map: damask('#8d6230', '#5f3a18'), roughness: 0.8}, [3, 4.5]),
 paperGreen: M({map: damask('#3d5c49', '#263d30'), roughness: 0.8}, [3, 4.5]),
 paperCream: M({map: damask('#8f7f66', '#64503a'), roughness: 0.85}, [3, 4.5]),
 stone: M({map: rough, color: 0x9c8f7e, roughness: 0.55}, 5),
 black: M({color: 0x0a0605, roughness: 1}),
 log: M({color: 0x2a120a, emissive: 0xff4a10, emissiveIntensity: 1.3}),
 gold: M({color: 0xc8923c, metalness: 0.3, roughness: 0.3}),
 lamp: M({color: 0xffe6b8, emissive: 0xffc878, emissiveIntensity: 2.6}),
 curtain: M({color: 0x9c1d17, roughness: 0.9}),
 runner: M({map: rug('#741d18', '#25202c', '#a88a5c'), roughness: 0.95}, 7),
 rug: M({map: rug('#741d18', '#25202c', '#a88a5c'), roughness: 0.95}),
 rugBlue: M({map: rug('#26344a', '#662420', '#a89a78'), roughness: 0.95}),
 books: M({map: books, roughness: 0.8}),
 clock: M({map: clock, roughness: 0.4}),
 night: M({map: night, emissiveMap: night, emissive: 0xb8ccff, emissiveIntensity: 1.5, roughness: 0.2}),
 art0: M({map: art(0)}), art1: M({map: art(1)}), art2: M({map: art(2)})
});
export const glowTex = dot;
/** a window as the moon throws it on the floor: soft edges, softer the further away */
export const paneTex = tex(128, 192, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(255,255,255,${0.11 - k * 0.002})`; const s = 15 - k * 0.7; for (const x of [10, 68]) for (const y of [8, 100]) g.fillRect(x + 15 - s, y + 15 - s, 50 - 30 + s * 2, 82 - 30 + s * 2); } const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(0,0,0,.95)'); f.addColorStop(0.75, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); });
