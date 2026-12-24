# HANDOFF — ABC vui học (trạng thái code)

Cập nhật: 2026-12-24 · Nhánh `main` · Web: https://nongnghiepai1-code.github.io/abc-vui-hoc/ · Repo: https://github.com/nongnghiepai1-code/abc-vui-hoc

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

## 7. Việc sẽ làm tiếp (chú giao, chưa làm)
1. **Tính năng AI đề xuất**: gợi ý bài kế tiếp theo lỗi sai, ôn từ yếu theo lịch lặp lại, độ khó thích ứng, báo cáo tuần cho phụ huynh.
2. **Nhanh & mượt**: nén ảnh/âm thanh, tải chậm (lazy-load), service worker (chạy offline), tách/rút gọn JS, đo Lighthouse.
3. **Vòng phản hồi (feedback loop)**: ghi lại số liệu từng menu (đúng/sai, thời gian, bỏ giữa chừng), nút đánh giá, dùng số liệu để chỉnh độ khó và nội dung.
4. **Trợ lý AI ở góc màn hình**: chat hỏi đáp, tổng kết số liệu.
5. **Gắn bộ não Claude**: cần một máy chủ trung gian giữ khoá API. Không đặt khoá hay tài khoản Claude trong code web. Lưu ý: gói trả phí claude.ai khác với API; cần khoá API tạo trong Anthropic Console, chú tự tạo và nhập vào máy chủ.
6. **Thiết kế lại giao diện** theo phong cách chú sẽ nêu (chỗ "……" trong yêu cầu còn để trống).
7. **Bảo mật**: quét toàn bộ, băm mật khẩu, bỏ mật khẩu khỏi `localStorage`, đăng nhập có máy chủ, giới hạn quyền, bảo vệ ảnh trẻ.
8. **Phân quyền**: vai trò chủ/quản lý/nhân viên/phụ huynh/học sinh và tài khoản dựng sẵn. Cần máy chủ; mật khẩu khởi tạo sẽ đưa riêng cho chú, không ghi trong repo.
9. **Tên miền**: chú tự mua ở inet.vn (thanh toán QR); con hướng dẫn trỏ DNS về GitHub Pages (file `CNAME`, bản ghi A/CNAME, bật HTTPS).
10. **Bản cài đặt**: PWA (cài từ trình duyệt) làm trước; app iOS/Android (Capacitor) để đưa lên App Store/Google Play, cần tài khoản nhà phát triển của chú; bản máy tính (Electron/Tauri).

Thứ tự đề xuất: 2 → 3 → 1 → 7+8 (cùng máy chủ) → 4+5 → 6 → 9 → 10.

## 8. Quy tắc làm việc
- Không đưa mật khẩu, khoá API, ảnh/giọng của trẻ lên dịch vụ bên ngoài; tách nền và thu âm chạy trên máy.
- Hỏi chú trước khi dùng dịch vụ ngoài mới (đăng ký, trả tiền, mua tên miền, nộp app).
- Trả lời chú bằng tiếng Việt, ngắn gọn, nói thật cái gì đã/chưa kiểm tra.
