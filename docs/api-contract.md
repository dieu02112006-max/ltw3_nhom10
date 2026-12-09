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

- Client gửi `/app/rooms/{roomId}/chat`; nhận `/topic/rooms/{roomId}/chat`.
- Client gửi `/app/rooms/{roomId}/pomodoro`; nhận `/topic/rooms/{roomId}/pomodoro`.
- Presence nhận `/topic/rooms/{roomId}/presence`.
- Tín hiệu WebRTC tùy chọn dùng `/app/rooms/{roomId}/signal` và topic riêng cho người nhận.

Các đường dẫn mô tả hợp đồng đích; hoàn thiện controller từng service theo phần triển khai.
