# HANDOFF — ABC vui học (trạng thái code)

Cập nhật: 2026-12-24 (bản V3: plus.js) · Nhánh `main` · Web: https://nongnghiepai1-code.github.io/abc-vui-hoc/ · Repo: https://github.com/nongnghiepai1-code/abc-vui-hoc

## 1. Phần mềm là gì
Web game học tiếng Anh cho trẻ (Ngọc Ý lớp 1, Ngọc Mỹ lớp 7, Rubi lớp 7, Dâu lớp 5). Trang tĩnh, không build, JS thuần, chạy trên GitHub Pages. Dữ liệu lưu trong `localStorage` khoá `abc-vui-hoc-v1` (theo từng trình duyệt/thiết bị, chưa có server).

## 2. Cấu trúc file
| File | Việc |
|---|---|
| `index.html` | Khung trang, CSS gốc, nạp các script (có `?v=` để xoá cache) |
| `theme.css` | Giao diện V2 (nạp sau CSS gốc, ghi đè) |
| `v2.js` | Các màn V2: chọn hồ sơ, trang chủ, học/nghe/xếp/kết quả, màn nhân vật 3D, báo cáo phụ huynh, thanh menu dưới (Học/Từ vựng/Chơi/Nói chuyện/Xếp hạng). Nạp cuối cùng |
| `character.js` | Nhân vật SVG + nhân vật 3D, ghép mặt thật lên thân 3D |
| `accounts.js` | 4 tài khoản, mật khẩu, sao, xếp hạng tháng, lễ trao giải, ảnh đại diện, tách nền ảnh (`cutFace`, `whiteOut`, `fixCuts`) |
| `plus.js` | Số liệu phản hồi, gợi ý học, trợ lý AI, phân quyền nhân viên, đăng ký service worker (nạp sau `v2.js`) |
| `sw.js`, `manifest.json`, `icons/` | PWA: cài như app, chạy offline |
| `backend/claude-proxy.js` | Worker nối Claude (chưa triển khai) |
| `apps/`, `docs/` | Project bản máy tính/điện thoại và hướng dẫn |
| `cloud.js`, `sounds.js`, `events*.js`, `talk*.js` | Đồng bộ/sao lưu, âm thanh, sự kiện lễ + mini game + sinh nhật/tặng sao, chat tiếng Anh với Emma & Jack (bài có sẵn) |
| `content/g1|g5|g7.json` | Nội dung bài theo lớp |
| `audio/*.m4a` | Giọng Mỹ thu sẵn (+ manifest) |
| `art/*.webp` | Hình 3D (cắt từ bộ ảnh V2). `art/b_*.webp` = thân không đầu để ghép mặt |
| `vendor/mediapipe/*` | Tách nền ảnh chạy ngay trên máy (ảnh trẻ không gửi đi đâu) |
| `tools/*` | Script hỗ trợ |
| `chay-tren-may.*`, `HUONG-DAN.txt` | Chạy offline trên máy (chưa commit) |

Phiên bản cache hiện tại: `theme.css?v=13`, `character.js?v=20`, `accounts.js?v=16`, `v2.js?v=6`, `cloud.js?v=6`, `sounds.js?v=3`, `talk.js?v=2`.

## 3. Mô hình dữ liệu
`S.accounts[id] = {id,name,grade,vp,pw,avatar{...,useFace},photo,photoFx,cut,cutAR,cutChin,cutSkin,cutClean,stars,months,spent,gifted,own[],outfit3,mode3d,...}`. Tài khoản gốc: `ngocy`, `ngocmy`, `rubi`, `dau`.

