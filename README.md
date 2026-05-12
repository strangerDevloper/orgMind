# OrgMind — AI-Powered Organization Platform

Build your company as a visual org chart, then chat 1-on-1 with any AI agent or broadcast ideas to your entire org. Every agent remembers your business context and evolves over time.

---

## Table of Contents

- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [How BYOK Encryption Works](#how-byok-encryption-works)
- [How Smart Extraction Works](#how-smart-extraction-works)
- [How to Add a New Agent Definition](#how-to-add-a-new-agent-definition)
- [How to Add a New AI Provider](#how-to-add-a-new-ai-provider)
- [Stripe Webhook Local Testing](#stripe-webhook-local-testing)
- [Subscription Tiers & Plan Limits](#subscription-tiers--plan-limits)
- [Architecture Overview](#architecture-overview)

---

## Local Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- A free [Stripe](https://stripe.com) account (for billing)
- At least one AI provider API key (Anthropic recommended)

### 1 — Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2 — Configure environment variables

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env — see Environment Variables section below

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env — set VITE_API_BASE_URL=http://localhost:3001
```

### 3 — Database setup

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations (creates all tables)
npx prisma migrate dev --name init

# (Optional) Seed a test user
node prisma/seed.js
# → creates test@example.com / password123
```

### 4 — Start both services

```bash
# Terminal 1 — Backend (port 3001)
cd backend && npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

Open http://localhost:5173 in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string — `postgresql://user:pass@localhost:5432/orgmind` |
| `REDIS_URL` | Redis connection string — `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing access tokens (any long random string) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens (different from JWT_SECRET) |
| `ENCRYPTION_KEY` | 32-byte hex string for AES-256-GCM BYOK key encryption. Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key — required (used for extraction + default Claude agents) |
| `OPENAI_API_KEY` | OpenAI API key — optional, needed for OpenAI agents |
| `GEMINI_API_KEY` | Google Gemini API key — optional |
| `GROQ_API_KEY` | Groq API key — optional |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...` for development) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_...`) |
| `CLIENT_URL` | Frontend URL for CORS — `http://localhost:5173` |
| `PORT` | Backend port — `3001` |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend URL — `http://localhost:3001` |

---

## How BYOK Encryption Works

BYOK (Bring Your Own Key) lets Pro+ users use their own AI provider API keys instead of the platform's keys. This keeps their costs separate and grants them full control.

**Encryption at rest:**

When a user submits a BYOK key via the settings UI, the raw key travels over HTTPS to the backend. The backend immediately encrypts it using AES-256-GCM with the server's `ENCRYPTION_KEY` before writing to the `AgentInstance.byokKey` database column. The raw key never touches the database.

The encrypted format is: `iv:authTag:ciphertext` — all three parts are hex-encoded and joined with colons.

```js
// Encryption (config/encryption.js)
encrypt('sk-ant-...') → 'a1b2c3:d4e5f6:7890ab...'

// Decryption (done in memory only at call time)
decrypt('a1b2c3:d4e5f6:7890ab...') → 'sk-ant-...'
```

**What the frontend sees:**

The frontend never receives the decrypted key. Agent GET responses always mask BYOK keys — the raw value is replaced with a masked string (e.g. `sk-...xxxx`) so users can see a key is saved without it being exposed.

**Key rotation:**

If you need to rotate `ENCRYPTION_KEY` (e.g. suspected compromise):

```bash
# Set both keys in your environment
OLD_ENCRYPTION_KEY=<old 32-byte hex>
NEW_ENCRYPTION_KEY=<new 32-byte hex>

cd backend
node scripts/rotate-encryption-key.js
```

The script fetches all `AgentInstance` rows with a `byokKey`, decrypts each with the old key, re-encrypts with the new key, and saves. Then update your `ENCRYPTION_KEY` env var to the new value.

---

## How Smart Extraction Works

Smart extraction reads recent conversation messages and uses Claude to identify business facts, then merges them into the organization's `businessProfile` JSON. This is how OrgMind "remembers" your business over time.

**When extraction runs:**

Extraction is triggered after every chat and broadcast call, but only in three situations (to keep costs low):

1. **Always on broadcast** — broadcasting to the whole org is inherently high-signal
2. **Every 5th chat message** — periodic sampling (`messageCount % 5 === 0`)
3. **When the user's message contains a business signal keyword:**
   - `we decided`, `our product`, `our customers`, `we launched`
   - `our revenue`, `we're building`, `our team`, `we raised`
   - `our users`, `we pivoted`, `our pricing`, `we hired`

If none of these conditions are met, extraction is **skipped entirely**.

Extraction always runs in the background (fire-and-forget after the API response is returned) — it never blocks the chat response.

**What it extracts:**

The extraction prompt asks Claude to find: company name, industry, stage, products, target customers, challenges, key metrics, and decisions. It returns a small JSON object with only the fields it found.

**How it merges:**

Extracted facts are deep-merged into `Organization.businessProfile`:
- **String fields** (companyName, industry, etc.): overwritten only if the new value is non-empty
- **Array fields** (challenges, decisions, products): new items are appended; existing items are never removed or duplicated

**Tuning the signal keywords:**

Edit the `BUSINESS_SIGNALS` array at the top of `backend/src/domains/ai/extraction.service.js`:

```js
const BUSINESS_SIGNALS = [
  'we decided', 'our product', 'our customers', 'we launched',
  'our revenue', "we're building", 'our team', 'we raised',
  // Add your own signals here:
  'our roadmap', 'we acquired', 'our burn rate',
]
```

**Extraction cost:**

Extraction always uses the server's `ANTHROPIC_API_KEY` — never a user's BYOK key — so the cost is controlled and bounded. It uses `claude-3-5-haiku` (the cheapest model) with `max_tokens: 300`.

---

## How to Add a New Agent Definition

Agent definitions live entirely in `frontend/src/data/agents.js`. No backend change is needed.

Add a new entry to the `AGENTS` array:

```js
// frontend/src/data/agents.js
export const AGENTS = [
  // ... existing agents ...
  {
    id: 'PRODUCT_DESIGNER',         // unique string ID — used as agentDefId in the database
    name: 'Product Designer',        // short display name
    role: 'Product Designer',        // full role title shown in chat header
    description: 'UX/UI and design systems',
    icon: '🎯',                      // emoji shown on the canvas node
    color: '#d946ef',                // hex color for the node border
  },
]
```

Then add a role prompt for the agent in `backend/src/domains/ai/systemPrompt.builder.js`:

```js
const ROLE_PROMPTS = {
  // ... existing prompts ...
  PRODUCT_DESIGNER: "You are the Product Designer. You focus on user experience, interface design, design systems, usability testing, and visual consistency.",
}
```

That's it — the new agent will appear in the Agent Library on the canvas immediately.

---

## How to Add a New AI Provider

1. **Add the provider file** — `backend/src/providers/newprovider.js`:

```js
export async function callNewProvider(systemPrompt, messages, apiKey) {
  // Initialize your SDK client with apiKey
  // Convert messages to your provider's format
  // Make the API call
  // Return { reply: string, model: string, tokensUsed: number }
}
```

2. **Register it in the provider dispatcher** — `backend/src/providers/index.js`:

```js
import { callNewProvider } from './newprovider.js'

export async function callProvider(provider, systemPrompt, messages, apiKey) {
  switch (provider) {
    case 'CLAUDE':  return callClaude(systemPrompt, messages, apiKey)
    case 'OPENAI':  return callOpenAI(systemPrompt, messages, apiKey)
    case 'GEMINI':  return callGemini(systemPrompt, messages, apiKey)
    case 'GROQ':    return callGroq(systemPrompt, messages, apiKey)
    case 'NEWPROVIDER': return callNewProvider(systemPrompt, messages, apiKey)
    default: throw new Error(`Unknown provider: ${provider}`)
  }
}
```

3. **Add to the Prisma enum** — `backend/prisma/schema.prisma`:

```prisma
enum Provider {
  CLAUDE
  OPENAI
  GEMINI
  GROQ
  NEWPROVIDER   // add here
}
```

Then run `npx prisma migrate dev --name add_newprovider`.

4. **Add the server API key** — `backend/.env`:

```
NEWPROVIDER_API_KEY=...
```

And reference it in `backend/src/config/env.js` and in the `resolveApiKey` helper in `ai.service.js`.

5. **Add to frontend provider selector** — `frontend/src/data/agents.js` (or wherever provider choices are rendered).

---

## Stripe Webhook Local Testing

Stripe webhooks require the `stripe` CLI. Install it from https://stripe.com/docs/stripe-cli, then:

```bash
# Log in
stripe login

# Forward events to your local backend
stripe listen --forward-to http://localhost:3001/api/billing/webhook

# The CLI prints a webhook signing secret like: whsec_...
# Copy it into your backend .env:
STRIPE_WEBHOOK_SECRET=whsec_...
```

Test specific events:

```bash
# Simulate a successful checkout (triggers plan upgrade)
stripe trigger checkout.session.completed

# Simulate subscription cancellation
stripe trigger customer.subscription.deleted
```

**Stripe price IDs** — Update `backend/src/domains/billing/billing.service.js` with your actual Stripe price IDs for each plan:

```js
const PRICE_IDS = {
  PRO:        'price_xxx',   // $29/mo
  TEAM:       'price_yyy',   // $99/mo
  ENTERPRISE: 'price_zzz',   // custom
}
```

---

## Subscription Tiers & Plan Limits

| Feature | Free | Pro ($29/mo) | Team ($99/mo) | Enterprise |
|---|---|---|---|---|
| Organizations | 1 | 5 | 20 | Unlimited |
| Agents per org | 5 | 20 | 50 | Unlimited |
| AI messages/month | 50 | 500 | 2,000 | Unlimited |
| Broadcast | ✗ | ✓ | ✓ | ✓ |
| Business memory | ✗ | ✓ | ✓ | ✓ |
| BYOK | ✗ | ✓ | ✓ | ✓ |
| Activity history | 20 items | Full | Full | Full |
| AI models | Claude only | All 4 | All 4 | All 4 |

Plan limits are enforced **server-side** before every AI call. When a limit is hit, the API returns:

```json
{
  "error": "plan_limit_exceeded",
  "upgradeRequired": true,
  "currentPlan": "FREE",
  "limit": 50,
  "used": 50
}
```

The frontend catches this response and shows an `UpgradeModal`.

---

## Architecture Overview

```
orgmind/
├── backend/                    Node.js + Express + Prisma
│   ├── prisma/
│   │   └── schema.prisma       Database schema (6 models, 2 enums)
│   ├── src/
│   │   ├── config/             env validation, DB, Redis, AES encryption
│   │   ├── middleware/         auth, plan guard, rate limiter, error handler
│   │   ├── providers/          Claude, OpenAI, Gemini, Groq adapters
│   │   └── domains/
│   │       ├── auth/           JWT register/login/refresh/logout
│   │       ├── orgs/           Organization CRUD
│   │       ├── agents/         AgentInstance CRUD + BYOK key management
│   │       ├── ai/             chat, broadcast, extraction, system prompt builder
│   │       ├── usage/          monthly message tracking + plan limits
│   │       ├── activity/       event log (paginated)
│   │       ├── onboarding/     AI-powered canvas suggestion
│   │       └── billing/        Stripe checkout, portal, webhooks
│   └── scripts/
│       └── rotate-encryption-key.js
│
└── frontend/                   React + Vite + React Flow
    └── src/
        ├── data/agents.js      15 agent definitions (no backend change needed)
        ├── shared/             apiClient (axios + silent refresh), queryClient, Toast, Modal, Navbar
        └── domains/
            ├── auth/           login, register, AuthGuard, useAuth context
            ├── dashboard/      org grid, create/delete orgs
            ├── canvas/         React Flow canvas, OrgNode, drag-to-add, auto-save
            ├── chat/           ChatPanel, BroadcastPanel, MemoryPanel, ActivityPanel
            ├── onboarding/     QuickStartModal, OnboardingTooltips
            ├── billing/        PricingPage, UsageMeter, PlanBadge, UpgradeModal
            └── settings/       profile, BYOK key management per provider
```

**Key data flows:**

- **Silent auth restore**: on app load, frontend calls `POST /api/auth/refresh` using the httpOnly cookie — if valid, sets the in-memory access token and renders the app
- **Canvas persistence**: any node drag or connection fires a debounced (1500ms) `PUT /api/orgs/:id` to save the full canvas state
- **AI call flow**: authenticate → check plan limits → resolve API key → build system prompt from businessProfile → call provider → persist history → run extraction (async) → return reply
- **Memory growth**: extraction runs after every broadcast, every 5th chat, or on keyword signals — never on every message
