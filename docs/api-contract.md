<<<<<<< HEAD
# API scope

Only two backend services are part of the requested deployment:

- `auth-service`: `http://localhost:8081`, database `ltw3_nhom10`.
- `productivity-service`: `http://localhost:8084`, database `ltw3_nhom10`.

The previous gateway-based API contract described services outside the requested scope and has been removed. The current frontend dashboard keeps quick tasks and notes in browser storage; its room controls are presentation-only. Authentication routes are listed below; productivity REST routes are still pending.

## Authentication

- `POST /api/auth/register` with `{ "email", "password", "displayName" }` creates an account and profile, hashes the password with BCrypt, and returns an access token.
- `POST /api/auth/login` with `{ "email", "password" }` returns a 15-minute access token, a 30-day refresh token, and public user details.
- `POST /api/auth/refresh` with `{ "refreshToken" }` rotates a valid refresh token and returns a new token pair. Only the SHA-256 hash is stored in MySQL.
- `POST /api/auth/logout` with `{ "refreshToken" }` revokes that refresh token.
- `GET/PATCH /api/users/me` reads or updates the current user's display name, avatar URL, and bio.
- `PATCH /api/users/me/password` with `{ "currentPassword", "newPassword" }` changes the password and revokes the user's refresh tokens.
- `GET /api/admin/users` lists accounts; `PATCH /api/admin/users/{id}/status` with `{ "status": "ACTIVE" | "LOCKED" }` locks or unlocks an account. Both routes require an `ADMIN` access-token role.

The frontend stores the access token in local storage and attaches it to API requests.

## Productivity

Productivity routes require `Authorization: Bearer <accessToken>`. The service takes the user ID from the verified token.

- `GET/POST /api/tasks`; `PATCH/DELETE /api/tasks/{id}`.
- `GET/POST /api/notes`; `PATCH/DELETE /api/notes/{id}`.
- `GET/PUT /api/pomodoro/settings` for per-user focus/rest durations.
- `POST /api/pomodoro/sessions` to start; `PATCH /api/pomodoro/sessions/{id}/complete` to finish; `GET /api/pomodoro/sessions?from=YYYY-MM-DD&to=YYYY-MM-DD` for history.
- `GET /api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` returns daily totals and a range summary.

The dashboard loads and saves tasks, quick notes, Pomodoro settings/sessions, and the seven-day focus total through these routes. Room features remain presentation-only.
=======
# API contract khởi đầu

Base URL: `http://localhost:8080`. REST thành công dùng `{ "success": true, "data": ..., "message": "OK" }`. Route yêu cầu đăng nhập nhận `Authorization: Bearer <JWT>`. Gateway chuyển tiếp định danh dưới header nội bộ `X-User-Id`; service không tin header do client gửi trực tiếp.

| Method | Path | Ý nghĩa |
| --- | --- | --- |
| POST | `/api/auth/register` | Đăng ký `{email,password,displayName}` |
| POST | `/api/auth/login` | Đăng nhập, trả access token |
| GET/PATCH | `/api/users/me` | Đọc/cập nhật hồ sơ |
| GET | `/api/spaces` | Danh sách space theo category |
| GET | `/api/spaces/categories` | Danh sách danh mục không gian học |
| GET | `/api/spaces/favorites` | Không gian yêu thích của người dùng |
| POST/DELETE | `/api/spaces/{spaceId}/favorite` | Thêm/xóa không gian yêu thích |
| POST | `/api/rooms` | Tạo phòng; `type`, `spaceId`, `name`, `maxMembers` |
| GET | `/api/rooms?type=PUBLIC` | Tìm phòng chung mở |
| POST | `/api/rooms/join` | Tham gia qua `{code}` |

Các endpoint yêu cầu người dùng đăng nhập lấy `userId` từ header nội bộ `X-User-Id` do gateway gắn sau khi xác thực JWT. Không gửi header này trực tiếp từ client.
| GET/POST | `/api/tasks` | Liệt kê/tạo task |
| GET/POST | `/api/notes` | Liệt kê/tạo note |
| GET | `/api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | Tổng hợp focus theo ngày |

## STOMP destinations

- Kết nối STOMP tại `/ws`; cung cấp JWT bằng query `access_token` khi mở WebSocket hoặc native header `Authorization: Bearer <JWT>` trên frame `CONNECT`.
- Room membership được xác minh bởi `room-service` qua `GET /internal/rooms/{roomId}/access?userId={userId}`; endpoint nội bộ trả `{ "allowed": true|false }`.
- Client gửi `{ "content": "..." }` (tối đa 500 ký tự) tới `/app/rooms/{roomId}/chat`; nhận tin đã lưu, gồm `userId` và `senderName`, tại `/topic/rooms/{roomId}/chat`.
- Tải lịch sử bằng `GET /api/rooms/{roomId}/chat?limit=50` kèm Bearer JWT. Kết quả có tối đa 100 tin theo thứ tự thời gian tăng dần, kèm `senderName`. Các tin chat mẫu lấy từ `docs/ltw3_nhom10.sql` được nạp vào `realtime_db` khi MySQL khởi tạo lần đầu.
- Gửi `{}` tới `/app/rooms/{roomId}/presence` để tham gia, hoặc `/app/rooms/{roomId}/presence/leave` để rời presence; nhận danh sách thành viên online tại `/topic/rooms/{roomId}/presence`. Presence được dọn khi WebSocket disconnect.
- Gửi `{ "action": "START|RESUME|PAUSE|RESET|FOCUS|SHORT_BREAK|LONG_BREAK|SYNC" }` tới `/app/rooms/{roomId}/pomodoro`; trạng thái chung nhận tại `/topic/rooms/{roomId}/pomodoro`. Focus mặc định 25 phút, nghỉ ngắn 5 phút, nghỉ dài 15 phút.
- Tín hiệu WebRTC tùy chọn: gửi `{ "targetUserId": 2, "type": "offer|answer|ice", "payload": {} }` tới `/app/rooms/{roomId}/signal`; người nhận subscribe `/user/queue/signals`. Chỉ thành viên đang online trong cùng phòng mới nhận tín hiệu.
- Khi focus kết thúc tự động, realtime-service phát `FocusSessionCompletedEvent` lên exchange `vstudy.focus`, routing key `focus.completed`.

Room-service hiện cần cung cấp endpoint nội bộ nói trên để quyền phòng hoạt động; realtime-service từ chối yêu cầu nếu service không phản hồi thay vì mặc định cho phép truy cập. `ROOM_SERVICE_URL` có thể cấu hình URL trực tiếp; nếu để trống, client dùng Eureka. Seed chat tự chạy ở lần khởi tạo MySQL đầu tiên; với volume đã tồn tại, có thể chạy `mysql -h localhost -uroot -p realtime_db < backend/database/realtime-chat-seed.sql`.
>>>>>>> origin/main
