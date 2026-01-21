# Cerebro

A mind mapping application built with React, Express, and PostgreSQL that helps you organize and visualize your ideas with an interactive canvas. The name "Cerebro" means "brain" in Spanish/Latin, reflecting the app's purpose of organizing and amplifying your thoughts.

## Features

- Interactive mind map canvas using ReactFlow
- Create, edit, and organize nodes and edges
- Add notes and tasks to your mind maps
- AI-powered idea generation (optional)
- Local development mode with no authentication required

## Tech Stack

- **Frontend**: React, TypeScript, Vite, ReactFlow, TailwindCSS
- **Backend**: Express, Node.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: OpenAI API (optional)

## Prerequisites

- Node.js v22 or higher
- PostgreSQL database
- npm or yarn package manager

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Cerebro
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file and update it with your actual credentials:

```bash
cp .env.example .env
```

Then edit the `.env` file with your database credentials:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/mindcanvas
NODE_ENV=development
PORT=5000
SESSION_SECRET=local-dev-secret-change-in-production
```

### 4. Push the database schema

```bash
npm run db:push
```

### 5. Create the local user

For local development, you need to create a default user in the database:

```bash
psql -d mindcanvas -c "INSERT INTO users (id, email, first_name, last_name) VALUES ('local-user', 'local@example.com', 'Local', 'User') ON CONFLICT (id) DO NOTHING;"
```

Or connect to your database and run:

```sql
INSERT INTO users (id, email, first_name, last_name)
VALUES ('local-user', 'local@example.com', 'Local', 'User')
ON CONFLICT (id) DO NOTHING;
```

### 6. Start the development server

```bash
npm run dev
```

The application will be available at **http://localhost:5000**

## Optional: AI Features

To enable AI-powered idea generation, add your OpenAI API key to the `.env` file:

```env
AI_INTEGRATIONS_OPENAI_API_KEY=sk-your-key-here
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run check` - Run TypeScript type checking
- `npm run db:push` - Push database schema changes

## Project Structure

```
Cerebro/
├── client/          # React frontend
│   └── src/
├── server/          # Express backend
│   ├── db.ts        # Database connection
│   ├── routes.ts    # API routes
│   └── storage.ts   # Database operations
├── shared/          # Shared types and schemas
│   ├── schema.ts    # Database schema
│   └── models/      # Data models
├── vite.config.ts   # Vite configuration
└── drizzle.config.ts # Drizzle ORM configuration
```

## API Endpoints

- `GET /api/maps` - List all mind maps
- `POST /api/maps` - Create a new mind map
- `GET /api/maps/:id` - Get a specific mind map with nodes and edges
- `PUT /api/maps/:id` - Update a mind map
- `DELETE /api/maps/:id` - Delete a mind map
- `POST /api/maps/:id/sync` - Sync nodes and edges
- `POST /api/ai/generate` - Generate AI ideas (requires API key)
- `GET /api/maps/:mapId/notes` - Get notes for a map
- `POST /api/maps/:mapId/notes` - Create a note
- `GET /api/maps/:mapId/tasks` - Get tasks for a map
- `POST /api/maps/:mapId/tasks` - Create a task

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NODE_ENV` | Environment (development/production) | Yes |
| `PORT` | Server port (default: 5000) | No |
| `SESSION_SECRET` | Session encryption secret | Yes |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | OpenAI API key | No |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | OpenAI API base URL | No |

## Troubleshooting

### Database connection errors

Make sure your PostgreSQL server is running and the `DATABASE_URL` in your `.env` file is correct.

### Foreign key constraint error

If you see an error about `local-user` not existing, make sure you've created the local user in the database (step 5).

### Port already in use

If port 5000 is already in use, change the `PORT` variable in your `.env` file.

## License

MIT
