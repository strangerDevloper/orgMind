# OrgMind Frontend Installation Guide

## Quick Start

### 1. Install Dependencies

```bash
cd /sessions/zealous-sharp-bell/mnt/orgMind/frontend
npm install
```

This will install all required packages:
- React 18 & React DOM
- Vite (build tool)
- React Router v6
- React Query (@tanstack/react-query)
- React Flow (org chart visualization)
- Axios (HTTP client)
- Tailwind CSS
- Lucide React icons
- Zod (schema validation)

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and set the API base URL (backend server):

```env
VITE_API_BASE_URL=http://localhost:3001
```

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## Production Build

```bash
npm run build
```

Build output goes to `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## File Structure Quick Reference

```
frontend/
├── package.json              # Dependencies & scripts
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind CSS config
├── postcss.config.js        # PostCSS config
├── index.html               # HTML entry point
├── .env.example             # Environment template
├── .gitignore               # Git ignore rules
│
└── src/
    ├── main.jsx             # App initialization
    ├── App.jsx              # Main component & routing
    ├── index.css            # Global styles
    │
    ├── shared/              # Reusable components & utilities
    ├── domains/             # Feature-based modules
    └── data/                # Constants & data definitions
```

## System Requirements

- **Node.js**: 18.x or higher
- **npm**: 8.x or higher (or pnpm/yarn)
- **Backend**: OrgMind API server running on port 3001

## Troubleshooting

### Port 5173 already in use

```bash
npm run dev -- --port 3000
```

### Module not found errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Tailwind styles not loading

```bash
# Rebuild Tailwind
npm run build
```

### API connection issues

1. Verify backend is running on port 3001
2. Check `VITE_API_BASE_URL` in `.env.local`
3. Check browser console for CORS errors
4. Verify JWT tokens in browser DevTools > Application > Cookies

## Available Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## Development Tips

- **Hot Module Reloading**: Changes save automatically
- **React DevTools**: Install [React DevTools extension](https://react-devtools-tutorial.vercel.app/)
- **Network Debugging**: Open DevTools > Network to inspect API calls
- **Component Inspection**: Use React DevTools to inspect component tree

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Traditional Hosting

```bash
npm run build
# Upload dist/ folder to your hosting provider
```

## Support

For issues or questions, refer to README.md for technical documentation.
