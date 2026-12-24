# Gắn bộ não Claude cho trợ lý

Trợ lý trong game đã chạy sẵn "bộ não cục bộ" (tổng kết, từ yếu, tra nghĩa từ). Muốn trả lời tự do bằng Claude:

**Lưu ý quan trọng:** gói trả phí claude.ai (Pro/Max) **không** dùng cho phần mềm được. Phần mềm cần **khoá API** riêng, tạo ở https://console.anthropic.com (tính tiền theo lượt dùng). Khoá phải để ở máy chủ trung gian, không để trong code web (ai cũng xem được).

## Các bước (khoảng 10 phút, chú tự làm vì có đăng nhập/khoá)
1. Tạo khoá API ở console.anthropic.com → API keys. Đặt hạn mức chi tiêu thấp (ví dụ 5 USD/tháng).
2. Vào https://dash.cloudflare.com → Workers & Pages → Create → Worker. Dán nội dung file `backend/claude-proxy.js`.
3. Settings → Variables → thêm **Secret** tên `ANTHROPIC_API_KEY` = khoá vừa tạo.
4. Sửa dòng `ALLOW` trong file nếu dùng tên miền riêng. Deploy, copy địa chỉ Worker (dạng `https://xxx.workers.dev`).
5. Trong repo, tạo file `config.json` cạnh `index.html`:
   ```json
   {"ai":{"url":"https://xxx.workers.dev"}}
   ```
   (nếu đã có `config.json` cho bảng xếp hạng Supabase thì thêm khoá `ai` vào cùng file).
6. Mở game → Khu phụ huynh → mục "Phân quyền nhân viên" → bật **AI nâng cao**.

Quyền riêng tư: chỉ câu bé gõ, 8 tin gần nhất và số liệu tổng hợp (lớp, số ngày học, độ chính xác, từ yếu) được gửi đi. Không gửi tên, ảnh, giọng nói. Tính năng mặc định **tắt**.
