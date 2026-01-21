# MindCanvas - AI-Powered Mind Mapping Application

## Overview

MindCanvas is a full-stack mind mapping application that allows users to create, edit, and brainstorm ideas on an infinite canvas. The application features AI-powered idea generation using OpenAI, real-time node/edge manipulation with React Flow, and persistent storage with PostgreSQL.

**Core Features:**
- Visual mind map editor with drag-and-drop nodes
- AI brainstorming to generate related ideas from selected nodes
- Notes and tasks attached to each mind map
- User authentication via Replit Auth
- Auto-layout using the Dagre graph algorithm

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight alternative to React Router)
- **State Management:** TanStack Query (React Query) for server state
- **Canvas/Diagramming:** @xyflow/react (React Flow v12) for the mind map editor
- **UI Components:** shadcn/ui with Radix UI primitives
- **Styling:** Tailwind CSS with CSS variables for theming
- **Build Tool:** Vite

**Key Frontend Patterns:**
- Custom hooks for data fetching (`use-maps.ts`, `use-auth.ts`)
- Protected routes with authentication checks
- Layout shell pattern for consistent sidebar navigation
- Custom mind map node component with inline editing

### Backend Architecture
- **Runtime:** Node.js with Express
- **Language:** TypeScript (ESM modules)
- **API Pattern:** RESTful endpoints under `/api/*`
- **Session Management:** Express-session with PostgreSQL store

**Key Backend Patterns:**
- Centralized route registration in `server/routes.ts`
- Storage abstraction layer (`server/storage.ts`) for database operations
- Replit integrations organized in `server/replit_integrations/`

### Data Storage
- **Database:** PostgreSQL with Drizzle ORM
- **Schema Location:** `shared/schema.ts`
- **Migrations:** Drizzle Kit (`drizzle-kit push`)

**Core Tables:**
- `users` - User accounts (Replit Auth)
- `sessions` - Session storage for authentication
- `mind_maps` - User's mind map documents
- `map_nodes` - React Flow nodes (position, data, type)
- `map_edges` - React Flow edges (connections between nodes)
- `map_notes_list` - Notes attached to maps
- `map_tasks` - Tasks/todos attached to maps

### Authentication
- **Provider:** Replit Auth (OpenID Connect)
- **Implementation:** Passport.js with custom OIDC strategy
- **Session Store:** PostgreSQL via connect-pg-simple

### AI Integration
- **Provider:** OpenAI via Replit AI Integrations
- **Use Case:** Generating brainstorming ideas from node content
- **Configuration:** Environment variables `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Project Structure
```
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── pages/        # Route pages
│   │   └── lib/          # Utilities
├── server/               # Express backend
│   ├── replit_integrations/  # Auth, chat, audio, image modules
│   └── routes.ts         # API route handlers
├── shared/               # Shared types and schemas
│   ├── schema.ts         # Drizzle database schema
│   ├── routes.ts         # API route definitions with Zod
│   └── models/           # Auth and chat models
└── migrations/           # Database migrations
```

## External Dependencies

### Database
- **PostgreSQL** - Primary database (required `DATABASE_URL` environment variable)
- **Drizzle ORM** - Type-safe database queries and schema management

### Authentication
- **Replit Auth** - OAuth/OIDC authentication provider
- Requires `SESSION_SECRET` and `ISSUER_URL` environment variables

### AI Services
- **OpenAI API** (via Replit AI Integrations) - For idea generation
- Configured through `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Key NPM Packages
- `@xyflow/react` - Canvas and node graph rendering
- `dagre` - Automatic graph layout algorithm
- `@tanstack/react-query` - Server state management
- `zod` - Schema validation for API requests/responses
- `framer-motion` - UI animations
- `openid-client` - OIDC authentication client