# Bản đồ Race Việt Nam

Bản đồ các giải chạy road, trail và ba môn tại Việt Nam trong 12 tháng tới.

**Xem:** https://tuhocvachiase-cyber.github.io/race-map/ · English: https://tuhocvachiase-cyber.github.io/race-map/#en

**Tool video đường chạy (RouteCast):** https://tuhocvachiase-cyber.github.io/race-map/run-video/ — nạp GPX/TCX/FIT từ Strava/COROS, xuất video 3D cho road & trail. Xử lý hoàn toàn trên máy người dùng.

Trang tự chọn tiếng Anh cho trình duyệt không dùng tiếng Việt; nút **EN / VI** ở góc trên để đổi.

## Khu vực quản trị (sửa ngay trên trang)

1. Tạo token: https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories** → `race-map`
   - Permissions → Repository → **Contents: Read and write**
2. Mở trang, bấm **Quản trị** ở cuối trang (hoặc vào `.../race-map/#admin`), dán token.
3. Dùng **+ Thêm giải**, **Sửa**, **Xóa**. Mỗi lần lưu là một commit vào `races.json`; website cập nhật sau 1–2 phút.

Token chỉ lưu trong trình duyệt của bạn (nếu chọn "Ghi nhớ"), không nằm trong code. Không đăng nhập trên máy dùng chung. Bấm **Thoát quản trị** để xóa token khỏi trình duyệt; muốn thu hồi hẳn thì xóa token trong GitHub Settings.

## Cập nhật giải thủ công

Toàn bộ dữ liệu nằm trong `races.json`, mỗi dòng là một giải. Trang web tự đọc file này, nên chỉ cần sửa `races.json` là xong (1–2 phút sau GitHub Pages cập nhật).

Sửa trên web: mở `races.json` → biểu tượng bút chì → sửa → **Commit changes**.

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| `name` | Tên giải | `"Techcombank HCMC International Marathon"` |
| `start` / `end` | Ngày bắt đầu / kết thúc (YYYY-MM-DD), `end` để `null` nếu chạy 1 ngày | `"2026-12-06"` |
| `type` | Màu ghim: `road`, `trail`, `other` (băng đồng, Ironman, fun run) | `"road"` |
| `kind` | Nhãn hiển thị | `"Road (đêm)"` |
| `dist` | Các cự ly | `"5–42K"` |
| `max` | Cự ly dài nhất (km), dùng cho bộ lọc; `null` nếu chưa rõ | `42` |
| `prov` | Địa điểm hiển thị | `"TP.HCM (Thủ Đức)"` |
| `region` | `bac`, `trung`, `nam` | `"nam"` |
| `lat` / `lon` | Tọa độ ghim | `10.78`, `106.7` |
| `status` | `open` đang mở · `closed` hết vé · `tbd` chưa công bố · `est` dự kiến | `"open"` |
| `org` | Đơn vị tổ chức (bấm trên trang để lọc các giải cùng BTC) | `"VietRace365"` |
| `link` | Trang đăng ký chính thức | `"https://…"` |
| `course` | Cung đường theo cự ly: `[{"d":"42K","gpx":"link GPX","map":"link ảnh bản đồ"}]` | BTC thường công bố vài ngày trước race day |
| `fb` | Fanpage chính thức (chỉ dán trang đã kiểm chứng) | `"https://www.facebook.com/…"` |
| `note` | Ghi chú ngắn (tiếng Việt) | `"AIMS, hợp săn PR"` |
| `note_en` | Ghi chú tiếng Anh, để trống thì bản tiếng Anh không hiện | `"AIMS-certified, good for a PB"` |
| `last` | Lần tổ chức gần nhất: `y` năm, `n` số VĐV, `q` `"+"` (hơn) / `"~"` (gần) / `""`, `src` link nguồn, `full` trang tra kết quả đầy đủ (vd. sportstats.one), `w` danh sách `[cự ly, nhất nam, thời gian, nhất nữ, thời gian]`; `p` (tùy chọn) kết quả chi tiết theo cự ly: `{d, m:[[tên,tg]×3], f:[[tên,tg]×3], ag:[[nhóm tuổi,"M"/"F",tên,tg]]}` — top 3 nam/nữ và hạng 1 theo lứa tuổi, hiện ở ô kết quả nhanh trên thẻ giải. `tools/check-gaps.js` tự chép `last` sang mục năm sau của cùng giải | `{"y":2025,"n":11000,"q":"+","w":[["42K","Huỳnh Anh Khôi","2:25:15","Phạm Thị Hồng Lệ","2:53:57"]]}` |
| `id` | Mã duy nhất, không trùng | `"tcb-hcmc-2026"` |

