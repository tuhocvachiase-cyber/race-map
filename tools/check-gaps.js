#!/usr/bin/env node
// Sổ giải thường niên (series.json) + kiểm tra giải bị thiếu lần tổ chức kế tiếp.
//   node tools/check-gaps.js         → cập nhật series.json, in danh sách THIẾU
//   node tools/check-gaps.js --fix   → như trên + tự thêm mục "est" (dự kiến) vào races.json
// Khóa giải (key) = id bỏ đuôi -YYYY, vd "lai-chau-marathon-2026" → "lai-chau-marathon".
// series.json giữ lại cả khi mục cũ đã bị xóa khỏi races.json (bước g, >45 ngày), nên không mất dấu giải.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const RJ = path.join(root, 'races.json'), SJ = path.join(root, 'series.json');
const fix = process.argv.includes('--fix');
const j = JSON.parse(fs.readFileSync(RJ, 'utf8'));
const S = fs.existsSync(SJ) ? JSON.parse(fs.readFileSync(SJ, 'utf8')) : { series: {} };
const iso = d => d.toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const today = iso(new Date());
const hi = (() => { const d = new Date(today + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 13); return iso(d); })();
const key = id => id.replace(/-(19|20)\d\d$/, '');
const TPL = ['name', 'type', 'kind', 'dist', 'max', 'prov', 'region', 'lat', 'lon', 'fb', 'org', 'link'];
const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// 1. Học từ races.json: mỗi mục đã diễn ra (không phải est) cập nhật ngày tổ chức gần nhất.
for (const r of j.races) {
  const k = key(r.id); const s = S.series[k] || (S.series[k] = { name: r.name, last: null, tpl: {} });
  if (s.off) continue;
  const tpl = {}; TPL.forEach(f => { if (r[f] !== undefined && r[f] !== '') tpl[f] = r[f]; });
  if (r.status !== 'est' && r.start <= today) {
    if (!s.last || r.start > s.last) { s.last = r.start; s.tpl = tpl; if (r.last && r.last.full) s.res = r.last.full; }
  } else {
    if (!Object.keys(s.tpl).length) s.tpl = tpl;
    // Mục "est" ghi "2026 chạy 16/05" → biết lần tổ chức trước dù mục cũ không còn
    const m = /(20\d\d) chạy (\d\d)\/(\d\d)/.exec(r.note || '');
    if (m) { const d = `${m[1]}-${m[3]}-${m[2]}`; if (!s.last || d > s.last) s.last = d; }
  }
  if (!s.name) s.name = r.name;
}

// 2. Giải nào có lần gần nhất nhưng chưa có mục cho lần kế tiếp?
const missing = [];
for (const [k, s] of Object.entries(S.series)) {
  if (s.off || !s.last) continue;
  const next = j.races.some(r => key(r.id) === k && r.start > s.last);
  if (next) continue;
  const nx = addDays(s.last, 364 * (s.every || 1));    // cùng thứ trong tuần, năm sau
  if (nx > hi) continue;                                 // chưa tới cửa sổ 13 tháng
  missing.push({ k, s, nx });
}
missing.sort((a, b) => a.nx.localeCompare(b.nx));
for (const m of missing) console.log(`THIẾU  ${m.nx}  ${m.s.name}  (lần gần nhất ${m.s.last})  [${m.k}]`);
if (!missing.length) console.log('Không thiếu giải thường niên nào trong cửa sổ.');

if (fix && missing.length) {
  for (const { k, s, nx } of missing) {
    const y = s.last.slice(0, 4), dd = s.last.slice(8), mm = s.last.slice(5, 7);
    const t = s.tpl || {};
    j.races.push({
      id: `${k}-${nx.slice(0, 4)}`, name: t.name || s.name, start: nx, end: null,
      type: t.type || 'road', kind: t.kind || 'Road', dist: t.dist || '', max: t.max ?? null,
      prov: t.prov || '', region: t.region || 'nam', lat: t.lat, lon: t.lon, status: 'est',
      link: t.link || '', fb: t.fb || '', org: t.org || '',
      note: `${y} chạy ${dd}/${mm}`, note_en: `Held ${+dd} ${M[+mm - 1]} in ${y}`, course: [],
      last: { y: +y, src: s.res || '', ...(s.res ? { full: s.res } : {}), w: [] }
    });
  }
  j.races.sort((a, b) => a.start.localeCompare(b.start));
  fs.writeFileSync(RJ, '{\n"updated": ' + JSON.stringify(j.updated) + ',\n"races": [\n' + j.races.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
  console.log(`Đã thêm ${missing.length} mục dự kiến vào races.json`);
}

// 3. Lưu sổ giải (mỗi giải một dòng). Đặt "off": true cho giải đã dừng hẳn để bỏ qua.
const keys = Object.keys(S.series).sort();
fs.writeFileSync(SJ, '{\n"note": "Sổ giải thường niên, do tools/check-gaps.js cập nhật. off:true = giải đã ngừng tổ chức; every:2 = 2 năm/lần.",\n"series": {\n' +
  keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(S.series[k])).join(',\n') + '\n}}\n');
console.log(`series.json: ${keys.length} giải`);
