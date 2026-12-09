# Virtual Study Space

Ứng dụng không gian học tập gồm frontend React/Vite và các dịch vụ Spring Boot trong `backend/`: gateway, xác thực, danh mục không gian/phòng học, realtime, năng suất, discovery và thư viện dùng chung.

## Chạy nhanh

1. Cài Java 21, Node.js và MySQL. Tạo database `ltw3_nhom10`; thông tin kết nối có thể đổi bằng `DB_URL`, `DB_USER`, `DB_PASSWORD`.
2. Ở thư mục gốc, chạy `./mvnw.cmd -pl backend/room-service -am spring-boot:run` trên Windows.
3. Chạy giao diện từ `frontend/` bằng `npm install` rồi `npm run dev`.
4. Mở địa chỉ Vite hiển thị trong terminal (thường là `http://localhost:5173`).

Để chạy MySQL/Redis/RabbitMQ bằng Docker, dùng `docker compose up -d`; MySQL trong cấu hình compose dùng cổng máy `3307` và profile `container-db`.
