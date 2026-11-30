#!/usr/bin/env node
// 회 도감 '지역별' 바탕 지도: 시도 경계(tools/_provinces.json) → assets/maps/hoe_kr.svg
//   바다에 생선 이름을 올려야 해서 한반도 남쪽 바다까지 넉넉히 담는다.
//   투영(경도×cos36°, 위도 등거리)과 범위는 app.js 의 HOE_PROJ 와 같아야 한다 — 바꾸면 둘 다 고칠 것.
//   node tools/build-hoe-map.mjs
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const geo = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', '_provinces.json'), 'utf8'));
const P = { lon0: 123.0, lon1: 132.0, lat0: 32.2, lat1: 38.75, W: 600 };   // app.js HOE_PROJ
const K = Math.cos(36 * Math.PI / 180);
const s = P.W / ((P.lon1 - P.lon0) * K);
const H = Math.round((P.lat1 - P.lat0) * s);
const pj = ([lon, lat]) => [(lon - P.lon0) * K * s, (P.lat1 - lat) * s];
const rings = g => g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [];
let d = '';
for (const f of geo.features) for (const r of rings(f.geometry)) {
  let last = null; const kept = [];
  for (const c of r) { const p = pj(c); if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.8) { kept.push(p); last = p; } }
  if (kept.length < 3) continue;
  d += kept.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + 'Z';
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${P.W} ${H}"><path d="${d}" fill="#3a4766" stroke="#56658a" stroke-width="0.6" fill-rule="evenodd"/></svg>\n`;
fs.writeFileSync(path.join(ROOT, 'assets', 'maps', 'hoe_kr.svg'), svg);
console.log('hoe_kr.svg', P.W, 'x', H, Math.round(svg.length / 1024) + 'KB');