Giải đã diễn ra tự ẩn khỏi bản đồ. `index.html` cũng chứa một bản dữ liệu dự phòng để trang vẫn chạy khi được dán thẳng vào Google Sites bằng "Mã nhúng".

## Góp ý của người xem

Trang có nút **Báo sai** trên từng giải, **+ Đề xuất giải** và **Góp ý cho trang**. Góp ý được ghi vào Google Sheet và gửi email báo. Các nút chỉ hiện khi `config.json` có `feedbackUrl`.

Cài đặt một lần: làm theo hướng dẫn ở đầu file `feedback/Code.gs`, rồi dán URL ứng dụng web vào `config.json`:

```json
{ "feedbackUrl": "https://script.google.com/macros/s/…/exec" }
```

## Nhúng vào Google Sites

**Chèn → Nhúng → Theo URL** → dán `https://tuhocvachiase-cyber.github.io/race-map/`.

Thông tin tổng hợp từ nhiều nguồn công khai, chỉ mang tính tham khảo; cần tự kiểm chứng tại trang chính thức của từng giải.

## Phạm vi hiển thị

Trang tự tính theo ngày hiện tại: hiện các giải từ **1 tháng trước** (đánh dấu "Đã diễn ra", xếp cuối danh sách) đến **13 tháng tới**. Không cần sửa code khi sang tháng mới.

## Cập nhật tự động hằng tuần

Một tác vụ Claude theo lịch chạy **sáng thứ Hai hằng tuần**: tra cứu giải mới, đổi ngày, trạng thái đăng ký, link/fanpage chính thức, kết quả các giải vừa diễn ra; sửa `races.json`, chạy `node build.js` rồi commit lên nhánh `main`. Mỗi commit tự động có tiêu đề "Cập nhật tự động …" để dễ xem lại hoặc hoàn tác.

### Chống sót giải thường niên

- `series.json` là **sổ giải thường niên**: mỗi giải (khóa = `id` bỏ đuôi năm, vd `lai-chau-marathon`) lưu ngày tổ chức gần nhất và thông tin mẫu. Sổ này giữ nguyên cả khi mục cũ đã bị xóa khỏi `races.json`.
- `node tools/check-gaps.js` lấy lần tổ chức mới nhất đã biết của mỗi giải (đã chạy, sắp chạy hoặc dự kiến); nếu lần đó + 364 ngày vẫn nằm trong cửa sổ 13 tháng mà chưa có mục thì báo thiếu. Thêm `--fix` để tự tạo mục "dự kiến" (cùng thứ trong tuần, năm sau). Nhờ vậy các tháng cuối cửa sổ không bị hụt số giải.
- Giải đã ngừng tổ chức: đặt `"off": true` trong `series.json`. Giải 2 năm/lần: `"every": 2`.
- Mỗi tuần tác vụ tự động còn đối chiếu lịch tổng hợp **bestmarathon.vn/race-info** (cả các giải đã diễn ra) để phát hiện giải chưa có trong sổ.

## Mã nguồn

- `src/app.js`, `src/style.css`, `src/vn-path.txt`: mã nguồn giao diện và đường viền bản đồ.
- `build.js`: ghép mã nguồn + `races.json` thành `index.html` (`node build.js`).
