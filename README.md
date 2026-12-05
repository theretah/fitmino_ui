# Fitmino

React + TypeScript + Vite fitness tracking frontend. The frontend contains no seeded/demo user data and does not connect directly to Firebase or Gemini. All persisted data and AI operations are delegated to your backend.

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to your backend origin. Requests include credentials (`credentials: include`) for cookie-based authentication. Adjust this in `src/services/http.ts` if your auth strategy differs.

## Backend API contract currently expected

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/profile` | Get current user's profile |
| PUT | `/api/profile` | Create/update profile |
| GET | `/api/health-logs` | List health logs, newest first |
| POST | `/api/health-logs` | Create health log |
| DELETE | `/api/health-logs/{id}` | Delete health log |
| GET | `/api/workout-plans` | List saved plans |
| POST | `/api/workout-plans` | Save generated plan |
| DELETE | `/api/workout-plans/{id}` | Delete saved plan |
| POST | `/api/coach/plans` | Generate a workout plan |
| POST | `/api/coach/chat` | Send coach chat messages |

The coach endpoints are backend-owned; keep Gemini credentials on the server, never in Vite environment variables.

### Response shapes

- `GET /api/profile`: `Profile`
- `GET /api/health-logs`: `HealthLog[]`
- `POST /api/health-logs`: created `HealthLog` (must include `id`)
- `GET /api/workout-plans`: `WorkoutPlan[]`
- `POST /api/workout-plans`: created `WorkoutPlan` (must include `id`)
- `POST /api/coach/plans`: `WorkoutPlan`
- `POST /api/coach/chat`: `{ "reply": "..." }`

See `src/types/index.ts` for the TypeScript DTO contracts and `src/services` for endpoint mappings. These routes and DTOs are a proposed frontend contract, not an existing backend implementation.

## Notes

- No mock/demo records or in-memory persistence fallback.
- Initial profile fields are empty until returned by the API.
- API failures are shown in the app rather than silently switching to local data.
