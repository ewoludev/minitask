# MiniTask

Lightweight Kanban board for small teams. Drag & drop task management without the bloat of Jira or Trello.

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)

### Development

```bash
# Clone repository
git clone https://github.com/ewoludev/minitask.git
cd minitask

# Copy environment file
cp .env.example .env

# Start development environment (compose.yaml + compose.override.yaml are auto-loaded)
docker compose up

# Open http://localhost:3001
```

### Running Tests

```bash
npm test             # All tests
npm run test:unit    # Unit tests only
npm run test:coverage # Tests with coverage
```

### Production

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d --build
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for iron-session (min 32 chars) |
| `PORT` | No | Server port (default: 3000) |

See `.env.example` for all options.

## Architecture

Modular Monolith built with Next.js 15 (App Router), PostgreSQL, and Prisma.

```
src/
├── modules/
│   ├── auth/       # Authentication (iron-session + bcrypt)
│   ├── board/      # Kanban board (drag & drop with @dnd-kit)
│   └── task/       # Task CRUD
├── shared/         # Shared UI components
└── app/            # Next.js routes & API
```

## API Documentation

API endpoints are documented in `docs/api.md`.

## License
MIT
