# Giữ nguyên hồ sơ các bé khi đổi máy (đồng bộ nhiều máy)

**Vì sao cần:** game chạy trong trình duyệt, dữ liệu mặc định nằm trong từng máy. Đổi máy tính hoặc xoá dữ liệu trình duyệt là mất. Muốn hồ sơ đi theo bé, cần một "kho" trên mạng. Dùng Supabase (miễn phí, không cần thẻ). Việc tạo tài khoản Supabase phải do chú làm (con không tạo tài khoản thay được). Làm một lần, khoảng 5 phút:

1. Vào https://supabase.com → **Start your project** → đăng nhập bằng Google/GitHub → **New project** (đặt tên `abc-vui-hoc`, chọn vùng Singapore, đặt mật khẩu database tuỳ ý).
2. Khi project tạo xong: menu trái **SQL Editor** → **New query** → dán toàn bộ nội dung file `backend/supabase.sql` trong repo → **Run**. (Chạy một lần. Chạy lại cũng không sao.)
3. Menu **Project Settings → API**: copy **Project URL** và khoá **anon public**.
4. Trong repo GitHub, tạo file `config.json` cạnh `index.html`:
   ```json
   {"url":"https://XXXX.supabase.co","key":"ANON_PUBLIC_KEY"}
   ```
   (Khoá anon public được phép công khai. Tuyệt đối **không** dùng khoá `service_role`.) Nếu dùng cả AI nâng cao thì thêm `"ai":{"url":"..."}` vào cùng file.
5. Đợi 1–2 phút. Vào Khu phụ huynh: thấy dòng "✅ Đồng bộ đã BẬT".

## Sau khi bật
- Mỗi thay đổi (nhân vật đã chọn, đồ đã mua, ảnh, sao, tiến độ…) tự lưu lên mạng sau vài giây.
- Ở máy mới: mở link game → chọn bé → nhập mật khẩu cũ → hồ sơ tự về đúng như cũ. Bản nào mới hơn thì thắng.
- Bé nào đã dùng trước khi bật đồng bộ: cứ đăng nhập một lần ở máy cũ, hồ sơ sẽ tự lên mạng.

## Khi chưa bật (hoặc để dự phòng)
- Khu phụ huynh → **Tải tệp hồ sơ**. Cất tệp ở Drive/Zalo.
- Ở máy mới: màn chọn hồ sơ → **Mở hồ sơ từ tệp** (gộp, không xoá hồ sơ khác).

## Lưu ý an toàn
Hồ sơ gắn với mật khẩu của từng bé (đã băm). Ai biết mật khẩu bé thì mở được hồ sơ đó. Hợp với gia đình, chưa phải hệ thống ngân hàng. Ảnh khuôn mặt của bé sẽ nằm trong kho Supabase của chú: chỉ bật nếu chú đồng ý.
