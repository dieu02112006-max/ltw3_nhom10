# Kiến trúc Virtual Study Space

## Ranh giới service

| Service | Cổng | Dữ liệu và trách nhiệm |
| --- | ---: | --- |
| auth-service | 8081 | `auth_db`: tài khoản, đăng nhập, JWT, hồ sơ và quyền admin |
| room-service | 8082 | `room_db`: danh mục space, phòng học, yêu thích, mã mời và quyền tham gia |
| realtime-service | 8083 | `realtime_db` và Redis: chat, presence, Pomodoro đồng bộ, signaling tùy chọn |
| productivity-service | 8084 | `productivity_db`: task, note, phiên tập trung và thống kê ngày |
| api-gateway | 8080 | Gateway duy nhất cho REST và WebSocket, JWT, correlation ID, rate limit |
| discovery-server | 8761 | Eureka registration và discovery |
| common-lib | — | DTO phản hồi, lỗi, sự kiện RabbitMQ và JWT helper dùng chung |

## Luồng dữ liệu

- Frontend gọi REST qua gateway: `/api/auth/**`, `/api/users/**`, `/api/spaces/**`, `/api/rooms/**`, `/api/tasks/**`, `/api/notes/**`, `/api/stats/**`.
- STOMP/WebSocket đi qua `/ws`; realtime-service xác thực JWT trên handshake/STOMP CONNECT, kiểm tra quyền phòng với endpoint nội bộ của room-service, lưu presence/Pomodoro trong Redis và lưu lịch sử chat trong `realtime_db`.
- Khi pha tập trung kết thúc, realtime-service phát `FocusSessionCompletedEvent` qua RabbitMQ; productivity-service lưu phiên và cộng thống kê ngày.
- Các service đăng ký Eureka. Mỗi service sở hữu database riêng; không truy vấn chéo database.

## Quy tắc nghiệp vụ chính

- Room phân biệt `PRIVATE` và `PUBLIC`; chủ phòng có thể sửa/đóng phòng. Tham gia kiểm tra trạng thái và sức chứa.
- Task, note, profile và thống kê thuộc về userId lấy từ JWT, không nhận userId tùy ý làm danh tính từ client.
- Presence là tập người dùng theo room, cần dọn khi disconnect. Pomodoro là trạng thái chia sẻ theo room.
- Video là signaling WebRTC tùy chọn; media không đi qua RabbitMQ.
