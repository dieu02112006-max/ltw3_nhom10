# Virtual Study Space

Ung dung khong gian hoc tap gom frontend React/Vite va cac dich vu Spring Boot trong `backend/`: gateway, auth, room, realtime, productivity, discovery va common-lib.

## Chạy toàn bộ bằng Docker

Mở Docker Desktop và bảo đảm Docker Engine đã chạy. Nếu chưa có `.env`, sao chép `.env.example` thành `.env`.

Tại thư mục gốc, chạy

```powershell
docker compose up --build -d
```

Mở http://localhost:3000. Xem trạng thái và nhật ký bằng

```powershell
docker compose ps
docker compose logs -f
```

Dừng các container bằng `docker compose down`. MySQL giữ dữ liệu trong volume khi dừng.

Compose khởi động frontend, các service Spring Boot, MySQL, Redis và RabbitMQ. Lần đầu cần tải image và thư viện Maven nên có thể mất vài phút.

## Chuyển dữ liệu từ bản SQL cũ

Dữ liệu trong `docs/ltw3_nhom10.sql` đã được chuyển vào MySQL của dự án đang chạy. Bản sao trước khi chuyển nằm trong `.migration-backups/` và được Git bỏ qua.

Script `backend/database/migrate-legacy.sql` dùng cho lần chuyển vào database có bảng người dùng trống. Script giả định bản SQL cũ đã được nhập vào database riêng tên `legacy_import`. Không chạy lại trên dữ liệu đã chuyển. Các phòng riêng tư được nhập ở trạng thái ngừng hoạt động vì cấu trúc phòng hiện tại không lưu mật khẩu phòng. Phiên đăng nhập cũ không được khôi phục.

## Chạy trực tiếp trên máy

1. Cài Java 21, Node.js và MySQL. Import [backend/database/full-project.sql](backend/database/full-project.sql) bằng MySQL Workbench hoặc dòng lệnh để tạo database và bảng; file không chèn dữ liệu giả. Sao chép `.env.example` thành `.env`; các Spring service sẽ tự đọc thông tin kết nối từ file đó.
2. Mở một terminal riêng cho từng dịch vụ backend và chạy từ thư mục gốc dự án:

## Docker MySQL

Chay `docker compose --profile container-db up -d mysql` de su dung MySQL tren cong 3307. Docker tu chay `backend/database/full-project.sql` tren volume moi.

## Build

Tu thu muc goc chay `.\mvnw.cmd package` tren Windows.

Để chạy riêng MySQL bằng Docker, dùng `docker compose up -d mysql`. Trên volume MySQL mới, Docker tự chạy `full-project.sql`; file init không chạy lại trên volume đã tồn tại. MySQL ánh xạ sang cổng máy 3307; đổi `DB_URL` trong `.env` sang cổng 3307 nếu backend chạy trực tiếp trên máy.

## Đổi mật khẩu kết nối database

Đổi `DB_PASSWORD` trong file `.env` ở thư mục gốc. Cả Spring services và Docker Compose đều dùng giá trị này; sau khi sửa, khởi động lại các service. Với MySQL đã có sẵn, hãy đổi mật khẩu tài khoản MySQL cho khớp với giá trị mới trong `.env`.

| Component | Port |
| --- | ---: |
| Gateway | 8080 |
| Auth | 8081 |
| Room | 8082 |
| Realtime | 8083 |
| Productivity | 8084 |
| Eureka | 8761 |
| Frontend (Vite) | 5173 |
# Dữ liệu ảnh không gian

Bảng `study_spaces` lưu ảnh tĩnh ở `image_url` và video ở `video_url`.
Danh mục mặc định có 20 ảnh và video chuyển động được tạo từ các ảnh đó.
Tệp được phục vụ từ `frontend/public/scenes`. Nguồn ảnh là các đường dẫn Unsplash
trong lịch sử danh mục. Có thể tạo lại video bằng
`frontend/scripts/generate_scene_media.cjs` với curl và ffmpeg.

Với cơ sở dữ liệu đã có bản trùng, sao lưu trước khi chạy
`backend/database/fix-space-media.sql`. Script gộp các dòng có cùng tên,
danh mục và đường dẫn, đồng thời cập nhật liên kết phòng, yêu thích và tùy chọn.
Các đường dẫn `/assets/scenes/` từ bản cũ cần tệp gốc tương ứng.
