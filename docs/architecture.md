# Kien truc Virtual Study Space

Maven reactor nam trong `backend/` va gom `common-lib`, `discovery-server`, `api-gateway`, `auth-service`, `room-service`, `realtime-service` va `productivity-service`.

| Thanh phan | Cong mac dinh | Trach nhiem |
| --- | ---: | --- |
| api-gateway | 8080 | Cong vao cho REST va WebSocket |
| auth-service | 8081 | Tai khoan, ho so va JWT |
| room-service | 8082 | Danh muc khong gian, phong va yeu thich |
| realtime-service | 8083 | Chat, presence va Pomodoro dong bo |
| productivity-service | 8084 | Task, ghi chu va thong ke |
| discovery-server | 8761 | Eureka discovery |

Cac service ket noi database `ltw3_nhom10` va cac cau hinh ket noi co the ghi de bang bien moi truong.
