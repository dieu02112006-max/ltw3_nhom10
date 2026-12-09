# Virtual Study Space

Virtual Study Space is a study dashboard with two backend services: `auth-service` and `productivity-service`.

The supplied report describes a broader virtual study room product. This project follows the requested two-service scope: authentication/profile data belongs to `auth-service`; tasks, notes, Pomodoro sessions, and study stats belong to `productivity-service`. Room discovery and realtime collaboration are represented as UI concepts and are outside these two service boundaries.

## Layout

- `backend/`: Java 21 Maven multi-module project.
- `frontend/`: React + Vite UI scaffold.
- `docs/architecture.md`: service ownership and communication paths.
- `docs/api-contract.md`: initial REST and STOMP contract.
- `docs/postman-collection.json`: starter API collection.

## Run dependencies

Start your MySQL server and make sure the `ltw3_nhom10` database is available. Copy `.env.example` to `.env` and set `DB_USER`/`DB_PASSWORD` for your local MySQL account. The optional Docker database is separate and uses port 3307: `docker compose --profile container-db up -d mysql`. Start the two Spring Boot applications, then the Vite frontend.

## Build Spring Boot modules

The root `pom.xml` is a Maven aggregator for `backend/`; the backend POM includes `common-lib`, `auth-service`, and `productivity-service`. From the project root, run `.\mvnw.cmd package` on Windows (or `./mvnw package` on Unix). Each executable service is a separate Spring Boot application.

The former demo source is preserved in `.legacy/demo-src/` and is outside the Maven reactor. Active Spring Boot source is under each module in `backend/`.

The frontend opens on the login screen. Register an account (email, password of at least 8 characters, and display name); the auth service writes to `users` and `profiles` in `ltw3_nhom10`. Click the profile at the bottom of the sidebar to log out.

## Ports

| Component | Port |
| --- | ---: |
| Auth | 8081 |
| Productivity | 8084 |
| Frontend (Vite) | 5173 |
