# OrgMind Frontend

A production-quality React 18 + Vite frontend for the OrgMind SaaS platform - an AI-powered organization orchestration tool.

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tooling & dev server
- **React Flow** - Visual org chart canvas
- **React Router v6** - Routing
- **React Query (@tanstack/react-query)** - Server state management
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icon library

## Project Structure

```
src/
├── App.jsx                          # Main app with routing
├── main.jsx                         # Entry point
├── index.css                        # Global styles & Tailwind setup
│
├── data/
│   └── agents.js                   # Agent definitions & utilities
│
├── shared/
│   ├── components/
│   │   ├── Navbar.jsx              # Top navigation
│   │   ├── Modal.jsx               # Reusable modal component
│   │   ├── Toast.jsx               # Toast notifications (context + hook)
│   │   └── LandingPage.jsx         # Public landing page
│   ├── hooks/
│   │   └── useDebounce.js          # Debounce hook
│   └── lib/
│       ├── apiClient.js            # Axios instance with auth interceptors
│       └── queryClient.js          # React Query client config
│
└── domains/
    ├── auth/
    │   ├── useAuth.jsx             # Auth context & provider
    │   ├── AuthGuard.jsx           # Protected route component
    │   ├── LoginPage.jsx           # Login form
    │   ├── RegisterPage.jsx        # Register form
    │   └── authApi.js              # Auth API endpoints
    │
    ├── dashboard/
    │   ├── DashboardPage.jsx       # Main dashboard with org list
    │   ├── OrgCard.jsx             # Organization card component
    │   └── dashboardApi.js         # Dashboard API endpoints
    │
    ├── canvas/
    │   ├── CanvasPage.jsx          # Main canvas page (React Flow)
    │   ├── useCanvas.js            # Canvas state management hook
    │   ├── OrgNode.jsx             # Custom React Flow node
    │   ├── OrgEdge.jsx             # Custom React Flow edge
    │   ├── AgentLibrary.jsx        # Draggable agent library sidebar
    │   └── canvasApi.js            # Canvas API endpoints
    │
    ├── chat/
    │   ├── ChatPanel.jsx           # One-on-one chat with agent
    │   ├── BroadcastPanel.jsx      # Broadcast to all agents
    │   ├── MemoryPanel.jsx         # Business memory editor
    │   ├── ActivityPanel.jsx       # Activity feed
    │   ├── useChat.js              # Chat state management
    │   └── chatApi.js              # Chat API endpoints
    │
    ├── onboarding/
    │   ├── QuickStartModal.jsx     # First-time setup wizard
    │   ├── OnboardingTooltips.jsx  # Three-step tooltip sequence
    │   └── onboardingApi.js        # Onboarding API endpoints
    │
    ├── billing/
    │   ├── PricingPage.jsx         # Public pricing page
    │   ├── PlanBadge.jsx           # Plan badge component
    │   ├── UsageMeter.jsx          # Message usage meter
    │   ├── UpgradeModal.jsx        # Upgrade prompt modal
    │   └── billingApi.js           # Billing API endpoints
    │
    └── settings/
        ├── SettingsPage.jsx        # User settings & API keys
        ├── ApiKeyInput.jsx         # Per-provider API key input
        └── settingsApi.js          # Settings API endpoints
```

## Key Features

### Authentication
- Registration and login with email/password
- Automatic token refresh with JWT handling
- Protected routes with AuthGuard
- Session persistence via refresh tokens

### Organization Canvas
- Visual org chart built with React Flow
- Drag-and-drop agent placement
- Automatic relationship mapping
- Custom node and edge styling
- Real-time canvas state saving

### AI Chat
- One-on-one chat with individual agents
- Broadcast messaging to entire organization
- Message count tracking and limits
- Streaming response support (backend)

### Business Memory
- Editable organization context
- Company profile management
- Decision tracking
- Challenge & goal management

### Activity Feed
- Org event logging
- Pagination with cursor support
- Plan-based history limits

### Billing
- Tiered pricing display
- Usage metering per user
- Plan upgrade flow via Stripe
- Billing portal access for paid users