## 4. Đã làm xong (đang chạy)
- Nhiệm vụ hằng ngày, giọng Mỹ thu sẵn, 4 tài khoản có mật khẩu.
- Sao, xếp hạng tháng, lễ trao giải, quà của chú Thắng.
- Nhân vật SVG tự tạo + nhân vật 3D (6 bộ đồ của Ngọc Ý, cửa hàng sao).
- Giao diện V2 theo 10 màn thiết kế của chú.
- **Ghép mặt thật lên thân 3D**: ảnh tách nền trong suốt, bỏ tóc/nơ cũ, đầu đặt đúng tâm cổ, cổ pha màu da → màu cổ thân. Bật/tắt bằng nút "Dùng khuôn mặt thật của mình".
- Sự kiện lễ (Noel), mini game, sinh nhật + tặng sao, chat tiếng Anh Emma/Jack, báo cáo phụ huynh, âm thanh.
- Mục **Nói chuyện** trên thanh menu dưới.

## 5. Hạn chế đã biết
- Thân 3D không đầu chỉ có cho **Ngọc Ý**. Ngọc Mỹ/Dâu/Rubi bật mặt thật thì dùng nhân vật vẽ (tay giơ sát đầu, xoá đầu cũ sẽ hỏng tay).
- Ghép mặt mới chỉ thử bằng ảnh giả; chưa thử ảnh thật. Toạ độ cổ `HEAD3`/`NECK3` trong `character.js` đo từ ảnh, có thể cần chỉnh riêng từng bộ đồ.
- Dữ liệu chỉ nằm trên từng thiết bị (chưa có tài khoản/máy chủ thật). Mật khẩu lưu trong trình duyệt, **chưa an toàn**.
- Chat Emma/Jack là kịch bản có sẵn, chưa có AI thật.
- Chưa nghe thử toàn bộ âm thanh, chưa thử trên điện thoại thật.
- `ABC-vui-hoc.zip` (đã loại khỏi git) là bản cũ, cần đóng gói lại.

## 6. Cách chạy / đưa lên mạng
- Chạy thử: `python3 -m http.server 8765 --bind 127.0.0.1` rồi mở http://127.0.0.1:8765/. Sửa file xong nhớ tăng số `?v=` trong `index.html`.
- Đưa lên: commit rồi `git push origin main`; GitHub Pages cập nhật sau 1–2 phút. Commit dùng tên `nongnghiepai1-code` + email noreply của GitHub (không dùng email thật).

## 7. Bản V3 (đã làm cho 10 mục chú giao)
| # | Mục | Kết quả | File |
|---|---|---|---|
| 1 | AI đề xuất | Thẻ "Gợi ý cho bé" ở trang chủ: từ yếu + trò cần luyện, nút "Ôn ngay". Chạy cục bộ, không gửi dữ liệu đi | `plus.js` |
| 2 | Nhanh & mượt | PWA + service worker (cache offline: audio/art/vendor cache-first, code network-first), CSS giảm chuyển động, `content-visibility`, `touch-action` | `sw.js`, `manifest.json`, `icons/`, `theme.css` |
| 3 | Feedback loop | Ghi đúng/sai theo từ, ngày, menu; hỏi bé 😀😐🙁 sau mỗi bài; menu khó (đúng <55% hoặc bị chê) tự giảm còn 5 câu và đưa từ yếu lên trước; bảng chỉ số + tải CSV trong khu phụ huynh | `plus.js` (`a.tel`) |
| 4 | Trợ lý AI góc màn hình | Nút tròn góc phải: tổng kết số liệu, từ yếu, tra nghĩa từ, hướng dẫn dùng game | `plus.js` |
| 5 | Bộ não Claude | Đã có Worker trung gian + nối sẵn; **cần chú tạo khoá API và deploy** (gói claude.ai không dùng được cho app) | `backend/claude-proxy.js`, `docs/CLAUDE-BO-NAO.md` |
| 6 | Giao diện mới | **Chưa làm**: yêu cầu để trống "phong cách này …….". Chú nêu phong cách rồi làm tiếp | — |
| 7 | Bảo mật | CSP + referrer; khoá 30 giây sau 5 lần sai mật khẩu (bé, nhân viên); chặn ảnh đại diện lạ từ máy chủ; mật khẩu đã băm PBKDF2 từ trước. Đề xuất mạnh nhất: đăng nhập thật bằng máy chủ (Supabase Auth) | `index.html`, `accounts.js` |
| 8 | Phân quyền | Vai trò Chủ (`chu`, dùng mật khẩu phụ huynh) / Quản lý / Nhân viên (chỉ xem); nút "Nhân viên" ở màn chọn hồ sơ | `plus.js` |
| 9 | Tên miền | Hướng dẫn từng bước (chú tự mua ở inet.vn) | `docs/TEN-MIEN.md` |
| 10 | Mobile/Desktop | PWA cài từ trình duyệt dùng được ngay; project Electron và Capacitor dựng sẵn (cần build trên máy chú); nộp App Store/Google Play chú tự làm | `apps/`, `docs/CAI-DAT-APP.md` |

