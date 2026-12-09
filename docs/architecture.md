# Kiến trúc Virtual Study Space

Maven reactor nằm trong `backend/` và gồm `common-lib`, `discovery-server`, `api-gateway`, `auth-service`, `room-service`, `realtime-service` và `productivity-service`.

| Thành phần | Cổng mặc định | Trách nhiệm |
| --- | ---: | --- |
| api-gateway | 8080 | Cổng vào cho API |
| auth-service | 8081 | Tài khoản và hồ sơ |
| room-service | 8082 | Danh mục không gian, phòng học và yêu thích |
| realtime-service | 8083 | Chat và trạng thái học nhóm |
| productivity-service | 8084 | Task, ghi chú và thống kê |
| discovery-server | 8761 | Đăng ký và tìm dịch vụ |

Các cấu hình kết nối có thể ghi đè bằng biến môi trường. Tên database mặc định của ứng dụng là `ltw3_nhom10`.
