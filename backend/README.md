# OrgMind Backend

Production-quality Node.js + Express backend for OrgMind, a full-stack SaaS platform for AI-powered organizational decision-making.

## Tech Stack

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js
- **Database**: PostgreSQL + Prisma ORM
- **Caching**: Redis (rate limiting, session cache)
- **Authentication**: JWT (15min access, 30-day refresh tokens)
- **Encryption**: AES-256-GCM for BYOK keys
- **Payments**: Stripe
- **AI Providers**: Claude (Anthropic), OpenAI, Gemini, Groq

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment file and configure:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Generate Prisma client:
```bash
npm run prisma:generate
```

4. Run database migrations:
```bash
npm run prisma:migrate
```

5. Seed development data:
```bash
npm run prisma:seed
```

### Development

Start the development server with hot reload:
```bash
npm run dev
```

The server will start on the configured PORT (default 3001).

### Production

```bash
npm start
```

## API Structure

### Authentication (`/auth`)
- `POST /register` - Create new user account
- `POST /login` - Login and receive tokens
- `POST /refresh` - Refresh access token
- `POST /logout` - Logout and clear refresh token
- `GET /me` - Get current user profile

### Organizations (`/organizations`)
- `POST /` - Create organization
- `GET /` - List user's organizations
- `GET /:id` - Get organization details
- `PATCH /:id` - Update organization
- `DELETE /:id` - Delete organization

### Agents (`/organizations/:orgId/agents`)
- `POST /` - Create agent instance
- `GET /` - List agents in organization
- `GET /:agentId` - Get agent details
- `PATCH /:agentId` - Update agent
- `DELETE /:agentId` - Delete agent

### AI (`/organizations/:orgId`)
- `POST /chat` - Chat with single agent
- `POST /broadcast` - Send message to multiple agents

### Usage (`/usage`)
- `GET /stats` - Get monthly usage statistics

### Activity (`/organizations/:orgId/activities`)
- `GET /` - Get organization activity log

### Onboarding (`/onboarding`)
- `POST /suggestions` - Get AI-suggested agent roles

### Billing (`/billing`)
- `POST /checkout` - Create Stripe checkout session
- `POST /portal` - Create Stripe customer portal session
- `POST /webhook` - Stripe webhook handler

## Key Features

### Plan System
- **FREE**: 1 org, 5 agents, 50 messages/month
- **PRO**: 5 orgs, 20 agents, 500 messages/month, broadcast, memory, BYOK
- **TEAM**: 20 orgs, 50 agents, 2000 messages/month, all features
- **ENTERPRISE**: Unlimited orgs/agents/messages, all features

### Security

- **JWT Authentication**: 15-minute access tokens, 30-day refresh tokens in httpOnly cookies
- **Rate Limiting**: 
  - Auth: 5/15min
  - API: 100/min
  - AI: 20/min
- **BYOK (Bring Your Own Key)**: AES-256-GCM encrypted storage for user API keys
- **Plan Enforcement**: Feature access controlled by subscription tier

### AI Integration

- Supports 4 major AI providers (Claude, OpenAI, Gemini, Groq)
- Agents take on specific business roles (CEO, CFO, CTO, etc.)
- System prompts include organization context and business profile
- Automatic business profile extraction from conversations
- Chat history persistence per agent

### Database

Prisma schema includes:
- `User` - Account and billing info
- `Organization` - Workspace for agents
- `AgentInstance` - Individual AI agent with chat history
- `Activity` - Action log for organizations
- `UsageLog` - Token/message tracking for billing

## Encryption

BYOK keys are encrypted using AES-256-GCM with a hex-encoded encryption key (32 bytes).

Format for encrypted data: `{iv}:{authTag}:{ciphertext}`

### Rotating Encryption Key

When you need to rotate your encryption key:

```bash
OLD_ENCRYPTION_KEY=... NEW_ENCRYPTION_KEY=... node scripts/rotate-encryption-key.js
```

This script re-encrypts all BYOK keys without exposing them.

## Environment Variables

```
DATABASE_URL              # PostgreSQL connection string
REDIS_URL                 # Redis connection string
JWT_SECRET                # Secret for access tokens
JWT_REFRESH_SECRET        # Secret for refresh tokens
ENCRYPTION_KEY            # 32-byte hex key for BYOK encryption
ANTHROPIC_API_KEY         # Anthropic API key
OPENAI_API_KEY            # OpenAI API key
GEMINI_API_KEY            # Google Gemini API key
GROQ_API_KEY              # Groq API key
STRIPE_SECRET_KEY         # Stripe secret key
STRIPE_WEBHOOK_SECRET     # Stripe webhook signing secret
CLIENT_URL                # Frontend URL (for CORS and redirects)
PORT                      # Server port (default: 3001)
```

## Error Handling

The API returns structured error responses:

```json
{
  "error": "error_code",
  "message": "Human readable message",
  "details": {}
}
```

Common error codes:
- `validation_error` - Request validation failed (400)
- `invalid_token` - JWT validation failed (401)
- `not_found` - Resource not found (404)
- `plan_limit_exceeded` - User exceeded plan limits (403/429)
- `too_many_requests` - Rate limit exceeded (429)
- `database_error` - Database operation failed (400)
- `internal_error` - Unexpected server error (500)

## Performance

- Stateless design for horizontal scaling
- Redis for distributed rate limiting
- Prisma connection pooling
- Activity log pagination with cursor-based navigation
- Agent chat history stored as JSON

## Testing

Test user credentials (after running seed):
- Email: `test@example.com`
- Password: `password123`

## License

Proprietary - OrgMind
