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
| POST | `/api/rooms/join` | Tham gia phong bang ma moi |
| GET | `/api/rooms/mine` | Danh sach phong dang tham gia |
| GET | `/api/rooms/{id}` | Chi tiet phong da tham gia |
| POST | `/api/rooms/{id}/join` | Tham gia phong cong khai |
| PATCH | `/api/rooms/{id}` | Chu phong cap nhat ten, che do, khong gian va suc chua |
| POST | `/api/rooms/{id}/invite` | Chu phong doi ma moi |
| POST | `/api/rooms/{id}/leave` | Thanh vien roi phong |
| POST | `/api/rooms/{id}/close` | Chu phong dong phong |
| GET | `/api/rooms/admin` | Quan tri vien xem tat ca phong |
| POST | `/api/rooms/admin/{id}/close` | Quan tri vien dong phong |
| GET | `/api/rooms/{id}/chat?limit=50` | Doc lich su chat khi la thanh vien |

Danh sach `GET /api/rooms` chi tra phong cong khai dang hoat dong. Ma moi chi tra cho chu phong. Tao va cap nhat phong nhan `name`, `type` (PUBLIC hoac PRIVATE), `spaceId` (co the null), `maxMembers` (2–100).

Chat va trang thai online dung WebSocket STOMP tai `/ws`. Ket noi qua gateway voi tham so `access_token`, dang ky `/topic/rooms/{id}/chat` va `/topic/rooms/{id}/presence`; gui den `/app/rooms/{id}/chat` hoac `/app/rooms/{id}/presence`. Thanh vien phai tham gia phong truoc khi ket noi.

Pomodoro chung dang ky `/topic/rooms/{id}/pomodoro` va gui `{"action":"SYNC"}` den `/app/rooms/{id}/pomodoro`. Cac lenh gom START, RESUME, PAUSE, RESET, FOCUS, SHORT_BREAK va LONG_BREAK.
| GET/POST | `/api/tasks` | Doc hoac tao task |
| GET/POST | `/api/notes` | Doc hoac tao ghi chu |
| GET | `/api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | Thong ke tap trung |
