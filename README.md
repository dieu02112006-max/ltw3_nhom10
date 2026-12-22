# Virtual Study Space

Starter project for a virtual study room platform, organized into auth, room, realtime, productivity, gateway, and discovery services.

The supplied requirements describe account registration and profile management, spaces and rooms, shared presence/chat/Pomodoro, tasks/notes/focus statistics, Eureka discovery, JWT gateway authentication, Redis, and RabbitMQ. The realtime service implements JWT-protected STOMP, room-access checks, room presence, persisted chat history, shared Pomodoro state and focus events; its destinations and the room-service access-check contract are documented in `docs/api-contract.md`.

## Layout

- `backend/`: Java 21 Maven multi-module project.
- `frontend/`: React + Vite UI scaffold.
- `docs/architecture.md`: service ownership and communication paths.
- `docs/api-contract.md`: initial REST and STOMP contract.
- `docs/postman-collection.json`: starter API collection.

## Run dependencies

Copy `.env.example` to `.env`, then run `docker compose up -d` to start MySQL, Redis, and RabbitMQ. Start Eureka, the services, and finally the gateway.

## Build Spring Boot modules

The root `pom.xml` is a Maven aggregator for `backend/`; the backend POM manages Java 21, Spring Boot, and Spring Cloud versions. From the project root, run `.\mvnw.cmd package` on Windows (or `./mvnw package` on Unix). Each executable service is a separate Spring Boot application; `common-lib` is a shared library.

The former demo source is preserved in `.legacy/demo-src/` and is outside the Maven reactor. Active Spring Boot source is under each module in `backend/`.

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
