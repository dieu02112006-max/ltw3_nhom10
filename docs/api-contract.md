# API contract

Base URL qua gateway: `http://localhost:8080`. Cac endpoint duoc gateway chuyen tiep den service tuong ung.

| Method | Path | Y nghia |
| --- | --- | --- |
| POST | `/api/auth/register` | Tao tai khoan |
| POST | `/api/auth/login` | Dang nhap |
| GET/PATCH | `/api/users/me` | Doc/cap nhat ho so |
| GET | `/api/spaces` | Danh sach khong gian hoc |
| GET | `/api/spaces/categories` | Danh muc khong gian |
| GET | `/api/spaces/favorites` | Khong gian da yeu thich |
| POST/DELETE | `/api/spaces/{spaceId}/favorite` | Them hoac bo yeu thich |
| POST | `/api/rooms` | Tao phong hoc |
| GET | `/api/rooms?type=PUBLIC` | Tim phong cong khai |
| POST | `/api/rooms/join` | Tham gia phong bang ma |
| GET/POST | `/api/tasks` | Doc hoac tao task |
| GET/POST | `/api/notes` | Doc hoac tao ghi chu |
| GET | `/api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | Thong ke tap trung |
