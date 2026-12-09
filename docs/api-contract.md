# API contract

Base URL qua gateway: `http://localhost:8080`. Các endpoint xác thực, không gian và phòng được gateway chuyển tiếp đến service tương ứng.

| Method | Path | Ý nghĩa |
| --- | --- | --- |
| POST | `/api/auth/register` | Tạo tài khoản |
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/spaces` | Danh sách không gian học |
| GET | `/api/spaces/categories` | Danh mục không gian |
| GET | `/api/spaces/favorites` | Không gian đã yêu thích |
| POST/DELETE | `/api/spaces/{spaceId}/favorite` | Thêm hoặc bỏ yêu thích |
| POST | `/api/rooms` | Tạo phòng học |
| GET | `/api/rooms?type=PUBLIC` | Tìm phòng công khai |
| POST | `/api/rooms/join` | Tham gia phòng bằng mã |
| GET/POST | `/api/tasks` | Đọc hoặc tạo task |
| GET/POST | `/api/notes` | Đọc hoặc tạo ghi chú |
