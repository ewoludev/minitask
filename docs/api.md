# API Reference

Base URL: `http://localhost:3000/api`

## Authentication

All protected endpoints require an active session (cookie-based via iron-session). Log in first to obtain a session cookie.

---

## Endpoints

### POST /auth/login

Log in with email and password.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe"
}
```

**Errors**: `401` Invalid credentials

---

### POST /auth/logout

Log out and destroy session.

**Response** (200): Session cookie cleared

---

### GET /auth/me

Get current authenticated user.

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe"
}
```

**Errors**: `401` Not authenticated

---

### GET /users

List all users (for assignee dropdown).

**Response** (200):
```json
[
  {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  }
]
```

---

### GET /tasks

List all tasks grouped by status for the board.

**Response** (200):
```json
{
  "columns": {
    "TODO": [{ "id": "uuid", "title": "Task 1", "status": "TODO", "position": 0, ... }],
    "IN_PROGRESS": [],
    "DONE": []
  }
}
```

---

### POST /tasks

Create a new task.

**Request**:
```json
{
  "title": "New task",
  "description": "Optional description",
  "assigneeId": "uuid-or-null"
}
```

**Response** (201): Created task object

**Errors**: `400` Validation error

---

### GET /tasks/:id

Get task details.

**Response** (200): Task object

**Errors**: `404` Task not found

---

### PATCH /tasks/:id

Update task title, description, or assignee.

**Request**:
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "assigneeId": "uuid-or-null"
}
```

**Response** (200): Updated task object

**Errors**: `400` Validation error, `404` Task not found

---

### DELETE /tasks/:id

Delete a task.

**Response** (204): No content

**Errors**: `404` Task not found

---

### PATCH /tasks/:id/move

Move task to a different status and/or position (used by drag & drop).

**Request**:
```json
{
  "status": "IN_PROGRESS",
  "position": 0
}
```

**Response** (200): Updated task object

**Errors**: `400` Validation error, `404` Task not found

---

## Status Values

| Status | Description |
|--------|-------------|
| `TODO` | Task is in the backlog |
| `IN_PROGRESS` | Task is being worked on |
| `DONE` | Task is completed |

## Error Format

All errors return:
```json
{
  "code": "ERROR_CODE",
  "message": "Human-readable description"
}
```
