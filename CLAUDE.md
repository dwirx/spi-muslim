# Project Guidelines: Hadis API

**Tech Stack:** Bun, ElysiaJS, SQLite, TypeScript.

## Commands

- **Run Dev:** `bun run dev`
- **Run Prod:** `bun run start`
- **Test:** `bun test`
- **Install:** `bun install`

## Code Style & Patterns

- **Runtime:** Use `Bun` APIs (e.g., `Bun.file`, `bun:sqlite`).
- **Framework:** Use **ElysiaJS** for routing and handling requests.
  - Define routes in `src/index.ts` or grouped in controllers.
  - Use Elysia's context for request/response handling.
- **Database:** Use `bun:sqlite` for direct SQLite interaction.
  - Models should handle raw SQL queries/prepared statements.
  - Keep database logic in `src/models/`.
- **Imports:** Use ES modules (`import`/`export`).
- **Formatting:** Prettier/Standard TS conventions.

## Project Structure

- `src/index.ts`: Main app entry point (Elysia instance).
- `src/controllers/`: Business logic and request handling.
- `src/models/`: Data access layer (SQLite queries).
- `src/db/`: Database connection configuration.

## Example: Adding a Route

```typescript
// src/index.ts or controller
import { Elysia } from "elysia";

export const app = new Elysia()
  .get("/api/example", () => {
    return { message: "Hello from Elysia" };
  })
  .listen(3000);
```
