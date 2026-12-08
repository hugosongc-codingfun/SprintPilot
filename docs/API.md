# API reference

All paths begin with `/api`. Protected endpoints require a valid session cookie. Every request other than GET, HEAD and OPTIONS also requires `X-SprintPilot: 1`; the browser client adds this automatically. JSON requests should use `Content-Type: application/json`; plan generation uses multipart form data. Dates are ISO `YYYY-MM-DD` or null. All resources are scoped to the signed-in account.

| Method | Path | Body / result |
|---|---|---|
| GET | `/health` | Service health |
| POST | `/auth/register` | `{name,email,password}`; returns identity and sets cookie |
| POST | `/auth/login` | `{email,password}`; returns identity and sets cookie |
| GET | `/auth/me` | Current identity |
| POST | `/auth/logout` | Clears cookie; 204 |
| GET | `/projects` | Project list with task counts |
| POST | `/projects` | `{name,description?,deadline?}` |
| GET/PATCH/DELETE | `/projects/:projectId` | Read/update/delete own project |
| GET/POST | `/projects/:projectId/tasks` | List/create tasks |
| GET/PATCH/DELETE | `/projects/:projectId/tasks/:taskId` | Read/update/delete a task |
| POST | `/projects/:projectId/plan` | Multipart: `description`, optional `specification` file; returns a draft |
| POST | `/projects/:projectId/plan/accept` | `{tasks:[...]}`; transactional draft acceptance |
| GET | `/projects/:projectId/risks` | Most recent saved analysis or null |
| POST | `/projects/:projectId/risks` | Calculates and saves a fresh analysis |

Task fields: `title`, `description`, `priority` (`LOW`, `MEDIUM`, `HIGH`), `status` (`TODO`, `IN_PROGRESS`, `DONE`), `estimatedHours`, `dueDate`, `dependencyIds`. Draft tasks additionally require a unique temporary `id`; dependencies refer to those temporary IDs. During acceptance, the server translates temporary IDs into database IDs. Draft tasks start in `TODO`.

Errors return `{error: string}` with 400 (invalid input), 401 (unauthenticated), 403 (missing request header), 404 (not found or not owned), 409 (duplicate/conflict), 413 (oversized request), 429 (rate limit), 502 (AI generation failed), 503 (provider unavailable or unconfigured), or 500 (unexpected). When the planning provider is unavailable, the planner returns an error. Risk analysis can return deterministic findings with a source indicator.
