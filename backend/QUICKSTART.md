# OrgMind Backend - Quick Start Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+

## Setup (5 minutes)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with:
   - PostgreSQL connection string
   - Redis URL
   - Your API keys (Anthropic, OpenAI, Gemini, Groq)
   - Stripe keys (optional for development)
   - JWT secrets (generate any random strings)
   - A 64-character hex encryption key (or generate: `openssl rand -hex 32`)

3. **Initialize database**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   Server runs on `http://localhost:3001`

## Test the API

### 1. Register a User
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123",
    "name": "Your Name"
  }'
```

Response includes `accessToken` for authenticated requests.

### 2. Create an Organization
```bash
curl -X POST http://localhost:3001/organizations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "My Startup",
    "context": "We build AI products for enterprises"
  }'
```

Copy the `id` from the response.

### 3. Create an Agent
```bash
curl -X POST http://localhost:3001/organizations/ORG_ID/agents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "agentDefId": "CEO",
    "provider": "CLAUDE",
    "nodePosition": {"x": 0, "y": 0}
  }'
```

### 4. Chat with an Agent
```bash
curl -X POST http://localhost:3001/organizations/ORG_ID/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "agentId": "AGENT_ID",
    "message": "How should we approach fundraising?"
  }'
```

### 5. Broadcast to Multiple Agents
```bash
curl -X POST http://localhost:3001/organizations/ORG_ID/broadcast \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "message": "What are our top 3 priorities this quarter?",
    "agents": ["AGENT_ID_1", "AGENT_ID_2"]
  }'
```

### 6. Check Usage Stats
```bash
curl http://localhost:3001/usage/stats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Development Tips

### Environment Validation
The server validates all required environment variables on startup and will fail gracefully with clear error messages if any are missing.

### Database Migrations
```bash
# Create a new migration after schema changes
npm run prisma:migrate

# Reset database (development only)
npx prisma migrate reset
```

### Viewing Database
```bash
# Open Prisma Studio (GUI for database)
npx prisma studio
```

### Seed Different Test Data
Edit `prisma/seed.js` and run:
```bash
npm run prisma:seed
```

## Architecture Highlights

### Domain-Driven Design
Each feature (auth, agents, billing, etc.) has its own folder with:
- `.validator.js` - Zod validation schemas
- `.service.js` - Business logic
- `.controller.js` - HTTP handlers
- `.routes.js` - Endpoint definitions

### Middleware Stack
- **authenticate** - Verifies JWT tokens
- **validateRequest** - Zod validation
- **rateLimiter** - Redis-based rate limiting
- **errorHandler** - Centralized error handling

### Provider Abstraction
All AI providers (Claude, OpenAI, Gemini, Groq) use the same interface:
```javascript
callProvider(provider, systemPrompt, messages, apiKey)
```

### BYOK Encryption
User-provided API keys are encrypted at rest:
- Method: AES-256-GCM
- Key rotation script: `scripts/rotate-encryption-key.js`

## Error Handling

API returns structured errors:
```json
{
  "error": "error_code",
  "message": "Human readable message",
  "details": {}
}
```

Common codes:
- `validation_error` (400) - Invalid input
- `invalid_token` (401) - Auth failed
- `not_found` (404) - Resource missing
- `plan_limit_exceeded` (403/429) - Limit reached
- `too_many_requests` (429) - Rate limited
- `internal_error` (500) - Server error

## Plan Limits

| Feature | FREE | PRO | TEAM | ENTERPRISE |
|---------|------|-----|------|------------|
| Organizations | 1 | 5 | 20 | Unlimited |
| Agents | 5 | 20 | 50 | Unlimited |
| Messages/month | 50 | 500 | 2000 | Unlimited |
| Broadcast | ❌ | ✅ | ✅ | ✅ |
| Memory/Extraction | ❌ | ✅ | ✅ | ✅ |
| BYOK | ❌ | ✅ | ✅ | ✅ |

## Deployment Checklist

Before deploying to production:

- [ ] Set all environment variables (use secrets manager)
- [ ] Generate new JWT secrets (don't use development values)
- [ ] Generate encryption key: `openssl rand -hex 32`
- [ ] Configure Stripe production keys
- [ ] Set up PostgreSQL backups
- [ ] Configure Redis persistence
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Run database migrations: `npm run prisma:migrate`
- [ ] Test all API endpoints
- [ ] Set up monitoring/logging
- [ ] Configure CORS origins correctly

## Troubleshooting

### "Cannot find module" errors
Ensure ES modules are properly imported with `.js` extensions:
```javascript
import module from './path/to/module.js'
```

### Database connection errors
Check `DATABASE_URL` format:
```
postgresql://user:password@localhost:5432/database
```

### Redis connection errors
Verify Redis is running and `REDIS_URL` is correct:
```
redis://localhost:6379
```

### Rate limit not working
Ensure Redis is connected. Rate limiters are in-memory fallbacks aren't suitable for production.

### API key masking
BYOK keys are always masked in responses. They're stored encrypted and only decrypted when needed for API calls.

## Next Steps

1. Review the [README.md](README.md) for full API documentation
2. Check [FILE_MANIFEST.md](FILE_MANIFEST.md) for project structure
3. Explore individual domain services for business logic details
4. Set up frontend integration with the API
5. Configure Stripe webhooks for billing

## Support

- Environment validation: `src/config/env.js`
- Database schema: `prisma/schema.prisma`
- API documentation: `README.md`