**Giới hạn thật của V3:** phân quyền và khoá đăng nhập chạy ở trình duyệt nên chỉ ngăn người dùng thường, không chống được người biết kỹ thuật; muốn bảo mật thật phải có máy chủ. Chưa thử trên điện thoại thật, chưa build app iOS/Android/Desktop, chưa thử AI nâng cao (chưa có khoá). Tài khoản nhân viên do chú tự tạo trong game (con không đặt sẵn mật khẩu nào).

Cache hiện tại: `theme.css?v=15`, `plus.js?v=2`, service worker `abc-v3` (đổi `VER` trong `sw.js` để xoá cache cũ).

## 7a. V4 — nhân vật sống động (`motion.js` + cuối `theme.css` + `a3inner` trong `character.js`)
- 13 biểu cảm: idle, happy, cheer, wink, thinking, sad, worried, surprised, sleepy + **mới**: laugh, love, shy, dance. Mỗi biểu cảm có chuyển động thân (co giãn, nhảy, nghiêng) và đầu riêng (gật, lắc, nghiêng) — `.a3i` thân, `.a3h` đầu.
- Khi ghép mặt thật: má hồng, sao lấp lánh ở mắt (yêu/vui), nước mắt (buồn), giọt mồ hôi (lo). Vị trí mắt/má tính theo ảnh cắt (`--ey`, `--cy`... ước lượng theo tỉ lệ, có thể lệch với vài ảnh).
- Hạt bay theo cảm xúc (tim, sao, 🎉, 💧, ❗, 💤, 🎵) — hàm `burst` trong `motion.js`.
- Đứng yên vẫn cử động: mỗi 4–8 giây nhìn quanh/vươn vai/nhún/nháy mắt/nghĩ/nhảy múa. Chạm nhân vật → 1 trong 11 phản ứng. Đáp án đúng/sai gọi `react()` nên đa dạng hơn (happy→laugh/love, cheer→dance).
- Nhân vật 3D không ghép mặt: biểu cảm mặt là hình có sẵn (Ngọc Ý có 5 tư thế), chỉ thêm chuyển động và hạt bay; không vẽ đè lên mặt gốc.
- Cache: `theme.css?v=17`, `character.js?v=22`, `motion.js?v=1`.

## 7a2. V5 — giữ hồ sơ khi đổi máy (`sync.js`)
- Mỗi hồ sơ bé có `rev` (thời gian sửa cuối). Bật Supabase (`config.json` + `backend/supabase.sql` mới có `save_profile`/`load_profile`) → tự đẩy **toàn bộ** hồ sơ (nhân vật, đồ, ảnh cắt, sao, tiến độ…) và tự kéo về khi đăng nhập máy mới (bản mới hơn thắng, mật khẩu giữ nguyên).
- Luôn có: tải/gộp tệp hồ sơ (khu phụ huynh + nút "Mở hồ sơ từ tệp" ở màn chọn hồ sơ), xin trình duyệt giữ dữ liệu lâu dài, nhắc tải tệp sau 7 ngày.
- **Chưa bật được thay chú**: cần chú tạo project Supabase (docs/DONG-BO-NHIEU-MAY.md). Chưa bật thì chỉ có tệp hồ sơ.
- Đã thử bằng máy chủ giả: lưu → xoá dữ liệu máy → đăng nhập lại → nhân vật/đồ/sao về đúng.