## Setup & Development

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
cd /sessions/zealous-sharp-bell/mnt/orgMind/frontend
npm install
```

### Environment Setup

```bash
cp .env.example .env.local
# Edit .env.local and set:
# VITE_API_BASE_URL=http://localhost:3001
```

### Development Server

```bash
npm run dev
# Server runs at http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview  # Preview production build locally
```

## API Integration

All API calls go through `/src/shared/lib/apiClient.js`, which handles:
- Base URL configuration via environment variable
- Authorization token injection on all requests
- 401 response handling with automatic token refresh
- Request/response interceptor chain
- Credentials (cookies) for refresh token rotation

### API Endpoints Used

**Auth**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

**Organizations**
- `GET /api/orgs` - List user's organizations
- `POST /api/orgs` - Create new organization
- `PUT /api/orgs/:id` - Update organization
- `DELETE /api/orgs/:id` - Delete organization
- `GET /api/orgs/:id` - Get organization details
- `GET /api/orgs/:id/agents` - List agents in organization
- `GET /api/orgs/:id/activity` - Get activity feed

**Agents**
- `POST /api/orgs/:orgId/agents` - Create agent
- `PUT /api/orgs/:orgId/agents/:agentId` - Update agent
- `DELETE /api/orgs/:orgId/agents/:agentId` - Delete agent

**Chat**
- `POST /api/ai/chat` - Send message to agent
- `POST /api/ai/broadcast` - Broadcast to organization

**Billing**
- `GET /api/usage/me` - Get message usage
- `POST /api/billing/create-checkout` - Create Stripe checkout
- `POST /api/billing/portal` - Create billing portal session

**Onboarding**
- `POST /api/onboarding/suggest` - Get agent suggestions

## Styling

- **Tailwind CSS** for utility-first styling
- **Dark theme** throughout: `bg-gray-900`, `bg-gray-800`, `text-white`
- **Accent colors**: `indigo-600` for primary actions, green for success, red for errors
- **Responsive design**: Mobile-first approach with `md:` and `lg:` breakpoints
- **Custom scrollbar** styling in `index.css`

## State Management

- **React Context** for auth state (AuthProvider)
- **React Query** for server state (orgs, agents, usage, activity)
- **Local state** for UI (modals, tabs, form inputs)
- **Custom hooks** for domain logic (useAuth, useCanvas, useChat)

## Component Patterns

### Authentication Flow
1. AuthProvider wraps entire app
2. useAuth hook provides auth context
3. AuthGuard redirects to /login if not authenticated
4. Navbar shows auth status

### Data Fetching
1. useQuery for read operations (automatic caching, staleTime)
2. useMutation for write operations (create, update, delete)
3. queryClient.invalidateQueries to refresh after mutations
4. Loading and error states handled at component level

### Form Handling
- Controlled inputs with local state
- Manual validation and error display
- Mutation pending states for button disabling
- Toast notifications for feedback

## Performance Optimizations

- **Code splitting**: Route-based splitting via React Router
- **Query caching**: 60-second staleTime on most queries
- **Debouncing**: Canvas state saves debounced to 1500ms
- **Image optimization**: Lucide icons used instead of images
- **Bundle size**: Tree-shaking via Vite, minimal dependencies

## Browser Support

- Modern browsers (Chromium, Firefox, Safari, Edge)
- React 18 requires ES2020+
- No IE11 support

## Common Tasks

### Adding a New Page
1. Create route component in `src/domains/{feature}/{FeaturePage}.jsx`
2. Add to Routes in `App.jsx`
3. Wrap with AuthGuard if protected
4. Create corresponding API file if needed

### Adding a New API Endpoint
1. Add function to domain's API file (e.g., `chatApi.js`)
2. Use axios instance from `apiClient.js`
3. Call via mutation/query in component
4. Handle loading/error states

### Styling a Component
1. Use Tailwind classes directly
2. Follow dark theme colors (gray-900, gray-800, white)
3. Use indigo-600 for primary actions
4. Test responsive breakpoints

## Troubleshooting

**API requests failing with 401**
- Check refresh token in cookies
- Verify backend is running on port 3001
- Check VITE_API_BASE_URL environment variable

**React Flow nodes not showing**
- Ensure ReactFlow CSS is imported in CanvasPage
- Check that nodes have valid position and type
- Verify nodeTypes object includes all custom nodes

**Tailwind styles not applying**
- Check that files are in tailwind.config.js content array
- Rebuild with `npm run build`
- Clear browser cache

## License

Proprietary - OrgMind
