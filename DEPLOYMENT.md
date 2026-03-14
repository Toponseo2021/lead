# S NEW ROOF - Deployment Guide

## Quick Start

### Local Development
```bash
bun install
bun run dev
```

### Production Build
```bash
bun run build
bun run start
```

---

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

#### Prerequisites
- Vercel CLI installed (`npm i -g vercel`)
- Vercel account

#### Deploy Steps
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy to production
vercel --prod
```

#### Environment Variables (Set in Vercel Dashboard)
```
DATABASE_URL=file:/app/db/production.db
APIFY_API_TOKEN=your_apify_token
OPENROUTER_API_KEY=your_openrouter_key
ZAI_API_KEY=your_zai_key
```

---

### Option 2: Docker

Deploy using Docker for full control over the environment.

#### Prerequisites
- Docker installed
- Docker Compose installed

#### Deploy Steps
```bash
# 1. Build and start containers
docker-compose up -d --build

# 2. Check container status
docker-compose ps

# 3. View logs
docker-compose logs -f app
```

#### Stop Containers
```bash
docker-compose down
```

---

### Option 3: Manual Deployment

Deploy to any VPS or cloud provider.

#### Prerequisites
- Node.js 20+
- Bun runtime
- SQLite3

#### Deploy Steps
```bash
# 1. Clone repository
git clone <repository-url>
cd snewroof

# 2. Install dependencies
bun install

# 3. Set up environment
cp .env.example .env
# Edit .env with your values

# 4. Initialize database
bunx prisma migrate deploy

# 5. Build application
bun run build

# 6. Start with PM2 (recommended)
pm2 start npm --name "snewroof" -- start

# Or start directly
bun run start
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | SQLite database path | Yes |
| `APIFY_API_TOKEN` | Apify API token | No |
| `OPENROUTER_API_KEY` | OpenRouter API key | No |
| `ZAI_API_KEY` | Z-AI SDK API key | No |

---

## Database Management

### Migrations
```bash
# Create migration
bunx prisma migrate dev --name description

# Apply migrations
bunx prisma migrate deploy

# Reset database
bunx prisma migrate reset
```

### Backup
```bash
# Backup SQLite database
cp db/custom.db db/backup-$(date +%Y%m%d).db
```

---

## Health Check

### API Endpoints
- Dashboard: `GET /api/dashboard`
- Health: `GET /api/health` (if implemented)

### Docker Health Check
```bash
docker inspect --format='{{.State.Health.Status}}' snewroof-app
```

---

## Testing

### Run Tests
```bash
# All tests
bun test

# With UI
bun test:ui

# View report
bun test:report
```

---

## Troubleshooting

### Common Issues

1. **Build fails with Prisma error**
   ```bash
   bunx prisma generate
   bun run build
   ```

2. **Database locked**
   ```bash
   # Stop all processes using the database
   lsof db/custom.db
   ```

3. **Port already in use**
   ```bash
   # Find and kill process on port 3000
   lsof -i :3000
   ```

---

## Production Checklist

- [ ] Environment variables set
- [ ] Database initialized
- [ ] SSL certificate configured (if self-hosted)
- [ ] Firewall rules configured
- [ ] Monitoring/alerting set up
- [ ] Backup strategy implemented
- [ ] Rate limiting configured
- [ ] Error tracking enabled

---

## Support

- Website: https://snewroof.com
- Phone: (714) 555-ROOF
- Email: info@snewroof.com

---

**S NEW ROOF** - Professional Roofing Services
Orange County & Los Angeles County, CA
