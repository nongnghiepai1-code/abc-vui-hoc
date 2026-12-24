# Bản cài đặt

## Cách nhanh nhất: cài từ trình duyệt (đã có sẵn, PWA)
- Android (Chrome): menu ⋮ → "Cài đặt ứng dụng". iPhone (Safari): Chia sẻ → "Thêm vào MH chính".
- Máy tính (Chrome/Edge): biểu tượng cài đặt ở thanh địa chỉ.
Có biểu tượng riêng, mở toàn màn hình, chạy offline sau lần mở đầu.

## Bản máy tính (Windows/Mac/Linux) — `apps/desktop`
```bash
cd apps/desktop && npm install && npm start      # chạy thử
npm run dist                                      # đóng gói file cài đặt
```
## Bản iOS/Android (Capacitor) — `apps/mobile`
```bash
cd apps/mobile && npm install
npm run sync            # chép web vào app
npx cap add android && npx cap add ios
npx cap open android    # mở Android Studio → Build → Generate Signed Bundle
npx cap open ios        # mở Xcode (cần máy Mac) → Product → Archive
```
## Đưa lên cửa hàng (chú tự làm, vì cần tài khoản và thanh toán)
- Google Play: tài khoản nhà phát triển 25 USD (một lần). Tải file .aab, điền mô tả, ảnh chụp màn hình, chính sách bảo mật. Vì là app cho trẻ em nên phải khai báo mục "Designed for Families".
- Apple App Store: Apple Developer Program 99 USD/năm. Bắt buộc có chính sách bảo mật và khai báo dành cho trẻ em (Kids Category).
- Cả hai cửa hàng đều yêu cầu trang chính sách bảo mật: dữ liệu bé lưu trong máy, ảnh khuôn mặt xử lý trên máy, không bán dữ liệu.
Con có thể soạn giúp chính sách bảo mật và mô tả cửa hàng khi chú cần.
