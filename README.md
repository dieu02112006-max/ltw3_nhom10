# Virtual Study Space

Ứng dụng không gian học tập gồm frontend React/Vite và các dịch vụ Spring Boot trong `backend/`: gateway, xác thực, danh mục không gian/phòng học, realtime, năng suất, discovery và thư viện dùng chung.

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

## Chạy trực tiếp trên máy

1. Cài Java 21, Node.js và MySQL. Import [backend/database/full-project.sql](backend/database/full-project.sql) bằng MySQL Workbench hoặc dòng lệnh để tạo database và bảng; file không chèn dữ liệu giả. Sao chép `.env.example` thành `.env`; các Spring service sẽ tự đọc thông tin kết nối từ file đó.
2. Mở một terminal riêng cho từng dịch vụ backend và chạy từ thư mục gốc dự án:

   ```powershell
   .\mvnw.cmd -f backend\discovery-server\pom.xml spring-boot:run
   .\mvnw.cmd -f backend\auth-service\pom.xml spring-boot:run
   .\mvnw.cmd -f backend\room-service\pom.xml spring-boot:run
   .\mvnw.cmd -f backend\productivity-service\pom.xml spring-boot:run
   .\mvnw.cmd -f backend\api-gateway\pom.xml spring-boot:run
   ```

   Giữ các terminal mở. Frontend gọi auth-service để đăng nhập/đăng ký và API Gateway cho không gian, phòng, công việc, ghi chú và thống kê. Dữ liệu chỉ xuất hiện sau khi người dùng đăng ký hoặc tạo nội dung; các danh mục chưa có dữ liệu sẽ hiển thị trống.
3. Trong terminal khác, chạy frontend:

   ```powershell
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```

4. Mở `http://localhost:5173`. Chỉ tài khoản có role `ADMIN` mới vào được `http://localhost:5173/admin`.

Để chạy riêng MySQL bằng Docker, dùng `docker compose up -d mysql`. Trên volume MySQL mới, Docker tự chạy `full-project.sql`; file init không chạy lại trên volume đã tồn tại. MySQL ánh xạ sang cổng máy 3307; đổi `DB_URL` trong `.env` sang cổng 3307 nếu backend chạy trực tiếp trên máy.

## Đổi mật khẩu kết nối database

Đổi `DB_PASSWORD` trong file `.env` ở thư mục gốc. Cả Spring services và Docker Compose đều dùng giá trị này; sau khi sửa, khởi động lại các service. Với MySQL đã có sẵn, hãy đổi mật khẩu tài khoản MySQL cho khớp với giá trị mới trong `.env`.

## Cấp quyền quản trị

Đăng ký tài khoản người dùng trước, sau đó cấp role bằng lệnh SQL trong database `ltw3_nhom10`: `UPDATE users SET role='ADMIN' WHERE email='email-cua-ban';`. Đăng xuất rồi đăng nhập lại để nhận role mới. Tài khoản thường vẫn dùng trang học tập, còn trang quản trị yêu cầu role `ADMIN` được auth-service xác nhận.

Trang quản trị hiển thị danh sách tài khoản, phòng và thư viện mà các API tải được; các bảng trống là bình thường trước khi có người dùng tạo dữ liệu.
