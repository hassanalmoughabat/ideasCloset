# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A mind mapping application called "Ideas Closet" built with React, Express, and PostgreSQL. It provides an interactive canvas for organizing and visualizing ideas using ReactFlow, with optional AI-powered idea generation.

## Development Commands

### Build & Run
- `npm run dev` - Start development server (runs server with Vite HMR)
- `npm run build` - Build for production (builds both client and server)
- `npm start` - Start production server
- `npm run check` - Run TypeScript type checking

### Database
- `npm run db:push` - Push database schema changes to PostgreSQL using Drizzle
- Create local user: `psql -d mindcanvas -c "INSERT INTO users (id, email, first_name, last_name) VALUES ('local-user', 'local@example.com', 'Local', 'User') ON CONFLICT (id) DO NOTHING;"`

### Prerequisites
- Node.js v22 or higher
- PostgreSQL database running locally
- Environment variables configured in `.env` (see `.env.example`)

## Architecture

### Backend Stack
This is a **Node.js + Express + PostgreSQL** backend:
- **Runtime**: Node.js (v22+)
- **Web Framework**: Express 5
- **Database**: PostgreSQL with Drizzle ORM (type-safe SQL query builder)
- **Language**: TypeScript (compiled with esbuild for production)
- **Session Management**: express-session (currently using in-memory store for development)

### Monorepo Structure

The project is organized as a monorepo with clear separation between frontend, backend, and shared code:

```
Cerebro/
├── client/              # FRONTEND (React SPA)
│   └── src/
│       ├── main.tsx     # Entry point
│       ├── App.tsx      # Router setup (Wouter)
│       ├── pages/       # Page components
│       │   ├── dashboard.tsx     # Mind maps list
│       │   ├── editor.tsx        # Mind map editor (ReactFlow canvas)
│       │   └── not-found.tsx
│       ├── components/  # Reusable UI components
│       │   ├── ui/              # Radix UI primitives (shadcn/ui)
│       │   ├── editor/          # Editor-specific components
│       │   │   └── sidebar.tsx  # Notes/tasks sidebar
│       │   ├── canvas-toolbar.tsx
│       │   ├── layout-shell.tsx
│       │   └── mind-map-node.tsx
│       ├── hooks/       # React hooks
│       │   ├── use-maps.ts      # TanStack Query hooks for API
│       │   ├── use-auth.ts
│       │   └── use-toast.ts
│       └── lib/         # Utilities (queryClient, etc.)
│
├── server/              # BACKEND (Express API)
│   ├── index.ts         # Express server entry point
│   ├── routes.ts        # API route handlers (REST endpoints)
│   ├── storage.ts       # Database access layer (IStorage interface)
│   ├── db.ts            # Drizzle ORM setup + PostgreSQL pool
│   ├── vite.ts          # Vite dev server integration (dev only)
│   └── static.ts        # Static file serving (production only)
│
├── shared/              # SHARED (Frontend + Backend)
│   ├── schema.ts        # Drizzle schema + Zod validators
│   ├── routes.ts        # Type-safe API contract (route definitions)
│   └── models/          # Shared models
│       ├── auth.ts      # User authentication models
│       └── chat.ts      # Chat integration models
│
├── script/
│   └── build.ts         # Production build script (esbuild + Vite)
│
└── migrations/          # Drizzle ORM migrations (auto-generated)
```

**Frontend Tech Stack:**
- React 18 with TypeScript
- Vite for dev server and bundling
- Wouter for client-side routing
- TanStack Query for server state management
- ReactFlow for mind map canvas
- Radix UI + TailwindCSS for UI components
- Zod for runtime validation

**Backend Tech Stack:**
- Express 5 for REST API
- Drizzle ORM with PostgreSQL
- Zod for request/response validation
- OpenAI SDK (optional, for AI features)
- dotenv for environment variables

### Path Aliases
TypeScript and Vite are configured with the following aliases:
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*`

### Data Flow

**Mind Maps with ReactFlow:**
- Mind maps contain nodes and edges stored in PostgreSQL
- Nodes use JSONB columns for `position` and `data` (ReactFlow format)
- Edges define connections between nodes with customizable types
- Sync endpoint (`POST /api/maps/:id/sync`) handles bulk updates by deleting and recreating all nodes/edges in a transaction

**Storage Pattern:**
- All database operations go through [server/storage.ts](server/storage.ts) `IStorage` interface
- The `DatabaseStorage` class implements this interface using Drizzle ORM
- This abstraction allows for easy testing and potential storage backend swaps

**API Routes:**
- Type-safe route definitions in [shared/routes.ts](shared/routes.ts) define method, path, input/output schemas
- Server routes in [server/routes.ts](server/routes.ts) implement these definitions
- Client hooks in [client/src/hooks/](client/src/hooks/) use these same definitions for type safety

### Database Schema

Key tables defined in [shared/schema.ts](shared/schema.ts):
- `users` - User accounts (from auth model)
- `mind_maps` - Mind map metadata (title, userId, timestamps)
- `map_nodes` - ReactFlow nodes (id, position, data as JSONB)
- `map_edges` - ReactFlow edges (source, target, type, animated)
- `map_notes_list` - Notes associated with maps
- `map_tasks` - Task lists associated with maps

Relationships use Drizzle's `relations()` and cascade deletes (deleting a map removes all nodes/edges/notes/tasks).

### Authentication
Currently configured for **local development only**:
- No authentication middleware active
- All requests use hardcoded `local-user` ID (defined in [server/routes.ts](server/routes.ts))
- Auth models exist in [shared/models/auth.ts](shared/models/auth.ts) for future use

### AI Integration (Optional)
- OpenAI integration in [server/routes.ts](server/routes.ts) at `POST /api/ai/generate`
- Requires `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` in `.env`
- Returns graceful 503 error if not configured
- Uses GPT-5.1 with JSON response format for idea generation

### Build Process
Custom build script at [script/build.ts](script/build.ts):
1. Clears `dist/` directory
2. Builds client using Vite → `dist/public/`
3. Bundles server using esbuild → `dist/index.cjs`
4. Bundles common dependencies (see allowlist) to reduce cold start times
5. Externalizes less-used dependencies

### Development vs Production
- **Development**: Vite dev server integrated with Express (see [server/vite.ts](server/vite.ts))
- **Production**: Static files served from `dist/public/` (see [server/static.ts](server/static.ts))

## Important Notes

### Database
- Always use Drizzle ORM through the `db` export from [server/db.ts](server/db.ts)
- Schema changes require `npm run db:push` to sync with PostgreSQL
- The local user (`local-user`) must exist in the database before the app works

### TypeScript
- Strict mode enabled in [tsconfig.json](tsconfig.json)
- `allowImportingTsExtensions: true` allows .ts imports in source
- Module resolution: "bundler" for Vite compatibility
- Run `npm run check` to verify types without building

### ReactFlow Integration
- Nodes and edges must match ReactFlow's expected format
- Node positions are `{x: number, y: number}` stored as JSONB
- Node data must have at minimum `{label: string}`
- The sync endpoint handles all canvas state persistence
