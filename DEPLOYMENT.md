# Deployment Guide

## VPS Deployment (Docker Compose)

### Prerequisites

- VPS with Docker & Docker Compose installed
- SSH access

### Step 1: Prepare Server

```bash
ssh user@your-server

# Install Docker (if not installed)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

### Step 2: Clone and Configure

```bash
git clone https://github.com/AsMaestro/minitask.git
cd minitask

# Create production environment file
cp .env.example .env.production
nano .env.production
```

**Required production values** (DATABASE_URL is composed automatically in `compose.yaml`):
```bash
POSTGRES_USER=minitask
POSTGRES_PASSWORD=GENERATE_STRONG_PASSWORD
POSTGRES_DB=minitask_prod
SESSION_SECRET=GENERATE_SECURE_SECRET
```

Generate secure secrets:
```bash
openssl rand -base64 32
```

### Step 3: Deploy

```bash
# Use the production env file
cp .env.production .env

# Build and start with prod overlay
docker compose -f compose.yaml -f compose.prod.yaml up -d --build

# Run migrations
docker compose -f compose.yaml -f compose.prod.yaml exec app npx prisma migrate deploy

# Check status
docker compose -f compose.yaml -f compose.prod.yaml ps
docker compose -f compose.yaml -f compose.prod.yaml logs -f
```

### Step 4: Seed Initial User

```bash
docker compose -f compose.yaml -f compose.prod.yaml exec app npx prisma db seed
```

### Maintenance

```bash
# View logs
docker compose -f compose.yaml -f compose.prod.yaml logs -f app

# Restart services
docker compose -f compose.yaml -f compose.prod.yaml restart

# Update deployment
git pull
docker compose -f compose.yaml -f compose.prod.yaml up -d --build

# Backup database
docker compose -f compose.yaml -f compose.prod.yaml exec db pg_dump -U minitask minitask_prod > backup.sql
```

### Monitoring

Basic health check:
```bash
curl http://localhost:3000/
```

Recommended monitoring:
- Uptime: UptimeRobot, Healthchecks.io
- Logs: Loki, Papertrail
- Metrics: Prometheus + Grafana