- Gộp thông minh (`mergeAcc` trong `sync.js`): sao/đã chi/tháng lấy số cao nhất, ngày học/từ đã học/sticker/đồ đã mua hợp lại, thẻ ôn từ lấy bậc cao hơn; nhân vật đang chọn, đồ đang mặc, ảnh lấy bản mới hơn. Dùng cho cả gộp tệp lẫn kéo từ mạng, nên hai máy hội tụ về cùng số sao. Lỗi chú báo (máy 34 sao, máy 136 sao) do chưa bật Supabase nên mỗi máy lưu riêng.

## 7a3. Đang chờ (ưu tiên số 1)
Bật đồng bộ nhiều máy: chú phải bấm Connect + Allow cho Supabase (hoặc tự tạo project). Sau đó: tạo project `abc-vui-hoc`, chạy `backend/supabase.sql`, tạo `config.json` (`url` + khoá `anon`, KHÔNG dùng `service_role`), push, rồi thử hai "máy" (xoá localStorage) xem sao/nhân vật khớp. Cho tới lúc đó hai máy chỉ khớp bằng tệp hồ sơ (khu phụ huynh / màn chọn hồ sơ).

## 7b. Việc còn lại
- Mục 6: giao diện theo phong cách chú chọn.
- Triển khai Worker Claude + `config.json` (chú làm bước tạo khoá).
- Máy chủ đăng nhập thật (Supabase Auth) để bảo mật/phân quyền thật và dữ liệu đồng bộ nhiều máy.
- Thân 3D không đầu cho Ngọc Mỹ/Rubi/Dâu.
- Mua tên miền, build và nộp app.

## 8. Quy tắc làm việc
- Không đưa mật khẩu, khoá API, ảnh/giọng của trẻ lên dịch vụ bên ngoài; tách nền và thu âm chạy trên máy.
- Hỏi chú trước khi dùng dịch vụ ngoài mới (đăng ký, trả tiền, mua tên miền, nộp app).
- Trả lời chú bằng tiếng Việt, ngắn gọn, nói thật cái gì đã/chưa kiểm tra.

## 7c. Bài mỗi ngày không trùng hôm trước (24/12/2026)
- `missionToday()` (index.html): từ mới = từ chưa học, bỏ các từ có trong nhiệm vụ gần nhất; học hết một vòng thì xoay lại, ưu tiên từ lâu chưa gặp (`p.shown[id]` = số ngày lần cuối). Từ ôn và từ lấp chỗ trống cũng bỏ từ của nhiệm vụ gần nhất.
- Trò chơi: luôn "Làm quen" rồi 4 trò xoay vòng theo ngày (`DAILY_GAMES`), không bao giờ cùng thứ tự hai ngày liền.
- Từ mới chưa làm xong không bị bắt học lại hôm sau: hẹn ôn sau 2 ngày.
- Đã mô phỏng 45 ngày cho lớp 1/5/7: trùng với hôm trước = 0. Sửa luôn lỗi "Chơi tự do" của lớp 5 (thiếu GAMES[5]).

## 7d. Mua nhân vật bằng sao (25/12/2026)
- Lỗi: bấm nhân vật có giá chỉ hiện nút "Mua" ở dòng thông báo cuối trang, ngoài màn hình nên bé tưởng không mua được. Nay: hộp thoại giữa màn hình (`buyDialog` trong avatar3, v2.js) có ảnh, giá, số dư, nút "Mua ngay"/"Để sau"; thiếu sao thì báo còn thiếu bao nhiêu.
- Giá: váy tiên 5, cánh hoa 20, tím sao 50; Ngọc Mỹ/Rubi/Dâu 30; Cô Emma/Thầy Jack 80 (nhãn "Xịn"). Nhân vật mặc định của mỗi bé và món đang mặc luôn miễn phí (`own3`). Lưu mua: `a.own` 'o3:i', trừ `a.spent`.

