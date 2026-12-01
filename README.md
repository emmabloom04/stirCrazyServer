# stirCrazyServer

Express API server using Node.js, TypeScript, and MongoDB.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `MONGO_DATABASE` for your MongoDB instance.
3. Start the server with `npm run dev`.

The server loads `.env` automatically. `PORT` defaults to `3000`, `NODE_ENV` defaults to `development`, and `CORS_ORIGINS` is an optional comma-separated allowlist. If no CORS origins are set, the API allows requests from any origin.

For a production-style local start, run `npm start`. Run `npm run build` to type-check the project.

## Endpoints

- `GET /health` reports whether the server is running.
- `GET /api/v1/` returns the API version response.
- `GET /api/v1/recipes` returns all recipes.
- `GET /api/v1/recipes/:id` returns a recipe by ID, or a 404 if it does not exist.

## Source layout

- `src/config/` — environment configuration
- `src/controllers/` — HTTP request handlers
- `src/database/` — MongoDB connection lifecycle
- `src/errors/` — application error types
- `src/middleware/` — shared Express middleware, including error handling
- `src/models/` — data models
- `src/routes/` — versioned API routes
- `src/services/` — application services
- `src/app.ts` — Express app and middleware setup
- `src/server.ts` — database and HTTP server startup
