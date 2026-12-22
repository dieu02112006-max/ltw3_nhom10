# API contract khởi đầu

Base URL: `http://localhost:8080`. REST thành công dùng `{ "success": true, "data": ..., "message": "OK" }`. Route yêu cầu đăng nhập nhận `Authorization: Bearer <JWT>`. Gateway chuyển tiếp định danh dưới header nội bộ `X-User-Id`; service không tin header do client gửi trực tiếp.

Gateway yêu cầu JWT hợp lệ cho các route `/api/**` và handshake `/ws`; chỉ `POST /api/auth/register` và `POST /api/auth/login` được miễn xác thực. Với WebSocket, JWT có thể gửi qua query `access_token`. Gateway ghi đè `X-User-Id` và `X-Correlation-Id` từ giá trị đã xác minh/tạo mới. Redis rate limit mặc định 10 request/giây, burst 20; key là userId khi có JWT, nếu không thì là địa chỉ IP. Có thể chỉnh bằng `GATEWAY_RATE_LIMIT_REPLENISH` và `GATEWAY_RATE_LIMIT_BURST`; vượt ngưỡng trả HTTP 429.

| Method | Path | Ý nghĩa |
| --- | --- | --- |
| POST | `/api/auth/register` | Đăng ký `{email,password,displayName}` |
| POST | `/api/auth/login` | Đăng nhập, trả access token |
| GET/PATCH | `/api/users/me` | Đọc/cập nhật hồ sơ |
| GET | `/api/spaces` | Danh sách space theo category |
| POST | `/api/rooms` | Tạo phòng; `type`, `spaceId`, `name`, `maxMembers` |
| GET | `/api/rooms?type=PUBLIC` | Tìm phòng chung mở |
| POST | `/api/rooms/join` | Tham gia qua `{code}` |
| GET/POST | `/api/tasks` | Liệt kê/tạo task |
| GET/POST | `/api/notes` | Liệt kê/tạo note |
| GET | `/api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | Tổng hợp focus theo ngày |

## STOMP destinations

- Kết nối STOMP tại `/ws`; cung cấp JWT bằng query `access_token` khi mở WebSocket hoặc native header `Authorization: Bearer <JWT>` trên frame `CONNECT`.
- Room membership được xác minh bởi `room-service` qua `GET /internal/rooms/{roomId}/access?userId={userId}`; endpoint nội bộ trả `{ "allowed": true|false }` và chỉ cho phép phòng đang hoạt động với chủ phòng hoặc thành viên đã ghi nhận.
- Client gửi `{ "content": "..." }` (tối đa 500 ký tự) tới `/app/rooms/{roomId}/chat`; nhận tin đã lưu, gồm `userId` và `senderName`, tại `/topic/rooms/{roomId}/chat`.
- Tải lịch sử bằng `GET /api/rooms/{roomId}/chat?limit=50` kèm Bearer JWT. Kết quả có tối đa 100 tin theo thứ tự thời gian tăng dần, kèm `senderName`. Các tin chat mẫu lấy từ `docs/ltw3_nhom10.sql` được nạp vào `realtime_db` khi MySQL khởi tạo lần đầu.
- Gửi `{}` tới `/app/rooms/{roomId}/presence` để tham gia, hoặc `/app/rooms/{roomId}/presence/leave` để rời presence; nhận danh sách thành viên online tại `/topic/rooms/{roomId}/presence`. Presence được dọn khi WebSocket disconnect.
- Gửi `{ "action": "START|RESUME|PAUSE|RESET|FOCUS|SHORT_BREAK|LONG_BREAK|SYNC" }` tới `/app/rooms/{roomId}/pomodoro`; trạng thái chung nhận tại `/topic/rooms/{roomId}/pomodoro`. Focus mặc định 25 phút, nghỉ ngắn 5 phút, nghỉ dài 15 phút.
- Tín hiệu WebRTC tùy chọn: gửi `{ "targetUserId": 2, "type": "offer|answer|ice", "payload": {} }` tới `/app/rooms/{roomId}/signal`; người nhận subscribe `/user/queue/signals`. Chỉ thành viên đang online trong cùng phòng mới nhận tín hiệu.
- Khi focus kết thúc tự động, realtime-service phát `FocusSessionCompletedEvent` lên exchange `vstudy.focus`, routing key `focus.completed`. Productivity-service tiêu thụ queue `productivity.focus.completed`, lưu phiên và cộng tổng phút/số phiên theo ngày; bản tin lặp không cộng thống kê lần hai.

Room-service cung cấp endpoint nội bộ nói trên; realtime-service từ chối yêu cầu nếu service không phản hồi thay vì mặc định cho phép truy cập. `ROOM_SERVICE_URL` có thể cấu hình URL trực tiếp; nếu để trống, client dùng Eureka. Seed chat tự chạy ở lần khởi tạo MySQL đầu tiên; với volume đã tồn tại, có thể chạy `mysql -h localhost -uroot -p realtime_db < backend/database/realtime-chat-seed.sql`.