## 7e. Sửa mất tiếng phát âm (25/12/2026)
- Nguyên nhân khả dĩ nhất: service worker (sw.js) trả tệp tiếng từ cache bằng đáp ứng 200 nguyên tệp; Safari/iPhone đòi Range (206) nên tệp tiếng câm, chỉ còn tiếng hiệu ứng WebAudio. Nay sw.js (VER abc-v5) không xử lý /audio/ và mọi request có Range.
- playKey: tệp lỗi/bị chặn/quá 6 giây thì tự đọc bằng giọng của máy (speechSynthesis) thay vì im lặng. Mở khóa âm thanh thử lại ở mỗi lần chạm cho tới khi phát được.
- Đã kiểm: 100% từ và câu của lớp 1/5/7 có tệp tiếng; 4 bộ giọng hướng dẫn (chung, m_, r_, d_) đủ.

## 7f. Sao sau khi mua (25/12/2026)
- Lỗi: ô sao ở trang chủ/đầu màn hình hiện TỔNG sao tích lũy (`p.stars`, dùng cho xếp hạng, không giảm) nên mua xong thấy sao "giữ nguyên". Nay các ô sao hiện ví còn lại `chBalance(p)`; "sao tích lũy" ở thống kê và bảng xếp hạng vẫn là tổng.
- sync.js: chữ ký hồ sơ được ghi ngay lúc mở trang, để lần lưu đầu tiên (vd. mua nhân vật) cũng đóng dấu rev, tránh bản cũ trên mạng ghi đè.

## 7g. Đấu trường nâng cao (27/12/2026) — adv.js
- Nút "Đấu trường nâng cao" trên trang chủ (trên ô Nói chuyện). 4 trò: Chạy đua 60 giây (combo, sai trừ 4 giây), Thám tử nghe-gõ (gõ từ/cả câu, gợi ý chữ đầu), Câu nào đúng? (câu bị xáo trộn, 3 tim), Đại chiến Trùm cuối (HP 100, 3 tim, câu hỏi hỗn hợp).
- Dùng từ/câu/giọng thu sẵn của từng lớp; đáp án nhiễu chọn theo độ giống chữ + cùng bài; ưu tiên từ đã học (nếu ≥14 từ).
- Sao: tối đa 40/ngày riêng cho Đấu trường (ADV_CAP), +2 sao lần đầu mỗi trò mỗi ngày, trò "của ngày" thưởng ×1.5 (xoay theo ngày). Điểm tích lũy `p.adv.pts` -> 5 cấp: Tập sự, Chiến binh, Cao thủ, Bậc thầy, Huyền thoại. Dữ liệu: `p.adv` {pts,best,plays,day}.
- Mở rộng sau này: thêm trò vào MODES + MODEFN + QT (sinh câu hỏi) trong adv.js.

## 7h. Tiệm bánh phân số, môn toán đầu tiên (27/12/2026) — math.js
- Ô trên trang chủ, chỉ hiện cho lớp 5 và 7. Mỗi lượt 8 đơn cộng/trừ phân số, 4 nấc (cùng mẫu → mẫu chia hết → khác mẫu → không hình, có trừ); tự lên/xuống nấc.
- Sinh đề + chấm: `math-logic.js` (chấm theo giá trị; nhận ra lỗi cộng cả mẫu, quên đổi tử). Kiểm thử: `node tools/test-math.js`.
- Sao: tối đa 20/ngày riêng cho toán (`MATH_CAP`), 2 sao nếu đúng ngay, 1 sao nếu có sai/gợi ý. Cộng vào tổng sao và xếp hạng tháng. Không tính vào chuỗi ngày.
- Dữ liệu `p.math` {level, plays, right, err, day}; `mergeAcc` trong `sync.js` đã gộp.
- Chưa làm: giọng đọc thu sẵn, báo cáo lỗi cho phụ huynh, thử trên điện thoại thật.

