# OrgMind Backend - File Index

## Quick Navigation

### Getting Started
- [QUICKSTART.md](QUICKSTART.md) - 5-minute setup guide
- [README.md](README.md) - Full API documentation
- [FILE_MANIFEST.md](FILE_MANIFEST.md) - Detailed file structure
- [package.json](package.json) - Dependencies and scripts

### Configuration & Core
- [src/config/env.js](src/config/env.js) - Environment validation
- [src/config/db.js](src/config/db.js) - Prisma client singleton
- [src/config/redis.js](src/config/redis.js) - Redis connection
- [src/config/encryption.js](src/config/encryption.js) - AES-256-GCM encryption
- [src/app.js](src/app.js) - Express app setup
- [src/server.js](src/server.js) - Server entry point

### Middleware
- [src/middleware/authenticate.js](src/middleware/authenticate.js) - JWT verification
- [src/middleware/requirePlan.js](src/middleware/requirePlan.js) - Plan enforcement
- [src/middleware/rateLimiter.js](src/middleware/rateLimiter.js) - Rate limiting
- [src/middleware/errorHandler.js](src/middleware/errorHandler.js) - Error handling
- [src/middleware/validateRequest.js](src/middleware/validateRequest.js) - Input validation

### AI Providers
- [src/providers/claude.js](src/providers/claude.js) - Anthropic Claude
- [src/providers/openai.js](src/providers/openai.js) - OpenAI GPT
- [src/providers/gemini.js](src/providers/gemini.js) - Google Gemini
- [src/providers/groq.js](src/providers/groq.js) - Groq
- [src/providers/index.js](src/providers/index.js) - Provider dispatcher

### Authentication Domain
- [src/domains/auth/auth.validator.js](src/domains/auth/auth.validator.js) - Schemas
- [src/domains/auth/auth.service.js](src/domains/auth/auth.service.js) - Business logic
- [src/domains/auth/auth.controller.js](src/domains/auth/auth.controller.js) - HTTP handlers
- [src/domains/auth/auth.routes.js](src/domains/auth/auth.routes.js) - Endpoints

### Organizations Domain
- [src/domains/orgs/orgs.validator.js](src/domains/orgs/orgs.validator.js) - Schemas
- [src/domains/orgs/orgs.service.js](src/domains/orgs/orgs.service.js) - CRUD logic
- [src/domains/orgs/orgs.controller.js](src/domains/orgs/orgs.controller.js) - HTTP handlers
- [src/domains/orgs/orgs.routes.js](src/domains/orgs/orgs.routes.js) - Endpoints

### Agents Domain
- [src/domains/agents/agents.validator.js](src/domains/agents/agents.validator.js) - Schemas
- [src/domains/agents/agents.service.js](src/domains/agents/agents.service.js) - CRUD + BYOK
- [src/domains/agents/agents.controller.js](src/domains/agents/agents.controller.js) - HTTP handlers
- [src/domains/agents/agents.routes.js](src/domains/agents/agents.routes.js) - Endpoints

### AI Domain (Chat & Broadcast)
- [src/domains/ai/systemPrompt.builder.js](src/domains/ai/systemPrompt.builder.js) - Role prompts
- [src/domains/ai/extraction.service.js](src/domains/ai/extraction.service.js) - Profile extraction
- [src/domains/ai/ai.service.js](src/domains/ai/ai.service.js) - Chat/broadcast logic
- [src/domains/ai/ai.validator.js](src/domains/ai/ai.validator.js) - Schemas
- [src/domains/ai/ai.controller.js](src/domains/ai/ai.controller.js) - HTTP handlers
- [src/domains/ai/ai.routes.js](src/domains/ai/ai.routes.js) - Endpoints

### Usage & Billing
- [src/domains/usage/usage.service.js](src/domains/usage/usage.service.js) - Plan limits + tracking
- [src/domains/usage/usage.controller.js](src/domains/usage/usage.controller.js) - HTTP handlers
- [src/domains/usage/usage.routes.js](src/domains/usage/usage.routes.js) - Endpoints

### Activity & Onboarding
- [src/domains/activity/activity.service.js](src/domains/activity/activity.service.js) - Activity log
- [src/domains/activity/activity.controller.js](src/domains/activity/activity.controller.js) - HTTP handlers
- [src/domains/activity/activity.routes.js](src/domains/activity/activity.routes.js) - Endpoints
- [src/domains/onboarding/onboarding.service.js](src/domains/onboarding/onboarding.service.js) - AI suggestions
- [src/domains/onboarding/onboarding.controller.js](src/domains/onboarding/onboarding.controller.js) - HTTP handlers
- [src/domains/onboarding/onboarding.routes.js](src/domains/onboarding/onboarding.routes.js) - Endpoints

### Billing (Stripe)
- [src/domains/billing/billing.service.js](src/domains/billing/billing.service.js) - Stripe API
- [src/domains/billing/billing.webhook.js](src/domains/billing/billing.webhook.js) - Webhook handling
- [src/domains/billing/billing.controller.js](src/domains/billing/billing.controller.js) - HTTP handlers
- [src/domains/billing/billing.routes.js](src/domains/billing/billing.routes.js) - Endpoints

### Database & Scripts
- [prisma/schema.prisma](prisma/schema.prisma) - Complete database schema
- [prisma/seed.js](prisma/seed.js) - Development seed data
- [scripts/rotate-encryption-key.js](scripts/rotate-encryption-key.js) - Key rotation utility

### Configuration Files
- [.env.example](.env.example) - Environment template
- [.gitignore](.gitignore) - Git exclusions
- [package.json](package.json) - Dependencies & npm scripts

## File Statistics

- **Total Files**: 64
- **JavaScript Files**: 57
- **Configuration**: 4
- **Database Schema**: 1
- **Documentation**: 3

## Domain Structure Pattern

Each domain follows a consistent pattern:

```
src/domains/[domain]/
├── [domain].validator.js   # Zod schemas for input validation
├── [domain].service.js     # Business logic and database operations
├── [domain].controller.js  # HTTP request/response handlers
├── [domain].routes.js      # Route definitions
└── index.js                # Router export
```

## Key Technologies

- **Express.js** - HTTP framework
- **Prisma** - ORM for PostgreSQL
- **Redis** - Rate limiting & caching
- **JWT** - Authentication
- **AES-256-GCM** - Encryption
- **Zod** - Validation
- **Stripe** - Billing
- **Anthropic, OpenAI, Google, Groq** - AI providers

## Authentication & Authorization

All authenticated endpoints use:
1. JWT token in `Authorization: Bearer` header
2. Token verification via `authenticate` middleware
3. Plan checking via `requirePlan` middleware (where applicable)
4. Rate limiting via `aiLimiter` or `apiLimiter`

## Error Handling

Centralized error handling in [src/middleware/errorHandler.js](src/middleware/errorHandler.js):
- Zod validation errors → 400
- JWT errors → 401
- Not found → 404
- Plan limits → 403/429
- Server errors → 500

## Testing

- Test user: `test@example.com` / `password123`
- Test org and agents created by seed
- Use curl or Postman to test endpoints

## Deployment

Before deploying:
1. Update all environment variables
2. Generate new JWT secrets
3. Configure Stripe production keys
4. Set NODE_ENV=production
5. Run migrations on production database
6. Enable HTTPS and CORS

See [QUICKSTART.md](QUICKSTART.md) for full checklist.

---

**Start here**: [QUICKSTART.md](QUICKSTART.md)
