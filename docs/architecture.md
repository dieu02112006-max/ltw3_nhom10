# Virtual Study Space — architecture

The project is scoped to two backend services, as requested. The broader report in `nhom10.docx` is product context; its room, realtime, gateway, and discovery components are not included as running services here.

| Part | Port | Responsibility | Database |
| --- | ---: | --- | --- |
| `auth-service` | 8081 | Account identity, registration, login, profile | `ltw3_nhom10` (`users`, `profiles`, `refresh_tokens`) |
| `productivity-service` | 8084 | Tasks, notes, focus sessions, daily study stats | `ltw3_nhom10` (`tasks`, `notes`, `pomodoro_sessions`, `pomodoro_settings`, `study_stats`) |
| React + Vite frontend | 5173 | Study dashboard, Pomodoro, tasks, notes, scene selection | — |

Both services connect to the existing MySQL schema shown in the project setup. They use separate tables in `ltw3_nhom10`; connection settings can be overridden with `DB_URL`, `DB_USER`, and `DB_PASSWORD`. `common-lib` is a Maven library, not a deployed service.

The interface keeps room and shared-study entry points as product navigation. Room membership, chat, and online presence need a third service and are not backed by this two-service implementation. The dashboard saves its task list and quick note in browser storage so those interactions work in the frontend independently.
