# API scope

Only two backend services are part of the requested deployment:

- `auth-service`: `http://localhost:8081`, database `ltw3_nhom10`.
- `productivity-service`: `http://localhost:8084`, database `ltw3_nhom10`.

The previous gateway-based API contract described services outside the requested scope and has been removed. The current frontend dashboard keeps quick tasks and notes in browser storage; its room controls are presentation-only. Authentication routes are listed below; productivity REST routes are still pending.

## Authentication

- `POST /api/auth/register` with `{ "email", "password", "displayName" }` creates an account and profile, hashes the password with BCrypt, and returns an access token.
- `POST /api/auth/login` with `{ "email", "password" }` returns a 15-minute access token, a 30-day refresh token, and public user details.
- `POST /api/auth/refresh` with `{ "refreshToken" }` rotates a valid refresh token and returns a new token pair. Only the SHA-256 hash is stored in MySQL.
- `POST /api/auth/logout` with `{ "refreshToken" }` revokes that refresh token.
- `GET/PATCH /api/users/me` reads or updates the current user's display name, avatar URL, and bio.
- `PATCH /api/users/me/password` with `{ "currentPassword", "newPassword" }` changes the password and revokes the user's refresh tokens.
- `GET /api/admin/users` lists accounts; `PATCH /api/admin/users/{id}/status` with `{ "status": "ACTIVE" | "LOCKED" }` locks or unlocks an account. Both routes require an `ADMIN` access-token role.

The frontend stores the access token in local storage and attaches it to API requests.

## Productivity

Productivity routes require `Authorization: Bearer <accessToken>`. The service takes the user ID from the verified token.

- `GET/POST /api/tasks`; `PATCH/DELETE /api/tasks/{id}`.
- `GET/POST /api/notes`; `PATCH/DELETE /api/notes/{id}`.
- `GET/PUT /api/pomodoro/settings` for per-user focus/rest durations.
- `POST /api/pomodoro/sessions` to start; `PATCH /api/pomodoro/sessions/{id}/complete` to finish; `GET /api/pomodoro/sessions?from=YYYY-MM-DD&to=YYYY-MM-DD` for history.
- `GET /api/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` returns daily totals and a range summary.

The dashboard loads and saves tasks, quick notes, Pomodoro settings/sessions, and the seven-day focus total through these routes. Room features remain presentation-only.
