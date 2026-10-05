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

## AI Code Review

Checkpoint `solution-review-pr-agent` zawiera referencyjną konfigurację
PR-Agent uruchamianego przez GitHub Actions z modelem dostępnym przez
OpenRouter. Aby użyć jej we własnym repozytorium:

1. Skopiuj `.pr_agent.toml` do katalogu głównego.
2. Skopiuj `.github/workflows/ai-review.yml` do tego samego katalogu.
3. Dodaj sekret GitHub Actions o nazwie `OPENROUTER_API_KEY`.
4. Umieść oba pliki na domyślnej gałęzi przed otwarciem testowego PR-a.
5. Jeżeli projekt ma pliki ze standardami, dodaj ich ścieżki do
   `repo_context_files` w `.pr_agent.toml`.

Workflow publikuje aktualizowany raport zbiorczy oraz próbuje przypinać
kluczowe uwagi do konkretnych linii diffu. Nie wykonuje kodu z analizowanego
PR-a i nie podejmuje decyzji o merge.

## License
MIT
