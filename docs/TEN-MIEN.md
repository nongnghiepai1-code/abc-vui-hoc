# Gắn tên miền riêng

1. Mua tên miền tại https://inet.vn (thanh toán QR). Ví dụ `abcvuihoc.vn`.
2. Trong repo GitHub → Settings → Pages → **Custom domain** → nhập tên miền → Save. (GitHub tự tạo file `CNAME`.)
3. Tại inet.vn → Quản lý DNS, thêm:
   - 4 bản ghi **A** cho `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 bản ghi **CNAME** cho `www` → `nongnghiepai1-code.github.io`
4. Đợi 10–60 phút, quay lại Settings → Pages, tick **Enforce HTTPS**.
5. Nếu dùng AI nâng cao: thêm `https://tên-miền-của-chú` vào `ALLOW` trong `backend/claude-proxy.js` và deploy lại.
6. Lưu ý: dữ liệu bé lưu theo từng địa chỉ web. Đổi sang tên miền mới thì dùng "Sao lưu / chuyển sang link mới" trong Khu phụ huynh để chuyển dữ liệu.
