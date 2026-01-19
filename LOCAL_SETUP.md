# Local Setup Guide

This guide will help you run MindCanvas locally without Replit.

## Prerequisites

1. **Node.js** (version 20 or higher)
2. **PostgreSQL** (version 14 or higher)
3. **npm** or **yarn**

## Step 1: Install PostgreSQL

### Ubuntu/Debian
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### macOS (using Homebrew)
```bash
brew install postgresql@16
brew services start postgresql@16
```

### Windows
Download and install from [postgresql.org](https://www.postgresql.org/download/windows/)

## Step 2: Create Database

```bash
# Login to PostgreSQL (default user is usually 'postgres')
sudo -u postgres psql

# Create database
CREATE DATABASE mindcanvas;

# Create user (optional - you can use default postgres user)
CREATE USER mindcanvas_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE mindcanvas TO mindcanvas_user;

# Exit
\q
```

## Step 3: Configure Environment

Edit the `.env` file in the project root and update the `DATABASE_URL`:

```bash
# For default postgres user
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/mindcanvas"

# Or for custom user
DATABASE_URL="postgresql://mindcanvas_user:your_password@localhost:5432/mindcanvas"
```

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Initialize Database Schema

```bash
npm run db:push
```

This will create all the necessary tables in your PostgreSQL database.

## Step 6: Run the Application

```bash
npm run dev
```

The application will be available at: **http://localhost:5000**

## Optional: AI Features

If you want to use the AI idea generation feature:

1. Get an OpenAI API key from [platform.openai.com](https://platform.openai.com)
2. Uncomment and fill in these lines in `.env`:

```bash
AI_INTEGRATIONS_OPENAI_API_KEY="sk-your-key-here"
AI_INTEGRATIONS_OPENAI_BASE_URL="https://api.openai.com/v1"
```

## Production Build

To create a production build:

```bash
# Build the application
npm run build

# Run production server
npm start
```

The production server will serve the built files from the `dist/` folder.

## Troubleshooting

### Database Connection Issues

If you can't connect to PostgreSQL:

1. Check if PostgreSQL is running:
   ```bash
   # Linux
   sudo systemctl status postgresql

   # macOS
   brew services list
   ```

2. Verify connection settings:
   ```bash
   psql -U postgres -d mindcanvas
   ```

3. Check `pg_hba.conf` for authentication settings (usually in `/etc/postgresql/*/main/`)

### Port Already in Use

If port 5000 is already in use, change it in `.env`:

```bash
PORT="3000"
```

### Missing Dependencies

If you get module errors, try:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Development Notes

- **Authentication:** Currently disabled for local development. All data is associated with a mock user "local-user"
- **Hot Reload:** Vite provides hot module replacement (HMR) in development mode
- **Database:** Data persists in PostgreSQL between restarts

## What Was Changed from Replit Version

1. ✅ Removed Replit Vite plugins
2. ✅ Removed Replit OIDC authentication
3. ✅ Added mock user for local development
4. ✅ Removed protected routes (no auth required)
5. ✅ All API endpoints work without authentication

## Next Steps

To re-enable authentication in the future, you can:
- Implement OAuth with Google, GitHub, or other providers
- Add simple username/password authentication
- Use a service like Auth0 or Supabase Auth
