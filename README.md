# Virtual Study Space

Ứng dụng không gian học tập gồm frontend React/Vite và các dịch vụ Spring Boot trong `backend/`: gateway, xác thực, danh mục không gian/phòng học, realtime, năng suất, discovery và thư viện dùng chung.

## Chạy nhanh

1. Cài Java 21, Node.js và MySQL. Tạo database `ltw3_nhom10`; cấu hình `DB_URL`, `DB_USER`, `DB_PASSWORD` trong môi trường chạy backend (mẫu ở `.env.example`).
2. Trong các terminal riêng, khởi động `discovery-server`, `auth-service`, `room-service` và `api-gateway` bằng Maven Wrapper. Ví dụ trên Windows: `.\mvnw.cmd -pl backend/auth-service -am spring-boot:run`. Đăng nhập/đăng ký gọi auth-service ở cổng 8081; gateway ở cổng 8080 dùng cho không gian và phòng học.
3. Trong thư mục `frontend/`, chạy `npm install` rồi `npm run dev`.
4. Mở `http://localhost:5173`. Chỉ tài khoản có role `ADMIN` mới vào được `http://localhost:5173/admin`.

Để chạy MySQL bằng Docker, dùng `docker compose --profile container-db up -d mysql`. Cấu hình này ánh xạ MySQL sang cổng máy 3307; cập nhật `DB_URL` tương ứng nếu dùng Docker.

## Cấp quyền quản trị

Đăng ký tài khoản người dùng trước, sau đó cấp role bằng lệnh SQL trong database `ltw3_nhom10`: `UPDATE users SET role='ADMIN' WHERE email='email-cua-ban';`. Đăng xuất rồi đăng nhập lại để nhận role mới. Tài khoản thường vẫn dùng trang học tập, còn trang quản trị yêu cầu role `ADMIN` được auth-service xác nhận.
