# API contract khoi dau

Base URL: `http://localhost:8080`. REST thanh cong dung `{ "success": true, "data": ..., "message": "OK" }`. Route yeu cau dang nhap nhan `Authorization: Bearer <JWT>`. Gateway chuyen tiep dinh danh duoi header noi bo `X-User-Id`; service khong tin header do client gui truc tiep.

Gateway yeu cau JWT hop le cho cac route `/api/**` va handshake `/ws`; chi `POST /api/auth/register` va `POST /api/auth/login` duoc mien xac thuc. Redis rate limit mac dinh 10 request/giay, burst 20; key la userId khi co JWT, neu khong thi la dia chi IP.

| Method | Path | Y nghia |
| --- | --- | --- |
| POST | `/api/auth/register` | Dang ky `{email,password,displayName}` |
| POST | `/api/auth/login` | Dang nhap, tra access token |
| GET/PATCH | `/api/users/me` | Doc/cap nhat ho so |
| GET | `/api/spaces` | Danh sach space theo category |
| GET | `/api/spaces/categories` | Danh sach danh muc khong gian hoc |
| GET | `/api/spaces/favorites` | Khong gian yeu thich cua nguoi dung |
| POST/DELETE | `/api/spaces/{spaceId}/favorite` | Them/xoa khong gian yeu thich |
| POST | `/api/rooms` | Tao phong; `type`, `spaceId`, `name`, `maxMembers` |
| GET | `/api/rooms?type=PUBLIC` | Tim phong chung mo |
| POST | `/api/rooms/join` | Tham gia qua `{code}` |
| GET/POST | `/api/tasks` | Liet ke/tao task |
| GET/POST | `/api/notes` | Liet ke/tao note |
| GET | `/api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` | Tong hop focus theo ngay |

## STOMP destinations

- Ket noi STOMP tai `/ws`; cung cap JWT bang query `access_token` khi mo WebSocket hoac native header `Authorization: Bearer <JWT>` tren frame `CONNECT`.
- Room membership duoc xac minh boi room-service qua `GET /internal/rooms/{roomId}/access?userId={userId}`.
- Client gui `{ "content": "..." }` toi `/app/rooms/{roomId}/chat`; nhan tin da luu tai `/topic/rooms/{roomId}/chat`.
- Gui `{}` toi `/app/rooms/{roomId}/presence` de tham gia, hoac `/app/rooms/{roomId}/presence/leave` de roi presence.
- Gui `{ "action": "START|RESUME|PAUSE|RESET|FOCUS|SHORT_BREAK|LONG_BREAK|SYNC" }` toi `/app/rooms/{roomId}/pomodoro`; trang thai chung nhan tai `/topic/rooms/{roomId}/pomodoro`.
- Tin hieu WebRTC tuy chon gui `{ "targetUserId": 2, "type": "offer|answer|ice", "payload": {} }` toi `/app/rooms/{roomId}/signal`.
- Khi focus ket thuc, realtime-service phat `FocusSessionCompletedEvent` len exchange `vstudy.focus`, routing key `focus.completed`; productivity-service tieu thu queue `productivity.focus.completed`, luu phien va cong thong ke theo ngay.

Room-service cung cap endpoint kiem tra quyen noi bo; realtime-service tu choi truy cap khi room-service khong phan hoi. `ROOM_SERVICE_URL` co the cau hinh URL truc tiep; neu de trong, client dung Eureka. Seed chat tu chay o lan khoi tao MySQL dau tien.
