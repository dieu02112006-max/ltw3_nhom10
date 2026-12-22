# Kien truc Virtual Study Space

## Ranh gioi service

| Service | Cong | Du lieu va trach nhiem |
| --- | ---: | --- |
| auth-service | 8081 | `auth_db`: tai khoan, dang nhap, JWT, ho so va quyen admin |
| room-service | 8082 | `room_db`: danh muc space, phong hoc, yeu thich, ma moi va quyen tham gia |
| realtime-service | 8083 | `realtime_db` va Redis: chat, presence, Pomodoro dong bo, signaling tuy chon |
| productivity-service | 8084 | `productivity_db`: task, note, phien tap trung va thong ke ngay |
| api-gateway | 8080 | Gateway duy nhat cho REST va WebSocket, JWT, correlation ID, Redis rate limit |
| discovery-server | 8761 | Eureka registration va discovery |
| common-lib | — | DTO phan hoi, loi, su kien RabbitMQ va JWT helper dung chung |

## Luong du lieu

- Frontend goi REST qua gateway: `/api/auth/**`, `/api/users/**`, `/api/spaces/**`, `/api/rooms/**`, `/api/tasks/**`, `/api/notes/**`, `/api/stats/**`.
- STOMP/WebSocket di qua gateway `/ws` toi realtime-service; realtime-service xac thuc JWT tren handshake/STOMP CONNECT va kiem tra thanh vien/chu phong cung trang thai phong qua OpenFeign toi `GET /internal/rooms/{roomId}/access`.
- Khi pha tap trung ket thuc, realtime-service phat `FocusSessionCompletedEvent` qua RabbitMQ exchange `vstudy.focus`, routing key `focus.completed`; productivity-service nhan queue `productivity.focus.completed`, luu phien Pomodoro va cong thong ke theo ngay trong cung transaction. Event trung duoc bo qua.
- Cac service dang ky Eureka. Moi service so huu database rieng; khong truy van cheo database.

## Quy tac nghiep vu chinh

- Room phan biet `PRIVATE` va `PUBLIC`; chu phong co the sua/dong phong. Tham gia kiem tra trang thai va suc chua.
- Task, note, profile va thong ke thuoc ve userId lay tu JWT, khong nhan userId tuy y lam danh tinh tu client.
- Presence la tap nguoi dung theo room, can don khi disconnect. Pomodoro la trang thai chia se theo room.
- Video la signaling WebRTC tuy chon; media khong di qua RabbitMQ.
