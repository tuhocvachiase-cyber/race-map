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

// 1b. Chép kết quả lần gần nhất sang các lần tổ chức sau của cùng giải (để mục năm sau hiện nhanh top 3).
let copied = 0;
const byKey = {};
for (const r of j.races) (byKey[key(r.id)] = byKey[key(r.id)] || []).push(r);
for (const rs of Object.values(byKey)) {
  let best = null;
  for (const r of rs) if (r.last && r.last.y && (!best || r.last.y > best.last.y || (r.last.y === best.last.y && (r.last.p || []).length > (best.last.p || []).length))) best = r;
  if (!best) continue;
  for (const r of rs) if (r !== best && r.start > best.start && (!r.last || !r.last.y || r.last.y < best.last.y || (r.last.y === best.last.y && !r.last.p && best.last.p))) { r.last = JSON.parse(JSON.stringify(best.last)); copied++; }
}
if (copied) console.log(`Đã chép kết quả sang ${copied} mục lần sau`);

// 2. Lần kế tiếp của mỗi giải: lấy lần mới nhất đã biết (đã chạy, sắp chạy hoặc dự kiến),
//    nếu lần đó + 364 ngày vẫn nằm trong cửa sổ 13 tháng mà chưa có mục → thiếu.
const missing = [];
for (const [k, s] of Object.entries(S.series)) {
  if (s.off) continue;
  const rs = j.races.filter(r => key(r.id) === k);
  let base = s.last, src = null;
  for (const r of rs) if (!base || r.start > base) { base = r.start; src = r; }
  if (!base) continue;
  const nx = addDays(base, 364 * (s.every || 1));    // cùng thứ trong tuần, năm sau
  if (nx > hi) continue;                                 // chưa tới cửa sổ 13 tháng
  missing.push({ k, s, nx, base, src });
}
missing.sort((a, b) => a.nx.localeCompare(b.nx));
for (const m of missing) console.log(`THIẾU  ${m.nx}  ${m.s.name}  (dựa trên lần ${m.base}${m.src ? ' – ' + m.src.status : ''})  [${m.k}]`);
if (!missing.length) console.log('Không thiếu giải thường niên nào trong cửa sổ.');

if (fix && (missing.length || copied)) {
  for (const { k, s, nx, base, src } of missing) {
    const y = base.slice(0, 4), dd = base.slice(8), mm = base.slice(5, 7);
    const t = src ? (() => { const o = {}; TPL.forEach(f => { if (src[f] !== undefined && src[f] !== '') o[f] = src[f]; }); return o; })() : (s.tpl || {});
    const held = !src || (src.status !== 'est' && src.start <= today);   // lần gốc đã thực sự diễn ra?
    const L = src && src.last ? src.last : (s.res ? { y: +s.last.slice(0, 4), src: s.res, full: s.res, w: [] } : null);
    j.races.push({
      id: `${k}-${nx.slice(0, 4)}`, name: t.name || s.name, start: nx, end: null,
      type: t.type || 'road', kind: t.kind || 'Road', dist: t.dist || '', max: t.max ?? null,
      prov: t.prov || '', region: t.region || 'nam', lat: t.lat, lon: t.lon, status: 'est',
      link: t.link || '', fb: t.fb || '', org: t.org || '',
      note: held ? `${y} chạy ${dd}/${mm}` : `Dự kiến theo lịch ${y} (${dd}/${mm}${src.status === 'est' ? ', cũng là ngày dự kiến' : ''})`,
      note_en: held ? `Held ${+dd} ${M[+mm - 1]} in ${y}` : `Projected from the ${y} date (${+dd} ${M[+mm - 1]}${src.status === 'est' ? ', itself an estimate' : ''})`,
      course: [], ...(L ? { last: L } : {})
    });
  }
  j.races.sort((a, b) => a.start.localeCompare(b.start));
  fs.writeFileSync(RJ, '{\n"updated": ' + JSON.stringify(j.updated) + ',\n"races": [\n' + j.races.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
  if (missing.length) console.log(`Đã thêm ${missing.length} mục dự kiến vào races.json`);
}

// 3. Lưu sổ giải (mỗi giải một dòng). Đặt "off": true cho giải đã dừng hẳn để bỏ qua.
const keys = Object.keys(S.series).sort();
fs.writeFileSync(SJ, '{\n"note": "Sổ giải thường niên, do tools/check-gaps.js cập nhật. off:true = giải đã ngừng tổ chức; every:2 = 2 năm/lần.",\n"series": {\n' +
  keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(S.series[k])).join(',\n') + '\n}}\n');
console.log(`series.json: ${keys.length} giải`);
