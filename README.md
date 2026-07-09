# Task Manager Web App

Full-stack task manager: **Django + Django REST Framework** backend (using `viewsets.ViewSet`, not `ModelViewSet`) and a **React (Hooks)** frontend built with Vite. SQLite database, native `fetch` for API calls.

```
/backend/    Django project (taskmanager) + tasks app
/frontend/   React (Vite) app
```

## Backend setup

Requires Python 3.10+.

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver      # serves on http://127.0.0.1:8000
```

## Frontend setup

Requires Node 18+.

```bash
cd frontend
npm install
npm run dev                     # serves on http://localhost:5173
```

Open http://localhost:5173 with the backend running.

The frontend reads the API base URL from `VITE_API_URL` (defaults to `http://127.0.0.1:8000`).

## API endpoints

| Method | Endpoint        | Description |
|--------|-----------------|-------------|
| GET    | `/tasks/`       | List all tasks (newest first) |
| POST   | `/tasks/`       | Create a task — `{"title": "...", "description": "..."}` (description optional) |
| GET    | `/tasks/{id}/`  | Retrieve one task |
| PUT    | `/tasks/{id}/`  | Update a task's **title & description** (completed is read-only here) |
| PATCH  | `/tasks/{id}/`  | **Toggle** completed status. Empty body flips the flag; `{"completed": true/false}` sets it explicitly |
| DELETE | `/tasks/{id}/`  | Delete a task (204 on success) |

Task shape:

```json
{
  "id": 1,
  "title": "Buy milk",
  "description": "",
  "completed": false,
  "created_at": "2026-07-09T15:42:43.134198Z"
}
```

## Notes & assumptions

- Per the spec, `TaskViewSet` extends `viewsets.ViewSet` with explicit `list` / `create` / `retrieve` / `update` / `partial_update` / `destroy` methods rather than `ModelViewSet`.
- `completed` is marked read-only in the serializer, so PUT cannot change it — only PATCH can, keeping the two verbs' responsibilities separate as specced.
- PATCH with an empty body toggles; an explicit `{"completed": bool}` is also accepted so clients can set a known state.
- CORS is enabled for the Vite dev origins (`localhost:5173` / `127.0.0.1:5173`) via `django-cors-headers`.
- Missing `title` on POST/PUT returns `400` with a field error; unknown IDs return `404`.
- The UI handles loading, empty, and error states (error banner with a Retry button).
- No auth — tasks are global, as the spec doesn't mention users/login.
