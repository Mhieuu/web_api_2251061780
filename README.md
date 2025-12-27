Online Shop App (Backend + Flutter frontend)
===========================================

Backend (Node.js + Express + Prisma + SQLite)
- Yêu cầu: Node.js 18+, npm.
- Cài đặt:
	1. `npm install`
	2. `cp .env.example .env` rồi chỉnh `JWT_SECRET`; `DATABASE_URL` mặc định trỏ tới `file:./db_exam_2251061780.db`.
	3. Migrate + seed (môi trường dev lần đầu): `npx prisma migrate dev --name init` (seed tự chạy). Nếu đã có migration, dùng `npx prisma migrate deploy && npm run prisma:seed` để đảm bảo dữ liệu mẫu.
- Chạy: `npm run dev` (API tại http://localhost:3000/api, health: /health). Swagger tại /docs.
- Scripts chính: `npm run dev`, `npm run build`, `npm start`, `npm run prisma:migrate`, `npm run prisma:seed`.
- Chức năng chính:
	- Auth khách hàng (JWT), vai trò `CUSTOMER` | `ADMIN`; login/me trả thêm `student_id = 2251061780`.
	- Customers: admin xem danh sách; khách tự xem/cập nhật hồ sơ; admin cập nhật bất kỳ.
	- Products: public list/search/get; admin CRUD; không xóa nếu sản phẩm nằm trong đơn chưa giao.
	- Orders: khách tạo đơn (trừ tồn kho), xem đơn của mình; admin xem tất cả, cập nhật trạng thái/hủy/đặt thanh toán; hủy hoàn tồn kho.

Frontend (Flutter/Dart)
- Thư mục: `frontend_flutter/`.
- Yêu cầu: Flutter SDK 3.13+ (đã enable web nếu chạy Chrome/Edge).
- Cài đặt: `flutter pub get` rồi chạy `flutter run -d chrome` (hoặc thiết bị khác). Cấu hình base URL tại `lib/core/config/app_config.dart` (Android emulator dùng http://10.0.2.2:3000/api, web/desktop dùng http://localhost:3000/api).
- Trạng thái: đã chuyển sang shop (products, cart, orders, profile); hỗ trợ admin CRUD sản phẩm, khách đặt/hủy đơn, cập nhật hồ sơ.

Tài khoản mẫu (seed)
- admin1@example.com / Password123!
- alice@example.com / Password123!
- bob@example.com / Password123!
- carol@example.com / Password123!
- dave@example.com / Password123!

Ghi chú triển khai
- Nếu đổi DB (PostgreSQL/MySQL), cập nhật `DATABASE_URL`, chạy lại migrate và `npx prisma generate`.
- Khi backend đổi, đảm bảo CORS mở cho origin frontend (đã bật cors mặc định).
- Tài liệu API chi tiết: xem [API_DOCUMENTATION.md](API_DOCUMENTATION.md) hoặc Swagger tại `/docs`.
