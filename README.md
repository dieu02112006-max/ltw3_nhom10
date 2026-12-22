# Virtual Study Space

Ung dung khong gian hoc tap gom frontend React/Vite va cac dich vu Spring Boot trong `backend/`: gateway, auth, room, realtime, productivity, discovery va common-lib.

## Chay nhanh

1. Cai Java 21, Node.js va MySQL. Import `backend/database/full-project.sql` de tao database va schema `ltw3_nhom10`.
2. Cau hinh `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` va cac bien Redis/RabbitMQ neu can.
3. Khoi dong discovery, auth, room, realtime, productivity, gateway va frontend.

## Docker MySQL

Chay `docker compose --profile container-db up -d mysql` de su dung MySQL tren cong 3307. Docker tu chay `backend/database/full-project.sql` tren volume moi.

## Build

Tu thu muc goc chay `.\mvnw.cmd package` tren Windows.

## Ports

| Component | Port |
| --- | ---: |
| Gateway | 8080 |
| Auth | 8081 |
| Room | 8082 |
| Realtime | 8083 |
| Productivity | 8084 |
| Eureka | 8761 |
| Frontend (Vite) | 5173 |
