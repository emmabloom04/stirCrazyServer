# stirCrazyServer

Express API server using Node.js, TypeScript, and MongoDB.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `MONGO_DATABASE` for your MongoDB instance.
3. Start the server with `npm run dev`.

The server loads `.env` automatically. `PORT` defaults to `3000`, `NODE_ENV` defaults to `development`, and `CORS_ORIGINS` is an optional comma-separated allowlist. If no CORS origins are set, the API allows requests from any origin.
On startup, legacy recipe documents using the misspelled `visability` field are migrated to `visibility`.

For a production-style local start, run `npm start`. Run `npm run build` to type-check the project.

## Render deployment

Use `npm ci && npm run build` as the build command and `npm start` as the start command. Set `MONGO_URI` and `MONGO_DATABASE` in the Render service's environment variables. The server connects to MongoDB on startup, but seeding the bundled recipes is a separate step: run `npm run init-db` from the Render Shell after deployment, or as a pre-deploy command. The seed command uses environment variables supplied by Render and also loads `.env` locally when present.

## Endpoints

- `GET /health` reports whether the server is running.
- `GET /api/v1/` returns the API version response.
- `POST /api/v1/auth/register` creates an account and returns a bearer token.
- `POST /api/v1/auth/login` authenticates an account and returns a bearer token.
- `POST /api/v1/auth/logout` revokes the current bearer token.
- `GET /api/v1/recipes` returns public recipes. Authenticated users also see their own private recipes.
- `GET /api/v1/recipes/:id` returns an accessible recipe, or a 404 if it does not exist or is private to another user.
- `POST /api/v1/recipes` creates a private recipe for the authenticated user. Recipe input is validated and normalized before saving.

Send the token in an `Authorization: Bearer <token>` header for authenticated requests. Tokens expire after seven days. Registration requires `username`, `email`, and a password between 8 and 128 characters. Recipe creation requires `name`, `servings`, `prepTimeMinutes`, `cookTimeMinutes`, `ingredients`, and `instructions`; ingredient lines may be sent as an array or a comma-separated string. The backend parses each line into `{ "amount": "...", "ingredient": "..." }` (or an empty amount when no quantity is present), and numbered instructions have their prefixes removed. Responses include calculated `totalTimeMinutes` and formatted `totalTime`; these values are derived and are not stored.

Example recipe body:

```json
{
  "name": "Apple pie",
  "servings": 8,
  "prepTimeMinutes": 25,
  "cookTimeMinutes": 45,
  "ingredients": ["1 1/2 cups flour", "3 apples", "Fresh mint, for garnish"],
  "instructions": ["1. Prepare the crust.", "2. Bake the pie."],
  "tags": [{ "name": "dessert", "tagType": "course" }]
}
```

The recipe response contains the normalized ingredient objects:

```json
"ingredients": [
  { "amount": "1 1/2 cups", "ingredient": "flour" },
  { "amount": "3", "ingredient": "apples" },
  { "amount": "", "ingredient": "Fresh mint, for garnish" }
]
```

Run `npm run init-db` to upsert recipes from `src/database/recipes.js`. Seeding does not drop existing collections or user data. Invalid seed entries are skipped with a warning.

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