## 7i. Chợ trái cây, toán lớp 1 (27/12/2026) — cuối math.js
- 8 câu/lượt, chọn số 0–10. Nấc: cộng trong 5 → cộng trong 10 → trừ trong 10 → trộn, không hình. Chạm từng quả để đếm.
- Đọc đề bằng giọng máy `vi-VN` (speechSynthesis), chưa có tệp thu sẵn. Dùng chung `p.math` và trần 20 sao/ngày.

## 7j. Cờ vua (27/12/2026) — chess-logic.js, chess.js
- Ô trên trang chủ cho mọi lớp. Đấu với máy: lớp 1 "Gà con" (gần ngẫu nhiên, không cố chiếu hết), lớp 5 "Cáo nhỏ" (tính 1 nước, 25% đi ngẫu nhiên), lớp 7 "Đại bàng" (tính 3 nước). Đi lại/gợi ý: 99/3/1. Có chế độ hai bạn (không tính sao).
- Sao: thắng 5, hòa 2, thua mà đi ≥15 nước 1; tối đa 10/ngày. Dữ liệu `p.chess` (kèm ván dở), gộp trong `mergeAcc`.
- Kiểm thử luật: `node tools/test-chess.js` (perft).
- Giao diện quân và bàn cờ theo ảnh mẫu gia đình đưa: ảnh trong `art/chess/` (12 quân + dải lâu đài).
## 7h. Cờ vua hoàng gia (chess-engine.js + chess.js + art/chess/)
- Hình gốc do chú gửi → tách 12 quân bằng Vision (Swift, trên máy), dựng lại bàn trống (art/chess/board.webp, 1254×1254) từ chính các ô cẩm thạch của hình; hero.webp là hình gốc.
- Bàn là hình thang đối xứng quanh x=630: nửa rộng w(y)=454+0.075(y-490)+7·t^2.2; hàng chia theo phối cảnh (1/w tuyến tính). Công thức nằm trong chess.js (Wf, yOfV, xOfU, pointToUV); sprite đặt theo đáy quân ở 0.93 chiều cao ô, cỡ = FS(0.8)·rộng ô·hệ số.
- chess-engine.js: luật đầy đủ, perft khớp (20/400/8902/197281; kiwipete 48/2039/97862). Máy: Dễ (ngẫu nhiên 55% + 1 nước), Vừa (độ sâu 2), Khó (độ sâu 4, 1,5 giây).
- Sao: thắng Dễ 2 / Vừa 4 / Khó 7, hoà 1/2/3; bớt 1 sao mỗi gợi ý; +1 thắng lần đầu mỗi mức mỗi ngày; trần CH_CAP=15 sao/ngày, tách riêng. Dữ liệu p.chess.
- Banner .chban ngay dưới .advban. Hook kiểm thử: chessGame(level, side) trả {st, setup(fen), clickSq}.

## 7k. Cờ vua hoàng gia THAY bản cờ vua cũ (28/12/2026)
Bản 7j (chess-logic.js, ảnh quân xanh) đã bị thay bằng 7h theo ảnh mới của chú. Dữ liệu p.chess đổi dạng (wins theo mức e/m/h, day.first); sync.js đã sửa gộp. Mất: chế độ hai bạn đấu nhau và lưu ván dở (nếu cần thì thêm lại).

## 7l. Mục Chơi đầy đủ + lưới an toàn (31/12/2026)
hub.js (nạp cuối): mục Chơi thêm Đấu trường, Cờ vua, Toán, Nói chuyện, Từ vựng; hàm màn hình lỗi thì hiện thẻ 'Về trang chủ/Tải lại' thay vì trang trắng. Trang có CSP chặn eval, không dùng eval. chess.js chuẩn hoá dữ liệu p.chess cũ (wins là số).
