// 화폐 자료 점검: node tools/check-money.mjs
// id 중복, 없는 출처 키, 사진 파일 누락(assets/money-photo.js 에 등록됐는데 파일이 없는 경우)을 확인한다.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = {};
vm.createContext(ctx);
for (const f of ['assets/money.js', 'assets/money-photo.js']) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8').replace(/^const /gm, 'var '), ctx);
}
const { MONEY_SRC, MONEY_KR_NOW, MONEY_KR_ERAS, MONEY_WORLD } = ctx;
const PHOTO = ctx.MONEY_PHOTO || {};
const all = [
  ...MONEY_KR_NOW.notes, ...MONEY_KR_NOW.coins,
  ...MONEY_KR_ERAS.flatMap(e => e.items),
  ...MONEY_WORLD.flatMap(c => [...c.notes, ...c.coins]),
];
const errs = [];
const seen = new Set();
for (const it of all) {
  if (seen.has(it.id)) errs.push('id 중복: ' + it.id);
  seen.add(it.id);
  if (!/^[a-z0-9-]+$/.test(it.id)) errs.push('id 형식: ' + it.id);
  for (const k of it.src || []) if (!MONEY_SRC[k]) errs.push(`${it.id}: 출처 키 없음 ${k}`);
}
for (const c of MONEY_WORLD) for (const k of c.src || []) if (!MONEY_SRC[k]) errs.push(`${c.id}: 출처 키 없음 ${k}`);
let photos = 0;
for (const [key, p] of Object.entries(PHOTO)) {
  photos++;
  if (!fs.existsSync(path.join(ROOT, 'assets/money', key + '.jpg'))) errs.push('사진 파일 없음: ' + key);
  if (!p.by || !p.lic || !p.page) errs.push('사진 출처 표기 빠짐: ' + key);
}
const want = all.reduce((n, it) => n + (it.img || []).filter(Boolean).length + (it.hist || []).reduce((m, h) => m + (h.img || []).length, 0), 0);
console.log(`화폐 ${all.length}개 · 나라 ${MONEY_WORLD.length}개 · 사진 요청 ${want}장 · 받은 사진 ${photos}장`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('이상 없음');
