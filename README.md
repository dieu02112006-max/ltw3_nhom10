# Virtual Study Space

<<<<<<< HEAD
Virtual Study Space is a study dashboard with two backend services: `auth-service` and `productivity-service`.

The supplied report describes a broader virtual study room product. This project follows the requested two-service scope: authentication/profile data belongs to `auth-service`; tasks, notes, Pomodoro sessions, and study stats belong to `productivity-service`. Room discovery and realtime collaboration are represented as UI concepts and are outside these two service boundaries.
=======
Starter project for a virtual study room platform, organized into auth, room, realtime, productivity, gateway, and discovery services.

The supplied requirements describe account registration and profile management, spaces and rooms, shared presence/chat/Pomodoro, tasks/notes/focus statistics, Eureka discovery, JWT gateway authentication, Redis, and RabbitMQ. The realtime service implements JWT-protected STOMP, room-access checks, room presence, persisted chat history, shared Pomodoro state and focus events; its destinations and the room-service access-check contract are documented in `docs/api-contract.md`.
>>>>>>> origin/main

## Layout

- `backend/`: Java 21 Maven multi-module project.
- `frontend/`: React + Vite UI scaffold.
- `docs/architecture.md`: service ownership and communication paths.
- `docs/api-contract.md`: initial REST and STOMP contract.
- `docs/postman-collection.json`: starter API collection.

## Run dependencies

<<<<<<< HEAD
Start your MySQL server and make sure the `ltw3_nhom10` database is available. Copy `.env.example` to `.env` and set `DB_USER`/`DB_PASSWORD` for your local MySQL account. The optional Docker database is separate and uses port 3307: `docker compose --profile container-db up -d mysql`. Start the two Spring Boot applications, then the Vite frontend.

## Build Spring Boot modules

The root `pom.xml` is a Maven aggregator for `backend/`; the backend POM includes `common-lib`, `auth-service`, and `productivity-service`. From the project root, run `.\mvnw.cmd package` on Windows (or `./mvnw package` on Unix). Each executable service is a separate Spring Boot application.

The former demo source is preserved in `.legacy/demo-src/` and is outside the Maven reactor. Active Spring Boot source is under each module in `backend/`.

The frontend opens on the login screen. Register an account (email, password of at least 8 characters, and display name); the auth service writes to `users` and `profiles` in `ltw3_nhom10`. Click the profile at the bottom of the sidebar to log out.

=======
Copy `.env.example` to `.env`, then run `docker compose up -d` to start MySQL, Redis, and RabbitMQ. Start Eureka, the services, and finally the gateway.

## Build Spring Boot modules

The root `pom.xml` is a Maven aggregator for `backend/`; the backend POM manages Java 21, Spring Boot, and Spring Cloud versions. From the project root, run `.\mvnw.cmd package` on Windows (or `./mvnw package` on Unix). Each executable service is a separate Spring Boot application; `common-lib` is a shared library.

The former demo source is preserved in `.legacy/demo-src/` and is outside the Maven reactor. Active Spring Boot source is under each module in `backend/`.

>>>>>>> origin/main
## Ports

| Component | Port |
| --- | ---: |
<<<<<<< HEAD
| Auth | 8081 |
| Productivity | 8084 |
| Frontend (Vite) | 5173 |
=======
| Gateway | 8080 |
| Auth | 8081 |
| Room | 8082 |
| Realtime | 8083 |
| Productivity | 8084 |
| Eureka | 8761 |
>>>>>>> origin/main
